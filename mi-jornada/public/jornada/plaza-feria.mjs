// Los puestos propios del Mercadillo: dejas hasta seis cosas con su precio y se venden aunque no estés. Las monedas quedan
// en la caja del puesto hasta que vuelvas. De noche abre la barcaza: vende tres rarezas y, de paso, le compra algo a cada puesto.
import {TEMPLATES} from './plaza-catalog.mjs';
import {semilla, hash} from './plaza-mundo.mjs';
const H = 3600000, DIA = 24 * H;
// Los cinco puestos dibujados (x al centro, y al pie). Con más de cinco personas, el cartel cambia de hoja.
export const PUESTOS = [[214, 246], [84, 334], [164, 341], [244, 345], [636, 350]];
export const POR_FILA = PUESTOS.length, HOJAS_FERIA = 12, EJ = 6, PRECIO_MAX = 9999, VENTAS_MAX = 6;
export const CARTEL_FERIA = {x: 204, y: 360}, BARCAZA = {x: 586, y: 282};
export const BOLSA_NOCHE = 40, NOCHES_MAX = 3, SUELTA = 3 * DIA; // lo que gasta la barcaza en cada puesto por noche; un puesto vacío se suelta a los tres días

export const abreNoche = (now) => { const h = ((now / H) - 3 + 240) % 24; return h >= 20 || h < 6; }; // de 8 de la noche a 6 de la mañana, hora de Chile
export const nocheDe = (now) => Math.floor((now + H) / DIA); // la noche que empieza a las 20:00 de Chile
export const cierraNoche = (now) => Math.max(0, nocheDe(now) * DIA + 9 * H - now);
export const sugerido = (tpl) => Math.max(1, Math.round((TEMPLATES[tpl]?.precio || 1) * 1.3));
export const vendible = (it) => { const t = it && TEMPLATES[it.tpl]; return !!t && !t.unico && !it.liga_a && it.lugar === 'mochila'; };
export const precioOk = (p) => Number.isInteger(p) && p >= 1 && p <= PRECIO_MAX;

export const nuevaFeria = () => ({l: [], n: null});
export const miPuesto = (m, owner) => m.l.findIndex((q) => q && q.o === owner);
const usados = (m) => m.l.filter(Boolean).length, sinNada = (q) => !q.caja && !q.ej.some(Boolean);
export const hojasFeria = (m) => Math.min(HOJAS_FERIA, Math.max(Math.floor(usados(m) / POR_FILA) + 1, Math.ceil(m.l.length / POR_FILA)));
export function limpiarFeria(m, now) { // los puestos vacíos y olvidados quedan libres para otra persona
  m.l.forEach((q, i) => { if (q && sinNada(q) && now - q.u > SUELTA) m.l[i] = null; });
  while (m.l.length && !m.l.at(-1)) m.l.pop();
}
// El puesto que pides, si está libre. Si ya tenías otro y está vacío, te mudas.
export function tomarPuesto(m, i, owner, name, look, now) {
  const mio = miPuesto(m, owner);
  if (mio === i) return i;
  if (!Number.isInteger(i) || i < 0 || i >= hojasFeria(m) * POR_FILA || m.l[i] || (mio >= 0 && !sinNada(m.l[mio]))) return -1;
  const q = mio >= 0 ? m.l[mio] : {o: owner, ej: Array(EJ).fill(null), caja: 0, ven: []}; if (mio >= 0) m.l[mio] = null;
  while (m.l.length < i) m.l.push(null);
  m.l[i] = Object.assign(q, {name, look: look ?? null, u: now}); return i;
}
export function anotarVenta(q, de, tpl, n, p) { q.caja += n * p; q.ven = [{de, tpl, n, p}, ...q.ven].slice(0, VENTAS_MAX); }

// Cada noche alguien de la barcaza recorre los puestos y compra lo que está a buen precio (hasta una vez y media lo que vale).
export function pasarNoches(m, now) {
  const hoy = Math.floor((now - H) / DIA), out = []; // pasa a las diez de la noche, hora de Chile
  if (m.n === null) { m.n = hoy; return out; }
  const veces = Math.min(NOCHES_MAX, hoy - m.n); if (veces <= 0) return out;
  m.n = hoy;
  for (const q of m.l) for (let v = 0; q && v < veces; v++) {
    let bolsa = BOLSA_NOCHE;
    const l = q.ej.map((e, s) => ({e, s, r: e ? e.p / (TEMPLATES[e.it.tpl]?.precio || 0.01) : 9})).filter((x) => x.r <= 1.5).sort((a, b) => a.r - b.r);
    for (const {e, s} of l) {
      const n = Math.min(e.it.n || 1, 3, Math.floor(bolsa / e.p)); if (n < 1) continue;
      bolsa -= n * e.p; e.it.n = (e.it.n || 1) - n; if (e.it.n < 1) q.ej[s] = null;
      anotarVenta(q, null, e.it.tpl, n, e.p); out.push({o: q.o, tpl: e.it.tpl, n, p: e.p});
    }
  }
  return out;
}

// ---- las rarezas de la noche: un material de los difíciles, un arma buena y un paquete mojado que nadie ha abierto ----
const RAROS = [['piedra_lunar', 3, 24], ['sanguina', 3, 28], ['vidrio_grieta', 2, 30], ['diamante', 1, 38], ['obsidiana', 5, 22], ['pocion_azul', 3, 30]];
const ARMAS = Object.values(TEMPLATES).filter((t) => /^hx/.test(t.id) && t.slot === 'arma' && t.precio > 0 && !t.unico && t.icon);
const deCalidad = (q) => ARMAS.filter((t) => t.q === q), elige = (l, r) => l[Math.floor(r * l.length) % l.length];
export const PAQUETE = 60;
export function rarezas(noche) {
  const r = semilla(hash('barcaza|' + noche)), [tpl, n, precio] = elige(RAROS, r()), q = r() < 0.15 ? 5 : 4, a = elige(deCalidad(q), r());
  return [{k: 'raro', tpl, n, precio}, {k: 'arma', tpl: a.id, n: 1, precio: q === 5 ? 420 : 240}, {k: 'paquete', tpl: null, n: 1, precio: PAQUETE}];
}
export const abrirPaquete = (rng = Math.random) => { const u = rng(), q = u < 0.5 ? 2 : u < 0.86 ? 3 : u < 0.97 ? 4 : 5; return elige(deCalidad(q), rng()).id; };

export const pubFeria = (m, owner, pub) => ({hojas: hojasFeria(m), l: m.l.map((q, i) => q && {i, name: q.name, look: q.look, ej: q.ej.map((e) => e && {it: pub(e.it), p: e.p}), ...(q.o === owner ? {mio: true, caja: q.caja, ven: q.ven} : {})}).filter(Boolean)});
export const exportFeria = (m) => m;
export function importFeria(w) {
  const m = nuevaFeria(), txt = (v) => (typeof v === 'string' ? v.slice(0, 40) : ''), ent = (v, a = 0) => (Number.isFinite(v) && v > a ? Math.floor(v) : a), vistos = new Set();
  if (Number.isInteger(w?.n)) m.n = w.n;
  for (const q of Array.isArray(w?.l) ? w.l.slice(0, HOJAS_FERIA * POR_FILA) : []) {
    if (!q || typeof q.o !== 'string' || vistos.has(q.o)) { m.l.push(null); continue; }
    vistos.add(q.o);
    m.l.push({o: q.o, name: txt(q.name), look: q.look ?? null, u: ent(q.u), caja: ent(q.caja),
      ej: Array.from({length: EJ}, (_, s) => { const e = q.ej?.[s]; return e && TEMPLATES[e.it?.tpl] && precioOk(e.p) ? {it: e.it, p: e.p} : null; }),
      ven: (Array.isArray(q.ven) ? q.ven : []).filter((v) => TEMPLATES[v?.tpl]).slice(0, VENTAS_MAX).map((v) => ({de: v.de === null ? null : txt(v.de), tpl: v.tpl, n: ent(v.n, 1), p: ent(v.p, 1)}))});
  }
  while (m.l.length && !m.l.at(-1)) m.l.pop();
  return m;
}
