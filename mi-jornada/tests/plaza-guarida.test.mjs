import test from 'node:test'; import assert from 'node:assert/strict';
import {tramoGuarida, miembrosDe, despiertan, enVista, VISTA, VECINO, trasCaida, CAIDAS_MAX, BOLA_R} from '../lib/plaza-guarida.mjs';
import {geoSala, puertas} from '../lib/plaza-salas.mjs';
import {generarPiso, semillaPiso, minPiso} from '../lib/plaza-descenso.mjs';
import {MIN_SALA, MIN_JEFE, MIN_PACK} from '../lib/plaza-calabozo.mjs';
const HUELLA_T1 = [2626354953, 2789622348, 499190718, 232967923, 2909969231]; // el tramo 1 antes del tramo 2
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
test('piso 21 es el tramo 1, el 22 el tramo 2; los pisos 23 y 24 siguen como hoy', () => {
  for (const s of [1, 77, 4242]) {
    assert.deepEqual(generarPiso(s, 21), tramoGuarida(semillaPiso(s, 21), 1));
    assert.deepEqual(generarPiso(s, 22), tramoGuarida(semillaPiso(s, 22), 2));
    for (const p of [23, 24]) assert.equal(generarPiso(s, p).larga, undefined);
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

// ---------- tramo 2: el Taller ----------
test('el tramo 1 no cambia con el tramo 2', () => {
  // huella del tramo 1 tomada antes de agregar el tramo 2
  const h = (o) => { let a = 0; for (const c of JSON.stringify(o)) a = (a * 31 + c.charCodeAt(0)) >>> 0; return a; };
  assert.deepEqual([1, 77, 4242, 9, 123456].map((s) => h(tramoGuarida(s, 1))), HUELLA_T1);
});
test('tramo 2: vestíbulo, dos pasillos, sala de pruebas y escondida', () => {
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 2), [v, p1, p2, pr, se] = m.salas;
    assert.deepEqual(m.salas.map((x) => x.tipo), ['entrada', 'pasillo', 'pasillo', 'pruebas', 'secreta']);
    assert.equal(m.mundo, 'taller'); assert.equal(m.maz, 'guarida'); assert.equal(m.larga, true); assert.equal(m.inicio, 0); assert.equal(m.jefe, 3);
    assert.deepEqual(v.fogata, [192, 104]); assert.equal(se.cofre, true); assert.equal(pr.w, 448); assert.equal(pr.h, 288);
    assert.deepEqual(puertas(m, v), {e: 1}); assert.deepEqual(puertas(m, p1), {o: 0, e: 2}); assert.deepEqual(puertas(m, p2), {o: 1, e: 3}); assert.deepEqual(puertas(m, pr), {o: 2});
    assert.ok(p1.pinchos.length && p1.troneras.length && p2.bolas.length && p2.interruptor && pr.pinchos.length && pr.troneras.length && pr.bolas.length);
  }
});
test('tramo 2: la escondida no tiene puertas y tiene su vuelta', () => {
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 2), se = m.salas[4], g = geoSala(se);
    assert.deepEqual(puertas(m, se), {});
    for (const o of m.salas) if (o !== se) assert.notEqual(Math.abs(o.gx - se.gx) + Math.abs(o.gy - se.gy), 1);
    const [x, y] = se.vuelta; assert.ok(x >= g.X0 + 20 && x <= g.X1 - 20 && y >= g.Y0 + 20 && y <= g.Y1 - 10);
  }
});
test('tramo 2: un solo teletransporte, en un pasillo, y las dos opciones salen con alguna semilla', () => {
  const donde = new Set();
  for (const s of SEMILLAS) {
    const sa = tramoGuarida(s, 2).salas, con = sa.filter((x) => x.tele);
    assert.equal(con.length, 1); assert.equal(con[0].tipo, 'pasillo'); donde.add(con[0].id);
  }
  assert.deepEqual([...donde].sort(), [1, 2]);
});
test('tramo 2: el interruptor queda más allá de todas las bolas', () => {
  for (const s of SEMILLAS) {
    const p = tramoGuarida(s, 2).salas[2];
    assert.ok(p.interruptor[0] > Math.max(...p.bolas.map((b) => b.x)) + 24, JSON.stringify(p.interruptor));
  }
});
test('tramo 2: todo cae dentro del suelo de su pieza, y lejos de las puertas', () => {
  const lejos = (px, py, x, y) => Math.hypot(px - x, py - y);
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 2);
    for (const sa of m.salas) {
      const g = geoSala(sa), ds = Object.keys(puertas(m, sa)).map((d) => g.pu[d]);
      const dentro = (x, y, w = 0, h = 0, que = '') => assert.ok(x >= g.X0 && x + w <= g.X1 && y >= g.Y0 && y + h <= g.Y1, `${sa.tipo} ${que} ${x},${y}`);
      for (const pk of sa.packs || []) for (const mb of miembrosDe(pk)) dentro(mb.x, mb.y, 0, 0, 'pack');
      for (const [x, y] of sa.pinchos || []) { dentro(x, y, 16, 16, 'pincho'); for (const d of ds) assert.ok(lejos(d.x, d.y, x + 8, y + 8) >= 40, 'pincho junto a puerta'); }
      for (const x of sa.troneras || []) assert.ok(x >= g.X0 && x + 16 <= g.X1, 'tronera');
      for (const b of sa.bolas || []) {
        assert.ok(b.x >= g.X0 + BOLA_R && b.x <= g.X1 - BOLA_R, 'bola x');
        assert.ok(Math.min(b.y0, b.y1) >= g.Y0 - 40 && Math.max(b.y0, b.y1) <= g.Y1 + 10, 'bola y');
        assert.ok(b.cada >= 1200 && b.vel > 0 && b.fase >= 0 && b.fase < b.cada);
        for (const d of ds) if (d.x > g.X0 + 4 && d.x < g.X1 - 4) assert.ok(Math.abs(d.x - b.x) >= 30, 'bola en la puerta de arriba o abajo');
      }
      for (const k of ['interruptor', 'tele', 'vuelta']) if (sa[k]) dentro(sa[k][0], sa[k][1], 0, 0, k);
      for (const [x, y] of sa.pilares) dentro(x, y, 0, 0, 'pilar');
      for (const k of ['interruptor', 'tele']) if (sa[k]) for (const [x, y] of sa.pilares) assert.ok(lejos(x, y, ...sa[k]) >= 30, `${k} junto a un pilar`);
    }
  }
});
test('tramo 2: solo turistas, escarabajos y espíritus', () => {
  for (const s of SEMILLAS) for (const sa of tramoGuarida(s, 2).salas) {
    for (const pk of sa.packs || []) { assert.match(pk.k, /^[KEF]{2,4}$/); }
    for (const k of sa.monstruos || []) assert.ok('KEF'.includes(k), k);
  }
});
test('tramo 2: misma semilla, mismo tramo; versiones y espejos cambian con la semilla', () => {
  const formas = new Set();
  for (const s of SEMILLAS) {
    const m = tramoGuarida(s, 2); assert.deepEqual(tramoGuarida(s, 2), m);
    formas.add(JSON.stringify([m.salas[1].w, m.salas[1].packs[0].y, m.salas[2].w, m.salas[2].bolas[0].y0, m.salas[3].monstruos.join('')]));
  }
  assert.ok(formas.size >= 16, `formas ${formas.size}`);
});
test('tramo 2: nadie te ve al llegar a cada pasillo', () => {
  for (const s of SEMILLAS) for (const p of tramoGuarida(s, 2).salas.filter((x) => x.tipo === 'pasillo')) {
    const g = geoSala(p), llegas = [{x: g.pu.o.x + 26, y: g.pu.o.y}];
    for (const pk of p.packs) assert.equal(enVista(miembrosDe(pk), llegas), false, JSON.stringify(pk));
    assert.ok(p.packs.length >= 3 && p.packs.length <= 5);
  }
});
test('minPiso del tramo 2: un mínimo por grupo dormido de los dos pasillos y la sala de pruebas', () => {
  for (const s of [1, 77, 4242]) { const sa = generarPiso(s, 22).salas; assert.equal(minPiso(s, 22), (sa[1].packs.length + sa[2].packs.length) * MIN_PACK + MIN_SALA); }
});
