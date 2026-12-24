import test from 'node:test';
import assert from 'node:assert/strict';
import {mundo, NUM} from './bichos-mundo.mjs';
test('inquilino: el jarrón aguanta por él; sin casa corre a otro y se muda, y si no queda ninguno sigue peleando', () => {
  const w = mundo('J', 250, 100); w.pasar(700); w.m.st = 'quieto'; w.m.t = w.t(); assert.equal(w.pega(5), 0); w.m.st = 'quieto'; w.pasar(200); assert.equal(w.pega(5), 0); assert.equal(w.m.casa, 0); assert.equal(w.m.st, 'corre');
  w.jarros.push({x: 300, y: 150, hp: 1, tipo: 'jarron'}); w.pasar(4000, () => w.m.casa ? false : undefined); assert.equal(w.m.casa, NUM.J.casa); assert.equal(w.jarros[0].hp, 0);
  const s = mundo('J', 250, 100); s.pasar(100); s.m.casa = 0; s.pasar(5000); assert.ok(s.balas.length >= 2);
});
test('inquilino: solo le entra cuando asoma, y el veneno no atraviesa la loza', () => {
  const w = mundo('J', 250, 100); w.espera('asoma'); assert.equal(w.pega(3), 3); w.espera('tira'); assert.equal(w.balas.length, NUM.J.tiros); assert.equal(w.pega(3), 3);
  w.espera('quieto'); assert.equal(w.pega(3, w.m, false), 0); assert.equal(w.m.casa, NUM.J.casa);
});
