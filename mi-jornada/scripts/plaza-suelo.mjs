// Rehace public/jornada/plaza/suelo-<mapa>.png sin el paquete Pixel Plains: usa el mismo método que
// scripts/plaza-assets.mjs, con el azulejo de pasto sacado de los suelos ya publicados y los adornos del atlas.
// Uso: node scripts/plaza-suelo.mjs mapa... (con los mapas que no cambiaron da exactamente la misma imagen)
import {join} from 'node:path';
import sharp from 'sharp';
const REPO = join(import.meta.dirname, '..'), OUT = join(REPO, 'public/jornada/plaza'), ids = process.argv.slice(2);
const {MAPS, SPRITES, MAP_W, MAP_H} = await import(join(REPO, 'lib/plaza-maps.mjs'));
const P = join(REPO, 'public/jornada/plaza');
async function load(file) { const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true}); return {w: info.width, h: info.height, d: data}; }
const blank = (w, h) => ({w, h, d: Buffer.alloc(w * h * 4)});
function blit(dst, src, sx, sy, sw, sh, dx, dy) {
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const X = dx + x, Y = dy + y; if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue;
    const s = ((sy + y) * src.w + sx + x) * 4, a = src.d[s + 3]; if (!a) continue;
    const o = (Y * dst.w + X) * 4;
    if (a === 255) { src.d.copy(dst.d, o, s, s + 4); continue; }
    const t = a / 255; for (let k = 0; k < 3; k++) dst.d[o + k] = Math.round(src.d[s + k] * t + dst.d[o + k] * (1 - t)); dst.d[o + 3] = Math.max(dst.d[o + 3], a);
  }
}
const save = (img, file) => sharp(img.d, {raw: {width: img.w, height: img.h, channels: 4}}).png({compressionLevel: 9, palette: false}).toFile(file);
// el azulejo de pasto: el más repetido entre los azulejos alineados del suelo publicado
async function tile(file) {
  const im = await load(file), cnt = new Map();
  for (let ty = 0; ty < MAP_H; ty += 16) for (let tx = 0; tx < MAP_W; tx += 16) { const b = []; for (let y = 0; y < 16; y++) b.push(im.d.subarray(((ty + y) * im.w + tx) * 4, ((ty + y) * im.w + tx + 16) * 4).toString('hex')); const k = b.join(''); cnt.set(k, (cnt.get(k) || 0) + 1); }
  const best = [...cnt].sort((a, b) => b[1] - a[1])[0][0];
  return {w: 16, h: 16, d: Buffer.from(best, 'hex')};
}
const atlas = await load(join(P, 'atlas.png')), A = (await import(join(P, 'atlas.json'), {with: {type: 'json'}})).default;
const SRC = Object.fromEntries(['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].map((k) => [k, [atlas, ...A.frames[k]]]));
const hex = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
const C = {sand: hex('f0b541'), line: hex('2a594f'), shadow: hex('bd6a62')};
const GRASS = {claro: {base: await tile(join(P, 'suelo-plaza.png')), rim: hex('a4c443')}, oscuro: {base: await tile(join(P, 'suelo-bosque.png')), rim: hex('63ab3f')}};
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
for (const id of ids) {
  const m = MAPS[id], g = GRASS[m.grass], img = blank(MAP_W, MAP_H);
  for (let ty = 0; ty < MAP_H; ty += 16) for (let tx = 0; tx < MAP_W; tx += 16) blit(img, g.base, 0, 0, 16, 16, tx, ty);
  const R = 6, rects = m.sand.map(([rx, ry, rw, rh]) => [rx <= 0 ? -20 : rx, ry <= 0 ? -20 : ry, rx + rw >= MAP_W ? MAP_W + 20 : rx + rw, ry + rh >= MAP_H ? MAP_H + 20 : ry + rh]);
  const inRect = (px, py) => rects.some(([x0, y0, x1, y1]) => { const cx = Math.max(x0 + R, Math.min(x1 - R, px)), cy = Math.max(y0 + R, Math.min(y1 - R, py)); return (px - cx) ** 2 + (py - cy) ** 2 <= R * R; });
  const base = new Uint8Array(MAP_W * MAP_H);
  for (let py = 0; py < MAP_H; py++) for (let px = 0; px < MAP_W; px++) base[py * MAP_W + px] = inRect(px + 0.5, py + 0.5) ? 1 : 0;
  const at = (a, px, py) => (px < 0 || py < 0 || px >= MAP_W || py >= MAP_H) ? (a[Math.min(MAP_H - 1, Math.max(0, py)) * MAP_W + Math.min(MAP_W - 1, Math.max(0, px))]) : a[py * MAP_W + px];
  const sand = new Uint8Array(MAP_W * MAP_H);
  for (let py = 0; py < MAP_H; py++) for (let px = 0; px < MAP_W; px++) {
    if (!base[py * MAP_W + px]) continue;
    const edge = !at(base, px - 1, py) || !at(base, px + 1, py) || !at(base, px, py - 1) || !at(base, px, py + 1);
    sand[py * MAP_W + px] = edge && ((px + py) % 6) < 3 ? 0 : 1;
  }
  const set = (px, py, c) => { const o = (py * MAP_W + px) * 4; img.d[o] = c[0]; img.d[o + 1] = c[1]; img.d[o + 2] = c[2]; img.d[o + 3] = 255; };
  const isEdge = (px, py) => at(sand, px, py) && (!at(sand, px - 1, py) || !at(sand, px + 1, py) || !at(sand, px, py - 1) || !at(sand, px, py + 1));
  for (let py = 0; py < MAP_H; py++) for (let px = 0; px < MAP_W; px++) {
    if (at(sand, px, py)) {
      if (isEdge(px, py)) set(px, py, C.line);
      else if ((isEdge(px - 1, py) && !at(sand, px - 2, py)) || (isEdge(px, py - 1) && !at(sand, px, py - 2))) set(px, py, C.shadow);
      else set(px, py, C.sand);
    } else if (at(sand, px - 1, py) || at(sand, px + 1, py) || at(sand, px, py - 1) || at(sand, px, py + 1)) set(px, py, g.rim);
  }
  const r = rng(id.length * 977 + 13);
  for (let n = 0; n < 40; n++) {
    const px = Math.floor(r() * (MAP_W - 16)), py = Math.floor(r() * (MAP_H - 16));
    let ok = true; for (let yy = py - 2; yy < py + 18 && ok; yy += 4) for (let xx = px - 2; xx < px + 18; xx += 4) if (at(base, xx, yy)) { ok = false; break; }
    if (ok) { const k = r() < 0.7 ? 'pasto' : r() < 0.5 ? 'flores' : 'floresRosa'; const [src, sx, sy, w, h] = SRC[k]; blit(img, src, sx, sy, w, h, px, py); }
  }
  for (const [k, ox, oy] of m.objects) {
    const [, , fw, fh] = SPRITES[k];
    if (fw || fh) continue;
    const [src, sx, sy, w, h] = SRC[k]; blit(img, src, sx, sy, w, h, Math.round(ox - w / 2), Math.round(oy - h));
  }
  // comparar con el publicado (antes de escribir)
  try { const o = await load(join(P, 'suelo-' + id + '.png')); let d = 0; for (let i = 0; i < o.d.length; i += 4) if (o.d.readUInt32BE(i) !== img.d.readUInt32BE(i)) d++; console.log(id, 'píxeles distintos al publicado:', d); } catch { console.log(id, 'nuevo'); }
  await save(img, join(OUT, 'suelo-' + id + '.png'));
}
