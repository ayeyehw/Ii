// El dibujo del Pollo de Hule: qué cuadro toca en cada momento y que las hojas calcen con lo que se recorta.
import test from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync} from 'node:fs';
globalThis.Image ||= class { complete = false; };
const {pose, mira, C, FILA, FURIA} = await import('../public/jornada/plaza-pollo.mjs');
const j = (o = {}) => ({x: 0, y: 0, a: 0, landT: -1e9, gritoT: -1e9, atk: null, ...o});
const lado = (n) => { const b = readFileSync(new URL(`../public/jornada/plaza/pollo/${n}.png`, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
test('pollo: ocho direcciones con cinco dibujos y espejo', () => {
  assert.deepEqual([Math.PI / 2, Math.PI / 4, 0, -Math.PI / 4, -Math.PI / 2, -Math.PI * 3 / 4, Math.PI, Math.PI * 3 / 4].map(mira), [[0, false], [1, false], [2, false], [3, false], [4, false], [3, true], [2, true], [1, true]]);
});
test('pollo: el salto se agacha, vuela y aterriza justo cuando pega', () => {
  const s = (t) => pose(j({atk: {k: 'salto', t0: 0, at: 1100, dur: 1100}}), t);
  assert.equal(s(50).f, 0); assert.equal(s(250).f, 1); assert.equal(s(250).alto, 0); assert.ok(s(700).alto > 60); assert.ok(s(1099).alto < 2);
  assert.equal(pose(j({landT: 0}), 40).f, 4); assert.equal(pose(j({landT: 0}), 400).fila, 'quieta');
});
test('pollo: toma aire antes de chillar, camina si se mueve y se desinfla una sola vez', () => {
  assert.equal(pose(j({atk: {k: 'grito', t0: 0, at: 800, dur: 800}}), 700).f, 1); assert.ok(pose(j({gritoT: 0}), 100).f >= 2);
  assert.equal(pose(j(), 0, true).fila, 'anda');
  assert.equal(pose(j({muerto: true, caeT: 1000}), 1010).f, 0); assert.equal(pose(j({muerto: true, caeT: 1000}), 9000).f, 5); assert.equal(pose(j({muerto: true}), 9000).f, 5);
});
test('pollo: las hojas tienen el tamaño que se recorta', () => {
  assert.equal(FILA.muere + 1, FURIA); assert.deepEqual(lado('pollo'), [C.w * 6, C.h * FURIA * 2]); assert.deepEqual(lado('polluelo'), [28 * 6, 28 * 3]); assert.deepEqual(lado('cacas'), [22 * 5, 22 * 2]);
});
