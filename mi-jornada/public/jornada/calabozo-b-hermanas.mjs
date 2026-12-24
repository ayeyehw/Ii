// t, las hermanas del cordón (Catedral): una ríe, la otra llora, y van amarradas. Se abren a los lados, tensan la cuerda y corren las dos a la vez para barrerte.
// Se pasa rodando por encima de la cuerda o saliendo por la punta. Si botas a una, la otra se queda dando cordonazos.
import {NUM, pasa, lejos, camina, de, gira, distSeg, px} from './calabozo-b-comun.mjs';
const N = NUM.t, otra = (J, m) => J.ene().find((o) => o !== m && !o.muerto && o.k === 't' && o.par === m.par) || null;
function pensar(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false;
  if (m.par == null) { // llegan juntas
    m.par = Math.round(1 + Math.random() * 1e6); const h = J.nace('t', m.x + (m.x < yo.x ? -12 : 12), m.y + 6, {par: m.par, triste: 1, llamado: true}); if (h) { J.chocar(h, h.r); h.hp = m.hp; h.max = m.max; }
  }
  const h = otra(J, m);
  if (!h) { // sola
    if (!m.sola) { m.sola = 1; pasa(m, 'jadea', t); J.son('e-m-susto', 0.5, 1.2); }
    if (m.st === 'tensa') { if (!m.pego && e > N.tensa) { m.pego = 1; m.lat = t; J.son('e-v-lanza', 0.5, 1.3); if (d < 40) J.herirme(N.dano, m); } if (e > N.tensa + 260) pasa(m, 'jadea', t); return; }
    if (m.st === 'jadea') { if (e > N.jadea * 0.8) pasa(m, 'anda', t); return; }
    m.izq = yo.x < m.x; if (d < 33) { pasa(m, 'tensa', t); return; } camina(J, m, yo, N.vel * N.viuda, dt); J.chocar(m, m.r); return;
  }
  if (m.triste) return; // la que ríe manda; mueve a las dos
  const los = [m, h], pon = (st) => los.forEach((o) => pasa(o, st, t));
  if (m.aturde > t || h.aturde > t) { if (m.st !== 'anda') pon('anda'); return; }
  if (m.st === 'jadea') { if (e > N.jadea) pon('anda'); return; }
  if (m.st === 'tensa') { if (e > N.tensa) { pon('corre'); J.son('bembiste', 0.6, 1.3); } return; }
  if (m.st === 'corre') {
    for (const o of los) { o.x += Math.cos(m.ang) * N.corre * dt; o.y += Math.sin(m.ang) * N.corre * dt; o.mueve = true; J.chocar(o, o.r); }
    if (!m.pego && distSeg(yo, m, h) < 7 && !J.rueda(yo) && lejos(m, h) < N.ancho * 3) { m.pego = 1; J.herirme(N.dano, {x: yo.x - Math.cos(m.ang) * 8, y: yo.y - Math.sin(m.ang) * 8}, undefined, false, 'lento'); }
    if (e > N.barre) pon('jadea'); return;
  }
  // se forman: las dos a la misma distancia de ti, abiertas a lo ancho de la cuerda
  const cx = (m.x + h.x) / 2, cy = (m.y + h.y) / 2, u = Math.atan2(cy - yo.y, cx - yo.x), g = {x: yo.x + Math.cos(u) * N.lejos, y: yo.y + Math.sin(u) * N.lejos}, p = [1, -1].map((s) => { const q = {x: g.x - Math.sin(u) * N.ancho * s, y: g.y + Math.cos(u) * N.ancho * s}; J.chocar(q, 6); return q; });
  if (lejos(m, p[0]) + lejos(h, p[1]) > lejos(m, p[1]) + lejos(h, p[0])) p.reverse();
  los.forEach((o, i) => { const l = lejos(o, p[i]); if (l > 3) camina(J, o, p[i], Math.min(N.vel, l / Math.max(dt, 0.001)), dt); J.chocar(o, o.r); o.izq = yo.x < o.x; });
  if (t > m.tiro && lejos(m, h) > N.ancho * 1.3 && ((lejos(m, p[0]) < 9 && lejos(h, p[1]) < 9) || e > 3200) && Math.hypot(cx - yo.x, cy - yo.y) < N.lejos * 1.7) { m.ang = Math.atan2(yo.y - cy, yo.x - cx); pon('tensa'); J.son('g-desvio', 0.35, 0.6); }
}
function cuadro(m, t) {
  const e = t - m.t, q = m.triste ? 'b' : 'a';
  if (m.st === 'tensa') return [q + 'tensa', e < 200 ? de(e, 200, 2) : 2 + gira(t, m, 90, 2)];
  if (m.st === 'corre') return [q + 'corre', gira(t, m, 60, 4)];
  if (m.st === 'jadea') return [q + 'jadea', gira(t, m, 190, 4)];
  return [q + 'anda', m.mueve ? gira(t, m, 95, 6) : 0];
}
function cuerda(ctx, x0, y0, x1, y1, cae) { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), ps = []; for (let i = 0; i <= n; i++) { const k = i / n; ps.push([Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + cae * 4 * k * (1 - k))]); } for (const [x, y] of ps) px(ctx, '#181124', x - 1, y - 1, 3, 4); ps.forEach(([x, y], i) => px(ctx, (i >> 1) % 3 ? '#cc4048' : '#ffae84', x, y, 1, 2)); }
function entre(ctx, m, ene, t, cosas) {
  if (m.sola) { const e = t - m.t; if (m.st === 'tensa' && m.pego && e < N.tensa + 200) cosas.push({y: m.y + 1, d: () => cuerda(ctx, m.x, m.y - 8, m.x + (m.izq ? -36 : 36), m.y - 4 - 6 * Math.sin(e / 30), 6)}); else cosas.push({y: m.y + 1, d: () => cuerda(ctx, m.x + (m.izq ? -4 : 4), m.y - 7, m.x + (m.izq ? -9 : 9), m.y + 1, 2)}); return; }
  if (m.triste) return; const h = ene.find((o) => o !== m && !o.muerto && o.k === 't' && o.par === m.par); if (!h) return;
  const e = t - m.t, cae = m.st === 'tensa' ? 11 * (1 - Math.min(1, e / 260)) : m.st === 'corre' ? 0 : 11, z = m.st === 'corre' || m.st === 'tensa' ? 8 : 7, n = 4; // floja cuelga hasta el piso; tirante sube a la altura de las rodillas
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, f = (k) => [m.x + (h.x - m.x) * k, m.y - z + (h.y - m.y) * k + cae * 4 * k * (1 - k)], [x0, y0] = f(a), [x1, y1] = f(b); cosas.push({y: m.y + (h.y - m.y) * (a + b) / 2 + 0.6, d: () => cuerda(ctx, x0, y0, x1, y1, 0)}); }
}
const F = (o, j) => Object.fromEntries(['anda', 'tensa', 'corre', 'jadea', 'muere'].map((n, i) => [o + n, [j + i, n === 'anda' || n === 'muere' ? 6 : 4]]));
export default {k: 't', nombre: 'hermanas', muere: 'e-m-muere', quien: {n: 'Las hermanas del cordón', v: 'Te mataron', t: 'Jugaban a la cuerda. No saltaste.'}, filas: {...F('a', 0), ...F('b', 5)}, pensar, cuadro, entre};
