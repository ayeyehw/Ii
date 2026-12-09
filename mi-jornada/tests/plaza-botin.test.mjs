import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {FAM} from '../lib/plaza-armas.mjs';
import {ARMAS} from '../lib/plaza-armas-lista.mjs';
import {RANGO_Q, PROB_LEG, LEGENDARIAS, armasDe, armaJefe, armaCofre, armasDelDia, precioArma, botinCalabozo, cofresDe} from '../lib/plaza-botin.mjs';
import {PODERES} from '../lib/plaza-legendarias.mjs';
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
    const sinLeg = () => { let i = 0; return () => (i++ === 0 ? 0.999 : Math.random()); };
    for (let i = 0; i < 20; i++) assert.equal(TEMPLATES[armaJefe(maz, sinLeg())].q, hi);
    for (let i = 0; i < 20; i++) { const q = TEMPLATES[armaCofre(maz, sinLeg())].q; assert.ok(q >= lo && q <= hi); }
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
  const b = botinCalabozo(run, {olas: 5, jefe: true}, 99, seq(0.1, 0.999, 0.1, 0.5, 0.1));
  assert.equal(b.armas.length, 1 + tope);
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

test('las legendarias: todas con poder y texto, casi nunca en la cripta, una de cada cuatro con el jefe del Infierno', () => {
  assert.ok(LEGENDARIAS.length >= 30);
  for (const id of LEGENDARIAS) { const t = TEMPLATES[id]; assert.equal(t.q, 5); assert.ok(PODERES[t.poder], id); assert.ok(t.txt); }
  for (const [id] of ARMAS) if (TEMPLATES[id].q < 5) assert.equal(TEMPLATES[id].poder, undefined);
  // los cinco poderes existen y ninguno queda casi vacío
  const cuenta = {}; for (const id of LEGENDARIAS) cuenta[TEMPLATES[id].poder] = (cuenta[TEMPLATES[id].poder] || 0) + 1;
  for (const k of Object.keys(PODERES)) assert.ok((cuenta[k] || 0) >= 3, `${k}: ${cuenta[k] || 0}`);
  // nombres de leyenda: únicos y que no suenan a arma común
  const nombres = LEGENDARIAS.map((id) => TEMPLATES[id].name); assert.equal(new Set(nombres).size, nombres.length);
  for (const n of nombres) assert.doesNotMatch(n, /de (Bronce|Hierro|Plata|Cristal)$/, n);
  assert.ok(PROB_LEG.cripta <= 0.01 && PROB_LEG.infierno >= 0.2);
  assert.equal(TEMPLATES[armaJefe('infierno', seq(0.1, 0.5))].q, 5);
  assert.equal(TEMPLATES[armaJefe('cripta', seq(0.1, 0.5))].q, 3);
  assert.equal(TEMPLATES[armaCofre('infierno', seq(0.01, 0.5))].q, 5);
  let n = 0; for (let i = 0; i < 4000; i++) if (TEMPLATES[armaJefe('cripta')].q === 5) n++;
  assert.ok(n < 120, 'en la cripta casi nunca: ' + n);
  for (const maz of Object.keys(RANGO_Q)) assert.ok(armasDe(maz).every((id) => TEMPLATES[id].q < 5), 'las normales nunca incluyen legendarias');
});
test('las armas míticas del kit son legendarias, guardan su nombre propio y tienen poder', () => {
  const miticas = ARMAS.filter((a) => a[5]);
  assert.ok(miticas.length >= 15);
  for (const [id, nombre, fam, q] of miticas) {
    const t = TEMPLATES[id];
    assert.equal(q, 5, id); assert.equal(t.name, nombre, id); assert.ok(t.poder && PODERES[t.poder], id); assert.ok(FAM[fam], fam);
  }
  assert.ok(miticas.some((a) => a[1] === 'Furia Volcánica'));
  assert.ok(LEGENDARIAS.includes(miticas[0][0]));
});
