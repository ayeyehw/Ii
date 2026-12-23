// La parcela propia del Huerto: se siembra, se riega y crece en horas reales aunque no estés. Regar la de otra persona
// le suma cosecha a las dos. De noche los topos y los cuervos roban, salvo que el espantapájaros tenga tu arma.
const H = 3600000;
// ms: cuánto demora sin riego. pl: qué dibujo usa (planta<pl>0 y planta<pl>1 del Huerto; el trigo tiene el suyo).
export const CULTIVOS = {
  trigo: {nom: 'Trigo', ms: 3 * H, precio: 1, pl: -1},
  zanahoria: {nom: 'Zanahoria', ms: 5 * H, precio: 2, pl: 2},
  tomate: {nom: 'Tomate', ms: 8 * H, precio: 3, pl: 0},
  repollo: {nom: 'Repollo morado', ms: 12 * H, precio: 4, pl: 1},
  choclo: {nom: 'Choclo', ms: 20 * H, precio: 5, pl: 3},
};
export const IDS_CULTIVO = Object.keys(CULTIVOS), esCultivo = (k) => typeof k === 'string' && Object.hasOwn(CULTIVOS, k);
// Los ocho cajones que hay dibujados (x al centro, y al pie). Si hay más de ocho personas, el letrero cambia de hoja.
export const CAJONES = [[66, 338], [136, 338], [240, 338], [306, 338], [66, 394], [136, 394], [240, 394], [306, 394]];
export const POR_HOJA = CAJONES.length, HOJAS_MAX = 8;
export const ESPANTA = {x: 172, y: 476}, LETRERO_PARCELAS = {x: 352, y: 386};
export const BASE = 3, RIEGOS_AJENOS = 3, AYUDA_MAX = 3, ROBO_MAX = 2, GIGANTE_N = 6, GIGANTE_MONEDAS = 15;
const APURA = 0.1; // cada riego acorta el total en un 10 %

export const demora = (c) => CULTIVOS[c.k].ms * (1 - APURA * c.rg.length);
export const avance = (c, now) => Math.max(0, Math.min(1, (now - c.at) / demora(c)));
export const falta = (c, now) => Math.max(0, Math.ceil(c.at + demora(c) - now));
export const lista = (c, now) => falta(c, now) === 0;
// Cuántas veces dieron las 3 de la mañana (hora de Chile) desde que se sembró: a esa hora pasan los ladrones.
export const noches = (a, b) => Math.max(0, Math.floor((b - 6 * H) / (24 * H)) - Math.floor((a - 6 * H) / (24 * H)));
export const robado = (c, now) => (c.esp ? 0 : Math.min(ROBO_MAX, noches(c.at, now)));
// De vez en cuando sale un zapallo gigante, sin importar qué sembraste. Cada riego lo hace más probable (4 % a 24 %).
export const esGigante = (c) => c.s < 0.04 + 0.05 * c.rg.length;
export const puedeRegar = (c, owner, dueno, now) => !!c && !lista(c, now) && !c.rg.some((r) => r.o === owner) && (owner === dueno || c.rg.filter((r) => r.o !== dueno).length < RIEGOS_AJENOS);
export const cosechaDe = (c, now, ayuda = 0) => { const rob = robado(c, now), gig = esGigante(c); return {n: BASE + c.rg.length + ayuda + (gig ? GIGANTE_N : 0) - rob, rob, gig}; };

export const nuevaTierra = () => ({l: []});
export const miParcela = (h, owner) => h.l.findIndex((q) => q && q.o === owner);
const ocupadas = (h) => h.l.filter(Boolean).length;
// siempre hay al menos un cajón libre a la vista de alguien: al llenarse una hoja aparece otra
export const hojasDe = (h) => Math.min(HOJAS_MAX, Math.max(Math.floor(ocupadas(h) / POR_HOJA) + 1, Math.ceil(h.l.length / POR_HOJA)));
// El cajón que pides si está libre; si ya no queda ninguno en todo el campo, el de quien lleva más tiempo sin venir.
export function tomarParcela(h, i, owner, name, look, now) {
  const tope = hojasDe(h) * POR_HOJA;
  if (!Number.isInteger(i) || i < 0 || i >= tope) return -1;
  if (h.l[i]) { if (ocupadas(h) < HOJAS_MAX * POR_HOJA) return -1; i = h.l.reduce((a, q, j) => (q.u < h.l[a].u ? j : a), 0); if (now - h.l[i].u < 14 * 24 * H) return -1; }
  while (h.l.length < i) h.l.push(null);
  h.l[i] = {o: owner, name, look: look ?? null, u: now, c: null}; return i;
}
export const pubTierra = (h, owner, now) => ({hojas: hojasDe(h), l: h.l.map((q, i) => (q ? {i, name: q.name, mio: q.o === owner || undefined, c: q.c ? pubCultivo(q.c, q.o, owner, now) : null} : null)).filter(Boolean)});
const pubCultivo = (c, dueno, owner, now) => ({k: c.k, f: falta(c, now), tot: Math.round(demora(c)), rg: c.rg.length, riega: puedeRegar(c, owner, dueno, now), gig: lista(c, now) && esGigante(c), ...(dueno === owner ? {esp: c.esp, ay: c.rg.filter((r) => r.o !== dueno).map((r) => r.name)} : {})});

export const exportTierra = (h) => h;
export function importTierra(w) {
  const h = nuevaTierra(), txt = (v) => (typeof v === 'string' ? v.slice(0, 40) : ''), vistos = new Set();
  for (const q of Array.isArray(w?.l) ? w.l.slice(0, HOJAS_MAX * POR_HOJA) : []) {
    if (!q || typeof q.o !== 'string' || vistos.has(q.o)) { h.l.push(null); continue; }
    vistos.add(q.o); const c = q.c, ok = c && esCultivo(c.k) && Number.isFinite(c.at);
    h.l.push({o: q.o, name: txt(q.name), look: q.look ?? null, u: Number.isFinite(q.u) ? q.u : 0, c: ok ? {k: c.k, at: c.at, s: Number.isFinite(c.s) ? c.s : 1, esp: typeof c.esp === 'string' ? c.esp : null, rg: (Array.isArray(c.rg) ? c.rg : []).filter((r) => r && typeof r.o === 'string').slice(0, RIEGOS_AJENOS + 1).map((r) => ({o: r.o, name: txt(r.name)}))} : null});
  }
  while (h.l.length && !h.l.at(-1)) h.l.pop();
  return h;
}
