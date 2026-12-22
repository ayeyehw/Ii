// Golpes con peso: media luna grande, estocada, estallido al pegar y números de daño dorados.
// Todo se pinta a resolución de mundo en un lienzo chico y se agranda sin suavizar, para que siga siendo pixel.
const lienzos = new Map();
function lienzo(id, w, h) {
  let c = lienzos.get(id);
  if (!c) { c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), {width: w, height: h}); lienzos.set(id, c); }
  if (c.width !== w) c.width = w; if (c.height !== h) c.height = h;
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
  return [c, g];
}
function pegar(ctx, c, x, y, sc, cx, cy) {
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, Math.round(x - cx * sc), Math.round(y - cy * sc), c.width * sc, c.height * sc); ctx.restore();
}
// una media luna: círculo de radio R menos el mismo círculo corrido hacia atrás d pixeles
function luna(g, cx, cy, R, a, d, lado, col) {
  const ux = Math.cos(a), uy = Math.sin(a);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = col; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.beginPath();
  g.arc(cx - ux * d - uy * d * 0.35 * lado, cy - uy * d + ux * d * 0.35 * lado, R + 0.5, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'source-over';
}
// k: 0 → 1 a lo largo del golpe. borde: color del filo (el de la calidad del arma).
export function dibujarLuna(ctx, {x, y, a, k, R = 34, sc = 2, lado = 1, borde = '#ffd6e4', grosor = 1}) {
  const S = Math.ceil(R * 2 + 6), c0 = S / 2, [c, g] = lienzo('luna', S, S);
  const aa = a + lado * 0.32 * (1 - k), d = R * (0.64 - 0.36 * k) * grosor, ap = k < 0.12 ? 1 : 1 - (k - 0.12) / 0.88;
  g.save(); g.beginPath(); g.rect(0, 0, S, S); g.clip();
  luna(g, c0, c0, R, aa, d, lado, k < 0.45 ? borde : '#c9a08a');
  if (k < 0.45) { const [c2, g2] = lienzo('luna2', S, S); luna(g2, c0, c0, R - 2, aa, d * 0.6, lado, '#ffffff'); g.drawImage(c2, 0, 0); }
  g.restore();
  ctx.save(); ctx.globalAlpha = Math.max(0, ap) ** 0.8; pegar(ctx, c, x, y, sc, c0, c0); ctx.restore();
}
// estocada: una línea blanca que sale disparada hacia adelante y se adelgaza, con un brillo en la punta
export function dibujarEstocada(ctx, {x, y, a, k, largo = 60, sc = 2, borde = '#ffd6e4'}) {
  const L = Math.ceil(largo + 16), [c, g] = lienzo('esto', L, 24), crece = Math.min(1, k * 4), gr = 7 * (1 - k);
  g.fillStyle = borde; g.beginPath(); g.moveTo(4, 12 - gr * 0.5); g.lineTo(4 + largo * crece, 12 - gr); g.lineTo(8 + largo * crece, 12); g.lineTo(4 + largo * crece, 12 + gr); g.lineTo(4, 12 + gr * 0.5); g.fill();
  g.fillStyle = '#ffffff'; g.fillRect(4, 12 - Math.max(0.5, gr * 0.35), largo * crece, Math.max(1, gr * 0.7));
  for (let i = 0; i < 3; i++) { const yy = 12 + (i - 1) * 7, l = largo * 0.4 * (1 - k); g.fillRect(4 + largo * 0.3 * i * crece, Math.round(yy), Math.max(0, l), 1); }
  ctx.save(); ctx.globalAlpha = k < 0.2 ? 1 : 1 - (k - 0.2) / 0.8; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a); pegar(ctx, c, 0, 0, sc, 4, 12); ctx.restore();
  if (k < 0.5) dibujarEstallido(ctx, {x: x + Math.cos(a) * largo * crece * sc, y: y + Math.sin(a) * largo * crece * sc, k: k * 2, s: 0.7, sc, sem: 1});
}
// estallido de impacto: rayos naranjos y amarillos, y un centro blanco que se cierra
export function dibujarEstallido(ctx, {x, y, k, s = 1, sc = 2, sem = 0}) {
  const S = Math.ceil(52 * s), c0 = S / 2, [c, g] = lienzo('est', S, S), n = 8;
  const capa = (col, l, an) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const t = sem + i / n * Math.PI * 2, ll = l * (i % 2 ? 0.6 : 1); g.moveTo(c0 + Math.cos(t + an) * 3 * s, c0 + Math.sin(t + an) * 3 * s); g.lineTo(c0 + Math.cos(t) * ll, c0 + Math.sin(t) * ll); g.lineTo(c0 + Math.cos(t - an) * 3 * s, c0 + Math.sin(t - an) * 3 * s); } g.fill(); };
  const L = (12 + 12 * Math.sqrt(k)) * s * (k > 0.7 ? 1 - (k - 0.7) / 0.3 * 0.5 : 1);
  capa('#ff8a2a', L, 0.5); capa('#ffe066', L * 0.75, 0.38);
  const r = 8 * s * (1 - k); if (r > 0.5) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(c0, c0, r, 0, Math.PI * 2); g.fill(); }
  ctx.save(); ctx.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; pegar(ctx, c, x, y, sc, c0, c0); ctx.restore();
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
// en el calabozo la espada y la lanza pegan algo más (en la plaza el daño va en corazones enteros)
export const DANO_MAZ = {espada: 1.15, lanza: 1.3, hacha: 1.2};
export const PESO = {estoque: [0.75, 0.72], filo: [0.88, 0.86], pesada: [1.45, 1.6]};
// anillo: el giro completo (sable en su tercer golpe, hachas)
export function dibujarAnillo(ctx, {x, y, k, R = 34, sc = 2, borde = '#ffd6e4'}) {
  const S = Math.ceil(R * 2 + 6), c0 = S / 2, [c, g] = lienzo('anillo', S, S), gr = Math.max(1, R * 0.28 * (1 - k));
  const aro = (col, rr, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(c0, c0, rr, rr * 0.62, 0, 0, Math.PI * 2); g.stroke(); };
  aro(k < 0.45 ? borde : '#c9a08a', R - gr / 2, gr); if (k < 0.45) aro('#ffffff', R - gr / 2, gr * 0.5);
  ctx.save(); ctx.globalAlpha = k < 0.15 ? 1 : 1 - (k - 0.15) / 0.85; pegar(ctx, c, x, y, sc, c0, c0); ctx.restore();
}
// onda en el suelo: el martillo que cae (aro que se abre y polvo)
export function dibujarOnda(ctx, {x, y, k, R = 40, sc = 2}) {
  const S = Math.ceil(R * 2 + 8), c0 = S / 2, [c, g] = lienzo('onda', S, S), r = 6 + (R - 6) * Math.sqrt(k), gr = Math.max(1, 5 * (1 - k));
  g.strokeStyle = '#fff3d6'; g.lineWidth = gr; g.beginPath(); g.ellipse(c0, c0, r, r * 0.45, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#d8c3a0'; for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2, rr = r * (0.8 + (i % 3) * 0.1); g.fillRect(Math.round(c0 + Math.cos(t) * rr), Math.round(c0 + Math.sin(t) * rr * 0.45 - k * 6 * (i % 2 + 1)), 2, 2); }
  ctx.save(); ctx.globalAlpha = 1 - k; pegar(ctx, c, x, y, sc, c0, c0); ctx.restore();
}
// tajo recto: el corte relámpago del Filo, una línea fina de punta a punta que se ensancha y se corta
export function dibujarTajo(ctx, {x1, y1, x2, y2, k, sc = 2, borde = '#ffd6e4'}) {
  const g2 = Math.max(0, (k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75)) * 4 * sc;
  ctx.save(); ctx.lineCap = 'butt';
  for (const [col, w] of [[borde, g2 + 2 * sc], ['#ffffff', Math.max(sc, g2 * 0.5)]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  ctx.restore();
}
// el golpe de cada arma (calabozo y plaza). Devuelve true si ya lo dibujó entero.
export function dibujarGolpe(ctx, {x, y, a, k, es, fam, FF, combo = 1, borde = '#ffd6e4', sc = 2, x2 = null, y2 = null}) {
    const R0 = (FF.alcance || 30) * 0.95 + 8, lado = combo % 2 ? 1 : -1, LL = (FF.alcance || 30) * 1.6;
    if (es === 'estoque') { if (combo === 3) { for (const [o, dl] of [[-0.2, 0], [0.2, 0.12], [0, 0.24]]) { const k2 = (k - dl) / 0.76; if (k2 >= 0 && k2 < 1) dibujarEstocada(ctx, {x, y, a: a + o, k: k2, largo: LL, sc, borde}); } } else dibujarEstocada(ctx, {x, y, a: a + lado * 0.12, k: k, largo: LL * 0.9, sc, borde}); return true; }
    if (es === 'filo') { if (x2 != null) { dibujarTajo(ctx, {x1: x, y1: y, x2, y2, k: k, sc, borde}); } else dibujarLuna(ctx, {x, y, a: a, k: k, R: R0 * 1.05, sc, lado, borde, grosor: 0.5}); return true; }
    if (es === 'pesada') { dibujarLuna(ctx, {x, y, a: a, k: k, R: R0 * 1.3, sc, lado, borde, grosor: 1.2}); return true; }
    if (es === 'sable' && combo === 3) { dibujarAnillo(ctx, {x, y, k: k, R: R0, sc, borde}); return true; }
    if (es === 'tizona') { if (combo === 3) { dibujarLuna(ctx, {x, y, a: a + 0.6, k: k, R: R0, sc, lado: 1, borde: '#ff9b2f'}); dibujarLuna(ctx, {x, y, a: a - 0.6, k: k, R: R0, sc, lado: -1, borde: '#ff9b2f'}); } else dibujarLuna(ctx, {x, y, a: a, k: k, R: R0, sc, lado, borde: '#ff9b2f'}); return true; }
    if (es === 'hoja') { dibujarLuna(ctx, {x, y, a: a, k: k, R: R0, sc, lado, borde, grosor: 0.7}); if (k > 0.18) dibujarLuna(ctx, {x, y, a: a, k: (k - 0.18) / 0.82, R: R0 * 0.78, sc, lado: -lado, borde, grosor: 0.7}); return true; }
    if (es === 'tridente') { for (const o of [-0.22, 0, 0.22]) dibujarEstocada(ctx, {x, y, a: a + o, k: k, largo: LL * 0.85, sc, borde}); return true; }
    if (FF.tipo === 'giro') dibujarAnillo(ctx, {x, y: y + 4 * sc, k: k, R: (FF.alcance || 28) + 6, sc, borde});
    if (FF.tipo === 'estocada' || (fam === 'espada' && combo === 3)) { dibujarEstocada(ctx, {x, y, a: a, k: k, largo: (FF.alcance || 30) * 1.7, sc, borde}); return true; }
    if (FF.tipo === 'corte') { dibujarLuna(ctx, {x, y, a: a, k: k, R: (FF.alcance || 30) * 0.95 + 8, sc, lado: combo % 2 ? 1 : -1, borde}); return true; }
  return false;
}
