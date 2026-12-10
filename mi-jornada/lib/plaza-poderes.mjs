// Los poderes de las legendarias también valen en la plaza (en el calabozo los dibuja y aplica calabozo.js).
// Reglas puras: plaza-core decide a quién le pega cada poder y cuánto.
import {TEMPLATES} from './plaza-catalog.mjs';
import {PODERES} from './plaza-legendarias.mjs';
import {enLinea, TOPE_PLAZA} from './plaza-armas.mjs';

// forma y fuerza de cada poder en la plaza (dano multiplica el golpe normal del arma)
export const PODER_PLAZA = {
  tajo: {forma: 'linea', largo: 150, ancho: 18, dano: 1.2},
  grieta: {forma: 'linea', largo: 120, ancho: 22, dano: 1},
  rayos: {forma: 'rayos', n: 3, r: 150, dano: 1},
  nova: {forma: 'circulo', r: 56, dano: 1},
  almas: {forma: 'alma', r: 160, dano: 1.5},
  luz: {forma: 'linea', largo: 240, ancho: 20, dano: 1.5}, // Libera (espada y arco del Alba)
  arcoiris: {forma: 'linea', largo: 320, ancho: 26, dano: 3}, // Cetro de la Media Luna
};
// las míticas con nombre propio tienen además su golpe de película
const MITICAS = {hx370: {k: 'luz', cada: 4}, hx379: {k: 'luz', cada: 4}, hx374: {k: 'arcoiris', cada: 5}};

// qué poderes lleva un arma: [{k, cada}] (cada: cada cuántos ataques salta). almas no cuenta ataques: salta al botar a alguien.
export function poderesDe(w) {
  const t = w && TEMPLATES[w.k]; if (!t) return [];
  const out = [];
  if (t.q >= 5 && t.poder && PODERES[t.poder]) out.push({k: t.poder, cada: PODERES[t.poder].cada});
  if (MITICAS[t.id]) out.push({...MITICAS[t.id]});
  return out;
}
// si el poder k soltado desde (x, y) hacia a toca el punto (tx, ty)
export function toca(k, x, y, a, tx, ty) {
  const p = PODER_PLAZA[k]; if (!p) return false;
  if (p.forma === 'linea') return enLinea(x, y, a, p.largo, p.ancho, tx, ty);
  if (p.forma === 'circulo') return Math.hypot(tx - x, ty - y) <= p.r + 6;
  return false;
}
// cuánto pega: base es el golpe normal del arma; a otra persona nunca más que el tope de la plaza
export function danoPoder(k, base, aPersona) {
  const d = Math.max(1, Math.round((Number(base) || 1) * (PODER_PLAZA[k]?.dano || 1)));
  return aPersona ? Math.min(TOPE_PLAZA, d) : d;
}
// los rayos (y el alma) buscan a los más cercanos dentro del alcance
export function rayosSobre(x, y, lista, n = PODER_PLAZA.rayos.n, r = PODER_PLAZA.rayos.r) {
  return lista.map((o) => [o, Math.hypot(o.x - x, o.y - y)]).filter(([, d]) => d <= r).sort((p, q) => p[1] - q[1]).slice(0, n).map(([o]) => o);
}
