import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {OTROS, elegirOtros, limpiarOtros} from '../lib/calabozo-otros.mjs';
import {elegirVueltas, limpiarVencidos, anotarVencido, finalesDe} from '../lib/calabozo-vueltas.mjs';
import {fichaDe, JEFES} from '../lib/calabozo-jefes.mjs';
import {createRoom, join, handle, cleanProfile} from '../lib/plaza-core.mjs';
import {minPiso, ARMA_INICIAL} from '../lib/plaza-descenso.mjs';

const ZONAS = ['cripta', 'catedral', 'fortaleza'];
test('cada zona tiene dos jefes posibles desde la primera partida y no se sabe cuál toca', () => {
  const l = Array.from({length: 400}, (_, i) => elegirOtros(i * 7919 + 3));
  for (const z of ZONAS) { const n = l.filter((x) => x[z]).length; assert.ok(n > 150 && n < 250, `${z}: ${n} de 400`); }
  assert.equal(new Set(l.map((x) => ZONAS.map((z) => x[z] || 0).join(''))).size, 8, 'una zona no decide por otra');
  assert.ok(l.every((x) => !x.infierno), 'el demonio no sale al azar'); assert.deepEqual(elegirOtros(123), elegirOtros(123), 'la misma semilla da lo mismo');
  for (const z of [...ZONAS, 'infierno']) assert.ok(OTROS[z]?.id && OTROS[z].nombre && OTROS[z].hoja, z);
});
test('en la segunda vuelta, si toca el jefe distinto de esa zona, manda él', () => {
  for (let i = 0; i < 60; i++) assert.ok(!elegirOtros(i * 31, {vj: {cripta: 2, fortaleza: 1}}).cripta);
  assert.ok(Array.from({length: 60}, (_, i) => elegirOtros(i * 31, {vj: {cripta: 1}}).cripta).some(Boolean), 'con el de siempre sí puede tocar el otro');
});
test('el demonio sale después del Chef cuando ya te pasaste los 16 pisos una vez y vas por la segunda', () => {
  assert.ok(!elegirOtros(5, {venc: {}}).infierno); assert.ok(!elegirOtros(5, {venc: {cripta: [9, 0], catedral: [9, 0], fortaleza: [9, 0]}}).infierno);
  assert.equal(elegirOtros(5, {venc: {infierno: [1, 0]}}).infierno, 1); assert.equal(elegirOtros(5, {venc: {infierno: [7, 0, 2]}}).infierno, 1, 'después de vencerlo sigue ahí al final');
});
test('la segunda vuelta la abre vencer al demonio, no pasarse el juego dos veces', () => {
  for (const v of [null, {}, {cripta: [3, 0]}, {cripta: [3, 0], infierno: [2, 0]}, {cripta: [3, 0], infierno: [40, 0]}]) assert.deepEqual(elegirVueltas(v, 5), {}, JSON.stringify(v));
  assert.deepEqual(elegirVueltas({cripta: [3, 0], infierno: [2, 0, 1]}, 5), {cripta: 2});
  for (let i = 0; i < 40; i++) assert.deepEqual(elegirVueltas({cripta: [0, 0, 2], infierno: [2, 0, 1]}, i * 7919), {cripta: 1}, 'si en la Cripta solo te tocó Don Largo, igual queda dormida');
});
test('la cuenta de quién cayó guarda al otro jefe aparte, sin contarlo como final del juego', () => {
  assert.deepEqual(anotarVencido({}, 'cripta', 2), {cripta: [0, 0, 1]}); assert.deepEqual(anotarVencido({cripta: [1, 0]}, 'cripta', 2), {cripta: [1, 0, 1]}); assert.deepEqual(anotarVencido({cripta: [1, 0, 1]}, 'cripta', 0), {cripta: [2, 0, 1]});
  assert.deepEqual(limpiarVencidos({cripta: [1, 0, 3], fortaleza: [0, 0, 2], infierno: [1, 0, -4], catedral: [0, 0, 0]}), {cripta: [1, 0, 3], fortaleza: [0, 0, 2], infierno: [1, 0]});
  assert.equal(finalesDe({infierno: [1, 0, 5]}), 1, 'vencer al demonio no cuenta como otro final');
  assert.deepEqual(limpiarOtros({cripta: 1, fortaleza: 9, infierno: 1, x: 1}), {cripta: 1, infierno: 1}); assert.deepEqual(limpiarOtros(null), {});
});
test('la ficha del jefe sale de quien está en la sala, y lo que dice cabe en su cuadro', () => {
  assert.equal(fichaDe('cripta', {otro: 'gusano'}), OTROS.cripta); assert.equal(fichaDe('catedral', {otro: 'angel'}), OTROS.catedral); assert.equal(fichaDe('cripta', {}), JEFES.cripta);
  for (const [z, q] of Object.entries(OTROS)) {
    for (const t of [q.intro, q.f2, q.nombre, ...(q.apodo ? [q.apodo] : [])]) assert.ok(t.length <= 48 && !/[¿~]/.test(t), `${z}: ${t}`);
    for (const h of [q.hoja, ...(q.sinCara ? [] : [q.hoja + '-caras']), ...q.cosas]) assert.ok(existsSync(new URL(`../public/jornada/calabozo/jefes/${h}.png`, import.meta.url)), h);
    assert.ok(q.col.fondo && q.col.borde && q.col2.fondo && q.col2.borde && q.r > 6);
  }
});

// ---------- el servidor ----------
function sala() {
  const r = createRoom(); let t = Date.UTC(2026, 11, 9, 15, 30); for (const [c, o] of [['c1', 'ana'], ['c2', 'beto']]) join(r, c, {owner: o, name: o, look: null, admin: false}, t); if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  const T = (ms) => (t += ms), f = (o = 'ana') => r.profiles.get(o), de = (o, k) => o.find((x) => x.msg?.t === k)?.msg, run = () => f().calRun;
  const parte = (jz) => { const m = de(handle(r, 'c1', {t: 'calabozo', nuevo: true}, T(5000)), 'calabozo'); if (jz) run().jz = jz; return m; };
  const etapa = (m, o = {}) => { while (run().piso % 4) handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: run().piso}, T(minPiso(m.seed, run().piso) + 100)); return de(handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, armas: [ARMA_INICIAL], bend: {}, hp: 5, ...o}, T(minPiso(m.seed, run().piso) + 100)), 'calabozoPremio'); };
  const sigue = (m) => handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, seguir: true, armas: [ARMA_INICIAL], bend: {}, hp: 5}, T(1500));
  const alFinal = (jz) => { const m = parte(jz); for (let e = 0; e < 3; e++) { etapa(m); sigue(m); } return [m, etapa(m)]; };
  return {r, T, f, de, run, parte, etapa, sigue, alFinal};
}
test('el servidor dice qué jefe toca, lo recuerda al guardar y anota al que cayó', () => {
  const Q = sala(), vistos = new Set(); for (let i = 0; i < 40; i++) { const m = Q.parte(); assert.deepEqual(m.jz, elegirOtros(m.seed)); vistos.add(!!m.jz.cripta); } assert.equal(vistos.size, 2);
  let m = Q.parte({cripta: 1}); Q.r.profiles.set('ana', cleanProfile(JSON.parse(JSON.stringify(Q.f())), 1)); assert.deepEqual(Q.run().jz, {cripta: 1});
  Q.etapa(m); assert.deepEqual(Q.f().jef, {cripta: [0, 0, 1]}); m = Q.parte({}); Q.etapa(m); assert.deepEqual(Q.f().jef, {cripta: [1, 0, 1]});
});
test('en grupo todos ven al mismo jefe', () => {
  const {r, T, de} = sala();
  for (let i = 0; i < 6; i++) { const g = de(handle(r, 'c1', {t: 'grupo', a: 'crear'}, T(5000)), 'grupo').g; handle(r, 'c2', {t: 'grupo', a: 'unir', id: g.id}, T(5000));
    const l = handle(r, 'c1', {t: 'grupo', a: 'bajar'}, T(5000)).filter((x) => x.msg?.t === 'calabozo').map((x) => x.msg); assert.equal(l.length, 2); assert.deepEqual(l[0].jz, l[1].jz); assert.deepEqual(l[0].jz, elegirOtros(l[0].seed)); for (const c of ['c1', 'c2']) handle(r, c, {t: 'grupo', a: 'salir'}, T(5000)); }
});
test('al pasarte los 16 pisos por segunda vez sale el demonio; vencerlo cuenta una vez y abre la segunda vuelta', () => {
  const Q = sala(); let [m, p] = Q.alFinal({}); assert.ok(p && !p.dem, 'la primera vez no sale'); const no = Q.de(handle(Q.r, 'c1', {t: 'calabozoDemonio', id: m.id}, Q.T(60000)), 'calabozoDemonio'); assert.ok(!no?.ok);
  handle(Q.r, 'c1', {t: 'calabozoEtapa', id: m.id, arma: ARMA_INICIAL, seguir: false}, Q.T(1500)); assert.deepEqual(Q.f().jef.infierno, [1, 0]);
  [m, p] = Q.alFinal(null); assert.equal(m.jz.infierno, 1); assert.equal(p.dem, 1, 'ahora sí'); assert.deepEqual(Q.f().jef.infierno, [2, 0]);
  assert.ok(!Q.de(handle(Q.r, 'c1', {t: 'calabozoDemonio', id: m.id}, Q.T(3000)), 'calabozoDemonio')?.ok, 'no se vence en tres segundos'); assert.deepEqual(elegirVueltas(Q.f().jef, 5), {});
  const si = Q.de(handle(Q.r, 'c1', {t: 'calabozoDemonio', id: m.id}, Q.T(60000)), 'calabozoDemonio'); assert.ok(si.ok); assert.equal(si.abre, 1); assert.deepEqual(Q.f().jef.infierno, [2, 0, 1]); assert.ok(elegirVueltas(Q.f().jef, 5).cripta, 'se abre la Cripta dormida');
  const otra = Q.de(handle(Q.r, 'c1', {t: 'calabozoDemonio', id: m.id}, Q.T(60000)), 'calabozoDemonio'); assert.ok(otra.ok); assert.deepEqual(Q.f().jef.infierno, [2, 0, 1], 'repetir el aviso no suma');
  handle(Q.r, 'c1', {t: 'calabozoEtapa', id: m.id, arma: ARMA_INICIAL, seguir: false}, Q.T(1500)); assert.equal(Q.run(), null);
  [m, p] = Q.alFinal(null); const mas = Q.de(handle(Q.r, 'c1', {t: 'calabozoDemonio', id: m.id}, Q.T(60000)), 'calabozoDemonio'); assert.ok(mas.ok && !mas.abre, 'la segunda vez ya estaba abierta'); assert.deepEqual(Q.f().jef.infierno, [3, 0, 2]);
});
test('si caes contra el demonio no pierdes lo ganado: la partida se cierra como ganada y con tu arma', () => {
  const Q = sala(); Q.f().jef = {infierno: [1, 0]}; const [m, p] = Q.alFinal(null); assert.equal(p.dem, 1);
  const fin = Q.de(handle(Q.r, 'c1', {t: 'calabozoFin', id: m.id, arma: ARMA_INICIAL}, Q.T(20000)), 'calabozoPremio'); assert.ok(fin.gano); assert.equal(fin.arma, ARMA_INICIAL); assert.equal(Q.run(), null); assert.deepEqual(Q.f().jef.infierno, [2, 0]);
});
test('si el aviso de que viene el demonio se pierde, el servidor lo repite sin pagar otra vez', () => {
  const Q = sala(); Q.f().jef = {infierno: [2, 0]}; const [m, p] = Q.alFinal(null); assert.equal(p.dem, 1); const antes = Q.f().coins;
  const otra = () => Q.de(handle(Q.r, 'c1', {t: 'calabozoEtapa', id: m.id, armas: [ARMA_INICIAL], bend: {}, hp: 5}, Q.T(1500)), 'calabozoPremio'), q = otra(); assert.equal(q.dem, 1, 'repetido también avisa'); assert.equal(Q.f().coins, antes, 'no paga dos veces');
  Q.de(handle(Q.r, 'c1', {t: 'calabozoDemonio', id: m.id}, Q.T(60000)), 'calabozoDemonio'); assert.ok(!otra().dem, 'vencido, ya no viene');
});
