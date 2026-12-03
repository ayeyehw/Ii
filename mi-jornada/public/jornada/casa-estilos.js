// Paredes y suelos de las casas: patrones de pixel con la paleta de la plaza (sin imágenes).
// Una pared da el color de cada píxel por (u, v): u = píxeles a lo largo de la pared, v = altura desde el piso.
// Un suelo da el color por casilla (i, j) y "texel" (x, y) de 0 a 7 dentro de la casilla.
// pintarCuarto dibuja el cuarto entero (paredes, zócalo, puerta, ventana y suelo) en un contexto 2D.

const hash = (...n) => { let h = 2166136261; for (const v of n) { h ^= v & 0xffff; h = Math.imul(h, 16777619); h ^= v >>> 16; h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

// Patita de gato (5×4) y hojita (5×5): motivos de los papeles.
const PATA = ['.#.#.', '#...#', '.###.', '.###.'];
const HOJA = ['..g..', '.gGg.', '.gGg.', '..G..', '..G..'];
const en = (m, x, y) => (y >= 0 && y < m.length && x >= 0 && x < m[0].length ? m[y][x] : '.');

export const PAREDES = {
  lisa: {color: (u, v) => (v === 34 ? '#e8cfa6' : '#d4b49a')},                         // la de siempre
  gato: {color(u, v) {                                                                   // rayas atigradas con patitas
    const k = u % 10, franja = Math.floor(u / 10);
    if (k === 6) return '#eb963d';
    if (k > 6) return '#ffbe80';
    const p = en(PATA, k - 1, (v + (franja % 2) * 7) % 14 - 5);
    return p === '#' ? '#eb963d' : '#ffce91';
  }},
  hojas: {color(u, v) {                                                                  // hojitas verdes sobre menta
    const fila = Math.floor(v / 9), x = (u + (fila % 2) * 4) % 8, y = v % 9;
    const p = en(HOJA, x - 1, y - 2);
    return p === 'g' ? '#63ab3f' : p === 'G' ? '#3b7d4f' : '#c8f3df';
  }},
  cuadros: {color(u, v) {                                                                // cuadritos rosados de mantel
    const a = u % 6 < 3, b = v % 6 < 3;
    return a && b ? '#db7f8d' : a || b ? '#fea7a7' : '#ffffff';
  }},
  tablas: {color(u, v) {                                                                 // tablas de madera verticales
    const t = Math.floor(u / 7), k = u % 7;
    if (k === 0) return '#8a4b38';
    if (v === 6 + Math.floor(hash(t, 1) * 22)) return '#8a4b38';                         // unión de dos tablas
    if (k === 1) return '#e8b07a';
    if (k === 3 + Math.floor(hash(t, 2) * 3) && v === 9 + Math.floor(hash(t, 3) * 18)) return '#a87724';   // nudo
    return '#c27c4a';
  }},
};

export const SUELOS = {
  madera: {color(i, j, x, y) {                                                           // tablas del piso (el de siempre)
    const fila = j * 2 + (y >> 2), pos = i * 8 + x + fila * 5;
    if (y % 4 === 0 || pos % 16 === 0) return '#70404b';
    return ['#8f4d57', '#86495a', '#8a4b56'][Math.floor(hash(fila, Math.floor(pos / 16)) * 3)];
  }},
  baldosa: {color: (i, j, x, y) => (x === 0 || y === 0 ? '#c49a6c' : x === 1 && y === 1 ? '#ffffff' : '#f3f2c0')},
  pasto: {color(i, j, x, y) {
    const r = hash(i, j, x, y);
    return r > 0.993 ? '#ffee83' : r > 0.986 ? '#f8bcff' : r < 0.16 ? '#84b841' : r < 0.28 ? '#3f943e' : '#63ab3f';
  }},
  paja: {color(i, j, x, y) {
    const k = (x + Math.floor(hash(i, j, y) * 8)) % 7;
    return k === 0 ? '#c38f2d' : k === 3 ? '#f0b541' : '#dfa836';
  }},
  ajedrez: {color: (i, j) => ((i + j) % 2 ? '#454a6a' : '#d1d3e1')},
};

export const DEFECTO = {pared: 'lisa', piso: 'madera'};

const RGB = new Map();
const rgb = (hex) => { let c = RGB.get(hex); if (!c) RGB.set(hex, (c = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)))); return c; };
const MARCO = '#8f4d57', PUERTA = '#2a1c28', ZOCALO = '#70404b', TOPE = '#3d2936', VIDRIO = '#70c6bc', BRILLO = '#aeefd1';

// Pinta el cuarto en ctx. g = {w, h, door: [0, j], ox, oy, TW, TH, WALL}; estilo = {pared, piso} (claves de PAREDES y SUELOS, o null).
export function pintarCuarto(ctx, g, estilo = {}) {
  const {w, h, door, ox, oy, TW, TH, WALL} = g;
  const pared = PAREDES[estilo.pared] || PAREDES[DEFECTO.pared], piso = SUELOS[estilo.piso] || SUELOS[DEFECTO.piso];
  const x0 = Math.floor(ox - h * TW) - 1, y0 = Math.floor(oy - WALL - 3), W = (w + h) * TW + 2, H = (w + h) * TH + WALL + 4;
  const img = ctx.getImageData(x0, y0, W, H), d = img.data;
  const put = (k, hex, sombra) => { const [r, gg, b] = rgb(hex), f = sombra ? 0.88 : 1; d[k] = r * f; d[k + 1] = gg * f; d[k + 2] = b * f; d[k + 3] = 255; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4, xc = x0 + x + 0.5, yc = y0 + y + 0.5;
    const a = (xc - ox) / TW, b = (yc - oy) / TH, i = (a + b) / 2, j = (b - a) / 2;
    if (i >= 0 && i < w && j >= 0 && j < h) {                                           // suelo
      const ii = Math.floor(i), jj = Math.floor(j);
      put(k, piso.color(ii, jj, Math.min(7, Math.floor((i - ii) * 8)), Math.min(7, Math.floor((j - jj) * 8))));
      continue;
    }
    const izq = xc < ox, t = izq ? (ox - xc) / TW : (xc - ox) / TW;                      // t: casillas a lo largo de la pared
    if (t > (izq ? h : w)) continue;
    const v = Math.floor(oy + t * TH - yc);                                              // altura sobre el piso
    if (v < 0 || v >= WALL + 2) continue;
    const u = x0 + x - Math.floor(ox - h * TW);
    let c;
    if (v >= WALL) c = TOPE;
    else if (izq && t >= door[1] && t <= door[1] + 1 && v < 27) c = t < door[1] + 0.13 || t > door[1] + 0.87 || v >= 25 ? MARCO : PUERTA;
    else if (!izq && t >= w / 2 - 1 && t <= w / 2 + 1 && v >= 13 && v < 29) {
      const m = t < w / 2 - 0.85 || t > w / 2 + 0.85 || v < 15 || v >= 27 || Math.abs(t - w / 2) < 0.07;
      c = m ? MARCO : t < w / 2 - 0.45 ? BRILLO : VIDRIO;
    } else c = v < 5 ? ZOCALO : pared.color(u, v);
    put(k, c, !izq);
  }
  ctx.putImageData(img, x0, y0);
}

// Muestra de 16×16 para la mochila y la tienda: tipo 'pared' o 'piso'.
export function muestra(tipo, clave) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 16;
  const g = cv.getContext('2d'), img = g.createImageData(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const hex = tipo === 'pared' ? PAREDES[clave].color(x, 23 - y) : SUELOS[clave].color(x >> 3, y >> 3, x & 7, y & 7);
    const [r, gg, b] = rgb(hex), k = (y * 16 + x) * 4; img.data[k] = r; img.data[k + 1] = gg; img.data[k + 2] = b; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0); return cv;
}
