import test from 'node:test';
import assert from 'node:assert/strict';
import {generarPiso, ETAPAS, PISOS_ETAPA} from '../lib/plaza-descenso.mjs';
import {puertas, PUNTOS_PUERTA} from '../lib/plaza-salas.mjs';
import {aplicarCamino, EXTRAS} from '../lib/plaza-roguelike.mjs';
import {ESPECIALES, MUEBLES, HOJA_ESP, LEE, CORDIAL, vestirSalas} from '../lib/plaza-salas-especiales.mjs';

const MAZ = Object.keys(ESPECIALES), TIPOS = ['entrada', 'altar', 'reto', 'trato', 'rescate', 'secreta'];
// una sala suelta de ese tipo, con las puertas que se pidan
const LADO = {n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0]};
const suelta = (maz, tipo, lados, id = 0) => { const s = {id, gx: 3, gy: 3, tipo, pilares: [[1, 1]], jarrones: [], monstruos: []}; return [vestirSalas({maz, salas: [s, ...lados.map((d, i) => ({id: 10 + i, gx: 3 + LADO[d][0], gy: 3 + LADO[d][1], tipo: 'pelea', hecha: 'x'}))]}), s]; };
const R = 7, dentro = ([x, y, w, h], px, py) => px > x - R && px < x + w + R && py > y - 2 && py < y + h + 6; // igual que empujar() en el juego
const lava = (s, maz, x, y) => maz === 'infierno' && s.charcos.some((c) => x > c.x + 2 && x < c.x + 56 && y > c.y + 2 && y < c.y + 55);
function alcanza(s, maz, x0, y0) { // casillas de 6 px que se pueden pisar partiendo de ahí
  const k = (x, y) => x + ',' + y, pisa = (x, y) => x >= 26 && x <= 358 && y >= 60 && y <= 204 && !s.deco.some((q) => dentro(q.caja, x, y)) && !lava(s, maz, x, y), q0 = [Math.round(x0 / 6) * 6, Math.round(y0 / 6) * 6], v = new Set([k(...q0)]), cola = [q0];
  while (cola.length) { const [x, y] = cola.pop(); for (const [a, b] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) { const p = [x + a, y + b]; if (!v.has(k(...p)) && pisa(...p)) { v.add(k(...p)); cola.push(p); } } }
  return (x, y) => [...v].some((q) => { const [a, b] = q.split(',').map(Number); return Math.hypot(a - x, b - y) < 9; });
}
const PUERTA = {n: [192, 78], o: [44, 132], e: [340, 132], s: [192, 184]};

test('salas especiales: están las seis en cada etapa, con muebles que existen y dentro del piso', () => {
  for (const maz of MAZ) for (const t of TIPOS) { const P = ESPECIALES[maz][t]; assert.ok(P?.nom, `${maz} ${t}`);
    for (const [tipo, x, y] of [...(P.pieza ? [P.pieza] : []), ...(P.cerca || []), ...P.deco]) { assert.ok(MUEBLES[tipo], tipo); assert.ok(x >= 20 && x + MUEBLES[tipo].w <= 366, `${maz} ${t} ${tipo} se sale por el lado`); assert.ok(y + MUEBLES[tipo].h <= 206, `${maz} ${t} ${tipo} se sale por abajo`); } }
});
test('salas especiales: con cualquier puerta se llega a la pieza y a todas las puertas, y nada las tapa', () => {
  for (const maz of MAZ) for (const t of TIPOS) for (const lados of [['s'], ['n'], ['o'], ['e'], ['n', 's', 'e', 'o'], ['n', 'o']]) for (const id of [0, 1]) {
    const [, s] = suelta(maz, t, lados, id), que = `${maz} ${t} ${lados} ${id}`, llega = alcanza(s, maz, ...PUERTA[lados[0]]);
    for (const d of lados) { assert.ok(!s.deco.some((q) => dentro(q.caja, ...PUERTA[d])), `${que}: algo tapa la puerta ${d}`); assert.ok(llega(...PUERTA[d]), `${que}: no se llega a ${d}`); }
    if (s.toca) { assert.ok(llega(...s.toca), `${que}: no se llega a la pieza`); assert.ok(!s.deco.some((q) => dentro(q.caja, ...s.toca)), `${que}: la pieza no se puede tocar`); }
    if (['reto', 'rescate'].includes(t)) { assert.ok(s.entran.length >= 3, `${que}: por dónde entra la horda`); for (const p of s.entran) assert.ok(llega(...p) && !lava(s, maz, ...p), `${que}: ${p} queda encerrado`); }
    if (t === 'secreta') for (const x of [172, 192, 212]) assert.ok(llega(x, 140), `${que}: no se alcanza el premio`);
    assert.deepEqual(s.pilares, []);
  }
});
test('salas especiales: dos muebles nunca se montan uno sobre otro', () => {
  const cruza = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  for (const maz of MAZ) for (const t of TIPOS) for (const lados of [['s'], ['n']]) { const [, s] = suelta(maz, t, lados); s.deco.forEach((a, i) => s.deco.slice(i + 1).forEach((b) => assert.ok(!cruza(a.caja, b.caja), `${maz} ${t}: ${a.tipo} con ${b.tipo}`))); }
});
test('salas especiales: en los pisos de verdad ninguna queda sin vestir, tampoco después de elegir camino', () => {
  let n = 0;
  for (const maz of MAZ) for (let p = 1; p <= 4; p++) for (let i = 0; i < 25; i++) for (const cam of [null, 'mercado', 'horda']) {
    const seed = i * 7919 + 13, m = generarPiso(seed, ETAPAS.indexOf(maz) * PISOS_ETAPA + p); assert.equal(m.maz, maz); if (cam) aplicarCamino(m, cam, seed);
    for (const s of m.salas) { if (TIPOS.includes(s.tipo)) { n++; assert.ok(s.deco?.length, `${maz} ${p} ${s.tipo}`); assert.equal(!!s.pieza, ['altar', 'reto', 'trato'].includes(s.tipo)); if (s.pieza && puertas(m, s).n !== undefined) assert.ok(Math.abs(s.toca[0] - 192) > 60, 'deja libre la puerta de arriba'); } if (s.tipo === 'tienda') assert.ok(!s.pieza && !s.deco && !s.tapete); }
  }
  assert.ok(n > 2000, String(n));
  let g = 0; const piezas = new Set(); for (let p = 1; p <= 4; p++) for (let i = 0; i < 60; i++) { const m = generarPiso(i * 104729 + 7, ETAPAS.indexOf('grieta') * PISOS_ETAPA + p); for (const s of m.salas) if (['altar', 'reto', 'trato'].includes(s.tipo)) { g++; piezas.add(s.pieza); assert.ok(s.toca && s.deco.length === 1, s.tipo); } }
  assert.ok(g > 200 && piezas.size === 9, `la Grieta usa los de todas las etapas: ${[...piezas]}`);
});
test('salas especiales: textos cortos y recortes dentro de la hoja', () => {
  for (const [k, t] of Object.entries(LEE)) { assert.ok(HOJA_ESP[k], k); assert.ok(t.length <= 80, `${k}: ${t.length}`); }
  for (const t of [...Object.values(CORDIAL.entra), CORDIAL.sangre, CORDIAL.olvido, CORDIAL.no, CORDIAL.hecho]) assert.ok(t.length <= 64, t);
  assert.deepEqual(Object.keys(CORDIAL.entra), [...MAZ, 'grieta']); assert.ok(EXTRAS.includes('trato') && PUNTOS_PUERTA.length === 4);
  for (const [k, [x, y, w, h]] of Object.entries(HOJA_ESP)) assert.ok(x >= 0 && x + w <= 320 && y + h <= 427, k);
});
