// Quemar, envenenar y congelar. Cada arma con elemento deja el suyo, y dos juntos hacen otra cosa:
//   veneno + fuego: estalla.   hielo + golpe fuerte: se hace pedazos (y si estaba envenenado, los pedazos envenenan).
//   hielo + fuego: vapor, que deja lentos a los de cerca.   Un envenenado que muere se lo pega al vecino.
// Las bendiciones usan lo mismo. Reglas puras arriba; abajo, cómo se ve cada estado sobre el enemigo.
export const ESTADO = {
  deArma: {fuego: 'quema', veneno: 'vene', hojas: 'vene', hielo: 'hielo'}, // elemento del arma: estado que deja
  prob: {quema: 0.3, vene: 0.34, hielo: 0.22}, sube: 0.14, // si no prende, el próximo golpe al mismo tiene más suerte: nunca pasan más de seis
  hielo: {ms: 1150, descansa: 2600, jefe: 2600}, // descansa: después de congelarse no se vuelve a congelar altiro. Un jefe no se congela: queda quebradizo
  pedazos: {dano: 2.1, jefe: 1.35, remata: 0.22, r: 34, otros: 0.5}, // remata: si lo deja con menos de esto de su vida, se acabó
  vapor: {dano: 0.6, r: 36, lento: 1900}, contagio: 38,
};
// ¿Prende con este golpe? e guarda cuántas veces seguidas no prendió. azar: de 0 a 1
export function prende(e, k, azar) { const f = (e.falla ||= {}); if (azar < ESTADO.prob[k] + (f[k] || 0) * ESTADO.sube) { f[k] = 0; return true; } f[k] = (f[k] || 0) + 1; return false; }
// Lo que pasa cuando le llega `llega` a un enemigo que ya tiene algo
export function reaccion(e, llega, now) {
  const frio = now < (e.hielo || 0);
  if (llega === 'quema') return frio ? 'vapor' : e.vene ? 'estalla' : null;
  if (llega === 'vene') return e.quema ? 'estalla' : null;
  if (llega === 'hielo') return e.quema ? 'vapor' : null;
  return null;
}
export const puedeHelar = (e, now) => now >= (e.hieloD || 0);
// Cuánto pega el golpe que lo hace pedazos, o null si no estaba helado. fuerte: gracia, salida del dash, relevo, martillo, hacha…
export function pedazos(e, d, fuerte, now) {
  if (!fuerte) return null; const P = ESTADO.pedazos;
  if (e.jefe) return now < (e.frio || 0) ? d * P.jefe : null;
  if (now >= (e.hielo || 0)) return null; const g = d * P.dano; return e.hp - g < e.max * P.remata ? Math.max(g, e.hp) : g;
}

// ---------- cómo se ve ----------
const px = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
// prismas: [x, alto, medio ancho, inclinación]; crecen desde el piso y le tapan las piernas y el pecho
const PRISMAS = [[-7, 9, 2, -0.22], [6, 11, 2, 0.24], [-3, 15, 3, -0.1], [3, 13, 3, 0.12], [0, 8, 3, 0]];
export function dibujarHelado(ctx, x, y, esc, now, desde, hasta) {
  const k = Math.min(1, (now - desde) / 110), queda = hasta - now, tiembla = queda < 260 ? Math.round(Math.sin(now / 18)) : 0; if (queda <= 0) return;
  px(ctx, x - 8 * esc, y - 1, Math.round(16 * esc), 2, '#2f6aa8'); px(ctx, x - 7 * esc, y - 1, Math.round(14 * esc), 1, '#5fb8e8');
  for (const [dx, h0, w0, inc] of PRISMAS) { const h = Math.round(h0 * esc * k), w = Math.max(1, Math.round(w0 * esc * 0.9));
    for (let j = 0; j < h; j++) { const p = j / h, l = p > 0.62 ? Math.max(0, Math.round(w * (1 - (p - 0.62) / 0.38))) : w, cx = Math.round(x + dx * esc + j * inc) + tiembla, f = Math.round(y) - j;
      px(ctx, cx - l - 1, f, 1, 1, '#1f4a80'); px(ctx, cx + l + 1, f, 1, 1, '#1f4a80'); ctx.globalAlpha = 0.86; px(ctx, cx - l, f, l + 1, 1, p > 0.75 ? '#ffffff' : '#bfe9ff'); px(ctx, cx + 1, f, l, 1, (j + dx) % 5 === 0 ? '#8fd4f5' : '#5fb8e8'); ctx.globalAlpha = 1; } }
}
export function dibujarQuema(ctx, x, y, esc, now, fase = 0) { // lenguas que suben por el cuerpo, se doblan y sueltan una chispa
  for (const [i, dx, dy] of [[0, -6, 2], [1, 5, 3], [2, -1, 9], [3, 3, 13]]) { const t = Math.floor(now / 80 + fase * 3) + i * 3, h = Math.round([6, 8, 10, 8, 7][t % 5] * Math.sqrt(esc)), dob = [0, 1, 1, 0, -1, -1][t % 6], bx = Math.round(x + dx * esc), by = Math.round(y - dy * esc);
    for (let j = 0; j < h; j++) { const p = j / h, w = p < 0.18 ? 1 : p < 0.5 ? 2 : p < 0.78 ? 1 : 0, cx = bx + (p > 0.45 ? dob : 0) + (p > 0.8 ? dob : 0); px(ctx, cx - w, by - j, w * 2 + 1, 1, p > 0.7 ? '#de523e' : '#f0742e'); if (w) px(ctx, cx - w + 1, by - j, Math.max(1, w * 2 - 1), 1, '#ffab3d'); if (w > 1 && p < 0.42) px(ctx, cx, by - j, 1, 1, '#fff1a8'); }
    if (t % 5 === 2) px(ctx, bx + dob * 2, by - h - 2, 1, 1, '#ffd968'); }
}
export function dibujarVeneno(ctx, x, y, esc, now, fase = 0) { // gotas que le escurren y burbujas que revientan arriba
  for (let i = 0; i < 4; i++) { const p = ((now / 760) + i * 0.27 + fase) % 1, bx = x + (i - 1.5) * 4 * esc, by = y - 4 * esc - p * 16 * esc, r = p < 0.75 ? 1 + (i % 2) : 0;
    if (r) { px(ctx, bx - r, by - r, r * 2 + 1, r * 2 + 1, '#2c5a3a'); px(ctx, bx - r + 1, by - r, r * 2 - 1, r * 2 + 1, '#4fa63a'); px(ctx, bx - r, by - r + 1, r * 2 + 1, r * 2 - 1, '#4fa63a'); px(ctx, bx, by - r + 1, 1, 1, '#f2ffc0'); }
    else for (const [a, b] of [[-2, 0], [2, 0], [0, -2]]) px(ctx, bx + a, by + b, 1, 1, '#a6dc4a'); }
}
