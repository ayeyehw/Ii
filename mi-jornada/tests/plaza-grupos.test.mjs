// Grupos del calabozo: armar el grupo, bajar juntos con la misma semilla, reenviar mensajes y pasar el anfitrión.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, leave, handle} from '../lib/plaza-core.mjs';
import {crearGrupo, unirGrupo, salirGrupo, desconectar, volver, bajarGrupo, listaGrupos, limpiarGrupos, FUERA_MS} from '../lib/plaza-grupos.mjs';
import {minPiso} from '../lib/plaza-descenso.mjs';

const DIA = Date.UTC(2026, 11, 11, 15, 30);
const P = (owner) => ({owner, name: owner[0].toUpperCase() + owner.slice(1), look: null});

test('grupos: crear, unir hasta 4, no dos veces, lista abierta', () => {
  const r = createRoom(), {g} = crearGrupo(r, P('ana'), DIA);
  assert.equal(crearGrupo(r, P('ana'), DIA).err, 'ya');
  for (const o of ['beto', 'caro', 'dani']) assert.ok(unirGrupo(r, P(o), g.id).g);
  assert.equal(unirGrupo(r, P('eli'), g.id).err, 'lleno');
  assert.equal(unirGrupo(r, P('eli'), 'zzz').err, 'no');
  assert.deepEqual(listaGrupos(r), [], 'lleno no sale en la lista');
  salirGrupo(r, 'caro');
  assert.deepEqual(listaGrupos(r), [{id: g.id, name: 'Ana', n: 3}]);
  assert.equal(unirGrupo(r, P('eli'), g.id).g.m[2].owner, 'eli', 'ocupa el puesto libre');
});
test('grupos: si sale el anfitrión pasa al siguiente; vacío se borra', () => {
  const r = createRoom(), {g} = crearGrupo(r, P('ana'), DIA); unirGrupo(r, P('beto'), g.id);
  const s = salirGrupo(r, 'ana'); assert.equal(s.g.host, 1); assert.equal(s.antes, 0);
  assert.equal(salirGrupo(r, 'beto').g, null); assert.equal(r.grupos.size, 0);
});
test('grupos: desconectarse en partida guarda el puesto; volver lo recupera; pasado el plazo se pierde', () => {
  const r = createRoom(), {g} = crearGrupo(r, P('ana'), DIA); unirGrupo(r, P('beto'), g.id);
  assert.equal(bajarGrupo(r, 'beto', 5).err, 'anfitrion');
  assert.ok(bajarGrupo(r, 'ana', 5).g.jugando); assert.equal(unirGrupo(r, P('caro'), g.id).err, 'jugando');
  desconectar(r, 'ana', DIA); assert.equal(g.host, 1, 'beto calcula ahora'); assert.ok(g.m[0].fuera);
  volver(r, 'ana'); assert.equal(g.m[0].fuera, undefined); assert.equal(g.host, 1, 'el anfitrión no cambia al volver');
  desconectar(r, 'ana', DIA); limpiarGrupos(r, DIA + FUERA_MS + 1); assert.equal(g.m[0], null);
  desconectar(r, 'beto', DIA); assert.equal(r.grupos.size, 0, 'sin nadie conectado se borra');
});
test('grupos: antes de bajar, desconectarse es salir', () => {
  const r = createRoom(), {g} = crearGrupo(r, P('ana'), DIA); unirGrupo(r, P('beto'), g.id);
  desconectar(r, 'beto', DIA); assert.equal(g.m[1], null);
});

function sala() {
  const r = createRoom(); let t = DIA;
  for (const [i, o] of ['ana', 'beto', 'caro'].entries()) join(r, 'c' + i, {...P(o), admin: false}, t);
  if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  const T = (ms = 0) => (t += ms), h = (c, m, ms = 1100) => handle(r, c, m, T(ms));
  const a = (out, k) => out.filter((o) => o.msg?.t === k);
  return {r, T, h, a};
}
test('plaza: armar grupo, bajar, todos reciben la partida con la misma semilla y su propio id', () => {
  const {r, h, a} = sala();
  const o1 = h('c0', {t: 'grupo', a: 'crear'}); const g = a(o1, 'grupo')[0].msg.g;
  assert.ok(a(o1, 'grupos').some((o) => o.to === 'all'), 'la lista va a toda la plaza');
  const o2 = h('c1', {t: 'grupo', a: 'unir', id: g.id});
  assert.equal(a(o2, 'grupo').length, 2, 'los dos miembros reciben el grupo');
  assert.deepEqual(a(o2, 'grupo').map((o) => o.conn).sort(), ['c0', 'c1']);
  assert.equal(a(h('c1', {t: 'grupo', a: 'bajar'}), 'calabozo').length, 0, 'solo el anfitrión baja');
  const o3 = h('c0', {t: 'grupo', a: 'bajar'}), runs = a(o3, 'calabozo');
  assert.equal(runs.length, 2); assert.equal(runs[0].msg.seed, runs[1].msg.seed); assert.notEqual(runs[0].msg.id, runs[1].msg.id);
  assert.ok(runs.every((o) => o.msg.g === 1 && o.msg.piso === 1));
  assert.equal(r.profiles.get('ana').calRun ?? null, null, 'la partida de grupo no pisa la guardada');
  assert.ok(r.profiles.get('beto').calRunG);
});
test('plaza: el reenvío llega a los demás con el puesto, o a uno solo', () => {
  const {h, a} = sala();
  const g = a(h('c0', {t: 'grupo', a: 'crear'}), 'grupo')[0].msg.g; h('c1', {t: 'grupo', a: 'unir', id: g.id}); h('c2', {t: 'grupo', a: 'unir', id: g.id});
  assert.equal(a(h('c0', {t: 'g', d: {k: 'p'}}, 10), 'g').length, 0, 'antes de bajar no se reenvía');
  h('c0', {t: 'grupo', a: 'bajar'});
  const todos = a(h('c1', {t: 'g', d: {k: 'p', x: 3}}, 10), 'g');
  assert.deepEqual(todos.map((o) => o.conn).sort(), ['c0', 'c2']); assert.equal(todos[0].msg.de, 1); assert.equal(todos[0].msg.d.x, 3);
  const uno = a(h('c0', {t: 'g', a: 2, d: {k: 'hr'}}, 10), 'g'); assert.deepEqual(uno.map((o) => o.conn), ['c2']);
  assert.equal(a(h('c0', {t: 'g', d: 'nada'}, 10), 'g').length, 0, 'd tiene que ser objeto');
});
test('plaza: el anfitrión se desconecta y vuelve; los demás se enteran del cambio', () => {
  const {r, h, a, T} = sala();
  const g = a(h('c0', {t: 'grupo', a: 'crear'}), 'grupo')[0].msg.g; h('c1', {t: 'grupo', a: 'unir', id: g.id}); h('c0', {t: 'grupo', a: 'bajar'});
  const o = leave(r, 'c0'); const aviso = a(o, 'grupo'); assert.equal(aviso.length, 1); assert.equal(aviso[0].conn, 'c1'); assert.equal(aviso[0].msg.g.host, 1);
  const o2 = join(r, 'c9', {...P('ana'), admin: false}, T(1000)).out; assert.equal(a(o2, 'grupo')[0]?.msg.g.m[0].fuera, false);
});
test('plaza: la partida de grupo avanza, paga y al morir deja el grupo', () => {
  const {r, h, a, T} = sala();
  const g = a(h('c0', {t: 'grupo', a: 'crear'}), 'grupo')[0].msg.g; h('c1', {t: 'grupo', a: 'unir', id: g.id});
  const m = a(h('c0', {t: 'grupo', a: 'bajar'}), 'calabozo').find((o) => o.conn === 'c1').msg;
  handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 1, g: 1}, T(minPiso(m.seed, 1) + 100));
  assert.equal(r.profiles.get('beto').calRunG.piso, 2);
  const fin = handle(r, 'c1', {t: 'calabozoFin', id: m.id, g: 1}, T(10));
  assert.ok(a(fin, 'calabozoPremio')[0].msg.muerto); assert.equal(r.profiles.get('beto').calRunG, null);
  assert.equal(r.grupos.get(g.id).m[1], null, 'sale del grupo');
});
test('plaza: quien deja la partida de grupo recibe que ya no está en el grupo (y puede bajar solo)', () => {
  const {r, h, a} = sala();
  const g = a(h('c0', {t: 'grupo', a: 'crear'}), 'grupo')[0].msg.g; h('c1', {t: 'grupo', a: 'unir', id: g.id});
  const m = a(h('c0', {t: 'grupo', a: 'bajar'}), 'calabozo').find((o) => o.conn === 'c1').msg;
  const out = h('c1', {t: 'calabozoFin', id: m.id, g: 1});
  assert.ok(out.some((o) => o.to === 'self' && o.msg.t === 'grupo' && o.msg.g === null));
  assert.ok(a(h('c1', {t: 'calabozo', nuevo: true}), 'calabozo').length, 'empieza su propia partida');
  assert.deepEqual([...r.grupos.values()][0].m.map((x) => x?.owner ?? null), ['ana', null, null, null], 'ana sigue jugando');
});
