// El tablón de novedades: qué versiones faltan por ver.
import test from 'node:test'; import assert from 'node:assert/strict';
import {NOTICIAS, ULTIMA, pendientes} from '../public/jornada/plaza-noticias.mjs';

test('novedades: la primera vez solo la última; después, lo nuevo desde la vista; al día, nada', () => {
  assert.deepEqual(pendientes(null).map((n) => n.v), [ULTIMA]);
  assert.deepEqual(pendientes('1.1').map((n) => n.v), ['1.14', '1.13', '1.12', '1.11', '1.10', '1.9', '1.8', '1.7', '1.6', '1.5', '1.4', '1.3', '1.2']);
  assert.deepEqual(pendientes(ULTIMA), []);
  assert.deepEqual(pendientes('1.10').map((n) => n.v), ['1.14', '1.13', '1.12', '1.11'], '1.11 es más nueva que 1.10 y 1.8');
});

test('novedades: la más nueva primero y cada nota con un tipo conocido', () => {
  for (const n of NOTICIAS) for (const [t] of n.notas) assert.ok(['nuevo', 'mejora', 'arreglo'].includes(t), `${n.v}: ${t}`);
  assert.equal(NOTICIAS[0].v, ULTIMA);
});
