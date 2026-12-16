// Destellos de los poderes legendarios en la plaza. Usa los mismos dibujos que el calabozo
// (arte temporal de prototipo en calabozo/temporal/touhou, ver su LEEME).
// Cada hoja es una tira de cuadros: [ancho, alto, ancla x, ancla y, cuadros].
const TH = {hielo: [48, 48, 6, 24, 19], cristales: [30, 15, 15, 13, 4], chispaA: [36, 36, 18, 18, 17], nubeA: [44, 44, 22, 22, 18], onda: [52, 52, 26, 26, 42], llamaAzul: [16, 40, 8, 38, 8], pilar: [34, 69, 17, 66, 13], humoAzul: [46, 35, 23, 25, 27], lunaAzul: [44, 47, 22, 24, 16], arcoiris: [64, 59, 8, 30, 25], brasa: [60, 31, 30, 19, 19], columnaAzul: [30, 33, 15, 31, 10], estrellaAzul: [34, 34, 17, 17, 10], lunaRosa: [40, 37, 20, 18, 11], lunaFuego: [40, 40, 20, 20, 13], sol: [36, 36, 18, 18, 15], columnaFuego: [30, 50, 15, 48, 27]};
// Igual que en el calabozo: la nube del crítico en oro (y en rojo para el fuego), teñida por luminancia desde la azul.
TH.nubeR = TH.nubeA;
const TINTES = {nubeOro: ['nubeA', ['#5a3210', '#e0a030', '#fff2b8']]};
for (const [t, [b]] of Object.entries(TINTES)) TH[t] = TH[b];
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function teñir(im, pal) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), px = d.data, P3 = pal.map(hexRgb);
  for (let i = 0; i < px.length; i += 4) { if (!px[i + 3]) continue; const L = (px[i] * 0.3 + px[i + 1] * 0.5 + px[i + 2] * 0.2) / 255, k = Math.min(1, L * 1.4) * 2, j = Math.min(1, Math.floor(k)), f = k - j;
    for (let ch = 0; ch < 3; ch++) px[i + ch] = Math.round(P3[j][ch] + (P3[j + 1][ch] - P3[j][ch]) * Math.min(1, f)); }
  g.putImageData(d, 0, 0); return c;
}
const IM = {};
let cargado = false, lista = [];
export function cargarPoderFx() {
  if (cargado) return; cargado = true;
  for (const n of Object.keys(TH)) if (!TINTES[n]) { const i = new Image(); i.onload = () => { IM[n] = i; for (const [t, [b, pal]] of Object.entries(TINTES)) if (b === n) IM[t] = teñir(i, pal); }; i.src = `./calabozo/temporal/touhou/${n}.png?v=1`; }
}
// n: dibujo; x, y en el mapa; esc: tamaño. o: {tras (ms de espera), ms (por cuadro), rot, crece, largo (rayo que se estira), va: [dx, dy] (se mueve eso durante su vida)}
export function brillo(n, x, y, esc, o = {}, t) {
  if (!TH[n] || lista.length > 120) return;
  lista.push({n, x, y, esc, t0: t + (o.tras || 0), ms: o.ms || 40, rot: o.rot || 0, crece: o.crece || 0, largo: o.largo || 0, va: o.va || null, flip: !!o.flip});
}
export function dibujarBrillos(ctx, t) {
  if (!lista.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = false;
  lista = lista.filter((b) => {
    if (t < b.t0) return true;
    const [fw, fh, ax, ay, n] = TH[b.n], f = Math.floor((t - b.t0) / b.ms); if (f >= n) return false;
    const im = IM[b.n]; if (!im) return true;
    const k = f / n, e = b.esc * (1 + b.crece * k), x = b.x + (b.va ? b.va[0] * k : 0), y = b.y + (b.va ? b.va[1] * k : 0);
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (b.rot) ctx.rotate(b.rot); ctx.scale(e * (b.flip ? -1 : 1), e);
    if (b.largo) { // rayo largo: la punta del dibujo y la cola estirada hasta el largo
      const cw = fw - 8; ctx.drawImage(im, f * fw, 0, cw, fh, -ax, -ay, cw, fh); ctx.drawImage(im, f * fw + cw - 4, 0, 4, fh, -ax + cw, -ay, b.largo / e, fh);
      ctx.globalAlpha = 1 - k; ctx.drawImage(im, f * fw + cw - 4, 0, 4, fh, -ax + cw, -ay + fh * 0.25, b.largo / e, fh * 0.5); ctx.globalAlpha = 1;
    } else ctx.drawImage(im, f * fw, 0, fw, fh, -ax, -ay, fw, fh);
    ctx.restore(); return true;
  });
  ctx.restore();
}
export const brillosActivos = () => lista.map((b) => b.n);
