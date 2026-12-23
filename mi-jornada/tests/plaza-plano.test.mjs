import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MAPS, CASAS_DOOR, FOUNTAIN, BOARD, SECRETS, EGG_SIGN, EGG_AREA, SWORD, PORTAL, walkable, alcanzable, exitAt, findPath, enFuente, seatsOf} from '../lib/plaza-maps.mjs';
import {ATAJOS} from '../lib/plaza-plano.mjs';
import {PODIO, CASA_POLLO} from '../lib/plaza-nido.mjs';
import {OBRA_MUELLE, OLLA, BARCO, SITIOS} from '../lib/plaza-mercadillo.mjs';
import {TUNEL_HUERTO} from '../lib/plaza-huerto.mjs';
import {HONGOS_BOSQUE, RECORDS_BOSQUE} from '../lib/plaza-bosque.mjs';
import {createRoom, join, handle, importWorld} from '../lib/plaza-core.mjs';

const P = MAPS.plaza, centro = (e) => [e.x + e.w / 2, e.y + e.h / 2];
test('plaza: mide lo mismo que su dibujo', () => {
  const j = JSON.parse(readFileSync(new URL('../public/jornada/plaza/nueva/cosas.json', import.meta.url)));
  assert.deepEqual([P.w, P.h], [j.w, j.h]);
  for (const [k, x, y] of P.objects) assert.ok(j.cosas.some((c) => c[0] === k && c[1] === x && c[2] === y), `${k} está dibujada donde se usa`);
});
test('plaza: desde el centro se llega a cada salida, y volver no te devuelve de inmediato', () => {
  for (const e of P.exits) {
    const p = findPath('plaza', ...P.spawn, ...centro(e)); assert.ok(p?.length, e.to);
    assert.ok(exitAt('plaza', ...p.at(-1), 8), `${e.to}: el camino termina en la salida`);
    const vuelta = MAPS[e.to].exits.find((v) => v.to === 'plaza');
    assert.ok(alcanzable('plaza', vuelta.tx, vuelta.ty) && !exitAt('plaza', vuelta.tx, vuelta.ty, 0), `${e.to}: vuelta`);
  }
  assert.ok(findPath('plaza', ...P.spawn, ...centro(CASAS_DOOR))?.length);
});
test('plaza: lo que se usa y lo que aparece queda donde se camina', () => {
  for (const s of P.itemSpots) assert.ok(alcanzable('plaza', ...s), 'cosa en ' + s);
  for (const a of ATAJOS.filter((q) => q.map === 'plaza')) assert.ok(alcanzable('plaza', a.x, a.y) && alcanzable('plaza', a.tx, a.ty), a.k);
  assert.ok(alcanzable('plaza', BOARD.x, BOARD.y + 4)); assert.ok(alcanzable('plaza', SECRETS[0].x, SECRETS[0].y));
  for (const [k, x, y] of P.objects) { assert.ok(alcanzable('plaza', x, y + (k === 'silla' ? 4 : 5)), k); assert.equal(seatsOf(x, y, k).length, k === 'silla' ? 1 : 2); }
  for (const [x, y] of [[360, 398], [294, 356], [426, 356], [360, 318]]) assert.ok(walkable('plaza', x, y) && enFuente({map: 'plaza', x, y}), 'deseo desde ' + [x, y]);
  assert.ok(!enFuente({map: 'plaza', x: FOUNTAIN.x, y: 470}));
});
test('plaza: el resbalín y el hongo solo sirven de cerca y todos ven el salto', () => {
  const r = createRoom(); join(r, 'a', {owner: 'ana', name: 'Ana'}, 1000); const p = r.players.get('a'), [baja, sube] = ATAJOS;
  assert.equal(handle(r, 'a', {t: 'atajo', k: 'resbalin'}, 2000).length, 0);
  Object.assign(p, {x: baja.x, y: baja.y}); const o = handle(r, 'a', {t: 'atajo', k: 'resbalin'}, 3000);
  assert.deepEqual([p.x, p.y], [baja.tx, baja.ty]); assert.ok(o.some((m) => m.to === 'map' && m.msg.t === 'atajo' && m.msg.k === 'resbalin'));
  Object.assign(p, {x: sube.x, y: sube.y}); handle(r, 'a', {t: 'atajo', k: 'hongo'}, 5000); assert.deepEqual([p.x, p.y], [sube.tx, sube.ty]);
  assert.equal(handle(r, 'a', {t: 'atajo', k: 'nada'}, 7000).length, 0);
});
test('plaza: lo guardado con el plano viejo no queda dentro de una pared', () => {
  const r = createRoom(); importWorld(r, {items: [{id: 'v', map: 'plaza', k: 'rosa', x: 270, y: 240}]});
  const i = r.items.get('v'); assert.ok(alcanzable('plaza', i.x, i.y));
});

const B = MAPS.bosque;
test('bosque: mide lo mismo que su dibujo y lo que se usa está donde se dibuja', () => {
  const j = JSON.parse(readFileSync(new URL('../public/jornada/plaza/nueva/bosque/cosas.json', import.meta.url)));
  assert.deepEqual([B.w, B.h], [j.w, j.h]);
  const hay = (k, x, y, m = 0) => j.cosas.some((c) => c[0] === k && Math.abs(c[1] - x) <= m && Math.abs(c[2] - y) <= m);
  for (const [k, x, y] of B.objects) assert.ok(hay(k, x, y), k);
  assert.ok(hay('espada', SWORD.x, SWORD.y)); assert.ok(hay('arbolon', PORTAL.x, PORTAL.y));
  for (const h of HONGOS_BOSQUE) assert.ok(hay('hongoSalto', h.x, h.y, 8), h.k);
});
test('bosque: se llega a todo, y volver no te devuelve de inmediato', () => {
  for (const e of B.exits) {
    const p = findPath('bosque', ...B.spawn, ...centro(e)); assert.ok(p?.length && exitAt('bosque', ...p.at(-1), 8), e.to);
    const v = MAPS[e.to].exits.find((q) => q.to === 'bosque'); assert.ok(alcanzable('bosque', v.tx, v.ty) && !exitAt('bosque', v.tx, v.ty, 0), 'vuelta ' + e.to);
  }
  for (const [x, y] of [[SWORD.x, SWORD.y + 8], [PORTAL.x, PORTAL.y + 10], [RECORDS_BOSQUE.x, RECORDS_BOSQUE.y + 6], [492, 232], [581, 321], [628, 321], [660, 390], ...B.itemSpots]) assert.ok(alcanzable('bosque', x, y), [x, y] + '');
  for (const s of SECRETS.filter((q) => q.map === 'bosque')) assert.ok(alcanzable('bosque', s.x, s.y));
  for (const h of HONGOS_BOSQUE) assert.ok(alcanzable('bosque', h.x, h.y) && alcanzable('bosque', h.tx, h.ty), h.k);
});
test('bosque: el agua no se pisa, pero los puentes, las piedras y la isla sí', () => {
  for (const [x, y] of [[260, 356], [560, 430], [146, 200], [640, 420], [400, 368]]) assert.ok(!walkable('bosque', x, y), 'agua ' + [x, y]);
  for (const [x, y] of [[174, 266], [330, 366], [508, 402], [572, 378], [660, 390]]) assert.ok(walkable('bosque', x, y), 'paso ' + [x, y]);
});
test('bosque: cada hongo sirve solo en su mapa', () => {
  const r = createRoom(); join(r, 'a', {owner: 'ana', name: 'Ana'}, 1000); const p = r.players.get('a'), h = HONGOS_BOSQUE[0];
  Object.assign(p, {x: h.x, y: h.y}); assert.equal(handle(r, 'a', {t: 'atajo', k: h.k}, 2000).length, 0);
  p.map = 'bosque'; assert.ok(handle(r, 'a', {t: 'atajo', k: h.k}, 4000).length); assert.deepEqual([p.x, p.y], [h.tx, h.ty]);
});

const H = MAPS.huerto;
test('huerto: mide lo mismo que su dibujo, se llega a todo y se puede volver', () => {
  const j = JSON.parse(readFileSync(new URL('../public/jornada/plaza/nueva/huerto/cosas.json', import.meta.url)));
  assert.deepEqual([H.w, H.h], [j.w, j.h]);
  const hay = (k, x, y) => j.cosas.some((c) => c[0] === k && c[1] === x && c[2] === y);
  assert.ok(hay('banca', 470, 302) && hay('cartelHuevos', EGG_SIGN.x, EGG_SIGN.y));
  for (const e of H.exits) {
    const p = findPath('huerto', ...H.spawn, ...centro(e)); assert.ok(p?.length && exitAt('huerto', ...p.at(-1), 8), e.to);
    const v = MAPS[e.to].exits.find((q) => q.to === 'huerto'); assert.ok(alcanzable('huerto', v.tx, v.ty) && !exitAt('huerto', v.tx, v.ty, 0));
  }
  for (const [x, y] of [[EGG_SIGN.x, EGG_SIGN.y + 6], [470, 307], ...H.itemSpots, ...SECRETS.filter((s) => s.map === 'huerto').map((s) => [s.x, s.y])]) assert.ok(alcanzable('huerto', x, y), [x, y] + '');
  for (const a of TUNEL_HUERTO) assert.ok(alcanzable('huerto', a.x, a.y) && alcanzable('huerto', a.tx, a.ty), a.k);
});
test('huerto: la acequia, las huertas y la cerca no se pisan; el puente y la entrada del patio sí', () => {
  for (const [x, y] of [[190, 330], [100, 420], [66, 325], [500, 317], [636, 360], [398, 340]]) assert.ok(!walkable('huerto', x, y), 'no ' + [x, y]);
  for (const [x, y] of [[192, 265], [398, 408], [540, 420]]) assert.ok(walkable('huerto', x, y), 'sí ' + [x, y]);
  const [x0, y0, x1, y1] = EGG_AREA; let n = 0, m = 0;
  for (let y = y0; y < y1; y += 8) for (let x = x0; x < x1; x += 8) if (walkable('huerto', x, y)) { n++; m += alcanzable('huerto', x, y); }
  assert.ok(n > 400 && n - m < 6, 'los huevos caen donde se puede llegar: ' + [n, m]);
});

const K = MAPS.mercadillo;
test('mercadillo: mide lo mismo que su dibujo y se llega a todo', () => {
  const j = JSON.parse(readFileSync(new URL('../public/jornada/plaza/nueva/mercadillo/cosas.json', import.meta.url)));
  assert.deepEqual([K.w, K.h], [j.w, j.h]);
  const hay = (k, x, y) => j.cosas.some((c) => c[0] === k && c[1] === x && c[2] === y);
  for (const [k, x, y] of [...K.objects, ['letreroObra', OBRA_MUELLE.x, OBRA_MUELLE.y], ['olla', OLLA.x, OLLA.y], ['barcoListo', BARCO.x, BARCO.y]]) assert.ok(hay(k, x, y), k);
  assert.ok(j.spr.barco.f.length === 3 && j.spr.grua && j.spr.letreroObra.f.length === 4);
  const p = findPath('mercadillo', ...K.spawn, ...centro(K.exits[0])); assert.ok(p?.length && exitAt('mercadillo', ...p.at(-1), 8));
  for (const [x, y] of [[OBRA_MUELLE.x, OBRA_MUELLE.y + 8], [477, 346], [520, 348], [200, 479], ...K.itemSpots, ...Object.values(SITIOS).map((s) => [s.x, s.y + 8]), ...SECRETS.filter((s) => s.map === 'mercadillo').map((s) => [s.x, s.y])]) assert.ok(alcanzable('mercadillo', x, y), [x, y] + '');
  for (const [x, y] of [[300, 440], [452, 296], [640, 480], [590, 240], [98, 200], [214, 230]]) assert.ok(!walkable('mercadillo', x, y), 'no ' + [x, y]);
});

const N = MAPS.nido;
test('nido: mide lo mismo que su dibujo, el pollo tiene lugar para pelear y se llega a todo', () => {
  const j = JSON.parse(readFileSync(new URL('../public/jornada/plaza/nueva/nido/cosas.json', import.meta.url)));
  assert.deepEqual([N.w, N.h], [j.w, j.h]);
  assert.ok(j.cosas.some((c) => c[0] === 'podio' && c[1] === PODIO.x && c[2] === PODIO.y));
  for (const k of ['polloDuerme', 'polloCabeza', 'alaAbraza']) assert.ok(j.cosas.some((c) => c[0] === k), k); // el juego los esconde cuando el pollo despierta
  const p = findPath('nido', ...N.spawn, ...centro(N.exits[0])); assert.ok(p?.length && exitAt('nido', ...p.at(-1), 8));
  for (const [x, y] of [[PODIO.x, PODIO.y + 8], [CASA_POLLO.x, CASA_POLLO.y], ...N.itemSpots, ...SECRETS.filter((s) => s.map === 'nido').map((s) => [s.x, s.y])]) assert.ok(alcanzable('nido', x, y), [x, y] + '');
  for (let x = 280; x <= 480; x += 8) for (let y = 260; y <= 380; y += 8) assert.ok(walkable('nido', x, y), 'arena ' + [x, y]);
  for (const [x, y] of [[352, 196], [588, 316], [43, 330], [366, 460], [660, 300]]) assert.ok(!walkable('nido', x, y), 'no ' + [x, y]);
});
