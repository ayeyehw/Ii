import test from 'node:test';
import assert from 'node:assert/strict';
import {poderesDe, toca, PODER_PLAZA, danoPoder, rayosSobre} from '../lib/plaza-poderes.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';

test('poderes: las legendarias con poder lo traen a la plaza; las demás no', () => {
  const leg = Object.values(TEMPLATES).find((t) => t.q === 5 && t.poder && !['hx370', 'hx374', 'hx379'].includes(t.id));
  assert.deepEqual(poderesDe({k: leg.id}).map((p) => p.k), [leg.poder]);
  const comun = Object.values(TEMPLATES).find((t) => t.fam && t.q < 5);
  assert.deepEqual(poderesDe({k: comun.id}), []);
  assert.deepEqual(poderesDe(null), []);
});
test('poderes: el cetro de la media luna suelta el arcoíris cada cinco ataques y las Libera su rayo de luz cada cuatro', () => {
  assert.ok(poderesDe({k: 'hx374'}).some((p) => p.k === 'arcoiris' && p.cada === 5));
  assert.ok(poderesDe({k: 'hx370'}).some((p) => p.k === 'luz' && p.cada === 4));
  assert.ok(poderesDe({k: 'hx379'}).some((p) => p.k === 'luz' && p.cada === 4));
});
test('poderes: el tajo y el arcoíris llegan lejos en línea; la nova pega alrededor', () => {
  assert.ok(toca('tajo', 0, 0, 0, 130, 0)); assert.ok(!toca('tajo', 0, 0, 0, 0, 60));
  assert.ok(toca('arcoiris', 0, 0, 0, 290, 4)); assert.ok(!toca('arcoiris', 0, 0, 0, -40, 0));
  assert.ok(toca('nova', 0, 0, 0, 0, -45)); assert.ok(!toca('nova', 0, 0, 0, 90, 0));
});
test('poderes: daño a personas con el tope de la plaza; al mundo y al pollo, completo', () => {
  assert.equal(danoPoder('arcoiris', 3, true), 3);
  assert.equal(danoPoder('arcoiris', 3, false), 9);
  assert.equal(danoPoder('grieta', 1, false), 1);
});
test('poderes: los rayos caen sobre los tres más cercanos dentro del alcance', () => {
  const l = [{x: 10, y: 0}, {x: 500, y: 0}, {x: 30, y: 0}, {x: 60, y: 0}, {x: 90, y: 0}];
  assert.deepEqual(rayosSobre(0, 0, l).map((o) => o.x), [10, 30, 60]);
  assert.equal(PODER_PLAZA.rayos.n, 3);
});

// ---------- en la sala ----------
import {createRoom, join, handle, tick} from '../lib/plaza-core.mjs';
import {rollItem, addItem} from '../lib/plaza-items.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);
const who = (owner) => ({owner, name: owner, look: null, admin: false});
const P = (r, c) => r.players.get(c);
function sala(tpl) {
  const r = createRoom(); join(r, 'a', who('ana'), DIA); join(r, 'b', who('beto'), DIA);
  r.profiles.get('ana').xp = 1e7;
  const it = rollItem(tpl, {now: DIA, por: 'ana', serials: r.serials}); assert.ok(addItem(r, 'ana', it));
  handle(r, 'a', {t: 'equip', uid: it.uid, slot: 'arma'}, DIA + 10);
  assert.equal(P(r, 'a').weapon.k, tpl);
  Object.assign(P(r, 'a'), {x: 120, y: 224, prot: 0}); Object.assign(P(r, 'b'), {x: 330, y: 224, prot: 0});
  r.mundoT = 1e15; r.sombras.clear(); r.cosas.clear(); // sin sombras ni cosas que aparezcan solas
  return r;
}
// ataca n veces (con pausa) y deja correr el tiempo; devuelve todo lo que salió
function atacar(r, n, t0 = DIA + 1000) {
  const out = []; let t = t0;
  for (let i = 0; i < n; i++) { out.push(...handle(r, 'a', {t: 'hit', a: 0}, t)); t += 1500; for (let k = 0; k < 6; k++) out.push(...tick(r, t - 1500 + 100 * (k + 1))); }
  for (let k = 0; k < 20; k++) out.push(...tick(r, t + 100 * k));
  return out;
}
test('poderes en la plaza: el cetro de la media luna suelta el arcoíris al quinto ataque y le pega a quien está lejos', () => {
  const r = sala('hx374'), hp = P(r, 'b').hp;
  let out = atacar(r, 4);
  assert.ok(!out.some((o) => o.msg.t === 'poder' && o.msg.k === 'arcoiris'), 'aún no');
  Object.assign(P(r, 'b'), {hp: 5, x: P(r, 'a').x + 210, y: P(r, 'a').y, prot: 0, inv: 0});
  out = atacar(r, 1, DIA + 20000);
  const m = out.find((o) => o.msg.t === 'poder' && o.msg.k === 'arcoiris')?.msg;
  assert.ok(m, 'sale el arcoíris'); assert.equal(m.id, P(r, 'a').id);
  assert.ok(m.hits.some((h) => h.id === P(r, 'b').id), 'toca a beto a 210 px');
  assert.ok(m.hits.find((h) => h.id === P(r, 'b').id).hp < hp);
});
test('poderes en la plaza: un arma común no suelta nada', () => {
  const r = sala('espada_hierro');
  assert.ok(!atacar(r, 6).some((o) => o.msg.t === 'poder'));
});
const legCon = (poder, fam) => Object.values(TEMPLATES).find((t) => t.q === 5 && t.poder === poder && (!fam || t.fam === fam) && !['hx370', 'hx374', 'hx379'].includes(t.id)).id;
const sombra = (r, id, x, y, hp = 5) => { const o = {id, map: 'plaza', k: 'sombra', x, y, hp, max: hp, atk: 1e15}; r.sombras.set(id, o); return o; };
test('poderes en la plaza: la tormenta llama rayos sobre los cercanos aunque estén detrás', () => {
  const r = sala(legCon('rayos')); Object.assign(P(r, 'b'), {x: 900, y: 900});
  const s1 = sombra(r, 's1', 60, 224), s2 = sombra(r, 's2', 140, 300);
  const out = atacar(r, 1), m = out.find((o) => o.msg.t === 'poder')?.msg;
  assert.equal(m?.k, 'rayos'); assert.equal(m.to.length, 2);
  assert.ok(s1.hp < 5 && s2.hp < 5);
});
test('poderes en la plaza: con la cosecha de almas, la sombra que cae suelta un alma que pega a la siguiente', () => {
  const r = sala(legCon('almas', 'espada')); Object.assign(P(r, 'b'), {x: 900, y: 900});
  r.sombras.clear(); r.cosas.clear(); sombra(r, 's1', 134, 224, 1); const s2 = sombra(r, 's2', 160, 230, 90);
  const out = atacar(r, 1), m = out.find((o) => o.msg.t === 'poder' && o.msg.k === 'almas')?.msg;
  assert.ok(m, 'sale el alma'); assert.deepEqual(m.to, [[160, 230]]); assert.ok(s2.hp < 90);
});
