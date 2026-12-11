// Botín de armas: qué suelta cada mazmorra, el jefe y los cofres, y qué vende la armería del día.
// Datos puros, compartidos por el servidor y el navegador. rng() devuelve 0..1.
import {TEMPLATES} from './plaza-catalog.mjs';
import {ARMAS} from './plaza-armas-lista.mjs';
import {generarMazmorra} from './plaza-salas.mjs';
import {CAL_OLAS} from './plaza-calabozo.mjs';

// calidades que suelta cada mazmorra (el jefe, la más alta) y los elementos que salen más seguido.
// Las legendarias van aparte: casi nunca, y sobre todo en el Infierno (PROB_LEG es la del jefe; un cofre, la quinta parte).
export const RANGO_Q = {cripta: [1, 3], catedral: [2, 3], fortaleza: [2, 4], infierno: [3, 4]};
export const PROB_LEG = {cripta: 0.01, catedral: 0.015, fortaleza: 0.05, infierno: 0.25};
const ELEM = {cripta: [null, 'sombra', 'veneno'], catedral: ['arcano', 'rosa', 'luz', 'hielo', 'agua'], fortaleza: [null, 'hielo', 'luz', 'agua'], infierno: ['fuego', 'sombra']};
export const PRECIO_ARMA = [0, 45, 95, 190, 380];

const rango = (maz) => RANGO_Q[maz] || RANGO_Q.cripta;
export const armasDe = (maz) => { const [lo, hi] = rango(maz); return ARMAS.filter((a) => a[3] >= lo && a[3] <= hi).map((a) => a[0]); };

// elige con peso: las de su elemento valen el triple
export function elegirArma(maz, ids, rng) {
  const el = ELEM[maz] || [], w = ids.map((id) => (el.includes(TEMPLATES[id].el ?? null) ? 3 : 1));
  let r = rng() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) if ((r -= w[i]) < 0) return ids[i];
  return ids[ids.length - 1];
}
export const LEGENDARIAS = ARMAS.filter((a) => a[3] === 5).map((a) => a[0]);
export const armaLegendaria = (maz, rng = Math.random) => elegirArma(maz, LEGENDARIAS, rng);
const leg = (maz) => PROB_LEG[maz] ?? PROB_LEG.cripta;
export const armaJefe = (maz, rng = Math.random) => (rng() < leg(maz) ? armaLegendaria(maz, rng) : elegirArma(maz, armasDe(maz).filter((id) => TEMPLATES[id].q === rango(maz)[1]), rng));
// cofre: casi siempre una de calidad bajo la del jefe; una de cada diez, la del jefe; muy rara vez, una legendaria
export function armaCofre(maz, rng = Math.random) {
  if (rng() < leg(maz) / 5) return armaLegendaria(maz, rng);
  const hi = rango(maz)[1], top = rng() < 0.1;
  return elegirArma(maz, armasDe(maz).filter((id) => (top ? TEMPLATES[id].q === hi : TEMPLATES[id].q < hi)), rng);
}

// cuántos cofres y salas secretas tiene el mapa de esa partida (tope de lo que el navegador puede reclamar)
export const cofresDe = (run) => generarMazmorra(run.seed, run.maz).salas.filter((s) => s.tipo === 'tesoro' || s.tipo === 'secreta').length;

// Lo que deja una partida ya validada: armas (ids) y cristales de forja.
// Pasar todas las oleadas da 1 cristal; el jefe, 2 más y su arma. Cada cofre: mitad arma, mitad cristal.
export function botinCalabozo(run, valida, cofres, rng = Math.random) {
  const out = {armas: [], cristales: 0};
  if (!run || !valida) return out;
  if (valida.olas >= CAL_OLAS) out.cristales += 1;
  if (valida.jefe) { out.cristales += 2; out.armas.push(armaJefe(run.maz, rng)); }
  const n = Math.min(cofresDe(run), Math.max(0, Math.floor(Number(cofres) || 0)));
  for (let i = 0; i < n; i++) if (rng() < 0.5) out.armas.push(armaCofre(run.maz, rng)); else out.cristales += 1;
  return out;
}

// Armería de la plaza: 6 armas por día (calidades 1,2,2,3,3,4), iguales para todos durante el día.
const hash = (str) => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const sem = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export function armasDelDia(day) {
  const r = sem(hash('armeria' + day)), out = [];
  for (const q of [1, 2, 2, 3, 3, 4]) {
    const ids = ARMAS.filter((a) => a[3] === q && !out.includes(a[0])).map((a) => a[0]);
    out.push(ids[Math.floor(r() * ids.length)]);
  }
  return out;
}
export const precioArma = (id) => PRECIO_ARMA[TEMPLATES[id]?.q] || 0;
