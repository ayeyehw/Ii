// B, polvorilla (Fortaleza): corre a tu alrededor derramando pólvora de su barril. Cuando cierra la vuelta se agacha, prende un fósforo y se tapa los oídos.
// La chispa recorre el reguero de una punta a la otra: hay que salir antes de que lo prenda, o cruzar por lo que ya se quemó. Quema a los suyos y a los barriles.
import {NUM, pasa, camina, ronda, de, gira, px} from './calabozo-b-comun.mjs';
const N = NUM.B; // m.tr = [x, y, x, y, ...] el reguero; m.chispa: cuándo lo prendió
const van = (m, t) => Math.floor((t - m.chispa) / 1000 * N.chispa / N.paso);
function quema(J, m) {
  const t = J.clock(), n = Math.min(m.tr.length / 2, van(m, t) + 1);
  while ((m.q || 0) < n) { const i = m.q || 0, x = m.tr[i * 2], y = m.tr[i * 2 + 1]; m.q = i + 1; J.charco({x, y, r: 8, fuego: 1}, N.arde); if (i % 5 === 0) J.son('g-explosion', 0.18, 2);
    for (const o of J.ene()) if (o !== m && !o.muerto && !o.bajo && Math.hypot(o.x - x, o.y - y) < 10 && o.quT !== m.chispa) { o.quT = m.chispa; J.golpea(o, o.max * N.quema, Math.atan2(o.y - y, o.x - x)); }
    for (const j of J.jarros()) if (j.hp > 0 && j.tipo === 'barril' && Math.hypot(j.x - x, j.y - y) < 14) J.romper(j); }
  if (m.q >= m.tr.length / 2 && t - m.chispa > m.tr.length / 2 * N.paso / N.chispa * 1000 + N.arde) { m.tr = null; m.chispa = 0; m.q = 0; }
}
function pensar(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false; if (m.chispa) quema(J, m);
  if (m.st === 'oidos') { if (!m.chispa && e > 300) { pasa(m, 'anda', t); m.tiro = t + N.espera; } return; }
  if (m.st === 'prende') { if (!m.sono && e > 200) { m.sono = 1; J.son('e-s-cava', 0.4, 1.9); } if (e > N.prende) { m.chispa = t; m.q = 0; pasa(m, 'oidos', t); J.son('g-hechizo', 0.4, 1.7); } return; }
  if (m.st === 'susto') { if (e > N.susto) pasa(m, 'anda', t); ronda(J, m, yo, d, 300, 400, N.vel, dt); J.chocar(m, m.r); m.izq = yo.x > m.x; return; }
  if (m.st === 'siembra') {
    m.fi += m.gi * N.vel * N.corre / N.radio * dt; const o = {x: yo.x + Math.cos(m.fi) * N.radio, y: yo.y + Math.sin(m.fi) * N.radio * 0.72}, x0 = m.x; J.chocar(o, m.r); camina(J, m, o, N.vel * N.corre, dt); J.chocar(m, m.r); if (Math.abs(m.x - x0) > 0.05) m.izq = m.x < x0;
    const l = m.tr.length, ux = m.tr[l - 2], uy = m.tr[l - 1]; if (!l || Math.hypot(m.x - ux, m.y - uy) >= N.paso) m.tr.push(Math.round(m.x), Math.round(m.y));
    if (m.tr.length >= N.puntos * 2 || (e > 4300 && l > 16)) { pasa(m, 'prende', t); m.izq = yo.x < m.x; } else if (e > 5200) { m.tr = null; pasa(m, 'anda', t); m.tiro = t + 900; }
    return;
  }
  if (t > m.tiro && !m.tr && d < 120) { m.fi = Math.atan2((m.y - yo.y) / 0.72, m.x - yo.x); m.gi = Math.random() < 0.5 ? 1 : -1; m.tr = []; pasa(m, 'siembra', t); return; }
  ronda(J, m, yo, d, 62, 100, N.vel * 0.7, dt); m.izq = yo.x < m.x; J.chocar(m, m.r);
}
// un golpe con el fósforo en la mano se lo apaga, y la pólvora queda inservible
function recibe(J, e, d, a, mano) { if (mano && e.st === 'prende') { e.tr = null; pasa(e, 'susto', J.clock()); J.son('e-m-susto', 0.6, 1.2); J.brillo('humo', e.x, e.y - 10, 0.5, {ms: 30}); }
  else if (mano && e.st === 'siembra' && e.tr?.length >= 28) { pasa(e, 'prende', J.clock()); e.izq = J.yo().x < e.x; } // del susto lo prende antes de cerrar la vuelta
  return d; }
function cuadro(m, t) {
  const e = t - m.t;
  if (m.st === 'siembra') return ['siembra', gira(t, m, 65, 6)];
  if (m.st === 'prende') return ['prende', e < 240 ? 0 : e < 420 ? 1 : 2 + gira(t, m, 80, 2)];
  if (m.st === 'oidos') return ['oidos', gira(t, m, 90, 4)];
  return m.mueve ? ['anda', gira(t, m, m.st === 'susto' ? 60 : 85, 6)] : ['quieto', gira(t, m, 160, 6)];
}
const GR = [[0, 0], [-2, 1], [2, -1], [1, 2], [-1, -2], [3, 1], [-3, 0]];
function suelo(ctx, m, t) {
  if (!m.tr) return; const n = m.tr.length / 2, ya = m.chispa ? van(m, t) : -1;
  for (let i = 0; i < n; i++) { const x = m.tr[i * 2], y = m.tr[i * 2 + 1]; if (i <= ya) { px(ctx, '#2a1c22', x - 3, y, 6, 1); continue; }
    if (i) { const a = m.tr[i * 2 - 2], b = m.tr[i * 2 - 1]; for (const k of [0.33, 0.66]) px(ctx, '#17131f', x + (a - x) * k - 1, y + (b - y) * k, 3, 2); }
    px(ctx, '#17131f', x - 2, y - 1, 5, 3); GR.forEach(([a, b], g) => px(ctx, (i * 3 + g) % 4 ? '#17131f' : '#7b7690', x + a + ((i * 7 + g) % 3) - 1, y + b)); }
  if (ya >= 0 && ya < n) { const x = m.tr[ya * 2], y = m.tr[ya * 2 + 1]; px(ctx, '#ee6a24', x - 2, y - 3, 5, 4); px(ctx, '#ffe28a', x - 1, y - 2, 3, 2); for (let i = 0; i < 5; i++) px(ctx, i % 2 ? '#ffab3d' : '#ffe28a', x + Math.sin(t / 17 + i * 2.3) * 5, y - 3 - ((t / 14 + i * 5) % 9)); } // la chispa
}
function entre(ctx, m, ene, t, cosas) { // las llamas que van quedando detrás de la chispa
  if (!m.tr || !m.chispa) return; const ya = van(m, t), n = m.tr.length / 2;
  for (let i = Math.max(0, ya - Math.ceil(N.arde / 1000 * N.chispa / N.paso)); i <= ya && i < n; i++) { const x = m.tr[i * 2], y = m.tr[i * 2 + 1], v = 1 - (ya - i) * N.paso / N.chispa * 1000 / N.arde, h = Math.round((4 + 5 * Math.abs(Math.sin(t / 70 + i * 1.9))) * Math.min(1, v * 1.8)); if (h < 1) continue;
    cosas.push({y, d: () => { px(ctx, '#6e1f1a', x - 3, y - 1, 7, 2); px(ctx, '#b53a1e', x - 3, y - h, 6, h); px(ctx, '#ee6a24', x - 2, y - h - 2, 4, h + 1); px(ctx, '#ffab3d', x - 1, y - h, 3, h); px(ctx, '#ffe28a', x, y - Math.ceil(h / 2), 1, Math.ceil(h / 2)); }}); }
}
export default {k: 'B', nombre: 'polvorilla', muere: 'amuere', quien: {n: 'Una polvorilla', t: 'Se tapó los oídos. Era buen momento para preguntarse por qué.'}, filas: {quieto: [0, 6], anda: [1, 6], siembra: [2, 6], prende: [3, 4], oidos: [4, 4], muere: [5, 6]}, pensar, recibe, cuadro, suelo, entre};
