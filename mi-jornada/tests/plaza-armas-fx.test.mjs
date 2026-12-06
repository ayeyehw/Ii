// Efectos de las armas: la parte pura (cómo se ve cada calidad y cada set).
import test from 'node:test'; import assert from 'node:assert/strict';
import {estiloEfecto} from '../public/jornada/plaza-armas-fx.js';

test('estiloEfecto crece con la calidad', () => {
  assert.equal(estiloEfecto(0).arcos, 1); assert.equal(estiloEfecto(0).estela, false);
  assert.equal(estiloEfecto(1).estela, true); assert.equal(estiloEfecto(2).chispas, true);
  assert.equal(estiloEfecto(3).arcos, 2); assert.ok(estiloEfecto(3).brillo);
  assert.ok(estiloEfecto(4).temblor > 0); assert.ok(estiloEfecto(5).temblor > estiloEfecto(4).temblor);
  assert.equal(estiloEfecto(5).fantasma, true); assert.equal(estiloEfecto(4).fantasma, false);
});
test('el set pone el elemento', () => {
  assert.equal(estiloEfecto(2, 'brasa').elemento, 'fuego'); assert.equal(estiloEfecto(2, 'bosque').elemento, 'hojas');
  assert.equal(estiloEfecto(2, 'guardian').elemento, 'agua'); assert.equal(estiloEfecto(2).elemento, null);
});
test('calidad fuera de rango no rompe', () => {
  assert.equal(estiloEfecto(-3).arcos, 1); assert.equal(estiloEfecto(9).fantasma, true); assert.equal(estiloEfecto(undefined).arcos, 1);
});
