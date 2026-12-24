import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('plañidera: levanta al caído con media vida, una vez por cuerpo', () => {
  const w = mundo('Y', 200, 120, {x: 60, y: 190}); w.nace('z', 320, 80); w.caidos.push({k: 'z', x: 240, y: 120, t0: 0}); w.espera('llora'); w.pasar(NUM.Y.llora + 100); const n = w.ene.find((e) => e.rev); assert.ok(n && n.hp === n.max * NUM.Y.vuelve); assert.equal(w.caidos.length, 0); assert.equal(w.m.quedan, NUM.Y.revive - 1);
  w.caidos.push({k: 'z', x: 240, y: 120, t0: 0, rev: 1}); w.pasar(6000); assert.equal(w.caidos.length, 1);
});
test('plañidera: un golpe le corta el llanto; sola, grita una ronda con un hueco', () => {
  const w = mundo('Y', 200, 120, {x: 60, y: 190}); w.nace('z', 320, 80); w.caidos.push({k: 'z', x: 230, y: 120, t0: 0}); w.espera('llora'); w.pega(1); assert.equal(w.m.st, 'susto'); w.pasar(400); assert.equal(w.caidos.length, 1);
  const s = mundo('Y', 200, 120); s.espera('grita'); s.pasar(NUM.Y.grita); assert.equal(s.balas.length, NUM.Y.gotas - 2);
});
