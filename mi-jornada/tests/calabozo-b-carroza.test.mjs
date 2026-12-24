import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('carroza: se pone en tu fila, avisa y sale derecho; si te corres no te lleva y queda volcada', () => {
  const w = mundo('X', 280, 110); w.espera('avisa'); assert.ok(Math.abs(w.m.y - w.yo.y) < 9); const y = w.m.y; w.yo.y += 45; w.espera('corre'); w.espera('choque'); assert.ok(Math.abs(w.m.y - y) < 2); assert.equal(w.golpes.length, 0); assert.equal(w.pega(2), 2 * NUM.X.abierto);
});
test('carroza: si te pilla te lleva hasta el muro; si ruedas te bajas antes del choque', () => {
  const w = mundo('X', 280, 130); w.espera('choque'); assert.equal(w.golpes.length, 2); assert.equal(w.golpes[0].est, 'agarra'); assert.ok(w.yo.x < 60);
  const r = mundo('X', 280, 130, {x: 200, y: 130}); r.pasar(9000, () => { if (r.golpes.length) return false; }); r.yo.rueda = 1; r.J.preso = 0; r.yo.y += 40; r.espera('choque'); assert.equal(r.golpes.length, 1);
});
test('carroza: atropella a los suyos y rompe lo que pilla', () => {
  const w = mundo('X', 280, 130, {x: 60, y: 130}), z = w.nace('z', 200, 130); w.jarros.push({x: 160, y: 130, hp: 1, tipo: 'jarron'}); w.espera('choque'); assert.equal(w.golpeados.filter((g) => g.e === z).length, 1); assert.equal(w.jarros[0].hp, 0);
});
