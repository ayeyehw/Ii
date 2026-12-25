import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CAP, BOLA, bolaEn, caminoBola, mandarBola, pegarBerta, polvoraEn, pensarCapitan, ATAQUES_CAP, ATAQUES_PIE, cuadroCap, cuadroBerta, rumboDe, angulosRebota} from '../lib/calabozo-capitan.mjs';
import {CUADROS, OTROS, pensar} from '../lib/calabozo-jefes.mjs';
import {corazaJefe} from '../lib/calabozo-dureza.mjs';
import {limpio} from '../public/jornada/calabozo-red.mjs';

const X0 = 26, X1 = 358, Y0 = 60, Y1 = 204, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const azarDe = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
function pelea({hp = 100, seed = 7} = {}) {
  const j = {jefe: true, otro: 'capitan', x: 192, y: 84, r: 18, hp, max: 100, st: 'entra', entrando: true, t: 0, n: 0}, yo = {x: 192, y: 180}, sale = [], cola = [];
  const J = {j, yo, clock: 0, azar: azarDe(seed), chocar: (o, r = 0) => { o.x = lim(o.x, X0 + r * 0.6, X1 - r * 0.6); o.y = lim(o.y, Y0, Y1); }, limX: (x) => lim(x, X0 + 10, X1 - 10), limY: (y) => lim(y, Y0 + 10, Y1 - 10), despues: (ms, f) => cola.push([J.clock + ms, f])};
  for (const k of ['son', 'vfx', 'temblor', 'flota', 'marca', 'onda', 'bala', 'tiro', 'golpe', 'brillo', 'roza', 'hiere']) J[k] = (...a) => sale.push([k, J.clock, ...a]);
  const fase = () => { if (j.hp < j.max * CAP.corte && !j.f2) Object.assign(j, {f2: 1, st: 'cambia', t: J.clock, z: 0, abierto: 0, mazo: [], hecho: 0}); };
  const paso = (dt = 1 / 60) => { J.clock += dt * 1000; for (let i = cola.length; i--;) if (J.clock >= cola[i][0]) cola.splice(i, 1)[0][1](); fase(); pensar(J, 'fortaleza', dt); };
  const hasta = (f, n = 60 * 40) => { for (let i = 0; i < n; i++) { if (f()) return true; paso(); } return !!f(); };
  const listo = () => hasta(() => j.st === 'piensa'), va = (st) => { assert.ok(listo(), 'llega a pensar'); j.st = st; j.t = J.clock; j.hecho = 0; j.abierto = 0; };
  return {j, yo, J, sale, paso, hasta, listo, va};
}
const dataW = (f) => { const b = readFileSync(new URL('../public/jornada/calabozo/jefes/' + f, import.meta.url)); return [b.readUInt32BE(16) / 128, b.readUInt32BE(20) / 124]; };

test('la bala grande rebota en las murallas sin salirse, y muere al pasarse de rebotes', () => {
  const o = [1, 192, 130, 150, 0, 1000, 2, 0]; let ant = null, b = 0;
  for (let t = 1000; t < 9000; t += 16) { const p = bolaEn(o, t); if (p.fin) break; assert.ok(p.x >= BOLA.xa - 0.01 && p.x <= BOLA.xb + 0.01 && p.y >= BOLA.ya - 0.01 && p.y <= BOLA.yb + 0.01); if (ant) assert.ok(Math.hypot(p.x - ant.x, p.y - ant.y) < 4, 'sin saltos'); assert.ok(p.b >= b); b = p.b; ant = p; }
  assert.equal(b, 2); assert.ok(bolaEn(o, 60000).fin);
  const c = caminoBola([1, 100, 100, 100, 100, 0, 1, 0]); assert.ok(c.length >= 3, 'el camino que avisa: sale, rebota y termina'); for (const [x, y] of c) assert.ok(x >= BOLA.xa - 1 && x <= BOLA.xb + 1 && y >= BOLA.ya - 1 && y <= BOLA.yb + 1);
});
test('se devuelve de un golpe: si apuntas cerca del capitán, va derecho a él, y al darle lo marea', () => {
  const P = pelea(); P.listo(); Object.assign(P.j, {x: 300, y: 120, bolas: [[9, 150, 126, -60, 0, P.J.clock, 3, 0]]});
  assert.ok(mandarBola(P.J, 9, 0.2)); const o = P.j.bolas[0]; assert.equal(o[7], 1); assert.ok(Math.abs(Math.atan2(o[4], o[3]) - Math.atan2(120 - o[2], 300 - o[1])) < 0.02, 'corrige hacia el capitán'); assert.equal(mandarBola(P.J, 77, 0), false);
  assert.ok(P.hasta(() => P.j.st === 'mareado', 60 * 3)); assert.ok(P.j.abierto); assert.equal(P.j.bolas.length, 0); assert.ok(P.sale.some((s) => s[0] === 'hiere'), 'le duele');
  const Q = pelea(); Q.listo(); Object.assign(Q.j, {x: 300, y: 120, bolas: [[9, 150, 126, -60, 0, Q.J.clock, 3, 0]]}); mandarBola(Q.J, 9, Math.PI); assert.ok(Math.abs(Math.abs(Math.atan2(Q.j.bolas[0][4], Q.j.bolas[0][3])) - Math.PI) < 0.02, 'para el otro lado sale para el otro lado');
});
test('montado, las suyas no lo marean; a pie, las de Berta que ya rebotaron sí', () => {
  const P = pelea(); P.listo(); P.j.bolas = [[1, P.j.x + 30, P.j.y, -90, 0, P.J.clock, 3, 0]]; for (let i = 0; i < 50; i++) P.paso(); assert.notEqual(P.j.st, 'mareado');
  const Q = pelea({hp: 30}); Q.hasta(() => Q.j.can && Q.j.st === 'piensa'); const {j, J} = Q; j.x = 300; j.y = 130; j.bolas = [[1, 330, 130, 120, 0, J.clock, 3, 0]]; j.can.prox = J.clock + 1e6; assert.ok(Q.hasta(() => j.st === 'mareado', 200), 'rebotó en el muro y le dio'); assert.ok(Q.sale.some((s) => s[0] === 'flota' && /Berta/.test(s[2])));
});
test('la pólvora avisa antes de prender y el fuego la recorre', () => {
  const j = {pol: [100, 100, 112, 100, 124, 100], polT: 5000}; assert.equal(polvoraEn(j, 0, 4990), 0, 'todavía es polvo'); assert.equal(polvoraEn({...j, polT: 0}, 0, 4990), 0); assert.equal(polvoraEn(j, 0, 5010), 1); assert.equal(polvoraEn(j, 2, 5010), 0, 'aún no llega'); assert.equal(polvoraEn(j, 2, 5000 + CAP.reguero.corre * 2 + 10), 1); assert.equal(polvoraEn(j, 0, 5000 + CAP.reguero.dura + 10), 2, 'ya se quemó');
});
test('Berta se recalienta a golpes, descansa y vuelve', () => {
  const P = pelea({hp: 30}); P.hasta(() => P.j.can && P.j.st === 'piensa'); const {j, J} = P; for (let i = 0; i < CAP.berta.aguanta; i++) { assert.equal(j.can.st === 'humo', false); pegarBerta(J); } assert.equal(j.can.st, 'humo'); const n = P.sale.length;
  pegarBerta(J); const t0 = J.clock; assert.ok(P.hasta(() => j.can.st !== 'humo', 60 * 12)); assert.ok(J.clock - t0 > CAP.berta.humo - 50); assert.equal(j.can.g, 0); assert.ok(n);
});
for (const [hp, seed] of [[100, 7], [100, 91], [60, 7], [60, 5], [35, 33], [35, 8], [12, 5], [12, 77]]) test(`Capitán Salva con ${hp} de vida (${seed}): usa todo, no se traba y no sale de la sala`, () => {
  const P = pelea({hp, seed}), pie = hp < 40, f = hp < 40 ? (hp < 18 ? 1 : 0) : hp < 70 ? 1 : 0, lista = pie ? ATAQUES_PIE[f] : ATAQUES_CAP[f], vio = {}; let ant = '', desde = 0, abre = 0, ax = null, ay = 0, tiroB = 0;
  const [cw, ch] = dataW('capitan.png'), [bw, bh] = dataW('berta.png'), [aw, ah] = dataW('alabarda.png'); assert.ok(cw === 6 && bw === 6 && aw === 6);
  for (let i = 0; i < 60 * 120; i++) {
    P.yo.x = 192 + Math.cos(i / 150) * 140; P.yo.y = 134 + Math.sin(i / 90) * 60; P.paso(); const j = P.j, t = P.J.clock, bajo = ant === 'cambia' && j.st !== ant; if (j.st !== ant) { ant = j.st; desde = t; vio[ant] = 1; } if (j.abierto) abre = 1; assert.ok(t - desde < 9000, `trabado en ${ant}`);
    if (j.st !== 'entra') assert.ok(j.x >= X0 && j.x <= X1 && j.y >= Y0 - 1 && j.y <= Y1 + 1, `${ant}: ${j.x},${j.y}`); if (ax != null && !bajo) assert.ok(Math.hypot(j.x - ax, j.y - ay) < 11, `${ant}: salta ${Math.hypot(j.x - ax, j.y - ay)}`); ax = j.x; ay = j.y;
    const [h, fila, col] = cuadroCap(j, t); assert.ok(['capitan', 'alabarda'].includes(h)); assert.ok(fila >= 0 && fila < (h === 'capitan' ? ch : ah) && Number.isInteger(col) && col >= 0 && col < 6, `${ant}: ${h} ${fila},${col}`);
    if (j.can) { const [q, c] = cuadroBerta(j, t); assert.ok(q >= 0 && q < bh && c >= 0 && c < 6 && Number.isInteger(c)); assert.ok(j.can.x >= X0 && j.can.x <= X1 && j.can.y >= Y0 && j.can.y <= Y1); if (j.can.st === 'dispara') tiroB = 1; }
    assert.ok((j.pol || []).length <= CAP.reguero.max * 2); assert.ok((j.bolas || []).length <= 8, `${j.bolas?.length} balas grandes`); if (i % 60 === 0) assert.ok(JSON.stringify(limpio(j)).length < 2600, `la foto del grupo pesa ${JSON.stringify(limpio(j)).length}`);
  }
  for (const a of lista) assert.ok(vio[a], `no usó ${a}`); assert.ok(abre, 'siempre hay momentos para pegarle'); assert.equal(!!P.j.can, pie); if (pie) assert.ok(tiroB, 'Berta dispara sola');
  for (const [k, , , , , , spr] of P.sale) if (k === 'bala') assert.ok(CUADROS[spr], spr);
});
test('lo que pega fuerte se anuncia: entre que empieza y que pega hay tiempo de moverse', () => {
  for (const [st, hp, min] of [['carga', 100, 550], ['estocada', 30, 330], ['salto', 30, 520], ['abanico', 100, 400], ['rebota', 100, 520]]) {
    const P = pelea({hp}); P.hasta(() => (hp > 40 || P.j.can) && P.j.st === 'piensa'); if (P.j.can) P.j.can.prox = 1e9; P.j.st = st; P.j.t = P.J.clock; P.j.hecho = 0; const t0 = P.J.clock, x = P.j.x, y = P.j.y, n = P.sale.length;
    const pego = () => P.sale.slice(n).some((s) => s[0] === 'bala' || s[0] === 'golpe') || (P.j.bolas || []).length > 0 || (['carga', 'estocada'].includes(st) && Math.hypot(P.j.x - x, P.j.y - y) > 22); assert.ok(P.hasta(pego, 60 * 4), st); assert.ok(P.J.clock - t0 >= min, `${st}: ${P.J.clock - t0} ms`);
  }
});
test('el barrido pega justo donde avisa el círculo rojo: el aviso y el golpe son lo mismo', () => {
  const P = pelea({hp: 30}); P.hasta(() => P.j.can && P.j.st === 'piensa'); P.j.can.prox = 1e9; P.j.st = 'barrido'; P.j.t = P.J.clock; P.j.hecho = 0; const n = P.sale.length; let vio = 0;
  while (P.j.st === 'barrido') { P.paso(); for (const [k, t0, m] of P.sale.slice(n)) if (k === 'marca' && Math.abs(P.J.clock - t0 - m.dur) < 9) { vio++; assert.ok(Math.hypot(P.j.x - m.x, P.j.y - m.y) < 3, 'gira donde avisó'); } }
  const l = P.sale.slice(n), ms = l.filter((s) => s[0] === 'marca').map((s) => s[2]); assert.equal(ms.length, 2); assert.equal(vio, 2); for (const m of ms) { assert.equal(m.tipo, 'filo'); assert.ok(m.dano && !m.sinDano, 'duele'); assert.ok(m.dur >= 380); } assert.ok(!l.some((s) => s[0] === 'golpe'), 'no pega dos veces');
});
test('de las balas grandes, una siempre viene derecho a ti', () => { for (const hp of [100, 60]) for (const sen of [1, -1, undefined]) assert.ok(angulosRebota({hp, max: 100, sen}).includes(0), `con ${hp}`); });
test('al bajarse queda parado justo donde lo dibuja el último cuadro: al lado de Berta, no encima', () => {
  for (const seed of [3, 9]) { const P = pelea({hp: 39, seed}); P.hasta(() => P.j.st === 'cambia'); let x = 0, y = 0; P.hasta(() => { if (P.j.st === 'cambia') { x = P.j.x; y = P.j.y; } return !!P.j.can; }); assert.deepEqual([P.j.can.x, P.j.can.y], [x, y]); assert.equal(Math.abs(Math.round(P.j.x - x)), 12); assert.equal(Math.round(P.j.y - y), 8); }
});
test('hacia dónde mira: cinco direcciones y espejo', () => { assert.deepEqual(rumboDe(0), [2, false]); assert.deepEqual(rumboDe(Math.PI), [2, true]); assert.deepEqual(rumboDe(Math.PI / 2), [0, false]); assert.deepEqual(rumboDe(-Math.PI / 2), [4, false]); assert.deepEqual(rumboDe(Math.PI * 0.75), [1, true]); });
test('se baja con poca vida (40 %), y ningún golpe se salta ese momento', () => {
  assert.equal(OTROS.fortaleza.corte, CAP.corte); const j = {jefe: true, hp: 50, max: 100, corte: CAP.corte, t: 0}, d = corazaJefe(j, 45, 1000, true); assert.ok(j.hp - d < 40 && j.hp - d > 39, `queda en ${j.hp - d}`);
  const k = {jefe: true, hp: 60, max: 100, t: 0}, d2 = corazaJefe(k, 45, 1000, true); assert.ok(k.hp - d2 < 50 && k.hp - d2 > 49, 'los demás siguen cambiando a la mitad');
});
