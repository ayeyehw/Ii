import test from 'node:test';
import assert from 'node:assert/strict';
import {FAM, nuevaBala, danoBala, danoPlaza} from '../lib/plaza-armas.mjs';
import {ESPECIALES} from '../lib/plaza-especial.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';

const LAS5 = ['rm_prototipo', 'rm_pistola', 'rm_escopeta', 'rm_fusil', 'trabuco_brasa'];
const bala = (fam) => nuevaBala({id: 1, por: 'a', map: 'tierras', x: 0, y: 0, ang: 0, fam, now: 0, dano: FAM[fam].dano});

test('las cinco armas de fuego tienen su cuadro propio, su familia y su especial', () => {
  assert.deepEqual(LAS5.map((k) => TEMPLATES[k].tiro), [0, 1, 2, 3, 4]);
  for (const k of LAS5) { const t = TEMPLATES[k]; assert.ok(t.propia && FAM[t.fam] && ESPECIALES[t.fam], k); }
});
test('la escopeta pega el doble a quemarropa y suelta de lejos', () => {
  const b = bala('escopeta'); assert.equal(danoBala(b, 20), 2); assert.equal(danoBala(b, 80), 1); assert.equal(danoBala(bala('pistola'), 5), 1);
});
test('cada arma tiene su lugar: ninguna le gana a las demás en todo', () => {
  const dps = (f, n = 1) => f.dano * n / f.espera * 1000, {pistola: p, escopeta: e, fusil: s, trabuco: t} = FAM;
  assert.ok(e.alcance < t.alcance && t.alcance < p.alcance && p.alcance < s.alcance, 'alcance');
  assert.ok(dps(e, e.perdigones) > dps(p), 'la escopeta es la que más pega de cerca');
  assert.ok(dps(p) > dps(s) && dps(p) > dps(t), 'contra uno solo, la pistola rinde más que el fusil y el trabuco');
  assert.ok(s.atraviesa && t.radio && !p.atraviesa && !p.radio, 'el fusil y el trabuco ganan contra grupos');
  const gasto = (f) => f.energia / f.espera * 1000; assert.ok(gasto(p) < 20 && gasto(e) > 20 && gasto(s) > 20 && gasto(t) > 20, 'solo la pistola no se cansa nunca');
  assert.ok(t.empuje > e.empuje && e.empuje > s.empuje);
  assert.equal(danoPlaza('trabuco'), 3);
});
