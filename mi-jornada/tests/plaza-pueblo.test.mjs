// El pueblo que se mejora entre todos: donaciones en el letrero de obra del Mercadillo.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, exportWorld, importWorld, WORLD_MSGS} from '../lib/plaza-core.mjs';
import {OBRA_MUELLE} from '../lib/plaza-mercadillo.mjs';
import {OBRA, MEJORAS, DONES, nivelPueblo, premioEncargo, minutosMercader, donar, nuevoPueblo, importPueblo} from '../lib/plaza-pueblo.mjs';
import {mercaderAqui, PREMIO_ENCARGO, VECINOS} from '../lib/plaza-mundo.mjs';
import {walkable, findPath, MAPS} from '../lib/plaza-maps.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);
const who = (owner) => ({owner, name: owner + ' Apellido', look: null, admin: false});
const msgs = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg);
const P = (r, c) => r.players.get(c);
const alLetrero = (r, c) => Object.assign(P(r, c), {map: OBRA.map, x: OBRA.x, y: OBRA.y + 12});

test('pueblo: niveles por meta y sus mejoras', () => {
  assert.equal(nivelPueblo(0), 0); assert.equal(nivelPueblo(MEJORAS[0].meta), 1); assert.equal(nivelPueblo(1e9), MEJORAS.length);
  assert.equal(premioEncargo(PREMIO_ENCARGO, 1).monedas, PREMIO_ENCARGO.monedas);
  assert.ok(premioEncargo(PREMIO_ENCARGO, 2).monedas > PREMIO_ENCARGO.monedas);
  assert.equal(minutosMercader(2), 15); assert.equal(minutosMercader(3), 30);
  const t = Date.UTC(2026, 11, 9, 15, 20); assert.ok(!mercaderAqui(t)); assert.ok(mercaderAqui(t, 30));
});
test('pueblo: solo montos permitidos y nunca más de lo que tienes', () => {
  const pb = nuevoPueblo();
  assert.equal(donar(pb, 'a', 'Ana', 7, 100).dado, 0);
  assert.equal(donar(pb, 'a', 'Ana', 200, 100).dado, 0);
  assert.equal(donar(pb, 'a', 'Ana', 50, 100).dado, 50); assert.equal(pb.fondo, 50);
  pb.fondo = MEJORAS[0].meta - 10; assert.equal(donar(pb, 'b', 'Beto', 10, 99).subio, 1);
  pb.fondo = 1e9; assert.equal(donar(pb, 'b', 'Beto', 10, 99).dado, 0, 'completo: ya no recibe');
});
test('pueblo: el letrero de obra está en el Mercadillo y se llega a él', () => {
  assert.deepEqual([OBRA.x, OBRA.y], [OBRA_MUELLE.x, OBRA_MUELLE.y]);
  assert.ok(walkable(OBRA.map, OBRA.x, OBRA.y + 12));
  assert.ok(findPath(OBRA.map, ...MAPS[OBRA.map].spawn, OBRA.x, OBRA.y + 12)?.length);
});
test('pueblo en la sala: donar cobra, todos se enteran y al subir paga más el encargo', () => {
  const r = createRoom(); join(r, 'c1', who('ana'), DIA); join(r, 'c2', who('beto'), DIA);
  const f = r.profiles.get('ana'); f.coins = 500;
  assert.equal(handle(r, 'c1', {t: 'donar', n: 50}, DIA + 100).length, 0, 'lejos del letrero no se puede');
  alLetrero(r, 'c1');
  let out = handle(r, 'c1', {t: 'donar', n: 50}, DIA + 1000);
  assert.equal(f.coins, 450); assert.equal(r.pueblo.fondo, 50);
  const m = out.find((o) => o.msg.t === 'pueblo'); assert.equal(m.to, 'all'); assert.equal(m.msg.n, 50);
  assert.ok(WORLD_MSGS.has('pueblo'));
  r.pueblo.fondo = MEJORAS[1].meta - 10;
  out = handle(r, 'c1', {t: 'donar', n: 10}, DIA + 2000); assert.equal(msgs(out, 'pueblo')[0].subio, 2);
  // un encargo listo paga la mitad más
  const e = f.mis.l[0], v = VECINOS.find((x) => x.id === e.v); e.h = e.n;
  Object.assign(P(r, 'c1'), {x: v.x, y: v.y + 14}); const c0 = f.coins;
  out = handle(r, 'c1', {t: 'encargo', v: v.id}, DIA + 3000);
  assert.equal(f.coins - c0, premioEncargo(PREMIO_ENCARGO, 2).monedas);
});
test('pueblo: se guarda con el mundo y lo raro no se carga', () => {
  const r = createRoom(); r.pueblo.fondo = 2222; r.pueblo.donantes = {ana: 2222}; r.pueblo.nombres = {ana: 'Ana'};
  const r2 = createRoom(); importWorld(r2, JSON.parse(JSON.stringify(exportWorld(r))));
  assert.equal(r2.pueblo.fondo, 2222); assert.equal(r2.pueblo.donantes.ana, 2222);
  assert.equal(importPueblo({fondo: -3}).fondo, 0); assert.equal(importPueblo(null).fondo, 0);
  assert.ok(DONES.every((n) => n > 0));
});
