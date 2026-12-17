import test from 'node:test';
import assert from 'node:assert/strict';
import {notaGuarida, NOTAS, cofreGrande, premioVuelta, PIEZAS_COLOSO, limpiarGuPerfil} from '../lib/plaza-guarida.mjs';
import {nuevosRecords, anotarGuarida, pubRecords, importRecords} from '../lib/plaza-records.mjs';

const fijo = (...v) => { let i = 0; return () => v[Math.min(i++, v.length - 1)]; };
const M = 60000;

test('la nota sale de las caídas y el tiempo', () => {
  assert.equal(notaGuarida(11 * M, 0), 'S');
  assert.equal(notaGuarida(13 * M, 0), 'A');
  assert.equal(notaGuarida(11 * M, 1), 'A');
  assert.equal(notaGuarida(20 * M, 2), 'B');
  assert.equal(notaGuarida(26 * M, 0), 'C');
  assert.equal(notaGuarida(5 * M, 3), 'C');
  assert.deepEqual([NOTAS.S.tiradas, NOTAS.S.cristales, NOTAS.C.tiradas, NOTAS.C.cristales], [4, 5, 1, 2]);
});

test('el cofre grande: tiradas de la nota, cristales seguros y pieza que te falta', () => {
  const r = cofreGrande('S', {martillo: 3}, 0, fijo(0.05, 0.1, 0.9, 0.9, 0.5, 0.9, 0.5, 0.9, 0.5));
  assert.equal(r.cristales, 5); assert.equal(r.tiradas.length, 4);
  const p = r.tiradas[0]; assert.equal(p.k, 'pieza'); assert.notEqual(p.pieza, 'martillo'); assert.equal(p.q, 3); // 0.1 < 30 % azul
  assert.equal(r.tiradas.filter((t) => t.k === 'pieza').length, 1); assert.equal(r.sinPieza, 0);
  assert.ok(PIEZAS_COLOSO.includes(p.pieza));
});

test('el cofre grande: sin pieza suma al seguro y a las 10 la pieza sale sí o sí', () => {
  const nada = cofreGrande('C', {}, 4, fijo(0.99, 0.2));
  assert.equal(nada.sinPieza, 5); assert.equal(nada.tiradas[0].k, 'material'); assert.equal(nada.cristales, 2);
  const seguro = cofreGrande('C', {}, 10, fijo(0.99, 0.5, 0.5));
  assert.equal(seguro.tiradas[0].k, 'pieza'); assert.equal(seguro.tiradas[0].q, 3); assert.equal(seguro.sinPieza, 0);
});

test('la rareza depende de la nota: B nunca trae naranja', () => {
  for (const x of [0, 0.5, 0.74, 0.76, 0.999]) { const r = cofreGrande('B', {}, 0, fijo(0, x, 0.5)); assert.ok(r.tiradas[0].q <= 4); }
  assert.equal(cofreGrande('S', {}, 0, fijo(0, 0.95, 0.5)).tiradas[0].q, 5);
});

test('cada vuelta: un pétalo y un núcleo, trofeo y título la primera vez, mascota al 1 %', () => {
  const a = premioVuelta({vencedor: false, mascota: false}, fijo(0.005));
  assert.deepEqual([a.petalo, a.nucleo, a.trofeo, a.titulo, a.mascota], [1, 1, true, true, true]);
  const b = premioVuelta({vencedor: true, mascota: false}, fijo(0.5));
  assert.deepEqual([b.trofeo, b.titulo, b.mascota], [false, false, false]);
  assert.equal(premioVuelta({vencedor: true, mascota: true}, fijo(0)).mascota, false);
});

test('el perfil de la Guarida se limpia al cargar', () => {
  assert.deepEqual(limpiarGuPerfil(null), {set: {}, mat: {petalo: 0, nucleo: 0}, sinPieza: 0, cofreDia: '', vencedor: false, mascota: false});
  const g = limpiarGuPerfil({set: {martillo: 4, espada: 5, capa: 9}, mat: {petalo: 3, nucleo: -1}, sinPieza: 4, cofreDia: '2026-12-17', vencedor: 1});
  assert.deepEqual(g.set, {martillo: 4}); assert.deepEqual(g.mat, {petalo: 3, nucleo: 0}); assert.equal(g.vencedor, true);
});

test('récord de la Guarida: mejor nota primero y, a igual nota, menos tiempo', () => {
  const r = nuevosRecords(1);
  assert.equal(anotarGuarida(r, 'a', 'Ana', null, 'B', 9 * M), 1);
  assert.equal(anotarGuarida(r, 'b', 'Beto', null, 'A', 15 * M), 1);
  assert.equal(anotarGuarida(r, 'c', 'Cata', null, 'A', 13 * M), 1);
  assert.deepEqual(pubRecords(r).guarida.map((e) => [e.name, e.nota, e.ms]), [['Cata', 'A', 13 * M], ['Beto', 'A', 15 * M], ['Ana', 'B', 9 * M]]);
  assert.equal(importRecords(JSON.parse(JSON.stringify(r))).guarida.length, 3);
});
