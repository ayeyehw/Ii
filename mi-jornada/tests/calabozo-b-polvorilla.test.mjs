import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('polvorilla: derrama el reguero, lo prende y la chispa corre de una punta a la otra', () => {
  const w = mundo('B', 170, 130, {x: 110, y: 130}); w.espera('prende'); const n = w.m.tr.length / 2; assert.ok(n >= NUM.B.puntos); w.espera('oidos'); w.pasar(n * NUM.B.paso / NUM.B.chispa * 1000 + 200); assert.equal(w.charcos.length, n); assert.ok(w.charcos.at(-1).t - w.charcos[0].t > 500); w.pasar(1500); assert.equal(w.m.tr, null);
});
test('polvorilla: un golpe le apaga el fósforo; el fuego quema a los suyos y a los barriles', () => {
  const w = mundo('B', 170, 130, {x: 110, y: 130}); w.espera('prende'); w.pega(1); assert.equal(w.m.st, 'susto'); w.pasar(800); assert.equal(w.charcos.length, 0);
  const q = mundo('B', 170, 130, {x: 110, y: 130}); q.espera('oidos'); const z = q.nace('z', q.m.tr[20], q.m.tr[21]); q.jarros.push({x: q.m.tr[30], y: q.m.tr[31], hp: 1, tipo: 'barril'}); q.pasar(2500); assert.equal(q.golpeados.filter((g) => g.e === z).length, 1); assert.equal(q.jarros[0].hp, 0);
});
test('polvorilla: si la asustas a media vuelta, prende con lo que alcanzó', () => { const w = mundo('B', 170, 130, {x: 110, y: 130}); w.espera('siembra'); w.pasar(1400); assert.ok(w.m.tr.length >= 28); w.pega(1); assert.equal(w.m.st, 'prende'); });
