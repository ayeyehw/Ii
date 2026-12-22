// Cómo caminan los enemigos del mundo: en línea recta si se puede y, si algo tapa, por un camino corto que lo rodea.
// Funciones puras sobre la grilla de 8 px de plaza-maps; la ruta queda guardada en el enemigo (m.ruta) y se rehace de a ratos.
import {celdaLibre, walkable, alcanzable} from './plaza-maps.mjs';
import {nidosTierras} from './plaza-tierras.mjs';

const C = 8, RADIO = 40; // hasta 320 px a cada lado: más que la correa de una bestia
export const pisaBestia = (m, x, y) => walkable(m.map, x, y) && !m.noPisa?.(x, y);
// ¿se llega caminando derecho? (cada 5 px)
export function recta(pisa, x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 5));
  for (let i = 1; i < n; i++) if (!pisa(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false;
  return true;
}
const VEC = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
// Camino más corto dentro de una ventana alrededor de quien camina: [[x, y], …] sin el punto de partida, o null si no se llega.
export function rutaCorta(m, tx, ty) {
  const ci = Math.floor(m.x / C), cj = Math.floor(m.y / C), W = RADIO * 2 + 1, visto = new Map();
  const abre = (i, j) => { const k = j * W + i; let v = visto.get(k); if (v === undefined) { const gi = ci - RADIO + i, gj = cj - RADIO + j; v = celdaLibre(m.map, gi, gj) && !m.noPisa?.(gi * C + 4, gj * C + 4); visto.set(k, v); } return v; };
  let gi = Math.floor(tx / C) - ci + RADIO, gj = Math.floor(ty / C) - cj + RADIO;
  if (gi < 0 || gj < 0 || gi >= W || gj >= W) return null;
  if (!abre(gi, gj)) { // el destino está pegado a algo: vale la celda libre de al lado
    let mejor = null, bd = 9; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = gi + di, j = gj + dj, d = di * di + dj * dj; if (d < bd && i >= 0 && j >= 0 && i < W && j < W && abre(i, j)) { bd = d; mejor = [i, j]; } }
    if (!mejor) return null; [gi, gj] = mejor;
  }
  const ini = RADIO * W + RADIO, meta = gj * W + gi, g = new Map([[ini, 0]]), de = new Map(), hecho = new Set();
  const h = (k) => { const a = Math.abs(k % W - gi), b = Math.abs(Math.floor(k / W) - gj); return Math.max(a, b) + 0.414 * Math.min(a, b); };
  const heap = [[h(ini), ini]];
  const mete = (e) => { let i = heap.push(e) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const saca = () => { const r = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; for (let i = 0; ;) { const a = i * 2 + 1, b = a + 1; let n = i; if (a < heap.length && heap[a][0] < heap[n][0]) n = a; if (b < heap.length && heap[b][0] < heap[n][0]) n = b; if (n === i) break; [heap[n], heap[i]] = [heap[i], heap[n]]; i = n; } } return r; };
  for (let n = 0; heap.length && n < 2500; n++) {
    const k = saca()[1]; if (k === meta) break; if (hecho.has(k)) { n--; continue; } hecho.add(k);
    const i = k % W, j = Math.floor(k / W);
    for (const [di, dj, c] of VEC) {
      const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= W || b >= W || !abre(a, b)) continue;
      if (di && dj && (!abre(a, j) || !abre(i, b))) continue; // sin cortar esquinas
      const nk = b * W + a, gn = g.get(k) + c; if (gn < (g.get(nk) ?? Infinity)) { g.set(nk, gn); de.set(nk, k); mete([gn + h(nk), nk]); }
    }
  }
  if (meta !== ini && !de.has(meta)) return null;
  const out = []; for (let k = meta; k !== ini && k !== undefined; k = de.get(k)) out.push([(ci - RADIO + k % W) * C + 4, (cj - RADIO + Math.floor(k / W)) * C + 4]);
  return out.reverse();
}
export function largoRuta(m, r) { let l = 0, x = m.x, y = m.y; for (const [a, b] of r) { l += Math.hypot(a - x, b - y); x = a; y = b; } return l; }

// Un paso de v px hacia (tx, ty). Devuelve false si no hay cómo llegar o quedó trabado.
const GIROS = [0, 0.6, -0.6, 1.2, -1.2, 1.7, -1.7];
export function andar(m, tx, ty, v, now) {
  const pisa = (x, y) => pisaBestia(m, x, y); let px = tx, py = ty;
  if (recta(pisa, m.x, m.y, tx, ty)) m.ruta = null;
  else {
    if (now >= (m.rutaAt || 0) && (!m.ruta || now - m.rutaT > 900 || Math.hypot(m.rutaA[0] - tx, m.rutaA[1] - ty) > 20)) { m.ruta = rutaCorta(m, tx, ty); m.rutaA = [tx, ty]; m.rutaT = now; m.rutaAt = now + 400; }
    if (!m.ruta) return false;
    while (m.ruta.length && Math.hypot(m.ruta[0][0] - m.x, m.ruta[0][1] - m.y) < 4) m.ruta.shift();
    if (m.ruta.length > 1 && recta(pisa, m.x, m.y, ...m.ruta[1])) m.ruta.shift(); // atajo: el paso que sigue ya se ve
    if (m.ruta.length) [px, py] = m.ruta[0];
  }
  const dx = px - m.x, dy = py - m.y, d = Math.hypot(dx, dy); if (d < 0.5) return true;
  const a = Math.atan2(dy, dx), l = Math.min(d, v);
  for (const g of GIROS) { const nx = m.x + Math.cos(a + g) * l, ny = m.y + Math.sin(a + g) * l; if (pisa(nx, ny)) { m.x = nx; m.y = ny; return true; } }
  return false;
}
// ¿Lo ve? Tiene que haber un camino que no dé una vuelta enorme: nadie te huele detrás de un muro, un barranco o un lago.
export function loVe(m, p, now) {
  if (recta((x, y) => pisaBestia(m, x, y), m.x, m.y, p.x, p.y)) return true;
  if (now < (m.ciego || 0)) return false;
  const r = rutaCorta(m, p.x, p.y); if (r && largoRuta(m, r) < Math.hypot(p.x - m.x, p.y - m.y) * 1.6 + 16) return true;
  m.ciego = now + 700; return false;
}
// Se hace a un lado de los que tiene encima: dos cuerpos no caben en el mismo lugar.
export const CUERPO = 13;
export function apartar(m, otros, esc = () => 1) {
  let ax = 0, ay = 0;
  for (const o of otros) { if (o === m || o.map !== m.map) continue; const dx = m.x - o.x, dy = m.y - o.y, d = Math.hypot(dx, dy), q = CUERPO * (esc(m) + esc(o)) / 2; if (d >= q) continue; const a = d > 0.1 ? Math.atan2(dy, dx) : (m.id < o.id ? 0 : Math.PI), f = (q - d) * 0.5; ax += Math.cos(a) * f; ay += Math.sin(a) * f; }
  const l = Math.hypot(ax, ay); if (l < 0.3) return; const k = Math.min(1, 5 / l), nx = m.x + ax * k, ny = m.y + ay * k;
  if (pisaBestia(m, nx, ny)) { m.x = nx; m.y = ny; } else if (pisaBestia(m, nx, m.y)) m.x = nx; else if (pisaBestia(m, m.x, ny)) m.y = ny;
}
// Las guaridas de las Tierras a las que se llega caminando (se calcula una vez).
let abiertas = null;
export const guaridas = () => (abiertas ||= nidosTierras().filter((g) => alcanzable('tierras', g.x, g.y)));
