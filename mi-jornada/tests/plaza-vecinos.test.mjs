import test from 'node:test';
import assert from 'node:assert/strict';
import {PERDIDOS, VIANDAS, CAMBIOS, presoDe, premiosCofre, limpiarVecinos, limpiarViandas} from '../lib/plaza-vecinos.mjs';
import {generarPiso, minPiso} from '../lib/plaza-descenso.mjs';
import {esDesvio} from '../lib/plaza-roguelike.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {createRoom, join, handle, CHARACTER_COUNT} from '../lib/plaza-core.mjs';
import {MAPS} from '../lib/plaza-maps.mjs';
import {addItem, bagOf, rollItem} from '../lib/plaza-items.mjs';
import {readFileSync} from 'node:fs';

test('ocho vecinos, cada uno en su puesto, su piso y con su cara', () => {
  const puestos = JSON.parse(readFileSync('public/jornada/plaza/nueva/cosas.json', 'utf8')).puestos;
  assert.deepEqual(PERDIDOS.map((v) => [v.id, v.x]).sort(), puestos.map(([k, x]) => [k, x]).sort());
  assert.equal(new Set(PERDIDOS.map((v) => v.look)).size, 8);
  assert.equal(new Set(PERDIDOS.map((v) => `${v.etapa}-${v.n}`)).size, 8);
  for (const v of PERDIDOS) { assert.ok(v.look < CHARACTER_COUNT && ![14, 21, 43, 44].includes(v.look)); for (const k of v.pide?.[0] || []) assert.ok(TEMPLATES[k], k); }
  for (const [a, , b] of CAMBIOS) assert.ok(TEMPLATES[a] && TEMPLATES[b]);
});
test('la jaula está siempre en los pisos 2 y 3 de cada etapa, en un desvío y con guardias', () => {
  for (let p = 1; p <= 24; p++) for (let s = 1; s <= 80; s++) {
    const m = generarPiso(s * 97, p), j = m.salas.filter((x) => x.tipo === 'rescate');
    assert.equal(j.length, presoDe(p) ? 1 : 0, `piso ${p} semilla ${s * 97}`);
    for (const x of j) { assert.ok(esDesvio(m, x)); assert.ok(x.reto.length >= 3); assert.equal(x.monstruos.length, 0); }
    m.salas.forEach((x, i) => assert.equal(x.id, i));
  }
});
test('los premios del cofre son tres, de verdad y no cambian solos', () => {
  for (let n = 0; n < 60; n++) { const l = premiosCofre('ana', n); assert.equal(new Set(l).size, 3); for (const k of l) assert.ok(TEMPLATES[k]); assert.deepEqual(l, premiosCofre('ana', n)); }
});
test('el perfil solo acepta vecinos y viandas que existen', () => {
  assert.deepEqual(limpiarVecinos(['pan', 'pan', 'x', 3]), ['pan']); assert.deepEqual(limpiarVecinos(null), []); assert.deepEqual(limpiarViandas(['llaves', 'sopa']), ['sopa']);
});

function sala() {
  let t = 1e9; const r = createRoom(); join(r, 'c1', {owner: 'ana', name: 'Ana', look: {c: 22}}, t);
  const f = r.profiles.get('ana'), p = [...r.players.values()][0], T = (d) => (t += d), yo = (l, k) => l.filter((o) => o.to === 'self' && o.msg.t === k).map((o) => o.msg);
  const da = (tpl, n = 1) => { for (let i = 0; i < n; i++) assert.ok(addItem(r, 'ana', rollItem(tpl, {now: t, por: 'Ana', serials: r.serials}))); };
  const cuantos = (tpl) => [...bagOf(r, 'ana').values()].filter((x) => x.tpl === tpl).reduce((a, x) => a + x.n, 0);
  const abre = () => yo(handle(r, 'c1', {t: 'calabozo', nuevo: 1}, T(2000)), 'calabozo')[0];
  const junto = (id) => { const v = PERDIDOS.find((x) => x.id === id); Object.assign(p, {map: 'plaza', x: v.x, y: 276}); };
  return {r, f, p, T, yo, da, cuantos, abre, junto};
}
test('rescatar: solo en su piso, sin apuro imposible y una sola vez', () => {
  const {r, f, T, yo, abre} = sala(), m = abre();
  handle(r, 'c1', {t: 'calabozoRescate', id: m.id, piso: 1}, T(1000)); assert.deepEqual(f.vec, [], 'en el piso 1 no hay nadie');
  handle(r, 'c1', {t: 'calabozoRescate', id: m.id, piso: 2}, T(100)); assert.deepEqual(f.vec, [], 'todavía no llega al 2');
  handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 1}, T(minPiso(m.seed, 1) + 1000)); assert.equal(f.calRun.piso, 2);
  let o = handle(r, 'c1', {t: 'calabozoRescate', id: m.id, piso: 2}, T(500)); assert.deepEqual(f.vec, [], 'recién llegó'); assert.equal(yo(o, 'calabozoRescate').length, 1, 'responde igual: el teléfono reintenta');
  assert.equal(yo(o, 'calabozoRescate')[0].ok, false);
  o = handle(r, 'c1', {t: 'calabozoRescate', id: 'otra', piso: 2}, T(9000)); assert.deepEqual(f.vec, []);
  o = handle(r, 'c1', {t: 'calabozoRescate', id: m.id, piso: 2}, T(9000)); assert.deepEqual(f.vec, ['pan']); assert.deepEqual(yo(o, 'me')[0].vec, ['pan']); assert.equal(yo(o, 'calabozoRescate')[0].nuevo, true);
  o = handle(r, 'c1', {t: 'calabozoRescate', id: m.id, piso: 2}, T(9000)); assert.deepEqual(f.vec, ['pan']); assert.equal(yo(o, 'calabozoRescate')[0].ok, true); assert.equal(yo(o, 'calabozoRescate')[0].nuevo, false);
});
test('si el aviso del portal se perdió, el rescate del piso siguiente se acepta con el tiempo de ambos', () => {
  const {r, f, T, abre} = sala(), m = abre();
  handle(r, 'c1', {t: 'calabozoRescate', id: m.id, piso: 2}, T(minPiso(m.seed, 1) + 9000)); assert.deepEqual(f.vec, ['pan']);
});
test('un puesto cerrado no atiende, y abierto cobra lo que pide', () => {
  const {r, f, p, T, yo, da, cuantos, junto} = sala(); da('trigo', 5); junto('pan');
  handle(r, 'c1', {t: 'puesto', v: 'pan'}, T(2000)); assert.deepEqual(f.vian, []); assert.equal(cuantos('trigo'), 5);
  f.vec = ['pan', 'frascos'];
  p.y = 400; handle(r, 'c1', {t: 'puesto', v: 'pan'}, T(2000)); assert.deepEqual(f.vian, [], 'de lejos no');
  junto('pan'); handle(r, 'c1', {t: 'puesto', v: 'pan'}, T(2000)); assert.deepEqual(f.vian, ['pan']); assert.equal(cuantos('trigo'), 2);
  handle(r, 'c1', {t: 'puesto', v: 'pan'}, T(2000)); assert.equal(cuantos('trigo'), 2, 'ya lo tiene: no cobra otra vez');
  junto('frascos'); da('pocion_roja'); let o = handle(r, 'c1', {t: 'puesto', v: 'frascos'}, T(2000)); assert.equal(yo(o, 'aviso').length, 1); assert.equal(cuantos('pocion_roja'), 1);
  da('pocion_verde'); o = handle(r, 'c1', {t: 'puesto', v: 'frascos'}, T(2000)); assert.deepEqual(f.vian, ['pan', 'frascos']); assert.equal(cuantos('pocion_roja') + cuantos('pocion_verde'), 0, 'acepta mezcladas');
});
test('lo comprado se gasta al empezar una bajada nueva y sigue en ella si la retomas', () => {
  const {r, f, T, yo, abre} = sala(); f.vec = [...VIANDAS]; f.vian = ['pan', 'sopa'];
  const m = abre(); assert.deepEqual(m.vian, ['pan', 'sopa']); assert.deepEqual(f.vian, []);
  f.vian = ['botas']; const s = yo(handle(r, 'c1', {t: 'calabozo', seguir: 1}, T(5000)), 'calabozo')[0]; assert.deepEqual(s.vian, ['pan', 'sopa']); assert.deepEqual(f.vian, ['botas']);
});
test('Ganzúa: una llave o un cofre por uno de los tres premios', () => {
  const {r, f, T, da, cuantos, junto} = sala(); f.vec = ['llaves']; da('llave_bronce'); junto('llaves');
  const l = premiosCofre('ana', 0);
  handle(r, 'c1', {t: 'puesto', v: 'llaves', i: 7}, T(2000)); assert.equal(cuantos('llave_bronce'), 1, 'un premio que no existe no cobra');
  handle(r, 'c1', {t: 'puesto', v: 'llaves', i: 1}, T(2000)); assert.equal(cuantos('llave_bronce'), 0); assert.equal(cuantos(l[1]), 1); assert.equal(f.cofG, 1);
  handle(r, 'c1', {t: 'puesto', v: 'llaves', i: 1}, T(2000)); assert.equal(f.cofG, 1, 'sin llave no hay premio');
});
test('Perno: cambia materiales y no se queda con nada si no alcanza', () => {
  const {r, f, T, da, cuantos, junto} = sala(); f.vec = ['chatarra']; junto('chatarra'); da('madera', 5);
  handle(r, 'c1', {t: 'puesto', v: 'chatarra', i: 0}, T(2000)); assert.equal(cuantos('madera'), 1); assert.equal(cuantos('cobre'), 2);
  handle(r, 'c1', {t: 'puesto', v: 'chatarra', i: 0}, T(2000)); assert.equal(cuantos('madera'), 1); assert.equal(cuantos('cobre'), 2);
});
test('se llega caminando a los ocho puestos', () => { for (const v of PERDIDOS) assert.ok(MAPS.plaza.terreno(v.x, 270), v.id); });
