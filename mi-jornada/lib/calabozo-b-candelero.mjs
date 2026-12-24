// U, el candelero (Catedral): se le escapa el fuego y no lo quiere de vuelta. La llama te sigue despacio; si te toca, se te queda encima y empieza a crecer.
// Arrímate a cualquier monstruo (a él también) y se la pegas. Si no, te revienta a ti. Mientras la llevas, él te huye.
import {NUM, pasa, lejos, ronda, huye, de, gira} from './calabozo-b-comun.mjs';
import {pinta} from './calabozo-bichos.mjs';
const N = NUM.U, quien = new WeakMap(); // m.fl = [x, y, ángulo, ms en que se acaba, 1 si ya va encima de alguien]
function llama(J, m, dt) {
  const t = J.clock(), f = m.fl; if (!f) return;
  if (!f[4]) { // vuela y dobla de a poco
    const yo = J.yo(); let g = Math.atan2(yo.y - 6 - f[1], yo.x - f[0]) - f[2]; while (g > Math.PI) g -= Math.PI * 2; while (g < -Math.PI) g += Math.PI * 2; f[2] += Math.max(-2.2 * dt, Math.min(2.2 * dt, g)); f[0] += Math.cos(f[2]) * N.vuela * dt; f[1] += Math.sin(f[2]) * N.vuela * dt;
    if (Math.hypot(yo.x - f[0], yo.y - 6 - f[1]) < 10 && !J.rueda(yo) && yo.hp > 0) { f[4] = 1; f[3] = t + N.papa; quien.set(m, yo); J.son('g-hechizo', 0.5, 1.3); } else if (t > f[3]) { m.fl = null; J.brillo('humo', f[0], f[1], 0.5, {ms: 30}); }
    return;
  }
  const q = quien.get(m) || J.yo(); f[0] = q.x; f[1] = q.y - 8; if (q.hp <= 0) { m.fl = null; return; }
  for (const o of J.ene()) if (!o.muerto && !o.bajo && !o.naciendo && lejos(o, q) < (o.r || 6) + 11) { // te la sacaste de encima
    m.fl = null; J.vfx('fuego', o.x, o.y - 8, 0.8); J.son('g-explosion', 0.5, 1.4); J.temblor(2); J.golpea(o, o.max * N.pasa, Math.atan2(o.y - q.y, o.x - q.x)); return; }
  if (t > f[3]) { m.fl = null; J.herirA(q, N.dano, {x: q.x + 0.1, y: q.y + 8}); J.vfx('fuegoG', q.x, q.y - 6, 0.7); J.son('g-explosion', 0.7); J.temblor(4); }
}
function pensar(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false; llama(J, m, dt);
  if (m.st === 'avisa') { m.izq = yo.x < m.x; if (e > N.avisa) { pasa(m, 'sopla', t); m.fl = [m.x + (m.izq ? -9 : 9), m.y - 16, a, t + N.dura, 0]; J.son('g-hechizo', 0.6, 0.8); } J.chocar(m, m.r); return; }
  if (m.st === 'sopla') { if (e > N.sopla) { pasa(m, 'anda', t); m.tiro = t + N.espera; } return; }
  if (m.fl?.[4]) { if (m.st !== 'huye') { pasa(m, 'huye', t); J.son('e-m-susto', 0.5, 0.8); } huye(J, m, yo, N.huye, dt); m.izq = yo.x > m.x; J.chocar(m, m.r); return; } // ¡con eso no, que quema!
  if (m.st !== 'anda') { pasa(m, 'anda', t); m.tiro = Math.max(m.tiro, t + 1200); }
  if (!m.fl && t > m.tiro && d < 210) { pasa(m, 'avisa', t); return; }
  ronda(J, m, yo, d, 78, 135, N.vel, dt); m.izq = yo.x < m.x; J.chocar(m, m.r);
}
function cuadro(m, t) {
  const e = t - m.t;
  if (m.st === 'avisa') return ['avisa', e < 400 ? de(e, 400, 3) : 2 + gira(t, m, 90, 2)];
  if (m.st === 'sopla') return ['sopla', de(e, N.sopla, 4)];
  if (m.st === 'huye') return ['huye', gira(t, m, 65, 6)];
  return m.mueve ? ['anda', gira(t, m, 110, 6)] : ['quieto', gira(t, m, 150, 6)];
}
function entre(ctx, m, ene, t, cosas, img) {
  const f = m.fl; if (!f || !img) return; const falta = f[4] ? Math.max(0, f[3] - t) / N.papa : 1, c = Math.floor(t / 75) % 6; // encima tuyo crece y tirita cada vez más
  if (f[4]) cosas.push({y: f[1] + 9, d: () => pinta(ctx, img, 'U', 'llama', c, f[0] + (falta < 0.45 ? Math.round(Math.sin(t / 22)) : 0), f[1] - 15, {esc: falta > 0.66 ? 1 : falta > 0.33 ? 1.5 : 2})});
  else cosas.push({y: f[1] + 9, d: () => { ctx.fillStyle = 'rgba(10,6,20,.3)'; ctx.fillRect(Math.round(f[0]) - 3, Math.round(f[1]) + 8, 6, 2); for (let i = 1; i < 4; i++) { ctx.fillStyle = ['#ee6a24', '#b53a1e', '#6e1f1a'][i - 1]; ctx.fillRect(Math.round(f[0] - Math.cos(f[2]) * i * 5 + Math.sin(t / 60 + i) * 1.5), Math.round(f[1] + 1 - Math.sin(f[2]) * i * 5), 4 - i, 4 - i); } pinta(ctx, img, 'U', 'llama', c, f[0], f[1] + 5); }});
}
export default {k: 'U', nombre: 'candelero', muere: 'g-crack', quien: {n: 'Un candelero', t: 'Te pasó la llama y salió corriendo. Tampoco la quería.'}, filas: {quieto: [0, 6], anda: [1, 6], avisa: [2, 4], sopla: [3, 4], huye: [4, 6], muere: [5, 6], llama: [6, 6]}, pensar, cuadro, entre};
