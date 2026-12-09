// Desmontar objetos de la mochila: dan su precio de venta en monedas, con tope diario.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, DESMONTAR_DIA} from '../lib/plaza-core.mjs';
import {rollItem, addItem, bagOf, equip} from '../lib/plaza-items.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);
const who = (owner) => ({owner, name: owner, look: null, admin: false});
const msgs = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg);
const put = (r, owner, tpl, n = 1) => { const it = rollItem(tpl, {now: DIA, por: owner, serials: r.serials, rng: Math.random}); if (n > 1) it.n = n; assert.ok(addItem(r, owner, it)); return it; };
const sala = () => { const r = createRoom(); join(r, 'c', who('ana'), DIA); return {r, f: r.profiles.get('ana')}; };

test('desmontar: da el precio de venta y el objeto desaparece', () => {
  const {r, f} = sala(), it = put(r, 'ana', 'espada_hierro'), c0 = f.coins;
  const out = handle(r, 'c', {t: 'desmontar', uid: it.uid}, DIA + 1000);
  assert.equal(msgs(out, 'desmontado')[0].monedas, TEMPLATES.espada_hierro.precio);
  assert.equal(f.coins, c0 + TEMPLATES.espada_hierro.precio);
  assert.ok(!bagOf(r, 'ana').has(it.uid));
});
test('desmontar: de a uno o todo el montón', () => {
  const {r, f} = sala(), it = put(r, 'ana', 'mineral', 5), c0 = f.coins, p = TEMPLATES.mineral.precio;
  handle(r, 'c', {t: 'desmontar', uid: it.uid}, DIA + 1000);
  assert.equal(bagOf(r, 'ana').get(it.uid).n, 4); assert.equal(f.coins, c0 + p);
  const out = handle(r, 'c', {t: 'desmontar', uid: it.uid, todo: true}, DIA + 2000);
  assert.equal(msgs(out, 'desmontado')[0].n, 4); assert.equal(f.coins, c0 + 5 * p); assert.ok(!bagOf(r, 'ana').has(it.uid));
});
test('desmontar: ni únicos, ni puestos, ni de otra persona', () => {
  const {r, f} = sala(); join(r, 'c2', who('beto'), DIA);
  const unico = put(r, 'ana', 'ojo_mago'), puesto = put(r, 'ana', 'casco_cuero'), ajeno = put(r, 'beto', 'casco_cuero'), c0 = f.coins;
  assert.ok(equip(r, 'ana', puesto.uid, TEMPLATES.casco_cuero.slot));
  for (const uid of [unico.uid, puesto.uid, ajeno.uid]) handle(r, 'c', {t: 'desmontar', uid}, DIA + 1000 + Math.random() * 1e5);
  assert.equal(f.coins, c0); assert.ok(bagOf(r, 'ana').has(unico.uid) && bagOf(r, 'ana').has(puesto.uid) && bagOf(r, 'beto').has(ajeno.uid));
});
test('desmontar: tope de monedas por día; al otro día se puede seguir', () => {
  const {r, f} = sala(), p = TEMPLATES.diamante.precio, it = put(r, 'ana', 'diamante', 40), c0 = f.coins;
  const out = handle(r, 'c', {t: 'desmontar', uid: it.uid, todo: true}, DIA + 1000);
  const n = msgs(out, 'desmontado')[0].n; assert.equal(n, Math.floor(DESMONTAR_DIA / p)); assert.equal(f.coins, c0 + n * p);
  const no = handle(r, 'c', {t: 'desmontar', uid: it.uid}, DIA + 2000);
  assert.equal(msgs(no, 'desmontado').length, 0); assert.ok(msgs(no, 'aviso')[0].txt);
  assert.equal(msgs(handle(r, 'c', {t: 'desmontar', uid: it.uid}, DIA + 86400000), 'desmontado').length, 1, 'mañana sí');
});
test('desmontar: siempre paga menos de lo que cuesta comprar', () => {
  for (const t of Object.values(TEMPLATES)) if (t.costo) assert.ok(t.precio < t.costo, t.id);
});
