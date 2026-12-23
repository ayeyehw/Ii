// Récords del descenso: el piso más hondo de la semana y la partida ganada más rápida (tiempo jugado, medido por el
// servidor tramo a tramo, así nadie lo puede inventar). Se reinicia con la semana de la plaza (el lunes, igual que el
// jefe). Reglas puras; plaza-core lo conecta.
import {semanaDe} from './plaza-jefe.mjs';
import {RECORDS_BOSQUE} from './plaza-bosque.mjs';
import {importTabla, pubTabla} from './plaza-patio.mjs';

export const RECORDS_TOP = 5;
// Cartel de récords junto a la entrada del calabozo (la boca del árbol dormido, en el Bosque).
export const CARTEL_RECORDS = {map: 'bosque', ...RECORDS_BOSQUE};

export const nuevosRecords = (sem, patio = {}) => ({sem, hondo: [], tiempo: [], guarida: [], patio}); // patio: los del patio de práctica, que no se borran
// Los de esta semana (si cambió la semana, la tabla parte en blanco).
export const recordsDeSemana = (r, now) => (r && r.sem === semanaDe(now) && r.hondo ? r : nuevosRecords(semanaDe(now), r?.patio || {}));

// Cada persona aparece una vez por tabla, con su mejor marca. Devuelve el puesto (1..5) o 0.
function anotar(lista, owner, name, look, campo, v, mejor) {
  if (!owner || !(v > 0)) return 0;
  const ya = lista.find((e) => e.owner === owner);
  if (ya && !mejor(v, ya[campo])) return 0;
  if (ya) Object.assign(ya, {[campo]: v, name, look}); else lista.push({owner, name, [campo]: v, look});
  lista.sort((a, b) => (mejor(a[campo], b[campo]) ? -1 : mejor(b[campo], a[campo]) ? 1 : 0)); // estable: en empate queda primero quien llegó antes
  lista.length = Math.min(lista.length, RECORDS_TOP);
  return lista.findIndex((e) => e.owner === owner) + 1;
}
export const anotarHondo = (r, owner, name, look, piso) => anotar(r.hondo, owner, name, look, 'piso', Math.floor(piso), (a, b) => a > b);
export const anotarTiempo = (r, owner, name, look, ms) => anotar(r.tiempo, owner, name, look, 'ms', Math.round(ms), (a, b) => a < b);

// La Guarida larga: mejor nota primero (S > A > B > C) y, a igual nota, menos tiempo. Se guarda como un solo número.
const NOTAS_R = ['S', 'A', 'B', 'C'];
export const anotarGuarida = (r, owner, name, look, nota, ms) => anotar(r.guarida ||= [], owner, name, look, 'pt', Math.max(0, NOTAS_R.indexOf(nota)) * 1e8 + Math.min(1e8 - 1, Math.round(ms)), (a, b) => a < b);
const pubGu = (l) => (l || []).map((e) => ({name: e.name, nota: NOTAS_R[Math.floor(e.pt / 1e8)] || 'C', ms: e.pt % 1e8, ...(e.look ? {look: e.look} : {})}));
// Lo que ve el cliente (sin el owner).
const pub = (l, campo) => l.map((e) => ({name: e.name, [campo]: e[campo], ...(e.look ? {look: e.look} : {})}));
export const pubRecords = (r) => ({hondo: pub(r.hondo, 'piso'), tiempo: pub(r.tiempo, 'ms'), guarida: pubGu(r.guarida), patio: pubTabla(r.patio)});

const lookOk = (l) => (l && typeof l === 'object' && Number.isInteger(l.c) ? {c: l.c, ...(Number.isInteger(l.h) ? {h: l.h} : {})} : null);
const lista = (l, campo) => (Array.isArray(l) ? l : []).filter((e) => e && typeof e.owner === 'string' && Number.isFinite(e[campo]) && e[campo] > 0)
  .slice(0, RECORDS_TOP).map((e) => ({owner: e.owner, name: String(e.name || '').slice(0, 24), [campo]: Math.round(e[campo]), look: lookOk(e.look)}));
// Del guardado. El formato viejo (récords por mazmorra) se descarta.
export function importRecords(w) {
  if (!w || typeof w !== 'object' || !Number.isInteger(w.sem) || !Array.isArray(w.hondo)) return null;
  return {sem: w.sem, hondo: lista(w.hondo, 'piso'), tiempo: lista(w.tiempo, 'ms'), guarida: lista(w.guarida, 'pt'), patio: importTabla(w.patio)};
}
