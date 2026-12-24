import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {generarMazmorra} from '../lib/plaza-salas.mjs';
import {etapaDe, escalaPiso, generarPiso, semillaPiso, ETAPAS, PISOS} from '../lib/plaza-descenso.mjs';

test('etapaDe reparte 4 pisos por etapa', () => {
  assert.deepEqual(etapaDe(1), {etapa: 0, maz: 'cripta', n: 1});
  assert.deepEqual(etapaDe(8), {etapa: 1, maz: 'catedral', n: 4});
  assert.deepEqual(etapaDe(16), {etapa: 3, maz: 'infierno', n: 4});
  assert.deepEqual(etapaDe(20), {etapa: 4, maz: 'grieta', n: 4});
  assert.deepEqual(etapaDe(24), {etapa: 5, maz: 'guarida', n: 4});
  assert.deepEqual(etapaDe(99), etapaDe(24));
  assert.equal(PISOS, 24); assert.deepEqual(ETAPAS, ['cripta', 'catedral', 'fortaleza', 'infierno', 'grieta', 'guarida']);
});
test('escalaPiso sube parejo', () => {
  // estilo Isaac: el piso 1 ya pide 4-6 golpes, sube rápido hasta el 4 y después parejo
  assert.deepEqual(escalaPiso(1), {hp: 2.7, dano: -0.5, jefe: 1});
  assert.deepEqual(escalaPiso(6), {hp: 3.75, dano: 0, jefe: 1.3});
  assert.deepEqual(escalaPiso(12), {hp: 4.65, dano: 0.25, jefe: 1.66});
  assert.deepEqual(escalaPiso(16), {hp: 5.37, dano: 0.25, jefe: 1.9});
});
test('semillaPiso: distinta por piso, entero sin signo', () => {
  const v = new Set(); for (let p = 1; p <= 16; p++) { const s = semillaPiso(42, p); assert.ok(Number.isInteger(s) && s >= 0); v.add(s); }
  assert.equal(v.size, 16);
});
test('generarPiso: 5-6 salas, portal o jefe al fondo, sin tesoro, igual con la misma semilla', () => {
  for (let p = 1; p <= 16; p++) for (const s of [1, 77, 4242]) {
    const m = generarPiso(s, p), sin = m.salas.filter((x) => !['secreta', 'tienda', 'reto', 'trato', 'rescate'].includes(x.tipo));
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
test('generarMazmorra sin opciones sigue igual (huella al 23-dic, con la tropa nueva en la fortaleza)', () => {
  let s = ''; for (const m of ['cripta', 'catedral', 'fortaleza', 'infierno']) for (const x of [1, 123, 999]) s += JSON.stringify(generarMazmorra(x, m));
  assert.equal(createHash('sha1').update(s).digest('hex'), '20e0d333de668128c84a27f317a880227e61d6a8');
});

import {ARMA_INICIAL, MITICAS, armaDescenso, ofertaCofre, armaElite, armaSecreta, armaJefeEtapa, armasPosibles, armaValida} from '../lib/plaza-descenso.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {azar} from '../lib/plaza-salas.mjs';
import {RANGO_Q} from '../lib/plaza-botin.mjs';

test('arma inicial: espada común', () => { assert.equal(ARMA_INICIAL, 'hx044'); assert.equal(TEMPLATES.hx044.fam, 'espada'); assert.equal(TEMPLATES.hx044.q, 1); });
test('ofertas: deterministas, sin cofre al empezar etapa', () => {
  assert.deepEqual(ofertaCofre(9, 1), []); assert.deepEqual(ofertaCofre(9, 5), []); assert.deepEqual(ofertaCofre(9, 13), []);
  const o = ofertaCofre(9, 2); assert.equal(o.length, 3); assert.deepEqual(o, ofertaCofre(9, 2));
  assert.deepEqual(o.map((c) => c.k), ['arma', 'arma', 'bend']);
  assert.ok(o.slice(0, 2).every((c) => TEMPLATES[c.id]?.slot === 'arma'));
  assert.notEqual(o[0].id, o[1].id);
});
test('legendarias solo desde la fortaleza; míticas solo en el infierno', () => {
  const r = azar(1); let legF = 0, mitI = 0;
  for (let i = 0; i < 4000; i++) {
    for (const t of ['cofre', 'elite', 'secreta', 'jefe']) {
      assert.ok(TEMPLATES[armaDescenso('cripta', t, r)].q < 5);
      assert.ok(TEMPLATES[armaDescenso('catedral', t, r)].q < 5);
      const f = armaDescenso('fortaleza', t, r); assert.ok(!MITICAS.includes(f)); if (TEMPLATES[f].q === 5) legF++;
      if (MITICAS.includes(armaDescenso('infierno', t, r))) mitI++;
    }
  }
  assert.ok(legF > 0 && mitI > 0);
});
test('élite y secreta: solo si el piso las tiene', () => {
  for (let s = 1; s < 30; s++) for (let p = 1; p <= 16; p++) {
    const m = generarPiso(s, p);
    assert.equal(armaElite(s, p) !== null, m.salas.some((x) => x.tipo === 'elite'));
    assert.equal(armaSecreta(s, p) !== null, m.salas.some((x) => x.tipo === 'secreta'));
  }
});
test('armasPosibles: solo lo que se pudo ofrecer hasta ese piso', () => {
  const s = 31, p3 = armasPosibles(s, 3);
  assert.ok(p3.has(ARMA_INICIAL) && p3.has(ofertaCofre(s, 2)[0].id) && p3.has(ofertaCofre(s, 3)[1].id));
  assert.ok(!p3.has(ofertaCofre(s, 4)[0].id) || [...ofertaCofre(s, 2), ...ofertaCofre(s, 3)].some((c) => c.id === ofertaCofre(s, 4)[0].id) || armaElite(s, 1) === ofertaCofre(s, 4)[0].id);
  const j = armaJefeEtapa(s, 0);
  assert.ok(armasPosibles(s, 4, true).has(j));
  assert.ok(armasPosibles(s, 5).has(j));
});
test('armaValida: id inventado no, retirada con tope de calidad de la etapa', () => {
  assert.equal(armaValida(31, 16, 'hx999', {retirada: false, etapa: 3}), false);
  assert.equal(armaValida(31, 16, 'nada', {retirada: false, etapa: 3}), false);
  assert.equal(armaValida(31, 4, ARMA_INICIAL, {retirada: true, etapa: 0}), true);
  for (let s = 1; s < 60; s++) {
    const alta = [...armasPosibles(s, 12, true)].find((id) => TEMPLATES[id].q > RANGO_Q.fortaleza[1]);
    if (alta) { assert.equal(armaValida(s, 12, alta, {retirada: true, etapa: 2}), false); assert.equal(armaValida(s, 12, alta, {retirada: false, etapa: 3}), true); return; }
  }
  assert.fail('no salió ninguna arma sobre el tope en 60 semillas');
});

import {minPiso} from '../lib/plaza-descenso.mjs';
test('minPiso cuenta las salas de pelea y el jefe', () => {
  for (const p of [3, 4]) {
    const m = generarPiso(5, p), n = m.salas.filter((x) => ['pelea', 'elite', 'portal'].includes(x.tipo)).length;
    assert.equal(minPiso(5, p), n * 6000 + (p === 4 ? 5000 : 0));
  }
});
