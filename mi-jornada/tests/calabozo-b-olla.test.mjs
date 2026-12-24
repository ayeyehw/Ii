import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('olla: tapada casi no le entra, tus golpes la hacen reventar y después queda abierta', () => {
  const w = mundo('p', 260, 120); w.pasar(100); assert.equal(w.pega(1), NUM.p.tapada); w.pega(1, w.m, false); assert.ok(Math.abs(w.m.pr - NUM.p.golpe) < 0.02); for (let i = 0; i < 6; i++) w.pega(1); w.espera('vapor', NUM.p.avisa + 100); w.espera('abierta', NUM.p.avisa + NUM.p.vapor + 100); assert.equal(w.pega(1), NUM.p.abierto);
  w.espera('anda'); assert.equal(w.m.pr, 0);
});
test('olla: los chorros giran, y si giras con ellos no te tocan', () => {
  const caso = (gira) => { const w = mundo('p', 190, 130, {x: 230, y: 130}); w.pasar(50); w.m.pr = 1; w.espera('vapor'); w.golpes.length = 0; const g0 = w.m.ang, t0 = w.t(); w.pasar(NUM.p.vapor - 30, () => { if (!gira) return; const g = g0 + w.m.gi * (w.t() - t0) / 1000 * NUM.p.giro + Math.PI / 2; w.yo.x = w.m.x + Math.cos(g) * 40; w.yo.y = w.m.y + Math.sin(g) * 40 * 0.8; }); return w.golpes.length; };
  assert.ok(caso(false) >= 1); assert.equal(caso(true), 0);
});
