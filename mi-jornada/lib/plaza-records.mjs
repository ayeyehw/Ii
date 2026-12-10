// Récords del calabozo: el mejor tiempo de la semana en cada mazmorra (limpiarla entera y botar al jefe).
// El tiempo lo mide el servidor (desde que abre la partida hasta que la cobra), así nadie lo puede inventar.
// Se reinicia con la semana de la plaza (el lunes, igual que el jefe). Reglas puras; plaza-core lo conecta.
import {MAZMORRAS} from './plaza-calabozo.mjs';
import {semanaDe} from './plaza-jefe.mjs';

export const RECORDS_TOP = 5;
// Cartel de récords junto a la entrada del calabozo (el portal está en el bosque, 352,122).
export const CARTEL_RECORDS = {map: 'bosque', x: 390, y: 126};

const vacio = () => Object.fromEntries(Object.keys(MAZMORRAS).map((k) => [k, []]));
export const nuevosRecords = (sem) => ({sem, maz: vacio()});
// Los de esta semana (si cambió la semana, la tabla parte en blanco).
export const recordsDeSemana = (r, now) => (r && r.sem === semanaDe(now) ? r : nuevosRecords(semanaDe(now)));

// Anota un tiempo. Cada persona aparece una vez por mazmorra (con su mejor tiempo). Devuelve el puesto (1..5) o 0.
export function anotarRecord(r, maz, owner, name, look, ms) {
  const lista = r.maz[maz]; if (!lista || !owner || !(ms > 0)) return 0;
  const ya = lista.find((e) => e.owner === owner);
  if (ya && ya.ms <= ms) return 0;
  if (ya) Object.assign(ya, {ms, name, look}); else lista.push({owner, name, look, ms});
  lista.sort((a, b) => a.ms - b.ms);
  lista.length = Math.min(lista.length, RECORDS_TOP);
  return lista.findIndex((e) => e.owner === owner) + 1;
}

// Lo que ve el cliente (sin el owner).
export const pubRecords = (r) => Object.fromEntries(Object.entries(r.maz).map(([k, l]) => [k, l.map(({name, look, ms}) => ({name, ms, ...(look ? {look} : {})}))]));

const lookOk = (l) => (l && typeof l === 'object' && Number.isInteger(l.c) ? {c: l.c, ...(Number.isInteger(l.h) ? {h: l.h} : {})} : null);
export function importRecords(w) {
  if (!w || typeof w !== 'object' || !Number.isInteger(w.sem) || !w.maz) return null;
  const r = nuevosRecords(w.sem);
  for (const k of Object.keys(r.maz)) {
    const l = Array.isArray(w.maz[k]) ? w.maz[k] : [];
    r.maz[k] = l.filter((e) => e && typeof e.owner === 'string' && Number.isFinite(e.ms) && e.ms > 0)
      .slice(0, RECORDS_TOP).map((e) => ({owner: e.owner, name: String(e.name || '').slice(0, 24), ms: Math.round(e.ms), look: lookOk(e.look)}));
  }
  return r;
}
