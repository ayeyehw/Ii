// Efectos de las armas: la parte pura (cómo se ve cada calidad y cada set).
import test from 'node:test'; import assert from 'node:assert/strict';
import {estiloEfecto, claveCorte} from '../public/jornada/plaza-armas-fx.js';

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
test('claveCorte: la espada usa la media luna y el golpe 3 el barrido', () => {
  assert.equal(claveCorte({fam: 'espada', q: 0}), null); assert.equal(claveCorte({fam: 'espada', q: 1}), null);
  assert.deepEqual(claveCorte({fam: 'espada', q: 2, combo: 1}), {anim: 'luna_blanco', espejo: false, cruz: false});
  assert.equal(claveCorte({fam: 'espada', q: 2, combo: 2}).espejo, true);
  assert.deepEqual(claveCorte({fam: 'espada', q: 3, combo: 3}), {anim: 'luna_morado', espejo: false, cruz: true});
  assert.equal(claveCorte({fam: 'espada', q: 5}).anim, 'luna_oro');
});
test('claveCorte: el set manda el color y el guardián corta con hielo', () => {
  assert.equal(claveCorte({fam: 'espada', q: 1, set: 'brasa'}).anim, 'luna_rojo');
  assert.equal(claveCorte({fam: 'espada', q: 3, set: 'bosque'}).anim, 'luna_verde');
  assert.equal(claveCorte({fam: 'espada', q: 3, set: 'guardian'}).anim, 'luna_hielo');
  assert.equal(claveCorte({fam: 'espada', q: 3, set: 'guardian', combo: 3}).anim, 'luna_hielo');
});
test('claveCorte: el hacha da la vuelta con el barrido; lanza y disparos no usan cortes', () => {
  assert.deepEqual(claveCorte({fam: 'hacha', q: 4, set: 'guardian'}), {anim: 'barrido_azul', espejo: false, cruz: false});
  assert.equal(claveCorte({fam: 'hacha', q: 1}), null);
  for (const fam of ['lanza', 'arco', 'tirador', 'baston', 'puño']) assert.equal(claveCorte({fam, q: 5}), null);
});
