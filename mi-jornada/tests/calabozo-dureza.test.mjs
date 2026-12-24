import test from 'node:test';
import assert from 'node:assert/strict';
import {ZARPA, zarpea, turnosZarpa, avisoZarpa, vidaBase, PASTA, PASTAS, tocaPasta, suertePasta, POR_SALA, hacerDe} from '../lib/calabozo-dureza.mjs';
import {escalaPiso} from '../lib/plaza-descenso.mjs';

test('dureza: la vida sube cada piso, más rápido en los cuatro primeros que en los del medio', () => {
  const v = Array.from({length: 16}, (_, i) => escalaPiso(i + 1).hp); for (let i = 1; i < 16; i++) assert.ok(v[i] > v[i - 1]);
  assert.ok(v[3] - v[0] > v[7] - v[4]); assert.ok(vidaBase(22) > 0.45 && vidaBase(22) < 1); assert.equal(vidaBase(5), 1);
});
test('dureza: el zarpazo se esquiva caminando', () => {
  const alcance = ZARPA.vel * ZARPA.ms / 1000 * 0.75, ms = 380 * (1 - ZARPA.fija) + ZARPA.ms; // desde que fija hacia dónde, un paso de 60 px/s ya lo saca del medio
  assert.ok(60 * ms / 1000 > 6 + ZARPA.roce, `${60 * ms / 1000}`); assert.ok(alcance >= 24 && alcance <= 40, 'llega a donde estabas, no más allá');
  assert.ok(zarpea('z') && !zarpea('G')); assert.equal(turnosZarpa(1), 1); assert.equal(turnosZarpa(16), 3); assert.ok(avisoZarpa(1) > avisoZarpa(3)); assert.equal(avisoZarpa(9, 420), 420);
});
test('dureza: los de otra pasta son raros arriba y más seguidos abajo, y nunca llenan la sala', () => {
  const cuenta = (piso) => { let s = 7, n = 0; const az = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; for (let i = 0; i < 4000; i++) if (tocaPasta('z', piso, az)) n++; return n / 4000; };
  assert.ok(cuenta(1) > 0.02 && cuenta(1) < 0.09); assert.ok(cuenta(12) > 0.14 && cuenta(12) < 0.25); assert.ok(suertePasta(16) <= 0.2);
  assert.equal(tocaPasta('z', 1, () => 0, POR_SALA(1)), null); assert.equal(tocaPasta('T', 9, () => 0), null, 'el duende no'); assert.ok(tocaPasta('z', 1, () => 0.99, 0, true), 'el élite siempre trae uno');
  const p1 = new Set(); for (let i = 0; i < 50; i++) p1.add(tocaPasta('z', 1, () => i / 50, 0, true)); assert.ok(!p1.has('brasa') && !p1.has('cera'), 'los enredados, más abajo');
});
test('dureza: hacerDe cambia la vida según el material', () => { for (const p of PASTAS) { const m = hacerDe({max: 10, hp: 10, esc: 1}, p); assert.equal(m.hp, Math.round(100 * PASTA[p].hp) / 10); assert.equal(m.ch, p); } });
