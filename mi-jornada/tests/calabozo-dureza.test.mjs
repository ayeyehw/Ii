import test from 'node:test';
import assert from 'node:assert/strict';
import {corazaJefe, CORAZA, ZARPA, zarpea, turnosZarpa, avisoZarpa, topeVivos, topeGolpe, alivio, vidaBase, PASTA, PASTAS, tocaPasta, suertePasta, POR_SALA, hacerDe} from '../lib/calabozo-dureza.mjs';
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
test('jefes: un arma normal pega completo; una rota gana antes, pero no se salta la pelea ni la segunda fase', () => {
  const pelea = (dps, extra = {}) => { const e = {hp: 300, max: 300, st: 'piensa', ...extra}; let t = 0, media = 0; while (e.hp > 0 && t < 200000) { t += 250; const d = corazaJefe(e, dps / 4, t); if (!e.f2 && e.hp - d < 150) { media++; e.f2 = 1; } e.hp -= d; } return [t / 1000, media]; };
  assert.ok(Math.abs(pelea(6)[0] - 50) < 2, 'sin coraza'); const [t2] = pelea(20), [t3] = pelea(60); assert.ok(t2 > 21 && t2 < 32, `${t2}`); assert.ok(t3 > 10 && t3 < t2, `${t3}`);
  const e = {hp: 200, max: 300, st: 'piensa'}; assert.ok(200 - corazaJefe(e, 9999, 0, true) < 150 && 200 - corazaJefe(e, 9999, 0, true) > 149, 'queda justo bajo la mitad');
  assert.equal(corazaJefe({hp: 100, max: 300, f2: 1, st: 'mareo'}, 40, 0, true), 40, 'abierto entra todo'); assert.ok(corazaJefe({hp: 149, max: 300, f2: 1, st: 'cambia'}, 40, 0) <= 40 * CORAZA.cambio + 1e-9);
});
test('los dos primeros pisos enseñan: aviso más largo, menos gente a la vez, medio corazón por golpe y alivio si quedas casi muerto', () => {
  assert.ok(avisoZarpa(1) > avisoZarpa(2) && avisoZarpa(2) > avisoZarpa(3)); assert.equal(avisoZarpa(3), avisoZarpa(12));
  assert.ok(topeVivos('cripta', 1) < topeVivos('cripta', 2) && topeVivos('cripta', 2) < topeVivos('cripta', 3)); assert.ok(topeVivos('infierno', 16) < topeVivos('infierno', 15));
  assert.equal(topeGolpe(1), 0.5); assert.equal(topeGolpe(2), 3);
  assert.ok(alivio(1, 0.5) && alivio(2, 1)); assert.ok(!alivio(1, 1.5) && !alivio(3, 0.5) && !alivio(1, 0));
});
