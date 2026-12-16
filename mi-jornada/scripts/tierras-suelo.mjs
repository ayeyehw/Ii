// Pinta el suelo de las Tierras Calladas: public/jornada/plaza/suelo-tierras.png (3200×2400, el mundo entero) y
// mapa-tierras.png (400×300: el promedio de cada bloque de 8×8, para el mapa grande).
// Usa los mismos datos que el servidor y el teléfono (lib/tierras-geo.mjs y lib/plaza-tierras.mjs) y se pinta en capas:
//   1. la base de cada bioma: los colores de los suelos de La Plaza teñidos, con manchas de luz y de sombra, y una franja
//      de unos 64 px donde se funde con el vecino (se apaga pegado al agua y a la roca, que ya son borde);
//   2. los adornos de cada bioma: empedrado con grietas de lava en la Quemada, losas sueltas en el Cementerio,
//      patios de piedra en las Ruinas (el de las columnas es un círculo), claros, barro y el anillo de hongos en la Bruma;
//   3. las Afueras: el pasto de La Plaza y la explanada empedrada delante del portón;
//   4. el agua: tonos según la hondura, orilla mojada con barro o arena, espuma, juncos, nenúfares, olas y playa;
//   5. la roca: arriba con luz desde arriba a la izquierda, la cara del acantilado con vetas, y el arroyo de los
//      montes que cae en la cascada;
//   6. la lava, con los colores de infierno.png, y roca negra donde la lava toca el mar;
//   7. la muralla en 3/4 con los colores de calabozo/set.png, musgo en el Cementerio y la abertura del portón;
//   8. los caminos (un material por bioma, que se mezcla pieza por pieza donde se juntan dos biomas) y las sendas,
//      más angostas y que se pierden a ratos en el pasto;
//   9. los puentes (de tablas en el Camino Real y de piedra en el de la Bruma), la calzada del lago y la sombra al pie
//      de los acantilados;
//  10. los adornos sin choque del atlas (pasto, flores, hongos), los huesos de la Quemada y del Cementerio y los
//      cascotes de las Ruinas.
// Este script corre una vez en la máquina de quien arma el arte (el PNG es el mismo para todos), así que puede usar
// trigonometría; lo que decide qué existe y dónde sigue en los módulos compartidos.
// Uso: node scripts/tierras-suelo.mjs
import {join} from 'node:path';
import {statSync} from 'node:fs';
import sharp from 'sharp';
const REPO = join(import.meta.dirname, '..'), LIB = process.env.LIB || join(REPO, 'lib'), J = process.env.PUB || join(REPO, 'public/jornada'), P = join(J, 'plaza');
const {TW: W, TH: H, SUELO: S, CURVAS, PUENTES, CALZADA, PORTON, MURALLA_Y, MAR, LAGO, PUNTOS, ZONA_IDS,
  rasterizarTerreno, biomaEn, ruido, campo, chaflan} = await import(join(LIB, 'tierras-geo.mjs'));
const {MAPA_TIERRAS, BRUMA, RUINAS, enPoza} = await import(join(LIB, 'plaza-tierras.mjs'));
const {SPRITES} = await import(join(LIB, 'plaza-maps.mjs'));
const N = W * H, T0 = performance.now();
const log = (m) => console.log(((performance.now() - T0) / 1000).toFixed(1).padStart(5) + ' s  ' + m);

// ---------------------------------------------------------------------------------------------------------------------
// Herramientas

async function load(file) { const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true}); return {w: info.width, h: info.height, d: data}; }
const hex = (h) => parseInt(h.slice(1), 16);
const cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
const rgb = (r, g, b) => (cl(r) << 16) | (cl(g) << 8) | cl(b);
const R = (c) => c >>> 16, G = (c) => (c >>> 8) & 255, B = (c) => c & 255;
const mix = (a, b, t) => rgb(R(a) + (R(b) - R(a)) * t, G(a) + (G(b) - G(a)) * t, B(a) + (B(b) - B(a)) * t);
const mul = (a, k) => rgb(R(a) * k, G(a) * k, B(a) * k);
const suma = (a, d) => rgb(R(a) + R(d) - 128, G(a) + G(d) - 128, B(a) + B(d) - 128); // d trae el cambio corrido en 128
const delta = (a, b) => rgb(R(b) - R(a) + 128, G(b) - G(a) + 128, B(b) - B(a) + 128);
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
// hash entero en [0, 1)
function hh(i, j, s = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 1440662683) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const deHoja = (img, sx, sy) => { const o = (sy * img.w + sx) * 4; return (img.d[o] << 16) | (img.d[o + 1] << 8) | img.d[o + 2]; };
const alfa = (img, sx, sy) => img.d[(sy * img.w + sx) * 4 + 3];
// distancia (px) de cada pixel de adentro al pixel de afuera más cercano (0 afuera)
function distancia(adentro) {
  const f = new Float32Array(N);
  for (let k = 0; k < N; k++) f[k] = adentro(k) ? 1e9 : 0;
  return chaflan(f, W, H, 1);
}
// piedras de Voronoi: el sitio de cada celda de c px y, para un pixel, el sitio más cercano y cuánto le falta al segundo
function voronoi(c, sem, estira = 1) {
  const sx = (i, j) => (i + 0.15 + 0.7 * hh(i, j, sem)) * c, sy = (i, j) => (j + 0.15 + 0.7 * hh(j + 999, i - 77, sem + 1)) * c;
  const out = {i: 0, j: 0, x: 0, y: 0, borde: 0};
  out.en = (px, py) => {
    const ci = Math.floor(px / c), cj = Math.floor(py / c);
    let d1 = 1e9, d2 = 1e9;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
      const x = sx(i, j), y = sy(i, j), dx = px + 0.5 - x, dy = (py + 0.5 - y) * estira, d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1) { d2 = d1; d1 = d; out.i = i; out.j = j; out.x = x; out.y = y; } else if (d < d2) d2 = d;
    }
    out.borde = d2 - d1;
    return out;
  };
  return out;
}

const col = new Uint32Array(N); // el color de cada pixel, 0xRRGGBB
const ZI = Object.fromEntries(ZONA_IDS.map((k, i) => [k, i]));
const [AF, PR, CE, BR, RU, QU] = ['afueras', 'pradera', 'cementerio', 'bruma', 'ruinas', 'quemada'].map((k) => ZI[k]);

// ---------------------------------------------------------------------------------------------------------------------
// El terreno a 1 px, el bioma de cada pixel, las charcas y pozas, el tipo de agua y las distancias

const T = rasterizarTerreno(1).t;
const Z = new Uint8Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) Z[y * W + x] = ZI[biomaEn(x + 0.5, y + 0.5).k];
log('terreno y biomas');
// tipo de agua: 1 río, 2 lago, 3 mar, 4 charca de la Bruma, 5 poza de las Ruinas
const TIPO = new Uint8Array(N);
for (const [lista, tp] of [[BRUMA.charcas, 4], [RUINAS.pozas, 5]]) for (const Pz of lista) {
  for (let y = Math.max(0, Math.floor(Pz.y - Pz.ry - 8)); y <= Math.min(H - 1, Math.ceil(Pz.y + Pz.ry + 8)); y++)
    for (let x = Math.max(0, Math.floor(Pz.x - Pz.rx - 8)); x <= Math.min(W - 1, Math.ceil(Pz.x + Pz.rx + 8)); x++) {
      const k = y * W + x;
      if (T[k] <= S.PLAYA && enPoza(Pz, x + 0.5, y + 0.5)) { T[k] = S.AGUA; TIPO[k] = tp; }
    }
}
const esAgua = (k) => T[k] === S.AGUA || T[k] === S.HONDA;
{
  // lago o mar: el mismo punto corrido que usa rasterizarTerreno para probar los polígonos
  const caja = (Pl) => Pl.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const enPoligono = (Pl, bb, x, y) => {
    if (x < bb[0] || x > bb[2] || y < bb[1] || y > bb[3]) return false;
    let dentro = false;
    for (let a = 0, b = Pl.length - 1; a < Pl.length; b = a++) {
      const ya = Pl[a][1], yb = Pl[b][1];
      if ((ya > y) !== (yb > y) && x < Pl[a][0] + (y - ya) * (Pl[b][0] - Pl[a][0]) / (yb - ya)) dentro = !dentro;
    }
    return dentro;
  };
  const bbM = caja(MAR), bbL = caja(LAGO), dEst = campo([CURVAS.estrecho], 44, 1, W, H);
  for (let k = 0; k < N; k++) {
    if (!esAgua(k) || TIPO[k]) continue;
    const x = k % W, y = (k - x) / W, cx = x + 0.5, cy = y + 0.5;
    const px = cx + 16 * (2 * ruido(cx, cy, 64, 1) - 1) + 5 * (2 * ruido(cx, cy, 20, 3) - 1);
    const py = cy + 16 * (2 * ruido(cx, cy, 64, 2) - 1) + 5 * (2 * ruido(cx, cy, 20, 4) - 1);
    TIPO[k] = enPoligono(LAGO, bbL, px, py) ? 2 : enPoligono(MAR, bbM, px, py) || dEst[k] < 40 ? 3 : 1;
  }
}
const HOND = distancia(esAgua); // hondura: distancia del agua a la orilla
const SECO = distancia((k) => !esAgua(k)); // de la tierra al agua
const DROCA = distancia((k) => T[k] === S.ROCA);
const DBARR = distancia((k) => !esAgua(k) && T[k] !== S.ROCA); // a la barrera natural más cercana (agua o roca)
const DLAVA = distancia((k) => T[k] === S.LAVA);
const ALAVA = distancia((k) => T[k] !== S.LAVA);
log('agua y distancias');

// ---------------------------------------------------------------------------------------------------------------------
// 1. La base de cada bioma

// los suelos de La Plaza (pasto claro #63ab3f y oscuro #3b7d4f) teñidos como siempre, con un tono de luz y uno de sombra
const BASE = ['#63ab3f', '#75b132', '#2c695b', '#395540', '#3e744f', '#523631'].map(hex);
const LUZ = ['#71b846', '#86bf3a', '#347464', '#43604a', '#478057', '#5c3e38'].map(hex);
const SOM = ['#589c38', '#67a12c', '#265e52', '#314a38', '#356846', '#462e2a'].map(hex);
const TOQUE_LUZ = BASE.map((b, i) => delta(b, LUZ[i])), TOQUE_SOM = BASE.map((b, i) => delta(b, SOM[i]));
// peso de cada bioma alrededor de cada punto: la grilla de biomas cada 4 px, promediada en una ventana de 68 px
const GW = W / 4, GH = H / 4, GN = GW * GH;
const PESO = (() => {
  const zg = new Uint8Array(GN);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) zg[j * GW + i] = ZI[biomaEn(i * 4 + 2, j * 4 + 2).k];
  const caja = (a, r) => {
    const tmp = new Float32Array(GN), n = 2 * r + 1;
    for (let y = 0; y < GH; y++) {
      const o = y * GW; let s = 0;
      for (let x = -r; x <= r; x++) s += a[o + lim(x, 0, GW - 1)];
      for (let x = 0; x < GW; x++) { tmp[o + x] = s / n; s += a[o + Math.min(GW - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < GW; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += tmp[lim(y, 0, GH - 1) * GW + x];
      for (let y = 0; y < GH; y++) { a[y * GW + x] = s / n; s += tmp[Math.min(GH - 1, y + r + 1) * GW + x] - tmp[Math.max(0, y - r) * GW + x]; }
    }
    return a;
  };
  return ZONA_IDS.map((_, b) => { const a = new Float32Array(GN); for (let k = 0; k < GN; k++) a[k] = zg[k] === b ? 1 : 0; return caja(a, 8); });
})();
const PROPIO = new Float32Array(N); // cuánto pesa el bioma propio en el pixel (1 = adentro, 0,5 = en el borde)
{
  const w = new Float32Array(6);
  for (let y = 0; y < H; y++) {
    const fy = (y + 0.5) / 4 - 0.5, j = lim(Math.floor(fy), 0, GH - 2), v = lim(fy - j, 0, 1);
    for (let x = 0; x < W; x++) {
      const k = y * W + x, own = Z[k];
      const fx = (x + 0.5) / 4 - 0.5, i = lim(Math.floor(fx), 0, GW - 2), u = lim(fx - i, 0, 1), g = j * GW + i;
      const a00 = (1 - u) * (1 - v), a10 = u * (1 - v), a01 = (1 - u) * v, a11 = u * v;
      for (let b = 0; b < 6; b++) { const p = PESO[b]; w[b] = p[g] * a00 + p[g + 1] * a10 + p[g + GW] * a01 + p[g + GW + 1] * a11; }
      // pegado al agua y a la roca no se funde (el río y las crestas ya son el borde); a 15 px ya se funde entero, así
      // los pasos angostos entre dos crestas no quedan cortados en línea recta
      const apaga = lim((DBARR[k] - 3) / 12, 0, 1), f = apaga * (1 - w[own]);
      PROPIO[k] = 1 - f;
      let c = BASE[own];
      const q = f + 0.09 * (2 * ruido(x, y, 11, 31) - 1) + 0.04 * (2 * ruido(x, y, 4, 32) - 1);
      const paso = q < 0.16 ? 0 : q < 0.33 ? 0.25 : q < 0.6 ? 0.5 : 0.75;
      if (paso) {
        let sr = 0, sg = 0, sb = 0, sw = 0;
        for (let b = 0; b < 6; b++) if (b !== own && w[b] > 0) { sr += w[b] * R(BASE[b]); sg += w[b] * G(BASE[b]); sb += w[b] * B(BASE[b]); sw += w[b]; }
        if (sw > 0.001) c = mix(c, rgb(sr / sw, sg / sw, sb / sw), paso);
      }
      // manchas de luz (donde da el sol) y de sombra (hondonadas)
      const n = 0.75 * ruido(x, y, 60, 40 + own) + 0.25 * ruido(x, y, 14, 50 + own);
      if (n > 0.67) c = suma(c, TOQUE_LUZ[own]); else if (n < 0.31) c = suma(c, TOQUE_SOM[own]);
      if (T[k] === S.BOSQUE) c = mul(c, 0.7); // el piso del bosque cerrado del oeste
      col[k] = c;
    }
  }
}
log('1. base');

// ---------------------------------------------------------------------------------------------------------------------
// 2. Los adornos de cada bioma

const firmeK = (k) => T[k] === S.TIERRA || T[k] === S.BOSQUE;
const cripta = await load(join(J, 'calabozo/cripta/cripta.png'));
// Tierra Quemada: empedrado viejo (las piedras del calabozo del infierno) con grietas de lava que se abren hacia el
// volcán. Cerca del borde las piedras se van soltando y asoma la tierra quemada.
{
  const PIE = ['#3c262d', '#40282f', '#38232b'].map(hex), LUZP = hex('#4a2d32'), BRILLO = hex('#523439'), SOMB = hex('#2c1a25');
  const JUNTA = hex('#1a0d1a'), HONDA = hex('#130610'), LAVA = ['#ffd25a', '#ff8a2a', '#d3330e', '#95291c', '#6b1e16'].map(hex);
  const V = voronoi(11, 101, 1.25), [vx, vy] = PUNTOS.infierno;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (Z[k] !== QU || !firmeK(k)) continue;
    const s = V.en(x, y), sk = lim(Math.round(s.y), 0, H - 1) * W + lim(Math.round(s.x), 0, W - 1);
    const queda = Z[sk] === QU ? (PROPIO[sk] - 0.5) / 0.32 : 0;
    if (hh(s.i, s.j, 103) > queda) continue; // esta piedra se soltó
    const dvx = x - vx, dvy = y - vy, hondo = lim((700 - Math.sqrt(dvx * dvx + dvy * dvy)) / 500, 0, 1);
    const lv = 0.6 * ruido(x, y, 90, 111) + 0.4 * ruido(x, y, 37, 112) - (0.73 - 0.11 * hondo);
    let c;
    if (s.borde < 1.3) { // junta entre piedras: lava si la toca, si no, sombra
      if (lv > 0) c = s.borde < 0.55 && lv > 0.05 ? LAVA[0] : lv > 0.03 ? LAVA[1] : LAVA[2];
      else c = hh(x, y, 104) < 0.15 ? HONDA : JUNTA;
    } else {
      const dy = y + 0.5 - s.y, t = hh(s.i, s.j, 105);
      if (lv > 0 && s.borde < 2.6) c = LAVA[lv > 0.04 ? 3 : 4]; // la piedra se pone roja al lado de la lava
      else c = dy < -11 * 0.26 ? (s.borde > 3.5 && hh(x + 7, y, 106) < 0.4 ? BRILLO : LUZP) : dy > 11 * 0.3 ? SOMB : PIE[Math.floor(t * 3)];
      if (lv > 0.02 && hh(x * 3, y, 107) < 0.012) c = LAVA[1]; // chispa suelta
    }
    col[k] = c;
  }
}
// Cementerio de los Faroles: losas redondeadas de piedra gris hundidas en el pasto, como pasaderas, más juntas en
// algunos manchones: canto de arriba al sol, de abajo en sombra, musgo en las orillas y sombrita en el pasto.
{
  const PIEDRA = ['#6e7472', '#7a807d', '#666c6a'].map(hex), LUZL = hex('#949a95'), CANTO = hex('#4a5452'), MUSGO = ['#2c5446', '#386650'].map(hex);
  const ESTIRA = 1.3, V = voronoi(11, 121, ESTIRA);
  const hay = (s) => { // si la celda tiene losa: según el manchón y lo adentro del cementerio que esté
    const sk = lim(Math.round(s.y), 0, H - 1) * W + lim(Math.round(s.x), 0, W - 1);
    if (Z[sk] !== CE) return false;
    const dens = lim((0.65 * ruido(s.x, s.y, 70, 122) + 0.35 * ruido(s.x, s.y, 23, 123) - 0.47) * 3.2, 0, 0.75) * lim((PROPIO[sk] - 0.55) / 0.3, 0, 1);
    return hh(s.i, s.j, 124) < dens;
  };
  const piedra = (x, y) => { // la losa de este pixel (redonda: el círculo de la celda recortado por sus vecinas), o -1
    const s = V.en(x, y), dx = x + 0.5 - s.x, dy = (y + 0.5 - s.y) * ESTIRA;
    if (s.borde < 1.6 || dx * dx + dy * dy > 4.8 * 4.8 || !hay(s)) return -1;
    return s.j * 100000 + s.i;
  };
  for (let y = 1; y < H - 2; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (Z[k] !== CE || !firmeK(k)) continue;
    const p = piedra(x, y);
    if (p >= 0) {
      let c = PIEDRA[Math.floor(hh(p, 7, 125) * 3)];
      if (piedra(x, y - 1) !== p) c = LUZL; else if (piedra(x, y + 1) !== p) c = CANTO; // los cantos
      else if (hh(x * 5, y, 126) < 0.05 || ((piedra(x - 1, y) !== p || piedra(x + 1, y) !== p) && hh(x, y * 3, 127) < 0.35)) c = MUSGO[hh(x, y, 128) < 0.5 ? 0 : 1];
      col[k] = c;
    } else if (piedra(x, y - 1) >= 0 || piedra(x, y - 2) >= 0) col[k] = mul(col[k], 0.74); // sombrita bajo la losa
  }
}
// Bosque de Bruma, hecho ciénaga: claros más secos, barro mojado en las hondonadas, el anillo de hongos marcado en el
// pasto y el atrio de piedras delante de la capilla.
{
  const SECO1 = hex('#4f6b47'), SECO2 = hex('#486447'), BARRO = ['#2e3a28', '#34432e'].map(hex), BRILLO = hex('#4a5a40');
  const enClaro = new Uint8Array(N);
  for (const C of BRUMA.claros) for (let y = Math.floor(C.y - C.ry - 8); y <= C.y + C.ry + 8; y++) for (let x = Math.floor(C.x - C.rx - 8); x <= C.x + C.rx + 8; x++) {
    // la orilla del claro se mueve con ruido: que no quede una elipse perfecta
    const k = y * W + x, px = x + 0.5 + 9 * (2 * ruido(x, y, 26, 139) - 1), py = y + 0.5 + 6 * (2 * ruido(x, y, 26, 140) - 1);
    if (enPoza(C, px, py, 18)) enClaro[k] = 2; else if (enPoza(C, px, py) && !enClaro[k]) enClaro[k] = 1;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (Z[k] !== BR || !firmeK(k)) continue;
    if (enClaro[k]) { col[k] = enClaro[k] === 2 ? SECO1 : mix(col[k], SECO2, 0.6); continue; }
    const wet = 0.7 * ruido(x, y, 30, 131) + 0.3 * ruido(x, y, 9, 132);
    if (wet > 0.77 && PROPIO[k] > 0.6) col[k] = wet > 0.82 && hh(x * 5, y, 133) < 0.05 ? BRILLO : BARRO[wet > 0.8 ? 0 : 1];
  }
  for (const C of BRUMA.claros.filter((c) => c.anillo)) for (let y = Math.floor(C.y - 30); y <= C.y + 30; y++) for (let x = Math.floor(C.x - 46); x <= C.x + 46; x++) {
    const dx = (x - C.x) / 34, dy = (y - C.y) / 22, e = Math.sqrt(dx * dx + dy * dy);
    if (Math.abs(e - 1) < 0.13 && hh(x, y, 134) < 0.75) col[y * W + x] = hh(x * 3, y, 135) < 0.5 ? hex('#1f3a24') : hex('#2b4a2a');
  }
  if (BRUMA.capilla) { // atrio: piedras hundidas en el musgo, más sueltas hacia afuera
    const {x: cx, y: cy} = BRUMA.capilla, V = voronoi(6, 136), PIEDRA = ['#6b6f62', '#585d50', '#7d8272'].map(hex), JUNTA = hex('#3c4236');
    for (let y = cy + 2; y <= cy + 30; y++) for (let x = cx - 46; x <= cx + 46; x++) {
      const k = y * W + x, dx = (x - cx) / 44, dy = (y - cy - 12) / 16, e = Math.sqrt(dx * dx + dy * dy);
      if (e > 1.15 || !firmeK(k) || Z[k] !== BR) continue;
      const s = V.en(x, y);
      if (hh(s.i, s.j, 137) > 1.35 - e) continue;
      col[k] = s.borde < 1 ? JUNTA : y + 0.5 - s.y < -1.5 ? PIEDRA[2] : PIEDRA[hh(s.i, s.j, 138) < 0.5 ? 0 : 1];
    }
  }
}
// Ruinas Hundidas: patios de losas que se deshacen hacia afuera; bajo el patio de las columnas, un círculo de piedra.
{
  const LOSA = ['#c7cede', '#a9b3c9', '#929bbb', '#7d86a8'].map(hex), LOSA_SOMBRA = hex('#565d82'), LOSA_BRILLO = hex('#e2e6ef');
  const JUNTA = hex('#2c4632'), MUSGO = ['#4f7a42', '#6c9450'].map(hex);
  const enRuinas = (k) => Z[k] === RU && firmeK(k);
  // filas de losas de 7 px de alto y 12 de ancho, corridas en cada fila; más enteras al centro del patio
  const filas = (Pt, sem) => {
    for (let y = Math.floor(Pt.y - Pt.ry - 8); y <= Pt.y + Pt.ry + 8; y++) {
      const fila = Math.floor(y / 7), off = Math.floor(hh(fila, 77, sem) * 12), by = y - fila * 7;
      for (let x = Math.floor(Pt.x - Pt.rx - 10); x <= Pt.x + Pt.rx + 10; x++) {
        const k = y * W + x;
        if (!enRuinas(k)) continue;
        const c0 = Math.floor((x + off) / 12), bx = x + off - c0 * 12, cx = c0 * 12 - off + 6, cy = fila * 7 + 3;
        const dx = (cx - Pt.x) / Pt.rx, dy = (cy - Pt.y) / Pt.ry, e = Math.sqrt(dx * dx + dy * dy);
        const queda = e < 0.55 ? 0.9 : 1.2 - e * 0.9 + 0.35 * (ruido(cx, cy, 30, sem) - 0.5);
        if (hh(c0 * 3 + 11, fila * 7, sem) > queda) continue;
        const t = hh(c0, fila + 500, sem), c = LOSA[Math.min(3, Math.floor(t * 3.2 + e * 0.8))];
        if (by === 6 || bx === 11) col[k] = JUNTA;
        else if (by === 5 || bx === 10) col[k] = LOSA_SOMBRA;
        else if (by === 0) col[k] = t < 0.35 ? LOSA_BRILLO : LOSA[0];
        else if (hh(x * 7, y * 3 + c0, sem) < 0.06 + e * 0.12) col[k] = MUSGO[hh(x, y, sem) < 0.5 ? 0 : 1];
        else col[k] = c;
      }
    }
  };
  // el círculo: un disco al centro y tres anillos de losas con las juntas corridas, un cordón de piedra oscura afuera
  // (las columnas quedan encima del anillo de afuera) y losas sueltas que se pierden en el musgo
  const circulo = (Pt) => {
    filas({x: Pt.x, y: Pt.y, rx: 89, ry: 54}, 145); // primero las losas sueltas de alrededor; el círculo queda encima
    const RX = 66, RY = 40, ANILLOS = [0.3, 0.56, 0.8, 1], SEG = [1, 9, 14, 20, 34], RMED = (RX + RY) / 2;
    const x0 = Math.floor(Pt.x - RX * 1.1), x1 = Math.ceil(Pt.x + RX * 1.1), y0 = Math.floor(Pt.y - RY * 1.1), y1 = Math.ceil(Pt.y + RY * 1.1);
    const ww = x1 - x0 + 3, alto = y1 - y0 + 3, junta = new Uint8Array(ww * alto), pieza = new Int32Array(ww * alto).fill(-1);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const dx = (x + 0.5 - Pt.x) / RX, dy = (y + 0.5 - Pt.y) / RY, e = Math.sqrt(dx * dx + dy * dy), q = (y - y0 + 1) * ww + (x - x0 + 1);
      if (e >= 1.08) continue;
      let a = 0; while (a < 4 && e >= ANILLOS[a]) a++; // 0 el disco, 1 a 3 los anillos, 4 el cordón
      const lado = a === 0 ? 0 : (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI) * SEG[a] + a * 0.37, s = Math.floor(lado);
      pieza[q] = a * 100 + (s % SEG[a]);
      if (a > 0 && (lado - s) * (2 * Math.PI * e * RMED) / SEG[a] < 1) junta[q] = 1;
      if (a > 0 && (e - ANILLOS[a - 1]) * RMED < 1) junta[q] = 1;
      if (a === 0 && Math.abs(e - 0.17) * RMED < 0.6) junta[q] = 1; // un aro tallado en el disco
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = y * W + x, q = (y - y0 + 1) * ww + (x - x0 + 1);
      if (pieza[q] < 0 || !enRuinas(k)) continue;
      const p = pieza[q], a = Math.floor(p / 100);
      if (a === 3 && hh(p, 5, 141) < 0.16) continue; // losa que falta: asoma el musgo
      const dx = (x + 0.5 - Pt.x) / RX, dy = (y + 0.5 - Pt.y) / RY, e = Math.sqrt(dx * dx + dy * dy);
      if (junta[q]) { col[k] = hh(x, y, 143) < 0.12 + e * 0.3 ? MUSGO[0] : JUNTA; continue; }
      const arriba = junta[q - ww - 1] || junta[q - ww] || pieza[q - ww] !== p, abajo = junta[q + ww + 1] || junta[q + ww] || pieza[q + ww] !== p;
      if (a === 4) col[k] = arriba ? LOSA[1] : abajo ? JUNTA : hh(p, 7, 142) < 0.5 ? LOSA[3] : LOSA_SOMBRA; // el cordón, más oscuro
      else col[k] = arriba ? LOSA_BRILLO : abajo ? LOSA_SOMBRA : LOSA[Math.min(2, Math.floor(hh(p, 9, 144) * 2 + e * 0.9))];
    }
  };
  for (const Pt of RUINAS.patios) if (Pt.tipo !== 'columnas') filas(Pt, Math.round(Pt.x));
  if (RUINAS.arco) filas({x: RUINAS.arco.x, y: RUINAS.arco.y + 6, rx: 46, ry: 26}, 146);
  const Pc = RUINAS.patios.find((p) => p.tipo === 'columnas');
  if (Pc) circulo(Pc);
}
log('2. adornos de bioma');

// ---------------------------------------------------------------------------------------------------------------------
// 3. Las Afueras: el pasto de La Plaza; delante del portón, una explanada empedrada que se deshace en el pasto

const EMPEDRADO = (() => {
  const V = voronoi(5, 151), PIEDRA = ['#c8b68e', '#bba77f', '#ad9a74'].map(hex), BRILLO = hex('#dccaa2'), JUNTA = hex('#7d6b52');
  return (x, y) => { const s = V.en(x, y); return s.borde < 0.9 ? JUNTA : y + 0.5 - s.y < -1.2 ? BRILLO : PIEDRA[Math.floor(hh(s.i, s.j, 152) * 3)]; };
})();
{
  const cx = PORTON.x + PORTON.w / 2, cy = MURALLA_Y, V = voronoi(5, 151);
  for (let y = cy - 30; y < cy; y++) for (let x = cx - 50; x <= cx + 50; x++) {
    const k = y * W + x, dx = (x - cx) / 46, dy = (y - cy) / 26, e = Math.sqrt(dx * dx + dy * dy);
    if (e > 1.1 || T[k] > S.PLAYA) continue;
    const s = V.en(x, y);
    if (hh(s.i, s.j, 153) > 1.45 - e * 0.9) continue;
    col[k] = EMPEDRADO(x, y);
  }
}
log('3. afueras');

// ---------------------------------------------------------------------------------------------------------------------
// 4. El agua

const AGUAS = {
  1: {tonos: ['#5aa7c2', '#4a92ba', '#3d7fb0', '#346fa3'].map(hex), cortes: [5, 10, 16]},
  2: {tonos: ['#58a3bf', '#4a90b9', '#3d7fb0', '#2c5f8c', '#265381'].map(hex), cortes: [6, 16, 40, 80]},
  3: {tonos: ['#4f9bbd', '#3f86b5', '#336fa2', '#2c5f8c', '#244f7c', '#1d4270'].map(hex), cortes: [6, 16, 34, 70, 120]},
  4: {tonos: ['#3b5e40', '#2f4e36', '#25402f', '#1e3328'].map(hex), cortes: [4, 9, 16]},
  5: {tonos: ['#4c9590', '#347479', '#285b66', '#1f4552'].map(hex), cortes: [4, 10, 20]},
};
const ESPUMA = [0, hex('#d8eef0'), hex('#d8eef0'), hex('#e2f3f5'), hex('#93c08a'), hex('#a8dcd2')], ESPUMA2 = hex('#9fd0e4');
const LENTEJA = ['#5f8a34', '#86ac44', '#a8c459'].map(hex), ARENA_LAGO = hex('#cdb98a');
const tonoAgua = (k, x, y) => {
  const A = AGUAS[TIPO[k]], d = HOND[k] + 2.5 * (2 * ruido(x, y, 22, 161) - 1);
  let i = 0; while (i < A.cortes.length && d >= A.cortes[i]) i++;
  return [A.tonos[i], i];
};
{
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (!esAgua(k)) continue;
    const tp = TIPO[k], d = HOND[k];
    let [c, i] = tonoAgua(k, x, y);
    if (d < 1.5 && ruido(x, y, 6, 162) > 0.35) c = ESPUMA[tp]; // espuma en la orilla, a manchas
    if (tp === 3) {
      // una segunda línea de espuma que viene entrando, y franjas de ola mar adentro
      if (Math.abs(d - 5 - 2 * ruido(x, y, 40, 163)) < 0.55 && ruido(x, y, 9, 164) > 0.45) c = ESPUMA2;
      else if (d > 22) {
        const yy = y + Math.floor(8 * ruido(x, y, 90, 165)), fila = Math.floor(yy / 15), r = yy - fila * 15;
        const tramo = (x + fila * 7) % 29 < 7 + 6 * ruido(x, y, 50, 166);
        if (tramo && r === 0) c = mul(c, 1.2); else if (tramo && r === 1) c = mul(c, 0.84);
      }
    }
    if (tp === 2 && d > 9) { // rayitas de viento sueltas en el lago, que no quede plano
      const cx = Math.floor(x / 13), cy = Math.floor(y / 7), rx = x - cx * 13, ox = Math.floor(hh(cx, cy, 171) * 9);
      if (hh(cx, cy, 170) < 0.3 && y - cy * 7 === Math.floor(hh(cx, cy, 172) * 6) && rx >= ox && rx < ox + 3) c = mul(c, 1.2);
    }
    if (tp === 4) { // lenteja de agua: se junta en la orilla, a manchas
      const lent = ruido(x, y, 7, 167) + (3 - i) * 0.09;
      if (i <= 1 && lent > 0.84 && hh(x, y, 168) < 0.85) c = LENTEJA[lent > 0.9 ? 2 : hh(x * 3, y, 169) < 0.5 ? 0 : 1];
    }
    col[k] = c;
  }
  // el río corre: hebras claras a lo largo del cauce
  const rr = rng(171), C = CURVAS.rio;
  for (let m = 2; m < C.length - 2; m++) {
    if (rr() > 0.4) continue;
    const dx = C[m + 1][0] - C[m - 1][0], dy = C[m + 1][1] - C[m - 1][1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    const o = (rr() * 2 - 1) * 11, largo = 4 + Math.floor(rr() * 6);
    for (let s = 0; s < largo; s++) {
      const x = Math.round(C[m][0] - uy * o + ux * s), y = Math.round(C[m][1] + ux * o + uy * s), k = y * W + x;
      if (k >= 0 && k < N && esAgua(k) && TIPO[k] === 1 && HOND[k] >= 4) col[k] = mul(col[k], 1.22);
    }
  }
  // la orilla: línea mojada, después barro o arena que se mete en el pasto a manchas; la playa junto al mar
  const ORILLA = [hex('#8f7f4f'), hex('#8f7f4f'), hex('#24362f'), hex('#2e3a26'), hex('#b5ad86'), hex('#2a1e22')];
  const ARENA = hex('#e3cb8f'), ARENA_MOJADA = hex('#c8b07a'), GRANO = hex('#cdb37a'), CONCHA = hex('#f6efe2');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, t = T[k];
    if (t === S.PLAYA) {
      let c = SECO[k] < 4 + 1.5 * ruido(x, y, 12, 172) ? ARENA_MOJADA : ARENA;
      if (c === ARENA && hh(x, y, 173) < 0.04) c = GRANO; else if (hh(x, y, 174) < 0.0025) c = CONCHA;
      col[k] = c; continue;
    }
    if (t !== S.TIERRA && t !== S.BOSQUE) continue;
    const d = SECO[k];
    if (d > 7) continue;
    const z = Z[k], orilla = z === PR && x > 2250 ? ARENA_LAGO : ORILLA[z];
    if (d <= 1.2) col[k] = mul(orilla, 0.72);
    else if (d <= 3 + 2 * ruido(x, y, 10, 175)) col[k] = orilla;
    else if (d <= 5.5 + 1.5 * ruido(x, y, 10, 176) && ruido(x, y, 4, 177) > 0.5) col[k] = mix(col[k], orilla, 0.5);
  }
  // juncos en las orillas de la Bruma (del río y de las charcas), en matas
  const JUNCO = ['#3f5a2c', '#5a7a38', '#76964a'].map(hex), ESPIGA = ['#4a2e1c', '#6b4228'].map(hex);
  for (let gy = 0; gy < H; gy += 6) for (let gx = 0; gx < W; gx += 6) {
    const x = gx + Math.floor(hh(gx, gy, 181) * 6), y = gy + Math.floor(hh(gx, gy, 182) * 6), k = y * W + x;
    if (y >= H || Z[k] !== BR || T[k] !== S.TIERRA || SECO[k] < 1 || SECO[k] > 3.5) continue;
    if (hh(gx, gy, 183) > 0.55 || ruido(x, y, 40, 184) < 0.4) continue;
    for (let j = 0; j < 3; j++) {
      const jx = x + j * 2 - 2, alto = 4 + Math.floor(hh(x, j, 185) * 5), c = JUNCO[Math.floor(hh(x + j, y, 186) * 3)];
      for (let q = 0; q < alto; q++) { const kk = (y - q) * W + jx + (q > alto - 2 && j === 0 ? -1 : 0); if (kk > 0) col[kk] = c; }
      if (hh(jx, y, 187) < 0.45) { col[(y - alto) * W + jx] = ESPIGA[1]; col[(y - alto - 1) * W + jx] = ESPIGA[0]; col[(y - alto - 2) * W + jx] = ESPIGA[0]; }
    }
  }
  // nenúfares: en las orillas del lago, en las pozas de las Ruinas y en las charcas
  const HOJA = {2: ['#4f8a46', '#7cb85a'], 4: ['#3f6f38', '#6a9a48'], 5: ['#4f8a46', '#7cb85a']}, FLOR = {2: '#f0b6c8', 4: '#e8e0b0', 5: '#f0b6c8'};
  for (let gy = 0; gy < H; gy += 10) for (let gx = 0; gx < W; gx += 10) {
    const x = gx + 3 + Math.floor(hh(gx, gy, 191) * 4), y = gy + 3 + Math.floor(hh(gx, gy, 192) * 4), k = y * W + x;
    if (y >= H - 3 || !esAgua(k)) continue;
    const tp = TIPO[k], d = HOND[k];
    if (!HOJA[tp] || d < 4 || (tp === 2 && d > 14) || (tp !== 2 && d > 9)) continue;
    if (hh(gx, gy, 193) > (tp === 2 ? 0.2 : 0.35) || (tp === 2 && ruido(x, y, 70, 194) < 0.5)) continue;
    const hoja = HOJA[tp].map(hex);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if ((dx / 3.4) * (dx / 3.4) + (dy / 2.4) * (dy / 2.4) > 1 || (dx > 0 && dy === 0)) continue;
      const kk = (y + dy) * W + x + dx;
      if (esAgua(kk)) col[kk] = hoja[dy < 0 && dx < 1 ? 1 : 0];
    }
    if (hh(gx, gy, 195) < 0.4) col[(y - 1) * W + x - 1] = hex(FLOR[tp]);
  }
}
log('4. agua');

// ---------------------------------------------------------------------------------------------------------------------
// 5. La roca

// cuánta roca hay de cada pixel hacia abajo (la cara del acantilado son los últimos 32 a 40 px) y cuánto suelo hay
// de cada pixel hacia arriba hasta la roca (la sombra al pie)
const SUR = new Uint16Array(N), ARRIBA = new Uint16Array(N);
for (let x = 0; x < W; x++) {
  let run = 0;
  for (let y = H - 1; y >= 0; y--) { const k = y * W + x; run = T[k] === S.ROCA ? run + 1 : 0; SUR[k] = run; }
  run = 999;
  for (let y = 0; y < H; y++) { const k = y * W + x; run = T[k] === S.ROCA ? 0 : Math.min(999, run + 1); ARRIBA[k] = run; }
}
const caraAlto = (x) => 32 + Math.round(8 * ruido(x, 0, 50, 201));
const CASCADA = {x: 1370, ancho: 11};
{
  const GRIS = {arriba: ['#a49b8a', '#8b8273', '#6f6759'], labio: '#b4ab98', cara: ['#796f63', '#675e54', '#564f47', '#463f39'], grieta: '#5c554a'};
  const VOLC = {arriba: ['#6a5a5a', '#574a4b', '#463b3d'], labio: '#776565', cara: ['#544546', '#47393b', '#3a2f31', '#2c2326'], grieta: '#3a2f31'};
  const NEGRA = {arriba: ['#3e3438', '#2c2428', '#1f191c'], labio: '#4a3f44', cara: ['#2a2226', '#221c1f', '#1a1518', '#120e10'], grieta: '#151012'};
  const P3 = [GRIS, VOLC, NEGRA].map((p) => ({arriba: p.arriba.map(hex), labio: hex(p.labio), cara: p.cara.map(hex), grieta: hex(p.grieta)}));
  const V = voronoi(26, 202, 1.3), [cvx, cvy] = [2780, 190];
  const hR = (k) => Math.min(16, DROCA[k]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (T[k] !== S.ROCA) continue;
    // de qué roca: negra donde la lava toca el agua, volcánica alrededor del cono, gris en el resto
    const dvx = x - cvx, dvy = y - cvy, volc = lim((560 - Math.sqrt(dvx * dvx + dvy * dvy)) / 220, 0, 1);
    const Pr = ALAVA[k] < 30 && SECO[k] < 30 ? P3[2] : volc > 0.5 + 0.2 * (ruido(x, y, 30, 203) - 0.5) ? P3[1] : P3[0];
    const alto = caraAlto(x), sur = SUR[k];
    let c;
    if (sur <= alto && y + sur < H) {
      // la cara: más oscura abajo, con vetas verticales que se cortan y alguna repisa
      if (sur === alto || k < W || T[k - W] !== S.ROCA) c = Pr.labio; // el canto de arriba agarra la luz
      else {
        const f = sur / alto, v = ruido(x, 0, 5, 204), corta = ruido(x, y, 9, 205) > 0.35;
        c = Pr.cara[f < 0.15 ? 3 : f < 0.5 ? 2 : f < 0.85 ? 1 : 0];
        if (corta && v < 0.22) c = Pr.cara[Math.min(3, (f < 0.5 ? 3 : 2))];
        else if (corta && v > 0.8 && f > 0.3) c = Pr.cara[0];
        if (sur % 13 === 0 && ruido(x, y, 20, 206) > 0.55) c = Pr.cara[3];
        if (sur === alto - 1) c = Pr.cara[0];
      }
      if (Math.abs(x - CASCADA.x) <= CASCADA.ancho && y < 200) { // la cascada baja por la cara
        const s = hh(x, 0, 207), borde = Math.abs(x - CASCADA.x) === CASCADA.ancho;
        c = borde ? hex('#4d8fbf') : (y + Math.floor(s * 20)) % 9 < 2 ? hex('#ffffff') : s < 0.33 ? hex('#e9f6fa') : s < 0.66 ? hex('#a9d8ec') : hex('#6fb4d6');
        if (sur === alto) c = hex('#ffffff');
      }
    } else {
      // arriba: luz desde arriba a la izquierda según la pendiente, y placas de roca con grietas sueltas
      const kA = lim(y + 2, 0, H - 1) * W + lim(x + 2, 0, W - 1), kB = lim(y - 2, 0, H - 1) * W + lim(x - 2, 0, W - 1);
      const L = hR(kA) - hR(kB);
      c = Pr.arriba[L > 1.5 ? 0 : L < -1.5 ? 2 : 1];
      const s = V.en(x, y);
      if (s.borde < 1 && ruido(x, y, 40, 208) > 0.45) c = Pr.grieta;
      else if (s.borde < 2 && ruido(x, y, 40, 208) > 0.45 && y + 0.5 > s.y) c = Pr.arriba[0];
      if (y < 200 && Math.abs(x - CASCADA.x) < 24) { // el arroyo que baja de los montes y se abre en la cascada
        const labio = sur - alto, va = lim(labio / 20, 0, 1), dx = Math.abs(x - CASCADA.x - Math.round(3 * (2 * ruido(0, y, 30, 210) - 1) * va));
        const ancho = 7 + Math.round(lim(6 - labio, 0, 6) * 0.67);
        if (dx <= ancho) c = (y + Math.floor(hh(x, 0, 211) * 20)) % 10 === 0 ? hex('#a9d8ec') : dx >= ancho - 1 ? hex('#3d7fb0') : hex('#4a92ba');
        else if (dx === ancho + 1) c = hex('#4f483f'); // la orilla mojada
      }
    }
    col[k] = c;
  }
  // espuma al pie de la cascada
  for (let y = 40; y < 200; y++) for (let x = CASCADA.x - 18; x <= CASCADA.x + 18; x++) {
    const k = y * W + x;
    if (!esAgua(k) || ARRIBA[k] > 16) continue;
    col[k] = ruido(x, y, 4, 209) > 0.42 - ARRIBA[k] * 0.02 ? hex('#e9f6fa') : hex('#bfe3f0');
  }
}
log('5. roca');

// ---------------------------------------------------------------------------------------------------------------------
// 6. La lava

{
  const BORDE = hex('#572323'), ROJO = hex('#d3330e'), NARANJA = hex('#f2400a'), CLARO = hex('#fa791f'), AMARILLO = hex('#fd9830');
  const VIVO = hex('#feb245'), COSTRA = ['#3c262d', '#4a2d32'].map(hex), V = voronoi(30, 211, 1.2), V2 = hex('#fbbc53');
  const QUEMA = hex('#3a1f22'), QUEMA2 = hex('#4a2a2a');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (T[k] === S.LAVA) {
      const d = DLAVA[k] + 1.2 * (2 * ruido(x, y, 9, 212) - 1), mar = x > 2930 && y < 720;
      let c = d < 1.5 ? BORDE : d < 3 ? ROJO : d < 6 ? NARANJA : d < 10 ? CLARO : AMARILLO;
      if (mar && d >= 7) { // el mar de lava: placas de costra flotando, con las grietas encendidas
        const s = V.en(x, y);
        if (s.borde < 2.2) c = s.borde < 1 ? VIVO : CLARO;
        else if (hh(s.i, s.j, 213) < 0.55) c = y + 0.5 - s.y < -6 ? COSTRA[1] : COSTRA[0];
        else c = ruido(x, y, 16, 214) > 0.62 ? VIVO : NARANJA;
      } else if (!mar && d >= 8 && ruido(x, y, 12, 215) > 0.66) c = VIVO;
      col[k] = c;
    } else if (T[k] === S.TIERRA || T[k] === S.BOSQUE || T[k] === S.CAMINO) {
      const d = ALAVA[k]; // la tierra quemada alrededor de la lava
      if (d <= 2.5) col[k] = QUEMA; else if (d <= 4.5 && hh(x, y, 216) < 0.5) col[k] = QUEMA2;
    }
  }
  // la lava corre: hebras amarillas a lo largo del río de lava
  const rr = rng(217), C = CURVAS.lavaRio;
  for (let m = 2; m < C.length - 2; m++) {
    if (rr() > 0.5) continue;
    const dx = C[m + 1][0] - C[m - 1][0], dy = C[m + 1][1] - C[m - 1][1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    const o = (rr() * 2 - 1) * 8, largo = 4 + Math.floor(rr() * 5);
    for (let s = 0; s < largo; s++) {
      const x = Math.round(C[m][0] - uy * o + ux * s), y = Math.round(C[m][1] + ux * o + uy * s), k = y * W + x;
      if (k >= 0 && k < N && T[k] === S.LAVA && DLAVA[k] >= 5) col[k] = V2;
    }
  }
}
log('6. lava');

// ---------------------------------------------------------------------------------------------------------------------
// 7. La muralla, vista en 3/4: la tapa arriba y la cara de hiladas abajo; el portón es un paso empedrado que se
// pierde en la sombra

const ABRE0 = PORTON.x, ABRE1 = PORTON.x + PORTON.w;
{
  const TAPA = 10, CLARA = hex('#c7cfdd'), PIEDRA = hex('#92a1b9'), PIEDRA2 = hex('#a3b0c6'), MEDIA = hex('#657392'), OSCURA = hex('#3a4466');
  const BORDE = hex('#424c6e'), MORTERO = hex('#262b44'), LADRILLO = ['#657392', '#6c7a98', '#5e6b8a'].map(hex);
  const MUSGO = ['#4f7a42', '#386650', '#2c5446'].map(hex);
  for (let y = MURALLA_Y; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, yy = y - MURALLA_Y;
    if (x >= ABRE0 && x < ABRE1) { // el paso del portón
      const f = lim((y - MURALLA_Y) / 50, 0, 1);
      col[k] = mul(EMPEDRADO(x, y), f < 0.2 ? 1 : f < 0.45 ? 0.7 : f < 0.7 ? 0.45 : 0.28);
      continue;
    }
    if (T[k] !== S.MURO) continue;
    let c;
    if (x === ABRE0 - 1 || x === ABRE0 - 2) c = yy < TAPA ? MEDIA : OSCURA; // el canto de la izquierda mira al este: sombra
    else if (x === ABRE1 || x === ABRE1 + 1) c = yy < TAPA ? CLARA : PIEDRA; // el de la derecha mira al oeste: luz
    else if (yy < TAPA) c = yy === 0 ? CLARA : yy === TAPA - 1 ? BORDE : (x + (yy < 5 ? 0 : 7)) % 14 === 0 ? MEDIA : hh(x / 14 | 0, yy < 5 ? 0 : 1, 221) < 0.3 ? PIEDRA2 : PIEDRA;
    else {
      const f = yy - TAPA, hilada = Math.floor(f / 7), r = f - hilada * 7, off = hilada % 2 ? 9 : 0, bx = (x + off) % 18;
      c = r === 6 || bx === 0 ? MORTERO : r === 0 ? PIEDRA : bx === 17 || r === 5 ? OSCURA : LADRILLO[Math.floor(hh((x + off) / 18 | 0, hilada, 222) * 3)];
    }
    // musgo en la muralla del Cementerio: manchas en la tapa y chorreones por la cara
    if (Z[(MURALLA_Y - 12) * W + x] === CE) {
      if (yy < TAPA && ruido(x, y, 12, 223) > 0.55) c = MUSGO[(x + yy) % 3 === 0 ? 1 : 0];
      else if (yy >= TAPA) {
        const largo = hh(x >> 1, 0, 224) < 0.35 ? Math.floor(3 + 12 * hh(x >> 1, 1, 225)) : 0;
        if (yy - TAPA < largo) c = MUSGO[yy - TAPA > largo * 0.6 ? 2 : 1];
      }
    }
    col[k] = c;
  }
}
log('7. muralla');

// ---------------------------------------------------------------------------------------------------------------------
// 8. Los caminos: un material por bioma, con el borde de La Plaza (entra un pixel en tramos de 3 de cada 6), línea,
// sombra adentro y pasto claro afuera; piedritas sueltas al lado. Las sendas se pierden a ratos en el pasto.

const dCam = campo(Object.values(CURVAS.caminos), 20, 1, W, H);
const MAT = (() => {
  const LJ = hex('#5f6650'), LB = hex('#d2d1bc'), LS = ['#c4c3ae', '#b4b39d', '#a6a58e'].map(hex);
  const losa = (x, y) => { // losas viejas: filas de 7 px, losas de 12 corridas
    const fila = Math.floor(y / 7), off = Math.floor(hh(fila, 3, 231) * 12), by = y - fila * 7, c0 = Math.floor((x + off) / 12), bx = x + off - c0 * 12;
    return by === 6 || bx === 11 ? LJ : by === 0 ? LB : LS[Math.floor(hh(c0, fila, 232) * 3)];
  };
  const Vb = voronoi(7, 233), BJ = hex('#24131f'), BL = hex('#6e5a62'), BS = ['#5d4a52', '#54424a'].map(hex);
  const basalto = (x, y) => { const s = Vb.en(x, y); return s.borde < 1 ? BJ : y + 0.5 - s.y < -2 ? BL : BS[hh(s.i, s.j, 234) < 0.5 ? 0 : 1]; };
  const adoquin = (x, y) => { const t = Math.floor(hh(x >> 4, (y >> 4) + 900, 235) * 6), c = deHoja(cripta, 128 + (t % 2) * 16 + (x & 15), Math.floor(t / 2) * 16 + (y & 15)); return rgb(R(c) * 1.45 + 6, G(c) * 1.45 + 6, B(c) * 1.45 + 6); };
  const BA = hex('#6f6a44'), BB = hex('#857f52'), AR = hex('#f0b541');
  const barro = (x, y) => (ruido(x, y, 9, 236) > 0.7 ? BA : BB);
  const arena = () => AR;
  // la pieza de cada material (piedra, losa, baldosa o mancha) como un número de 0 a 1: donde se juntan dos biomas,
  // las piezas del vecino aparecen enteras sobre el camino propio, cada vez más hacia el otro lado
  const Ve = voronoi(5, 151), Va = voronoi(7, 302); // (las baldosas de la cripta son cuadradas: se cortan en trozos)
  const pieza = [
    (x, y) => { const s = Ve.en(x, y); return hh(s.i, s.j, 300); },
    (x, y) => ruido(x, y, 8, 301),
    (x, y) => { const s = Va.en(x, y); return hh(s.i, s.j, 307); },
    (x, y) => ruido(x, y, 8, 303),
    (x, y) => { const fila = Math.floor(y / 7), off = Math.floor(hh(fila, 3, 231) * 12); return hh(Math.floor((x + off) / 12), fila, 304); },
    (x, y) => { const s = Vb.en(x, y); return hh(s.i, s.j, 305); },
  ];
  // [relleno, línea, sombra, pasto de al lado] por bioma, en el orden de ZONA_IDS
  return [
    [EMPEDRADO, '#5c4a3a', '#9c8664', '#a4c443'],
    [arena, '#2a594f', '#bd6a62', '#c2c64a'],
    [adoquin, '#1f2a2a', '#5f6e6a', '#4f7f78'],
    [barro, '#1c2618', '#5e5a3c', '#5a7650'],
    [losa, '#26352a', '#86866a', '#5a8a56'],
    [basalto, '#1e1414', '#3e2a26', '#7a3a2a'],
  ].map(([f, l, s, r], i) => ({relleno: f, linea: hex(l), sombra: hex(s), pasto: hex(r), pieza: pieza[i]}));
})();
{
  // 1 camino o senda; 2 senda perdida en el pasto (sin borde, apenas pisada)
  const M = new Uint8Array(N);
  for (let k = 0; k < N; k++) {
    if (T[k] !== S.CAMINO) continue;
    const x = k % W, y = (k - x) / W;
    M[k] = dCam[k] >= 16.5 && ruido(x, y, 120, 241) > 0.6 ? 2 : 1;
  }
  const at = (k) => (k >= 0 && k < N ? M[k] : 0);
  const borde = new Uint8Array(N); // el borde ondulado de La Plaza: en tramos de 3 de cada 6 px el borde entra uno
  for (let k = 0; k < N; k++) {
    if (M[k] !== 1) continue;
    const x = k % W, y = (k - x) / W, orilla = at(k - 1) !== 1 || at(k + 1) !== 1 || at(k - W) !== 1 || at(k + W) !== 1;
    borde[k] = orilla && (x + y) % 6 < 3 ? 0 : 1;
  }
  const B1 = (k) => (k >= 0 && k < N ? borde[k] : 0);
  const esOrilla = (k) => B1(k) && (!B1(k - 1) || !B1(k + 1) || !B1(k - W) || !B1(k + W));
  // de qué bioma es el material de este pixel: el propio o, donde se juntan dos biomas, el del vecino, pieza por pieza
  // (con la misma mezcla de 68 px de la base, así el empedrado se va soltando y la arena entra entre las piedras)
  const matDe = (x, y, k, porPieza) => {
    const own = Z[k], fy = (y + 0.5) / 4 - 0.5, j = lim(Math.floor(fy), 0, GH - 2), v = lim(fy - j, 0, 1);
    const fx = (x + 0.5) / 4 - 0.5, i = lim(Math.floor(fx), 0, GW - 2), u = lim(fx - i, 0, 1), g = j * GW + i;
    let otro = -1, wo = 0.02;
    for (let b = 0; b < 6; b++) {
      if (b === own) continue;
      const p = PESO[b], wb = p[g] * (1 - u) * (1 - v) + p[g + 1] * u * (1 - v) + p[g + GW] * (1 - u) * v + p[g + GW + 1] * u * v;
      if (wb > wo) { wo = wb; otro = b; }
    }
    if (otro < 0) return own;
    return (porPieza ? MAT[otro].pieza(x, y) : hh((x / 6) | 0, (y / 6) | 0, 306)) < wo ? otro : own;
  };
  const rp = rng(242);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (!M[k] && !(T[k] <= S.PLAYA && (B1(k - 1) || B1(k + 1) || B1(k - W) || B1(k + W)))) continue;
    const m = MAT[matDe(x, y, k, B1(k) && !esOrilla(k))];
    if (B1(k)) {
      if (esOrilla(k)) {
        col[k] = m.linea;
        if (rp() < 0.03) { // una piedrita afuera del borde
          const ox = !B1(k - 1) ? -1 : !B1(k + 1) ? 1 : 0, oy = !B1(k - W) ? -1 : !B1(k + W) ? 1 : 0, dd = 2 + Math.floor(rp() * 3);
          const px = x + ox * dd, py = y + oy * dd, kk = py * W + px;
          if ((ox || oy) && kk > W && kk < N - W - 1 && T[kk] === S.TIERRA && !M[kk] && !M[kk + 1] && !M[kk + W]) { col[kk] = hex('#c9c2ad'); col[kk + 1] = hex('#a39c88'); col[kk + W] = hex('#6f6a5c'); col[kk + W + 1] = hex('#6f6a5c'); }
        }
      } else if ((esOrilla(k - 1) && !B1(k - 2)) || (esOrilla(k - W) && !B1(k - 2 * W))) col[k] = m.sombra;
      else col[k] = m.relleno(x, y);
    } else if (M[k] === 2) { // senda perdida: el pasto pisado, más oscuro, y a ratos asoma la tierra del camino
      const r = ruido(x, y, 7, 243);
      if (r > 0.38) col[k] = mix(col[k], m.sombra, r > 0.55 ? 0.3 : 0.16);
      if (hh(x, y, 244) < 0.05) col[k] = m.relleno(x, y);
    } else if (T[k] <= S.PLAYA && (B1(k - 1) || B1(k + 1) || B1(k - W) || B1(k + W))) col[k] = m.pasto;
  }
}
log('8. caminos');

// ---------------------------------------------------------------------------------------------------------------------
// 9. Los puentes, la calzada del lago y la sombra al pie de los acantilados

{
  const bruma = PUENTES.reduce((a, b) => (b.x < a.x ? b : a));
  for (const Pu of PUENTES) {
    const piedra = Pu === bruma, nx = -Pu.dy, ny = Pu.dx, LU = Pu.largo / 2 + 2, LV = Pu.ancho / 2;
    // n apunta hacia el lado que mira a la cámara (abajo): ahí se ve el costado del puente
    const sv = ny >= 0 ? 1 : -1;
    for (let y = Math.floor(Pu.y - 44); y <= Pu.y + 44; y++) for (let x = Math.floor(Pu.x - 44); x <= Pu.x + 44; x++) {
      const k = y * W + x, ex = x + 0.5 - Pu.x, ey = y + 0.5 - Pu.y, u = ex * Pu.dx + ey * Pu.dy, v = (ex * nx + ey * ny) * sv;
      if (Math.abs(u) > LU) continue;
      if (v > LV && v <= LV + 3 && esAgua(k)) { col[k] = mul(col[k], 0.72); continue; } // sombra del puente en el agua
      if (Math.abs(v) > LV) continue;
      let c;
      if (piedra) {
        if (Math.abs(v) > LV - 1) c = hex('#3b342e');
        else if (v > LV - 4) c = hex('#8a8174'); // el costado del pretil que mira a la cámara
        else if (Math.abs(v) > LV - 5) c = (Math.floor((u + 40) / 7) + (v > 0 ? 1 : 0)) % 2 ? hex('#c4bcab') : hex('#b3ab99');
        else if (Math.abs(v) > LV - 6) c = hex('#6f675c');
        else { // el piso de losas, con musgo en algunas juntas
          const fila = Math.floor(y / 6), off = (fila % 2) * 5, j = (x + off) % 10 === 0 || y % 6 === 0;
          c = j ? (hh(x, y, 251) < 0.3 ? hex('#4a5a40') : hex('#5a534a')) : ['#9d9483', '#8f8676', '#a9a090'].map(hex)[Math.floor(hh((x + off) / 10 | 0, fila, 252) * 3)];
        }
      } else {
        if (Math.abs(v) > LV - 1) c = hex('#3b2418');
        else if (Math.abs(v) > LV - 3) {
          const poste = (Math.floor(u + 40) % 11) < 3;
          c = poste ? (Math.abs(v) > LV - 2 ? hex('#6b4228') : hex('#8a5a34')) : v > 0 ? hex('#a87448') : hex('#c08a52');
        } else {
          const tabla = Math.floor(y / 4);
          c = y % 4 === 0 ? hex('#4a2e1c') : ['#b0804c', '#a07344', '#bd8d58'].map(hex)[Math.floor(hh(tabla, 7, 253) * 3)];
          if (y % 4 === 1 && hh(tabla, x >> 3, 254) < 0.25) c = mul(c, 1.1);
        }
      }
      col[k] = c;
    }
  }
  // la calzada: losas grises agrietadas, con un cordón más oscuro en los bordes y musgo en algunas juntas
  const [[x0, y0], [x1, y1]] = CALZADA, L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  for (let k = 0; k < N; k++) {
    if (T[k] !== S.CALZADA) continue;
    const x = k % W, y = (k - x) / W, v = -(x + 0.5 - x0) * uy + (y + 0.5 - y0) * ux, av = Math.abs(v);
    let c;
    if (av > 13) c = hex('#3d424a');
    else if (av > 11) c = v > 0 ? hex('#5a606a') : hex('#7a808a');
    else {
      const fila = Math.floor(y / 8), off = (fila % 2) * 6, bx = (x + off) % 12, by = y % 8, celda = ((x + off) / 12 | 0) * 31 + fila;
      if (bx === 0 || by === 0) c = hh(x, y, 261) < 0.22 ? hex('#4f7a42') : hex('#4d525a');
      else {
        c = ['#9aa0a8', '#8c929a', '#a6acb2'].map(hex)[Math.floor(hh(celda, 1, 262) * 3)];
        if (by === 1) c = mul(c, 1.1);
        const gx = hh(celda, 4, 266) < 0.5 ? bx : 12 - bx; // la grieta baja hacia un lado o hacia el otro
        if (hh(celda, 2, 263) < 0.16 && Math.abs(gx - 2 - by * (0.6 + hh(celda, 3, 264))) < 0.6) c = hex('#5a6068'); // grieta
      }
    }
    col[k] = c;
  }
  // sombra punteada al pie de cada acantilado (en el suelo, el agua y los caminos; no en la lava)
  for (let k = W; k < N; k++) {
    const a = ARRIBA[k];
    if (a === 0 || a > 9 || T[k] === S.ROCA || T[k] === S.LAVA || T[k] === S.MURO) continue;
    const x = k % W, y = (k - x) / W;
    if (a <= 2) col[k] = mul(col[k], 0.6);
    else if (a <= 5 + 3 * ruido(x, 0, 17, 265) && (x + y) % 2 === 0) col[k] = mul(col[k], 0.66);
  }
}
log('9. puentes, calzada y sombras');

// ---------------------------------------------------------------------------------------------------------------------
// 10. Los adornos sin choque del atlas, teñidos como el pasto donde caen; huesos y cascotes

{
  const TINTE = [
    null,
    (r, g, b) => [r * 1.04 + 14, g * 1.0 + 6, b * 0.8],
    (r, g, b) => [r * 0.55 + 12, g * 0.78 + 8, b * 0.82 + 26],
    (r, g, b) => { const m = (r + g + b) / 3; return [m * 0.4 + r * 0.2 + 10, m * 0.4 + g * 0.3 + 12, m * 0.4 + b * 0.24 + 10]; },
    (r, g, b) => [r * 0.32 + 30, g * 0.55 + 22, b * 0.5 + 48],
    (r, g, b) => { const m = (r + g + b) / 3; return [m * 0.5 + r * 0.4 + 44, m * 0.5 + g * 0.2 + 6, m * 0.4 + b * 0.2]; },
  ];
  // las flores y los sombreros de los hongos guardan su color (teñidos como el pasto se veían como cajitas grises);
  // solo cambian de tono: lilas en el Cementerio, apagadas en la Bruma, brasas en la Quemada
  const FLOR = [
    null,
    null,
    (r, g, b) => { const m = (r + g + b) / 3; return [m * 0.55 + r * 0.25 + 30, m * 0.55 + g * 0.2 + 25, m * 0.5 + b * 0.3 + 70]; },
    (r, g, b) => [r * 0.82, g * 0.86, b * 0.84],
    null,
    TINTE[5],
  ];
  const atlas = await load(join(P, 'atlas.png')), A = (await import(join(P, 'atlas.json'), {with: {type: 'json'}})).default;
  const pisaK = (k) => T[k] === S.TIERRA || T[k] === S.PLAYA || T[k] === S.BOSQUE;
  // verde: la tinta del pasto para las hojas (desde la fila desdeFila hacia abajo); flor: el tono para todo lo demás
  const pegar = (img, sx, sy, w, h, dx, dy, verde, flor = null, desdeFila = 0) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = dx + x, Y = dy + y; if (X < 0 || Y < 0 || X >= W || Y >= H || alfa(img, sx + x, sy + y) < 128) continue;
      const k = Y * W + X; if (!pisaK(k)) continue;
      let c = deHoja(img, sx + x, sy + y);
      const r0 = R(c), g0 = G(c), b0 = B(c), f = g0 > r0 + 8 && g0 >= b0 && y >= desdeFila ? verde : flor;
      if (f) { const [r, g, b] = f(r0, g0, b0); c = rgb(r, g, b); }
      col[k] = c;
    }
  };
  const enred = await load(join(J, 'calabozo/cripta/enredaderas.png'));
  const cerca = new Map(); // baldes de 32 px con los objetos, para dejar espacio alrededor
  for (const [, ox, oy] of MAPA_TIERRAS.objects) { const b = (oy >> 5) * 1000 + (ox >> 5); if (!cerca.has(b)) cerca.set(b, []); cerca.get(b).push([ox, oy]); }
  const libreDeObjetos = (x, y, r) => {
    for (let j = (y - r) >> 5; j <= (y + r) >> 5; j++) for (let i = (x - r) >> 5; i <= (x + r) >> 5; i++) for (const [ox, oy] of cerca.get(j * 1000 + i) || []) if ((ox - x) * (ox - x) + (oy - y) * (oy - y) < r * r) return false;
    return true;
  };
  for (const [k, ox, oy] of MAPA_TIERRAS.objects) {
    const sp = SPRITES[k];
    if (sp[2] || sp[3] || !A.frames[k]) continue; // los adornos de prototipo (sp…) no van en el suelo: los dibuja plaza-flora.js
    const kk = Math.round(oy) * W + Math.round(ox);
    if (!pisaK(kk)) continue; // nada crece en el agua ni en el camino
    const z = Z[kk];
    if (z === CE && k === 'hongo') { // en el cementerio crecen enredaderas
      const i = 1 + Math.floor(hh(ox, oy, 271) * 5);
      pegar(enred, 48 + i * 16, 0, 16, 16, Math.round(ox - 8), Math.round(oy - 15), null);
      continue;
    }
    const [sx, sy, w, h] = A.frames[k];
    pegar(atlas, sx, sy, w, h, Math.round(ox - w / 2), Math.round(oy - h), TINTE[z], FLOR[z], k === 'hongo' || k === 'hongoRojo' ? 11 : 0);
  }
  // huesos del calabozo del infierno en la Tierra Quemada
  const inf = await load(join(J, 'calabozo/infierno.png'));
  const enZona = (x, y, z, m) => [[0, 0], [-m, 0], [m, 0], [0, -m]].every(([dx, dy]) => { const k = (y + dy) * W + x + dx; return Z[k] === z && pisaK(k); });
  const regar = (pintar, z, cuantos, intentos, sem, sep, extra = () => true, libre = 26) => {
    const r = rng(sem), hay = [];
    for (let i = 0; i < intentos && hay.length < cuantos; i++) {
      const x = 40 + Math.round(r() * (W - 80)), y = 120 + Math.round(r() * (H - 180));
      if (!enZona(x, y, z, 20) || !extra(x, y) || !libreDeObjetos(x, y, libre) || hay.some(([hx, hy]) => (hx - x) * (hx - x) + (hy - y) * (hy - y) < sep * sep)) continue;
      hay.push([x, y]);
      pintar(x, y, r);
    }
    return hay.length;
  };
  const pieza = (img, PZ) => (x, y, r) => { const [sx, sy, w, h] = PZ[Math.floor(r() * PZ.length)]; pegar(img, sx, sy, w, h, Math.round(x - w / 2), Math.round(y - h), null); };
  const nQ = regar(pieza(inf, [[194, 194, 27, 25], [164, 199, 26, 16], [226, 207, 10, 8], [238, 198, 10, 9]]), QU, 90, 8000, 1666, 70);
  // huesitos sueltos entre las tumbas
  const hue = await load(join(J, 'calabozo/cripta/huesos.png'));
  const nC = regar(pieza(hue, [[0, 0, 16, 16], [16, 0, 16, 16]]), CE, 55, 6000, 1313, 50);
  // cascotes alrededor de cada ruina: montoncitos de 2 a 4 piedras con los grises de la muralla del calabozo
  // (calabozo/set.png), con luz arriba y una sombra corrida en el pasto
  const PIE_R = ['#c7cfdd', '#92a1b9', '#657392', '#3a4466'].map(hex);
  const cascote = (x, y, r) => {
    const n = 2 + Math.floor(r() * 3);
    for (let p = 0; p < n; p++) {
      const cx = x + Math.round((r() - 0.5) * 12), cy = y + Math.round((r() - 0.5) * 6), rx = 2 + r() * 2.5, ry = 1.5 + r() * 1.5;
      for (let yy = Math.floor(cy - ry - 1); yy <= cy + ry + 3; yy++) for (let xx = Math.floor(cx - rx - 1); xx <= cx + rx + 1; xx++) {
        const k = yy * W + xx;
        if (!pisaK(k)) continue;
        const dx = (xx + 0.5 - cx) / rx, dy = (yy + 0.5 - cy) / ry, e = dx * dx + dy * dy, dyS = (yy - 1 - cy) / ry;
        if (e <= 1) col[k] = e > 0.55 && dy > 0.2 ? PIE_R[3] : dy < -0.35 ? PIE_R[0] : dy > 0.3 ? PIE_R[2] : PIE_R[1];
        else if (dy > 0 && dx * dx + dyS * dyS <= 1) col[k] = mul(col[k], 0.7);
      }
    }
  };
  const {arco} = RUINAS;
  const cercaDeRuina = (x, y) => (arco && (x - arco.x) * (x - arco.x) + (y - arco.y) * (y - arco.y) < 70 * 70) ||
    RUINAS.patios.some((Pt) => { const dx = (x - Pt.x) / (Pt.rx + 46), dy = (y - Pt.y) / (Pt.ry + 34); return dx * dx + dy * dy < 1; });
  const nR = regar(cascote, RU, 40, 30000, 2020, 26, cercaDeRuina, 16);
  log('10. adornos (' + nQ + ' huesos en la Quemada, ' + nC + ' en el Cementerio, ' + nR + ' cascotes)');
}

// el borde oeste se va a oscuras: el bosque cerrado sigue más allá
for (let y = 0; y < H; y++) {
  const o = 18 * (2 * ruido(0, y, 70, 281) - 1);
  for (let x = 0; x < 100; x++) {
    const s = x + o, k = y * W + x;
    if (s < 28) col[k] = mul(col[k], 0.42); else if (s < 52) col[k] = mul(col[k], 0.58); else if (s < 80) col[k] = mul(col[k], 0.78);
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// 11. Guardar

{
  const rgbBuf = Buffer.alloc(N * 3);
  for (let k = 0; k < N; k++) { const c = col[k]; rgbBuf[k * 3] = c >>> 16; rgbBuf[k * 3 + 1] = (c >>> 8) & 255; rgbBuf[k * 3 + 2] = c & 255; }
  const archivo = join(P, 'suelo-tierras.png');
  await sharp(rgbBuf, {raw: {width: W, height: H, channels: 3}}).png({compressionLevel: 9, palette: false}).toFile(archivo);
  let peso = statSync(archivo).size;
  if (peso > 3.5 * 1024 * 1024) { // muy pesado: se prueba con paleta
    await sharp(rgbBuf, {raw: {width: W, height: H, channels: 3}}).png({compressionLevel: 9, palette: true, colors: 256, dither: 0}).toFile(archivo);
    peso = statSync(archivo).size;
    log('con paleta');
  }
  const MW = W / 8, MH = H / 8, mapa = Buffer.alloc(MW * MH * 3);
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    let r = 0, g = 0, b = 0;
    for (let y = j * 8; y < j * 8 + 8; y++) for (let x = i * 8; x < i * 8 + 8; x++) { const c = col[y * W + x]; r += c >>> 16; g += (c >>> 8) & 255; b += c & 255; }
    const o = (j * MW + i) * 3; mapa[o] = Math.round(r / 64); mapa[o + 1] = Math.round(g / 64); mapa[o + 2] = Math.round(b / 64);
  }
  await sharp(mapa, {raw: {width: MW, height: MH, channels: 3}}).png({compressionLevel: 9}).toFile(join(P, 'mapa-tierras.png'));
  log('suelo-tierras.png ' + W + '×' + H + ' (' + (peso / 1024 / 1024).toFixed(2) + ' MB) y mapa-tierras.png ' + MW + '×' + MH);
}
