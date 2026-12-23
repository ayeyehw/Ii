// Reglas puras de objetos: tirar, guardar, apilar, equipar y sumar estadísticas.
// Todo cambio deja el uid en room.dirty (guardar) o room.gone (borrar); plaza-room.mjs los vuelca a SQL.
import {TEMPLATES, SETS, SUFFIXES, LEGACY, LEGACY_FALLBACK} from './plaza-catalog.mjs';
import {MINERALES, armDe} from './plaza-armaduras.mjs';

export const BAG_SIZE = 30;
export const STATS = ['fue', 'agi', 'int', 'agu', 'cri', 'vel', 'def', 'dcr'];
const zero = () => Object.fromEntries(STATS.map((k) => [k, 0]));

const newUid = () => { const b = new Uint8Array(6); crypto.getRandomValues(b); return [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); };
const dirty = (room, uid) => { (room.dirty ||= new Set()).add(uid); room.gone?.delete(uid); };
const gone = (room, uid) => { (room.gone ||= new Set()).add(uid); room.dirty?.delete(uid); };

// cal: nota del colado del taller (0 buena, 1 excelente: +1 a cada estadística, 2 rara: todo al máximo y +1).
export function rollItem(tplId, {now = Date.now(), por = '', rng = Math.random, serials = new Map(), cal = 0} = {}) {
  const t = TEMPLATES[tplId];
  if (!t) return null;
  const it = {uid: newUid(), tpl: t.id, q: t.q, st: {}, n: 1, por, creado: now, hist: [], liga_a: null, lugar: 'mochila'};
  if (t.stack === 1) {
    const prev = serials.get(t.id) || 0;
    if (t.unico && prev >= 1) return null;
    serials.set(t.id, prev + 1); it.serie = prev + 1;
  }
  const k = 0.8 + 0.1 * t.q;
  const c = Math.max(0, Math.min(2, Number(cal) | 0));
  for (const [s, [mn, mx]] of Object.entries(t.st || {})) it.st[s] = Math.max(1, Math.round((c === 2 ? mx : mn + Math.floor(rng() * (mx - mn + 1))) * k)) + (c ? 1 : 0);
  if (c && Object.keys(t.st || {}).length) it.cal = c;
  if (t.cat === 'equipo' && !t.unico && t.q >= 2 && rng() < 0.4) {
    const suf = SUFFIXES[Math.floor(rng() * SUFFIXES.length) % SUFFIXES.length];
    it.suf = suf.name;
    for (const s of suf.st) it.st[s] = (it.st[s] || 0) + 1 + t.q;
  }
  if (t.liga === 'al_recoger') it.ligaPend = true; // se liga al entrar en una mochila (addItem)
  return it;
}

export function bagOf(room, owner) {
  const L = (room.ledger ||= new Map());
  let b = L.get(owner);
  if (!b) L.set(owner, (b = new Map()));
  return b;
}

const inBag = (bag) => { let n = 0; for (const it of bag.values()) if (it.lugar === 'mochila') n++; return n; };

// ¿Cabe sin cambiar nada? Se pregunta antes de tirar un objeto, para no gastar un número de serie.
export function canAdd(room, owner, tplId, n = 1, liga = null) {
  const t = TEMPLATES[tplId];
  if (!t) return false;
  const bag = bagOf(room, owner), free = BAG_SIZE - inBag(bag);
  if (t.stack === 1) return free >= n;
  const l = t.liga === 'al_recoger' ? owner : liga;
  let hueco = free * t.stack;
  for (const x of bag.values()) if (x.tpl === tplId && x.lugar === 'mochila' && x.liga_a === l) hueco += Math.max(0, t.stack - x.n);
  return hueco >= n;
}

export function addItem(room, owner, item) {
  if (!item) return false;
  const t = TEMPLATES[item.tpl], bag = bagOf(room, owner);
  const liga = item.ligaPend ? owner : item.liga_a;
  if (t.stack > 1) {
    const pilas = [...bag.values()].filter((x) => x.tpl === item.tpl && x.lugar === 'mochila' && x.liga_a === liga && x.n < t.stack);
    const hueco = pilas.reduce((a, x) => a + t.stack - x.n, 0) + (BAG_SIZE - inBag(bag)) * t.stack;
    if (hueco < item.n) return false;
    let resto = item.n;
    for (const x of pilas) { const m = Math.min(resto, t.stack - x.n); if (m) { x.n += m; resto -= m; dirty(room, x.uid); } }
    let first = true;
    while (resto > 0) {
      const m = Math.min(resto, t.stack), it = first ? item : {...item, uid: newUid(), hist: [...item.hist]};
      first = false;
      Object.assign(it, {n: m, lugar: 'mochila', liga_a: liga}); delete it.ligaPend;
      bag.set(it.uid, it); dirty(room, it.uid); resto -= m;
    }
    return true;
  }
  if (inBag(bag) >= BAG_SIZE) return false;
  item.lugar = 'mochila'; item.liga_a = liga; delete item.ligaPend;
  bag.set(item.uid, item); dirty(room, item.uid);
  return true;
}

export function takeOne(room, owner, uid) {
  const bag = bagOf(room, owner), it = bag.get(uid);
  if (!it || it.lugar !== 'mochila') return null;
  if (it.n > 1) { it.n--; dirty(room, uid); return {...it, uid: newUid(), n: 1, hist: [...it.hist]}; }
  bag.delete(uid); gone(room, uid);
  return it;
}

// Saca n de un montón (o el objeto entero) como un solo objeto suelto.
export const partir = (it, n) => ({...it, uid: newUid(), n, st: {...it.st}, hist: [...(it.hist || [])]});
export function takeN(room, owner, uid, n) {
  const bag = bagOf(room, owner), it = bag.get(uid), hay = it?.n || 1;
  if (!it || it.lugar !== 'mochila' || !Number.isInteger(n) || n < 1 || n > hay) return null;
  if (n < hay) { it.n = hay - n; dirty(room, uid); return partir(it, n); }
  bag.delete(uid); gone(room, uid); return it;
}

const slotOk = (t, key) => t.slot === 'anillo' ? ['anillo', 'anillo1', 'anillo2'].includes(key) : t.slot === 'arma' ? key === 'arma' || key === 'arma2' : key === t.slot;
const at = (bag, key) => { for (const it of bag.values()) if (it.lugar === 'equipo:' + key) return it; return null; };

export function equip(room, owner, uid, slotKey) {
  const bag = bagOf(room, owner), it = bag.get(uid), t = it && TEMPLATES[it.tpl];
  if (!t || t.cat !== 'equipo' || !slotOk(t, slotKey)) return false;
  if (it.liga_a && it.liga_a !== owner) return false;
  let key = slotKey;
  if (key === 'anillo') key = !at(bag, 'anillo1') ? 'anillo1' : !at(bag, 'anillo2') ? 'anillo2' : 'anillo1';
  if (it.lugar === 'equipo:' + key) return true;
  const old = at(bag, key);
  if (old && it.lugar !== 'mochila' && inBag(bag) >= BAG_SIZE) return false;
  if (old) { old.lugar = 'mochila'; dirty(room, old.uid); }
  it.lugar = 'equipo:' + key;
  if (t.liga === 'al_equipar') it.liga_a = owner;
  dirty(room, uid);
  return true;
}

// Dos armas: intercambia la de la mano (arma) con la de reserva (arma2). Con una sola, la cambia de lugar.
export function cambiarArmas(room, owner) {
  const bag = bagOf(room, owner), a = at(bag, 'arma'), b = at(bag, 'arma2');
  if (!a && !b) return false;
  if (a) { a.lugar = 'equipo:arma2'; dirty(room, a.uid); }
  if (b) { b.lugar = 'equipo:arma'; dirty(room, b.uid); }
  return true;
}

export function unequip(room, owner, uid) {
  const bag = bagOf(room, owner), it = bag.get(uid);
  if (!it || !it.lugar.startsWith('equipo:') || inBag(bag) >= BAG_SIZE) return false;
  it.lugar = 'mochila'; dirty(room, uid);
  return true;
}

export function statsOf(room, owner) {
  const s = zero(), sets = {};
  for (const it of bagOf(room, owner).values()) {
    if (!it.lugar.startsWith('equipo:')) continue;
    for (const [k, v] of Object.entries(it.st || {})) s[k] += v;
    const set = TEMPLATES[it.tpl]?.set;
    if (set) sets[set] = (sets[set] || 0) + 1;
  }
  for (const [id, n] of Object.entries(sets)) for (const [need, b] of Object.entries(SETS[id].bonus)) if (n >= +need) for (const [k, v] of Object.entries(b)) s[k] += v;
  // armaduras de minerales: con 2 piezas del mismo mineral, su bonus chico (el efecto de 4 lo aplica el servidor de la plaza)
  for (const [m, n] of Object.entries(armDe(bagOf(room, owner).values()).n)) if (n >= 2) for (const [k, v] of Object.entries(MINERALES[m].dos)) s[k] += v;
  return s;
}

export const combatOf = (s) => ({
  maxHp: 5 + Math.min(3, Math.floor(s.agu / 6)),
  dmgBonus: Math.min(1, Math.floor(s.fue / 12)),
  crit: Math.min(0.25, s.cri * 0.01),
  speed: 1 + Math.min(0.15, s.agi * 0.005),
  energia: 100 + Math.min(50, (s.int || 0) * 3),
});

export function migrateLegacy(room, owner, kinds, {now = Date.now(), por = ''} = {}) {
  const serials = (room.serials ||= new Map());
  for (const k of kinds || []) {
    const id = LEGACY[k] || (TEMPLATES[k] ? k : null);
    const it = id && (rollItem(id, {now, por, serials}) || (LEGACY_FALLBACK[id] && rollItem(LEGACY_FALLBACK[id], {now, por, serials})));
    if (it) addItem(room, owner, it);
  }
}

// Lo que ve el navegador: nunca el owner (puede ser un correo), solo si está ligado.
export const pubItem = (it) => ({uid: it.uid, tpl: it.tpl, q: it.q, st: it.st, suf: it.suf, n: it.n, serie: it.serie, por: it.por, creado: it.creado, hist: it.hist, ligado: !!it.liga_a, lugar: it.lugar, fo: it.fo || 0, cal: it.cal || 0, nv: it.nv || 0});
