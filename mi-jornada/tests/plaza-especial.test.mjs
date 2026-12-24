// La habilidad especial de cada arma: se carga acertando golpes y se suelta con el botón Especial.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle} from '../lib/plaza-core.mjs';
import {ESPECIALES, cargaMax, zonaEspecial, tocaZona, abanicoEspecial} from '../lib/plaza-especial.mjs';
import {FAM, TOPE_PLAZA} from '../lib/plaza-armas.mjs';
import {rollItem, addItem} from '../lib/plaza-items.mjs';
import {walkable} from '../lib/plaza-maps.mjs';
import {JEFE} from '../lib/plaza-jefe.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);
const who = (owner) => ({owner, name: owner + ' Apellido', look: null, admin: false});
const msgs = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg);
const P = (r, c) => r.players.get(c);
const armar = (r, c, owner, tpl) => { const it = rollItem(tpl, {now: DIA, por: owner, serials: r.serials}); assert.ok(addItem(r, owner, it)); handle(r, c, {t: 'equip', uid: it.uid, slot: 'arma'}, DIA + 10); return it; };
// dos personas frente a frente en la plaza (que no estén protegidas al aparecer)
function duelo() {
  const r = createRoom(); join(r, 'a', who('ana'), DIA); join(r, 'b', who('beto'), DIA);
  Object.assign(P(r, 'a'), {x: 200, y: 300, prot: 0}); Object.assign(P(r, 'b'), {x: 214, y: 300, prot: 0});
  return r;
}

test('especial: todas las familias de armas tienen una, y un arma mejor carga más rápido', () => {
  for (const fam of Object.keys(FAM)) assert.ok(ESPECIALES[fam], fam);
  for (let q = 1; q <= 5; q++) assert.ok(cargaMax(q) < cargaMax(q - 1));
  assert.equal(cargaMax(undefined), cargaMax(0));
  for (const e of Object.values(ESPECIALES)) assert.ok(Math.min(TOPE_PLAZA, e.dano) <= TOPE_PLAZA);
});
test('especial: zonas (remolino del hacha alrededor, tajo de la espada adelante, meteoro adelante, embestida en línea)', () => {
  const rem = zonaEspecial('hacha', 100, 100, 0); assert.ok(tocaZona(rem, 100, 130) && tocaZona(rem, 70, 100)); assert.ok(!tocaZona(rem, 100, 160));
  const taj = zonaEspecial('espada', 100, 100, 0); assert.ok(tocaZona(taj, 150, 100) && tocaZona(taj, 110, 130)); assert.ok(!tocaZona(taj, 60, 100));
  const met = zonaEspecial('baston', 100, 100, 0); assert.ok(tocaZona(met, 160, 100)); assert.ok(!tocaZona(met, 40, 100));
  const emb = zonaEspecial('lanza', 100, 100, 0); assert.ok(tocaZona(emb, 170, 100)); assert.ok(!tocaZona(emb, 140, 140));
  assert.equal(abanicoEspecial('arco', 0).length, ESPECIALES.arco.n); assert.deepEqual(abanicoEspecial('espada', 0), []);
});
test('especial: se carga acertando y avisa a quien pega; fallar no carga', () => {
  const r = duelo();
  let out = handle(r, 'a', {t: 'hit', a: Math.PI}, DIA + 1000); // le pega al aire
  assert.equal(P(r, 'a').esp || 0, 0);
  out = handle(r, 'a', {t: 'hit', a: 0}, DIA + 2000);
  assert.equal(P(r, 'a').esp, 1);
  const e = out.find((o) => o.msg.t === 'esp'); assert.ok(e); assert.deepEqual(e.msg, {t: 'esp', n: 1, max: cargaMax(0)});
});
test('especial: sin carga no sale; con carga pega en la zona, se vacía y lo ven todos', () => {
  const r = duelo(); join(r, 'c', who('caro'), DIA); Object.assign(P(r, 'c'), {x: 200, y: 366, prot: 0});
  assert.equal(msgs(handle(r, 'a', {t: 'especial', a: 0}, DIA + 500), 'especial').length, 0); // solo el especial: a esa hora también puede aparecer algo en la plaza por azar
  armar(r, 'a', 'ana', 'espada_hierro'); const max = cargaMax(P(r, 'a').weapon.q);
  P(r, 'a').esp = max; const hpB = P(r, 'b').hp, hpC = P(r, 'c').hp;
  const out = handle(r, 'a', {t: 'especial', a: 0}, DIA + 5000);
  const m = msgs(out, 'especial')[0]; assert.ok(m); assert.equal(m.fam, 'espada'); assert.ok(msgs(out, 'bala')[0].luna, 'la media luna cruza');
  for (let t = 40; t <= 600; t += 40) handle(r, 'a', {t: 'tic'}, DIA + 5000 + t);
  assert.ok(out.some((o) => o.to === 'map' && o.msg.t === 'especial'));
  assert.ok(P(r, 'b').hp < hpB, 'el de al lado recibe'); assert.equal(P(r, 'c').hp, hpC, 'el de lejos no');
  assert.ok(hpB - P(r, 'b').hp <= TOPE_PLAZA);
  assert.equal(P(r, 'a').esp, 0);
  assert.equal(msgs(out, 'esp')[0].n, 0);
  assert.equal(msgs(handle(r, 'a', {t: 'especial', a: 0}, DIA + 6000), 'especial').length, 0, 'hay que cargarla de nuevo');
});
test('especial: la lluvia de flechas cae dieciséis veces sobre la diana', () => {
  const r = duelo(); armar(r, 'a', 'ana', 'arco_rama'); P(r, 'a').esp = 99;
  const out = handle(r, 'a', {t: 'especial', a: 0}, DIA + 5000);
  assert.equal(msgs(out, 'especial')[0].pts.length, 16); assert.equal(r.golpes.length, 16);
});
test('especial: el rayo de la lanza perfora a 230 px en línea y no toca al del lado', () => {
  const r = duelo(); armar(r, 'a', 'ana', 'lanza_cana'); P(r, 'a').esp = 99; const a = P(r, 'a'), b = P(r, 'b'); Object.assign(b, {x: a.x + 230, y: a.y}); const hp = b.hp;
  handle(r, 'a', {t: 'especial', a: 0}, DIA + 5000); assert.ok(b.hp < hp); assert.ok(hp - b.hp <= TOPE_PLAZA);
  const y = b.hp; Object.assign(b, {x: a.x + 100, y: a.y + 60, inv: 0}); a.esp = 99; handle(r, 'a', {t: 'especial', a: 0}, DIA + 9000); assert.equal(b.hp, y);
});
test('especial: le pega al Pollo de Hule y cuenta para el premio', () => {
  const r = createRoom(); join(r, 'a', who('ana'), DIA); const p = P(r, 'a');
  Object.assign(p, {map: JEFE.map, x: JEFE.x - 24, y: JEFE.y, prot: 0}); handle(r, 'a', {t: 'tic'}, DIA + 100);
  p.esp = 99; const hp = r.jefe.hp;
  handle(r, 'a', {t: 'especial', a: 0}, DIA + 5000);
  assert.ok(r.jefe.hp < hp); assert.ok(r.jefe.dano.ana > 0);
});
test('especial: al equipar un arma mejor llega el nuevo tope (y lo cargado no se pasa)', () => {
  const r = duelo(); P(r, 'a').esp = 15; r.profiles.get('ana').xp = 1e6;
  const it = rollItem('arco_halcon', {now: DIA, por: 'ana', serials: r.serials}); assert.ok(addItem(r, 'ana', it));
  const out = handle(r, 'a', {t: 'equip', uid: it.uid, slot: 'arma'}, DIA + 10);
  const e = msgs(out, 'esp')[0]; assert.ok(e, 'avisa el nuevo tope'); assert.equal(e.max, cargaMax(P(r, 'a').weapon.q)); assert.equal(e.n, e.max);
});
