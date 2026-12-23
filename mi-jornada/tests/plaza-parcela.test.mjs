import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CULTIVOS, IDS_CULTIVO, CAJONES, ESPANTA, LETRERO_PARCELAS, BASE, AYUDA_MAX, ROBO_MAX, HOJAS_MAX, POR_HOJA, demora, avance, lista, noches, robado, esGigante, hojasDe, nuevaTierra, tomarParcela, importTierra, pubTierra} from '../lib/plaza-parcela.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {MAPS, walkable} from '../lib/plaza-maps.mjs';
import {createRoom, join, handle, exportWorld, importWorld} from '../lib/plaza-core.mjs';
import {readFileSync} from 'node:fs';

const H = 3600000, T0 = Date.UTC(2026, 11, 23, 15);
const pon = (r, id, i) => { const p = r.players.get(id); p.map = 'huerto'; [p.x, p.y] = Array.isArray(i) ? i : [CAJONES[i][0], CAJONES[i][1] + 6]; };
const nueva = (n = 1) => { const r = createRoom(); for (let i = 0; i < n; i++) { join(r, 'p' + i, {name: 'Persona ' + i, owner: 'o' + i}, T0); r.profiles.get('o' + i).coins = 100; pon(r, 'p' + i, i % 8); } return r; };
let reloj = 0; const pide = (r, id, m, t) => handle(r, id, {t: 'huerto', ...m}, t + (reloj += 300) % 60000);
const tiene = (r, o, k) => [...r.ledger.get(o).values()].filter((x) => x.tpl === k).reduce((a, x) => a + x.n, 0);
const msg = (out, t) => out.map((o) => o.msg).find((m) => m.t === t);
const siembra = (r, id, i, c, t = T0) => { const out = pide(r, id, {k: 'siembra', i, c}, t); const q = r.huerto.l[i]; if (q?.c) q.c.s = 1; return out; };

test('parcela: cada cultivo es un objeto con ícono y uso, y se llega a pie a los ocho cajones, al espantapájaros y al letrero', () => {
  const ico = JSON.parse(readFileSync(new URL('../public/jornada/plaza/objetos.json', import.meta.url)));
  for (const k of IDS_CULTIVO) { assert.ok(TEMPLATES[k] && ico[TEMPLATES[k].icon], k); assert.ok(CULTIVOS[k].precio > 0); }
  for (const [x, y] of CAJONES) assert.ok(walkable('huerto', x, y + 6), `${x},${y}`);
  assert.ok(walkable('huerto', ESPANTA.x, ESPANTA.y + 6)); assert.ok(walkable('huerto', LETRERO_PARCELAS.x, LETRERO_PARCELAS.y + 6)); assert.ok(MAPS.huerto);
});
test('parcela: se siembra una vez, cuesta monedas, crece en horas reales y se cosecha', () => {
  const r = nueva(), f = r.profiles.get('o0'); siembra(r, 'p0', 0, 'tomate');
  assert.equal(f.coins, 97); assert.equal(r.jefeSucio, true); const c = r.huerto.l[0].c;
  siembra(r, 'p0', 0, 'trigo'); siembra(r, 'p0', 1, 'trigo'); assert.equal(r.huerto.l[0].c, c); assert.equal(f.coins, 97); assert.equal(r.huerto.l.length, 1);
  pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 7 * H); assert.equal(tiene(r, 'o0', 'tomate'), 0);
  assert.ok(Math.abs(avance(c, c.at + 4 * H) - 0.5) < 1e-9);
  const out = pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 8.2 * H);
  assert.equal(tiene(r, 'o0', 'tomate'), BASE); assert.equal(msg(out, 'cosecha').n, BASE); assert.equal(r.huerto.l[0].c, null);
  pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 8.4 * H); assert.equal(tiene(r, 'o0', 'tomate'), BASE);
  siembra(r, 'p0', 0, 'choclo', T0 + 9 * H); assert.equal(r.huerto.l[0].c.k, 'choclo');
});
test('parcela: regar la de otra persona da cosecha extra a las dos y avisa a quien la sembró', () => {
  const r = nueva(6); siembra(r, 'p0', 0, 'repollo'); const c = r.huerto.l[0].c;
  for (let i = 1; i < 6; i++) pon(r, 'p' + i, 0);
  const out = pide(r, 'p1', {k: 'riega', i: 0}, T0 + H); assert.deepEqual([msg(out, 'regaron').name, msg(out, 'regaron').c], [r.players.get('p1').name, 'repollo']);
  pide(r, 'p1', {k: 'riega', i: 0}, T0 + H); assert.equal(c.rg.length, 1); // una vez cada quien
  for (const id of ['p2', 'p3', 'p4', 'p0', 'p0']) pide(r, id, {k: 'riega', i: 0}, T0 + H);
  assert.deepEqual(c.rg.map((x) => x.o), ['o1', 'o2', 'o3', 'o0']); assert.equal(Math.round(demora(c) / H * 10), 72);
  assert.equal(r.profiles.get('o1').ayuH, 1); assert.equal(r.profiles.get('o4').ayuH, 0); assert.equal(r.profiles.get('o0').ayuH, 0);
  const o2 = pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 8 * H); assert.equal(msg(o2, 'cosecha').n, BASE + 4); assert.equal(msg(o2, 'cosecha').ay.length, 3);
  pon(r, 'p1', 1); siembra(r, 'p1', 1, 'trigo', T0 + 2 * H); pide(r, 'p1', {k: 'cosecha', i: 1}, T0 + 6 * H);
  assert.equal(tiene(r, 'o1', 'trigo'), BASE + 1); assert.equal(r.profiles.get('o1').ayuH, 0); assert.ok(AYUDA_MAX >= 1);
});
test('parcela: de noche roban, salvo que el espantapájaros tenga tu arma', () => {
  const c = {k: 'choclo', at: T0, rg: [], esp: null, s: 1}; // 12:00 en Chile
  assert.equal(noches(T0, T0 + 14 * H), 0); assert.equal(noches(T0, T0 + 15.1 * H), 1); assert.equal(robado(c, T0 + 15.1 * H), 1); assert.equal(robado(c, T0 + 200 * H), ROBO_MAX); assert.equal(robado({...c, esp: 'x'}, T0 + 200 * H), 0);
  const r = nueva(); siembra(r, 'p0', 0, 'choclo'); pon(r, 'p0', [ESPANTA.x, ESPANTA.y + 8]); const p = r.players.get('p0');
  p.weapon = null; assert.ok(msg(pide(r, 'p0', {k: 'espanta'}, T0), 'aviso')); p.weapon = {k: 'espada_palo', fam: 'espada'}; pide(r, 'p0', {k: 'espanta'}, T0);
  assert.equal(r.huerto.l[0].c.esp, 'espada_palo'); pon(r, 'p0', 0); assert.equal(msg(pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 40 * H), 'cosecha').n, BASE);
  siembra(r, 'p0', 0, 'choclo', T0 + 41 * H); assert.equal(msg(pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 90 * H), 'cosecha').rob, 2);
});
test('parcela: el gigante es más probable con riegos y se lo cuenta a todos', () => {
  assert.equal(esGigante({s: 0.1, rg: []}), false); assert.equal(esGigante({s: 0.1, rg: [1, 2]}), true);
  const r = nueva(); siembra(r, 'p0', 0, 'trigo'); r.huerto.l[0].c.s = 0; assert.equal(pubTierra(r.huerto, 'o0', T0).l[0].c.gig, false); // no se adivina antes
  const c0 = r.profiles.get('o0').coins, out = pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 4 * H);
  assert.equal(out.find((o) => o.msg.t === 'gigante').to, 'all'); assert.equal(r.profiles.get('o0').coins, c0 + 15); assert.equal(tiene(r, 'o0', 'trigo'), BASE + 6);
});
test('parcela: no vale de lejos, en otro mapa, con otra cosa, sin monedas ni cosechando lo ajeno', () => {
  const r = nueva(2), p = r.players.get('p0'); p.x = 640; siembra(r, 'p0', 0, 'trigo'); assert.equal(r.huerto.l.length, 0);
  pon(r, 'p0', 0); p.map = 'plaza'; siembra(r, 'p0', 0, 'trigo'); p.map = 'huerto';
  for (const x of [{i: 0, c: '__proto__'}, {i: 0, c: 'madera'}, {i: -1, c: 'trigo'}, {i: 0.5, c: 'trigo'}, {i: '0', c: 'trigo'}, {i: 8, c: 'trigo'}, {i: 1e9, c: 'trigo'}]) pide(r, 'p0', {k: 'siembra', ...x}, T0);
  assert.equal(r.huerto.l.length, 0); r.profiles.get('o0').coins = 0; assert.ok(msg(siembra(r, 'p0', 0, 'trigo'), 'aviso')); assert.equal(r.huerto.l.length, 0);
  pon(r, 'p1', 0); siembra(r, 'p1', 0, 'trigo'); pide(r, 'p0', {k: 'cosecha', i: 0}, T0 + 9 * H); assert.ok(r.huerto.l[0].c); assert.equal(tiene(r, 'o0', 'trigo'), 0);
  r.profiles.get('o0').coins = 9; siembra(r, 'p0', 0, 'trigo'); assert.equal(r.huerto.l[0].o, 'o1');
});
test('parcela: cuando se llena una hoja aparece otra, y al llenarse todo cede la más abandonada', () => {
  const h = nuevaTierra(); assert.equal(hojasDe(h), 1); assert.equal(tomarParcela(h, 5, 'a', 'A', null, T0), 5); assert.equal(tomarParcela(h, 8, 'b', 'B', null, T0), -1);
  const l = nuevaTierra(); for (let i = 0; i < 8; i++) assert.equal(tomarParcela(l, i, 'o' + i, 'P', null, T0), i);
  assert.equal(hojasDe(l), 2); assert.equal(tomarParcela(l, 3, 'x', 'X', null, T0), -1); for (let i = 8; i < HOJAS_MAX * POR_HOJA; i++) assert.equal(tomarParcela(l, i, 'o' + i, 'P', null, T0 + i), i);
  assert.equal(tomarParcela(l, 20, 'x', 'X', null, T0 + H), -1); l.l[3].u = T0 - H; assert.equal(tomarParcela(l, 20, 'x', 'X', null, T0 + 20 * 24 * H), 3); assert.equal(l.l.length, 64);
});
test('parcela: sobrevive al guardado, aguanta datos rotos y no muestra quién es la cuenta', () => {
  const r = nueva(2); pon(r, 'p1', 3); siembra(r, 'p1', 3, 'choclo'); pon(r, 'p0', 3); pide(r, 'p0', {k: 'riega', i: 3}, T0);
  const w = JSON.parse(JSON.stringify(exportWorld(r))), r2 = createRoom(); importWorld(r2, w); assert.deepEqual(r2.huerto, r.huerto); assert.equal(r2.huerto.l[0], null);
  delete w.huerto; importWorld(r2, w); assert.deepEqual(r2.huerto, {l: []});
  assert.deepEqual(importTierra({l: [{o: 'a', c: {k: 'nada', at: 1}}, {o: 'a'}, 7, null]}).l.length, 1); assert.deepEqual(importTierra('x'), {l: []});
  const pub = JSON.stringify(pubTierra(r.huerto, 'o0', T0)); assert.ok(!/"o\d"/.test(pub)); assert.ok(lista({k: 'trigo', at: 0, rg: []}, 3 * H));
  const out = join(r, 'p9', {name: 'Otra', owner: 'o1'}, T0 + H).out.find((o) => o.msg.t === 'hello'); assert.equal(out.msg.cult.k, 'choclo');
});
