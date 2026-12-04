// La casa: un cuarto isométrico conectado a la plaza. Caminas, te sientas y conversas con las visitas;
// en tu casa colocas, giras, mueves y guardas muebles, y cambias la pared y el suelo.
// El servidor decide todo (plaza-core.mjs); en ?demo la misma lógica corre aquí con compañeros simulados.
import {MUEBLES, createCasa, fpOf, cellsOf, canPlace, drawOrder, findPath, isFree, at, seatFacing, esAlfombra} from './casa-core.mjs';
import {TEMPLATES} from './plaza-catalog.mjs';
import {pintarCuarto, muestra} from './casa-estilos.js?v=1';
import {conectar} from './casa-red.js?v=1';
import {initTienda, abrirTienda, tiendaAbierta, tiendaXY, datosTienda, redibujarTienda, compraLista, compraFallida} from './casa-tienda.js?v=1';
import {loadArt, drawChar, drawIcon, iconSize, iconCanvas, pixelBox, pixelText, FONT} from './plaza-gfx.js?v=10';

const TW = 8, TH = 4, WALL = 36, U = 16;                 // casillas de 16×8 px (la escala de la plaza); 16 unidades por casilla
const SPEED = 3.2, R = 0.22, SEND_EVERY = 110, SAY_GAP = 1500;
const q = new URLSearchParams(location.search), DEMO = q.has('demo');
const $ = (id) => document.getElementById(id);
const cv = $('cuarto'), ctx = cv.getContext('2d');
const low = document.createElement('canvas'), lx = low.getContext('2d');      // el mundo en píxeles de arte
const fondo = document.createElement('canvas'), fx = fondo.getContext('2d', {willReadFrequently: true});
const toque = matchMedia('(pointer: coarse)');
const lookLocal = (() => { let n = parseInt(q.get('pj'), 10); if (!Number.isFinite(n)) try { n = parseInt(localStorage.getItem('pz-look'), 10); } catch {} return Number.isFinite(n) && n >= 0 ? n : 22; })();

// ── Estado ──
const S = {me: null, mia: false, info: null, grid: createCasa({w: 10, h: 10, door: [0, 6]}), muebles: new Map(), players: new Map(), bag: [], coins: 0};
const yo = {path: [], sitAfter: null, sitWait: 0, moving: false, flip: false, sentX: null, sentY: null, lastSend: 0, lastSay: -Infinity};
let sel = null, ghost = null, hover = null, joy = null, scale = 3, ox = 0, oy = 0, dpr = 1, last = 0, net = null;
let elegirAlLlegar = null, esperaCorazon = 0, cajonVisto = false, quien = null, casasTimer = 0;
const keys = new Set(), pops = new Map();
const me = () => S.players.get(S.me);
const cellOf = (p) => [Math.floor(p.x / U), Math.floor(p.y / U)];
const nombre = (tpl) => TEMPLATES[tpl]?.name || tpl;
const conSerie = (uid) => { const x = S.muebles.get(uid); return x ? nombre(x.tpl) + (x.serie ? ' nº ' + x.serie : '') : ''; };

// ── Arte ──
const atlas = new Image(); atlas.src = './casa/muebles.png?v=3';
const [meta] = await Promise.all([fetch('./casa/muebles.json?v=3').then((r) => r.json()), atlas.decode(), loadArt([])]);
const pick = document.createElement('canvas'); pick.width = atlas.width; pick.height = atlas.height;
const pctx = pick.getContext('2d', {willReadFrequently: true}); pctx.drawImage(atlas, 0, 0);
const frameOf = (tpl, dir, on) => (on && meta.prendida[tpl]?.[dir]) || meta.vistas[tpl][dir];

// ── Geometría ──
const P = (i, j) => [ox + (i - j) * TW, oy + (i + j) * TH];
const toTile = (sx, sy) => { const x = (sx - ox) / TW, y = (sy - oy) / TH; return [(y + x) / 2, (y - x) / 2]; };
function resize() {
  dpr = window.devicePixelRatio || 1;
  const W = innerWidth, H = innerHeight, {w, h} = S.grid;
  // En pantallas bajas y anchas la bandeja va a un costado (CSS): ahí no le quita alto al cuarto, sino ancho.
  const cajon = $('cajon'), lado = !cajon.hidden && getComputedStyle(cajon).position === 'fixed';
  const top = $('top').getBoundingClientRect().bottom + 4;
  const bottom = H - (cajon.hidden || lado ? $('barra') : cajon).getBoundingClientRect().top + 4;
  const ancho = W - (lado ? 2 * (cajon.getBoundingClientRect().right + 8) : 0);
  const needW = (w + h) * TW + 8, needH = (w + h) * TH + WALL + 6, alto = Math.max(120, H - top - bottom);
  scale = Math.max(1, Math.floor(Math.min(Math.max(160, ancho) * dpr / needW, alto * dpr / needH)));
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  low.width = fondo.width = Math.ceil(cv.width / scale); low.height = fondo.height = Math.ceil(cv.height / scale);
  ox = Math.round(low.width / 2 + (h - w) * TW / 2);
  oy = Math.round(top * dpr / scale + (alto * dpr / scale - (w + h) * TH - WALL) / 2 + WALL);
  pintarFondo();
}
const estiloDe = (tpl, k) => TEMPLATES[tpl]?.casa?.[k] || null;
function pintarFondo() {
  fx.clearRect(0, 0, fondo.width, fondo.height);
  const {w, h, door} = S.grid;
  pintarCuarto(fx, {w, h, door, ox, oy, TW, TH, WALL}, {pared: estiloDe(S.info?.pared, 'pared'), piso: estiloDe(S.info?.piso, 'piso')});
}

// ── Red ──
function ponerLocal(x) { S.muebles.set(x.uid, x); S.grid.items.set(x.uid, {uid: x.uid, tpl: x.tpl, i: x.i, j: x.j, dir: x.dir}); }
function onMsg(m) {
  const t = performance.now();
  switch (m.t) {
    case 'hello': {
      if (!m.casa) return;                                   // un hello de la plaza no es para esta página
      const c = m.casa;
      Object.assign(S, {me: m.you, mia: !!m.mia, info: c, grid: createCasa({w: c.w, h: c.h, door: c.door}), muebles: new Map(), players: new Map()});
      for (const x of c.muebles) ponerLocal(x);
      for (const p of m.players) addPlayer(p);
      Object.assign(yo, {path: [], sitAfter: null, sitWait: 0, sentX: me()?.x, sentY: me()?.y});
      ghost = null; elegirAlLlegar = null; pops.clear();
      const titulo = S.mia ? 'Mi casa' : 'Casa de ' + c.nombre;
      $('titulo').textContent = titulo; document.title = titulo + ' · Mi Jornada';
      estado('');
      $('mueblesBtn').hidden = !S.mia;
      if (!S.mia) $('cajon').hidden = true;
      else if (!cajonVisto && innerHeight >= 560) $('cajon').hidden = false;
      cajonVisto ||= S.mia;
      select(null); corazones(); botonAbierta(); bandeja(); resize();
      if (!$('casasPanel').hidden) send({t: 'casas'});
      break;
    }
    case 'me': S.coins = m.coins; S.bag = m.bag || []; bandeja(); redibujarTienda(); break;
    case 'join': addPlayer(m.p); break;
    case 'leave': S.players.delete(m.id); if (quien === m.id) select(null); break;
    case 'move': {
      const p = S.players.get(m.id); if (!p) return;
      if (m.id === S.me) { if (p.sit) { Object.assign(p, {sit: false, seat: null, x: m.x, y: m.y}); fixMe(); } return; }   // te levantaron: movieron tu asiento
      Object.assign(p, {tx: m.x, ty: m.y, sit: false, seat: null});
      if (Math.hypot(p.x - m.x, p.y - m.y) > 64) { p.x = m.x; p.y = m.y; }
      break;
    }
    case 'sit': {
      const p = S.players.get(m.id); if (!p) return;
      Object.assign(p, {x: m.x, y: m.y, tx: m.x, ty: m.y, sit: true, seat: at(S.grid, Math.floor(m.x / U), Math.floor(m.y / U))?.uid || null});
      if (m.id === S.me) Object.assign(yo, {path: [], sitAfter: null, sitWait: 0, sentX: m.x, sentY: m.y});
      break;
    }
    case 'say': { const p = S.players.get(m.id); if (p) Object.assign(p, {say: m.text, sayAt: t, sayUntil: t + 4500 + m.text.length * 70}); break; }
    case 'emote': { const p = S.players.get(m.id); if (p && m.e !== 'sentarse' && iconSize(m.e)) Object.assign(p, {emote: m.e, emoteAt: t, emoteUntil: t + 2400}); break; }
    case 'look': { const p = S.players.get(m.id); if (p) p.look = m.look; break; }
    case 'mueble': {
      const x = m.m; ponerLocal(x); pops.set(x.uid, t);
      for (const p of S.players.values()) if (p.sit) p.seat = at(S.grid, ...cellOf(p))?.uid || null;
      fixMe();
      if (x.uid === elegirAlLlegar) { elegirAlLlegar = null; select(x.uid); } else if (sel === x.uid) select(x.uid);
      break;
    }
    case 'quitar':
      S.muebles.delete(m.uid); S.grid.items.delete(m.uid);
      if (ghost?.uid === m.uid) ghost = null;
      if (sel === m.uid) select(null);
      break;
    case 'cuarto': Object.assign(S.info, {pared: m.pared, piso: m.piso}); pintarFondo(); bandeja(); break;
    case 'luz': { const x = S.muebles.get(m.uid); if (x) x.on = m.on; if (sel === m.uid) select(sel); break; }
    case 'corazones':
      S.info.corazones = m.n; corazones();
      if (m.de === S.me) { clearTimeout(esperaCorazon); toast('Le diste un corazón a esta casa.'); }
      else if (S.mia) toast((S.players.get(m.de)?.name || 'Alguien') + ' le dio un corazón a tu casa.');
      break;
    case 'abierta': S.info.abierta = m.abierta; botonAbierta(); break;
    case 'aviso': toast(m.txt); compraFallida(); break;
    case 'full': toast('Tu mochila está llena: haz espacio primero.'); compraFallida(); break;
    case 'tienda': datosTienda(m); break;
    case 'comprado': compraLista(m.it); break;
    case 'casas': listaCasas(m.list || []); break;
    case 'bonus': toast(`Regalo del día: +${m.coins} monedas`); break;
  }
}
function addPlayer(p) {
  const old = S.players.get(p.id);
  S.players.set(p.id, {say: '', sayAt: 0, sayUntil: 0, ...old, ...p, tx: p.x, ty: p.y, flip: old?.flip || false, moving: false,
    seat: p.sit ? at(S.grid, Math.floor(p.x / U), Math.floor(p.y / U))?.uid || null : null, emote: null, emoteAt: 0, emoteUntil: 0});
}
const send = (m) => net?.send(m);
function estado(txt, enlace) {
  const el = $('estado'); el.textContent = txt; el.hidden = !txt;
  if (enlace) el.append(' ', Object.assign(document.createElement('a'), {href: enlace.href, textContent: enlace.txt, className: 'btn ok'}));
}

// ── Caminar ──
const walkable = (fi, fj) => [[-R, -R], [R, -R], [-R, R], [R, R]].every(([a, b]) => isFree(S.grid, Math.floor(fi + a), Math.floor(fj + b)));
function input() {
  if (document.activeElement === $('chat')) return [0, 0];
  let x = 0, y = 0;
  if (keys.has('arrowleft') || keys.has('a')) x--; if (keys.has('arrowright') || keys.has('d')) x++;
  if (keys.has('arrowup') || keys.has('w')) y--; if (keys.has('arrowdown') || keys.has('s')) y++;
  if (joy?.on) { const dx = joy.x - joy.x0, dy = joy.y - joy.y0, d = Math.hypot(dx, dy); if (d > 2) { x = dx / d; y = dy / d; } }
  return [x, y];
}
function step(t, dt) {
  const p = me(); yo.moving = false; if (!p) return;
  if (yo.sitWait && t > yo.sitWait) { yo.sitWait = 0; fixMe(); }    // el servidor no aceptó el asiento: te haces a un lado
  const [sx, sy] = input();
  let fi = p.x / U, fj = p.y / U;
  if (sx || sy) {
    if (p.sit) { levantarme(); return; }
    // pantalla → casillas, medido en pantalla para que todas las direcciones vayan igual de rápido
    const n = Math.hypot(sx, sy), ux = sx / n, uy = sy / n, v = SPEED * TW * 1.3 * dt;
    const di = (ux / TW + uy / TH) / 2, dj = (uy / TH - ux / TW) / 2;
    yo.path = []; yo.sitAfter = null; yo.sitWait = 0;
    if (walkable(fi + di * v, fj)) fi += di * v;
    if (walkable(fi, fj + dj * v)) fj += dj * v;
    if (Math.abs(sx) > 0.05) yo.flip = sx < 0;
    yo.moving = true;
  } else if (yo.path.length) {
    const [ti, tj] = yo.path[0], gx = ti + 0.5, gy = tj + 0.5, dx = gx - fi, dy = gy - fj, d = Math.hypot(dx, dy);
    if (Math.abs(dx - dy) > 0.01) yo.flip = dx - dy < 0;
    if (d <= SPEED * dt) { fi = gx; fj = gy; yo.path.shift(); } else { fi += dx / d * SPEED * dt; fj += dy / d * SPEED * dt; }
    yo.moving = true;
    if (!yo.path.length && yo.sitAfter) { p.x = fi * U; p.y = fj * U; pedirAsiento(t); }
  }
  p.x = fi * U; p.y = fj * U;
  flushMove(t, false);
}
function flushMove(t, force) {
  const p = me(); if (!p || p.sit) return;
  const x = Math.round(p.x), y = Math.round(p.y);
  if (x === yo.sentX && y === yo.sentY) return;
  if (!force && t - yo.lastSend < SEND_EVERY) return;
  if (!isFree(S.grid, Math.floor(x / U), Math.floor(y / U))) return;   // el servidor no acepta pararse sobre un mueble
  yo.lastSend = t; yo.sentX = x; yo.sentY = y; send({t: 'move', x, y});
}
function pedirAsiento(t) { flushMove(t, true); send({t: 'sentar', ...yo.sitAfter}); yo.sitAfter = null; yo.sitWait = t + 1500; }
function walkTo(i, j, opts = {}) {
  const p = me(); if (!p) return false;
  if (p.sit) levantarme();
  const path = findPath(S.grid, cellOf(p), [i, j], opts);
  if (!path) return false;
  yo.sitAfter = null; yo.sitWait = 0; yo.path = path.slice(1);
  return true;
}
function goSit(uid) {
  const m = S.grid.items.get(uid), p = me(); if (!m || !p) return;
  const ocupado = new Set([...S.players.values()].filter((x) => x.sit && x.id !== S.me).map((x) => cellOf(x).join(',')));
  const [ci, cj] = cellOf(p);
  const cells = cellsOf(m).filter((c) => !ocupado.has(c.join(','))).sort((a, b) => Math.hypot(a[0] - ci, a[1] - cj) - Math.hypot(b[0] - ci, b[1] - cj));
  if (!cells.length) return toast('Ese asiento está ocupado.');
  for (const [a, b] of cells) {
    if (!walkTo(a, b, {seat: true})) continue;
    yo.sitAfter = {uid, i: a, j: b};
    if (!yo.path.length) pedirAsiento(performance.now());
    return;
  }
  toast('No llegas a ese asiento.');
}
// Pararse: a la primera casilla libre de al lado, y avisar al servidor.
function levantarme() {
  const p = me(); if (!p) return;
  p.sit = false; p.seat = null;
  const [ci, cj] = cellOf(p);
  for (const [a, b] of [[ci + 1, cj], [ci, cj + 1], [ci - 1, cj], [ci, cj - 1]]) if (isFree(S.grid, a, b)) { p.x = a * U + U / 2; p.y = b * U + U / 2; break; }
  fixMe(); flushMove(performance.now(), true);
}
// Si quedaste encima de un mueble (lo movieron, o el asiento no se pudo), vas a la casilla libre más cercana.
function fixMe() {
  const p = me(); if (!p || p.sit) return;
  const [ci, cj] = cellOf(p);
  if (isFree(S.grid, ci, cj)) return;
  const seen = new Set([ci + ',' + cj]), cola = [[ci, cj]];
  while (cola.length) {
    const [a, b] = cola.shift();
    if (isFree(S.grid, a, b)) { p.x = a * U + U / 2; p.y = b * U + U / 2; yo.path = []; flushMove(performance.now(), true); return; }
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (x >= 0 && y >= 0 && x < S.grid.w && y < S.grid.h && !seen.has(x + ',' + y)) { seen.add(x + ',' + y); cola.push([x, y]); }
  }
}
// Los demás se deslizan hacia la última posición que mandó el servidor (más rápido si van atrasados).
function moverOtros(dt) {
  for (const p of S.players.values()) {
    if (p.id === S.me) continue;
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), v = Math.max(SPEED * U * 1.15, d * 5) * dt;
    p.moving = d > 0.5;
    if (!p.moving) continue;
    if (Math.abs(dx - dy) > 0.5) p.flip = dx - dy < 0;
    if (d <= v) { p.x = p.tx; p.y = p.ty; } else { p.x += dx / d * v; p.y += dy / d * v; }
  }
}

// ── Dibujo ──
function sprite(tpl, dir, i, j, on, alpha = 1, lift = 0) {
  const f = frameOf(tpl, dir, on), [ni, nj] = fpOf(tpl, dir), [cx, cy] = P(i + ni / 2, j + nj / 2);
  lx.globalAlpha = alpha; lx.drawImage(atlas, f.x, f.y, f.w, f.h, Math.round(cx - f.ax), Math.round(cy - f.ay - lift), f.w, f.h); lx.globalAlpha = 1;
}
// Huella de un mueble en el piso, píxel por píxel (sin bordes borrosos): relleno suave y orilla marcada.
const HUELLA = {sel: ['rgba(247,197,72,.22)', '#f7c548'], ok: ['rgba(99,171,63,.45)', '#c8f3a0'], no: ['rgba(224,70,79,.45)', '#ffb3b3']};
function footprint(m, [relleno, orilla], [ni, nj] = fpOf(m.tpl, m.dir)) {
  const [lx0] = P(m.i, m.j + nj), [rx0] = P(m.i + ni, m.j), [, ty] = P(m.i, m.j), [, by] = P(m.i + ni, m.j + nj);
  for (let y = Math.floor(ty); y < Math.ceil(by); y++) for (let x = Math.floor(lx0); x < Math.ceil(rx0); x++) {
    const [i, j] = toTile(x + 0.5, y + 0.5), a = i - m.i, b = j - m.j;
    if (a < 0 || b < 0 || a >= ni || b >= nj) continue;
    lx.fillStyle = a < 0.13 || b < 0.13 || a > ni - 0.13 || b > nj - 0.13 ? orilla : relleno; lx.fillRect(x, y, 1, 1);
  }
}
// Flechita que rebota sobre el mueble elegido (la huella de uno chico queda tapada por el propio mueble).
const FLECHA = ['kkkkkkk', 'kyyyyyk', '.kyyyk.', '..kyk..', '...k...'];
function flechita(m, t) {
  const f = frameOf(m.tpl, m.dir, S.muebles.get(m.uid)?.on), [ni, nj] = fpOf(m.tpl, m.dir), [cx, cy] = P(m.i + ni / 2, m.j + nj / 2);
  const x0 = Math.round(cx) - 3, y0 = Math.round(cy - f.ay) - 8 - Math.round(Math.abs(Math.sin(t / 220)) * 2);
  FLECHA.forEach((fila, y) => [...fila].forEach((c, x) => { if (c !== '.') { lx.fillStyle = c === 'k' ? '#2a1c28' : '#f7c548'; lx.fillRect(x0 + x, y0 + y, 1, 1); } }));
}
function drawPlayer(p, t) {
  const [x, y] = P(p.x / U, p.y / U), seat = p.sit && S.grid.items.get(p.seat), mio = p.id === S.me;
  let row = 0, col = Math.floor(t / 125) % 8, lift = 0, flip = mio ? yo.flip : p.flip;
  if (seat) { row = 4; col = Math.floor(t / 700) % 2; lift = 5; const [di, dj] = seatFacing(seat.dir); flip = di - dj < 0; }
  else if (mio ? yo.moving : p.moving) { row = 1; col = Math.floor(t / 100) % 4; }
  if (!seat) { lx.fillStyle = 'rgba(29,34,53,.35)'; lx.beginPath(); lx.ellipse(Math.round(x), Math.round(y), 5, 2, 0, 0, 7); lx.fill(); }
  drawChar(lx, p.look?.c ?? (mio ? lookLocal : 22), row, col, x, y + 1 - lift, flip);
  p.cabeza = [x, y - lift - 23];                                   // arriba del cuadro del personaje (orejas y antenas incluidas)
}
// Orden de dibujo: cajas isométricas. A va antes que B si queda detrás (A.i1 ≤ B.i0 o A.j1 ≤ B.j0);
// si pasan las dos cosas no se tapan. Quien está sentado va pegado a su asiento.
function ordenar() {
  const L = [];
  for (const m of S.grid.items.values()) {
    if (esAlfombra(m.tpl) || ghost?.uid === m.uid) continue;
    const [ni, nj] = fpOf(m.tpl, m.dir); L.push({m, i0: m.i, i1: m.i + ni, j0: m.j, j1: m.j + nj});
  }
  for (const p of S.players.values()) {
    if (p.sit && S.grid.items.has(p.seat)) continue;
    const fi = p.x / U, fj = p.y / U; L.push({p, i0: fi - 0.25, i1: fi + 0.25, j0: fj - 0.25, j1: fj + 0.25});
  }
  const n = L.length, sale = L.map(() => []), entra = new Array(n).fill(0), e = 1e-6;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    const A = L[a], B = L[b], ab = A.i1 <= B.i0 + e || A.j1 <= B.j0 + e, ba = B.i1 <= A.i0 + e || B.j1 <= A.j0 + e;
    if (ab && !ba) { sale[a].push(b); entra[b]++; } else if (ba && !ab) { sale[b].push(a); entra[a]++; }
  }
  const key = (x) => x.i0 + x.i1 + x.j0 + x.j1, hecho = new Array(n).fill(false), out = [];
  for (let k = 0; k < n; k++) {
    let best = -1;
    for (let a = 0; a < n; a++) if (!hecho[a] && entra[a] === 0 && (best < 0 || key(L[a]) < key(L[best]))) best = a;
    if (best < 0) for (let a = 0; a < n; a++) if (!hecho[a] && (best < 0 || key(L[a]) < key(L[best]))) best = a;   // ciclo raro: se rompe por profundidad
    hecho[best] = true; out.push(L[best]); for (const b of sale[best]) entra[b]--;
  }
  return out;
}
function glow(m, t) {
  const f = frameOf(m.tpl, m.dir, true), [ni, nj] = fpOf(m.tpl, m.dir), [cx, cy] = P(m.i + ni / 2, m.j + nj / 2), y = cy - f.ay + 5;
  const r = 30 + Math.sin(t / 400 + m.i) * 1.5, g = lx.createRadialGradient(cx, y, 2, cx, y, r);
  g.addColorStop(0, 'rgba(255,214,120,.38)'); g.addColorStop(1, 'rgba(255,214,120,0)');
  lx.globalCompositeOperation = 'lighter'; lx.fillStyle = g; lx.fillRect(cx - r, y - r, r * 2, r * 2); lx.globalCompositeOperation = 'source-over';
}
function emoteBubble(p, t) {
  const age = t - p.emoteAt, [w, h] = iconSize(p.emote), [x, y] = p.cabeza, bw = w + 4, bh = h + 4;
  const bx = Math.round(x - bw / 2), by = Math.round(y - bh - 3 - (age < 160 ? (1 - age / 160) * 3 : 0));
  pixelBox(lx, bx, by, bw, bh, 1);
  lx.fillStyle = '#2a1c28'; lx.fillRect(Math.round(x) - 1, by + bh - 1, 3, 2); lx.fillStyle = '#fff8e6'; lx.fillRect(Math.round(x), by + bh - 1, 1, 1);
  drawIcon(lx, p.emote, bx + 2, by + 2 + (p.emote === 'baile' ? Math.round(Math.sin(age / 120)) : 0), 1);
}
// Globos de texto: en píxeles de pantalla para que se lean nítidos; con el nombre de quien habla.
let globos = [];
function speech(p, t) {
  const [wx, wy] = p.cabeza, x = wx * scale, bottom = (wy - (p.emote && t < p.emoteUntil ? 16 : 0)) * scale;
  const fs = Math.round(Math.max(12 * dpr, scale * 6)), shown = Math.floor((t - p.sayAt) / 28);
  ctx.font = `600 ${fs}px ${FONT}`;
  const quien = p.id === S.me ? '' : p.name + ': ', texto = quien + p.say, maxW = Math.min(cv.width * 0.42, scale * 110), lines = []; let line = '';
  for (const w of texto.split(' ')) { const tt = line ? line + ' ' + w : w; if (ctx.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }
  if (line) lines.push(line);
  // el globo tiene su tamaño final; el texto aparece letra por letra
  let left = shown + quien.length; const visible = lines.map((l) => { const s = l.slice(0, Math.max(0, left)); left -= l.length + 1; return s; });
  const s = Math.max(2, Math.round(scale / 2)), pad = Math.round(fs * 0.45), lh = Math.round(fs * 1.05);
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + pad * 2, h = lines.length * lh + pad * 1.4;
  const bx = Math.max(4, Math.min(cv.width - w - 4, x - w / 2)), gap = s * 2;
  let by = bottom - h - s * 4;
  for (let moved = true, n = 0; moved && n < 8; n++) { moved = false; for (const r of globos) if (bx < r.x + r.w + gap && bx + w + gap > r.x && by < r.y + r.h + gap && by + h + gap > r.y) { by = r.y - h - gap; moved = true; } }
  globos.push({x: bx, y: by, w, h});
  pixelBox(ctx, bx, by, w, h, s);
  ctx.fillStyle = '#2a1c28'; ctx.fillRect(Math.round(x - 2 * s), Math.round(by + h - s), 4 * s, 2 * s); ctx.fillStyle = '#fff8e6'; ctx.fillRect(Math.round(x - s), Math.round(by + h - s), 2 * s, s);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  visible.forEach((l, i) => {
    const y = Math.round(by + pad * 0.5 + (i + 1) * lh - fs * 0.15);
    if (i === 0 && quien) { const nm = l.slice(0, quien.length); ctx.fillStyle = '#307068'; ctx.fillText(nm, Math.round(bx + pad), y); ctx.fillStyle = '#2a1c28'; ctx.fillText(l.slice(quien.length), Math.round(bx + pad + ctx.measureText(nm).width), y); }
    else { ctx.fillStyle = '#2a1c28'; ctx.fillText(l, Math.round(bx + pad), y); }
  });
}
// Nombres: si dos quedan encimados, uno sube; si un globo lo tapa, ese nombre espera a que termine el globo.
let etiquetas = [];
function etiqueta(p) {
  const [wx, wy] = p.cabeza, fs = Math.round(Math.max(10 * dpr, scale * 4)), o = Math.max(1, Math.round(dpr));
  ctx.font = `600 ${fs}px ${FONT}`;
  const w = ctx.measureText(p.name).width + 4 * o, h = Math.round(fs * 1.05), x = wx * scale;
  let y = Math.round(wy * scale - scale);
  for (let moved = true, n = 0; moved && n < 6; n++) { moved = false; for (const r of etiquetas) if (Math.abs(r.x - x) < (r.w + w) / 2 && Math.abs(r.y - y) < h) { y = r.y - h; moved = true; } }
  if (globos.some((r) => x + w / 2 > r.x && x - w / 2 < r.x + r.w && y > r.y && y - h < r.y + r.h)) return;
  etiquetas.push({x, y, w});
  pixelText(ctx, p.name, x, y, fs, {fill: '#fff8e6', stroke: '#2a1c28', px: o});
}

function frame(t) {
  const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
  step(t, dt); moverOtros(dt);
  lx.fillStyle = '#2a283a'; lx.fillRect(0, 0, low.width, low.height);
  lx.drawImage(fondo, 0, 0);
  if (S.info) {
    for (const m of drawOrder(S.grid)) if (esAlfombra(m.tpl) && ghost?.uid !== m.uid) sprite(m.tpl, m.dir, m.i, m.j, false);
    const sm = sel && S.grid.items.get(sel);
    if (sm && !ghost) footprint(sm, HUELLA.sel);
    if (ghost) footprint(ghost, canPlace(S.grid, ghost, ghost.uid, tapados()) ? HUELLA.ok : HUELLA.no);
    const elegida = quien && S.players.get(quien);
    if (elegida) footprint({i: Math.floor(elegida.x / U), j: Math.floor(elegida.y / U)}, HUELLA.sel, [1, 1]);
    const sentados = [...S.players.values()].filter((p) => p.sit && S.grid.items.has(p.seat)).sort((a, b) => a.x + a.y - b.x - b.y);
    for (const d of ordenar()) {
      if (d.p) { drawPlayer(d.p, t); continue; }
      const m = d.m, k = pops.has(m.uid) ? Math.min(1, (t - pops.get(m.uid)) / 220) : 1, aqui = sentados.filter((p) => p.seat === m.uid), atras = (m.dir & 3) >= 2;
      if (k >= 1) pops.delete(m.uid);
      if (atras) for (const p of aqui) drawPlayer(p, t);              // de espaldas: el respaldo lo tapa
      sprite(m.tpl, m.dir, m.i, m.j, S.muebles.get(m.uid)?.on, 1, Math.round((1 - k) * (1 - k) * 6));
      if (!atras) for (const p of aqui) drawPlayer(p, t);
    }
    for (const m of S.grid.items.values()) if (MUEBLES[m.tpl]?.luz && S.muebles.get(m.uid)?.on) glow(m, t);
    if (ghost) sprite(ghost.tpl, ghost.dir, ghost.i, ghost.j, false, 0.75, 1);
    else if (sm) flechita(sm, t);
    for (const p of S.players.values()) if (p.emote && t < p.emoteUntil && p.cabeza) emoteBubble(p, t);
  }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, low.width * scale, low.height * scale);
  globos = []; etiquetas = [];
  const gente = [...S.players.values()].filter((p) => p.cabeza).sort((a, b) => b.cabeza[1] - a.cabeza[1]);   // los de adelante primero
  for (const p of gente) if (p.say && t < p.sayUntil) speech(p, t);
  for (const p of gente) if (!(p.say && t < p.sayUntil) && p.id !== S.me && !(p.emote && t < p.emoteUntil)) etiqueta(p);
  if (joy?.on) drawJoy();
  requestAnimationFrame(frame);
}
function drawJoy() {
  const r = cv.getBoundingClientRect(), k = cv.width / r.width;
  const x0 = (joy.x0 - r.left) * k, y0 = (joy.y0 - r.top) * k, d = Math.hypot(joy.x - joy.x0, joy.y - joy.y0), m = Math.min(d, 40) / (d || 1);
  const x = x0 + (joy.x - joy.x0) * m * k, y = y0 + (joy.y - joy.y0) * m * k;
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 2 * dpr;
  ctx.beginPath(); ctx.arc(x0, y0, 40 * k, 0, 7); ctx.stroke();
  ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.arc(x, y, 14 * k, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
}

// ── Puntero ──
const tapados = () => [...S.players.values()].filter((p) => !p.sit).map(cellOf);   // donde hay gente parada no se pone nada
function hit(sx, sy) {
  const orden = [...drawOrder(S.grid).filter((m) => esAlfombra(m.tpl)), ...ordenar().filter((d) => d.m).map((d) => d.m)].reverse();
  for (const m of orden) {
    const f = frameOf(m.tpl, m.dir, S.muebles.get(m.uid)?.on), [ni, nj] = fpOf(m.tpl, m.dir), [cx, cy] = P(m.i + ni / 2, m.j + nj / 2);
    const x = Math.floor(sx - Math.round(cx - f.ax)), y = Math.floor(sy - Math.round(cy - f.ay));
    if (x < 0 || y < 0 || x >= f.w || y >= f.h) continue;
    if (pctx.getImageData(f.x + x, f.y + y, 1, 1).data[3] > 0) return m.uid;
  }
  return null;
}
// Tocar a alguien: en tu casa puedes pedirle que salga. Gana quien está más adelante.
function tocaPersona(sx, sy) {
  let best = null;
  for (const p of S.players.values()) {
    if (p.id === S.me) continue;
    const [x, y] = P(p.x / U, p.y / U), lift = p.sit ? 5 : 0;
    if (Math.abs(sx - x) <= 7 && sy >= y - lift - 22 && sy <= y - lift + 2 && (!best || p.x + p.y > best.x + best.y)) best = p;
  }
  return best?.id || null;
}
const local = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width / scale; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
function aim(sx, sy) {
  if (!ghost) return;
  const [ti, tj] = toTile(sx, sy), [ni, nj] = fpOf(ghost.tpl, ghost.dir);
  ghost.i = Math.floor(ti - (ni - 1) / 2); ghost.j = Math.floor(tj - (nj - 1) / 2);
}
// Toque corto: usar el mueble o caminar hasta ahí. Arrastrar: palanca para caminar. Con un mueble en la mano: soltarlo.
cv.addEventListener('pointerdown', (e) => {
  if (e.button > 0) return;
  if (document.activeElement === $('chat')) $('chat').blur();
  $('gestos').hidden = true;
  const [sx, sy] = local(e); hover = [sx, sy]; aim(sx, sy);
  joy = {x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, sx, sy, id: e.pointerId, u: ghost || !S.info ? null : hit(sx, sy), pj: ghost || !S.info || !S.mia ? null : tocaPersona(sx, sy)};
  try { cv.setPointerCapture(e.pointerId); } catch {}
});
cv.addEventListener('pointermove', (e) => {
  hover = local(e); aim(...hover);
  if (!joy || e.pointerId !== joy.id) return;
  joy.x = e.clientX; joy.y = e.clientY;
  if (!ghost && !joy.on && Math.hypot(joy.x - joy.x0, joy.y - joy.y0) > 12) { joy.on = true; if (sel) select(null); }
});
cv.addEventListener('pointerup', (e) => {
  if (!joy || e.pointerId !== joy.id) return;
  const j = joy; joy = null;
  if (ghost) return drop();
  if (j.on || !S.info) return;
  if (j.pj) return elegirPersona(j.pj);
  if (j.u) return tocar(j.u);
  select(null);
  const [ti, tj] = toTile(j.sx, j.sy).map(Math.floor);
  if (isFree(S.grid, ti, tj) && !walkTo(ti, tj)) toast('No hay camino hasta ahí.');
});
cv.addEventListener('pointercancel', (e) => { if (joy && e.pointerId === joy.id) joy = null; });

// ── Acciones ──
// Tocar un mueble: en tu casa lo eliges (y ves qué puedes hacer); de visita te sientas, prendes la lámpara o lo miras.
function tocar(uid) {
  const m = S.grid.items.get(uid); if (!m) return;
  const M = MUEBLES[m.tpl];
  if (S.mia) return select(uid);
  if (M.sentar) return goSit(uid);
  if (M.luz) return send({t: 'prender', uid});
  toast(conSerie(uid) + ' · ' + M.txt);
}
function select(u) {
  sel = u && S.grid.items.has(u) ? u : null; ghost = null; quien = null;
  const m = sel && S.grid.items.get(sel), M = m && MUEBLES[m.tpl];
  $('acciones').hidden = !sel; $('echarBtn').hidden = true;
  for (const b of ['girarBtn', 'moverBtn', 'guardarBtn']) $(b).hidden = false;
  if (sel) {
    $('selNombre').textContent = conSerie(sel);
    $('sentarBtn').hidden = !M.sentar; $('luzBtn').hidden = !M.luz;
    $('luzBtn').textContent = S.muebles.get(sel)?.on ? 'Apagar' : 'Prender';
  }
  hint();
}
function elegirPersona(id) {
  const p = S.players.get(id); if (!p || !S.mia) return;
  select(null); quien = id;
  $('selNombre').textContent = p.name;
  for (const b of ['sentarBtn', 'luzBtn', 'girarBtn', 'moverBtn', 'guardarBtn']) $(b).hidden = true;
  $('echarBtn').hidden = false; $('acciones').hidden = false;
}
function echar() {
  const p = quien && S.players.get(quien); if (!p) return select(null);
  send({t: 'echar', id: p.id}); select(null);
  toast(`Le pediste a ${p.name} que saliera. No podrá volver a tu casa en 10 minutos.`);
}
// Abrir o cerrar tu casa (solo la dueña o el dueño). Cerrada, nadie más entra y las visitas vuelven a sus casas.
function botonAbierta() {
  const b = $('abiertaBtn'), abierta = !!S.info?.abierta; b.hidden = !S.mia;
  b.replaceChildren(iconCanvas(abierta ? 'casita' : 'candado', 2), abierta ? 'Abierta' : 'Cerrada');
  b.classList.toggle('cerrada', !abierta);
  b.title = abierta ? 'Tu casa está abierta: cualquiera puede visitarla. Toca para cerrarla.' : 'Tu casa está cerrada: solo entras tú. Toca para abrirla.';
}
// Lista de casas: la tuya primero, después las abiertas (con cuánta gente hay y sus corazones).
function listaCasas(list) {
  const el = $('casasLista'); el.textContent = '';
  const aqui = S.info?.id;
  for (const c of list) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'casa-fila' + (c.id === aqui ? ' aqui' : '');
    const nom = Object.assign(document.createElement('span'), {className: 'nom', textContent: c.mia ? 'Mi casa' : 'Casa de ' + c.nombre});
    if (c.mia && !c.abierta) nom.append(Object.assign(document.createElement('i'), {textContent: ' · cerrada'}));
    if (c.id === aqui) nom.append(Object.assign(document.createElement('i'), {textContent: ' · aquí'}));
    const dato = (icon, n, txt) => { const d = Object.assign(document.createElement('span'), {className: 'dato', title: txt}); d.append(iconCanvas(icon, 2), String(n)); return d; };
    b.append(nom, dato('gente', c.n, c.n === 1 ? '1 persona' : `${c.n} personas`), dato('corazon', c.corazones, 'corazones'));
    b.setAttribute('aria-label', `${nom.textContent}, ${c.n} ${c.n === 1 ? 'persona' : 'personas'}, ${c.corazones} corazones`);
    b.onclick = () => { if (c.id !== aqui) send({t: 'casa', id: c.id}); panelCasas(false); };
    el.append(b);
  }
  if (list.length < 2) el.append(Object.assign(document.createElement('span'), {className: 'vacio', textContent: 'Todavía no hay otras casas abiertas. Invita a alguien a pasar por la tuya.'}));
}
function panelCasas(abrir) {
  $('casasPanel').hidden = !abrir; clearInterval(casasTimer);
  if (!abrir) return;
  if (!$('cajon').hidden) { $('cajon').hidden = true; if (ghost?.nuevo) cancel(); resize(); }
  send({t: 'casas'}); casasTimer = setInterval(() => send({t: 'casas'}), 5000);
}
function hint() {
  const m = sel && S.grid.items.get(sel);
  $('ayuda').textContent = ghost ? (toque.matches ? 'Toca el piso donde lo quieres' : 'Clic en el piso para dejarlo · R gira · Esc cancela')
    : m ? MUEBLES[m.tpl].txt
    : toque.matches ? 'Arrastra para caminar · toca un mueble para usarlo' : 'WASD para caminar · Enter para hablar · clic en un mueble para usarlo';
}
function toast(txt) { const el = $('aviso'); el.textContent = txt; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 3200); }
function corazones() {
  const b = $('corazonBtn'); b.hidden = !S.info;
  $('nCorazones').textContent = S.info?.corazones || 0;
  b.title = S.mia ? 'Corazones de tu casa' : 'Dale un corazón a esta casa (uno al día)';
}
function startPlace(uid) {
  const it = S.bag.find((x) => x.uid === uid); if (!it || !S.mia) return;
  select(null);
  ghost = {uid, tpl: it.tpl, dir: 1, i: 0, j: 0, nuevo: true};
  if (hover && !toque.matches) aim(...hover);
  else { const p = me(); if (p) { const [ci, cj] = cellOf(p); ghost.i = Math.min(S.grid.w - 1, ci + 1); ghost.j = cj; } }
  if (toque.matches) toast('Toca el piso donde lo quieres poner.');
  hint(); bandeja();
}
function startMove() { const m = sel && S.grid.items.get(sel); if (!m) return; ghost = {...m}; $('acciones').hidden = true; if (hover && !toque.matches) aim(...hover); if (toque.matches) toast('Toca el piso donde lo quieres poner.'); hint(); }
function turn() {
  if (ghost) { ghost.dir = (ghost.dir + 1) & 3; if (hover && !toque.matches) aim(...hover); return; }
  const m = sel && S.grid.items.get(sel); if (!m) return;
  for (let k = 1; k < 4; k++) { const dir = (m.dir + k) & 3; if (canPlace(S.grid, {...m, dir}, m.uid, tapados())) return send({t: 'mover', uid: m.uid, i: m.i, j: m.j, dir}); }
  toast('No cabe girado aquí.');
}
function drop() {
  const g = ghost;
  if (!canPlace(S.grid, g, g.uid, tapados())) return toast(canPlace(S.grid, g, g.uid) ? 'Hay alguien parado ahí.' : 'Ahí no cabe.');
  send({t: g.nuevo ? 'poner' : 'mover', uid: g.uid, i: g.i, j: g.j, dir: g.dir});
  ghost = null; select(null); elegirAlLlegar = g.uid; bandeja();       // al llegar del servidor queda elegido, para girarlo
}
function store() { if (sel) { send({t: 'quitar', uid: sel}); select(null); } }
function cancel() { if (ghost) { ghost = null; hint(); bandeja(); } else select(null); }
function sitNear() {
  const p = me(); if (!p) return;
  if (p.sit) return levantarme();
  if (sel && MUEBLES[S.grid.items.get(sel)?.tpl]?.sentar) { const u = sel; select(null); return goSit(u); }
  let best = null, bd = 2.6;
  for (const m of S.grid.items.values()) if (MUEBLES[m.tpl].sentar) for (const [a, b] of cellsOf(m)) { const d = Math.hypot(a + 0.5 - p.x / U, b + 0.5 - p.y / U); if (d < bd) { bd = d; best = m.uid; } }
  if (best) goSit(best); else toast('No hay dónde sentarse cerca.');
}
$('sentarBtn').onclick = () => { const u = sel; select(null); goSit(u); };
$('luzBtn').onclick = () => send({t: 'prender', uid: sel});
$('girarBtn').onclick = turn; $('moverBtn').onclick = startMove; $('guardarBtn').onclick = store; $('listoBtn').onclick = () => select(null);
$('mueblesBtn').onclick = () => { $('cajon').hidden = !$('cajon').hidden; if ($('cajon').hidden && ghost?.nuevo) cancel(); else panelCasas(false); resize(); };
$('casasBtn').onclick = () => panelCasas($('casasPanel').hidden);
$('casasCerrar').onclick = () => panelCasas(false);
$('tiendaBtn').onclick = () => { panelCasas(false); $('gestos').hidden = true; abrirTienda(); };
$('abiertaBtn').onclick = () => {
  if (!S.mia || !S.info) return;
  const abrir = !S.info.abierta; send({t: 'abrir', abierta: abrir});
  toast(abrir ? 'Abriste tu casa: aparece en la lista de Casas.' : 'Cerraste tu casa: solo entras tú y las visitas vuelven a sus casas.');
};
$('echarBtn').onclick = echar;
$('corazonBtn').prepend(iconCanvas('corazon', 2));
$('corazonBtn').onclick = () => {
  if (!S.info) return;
  if (S.mia) return toast(`Tu casa tiene ${S.info.corazones} ${S.info.corazones === 1 ? 'corazón' : 'corazones'}.`);
  send({t: 'corazon'}); clearTimeout(esperaCorazon);
  esperaCorazon = setTimeout(() => toast('Ya le diste tu corazón de hoy a esta casa.'), 1500);
};
$('gestosBtn').prepend(iconCanvas('saludo', 2));
$('gestosBtn').onclick = () => { $('gestos').hidden = !$('gestos').hidden; };
for (const e of ['saludo', 'baile', 'risa', 'amor', 'enojo']) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.title = e; b.setAttribute('aria-label', e);
  b.append(iconCanvas(e, 3)); b.onclick = () => { send({t: 'emote', e}); $('gestos').hidden = true; }; $('gestos').append(b);
}
$('charla').onsubmit = (e) => {
  e.preventDefault();
  const text = $('chat').value.trim(), t = performance.now();
  if (text && t - yo.lastSay < SAY_GAP) return toast('Espera un momento para volver a hablar.');
  if (text) { send({t: 'say', text}); yo.lastSay = t; }
  $('chat').value = ''; $('chat').blur();
};
const MOVE = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (e.target === $('chat')) { if (k === 'escape') $('chat').blur(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || ((k === ' ' || k === 'enter') && e.target.closest?.('button, a'))) return;
  if (k === 'enter') { e.preventDefault(); $('chat').focus(); return; }
  if (MOVE.includes(k)) { keys.add(k); e.preventDefault(); return; }
  if (k === 'escape') { $('gestos').hidden = true; if (!$('casasPanel').hidden) return panelCasas(false); cancel(); return; }
  if (k === 'e' || k === ' ') { e.preventDefault(); sitNear(); return; }
  if (!S.mia) return;
  if (k === 'r') turn(); else if (k === 'm') startMove(); else if (k === 'g' || k === 'delete' || k === 'backspace') store();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

// ── Bandeja: lo de hogar que tienes en la mochila (solo en tu casa) ──
function bandeja() {
  const el = $('cajon'); el.textContent = '';
  if (!S.mia) return;
  const orden = Object.keys(TEMPLATES), grupos = new Map();
  for (const it of S.bag) if (it.lugar === 'mochila' && TEMPLATES[it.tpl]?.cat === 'hogar') { if (!grupos.has(it.tpl)) grupos.set(it.tpl, []); grupos.get(it.tpl).push(it); }
  const carta = (titulo, dibujo, n, activa, onclick, rotulo) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'carta' + (activa ? ' activa' : ''); b.title = titulo; b.setAttribute('aria-label', titulo + (n > 1 ? `, ${n}` : ''));
    b.append(dibujo);
    if (n > 1) b.append(Object.assign(document.createElement('b'), {textContent: '×' + n}));
    if (rotulo) b.append(Object.assign(document.createElement('i'), {textContent: rotulo}));
    b.onclick = onclick; el.append(b);
  };
  for (const tpl of [...grupos.keys()].sort((a, b) => orden.indexOf(a) - orden.indexOf(b))) {
    const its = grupos.get(tpl), c = TEMPLATES[tpl].casa, k = c.pared ? 'pared' : c.piso ? 'piso' : null;
    if (k) { carta(`Poner ${nombre(tpl)}`, muestra(k, c[k]), its.length, false, () => send({t: 'pintar', uid: its[0].uid})); continue; }
    const [x, y, w, h] = meta.iconos[tpl], dib = document.createElement('canvas'); dib.width = w; dib.height = h; dib.getContext('2d').drawImage(atlas, x, y, w, h, 0, 0, w, h);
    const activa = ghost?.nuevo && ghost.tpl === tpl;
    carta(nombre(tpl), dib, its.length, activa, () => (activa ? cancel() : startPlace(its[0].uid)));
  }
  for (const k of ['pared', 'piso']) {
    const tpl = S.info?.[k]; if (!tpl) continue;
    carta(`Quitar ${nombre(tpl)}`, muestra(k, TEMPLATES[tpl].casa[k]), 0, false, () => send({t: 'despintar', k}), 'quitar');
  }
  if (!el.children.length) el.append(Object.assign(document.createElement('span'), {className: 'vacio', textContent: 'No tienes muebles guardados.'}));
  const n = [...grupos.values()].reduce((a, b) => a + b.length, 0);
  $('mueblesBtn').textContent = n ? `Muebles (${n})` : 'Muebles';
}

// ── Arranque ──
addEventListener('resize', resize); resize(); hint();
if (DEMO) $('volver').href = './plaza.html?demo&entrar';
async function entrar() {
  if (!DEMO) {
    try {
      const r = await fetch('/api/plaza/avatar');
      if (!r.ok) return estado('Inicia sesión en Mi Jornada para entrar a tu casa.', {href: './', txt: 'Iniciar sesión'});
    } catch { return estado('Sin conexión. Revisa tu internet y vuelve a intentar.'); }
  }
  const casa = /^[0-9a-f]{8}$/.test(q.get('casa') || '') ? q.get('casa') : 'mia';
  net = conectar({demo: DEMO, casa, nombre: 'Tú', look: lookLocal, onMsg, onEstado: (e) => {
    if (e === 'ok') return;
    estado(e === 'otra' ? 'Abriste la plaza o una casa en otra pestaña.' : e === 'fuera' ? 'Quedaste fuera de la plaza por un rato.' : 'Sin conexión. Reintentando…');
  }});
}
initTienda({send, S, atlas, iconos: meta.iconos, toast, pausa: () => { keys.clear(); joy = null; if (document.activeElement === $('chat')) $('chat').blur(); }});
entrar();
requestAnimationFrame(frame);
window.__casa = {S, yo, P, U, send, walkTo, goSit, hit, toTile, tiendaAbierta, tiendaXY, get scale() { return scale; }, get net() { return net; }};
