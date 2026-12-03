// Plaza en vivo: dibuja los mapas, mueve a tu personaje (toque o teclado), y habla con el servidor por WebSocket.
// Con ?demo=1 todo corre en el navegador con compañeros simulados (para probar sin cuenta).
import {MAPS, SPRITES, ITEM_NAMES, MAP_W, MAP_H, walkable, exitAt, findPath} from './plaza-maps.mjs';
import {createRoom, join, leave, handle, tick, CHARACTER_COUNT, MAX_INV} from './plaza-core.mjs';

const $ = (id) => document.getElementById(id);
const DEMO = new URLSearchParams(location.search).has('demo');
const SPEED = 62, REMOTE_SPEED = 70, CELL = 24, SEND_EVERY = 120;
const EMOJI = {wave: '👋', dance: '💃', laugh: '😂', sit: '🪑'};
const HINTS = {
  rosa: 'Suelta pétalos a tu alrededor. Un detalle bonito.', corazon: 'Manda corazones a quienes estén cerca.',
  estrella: 'Brilla un momento sobre tu cabeza.', bomba: '¡Pum! Quienes estén muy cerca se asustan (sin daño real).',
  huevo: '¿Qué saldrá? Pura suerte.', diamante: 'Presume tu brillo.', fuego: 'Chispas por todos lados.', hongo: 'Te sientes raro un rato…',
};

// ---------- recursos ----------
const img = (src) => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
let atlas, A, ground = {};
async function loadArt() {
  [A, atlas] = await Promise.all([fetch('./plaza/atlas.json?v=1').then((r) => r.json()), img('./plaza/atlas.png?v=1')]);
  await Promise.all(Object.keys(MAPS).map(async (m) => { ground[m] = await img(`./plaza/suelo-${m}.png?v=1`); }));
}
function drawFrame(ctx, key, dx, dy) {
  const f = A.frames[key]; if (!f) return;
  ctx.drawImage(atlas, f[0], f[1], f[2], f[3], Math.round(dx), Math.round(dy), f[2], f[3]);
}
// Personaje c, fila (0 quieto, 1 corre, 3 golpe, 4 sentado), columna; pies en (x,y).
function drawChar(ctx, c, row, col, x, y, flip) {
  const sx = (c % 6) * A.chars.w + col * CELL, sy = Math.floor(c / 6) * A.chars.h + row * CELL;
  const dx = Math.round(x - CELL / 2), dy = Math.round(y - CELL);
  if (flip) { ctx.save(); ctx.translate(dx + CELL, dy); ctx.scale(-1, 1); ctx.drawImage(atlas, sx, sy, CELL, CELL, 0, 0, CELL, CELL); ctx.restore(); }
  else ctx.drawImage(atlas, sx, sy, CELL, CELL, dx, dy, CELL, CELL);
}
function charThumb(canvas, c, col = 0) {
  canvas.width = CELL; canvas.height = CELL;
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, CELL, CELL);
  drawChar(g, c, 0, col, CELL / 2, CELL, false);
}
function itemThumb(canvas, k) {
  canvas.width = 16; canvas.height = 16;
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; drawFrame(g, 'item_' + k, 0, 0);
}

// ---------- estado ----------
const S = {
  me: null, map: 'plaza', players: new Map(), items: new Map(), inv: [], roster: [], fx: [],
  path: null, goalItem: null, lastSend: 0, sentX: 0, sentY: 0, warping: false,
  keys: new Set(), look: null, name: '', admin: false, chosen: 0, inGame: false,
};
const meP = () => S.players.get(S.me);
function addPlayer(p) {
  const old = S.players.get(p.id);
  S.players.set(p.id, {...p, tx: p.x, ty: p.y, flip: old?.flip || false, moving: false, emote: null, emoteUntil: 0, sit: false, say: '', sayUntil: 0, hurtUntil: 0, dance: 0});
}

// ---------- conexión ----------
let net = null;
function onMsg(m) {
  if (m.t === 'hello') {
    S.me = m.you; S.map = m.map; S.players.clear(); S.items.clear(); S.path = null; S.goalItem = null; S.warping = false;
    for (const p of m.players) addPlayer(p);
    for (const it of m.items) S.items.set(it.id, it);
    S.inv = m.inv; renderInv(); $('mapName').textContent = MAPS[S.map].name;
    const me = meP(); if (me) { S.sentX = me.x; S.sentY = me.y; }
    snapCamera = true;
  } else if (m.t === 'join') addPlayer(m.p);
  else if (m.t === 'leave') S.players.delete(m.id);
  else if (m.t === 'move') {
    const p = S.players.get(m.id); if (!p || m.id === S.me) return;
    p.tx = m.x; p.ty = m.y; p.sit = false; p.dance = 0;
    if (Math.hypot(p.x - m.x, p.y - m.y) > 90) { p.x = m.x; p.y = m.y; }
  } else if (m.t === 'say') {
    const p = S.players.get(m.id); if (p) { p.say = m.text; p.sayUntil = performance.now() + 5000 + m.text.length * 60; }
  } else if (m.t === 'emote') {
    const p = S.players.get(m.id); if (!p) return;
    const now = performance.now();
    if (m.e === 'sit') { p.sit = true; p.dance = 0; }
    else { p.emote = EMOJI[m.e]; p.emoteUntil = now + 2200; if (m.e === 'dance') p.dance = now + 2400; }
  } else if (m.t === 'roster') { S.roster = m.list; $('onlineCount').textContent = m.list.length; if ($('online').open) renderOnline(); }
  else if (m.t === 'spawn') S.items.set(m.it.id, m.it);
  else if (m.t === 'gone') {
    const it = S.items.get(m.id); S.items.delete(m.id);
    if (it && m.by === S.me) toast(`Recogiste: ${ITEM_NAMES[it.k]}`);
    if (S.goalItem === m.id) S.goalItem = null;
  } else if (m.t === 'inv') { S.inv = m.items; renderInv(); }
  else if (m.t === 'fx') useFx(m);
  else if (m.t === 'kicked') { status('Fuera de la plaza por ahora', 'bad'); toast('Un administrador te sacó de la plaza por un rato.'); }
}
function sendNet(msg) { net?.send(msg); }

function wsNet() {
  let ws = null, tries = 0, stop = false, timer = 0;
  const open = () => {
    clearTimeout(timer); status('Conectando…');
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/plaza/ws`);
    const mine = ws;
    ws.onopen = () => { tries = 0; status('En vivo', 'ok'); };
    ws.onmessage = (e) => { try { onMsg(JSON.parse(e.data)); } catch {} };
    ws.onclose = (e) => {
      if (mine !== ws) return; // reemplazada a propósito
      if (e.code === 4000) { stop = true; status('Abierta en otro lugar', 'bad'); toast('Abriste la plaza en otra pestaña o dispositivo.'); return; }
      if (e.code === 4001) { stop = true; return; }
      if (stop) return;
      status('Reconectando…', 'bad');
      timer = setTimeout(open, Math.min(15000, 1000 * 2 ** tries++));
    };
  };
  open();
  return {
    send: (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); },
    restart: () => { const old = ws; ws = null; try { old?.close(1000); } catch {} stop = false; tries = 0; open(); },
  };
}

// Modo demo: la misma lógica del servidor, pero aquí mismo, con compañeros simulados.
function demoNet() {
  const room = createRoom(), ME = 'me', bots = [];
  const deliver = (from, out) => {
    const mine = room.players.get(ME);
    for (const {to, map, msg} of out) {
      if (to === 'self' && from !== ME) continue;
      if ((to === 'map' || to === 'mapOthers') && (mine?.map !== map || (to === 'mapOthers' && from === ME))) continue;
      queueMicrotask(() => onMsg(msg));
    }
  };
  const names = ['Valeria', 'Diego', 'Sofía', 'Mateo', 'Camila', 'Luis'];
  const lines = ['¡Hola!', '¿Quién cierra hoy?', 'Qué bonita la fuente', 'Encontré una estrella ✨', 'Vamos al bosque', '¿Alguien cambia turno el sábado?', 'jajaja'];
  const start = (look) => {
    deliver(ME, join(room, ME, {owner: 'yo', name: S.name || 'Tú', look, admin: true}, Date.now(), []).out);
    names.forEach((n, i) => {
      const id = 'bot' + i; bots.push({id, path: null, next: Date.now() + 800 * i});
      deliver(id, join(room, id, {owner: 'o' + i, name: n, look: {c: (i * 9 + 3) % CHARACTER_COUNT}}, Date.now(), []).out);
    });
    setInterval(() => {
      const now = Date.now(); deliver(null, tick(room, now));
      for (const b of bots) {
        const p = room.players.get(b.id); if (!p) continue;
        if (b.path?.length) { const [x, y] = b.path.shift(); deliver(b.id, handle(room, b.id, {t: 'move', x, y}, now)); continue; }
        if (now < b.next) continue;
        b.next = now + 2000 + Math.random() * 5000;
        const r = Math.random(), m = MAPS[p.map];
        if (r < 0.55) {
          const tx = 30 + Math.random() * (MAP_W - 60), ty = 40 + Math.random() * (MAP_H - 70), path = findPath(p.map, p.x, p.y, tx, ty);
          if (path) b.path = densify(p.x, p.y, path, 14);
        } else if (r < 0.7) deliver(b.id, handle(room, b.id, {t: 'say', text: lines[Math.floor(Math.random() * lines.length)]}, now));
        else if (r < 0.82) deliver(b.id, handle(room, b.id, {t: 'emote', e: ['wave', 'dance', 'laugh', 'sit'][Math.floor(Math.random() * 4)]}, now));
        else if (r < 0.9 && m.exits.length) {
          const e = m.exits[0], path = findPath(p.map, p.x, p.y, e.x + e.w / 2, e.y + e.h / 2);
          if (path) b.path = [...densify(p.x, p.y, path, 14)];
          b.warpAfter = true;
        }
        if (b.warpAfter && !b.path?.length && exitAt(p.map, p.x, p.y, 8)) { b.warpAfter = false; deliver(b.id, handle(room, b.id, {t: 'warp'}, now)); }
      }
    }, 140);
  };
  return {
    start,
    send: (m) => {
      if (m.t === 'kick') { const {target, out} = kick2(room, m.id); if (target) deliver(ME, out); return; }
      deliver(ME, handle(room, ME, m, Date.now()));
    },
    restart: () => { const p = room.players.get(ME); if (p) { p.look = S.look; deliver(ME, [{to: 'map', map: p.map, msg: {t: 'join', p: {id: p.id, name: p.name, look: p.look, x: p.x, y: p.y}}}]); } },
  };
  function kick2(r, id) { for (const [c, p] of r.players) if (p.id === id && c !== ME) return {target: c, out: leave(r, c)}; return {target: null, out: []}; }
}
function densify(x, y, pts, step) {
  const out = [];
  for (const [px, py] of pts) {
    const d = Math.hypot(px - x, py - y), n = Math.max(1, Math.ceil(d / step));
    for (let i = 1; i <= n; i++) out.push([Math.round(x + (px - x) * i / n), Math.round(y + (py - y) * i / n)]);
    x = px; y = py;
  }
  return out;
}

// ---------- dibujo ----------
const cv = $('world'), ctx = cv.getContext('2d');
let zoom = 2, camX = 0, camY = 0, snapCamera = true, dpr = 1;
function resize() {
  dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  zoom = Math.max(1, Math.round(Math.min(cv.width / 300, cv.height / 250)));
  snapCamera = true;
}
addEventListener('resize', resize);

function updateCamera(dt) {
  const me = meP(), vw = cv.width / zoom, vh = cv.height / zoom;
  let tx = (me ? me.x : MAP_W / 2) - vw / 2, ty = (me ? me.y - 12 : MAP_H / 2) - vh / 2;
  tx = vw >= MAP_W ? (MAP_W - vw) / 2 : Math.max(0, Math.min(MAP_W - vw, tx));
  ty = vh >= MAP_H ? (MAP_H - vh) / 2 : Math.max(-60, Math.min(MAP_H - vh + 70, ty));
  if (snapCamera) { camX = tx; camY = ty; snapCamera = false; }
  else { const k = 1 - Math.exp(-dt * 6); camX += (tx - camX) * k; camY += (ty - camY) * k; }
}
const toScreen = (wx, wy) => [((wx * zoom) - Math.round(camX * zoom)) / dpr, ((wy * zoom) - Math.round(camY * zoom)) / dpr];

const toWorld = (cx, cy) => [(cx * dpr) / zoom + Math.round(camX * zoom) / zoom, (cy * dpr) / zoom + Math.round(camY * zoom) / zoom];

function render(now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = MAPS[S.map].grass === 'oscuro' ? '#1f3a2d' : '#2a594f'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (!A) return;
  const ox = -Math.round(camX * zoom), oy = -Math.round(camY * zoom);
  ctx.setTransform(zoom, 0, 0, zoom, ox, oy);
  ctx.drawImage(ground[S.map], 0, 0);
  // salidas: flechas en el borde
  ctx.font = 'bold 8px system-ui'; ctx.textBaseline = 'middle';
  for (const e of MAPS[S.map].exits) {
    const left = e.x < MAP_W / 2, cx = left ? e.x + 14 : e.x + e.w - 14, cy = e.y + e.h / 2 + Math.sin(now / 300) * 1.5;
    ctx.fillStyle = 'rgba(29,34,53,.7)'; const label = left ? `← ${e.label}` : `${e.label} →`, w = ctx.measureText(label).width + 8;
    ctx.fillRect(Math.round(left ? cx - 4 : cx - w + 4), Math.round(cy - 6), Math.round(w), 12);
    ctx.fillStyle = '#fff'; ctx.textAlign = left ? 'left' : 'right'; ctx.fillText(label, Math.round(cx), Math.round(cy));
  }
  // todo lo que tiene profundidad, ordenado por los pies
  const list = [];
  for (const [k, x, y] of MAPS[S.map].objects) { const s = SPRITES[k]; if (s[2] || s[3]) list.push({y, k, x}); }
  for (const it of S.items.values()) list.push({y: it.y, it});
  for (const p of S.players.values()) list.push({y: p.y, p});
  list.sort((a, b) => a.y - b.y);
  for (const o of list) {
    if (o.p) drawPlayer(o.p, now);
    else if (o.it) {
      const b = Math.round(Math.sin(now / 260 + o.it.x) * 1.5);
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(o.it.x - 4, o.it.y - 1, 8, 2);
      drawFrame(ctx, 'item_' + o.it.k, o.it.x - 8, o.it.y - 16 - 2 + b);
    } else {
      const key = o.k === 'fuente' ? 'fuente' + (Math.floor(now / 120) % 8) : o.k, s = SPRITES[o.k];
      drawFrame(ctx, key, o.x - s[0] / 2, o.y - s[1]);
    }
  }
  // efectos
  S.fx = S.fx.filter((f) => now < f.until);
  for (const f of S.fx) {
    const t = (now - f.start) / (f.until - f.start), p = S.players.get(f.id);
    const x = p ? p.x : f.x, y = p ? p.y : f.y;
    if (f.kind === 'rise') { ctx.globalAlpha = 1 - t; drawFrame(ctx, 'item_' + f.k, x - 8, y - 40 - t * 18); ctx.globalAlpha = 1; }
    else if (f.kind === 'spark') drawFrame(ctx, 'chispa' + Math.min(15, Math.floor(t * 16)), x + f.dx - 12, y + f.dy - 14);
  }
  // nombres, globos y emojis en pantalla (texto nítido)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fs = Math.round(11 * dpr);
  ctx.font = `600 ${fs}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const p of S.players.values()) {
    const sx = ox + p.x * zoom, sy = oy + (p.y - 24) * zoom;
    const tw = ctx.measureText(p.name).width + 8 * dpr;
    ctx.fillStyle = p.id === S.me ? 'rgba(240,181,65,.95)' : 'rgba(29,34,53,.75)';
    roundRect(sx - tw / 2, sy - fs - 6 * dpr, tw, fs + 5 * dpr, 4 * dpr); ctx.fill();
    ctx.fillStyle = p.id === S.me ? '#3a2412' : '#fff'; ctx.fillText(p.name, sx, sy - 4 * dpr);
    let top = sy - fs - 10 * dpr;
    if (p.emote && now < p.emoteUntil) { ctx.font = `${Math.round(20 * dpr)}px system-ui`; ctx.fillText(p.emote, sx, top - 2 * dpr + Math.sin(now / 120) * 2 * dpr); top -= 26 * dpr; ctx.font = `600 ${fs}px system-ui, sans-serif`; }
    if (p.say && now < p.sayUntil) bubble(p.say, sx, top, fs);
  }
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function bubble(text, x, bottom, fs) {
  const maxW = 170 * dpr, words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  const lh = fs + 3 * dpr, w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 14 * dpr, h = lines.length * lh + 8 * dpr;
  const left = Math.max(4 * dpr, Math.min(cv.width - w - 4 * dpr, x - w / 2)), topY = bottom - h - 6 * dpr;
  ctx.fillStyle = '#fffdf5'; ctx.strokeStyle = '#2a594f'; ctx.lineWidth = 2 * dpr;
  roundRect(left, topY, w, h, 8 * dpr); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 5 * dpr, topY + h - 1); ctx.lineTo(x, topY + h + 6 * dpr); ctx.lineTo(x + 5 * dpr, topY + h - 1); ctx.fill();
  ctx.fillStyle = '#222'; lines.forEach((l, i) => ctx.fillText(l, left + w / 2, topY + 4 * dpr + (i + 1) * lh - 3 * dpr));
}
function drawPlayer(p, now) {
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 1, 6, 2, 0, 0, 7); ctx.fill();
  const c = p.look?.c || 0;
  let row = 0, col = Math.floor(now / 125) % 8, flip = p.flip;
  if (now < p.hurtUntil) { row = 3; col = 0; }
  else if (p.moving) { row = 1; col = Math.floor(now / 100) % 4; }
  else if (p.sit) { row = 4; col = Math.floor(now / 700) % 2; }
  else if (now < p.dance) { col = Math.floor(now / 90) % 8; flip = Math.floor(now / 250) % 2 === 0; }
  drawChar(ctx, c, row, col, p.x, p.y, flip);
}

// ---------- movimiento ----------
function step(dt, now) {
  const me = meP();
  for (const p of S.players.values()) {
    if (p.id === S.me) continue;
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    if (d < 0.5) { p.moving = false; p.x = p.tx; p.y = p.ty; continue; }
    const s = Math.min(d, REMOTE_SPEED * dt); p.x += dx / d * s; p.y += dy / d * s; p.moving = true;
    if (Math.abs(dx) > 0.5) p.flip = dx < 0;
  }
  if (!me || S.warping) return;
  // teclado
  let kx = 0, ky = 0;
  if (S.keys.has('ArrowLeft') || S.keys.has('a')) kx--; if (S.keys.has('ArrowRight') || S.keys.has('d')) kx++;
  if (S.keys.has('ArrowUp') || S.keys.has('w')) ky--; if (S.keys.has('ArrowDown') || S.keys.has('s')) ky++;
  let moved = false;
  if (kx || ky) {
    S.path = null; S.goalItem = null;
    const l = Math.hypot(kx, ky), vx = kx / l * SPEED * dt, vy = ky / l * SPEED * dt;
    if (walkable(S.map, me.x + vx, me.y)) { me.x += vx; moved = true; }
    if (walkable(S.map, me.x, me.y + vy)) { me.y += vy; moved = true; }
    if (kx) me.flip = kx < 0;
  } else if (S.path?.length) {
    const [tx, ty] = S.path[0], dx = tx - me.x, dy = ty - me.y, d = Math.hypot(dx, dy), s = SPEED * dt;
    if (d <= s) { me.x = tx; me.y = ty; S.path.shift(); } else { me.x += dx / d * s; me.y += dy / d * s; }
    if (Math.abs(dx) > 0.5) me.flip = dx < 0;
    moved = true;
    if (!S.path.length) { S.path = null; flushMove(now, true); }
  }
  me.moving = moved;
  if (moved) { me.sit = false; me.dance = 0; flushMove(now, false); }
  // recoger lo que está justo al lado (o lo que fuiste a buscar)
  for (const it of S.items.values()) {
    const d = Math.hypot(it.x - me.x, it.y - me.y);
    if ((d < 10 || (S.goalItem === it.id && !S.path && d < 24)) && !it.asked && S.inv.length < MAX_INV) {
      it.asked = true; flushMove(now, true); sendNet({t: 'take', id: it.id}); setTimeout(() => { it.asked = false; }, 1500);
    }
  }
  // salidas
  if (exitAt(S.map, me.x, me.y, 0)) { S.warping = true; S.path = null; flushMove(now, true); sendNet({t: 'warp'}); setTimeout(() => { S.warping = false; }, 2500); }
}
function flushMove(now, force) {
  const me = meP(); if (!me) return;
  const x = Math.round(me.x), y = Math.round(me.y);
  if (x === S.sentX && y === S.sentY) return;
  if (!force && now - S.lastSend < SEND_EVERY) return;
  if (!walkable(S.map, x, y)) return;
  S.lastSend = now; S.sentX = x; S.sentY = y; sendNet({t: 'move', x, y});
}
function walkTo(wx, wy) {
  const me = meP(); if (!me || S.warping) return;
  // ¿tocaste un objeto del suelo?
  let best = null, bd = 14;
  for (const it of S.items.values()) { const d = Math.hypot(it.x - wx, it.y - 6 - wy); if (d < bd) { bd = d; best = it; } }
  if (best) { wx = best.x; wy = best.y; S.goalItem = best.id; if (S.inv.length >= MAX_INV) toast('Tu mochila está llena: usa o deja algo.'); }
  else S.goalItem = null;
  // ¿tocaste una salida? camina hasta adentro
  const e = exitAt(S.map, wx, wy, 16);
  if (e) { wx = e.x < MAP_W / 2 ? e.x + 3 : e.x + e.w - 3; wy = Math.max(e.y + 8, Math.min(e.y + e.h - 8, wy)); }
  const path = findPath(S.map, me.x, me.y, wx, wy);
  if (path) { if (e) path.push([wx, wy]); S.path = path; }
}

if (DEMO) window.__pz = {S, toScreen: (x, y) => toScreen(x, y), walkTo: (x, y) => walkTo(x, y)};

// ---------- efectos de ítems ----------
function useFx(m) {
  const now = performance.now(), p = S.players.get(m.id);
  S.fx.push({kind: 'rise', k: m.k, id: m.id, start: now, until: now + 1100});
  const n = m.k === 'bomba' || m.k === 'fuego' ? 6 : 3;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, r = m.k === 'bomba' ? 22 : 12;
    S.fx.push({kind: 'spark', id: m.id, dx: Math.cos(a) * r, dy: Math.sin(a) * r * 0.6 - 8, start: now + i * 60, until: now + 800 + i * 60});
  }
  for (const id of m.hits || []) { const h = S.players.get(id); if (h) { h.hurtUntil = now + 900; h.sit = false; } }
  if (p) {
    p.emote = {rosa: '🌹', corazon: '💖', estrella: '⭐', bomba: '💥', huevo: Math.random() < 0.5 ? '🐣' : '🍳', diamante: '💎', fuego: '🔥', hongo: '😵‍💫'}[m.k] || '✨';
    p.emoteUntil = now + 1800;
    if (m.k === 'hongo') p.dance = now + 2500;
  }
  if (m.hits?.includes(S.me)) toast(`¡${p?.name || 'Alguien'} te tiró una bomba!`);
}

// ---------- interfaz ----------
let toastT = 0;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }
function status(t, cls = '') { const el = $('status'); el.textContent = t; el.className = 'pz-chip pz-status ' + cls; }
let invSlot = -1;
function renderInv() {
  const box = $('inv'); box.innerHTML = '';
  for (let i = 0; i < MAX_INV; i++) {
    const k = S.inv[i], b = document.createElement('button');
    b.type = 'button'; b.className = 'pz-slot' + (k ? '' : ' empty');
    if (k) {
      const c = document.createElement('canvas'); itemThumb(c, k); b.append(c);
      b.title = ITEM_NAMES[k]; b.setAttribute('aria-label', ITEM_NAMES[k]);
      b.onclick = () => { invSlot = i; $('itemTitle').textContent = ITEM_NAMES[k]; $('itemHint').textContent = HINTS[k] || ''; $('itemMenu').showModal(); };
    } else { b.disabled = true; b.setAttribute('aria-label', 'Espacio vacío'); }
    box.append(b);
  }
}
$('itemUse').onclick = () => { if (invSlot >= 0) sendNet({t: 'use', slot: invSlot}); $('itemMenu').close(); };
$('itemDrop').onclick = () => { if (invSlot >= 0) sendNet({t: 'drop', slot: invSlot}); $('itemMenu').close(); };
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d || e.target.hasAttribute('data-close')) d.close(); });

function renderOnline() {
  const ul = $('onlineList'); ul.innerHTML = '';
  for (const r of S.roster) {
    const li = document.createElement('li'), info = document.createElement('div');
    const name = document.createElement('strong'); name.textContent = r.name + (r.id === S.me ? ' (tú)' : '');
    const where = document.createElement('small'); where.textContent = ' · ' + (MAPS[r.map]?.name || '');
    info.append(name, where); li.append(info);
    if (S.admin && r.id !== S.me) {
      const k = document.createElement('button'); k.type = 'button'; k.textContent = 'Sacar 10 min';
      k.onclick = () => { if (confirm(`¿Sacar a ${r.name} de la plaza por 10 minutos?`)) sendNet({t: 'kick', id: r.id}); };
      li.append(k);
    }
    ul.append(li);
  }
}
$('onlineBtn').onclick = () => { renderOnline(); $('online').showModal(); };

for (const b of document.querySelectorAll('[data-emote]')) b.onclick = () => {
  sendNet({t: 'emote', e: b.dataset.emote});
  if (b.dataset.emote === 'sit') { const me = meP(); if (me) { S.path = null; } }
};
$('chat').onsubmit = (e) => {
  e.preventDefault(); const i = $('chatText'), t = i.value.trim();
  if (t) { sendNet({t: 'say', text: t}); i.value = ''; }
  i.blur();
};

// tocar / hacer clic en el mundo
cv.addEventListener('pointerdown', (e) => { if (!S.inGame) return; const [x, y] = toWorld(e.clientX, e.clientY); walkTo(x, y); });
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || !S.inGame) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'w', 'a', 's', 'd'].includes(k)) { S.keys.add(k); e.preventDefault(); }
  if (k === 'Enter') { $('chatText').focus(); e.preventDefault(); }
});
addEventListener('keyup', (e) => S.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
addEventListener('blur', () => S.keys.clear());

// ---------- elegir personaje ----------
function openPicker() {
  const grid = $('pickerGrid');
  if (!grid.childElementCount) for (let c = 0; c < CHARACTER_COUNT; c++) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.c = c; b.setAttribute('aria-label', 'Personaje ' + (c + 1));
    const cn = document.createElement('canvas'); charThumb(cn, c); b.append(cn);
    b.onclick = () => { S.chosen = c; for (const x of grid.children) x.setAttribute('aria-pressed', String(+x.dataset.c === c)); };
    grid.append(b);
  }
  S.chosen = S.look?.c ?? 0;
  for (const x of grid.children) x.setAttribute('aria-pressed', String(+x.dataset.c === S.chosen));
  $('picker').showModal();
}
$('pickerClose').onclick = () => $('picker').close();
$('pickerOk').onclick = async () => {
  const look = {c: S.chosen};
  if (!DEMO) {
    try {
      const r = await fetch('/api/plaza/avatar', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({look})});
      if (!r.ok) throw new Error();
    } catch { toast('No se pudo guardar tu personaje. Intenta otra vez.'); return; }
  }
  S.look = look; $('picker').close();
  if (net) net.restart();
  if (pendingEnter) { pendingEnter = false; enter(); }
};
$('charBtn').onclick = openPicker;
$('menuChar').onclick = openPicker;

// ---------- menú y música ----------
const music = $('menuMusic');
let musicOn = true, fadeT = 0;
try { musicOn = localStorage.getItem('pz-music') !== '0'; } catch {}
music.volume = 0.6;
function syncMusicBtn() { const b = $('musicBtn'); b.textContent = musicOn ? '🔊 Música' : '🔈 Sin música'; b.setAttribute('aria-pressed', String(musicOn)); }
function playMusic() { clearInterval(fadeT); if (!musicOn || $('menu').hidden) return; music.volume = 0.6; music.play().catch(() => {}); }
function fadeMusic() {
  clearInterval(fadeT);
  fadeT = setInterval(() => { music.volume = Math.max(0, music.volume - 0.06); if (music.volume <= 0.01) { clearInterval(fadeT); music.pause(); } }, 50);
}
$('musicBtn').onclick = () => {
  musicOn = !musicOn; try { localStorage.setItem('pz-music', musicOn ? '1' : '0'); } catch {}
  syncMusicBtn(); if (musicOn) playMusic(); else music.pause();
};
// Los navegadores solo dejan sonar música después de un toque.
$('menu').addEventListener('pointerdown', () => { if (music.paused) playMusic(); });
syncMusicBtn();

let pendingEnter = false;
function enter() {
  if (!S.look) { pendingEnter = true; openPicker(); return; }
  $('menu').hidden = true; S.inGame = true; fadeMusic();
  if (!net) {
    if (DEMO) { net = demoNet(); net.start(S.look); status('Modo demo', 'ok'); }
    else net = wsNet();
  }
  $('enterBtn').textContent = 'Volver a la plaza';
}
$('enterBtn').onclick = enter;
$('mapName').onclick = () => { $('menu').hidden = false; S.inGame = false; S.keys.clear(); playMusic(); };
$('mapName').style.cursor = 'pointer'; $('mapName').title = 'Abrir menú';

// personaje animado en el menú
function menuHero(now) {
  const c = $('menuHero'), g = c.getContext('2d');
  if (!A || $('menu').hidden) return;
  c.width = 48; c.height = 48; g.imageSmoothingEnabled = false;
  const ch = S.look?.c ?? Math.floor(now / 2000) % CHARACTER_COUNT;
  g.save(); g.scale(2, 2); drawChar(g, ch, 0, Math.floor(now / 125) % 8, 12, 24, false); g.restore();
}

// ---------- arranque ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  step(dt, now); updateCamera(dt); render(now); menuHero(now);
  requestAnimationFrame(frame);
}
async function boot() {
  resize(); renderInv();
  try { await loadArt(); } catch { status('No cargó el arte', 'bad'); }
  if (DEMO) { S.name = 'Tú'; S.look = null; S.admin = true; status('Modo demo'); }
  else {
    try {
      const r = await fetch('/api/plaza/avatar');
      if (r.status === 401) {
        $('enterBtn').textContent = 'Inicia sesión en Mi Jornada';
        $('enterBtn').onclick = () => { location.href = './'; };
        $('menuChar').hidden = true; status('Sin sesión', 'bad');
      } else if (r.ok) { const d = await r.json(); S.look = d.look; S.name = d.name; S.admin = !!d.admin; status('Listo'); }
    } catch { status('Sin conexión', 'bad'); }
  }
  playMusic();
  requestAnimationFrame(frame);
}
boot();
