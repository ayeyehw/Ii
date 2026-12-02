// Detección automática de horas extra a partir de las marcas de GeoVictoria.
// Se usa igual en el servidor (sincronización con la app cerrada) y en el navegador.
//  - Día libre o sin turno con marcas completas: todo lo trabajado es extra. Con 4 marcas (entrada, salida a colación,
//    vuelta de colación, salida) la colación real ya queda fuera; con solo 2 marcas se descuentan 30 min si pasa de 6 h.
//  - Día con turno: si la salida es N minutos o más después del horario, esos minutos son extra; si marcó colación,
//    no cuenta más que lo trabajado de verdad por sobre el turno (una colación larga compensa la salida tarde).
// Respeta: registros editados o creados a mano, aprobados/pagados, descartados por la persona y meses cerrados.
import {addDays, minutes as toMin, planned, periodOf} from './core.mjs';
import {analyzeAttendance} from './attendance.mjs';

export const AUTO_DEFAULTS = {autoOvertime: true, autoThreshold: 15};
const WINDOW_DAYS = 62;
const hm = (t) => t.slice(0, 5);
const fmtDur = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ' ' + String(r).padStart(2, '0') + ' min' : ''}` : `${r} min`; };

// Pares entrada→salida del día (marcas ordenadas). Devuelve null si quedan marcas sin cerrar.
function dayPairs(marks, date) {
  const list = marks.filter((m) => m.date === date).sort((a, b) => a.time.localeCompare(b.time));
  const seen = new Set(), events = list.filter((m) => { const k = m.time + m.type; if (seen.has(k)) return false; seen.add(k); return true; });
  if (!events.length || events.length % 2) return null;
  let worked = 0;
  for (let i = 0; i < events.length; i += 2) {
    const a = events[i], b = events[i + 1];
    if (a.type !== 'in' || b.type !== 'out') return null;
    worked += (new Date(`${date}T${b.time}`) - new Date(`${date}T${a.time}`)) / 60000;
  }
  return {worked: Math.round(worked), first: events[0].time, last: events.at(-1).time, pairs: events.length / 2};
}

// Calcula las horas extra automáticas. today = 'AAAA-MM-DD' (hora de Chile), nowClock = 'AAAA-MM-DDTHH:MM:SS'.
export function detectAutoOvertime(data, {today, nowClock, closedMonths = []} = {}) {
  const settings = {...AUTO_DEFAULTS, ...(data.settings || {})};
  const found = new Map();
  if (!settings.autoOvertime) return found;
  const threshold = Math.max(1, Number(settings.autoThreshold) || 15), from = addDays(today, -WINDOW_DAYS), marks = data.marks || [];
  const shiftByDate = new Map((data.shifts || []).map((s) => [s.date, s]));
  const markDates = new Set(marks.map((m) => m.date));
  const closed = new Set(closedMonths);
  const dates = new Set([...markDates, ...(data.shifts || []).map((s) => s.date)]);
  for (const date of dates) {
    if (date < from || date > today || closed.has(periodOf(date))) continue;
    const s = shiftByDate.get(date);
    if (!s || s.off) {
      if (!markDates.has(date)) continue;
      const p = dayPairs(marks, date);
      if (!p || p.worked < threshold) continue;
      const assumed = p.pairs === 1 && p.worked > 360, minutes = assumed ? p.worked - 30 : p.worked;
      if (minutes < threshold) continue;
      found.set(date, {minutes, note: `${s ? 'Trabajaste en tu día libre' : 'Marcaste en un día sin turno programado'} (${hm(p.first)}–${hm(p.last)}${p.pairs > 1 ? ', sin la colación que marcaste' : assumed ? ', sin 30 min de colación' : ''}) · detectado por tus marcas`});
      continue;
    }
    if (s.attendanceMode === 'manual') continue;
    const endDate = toMin(s.end) <= toMin(s.start) ? addDays(date, 1) : date;
    if (nowClock < `${endDate}T${s.end}:00`) continue; // el turno aún no termina
    const a = analyzeAttendance(s, marks, new Date());
    if (!a.closed || a.exitDelta === null || a.exitDelta < threshold) continue;
    const p = dayPairs(marks, date);
    let minutes = a.exitDelta, colacion = '';
    if (p && p.pairs > 1 && endDate === date) {
      const over = p.worked - planned(s); // lo trabajado de verdad (sin la colación marcada) menos el turno
      if (over < minutes) { minutes = over; colacion = ', descontando tu colación marcada'; }
    }
    if (minutes < threshold) continue;
    found.set(date, {minutes, note: `Saliste ${fmtDur(a.exitDelta)} después del horario (${s.end} → ${hm(a.last.time)})${colacion} · detectado por tus marcas`});
  }
  return found;
}

// Aplica lo detectado sobre la lista de horas extra. Devuelve {overtime, added, changed}.
export function applyAutoOvertime(data, ctx) {
  const settings = {...AUTO_DEFAULTS, ...(data.settings || {})};
  const dismissed = new Set(settings.dismissedAuto || []);
  const current = data.overtime || [];
  const found = detectAutoOvertime(data, ctx);
  const from = addDays(ctx.today, -WINDOW_DAYS), closed = new Set(ctx.closedMonths || []);
  const manualDates = new Set(current.filter((x) => !x.auto).map((x) => x.date));
  const added = [];
  let changed = false;
  const next = [];
  for (const x of current) {
    if (!x.auto) { next.push(x); continue; }
    const editable = (x.status || 'registered') === 'registered' && x.date >= from && !closed.has(periodOf(x.date));
    const hit = found.get(x.date);
    if (!editable) { next.push(x); continue; }
    if (!hit || manualDates.has(x.date) || dismissed.has(x.date) || !settings.autoOvertime) { changed = true; continue; } // ya no corresponde
    if (hit.minutes !== x.minutes || hit.note !== x.note) { changed = true; next.push({...x, minutes: hit.minutes, note: hit.note}); } else next.push(x);
  }
  const have = new Set(next.map((x) => x.date + (x.auto ? ':auto' : '')));
  for (const [date, hit] of found) {
    if (manualDates.has(date) || dismissed.has(date) || have.has(date + ':auto')) continue;
    if (hit.minutes < 1 || hit.minutes > 1439) continue;
    const rec = {id: 'auto-' + date, date, minutes: hit.minutes, note: hit.note.slice(0, 1000), status: 'registered', paidDate: '', auto: true};
    next.push(rec); added.push(rec); changed = true;
  }
  return {overtime: changed ? next : current, added, changed};
}
