import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MAPS, CASAS_DOOR, FOUNTAIN, BOARD, SECRETS, walkable, alcanzable, exitAt, findPath, enFuente, seatsOf} from '../lib/plaza-maps.mjs';
import {ATAJOS} from '../lib/plaza-plano.mjs';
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
  for (const a of ATAJOS) assert.ok(alcanzable('plaza', a.x, a.y) && alcanzable('plaza', a.tx, a.ty), a.k);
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
