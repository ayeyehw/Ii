// p, la olla a presión (Infierno): con la tapa puesta casi no le entra nada, pero cada golpe tuyo le sube la presión (se pone al rojo desde abajo).
// Cuando se llena, suelta dos chorros de vapor que giran: hay que girar con ellos. Después queda destapada y vacía, y ahí le entra el doble. Tú eliges cuándo reventarla.
import {NUM, pasa, camina, gira, disco} from './calabozo-b-comun.mjs';
const N = NUM.p, angulo = (m, t) => m.ang + m.gi * (t - m.t) / 1000 * N.giro;
function pensar(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false; m.pr ??= 0;
  if (m.st === 'abierta') { if (e > N.abierta) { pasa(m, 'anda', t); m.pr = 0; J.son('g-desvio', 0.4, 0.8); } J.chocar(m, m.r); return; }
  if (m.st === 'avisa') { if (!m.sono) { m.sono = 1; J.son('g-alarma', 0.4, 1.9); } if (e > N.avisa) { pasa(m, 'vapor', t); m.gi = Math.random() < 0.5 ? 1 : -1; m.ang = a + m.gi * Math.PI / 2 * -0.8; J.son('jrugido', 0.35, 1.8); J.temblor(3); } return; } // parte lejos de ti y te alcanza girando
  if (m.st === 'vapor') {
    const g = angulo(m, t), k = Math.min(1, e / 180) * N.largo, c = Math.cos(g), s = Math.sin(g), dx = yo.x - m.x, dy = (yo.y - m.y) / 0.8, l = dx * c + dy * s; if (t > (m.sisea || 0)) { m.sisea = t + 260; J.son('gescupe', 0.5, 0.6); }
    if (Math.abs(l) > 7 && Math.abs(l) < k + 4 && Math.abs(dx * s - dy * c) < 7) J.herirme(N.dano, {x: m.x, y: m.y}, 900, true);
    if (e > N.vapor) { pasa(m, 'abierta', t); J.son('g-crack', 0.5, 0.7); } return;
  }
  if (m.pr >= 1) { pasa(m, 'avisa', t); return; }
  m.pr = Math.max(0, m.pr + (d < 34 ? 0.05 : -N.enfria) * dt);
  if (d > 14) camina(J, m, yo, N.vel * (1 + m.pr * 0.7), dt); if (d < 16 && t > (m.toque || 0)) { m.toque = t + 1000; J.herirme(N.dano, m); J.son('g-desvio', 0.4, 0.7); }
  m.izq = yo.x < m.x; J.chocar(m, m.r);
}
function recibe(J, e, d, a, mano) {
  if (e.st === 'abierta') return d * N.abierto; if (e.st === 'avisa' || e.st === 'vapor') return d * N.tapada;
  if (mano) { e.pr = Math.min(1, (e.pr || 0) + N.golpe); J.son('g-desvio', 0.45, 0.8 + e.pr * 0.7); } return d * N.tapada;
}
function cuadro(m, t) {
  const e = t - m.t;
  if (m.st === 'avisa') return ['avisa', gira(t, m, 60, 4)];
  if (m.st === 'vapor') return ['vapor', gira(t, m, 60, 4)];
  if (m.st === 'abierta') return ['abierta', gira(t, m, 170, 6)];
  return (m.pr || 0) >= 0.5 ? ['hierve', gira(t, m, 85, 6)] : m.mueve ? ['anda', gira(t, m, 105, 6)] : ['quieto', gira(t, m, 160, 6)];
}
function entre(ctx, m, ene, t, cosas) { // dos chorros: primero todo el borde, después el blanco, para que se lea como una sola nube
  if (m.st !== 'vapor') return; const e = t - m.t, g = angulo(m, t), k = Math.min(1, e / 180, (N.vapor - e) / 160) * N.largo;
  for (const s of [1, -1]) {
    const P = []; for (let l = 9 + (t / 11) % 5; l < k; l += 5) { const b = g - m.gi * l * 0.0035, w = Math.sin(l * 1.7 + t / 45) * (0.6 + l * 0.022); P.push([m.x + (Math.cos(b) * l - Math.sin(b) * w) * s, m.y - 6 + (Math.sin(b) * l + Math.cos(b) * w) * 0.8 * s, 2.4 + l * 0.062 + Math.sin(t / 38 + l) * 0.7]); }
    if (P.length) cosas.push({y: m.y + Math.sin(g) * k * 0.4 * s, d: () => { for (const [d, c, f] of [[1.4, '#4a5a9c', 0], [0, '#a9c4ee', 0], [-1.2, '#e2f2ff', 1], [-2.6, '#ffffff', 1.4]]) for (const [x, y, r] of P) if (r + d > 0.8) disco(ctx, c, x - f, y - f, r + d); }});
  }
}
export default {k: 'p', nombre: 'olla', muere: 'g-crack', quien: {n: 'Una olla a presión', t: 'Le pegaste hasta que hirvió. Eso hacen las ollas.'}, filas: {quieto: [0, 6], anda: [1, 6], hierve: [2, 6], avisa: [3, 4], vapor: [4, 4], abierta: [5, 6], muere: [6, 6]}, pensar, recibe, cuadro, entre};
