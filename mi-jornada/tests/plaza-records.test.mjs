// Récords del descenso: el piso más hondo y la partida ganada más rápida de la semana.
import test from 'node:test'; import assert from 'node:assert/strict';
import {RECORDS_BOSQUE} from '../lib/plaza-bosque.mjs';
import {nuevosRecords, recordsDeSemana, anotarHondo, anotarTiempo, pubRecords, importRecords, CARTEL_RECORDS, RECORDS_TOP} from '../lib/plaza-records.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);

test('récords: más hondo y más rápido; formato viejo se descarta', () => {
  const r = nuevosRecords(3);
  assert.equal(anotarHondo(r, 'a', 'Ana', null, 7), 1); assert.equal(anotarHondo(r, 'b', 'Beto', null, 9), 1);
  assert.equal(anotarHondo(r, 'a', 'Ana', null, 5), 0, 'más arriba no cuenta');
  assert.equal(anotarHondo(r, 'c', 'Caro', null, 9), 2, 'empate: queda después');
  assert.equal(anotarTiempo(r, 'a', 'Ana', null, 1800000), 1);
  assert.equal(anotarTiempo(r, 'a', 'Ana', null, 1900000), 0);
  assert.deepEqual(pubRecords(r).hondo.map((e) => e.piso), [9, 9, 7]);
  assert.ok(!('owner' in pubRecords(r).hondo[0]));
  assert.equal(importRecords({sem: 3, maz: {cripta: []}}), null);
  for (let i = 0; i < 9; i++) anotarHondo(r, 'x' + i, 'X', null, 1);
  assert.equal(r.hondo.length, RECORDS_TOP);
  assert.equal(anotarHondo(r, '', 'Z', null, 16), 0); assert.equal(anotarTiempo(r, 'z', 'Z', null, 0), 0);
});
test('récords: la tabla parte en blanco con la semana nueva y sobrevive al guardado', () => {
  const r = recordsDeSemana(null, DIA); anotarHondo(r, 'a', 'Ana', {c: 3}, 6); anotarTiempo(r, 'a', 'Ana', {c: 3}, 120000);
  assert.equal(recordsDeSemana(r, DIA + 3600000), r);
  assert.equal(recordsDeSemana(r, DIA + 7 * 86400000).hondo.length, 0);
  const back = importRecords(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(back.hondo, [{owner: 'a', name: 'Ana', piso: 6, look: {c: 3}}]);
  assert.deepEqual(back.tiempo, [{owner: 'a', name: 'Ana', ms: 120000, look: {c: 3}}]);
  assert.equal(importRecords({sem: 'x'}), null);
  assert.deepEqual([CARTEL_RECORDS.map, CARTEL_RECORDS.x, CARTEL_RECORDS.y], ['bosque', RECORDS_BOSQUE.x, RECORDS_BOSQUE.y]);
});
