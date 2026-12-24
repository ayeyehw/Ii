// Los enemigos del calabozo sueltos en las Tierras, en el teléfono: se dibujan con sus mismas hojas y sus mismos cuadros
// (calabozo-bichos.mjs). El servidor manda cada cambio de estado en 'best' con lo que hace falta (la llama, los platos, el
// reguero, el farol, las balas); aquí se lleva la cuenta del tiempo y se mueve lo que vuela entre un mensaje y otro.
import {BICHOS, pinta} from './calabozo-bichos.mjs';
import {NUM} from './calabozo-b-comun.mjs';
import {BICHO} from './tierras-bichos.mjs';

const IMG = {}, balas = [];
let quien = () => null, cuadroT = -1;
const de = (e, ms, n) => Math.max(0, Math.min(n - 1, Math.floor(e / ms * n)));
function hoja(K) { let i = IMG[K]; if (!i && typeof Image !== 'undefined') { i = IMG[K] = new Image(); i.src = `./calabozo/bichos/${BICHOS[K].nombre}.png?v=1`; } return i?.complete && i.naturalWidth > 1 ? i : null; }
export const esBicho = (k) => !!BICHO[k];
export const cargar = () => Object.values(BICHO).forEach(hoja);
const INICIO = {J: 'quieto'};
// lo que se dibuja de cada uno vive en o.bc (los cuadros del calabozo leen m.t como el comienzo del estado)
function vista(o, t) {
  const b = o.bc || (o.bc = {fase: Math.floor(Math.random() * 1000), st: o.est || INICIO[BICHO[o.k]] || 'anda', t, izq: false, casa: NUM.J.casa});
  b.x = o.x; b.y = o.y;
  if (b.lx != null && Math.abs(o.x - b.lx) > 0.05) b.izq = o.x < b.lx;
  b.mueve = b.lx != null && Math.hypot(o.x - b.lx, o.y - b.ly) > 0.05; b.lx = o.x; b.ly = o.y;
  return b;
}
const VASIJA = ['#8a4a2e', '#c0703a', '#5a2c1e'], FUEGO = ['#ffe28a', '#ffab3d', '#ee6a24', '#b53a1e'], VAPOR = ['#ffffff', '#e2f2ff', '#a9c4ee'], LOZA = ['#ffffff', '#e5484f', '#d8d8e8'];

// Un cambio de estado. fx trae los ayudantes de plaza.js (cerca, trozos, addFx, shake, son, quien).
export function cambio(o, msg, t, fx) {
  const b = vista(o, t), K = BICHO[o.k], d = msg.d || {}, v = fx.cerca(o.x, o.y), son = (n, k) => fx.son('cal:' + n, k * v);
  if (fx.quien) quien = fx.quien;
  if (!msg.igual) { b.st = msg.e; b.t = t; b.sono = 0; b.pego = 0; o.est = msg.e; }
  o.pa = msg.a; if (msg.x != null) { o.tx = msg.x; o.ty = msg.y; }
  if (d.izq != null) b.izq = !!d.izq;
  for (const q of d.balas || []) balas.push({...q, t0: t, por: o.id});
  if (d.balas?.length) son(K === 'Y' ? 'e-m-susto' : 'aflecha', 0.5);
  if (d.fin) { const q = balas.find((x) => x.id === d.fin); if (q) q.fin = t; }
  if (K === 'J') {
    if (d.casa != null) b.casa = d.casa;
    if (d.rompe) { fx.trozos(o.x, o.y - 8, VASIJA, 12, 1); son('g-crack', 0.6); } else if (d.raja) { fx.trozos(o.x, o.y - 8, VASIJA, 4, 0.5); son('g-crack', 0.4); }
    if (msg.e === 'quieto' && d.casa === NUM.J.casa && !d.raja) fx.trozos(o.x, o.y - 6, VASIJA, 5, 0.4); // armó otro jarrón
  } else if (K === 'U') {
    const f = d.fl;
    if (f?.x != null) { b.fl = [f.x, f.y, f.a, t + f.ms, 0]; b.va = f.va; son('g-hechizo', 0.5); }
    if (f?.quien) { b.fl ||= [o.x, o.y - 16, 0, 0, 0]; b.fl[4] = 1; b.fl[3] = t + f.ms; b.quien = f.quien; }
    if (f?.fin) { b.fl = null; if (f.fin !== 'apaga') { fx.trozos(f.x, f.y - 8, FUEGO, f.fin === 'boom' ? 16 : 12, 1.1); fx.addFx('pilar', f.x, f.y, 420, {col: '#ee6a24'}); son('g-explosion', 0.6); if (v > 0.5) fx.shake(f.fin === 'boom' ? 4 : 2, 180); } }
  } else if (K === 'B') {
    if (msg.e === 'siembra') { b.tr = []; b.chispa = 0; }
    if (d.tr === 0) b.tr = null; else if (Array.isArray(d.tr)) b.tr = d.tr.slice();
    if (d.chispa) { b.chispa = t; son('g-hechizo', 0.4); }
    if (msg.e === 'susto') { b.tr = null; fx.trozos(o.x, o.y - 10, ['#8a8a9a', '#5a5a6a'], 5, 0.5); }
  } else if (K === 'W') {
    if (d.ang != null) b.ang = d.ang;
    if (msg.e === 'pilla') son('e-m-susto', 0.6);
  } else if (K === 'j') {
    if (d.pl) { (b.pl ||= []).push([...d.pl, 0]); son('e-v-lanza', 0.4); }
    if (d.n != null) b.n = d.n;
    if (d.vuelven) { for (const p of b.pl || []) p[4] = 2; son('g-alarma', 0.35); }
    if (msg.e === 'anda' && d.n === NUM.j.platos) b.pl = [];
  } else if (K === 'p') {
    if (d.ang != null) { b.ang = d.ang; b.gi = d.gi; son('jrugido', 0.35); if (v > 0.5) fx.shake(2, 160); }
    if (d.pr != null) b.pr = d.pr ? 0.6 : 0;
    if (msg.e === 'abierta') son('g-crack', 0.5);
  } else if (K === 'Y') {
    if (msg.e === 'llora') son('agru', 0.35);
  }
}

// lo que vuela entre mensaje y mensaje: la llama del candelero y los platos del pinche
function avanza(b, K, t) {
  const dt = Math.min(0.1, Math.max(0, (t - (b.at ?? t)) / 1000)); b.at = t;
  if (K === 'U' && b.fl) {
    const f = b.fl;
    if (!f[4]) { const p = quien(b.va); if (p) { let g = Math.atan2(p.y - 6 - f[1], p.x - f[0]) - f[2]; while (g > Math.PI) g -= Math.PI * 2; while (g < -Math.PI) g += Math.PI * 2; f[2] += Math.max(-2.2 * dt, Math.min(2.2 * dt, g)); } f[0] += Math.cos(f[2]) * NUM.U.vuela * dt; f[1] += Math.sin(f[2]) * NUM.U.vuela * dt; }
    else { const p = quien(b.quien); if (p) { f[0] = p.x; f[1] = p.y - 8; } }
    if (t > f[3] + 400) b.fl = null; // por si el aviso se perdió
  }
  if (K === 'j' && b.pl) {
    for (const p of b.pl) {
      if (p[4] === 0) { const l = Math.hypot(p[2] - p[0], p[3] - p[1]), q = NUM.j.vuela * dt; if (l <= q) { p[0] = p[2]; p[1] = p[3]; p[4] = 1; } else { p[0] += (p[2] - p[0]) / l * q; p[1] += (p[3] - p[1]) / l * q; } }
      else if (p[4] === 2) { const l = Math.hypot(b.x - p[0], b.y - p[1]), q = NUM.j.vuelve * dt; if (l <= q + 6) p[4] = 3; else { p[0] += (b.x - p[0]) / l * q; p[1] += (b.y - p[1]) / l * q; } }
    }
    b.pl = b.pl.filter((p) => p[4] !== 3);
  }
}

// lo que va en el suelo: el charco de la plañidera, el reguero de la polvorilla, la luz del farol del centinela
export function suelo(ctx, o, t) {
  const b = vista(o, t), K = BICHO[o.k];
  if (K === 'B' && b.st === 'siembra' && b.tr) { const l = b.tr.length; if (!l || Math.hypot(b.x - b.tr[l - 2], b.y - b.tr[l - 1]) >= NUM.B.paso) b.tr.push(Math.round(b.x), Math.round(b.y)); }
  if (K === 'B' && b.chispa && b.tr && (t - b.chispa) / 1000 * NUM.B.chispa / NUM.B.paso > b.tr.length / 2 + 8) { b.tr = null; b.chispa = 0; }
  ctx.save(); BICHOS[K].suelo?.(ctx, b, t); ctx.restore();
}

export function pintar(ctx, o, t, muerta, herido) {
  const K = BICHO[o.k], img = hoja(K), b = vista(o, t); if (!img) return;
  avanza(b, K, t);
  let an, f;
  if (muerta) { an = 'muere'; f = de(t - muerta, 700, BICHOS[K].filas.muere[1]); }
  else [an, f] = BICHOS[K].cuadro(b, t);
  const [mx, my] = BICHOS[K].mueve?.(b, t) || [0, 0], dx = herido ? Math.round(Math.sin(t / 20)) : 0;
  pinta(ctx, img, K, an, f, b.x + mx + dx, b.y + my, {izq: b.izq});
  if (muerta) return;
  ctx.save(); BICHOS[K].encima?.(ctx, b, t, img); ctx.restore();
  const cosas = []; BICHOS[K].entre?.(ctx, b, [], t, cosas, img);
  if (cosas.length) { ctx.save(); cosas.sort((a, c) => a.y - c.y).forEach((c) => c.d()); ctx.restore(); }
  if (cuadroT !== t) { cuadroT = t; dibujarBalas(ctx, t); } // las balas, una vez por cuadro
}

// huesos, lágrimas y flechas: derecho desde donde salieron, hasta que pegan o se acaba su alcance
function dibujarBalas(ctx, t) {
  for (let i = balas.length - 1; i >= 0; i--) {
    const q = balas[i], ido = (t - q.t0) / 1000 * q.v;
    if (q.fin || ido > q.alcance || t - q.t0 > 6000) { balas.splice(i, 1); continue; }
    const x = Math.round(q.x + Math.cos(q.a) * ido), y = Math.round(q.y + Math.sin(q.a) * ido);
    ctx.save(); ctx.fillStyle = 'rgba(10,6,20,.3)'; ctx.fillRect(x - 2, y + 9, 4, 1);
    if (q.spr === 'hueso') { const g = (t - q.t0) / 60; ctx.translate(x, y); ctx.rotate(g); ctx.fillStyle = '#2a1c22'; ctx.fillRect(-4, -2, 8, 4); ctx.fillStyle = '#efe6d2'; ctx.fillRect(-3, -1, 6, 2); ctx.fillRect(-4, -2, 2, 2); ctx.fillRect(2, 0, 2, 2); }
    else if (q.spr === 'lagrima') { ctx.fillStyle = '#1f3f86'; ctx.fillRect(x - 2, y - 2, 4, 5); ctx.fillStyle = '#3f7fd6'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = '#bfe6ff'; ctx.fillRect(x - 1, y - 1, 1, 1); }
    else { ctx.translate(x, y); ctx.rotate(q.a); ctx.fillStyle = '#2a1c22'; ctx.fillRect(-6, -1, 10, 3); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(-5, 0, 8, 1); ctx.fillStyle = '#ff9a5a'; ctx.fillRect(3, -1, 2, 3); }
    ctx.restore();
  }
}
