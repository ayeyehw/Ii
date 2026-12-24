// X, la carroza (Cripta): un ataúd con ruedas y su cochero. Se pone en tu misma fila, encabrita el cajón y sale derecho hasta el muro.
// Si te pilla, te lleva adentro: rueda para bajarte antes del choque. Después queda volcado y le entra el doble. Atropella también a los suyos.
import {NUM, pasa, lejos, camina, de, gira} from './calabozo-b-comun.mjs';
const N = NUM.X, golpeados = new WeakMap();
function pensar(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(), dx = yo.x - m.x, dy = yo.y - m.y; m.mueve = false;
  if (m.st === 'choque') { if (e > N.choque) { pasa(m, 'anda', t); m.tiro = t + N.espera; } return; }
  if (m.st === 'avisa') { if (!m.sono) { m.sono = 1; J.son('jcarga', 0.45, 1.5); } if (e > N.avisa) { pasa(m, 'corre', t); golpeados.set(m, new Set()); J.polvo(m.x + (m.izq ? 14 : -14), m.y, 0.7); J.son('bembiste', 0.8, 0.8); } J.chocar(m, m.r); return; }
  if (m.st === 'corre') {
    const s = m.izq ? -1 : 1, v = N.corre * Math.min(1, 0.45 + e / 260), x0 = m.x, y0 = m.y; m.kx = m.ky = 0; m.x += s * v * dt; J.chocar(m, m.r); m.y = y0; m.mueve = true;
    const ya = golpeados.get(m) || new Set(); golpeados.set(m, ya);
    if (!m.pego && Math.abs(yo.x - m.x - s * 5) < 15 && Math.abs(dy) < 11 && !J.rueda(yo)) { m.pego = 1; if (J.herirme(N.dano, m, undefined, false, 'agarra')) m.va = 1; }
    if (m.va && !J.lleva(m)) m.va = lejos(m, yo) < 16 && !J.rueda(yo) ? 1 : 0; // te bajaste
    for (const o of J.ene()) if (o !== m && !o.muerto && !o.bajo && !ya.has(o) && Math.abs(o.x - m.x) < 16 && Math.abs(o.y - m.y) < 11) { ya.add(o); J.golpea(o, o.max * N.atropella, s > 0 ? 0 : Math.PI); o.ky = (o.y < m.y ? -1 : 1) * 130; }
    for (const j of J.jarros()) if (j.hp > 0 && j.tipo !== 'bloque' && Math.abs(j.x - m.x) < 17 && Math.abs(j.y - m.y) < 12) J.romper(j);
    if (dt > 0 && ((m.x - x0) * s < v * dt * 0.35 || e > 2200)) { // contra el muro
      if (m.va && lejos(m, yo) < 26) { J.suelta(m); J.herirme(N.estrella, m, undefined, true); } m.va = 0; pasa(m, 'choque', t); J.temblor(5); J.son('jchoque', 0.7, 1.15); J.polvo(m.x + s * 13, m.y, 1); J.pedazos(m.x + s * 14, m.y - 6, 3);
    }
    return;
  }
  m.izq = dx < 0; const s = m.izq ? -1 : 1, listo = Math.abs(dy) < 8 && Math.abs(dx) > 46;
  if (listo && t > m.tiro) { pasa(m, 'avisa', t); return; }
  const {X0, X1} = J.lim(), lado = yo.x - s * 104, o = {x: Math.max(X0 + 14, Math.min(X1 - 14, lado)), y: yo.y};
  if (lejos(o, m) > 5) camina(J, m, Math.abs(dx) > 70 ? {x: m.x + s * 0.01, y: yo.y} : o, N.vel * (Math.abs(dy) > 8 ? 1.25 : 0.8), dt); J.chocar(m, m.r);
}
const recibe = (J, e, d) => (e.st === 'choque' ? d * N.abierto : d);
function cuadro(m, t) {
  const e = t - m.t;
  if (m.st === 'avisa') return ['avisa', e < 300 ? de(e, 300, 2) : 2 + gira(t, m, 80, 2)];
  if (m.st === 'corre') return ['corre', gira(t, m, 45, 4)];
  if (m.st === 'choque') return ['choque', e < 330 ? de(e, 330, 3) : 3 + gira(t, m, 230, 3)];
  return ['anda', m.mueve ? gira(t, m, 105, 6) : 0];
}
function entre(ctx, m, ene, t, cosas) { if (m.st !== 'choque') cosas.push({y: m.y - 0.5, d: () => { ctx.fillStyle = 'rgba(10,6,20,.3)'; ctx.beginPath(); ctx.ellipse(m.x, m.y + 1, 16, 5, 0, 0, Math.PI * 2); ctx.fill(); }}); }
export default {k: 'X', nombre: 'carroza', muere: 'g-crack', quien: {n: 'Una carroza', t: 'El viaje era gratis. También era solo de ida.'}, filas: {anda: [0, 6], avisa: [1, 4], corre: [2, 4], choque: [3, 6], muere: [4, 6]}, pensar, recibe, cuadro, entre};
