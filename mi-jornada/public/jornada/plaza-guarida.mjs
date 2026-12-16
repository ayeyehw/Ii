// La Guarida larga: piezas hechas a mano, de distinto tamaño, unidas por puertas como las salas de siempre.
// Reglas puras, compartidas por el servidor y el navegador: con la misma semilla los dos arman el mismo tramo.
// El tramo 1 es el piso 21 (el primero de la etapa guarida): vestíbulo con fogata, Pasillo de los faroles,
// Sala de pelea y la Flor, con una sala escondida que cuelga del pasillo (al norte o al sur).
import {azar, geoSala} from './plaza-salas.mjs';

// Un grupo dormido: sus miembros se paran alrededor del centro, en el orden de pack.k.
const OFS = [[0, 0], [-22, 12], [22, 12], [0, 26]];
export const miembrosDe = (pack) => [...pack.k].map((k, i) => ({k, x: pack.x + OFS[i][0], y: pack.y + OFS[i][1]}));

// Grupos dormidos del pasillo: esperan quietos. Un grupo despierta cuando alguien entra en su vista (VISTA px de
// cualquiera de sus miembros), cuando le pegan o cuando despierta un grupo vecino (centros a VECINO px o menos, en cadena).
export const VISTA = 150, VECINO = 200;
export const enVista = (miembros, jugadores, r = VISTA) => miembros.some((m) => jugadores.some((j) => Math.hypot(m.x - j.x, m.y - j.y) <= r));
// Los despiertos de antes, los tocados ahora y todos los que se alcanzan desde un tocado saltando de vecino en vecino.
export function despiertan(centros, despiertos, toques) {
  const out = new Set(despiertos), visto = new Set(), cola = [];
  for (const i of toques) if (!visto.has(i)) { visto.add(i); cola.push(i); }
  while (cola.length) {
    const i = cola.shift(); out.add(i);
    centros.forEach((c, j) => { if (!visto.has(j) && Math.hypot(c.x - centros[i].x, c.y - centros[i].y) <= VECINO) { visto.add(j); cola.push(j); } });
  }
  return out;
}

// «las celdas de 3×2 desde [x, y]»: el formato de 16×16 de las grietas de siempre, fila por fila
const celdas = (x, y, nx, ny) => { const out = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push([x + 16 * i, y + 16 * j]); return out; };

// Pasillo de los faroles: dos versiones. Cada una tiene una sola pareja de grupos que se despiertan entre sí
// (A: 1 y 2; B: 2 y 3). `puerta` es la x de la puerta que lleva a la escondida (arriba o abajo).
const PASILLOS = [
  {w: 1152, h: 256, puerta: 640, packs: [{x: 330, y: 150, k: 'LLqh'}, {x: 560, y: 116, k: 'hqEL'}, {x: 700, y: 180, k: 'LEqh'}, {x: 1000, y: 140, k: 'hLLE'}],
    hielo: [[420, 90, 96, 60], [820, 170, 112, 44]], grietas: celdas(560, 200, 2, 2), pilares: [[220, 100], [470, 196], [900, 96]]},
  {w: 1344, h: 224, puerta: 760, packs: [{x: 300, y: 110, k: 'qqL'}, {x: 500, y: 170, k: 'LhLq'}, {x: 740, y: 120, k: 'EqLh'}, {x: 900, y: 160, k: 'hEq'}, {x: 1180, y: 126, k: 'LLEq'}],
    hielo: [[580, 76, 120, 52], [1010, 150, 96, 46]], grietas: celdas(600, 160, 3, 2), pilares: [[400, 100], [650, 140], [1090, 100]]},
];
const PELEAS = [
  {w: 384, h: 224, monstruos: [...'qqhLLEE'], hielo: [[160, 150, 64, 40]]},
  {w: 448, h: 288, monstruos: [...'qhhLLqE'], grietas: celdas(208, 150, 2, 2), pilares: [[120, 110], [328, 110]]},
];

// El espejo da vuelta la pieza de arriba abajo, alrededor de la línea del medio del suelo. Siempre se entra por el
// oeste: un espejo izquierda↔derecha dejaría los grupos del fondo justo en la entrada.
function espejo(p) {
  const g = geoSala(p), Y = g.Y0 + g.Y1, o = {...p};
  if (p.packs) o.packs = p.packs.map((q) => ({...q, y: Y - q.y}));
  if (p.hielo) o.hielo = p.hielo.map(([x, y, w, h]) => [x, Y - y - h, w, h]);
  if (p.grietas) o.grietas = p.grietas.map(([x, y]) => [x, Y - y - 16]);
  if (p.pilares) o.pilares = p.pilares.map(([x, y]) => [x, Y - y]);
  return o;
}

const sala = (id, gx, gy, dist, tipo, extra) => ({id, gx, gy, dist, tipo, w: 384, h: 224, tema: 'piedra', pilares: [], jarrones: [], monstruos: [], ...extra});

// El tramo n de la Guarida (en este paso solo existe el 1). La semilla elige la versión del pasillo y de la pelea,
// si van en espejo y de qué lado del pasillo cuelga la escondida; el orden del tramo no cambia.
export function tramoGuarida(semilla, n = 1) {
  if (n !== 1) throw new Error('tramo ' + n);
  const r = azar(semilla), pv = r() < 0.5 ? 0 : 1, ev = r() < 0.5 ? 0 : 1, mp = r() < 0.5, me = r() < 0.5, norte = r() < 0.5;
  let {puerta, ...pas} = structuredClone(PASILLOS[pv]), pel = structuredClone(PELEAS[ev]); // copias: el juego no toca las tablas
  if (mp) pas = espejo(pas);
  if (me) pel = espejo(pel);
  return {seed: semilla, maz: 'guarida', mundo: 'guarida', larga: true, inicio: 0, jefe: 3, salas: [
    sala(0, 0, 1, 0, 'entrada', {fogata: [192, 104], pilares: [[112, 112], [272, 112]]}),
    sala(1, 1, 1, 1, 'pasillo', {...pas, [norte ? 'pn' : 'ps']: puerta}),
    sala(2, 2, 1, 2, 'pelea', pel),
    sala(3, 3, 1, 3, 'semijefe', {w: 448, h: 288, semi: 'flor', pilares: [[90, 96], [358, 96]]}),
    sala(4, 1, norte ? 0 : 2, 2, 'secreta', {cofre: true}),
  ]};
}

// Caídas: se perdonan tres; a la cuarta se acaba la vuelta.
export const CAIDAS_MAX = 3;
export const trasCaida = (caidas) => ({caidas: caidas + 1, fin: caidas + 1 > CAIDAS_MAX});
