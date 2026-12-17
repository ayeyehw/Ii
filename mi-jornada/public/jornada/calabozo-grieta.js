// La Grieta de los Mundos: el arte de cada piso. Cada piso cruza un mundo de otro juego (arte temporal, solo para
// prototipar; ver calabozo/grieta/LEEME.md): el Rombo y las Arenas de CrossCode, el Bosque Escarlata de Deltarune y
// la Nieve de Omori. El fondo de cada sala se pinta una vez (piso, muro, bordes y adornos) y se guarda.
// Al final espera la Fuente Oscura (Deltarune), el jefe.

// Recortes de cada hoja calabozo/grieta/<mundo>.png: [x, y, ancho, alto]. Las arma scripts/grieta-hojas (fuera del repo).
export const PIEZAS = {"rombo": {"piso": [[0, 0, 16, 16], [17, 0, 16, 16]], "fondo": [[34, 0, 31, 36], [66, 0, 22, 70], [89, 0, 54, 82], [144, 0, 42, 85], [187, 0, 23, 45], [211, 0, 21, 48], [233, 0, 30, 66]], "suelo": [[264, 0, 15, 26], [280, 0, 14, 32], [295, 0, 12, 32], [308, 0, 11, 12]], "pilar": [[320, 0, 22, 66]]}, "arenas": {"piso": [[0, 0, 32, 32], [33, 0, 32, 32]], "camino": [[66, 0, 48, 32]], "fondo": [[115, 0, 24, 92], [140, 0, 24, 61], [165, 0, 23, 28], [189, 0, 19, 30], [209, 0, 23, 30], [233, 0, 24, 29], [258, 0, 14, 29], [273, 0, 16, 20], [290, 0, 32, 31], [323, 0, 14, 29]], "suelo": [[338, 0, 25, 20], [364, 0, 31, 22], [396, 0, 17, 13], [414, 0, 22, 16], [437, 0, 21, 17], [459, 0, 17, 37], [477, 0, 27, 29], [0, 93, 20, 35], [21, 93, 14, 31]], "pilar": [[36, 93, 23, 31], [60, 93, 23, 28]]}, "escarlata": {"fondo": [[0, 0, 70, 82], [71, 0, 70, 82], [142, 0, 112, 63], [368, 0, 103, 91], [0, 0, 70, 82], [368, 0, 103, 91]], "suelo": [[83, 92, 37, 30], [121, 92, 37, 25], [159, 92, 16, 16]], "pilar": [[176, 92, 58, 44]]}, "nieve": {"fondo": [[0, 0, 61, 60], [62, 0, 61, 60], [124, 0, 61, 60], [186, 0, 32, 59], [219, 0, 32, 59], [252, 0, 32, 59], [285, 0, 58, 54], [344, 0, 61, 60], [406, 0, 61, 60], [468, 0, 20, 36]], "suelo": [[0, 61, 25, 23], [26, 61, 28, 21], [55, 61, 25, 32], [81, 61, 30, 28], [112, 61, 30, 28], [143, 61, 30, 28]], "pilar": [[174, 61, 40, 51]]}, "templo": {"fondo": [[0, 0, 19, 50], [20, 0, 16, 45], [37, 0, 18, 35], [56, 0, 40, 64], [97, 0, 24, 51], [122, 0, 16, 72], [139, 0, 24, 61], [164, 0, 117, 131]], "suelo": [[282, 0, 24, 29], [307, 0, 18, 13], [326, 0, 29, 29], [356, 0, 31, 22], [388, 0, 26, 20], [415, 0, 47, 23]], "pilar": [[463, 0, 24, 51], [488, 0, 16, 72], [0, 132, 40, 64]]}, "paramo": {"piso": [[0, 0, 32, 32], [33, 0, 32, 32]], "fondo": [[66, 0, 76, 93], [143, 0, 76, 93], [220, 0, 76, 93], [297, 0, 64, 91], [362, 0, 64, 78], [427, 0, 48, 62], [0, 94, 48, 61]], "suelo": [[49, 94, 31, 22], [81, 94, 26, 20], [108, 94, 17, 13], [126, 94, 26, 24], [153, 94, 26, 14], [180, 94, 24, 23], [205, 94, 26, 25], [232, 94, 27, 28]], "pilar": [[260, 94, 24, 62], [285, 94, 24, 62], [310, 94, 30, 47]]}, "guarida": {"fondo": [[0, 0, 117, 131], [118, 0, 63, 79], [182, 0, 88, 80], [271, 0, 24, 75], [296, 0, 19, 50], [316, 0, 19, 49], [336, 0, 71, 52], [408, 0, 64, 48]], "suelo": [[473, 0, 28, 29], [0, 132, 29, 28], [30, 132, 17, 33], [48, 132, 18, 35], [67, 132, 16, 45]], "pilar": [[84, 132, 22, 40], [107, 132, 22, 40], [130, 132, 24, 75], [155, 132, 21, 34]], "cristal": [[177, 132, 39, 53]], "brote": [[217, 132, 26, 23]], "esquirla": [[244, 132, 11, 42]], "linterna": [[256, 132, 22, 40]]}};

// Colores de cada mundo. muro: capas del muro de arriba [alto, color]; junta: líneas del muro cada tanto.
export const MUNDOS = {
  rombo: {nombre: 'El Rombo', luz: '#9fd8ff', negro: '#0d1220', borde: '#1a2238', filo: '#3fb6ff',
    muro: [[6, '#0d1220'], [2, '#1a2238'], [2, '#3fb6ff'], [22, '#e8edf3'], [2, '#b9c4d3'], [2, '#7aa0c4'], [12, '#2a3248']], junta: ['#c9d3e0', 24, 10, 22]},
  arenas: {nombre: 'Las Arenas de Bakii', luz: '#ffd08a', negro: '#1c0f08', borde: '#6b3f22', filo: '#e0a85c',
    muro: [[6, '#2a160c'], [3, '#6b3f22'], [9, '#e0a85c'], [3, '#b0723c'], [9, '#c98d4a'], [3, '#9a5f30'], [9, '#d79a52'], [6, '#7a4524']], junta: ['#a8692f', 32, 18, 9]},
  escarlata: {nombre: 'El Bosque Escarlata', luz: '#ff6a8a', negro: '#050208', borde: '#22061a', filo: '#a01a64', piso: ['#851053', '#6a0c42', '#a01a64'],
    muro: [[30, '#050208'], [6, '#12030c'], [6, '#22061a'], [6, '#3a0a2a']], junta: null},
  nieve: {nombre: 'La Montaña de Nieve', luz: '#d9e8ff', negro: '#3c4f7a', borde: '#8fb3d9', filo: '#ffffff', piso: ['#ebf4ff', '#d6e6fb', '#ffffff'],
    muro: [[6, '#ffffff'], [2, '#e6f2ff'], [14, '#b9d7f2'], [2, '#e6f2ff'], [12, '#a3c6ea'], [6, '#8fb3d9'], [6, '#7a9fcb']], junta: ['#cfe3f7', 40, 8, 26]},
  // fracturas: salas de otro mundo que se cuelan en un piso (CrossCode: Sapphire Ridge y Vermillion Wasteland)
  templo: {nombre: 'El Templo Zafiro', luz: '#8fb4ff', negro: '#070b1c', borde: '#16224a', filo: '#6fd6ff', piso: ['#1e2a52', '#243466', '#2f4380'],
    muro: [[8, '#070b1c'], [2, '#6fd6ff'], [16, '#2a3d7a'], [2, '#4a68b0'], [10, '#1f2e60'], [10, '#141f44']], junta: ['#3a5294', 28, 10, 16]},
  paramo: {nombre: 'El Páramo Bermellón', luz: '#ff9a9a', negro: '#1a0610', borde: '#4a1224', filo: '#d8507a',
    muro: [[6, '#1a0610'], [3, '#4a1224'], [12, '#8c2a44'], [3, '#d8507a'], [10, '#6e1e36'], [14, '#3a0e1e']], junta: ['#a8385a', 36, 12, 10]},
};
// Hoja calabozo/grieta/efectos.png (CrossCode): bombita (dos cuadros de 16x24), roca de lava chica y grande, telaraña.
// La Guarida de las Linternas (CrossCode, Old Hideout): su propia dungeon, no una fractura. Piso de noche, sin baldosas.
MUNDOS.guarida = {nombre: 'La Guarida de las Linternas', luz: '#8fd8ff', negro: '#060a16', borde: '#141c38', filo: '#5fd6e0', piso: ['#151c38', '#1b2446', '#222e58'],
  muro: [[8, '#060a16'], [3, '#2a2040'], [2, '#5fd6e0'], [14, '#1d2a52'], [3, '#3a2a5a'], [10, '#162042'], [8, '#0e1530']], junta: ['#2e3f74', 22, 13, 14]};
export const EFECTOS = {bomba: [0, 0, 16, 24], roca: [32, 0, 21, 21], rocaG: [54, 0, 30, 29], tela: [85, 0, 39, 40]};
// El Taller (CrossCode, laboratorio, hoja calabozo/grieta/taller.png sin tocar): piso de placas gris, muro oscuro con filo naranja.
MUNDOS.taller = {nombre: 'El Taller', luz: '#ffd6a0', negro: '#0a0812', borde: '#2c2638', filo: '#e08a2c',
  muro: [[8, '#0a0812'], [3, '#2a2236'], [2, '#e08a2c'], [14, '#3a3446'], [3, '#5a5266'], [10, '#2c2638'], [8, '#1c1826']], junta: ['#4a4258', 24, 13, 14]};
PIEZAS.taller = {
  piso: [[224, 4, 16, 16], [240, 20, 16, 16]], // placas de metal (la segunda con marcas, de vez en cuando)
  fondo: [[466, 335, 16, 67], [498, 367, 16, 35], [386, 330, 64, 55], [130, 376, 32, 52], [163, 388, 13, 45]], // tubos de luz, consola, armario y planta
  suelo: [[355, 531, 30, 29], [403, 499, 30, 30], [222, 430, 9, 9]], // escotilla, rejilla y un perno
  pilar: [[466, 335, 16, 67], [163, 388, 13, 45], [498, 367, 16, 35]], // tubo de luz, planta, tubo corto
};
// Las Fraguas (CrossCode, Páramo Bermellón, hoja calabozo/grieta/fraguas.png sin tocar): roca rosada, muro de brasa.
MUNDOS.fraguas = {nombre: 'Las Fraguas', luz: '#ffb0a0', negro: '#1a0610', borde: '#4a1224', filo: '#ff4f8a',
  muro: [[8, '#1a0610'], [3, '#4a1224'], [2, '#ff4f8a'], [14, '#6e1e36'], [3, '#a8385a'], [10, '#4a1224'], [8, '#2a0a18']], junta: ['#8c2a44', 30, 13, 14]};
PIEZAS.fraguas = {
  piso: [[32, 0, 16, 16], [128, 0, 16, 16]], // roca rosada lisa (la segunda con piedritas, de vez en cuando)
  fondo: [[96, 241, 31, 22], [98, 266, 26, 20], [272, 230, 16, 58]], // peñascos y la torre de brasa
  suelo: [[289, 240, 11, 13], [339, 243, 8, 10], [353, 245, 9, 10], [359, 254, 9, 11], [131, 242, 17, 13], [155, 241, 17, 14]], // grietas con brasa y piedras
  pilar: [[272, 230, 16, 58]], // torre de brasa
};
const azarDe = (n) => { let a = (n >>> 0) || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };

// Fondo de una sala: piso, muro de arriba, bordes, adornos y las lenguas de piso de las puertas. sal = {n, s, e, o} (las que hay).
// pu: dónde está cada puerta ({n, s}: su x; {o, e}: su y). Sin pu, al medio de cada lado, como en la sala de siempre.
const puertasAlMedio = (W, H) => ({n: W / 2, s: W / 2, o: (40 + H) / 2, e: (40 + H) / 2});
export function pintarSala(doc, img, mundo, semilla, sal, W = 384, H = 224, T = 48, pu = null) {
  pu = pu || puertasAlMedio(W, H);
  if (PLATAF[mundo]) return pintarPlataforma(doc, img, semilla, sal, W, H, T, pu, mundo);
  if (mundo === 'guarida') return pintarBosque(doc, img, semilla, sal, W, H, T, pu);
  const M = MUNDOS[mundo], P = PIEZAS[mundo], r = azarDe(semilla), c = doc.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const pz = (q, x, y) => g.drawImage(img, q[0], q[1], q[2], q[3], Math.round(x), Math.round(y), q[2], q[3]);
  g.fillStyle = M.negro; g.fillRect(0, 0, W, H);
  // piso
  const piso = (x0, y0, x1, y1) => {
    if (P.piso) { const t = P.piso[0], tw = t[2], th = t[3]; for (let y = y0; y < y1; y += th) for (let x = x0; x < x1; x += tw) { const q = P.piso[r() < 0.8 ? 0 : P.piso.length - 1]; g.drawImage(img, q[0], q[1], Math.min(tw, x1 - x), Math.min(th, y1 - y), x, y, Math.min(tw, x1 - x), Math.min(th, y1 - y)); } }
    else { g.fillStyle = M.piso[0]; g.fillRect(x0, y0, x1 - x0, y1 - y0); for (let i = 0, n = ((x1 - x0) * (y1 - y0)) / 90; i < n; i++) { g.fillStyle = M.piso[1 + (r() < 0.7 ? 0 : 1)]; g.fillRect(Math.floor(x0 + r() * (x1 - x0 - 2)), Math.floor(y0 + r() * (y1 - y0 - 1)), r() < 0.5 ? 2 : 1, 1); } }
  };
  piso(16, T, W - 16, H - 16);
  if (P.camino) { const q = P.camino[0]; for (let y = T; y < H - 16; y += q[3]) g.drawImage(img, q[0], q[1], q[2], Math.min(q[3], H - 16 - y), pu.n - 24, y, q[2], Math.min(q[3], H - 16 - y)); for (let x = 16; x < W - 16; x += q[2]) g.drawImage(img, q[0], q[1], Math.min(q[2], W - 16 - x), q[3], x, pu.o - 16, Math.min(q[2], W - 16 - x), q[3]); }
  // muro de arriba en capas, con sus juntas
  let y = 0; for (const [h, col] of M.muro) { g.fillStyle = col; g.fillRect(0, y, W, h); y += h; }
  if (M.junta) { const [col, paso, y0, alto] = M.junta; g.fillStyle = col; for (let x = 8 + Math.floor(r() * 8); x < W; x += paso) g.fillRect(x, y0, 1, alto); }
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${(0.4 * (1 - i / 8)).toFixed(2)})`; g.fillRect(16, T + i, W - 32, 1); }
  // costados y abajo
  g.fillStyle = M.borde; g.fillRect(0, T, 16, H - T); g.fillRect(W - 16, T, 16, H - T); g.fillRect(0, H - 16, W, 16);
  g.fillStyle = M.filo; g.fillRect(15, T, 1, H - T - 16); g.fillRect(W - 16, T, 1, H - T - 16); g.fillRect(16, H - 16, W - 32, 1);
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(0,0,0,${(0.3 * (1 - i / 6)).toFixed(2)})`; g.fillRect(16 + i, T, 1, H - T - 16); g.fillRect(W - 17 - i, T, 1, H - T - 16); }
  // adornos del suelo (planos, no estorban): lejos de las puertas y del centro
  const libre = (x, y, w, h) => !(Math.abs(x + w / 2 - pu.n) < 40 && y < 90) && !(Math.abs(x + w / 2 - pu.s) < 40 && y + h > H - 48)
    && !(Math.abs(y + h / 2 - pu.o) < 34 && x < 60) && !(Math.abs(y + h / 2 - pu.e) < 34 && x + w > W - 60) && Math.hypot(x + w / 2 - W / 2, y + h / 2 - (40 + H) / 2) > 50;
  const area = (W * H) / (384 * 224), nS = Math.round((3 + Math.floor(r() * 5)) * area), puestos = []; // una pieza más grande lleva más adornos
  const choca = (x, y, w, h) => puestos.some(([a, b, c, d]) => x < a + c + 6 && a < x + w + 6 && y < b + d + 6 && b < y + h + 6);
  for (let i = 0, k = 0; i < nS && k < 60 * area; k++) { const q = P.suelo[Math.floor(r() * P.suelo.length)], x = 24 + r() * (W - 48 - q[2]), yy = T + 14 + r() * (H - T - 34 - q[3]); if (libre(x, yy, q[2], q[3]) && !choca(x, yy, q[2], q[3])) { puestos.push([x, yy, q[2], q[3]]); g.globalAlpha = 0.95; pz(q, x, yy); g.globalAlpha = 1; i++; } }
  // adornos altos contra el muro de arriba (detrás de todo): nunca tapan la puerta de arriba
  const xs = []; for (let x = 18; x < W - 18;) { const q = P.fondo[Math.floor(r() * P.fondo.length)]; if (x + q[2] > W - 16) break; if (sal.n !== undefined && x + q[2] > pu.n - 26 && x < pu.n + 26) { x = pu.n + 26; continue; } if (r() < 0.78) xs.push([q, x]); x += q[2] + 2 + Math.floor(r() * 14); }
  for (const [q, x] of xs) pz(q, x, T + 10 - q[3]);
  // puertas: lengua de piso hacia afuera
  if (sal.n !== undefined) { const n = pu.n; piso(n - 16, 22, n + 16, T); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(0,0,0,${(0.9 * (1 - i / 12)).toFixed(2)})`; g.fillRect(n - 16, 22 + i, 32, 1); } g.fillStyle = M.filo; g.fillRect(n - 17, 22, 1, T - 22); g.fillRect(n + 16, 22, 1, T - 22); }
  if (sal.s !== undefined) { const sx = pu.s; g.fillStyle = M.negro; g.fillRect(sx - 16, H - 16, 32, 16); piso(sx - 14, H - 16, sx + 14, H); }
  for (const d of ['o', 'e']) if (sal[d] !== undefined) { const x = d === 'o' ? 0 : W - 16, py = pu[d]; piso(x, py - 16, x + 16, py + 16); g.fillStyle = M.filo; g.fillRect(x, py - 17, 16, 1); g.fillRect(x, py + 16, 16, 1); }
  return c;
}
// ---------- las Fraguas, al modo de las salas de CrossCode ----------
// La sala es una meseta de roca rosada: arriba, el acantilado de una meseta más alta; a los lados y abajo, el borde
// de la meseta sobre el vacío. El suelo mezcla roca lisa, manchones de piedritas y un camino de losas entre las puertas.
// Todo sale de la hoja fraguas.png (bloque de meseta 0..96 × 64..192, suelos de la fila 0..48, plantas y peñascos).
const FR = {
  liso: [[16, 0], [32, 0], [48, 0], [64, 0], [80, 0], [16, 16], [32, 16], [48, 16], [64, 16], [80, 16]],
  piedras: [[96, 0], [112, 0], [128, 0], [144, 0], [96, 16], [112, 16], [128, 16], [144, 16]],
  losa: [[176, 0], [192, 0], [208, 0], [224, 0], [176, 16], [192, 16], [208, 16], [224, 16]],
  sup: [16, 32, 48, 64], // columnas del medio de la meseta (se repiten cada 64 px)
  plantas: [[48, 644, 32, 28], [80, 644, 29, 28], [146, 641, 30, 47], [181, 642, 26, 24], [211, 643, 27, 23], [86, 674, 21, 30], [117, 672, 22, 32], [183, 674, 22, 29], [178, 709, 26, 25], [213, 708, 26, 25]],
  penas: [[97, 241, 32, 21], [131, 242, 17, 13], [155, 241, 17, 14], [98, 266, 26, 20]],
  arbol: [[2, 778, 76, 93], [82, 778, 76, 93], [162, 778, 76, 93]],
};
// Salas armadas como plataforma en alto (Fraguas y Taller): de qué piezas de la hoja salen y de qué color van.
const PLATAF = {
  fraguas: {piso: [[16, 336]], muro: [0, 16, 32], muroY: 256, placa: [[96, 0], [112, 0], [128, 0], [96, 16], [112, 16], [128, 16]], cara: [[80, 352], [96, 352]], linea: '#ff3d5e', halo: '#ff2850', penumbra: '#9a7e9e',
    luz: 'rgba(255,190,200,.32)', luzB: 'rgba(255,120,150,.25)', lampara: '#ffe6ee', lamparaB: '#ff9db0', canto: '#140a16', borde: 'rgba(255,225,235,.55)',
    pared: [[97, 241, 32, 21], [98, 266, 26, 20], [272, 226, 16, 62], [230, 230, 32, 36], [208, 543, 32, 62], [238, 543, 26, 26], [263, 545, 25, 23],
      [1, 544, 32, 64], [50, 513, 48, 55], [50, 588, 48, 32], [110, 565, 17, 76], [78, 430, 36, 17], [78, 446, 36, 17], [224, 380, 96, 66]],
    grupos: [[2, 0], [3, 5], [4, 1], [6, 13], [7, 10], [11, 8], [2, 12, 9], [4, 7, 0], [10, 3, 1]],
    suelo: [[289, 240, 11, 13], [339, 243, 8, 10], [353, 245, 9, 10], [131, 242, 17, 13], [155, 241, 17, 14]],
    borde: [[97, 241, 32, 21], [98, 266, 26, 20], [131, 242, 17, 13], [155, 241, 17, 14], [50, 588, 48, 32]]},
  taller: {piso: [[224, 16], [208, 16], [240, 16], [256, 16], [208, 32], [224, 32]], muro: [208, 224, 240], muroY: 128, placa: [[336, 16], [352, 16], [368, 16]], cara: [[208, 144], [224, 144]], linea: '#ff9a3a', halo: '#ff6a10', penumbra: '#9a96a8',
    luz: 'rgba(255,200,140,.3)', luzB: 'rgba(255,150,70,.22)', lampara: '#fff0d8', lamparaB: '#ffb060', canto: '#0e0c16', borde: 'rgba(235,235,245,.5)',
    // contra el muro (de pie), en el suelo (planas) y al borde de abajo
    pared: [[384, 322, 62, 64], [391, 469, 39, 31], [436, 487, 27, 26], [482, 466, 32, 62], [466, 335, 16, 67], [492, 360, 22, 42], [160, 386, 16, 47], [148, 436, 27, 32],
      [83, 441, 31, 27], [82, 465, 26, 23], [104, 465, 28, 24], [130, 372, 32, 58], [2, 514, 66, 34], [113, 788, 64, 29], [113, 815, 50, 70], [48, 770, 34, 58], [134, 724, 60, 52], [4, 901, 27, 29], [4, 933, 27, 29]],
    grupos: [[0, 2, 6], [11, 7], [3, 4, 3], [15, 13], [12, 9, 10], [16, 17], [14, 5, 18], [1, 8]],
    suelo: [[355, 531, 30, 29], [418, 570, 96, 72], [403, 499, 30, 30]],
    borde: [[2, 720, 80, 30], [34, 882, 49, 32]]},
};
function pintarPlataforma(doc, img, semilla, sal, W, H, T, pu, mundo) {
  const K = PLATAF[mundo];
  // La sala es una plataforma de metal en alto (al modo de las del Bermellón): placas grandes con juntas y líneas
  // rojas, un muro de metal con luces atrás, y el canto de la plataforma cayendo a la oscuridad por los bordes.
  const M = MUNDOS[mundo], c = doc.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const t16 = (sx, sy, x, y, w = 16, h = 16) => g.drawImage(img, sx, sy, w, h, Math.round(x), Math.round(y), w, h);
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263 + semilla * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  g.fillStyle = M.negro; g.fillRect(0, 0, W, H);
  const y0 = T - 4, y1 = H - 22; // superficie de la plataforma
  for (let y = y0; y < y1; y += 16) for (let x = 0; x < W; x += 16) { const q = K.piso[hs(x, y) < 0.7 ? 0 : Math.floor(hs(y, x) * K.piso.length)]; t16(q[0], q[1], x, y, Math.min(16, W - x), Math.min(16, y1 - y)); }
  // juntas de las placas grandes (48 px): sombra y brillo, como placas atornilladas
  for (let x = 48; x < W; x += 48) { g.fillStyle = 'rgba(40,18,40,.55)'; g.fillRect(x, y0, 1, y1 - y0); g.fillStyle = 'rgba(255,235,240,.22)'; g.fillRect(x + 1, y0, 1, y1 - y0); }
  for (let y = y0 + 48; y < y1; y += 48) { g.fillStyle = 'rgba(40,18,40,.55)'; g.fillRect(0, y, W, 1); g.fillStyle = 'rgba(255,235,240,.22)'; g.fillRect(0, y + 1, W, 1); }
  // muro de metal del fondo con sus paneles (bloque alto de la hoja) y lámparas
  for (let x = 0, k = 0; x < W; x += 16, k++) { const sx = K.muro[k % K.muro.length], w = Math.min(16, W - x); for (let r = 0; r < 3; r++) t16(sx, K.muroY + 16 * r, x, y0 - 48 + 16 * r, w); }
  g.fillStyle = K.canto; g.fillRect(0, y0 - 2, W, 2);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(20,6,20,${(0.4 * (1 - i / 8)).toFixed(2)})`; g.fillRect(0, y0 + i, W, 1); }
  const luces = [];
  for (let x = 72; x < W - 40; x += 144) { if (sal.n !== undefined && Math.abs(x - pu.n) < 40) continue; luces.push([x, y0 - 22]); }
  // canto de abajo: borde claro, cara de la plataforma con ventanitas de luz y la caída a lo oscuro
  g.fillStyle = K.borde; g.fillRect(0, y1 - 1, W, 1);
  for (let x = 0, k = 0; x < W; x += 16, k++) { const w = Math.min(16, W - x); t16(K.cara[k % 2][0], K.cara[k % 2][1], x, y1, w, 14); }
  g.fillStyle = '#0c060e'; g.fillRect(0, y1 + 14, W, H - y1 - 14);
  for (let x = 40; x < W - 20; x += 64) luces.push([x, y1 + 6, 1]);
  // costados: canto oscuro con filo rojo
  for (const x of [0, W - 6]) { g.fillStyle = K.canto; g.fillRect(x, y0, 6, y1 - y0 + 14); }
  // líneas rojas de circuito que corren por las juntas
  const rojas = [];
  for (let x = 0; x < W; x += 96) { const a = Math.floor(y0 + 24 + Math.floor(hs(x, 1) * 3) * 48), b = x + 48 + Math.floor(hs(x, 2) * 2) * 48;
    rojas.push([x + 8, a, b, a]); if (hs(x, 3) < 0.5) rojas.push([b, a, b, Math.min(y1 - 10, a + 48)]); }
  // puertas
  if (sal.n !== undefined) { const n = pu.n; g.fillStyle = M.negro; g.fillRect(n - 18, 0, 36, y0); for (let y = 0; y < y0; y += 16) { t16(K.piso[0][0], K.piso[0][1], n - 16, y); t16(K.piso[0][0], K.piso[0][1], n, y); } g.fillStyle = K.linea; g.fillRect(n - 18, 0, 1, y0); g.fillRect(n + 17, 0, 1, y0); }
  if (sal.s !== undefined) { const n = pu.s; g.fillStyle = M.negro; g.fillRect(n - 18, y1, 36, H - y1); for (let y = y1; y < H; y += 16) { t16(K.piso[0][0], K.piso[0][1], n - 16, y); t16(K.piso[0][0], K.piso[0][1], n, y); } }
  for (const d of ['o', 'e']) if (sal[d] !== undefined) { const x = d === 'o' ? 0 : W - 6; for (let y = pu[d] - 18; y < pu[d] + 18; y += 16) t16(K.piso[0][0], K.piso[0][1], x, y, 6, Math.min(16, pu[d] + 18 - y)); }
  // paneles grandes embutidos en el suelo (otra placa, con marco), como los de las salas de referencia
  for (let x = 24 + Math.floor(hs(3, 3) * 40), k = 0; x < W - 80; k++) { const w = 64 + 16 * Math.floor(hs(k, 11) * 5), h = 32 + 16 * Math.floor(hs(k, 12) * 3), y = y0 + 16 + 16 * Math.floor(hs(k, 13) * Math.max(1, (y1 - y0 - 32 - h) / 16));
    if (x + w > W - 16) break;
    for (let j = 0; j < h; j += 16) for (let i = 0; i < w; i += 16) { const q = K.placa[(i / 16 + j / 16) % K.placa.length]; t16(q[0], q[1], x + i, y + j); }
    g.fillStyle = K.canto; g.fillRect(x - 2, y - 2, w + 4, 2); g.fillRect(x - 2, y + h, w + 4, 2); g.fillRect(x - 2, y, 2, h); g.fillRect(x + w, y, 2, h);
    g.fillStyle = K.borde; g.fillRect(x, y, w, 1); x += w + 48 + Math.floor(hs(k, 14) * 120); }
  // decorado: grupos de cosas de pie contra el muro, cosas planas en el suelo y barandas/plantas al borde de abajo
  const r = azarDe(semilla), pz = (q, x, y) => g.drawImage(img, q[0], q[1], q[2], q[3], Math.round(x), Math.round(y), q[2], q[3]);
  const libre = (d, x, w) => sal[d] === undefined || x + w < pu[d] - 34 || x > pu[d] + 34;
  for (let x = 6 + Math.floor(r() * 20), n = 0; x < W - 30; n++) { const gr = K.grupos[Math.floor(hs(n, 77) * K.grupos.length)]; let ancho = gr.reduce((a, i) => a + K.pared[i][2] + 3, 0);
    if (x + ancho > W - 10 || !libre('n', x, ancho)) { x += 40; continue; }
    for (const i of gr) { const q = K.pared[i]; g.fillStyle = 'rgba(10,4,12,.35)'; g.fillRect(x + 2, y0 + 3, q[2] - 2, 3); pz(q, x, y0 + 5 - q[3]); x += q[2] + 3; }
    x += 6 + Math.floor(hs(n, 78) * 34); }
  for (let x = 40 + Math.floor(r() * 60); x < W - 40; x += 110 + Math.floor(r() * 120)) { const q = K.suelo[Math.floor(r() * K.suelo.length)], y = y0 + 20 + Math.floor(r() * Math.max(1, y1 - y0 - 40 - q[3]));
    g.globalAlpha = 0.85; pz(q, Math.min(x, W - q[2] - 8), y); g.globalAlpha = 1; }
  for (let x = 8 + Math.floor(r() * 20); x < W - 40;) { const q = K.borde[Math.floor(r() * K.borde.length)];
    if (libre('s', x, q[2]) && r() < 0.6) pz(q, x, y1 + 2 - q[3]); x += q[2] + 6 + Math.floor(r() * 80); }
  // penumbra con charcos de luz
  g.globalCompositeOperation = 'multiply'; g.fillStyle = K.penumbra; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'screen';
  const charco = (x, y, rad, col) => { const gr = g.createRadialGradient(x, y, 2, x, y, rad); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); };
  for (const [x, y, abajo] of luces) charco(x, y + (abajo ? -10 : 30), abajo ? 40 : 80, abajo ? K.luzB : K.luz);
  for (const d of ['n', 's', 'o', 'e']) if (sal[d] !== undefined) charco(d === 'o' ? 0 : d === 'e' ? W : pu[d], d === 'n' ? y0 : d === 's' ? y1 : pu[d], 70, 'rgba(255,170,160,.22)');
  g.globalCompositeOperation = 'source-over';
  g.shadowColor = K.halo; g.shadowBlur = 5; g.fillStyle = K.linea;
  for (const [a, b, cc, d] of rojas) g.fillRect(Math.min(a, cc), Math.min(b, d), Math.abs(cc - a) + 1, Math.abs(d - b) + 1);
  for (const x of [5, W - 6]) g.fillRect(x, y0, 1, y1 - y0);
  for (const [x, y, abajo] of luces) { g.fillStyle = abajo ? K.lamparaB : K.lampara; abajo ? g.fillRect(x - 3, y, 6, 2) : g.fillRect(x - 1, y - 5, 3, 10); }
  g.shadowBlur = 0;
  return c;
}
// El tramo 1 de la Guarida: un claro del bosque de noche. La hoja solo trae árboles, bambú, rocas, linternas y
// cristales, así que el suelo (tierra, losas del camino y pasto en sus orillas) se pinta aquí.
const BQ = {arbolG: [0, 0, 120, 130], arbolC: [118, 0, 62, 79], bambuG: [180, 0, 92, 80], linternaA: [268, 0, 27, 75], bambu: [294, 0, 41, 50], roca: [334, 0, 76, 52],
  arbusto: [408, 0, 67, 48], piedra: [470, 0, 31, 32], piedra2: [0, 132, 32, 25], bambu2: [28, 129, 55, 48], linternita: [81, 132, 22, 35], linternita2: [105, 132, 24, 35],
  linternaB: [127, 132, 27, 75], farolito: [153, 132, 23, 34], cristal: [177, 132, 42, 49], cristal2: [215, 132, 28, 25], astilla: [240, 132, 14, 41]};
function pintarBosque(doc, img, semilla, sal, W, H, T, pu) {
  const c = doc.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const hs = (x, y) => { let h = (x * 374761393 + y * 668265263 + semilla * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const pz = (q, x, y) => g.drawImage(img, q[0], q[1], q[2], q[3], Math.round(x), Math.round(y), q[2], q[3]);
  const lejos = (d, x, w, m = 34) => sal[d] === undefined || x + w < pu[d] - m || x > pu[d] + m;
  // tierra: más oscura al pie del bosque (la sombra de los árboles) y aclarando hacia el medio
  g.fillStyle = '#121a36'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(4,6,16,${(0.5 * (1 - i / 24)).toFixed(2)})`; g.fillRect(0, T + i, W, 1); g.fillRect(0, H - 24 + (23 - i), W, 1); }
  // camino de losas: a la altura de las puertas de los lados, y hacia la puerta de arriba o de abajo
  const cy = sal.o !== undefined ? pu.o : sal.e !== undefined ? pu.e : (T + H) / 2;
  const losas = (x0, y0, x1, y1, vert) => { let k = 0;
    for (let a = vert ? y0 : x0; a < (vert ? y1 : x1); k++) { const largo = 12 + Math.floor(hs(a, k) * 12);
      for (let fila = 0; fila < 2; fila++) { const desf = fila ? Math.floor(hs(k, 9) * 6) : 0, x = vert ? x0 + fila * 14 : a + desf, y = vert ? a + desf : y0 + fila * 14, w = vert ? 13 : largo - 2, h = vert ? largo - 2 : 13;
        const musgo = hs(a + fila, 31) < 0.25;
        g.fillStyle = '#0a0f22'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
        g.fillStyle = musgo ? '#2c4c5c' : '#323e62'; g.fillRect(x, y, w, h);
        g.fillStyle = musgo ? '#3f7070' : '#4a5a86'; g.fillRect(x, y, w, 1); g.fillRect(x, y, 1, h);
        g.fillStyle = '#20284a'; g.fillRect(x, y + h - 1, w, 1); g.fillRect(x + w - 1, y, 1, h);
        if (hs(a, fila + 50) < 0.3) { g.fillStyle = '#20284a'; g.fillRect(x + 3, y + 4, Math.max(2, w >> 2), 1); } }
      a += largo; } };
  losas(-6, cy - 14, W + 6, 0, false);
  const vx = sal.n !== undefined ? pu.n : sal.s !== undefined ? pu.s : null;
  if (vx !== null) losas(vx - 14, sal.n !== undefined ? T - 4 : cy, 0, sal.s !== undefined ? H + 6 : cy, true);
  // pasto en las orillas del camino (crece donde la losa deja tierra)
  const mata = (x, y) => { for (let i = 0; i < 5; i++) { const hx = x + i * 2 - 4 + Math.floor(hs(x + i, y) * 2), al = 2 + Math.floor(hs(x, y + i) * 4);
    g.fillStyle = i % 2 ? '#2b8a86' : '#46c2a8'; g.fillRect(hx, y - al, 1, al); } };
  for (let x = 4; x < W; x += 9 + Math.floor(hs(x, 3) * 14)) { if (hs(x, 4) < 0.7) mata(x, cy - 15); if (hs(x, 5) < 0.7) mata(x, cy + 17); }
  if (vx !== null) for (let y = T + 4; y < H; y += 10 + Math.floor(hs(y, 6) * 12)) { mata(vx - 17, y); mata(vx + 18, y); }
  // matorrales de pasto: manchas donde crece apretado (alrededor de las piedras y lejos del camino)
  for (let k = 0; k < W / 40; k++) { const mx = hs(k, 60) * W, my = T + 14 + hs(k, 61) * (H - T - 40);
    if (Math.abs(my - cy) < 26 || (vx !== null && Math.abs(mx - vx) < 30)) continue;
    g.fillStyle = 'rgba(20,48,60,.55)'; g.beginPath(); g.ellipse(mx, my, 14 + hs(k, 62) * 12, 5 + hs(k, 63) * 4, 0, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) mata(Math.round(mx - 14 + hs(k, 70 + i) * 28), Math.round(my - 3 + hs(k, 80 + i) * 8)); }
  // piedras y cristales sueltos cerca de los bordes (nunca en el camino)
  const sueltos = [BQ.piedra, BQ.piedra2, BQ.cristal2, BQ.astilla, BQ.bambu];
  for (let x = 20 + Math.floor(hs(1, 1) * 40), k = 0; x < W - 40; k++, x += 34 + Math.floor(hs(k, 2) * 60)) {
    const q = sueltos[Math.floor(hs(k, 3) * sueltos.length)], arriba = hs(k, 4) < 0.5, y = arriba ? T + 18 + Math.floor(hs(k, 5) * (cy - T - 50)) : cy + 36 + Math.floor(hs(k, 5) * Math.max(1, H - cy - 70));
    if (Math.abs((y + q[3] / 2) - cy) < 30 || (vx !== null && Math.abs(x + q[2] / 2 - vx) < 40)) continue;
    g.fillStyle = 'rgba(2,4,12,.4)'; g.fillRect(x + 2, y + q[3] - 2, q[2] - 4, 3); pz(q, x, y - q[3] + q[3]); }
  // el bosque de arriba: árboles grandes al fondo y una fila de bambú, rocas, linternas y cristales delante
  const fondo = [BQ.arbolG, BQ.arbolC, BQ.bambuG, BQ.arbusto, BQ.arbolG, BQ.roca];
  for (let x = -30 + Math.floor(hs(2, 2) * 20), k = 0; x < W; k++) { const q = fondo[Math.floor(hs(k, 20) * fondo.length)];
    if (lejos('n', x, q[2], 30)) pz(q, x, T + 6 - q[3]); x += Math.floor(q[2] * (0.55 + hs(k, 21) * 0.25)); }
  const delante = [BQ.bambu, BQ.linternaA, BQ.piedra, BQ.cristal, BQ.bambu2, BQ.linternaB, BQ.farolito, BQ.roca];
  const luces = [];
  for (let x = 4 + Math.floor(hs(4, 4) * 20), k = 0; x < W - 20; k++) { const q = delante[Math.floor(hs(k, 30) * delante.length)];
    if (lejos('n', x, q[2], 30)) { pz(q, x, T + 12 - q[3]); if (q === BQ.linternaA || q === BQ.linternaB || q === BQ.farolito) luces.push([x + q[2] / 2, T + 12 - q[3] * 0.55]); if (q === BQ.cristal) luces.push([x + q[2] / 2, T - 8, 1]); }
    x += q[2] + 4 + Math.floor(hs(k, 31) * 30); }
  // abajo: copas de arbustos y árboles en primer plano (se ven de la mitad para arriba)
  const frente = [BQ.arbusto, BQ.arbolC, BQ.bambuG, BQ.arbusto];
  for (let x = -20, k = 0; x < W; k++) { const q = frente[Math.floor(hs(k, 40) * frente.length)];
    if (lejos('s', x, q[2], 30)) pz(q, x, H - 16 - Math.floor(hs(k, 41) * 8)); x += Math.floor(q[2] * (0.6 + hs(k, 42) * 0.3)); }
  for (let x = 60 + Math.floor(hs(6, 6) * 60), k = 0; x < W - 40; k++, x += 150 + Math.floor(hs(k, 50) * 80)) { const q = k % 2 ? BQ.linternita : BQ.linternita2;
    if (!lejos('s', x, q[2], 30)) continue; pz(q, x, H - 22 - q[3]); luces.push([x + q[2] / 2, H - 22 - q[3] * 0.6]); }
  // los costados: más bosque cerrando el claro
  if (sal.o === undefined) { g.fillStyle = '#05081a'; g.fillRect(0, T, 6, H - T); }
  if (sal.e === undefined) { g.fillStyle = '#05081a'; g.fillRect(W - 6, T, 6, H - T); }
  // noche: todo en penumbra azul y charcos de luz cálida bajo las linternas, fríos en los cristales
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#a8b4dc'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'screen';
  for (const [x, y, frio] of luces) { const rad = frio ? 46 : 70, gr = g.createRadialGradient(x, y, 2, x, y, rad); gr.addColorStop(0, frio ? 'rgba(110,190,255,.35)' : 'rgba(255,200,120,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (const d of ['o', 'e']) if (sal[d] !== undefined) { const x = d === 'o' ? 0 : W, gr = g.createRadialGradient(x, pu[d], 2, x, pu[d], 60); gr.addColorStop(0, 'rgba(140,220,255,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 60, pu[d] - 60, 120, 120); }
  g.globalCompositeOperation = 'source-over';
  return c;
}
// Pilares de la sala (estorban): una pieza alta del mundo con los pies en (x, y).
export function pilar(ctx, img, mundo, x, y, i) {
  const P = PIEZAS[mundo].pilar, q = P[i % P.length];
  ctx.drawImage(img, q[0], q[1], q[2], q[3], Math.round(x - q[2] / 2), Math.round(y - q[3] + 3), q[2], q[3]);
}
// Reja de las puertas cerradas, del color del filo de cada mundo. pu: como en pintarSala.
export function rejas(ctx, mundo, sal, k, W = 384, H = 224, pu = null) {
  if (k <= 0) return; ctx.fillStyle = MUNDOS[mundo].filo; pu = pu || puertasAlMedio(W, H);
  for (const d of Object.keys(sal)) {
    if (sal[d] === undefined) continue;
    if (d === 'n') for (let i = pu.n - 13; i < pu.n + 14; i += 5) ctx.fillRect(i, 22, 2, Math.round(26 * k));
    else if (d === 's') for (let i = pu.s - 13; i < pu.s + 14; i += 5) ctx.fillRect(i, H - 16, 2, Math.round(16 * k));
    else { const x = d === 'o' ? 0 : W - 16; for (let i = pu[d] - 14; i < pu[d] + 15; i += 5) ctx.fillRect(d === 'o' ? x : x + 16 - Math.round(16 * k), i, Math.round(16 * k), 2); }
  }
}

// ---------- la Fuente Oscura ----------
// Hojas calabozo/grieta/fuente-*.png: cuadros del mismo ancho, uno al lado del otro.
export const FUENTE = {forma: [69, 167, 5], columna: [69, 165, 3], base: [62, 24, 3], zarcillo: [127, 165, 5], pilar: [53, 128, 6]};
export function cuadroFuente(ctx, img, n, f, x, y, alfa = 1) { // pies en (x, y)
  const [w, h, k] = FUENTE[n]; if (!img) return; const i = Math.max(0, Math.min(k - 1, f | 0));
  if (alfa < 1) { ctx.save(); ctx.globalAlpha = Math.max(0, alfa); }
  ctx.drawImage(img, i * w, 0, w, h, Math.round(x - w / 2), Math.round(y - h), w, h);
  if (alfa < 1) ctx.restore();
}
