import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PIEZA, mundoPieza, nivelPincho, estadoPilar, hoyosPieza, muretePieza, rajaPieza, pinchosPieza} from '../public/jornada/calabozo-piezas.js';

const png = readFileSync(new URL('../public/jornada/calabozo/piezas.png', import.meta.url)), W = png.readUInt32BE(16), H = png.readUInt32BE(20);
const papel = () => { const l = []; return {l, drawImage: (...a) => l.push(a), save() {}, restore() {}, translate() {}, scale() {}, fillRect() {}}; };

test('piezas: cada mundo tiene todas sus piezas y caben en la hoja', () => {
  for (const w of 'cfki') for (const n of ['pil-W0', 'pil-W1', 'pil-W2', 'pin-W0', 'pin-W3', 'los-W00', 'los-W12', 'hoy-W3', 'ori-Wo1', 'ori-Ws1', 'mur-W', 'ped-W', 'tro-W', 'gri-Wn2', 'gri-Wo2', 'gri-Ws2', 'cas-W2']) assert.ok(PIEZA[n.replace('W', w)], n + w);
  for (const [n, [x, y, w, h]] of Object.entries(PIEZA)) assert.ok(x + w <= W && y + h <= H, n);
  assert.equal(mundoPieza('catedral'), 'k'); assert.equal(mundoPieza('grieta'), 'f');
});
test('piezas: las puntas están arriba cuando pegan y escondidas al empezar y al terminar', () => {
  assert.equal(nivelPincho({f: 0, fila: 272}), 0); assert.equal(nivelPincho({f: 1, fila: 272}), 1); assert.equal(nivelPincho({f: 7, fila: 272}), 3); assert.equal(nivelPincho({f: 7, fila: 256}), 0);
});
test('piezas: el pilar es siempre el mismo en el mismo lugar', () => { assert.equal(estadoPilar(124, 118), estadoPilar(124, 118)); assert.ok([0, 1, 2].includes(estadoPilar(64, 147))); });
test('piezas: el borde de piedra del hoyo va solo donde no hay otro hoyo encima', () => {
  const c = papel(); hoyosPieza(c, null, 'c', [[32, 64, 32, 32]]); const muro = c.l.filter((a) => a[3] === 16 && a[4] === 16);
  const base = new Set([0, 1, 2, 3].map((v) => PIEZA['hoy-c' + v][1])); for (const a of muro) assert.equal(base.has(a[2]), a[6] === 64);
  const d = papel(); hoyosPieza(d, null, 'c', [[32, 64, 16, 16], [32, 80, 16, 16]]); assert.equal(d.l.filter((a) => a[3] === 16 && a[4] === 16 && base.has(a[2])).length, 1);
});
test('piezas: el murete cubre todo su largo, el muro rajado aguanta golpes de más y las puntas de atrás van primero', () => {
  const c = papel(); muretePieza(c, null, 'f', 48, 80, 96, 1); assert.deepEqual(c.l.map((a) => a[5]), [48, 64, 80, 96, 112, 128]);
  const z = papel(); muretePieza(z, null, 'f', 48, 80, 96, 0); assert.equal(z.l.length, 0);
  assert.doesNotThrow(() => rajaPieza(papel(), null, 'i', 'n', 192, 384, 224, 9));
  const p = papel(); pinchosPieza(p, null, 'c', [[0, 96, 0], [0, 80, 0]], () => ({f: 7, fila: 272})); assert.ok(p.l[0][6] < p.l[1][6]);
});
