// Cada bendición tiene su ícono, distinto a los demás, con el color de su familia.
import test from 'node:test'; import assert from 'node:assert/strict';
import {BENDICIONES, FAMILIAS} from '../lib/plaza-bendiciones.mjs';
import {icono, CON_ICONO, MEDALLA, LADO_ICONO} from '../public/jornada/calabozo-iconos.mjs';
test('íconos: uno por bendición, sin sobrantes ni repetidos', () => {
  assert.deepEqual([...CON_ICONO].sort(), Object.keys(BENDICIONES).sort());
  const vistos = new Set(CON_ICONO.map((k) => icono(k, null, true).join())); assert.equal(vistos.size, CON_ICONO.length);
});
test('íconos: medalla de su familia y el dibujo cabe dentro', () => {
  for (const f of Object.keys(FAMILIAS)) assert.ok(MEDALLA[f], f);
  for (const k of CON_ICONO) { const p = icono(k, BENDICIONES[k].fam), s = icono(k, null, true); assert.equal(p.length, LADO_ICONO ** 2); assert.ok(p.includes(MEDALLA[BENDICIONES[k].fam][1]), k);
    s.forEach((h, i) => { const x = i % LADO_ICONO, y = Math.floor(i / LADO_ICONO); if (h) assert.ok(x > 1 && y > 1 && x < LADO_ICONO - 2 && y < LADO_ICONO - 2, `${k} ${x},${y}`); }); }
});
