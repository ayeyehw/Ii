import test from 'node:test';
import assert from 'node:assert/strict';
import {MANIOBRA, CARGADA, CARGADOR, RITMO, ARCO_JUSTO, tiroJusto, tocaRecarga, nivelCarga, enGuardia, enfoque, cadena, rebote, nudo, enFrente} from '../lib/calabozo-maniobras.mjs';
import {FAM} from '../lib/plaza-armas.mjs';
import {poseManiobra} from '../public/jornada/calabozo-maniobra.mjs';
import {SIGNOS, LADO_SIGNO} from '../public/jornada/calabozo-signos.mjs';
test('cada familia tiene su maniobra y su dibujo en el botón (el hacha trae la suya)', () => {
  for (const f of Object.keys(FAM)) if (f !== 'hacha') { assert.ok(MANIOBRA[f], f); assert.ok(SIGNOS[f], f); }
  for (const [k, q] of Object.entries(SIGNOS)) { const l = q.split('/'); assert.equal(l.length, LADO_SIGNO, k); assert.ok(l.every((r) => r.length === LADO_SIGNO), k); }
  assert.equal(new Set(Object.values(MANIOBRA).map((m) => m.nombre)).size, Object.keys(MANIOBRA).length);
});
test('espada y fusil: solo cuenta dentro de su ventana', () => {
  assert.ok(enGuardia(100, 300)); assert.ok(!enGuardia(100, 100 + MANIOBRA.espada.ventana + 1)); assert.ok(!enGuardia(100, 50));
  assert.equal(enfoque(100), null); assert.equal(enfoque(500), 'justo'); assert.equal(enfoque(900), 'tarde');
});
test('moneda: salta al más cercano sin repetir; si hay uno solo le llega dos veces; sin nadie, nada', () => {
  const a = {x: 10, y: 0}, b = {x: 60, y: 0}, c = {x: 900, y: 0}; assert.deepEqual(cadena(0, 0, [c, b, a]), [a, b]); assert.deepEqual(cadena(0, 0, [a]), [a, a]); assert.deepEqual(cadena(0, 0, []), []);
});
test('piedra: nunca rebota en el mismo dos veces seguidas', () => { const a = {x: 0, y: 0}, b = {x: 50, y: 0}; assert.equal(rebote(0, 0, [a, b], a), b); assert.equal(rebote(0, 0, [a], a), null); const e = {}; assert.equal(rebote(0, 0, [{x: 0, y: 0, e}], {x: 0, y: 0, e}), null); });
test('cuerda: junta al grupo en su centro, y a uno solo lo trae hacia ti sin meterlo encima', () => {
  assert.deepEqual(nudo(0, 0, [{x: 0, y: 0}, {x: 100, y: 40}]), {x: 50, y: 20}); const n = nudo(0, 0, [{x: 100, y: 0}]); assert.equal(Math.round(n.x), 24);
});
test('enFrente respeta alcance y arco', () => { assert.ok(enFrente(0, 0, 0, 70, 80, {x: 60, y: 10})); assert.ok(!enFrente(0, 0, 0, 70, 80, {x: -60, y: 0})); assert.ok(!enFrente(0, 0, 0, 70, 80, {x: 90, y: 0, r: 5})); });
test('cargados: el martillo sube tres niveles y cada uno pega más', () => {
  assert.deepEqual([0, 420, 850, 1350].map((t) => nivelCarga('martillo', t)), [0, 1, 2, 3]); assert.equal(nivelCarga('espada', 9999), 0); const d = CARGADA.martillo.dano; assert.ok(d[0] < d[1] && d[1] < d[2]);
});
test('recarga al ritmo: dentro de la franja sale cargada; fuera demora más, y solo se intenta una vez', () => {
  const r = () => ({t0: 0, ms: 1000}); assert.equal(tocaRecarga(r(), 600), 'justo'); const m = r(); assert.equal(tocaRecarga(m, 200), 'mal'); assert.equal(m.ms, 1000 * RITMO.falla); assert.equal(tocaRecarga(m, 600), null); assert.equal(tocaRecarga(null, 1), null);
});
test('arco: el punto justo es corto y las tres flechas juntas no llegan al doble', () => { assert.ok(!tiroJusto(890, 900)); assert.ok(tiroJusto(950, 900)); assert.ok(!tiroJusto(1200, 900)); assert.ok(ARCO_JUSTO.dano * 3 < 2); });
test('balance: ninguna maniobra le gana a seguir pegando por más de lo que sostiene su espera', () => {
  for (const [f, M] of Object.entries(MANIOBRA)) { const golpes = M.espera / FAM[f].espera, mejor = Math.max(M.dano || 0, M.justo || 0, M.tiro || 0, (M.tiron || 0) * 2, (M.dano || 0) + 6 * (M.crece || 0)); assert.ok(mejor <= Math.max(4, golpes * 1.4), f + ' ' + mejor + ' ' + golpes); }
  for (const [f, C] of Object.entries(CARGADOR)) { const vacia = C.balas * FAM[f].espera; assert.ok(vacia / (vacia + C.ms) > 0.6 && vacia / (vacia + C.ms) < 0.85, f); }
});
test('poses: cada gesto tiene brazo mientras dura y lo suelta al terminar', () => { for (const k of ['guardia', 'losa', 'moneda', 'tiron', 'azota', 'embiste']) { assert.ok(poseManiobra({k, a: 0, t: 0}, 30), k); assert.equal(poseManiobra({k, a: 0, t: 0}, 1e5), null, k); } });
test('las piezas de un mismo jefe cuentan como uno: ni la moneda ni la piedra le pegan dos veces seguidas', () => {
  const j = {}, a = {x: 10, y: 0, k: j}, b = {x: 30, y: 0, k: j}, m = {x: 60, y: 0, k: {}};
  assert.deepEqual(cadena(0, 0, [a, b, m]), [a, m]); assert.deepEqual(cadena(0, 0, [a, b]), [a, a], 'uno solo: le llega dos veces, como a cualquiera');
  assert.equal(rebote(10, 0, [a, b], a), null); assert.equal(rebote(10, 0, [a, b, m], a), m);
});
