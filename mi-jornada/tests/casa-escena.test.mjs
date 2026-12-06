// Lo puro de la pieza 3D: de casilla a mundo, la noche según la hora de Chile y el reparto de las luces de las lámparas.
import test from 'node:test'; import assert from 'node:assert/strict';
import {aMundo, esNoche, lucesCercanas, LUCES} from '../public/jornada/casa/escena.js';
import {CASILLA} from '../public/jornada/casa/muebles3d.js';

const cerca = (a, b) => Math.abs(a - b) < 1e-9;

test('aMundo: la casilla (0, 0) es el centro de la esquina del fondo a la izquierda', () => {
  const p = aMundo(0, 0);
  assert.ok(cerca(p.x, -3 * CASILLA + CASILLA / 2) && cerca(p.z, -3 * CASILLA + CASILLA / 2), JSON.stringify(p));
  const q = aMundo(5, 5);
  assert.ok(cerca(q.x, 3 * CASILLA - CASILLA / 2) && cerca(q.z, 3 * CASILLA - CASILLA / 2), 'la (5, 5) es la esquina de adelante a la derecha');
  const m = aMundo(2.5, 5);
  assert.ok(cerca(m.x, 0), 'al medio de la puerta, x = 0');
});

test('esNoche: de 20:00 a 6:59 de Chile es de noche; a las 7:00 ya es de día', () => {
  assert.equal(esNoche(new Date('2026-12-05T20:00:00-03:00')), true);
  assert.equal(esNoche(new Date('2026-12-06T06:59:00-03:00')), true);
  assert.equal(esNoche(new Date('2026-12-06T07:00:00-03:00')), false);
  assert.equal(esNoche(new Date('2026-12-06T13:00:00-03:00')), false);
  assert.equal(esNoche(new Date('2026-07-06T19:59:00-04:00')), false, 'en invierno Chile va a UTC-4');
  assert.equal(esNoche(new Date('2026-07-06T20:00:00-04:00')), true);
});

test('con 6 lámparas prendidas, las 4 luces van a las más cercanas a la cámara', () => {
  assert.equal(LUCES, 4);
  const cam = {x: 0, z: 6};
  const lamparas = [['a', -2.5, -2.5], ['b', 0, 2.5], ['c', 2.4, -2.5], ['d', 1, 1], ['e', -1, 2], ['f', 0, -2.9]].map(([uid, x, z]) => ({uid, x, z}));
  assert.deepEqual(lucesCercanas(lamparas, cam), ['b', 'e', 'd', 'c']);
  assert.deepEqual(lucesCercanas(lamparas.slice(0, 2), cam), ['b', 'a'], 'con menos de 4, todas');
  assert.deepEqual(lucesCercanas([], cam), []);
});

// ── qué hace un toque en la pieza (casa/toques.js) ──
import {queHace} from '../public/jornada/casa/toques.js';
const pieza = (muebles) => ({w: 10, h: 10, door: [[4, 9], [5, 9]], muebles});
const MUE = [
  {uid: 'lam', tpl: 'lampara_gato', i: 0, j: 0, dir: 0},
  {uid: 'sil', tpl: 'silla', i: 2, j: 2, dir: 0},
  {uid: 'gato', tpl: 'sofa_gato', i: 7, j: 2, dir: 0},
  {uid: 'mesa', tpl: 'mesa', i: 4, j: 4, dir: 0},
  {uid: 'lmesa', tpl: 'lampara_mesa', sobre: {uid: 'mesa', k: 0}, dir: 0},
];
const yo = {x: 4.5 * 16, y: 8.5 * 16, sit: false};               // al lado de la puerta

test('queHace: tocar una lámpara la prende desde cualquier parte, sin caminar', () => {
  assert.deepEqual(queHace({uid: 'lam', i: 0, j: 0}, pieza(MUE), yo), {t: 'prender', uid: 'lam'});
  assert.deepEqual(queHace({uid: 'lmesa', i: 4, j: 4}, pieza(MUE), yo), {t: 'prender', uid: 'lmesa'}, 'también la que está sobre la mesa');
});

test('queHace: tocar un asiento camina hasta su lado y se sienta', () => {
  const r = queHace({uid: 'sil', i: 2, j: 2}, pieza(MUE), yo);
  assert.equal(r.t, 'sentar'); assert.equal(r.uid, 'sil'); assert.deepEqual([r.i, r.j], [2, 2]);
  assert.deepEqual(r.camino[0], [4, 8], 'parte donde estoy');
  const fin = r.camino.at(-1);
  assert.ok(Math.hypot((fin[0] + 0.5) * 16 - 2.5 * 16, (fin[1] + 0.5) * 16 - 2.5 * 16) <= 40, 'termina al alcance del asiento (SENTAR_R)');
  const cerca = queHace({uid: 'sil', i: 2, j: 2}, pieza(MUE), {x: 2.5 * 16, y: 3.5 * 16});
  assert.deepEqual(cerca.camino, [], 'si ya está al lado no camina');
});

test('queHace: tocar el sofá gato sin estar sentado ronronea solo en tu pantalla', () => {
  assert.deepEqual(queHace({uid: 'gato', i: 7, j: 3}, pieza(MUE), yo), {t: 'ronronear', uid: 'gato'});
});

test('queHace: tocar el piso camina por casillas libres; un mueble sin uso lleva a su lado', () => {
  const r = queHace({i: 1, j: 8}, pieza(MUE), yo);
  assert.equal(r.t, 'caminar'); assert.deepEqual(r.camino.at(-1), [1, 8]);
  for (let k = 1; k < r.camino.length; k++) assert.equal(Math.abs(r.camino[k][0] - r.camino[k - 1][0]) + Math.abs(r.camino[k][1] - r.camino[k - 1][1]), 1, 'pasos de una casilla');
  const m = queHace({uid: 'mesa', i: 4, j: 4}, pieza(MUE), yo);
  assert.equal(m.t, 'caminar'); assert.equal(Math.abs(m.camino.at(-1)[0] - 4) + Math.abs(m.camino.at(-1)[1] - 4), 1, 'queda junto a la mesa');
  assert.equal(queHace({i: 20, j: 2}, pieza(MUE), yo), null, 'fuera de la pieza no hace nada');
});

test('queHace: tocar una alfombra camina encima de ella, como el piso', () => {
  const r = queHace({uid: 'alf', i: 1, j: 5}, pieza([...MUE, {uid: 'alf', tpl: 'alfombra_basica', i: 0, j: 5, dir: 0}]), yo);
  assert.equal(r.t, 'caminar'); assert.deepEqual(r.camino.at(-1), [1, 5]);
});

// ── lo que queda en la mochila (casa/mochila.js) ──
import {enMochila, TIPOS} from '../public/jornada/casa/mochila.js';
const cuenta = (m, tpl) => Object.values(m).flat().filter((x) => x.tpl === tpl).reduce((s, x) => s + x.n, 0);

test('enMochila: un puf puesto y otro en la mano no dejan ninguno en la mochila', () => {
  const libro = [{uid: 'p1', tpl: 'puff_gato', lugar: 'casa'}, {uid: 'p2', tpl: 'puff_gato', lugar: 'mochila'}];
  assert.equal(cuenta(enMochila(libro, 'p2'), 'puff_gato'), 0);
});

test('enMochila: dos pufs guardados salen juntos como ×2, en su tipo', () => {
  const m = enMochila([{uid: 'p1', tpl: 'puff_gato', lugar: 'mochila'}, {uid: 'p2', tpl: 'puff_gato', lugar: 'mochila'}], null);
  assert.deepEqual(m.grandes.map((x) => [x.tpl, x.n, x.uids.length]), [['puff_gato', 2, 2]]);
  assert.deepEqual(Object.keys(m), TIPOS);
});

test('enMochila: la mesa guardada con su tazón vuelve cada uno a su tipo; las paredes y pisos tienen el suyo', () => {
  const m = enMochila([{uid: 'm', tpl: 'mesa', lugar: 'mochila'}, {uid: 't', tpl: 'tazon', lugar: 'mochila'},
    {uid: 'w', tpl: 'pared_hojas', lugar: 'mochila'}, {uid: 'f', tpl: 'piso_neon', lugar: 'mochila'}, {uid: 'x', tpl: 'espada', lugar: 'mochila'}], null);
  assert.deepEqual(m.grandes.map((x) => x.tpl), ['mesa']);
  assert.deepEqual(m.chicos.map((x) => x.tpl), ['tazon']);
  assert.deepEqual(m.paredes.map((x) => x.tpl), ['pared_hojas']);
  assert.deepEqual(m.pisos.map((x) => x.tpl), ['piso_neon']);
  assert.equal(cuenta(m, 'espada'), 0, 'lo que no es de la casa no sale');
});

test('enMochila: brilla como nuevo lo comprado que todavía no se toma', () => {
  const m = enMochila([{uid: 'a', tpl: 'helecho', lugar: 'mochila'}, {uid: 'b', tpl: 'silla', lugar: 'mochila'}], null, new Set(['a']));
  assert.equal(m.grandes.find((x) => x.tpl === 'helecho').nuevo, true);
  assert.equal(m.grandes.find((x) => x.tpl === 'silla').nuevo, false);
});

// ---- la ficha de la tienda: precio, si alcanza con tus monedas y cuántos tienes ya
import {fichaTienda} from '../public/jornada/casa/tienda.js';

test('fichaTienda: con 29 monedas no alcanza para una pared de 30; con 30 sí', () => {
  assert.deepEqual(fichaTienda('pared_hojas', 29, []), {precio: 30, alcanza: false, tienes: 0});
  assert.equal(fichaTienda('pared_hojas', 30, []).alcanza, true);
});

test('fichaTienda: cuenta los que ya tienes, puestos o guardados', () => {
  const libro = [{uid: 'a', tpl: 'puff_gato', lugar: 'mochila'}, {uid: 'b', tpl: 'puff_gato', lugar: 'casa'}, {uid: 'c', tpl: 'helecho', lugar: 'mochila'}];
  assert.deepEqual(fichaTienda('puff_gato', 100, libro), {precio: 40, alcanza: true, tienes: 2});
});

// ---- el arte de la casa nueva: cada mueble con su ícono pixel; cada pared y piso a la venta con su muestra y su diseño 3D
import {readFileSync} from 'node:fs';
import {MUESTRAS} from '../public/jornada/casa/mochila.js';
import {MUEBLES} from '../public/jornada/casa-core.mjs';
import {TEMPLATES} from '../public/jornada/plaza-catalog.mjs';
import {DISENOS, PISOS, paredDe, pisoDe} from '../public/jornada/casa/paredes.js';

test('arte: cada mueble del catálogo tiene su ícono en el atlas de la Mochila', () => {
  const mapa = JSON.parse(readFileSync(new URL('../public/jornada/casa/iconos.json', import.meta.url)));
  for (const tpl of Object.keys(MUEBLES)) assert.ok(mapa[tpl], `falta el ícono de ${tpl}`);
});

test('arte: cada pared y piso a la venta tiene muestra en la Mochila y diseño en la pieza', () => {
  for (const t of Object.values(TEMPLATES)) {
    if (t.cat !== 'hogar' || t.retirado) continue;
    if (t.casa?.pared) { assert.ok(MUESTRAS.pared[t.casa.pared], t.id); assert.equal(paredDe(t.id), t.casa.pared); assert.ok(DISENOS[t.casa.pared], t.id); }
    if (t.casa?.piso) { assert.ok(MUESTRAS.piso[t.casa.piso], t.id); assert.equal(pisoDe(t.id), t.casa.piso); assert.ok(PISOS[t.casa.piso], t.id); }
  }
});

// ── el Maestro Tito: dónde se para al recibirte y lo que dice ──
import {lugarTito, guionBienvenida} from '../public/jornada/casa/tito.js';

test('lugarTito: a tu derecha si está libre, si no a tu izquierda, si no la casilla libre más cercana', () => {
  const vacia = {w: 10, h: 10, door: [[4, 9], [5, 9]], muebles: []};
  assert.deepEqual(lugarTito(vacia, [4, 7]), [5, 7]);
  const der = {...vacia, muebles: [{uid: 'a', tpl: 'silla', i: 5, j: 7, dir: 0}]};
  assert.deepEqual(lugarTito(der, [4, 7]), [3, 7]);
  const ambos = {...vacia, muebles: [{uid: 'a', tpl: 'silla', i: 5, j: 7, dir: 0}, {uid: 'b', tpl: 'silla', i: 3, j: 7, dir: 0}]};
  const c = lugarTito(ambos, [4, 7]);
  assert.equal(Math.abs(c[0] - 4) + Math.abs(c[1] - 7), 1, `una casilla al lado: ${c}`);
  assert.notDeepEqual(c, [5, 7]); assert.notDeepEqual(c, [3, 7]);
  assert.deepEqual(lugarTito(vacia, [9, 7]), [8, 7], 'en la orilla derecha se para a la izquierda');
});

test('el guion de Tito trae la cama de campamento, la ampliación de más adelante y habla de la tienda, no del catálogo', () => {
  const todo = guionBienvenida('Ana').map((p) => p.d || '').join(' ');
  assert.match(todo, /cama de campamento/);
  assert.match(todo, /ampliamos/);
  assert.match(todo, /Ana/);
  assert.doesNotMatch(todo, /catálogo/);
  assert.match(todo, /tienda/i);
});
