// Plaza: reglas de la sala compartida en vivo. Módulo puro (sin red), usado por el Durable Object, el modo demo y las pruebas.
// El chat nunca se guarda: solo se reparte a quienes están en el mismo mapa.
// Cada salida es {to, map?, msg}: 'self' (solo quien mandó), 'map' (todos en ese mapa), 'mapOthers' (los demás de ese mapa), 'all'.
import {MAPS, MAP_IDS, ITEM_KINDS, walkable, exitAt} from './plaza-maps.mjs';

export const EMOTES = ['wave', 'dance', 'laugh', 'sit'];
export const CHARACTER_COUNT = 54;
export const MAX_INV = 6;
const MAX_TEXT = 80, MOVES_PER_SEC = 10, SAY_GAP = 1500, BAN_MS = 600000;
const ITEMS_PER_MAP = 5, MAX_ITEMS_PER_MAP = 14, SPAWN_EVERY = 25000, PICK_RANGE = 26, BOMB_RANGE = 40;

export function validLook(x) {
  const c = x && typeof x === 'object' ? x.c : undefined;
  return {c: Number.isInteger(c) && c >= 0 && c < CHARACTER_COUNT ? c : 0};
}
export function firstName(name) {
  const f = String(name || '').trim().split(/\s+/)[0] || '';
  return f ? [...f].slice(0, 14).join('') : 'Compañero';
}
export function cleanText(s) {
  const t = String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...t].slice(0, MAX_TEXT).join('').trim();
}
const pub = (p) => ({id: p.id, name: p.name, look: p.look, x: p.x, y: p.y});
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
const pubItem = (i) => ({id: i.id, k: i.k, x: i.x, y: i.y});

export function createRoom() { return {players: new Map(), bans: new Map(), items: new Map(), inv: new Map(), nextSpawn: new Map()}; }
export function isBanned(room, owner, now) { const u = room.bans.get(owner); return !!u && now < u; }

const inMap = (room, map) => [...room.players.values()].filter((p) => p.map === map);
const itemsIn = (room, map) => [...room.items.values()].filter((i) => i.map === map);
const roster = (room) => ({to: 'all', msg: {t: 'roster', list: [...room.players.values()].map((p) => ({id: p.id, name: p.name, map: p.map}))}});
const hello = (room, p) => ({to: 'self', msg: {t: 'hello', you: p.id, map: p.map, players: inMap(room, p.map).map(pub), items: itemsIn(room, p.map).map(pubItem), inv: [...(room.inv.get(p.owner) || [])]}});
const invMsg = (room, p) => ({to: 'self', msg: {t: 'inv', items: [...(room.inv.get(p.owner) || [])]}});

function spawnItem(room, map, k, x, y) {
  const it = {id: newId(), map, k, x: Math.round(x), y: Math.round(y)};
  room.items.set(it.id, it);
  return {to: 'map', map, msg: {t: 'spawn', it: pubItem(it)}};
}
// Hace aparecer ítems en los lugares libres de cada mapa. Al principio llena de una vez; después, uno cada cierto tiempo.
export function tick(room, now) {
  const out = [];
  for (const map of MAP_IDS) {
    const first = !room.nextSpawn.has(map);
    if (!first && now < room.nextSpawn.get(map)) continue;
    const spots = MAPS[map].itemSpots, current = itemsIn(room, map);
    let want = first ? ITEMS_PER_MAP : 1;
    while (want-- > 0 && current.length < ITEMS_PER_MAP) {
      const free = spots.filter(([x, y]) => !current.some((i) => Math.abs(i.x - x) < 12 && Math.abs(i.y - y) < 12));
      if (!free.length) break;
      const [x, y] = free[Math.floor(Math.random() * free.length)];
      const o = spawnItem(room, map, ITEM_KINDS[Math.floor(Math.random() * ITEM_KINDS.length)], x, y);
      current.push(room.items.get(o.msg.it.id));
      out.push(o);
    }
    room.nextSpawn.set(map, now + SPAWN_EVERY);
  }
  return out;
}

export function join(room, connId, {owner, name, look, admin}, now, inv) {
  let replaced = null, prev = null;
  for (const [c, p] of room.players) if (p.owner === owner) { replaced = c; prev = p; }
  if (replaced) room.players.delete(replaced);
  if (Array.isArray(inv)) room.inv.set(owner, inv.filter((k) => ITEM_KINDS.includes(k)).slice(0, MAX_INV));
  else if (!room.inv.has(owner)) room.inv.set(owner, []);
  const start = MAPS.plaza.spawn;
  const p = prev ? {...prev} : {id: newId(), owner, map: 'plaza', x: start[0] + Math.round(Math.random() * 40 - 20), y: start[1] + Math.round(Math.random() * 16 - 8)};
  if (!walkable(p.map, p.x, p.y)) { p.x = start[0]; p.y = start[1]; }
  Object.assign(p, {name: firstName(name), look: validLook(look), admin: !!admin, moves: [], lastSay: -Infinity});
  room.players.set(connId, p);
  const out = [...tick(room, now), hello(room, p)];
  if (!prev) out.push({to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p)}}, roster(room));
  return {replaced, out};
}
export function leave(room, connId) {
  const p = room.players.get(connId);
  if (!p) return [];
  room.players.delete(connId);
  return [{to: 'map', map: p.map, msg: {t: 'leave', id: p.id}}, roster(room)];
}
export function kick(room, adminConn, targetId, now) {
  const a = room.players.get(adminConn);
  if (!a?.admin) return {target: null, out: []};
  for (const [c, p] of room.players) if (p.id === targetId && c !== adminConn) {
    room.bans.set(p.owner, now + BAN_MS);
    return {target: c, out: leave(room, c)};
  }
  return {target: null, out: []};
}
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;

export function handle(room, connId, msg, now) {
  const p = room.players.get(connId);
  if (!p || !msg || typeof msg !== 'object') return [];
  const pre = tick(room, now);
  const done = (out) => (out.length ? [...pre, ...out] : pre.length ? pre : []);
  if (msg.t === 'move') {
    const x = Math.round(Number(msg.x)), y = Math.round(Number(msg.y));
    if (!walkable(p.map, x, y)) return done([]);
    p.moves = p.moves.filter((t) => now - t < 1000);
    if (p.moves.length >= MOVES_PER_SEC) return done([]);
    p.moves.push(now);
    p.x = x; p.y = y;
    return done([{to: 'map', map: p.map, msg: {t: 'move', id: p.id, x, y}}]);
  }
  if (msg.t === 'say') {
    const text = cleanText(msg.text);
    if (!text || now - p.lastSay < SAY_GAP) return done([]);
    p.lastSay = now;
    return done([{to: 'map', map: p.map, msg: {t: 'say', id: p.id, text}}]);
  }
  if (msg.t === 'emote') return done(EMOTES.includes(msg.e) ? [{to: 'map', map: p.map, msg: {t: 'emote', id: p.id, e: msg.e}}] : []);
  if (msg.t === 'warp') {
    const e = exitAt(p.map, p.x, p.y, 8);
    if (!e) return done([]);
    const old = p.map;
    Object.assign(p, {map: e.to, x: e.tx, y: e.ty});
    return done([{to: 'map', map: old, msg: {t: 'leave', id: p.id}}, {to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p)}}, hello(room, p), roster(room)]);
  }
  const inv = room.inv.get(p.owner) || [];
  if (msg.t === 'take') {
    const it = room.items.get(String(msg.id || ''));
    if (!it || it.map !== p.map || !near(it, p, PICK_RANGE) || inv.length >= MAX_INV) return done([]);
    room.items.delete(it.id);
    inv.push(it.k); room.inv.set(p.owner, inv);
    return done([{to: 'map', map: p.map, msg: {t: 'gone', id: it.id, by: p.id}}, invMsg(room, p)]);
  }
  if (msg.t === 'use' || msg.t === 'drop') {
    const slot = msg.slot;
    if (!Number.isInteger(slot) || slot < 0 || slot >= inv.length) return done([]);
    if (msg.t === 'drop' && itemsIn(room, p.map).length >= MAX_ITEMS_PER_MAP) return done([]);
    const [k] = inv.splice(slot, 1);
    if (msg.t === 'drop') return done([spawnItem(room, p.map, k, p.x, p.y + 2), invMsg(room, p)]);
    const hits = k === 'bomba' ? inMap(room, p.map).filter((o) => o !== p && near(o, p, BOMB_RANGE)).map((o) => o.id) : [];
    return done([{to: 'map', map: p.map, msg: {t: 'fx', id: p.id, k, hits}}, invMsg(room, p)]);
  }
  return done([]);
}
