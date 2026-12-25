import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM, BICHOS} from './bichos-mundo.mjs';
const con = (cual, x = 210, y = 130) => { const w = mundo('s', x, y); w.m.cual = cual; return w; }, N = NUM.s;
test('santos: solo saltan de los vitrales, nunca de una sala común', () => { assert.deepEqual(N.sale, [0, 0, 0, 0]); assert.equal(N.zona, 'catedral'); });
test('cada santo se dibuja con lo suyo', () => { for (const cual of [0, 1, 2, 3]) assert.equal(BICHOS.s.mas({cual}), cual * 5); assert.equal(BICHOS.s.mas({}), 0); });
test('el de la campana: avisa y suelta un anillo de campanadas', () => {
  const w = con(0); w.espera('avisa'); const t0 = w.t(); w.espera('pega'); assert.ok(w.t() - t0 > 450); w.pasar(60); const l = w.balas; assert.ok(l.length >= 8); assert.equal(new Set(l.map((b) => Math.round((((b.a % 6.2832) + 6.2832) % 6.2832) / 0.7854) % 8)).size, 8); assert.ok(l.every((b) => b.vida < 2000), 'se apaga cerca');
});
test('el de la llave: embiste derecho y si ruedas no te toca', () => {
  const w = con(1); w.espera('pega'); const x = w.m.x; w.pasar(500); assert.ok(x - w.m.x > 40, 'se tira'); assert.equal(w.golpes.length, 1); assert.equal(w.balas.length, 0);
  const r = con(1); r.yo.rueda = 1; r.espera('pega'); r.pasar(500); assert.equal(r.golpes.length, 0);
});
test('el del libro: arranca tres páginas en abanico hacia ti', () => { const w = con(2); w.espera('pega'); w.pasar(700); assert.equal(w.balas.length % 3, 0); assert.ok(w.balas.length >= 3); assert.ok(w.balas.every((b) => b.spr === 'pagina' && Math.cos(b.a) < -0.5)); assert.ok(Math.abs(w.balas[0].a - w.balas[1].a) > 0.15); });
test('el de la vela: suelta tres llamas lentas, cada una a su paso', () => { const w = con(3); w.espera('pega'); w.pasar(700); assert.equal(w.balas.length, 3); assert.ok(w.balas.every((b) => b.spr === 'brasa' && b.v < 110)); assert.equal(new Set(w.balas.map((b) => b.v)).size, 3); });
test('santos: diez rondas seguidas sin trabarse ni irse lejos', () => { for (const cual of [0, 1, 2, 3]) { const w = con(cual, 300, 90); let n = 0, ant = ''; w.pasar(30000, () => { w.yo.x = 190 + Math.cos(w.t() / 900) * 90; w.yo.y = 130 + Math.sin(w.t() / 700) * 50; if (w.m.st !== ant) { ant = w.m.st; if (ant === 'pega') n++; } }); assert.ok(n >= 7, `${cual}: ${n}`); } });
