import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {FAM} from '../lib/plaza-armas.mjs';
import {ARMAS} from '../lib/plaza-armas-lista.mjs';
import {RANGO_Q, armasDe, armaJefe, armaCofre, armasDelDia, precioArma, botinCalabozo, cofresDe} from '../lib/plaza-botin.mjs';
import {MAX_FORJA, costoForja, multForja, brilloForja} from '../lib/plaza-forja.mjs';
import {combateMazmorra} from '../lib/plaza-stats.mjs';
import {generarMazmorra} from '../lib/plaza-salas.mjs';

const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('las más de 300 armas nuevas están en el catálogo con familia, ícono y calidad', () => {
  assert.ok(ARMAS.length >= 300);
  for (const [id, , fam, q] of ARMAS) {
    const t = TEMPLATES[id];
    assert.ok(t, id); assert.equal(t.slot, 'arma'); assert.ok(FAM[t.fam], id); assert.equal(t.fam, fam);
    assert.ok(q >= 1 && q <= 5); assert.match(t.icon, /^hx_\d{3}$/); assert.ok(Object.keys(t.st).length >= 1);
  }
  assert.equal(new Set(ARMAS.map((a) => a[1])).size, ARMAS.length, 'nombres sin repetir');
});
test('hay martillos y cada familia tiene armas de todas las calidades 1 a 4', () => {
  assert.ok(FAM.martillo);
  for (const f of ['espada', 'hacha', 'martillo', 'lanza', 'baston']) for (const q of [1, 2, 3, 4]) assert.ok(ARMAS.some((a) => a[2] === f && a[3] === q), f + q);
});
test('cada mazmorra suelta armas de su rango; el jefe suelta la mejor calidad', () => {
  for (const maz of Object.keys(RANGO_Q)) {
    const [lo, hi] = RANGO_Q[maz], pool = armasDe(maz);
    assert.ok(pool.length >= 20, maz);
    for (const id of pool) assert.ok(TEMPLATES[id].q >= lo && TEMPLATES[id].q <= hi);
    for (let i = 0; i < 20; i++) assert.equal(TEMPLATES[armaJefe(maz, Math.random)].q, hi);
    for (let i = 0; i < 20; i++) { const q = TEMPLATES[armaCofre(maz, Math.random)].q; assert.ok(q >= lo && q <= hi); }
  }
});
test('la tienda de armas cambia cada día, es la misma todo el día y no vende legendarias', () => {
  const a = armasDelDia('2026-12-08'), b = armasDelDia('2026-12-08'), c = armasDelDia('2026-12-09');
  assert.deepEqual(a, b); assert.notDeepEqual(a, c); assert.equal(a.length, 6);
  for (const id of a) { assert.ok(TEMPLATES[id].q <= 4); assert.ok(precioArma(id) > 0); }
  assert.ok(precioArma(a[5]) >= precioArma(a[0]));
});
test('el botín: el jefe da su arma, cada cofre da arma o cristal, los cofres no pasan de los del mapa', () => {
  const run = {seed: 7, maz: 'cripta'}, tope = cofresDe(run);
  assert.equal(tope, generarMazmorra(7, 'cripta').salas.filter((s) => s.tipo === 'tesoro' || s.tipo === 'secreta').length);
  const b = botinCalabozo(run, {olas: 5, jefe: true}, 99, seq(0.1));
  assert.equal(b.armas.length, 1 + tope); assert.equal(TEMPLATES[b.armas[0]].q, RANGO_Q.cripta[1]);
  const c = botinCalabozo(run, {olas: 2, jefe: false}, 1, seq(0.9));
  assert.equal(c.armas.length, 0); assert.equal(c.cristales, Math.min(1, tope));
  assert.equal(botinCalabozo(run, {olas: 5, jefe: true}, 0, seq(0.9)).cristales, 3);
  assert.equal(botinCalabozo(run, {olas: 0, jefe: false}, 'x', seq(0.9)).cristales, 0);
});
test('forja: de +0 a +10, cada nivel más caro, cristales desde +3, y +10 no sigue', () => {
  let antes = 0;
  for (let f = 0; f < MAX_FORJA; f++) { const c = costoForja(3, f); assert.ok(c.monedas > antes); antes = c.monedas; assert.equal(c.cristales > 0, f >= 3); }
  assert.equal(costoForja(3, MAX_FORJA), null);
  assert.ok(costoForja(5, 0).monedas > costoForja(1, 0).monedas);
  assert.equal(multForja(0), 1); assert.equal(multForja(10), 1.8);
  assert.equal(brilloForja(4), 0); assert.equal(brilloForja(5), 1); assert.equal(brilloForja(10), 2);
});
test('la forja sube el daño en la mazmorra', () => {
  const a = combateMazmorra({fue: 10}, {}, 'espada', 1, 0), b = combateMazmorra({fue: 10}, {}, 'espada', 1, 5);
  assert.equal(b.dano, Math.round(a.dano * 1.4 * 100) / 100);
});
