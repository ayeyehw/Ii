// Bendiciones del calabozo: 1 de 3 cartas, niveles hasta 3 y combinaciones.
import test from 'node:test'; import assert from 'node:assert/strict';
import {BENDICIONES, COMBOS, BEND_MAX, ofrecerBend, tomarBend, valorBend, cartaBend, combosDe, fuerzaBend, vidaBend, sirveBend, parDe, FAMILIAS, familiasDe, pactosDe, TRANS_N} from '../lib/plaza-bendiciones.mjs';
const rng = (s = 1) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

test('bendiciones: hay 48 y siete combinaciones', () => {
  assert.equal(Object.keys(BENDICIONES).length, 48);
  assert.equal(Object.keys(COMBOS).length, 9);
  for (const c of Object.values(COMBOS)) assert.ok(c.par.flat().every((k) => BENDICIONES[k]));
  for (const [k, b] of Object.entries(BENDICIONES)) { assert.equal(b.v.length, BEND_MAX, k); for (let n = 1; n <= 3; n++) assert.ok(b.txt(b.v[n - 1], n).length > 5); }
});
test('bendiciones: tres cartas distintas y nunca una que ya está al máximo', () => {
  const r = rng(7);
  for (let i = 0; i < 50; i++) { const c = ofrecerBend(r, {}); assert.equal(c.length, 3); assert.equal(new Set(c).size, 3); }
  const casi = Object.fromEntries(Object.keys(BENDICIONES).map((k) => [k, 3])); casi.filo = 2;
  assert.deepEqual(ofrecerBend(r, casi), ['filo']);
});
test('bendiciones: repetida sube de nivel hasta 3 y el valor crece', () => {
  const t = {};
  assert.equal(valorBend(t, 'filo'), 0);
  tomarBend(t, 'filo'); assert.equal(valorBend(t, 'filo'), 0.1);
  tomarBend(t, 'filo'); tomarBend(t, 'filo'); assert.equal(valorBend(t, 'filo'), 0.25);
  assert.equal(tomarBend(t, 'filo'), null); assert.equal(t.filo, 3);
  assert.equal(cartaBend({}, 'tormenta').nivel, 1);
  assert.match(cartaBend({tormenta: 1}, 'tormenta').txt, /12 golpes/);
});
test('bendiciones: juntar un par abre la combinación una sola vez', () => {
  const t = {};
  assert.equal(tomarBend(t, 'brasas').combo, null);
  assert.equal(cartaBend(t, 'tormenta').combo, 'tempestad');
  assert.equal(tomarBend(t, 'tormenta').combo, 'tempestad');
  assert.equal(tomarBend(t, 'tormenta').combo, null);
  assert.deepEqual(combosDe(t), ['tempestad']);
  assert.equal(cartaBend(t, 'brasas').combo, null);
});

// Todas las combinaciones de 4 elecciones (lo más que da una mazmorra: altares + élites), de cerca y de lejos,
// con crítico normal y con crítico al máximo: con la vida extra de los monstruos, nunca más de +45 % de poder real.
test('balance: ninguna mezcla de 4 bendiciones fulmina a los monstruos', () => {
  const K = Object.keys(BENDICIONES); let peor = 0;
  const rec = (t, i, quedan) => {
    if (!quedan) { for (const lejos of [false, true]) for (const cd of [1.5, 3]) peor = Math.max(peor, fuerzaBend(t, lejos, cd) / vidaBend(t, lejos, cd)); return; }
    for (let j = i; j < K.length; j++) { if ((t[K[j]] || 0) >= BEND_MAX) continue; t[K[j]] = (t[K[j]] || 0) + 1; rec(t, j, quedan - 1); if (!--t[K[j]]) delete t[K[j]]; }
  };
  rec({}, 0, 4);
  assert.ok(peor <= 1.45, `peor mezcla: ${peor.toFixed(2)}`);
});
test('balance: cada bendición de ataque se nota, y las de defensa no endurecen la mazmorra', () => {
  for (const k of ['filo', 'tormenta', 'eco', 'rebote']) { const t = {[k]: 1}, lejos = k === 'rebote', neta = fuerzaBend(t, lejos) / vidaBend(t, lejos); assert.ok(neta >= 1.04 && neta <= 1.2, `${k}: ${neta.toFixed(3)}`); }
  for (const k of ['cristal', 'hueso', 'sed', 'espinas', 'iman', 'pies']) assert.equal(vidaBend({[k]: 3}), 1, k);
  assert.ok(vidaBend({filo: 2, tormenta: 1}) > 1.05);
});

test('la bendición del jefe sube dos niveles de una vez, sin pasar del máximo', () => {
  const t = {};
  assert.equal(cartaBend(t, 'filo', 2).nivel, 2);
  assert.equal(tomarBend(t, 'filo', 2).nivel, 2);
  assert.equal(cartaBend(t, 'filo', 2).nivel, 3);
  assert.equal(tomarBend(t, 'filo', 2).nivel, 3);
  assert.equal(tomarBend(t, 'filo', 2), null);
  assert.equal(tomarBend({}, 'eco').nivel, 1);
});

test('familias: cada una tiene al menos 3 bendiciones y 3 distintas te transforman una sola vez', () => {
  for (const f of Object.keys(FAMILIAS)) assert.ok(Object.values(BENDICIONES).filter((b) => b.fam === f).length >= TRANS_N, f);
  for (const b of Object.values(BENDICIONES)) assert.ok(!b.fam || FAMILIAS[b.fam], b.nom);
  const t = {};
  assert.equal(tomarBend(t, 'brasas').trans, null);
  assert.equal(tomarBend(t, 'halo').trans, null);
  assert.equal(tomarBend(t, 'halo').trans, null); // subir de nivel no cuenta como otra distinta
  assert.equal(cartaBend(t, 'polvora').trans, 'fuego');
  assert.equal(tomarBend(t, 'polvora').trans, 'fuego');
  assert.deepEqual(familiasDe(t), ['fuego']);
  assert.equal(tomarBend(t, 'ceniza').trans, null);
});
test('pactos: la carta avisa que cuesta un corazón solo la primera vez', () => {
  const t = {};
  assert.equal(cartaBend(t, 'alborde').pacto, true);
  assert.equal(tomarBend(t, 'alborde').pacto, true);
  assert.equal(cartaBend(t, 'alborde').pacto, false);
  assert.equal(tomarBend(t, 'alborde').pacto, false);
  tomarBend(t, 'sangria'); assert.equal(pactosDe(t), 2);
  assert.equal(cartaBend({}, 'filo').pacto, false);
});
test('ofrecer: las raras y los pactos salen menos que las comunes', () => {
  const r = rng(11), n = {};
  for (let i = 0; i < 4000; i++) for (const k of ofrecerBend(r, {})) n[k] = (n[k] || 0) + 1;
  assert.ok(n.segunda < n.filo * 0.6, `segunda ${n.segunda} filo ${n.filo}`);
  assert.ok(n.alborde < n.filo * 0.8);
  assert.equal(Object.keys(n).length, 48);
});

test('ofrecer: no salen cartas que a tus armas no les hacen nada', () => {
  const r = rng(5);
  for (let i = 0; i < 600; i++) { const c = ofrecerBend(r, {}, {fams: ['espada', 'martillo']}); assert.equal(c.length, 3); assert.ok(!c.includes('rebote')); }
  for (let i = 0; i < 600; i++) for (const k of ofrecerBend(r, {}, {fams: ['arco']})) assert.ok(!['desvio', 'caraacara'].includes(k), k);
  assert.ok(sirveBend('rebote', ['espada', 'arco'])); assert.ok(sirveBend('rebote', []));
});
test('ofrecer: con algo ya tomado siempre hay una carta que conecta, y la primera vez una que se ve puesta', () => {
  const r = rng(9), t = {brasas: 1};
  for (let i = 0; i < 400; i++) {
    const c = ofrecerBend(r, t, {fams: ['espada']}); assert.equal(new Set(c).size, 3);
    assert.ok(c.some((k) => BENDICIONES[k].fam === 'fuego' || cartaBend(t, k).combo), c.join());
    assert.ok(ofrecerBend(r, {}, {fams: ['espada'], ver: ['halo', 'veneno']}).some((k) => k === 'halo' || k === 'veneno'));
  }
});
test('toda bendición es de una familia y el elemento del arma cuenta como una pieza', () => {
  for (const [k, b] of Object.entries(BENDICIONES)) assert.ok(FAMILIAS[b.fam], k);
  const t = {brasas: 1, halo: 1};
  assert.deepEqual(familiasDe(t), []); assert.deepEqual(familiasDe(t, 'fuego'), ['fuego']); assert.deepEqual(familiasDe(t, 'hielo'), []);
  assert.equal(cartaBend({brasas: 1}, 'halo', 1, 'fuego').trans, 'fuego');
  assert.equal(tomarBend({brasas: 1}, 'halo', 1, 'fuego').trans, 'fuego');
});
test('combinaciones: una pieza puede ser cualquiera de una lista', () => {
  const t = {halo: 1};
  assert.equal(cartaBend(t, 'veneno').combo, 'estallido'); assert.equal(tomarBend(t, 'veneno').combo, 'estallido');
  assert.deepEqual(parDe(COMBOS.estallido, t), ['veneno', 'halo']); assert.equal(tomarBend(t, 'brasas').combo, null);
});

test('las de espada solo salen si llevas una espada, y tajo con estela se combinan', () => {
  const r = rng(3), E = ['tajo', 'estela', 'reflejo', 'danza'], vistas = new Set();
  for (let i = 0; i < 800; i++) {
    for (const k of ofrecerBend(r, {}, {fams: ['martillo', 'arco']})) assert.ok(!E.includes(k), k);
    for (const k of ofrecerBend(r, {}, {fams: ['arco', 'espada']})) vistas.add(k);
  }
  for (const k of E) assert.ok(vistas.has(k), k);
  assert.equal(cartaBend({tajo: 1}, 'estela').combo, 'medialuna'); assert.equal(cartaBend({veneno: 1}, 'estela').combo, 'estallido');
});
test('Mecha y Boche: se abren con sus dos partes y no antes', () => {
  assert.ok(combosDe({telarana: 1, halo: 1}).includes('mecha')); assert.ok(!combosDe({telarana: 1, tormenta: 1}).includes('mecha'));
  assert.ok(combosDe({campanazo: 1, caraacara: 1}).includes('boche')); assert.ok(combosDe({espanto: 2, caraacara: 1}).includes('boche')); assert.ok(!combosDe({espanto: 1, campanazo: 1}).includes('boche'));
});
