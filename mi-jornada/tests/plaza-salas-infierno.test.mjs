import test from 'node:test';
import assert from 'node:assert/strict';
import {generarPiso} from '../lib/plaza-descenso.mjs';
import {SALAS_INFIERNO, MUEBLES_INF, HOJA_INF, ACEITE, crearAceite, vecinasDe, formaDe} from '../lib/plaza-salas-infierno.mjs';
import {ponerSala} from '../lib/plaza-salas-cripta.mjs';
import {MUEBLES} from '../lib/plaza-salas-especiales.mjs';
import {PUNTOS_PUERTA, enRect} from '../lib/plaza-salas.mjs';
import {aplicarCamino} from '../lib/plaza-roguelike.mjs';

const nueva = (k, o) => ponerSala({id: 1, tipo: SALAS_INFIERNO[k].elite ? 'elite' : 'pelea', monstruos: ['P', 'P', 'P']}, k, {...o, tabla: SALAS_INFIERNO, muebles: MUEBLES});
// casillas de 8 px que se pueden pisar, igual que en el juego (hoyos y muebles ocupan un poco más que su dibujo)
function pisables(s) {
  const lava = s.charcos || [{x: 20, y: 52}, {x: 306, y: 52}], libre = (x, y) => !lava.some((c) => x > c.x + 6 && x < c.x + 52 && y > c.y + 8 && y < c.y + 52) && ![...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja)].some(([a, b, w, h]) => x > a - 6 && x < a + w + 6 && y > b - 2 && y < b + h + 6) && !(s.hoyo && ((x - 192) / 40) ** 2 + ((y - 140) / 32) ** 2 < 1) && !s.pilares.some(([a, b]) => Math.hypot(x - a, y - b + 3) < 13);
  const ya = new Set(), cola = [[192, 196]], k = (p) => p.join();
  assert.ok(libre(192, 196)); ya.add('192,196');
  while (cola.length) { const [x, y] = cola.pop(); for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const p = [x + a, y + b]; if (p[0] < 26 || p[0] > 358 || p[1] < 60 || p[1] > 204 || ya.has(k(p)) || !libre(...p)) continue; ya.add(k(p)); cola.push(p); } }
  return (x, y, d = 5) => [...ya].some((q) => { const [a, b] = q.split(',').map(Number); return Math.hypot(a - x, b - y) <= d; });
}
test('salas del infierno: se llega a todas las puertas y a cada enemigo, también en espejo', () => {
  for (const k of Object.keys(SALAS_INFIERNO)) for (const flip of [false, true]) {
    const s = nueva(k, {flip}), llega = pisables(s);
    for (const [x, y] of PUNTOS_PUERTA) assert.ok(llega(Math.min(350, Math.max(34, x)), Math.min(200, Math.max(64, y))), `${k} puerta ${x},${y}`);
    for (const l of s.lugares) { assert.ok(llega(l.x, l.y), `${k} enemigo ${l.x},${l.y}`); assert.ok(PUNTOS_PUERTA.every(([x, y]) => Math.hypot(x - l.x, y - l.y) > 26), `${k} encima de una puerta`); }
    for (const [x, y] of s.jarrones) assert.ok(![...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja)].some((q) => enRect([x, y], q, 2)), `${k} jarrón ${x},${y}`);
    for (const [x, y] of s.grietas || []) assert.ok(x % 16 === 0 && y % 16 === 0);
  }
});
test('salas del infierno: cada piso trae las suyas y el portal nunca cae en el medio ocupado', () => {
  const total = {}; let elites = 0;
  for (let s = 1; s < 120; s++) { const van = {};
    for (let p = 13; p <= 16; p++) { const m = generarPiso(s * 7919, p), h = m.salas.filter((x) => x.hecha && x.tipo !== 'elite').map((x) => x.hecha); assert.deepEqual(m, generarPiso(s * 7919, p));
      for (const k of h) { van[k] = (van[k] || 0) + 1; total[k] = 1; } const portal = m.salas.find((x) => x.tipo === 'portal'); assert.ok(!SALAS_INFIERNO[portal?.hecha]?.centro);
      for (const x of m.salas) { if (x.tipo === 'elite') { assert.equal(x.hecha, 'banquete'); elites++; } if (x.hecha) assert.ok(x.lugares.length <= x.monstruos.length && x.aceite.length > 10); else assert.ok(!x.aceite); } }
    assert.ok(Object.values(van).every((n) => n <= 2), JSON.stringify(van)); }
  assert.equal(Object.keys(total).length, 10); assert.ok(elites > 20);
});
test('el aceite: cada canaleta va en la grilla, no pisa la lava ni los muebles, y el fuego la recorre entera, se apaga y vuelve', () => {
  for (const k of Object.keys(SALAS_INFIERNO)) for (const flip of [false, true]) { const s = nueva(k, {flip}), lava = s.charcos || [{x: 20, y: 52}, {x: 306, y: 52}];
    for (const [x, y] of s.aceite) { assert.ok(x % 16 === 0 && y % 16 === 0 && x >= 32 && x <= 336 && y >= 64 && y <= 192, `${k} ${x},${y}`); assert.ok(!lava.some((c) => x + 16 > c.x + 2 && x < c.x + 56 && y + 16 > c.y + 2 && y < c.y + 55), `${k} aceite en la lava ${x},${y}`); assert.ok(!s.deco.some((q) => enRect([x + 8, y + 8], q.caja)), `${k} aceite bajo un mueble ${x},${y}`); }
    const A = crearAceite(s.aceite), fuentes = s.deco.filter((q) => ['lumbre', 'caldero', 'horno'].includes(q.tipo)); assert.ok(fuentes.length, k);
    for (const q of fuentes) assert.ok(A.cercaDe(q.caja[0] + q.caja[2] / 2, q.caja[1] + q.caja[3] / 2, q.tipo === 'lumbre' ? ACEITE.cerca : 48).length, `${k}: ${q.tipo} en ${q.x},${q.y} no alcanza la canaleta`);
    for (const q of fuentes) for (const i of A.cercaDe(q.caja[0] + q.caja[2] / 2, q.caja[1] + q.caja[3] / 2, q.tipo === 'lumbre' ? ACEITE.cerca : 48)) A.prende(i, 0);
    for (let t = 0; t < 6000; t += 16) A.camina(t); assert.ok(s.aceite.every((q, i) => A.edad(i, 6000) < 6001), `${k} queda aceite sin prender`); assert.ok(A.lista(0, 14000)); }
  const A = crearAceite([[32, 64], [48, 64], [64, 64]]); assert.ok(A.prende(0, 0)); assert.ok(!A.prende(0, 500)); assert.ok(A.quema(40, 72, 300) && !A.quema(56, 72, 60)); A.camina(100); assert.ok(A.quema(56, 72, 300)); assert.deepEqual(formaDe(A.cel), [2, 10, 8]); assert.deepEqual(vecinasDe(A.cel), [[1], [0, 2], [1]]);
});
test('los muebles del infierno: cada uno con su recorte del mismo tamaño', () => { for (const [k, m] of Object.entries(MUEBLES_INF)) { if (k !== 'lumbre') assert.deepEqual(HOJA_INF[k].slice(2), [m.w, m.h]); assert.ok(m.caja[0] + m.caja[2] <= m.w && m.caja[1] + m.caja[3] <= m.h); } });
