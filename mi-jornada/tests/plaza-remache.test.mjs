// El taller de Remache (oeste de Las Afueras): su lugar, el trato de las tres hojas y las armas de cristal.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {rollItem, addItem} from '../lib/plaza-items.mjs';
import {MAPS, SPRITES, walkable, alcanzable} from '../lib/plaza-maps.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {FAM, nuevaBala} from '../lib/plaza-armas.mjs';
import {especialArma, ESPECIALES, HIELO} from '../lib/plaza-especial.mjs';
import {TALLER_OBJETOS, HOJAS, REMACHE, ENTREGA, PREMIO, RECETAS_REMACHE, falta, tratoOk, DICE} from '../lib/plaza-remache.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0);
function entrar(now = T0) {
  const room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get('c1'); p.x = 172; p.y = 148; core.handle(room, 'c1', {t: 'warp'}, now);
  p.x = 320; p.y = 143; core.handle(room, 'c1', {t: 'warp'}, now);
  assert.equal(p.map, 'tierras');
  return {room, p, f: room.profiles.get('o1')};
}
const msgRm = (out) => out.find((o) => o.msg?.t === 'remache')?.msg;

test('el taller está en el oeste de Las Afueras: choca, se llega a pie y la banca de antes ya no está', () => {
  const objs = MAPS.tierras.objects;
  for (const [k, x, y] of TALLER_OBJETOS) { assert.ok(SPRITES[k], k); assert.ok(objs.some((o) => o[0] === k && o[1] === x && o[2] === y), k); }
  assert.ok(!objs.some(([k, x, y]) => k === 'banca' && x === 1490 && y === 2230));
  assert.ok(!walkable('tierras', REMACHE.x, REMACHE.y - 2), 'Remache ocupa su lugar');
  assert.ok(alcanzable('tierras', REMACHE.x, REMACHE.y + 12), 'se llega a hablarle');
  for (const h of HOJAS) assert.ok(alcanzable('tierras', h.x, h.y), h.donde);
  for (const [x, y] of MAPS.tierras.itemSpots) assert.ok(walkable('tierras', x, y), 'los ítems no caen dentro del taller');
});

test('el trato: aceptar, juntar las tres hojas y el material, y Remache imprime el Prototipo R-1 de regalo', () => {
  const {room, p, f} = entrar(); let now = T0 + 1000;
  const paso = (m) => { const out = core.handle(room, 'c1', {t: 'remache', ...m}, now); now += 400; return out; };
  const dar = (tpl, n) => { if (tpl === 'cristal') { f.cristales = (f.cristales || 0) + n; return; } const it = rollItem(tpl, {now}); if (TEMPLATES[tpl].stack > 1) it.n = n; assert.ok(addItem(room, 'o1', it)); };
  // lejos de él no se acepta
  assert.equal(msgRm(paso({a: 'aceptar'})).e, 'nada');
  p.x = REMACHE.x; p.y = REMACHE.y + 14;
  assert.equal(msgRm(paso({a: 'hablar'})).e, 'nada');
  assert.equal(msgRm(paso({a: 'aceptar'})).e, 'trato');
  // una hoja solo se recoge parado encima
  assert.deepEqual(msgRm(paso({a: 'hoja', id: 'h1'})).h, []);
  for (const h of HOJAS) { p.x = h.x; p.y = h.y; assert.equal(msgRm(paso({a: 'hoja', id: h.id})).a, 'hoja'); }
  assert.equal(f.remache.h.length, 3);
  p.x = REMACHE.x; p.y = REMACHE.y + 14;
  let m = msgRm(paso({a: 'entregar'})); assert.equal(m.a, 'falta'); assert.match(m.f, /calamina/);
  for (const [k, n] of Object.entries(ENTREGA)) dar(k, n);
  m = msgRm(paso({a: 'entregar'})); assert.equal(m.a, 'entregado'); assert.equal(m.it.tpl, PREMIO); assert.equal(f.remache.e, 'listo');
  assert.deepEqual(Object.values(m.tiene).filter(Boolean), [], 'se gastó todo el material');
  // después imprime de su lista con material y monedas
  const r = RECETAS_REMACHE[0]; f.coins = 0;
  m = msgRm(paso({a: 'imprimir', tpl: r.tpl})); assert.equal(m.a, 'falta');
  for (const [k, n] of Object.entries(r.pide)) dar(k, n); f.coins = r.monedas + 5;
  m = msgRm(paso({a: 'imprimir', tpl: r.tpl})); assert.equal(m.a, 'impreso'); assert.equal(m.it.tpl, r.tpl); assert.equal(f.coins, 5);
  // queda guardado en el perfil
  assert.deepEqual(tratoOk(JSON.parse(JSON.stringify(f.remache))), {e: 'listo', h: ['h1', 'h2', 'h3']});
});

test('falta() lo dice en palabras y los textos de Remache no repiten frases', () => {
  assert.equal(falta({calamina: 4, cobre: 3, cristal: 1}, {calamina: 2, cristal: 1}), '2 calamina y 3 cobre');
  assert.equal(falta({calamina: 1}, {calamina: 5}), '');
  const todas = [...DICE.conocer, ...DICE.buscando, ...DICE.entrega, ...DICE.despues];
  assert.equal(new Set(todas).size, todas.length);
});

test('armas de cristal: llevan cargador, no patean, la escopeta suelta perdigones y el fusil atraviesa', () => {
  for (const fam of ['pistola', 'escopeta', 'fusil']) { assert.equal(FAM[fam].tipo, 'disparo'); assert.ok(FAM[fam].energia > 0, fam); assert.ok(ESPECIALES[fam], fam); }
  for (const tpl of [PREMIO, ...RECETAS_REMACHE.map((r) => r.tpl)]) { const t = TEMPLATES[tpl]; assert.ok(t && FAM[t.fam] && t.propia && Number.isInteger(t.tiro), tpl); }
  assert.ok(nuevaBala({id: 1, por: 'a', map: 'tierras', x: 0, y: 0, ang: 0, fam: 'fusil', now: 0}).atraviesa);
  assert.ok(!nuevaBala({id: 1, por: 'a', map: 'tierras', x: 0, y: 0, ang: 0, fam: 'pistola', now: 0}).atraviesa);
  const {room, p, f} = entrar(); p.x = REMACHE.x + 80; p.y = REMACHE.y + 40;
  const it = rollItem('rm_escopeta', {now: T0}); assert.ok(addItem(room, 'o1', it)); f.xp = 1e6; core.handle(room, 'c1', {t: 'equip', uid: it.uid, slot: 'arma'}, T0 + 10);
  assert.equal(p.weapon?.fam, 'escopeta');
  const out = core.handle(room, 'c1', {t: 'hit', a: 0}, T0 + 2000);
  assert.equal(out.filter((o) => o.msg?.t === 'bala').length, FAM.escopeta.perdigones);
  let t = T0 + 2000, tiros = 1; while (tiros < 9 && core.handle(room, 'c1', {t: 'hit', a: 0}, t += 910).some((o) => o.msg?.t === 'bala')) tiros++;
  assert.equal(tiros, 4, 'cuatro tiros y hay que recargar, como en el calabozo');
});

test('las lunares de mano sueltan el Tajo del Glaciar y deja picos de hielo', () => {
  assert.equal(especialArma({k: 'bruni_espada_lunar', fam: 'espada'}), 'glaciar');
  assert.equal(especialArma({k: 'bruni_espada_plata', fam: 'espada'}), 'espada');
  assert.equal(especialArma({k: 'bruni_arco_lunar', fam: 'arco'}), 'arco', 'el arco lunar sigue con su lluvia de flechas');
  assert.equal(HIELO.size, 3);
  const {room, p, f} = entrar(); p.x = REMACHE.x + 80; p.y = REMACHE.y + 40; f.xp = 1e6;
  const it = rollItem('bruni_espada_lunar', {now: T0}); assert.ok(addItem(room, 'o1', it)); core.handle(room, 'c1', {t: 'equip', uid: it.uid, slot: 'arma'}, T0 + 10);
  p.esp = 99;
  const m = core.handle(room, 'c1', {t: 'especial', a: 0}, T0 + 3000).find((o) => o.msg?.t === 'especial')?.msg;
  assert.equal(m?.ulti, 'glaciar'); assert.equal(m.picos.length, 3); assert.ok(m.picos[2][0] > p.x + 100);
});
