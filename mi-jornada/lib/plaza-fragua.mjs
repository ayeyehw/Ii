// La Fragua del Portón: la zona entre La Plaza y las Tierras Calladas. Abajo se vuelve a la plaza; arriba, el torii
// lleva a las Tierras. A la izquierda la fragua de Bruni (el herrero) y a la derecha el Estanque de los espíritus.
// Arte de prototipo: jardín nocturno de CrossCode (la hoja Old Hideout que el grupo pasó), como el claro de las adopciones.
// Aquí vive solo la forma del lugar (dónde se choca, salidas, adornos con su pie); el dibujo está en plaza-fragua.js.
import {MUELLE, PESCADERA} from './plaza-pesca.mjs';

export const FRAGUA_W = 640, FRAGUA_H = 384;
export const BRUNI = {x: 226, y: 262}; // el herrero, frente a su horno (el yunque a su izquierda, el barril de temple al lado del horno)
export const ESTANQUE = {x: 506, y: 300, rx: 84, ry: 40};
export const MUELLE_RECT = [493, 314, 21, 38]; // x, y, ancho, alto: las tablas del muelle (se pisan aunque estén sobre el agua)
export const TORII = {x: 320, y: 178};
export const TABLADO = [514, 326, 92, 34]; // la terraza de madera del puesto de La del velo (entra un poco sobre el agua)
// Adornos con profundidad: [clave del arte, x, y (el pie)]. El arte sale de plaza/fragua.png (+ fragua.json).
export const DECOR = [
  ['bambuG', 46, 96], ['bambuG', 132, 82], ['bambuG', 214, 92], ['bambuG', 430, 90], ['bambuG', 520, 76],
  ['arbolM', 22, 150], ['arbolM2', 600, 150], ['arbolG', 640, 250],
  ['torii', TORII.x, TORII.y],
  ['casa', 150, 236], ['forja', 246, 238], ['temple', 268, 258], ['letrero', 112, 238],
  ['pila', 88, 286], ['cajonCobre', 124, 270], ['cajonLuna', 140, 280], ['lena', 52, 258], ['molde', 198, 284], ['molde2', 210, 290],
  ['farol', 292, 236], ['farol', 348, 236], ['farol', 286, 334], ['farol', 356, 334],
  ['baranda', 452, 232], ['baranda', 532, 232],
  ['roca', 612, 330], ['puesto', PESCADERA.x, PESCADERA.y], ['barril', 602, 358], ['cajonHielo', 532, 359], ['piedra1', 414, 352], ['piedra2', 262, 340],
  ['bambu1', 236, 380], ['bambu2', 256, 386], ['bambu3', 400, 384], ['bambu1', 14, 316], ['bambu2', 624, 290],
  ['arbusto', 50, 386], ['arbusto', 140, 392], ['arbusto', 540, 398], ['arbusto', 628, 384],
];
// Faroles (donde brilla la llama) y la boca de la forja, para la luz.
export const FAROLES = [[292, 236], [348, 236], [286, 334], [356, 334]];
export const HORNO = {x: 246, y: 222};
export const CHIMENEA = {x: 246, y: 152};

// Rectángulos que chocan [x, y, ancho, alto]
const MUROS = [
  [0, 0, FRAGUA_W, 136], [0, 136, 300, 24], [340, 136, 300, 24], // la fila del fondo: bambú y árboles (solo se pasa por el torii)
  [0, 0, 22, FRAGUA_H], [FRAGUA_W - 18, 0, 18, FRAGUA_H], // bordes de bambú
  [0, 362, 292, 22], [348, 362, 292, 22], // abajo: arbustos (la salida a la plaza queda al medio)
  [257, 156, 32, 24], [351, 156, 34, 24], // los pies del torii
  [70, 150, 150, 90], [218, 196, 66, 44], // la casa, y el horno con su fuelle (pegado a la casa, a la derecha)
  [68, 276, 42, 12], [40, 248, 26, 12], [112, 262, 42, 24], [257, 250, 22, 10], // pila, leña, cajones de mineral, barril de temple
  [BRUNI.x - 46, BRUNI.y - 8, 52, 10], // el yunque y el herrero
  [284, 228, 16, 9], [340, 228, 16, 9], [278, 326, 16, 9], [348, 326, 16, 9], // faroles
  [410, 220, 164, 13], // barandas
  [578, 314, 62, 18], [400, 342, 28, 12], [250, 330, 24, 12], // rocas
  [596, 226, 44, 26], // el tronco del árbol grande
  [PESCADERA.x - 29, PESCADERA.y - 12, 58, 12], // el puesto de la pescadera
  [594, 350, 16, 8], [522, 353, 21, 6], // el barril y el cajón de hielo
  [PESCADERA.x - 29, 326, 58, 10], // detrás del puesto no se pasa
];
const enRect = (x, y, [rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh;
export function enAgua(x, y) {
  const a = Math.atan2(y - ESTANQUE.y, x - ESTANQUE.x), d = Math.hypot((x - ESTANQUE.x) / ESTANQUE.rx, (y - ESTANQUE.y) / ESTANQUE.ry);
  return d < 1.02 * (1 + 0.07 * Math.sin(a * 4 + 1) + 0.04 * Math.sin(a * 9));
}
export function pisableFragua(x, y) {
  if (enRect(x, y, MUELLE_RECT)) return true;
  if (enRect(x, y, TABLADO)) return !MUROS.some((r) => enRect(x, y, r));
  if (enAgua(x, y)) return false;
  return !MUROS.some((r) => enRect(x, y, r));
}

export const MAPA_FRAGUA = {
  name: 'Fragua del Portón', grass: 'oscuro', w: FRAGUA_W, h: FRAGUA_H, fragua: true,
  sand: [], objects: [], itemSpots: [[300, 300], [396, 268], [120, 330], [244, 304], [380, 356]],
  spawn: [320, 350],
  exits: [
    {x: 296, y: 372, w: 48, h: 12, to: 'plaza', tx: 172, ty: 176, label: 'La Plaza'},
    {x: 300, y: 136, w: 40, h: 14, to: 'tierras', tx: 1600, ty: 2300, label: 'Tierras Calladas'},
  ],
  terreno: pisableFragua,
};
// Lo que se toca: el herrero (como antes) y la punta del muelle, para pescar.
export const PESCAR = {x: MUELLE.x, y: MUELLE.y};
export {PESCADERA};
