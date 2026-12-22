import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PIEZAS, GAMAS, RECETAS, piezasDe, sumarPieza} from '../public/jornada/calabozo-efectos.mjs';

test('todo efecto que pide el calabozo tiene su receta, con piezas y colores que existen', () => {
  const s = readFileSync(new URL('../public/jornada/calabozo.js', import.meta.url), 'utf8');
  for (const [f, t] of [['vfx', 'v'], ['brillo', 'b']]) for (const m of s.matchAll(new RegExp(`\\b${f}\\(([^,]*(?:'[a-zA-Z]+')[^,]*),`, 'g'))) for (const n of m[1].replace(/===? '[^']*'|'[^']*'\.includes/g, '').matchAll(/'([a-zA-Z]{3,})'/g)) if (n[1] !== 'arcoiris') assert.ok(RECETAS[t][n[1]], `${f} ${n[1]}`);
  for (const t of Object.values(RECETAS)) for (const [n, L] of Object.entries(t)) for (const [p, g] of L) assert.ok(PIEZAS[p] && GAMAS[g], n);
});
test('cada pieza pinta dentro de su caja y con colores válidos', () => {
  for (const [n, P] of Object.entries(PIEZAS)) for (const R of [5, 14, 30]) { const [w, h, cx, cy] = P.caja(R).map(Math.round); let hay = 0; for (let f = 0; f < P.n; f++) P.pinta((x, y, c) => { assert.ok(c >= 0 && c < 8 && Number.isInteger(c), `${n} ${c}`); if (x >= 0 && y >= 0 && x < w && y < h) hay++; }, (f + 0.5) / P.n, R, 1, w, h, cx, cy); assert.ok(hay > 0, n); }
});
test('las piezas que caen juntas se funden en la más grande', () => {
  const L = [], p = (o) => sumarPieza(L, {k: 'pieza', t0: 0, x: 0, y: 0, gama: 'polvo', dur: 300, R: 10, ...o});
  p({pieza: 'humo', R: 20}); p({pieza: 'explosion', gama: 'fuego', x: 3}); p({pieza: 'onda'}); p({pieza: 'humo', t0: 300}); p({pieza: 'humo', x: 60});
  assert.deepEqual(L.map((o) => o.pieza), ['explosion', 'onda', 'humo', 'humo']); assert.equal(L[0].R, 20); assert.equal(L[0].gama, 'fuego');
  assert.ok(piezasDe('v', 'aterriza', 5).every((o) => o.R <= 60));
});
