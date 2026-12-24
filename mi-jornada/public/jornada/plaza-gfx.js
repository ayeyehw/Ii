// Gráficos de la Plaza: atlas del paquete Pixel Plains, íconos pixel dibujados a mano y letra pixelada.
export const FONT = '"Adoquin", ui-monospace, monospace';
const img = (src) => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
export const G = {atlas: null, A: null, ground: {}, obj: null, objMap: null, itemArt: null};
const SUELO_V = {fragua: 7}; // suelos que cambiaron después (para que no se quede el viejo guardado)
export async function loadArt(maps) {
  const font = new FontFace('Adoquin', 'url(./plaza/adoquin.woff2?v=1)');
  [G.A, G.atlas, G.obj, G.objMap] = await Promise.all([fetch('./plaza/atlas.json?v=2').then((r) => r.json()), img('./plaza/atlas.png?v=3'), img('./plaza/objetos.png?v=15'), fetch('./plaza/objetos.json?v=15').then((r) => r.json()), font.load().then((f) => document.fonts.add(f)).catch(() => {})]);
  await Promise.all(maps.map(async (m) => { G.ground[m] = await img(`./plaza/suelo-${m}.png?v=${SUELO_V[m] || 6}`); }));
}
export const frame = (key) => G.A?.frames[key];
// 'item_<plantilla>': si no está en el atlas, se busca su ícono en la hoja de objetos (centrado en 16x16).
function objFrame(key) {
  if (!key.startsWith('item_') || !G.itemArt || !G.objMap) return null;
  const a = G.itemArt(key.slice(5));
  if (a?.atlas && G.A?.frames[a.atlas]) return {atlas: G.A.frames[a.atlas]};
  const o = a?.icon && G.objMap[a.icon];
  return o ? {obj: o} : null;
}
export function drawFrame(ctx, key, dx, dy, flip = false, scale = 1) {
  let f = G.A?.frames[key];
  if (!f) {
    const o = objFrame(key); if (!o) return;
    if (o.atlas) f = o.atlas;
    else { const [sx, sy, w, h] = o.obj; ctx.drawImage(G.obj, sx, sy, w, h, Math.round(dx + (16 - w) / 2 * scale), Math.round(dy + (16 - h) * scale), w * scale, h * scale); return; }
  }
  const w = f[2] * scale, h = f[3] * scale;
  if (flip) { ctx.save(); ctx.translate(Math.round(dx) + w, Math.round(dy)); ctx.scale(-1, 1); ctx.drawImage(G.atlas, f[0], f[1], f[2], f[3], 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(G.atlas, f[0], f[1], f[2], f[3], Math.round(dx), Math.round(dy), w, h);
}
export const CELL = 24;
// Personaje c, fila (0 quieto, 1 corre, 2 cae, 3 golpe, 4 sentado), columna; pies en (x,y).
export function drawChar(ctx, c, row, col, x, y, flip, scale = 1) {
  const A = G.A; if (!A) return;
  const sx = (c % 6) * A.chars.w + col * CELL, sy = Math.floor(c / 6) * A.chars.h + row * CELL, s = CELL * scale;
  const dx = Math.round(x - s / 2), dy = Math.round(y - s);
  if (flip) { ctx.save(); ctx.translate(dx + s, dy); ctx.scale(-1, 1); ctx.drawImage(G.atlas, sx, sy, CELL, CELL, 0, 0, s, s); ctx.restore(); }
  else ctx.drawImage(G.atlas, sx, sy, CELL, CELL, dx, dy, s, s);
}
// Armaduras de minerales sobre cualquier personaje: se recolorea el cuadro (todos comparten el cuerpo: torso en las
// filas b-6..b-4 y piernas en b-3..b-1, con b el borde de abajo). Pecho: torso de metal, hombreras que asoman 1 px,
// cinturón oscuro con hebilla y un brillo; pies: piernas y botas. Se guarda un lienzo por personaje, cuadro y mineral.
const ARM_COL = {cobre: ['#6b3424', '#b8643a', '#e8995a', '#ffd9a8', '#5fd3b0'], mineral: ['#3a3f58', '#7d83a3', '#c3c7dc', '#ffffff', '#f7c548'],
  plata: ['#4d5470', '#9aa2bf', '#d6dbec', '#ffffff', '#78b4ff'], obsidiana: ['#1c1430', '#3b2a57', '#6a4d8f', '#c48bff', '#ff6a3a'], piedra_lunar: ['#24507a', '#4f9fd8', '#9fe0ff', '#ffffff', '#fff1a8']};
const armCache = new Map();
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export function armCanvas(c, row, col, arm) {
  const key = `${c}|${row}|${col}|${arm.pecho || ''}|${arm.pies || ''}`;
  let cv = armCache.get(key); if (cv) return cv;
  const A = G.A; cv = document.createElement('canvas'); cv.width = cv.height = CELL;
  const g = cv.getContext('2d', {willReadFrequently: true}); g.imageSmoothingEnabled = false;
  g.drawImage(G.atlas, (c % 6) * A.chars.w + col * CELL, Math.floor(c / 6) * A.chars.h + row * CELL, CELL, CELL, 0, 0, CELL, CELL);
  const im = g.getImageData(0, 0, CELL, CELL), d = im.data, at = (x, y) => (y * CELL + x) * 4;
  const op = (x, y) => x >= 0 && y >= 0 && x < CELL && y < CELL && d[at(x, y) + 3] > 0;
  const lum = (x, y) => { const i = at(x, y); return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; };
  const put = (x, y, h) => { if (x < 0 || y < 0 || x >= CELL || y >= CELL) return; const i = at(x, y), [r, gg, b] = rgb(h); d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; };
  let b = 0; for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) if (op(x, y)) b = y + 1;
  const pinta = (R, y0, y1, cin) => {
    for (let y = Math.max(0, y0); y < y1; y++) {
      const dentro = [];
      for (let x = 0; x < CELL; x++) {
        if (!op(x, y) || lum(x, y) < 70) continue;
        const L = lum(x, y); let lvl = L > 200 ? 2 : L > 120 ? 1 : 0;
        if (y === cin) lvl = 0; if (y === b - 1) lvl = Math.max(0, lvl - 1);
        dentro.push(x); put(x, y, R[lvl]);
      }
      if (y === cin && dentro.length) put(dentro[Math.floor(dentro.length / 2)], y, R[4]); // hebilla
      if (y === b - 6 && dentro.length) put(dentro[0], y, R[3]); // brillo del peto
    }
  };
  const borde = '#1d2235';
  if (arm.pecho) {
    const R = ARM_COL[arm.pecho] || ARM_COL.mineral, hombro = [];
    for (const [y, lvl] of [[b - 6, 2], [b - 5, 1]]) { // hombreras: 1 px fuera de la silueta a cada lado
      let xl = -1, xr = -1; for (let x = 0; x < CELL; x++) if (op(x, y)) { if (xl < 0) xl = x; xr = x; }
      if (xl >= 0) hombro.push([xl - 1, y, R[lvl], -1], [xr + 1, y, R[lvl], 1]);
    }
    pinta(R, b - 6, b - 3, b - 4);
    for (const [x, y, col2, s] of hombro) { put(x, y, col2); if (!op(x + s, y)) put(x + s, y, borde); }
    for (const [x, y] of hombro) for (const yy of [y - 1, y + 1]) if (!op(x, yy)) put(x, yy, borde);
  }
  if (arm.pies) pinta(ARM_COL[arm.pies] || ARM_COL.mineral, b - 3, b, -1);
  g.putImageData(im, 0, 0); armCache.set(key, cv);
  return cv;
}
// Como drawChar, con la armadura puesta; la maestra lleva un brillo que recorre el peto.
export function drawCharArm(ctx, c, row, col, x, y, flip, scale, arm, t) {
  if (!arm || !G.A) return drawChar(ctx, c, row, col, x, y, flip, scale);
  const cv = armCanvas(c, row, col, arm), s = CELL * scale, dx = Math.round(x - s / 2), dy = Math.round(y - s);
  if (flip) { ctx.save(); ctx.translate(dx + s, dy); ctx.scale(-1, 1); ctx.drawImage(cv, 0, 0, CELL, CELL, 0, 0, s, s); ctx.restore(); }
  else ctx.drawImage(cv, 0, 0, CELL, CELL, dx, dy, s, s);
  if (arm.nv >= 2 && arm.pecho) { // maestra: un destello que cruza el peto cada poco
    const k = (t % 1800) / 1800; if (k < 0.35) {
      const R = ARM_COL[arm.pecho] || ARM_COL.mineral, px = Math.round(dx + (8 + k / 0.35 * 8) * scale), py = dy + 18 * scale;
      ctx.globalAlpha = 0.85; ctx.fillStyle = R[3]; ctx.fillRect(px, py, scale, scale * 2); ctx.fillRect(px - scale, py + scale, scale, scale); ctx.globalAlpha = 1;
    }
  }
}
// Silueta (personaje bloqueado en la colección).
export function charCanvas(c, {col = 0, locked = false, size = CELL} = {}) {
  const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  drawChar(g, c, 0, col, size / 2, size, false, size / CELL);
  if (locked) { g.globalCompositeOperation = 'source-in'; g.fillStyle = locked === true ? '#3a4068' : locked; g.fillRect(0, 0, size, size); }
  return cv;
}
export function frameCanvas(key, scale = 1) {
  const f = G.A?.frames[key] || (objFrame(key) ? [0, 0, 16, 16] : null), cv = document.createElement('canvas');
  if (!f) return cv;
  cv.width = f[2] * scale; cv.height = f[3] * scale;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; drawFrame(g, key, 0, 0, false, scale);
  return cv;
}

// Íconos pixel (sin emojis). Cada letra es un color; el punto es transparente.
const PAL = {k: '#2a1c28', w: '#fff8e6', W: '#ffffff', r: '#e0464f', R: '#9c2a3a', y: '#f7c548', Y: '#d98a2b', o: '#e07b39', p: '#f28fb5', P: '#c2507e',
  g: '#7cc45a', G: '#3b7d4f', b: '#5fb0e6', B: '#2f6aa8', s: '#f5c79a', S: '#d9956a', d: '#5a4a5a', D: '#3d3040', c: '#9be7e0'};
export const ICONS = {
  corazon: ['.kk...kk.', 'krrk.krrk', 'krwrkrrrk', 'krrrrrrrk', 'kRrrrrrRk', '.kRrrrRk.', '..kRrRk..', '...kRk...', '....k....'],
  corazonVacio: ['.kk...kk.', 'kddk.kddk', 'kdddkdddk', 'kdddddddk', 'kDdddddDk', '.kDdddDk.', '..kDdDk..', '...kDk...', '....k....'],
  saludo: ['...k.k.k..', '..kskskk..', '..ksksksk.', 'k.ksksksk.', 'kskssssskk', '.kssssssk.', '..ksssssk.', '..kssssk..', '...kkkk...'],
  baile: ['...kkkkkk', '...kbbbbk', '...kkkkkk', '...k....k', '...k....k', '.kkk..kkk', 'kbbbkkbbbk', 'kbbbkkbbbk', '.kkk..kkk.'],
  risa: ['..kkkkk..', '.kyyyyyk.', 'kykkykkyk', 'kyyyyyyyk', 'kykkkkkyk', 'kykrrrkyk', 'kYykkkyYk', '.kYyyyYk.', '..kkkkk..'],
  amor: ['.kk...kk.', 'kppk.kppk', 'kpwpkpppk', 'kpppppppk', 'kPpppppPk', '.kPpppPk.', '..kPpPk..', '...kPk...', '....k....'],
  enojo: ['.rr...rr.', 'r.r...r.r', 'rr.....rr', '.........', 'rr.....rr', 'r.r...r.r', '.rr...rr.'],
  sentarse: ['k........', 'ko.......', 'ko.......', 'ko.......', 'kokkkkkkk', 'koooooook', 'kkkkkkkkk', 'k.k...k.k', 'k.k...k.k'],
  menu: ['kkkkkkkkk', 'kwwwwwwwk', 'kkkkkkkkk', '.........', 'kkkkkkkkk', 'kwwwwwwwk', 'kkkkkkkkk', '.........', 'kkkkkkkkk', 'kwwwwwwwk', 'kkkkkkkkk'],
  chat: ['.kkkkkkkk.', 'kwwwwwwwwk', 'kwwwwwwwwk', 'kwkwwkwwkk', 'kwwwwwwwwk', '.kkkwkkkk.', '...kwk....', '...kk.....'],
  gente: ['..kk...kk..', '.kssk.kssk.', '.kssk.kssk.', '..kk...kk..', '.kbbk.kggk.', 'kbbbbkggggk', 'kbbbbkggggk', 'kkkkkkkkkkk'],
  gesto: ['.kkkkkkkk.', 'kwwwwwwwwk', 'kwwkwwkwwk', 'kwwwwwwwwk', 'kwkwwwwkwk', 'kwwkkkkwwk', '.kkkwkkkk.', '...kwk....', '...kk.....'],
  musica: ['....kkkk', '...kkbbk', '...kbkkk', '...kk..k', '...k...k', '.kkk.kkk', 'kbbkkbbk', 'kbbkkbbk', '.kk..kk.'],
  sonido: ['....k....', '...kk..k.', 'kkkwk.k.k', 'kwwwk..kk', 'kwwwk..kk', 'kkkwk.k.k', '...kk..k.', '....k....'],
  silencio: ['....k....', '...kk....', 'kkkwk.r.r', 'kwwwk..r.', 'kwwwk.r.r', 'kkkwk....', '...kk....', '....k....'],
  flecha: ['k....', 'kk...', 'kwk..', 'kwwk.', 'kwk..', 'kk...', 'k....'],
  candado: ['..kkk..', '.k...k.', '.k...k.', 'kkkkkkk', 'kyyyyyk', 'kyykyyk', 'kyykyyk', 'kyyyyyk', 'kkkkkkk'],
  cerrar: ['kk...kk', 'kwk.kwk', '.kwkwk.', '..kwk..', '.kwkwk.', 'kwk.kwk', 'kk...kk'],
  pantalla: ['kkk.kkk', 'kw...wk', 'k.....k', '.......', 'k.....k', 'kw...wk', 'kkk.kkk'],
  corona: ['k...k...k', 'kk.kyk.kk', 'kykyyykyk', 'kyyyryyyk', 'kyyyyyyyk', 'kYYYYYYYk', 'kkkkkkkkk'],
  bombita: ['.....kk', '....k.y', '..kkk..', '.kddDk.', 'kdwdDDk', 'kddDDDk', 'kdDDDDk', '.kDDDk.', '..kkk..'],
  moneda: ['..kkkkk..', '.kyyyyyk.', 'kyWyyyyYk', 'kyyYYyyYk', 'kyyYYyyYk', 'kyyYYyyYk', 'kyyyyyyYk', '.kYYYYYk.', '..kkkkk..'],
  gota: ['...k...', '..kbk..', '..kbk..', '.kbbbk.', 'kbWbbBk', 'kbWbbBk', 'kbbbbBk', '.kbBBk.', '..kkk..'],
  estrellita: ['...k...', '..kyk..', 'kkkyykk', 'kyyyyyk', '.kyyyk.', 'kyk.kyk', 'kk...kk'],
  hoja: ['....kk.', '..kkgk.', '.kgggk.', 'kgggGk.', 'kggGk..', 'kgGk...', '.kk....', 'k......'],
  rodar: ['..kkkk..', '.kwwwwk.', 'kwk..kwk', 'kwk...kk', 'kwk.....', 'kwwk..k.', '.kwwkkwk', '..kkwwk.', '....kk..'],
  cambiar: ['...k.....', '..kwk....', '.kwwwkkkk', 'kwwwwwwwk', '.kwwwkkkk', '..kwk.k..', '....kkwk.', 'kkkkwwwwk', 'kwwwwwwwk', 'kkkkwwwk.', '....kwk..', '.....k...'],
  casita: ['....kkk....', '...krrrk...', '..krrrrrk..', '.krrrrrrrk.', 'kRRRRRRRRRk', '.kwwwwkkkk.', '.kbbwwkSSk.', '.kbbwwkSSk.', '.kwwwwkSyk.', 'kkkkkkkkkkk'],
};
export function drawIcon(ctx, name, x, y, s = 1) {
  const rows = ICONS[name]; if (!rows) return;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    const c = PAL[rows[j][i]]; if (!c) continue;
    ctx.fillStyle = c; ctx.fillRect(Math.round(x + i * s), Math.round(y + j * s), Math.ceil(s), Math.ceil(s));
  }
}
export const iconSize = (name) => [Math.max(...ICONS[name].map((r) => r.length)), ICONS[name].length];
export function iconCanvas(name, s = 3) {
  const [w, h] = iconSize(name), cv = document.createElement('canvas');
  cv.width = w * s; cv.height = h * s; drawIcon(cv.getContext('2d'), name, 0, 0, s); return cv;
}

// La letra está dibujada en una cuadrícula de 11 puntos de alto: en múltiplos de 11 cada punto cae justo en los píxeles
// de la pantalla y el texto sale nítido. Esta función da el tamaño bueno más cercano al que se pide.
export const letra = (px) => (px < 16 ? 1 : Math.max(2, Math.round(px / 11))) * 11;
// Texto pixel con borde oscuro (en coordenadas de pantalla). px = tamaño de un "píxel" del mundo en pantalla.
export function pixelText(ctx, text, x, y, size, {fill = '#fff8e6', stroke = '#2a1c28', align = 'center', px = 1, weight = 600} = {}) {
  text = String(text); size = letra(size);
  ctx.font = `${weight} ${Math.round(size)}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  const o = Math.max(1, Math.round(px));
  if (stroke) { ctx.fillStyle = stroke; for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, -o], [-o, o], [o, o], [0, 2 * o]]) ctx.fillText(text, Math.round(x + dx), Math.round(y + dy)); }
  ctx.fillStyle = fill; ctx.fillText(text, Math.round(x), Math.round(y));
}
// Recuadro pixel (globos de texto y paneles dibujados en el lienzo).
export function pixelBox(ctx, x, y, w, h, px, {fill = '#fff8e6', line = '#2a1c28', shade = '#e8d6b0'} = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const p = Math.max(1, Math.round(px));
  ctx.fillStyle = line;
  ctx.fillRect(x + p, y, w - 2 * p, h); ctx.fillRect(x, y + p, w, h - 2 * p);
  ctx.fillStyle = fill;
  ctx.fillRect(x + p, y + p, w - 2 * p, h - 2 * p);
  if (shade) { ctx.fillStyle = shade; ctx.fillRect(x + p, y + h - 2 * p, w - 2 * p, p); }
}
