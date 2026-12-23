import test from 'node:test';
import assert from 'node:assert/strict';
import {HACHA, lanzarHacha, llamarHacha, clavarHacha, pasoHacha, imanHacha, blancoHacha, caeHacha, presaHacha, saltarHacha} from '../lib/calabozo-hacha.mjs';
const libre = () => false, vuela = (h, mano, choca = libre, dt = 1 / 60) => { const v = []; for (let i = 0, t = h.t; i < 300 && h.st !== 'clavada'; i++) { t += dt * 1000; const r = pasoHacha(h, dt, t, typeof mano === 'function' ? mano(t) : mano, choca); if (r) v.push([r, Math.round(t)]); if (r === 'llega') break; h.ahora = t; } return v; };

test('hacha: se alza, sale derecho y se clava en el muro', () => {
  const h = lanzarHacha(50, 50, 0, 0), v = vuela(h, {x: 50, y: 50}, (x) => x > 150);
  assert.deepEqual(v.map((q) => q[0]), ['sale', 'muro']); assert.ok(v[0][1] >= HACHA.alza); assert.ok(h.x > 144 && h.x <= 150); assert.equal(h.y, 50);
});
test('hacha: sin muro cae al suelo a su largo, y un pilar angosto la para aunque el cuadro venga lento', () => {
  const h = lanzarHacha(0, 0, 0, 0); assert.equal(vuela(h, {x: 0, y: 0}).at(-1)[0], 'suelo'); assert.ok(Math.abs(h.x - HACHA.largo) < 7); assert.ok(h.suelo);
  const g = lanzarHacha(0, 0, 0, 0); assert.equal(vuela(g, {x: 0, y: 0}, (x) => x > 100 && x < 106, 0.05).at(-1)[0], 'muro');
});
test('hacha: vuelve a la mano aunque camines, en curva y cada vez más rápido', () => {
  const h = clavarHacha(lanzarHacha(200, 0, 0, 0), 1000, null, true); assert.ok(llamarHacha(h, 2000)); assert.equal(h.st, 'tira'); h.x = h.x0; const pts = []; let t = 2000, r = null;
  const mano = () => ({x: (t - 2000) * 0.05, y: 0});
  for (let i = 0; i < 120 && r !== 'llega'; i++) { t += 16; r = pasoHacha(h, 0.016, t, mano(), libre); if (h.st === 'vuelve') pts.push([h.x, h.y]); }
  assert.equal(r, 'llega'); assert.ok(Math.hypot(h.x - mano().x, h.y) < 1); assert.ok(t - 2000 < 800);
  const paso = (i) => Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  assert.ok(paso(pts.length - 2) > paso(3) * 2); assert.ok(Math.max(...pts.map((p) => Math.abs(p[1]))) > 15);
});
test('hacha: en pleno vuelo se puede llamar; alzada o volviendo, no', () => {
  const h = lanzarHacha(0, 0, 0, 0); assert.equal(llamarHacha(h, 10), false); pasoHacha(h, 0.016, 200, {x: 0, y: 0}, libre); h.hit.add('a');
  assert.ok(llamarHacha(h, 220)); assert.equal(h.st, 'vuelve'); assert.equal(h.hit.size, 0, 'la vuelta pega otra vez'); assert.equal(llamarHacha(h, 230), false);
});
test('hacha en el teléfono: el arrastre se endereza hacia alguien casi en línea y si no, respeta el dedo', () => {
  const o = [{x: 100, y: 10}]; assert.ok(Math.abs(imanHacha(0.25, 0, 0, o) - Math.atan2(10, 100)) < 1e-9); assert.equal(imanHacha(1, 0, 0, o), 1); assert.equal(imanHacha(0, 0, 0, [{x: 400, y: 5}]), 0);
});
test('hacha en el teléfono: de un toque busca al cercano sin muro por medio, hacia donde caminas', () => {
  const a = {x: 60, y: 0}, b = {x: -75, y: 0};
  assert.equal(blancoHacha(0, 0, [a, b], null, libre), a); assert.equal(blancoHacha(0, 0, [a, b], Math.PI, libre), b);
  assert.equal(blancoHacha(0, 0, [a, b], null, (x) => x > 20 && x < 30), b); assert.equal(blancoHacha(0, 0, [a], null, (x) => x > 20 && x < 30), a, 'si no hay otro, ese'); assert.equal(blancoHacha(0, 0, [{x: 900, y: 0}], null, libre), null);
  assert.equal(caeHacha(0, 0, 0, [{x: 90, y: 0, r: 6}], libre).x, 90); assert.ok(caeHacha(0, 0, 0, [], (x) => x > 50).d <= 60);
});
import {poseHacha, huesoBrazo} from '../public/jornada/calabozo-brazo.mjs';
test('ulti del hacha: persigue a su presa aunque haya un muro y salta al más cercano', () => {
  const muro = (x) => x > 40 && x < 60, h = lanzarHacha(0, 0, 0, 0), meta = {x: 100, y: 60}; h.meta = meta; pasoHacha(h, 0.016, 200, {x: 0, y: 0}, muro);
  let t = 200, cerca = false; for (let i = 0; i < 40 && !cerca; i++) { h.meta = meta; assert.equal(pasoHacha(h, 0.016, t += 16, {x: 0, y: 0}, muro), null); cerca = Math.hypot(h.x - 100, h.y - 60) < 10; } assert.ok(cerca);
  const a = {x: 50, y: 0}, b = {x: -30, y: 0}; assert.equal(presaHacha(0, 0, 0, [a, b]), a, 'al lanzarla, hacia donde apuntas'); assert.equal(presaHacha(0, 0, null, [a, b]), b); assert.equal(presaHacha(0, 0, 0, []), null);
  clavarHacha(h, 900, 'x'); saltarHacha(h, 950); assert.equal(h.st, 'va'); assert.equal(h.en, null);
});
test('brazo: estira la palma hacia el hacha para llamarla y cede al atraparla; clavada, descansa', () => {
  const h = lanzarHacha(0, -10, 0, 0); assert.equal(poseHacha(h, 50, 0, 0).mano, 'puño'); clavarHacha(h, 300); h.x = -80; h.y = -7; assert.equal(poseHacha(h, 900, 0, 0), null);
  llamarHacha(h, 1000); const p = poseHacha(h, 1060, 0, 0); assert.equal(p.mano, 'palma'); assert.ok(Math.cos(p.a) < -0.99, 'mira hacia donde está');
  assert.ok(poseHacha(null, 1000, 0, 0, 990)); assert.equal(poseHacha(null, 2000, 0, 0, 990), null); assert.ok(huesoBrazo(-Math.PI / 2, 1, 'palma').punta[1] <= -9, 'hacia arriba es más largo');
});
