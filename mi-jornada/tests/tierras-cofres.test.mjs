// Cofres escondidos de las Tierras: cada persona abre cada uno una vez al día.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {walkable, alcanzable} from '../lib/plaza-maps.mjs';
import {COFRES_ESCONDIDOS, zonaDe, zonaSegura} from '../lib/plaza-tierras.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0);
function entrar(now = T0, owner = 'o1', conn = 'c1') {
  const room = core.createRoom();
  core.join(room, conn, {owner, name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get(conn); p.x = 172; p.y = 148;
  core.handle(room, conn, {t: 'warp'}, now); // a la Fragua del Portón
  p.x = 320; p.y = 143; core.handle(room, conn, {t: 'warp'}, now); // y por su torii, a las Tierras
  return {room, p};
}
const abrir = (room, i, now, conn = 'c1') => core.handle(room, conn, {t: 'cofreT', i}, now);
const cofreMsg = (out) => out.find((x) => x.msg?.t === 'cofreT')?.msg;
const monedas = (out) => out.filter((x) => x.msg?.t === 'spawn' && x.msg.it?.k === 'moneda').length;

test('hay 15 cofres escondidos, tres por bioma, en suelo que se pisa y se alcanza', () => {
  assert.equal(COFRES_ESCONDIDOS.length, 15);
  const por = {};
  for (const c of COFRES_ESCONDIDOS) {
    assert.ok(walkable('tierras', c.x, c.y) && alcanzable('tierras', c.x, c.y), `cofre ${c.id}`);
    assert.ok(!zonaSegura(c.x, c.y));
    por[zonaDe(c.x, c.y).k] = (por[zonaDe(c.x, c.y).k] || 0) + 1;
  }
  assert.deepEqual(Object.values(por), [3, 3, 3, 3, 3]);
});
test('un cofre escondido se abre de cerca, da monedas y experiencia, y no otra vez el mismo día', () => {
  const {room, p} = entrar(); const c = COFRES_ESCONDIDOS[0];
  p.x = c.x + 100; p.y = c.y;
  assert.equal(cofreMsg(abrir(room, 0, T0)), undefined, 'lejos no se abre');
  p.x = c.x; p.y = c.y + 12;
  const out = abrir(room, 0, T0 + 500);
  assert.deepEqual(cofreMsg(out).l, [0]);
  assert.ok(monedas(out) >= 10);
  assert.ok(out.some((x) => x.msg?.t === 'xp'));
  assert.equal(monedas(abrir(room, 0, T0 + 1500)), 0, 'ya abierto hoy');
  const manana = abrir(room, 0, T0 + 86400000);
  assert.deepEqual(cofreMsg(manana).l, [0], 'al otro día se vuelve a llenar');
  assert.ok(monedas(manana) >= 10);
});
test('lo abierto es de cada persona: otro jugador encuentra el cofre lleno', () => {
  const {room, p} = entrar(); const c = COFRES_ESCONDIDOS[3];
  core.join(room, 'c2', {owner: 'o2', name: 'Beto', look: {c: 0}}, T0, null);
  const q = room.players.get('c2'); q.x = 172; q.y = 148; core.handle(room, 'c2', {t: 'warp'}, T0); q.x = 320; q.y = 143; core.handle(room, 'c2', {t: 'warp'}, T0);
  p.x = q.x = c.x; p.y = q.y = c.y + 10;
  assert.ok(monedas(abrir(room, 3, T0)) > 0);
  assert.ok(monedas(abrir(room, 3, T0, 'c2')) > 0);
});
test('al entrar a las Tierras llega la lista de cofres abiertos hoy', () => {
  const {room, p} = entrar(); const c = COFRES_ESCONDIDOS[1];
  p.x = c.x; p.y = c.y + 10; abrir(room, 1, T0);
  p.x = 1600; p.y = 2346; core.handle(room, 'c1', {t: 'warp'}, T0 + 1000); // sale por el portón a la Fragua del Portón
  assert.equal(p.map, 'fragua');
  p.x = 320; p.y = 143;
  const hola = core.handle(room, 'c1', {t: 'warp'}, T0 + 2000).find((x) => x.msg?.t === 'hello');
  assert.deepEqual(hola.msg.cofT, [1]);
});
