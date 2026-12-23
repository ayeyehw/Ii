import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PUESTOS, POR_FILA, EJ, CARTEL_FERIA, BARCAZA, BOLSA_NOCHE, SUELTA, abreNoche, nocheDe, cierraNoche, hojasFeria, limpiarFeria, rarezas, abrirPaquete, PAQUETE} from '../lib/plaza-feria.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {walkable} from '../lib/plaza-maps.mjs';
import {createRoom, join, handle, tick, exportWorld, importWorld} from '../lib/plaza-core.mjs';
import {rollItem, addItem, bagOf} from '../lib/plaza-items.mjs';

const H = 3600000, T0 = Date.UTC(2026, 11, 23, 15); // mediodía en Chile
const ir = (r, id, i) => { const p = r.players.get(id); p.map = 'mercadillo'; [p.x, p.y] = Array.isArray(i) ? i : [PUESTOS[i % POR_FILA][0], PUESTOS[i % POR_FILA][1] + 6]; };
const nueva = (n = 2) => { const r = createRoom(); for (let i = 0; i < n; i++) { join(r, 'p' + i, {name: 'Persona ' + i, owner: 'o' + i}, T0); r.profiles.get('o' + i).coins = 100; ir(r, 'p' + i, 0); } return r; };
let reloj = 0; const pide = (r, id, m, t = T0) => handle(r, id, {t: 'feria', ...m}, t + (reloj += 300));
const dale = (r, o, tpl, n = 1) => { let u; for (let i = 0; i < n; i++) { const it = rollItem(tpl, {now: T0, serials: r.serials}); addItem(r, o, it); u = it.uid; } return [...bagOf(r, o).values()].find((x) => x.tpl === tpl).uid; };
const hay = (r, o, tpl) => [...bagOf(r, o).values()].filter((x) => x.tpl === tpl).reduce((a, x) => a + (x.n || 1), 0);
const msg = (out, t) => out.map((o) => o.msg).find((m) => m.t === t), coins = (r, o) => r.profiles.get(o).coins;

test('feria: se llega a pie a los cinco puestos, al cartel y a la barcaza', () => {
  for (const [x, y] of PUESTOS) assert.ok(walkable('mercadillo', x, y + 6), `${x},${y}`);
  assert.ok(walkable('mercadillo', CARTEL_FERIA.x, CARTEL_FERIA.y + 6)); assert.ok(walkable('mercadillo', BARCAZA.x, BARCAZA.y));
});
test('feria: pones un montón con precio, otra persona compra una parte y las monedas esperan en la caja', () => {
  const r = nueva(), uid = dale(r, 'o0', 'tomate', 5);
  pide(r, 'p0', {k: 'pon', i: 0, uid, n: 4, p: 7}); assert.equal(hay(r, 'o0', 'tomate'), 1); assert.equal(r.jefeSucio, true);
  const e = r.feria.l[0].ej[0]; assert.deepEqual([e.it.n, e.p], [4, 7]);
  const out = pide(r, 'p1', {k: 'compra', i: 0, s: 0, uid: e.it.uid, p: 7, n: 3});
  assert.deepEqual([hay(r, 'o1', 'tomate'), coins(r, 'o1'), coins(r, 'o0'), r.feria.l[0].caja, r.feria.l[0].ej[0].it.n], [3, 79, 100, 21, 1]);
  assert.deepEqual([msg(out, 'vendido').n, msg(out, 'comprado').n], [3, 3]);
  const vistas = out.filter((o) => o.msg.t === 'feria'); assert.equal(vistas.length, 2);
  assert.deepEqual(vistas.map((o) => o.msg.l[0].caja).sort(), [21, undefined]); // la caja solo la ve su dueño
  assert.ok(!JSON.stringify(vistas.map((o) => o.msg)).includes('"o0"')); // nunca viaja quién es por dentro
  pide(r, 'p1', {k: 'cobra', i: 0}); assert.equal(r.feria.l[0].caja, 21);
  pide(r, 'p0', {k: 'cobra', i: 0}); assert.equal(coins(r, 'o0'), 121); pide(r, 'p0', {k: 'cobra', i: 0}); assert.equal(coins(r, 'o0'), 121);
});
test('feria: un arma se vende entera, con sus números, y sin duplicarse al guardar', () => {
  const r = nueva(), uid = dale(r, 'o0', 'hx051'), orig = structuredClone(bagOf(r, 'o0').get(uid)); r.dirty.clear();
  pide(r, 'p0', {k: 'pon', i: 1, uid, p: 60}); assert.equal(r.feria.l.length, 0); // estaba lejos del puesto 1
  pide(r, 'p0', {k: 'pon', i: 0, uid, p: 60}); assert.equal(hay(r, 'o0', 'hx051'), 0); assert.ok(r.gone.has(uid));
  const r2 = createRoom(); importWorld(r2, JSON.parse(JSON.stringify(exportWorld(r)))); assert.deepEqual(r2.feria, JSON.parse(JSON.stringify(r.feria)));
  pide(r, 'p1', {k: 'compra', i: 0, s: 0, uid, p: 60}); const it = bagOf(r, 'o1').get(uid);
  assert.deepEqual([it.st, it.serie, it.lugar], [orig.st, orig.serie, 'mochila']); assert.ok(r.dirty.has(uid) && !r.gone.has(uid)); assert.equal(r.feria.l[0].ej[0], null);
});
test('feria: no se compra sin monedas, ni a otro precio, ni lo propio, ni con números raros', () => {
  const r = nueva(), uid = dale(r, 'o0', 'hx051'); pide(r, 'p0', {k: 'pon', i: 0, uid, p: 101}); const m = {k: 'compra', i: 0, s: 0, uid, p: 101};
  pide(r, 'p1', m); pide(r, 'p1', {...m, p: 1}); pide(r, 'p0', m); for (const n of [-1, 0, 2, 1.5, 'x']) { r.profiles.get('o1').coins = 9999; pide(r, 'p1', {...m, n}); } pide(r, 'p1', {k: 'saca', i: 0, s: 0, uid, p: 101});
  assert.deepEqual([hay(r, 'o1', 'hx051'), coins(r, 'o1'), r.feria.l[0].caja], [0, 9999, 0]);
  for (const p of [0, -5, 1.5, 1e9, undefined]) { const u = dale(r, 'o0', 'trigo'); pide(r, 'p0', {k: 'pon', i: 0, uid: u, p}); } assert.equal(r.feria.l[0].ej.filter(Boolean).length, 1);
  pide(r, 'p0', {k: 'saca', i: 0, s: 0, uid, p: 101}); assert.equal(hay(r, 'o0', 'hx051'), 1);
});
test('feria: lo ligado, lo único y lo equipado no se vende', () => {
  const r = nueva(), uid = dale(r, 'o0', 'hx051'), it = bagOf(r, 'o0').get(uid);
  it.liga_a = 'o0'; pide(r, 'p0', {k: 'pon', i: 0, uid, p: 5}); it.liga_a = null; it.lugar = 'equipo:arma'; pide(r, 'p0', {k: 'pon', i: 0, uid, p: 5}); assert.equal(r.feria.l.length, 0);
});
test('feria: un puesto por persona, seis cosas, y si está vacío te puedes mudar', () => {
  const r = nueva(); for (let i = 0; i < 8; i++) pide(r, 'p0', {k: 'pon', i: 0, uid: dale(r, 'o0', ['trigo', 'tomate', 'choclo', 'repollo', 'zanahoria', 'pez', 'madera', 'cobre'][i]), p: 3});
  assert.equal(r.feria.l[0].ej.filter(Boolean).length, EJ);
  ir(r, 'p1', 0); pide(r, 'p1', {k: 'pon', i: 0, uid: dale(r, 'o1', 'trigo'), p: 3}); assert.equal(r.feria.l[0].o, 'o0');
  ir(r, 'p0', 2); pide(r, 'p0', {k: 'pon', i: 2, uid: dale(r, 'o0', 'trigo'), p: 3}); assert.equal(r.feria.l.length, 1);
  r.feria.l[0].ej.fill(null); pide(r, 'p0', {k: 'pon', i: 2, uid: dale(r, 'o0', 'trigo'), p: 3}); assert.deepEqual([r.feria.l[0], r.feria.l[2].o], [null, 'o0']);
  r.feria.l[2].ej.fill(null); limpiarFeria(r.feria, T0 + H); assert.equal(r.feria.l.length, 3); limpiarFeria(r.feria, T0 + SUELTA + 2 * H); assert.equal(r.feria.l.length, 0);
  assert.equal(hojasFeria({l: Array.from({length: 5}, (_, i) => ({o: 'z' + i}))}), 2);
});
test('feria: de noche la barcaza compra lo barato una vez y avisa', () => {
  const r = nueva(); tick(r, T0); const barato = dale(r, 'o0', 'tomate', 9), caro = dale(r, 'o0', 'repollo');
  pide(r, 'p0', {k: 'pon', i: 0, uid: barato, n: 9, p: 3}); pide(r, 'p0', {k: 'pon', i: 0, uid: caro, p: 50}); assert.equal(r.feria.l[0].caja, 0);
  tick(r, T0 + 9 * H); assert.equal(r.feria.l[0].caja, 0); // 9 de la noche: todavía no pasa
  const out = tick(r, T0 + 10.1 * H); assert.equal(r.feria.l[0].caja, 9); assert.equal(msg(out, 'vendido').de, null); tick(r, T0 + 11 * H); assert.equal(r.feria.l[0].caja, 9);
  tick(r, T0 + 24 * 30 * H); assert.ok(r.feria.l[0].caja <= 9 + 3 * BOLSA_NOCHE); assert.ok(r.feria.l[0].ej[1]);
});
test('feria: la barcaza abre de 20 a 6 con tres rarezas, una de cada una por persona y por noche', () => {
  assert.deepEqual([12, 19.9, 20, 23, 5.9, 6].map((h) => abreNoche(Date.UTC(2026, 11, 23) + (h + 3) * H)), [false, false, true, true, true, false]);
  const n = T0 + 9 * H; assert.equal(nocheDe(n), nocheDe(n + 7 * H)); assert.ok(cierraNoche(n) > 0 && cierraNoche(n) < 10 * H);
  for (let i = 0; i < 300; i++) for (const o of rarezas(i)) if (o.tpl) assert.ok(TEMPLATES[o.tpl], o.tpl);
  for (let i = 0; i < 200; i++) assert.ok(TEMPLATES[abrirPaquete()]);
  const r = nueva(1), f = r.profiles.get('o0'); ir(r, 'p0', [BARCAZA.x, BARCAZA.y]); f.coins = 1000; const b = (i, t) => handle(r, 'p0', {t: 'barcaza', i}, t + (reloj += 500));
  assert.ok(msg(b(2, T0), 'barcaza').cerrado); assert.equal(f.coins, 1000);
  b(2, n); assert.equal(f.coins, 1000 - PAQUETE); b(2, n); assert.equal(f.coins, 1000 - PAQUETE); assert.equal(bagOf(r, 'o0').size, 1);
  const o = rarezas(nocheDe(n))[0]; b(0, n); assert.equal(hay(r, 'o0', o.tpl) >= o.n, true);
  b(2, n + 24 * H); assert.equal(f.coins, 1000 - 2 * PAQUETE - o.precio);
});
