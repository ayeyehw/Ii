// El plano del Huerto: por dónde se camina, la acequia, las huertas, el patio de las gallinas, salida, asiento y el túnel.
// El dibujo está en plaza/nueva/huerto (hecho con art/plaza/z_huerto.py); si allá se mueve algo, se mueve también aquí.
const en = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
function lejos(x, y, C) { // distancia a una línea quebrada
  let d = 1e9;
  for (let i = 1; i < C.length; i++) {
    const [x0, y0] = C[i - 1], dx = C[i][0] - x0, dy = C[i][1] - y0, u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
    d = Math.min(d, Math.hypot(x - x0 - u * dx, y - y0 - u * dy));
  }
  return d;
}
const ACEQUIA = [[206, 212], [204, 224], [196, 240], [188, 290], [188, 392], [174, 414], [130, 422], [60, 418], [-24, 426]];
export const CARTEL_HUEVOS = {x: 380, y: 372};
export const PATIO = [412, 334, 678, 488]; // x0, y0, x1, y1: donde caen los huevos
export const ESCONDITE_HUERTO = {x: 92, y: 492, r: 12};
// el túnel del maizal sale por la bodega que hay junto al pajar, y al revés
export const TUNEL_HUERTO = [{k: 'tunel', map: 'huerto', x: 30, y: 292, tx: 376, ty: 484}, {k: 'bodega', map: 'huerto', x: 376, y: 484, tx: 30, ty: 292}];

function terreno(x, y) {
  if (y > 504 || x > 686) return false;
  if (y < 234) return en(x, y, 648, 202, 680, 234); // solo el arco
  if (y < 286) { if (x < 62) return false; } else if (x < (y < 302 ? 16 : 40)) return false; // el maizal se come la orilla izquierda
  return lejos(x, y, ACEQUIA) > 13 || en(x, y, 168, 248, 218, 280); // el puente
}
const pie = (l, w, h) => l.map(([x, y]) => [x - w / 2, y - h, w, h]);
const bloques = [
  [168, 242, 50, 4], [168, 283, 50, 4], // orillas del puente
  ...pie([[66, 338], [136, 338], [240, 338], [306, 338], [66, 394], [136, 394], [240, 394], [306, 394]], 58, 36), // las ocho huertas
  ...pie([[111, 298], [325, 306], [325, 424], [607, 306], [415, 300], [45, 446]], 8, 4), // faroles
  ...pie([[534, 243]], 46, 8), ...pie([[590, 248]], 62, 9), ...pie([[420, 242]], 8, 4), ...pie([[246, 238]], 20, 6), // pan, carreta, cartel y barril
  ...pie([[470, 302]], 38, 5), ...pie([[678, 300]], 24, 7), ...pie([[380, 372]], 8, 4), ...pie([[270, 404]], 20, 4), // banca, cajón, cartel de los huevos y canasto
  ...pie([[344, 506]], 56, 14), ...pie([[292, 470]], 56, 14), ...pie([[172, 476]], 10, 4), ...pie([[118, 460], [228, 498], [62, 504]], 24, 6), // pajar, el zapallón, el espantapájaros y zapallos grandes
  [395, 315, 298, 5], [395, 490, 298, 16], [395, 315, 6, 73], [395, 428, 6, 70], [686, 315, 6, 185], // la cerca del patio, con la entrada junto al cartel
  [584, 322, 104, 58], ...pie([[440, 346]], 42, 6), ...pie([[668, 488], [640, 492], [656, 474]], 30, 8), // gallinero, bebedero y fardos
];
export const MAPA_HUERTO = {
  name: 'Huerto', w: 720, h: 520, grass: 'claro', sand: [], terreno, bloques,
  spawn: [664, 246],
  exits: [{x: 648, y: 198, w: 32, h: 14, to: 'plaza', tx: 32, ty: 178, label: 'Plaza'}],
  objects: [['banca', 470, 302]],
  itemSpots: [[120, 262], [290, 262], [400, 262], [510, 262], [640, 262], [102, 348], [274, 348], [356, 320], [356, 440], [230, 412], [120, 484], [250, 440], [480, 400], [560, 440], [520, 350]],
};
