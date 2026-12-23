// Campamentos de las Tierras: guardias propios y un cofre que solo se abre cuando no queda ninguno.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {MAPS, walkable} from '../lib/plaza-maps.mjs';
import {CAMPOS, COFRES_CAMPO, CAMPO_VUELVE} from '../lib/plaza-tierras.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0);
function entrar() {
  const room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, T0, null);
  const p = room.players.get('c1'); p.x = 172; p.y = 148;
  core.handle(room, 'c1', {t: 'warp'}, T0); p.x = 320; p.y = 143; core.handle(room, 'c1', {t: 'warp'}, T0); // plaza → fragua → torii
  p.prot = T0 + 1e12; // que no le peguen mientras mira (las pruebas son del campamento, no de la pelea; la vida se topa en el máximo)
  return {room, p};
}
const guardias = (room, id) => [...room.sombras.values()].filter((m) => m.campo === id);
const monedas = (out) => out.filter((x) => x.msg?.t === 'spawn' && x.msg.it?.k === 'moneda').length;

test('cada campamento tiene su cerco de piezas del mapa y su cofre al lado de la fogata', () => {
  assert.equal(CAMPOS.length, 4);
  for (const c of CAMPOS) {
    const piezas = MAPS.tierras.objects.filter(([, x, y]) => Math.hypot(x - c.x, y - c.y) < 130);
    assert.ok(piezas.length >= 6, `${c.id}: ${piezas.length} piezas`);
    const cf = COFRES_CAMPO.find((k) => k.campo === c.id);
    assert.ok(walkable('tierras', cf.x, cf.y + 12), `se llega al cofre de ${c.id}`);
  }
});
test('al acercarse a un campamento aparecen sus guardias, con un jefe élite', () => {
  const {room, p} = entrar(); const c = CAMPOS[0];
  p.x = c.x; p.y = c.y + 400;
  for (let t = 0; t < 4000; t += 250) core.tick(room, T0 + 1000 + t);
  const g = guardias(room, c.id);
  assert.equal(g.length, c.guardias.length);
  assert.equal(g.filter((m) => m.elite).length, 1);
  for (const m of g) assert.ok(Math.hypot(m.x - c.x, m.y - c.y) < 90);
});
test('el cofre del campamento no se abre con guardias en pie; sin ellos sí, y el campamento descansa', () => {
  const {room, p} = entrar(); const c = CAMPOS[3], cf = COFRES_CAMPO[3];
  p.x = c.x; p.y = c.y + 400;
  for (let t = 0; t < 4000; t += 250) core.tick(room, T0 + 1000 + t);
  assert.ok(guardias(room, c.id).length > 0, 'hay guardias');
  p.x = cf.x; p.y = cf.y + 12;
  let out = core.handle(room, 'c1', {t: 'cofreT', i: cf.id}, T0 + 6000);
  assert.equal(monedas(out), 0);
  assert.ok(out.some((x) => x.msg?.t === 'cofreT' && x.msg.cerrado));
  for (const m of guardias(room, c.id)) room.sombras.delete(m.id);
  core.tick(room, T0 + 7000);
  out = core.handle(room, 'c1', {t: 'cofreT', i: cf.id}, T0 + 7500);
  assert.ok(monedas(out) >= 24, 'monedas ' + monedas(out) + ' ' + JSON.stringify(out.find((x) => x.msg?.t === 'cofreT')?.msg) + ' ' + p.map + ' ' + p.x + ',' + p.y);
  // no vuelven enseguida, aunque alguien ande cerca
  p.x = c.x; p.y = c.y + 400;
  for (let t = 0; t < 3000; t += 250) core.tick(room, T0 + 8000 + t);
  assert.equal(guardias(room, c.id).length, 0);
  for (let t = 0; t < 3000; t += 250) core.tick(room, T0 + 8000 + CAMPO_VUELVE + t);
  assert.ok(guardias(room, c.id).length > 0, 'vuelven');
});
