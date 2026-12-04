// Detección automática de excedentes a partir de las marcas de GeoVictoria.
// Se usa igual en el servidor (sincronización con la app cerrada) y en el navegador.
//  - Día con turno: partes "entrada antes", "colación más corta" (si marcaste colación) y "salida tarde"; y, al revés,
//    descuentos "llegaste tarde", "colación más larga" y "saliste antes". Bajo el mínimo no cuenta ni a favor ni en contra.
//  - Día libre o sin turno con marcas completas: una parte con todo lo trabajado (con 2 marcas y más de 6 h, menos 30 min).
//  - Los minutos se calculan con los segundos de las marcas (redondeados), como siempre.
// Respeta: registros a mano, los que ya tienen respuesta de tu empleador, descartados, meses cerrados y tus respuestas.
import {addDays, minutes as toMin, periodOf} from './core.mjs';
import {mergeItems, sameItems} from './excedentes.mjs';

export const AUTO_DEFAULTS = {autoOvertime: true, autoThreshold: 15};
const WINDOW_DAYS = 62;
const hm = (t) => t.slice(0, 5);
const at = (date, t) => new Date(`${date}T${t.length > 5 ? t.slice(0, 8) : t + ':00'}Z`).getTime(); // con segundos, como siempre
const gap = (a, b) => Math.round((a - b) / 60000);
const LEGACY_NOTE = /· detectado por tus marcas$/;

// La jornada que empieza este día: sus marcas ordenadas y sin repetir, sin la salida de madrugada que cierra la noche
// anterior y, si quedó una entrada abierta, con la salida de madrugada del día siguiente. null si no cierra en pares.
const sorted = (marks, date) => { const seen = new Set(); return marks.filter((m) => m.date === date).sort((a, b) => a.time.localeCompare(b.time)).filter((m) => { const k = m.time + m.type; if (seen.has(k)) return false; seen.add(k); return true; }); };
function workEvents(marks, date) {
  const events = sorted(marks, date);
  while (events.length && events[0].type === 'out') events.shift();
  if (events.at(-1)?.type === 'in') { const next = sorted(marks, addDays(date, 1))[0]; if (next?.type === 'out') events.push(next); }
  if (!events.length || events.length % 2) return null;
  for (let i = 0; i < events.length; i += 2) if (events[i].type !== 'in' || events[i + 1].type !== 'out') return null;
  return events;
}
const stamp = (m) => at(m.date, m.time);

// Devuelve un Map fecha → {minutes, plan, parts, less}. today = 'AAAA-MM-DD' (Chile), nowClock = 'AAAA-MM-DDTHH:MM:SS'.
export function detectAutoOvertime(data, {today, nowClock, closedMonths = []} = {}) {
  const settings = {...AUTO_DEFAULTS, ...(data.settings || {})};
  const found = new Map();
  if (!settings.autoOvertime) return found;
  const T = Math.max(1, Number(settings.autoThreshold) || 15), from = addDays(today, -WINDOW_DAYS), marks = data.marks || [];
  const shiftByDate = new Map((data.shifts || []).map((s) => [s.date, s]));
  const markDates = new Set(marks.map((m) => m.date)), closed = new Set(closedMonths);
  for (const date of new Set([...markDates, ...(data.shifts || []).map((s) => s.date)])) {
    if (date < from || date > today || closed.has(periodOf(date))) continue;
    const s = shiftByDate.get(date), parts = [], less = [];
    if (!s || s.off) {
      const ev = markDates.has(date) && workEvents(marks, date);
      if (!ev) continue;
      let worked = 0;
      for (let i = 0; i < ev.length; i += 2) worked += gap(stamp(ev[i + 1]), stamp(ev[i]));
      const minutes = ev.length === 2 && worked > 360 ? worked - 30 : worked;
      if (minutes < T || minutes > 1439) continue;
      found.set(date, {minutes, plan: null, parts: [{kind: 'libre', minutes, from: hm(ev[0].time), to: hm(ev.at(-1).time)}], less});
      continue;
    }
    if (s.attendanceMode === 'manual') continue;
    const endDate = toMin(s.end) <= toMin(s.start) ? addDays(date, 1) : date;
    if (nowClock < `${endDate}T${s.end}:00`) continue; // el turno aún no termina
    const ev = workEvents(marks, date);
    if (!ev) continue;
    const first = ev[0], last = ev.at(-1);
    const early = gap(at(date, s.start), stamp(first)), late = gap(stamp(last), at(endDate, s.end));
    if (early >= T) parts.push({kind: 'entrada', minutes: early, from: hm(first.time), to: s.start});
    else if (-early >= T) less.push({kind: 'atraso', minutes: -early, from: s.start, to: hm(first.time)});
    if (ev.length > 2) {
      let lunch = 0;
      for (let i = 1; i + 1 < ev.length; i += 2) lunch += gap(stamp(ev[i + 1]), stamp(ev[i]));
      const short = s.break - lunch, out = hm(ev[1].time), back = hm(ev.at(-2).time);
      if (short >= T) parts.push({kind: 'colacion', minutes: short, from: out, to: back});
      else if (-short >= T) less.push({kind: 'colacion_larga', minutes: -short, from: out, to: back});
    }
    if (late >= T) parts.push({kind: 'salida', minutes: late, from: s.end, to: hm(last.time)});
    else if (-late >= T) less.push({kind: 'salida_antes', minutes: -late, from: hm(last.time), to: s.end});
    const minutes = parts.reduce((n, p) => n + p.minutes, 0);
    if (!parts.length || minutes > 1439) continue;
    found.set(date, {minutes, plan: {start: s.start, end: s.end, break: s.break}, parts, less});
  }
  return found;
}

// Aplica lo detectado sobre la lista. Devuelve {overtime, added, changed}.
export function applyAutoOvertime(data, ctx) {
  const settings = {...AUTO_DEFAULTS, ...(data.settings || {})};
  const dismissed = new Set(settings.dismissedAuto || []), current = data.overtime || [], found = detectAutoOvertime(data, ctx);
  const from = addDays(ctx.today, -WINDOW_DAYS), closed = new Set(ctx.closedMonths || []);
  const manualDates = new Set(current.filter((x) => !x.auto).map((x) => x.date));
  const added = [], next = [];
  let changed = false;
  for (const x of current) {
    const editable = x.auto && (x.status || 'registered') === 'registered' && x.date >= from && !closed.has(periodOf(x.date));
    if (!editable) { next.push(x); continue; }
    const hit = found.get(x.date);
    if (!hit && !Array.isArray(x.parts) && !manualDates.has(x.date) && !dismissed.has(x.date) && settings.autoOvertime) { next.push(x); continue; } // registro anterior: nunca se borra solo
    if (!hit || manualDates.has(x.date) || dismissed.has(x.date) || !settings.autoOvertime) { changed = true; continue; } // ya no corresponde
    const note = Array.isArray(x.parts) ? x.note : LEGACY_NOTE.test(x.note || '') ? '' : x.note;
    const upd = {...x, minutes: hit.minutes, note, plan: hit.plan, parts: mergeItems(x.parts, hit.parts), less: mergeItems(x.less, hit.less)};
    const same = x.minutes === upd.minutes && x.note === note && JSON.stringify(x.plan) === JSON.stringify(upd.plan) && sameItems(x.parts, upd.parts) && sameItems(x.less, upd.less);
    if (same) next.push(x); else { changed = true; next.push(upd); }
  }
  const have = new Set(next.filter((x) => x.auto).map((x) => x.date));
  for (const [date, hit] of found) {
    if (manualDates.has(date) || dismissed.has(date) || have.has(date)) continue;
    const rec = {id: 'auto-' + date, date, minutes: hit.minutes, note: '', status: 'registered', paidDate: '', auto: true, plan: hit.plan, parts: mergeItems([], hit.parts), less: mergeItems([], hit.less)};
    next.push(rec); added.push(rec); changed = true;
  }
  return {overtime: changed ? next : current, added, changed};
}
