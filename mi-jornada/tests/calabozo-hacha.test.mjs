import test from 'node:test';
import assert from 'node:assert/strict';
import {HACHA, lanzarHacha, llamarHacha, clavarHacha, pasoHacha} from '../lib/calabozo-hacha.mjs';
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
