// W, el centinela (Fortaleza): juega al un, dos, tres, momia es. Cuenta de espaldas, se da vuelta con el farol y al que vea moverse dentro de la luz le dispara.
// Si te acercas corriendo mientras cuenta, te oye y se da vuelta antes. Quieto no te ve; detrás de un pilar o de un muro, tampoco. De espaldas le entra más.
import {NUM, pasa, camina, de, gira, llena} from './calabozo-b-comun.mjs';
const N = NUM.W, mide = (m, yo) => { m.vx = yo.x; m.vy = yo.y; };
function pensar(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false;
  if (m.st === 'cuenta') { const k = e / m.dura; if (t > (m.golpeT2 || 0)) { m.golpeT2 = t + 520 - 330 * k; J.son('paso', 0.5, 0.8 + k * 0.5); m.pisa = t; } const anda = m.ox != null && Math.hypot(yo.x - m.ox, yo.y - m.oy) > 0.4; m.ox = yo.x; m.oy = yo.y; if (e > m.dura || (e > 420 && d < N.oye && anda)) { pasa(m, 'gira', t); m.izq = yo.x < m.x; m.ang = Math.atan2(yo.y - m.y, yo.x - m.x); J.son('g-alarma', 0.25, 0.7); } return; }
  if (m.st === 'gira') { m.ang = Math.atan2(yo.y - m.y, yo.x - m.x); m.izq = yo.x < m.x; if (e > N.gira) pasa(m, 'mira', t); return; }
  if (m.st === 'mira') {
    if (e < N.gracia) { mide(m, yo); return; } // un respiro para que alcances a frenar
    const g = Math.atan2(yo.y - m.y, yo.x - m.x) - m.ang, enLuz = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) < N.abre && d < N.largo;
    if (Math.hypot(yo.x - m.vx, yo.y - m.vy) > N.tolera) { if (enLuz && yo.hp > 0 && J.ve(m.x, m.y - 6, yo.x, yo.y - 6)) { pasa(m, 'pilla', t); J.son('e-m-susto', 0.6, 0.6); return; } mide(m, yo); }
    if (e > N.mira) sigue(m, t); return;
  }
  if (m.st === 'pilla') { if (!m.pego) m.ang = Math.atan2(yo.y - 8 - (m.y - 14), yo.x - m.x); if (!m.pego && e > N.pilla) { m.pego = 1; J.bala(m.x + Math.cos(m.ang) * 9, m.y - 14, m.ang, N.bala, {flecha: true, r: 3, dano: N.dano * 2}); J.son('aflecha', 0.9); } if (e > N.pilla + 420) sigue(m, t); return; }
  if (m.n == null) { m.n = 0; cuenta(m, t); m.dura = N.primera; return; } // despierta y ya está contando
  if (m.px == null) { const p = J.puesto(m); m.px = p.x; m.py = p.y; m.t = t; }
  const x0 = m.x; camina(J, m, {x: m.px, y: m.py}, N.vel * (d < 60 ? 1.4 : 1), dt); J.chocar(m, m.r); if (Math.abs(m.x - x0) > 0.05) m.izq = m.x < x0;
  if (Math.hypot(m.px - m.x, m.py - m.y) < 7 || t - m.t > 3200) { m.n = 0; cuenta(m, t); }
}
function cuenta(m, t) { pasa(m, 'cuenta', t); m.dura = N.cuenta[0] + Math.random() * (N.cuenta[1] - N.cuenta[0]); }
function sigue(m, t) { m.n = (m.n || 0) + 1; if (m.n >= 3) { m.px = null; pasa(m, 'anda', t); } else cuenta(m, t); }
const recibe = (J, e, d) => (e.st === 'cuenta' ? d * N.espalda : d);
function cuadro(m, t) {
  const e = t - m.t;
  if (m.st === 'cuenta') return ['cuenta', t - (m.pisa || 0) < 120 ? 1 : 0];
  if (m.st === 'gira') return ['gira', de(e, N.gira, 4)];
  if (m.st === 'mira') return ['mira', gira(t, m, 200, 4)];
  if (m.st === 'pilla') return ['pilla', e < N.pilla ? 0 : 1 + de(e - N.pilla, 420, 3)];
  return ['anda', m.mueve ? gira(t, m, 110, 6) : 0];
}
const mueve = (m, t) => [0, m.st === 'cuenta' && t - (m.pisa || 0) < 70 ? -1 : 0];
function suelo(ctx, m, t) { // la luz del farol: tibia, quieta, y dice hasta dónde ve
  if (m.st !== 'mira' && m.st !== 'pilla') return; const k = m.st === 'mira' ? Math.min(1, (t - m.t) / 140) : 1, L = N.largo * k, x0 = m.x + Math.cos(m.ang) * 6, y0 = m.y - 2;
  ctx.save(); for (const [r, al] of [[1, 0.13], [0.72, 0.1], [0.42, 0.1]]) { ctx.globalAlpha = al; ctx.fillStyle = m.st === 'pilla' ? '#ff9a5a' : '#ffe9a0'; llena(ctx, [[x0, y0], ...Array.from({length: 13}, (_, i) => { const g = m.ang - N.abre + i / 12 * N.abre * 2; return [x0 + Math.cos(g) * L * r, y0 + Math.sin(g) * L * r]; })]); } ctx.restore();
}
export default {k: 'W', nombre: 'centinela', muere: 'amuere', quien: {n: 'Un centinela', t: 'Uno, dos, tres. Te moviste.'}, filas: {anda: [0, 6], cuenta: [1, 6], gira: [2, 4], mira: [3, 4], pilla: [4, 4], muere: [5, 6]}, pensar, recibe, cuadro, mueve, suelo};
