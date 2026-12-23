// El patio de práctica: muñecos que no se caen, pruebas de 20 segundos y el récord de cada persona escrito en la madera.
// Todos prueban con la misma arma de cada familia, sin bendiciones ni nada de la plaza: cuenta solo cómo peleas.
// Reglas puras; plaza-core las conecta con el servidor y calabozo-patio.mjs las dibuja.
export const PATIO_MS = 20000;          // lo que dura una prueba
export const PATIO_TOP = 8;             // cuántos nombres caben por familia
const PATIO_MARGEN = 1500;              // el aviso de partida puede llegar atrasado
const PATIO_VENCE = 15 * 60000;         // con la pausa puesta la prueba espera, pero no para siempre
export const PREMIO_MEDALLA = [5, 10, 25]; // monedas la primera vez que ganas cada medalla
export const MEDALLAS = ['Bronce', 'Plata', 'Oro'];
// Cada familia: su nombre, el arma de prueba y cuánto daño pide cada medalla (medido en el patio: pegar sin parar alcanza para bronce; con la especial, para plata).
export const PATIO = {
  espada: {nom: 'Espada', arma: 'hx048', med: [120, 200, 270]},
  lanza: {nom: 'Lanza', arma: 'hx103', med: [140, 230, 330]},
  martillo: {nom: 'Martillo', arma: 'hx067', med: [150, 350, 600]},
  hacha: {nom: 'Hacha', arma: 'hx005', med: [150, 270, 400]},
  arco: {nom: 'Arco', arma: 'arco_rama', med: [70, 120, 180]},
  tirador: {nom: 'Honda', arma: 'honda', med: [110, 330, 620]},
  baston: {nom: 'Bastón', arma: 'baston_aprendiz', med: [80, 150, 220]},
  pistola: {nom: 'Pistola', arma: 'rm_prototipo', med: [100, 230, 360]},
  escopeta: {nom: 'Escopeta', arma: 'rm_escopeta', med: [320, 600, 900]},
  fusil: {nom: 'Fusil', arma: 'rm_fusil', med: [420, 850, 1350]},
  trabuco: {nom: 'Trabuco', arma: 'canon_torreon', med: [300, 800, 1450]},
};
export const FAMS_PATIO = Object.keys(PATIO);
export const esFamPatio = (k) => typeof k === 'string' && Object.hasOwn(PATIO, k);
// Los tres blancos, en la sala de 384×224.
export const BLANCOS = [{t: 'muneco', x: 144, y: 118, r: 8}, {t: 'pollo', x: 240, y: 118, r: 8}, {t: 'diana', x: 192, y: 162, r: 9}];

export const medallaDe = (fam, d) => (esFamPatio(fam) ? PATIO[fam].med.filter((m) => d >= m).length : 0); // 0 nada, 1 bronce, 2 plata, 3 oro
export const topePatio = (fam) => (esFamPatio(fam) ? PATIO[fam].med[2] * 4 : 0); // más que esto en 20 segundos no se puede

const entero = (v, max) => Number.isInteger(v) && v > 0 && v <= max;
// Lo que guarda el perfil: la mejor marca con cada familia.
export const limpiarPatio = (p) => Object.fromEntries(FAMS_PATIO.filter((k) => entero(p?.[k], topePatio(k))).map((k) => [k, p[k]]));
const lookOk = (l) => (l && typeof l === 'object' && Number.isInteger(l.c) ? {c: l.c, ...(Number.isInteger(l.h) ? {h: l.h} : {})} : null);
// La tabla de la madera: {familia: [{owner, name, d, look}]}, de mayor a menor. No se borra con la semana.
export const importTabla = (t) => Object.fromEntries(FAMS_PATIO.filter((k) => Array.isArray(t?.[k])).map((k) => [k, t[k].filter((e) => e && typeof e.owner === 'string' && entero(e.d, topePatio(k))).slice(0, PATIO_TOP).map((e) => ({owner: e.owner, name: String(e.name || '').slice(0, 24), d: e.d, look: lookOk(e.look)}))]));
export const pubTabla = (t) => Object.fromEntries(Object.entries(t || {}).map(([k, l]) => [k, l.map((e) => ({name: e.name, d: e.d, ...(e.look ? {look: e.look} : {})}))]));
// Cada persona sale una vez por familia, con su mejor marca. Devuelve su puesto (1..8) o 0 si no entró o no mejoró.
export function anotarPatio(tabla, fam, owner, name, look, d) {
  if (!owner || !esFamPatio(fam) || !entero(d, topePatio(fam))) return 0;
  const l = tabla[fam] ||= [], ya = l.find((e) => e.owner === owner);
  if (ya && ya.d >= d) return 0;
  if (ya) Object.assign(ya, {d, name, look}); else l.push({owner, name, d, look});
  l.sort((a, b) => b.d - a.d); l.length = Math.min(l.length, PATIO_TOP); // estable: en empate queda primero quien llegó antes
  return l.findIndex((e) => e.owner === owner) + 1;
}
// La prueba vale si empezó con esa familia y pasaron los 20 segundos de verdad.
export const pruebaVale = (pr, fam, d, now) => !!pr && pr.fam === fam && Number.isInteger(d) && d >= 0 && d <= topePatio(fam) && now - pr.at >= PATIO_MS - PATIO_MARGEN && now - pr.at <= PATIO_VENCE;
