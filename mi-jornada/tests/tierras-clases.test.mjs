// Bestias de las Tierras por bioma: cada bioma tiene cuerpo a cuerpo, tiradores, magos e invocadores.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {walkable} from '../lib/plaza-maps.mjs';
import {BESTIAS_ZONA, CAMPOS, zonaDe, zonaSegura} from '../lib/plaza-tierras.mjs';
import {SOMBRAS, claseBestia, nuevaSombra, pasoBestia} from '../lib/plaza-mundo.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0);
function punto(zona, x0, y0) {
  for (let r = 0; r <= 400; r += 8) for (let t = -r; t <= r; t += 8) for (const [x, y] of [[x0 + t, y0 - r], [x0 + r, y0 + t]]) {
    if (walkable('tierras', x, y) && walkable('tierras', x + 60, y) && zonaDe(x, y).k === zona && !zonaSegura(x, y)) return [x, y];
  }
  throw new Error('sin punto');
}

test('cada bioma tiene las cuatro clases y todas las bestias existen', () => {
  for (const [z, l] of Object.entries(BESTIAS_ZONA)) {
    for (const k of l) assert.ok(SOMBRAS[k]?.prep, `${z}: ${k} es una bestia`);
    const clases = new Set(l.map(claseBestia));
    for (const c of ['melee', 'tirador', 'mago', 'invocador']) assert.ok(clases.has(c), `${z} tiene ${c}`);
  }
  for (const c of CAMPOS) for (const k of c.guardias) assert.ok(SOMBRAS[k]?.prep, `${c.id}: ${k}`);
});

test('el mago marca dónde estabas y la magia cae ahí: si te mueves a tiempo, falla', () => {
  const [x0, y0] = punto('pradera', 1760, 1420); let now = T0;
  const k = BESTIAS_ZONA.pradera.find((b) => claseBestia(b) === 'mago'), s = SOMBRAS[k];
  const m = nuevaSombra('m1', 'tierras', k, x0, y0, now - 2000); m.atk = 0;
  const p = {id: 'p', x: x0 + 60, y: y0};
  const r1 = pasoBestia(m, [p], now, 100);
  assert.ok(r1.prepara > 0, 'avisa desde 60');
  assert.deepEqual(r1.pt, [x0 + 60, y0], 'marca el punto');
  now += r1.prepara + 1;
  const r2 = pasoBestia(m, [p], now, 100);
  assert.ok(r2.suelta && r2.pega.includes(p) && r2.magia, 'quieto, te llega');
  const m2 = nuevaSombra('m2', 'tierras', k, x0, y0, now); m2.atk = 0;
  const q = {id: 'q', x: x0 + 60, y: y0};
  const r3 = pasoBestia(m2, [q], now, 100); q.y += s.magia.r + 8;
  const r4 = pasoBestia(m2, [q], now + r3.prepara + 1, 100);
  assert.ok(r4.suelta && !r4.pega.includes(q), 'si te moviste, falla');
});

test('el invocador llama bestias de su bioma y no pasa de su tope', () => {
  const room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, T0, null);
  const p = room.players.get('c1'); p.x = 172; p.y = 148; core.handle(room, 'c1', {t: 'warp'}, T0); p.x = 320; p.y = 143; core.handle(room, 'c1', {t: 'warp'}, T0); // plaza → fragua → torii
  const [x0, y0] = punto('cementerio', 520, 1500);
  let now = T0 + 1000;
  const k = 'nigromante', s = SOMBRAS[k]; // en el Cementerio ahora levanta muertos la plañidera; el nigromante sigue en la Fosa de zombis
  for (const o of [...room.sombras.keys()]) room.sombras.delete(o);
  const m = nuevaSombra('inv', 'tierras', k, x0, y0, now); m.atk = 0; m.t = 1; m.dano = 1; m.noPisa = () => false; room.sombras.set(m.id, m);
  p.prot = 0;
  for (let i = 0; i < 300; i++) { now += 100; p.x = m.x + 70; p.y = m.y; p.hp = 5; core.tick(room, now); for (const o of room.sombras.values()) if (o.amo !== 'inv' && o !== m) room.sombras.delete(o.id); }
  const hijos = [...room.sombras.values()].filter((o) => o.amo === 'inv');
  assert.ok(hijos.length >= 1, 'llamó a alguien');
  assert.ok(hijos.length <= s.invoca.max, 'no pasa del tope');
  for (const h of hijos) assert.equal(h.k, s.invoca.k);
});
