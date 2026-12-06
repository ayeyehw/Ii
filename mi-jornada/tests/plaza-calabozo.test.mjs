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
