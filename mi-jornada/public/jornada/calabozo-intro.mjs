// Presentación del jefe: franjas de cine, la sala se oscurece en tramado alrededor del jefe, el nombre cae
// letra por letra, una línea con rombos se desenvaina desde el centro y abajo aparece su apodo.
// Todo se dibuja sobre la grilla de píxeles del juego (P = tamaño de un píxel del mundo en pantalla).
// Después, la barra de vida del jefe se llena de golpe con su marco pixel.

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
  const size = snap(Math.min(H * 0.085, W / Math.max(8, nombre.length) * 1.3), P), font = (s) => `600 ${Math.round(s)}px ${o.font}`;
  ctx.font = font(size); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const ancho = ctx.measureText(nombre).width, x0 = Math.round(W / 2 - ancho / 2), s2 = snap(H * 0.038, P), base = snap(H * 0.76 + (H * 0.24 - (size + P * 5 + s2)) / 2 + size * 0.85, P); // el bloque del título centrado en la franja
  const fuera = t > INTRO.sale ? pasos((t - INTRO.sale) / 300, 3) : 0;
  if (fuera < 1) {
    ctx.globalAlpha = 1 - fuera;
    const n = letrasEn(t, nombre.length);
    for (let i = 0; i < n; i++) {
      const ch = nombre[i]; if (ch === ' ') continue;
      const a = t - (INTRO.nombre + i * INTRO.letra), k = pasos(a / 110, 3), s = 1 + (1 - k) * 0.9;
      const xi = x0 + ctx.measureText(nombre.slice(0, i)).width, wi = ctx.measureText(ch).width;
      const yy = base - snap((1 - k) * P * 7, P) + snap(fuera * P * 4, P);
      ctx.font = font(size * s); const dx = Math.round(xi + wi / 2 - ctx.measureText(ch).width / 2);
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

// Barra de vida del jefe: marco pixel con puntas, raya de la fase 2 a la mitad, vida que se va quedando atrás en claro.
// o: {x, y, w, P, frac, fantasma, f2, aparece (0..1 marco), llena (0..1 relleno), nombre, maz, font}
export function barraJefe(ctx, o) {
  const {P, maz} = o, C = TINTA[maz] || TINTA.fortaleza;
  const w = snap(o.w * pasos(o.aparece, 6), P), x = snap(o.x + (o.w - w) / 2, P), y = snap(o.y, P), h = P * 5;
  if (w <= 0) return;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  // marco: contorno oscuro con puntas de flecha a los lados
  ctx.fillStyle = '#10141a';
  ctx.fillRect(x - P, y - P, w + 2 * P, h + 2 * P);
  for (let i = 1; i <= 2; i++) { ctx.fillRect(x - P - i * P, y - P + i * P, P, h + 2 * P - 2 * i * P); ctx.fillRect(x + w + i * P, y - P + i * P, P, h + 2 * P - 2 * i * P); }
  ctx.fillStyle = C.acento; ctx.fillRect(x - 3 * P, y + h / 2 - P / 2, P, P); ctx.fillRect(x + w + 2 * P, y + h / 2 - P / 2, P, P);
  ctx.fillStyle = '#2a1730'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1c0f22'; ctx.fillRect(x, y, w, P);
  if (o.aparece >= 1) {
    const vis = Math.min(o.frac, o.llena), fw = snap(w * Math.max(0, vis), P), gw = snap(w * Math.max(0, Math.min(o.llena, o.fantasma)), P);
    if (gw > fw) { ctx.fillStyle = '#fff1d6'; ctx.fillRect(x + fw, y, gw - fw, h); }
    if (fw > 0) {
      ctx.fillStyle = o.f2 ? '#ff4a3a' : '#e0384e'; ctx.fillRect(x, y, fw, h);
      ctx.fillStyle = o.f2 ? '#ffb08a' : '#ff8a8a'; ctx.fillRect(x, y, fw, P);
      ctx.fillStyle = '#9c1f3a'; ctx.fillRect(x, y + h - P, fw, P);
      if (o.llena < 1) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + fw - P * 2, y, P * 2, h); }
    }
    // raya de la fase 2
    const mx = snap(x + w / 2, P); ctx.fillStyle = '#10141a'; ctx.fillRect(mx, y - 2 * P, P, h + 4 * P);
    ctx.fillStyle = C.acento; ctx.fillRect(mx, y - 2 * P, P, P); ctx.fillRect(mx, y + h + P, P, P);
  }
  // nombre chico encima, a la izquierda, con el color del jefe
  if (o.nombre && o.aparece >= 1) {
    const s = snap(P * 7, P); ctx.font = `600 ${s}px ${o.font}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const ny = y - 3 * P;
    ctx.fillStyle = '#10141a'; for (const [ex, ey] of [[-P / 2, 0], [P / 2, 0], [0, -P / 2], [0, P]]) ctx.fillText(o.nombre, x + ex, ny + ey);
    ctx.fillStyle = C.tinta; ctx.fillText(o.nombre, x, ny);
  }
  ctx.restore();
}
