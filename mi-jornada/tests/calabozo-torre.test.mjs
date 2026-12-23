import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TORRE, PLANOS, COLS, FILAS, celdasDe, lugar, levantar, bajar, botar, enPie, urge, filaDesfile, finDesfile, pegaDesfile, tapa, HOJA} from '../lib/calabozo-torre.mjs';
import {tiron, pensar, cuadroDe} from '../lib/calabozo-jefes.mjs';

const X0 = 26, X1 = 358, Y0 = 60, Y1 = 204;
test('ningún plano encierra a nadie: con r 6 se llega de cualquier lugar libre a cualquier otro', () => {
  PLANOS.forEach((p, n) => {
    assert.equal(p.length, FILAS); for (const f of p) assert.equal(f.length, COLS, `plano ${n}: ${f}`);
    const muros = [...celdasDe(n)].map(lugar), libre = (x, y) => !muros.some(([a, b]) => x > a - 6 && x < a + 22 && y > b - 2 && y < b + 22), w = Math.floor((X1 - X0) / 2) + 1, h = Math.floor((Y1 - Y0) / 2) + 1;
    const l = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) l.push(libre(X0 + i * 2, Y0 + j * 2) ? 1 : 0);
    const total = l.reduce((a, b) => a + b, 0), pila = [l.indexOf(1)]; l[pila[0]] = 0; let vistos = 1;
    while (pila.length) { const c = pila.pop(), i = c % w; for (const q of [i ? c - 1 : -1, i < w - 1 ? c + 1 : -1, c - w, c + w]) if (l[q] === 1) { l[q] = 0; vistos++; pila.push(q); } }
    assert.equal(vistos, total, `plano ${n}: hay un rincón cerrado`);
  });
});
test('levanta murallas cuando faltan y cambia de plano cuando ya se conocen', () => {
  const j = {x: 192, y: 96}; assert.equal(urge(j), 'muralla'); levantar(j, 0, 1000); const todas = enPie(j).length;
  for (let i = 0; i < TORRE.cada; i++) assert.equal(urge(j), null); assert.equal(urge(j), 'muralla');
  levantar(j, 1, 2000); for (const c of [...celdasDe(1)].slice(0, 12)) botar(j, c); botar(j, 0); assert.equal(urge(j), 'muralla'); assert.ok(todas > 20);
  levantar(j, 1, 3000); j.desfiles = [{}]; assert.equal(urge(j), null); j.desfiles = []; bajar(j, 4000); assert.equal(enPie(j).length, 0);
});
test('el desfile cruza toda la sala, deja un hueco por donde se pasa y dura lo que dice', () => {
  for (const d of [{t0: 0, eje: 'x', dir: 1, hueco: 3}, {t0: 0, eje: 'x', dir: -1, hueco: 0}, {t0: 0, eje: 'y', dir: 1, hueco: 6}]) {
    const m = finDesfile(d) / 2 + TORRE.desfile.aviso / 2, [, a] = [0, filaDesfile(d, m)[0]], hx = d.eje === 'x' ? a[0] + 8 : 24 + (d.hueco + 2.5) * 16, hy = d.eje === 'x' ? 64 + (d.hueco + 1.5) * 16 : a[1] + 8;
    assert.equal(pegaDesfile(d, m, hx, hy), false); assert.equal(pegaDesfile(d, 300, 40, 100), false, 'durante el aviso no pega');
    let pego = false; for (let t = 0; t < finDesfile(d); t += 20) pego ||= pegaDesfile(d, t, d.eje === 'x' ? 192 : 40, d.eje === 'x' ? (d.hueco > 4 ? 70 : 196) : 130); assert.ok(pego);
    const f = filaDesfile(d, finDesfile(d)); assert.ok(d.eje === 'x' ? Math.abs(f[0][0] - (d.dir > 0 ? 348 : 20)) < 2 : f[0][1] > 190);
  }
});
test('detrás de una muralla el portón no te chupa', () => {
  const j = {x: 192, y: 100, st: 'aspira', t: 0}, yo = {x: 192, y: 190}; assert.ok(tiron(j, yo, 1000)); assert.equal(tiron(j, yo, 1000, [[184, 140, 16, 16]]), null); assert.ok(tiron(j, yo, 1000, [[230, 140, 16, 16]]));
  assert.equal(tapa([[184, 92, 16, 16]], 192, 190, 192, 100), true);
});
test('la pelea levanta el laberinto, en la segunda fase lo hace desfilar, y la hoja de murallas calza', () => {
  for (const f2 of [0, 1]) {
    const j = {x: 192, y: 84, r: 16, hp: f2 ? 45 : 100, max: 100, st: 'piensa', t: 0, n: 0, f2}, yo = {x: 100, y: 180}, cola = []; let s = 5; const vio = {};
    const J = {j, yo, clock: 0, azar: () => (s = (s * 16807) % 2147483647) / 2147483647, chocar: (o) => { o.x = Math.max(X0, Math.min(X1, o.x)); o.y = Math.max(Y0, Math.min(Y1, o.y)); }, limX: (x) => x, limY: (y) => y, despues: (ms, f) => cola.push([J.clock + ms, f]), tumba: (x, y, r) => { for (const c of enPie(j)) { const [a, b] = lugar(c); if (Math.hypot(a + 8 - x, b + 8 - y) < r) botar(j, c); } }, traga: () => 0};
    for (const k of ['son', 'vfx', 'temblor', 'marca', 'onda', 'golpe', 'bala']) J[k] = () => {};
    for (let i = 0; i < 60 * 90; i++) { J.clock += 1000 / 60; for (let q = cola.length; q--;) if (J.clock >= cola[q][0]) cola.splice(q, 1)[0][1](); pensar(J, 'fortaleza', 1 / 60); vio[j.st] = 1; if (j.obra?.p >= 0) vio['p' + j.obra.p] = 1; if (j.desfiles?.length) vio.fila = 1; cuadroDe(j, J.clock); }
    assert.ok(vio.muralla); assert.ok(Object.keys(vio).filter((k) => /^p\d/.test(k)).length >= 3); assert.equal(!!vio.fila, !!f2);
  }
  const b = readFileSync(new URL('../public/jornada/calabozo/jefes/muralla.png', import.meta.url)); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [HOJA.w * 16, HOJA.h * 4]);
});
