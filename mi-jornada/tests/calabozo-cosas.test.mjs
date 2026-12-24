import test from 'node:test';
import assert from 'node:assert/strict';
import {COSAS, CLAVES, DIBUJO, SUERTE_COSA, cualCosa, nuevaCosa, listaCosa, cargarCosa} from '../lib/calabozo-cosas.mjs';

test('cachivaches: seis, con nombre, texto que cabe y dibujo completo', () => {
  assert.equal(CLAVES.length, 6);
  for (const k of CLAVES) { const c = COSAS[k], d = DIBUJO[k]; assert.ok(c.nom && c.nom.length <= 26, c.nom); assert.ok(c.txt.length <= 78, `${k}: ${c.txt.length}`); assert.ok(c.salas >= 1 && c.salas <= 4); assert.ok(d.length >= 14 && d.every((f) => f.length === d[0].length), k); assert.ok(new Set(d.join('')).size >= 6, 'con sombras, no plano'); }
});
test('cachivaches: vienen listos, se gastan y se recargan sala por sala', () => {
  const c = nuevaCosa('sello'); assert.ok(listaCosa(c)); c.carga = 0; for (let i = 1; i < COSAS.sello.salas; i++) { cargarCosa(c); assert.ok(!listaCosa(c)); } cargarCosa(c); assert.ok(listaCosa(c)); cargarCosa(c); assert.equal(c.carga, COSAS.sello.salas);
  assert.equal(cargarCosa(null), null); assert.ok(!listaCosa(null));
});
test('cachivaches: la suerte alcanza a todos y no repite el que llevas', () => {
  const v = new Set(); for (let i = 0; i < 100; i++) v.add(cualCosa(i / 100)); assert.equal(v.size, 6); for (let i = 0; i <= 10; i++) assert.notEqual(cualCosa(i / 10, 'reloj'), 'reloj'); assert.ok(SUERTE_COSA.elite < 0.6);
});
