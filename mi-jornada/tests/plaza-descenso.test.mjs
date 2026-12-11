import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {generarMazmorra} from '../lib/plaza-salas.mjs';
import {etapaDe, escalaPiso, generarPiso, semillaPiso, ETAPAS, PISOS} from '../lib/plaza-descenso.mjs';

test('etapaDe reparte 4 pisos por etapa', () => {
  assert.deepEqual(etapaDe(1), {etapa: 0, maz: 'cripta', n: 1});
  assert.deepEqual(etapaDe(8), {etapa: 1, maz: 'catedral', n: 4});
  assert.deepEqual(etapaDe(16), {etapa: 3, maz: 'infierno', n: 4});
  assert.deepEqual(etapaDe(99), etapaDe(16));
  assert.equal(PISOS, 16); assert.deepEqual(ETAPAS, ['cripta', 'catedral', 'fortaleza', 'infierno']);
});
test('escalaPiso sube parejo', () => {
  assert.deepEqual(escalaPiso(1), {hp: 1, dano: 0});
  assert.deepEqual(escalaPiso(6), {hp: 1.3, dano: 0.25});
  assert.deepEqual(escalaPiso(16), {hp: 1.9, dano: 0.75});
});
test('semillaPiso: distinta por piso, entero sin signo', () => {
  const v = new Set(); for (let p = 1; p <= 16; p++) { const s = semillaPiso(42, p); assert.ok(Number.isInteger(s) && s >= 0); v.add(s); }
  assert.equal(v.size, 16);
});
test('generarPiso: 5-6 salas, portal o jefe al fondo, sin tesoro, igual con la misma semilla', () => {
  for (let p = 1; p <= 16; p++) for (const s of [1, 77, 4242]) {
    const m = generarPiso(s, p), sin = m.salas.filter((x) => x.tipo !== 'secreta');
    assert.ok(sin.length >= 5 && sin.length <= 6, `piso ${p}: ${sin.length}`);
    assert.equal(m.salas.filter((x) => x.tipo === (p % 4 ? 'portal' : 'jefe')).length, 1);
    assert.equal(m.salas.filter((x) => x.tipo === (p % 4 ? 'jefe' : 'portal')).length, 0);
    assert.equal(m.salas.filter((x) => x.tipo === 'tesoro').length, 0);
    assert.ok(m.salas.filter((x) => x.tipo === 'altar').length <= 1 && m.salas.filter((x) => x.tipo === 'elite').length <= 1);
    if (p % 4) assert.ok(m.salas.find((x) => x.tipo === 'portal').monstruos.length > 0);
    assert.deepEqual(generarPiso(s, p), m);
    assert.equal(m.maz, etapaDe(p).maz);
  }
});
test('más monstruos en el piso 4 que en el 1 de la misma etapa', () => {
  const tot = (p) => [1, 2, 3, 4, 5, 6, 7, 8].reduce((a, s) => a + generarPiso(s, p).salas.reduce((b, x) => b + x.monstruos.length, 0) / generarPiso(s, p).salas.filter((x) => x.monstruos.length).length, 0);
  assert.ok(tot(4) > tot(1));
});
test('generarMazmorra sin opciones sigue igual', () => {
  let s = ''; for (const m of ['cripta', 'catedral', 'fortaleza', 'infierno']) for (const x of [1, 123, 999]) s += JSON.stringify(generarMazmorra(x, m));
  assert.equal(createHash('sha1').update(s).digest('hex'), '592b521ae843aafac5be1b7e42322f592b0073bd');
});
