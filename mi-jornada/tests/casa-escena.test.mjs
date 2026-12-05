// Lo puro de la pieza 3D: de casilla a mundo, la noche según la hora de Chile y el reparto de las luces de las lámparas.
import test from 'node:test'; import assert from 'node:assert/strict';
import {aMundo, esNoche, lucesCercanas, LUCES} from '../public/jornada/casa/escena.js';
import {CASILLA} from '../public/jornada/casa/muebles3d.js';

const cerca = (a, b) => Math.abs(a - b) < 1e-9;

test('aMundo: la casilla (0, 0) es el centro de la esquina del fondo a la izquierda', () => {
  const p = aMundo(0, 0);
  assert.ok(cerca(p.x, -5 * CASILLA + CASILLA / 2) && cerca(p.z, -5 * CASILLA + CASILLA / 2), JSON.stringify(p));
  const q = aMundo(9, 9);
  assert.ok(cerca(q.x, 5 * CASILLA - CASILLA / 2) && cerca(q.z, 5 * CASILLA - CASILLA / 2), 'la (9, 9) es la esquina de adelante a la derecha');
  const m = aMundo(4.5, 9);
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
