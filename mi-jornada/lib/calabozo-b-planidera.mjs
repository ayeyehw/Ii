// Y, la plañidera (Cripta): no pelea, llora. Busca a los que ya botaste, se arrodilla al lado y, si la dejas terminar, se levantan con media vida.
// Un golpe la interrumpe. Cuando no le queda a quién llorar, grita y las lágrimas salen en ronda con un hueco por donde pasar.
import {NUM, TAU, pasa, lejos, camina, ronda, de, gira, px} from './calabozo-b-comun.mjs';
const N = NUM.Y, NO = 'kTY', cuerpo = (q) => q.e || q, llorando = new WeakMap();
const sirve = (q, t) => !NO.includes(q.k) && !cuerpo(q).rev && t > q.t0;
function pensar(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false; m.quedan ??= N.revive;
  if (m.st === 'susto') { if (e > N.susto) { pasa(m, 'anda', t); m.tiro = t + 1200; } ronda(J, m, yo, d, 400, 500, N.vel * 1.7, dt); J.chocar(m, m.r); m.izq = yo.x > m.x; return; }
  if (m.st === 'llora') {
    if (t > (m.sollozo || 0)) { m.sollozo = t + 720; J.son('agru', 0.35, 1.7); }
    const q = llorando.get(m); if (!q || !J.caidos().includes(q)) { pasa(m, 'anda', t); return; }
    if (e > N.llora) {
      const c = cuerpo(q); J.quita(q); m.quedan--; const n = J.nace(q.k, c.x, c.y, {llamado: true, rev: 1}); if (n) { n.hp = Math.round(n.max * N.vuelve * 10) / 10; J.vfx('tumba', n.x, n.y, 0.6); J.son('e-s-sale', 0.6); }
      pasa(m, 'anda', t); m.tiro = t + 900;
    } return;
  }
  if (m.st === 'grita') {
    if (!m.sono && e > N.grita * 0.62) { m.sono = 1; J.son('e-m-susto', 0.7, 0.75); const g = Math.floor(Math.random() * N.gotas); for (let i = 0; i < N.gotas; i++) if (i !== g && i !== (g + 1) % N.gotas) J.bala(m.x, m.y - 16, i / N.gotas * TAU, 82, {orbe: 'lagrima'}); }
    if (e > N.grita + 300) { pasa(m, 'anda', t); m.tiro = t + N.espera; } return;
  }
  let q = null, bd = 1e9; if (m.quedan > 0 && t > m.tiro) for (const o of J.caidos()) if (sirve(o, t)) { const v = lejos(cuerpo(o), m); if (v < bd) { bd = v; q = o; } }
  if (q) { const c = cuerpo(q); if (bd < 15) { llorando.set(m, q); m.izq = c.x < m.x; pasa(m, 'llora', t); return; } camina(J, m, c, N.vel * 1.6, dt); m.izq = c.x < m.x; J.chocar(m, m.r); return; }
  const vivos = J.ene().filter((o) => o !== m && !o.muerto && o.k !== 'Y');
  if (!vivos.length && !J.faltan() && t > m.tiro) { pasa(m, 'grita', t); m.izq = yo.x < m.x; return; }
  if (vivos.length && d > 70) { const o = vivos.reduce((a, b) => (lejos(a, m) < lejos(b, m) ? a : b)); if (lejos(o, m) > 38) camina(J, m, o, N.vel, dt); } else ronda(J, m, yo, d, 80, 150, N.vel, dt);
  J.chocar(m, m.r); m.izq = yo.x < m.x;
}
function recibe(J, e, d, a, mano) { if (mano && (e.st === 'llora' || (e.st === 'grita' && !e.sono))) { pasa(e, 'susto', J.clock()); J.son('e-m-susto', 0.6, 0.9); } return d; }
function cuadro(m, t) {
  const e = t - m.t;
  if (m.st === 'llora') return ['llora', gira(t, m, 130, 6)];
  if (m.st === 'grita') return ['grita', e < N.grita * 0.6 ? de(e, N.grita * 0.6, 2) : 2 + gira(t, m, 70, 2)];
  if (m.st === 'susto') return ['grita', 1 + gira(t, m, 80, 3)];
  return m.mueve ? ['anda', gira(t, m, 125, 6)] : ['quieto', gira(t, m, 180, 6)];
}
function suelo(ctx, m, t) { // el charco crece hasta alcanzar al caído: cuánto le falta para levantarlo
  if (m.st !== 'llora') return; const k = Math.min(1, (t - m.t) / N.llora), s = m.izq ? -1 : 1, x = m.x + s * 9, w = 4 + 13 * k, h = 1.5 + 4 * k;
  for (let y = -Math.ceil(h); y <= h; y++) { const q = Math.round(w * Math.sqrt(Math.max(0, 1 - (y / h) ** 2))); if (q > 0) { px(ctx, '#1f3f86', x - q, m.y + y, q * 2, 1); if (q > 2) px(ctx, '#3f7fd6', x - q + 1, m.y + y, q * 2 - 2, 1); } }
  const g = (t / 420) % 1; px(ctx, '#bfe6ff', x - w * g * 0.8, m.y, 2, 1); px(ctx, '#bfe6ff', x + w * g * 0.8 - 1, m.y, 2, 1);
}
export default {k: 'Y', nombre: 'planidera', muere: 'e-m-muere', quien: {n: 'Una plañidera', t: 'Lloró por todos los que mataste. Para ti no le quedaban lágrimas.'}, filas: {quieto: [0, 6], anda: [1, 6], llora: [2, 6], grita: [3, 4], muere: [4, 6]}, pensar, recibe, cuadro, suelo};
