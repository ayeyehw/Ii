// Tierras Calladas: la geografía del mundo abierto como datos (las líneas y formas del boceto aprobado) y las grillas
// que salen de ellos. La usan el servidor, el teléfono y el pintor del suelo (scripts/tierras-suelo.mjs).
//
// Mismo mundo en todos lados: el servidor corre en V8 y los iPhone en JavaScriptCore, que pueden redondear distinto las
// funciones trigonométricas y exponenciales. Por eso aquí solo hay suma, resta, multiplicación, división,
// Math.sqrt/floor/ceil/round/abs/min/max/imul y hashes enteros. Una prueba revisa este archivo.

export const TW = 3200, TH = 2400;
export const PORTON = {x: 1582, y: 2338, w: 36, h: 16};
export const LLEGADA = [1600, 2300];
export const SPAWN = [1600, 2250];
export const AFUERAS = {x: 1600, y: 2205, rx: 250, ry: 165};
export const MURALLA_Y = 2350;

export function enElipse(E, x, y, f = 1) {
  const dx = (x - E.x) / (E.rx * f), dy = (y - E.y) / (E.ry * f);
  return dx * dx + dy * dy < 1;
}

// ruido de valor suave en [0, 1): valores al azar en una grilla (por hash entero) interpolados con smoothstep
function hash(i, j, s) {
  let h = Math.imul(i, 0x27d4eb2d) ^ Math.imul(j, 0x165667b1) ^ Math.imul(s + 0x2545f491, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function ruido(x, y, celda, semilla = 0) {
  const fx = x / celda, fy = y / celda, i = Math.floor(fx), j = Math.floor(fy);
  const u0 = fx - i, v0 = fy - j, u = u0 * u0 * (3 - 2 * u0), v = v0 * v0 * (3 - 2 * v0);
  const a = hash(i, j, semilla), b = hash(i + 1, j, semilla), c = hash(i, j + 1, semilla), d = hash(i + 1, j + 1, semilla);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// curva Catmull-Rom que pasa por cada punto, muestreada cada ~paso px
const cr = (a, b, c, d, t, t2, t3) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
export function suavizar(P, paso = 4) {
  const out = [];
  for (let k = 0; k < P.length - 1; k++) {
    const p0 = P[k > 0 ? k - 1 : 0], p1 = P[k], p2 = P[k + 1], p3 = P[k + 2 < P.length ? k + 2 : P.length - 1];
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
    const n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / paso));
    for (let s = 0; s < n; s++) {
      const t = s / n, t2 = t * t, t3 = t2 * t;
      out.push([cr(p0[0], p1[0], p2[0], p3[0], t, t2, t3), cr(p0[1], p1[1], p2[1], p3[1], t, t2, t3)]);
    }
  }
  const z = P[P.length - 1];
  out.push([z[0], z[1]]);
  return out;
}

// las sendas serpentean: cada punto se corre hacia un lado con un ruido suave, sin mover las puntas
function serpentear(C, amp, onda, semilla) {
  const L = [0];
  for (let k = 1; k < C.length; k++) {
    const dx = C[k][0] - C[k - 1][0], dy = C[k][1] - C[k - 1][1];
    L.push(L[k - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  const tot = L[L.length - 1];
  return C.map((p, k) => {
    const a = C[k > 0 ? k - 1 : 0], b = C[k + 1 < C.length ? k + 1 : k];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const m = Math.sqrt(tx * tx + ty * ty) || 1;
    tx /= m; ty /= m;
    const o = amp * (2 * ruido(L[k], 0.5, onda, semilla) - 1) * Math.min(1, L[k] / 80, (tot - L[k]) / 80);
    return [p[0] - ty * o, p[1] + tx * o];
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// Los datos del boceto (coordenadas del mundo, en px)

export const RIO = [[1370, 60], [1390, 200], [1320, 480], [1345, 780], [1305, 1060], [1200, 1350], [1360, 1640],
  [1700, 1750], [2050, 1720], [2340, 1760]];
export const LAGO = [[2330, 1640], [2450, 1500], [2650, 1470], [2850, 1520], [2990, 1650], [3080, 1800], [3010, 1990],
  [2840, 2080], [2620, 2060], [2430, 1960], [2330, 1820]];
export const MAR = [[3080, 650], [3200, 620], [3200, 2400], [2900, 2400], [2950, 2300], [3080, 2150], [3100, 1900],
  [3080, 1700], [3040, 1400], [3060, 1150], [3050, 1000], [3070, 800]];
// el lago se une al mar por un estrecho al este
export const ESTRECHO = [[3000, 1800], [3140, 1800]];
export const ISLA = {x: 2790, y: 1700, rx: 130, ry: 105};
export const CALZADA = [[2400, 1550], [2665, 1680]];
// el río de lava nace en el flanco este del cono y desemboca en su poza, que deja paso hasta la Cresta Gris
export const LAVA_POZA = {x: 2345, y: 915, r: 32};
export const LAVA_RIO = [[2930, 320], [2840, 440], [2680, 560], [2520, 700], [2400, 860], [LAVA_POZA.x, LAVA_POZA.y]];
export const LAVA_MAR = [[2950, 0], [3200, 0], [3200, 700], [3080, 560], [3000, 300]];
// montañas del norte: el borde de abajo, con el cono del volcán entre x 2600 y 2950
export const MONTES = [[0, 0], [3200, 0], [3200, 70], [3040, 330], [3010, 350], [2960, 345], [2920, 300], [2870, 250],
  [2810, 240], [2750, 250], [2690, 225], [2640, 170], [2600, 110], [2200, 60], [1700, 120], [1240, 70], [800, 130],
  [300, 90], [0, 140]];
export const CRESTAS = {
  grisOeste: [[1380, 1080], [1560, 1020], [1880, 990]],
  grisEste: [[2030, 990], [2350, 1060], [2700, 1010], [3050, 1000]],
  oeste: [[1380, 1080], [1420, 800], [1380, 500], [1470, 200], [1450, 60]],
};
export const CAMINOS_REALES = {
  real: [[1600, 2340], [1600, 2060], [1630, 1800], [1640, 1735], [1660, 1480], [1660, 1350]],
  faroles: [[1590, 2150], [1300, 2110], [1000, 2010], [720, 1840], [520, 1960], [360, 2080]],
  bruma: [[1660, 1350], [1420, 1260], [1230, 1250], [1020, 1020], [880, 770], [620, 560], [430, 420]],
  lago: [[1660, 1350], [1960, 1400], [2260, 1490], [2400, 1550], [2665, 1680], [2790, 1720]],
  // cruza el Paso del Humo derecho hacia el norte, lejos de las dos puntas de la cresta
  humo: [[1660, 1350], [1810, 1160], [1935, 1065], [1955, 990], [1975, 915], [2150, 760], [2190, 660], [2450, 460],
    [2750, 330]],
};
export const SENDAS = {
  fosa: [[720, 1840], [600, 1480], [480, 1440]],
  perdido: [[880, 770], [520, 820], [300, 820]],
  claro: [[880, 770], [1060, 620]],
  fuerte: [[2260, 1490], [2860, 1260]],
  forja: [[2190, 660], [1720, 500]],
  arbol: [[1630, 1800], [1400, 1880]],
  faro: [[1700, 2180], [1950, 2080], [2200, 2120], [2420, 2140], [2700, 2170], [2990, 2190]],
  altar: [[2500, 2150], [2520, 2070]],
};
export const PUNTOS = {catedral: [430, 390], infierno: [2750, 300], fortaleza: [2790, 1690], cripta: [360, 2050], grieta: [960, 1040], guarida: [1060, 2140]};

// lugares con nombre; `agua` marca los que no se pisan (la torre está en el lago y la cascada en el acantilado)
export const LUGARES = [
  {id: 'cruce', nombre: 'Cruce de los Vientos', x: 1660, y: 1350},
  {id: 'paso', nombre: 'Paso del Humo', x: 1955, y: 990},
  {id: 'faro', nombre: 'El Faro', x: 2990, y: 2190},
  {id: 'cienaga', nombre: 'La Ciénaga', x: 650, y: 1080},
  {id: 'torre', nombre: 'Torre Hundida', x: 2540, y: 1515, agua: true},
  {id: 'cascada', nombre: 'La Cascada', x: 1370, y: 80, agua: true},
  {id: 'arbol', nombre: 'Árbol Viejo', x: 1400, y: 1880},
];
// lo reservado para la parte 2 (campamentos, secretos y hitos): despejado y caminable en su radio, salvo la aleta
export const SITIOS = [
  {id: 'madriguera', tipo: 'campamento', x: 1950, y: 2060, r: 90},
  {id: 'fosa', tipo: 'campamento', x: 480, y: 1440, r: 90},
  {id: 'perdido', tipo: 'campamento', x: 300, y: 820, r: 90},
  {id: 'fuerte', tipo: 'campamento', x: 2860, y: 1260, r: 110},
  {id: 'forja', tipo: 'campamento', x: 1720, y: 500, r: 100},
  {id: 'comedor', tipo: 'secreto', x: 210, y: 1300, r: 60},
  {id: 'reloj', tipo: 'secreto', x: 960, y: 2280, r: 40},
  {id: 'cruce', tipo: 'hito', x: 1660, y: 1350, r: 70},
  {id: 'faro', tipo: 'hito', x: 2990, y: 2190, r: 60},
  {id: 'aleta', tipo: 'secreto', x: 2650, y: 1930, r: 0, agua: true},
];

const caminos = {}, sendas = {};
for (const [k, P] of Object.entries(CAMINOS_REALES)) caminos[k] = suavizar(P);
let semSenda = 50;
for (const [k, P] of Object.entries(SENDAS)) sendas[k] = serpentear(suavizar(P), 22, 150, semSenda++);
export const CURVAS = {
  rio: suavizar(RIO),
  lavaRio: suavizar(LAVA_RIO),
  crestas: [suavizar(CRESTAS.grisOeste), suavizar(CRESTAS.grisEste), suavizar(CRESTAS.oeste)],
  estrecho: suavizar(ESTRECHO),
  caminos,
  sendas,
};

// ---------------------------------------------------------------------------------------------------------------------
// Grillas: distancias a curvas, propagación de distancias y polígonos

// distancia del centro de cada celda a la curva más cercana, exacta hasta R; más allá, Infinity. Las curvas vienen
// muestreadas cada ~4 px; en grillas gruesas basta una muestra por celda (el error queda bajo 1 px pasado el centro).
export function campo(curvas, R, celda, W, H) {
  const f = new Float32Array(W * H).fill(Infinity), R2 = R * R, salto = Math.max(1, Math.floor(celda / 4));
  for (const C of curvas) for (let m = 0; m < C.length; m = m === C.length - 1 ? C.length : Math.min(m + salto, C.length - 1)) {
    const sx = C[m][0], sy = C[m][1];
    const i0 = Math.max(0, Math.floor((sx - R) / celda)), i1 = Math.min(W - 1, Math.floor((sx + R) / celda));
    const j0 = Math.max(0, Math.floor((sy - R) / celda)), j1 = Math.min(H - 1, Math.floor((sy + R) / celda));
    for (let j = j0; j <= j1; j++) {
      const dy = (j + 0.5) * celda - sy, dy2 = dy * dy, base = j * W;
      for (let i = i0; i <= i1; i++) {
        const dx = (i + 0.5) * celda - sx, d2 = dx * dx + dy2;
        if (d2 < R2 && d2 < f[base + i]) f[base + i] = d2;
      }
    }
  }
  for (let k = 0; k < f.length; k++) if (f[k] !== Infinity) f[k] = Math.sqrt(f[k]);
  return f;
}

// propaga distancias por la grilla (chaflán de dos pasadas, en px), solo en las columnas desde i0
export function chaflan(f, W, H, celda, i0 = 0) {
  const o = celda, d = celda * 1.4142135623730951;
  for (let j = 0; j < H; j++) for (let i = i0; i < W; i++) {
    const k = j * W + i;
    let v = f[k];
    if (i > i0 && f[k - 1] + o < v) v = f[k - 1] + o;
    if (j > 0) {
      if (f[k - W] + o < v) v = f[k - W] + o;
      if (i > i0 && f[k - W - 1] + d < v) v = f[k - W - 1] + d;
      if (i < W - 1 && f[k - W + 1] + d < v) v = f[k - W + 1] + d;
    }
    f[k] = v;
  }
  for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= i0; i--) {
    const k = j * W + i;
    let v = f[k];
    if (i < W - 1 && f[k + 1] + o < v) v = f[k + 1] + o;
    if (j < H - 1) {
      if (f[k + W] + o < v) v = f[k + W] + o;
      if (i < W - 1 && f[k + W + 1] + d < v) v = f[k + W + 1] + d;
      if (i > i0 && f[k + W - 1] + d < v) v = f[k + W - 1] + d;
    }
    f[k] = v;
  }
  return f;
}

function caja(P) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
function enPoligono(P, bb, x, y) {
  if (x < bb[0] || x > bb[2] || y < bb[1] || y > bb[3]) return false;
  let dentro = false;
  for (let a = 0, b = P.length - 1; a < P.length; b = a++) {
    const ya = P[a][1], yb = P[b][1];
    if ((ya > y) !== (yb > y) && x < P[a][0] + (y - ya) * (P[b][0] - P[a][0]) / (yb - ya)) dentro = !dentro;
  }
  return dentro;
}
const BB = {mar: caja(MAR), lago: caja(LAGO), lavaMar: caja(LAVA_MAR), montes: caja(MONTES)};

// ---------------------------------------------------------------------------------------------------------------------
// Terreno

export const SUELO = {TIERRA: 0, CAMINO: 1, PUENTE: 2, CALZADA: 3, PLAYA: 4, AGUA: 5, HONDA: 6, ROCA: 7, LAVA: 8,
  MURO: 9, BOSQUE: 10};
export const pisa = (t) => t <= SUELO.PLAYA;
const esAgua = (t) => t === SUELO.AGUA || t === SUELO.HONDA;

// medios anchos (px) de lo que se estampa a lo largo de una curva
const ANCHO = {rio: 20, lava: 17, cresta: 40, camino: 14, senda: 7, calzada: 15, estrecho: 26};
const PLAYA_PX = 28, ORILLA_LAGO = 14, ORILLA_MAR = 16, VALLE = 28;
// límite del bosque cerrado del oeste: x < 110 ± 40, ondulando a lo largo de y
export const bordeBosque = (y) => 110 + 40 * (2 * ruido(0, y, 180, 11) - 1);

export function rasterizarTerreno(celda) {
  const W = Math.ceil(TW / celda), H = Math.ceil(TH / celda), N = W * H, S = SUELO;
  const t = new Uint8Array(N);
  const fuente = new Uint8Array(N); // de dónde viene el agua: 1 río, 2 lago, 3 mar
  const dRio = campo([CURVAS.rio], ANCHO.rio + VALLE + 8, celda, W, H);
  const dOeste = campo([CURVAS.crestas[2]], ANCHO.cresta + VALLE + 8, celda, W, H);
  const dCresta = campo(CURVAS.crestas, ANCHO.cresta + 8, celda, W, H);
  const dLava = campo([CURVAS.lavaRio], ANCHO.lava + 8, celda, W, H);
  const dEstrecho = campo([CURVAS.estrecho], ANCHO.estrecho + 8, celda, W, H);
  const dCam = campo(Object.values(CURVAS.caminos), ANCHO.camino + 4, celda, W, H);
  const dSen = campo(Object.values(CURVAS.sendas), ANCHO.senda + 4, celda, W, H);
  const dLago = campo([CURVAS.caminos.lago], ANCHO.calzada + 4, celda, W, H);

  // solo cerca de los polígonos hace falta correr el punto (el ruido de la orilla mueve a lo más 21 px)
  const M = 24, cerca = (x, y) => y < BB.montes[3] + M || (x > BB.mar[0] - M && y > BB.mar[1] - M) ||
    (x > BB.lago[0] - M && y > BB.lago[1] - M && y < BB.lago[3] + M) || (x > BB.lavaMar[0] - M && y < BB.lavaMar[3] + M);
  const anchoMax = (base, amp) => base + amp;
  for (let j = 0; j < H; j++) {
    const cy = (j + 0.5) * celda, bosque = bordeBosque(cy);
    for (let i = 0; i < W; i++) {
      const cx = (i + 0.5) * celda, k = j * W + i;
      let s = S.TIERRA;
      if (cerca(cx, cy)) {
        // las orillas ondulan: el punto se corre con un ruido suave antes de probar los polígonos
        const px = cx + 16 * (2 * ruido(cx, cy, 64, 1) - 1) + 5 * (2 * ruido(cx, cy, 20, 3) - 1);
        const py = cy + 16 * (2 * ruido(cx, cy, 64, 2) - 1) + 5 * (2 * ruido(cx, cy, 20, 4) - 1);
        if (enPoligono(MAR, BB.mar, px, py)) { s = S.AGUA; fuente[k] = 3; }
        else if (enPoligono(LAGO, BB.lago, px, py) && !enElipse(ISLA, px, py)) { s = S.AGUA; fuente[k] = 2; }
        if (enPoligono(MONTES, BB.montes, px, py)) s = S.ROCA;
        if (enPoligono(LAVA_MAR, BB.lavaMar, px, py)) s = esAgua(s) ? S.ROCA : S.LAVA;
      }
      // agua (el estrecho y el río), roca (crestas) y lava (río y poza); la lava gana a la roca
      if (s !== S.ROCA && s !== S.LAVA) {
        if (dEstrecho[k] < anchoMax(ANCHO.estrecho, 4) && dEstrecho[k] < ANCHO.estrecho + 4 * (2 * ruido(cx, cy, 40, 6) - 1)) {
          s = S.AGUA; fuente[k] = 3;
        }
        if (dRio[k] < anchoMax(ANCHO.rio, 3)) {
          const ancho = ANCHO.rio + 3 * (2 * ruido(cx, cy, 72, 5) - 1);
          if (dRio[k] < ancho) { s = dRio[k] < ancho - 8 ? S.HONDA : S.AGUA; fuente[k] = fuente[k] || 1; }
        }
      }
      if (s !== S.LAVA && dCresta[k] < anchoMax(ANCHO.cresta, 6) &&
        dCresta[k] < ANCHO.cresta + 6 * (2 * ruido(cx, cy, 80, 7) - 1)) s = S.ROCA;
      if (dLava[k] < anchoMax(ANCHO.lava, 3) && dLava[k] < ANCHO.lava + 3 * (2 * ruido(cx, cy, 56, 8) - 1)) s = S.LAVA;
      const pozaX = cx - LAVA_POZA.x, pozaY = cy - LAVA_POZA.y, dPoza2 = pozaX * pozaX + pozaY * pozaY;
      if (dPoza2 < (LAVA_POZA.r + 4) * (LAVA_POZA.r + 4) &&
        Math.sqrt(dPoza2) < LAVA_POZA.r + 4 * (2 * ruido(cx, cy, 30, 9) - 1)) s = S.LAVA;
      // la muralla de La Plaza al sur, hasta la costa, con la abertura del portón; el bosque cerrado al oeste
      if (cy >= MURALLA_Y && !esAgua(s) &&
        !(cx >= PORTON.x && cx < PORTON.x + PORTON.w && cy < PORTON.y + PORTON.h + 1)) s = S.MURO;
      else if (s === S.TIERRA && cx < bosque) s = S.BOSQUE;
      // el río corre pegado al pie de la cresta del oeste: lo que queda entre los dos es ladera de roca
      if (s === S.TIERRA && dRio[k] < ANCHO.rio + VALLE && dOeste[k] < ANCHO.cresta + VALLE) s = S.ROCA;
      t[k] = s;
    }
  }

  // agua del lago y del mar: bajita cerca de la orilla, honda adentro
  // (el lago, el estrecho y el mar están al este de x 2250; el río no necesita esto)
  const iEste = Math.floor(2250 / celda), iMar = Math.floor(2800 / celda);
  const prof = new Float32Array(N);
  for (let j = 0; j < H; j++) for (let i = iEste; i < W; i++) prof[j * W + i] = esAgua(t[j * W + i]) ? Infinity : 0;
  chaflan(prof, W, H, celda, iEste);
  for (let k = 0; k < N; k++) {
    if (fuente[k] < 2 || !esAgua(t[k])) continue;
    t[k] = prof[k] - celda / 2 < (fuente[k] === 3 ? ORILLA_MAR : ORILLA_LAGO) ? S.AGUA : S.HONDA;
  }
  // playa de arena junto al mar
  const dMar = new Float32Array(N).fill(Infinity);
  for (let j = 0; j < H; j++) for (let i = iMar; i < W; i++) if (fuente[j * W + i] === 3 && esAgua(t[j * W + i])) dMar[j * W + i] = 0;
  chaflan(dMar, W, H, celda, iMar);
  for (let k = 0; k < N; k++) if (t[k] === S.TIERRA && dMar[k] - celda / 2 < PLAYA_PX) t[k] = S.PLAYA;

  // caminos sobre la tierra; puentes donde cruzan el río y la calzada del Camino del Lago sobre el lago
  for (let j = 0; j < H; j++) {
    const cy = (j + 0.5) * celda;
    for (let i = 0; i < W; i++) {
      const k = j * W + i, s = t[k];
      if (dCam[k] >= ANCHO.camino + 2 && dSen[k] >= ANCHO.senda + 1.5) continue;
      const cx = (i + 0.5) * celda;
      const enCam = dCam[k] < ANCHO.camino + 2 * (2 * ruido(cx, cy, 40, 12) - 1) ||
        dSen[k] < ANCHO.senda + 1.5 * (2 * ruido(cx, cy, 30, 13) - 1);
      if ((s === S.TIERRA || s === S.PLAYA) && enCam) t[k] = S.CAMINO;
      else if (esAgua(s) && fuente[k] === 1 && (dCam[k] < ANCHO.calzada || dSen[k] < ANCHO.senda + 1)) t[k] = S.PUENTE;
      else if (esAgua(s) && fuente[k] === 2 && dLago[k] < ANCHO.calzada) t[k] = S.CALZADA;
    }
  }

  // la tierra encerrada (agua, roca o lava alrededor) a la que no se llega desde el spawn pasa a ser roca
  const visto = new Uint8Array(N), cola = new Int32Array(N);
  const k0 = Math.floor(SPAWN[1] / celda) * W + Math.floor(SPAWN[0] / celda);
  let ini = 0, fin = 0;
  visto[k0] = 1; cola[fin++] = k0;
  while (ini < fin) {
    const k = cola[ini++], i = k % W;
    if (i > 0 && !visto[k - 1] && t[k - 1] <= S.PLAYA) { visto[k - 1] = 1; cola[fin++] = k - 1; }
    if (i < W - 1 && !visto[k + 1] && t[k + 1] <= S.PLAYA) { visto[k + 1] = 1; cola[fin++] = k + 1; }
    if (k >= W && !visto[k - W] && t[k - W] <= S.PLAYA) { visto[k - W] = 1; cola[fin++] = k - W; }
    if (k + W < N && !visto[k + W] && t[k + W] <= S.PLAYA) { visto[k + W] = 1; cola[fin++] = k + W; }
  }
  for (let k = 0; k < N; k++) if (!visto[k] && pisa(t[k])) t[k] = S.ROCA;

  return {w: W, h: H, celda, t, prof};
}

export const TERRENO = rasterizarTerreno(8);
const TW8 = TERRENO.w, TH8 = TERRENO.h;

export function sueloEn(x, y) {
  const i = Math.floor(x / 8), j = Math.floor(y / 8);
  if (i < 0 || j < 0 || i >= TW8 || j >= TH8) return SUELO.ROCA;
  return TERRENO.t[j * TW8 + i];
}
export const pisable = (x, y) => pisa(sueloEn(x, y));

// Charcas, pozas, claros y patios: elipses con la orilla ondulada. P = {x, y, rx, ry, c3, s3, c5, s5}, donde (c3, s3) y
// (c5, s5) son vectores unitarios que giran las dos ondas de la orilla. enc > 0 achica la forma; enc < 0 la agranda.
// Sin ángulos: el coseno y el seno de 3θ y 5θ salen de los polinomios de Chebyshev de c = dx / r y s = dy / r.
export function enPoza(P, x, y, enc = 0) {
  const dx = (x - P.x) / Math.max(1, P.rx - enc), dy = (y - P.y) / Math.max(1, P.ry - enc * 0.7), r2 = dx * dx + dy * dy;
  if (r2 === 0) return true;
  const r = Math.sqrt(r2), c = dx / r, s = dy / r, c2 = c * c, s2 = s * s;
  const cos3 = c * (4 * c2 - 3), sin3 = s * (3 - 4 * s2);
  const cos5 = c * (16 * c2 * c2 - 20 * c2 + 5), sin5 = s * (16 * s2 * s2 - 20 * s2 + 5);
  return r2 < 1 + 0.1 * (P.c3 * cos3 + P.s3 * sin3) + 0.06 * (P.c5 * cos5 + P.s5 * sin5);
}
// Vuelve agua honda las celdas del terreno que caen dentro de la charca achicada 6 px: la orilla se sigue pisando.
// Solo toca tierra que se pisa. Se llama al armar las Tierras, antes de que nadie pregunte qué se alcanza a pie.
export function agregarCharca(P) {
  const i0 = Math.max(0, Math.floor((P.x - P.rx - 8) / 8)), i1 = Math.min(TW8 - 1, Math.floor((P.x + P.rx + 8) / 8));
  const j0 = Math.max(0, Math.floor((P.y - P.ry - 8) / 8)), j1 = Math.min(TH8 - 1, Math.floor((P.y + P.ry + 8) / 8));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = j * TW8 + i;
    if (pisa(TERRENO.t[k]) && enPoza(P, i * 8 + 4, j * 8 + 4, 6)) TERRENO.t[k] = SUELO.HONDA;
  }
}

// distancia (px) a la línea central del camino o senda más cercana
const DCAMINO = chaflan(campo([...Object.values(CURVAS.caminos), ...Object.values(CURVAS.sendas)], 32, 8, TW8, TH8),
  TW8, TH8, 8);
export function distCamino(x, y) {
  const i = Math.min(TW8 - 1, Math.max(0, Math.floor(x / 8))), j = Math.min(TH8 - 1, Math.max(0, Math.floor(y / 8)));
  return DCAMINO[j * TW8 + i];
}

// los puentes: donde cada camino cruza el río, con la dirección del camino en ese punto
const DRIO8 = campo([CURVAS.rio], 12, 8, TW8, TH8);
export const PUENTES = [];
for (const C of Object.values(CURVAS.caminos)) {
  let mejor = Infinity, mk = -1;
  for (let k = 0; k < C.length; k++) {
    if (DRIO8[Math.floor(C[k][1] / 8) * TW8 + Math.floor(C[k][0] / 8)] > 12) continue;
    for (const [rx, ry] of CURVAS.rio) {
      const dx = C[k][0] - rx, dy = C[k][1] - ry, d2 = dx * dx + dy * dy;
      if (d2 < mejor) { mejor = d2; mk = k; }
    }
  }
  if (mejor > 36) continue;
  const a = C[Math.max(0, mk - 2)], b = C[Math.min(C.length - 1, mk + 2)];
  const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.sqrt(dx * dx + dy * dy);
  PUENTES.push({x: Math.round(C[mk][0]), y: Math.round(C[mk][1]), dx: dx / m, dy: dy / m,
    largo: 2 * ANCHO.rio + 24, ancho: 2 * ANCHO.calzada});
}

// ---------------------------------------------------------------------------------------------------------------------
// Zonas: cada bioma crece desde sus semillas del boceto por una grilla de 16 px, con frentes que ondulan por un ruido
// en el costo de cada paso, sin cruzar el río, las crestas ni la puerta del Paso del Humo. Las Afueras son una elipse.

export const ZONA_IDS = ['afueras', 'pradera', 'cementerio', 'bruma', 'ruinas', 'quemada'];
export const SEMILLAS = {
  pradera: [[1500, 1950], [1700, 1550], [1250, 1650], [2000, 1850], [1650, 1250], [1950, 1300]],
  cementerio: [[550, 1950], [420, 1550], [800, 2250], [900, 1650]],
  bruma: [[600, 600], [1000, 900], [300, 1150], [1100, 350], [700, 1200]],
  ruinas: [[2700, 1750], [2500, 1350], [2950, 2150], [2400, 2200], [2950, 1350]],
  quemada: [[2300, 500], [2800, 400], [1800, 450], [2950, 750], [2200, 800]],
};
export const TIER_BASE = {afueras: 0, pradera: 1, cementerio: 2, bruma: 2, ruinas: 2, quemada: 3};
// en lo hondo de cada bioma, cerca de su mazmorra, el peligro sube
export const HONDO = {bruma: {x: 430, y: 390, r: 650, tier: 3}, ruinas: {x: 2790, y: 1690, r: 600, tier: 3},
  quemada: {x: 2750, y: 300, r: 700, tier: 4}};
export const PASO_PUERTA = [[1880, 990], [2030, 990]];

const ZC = 16, ZW = TW / ZC, ZH = TH / ZC;
const ZONA = (() => {
  const N = ZW * ZH, SIN = 255;
  const bRio = campo([CURVAS.rio], 28, ZC, ZW, ZH), bCresta = campo(CURVAS.crestas, 48, ZC, ZW, ZH);
  const bPuerta = campo([suavizar(PASO_PUERTA)], 12, ZC, ZW, ZH);
  const barrera = new Uint8Array(N), paso = new Float64Array(N);
  for (let k = 0; k < N; k++) {
    barrera[k] = bRio[k] < 28 || bCresta[k] < 48 || bPuerta[k] < 12 ? 1 : 0;
    const i = k % ZW, j = (k - i) / ZW;
    paso[k] = 0.6 + 0.8 * ruido((i + 0.5) * ZC, (j + 0.5) * ZC, 160, 21);
  }
  // inundación desde las semillas (Dijkstra con montículo; los empates salen por índice de celda)
  const costo = new Float64Array(N).fill(Infinity), z = new Uint8Array(N).fill(SIN);
  const hc = [], hk = [];
  const antes = (a, b) => hc[a] < hc[b] || (hc[a] === hc[b] && hk[a] < hk[b]);
  const cambia = (a, b) => { const c = hc[a], k = hk[a]; hc[a] = hc[b]; hk[a] = hk[b]; hc[b] = c; hk[b] = k; };
  const meter = (c, k) => {
    hc.push(c); hk.push(k);
    for (let n = hc.length - 1; n > 0;) { const p = (n - 1) >> 1; if (!antes(n, p)) break; cambia(n, p); n = p; }
  };
  const sacar = () => {
    const c = hc[0], k = hk[0], ult = hc.length - 1;
    hc[0] = hc[ult]; hk[0] = hk[ult]; hc.pop(); hk.pop();
    for (let n = 0; ;) {
      const a = 2 * n + 1, b = a + 1;
      let m = n;
      if (a < hc.length && antes(a, m)) m = a;
      if (b < hc.length && antes(b, m)) m = b;
      if (m === n) break;
      cambia(n, m); n = m;
    }
    return [c, k];
  };
  ZONA_IDS.forEach((id, zi) => {
    for (const [x, y] of SEMILLAS[id] || []) {
      const k = Math.floor(y / ZC) * ZW + Math.floor(x / ZC);
      if (barrera[k] || costo[k] === 0) continue;
      costo[k] = 0; z[k] = zi; meter(0, k);
    }
  });
  const R2 = 1.4142135623730951;
  while (hc.length) {
    const [c, k] = sacar();
    if (c > costo[k]) continue;
    const i = k % ZW, j = (k - i) / ZW;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const ni = i + a, nj = j + b;
      if ((a === 0 && b === 0) || ni < 0 || nj < 0 || ni >= ZW || nj >= ZH) continue;
      const n = nj * ZW + ni;
      if (barrera[n]) continue;
      const nc = c + (a !== 0 && b !== 0 ? R2 : 1) * paso[n];
      if (nc < costo[n]) { costo[n] = nc; z[n] = z[k]; meter(nc, n); }
    }
  }
  // las celdas de barrera (y las que no alcanzó nadie) toman el bioma del vecino más cercano, capa por capa
  const cola = new Int32Array(N);
  let ini = 0, fin = 0;
  for (let k = 0; k < N; k++) if (z[k] !== SIN) cola[fin++] = k;
  while (ini < fin) {
    const k = cola[ini++], i = k % ZW;
    for (const n of [i > 0 ? k - 1 : -1, i < ZW - 1 ? k + 1 : -1, k - ZW, k + ZW]) {
      if (n < 0 || n >= N || z[n] !== SIN) continue;
      z[n] = z[k]; cola[fin++] = n;
    }
  }
  // distancia (px) a la barrera más cercana: cerca del río y las crestas el borde no ondula
  const dBarrera = new Float32Array(N);
  for (let k = 0; k < N; k++) dBarrera[k] = barrera[k] ? 0 : Infinity;
  chaflan(dBarrera, ZW, ZH, ZC);
  return {z, dBarrera};
})();

const celdaZ = (x, y) => Math.min(ZH - 1, Math.max(0, Math.floor(y / ZC))) * ZW + Math.min(ZW - 1, Math.max(0, Math.floor(x / ZC)));
export const biomaCelda = (i, j) => ZONA.z[j * ZW + i];
export const distBarrera = (x, y) => ZONA.dBarrera[celdaZ(x, y)];

function tierDe(k, x, y) {
  const h = HONDO[k];
  if (h) {
    const dx = x - h.x, dy = y - h.y;
    if (dx * dx + dy * dy < h.r * h.r) return h.tier;
  }
  return TIER_BASE[k];
}

// el bioma de un punto: la grilla leída con un desplazamiento de ruido suave (el mismo que usa el pintor del suelo),
// que se apaga cerca de las barreras para que el río y las crestas sigan siendo el borde
export function biomaEn(x, y) {
  if (enElipse(AFUERAS, x, y)) return {k: 'afueras', tier: 0};
  const a = 36 * Math.min(1, distBarrera(x, y) / 48);
  const jx = x + a * (2 * ruido(x, y, 96, 5) - 1) + 6 * (2 * ruido(x, y, 12, 6) - 1);
  const jy = y + a * (2 * ruido(x, y, 96, 7) - 1) + 6 * (2 * ruido(x, y, 12, 8) - 1);
  const k = ZONA_IDS[ZONA.z[celdaZ(jx, jy)]];
  return {k, tier: tierDe(k, x, y)};
}
