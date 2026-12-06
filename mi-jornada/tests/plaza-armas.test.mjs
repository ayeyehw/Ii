// Reglas puras del combate: familias, geometría de los golpes, daño de la plaza y balas.
import test from 'node:test'; import assert from 'node:assert/strict';
import {FAM, TOPE_PLAZA, angulo, enCono, enLinea, segmentoToca, danoPlaza, nuevaBala, posBala, esperaDe, cargaLlena, rodarEspera, RODAR_ESPERA} from '../lib/plaza-armas.mjs';

test('enCono: la espada pega en diagonal y no por la espalda', () => {
  assert.ok(enCono(0, 0, Math.PI / 4, 30, 120, 15, 15));
  assert.ok(!enCono(0, 0, Math.PI / 4, 30, 120, -15, -15));
  assert.ok(!enCono(0, 0, 0, 30, 120, 60, 0), 'muy lejos');
});
test('enCono con 360 pega alrededor (hacha)', () => { assert.ok(enCono(0, 0, 0, 28, 360, -20, 5)); });
test('enLinea: la lanza llega lejos pero es angosta', () => {
  assert.ok(enLinea(0, 0, Math.PI / 2, 48, 10, 2, 44)); assert.ok(!enLinea(0, 0, Math.PI / 2, 48, 10, 20, 30));
  assert.ok(!enLinea(0, 0, Math.PI / 2, 48, 10, 0, -20), 'no hacia atrás');
});
test('segmentoToca', () => { assert.ok(segmentoToca(0, 0, 100, 0, 50, 4, 6)); assert.ok(!segmentoToca(0, 0, 100, 0, 50, 20, 6)); });
test('angulo: rechaza basura y normaliza', () => {
  for (const x of [NaN, Infinity, '1', null, undefined]) assert.equal(angulo(x), null);
  assert.ok(Math.abs(angulo(3 * Math.PI) - Math.PI) < 1e-9);
  assert.ok(Math.abs(angulo(-Math.PI / 2) + Math.PI / 2) < 1e-9);
});
test('danoPlaza: el equipo pesa poco y hay tope', () => {
  assert.equal(danoPlaza('espada', {fue: 0}, {}), 2);
  assert.equal(danoPlaza('espada', {fue: 99}, {}), 3);
  assert.equal(danoPlaza('hacha', {fue: 99}, {crit: true}), TOPE_PLAZA);
  assert.equal(danoPlaza('arco', {agi: 0}, {carga: 1}), 3);
  assert.equal(danoPlaza('arco', {agi: 0}, {carga: 0}), 1);
  assert.equal(danoPlaza('puño', {}, {}), 1);
});
test('posBala avanza con el tiempo y termina en su alcance', () => {
  const b = nuevaBala({id: 'b', por: 'p', map: 'plaza', x: 0, y: 0, ang: 0, fam: 'tirador', q: 1, now: 1000});
  assert.equal(Math.round(posBala(b, 1500).x), 90);
  assert.ok(!posBala(b, 1500).fin);
  assert.ok(posBala(b, 1000 + 1000 * 170 / 180 + 1).fin);
});
test('arco con carga llena atraviesa; sin carga no', () => {
  const k = (c) => nuevaBala({id: 'b', por: 'p', map: 'plaza', x: 0, y: 0, ang: 0, fam: 'arco', q: 1, carga: c, now: 0}).atraviesa;
  assert.equal(k(1), true); assert.equal(k(0.1), false);
});
test('Velocidad acorta la espera hasta 20 %; Agilidad carga el arco más rápido', () => {
  assert.equal(esperaDe('espada', {vel: 0}), FAM.espada.espera);
  assert.equal(esperaDe('espada', {vel: 99}), Math.round(FAM.espada.espera * 0.8));
  assert.equal(cargaLlena({agi: 0}), 900); assert.equal(cargaLlena({agi: 99}), 675);
  assert.equal(rodarEspera({vel: 99}), Math.round(RODAR_ESPERA * 0.8));
});
test('todas las familias tienen tipo y espera', () => {
  for (const f of ['puño', 'espada', 'lanza', 'hacha', 'arco', 'tirador', 'baston']) assert.ok(FAM[f]?.tipo && FAM[f].espera > 0, f);
});
