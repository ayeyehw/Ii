// La regla de los muebles, en Node: cada mueble de la casa en 3D contra el personaje de la plaza.
// Por cada plantilla con huella y en sus cuatro vistas: el modelo cabe en sus casillas; si es asiento, el asiento queda a
// la altura de su cadera y el respaldo se ve detrás de su cabeza; la cama es más larga que él; lo chico cabe en un hoyo.
import test from 'node:test'; import assert from 'node:assert/strict';
import {MUEBLES, fpOf} from '../lib/casa-core.mjs';
import {crearMueble, cargarModelos, medirMueble, INFO, PJ, CASILLA} from '../public/jornada/casa/muebles3d.js';

await cargarModelos();
const cm = (m) => Math.round(m * 100);
const conHuella = Object.keys(MUEBLES).filter((k) => MUEBLES[k].fp);
const tabla = [];

test('todo mueble con huella tiene modelo 3D', () => {
  for (const tpl of conHuella) assert.ok(INFO[tpl], tpl);
  const o = crearMueble('silla');
  assert.ok(o.grupo.isObject3D); assert.ok(o.alto > 0); assert.ok(Array.isArray(o.asientos));
});

test('cada mueble cabe en sus casillas en las cuatro vistas', () => {
  for (const tpl of conHuella) for (let dir = 0; dir < 4; dir++) {
    const m = medirMueble(tpl, dir), [ni, nj] = fpOf(tpl, dir);
    if (dir === 0) tabla.push(`${MUEBLES[tpl].name}: huella ${ni}x${nj}, modelo ${cm(m.x)} x ${cm(m.z)} cm, alto ${cm(m.y)} cm` +
      (m.asiento != null ? `, asiento ${cm(m.asiento)}` : '') + (m.respaldo != null ? `, respaldo ${cm(m.respaldo)}` : '') + (m.largo != null ? `, largo ${cm(m.largo)}` : ''));
    if (MUEBLES[tpl].muro) { assert.ok(m.x <= CASILLA, `${tpl}: ${cm(m.x)} cm de ancho en la pared`); continue; }
    assert.ok(m.x <= ni * CASILLA + 0.001 && m.z <= nj * CASILLA + 0.001, `${tpl} vista ${dir}: ${cm(m.x)} x ${cm(m.z)} cm en ${ni}x${nj} casillas`);
  }
  console.log(tabla.join('\n'));
});

test('asientos: entre 10 y 30 cm, con el respaldo detrás de la cabeza', () => {
  for (const tpl of conHuella.filter((k) => MUEBLES[k].sentar)) {
    const m = medirMueble(tpl, 0);
    assert.ok(m.asiento >= 0.10 && m.asiento <= 0.30, `${tpl}: asiento ${cm(m.asiento)} cm`);
    if (m.respaldo != null) assert.ok(m.respaldo > PJ.cuello + 0.08, `${tpl}: respaldo ${cm(m.respaldo)} cm`);
  }
  assert.equal(cm(medirMueble('silla', 0).asiento), 23, 'la silla de la demo');
});

test('la cama mide 1,10 m o más de largo', () => {
  for (const tpl of conHuella.filter((k) => /^cama/.test(k))) assert.ok(medirMueble(tpl, 0).largo >= 1.10, tpl);
});

test('la mesa tiene 40 cm de alto y lo chico cabe en cualquier hoyo', () => {
  assert.equal(cm(medirMueble('mesa', 0).y), 40);
  const hoyos = conHuella.filter((k) => MUEBLES[k].superficie).map((k) => [k, INFO[k].superficie.lado]);
  assert.ok(hoyos.length >= 5);
  for (const tpl of conHuella.filter((k) => MUEBLES[k].chico)) {
    const m = medirMueble(tpl, 0);
    for (const [mesa, lado] of hoyos) assert.ok(Math.max(m.x, m.z) <= lado, `${tpl} (${cm(Math.max(m.x, m.z))} cm) en ${mesa} (${cm(lado)} cm)`);
  }
});
