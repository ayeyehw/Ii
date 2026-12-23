import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PATIO, FAMS_PATIO, PATIO_MS, PATIO_TOP, BLANCOS, PREMIO_MEDALLA, medallaDe, topePatio, limpiarPatio, anotarPatio, pubTabla, importTabla} from '../lib/plaza-patio.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {recordsDeSemana, pubRecords, importRecords} from '../lib/plaza-records.mjs';
import {createRoom, join, handle, exportWorld, importWorld} from '../lib/plaza-core.mjs';

const SEMANA = 7 * 86400000, T0 = Date.UTC(2026, 11, 23, 15);
const nueva = (n = 1) => { const r = createRoom(); for (let i = 0; i < n; i++) join(r, 'p' + i, {name: 'Persona ' + i, owner: 'o' + i}, T0); return r; };
const prueba = (r, id, fam, d, t, ms = PATIO_MS) => { handle(r, id, {t: 'patio', k: 'va', fam}, t); return handle(r, id, {t: 'patio', k: 'fin', fam, d}, t + ms); };
const eco = (out) => out.map((o) => o.msg).find((m) => m.t === 'patio');

test('patio: cada familia tiene un arma de su familia y medallas que suben', () => {
  for (const k of FAMS_PATIO) { assert.equal(TEMPLATES[PATIO[k].arma]?.fam, k, k); const [a, b, c] = PATIO[k].med; assert.ok(a < b && b < c, k); }
  assert.deepEqual([0, 120, 200, 270].map((d) => medallaDe('espada', d)), [0, 1, 2, 3]);
  assert.equal(medallaDe('constructor', 999), 0);
  for (const b of BLANCOS) assert.ok(b.x > 40 && b.x < 344 && b.y > 90 && b.y < 190);
});
test('patio: la prueba paga cada medalla una sola vez y guarda tu mejor marca', () => {
  const r = nueva(), f = r.profiles.get('o0'), c0 = f.coins;
  let m = eco(prueba(r, 'p0', 'espada', 210, T0));
  assert.deepEqual([m.mejor, m.puesto, m.med, m.coins], [210, 1, 2, PREMIO_MEDALLA[0] + PREMIO_MEDALLA[1]]);
  m = eco(prueba(r, 'p0', 'espada', 205, T0 + 60000)); assert.deepEqual([m.mejor, m.coins], [210, 0]);
  m = eco(prueba(r, 'p0', 'espada', 300, T0 + 120000)); assert.deepEqual([m.antes, m.coins], [210, PREMIO_MEDALLA[2]]);
  assert.equal(f.coins - c0, 40); assert.equal(f.patio.espada, 300); assert.equal(r.jefeSucio, true);
});
test('patio: no vale sin empezar, antes de tiempo, con otra arma, dos veces ni con números imposibles', () => {
  const r = nueva(), f = r.profiles.get('o0');
  assert.deepEqual(handle(r, 'p0', {t: 'patio', k: 'fin', fam: 'espada', d: 100}, T0).filter((o) => o.msg.t === 'patio'), []);
  assert.equal(eco(prueba(r, 'p0', 'espada', 100, T0, 9000)), undefined);
  for (const d of [topePatio('espada') + 1, -1, 1.5, '100', null, NaN]) assert.equal(eco(prueba(r, 'p0', 'espada', d, T0 + 60000)), undefined, String(d));
  handle(r, 'p0', {t: 'patio', k: 'va', fam: 'lanza'}, T0 + 90000); assert.equal(eco(handle(r, 'p0', {t: 'patio', k: 'fin', fam: 'fusil', d: 900}, T0 + 111000)), undefined);
  assert.equal(eco(prueba(r, 'p0', '__proto__', 100, T0 + 200000)), undefined);
  assert.ok(eco(prueba(r, 'p0', 'espada', 50, T0 + 300000))); assert.equal(eco(handle(r, 'p0', {t: 'patio', k: 'fin', fam: 'espada', d: 60}, T0 + 330000)), undefined);
  assert.deepEqual(f.patio, {espada: 50});
});
test('patio: avisa a todos cuando alguien le quita el primer lugar a otra persona', () => {
  const r = nueva(2); prueba(r, 'p0', 'arco', 100, T0);
  const out = prueba(r, 'p1', 'arco', 130, T0 + 1000), a = out.find((o) => o.msg.t === 'patioRecord');
  assert.equal(a.to, 'all'); assert.equal(a.msg.quien, r.records.patio.arco[1].name); assert.equal(a.msg.d, 130);
  assert.equal(prueba(r, 'p1', 'arco', 140, T0 + 60000).some((o) => o.msg.t === 'patioRecord'), false); // superarse a sí misma no molesta a nadie
});
test('patio: la tabla guarda una marca por persona, de mayor a menor, y solo caben los mejores', () => {
  const t = {}; for (let i = 0; i < 12; i++) anotarPatio(t, 'lanza', 'o' + i, 'P' + i, null, 50 + i);
  assert.equal(t.lanza.length, PATIO_TOP); assert.equal(t.lanza[0].d, 61);
  assert.equal(anotarPatio(t, 'lanza', 'x', 'X', null, 10), 0); assert.equal(anotarPatio(t, 'lanza', 'o11', 'P11', null, 60), 0);
  assert.equal(anotarPatio(t, 'lanza', 'o5', 'P5', null, 99), 1); assert.equal(t.lanza.filter((e) => e.owner === 'o5').length, 1);
  assert.equal(JSON.stringify(pubTabla(t)).includes('owner'), false);
});
test('patio: los nombres de la madera no se borran con la semana y sobreviven al guardado', () => {
  const r = nueva(); prueba(r, 'p0', 'hacha', 200, T0);
  const w = JSON.parse(JSON.stringify(exportWorld(r))), r2 = createRoom(); importWorld(r2, w, T0);
  assert.equal(r2.records.patio.hacha[0].d, 200);
  const rs = recordsDeSemana(r2.records, T0 + SEMANA); assert.deepEqual(rs.hondo, []); assert.equal(pubRecords(rs).patio.hacha[0].d, 200);
  assert.deepEqual(importRecords({sem: 1, hondo: []}).patio, {}); // lo guardado antes de que existiera el patio
  assert.deepEqual(importTabla({espada: [{owner: 'a', d: 1e9}, null, {d: 5}, {owner: 'b', name: 'B', d: 7}], otra: [1]}), {espada: [{owner: 'b', name: 'B', d: 7, look: null}]});
  assert.deepEqual(limpiarPatio({espada: 100, lanza: -3, nada: 4, arco: 'x'}), {espada: 100});
});
