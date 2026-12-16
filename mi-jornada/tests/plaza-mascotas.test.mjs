import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MASCOTAS, MASCOTA, esMascota, mascotaValida, nuevaMascota, seguir, cuadroMascota, CERCA, LEJOS} from '../lib/plaza-mascotas.mjs';
import {_p} from '../public/jornada/plaza-mascotas.js';

test('las once mascotas de regalo, sin las de la plaza, y cada una con su nombre y su frase', () => {
  assert.equal(MASCOTAS.length, 11);
  for (const k of ['gato', 'gatoGris', 'perro', 'pajaro']) assert.equal(esMascota(k), false, k);
  for (const m of MASCOTAS) { assert.ok(m.nombre && m.frase, m.id); assert.ok(_p.PIE[m.id], 'sin pie: ' + m.id); }
  assert.equal(mascotaValida('shiba'), 'shiba');
  for (const x of ['toString', '__proto__', '', null, 3]) assert.equal(mascotaValida(x), null);
});

test('la hoja trae tres filas por mascota', () => {
  const png = readFileSync(new URL('../public/jornada/plaza/mascotas.png', import.meta.url));
  assert.equal(png.readUInt32BE(16), 8 * _p.C); assert.equal(png.readUInt32BE(20), MASCOTAS.length * 3 * _p.C);
});

test('la mascota sigue a su dueño, se queda cerca y reaparece si queda muy lejos', () => {
  const m = nuevaMascota('shiba', 100, 100);
  for (let i = 0; i < 120; i++) seguir(m, 200, 100, 1 / 60);
  assert.ok(Math.hypot(200 - m.x, 104 - m.y) <= CERCA + 1); assert.equal(m.face, 1);
  seguir(m, 200 + LEJOS + 100, 100, 1 / 60); assert.ok(Math.abs(m.x - (200 + LEJOS + 100 - 14)) < 1); assert.equal(m.moving, false);
});

test('cuadros: quieta usa los primeros, caminando los de paso, y de lado a la izquierda va en espejo', () => {
  const m = {id: 'zorro', face: 3, moving: true};
  for (let t = 0; t < 2000; t += 37) { const [f, c, e] = cuadroMascota(m, t); assert.equal(f, MASCOTA.zorro.i * 3 + 1); assert.ok(c >= 4 && c < 8); assert.equal(e, true); }
  m.moving = false; m.face = 0; assert.equal(cuadroMascota(m, 0)[0], MASCOTA.zorro.i * 3 + 2);
  const r = {id: 'robotcito', face: 2, moving: true};
  for (let t = 0; t < 2000; t += 37) assert.ok(cuadroMascota(r, t)[1] < 3);
  assert.equal(cuadroMascota({id: 'gato'}, 0), null);
});
