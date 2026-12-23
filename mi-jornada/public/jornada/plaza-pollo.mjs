// Cómo se dibuja el Pollo de Hule (jefe semanal del Nido), sus polluelos calavera, lo que deja al saltar y su nido.
// Las reglas (vida, daño, tiempos) viven en plaza-jefe.mjs. Las hojas salen de art/jefes/pollo.py.
import {JEFE} from './plaza-jefe.mjs';

const hoja = (n) => { const i = new Image(); i.src = `./plaza/pollo/${n}.png?v=1`; return i; };
const POLLO = hoja('pollo'), POLLUELO = hoja('polluelo'), CACAS = hoja('cacas');
const listo = (i) => i.complete && i.naturalWidth > 0;
export const C = {w: 92, h: 120, x: 46, y: 102}, FILA = {quieta: 0, anda: 5, salto: 10, grito: 15, muere: 20}, FURIA = 21; // cinco direcciones por animación
const GRITA = 620, CAE = 340;
// Hacia dónde mira: 0 abajo, 1 abajo-derecha, 2 derecha, 3 arriba-derecha, 4 arriba; las de la izquierda son las mismas al revés.
export function mira(a) { const n = ((Math.round((Math.PI / 2 - a) / (Math.PI / 4)) % 8) + 8) % 8; return n > 4 ? [8 - n, true] : [n, false]; }
// Qué cuadro toca: fila de la animación, cuadro, y cuánto va levantado del suelo.
export function pose(j, t, andando) {
  if (j.muerto) return {fila: 'muere', f: j.caeT ? Math.min(5, Math.floor((t - j.caeT) / 150)) : 5, alto: 0};
  const a = j.atk, tl = t - j.landT, tg = t - j.gritoT;
  if (a?.k === 'salto') {
    const k = Math.max(0, Math.min(1, (t - a.t0) / a.dur));
    if (k < 0.3) return {fila: 'salto', f: k < 0.1 ? 0 : 1, alto: 0, tiembla: k > 0.14 ? 1 : 0};
    const q = (k - 0.3) / 0.7; return {fila: 'salto', f: q < 0.55 ? 2 : 3, alto: Math.sin(q * Math.PI) * 74, q};
  }
  if (a?.k === 'grito') { const k = (t - a.t0) / a.dur; return {fila: 'grito', f: k < 0.35 ? 0 : 1, alto: 0, tiembla: k > 0.6 ? 1 : 0}; }
  if (tg >= 0 && tg < GRITA) return {fila: 'grito', f: 2 + Math.floor(tg / 70) % 4, alto: 0};
  if (tl >= 0 && tl < CAE) return {fila: 'salto', f: tl < 170 ? 4 : 5, alto: tl > 90 && tl < 250 ? 3 : 0};
  return andando ? {fila: 'anda', f: Math.floor(t / 115) % 6, alto: 0} : {fila: 'quieta', f: Math.floor(t / 150) % 6, alto: 0};
}
// ---------- piezas de píxel: óvalos sin bordes borrosos ----------
function ovalo(ctx, cx, cy, rx, ry) { cx = Math.round(cx); cy = Math.round(cy); for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); if (w > 0) ctx.fillRect(cx - w, cy + y, w * 2, 1); } }
function aro(ctx, cx, cy, rx, ry, g, corte) { // anillo de puntos gruesos; corte(ángulo) dice qué tramos van
  const n = Math.ceil((rx + ry) * 3.3); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (!corte || corte(a)) ctx.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), g, g > 1 ? g - 1 : 1); }
}
const YS = 0.55; // el suelo se ve inclinado
let tinte = null;
function blanco(img, sx, sy, w, h) {
  tinte ||= document.createElement('canvas'); tinte.width = w; tinte.height = h; const c = tinte.getContext('2d');
  c.drawImage(img, sx, sy, w, h, 0, 0, w, h); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); return tinte;
}
// ---------- el aviso en el suelo ----------
export function suelo(ctx, j, t) {
  const a = j.atk;
  if (!j.muerto && a) {
    const k = Math.max(0, Math.min(1, (t - a.t0) / a.dur)), salto = a.k === 'salto', x = salto ? a.x : j.x, y = salto ? a.y : j.y, late = Math.floor(t / (k > 0.7 ? 60 : 130)) % 2;
    ctx.fillStyle = 'rgba(224,70,79,.2)'; ovalo(ctx, x, y, a.r, a.r * YS); ctx.fillStyle = k > 0.8 && late ? 'rgba(255,214,120,.5)' : 'rgba(224,70,79,.34)'; ovalo(ctx, x, y, a.r * k, a.r * YS * k);
    ctx.fillStyle = '#5e1234'; aro(ctx, x, y + 1, a.r, a.r * YS, 2); ctx.fillStyle = late ? '#ffd98a' : '#ff6b5e'; aro(ctx, x, y, a.r, a.r * YS, 2, salto ? (q) => Math.floor((q + t / 900) * 16 / Math.PI) % 3 : null);
    if (salto) for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 + Math.PI / 4, d = a.r * (1.28 - 0.3 * k); // flechas que se cierran hacia donde cae
      const px = Math.round(x + Math.cos(q) * d), py = Math.round(y + Math.sin(q) * d * YS), sx = -Math.sign(Math.cos(q)), sy = -Math.sign(Math.sin(q)); ctx.fillStyle = '#5e1234'; ctx.fillRect(px - 1, py, 7, 2); ctx.fillRect(px - 1, py - 1, 2, 5); ctx.fillStyle = '#ffd98a'; for (let n = 0; n < 4; n++) { ctx.fillRect(px + sx * n, py, 1, 1); ctx.fillRect(px, py + sy * n, 1, 1); } }
    else for (let i = 0; i < 3; i++) { const r = a.r * (1 - ((k * 2 + i / 3) % 1)); if (r < 14) continue; ctx.fillStyle = i % 2 ? '#fff3c0' : '#ffb04a'; aro(ctx, x, y, r, r * YS, 1, (q) => Math.floor(q * 9 / Math.PI) % 2 === 0); } // el aire que se traga
  }
  const tl = t - j.landT; if (tl >= 0 && tl < 520) { // golpe al caer: onda gruesa y polvo que sale rodando
    const k = tl / 520, r = JEFE.salto.r * (0.55 + 0.6 * Math.sqrt(k)); ctx.globalAlpha = Math.min(1, (1 - k) * 2); ctx.fillStyle = '#fff3c0'; if (k < 0.55) aro(ctx, j.landX, j.landY, r, r * YS, k < 0.25 ? 3 : 2);
    for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6 + (i % 3) * 0.12, d = r * (0.95 + (i % 4) * 0.06), s = Math.round((5 - (i % 3)) * (1 - k * 0.8)); if (s < 1) continue; const px = j.landX + Math.cos(q) * d, py = j.landY + Math.sin(q) * d * YS - k * 5; ctx.fillStyle = '#9a6a48'; ovalo(ctx, px, py + 1, s, s); ctx.fillStyle = '#e0b886'; ovalo(ctx, px, py, s, s - 0.5); }
    ctx.globalAlpha = 1;
  }
}
// ---------- el pollo ----------
export function dibujar(ctx, j, t) {
  if (!listo(POLLO)) return;
  if (Math.hypot(j.x - (j.px ?? j.x), j.y - (j.py ?? j.y)) > 0.02) j.andaT = t; j.px = j.x; j.py = j.y;
  const p = pose(j, t, t - (j.andaT ?? -1e9) < 180), a = j.atk; let {x, y} = j, [d, al] = mira(a?.k === 'salto' ? Math.atan2(a.y - j.y, a.x - j.x) : j.a);
  if (p.q !== undefined) { x += (a.x - j.x) * p.q; y += (a.y - j.y) * p.q; }
  if (p.fila === 'grito' && d > 2) d = 4 - d; // chilla siempre de cara: si mira hacia arriba, se da vuelta
  if (p.fila === 'muere') { d = 0; al = false; }
  if (p.tiembla) x += Math.floor(t / 35) % 2 ? 1 : -1; if (t < j.hurtUntil && !j.muerto) x += Math.floor(t / 30) % 2 ? 1 : -1;
  const som = Math.max(0.4, 1 - p.alto / 110); ctx.fillStyle = 'rgba(24,17,36,.3)'; ovalo(ctx, x, y + 1, 21 * som, 7 * som);
  const sx = p.f * C.w, sy = (FILA[p.fila] + d + (j.furia || j.muerto && j.eraFuria ? FURIA : 0)) * C.h, X = Math.round(x), Y = Math.round(y - p.alto);
  ctx.save(); ctx.translate(X, Y); if (al) ctx.scale(-1, 1); ctx.drawImage(POLLO, sx, sy, C.w, C.h, -C.x, -C.y, C.w, C.h);
  if (t < j.blanco) { ctx.globalAlpha = 0.8; ctx.drawImage(blanco(POLLO, sx, sy, C.w, C.h), -C.x, -C.y); }
  ctx.restore();
  const tg = t - j.gritoT; if (tg >= 0 && tg < GRITA && !j.muerto) onda(ctx, j, tg / GRITA);
  if (j.furia && !j.muerto) for (let i = 0; i < 5; i++) { const u = (t / 700 + i / 5) % 1, px = Math.round(x + Math.sin(i * 2.6) * 17), py = Math.round(Y - 26 - u * 44); ctx.fillStyle = u < 0.4 ? '#ffe28a' : u < 0.7 ? '#ff8a3a' : '#b53a1e'; ctx.fillRect(px + Math.round(Math.sin(u * 7 + i) * 2), py, u < 0.5 ? 2 : 1, 2); } // chispas de rabia
}
function onda(ctx, j, k) { // el chillido: tres ondas en zigzag que salen una tras otra
  for (let i = 0; i < 3; i++) {
    const u = k * 1.5 - i * 0.2; if (u <= 0 || u >= 1) continue; const r = 14 + (JEFE.grito.r - 14) * u, n = 72; ctx.globalAlpha = Math.min(1, (1 - u) * 2.4);
    for (let q = 0; q < n * 3; q++) { const a = q / (n * 3) * Math.PI * 2, z = Math.abs((q % 12) - 6) * 0.9, px = Math.round(j.x + Math.cos(a) * (r + z)), py = Math.round(j.y - 4 + Math.sin(a) * (r + z) * YS); ctx.fillStyle = '#7a2036'; ctx.fillRect(px, py + 1, 2, 2); ctx.fillStyle = ['#fff6d0', '#ffd24a', '#ff8a3a'][i]; ctx.fillRect(px, py, 2, 2); }
  }
  ctx.globalAlpha = 1;
}
// ---------- polluelo calavera ----------
export function polluelo(ctx, m, t) {
  if (!listo(POLLUELO)) return;
  const fila = m.vert > 0 ? 1 : m.vert < 0 ? 2 : 0, f = m.moving ? Math.floor(t / 80) % 6 : 0, k = Math.min(1, (t - m.nace) / 420), sale = Math.round((1 - k) * 22), x = Math.round(m.x + (t < m.hurtUntil ? Math.sin(t / 20) : 0)), y = Math.round(m.y);
  ctx.fillStyle = 'rgba(24,17,36,.3)'; ovalo(ctx, x, y, 7, 2.4);
  if (k < 1) { ctx.fillStyle = '#5e4344'; for (let i = 0; i < 7; i++) ctx.fillRect(x - 7 + i * 2, y - Math.round(Math.abs(Math.sin(i * 2 + t / 60)) * 5 * (1 - k)), 2, 2); } // brota de la tierra
  ctx.save(); ctx.translate(x, y); if (!fila && m.flip) ctx.scale(-1, 1); const h = Math.max(1, 26 - sale);
  ctx.drawImage(POLLUELO, f * 28, fila * 28, 28, h, -13, -25 + sale, 28, h); if (t < m.blanco) { ctx.globalAlpha = 0.8; ctx.drawImage(blanco(POLLUELO, f * 28, fila * 28, 28, 28), 0, 0, 28, h, -13, -25 + sale, 28, h); }
  ctx.restore();
  if (m.hp < m.max) { const bx = x - 6, by = y - 29; ctx.fillStyle = '#181124'; ctx.fillRect(bx - 1, by - 1, 14, 4); ctx.fillStyle = '#4b3a55'; ctx.fillRect(bx, by, 12, 2); ctx.fillStyle = '#ffe0a0'; ctx.fillRect(bx, by, Math.round(12 * m.hp / m.max), 2); }
}
// Lo que deja al saltar: se rompe por etapas; la dorada suelta más monedas.
export function caca(ctx, c, t) {
  if (!listo(CACAS)) return;
  const oro = c.k === 'cacaOro', col = Math.min(4, Math.floor((1 - c.hp / c.max) * 5)), p = Math.min(1, (t - c.nace) / 260), x = Math.round(c.x - 11) + (t < c.hurtUntil ? Math.round(Math.sin(t / 15) * 1.5) : 0), y = Math.round(c.y - 18 - (1 - p) * (1 - p) * 12);
  ctx.fillStyle = 'rgba(24,17,36,.3)'; ovalo(ctx, c.x, c.y, 8, 2.6); ctx.drawImage(CACAS, col * 22, oro ? 22 : 0, 22, 22, x, y, 22, 22);
  if (t < c.blanco) { ctx.globalAlpha = 0.8; ctx.drawImage(blanco(CACAS, col * 22, oro ? 22 : 0, 22, 22), x, y); ctx.globalAlpha = 1; }
  if (oro) for (let i = 0; i < 3; i++) { const u = (t / 900 + i / 3) % 1, r = u < 0.25 || u > 0.6 ? 0 : 1; if (u > 0.8) continue; const px = Math.round(c.x + [-8, 7, 0][i]), py = Math.round(c.y - [6, 9, 17][i]); ctx.fillStyle = '#fff8c8'; ctx.fillRect(px - r, py, r * 2 + 1, 1); ctx.fillRect(px, py - r, 1, r * 2 + 1); }
  else for (let i = 0; i < 2; i++) { const u = (t / 1500 + i / 2) % 1; ctx.fillStyle = u < 0.6 ? '#a8c25a' : 'rgba(168,194,90,.5)'; ctx.fillRect(Math.round(c.x - 4 + i * 7 + Math.sin(u * 9) * 1.6), Math.round(c.y - 14 - u * 10), 1, 2); } // olorcito
}
// ---------- el nido ----------
let NIDO = null;
function hazNido() { // se arma una vez: hueco oscuro, tres vueltas de ramas con luz arriba a la izquierda, plumas y cáscaras
  const c = document.createElement('canvas'), W = c.width = 124, H = c.height = 64, g = c.getContext('2d'), cx = W / 2, cy = 33; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = 'rgba(24,17,36,.28)'; ovalo(g, cx, cy + 3, 57, 27); g.fillStyle = '#3b2430'; ovalo(g, cx, cy, 52, 23); g.fillStyle = '#5a3834'; ovalo(g, cx, cy + 2, 43, 17); g.fillStyle = '#74493a'; ovalo(g, cx, cy + 4, 36, 12);
  for (let i = 0; i < 60; i++) { const a = R() * 6.28, d = R() * 0.72; g.fillStyle = R() < 0.5 ? '#93613f' : '#5a3834'; g.fillRect(Math.round(cx + Math.cos(a) * 42 * d), Math.round(cy + 3 + Math.sin(a) * 15 * d), 3 + Math.floor(R() * 4), 1); }
  for (let v = 0; v < 3; v++) for (let i = 0; i < 46; i++) { // cada rama es un trazo corto que sigue la curva y se cruza con la vecina
    const a0 = i / 46 * Math.PI * 2 + v * 0.05, largo = 0.16 + R() * 0.12, r0 = 44 + v * 3.6 + (R() - 0.5) * 3, r1 = r0 + (R() - 0.5) * 7, luz = -Math.cos(a0) * 0.5 - Math.sin(a0) * 0.8, tono = luz > 0.45 ? ['#c98f57', '#eabf83'] : luz > -0.3 ? ['#93613f', '#c98f57'] : ['#74493a', '#93613f'];
    for (let q = 0; q <= 9; q++) { const a = a0 + largo * q / 9, r = r0 + (r1 - r0) * q / 9, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.46 - v); g.fillStyle = '#3b2430'; g.fillRect(x, y + 1, 2, 2); g.fillStyle = tono[0]; g.fillRect(x, y, 2, 1); if (q > 2 && q < 7) { g.fillStyle = tono[1]; g.fillRect(x, y, 1, 1); } }
  }
  for (const [x, y, k] of [[28, 38, 1], [88, 41, 1], [74, 22, 0]]) { g.fillStyle = '#181124'; ovalo(g, x, y, 6, 4.4); g.fillStyle = '#cbb79c'; ovalo(g, x, y, 5, 3.4); g.fillStyle = '#fff3dc'; ovalo(g, x - 1, y - 1, 3.6, 2); g.fillStyle = '#3b2430'; for (let i = -4; i < 5; i++) g.fillRect(x + i, y - 3 + (Math.abs(i) % 2) - (k ? 0 : 1), 1, 1); }
  for (const [x, y, m] of [[18, 25, 1], [104, 30, -1], [58, 52, 1], [40, 14, -1], [92, 50, 1]]) { g.fillStyle = '#a8501c'; for (let i = 0; i < 7; i++) g.fillRect(x + i * m, y - (i >> 1) + 1, 1, 2); g.fillStyle = '#fcc02e'; for (let i = 0; i < 7; i++) g.fillRect(x + i * m, y - (i >> 1), 1, i > 1 && i < 6 ? 2 : 1); g.fillStyle = '#fff6b8'; for (let i = 2; i < 6; i++) g.fillRect(x + i * m, y - (i >> 1), 1, 1); } // plumas
  return c;
}
export function nido(ctx) { NIDO ||= hazNido(); ctx.drawImage(NIDO, JEFE.x - 62, JEFE.y - 32); }
// ---------- el globito de la plaza ----------
export function aviso(ctx, t) {
  if (!listo(POLLO)) return;
  const x = 640, y = 108 - (Math.sin(t / 260) > 0 ? 1 : 0), w = 42, h = 36, f = Math.floor(t / 150) % 6;
  ctx.fillStyle = '#181124'; ctx.fillRect(x + 1, y - 1, w - 2, h + 2); ctx.fillRect(x - 1, y + 1, w + 2, h - 2); ctx.fillRect(x, y, w, h); ctx.fillRect(x + w - 10, y + h, 7, 3); ctx.fillRect(x + w - 6, y + h + 3, 3, 1);
  ctx.fillStyle = '#ffd9a0'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = '#fff6e0'; ctx.fillRect(x + 1, y + 1, w - 2, h - 5); ctx.fillStyle = '#ffd9a0'; ctx.fillRect(x + w - 9, y + h - 1, 5, 3);
  ctx.drawImage(POLLO, f * C.w + C.x - 13, C.h + CARA, 38, 32, x + 2, y + 2, 38, 32);
  if (Math.floor(t / 400) % 2) return; // flechita hacia el bosque
  ctx.fillStyle = '#e0464f'; const ax = 694, ay = 175; ctx.fillRect(ax, ay - 1, 5, 3); ctx.fillRect(ax + 5, ay - 3, 1, 7); ctx.fillRect(ax + 6, ay - 2, 1, 5); ctx.fillRect(ax + 7, ay - 1, 1, 3); ctx.fillRect(ax + 8, ay, 1, 1);
}
const CARA = 25; // desde qué fila del cuadro se recorta la cabeza
