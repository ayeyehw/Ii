// s, los santos de los vitrales (Catedral): saltan de su ventana cuando pelea Vitriel. Son láminas de vidrio: caminan a saltitos, de un canto al otro, sin mover la cara.
// m.cual dice cuál es, y cada uno pelea con lo suyo: 0 la campana (un anillo de campanadas), 1 la llave (embiste), 2 el libro (tira las páginas), 3 la vela (llamas que se quedan flotando).
import {NUM, TAU, pasa, ronda, de, gira} from './calabozo-b-comun.mjs';
const N = NUM.s, frente = (m) => [m.x + (m.izq ? -14 : 14), m.y - 15];
const MODOS = [
  {avisa: 640, dura: 520, cerca: 46, hasta: 84, lejos: 118, pega(J, m) { const [x, y] = frente(m); J.son('c-campana', 0.45, 1.5); J.temblor(1.5); for (let i = 0; i < 10; i++) J.bala(x, y, i / 10 * TAU + (m.n || 0) * 0.3, 92, {orbe: 'alma', vida: 1150}); }},
  {avisa: 560, dura: 620, cerca: 54, hasta: 96, lejos: 130, pega(J) { J.son('x-filo', 0.5, 1.2); }, sigue(J, m, dt, e) { if (e > 330) return; m.x += Math.cos(m.dir) * N.corre * dt; m.y += Math.sin(m.dir) * N.corre * dt; const yo = J.yo(), [x, y] = frente(m); if (!m.pego && !J.rueda(yo) && Math.min(Math.hypot(yo.x - m.x, yo.y - m.y), Math.hypot(yo.x - x, yo.y - 6 - y)) < 13) { m.pego = 1; J.herirme(N.dano, m); } }},
  {avisa: 600, dura: 560, cerca: 74, hasta: 128, lejos: 200, pega() {}, sigue(J, m, dt, e) { if (m.pego < 2 && e >= m.pego * 260) { const [x, y] = frente(m), yo = J.yo(), a = Math.atan2(yo.y - 8 - y, yo.x - x); for (const g of [0, -0.34, 0.34]) J.bala(x, y, a + g + (m.pego ? 0.17 : 0), 118 + m.pego * 16, {spr: 'pagina', vida: 3000}); J.son('x-pluma', 0.4, 1.5); m.pego++; } }},
  {avisa: 640, dura: 520, cerca: 70, hasta: 120, lejos: 190, pega(J, m) { const [x, y] = frente(m), yo = J.yo(), a = Math.atan2(yo.y - 8 - y, yo.x - x); J.son('g-hechizo', 0.45, 1.4); [44, 72, 100].forEach((v, i) => J.bala(x, y, a + (i - 1) * 0.2, v, {spr: 'brasa', vida: 3600})); }},
];
function pensar(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t, yo = J.yo(), Q = MODOS[m.cual || 0]; m.mueve = false;
  if (m.st === 'avisa') { if (e < Q.avisa - 140) m.izq = yo.x < m.x; if (e > Q.avisa) { pasa(m, 'pega', t); m.dir = a; m.n = (m.n || 0) + 1; Q.pega(J, m); } J.chocar(m, m.r); return; }
  if (m.st === 'pega') { Q.sigue?.(J, m, dt, e); if (e > Q.dura) { pasa(m, 'anda', t); m.tiro = t + N.espera * (0.85 + ((m.fase || 0) % 10) / 33); } J.chocar(m, m.r); return; }
  if (m.st !== 'anda') pasa(m, 'anda', t);
  if (t > m.tiro && d < Q.lejos) { pasa(m, 'avisa', t); J.son('x-tin', 0.35, 1.3 + (m.cual || 0) * 0.12); return; }
  ronda(J, m, yo, d, Q.cerca, Q.hasta, N.vel * (gira(t, m, 90, 3) ? 1.45 : 0.1), dt); m.izq = yo.x < m.x; J.chocar(m, m.r); // solo avanza mientras va en el aire
}
function cuadro(m, t) {
  const e = t - m.t, Q = MODOS[m.cual || 0]; if (m.st === 'avisa') return ['avisa', e < 240 ? de(e, 240, 2) : 2 + gira(t, m, 90, 2)]; if (m.st === 'pega') return ['pega', de(e, Q.dura, 4)];
  return m.mueve ? ['anda', gira(t, m, 90, 6)] : ['quieto', gira(t, m, 130, 6)];
}
const mueve = (m, t) => { if (!m.naciendo) return [0, 0]; const k = Math.min(1, (t - m.naciendo) / 480); return [0, -30 * (1 - k) - Math.sin(k * Math.PI) * 12]; }; // salta desde el vidrio
export default {k: 's', nombre: 'santo', muere: 'e-v-muere', quien: {n: 'Un santo pintado', t: 'No cambió la cara ni un poquito mientras te pegaba.'}, filas: {quieto: [0, 6], anda: [1, 6], avisa: [2, 4], pega: [3, 4], muere: [4, 6]}, cuales: 4, mas: (m) => (m.cual || 0) * 5, pensar, cuadro, mueve};
