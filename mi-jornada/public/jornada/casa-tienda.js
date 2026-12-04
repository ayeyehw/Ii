// Tienda del día: un cuaderno dibujado como el inventario (el mismo papel y la misma escala de pixel).
// Izquierda, los 6 muebles de hoy; derecha, 2 papeles de pared, 2 suelos y tus monedas. Al tocar algo sale
// un papelito con lo que es y el botón para comprarlo. En pantallas verticales se ve una página a la vez.
// El servidor decide: 'tienda' trae la lista del día, 'comprar' cobra y 'comprado' trae el ejemplar.
import {TEMPLATES} from './plaza-catalog.mjs';
import {muestra} from './casa-estilos.js?v=1';
import {FONT} from './plaza-gfx.js?v=10';

const INK = '#3b2a2a', INK2 = '#8a6a4a', TEAL = '#307068', GOOD = '#2f7d2b', BAD = '#b23a3a';
const QC = ['#7d7468', '#3b2a2a', '#2f7d2b', '#245f9e', '#7a3aa8', '#b9561a'];
const COL = {gato: 'Colección gato', musgo: 'Colección musgo', gallina: 'Colección gallina'};
const TIPO = {muebles: 'Mueble', decoracion: 'Decoración', paredes: 'Papel de pared', suelos: 'Suelo'};
const BW = 320, BH = 172, PAG = 160, FILA = 21;

// D: {send, S (bag, coins, mia), atlas, iconos, toast, pausa}
let D = null, cv = null, ctx = null, U = 2, OX = 0, OY = 0, una = false, pagina = 0;
let open = false, hoy = null, sel = null, selRect = null, tipRect = null, hits = [], brillo = null, comprando = null;
const art = {}, muestras = new Map();
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function cargar() { if (!art.ui) [art.ui, art.map] = await Promise.all([img('./plaza/ui.png?v=1'), fetch('./plaza/ui.json?v=1').then((r) => r.json())]); }

// ---- medidas: pixeles físicos enteros por pixel del cuaderno ----
function layout() {
  const dpr = Math.min(3, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  una = w < h;
  const bw = una ? PAG : BW;
  U = Math.max(1, Math.floor(Math.min((w - 16) / (bw + 8), (h - 16) / (BH + 28)) * dpr));
  OX = Math.round((cv.width - bw * U) / 2 - (una ? pagina * PAG : 0) * U); OY = Math.round((cv.height - (BH + 20) * U) / 2);
}
const X = (x) => OX + x * U, Y = (y) => OY + y * U;
function spr(name, x, y) { const f = art.map[name]; if (f) ctx.drawImage(art.ui, f[0], f[1], f[2], f[3], X(x), Y(y), f[2] * U, f[3] * U); }
function nine(name, x, y, w, h, b) { // 9-slice con bordes de b pixeles
  const [sx, sy, sw, sh] = art.map[name], d = (ax, ay, aw, ah, dx, dy, dw, dh) => ctx.drawImage(art.ui, sx + ax, sy + ay, aw, ah, X(dx), Y(dy), dw * U, dh * U);
  const mw = sw - 2 * b, mh = sh - 2 * b;
  d(0, 0, b, b, x, y, b, b); d(sw - b, 0, b, b, x + w - b, y, b, b); d(0, sh - b, b, b, x, y + h - b, b, b); d(sw - b, sh - b, b, b, x + w - b, y + h - b, b, b);
  d(b, 0, mw, b, x + b, y, w - 2 * b, b); d(b, sh - b, mw, b, x + b, y + h - b, w - 2 * b, b);
  d(0, b, b, mh, x, y + b, b, h - 2 * b); d(sw - b, b, b, mh, x + w - b, y + b, b, h - 2 * b);
  d(b, b, mw, mh, x + b, y + b, w - 2 * b, h - 2 * b);
}
function text(t, x, y, {size = 8, color = INK, align = 'left', weight = 600} = {}) {
  ctx.font = `${weight} ${Math.round(size * U)}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color; ctx.fillText(t, X(x), Y(y));
  return ctx.measureText(t).width / U;
}
function moneda(x, y) { ctx.fillStyle = '#f0b541'; ctx.fillRect(X(x), Y(y), 5 * U, 5 * U); ctx.fillStyle = '#c27c1a'; ctx.fillRect(X(x + 1), Y(y + 4), 4 * U, U); }
// En una página sola, lo de la otra página no se toca.
let libre = false;
function hit(x, y, w, h, fn) {
  if (una && !libre && (x + w <= pagina * PAG || x >= (pagina + 1) * PAG)) return;
  hits.push({x, y, w, h, fn});
}
const tengo = (tpl) => (D.S.bag || []).filter((b) => b.tpl === tpl).length;
const monedas = () => D.S.coins ?? 0;

// El dibujo de cada cosa: el ícono del mueble o un pedacito del papel o del suelo.
function dibujo(tpl, cx, cy) {
  const c = TEMPLATES[tpl]?.casa || {}, k = c.pared ? 'pared' : c.piso ? 'piso' : null;
  if (k) {
    if (!muestras.has(tpl)) muestras.set(tpl, muestra(k, c[k]));
    ctx.drawImage(muestras.get(tpl), X(cx - 8), Y(cy - 8), 16 * U, 16 * U);
    ctx.fillStyle = INK; for (const [a, b, w, h] of [[-8, -9, 16, 1], [-8, 8, 16, 1], [-9, -8, 1, 16], [8, -8, 1, 16]]) ctx.fillRect(X(cx + a), Y(cy + b), w * U, h * U);
    return;
  }
  const f = D.iconos[tpl]; if (!f) return;
  const [sx, sy, w, h] = f; ctx.drawImage(D.atlas, sx, sy, w, h, X(cx - Math.floor(w / 2)), Y(cy - Math.floor(h / 2)), w * U, h * U);
}
function fila(tpl, x, y) {
  const t = TEMPLATES[tpl]; if (!t) return;
  if (brillo?.tpl === tpl) { const k = 1 - (performance.now() - brillo.t) / 900; if (k > 0) { ctx.fillStyle = `rgba(240,181,65,${(0.5 * k).toFixed(3)})`; ctx.fillRect(X(x - 2), Y(y - 1), 138 * U, FILA * U); } }
  spr('casilla', x, y); dibujo(tpl, x + 10, y + 10);
  if (sel === tpl) spr('seleccion', x - 2, y - 2);
  text(t.name, x + 24, y + 9, {size: 8, weight: 700});
  moneda(x + 24, y + 13); text(String(t.costo), x + 31, y + 18, {size: 7, weight: 700, color: monedas() >= t.costo ? INK : BAD});
  const n = tengo(tpl); if (n) text(`tienes ${n}`, x + 132, y + 18, {size: 7, color: INK2, align: 'right'});
  hit(x - 2, y - 1, 138, FILA, () => elegir(tpl, x, y));
}

function draw() {
  if (!open) return;
  hits = []; tipRect = null; libre = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(14,10,18,.7)'; ctx.fillRect(0, 0, cv.width, cv.height);
  const x0 = una ? pagina * PAG : 0;
  if (una) { ctx.save(); ctx.beginPath(); ctx.rect(X(x0), 0, PAG * U, cv.height); ctx.clip(); }
  spr('cuaderno', 0, 0);
  // izquierda: muebles
  text('Muebles de hoy', 18, 17, {size: 8, color: TEAL, weight: 700});
  if (!hoy) text('Abriendo la tienda…', 18, 40, {size: 8, color: INK2});
  else hoy.muebles.forEach((tpl, i) => fila(tpl, 16, 22 + i * FILA));
  text('Mañana llegan otras cosas.', 18, 155, {size: 7, color: INK2});
  // derecha: paredes, suelos y tus monedas
  text('Paredes y suelos', 176, 17, {size: 8, color: TEAL, weight: 700});
  if (hoy) [...hoy.paredes, ...hoy.suelos].forEach((tpl, i) => fila(tpl, 174, 22 + i * FILA));
  const aviso = D.S.mia ? 'Lo que compras queda en tu bandeja de Muebles.' : 'Lo que compras te espera en tu casa.';
  envolver(aviso, 126).forEach((l, i) => text(l, 176, 120 + i * 9, {size: 7, color: INK2}));
  moneda(176, 141); text(`${monedas()} ${monedas() === 1 ? 'moneda' : 'monedas'}`, 184, 146, {size: 8, weight: 700});
  if (una) ctx.restore();
  // cerrar: la esquina doblada arriba a la derecha de la página que se ve
  const cx = (una ? x0 + PAG : BW) - 22;
  ctx.fillStyle = '#c9a874'; ctx.fillRect(X(cx), Y(5), 10 * U, 10 * U); text('×', cx + 5, 13, {size: 9, align: 'center', weight: 700});
  hit(cx - 2, 3, 14, 14, cerrarTienda);
  // pasar la página (pantalla vertical)
  if (una) {
    libre = true;
    const label = pagina ? '‹ Muebles' : 'Paredes y suelos ›', bw = Math.ceil(medir(label, 8) + 14), bx = pagina ? x0 + 6 : x0 + PAG - bw - 6, by = BH + 3;
    nine('boton', bx, by, bw, 15, 4); text(label, bx + bw / 2, by + 11, {size: 8, align: 'center', weight: 700});
    hit(bx, by, bw, 15, () => { pagina = 1 - pagina; sel = null; layout(); draw(); });
    libre = false;
  }
  if (sel) drawTip();
  if (brillo && performance.now() - brillo.t < 900) requestAnimationFrame(draw); else brillo = null;
}
function medir(t, size, weight = 700) { ctx.font = `${weight} ${Math.round(size * U)}px ${FONT}`; return ctx.measureText(t).width / U; }
function envolver(t, maxW, size = 7, weight = 600) {
  const out = []; let cur = '';
  for (const w of t.split(' ')) { const s = cur ? cur + ' ' + w : w; if (cur && medir(s, size, weight) > maxW) { out.push(cur); cur = w; } else cur = s; }
  if (cur) out.push(cur); return out;
}

// ---- papelito de lo elegido ----
function lineas(t) {
  const L = [], add = (txt, o = {}) => L.push({t: txt, ...o}), c = t.casa || {};
  add(t.name, {color: QC[t.q] || INK, size: 9, weight: 700});
  add(TIPO[t.sub] || 'Hogar', {right: c.fp ? `${c.fp[0]}×${c.fp[1]}` : ''});
  for (const u of [c.sentar && 'Te puedes sentar', c.luz && 'Se prende y se apaga', c.alfombra && 'Se camina encima']) if (u) add(u, {color: GOOD});
  if (COL[t.col]) add(COL[t.col], {color: TEAL});
  if (t.txt) for (const [i, l] of envolver('“' + t.txt + '”', 104, 8).entries()) add(l, {color: '#9a6a3a', gap: i ? 0 : 3});
  const n = tengo(t.id); if (n) add(`Ya tienes ${n}`, {color: INK2, size: 7, gap: 3});
  return L;
}
function drawTip() {
  const t = TEMPLATES[sel]; if (!t || !selRect) return;
  libre = true;
  const W = 118, L = lineas(t), falta = t.costo - monedas();
  let h = 8; for (const l of L) h += (l.gap || 0) + (l.size || 8) + 2;
  const label = comprando === sel ? 'Comprando…' : falta > 0 ? `Te faltan ${falta}` : `Comprar por ${t.costo}`, main = comprando !== sel && falta <= 0;
  const bw = Math.ceil(medir(label, 8) + (main ? 20 : 14));
  h += 6 + 18;
  // en la otra página (o encima, si se ve una sola), sin salirse de la pantalla
  const r = selRect; let x = una ? r.x + 10 : r.x < PAG ? r.x + 146 : r.x - W - 10, y = una ? r.y + FILA + 2 : r.y - 6;
  const minX = -OX / U + 2, maxX = (cv.width - OX) / U - W - 2, minY = -OY / U + 2, maxY = (cv.height - OY) / U - h - 2;
  if (una && y > maxY) y = r.y - h - 2;
  x = Math.max(minX, Math.min(maxX, x)); y = Math.max(minY, Math.min(maxY, y));
  ctx.fillStyle = 'rgba(40,20,24,.35)'; ctx.fillRect(X(x + 3), Y(y + 4), W * U, (h - 2) * U);
  ctx.filter = 'brightness(1.06)'; nine('papel', x, y, W, h, 6); ctx.filter = 'none';
  let ty = y + 8;
  for (const l of L) { ty += (l.gap || 0) + (l.size || 8); text(l.t, x + 7, ty, {size: l.size || 8, color: l.color || INK, weight: l.weight || 600}); if (l.right) text(l.right, x + W - 7, ty, {size: l.size || 8, color: INK2, align: 'right'}); ty += 2; }
  const bx = x + 7, by = ty + 6;
  nine(main ? 'boton_on' : 'boton', bx, by, bw, 15, 4);
  if (main) moneda(bx + 6, by + 5);
  text(label, bx + (main ? 13 : 7), by + 11, {size: 8, color: main ? '#fff6dc' : INK, weight: 700});
  hit(bx, by, bw, 15, () => (main ? comprar(sel) : falta > 0 && comprando !== sel ? D.toast('Te faltan monedas. Ganas en la plaza: el regalo del día, la carrera de gallinas…') : null));
  tipRect = {x, y, w: W, h}; libre = false;
}
function elegir(tpl, x, y) { if (sel === tpl) { sel = null; draw(); return; } sel = tpl; selRect = {x, y}; draw(); }
function comprar(tpl) {
  if (comprando) return;
  comprando = tpl; D.send({t: 'comprar', tpl}); draw();
  clearTimeout(comprar.t); comprar.t = setTimeout(() => { comprando = null; draw(); }, 4000);   // si no contesta, se puede volver a intentar
}

function onDown(e) {
  e.preventDefault(); e.stopPropagation();
  const r = cv.getBoundingClientRect(), k = cv.width / r.width, gx = ((e.clientX - r.left) * k - OX) / U, gy = ((e.clientY - r.top) * k - OY) / U;
  for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (gx >= h.x && gx < h.x + h.w && gy >= h.y && gy < h.y + h.h) { h.fn(); return; } }
  if (tipRect && gx >= tipRect.x && gx < tipRect.x + tipRect.w && gy >= tipRect.y && gy < tipRect.y + tipRect.h) return;
  if (sel) { sel = null; draw(); return; }
  const x0 = una ? pagina * PAG : 0, x1 = una ? x0 + PAG : BW;
  if (gx < x0 - 4 || gx >= x1 + 4 || gy < -10 || gy >= BH + 20) cerrarTienda();
}

// ---- lo que usa la casa ----
export function initTienda(deps) {
  D = deps; cv = document.getElementById('tiendaCv');
  cv.addEventListener('pointerdown', onDown);
  addEventListener('resize', () => { if (open) { layout(); draw(); } });
  // con el cuaderno abierto el teclado no mueve al personaje; Escape lo cierra
  addEventListener('keydown', (e) => { if (!open) return; e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (sel) { sel = null; draw(); } else cerrarTienda(); } }, true);
}
export async function abrirTienda() {
  if (open) return;
  try { await cargar(); } catch { D.toast('No cargó la tienda. Revisa tu conexión.'); return; }
  open = true; sel = null; comprando = null; pagina = 0; D.pausa?.();
  cv.hidden = false; document.body.classList.add('tienda-abierta'); layout(); draw();
  D.send({t: 'tienda'});
}
export function cerrarTienda() { open = false; sel = null; if (cv) cv.hidden = true; document.body.classList.remove('tienda-abierta'); }
export const tiendaAbierta = () => open;
// Para las pruebas en el navegador: de un punto del cuaderno a la pantalla (px CSS).
export const tiendaXY = (x, y) => { const k = cv.width / cv.getBoundingClientRect().width; return [(OX + x * U) / k, (OY + y * U) / k]; };
export function datosTienda(m) { hoy = {muebles: m.muebles || [], paredes: m.paredes || [], suelos: m.suelos || []}; if (open) draw(); }
export function redibujarTienda() { if (open) draw(); }
export function compraLista(it) {
  clearTimeout(comprar.t); comprando = null;
  const t = TEMPLATES[it?.tpl]; brillo = {tpl: it?.tpl, t: performance.now()};
  D.toast(`¡Compraste ${t?.name || 'algo nuevo'}${it?.serie ? ' nº ' + it.serie : ''}! ${D.S.mia ? 'Está en tu bandeja de Muebles.' : 'Te espera en tu casa.'}`);
  if (open) draw();
}
export function compraFallida() { clearTimeout(comprar.t); comprando = null; if (open) draw(); }
