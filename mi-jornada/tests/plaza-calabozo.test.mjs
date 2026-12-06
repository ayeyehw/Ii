import test from 'node:test';
import assert from 'node:assert/strict';
import {pagoCalabozo, CAL_OLAS, CAL_POR_DIA} from '../lib/plaza-calabozo.mjs';

const run = {id: 'r1', t0: 0};
test('vencer al jefe paga monedas y un objeto', () => {
  const r = pagoCalabozo(run, {id: 'r1', olas: CAL_OLAS, jefe: true}, 200000, 0);
  assert.equal(r.coins, 6 * CAL_OLAS + 40); assert.equal(r.objeto, true);
});
test('morir en la oleada 3 paga solo las oleadas, sin objeto', () => {
  const r = pagoCalabozo(run, {id: 'r1', olas: 2, jefe: false}, 60000, 0);
  assert.equal(r.coins, 12); assert.equal(r.objeto, false);
});
test('una partida demasiado rápida o con otro id no paga', () => {
  assert.equal(pagoCalabozo(run, {id: 'r1', olas: CAL_OLAS, jefe: true}, 5000, 0), null);
  assert.equal(pagoCalabozo(run, {id: 'otro', olas: 1, jefe: false}, 60000, 0), null);
  assert.equal(pagoCalabozo(null, {id: 'r1', olas: 1, jefe: false}, 60000, 0), null);
});
test('el jefe solo cuenta si se pasaron todas las oleadas', () => {
  const r = pagoCalabozo(run, {id: 'r1', olas: 1, jefe: true}, 200000, 0);
  assert.equal(r.objeto, false); assert.equal(r.coins, 6);
});
test('pasado el límite del día ya no paga', () => {
  assert.equal(pagoCalabozo(run, {id: 'r1', olas: CAL_OLAS, jefe: true}, 200000, CAL_POR_DIA), null);
});

import {MAZMORRAS, mazmorraDe, escalaMonstruo} from '../lib/plaza-calabozo.mjs';
import {xpCalabozo} from '../lib/plaza-nivel.mjs';
test('tres mazmorras bloqueadas por nivel', () => {
  assert.deepEqual(Object.keys(MAZMORRAS), ['cripta', 'fortaleza', 'infierno']);
  assert.deepEqual([MAZMORRAS.cripta.req, MAZMORRAS.fortaleza.req, MAZMORRAS.infierno.req], [1, 15, 30]);
  assert.equal(mazmorraDe('nada'), 'cripta'); assert.equal(mazmorraDe('infierno'), 'infierno');
});
test('la cripta paga la mitad, el infierno el doble', () => {
  const fin = {id: 'r1', olas: CAL_OLAS, jefe: true};
  assert.equal(pagoCalabozo({...run, maz: 'cripta'}, fin, 200000, 0).coins, 35);
  assert.equal(pagoCalabozo({...run, maz: 'fortaleza'}, fin, 200000, 0).coins, 70);
  assert.equal(pagoCalabozo({...run, maz: 'infierno'}, fin, 200000, 0).coins, 140);
});
test('experiencia por mazmorra', () => {
  assert.equal(xpCalabozo(5, true, 'cripta'), 160);
  assert.equal(xpCalabozo(5, true, 'fortaleza'), 400);
  assert.equal(xpCalabozo(5, true, 'infierno'), 640);
  assert.equal(xpCalabozo(5, true), 160);
});
test('monstruos por nivel: dentro del rango de la mazmorra', () => {
  assert.deepEqual(escalaMonstruo('cripta', 1), {nivel: 1, hp: 1, dano: 0});
  assert.deepEqual(escalaMonstruo('cripta', 40), {nivel: 15, hp: 1.35, dano: 0});
  assert.deepEqual(escalaMonstruo('fortaleza', 15), {nivel: 15, hp: 1.35, dano: 0});
  assert.deepEqual(escalaMonstruo('fortaleza', 30), {nivel: 30, hp: 1.73, dano: 1});
  assert.deepEqual(escalaMonstruo('infierno', 50), {nivel: 50, hp: 2.23, dano: 2});
});
