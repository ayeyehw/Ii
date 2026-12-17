import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {MINERALES, PIEZAS_ARM, armDe, costoTemple, templar} from '../lib/plaza-armaduras.mjs';
import {RECETAS as RECETAS_FORJA} from '../lib/plaza-forja.mjs';

test('cinco minerales con cuatro piezas cada uno, todas en el catálogo y en el taller', () => {
  assert.deepEqual(Object.keys(MINERALES), ['cobre', 'mineral', 'plata', 'obsidiana', 'piedra_lunar']);
  assert.equal(TEMPLATES.mineral.name, 'Hierro');
  for (const m of Object.keys(MINERALES)) {
    assert.ok(TEMPLATES[m], m);
    for (const r of PIEZAS_ARM) {
      const t = TEMPLATES[`arm_${m}_${r}`];
      assert.ok(t && t.cat === 'equipo' && t.arm === m, `arm_${m}_${r}`);
      assert.ok(RECETAS_FORJA.some((x) => x.tpl === t.id && x[m] > 0), `receta de ${t.id}`);
    }
  }
});

test('el temple sube la pieza de tosca a maestra y multiplica sus estadísticas', () => {
  const it = {tpl: 'arm_mineral_pecho', st: {def: 3, agu: 4}};
  assert.deepEqual(costoTemple(it), {mineral: 8, monedas: 60});
  templar(it); assert.equal(it.nv, 1); assert.deepEqual(it.st, {def: 5, agu: 6});
  assert.deepEqual(costoTemple(it), {mineral: 12, piedra_lunar: 2, monedas: 150});
  templar(it); assert.equal(it.nv, 2);
  assert.equal(costoTemple(it), null, 'maestra es el tope');
});

test('armDe cuenta piezas por mineral y dice qué se ve en el pecho y los pies', () => {
  const eq = (tpl, lugar, nv = 0) => ({tpl, lugar, nv});
  const bag = [eq('arm_cobre_pecho', 'equipo:pecho', 2), eq('arm_cobre_pies', 'equipo:pies'), eq('arm_cobre_cabeza', 'equipo:cabeza'), eq('arm_cobre_manos', 'equipo:manos'), eq('arm_plata_manos', 'mochila')];
  const a = armDe(bag);
  assert.equal(a.efecto, 'cobre');
  assert.deepEqual(a.ver, {pecho: 'cobre', pies: 'cobre', nv: 2});
  assert.equal(armDe(bag.slice(0, 3)).efecto, null, 'con tres piezas no hay efecto');
});

test('en la plaza: templar cobra mineral y monedas; el juego de 4 se ve y el hierro para el primer golpe', async () => {
  const core = await import('../lib/plaza-core.mjs');
  const {rollItem, addItem, bagOf} = await import('../lib/plaza-items.mjs');
  const now = Date.UTC(2026, 11, 15, 15, 0, 0), room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get('c1');
  const dar = (tpl, n = 1) => { const it = rollItem(tpl, {now}); if (n > 1) it.n = n; assert.ok(addItem(room, 'o1', it)); return it; };
  const piezas = PIEZAS_ARM.map((r) => dar(`arm_mineral_${r}`));
  dar('mineral', 8); room.profiles.get('o1').coins = 100;
  const antes = piezas[1].st.def;
  let out = core.handle(room, 'c1', {t: 'templar', uid: piezas[1].uid}, now + 1000);
  assert.ok(out.some((o) => o.msg?.t === 'templado'));
  assert.equal(piezas[1].nv, 1); assert.equal(piezas[1].st.def, Math.ceil(antes * 1.4));
  assert.equal(room.profiles.get('o1').coins, 40);
  assert.ok(![...bagOf(room, 'o1').values()].some((it) => it.tpl === 'mineral'), 'se gastan los 8 de hierro');
  out = core.handle(room, 'c1', {t: 'templar', uid: piezas[1].uid}, now + 2000);
  assert.equal(piezas[1].nv, 1, 'sin material no sube');
  room.profiles.get('o1').xp = 1e6;
  for (const [i, it] of piezas.entries()) { out = core.handle(room, 'c1', {t: 'equip', uid: it.uid, slot: PIEZAS_ARM[i]}, now + 3000 + i * 500); assert.ok(it.lugar.startsWith('equipo:'), JSON.stringify(out.map((o) => o.msg?.t))); }
  assert.equal(p.armEf, 'mineral');
  assert.deepEqual(p.arm, {pecho: 'mineral', pies: 'mineral', nv: 1});
  assert.ok(out.some((o) => o.msg?.t === 'gear' && o.msg.arm?.pecho === 'mineral'));
});
