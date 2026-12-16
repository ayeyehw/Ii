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
