// Criaturas de la Pradera: el topo campana y el carnero de pasto tienen su propia manera de pelear.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import * as core from '../lib/plaza-core.mjs';
import {walkable} from '../lib/plaza-maps.mjs';
import {BESTIAS_ZONA, zonaDe, zonaSegura} from '../lib/plaza-tierras.mjs';
import {SOMBRAS, nuevaSombra, pasoBestia} from '../lib/plaza-mundo.mjs';
import {TOPO, CARNERO, bajoTierra} from '../lib/plaza-criaturas.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {RECETAS, MATERIALES} from '../lib/plaza-forja.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0), D = 100;
const libre = (x, y, l) => { for (let i = -20; i <= l; i += 4) if (!walkable('tierras', x + i, y)) return false; return true; };
function busca(ok) { for (let y = 1200; y < 1800; y += 8) for (let x = 1400; x < 2200; x += 8) if (zonaDe(x, y).k === 'pradera' && !zonaSegura(x, y) && ok(x, y)) return [x, y]; throw new Error('sin punto'); }
// corre pasos de 100 ms hasta que cond se cumpla; junta lo que pasó
function corre(m, js, now, cond, cada = () => {}) {
  const est = [], pega = []; let i = 0;
  for (; i < 200; i++) { now += D; cada(now); const r = pasoBestia(m, js, now, D, () => 0.5); if (r.est) est.push(r.est.e); pega.push(...r.pega.map((p) => [p.id, m.est])); if (cond(m, r)) break; }
  assert.ok(i < 200, 'no llegó: ' + m.est + ' ' + est.join(',')); return {now, est, pega};
}

test('viven en la Pradera, con arte, íconos y algo que forjar con lo que sueltan', () => {
  const map = JSON.parse(readFileSync('public/jornada/plaza/criaturas.json')), iconos = JSON.parse(readFileSync('public/jornada/plaza/objetos.json'));
  for (const k of ['topo', 'carnero']) {
    assert.ok(BESTIAS_ZONA.pradera.includes(k)); assert.ok(Object.keys(map.a).some((a) => a.startsWith(k + '_lado_')));
    const mat = SOMBRAS[k].suelta[0]; assert.ok(iconos[TEMPLATES[mat].icon], mat); assert.ok(MATERIALES.some(([c]) => c === mat));
    const r = RECETAS.find((x) => x[mat]); assert.ok(r && iconos[TEMPLATES[r.tpl].icon], 'receta con ' + mat);
  }
  for (const n of ['topo', 'cava', 'campana', 'bala', 'galope', 'choque']) assert.ok(existsSync(`public/jornada/plaza/c-${n}.mp3`), n);
});

test('el topo va por debajo hasta tus pies y salta; si te quedas quieto te pega', () => {
  const [x, y] = busca((a, b) => libre(a, b, 110)), m = nuevaSombra('t', 'tierras', 'topo', x, y, T0 - 5000), p = {id: 'p', x: x + 90, y}; m.atk = 0;
  const r = corre(m, [p], T0, (q) => q.est === 'salta');
  assert.deepEqual(r.est, ['cava', 'bajo', 'tiembla', 'salta']); assert.equal(r.pega[0][0], 'p');
  const f = corre(m, [], r.now, (q) => q.est !== 'salta'); assert.deepEqual(f.est, ['quieto'], 'acertó: no se atasca');
});

test('si te corres antes del salto, el topo queda atascado en su campana', () => {
  const [x, y] = busca((a, b) => libre(a, b, 160)), m = nuevaSombra('t', 'tierras', 'topo', x, y, T0 - 5000), p = {id: 'p', x: x + 90, y}; m.atk = 0;
  const r = corre(m, [p], T0, (q) => q.est === 'tiembla'); assert.ok(bajoTierra(m) && m.inv > r.now, 'bajo tierra no se le pega');
  const x0 = m.x; p.x += TOPO.r + 25;
  const s = corre(m, [p], r.now, (q) => q.est === 'atascado'); assert.equal(s.pega.length, 0); assert.equal(m.x, x0, 'salta donde avisó'); assert.ok(m.inv <= s.now);
});

test('el carnero se hace arbusto si te ve de lejos y embiste cuando te acercas', () => {
  const [x, y] = busca((a, b) => libre(a, b, 200)), m = nuevaSombra('c', 'tierras', 'carnero', x, y, T0 - 5000), p = {id: 'p', x: x + 100, y};
  const r = corre(m, [p], T0, (q, o) => q.est === 'arbusto' && T0); const cx = m.x;
  const s = corre(m, [p], r.now, (q, o) => o.est === undefined && q.desde + 2000 < T0 + 4000 && q.est === 'arbusto'); assert.equal(m.x, cx, 'quieto como un arbusto');
  p.x = m.x + CARNERO.encara - 6;
  const u = corre(m, [p], s.now, (q) => q.est === 'frena'); assert.deepEqual(u.est, ['avisa', 'corre', 'frena']); assert.equal(u.pega.length, 1, 'pega una sola vez por carrera'); assert.ok(m.x - cx > CARNERO.largo * 0.8);
});

test('si el carnero choca con algo queda aturdido y recibe golpe doble', () => {
  // un punto con camino libre 60 px y después una pared o un árbol
  const [x, y] = busca((a, b) => libre(a, b, 60) && !libre(a, b, 110)), m = nuevaSombra('c', 'tierras', 'carnero', x, y, T0 - 5000), p = {id: 'p', x: x + 40, y};
  const r = corre(m, [p], T0, (q) => q.est === 'avisa' || q.est === 'arbusto'); p.x = x + 40;
  const a = m.est === 'avisa' ? r : corre(m, [p], r.now, (q) => q.est === 'avisa'); p.y += 40; // te corres de lado
  let choca; const s = corre(m, [p], a.now, (q, o) => { choca ||= o.choca; return q.est === 'aturdido'; }); assert.ok(choca, 'avisa contra qué chocó'); assert.equal(s.pega.length, 0);
  assert.ok(walkable('tierras', m.x, m.y) && Math.hypot(choca[0] - m.x, choca[1] - m.y) > 12, 'rebota');
});

test('en el juego: golpe doble al que está de cabeza, y suelta su material', () => {
  const room = core.createRoom(); core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, T0, null);
  const p = room.players.get('c1'), [x, y] = busca((a, b) => libre(a, b, 60)); p.map = 'tierras'; p.x = x; p.y = y; p.dir = 1;
  const golpe = (est) => { room.sombras.clear(); const m = nuevaSombra('t1', 'tierras', 'topo', x + 12, y, T0); m.est = est; m.hp = m.max = 100; room.sombras.set('t1', m); p.combo = 0;
    const out = core.handle(room, 'c1', {t: 'hit', a: 0}, golpe.now += 5000); const h = out.flatMap((o) => o.msg?.hits || []).find((q) => q.id === 't1'); return h && {d: 100 - h.hp, h}; };
  golpe.now = T0; const menor = (e) => Array.from({length: 12}, () => golpe(e)).filter(Boolean).reduce((x, y) => (y.d < x.d ? y : x)), a = menor('quieto'), b = menor('atascado'); // el menor de varios: sin críticos por azar
  assert.ok(a && b, 'los dos golpes llegan'); assert.ok(b.h.abierto && b.d >= a.d * 1.5, `${a.d} → ${b.d}`);
  let n = 0; for (let i = 0; i < 40; i++) { room.sombras.clear(); room.items.clear(); const m = nuevaSombra('t1', 'tierras', 'topo', x + 12, y, T0); m.est = 'atascado'; m.hp = 1; room.sombras.set('t1', m); core.handle(room, 'c1', {t: 'hit', a: 0}, golpe.now += 5000); if ([...room.items.values()].some((it) => it.k === 'bronce_campana')) n++; }
  assert.ok(n > 8 && n < 40, 'a veces suelta bronce: ' + n);
});

test('el carnero duerme de noche: de lejos no despierta, y con el sol se levanta solo', () => {
  const room = core.createRoom(); core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, T0, null);
  const p = room.players.get('c1'), [x, y] = busca((a, b) => libre(a, b, 60)); Object.assign(p, {map: 'tierras', x: x + 60, y, hp: 99});
  const m = nuevaSombra('c1', 'tierras', 'carnero', x, y, T0); m.duerme = 1; room.sombras.set('c1', m);
  const noche = Date.UTC(2026, 11, 16, 3, 0, 0); let out = core.tick(room, noche); assert.ok(m.duerme && !out.some((o) => o.msg?.t === 'bdespierta'), 'de noche sigue durmiendo');
  out = core.tick(room, Date.UTC(2026, 11, 16, 15, 0, 0)); assert.ok(!m.duerme && out.some((o) => o.msg?.t === 'bdespierta' && o.msg.id === 'c1'), 'de día se levanta');
});

test('si quedaron lejos vuelven a lo suyo aunque algo tape el camino', () => {
  const [x, y] = busca((a, b) => libre(a, b, 60));
  for (const k of ['topo', 'carnero']) {
    const m = nuevaSombra('v', 'tierras', k, x, y, T0); m.x = x + 40; m.hx = x - 300; m.hy = y; m.noPisa = (a) => a < x + 20 && a > x - 200; let now = T0;
    for (let i = 0; i < 160; i++) pasoBestia(m, [], now += D, D, () => 0.5);
    assert.ok(Math.hypot(m.x - m.hx, m.y - m.hy) < 120, k + ' volvió');
  }
});
