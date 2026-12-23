// El plano de la Plaza: por dónde se camina, qué choca, puertas, salidas, asientos y atajos. El dibujo está en plaza/nueva
// (hecho con art/plaza/mapa.py); si allá se mueve algo, se mueve también aquí.
import {TUNEL_HUERTO} from './plaza-huerto.mjs';
import {HONGOS_BOSQUE} from './plaza-bosque.mjs';
const CX = 360, CY = 356, K = 0.6; // centro del mosaico y de la fuente, y cuánto se aplasta un círculo en el piso
const elipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const en = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

export const FUENTE_PLAZA = {x: CX, y: 388, cy: CY};
export const QUIOSCO = {x: 668, y: 516};
export const PUERTA_CASAS = {x: 332, y: 144, w: 28, h: 20};
export const ESCONDITE = {x: 34, y: 430, r: 10};
// El resbalín baja de la calle a la explanada; el hongo te lanza de vuelta arriba.
export const ATAJOS = [{k: 'resbalin', map: 'plaza', x: 24, y: 180, tx: 24, ty: 266}, {k: 'hongo', map: 'plaza', x: 694, y: 264, tx: 690, ty: 182}, ...HONGOS_BOSQUE, ...TUNEL_HUERTO];
export const SPRITES_PLAZA = {silla: [14, 16, 12, 5]};

// jardineras curvas alrededor del mosaico
function jardinera(x, y) {
  const dx = x - CX, dy = (y - CY) / K, r = Math.hypot(dx, dy); if (r < 111 || r > 147) return false;
  const a = Math.abs((((Math.atan2(dy, dx) * 180 / Math.PI) % 90) + 90) % 90 - 45);
  return a < 29;
}
// el odeón se pisa por dentro y se entra por sus gradas; el resto de su borde choca
const odeon = (x, y) => elipse(x, y, 158, 418, 58, 34) && !elipse(x, y, 158, 412, 44, 17) && !en(x, y, 145, 412, 171, 456);
function terreno(x, y) {
  if (y < 200) { // la calle de arriba y las puertas de la fragua y las casitas
    if (y <= 190) return y >= 160 || en(x, y, 158, 146, 186, 160) || en(x, y, 332, 146, 360, 160);
    return en(x, y, 314, 190, 406, 200);
  }
  if (y < 264) return en(x, y, 314, 200, 406, 264); // la gran escalera; a los lados, el muro y los puestos
  if (y <= 492 && (y <= 486 || x > 250 && x < 470)) return !elipse(x, y, CX, CY, 57, 33) && !jardinera(x, y) && !odeon(x, y) && !elipse(x, y, 562, 438, 51, 23);
  if (en(x, y, 330, 480, 390, 592)) return true; // hacia el Mercadillo
  if (en(x, y, 132, 480, 206, 516) || en(x, y, 26, 512, 296, 572)) return true; // el patio de práctica y su entrada
  return en(x, y, 502, 480, 526, 518) || en(x, y, 428, 514, 700, 572); // la pista de las gallinas y su entrada
}
// lo que choca, por su base: [x del centro, y del pie, ancho, alto]
const pie = (l, w, h) => l.map(([x, y]) => [x - w / 2, y - h, w, h]);
const bloques = [
  ...pie([[240, 197], [610, 196], [314, 489], [406, 489], [70, 336], [650, 336], [238, 489], [482, 489], [303, 203], [417, 203]], 6, 4), // faroles
  ...pie([[106, 460], [210, 460]], 28, 9), ...pie([[188, 492]], 54, 12), // maceteros y carreta
  ...pie([[458, 186]], 28, 8), ...pie([[500, 170]], 18, 6), // la mesa del café y su pizarra
  ...pie([[248, 158], [260, 163], [106, 163]], 22, 8), ...pie([[100, 190]], 24, 8), // barriles, cajón y calabaza de la calle
  ...pie([[46, 552], [64, 558], [54, 566]], 22, 8), ...pie([[128, 547], [196, 547]], 16, 6), ...pie([[262, 560]], 24, 6), // barriles, muñecos y diana del patio
  ...pie([[62, 516]], 62, 8), ...pie([[262, 522]], 50, 8), ...pie([[30, 520], [294, 524]], 10, 5),
  [431, 510, 37, 66], ...pie([[668, 511]], 96, 30), ...pie([[607, 514]], 26, 8), ...pie([[556, 510]], 58, 12), // partida, quiosco, huevos y podio
  ...pie([[20, 330], [16, 392], [34, 444], [10, 500], [702, 330], [706, 394], [688, 446], [716, 480]], 18, 8), ...pie([[676, 300]], 14, 6), // árboles y colmena
  ...pie([[40, 404], [48, 350], [676, 410], [666, 352]], 6, 4),
];
export const MAPA_PLAZA = {
  name: 'Plaza', w: 720, h: 592, grass: 'claro', sand: [], terreno, bloques,
  spawn: [360, 452],
  exits: [
    {x: 158, y: 138, w: 28, h: 18, to: 'fragua', tx: 320, ty: 352, label: 'Fragua del Portón'}, // la fragua de Bruni; su torii lleva a las Tierras
    {x: 0, y: 158, w: 10, h: 34, to: 'huerto', tx: 664, ty: 246, label: 'Huerto'},
    {x: 710, y: 158, w: 10, h: 34, to: 'bosque', tx: 44, ty: 242, label: 'Bosque'},
    {x: 328, y: 576, w: 64, h: 16, to: 'mercadillo', tx: 360, ty: 244, label: 'Mercadillo'},
  ],
  objects: [['banca', 276, 482], ['banca', 444, 482], ['silla', 432, 184], ['silla', 484, 185]],
  itemSpots: [[90, 290], [220, 290], [500, 290], [620, 300], [100, 380], [240, 440], [480, 440], [620, 400], [300, 176], [600, 178], [230, 545], [540, 545], [360, 520], [158, 412]],
};
