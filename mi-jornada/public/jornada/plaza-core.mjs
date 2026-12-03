// Plaza: reglas de la sala compartida en vivo. Módulo puro (sin red), usado por el Durable Object, el modo demo y las pruebas.
// El chat nunca se guarda: solo se reparte a quienes están en el mismo mapa.
// Cada salida es {to, map?, conn?, msg}: 'self' (quien mandó), 'conn' (otra conexión), 'map', 'mapOthers' o 'all'.
// El perfil de cada persona (mochila, monedas, personajes, look) lo guarda el Durable Object cuando sale un mensaje 'me'.
import {MAPS, MAP_IDS, MAP_W, MAP_H, ITEM_KINDS, FOUNTAIN, SWORD, BOARD, EGG_SIGN, EGG_AREA, SECRETS, walkable, exitAt, seatsOf} from './plaza-maps.mjs';

export const EMOTES = ['saludo', 'baile', 'risa', 'amor', 'enojo', 'sentarse'];
export const CHARACTER_COUNT = 54;
export const MAX_INV = 6, MAX_HP = 5, WISH_COST = 30, START_COINS = 60;
// Lluvia de bombas: 10 monedas a la fuente y llega el mago; el último que quede en la plaza gana.
// Carrera de gallinas: 20 s de apuestas, luego corren 4 gallinas; quien acierta recibe el triple.
export const RACE_BETS = 20000, RACE_PAY = 3, RACE_AMOUNTS = [5, 10, 25], RACE_N = 4, RACE_SEGS = 10, RACE_COOLDOWN = 15000;
export const RACE_NAMES = ['Pepa', 'Turbo', 'Doña Clara', 'Dorada'];
// Atrapa los huevos: 40 s en el huerto; normal 1, dorado 3, podrido -2. El que más junta gana 30 y cada uno se lleva lo que juntó.
export const EGG_INTRO = 3000, EGG_TIME = 40000, EGG_FALL = 1100, EGG_CATCH = 14, EGG_PRIZE = 30, EGG_COOLDOWN = 60000, EGG_PTS = {huevo: 1, dorado: 3, podrido: -2};
export const EV_COST = 10, EV_INTRO = 4200, EV_MAX = 90000, EV_SOLO = 30000, EV_COOLDOWN = 120000, EV_WARN = 1200, EV_R = 22, EV_DMG = 2, EV_PRIZE = 50, EV_TIE = 20, EV_SOLO_PRIZE = 15;
// Rareza de cada personaje (0 común, 1 raro, 2 épico, 3 legendario), en el orden del atlas.
export const RARITY = Array.from({length: CHARACTER_COUNT}, (_, i) => (i === 0 ? 1 : i <= 23 ? 0 : i <= 44 ? 1 : i <= 49 ? 2 : 3));
export const RARITY_NAMES = ['Común', 'Raro', 'Épico', 'Legendario'];
export const RARITY_ODDS = [0.70, 0.22, 0.07, 0.01];
export const STARTERS = [22, 23];
const PITY = 40; // cada 40 deseos sin épico o legendario, el siguiente lo es
const SIT_RANGE = 44; // margen: la última posición puede llegar un poco tarde
const MAX_TEXT = 80, MOVES_PER_SEC = 10, SAY_GAP = 1500, BAN_MS = 600000;
const ITEMS_PER_MAP = 6, MAX_ITEMS_PER_MAP = 14, SPAWN_EVERY = 20000, PICK_RANGE = 26;
const REGEN_MS = 20000, RESPAWN_KO = 1300;
const SPAWN_POOL = ['moneda', 'moneda', 'moneda', 'moneda', 'rosa', 'corazon', 'estrella', 'bomba', 'bomba', 'huevo', 'huevo', 'diamante', 'fuego', 'fuego', 'hongo'];
const THROWN = {bomba: {r: 26, dmg: 2}, fuego: {r: 18, dmg: 1}};
const MAX_CHICKS = 8, CHICK_LIFE = 240000;

export const today = (now) => new Date(now - 4 * 3600000).toISOString().slice(0, 10); // el día cambia a las 4 a. m. (UTC)
export function validLook(x) {
  const c = x && typeof x === 'object' ? x.c : undefined;
  return {c: Number.isInteger(c) && c >= 0 && c < CHARACTER_COUNT ? c : STARTERS[0]};
}
export function firstName(name) {
  const f = String(name || '').trim().split(/\s+/)[0] || '';
  return f ? [...f].slice(0, 14).join('') : 'Compañero';
}
export function cleanText(s) {
  const t = String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...t].slice(0, MAX_TEXT).join('').trim();
}
// Perfil guardado: se limpia todo lo que venga de afuera.
export function cleanProfile(x, seedLook) {
  const p = x && typeof x === 'object' ? x : {};
  const own = [...new Set((Array.isArray(p.own) ? p.own : []).filter((c) => Number.isInteger(c) && c >= 0 && c < CHARACTER_COUNT))];
  for (const s of STARTERS) if (!own.includes(s)) own.push(s);
  // Quien ya había elegido un personaje común antes del gacha lo conserva.
  const seed = seedLook && Number.isInteger(seedLook.c) ? seedLook.c : -1;
  if (!x && seed >= 0 && RARITY[seed] === 0 && !own.includes(seed)) own.push(seed);
  const look = validLook(p.look);
  return {
    inv: (Array.isArray(p.inv) ? p.inv : []).filter((k) => ITEM_KINDS.includes(k)).slice(0, MAX_INV),
    coins: Number.isInteger(p.coins) && p.coins >= 0 ? Math.min(p.coins, 999999) : START_COINS,
    own, look: !x ? {c: own.includes(seed) ? seed : own[0]} : own.includes(look.c) ? look : {c: own[0]},
    day: typeof p.day === 'string' ? p.day : '', pity: Number.isInteger(p.pity) ? p.pity : 0, rolls: Number.isInteger(p.rolls) ? p.rolls : 0,
    bench: p.bench && typeof p.bench.day === 'string' && Array.isArray(p.bench.set) ? {day: p.bench.day, set: p.bench.set.filter(Number.isInteger).slice(0, 8), done: !!p.bench.done} : {day: '', set: [], done: false},
    crown: typeof p.crown === 'string' ? p.crown : '',
    found: p.found && typeof p.found === 'object' ? Object.fromEntries(Object.entries(p.found).filter(([, v]) => typeof v === 'string').slice(0, 10)) : {},
  };
}

export function createRoom() {
  return {players: new Map(), bans: new Map(), items: new Map(), profiles: new Map(), nextSpawn: new Map(), chicks: new Map(), sword: {pulls: 0, last: 0, emptyUntil: 0}, stampede: new Map()};
}
// Estado compartido del mundo (ítems en el suelo, gallinas, espada). Se guarda para que, si la sala se duerme
// (hibernación) y despierta, todos sigan viendo exactamente los mismos objetos.
export const WORLD_MSGS = new Set(['spawn', 'gone', 'chick', 'sword']);
export function exportWorld(room) {
  return {items: [...room.items.values()], chicks: [...room.chicks.values()], nextSpawn: Object.fromEntries(room.nextSpawn), sword: {...room.sword}};
}
export function importWorld(room, w) {
  if (!w || typeof w !== 'object') return;
  const ok = (o) => o && typeof o.id === 'string' && MAP_IDS.includes(o.map) && Number.isFinite(o.x) && Number.isFinite(o.y);
  room.items.clear(); for (const it of Array.isArray(w.items) ? w.items : []) if (ok(it) && (it.k === 'moneda' || ITEM_KINDS.includes(it.k))) room.items.set(it.id, it);
  room.chicks.clear(); for (const c of Array.isArray(w.chicks) ? w.chicks : []) if (ok(c) && Number.isFinite(c.born)) room.chicks.set(c.id, c);
  room.nextSpawn.clear(); for (const [m, at] of Object.entries(w.nextSpawn || {})) if (MAP_IDS.includes(m) && Number.isFinite(at)) room.nextSpawn.set(m, at);
  if (w.sword && typeof w.sword === 'object') for (const k of ['pulls', 'last', 'emptyUntil']) if (Number.isFinite(w.sword[k])) room.sword[k] = w.sword[k];
}
export function isBanned(room, owner, now) { const u = room.bans.get(owner); return !!u && now < u; }

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
const hpNow = (p, now) => (p.hp >= MAX_HP ? MAX_HP : Math.min(MAX_HP, p.hp + Math.floor((now - p.lastHit) / REGEN_MS)));
const pub = (p, now) => ({id: p.id, name: p.name, look: p.look, x: p.x, y: p.y, hp: hpNow(p, now), weapon: p.weapon || null, sit: !!p.sit, crown: p.crown === today(now)});
const pubItem = (i) => ({id: i.id, k: i.k, x: i.x, y: i.y});
const pubChick = (c, now) => ({id: c.id, x: c.x, y: c.y, gold: c.gold, age: now - c.born});
const inMap = (room, map) => [...room.players.values()].filter((p) => p.map === map);
const itemsIn = (room, map) => [...room.items.values()].filter((i) => i.map === map);
const chicksIn = (room, map) => [...room.chicks.values()].filter((c) => c.map === map);
const roster = (room) => ({to: 'all', msg: {t: 'roster', list: [...room.players.values()].map((p) => ({id: p.id, name: p.name, map: p.map}))}});
const swordMsg = (room, now, extra = {}) => ({t: 'sword', pulls: room.sword.pulls, empty: now < room.sword.emptyUntil, ...extra});
const connOf = (room, p) => { for (const [c, q] of room.players) if (q === p) return c; return null; };
const prof = (room, p) => room.profiles.get(p.owner);
const meMsg = (room, p, to = 'self') => {
  const f = prof(room, p);
  const msg = {t: 'me', inv: [...f.inv], coins: f.coins, own: [...f.own], look: f.look, weapon: p.weapon || null, pity: PITY - f.pity};
  return to === 'self' ? {to, msg} : {to: 'conn', conn: connOf(room, p), msg};
};
const hello = (room, p, now) => ({to: 'self', msg: {
  t: 'hello', you: p.id, map: p.map, players: inMap(room, p.map).map((q) => pub(q, now)), items: itemsIn(room, p.map).map(pubItem),
  chicks: chicksIn(room, p.map).map((c) => pubChick(c, now)), sword: swordMsg(room, now), ev: evPub(room, now), race: racePub(room, now), eggs: eggPub(room, now),
}});
const evPub = (room, now) => {
  const e = room.ev; if (!e) return null;
  return {phase: e.phase, by: e.by, name: e.name, in: Math.max(0, e.liveAt - now), alive: e.alive ? [...e.alive] : [], n0: e.n0 || 0, left: e.end ? Math.max(0, e.end - now) : 0,
    drops: (e.drops || []).map((d) => ({id: d.id, x: d.x, y: d.y, in: Math.max(0, d.at - now)}))};
};
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function spawnItem(room, map, k, x, y) {
  const it = {id: newId(), map, k, x: Math.round(x), y: Math.round(y)};
  room.items.set(it.id, it);
  return {to: 'map', map, msg: {t: 'spawn', it: pubItem(it)}};
}
// Hace aparecer ítems en los lugares libres de cada mapa y retira gallinas viejas.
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
      const [x, y] = pick(free), o = spawnItem(room, map, pick(SPAWN_POOL), x, y);
      current.push(room.items.get(o.msg.it.id));
      out.push(o);
    }
    room.nextSpawn.set(map, now + SPAWN_EVERY);
  }
  for (const [id, c] of room.chicks) if (now - c.born > CHICK_LIFE) room.chicks.delete(id);
  if (room.ev) out.push(...evStep(room, now));
  if (room.race) out.push(...raceStep(room, now));
  if (room.eg) out.push(...eggStep(room, now));
  return out;
}

export function join(room, connId, {owner, name, look, admin}, now, stored) {
  let replaced = null, prev = null;
  for (const [c, p] of room.players) if (p.owner === owner) { replaced = c; prev = p; }
  if (replaced) room.players.delete(replaced);
  if (stored !== undefined || !room.profiles.has(owner)) room.profiles.set(owner, cleanProfile(stored, look));
  const f = room.profiles.get(owner), out = [];
  // Regalo del día
  let bonus = 0;
  if (f.day !== today(now)) { bonus = f.day ? 30 : 0; f.coins += bonus; f.day = today(now); }
  const start = MAPS.plaza.spawn;
  const p = prev ? {...prev} : {id: newId(), owner, map: 'plaza', x: start[0] + Math.round(Math.random() * 40 - 20), y: start[1] + Math.round(Math.random() * 16 - 8), hp: MAX_HP, lastHit: 0};
  if (!walkable(p.map, p.x, p.y)) { p.x = start[0]; p.y = start[1]; }
  Object.assign(p, {name: firstName(name), look: f.look, admin: !!admin, moves: [], lastSay: -Infinity, lastAct: {}, sit: false, crown: f.crown});
  if (p.weapon && !f.inv.includes(p.weapon)) p.weapon = null;
  room.players.set(connId, p);
  out.push(...tick(room, now), hello(room, p, now), meMsg(room, p));
  if (bonus) out.push({to: 'self', msg: {t: 'bonus', coins: bonus}});
  if (!prev) out.push({to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p, now)}}, roster(room));
  return {replaced, out};
}
export function leave(room, connId) {
  const p = room.players.get(connId);
  if (!p) return [];
  room.players.delete(connId);
  return [{to: 'map', map: p.map, msg: {t: 'leave', id: p.id}}, roster(room), ...evOut(room, p)];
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
// Evita que alguien mande la misma acción demasiado rápido.
function slow(p, what, ms, now) {
  if (now - (p.lastAct[what] || -Infinity) < ms) return true;
  p.lastAct[what] = now; return false;
}
// Daño a otra persona; si queda sin vida, vuelve a aparecer en la entrada del mapa.
function damage(room, by, target, dmg, now, push, delay = 0) {
  const out = [];
  target.hp = Math.max(0, hpNow(target, now) - dmg); target.lastHit = now; target.sit = false;
  if (push) { const nx = target.x + push[0], ny = target.y + push[1]; if (walkable(target.map, nx, ny)) { target.x = Math.round(nx); target.y = Math.round(ny); } }
  const hit = {id: target.id, hp: target.hp, x: target.x, y: target.y};
  if (target.hp <= 0) {
    const [sx, sy] = MAPS[target.map].spawn, x0 = target.x, y0 = target.y;
    Object.assign(target, {x: sx + Math.round(Math.random() * 30 - 15), y: sy, hp: MAX_HP, lastHit: 0});
    if (!walkable(target.map, target.x, target.y)) { target.x = sx; target.y = sy; }
    out.push({to: 'map', map: target.map, msg: {t: 'ko', id: target.id, by: by.id, x0, y0, x: target.x, y: target.y, delay: delay + RESPAWN_KO}});
    // Quien cae con la espada la pierde: vuelve a la piedra del bosque y cualquiera puede sacarla otra vez.
    const tf = prof(room, target);
    if (tf.inv.includes('espada')) {
      for (let i = tf.inv.length - 1; i >= 0; i--) if (tf.inv[i] === 'espada') tf.inv.splice(i, 1); // en el mismo arreglo: handle() puede tener una referencia
      const hadIt = target.weapon === 'espada'; target.weapon = null;
      room.sword.emptyUntil = 0; room.sword.pulls = 0; room.sword.last = 0;
      out.push({to: 'all', msg: swordMsg(room, now, {back: target.id, name: target.name})}, meMsg(room, target, 'conn'));
      if (hadIt) out.push({to: 'map', map: target.map, msg: {t: 'gear', id: target.id, weapon: null}});
    }
    if (by !== target) { prof(room, by).coins += 3; out.push(meMsg(room, by)); }
    out.push(...evOut(room, target));
  }
  return {hit, out};
}

// ---------- carrera de gallinas ----------
const racePub = (room, now) => {
  const r = room.race; if (!r) return null;
  const pot = Array(RACE_N).fill(0); for (const b of r.bets.values()) pot[b.c] += b.amt;
  return {phase: r.phase, left: Math.max(0, (r.phase === 'bets' ? r.until : r.end) - now), pot, n: r.bets.size, plan: r.phase === 'run' ? r.plan : null, dur: r.dur, elapsed: r.phase === 'run' ? now - r.start : 0};
};
const raceMsg = (room, now, extra = {}) => ({to: 'all', msg: {t: 'race', ...racePub(room, now), ...extra}});
function raceStep(room, now) {
  const r = room.race, out = [];
  if (r.phase === 'bets' && now >= r.until) {
    // Cada gallina corre por tramos con velocidades al azar; gana la que suma menos tiempo.
    const plan = Array.from({length: RACE_N}, () => Array.from({length: RACE_SEGS}, () => +(0.75 + Math.random() * 0.5).toFixed(3)));
    const times = plan.map((segs) => segs.reduce((a, v) => a + 1 / v, 0));
    const winner = times.indexOf(Math.min(...times)), dur = 9000;
    Object.assign(r, {phase: 'run', plan, winner, start: now, dur, end: now + dur});
    out.push(raceMsg(room, now));
  } else if (r.phase === 'run' && now >= r.end) {
    const payouts = [];
    for (const [owner, b] of r.bets) {
      if (b.c !== r.winner) continue;
      const won = b.amt * RACE_PAY, f = room.profiles.get(owner); if (!f) continue;
      f.coins += won; payouts.push({name: b.name, won});
      for (const q of room.players.values()) if (q.owner === owner) out.push(meMsg(room, q, 'conn'));
    }
    out.push({to: 'all', msg: {t: 'race', phase: 'end', winner: r.winner, payouts}});
    room.race = null; room.raceReady = now + RACE_COOLDOWN;
  }
  return out;
}
function raceBet(room, p, f, msg, now) {
  const c = msg.c, amt = msg.amt;
  if (p.map !== BOARD.map || Math.hypot(BOARD.x - p.x, BOARD.y - p.y) > 50) return [];
  if (!Number.isInteger(c) || c < 0 || c >= RACE_N || !RACE_AMOUNTS.includes(amt)) return [];
  if (room.race?.phase === 'run') return [{to: 'self', msg: {t: 'wish', error: 'La carrera ya partió. Espera la próxima.'}}];
  if (!room.race && now < (room.raceReady || 0)) return [{to: 'self', msg: {t: 'wish', error: 'Las gallinas están descansando un momento.'}}];
  if (!room.race) room.race = {phase: 'bets', until: now + RACE_BETS, bets: new Map()};
  const prev = room.race.bets.get(p.owner), back = prev ? prev.amt : 0;
  if (f.coins + back < amt) return [{to: 'self', msg: {t: 'wish', error: 'Te faltan monedas.'}}];
  f.coins += back - amt;
  room.race.bets.set(p.owner, {c, amt, name: p.name});
  return [raceMsg(room, now, {bet: {name: p.name, c, amt}}), meMsg(room, p), {to: 'self', msg: {t: 'myBet', c, amt}}];
}

// ---------- atrapa los huevos ----------
const eggPub = (room, now) => {
  const g = room.eg; if (!g) return null;
  return {phase: now < g.liveAt ? 'intro' : 'live', in: Math.max(0, g.liveAt - now), left: Math.max(0, g.end - now), name: g.name,
    scores: [...g.scores.values()].sort((a, b) => b.n - a.n).slice(0, 5), drops: g.drops.map((d) => ({id: d.id, k: d.k, x: d.x, y: d.y, in: Math.max(0, d.at - now)}))};
};
function eggSpot() {
  const [x0, y0, x1, y1] = EGG_AREA;
  for (let i = 0; i < 40; i++) { const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0); if (walkable('huerto', x, y)) return [Math.round(x), Math.round(y)]; }
  return MAPS.huerto.spawn;
}
function eggStep(room, now) {
  const g = room.eg, out = [];
  if (now < g.liveAt) return out;
  if (!g.started) { g.started = true; g.nextDrop = now; out.push({to: 'all', msg: {t: 'eggs', ...eggPub(room, now)}}); }
  if (g.nextDrop < now - 2000) g.nextDrop = now;
  while (g.nextDrop <= now && g.nextDrop < g.end - EGG_FALL) {
    const k = Math.min(1, (g.nextDrop - g.liveAt) / EGG_TIME), r = Math.random();
    const kind = r < 0.12 ? 'dorado' : r < 0.3 ? 'podrido' : 'huevo', [x, y] = eggSpot();
    const d = {id: 'h' + (++g.seq), k: kind, x, y, at: g.nextDrop + EGG_FALL};
    g.drops.push(d);
    out.push({to: 'map', map: 'huerto', msg: {t: 'egg', id: d.id, k: kind, x, y, in: Math.max(0, d.at - now)}});
    g.nextDrop += Math.round(650 - k * 380);
  }
  const due = g.drops.filter((d) => d.at <= now); g.drops = g.drops.filter((d) => d.at > now);
  for (const d of due) {
    let best = null, bd = EGG_CATCH;
    for (const q of inMap(room, 'huerto')) { const dd = Math.hypot(q.x - d.x, q.y - d.y); if (dd <= bd) { bd = dd; best = q; } }
    if (best) {
      const s = g.scores.get(best.owner) || {id: best.id, name: best.name, n: 0};
      s.n = Math.max(0, s.n + EGG_PTS[d.k]); s.id = best.id; g.scores.set(best.owner, s);
    }
    out.push({to: 'map', map: 'huerto', msg: {t: 'egged', id: d.id, k: d.k, x: d.x, y: d.y, by: best?.id || null, n: best ? g.scores.get(best.owner).n : 0}});
  }
  if (now >= g.end) {
    const ranking = [...g.scores.entries()].sort((a, b) => b[1].n - a[1].n);
    const top = ranking.length && ranking[0][1].n > 0 ? ranking[0][1].n : 0, winners = top ? ranking.filter(([, s]) => s.n === top) : [];
    for (const [owner, s] of ranking) {
      const f = room.profiles.get(owner); if (!f || s.n <= 0) continue;
      const prize = s.n + (winners.some(([o]) => o === owner) ? EGG_PRIZE : 0);
      f.coins += prize; s.prize = prize;
      for (const q of room.players.values()) if (q.owner === owner) out.push(meMsg(room, q, 'conn'));
    }
    out.push({to: 'all', msg: {t: 'eggs', phase: 'end', ranking: ranking.slice(0, 5).map(([, s]) => s), winners: winners.map(([, s]) => s.name)}});
    room.eg = null; room.egReady = now + EGG_COOLDOWN;
  }
  return out;
}
function eggStart(room, p, now) {
  if (p.map !== EGG_SIGN.map || Math.hypot(EGG_SIGN.x - p.x, EGG_SIGN.y - p.y) > 40) return [];
  if (room.eg) return [{to: 'self', msg: {t: 'wish', error: '¡Ya están cayendo huevos!'}}];
  if (now < (room.egReady || 0)) return [{to: 'self', msg: {t: 'wish', error: `Las gallinas descansan. Prueba en ${Math.ceil((room.egReady - now) / 1000)} s.`}}];
  room.eg = {name: p.name, liveAt: now + EGG_INTRO, end: now + EGG_INTRO + EGG_TIME, drops: [], scores: new Map(), seq: 0, started: false};
  return [{to: 'all', msg: {t: 'eggs', ...eggPub(room, now)}}];
}

// ---------- lluvia de bombas ----------
// Quien cae, sale de la plaza o se desconecta durante la lluvia queda fuera.
function evOut(room, p) {
  const e = room.ev;
  if (!e || e.phase !== 'live' || !e.alive.delete(p.id)) return [];
  return [{to: 'all', msg: {t: 'ev', phase: 'out', id: p.id, name: p.name, alive: [...e.alive]}}];
}
function evStart(room, p, now) {
  room.ev = {phase: 'intro', by: p.id, name: p.name, liveAt: now + EV_INTRO};
  return [{to: 'all', msg: {t: 'ev', ...evPub(room, now)}}];
}
const plazaSpot = () => {
  for (let i = 0; i < 40; i++) { const x = 30 + Math.random() * (MAP_W - 60), y = 40 + Math.random() * (MAP_H - 70); if (walkable('plaza', x, y)) return [Math.round(x), Math.round(y)]; }
  return MAPS.plaza.spawn;
};
function evStep(room, now) {
  const e = room.ev, out = [];
  if (e.phase === 'intro') {
    if (now < e.liveAt) return out;
    const ids = inMap(room, 'plaza').map((q) => q.id);
    Object.assign(e, {phase: 'live', alive: new Set(ids), n0: ids.length, end: now + (ids.length >= 2 ? EV_MAX : EV_SOLO), nextDrop: now + 300, drops: [], seq: 0});
    out.push({to: 'all', msg: {t: 'ev', ...evPub(room, now)}});
  }
  // nuevas bombas: cada vez más seguido; la sombra avisa EV_WARN ms antes
  if (now < e.end) {
    if (e.nextDrop < now - 2000) e.nextDrop = now; // la sala estuvo callada: no lanzar todas las atrasadas
    while (e.nextDrop <= now) {
      const k = Math.min(1, (e.nextDrop - (e.end - (e.n0 >= 2 ? EV_MAX : EV_SOLO))) / 40000);
      const n = 1 + (k > 0.5 ? 1 : 0) + (k > 0.85 ? 1 : 0), alive = inMap(room, 'plaza').filter((q) => e.alive.has(q.id));
      for (let i = 0; i < n; i++) {
        let x, y;
        const t = alive.length && Math.random() < 0.45 ? pick(alive) : null;
        if (t) { x = Math.round(t.x + (Math.random() - 0.5) * 40); y = Math.round(t.y + (Math.random() - 0.5) * 30); if (!walkable('plaza', x, y)) [x, y] = [t.x, t.y]; }
        else [x, y] = plazaSpot();
        const d = {id: 'b' + (++e.seq), x, y, at: e.nextDrop + EV_WARN};
        e.drops.push(d);
        out.push({to: 'map', map: 'plaza', msg: {t: 'drop', id: d.id, x, y, in: Math.max(0, d.at - now)}});
      }
      e.nextDrop += Math.round(650 - k * 470);
    }
  }
  // explosiones
  const due = e.drops.filter((d) => d.at <= now); e.drops = e.drops.filter((d) => d.at > now);
  for (const d of due) {
    const hits = [], more = [];
    for (const q of inMap(room, 'plaza')) {
      if (!e.alive.has(q.id)) continue;
      const dd = Math.hypot(q.x - d.x, q.y - d.y); if (dd > EV_R) continue;
      const res = damage(room, q, q, EV_DMG, now, dd > 1 ? [(q.x - d.x) / dd * 10, (q.y - d.y) / dd * 10] : [0, 0]);
      hits.push(res.hit); more.push(...res.out);
    }
    out.push({to: 'map', map: 'plaza', msg: {t: 'boom', id: d.id, x: d.x, y: d.y, hits}}, ...more);
  }
  // final
  const left = e.alive.size;
  if ((e.n0 >= 2 && left <= 1) || left === 0 || now >= e.end) {
    const winners = inMap(room, 'plaza').filter((q) => e.alive.has(q.id));
    const prize = e.n0 >= 2 ? (winners.length === 1 ? EV_PRIZE : EV_TIE) : EV_SOLO_PRIZE;
    for (const w of winners) {
      const wf = prof(room, w); wf.coins += prize;
      if (e.n0 >= 2 && winners.length === 1) { wf.crown = today(now); w.crown = wf.crown; }
      out.push(meMsg(room, w, 'conn'));
    }
    out.push({to: 'all', msg: {t: 'ev', phase: 'end', winners: winners.map((w) => ({id: w.id, name: w.name})), prize, crown: e.n0 >= 2 && winners.length === 1}});
    room.ev = null; room.evReady = now + EV_COOLDOWN;
  }
  return out;
}

export function handle(room, connId, msg, now) {
  const p = room.players.get(connId);
  if (!p || !msg || typeof msg !== 'object') return [];
  const pre = tick(room, now);
  const done = (out) => (out.length ? [...pre, ...out] : pre.length ? pre : []);
  const f = prof(room, p), inv = f.inv;
  switch (msg.t) {
    case 'move': {
      const x = Math.round(Number(msg.x)), y = Math.round(Number(msg.y));
      if (!walkable(p.map, x, y)) return done([]);
      p.moves = p.moves.filter((t) => now - t < 1000);
      if (p.moves.length >= MOVES_PER_SEC) return done([]);
      p.moves.push(now);
      p.x = x; p.y = y; p.sit = false;
      return done([{to: 'map', map: p.map, msg: {t: 'move', id: p.id, x, y}}]);
    }
    case 'say': {
      const text = cleanText(msg.text);
      if (!text || now - p.lastSay < SAY_GAP) return done([]);
      p.lastSay = now;
      const out = [{to: 'map', map: p.map, msg: {t: 'say', id: p.id, text}}];
      // Secreto: "chicken love you" hace pasar una estampida de gallinas.
      if (/chicken\s*love\s*you/i.test(text) && now - (room.stampede.get(p.map) || -Infinity) > 30000) {
        room.stampede.set(p.map, now);
        out.push({to: 'map', map: p.map, msg: {t: 'stampede', seed: Math.floor(Math.random() * 1e9)}});
      }
      return done(out);
    }
    case 'emote': {
      if (!EMOTES.includes(msg.e)) return done([]);
      if (msg.e === 'sentarse') p.sit = true;
      return done([{to: 'map', map: p.map, msg: {t: 'emote', id: p.id, e: msg.e}}]);
    }
    case 'warp': {
      const e = exitAt(p.map, p.x, p.y, 8);
      if (!e) return done([]);
      const old = p.map;
      Object.assign(p, {map: e.to, x: e.tx, y: e.ty, sit: false});
      return done([...evOut(room, p), {to: 'map', map: old, msg: {t: 'leave', id: p.id}}, {to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p, now)}}, hello(room, p, now), roster(room)]);
    }
    case 'take': {
      const id = String(msg.id || ''), it = room.items.get(id);
      if (!it || it.map !== p.map) return done([{to: 'self', msg: {t: 'gone', id, by: null}}]); // ya no existe: que desaparezca también en tu pantalla
      if (!near(it, p, PICK_RANGE)) return done([]);
      if (it.k !== 'moneda' && inv.length >= MAX_INV) return done([]);
      room.items.delete(it.id);
      if (it.k === 'moneda') f.coins += 5; else inv.push(it.k);
      return done([{to: 'map', map: p.map, msg: {t: 'gone', id: it.id, by: p.id}}, meMsg(room, p)]);
    }
    case 'drop': {
      const slot = msg.slot;
      if (!Number.isInteger(slot) || slot < 0 || slot >= inv.length || itemsIn(room, p.map).length >= MAX_ITEMS_PER_MAP) return done([]);
      const [k] = inv.splice(slot, 1);
      if (k === p.weapon && !inv.includes(k)) p.weapon = null;
      return done([spawnItem(room, p.map, k, p.x, p.y + 2), meMsg(room, p), {to: 'map', map: p.map, msg: {t: 'gear', id: p.id, weapon: p.weapon || null}}]);
    }
    case 'hit': {
      if (slow(p, 'hit', 420, now)) return done([]);
      const dir = msg.dir === -1 ? -1 : 1, sword = p.weapon === 'espada', reach = sword ? 30 : 20, dmg = sword ? 2 : 1;
      p.sit = false;
      const out = [], hits = [];
      for (const o of inMap(room, p.map)) {
        if (o === p) continue;
        const dx = (o.x - p.x) * dir, dy = Math.abs(o.y - p.y);
        if (dx < -4 || dx > reach || dy > 12) continue;
        const r = damage(room, p, o, dmg, now, [dir * (sword ? 14 : 9), 0]);
        hits.push(r.hit); out.push(...r.out);
      }
      // las gallinas también salen volando (solo se ve)
      return done([{to: 'map', map: p.map, msg: {t: 'hit', id: p.id, dir, w: sword ? 'espada' : null, hits}}, ...out]);
    }
    case 'throw': {
      const slot = msg.slot, k = inv[slot];
      if (!Number.isInteger(slot) || !THROWN[k] || slow(p, 'throw', 500, now)) return done([]);
      let tx = Number(msg.x), ty = Number(msg.y);
      if (!Number.isFinite(tx) || !Number.isFinite(ty)) return done([]);
      const d = Math.hypot(tx - p.x, ty - p.y), max = 150;
      if (d > max) { tx = p.x + (tx - p.x) * max / d; ty = p.y + (ty - p.y) * max / d; }
      tx = Math.round(tx); ty = Math.round(ty);
      inv.splice(slot, 1);
      const flight = Math.round(250 + Math.min(d, max) * 3), {r, dmg} = THROWN[k], out = [], hits = [];
      for (const o of inMap(room, p.map)) {
        const dd = Math.hypot(o.x - tx, o.y - ty);
        if (dd > r) continue;
        const res = damage(room, p, o, dmg, now, dd > 1 ? [(o.x - tx) / dd * 10, (o.y - ty) / dd * 10] : [0, 0], flight);
        hits.push(res.hit); out.push(...res.out);
      }
      return done([{to: 'map', map: p.map, msg: {t: 'throw', id: p.id, k, x0: p.x, y0: p.y, x: tx, y: ty, flight, hits}}, ...out, meMsg(room, p)]);
    }
    case 'use': {
      const slot = msg.slot, k = inv[slot];
      if (!Number.isInteger(slot) || !k || THROWN[k] || slow(p, 'use', 300, now)) return done([]);
      const fx = (extra = {}) => ({to: 'map', map: p.map, msg: {t: 'fx', id: p.id, k, ...extra}});
      if (k === 'espada') { p.weapon = p.weapon === 'espada' ? null : 'espada'; return done([{to: 'map', map: p.map, msg: {t: 'gear', id: p.id, weapon: p.weapon}}, meMsg(room, p)]); }
      inv.splice(slot, 1);
      if (k === 'huevo') {
        const gold = Math.random() < 1 / 15, c = {id: newId(), map: p.map, x: p.x, y: p.y + 4, gold, born: now};
        const mine = chicksIn(room, p.map).sort((a, b) => a.born - b.born);
        if (mine.length >= MAX_CHICKS) room.chicks.delete(mine[0].id);
        room.chicks.set(c.id, c);
        return done([fx({gold}), {to: 'map', map: p.map, msg: {t: 'chick', c: pubChick(c, now)}}, meMsg(room, p)]);
      }
      if (k === 'corazon') { p.hp = MAX_HP; p.lastHit = 0; return done([fx({hp: MAX_HP}), meMsg(room, p)]); }
      if (k === 'diamante') { f.coins += 25; return done([fx(), meMsg(room, p)]); }
      if (k === 'rosa') {
        // Se la regala a quien esté más cerca, si tiene espacio.
        const others = inMap(room, p.map).filter((o) => o !== p && near(o, p, 44)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
        const to = others.find((o) => prof(room, o).inv.length < MAX_INV);
        if (to) { prof(room, to).inv.push('rosa'); return done([fx({to: to.id}), meMsg(room, p), meMsg(room, to, 'conn'), {to: 'conn', conn: connOf(room, to), msg: {t: 'gift', from: p.name, k: 'rosa'}}]); }
        return done([fx(), meMsg(room, p)]);
      }
      return done([fx(), meMsg(room, p)]); // estrella (velocidad), hongo (gigante): efecto en el navegador
    }
    case 'sit': {
      // Sentarse en una banca: objeto por número dentro del mapa.
      const o = MAPS[p.map].objects[msg.o];
      if (!o || o[0] !== 'banca' || Math.hypot(o[1] - p.x, o[2] - p.y) > SIT_RANGE) return done([]);
      const seats = seatsOf(o[1], o[2]), taken = (s) => inMap(room, p.map).some((q) => q !== p && q.sit && q.x === s[0] && q.y === s[1]);
      const seat = seats.filter((s) => !taken(s)).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0];
      if (!seat) return done([]);
      [p.x, p.y] = seat; p.sit = true;
      const out = [{to: 'map', map: p.map, msg: {t: 'sit', id: p.id, x: p.x, y: p.y}}];
      // Secreto: sentarse en las cuatro bancas de la plaza el mismo día.
      if (p.map === 'plaza') {
        const day = today(now);
        if (f.bench.day !== day) f.bench = {day, set: [], done: false};
        if (!f.bench.set.includes(msg.o)) f.bench.set.push(msg.o);
        const all = MAPS.plaza.objects.map((x, i) => (x[0] === 'banca' ? i : -1)).filter((i) => i >= 0);
        if (!f.bench.done && all.every((i) => f.bench.set.includes(i))) {
          f.bench.done = true; f.coins += 20;
          out.push({to: 'self', msg: {t: 'secret', k: 'bancas', coins: 20}}, meMsg(room, p));
        }
      }
      return done(out);
    }
    case 'pull': {
      // La espada en la piedra: hacen falta 8 tirones (de quien sea) seguidos.
      if (p.map !== SWORD.map || Math.hypot(SWORD.x - p.x, SWORD.y - p.y) > 26 || slow(p, 'pull', 280, now)) return done([]);
      const s = room.sword;
      if (now < s.emptyUntil) return done([{to: 'self', msg: swordMsg(room, now)}]);
      if (now - s.last > 30000) s.pulls = 0;
      s.last = now; s.pulls++;
      if (s.pulls < 8) return done([{to: 'map', map: p.map, msg: swordMsg(room, now, {by: p.id})}]);
      if (inv.length >= MAX_INV) { s.pulls = 7; return done([{to: 'self', msg: {t: 'full'}}]); }
      s.pulls = 0; s.emptyUntil = now + 600000; inv.push('espada');
      return done([{to: 'map', map: p.map, msg: swordMsg(room, now, {by: p.id, won: true})}, meMsg(room, p)]);
    }
    case 'carrera': return done(raceBet(room, p, f, msg, now));
    case 'huevos': return done(slow(p, 'huevos', 1000, now) ? [] : eggStart(room, p, now));
    case 'ev': return done([]); // latido durante la lluvia: hace avanzar las bombas aunque nadie se mueva
    case 'lluvia': {
      if (p.map !== FOUNTAIN.map || Math.hypot(FOUNTAIN.x - p.x, FOUNTAIN.y - p.y) > 48 || slow(p, 'lluvia', 1200, now)) return done([]);
      if (room.ev) return done([{to: 'self', msg: {t: 'wish', error: '¡Ya hay una lluvia de bombas!'}}]);
      if (now < (room.evReady || 0)) return done([{to: 'self', msg: {t: 'wish', error: `La fuente está descansando. Prueba en ${Math.ceil((room.evReady - now) / 1000)} s.`}}]);
      if (f.coins < EV_COST) return done([{to: 'self', msg: {t: 'wish', error: 'Te faltan monedas.'}}]);
      f.coins -= EV_COST;
      return done([...evStart(room, p, now), meMsg(room, p)]);
    }
    case 'wish': {
      // La fuente de los deseos: 30 monedas por un personaje al azar.
      if (p.map !== FOUNTAIN.map || Math.hypot(FOUNTAIN.x - p.x, FOUNTAIN.y - p.y) > 48 || slow(p, 'wish', 1200, now)) return done([]);
      if (f.coins < WISH_COST) return done([{to: 'self', msg: {t: 'wish', error: 'Te faltan monedas.'}}]);
      f.coins -= WISH_COST; f.rolls++; f.pity++;
      let r = Math.random(), rarity = 0;
      for (let i = 3; i >= 1; i--) { const sum = RARITY_ODDS.slice(i).reduce((a, b) => a + b, 0); if (r < sum) { rarity = i; break; } }
      if (f.pity >= PITY && rarity < 2) rarity = 2;
      if (rarity >= 2) f.pity = 0;
      const pool = RARITY.map((x, i) => (x === rarity ? i : -1)).filter((i) => i >= 0), c = pick(pool);
      const dup = f.own.includes(c), refund = dup ? [10, 15, 30, 60][rarity] : 0;
      if (dup) f.coins += refund; else f.own.push(c);
      // Secreto: a veces la fuente devuelve las monedas.
      const lucky = Math.random() < 1 / 25;
      if (lucky) f.coins += WISH_COST;
      return done([{to: 'self', msg: {t: 'wish', c, rarity, dup, refund, lucky}}, meMsg(room, p), {to: 'mapOthers', map: p.map, msg: {t: 'fx', id: p.id, k: 'deseo', rarity}}]);
    }
    case 'look': {
      const c = msg.c;
      if (!Number.isInteger(c) || !f.own.includes(c)) return done([]);
      f.look = {c}; p.look = f.look;
      return done([{to: 'map', map: p.map, msg: {t: 'look', id: p.id, look: p.look}}, meMsg(room, p)]);
    }
    case 'search': {
      // Escondites: una vez al día dejan un diamante.
      const s = SECRETS.find((x) => x.map === p.map && Math.hypot(x.x - p.x, x.y - p.y) <= x.r);
      if (!s || f.found[s.id] === today(now) || inv.length >= MAX_INV) return done([]);
      f.found[s.id] = today(now); inv.push('diamante');
      return done([{to: 'self', msg: {t: 'secret', k: s.id}}, meMsg(room, p)]);
    }
  }
  return done([]);
}
