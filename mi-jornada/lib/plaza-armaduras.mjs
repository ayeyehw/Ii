// Armaduras de minerales: cada mineral tiene su personalidad, cuatro piezas (cabeza, pecho, manos, pies) y tres niveles
// (tosca, templada, maestra). Con 2 piezas del mismo mineral hay un bonus chico; con 4, su efecto.
// Datos puros, compartidos por el servidor y el navegador. Diseño: docs/superpowers/specs/2026-12-17-armaduras-minerales-design.md

// id del material → datos. 'mineral' es el hierro de siempre (no se cambia el id para no perder lo juntado).
export const MINERALES = {
  cobre: {nombre: 'Cobre', adj: 'de cobre', q: 1, st: {vel: [3, 5], agi: [1, 3]}, dos: {vel: 4}, efecto: 'Después de rodar, tu siguiente golpe pega doble.',
    color: ['#6b3424', '#b8643a', '#e8995a', '#ffd9a8', '#5fd3b0']},
  mineral: {nombre: 'Hierro', adj: 'de hierro', q: 1, st: {def: [2, 4], agu: [2, 4]}, dos: {def: 2}, efecto: 'Si pasas 8 segundos sin recibir daño, el siguiente golpe no te hace nada.',
    color: ['#3a3f58', '#7d83a3', '#c3c7dc', '#ffffff', '#f7c548']},
  plata: {nombre: 'Plata', adj: 'de plata', q: 2, st: {cri: [2, 3], dcr: [6, 10]}, dos: {cri: 2}, efecto: 'Un golpe crítico te cura un corazón (cada 10 segundos).',
    color: ['#4d5470', '#9aa2bf', '#d6dbec', '#ffffff', '#78b4ff']},
  obsidiana: {nombre: 'Obsidiana', adj: 'de obsidiana', q: 2, st: {def: [2, 3], fue: [2, 3]}, dos: {fue: 2}, efecto: 'Al quedar con media vida, estallas y empujas a todos (cada 30 segundos).',
    color: ['#1c1430', '#3b2a57', '#6a4d8f', '#c48bff', '#ff6a3a']},
  piedra_lunar: {nombre: 'Piedra lunar', adj: 'lunar', q: 3, st: {int: [3, 5], agu: [1, 2]}, dos: {int: 3}, efecto: 'A veces tu especial no gasta la carga.',
    color: ['#24507a', '#4f9fd8', '#9fe0ff', '#ffffff', '#fff1a8']},
};
export const PIEZAS_ARM = ['cabeza', 'pecho', 'manos', 'pies'];
const PIEZA = {cabeza: {nombre: 'Yelmo', k: 0.75, mat: 4, icon: 'casco'}, pecho: {nombre: 'Coraza', k: 1, mat: 6, icon: 'peto'}, manos: {nombre: 'Guanteletes', k: 0.5, mat: 3, icon: 'guantes'}, pies: {nombre: 'Grebas', k: 0.5, mat: 3, icon: 'botas'}};
export const NIVELES = ['tosca', 'templada', 'maestra'];
export const MULT_TEMPLE = 1.4;

// Las 20 piezas, listas para el catálogo: [id, nombre, ranura, calidad, ícono, stats, extras]
export const PIEZAS = Object.entries(MINERALES).flatMap(([m, d]) => PIEZAS_ARM.map((r) => {
  const p = PIEZA[r], st = Object.fromEntries(Object.entries(d.st).map(([k, [a, b]]) => [k, [Math.max(1, Math.ceil(a * p.k)), Math.max(1, Math.ceil(b * p.k))]]));
  return [`arm_${m}_${r}`, `${p.nombre} ${d.adj}`, r, d.q, `arm_${m}_${r}`, st, {arm: m, txt: d.efecto, mat: p.mat}];
}));

// Recetas del taller: su mineral más monedas (lo que falte para el precio, así fabricar y desmontar no deja ganancia).
export const VALOR_MIN = {cobre: 2, mineral: 2, plata: 3, obsidiana: 3, piedra_lunar: 5};
export const RECETAS = PIEZAS.map(([id, , , q, , , o]) => ({tpl: id, [o.arm]: o.mat, monedas: Math.max(1, 4 + q * q * 6 - o.mat * VALOR_MIN[o.arm])}));

// Lo que cuesta subir una pieza al siguiente nivel; null si ya es maestra o no es de mineral.
export function costoTemple(it) {
  const m = armTpl(it?.tpl), nv = it?.nv || 0;
  if (!m || nv >= 2) return null;
  if (nv === 0) return {[m]: 8, monedas: 60};
  return m === 'piedra_lunar' ? {piedra_lunar: 14, monedas: 150} : {[m]: 12, piedra_lunar: 2, monedas: 150};
}
// Sube el nivel y las estadísticas (×1,4 hacia arriba). No cobra: eso lo hace el servidor.
export function templar(it) {
  it.nv = (it.nv || 0) + 1;
  for (const k of Object.keys(it.st || {})) it.st[k] = Math.ceil(it.st[k] * MULT_TEMPLE);
  return it;
}
export const armTpl = (tpl) => { const m = /^arm_(.+)_(cabeza|pecho|manos|pies)$/.exec(tpl || ''); return m && MINERALES[m[1]] ? m[1] : null; };

// Qué armadura trae puesta: cuántas piezas por mineral, el efecto de 4 piezas y lo que se ve (pecho y pies).
export function armDe(items) {
  const n = {}, ver = {pecho: null, pies: null, nv: 0};
  for (const it of items) {
    if (!it.lugar?.startsWith('equipo:')) continue;
    const m = armTpl(it.tpl); if (!m) continue;
    n[m] = (n[m] || 0) + 1;
    const r = it.lugar.slice(7);
    if (r === 'pecho' || r === 'pies') { ver[r] = m; if (r === 'pecho') ver.nv = it.nv || 0; }
  }
  const efecto = Object.keys(n).find((m) => n[m] >= 4) || null;
  return {n, efecto, ver};
}
