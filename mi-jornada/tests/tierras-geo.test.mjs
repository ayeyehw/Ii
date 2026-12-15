// La geografía de las Tierras Calladas: el terreno que se pisa y el que no, los puentes y los caminos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TW, TH, PORTON, LLEGADA, SPAWN, PUENTES, SUELO, sueloEn, pisable, distCamino, biomaEn, biomaCelda, ZONA_IDS}
  from '../lib/tierras-geo.mjs';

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

test('cada mazmorra queda en su bioma', () => {
  assert.equal(biomaEn(430, 390).k, 'bruma');
  assert.equal(biomaEn(2750, 300).k, 'quemada');
  assert.equal(biomaEn(2790, 1690).k, 'ruinas');
  assert.equal(biomaEn(360, 2050).k, 'cementerio');
});

test('el cruce y el puente del sur son pradera; el puente de la bruma une pradera y bruma', () => {
  assert.equal(biomaEn(1660, 1350).k, 'pradera');
  const lados = (b) => {
    const s = b.largo / 2 + 20;
    return [biomaEn(b.x + b.dx * s, b.y + b.dy * s).k, biomaEn(b.x - b.dx * s, b.y - b.dy * s).k].sort();
  };
  const sur = PUENTES.find((b) => b.y > 1500), bru = PUENTES.find((b) => b.y < 1500);
  assert.deepEqual(lados(sur), ['pradera', 'pradera']);
  assert.deepEqual(lados(bru), ['bruma', 'pradera']);
});

test('las afueras rodean el portón', () => {
  assert.deepEqual(biomaEn(1600, 2250), {k: 'afueras', tier: 0});
  assert.equal(biomaEn(1600, 2300).k, 'afueras');
});

test('el peligro sigue las etapas del calabozo', () => {
  const t = (x, y) => biomaEn(x, y).tier;
  assert.equal(t(360, 2050), 2);
  assert.equal(t(430, 390), 3);
  assert.equal(t(2790, 1690), 3);
  assert.equal(t(2750, 300), 4);
  assert.equal(t(1660, 1350), 1);
  assert.deepEqual(biomaEn(1000, 1100), {k: 'bruma', tier: 2});
  assert.deepEqual(biomaEn(2000, 900), {k: 'quemada', tier: 3});
});

test('la tierra quemada queda detrás de la cresta y el río alto separa la bruma', () => {
  for (const [x, y] of [[1800, 450], [2600, 800], [1700, 900]]) assert.equal(biomaEn(x, y).k, 'quemada', `${x},${y}`);
  assert.equal(biomaEn(1700, 1200).k, 'pradera');
  assert.equal(biomaEn(1290, 700).k, 'bruma');
});

test('sin islotes de bioma: cada región conectada sobre tierra firme tiene al menos 40 celdas', () => {
  const W = 200, H = 150, firme = (i, j) => pisable(i * 16 + 8, j * 16 + 8);
  const visto = new Uint8Array(W * H), chicas = [];
  for (let k0 = 0; k0 < W * H; k0++) {
    const i0 = k0 % W, j0 = (k0 - i0) / W;
    if (visto[k0] || !firme(i0, j0)) continue;
    const z = biomaCelda(i0, j0), cola = [k0];
    visto[k0] = 1;
    for (let q = 0; q < cola.length; q++) {
      const k = cola[q], i = k % W, j = (k - i) / W;
      for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) {
        const n = b * W + a;
        if (a < 0 || b < 0 || a >= W || b >= H || visto[n] || !firme(a, b) || biomaCelda(a, b) !== z) continue;
        visto[n] = 1;
        cola.push(n);
      }
    }
    if (cola.length < 40) chicas.push(`${ZONA_IDS[z]} en ${i0 * 16},${j0 * 16}: ${cola.length}`);
  }
  assert.deepEqual(chicas, []);
});
