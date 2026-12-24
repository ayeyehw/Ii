import test from 'node:test';
import assert from 'node:assert/strict';
import {ESTADO, prende, reaccion, puedeHelar, pedazos} from '../lib/calabozo-estados.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';

test('estados: con mala suerte igual prende en pocos golpes', () => {
  for (const k of ['quema', 'vene', 'hielo']) { const e = {}; let n = 1; while (!prende(e, k, 0.999)) n++; assert.ok(n >= 4 && n <= 7, `${k} ${n}`); assert.ok(prende({}, k, 0)); }
});
test('estados: dos juntos hacen otra cosa, en cualquier orden', () => {
  assert.equal(reaccion({vene: {}}, 'quema', 0), 'estalla'); assert.equal(reaccion({quema: {}}, 'vene', 0), 'estalla');
  assert.equal(reaccion({hielo: 100}, 'quema', 50), 'vapor'); assert.equal(reaccion({quema: {}}, 'hielo', 0), 'vapor'); assert.equal(reaccion({hielo: 100}, 'quema', 150), null);
  assert.equal(reaccion({hielo: 100}, 'vene', 50), null, 'helado y envenenado a la vez: los pedazos envenenan'); assert.equal(reaccion({}, 'hielo', 0), null);
});
test('estados: el helado se hace pedazos solo con un golpe fuerte, y si queda en las últimas cae', () => {
  const e = {hp: 20, max: 20, hielo: 100}; assert.equal(pedazos(e, 3, false, 50), null); assert.equal(pedazos(e, 3, true, 150), null); assert.ok(Math.abs(pedazos(e, 3, true, 50) - 3 * ESTADO.pedazos.dano) < 1e-9);
  assert.equal(pedazos({hp: 9, max: 20, hielo: 100}, 3, true, 50), 9); assert.ok(!puedeHelar({hieloD: 500}, 400));
  const j = {jefe: true, hp: 100, max: 100, frio: 100, hielo: 0}; assert.ok(pedazos(j, 10, true, 50) < 15, 'a un jefe lo deja quebradizo, no lo revienta');
});
test('estados: hay armas de fuego, veneno y hielo desde la Cripta', () => {
  for (const el of ['fuego', 'veneno', 'hielo']) assert.ok(Object.values(TEMPLATES).filter((t) => t.fam && t.el === el && t.q <= 3).length >= 8, el);
});
