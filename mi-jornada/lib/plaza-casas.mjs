// Reglas de las casas dentro de la sala de la plaza. Módulo puro (sin red ni base de datos).
// Cada casa es un mapa 'casa:<id>'. Sus muebles son objetos del libro de su dueña o dueño, con lugar
// 'casa' (colocado, con pos [i, j, dir] y on para las lámparas), 'pared' o 'piso' (lo aplicado).
// Dentro de una casa las coordenadas van en unidades de 16 por casilla: x = i·16, y = j·16.
// Lo que cambia queda en room.casasSucias (registro de la casa) y en room.dirty (objetos): plaza-room.mjs los guarda.
import {TEMPLATES} from './plaza-catalog.mjs';
import {MUEBLES, createCasa, canPlace, isFree, cellsOf, tiendaDelDia} from './casa-core.mjs';
import {rollItem, bagOf, canAdd, addItem} from './plaza-items.mjs';

export const CASA_U = 16, CASA_W = 10, CASA_H = 10, PUERTA = [0, 6], CASA_MAX = 12, VETO_MS = 600000, SENTAR_R = 40;
// Lo que trae una casa nueva, ya colocado: [mueble, i, j, vista].
export const KIT = [['sofa_gato', 3, 0, 1], ['alfombra_gato', 3, 1, 0], ['lampara_gato', 6, 0, 0]];

export const isCasa = (map) => typeof map === 'string' && map.startsWith('casa:');
export const casaIdDe = (map) => (isCasa(map) ? map.slice(5) : null);
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
const int = (n) => (Number.isInteger(n) ? n : NaN);
const touch = (room, uid) => { room.dirty.add(uid); room.gone.delete(uid); };
const sucia = (room, casa) => room.casasSucias.add(casa.id);

// Registro limpio de una casa (lo que viene de la base se limpia igual que lo nuevo).
export function cleanCasa(x) {
  if (!x || typeof x !== 'object' || typeof x.id !== 'string' || typeof x.owner !== 'string' || !x.owner) return null;
  const likes = x.likes && typeof x.likes.day === 'string' && Array.isArray(x.likes.de) ? {day: x.likes.day, de: x.likes.de.filter((o) => typeof o === 'string').slice(0, 500)} : {day: '', de: []};
  // vetos: [[owner, hasta], ...] de quienes la dueña pidió que salieran; se guardan con la casa y nunca van al navegador.
  const vetos = Array.isArray(x.vetos) ? x.vetos.filter((v) => Array.isArray(v) && typeof v[0] === 'string' && Number.isFinite(v[1])).map(([o, t]) => [o, t]).slice(-200) : [];
  return {id: x.id, owner: x.owner, nombre: typeof x.nombre === 'string' && x.nombre ? x.nombre : 'Compañero', w: CASA_W, h: CASA_H, door: [...PUERTA],
    abierta: x.abierta !== false, corazones: Number.isInteger(x.corazones) && x.corazones >= 0 ? x.corazones : 0, likes, vetos, creada: Number.isFinite(x.creada) ? x.creada : 0};
}
export function registrar(room, casa) {
  const c = cleanCasa(casa);
  if (c) { room.casas.set(c.id, c); room.casaDe.set(c.owner, c.id); }
  return c;
}

// La casa de una persona; si no tiene, se crea con el kit de bienvenida colocado.
export function casaDe(room, owner, nombre, now) {
  let casa = room.casas.get(room.casaDe.get(owner));
  if (casa) { if (nombre && casa.nombre !== nombre) { casa.nombre = nombre; sucia(room, casa); } return casa; }
  let id; do id = newId(); while (room.casas.has(id));
  casa = registrar(room, {id, owner, nombre, abierta: true, corazones: 0, creada: now});
  sucia(room, casa);
  const bag = bagOf(room, owner);
  for (const [tpl, i, j, dir] of KIT) {
    const it = rollItem(tpl, {now, por: casa.nombre, serials: room.serials});
    if (!it) continue;
    Object.assign(it, {lugar: 'casa', pos: [i, j, dir], hist: ['regalo de bienvenida']});
    bag.set(it.uid, it); touch(room, it.uid);
  }
  return casa;
}

// La cuadrícula de casa-core con los muebles colocados (para choques, caminos y asientos).
export function gridDe(room, casa) {
  const g = createCasa({w: casa.w, h: casa.h, door: casa.door});
  for (const it of bagOf(room, casa.owner).values()) {
    if (it.lugar === 'casa' && MUEBLES[it.tpl] && Array.isArray(it.pos)) g.items.set(it.uid, {uid: it.uid, tpl: it.tpl, i: it.pos[0], j: it.pos[1], dir: it.pos[2] & 3});
  }
  return g;
}
export const pubMueble = (it) => ({uid: it.uid, tpl: it.tpl, i: it.pos[0], j: it.pos[1], dir: it.pos[2] & 3, on: !!it.on, serie: it.serie, por: it.por});
export function estilo(room, casa) {
  let pared = null, piso = null;
  for (const it of bagOf(room, casa.owner).values()) { if (it.lugar === 'pared') pared = it.tpl; else if (it.lugar === 'piso') piso = it.tpl; }
  return {pared, piso};
}
// Lo que ve el navegador de una casa: nunca el owner.
export function pubCasa(room, casa) {
  const muebles = [...bagOf(room, casa.owner).values()].filter((it) => it.lugar === 'casa' && MUEBLES[it.tpl] && Array.isArray(it.pos)).map(pubMueble);
  return {id: casa.id, nombre: casa.nombre, w: casa.w, h: casa.h, door: casa.door, abierta: casa.abierta, corazones: casa.corazones, ...estilo(room, casa), muebles};
}

const gente = (room, casa) => [...room.players.values()].filter((p) => p.map === 'casa:' + casa.id);
// La tuya primero; después las abiertas, con más gente y más corazones arriba.
export function listaCasas(room, owner) {
  const n = new Map();
  for (const p of room.players.values()) if (isCasa(p.map)) n.set(p.map.slice(5), (n.get(p.map.slice(5)) || 0) + 1);
  const mia = room.casaDe.get(owner);
  return [...room.casas.values()].filter((c) => c.id === mia || c.abierta)
    .map((c) => ({id: c.id, nombre: c.nombre, n: n.get(c.id) || 0, corazones: c.corazones, abierta: c.abierta, mia: c.id === mia}))
    .sort((a, b) => b.mia - a.mia || b.n - a.n || b.corazones - a.corazones || a.nombre.localeCompare(b.nombre)).slice(0, 60);
}

// ¿Por qué no puede entrar? null si puede: 'cerrada', 'vetado' o 'llena'.
export function noEntra(room, casa, owner, now) {
  if (casa.owner === owner) return null;
  if (!casa.abierta) return 'cerrada';
  if (casa.vetos.some(([o, t]) => o === owner && t > now)) return 'vetado';
  return gente(room, casa).filter((p) => p.owner !== owner).length >= CASA_MAX ? 'llena' : null;
}
// Le cierra la casa a esa persona por VETO_MS; queda en el registro de la casa (sobrevive a que la sala se duerma).
export function vetar(room, casa, owner, now) {
  casa.vetos = [...casa.vetos.filter(([o, t]) => o !== owner && t > now), [owner, now + VETO_MS]];
  sucia(room, casa);
}

// Se puede pisar: dentro del cuarto, sin mueble (las alfombras se pisan).
export function pisable(room, casa, x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0) return false;
  return isFree(gridDe(room, casa), Math.floor(x / CASA_U), Math.floor(y / CASA_U));
}

// La dueña coloca un mueble de su mochila. blocked: casillas donde hay gente parada.
export function poner(room, casa, uid, i, j, dir, blocked = []) {
  const it = bagOf(room, casa.owner).get(uid);
  if (!it || it.lugar !== 'mochila' || !MUEBLES[it.tpl]) return null;
  const m = {uid, tpl: it.tpl, i: int(i), j: int(j), dir: int(dir) & 3};
  if (!canPlace(gridDe(room, casa), m, null, blocked)) return null;
  Object.assign(it, {lugar: 'casa', pos: [m.i, m.j, m.dir]}); delete it.on;
  touch(room, uid);
  return pubMueble(it);
}
export function mover(room, casa, uid, i, j, dir, blocked = []) {
  const it = bagOf(room, casa.owner).get(uid);
  if (!it || it.lugar !== 'casa') return null;
  const m = {uid, tpl: it.tpl, i: int(i), j: int(j), dir: int(dir) & 3};
  if (!canPlace(gridDe(room, casa), m, uid, blocked)) return null;
  it.pos = [m.i, m.j, m.dir]; touch(room, uid);
  return pubMueble(it);
}
// Devuelve el objeto (ya en la mochila), 'full' o null.
export function quitar(room, casa, uid) {
  const it = bagOf(room, casa.owner).get(uid);
  if (!it || it.lugar !== 'casa') return null;
  if (!canAdd(room, casa.owner, it.tpl)) return 'full';
  it.lugar = 'mochila'; delete it.pos; delete it.on; touch(room, uid);
  return it;
}
// Aplica una pared o un suelo de la mochila; el que estaba vuelve a la mochila (es un cambio, siempre cabe).
export function pintar(room, casa, uid) {
  const bag = bagOf(room, casa.owner), it = bag.get(uid), c = it && TEMPLATES[it.tpl]?.casa;
  if (!it || it.lugar !== 'mochila' || !(c?.pared || c?.piso)) return null;
  const k = c.pared ? 'pared' : 'piso';
  for (const o of bag.values()) if (o.lugar === k) { o.lugar = 'mochila'; touch(room, o.uid); }
  it.lugar = k; touch(room, uid);
  return estilo(room, casa);
}
export function despintar(room, casa, k) {
  const it = [...bagOf(room, casa.owner).values()].find((o) => o.lugar === k && (k === 'pared' || k === 'piso'));
  if (!it) return null;
  if (!canAdd(room, casa.owner, it.tpl)) return 'full';
  it.lugar = 'mochila'; touch(room, it.uid);
  return estilo(room, casa);
}
// Prende o apaga una lámpara: devuelve el estado nuevo o null.
export function prender(room, casa, uid) {
  const it = bagOf(room, casa.owner).get(uid);
  if (!it || it.lugar !== 'casa' || !MUEBLES[it.tpl]?.luz) return null;
  it.on = !it.on; touch(room, uid);
  return it.on;
}
// Casilla de un asiento, cerca y desocupada: devuelve [x, y] (centro de la casilla) o null.
export function asiento(room, casa, uid, i, j, p) {
  const it = bagOf(room, casa.owner).get(uid);
  if (!it || it.lugar !== 'casa' || !MUEBLES[it.tpl]?.sentar || !Number.isInteger(i) || !Number.isInteger(j)) return null;
  const m = gridDe(room, casa).items.get(uid);
  if (!cellsOf(m).some(([a, b]) => a === i && b === j)) return null;
  const x = i * CASA_U + CASA_U / 2, y = j * CASA_U + CASA_U / 2;
  if (Math.hypot(p.x - x, p.y - y) > SENTAR_R) return null;
  if (gente(room, casa).some((q) => q !== p && q.sit && q.x === x && q.y === y)) return null;
  return [x, y];
}
// ¿Sigue habiendo un asiento debajo de quien está sentada?
export function sobreAsiento(room, casa, p) {
  const g = gridDe(room, casa), i = Math.floor(p.x / CASA_U), j = Math.floor(p.y / CASA_U);
  for (const m of g.items.values()) if (MUEBLES[m.tpl].sentar && cellsOf(m).some(([a, b]) => a === i && b === j)) return true;
  return false;
}
// Un corazón al día por persona y casa; nunca a la propia. Devuelve el total nuevo o null.
export function darCorazon(room, casa, owner, day) {
  if (owner === casa.owner) return null;
  if (casa.likes.day !== day) casa.likes = {day, de: []};
  if (casa.likes.de.includes(owner)) return null;
  casa.likes.de.push(owner); casa.corazones++; sucia(room, casa);
  return casa.corazones;
}
// Comprar en la tienda del día: devuelve el objeto nuevo, o 'agotado', 'falta' o 'full'.
export function comprar(room, owner, f, tpl, day, nombre, now) {
  const t = TEMPLATES[tpl], hoy = tiendaDelDia(day);
  if (!t || t.cat !== 'hogar' || ![...hoy.muebles, ...hoy.paredes, ...hoy.suelos].includes(tpl)) return 'agotado';
  if (f.coins < t.costo) return 'falta';
  if (!canAdd(room, owner, tpl)) return 'full';
  const it = rollItem(tpl, {now, por: nombre, serials: room.serials});
  if (!it || !addItem(room, owner, it)) return 'full';
  it.hist = ['comprado en la tienda'];
  f.coins -= t.costo;
  return it;
}
