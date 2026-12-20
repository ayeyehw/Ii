// Efectos al estilo Soul Knight (muestras aprobadas en la-plaza/armero/efectos-soul-knight/, art fx_sk.py):
// las balas de las armas de Remache (orbe de latón, perdigones de sanguina, rayo de la grieta), su fogonazo,
// el Tajo del Glaciar (media luna de escarcha que avanza y deja picos que revientan) y las balas de los enemigos
// de las Tierras (anillo rojo y cápsula). Todo se pinta en bloques de `z` px de pantalla (el zoom entero del juego),
// muestreando la grilla del mundo para que lo girado quede nítido y sin huecos.
const hx = (h) => h;
const LATON = ['#ffffff', '#fff4c0', '#ecb440', '#4a3a10'];
const SANG = ['#ffffff', '#ffd0d6', '#ff3a4a', '#3e0812'];
const GRIETA = {alma: '#ffffff', cian: '#7af2ea', canto: '#ff5ae6', sombra: '#2a1c4a'};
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

// ---------- balas de las armas de Remache ----------
// Hechas en Blender (art/remache-fx): orbe, perdigón, rayo y fogonazo, mirando a la derecha. [x, y, ancho, alto, cuadros, punta]
// donde «punta» es la columna que va justo en la posición de la bala (o en la boca del arma, el fogonazo).
const HOJA = typeof Image !== 'undefined' ? Object.assign(new Image(), {src: './plaza/remache-fx.png?v=1'}) : null;
const SPR = {pistola: [0, 0, 24, 16, 4, 17], escopeta: [0, 16, 16, 12, 4, 11], fusil: [0, 28, 48, 16, 4, 43]};
const FOG = {pistola: 44, escopeta: 68, fusil: 92};
const lista = () => HOJA && HOJA.complete && HOJA.naturalWidth > 0;
function cuadro(ctx, sx, sy, w, h, punta, x, y, a, z) {
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a);
  ctx.drawImage(HOJA, sx, sy, w, h, -punta * z, -h / 2 * z, w * z, h * z); ctx.restore();
}
export function balaSK(ctx, {x, y, a, fam, t = 0, z = 2, ox, oy}) {
  const q = SPR[fam]; if (q && lista()) { const f = Math.floor(t / 60) % q[4]; cuadro(ctx, q[0] + f * q[2], q[1], q[2], q[3], q[5], x, y, a, z); return true; }
  if (fam === 'pistola') { estela(ctx, x, y, a, z, LATON[2]); orbe(ctx, x, y, z, LATON, 2); return true; }
  if (fam === 'escopeta') { estela(ctx, x, y, a, z, SANG[2], 3); orbe(ctx, x, y, z, SANG, 1); return true; }
  if (fam === 'fusil') { // el rayo: desde atrás de la punta hasta la punta, con su canto magenta que titila
    const d = Math.hypot(x - ox, y - oy) / z, largo = Math.min(d, 70), n = Math.floor(largo), ancho = Math.floor(t / 50) % 2 ? 2 : 1;
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    for (let s = 0; s < n; s++) {
      const bx = x - ux * s * z, by = y - uy * s * z, cola = s / Math.max(1, n);
      ctx.globalAlpha = Math.max(0.15, 1 - cola * 0.8);
      for (let w = -ancho - 1; w <= ancho + 1; w++) {
        const c = w === 0 ? GRIETA.alma : Math.abs(w) <= ancho ? GRIETA.cian : GRIETA.canto;
        px(ctx, bx + vx * w * z, by + vy * w * z, z, c);
      }
    }
    ctx.globalAlpha = 1; orbe(ctx, x, y, z, [GRIETA.alma, GRIETA.alma, GRIETA.cian, GRIETA.canto], 2);
    return true;
  }
  return false;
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
export function fogonazo(x, y, a, fam, t) { fx.push({k: 'fogonazo', x, y, a, fam, t0: t, dur: 120}); }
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
    if (e > f.dur) { fx.splice(i, 1); continue; }
    if (e < 0) continue;
    const k = e / f.dur;
    if (f.k === 'fogonazo') { // destello en la boca del arma, del color del cristal
      const cols = f.fam === 'escopeta' ? ['#ffffff', '#ffd0d6', '#ff7080', 'rgba(255,58,74,.5)'] : f.fam === 'fusil' ? ['#ffffff', '#e0fffc', '#7af2ea', 'rgba(255,90,230,.5)'] : ['#ffffff', '#fff4c0', '#ffe08a', 'rgba(255,176,64,.6)'];
      const mx = SX(f.x + Math.cos(f.a) * 15), my = SY(f.y - 9 + Math.sin(f.a) * 15);
      if (lista() && FOG[f.fam] != null) cuadro(ctx, Math.min(2, Math.floor(k * 3)) * 24, FOG[f.fam], 24, 24, 5, mx, my, f.a, z);
      else orbe(ctx, mx, my, z, cols, k < 0.5 ? 3 : 2);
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
