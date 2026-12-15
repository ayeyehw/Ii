// El descenso en el servidor: abrir, seguir, avanzar de piso, pagar al terminar etapa o al morir.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, today, cleanProfile} from '../lib/plaza-core.mjs';
import {minPiso, ofertaCofre, armasPosibles, ARMA_INICIAL} from '../lib/plaza-descenso.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {RANGO_Q} from '../lib/plaza-botin.mjs';

const DIA = Date.UTC(2026, 11, 9, 15, 30);
function sala() {
  const r = createRoom(); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, DIA);
  if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  let t = DIA;
  const T = (ms = 0) => (t += ms), f = () => r.profiles.get('ana'), run = () => f().calRun;
  const msg = (out, k) => out.find((o) => o.msg?.t === k)?.msg;
  const abrir = (extra = {}) => msg(handle(r, 'c1', {t: 'calabozo', ...extra}, T(2000)), 'calabozo');
  // cruza los portales hasta llegar al piso `hasta`, cada uno con un tiempo creíble
  const avanzar = (m, hasta) => { while (run().piso < hasta) { const p = run().piso; handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: p}, T(minPiso(m.seed, p) + 100)); if (run().piso === p) throw new Error('no avanzó del ' + p); } };
  const etapa = (m, extra) => msg(handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, ...extra}, T(minPiso(m.seed, run().piso) + 100)), 'calabozoPremio');
  return {r, T, f, run, msg, abrir, avanzar, etapa};
}

test('descenso: abre en piso 1 con el arma inicial, sin pedir nivel', () => {
  const {abrir} = sala(), m = abrir();
  assert.equal(m.piso, 1); assert.deepEqual(m.armas, [ARMA_INICIAL]); assert.deepEqual(m.bend, {}); assert.equal(m.hp, null);
});
test('descenso: calabozoPiso rechaza rápido, fuera de orden y repetido', () => {
  const {r, T, run, abrir} = sala(), m = abrir();
  handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 1}, T(500)); assert.equal(run().piso, 1, 'muy rápido');
  handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 2}, T(minPiso(m.seed, 1))); assert.equal(run().piso, 1, 'saltarse un piso sin el tiempo de los dos');
  handle(r, 'c1', {t: 'calabozoPiso', id: 'otro', piso: 1}, T(10)); assert.equal(run().piso, 1, 'otro id');
  handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 1}, T(10)); assert.equal(run().piso, 2);
  handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 1}, T(900000)); assert.equal(run().piso, 2, 'repetido');
  handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, seguir: true}, T(900000)); assert.equal(run().etapa, 0, 'el jefe solo en el piso 4');
});
test('descenso: terminar etapa paga, guarda y sigue; cerrar y volver retoma al inicio de la etapa', () => {
  const {r, T, f, run, msg, abrir, avanzar, etapa} = sala(), m = abrir(), c0 = f().coins;
  avanzar(m, 4);
  const cof = ofertaCofre(m.seed, 2)[0].id;
  const pr = etapa(m, {seguir: true, armas: [ARMA_INICIAL, cof, 'hx001'], bend: {nada: 2}, hp: 6});
  assert.equal(pr.sigue, true); assert.ok(pr.coins > 0); assert.equal(pr.cristales, 2); assert.ok(pr.xp > 0);
  assert.equal(f().coins, c0 + pr.coins); assert.equal(f().cristales, 2);
  assert.deepEqual(run().guardado, {armas: [ARMA_INICIAL, cof], bend: {}, hp: 6});
  assert.equal(run().piso, 5); assert.equal(run().etapa, 1);
  avanzar(m, 6); T(60000); // juega un rato y cierra la app
  assert.equal(msg(handle(r, 'c1', {t: 'calabozo'}, T(5000)), 'calabozoGuardada').etapa, 1);
  const re = msg(handle(r, 'c1', {t: 'calabozo', seguir: true}, T(5000)), 'calabozo');
  assert.equal(re.piso, 5); assert.equal(re.hp, 6); assert.deepEqual(re.armas, [ARMA_INICIAL, cof]); assert.equal(re.id, m.id);
  assert.ok(run().jugadoMs > minPiso(m.seed, 5), 'el tramo abandonado igual cuenta');
  // la partida guardada sobrevive al guardado del perfil
  assert.deepEqual(cleanProfile(JSON.parse(JSON.stringify(f()))).calRun, run());
});
test('descenso: arma inventada o sobre el tope en la retirada no se entrega', () => {
  const {r, f, abrir, avanzar, etapa} = sala(), m = abrir();
  avanzar(m, 4);
  const pr = etapa(m, {seguir: false, arma: 'hx374'});
  assert.equal(pr.arma, null); assert.equal(pr.sigue, false);
  assert.ok(![...(r.ledger.get('ana')?.values() || [])].some((i) => i.tpl === 'hx374'));
  assert.equal(f().calRun, null);
  // sobre el tope: buscar una semilla cuya etapa 3 ofrezca una legendaria y retirarse con ella
  for (let s = 1; s < 400; s++) {
    const alta = [...armasPosibles(s, 12, true)].find((id) => TEMPLATES[id].q > RANGO_Q.fortaleza[1]);
    if (!alta) continue;
    const x = sala(); x.abrir(); x.f().calRun.seedBase = s; const mm = {id: x.run().id, seed: s};
    x.avanzar(mm, 4); x.etapa(mm, {seguir: true}); x.avanzar(mm, 8); x.etapa(mm, {seguir: true}); x.avanzar(mm, 12);
    assert.equal(x.etapa(mm, {seguir: false, arma: alta}).arma, null);
    return;
  }
  assert.fail('ninguna semilla con legendaria');
});
test('descenso: retirarse con un arma válida la entrega', () => {
  const {r, abrir, avanzar, etapa} = sala(), m = abrir();
  avanzar(m, 4);
  const cof = ofertaCofre(m.seed, 3)[1].id, pr = etapa(m, {seguir: false, arma: cof});
  assert.equal(pr.arma, cof);
  assert.ok([...r.ledger.get('ana').values()].some((i) => i.tpl === cof));
});
test('descenso: morir después de pagar una etapa no quita lo pagado y borra la partida', () => {
  const {r, T, f, msg, abrir, avanzar, etapa} = sala(), m = abrir();
  avanzar(m, 4); etapa(m, {seguir: true});
  const c1 = f().coins; avanzar(m, 7);
  const pr = msg(handle(r, 'c1', {t: 'calabozoFin', id: m.id}, T(1000)), 'calabozoPremio');
  assert.equal(pr.muerto, true); assert.ok(pr.coins > 4, 'paga los 2 pisos limpiados de la etapa'); assert.equal(f().coins, c1 + pr.coins);
  assert.equal(f().calRun, null);
  assert.equal(msg(handle(r, 'c1', {t: 'calabozo'}, T(3000)), 'calabozo').piso, 1);
});
test('descenso: tope diario corta monedas pero no xp, cristales ni arma', () => {
  const {r, T, f, abrir, avanzar, etapa} = sala(), m = abrir();
  f().calDia = {d: today(T()), n: 5};
  avanzar(m, 4);
  const pr = etapa(m, {seguir: false, arma: ARMA_INICIAL});
  assert.equal(pr.coins, 0); assert.ok(pr.xp > 0); assert.equal(pr.cristales, 2); assert.equal(pr.arma, ARMA_INICIAL);
  assert.ok([...r.ledger.get('ana').values()].some((i) => i.tpl === ARMA_INICIAL));
});
test('descenso: ganar en el infierno anota el tiempo jugado; el récord de piso se anota al bajar', () => {
  const {r, T, msg, abrir, avanzar, etapa} = sala(), m = abrir();
  for (const hasta of [4, 8, 12]) { avanzar(m, hasta); etapa(m, {seguir: true}); }
  avanzar(m, 16);
  const out = handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, seguir: true, arma: ARMA_INICIAL}, T(minPiso(m.seed, 16) + 100));
  const pr = msg(out, 'calabozoPremio'); assert.equal(pr.gano, true); assert.equal(pr.sigue, false); assert.equal(pr.arma, ARMA_INICIAL);
  assert.ok(out.some((o) => o.to === 'all' && o.msg.t === 'recordCal' && o.msg.tipo === 'tiempo'));
  const tabla = msg(handle(r, 'c1', {t: 'records'}, T(1000)), 'records');
  assert.equal(tabla.hondo[0].piso, 16); assert.equal(tabla.tiempo[0].name, 'Ana'); assert.ok(tabla.tiempo[0].ms > 0);
});
test('descenso: partida del formato viejo se descarta', () => {
  const {f, abrir} = sala();
  f().calRun = {id: 'x', t0: 1, maz: 'cripta', seed: 3};
  assert.equal(abrir().piso, 1);
  assert.equal(cleanProfile({calRun: {id: 'x', t0: 1, maz: 'cripta', seed: 3}}).calRun, null);
});

test('descenso: un portal perdido se pone al día con el siguiente y el servidor confirma el piso', () => {
  const {r, T, run, msg, abrir} = sala(), m = abrir();
  const out = handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 2}, T(minPiso(m.seed, 1) + minPiso(m.seed, 2) + 200));
  assert.equal(run().piso, 3); assert.equal(msg(out, 'calabozoPiso').piso, 3);
  assert.equal(msg(handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 1}, T(10)), 'calabozoPiso').piso, 3, 'repetido: igual confirma');
  handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: 4}, T(9e6)); assert.equal(run().piso, 3, 'el piso del jefe no se cruza por portal');
});
test('descenso: Seguir al toque en la partida guardada no lo frena el límite de mensajes', () => {
  const {r, T, msg, abrir, avanzar} = sala(), m = abrir(); avanzar(m, 2);
  assert.ok(msg(handle(r, 'c1', {t: 'calabozo'}, T(3000)), 'calabozoGuardada'));
  assert.equal(msg(handle(r, 'c1', {t: 'calabozo', seguir: true}, T(300)), 'calabozo')?.piso, 1);
});
test('descenso: al botar al jefe se paga y se guarda; después se elige seguir o volver sin pagar de nuevo', () => {
  const {r, T, f, run, msg, abrir, avanzar} = sala(), m = abrir(); avanzar(m, 4);
  const jefe = msg(handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, armas: [ARMA_INICIAL], bend: {}, hp: 5}, T(minPiso(m.seed, 4) + 100)), 'calabozoPremio');
  assert.equal(jefe.sigue, true); assert.ok(jefe.coins > 0); assert.equal(run().piso, 5); assert.equal(run().guardado.hp, 5);
  const c1 = f().coins, x1 = f().xp;
  assert.equal(msg(handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, armas: [ARMA_INICIAL], bend: {}, hp: 5}, T(100)), 'calabozoPremio').coins, jefe.coins, 'repetido: mismo premio');
  assert.equal(f().coins, c1, 'repetido no paga');
  // se cierra la app antes de elegir: retoma en la etapa 2
  assert.equal(msg(handle(r, 'c1', {t: 'calabozo'}, T(3000)), 'calabozoGuardada').etapa, 1);
  const cof = ofertaCofre(m.seed, 2)[0].id;
  const fin = msg(handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, seguir: false, arma: cof}, T(100)), 'calabozoPremio');
  assert.equal(fin.arma, cof); assert.equal(f().coins, c1); assert.equal(f().xp, x1); assert.equal(f().calRun, null);
});
test('descenso: Seguir tras el jefe guarda el arma del jefe recogida después', () => {
  const {r, T, run, msg, abrir, avanzar} = sala(), m = abrir(); avanzar(m, 4);
  handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, armas: [ARMA_INICIAL], bend: {}, hp: 4}, T(minPiso(m.seed, 4) + 100));
  const aj = [...armasPosibles(m.seed, 4, true)].find((id) => !armasPosibles(m.seed, 4, false).has(id)) || ARMA_INICIAL;
  handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, seguir: true, armas: [ARMA_INICIAL, aj], bend: {}, hp: 3}, T(100));
  assert.deepEqual(run().guardado.armas, [ARMA_INICIAL, aj]); assert.equal(run().guardado.hp, 3); assert.equal(run().piso, 5);
});
test('descenso: morir justo después de cobrar al jefe no paga otra vez', () => {
  const {r, T, f, msg, abrir, avanzar} = sala(), m = abrir(); avanzar(m, 4);
  handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, armas: [], bend: {}, hp: 3}, T(minPiso(m.seed, 4) + 100));
  const c1 = f().coins; handle(r, 'c1', {t: 'calabozoFin', id: m.id}, T(500));
  assert.equal(f().coins, c1); assert.equal(f().calRun, null);
});
test('descenso: empieza con el arma equipada en la plaza; sigue en la mochila y se puede guardar al pasar de etapa', async () => {
  const {rollItem, addItem} = await import('../lib/plaza-items.mjs');
  const {r, T, f, avanzar, etapa, abrir, run} = sala(), tpl = Object.keys(TEMPLATES).find((k) => TEMPLATES[k].slot === 'arma' && k !== ARMA_INICIAL);
  const it = rollItem(tpl, {now: 1}); addItem(r, 'ana', it); it.lugar = 'equipo:arma';
  const m = abrir();
  assert.deepEqual(m.armas, [tpl]); assert.equal(m.traida, tpl); assert.equal(it.lugar, 'equipo:arma');
  avanzar(m, 4); etapa(m, {seguir: true, armas: [tpl], bend: {}, hp: 6});
  assert.deepEqual(run().guardado.armas, [tpl], 'la traída vale aunque no haya salido en la partida');
  assert.ok(f());
});
test('descenso: por el arco de una mazmorra de las Tierras empieza en su etapa, y esa partida no cuenta para los récords', () => {
  const {r, run, msg, abrir, avanzar, etapa} = sala(), m = abrir({maz: 'fortaleza'});
  assert.equal(m.piso, 9); assert.equal(run().etapa, 2); assert.equal(run().desde, 9);
  avanzar(m, 12);
  const pr = etapa(m, {seguir: true});
  assert.equal(pr.sigue, true); assert.ok(pr.coins > 0);
  assert.equal((r.records?.hondo || []).length, 0, 'sin récord de hondura');
  const {abrir: abrir2, run: run2} = sala(), m2 = abrir2({maz: 'nada'});
  assert.equal(m2.piso, 1); assert.equal(run2().desde, undefined, 'mazmorra desconocida: desde el principio');
});
