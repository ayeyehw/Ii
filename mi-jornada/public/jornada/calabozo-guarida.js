// La Guarida larga: el dibujo de sus cosas propias (fogata y brasas de las caídas).
// La fogata es arte prestado que solo se ve dentro de la Guarida: ver calabozo/guarida/LEEME.md.

// fogata.png: 6 cuadros de 40×47 en una fila; las piedras tocan el suelo en la fila 45 y el centro está en x = 20
export const FOGATA = {w: 40, h: 47, n: 6};

// La fogata con los pies en (x, y). Prendida: la llama se mueve. Fría: el primer cuadro, apagado y sin luz.
export function dibujarFogata(ctx, img, x, y, t, prendida) {
  if (!img) return;
  const f = prendida ? Math.floor(t / 110) % FOGATA.n : 0, dx = Math.round(x - 20), dy = Math.round(y - 45);
  if (!prendida) { ctx.save(); ctx.filter = 'brightness(0.45)'; }
  ctx.drawImage(img, f * FOGATA.w, 0, FOGATA.w, FOGATA.h, dx, dy, FOGATA.w, FOGATA.h);
  if (!prendida) ctx.restore();
}

// La luz tibia de la fogata prendida: un halo sobre la llama y una mancha en el suelo. Va con 'lighter', después de
// la penumbra de la sala (si se pintara antes, la penumbra la apagaría). `a` de 0 a 1: la luz que va entrando.
export function luzFogata(ctx, x, y, t, a) {
  if (a <= 0) return;
  const f = 1 + Math.sin(t / 97) * 0.06 + Math.sin(t / 41) * 0.04;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(x, y - 24, 2, x, y - 24, 54 * f); // amarilla más que roja: sobre las piedras azules la luz roja se ve rosada
  g.addColorStop(0, `rgba(255,196,48,${(0.26 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,170,40,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 64, y - 86, 128, 128);
  ctx.translate(x, y + 4); ctx.scale(1, 0.45);
  g = ctx.createRadialGradient(0, 0, 18, 0, 0, 66 * f);
  g.addColorStop(0, `rgba(255,186,70,${(0.3 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,160,50,0)');
  ctx.fillStyle = g; ctx.fillRect(-70, -70, 140, 140);
  ctx.restore();
}

// Las tres brasas del HUD, junto a los corazones: cada caída apaga una. Pixel art propio (7×8), escala k.
const BRASA = ['...k...', '..kok..', '..kyok.', '.kyyyk.', 'kyywyyk', 'kywwwyk', 'kywwwyk', '.kkkkk.'];
const VIVA = {k: '#2a1418', o: '#e0602e', y: '#ffa53c', w: '#fff0b0'}, APAGADA = {k: '#161b27', o: '#3a4458', y: '#4a5670', w: '#64708a'};
export function brasasHud(ctx, x, y, k, vivas) {
  for (let i = 0; i < 3; i++) {
    const pal = i < vivas ? VIVA : APAGADA, bx = Math.round(x + i * 9 * k);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) { const ch = BRASA[r][c]; if (ch === '.') continue; ctx.fillStyle = pal[ch]; ctx.fillRect(bx + c * k, Math.round(y + r * k), k, k); }
  }
}

// Hielo del suelo (frena al caminar): una mancha celeste translúcida de borde irregular por los cuatro lados (siempre
// dentro del rectángulo que frena), con el canto de arriba claro y el de abajo más oscuro (se ve el grosor), reflejos
// en diagonal y unos destellos fijos que salen del propio rectángulo (no titilan). Dibujo propio, pintado una vez.
const HIELOS = new Map();
export function dibujarHieloSuelo(ctx, q) {
  const k = q.join(','); if (!HIELOS.has(k)) HIELOS.set(k, pintarHielo(q));
  const c = HIELOS.get(k); if (c) ctx.drawImage(c, q[0], q[1]);
}
function pintarHielo([x, y, w, h]) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), px = im.data;
  const fr = (i) => { const v = Math.sin(x * 12.9898 + y * 78.233 + i * 37.719) * 43758.5453; return v - Math.floor(v); };
  const onda = (t, k) => Math.max(0, Math.round(1.6 + Math.sin(t * 0.27 + fr(k) * 6.28) * 1.4 + Math.sin(t * 0.69 + fr(k + 4) * 6.28) * 0.8));
  const L = [], Rr = [], Tp = [], Bt = [], R = 6;
  for (let j = 0; j < h; j++) { L[j] = onda(j, 0); Rr[j] = onda(j, 1); }
  for (let i = 0; i < w; i++) { Tp[i] = onda(i, 2); Bt[i] = onda(i, 3); }
  const dentro = (i, j) => {
    if (i < 0 || j < 0 || i >= w || j >= h || i < L[j] || i >= w - Rr[j] || j < Tp[i] || j >= h - Bt[i]) return false;
    const dx = i < R ? R - i : i > w - 1 - R ? i - (w - 1 - R) : 0, dy = j < R ? R - j : j > h - 1 - R ? j - (h - 1 - R) : 0;
    return dx * dx + dy * dy <= R * R;
  };
  const pon = (i, j, [r, gg, b, a]) => { const o = (j * w + i) * 4; px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = a; };
  const P = 27 + Math.round(fr(9) * 8), off = Math.round(fr(10) * P);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!dentro(i, j)) continue;
    const u = (i + j + off) % P;
    let col = u < 3 ? [214, 242, 255, 74] : u > 6 && u < 8 ? [214, 242, 255, 58] : [140, 200, 255, 54]; // reflejos en diagonal
    if (!dentro(i, j + 1) || !dentro(i, j + 2)) col = [52, 98, 168, 112]; // el canto de abajo: el grosor del hielo
    else if (!dentro(i, j - 1)) col = [226, 247, 255, 140]; // el canto de arriba, con luz
    else if (!dentro(i - 1, j)) col = [206, 238, 255, 100];
    else if (!dentro(i + 1, j)) col = [72, 122, 192, 92];
    pon(i, j, col);
  }
  g.putImageData(im, 0, 0);
  const n = Math.max(2, Math.round(w * h / 1300));
  for (let k = 0; k < n; k++) {
    const gx = 8 + Math.floor(fr(k + 11) * Math.max(1, w - 20)), gy = 6 + Math.floor(fr(k + 23) * Math.max(1, h - 14));
    g.fillStyle = 'rgba(245,253,255,0.9)'; g.fillRect(gx, gy + 2, 1, 1); g.fillRect(gx + 1, gy + 1, 1, 1); g.fillRect(gx + 2, gy, 1, 1);
    g.fillStyle = 'rgba(245,253,255,0.4)'; g.fillRect(gx + 4, gy + 1, 1, 1); g.fillRect(gx + 5, gy, 1, 1);
  }
  return c;
}

// La pared rajada que esconde una sala: grietas oscuras con un filo de luz, para que se lean sobre el muro de noche.
export function rajaMuro(ctx, x, y) {
  const L = [[-7, -6, -1, 0], [-1, 0, -4, 6], [-1, 0, 6, -3], [6, -3, 4, 7], [-4, 6, -6, 9]];
  ctx.save(); ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(190,210,255,0.5)'; ctx.beginPath(); for (const [a, b, c, d] of L) { ctx.moveTo(x + a + 1.5, y + b + 0.5); ctx.lineTo(x + c + 1.5, y + d + 0.5); } ctx.stroke();
  ctx.strokeStyle = '#05040a'; ctx.beginPath(); for (const [a, b, c, d] of L) { ctx.moveTo(x + a + 0.5, y + b + 0.5); ctx.lineTo(x + c + 0.5, y + d + 0.5); } ctx.stroke();
  ctx.restore();
}
