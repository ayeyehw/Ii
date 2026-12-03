// Mi casa: un cuarto isométrico donde colocas, giras, mueves y guardas muebles.
// Prototipo: se guarda en este navegador. Las reglas viven en casa-core.mjs (las mismas que usará el servidor).
import {MUEBLES, createCasa, fpOf, canPlace, place, rotate, move, pickUp, drawOrder} from './casa-core.mjs';

const TW = 16, TH = 8, WALL = 56;                       // medio rombo: 32×16 px por casilla
const KEY = 'mi-jornada.casa.v1';
const cv = document.getElementById('cuarto'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);

const casa = createCasa({w: 8, h: 8, door: [0, 5]});
let inv = {sofa_gato: 1, sofa_musgo: 1};
let sel = null;                                          // uid elegido
let ghost = null;                                        // {tpl, dir, i, j, uid?} mientras colocas o mueves
let hover = null, scale = 3, ox = 0, oy = 0;
const pops = new Map();                                  // uid -> momento en que cayó (animación)

// ── Datos ──
const atlas = new Image(); atlas.src = './casa/muebles.png?v=1';
const meta = await (await fetch('./casa/muebles.json?v=1')).json();
await atlas.decode();
const pick = document.createElement('canvas'); pick.width = atlas.width; pick.height = atlas.height;
const pctx = pick.getContext('2d', {willReadFrequently: true}); pctx.drawImage(atlas, 0, 0);

const uid = () => Math.random().toString(16).slice(2, 10);
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s) return;
    inv = s.inv || inv;
    for (const m of s.items || []) place(casa, m);
  } catch {}
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({inv, items: [...casa.items.values()]})); } catch {}
}

// ── Geometría isométrica ──
const P = (i, j) => [ox + (i - j) * TW, oy + (i + j) * TH];     // esquina de arriba de la casilla (i, j)
function toTile(sx, sy) {
  const x = (sx - ox) / TW, y = (sy - oy) / TH;
  return [(y + x) / 2, (y - x) / 2];
}
function resize() {
  const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
  const needW = (casa.w + casa.h) * TW + 40, needH = (casa.w + casa.h) * TH + WALL + 100;
  scale = Math.max(1, Math.floor(Math.min(W / needW, H / needH) * dpr));
  cv.width = Math.ceil(W * dpr / scale); cv.height = Math.ceil(H * dpr / scale);
  ox = Math.round(cv.width / 2 + (casa.h - casa.w) * TW / 2);
  oy = Math.round((cv.height - (casa.w + casa.h) * TH - 70 / scale * dpr) / 2 + WALL / 2);
}

// ── Dibujo ──
const C = {suelo1: '#8f4d57', suelo2: '#7d4550', junta: '#52333f', paredI: '#d4b49a', paredD: '#bf9c86', zocalo: '#70404b', tope: '#3d2936', puerta: '#2a1c28', marco: '#8f4d57'};
function poly(pts, fill, stroke) {
  ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
const tile = (i, j) => [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
const up = (pts, h) => pts.map(([x, y]) => [x, y - h]);

function drawRoom() {
  const {w, h} = casa;
  // paredes: izquierda sobre el borde i = 0, derecha sobre el borde j = 0
  const L0 = P(0, h), L1 = P(0, 0), R1 = P(w, 0);
  poly([L0, L1, ...up([L1, L0], WALL)], C.paredI);
  poly([L1, R1, ...up([R1, L1], WALL)], C.paredD);
  poly([L0, L1, ...up([L1, L0], 10)], C.zocalo); poly([L1, R1, ...up([R1, L1], 10)], C.zocalo);
  poly([...up([L0, L1], WALL), ...up([L1, L0], WALL + 3)], C.tope); poly([...up([L1, R1], WALL), ...up([R1, L1], WALL + 3)], C.tope);
  // ventana en la pared derecha y puerta en la izquierda
  const win = (a, b, y0, y1) => [up([P(a, 0)], y1)[0], up([P(b, 0)], y1)[0], up([P(b, 0)], y0)[0], up([P(a, 0)], y0)[0]];
  poly(win(3, 5, 22, 46), C.marco); poly(win(3.15, 4.85, 25, 43), '#70c6bc'); poly(win(3.15, 3.6, 25, 43), '#aeefd1');
  const [d0, d1] = [P(0, casa.door[1]), P(0, casa.door[1] + 1)];
  poly([d0, d1, ...up([d1, d0], 36)], C.marco); poly([[d0[0] - 2, d0[1] + 1], [d1[0] + 2, d1[1] - 1], ...up([[d1[0] + 2, d1[1] - 1], [d0[0] - 2, d0[1] + 1]], 33)], C.puerta);
  // piso de tablas
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) poly(tile(i, j), (i + j) % 2 ? C.suelo1 : C.suelo2, C.junta);
}

function sprite(tpl, dir, i, j, alpha = 1, lift = 0) {
  const f = meta[tpl][dir], [ni, nj] = fpOf(tpl, dir), [cx, cy] = P(i + ni / 2, j + nj / 2);
  ctx.globalAlpha = alpha;
  ctx.drawImage(atlas, f.x, f.y, f.w, f.h, Math.round(cx - f.ax), Math.round(cy - f.ay - lift), f.w, f.h);
  ctx.globalAlpha = 1;
}
function footprint(m, color) {
  const [ni, nj] = fpOf(m.tpl, m.dir);
  ctx.globalAlpha = 0.55; poly([P(m.i, m.j), P(m.i + ni, m.j), P(m.i + ni, m.j + nj), P(m.i, m.j + nj)], color, '#fff8e6'); ctx.globalAlpha = 1;
}

function frame(t) {
  ctx.fillStyle = '#2a283a'; ctx.fillRect(0, 0, cv.width, cv.height);
  drawRoom();
  const sm = sel && casa.items.get(sel);
  if (sm && !ghost) footprint(sm, '#f7c548');
  if (ghost) footprint(ghost, canPlace(casa, ghost, ghost.uid) ? '#63ab3f' : '#e0464f');
  for (const m of drawOrder(casa)) {
    if (ghost && ghost.uid === m.uid) continue;
    const p = pops.get(m.uid), k = p ? Math.min(1, (t - p) / 220) : 1;
    if (k >= 1) pops.delete(m.uid);
    sprite(m.tpl, m.dir, m.i, m.j, 1, Math.round((1 - k) * (1 - k) * 10));
  }
  if (ghost) sprite(ghost.tpl, ghost.dir, ghost.i, ghost.j, 0.75, 2);
  requestAnimationFrame(frame);
}

// ── Elegir con el puntero ──
function hit(sx, sy) {
  for (const m of drawOrder(casa).reverse()) {
    const f = meta[m.tpl][m.dir], [ni, nj] = fpOf(m.tpl, m.dir), [cx, cy] = P(m.i + ni / 2, m.j + nj / 2);
    const x = Math.floor(sx - (Math.round(cx - f.ax))), y = Math.floor(sy - Math.round(cy - f.ay));
    if (x < 0 || y < 0 || x >= f.w || y >= f.h) continue;
    if (pctx.getImageData(f.x + x, f.y + y, 1, 1).data[3] > 0) return m.uid;
  }
  return null;
}
const local = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
function aim(sx, sy) {
  if (!ghost) return;
  const [ti, tj] = toTile(sx, sy), [ni, nj] = fpOf(ghost.tpl, ghost.dir);
  ghost.i = Math.floor(ti - (ni - 1) / 2); ghost.j = Math.floor(tj - (nj - 1) / 2);
}

cv.addEventListener('pointermove', (e) => { hover = local(e); aim(...hover); });
cv.addEventListener('pointerdown', (e) => {
  const [sx, sy] = local(e); aim(sx, sy);
  if (ghost) return drop();
  const u = hit(sx, sy);
  select(u);
});

// ── Acciones ──
function select(u) {
  sel = u; ghost = null;
  $('acciones').hidden = !sel;
  help();
}
function help(msg) {
  $('ayuda').textContent = msg || (ghost ? 'Toca el piso para dejarlo · R para girar' : sel ? MUEBLES[casa.items.get(sel).tpl].name + ': ' + MUEBLES[casa.items.get(sel).tpl].txt : 'Toca un mueble para moverlo o girarlo');
}
function startPlace(tpl) {
  if (!inv[tpl]) return;
  sel = null; $('acciones').hidden = true;
  ghost = {tpl, dir: 1, i: 0, j: 0, nuevo: true};
  if (hover) aim(...hover);
  help(); bandeja();
}
function startMove() {
  const m = sel && casa.items.get(sel);
  if (!m) return;
  ghost = {...m}; $('acciones').hidden = true; help();
}
function turn() {
  if (ghost) { ghost.dir = (ghost.dir + 1) & 3; if (hover) aim(...hover); return; }
  if (sel && rotate(casa, sel) === false) help('No cabe girado aquí');
  else if (sel) { pops.set(sel, performance.now() - 120); save(); }
}
function drop() {
  const g = ghost;
  if (!canPlace(casa, g, g.uid)) return help('Ahí no cabe');
  if (g.nuevo) {
    const id = uid(); place(casa, {...g, uid: id}); inv[g.tpl]--; pops.set(id, performance.now()); ghost = null; select(id);
  } else {
    const m = casa.items.get(g.uid); move(casa, g.uid, g.i, g.j); m.dir = g.dir; pops.set(g.uid, performance.now()); ghost = null; select(g.uid);
  }
  save(); bandeja();
}
function store() {
  const m = sel && pickUp(casa, sel);
  if (!m) return;
  inv[m.tpl] = (inv[m.tpl] || 0) + 1; select(null); save(); bandeja();
}
function cancel() { if (ghost) { ghost = null; help(); bandeja(); } else select(null); }

$('girarBtn').onclick = turn; $('moverBtn').onclick = startMove; $('guardarBtn').onclick = store; $('listoBtn').onclick = () => select(null);
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'r') turn(); else if (k === 'm') startMove(); else if (k === 'g' || k === 'delete' || k === 'backspace') store(); else if (k === 'escape') cancel();
});

// ── Bandeja de muebles guardados ──
function bandeja() {
  const el = $('cajon'); el.textContent = '';
  const tpls = Object.keys(MUEBLES).filter((t) => meta[t]);
  for (const t of tpls) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'carta' + (ghost?.nuevo && ghost.tpl === t ? ' activa' : '');
    b.title = MUEBLES[t].name; b.setAttribute('aria-label', MUEBLES[t].name + ', ' + (inv[t] || 0) + ' guardados');
    b.disabled = !inv[t];
    const f = meta[t][1], c = document.createElement('canvas'); c.width = f.w; c.height = f.h;
    c.getContext('2d').drawImage(atlas, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    const n = document.createElement('b'); n.textContent = '×' + (inv[t] || 0);
    b.append(c, n); b.onclick = () => (ghost?.nuevo && ghost.tpl === t ? cancel() : startPlace(t));
    el.append(b);
  }
}

load(); resize(); addEventListener('resize', resize); bandeja(); help();
requestAnimationFrame(frame);
window.__casa = {casa, inv, meta};
