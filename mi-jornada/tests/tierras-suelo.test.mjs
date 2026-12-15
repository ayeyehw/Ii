import test from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync, statSync} from 'node:fs';
const med = (f) => { const b = readFileSync(new URL('../public/jornada/plaza/' + f, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
test('el suelo de las Tierras mide lo que mide el mundo y no pesa de más', () => {
  assert.deepEqual(med('suelo-tierras.png'), [3200, 2400]); assert.deepEqual(med('mapa-tierras.png'), [400, 300]);
  assert.ok(statSync(new URL('../public/jornada/plaza/suelo-tierras.png', import.meta.url)).size <= 3.5 * 1024 * 1024);
});
