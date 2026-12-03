// Plaza · arte en pixel art dibujado en código (sin imágenes externas).
// Estilo: chibi de cabeza grande, colores vivos, contornos oscuros con tinte, sombras suaves.
import {WORLD} from './plaza-core.mjs';

export const AVATAR_SIZE = {w: 24, h: 30};
const OUT = '#2d2236';

// ---------- utilidades de color ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// Sombra con tinte frío y luz con tinte cálido, como el pixel art clásico.
const shade = (h, k) => { const [r, g, b] = hex(h); return k < 0 ? toHex([r * (1 + k) + 10 * -k, g * (1 + k) + 6 * -k, b * (1 + k) + 40 * -k]) : toHex([r + (255 - r) * k + 8 * k, g + (255 - g) * k, b + (255 - b) * k * 0.7]); };
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- personaje ----------
// Mitades izquierdas de 12 columnas; la derecha es el espejo. El cuerpo empieza en y=3.
const BODY = [
  '......oooooo', '....oossssss', '...ossssssss', '..osssssssss', '..osssssssss', '.ossssssssss',
  '.osssseeesss', '.osssseEwsss', '.osssseEEsss', '.osssbbsssss', '..ossssssssm', '..oSssssssss', '...oSSssssss', '....oooooooo',
  '......oLLLLL', '.....otLtttt', '....ottLtttt', '....ottttttt', '....ottTtttt', '....ossTtttt', '....oooTtttt', '......oppppp',
];
const LEGS = ['......opppPo', '......opppPo', '......offfFo', '......oooooo'];
const TOP = ['......oooooo', '....oohhhhhh', '...ohhhhlhhh', '..ohhhhllhhh', '.ohhhhhhhhhh', '.ohhHhhhhHhh', '.ohhh.hh..hh'];
const HAIR = {
  corto: {top: 2, rows: [...TOP, '.ohh........', '.oh.........', '.oh.........', '.oH.........']},
  largo: {top: 2, rows: [...TOP, '.ohh........', '.ohh........', '.ohh........', '.ohh........', '.ohh........', '.ohH........', '.ohH........', '.ohH........', '..oo........']},
  rizado: {top: 1, rows: ['......oo..oo', '....oohhoohh', '...ohhhhhhhh', '..ohhlhhhhlh', '.ohhhllhhhhh', '.ohhhhhhhhhh', 'ohhhhHhhhhHh', 'ohhHhhhHhhhh', 'ohh.hhH.hh.h', 'ohh.........', 'oh..........', 'oh..........', '.o..........']},
  tomate: {top: 2, rows: [...TOP, '.ohh........', '.oh.........', '.oh.........', '.oH.........'], bun: ['..........oo', '.........ohh', '........ohlh', '........ohhh']},
};
const HATS = {
  gorro: {rows: ['..........ow', '.........oww', '......oooooo', '....oogggggg', '...ogggglggg', '..oggggllggg', '.oGGGGGGGGGG', '.oGGGGGGGGGG', '.ooooooooooo'], top: 0, color: '#e2574c'},
  jockey: {rows: ['......oooooo', '....oocccccc', '...occcclccc', '..occccllccc', '.occcccccccc', '.oCCCCCCCCCC', '.ooooooooooo'], top: 2, color: '#3d7be0'},
  cintillo: {rows: ['.oyyyyyyyyyy', '.oYYYYYYYYYY'], top: 6, color: '#f4c542'},
};
const SKIN = '#ffd3b0';

function paintHalf(ctx, rows, top, colors, flip, dx = 0, dy = 0) {
  rows.forEach((row, r) => {
    for (let c = 0; c < 12; c++) {
      const k = row[c];
      if (!k || k === '.') continue;
      const col = colors[k];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(dx + (flip ? 23 - c : c), dy + top + r, 1, 1);
    }
  });
}
function paintBoth(ctx, rows, top, colors, dx, dy) { paintHalf(ctx, rows, top, colors, false, dx, dy); paintHalf(ctx, rows, top, colors, true, dx, dy); }

// Dibuja el personaje con la esquina superior izquierda en (x,y) del lienzo de pixeles.
// opts: {frame:0..3, facing:'left'|'right', emote:null|'wave'|'dance'|'laugh', t: segundos}
export function drawAvatar(ctx, look, x, y, opts = {}) {
  const {frame = 0, emote = null, t = 0} = opts;
  const skin = look.skin || SKIN, hair = look.hair, shirt = look.shirt;
  const pal = {
    o: OUT, s: skin, S: shade(skin, -0.18), b: '#ff9aa8', m: '#b4505a', e: '#3a2a4a', E: '#5a7bd8', w: '#ffffff',
    t: shirt, T: shade(shirt, -0.22), L: shade(shirt, 0.25), p: '#3d4b78', P: shade('#3d4b78', -0.25), f: '#6b4a3a', F: '#4a3028',
    h: hair, H: shade(hair, -0.28), l: shade(hair, 0.32),
  };
  let bob = frame === 1 || frame === 3 ? -1 : 0;
  if (emote === 'dance') bob = Math.round(Math.sin(t * 12) * 1.5) - 1;
  const ox = Math.round(x), oy = Math.round(y) + bob;
  ctx.save();
  if (emote === 'dance' && Math.sin(t * 6) < 0) { ctx.translate(ox * 2 + 24, 0); ctx.scale(-1, 1); }
  // sombra en el suelo
  ctx.fillStyle = 'rgba(30,20,50,.28)';
  ctx.fillRect(ox + 6, Math.round(y) + 30, 12, 1); ctx.fillRect(ox + 4, Math.round(y) + 29, 16, 1);
  // piernas (caminan por separado)
  const lUp = frame === 1 ? -1 : 0, rUp = frame === 3 ? -1 : 0;
  paintHalf(ctx, LEGS, 3 + BODY.length + lUp, pal, false, ox, oy);
  paintHalf(ctx, LEGS, 3 + BODY.length + rUp, pal, true, ox, oy);
  paintBoth(ctx, BODY, 3, pal, ox, oy);
  // ojos cerrados al reír
  if (emote === 'laugh') {
    ctx.fillStyle = pal.s; ctx.fillRect(ox + 6, oy + 9, 3, 3); ctx.fillRect(ox + 15, oy + 9, 3, 3);
    ctx.fillStyle = pal.e; for (const ex of [6, 15]) { ctx.fillRect(ox + ex, oy + 11, 1, 1); ctx.fillRect(ox + ex + 1, oy + 10, 1, 1); ctx.fillRect(ox + ex + 2, oy + 11, 1, 1); }
    ctx.fillStyle = pal.m; ctx.fillRect(ox + 10, oy + 13, 4, 2); ctx.fillStyle = '#ff8090'; ctx.fillRect(ox + 11, oy + 14, 2, 1);
  }
  const style = HAIR[look.hairStyle] || HAIR.corto;
  if (style.bun) paintBoth(ctx, style.bun, 0, pal, ox, oy);
  paintBoth(ctx, style.rows, style.top, pal, ox, oy);
  const hat = HATS[look.hat];
  if (hat) {
    const c = hat.color, hp = {...pal, g: c, G: shade(c, -0.25), c, C: shade(c, -0.25), y: c, Y: shade(c, -0.25), l: shade(c, 0.3), w: '#ffffff'};
    paintBoth(ctx, hat.rows, hat.top, hp, ox, oy);
  }
  // saludo: mano arriba, se mueve
  if (emote === 'wave') {
    const wx = ox + 21 + (Math.sin(t * 10) > 0 ? 1 : 0), wy = oy + 14;
    ctx.fillStyle = OUT; ctx.fillRect(wx - 1, wy - 1, 4, 5);
    ctx.fillStyle = pal.t; ctx.fillRect(wx, wy + 2, 2, 2);
    ctx.fillStyle = pal.s; ctx.fillRect(wx, wy, 2, 2);
  }
  ctx.restore();
}

// ---------- plaza ----------
const P = {
  grass: '#6cc24a', grassL: '#86d65a', grassD: '#4fa23c', grassDD: '#3d8a33',
  stone: '#efdcbc', stoneL: '#fbeedb', stoneD: '#d8bf98', stoneLine: '#b89c78',
  wall: '#fff1dc', wallD: '#ecd5b6', roofR: '#e2574c', roofRD: '#b33f3a', roofB: '#4d8fe0', roofBD: '#356bb5', roofG: '#59b36b', roofGD: '#3f8a50',
  win: '#8fd3ff', winL: '#d9f2ff', door: '#a0623c', doorD: '#7a4528',
  trunk: '#8a5a3c', trunkD: '#63402b', leaf: '#3faa55', leafL: '#6cd06a', leafD: '#2b8a47',
  water: '#5cc8f0', waterL: '#c4f1ff', waterD: '#3a9ed0', rock: '#b9b2c9', rockD: '#8c84a3', rockL: '#dcd7e6',
  wood: '#c98a52', woodD: '#9a6338', flowerR: '#ff6b8a', flowerY: '#ffd84a', flowerW: '#ffffff', flowerP: '#b78cff', sky: '#9fe0ff',
};
const R = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
function ellipse(ctx, cx, cy, rx, ry, fill, outline) {
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    if (outline) R(ctx, outline, cx - w - 1, cy + y, 2 * w + 3, 1);
  }
  if (outline) { R(ctx, outline, cx - Math.round(rx * 0.6), cy - ry - 1, Math.round(rx * 1.2) + 1, 1); R(ctx, outline, cx - Math.round(rx * 0.6), cy + ry + 1, Math.round(rx * 1.2) + 1, 1); }
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    R(ctx, typeof fill === 'function' ? fill(y) : fill, cx - w, cy + y, 2 * w + 1, 1);
  }
}
const FONT = {A: ['.#.', '#.#', '###', '#.#', '#.#'], C: ['###', '#..', '#..', '#..', '###'], E: ['###', '#..', '##.', '#..', '###'], I: ['###', '.#.', '.#.', '.#.', '###'], L: ['#..', '#..', '#..', '#..', '###'], O: ['###', '#.#', '#.#', '#.#', '###'], P: ['###', '#.#', '###', '#..', '#..'], S: ['###', '#..', '###', '..#', '###'], Z: ['###', '..#', '.#.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'], ' ': ['...', '...', '...', '...', '...']};
function text(ctx, s, x, y, c) { [...s].forEach((ch, i) => (FONT[ch] || FONT[' ']).forEach((row, r) => [...row].forEach((v, k) => v === '#' && R(ctx, c, x + i * 4 + k, y + r)))); }

function house(ctx, x, y, w, roof, roofD, seed) {
  const r = rng(seed), h = 58;
  // pared
  R(ctx, OUT, x - 1, y + 21, w + 2, h - 20); R(ctx, P.wall, x, y + 22, w, h - 22); R(ctx, P.wallD, x, y + h - 6, w, 6);
  for (let i = 0; i < w; i += 6) R(ctx, P.wallD, x + i, y + 30 + ((i / 6) % 2) * 9, 3, 1);
  // techo de tejas
  for (let i = 0; i < 24; i++) { const inset = Math.round((24 - i) * 0.45); R(ctx, OUT, x - 5 + inset - 1, y + i, w + 10 - inset * 2 + 2, 1); }
  for (let i = 0; i < 23; i++) {
    const inset = Math.round((24 - i) * 0.45), ww = w + 10 - inset * 2;
    R(ctx, i % 4 === 3 ? roofD : roof, x - 5 + inset, y + i, ww, 1);
    if (i % 4 !== 3) for (let k = (i >> 2) % 2 ? 2 : 5; k < ww; k += 7) R(ctx, roofD, x - 5 + inset + k, y + i, 1, 1);
  }
  R(ctx, shade(roof, 0.35), x - 4 + 11, y + 1, w - 14, 1);
  // ventanas
  const wins = Math.max(1, Math.floor((w - 20) / 22));
  for (let k = 0; k < wins; k++) {
    const wx = x + 8 + k * 22 + (k >= wins / 2 ? 14 : 0);
    if (wx + 14 > x + w - 4) continue;
    R(ctx, OUT, wx - 1, y + 29, 14, 13); R(ctx, P.win, wx, y + 30, 12, 11); R(ctx, P.winL, wx + 1, y + 31, 4, 3); R(ctx, OUT, wx + 5, y + 30, 1, 11); R(ctx, OUT, wx, y + 35, 12, 1);
    R(ctx, P.wood, wx - 2, y + 41, 16, 2); R(ctx, r() < 0.5 ? P.flowerR : P.flowerY, wx, y + 40, 2, 1); R(ctx, P.leaf, wx + 3, y + 40, 2, 1); R(ctx, P.flowerP, wx + 8, y + 40, 2, 1);
  }
  // puerta
  const dx = x + Math.floor(w / 2) - 6;
  R(ctx, OUT, dx - 1, y + h - 21, 14, 21); R(ctx, P.door, dx, y + h - 20, 12, 20); R(ctx, P.doorD, dx + 6, y + h - 20, 1, 20); R(ctx, P.flowerY, dx + 9, y + h - 11, 1, 1);
  R(ctx, shade(P.door, 0.25), dx + 1, y + h - 19, 4, 1);
}
function tree(ctx, cx, by, s = 1) {
  R(ctx, 'rgba(40,60,40,.25)', cx - 16 * s, by - 2, 32 * s, 4);
  R(ctx, OUT, cx - 4, by - 26, 9, 26); R(ctx, P.trunk, cx - 3, by - 26, 7, 25); R(ctx, P.trunkD, cx + 1, by - 26, 3, 25);
  const blobs = [[0, -40, 18, 14], [-13, -32, 12, 10], [13, -32, 12, 10], [-7, -50, 11, 9], [8, -49, 11, 9]];
  for (const [dx, dy, rx, ry] of blobs) ellipse(ctx, cx + dx * s, by + dy * s, rx * s, ry * s, null, OUT);
  for (const [dx, dy, rx, ry] of blobs) ellipse(ctx, cx + dx * s, by + dy * s, rx * s, ry * s, (y) => (y > ry * 0.35 ? P.leafD : y < -ry * 0.45 ? P.leafL : P.leaf));
  const r = rng(cx * 7 + by);
  for (let i = 0; i < 26; i++) R(ctx, r() < 0.5 ? P.leafL : P.leafD, cx - 20 * s + Math.floor(r() * 40 * s), by - 58 * s + Math.floor(r() * 34 * s), 2, 1);
  for (let i = 0; i < 4; i++) R(ctx, P.flowerR, cx - 14 + Math.floor(r() * 28), by - 52 + Math.floor(r() * 24), 2, 2);
}
function lamp(ctx, x, y) {
  R(ctx, OUT, x - 2, y - 44, 5, 44); R(ctx, '#3c3a52', x - 1, y - 44, 3, 44); R(ctx, OUT, x - 4, y - 3, 9, 3);
  R(ctx, OUT, x - 5, y - 54, 11, 11); R(ctx, '#3c3a52', x - 4, y - 53, 9, 2); R(ctx, '#fff3b0', x - 3, y - 51, 7, 6); R(ctx, '#ffffff', x - 2, y - 50, 2, 2); R(ctx, '#3c3a52', x - 4, y - 45, 9, 1);
}
function bench(ctx, x, y) {
  R(ctx, OUT, x - 1, y - 1, 34, 6); R(ctx, P.wood, x, y, 32, 4); R(ctx, shade(P.wood, 0.25), x, y, 32, 1);
  R(ctx, OUT, x - 1, y + 5, 34, 5); R(ctx, P.woodD, x, y + 6, 32, 3);
  R(ctx, OUT, x + 2, y + 9, 3, 6); R(ctx, OUT, x + 27, y + 9, 3, 6);
}
function cart(ctx, x, y) {
  // carrito de sopaipillas con toldo a rayas
  R(ctx, 'rgba(40,40,60,.22)', x - 2, y + 44, 70, 5);
  R(ctx, OUT, x - 1, y + 18, 66, 28); R(ctx, P.wood, x, y + 19, 64, 20); R(ctx, P.woodD, x, y + 34, 64, 5); R(ctx, shade(P.wood, 0.3), x, y + 19, 64, 2);
  R(ctx, P.wall, x + 4, y + 23, 56, 9); R(ctx, OUT, x + 3, y + 22, 58, 1); text(ctx, 'SOPAIPILLAS', x + 10, y + 25, P.roofRD);
  for (const wx of [x + 8, x + 50]) { R(ctx, OUT, wx - 5, y + 39, 11, 11); R(ctx, '#4a4a5e', wx - 4, y + 40, 9, 9); R(ctx, '#9a9ab0', wx - 1, y + 43, 3, 3); }
  R(ctx, OUT, x + 2, y - 6, 2, 25); R(ctx, OUT, x + 60, y - 6, 2, 25);
  for (let i = 0; i < 12; i++) { R(ctx, OUT, x - 6 + i, y - 18 + i, 76 - i * 2 + 2, 1); }
  for (let i = 0; i < 11; i++) for (let k = 0; k < 76 - i * 2; k++) R(ctx, Math.floor((k + i) / 7) % 2 ? P.roofR : P.wall, x - 5 + i + k, y - 17 + i, 1, 1);
  for (let k = 0; k < 76; k += 7) { R(ctx, OUT, x - 6 + k, y - 6, 8, 4); R(ctx, (k / 7) % 2 ? P.roofR : P.wall, x - 5 + k, y - 6, 6, 3); }
  // sopaipillas en la vitrina
  for (let i = 0; i < 4; i++) { R(ctx, OUT, x + 12 + i * 11, y + 13, 9, 6); R(ctx, '#f3b45a', x + 13 + i * 11, y + 14, 7, 4); R(ctx, '#ffd98a', x + 14 + i * 11, y + 14, 3, 1); }
}
function fountain(ctx, cx, cy) {
  ellipse(ctx, cx, cy + 4, 58, 20, 'rgba(40,40,70,.18)');
  ellipse(ctx, cx, cy, 56, 18, (y) => (y < -10 ? P.rockL : y > 10 ? P.rockD : P.rock), OUT);
  ellipse(ctx, cx, cy - 2, 48, 13, (y) => (y < -8 ? P.waterD : P.water), OUT);
  R(ctx, OUT, cx - 7, cy - 30, 15, 28); R(ctx, P.rock, cx - 6, cy - 30, 13, 27); R(ctx, P.rockD, cx + 2, cy - 30, 5, 27); R(ctx, P.rockL, cx - 6, cy - 30, 2, 27);
  ellipse(ctx, cx, cy - 31, 16, 5, (y) => (y < 0 ? P.rockL : P.rock), OUT);
  ellipse(ctx, cx, cy - 32, 12, 3, P.water);
}
function flowers(ctx, x, y, w, h, seed) {
  const r = rng(seed);
  R(ctx, OUT, x - 1, y - 1, w + 2, h + 2); R(ctx, P.grassDD, x, y, w, h);
  for (let i = 0; i < (w * h) / 9; i++) {
    const fx = x + 1 + Math.floor(r() * (w - 3)), fy = y + 1 + Math.floor(r() * (h - 3)), c = [P.flowerR, P.flowerY, P.flowerW, P.flowerP][Math.floor(r() * 4)];
    R(ctx, P.leafL, fx, fy + 1, 2, 1); R(ctx, c, fx, fy, 2, 1); R(ctx, shade(c, -0.2), fx + 1, fy + 1, 1, 1);
  }
}

function buildBackground(christmas) {
  const cv = (typeof OffscreenCanvas !== 'undefined') ? new OffscreenCanvas(WORLD.w, WORLD.h) : Object.assign(document.createElement('canvas'), {width: WORLD.w, height: WORLD.h});
  const ctx = cv.getContext('2d'), r = rng(42);
  // cielo y cerros
  R(ctx, P.sky, 0, 0, WORLD.w, 70); R(ctx, '#c4ecff', 0, 50, WORLD.w, 20);
  for (let x = 0; x < WORLD.w; x++) { const h = 22 + Math.round(Math.sin(x / 47) * 8 + Math.sin(x / 19) * 3); R(ctx, '#7fcf9a', x, 70 - h, 1, h); R(ctx, '#9be0b0', x, 70 - h, 1, 1); }
  for (const [cx, cy] of [[90, 18], [380, 12], [560, 26]]) { ellipse(ctx, cx, cy, 16, 5, '#ffffff'); ellipse(ctx, cx + 12, cy - 3, 10, 5, '#ffffff'); ellipse(ctx, cx + 2, cy + 2, 18, 3, '#e8f6ff'); }
  // pasto con textura
  R(ctx, P.grass, 0, 60, WORLD.w, WORLD.h - 60);
  for (let i = 0; i < 2600; i++) { const x = Math.floor(r() * WORLD.w), y = 60 + Math.floor(r() * (WORLD.h - 60)); R(ctx, r() < 0.55 ? P.grassD : P.grassL, x, y, r() < 0.3 ? 2 : 1, 1); }
  for (let i = 0; i < 160; i++) { const x = Math.floor(r() * WORLD.w), y = 64 + Math.floor(r() * (WORLD.h - 64)); R(ctx, P.grassDD, x, y, 1, 2); R(ctx, P.grassDD, x + 2, y + 1, 1, 1); R(ctx, P.grassL, x + 1, y - 1, 1, 2); }
  // casas al fondo
  house(ctx, 18, 52, 104, P.roofR, P.roofRD, 1); house(ctx, 150, 46, 86, P.roofB, P.roofBD, 2);
  house(ctx, 404, 46, 86, P.roofG, P.roofGD, 3); house(ctx, 518, 52, 104, P.roofB, P.roofBD, 4);
  // plaza de adoquines
  const top = 132, left = 30, right = 610, bottom = 352;
  R(ctx, OUT, left - 2, top - 2, right - left + 4, bottom - top + 4); R(ctx, P.stoneD, left - 1, top - 1, right - left + 2, bottom - top + 2);
  for (let y = top; y < bottom; y += 9) {
    const off = ((y - top) / 9) % 2 ? 0 : 7;
    for (let x = left - off; x < right; x += 14) {
      const x0 = Math.max(left, x), x1 = Math.min(right, x + 13), v = r();
      if (x1 <= x0) continue;
      R(ctx, v < 0.15 ? P.stoneD : v > 0.85 ? P.stoneL : P.stone, x0, y, x1 - x0, 8);
      R(ctx, P.stoneL, x0, y, x1 - x0, 1); R(ctx, P.stoneLine, x0, y + 8, x1 - x0, 1);
    }
  }
  // borde de pasto suave sobre la plaza
  for (let x = left; x < right; x += 3) { if (r() < 0.6) R(ctx, P.grassD, x, top - 1, 2, 2); if (r() < 0.6) R(ctx, P.grassD, x, bottom - 1, 2, 2); }
  // senderos hacia las casas
  for (const px of [62, 186, 440, 562]) { R(ctx, OUT, px - 9, 108, 20, top - 108); R(ctx, P.stone, px - 8, 108, 18, top - 108); for (let y = 110; y < top; y += 6) R(ctx, P.stoneLine, px - 8, y, 18, 1); }
  // jardín central detrás de la pileta, flores y árboles
  flowers(ctx, 250, 112, 140, 16, 7);
  flowers(ctx, 4, 300, 22, 50, 8); flowers(ctx, 614, 300, 22, 50, 9);
  tree(ctx, 278, 112, 0.8); tree(ctx, 362, 112, 0.8);
  fountain(ctx, 320, 178);
  tree(ctx, 16, 150); tree(ctx, 624, 150); tree(ctx, 16, 260, 1.05); tree(ctx, 624, 262, 1.05);
  cart(ctx, 486, 160); bench(ctx, 92, 168); bench(ctx, 150, 168);
  lamp(ctx, 236, 178); lamp(ctx, 404, 178); lamp(ctx, 76, 330); lamp(ctx, 564, 330);
  if (christmas) {
    // nieve en los techos y guirnalda
    void r; // la nieve en techos se agrega cuando se apruebe el estilo
  }
  return cv;
}

const bgCache = new Map();
export function drawPlaza(ctx, t, {christmas = false} = {}) {
  if (!bgCache.has(christmas)) bgCache.set(christmas, buildBackground(christmas));
  ctx.drawImage(bgCache.get(christmas), 0, 0);
  // agua animada de la pileta
  const k = Math.floor(t * 6);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + t * 0.8, x = 320 + Math.round(Math.cos(a) * 34), y = 176 + Math.round(Math.sin(a) * 8);
    R(ctx, P.waterL, x, y, 2, 1);
  }
  for (let i = 0; i < 6; i++) {
    const ph = (t * 1.6 + i / 6) % 1, dir = i % 2 ? 1 : -1, x = 320 + Math.round(dir * ph * (10 + i * 2)), y = 146 - Math.round(Math.sin(ph * Math.PI) * 14);
    R(ctx, ph < 0.8 ? P.waterL : P.water, x, y, 1 + (i % 2), 2);
  }
  // pétalos que vuelan
  const r = rng(9);
  for (let i = 0; i < 10; i++) {
    const sx = r() * WORLD.w, sp = 8 + r() * 10, x = (sx + t * sp) % WORLD.w, y = 60 + ((r() * 260 + t * (5 + r() * 6)) % 290);
    R(ctx, [P.flowerR, P.flowerW, P.flowerY][i % 3], Math.round(x), Math.round(y + Math.sin(t * 2 + i) * 3), 2, 1);
  }
  if (christmas) {
    const rr = rng(5);
    for (let i = 0; i < 60; i++) { const x = (rr() * WORLD.w + Math.sin(t + i) * 6) % WORLD.w, y = (rr() * WORLD.h + t * (14 + rr() * 16)) % WORLD.h; R(ctx, '#ffffff', Math.round(x), Math.round(y), rr() < 0.3 ? 2 : 1, rr() < 0.3 ? 2 : 1); }
    // luces de colores entre los faroles
    const cols = ['#ff4d5e', '#ffd84a', '#5cd67a', '#5aa8ff'];
    for (let i = 0; i < 28; i++) { const x = 236 + i * 6, y = 128 + Math.round(Math.sin((i / 27) * Math.PI) * 12); R(ctx, OUT, x, y - 1, 1, 1); R(ctx, (Math.floor(t * 2) + i) % 4 === 0 ? '#ffffff' : cols[i % 4], x, y, 2, 2); }
  }
  void k;
}
