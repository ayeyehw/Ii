import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('hermanas: llegan de a dos, se abren, tensan y barren; rodando pasas por encima', () => {
  const w = mundo('t', 240, 120); w.pasar(32); assert.equal(w.ene.length, 2); assert.equal(w.ene[1].par, w.m.par); w.espera('corre'); w.pasar(NUM.t.barre + 50); assert.equal(w.golpes.length, 1); assert.equal(w.golpes[0].est, 'lento');
  const r = mundo('t', 240, 120); r.yo.rueda = 1; r.espera('corre'); r.pasar(NUM.t.barre + 50); assert.equal(r.golpes.length, 0);
});
test('hermanas: si cae una, la otra pelea sola a cordonazos', () => {
  for (const i of [0, 1]) { const w = mundo('t', 240, 120); w.pasar(500); w.mata(w.ene[i]); w.pasar(9000); assert.ok(w.ene[1 - i].sola); assert.ok(w.golpes.length >= 1); }
});
