// Pinta public/jornada/plaza/suelo-tierras.png: el suelo de las Tierras Calladas.
// Mismo método que scripts/plaza-suelo.mjs (azulejo de pasto de los suelos publicados, caminos con borde y adornos del atlas),
// pero cada zona tiñe su pasto y sus caminos: bruma azulada, ceniza rojiza, ruinas grises y cementerio verdoso.
// Uso: node scripts/tierras-suelo.mjs
import {join} from 'node:path';
import sharp from 'sharp';
const REPO = join(import.meta.dirname, '..'), LIB = process.env.LIB || join(REPO, 'lib'), J = process.env.PUB || join(REPO, 'public/jornada'), P = join(J, 'plaza');
const {MAPS, SPRITES} = await import(join(LIB, 'plaza-maps.mjs'));
const {zonaDe, ZONAS, lejania, R_HONDO, RUINAS, BRUMA, enPoza} = await import(join(LIB, 'plaza-tierras.mjs'));
const M = MAPS.tierras, W = M.w, H = M.h;
async function load(file) { const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true}); return {w: info.width, h: info.height, d: data}; }
async function tile(file) {
  const im = await load(file), cnt = new Map();
  for (let ty = 0; ty < 320; ty += 16) for (let tx = 0; tx < 480; tx += 16) { const b = []; for (let y = 0; y < 16; y++) b.push(im.d.subarray(((ty + y) * im.w + tx) * 4, ((ty + y) * im.w + tx + 16) * 4).toString('hex')); const k = b.join(''); cnt.set(k, (cnt.get(k) || 0) + 1); }
  return Buffer.from([...cnt].sort((a, b) => b[1] - a[1])[0][0], 'hex');
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
// cómo tiñe cada pasto (se aplica al azulejo y a los adornos)
const TINTE = {
  claro: null, oscuro: null,
  prado: (r, g, b) => [r * 1.04 + 14, g * 1.0 + 6, b * 0.8],
  bruma: (r, g, b) => { const m = (r + g + b) / 3; return [m * 0.4 + r * 0.2 + 10, m * 0.4 + g * 0.3 + 12, m * 0.4 + b * 0.24 + 10]; }, // ciénaga: musgo verde turbio, apagado
  ceniza: (r, g, b) => { const m = (r + g + b) / 3; return [m * 0.5 + r * 0.4 + 44, m * 0.5 + g * 0.2 + 6, m * 0.4 + b * 0.2]; },
  ruinas: (r, g, b) => [r * 0.32 + 30, g * 0.55 + 22, b * 0.5 + 48], // musgo verde esmeralda: el agua turquesa y la piedra clara resaltan encima
  tumba: (r, g, b) => [r * 0.55 + 12, g * 0.78 + 8, b * 0.82 + 26],
};
const BASE = {claro: await tile(join(P, 'suelo-plaza.png')), oscuro: await tile(join(P, 'suelo-bosque.png'))};
const DE = {claro: 'claro', prado: 'claro', bruma: 'oscuro', ceniza: 'oscuro', ruinas: 'claro', tumba: 'oscuro'};
const tintar = (buf, f) => { if (!f) return buf; const o = Buffer.from(buf); for (let i = 0; i < o.length; i += 4) { const [r, g, b] = f(o[i], o[i + 1], o[i + 2]); o[i] = cl(r); o[i + 1] = cl(g); o[i + 2] = cl(b); } return o; };
const AZ = Object.fromEntries(Object.keys(DE).map((k) => [k, tintar(BASE[DE[k]], TINTE[k])]));
const RIM = {claro: '#a4c443', prado: '#c2c64a', bruma: '#3b5232', ceniza: '#7a3a2a', ruinas: '#4f7a4a', tumba: '#4f7f78'};
const CAMINO = {claro: ['#f0b541', '#2a594f', '#bd6a62'], prado: ['#f0b541', '#2a594f', '#bd6a62'], bruma: ['#6e7048', '#1c2618', '#4c5034'], ceniza: ['#6a4a42', '#1e1414', '#3e2a26'], ruinas: ['#c2c0a4', '#26352a', '#86866a'], tumba: ['#8f9c96', '#1f2a2a', '#5f6e6a']};
const img = {w: W, h: H, d: Buffer.alloc(W * H * 4)};
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r = rng(77);
// pasto de cada azulejo según su zona (con el borde mordido, para que no se vea una regla)
const zonaPasto = new Array((W / 16) * (H / 16));
for (let ty = 0; ty < H; ty += 16) for (let tx = 0; tx < W; tx += 16) {
  const z = zonaDe(tx + 8 + (r() - 0.5) * 30, ty + 8 + (r() - 0.5) * 30), k = ZONAS[z.k].pasto;
  zonaPasto[(ty / 16) * (W / 16) + tx / 16] = k;
  const az = AZ[k];
  for (let y = 0; y < 16; y++) az.copy(img.d, ((ty + y) * W + tx) * 4, y * 64, y * 64 + 64);
}
const set = (px, py, c) => { const o = (py * W + px) * 4; img.d[o] = c[0]; img.d[o + 1] = c[1]; img.d[o + 2] = c[2]; img.d[o + 3] = 255; };
// Tierra Quemada: empedrado viejo (piedras sueltas, como el piso del calabozo del infierno) con grietas de lava
// que se abren más hacia el fondo de la zona. Se pinta encima del pasto teñido, solo en sus azulejos.
{
  const C = 11, h2 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const pto = (i, j) => [(i + 0.15 + 0.7 * h2(i, j)) * C, (j + 0.15 + 0.7 * h2(j + 999, i - 77)) * C];
  // ruido suave para saber dónde hay lava (mismo valor siempre)
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, s = (t) => t * t * (3 - 2 * t), a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy); };
  const lavaN = (x, y) => 0.6 * vn(x / 90, y / 90) + 0.4 * vn(x / 37 + 50, y / 37 - 20);
  const PIE = ['#3c262d', '#40282f', '#38232b'].map(hex), LUZ = hex('#4a2d32'), BRILLO = hex('#523439'), SOMBRA = hex('#2c1a25'), JUNTA = hex('#1a0d1a'), HONDA = hex('#130610');
  const LAVA = ['#ffd25a', '#ff8a2a', '#d3330e', '#95291c', '#6b1e16'].map(hex);
  for (let ty = 0; ty < H; ty += 16) for (let tx = 0; tx < W; tx += 16) {
    if (zonaPasto[(ty / 16) * (W / 16) + tx / 16] !== 'ceniza') continue;
    for (let py = ty; py < ty + 16; py++) for (let px = tx; px < tx + 16; px++) {
      const ci = Math.floor(px / C), cj = Math.floor(py / C); let d1 = 1e9, d2 = 1e9, n1 = null;
      for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const [x, y] = pto(i, j), d = Math.hypot(px + 0.5 - x, (py + 0.5 - y) * 1.25); if (d < d1) { d2 = d1; d1 = d; n1 = [i, j, x, y]; } else if (d < d2) d2 = d; }
      const borde = d2 - d1, hondo = Math.max(0, Math.min(1, (lejania(px, py) - R_HONDO * 0.75) / 260)), lv = lavaN(px, py) - (0.69 - 0.16 * hondo);
      let c;
      if (borde < 1.3) { // junta entre piedras: lava si toca, si no, sombra
        if (lv > 0) c = borde < 0.55 && lv > 0.05 ? LAVA[0] : lv > 0.03 ? LAVA[1] : LAVA[2];
        else c = h2(px, py) < 0.15 ? HONDA : JUNTA;
      } else {
        const dy = py + 0.5 - n1[3], k = h2(n1[0], n1[1]);
        if (lv > 0 && borde < 2.6) c = LAVA[lv > 0.04 ? 3 : 4]; // la piedra se pone roja al lado de la lava
        else if (k < 0.05 && lv < -0.1) c = JUNTA; // piedra que falta
        else c = dy < -C * 0.26 ? (borde > 3.5 && h2(px + 7, py) < 0.4 ? BRILLO : LUZ) : dy > C * 0.3 ? SOMBRA : PIE[Math.floor(k * 3)];
        if (lv > 0.02 && h2(px * 3, py) < 0.012) c = LAVA[1]; // chispa suelta
      }
      set(px, py, c);
    }
  }
}
// Cementerio de los Faroles: losas viejas de la cripta que asoman entre el pasto, con musgo en el borde.
const cripta = await load(join(J, 'calabozo/cripta/cripta.png'));
const deCripta = (sx, sy) => { const s = (sy * cripta.w + sx) * 4; return [cripta.d[s], cripta.d[s + 1], cripta.d[s + 2]]; };
const h3 = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
{
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, s = (t) => t * t * (3 - 2 * t), a = h3(i, j), b = h3(i + 1, j), c = h3(i, j + 1), d = h3(i + 1, j + 1); return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy); };
  const losa = (x, y) => 0.65 * vn(x / 70 + 13, y / 70) + 0.35 * vn(x / 23 + 31, y / 23 - 9) - 0.55;
  const MUSGO = ['#2c5446', '#386650'].map(hex), SOMBRA = hex('#1d332f');
  for (let ty = 0; ty < H; ty += 16) for (let tx = 0; tx < W; tx += 16) {
    if (zonaPasto[(ty / 16) * (W / 16) + tx / 16] !== 'tumba') continue;
    const t = Math.floor(h3(tx / 16 + 500, ty / 16) * 18), sx = (t % 6) * 16, sy = Math.floor(t / 6) * 16;
    for (let py = ty; py < ty + 16; py++) for (let px = tx; px < tx + 16; px++) {
      const v = losa(px, py);
      if (v > 0.04) { const c = deCripta(sx + px - tx, sy + py - ty), k = v < 0.065 ? 0.82 : 1; set(px, py, c.map((q) => q * k)); }
      else if (v > 0.015) set(px, py, MUSGO[h3(px * 7, py) < 0.5 ? 0 : 1]);
      else if (v > 0.007 && losa(px, py - 2) > 0.04) set(px, py, SOMBRA); // sombrita bajo el borde de la losa
    }
  }
}
const pastoEn = (px, py) => zonaPasto[Math.floor(Math.min(H - 1, Math.max(0, py)) / 16) * (W / 16) + Math.floor(Math.min(W - 1, Math.max(0, px)) / 16)];
// Ruinas Hundidas: el pasto es musgo; la piedra del reino solo aparece bajo las ruinas (patios de losas que se deshacen
// hacia afuera) y el agua se juntó en pozas de orilla ondulada. Nada de piso de calabozo: afuera es afuera.
const charcoEn = new Uint8Array(W * H);
{
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, s = (t) => t * t * (3 - 2 * t), a = h3(i, j), b = h3(i + 1, j), c = h3(i, j + 1), d = h3(i + 1, j + 1); return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy); };
  // musgo con manchas: más oscuro y frío en las hondonadas, más claro y amarillo donde le da el sol, para que no sea un verde plano
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    if (pastoEn(px, py) !== 'ruinas') continue;
    const n = vn(px / 46, py / 34), n2 = vn(px / 11 + 50, py / 8), o = (py * W + px) * 4, k = 0.88 + 0.18 * n + 0.08 * n2;
    img.d[o] = cl(img.d[o] * k + (n > 0.62 ? 10 : 0)); img.d[o + 1] = cl(img.d[o + 1] * k + (n > 0.62 ? 6 : 0)); img.d[o + 2] = cl(img.d[o + 2] * (1.05 - 0.1 * n));
  }
  const LOSA = ['#c7cede', '#a9b3c9', '#929bbb', '#7d86a8'].map(hex), LOSA_SOMBRA = hex('#565d82'), LOSA_BRILLO = hex('#e2e6ef'), JUNTA = hex('#2c4632'), MUSGO = ['#4f7a42', '#6c9450'].map(hex);
  const patios = [...RUINAS.patios, ...(RUINAS.arco ? [{x: RUINAS.arco.x, y: RUINAS.arco.y + 6, rx: 46, ry: 26, s: 5.1}] : [])];
  // losas: filas de 7 px de alto, de 10 a 13 de ancho, corridas en cada fila; más enteras al centro del patio
  for (const P of patios) {
    const x0 = Math.max(0, Math.floor(P.x - P.rx - 10)), x1 = Math.min(W - 1, Math.ceil(P.x + P.rx + 10)), y0 = Math.max(0, Math.floor(P.y - P.ry - 8)), y1 = Math.min(H - 1, Math.ceil(P.y + P.ry + 8));
    for (let py = y0; py <= y1; py++) {
      const fila = Math.floor(py / 7), off = Math.floor(h3(fila, 77) * 12), by = py - fila * 7;
      for (let px = x0; px <= x1; px++) {
        const col = Math.floor((px + off) / 12), bx = (px + off) - col * 12, cx = col * 12 - off + 6, cy = fila * 7 + 3;
        const dx = (cx - P.x) / P.rx, dy = (cy - P.y) / P.ry, e = Math.sqrt(dx * dx + dy * dy);
        const queda = e < 0.55 ? 0.9 : 1.2 - e * 0.9 + 0.35 * (vn(cx / 30 + P.s * 9, cy / 30) - 0.5); // cuánto se conserva la losa
        if (h3(col * 3 + 11, fila * 7 + Math.round(P.s * 10)) > queda) continue;
        if (pastoEn(px, py) !== 'ruinas') continue;
        const t = h3(col, fila + 500), c = LOSA[Math.min(3, Math.floor(t * 3.2 + e * 0.8))];
        if (by === 6 || bx === 11) set(px, py, JUNTA);
        else if (by === 5 || bx === 10) set(px, py, LOSA_SOMBRA);
        else if (by === 0) set(px, py, t < 0.35 ? LOSA_BRILLO : LOSA[0]);
        else if (h3(px * 7, py * 3 + col) < 0.06 + e * 0.12) set(px, py, MUSGO[h3(px, py) < 0.5 ? 0 : 1]); // musgo entre las grietas
        else set(px, py, c);
      }
    }
  }
  // pozas: orilla de barro, agua clara en la orilla y honda al medio, reflejos sueltos y algún nenúfar
  const AGUA = ['#1f4552', '#285b66', '#347479', '#4c9590'].map(hex), REFLEJO = hex('#a8dcd2'), BARRO = hex('#2f3b2a'), ORILLA = hex('#4b5b3c'), NENUFAR = ['#4f8a46', '#7cb85a'].map(hex), FLOR = hex('#f0b6c8');
  for (const P of RUINAS.pozas) {
    const x0 = Math.floor(P.x - P.rx - 8), x1 = Math.ceil(P.x + P.rx + 8), y0 = Math.floor(P.y - P.ry - 8), y1 = Math.ceil(P.y + P.ry + 8);
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      if (enPoza(P, px, py)) {
        charcoEn[py * W + px] = 1;
        const hondo = enPoza(P, px, py, 22) ? 0 : enPoza(P, px, py, 12) ? 1 : enPoza(P, px, py, 4) ? 2 : 3;
        const brillo = hondo < 3 && h3(px >> 2, py) < 0.05 && (py & 1) === 0;
        set(px, py, brillo ? REFLEJO : AGUA[hondo]);
      } else if (enPoza(P, px, py, -2)) set(px, py, BARRO);
      else if (enPoza(P, px, py, -4) && h3(px, py * 5) < 0.6) set(px, py, ORILLA);
    }
    const rn = rng(Math.round(P.s * 1000)); // nenúfares
    for (let i = 0, n = 0; i < 60 && n < Math.round(P.rx / 9); i++) {
      const x = Math.round(P.x + (rn() - 0.5) * P.rx * 1.8), y = Math.round(P.y + (rn() - 0.5) * P.ry * 1.8);
      if (!enPoza(P, x, y, 6) || enPoza(P, x, y, 20)) continue; n++;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) if ((dx / 3.4) ** 2 + (dy / 2.4) ** 2 <= 1 && !(dx > 0 && dy === 0)) set(x + dx, y + dy, NENUFAR[dy < 0 && dx < 1 ? 1 : 0]);
      if (rn() < 0.4) set(x - 1, y - 1, FLOR);
    }
  }
}
// Bosque de la Bruma, hecho ciénaga: musgo turbio con manchas de barro mojado, claros más secos y amarillentos,
// charcas de agua verde quieta con lenteja de agua, nenúfares y juncos en la orilla, y el anillo de hongos marcado en el pasto.
{
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, s = (t) => t * t * (3 - 2 * t), a = h3(i, j), b = h3(i + 1, j), c = h3(i, j + 1), d = h3(i + 1, j + 1); return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy); };
  const enClaro = (x, y) => BRUMA.claros.reduce((m, C) => Math.max(m, 1 - Math.hypot((x - C.x) / C.rx, (y - C.y) / C.ry)), 0);
  const BARRO = hex('#26301f');
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    if (pastoEn(px, py) !== 'bruma') continue;
    const n = vn(px / 52, py / 38), n2 = vn(px / 13 + 70, py / 9), o = (py * W + px) * 4, cla = Math.min(1, enClaro(px, py) * 1.6);
    const k = 0.84 + 0.2 * n + 0.07 * n2 + 0.12 * cla;
    img.d[o] = cl(img.d[o] * k + cla * 12); img.d[o + 1] = cl(img.d[o + 1] * k + cla * 8); img.d[o + 2] = cl(img.d[o + 2] * (k - 0.06));
    const wet = vn(px / 30 + 11, py / 22 - 4) * 0.7 + vn(px / 9, py / 7 + 33) * 0.3; // barro mojado en las hondonadas
    if (cla < 0.2 && wet > 0.77) { const c = wet > 0.8 ? hex('#2e3a28') : hex('#34432e'); set(px, py, wet > 0.82 && h3(px * 5, py) < 0.05 ? hex('#4a5a40') : c); }
  }
  // el anillo de hongos: una franja de pasto más oscuro y espeso en círculo
  for (const C of BRUMA.claros.filter((c) => c.anillo)) for (let py = Math.floor(C.y - 30); py <= C.y + 30; py++) for (let px = Math.floor(C.x - 46); px <= C.x + 46; px++) {
    const e = Math.hypot((px - C.x) / 34, (py - C.y) / 22); if (Math.abs(e - 1) < 0.13 && h3(px, py) < 0.75) set(px, py, h3(px * 3, py) < 0.5 ? hex('#1f3a24') : hex('#2b4a2a'));
  }
  const AGUA = ['#1e3328', '#25402f', '#2f4e36', '#3b5e40'].map(hex), REFLEJO = hex('#93c08a'), ORILLA = hex('#3a4a2c'), LENTEJA = ['#5f8a34', '#86ac44', '#a8c459'].map(hex), NENUFAR = ['#3f6f38', '#6a9a48'].map(hex), FLOR = hex('#e8e0b0');
  const JUNCO = ['#3f5a2c', '#5a7a38', '#76964a'].map(hex), ESPIGA = ['#4a2e1c', '#6b4228'].map(hex);
  for (const P of BRUMA.charcas) {
    const x0 = Math.floor(P.x - P.rx - 10), x1 = Math.ceil(P.x + P.rx + 10), y0 = Math.floor(P.y - P.ry - 10), y1 = Math.ceil(P.y + P.ry + 10);
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      if (enPoza(P, px, py)) {
        charcoEn[py * W + px] = 1;
        const hondo = enPoza(P, px, py, 20) ? 0 : enPoza(P, px, py, 11) ? 1 : enPoza(P, px, py, 4) ? 2 : 3;
        const lent = vn(px / 7 + P.s * 5, py / 5) + (3 - hondo) * 0.09; // lenteja de agua: se junta en la orilla, en manchas
        if (hondo >= 2 && lent > 0.84 && h3(px, py) < 0.85) set(px, py, LENTEJA[lent > 0.9 ? 2 : h3(px * 3, py) < 0.5 ? 0 : 1]);
        else set(px, py, hondo < 3 && h3(px >> 2, py) < 0.035 && (py & 1) === 0 ? REFLEJO : AGUA[hondo]);
      } else if (enPoza(P, px, py, -2)) set(px, py, BARRO);
      else if (enPoza(P, px, py, -5) && h3(px, py * 5) < 0.55) set(px, py, ORILLA);
    }
    const rn = rng(Math.round(P.s * 1000) + 7);
    for (let i = 0, n = 0; i < 60 && n < Math.round(P.rx / 11); i++) { // nenúfares
      const x = Math.round(P.x + (rn() - 0.5) * P.rx * 1.8), y = Math.round(P.y + (rn() - 0.5) * P.ry * 1.8);
      if (!enPoza(P, x, y, 7) || enPoza(P, x, y, 22)) continue; n++;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) if ((dx / 3.4) ** 2 + (dy / 2.4) ** 2 <= 1 && !(dx > 0 && dy === 0)) set(x + dx, y + dy, NENUFAR[dy < 0 && dx < 1 ? 1 : 0]);
      if (rn() < 0.35) set(x - 1, y - 1, FLOR);
    }
    for (let i = 0; i < Math.round(P.rx * 1.3); i++) { // juncos en matas sobre la orilla, con su espiga café
      const a = rn() * Math.PI * 2, f = 0.9 + rn() * 0.18, x = Math.round(P.x + Math.cos(a) * P.rx * f), y = Math.round(P.y + Math.sin(a) * P.ry * f);
      if (rn() < 0.35 || pastoEn(x, y) !== 'bruma') continue;
      for (let j = 0; j < 3; j++) {
        const jx = x + j * 2 - 2, alto = 4 + Math.floor(rn() * 5), c = JUNCO[Math.floor(rn() * 3)];
        for (let k = 0; k < alto; k++) set(jx + (k > alto - 2 && j === 0 ? -1 : 0), y - k, c);
        if (rn() < 0.45) { set(jx, y - alto, ESPIGA[1]); set(jx, y - alto - 1, ESPIGA[0]); set(jx, y - alto - 2, ESPIGA[0]); }
      }
    }
  }
  // bajo la capilla, piedras del atrio hundidas en el musgo
  if (BRUMA.capilla) { const {x: cx, y: cy} = BRUMA.capilla, PIEDRA = ['#6b6f62', '#585d50', '#7d8272'].map(hex);
    for (let i = 0; i < 70; i++) { const x = Math.round(cx + (h3(i, 5) - 0.5) * 120), y = Math.round(cy + 6 + h3(i, 9) * 26); if (pastoEn(x, y) !== 'bruma' || charcoEn[y * W + x]) continue; const w = 4 + Math.floor(h3(i, 3) * 4); for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, dy === 2 ? hex('#3c4236') : PIEDRA[(i + dy) % 3]); }
  }
}
// caminos: máscara de arena con esquinas redondeadas
const base = new Uint8Array(W * H), R = 6;
for (const [rx, ry, rw, rh] of M.sand) {
  for (let py = Math.max(0, ry); py < Math.min(H, ry + rh); py++) for (let px = Math.max(0, rx); px < Math.min(W, rx + rw); px++) {
    const cx = Math.max(rx + R, Math.min(rx + rw - R, px + 0.5)), cy = Math.max(ry + R, Math.min(ry + rh - R, py + 0.5));
    if ((px + 0.5 - cx) ** 2 + (py + 0.5 - cy) ** 2 <= R * R) base[py * W + px] = 1;
  }
}
const at = (a, px, py) => a[Math.min(H - 1, Math.max(0, py)) * W + Math.min(W - 1, Math.max(0, px))];
const sand = new Uint8Array(W * H);
for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
  if (!base[py * W + px]) continue;
  const edge = !at(base, px - 1, py) || !at(base, px + 1, py) || !at(base, px, py - 1) || !at(base, px, py + 1);
  sand[py * W + px] = edge && ((px + py) % 6) < 3 ? 0 : 1;
}
const isEdge = (px, py) => at(sand, px, py) && (!at(sand, px - 1, py) || !at(sand, px + 1, py) || !at(sand, px, py - 1) || !at(sand, px, py + 1));
const COLS = Object.fromEntries(Object.entries(CAMINO).map(([k, l]) => [k, l.map(hex)])), RIMS = Object.fromEntries(Object.entries(RIM).map(([k, v]) => [k, hex(v)]));
for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
  const k = pastoEn(px, py), c = COLS[k] || COLS.claro;
  if (at(sand, px, py)) {
    if (isEdge(px, py)) set(px, py, c[1]);
    else if ((isEdge(px - 1, py) && !at(sand, px - 2, py)) || (isEdge(px, py - 1) && !at(sand, px, py - 2))) set(px, py, c[2]);
    else if (k === 'tumba') { const t = Math.floor(h3(Math.floor(px / 16), Math.floor(py / 16) + 900) * 6); set(px, py, deCripta(128 + (t % 2) * 16 + (px & 15), Math.floor(t / 2) * 16 + (py & 15)).map((q) => q * 1.45 + 6)); } // adoquín más claro que las losas, para que el camino se lea
    else set(px, py, c[0]);
  } else if (at(sand, px - 1, py) || at(sand, px + 1, py) || at(sand, px, py - 1) || at(sand, px, py + 1)) set(px, py, RIMS[k] || RIMS.claro);
}
// adornos del atlas (pasto, flores, hongos), teñidos como el pasto donde caen
const atlas = await load(join(P, 'atlas.png')), A = (await import(join(P, 'atlas.json'), {with: {type: 'json'}})).default;
function blit(k, dx, dy) {
  const [sx, sy, w, h] = A.frames[k], f = TINTE[pastoEn(dx + w / 2, dy + h)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = dx + x, Y = dy + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    const s = ((sy + y) * atlas.w + sx + x) * 4; if (!atlas.d[s + 3]) continue;
    let [cr, cg, cb] = [atlas.d[s], atlas.d[s + 1], atlas.d[s + 2]]; if (f) [cr, cg, cb] = f(cr, cg, cb).map(cl);
    set(X, Y, [cr, cg, cb]);
  }
}
const enred = await load(join(J, 'calabozo/cripta/enredaderas.png'));
function brote(ox, oy) {
  const i = 1 + Math.floor(h3(ox, oy) * 5), sx = 48 + i * 16, dx = Math.round(ox - 8), dy = Math.round(oy - 15);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const s = (y * enred.w + sx + x) * 4; if (enred.d[s + 3] > 128) set(dx + x, dy + y, [enred.d[s], enred.d[s + 1], enred.d[s + 2]]); }
}
for (const [k, ox, oy] of M.objects) {
  const [, , fw, fh] = SPRITES[k];
  if (fw || fh) continue;
  const [, , w, h] = A.frames[k]; if (pastoEn(ox, oy) === 'ceniza') continue; // en la ceniza no crece nada
  if (charcoEn[Math.round(oy) * W + Math.round(ox)]) continue; // nada crece dentro de un charco
  if (pastoEn(ox, oy) === 'tumba' && k === 'hongo') { brote(ox, oy); continue; } // en el cementerio crecen enredaderas
  blit(k, Math.round(ox - w / 2), Math.round(oy - h));
}
// Tierra Quemada: huesos y escombros del calabozo del infierno, tirados por ahí (sin choque)
{
  const inf = await load(join(J, 'calabozo/infierno.png'));
  const PZ = [[194, 194, 27, 25], [164, 199, 26, 16], [7, 111, 37, 14], [48, 113, 37, 12], [89, 109, 37, 16], [226, 207, 10, 8], [238, 198, 10, 9]];
  const r2 = rng(1666), hay = [];
  const libre = (x, y) => (M.objects.every(([, ox, oy]) => Math.hypot(ox - x, oy - y) > 26)) && hay.every(([hx, hy]) => Math.hypot(hx - x, hy - y) > 70) && !M.sand.some(([rx, ry, rw, rh]) => x > rx - 30 && x < rx + rw + 30 && y > ry - 20 && y < ry + rh + 20);
  for (let i = 0; i < 6000 && hay.length < 70; i++) {
    const x = 40 + Math.round(r2() * (W - 80)), y = 120 + Math.round(r2() * (H - 180)), pz = PZ[Math.floor(r2() * PZ.length)];
    if (pastoEn(x, y) !== 'ceniza' || pastoEn(x - 20, y) !== 'ceniza' || pastoEn(x + 20, y) !== 'ceniza' || !libre(x, y)) continue;
    hay.push([x, y]);
    const [sx, sy, w, h] = pz, dx = Math.round(x - w / 2), dy = Math.round(y - h);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const s = ((sy + yy) * inf.w + sx + xx) * 4; if (inf.d[s + 3] > 128) set(dx + xx, dy + yy, [inf.d[s], inf.d[s + 1], inf.d[s + 2]]); }
  }
}
// Cementerio: huesitos sueltos entre las tumbas (sin choque)
{
  const hue = await load(join(J, 'calabozo/cripta/huesos.png')), r3 = rng(1313), hay = [];
  for (let i = 0; i < 5000 && hay.length < 45; i++) {
    const x = 40 + Math.round(r3() * (W - 80)), y = 120 + Math.round(r3() * (H - 180)), b = Math.floor(r3() * 2);
    if (pastoEn(x, y) !== 'tumba' || at(sand, x, y) || hay.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 50) || M.objects.some(([, ox, oy]) => Math.hypot(ox - x, oy - y) < 16)) continue;
    hay.push([x, y]);
    for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 16; xx++) { const s = (yy * hue.w + b * 16 + xx) * 4; if (hue.d[s + 3] > 128) set(x - 8 + xx, y - 12 + yy, [hue.d[s], hue.d[s + 1], hue.d[s + 2]]); }
  }
}
// Ruinas: cascotes tirados alrededor de cada ruina (sin choque)
{
  const setc = await load(join(J, 'calabozo/set.png'));
  const PZ = [[193, 193, 11, 10], [214, 194, 22, 21], [183, 199, 8, 7], [248, 200, 11, 8], [233, 205, 7, 6], [247, 208, 15, 14], [178, 211, 8, 7], [185, 217, 6, 5]];
  const r4 = rng(2020), hay = [];
  for (let i = 0; i < 20000 && hay.length < 40; i++) {
    const x = 40 + Math.round(r4() * (W - 80)), y = 120 + Math.round(r4() * (H - 180)), [sx, sy, w, h] = PZ[Math.floor(r4() * PZ.length)];
    if (pastoEn(x, y) !== 'ruinas' || at(sand, x, y) || charcoEn[y * W + x] || !RUINAS.patios.some((P) => Math.hypot((x - P.x) / (P.rx + 40), (y - P.y) / (P.ry + 30)) < 1) || hay.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 40) || M.objects.some(([, ox, oy]) => Math.hypot(ox - x, oy - y) < 16)) continue;
    hay.push([x, y]);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const s = ((sy + yy) * setc.w + sx + xx) * 4; if (setc.d[s + 3] > 128) set(x - (w >> 1) + xx, y - h + yy, [setc.d[s], setc.d[s + 1], setc.d[s + 2]]); }
  }
}
await sharp(img.d, {raw: {width: W, height: H, channels: 4}}).png({compressionLevel: 9, palette: false}).toFile(join(P, 'suelo-tierras.png'));
console.log('suelo-tierras.png', W, H);
