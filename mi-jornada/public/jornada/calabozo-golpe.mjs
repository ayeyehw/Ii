// Golpes: tajo, estocada, ruedo, choque en el suelo, chispas al pegar y números de daño.
// Cada efecto se calcula pixel por pixel a resolución de mundo y se agranda entero: sin bordes borrosos ni dibujos girados.
// La forma y el tamaño vienen de la geometría del golpe (lib/calabozo-combate.mjs): lo que se ve es lo que pega.
// El tajo no se desvanece: la cola alcanza al filo y se adelgaza hasta desaparecer.
const lienzos = new Map();
function pinta(ctx, id, w, h, x, y, sc, cx, cy, fn) {
  let l = lienzos.get(id);
  if (!l || l.c.width < w || l.c.height < h) { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), {width: w, height: h}); l = {c, g: c.getContext('2d')}; lienzos.set(id, l); }
  const im = l.g.createImageData(w, h), d = im.data, pon = (i, j, col) => { i = Math.round(i); j = Math.round(j); if (i < 0 || j < 0 || i >= w || j >= h) return; const o = (j * w + i) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; };
  fn(pon, cx, cy, w, h); l.g.clearRect(0, 0, l.c.width, l.c.height); l.g.putImageData(im, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(l.c, 0, 0, w, h, Math.round(x - cx * sc), Math.round(y - cy * sc), w * sc, h * sc); ctx.restore();
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// [sombra, medio, claro, filo]: el lado de adentro se enfría y el filo queda casi blanco
const GAMA = Object.fromEntries(Object.entries({
  0: ['#4a5a7a', '#8fa3bd', '#d3deea', '#ffffff'], 3: ['#2f4f9c', '#5b8fe0', '#aad6ff', '#ffffff'], 4: ['#5a2f94', '#9a5fdb', '#dcb0ff', '#ffffff'], 5: ['#a04a1c', '#e8952e', '#ffd968', '#fffbe0'],
  fuego: ['#8c2430', '#de523e', '#ffab3d', '#fff1a8'], hielo: ['#2f6aa8', '#5fb8e8', '#bfe9ff', '#ffffff'], agua: ['#28488c', '#3f7fc8', '#8fd0f5', '#f0fbff'], hojas: ['#235c44', '#3f943e', '#9dd34a', '#f0ffd0'],
  veneno: ['#2c5a3a', '#4fa63a', '#a6dc4a', '#f2ffc0'], luz: ['#a8651f', '#f0b541', '#ffe888', '#fffdf0'], sombra: ['#241a40', '#54408c', '#9a80d0', '#ece0ff'], arcano: ['#4c2c80', '#9b5fd6', '#d9a8ff', '#fff2ff'], rosa: ['#8f2f6c', '#e0679c', '#ffaed4', '#fff2f8'],
}).map(([k, v]) => [k, v.map(hex)]));
export const gama = (q = 0, el = null) => (q >= 1 && GAMA[el]) || GAMA[q >= 5 ? 5 : q >= 4 ? 4 : q >= 3 ? 3 : 0];
const sale = (k) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3, TAU = Math.PI * 2;
// arco que barre de un lado al otro. lado: 1 o -1 (de dónde viene). mitad: medio ángulo del barrido.
function arco(ctx, {x, y, a, k, R, G, mitad, lado, sc, C, chato = 1}) {
  const S = Math.ceil(R * 2 + 5), c0 = S / 2, T = mitad * 2, fr = sale(k / 0.42) * T, co = sale((k - 0.2) / 0.62) * T, vida = k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6 * 0.75, ini = a - lado * mitad, tarde = k > 0.5;
  if (fr - co < 0.02) return;
  pinta(ctx, 'arco', S, S, x, y, sc, c0, c0, (pon) => {
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const dx = i + 0.5 - c0, dy = (j + 0.5 - c0) / chato, r = Math.hypot(dx, dy); if (r > R || r < R - G - 1) continue;
      let th = lado * (Math.atan2(dy, dx) - ini); th = ((th % TAU) + TAU) % TAU; if (th > fr || th < co) continue;
      const u = (th - co) / Math.max(0.05, fr - co), g = G * vida * Math.pow(u, 0.75) * (u > 0.9 ? 0.35 + (1 - u) / 0.1 * 0.65 : 1); if (g < 0.6 || R - r > g) continue;
      const v = (R - r) / g; pon(i, j, C[(v < 0.3 ? 3 : v < 0.6 ? 2 : v < 0.84 ? 1 : 0) - (tarde && v < 0.6 ? 1 : 0)]);
    }
  });
}
// estocada: una aguja que sale, se clava y se recoge desde la mano; dos rayas finas marcan la velocidad
function aguja(ctx, {x, y, a, k, L, W, sc, C}) {
  const S = Math.ceil(L * 2 + 8), c0 = S / 2, p = sale(k / 0.3) * L, q = 3 + sale((k - 0.18) / 0.82) * (L - 5), vida = k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65 * 0.8, ca = Math.cos(a), sa = Math.sin(a); if (p - q < 1) return;
  const x0 = Math.max(0, Math.floor(c0 + Math.min(0, ca * L) - W - 3)), x1 = Math.min(S, Math.ceil(c0 + Math.max(0, ca * L) + W + 3)), y0 = Math.max(0, Math.floor(c0 + Math.min(0, sa * L) - W - 3)), y1 = Math.min(S, Math.ceil(c0 + Math.max(0, sa * L) + W + 3));
  pinta(ctx, 'aguja', S, S, x, y, sc, c0, c0, (pon) => {
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const dx = i + 0.5 - c0, dy = j + 0.5 - c0, l = dx * ca + dy * sa, t = Math.abs(-dx * sa + dy * ca); if (l < q || l > p) continue;
      const u = (l - q) / (p - q), w = W * vida * (u < 0.78 ? 0.18 + 0.82 * (u / 0.78) : (1 - u) / 0.22);
      if (t <= Math.max(0.6, w)) { const v = t / Math.max(0.6, w); pon(i, j, C[(v < 0.4 ? 3 : v < 0.75 ? 2 : 1) - (k > 0.55 ? 1 : 0)]); } else if (k < 0.5 && u > 0.15 && u < 0.62 && t >= W + 1 && t < W + 1.9) pon(i, j, C[1]);
    }
  });
}
// el golpe de cada arma. geo: su forma; combo 3 es el de gracia. x2,y2: el tajo relámpago va de punta a punta.
export function dibujarGolpe(ctx, {x, y, a, k, es, fam, FF = {}, geo = null, combo = 1, q = 0, el = null, sc = 2}) {
  const g = geo || (es === 'estoque' || FF.tipo === 'estocada' ? {t: 'linea', alcance: FF.alcance, ancho: FF.ancho || 10} : FF.tipo === 'giro' ? {t: 'ruedo', alcance: FF.alcance, adel: 0, grosor: 8} : FF.tipo === 'corte' ? {t: 'cono', alcance: FF.alcance, arco: FF.arco, grosor: 7} : null);
  if (!g) return false;
  const lado = combo % 2 ? 1 : -1, C = es === 'tizona' && !el ? GAMA.fuego : gama(q, el), gracia = combo === 3;
  if (g.t === 'linea') {
    if (es === 'tridente') { for (const o of [-1, 1]) aguja(ctx, {x: x - Math.sin(a) * o * 7 * sc, y: y + Math.cos(a) * o * 7 * sc, a, k: Math.min(1, k + 0.06), L: g.alcance * 0.86, W: 2.2, sc, C}); aguja(ctx, {x, y, a, k, L: g.alcance, W: 3, sc, C}); return true; }
    aguja(ctx, {x, y, a: a + (es === 'estoque' && !gracia ? lado * 0.08 : 0), k, L: g.alcance, W: es === 'filo' ? 2.6 : es === 'estoque' ? 2.8 : 3.8, sc, C}); return true;
  }
  if (g.t === 'ruedo') {
    if (g.adel) { dibujarOnda(ctx, {x: x + Math.cos(a) * g.adel * sc, y: y + (Math.sin(a) * g.adel * 0.8 + 8) * sc, k, R: g.alcance, sc}); return true; }
    arco(ctx, {x, y: y + 3 * sc, a, k: k * 0.9, R: g.alcance, G: g.grosor, mitad: Math.PI * 0.98, lado, sc, C, chato: 0.8}); return true;
  }
  const mitad = g.arco * Math.PI / 360 + 0.2;
  if (es === 'tizona' && gracia) { for (const o of [1, -1]) arco(ctx, {x, y, a: a + o * 0.5, k, R: g.alcance - (o < 0 ? 5 : 0), G: g.grosor * 0.8, mitad: 1.1, lado: o, sc, C}); return true; }
  if (es === 'hoja') { arco(ctx, {x, y, a, k, R: g.alcance, G: g.grosor, mitad, lado, sc, C}); if (k > 0.22) arco(ctx, {x, y, a, k: (k - 0.22) / 0.78, R: g.alcance - 7, G: g.grosor * 0.8, mitad: mitad * 0.85, lado: -lado, sc, C}); return true; }
  arco(ctx, {x, y, a, k, R: g.alcance, G: g.grosor || 7, mitad, lado, sc, C}); return true;
}
// chispas al pegar: salen hacia donde va el golpe, con un destello corto en el punto de contacto. fuerte: gracia o crítico.
export function dibujarEstallido(ctx, {x, y, k, s = 1, sc = 2, sem = 0, a = null, q = 0, el = null, fuerte = false}) {
  const R = Math.ceil((fuerte ? 19 : 12) * Math.min(1.4, s)), S = R * 2 + 3, c0 = R + 1, C = fuerte && !el ? GAMA[5] : el || q >= 3 ? gama(Math.max(1, q), el) : GAMA.luz, n = fuerte ? 9 : 5;
  pinta(ctx, 'chispa', S, S, x, y, sc, c0, c0, (pon) => {
    const e = sale(k * 1.15), raya = (t, r0, r1, col) => { for (let r = r0; r < r1; r += 0.6) pon(c0 + Math.cos(t) * r, c0 + Math.sin(t) * r, r > r1 - 1.6 ? C[3] : col); };
    for (let i = 0; i < n; i++) { const az = Math.sin(sem * 13.7 + i * 78.2), t = a == null ? sem + i / n * TAU : a + (i / (n - 1) - 0.5) * (fuerte ? 2.6 : 1.9) + az * 0.18, lejos = R * (0.62 + 0.38 * Math.abs(Math.sin(sem * 5 + i * 41))), r1 = 2 + lejos * e, largo = lejos * 0.55 * (1 - k); if (largo > 0.7) raya(t, Math.max(1, r1 - largo), r1, C[i % 2 ? 1 : 2]); }
    if (k < 0.42) { const z = Math.round((fuerte ? 7 : 4) * (1 - k / 0.42)); for (let i = -z; i <= z; i++) { const w = Math.floor((z - Math.abs(i)) / 3); for (let j = -w; j <= w; j++) { pon(c0 + i, c0 + j, j || Math.abs(i) === z ? C[2] : C[3]); pon(c0 + j, c0 + i, j || Math.abs(i) === z ? C[2] : C[3]); } } }
  });
}
// choque en el suelo: un aro de polvo que se abre y se corta en pedazos, y piedritas que saltan. R es hasta donde pega.
const TIERRA = ['#5a4a48', '#8f7a68', '#cdb893', '#fff0cc'].map(hex);
export function dibujarOnda(ctx, {x, y, k, R = 34, sc = 2}) {
  const W = Math.ceil(R * 2 + 6), H = Math.ceil(R * 1.2 + 26), cx = W / 2, cy = H - R * 0.55 - 4, r = 5 + (R - 5) * sale(k * 1.1), g = Math.max(0, 10 * (1 - k));
  pinta(ctx, 'onda', W, H, x, y, sc, cx, cy, (pon) => {
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const dx = i + 0.5 - cx, dy = (j + 0.5 - cy) / 0.52, d = Math.hypot(dx, dy); if (d > r || d < r - g) continue;
      const z = Math.floor((Math.atan2(dy, dx) + Math.PI) / TAU * 26); if (Math.abs(Math.sin(z * 12.9)) < (k - 0.25) * 1.3) continue;
      const v = (r - d) / g; pon(i, j, TIERRA[v < 0.3 ? 3 : v < 0.65 ? 2 : 1]);
    }
    for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + 0.3, dd = r * (0.45 + (i % 3) * 0.2), al = Math.sin(Math.min(1, k * 1.25) * Math.PI) * (7 + (i % 4) * 4), X = cx + Math.cos(t) * dd, Y = cy + Math.sin(t) * dd * 0.52 - al; if (k > 0.8) continue; pon(X, Y, TIERRA[2]); pon(X + 1, Y, TIERRA[1]); pon(X, Y + 1, TIERRA[1]); pon(X + 1, Y + 1, TIERRA[0]); }
  });
}
// número de daño: cursiva dorada con una pincelada negra detrás
export function dibujarNumero(ctx, pixelText, {txt, x, y, size, crit = false}) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.transform(1, 0, -0.22, 1, 0, 0);
  const w = size * 0.55 * txt.length;
  ctx.fillStyle = '#10141a'; ctx.beginPath(); ctx.moveTo(-w * 0.85, size * 0.12); ctx.lineTo(w * 0.7, -size * 0.62); ctx.lineTo(w * 0.62, -size * 0.36); ctx.lineTo(-w * 0.6, size * 0.2); ctx.fill();
  pixelText(ctx, txt, 0, Math.round(size * 0.08), size, {fill: crit ? '#d9441e' : '#c8701a', stroke: '#10141a', px: Math.max(1, size / 14)});
  pixelText(ctx, txt, 0, 0, size, {fill: crit ? '#ff9b2f' : '#ffd84a', stroke: null});
  ctx.restore();
}


// Estilo de golpe según el tipo de arma (la primera palabra del nombre). Lo que no está aquí usa el de su familia.
const ESTILOS = {Estoque: 'estoque', Sable: 'sable', Filo: 'filo', Montante: 'pesada', Mandoble: 'pesada', Tizona: 'tizona', Hoja: 'hoja',
  Tridente: 'tridente', Lucero: 'lucero', Katana: 'filo'};
export const estiloGolpe = (nombre = '') => ESTILOS[String(nombre).split(' ')[0]] || null;
// peso de cada estilo: [cuánto tarda entre golpes, cuánto pega]. Lo rápido pega menos; lo pesado tarda y pega más.
export const PESO = {estoque: [0.75, 0.72], filo: [0.88, 0.86], pesada: [1.45, 1.6]};
