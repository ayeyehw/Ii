// Red del calabozo en grupo: qué se manda de cada monstruo, cómo se suaviza el movimiento y cómo se igualan los relojes.
import test from 'node:test'; import assert from 'node:assert/strict';
import {limpio, bufPush, bufEn, ajustarReloj, RETRASO} from '../public/jornada/calabozo-red.mjs';

test('limpio: deja números redondeados, textos y objetos simples; saca funciones, Sets y referencias profundas', () => {
  const e = {k: 'z', x: 10.1234, y: 5.55, hp: 3.333333, muerto: 0, f: () => 1, s: new Set([1]), quema: {n: 3, d: 0.4567}, sigue: {a: {b: {c: 1}}}, lista: [1.234, 'a'], nada: undefined, _local: 1};
  assert.deepEqual(limpio(e), {k: 'z', x: 10.12, y: 5.55, hp: 3.33, muerto: 0, quema: {n: 3, d: 0.46}, sigue: {a: {}}, lista: [1.23, 'a']});
  assert.equal(JSON.stringify(limpio({v: NaN, w: Infinity})), '{}', 'NaN e Infinity no viajan');
});
test('bufEn: interpola entre dos instantáneas y no se pasa de los extremos', () => {
  const b = [];
  bufPush(b, 1000, 0, 0); bufPush(b, 1100, 10, 20);
  assert.deepEqual(bufEn(b, 1050), [5, 10]);
  assert.deepEqual(bufEn(b, 900), [0, 0]); assert.deepEqual(bufEn(b, 1300), [10, 20]);
  for (let i = 0; i < 20; i++) bufPush(b, 1200 + i * 80, i, i);
  assert.ok(b.length <= 8, 'guarda solo las últimas');
  bufPush(b, 500, 99, 99); assert.notDeepEqual(bufEn(b, 2600), [99, 99], 'una vieja que llega tarde no se usa');
});
test('ajustarReloj: salto si está muy lejos, si no se acerca de a poco', () => {
  assert.equal(ajustarReloj(0, 5000), 5000);
  const r = ajustarReloj(1000, 1100); assert.ok(r > 1000 && r < 1100);
  assert.ok(RETRASO >= 80 && RETRASO <= 150);
});
