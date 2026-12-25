import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JEFES, CUADROS, VUELTAS, BATA, pensar, cuadroDe, cuadroCan, FILAS_CAN, panEn, huesoEn, mandarHueso, fichaDe} from '../lib/calabozo-jefes.mjs';
import {orilla, vueltaDe} from '../lib/calabozo-bata.mjs';
import {elegirVueltas, limpiarVencidos, limpiarVueltas, anotarVencido, finalesDe, FINALES} from '../lib/calabozo-vueltas.mjs';

const X0 = 26, X1 = 358, Y0 = 60, Y1 = 204, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const azarDe = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const V = VUELTAS.cripta;
function pelea({f2 = 0, seed = 7, hp} = {}) {
  const j = {x: 192, y: 84, r: V.r, hp: hp ?? (f2 ? 45 : 100), max: 100, st: 'entra', entrando: true, t: 0, n: 0, f2, var: 1, hoja: V.hoja}, yo = {x: 192, y: 180}, sale = [], cola = [];
  const J = {j, yo, clock: 0, azar: azarDe(seed), chocar: (o) => { o.x = lim(o.x, X0, X1); o.y = lim(o.y, Y0, Y1); }, limX: (x) => lim(x, X0 + 12, X1 - 12), limY: (y) => lim(y, Y0 + 10, Y1 - 10), vivos: () => 0,
    despues: (ms, f) => cola.push([J.clock + ms, f])};
  for (const k of ['son', 'vfx', 'temblor', 'flota', 'nacer', 'marca', 'onda', 'charco', 'golpe', 'bala', 'tiro']) J[k] = (...a) => sale.push([k, ...a]);
  const paso = (dt = 1 / 60) => { J.clock += dt * 1000; for (let i = cola.length; i--;) if (J.clock >= cola[i][0]) cola.splice(i, 1)[0][1](); pensar(J, 'cripta', dt); };
  const hasta = (f, n = 60 * 40) => { for (let i = 0; i < n; i++) { paso(); if (f()) return true; } return false; };
  const listo = () => { while (j.st === 'entra') paso(); };
  return {j, yo, J, sale, paso, hasta, listo, va: (st) => { listo(); j.st = st; j.t = J.clock; j.hecho = 0; j.abierto = 0; j.hue = null; j.pan = []; }};
}
const dataW = (f) => { const b = readFileSync(new URL('../public/jornada/calabozo/jefes/' + f, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

for (const f2 of [0, 1]) for (const seed of [7, 91]) test(`El Rey en bata, fase ${f2 + 1} (${seed}): usa todo, nunca se traba, ni él ni Fémur salen de la sala`, () => {
  const P = pelea({f2, seed}), vio = {}, abre = {}; let ant = '', desde = 0;
  for (let i = 0; i < 60 * 150; i++) {
    P.yo.x = 192 + Math.cos(i / 150) * 130; P.yo.y = 132 + Math.sin(i / 90) * 56; P.paso(); const j = P.j, c = j.can, H = j.hue;
    if (j.st !== ant) { ant = j.st; desde = P.J.clock; vio[ant] = 1; } if (j.abierto) abre[j.st] = 1;
    assert.ok(P.J.clock - desde < 9000, `trabado en ${ant}`);
    assert.ok(j.x >= X0 - 1 && j.x <= X1 + 1 && j.y >= Y0 - 1 && j.y <= Y1 + 1 && Number.isFinite(j.x + j.y), `${ant} en ${j.x},${j.y}`);
    if (c) assert.ok(c.x >= X0 - 8 && c.x <= X1 + 8 && c.y >= Y0 - 8 && c.y <= Y1 + 8 && Number.isFinite(c.x + c.y), `Fémur en ${ant}: ${c.x},${c.y}`);
    if (H) assert.ok(H.x >= X0 && H.x <= X1 && H.y >= Y0 && H.y <= Y1);
    const [n, f] = cuadroDe(j, P.J.clock); assert.ok(V.filas.includes(n) && Number.isInteger(f) && f >= 0 && f < 6, `${ant}: ${n} ${f}`);
    if (c && !j.mont) { const [m, g] = cuadroCan(c, P.J.clock); assert.ok(FILAS_CAN.includes(m) && Number.isInteger(g) && g >= 0 && g < 6, `Fémur ${c.st}: ${m} ${g}`); }
    assert.ok(!(j.z < -1e-6), `${ant} z ${j.z}`);
  }
  for (const a of f2 ? V.ataques2 : V.ataques) assert.ok(vio[a], `no usó ${a}`);
  assert.ok(abre.enredo && abre.tumbado, 'siempre hay momentos para pegarle');
  for (const [k, , , , , spr] of P.sale) if (k === 'bala' && spr) assert.ok(CUADROS[spr], spr);
});
test('las hojas del Rey en bata y de Fémur calzan con sus filas', () => {
  assert.deepEqual(dataW('rey2.png'), [128 * 6, 116 * V.filas.length * 2]); assert.deepEqual(dataW('rey2-caras.png'), [900, 160]);
  assert.deepEqual(dataW('femur.png'), [128 * 6, 116 * FILAS_CAN.length]); assert.deepEqual(dataW('huesote.png'), [216, 36]); assert.deepEqual(dataW('pantufla.png'), [168, 28]);
  assert.equal(fichaDe('cripta', {var: 1}), V); assert.equal(fichaDe('cripta', {}), JEFES.cripta); assert.equal(fichaDe('infierno', {var: 1}), JEFES.infierno); assert.equal(fichaDe('grieta', {}), null);
});
test('si le pegas al hueso, Fémur cambia de rumbo y se lleva al Rey por delante', () => {
  const P = pelea(); P.va('busca'); P.yo.x = 310; P.yo.y = 132; P.j.x = 150; P.j.y = 132; P.j.can.x = 100; P.j.can.y = 132;
  assert.equal(mandarHueso(P.J, Math.PI), false, 'antes de que lo tire no hay hueso');
  assert.ok(P.hasta(() => P.j.hue && huesoEn(P.j.hue, P.J.clock).libre, 300), 'el hueso aterriza');
  assert.ok(mandarHueso(P.J, Math.PI), 'se le puede pegar'); assert.equal(P.j.hue.manda, 1);
  assert.ok(P.hasta(() => P.j.st !== 'busca', 400)); assert.equal(P.j.st, 'tumbado'); assert.equal(P.j.dura, BATA.busca.atropella); assert.ok(P.j.abierto);
  assert.ok(P.sale.some(([k, t]) => k === 'flota' && t === '¡Fémur!'));
  assert.ok(P.hasta(() => P.j.st === 'piensa', 400), 'se repone'); assert.equal(P.j.hue, null);
});
test('sin tocar el hueso, Fémur lo alcanza, arrastra al Rey y se queda royendo', () => {
  const P = pelea(); P.va('busca'); P.yo.x = 330; P.yo.y = 180; P.j.x = 90; P.j.y = 100; P.j.can.x = 60; P.j.can.y = 104; let tiro = 0;
  assert.ok(P.hasta(() => { if (P.j.tira) tiro = 1; return P.j.st !== 'busca'; }, 600)); assert.ok(tiro, 'lo arrastra'); assert.equal(P.j.can.st, 'roe'); assert.equal(P.j.dura, BATA.busca.roe);
  assert.equal(mandarHueso(P.J, 0), false, 'mientras lo roe no se lo quitas');
});
test('la correa barre la sala: cierra justo, se enreda y deja al Rey abierto; en la segunda fase frena y se devuelve', () => {
  let v = vueltaDe(0, 0), t = 0; while (!v.fin && t < 9000) { v = vueltaDe(t += 16, 0); assert.ok(v.k >= BATA.barre.corta - 1e-9 && v.k <= 1); } assert.ok(v.fin && Math.abs(v.g - BATA.barre.vueltas * Math.PI * 2) < 1e-6 && t > 3500 && t < 6500, `${t} ms`);
  let freno = 0, sen = new Set(), u = vueltaDe(0, 1), ant = u; t = 0; while (!u.fin && t < 12000) { u = vueltaDe(t += 16, 1); if (u.frena) freno++; sen.add(u.sen); assert.ok(Math.abs(u.g - ant.g) < 0.1, 'sin saltos'); ant = u; } assert.ok(freno > 20 && sen.size === 2);
  const P = pelea(); P.va('barre'); let tensa = 0; assert.ok(P.hasta(() => { if (P.j.tensa === 2) tensa++; return P.j.st !== 'barre'; }, 900)); assert.equal(P.j.st, 'enredo'); assert.ok(P.j.abierto && P.j.can.st === 'mareo' && tensa > 200);
  for (let g = 0; g < 6.28; g += 0.05) { const [x, y] = orilla(g); assert.ok(x >= X0 && x <= X1 && y >= Y0 && y <= Y1); }
});
test('quedarse quieto no salva de las pantuflas: todas cruzan donde estabas', () => {
  for (const [x, y] of [[290, 150], [192, 190], [90, 120], [330, 200], [215, 135]]) for (const furia of [0, 1]) {
    const {J, j, yo, paso} = pelea(furia ? {f2: 1, hp: 15} : {}); yo.x = x; yo.y = y; Object.assign(j, {st: 'pantufla', t: 0, hecho: 0, entrando: false, x: 192, y: 110, can: {x: 150, y: 128, st: 'anda', va: 0}, mont: 0, pan: []}); const cerca = new Map();
    for (let i = 0; i < 60 * 6 && j.st === 'pantufla'; i++) { paso(); for (const p of j.pan || []) { const q = panEn(p, J.clock); if (q) cerca.set(p.n, Math.min(cerca.get(p.n) ?? 999, Math.hypot(q[0] - x, q[1] - y))); } }
    assert.equal(cerca.size, (furia ? BATA.pantufla.tiros2 : BATA.pantufla.tiros).length, `lanza todas (${x},${y})`); for (const d of cerca.values()) assert.ok(d < BATA.pantufla.r + 5, `pasa a ${d.toFixed(1)} de (${x},${y})`);
  }
});
test('las pantuflas van, dan la vuelta y vuelven a él', () => {
  const p = {t0: 0, ox: 100, oy: 100, a: 0.4, s: 1, l: 180}; assert.equal(panEn(p, -1), null); assert.equal(panEn(p, BATA.pantufla.ida + 1), null);
  const [x0, y0] = panEn(p, 0), [x1, y1] = panEn(p, BATA.pantufla.ida), [mx, my] = panEn(p, BATA.pantufla.ida / 2); assert.ok(Math.hypot(x0 - 100, y0 - 100) < 1 && Math.hypot(x1 - 100, y1 - 100) < 1); assert.ok(Math.hypot(mx - 100, my - 100) > 150);
});
test('a media vida se sube a Fémur, y al frenar en seco sale volando y queda en el suelo', () => {
  const P = pelea({f2: 1}); P.listo(); P.j.st = 'cambia'; P.j.t = P.J.clock; assert.ok(P.hasta(() => P.j.mont, 400), 'se sube'); assert.ok(P.j.r > V.r, 'montado es más grande');
  P.j.st = 'carrera'; P.j.t = P.J.clock; P.j.hecho = 0; let carriles = 0; const n0 = P.sale.length;
  assert.ok(P.hasta(() => P.j.st === 'tumbado', 1200)); for (const [k, o] of P.sale.slice(n0)) if (k === 'marca' && o.tipo === 'carril') carriles++; assert.equal(carriles, BATA.carrera.pases, 'cada cruce avisa antes'); assert.equal(P.j.mont, 0); assert.equal(P.j.r, V.r); assert.ok(P.j.abierto);
  assert.ok(P.hasta(() => P.j.mont, 600), 'y se vuelve a subir');
});
test('la segunda vuelta la abre vencer al demonio: antes, el Rey es el de siempre; después el distinto hasta vencerlo, y luego a veces uno y a veces el otro', () => {
  const fin = [2, 0, 1];
  for (const v of [null, {}, {cripta: [1, 0]}, {cripta: [30, 0], catedral: [20, 0], fortaleza: [9, 0]}, {cripta: [30, 4], infierno: [1, 0]}, {cripta: [5, 0], grieta: [8, 0], guarida: [8, 0]}, {infierno: [2, 0, 1]}, {cripta: [30, 4], infierno: [9, 0]}]) assert.deepEqual(elegirVueltas(v, 5), {}, JSON.stringify(v));
  assert.equal(FINALES, 2); assert.equal(finalesDe({infierno: [1, 1]}), 2, 'cuenta igual si el último jefe era el distinto'); assert.equal(finalesDe(null), 0);
  assert.deepEqual(elegirVueltas({cripta: [2, 0], infierno: fin}, 5), {cripta: 2}); assert.deepEqual(elegirVueltas({cripta: [9, 0], infierno: [7, 0, 1]}, 77), {cripta: 2}); assert.deepEqual(elegirVueltas({cripta: [2, 0], infierno: [1, 1, 3]}, 77), {cripta: 2});
  const dos = Array.from({length: 400}, (_, i) => elegirVueltas({cripta: [2, 1], infierno: fin}, i * 7919).cripta); const v = dos.filter((x) => x === 2).length; assert.ok(v > 140 && v < 260, `${v} de 400`); assert.ok(dos.every((x) => x === 1 || x === 2));
  assert.equal(elegirVueltas({cripta: [2, 1], infierno: fin}, 123).cripta, elegirVueltas({cripta: [2, 1], infierno: fin}, 123).cripta, 'la misma semilla da lo mismo');
  assert.deepEqual(limpiarVencidos({cripta: [1, -3], x: [1, 1], fortaleza: 'no', infierno: [0, 0], '<b>': [1, 1]}), {cripta: [1, 0]}); assert.deepEqual(limpiarVencidos(null), {}); assert.deepEqual(limpiarVueltas({cripta: 2, otra: 2, fortaleza: 9}), {cripta: 2});
  assert.deepEqual(anotarVencido({}, 'cripta', 0), {cripta: [1, 0]}); assert.deepEqual(anotarVencido({cripta: [1, 0]}, 'cripta', 1), {cripta: [1, 1]});
});
test('lo que dice cabe en su cuadro', () => { assert.ok(V.intro.length <= 48 && V.f2.length <= 48 && !/[¿~]/.test(V.intro + V.f2 + V.nombre)); });
