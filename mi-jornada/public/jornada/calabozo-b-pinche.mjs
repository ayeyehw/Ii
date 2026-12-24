// j, el pinche de cocina (Infierno): te rodea de platos que quedan girando en el piso. Cuando se le acaban, silba y vuelven todos juntos a su mano.
// El peligro no es él, es quedar entre él y su vajilla. Mientras los tiene afuera anda desarmado.
import {NUM, pasa, lejos, ronda, de, gira} from './calabozo-b-comun.mjs';
import {pinta} from './calabozo-bichos.mjs';
const N = NUM.j; // m.pl = [[x, y, destinoX, destinoY, 0 vuela · 1 gira en el piso · 2 vuelve], ...]
function platos(J, m, dt) {
  const t = J.clock(), yo = J.yo();
  for (const p of m.pl) {
    if (p[4] === 0) { const l = Math.hypot(p[2] - p[0], p[3] - p[1]), q = N.vuela * dt; if (l <= q) { p[0] = p[2]; p[1] = p[3]; p[4] = 1; J.son('g-desvio', 0.25, 1.9); } else { p[0] += (p[2] - p[0]) / l * q; p[1] += (p[3] - p[1]) / l * q; } }
    else if (p[4] === 2) { const l = Math.hypot(m.x - p[0], m.y - p[1]), q = N.vuelve * dt; if (l <= q + 6) p[4] = 3; else { p[0] += (m.x - p[0]) / l * q; p[1] += (m.y - p[1]) / l * q; } }
    if (Math.hypot(yo.x - p[0], (yo.y - p[1]) * 1.2) < (p[4] === 1 ? 8 : 10) && t > (m.corta || 0) && !J.rueda(yo)) { if (J.herirme(N.dano, {x: p[0], y: p[1]})) m.corta = t + 700; }
  }
  if (m.pl.some((p) => p[4] === 3)) { m.pl = m.pl.filter((p) => p[4] !== 3); J.son('g-desvio', 0.3, 1.6); }
}
function pensar(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false; m.pl ??= []; m.n ??= N.platos; platos(J, m, dt); // n: los que le quedan en la mano
  if (m.st === 'avisa') { m.izq = yo.x < m.x; if (e > N.avisa) { // de a uno, alrededor de donde vas parado
    const g = m.g0 + m.n / N.platos * Math.PI * 2, r = m.n % 2 ? 34 : 20, o = {x: yo.x + Math.cos(g) * r, y: yo.y + Math.sin(g) * r * 0.8}; J.chocar(o, 5); m.n--; m.pl.push([m.x, m.y - 2, o.x, o.y, 0]); pasa(m, 'lanza', t); J.son('e-v-lanza', 0.4, 1.4); } return; }
  if (m.st === 'lanza') { if (e > N.lanza) { pasa(m, m.n > 0 ? 'avisa' : 'anda', t); if (!m.n) m.afuera = t; } J.chocar(m, m.r); return; }
  if (m.st === 'silba') { if (!m.sono && e > 260) { m.sono = 1; J.son('g-alarma', 0.35, 2); } if (!m.pego && e > N.silba) { m.pego = 1; for (const p of m.pl) p[4] = 2; } if (m.pego && !m.pl.length) { m.n = N.platos; pasa(m, 'anda', t); m.tiro = t + N.espera; } else if (e > 4000) { m.pl = []; } return; }
  if (m.n > 0) { if (t > m.tiro && d < 190) { m.g0 = Math.random() * 6.28; pasa(m, 'avisa', t); return; } ronda(J, m, yo, d, 85, 140, N.vel, dt); }
  else { // sin platos: busca ponerse del otro lado, para que al volver te crucen
    const c = m.pl.reduce((o, p) => ({x: o.x + p[0] / m.pl.length, y: o.y + p[1] / m.pl.length}), {x: 0, y: 0}), g = Math.atan2(yo.y - c.y, yo.x - c.x), o = {x: yo.x + Math.cos(g) * 62, y: yo.y + Math.sin(g) * 50}; J.chocar(o, m.r);
    if (d < 40) ronda(J, m, yo, d, 60, 200, N.vel * 1.3, dt); else if (lejos(o, m) > 6) ronda(J, m, o, 99, 0, 1, N.vel * 1.3, dt);
    if (t - m.afuera > 1100 && (lejos(o, m) < 12 || t - m.afuera > N.dura * 0.6)) { pasa(m, 'silba', t); m.izq = yo.x < m.x; return; }
  }
  m.izq = yo.x < m.x; J.chocar(m, m.r);
}
function cae(J, e) { for (const p of e.pl || []) { J.pedazos(p[0], p[1], 2); J.vfx('vasija', p[0], p[1], 0.3); } if (e.n) J.pedazos(e.x, e.y - 12, 4); if (e.pl?.length || e.n) J.son('e-v-muere', 0.5, 1.3); }
function cuadro(m, t) {
  const e = t - m.t;
  if (m.st === 'avisa') return ['avisa', de(e, N.avisa * 0.7, 4)];
  if (m.st === 'lanza') return ['lanza', de(e, N.lanza, 4)];
  if (m.st === 'silba') return ['silba', gira(t, m, 90, 4)];
  return m.mueve ? ['anda', gira(t, m, 85, 6)] : ['quieto', gira(t, m, 150, 6)];
}
function encima(ctx, m, t, img) { // la pila que le queda, bamboleándose
  if (m.st === 'silba') return; const s = m.izq ? -1 : 1, n = (m.n ?? N.platos) - (m.st === 'avisa' ? 1 : 0), b = m.mueve ? Math.sin(t / 85) : Math.sin(t / 300) * 0.5;
  for (let i = 0; i < n; i++) pinta(ctx, img, 'j', 'plato', 3, m.x + s * 7 + b * i * 0.7, m.y - 5 - i * 2, {izq: m.izq});
}
function entre(ctx, m, ene, t, cosas, img) { for (const [i, p] of (m.pl || []).entries()) cosas.push({y: p[1], d: () => { const z = p[4] === 1 ? 0 : 4; const x = Math.round(p[0]), y = Math.round(p[1]); ctx.fillStyle = 'rgba(10,6,20,.32)'; ctx.fillRect(x - 6, y + 1, 12, 3); ctx.fillStyle = '#e5484f'; ctx.fillRect(x - 5, y + 4, 10, 1); ctx.fillRect(x - 8, y, 2, 3); ctx.fillRect(x + 6, y, 2, 3); pinta(ctx, img, 'j', 'plato', Math.floor(t / (p[4] === 1 ? 70 : 45) + i) % 4, p[0], p[1] + 4 - z); }}); }
export default {k: 'j', nombre: 'pinche', muere: 'bmuere', quien: {n: 'Un pinche de cocina', t: 'Puso la mesa a tu alrededor. El plato de fondo eras tú.'}, filas: {quieto: [0, 6], anda: [1, 6], avisa: [2, 4], lanza: [3, 4], silba: [4, 4], muere: [5, 6], plato: [6, 4]}, pensar, cae, cuadro, encima, entre};
