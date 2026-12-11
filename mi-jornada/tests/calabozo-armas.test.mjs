import test from 'node:test'; import assert from 'node:assert/strict';
import {armaDeTpl, recoger, cambiar} from '../public/jornada/calabozo-armas.js';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';

test('armaDeTpl: arma de la partida sin forja ni set', () => {
  assert.deepEqual(armaDeTpl('hx044', TEMPLATES), {k: 'hx044', fam: 'espada', q: 1, el: TEMPLATES.hx044.el ?? null, fo: 0, set: null});
  assert.equal(armaDeTpl('nada', TEMPLATES), null);
});
test('recoger con espacio libre y lleno', () => {
  let e = {armas: ['hx044'], mano: 0};
  ({estado: e} = recoger(e, 'hx100')); assert.deepEqual(e, {armas: ['hx044', 'hx100'], mano: 1});
  const r2 = recoger(e, 'hx200'); assert.deepEqual(r2.estado.armas, ['hx044', 'hx200']); assert.equal(r2.suelta, 'hx100'); assert.equal(r2.estado.mano, 1);
  assert.equal(recoger({armas: ['a'], mano: 0}, 'b').suelta, null);
});
test('cambiar solo con dos armas', () => {
  assert.deepEqual(cambiar({armas: ['a'], mano: 0}), {armas: ['a'], mano: 0});
  assert.deepEqual(cambiar({armas: ['a', 'b'], mano: 0}), {armas: ['a', 'b'], mano: 1});
  assert.deepEqual(cambiar({armas: ['a', 'b'], mano: 1}), {armas: ['a', 'b'], mano: 0});
});
