import test from 'node:test'; import assert from 'node:assert/strict';
import {tramoGuarida, miembrosDe, despiertan, enVista, VISTA, VECINO, trasCaida, CAIDAS_MAX} from '../lib/plaza-guarida.mjs';
import {geoSala, puertas} from '../lib/plaza-salas.mjs';
import {generarPiso, semillaPiso, minPiso} from '../lib/plaza-descenso.mjs';
import {MIN_SALA, MIN_JEFE, MIN_PACK} from '../lib/plaza-calabozo.mjs';
const SEMILLAS = Array.from({length: 200}, (_, i) => i * 7919 + 1);

test('tramo 1: vestíbulo, pasillo, pelea y la Flor en fila; la escondida cuelga del pasillo', () => {
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 1), [v, p, pe, fl, se] = m.salas;
    assert.deepEqual(m.salas.map((x) => x.tipo), ['entrada', 'pasillo', 'pelea', 'semijefe', 'secreta']);
    assert.equal(m.inicio, 0); assert.equal(m.jefe, 3); assert.equal(m.larga, true); assert.equal(m.maz, 'guarida'); assert.equal(m.mundo, 'guarida');
    assert.deepEqual(puertas(m, v), {e: 1}); assert.deepEqual(puertas(m, pe), {o: 1, e: 3}); assert.deepEqual(puertas(m, fl), {o: 2});
    assert.deepEqual(puertas(m, p), {o: 0, e: 2, [se.gy < p.gy ? 'n' : 's']: 4});
    assert.equal(fl.semi, 'flor'); assert.deepEqual(v.fogata, [192, 104]); assert.equal(se.cofre, true);
  }
});
test('tramo 1: misma semilla, mismo tramo; versiones, espejos y lado de la escondida cambian con la semilla', () => {
  const formas = new Set(), lados = new Set();
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 1), [, p, pe, , se] = m.salas; assert.deepEqual(tramoGuarida(s, 1), m);
    formas.add(JSON.stringify([p.w, p.packs[0].y, pe.w, pe.hielo || pe.grietas])); lados.add(se.gy);
  }
  assert.equal(formas.size, 16, 'dos versiones por dos espejos, en el pasillo y en la pelea'); assert.deepEqual([...lados].sort(), [0, 2]);
});
test('tramo 1: el pasillo mide 3 a 4 pantallas, con 3 a 5 grupos dormidos bien adentro', () => {
  for (const s of SEMILLAS) {
    const p = tramoGuarida(s, 1).salas[1], g = geoSala(p);
    assert.ok(p.w >= 3 * 384 && p.w <= 4 * 384, `ancho ${p.w}`); assert.ok(p.packs.length >= 3 && p.packs.length <= 5);
    for (const pk of p.packs) {
      assert.ok(pk.k.length >= 2 && pk.k.length <= 4 && [...pk.k].every((k) => 'LhqE'.includes(k)), pk.k);
      assert.ok(Math.hypot(pk.x - g.pu.o.x, pk.y - g.pu.o.y) > 180, 'ningún grupo te ve al entrar');
      for (const mi of miembrosDe(pk)) assert.ok(mi.x >= g.X0 + 12 && mi.x <= g.X1 - 12 && mi.y >= g.Y0 + 12 && mi.y <= g.Y1 - 8, JSON.stringify(mi));
    }
  }
});
test('tramo 1: trampas y pilares dentro del suelo; trampas, pilares y fogata lejos de las puertas', () => {
  const lejos = (px, py, [x, y, w = 16, h = 16]) => Math.hypot(px - Math.max(x, Math.min(px, x + w)), py - Math.max(y, Math.min(py, y + h)));
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 1);
    for (const sa of m.salas) {
      const g = geoSala(sa), ds = Object.keys(puertas(m, sa)).map((d) => g.pu[d]);
      for (const [x, y] of sa.pilares) assert.ok(x >= g.X0 + 34 && x <= g.X1 - 34 && y >= g.Y0 + 30 && y <= g.Y1 - 24, `pilar ${sa.tipo} ${x},${y}`);
      for (const [x, y, w, h] of [...(sa.hielo || []), ...(sa.grietas || []).map(([x, y]) => [x, y, 16, 16])]) assert.ok(x >= g.X0 && x + w <= g.X1 && y >= g.Y0 && y + h <= g.Y1, `trampa ${sa.tipo} ${x},${y}`);
      const cosas = [...(sa.hielo || []), ...(sa.grietas || []), ...sa.pilares.map(([x, y]) => [x - 8, y - 8, 16, 16]), ...(sa.fogata ? [[sa.fogata[0] - 14, sa.fogata[1] - 14, 28, 28]] : [])];
      for (const c of cosas) for (const d of ds) assert.ok(lejos(d.x, d.y, c) >= 40, `${sa.tipo} ${JSON.stringify(c)}`);
    }
  }
});
test('piso 21 es el tramo 1; los pisos 22 a 24 siguen como hoy', () => {
  for (const s of [1, 77, 4242]) {
    assert.deepEqual(generarPiso(s, 21), tramoGuarida(semillaPiso(s, 21), 1));
    for (const p of [22, 23, 24]) assert.equal(generarPiso(s, p).larga, undefined);
  }
});
test('minPiso del tramo 1: la pelea, un mínimo por grupo dormido y la Flor', () => {
  assert.equal(MIN_PACK, 3000);
  for (const s of [1, 77, 4242]) assert.equal(minPiso(s, 21), MIN_SALA + generarPiso(s, 21).salas[1].packs.length * MIN_PACK + MIN_JEFE);
});
test('grupos dormidos: despierta el tocado y sus vecinos en cadena, no los lejanos', () => {
  const packs = [{x: 0, y: 0}, {x: 150, y: 0}, {x: 300, y: 50}, {x: 700, y: 0}];
  assert.deepEqual([...despiertan(packs, new Set(), [0])].sort(), [0, 1, 2]);
  assert.deepEqual([...despiertan(packs, new Set(), [3])], [3]);
  assert.deepEqual([...despiertan(packs, new Set([3]), [])], [3]);
  assert.equal(VECINO, 200);
});
test('grupos dormidos: la vista alcanza 150 px', () => {
  const m = [{x: 0, y: 0}, {x: 40, y: 0}];
  assert.equal(enVista(m, [{x: 189, y: 0}]), true); assert.equal(enVista(m, [{x: 191, y: 0}]), false);
  assert.equal(enVista(m, [{x: 999, y: 0}, {x: -100, y: 0}]), true); assert.equal(VISTA, 150);
});
test('grupos dormidos: nadie te ve al llegar al pasillo, y cada versión tiene una pareja de vecinos', () => {
  const parejas = new Map();
  for (const s of SEMILLAS) {
    const p = tramoGuarida(s, 1).salas[1], g = geoSala(p), llegas = [{x: g.pu.o.x + 26, y: g.pu.o.y}];
    for (const pk of p.packs) assert.equal(enVista(miembrosDe(pk), llegas), false, JSON.stringify(pk));
    parejas.set(p.w, p.packs.flatMap((a, i) => p.packs.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.y - b.y) <= VECINO)).length);
  }
  assert.deepEqual([...parejas.values()], [1, 1]);
});
test('caídas: tres se perdonan y la cuarta cierra la vuelta', () => {
  assert.equal(CAIDAS_MAX, 3);
  assert.deepEqual(trasCaida(0), {caidas: 1, fin: false}); assert.deepEqual(trasCaida(2), {caidas: 3, fin: false});
  assert.deepEqual(trasCaida(3), {caidas: 4, fin: true});
});
