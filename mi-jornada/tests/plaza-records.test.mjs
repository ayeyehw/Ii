// Récords del calabozo: el mejor tiempo de la semana por mazmorra, medido por el servidor.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, exportWorld, importWorld} from '../lib/plaza-core.mjs';
import {nuevosRecords, recordsDeSemana, anotarRecord, pubRecords, importRecords, CARTEL_RECORDS, RECORDS_TOP} from '../lib/plaza-records.mjs';
import {semanaDe} from '../lib/plaza-jefe.mjs';
import {MAPS} from '../lib/plaza-maps.mjs';
import {CAL_OLAS} from '../lib/plaza-calabozo.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);
const msgs = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg);

test('récords: cada uno una vez por mazmorra, ordenados y solo los 5 mejores', () => {
  const r = nuevosRecords(1);
  assert.equal(anotarRecord(r, 'cripta', 'a', 'Ana', null, 90000), 1);
  assert.equal(anotarRecord(r, 'cripta', 'b', 'Beto', null, 80000), 1);
  assert.equal(anotarRecord(r, 'cripta', 'a', 'Ana', null, 95000), 0, 'un tiempo peor no cambia nada');
  assert.equal(anotarRecord(r, 'cripta', 'a', 'Ana', null, 70000), 1);
  assert.deepEqual(r.maz.cripta.map((e) => e.owner), ['a', 'b']);
  for (let i = 0; i < 6; i++) anotarRecord(r, 'cripta', 'x' + i, 'X', null, 100000 + i);
  assert.equal(r.maz.cripta.length, RECORDS_TOP);
  assert.equal(anotarRecord(r, 'cripta', 'z', 'Z', null, 999999), 0);
  assert.equal(anotarRecord(r, 'nada', 'z', 'Z', null, 1), 0);
  assert.ok(!('owner' in pubRecords(r).cripta[0]));
});
test('récords: la tabla parte en blanco con la semana nueva y sobrevive al guardado', () => {
  const r = recordsDeSemana(null, DIA); anotarRecord(r, 'catedral', 'a', 'Ana', {c: 3}, 120000);
  assert.equal(recordsDeSemana(r, DIA + 3600000), r);
  assert.equal(recordsDeSemana(r, DIA + 7 * 86400000).maz.catedral.length, 0);
  const back = importRecords(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(back.maz.catedral, [{owner: 'a', name: 'Ana', ms: 120000, look: {c: 3}}]);
  assert.equal(importRecords({sem: 'x'}), null);
  assert.ok(MAPS[CARTEL_RECORDS.map].objects.some(([k, x, y]) => k === 'letrero' && x === CARTEL_RECORDS.x && y === CARTEL_RECORDS.y));
});
test('récords: ganarle al jefe anota el tiempo del servidor y el primer lugar se anuncia a todos', () => {
  const room = createRoom();
  join(room, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, DIA);
  const ab = msgs(handle(room, 'c1', {t: 'calabozo', maz: 'cripta'}, DIA), 'calabozo')[0];
  const fin = DIA + 240000;
  const out = handle(room, 'c1', {t: 'calabozoFin', id: ab.id, olas: CAL_OLAS, jefe: true, cofres: 0}, fin);
  const rc = out.filter((o) => o.msg.t === 'recordCal');
  assert.deepEqual(rc.map((o) => o.to).sort(), ['all', 'self']);
  assert.equal(rc[0].msg.ms, 240000);
  const tabla = msgs(handle(room, 'c1', {t: 'records'}, fin + 1000), 'records')[0];
  assert.deepEqual(tabla.maz.cripta.map((e) => [e.name, e.ms]), [['Ana', 240000]]);
  assert.ok(tabla.fin > 0);
  const otra = createRoom(); importWorld(otra, JSON.parse(JSON.stringify(exportWorld(room))));
  assert.equal(otra.records.maz.cripta[0].ms, 240000);
  assert.equal(otra.records.sem, semanaDe(fin));
});
test('récords: perder o no llegar al jefe no anota nada', () => {
  const room = createRoom();
  join(room, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, DIA);
  const ab = msgs(handle(room, 'c1', {t: 'calabozo', maz: 'cripta'}, DIA), 'calabozo')[0];
  const out = handle(room, 'c1', {t: 'calabozoFin', id: ab.id, olas: 3, jefe: false, cofres: 0}, DIA + 200000);
  assert.equal(msgs(out, 'recordCal').length, 0);
});
