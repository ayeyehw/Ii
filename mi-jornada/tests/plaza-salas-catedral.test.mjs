import test from 'node:test';
import assert from 'node:assert/strict';
import {generarPiso} from '../lib/plaza-descenso.mjs';
import {SALAS_CATEDRAL, MUEBLES_CAT, HOJA_CAT, luzEn, haces, enHaz, LUZ} from '../lib/plaza-salas-catedral.mjs';
import {ponerSala} from '../lib/plaza-salas-cripta.mjs';
import {MUEBLES} from '../lib/plaza-salas-especiales.mjs';
import {PUNTOS_PUERTA, enRect} from '../lib/plaza-salas.mjs';
import {aplicarCamino} from '../lib/plaza-roguelike.mjs';

const nueva = (k, o) => ponerSala({id: 1, tipo: SALAS_CATEDRAL[k].elite ? 'elite' : 'pelea', monstruos: ['P', 'P', 'P']}, k, {...o, tabla: SALAS_CATEDRAL, muebles: MUEBLES});
// casillas de 8 px que se pueden pisar, igual que en el juego (hoyos y muebles ocupan un poco más que su dibujo)
function pisables(s) {
  const libre = (x, y) => ![...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja)].some(([a, b, w, h]) => x > a - 6 && x < a + w + 6 && y > b - 2 && y < b + h + 6) && !(s.hoyo && ((x - 192) / 40) ** 2 + ((y - 140) / 32) ** 2 < 1) && !s.pilares.some(([a, b]) => Math.hypot(x - a, y - b + 3) < 13);
  const ya = new Set(), cola = [[192, 196]], k = (p) => p.join();
  assert.ok(libre(192, 196)); ya.add('192,196');
  while (cola.length) { const [x, y] = cola.pop(); for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const p = [x + a, y + b]; if (p[0] < 26 || p[0] > 358 || p[1] < 60 || p[1] > 204 || ya.has(k(p)) || !libre(...p)) continue; ya.add(k(p)); cola.push(p); } }
  return (x, y, d = 5) => [...ya].some((q) => { const [a, b] = q.split(',').map(Number); return Math.hypot(a - x, b - y) <= d; });
}
test('salas de la catedral: se llega a todas las puertas y a cada enemigo, también en espejo', () => {
  for (const k of Object.keys(SALAS_CATEDRAL)) for (const flip of [false, true]) {
    const s = nueva(k, {flip}), llega = pisables(s);
    for (const [x, y] of PUNTOS_PUERTA) assert.ok(llega(Math.min(350, Math.max(34, x)), Math.min(200, Math.max(64, y))), `${k} puerta ${x},${y}`);
    for (const l of s.lugares) { assert.ok(llega(l.x, l.y), `${k} enemigo ${l.x},${l.y}`); assert.ok(PUNTOS_PUERTA.every(([x, y]) => Math.hypot(x - l.x, y - l.y) > 26), `${k} encima de una puerta`); }
    for (const [x, y] of s.jarrones) assert.ok(![...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja)].some((q) => enRect([x, y], q, 2)), `${k} jarrón ${x},${y}`);
    for (const [x, y] of s.grietas || []) assert.ok(x % 16 === 0 && y % 16 === 0);
  }
});
test('salas de la catedral: cada piso trae las suyas y el portal nunca cae en el medio ocupado', () => {
  const total = {}; let elites = 0;
  for (let s = 1; s < 120; s++) { const van = {};
    for (let p = 5; p <= 8; p++) { const m = generarPiso(s * 7919, p), h = m.salas.filter((x) => x.hecha && x.tipo !== 'elite').map((x) => x.hecha); assert.deepEqual(m, generarPiso(s * 7919, p));
      for (const k of h) { van[k] = (van[k] || 0) + 1; total[k] = 1; } const portal = m.salas.find((x) => x.tipo === 'portal'); assert.ok(!SALAS_CATEDRAL[portal?.hecha]?.centro && !portal?.hoyo);
      for (const x of m.salas) { if (x.tipo === 'elite') { assert.equal(x.hecha, 'consagracion'); elites++; } if (x.hecha) { assert.ok(x.lugares.length <= x.monstruos.length); assert.equal(!!x.hoyo, x.tema === 'abismo'); assert.equal(x.campanas || 0, x.hecha === 'campana' ? 2 : 0); assert.ok(x.pilares.length >= (x.campanas || 0)); } } }
    assert.ok(Object.values(van).every((n) => n <= 2), JSON.stringify(van)); }
  assert.equal(Object.keys(total).length, 10); assert.ok(elites > 20);
});
test('la luz de la catedral: cae torcida desde cada vitral, el rayo solitario camina y las velas alumbran cerca', () => {
  assert.equal(luzEn({tema: 'nave'}, 96 + 21, 98), 2); assert.equal(luzEn({tema: 'nave'}, 96 + 21, 180), null); assert.equal(luzEn({tema: 'biblioteca'}, 117, 98), null);
  const s = {tema: 'vigilia', luz: 'camina'}, visto = new Set(); for (let t = 0; t < LUZ.paso * 6; t += 100) { const h = haces(s, t); assert.ok(h.length && h.length < 3 && Math.abs(h.reduce((a, q) => a + q[1], 0) - 1) < 0.01); visto.add(h[0][0]); } assert.equal(visto.size, 6);
  assert.ok(enHaz(3, 144 + 21, 98)); assert.equal(luzEn({tema: 'vigilia', luz: 'velas'}, 100, 100, 0, [[110, 110]]), 'vela'); assert.equal(luzEn({tema: 'vigilia', luz: 'velas'}, 200, 100, 0, [[110, 110]]), null);
});
test('los muebles de la catedral: cada uno con su recorte del mismo tamaño', () => { for (const [k, m] of Object.entries(MUEBLES_CAT)) { assert.deepEqual(HOJA_CAT[k].slice(2), [m.w, m.h]); assert.ok(m.caja[0] + m.caja[2] <= m.w && m.caja[1] + m.caja[3] <= m.h); } });
