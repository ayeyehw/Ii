// Dibujo de las criaturas con vida propia (topo campana y carnero de pasto). La hoja sale de art/criaturas (Blender → píxel);
// los estados los manda el servidor con el mensaje 'best' y viven en lib/plaza-criaturas.mjs.
import {TOPO, CARNERO} from './plaza-criaturas.mjs';
const A = {}, W = 56, H = 44;
export function cargar() {
  if (A.pide) return A.pide;
  const i = new Image(); i.src = './plaza/criaturas.png?v=1';
  A.pide = Promise.all([i.decode(), fetch('./plaza/criaturas.json?v=1').then((r) => r.json())]).then(([, j]) => { A.map = j; A.img = i; A.blanco = blanco(i); }).catch(() => {});
  return A.pide;
}
function blanco(i) { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return c; }

export const ESCONDIDA = {arbusto: 1, bajo: 1, tiembla: 1}; // no se le ve vida, ni ojos, ni corona
export const oculta = (m) => !!ESCONDIDA[m.est] && !m.zz;
export const TIERRA = ['#8a5a3a', '#6b4230', '#b07a4e', '#4a2c24'], HOJA = ['#4f9a44', '#7cc257', '#2f6b3a', '#f59ac0', '#ffe27a'], BRONCE = ['#f7c548', '#c8862a', '#fff3a0'];

const una = (d, ms, n) => Math.max(0, Math.min(n - 1, Math.floor(d / ms * n)));
// qué cuadro toca: [animación, cuadro]
function cuadro(m, t, d, fase, muerta) {
  const n = (a) => A.map.a[a]?.[1] || 1, gira = (a, ms) => [a, Math.floor((t + fase) / ms) % n(a)];
  const e = m.est || (m.k === 'topo' ? 'quieto' : 'pasta'), ms = m.estMs || 1;
  if (m.k === 'topo') {
    const g = (a, v) => gira('topo_lado_' + a, v), u = (a, k = d) => ['topo_lado_' + a, una(k, ms, n('topo_lado_' + a))];
    if (muerta) return ['topo_lado_muere', una(t - muerta, 700, 6)];
    if (m.zz) return g('duerme', 320);
    if (e === 'cava') return u('cava'); if (e === 'sube') return u('cava', ms - d);
    if (e === 'bajo') return g('monton', 90); if (e === 'tiembla') return g('tiembla', 60);
    if (e === 'salta') return u('salta'); if (e === 'atascado') return g('atascado', 100);
    return g('quieto', 170);
  }
  const lado = m.face === 0 ? 'frente' : m.face === 2 ? 'espalda' : 'lado', p = 'carnero_' + lado + '_', g = (a, v) => gira(p + a, v);
  if (muerta) return [p + 'muere', una(t - muerta, 700, 6)];
  if (m.zz) return g('duerme', 340);
  if (e === 'arbusto') return d < CARNERO.encoge ? [p + 'arbusto', una(d, CARNERO.encoge, 4)] : [p + 'arbusto', (t + fase * 9) % 2600 < 260 ? 5 : 4]; // de vez en cuando respira
  if (e === 'avisa') return g('avisa', 80); if (e === 'corre') return g('corre', 60); if (e === 'aturdido') return g('aturdido', 130);
  if (e === 'frena') return [p + 'anda', 0];
  return m.moving ? g('anda', 130) : g('pasta', 210);
}

// lo que va en el suelo, debajo de la criatura: tierra removida, la marca del salto y la línea de la embestida
export function suelo(ctx, m, t, vis) {
  const d = Math.max(0, t - (m.estAt ?? -1e6));
  if (m.k === 'topo') {
    const L = (m.rastro ??= []); if (m.est === 'bajo' && (!L.length || Math.hypot(L[L.length - 1][0] - m.x, L[L.length - 1][1] - m.y) > 6)) L.push([Math.round(m.x), Math.round(m.y), t]);
    while (L.length && t - L[0][2] > 1500) L.shift();
    for (const [x, y, t0] of L) { const k = 1 - (t - t0) / 1500, b = Math.round(t0), o = b % 5 - 2, w = 3 + b % 3; ctx.globalAlpha = Math.min(1, k * 2) * vis; ctx.fillStyle = '#4a2c24'; ctx.fillRect(x - w + 1, y - 2 + o, w * 2 - 2, 4); ctx.fillRect(x - w, y - 1 + o, w * 2, 2); ctx.fillStyle = '#8a5a3a'; ctx.fillRect(x - w + 2, y - 2 + o, w, 1); ctx.fillStyle = '#6b4230'; ctx.fillRect(x - w + 1, y - 1 + o, w + 1, 1); ctx.fillRect(x + w + 1, y + 1 - o, 1, 1); } // montoncitos disparejos
    if (m.est === 'tiembla') {
      const k = Math.min(1, d / (m.estMs || 1)), r = TOPO.r; ctx.globalAlpha = vis; ctx.lineWidth = 1;
      ctx.fillStyle = `rgba(255,60,70,${0.1 + 0.16 * k})`; ctx.beginPath(); ctx.ellipse(m.x, m.y - 1, r * k, r * 0.6 * k, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(255,80,90,${0.45 + 0.35 * k})`; ctx.beginPath(); ctx.ellipse(m.x, m.y - 1, r, r * 0.6, 0, 0, 7); ctx.stroke();
    }
  } else if (m.est === 'avisa') { // surcos en el pasto que avanzan hacia donde va a correr
    const k = Math.min(1, d / (m.estMs || 1)), ca = Math.cos(m.pa || 0), sa = Math.sin(m.pa || 0), n = 9; ctx.fillStyle = '#ff5060';
    for (let i = 1; i <= n; i++) { const q = i / n * CARNERO.largo; if (i / n > k + 0.1) break; ctx.globalAlpha = vis * (0.75 - 0.5 * i / n); const x = m.x + ca * q, y = m.y - 2 + sa * q; for (const s of [-1, 1]) ctx.fillRect(Math.round(x - ca * 3 - sa * 4 * s), Math.round(y - sa * 3 + ca * 4 * s), 2, 2); ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
  }
  ctx.globalAlpha = 1;
}

export function pintar(ctx, m, t, muerta, fase, herido) {
  if (!A.map) { cargar(); return; }
  const d = Math.max(0, t - (m.estAt ?? -1e6)), [a, c] = cuadro(m, t, d, fase, muerta), f = A.map.a[a]; if (!f) return;
  const mira = m.est === 'avisa' || m.est === 'corre' || m.est === 'tiembla' ? Math.cos(m.pa || 0) < 0 : m.flip, izq = m.k === 'topo' || a.includes('_lado_') ? mira : false;
  let dx = herido ? Math.round(Math.sin(t / 20)) : 0, dy = 0; if (m.est === 'avisa' && !muerta) dx += Math.floor(t / 50) % 2;
  ctx.translate(Math.round(m.x) + dx, Math.round(m.y) + dy); if (izq) ctx.scale(-1, 1);
  const [px, py] = A.map.pie; ctx.drawImage(A.img, c * W, f[0] * H, W, H, -px, -py, W, H);
  if (!muerta && t < m.blanco) { ctx.globalAlpha *= 0.85; ctx.drawImage(A.blanco, c * W, f[0] * H, W, H, -px, -py, W, H); }
  if (!muerta && (m.est === 'atascado' || m.est === 'aturdido')) for (let i = 0; i < 3; i++) { // estrellitas: ahora es cuando
    const g = t / 260 + i * 2.094, x = Math.round(Math.cos(g) * 9), y = Math.round((m.k === 'topo' ? -25 : -22) + Math.sin(g) * 3);
    ctx.fillStyle = '#1d1724'; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5); ctx.fillStyle = '#ffe27a'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);
  }
}

// Lo que se ve y suena al cambiar de estado. fx trae los ayudantes de plaza.js.
export function cambio(m, msg, t, fx) {
  const antes = m.est, v = fx.cerca(m.x, m.y); m.est = msg.e; m.estAt = t; m.estMs = msg.ms; m.pa = msg.a; m.tx = msg.x; m.ty = msg.y; m.vu = 0;
  const son = (n, k) => fx.son('c-' + n, k * v), tz = (cols, n, f, x = m.x, y = m.y - 3) => fx.trozos(x, y, cols, n, f);
  if (m.k === 'topo') {
    if (m.est === 'cava') { tz(TIERRA, 8, 0.7); son('cava', 0.35); }
    else if (m.est === 'tiembla') { tz(TIERRA, 5, 0.5); son('cava', 0.5); }
    else if (m.est === 'salta') { m.x = msg.x; m.y = msg.y; tz(TIERRA, 16, 1.2); fx.addFx('polvo', m.x, m.y, 420); son('topo', 0.4); if (v > 0.55) fx.shake(2, 140); }
    else if (m.est === 'atascado') { tz(BRONCE, 6, 0.6); son('campana', 0.55); }
    else if (m.est === 'sube') tz(TIERRA, 5, 0.5);
  } else {
    m.face = Math.abs(Math.cos(m.pa || 0)) >= 0.6 || m.est === 'pasta' || m.est === 'arbusto' ? m.face : Math.sin(m.pa) > 0 ? 0 : 2;
    if (m.est === 'avisa') { m.face = Math.abs(Math.cos(m.pa)) >= 0.6 ? 1 : Math.sin(m.pa) > 0 ? 0 : 2; if (antes === 'arbusto') tz(HOJA, 12, 0.9, m.x, m.y - 8); son('bala', 0.3); }
    else if (m.est === 'arbusto') tz(HOJA, 4, 0.4, m.x, m.y - 8);
    else if (m.est === 'corre') { son('galope', 0.55); fx.addFx('polvo', m.x, m.y, 420); }
    else if (m.est === 'aturdido') { m.x = msg.x; m.y = msg.y; tz(HOJA, 22, 1.3, m.x, m.y - 10); if (msg.choca) { tz(HOJA, 8, 0.8, msg.choca[0], msg.choca[1] - 22); son('choque', 0.8); if (v > 0.45) fx.shake(4, 220); } }
    else if (m.est === 'frena') tz(TIERRA, 5, 0.5);
  }
}
