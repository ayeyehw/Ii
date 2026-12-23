// Picos y hachas de Bruni (como en Terraria): se forjan por nivel con lo que se pica; el pico abre la veta siguiente.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {rollItem, addItem, bagOf} from '../lib/plaza-items.mjs';
import {golpeHerr, siguienteHerr, herrDe, RECETAS_HERR, NIVELES_HERR, DANO_HERR, PODER_VETA} from '../lib/plaza-herramientas.mjs';
import {RECURSOS_TIERRAS} from '../lib/plaza-tierras.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0);
function entrar(now = T0) {
  const room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get('c1'); p.x = 172; p.y = 148; core.handle(room, 'c1', {t: 'warp'}, now);
  p.x = 320; p.y = 143; core.handle(room, 'c1', {t: 'warp'}, now);
  return {room, p, f: room.profiles.get('o1')};
}
test('herramientas: seis niveles por mineral, cada uno pega más y el pico abre la veta siguiente', () => {
  assert.deepEqual(NIVELES_HERR, ['piedra', 'cobre', 'hierro', 'plata', 'obsidiana', 'lunar']);
  for (let i = 1; i < DANO_HERR.length; i++) assert.ok(DANO_HERR[i] >= DANO_HERR[i - 1]);
  assert.deepEqual(herrDe({}), {pico: 0, hacha: 0}, 'todos parten con las de piedra');
  assert.equal(golpeHerr({}, 'recCobre').dano, 1); assert.equal(golpeHerr({}, 'recArbol').tipo, 'hacha');
  assert.equal(golpeHerr({picos: 1}, 'recPlata').dura, 2, 'la plata pide pico de hierro');
  assert.equal(golpeHerr({picos: 2}, 'recPlata').dano, 2);
  assert.equal(golpeHerr({picos: 3}, 'recObsidiana').dano, 3); assert.equal(golpeHerr({picos: 3}, 'recLunar').dura, 4);
  assert.equal(golpeHerr({picos: 5, hachas: 0}, 'recArbol').dano, 1, 'un buen pico no tala');
  assert.ok(Object.values(PODER_VETA).every((n) => RECETAS_HERR[n]));
});
test('Bruni forja el nivel siguiente con los materiales, y no se salta niveles', () => {
  const {room, p, f} = entrar(); let now = T0 + 1000;
  const dar = (tpl, n) => { const it = rollItem(tpl, {now}); it.n = n; assert.ok(addItem(room, 'o1', it)); };
  let out = core.handle(room, 'c1', {t: 'herr', tipo: 'pico'}, now); now += 1000;
  assert.ok(out.some((o) => o.msg.t === 'aviso')); assert.equal(f.picos | 0, 0);
  dar('cobre', 8); dar('madera', 3);
  out = core.handle(room, 'c1', {t: 'herr', tipo: 'pico'}, now); now += 1000;
  assert.equal(f.picos, 1); assert.ok(out.some((o) => o.msg.t === 'herrNueva' && o.msg.nivel === 1));
  assert.ok(out.some((o) => o.msg.t === 'me' && o.msg.herr.pico === 1));
  assert.equal(siguienteHerr(f, 'pico', () => 0).nivel, 2, 'el siguiente es el de hierro');
  dar('plata', 20); out = core.handle(room, 'c1', {t: 'herr', tipo: 'pico'}, now);
  assert.equal(f.picos, 1, 'sin hierro no hay pico de hierro, aunque sobre plata');
});
test('con pico de cobre la plata no cede; con el de hierro sí, y los demás ven la herramienta', () => {
  const {room, p, f} = entrar(); let now = T0 + 200; core.tick(room, now);
  const n = RECURSOS_TIERRAS.find((r) => r.k === 'recPlata'), c = room.cosas.get(n.id);
  p.x = n.x + 10; p.y = n.y; room.sombras.clear(); f.picos = 1; c.f0 = 0;
  const pega = () => { const out = core.handle(room, 'c1', {t: 'hit', a: Math.PI, h: 'pico'}, now); now += 700; return out.find((o) => o.msg.t === 'hit').msg; };
  let m = pega(); let h = m.hits.find((x) => x.id === n.id);
  assert.equal(h.dura, 2); assert.equal(c.hp, c.max); assert.deepEqual(m.hr, ['pico', 1]);
  f.picos = 2; const antes = c.hp; m = pega(); h = m.hits.find((x) => x.id === n.id);
  assert.ok(!h.dura); assert.ok(antes - c.hp === 2 || antes - c.hp === 4, 'pega 2 (o 4 si fue justo): ' + (antes - c.hp)); assert.deepEqual(m.hr, ['pico', 2]);
});

test('un arma no pica: hay que tener la herramienta que corresponde en la mano', () => {
  const {room, p, f} = entrar(); let now = T0 + 200; core.tick(room, now); f.picos = 5; f.hachas = 5;
  const con = (k, h) => { const n = RECURSOS_TIERRAS.find((r) => r.k === k), c = room.cosas.get(n.id), hp = c.hp; p.x = n.x + 10; p.y = n.y; room.sombras.clear(); now += 700;
    const m = core.handle(room, 'c1', {t: 'hit', a: Math.PI, ...(h ? {h} : {})}, now).find((o) => o.msg.t === 'hit').msg; return [hp - (room.cosas.get(n.id)?.hp ?? 0), m.hits.find((x) => x.id === n.id), m]; };
  let [d, h] = con('recCobre'); assert.equal(d, 0, 'con el arma no baja'); assert.equal(h.mal, 'pico');
  [d, h] = con('recCobre', 'hacha'); assert.equal(d, 0); assert.equal(h.mal, 'pico');
  [d, h] = con('recArbol', 'pico'); assert.equal(d, 0); assert.equal(h.mal, 'hacha');
  let m; [d, h, m] = con('recArbol', 'hacha'); assert.ok(d >= 4); assert.deepEqual(m.hr, ['hacha', 5]);
  [d] = con('recCobre', 'pico'); assert.ok(d >= 4);
});
test('los golpes con la herramienta tienen su ritmo', () => {
  const {room} = entrar(); const now = T0 + 5000, g = (t) => core.handle(room, 'c1', {t: 'hit', a: 0, h: 'pico'}, t).some((o) => o.msg.t === 'hit');
  assert.ok(g(now)); assert.ok(!g(now + 200)); assert.ok(g(now + 460));
});
test('una forja Rara del pico guarda 3 del mineral principal', () => {
  const {room, f} = entrar(); const now = T0 + 1000, dar = (tpl, n) => { const it = rollItem(tpl, {now}); it.n = n; assert.ok(addItem(room, 'o1', it)); };
  dar('cobre', 8); dar('madera', 3); core.handle(room, 'c1', {t: 'herr', tipo: 'pico', cal: 2}, now);
  const hay = (k) => [...bagOf(room, 'o1').values()].filter((o) => o.tpl === k).reduce((a, b) => a + b.n, 0);
  assert.equal(f.picos, 1); assert.equal(hay('cobre'), 3); assert.equal(hay('madera'), 0);
});

// ---------- armas propias (art/armas/propias.py) ----------
import {ARMAS_PROPIAS} from '../lib/plaza-armas-propias.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {RECETAS} from '../lib/plaza-forja.mjs';
import {readFileSync} from 'node:fs';
test('armas propias: 30, seis familias por cinco minerales, con ícono, receta en el taller y calidad según el mineral', () => {
  assert.equal(ARMAS_PROPIAS.length, 30);
  const iconos = JSON.parse(readFileSync(new URL('../public/jornada/plaza/objetos.json', import.meta.url)));
  for (const w of ARMAS_PROPIAS) {
    const t = TEMPLATES[w.id]; assert.ok(t && t.slot === 'arma' && t.fam === w.fam && t.q === w.q, w.id);
    assert.ok(iconos[t.icon], 'ícono ' + t.icon); assert.ok(RECETAS.some((r) => r.tpl === w.id), 'receta ' + w.id);
  }
  assert.ok(ARMAS_PROPIAS.filter((w) => w.id.endsWith('_lunar')).every((w) => w.q === 5));
});
test('Bruni fabrica una espada de cobre con cobre y madera', () => {
  const {room} = entrar(); const now = T0 + 5000;
  const dar = (tpl, n) => { const it = rollItem(tpl, {now}); it.n = n; assert.ok(addItem(room, 'o1', it)); };
  dar('cobre', 6); dar('madera', 3);
  const out = core.handle(room, 'c1', {t: 'fabricar', tpl: 'bruni_espada_cobre'}, now);
  assert.ok(out.some((o) => o.msg?.t === 'fabricado' && o.msg.it.tpl === 'bruni_espada_cobre'));
});

test('vetas de las armas de Remache: calamina en las Ruinas, sanguina con luna roja, vidrio junto a la Grieta', async () => {
  const T = await import('../lib/plaza-tierras.mjs');
  const de = (k) => T.RECURSOS_TIERRAS.filter((r) => r.k === k);
  assert.ok(de('recCalamina').length >= 8 && de('recCalamina').every((r) => T.zonaDe(r.x, r.y).k === 'ruinas'));
  assert.ok(de('recSanguina').length >= 6 && de('recSanguina').every((r) => T.zonaDe(r.x, r.y).k === 'cementerio'));
  const G = T.DUNGEONS.find((d) => d.grieta);
  assert.ok(de('recVidrio').length >= 4 && de('recVidrio').every((r) => Math.hypot(r.x - G.x, r.y - G.y) < 240));
  const luna = T.LUNA_CADA - 1000, sinLuna = 1000, [s] = de('recSanguina');
  assert.equal(T.misticaVisible('recSanguina', s.x, s.y, luna), true);
  assert.equal(T.misticaVisible('recSanguina', s.x, s.y, sinLuna), false);
  assert.ok(T.esVetaPD('recVidrio') && T.RECURSOS.recVidrio.suelta === 'vidrio_grieta');
  // lo de antes no se movió: los primeros recursos siguen en su lugar
  assert.equal(T.RECURSOS_TIERRAS.filter((r) => !['recCalamina', 'recSanguina', 'recVidrio'].includes(r.k)).length, 178);
});
test('el pico y el hacha se guardan: al volver a cargar el perfil siguen en su nivel', () => {
  const g = core.cleanProfile(JSON.parse(JSON.stringify({migrated: true, picos: 2, hachas: 1})));
  assert.deepEqual(herrDe(g), {pico: 2, hacha: 1});
  assert.deepEqual(herrDe(core.cleanProfile({migrated: true, picos: 99, hachas: 'x'})), {pico: 5, hacha: 0}, 'lo raro se limpia');
});
test('si la pantalla ofrecía otro nivel, Bruni no gasta nada ni forja el equivocado', () => {
  const {room, f} = entrar(), it = rollItem('cobre', {now: T0}); it.n = 20; addItem(room, 'o1', it); const m = rollItem('madera', {now: T0}); m.n = 9; addItem(room, 'o1', m);
  const o = core.handle(room, 'c1', {t: 'herr', tipo: 'pico', nivel: 2}, T0 + 1000);
  assert.equal(herrDe(f).pico, 0); assert.equal([...bagOf(room, 'o1').values()].find((x) => x.tpl === 'cobre').n, 20);
  assert.ok(o.some((x) => x.msg.t === 'me') && o.some((x) => x.msg.t === 'aviso'));
  core.handle(room, 'c1', {t: 'herr', tipo: 'pico', nivel: 1}, T0 + 2000); assert.equal(herrDe(f).pico, 1);
});
