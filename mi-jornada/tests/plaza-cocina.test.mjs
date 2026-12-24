import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PLATOS, HORNO_PAN, DURA, ESPERA_FRASCO, mezcla, limpiarCocina, limpiarFrascos, juntarFrascos, fundido, PREMIOS_VIEJO} from '../lib/plaza-cocina.mjs';
import {usosDe, sirve} from '../lib/plaza-usos.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {MAPS, FOUNTAIN, walkable} from '../lib/plaza-maps.mjs';
import {createRoom, join, handle, tick} from '../lib/plaza-core.mjs';
import {addItem, rollItem} from '../lib/plaza-items.mjs';

const T0 = Date.UTC(2026, 11, 23, 15);
let t = T0; const sala = (n = 1) => { const r = createRoom(); t = T0; for (let i = 0; i < n; i++) join(r, 'p' + i, {name: 'Persona ' + i, owner: 'o' + i}, T0); return r; };
const pon = (r, id, map, x, y) => Object.assign(r.players.get(id), {map, x, y});
const da = (r, k, n = 1, o = 'o0') => { for (let i = 0; i < n; i++) assert.ok(addItem(r, o, rollItem(k, {now: T0, por: 'x', serials: r.serials}))); return [...r.ledger.get(o).values()].filter((x) => x.tpl === k).at(-1).uid; };
const hay = (r, k, o = 'o0') => [...r.ledger.get(o).values()].filter((x) => x.tpl === k).reduce((a, x) => a + (x.n || 1), 0);
const pide = (r, m, id = 'p0') => handle(r, id, m, t += 1000);
const msg = (out, k) => out.map((o) => o.msg).find((m) => m.t === k);
const usa = (r, k) => pide(r, {t: 'use', uid: da(r, k)});
const horno = (r, id = 'p0') => pon(r, id, 'huerto', HORNO_PAN.x, HORNO_PAN.y + 10);

test('mochila: ningún objeto queda sin uso, y todo tiene ícono', () => {
  const ico = JSON.parse(readFileSync(new URL('../public/jornada/plaza/objetos.json', import.meta.url)));
  assert.deepEqual(Object.keys(TEMPLATES).filter((k) => !sirve(k)), []);
  for (const k of Object.keys(TEMPLATES)) if (/^(pl_|frasco_)/.test(k)) assert.ok(ico[TEMPLATES[k].icon], k);
  assert.ok(usosDe('trigo').length >= 2 && usosDe('madera').length >= 2);
  assert.ok(walkable('huerto', HORNO_PAN.x, HORNO_PAN.y + 10));
});
test('horno: cada plato sale solo de su mezcla exacta y no hay dos iguales', () => {
  for (const q of PLATOS) { const l = Object.entries(q.pide).flatMap(([k, n]) => Array(n).fill(k)); assert.ok(l.length <= 3); assert.equal(mezcla(l.reverse()), q); assert.ok(TEMPLATES[q.tpl]); }
  assert.equal(mezcla(['trigo', 'trigo']), null); assert.equal(mezcla([]), null); assert.equal(mezcla('trigo'), null);
});
test('horno: gasta lo justo y enseña la receta; si no era comida lo devuelve; lejos o sin ingredientes no hace nada', () => {
  const r = sala(); da(r, 'trigo', 4); da(r, 'madera');
  assert.equal(msg(pide(r, {t: 'cocina', l: ['trigo', 'trigo', 'trigo']}), 'cocina'), undefined); horno(r);
  assert.equal(msg(pide(r, {t: 'cocina', l: ['trigo', 'madera']}), 'cocina').no, 1); assert.equal(hay(r, 'trigo'), 4);
  const m = msg(pide(r, {t: 'cocina', l: ['trigo', 'trigo', 'trigo']}), 'cocina'); assert.deepEqual([m.tpl, m.nuevo], ['pl_pan', 1]);
  assert.equal(hay(r, 'trigo'), 1); assert.equal(hay(r, 'pl_pan'), 1); assert.deepEqual(r.profiles.get('o0').coc.r, ['pl_pan']);
  assert.equal(msg(pide(r, {t: 'cocina', l: ['trigo', 'trigo', 'trigo']}), 'cocina'), undefined); assert.equal(hay(r, 'pl_pan'), 1);
});
test('platos: el pan da un corazón más mientras dura, y se va', () => {
  const r = sala(), p = r.players.get('p0'), max = p.maxHp; const out = usa(r, 'pl_pan');
  assert.equal(p.maxHp, max + 1); assert.equal(p.hp, max + 1); assert.equal(msg(out, 'me').combat.maxHp, max + 1); assert.ok(msg(out, 'come'));
  usa(r, 'pl_sopa'); assert.equal(p.maxHp, max); usa(r, 'pl_pan'); assert.equal(p.maxHp, max + 1);
  tick(r, t + DURA - 5000); assert.equal(p.maxHp, max + 1); assert.ok(msg(tick(r, t + DURA + 10), 'hambre')); assert.equal(p.maxHp, max);
});
test('platos: el queque se comparte solo con quien está al lado', () => {
  const r = sala(3); pon(r, 'p0', 'plaza', 360, 452); pon(r, 'p1', 'plaza', 380, 452); pon(r, 'p2', 'plaza', 560, 452); usa(r, 'pl_queque');
  assert.deepEqual(['o0', 'o1', 'o2'].map((o) => r.profiles.get(o).coc.k), ['saber', 'saber', null]);
});
test('papel de receta: enseña el pan y después las otras; al final ya no se gasta', () => {
  const r = sala(), f = r.profiles.get('o0'); assert.equal(msg(usa(r, 'receta_pan'), 'receta').tpl, 'pl_pan');
  for (let i = 1; i < PLATOS.length; i++) usa(r, 'receta_pan'); assert.equal(f.coc.r.length, PLATOS.length); assert.equal(hay(r, 'receta_pan'), 0);
  assert.ok(msg(usa(r, 'receta_pan'), 'aviso')); assert.equal(hay(r, 'receta_pan'), 1);
});
test('pergamino del viento: te deja en la Plaza y no se gasta si ya estás ahí', () => {
  const r = sala(), p = r.players.get('p0'); usa(r, 'pergamino_viento'); assert.equal(hay(r, 'pergamino_viento'), 1);
  pon(r, 'p0', 'tierras', 900, 900); const out = pide(r, {t: 'use', uid: [...r.ledger.get('o0').values()].find((x) => x.tpl === 'pergamino_viento').uid});
  assert.deepEqual([p.map, p.x, p.y], ['plaza', ...MAPS.plaza.spawn]); assert.equal(hay(r, 'pergamino_viento'), 0); assert.equal(msg(out, 'hello').map ?? 'plaza', 'plaza'); assert.equal(out.find((o) => o.msg.t === 'leave').map, 'tierras');
});
test('frascos: curan, se vacían, esperan entre tragos y solo la fuente los llena', () => {
  const r = sala(), p = r.players.get('p0'), f = r.profiles.get('o0'); assert.deepEqual(juntarFrascos(f.fra), [{c: 'agua', n: 3, de: 3}]);
  pon(r, 'p0', 'bosque', 300, 300); p.hp = 1; p.lastHit = t; pide(r, {t: 'use', uid: 'fr:agua'}); assert.equal(p.hp, 4);
  assert.ok(msg(pide(r, {t: 'use', uid: 'fr:agua'}), 'aviso')); assert.equal(f.fra.filter((q) => q.ll).length, 2);
  for (let i = 0; i < 3; i++) { t += ESPERA_FRASCO; pide(r, {t: 'use', uid: 'fr:agua'}); } assert.equal(f.fra.filter((q) => q.ll).length, 0);
  pide(r, {t: 'frasco', a: 'llenar'}); assert.equal(f.fra[0].ll, 0); pon(r, 'p0', 'plaza', FOUNTAIN.x, FOUNTAIN.cy + 20); pide(r, {t: 'frasco', a: 'llenar'}); assert.ok(f.fra.every((q) => q.ll));
  const uid = da(r, 'pocion_verde'); pide(r, {t: 'frasco', a: 'verter', i: 1, uid}); assert.deepEqual(f.fra[1], {c: 'verde', ll: 1}); assert.equal(hay(r, 'pocion_verde'), 0);
  assert.equal(msg(pide(r, {t: 'use', uid: 'fr:verde'}), 'fx').k, 'estrella'); assert.deepEqual(limpiarFrascos([{c: 'x'}, {c: 'azul', ll: 0}]).map((q) => q.c + q.ll), ['agua0', 'azul0', 'agua1']);
});
test('cofre viejo: necesita una llave y gasta las dos cosas', () => {
  const r = sala(); assert.ok(msg(usa(r, 'cofre_viejo'), 'aviso')); assert.equal(hay(r, 'cofre_viejo'), 1); da(r, 'llave_bronce');
  const uid = [...r.ledger.get('o0').values()].find((x) => x.tpl === 'cofre_viejo').uid, out = pide(r, {t: 'use', uid});
  assert.ok(PREMIOS_VIEJO.includes(msg(out, 'prize').it.tpl)); assert.equal(hay(r, 'cofre_viejo') + hay(r, 'llave_bronce'), 0); for (const k of PREMIOS_VIEJO) assert.ok(TEMPLATES[k], k);
});
test('fundir: un arma vuelve a ser material; un anillo y lo que llevas puesto, no', () => {
  const r = sala(), uid = da(r, 'espada_hierro'), d = fundido({q: 2, fo: 4}, TEMPLATES.espada_hierro); assert.deepEqual(d, {k: 'mineral', n: 5});
  pide(r, {t: 'fundir', uid}); assert.equal(hay(r, 'espada_hierro'), 0); assert.ok(hay(r, 'mineral') >= 3);
  pide(r, {t: 'fundir', uid: da(r, 'anillo_cobre')}); assert.equal(hay(r, 'anillo_cobre'), 1); assert.equal(fundido({}, TEMPLATES.espada_piedra), null);
  const u = da(r, 'espada_palo'); pide(r, {t: 'equip', uid: u, slot: 'arma'}); pide(r, {t: 'fundir', uid: u}); assert.equal(hay(r, 'espada_palo'), 1);
});
test('cocina: lo guardado se limpia y sobrevive', () => {
  assert.deepEqual(limpiarCocina({r: ['pl_sopa', 'x', 'pl_pan', 'pl_pan'], k: 'nada', h: 9}), {r: ['pl_pan', 'pl_sopa'], k: null, h: 0, n: 0});
  const c = {r: ['pl_pan'], k: 'vida', h: T0, n: 4}; assert.deepEqual(limpiarCocina(c), c);
});
