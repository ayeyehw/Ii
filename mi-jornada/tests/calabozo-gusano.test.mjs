import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GUS, pensarGusano, cuerpo, traza, enTraza, rotaLapida, ATAQUES_GUS, FILAS_GUS, cuadroGus, rumbo} from '../lib/calabozo-gusano.mjs';
import {OTROS, CUADROS, pensar} from '../lib/calabozo-jefes.mjs';
import {limpio} from '../public/jornada/calabozo-red.mjs';

const X0 = 26, X1 = 358, Y0 = 60, Y1 = 204, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const azarDe = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
export function pelea({hp = 100, seed = 7} = {}) {
  const j = {jefe: true, otro: 'gusano', x: 192, y: 84, r: 12, hp, max: 100, st: 'entra', entrando: true, t: 0, n: 0}, yo = {x: 192, y: 180}, sale = [], cola = [];
  const J = {j, yo, clock: 0, azar: azarDe(seed), chocar: (o) => { o.x = lim(o.x, X0, X1); o.y = lim(o.y, Y0, Y1); }, limX: (x) => lim(x, X0 + 12, X1 - 12), limY: (y) => lim(y, Y0 + 10, Y1 - 10), despues: (ms, f) => cola.push([J.clock + ms, f])};
  for (const k of ['son', 'vfx', 'temblor', 'flota', 'marca', 'onda', 'bala', 'tiro', 'golpe', 'brillo']) J[k] = (...a) => sale.push([k, J.clock, ...a]);
  const fase = () => { if (j.hp < j.max / 2 && !j.f2) Object.assign(j, {f2: 1, st: 'cambia', t: J.clock, abierto: 0, mazo: [], hecho: 0}); };
  const paso = (dt = 1 / 60) => { J.clock += dt * 1000; for (let i = cola.length; i--;) if (J.clock >= cola[i][0]) cola.splice(i, 1)[0][1](); fase(); pensar(J, 'cripta', dt); };
  const hasta = (f, n = 60 * 40) => { for (let i = 0; i < n; i++) { if (f()) return true; paso(); } return !!f(); };
  const listo = () => hasta(() => j.st === 'piensa'), va = (st) => { assert.ok(listo(), 'llega a pensar'); j.st = st; j.t = J.clock; j.hecho = 0; j.abierto = 0; };
  return {j, yo, J, sale, paso, hasta, listo, va, cu: () => cuerpo(j, J.clock)};
}
const dataW = (f) => { const b = readFileSync(new URL('../public/jornada/calabozo/jefes/' + f, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('el camino dobla suave: sin saltos, sin puntas y con el largo de verdad', () => {
  const p = [36, 78, 0, 60, 78, 0, 84, 78, 0, 84, 102, 0, 84, 126, 0, 108, 126, 0], T = traza(p); let a = enTraza(T, 0);
  for (let s = 1; s <= T.l; s++) { const b = enTraza(T, s), d = Math.hypot(b.x - a.x, b.y - a.y); assert.ok(d > 0.9 && d < 1.01, `en ${s}: ${d}`); const g = Math.abs(Math.atan2(Math.sin(b.a - a.a), Math.cos(b.a - a.a))); assert.ok(g < 0.5, `gira ${g} en ${s}`); a = b; }
  const U = traza([36, 78, 0, 60, 78, 1, 200, 150, 0, 224, 150, 0]); assert.equal(enTraza(U, 24 + GUS.tunel / 2).bajo, 1); assert.equal(enTraza(U, 10).bajo, 0); assert.deepEqual([enTraza(U, 24 + GUS.tunel + 0.01).x | 0, enTraza(U, 24 + GUS.tunel + 0.01).bajo], [200, 0]);
});
for (const [hp, seed] of [[100, 7], [100, 91], [45, 7], [45, 33], [20, 5], [20, 77]]) test(`Don Largo con ${hp} de vida (${seed}): usa todo, no se traba, no se corta y no sale de la sala`, () => {
  const P = pelea({hp, seed}), f = hp < 25 ? 2 : hp < 50 ? 1 : 0, vio = {}; let ant = '', desde = 0, antes = null, abre = 0, maxLap = 0;
  for (let i = 0; i < 60 * 150; i++) {
    P.yo.x = 192 + Math.cos(i / 150) * 140; P.yo.y = 134 + Math.sin(i / 90) * 60; P.paso(); const j = P.j, C = P.cu();
    if (j.st !== ant) { ant = j.st; desde = P.J.clock; vio[ant] = 1; } if (j.abierto) abre = 1; assert.ok(P.J.clock - desde < 9500, `trabado en ${ant}`);
    for (const o of C) { assert.ok(Number.isFinite(o.x + o.y + o.a)); if (o.h >= 1) continue; if (j.st !== 'entra') assert.ok(o.x >= X0 - 2 && o.x <= X1 + 2 && o.y >= Y0 - 2 && o.y <= Y1 + 2, `${ant}: ${o.k} en ${o.x},${o.y}`);
      const [fila, col] = cuadroGus(j, o, P.J.clock); assert.ok(fila >= 0 && fila < 40 && Number.isInteger(col) && col >= 0 && col < 7, `${ant}: ${o.k} ${fila},${col}`);
      const b = antes?.find((q) => q.g === o.g && q.i === o.i && q.k === o.k); if (b && b.h < 0.6 && o.h < 0.6) assert.ok(Math.hypot(b.x - o.x, b.y - o.y) < 7, `${ant}: ${o.k} salta de ${b.x},${b.y} a ${o.x},${o.y}`); }
    for (const l of j.lap || []) assert.ok(l[1] >= X0 + 6 && l[1] <= X1 - 6 && l[2] >= Y0 + 8 && l[2] <= Y1); maxLap = Math.max(maxLap, (j.lap || []).length); antes = C;
    for (let q = (j.lap || []).length; q--;) if (i % 500 === 499 && q === 0) rotaLapida(P.J, j.lap[0][0]); // alguien rompe una de vez en cuando
  }
  for (const a of ATAQUES_GUS[f]) assert.ok(vio[a], `no usó ${a}`); assert.ok(abre, 'siempre hay momentos para pegarle'); assert.ok(maxLap >= 3 && maxLap <= GUS.maxLap[f] + 6, `${maxLap} lápidas`);
  for (const [k, , , , , , spr] of P.sale) if (k === 'bala') assert.ok(CUADROS[spr], spr); assert.equal(!!P.j.g0, hp >= 25); assert.equal(!!P.j.g1, hp < 50);
});
test('las hojas calzan con las filas y todos los rumbos tienen dibujo', () => {
  assert.deepEqual(dataW('gusano.png'), [80 * 7, 80 * 42]); assert.deepEqual(dataW('lapidas.png'), [48 * 4, 56 * 4]); assert.equal(FILAS_GUS.length, 8); assert.deepEqual(dataW('gusano-caras.png'), [900, 160]);
  assert.deepEqual(rumbo(Math.PI / 2), [0, false]); assert.deepEqual(rumbo(0), [2, false]); assert.deepEqual(rumbo(Math.PI), [2, true]); assert.deepEqual(rumbo(-Math.PI / 2), [4, false]); assert.deepEqual(rumbo(Math.PI * 3 / 4), [1, true]);
  assert.equal(OTROS.cripta.id, 'gusano');
});
test('deja lápidas detrás, el camino las rodea y no las pone encima de quien juega', () => {
  const P = pelea(); P.listo(); let puestas = 0;
  for (let i = 0; i < 60 * 40; i++) { const n = P.j.lap.length; if (P.j.st === 'piensa') P.j.t = P.J.clock; P.paso(); if (P.j.lap.length > n || (P.j.lap.length && P.j.lap.at(-1)[4] === P.J.clock)) { puestas++; const l = P.j.lap.at(-1); assert.ok(Math.hypot(l[1] - P.yo.x, l[2] - P.yo.y) > 24); }
    const h = P.cu()[0]; if (h.h < 0.2) for (const l of P.j.lap) if (P.J.clock - l[4] > 900) assert.ok(Math.hypot(l[1] - h.x, l[2] - 4 - h.y) > 11, `la cabeza pisa la lápida ${l}`); }
  assert.ok(puestas >= 5, `${puestas} lápidas`);
});
test('a media vida se parte en dos: del ataúd sale Don Corto, y al final queda él con los dos sombreros', () => {
  const P = pelea(); P.listo(); assert.equal(P.cu().length, 10); P.j.hp = 49; P.paso(); assert.ok(P.hasta(() => P.j.st === 'piensa', 400)); let C = P.cu();
  assert.deepEqual([C.filter((o) => o.g === 0).length, C.filter((o) => o.g === 1).length], [5, 6]); assert.equal(C.find((o) => o.g === 1).k, 'cab2');
  for (let i = 0; i < 400; i++) P.paso(); C = P.cu(); const a = C.find((o) => o.g === 0), b = C.find((o) => o.g === 1); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 5, 'cada uno va por su lado');
  P.j.hp = 24; assert.ok(P.hasta(() => P.j.f3, 60)); assert.ok(P.hasta(() => P.j.st === 'piensa', 400)); C = P.cu(); assert.ok(C.every((o) => o.g === 1)); assert.equal(C[0].k, 'cab3'); assert.ok(P.j.res?.p.length === 15, 'queda dónde se desarmó Don Largo');
});
test('sale por una lápida que tiembla; si la rompes antes, sale mareado y recibe más', () => {
  for (const rompe of [0, 1]) { const P = pelea(); P.listo(); P.j.lap = [[90, 252, 154, 0, -5000, 0]]; P.yo.x = 280; P.yo.y = 160; P.va('entierra'); P.j.lap = [[90, 252, 154, 0, -5000, 0]];
    assert.ok(P.hasta(() => P.j.lap.some((l) => l[0] === 90 && l[5]), 900), 'la lápida avisa'); assert.ok(P.cu().every((o) => o.h >= 1), 'está todo bajo tierra');
    if (rompe) { assert.ok(rotaLapida(P.J, 90)); assert.ok(!P.j.lap.some((l) => l[0] === 90)); }
    assert.ok(P.hasta(() => P.j.abierto, 900)); const {dura} = P.j; assert.equal(dura, rompe ? GUS.cava.mareo : GUS.cava.sacude); assert.ok(!P.j.lap.some((l) => l[0] === 90), 'la lápida se fue'); const h = P.cu()[0]; assert.ok(Math.hypot(h.x - 252, h.y - 150) < 60); }
});
test('te mide: hace un anillo alrededor tuyo, con un hueco para salir', () => {
  const P = pelea(); P.yo.x = 150; P.yo.y = 130; P.va('mide'); let mejor = null;
  assert.ok(P.hasta(() => { const C = P.cu().filter((o) => o.h < 1); if (P.j.cinta) { const g = C.map((o) => Math.atan2(o.y - P.yo.y, o.x - P.yo.x)).sort((a, b) => a - b), hueco = Math.max(...g.map((x, i) => (i ? x - g[i - 1] : x - g.at(-1) + Math.PI * 2))), d = Math.min(...C.map((o) => Math.hypot(o.x - P.yo.x, o.y - P.yo.y))); if (!mejor || hueco < mejor.hueco) mejor = {hueco, d}; } return P.j.st !== 'mide'; }, 900));
  assert.ok(mejor.hueco < 2.4 && mejor.hueco > 0.75, `hueco ${mejor.hueco}`); assert.ok(mejor.d > 15, `pasa a ${mejor.d}`); assert.equal(P.j.cinta, null);
});
test('los epitafios disparan desde las lápidas y las costillas en ola, de a dos lados', () => {
  const P = pelea(); P.va('epitafios'); P.j.lap = [[1, 100, 100, 0, -5000, 0], [2, 280, 180, 1, -5000, 0]]; const n = P.sale.length; assert.ok(P.hasta(() => P.j.st !== 'epitafios', 400)); const b = P.sale.slice(n).filter(([k]) => k === 'bala');
  assert.ok(b.filter(([, , x]) => x === 100).length >= 4 && b.filter(([, , x]) => x === 280).length >= 4);
  const Q = pelea(); Q.va('costillas'); const m = Q.sale.length; Q.hasta(() => Q.j.st !== 'costillas', 400); const c = Q.sale.slice(m).filter(([k]) => k === 'bala'), t = [...new Set(c.map((x) => Math.round(x[1])))]; assert.equal(c.length, 18); assert.ok(t.length >= 8, 'en ola, no todas juntas');
});
test('lo que viaja en la foto del grupo basta para dibujarlo igual en las demás pantallas', () => {
  for (const hp of [100, 40]) { const P = pelea({hp}); P.listo(); for (let i = 0; i < 900; i++) { P.paso(); if (i % 60) continue; const otro = JSON.parse(JSON.stringify(limpio(P.j))), A = P.cu(), B = cuerpo(otro, P.J.clock); assert.equal(A.length, B.length); A.forEach((o, k) => assert.ok(o.h >= 1 || Math.hypot(o.x - B[k].x, o.y - B[k].y) < 1.2, `${o.k} ${o.x},${o.y} / ${B[k].x},${B[k].y}`)); assert.ok(JSON.stringify(limpio(P.j)).length < 1500); } }
});
test('al presentarse desfila entero y la cabeza queda arriba, donde el diálogo no la tapa', () => {
  const P = pelea(); assert.ok(P.hasta(() => P.j.entrando === false || (P.j.g0 && P.j.g0.v === 0), 60 * 12)); const C = P.cu(), h = C.find((o) => o.i === 0);
  assert.ok(h.y <= 104, `la cabeza en y ${h.y}`); assert.ok(h.x > 180 && h.x < 216, `la cabeza en x ${h.x}`); assert.ok(C.every((o) => o.h < 0.6), 'todas las piezas ya salieron');
});
test('lo que grita al quedar solo se lee entero aunque esté contra un muro', () => {
  const P = pelea({hp: 45}); P.listo(); P.j.hp = 20; P.hasta(() => P.sale.some((o) => o[0] === 'flota' && /sombrero/.test(o[2]))); const f = P.sale.find((o) => o[0] === 'flota' && /sombrero/.test(o[2])); assert.ok(f && f[3] >= 80 && f[3] <= 304, `en x ${f?.[3]}`);
});
