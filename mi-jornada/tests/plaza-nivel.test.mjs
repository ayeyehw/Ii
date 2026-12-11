import test from 'node:test'; import assert from 'node:assert/strict';
import {NIVEL_MAX, xpPara, nivelDe, reqNivel} from '../lib/plaza-nivel.mjs';
import {combateMazmorra} from '../lib/plaza-stats.mjs';

test('nivelDe: empieza en 1 y sube con la experiencia', () => {
  assert.deepEqual(nivelDe(0), {nivel: 1, xp: 0, falta: xpPara(1)});
  assert.equal(nivelDe(xpPara(1)).nivel, 2);
  assert.equal(nivelDe(xpPara(1) - 1).nivel, 1);
  assert.equal(nivelDe(-5).nivel, 1);
});

test('nivelDe: tope en 50', () => {
  const r = nivelDe(1e9); assert.equal(r.nivel, NIVEL_MAX); assert.equal(r.falta, 0);
});

test('la curva crece y llegar al 50 cuesta entre 40 mil y 70 mil', () => {
  let tot = 0; for (let n = 1; n < NIVEL_MAX; n++) { assert.ok(xpPara(n + 1) > xpPara(n)); tot += xpPara(n); }
  assert.ok(tot > 40000 && tot < 70000, String(tot));
});

test('reqNivel por calidad: lo común no pide nivel', () => {
  assert.equal(reqNivel('espada_palo'), 1);
  assert.equal(reqNivel('espada_hierro'), 1);
  assert.equal(reqNivel('espada_brasa'), 10);
  assert.equal(reqNivel('martillo_fuente'), 20);
  assert.equal(reqNivel('espada_piedra'), 30);
  assert.equal(reqNivel('no_existe'), 1);
});


test('el nivel suma daño y corazones en la mazmorra', () => {
  const c1 = combateMazmorra({}, {}, 'espada', 1), c50 = combateMazmorra({}, {}, 'espada', 50), c10 = combateMazmorra({}, {}, 'espada', 10);
  assert.equal(c1.dano, 1); assert.equal(c1.corazones, 3);
  assert.equal(c10.corazones, 3); assert.equal(c50.corazones, 6); assert.equal(c50.dano, 1.98);
});
