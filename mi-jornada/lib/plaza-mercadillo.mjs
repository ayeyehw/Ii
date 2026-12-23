// El plano del Mercadillo: las tablas del muelle, qué choca, la salida, los asientos y dónde se para cada vecino.
// El dibujo está en plaza/nueva/mercadillo (hecho con art/plaza/z_mercadillo.py); si allá se mueve algo, se mueve también aquí.
const en = (x, y, [x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const TABLAS = [[174, 220, 478, 366], [50, 248, 200, 366], [474, 274, 674, 366], [102, 360, 174, 491], [102, 463, 258, 491], [552, 360, 636, 437], [534, 436, 567, 476],
  [344, 190, 376, 222]]; // la última es la escalera del cerro, bajo el arco
export const OBRA_MUELLE = {x: 567, y: 400};
export const OLLA = {x: 452, y: 304}; // la olla de Panchito
export const SITIOS = {ramon: {x: 158, y: 443}, rosa: {x: 434, y: 351}, nieves: {x: 322, y: 351}, panchito: {x: 432, y: 316}};
export const ESCONDITE_MERCADILLO = {x: 440, y: 256, r: 12};
export const SPRITES_MERCADILLO = {taburete: [14, 15, 0, 0]};
// el barco crece con lo que donan entre todos: costillas, casco, mástil y listo
export const BARCO = {x: 640, y: 510, grua: [706, 480]};

const terreno = (x, y) => TABLAS.some((t) => en(x, y, t));
const pie = (l, w, h) => l.map(([x, y]) => [x - w / 2, y - h, w, h]);
const bloques = [
  ...pie([[214, 246], [84, 334], [164, 341], [244, 345], [636, 350]], 78, 28), // puestos
  [410, 280, 90, 24], ...pie([[498, 336]], 34, 10), // la olla y la mesa de naipes
  ...pie([[300, 230], [420, 230], [50, 368], [292, 368], [531, 368], [668, 300], [171, 432], [252, 470], [540, 454]], 7, 4), // faroles de boya
  ...pie([[486, 288], [398, 366], [278, 366], [489, 366], [105, 448]], 10, 5), // norays
  ...pie([[382, 360], [472, 363]], 36, 7), ...pie([[414, 364]], 20, 5), ...pie([[322, 240]], 22, 7), // macetas, rollo y tinaja
  ...pie([[178, 268], [62, 262], [658, 360], [292, 232], [276, 240], [90, 267]], 20, 7), ...pie([[122, 264]], 24, 6), // barriles, cajones y flotadores
  ...pie([[68, 356], [80, 368]], 30, 8), ...pie([[188, 367]], 7, 4), ...pie([[130, 430]], 30, 5), ...pie([[136, 492]], 70, 6), // pescado, cartel, balanza y tendal
  ...pie([[200, 474]], 38, 5), ...pie([[236, 488]], 6, 4), ...pie([[176, 486]], 12, 4), [516, 286, 36, 5], // banca, caña, balde y cordón de la barcaza
  ...pie([[567, 400]], 44, 6), // letrero de obra
];
export const MAPA_MERCADILLO = {
  name: 'Mercadillo', w: 720, h: 520, grass: 'claro', sand: [], terreno, bloques,
  spawn: [360, 244],
  exits: [{x: 344, y: 186, w: 32, h: 14, to: 'plaza', tx: 360, ty: 548, label: 'Plaza'}],
  objects: [['banca', 200, 474], ['taburete', 477, 341], ['taburete', 520, 343]],
  itemSpots: [[240, 262], [330, 262], [360, 300], [400, 330], [330, 330], [230, 290], [140, 360], [146, 400], [212, 484], [560, 310], [600, 380], [590, 420], [550, 440], [570, 350], [388, 244]],
};
