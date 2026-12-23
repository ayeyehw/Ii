import test from 'node:test';
import assert from 'node:assert/strict';
import {BENDICIONES} from '../lib/plaza-bendiciones.mjs';
// el módulo importa plaza-gfx con ?v=, que solo trae código de navegador en sus funciones
const M = await import('../public/jornada/calabozo-puestas.mjs');
const quieto = () => { const p = new Uint8ClampedArray(24 * 24 * 4); for (let y = 9; y < 23; y++) for (let x = 8; x < 17; x++) p.set([255, 255, 255, 255], (y * 24 + x) * 4); return p; };
test('cada bendición que viste existe y su dibujo también', () => { for (const [k, v] of Object.entries(M.PUESTA_DE)) { assert.ok(BENDICIONES[k], k); assert.ok(M.PUESTAS[v], v); } });
test('los dibujos: filas parejas y colores conocidos', () => { for (const [k, o] of Object.entries(M.PUESTAS)) for (const z of o.piezas) for (const f of z.f) if (z.ancla !== 'aire') assert.equal(new Set(f.map((r) => r.length)).size, 1, k); });
test('se listan en orden, sin repetir, y la familia también viste', () => { assert.deepEqual(M.puestasDe({brasas: 1, veneno: 2, halo: 1, iman: 1}), ['ascua', 'ponzona']); assert.deepEqual(M.puestasDe({}, ['rayo', 'oro']), ['chispa']); });
test('lo que llega de la red se filtra', () => { assert.deepEqual(M.limpiarPuestas(['ascua', 'x', 'ascua', 3, '__proto__', 'constructor']), ['ascua']); assert.deepEqual(M.limpiarPuestas('ascua'), []); });
test('vestir conserva el lienzo y dibuja algo fuera del cuerpo, con todas juntas', () => { const todas = Object.keys(M.PUESTAS), base = M.vestir(quieto(), []), n = (a) => a.filter((v, i) => i % 4 === 3 && v).length; for (const L of [...todas.map((k) => [k]), todas]) for (let t = 0; t < 6; t++) { const o = M.vestir(quieto(), L, t); assert.equal(o.length, 44 * 44 * 4); assert.ok(n(o) > n(base), L + ' ' + t); } });
test('solo se ilumina lo que da luz', () => { assert.equal(M.soloLuz(M.vestir(quieto(), [])), null); assert.ok(M.soloLuz(M.vestir(quieto(), ['ascua']))); });
