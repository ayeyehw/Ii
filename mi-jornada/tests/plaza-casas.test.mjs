import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, today} from '../lib/plaza-core.mjs';
import {CASA_U, CASA_MAX, VETO_MS, isCasa, registrar, BASICOS} from '../lib/plaza-casas.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {MUEBLES, tiendaDelDia} from '../lib/casa-core.mjs';
import {BAG_SIZE, rollItem, addItem} from '../lib/plaza-items.mjs';

const who = (owner, name, casa) => ({owner, name, look: null, admin: false, ...(casa ? {casa} : {})});
const all = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg);
const self = (out, t) => out.find((o) => o.to === 'self' && o.msg.t === t)?.msg;
const toConn = (out, conn, t) => out.find((o) => o.to === 'conn' && o.conn === conn && o.msg.t === t)?.msg;
const P = (r, c) => r.players.get(c);
const bag = (r, o) => [...(r.ledger.get(o)?.values() || [])];
const item = (r, o, uid) => r.ledger.get(o).get(uid);
const give = (r, o, tpl) => { const it = rollItem(tpl, {now: 0, por: o, serials: r.serials}); assert.ok(addItem(r, o, it)); return it; };
const cell = (i, j) => ({x: i * CASA_U + CASA_U / 2, y: j * CASA_U + CASA_U / 2});
const mochila = (r, o) => bag(r, o).filter((i) => i.lugar === 'mochila').length;
// Ana entra a su casa (conexión 'a') y devuelve el id de la casa.
const anaEnCasa = (r, now = 0) => self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), now).out, 'hello').casa.id;
// Los muebles gato de antes, puestos por Ana donde iba el kit viejo: devuelve {sofa, alfombra, lamp}.
const ponerGatos = (r, now = 10) => {
  const x = {};
  for (const [k, tpl, i, j, dir] of [['sofa', 'sofa_gato', 3, 0, 1], ['alfombra', 'alfombra_gato', 3, 1, 0], ['lamp', 'lampara_gato', 1, 0, 0]]) {
    const it = give(r, 'ana@x', tpl); x[k] = all(handle(r, 'a', {t: 'poner', uid: it.uid, i, j, dir}, now += 10), 'mueble')[0].m; assert.ok(x[k], tpl);
  }
  return x;
};
// Una casa de antes de la Task 3 (sin arreglos), con sus objetos ya en el libro de su dueña.
const casaVieja = (r, owner, items) => {
  const casa = registrar(r, {id: 'c0ffee00', owner, nombre: 'Ana', abierta: true, corazones: 0, creada: 0});
  r.casaDe.set(owner, casa.id);
  for (const [tpl, extra] of items) { const it = give(r, owner, tpl); Object.assign(it, extra); }
  return casa;
};
const entrada = {x: 3 * CASA_U, y: 5 * CASA_U + CASA_U / 2};

test('casa nueva: solo la cama colocada; nueve básicos en la mochila', () => {
  const r = createRoom(), out = join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, h = self(out, 'hello');
  assert.ok(isCasa(h.map)); assert.equal(h.mia, true);
  assert.equal(h.casa.nombre, 'Ana'); assert.match(h.casa.id, /^[0-9a-f]{8}$/); assert.equal(h.map, 'casa:' + h.casa.id);
  assert.deepEqual(h.casa.muebles.map((m) => [m.tpl, m.i, m.j, m.dir]), [['cama_campamento', 0, 1, 0]]);
  assert.ok(h.casa.muebles.every((m) => m.uid && m.serie >= 1));
  assert.deepEqual(item(r, 'ana@x', h.casa.muebles[0].uid).hist, ['regalo de bienvenida']);
  assert.equal(h.casa.abierta, true); assert.equal(h.casa.corazones, 0); assert.equal(h.casa.pared, null); assert.equal(h.casa.piso, null);
  assert.deepEqual(h.casa.door, [[2, 5], [3, 5]]);
  assert.deepEqual([P(r, 'a').x, P(r, 'a').y], [entrada.x, entrada.y], 'entra por el medio de la puerta');
  assert.equal(h.casa.bienvenida, false, 'a la dueña le llega si ya vio la bienvenida');
  assert.ok(self(out, 'me'));
  assert.equal(JSON.stringify(out).includes('ana@x'), false, 'nunca sale el owner');
  assert.deepEqual(bag(r, 'ana@x').filter((i) => i.lugar === 'mochila').map((i) => i.tpl).sort(), [...BASICOS].sort());
  assert.equal(BASICOS.length, 9);
  const again = self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 1).out, 'hello');
  assert.equal(again.casa.id, h.casa.id); assert.equal(again.casa.muebles.length, 1, 'la cama no se repite');
  assert.equal(mochila(r, 'ana@x'), 9, 'los básicos no se repiten');
});

test('casa vieja con el sofá tapando la puerta: al entrar se corre con su vista a la casilla libre más cercana', () => {
  const r = createRoom(), casa = casaVieja(r, 'ana@x', [['sofa_gato', {lugar: 'casa', pos: [3, 5, 1]}]]);
  const sofa = bag(r, 'ana@x').find((i) => i.tpl === 'sofa_gato');
  const h = self(join(r, 'b', who('beto@x', 'Beto Ruiz', casa.id), 0).out, 'hello');
  assert.deepEqual(sofa.pos, [3, 4, 1], 'se corre una fila, con la misma vista');
  assert.equal(sofa.lugar, 'casa');
  assert.deepEqual(h.casa.muebles.find((m) => m.uid === sofa.uid), {uid: sofa.uid, tpl: 'sofa_gato', i: 3, j: 4, dir: 1, on: false, serie: sofa.serie, por: sofa.por});
  assert.ok(r.casas.get(casa.id).arreglos.includes('puerta'));
  assert.equal(mochila(r, 'ana@x'), 0, 'una visita no le da los básicos a la dueña');
});

test('casa vieja sin lugar para lo que tapa la puerta: va a la mochila', () => {
  const r = createRoom(), casa = casaVieja(r, 'ana@x', [['sofa_gato', {lugar: 'casa', pos: [3, 5, 1]}]]);
  const sofa = bag(r, 'ana@x').find((i) => i.tpl === 'sofa_gato');
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (j < 5 || i < 2) { const it = give(r, 'ana@x', 'puff_gato'); Object.assign(it, {lugar: 'casa', pos: [i, j, 0]}); }
  join(r, 'b', who('beto@x', 'Beto Ruiz', casa.id), 0);
  assert.equal(sofa.lugar, 'mochila'); assert.equal(sofa.pos, undefined);
});

test('casa vieja: la dueña recibe la cama y los básicos que le falten una sola vez', () => {
  const r = createRoom(); casaVieja(r, 'ana@x', [['mesa', {}], ['sofa_gato', {lugar: 'casa', pos: [3, 0, 1]}]]);
  join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0);
  const tpls = bag(r, 'ana@x').map((i) => i.tpl);
  assert.equal(tpls.filter((t) => t === 'mesa').length, 1, 'la mesa que ya tenía no se repite');
  for (const t of [...BASICOS, 'cama_campamento']) assert.ok(tpls.includes(t), t);
  assert.deepEqual(bag(r, 'ana@x').find((i) => i.tpl === 'cama_campamento').pos, [0, 1, 0], 'en una casa vieja la cama queda en su lugar si hay espacio');
  const n = bag(r, 'ana@x').length;
  for (const it of bag(r, 'ana@x').filter((i) => i.tpl === 'tazon')) r.ledger.get('ana@x').delete(it.uid);
  join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 1);
  assert.equal(bag(r, 'ana@x').length, n - 1, 'si después regala o vende el tazón, no le llega otro');
});

test('casa vieja: el kit gato de regalo sale de la pieza y queda la cama al medio; lo comprado se queda', () => {
  const r = createRoom(), regalo = {hist: ['regalo de bienvenida']};
  casaVieja(r, 'ana@x', [['sofa_gato', {lugar: 'casa', pos: [3, 0, 1], ...regalo}], ['alfombra_gato', {lugar: 'casa', pos: [3, 1, 0], ...regalo}],
    ['lampara_gato', {lugar: 'casa', pos: [1, 0, 0], ...regalo}], ['puff_gato', {lugar: 'casa', pos: [4, 3, 0], hist: ['comprado en la tienda']}]]);
  const h = self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, 'hello');
  assert.deepEqual(h.casa.muebles.map((m) => [m.tpl, m.i, m.j, m.dir]).sort(), [['cama_campamento', 0, 1, 0], ['puff_gato', 4, 3, 0]]);
  const tpls = bag(r, 'ana@x').map((i) => i.tpl);
  for (const t of ['sofa_gato', 'alfombra_gato', 'lampara_gato']) assert.equal(tpls.includes(t), false, t + ' de regalo ya no está');
  assert.ok(r.casas.get(h.casa.id).arreglos.includes('vacia'));
  const n = bag(r, 'ana@x').length;
  join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 1);
  assert.equal(bag(r, 'ana@x').length, n, 'una sola vez');
});

test('casa vieja: una visita no vacía la pieza', () => {
  const r = createRoom(), casa = casaVieja(r, 'ana@x', [['sofa_gato', {lugar: 'casa', pos: [3, 0, 1], hist: ['regalo de bienvenida']}]]);
  join(r, 'b', who('beto@x', 'Beto Ruiz', casa.id), 0);
  assert.equal(bag(r, 'ana@x').find((i) => i.tpl === 'sofa_gato').lugar, 'casa');
});

test('paredes retiradas: +30 monedas por cada una, una sola vez; la casa vuelve a la pared de siempre', () => {
  const r = createRoom();
  casaVieja(r, 'ana@x', [['pared_gato', {lugar: 'pared'}], ['piso_paja', {}], ['pared_hojas', {}]]);
  const out = join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, h = self(out, 'hello'), c0 = r.profiles.get('ana@x').coins;
  assert.equal(h.casa.pared, null, 'la pared retirada ya no está');
  assert.deepEqual(bag(r, 'ana@x').filter((i) => /^(pared|piso)_/.test(i.tpl)).map((i) => i.tpl), ['pared_hojas'], 'la que sigue a la venta se queda');
  const f = createRoom(); join(f, 'a', who('ana@x', 'Ana Pérez'), 0);
  assert.equal(c0 - f.profiles.get('ana@x').coins, 60, 'dos retiradas: 60 monedas');
  join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 1);
  assert.equal(r.profiles.get('ana@x').coins, c0, 'volver a entrar no paga de nuevo');
});

test('bienvenida: de una visita no marca; de la dueña sí; hello.casa.bienvenida solo a la dueña', () => {
  const r = createRoom(), id = anaEnCasa(r);
  const hb = self(join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1).out, 'hello');
  assert.equal('bienvenida' in hb.casa, false, 'a una visita no le llega');
  handle(r, 'b', {t: 'bienvenida'}, 2);
  assert.equal(r.casas.get(id).bienvenida, false);
  handle(r, 'b', {t: 'casa', id: 'mia'}, 3); handle(r, 'b', {t: 'bienvenida'}, 4);
  assert.equal(r.casas.get(id).bienvenida, false, 'Beto en su casa marca la suya, no la de Ana');
  handle(r, 'a', {t: 'bienvenida'}, 5);
  assert.equal(r.casas.get(id).bienvenida, true);
  assert.equal(self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 6).out, 'hello').casa.bienvenida, true);
  assert.equal(r.casasSucias.has(id), true, 'queda para guardar');
});

test('tazón sobre una mesa: se pone y se mueve con ella; quitar la mesa guarda los dos', () => {
  const r = createRoom(); anaEnCasa(r);
  const mesa = bag(r, 'ana@x').find((i) => i.tpl === 'mesa'), tazon = bag(r, 'ana@x').find((i) => i.tpl === 'tazon');
  assert.ok(all(handle(r, 'a', {t: 'poner', uid: mesa.uid, i: 3, j: 3, dir: 0}, 1000), 'mueble')[0]);
  const m = all(handle(r, 'a', {t: 'poner', uid: tazon.uid, sobre: {uid: mesa.uid, k: 1}, dir: 2}, 1100), 'mueble')[0].m;
  assert.deepEqual(m, {uid: tazon.uid, tpl: 'tazon', sobre: {uid: mesa.uid, k: 1}, dir: 2, on: false, serie: tazon.serie, por: tazon.por});
  assert.deepEqual(tazon.sobre, {uid: mesa.uid, k: 1});
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: mesa.uid, i: 0, j: 3, dir: 0}, 1200), 'mueble').length, 1);
  assert.deepEqual(tazon.sobre, {uid: mesa.uid, k: 1}, 'el tazón sigue en su hoyo');
  const out = handle(r, 'a', {t: 'quitar', uid: mesa.uid}, 1300);
  assert.deepEqual(all(out, 'quitado')[0], {t: 'quitado', uids: [mesa.uid, tazon.uid]});
  assert.equal(mesa.lugar, 'mochila'); assert.equal(tazon.lugar, 'mochila'); assert.equal(tazon.sobre, undefined);
});

test('quitar la mesa con la mochila a un espacio de llena: full y la mesa y el tazón siguen en la casa', () => {
  const r = createRoom(); anaEnCasa(r);
  const mesa = bag(r, 'ana@x').find((i) => i.tpl === 'mesa'), tazon = bag(r, 'ana@x').find((i) => i.tpl === 'tazon');
  handle(r, 'a', {t: 'poner', uid: mesa.uid, i: 3, j: 3, dir: 0}, 1000);
  handle(r, 'a', {t: 'poner', uid: tazon.uid, sobre: {uid: mesa.uid, k: 0}, dir: 0}, 1100);
  while (mochila(r, 'ana@x') < BAG_SIZE - 1) give(r, 'ana@x', 'casco_cuero');
  const out = handle(r, 'a', {t: 'quitar', uid: mesa.uid}, 1200);
  assert.ok(self(out, 'full')); assert.equal(all(out, 'quitado').length, 0);
  assert.equal(mesa.lugar, 'casa'); assert.equal(tazon.lugar, 'casa'); assert.deepEqual(tazon.sobre, {uid: mesa.uid, k: 0});
});

test('tazón sobre una mesa de otra casa: se rechaza; un cuadro va en la pared', () => {
  const r = createRoom(), id = anaEnCasa(r);
  const mesa = bag(r, 'ana@x').find((i) => i.tpl === 'mesa');
  handle(r, 'a', {t: 'poner', uid: mesa.uid, i: 3, j: 3, dir: 0}, 1000);
  join(r, 'b', who('beto@x', 'Beto Ruiz', 'mia'), 1100);
  const tz = bag(r, 'beto@x').find((i) => i.tpl === 'tazon');
  assert.equal(all(handle(r, 'b', {t: 'poner', uid: tz.uid, sobre: {uid: mesa.uid, k: 0}, dir: 0}, 1200), 'mueble').length, 0);
  assert.equal(tz.lugar, 'mochila');
  const cuadro = bag(r, 'ana@x').find((i) => i.tpl === 'cuadro');
  const m = all(handle(r, 'a', {t: 'poner', uid: cuadro.uid, muro: 'f', k: 1}, 1300), 'mueble')[0].m;
  assert.deepEqual(m, {uid: cuadro.uid, tpl: 'cuadro', muro: 'f', k: 1, on: false, serie: cuadro.serie, por: cuadro.por});
  assert.equal(all(handle(r, 'a', {t: 'poner', uid: give(r, 'ana@x', 'cuadro').uid, muro: 'f', k: 2}, 1400), 'mueble').length, 0, 'la ventana no');
  assert.ok(id);
});

test('visita: otra persona entra a una casa abierta, se ven y hablan; cerrada no puede', () => {
  const r = createRoom(), id = anaEnCasa(r);
  const out = join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1).out, h = self(out, 'hello');
  assert.equal(h.map, 'casa:' + id); assert.equal(h.mia, false);
  assert.deepEqual(h.players.map((p) => p.name).sort(), ['Ana', 'Beto']);
  assert.ok(toConn(out, 'a', 'join'), 'Ana ve llegar a Beto');
  const say = handle(r, 'b', {t: 'say', text: 'qué lindo sofá'}, 2);
  assert.ok(say.some((o) => o.to === 'map' && o.map === 'casa:' + id && o.msg.t === 'say'));
  const cl = handle(r, 'a', {t: 'abrir', abierta: false}, 3);
  assert.ok(isCasa(P(r, 'b').map) && P(r, 'b').map !== 'casa:' + id, 'Beto vuelve a su casa');
  assert.equal(toConn(cl, 'b', 'hello').mia, true);
  assert.equal(toConn(cl, 'b', 'aviso').k, 'cerrada');
  assert.ok(cl.some((o) => o.msg.t === 'leave' && o.map === 'casa:' + id), 'Ana lo ve salir');
  const back = handle(r, 'b', {t: 'casa', id}, 4);
  assert.notEqual(P(r, 'b').map, 'casa:' + id); assert.equal(self(back, 'aviso').k, 'cerrada');
  const c = self(join(r, 'c', who('caro@x', 'Caro Díaz', id), 5).out, 'hello');
  assert.equal(c.mia, true, 'con ?casa de una casa cerrada entra a la suya');
});

test('casa llena: no entran más de CASA_MAX personas', () => {
  const r = createRoom(), id = anaEnCasa(r);
  for (let k = 1; k < CASA_MAX; k++) assert.equal(self(join(r, 'v' + k, who('v' + k + '@x', 'Visita', id), k).out, 'hello').map, 'casa:' + id);
  const out = join(r, 'extra', who('extra@x', 'Extra', id), 99).out;
  assert.notEqual(P(r, 'extra').map, 'casa:' + id); assert.equal(self(out, 'aviso').k, 'llena');
});

test('poner, mover, girar y quitar: solo la dueña en su casa; no encima de alguien; quitar con la mochila llena → full', () => {
  const r = createRoom(), id = anaEnCasa(r), puf = give(r, 'ana@x', 'puff_gato');
  let out = handle(r, 'a', {t: 'poner', uid: puf.uid, i: 5, j: 5, dir: 0}, 1000);
  const m = all(out, 'mueble')[0].m;
  assert.deepEqual([m.uid, m.tpl, m.i, m.j, m.dir], [puf.uid, 'puff_gato', 5, 5, 0]);
  assert.ok(out.some((o) => o.to === 'map' && o.map === 'casa:' + id && o.msg.t === 'mueble'));
  assert.equal(item(r, 'ana@x', puf.uid).lugar, 'casa'); assert.ok(self(out, 'me'));
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1100);
  const antes = JSON.stringify(bag(r, 'ana@x'));
  handle(r, 'b', {t: 'mover', uid: puf.uid, i: 4, j: 4, dir: 0}, 1200); handle(r, 'b', {t: 'quitar', uid: puf.uid}, 1300);
  const beto = give(r, 'beto@x', 'puff_gato');
  handle(r, 'b', {t: 'poner', uid: beto.uid, i: 4, j: 3, dir: 0}, 1400);
  assert.equal(JSON.stringify(bag(r, 'ana@x')), antes, 'una visita no toca los muebles');
  assert.equal(item(r, 'beto@x', beto.uid).lugar, 'mochila', 'ni pone los suyos en casa ajena');
  assert.equal(all(handle(r, 'a', {t: 'poner', uid: beto.uid, i: 4, j: 3, dir: 0}, 1500), 'mueble').length, 0, 'ni la dueña pone algo ajeno');
  const b = cell(4, 4); handle(r, 'b', {t: 'move', ...b}, 2000);
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: puf.uid, i: 4, j: 4, dir: 0}, 2100), 'mueble').length, 0, 'no encima de Beto');
  out = handle(r, 'a', {t: 'mover', uid: puf.uid, i: 1, j: 4, dir: 2}, 2200);
  assert.deepEqual((({i, j, dir}) => [i, j, dir])(all(out, 'mueble')[0].m), [1, 4, 2]);
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: puf.uid, i: 6, j: 0, dir: 0}, 2300), 'mueble').length, 0, 'fuera del cuarto no');
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: puf.uid, i: 2, j: 5, dir: 0}, 2400), 'mueble').length, 0, 'tapando la puerta no');
  while (mochila(r, 'ana@x') < BAG_SIZE) give(r, 'ana@x', 'casco_cuero');
  out = handle(r, 'a', {t: 'quitar', uid: puf.uid}, 3000);
  assert.ok(self(out, 'full')); assert.equal(item(r, 'ana@x', puf.uid).lugar, 'casa');
  const casco = bag(r, 'ana@x').find((i) => i.tpl === 'casco_cuero'); r.ledger.get('ana@x').delete(casco.uid);
  out = handle(r, 'a', {t: 'quitar', uid: puf.uid}, 3100);
  assert.deepEqual(all(out, 'quitado')[0].uids, [puf.uid]); assert.equal(item(r, 'ana@x', puf.uid).lugar, 'mochila');
});

test('pintar: la pared nueva sale de la mochila y la vieja vuelve; un mueble no sirve para pintar', () => {
  const r = createRoom(); anaEnCasa(r);
  const p1 = give(r, 'ana@x', 'pared_neon'), p2 = give(r, 'ana@x', 'pared_hojas'), s1 = give(r, 'ana@x', 'piso_neon'), puf = give(r, 'ana@x', 'puff_gato');
  let out = handle(r, 'a', {t: 'pintar', uid: p1.uid}, 1);
  assert.deepEqual(all(out, 'cuarto')[0], {t: 'cuarto', pared: 'pared_neon', piso: null, p: 0, estilos: [{pared: 'pared_neon', piso: null}]});
  assert.equal(item(r, 'ana@x', p1.uid).lugar, 'pared'); assert.ok(self(out, 'me'));
  handle(r, 'a', {t: 'pintar', uid: p2.uid}, 2);
  assert.equal(item(r, 'ana@x', p1.uid).lugar, 'mochila'); assert.equal(item(r, 'ana@x', p2.uid).lugar, 'pared');
  assert.deepEqual(all(handle(r, 'a', {t: 'pintar', uid: s1.uid}, 3), 'cuarto')[0], {t: 'cuarto', pared: 'pared_hojas', piso: 'piso_neon', p: 0, estilos: [{pared: 'pared_hojas', piso: 'piso_neon'}]});
  assert.equal(all(handle(r, 'a', {t: 'pintar', uid: puf.uid}, 4), 'cuarto').length, 0);
  assert.equal(self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 5).out, 'hello').casa.pared, 'pared_hojas');
  out = handle(r, 'a2', {t: 'despintar', k: 'piso'}, 6);
  assert.deepEqual(all(out, 'cuarto')[0], {t: 'cuarto', pared: 'pared_hojas', piso: null, p: 0, estilos: [{pared: 'pared_hojas', piso: null}]}); assert.equal(item(r, 'ana@x', s1.uid).lugar, 'mochila');
});

test('lámpara: cualquiera en la casa la prende y todos lo ven', () => {
  const r = createRoom(), id = anaEnCasa(r), {lamp, sofa} = ponerGatos(r);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1);
  let out = handle(r, 'b', {t: 'prender', uid: lamp.uid}, 1000);
  assert.deepEqual(all(out, 'luz')[0], {t: 'luz', uid: lamp.uid, on: true});
  assert.ok(out.some((o) => o.msg.t === 'luz' && o.to === 'map' && o.map === 'casa:' + id));
  assert.equal(self(join(r, 'c', who('caro@x', 'Caro Díaz', id), 1500).out, 'hello').casa.muebles.find((m) => m.uid === lamp.uid).on, true);
  assert.equal(all(handle(r, 'a', {t: 'prender', uid: lamp.uid}, 2000), 'luz')[0].on, false);
  assert.equal(all(handle(r, 'a', {t: 'prender', uid: sofa.uid}, 3000), 'luz').length, 0, 'un sofá no se prende');
});

test('sentarse: en una casilla de un asiento cercano y libre; caminar solo por casillas libres o alfombras', () => {
  const r = createRoom(), id = anaEnCasa(r), {sofa, lamp} = ponerGatos(r);
  assert.equal(all(handle(r, 'a', {t: 'sentar', uid: sofa.uid, i: 3, j: 0}, 10), 'sit').length, 0, 'lejos no');
  assert.equal(all(handle(r, 'a', {t: 'move', ...cell(3, 1)}, 200), 'move').length, 1, 'sobre la alfombra sí');
  assert.equal(all(handle(r, 'a', {t: 'move', ...cell(4, 0)}, 400), 'move').length, 0, 'dentro del sofá no');
  assert.equal(all(handle(r, 'a', {t: 'move', x: -8, y: 20}, 600), 'move').length, 0, 'fuera del cuarto no');
  assert.equal(all(handle(r, 'a', {t: 'move', x: 6 * CASA_U + 2, y: 20}, 800), 'move').length, 0);
  const s = all(handle(r, 'a', {t: 'sentar', uid: sofa.uid, i: 4, j: 0}, 1000), 'sit')[0];
  assert.deepEqual([s.x, s.y], [cell(4, 0).x, cell(4, 0).y]); assert.equal(P(r, 'a').sit, true);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1100); handle(r, 'b', {t: 'move', ...cell(4, 1)}, 1200);
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: sofa.uid, i: 4, j: 0}, 1300), 'sit').length, 0, 'ocupado');
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: sofa.uid, i: 2, j: 0}, 1400), 'sit').length, 0, 'esa casilla no es del sofá');
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: lamp.uid, i: 1, j: 0}, 1500), 'sit').length, 0, 'una lámpara no es asiento');
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: sofa.uid, i: 5, j: 0}, 1600), 'sit').length, 1);
  // si mueven el sofá, quien estaba sentada queda de pie
  handle(r, 'a', {t: 'move', ...cell(1, 4)}, 1700);
  handle(r, 'a', {t: 'mover', uid: sofa.uid, i: 3, j: 3, dir: 1}, 1800);
  assert.equal(P(r, 'b').sit, false);
});

test('corazones: uno al día por visita; no a tu propia casa', () => {
  const r = createRoom(), id = anaEnCasa(r);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1);
  assert.equal(all(handle(r, 'a', {t: 'corazon'}, 10), 'corazones').length, 0);
  assert.equal(all(handle(r, 'b', {t: 'corazon'}, 1000), 'corazones')[0].n, 1);
  assert.equal(all(handle(r, 'b', {t: 'corazon'}, 2000), 'corazones').length, 0, 'uno al día');
  assert.equal(all(handle(r, 'b', {t: 'corazon'}, 86400000 + 1000), 'corazones')[0].n, 2, 'al otro día sí');
});

test('tienda: comprar quita monedas y da un ejemplar con número; si no está hoy o no alcanza, nada cambia', () => {
  const NOW = Date.UTC(2026, 11, 3, 15), r = createRoom();
  join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), NOW, {coins: 200});
  const t = self(handle(r, 'a', {t: 'tienda'}, NOW), 'tienda');
  assert.deepEqual({muebles: t.muebles, paredes: t.paredes, suelos: t.suelos}, tiendaDelDia(today(NOW)));
  const id = t.muebles[0], costo = TEMPLATES[id].costo;
  let out = handle(r, 'a', {t: 'comprar', tpl: id}, NOW + 1000);
  assert.equal(self(out, 'me').coins, 200 - costo);
  const nuevo = bag(r, 'ana@x').find((i) => i.tpl === id && i.lugar === 'mochila');
  assert.ok(nuevo.serie >= 1); assert.equal(nuevo.por, 'Ana'); assert.equal(self(out, 'comprado').it.uid, nuevo.uid);
  const coins = () => r.profiles.get('ana@x').coins, n = () => bag(r, 'ana@x').length, c0 = coins(), n0 = n();
  const fuera = Object.keys(MUEBLES).find((k) => !t.muebles.includes(k));
  assert.equal(self(handle(r, 'a', {t: 'comprar', tpl: fuera}, NOW + 2000), 'aviso').k, 'agotado');
  handle(r, 'a', {t: 'comprar', tpl: 'casco_cuero'}, NOW + 3000);
  r.profiles.get('ana@x').coins = 5;
  assert.equal(self(handle(r, 'a', {t: 'comprar', tpl: t.paredes[0]}, NOW + 4000), 'aviso').k, 'falta');
  assert.equal(coins(), 5); assert.equal(n(), n0); assert.equal(c0, 200 - costo);
});

test('cerrar y echar: las visitas vuelven a su casa; la echada no vuelve en 10 minutos', () => {
  const r = createRoom(), id = anaEnCasa(r), {sofa} = ponerGatos(r);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1); join(r, 'c', who('caro@x', 'Caro Díaz', id), 2);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 3);
  handle(r, 'b', {t: 'move', ...cell(4, 1)}, 400); handle(r, 'b', {t: 'sentar', uid: sofa.uid, i: 4, j: 0}, 500);
  assert.equal(all(handle(r, 'c', {t: 'echar', id: P(r, 'a').id}, 600), 'aviso').length, 0, 'una visita no echa');
  const out = handle(r, 'a', {t: 'echar', id: P(r, 'b').id}, 1000);
  assert.equal(toConn(out, 'b', 'aviso').k, 'echado'); assert.notEqual(P(r, 'b').map, 'casa:' + id); assert.equal(P(r, 'b').sit, false);
  assert.equal(P(r, 'c').map, 'casa:' + id, 'Caro sigue');
  assert.equal(self(handle(r, 'b', {t: 'casa', id}, 2000), 'aviso').k, 'vetado');
  assert.notEqual(P(r, 'b').map, 'casa:' + id);
  handle(r, 'b', {t: 'casa', id}, 1000 + VETO_MS + 1);
  assert.equal(P(r, 'b').map, 'casa:' + id, 'después de 10 minutos sí');
});

test('en casa no se pelea ni se lanza ni se suelta ni nacen gallinas', () => {
  const r = createRoom(), id = anaEnCasa(r);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1);
  handle(r, 'a', {t: 'move', ...cell(1, 6)}, 200); handle(r, 'b', {t: 'move', ...cell(2, 6)}, 300);
  const bomba = give(r, 'ana@x', 'bomba'), huevo = give(r, 'ana@x', 'huevo'), rosa = give(r, 'ana@x', 'casco_cuero');
  assert.equal(all(handle(r, 'a', {t: 'hit', dir: 1}, 1000), 'hit').length, 0);
  assert.equal(all(handle(r, 'a', {t: 'throw', uid: bomba.uid, x: 40, y: 100}, 2000), 'throw').length, 0);
  assert.equal(all(handle(r, 'a', {t: 'drop', uid: rosa.uid}, 3000), 'spawn').length, 0);
  assert.equal(all(handle(r, 'a', {t: 'use', uid: huevo.uid}, 4000), 'chick').length, 0);
  assert.ok(item(r, 'ana@x', bomba.uid) && item(r, 'ana@x', huevo.uid) && item(r, 'ana@x', rosa.uid), 'nada se gastó');
  for (const t of ['warp', 'pull', 'wish', 'lluvia', 'search', 'huevos', 'sit']) assert.equal(handle(r, 'a', {t, o: 2}, 5000).filter((o) => o.to !== 'map' || o.map === 'casa:' + id).length, 0, t);
});

test('reconectar sin ?casa estando en una casa te deja en la plaza', () => {
  const r = createRoom(), id = anaEnCasa(r);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1);
  const out = join(r, 'a2', who('ana@x', 'Ana Pérez'), 2).out, h = self(out, 'hello');
  assert.equal(h.map, 'plaza'); assert.equal(h.casa, undefined); assert.equal(P(r, 'a2').map, 'plaza');
  assert.ok(out.some((o) => o.msg.t === 'leave' && o.map === 'casa:' + id), 'Beto la ve salir');
});

test('lista de casas: la tuya primero, luego abiertas con gente y corazones; sin owners', () => {
  const r = createRoom(); anaEnCasa(r);
  const idb = self(join(r, 'b', who('beto@x', 'Beto Ruiz', 'mia'), 1).out, 'hello').casa.id;
  join(r, 'c', who('caro@x', 'Caro Díaz', 'mia'), 2); handle(r, 'c', {t: 'abrir', abierta: false}, 3);
  join(r, 'd', who('dani@x', 'Dani Sol', idb), 4);
  const l = self(handle(r, 'a', {t: 'casas'}, 5), 'casas').list;
  assert.equal(l[0].mia, true); assert.equal(l[0].nombre, 'Ana');
  assert.equal(l.find((c) => c.nombre === 'Beto').n, 2);
  assert.equal(l.some((c) => c.nombre === 'Caro'), false, 'la cerrada no aparece');
  assert.equal(JSON.stringify(l).includes('@x'), false);
});

// ── ampliación ──
const NOW_A = Date.UTC(2026, 11, 3, 15);
test('ampliar: cobra 600, anota la obra, y un segundo pedido no cobra', () => {
  const r = createRoom(), id = anaEnCasa(r); r.profiles.get('ana@x').coins = 700;
  const out = handle(r, 'a', {t: 'ampliar'}, NOW_A);
  assert.equal(r.profiles.get('ana@x').coins, 100); assert.ok(all(out, 'obra').length);
  assert.deepEqual(r.casas.get(id).obra, {nivel: 1, dia: today(NOW_A)});
  assert.equal(self(handle(r, 'a', {t: 'ampliar'}, NOW_A + 1), 'aviso').k, 'obra');
  assert.equal(r.profiles.get('ana@x').coins, 100);
});
test('ampliar: sin monedas avisa; una visita no puede; en nivel 2 no hay más', () => {
  const r = createRoom(), id = anaEnCasa(r); r.profiles.get('ana@x').coins = 599;
  assert.equal(self(handle(r, 'a', {t: 'ampliar'}, NOW_A), 'aviso').k, 'falta');
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), NOW_A); r.profiles.get('beto@x').coins = 9999;
  handle(r, 'b', {t: 'ampliar'}, NOW_A); assert.equal(r.casas.get(id).obra, null);
  r.casas.get(id).nivel = 2; r.profiles.get('ana@x').coins = 9999;
  assert.equal(self(handle(r, 'a', {t: 'ampliar'}, NOW_A), 'aviso').k, 'max');
});
test('la obra queda lista al cambiar el día: sube el nivel, ancho 13, estreno solo a la dueña', () => {
  const r = createRoom(), id = anaEnCasa(r); r.profiles.get('ana@x').coins = 700;
  handle(r, 'a', {t: 'ampliar'}, NOW_A);
  const mismoDia = self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), NOW_A + 1000).out, 'hello');
  assert.equal(mismoDia.casa.nivel, 0); assert.equal(mismoDia.casa.obra, true);
  const h = self(join(r, 'a3', who('ana@x', 'Ana Pérez', 'mia'), NOW_A + 86400000).out, 'hello');
  assert.equal(h.casa.nivel, 1); assert.equal(h.casa.w, 13); assert.equal(h.casa.estreno, true); assert.equal(h.casa.precio, 1200);
  assert.deepEqual(h.casa.muros, [6]); assert.equal(h.casa.piezas.length, 2);
  const hb = self(join(r, 'b', who('beto@x', 'Beto Ruiz', id), NOW_A + 86400000).out, 'hello');
  assert.equal('estreno' in hb.casa, false); assert.equal('precio' in hb.casa, false);
  handle(r, 'a3', {t: 'estreno'}, NOW_A + 86400001); assert.equal(r.casas.get(id).estreno, false);
});
test('al ampliar, el cuadro en el vano vuelve a la mochila; el de j = 1 se queda', () => {
  const r = createRoom(), id = anaEnCasa(r), c1 = give(r, 'ana@x', 'cuadro'), c2 = give(r, 'ana@x', 'cuadro');
  Object.assign(c1, {lugar: 'casa', muro: {lado: 'd', k: 3}, pos: [0, 0, 0]}); Object.assign(c2, {lugar: 'casa', muro: {lado: 'd', k: 1}, pos: [0, 0, 0]});
  r.casas.get(id).obra = {nivel: 1, dia: '2000-01-01'};
  join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), NOW_A);
  assert.equal(c1.lugar, 'mochila'); assert.equal(c2.lugar, 'casa');
});
test('casa vieja sin nivel en su registro: nivel 0, ancho 6', () => {
  const c = registrar(createRoom(), {id: 'c0ffee01', owner: 'x@x', nombre: 'X', creada: 0});
  assert.equal(c.nivel, 0); assert.equal(c.w, 6); assert.equal(c.obra, null);
});
test('papel por pieza: pintar en la pieza 1 no cambia la sala', () => {
  const r = createRoom(), id = anaEnCasa(r); r.casas.get(id).nivel = 1; registrar(r, r.casas.get(id));
  const p1 = give(r, 'ana@x', 'pared_hojas');
  handle(r, 'a', {t: 'pintar', uid: p1.uid, p: 1}, NOW_A);
  const h = self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), NOW_A + 1).out, 'hello');
  assert.equal(h.casa.estilos[0].pared, null); assert.equal(h.casa.estilos[1].pared, 'pared_hojas');
  assert.equal(h.casa.pared, null, 'pared/piso sueltos siguen siendo los de la sala');
});
test('servidor: no se camina a través de la columna de muro', () => {
  const r = createRoom(), id = anaEnCasa(r); r.casas.get(id).nivel = 1; registrar(r, r.casas.get(id));
  const p = P(r, 'a'); p.x = 5 * CASA_U + 8; p.y = 1 * CASA_U + 8;
  handle(r, 'a', {t: 'move', x: 6 * CASA_U + 4, y: p.y}, NOW_A);
  assert.ok(P(r, 'a').x < 6 * CASA_U);
});
test('cuadro en el costado de la pieza 2: se pone con p y vuelve con p', () => {
  const r = createRoom(), id = anaEnCasa(r); r.casas.get(id).nivel = 1; registrar(r, r.casas.get(id));
  const c = give(r, 'ana@x', 'cuadro');
  const m = all(handle(r, 'a', {t: 'poner', uid: c.uid, muro: 'i', k: 1, p: 1}, NOW_A), 'mueble')[0]?.m;
  assert.deepEqual([m.muro, m.k, m.p], ['i', 1, 1]);
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: c.uid, muro: 'i', k: 3, p: 1}, NOW_A + 1), 'mueble').length, 0, 'el vano no');
});

test('sala 6 x 6: lo que quedó fuera de la pieza chica (o en la puerta) vuelve a la mochila; lo de adentro se queda', () => {
  const r = createRoom();
  casaVieja(r, 'ana@x', [['puff_gato', {lugar: 'casa', pos: [1, 1, 0]}], ['sofa_gato', {lugar: 'casa', pos: [8, 3, 0]}],
    ['helecho', {lugar: 'casa', pos: [2, 5, 0]}], ['cuadro', {lugar: 'casa', pos: [0, 0, 0], muro: {lado: 'f', k: 8}}],
    ['cuadro', {lugar: 'casa', pos: [0, 0, 0], muro: {lado: 'f', k: 1}}]]);
  const h = self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, 'hello');
  assert.equal(h.casa.w, 6); assert.equal(h.casa.h, 6);
  const en = (tpl) => bag(r, 'ana@x').filter((i) => i.tpl === tpl).map((i) => i.lugar).sort();
  assert.deepEqual(en('puff_gato'), ['casa']);
  assert.deepEqual(en('sofa_gato'), ['mochila']);
  const hel = bag(r, 'ana@x').find((i) => i.tpl === 'helecho');
  assert.ok(hel.lugar === 'mochila' || !(hel.pos[1] === 5 && [2, 3].includes(hel.pos[0])), 'el helecho ya no tapa la puerta');
  assert.deepEqual(en('cuadro'), ['casa', 'mochila']);
  assert.ok(r.casas.get(h.casa.id).arreglos.includes('sala6'));
});
