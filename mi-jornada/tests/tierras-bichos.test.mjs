// Los enemigos nuevos del calabozo sueltos en las Tierras: cada zona tiene los de su mazmorra y se pelean igual que abajo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {pasoBicho, recibeBicho, pasoBalas, BICHO} from '../lib/tierras-bichos.mjs';
import {NUM} from '../lib/calabozo-b-comun.mjs';
import {BESTIAS_ZONA} from '../lib/plaza-tierras.mjs';
import {SOMBRAS} from '../lib/plaza-mundo.mjs';
import * as core from '../lib/plaza-core.mjs';

const nuevo = (k, x = 100, y = 100) => ({id: 'm1', k, x, y, hx: x, hy: y, dano: 1, hp: 10, max: 10, fase: 0});
const ctx = (o = {}) => ({rnd: () => 0.3, tranquilo: () => false, pisa: () => true, vecinas: () => [], caidos: () => [], ...o});
// corre n pasos de 100 ms; devuelve lo que pasó
function corre(m, jug, n, c = ctx(), t0 = 1000, cada = null) {
  const r = {est: [], pega: [], balas: [], bestias: [], revive: null, golpes: []}; let now = t0, vuelan = [];
  for (let i = 0; i < n; i++) {
    now += 100; cada?.(i, now);
    const o = pasoBicho(m, jug, now, 100, c);
    if (o.est) r.est.push(o.est.e); r.pega.push(...o.pega); r.bestias.push(...o.bestias); if (o.revive) r.revive = o.revive;
    for (const b of o.balas) { r.balas.push(b); vuelan.push({...b, ido: 0}); }
    r.golpes.push(...pasoBalas(vuelan, jug, 100, c.tranquilo, () => true)); vuelan = vuelan.filter((b) => !b.fin);
  }
  return {...r, now};
}

test('cada zona tiene los de su mazmorra: inquilino y plañidera, candelero, polvorilla y centinela, pinche y olla', () => {
  assert.ok(BESTIAS_ZONA.cementerio.includes('inquilino') && BESTIAS_ZONA.cementerio.includes('planidera'));
  assert.ok(BESTIAS_ZONA.bruma.includes('candelero'));
  assert.ok(BESTIAS_ZONA.ruinas.includes('polvorilla') && BESTIAS_ZONA.ruinas.includes('centinela'));
  assert.ok(BESTIAS_ZONA.quemada.includes('pinche') && BESTIAS_ZONA.quemada.includes('olla'));
  for (const k of Object.keys(BICHO)) { assert.ok(SOMBRAS[k]?.bicho && SOMBRAS[k].prep, k); assert.equal(SOMBRAS[k].hp, NUM[BICHO[k]].vida, k + ' con la vida del calabozo'); }
  for (const k of ['arqueroHueso', 'nigromante', 'bruja', 'arquero', 'hechicero', 'orco', 'arqueroCeniza']) assert.ok(!Object.entries(BESTIAS_ZONA).some(([z, l]) => z !== 'pradera' && l.includes(k) && (z !== 'ruinas' || k !== 'orco')), k + ' dejó su lugar');
});

test('inquilino: en el jarrón no le entra nada; dos golpes y sale en calzones. Asoma y te tira huesos', () => {
  const m = nuevo('inquilino'), yo = {id: 'p', x: 140, y: 100};
  const r = corre(m, [yo], 40);
  assert.ok(r.est.includes('asoma') && r.est.includes('tira'));
  assert.ok(r.balas.length >= NUM.J.tiros && r.balas.every((b) => b.spr === 'hueso'));
  assert.ok(r.golpes.length > 0, 'un hueso te llega si te quedas quieto');
  m.est = 'quieto'; m.casa = NUM.J.casa;
  assert.equal(recibeBicho(m, 5, 9000).dmg, 0, 'tapado no le haces nada');
  const dos = recibeBicho(m, 5, 9500);
  assert.equal(dos.dmg, 0); assert.equal(dos.est.e, 'corre'); assert.equal(m.casa, 0);
  assert.equal(recibeBicho(m, 5, 9800).dmg, 5, 'sin jarrón le entra todo');
  m.casa = 2; m.est = 'asoma'; assert.equal(recibeBicho(m, 3, 9900).dmg, 3, 'asomado también');
});

test('plañidera: va donde cayó una bestia y, si la dejas llorar, la levanta; un golpe la interrumpe', () => {
  const caido = {id: 'c1', k: 'zombi', x: 70, y: 110}, yo = {id: 'p', x: 160, y: 100};
  let m = nuevo('planidera'), r = corre(m, [yo], 50, ctx({caidos: () => [caido], vecinas: () => [{id: 'z', k: 'zombi', x: 120, y: 100}]}));
  assert.ok(r.est.includes('llora')); assert.deepEqual(r.revive && [r.revive.k, r.revive.frac], ['zombi', NUM.Y.vuelve]);
  m = nuevo('planidera'); let llora = false;
  r = corre(m, [yo], 50, ctx({caidos: () => [caido], vecinas: () => [{id: 'z', k: 'zombi', x: 120, y: 100}]}), 1000, (i, now) => { if (m.est === 'llora' && !llora) { llora = recibeBicho(m, 1, now).est?.e; } });
  assert.equal(llora, 'susto', 'pegarle mientras llora la asusta'); assert.equal(r.revive, null);
  m = nuevo('planidera'); r = corre(m, [yo], 30);
  assert.ok(r.est.includes('grita') && r.balas.length === NUM.Y.gotas - 2, 'sola, grita y las lágrimas salen en ronda con un hueco');
});

test('candelero: la llama te sigue; si no se la pasas a otra bestia, te revienta encima', () => {
  const yo = {id: 'p', x: 150, y: 100};
  let m = nuevo('candelero'), r = corre(m, [yo], 60);
  assert.ok(r.est.includes('sopla') && r.est.includes('huye'));
  assert.ok(r.pega.some((g) => g.p === yo), 'te revienta');
  const otra = {id: 'z', k: 'zombi', x: 158, y: 104, max: 10};
  m = nuevo('candelero'); r = corre(m, [yo], 60, ctx({vecinas: () => [otra]}));
  assert.ok(r.bestias.some((b) => b.o === otra && b.frac === NUM.U.pasa), 'arrimado a otra bestia, se la pegas');
  assert.ok(!r.pega.length, 'y a ti no te quema');
});

test('polvorilla: te rodea de pólvora, la prende y quema a quien cruza lo que arde; un golpe con el fósforo se lo apaga', () => {
  const yo = {id: 'p', x: 150, y: 100}; let m = nuevo('polvorilla'), sale = false;
  const r = corre(m, [yo], 70, ctx(), 1000, () => { if (m.est === 'oidos' && m.tr && !sale) { sale = true; yo.x = m.tr[0]; yo.y = m.tr[1]; } });
  assert.ok(r.est.includes('siembra') && r.est.includes('prende') && r.est.includes('oidos'));
  assert.ok(sale && r.pega.some((g) => g.p === yo), 'pisar donde arde quema');
  m = nuevo('polvorilla'); const y2 = {id: 'p', x: 150, y: 100};
  const r2 = corre(m, [y2], 60, ctx(), 1000, (i, now) => { if (m.est === 'prende' && m.prep) { m.prep = 0; } });
  assert.ok(r2.est.includes('susto'), 'cortado mientras prende: se asusta y la pólvora no sirve');
  assert.ok(!r2.est.includes('oidos'));
});

test('centinela: cuenta, se da vuelta y dispara al que se mueve en la luz; quieto no te ve; de espaldas le entra más', () => {
  let m = nuevo('centinela'), yo = {id: 'p', x: 150, y: 100};
  let r = corre(m, [yo], 60);
  assert.ok(r.est.includes('cuenta') && r.est.includes('mira')); assert.ok(!r.est.includes('pilla'), 'quieto no te ve');
  m = nuevo('centinela'); yo = {id: 'p', x: 150, y: 100};
  r = corre(m, [yo], 60, ctx(), 1000, (i) => { if (m.est === 'mira') yo.y += 3; });
  assert.ok(r.est.includes('pilla') && r.balas.some((b) => b.spr === 'flecha' && b.dano === 2), 'moverte en la luz: flecha doble');
  m.est = 'cuenta'; assert.equal(recibeBicho(m, 2, 1).dmg, 2 * NUM.W.espalda);
});

test('pinche: te rodea de platos que giran en el piso y al silbido vuelven a su mano', () => {
  const m = nuevo('pinche'), yo = {id: 'p', x: 150, y: 100};
  const r = corre(m, [yo], 120);
  assert.equal(r.est.filter((e) => e === 'lanza').length >= NUM.j.platos, true);
  assert.ok(r.est.includes('silba')); assert.ok(r.pega.length > 0, 'un plato te corta');
  assert.equal(m.n === NUM.j.platos || m.pl.length > 0, true);
});

test('olla: cada golpe le sube la presión; llena, suelta vapor que gira; destapada le entra el doble', () => {
  const m = nuevo('olla'), yo = {id: 'p', x: 112, y: 100};
  m.est = 'anda'; m.pr = 0;
  assert.equal(recibeBicho(m, 2, 1000).dmg, 2 * NUM.p.tapada); assert.ok(m.pr > 0);
  m.pr = 1; const r = corre(m, [yo], 60);
  assert.ok(r.est.includes('avisa') && r.est.includes('vapor') && r.est.includes('abierta'));
  m.est = 'abierta'; assert.equal(recibeBicho(m, 2, 1).dmg, 2 * NUM.p.abierto);
});

test('en el servidor: la plañidera levanta a un caído de verdad', () => {
  const T0 = Date.UTC(2026, 11, 15, 15, 0, 0), room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, T0, null);
  const p = room.players.get('c1'); p.x = 150; p.y = 6; core.handle(room, 'c1', {t: 'warp'}, T0);
  p.map = 'tierras'; p.x = 560; p.y = 1720; p.prot = 0;
  for (const [id, m] of room.sombras) if (m.map === 'tierras') room.sombras.delete(id);
  const {nuevaSombra} = await_import();
  const pl = nuevaSombra('pl', 'tierras', 'planidera', 600, 1720, T0); pl.dano = 1; room.sombras.set(pl.id, pl);
  room.tCaidos = [{id: 'muerto', k: 'zombi', map: 'tierras', x: 620, y: 1730, t: T0}];
  let now = T0, volvio = false;
  for (let i = 0; i < 80 && !volvio; i++) { now += 100; core.tick(room, now); volvio = [...room.sombras.values()].some((m) => m.k === 'zombi' && m.rev); p.prot = Infinity; }
  assert.ok(volvio, 'el zombi volvió con la plañidera');
  const z = [...room.sombras.values()].find((m) => m.k === 'zombi' && m.rev); assert.ok(z.hp <= Math.ceil(z.max * NUM.Y.vuelve));
  // y los huesos del inquilino viajan de verdad y pegan a quien se queda quieto
  for (const [id, m] of room.sombras) room.sombras.delete(id);
  const iq = _ns('iq', 'tierras', 'inquilino', p.x + 45, p.y, now); iq.dano = 1; room.sombras.set(iq.id, iq); p.prot = 0; p.inv = 0;
  const hp0 = p.hp; let vio = false;
  for (let i = 0; i < 80 && p.hp === hp0; i++) { now += 100; for (const o of core.tick(room, now)) if (o.msg?.t === 'best' && o.msg.d?.balas) vio = true; p.inv = 0; for (const [id, m] of room.sombras) if (id !== 'iq') room.sombras.delete(id); }
  assert.ok(vio, 'el teléfono recibe las balas'); assert.ok(p.hp < hp0, 'un hueso le pegó');
});
import {nuevaSombra as _ns} from '../lib/plaza-mundo.mjs';
function await_import() { return {nuevaSombra: _ns}; }
