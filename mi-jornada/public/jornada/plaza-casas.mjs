// Reglas de las casas dentro de la sala de la plaza. Módulo puro (sin red ni base de datos).
// Cada casa es un mapa 'casa:<id>'. Sus muebles son objetos del libro de su dueña o dueño, con lugar
// 'casa' (colocado, con pos [i, j, dir] y on para las lámparas), 'pared' o 'piso' (lo aplicado).
// Dentro de una casa las coordenadas van en unidades de 16 por casilla: x = i·16, y = j·16.
// Lo que cambia queda en room.casasSucias (registro de la casa) y en room.dirty (objetos): plaza-room.mjs los guarda.
import {TEMPLATES} from './plaza-catalog.mjs';
import {MUEBLES, createCasa, canPlace, isFree, cellsOf, tiendaDelDia, encimaDe, esAlfombra, formaDe, VANO, PLANOS, planoDe, vueltaDe, mismoNivel, hayCasilla, pasa} from './casa-core.mjs';
import {rollItem, bagOf, canAdd, addItem} from './plaza-items.mjs';

export const CASA_U = 16, CASA_W = 6, CASA_H = 6, CASA_MAX = 12, VETO_MS = 600000, SENTAR_R = 40;
// La puerta: dos casillas al frente, al medio.
export const PUERTA = [[2, 5], [3, 5]];
// Una casa nueva viene vacía: solo la cama de campamento de regalo, al medio, y los básicos en la mochila.
export const REGALO = ['cama_campamento', 0, 1, 0];
export const BASICOS = ['mesa', 'silla', 'repisa', 'baul', 'lampara_mesa', 'tazon', 'planta_chica', 'alfombra_basica', 'cuadro'];
// Arreglos que se hacen una sola vez en las casas que ya existían (el nombre queda en casa.arreglos).
export const ARREGLOS = ['puerta', 'cama', 'basicos', 'paredes', 'vacia', 'sala6'];
// La ampliación: lo que cuesta cada una (la primera, la segunda). La obra queda lista al cambiar el día.
export const PRECIOS_AMPLIAR = [600, 1200];
// El kit gato que traían de regalo las primeras casas: ahora es solo de la tienda, así que esos regalos salen.
export const KIT_VIEJO = ['sofa_gato', 'alfombra_gato', 'lampara_gato'];

export const isCasa = (map) => typeof map === 'string' && map.startsWith('casa:');
export const casaIdDe = (map) => (isCasa(map) ? map.slice(5) : null);
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
const int = (n) => (Number.isInteger(n) ? n : NaN);
const touch = (room, uid) => { room.dirty.add(uid); room.gone.delete(uid); };
const sucia = (room, casa) => room.casasSucias.add(casa.id);
const borrar = (room, bag, uid) => { bag.delete(uid); (room.gone ||= new Set()).add(uid); room.dirty?.delete(uid); };
// Dónde aparece quien entra: al medio de la puerta.
export const entradaDe = (casa) => [casa.door.reduce((a, [i]) => a + i, 0) / casa.door.length * CASA_U + CASA_U / 2, casa.door[0][1] * CASA_U + CASA_U / 2];

// Registro limpio de una casa (lo que viene de la base se limpia igual que lo nuevo).
export function cleanCasa(x) {
  if (!x || typeof x !== 'object' || typeof x.id !== 'string' || typeof x.owner !== 'string' || !x.owner) return null;
  const likes = x.likes && typeof x.likes.day === 'string' && Array.isArray(x.likes.de) ? {day: x.likes.day, de: x.likes.de.filter((o) => typeof o === 'string').slice(0, 500)} : {day: '', de: []};
  // vetos: [[owner, hasta], ...] de quienes la dueña pidió que salieran; se guardan con la casa y nunca van al navegador.
  const vetos = Array.isArray(x.vetos) ? x.vetos.filter((v) => Array.isArray(v) && typeof v[0] === 'string' && Number.isFinite(v[1])).map(([o, t]) => [o, t]).slice(-200) : [];
  const arreglos = Array.isArray(x.arreglos) ? x.arreglos.filter((a) => ARREGLOS.includes(a)) : [];
  const nivel = Number.isInteger(x.nivel) && x.nivel >= 0 && x.nivel <= 2 ? x.nivel : 0;
  const obra = x.obra && Number.isInteger(x.obra.nivel) && x.obra.nivel === nivel + 1 && typeof x.obra.dia === 'string' ? {nivel: x.obra.nivel, dia: x.obra.dia} : null;
  const plano = nivel === 0 && Object.hasOwn(PLANOS, x.plano || '') ? x.plano : 'cuadrada';     // sin plano guardado: la pieza de siempre
  // si el plano guardado ya no existe, la casa vuelve a la cuadrada y sus cosas se acomodan al entrar (ver arreglar)
  const reacomodar = x.reacomodar === true || (typeof x.plano === 'string' && x.plano !== plano);
  return {id: x.id, owner: x.owner, nombre: typeof x.nombre === 'string' && x.nombre ? x.nombre : 'Compañero', ...forma(nivel, plano), plano, ...(reacomodar ? {reacomodar} : {}), porElegir: x.porElegir === true, nivel, obra, estreno: x.estreno === true,
    abierta: x.abierta !== false, corazones: Number.isInteger(x.corazones) && x.corazones >= 0 ? x.corazones : 0, likes, vetos, creada: Number.isFinite(x.creada) ? x.creada : 0,
    bienvenida: x.bienvenida === true, arreglos: [...new Set(arreglos)]};
}
// Lo de la forma que va en el registro de la casa (medidas, puerta, muros, ventanas, piezas): sale del plano; una casa
// ampliada tiene la suya (la cuadrada de siempre con más piezas al lado).
function forma(nivel, plano = 'cuadrada') {
  if (nivel) { const f = formaDe(nivel); return {w: f.w, h: CASA_H, door: PUERTA.map((c) => [...c]), muros: f.muros, ventanas: f.ventanas, piezas: f.piezas}; }
  const {w, h, door, muros, ventanas, piezas} = createCasa({plano});
  return {w, h, door, muros, ventanas, piezas};
}
// La cuadrícula de la casa sin nada puesto.
const vacia = (casa) => createCasa(casa.nivel ? {w: casa.w, h: casa.h, door: casa.door, muros: casa.muros, ventanas: casa.ventanas, piezas: casa.piezas} : {plano: casa.plano});
export function registrar(room, casa) {
  const c = cleanCasa(casa);
  if (c) { room.casas.set(c.id, c); room.casaDe.set(c.owner, c.id); }
  return c;
}

// La casa de una persona; si no tiene, se crea vacía, con la cama de campamento colocada y los básicos en la mochila.
export function casaDe(room, owner, nombre, now) {
  let casa = room.casas.get(room.casaDe.get(owner));
  if (casa) { if (nombre && casa.nombre !== nombre) { casa.nombre = nombre; sucia(room, casa); } return casa; }
  let id; do id = newId(); while (room.casas.has(id));
  casa = registrar(room, {id, owner, nombre, abierta: true, corazones: 0, creada: now, arreglos: ARREGLOS, porElegir: true});
  sucia(room, casa);
  const bag = bagOf(room, owner), [tpl, i, j, dir] = REGALO, cama = rollItem(tpl, {now, por: casa.nombre, serials: room.serials});
  if (cama) { Object.assign(cama, {lugar: 'casa', pos: [i, j, dir], hist: ['regalo de bienvenida']}); bag.set(cama.uid, cama); touch(room, cama.uid); }
  darBasicos(room, owner, casa.nombre, now, BASICOS);
  return casa;
}
// Los básicos a la mochila, los que quepan. Devuelve true si cupieron todos.
function darBasicos(room, owner, por, now, tpls) {
  let todos = true;
  for (const tpl of tpls) {
    const it = canAdd(room, owner, tpl) && rollItem(tpl, {now, por, serials: room.serials});
    if (!it || !addItem(room, owner, it)) { todos = false; continue; }
    it.hist = ['regalo de bienvenida']; touch(room, it.uid);
  }
  return todos;
}
// Arreglos de una sola vez para las casas que ya existían. La puerta se arregla con cualquiera que entre; lo que toca la
// mochila o las monedas, solo cuando entra la dueña o el dueño (f = su perfil, con las monedas).
export function arreglar(room, casa, f, now = 0, dia = '') {
  const hecho = (k) => { casa.arreglos.push(k); sucia(room, casa); };
  if (dia) terminarObra(room, casa, dia);
  if (casa.reacomodar) { delete casa.reacomodar; if (!casa.nivel) acomodar(room, casa); sucia(room, casa); }
  const bag = bagOf(room, casa.owner);
  if (!casa.arreglos.includes('puerta')) { despejarPuerta(room, casa); hecho('puerta'); }
  if (!casa.arreglos.includes('sala6')) { achicar(room, casa); hecho('sala6'); }
  if (!f) return;
  if (!casa.arreglos.includes('cama')) {
    const tiene = [...bag.values()].some((it) => it.tpl === REGALO[0]);
    if (tiene || darBasicos(room, casa.owner, casa.nombre, now, [REGALO[0]])) hecho('cama');
  }
  if (!casa.arreglos.includes('basicos')) {
    const faltan = BASICOS.filter((tpl) => ![...bag.values()].some((it) => it.tpl === tpl));
    if (darBasicos(room, casa.owner, casa.nombre, now, faltan)) hecho('basicos');
  }
  if (!casa.arreglos.includes('paredes')) {
    for (const it of [...bag.values()]) if (TEMPLATES[it.tpl]?.retirado) { f.coins += TEMPLATES[it.tpl].costo; borrar(room, bag, it.uid); }
    hecho('paredes');
  }
  if (!casa.arreglos.includes('vacia')) {
    const g = gridDe(room, casa), regalo = (it) => KIT_VIEJO.includes(it.tpl) && it.hist?.includes('regalo de bienvenida');
    for (const it of [...bag.values()].filter(regalo)) {
      if (g.items.has(it.uid)) for (const o of encimaDe(g, it.uid)) { const x = bag.get(o.uid); if (!x || regalo(x)) continue; x.lugar = 'mochila'; delete x.pos; delete x.sobre; delete x.on; touch(room, x.uid); }
      borrar(room, bag, it.uid);
    }
    const cama = [...bag.values()].find((it) => it.tpl === REGALO[0] && it.lugar === 'mochila'), [, i, j, dir] = REGALO;
    if (cama && canPlace(gridDe(room, casa), {uid: cama.uid, tpl: cama.tpl, i, j, dir}, cama.uid)) { cama.lugar = 'casa'; cama.pos = [i, j, dir]; touch(room, cama.uid); }
    hecho('vacia');
  }
}
// La sala pasó de 10 x 10 a 6 x 6: se vuelve a armar la pieza en orden (alfombras, muebles, lo de encima, lo colgado) y lo
// que ya no cabe (fuera de la pieza, en la puerta, en la ventana o sobre algo que se fue) vuelve a la mochila.
function achicar(room, casa) {
  const g = gridDe(room, casa), bag = bagOf(room, casa.owner), nueva = vacia(casa);
  const orden = (m) => (m.muro ? 3 : m.sobre ? 2 : esAlfombra(m.tpl) ? 0 : 1);
  for (const m of [...g.items.values()].sort((a, b) => orden(a) - orden(b))) {
    if (canPlace(nueva, m, m.uid)) { nueva.items.set(m.uid, m); continue; }
    const x = bag.get(m.uid); x.lugar = 'mochila'; delete x.pos; delete x.sobre; delete x.on; delete x.muro; touch(room, x.uid);
  }
}
// Lo que tape la puerta nueva se corre a la casilla libre más cercana con la misma vista; si no cabe en ninguna, a la mochila.
function despejarPuerta(room, casa) {
  const g = gridDe(room, casa), bag = bagOf(room, casa.owner);
  for (const m of [...g.items.values()]) {
    if (m.sobre || m.muro || esAlfombra(m.tpl) || !cellsOf(m).some(([a, b]) => casa.door.some(([i, j]) => a === i && b === j))) continue;
    const lugares = [];
    for (let i = 0; i < casa.w; i++) for (let j = 0; j < casa.h; j++) lugares.push([Math.hypot(i - m.i, j - m.j), i, j]);
    lugares.sort((a, b) => a[0] - b[0]);
    const libre = lugares.find(([, i, j]) => canPlace(g, {...m, i, j}, m.uid)), it = bag.get(m.uid);
    if (libre) { m.i = libre[1]; m.j = libre[2]; it.pos = [m.i, m.j, m.dir]; touch(room, it.uid); continue; }
    for (const o of [m, ...encimaDe(g, m.uid)]) { const x = bag.get(o.uid); x.lugar = 'mochila'; delete x.pos; delete x.sobre; delete x.on; touch(room, x.uid); g.items.delete(o.uid); }
  }
}

// La cuadrícula de casa-core con los muebles colocados (para choques, caminos y asientos).
export function gridDe(room, casa) {
  const g = vacia(casa);
  for (const it of bagOf(room, casa.owner).values()) if (puesto(it)) g.items.set(it.uid, enGrid(it));
  return g;
}
// Un mueble en la pieza guarda pos [i, j, vista]; si está encima de una mesa, además sobre {uid, k}; si cuelga, muro {lado, k}.
const puesto = (it) => it.lugar === 'casa' && MUEBLES[it.tpl] && Array.isArray(it.pos);
const enGrid = (it) => (it.muro ? {uid: it.uid, tpl: it.tpl, muro: it.muro.lado, k: it.muro.k, ...(it.muro.p ? {p: it.muro.p} : {})}
  : it.sobre ? {uid: it.uid, tpl: it.tpl, sobre: {...it.sobre}, dir: it.pos[2] & 3} : {uid: it.uid, tpl: it.tpl, i: it.pos[0], j: it.pos[1], dir: it.pos[2] & 3});
export const pubMueble = (it) => ({...enGrid(it), ...(it.muro ? {} : {dir: (it.pos[2] | 0) & 3}), on: !!it.on, serie: it.serie, por: it.por});
// El lugar que pide el navegador: {i, j, dir}, {sobre: {uid, k}, dir} o {muro, k}. Devuelve el mueble para canPlace.
function lugarDe(uid, tpl, l) {
  if (l?.muro) return {uid, tpl, muro: String(l.muro), k: int(l.k), ...(l.muro !== 'f' && l.p != null && l.p !== 0 ? {p: int(l.p)} : {})};
  if (l?.sobre) return {uid, tpl, sobre: {uid: String(l.sobre.uid || ''), k: int(l.sobre.k)}, dir: int(l.dir) & 3};
  return {uid, tpl, i: int(l?.i), j: int(l?.j), dir: int(l?.dir) & 3};
}
function guardarLugar(it, m) {
  delete it.sobre; delete it.muro;
  if (m.muro) { it.muro = {lado: m.muro, k: m.k, ...(m.p ? {p: m.p} : {})}; it.pos = [0, 0, 0]; }
  else if (m.sobre) { it.sobre = {...m.sobre}; it.pos = [0, 0, m.dir]; }
  else it.pos = [m.i, m.j, m.dir];
}
// Papel y piso de una pieza (sin pieza guardada, el objeto aplicado es de la sala).
const piezaIt = (it) => it.pieza || 0;
export function estilo(room, casa, p = 0) {
  let pared = null, piso = null;
  for (const it of bagOf(room, casa.owner).values()) if (piezaIt(it) === p) { if (it.lugar === 'pared') pared = it.tpl; else if (it.lugar === 'piso') piso = it.tpl; }
  return {pared, piso};
}
export const estilos = (room, casa) => casa.piezas.map((_, p) => estilo(room, casa, p));
// Lo que ve el navegador de una casa: nunca el owner.
export function pubCasa(room, casa) {
  const muebles = [...bagOf(room, casa.owner).values()].filter(puesto).map(pubMueble);
  return {id: casa.id, nombre: casa.nombre, w: casa.w, h: casa.h, door: casa.door, abierta: casa.abierta, corazones: casa.corazones, ...estilo(room, casa), muebles,
    plano: casa.plano, nivel: casa.nivel, muros: casa.muros, ventanas: casa.ventanas, piezas: casa.piezas, estilos: estilos(room, casa), obra: !!casa.obra};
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

// La dueña coloca un mueble de su mochila (o de la caja de la mudanza) en un lugar ({i, j, dir}, {sobre, dir} o {muro, k}). blocked: casillas con gente parada.
export function poner(room, casa, uid, lugar, blocked = []) {
  const it = bagOf(room, casa.owner).get(uid);
  if (!it || (it.lugar !== 'mochila' && it.lugar !== 'caja') || !MUEBLES[it.tpl]) return null;
  const m = lugarDe(uid, it.tpl, lugar);
  if (!canPlace(gridDe(room, casa), m, null, blocked)) return null;
  it.lugar = 'casa'; guardarLugar(it, m); delete it.on;
  touch(room, uid);
  return pubMueble(it);
}
// Mueve un mueble que ya está en la pieza; lo que tiene encima se va con él (guarda su mesa y su hoyo).
export function mover(room, casa, uid, lugar, blocked = []) {
  const it = bagOf(room, casa.owner).get(uid);
  if (!it || it.lugar !== 'casa') return null;
  const g = gridDe(room, casa), m = lugarDe(uid, it.tpl, lugar);
  if ((m.sobre || m.muro) && encimaDe(g, uid).length) return null;          // una mesa con cosas no va encima de otra
  if (!canPlace(g, m, uid, blocked)) return null;
  guardarLugar(it, m); touch(room, uid);
  return pubMueble(it);
}
// Guarda un mueble y lo que tenga encima: devuelve la lista (ya en la mochila), 'full' si no cabe todo, o null.
export function quitar(room, casa, uid) {
  const bag = bagOf(room, casa.owner), it = bag.get(uid);
  if (!it || it.lugar !== 'casa') return null;
  const todos = [it, ...encimaDe(gridDe(room, casa), uid).map((o) => bag.get(o.uid))];
  if (!canAdd(room, casa.owner, it.tpl, todos.length)) return 'full';
  for (const x of todos) { x.lugar = 'mochila'; delete x.pos; delete x.on; delete x.sobre; delete x.muro; touch(room, x.uid); }
  return todos;
}
// Aplica una pared o un suelo de la mochila; el que estaba vuelve a la mochila (es un cambio, siempre cabe).
// p: la pieza (0 = la sala). Devuelve lo que ve la pieza ({pared, piso}), con p y los estilos de todas.
const piezaOk = (casa, p) => Number.isInteger(p) && p >= 0 && p < casa.piezas.length;
const cuarto = (room, casa, p) => ({...estilo(room, casa, p), p, estilos: estilos(room, casa)});
export function pintar(room, casa, uid, p = 0) {
  const bag = bagOf(room, casa.owner), it = bag.get(uid), c = it && TEMPLATES[it.tpl]?.casa;
  if (!piezaOk(casa, p) || !it || it.lugar !== 'mochila' || !(c?.pared || c?.piso)) return null;
  const k = c.pared ? 'pared' : 'piso';
  for (const o of bag.values()) if (o.lugar === k && piezaIt(o) === p) { o.lugar = 'mochila'; delete o.pieza; touch(room, o.uid); }
  it.lugar = k; if (p) it.pieza = p; else delete it.pieza; touch(room, uid);
  return cuarto(room, casa, p);
}
export function despintar(room, casa, k, p = 0) {
  if (!piezaOk(casa, p)) return null;
  const it = [...bagOf(room, casa.owner).values()].find((o) => o.lugar === k && (k === 'pared' || k === 'piso') && piezaIt(o) === p);
  if (!it) return null;
  if (!canAdd(room, casa.owner, it.tpl)) return 'full';
  it.lugar = 'mochila'; delete it.pieza; touch(room, it.uid);
  return cuarto(room, casa, p);
}
// Pagarle a Tito la próxima pieza: null si se anotó la obra, o 'max' (ya está completa), 'obra' (hay una en curso) o 'falta'.
export function ampliar(room, casa, f, dia) {
  if (casa.plano !== 'cuadrada') return 'plano';
  if (casa.nivel >= PRECIOS_AMPLIAR.length) return 'max';
  if (casa.obra) return 'obra';
  const precio = PRECIOS_AMPLIAR[casa.nivel];
  if (!f || f.coins < precio) return 'falta';
  f.coins -= precio; casa.obra = {nivel: casa.nivel + 1, dia}; sucia(room, casa);
  return null;
}
// Si la obra ya está lista (cambió el día), la casa crece. Lo colgado en el vano que se abre vuelve a la mochila.
export function terminarObra(room, casa, dia) {
  if (!casa.obra || !(dia > casa.obra.dia)) return false;
  const ult = casa.piezas.length - 1;
  for (const it of bagOf(room, casa.owner).values()) {
    if (it.lugar !== 'casa' || it.muro?.lado !== 'd' || (it.muro.p || 0) !== ult || !VANO.includes(it.muro.k)) continue;
    it.lugar = 'mochila'; delete it.pos; delete it.muro; delete it.on; touch(room, it.uid);
  }
  Object.assign(casa, forma(casa.obra.nivel), {nivel: casa.obra.nivel, obra: null, estreno: true});
  sucia(room, casa);
  return true;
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
  if (!mismoNivel(casa, [Math.floor(p.x / CASA_U), Math.floor(p.y / CASA_U)], [i, j])) return null;   // desde abajo no se llega al altillo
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

// ── la mudanza ──
// Cambia el plano de la casa. Lo que ya estaba queda en su misma casilla si ahí cabe; lo demás busca la casilla libre más
// cercana sin dejar a nadie encerrado, y lo que de verdad no cabe va a la caja de la mudanza (lugar 'caja': no ocupa la
// mochila y se saca desde Decorar). Lo de encima de una mesa se va con su mesa. La pared y el piso siguen puestos.
// Devuelve {cambio, caja} (cuántas cosas quedaron en la caja) o por qué no: 'nada' (ese plano no existe) o 'ampliada'.
export function mudar(room, casa, plano) {
  if (!Object.hasOwn(PLANOS, plano)) return 'nada';
  if (casa.nivel || casa.obra) return 'ampliada';
  if (casa.porElegir) { casa.porElegir = false; sucia(room, casa); }
  if (plano === casa.plano) return {cambio: false, caja: 0};
  Object.assign(casa, forma(0, plano), {plano}); sucia(room, casa);
  return {cambio: true, caja: acomodar(room, casa)};
}
// Vuelve a armar lo puesto en la forma que la casa tiene ahora. Devuelve cuántas cosas quedaron en la caja.
function acomodar(room, casa) {
  const bag = bagOf(room, casa.owner), antes = [...gridDe(room, casa).items.values()];
  const g = vacia(casa), {pasos} = planoDe(casa.plano), poner = (m) => g.items.set(m.uid, m), sinLugar = [];
  // 1. cada cosa del piso en su misma casilla
  const piso = antes.filter((m) => !m.sobre && !m.muro).sort((a, b) => esAlfombra(b.tpl) - esAlfombra(a.tpl));
  for (const m of piso) if (canPlace(g, m)) poner(m); else sinLugar.push(m);
  // 2. ni el frente de la puerta ni los peldaños quedan tapados
  const tapa = ([i, j]) => [...g.items.values()].find((m) => !esAlfombra(m.tpl) && cellsOf(m).some(([a, b]) => a === i && b === j));
  for (const grupo of pasos) if (grupo.every(tapa)) { const m = tapa(grupo[0]); g.items.delete(m.uid); sinLugar.unshift(m); }
  // 3. lo que no cupo, a la casilla libre más cercana (con la misma vista) que no tape esos pasos ni corte el camino
  const dePaso = new Set(pasos.flat().map(String));
  const alcanzadas = () => {
    const visto = new Set(casa.door.map(String)), cola = casa.door.map((c) => [...c]);
    for (const [i, j] of cola) for (const c of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!visto.has(String(c)) && isFree(g, ...c) && pasa(g, [i, j], c)) { visto.add(String(c)); cola.push(c); }
    return visto;
  };
  for (const m of sinLugar) {
    const rug = esAlfombra(m.tpl), lugares = [], libres = rug ? null : alcanzadas();
    for (let i = 0; i < casa.w; i++) for (let j = 0; j < casa.h; j++) if (hayCasilla(g, i, j)) lugares.push([Math.hypot(i - m.i, j - m.j), i, j]);
    lugares.sort((a, b) => a[0] - b[0]);
    for (const [, i, j] of lugares) {
      const n = {...m, i, j};
      if (!canPlace(g, n)) continue;
      if (rug) { poner(n); break; }
      const celdas = cellsOf(n).map(String);
      if (celdas.some((c) => dePaso.has(c))) continue;
      poner(n);
      if (alcanzadas().size >= libres.size - celdas.filter((c) => libres.has(c)).length) break;
      g.items.delete(n.uid);
    }
  }
  // 4. lo de encima sigue a su mueble; lo colgado, al mismo lugar del muro o al hueco libre más cercano de ese muro
  for (const m of antes.filter((x) => x.sobre)) if (canPlace(g, m)) poner(m);
  for (const m of antes.filter((x) => x.muro)) {
    const hueco = canPlace(g, m) ? m : vueltaDe(g).map(([muro, k]) => ({uid: m.uid, tpl: m.tpl, muro, k})).filter((n) => canPlace(g, n))
      .sort((a, b) => (a.muro !== m.muro) - (b.muro !== m.muro) || Math.abs(a.k - m.k) - Math.abs(b.k - m.k))[0];
    if (hueco) poner(hueco);
  }
  // 5. se anota: lo que quedó puesto y lo que se fue a la caja
  let caja = 0;
  for (const m of antes) {
    const it = bag.get(m.uid), n = g.items.get(m.uid);
    if (!n) { caja++; it.lugar = 'caja'; delete it.pos; delete it.on; delete it.sobre; delete it.muro; touch(room, it.uid); }
    else if (n !== m) { guardarLugar(it, n); touch(room, it.uid); }
  }
  return caja;
}
