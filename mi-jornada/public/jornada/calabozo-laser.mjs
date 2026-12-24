// El láser y la marca de lo que no se devuelve. Se pinta por filas de pixeles del mundo: sin bordes borrosos ni dibujos girados.
import {anguloLaser} from './calabozo-combate.mjs?v=3';
const NOCHE = '#2a0716', SANGRE = '#a80f36', ROJO = '#f0264f', ROSA = '#ff8f94', LUZ = '#fff3e2';

// franja inclinada: del largo l0 al l1 y de t0 a t1 hacia el costado, pintada fila por fila
function franja(ctx, P, sc, x, y, a, l0, l1, t0, t1, col) {
  const c = Math.cos(a), s = Math.sin(a), ys = [l0, l1].flatMap((l) => [t0, t1].map((t) => l * s + t * c)); ctx.fillStyle = col;
  for (let j = Math.floor(y + Math.min(...ys)); j <= Math.ceil(y + Math.max(...ys)); j++) { // en la fila j, ¿desde qué x hasta qué x?
    const dy = j + 0.5 - y; let i0 = -1e9, i1 = 1e9; const corta = (k, m, lo, hi) => { if (Math.abs(k) < 1e-6) { if (m < lo || m > hi) i1 = -1e9; return; } const p = (lo - m) / k, q = (hi - m) / k; i0 = Math.max(i0, Math.min(p, q)); i1 = Math.min(i1, Math.max(p, q)); };
    corta(c, dy * s, l0, l1); corta(-s, dy * c, t0, t1); const A = Math.round(x + i0), B = Math.round(x + i1); if (B <= A) continue;
    const [px, py] = P(A, j); ctx.fillRect(Math.round(px), Math.round(py), (B - A) * sc, sc);
  }
}
export function dibujarLaser(ctx, P, sc, l, now) {
  const e = now - l.t0; if (e < 0 || e > l.dur + l.vive) return; const a = anguloLaser(l, now), x = l.x, y = l.y;
  if (e < l.dur) { // el aviso: dos hilos que se juntan sobre la línea por donde va a pasar
    const k = e / l.dur, t = (1 - k) * l.ancho * 0.9, paso = Math.floor(now / 45) % 8;
    for (let d = 6 + paso; d < l.largo; d += 8) franja(ctx, P, sc, x, y, a, d, Math.min(l.largo, d + 4 + k * 4), -0.5, 0.6, k > 0.6 ? ROSA : ROJO);
    for (const q of [-1, 1]) franja(ctx, P, sc, x, y, a, 4, 4 + (l.largo - 4) * Math.min(1, k * 1.6), q * t - 0.5, q * t + 0.6, SANGRE);
    const r = 1 + k * 4; for (const [w, col] of [[r + 1, NOCHE], [r, ROJO], [r - 2, LUZ]]) if (w > 0) franja(ctx, P, sc, x, y, 0, -w, w, -w * 0.8, w * 0.8, col); return;
  }
  const q = e - l.dur, sale = Math.min(1, q / 70), cae = Math.min(1, (l.vive - q) / 130), w = l.ancho / 2 * Math.min(sale, cae), L = l.largo * sale, tiembla = Math.floor(now / 40) % 3 * 0.4;
  if (w < 0.5) return;
  franja(ctx, P, sc, x, y, a, 2, L, -w - 1, w + 1, NOCHE); franja(ctx, P, sc, x, y, a, 2, L, -w, w, SANGRE); franja(ctx, P, sc, x, y, a, 2, L, -w * 0.72, w * 0.72, ROJO);
  for (let d = Math.floor(now / 5) % 22; d < L; d += 22) for (const s of [-1, 1]) franja(ctx, P, sc, x, y, a, d, Math.min(L, d + 9), s * w * 0.72 - 0.6, s * w * 0.72 + 0.8, ROSA); // nudos que corren por el borde
  franja(ctx, P, sc, x, y, a, 2, L, -w * 0.42 - tiembla, w * 0.42 + tiembla, ROSA); franja(ctx, P, sc, x, y, a, 2, L, -w * 0.22, w * 0.22, LUZ);
  const px = x + Math.cos(a) * L, py = y + Math.sin(a) * L; // donde muerde el muro
  for (let i = 0; i < 6; i++) { const g = i * 1.05 + Math.floor(now / 50) * 0.7, d = w + 1 + (i * 7 + Math.floor(now / 50) * 3) % 6; franja(ctx, P, sc, px + Math.cos(g) * d, py + Math.sin(g) * d, 0, -1, 1, -1, 1, i % 2 ? ROSA : LUZ); }
  for (const [r, c] of [[w + 2, NOCHE], [w + 1, ROJO], [w * 0.6, LUZ]]) for (const k of [1, 0.8, 0.45]) franja(ctx, P, sc, x, y, 0, -r * k, r * k, -r * Math.sqrt(1.16 - k * k), r * Math.sqrt(1.16 - k * k), c);
}
// lo que no se puede devolver lleva púas: se reconoce por la forma, sin destellos
export function puas(ctx, P, sc, x, y, r, now) {
  const g = Math.floor(now / 110) * 0.2;
  for (const [mas, col] of [[1, NOCHE], [0, ROJO]]) for (let i = 0; i < 8; i++) { const a = g + i * Math.PI / 4; for (let d = 0; d < 4 + mas; d++) { const w = Math.max(0.6, 2 - d * 0.5) + mas * 0.8; franja(ctx, P, sc, x, y, a, r + d - 1, r + d, -w, w, col); } }
}
