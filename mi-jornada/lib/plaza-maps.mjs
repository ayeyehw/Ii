// Mapas de la Plaza: piso, objetos con colisión, salidas entre mapas y lugares donde aparecen ítems.
// Lo usan el servidor (validar movimientos y cambios de mapa) y el navegador (dibujar, caminar, evitar choques).
// Coordenadas en píxeles del mundo. La posición de un personaje es la de sus pies.
import {MAPA_TIERRAS} from './plaza-tierras.mjs';
export const TILE = 16, MAP_W = 480, MAP_H = 320;
const EDGE = 6; // los pies no pueden pegarse al borde del mapa
const LADO = 13; // ni el cuerpo a los bordes de los costados (salvo en una salida)

// Sprites de objetos: [ancho, alto, ancho de la base que choca, alto de la base que choca]. El ancla es el centro de abajo.
export const SPRITES = {
  arbol: [31, 43, 22, 10], arbolAncho: [44, 43, 34, 10], arbolClaro: [31, 43, 22, 10], arbolClaroAncho: [44, 43, 34, 10],
  arbolAlto: [24, 54, 16, 9], arbolGrande: [46, 76, 30, 12], arbolGrande2: [47, 76, 30, 12],
  rosa: [31, 43, 22, 10], rosaAncho: [44, 43, 34, 10], rosaAlto: [24, 54, 16, 9], rosaGrande: [46, 75, 30, 12],
  maceta: [16, 27, 14, 6], macetaRosa: [16, 30, 14, 6], banca: [32, 22, 30, 8], farol: [12, 45, 6, 4], letrero: [16, 18, 12, 5],
  tablon: [54, 46, 50, 6], roca: [23, 32, 20, 9], rocaChica: [23, 23, 20, 8], cerca: [30, 13, 30, 6], poste: [6, 45, 6, 45],
  espada: [23, 24, 21, 9], fuente: [48, 64, 44, 22],
  brasero: [22, 28, 12, 5], pilarFuego: [22, 56, 14, 7], // Tierra Quemada (los dibuja plaza-tierras.js)
  lapida: [14, 20, 10, 4], cruz: [13, 22, 7, 4], rota: [16, 17, 10, 4], urna: [16, 26, 10, 6], urnas: [33, 30, 26, 9], sarcofago: [46, 34, 40, 14], sarcofagoV: [29, 46, 24, 20], candelabro: [16, 32, 6, 4], // Cementerio (plaza-tierras.js)
  columna: [19, 42, 13, 6], pedestal: [14, 32, 12, 6], pedestalRoto: [14, 32, 12, 6], muro: [32, 16, 32, 8], muroMedio: [32, 13, 32, 7], muroBajo: [32, 10, 32, 6], jarron: [16, 16, 10, 5], // Ruinas Hundidas (plaza-tierras.js)
  torre: [64, 132, 44, 14], arco: [84, 70, 1, 0], pilar: [0, 0, 14, 8], agua: [0, 0, 16, 8], // el hito, el arco del cruce (sus pilares chocan aparte) y el agua honda de las pozas
  // árboles de los biomas de las Tierras que no están en el atlas (los dibuja plaza-tierras.js)
  claroAlto: [24, 54, 16, 9], claroGrande: [46, 76, 30, 12],
  otonoArbol: [31, 43, 22, 10], otonoAncho: [44, 43, 34, 10], otonoAlto: [24, 54, 16, 9], otonoGrande: [46, 76, 30, 12], otonoGrande2: [47, 76, 30, 12],
  brumaArbol: [31, 43, 22, 10], brumaAncho: [44, 43, 34, 10], brumaAlto: [24, 54, 16, 9], brumaGrande: [46, 76, 30, 12], brumaGrande2: [47, 76, 30, 12],
  capilla: [104, 124, 84, 14], linterna: [16, 34, 10, 6],
  arbolViejo: [160, 160, 36, 10], // el Árbol Viejo de la Pradera: choca solo el tronco (lo dibuja plaza-arbol.js)
  seco: [46, 76, 10, 6], secoAlto: [24, 54, 8, 5],
  hongo: [16, 16, 0, 0], hongoRojo: [16, 16, 0, 0], pasto: [16, 16, 0, 0], flores: [16, 16, 0, 0], floresRosa: [16, 16, 0, 0],
  // adornos de prototipo de las Tierras, con arte de CrossCode (los dibuja plaza-flora.js)
  spArbolMorado: [117, 131, 20, 8], vmArbol1: [76, 93, 12, 6], vmArbol2: [76, 93, 12, 6], vmArbol3: [76, 93, 12, 6], vmArbolPelado: [62, 91, 10, 6], spArbolito: [63, 80, 12, 6], vmPilarB: [32, 78, 14, 6], spPoste: [24, 75, 8, 5],
  spBambuMata: [40, 64, 14, 6], spBrote: [22, 61, 0, 0], vmPilarA: [32, 55, 14, 6], spBambu1: [19, 50, 0, 0], spLamparas: [30, 48, 0, 0], vmTorcido: [30, 47, 8, 5], spBambu2: [16, 45, 0, 0], spLinterna: [22, 40, 0, 0], vmPlanta: [32, 36, 0, 0], vmTorcidoChico: [29, 32, 0, 0],
  vmEspinaRoja: [22, 32, 0, 0], vmGancho: [27, 30, 0, 0], vmEspina: [21, 30, 0, 0], spMataMorada: [24, 29, 0, 0], spRoca1: [29, 29, 20, 8], vmMata: [29, 28, 0, 0], spFlorChica: [23, 24, 0, 0], vmHongos: [24, 23, 0, 0], spFlor: [47, 23, 0, 0], spRoca2: [31, 22, 20, 7], spNenufar: [18, 20, 0, 0], brasaViva: [37, 33, 16, 6],
};

// Ítems que se pueden recoger y usar.
export const ITEM_NAMES = {rosa: 'Rosa', corazon: 'Corazón', estrella: 'Estrella', bomba: 'Bomba', huevo: 'Huevo', diamante: 'Diamante', fuego: 'Fuego', hongo: 'Hongo', espada: 'Espada legendaria', moneda: 'Moneda'};

const border = (keys, y, xs) => xs.map((x, i) => [keys[i % keys.length], x, y]);
const column = (keys, x, ys) => ys.map((y, i) => [keys[i % keys.length], x, y]);

export const MAPS = {
  plaza: {
    name: 'Plaza', grass: 'claro',
    sand: [[0, 136, 480, 48], [146, 56, 188, 212], [274, 0, 36, 70], [214, 260, 52, 60], [132, 0, 36, 70]],
    spawn: [240, 224],
    exits: [
      {x: 132, y: 0, w: 36, h: 22, to: 'tierras', tx: 1600, ty: 2300, label: 'Tierras Calladas'},
      {x: 0, y: 136, w: 10, h: 48, to: 'huerto', tx: 452, ty: 160, label: 'Huerto'},
      {x: 470, y: 136, w: 10, h: 48, to: 'bosque', tx: 28, ty: 160, label: 'Bosque'},
      {x: 214, y: 304, w: 52, h: 16, to: 'mercadillo', tx: 240, ty: 34, label: 'Mercadillo'},
    ],
    objects: [
      ['fuente', 240, 182],
      ['tablon', 240, 80],
      ['banca', 186, 112], ['banca', 294, 112], ['banca', 186, 248], ['banca', 294, 248],
      ['farol', 162, 96], ['farol', 318, 96], ['farol', 162, 236], ['farol', 318, 236],
      ['maceta', 150, 128], ['maceta', 330, 128], ['macetaRosa', 150, 200], ['macetaRosa', 330, 200],
      ...border(['arbol', 'rosaAncho', 'arbolClaro', 'arbolAncho', 'rosa', 'arbolClaroAncho'], 44, [18, 56, 96, 384, 424, 462]),
      ...border(['arbolAncho', 'rosa', 'arbolClaro', 'rosaAncho', 'arbol', 'arbolClaroAncho'], 318, [22, 62, 104, 376, 418, 460]),
      ...column(['arbolAlto', 'rosaAlto'], 14, [92, 128, 230, 270]),
      ...column(['rosaAlto', 'arbolAlto'], 466, [92, 128, 230, 270]),
      ['rosaGrande', 100, 120], ['arbolGrande', 380, 260], ['arbolClaro', 112, 268], ['rosa', 372, 112],
      ['flores', 60, 200], ['floresRosa', 410, 190], ['pasto', 120, 220], ['pasto', 360, 76], ['flores', 70, 100], ['floresRosa', 120, 300],
    ],
    itemSpots: [[70, 210], [110, 96], [400, 210], [380, 80], [60, 300], [430, 290], [210, 290], [270, 300], [120, 180], [360, 150]],
  },
  bosque: {
    name: 'Bosque', grass: 'oscuro',
    sand: [[0, 136, 210, 48], [190, 96, 200, 150], [388, 140, 92, 36]],
    spawn: [40, 160],
    exits: [{x: 0, y: 136, w: 10, h: 48, to: 'plaza', tx: 452, ty: 160, label: 'Plaza'}, {x: 470, y: 140, w: 10, h: 36, to: 'nido', tx: 28, ty: 160, label: 'Nido'}],
    objects: [
      ...border(['arbolGrande', 'arbolGrande2', 'rosaGrande', 'arbolGrande'], 78, [26, 76, 126, 176, 226, 276, 326, 376, 426, 466]),
      ...border(['arbolGrande2', 'arbolGrande', 'arbolGrande2', 'rosaGrande'], 320, [26, 76, 126, 176, 226, 276, 326, 376, 426, 466]),
      ...column(['arbolAlto', 'arbolAlto'], 12, [104, 128, 214, 246, 280]),
      ...column(['arbolGrande', 'arbolGrande2'], 470, [128, 236, 288]),
      ['arbolAncho', 70, 236], ['arbol', 120, 268], ['rosaAlto', 150, 228], ['arbolAncho', 90, 116],
      ['arbol', 420, 236], ['rosa', 440, 290],
      ['roca', 250, 120], ['rocaChica', 340, 236], ['rocaChica', 180, 280],
      ['espada', 438, 110], ['letrero', 390, 126],
      ['hongo', 60, 280], ['hongoRojo', 200, 214], ['hongo', 380, 270], ['hongoRojo', 160, 96], ['hongo', 300, 280], ['pasto', 240, 270], ['pasto', 120, 200],
    ],
    itemSpots: [[230, 150], [320, 140], [360, 200], [260, 220], [110, 220], [60, 300], [440, 260], [200, 300], [300, 300], [140, 110]],
  },
  nido: {
    // Al fondo del bosque: el claro donde anida el Pollo de Hule, jefe de la semana. Solo para pelear con él.
    name: 'Nido del Pollo', grass: 'oscuro',
    sand: [[0, 140, 120, 36], [112, 84, 300, 196], [140, 70, 244, 224]],
    spawn: [30, 158],
    exits: [{x: 0, y: 140, w: 10, h: 36, to: 'bosque', tx: 452, ty: 158, label: 'Bosque'}],
    objects: [
      ...border(['arbolGrande', 'arbolGrande2', 'rosaGrande', 'arbolGrande2'], 66, [26, 76, 126, 176, 226, 276, 326, 376, 426, 466]),
      ...border(['arbolGrande2', 'arbolGrande', 'arbolGrande2', 'rosaGrande'], 320, [26, 76, 126, 176, 226, 276, 326, 376, 426, 466]),
      ...column(['arbolAlto', 'arbolAlto'], 12, [100, 124, 214, 246, 280]),
      ...column(['arbolGrande', 'arbolGrande2', 'arbolGrande'], 468, [130, 196, 262]),
      ['arbolAncho', 70, 236], ['arbolAncho', 66, 112], ['arbolAlto', 440, 110],
      ['letrero', 92, 134], // tablón del nido: el podio de la semana pasada
      ['roca', 118, 96], ['rocaChica', 410, 96], ['roca', 420, 270], ['rocaChica', 114, 262],
      ['hongoRojo', 150, 300], ['hongo', 360, 300], ['hongo', 96, 200], ['pasto', 440, 200], ['pasto', 60, 290], ['hongoRojo', 430, 160],
    ],
    itemSpots: [[60, 200], [80, 280], [440, 230], [430, 140]],
  },
  huerto: {
    name: 'Huerto', grass: 'claro',
    sand: [[270, 136, 210, 48], [110, 70, 190, 196]],
    spawn: [440, 160],
    exits: [{x: 470, y: 136, w: 10, h: 48, to: 'plaza', tx: 28, ty: 160, label: 'Plaza'}],
    objects: [
      // huerta cercada (con entrada abajo)
      ['cerca', 145, 104], ['cerca', 175, 104], ['cerca', 205, 104], ['cerca', 235, 104], ['cerca', 265, 104],
      ['cerca', 145, 152], ['cerca', 175, 152], ['cerca', 235, 152], ['cerca', 265, 152],
      ['poste', 128, 152], ['poste', 282, 152],
      ['floresRosa', 160, 128], ['flores', 190, 136], ['floresRosa', 220, 126], ['flores', 250, 132], ['hongoRojo', 270, 124],
      ['letrero', 205, 178],
      ['banca', 140, 236], ['banca', 270, 236], ['farol', 120, 200], ['farol', 290, 200],
      ...border(['rosaAncho', 'rosa', 'rosaGrande', 'rosaAncho', 'rosa', 'arbolClaro', 'rosaAncho', 'rosa'], 44, [20, 70, 330, 380, 420, 462, 120, 290]),
      ...border(['rosa', 'arbolClaroAncho', 'rosaAncho', 'rosa', 'arbolClaro', 'rosaAncho'], 318, [22, 64, 110, 330, 380, 440]),
      ...column(['rosaAlto', 'arbolAlto'], 14, [96, 136, 180, 224, 268]),
      ...column(['arbolAlto', 'rosaAlto'], 466, [92, 120, 220, 262]),
      ['macetaRosa', 380, 110], ['macetaRosa', 410, 214], ['flores', 60, 120], ['floresRosa', 360, 280], ['pasto', 420, 250], ['flores', 70, 260],
    ],
    itemSpots: [[60, 150], [70, 210], [360, 100], [400, 250], [200, 290], [250, 290], [340, 200], [210, 230], [160, 210], [430, 110]],
  },
  mercadillo: {
    // Al sur de la plaza: donde viven los vecinos, el carrito de Panchito y los animalitos.
    name: 'Mercadillo', grass: 'claro',
    sand: [[214, 0, 52, 90], [70, 80, 340, 186]],
    spawn: [240, 40],
    exits: [{x: 214, y: 0, w: 52, h: 22, to: 'plaza', tx: 240, ty: 296, label: 'Plaza'}],
    objects: [
      ['arbol', 20, 44], ['rosaAncho', 60, 44], ['arbolClaro', 104, 44], ['arbolAncho', 150, 44], ['rosa', 190, 44],
      ['rosa', 290, 44], ['arbolAncho', 330, 44], ['arbolClaro', 376, 44], ['rosaAncho', 420, 44], ['arbol', 462, 44],
      ...border(['arbolAncho', 'rosa', 'arbolClaro', 'rosaAncho', 'arbol', 'arbolClaroAncho'], 318, [22, 62, 104, 150, 196, 242, 288, 334, 376, 418, 460]),
      ...column(['arbolAlto', 'rosaAlto'], 14, [92, 136, 180, 224, 268]),
      ...column(['rosaAlto', 'arbolAlto'], 466, [92, 136, 180, 224, 268]),
      ['farol', 200, 98], ['farol', 280, 98],
      // el puesto de flores de la Tía Rosa
      ['macetaRosa', 348, 136], ['macetaRosa', 396, 136], ['maceta', 396, 160],
      ['floresRosa', 340, 112], ['flores', 400, 112], ['floresRosa', 430, 150],
      // la banca de Don Ramón y el farol de Nieves
      ['banca', 146, 172], ['farol', 124, 236],
      ['banca', 330, 254], ['macetaRosa', 84, 96],
      ['letrero', 152, 108], // letrero de obra: el pueblo que se mejora entre todos
      ['flores', 50, 120], ['pasto', 440, 250], ['floresRosa', 60, 280], ['pasto', 120, 296], ['flores', 420, 296],
    ],
    itemSpots: [[100, 116], [380, 96], [96, 240], [400, 236], [240, 252], [170, 120], [310, 120], [300, 200]],
  },
  tierras: MAPA_TIERRAS,
};
export const MAP_IDS = Object.keys(MAPS);
// Tamaño de cada mapa: los de siempre miden 480×320; las Tierras, mucho más.
export const mapW = (id) => MAPS[id]?.w || MAP_W, mapH = (id) => MAPS[id]?.h || MAP_H;

// Cosas con las que se puede interactuar.
export const FOUNTAIN = {map: 'plaza', x: 240, y: 182};          // la fuente de los deseos (gacha)
export const SWORD = {map: 'bosque', x: 438, y: 110};            // la espada en la piedra
export const PORTAL = {map: 'bosque', x: 352, y: 122};           // portal del bosque: entrada al calabozo
export const BOARD = {map: 'plaza', x: 240, y: 80};              // tablón: apuestas de la carrera de gallinas
export const CASAS_DOOR = {map: 'plaza', x: 274, y: 0, w: 36, h: 22}; // camino de arriba de la plaza: lleva a las casas (casa.html)
export const HERRERO = {map: 'plaza', x: 404, y: 166};           // el herrero: armería del día y forja
export const EGG_SIGN = {map: 'huerto', x: 205, y: 178};         // letrero del huerto: empieza "atrapa los huevos"
export const EGG_AREA = [70, 60, 420, 305];                      // x0, y0, x1, y1 donde caen los huevos
export const SECRETS = [{id: 'arbol', map: 'plaza', x: 100, y: 100, r: 10}]; // escondite detrás del árbol rosado
export const READABLE = {letrero: 1, tablon: 1};
// Asientos de una banca (dos lugares por banca).
export const seatsOf = (x, y) => [[x - 7, y - 3], [x + 7, y - 3]];

// Rectángulos que chocan, calculados una vez por mapa.
const blockCache = new Map();
export function blocks(mapId) {
  let b = blockCache.get(mapId);
  if (b) return b;
  b = [];
  for (const [key, x, y] of MAPS[mapId].objects) {
    const [, , fw, fh] = SPRITES[key];
    if (fw && fh) b.push([x - fw / 2, y - fh, fw, fh]);
  }
  blockCache.set(mapId, b);
  return b;
}
const RADIUS = 4, BALDE = 64;
// En los mapas grandes, los choques se buscan por baldes de 64 px (si no, cada paso revisaría cientos de árboles).
const baldeCache = new Map();
function baldes(mapId) {
  let b = baldeCache.get(mapId);
  if (b) return b;
  b = new Map();
  for (const r of blocks(mapId)) {
    const [bx, by, bw, bh] = r;
    for (let j = Math.floor((by - 4) / BALDE); j <= Math.floor((by + bh + 4) / BALDE); j++) for (let i = Math.floor((bx - 6) / BALDE); i <= Math.floor((bx + bw + 6) / BALDE); i++) {
      const k = i + ',' + j; if (!b.has(k)) b.set(k, []); b.get(k).push(r);
    }
  }
  baldeCache.set(mapId, b);
  return b;
}
export function walkable(mapId, x, y) {
  if (!MAPS[mapId] || !Number.isFinite(x) || !Number.isFinite(y)) return false;
  if (x < EDGE || x > mapW(mapId) - EDGE || y < EDGE + 10 || y > mapH(mapId) - EDGE) return false;
  // a los costados el cuerpo mide 12 px de cada lado: sin este margen la cámara (que no pasa del borde) lo deja medio afuera.
  // En una salida sí se puede llegar al borde, para cruzarla.
  if ((x < LADO || x > mapW(mapId) - LADO) && !MAPS[mapId].exits?.some((e) => y >= e.y - 4 && y <= e.y + e.h + 4 && x >= e.x - LADO && x <= e.x + e.w + LADO)) return false;
  // en los mapas con terreno (las Tierras) el agua, la roca, la lava y la muralla no se pisan
  const ter = MAPS[mapId].terreno; if (ter && !ter(x, y)) return false;
  const lista = MAPS[mapId].w ? baldes(mapId).get(Math.floor(x / BALDE) + ',' + Math.floor(y / BALDE)) || [] : blocks(mapId);
  for (const [bx, by, bw, bh] of lista) {
    if (x > bx - RADIUS && x < bx + bw + RADIUS && y > by - 2 && y < by + bh + 2) return false;
  }
  return true;
}
export function exitAt(mapId, x, y, margin = 0) {
  for (const e of MAPS[mapId]?.exits || []) {
    if (x >= e.x - margin && x <= e.x + e.w + margin && y >= e.y - margin && y <= e.y + e.h + margin) return e;
  }
  return null;
}

// Camino más corto en una grilla de 8 px (A*), sin cortar esquinas. Devuelve puntos (pies) o null.
const CELL = 8;
const gridCache = new Map();
function grid(mapId) {
  let g = gridCache.get(mapId);
  const GW = mapW(mapId) / CELL, GH = mapH(mapId) / CELL;
  if (!g) {
    g = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) g[j * GW + i] = walkable(mapId, i * CELL + CELL / 2, j * CELL + CELL / 2) ? 1 : 0;
    gridCache.set(mapId, g);
  }
  return g;
}
function nearestOpen(g, ci, cj, GW, GH) {
  if (g[cj * GW + ci]) return [ci, cj];
  for (let r = 1; r < 6; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    const i = ci + di, j = cj + dj;
    if (i >= 0 && j >= 0 && i < GW && j < GH && g[j * GW + i]) return [i, j];
  }
  return null;
}
// ¿Se llega caminando desde el inicio del mapa? Búsqueda en anchura sobre la grilla de 8 px, una vez por mapa.
// Vale si el punto se pisa y su celda, o una de sus 8 vecinas, está en la región del inicio.
const compCache = new Map();
function region(mapId) {
  let c = compCache.get(mapId);
  if (c) return c;
  const g = grid(mapId), GW = mapW(mapId) / CELL, GH = mapH(mapId) / CELL, [sx, sy] = MAPS[mapId].spawn;
  c = new Uint8Array(GW * GH);
  const s = nearestOpen(g, Math.floor(sx / CELL), Math.floor(sy / CELL), GW, GH), cola = new Int32Array(GW * GH);
  let n = 0, fin = 0;
  if (s) { c[s[1] * GW + s[0]] = 1; cola[fin++] = s[1] * GW + s[0]; }
  while (n < fin) {
    const k = cola[n++], i = k % GW;
    if (i > 0 && g[k - 1] && !c[k - 1]) { c[k - 1] = 1; cola[fin++] = k - 1; }
    if (i < GW - 1 && g[k + 1] && !c[k + 1]) { c[k + 1] = 1; cola[fin++] = k + 1; }
    if (k >= GW && g[k - GW] && !c[k - GW]) { c[k - GW] = 1; cola[fin++] = k - GW; }
    if (k < GW * (GH - 1) && g[k + GW] && !c[k + GW]) { c[k + GW] = 1; cola[fin++] = k + GW; }
  }
  compCache.set(mapId, c);
  return c;
}
export function alcanzable(mapId, x, y) {
  if (!walkable(mapId, x, y)) return false;
  const c = region(mapId), GW = mapW(mapId) / CELL, GH = mapH(mapId) / CELL, i = Math.floor(x / CELL), j = Math.floor(y / CELL);
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const ni = i + di, nj = j + dj;
    if (ni >= 0 && nj >= 0 && ni < GW && nj < GH && c[nj * GW + ni]) return true;
  }
  return false;
}
export function findPath(mapId, x0, y0, x1, y1) {
  if (!MAPS[mapId]) return null;
  const g = grid(mapId), GW = mapW(mapId) / CELL, GH = mapH(mapId) / CELL;
  const clampI = (v) => Math.max(0, Math.min(GW - 1, Math.floor(v / CELL))), clampJ = (v) => Math.max(0, Math.min(GH - 1, Math.floor(v / CELL)));
  const s = nearestOpen(g, clampI(x0), clampJ(y0), GW, GH), t = nearestOpen(g, clampI(x1), clampJ(y1), GW, GH);
  if (!s || !t) return null;
  const key = (i, j) => j * GW + i, start = key(...s), goal = key(...t);
  const gs = new Float64Array(GW * GH).fill(Infinity), from = new Int32Array(GW * GH).fill(-1), closed = new Uint8Array(GW * GH);
  const h = (k) => { const i = k % GW, j = (k / GW) | 0, dx = Math.abs(i - t[0]), dy = Math.abs(j - t[1]); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  const open = [start]; gs[start] = 0;
  let guard = 0;
  while (open.length && guard++ < 4000) {
    let bi = 0;
    for (let n = 1; n < open.length; n++) if (gs[open[n]] + h(open[n]) < gs[open[bi]] + h(open[bi])) bi = n;
    const k = open.splice(bi, 1)[0];
    if (k === goal) break;
    if (closed[k]) continue;
    closed[k] = 1;
    const i = k % GW, j = (k / GW) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
      const nk = key(ni, nj);
      if (!g[nk] || closed[nk]) continue;
      if (di && dj && (!g[key(i + di, j)] || !g[key(i, j + dj)])) continue;
      const cost = gs[k] + (di && dj ? 1.414 : 1);
      if (cost < gs[nk]) { gs[nk] = cost; from[nk] = k; if (!open.includes(nk)) open.push(nk); }
    }
  }
  if (start !== goal && from[goal] < 0) return null;
  const cells = [];
  for (let k = goal; k !== -1 && k !== start; k = from[k]) cells.push(k);
  cells.reverse();
  const pts = cells.map((k) => [(k % GW) * CELL + CELL / 2, ((k / GW) | 0) * CELL + CELL / 2]);
  // el último punto es el destino exacto si se puede pisar
  if (walkable(mapId, x1, y1)) { if (pts.length) pts[pts.length - 1] = [x1, y1]; else pts.push([x1, y1]); }
  // quita puntos intermedios en línea recta
  const out = [];
  for (let n = 0; n < pts.length; n++) {
    const a = out[out.length - 1] || [x0, y0], b = pts[n], c = pts[n + 1];
    if (c && Math.sign(b[0] - a[0]) === Math.sign(c[0] - b[0]) && Math.sign(b[1] - a[1]) === Math.sign(c[1] - b[1]) && (b[0] - a[0]) * (c[1] - b[1]) === (b[1] - a[1]) * (c[0] - b[0])) continue;
    out.push(b);
  }
  return out;
}
