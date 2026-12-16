// Los cuatro secretos de las Tierras, dibujados a mano en pixel: no tienen cartel ni pista.
//  - comedor: una mesa de oficina con su almuerzo y un termo, perdida en la bruma;
//  - reloj: un reloj de control con su tarjetero, clavado entre las tumbas;
//  - madriguera: un montículo con un hoyo junto a la fogata; a veces brillan dos ojos;
//  - aleta: una aleta que da vueltas en el lago (se encuentra desde la orilla).
import {SECRETOS_TIERRAS} from './plaza-tierras.mjs';

const R = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const sombra = (ctx, x, y, rx, ry, a = 0.25) => { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
const destello = (ctx, x, y, t, sem) => { if (Math.floor(t / 650 + sem) % 5) return; const b = Math.floor(t / 120) % 3; R(ctx, '#fff3a0', x, y - b, 1, 3); R(ctx, '#fff3a0', x - 1, y + 1 - b, 3, 1); };

// Mesa de oficina: cubierta de melamina, patas de metal, una silla con ruedas, el almuerzo (tupper rojo) y un termo.
function comedor(ctx, s, t, visto, enT) {
  const x = Math.round(s.x), y = Math.round(s.y);
  sombra(ctx, x, y + 1, 22, 4);
  // silla (atrás, a la izquierda): respaldo azul, base con ruedas
  R(ctx, '#1d1724', x - 22, y - 20, 10, 12); R(ctx, '#3b5a8c', x - 21, y - 19, 8, 10); R(ctx, '#4f74ad', x - 21, y - 19, 8, 2);
  R(ctx, '#1d1724', x - 20, y - 8, 7, 3); R(ctx, '#3b5a8c', x - 19, y - 7, 5, 1);
  R(ctx, '#1d1724', x - 17, y - 5, 1, 4); R(ctx, '#1d1724', x - 21, y - 1, 9, 1); R(ctx, '#55505e', x - 22, y, 2, 1); R(ctx, '#55505e', x - 13, y, 2, 1);
  // patas de la mesa
  R(ctx, '#1d1724', x - 15, y - 9, 2, 10); R(ctx, '#1d1724', x + 13, y - 9, 2, 10);
  R(ctx, '#8a8898', x - 14, y - 9, 1, 9); R(ctx, '#8a8898', x + 14, y - 9, 1, 9);
  // cubierta (borde oscuro, cara clara, canto)
  R(ctx, '#1d1724', x - 18, y - 15, 36, 7); R(ctx, '#d9c9a8', x - 17, y - 14, 34, 3); R(ctx, '#b8a482', x - 17, y - 11, 34, 2);
  R(ctx, '#efe2c4', x - 17, y - 14, 34, 1);
  // tupper rojo con tapa (abierto y vacío si ya lo encontraste)
  const abre = visto ? 1 : enT ? Math.min(1, (t - enT) / 300) : 0;
  R(ctx, '#1d1724', x - 9, y - 21, 12, 7); R(ctx, '#c84a4a', x - 8, y - 20, 10, 5); R(ctx, '#e26a5e', x - 8, y - 20, 10, 1);
  if (abre < 1) { R(ctx, '#1d1724', x - 10, y - 23, 14, 3); R(ctx, '#f0e6e0', x - 9, y - 22, 12, 1); }
  else { R(ctx, '#1d1724', x - 11, y - 26, 3, 6); R(ctx, '#f0e6e0', x - 10, y - 25, 1, 4); R(ctx, '#3a2a2a', x - 7, y - 19, 8, 3); }
  // termo verde y su taza humeante
  R(ctx, '#1d1724', x + 6, y - 27, 6, 13); R(ctx, '#3f8a5a', x + 7, y - 26, 4, 11); R(ctx, '#5fb07a', x + 7, y - 26, 1, 11); R(ctx, '#d8d4c8', x + 7, y - 27, 4, 2);
  R(ctx, '#1d1724', x + 13, y - 19, 5, 5); R(ctx, '#f2ead8', x + 14, y - 18, 3, 3);
  if (!visto) for (let i = 0; i < 2; i++) { const k = ((t / 900 + i * 0.5) % 1); ctx.globalAlpha = 0.6 * (1 - k); R(ctx, '#ffffff', x + 15 + Math.round(Math.sin(t / 300 + i * 2) * 1.5), y - 21 - Math.round(k * 10), 1, 2); }
  ctx.globalAlpha = 1;
  // la tarjeta de identificación colgando del borde
  R(ctx, '#1d1724', x - 2, y - 9, 6, 6); R(ctx, '#f2ead8', x - 1, y - 8, 4, 4); R(ctx, '#3b5a8c', x - 1, y - 8, 4, 1);
  if (!visto) destello(ctx, x - 3, y - 26, t, 1);
}
// Reloj de control: poste de madera, caja beige con esfera, ranura arriba y tarjetero de un lado.
function reloj(ctx, s, t, visto, enT) {
  const x = Math.round(s.x), y = Math.round(s.y);
  sombra(ctx, x, y + 1, 10, 3);
  R(ctx, '#1d1724', x - 2, y - 14, 4, 15); R(ctx, '#6e4a30', x - 1, y - 14, 2, 15); R(ctx, '#8a5e3c', x - 1, y - 14, 1, 15);
  // caja
  R(ctx, '#1d1724', x - 8, y - 34, 16, 21); R(ctx, '#d8cdb0', x - 7, y - 33, 14, 19); R(ctx, '#eee5cc', x - 7, y - 33, 14, 1); R(ctx, '#b0a488', x - 7, y - 16, 14, 2);
  // esfera con la hora de verdad
  R(ctx, '#1d1724', x - 5, y - 31, 10, 10); R(ctx, '#fbf6e8', x - 4, y - 30, 8, 8);
  const d = new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * Math.PI * 2, m = d.getMinutes() / 60 * Math.PI * 2, cx = x, cy = y - 26;
  ctx.fillStyle = '#1d1724'; for (let i = 1; i <= 3; i++) ctx.fillRect(Math.round(cx + Math.sin(m) * i), Math.round(cy - Math.cos(m) * i), 1, 1);
  for (let i = 1; i <= 2; i++) ctx.fillRect(Math.round(cx + Math.sin(h) * i), Math.round(cy - Math.cos(h) * i), 1, 1);
  R(ctx, '#c84a4a', cx, cy, 1, 1);
  // ranura y tarjeta (marcada y asomada si ya lo encontraste)
  R(ctx, '#1d1724', x - 4, y - 19, 8, 2);
  const sube = visto ? 5 : enT ? Math.min(5, Math.floor((t - enT) / 60)) : 0;
  if (sube) { R(ctx, '#1d1724', x - 3, y - 19 - sube, 6, sube + 1); R(ctx, '#f2ead8', x - 2, y - 18 - sube, 4, sube); R(ctx, '#c84a4a', x - 1, y - 17 - sube, 2, 1); }
  // tarjetero al costado con tres tarjetas
  R(ctx, '#1d1724', x + 8, y - 30, 6, 14); R(ctx, '#55505e', x + 9, y - 29, 4, 12);
  for (let i = 0; i < 3; i++) { R(ctx, '#f2ead8', x + 9, y - 31 + i * 4, 3, 3); R(ctx, '#3b5a8c', x + 9, y - 31 + i * 4, 3, 1); }
  if (!visto) destello(ctx, x + 7, y - 36, t, 2);
}
// Madriguera: montículo de tierra con un hoyo; de vez en cuando parpadean dos ojos. Al encontrarla, sale el bicho y se esconde.
function madriguera(ctx, s, t, visto, enT) {
  const x = Math.round(s.x), y = Math.round(s.y);
  sombra(ctx, x, y + 1, 18, 4, 0.22);
  // montículo redondo: filas de tierra cada vez más angostas hacia arriba, con borde oscuro y luz arriba a la izquierda
  const filas = [18, 17, 16, 14, 12, 9, 6];
  filas.forEach((w, i) => { R(ctx, '#1d1724', x - w - 1, y - i - 1, w * 2 + 2, 1); });
  R(ctx, '#1d1724', x - filas[6], y - 8, filas[6] * 2, 1);
  filas.forEach((w, i) => { R(ctx, i < 2 ? '#5e4430' : '#7a5a3a', x - w, y - i - 1, w * 2, 1); if (i > 2) R(ctx, '#96704a', x - w, y - i - 1, Math.round(w * 0.8), 1); });
  // la boca del hoyo: un arco negro con el borde de tierra removida
  R(ctx, '#140f18', x - 5, y - 5, 10, 5); R(ctx, '#140f18', x - 4, y - 6, 8, 1); R(ctx, '#140f18', x - 6, y - 3, 12, 3);
  R(ctx, '#5e4430', x - 7, y - 1, 14, 1); R(ctx, '#96704a', x - 8, y, 3, 1); R(ctx, '#96704a', x + 5, y, 4, 1);
  // piedritas y pasto
  R(ctx, '#9e99b8', x + 12, y - 2, 2, 2); R(ctx, '#6e6a80', x + 12, y - 1, 2, 1); R(ctx, '#9e99b8', x - 15, y - 1, 2, 1);
  R(ctx, '#4f7450', x - 18, y - 2, 1, 2); R(ctx, '#4f7450', x + 17, y - 3, 1, 3); R(ctx, '#5b7f54', x + 16, y - 2, 1, 2);
  const sal = enT && t - enT < 1600 ? t - enT : 0;
  if (sal) { // una cabecita gris con orejas que se asoma, mira y vuelve a entrar
    const a = Math.round(Math.sin(Math.min(1, sal / 1600) * Math.PI) * 7);
    R(ctx, '#1d1724', x - 4, y - 6 - a, 8, a + 1); R(ctx, '#8a8898', x - 3, y - 5 - a, 6, a);
    R(ctx, '#1d1724', x - 4, y - 9 - a, 2, 3); R(ctx, '#1d1724', x + 2, y - 9 - a, 2, 3); R(ctx, '#e8a0a8', x - 3, y - 8 - a, 1, 2); R(ctx, '#e8a0a8', x + 3, y - 8 - a, 1, 2);
    R(ctx, '#1d1724', x - 2, y - 3 - a, 1, 1); R(ctx, '#1d1724', x + 1, y - 3 - a, 1, 1); R(ctx, '#e8a0a8', x - 1, y - 2 - a, 2, 1);
  } else if (!visto && Math.floor(t / 400) % 9 < 2 && Math.floor(t / 90) % 6) { R(ctx, '#ffe066', x - 3, y - 3, 1, 1); R(ctx, '#ffe066', x + 2, y - 3, 1, 1); }
}
// Aleta: un triángulo gris que corta el agua en círculos, con su estela; cada tanto se hunde.
function aleta(ctx, s, t) {
  const fase = t / 2600, cx = s.x + Math.cos(fase) * 34, cy = s.y + Math.sin(fase) * 16, dir = -Math.sin(fase) >= 0 ? 1 : -1;
  const hunde = (t / 1000) % 14 > 12 ? Math.min(1, ((t / 1000) % 14 - 12) * 2) * (1 - Math.max(0, ((t / 1000) % 14 - 13.5) * 2)) : 0;
  const x = Math.round(cx), y = Math.round(cy), alto = Math.round(12 * (1 - hunde));
  // estela: tres arcos blancos detrás
  ctx.globalAlpha = 0.5; for (let i = 1; i <= 3; i++) { const f = fase - i * 0.12; R(ctx, '#d8f8ff', Math.round(s.x + Math.cos(f) * 34) - 2, Math.round(s.y + Math.sin(f) * 16), 4 - i, 1); }
  ctx.globalAlpha = 1;
  if (alto <= 0) return;
  for (let i = 0; i < alto; i++) { const w = Math.max(1, Math.round((i + 1) * 0.7)); ctx.fillStyle = '#1d1724'; ctx.fillRect(dir > 0 ? x - w : x, y - alto + i, w + 1, 1); }
  for (let i = 1; i < alto; i++) { const w = Math.max(1, Math.round(i * 0.7) - 1); ctx.fillStyle = i < 3 ? '#8a8898' : '#5e6a7a'; ctx.fillRect(dir > 0 ? x - w : x + 1, y - alto + i, w, 1); }
  R(ctx, '#d8f8ff', x - 5, y, 11, 1); ctx.globalAlpha = 0.35; R(ctx, '#d8f8ff', x - 8, y + 2, 4, 1); R(ctx, '#d8f8ff', x + 5, y + 2, 4, 1); ctx.globalAlpha = 1; // el agua que corta
}
const DIBUJO = {comedor, reloj, madriguera, aleta};

// Los secretos van ordenados por profundidad con todo lo demás (la aleta va casi a ras de agua).
export function objetos(lista, vista, t, ctx, estado) {
  const [vx, vy, vw, vh] = vista;
  for (const s of SECRETOS_TIERRAS) if (s.x > vx - 60 && s.x < vx + vw + 60 && s.y > vy - 60 && s.y < vy + vh + 60) {
    const visto = estado.secT?.includes(s.id), enT = estado.secEn?.[s.id];
    lista.push({y: s.id === 'aleta' ? s.y - 40 : s.y, fn: () => DIBUJO[s.id](ctx, s, t, visto && !enT, enT)});
  }
}
// Qué se hace en cada uno (el botón aparece solo de muy cerca, y solo mientras no lo hayas encontrado).
const ACCION = {comedor: 'Abrir', reloj: 'Marcar', madriguera: 'Asomarse', aleta: 'Mirar'};
export function lugares(secT) {
  return SECRETOS_TIERRAS.filter((s) => !secT?.includes(s.id)).map((s) => ({kind: 'secretoT', id: s.id, x: s.bx, y: s.by, label: ACCION[s.id], icon: 'estrellita', rect: [s.bx - 12, s.by - 24, 24, 26]}));
}
