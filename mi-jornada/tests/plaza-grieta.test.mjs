import test from 'node:test';
import assert from 'node:assert/strict';
import {etapaDe, escalaPiso, generarPiso, esFinal, ULTIMA, botinDe, armaDescenso, armaJefeEtapa, armaValida, armasPosibles} from '../lib/plaza-descenso.mjs';
import {MUNDOS, FRACTURAS, azar} from '../lib/plaza-salas.mjs';
import {MAZMORRAS} from '../lib/plaza-calabozo.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {RANGO_Q} from '../lib/plaza-botin.mjs';

test('la grieta: etapa aparte al final, cuatro pisos y un mundo de arte por piso', () => {
  assert.equal(ULTIMA, 5); assert.equal(etapaDe(17).maz, 'grieta'); assert.ok(MAZMORRAS.grieta.jefeHp > 0);
  assert.ok(esFinal(3) && esFinal(4) && esFinal(5) && !esFinal(2));
  for (let s = 1; s < 40; s++) for (let n = 2; n <= 4; n++) { // el piso 21 es el tramo 1 por piezas (plaza-guarida.test.mjs)
    const m = generarPiso(s, 16 + n);
    assert.equal(m.mundo, MUNDOS[n - 1]);
    const normales = m.salas.filter((x) => x.tipo !== 'secreta').length;
    assert.ok(normales === 7 || normales === 8, `piso ${16 + n} semilla ${s}: ${normales}`);
    assert.equal(m.salas.some((x) => x.tipo === 'jefe'), n === 4);
    for (const x of m.salas) assert.deepEqual(x.jarrones, []);
  }
  assert.equal(generarPiso(5, 13).mundo, undefined); // las demás etapas no cambian
});
test('la grieta: los bichos de cada mundo', () => {
  const de = (n) => { const out = new Set(); for (let s = 1; s < 60; s++) for (const x of generarPiso(s, 16 + n).salas) for (const k of x.monstruos) out.add(k); return out; };
  assert.ok(de(1).has('n') && de(1).has('u') && !de(1).has('w'));
  assert.ok(de(3).has('w') && de(4).has('w'));
  for (let n = 1; n <= 4; n++) for (const k of de(n)) assert.ok('nuwaekfcbi'.includes(k), `${n}: ${k}`);
});
test('la grieta: cada piso tiene salas fracturadas de otro mundo', () => {
  const vistos = new Set();
  for (let s = 1; s < 60; s++) for (let n = 2; n <= 4; n++) { // el piso 21 es el tramo 1 por piezas (plaza-guarida.test.mjs)
    const m = generarPiso(s, 16 + n), rotas = m.salas.filter((x) => x.mundo);
    assert.ok(rotas.length >= 1, `piso ${16 + n} semilla ${s}`);
    for (const x of rotas) {
      vistos.add(x.mundo);
      assert.ok(x.tipo === 'pelea' || x.tipo === 'elite'); assert.notEqual(x.mundo, m.mundo);
      assert.equal(!!x.telas, x.mundo === 'templo'); assert.equal(!!x.lluvia, x.mundo === 'paramo');
      if (x.lluvia) assert.ok(x.monstruos.filter((k) => k === 'k').length >= 2);
      for (const [tx, ty] of x.telas || []) { assert.ok(tx >= 56 && tx <= 328 && ty >= 84 && ty <= 188); assert.ok(Math.hypot(tx - 192, ty - 132) > 40); }
    }
    assert.deepEqual(generarPiso(s, 16 + n), m); // igual en el cliente y el servidor
  }
  for (const w of [...MUNDOS, ...FRACTURAS]) assert.ok(vistos.has(w), w);
  for (const x of generarPiso(5, 13).salas) assert.equal(x.mundo, undefined);
});
test('la grieta: dura como la fortaleza alta y suelta botín del infierno', () => {
  assert.deepEqual(escalaPiso(17), {hp: 3.6, dano: 0.25, jefe: 1.7});
  assert.deepEqual(escalaPiso(20), {hp: 4.8, dano: 0.25, jefe: 1.7});
  assert.equal(botinDe('grieta'), 'infierno'); assert.equal(botinDe('cripta'), 'cripta');
  const r = azar(7);
  for (let i = 0; i < 50; i++) { const id = armaDescenso('grieta', 'cofre', r); assert.ok(TEMPLATES[id], id); }
  const jefe = armaJefeEtapa(99, 4); assert.ok(TEMPLATES[jefe]); assert.ok(armasPosibles(99, 20, true).has(jefe));
  assert.ok(armaValida(99, 20, jefe, {retirada: false, etapa: 4}));
  assert.deepEqual(RANGO_Q[botinDe('grieta')], RANGO_Q.infierno);
});
test('la guarida de las linternas: etapa aparte tras la grieta, sus propios bichos y sin fracturas', () => {
  assert.equal(etapaDe(21).maz, 'guarida'); assert.equal(etapaDe(24).n, 4); assert.ok(MAZMORRAS.guarida.jefeHp > 0);
  assert.equal(botinDe('guarida'), 'infierno');
  const vistos = new Set();
  for (let s = 1; s < 50; s++) for (let n = 4; n <= 4; n++) { // los pisos 21, 22 y 23 son los tramos 1, 2 y 3 por piezas (plaza-guarida.test.mjs)
    const m = generarPiso(s, 20 + n);
    assert.equal(m.mundo, 'guarida');
    const normales = m.salas.filter((x) => x.tipo !== 'secreta').length;
    assert.ok(normales === 7 || normales === 8, `piso ${20 + n} semilla ${s}: ${normales}`);
    assert.equal(m.salas.some((x) => x.tipo === 'jefe'), n === 4);
    for (const x of m.salas) { assert.equal(x.mundo, undefined); assert.deepEqual(x.jarrones, []); for (const k of x.monstruos) { vistos.add(k); assert.ok('qhLnkuafi'.includes(k), `${20 + n}: ${k}`); } }
    assert.deepEqual(generarPiso(s, 20 + n), m);
  }
  for (const k of 'qhLu') assert.ok(vistos.has(k), k);
});
