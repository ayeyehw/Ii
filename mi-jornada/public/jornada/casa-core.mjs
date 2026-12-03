// Reglas puras de las casas: muebles en una cuadrícula isométrica, con huella, giro y choques.
// Una casilla (i, j): i baja hacia la derecha en pantalla, j baja hacia la izquierda.
// Un mueble guarda su esquina de atrás (i, j) y su vista dir 0..3; en las vistas impares la huella se voltea.

export const MUEBLES = {
  sofa_gato: {name: 'Sofá gato', fp: [1, 3], sentar: true, txt: 'Ronronea si te sientas encima.'},
  sofa_musgo: {name: 'Sofá de musgo', fp: [1, 3], sentar: true, txt: 'Con una gallina de peluche que nadie reclama.'},
};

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

// blocked: casillas donde hay alguien parado (no se le puede poner un mueble encima).
export function canPlace(casa, m, ignoreUid = null, blocked = []) {
  if (!MUEBLES[m.tpl]) return false;
  const taken = new Set(blocked.map(([a, b]) => a + ',' + b));
  for (const o of casa.items.values()) if (o.uid !== ignoreUid) for (const [a, b] of cellsOf(o)) taken.add(a + ',' + b);
  for (const [a, b] of cellsOf(m)) {
    if (a < 0 || b < 0 || a >= casa.w || b >= casa.h) return false;
    if (a === casa.door[0] && b === casa.door[1]) return false;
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

// Orden de dibujo: primero lo que queda más atrás (su esquina de adelante más lejos de la cámara).
export function drawOrder(casa) {
  const key = (m) => { const [ni, nj] = fpOf(m.tpl, m.dir); return m.i + ni + m.j + nj; };
  return [...casa.items.values()].sort((a, b) => key(a) - key(b) || a.i - b.i);
}

// ¿Qué mueble ocupa la casilla (i, j)?
export function at(casa, i, j) {
  for (const m of casa.items.values()) for (const [a, b] of cellsOf(m)) if (a === i && b === j) return m;
  return null;
}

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
