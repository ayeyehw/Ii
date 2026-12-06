import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRoom} from '../lib/plaza-core.mjs';
import {TEMPLATES, SETS, SUFFIXES, LEGACY, LEGACY_FALLBACK, SPAWN_POOL, PRIZE_POOL} from '../lib/plaza-catalog.mjs';
import {BAG_SIZE, canAdd, rollItem, bagOf, addItem, takeOne, equip, unequip, statsOf, combatOf, migrateLegacy, pubItem} from '../lib/plaza-items.mjs';

const CATS = ['equipo', 'herramienta', 'consumible', 'material', 'semilla', 'hogar', 'apariencia', 'mascota', 'receta', 'gema', 'llave', 'coleccionable', 'basura'];
const SLOTS = ['cabeza', 'collar', 'hombros', 'capa', 'pecho', 'manos', 'piernas', 'pies', 'anillo', 'arma', 'secundaria', 'abalorio'];
const seeded = (s = 1) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const opts = (extra = {}) => ({now: 1000, por: 'Ana', rng: seeded(7), serials: new Map(), ...extra});
const gear = Object.values(TEMPLATES).filter((t) => t.cat === 'equipo' && !t.unico && t.st && Object.keys(t.st).length);
const fresh = () => { const r = createRoom(); r.serials = new Map(); return r; };
const put = (r, owner, tpl, o = {}) => { const it = rollItem(tpl, opts({serials: r.serials, ...o})); assert.ok(addItem(r, owner, it)); return it; };

test('catálogo: cada plantilla tiene categoría válida, equipo con slot, icono existente', () => {
  const objs = JSON.parse(readFileSync(new URL('../public/jornada/plaza/objetos.json', import.meta.url)));
  const atlas = JSON.parse(readFileSync(new URL('../public/jornada/plaza/atlas.json', import.meta.url)));
  const frames = atlas.frames || atlas;
  assert.ok(Object.keys(TEMPLATES).length >= 36);
  for (const [id, t] of Object.entries(TEMPLATES)) {
    assert.equal(t.id, id);
    assert.ok(CATS.includes(t.cat), id + ' categoría');
    assert.ok(t.q >= 0 && t.q <= 5, id + ' calidad');
    assert.ok(['libre', 'al_recoger', 'al_equipar'].includes(t.liga), id + ' liga');
    if (t.cat === 'equipo') { assert.ok(SLOTS.includes(t.slot), id + ' slot'); assert.equal(t.stack, 1); }
    // Los muebles, paredes y suelos traen su ícono del arte de la casa (lo revisa casa-arte.test.mjs).
    if (t.cat !== 'hogar') assert.ok((t.icon && objs[t.icon]) || (t.atlas && frames[t.atlas]), id + ' icono');
    if (t.set) assert.ok(SETS[t.set], id + ' conjunto');
  }
  for (const s of SLOTS) assert.ok(gear.some((t) => t.slot === s) || Object.values(TEMPLATES).some((t) => t.slot === s), 'casilla ' + s);
  for (const id of [...SPAWN_POOL, ...PRIZE_POOL]) assert.ok(TEMPLATES[id], id);
  for (const id of SPAWN_POOL) assert.ok(TEMPLATES[id].q <= 1, id + ' suelto debe ser común');
  for (const id of PRIZE_POOL) assert.ok(TEMPLATES[id].q >= 2, id + ' premio debe ser bueno');
  for (const v of Object.values(LEGACY)) assert.ok(TEMPLATES[v], v);
  assert.equal(SUFFIXES.length, 6);
  assert.ok(TEMPLATES.ojo_mago?.unico && TEMPLATES.espada_piedra?.unico);
  assert.equal(Object.keys(SETS).length, 3);
});

test('rollItem: estadísticas dentro del rango, serie por plantilla', () => {
  const t = gear[0], serials = new Map();
  const a = rollItem(t.id, opts({serials})), b = rollItem(t.id, opts({serials, rng: seeded(99)}));
  assert.equal(a.serie, 1); assert.equal(b.serie, 2);
  assert.equal(a.por, 'Ana'); assert.equal(a.lugar, 'mochila'); assert.match(a.uid, /^[0-9a-f]{12}$/);
  for (const it of [a, b]) for (const [k, [mn, mx]] of Object.entries(t.st)) {
    const v = it.st[k] - (it.suf && SUFFIXES.find((s) => s.name === it.suf).st.includes(k) ? 1 + it.q : 0);
    assert.ok(v >= 1 && v <= Math.max(1, Math.round(mx * (0.8 + 0.1 * it.q))), `${k}=${v}`);
  }
  const pot = rollItem('bomba', opts()); assert.equal(pot.serie, undefined);
});

test('rollItem: único solo una vez', () => {
  const serials = new Map();
  assert.ok(rollItem('ojo_mago', opts({serials})));
  assert.equal(rollItem('ojo_mago', opts({serials})), null);
});

test('addItem: apila hasta 99 y respeta BAG_SIZE=30', () => {
  assert.equal(BAG_SIZE, 30);
  const r = fresh();
  for (let i = 0; i < 120; i++) assert.ok(addItem(r, 'ana', rollItem('bomba', opts({serials: r.serials}))));
  const pilas = [...bagOf(r, 'ana').values()];
  assert.deepEqual(pilas.map((x) => x.n).sort((a, b) => b - a), [99, 21]);
  const r2 = fresh();
  for (let i = 0; i < 30; i++) put(r2, 'ana', gear[i % gear.length].id);
  assert.equal(addItem(r2, 'ana', rollItem(gear[0].id, opts({serials: r2.serials}))), false);
  assert.equal(bagOf(r2, 'ana').size, 30);
  assert.ok(r2.dirty.size >= 30);
  const one = takeOne(r, 'ana', pilas[1].uid); assert.equal(one.n, 1); assert.equal(pilas[1].n, 20);
});

test('equip: anillo en anillo1/anillo2, rechaza casilla equivocada y consumibles', () => {
  const r = fresh(), ring = Object.values(TEMPLATES).find((t) => t.slot === 'anillo' && !t.unico);
  const a = put(r, 'ana', ring.id), b = put(r, 'ana', ring.id), bomb = put(r, 'ana', 'bomba');
  assert.equal(equip(r, 'ana', a.uid, 'cabeza'), false);
  assert.equal(equip(r, 'ana', bomb.uid, 'arma'), false);
  assert.equal(equip(r, 'beto', a.uid, 'anillo1'), false);
  assert.ok(equip(r, 'ana', a.uid, 'anillo1')); assert.ok(equip(r, 'ana', b.uid, 'anillo2'));
  assert.equal(a.lugar, 'equipo:anillo1'); assert.equal(b.lugar, 'equipo:anillo2');
  const c = put(r, 'ana', ring.id); assert.ok(equip(r, 'ana', c.uid, 'anillo1'));
  assert.equal(a.lugar, 'mochila');
  assert.ok(unequip(r, 'ana', c.uid)); assert.equal(c.lugar, 'mochila');
});

test('equip al_equipar liga al dueño', () => {
  const r = fresh(), t = gear.find((x) => x.liga === 'al_equipar');
  assert.ok(t, 'hace falta al menos una plantilla al_equipar');
  const it = put(r, 'ana', t.id); assert.equal(it.liga_a, null);
  assert.ok(equip(r, 'ana', it.uid, t.slot)); assert.equal(it.liga_a, 'ana');
});

test('statsOf suma equipo y bonificación de conjunto (2)', () => {
  const r = fresh(), [setId, set] = Object.entries(SETS)[0];
  const piezas = Object.values(TEMPLATES).filter((t) => t.set === setId);
  const slots = [...new Set(piezas.map((t) => t.slot))];
  assert.ok(slots.length >= 2);
  const items = slots.slice(0, 2).map((s) => put(r, 'ana', piezas.find((t) => t.slot === s).id));
  assert.deepEqual(statsOf(r, 'ana'), {fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0, def: 0, dcr: 0});
  equip(r, 'ana', items[0].uid, items[0].slot ?? TEMPLATES[items[0].tpl].slot);
  equip(r, 'ana', items[1].uid, TEMPLATES[items[1].tpl].slot);
  const s = statsOf(r, 'ana'), want = {fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0, def: 0, dcr: 0};
  for (const it of items) for (const [k, v] of Object.entries(it.st)) want[k] += v;
  for (const [k, v] of Object.entries(set.bonus[2])) want[k] += v;
  assert.deepEqual(s, want);
});

test('combatOf', () => {
  assert.deepEqual(combatOf({agu: 12, fue: 12, cri: 30, agi: 40, int: 0, vel: 0}), {maxHp: 7, dmgBonus: 1, crit: 0.25, speed: 1.15, energia: 100});
  assert.deepEqual(combatOf({agu: 0, fue: 0, cri: 0, agi: 0, int: 0, vel: 0}), {maxHp: 5, dmgBonus: 0, crit: 0, speed: 1, energia: 100});
  assert.equal(combatOf({agu: 99, fue: 99, cri: 0, agi: 0, int: 0, vel: 0}).maxHp, 8);
});

test('migrateLegacy', () => {
  const r = fresh();
  migrateLegacy(r, 'ana', ['bomba', 'bomba', 'rosa', 'espada'], {now: 5, por: 'Ana'});
  const items = [...bagOf(r, 'ana').values()], by = (tpl) => items.filter((i) => i.tpl === tpl);
  assert.equal(by('bomba').length, 1); assert.equal(by('bomba')[0].n, 2);
  assert.equal(by('rosa')[0].n, 1);
  assert.equal(by('espada_piedra')[0].serie, 1);
  migrateLegacy(r, 'beto', ['espada'], {now: 6, por: 'Beto'});
  assert.ok(![...bagOf(r, 'beto').values()].some((i) => i.tpl === 'espada_piedra'), 'la espada ya existe: no se duplica');
  assert.ok(pubItem(by('rosa')[0]).uid);
});

test('canAdd: dice si cabe sin tirar nada', () => {
  const r = fresh();
  assert.equal(canAdd(r, 'ana', 'bomba', 5), true);
  for (let i = 0; i < 30; i++) put(r, 'ana', gear[i % gear.length].id);
  assert.equal(canAdd(r, 'ana', gear[0].id), false);
  assert.equal(canAdd(r, 'ana', 'bomba'), false);
  assert.equal(canAdd(r, 'ana', 'no_existe'), false);
  const r2 = fresh(); for (let i = 0; i < 29; i++) put(r2, 'ana', gear[0].id); put(r2, 'ana', 'bomba');
  assert.equal(canAdd(r2, 'ana', 'bomba', 98), true); assert.equal(canAdd(r2, 'ana', 'bomba', 99), false);
});

test('migrateLegacy: una espada vieja repetida se compensa, no se pierde', () => {
  const r = fresh();
  migrateLegacy(r, 'ana', ['espada'], {now: 1, por: 'Ana'});
  migrateLegacy(r, 'beto', ['espada'], {now: 2, por: 'Beto'});
  const b = [...bagOf(r, 'beto').values()];
  assert.equal(b.length, 1); assert.equal(b[0].tpl, LEGACY_FALLBACK.espada_piedra); assert.ok(TEMPLATES[b[0].tpl].q >= 4);
});

// ── Armas: familias y segunda arma ──
import {FAM, famDe} from '../lib/plaza-armas.mjs';
import {cambiarArmas} from '../lib/plaza-items.mjs';
const lugarDe = (r, owner, uid) => bagOf(r, owner).get(uid)?.lugar;

test('toda arma tiene familia conocida', () => {
  for (const t of Object.values(TEMPLATES)) if (t.slot === 'arma') assert.ok(FAM[t.fam], t.id);
  assert.equal(famDe('espada_piedra'), 'espada'); assert.equal(famDe('bomba'), 'puño'); assert.equal(famDe('no_existe'), 'puño');
});
test('hay al menos 2 armas por familia (sin contar puño)', () => {
  for (const f of ['espada', 'lanza', 'hacha', 'arco', 'tirador', 'baston'])
    assert.ok(Object.values(TEMPLATES).filter((t) => t.fam === f).length >= 2, f);
});
test('un arma se puede poner en arma2 y cambiarArmas las intercambia', () => {
  const r = fresh(), a = put(r, 'ana', 'espada_hierro'), b = put(r, 'ana', 'honda');
  assert.ok(equip(r, 'ana', a.uid, 'arma')); assert.ok(equip(r, 'ana', b.uid, 'arma2'));
  assert.ok(cambiarArmas(r, 'ana'));
  assert.equal(lugarDe(r, 'ana', b.uid), 'equipo:arma'); assert.equal(lugarDe(r, 'ana', a.uid), 'equipo:arma2');
});
test('cambiarArmas con arma2 vacía mueve el arma; sin armas devuelve false; nada se duplica', () => {
  const r = fresh(); assert.equal(cambiarArmas(r, 'ana'), false);
  const a = put(r, 'ana', 'lanza_cana'); assert.ok(equip(r, 'ana', a.uid, 'arma'));
  const n = bagOf(r, 'ana').size;
  assert.ok(cambiarArmas(r, 'ana')); assert.equal(lugarDe(r, 'ana', a.uid), 'equipo:arma2');
  assert.ok(cambiarArmas(r, 'ana')); assert.equal(lugarDe(r, 'ana', a.uid), 'equipo:arma');
  assert.equal(bagOf(r, 'ana').size, n);
});
test('un escudo no entra en arma2', () => {
  const r = fresh(), e = put(r, 'ana', 'escudo_tabla'); assert.equal(equip(r, 'ana', e.uid, 'arma2'), false);
});
test('combatOf trae energía y el Intelecto la sube con tope', () => {
  assert.equal(combatOf({fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0, def: 0, dcr: 0}).energia, 100);
  assert.equal(combatOf({fue: 0, agi: 0, int: 99, agu: 0, cri: 0, vel: 0}).energia, 150);
});
