import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('pinche: reparte sus platos a tu alrededor, silba y vuelven todos a su mano', () => {
  const w = mundo('j', 220, 120); let max = 0; w.yo.rueda = 1; w.pasar(20000, () => { max = Math.max(max, w.m.pl?.length || 0); if (w.m.st === 'silba') return false; }); assert.equal(max, NUM.j.platos); assert.equal(w.m.n, 0); w.espera('anda'); assert.equal(w.m.n, NUM.j.platos); assert.equal(w.m.pl.length, 0); assert.equal(w.golpes.length, 0);
});
test('pinche: el plato en el piso corta si lo pisas, y al volver también', () => {
  const w = mundo('j', 220, 120); w.pasar(20000, () => (w.m.pl?.some((p) => p[4] === 1) ? false : undefined)); const p = w.m.pl.find((q) => q[4] === 1); w.golpes.length = 0; w.yo.x = p[0]; w.yo.y = p[1]; w.m.corta = 0; w.pasar(32); assert.equal(w.golpes.length, 1);
});
