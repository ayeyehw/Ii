// El plano del Nido: el piso redondo, el puente al hueco del árbol, qué choca y dónde está cada cosa.
// El dibujo está en plaza/nueva/nido (hecho con art/plaza/z_nido.py); si allá se mueve algo, se mueve también aquí.
export const PODIO = {x: 184, y: 252};
export const CASA_POLLO = {x: 352, y: 236}; // al pie del trono
export const ESCONDITE_NIDO = {x: 252, y: 388, r: 12};

const terreno = (x, y) => ((x - 366) / 238) ** 2 + ((y - 320) / 112) ** 2 <= 1
  || (x >= 30 && x <= 146 && y >= 268 && y <= 300) || (x >= 32 && x <= 56 && y >= 254 && y <= 290); // el puente y el umbral del hueco
const pie = (l, h) => l.map(([x, y, w]) => [x - w / 2, y - h, w, h]);
const bloques = [
  [143, 238, 84, 14], [218, 206, 64, 18], [286, 176, 134, 32], [404, 196, 136, 27], [534, 240, 62, 18], // podio, incubadora, trono, botín y caja de música
  ...pie([[612, 288, 32], [588, 320, 46], [556, 326, 30], [598, 350, 32], [568, 356, 28], [546, 342, 18], [540, 366, 24], [558, 384, 28], [584, 372, 18], [526, 380, 18]], 11), [552, 330, 60, 54], // los huevos
  ...pie([[166, 394, 6], [236, 391, 6], [238, 408, 44], [276, 418, 38], [508, 408, 30], [480, 420, 26]], 9), // latas, fardo, bandeja, canasto y tinaja
  ...pie([[218, 372, 12], [330, 434, 12], [446, 430, 12], [128, 304, 12]], 4), // velas
];
export const MAPA_NIDO = {
  name: 'Nido del Pollo', w: 720, h: 520, grass: 'oscuro', sand: [], terreno, bloques,
  spawn: [92, 286],
  exits: [{x: 28, y: 250, w: 32, h: 16, to: 'bosque', tx: 668, ty: 240, label: 'Bosque'}],
  objects: [],
  itemSpots: [[190, 300], [260, 270], [300, 380], [380, 410], [440, 380], [480, 260], [500, 330], [180, 350]],
};
