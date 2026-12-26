// Los planos de la casa y la mudanza: las casas de antes cargan iguales, nadie pierde nada al cambiarse, lo que no cabe va a
// la caja y se puede sacar, y en el altillo solo se sube por los peldaños.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle} from '../lib/plaza-core.mjs';
import {CASA_U, registrar, ARREGLOS, gridDe, cleanCasa, entradaDe} from '../lib/plaza-casas.mjs';
import {PLANOS, createCasa, canPlace, isFree, findPath, cellsOf, MUEBLES, vueltaDe, nivelDe, alturaEn, pasa, celdasDe, esAlfombra} from '../lib/casa-core.mjs';
import {BAG_SIZE, rollItem, addItem} from '../lib/plaza-items.mjs';
import {PlazaRoom} from '../lib/plaza-room.mjs';

// Planos solo de estas pruebas (uno por cada caso raro), para que las reglas se prueben igual aunque un plano del juego se quite.
const forma = (o) => ({nombre: 'Prueba', nota: '', txt: '', ...o});
Object.assign(PLANOS, {
  p_pasillo: forma({w: 6, h: 9, zonas: [[0, 0, 6, 6], [2, 6, 2, 3]], door: [[2, 8], [3, 8]], ventanas: [[2, 3]], colgar: {i: 6, d: 6}, pasos: [[[2, 7], [3, 7]], [[2, 6], [3, 6]], [[2, 5], [3, 5]]]}),
  p_rincon: forma({w: 8, h: 6, zonas: [[0, 0, 8, 3], [0, 3, 4, 3]], door: [[1, 5], [2, 5]], ventanas: [[1, 2], [4, 5]], colgar: {i: 6, d: 3}, pasos: [[[1, 4], [2, 4]]]}),
  p_largo: forma({w: 9, h: 4, zonas: [[0, 0, 9, 4]], door: [[3, 3], [4, 3]], ventanas: [[1, 2], [5, 6]], colgar: {i: 4, d: 4}, pasos: [[[3, 2], [4, 2]]]}),
  p_alto: forma({w: 6, h: 6, zonas: [[0, 0, 6, 6]], door: [[2, 5], [3, 5]], ventanas: [[2, 3]], colgar: {i: 6, d: 6}, pasos: [[[2, 4], [3, 4]], [[5, 1]], [[5, 3]]], alto: {filas: 2, y: 0.42, peldanos: [5, 2]}}),
});
const IDS = Object.keys(PLANOS);
const who = (owner, name, casa) => ({owner, name, look: null, admin: false, ...(casa ? {casa} : {})});
const all = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg);
const self = (out, t) => out.find((o) => o.to === 'self' && o.msg.t === t)?.msg;
const toConn = (out, conn, t) => out.find((o) => o.to === 'conn' && o.conn === conn && o.msg.t === t)?.msg;
const bag = (r) => [...r.ledger.get('ana@x').values()];
const nuevo = (r, tpl, extra = {}) => { const it = rollItem(tpl, {now: 0, por: 'Ana', serials: r.serials}); r.ledger.get('ana@x').set(it.uid, Object.assign(it, extra)); return it; };
const cell = (i, j) => ({x: i * CASA_U + CASA_U / 2, y: j * CASA_U + CASA_U / 2});
// La casa de Ana ya elegida, vacía salvo lo que se ponga con `cosas` ([tpl, extra]).
function casaCon(cosas = [], plano) {
  const r = createRoom(); r.ledger = new Map([['ana@x', new Map()]]);
  const casa = registrar(r, {id: 'c0ffee00', owner: 'ana@x', nombre: 'Ana', creada: 1, arreglos: ARREGLOS, bienvenida: true, ...(plano ? {plano} : {})});
  const its = cosas.map(([tpl, extra]) => nuevo(r, tpl, extra));
  const h = self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, 'hello');
  return {r, casa, its, h, mudar: (p, now = 5000) => handle(r, 'a', {t: 'mudar', plano: p}, now)};
}
const en = (i, j, dir = 0) => ({lugar: 'casa', pos: [i, j, dir]});
const colgado = (lado, k) => ({lugar: 'casa', pos: [0, 0, 0], muro: {lado, k}});
// Todo lo puesto cabe de verdad: se arma de cero en el plano y cada cosa entra.
function valida(r, casa) {
  const puesto = [...gridDe(r, casa).items.values()], g = createCasa({plano: casa.plano}), orden = (m) => (m.muro ? 3 : m.sobre ? 2 : esAlfombra(m.tpl) ? 0 : 1);
  for (const m of puesto.sort((a, b) => orden(a) - orden(b))) { assert.ok(canPlace(g, m), `${casa.plano}: ${m.tpl} en ${JSON.stringify(m)}`); g.items.set(m.uid, m); }
  return g;
}
// La casa de siempre lo más llena posible, con una sola calle para caminar.
const LLENA = () => {
  const c = [['alfombra_musgo', en(2, 2)], ['alfombra_gato', en(0, 0)], ['alfombra_basica', en(4, 4)]];
  for (const [t, i, j, d] of [['sofa_gato', 3, 0, 1], ['mesa', 0, 0, 0], ['cama_campamento', 0, 1, 0], ['mesa_granero', 5, 1, 0], ['baul', 2, 0, 0]]) c.push([t, en(i, j, d)]);
  for (const [i, j] of [[0, 3], [0, 4], [0, 5], [1, 5], [1, 3], [1, 4], [4, 5], [5, 5], [5, 4], [5, 3], [4, 3], [4, 4], [4, 1], [4, 2], [1, 1], [1, 2]]) c.push([(i + j) % 2 ? 'puff_gato' : 'helecho', en(i, j)]);
  for (const [l, k] of [['i', 0], ['i', 5], ['f', 0], ['f', 1], ['f', 4], ['f', 5], ['d', 0], ['d', 3], ['d', 5]]) c.push(['cuadro', colgado(l, k)]);
  return c;
};
function llena(plano) {
  const x = casaCon(LLENA(), plano), mesa = x.its.find((i) => i.tpl === 'mesa'), baul = x.its.find((i) => i.tpl === 'baul');
  x.its.push(nuevo(x.r, 'tazon', {lugar: 'casa', pos: [0, 0, 1], sobre: {uid: mesa.uid, k: 1}}), nuevo(x.r, 'lampara_mesa', {lugar: 'casa', pos: [0, 0, 0], on: true, sobre: {uid: baul.uid, k: 0}}));
  x.its.push(nuevo(x.r, 'pared_neon', {lugar: 'pared'}), nuevo(x.r, 'piso_neon', {lugar: 'piso'}));
  return x;
}

// Hasta el tope: un puf en cada casilla menos las dos de la puerta.
const TOPE = [...celdasDe('cuadrada')].filter((c) => c !== '2,5' && c !== '3,5').map((c) => ['puff_gato', en(...c.split(',').map(Number))]);

test('cada plano: la puerta, los pasos y las ventanas están donde hay casilla, y desde la puerta se llega a todas partes', () => {
  for (const id of IDS) {
    const g = createCasa({plano: id}), p = PLANOS[id];
    for (const c of [...p.door, ...p.pasos.flat()]) assert.ok(celdasDe(id).has(String(c)), `${id} ${c}`);
    assert.ok(p.door.every(([, j]) => j === p.h - 1), id + ': la puerta va al frente');
    for (const c of celdasDe(id)) assert.ok(findPath(g, p.door[0], c.split(',').map(Number)), `${id}: a ${c} se llega`);
    for (const v of p.ventanas) for (const k of v) assert.equal(canPlace(g, {uid: 'q', tpl: 'cuadro', muro: 'f', k}), false);
    assert.equal(entradaDe({door: p.door})[1], (p.h - 0.5) * CASA_U);
  }
});

test('casa de antes (sin plano en su registro): misma forma, nada se mueve y no le pide elegir', () => {
  const antes = JSON.stringify(LLENA()), {casa, its, r} = llena(), h = self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 1).out, 'hello');
  assert.deepEqual([h.casa.plano, h.casa.w, h.casa.h, h.casa.door, h.casa.ventanas, h.casa.muros], ['cuadrada', 6, 6, [[2, 5], [3, 5]], [[2, 3]], []]);
  assert.equal(h.casa.elegir, false);
  assert.equal(antes, JSON.stringify(LLENA()));
  LLENA().forEach(([tpl, extra], n) => { assert.equal(its[n].tpl, tpl); assert.equal(its[n].lugar, extra.lugar); assert.deepEqual(its[n].pos, extra.pos); assert.deepEqual(its[n].muro, extra.muro); });
  assert.equal(h.casa.muebles.length, its.length - 2);
  assert.deepEqual([h.casa.pared, h.casa.piso], ['pared_neon', 'piso_neon']);
  valida(r, casa);
  assert.deepEqual(vueltaDe(createCasa({plano: 'cuadrada'})).length, 16, 'los mismos lugares para colgar');
});

test('de la cuadrada al estudio con la casa llena: nada cambia de lugar y la caja queda vacía', () => {
  const x = llena(), foto = JSON.stringify(x.its), h = self(x.mudar('p_pasillo'), 'hello');
  assert.equal(JSON.stringify(x.its), foto); assert.equal(h.casa.plano, 'p_pasillo'); assert.deepEqual([h.casa.w, h.casa.h], [6, 9]);
  valida(x.r, x.casa);
});

test('mudar una casa llena (o hasta el tope) entre todos los planos: nunca se pierde ni se repite nada, lo puesto cabe y la entrada queda libre', () => {
  for (const de of IDS) for (const a of IDS) for (const casa of [llena, () => { const y = casaCon(TOPE); y.its.push(nuevo(y.r, 'pared_neon', {lugar: 'pared'}), nuevo(y.r, 'piso_neon', {lugar: 'piso'})); return y; }]) {
    const x = casa(), uids = x.its.map((i) => i.uid).sort(); let now = 5000;
    x.mudar(de, now += 5000); const out = x.mudar(a, now += 5000);
    assert.deepEqual(bag(x.r).map((i) => i.uid).sort(), uids, `${de} a ${a}`);
    for (const it of bag(x.r)) {
      assert.ok(['casa', 'caja', 'pared', 'piso'].includes(it.lugar), it.lugar);
      if (it.lugar === 'caja') assert.deepEqual([it.pos, it.sobre, it.muro, it.on], [undefined, undefined, undefined, undefined]);
    }
    const g = valida(x.r, x.casa), h = self(out, 'hello');
    assert.equal(h.casa.muebles.length, bag(x.r).filter((i) => i.lugar === 'casa').length);
    assert.deepEqual([h.casa.pared, h.casa.piso], ['pared_neon', 'piso_neon'], 'la pared y el piso siguen puestos');
    for (const grupo of PLANOS[a].pasos) assert.ok(de === a && a === 'cuadrada' || grupo.some(([i, j]) => isFree(g, i, j)), `${de} a ${a}: paso tapado ${JSON.stringify(grupo)}`);
    assert.ok(x.r.dirty.size === 0 || [...x.r.dirty].every((u) => uids.includes(u)));
  }
});

test('lo que cabe no va a la caja: una cosa sola al fondo del vagón encuentra lugar en la cuadrada', () => {
  const x = casaCon([['sofa_gato', en(8, 0)], ['cuadro', colgado('f', 8)]], 'p_largo');
  x.mudar('cuadrada');
  assert.deepEqual(x.its.map((i) => i.lugar), ['casa', 'casa']); assert.deepEqual(x.its[0].pos, [5, 0, 0]);
  assert.deepEqual(x.its[1].muro, {lado: 'f', k: 5});
});

test('lo de encima se va con su mesa: a otra casilla o a la caja', () => {
  const x = casaCon([['mesa', en(7, 0)], ['tazon', {}]], 'p_largo'); Object.assign(x.its[1], {lugar: 'casa', pos: [0, 0, 2], sobre: {uid: x.its[0].uid, k: 1}});
  x.mudar('cuadrada');
  assert.equal(x.its[0].lugar, 'casa'); assert.deepEqual(x.its[1].sobre, {uid: x.its[0].uid, k: 1});
  const y = llena('cuadrada'); y.mudar('p_alto');
  for (const it of bag(y.r)) if (it.sobre) assert.equal(y.r.ledger.get('ana@x').get(it.sobre.uid).lugar, 'casa');
});

test('la caja no ocupa mochila, y de ahí se pone directo en la casa aunque la mochila esté llena', () => {
  const x = casaCon([...TOPE, ...LLENA().filter(([t]) => t === 'cuadro')]); x.mudar('p_largo');
  const enCaja = bag(x.r).filter((i) => i.lugar === 'caja'); assert.ok(enCaja.length > 0, 'una casa llena deja algo en la caja');
  while (bag(x.r).filter((i) => i.lugar === 'mochila').length < BAG_SIZE) assert.ok(addItem(x.r, 'ana@x', rollItem('casco_cuero', {now: 0, serials: x.r.serials})));
  for (const it of [...gridDe(x.r, x.casa).items.values()]) x.r.ledger.get('ana@x').delete(it.uid);     // se vacía la pieza para hacer lugar
  let now = 20000;
  for (const it of enCaja.filter((i) => !MUEBLES[i.tpl].chico)) {
    const g = gridDe(x.r, x.casa), blocked = PLANOS.p_largo.door;
    let l = null;
    if (MUEBLES[it.tpl].muro) { const [muro, k] = vueltaDe(g).find(([muro, k]) => canPlace(g, {uid: it.uid, tpl: it.tpl, muro, k})); l = {muro, k}; }
    else for (const c of celdasDe('p_largo')) { const [i, j] = c.split(',').map(Number); if (canPlace(g, {uid: it.uid, tpl: it.tpl, i, j, dir: 0}, null, blocked)) { l = {i, j, dir: 0}; break; } }
    if (!l) continue;
    const out = handle(x.r, 'a', {t: 'poner', uid: it.uid, ...l}, now += 500);
    assert.equal(all(out, 'mueble')[0]?.m.uid, it.uid, it.tpl); assert.equal(it.lugar, 'casa');
    assert.ok(self(out, 'me'));
  }
});

test('casa nueva: pide elegir una sola vez; la cama de regalo queda donde corresponde en cada plano', () => {
  for (const id of IDS) {
    const r = createRoom(), h = self(join(r, 'a', who('ana@x', 'Ana Pérez', 'mia'), 0).out, 'hello');
    assert.equal(h.casa.elegir, true); assert.equal(h.casa.plano, 'cuadrada');
    assert.equal(self(join(r, 'a1', who('ana@x', 'Ana Pérez', 'mia'), 10).out, 'hello').casa.elegir, true, 'si se cortó antes de elegir, vuelve a preguntar');
    const h2 = self(handle(r, 'a1', {t: 'mudar', plano: id}, 2000), 'hello');
    assert.equal(h2.casa.elegir, false); assert.equal(h2.casa.plano, id); assert.equal(h2.casa.muebles.length, 1, id + ': la cama está puesta');
    if (id === 'p_alto') assert.deepEqual([h2.casa.muebles[0].i, h2.casa.muebles[0].j], [0, 0], 'la cama, arriba');
    assert.equal(self(join(r, 'a2', who('ana@x', 'Ana Pérez', 'mia'), 3000).out, 'hello').casa.elegir, false);
  }
});

test('mudarse con visitas adentro: todos quedan de pie en la puerta y reciben la casa nueva; una visita no puede mudar', () => {
  const x = casaCon([['sofa_gato', en(3, 0, 1)]]), {r, casa} = x;
  join(r, 'b', who('beto@x', 'Beto Ruiz', casa.id), 10); join(r, 'c', who('caro@x', 'Caro Díaz', casa.id), 20);
  handle(r, 'b', {t: 'move', ...cell(4, 1)}, 400); assert.ok(all(handle(r, 'b', {t: 'sentar', uid: x.its[0].uid, i: 4, j: 0}, 500), 'sit').length);
  assert.equal(handle(r, 'b', {t: 'mudar', plano: 'p_largo'}, 1000).length, 0); assert.equal(casa.plano, 'cuadrada');
  const out = x.mudar('p_alto'), [ex, ey] = entradaDe(casa);
  for (const c of ['a', 'b', 'c']) { const p = r.players.get(c); assert.deepEqual([p.x, p.y, p.sit], [ex, ey, false]); }
  for (const c of ['b', 'c']) { const h = toConn(out, c, 'hello'); assert.equal(h.casa.plano, 'p_alto'); assert.equal(h.mia, false); assert.equal('elegir' in h.casa, false); assert.equal(h.players.length, 3); }
  assert.equal(self(out, 'hello').mia, true);
  assert.equal(JSON.stringify(out).includes('@x'), false, 'nunca sale el owner');
});

test('mudar: un plano que no existe no hace nada; doble toque no rompe; una casa ampliada no se muda', () => {
  const x = llena(), foto = JSON.stringify(x.its);
  for (const p of ['palacio', '__proto__', 'constructor', '', null, 7, {}]) x.mudar(p, 5000 + Math.random());
  assert.equal(x.casa.plano, 'cuadrada'); assert.equal(JSON.stringify(x.its), foto);
  x.mudar('p_pasillo', 20000); assert.equal(x.mudar('p_largo', 20100).length, 0, 'el segundo toque seguido no cuenta'); assert.equal(x.casa.plano, 'p_pasillo');
  x.r.profiles.get('ana@x').coins = 9999; assert.equal(self(handle(x.r, 'a', {t: 'ampliar'}, 30000), 'aviso').k, 'plano'); assert.equal(x.r.profiles.get('ana@x').coins, 9999);
  const y = casaCon([['sofa_gato', en(0, 0)]]); y.casa.nivel = 1; registrar(y.r, y.casa);
  assert.equal(self(y.mudar('p_largo'), 'aviso').k, 'mudar'); assert.equal(y.r.casas.get('c0ffee00').w, 13);
});

test('un plano que ya no existe: la casa vuelve a la cuadrada y sus cosas se acomodan, sin perder ninguna', () => {
  const r = createRoom(); r.ledger = new Map([['ana@x', new Map()]]);
  const casa = registrar(r, {id: 'c0ffee00', owner: 'ana@x', nombre: 'Ana', arreglos: ARREGLOS, plano: 'castillo'});
  const its = [nuevo(r, 'sofa_gato', en(8, 1)), nuevo(r, 'puff_gato', en(2, 8)), nuevo(r, 'cuadro', colgado('f', 8))];
  const h = self(join(r, 'b', who('beto@x', 'Beto Ruiz', casa.id), 0).out, 'hello');
  assert.equal(h.casa.plano, 'cuadrada'); assert.equal(h.casa.muebles.length, 3); assert.ok(its.every((i) => i.lugar === 'casa')); valida(r, casa);
  assert.equal(cleanCasa(JSON.parse(JSON.stringify(casa))).reacomodar, undefined, 'una sola vez');
});

test('altillo: solo se sube por los peldaños, nada va en ellos ni queda mitad arriba y mitad abajo', () => {
  const g = createCasa({plano: 'p_alto'}), c = findPath(g, [0, 3], [0, 1]);
  assert.ok(c.some(([i, j]) => i === 5 && j === 2)); assert.ok(c.some(([i, j]) => i === 5 && j === 3), 'entra por el frente');
  assert.equal(pasa(g, [4, 2], [5, 2]), false, 'de costado no'); assert.equal(pasa(g, [0, 2], [0, 1]), false); assert.equal(pasa(g, [5, 2], [5, 1]), true);
  assert.deepEqual([nivelDe(g, 0, 1), nivelDe(g, 5, 2), nivelDe(g, 0, 2)], [2, 1, 0]);
  for (const tpl of ['puff_gato', 'alfombra_basica']) assert.equal(canPlace(g, {uid: 'p', tpl, i: tpl === 'puff_gato' ? 5 : 4, j: 2, dir: 0}), false, tpl);
  assert.equal(canPlace(g, {uid: 'p', tpl: 'alfombra_gato', i: 0, j: 1, dir: 0}), false, 'la alfombra no se dobla en el borde');
  assert.equal(canPlace(g, {uid: 'p', tpl: 'alfombra_gato', i: 0, j: 0, dir: 0}), true);
  const h = [0, 1, 2, 3, 4].map((k) => alturaEn(g, 88, 32 + k * 3.9)); assert.ok(h.every((v, k) => !k || v <= h[k - 1])); assert.ok(h[0] < 0.42 && h[0] > 0.3);
  assert.equal(alturaEn(g, 8, 8), 0.42); assert.equal(alturaEn(g, 8, 60), 0); assert.equal(alturaEn(createCasa({plano: 'cuadrada'}), 8, 8), 0);
});

test('altillo: desde abajo no te sientas arriba; desde los peldaños sí', () => {
  const x = casaCon([['puff_gato', en(4, 1)], ['puff_gato', en(0, 1)]], 'p_alto'), [cerca, borde] = x.its, sentar = (it, i, j, now) => all(handle(x.r, 'a', {t: 'sentar', uid: it.uid, i, j}, now), 'sit').length;
  handle(x.r, 'a', {t: 'move', ...cell(0, 2)}, 1000); assert.equal(sentar(borde, 0, 1, 1100), 0);
  handle(x.r, 'a', {t: 'move', ...cell(5, 2)}, 2000); assert.equal(sentar(cerca, 4, 1, 2100), 1);
});

test('planos con esquina: no se camina ni se pone nada donde no hay piso, ni se cuelga en los muros bajos', () => {
  const x = casaCon([['puff_gato', {}]], 'p_rincon'), g = createCasa({plano: 'p_rincon'}), e = createCasa({plano: 'p_pasillo'});
  handle(x.r, 'a', {t: 'move', ...cell(3, 3)}, 1000); assert.equal(all(handle(x.r, 'a', {t: 'move', ...cell(5, 4)}, 1200), 'move').length, 0);
  assert.equal(all(handle(x.r, 'a', {t: 'poner', uid: x.its[0].uid, i: 5, j: 4, dir: 0}, 1500), 'mueble').length, 0);
  assert.equal(canPlace(g, {uid: 'q', tpl: 'cuadro', muro: 'd', k: 4}), false); assert.equal(canPlace(g, {uid: 'q', tpl: 'cuadro', muro: 'd', k: 2}), true);
  assert.equal(canPlace(e, {uid: 'q', tpl: 'cuadro', muro: 'i', k: 7}), false); assert.equal(isFree(e, 0, 7), false); assert.equal(isFree(e, 2, 7), true);
});

// ── con la base de datos: cortes a mitad de la mudanza ──
function almacen() {
  const items = new Map(), casas = new Map(), kv = new Map(); let falla = false;
  const sql = {exec(q, ...a) {
    if (falla && /^INSERT|^DELETE/.test(q)) throw new Error('se cayó');
    const fila = (l) => ({toArray: () => l});
    if (/^INSERT OR REPLACE INTO items/.test(q)) items.set(a[0], {owner: a[1], data: a[2]});
    else if (/^DELETE FROM items/.test(q)) items.delete(a[0]);
    else if (/^INSERT OR REPLACE INTO casas/.test(q)) casas.set(a[0], {data: a[2]});
    else if (/SELECT data FROM items/.test(q)) return fila([...items.values()].filter((i) => i.owner === a[0]));
    else if (/SELECT data FROM casas/.test(q)) return fila([...casas.values()]);
    return fila([]);
  }};
  return {items, casas, sql, storage: {sql, get: async (k) => structuredClone(kv.get(k)), put: async (k, v) => { kv.set(k, structuredClone(v)); }, list: async () => new Map()}, caer(si) { falla = si; }};
}
const enchufe = () => { let at = null; const s = {msgs: [], send: (m) => s.msgs.push(JSON.parse(m)), close() {}, serializeAttachment: (a) => { at = structuredClone(a); }, deserializeAttachment: () => at}; return s; };
const sala = (db, socks = []) => new PlazaRoom({storage: db.storage, acceptWebSocket() {}, getWebSockets: () => socks}, {});

test('cortes: si la conexión o la sala se caen justo al mudarse, al volver está la casa nueva con todo', async () => {
  const db = almacen(), s1 = enchufe(), v = enchufe(), R = sala(db);
  await R.accept(s1, {owner: 'ana@x', name: 'Ana Pérez', look: null, casa: 'mia'});
  const id = s1.msgs.find((m) => m.t === 'hello').casa.id;
  await R.accept(v, {owner: 'beto@x', name: 'Beto Ruiz', look: null, casa: id});
  const antes = [...db.items.keys()].sort(), previa = JSON.parse(db.casas.get(id).data); assert.equal(previa.plano, 'cuadrada'); assert.equal(previa.porElegir, true);
  s1.send = () => { throw new Error('el teléfono se fue'); };                                   // se corta sin alcanzar a ver la respuesta
  await R.webSocketMessage(s1, JSON.stringify({t: 'mudar', plano: 'p_alto'}));
  assert.equal(v.msgs.filter((m) => m.t === 'hello').at(-1).casa.plano, 'p_alto', 'la visita sí la ve');
  // la sala se duerme y despierta desde lo guardado
  const R2 = sala(db, [v]), s2 = enchufe(); await R2.accept(s2, {owner: 'ana@x', name: 'Ana Pérez', look: null, casa: 'mia'});
  const h = s2.msgs.find((m) => m.t === 'hello');
  assert.equal(h.casa.plano, 'p_alto'); assert.equal(h.casa.elegir, false); assert.deepEqual([...db.items.keys()].sort(), antes);
  const beto = [...R2.room.players.values()].find((p) => p.owner === 'beto@x'); assert.deepEqual([beto.x, beto.y], [48, 88], 'la visita quedó en la puerta');
});

test('las cosas de la caja siguen en la caja después de dormir la sala', async () => {
  const db = almacen(), s1 = enchufe(), R = sala(db);
  await R.accept(s1, {owner: 'ana@x', name: 'Ana Pérez', look: null, casa: 'mia'});
  const b = R.room.ledger.get('ana@x'), id = s1.msgs.find((m) => m.t === 'hello').casa.id; R.room.casas.get(id).porElegir = false;
  for (const c of celdasDe('cuadrada')) { const [i, j] = c.split(',').map(Number); if (j === 5 && (i === 2 || i === 3) || (i === 0 && (j === 1 || j === 2))) continue; const it = rollItem('puff_gato', {now: 0, serials: R.room.serials}); Object.assign(it, {lugar: 'casa', pos: [i, j, 0]}); b.set(it.uid, it); R.room.dirty.add(it.uid); }
  await R.webSocketMessage(s1, JSON.stringify({t: 'mudar', plano: 'p_largo'}));
  const n = [...b.values()].filter((i) => i.lugar === 'caja').length, total = b.size; assert.ok(n > 0);
  const R2 = sala(db), s2 = enchufe(); await R2.accept(s2, {owner: 'ana@x', name: 'Ana Pérez', look: null, casa: 'mia'});
  const me = s2.msgs.find((m) => m.t === 'me'); assert.equal(me.bag.length, total); assert.equal(me.bag.filter((i) => i.lugar === 'caja').length, n);
});
