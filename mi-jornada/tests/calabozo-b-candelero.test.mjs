import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
const encendido = () => { const w = mundo('U', 180, 130); w.espera('sopla'); w.pasar(4000, () => (w.m.fl?.[4] ? false : undefined)); assert.ok(w.m.fl[4], 'la llama no te alcanzó'); return w; };
test('candelero: la llama se te pega, él te huye, y si no la pasas te revienta', () => {
  const w = encendido(); w.pasar(50); assert.equal(w.m.st, 'huye'); assert.equal(w.golpes.length, 0); w.m.x = 340; w.m.y = 70; w.pasar(NUM.U.papa + 50, () => { w.m.x = 340; w.m.y = 70; }); assert.equal(w.golpes.length, 1); assert.ok(!w.m.fl);
});
test('candelero: se la pegas al primero que tocas, él incluido', () => {
  const w = encendido(), z = w.nace('z', w.yo.x + 10, w.yo.y); w.pasar(32); assert.equal(w.golpeados[0].e, z); assert.equal(w.golpeados[0].d, z.max * NUM.U.pasa); assert.ok(!w.m.fl); w.pasar(4000, () => (w.m.st === 'avisa' ? false : undefined)); assert.equal(w.golpes.length, 0);
  const c = encendido(); c.yo.x = c.m.x + 8; c.yo.y = c.m.y; c.pasar(32); assert.equal(c.golpeados[0].e, c.m);
});
test('candelero: rodando no se te pega', () => { const w = mundo('U', 180, 130); w.yo.rueda = 1; w.espera('sopla'); w.pasar(NUM.U.dura + 100); assert.equal(w.golpes.length, 0); assert.ok(!w.m.fl); });
