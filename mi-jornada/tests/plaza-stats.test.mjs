import test from 'node:test'; import assert from 'node:assert/strict';
import {combateMazmorra, setsDe, golpeMazmorra} from '../lib/plaza-stats.mjs';
import {SETS, TEMPLATES} from '../lib/plaza-catalog.mjs';

const cero = {fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0, def: 0, dcr: 0};

test('combateMazmorra sin equipo', () => {
  const c = combateMazmorra(cero, {}, 'espada');
  assert.equal(c.corazones, 5); assert.equal(c.armadura, 0);
  assert.equal(c.critProb, 0.05); assert.equal(c.critDano, 1.5);
  assert.equal(c.dano, 1); assert.equal(c.vel, 1); assert.deepEqual(c.especial, []);
});

test('combateMazmorra: vida, armadura y topes', () => {
  const c = combateMazmorra({...cero, agu: 8, def: 7}, {}, 'espada');
  assert.equal(c.corazones, 7); assert.equal(c.armadura, 2);
  const t = combateMazmorra({...cero, agu: 99, def: 99, cri: 99, dcr: 999, vel: 99}, {}, 'espada');
  assert.equal(t.corazones, 10); assert.equal(t.armadura, 10);
  assert.equal(t.critProb, 0.6); assert.equal(t.critDano, 3); assert.equal(t.vel, 1.3);
});

test('combateMazmorra: el daño sale de la estadística del arma', () => {
  const s = {...cero, fue: 10, agi: 5, int: 20};
  assert.equal(combateMazmorra(s, {}, 'espada').dano, 1.3);
  assert.equal(combateMazmorra(s, {}, 'arco').dano, 1.15);
  assert.equal(combateMazmorra(s, {}, 'baston').dano, 1.6);
});

test('combateMazmorra: 6 piezas activan el especial del set', () => {
  assert.deepEqual(combateMazmorra(cero, {brasa: 6, bosque: 4}, 'espada').especial, ['quema']);
  assert.deepEqual(combateMazmorra(cero, {guardian: 6}, 'espada').especial, ['escudo']);
});

test('cada set tiene bonos a las 2, 4 y 6 piezas y 6 piezas posibles', () => {
  for (const [id, s] of Object.entries(SETS)) {
    assert.deepEqual(Object.keys(s.bonus).sort(), ['2', '4']);
    assert.ok(s.especial && s.especialTxt, id);
    assert.ok(Object.values(TEMPLATES).filter((t) => t.set === id).length >= 6, id);
  }
});

test('setsDe cuenta solo lo equipado', () => {
  const bag = [{tpl: 'espada_brasa', lugar: 'equipo:arma'}, {tpl: 'anillo_brasa', lugar: 'mochila'}, {tpl: 'capa_brasa', lugar: 'equipo:capa'}, {tpl: 'casco_cuero', lugar: 'equipo:cabeza'}];
  assert.deepEqual(setsDe(bag), {brasa: 2});
});

test('golpeMazmorra: crítico multiplica según la suerte', () => {
  const c = combateMazmorra({...cero, fue: 10}, {}, 'espada');
  assert.deepEqual(golpeMazmorra(2, c, () => 0.99), {dano: 2.6, crit: false});
  assert.deepEqual(golpeMazmorra(2, c, () => 0.01), {dano: 3.9, crit: true});
});
