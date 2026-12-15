// Pinta public/jornada/plaza/suelo-tierras.png: el suelo de las Tierras Calladas.
// Mismo método que scripts/plaza-suelo.mjs (azulejo de pasto de los suelos publicados, caminos con borde y adornos del atlas),
// pero cada zona tiñe su pasto y sus caminos: bruma azulada, ceniza rojiza, ruinas grises y cementerio verdoso.
// Uso: node scripts/tierras-suelo.mjs
import {join} from 'node:path';
import sharp from 'sharp';
const REPO = join(import.meta.dirname, '..'), P = join(REPO, 'public/jornada/plaza');
const {MAPS, SPRITES} = await import(join(REPO, 'lib/plaza-maps.mjs'));
const {zonaDe, ZONAS} = await import(join(REPO, 'lib/plaza-tierras.mjs'));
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
  bruma: (r, g, b) => [r * 0.72 + 14, g * 0.8 + 6, b * 0.95 + 40],
  ceniza: (r, g, b) => { const m = (r + g + b) / 3; return [m * 0.5 + r * 0.4 + 44, m * 0.5 + g * 0.2 + 6, m * 0.4 + b * 0.2]; },
  ruinas: (r, g, b) => { const m = (r + g + b) / 3; return [m * 0.45 + r * 0.4 + 22, m * 0.45 + g * 0.4 + 18, m * 0.45 + b * 0.4 + 4]; },
  tumba: (r, g, b) => [r * 0.55 + 12, g * 0.78 + 8, b * 0.82 + 26],
};
const BASE = {claro: await tile(join(P, 'suelo-plaza.png')), oscuro: await tile(join(P, 'suelo-bosque.png'))};
const DE = {claro: 'claro', prado: 'claro', bruma: 'oscuro', ceniza: 'oscuro', ruinas: 'claro', tumba: 'oscuro'};
const tintar = (buf, f) => { if (!f) return buf; const o = Buffer.from(buf); for (let i = 0; i < o.length; i += 4) { const [r, g, b] = f(o[i], o[i + 1], o[i + 2]); o[i] = cl(r); o[i + 1] = cl(g); o[i + 2] = cl(b); } return o; };
const AZ = Object.fromEntries(Object.keys(DE).map((k) => [k, tintar(BASE[DE[k]], TINTE[k])]));
const RIM = {claro: '#a4c443', prado: '#c2c64a', bruma: '#5b6aa6', ceniza: '#7a3a2a', ruinas: '#9a9a6a', tumba: '#4f7f78'};
const CAMINO = {claro: ['#f0b541', '#2a594f', '#bd6a62'], prado: ['#f0b541', '#2a594f', '#bd6a62'], bruma: ['#a59ad0', '#2c2850', '#6d5f9e'], ceniza: ['#6a4a42', '#1e1414', '#3e2a26'], ruinas: ['#c9bd96', '#3a3a2a', '#8f8460'], tumba: ['#8f9c96', '#1f2a2a', '#5f6e6a']};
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
const pastoEn = (px, py) => zonaPasto[Math.floor(Math.min(H - 1, Math.max(0, py)) / 16) * (W / 16) + Math.floor(Math.min(W - 1, Math.max(0, px)) / 16)];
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
const set = (px, py, c) => { const o = (py * W + px) * 4; img.d[o] = c[0]; img.d[o + 1] = c[1]; img.d[o + 2] = c[2]; img.d[o + 3] = 255; };
const isEdge = (px, py) => at(sand, px, py) && (!at(sand, px - 1, py) || !at(sand, px + 1, py) || !at(sand, px, py - 1) || !at(sand, px, py + 1));
const COLS = Object.fromEntries(Object.entries(CAMINO).map(([k, l]) => [k, l.map(hex)])), RIMS = Object.fromEntries(Object.entries(RIM).map(([k, v]) => [k, hex(v)]));
for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
  const k = pastoEn(px, py), c = COLS[k] || COLS.claro;
  if (at(sand, px, py)) {
    if (isEdge(px, py)) set(px, py, c[1]);
    else if ((isEdge(px - 1, py) && !at(sand, px - 2, py)) || (isEdge(px, py - 1) && !at(sand, px, py - 2))) set(px, py, c[2]);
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
for (const [k, ox, oy] of M.objects) {
  const [, , fw, fh] = SPRITES[k];
  if (fw || fh) continue;
  const [, , w, h] = A.frames[k]; blit(k, Math.round(ox - w / 2), Math.round(oy - h));
}
await sharp(img.d, {raw: {width: W, height: H, channels: 4}}).png({compressionLevel: 9, palette: false}).toFile(join(P, 'suelo-tierras.png'));
console.log('suelo-tierras.png', W, H);
