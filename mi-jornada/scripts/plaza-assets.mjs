// Arma las imágenes de la Plaza a partir del paquete Pixel Plains (SnowHex), que NO se guarda en el repo.
// Uso: PP_DIR=<Premium Pack> PP_FREE=<Free Pack> SPROUT=<Sprout Lands Basic pack> node scripts/plaza-assets.mjs
// Las gallinas son de Sprout Lands (Cup Nooble, uso no comercial con crédito).
// Salida: public/jornada/plaza/atlas.png, atlas.json y suelo-<mapa>.png
import sharp from 'sharp';
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {MAPS, SPRITES, MAP_W, MAP_H} from '../lib/plaza-maps.mjs';

const PP = process.env.PP_DIR, FREE = process.env.PP_FREE, SPROUT = process.env.SPROUT;
if (!PP || !FREE || !SPROUT) { console.error('Falta PP_DIR o PP_FREE'); process.exit(1); }
const OUT = 'public/jornada/plaza';
mkdirSync(OUT, {recursive: true});

async function load(file) {
  const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  return {w: info.width, h: info.height, d: data};
}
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

const t4 = await load(join(PP, 'Basic Tiles 4 (Trees & Bushes).png'));
const props = await load(join(PP, 'Props.png'));
const fountain = await load(join(PP, 'Fountain anim.png'));
const items = await load(join(PP, 'Items/16x16 All Items v0.png'));
const mush = await load(join(PP, 'mushrooms.png'));
const sparks = await load(join(PP, 'Sparks 25x27.png'));
const free = await load(join(FREE, 'New Basic Tiles Free.png'));
const sword = await load(join(PP, 'Sword.png'));
const chick = await load(join(SPROUT, 'Characters/Free Chicken Sprites.png'));

// Piedra sin espada: se borra lo que sobresale arriba de la piedra y la hoja que se ve en la ranura.
function emptyStone() {
  const img = blank(23, 24); blit(img, sword, 13, 52, 23, 24, 0, 0);
  let top = 0; for (let y = 0; y < 24; y++) { let n = 0; for (let x = 0; x < 23; x++) if (img.d[(y * 23 + x) * 4 + 3]) n++; if (n >= 15) { top = y; break; } }
  for (let y = 0; y < 24; y++) for (let x = 0; x < 23; x++) {
    const o = (y * 23 + x) * 4, [r, g, b, a] = img.d.subarray(o, o + 4);
    if (!a) continue;
    if (y < top) { img.d[o + 3] = 0; continue; }
    if (x >= 8 && x <= 14 && r > 200 && g > 200 && b > 200 && y < top + 8) { img.d[o] = 42; img.d[o + 1] = 40; img.d[o + 2] = 58; }
  }
  return img;
}
// Gallina dorada (huevo de oro): misma gallina con tonos dorados.
function goldChick() {
  const img = blank(chick.w, chick.h); chick.d.copy(img.d);
  for (let o = 0; o < img.d.length; o += 4) {
    if (!img.d[o + 3]) continue;
    const l = (img.d[o] * 0.3 + img.d[o + 1] * 0.59 + img.d[o + 2] * 0.11) / 255;
    img.d[o] = Math.min(255, 90 + l * 180); img.d[o + 1] = Math.min(255, 50 + l * 160); img.d[o + 2] = Math.min(255, 10 + l * 60);
  }
  return img;
}
const stone0 = emptyStone(), gold = goldChick();

// [imagen, x, y, ancho, alto]
const SRC = {
  arbol: [t4, 344, 0, 31, 43], arbolAncho: [t4, 386, 0, 44, 43], arbolClaro: [t4, 488, 0, 31, 43], arbolClaroAncho: [t4, 530, 0, 44, 43],
  arbolAlto: [t4, 300, 53, 24, 54], arbolGrande: [t4, 145, 240, 46, 76], arbolGrande2: [t4, 209, 240, 47, 76],
  rosa: [t4, 56, 0, 31, 43], rosaAncho: [t4, 98, 0, 44, 43], rosaAlto: [t4, 12, 53, 24, 54], rosaGrande: [t4, 17, 240, 46, 75],
  maceta: [t4, 320, 5, 16, 27], macetaRosa: [props, 32, 293, 16, 30], banca: [props, 112, 26, 32, 22], farol: [props, 370, 3, 12, 45],
  letrero: [props, 0, 55, 16, 18], tablon: [props, 69, 49, 54, 46], roca: [props, 71, 144, 23, 32], rocaChica: [props, 37, 150, 23, 23],
  cerca: [props, 305, 192, 30, 13], poste: [props, 289, 144, 6, 45], espada: [sword, 13, 52, 23, 24], piedra: [stone0, 0, 0, 23, 24],
  hongo: [mush, 80, 0, 16, 16], hongoRojo: [mush, 80, 16, 16, 16], pasto: [free, 32, 32, 16, 16], flores: [free, 0, 64, 16, 16], floresRosa: [free, 0, 32, 16, 16],
};
for (let i = 0; i < 8; i++) SRC['fuente' + i] = [fountain, i * 48, 0, 48, 64];
const ITEM_SRC = {rosa: [1, 13], bomba: [3, 13], estrella: [4, 13], corazon: [5, 13], huevo: [9, 13], diamante: [5, 11], fuego: [8, 11]};
for (const [k, [c, r]] of Object.entries(ITEM_SRC)) SRC['item_' + k] = [items, c * 16, r * 16, 16, 16];
SRC.item_hongo = [mush, 80, 16, 16, 16];
SRC.item_espada = [sword, 32, 16, 16, 16];
SRC.item_moneda = [items, 4 * 16, 9 * 16, 16, 16];
SRC.guante = [items, 0, 13 * 16, 16, 16];
for (let i = 0; i < 6; i++) { const [cx, cy] = i < 2 ? [i * 16, 0] : [(i - 2) * 16, 16]; SRC['gallina' + i] = [chick, cx, cy, 16, 16]; SRC['gallinaOro' + i] = [gold, cx, cy, 16, 16]; }
for (let i = 0; i < 16; i++) SRC['chispa' + i] = [sparks, i * 25, 0, 25, 27];
for (const k of Object.keys(SPRITES)) if (k !== 'fuente' && k !== 'piedra' && !SRC[k]) throw new Error('Falta el recorte de ' + k);

// Personajes: 54 hojas de 216x120 (9x5 cuadros de 24x24).
const CHAR_FILES = ['Main Character', ...Array.from({length: 21}, (_, i) => 'Character ' + (i + 1)), 'Basic character', 'Basic Bunny character',
  'Gato', 'Gato 2', 'Gato 3', 'Gato 4', 'Gato 5', ...['Spring', 'Summer', 'Autumn', 'Winter'].flatMap((s) => [1, 2, 3, 4].map((n) => s + ' ' + n)),
  ...[1, 2, 3, 4, 5].map((n) => 'Special ' + n), ...[1, 2, 3, 4].map((n) => 'DG Knight ' + n)];
if (CHAR_FILES.length !== 54) throw new Error('Se esperaban 54 personajes');

// Atlas: arriba los personajes en una grilla de 6 columnas, abajo los sprites en filas.
const CW = 216, CH = 120, CCOLS = 6, charRows = Math.ceil(CHAR_FILES.length / CCOLS);
const keys = Object.keys(SRC).sort((a, b) => SRC[b][4] - SRC[a][4]);
let x = 0, y = charRows * CH, rowH = 0; const ATLAS_W = CW * CCOLS, frames = {};
for (const k of keys) {
  const [, , , w, h] = SRC[k];
  if (x + w > ATLAS_W) { x = 0; y += rowH + 1; rowH = 0; }
  frames[k] = [x, y, w, h]; x += w + 1; rowH = Math.max(rowH, h);
}
const atlas = blank(ATLAS_W, y + rowH);
for (const [i, name] of CHAR_FILES.entries()) {
  const img = await load(join(PP, 'Characters 24x24', name + ' v1.png'));
  blit(atlas, img, 0, 0, CW, CH, (i % CCOLS) * CW, Math.floor(i / CCOLS) * CH);
}
for (const k of keys) { const [img, sx, sy, w, h] = SRC[k]; blit(atlas, img, sx, sy, w, h, frames[k][0], frames[k][1]); }
await save(atlas, join(OUT, 'atlas.png'));
writeFileSync(join(OUT, 'atlas.json'), JSON.stringify({frames, chars: {count: CHAR_FILES.length, cols: CCOLS, w: CW, h: CH, cell: 24}}));

// Suelo de cada mapa: pasto, caminos con el borde ondulado del paquete y adornos chicos.
const hex = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 255];
const C = {sand: hex('f0b541'), line: hex('2a594f'), shadow: hex('bd6a62')};
const GRASS = {claro: {base: hex('63ab3f'), rim: hex('a4c443'), tile: [7, 11]}, oscuro: {base: hex('3b7d4f'), rim: hex('63ab3f'), tile: [10, 11]}};
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
for (const [id, m] of Object.entries(MAPS)) {
  if (m.mundo) continue; // las Tierras Calladas tienen su propio pintor: scripts/tierras-suelo.mjs
  const g = GRASS[m.grass], img = blank(MAP_W, MAP_H);
  for (let ty = 0; ty < MAP_H; ty += 16) for (let tx = 0; tx < MAP_W; tx += 16) blit(img, free, g.tile[0] * 16, g.tile[1] * 16, 16, 16, tx, ty);
  const R = 6, rects = m.sand.map(([rx, ry, rw, rh]) => [rx <= 0 ? -20 : rx, ry <= 0 ? -20 : ry, rx + rw >= MAP_W ? MAP_W + 20 : rx + rw, ry + rh >= MAP_H ? MAP_H + 20 : ry + rh]);
  const inRect = (px, py) => rects.some(([x0, y0, x1, y1]) => { const cx = Math.max(x0 + R, Math.min(x1 - R, px)), cy = Math.max(y0 + R, Math.min(y1 - R, py)); return (px - cx) ** 2 + (py - cy) ** 2 <= R * R; });
  const base = new Uint8Array(MAP_W * MAP_H);
  for (let py = 0; py < MAP_H; py++) for (let px = 0; px < MAP_W; px++) base[py * MAP_W + px] = inRect(px + 0.5, py + 0.5) ? 1 : 0;
  // borde ondulado: en tramos de 3 de cada 6 píxeles el borde entra uno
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
  // adornos sin colisión del mapa + pasto suelto al azar (siempre igual)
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
  await save(img, join(OUT, 'suelo-' + id + '.png'));
}
console.log('plaza-assets: atlas', ATLAS_W + 'x' + atlas.h, '·', Object.keys(frames).length, 'sprites ·', Object.keys(MAPS).length, 'mapas');
