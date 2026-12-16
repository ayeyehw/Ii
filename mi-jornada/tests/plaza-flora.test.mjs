import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPA_TIERRAS, zonaDe} from '../lib/plaza-tierras.mjs';
import {SPRITES} from '../lib/plaza-maps.mjs';
import {_p, es} from '../public/jornada/plaza-flora.js';

const flora = MAPA_TIERRAS.objects.filter(([k]) => es(k));

test('cada adorno de prototipo tiene su cuadro y su tamaño en el mapa', () => {
  for (const [k, [, , w, h]] of Object.entries(_p.POS)) assert.deepEqual(SPRITES[k].slice(0, 2), [w, h], k);
  assert.deepEqual(SPRITES.brasaViva.slice(0, 2), [_p.FUEGO[2], _p.FUEGO[3]]);
  for (const [k] of MAPA_TIERRAS.objects) assert.ok(SPRITES[k], 'falta ' + k);
});

test('la Quemada y la Bruma tienen sus adornos, y cada uno en su bioma', () => {
  const zonas = new Set(flora.map(([k, x, y]) => (k.startsWith('sp') ? 'bruma' : 'quemada') + '=' + zonaDe(x, y).k));
  assert.deepEqual([...zonas].sort(), ['bruma=bruma', 'quemada=quemada']);
  assert.ok(flora.filter(([k]) => k.startsWith('vm') || k === 'brasaViva').length > 30);
  assert.ok(flora.filter(([k]) => k.startsWith('sp')).length > 20);
});
