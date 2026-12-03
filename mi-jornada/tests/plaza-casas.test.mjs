import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, today} from '../lib/plaza-core.mjs';
import {CASA_U, CASA_MAX, VETO_MS, isCasa} from '../lib/plaza-casas.mjs';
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

test('entrar a tu casa la crea con el kit colocado y hello trae la casa sin owner', () => {
  const r = createRoom(), out = join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, h = self(out, 'hello');
  assert.ok(isCasa(h.map)); assert.equal(h.mia, true);
  assert.equal(h.casa.nombre, 'Ana'); assert.match(h.casa.id, /^[0-9a-f]{8}$/); assert.equal(h.map, 'casa:' + h.casa.id);
  assert.deepEqual(h.casa.muebles.map((m) => [m.tpl, m.i, m.j, m.dir]).sort(), [['alfombra_gato', 3, 1, 0], ['lampara_gato', 6, 0, 0], ['sofa_gato', 3, 0, 1]]);
  assert.ok(h.casa.muebles.every((m) => m.uid && m.serie >= 1));
  assert.equal(h.casa.abierta, true); assert.equal(h.casa.corazones, 0); assert.equal(h.casa.pared, null); assert.equal(h.casa.piso, null);
  assert.deepEqual([P(r, 'a').x, P(r, 'a').y], [cell(0, 6).x, cell(0, 6).y], 'entra por la puerta');
  assert.ok(self(out, 'me'));
  assert.equal(JSON.stringify(out).includes('ana@x'), false, 'nunca sale el owner');
  assert.equal(mochila(r, 'ana@x'), 0, 'el kit no ocupa la mochila');
  const again = self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 1).out, 'hello');
  assert.equal(again.casa.id, h.casa.id); assert.equal(again.casa.muebles.length, 3, 'el kit no se repite');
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
  handle(r, 'b', {t: 'mover', uid: puf.uid, i: 7, j: 7, dir: 0}, 1200); handle(r, 'b', {t: 'quitar', uid: puf.uid}, 1300);
  const beto = give(r, 'beto@x', 'puff_gato');
  handle(r, 'b', {t: 'poner', uid: beto.uid, i: 8, j: 8, dir: 0}, 1400);
  assert.equal(JSON.stringify(bag(r, 'ana@x')), antes, 'una visita no toca los muebles');
  assert.equal(item(r, 'beto@x', beto.uid).lugar, 'mochila', 'ni pone los suyos en casa ajena');
  assert.equal(all(handle(r, 'a', {t: 'poner', uid: beto.uid, i: 8, j: 8, dir: 0}, 1500), 'mueble').length, 0, 'ni la dueña pone algo ajeno');
  const b = cell(5, 7); handle(r, 'b', {t: 'move', ...b}, 2000);
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: puf.uid, i: 5, j: 7, dir: 0}, 2100), 'mueble').length, 0, 'no encima de Beto');
  out = handle(r, 'a', {t: 'mover', uid: puf.uid, i: 8, j: 8, dir: 2}, 2200);
  assert.deepEqual((({i, j, dir}) => [i, j, dir])(all(out, 'mueble')[0].m), [8, 8, 2]);
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: puf.uid, i: 10, j: 0, dir: 0}, 2300), 'mueble').length, 0, 'fuera del cuarto no');
  assert.equal(all(handle(r, 'a', {t: 'mover', uid: puf.uid, i: 0, j: 6, dir: 0}, 2400), 'mueble').length, 0, 'tapando la puerta no');
  while (mochila(r, 'ana@x') < BAG_SIZE) give(r, 'ana@x', 'casco_cuero');
  out = handle(r, 'a', {t: 'quitar', uid: puf.uid}, 3000);
  assert.ok(self(out, 'full')); assert.equal(item(r, 'ana@x', puf.uid).lugar, 'casa');
  const casco = bag(r, 'ana@x').find((i) => i.tpl === 'casco_cuero'); r.ledger.get('ana@x').delete(casco.uid);
  out = handle(r, 'a', {t: 'quitar', uid: puf.uid}, 3100);
  assert.equal(all(out, 'quitar')[0].uid, puf.uid); assert.equal(item(r, 'ana@x', puf.uid).lugar, 'mochila');
});

test('pintar: la pared nueva sale de la mochila y la vieja vuelve; un mueble no sirve para pintar', () => {
  const r = createRoom(); anaEnCasa(r);
  const p1 = give(r, 'ana@x', 'pared_gato'), p2 = give(r, 'ana@x', 'pared_hojas'), s1 = give(r, 'ana@x', 'piso_paja'), puf = give(r, 'ana@x', 'puff_gato');
  let out = handle(r, 'a', {t: 'pintar', uid: p1.uid}, 1);
  assert.deepEqual(all(out, 'cuarto')[0], {t: 'cuarto', pared: 'pared_gato', piso: null});
  assert.equal(item(r, 'ana@x', p1.uid).lugar, 'pared'); assert.ok(self(out, 'me'));
  handle(r, 'a', {t: 'pintar', uid: p2.uid}, 2);
  assert.equal(item(r, 'ana@x', p1.uid).lugar, 'mochila'); assert.equal(item(r, 'ana@x', p2.uid).lugar, 'pared');
  assert.deepEqual(all(handle(r, 'a', {t: 'pintar', uid: s1.uid}, 3), 'cuarto')[0], {t: 'cuarto', pared: 'pared_hojas', piso: 'piso_paja'});
  assert.equal(all(handle(r, 'a', {t: 'pintar', uid: puf.uid}, 4), 'cuarto').length, 0);
  assert.equal(self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 5).out, 'hello').casa.pared, 'pared_hojas');
  out = handle(r, 'a2', {t: 'despintar', k: 'piso'}, 6);
  assert.deepEqual(all(out, 'cuarto')[0], {t: 'cuarto', pared: 'pared_hojas', piso: null}); assert.equal(item(r, 'ana@x', s1.uid).lugar, 'mochila');
});

test('lámpara: cualquiera en la casa la prende y todos lo ven', () => {
  const r = createRoom(), h = self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, 'hello'), id = h.casa.id;
  const lamp = h.casa.muebles.find((m) => m.tpl === 'lampara_gato'), sofa = h.casa.muebles.find((m) => m.tpl === 'sofa_gato');
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1);
  let out = handle(r, 'b', {t: 'prender', uid: lamp.uid}, 1000);
  assert.deepEqual(all(out, 'luz')[0], {t: 'luz', uid: lamp.uid, on: true});
  assert.ok(out.some((o) => o.msg.t === 'luz' && o.to === 'map' && o.map === 'casa:' + id));
  assert.equal(self(join(r, 'c', who('caro@x', 'Caro Díaz', id), 1500).out, 'hello').casa.muebles.find((m) => m.uid === lamp.uid).on, true);
  assert.equal(all(handle(r, 'a', {t: 'prender', uid: lamp.uid}, 2000), 'luz')[0].on, false);
  assert.equal(all(handle(r, 'a', {t: 'prender', uid: sofa.uid}, 3000), 'luz').length, 0, 'un sofá no se prende');
});

test('sentarse: en una casilla de un asiento cercano y libre; caminar solo por casillas libres o alfombras', () => {
  const r = createRoom(), h = self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, 'hello'), id = h.casa.id;
  const sofa = h.casa.muebles.find((m) => m.tpl === 'sofa_gato'), lamp = h.casa.muebles.find((m) => m.tpl === 'lampara_gato');
  assert.equal(all(handle(r, 'a', {t: 'sentar', uid: sofa.uid, i: 3, j: 0}, 10), 'sit').length, 0, 'lejos no');
  assert.equal(all(handle(r, 'a', {t: 'move', ...cell(3, 1)}, 200), 'move').length, 1, 'sobre la alfombra sí');
  assert.equal(all(handle(r, 'a', {t: 'move', ...cell(4, 0)}, 400), 'move').length, 0, 'dentro del sofá no');
  assert.equal(all(handle(r, 'a', {t: 'move', x: -8, y: 20}, 600), 'move').length, 0, 'fuera del cuarto no');
  assert.equal(all(handle(r, 'a', {t: 'move', x: 10 * CASA_U + 2, y: 20}, 800), 'move').length, 0);
  const s = all(handle(r, 'a', {t: 'sentar', uid: sofa.uid, i: 4, j: 0}, 1000), 'sit')[0];
  assert.deepEqual([s.x, s.y], [cell(4, 0).x, cell(4, 0).y]); assert.equal(P(r, 'a').sit, true);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1100); handle(r, 'b', {t: 'move', ...cell(4, 1)}, 1200);
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: sofa.uid, i: 4, j: 0}, 1300), 'sit').length, 0, 'ocupado');
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: sofa.uid, i: 6, j: 0}, 1400), 'sit').length, 0, 'esa casilla no es del sofá');
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: lamp.uid, i: 6, j: 0}, 1500), 'sit').length, 0, 'una lámpara no es asiento');
  assert.equal(all(handle(r, 'b', {t: 'sentar', uid: sofa.uid, i: 5, j: 0}, 1600), 'sit').length, 1);
  // si mueven el sofá, quien estaba sentada queda de pie
  handle(r, 'a', {t: 'move', ...cell(7, 7)}, 1700);
  handle(r, 'a', {t: 'mover', uid: sofa.uid, i: 3, j: 5, dir: 1}, 1800);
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
  const r = createRoom(), id = anaEnCasa(r);
  join(r, 'b', who('beto@x', 'Beto Ruiz', id), 1); join(r, 'c', who('caro@x', 'Caro Díaz', id), 2);
  const sofa = self(join(r, 'b', who('beto@x', 'Beto Ruiz', id), 3).out, 'hello').casa.muebles.find((m) => m.tpl === 'sofa_gato');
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
