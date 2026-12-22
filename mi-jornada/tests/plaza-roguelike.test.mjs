import test from 'node:test';
import assert from 'node:assert/strict';
import {generarPiso, armaTienda, armasPosibles, armaValida, minPiso, semillaPiso} from '../lib/plaza-descenso.mjs';
import {EXTRAS, CAMINOS, ofertaCaminos, aplicarCamino, esDesvio, precios} from '../lib/plaza-roguelike.mjs';
import {vecinos} from '../lib/plaza-salas.mjs';

const cada = (fn) => { for (let p = 1; p <= 20; p++) for (let s = 1; s <= 60; s++) fn(generarPiso(s * 101, p), p, s * 101); };
test('cada piso trae 1 o 2 salas optativas distintas, siempre como desvío', () => {
  const cuenta = {}; cada((m, p) => {
    const x = m.salas.filter((s) => EXTRAS.includes(s.tipo)); assert.ok(x.length >= 1 && x.length <= 2, `piso ${p}: ${x.length}`);
    assert.equal(new Set(x.map((s) => s.tipo)).size, x.length);
    for (const s of x) { assert.ok(esDesvio(m, s)); assert.ok(!['jefe', 'portal', 'secreta'].includes(vecinos(m, s)[0].tipo)); assert.equal(s.monstruos.length, 0); cuenta[s.tipo] = (cuenta[s.tipo] || 0) + 1; if (s.tipo === 'reto') assert.ok(s.reto.length >= 6); }
    if (p % 4 === 0) assert.ok(x.some((s) => s.tipo === 'tienda'), 'antes del jefe hay tienda');
    m.salas.forEach((s, i) => assert.equal(s.id, i));
  });
  for (const t of EXTRAS) assert.ok(cuenta[t] > 100, t);
});
test('la Guarida larga queda igual: sin salas optativas ni tienda', () => { for (let p = 21; p <= 24; p++) { assert.ok(!generarPiso(5, p).salas.some((s) => EXTRAS.includes(s.tipo))); assert.equal(armaTienda(5, p), null); } });
test('el arma de la tienda se puede llevar a la plaza y es siempre la misma', () => {
  for (let p = 1; p <= 20; p++) { const id = armaTienda(77, p); assert.equal(id, armaTienda(77, p)); assert.ok(armasPosibles(77, p).has(id)); assert.ok(armaValida(77, p, id)); }
});
test('las salas optativas no suben el tiempo mínimo que revisa el servidor', () => {
  cada((m, p, s) => { const sin = m.salas.filter((x) => ['pelea', 'elite', 'portal'].includes(x.tipo)).length; assert.ok(minPiso(s, p) >= sin * 6000 && minPiso(s, p) <= sin * 6000 + 5000); });
});
test('tres caminos: uno tranquilo y dos con riesgo, todos distintos', () => {
  const vistos = new Set(); for (let s = 0; s < 300; s++) { const o = ofertaCaminos(s); assert.equal(new Set(o).size, 3); assert.deepEqual(o.map((k) => !!CAMINOS[k].riesgo), [false, true, true]); assert.deepEqual(o, ofertaCaminos(s)); o.forEach((k) => vistos.add(k)); }
  assert.equal(vistos.size, Object.keys(CAMINOS).length);
});
test('cada camino cumple lo que promete', () => {
  for (let p = 2; p <= 16; p++) for (let s = 1; s <= 30; s++) {
    if (p % 4 === 1) continue; const sem = semillaPiso(s, p), de = (k) => aplicarCamino(generarPiso(s, p), k, sem), base = generarPiso(s, p), n = (m, t) => m.salas.filter((x) => x.tipo === t).length, mon = (m) => m.salas.reduce((a, x) => a + x.monstruos.length, 0);
    assert.ok(mon(de('horda')) >= mon(base) * 1.35);
    assert.equal(n(de('caceria'), 'elite'), n(base, 'elite') + Math.min(2, n(base, 'pelea')));
    assert.ok(n(de('mercado'), 'tienda') === 1); assert.deepEqual(de('calma'), base); assert.deepEqual(de('horda'), de('horda'));
  }
});
test('precios: el corazón es lo más barato y la feria cuesta la mitad', () => {
  for (const i of [12, 14, 24, 31]) { const a = precios(i), b = precios(i, true); assert.ok(a.cora < a.bend && a.bend < a.arma && a.bend <= i); for (const k in a) assert.ok(b[k] <= Math.ceil(a[k] / 2) && b[k] >= 2); }
});
