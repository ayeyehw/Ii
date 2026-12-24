import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoom, join, handle, exportWorld, importWorld} from '../lib/plaza-core.mjs';
import {TUMBAS, tumbaOk, anotarTumba, tumbasPara, repartirTumbas, epitafio} from '../lib/plaza-tumbas.mjs';
import {generarPiso} from '../lib/plaza-descenso.mjs';

const DIA = Date.UTC(2026, 11, 24, 15);
test('tumbas: mueres y los demás la ven al bajar; tú no ves la tuya; sobrevive al guardado', () => {
  const r = createRoom(); for (const [c, o, n] of [['c1', 'ana', 'Ana'], ['c2', 'beto', 'Beto']]) join(r, c, {owner: o, name: n, look: null, admin: false}, DIA);
  const abre = (c, t) => handle(r, c, {t: 'calabozo'}, t).find((o) => o.msg?.t === 'calabozo').msg, m = abre('c1', DIA + 3000); assert.deepEqual(m.tumbas, []);
  handle(r, 'c1', {t: 'calabozoFin', id: m.id, tu: {h: 'bodega', t: 'pelea', n: 0, x: 150, y: 180}}, DIA + 9000);
  const r2 = createRoom(); importWorld(r2, JSON.parse(JSON.stringify(exportWorld(r)))); assert.equal(r2.tumbas.length, 1);
  const b = abre('c2', DIA + 12000).tumbas; assert.equal(b.length, 1); assert.equal(b[0].name, 'Ana'); assert.equal(b[0].owner, undefined, 'el dueño no viaja'); assert.equal(b[0].piso, 1);
  assert.deepEqual(abre('c1', DIA + 15000).tumbas, []);
});
test('tumbas: lo que manda el teléfono se limpia, y nunca se juntan de más', () => {
  assert.equal(tumbaOk(null), null); assert.equal(tumbaOk({x: 'a', y: 2}), null); assert.deepEqual(tumbaOk({h: '<b>', t: 'zzz', n: 99, x: 1e9, y: -5}), {h: null, t: 'pelea', n: 0, x: 620, y: 60});
  let l = []; for (let i = 0; i < 90; i++) l = anotarTumba(l, 'p' + i, 'P', 1 + i % 24, {x: 100, y: 100}, DIA + i); assert.equal(l.length, TUMBAS.max); assert.ok(tumbasPara(l, 'x', DIA + 100).length <= TUMBAS.enviar);
  l = anotarTumba([], 'ana', 'Ana', 3, {x: 100, y: 100}, DIA); l = anotarTumba(l, 'ana', 'Ana', 3, {x: 200, y: 100}, DIA + 5); assert.equal(l.length, 1); assert.equal(tumbasPara(l, 'x', DIA + 15 * 86400000).length, 0, 'se van solas');
});
test('tumbas: caen en la misma sala hecha a mano, una por sala y dos por piso', () => {
  let vio = 0; for (let s = 1; s < 30; s++) { const m = generarPiso(s, 2), h = m.salas.find((q) => q.hecha)?.hecha, l = [{piso: 2, h, t: 'pelea', n: 0, x: 90, y: 90, name: 'A'}, {piso: 2, h: null, t: 'jefe', n: 0, x: 90, y: 90, name: 'B'}, {piso: 2, h: null, t: 'pelea', n: 1, x: 90, y: 90, name: 'C'}, {piso: 3, h, t: 'pelea', n: 0, x: 90, y: 90, name: 'D'}];
    const R = repartirTumbas(l, 2, m.salas); assert.ok(R.size <= TUMBAS.porPiso); for (const [id, e] of R) { assert.equal(e.piso, 2); if (e.h && m.salas.find((q) => q.hecha === e.h)) { assert.equal(m.salas[id].hecha, e.h); vio++; } } }
  assert.ok(vio > 5); assert.ok(epitafio({piso: 1, x: 2, y: 3, name: 'Ana'}).length <= 46);
});
