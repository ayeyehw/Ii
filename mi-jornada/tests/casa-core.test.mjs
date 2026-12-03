import test from 'node:test'; import assert from 'node:assert/strict';
import {MUEBLES, createCasa, fpOf, cellsOf, canPlace, place, rotate, move, pickUp, drawOrder, findPath, isFree, seatFacing} from '../lib/casa-core.mjs';

test('fpOf: la huella se voltea en las vistas impares', () => {
  assert.deepEqual(MUEBLES.sofa_gato.fp, [1, 3]);
  assert.deepEqual(fpOf('sofa_gato', 0), [1, 3]);
  assert.deepEqual(fpOf('sofa_gato', 1), [3, 1]);
  assert.deepEqual(fpOf('sofa_gato', 2), [1, 3]);
  assert.deepEqual(fpOf('sofa_gato', 3), [3, 1]);
});

test('cellsOf: casillas ocupadas desde la esquina', () => {
  assert.deepEqual(cellsOf({tpl: 'sofa_gato', i: 2, j: 1, dir: 0}), [[2, 1], [2, 2], [2, 3]]);
  assert.deepEqual(cellsOf({tpl: 'sofa_gato', i: 2, j: 1, dir: 1}), [[2, 1], [3, 1], [4, 1]]);
});

test('canPlace: dentro del cuarto, sin chocar, sin tapar la puerta', () => {
  const c = createCasa({w: 6, h: 6, door: [0, 5]});
  assert.ok(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 0, dir: 0}));
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 4, dir: 0}), false, 'se sale del cuarto');
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: -1, j: 0, dir: 1}), false);
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 3, dir: 0}), false, 'tapa la puerta');
  assert.ok(place(c, {uid: 'a', tpl: 'sofa_gato', i: 1, j: 1, dir: 1}));
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 3, j: 0, dir: 0}), false, 'choca con a');
  assert.ok(canPlace(c, {tpl: 'sofa_gato', i: 1, j: 1, dir: 1}, 'a'), 'consigo mismo no choca');
  assert.equal(place(c, {uid: 'b', tpl: 'no_existe', i: 4, j: 4, dir: 0}), false);
});

test('rotate: gira al siguiente lado libre, o no gira', () => {
  const c = createCasa({w: 6, h: 6, door: [5, 5]});
  place(c, {uid: 'a', tpl: 'sofa_gato', i: 0, j: 0, dir: 0});
  assert.equal(rotate(c, 'a'), 1); assert.deepEqual(cellsOf(c.items.get('a')), [[0, 0], [1, 0], [2, 0]]);
  assert.equal(rotate(c, 'a'), 2); assert.equal(rotate(c, 'a'), 3); assert.equal(rotate(c, 'a'), 0);
  place(c, {uid: 'b', tpl: 'sofa_gato', i: 1, j: 0, dir: 0});      // ahora no puede tumbarse hacia i
  assert.equal(rotate(c, 'a'), 2, 'salta la vista que choca');
  const solo = createCasa({w: 1, h: 3, door: [9, 9]});
  place(solo, {uid: 'x', tpl: 'sofa_gato', i: 0, j: 0, dir: 0});
  assert.equal(rotate(solo, 'x'), 2, 'en un pasillo solo puede darse vuelta');
  assert.equal(rotate(solo, 'nadie'), false);
});

test('move y pickUp', () => {
  const c = createCasa({w: 6, h: 6, door: [5, 5]});
  place(c, {uid: 'a', tpl: 'sofa_gato', i: 0, j: 0, dir: 0});
  place(c, {uid: 'b', tpl: 'sofa_gato', i: 2, j: 0, dir: 0});
  assert.equal(move(c, 'a', 2, 1), false, 'choca con b');
  assert.ok(move(c, 'a', 4, 2)); assert.deepEqual([c.items.get('a').i, c.items.get('a').j], [4, 2]);
  const m = pickUp(c, 'a'); assert.equal(m.tpl, 'sofa_gato'); assert.equal(c.items.has('a'), false);
  assert.equal(pickUp(c, 'a'), null);
});

test('drawOrder: lo de atrás primero', () => {
  const c = createCasa({w: 8, h: 8, door: [7, 7]});
  place(c, {uid: 'adelante', tpl: 'sofa_gato', i: 5, j: 2, dir: 0});
  place(c, {uid: 'atras', tpl: 'sofa_gato', i: 0, j: 0, dir: 1});
  assert.deepEqual(drawOrder(c).map((m) => m.uid), ['atras', 'adelante']);
});

test('findPath: rodea muebles y se queda en el cuarto', () => {
  const c = createCasa({w: 4, h: 4, door: [0, 0]});
  place(c, {uid: 'a', tpl: 'sofa_gato', i: 1, j: 0, dir: 0});          // pared en la fila i = 1, j 0..2
  const p = findPath(c, [0, 0], [2, 0]);
  assert.deepEqual(p[0], [0, 0]); assert.deepEqual(p.at(-1), [2, 0]);
  assert.equal(p.length, 1 + 2 + 3 + 3, 'da la vuelta por j = 3');
  for (const [i, j] of p) assert.ok(isFree(c, i, j), `${i},${j} libre`);
  for (let k = 1; k < p.length; k++) assert.equal(Math.abs(p[k][0] - p[k - 1][0]) + Math.abs(p[k][1] - p[k - 1][1]), 1, 'pasos de una casilla');
  assert.equal(findPath(c, [0, 0], [1, 1]), null, 'no se pisa un sofá');
  assert.deepEqual(findPath(c, [0, 0], [1, 1], {seat: true}).at(-1), [1, 1], 'pero sí se sienta en él');
  assert.deepEqual(findPath(c, [3, 3], [3, 3]), [[3, 3]]);
  assert.equal(findPath(c, [0, 0], [9, 9]), null);
});

test('canPlace: no encima de alguien parado', () => {
  const c = createCasa({w: 6, h: 6, door: [5, 5]});
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 0, dir: 0}, null, [[0, 2]]), false);
  assert.ok(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 0, dir: 0}, null, [[1, 2]]));
});

test('seatFacing: hacia dónde mira quien se sienta', () => {
  assert.deepEqual([0, 1, 2, 3].map(seatFacing), [[1, 0], [0, 1], [-1, 0], [0, -1]]);
});
