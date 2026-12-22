// Los enemigos del mundo no son fantasmas: caminan rodeando, no se enciman, viven en guaridas y no aparecen en la cara de nadie.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {MAPS, walkable, alcanzable} from '../lib/plaza-maps.mjs';
import {NIDO_LEJOS, NIDO_VUELVE, zonaSegura, zonaDe, esNoche, lunaRoja} from '../lib/plaza-tierras.mjs';
import {nuevaSombra, pasoBestia, SOMBRAS} from '../lib/plaza-mundo.mjs';
import {guaridas as nidosTierras, rutaCorta, recta, andar, loVe, largoRuta} from '../lib/plaza-rutas.mjs';

let T0 = Date.UTC(2026, 8, 30, 12); while (esNoche(T0) || lunaRoja(T0) || lunaRoja(T0 + 600000) || esNoche(T0 + 600000)) T0 += 60000;
const pisa = (x, y) => walkable('tierras', x, y);
function entrar() {
  const room = core.createRoom(); core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: null}, T0, {coins: 50, inv: []});
  const p = [...room.players.values()][0]; core.handle(room, 'c1', {t: 'warp', to: 'tierras'}, T0); if (p.map !== 'tierras') { p.map = 'tierras'; } p.prot = Infinity; return {room, p};
}
// dos puntos separados por algo (roca, árbol, agua) pero unidos por un rodeo corto
function pares(n) {
  const out = [];
  for (const g of nidosTierras()) for (let a = 0; a < 6.2 && out.length < n; a += 0.4) {
    const x = Math.round(g.x + Math.cos(a) * 80), y = Math.round(g.y + Math.sin(a) * 80), m = {map: 'tierras', x: g.x, y: g.y};
    if (!alcanzable('tierras', x, y) || recta(pisa, g.x, g.y, x, y)) continue;
    const r = rutaCorta(m, x, y); if (r && largoRuta(m, r) < 160) { out.push([g.x, g.y, x, y]); break; }
  }
  return out;
}

test('rodean lo que tapa en vez de quedarse pegados, y nunca lo atraviesan', () => {
  const l = pares(12); assert.ok(l.length >= 8, 'hay obstáculos donde probar: ' + l.length);
  for (const [x0, y0, x1, y1] of l) {
    const m = {id: 'a', map: 'tierras', x: x0, y: y0}; let i = 0;
    for (; i < 200 && Math.hypot(m.x - x1, m.y - y1) > 12; i++) { const x = m.x, y = m.y; andar(m, x1, y1, 3, T0 + i * 100); assert.ok(pisa(m.x, m.y), 'pisa firme'); assert.ok(Math.hypot(m.x - x, m.y - y) < 3.1); }
    assert.ok(i < 200, `llega de ${x0},${y0} a ${x1},${y1}`);
  }
});

test('no te ve a través de algo si para llegar hay que dar una vuelta enorme', () => {
  let probados = 0;
  for (const g of nidosTierras()) for (let a = 0; a < 6.2; a += 0.4) {
    const p = {x: Math.round(g.x + Math.cos(a) * 100), y: Math.round(g.y + Math.sin(a) * 100)}, m = {map: 'tierras', x: g.x, y: g.y};
    if (!pisa(p.x, p.y) || recta(pisa, g.x, g.y, p.x, p.y)) continue;
    const r = rutaCorta(m, p.x, p.y); if (r && largoRuta(m, r) < 200) continue;
    probados++; assert.equal(loVe(m, p, T0), false);
  }
  assert.ok(probados > 0);
});

test('las guaridas son fijas, se llega caminando y ninguna queda en la zona segura', () => {
  const l = nidosTierras(); assert.ok(l.length >= 70 && l.length <= 140, String(l.length));
  for (const g of l) { assert.ok(alcanzable('tierras', g.x, g.y), `${g.x},${g.y}`); assert.ok(!zonaSegura(g.x, g.y)); assert.equal(zonaDe(g.x, g.y).k, g.zona); }
  for (const z of ['pradera', 'bruma', 'quemada', 'ruinas', 'cementerio']) assert.ok(l.filter((g) => g.zona === z).length >= 8, z);
});

test('nacen en su guarida, lejos de la vista, y una guarida vaciada descansa', () => {
  const {room, p} = entrar(), g = nidosTierras().find((q) => q.zona === 'ruinas'); let now = T0; const cerca = nidosTierras();
  p.x = g.x + 330; p.y = g.y; if (!pisa(p.x, p.y)) p.x = g.x - 330;
  let nacen = 0;
  for (let i = 0; i < 600; i++) { now += 100; for (const o of core.tick(room, now)) if (o.msg?.t === 'sombra') { const m = room.sombras.get(o.msg.m.id); if (!m || m.amo || m.campo) continue; nacen++; assert.ok(Math.hypot(m.x - p.x, m.y - p.y) >= NIDO_LEJOS - 40, 'fuera de la vista'); const n = cerca.find((q) => q.id === m.nido); assert.ok(Math.hypot(m.x - n.x, m.y - n.y) < 45, 'en su guarida'); } }
  assert.ok(nacen >= 3 && nacen <= 20, 'nacieron ' + nacen);
  // en un minuto quieto no siguen brotando: con las guaridas llenas no nace nadie más
  let mas = 0; for (let i = 0; i < 600; i++) { now += 100; mas += core.tick(room, now).filter((o) => o.msg?.t === 'sombra' && !room.sombras.get(o.msg.m.id)?.amo).length; } assert.equal(mas, 0);
  // se vacían: no vuelven enseguida
  const antes = new Set([...room.sombras.values()].filter((m) => m.nido !== undefined).map((m) => m.nido)); assert.ok(antes.size);
  for (const m of [...room.sombras.values()]) if (m.nido !== undefined) room.sombras.delete(m.id);
  for (let i = 0; i < 900; i++) { now += 100; core.tick(room, now); assert.ok(![...room.sombras.values()].some((m) => antes.has(m.nido)), 'descansa'); }
  now += NIDO_VUELVE; room.sombras.clear(); for (let i = 0; i < 40; i++) { now += 100; core.tick(room, now); }
  assert.ok([...room.sombras.values()].some((m) => antes.has(m.nido)), 'después vuelve a llenarse');
});

test('no se enciman y, de a varias, solo dos te pegan a la vez', () => {
  const {room, p} = entrar(); let now = T0; const g = nidosTierras().find((q) => q.zona === 'pradera' && [0, 1, 2, 3, 4, 5, 6, 7].every((i) => recta(pisa, q.x, q.y, q.x + Math.cos(i * 0.785) * 60, q.y + Math.sin(i * 0.785) * 60)));
  assert.ok(g); p.x = g.x; p.y = g.y; p.prot = 0; room.tierras = undefined;
  const l = Array.from({length: 6}, (_, i) => { const m = nuevaSombra('z' + i, 'tierras', 'zombi', g.x + 40 + i, g.y, now); m.hp = m.max = 999; m.turno = true; room.sombras.set(m.id, m); return m; });
  let juntas = 0, golpes = 0, maxPrep = 0;
  for (let i = 0; i < 70; i++) {
    now += 100; p.hp = 5; p.inv = 0; p.ko = null; p.x = g.x; p.y = g.y; for (const m of [...room.sombras.values()]) if (!l.includes(m)) room.sombras.delete(m.id);
    core.tick(room, now); const prep = l.filter((m) => m.prep).length; maxPrep = Math.max(maxPrep, prep); if (prep) golpes++;
    if (i > 25) for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (Math.hypot(l[a].x - l[b].x, l[a].y - l[b].y) < 7) juntas++;
  }
  assert.ok(golpes > 0, 'pegan'); assert.ok(maxPrep <= 2, 'a la vez: ' + maxPrep); assert.ok(juntas < 15, 'encimadas: ' + juntas);
});

test('pegarle a una que se retira la hace pelear otra vez', () => {
  const {room, p} = entrar(); let now = T0 + 1000; const g = nidosTierras().find((q) => q.zona === 'pradera'); p.x = g.x; p.y = g.y;
  const m = nuevaSombra('v', 'tierras', 'zombi', g.x + 10, g.y, now); m.hp = m.max = 99; m.vuelve = now; m.hx = g.x + 150; room.sombras.set('v', m);
  for (let i = 0; i < 20 && m.hp === 99; i++) { now += 700; m.x = p.x + 10; m.y = p.y; m.vuelve = now; core.handle(room, 'c1', {t: 'hit', a: 0}, now); }
  assert.ok(m.hp < 99, 'recibe el golpe'); assert.equal(m.vuelve, 0); assert.equal(m.sigue, p.id);
  void SOMBRAS; void MAPS; void pasoBestia;
});

test('de noche las almas en pena salen solo en el cementerio', () => {
  let N0 = T0; while (!esNoche(N0) || !esNoche(N0 + 60000) || lunaRoja(N0) || lunaRoja(N0 + 60000)) N0 += 60000;
  let almas = 0;
  for (const zona of ['pradera', 'bruma', 'ruinas', 'quemada', 'cementerio']) for (const g of nidosTierras().filter((q) => q.zona === zona).slice(0, 5)) {
    const {room, p} = entrar(); let now = N0; p.x = g.x; p.y = g.y;
    for (let i = 0; i < 60; i++) { now += 100; core.tick(room, now); }
    for (const m of room.sombras.values()) if (m.k === 'alma') { almas++; assert.equal(zonaDe(m.hx, m.hy).k, 'cementerio'); }
  }
  assert.ok(almas > 0, 'en el cementerio sí');
});
