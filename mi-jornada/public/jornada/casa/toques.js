// Qué hace un toque en la pieza, sin dibujar nada (se prueba en Node).
// toque: {uid?, i, j}: el mueble tocado (el de más arriba) y la casilla del piso bajo el dedo.
// casa: {plano, w, h, door, muebles} como llega del servidor. yo: {x, y} en unidades de la casa (16 por casilla).
// Devuelve {t: 'prender', uid} | {t: 'ronronear', uid} | {t: 'sentar', uid, i, j, camino} | {t: 'caminar', camino} | null.
import {createCasa, cellsOf, isFree, MUEBLES, pasa, mismoNivel, hayCasilla} from '../casa-core.mjs';

export const U = 16, SENTAR_R = 40;
const RONRONEA = new Set(['sofa_gato']);

export function grillaDe(casa) {
  const g = createCasa({plano: casa.plano, w: casa.w, h: casa.h, door: casa.door});
  for (const m of casa.muebles || []) if (MUEBLES[m.tpl]) g.items.set(m.uid, m);
  return g;
}
export const casillaDe = (x, y) => [Math.floor(x / U), Math.floor(y / U)];
const centro = ([i, j]) => [(i + 0.5) * U, (j + 0.5) * U];

// Camino más corto (pasos de una casilla) desde donde estoy hasta la primera casilla libre que cumpla meta(i, j);
// entre las que cumplen, la más cercana a `cerca` si se da. Siempre empieza en mi casilla.
export function caminoHasta(g, desde, meta, cerca = null) {
  const k = (c) => c[0] + ',' + c[1], prev = new Map([[k(desde), null]]), q = [desde], hallados = [];
  let corte = Infinity;
  for (let n = 0; n < q.length; n++) {
    const c = q[n], d = largo(prev, c);
    if (d > corte) break;
    if (meta(c[0], c[1])) { hallados.push(c); corte = cerca ? Infinity : d; if (!cerca) break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = [c[0] + di, c[1] + dj];
      if (prev.has(k(a)) || !isFree(g, a[0], a[1]) || !pasa(g, c, a)) continue;
      prev.set(k(a), k(c)); q.push(a);
    }
  }
  if (!hallados.length) return null;
  const dist = (c) => (cerca ? Math.hypot(c[0] - cerca[0], c[1] - cerca[1]) : 0) * 1000 + largo(prev, c);
  const fin = hallados.sort((a, b) => dist(a) - dist(b))[0], out = [];
  for (let c = k(fin); c; c = prev.get(c)) out.unshift(c.split(',').map(Number));
  return out;
}
function largo(prev, c) { let n = 0; for (let x = prev.get(c[0] + ',' + c[1]); x; x = prev.get(x)) n++; return n; }

export function queHace(toque, casa, yo) {
  const g = grillaDe(casa), m = toque?.uid ? g.items.get(toque.uid) : null, M = m && MUEBLES[m.tpl], desde = casillaDe(yo.x, yo.y);
  if (M?.luz) return {t: 'prender', uid: m.uid};
  if (m && RONRONEA.has(m.tpl)) return {t: 'ronronear', uid: m.uid};
  if (M?.sentar && !m.sobre && !m.muro) {
    const celdas = cellsOf(m), [i, j] = celdas.find(([a, b]) => a === toque.i && b === toque.j) || celdas[0];
    const [sx, sy] = centro([i, j]), alcanza = (a, b) => Math.hypot((a + 0.5) * U - sx, (b + 0.5) * U - sy) <= SENTAR_R && mismoNivel(g, [a, b], [i, j]);
    if (Math.hypot(yo.x - sx, yo.y - sy) <= SENTAR_R && mismoNivel(g, desde, [i, j])) return {t: 'sentar', uid: m.uid, i, j, camino: []};
    const camino = caminoHasta(g, desde, alcanza, [i, j]);
    return camino && {t: 'sentar', uid: m.uid, i, j, camino};
  }
  if (m) {                                                       // un mueble sin uso: ir a su lado
    const base = m.sobre ? g.items.get(m.sobre.uid) : m, celdas = base ? cellsOf(base) : [];
    if (!celdas.length) return null;
    const junto = (a, b) => celdas.some(([c, d]) => Math.abs(c - a) + Math.abs(d - b) === 1 && pasa(g, [c, d], [a, b]));
    const camino = caminoHasta(g, desde, junto, [toque.i, toque.j]);
    return camino && {t: 'caminar', camino};
  }
  if (!hayCasilla(g, toque.i, toque.j)) return null;
  const camino = isFree(g, toque.i, toque.j) ? caminoHasta(g, desde, (a, b) => a === toque.i && b === toque.j)
    : caminoHasta(g, desde, () => true, [toque.i, toque.j]);
  return camino && {t: 'caminar', camino};
}

// ¿Cabe el pie en (x, y)? Las cuatro esquinas de su huella (px a cada lado, py arriba y abajo) en casillas libres y sin
// quedar a caballo de un borde que no se camina (el del altillo o el costado de los peldaños).
export function cabePie(g, x, y, px, py) {
  if (x - px < 0 || y - py < 0) return false;
  const [i0, j0] = casillaDe(x - px, y - py), [i1, j1] = casillaDe(x + px, y + py);
  return [[i0, j0], [i1, j0], [i0, j1], [i1, j1]].every(([i, j]) => isFree(g, i, j))
    && pasa(g, [i0, j0], [i1, j0]) && pasa(g, [i0, j1], [i1, j1]) && pasa(g, [i0, j0], [i0, j1]) && pasa(g, [i1, j0], [i1, j1]);
}
