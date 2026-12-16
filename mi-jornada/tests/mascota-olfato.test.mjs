import test from 'node:test';
import assert from 'node:assert/strict';
import {nuevaMascota, olfatear, pistaCercana, puntoOlfato, OLFATO, CERCA} from '../lib/plaza-mascotas.mjs';

const correr = (m, x, y, pista, s = 3) => { for (let i = 0; i < s * 60; i++) olfatear(m, x, y, pista, 1 / 60); return m; };

test('olfato: huele lo más cercano y solo dentro de su alcance', () => {
  assert.equal(pistaCercana(0, 0, [{x: 200, y: 0}]), null);
  const p = pistaCercana(0, 0, [{x: 120, y: 0}, {x: 0, y: 60}]);
  assert.equal(p.x, 0); assert.equal(p.y, 60); assert.ok(p.ganas > 0.5 && p.ganas < 1);
  assert.equal(pistaCercana(0, 0, []), null);
});
test('olfato: se adelanta hacia la pista sin pasar la correa, y escarba mirándola', () => {
  const m = correr(nuevaMascota('zorro', 0, 0), 0, 0, pistaCercana(0, 0, [{x: 140, y: 0}]));
  assert.ok(Math.abs(m.x - OLFATO.correa) < 4 && Math.abs(m.y) < 4, `${m.x},${m.y}`);
  assert.ok(m.escarba > 0); assert.equal(m.face, 1); assert.equal(m.moving, false);
  const cerca = puntoOlfato(0, 0, {x: 0, y: -20});
  assert.ok(Math.hypot(cerca.x, cerca.y + 20) >= OLFATO.junto - 0.01, 'no se sube encima de la pista');
});
test('olfato: sin pista vuelve a seguirte como siempre', () => {
  const m = correr(nuevaMascota('shiba', 0, 0), 0, 0, pistaCercana(0, 0, [{x: 100, y: 0}]));
  correr(m, 0, 0, null);
  assert.equal(m.escarba, 0); assert.ok(Math.hypot(m.x, m.y - 4) <= CERCA + 1);
});
