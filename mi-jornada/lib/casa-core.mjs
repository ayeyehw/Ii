// Reglas puras de las casas: muebles en una cuadrícula isométrica, con huella, giro y choques.
// Una casilla (i, j): i baja hacia la derecha en pantalla, j baja hacia la izquierda.
// Un mueble guarda su esquina de atrás (i, j) y su vista dir 0..3; en las vistas impares la huella se voltea.
// Las alfombras van en el piso: se pisan, y un mueble puede ir encima (pero no otra alfombra).
import {TEMPLATES} from './plaza-catalog.mjs';

// Los muebles salen del catálogo de objetos (plantillas con casa.fp): una sola fuente para el servidor y el navegador.
export const MUEBLES = Object.fromEntries(Object.values(TEMPLATES).filter((t) => t.casa?.fp)
  .map((t) => [t.id, {name: t.name, txt: t.txt || '', col: t.col || '', costo: t.costo, ...t.casa}]));
export const esAlfombra = (tpl) => !!MUEBLES[tpl]?.alfombra;
// Cómo se ordena en la mochila: lo chico va encima de las mesas, lo de muro en la pared (las lámparas de pie son grandes).
export const tipoDe = (tpl) => { const m = MUEBLES[tpl]; return !m ? null : m.alfombra ? 'alfombras' : m.muro ? 'cuadros' : m.chico ? 'chicos' : 'grandes'; };

export function createCasa({w = 8, h = 8, door = [0, 0]} = {}) {
  return {w, h, door, items: new Map()};
}

export function fpOf(tpl, dir) {
  const [a, b] = MUEBLES[tpl].fp;
  return dir % 2 ? [b, a] : [a, b];
}

export function cellsOf({tpl, i, j, dir}) {
  const [ni, nj] = fpOf(tpl, dir), out = [];
  for (let a = 0; a < ni; a++) for (let b = 0; b < nj; b++) out.push([i + a, j + b]);
  return out;
}

// blocked: casillas donde hay alguien parado (no se le puede poner un mueble encima; una alfombra sí).
export function canPlace(casa, m, ignoreUid = null, blocked = []) {
  if (!MUEBLES[m.tpl]) return false;
  const rug = esAlfombra(m.tpl), taken = new Set(rug ? [] : blocked.map(([a, b]) => a + ',' + b));
  for (const o of casa.items.values()) if (o.uid !== ignoreUid && esAlfombra(o.tpl) === rug) for (const [a, b] of cellsOf(o)) taken.add(a + ',' + b);
  for (const [a, b] of cellsOf(m)) {
    if (a < 0 || b < 0 || a >= casa.w || b >= casa.h) return false;
    if (!rug && a === casa.door[0] && b === casa.door[1]) return false;
    if (taken.has(a + ',' + b)) return false;
  }
  return true;
}

export function place(casa, m) {
  if (!canPlace(casa, m)) return false;
  casa.items.set(m.uid, {uid: m.uid, tpl: m.tpl, i: m.i, j: m.j, dir: m.dir & 3});
  return true;
}

// Gira a la siguiente vista que quepa (desde la misma esquina). Devuelve la vista nueva o false.
export function rotate(casa, uid) {
  const m = casa.items.get(uid);
  if (!m) return false;
  for (let k = 1; k <= 3; k++) {
    const dir = (m.dir + k) & 3;
    if (canPlace(casa, {...m, dir}, uid)) { m.dir = dir; return dir; }
  }
  return false;
}

export function move(casa, uid, i, j) {
  const m = casa.items.get(uid);
  if (!m || !canPlace(casa, {...m, i, j}, uid)) return false;
  m.i = i; m.j = j;
  return true;
}

export function pickUp(casa, uid) {
  const m = casa.items.get(uid);
  if (!m) return null;
  casa.items.delete(uid);
  return m;
}

// Orden de dibujo: primero las alfombras; después lo que queda más atrás (su esquina de adelante más lejos de la cámara).
export function drawOrder(casa) {
  const key = (m) => { const [ni, nj] = fpOf(m.tpl, m.dir); return (esAlfombra(m.tpl) ? -1000 : 0) + m.i + ni + m.j + nj; };
  return [...casa.items.values()].sort((a, b) => key(a) - key(b) || a.i - b.i);
}

// ¿Qué mueble ocupa la casilla (i, j)? Las alfombras no cuentan (para eso está alfombraEn).
function cellAt(casa, i, j, rug) {
  for (const m of casa.items.values()) if (esAlfombra(m.tpl) === rug) for (const [a, b] of cellsOf(m)) if (a === i && b === j) return m;
  return null;
}
export const at = (casa, i, j) => cellAt(casa, i, j, false);
export const alfombraEn = (casa, i, j) => cellAt(casa, i, j, true);

export const isFree = (casa, i, j) => i >= 0 && j >= 0 && i < casa.w && j < casa.h && !at(casa, i, j);

// Camino más corto por casillas libres (pasos de una casilla). Con seat: true, la meta puede ser un asiento.
export function findPath(casa, from, to, {seat = false} = {}) {
  const [ti, tj] = to, goal = ti + ',' + tj;
  const okGoal = isFree(casa, ti, tj) || (seat && ti >= 0 && tj >= 0 && ti < casa.w && tj < casa.h && MUEBLES[at(casa, ti, tj)?.tpl]?.sentar);
  if (!okGoal) return null;
  const prev = new Map([[from[0] + ',' + from[1], null]]), q = [from];
  while (q.length) {
    const [i, j] = q.shift(), k = i + ',' + j;
    if (k === goal) {
      const path = []; for (let c = k; c; c = prev.get(c)) path.unshift(c.split(',').map(Number));
      return path;
    }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj, kk = a + ',' + b;
      if (prev.has(kk) || !(kk === goal || isFree(casa, a, b))) continue;
      prev.set(kk, k); q.push([a, b]);
    }
  }
  return null;
}

// Hacia dónde queda el frente de un asiento en cada vista (paso en casillas: [di, dj]).
export const seatFacing = (dir) => [[1, 0], [0, 1], [-1, 0], [0, -1]][dir & 3];

// Tienda del día: la misma para todos ese día (semilla = la fecha), sin repetidos.
const hash = (str) => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const TIENDA = {muebles: 6, paredes: 2, suelos: 2};
export function tiendaDelDia(day) {
  const r = rng(hash(String(day))), H = Object.values(TEMPLATES).filter((t) => t.cat === 'hogar' && t.costo > 0 && !t.retirado);
  const of = (f, n) => {
    const a = H.filter(f).map((t) => t.id).sort();
    for (let k = a.length - 1; k > 0; k--) { const x = Math.floor(r() * (k + 1)); [a[k], a[x]] = [a[x], a[k]]; }
    return a.slice(0, n);
  };
  return {muebles: of((t) => t.casa?.fp, TIENDA.muebles), paredes: of((t) => t.casa?.pared, TIENDA.paredes), suelos: of((t) => t.casa?.piso, TIENDA.suelos)};
}
