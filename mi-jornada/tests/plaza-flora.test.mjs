import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPA_TIERRAS, zonaDe} from '../lib/plaza-tierras.mjs';
import {SPRITES} from '../lib/plaza-maps.mjs';
import {_p, es} from '../public/jornada/plaza-flora.js';

const flora = MAPA_TIERRAS.objects.filter(([k]) => es(k));

test('cada adorno de prototipo tiene su cuadro y su tamaño en el mapa', () => {
  for (const [k, [, , w, h]] of Object.entries(_p.POS)) assert.deepEqual(SPRITES[k].slice(0, 2), [w, h], k);
  for (const [k] of MAPA_TIERRAS.objects) assert.ok(SPRITES[k], 'falta ' + k);
});

test('los adornos van solo en la Bruma', () => {
  assert.deepEqual([...new Set(flora.map(([k, x, y]) => zonaDe(x, y).k))], ['bruma']); // en la Quemada no va ninguno
  assert.ok(flora.filter(([k]) => k.startsWith('sp')).length > 20);
});
