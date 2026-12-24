// J, el inquilino (Cripta): un esqueleto en gorro de dormir que vive dentro de un jarrón igual a los demás. Escondido no le haces nada: le quiebras la casa.
// Asoma, te tira huesos y se vuelve a meter. Si se queda sin jarrón, sale en calzones a buscar otro de la sala y se muda.
import {NUM, pasa, lejos, camina, huye, de, gira, px} from './calabozo-b-comun.mjs';
const N = NUM.J, dentro = (m) => m.casa > 0;
function sitio(J, m) { // un rincón lejos de ti, con cara de jarrón
  const {X0, X1, Y0, Y1} = J.lim(); let p = null, bv = -1e9;
  for (let i = 0; i < 14; i++) { const c = {x: X0 + 16 + Math.random() * (X1 - X0 - 32), y: Y0 + 18 + Math.random() * (Y1 - Y0 - 28)}; J.chocar(c, 8); const v = Math.min(lejos(c, J.yo()), 130) - lejos(c, m) * 0.35 - (J.ene().some((o) => o !== m && !o.muerto && lejos(o, c) < 26) ? 50 : 0); if (v > bv) { bv = v; p = c; } }
  return p;
}
function pensar(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false; m.casa ??= N.casa;
  if (m.st === 'asoma') { m.izq = yo.x < m.x; if (e > N.asoma) { pasa(m, 'tira', t); J.son('aflecha', 0.6, 0.8); for (let i = 0; i < N.tiros; i++) J.bala(m.x, m.y - 20, Math.atan2(yo.y - 8 - (m.y - 20), yo.x - m.x) + (i - (N.tiros - 1) / 2) * N.abre, N.bala, {spr: 'hueso', gira: 9}); } return; }
  if (m.st === 'tira') { if (e > N.tira) { m.n = (m.n || 0) + 1; pasa(m, 'quieto', t); } return; }
  if (dentro(m)) {
    if (m.st === 'quieto') {
      if (e > 380 && (d < 32 || e > N.espera + (m.fase % 500))) { if ((m.n || 0) >= N.rondas || d < 26 && m.n) { m.n = 0; m.px = null; pasa(m, 'muda', t); } else { pasa(m, 'asoma', t); m.izq = yo.x < m.x; J.son('e-h-sale', 0.5, 1.5); } }
      return;
    }
    if (m.st !== 'muda') pasa(m, 'muda', t);
    if (m.px == null) { const p = sitio(J, m); m.px = p.x; m.py = p.y; }
    const x0 = m.x; camina(J, m, {x: m.px, y: m.py}, N.vel, dt); J.chocar(m, m.r); m.izq = m.x < x0; if (Math.hypot(m.px - m.x, m.py - m.y) < 6 || e > 4500) pasa(m, 'quieto', t);
    return;
  }
  // sin casa: al jarrón entero más cercano; si no queda ninguno, corre y tira lo que tiene
  let j = null, bd = 1e9; for (const o of J.jarros()) if (o.hp > 0 && (!o.tipo || o.tipo === 'jarron')) { const v = lejos(o, m) + (lejos(o, yo) < 26 ? 60 : 0); if (v < bd) { bd = v; j = o; } }
  if (m.st !== 'corre') pasa(m, 'corre', t); const x0 = m.x;
  if (j) { if (bd < 13) { J.toma(j); m.x = j.x; m.y = j.y; m.casa = N.casa; m.n = 0; pasa(m, 'quieto', t); J.son('g-desvio', 0.4, 1.6); J.polvo(m.x, m.y, 0.5); return; } camina(J, m, j, N.corre, dt); }
  else { huye(J, m, yo, N.corre * (d < 90 ? 0.8 : 0.35), dt); if (t > m.tiro) { m.tiro = t + 1700; J.son('aflecha', 0.5, 0.8); J.bala(m.x, m.y - 14, Math.atan2(yo.y - 8 - (m.y - 14), yo.x - m.x), N.bala, {spr: 'hueso', gira: 9}); } }
  J.chocar(m, m.r); if (Math.abs(m.x - x0) > 0.03) m.izq = m.x < x0;
}
// tapado, el golpe se lo lleva el jarrón; con medio cuerpo afuera le entra entero
function recibe(J, e, d, a, mano) {
  if (!dentro(e) || e.st === 'asoma' || e.st === 'tira') return d; if (!mano) return 0;
  const t = J.clock(); if (t - (e.toque || -1e9) < 160) return 0; e.toque = t; e.casa--; J.pedazos(e.x, e.y - 8, e.casa ? 2 : 5); J.son('g-crack', 0.6, e.casa ? 1.2 : 0.9);
  if (!e.casa) { J.vfx('vasija', e.x, e.y - 6, 0.6); e.aturde = Math.max(e.aturde || 0, t + 320); pasa(e, 'corre', t); J.son('e-m-susto', 0.4, 1.4); } else if (e.st === 'quieto') { pasa(e, 'asoma', t); }
  return 0;
}
function cuadro(m, t) {
  const e = t - m.t;
  switch (m.st) {
    case 'asoma': return ['asoma', de(e, N.asoma * 0.7, 4)];
    case 'tira': return ['tira', de(e, N.tira, 4)];
    case 'muda': return ['anda', gira(t, m, 90, 6)];
    case 'corre': return ['corre', gira(t, m, 65, 6)];
  }
  if (m.st === 'anda') return ['asoma', 3]; // recién aparecido: lo alcanzas a ver antes de que se meta
  return ['quieto', (t + m.fase) % 2600 < 160 ? 4 : 0];
}
const mueve = (m, t) => [t - (m.toque || -1e9) < 180 ? Math.round(Math.sin((t - m.toque) / 18) * 1.6) : 0, 0];
function encima(ctx, m, t) { if (m.casa === 1 && m.st !== 'corre') { const x = Math.round(m.x) - 3, y = Math.round(m.y) - (m.st === 'muda' ? 9 : 7); for (const [i, j] of [[0, 0], [1, 1], [1, 2], [2, 3], [3, 2], [4, 3]]) px(ctx, '#33161c', x + i, y + j); } } // la rajadura
export default {k: 'J', nombre: 'inquilino', muere: 'e-h-muere', quien: {n: 'Un inquilino', t: 'Solo quería dormir. Le rompiste la casa.'}, filas: {quieto: [0, 6], asoma: [1, 4], tira: [2, 4], anda: [3, 6], corre: [4, 6], muere: [5, 6]}, pensar, recibe, cuadro, mueve, encima};
