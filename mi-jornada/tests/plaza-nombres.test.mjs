import test from 'node:test'; import assert from 'node:assert/strict';
import {apilarNombres, subirHastaLibre, suavizar} from '../public/jornada/plaza-nombres.js';

const choca = (a, b, gap) => a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
const movidas = (cajas, dy) => cajas.map((c) => ({...c, y: c.y + dy.get(c.id)}));

test('nombres: si no se tocan, cada uno queda sobre su cabeza', () => {
  const dy = apilarNombres([{id: 'a', x: 0, y: 100, w: 40, h: 10}, {id: 'b', x: 60, y: 100, w: 40, h: 10}, {id: 'c', x: 0, y: 60, w: 40, h: 10}], {gap: 2});
  assert.deepEqual(['a', 'b', 'c'].map((id) => dy.get(id)), [0, 0, 0]);
});

test('nombres: de dos que se tocan, el de más abajo (el de adelante) se queda y el otro sube justo encima', () => {
  const dy = apilarNombres([{id: 'atras', x: 10, y: 96, w: 40, h: 10}, {id: 'adelante', x: 0, y: 100, w: 40, h: 10}], {gap: 2});
  assert.equal(dy.get('adelante'), 0);
  assert.equal(96 + dy.get('atras'), 100 - 10 - 2);
});

test('nombres: varios en el mismo lugar quedan en columna, sin encimarse', () => {
  const cajas = ['a', 'b', 'c', 'd'].map((id, i) => ({id, x: i, y: 100 - i, w: 40, h: 10}));
  const m = movidas(cajas, apilarNombres(cajas, {gap: 2}));
  assert.deepEqual(m.map((c) => c.y), [100, 88, 76, 64]);
});

test('nombres: con muchos al azar ninguno queda encima de otro y ninguno baja', () => {
  let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cajas = Array.from({length: 40}, (_, id) => ({id, x: Math.round(azar() * 300), y: Math.round(azar() * 200), w: 20 + Math.round(azar() * 60), h: 10 + Math.round(azar() * 20)}));
  const dy = apilarNombres(cajas, {gap: 3}), m = movidas(cajas, dy);
  for (const c of cajas) assert.ok(dy.get(c.id) <= 0, `${c.id} bajó`);
  for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) assert.ok(!choca(m[i], m[j], 3 - 1e-6), `${i} y ${j} se encimaron`);
});

test('nombres: casi a la misma altura, el que estaba en su lugar no se lo cede al otro', () => {
  const a = {id: 'a', x: 0, y: 100, w: 40, h: 10, antes: 0}, b = {id: 'b', x: 5, y: 101, w: 40, h: 10, antes: -11};
  assert.equal(apilarNombres([a, b], {gap: 2}).get('b'), 0); // sin pega manda el de más abajo
  const dy = apilarNombres([a, b], {gap: 2, pega: 4});
  assert.equal(dy.get('a'), 0);
  assert.equal(101 + dy.get('b'), 100 - 10 - 2);
  assert.equal(apilarNombres([a, {...b, y: 106}], {gap: 2, pega: 4}).get('b'), 0); // ya claramente adelante: pasa
});

test('nombres: el tuyo no se mueve de tu cabeza; los demás lo esquivan', () => {
  const yo = {id: 'yo', x: 0, y: 100, w: 30, h: 10, fijo: true}, otro = {id: 'otro', x: 5, y: 104, w: 30, h: 10};
  const dy = apilarNombres([otro, yo], {gap: 2});
  assert.equal(dy.get('yo'), 0);
  assert.equal(104 + dy.get('otro'), 100 - 10 - 2);
});

test('globos y nombres: una caja sube hasta quedar libre de las que ya están', () => {
  const puestas = [{x: 0, y: 100, w: 50, h: 10}, {x: 0, y: 80, w: 50, h: 10}];
  assert.equal(subirHastaLibre({x: 10, y: 95, w: 20, h: 8}, puestas, 2), 80 - 8 - 2);
  assert.equal(subirHastaLibre({x: 60, y: 95, w: 20, h: 8}, puestas, 2), 95); // al lado: no se mueve
});

test('nombres: el cartel se desliza a su lugar nuevo en vez de saltar', () => {
  assert.equal(suavizar(undefined, -20, 16), -20); // recién llegado: aparece en su lugar
  const v = suavizar(0, -20, 16, 90);
  assert.ok(Math.abs(v + 20 * (1 - Math.exp(-16 / 90))) < 1e-9);
  assert.equal(suavizar(-19.7, -20, 16, 90), -20); // ya casi: llega
  assert.equal(suavizar(0, -20, 5000, 90), -20); // después de una pausa larga llega de una
  assert.equal(suavizar(-5, -20, -16, 90), -5); // si el reloj va hacia atrás no se mueve
});
