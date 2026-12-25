// Presentación del jefe: franjas de cine, la sala se oscurece en tramado alrededor del jefe, el nombre cae
// letra por letra, una línea con rombos se desenvaina desde el centro y abajo aparece su apodo.
// Todo se dibuja sobre la grilla de píxeles del juego (P = tamaño de un píxel del mundo en pantalla).
// Después, la barra de vida del jefe se llena de golpe con el mismo marco de cristal del resto de la pantalla.
import {CR, relleno, rombo as romboHueco, romboLleno, letra} from './plaza-cristal.mjs';

export const INTRO = {barras: 300, oscuro: 420, nombre: 620, letra: 50, apodo: 220, tecla: 22, sale: 3300, fin: 3650};

export const APODO = {
  cripta: 'Tres mil años y todavía con sueño',
  fortaleza: 'Guardia de turno. Desde siempre.',
  infierno: 'Hoy el menú eres tú',
  catedral: 'Su público eres tú',
};
// tinta: color del nombre; acento: línea y rombos; sombra: el borde grueso y la sombra dura
export const TINTA = {
  cripta: {tinta: '#e8ffd0', acento: '#9fdc6a', sombra: '#16261c', apodo: '#a9c79c'},
  fortaleza: {tinta: '#f4f1ff', acento: '#a9b8e8', sombra: '#171a2c', apodo: '#9aa4c4'},
  infierno: {tinta: '#fff1c8', acento: '#ff9a3a', sombra: '#2a0e0c', apodo: '#d9a07a'},
  catedral: {tinta: '#fff4fa', acento: '#ff8ac8', sombra: '#2a1024', apodo: '#d9a3c4'},
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const pasos = (k, n) => Math.floor(Math.max(0, Math.min(1, k)) * n) / n; // animación a saltos, como en un juego de 16 bits
const sale = (k) => 1 - (1 - k) ** 3;
const snap = (v, P) => Math.round(v / P) * P;

// cuántas letras del nombre ya cayeron (para que el juego toque un golpe por letra)
export const letrasEn = (t, n) => Math.max(0, Math.min(n, Math.floor((t - INTRO.nombre) / INTRO.letra) + 1));
export const finNombre = (n) => INTRO.nombre + (n - 1) * INTRO.letra + 120;

// oscuridad tramada: cada píxel de la grilla se enciende según la distancia al jefe y la matriz de Bayer
const cacheOscuro = new Map();
function oscuro(W, H, P, fx, fy, nivel) {
  const cols = Math.ceil(W / P), rows = Math.ceil(H / P), cx = Math.round(fx / P), cy = Math.round(fy / P);
  const key = [cols, rows, Math.round(cx / 2), Math.round(cy / 2), nivel].join(',');
  if (cacheOscuro.has(key)) return cacheOscuro.get(key);
  if (cacheOscuro.size > 24) cacheOscuro.clear();
  const cv = document.createElement('canvas'); cv.width = cols; cv.height = rows;
  const g = cv.getContext('2d'), im = g.createImageData(cols, rows), r0 = rows * 0.34, r1 = rows * 0.55;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const d = Math.hypot(x - cx, (y - cy) * 1.25), k = Math.max(0, Math.min(1, (d - r0) / r1)) * nivel;
    if (BAYER[(y & 3) * 4 + (x & 3)] < k * 16) { const i = (y * cols + x) * 4; im.data[i] = 7; im.data[i + 1] = 5; im.data[i + 2] = 12; im.data[i + 3] = 235; }
  }
  g.putImageData(im, 0, 0); cacheOscuro.set(key, cv); return cv;
}

function rombo(ctx, x, y, P, r, col, luz) { // rombo pixel de radio r (en píxeles del mundo)
  ctx.fillStyle = col;
  for (let i = -r; i <= r; i++) { const w = r - Math.abs(i); ctx.fillRect(x - w * P - P / 2, y + i * P - P / 2, (2 * w + 1) * P, P); }
  if (luz) { ctx.fillStyle = luz; ctx.fillRect(x - P / 2, y - P / 2 - (r > 1 ? P : 0), P, P); }
}

// o: {t, W, H, P, nombre, maz, foco: [x, y], font}
export function capaIntro(ctx, o) {
  const {t, W, H, nombre, maz, dice} = o, C = TINTA[maz] || TINTA.fortaleza, P = Math.max(3, Math.round(H / 130)); // píxel grande y parejo en cualquier pantalla
  if (t < 0 || t > INTRO.fin) return;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  const ida = pasos(sale(t / INTRO.barras), 6), vuelta = t > INTRO.sale ? pasos((t - INTRO.sale) / (INTRO.fin - INTRO.sale), 6) : 0;
  const abre = ida * (1 - vuelta);
  // 1. la sala se oscurece alrededor del jefe
  const nivel = pasos(Math.min(t / INTRO.oscuro, 1) * (1 - vuelta), 4);
  if (nivel > 0 && o.foco) ctx.drawImage(oscuro(W, H, P, o.foco[0], o.foco[1], nivel), 0, 0, Math.ceil(W / P) * P, Math.ceil(H / P) * P);
  // 2. franjas de cine con un filo más claro
  const bh = snap(H * 0.1 * abre, P), bb = snap(H * 0.24 * abre, P); // la de abajo es más alta: ahí va el título
  if (bh > 0) {
    ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bb, W, bb);
    ctx.fillStyle = '#231c30'; ctx.fillRect(0, bh - P, W, P); ctx.fillRect(0, H - bb, W, P);
  }
  // 3. el nombre cae letra por letra
  const size = letra(Math.min(H * 0.085, W / Math.max(8, nombre.length) * 1.3)), font = (s) => `600 ${Math.round(s)}px ${o.font}`;
  ctx.font = font(size); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const ancho = ctx.measureText(nombre).width, x0 = Math.round(W / 2 - ancho / 2), s2 = letra(H * 0.038), base = snap(H * 0.76 + (H * 0.24 - (size + P * 5 + s2)) / 2 + size * 0.85, P); // el bloque del título centrado en la franja
  const fuera = t > INTRO.sale ? pasos((t - INTRO.sale) / 300, 3) : 0;
  if (fuera < 1) {
    ctx.globalAlpha = 1 - fuera;
    const n = letrasEn(t, nombre.length);
    for (let i = 0; i < n; i++) {
      const ch = nombre[i]; if (ch === ' ') continue;
      const a = t - (INTRO.nombre + i * INTRO.letra), k = pasos(a / 110, 3), s = 1 + (1 - k) * 0.9;
      const xi = x0 + ctx.measureText(nombre.slice(0, i)).width, wi = ctx.measureText(ch).width;
      const yy = base - snap((1 - k) * P * 7, P) + snap(fuera * P * 4, P);
      ctx.font = font(letra(size * s)); const dx = Math.round(xi + wi / 2 - ctx.measureText(ch).width / 2);
      const o2 = Math.max(1, Math.round(P * 0.75));
      ctx.fillStyle = C.sombra; // sombra dura y borde grueso
      ctx.fillText(ch, dx + P, yy + P * 1.5);
      for (const [ex, ey] of [[-o2, 0], [o2, 0], [0, -o2], [0, o2], [-o2, -o2], [o2, -o2], [-o2, o2], [o2, o2]]) ctx.fillText(ch, dx + ex, yy + ey);
      ctx.fillStyle = a < 70 ? '#ffffff' : C.tinta; ctx.fillText(ch, dx, yy);
      ctx.font = font(size);
    }
    ctx.globalAlpha = 1;
  }
  // 4. la línea se desenvaina desde el centro, con rombos en las puntas y un brillo que la recorre
  const tl = finNombre(nombre.length), ly = base + snap(P * 3, P), cx = snap(W / 2, P);
  if (t > tl) {
    const L = snap((ancho / 2 + P * 14) * pasos(sale(Math.min(1, (t - tl) / 260)), 8) * (1 - pasos(fuera, 3)), P);
    if (L > 0) {
      ctx.fillStyle = C.sombra; ctx.fillRect(cx - L, ly + P, 2 * L, P);
      ctx.fillStyle = C.acento; ctx.fillRect(cx - L, ly, 2 * L, P);
      const g = (t - tl - 300) / 420; // brillo
      if (g > 0 && g < 1) { const gx = snap(L * g, P); ctx.fillStyle = '#ffffff'; ctx.fillRect(cx + gx - P * 2, ly, P * 4, P); ctx.fillRect(cx - gx - P * 2, ly, P * 4, P); }
      rombo(ctx, cx - L - P, ly + P / 2, P, 2, C.sombra); rombo(ctx, cx + L + P, ly + P / 2, P, 2, C.sombra);
      rombo(ctx, cx - L - P, ly, P, 1, C.acento); rombo(ctx, cx + L + P, ly, P, 1, C.acento);
      rombo(ctx, cx, ly + P / 2, P, 3, C.sombra); rombo(ctx, cx, ly, P, 2, C.acento, '#ffffff');
    }
  }
  // 5. el apodo se escribe solo, bajo la línea
  const ta = tl + INTRO.apodo, apodo = dice || APODO[maz] || '';
  if (t > ta && fuera < 1 && apodo) {
    const nn = Math.min(apodo.length, Math.floor((t - ta) / INTRO.tecla) + 1);
    ctx.font = font(s2); ctx.textAlign = 'center'; ctx.globalAlpha = 1 - fuera;
    const ya = ly + snap(P * 2 + s2, P), txt = apodo.slice(0, nn), wa = ctx.measureText(apodo).width;
    ctx.textAlign = 'left'; const xa = Math.round(W / 2 - wa / 2);
    ctx.fillStyle = C.sombra; ctx.fillText(txt, xa + Math.round(P / 2), ya + Math.round(P / 2)); ctx.fillText(txt, xa, ya + P);
    ctx.fillStyle = C.apodo; ctx.fillText(txt, xa, ya);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Barra de vida del jefe: vidrio con línea dorada y un rombo en cada punta, otro rombo a la mitad (la fase 2) y la vida
// que se pierde quedando atrás en claro.
// o: {Z (pincel), cx, y (píxeles), w (puntos), frac, fantasma (0..1), corte (a qué parte de la vida cambia; la mitad si no se dice), f2, aparece (0..1), llena (0..1), nombre, maz}
const ALTO = 13;
export function barraJefe(o) {
  const {Z} = o, {g, U} = Z, C = TINTA[o.maz] || TINTA.fortaleza, w = 2 * Math.round(o.w * pasos(o.aparece, 6) / 2) + 1, x = Math.round(o.cx - w * U / 2), y = Math.round(o.y);
  if (w < 24) return;
  g.save(); g.imageSmoothingEnabled = false;
  Z.poner(Z.pieza('jefe', w, ALTO, (a, h) => [...relleno(a - 8, h - 4, 2, 'rgba(8,9,18,.88)').map(([p, q, r, t, c]) => [p + 4, q + 2, r, t, c]), [9, 2, a - 18, 1, CR.linea], [9, h - 3, a - 18, 1, CR.linea], [9, 4, a - 18, 1, 'rgba(0,0,0,.4)']]), x, y);
  if (o.aparece >= 1) {
    const L = w - 18, vis = Math.round(L * Math.max(0, Math.min(o.frac, o.llena))), fan = Math.round(L * Math.max(0, Math.min(o.fantasma, o.llena))), x0 = x + 9 * U, y0 = y + 4 * U, [a, b, c] = o.f2 ? ['#ffc38e', '#f2603c', '#a8302c'] : ['#ffa596', '#de4759', '#94243f'];
    if (fan > vis) { g.fillStyle = CR.chispa; g.fillRect(x0 + vis * U, y0, (fan - vis) * U, 5 * U); }
    if (vis > 0) {
      g.fillStyle = b; g.fillRect(x0, y0, vis * U, 5 * U); g.fillStyle = a; g.fillRect(x0, y0, vis * U, U); g.fillStyle = c; g.fillRect(x0, y0 + 4 * U, vis * U, U);
      if (o.llena < 1) { g.fillStyle = '#ffffff'; g.fillRect(x0 + Math.max(0, vis - 2) * U, y0, 2 * U, 5 * U); }
    }
  }
  Z.poner(Z.pieza('jefep', w, ALTO, (a, h) => { const m = (h - 1) / 2; return [...romboLleno(6, m, 5, CR.noche), ...romboHueco(6, m, 5, CR.oro), ...romboLleno(6, m, 2, CR.claro), ...romboLleno(a - 7, m, 5, CR.noche), ...romboHueco(a - 7, m, 5, CR.oro), ...romboLleno(a - 7, m, 2, CR.claro)]; }), x, y);
  if (o.aparece >= 1) {
    Z.poner(Z.pieza('jefem' + !!o.f2, 7, 7, () => [...romboLleno(3, 3, 3, CR.noche), ...romboHueco(3, 3, 2, o.f2 ? CR.linea2 : CR.oro, o.f2 ? null : CR.chispa)]), x + (9 + Math.round((w - 19) * (o.corte || 0.5)) - 3) * U, y - U);
    if (o.corte2) Z.poner(Z.pieza('jefem' + (o.frac < o.corte2), 7, 7, () => [...romboLleno(3, 3, 3, CR.noche), ...romboHueco(3, 3, 2, o.frac < o.corte2 ? CR.linea2 : CR.oro, o.frac < o.corte2 ? null : CR.chispa)]), x + (9 + Math.round((w - 19) * o.corte2) - 3) * U, y - U); // El Hambre cambia dos veces
    if (o.nombre) { const n = (dx, dy, col) => Z.texto(o.nombre, o.cx + dx * U, y - (5 - dy) * U, {al: 'center', col}); for (const [ex, ey] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) n(ex, ey, C.sombra); n(0, 0, C.tinta); }
  }
  g.restore();
}
