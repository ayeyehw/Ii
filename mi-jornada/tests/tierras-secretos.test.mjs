// Los cuatro secretos de las Tierras: cada persona encuentra cada uno una sola vez y se lleva algo único.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {walkable, alcanzable} from '../lib/plaza-maps.mjs';
import {SECRETOS_TIERRAS} from '../lib/plaza-tierras.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0);
function entrar(now = T0, owner = 'o1', conn = 'c1') {
  const room = core.createRoom();
  core.join(room, conn, {owner, name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get(conn); p.x = 172; p.y = 148;
  core.handle(room, conn, {t: 'warp'}, now); // a la Fragua del Portón
  p.x = 320; p.y = 143; core.handle(room, conn, {t: 'warp'}, now); // y por su torii, a las Tierras
  return {room, p};
}
const buscar = (room, id, now, conn = 'c1') => core.handle(room, conn, {t: 'secretoT', id}, now);
const sec = (out) => out.find((x) => x.msg?.t === 'secretoT')?.msg;
const premio = (out) => out.find((x) => x.msg?.t === 'prize')?.msg.it;

test('hay cuatro secretos y su punto de búsqueda se pisa y se alcanza', () => {
  assert.deepEqual(SECRETOS_TIERRAS.map((s) => s.id).sort(), ['aleta', 'comedor', 'madriguera', 'reloj']);
  for (const s of SECRETOS_TIERRAS) assert.ok(walkable('tierras', s.bx, s.by) && alcanzable('tierras', s.bx, s.by), s.id);
  assert.equal(new Set(SECRETOS_TIERRAS.map((s) => s.premio)).size, 4, 'cada uno da algo distinto');
});
test('un secreto se encuentra de cerca, da su premio, monedas y experiencia, y no se repite nunca', () => {
  const {room, p} = entrar(); const s = SECRETOS_TIERRAS.find((k) => k.id === 'reloj');
  p.x = s.bx + 120; p.y = s.by;
  assert.equal(sec(buscar(room, 'reloj', T0)), undefined, 'lejos no pasa nada');
  p.x = s.bx; p.y = s.by;
  const out = buscar(room, 'reloj', T0 + 1000);
  assert.deepEqual(sec(out).l, ['reloj']);
  assert.equal(premio(out).tpl, s.premio);
  assert.ok(out.filter((x) => x.msg?.t === 'spawn' && x.msg.it?.k === 'moneda').length >= 10);
  assert.ok(out.some((x) => x.msg?.t === 'xp'));
  assert.equal(premio(buscar(room, 'reloj', T0 + 3000)), undefined, 'ya lo encontraste');
  assert.equal(premio(buscar(room, 'reloj', T0 + 86400000 * 3)), undefined, 'tampoco otro día');
});
test('la aleta se encuentra desde la orilla del lago', () => {
  const {room, p} = entrar(); const s = SECRETOS_TIERRAS.find((k) => k.id === 'aleta');
  p.x = s.bx; p.y = s.by;
  assert.equal(premio(buscar(room, 'aleta', T0)).tpl, s.premio);
});
test('al entrar a las Tierras llegan los secretos ya encontrados', () => {
  const {room, p} = entrar(); const s = SECRETOS_TIERRAS.find((k) => k.id === 'comedor');
  p.x = s.bx; p.y = s.by; buscar(room, 'comedor', T0);
  p.x = 1600; p.y = 2346; core.handle(room, 'c1', {t: 'warp'}, T0 + 1000);
  p.x = 320; p.y = 143;
  const hola = core.handle(room, 'c1', {t: 'warp'}, T0 + 2000).find((x) => x.msg?.t === 'hello');
  assert.deepEqual(hola.msg.secT, ['comedor']);
});
