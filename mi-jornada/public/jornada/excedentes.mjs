// Excedentes de horario: partes detectadas por las marcas, tus respuestas (sí/no), cuentas y valor en pesos.
// Se usa igual en el servidor y en el navegador (scripts/sync-domain.mjs lo copia a lib/domain).
import {periodOf, periodRange} from './core.mjs';

export const PART_LABELS = {entrada: 'Entrada antes', colacion: 'Colación más corta', salida: 'Salida tarde', libre: 'Trabajaste en tu día libre', total: 'Registro anterior, sin desglose'};
export const LESS_LABELS = {atraso: 'Llegaste tarde', colacion_larga: 'Colación más larga', salida_antes: 'Saliste antes'};
export const EMPLOYER_LABELS = {registered: 'Sin respuesta', approved: 'Aprobado', rejected: 'No aprobado', paid: 'Pagado'};
const COUNTED_LEGACY = new Set(['approved', 'paid']);

const sum = (list) => list.reduce((n, x) => n + x.minutes, 0);
const itemKey = (x) => JSON.stringify([x.kind, x.minutes, x.from, x.to, x.ok ?? null, x.at || '', x.was ?? null]);
export const sameItems = (a = [], b = []) => a.length === b.length && a.every((x, i) => itemKey(x) === itemKey(b[i]));

// Mezcla lo recién detectado con lo guardado: si la parte no cambió, conserva tu respuesta; si cambió, vuelve a por revisar
// y guarda en `was` los minutos que habías respondido.
export function mergeItems(old = [], fresh = []) {
  return fresh.map((f) => {
    const o = (old || []).find((k) => k.kind === f.kind), item = {kind: f.kind, minutes: f.minutes, from: f.from, to: f.to, ok: null, at: ''};
    if (o && o.minutes === f.minutes && o.from === f.from && o.to === f.to) { item.ok = o.ok ?? null; item.at = o.at || ''; if (o.was !== undefined) item.was = o.was; }
    else if (o && o.ok !== null && o.ok !== undefined) item.was = o.minutes;
    else if (o && o.was !== undefined) item.was = o.was;
    return item;
  });
}

// Partes y descuentos de un registro. Los antiguos sin desglose se leen como una parte "total";
// los escritos a mano cuentan como confirmados.
export function itemsOf(x) {
  if (!x.auto) return {parts: [{kind: 'manual', minutes: x.minutes, from: '', to: '', ok: true, at: ''}], less: []};
  if (Array.isArray(x.parts)) return {parts: x.parts, less: x.less || []};
  return {parts: [{kind: 'total', minutes: x.minutes, from: '', to: '', ok: COUNTED_LEGACY.has(x.status) ? true : null, at: ''}], less: []};
}
export function detectedMinutes(x) { const {parts, less} = itemsOf(x); return Math.max(0, sum(parts) - sum(less)); }
export function confirmedMinutes(x) { const {parts, less} = itemsOf(x); return Math.max(0, sum(parts.filter((p) => p.ok === true)) - sum(less.filter((p) => p.ok === true))); }
export function pendingCount(x) { const {parts, less} = itemsOf(x); return [...parts, ...less].filter((p) => p.ok === null || p.ok === undefined).length; }

// Tu respuesta a una parte (list = 'parts') o a un descuento (list = 'less'). ok: true, false o null (deshacer).
export function answer(x, list, kind, ok, at) {
  let rec = x;
  if (x.auto && !Array.isArray(x.parts)) rec = {...x, parts: itemsOf(x).parts, less: []};
  const items = (rec[list] || []).map((p) => { if (p.kind !== kind) return p; const n = {...p, ok, at: ok === null ? '' : at}; delete n.was; return n; });
  return {...rec, [list]: items};
}

// ---------- valor en pesos ----------
export function legalWeeklyHours(date) { return date < '2024-04-26' ? 45 : date < '2026-04-26' ? 44 : date < '2028-04-26' ? 42 : 40; }
export function salaryFor(settings, month) {
  const list = [...(settings?.salary || [])].filter((s) => s.from <= month).sort((a, b) => a.from.localeCompare(b.from));
  const s = list.at(-1);
  return s ? {base: s.base, hours: s.hours ?? legalWeeklyHours(periodRange(month).end)} : null;
}
// hora ordinaria = base × 7 ÷ 30 ÷ jornada; hora extra = ordinaria × 1,5 (redondeadas al peso)
export function hourValues(base, hours) { const ordinary = base * 7 / 30 / hours; return {ordinary: Math.round(ordinary), extra: Math.round(ordinary * 1.5)}; }
export const moneyFor = (minutes, extra) => Math.round(minutes * extra / 60);
export function payslipDiff(p, minutes, extra) {
  const confirmedHundredths = Math.round(minutes / 60 * 100), money = extra ? moneyFor(minutes, extra) : null;
  return {confirmedHundredths, hoursDiff: p.hundredths - confirmedHundredths, amountDiff: money === null ? null : p.amount - money, money};
}

// Todo lo del periodo (21 → 20): días, totales, valor y liquidación.
export function periodSummary(data, month) {
  const days = (data.overtime || []).filter((x) => periodOf(x.date) === month).sort((a, b) => a.date.localeCompare(b.date))
    .map((x) => ({record: x, detected: detectedMinutes(x), confirmed: confirmedMinutes(x), pending: pendingCount(x)}));
  const total = (k) => days.reduce((n, d) => n + d[k], 0);
  const confirmed = total('confirmed'), salary = salaryFor(data.settings, month), values = salary ? hourValues(salary.base, salary.hours) : null;
  const payslip = (data.settings?.payslips || []).find((p) => p.month === month) || null;
  return {month, period: periodRange(month), days, detected: total('detected'), confirmed, pending: total('pending'), salary,
    ordinary: values?.ordinary ?? null, extra: values?.extra ?? null, money: values ? moneyFor(confirmed, values.extra) : null,
    payslip, diff: payslip ? payslipDiff(payslip, confirmed, values?.extra) : null};
}

// ---------- validación ----------
const HM = /^([01]\d|2[0-3]):[0-5]\d$/, MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
function checkItems(list, kinds, max) {
  if (list === undefined) return;
  if (!Array.isArray(list) || list.length > max) throw Error('Partes del excedente inválidas.');
  const seen = new Set();
  for (const p of list) {
    if (!p || !kinds.includes(p.kind) || seen.has(p.kind) || !int(p.minutes, 1, 1439) || (p.from !== '' && !HM.test(p.from)) || (p.to !== '' && !HM.test(p.to))
      || ![true, false, null].includes(p.ok) || typeof p.at !== 'string' || p.at.length > 40 || (p.was !== undefined && !int(p.was, 0, 1439))) throw Error('Parte del excedente inválida.');
    seen.add(p.kind);
  }
}
export function validateExcedente(x) {
  if (x.status !== undefined && !Object.hasOwn(EMPLOYER_LABELS, x.status)) throw Error('Estado de horas extra inválido.');
  if (x.auto !== undefined && typeof x.auto !== 'boolean') throw Error('Registro de horas extra inválido.');
  if (x.plan !== undefined && x.plan !== null && (typeof x.plan !== 'object' || !HM.test(x.plan.start) || !HM.test(x.plan.end) || !int(x.plan.break, 0, 240))) throw Error('Turno del excedente inválido.');
  checkItems(x.parts, Object.keys(PART_LABELS), 4);
  checkItems(x.less, Object.keys(LESS_LABELS), 3);
  return x;
}
export function validatePaySettings(s) {
  const salary = s?.salary ?? [], payslips = s?.payslips ?? [];
  if (!Array.isArray(salary) || salary.length > 24 || salary.some((x) => !x || !MONTH.test(x.from) || !int(x.base, 0, 50000000) || !(x.hours === null || int(x.hours, 1, 45)))) throw Error('Sueldo inválido.');
  if (!Array.isArray(payslips) || payslips.length > 36 || new Set(payslips.map((p) => p?.month)).size !== payslips.length || payslips.some((p) => !p || !MONTH.test(p.month) || !int(p.hundredths, 0, 100000) || !int(p.amount, 0, 10000000))) throw Error('Liquidación inválida.');
  return {salary: salary.map((x) => ({from: x.from, base: x.base, hours: x.hours})), payslips: payslips.map((p) => ({month: p.month, hundredths: p.hundredths, amount: p.amount}))};
}
