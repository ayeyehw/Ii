import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FOGON, ING, INGREDIENTES, PLATOS, RAROS, HORNADA, TOPE_PISO, CAE, quedaEn, numMezcla, esRaro, cerca, bienDe, malDe, limpiarFogon, juntar, cocinar, suelta, ingDe} from '../lib/plaza-fogon.mjs';
import {createRoom, join, handle} from '../lib/plaza-core.mjs';
import {bandoDe} from '../lib/plaza-salas.mjs';
import {walkable} from '../lib/plaza-maps.mjs';

const T0 = Date.UTC(2026, 11, 24, 15); let t = T0;
const sala = () => { const r = createRoom(); t = T0; join(r, 'p0', {name: 'Ana', owner: 'o0'}, T0); return r; };
const pide = (r, m) => handle(r, 'p0', m, t += 2000), msg = (out, k) => out.map((o) => o.msg).find((m) => m.t === k);
const enFogon = (r) => Object.assign(r.players.get('p0'), {map: FOGON.map, x: FOGON.x, y: FOGON.y + 14});
const F = (r) => r.profiles.get('o0').fog;

test('doce platos y cuatro raros: cada uno da algo bueno y algo malo, con su receta propia y su dibujo', () => {
  assert.equal(Object.keys(PLATOS).length, 12); assert.equal(Object.keys(RAROS).length, 4);
  const cosas = JSON.parse(readFileSync(new URL('../public/jornada/plaza/fogon/cosas.json', import.meta.url)));
  for (const [k, p] of Object.entries({...PLATOS, ...RAROS})) { assert.ok(bienDe(k).length > 8 && malDe(k).length > 8, k); assert.ok(!/NaN|undefined/.test(bienDe(k) + malDe(k)), k); assert.ok(cosas['p_' + k], k); assert.ok(p.txt); }
  for (const [k, p] of Object.entries(PLATOS)) { assert.equal(p.pide.length, HORNADA); assert.equal(quedaEn([...p.pide].reverse()), k); assert.ok(p.pista); }
  assert.equal(new Set(Object.values(PLATOS).map((p) => numMezcla(p.pide))).size, 12);
  for (const k of ING) { assert.ok(cosas['i_' + k], k); assert.ok(Object.values(PLATOS).some((p) => p.pide.includes(k)), k + ' sirve para algo'); }
});
test('todo monstruo común suelta algo, y con la Cripta alcanza para los primeros platos', () => {
  for (const maz of ['cripta', 'catedral', 'fortaleza', 'infierno']) for (const n of [1, 2]) { const b = bandoDe(maz, n); for (const k of [...b.pelea, ...b.elite]) if (k !== 'T') assert.ok(ingDe(k), `${maz}: ${k}`); }
  const hay = new Set(bandoDe('cripta', 2).pelea.map(ingDe)); assert.ok(Object.values(PLATOS).filter((p) => p.pide.every((k) => hay.has(k))).length >= 5);
  let s = 7; const rng = () => (s = (s * 16807) % 2147483647) / 2147483647; let sec = 0, n = 0; const N = 31000; for (let i = 0; i < N; i++) { if (suelta('z', sec, rng)) { n++; sec = 0; } else sec++; } const porPiso = n / N * 31; assert.ok(porPiso > 2 && porPiso < 5, `por piso ${porPiso}`); assert.ok(CAE.grande > CAE.base);
});
test('las mezclas que no calzan salen siempre igual y avisan cuánto faltó', () => {
  assert.ok(esRaro(quedaEn(['hueso', 'hueso', 'hueso']))); assert.equal(quedaEn(['ojo', 'aji', 'baba']), quedaEn(['baba', 'ojo', 'aji']));
  assert.equal(cerca(['carne', 'carne', 'sal'], []), 2); assert.equal(cerca(['pluma', 'pluma', 'pluma'], ['escabeche', 'sencillo']), 0);
  const c = {}; for (const a of ING) for (const b of ING) for (const d of ING) { const k = quedaEn([a, b, d]); if (esRaro(k)) c[k] = (c[k] || 0) + 1; } assert.equal(Object.keys(c).length, 4);
});
test('la despensa: repetir el aviso no suma, hay tope por piso y la sal solo donde hay jefe', () => {
  const f = limpiarFogon({}), j = {}; assert.deepEqual(juntar(f, j, 1, {hueso: 2, sal: 1}, false), {hueso: 2}); assert.deepEqual(juntar(f, j, 1, {hueso: 2}, false), {}); assert.deepEqual(juntar(f, j, 1, {hueso: 3}, false), {hueso: 1});
  juntar(f, j, 1, {carne: 99, baba: 99}, false); assert.equal(Object.values(f.d).reduce((a, n) => a + n), TOPE_PISO); assert.deepEqual(juntar(f, j, 4, {sal: 5}, true), {sal: 1});
  assert.deepEqual(limpiarFogon({d: {hueso: -1, x: 4, ojo: 1e9}, r: ['reclamo', 'x'], m: [0, 0, 'a', numMezcla(PLATOS.reclamo.pide)], sv: {k: 'x'}, pl: {k: 'gris', g: 4}}), {d: {ojo: 99}, r: ['reclamo'], m: [0], sv: null, pl: {k: 'gris', g: 1}, n: 0});
});
test('cocinar gasta lo justo, descubre la receta y deja el plato servido hasta que te lo comes', () => {
  const f = limpiarFogon({d: {carne: 3, polvora: 1, hueso: 3}}); assert.equal(cocinar(f, ['carne', 'carne'], 0), null); assert.equal(cocinar(f, ['ojo', 'ojo', 'ojo'], 0), null);
  assert.deepEqual(cocinar(f, ['polvora', 'carne', 'carne'], 1), {k: 'reclamo', nuevo: true, raro: false, casi: 0}); assert.deepEqual(f.d, {carne: 1, hueso: 3}); assert.deepEqual([f.r, f.sv], [['reclamo'], {k: 'reclamo', g: 1}]);
  assert.equal(cocinar(f, ['hueso', 'hueso', 'hueso'], 0), null, 'primero el que está servido');
});
test('de punta a punta: juntas abajo, cocinas, comes y el plato vale una sola bajada', () => {
  const r = sala(); let m = msg(pide(r, {t: 'calabozo'}), 'calabozo'); assert.equal(m.pl, null);
  pide(r, {t: 'calabozoJunta', id: m.id, piso: 1, l: {carne: 2, polvora: 1}}); pide(r, {t: 'calabozoJunta', id: m.id, piso: 1, l: {carne: 2, polvora: 1}}); pide(r, {t: 'calabozoJunta', id: 'otra', piso: 1, l: {ojo: 3}}); pide(r, {t: 'calabozoJunta', id: m.id, piso: 9, l: {ojo: 3}}); assert.deepEqual(F(r).d, {carne: 2, polvora: 1});
  pide(r, {t: 'calabozoFin', id: m.id}); assert.deepEqual(F(r).d, {carne: 2, polvora: 1}, 'morir no te quita lo juntado');
  assert.equal(msg(pide(r, {t: 'fogon', a: 'cocina', l: PLATOS.reclamo.pide}), 'fogon'), undefined, 'lejos no se cocina'); enFogon(r);
  const s = msg(pide(r, {t: 'fogon', a: 'cocina', l: PLATOS.reclamo.pide, g: 1}), 'fogon'); assert.deepEqual([s.a, s.k, s.nuevo, s.g], ['sale', 'reclamo', true, 1]); assert.equal(msg(pide(r, {t: 'fogon', a: 'cocina', l: PLATOS.reclamo.pide}), 'fogon').a, 'no');
  pide(r, {t: 'fogon', a: 'come'}); assert.deepEqual([F(r).sv, F(r).pl], [null, {k: 'reclamo', g: 1}]);
  m = msg(pide(r, {t: 'calabozo'}), 'calabozo'); assert.deepEqual(m.pl, {k: 'reclamo', g: 1}); assert.equal(F(r).pl, null);
  r.profiles.get('o0').calRun = JSON.parse(JSON.stringify(r.profiles.get('o0').calRun)); // se cortó la conexión y vuelve
  assert.deepEqual(msg(pide(r, {t: 'calabozo', seguir: true}), 'calabozo').pl, {k: 'reclamo', g: 1}, 'seguir la misma bajada no pierde el plato');
  assert.equal(msg(pide(r, {t: 'calabozo', nuevo: true}), 'calabozo').pl, null, 'la siguiente bajada ya no lo tiene');
});
test('se llega caminando al fogón y no tapa la boca del árbol', () => {
  assert.ok(walkable(FOGON.map, FOGON.x, FOGON.y + 14)); assert.ok(!walkable(FOGON.map, FOGON.x, FOGON.y - 4)); assert.ok(Math.abs(FOGON.x - 372) > 50); for (const x of [372, 380, 390]) assert.ok(walkable(FOGON.map, x, 236));
});
