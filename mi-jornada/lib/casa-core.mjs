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

export function canPlace(casa, m, ignoreUid = null) {
  if (!MUEBLES[m.tpl]) return false;
  const taken = new Set();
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
