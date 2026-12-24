import test from 'node:test';
import assert from 'node:assert/strict';
import {generarPiso} from '../lib/plaza-descenso.mjs';
import {SALAS_CRIPTA, ponerSala} from '../lib/plaza-salas-cripta.mjs';
import {PUNTOS_PUERTA, enRect} from '../lib/plaza-salas.mjs';
import {aplicarCamino} from '../lib/plaza-roguelike.mjs';

const nueva = (k, o) => ponerSala({id: 1, tipo: SALAS_CRIPTA[k].elite ? 'elite' : 'pelea', monstruos: ['z', 'z', 'z']}, k, o);
// casillas de 8 px que se pueden pisar, igual que en el juego (hoyos y muebles ocupan un poco más que su dibujo)
function pisables(s) {
  const libre = (x, y) => ![...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja)].some(([a, b, w, h]) => x > a - 6 && x < a + w + 6 && y > b - 2 && y < b + h + 6) && !s.pilares.some(([a, b]) => Math.hypot(x - a, y - b + 3) < 13);
  const ya = new Set(), cola = [[192, 196]], k = (p) => p.join();
  assert.ok(libre(192, 196)); ya.add('192,196');
  while (cola.length) { const [x, y] = cola.pop(); for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const p = [x + a, y + b]; if (p[0] < 26 || p[0] > 358 || p[1] < 60 || p[1] > 204 || ya.has(k(p)) || !libre(...p)) continue; ya.add(k(p)); cola.push(p); } }
  return (x, y, d = 5) => [...ya].some((q) => { const [a, b] = q.split(',').map(Number); return Math.hypot(a - x, b - y) <= d; });
}
test('salas de la cripta: se llega a todas las puertas y a cada enemigo, también en espejo', () => {
  for (const k of Object.keys(SALAS_CRIPTA)) for (const flip of [false, true]) {
    const s = nueva(k, {flip}), llega = pisables(s);
    for (const [x, y] of PUNTOS_PUERTA) assert.ok(llega(Math.min(350, Math.max(34, x)), Math.min(200, Math.max(64, y))), `${k} puerta ${x},${y}`);
    for (const l of s.lugares) { assert.ok(llega(l.x, l.y), `${k} enemigo ${l.x},${l.y}`); assert.ok(PUNTOS_PUERTA.every(([x, y]) => Math.hypot(x - l.x, y - l.y) > 26), `${k} encima de una puerta`); }
    for (const [x, y] of s.jarrones) assert.ok(![...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja)].some((q) => enRect([x, y], q, 2)), `${k} jarrón ${x},${y}`);
    for (const [x, y] of s.grietas || []) assert.ok(x % 16 === 0 && y % 16 === 0);
  }
});
test('salas de la cripta: cada piso trae las suyas y el portal nunca cae en el medio ocupado', () => {
  const total = {}; let rituales = 0;
  for (let s = 1; s < 120; s++) {
    const van = {};
    for (let p = 1; p <= 4; p++) {
      const m = generarPiso(s * 7919, p), h = m.salas.filter((x) => x.hecha && x.tipo !== 'elite').map((x) => x.hecha);
      assert.deepEqual(m, generarPiso(s * 7919, p));
      assert.equal(new Set(h).size, h.length); assert.ok(h.length >= (p === 4 ? 1 : 2), `semilla ${s} piso ${p}: ${h}`);
      for (const k of h) { van[k] = (van[k] || 0) + 1; total[k] = 1; }
      const portal = m.salas.find((x) => x.tipo === 'portal'); assert.ok(!SALAS_CRIPTA[portal?.hecha]?.centro); // el portal se abre al centro
      for (const x of m.salas) { if (x.tipo === 'elite') { assert.equal(x.hecha, 'ritual'); rituales++; } else assert.notEqual(x.hecha, 'ritual'); if (x.hecha) { assert.ok(x.lugares.length <= x.monstruos.length); if (p === 1 && x.tipo !== 'elite') assert.ok(!x.monstruos.includes('G')); } }
    }
    assert.ok(Object.values(van).every((n) => n <= 2), JSON.stringify(van));
  }
  assert.equal(Object.keys(total).length, 10); assert.ok(rituales > 20);
  assert.ok(!generarPiso(5, 18).salas.some((s) => s.hecha)); // la Grieta no trae salas hechas a mano
});
test('salas de la cripta: los caminos con más monstruos o más élites siguen funcionando', () => {
  for (const c of ['horda', 'caceria']) for (let s = 1; s < 30; s++) for (const x of aplicarCamino(generarPiso(s, 2), c, s).salas) if (x.hecha) assert.ok(x.monstruos.length >= x.lugares.length && x.monstruos.every(Boolean));
});
