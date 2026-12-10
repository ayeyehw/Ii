// Bendiciones del calabozo: 1 de 3 cartas, niveles hasta 3 y combinaciones.
import test from 'node:test'; import assert from 'node:assert/strict';
import {BENDICIONES, COMBOS, BEND_MAX, ofrecerBend, tomarBend, valorBend, cartaBend, combosDe} from '../lib/plaza-bendiciones.mjs';
const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

test('bendiciones: hay 12 y tres combinaciones de a pares', () => {
  assert.equal(Object.keys(BENDICIONES).length, 12);
  assert.equal(Object.keys(COMBOS).length, 3);
  for (const c of Object.values(COMBOS)) assert.ok(c.par.every((k) => BENDICIONES[k]));
  for (const [k, b] of Object.entries(BENDICIONES)) { assert.equal(b.v.length, BEND_MAX, k); for (let n = 1; n <= 3; n++) assert.ok(b.txt(b.v[n - 1], n).length > 5); }
});
test('bendiciones: tres cartas distintas y nunca una que ya está al máximo', () => {
  const r = rng(7);
  for (let i = 0; i < 50; i++) { const c = ofrecerBend(r, {}); assert.equal(c.length, 3); assert.equal(new Set(c).size, 3); }
  const casi = Object.fromEntries(Object.keys(BENDICIONES).map((k) => [k, 3])); casi.filo = 2;
  assert.deepEqual(ofrecerBend(r, casi), ['filo']);
});
test('bendiciones: repetida sube de nivel hasta 3 y el valor crece', () => {
  const t = {};
  assert.equal(valorBend(t, 'filo'), 0);
  tomarBend(t, 'filo'); assert.equal(valorBend(t, 'filo'), 0.15);
  tomarBend(t, 'filo'); tomarBend(t, 'filo'); assert.equal(valorBend(t, 'filo'), 0.45);
  assert.equal(tomarBend(t, 'filo'), null); assert.equal(t.filo, 3);
  assert.equal(cartaBend({}, 'tormenta').nivel, 1);
  assert.match(cartaBend({tormenta: 1}, 'tormenta').txt, /8 golpes/);
});
test('bendiciones: juntar un par abre la combinación una sola vez', () => {
  const t = {};
  assert.equal(tomarBend(t, 'brasas').combo, null);
  assert.equal(cartaBend(t, 'tormenta').combo, 'tempestad');
  assert.equal(tomarBend(t, 'tormenta').combo, 'tempestad');
  assert.equal(tomarBend(t, 'tormenta').combo, null);
  assert.deepEqual(combosDe(t), ['tempestad']);
  assert.equal(cartaBend(t, 'brasas').combo, null);
});
