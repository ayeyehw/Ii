// El jefe semanal: el Pollo de Hule de su nido (al fondo del bosque). Todos le pegan en la semana y cobran según lo que aportaron.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, exportWorld, importWorld, WORLD_MSGS} from '../lib/plaza-core.mjs';
import {JEFE, semanaDe, vuelveEn, nuevoJefe, jefeDeSemana, pegarJefe, premiosJefe, pasoJefe, puntoJefe, exportJefe, importJefe} from '../lib/plaza-jefe.mjs';
import {walkable, MAPS, findPath} from '../lib/plaza-maps.mjs';
import {bagOf} from '../lib/plaza-items.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30); // miércoles
const who = (owner) => ({owner, name: owner + ' Apellido', look: null, admin: false});
const msgs = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg);
const P = (r, c) => r.players.get(c);
// pone a alguien en el nido, al lado del pollo
const alLado = (r, c, dx = 20) => Object.assign(P(r, c), {map: JEFE.map, x: JEFE.x - dx, y: JEFE.y, prot: 0});

test('jefe: la semana cambia el lunes a las 4 a. m. UTC y nace uno nuevo', () => {
  const lunes = Date.UTC(2026, 11, 14, 4, 0);
  assert.equal(semanaDe(lunes - 1) + 1, semanaDe(lunes));
  assert.equal(semanaDe(DIA), semanaDe(lunes - 1));
  assert.ok(Math.abs(vuelveEn(DIA) - (lunes - DIA)) < 2);
  const j = nuevoJefe(semanaDe(DIA)); j.hp = 10;
  assert.equal(jefeDeSemana(j, DIA + 3600000), j);
  const otro = jefeDeSemana(j, lunes + 1); assert.notEqual(otro, j); assert.equal(otro.hp, JEFE.hp);
  assert.ok(walkable(JEFE.map, JEFE.x, JEFE.y));
});
test('jefe: cuenta lo que aporta cada uno y no baja de cero', () => {
  const j = nuevoJefe(1); j.hp = 5;
  assert.equal(pegarJefe(j, 'ana', 'Ana', 3), 3); assert.equal(pegarJefe(j, 'beto', 'Beto', 3), 2);
  assert.equal(j.hp, 0); assert.deepEqual(j.dano, {ana: 3, beto: 2});
  j.muerto = 1; assert.equal(pegarJefe(j, 'ana', 'Ana', 3), 0);
});
test('jefe: premios por aporte; los tres primeros llevan objeto y el que casi no pegó no cobra', () => {
  const j = nuevoJefe(1); j.dano = {a: 900, b: 400, c: 120, d: 60, e: 5};
  const p = premiosJefe(j);
  assert.deepEqual(p.map((x) => x.owner), ['a', 'b', 'c', 'd']);
  assert.deepEqual(p.map((x) => x.objeto), [true, true, true, false]);
  assert.ok(p[0].monedas >= p[1].monedas && p[1].monedas >= p[3].monedas);
  assert.ok(p.every((x) => x.monedas <= 150 && x.xp <= 300));
});
test('jefe: avisa antes de saltar y pega solo a quien sigue en el círculo', () => {
  const j = nuevoJefe(1), yo = {id: 'p', x: JEFE.x - 60, y: JEFE.y};
  let ev = []; let t = 1000;
  while (!j.ataque && t < 20000) { ev = pasoJefe(j, [yo], t, 100, () => 0.9); t += 100; }
  assert.equal(j.ataque.k, 'salto'); assert.ok(j.ataque.at - t >= JEFE.salto.avisoFuria - 100, 'hay tiempo para esquivar');
  const aviso = j.ataque;
  ev = pasoJefe(j, [yo], aviso.at - 1, 100); assert.ok(!ev.some((e) => e.k === 'pega'));
  const lejos = {id: 'q', x: aviso.x + 80, y: aviso.y};
  ev = pasoJefe(j, [yo, lejos], aviso.at, 100);
  const pega = ev.find((e) => e.k === 'pega'); assert.ok(pega);
  assert.deepEqual(pega.a.map((q) => q.id), ['p']);
  assert.ok(ev.some((e) => e.k === 'caca'), 'suelta una caca donde estaba');
});
test('jefe: sin nadie cerca no ataca y vuelve a su nido', () => {
  const j = nuevoJefe(1); j.x = JEFE.x + 30;
  for (let t = 0; t < 10000; t += 100) assert.deepEqual(pasoJefe(j, [], t, 100), []);
  assert.ok(Math.hypot(j.x - JEFE.x, j.y - JEFE.y) < 3);
});
test('jefe: el cuerpo es grande (el golpe toca el borde, no los pies)', () => {
  const j = nuevoJefe(1), pt = puntoJefe(j, JEFE.x - 40, JEFE.y - 14);
  assert.ok(Math.abs(pt.x - (JEFE.x - JEFE.radio)) < 0.01);
});
test('jefe en la sala: golpes, calaveras y cacas; al caer todos cobran', () => {
  const r = createRoom(); join(r, 'c1', who('ana'), DIA); join(r, 'c2', who('beto'), DIA);
  alLado(r, 'c1'); alLado(r, 'c2', -20); P(r, 'c2').x = JEFE.x + 20;
  const hello = msgs(handle(r, 'c1', {t: 'tic'}, DIA + 100), 'jefe');
  assert.ok(r.jefe && r.jefe.hp === JEFE.hp);
  r.jefe.hp = 90; const c0 = r.profiles.get('ana').coins, b0 = r.profiles.get('beto').coins;
  let t = DIA + 1000, cae = [], premios = [];
  while (!r.jefe.muerto && t < DIA + 120000) {
    for (const [c, dx] of [['c1', 20], ['c2', -20]]) {
      Object.assign(P(r, c), {x: JEFE.x - dx, y: JEFE.y, hp: 99, prot: 0}); Object.assign(r.jefe, {x: JEFE.x, y: JEFE.y});
      const out = handle(r, c, {t: 'hit', a: dx > 0 ? 0 : Math.PI}, t);
      cae.push(...msgs(out, 'jefeCae')); premios.push(...out.filter((o) => o.msg.t === 'jefePremio'));
      t += 400;
    }
  }
  assert.ok(r.jefe.muerto, 'el pollo cayó'); assert.equal(cae.length, 1);
  assert.ok(r.jefe.dano.ana > 0 && r.jefe.dano.beto > 0);
  assert.equal(premios.length, 2);
  assert.ok(r.profiles.get('ana').coins > c0 && r.profiles.get('beto').coins > b0);
  // caído: no recibe más golpes ni ataca hasta el lunes
  const hp = r.jefe.hp; handle(r, 'c1', {t: 'hit', a: 0}, t + 1000); assert.equal(r.jefe.hp, hp);
  assert.ok(WORLD_MSGS.has('jefeCae'));
});
test('jefe: quien aportó y no estaba cobra al volver a entrar, una sola vez', () => {
  const r = createRoom(); join(r, 'c1', who('ana'), DIA); alLado(r, 'c1');
  handle(r, 'c1', {t: 'tic'}, DIA + 100);
  r.jefe.dano.carla = 300; r.jefe.nombres.carla = 'Carla'; r.jefe.hp = 1;
  let t = DIA + 1000; while (!r.jefe.muerto && t < DIA + 30000) { Object.assign(P(r, 'c1'), {x: JEFE.x - 20, y: JEFE.y, hp: 99}); Object.assign(r.jefe, {x: JEFE.x, y: JEFE.y}); handle(r, 'c1', {t: 'hit', a: 0}, t); t += 400; }
  assert.ok(r.jefe.pend.carla);
  const out = join(r, 'c3', who('carla'), t).out;
  const pr = msgs(out, 'jefePremio')[0]; assert.ok(pr); assert.equal(pr.puesto, 1);
  assert.ok(bagOf(r, 'carla').size >= 1, 'la primera se lleva un objeto');
  assert.equal(msgs(join(r, 'c4', who('carla'), t + 5000).out, 'jefePremio').length, 0);
});
test('jefe: se guarda con el mundo (vida, aportes y premios pendientes)', () => {
  const r = createRoom(); join(r, 'c1', who('ana'), DIA); alLado(r, 'c1'); handle(r, 'c1', {t: 'tic'}, DIA + 100);
  r.jefe.hp = 1234; r.jefe.dano = {ana: 10}; r.jefe.nombres = {ana: 'Ana'}; r.jefe.pend = {beto: {monedas: 20, xp: 30, objeto: false, puesto: 2, d: 50}};
  const r2 = createRoom(); importWorld(r2, JSON.parse(JSON.stringify(exportWorld(r))));
  assert.equal(r2.jefe.hp, 1234); assert.deepEqual(r2.jefe.dano, {ana: 10}); assert.equal(r2.jefe.pend.beto.monedas, 20);
  assert.equal(importJefe({sem: 'x'}), null); assert.equal(importJefe(exportJefe(null)), null);
});
test('jefe en la sala: en una pelea larga invoca calaveras y suelta cacas (con tope)', () => {
  const r = createRoom(); join(r, 'c1', who('ana'), DIA); alLado(r, 'c1', 70);
  for (let t = 0; t < 120000; t += 100) { Object.assign(P(r, 'c1'), {hp: 99, prot: 0, map: JEFE.map}); handle(r, 'c1', {t: 'tic'}, DIA + t); }
  const cal = [...r.sombras.values()].filter((m) => m.k === 'calavera'), cacas = [...r.cosas.values()].filter((c) => c.k.startsWith('caca'));
  assert.ok(cal.length >= 1 && cal.length <= JEFE.calaverasMax, 'calaveras: ' + cal.length);
  assert.ok(cacas.length >= 1 && cacas.length <= JEFE.cacasMax, 'cacas: ' + cacas.length);
  assert.ok(cacas.every((c) => walkable(JEFE.map, c.x, c.y)));
});
test('jefe: al empezar la semana queda el podio de la pasada (con personaje) y se guarda', async () => {
  const {TABLON_JEFE, topJefe} = await import('../lib/plaza-jefe.mjs');

  const r = createRoom(); join(r, 'c1', {...who('ana'), look: {c: 7}}, DIA); join(r, 'c2', who('beto'), DIA);
  alLado(r, 'c1'); handle(r, 'c1', {t: 'move', x: P(r, 'c1').x, y: P(r, 'c1').y}, DIA);
  const j = jefeDeSemana(null, DIA); r.jefe = j; pegarJefe(j, 'ana', 'Ana', 300, {c: 7}); pegarJefe(j, 'beto', 'Beto', 100);
  assert.deepEqual(topJefe(j, 2), [{name: 'Ana', d: 300, look: {c: 7}}, {name: 'Beto', d: 100}]);
  let out = handle(r, 'c2', {t: 'jefeSemana'}, DIA + 10);
  assert.equal(msgs(out, 'jefeSemana')[0].pasado, null); assert.equal(msgs(out, 'jefeSemana')[0].ahora[0].name, 'Ana');
  const LUNES = Date.UTC(2026, 11, 14, 5);
  out = handle(r, 'c2', {t: 'jefeSemana'}, LUNES);
  const m = msgs(out, 'jefeSemana')[0];
  assert.equal(m.pasado.top[0].name, 'Ana'); assert.deepEqual(m.pasado.top[0].look, {c: 7}); assert.deepEqual(m.ahora, []); assert.equal(m.vivo, true);
  const r2 = createRoom(); importWorld(r2, JSON.parse(JSON.stringify(exportWorld(r))));
  assert.equal(r2.jefePasado.top[1].name, 'Beto');
  // el tablón está a la entrada del nido y se llega a él
  assert.ok(walkable('nido', TABLON_JEFE.x, TABLON_JEFE.y + 10) && findPath('nido', ...MAPS.nido.spawn, TABLON_JEFE.x, TABLON_JEFE.y + 10)?.length);
});
test('jefe: el saludo dice en cualquier mapa si el pollo anda suelto', () => {
  const r = createRoom(); const {out} = join(r, 'c1', who('ana'), DIA);
  const h = out.find((o) => o.msg.t === 'hello').msg; assert.equal(h.jefeVivo, true);
  r.jefe.muerto = DIA; const h2 = join(r, 'c2', who('beto'), DIA).out.find((o) => o.msg.t === 'hello').msg; assert.equal(h2.jefeVivo, false);
});

test('nido: zona propia del jefe, se entra desde el bosque y se llega caminando hasta el pollo', () => {
  assert.equal(JEFE.map, 'nido');
  const ida = MAPS.bosque.exits.find((e) => e.to === 'nido'), vuelta = MAPS.nido.exits.find((e) => e.to === 'bosque');
  assert.ok(ida && vuelta);
  assert.ok(walkable('nido', ida.tx, ida.ty) && walkable('bosque', vuelta.tx, vuelta.ty));
  assert.ok(findPath('nido', ida.tx, ida.ty, JEFE.x - 30, JEFE.y)?.length, 'del portón al pollo');
  assert.ok(findPath('bosque', ...MAPS.bosque.spawn, ida.x - 6, ida.y + ida.h / 2)?.length, 'del bosque al portón');
});

test('jefe: un golpe de lejos lo despierta y va por quien le pegó', () => {
  const j = nuevoJefe(1), p = {x: JEFE.x + JEFE.ve + 20, y: JEFE.y + 60}; let now = 1e6;
  for (let i = 0; i < 20; i++) pasoJefe(j, [p], now += 100, 100);
  assert.deepEqual([j.x, j.y, j.despierto], [JEFE.x, JEFE.y, false], 'sigue durmiendo');
  pegarJefe(j, 'ana', 'Ana', 5);
  for (let i = 0; i < 20; i++) pasoJefe(j, [p], now += 100, 100, () => 0.9);
  assert.ok(j.despierto && j.x > JEFE.x, 'despertó');
});
