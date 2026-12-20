// Picos y hachas de Bruni (como en Terraria): se forjan por nivel con lo que se pica; el pico abre la veta siguiente.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {rollItem, addItem} from '../lib/plaza-items.mjs';
import {golpeHerr, siguienteHerr, herrDe, RECETAS_HERR, NIVELES_HERR, DANO_HERR, PODER_VETA} from '../lib/plaza-herramientas.mjs';
import {RECURSOS_TIERRAS} from '../lib/plaza-tierras.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0);
function entrar(now = T0) {
  const room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get('c1'); p.x = 150; p.y = 6; core.handle(room, 'c1', {t: 'warp'}, now);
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
  const pega = () => { const out = core.handle(room, 'c1', {t: 'hit', a: Math.PI}, now); now += 700; return out.find((o) => o.msg.t === 'hit').msg; };
  let m = pega(); let h = m.hits.find((x) => x.id === n.id);
  assert.equal(h.dura, 2); assert.equal(c.hp, c.max); assert.deepEqual(m.hr, ['pico', 1]);
  f.picos = 2; const antes = c.hp; m = pega(); h = m.hits.find((x) => x.id === n.id);
  assert.ok(!h.dura); assert.ok(antes - c.hp === 2 || antes - c.hp === 4, 'pega 2 (o 4 si fue justo): ' + (antes - c.hp)); assert.deepEqual(m.hr, ['pico', 2]);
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
