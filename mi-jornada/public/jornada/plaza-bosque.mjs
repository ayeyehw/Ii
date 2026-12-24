// El plano del Bosque: por dónde se camina, el agua y sus pasos, qué choca, salidas, asientos y hongos que lanzan.
// El dibujo está en plaza/nueva/bosque (hecho con art/plaza/z_bosque.py); si allá se mueve algo, se mueve también aquí.
const en = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const elipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
function lejos(x, y, C, ey) { // distancia a una línea quebrada
  let d = 1e9;
  for (let i = 1; i < C.length; i++) {
    const [x0, y0] = C[i - 1], dx = C[i][0] - x0, dy = (C[i][1] - y0) * ey, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * ey * dy) / (dx * dx + dy * dy)));
    d = Math.min(d, Math.hypot(x - x0 - u * dx, (y - y0) * ey - u * dy));
  }
  return d;
}
const RIO = [[146, 190], [160, 226], [172, 264], [180, 310], [220, 346], [296, 362], [380, 364], [450, 380], [520, 392]];
const PIEDRAS = [[452, 426], [474, 420], [491, 410], [508, 402], [526, 394], [543, 386], [560, 380]]; // las que llevan a la isla de la espada

export const ESPADA_BOSQUE = {x: 572, y: 369};
export const ARBOL_DORMIDO = {x: 372, y: 216}; // su boca es la entrada al calabozo
export const RECORDS_BOSQUE = {x: 284, y: 247};
export const FOGON_BOSQUE = {x: 440, y: 254}; // el fogón de Huesitos (reglas en plaza-fogon.mjs)
export const ESCONDITE_BOSQUE = {x: 62, y: 478, r: 10};
// los dos hongos te lanzan al otro lado del río
export const HONGOS_BOSQUE = [{k: 'hongoA', map: 'bosque', x: 236, y: 392, tx: 232, ty: 322}, {k: 'hongoB', map: 'bosque', x: 290, y: 428, tx: 284, ty: 326}];
export const SPRITES_BOSQUE = {columpio: [32, 103, 0, 0], tocon: [59, 37, 54, 8]};

const agua = (x, y) => lejos(x, y, RIO, 1.15) < 19 || elipse(x, y, 560, 392, 119, 63) || elipse(x, y, 146, 192, 46, 21);
const paso = (x, y) => en(x, y, 140, 253, 208, 280) || en(x, y, 317, 330, 344, 396) || lejos(x, y, PIEDRAS, 1.2) < 8 // los dos puentes y las piedras
  || elipse(x, y, 572, 372, 34, 15) || en(x, y, 627, 383, 696, 396); // la isla y el muelle
function terreno(x, y) {
  if (y > 510) return false;
  if (y < 225) return en(x, y, 354, 214, 390, 225) || en(x, y, 31, 200, 57, 225) || en(x, y, 655, 200, 681, 225) || en(x, y, 480, 208, 504, 225); // la boca del árbol, los dos arcos y el columpio
  return !agua(x, y) || paso(x, y);
}
const pie = (l, w, h) => l.map(([x, y]) => [x - w / 2, y - h, w, h]);
const bloques = [
  [146, 246, 56, 3], [146, 283, 56, 3], // barandas del puente
  ...pie([[108, 250], [222, 298], [518, 294], [66, 346], [352, 418], [468, 458], [642, 474]], 6, 4), // faroles de rama
  ...pie([[270, 297], [474, 297]], 18, 6), ...pie([[284, 247]], 38, 6), ...pie([[506, 244]], 12, 6), [417, 238, 46, 18], ...pie([[473, 254]], 20, 10), ...pie([[407, 254]], 6, 4), // la olla de Huesitos, su mesón y el letrero
   ...pie([[612, 230]], 24, 7), // menhires, cartel, farol viejo y cajón
  ...pie([[572, 368]], 28, 12), ...pie([[210, 330], [456, 376], [356, 392], [470, 502], [400, 298]], 14, 6), ...pie([[440, 372], [306, 334], [28, 400]], 22, 7), ...pie([[694, 424], [560, 516]], 30, 9), // la espada y las rocas
  ...pie([[206, 474], [446, 340]], 66, 10), ...pie([[262, 404]], 46, 4), ...pie([[236, 384], [290, 420]], 20, 6), // troncos huecos, red y hongos
  ...pie([[62, 494]], 56, 9), ...pie([[152, 446], [382, 402]], 22, 7), ...pie([[26, 300]], 20, 6), ...pie([[710, 338], [22, 372]], 12, 6),
];
export const MAPA_BOSQUE = {
  name: 'Bosque', w: 720, h: 520, grass: 'oscuro', sand: [], terreno, bloques,
  spawn: [44, 242],
  exits: [
    {x: 28, y: 196, w: 32, h: 14, to: 'plaza', tx: 688, ty: 178, label: 'Plaza'},
    {x: 652, y: 196, w: 32, h: 14, to: 'nido', tx: 92, ty: 286, label: 'Nido'},
  ],
  objects: [['columpio', 492, 226], ['tocon', 604, 316]],
  itemSpots: [[110, 236], [232, 262], [330, 262], [420, 262], [560, 262], [110, 330], [260, 310], [400, 330], [540, 316], [80, 440], [250, 450], [400, 440], [530, 488], [660, 300], [660, 490]],
};
