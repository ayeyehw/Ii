// Plaza: reglas de la sala compartida en vivo. Módulo puro (sin red), usado por el Durable Object y por las pruebas.
// El chat nunca se guarda: solo se reparte a quienes están conectados.
export const WORLD = {w: 640, h: 360, minX: 16, maxX: 624, minY: 150, maxY: 344};
export const EMOTES = ['wave', 'dance', 'laugh'];
export const LOOK_OPTIONS = {
  hair: ['#2b1d16', '#5a3420', '#a0522d', '#d8a85a', '#c2264b', '#3a3f8f'],
  hairStyle: ['corto', 'largo', 'rizado', 'tomate'],
  shirt: ['#d9534f', '#f0ad4e', '#5cb85c', '#3d8fd1', '#8e5cc4', '#e86fa8', '#2f3b45', '#e8e2d0'],
  hat: ['ninguno', 'gorro', 'jockey', 'cintillo'],
};
const MAX_TEXT = 80, MOVES_PER_SEC = 10, SAY_GAP = 1500, BAN_MS = 600000;

export function validLook(x) {
  const o = x && typeof x === 'object' ? x : {}, out = {};
  for (const k of Object.keys(LOOK_OPTIONS)) out[k] = LOOK_OPTIONS[k].includes(o[k]) ? o[k] : LOOK_OPTIONS[k][0];
  return out;
}
export function firstName(name) {
  const f = String(name || '').trim().split(/\s+/)[0] || '';
  return f ? [...f].slice(0, 14).join('') : 'Compañero';
}
export function cleanText(s) {
  const t = String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...t].slice(0, MAX_TEXT).join('').trim();
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pub = (p) => ({id: p.id, name: p.name, look: p.look, x: p.x, y: p.y});
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');

export function createRoom() { return {players: new Map(), bans: new Map()}; }
export function isBanned(room, owner, now) { const u = room.bans.get(owner); return !!u && now < u; }

export function join(room, connId, {owner, name, look, admin}, now) {
  let replaced = null, prev = null;
  for (const [c, p] of room.players) if (p.owner === owner) { replaced = c; prev = p; }
  if (replaced) room.players.delete(replaced);
  const p = prev ? {...prev} : {
    id: newId(), owner, x: Math.round(WORLD.minX + Math.random() * (WORLD.maxX - WORLD.minX)),
    y: Math.round(WORLD.minY + 40 + Math.random() * (WORLD.maxY - WORLD.minY - 40)),
  };
  Object.assign(p, {name: firstName(name), look: validLook(look), admin: !!admin, moves: [], lastSay: -Infinity});
  room.players.set(connId, p);
  const out = [{to: 'self', msg: {t: 'hello', you: p.id, players: [...room.players.values()].map(pub)}}];
  if (!prev) out.push({to: 'others', msg: {t: 'join', p: pub(p)}});
  return {replaced, out};
}
export function leave(room, connId) {
  const p = room.players.get(connId);
  if (!p) return [];
  room.players.delete(connId);
  return [{to: 'all', msg: {t: 'leave', id: p.id}}];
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
export function handle(room, connId, msg, now) {
  const p = room.players.get(connId);
  if (!p || !msg || typeof msg !== 'object') return [];
  if (msg.t === 'move') {
    const x = Number(msg.x), y = Number(msg.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return [];
    p.moves = p.moves.filter((t) => now - t < 1000);
    if (p.moves.length >= MOVES_PER_SEC) return [];
    p.moves.push(now);
    p.x = Math.round(clamp(x, WORLD.minX, WORLD.maxX)); p.y = Math.round(clamp(y, WORLD.minY, WORLD.maxY));
    return [{to: 'all', msg: {t: 'move', id: p.id, x: p.x, y: p.y}}];
  }
  if (msg.t === 'say') {
    const text = cleanText(msg.text);
    if (!text || now - p.lastSay < SAY_GAP) return [];
    p.lastSay = now;
    return [{to: 'all', msg: {t: 'say', id: p.id, text}}];
  }
  if (msg.t === 'emote') return EMOTES.includes(msg.e) ? [{to: 'all', msg: {t: 'emote', id: p.id, e: msg.e}}] : [];
  return [];
}
