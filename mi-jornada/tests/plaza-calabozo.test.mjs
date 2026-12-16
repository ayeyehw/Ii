import test from 'node:test';
import assert from 'node:assert/strict';
import {MAZMORRAS, mazmorraDe, pagoTramo, CAL_POR_DIA} from '../lib/plaza-calabozo.mjs';

test('las 4 etapas del descenso, la grieta y la guarida, sin nivel para entrar', () => {
  assert.deepEqual(Object.keys(MAZMORRAS), ['cripta', 'catedral', 'fortaleza', 'infierno', 'grieta', 'guarida']);
  assert.ok(Object.values(MAZMORRAS).every((m) => !('req' in m)));
  assert.equal(mazmorraDe('nada'), 'cripta'); assert.equal(CAL_POR_DIA, 5);
});
test('pagoTramo', () => {
  assert.deepEqual(pagoTramo('cripta', 3, true), {coins: Math.round((24 + 40) * 0.5) + 4, xp: Math.round((75 + 60) * 1), cristales: 2});
  assert.deepEqual(pagoTramo('infierno', 0, false), {coins: 4, xp: 0, cristales: 0});
  assert.deepEqual(pagoTramo('fortaleza', 2, false), {coins: 16 + 4, xp: Math.round(50 * 2.5), cristales: 0});
  assert.deepEqual(pagoTramo('cripta', 99, false), pagoTramo('cripta', 3, false));
});
