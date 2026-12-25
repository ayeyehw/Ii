import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ANG, VITRALES, ATAQUES_ANG, ATAQUES_NOCHE, FILAS_ANG, pensarAngel, pegarVitral, charcos, luzDe, giroEspiral, orbita, cuadroAngel} from '../lib/calabozo-angel.mjs';
import {CUADROS, OTROS, pensar} from '../lib/calabozo-jefes.mjs';
import {limpio} from '../public/jornada/calabozo-red.mjs';

const X0 = 26, X1 = 358, Y0 = 60, Y1 = 204, lim = (v, a, b) => Math.max(a, Math.min(b, v)), DT = 1 / 60;
const azarDe = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
function pelea({hp = 100, seed = 7, vivos = () => 0} = {}) {
  const j = {jefe: true, otro: 'angel', x: 192, y: 84, r: 13, hp, max: 100, st: 'entra', entrando: true, t: 0, n: 0}, yo = {x: 192, y: 180, hp: 3}, sale = [], cola = [];
  const J = {j, yo, clock: 0, azar: azarDe(seed), vivos, chocar: (o, r = 0) => { o.x = lim(o.x, X0 + r * 0.6, X1 - r * 0.6); o.y = lim(o.y, Y0, Y1); }, limX: (x) => lim(x, X0 + 10, X1 - 10), limY: (y) => lim(y, Y0 + 10, Y1 - 10), despues: (ms, f) => cola.push([J.clock + ms, f])};
  for (const k of ['son', 'vfx', 'temblor', 'flota', 'marca', 'onda', 'bala', 'tiro', 'golpe', 'brillo', 'roza', 'hiere', 'nace', 'apaga']) J[k] = (...a) => sale.push([k, J.clock, ...a]);
  const fase = () => { if (j.hp < j.max * ANG.corte && !j.f2) Object.assign(j, {f2: 1, st: 'cambia', t: J.clock, z: 0, abierto: 0, mazo: [], hecho: 0}); };
  const paso = () => { J.clock += DT * 1000; for (let i = cola.length; i--;) if (J.clock >= cola[i][0]) cola.splice(i, 1)[0][1](); fase(); pensar(J, 'catedral', DT); };
  const hasta = (f, n = 60 * 40) => { for (let i = 0; i < n; i++) { if (f()) return true; paso(); } return !!f(); };
  const listo = () => hasta(() => j.st === 'piensa'), va = (st) => { assert.ok(listo(), 'llega a pensar'); Object.assign(j, {st, t: J.clock, hecho: 0, abierto: 0}); };
  const de = (k, n = 0) => sale.slice(n).filter((s) => s[0] === k);
  return {j, yo, J, sale, paso, hasta, listo, va, de};
}
const hoja = (() => { const b = readFileSync(new URL('../public/jornada/calabozo/jefes/angel.png', import.meta.url)); return [b.readUInt32BE(16) / 184, b.readUInt32BE(20) / 152]; })();

test('los charcos de luz: tiñen a quien los pisa, y mientras baja el rayo todavía no cuentan', () => {
  const j = {luces: [[100, 120, 1000, ANG.luz.dura, 2]]}; assert.equal(luzDe(j, 100, 120, 1000 + ANG.luz.baja * 0.5), null, 'todavía es un hilo'); assert.equal(luzDe(j, 100, 120, 1000 + ANG.luz.baja + 50), 2);
  assert.equal(luzDe(j, 100 + ANG.luz.r + 6, 120, 3000), null); assert.equal(luzDe(j, 100, 120, 1000 + ANG.luz.dura + 10), null); assert.equal(luzDe({}, 100, 120, 3000), null);
  const n = {luna: 1000, lf: 0.4}; let ax = null, ay = 0, m = 0; for (let t = 1000; t < 40000; t += 50) { const [[x, y]] = charcos(n, t); assert.ok(x > 60 && x < 324 && y > 84 && y < 190); if (ax != null) m = Math.max(m, Math.hypot(x - ax, y - ay) / 0.05); ax = x; ay = y; } assert.ok(m < 70, `la luna se pasea despacio: ${m} px/s`);
});
test('la espiral cambia de sentido, y nunca pega un salto', () => {
  let a = giroEspiral(0), s = 0, vueltas = 0; for (let t = 10; t < 5000; t += 10) { const b = giroEspiral(t), q = Math.sign(b - a); assert.ok(Math.abs(b - a) < 0.05); if (q && s && q !== s) vueltas++; if (q) s = q; a = b; } assert.ok(vueltas >= 3, `${vueltas} cambios`);
});
test('espiral: se va al centro, avisa con las alas y suelta plumas por todos lados', () => {
  const P = pelea(); P.va('espiral'); const n = P.sale.length, t0 = P.J.clock; P.hasta(() => P.de('bala', n).length > 0, 60 * 4); assert.ok(P.J.clock - t0 >= ANG.espiral.aviso, 'avisa'); assert.ok(Math.hypot(P.j.x - 192, P.j.y - 108) < 8, 'en el centro');
  P.hasta(() => P.j.st === 'piensa'); const l = P.de('bala', n), oct = new Set(l.map((s) => Math.round((((s[4] % 6.2832) + 6.2832) % 6.2832) / 0.7854) % 8)); assert.ok(l.length > 40, `${l.length} plumas`); assert.equal(oct.size, 8, 'para todos lados');
});
test('lluvia: cada pluma se ve venir, se clava y después vuelve hacia el ángel', () => {
  const P = pelea(); P.va('lluvia'); const n = P.sale.length; let filas = 0, max = 0; while (P.j.st === 'lluvia') { P.paso(); for (const f of P.j.fi || []) { assert.ok(f.length % 2 === 1 && f.length >= 9, 'varias por fila'); if (P.J.clock - f[0] < 0) filas = 1; for (let i = 1; i < f.length; i += 2) assert.ok(f[i] >= X0 && f[i] <= X1 && f[i + 1] >= Y0 && f[i + 1] <= Y1); } max = Math.max(max, (P.j.fi || []).length); }
  assert.ok(filas, 'se avisa antes de caer'); assert.equal(max, ANG.lluvia.filas[0]); const l = P.de('bala', n); assert.ok(l.length >= 18, `${l.length} vuelven`); for (const [, , x, y, a] of l) { const g = Math.atan2(P.j.y - 30 - y, P.j.x - x); assert.ok(Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 0.1, 'derecho a él'); } assert.ok(!P.j.fi?.length, 'no queda ninguna clavada');
});
test('lluvia: siempre hay una pluma donde estabas, y entre pluma y pluma cabes', () => {
  const P = pelea({seed: 31}); P.va('lluvia'); P.yo.x = 150; P.yo.y = 140; let ok = 0; while (P.j.st === 'lluvia') { const n = (P.j.fi || []).length; P.paso(); if ((P.j.fi || []).length > n) { const f = P.j.fi.at(-1); let d = 1e9; for (let i = 1; i < f.length; i += 2) { d = Math.min(d, Math.hypot(f[i] - 150, f[i + 1] - 140)); if (i > 1) assert.ok(Math.hypot(f[i] - f[i - 2], f[i + 1] - f[i - 1]) >= 30); } assert.ok(d < 3); ok++; } } assert.ok(ok >= 3);
});
test('luz: abre dos charcos; si llega primero se la toma y su ataque sale más fuerte', () => {
  const P = pelea(); P.va('luz'); P.hasta(() => (P.j.luces || []).length === 2, 200); assert.equal(P.j.luces.length, 2); const [a, b] = P.j.luces; assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 90, 'uno para cada quien');
  P.yo.x = 30; P.yo.y = 200; assert.ok(P.hasta(() => P.j.fz, 60 * 12), 'fue por la luz'); assert.ok(P.j.luces.length < 2, 'se la tomó'); const n = P.sale.length; P.hasta(() => P.de('bala', n).length > 0, 60 * 12); assert.equal(P.de('bala', n)[0][6], 'plumar', 'plumas encendidas');
});
test('luz: si estás parado en el charco, no te lo quita', () => {
  const P = pelea({seed: 12}); P.va('luz'); P.hasta(() => (P.j.luces || []).length === 2, 200); P.j.luces = [P.j.luces[0]]; const [x, y] = P.j.luces[0]; P.yo.x = x; P.yo.y = y; let n = 0; for (let i = 0; i < 60 * 6 && P.j.st !== 'vitral' && P.j.luces.length < 2; i++) { P.paso(); if (P.j.st === 'piensa') n++; assert.ok(!P.j.fz, 'la luz es tuya'); } assert.ok(n > 60, 'tuvo tiempo de ir por ella');
});
function enVitral(o) { const P = pelea(o); P.va('vitral'); assert.ok(P.hasta(() => P.j.bajo && !P.j.vi.s, 60 * 8), 'se mete y se queda quieto en uno'); return P; }
test('vitral: baila de uno a otro antes de quedarse en uno, y los santos saltan de los demás', () => {
  const P = pelea(); P.va('vitral'); const vio = new Set(); P.hasta(() => { if (P.j.bajo) vio.add(P.j.vi.k); return P.j.bajo && !P.j.vi.s; }, 60 * 8); assert.ok(vio.size >= 2, 'baila'); const n = P.sale.length, k = P.j.vi.k; P.j.vi.tk = P.J.clock; assert.ok(P.hasta(() => P.de('nace', n).length > 0, 60 * 5)); const s = P.de('nace', n)[0]; assert.equal(s[2], 's'); assert.ok(Math.abs(s[3] - VITRALES[k][0]) > 40, 'no sale del suyo'); assert.ok([0, 1, 2, 3].includes(s[5].cual));
});
test('vitral: no llena la sala de santos', () => { const P = enVitral({vivos: () => ANG.vitral.vivos}); const n = P.sale.length; for (let i = 0; i < 60 * 9 && P.j.st === 'vitral'; i++) P.paso(); assert.equal(P.de('nace', n).length, 0); });
test('vitral: el correcto lo saca y queda abierto; el equivocado suelta otro santo', () => {
  const P = enVitral({seed: 5, vivos: () => 9}), {j, J} = P, k = j.vi.k, m = (k + 1) % 4; let n = P.sale.length; for (let i = 0; i < ANG.vitral.aguanta; i++) { assert.ok(!P.de('nace', n).length); pegarVitral(J, m); } assert.equal(P.de('nace', n).length, 1, 'sale otro'); assert.equal(P.de('nace', n)[0][5].cual, j.vi.o[m], 'el que estaba pintado ahí'); assert.equal(j.st, 'vitral'); n = P.sale.length; pegarVitral(J, m); assert.equal(P.de('nace', n).length, 0, 'ya está roto');
  for (let i = 0; i < ANG.vitral.aguanta; i++) pegarVitral(J, k); assert.equal(j.st, 'cae'); assert.ok(j.abierto && !j.bajo); assert.ok(Math.hypot(j.x - VITRALES[k][0], j.y - VITRALES[k][1]) < 24); assert.ok(j.vi.fin); P.hasta(() => !j.vi, 200); assert.equal(j.vi, null, 'los vitrales suben');
});
test('vitral: mientras le pegas al correcto no se escapa, y si nadie lo encuentra sale solo', () => {
  const P = enVitral({seed: 5}), {j, J} = P, k = j.vi.k; for (let i = 0; i < 60 * 9; i++) { if (i % 40 === 0) { j.vi.m[k] = 0; pegarVitral(J, k); } P.paso(); if (j.st !== 'vitral') break; assert.equal(j.vi.k, k); }
  const Q = enVitral({seed: 9}), n = Q.sale.length, t0 = Q.J.clock; assert.ok(Q.hasta(() => Q.j.st !== 'vitral', 60 * 20)); assert.ok(Q.J.clock - t0 < ANG.vitral.tope + 1500); assert.ok(!Q.j.abierto && !Q.j.bajo); assert.ok(Q.de('bala', n).some((s) => s[6] === 'astilla'), 'sale rompiéndolo');
});
for (const [hp, seed] of [[100, 7], [100, 91], [60, 7], [60, 5], [33, 33], [33, 8], [12, 5], [12, 77]]) test(`Vitriel con ${hp} de vida (${seed}): usa todo, no se traba y no sale de la sala`, () => {
  const P = pelea({hp, seed}), noche = hp < 35, f = noche ? (hp < 17 ? 1 : 0) : hp < 70 ? 1 : 0, lista = noche ? ATAQUES_NOCHE[f] : ATAQUES_ANG[f], vio = {}; let ant = '', desde = 0, abre = 0, ax = null, ay = 0, pesa = 0; assert.deepEqual(hoja, [6, FILAS_ANG.length]);
  for (let i = 0; i < 60 * 120; i++) {
    P.yo.x = 192 + Math.cos(i / 150) * 140; P.yo.y = 134 + Math.sin(i / 90) * 60; P.paso(); const j = P.j, t = P.J.clock; if (j.st !== ant) { ant = j.st; desde = t; vio[ant] = 1; } if (j.abierto) abre = 1; assert.ok(t - desde < ANG.vitral.tope + 5000, `trabado en ${ant}`);
    if (j.st !== 'entra') assert.ok(j.x >= X0 && j.x <= X1 && j.y >= Y0 - 1 && j.y <= Y1 + 1, `${ant}: ${j.x},${j.y}`); if (ax != null && !j.bajo && !['vitral', 'cae', 'sale'].includes(ant)) assert.ok(Math.hypot(j.x - ax, j.y - ay) < 16, `${ant}: salta ${Math.hypot(j.x - ax, j.y - ay)}`); ax = j.bajo ? null : j.x; ay = j.y;
    const [fila, col] = cuadroAngel(j, t); assert.ok(Number.isInteger(fila) && fila >= 0 && fila < hoja[1] && Number.isInteger(col) && col >= 0 && col < 6, `${ant}: ${fila},${col}`); if (i % 30 === 0) pesa = Math.max(pesa, JSON.stringify(limpio(j)).length);
  }
  assert.ok(pesa < 2600, `la foto del grupo pesa ${pesa}`); for (const a of lista) assert.ok(vio[a], `no usó ${a}`); assert.ok(abre || !noche, 'de noche siempre hay momentos para pegarle'); assert.equal(!!P.j.luna, noche);
  for (const [k, , , , , , spr] of P.sale) if (k === 'bala') assert.ok(CUADROS[spr], spr); for (const [k, , kk] of P.sale) if (k === 'nace') assert.equal(kk, 's');
});
test('de noche: lo que pega se anuncia, y pisando la luna pega más fuerte', () => {
  for (const [st, min] of [['tajo', 280], ['astillas', 400], ['sombra', 600]]) {
    const P = pelea({hp: 30}); P.hasta(() => P.j.luna && P.j.st === 'piensa'); Object.assign(P.j, {st, t: P.J.clock, hecho: 0}); const t0 = P.J.clock, x = P.j.x, y = P.j.y, n = P.sale.length;
    const pego = () => P.de('bala', n).length > 0 || P.de('marca', n).some((s) => P.J.clock >= s[1] + s[2].dur) || (st === 'tajo' && Math.hypot(P.j.x - x, P.j.y - y) > 14); assert.ok(P.hasta(pego, 60 * 4), st); assert.ok(P.J.clock - t0 >= min, `${st}: ${P.J.clock - t0} ms`);
  }
  const Q = pelea({hp: 30}); Q.hasta(() => Q.j.luna && charcos(Q.j, Q.J.clock)[0][2] >= 1); const fuerza = (dentro) => { const [[lx, ly]] = charcos(Q.j, Q.J.clock); Object.assign(Q.j, {x: dentro ? lx : lx > 192 ? 50 : 330, y: dentro ? ly : 190, st: 'sombra', t: Q.J.clock, hecho: 1, t1: Q.J.clock - 1e4}); const n = Q.sale.length; Q.hasta(() => Q.de('marca', n).length > 0, 300); return Q.de('marca', n)[0][2].dano; }; assert.ok(fuerza(true) > fuerza(false));
});
test('las astillas giran a su alrededor antes de salir', () => { const j = {x: 100, y: 120}, a = orbita(j, 0, 1000, 6), b = orbita(j, 3, 1000, 6); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 20); assert.ok(Math.abs(a[0] - 100) <= ANG.astillas.radio + 1); });
test('la ficha: baja del cielo al 35 % y sus hojas existen', () => { assert.equal(OTROS.catedral.corte, ANG.corte); for (const n of OTROS.catedral.cosas) readFileSync(new URL(`../public/jornada/calabozo/jefes/${n}.png`, import.meta.url)); });
test('al quebrarse las alas los santos que quedan vuelven a ser vidrio: de noche pelea él solo', () => {
  const P = pelea(); P.listo(); const n = P.sale.length; P.j.hp = 30; P.hasta(() => P.j.luna > 0, 60 * 6); const l = P.de('apaga', n);
  assert.deepEqual(l.map((s) => s[2]), ['s'], 'una vez, y solo a los santos'); assert.ok(l[0][1] <= P.j.luna, 'antes de que empiece la noche');
});
test('si rompes el equivocado se burla debajo del vitral, donde se alcanza a leer', () => {
  const P = pelea(); P.va('vitral'); P.hasta(() => P.j.vi && P.j.vi.k >= 0 && !P.j.vi.s, 60 * 12); const mal = [0, 1, 2, 3].find((m) => m !== P.j.vi.k), n = P.sale.length; for (let i = 0; i < 3; i++) pegarVitral(P.J, mal);
  const [, , txt, x, y] = P.de('flota', n)[0]; assert.equal(txt, 'Ese no.'); assert.ok(y > VITRALES[0][1] + 8, `en el piso: y ${y}`); assert.ok(x >= 80 && x <= 304);
});
