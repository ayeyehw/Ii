// La geografía de las Tierras Calladas: el terreno que se pisa y el que no, los puentes y los caminos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TW, TH, PORTON, LLEGADA, SPAWN, PUENTES, SUELO, sueloEn, pisable, distCamino} from '../lib/tierras-geo.mjs';

const no = (x, y) => assert.ok(!pisable(x, y), `${x},${y} no debería pisarse (${sueloEn(x, y)})`);
const si = (x, y) => assert.ok(pisable(x, y), `${x},${y} debería pisarse (${sueloEn(x, y)})`);

test('el mundo mide 3200×2400 y el portón queda en la muralla sur', () => {
  assert.equal(TW, 3200);
  assert.equal(TH, 2400);
  si(PORTON.x + 18, PORTON.y + 8);
  si(...LLEGADA);
  si(...SPAWN);
  no(800, 2380);
  no(1600, 2385);
  assert.equal(sueloEn(800, 2380), SUELO.MURO);
});

test('el agua, la roca, la lava, la muralla y el bosque del oeste no se pisan', () => {
  for (const [x, y] of [[2550, 1850], [3150, 1500], [1345, 780], [2050, 1720]]) {
    no(x, y);
    assert.ok([SUELO.AGUA, SUELO.HONDA].includes(sueloEn(x, y)), `${x},${y} debería ser agua`);
  }
  for (const [x, y] of [[1560, 1020], [2350, 1060], [1420, 800], [1600, 40], [1000, 60]]) {
    no(x, y);
    assert.equal(sueloEn(x, y), SUELO.ROCA, `${x},${y} debería ser roca`);
  }
  for (const [x, y] of [[2680, 560], [3150, 200]]) {
    no(x, y);
    assert.equal(sueloEn(x, y), SUELO.LAVA, `${x},${y} debería ser lava`);
  }
  no(40, 1200);
  assert.equal(sueloEn(40, 1200), SUELO.BOSQUE);
});

test('los puentes, la calzada, la isla, el cruce y el paso del humo se pisan', () => {
  assert.equal(PUENTES.length, 2);
  for (const [ax, ay] of [[1230, 1250], [1640, 1735]]) {
    const b = PUENTES.find((p) => Math.sqrt((p.x - ax) * (p.x - ax) + (p.y - ay) * (p.y - ay)) <= 30);
    assert.ok(b, `puente cerca de ${ax},${ay}`);
    si(b.x, b.y);
    assert.equal(sueloEn(b.x, b.y), SUELO.PUENTE);
  }
  si(2532, 1615);
  assert.equal(sueloEn(2532, 1615), SUELO.CALZADA);
  si(2790, 1760);
  si(1660, 1350);
  si(1955, 990);
});

test('los caminos se saben de lejos', () => {
  assert.ok(distCamino(1660, 1350) < 4);
  assert.ok(distCamino(2000, 2300) > 100);
});

test('la geografía solo usa matemática exacta (igual en el servidor y en el iPhone)', () => {
  const src = readFileSync(new URL('../lib/tierras-geo.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /Math\.(sin|cos|tan|atan2?|hypot|exp|log\w*|pow)\b/);
  assert.doesNotMatch(src, /\*\*/);
});
