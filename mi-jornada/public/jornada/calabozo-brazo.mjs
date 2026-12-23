// El brazo del personaje: se estira por encima (o por detrás) del dibujo de siempre, con su piel y su manga.
// Un hueso recto de 2 px desde el hombro; la mano va cerrada (agarra) o abierta (llama al hacha).
const B = '#1d2235', SALE = 190, ATRAPA = 200;
const sal = (k) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;

// Qué hace el brazo mientras el hacha anda suelta: {a, largo (0 a 1), mano: 'puño' | 'palma', tira} o null.
export function poseHacha(h, t, x, y, regresoT = -1e9) {
  if (!h) { const e = t - regresoT; return e >= 0 && e < ATRAPA ? {a: null, largo: 1 - 0.55 * sal(e / 90), mano: 'puño'} : null; } // la atrapa y el brazo cede
  const e = t - h.t, hacia = Math.atan2(h.y - (y - 7), h.x - x), izq = Math.cos(h.a) < 0 ? -1 : 1;
  if (h.st === 'alza') return {a: h.a - izq * 2.1 * Math.min(1, e / 90), largo: 0.9, mano: 'puño'}; // la echa atrás
  if (h.st === 'va' && !h.salto && e < SALE) return {a: h.a + izq * 0.5 * sal(e / SALE), largo: 1, mano: 'palma'}; // el brazo queda estirado tras soltarla
  if (h.st === 'tira') return {a: hacia, largo: 0.6 + 0.4 * sal(e / 70), mano: 'palma', tira: 1}; // manito abierta: ven
  if (h.st === 'vuelve') return {a: hacia, largo: 1, mano: 'palma', tira: 1};
  if (h.brava) return {a: hacia, largo: 0.85 + 0.15 * Math.sin(t / 60), mano: 'palma'}; // la dirige desde lejos
  return null;
}

// Los pixeles del brazo, desde el hombro en (0, 0). Hacia arriba es más largo y sale por el costado de la cabeza: ningún sombrero lo tapa.
export function huesoBrazo(a, largo, mano) {
  const c = Math.cos(a), s = Math.sin(a), L = (s < 0 ? 6 + 4 * -s : 6 - s) * largo, px = Math.abs(c) >= Math.abs(s) ? 0 : 1, manga = [], piel = [], n = Math.max(3, Math.round(L));
  for (let i = 0; i <= n; i++) { const x = Math.round(c * i), y = Math.round(s * i); (i < n - 2 ? manga : piel).push([x, y], [x + px, y + 1 - px]); }
  const mx = Math.round(c * n), my = Math.round(s * n);
  if (mano === 'palma') { // la manito abierta: palma de tres pixeles de ancho y el pulgar hacia arriba
    const L8 = Math.round(a / (Math.PI / 4)) * Math.PI / 4, ux = Math.round(Math.cos(L8)), uy = Math.round(Math.sin(L8)), vx = c < 0 ? uy : -uy, vy = c < 0 ? -ux : ux; // en ocho direcciones, para que no se rompa
    if (ux && uy) { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) piel.push([mx + i, my + j]); piel.push(uy < 0 ? [mx - ux, my - 2] : [mx + ux * 2, my - 1]); }
    else { for (const d of [-1, 0, 1]) for (const f of [0, 1]) piel.push([mx + ux * f + vx * d, my + uy * f + vy * d]); piel.push(uy ? [mx - 2, my] : [mx - vx * 2, my - vy * 2]); }
  }
  if (mano !== 'palma') piel.push([mx + Math.round(c), my + Math.round(s)], [mx + Math.round(c) + px, my + Math.round(s) + 1 - px]);
  return {manga, piel, punta: [mx, my]};
}

export function crearBrazo({G}) {
  const tonos = new Map();
  const tono = (c) => { // la piel sale de la cara y la manga del torso, del primer cuadro quieto
    let v = tonos.get(c); if (v) return v; const cv = document.createElement('canvas'); cv.width = cv.height = 24; const g = cv.getContext('2d', {willReadFrequently: true});
    g.drawImage(G.atlas, (c % 6) * G.A.chars.w, Math.floor(c / 6) * G.A.chars.h, 24, 24, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let b = 24; while (b > 1 && ![...Array(24)].some((_, x) => d[((b - 1) * 24 + x) * 4 + 3])) b--;
    const moda = (y0, y1, ok) => { const n = new Map(); for (let y = y0; y < y1; y++) for (let x = 5; x < 19; x++) { const i = (y * 24 + x) * 4, [r, gg, bb] = d.subarray(i, i + 3); if (d[i + 3] < 200 || r + gg + bb < 200 || !ok(r, gg, bb)) continue; const k = `rgb(${r},${gg},${bb})`; n.set(k, (n.get(k) || 0) + 1); } return [...n].sort((p, q) => q[1] - p[1])[0]?.[0]; };
    const blanca = (r, gg, bb) => Math.min(r, gg, bb) > 220, clara = moda(b - 12, b, blanca), manga = moda(b - 6, b - 3, () => true) || '#9aa2bf', piel = clara || moda(b - 12, b - 6, (r, gg, bb) => r > gg && gg > bb && r > 130) || moda(b - 12, b - 6, () => true) || '#f6d2b0';
    v = {manga, piel}; tonos.set(c, v); return v;
  };
  return function brazo(ctx, c, x, y, flip, p, t) {
    if (!p || !G.A) return; const a = p.a ?? (flip ? Math.PI : 0), {manga, piel} = tono(c), h = huesoBrazo(a, p.largo, p.mano), lado = Math.abs(Math.cos(a)) < 0.2 ? (flip ? -1 : 1) : Math.cos(a) < 0 ? -1 : 1, sube = Math.max(0, -Math.sin(a) - 0.3), X = Math.round(x) + (lado < 0 ? -3 : 2) + Math.round(lado * sube * 5), Y = Math.round(y) - 7, todo = [...h.manga, ...h.piel], hay = new Set(todo.map((q) => q.join()));
    ctx.fillStyle = B; for (const [u, v] of todo) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!hay.has((u + i) + ',' + (v + j))) ctx.fillRect(X + u + i, Y + v + j, 1, 1);
    ctx.fillStyle = manga; for (const [u, v] of h.manga) ctx.fillRect(X + u, Y + v, 1, 1); ctx.fillStyle = piel; for (const [u, v] of h.piel) ctx.fillRect(X + u, Y + v, 1, 1);
    if (p.tira) for (let i = 0; i < 4; i++) { const k = 1 - (t / 260 + i / 4) % 1, aa = a + (i - 1.5) * 0.42, d = 4 + k * 9; ctx.fillStyle = k > 0.5 ? '#f7c548' : '#fff3a0'; ctx.fillRect(Math.round(X + h.punta[0] + Math.cos(aa) * d), Math.round(Y + h.punta[1] + Math.sin(aa) * d), 1, 1); } // chispas que se juntan en la palma
  };
}
