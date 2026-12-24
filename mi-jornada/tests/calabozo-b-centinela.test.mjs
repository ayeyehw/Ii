import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('centinela: quieto no te ve; si te mueves en la luz, dispara; tapado por un pilar, tampoco', () => {
  const q = mundo('W', 200, 130); q.pasar(9000); assert.equal(q.balas.length, 0);
  const w = mundo('W', 200, 130); w.pasar(9000, () => { w.yo.y = 130 + Math.sin(w.t() / 200) * 25; }); assert.ok(w.balas.length >= 1 && w.balas.every((b) => b.flecha));
  const p = mundo('W', 200, 130); p.J.tapa = 1; p.pasar(9000, () => { p.yo.y = 130 + Math.sin(p.t() / 200) * 25; }); assert.equal(p.balas.length, 0);
});
test('centinela: de espaldas le entra más, pero si llegas corriendo te oye y se da vuelta', () => {
  const w = mundo('W', 200, 130, {x: 60, y: 130}); w.espera('cuenta'); assert.equal(w.pega(2), 2 * NUM.W.espalda); w.m.dura = 5000; w.pasar(1000); assert.equal(w.m.st, 'cuenta');
  w.yo.x = 170; w.m.ox = null; w.pasar(200); assert.equal(w.m.st, 'cuenta'); w.pasar(64, () => { w.yo.x += 1; }); assert.equal(w.m.st, 'gira');
});
