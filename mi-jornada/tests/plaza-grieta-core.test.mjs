// La Grieta de los Mundos vista desde el servidor: se entra por su boca en las Tierras (piso 17) y ganarle a su jefe termina la partida.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, cleanProfile} from '../lib/plaza-core.mjs';
import {minPiso, ARMA_INICIAL} from '../lib/plaza-descenso.mjs';

const DIA = Date.UTC(2026, 11, 9, 15, 30);
function sala() {
  const r = createRoom(); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, DIA);
  if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  let t = DIA;
  const T = (ms = 0) => (t += ms), f = () => r.profiles.get('ana'), run = () => f().calRun;
  const msg = (out, k) => out.find((o) => o.msg?.t === k)?.msg;
  const abrir = (extra = {}) => msg(handle(r, 'c1', {t: 'calabozo', ...extra}, T(2000)), 'calabozo');
  const avanzar = (m, hasta) => { while (run().piso < hasta) { const p = run().piso; handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: p}, T(minPiso(m.seed, p) + 100)); if (run().piso === p) throw new Error('no avanzó del ' + p); } };
  const etapa = (m, extra) => msg(handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, ...extra}, T(minPiso(m.seed, run().piso) + 100)), 'calabozoPremio');
  return {r, f, run, abrir, avanzar, etapa};
}

test('grieta: se entra en el piso 17 y la partida se guarda en el perfil', () => {
  const {f, run, abrir} = sala(), m = abrir({maz: 'grieta'});
  assert.equal(m.piso, 17); assert.equal(run().etapa, 4); assert.equal(run().desde, 17);
  const limpio = cleanProfile(JSON.parse(JSON.stringify(f()))).calRun;
  assert.ok(limpio, 'la partida de la grieta no se descarta al guardar'); assert.equal(limpio.etapa, 4); assert.equal(limpio.piso, 17);
});
test('grieta: botar a la Fuente Oscura paga una vez y termina la partida como victoria', () => {
  const {f, run, abrir, avanzar, etapa} = sala(), m = abrir({maz: 'grieta'});
  avanzar(m, 20);
  const pr = etapa(m, {});
  assert.ok(pr.coins > 0 || pr.xp > 0); assert.equal(run().etapa, 4, 'no hay etapa después'); assert.equal(run().cobrado.etapa, 4);
  const sigue = etapa(m, {seguir: true});
  assert.equal(sigue.gano, true); assert.equal(sigue.sigue, false); assert.equal(f().calRun, null);
});
test('grieta: cerrar con un arma válida la entrega como en el infierno', () => {
  const {run, abrir, avanzar, etapa} = sala(), m = abrir({maz: 'grieta'});
  avanzar(m, 20); etapa(m, {});
  assert.equal(run().cobrado.piso, 20);
  const fin = etapa(m, {arma: ARMA_INICIAL});
  assert.equal(fin.gano, true); assert.equal(fin.arma, ARMA_INICIAL);
});
test('guarida: se entra en el piso 21 y botar al Guardián de los Faroles termina la partida como victoria', () => {
  const {f, run, abrir, avanzar, etapa} = sala(), m = abrir({maz: 'guarida'});
  assert.equal(m.piso, 21); assert.equal(run().etapa, 5); assert.equal(run().desde, 21);
  assert.equal(cleanProfile(JSON.parse(JSON.stringify(f()))).calRun.etapa, 5);
  avanzar(m, 24);
  const pr = etapa(m, {});
  assert.ok(pr.coins > 0 || pr.xp > 0); assert.equal(run().cobrado.etapa, 5);
  const sigue = etapa(m, {seguir: true});
  assert.equal(sigue.gano, true); assert.equal(sigue.sigue, false); assert.equal(f().calRun, null);
});
