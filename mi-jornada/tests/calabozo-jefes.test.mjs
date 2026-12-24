import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JEFES, CUADROS, barajar, focos, pensar, tiron, cuadroDe, memoriaRey, aturdirRey, SITIOS_BARRIL, dejarHueso, REY, hoyosDe, cayoEn, SITIOS_HOYO, SITIOS_MANO, SITIOS_GUARDIA} from '../lib/calabozo-jefes.mjs';
import {SITIOS_TUMBA} from '../lib/calabozo-rey.mjs';

const X0 = 24, X1 = 360, Y0 = 60, Y1 = 240, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const azarDe = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
// un calabozo de mentira: sala vacía, reloj propio y registro de todo lo que el jefe suelta
function pelea(maz, {f2 = 0, seed = 7} = {}) {
  const j = {x: 192, y: 70, r: JEFES[maz].r, hp: f2 ? 45 : 100, max: 100, st: 'entra', entrando: true, t: 0, n: 0, f2}, yo = {x: 192, y: 200}, sale = [], cola = [];
  const J = {j, yo, clock: 0, azar: azarDe(seed), chocar: (o) => { o.x = lim(o.x, X0, X1); o.y = lim(o.y, Y0, Y1); }, limX: (x) => lim(x, X0, X1), limY: (y) => lim(y, Y0, Y1), vivos: () => 0,
    despues: (ms, f) => cola.push([J.clock + ms, f])};
  for (const k of ['son', 'vfx', 'temblor', 'flota', 'nacer', 'marca', 'onda', 'charco', 'golpe', 'bala', 'tiro']) J[k] = (...a) => sale.push([k, ...a]);
  const paso = (dt = 1 / 60) => { J.clock += dt * 1000; for (let i = cola.length; i--;) if (J.clock >= cola[i][0]) cola.splice(i, 1)[0][1](); pensar(J, maz, dt); };
  return {j, yo, J, sale, paso};
}
const dataW = (f) => { const b = readFileSync(new URL('../public/jornada/calabozo/jefes/' + f, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

for (const maz of Object.keys(JEFES)) for (const f2 of [0, 1]) test(`${JEFES[maz].nombre}, fase ${f2 + 1}: usa todos sus ataques, nunca se traba ni sale de la sala`, () => {
  const Q = JEFES[maz], P = pelea(maz, {f2}), vio = {}, NOTA = 60 * 120;
  let ant = '', desde = 0;
  for (let i = 0; i < NOTA; i++) {
    P.yo.x = 192 + Math.cos(i / 150) * 110; P.yo.y = 150 + Math.sin(i / 90) * 60; P.paso();
    if (P.j.st !== ant) { ant = P.j.st; desde = P.J.clock; vio[ant] = 1; }
    assert.ok(P.J.clock - desde < 12000, `trabado en ${ant}`);
    assert.ok(P.j.x >= X0 && P.j.x <= X1 && P.j.y >= Y0 && P.j.y <= Y1 && Number.isFinite(P.j.x), `${ant} en ${P.j.x},${P.j.y}`);
    const [n, f] = cuadroDe(P.j, P.J.clock); assert.ok((Q.filas.includes(n) || n.startsWith('trono_')) && f >= 0 && f < 6 && Number.isInteger(f), `${ant}: ${n} ${f}`);
    assert.ok(!(P.j.z < 0));
  }
  for (const a of f2 ? Q.ataques2 : Q.ataques) assert.ok(vio[a], `no usó ${a}`);
  for (const [k, , , , , spr] of P.sale) if (k === 'bala' && spr) assert.ok(CUADROS[spr], spr);
});
test('la hoja y los retratos de cada jefe calzan con sus filas', () => {
  for (const Q of Object.values(JEFES)) { assert.deepEqual(dataW(Q.hoja + '.png'), [(Q.celda?.[0] || 80) * 6, (Q.celda?.[1] || 72) * Q.filas.length * 2]); assert.deepEqual(dataW(Q.hoja + '-caras.png'), [900, 160]); }
  for (const [k, n] of Object.entries(CUADROS)) assert.equal(dataW(k + '.png')[0] % n, 0, k);
});
test('baraja: salen todos antes de repetir la vuelta y nunca dos iguales seguidos', () => {
  const j = {}, l = ['a', 'b', 'c', 'd'], az = azarDe(3), s = Array.from({length: 400}, () => barajar(j, l, az));
  for (let i = 1; i < s.length; i++) assert.notEqual(s[i], s[i - 1]);
  for (const k of l) assert.equal(s.filter((x) => x === k).length, 100);
  const g = {}, dos = ['a', 'b', 'x', 'x'], t = Array.from({length: 200}, () => barajar(g, dos, az)); for (let i = 1; i < t.length; i++) assert.notEqual(t[i], t[i - 1]);
});
test('en el baile de focos siempre queda dónde pararse, y al tiempo siguiente cambia', () => {
  const a = focos(X0, X1, Y0, Y1, 0), b = focos(X0, X1, Y0, Y1, 1);
  for (const [x, y] of b) assert.ok(a.every(([p, q]) => Math.hypot(p - x, q - y) > 19 + 4 + 3), 'el foco apagado es un lugar seguro');
  assert.ok(a.length > 8 && b.length > 8);
});
test('el portón del Cabo chupa menos de lo que caminas y solo mientras aspira', () => {
  const j = {st: 'aspira', t: 0, x: 100, y: 100}, yo = {x: 160, y: 100};
  for (let c = 400; c < 1900; c += 50) { const [x, y] = tiron(j, yo, c); assert.ok(x < 0 && Math.hypot(x, y) < 72 * 0.8); }
  assert.equal(tiron(j, yo, 100), null); assert.equal(tiron(j, yo, 2100), null); assert.equal(tiron({...j, st: 'piensa'}, yo, 900), null);
});
test('el Rey se acuerda: los barriles vuelven en dos tandas y cada cuenta tiene su frase', () => {
  const dichos = new Set();
  for (let b = 0; b <= 6; b++) { const m = memoriaRey({visto: 1, b, veces: 0}); assert.equal(m.total, b); assert.ok(m.antes <= b && m.antes >= b - m.antes); assert.ok(m.intro.length <= 48 && m.apodo); dichos.add(m.intro); }
  assert.equal(dichos.size, 7); assert.ok(SITIOS_BARRIL.length >= 6);
  assert.equal(memoriaRey({visto: 0, b: 6, veces: 0}).total, 0, 'sin pasar por la bodega no hay barriles');
  assert.notEqual(memoriaRey({visto: 0, veces: 3}).intro, memoriaRey({visto: 0, veces: 0}).intro);
});
test('un barril tumba al Rey, y si anda sin cabeza primero la recupera', () => {
  const P = pelea('cripta', {f2: 1}); P.j.st = 'huesos'; P.j.entrando = false; P.j.t = P.J.clock = 1000;
  assert.ok(aturdirRey(P.j, 1000)); assert.equal(P.j.st, 'duerme'); assert.ok(P.j.abierto); assert.equal(aturdirRey(P.j, 1010), false, 'no se encadena');
  Object.assign(P.j, {st: 'cabeza', abierto: 0, t: 1000, hecho: 0}); for (let i = 0; i < 60; i++) P.paso(); assert.ok(P.j.cuerpo);
  assert.ok(aturdirRey(P.j, P.J.clock)); for (let i = 0; i < 200 && P.j.cuerpo; i++) P.paso(); assert.equal(P.j.cuerpo, null); assert.equal(P.j.st, 'duerme'); assert.equal(P.j.dura, 2200);
  assert.equal(aturdirRey({st: 'cambia'}, 0), false);
});

// ---------- la pelea del Rey ----------
const corre = (P, ms, cada) => { for (let i = 0; i < ms * 0.06; i++) { P.paso(); if (cada?.()) return true; } return false; };
function reyEn(st, o) { const P = pelea('cripta', o); Object.assign(P.j, {entrando: false, st, t: 0, hecho: 0}); return P; }
test('las manos del Rey avisan antes de salir, la primera va bajo tus pies y agarran', () => {
  const P = reyEn('manos'); assert.ok(corre(P, 900, () => P.j.palmas?.length));
  const m = P.j.palmas[0], mk = P.sale.find(([k]) => k === 'marca')?.[1]; assert.ok(Math.hypot(m.x - P.yo.x, m.y - P.yo.y) < 2); corre(P, 60);
  const aviso = P.sale.find(([k]) => k === 'marca')[1]; assert.equal(aviso.est, 'agarra'); assert.ok(aviso.dur >= 600 && m.t0 - P.J.clock > 400, String(mk));
  corre(P, 9000); assert.ok((P.j.palmas || []).length < 12, 'las manos viejas se van');
});
test('escondido en la tumba no se le puede pegar; asomado sí, y si le pegan harto se atora abierto', () => {
  const P = reyEn('tumbas'); assert.ok(corre(P, 4000, () => P.j.hoyo?.fase === 'aviso')); assert.equal(P.j.bajo, 1);
  assert.ok(corre(P, 2000, () => P.j.hoyo?.fase === 'arriba')); assert.equal(P.j.bajo, 0); P.j.hp -= 10; P.paso(); P.paso();
  assert.equal(P.j.st, 'atora'); assert.equal(P.j.abierto, 1); corre(P, 3000); assert.ok(!P.j.hoyo && !P.j.bajo && !P.j.abierto);
});
test('mientras más huesos dejas en el piso, más aguanta el trono; al romperse queda abierto', () => {
  const vida = (n) => { const P = reyEn('junta', {f2: 1}); P.j.huesos = Array.from({length: n}, (_, i) => [i + 1, 100, 100]); P.j.huesoN = n; assert.ok(corre(P, 2000, () => P.j.st === 'trono')); assert.deepEqual(P.j.huesos, []); return P; };
  const poco = vida(0), harto = vida(14); assert.ok(harto.j.trono > poco.j.trono * 2);
  harto.j.trono = 0; harto.paso(); assert.equal(harto.j.st, 'quiebra'); assert.equal(harto.j.abierto, 1); assert.ok(harto.j.huesos.length >= 5);
  const b = vida(3); assert.ok(aturdirRey(b.j, b.J.clock)); b.paso(); assert.equal(b.j.st, 'quiebra', 'un barril desarma el trono');
  const l = {}; for (let i = 0; i < 40; i++) dejarHueso(l, i, i); assert.equal(l.huesos.length, REY.huesos);
});
test('el Rey se acuerda de las otras salas: cuenta cuánto hiciste, elige lo más notable y siempre cabe en el globo', () => {
  const nada = {visto: 0, b: 0, veces: 0, r: null, a: null, w: null, z: null}, M = (o) => memoriaRey({...nada, ...o});
  assert.equal(M({}).hoyos + M({}).manos + M({}).llama, 0, 'si no pasaste por una sala, esa parte no aparece'); assert.equal(M({}).viene, null);
  assert.deepEqual([0, 1, 5, 6, 14, 32].map((r) => M({r}).hoyos), [0, 1, 1, 2, 3, 6]); assert.deepEqual([0, 1, 3, 9].map((a) => M({a}).manos), [0, 1, 3, 4]);
  assert.equal(M({r: 20, a: 1}).manos, 0, 'hoyos o manos, no las dos cosas'); assert.equal(M({r: 2, a: 4}).hoyos, 0);
  assert.equal(M({w: 6}).llama, 0, 'si despertaste a su guardia, queda solo'); assert.ok(M({w: 0}).llama > 0); assert.equal(M({z: 0}).viene, 'invocador'); assert.equal(M({z: 0}).llama, 0); assert.equal(M({z: 3}).llama, 3);
  const dichos = new Set(); for (const visto of [0, 1]) for (const b of visto ? [0, 1, 3, 6] : [0]) for (const r of [null, 0, 1, 7, 32]) for (const a of [null, 0, 1, 3, 12]) for (const w of [null, 0, 5, 8]) for (const z of [null, 0, 2, 12]) {
    const m = M({visto, b, r, a, w, z}); dichos.add(m.intro); dichos.add(m.f2); assert.ok(m.intro.length <= 50, m.intro); assert.ok(m.f2.length <= 60, m.f2); assert.ok(!/[¿~]/.test(m.intro + m.f2)); assert.ok(m.hoyos <= SITIOS_HOYO.length && m.manos <= SITIOS_MANO.length && m.llama <= SITIOS_GUARDIA.length); }
  assert.ok(dichos.size >= 18, `${dichos.size} frases`);
});
test('los hoyos no pisan tumbas ni barriles, y el panzazo al borde lo deja atorado y tapa ese hoyo', () => {
  for (const [x, y] of SITIOS_HOYO) { for (const [a, b] of SITIOS_BARRIL) assert.ok(Math.hypot(x - a, y - b) > 20); for (const [a, b] of SITIOS_TUMBA) assert.ok(Math.hypot(x - a, y - b) > 24, `${x},${y}`); }
  const mem = {hoyos: 3}, P = reyEn('salto'); P.J.hoyoRey = (x, y) => cayoEn(hoyosDe(mem, P.j.tapados), x, y); P.j.y = 180; P.yo.x = SITIOS_HOYO[1][0]; P.yo.y = SITIOS_HOYO[1][1] + 15;
  assert.ok(corre(P, 2000, () => P.j.st === 'atora')); assert.ok(P.j.abierto); assert.deepEqual(P.j.tapados, [1]); assert.equal(hoyosDe(mem, P.j.tapados).length, 2);
  assert.ok(corre(P, 4000, () => P.j.st === 'piensa')); assert.equal(P.j.hoyo, null, 'sale solo');
});
test('en la segunda fase llama a los suyos: si no viene nadie se queda plantado y abierto', () => {
  for (const [n, st] of [[0, 'duerme'], [3, 'piensa']]) { const P = reyEn('piensa', {f2: 1}); let llamo = 0; P.J.viene = () => 'invocador'; P.J.convoca = () => { llamo++; return n; }; assert.ok(corre(P, 3000, () => llamo)); corre(P, 700); assert.equal(P.j.st, st); assert.equal(!!P.j.abierto, !n); corre(P, 9000); assert.equal(llamo, 1, 'una sola vez'); }
});
