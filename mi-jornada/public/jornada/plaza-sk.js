// Efectos al estilo Soul Knight (muestras aprobadas en la-plaza/armero/efectos-soul-knight/, art fx_sk.py):
// las armas de fuego (Remache y el trabuco): cómo se sostienen, su bala, su fogonazo y su impacto,
// el Tajo del Glaciar (media luna de escarcha que avanza y deja picos que revientan) y las balas de los enemigos
// de las Tierras (anillo rojo y cápsula). Todo se pinta en bloques de `z` px de pantalla (el zoom entero del juego),
// muestreando la grilla del mundo para que lo girado quede nítido y sin huecos.
const hx = (h) => h;
const LATON = ['#ffffff', '#fff4c0', '#ecb440', '#4a3a10'];
const SANG = ['#ffffff', '#ffd0d6', '#ff3a4a', '#3e0812'];
const HI = ['#ffffff', '#e0fffc', '#9af5ec', '#4ac8dc', '#2a7ab0', '#142c56'];
const ROJO = {O: '#3e0812', r: '#a8162c', R: '#ff3a4a', p: '#ff9aa6', w: '#ffffff'};
const ANILLO = ['..OOOOO..', '.OrrrrrO.', 'OrRRRRRrO', 'OrRpppRrO', 'OrRpwpRrO', 'OrRpppRrO', 'OrRRRRRrO', '.OrrrrrO.', '..OOOOO..'];

const px = (ctx, x, y, z, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), z, z); };
// un orbe de bala: núcleo blanco, cuerpo de color, contorno oscuro (r en px del mundo)
function orbe(ctx, x, y, z, cols, r = 2) {
  for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
    const d = Math.hypot(i, j);
    if (d <= r - 0.6) px(ctx, x + i * z, y + j * z, z, d < 0.9 ? cols[0] : cols[1]);
    else if (d <= r + 0.4) px(ctx, x + i * z, y + j * z, z, cols[2]);
    else if (d <= r + 1.2) px(ctx, x + i * z, y + j * z, z, cols[3]);
  }
}
function estela(ctx, x, y, a, z, col, largo = 5) {
  for (let k = 1; k < largo; k++) { ctx.globalAlpha = 0.8 * (1 - k / largo); px(ctx, x - Math.cos(a) * k * z, y - Math.sin(a) * k * z, z, col); }
  ctx.globalAlpha = 1;
}
// Recorre los píxeles del mundo alrededor de (x, y) y pinta los que `f(u, v)` (coordenadas giradas por a) devuelve.
function girado(ctx, x, y, a, z, rad, f) {
  const ux = Math.cos(a), uy = Math.sin(a);
  for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
    const u = i * ux + j * uy, v = -i * uy + j * ux, c = f(u, v);
    if (c) px(ctx, x + i * z, y + j * z, z, c);
  }
}

// ---------- las armas de fuego: el arma en la mano, su bala, su fogonazo y su impacto ----------
// Todo hecho en Blender (art/pistolas). Una fila por arma: 0 Prototipo R-1, 1 latón, 2 sanguina, 3 grieta, 4 trabuco, 5 cañón de mano (sus efectos son los del trabuco y su bala es de fierro).
const img = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), {src}) : null), lista = (h) => !!h && h.complete && h.naturalWidth > 0;
const PIS = img('./plaza/pistolas.png?v=2'), HOJA = img('./plaza/pistolas-fx.png?v=1');
const FW = 64, FH = 48, AW = 56, AH = 32, AGARRE = [22, 20];
// boca: hasta dónde llega el cañón desde la mano; hx: cuánto va la mano por delante del cuerpo (a MANO_Y px del suelo); atras y sube: lo que se mueve al disparar (las de cristal casi no patean; el trabuco sí); ms: lo que dura el disparo
const TIRO = [
  {boca: 7, hx: 8, atras: 1, sube: 0.06, ms: 230}, {boca: 9, hx: 8, atras: 1, sube: 0.06, ms: 230}, {boca: 9, hx: 8, atras: 2, sube: 0.14, ms: 330},
  {boca: 12, hx: 8, atras: 1.5, sube: 0.04, ms: 420}, {boca: 10, hx: 8, atras: 3.5, sube: 0.36, ms: 520}, {boca: 9, hx: 8, atras: 4.5, sube: 0.42, ms: 560}];
export const MANO_Y = 4;
const FIERRO = ['#b0b9d2', '#5b6080', '#3a3a55', '#161026'];
const FILA = {escopeta: 2, fusil: 3, trabuco: 4};
export const esTiro = (fam) => fam === 'pistola' || fam in FILA;
const FX = (n) => Math.min(n, 4);
export const filaTiro = (fam, q = 4) => (fam === 'trabuco' && q <= 3 ? 5 : FILA[fam]) ?? (q <= 2 ? 0 : 1);
// El cuadro del arma `n` a los `sw` ms del disparo: quieta le late el cristal; al disparar se abre, retrocede y vuelve.
export function armaTiro(n, sw, t) {
  const T = TIRO[n]; if (!T || !lista(PIS)) return null;
  const k = sw / T.ms, f = k < 0.12 ? 2 : k < 0.35 ? 3 : k < 0.65 ? 4 : k < 1 ? 5 : Math.floor(t / 520) % 2, g = k < 1 ? Math.min(1, k / 0.08) * (1 - k) ** 2 : 0;
  return {img: PIS, fr: [f * AW, n * AH, AW, AH], agarre: AGARRE, hx: T.hx, atras: T.atras * g, sube: T.sube * g};
}
// La boca del arma respecto de (0, 0) = quien dispara a la altura de la bala: [x, y, avance sobre la línea de tiro]
function bocaDe(n, a) {
  const lado = Math.cos(a) < 0 ? -1 : 1, c = Math.cos(a), s = Math.sin(a), m = TIRO[n].boca, bx = TIRO[n].hx * lado + m * c + 4 * lado * s, by = 9 - MANO_Y + m * s - 4 * lado * c;
  return [bx, by, bx * c + by * s];
}
function cuadro(ctx, col, fila, px0, x, y, a, z) {
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1);
  ctx.drawImage(HOJA, col * FW, fila * FH, FW, FH, -px0 * z, -FH / 2 * z, FW * z, FH * z); ctx.restore();
}
// (ox, oy): de dónde salió. La bala aparece en la boca del arma y se acomoda a su línea en los primeros pasos.
export function balaSK(ctx, {x, y, a, fam, q, t = 0, z = 2, ox = x, oy = y}) {
  if (!esTiro(fam)) return false;
  const n = filaTiro(fam, q), [bx, by, m] = bocaDe(n, a), d = Math.hypot(x - ox, y - oy) / z;
  if (d < m) return true;
  const k = Math.max(0, 1 - (d - m) / (n === 3 ? 270 : 45)), dx = (bx - Math.cos(a) * m) * k * z, dy = (by - Math.sin(a) * m) * k * z;
  if (n === 5) { estela(ctx, x + dx, y + dy, a, z, '#8a86a6', 7); orbe(ctx, x + dx, y + dy, z, FIERRO, 3); px(ctx, x + dx - z, y + dy - z, z, '#ffffff'); }
  else if (lista(HOJA)) cuadro(ctx, Math.floor(t / 55) % 4, n * 3, 32, x + dx, y + dy, a, z);
  else { const c = [HI, LATON, SANG, HI, LATON][n]; estela(ctx, x + dx, y + dy, a, z, c[2]); orbe(ctx, x + dx, y + dy, z, c, 2); }
  return true;
}
// ---------- balas de los enemigos (las flechas y los orbes de las bestias de las Tierras) ----------
export function anillo(ctx, x, y, z, t = 0) {
  const late = Math.floor(t / 90) % 2;
  ANILLO.forEach((f, j) => { for (let i = 0; i < 9; i++) { const ch = f[i]; if (ch !== '.') px(ctx, x + (i - 4) * z, y + (j - 4) * z, z, late && ch === 'p' ? ROJO.w : ROJO[ch]); } });
}
export function capsula(ctx, x, y, a, z) {
  girado(ctx, x, y, a, z, 7, (u, v) => {
    const d = Math.abs(v) + Math.max(0, Math.abs(u) - 4);
    return d > 3.2 ? null : d > 2.4 ? ROJO.O : d > 1.6 ? ROJO.R : d > 0.8 ? ROJO.p : ROJO.w;
  });
}

// ---------- efectos que viven un rato (fogonazos y el Tajo del Glaciar) ----------
const fx = [];
// x, y: quien dispara, a la altura de la bala; vel y alcance: solo para la estela que deja el rayo del fusil
export function fogonazo(x, y, a, fam, q, t, vel = 0, alcance = 0) {
  const n = filaTiro(fam, q), [bx, by, m] = bocaDe(n, a); fx.push({k: 'fogonazo', x: x + bx, y: y + by, a, n: FX(n), t0: t, dur: n >= 4 ? 340 : n === 2 ? 210 : 170});
  if (n === 3 && vel) fx.push({k: 'rastro', x: x + bx, y: y + by, x1: x + Math.cos(a) * alcance, y1: y + Math.sin(a) * alcance, a, t0: t, v: vel, largo: alcance - m, dur: alcance / vel * 1000 + 260});
}
// La especial de cada arma: el dibujo del suelo alrededor de quien la suelta (x, y: sus pies) y, en el fusil, el gran rayo de `largo` px
export function ulti(x, y, a, fam, q, t, largo = 0) {
  const n = FX(filaTiro(fam, q)); fx.push({k: 'ulti', x, y, n, t0: t, dur: 640});
  if (n === 3 && largo) { const [bx, by, m] = bocaDe(n, a); fogonazo(x, y - 9, a, fam, q, t); fx.push({k: 'rayo', x: x + bx, y: y - 9 + by, a, n, t0: t, largo: largo - m, dur: 560}); }
}
// Lo que va en el suelo, debajo de los personajes
export function dibujarSuelo(ctx, t, SX, SY, z) {
  if (lista(HOJA)) for (const f of fx) { const k = (t - f.t0) / f.dur; if (f.k === 'ulti' && k >= 0 && k < 1) cuadro(ctx, Math.floor(k * 8), 15 + f.n, 32, SX(f.x), SY(f.y), 0, z); }
}
// leve: la bala se apagó sola, sin pegarle a nadie
export function impacto(x, y, a, fam, q, t, leve = false) { const n = FX(filaTiro(fam, q)); fx.push({k: 'impacto', x, y, a: n === 4 ? 0 : a, n, t0: leve && n !== 4 ? t - 110 : t, dur: n === 4 ? 560 : 270}); }
// el Tajo del Glaciar: x, y el pie de quien lo suelta; picos: dónde revientan los picos de hielo
export function glaciar(x, y, a, picos, t) {
  fx.push({k: 'tajo', x, y: y - 9, a, t0: t, dur: 380, largo: 130});
  const vx = -Math.sin(a), vy = Math.cos(a);
  for (const [px0, py0] of picos || []) { // cada pico del servidor es un racimo de tres, a lo ancho del tajo
    const d = Math.hypot(px0 - x, py0 - y);
    [[-11, 50, 0.8], [0, 0, 1.25], [11, 90, 0.9]].forEach(([w, tras, alto], i) => {
      const qx = Math.round(px0 + vx * w), qy = Math.round(py0 + vy * w * 0.6), sem = (qx * 31 + qy * 17 + i * 7) & 1023;
      fx.push({k: 'pico', x: qx, y: qy, t0: t + d / 130 * 300 + tras, dur: 780, sem, alto});
    });
  }
}
export const vivos = () => fx.length > 0;
// De noche los disparos alumbran: glow(x, y, radio, 'r,g,b', fuerza) es el del mapa de luz de la plaza; balas: [[x, y, fam, q]...]
const LUZ = ['90,230,220', '255,190,90', '255,90,100', '200,130,255', '255,150,60'];
export function luces(glow, t, fuerza, balas) {
  for (const f of fx) { const k = (t - f.t0) / f.dur; if (k >= 0 && k <= 1 && f.k === 'ulti') glow(f.x, f.y, 44, LUZ[f.n], 0.8 * fuerza * (1 - k)); if (k >= 0 && k <= 1 && f.k === 'rayo') for (let s = 20; s < f.largo; s += 34) glow(f.x + Math.cos(f.a) * s, f.y + Math.sin(f.a) * s + 6, 34, LUZ[3], 0.7 * fuerza * (1 - k)); if (k < 0 || k > 1 || (f.k !== 'fogonazo' && f.k !== 'impacto')) continue; const R = f.n === 4 ? (f.k === 'impacto' ? 60 : 40) : f.n >= 2 ? 32 : 24; glow(f.x, f.y + 6, R, LUZ[f.n], 0.85 * fuerza * (1 - k)); }
  for (const [x, y, fam, q] of balas) { const n = FX(filaTiro(fam, q)); glow(x, y + 4, n === 4 ? 22 : 15, LUZ[n], 0.5 * fuerza); }
}
// la media luna de escarcha: en coordenadas giradas, un arco grueso que mira hacia adelante
function lunaEscarcha(ctx, x, y, a, z, alfa) {
  const R = 22;
  girado(ctx, x, y, a, z, R + 3, (u, v) => {
    const cu = u + 14, d = Math.hypot(cu, v); if (cu < 0) return null;
    const ang = Math.abs(Math.atan2(v, cu)); if (ang > 1.25) return null;
    const grueso = 2 + 7 * Math.cos(ang * 1.2), ri = R - grueso;
    if (d >= ri && d <= R) { const f = (d - ri) / grueso; return f > 0.82 ? HI[0] : f > 0.6 ? HI[1] : f > 0.38 ? HI[2] : f > 0.15 ? HI[3] : HI[4]; }
    if (d > R && d <= R + 1.2 && alfa > 0.3) return HI[5];
    return null;
  });
}
// una púa de hielo: facetas clara y oscura, punta blanca y contorno
function cristal(ctx, x, y, z, alto, ancho, incl, crece) {
  const h = Math.max(1, Math.floor(alto * crece));
  for (let j = 0; j < h; j++) {
    const w = ancho * (1 - j / alto), cx = x + incl * j * z;
    for (let i = Math.floor(-w); i <= Math.ceil(w); i++) {
      let c = i < -w * 0.35 ? HI[1] : i <= 0 ? HI[2] : i < w * 0.6 ? HI[3] : HI[4];
      if (j >= h - 2 && crece >= 1) c = HI[0];
      px(ctx, cx + i * z, y - j * z, z, c);
    }
    px(ctx, cx + (Math.floor(-w) - 1) * z, y - j * z, z, HI[5]); px(ctx, cx + (Math.ceil(w) + 1) * z, y - j * z, z, HI[5]);
  }
}
function pua(ctx, x, y, z, alto, crece) {
  ctx.globalAlpha = 0.6; for (let i = -6; i <= 6; i++) px(ctx, x + i * z, y + z, z, HI[2]); ctx.globalAlpha = 0.35; for (let i = -5; i <= 5; i++) px(ctx, x + i * z, y + 2 * z, z, HI[4]); ctx.globalAlpha = 1;
  cristal(ctx, x - 3 * z, y, z, alto * 0.55, 1.6, -0.35, crece);
  cristal(ctx, x + 3 * z, y, z, alto * 0.65, 1.6, 0.35, crece);
  cristal(ctx, x, y, z, alto, 2.2, 0, crece);
}
export function dibujarFx(ctx, t, SX, SY, z) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i], e = t - f.t0;
    if (e >= f.dur || e < -3000) { fx.splice(i, 1); continue; }
    if (e < 0) continue;
    const k = e / f.dur;
    if (f.k === 'fogonazo' || f.k === 'impacto') { if (lista(HOJA)) { const b = f.k === 'fogonazo'; cuadro(ctx, Math.floor(k * (b ? 5 : f.n === 4 ? 8 : 6)), f.n * 3 + (b ? 1 : 2), b ? 22 : 32, SX(f.x), SY(f.y), f.a, z); }
    } else if (f.k === 'rayo') { // tramos de 64 que calzan entre sí y la punta deshilachada
      if (!lista(HOJA)) continue;
      const col = Math.floor(k * 8), fin = Math.max(0, f.largo - 48);
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(SX(f.x)), Math.round(SY(f.y))); ctx.rotate(f.a);
      for (let s = 0; s < 12; s++) { const h = Math.round(FH * (0.3 + 0.7 * Math.sqrt(s / 12)) / 2) * 2; ctx.drawImage(HOJA, col * FW + s, 20 * FH, 1, FH, s * z, -h / 2 * z, z + 0.5, h * z); } // sale angosto de la boca y se abre
      for (let s = 12; s < fin; s += FW) { const w = Math.min(FW, fin - s); ctx.drawImage(HOJA, col * FW, 20 * FH, w, FH, s * z, -FH / 2 * z, w * z + 1, FH * z); }
      ctx.drawImage(HOJA, col * FW, 21 * FH, FW, FH, fin * z, -FH / 2 * z, FW * z, FH * z); ctx.restore();
    } else if (f.k === 'rastro') { // la grieta queda abierta un momento por donde pasó el rayo y se cierra sola
      const d = Math.min(f.largo, e / 1000 * f.v), dx = (f.x1 - f.x) / f.largo, dy = (f.y1 - f.y) / f.largo, sem = Math.floor(e / 60);
      for (let s = 0; s < d; s++) {
        const edad = (e - s / f.v * 1000) / 260; if (edad > 1) continue;
        const v = ((((s >> 2) * 37 + sem * 11) % 5) - 2) * (0.4 + edad), qx = SX(f.x + dx * s), qy = SY(f.y + dy * s); ctx.globalAlpha = (1 - edad) * 0.9;
        px(ctx, qx, qy, z, edad < 0.35 ? '#ffffff' : '#86f6f0'); if (s % 2) px(ctx, qx - Math.sin(f.a) * v * z, qy + Math.cos(f.a) * v * z, z, edad < 0.6 ? '#ff7cee' : '#c23ad8');
      }
      ctx.globalAlpha = 1;
    } else if (f.k === 'tajo') { // la media luna avanza y se deshace al final
      const d = f.largo * Math.min(1, k * 1.15), alfa = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      ctx.globalAlpha = Math.max(0, alfa);
      lunaEscarcha(ctx, SX(f.x + Math.cos(f.a) * d), SY(f.y + Math.sin(f.a) * d), f.a, z, alfa);
      // escarcha que queda atrás
      for (let s = 8; s < d; s += 9) px(ctx, SX(f.x + Math.cos(f.a) * s) + ((s * 7) % 5 - 2) * z, SY(f.y + 9 + Math.sin(f.a) * s) + ((s * 3) % 3) * z, z, HI[(s >> 3) % 3 + 1]);
      ctx.globalAlpha = 1;
    } else if (f.k === 'pico') { // brota, se queda un momento y revienta en trozos
      const x = SX(f.x), y = SY(f.y), alto = Math.round((10 + (f.sem % 5)) * (f.alto || 1));
      if (e < 440) pua(ctx, x, y, z, alto, Math.min(1, e / 80));
      else { // revienta: trozos de 2x2 que saltan, giran de color y caen
        const r = (e - 440) / 340;
        ctx.globalAlpha = 1 - r * r;
        for (let s = 0; s < 10; s++) {
          const b = s * 0.63 + f.sem, d = 2 + r * (10 + (s % 3) * 4), qx = x + Math.cos(b) * d * z, qy = y + (-alto / 2 + Math.sin(b) * d * 0.8 - d * 0.5 + r * r * 14) * z, c = HI[s % 4];
          px(ctx, qx, qy, z, c); px(ctx, qx + z, qy, z, c); px(ctx, qx, qy + z, z, HI[Math.min(5, s % 4 + 1)]); px(ctx, qx + z, qy + z, z, HI[Math.min(5, s % 4 + 2)]);
        }
        ctx.globalAlpha = 1;
      }
    }
  }
}
