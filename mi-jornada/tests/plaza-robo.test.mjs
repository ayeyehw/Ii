// El Nido entre peleas: huevos por capas, robo de noche, montón, incubadora y flechas con pluma.
import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, exportWorld, importWorld, tick} from '../lib/plaza-core.mjs';
import {HUEVOS, CAPAS, HUEVO_VUELVE, ORO, INCUBADORA, BOTIN, INCUBA, CRIAS, RONCA, CALLA, OROS_MAX, PAGA_ROBO, FLECHA_PLUMA, limpiarNido, huevoAl, nuevoNid, nace, oye} from '../lib/plaza-robo.mjs';
import {JEFE} from '../lib/plaza-jefe.mjs'; import {MASCOTA} from '../lib/plaza-mascotas.mjs'; import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {ADENTRO, BOTINES} from '../lib/plaza-robo.mjs'; import {walkable, MAPS, findPath} from '../lib/plaza-maps.mjs'; import {bagOf} from '../lib/plaza-items.mjs';
const NOCHE = Date.UTC(2026, 11, 10, 3), DIA = Date.UTC(2026, 11, 9, 15, 30), N = JEFE.map;
const entra = (now, c = 'c1', o = 'ana', room = createRoom()) => { join(room, c, {owner: o, name: o + ' Apellido', look: null, admin: false}, now); const p = room.players.get(c); Object.assign(p, {map: N, x: 92, y: 286, prot: 0}); return {room, p, f: room.profiles.get(o), c}; };
const de = (out, t) => out.filter((o) => o.msg.t === t).map((o) => o.msg), a = (q, m, now) => handle(q.room, q.c, {t: 'nido', a: m}, now);
const dormido = (now) => { const q = entra(now); tick(q.room, now); tick(q.room, now + 110); tick(q.room, now + 220); q.room.jefe.zT = now; assert.ok(q.room.jefe.zz, 'de noche se duerme'); return q; };

test('nido: cada huevo existe, tiene premio válido y se puede llegar a su lado', () => {
  for (const h of HUEVOS) {
    const q = ADENTRO[h.k]; assert.ok(q, h.k); if (q.obj) assert.ok(TEMPLATES[q.obj], q.obj);
    const i = HUEVOS.indexOf(h), n = nuevoNid(); n.hue.forEach((e, k) => { if (k !== i) e.c = CAPAS; }); let l = 0; for (let x = h.x - 72; x < h.x + 72; x += 4) for (let y = h.y - 72; y < h.y + 72; y += 4) if (walkable(N, x, y) && huevoAl(n, {x, y}, Math.atan2(h.y - 5 - y, h.x - x)) === i) l++;
    assert.ok(l > 25, `cuesta alcanzarlo: ${h.k} ${l}`);
  }
  for (const k of BOTINES) assert.ok(TEMPLATES[k], k); for (const k of CRIAS) assert.ok(MASCOTA[k], k);
  for (const o of [ORO, BOTIN, INCUBADORA]) { let ok = false; for (let x = -32; x <= 32; x += 4) for (let y = -32; y <= 32; y += 4) if (Math.hypot(x, y) <= 32 && walkable(N, o.x + x, o.y + y) && findPath(N, 92, 286, o.x + x, o.y + y)) ok = true; assert.ok(ok, 'no se llega: ' + JSON.stringify(o)); }
});
test('nido: el huevo se abre por capas, paga a quien le pegó una vez al día y vuelve a las cuatro horas', () => {
  const q = entra(DIA), i = HUEVOS.findIndex((h) => h.k === 'huevoSerio'), h = HUEVOS[i]; let now = DIA + 1000;
  Object.assign(q.p, {x: h.x - h.r - 12, y: h.y - 5}); const plata = q.f.coins; q.room.nid.hue.forEach((e, k) => { if (k !== i) e.c = CAPAS, e.v = now + 9e9; });
  handle(q.room, q.c, {t: 'hit', a: 0}, now); assert.ok(q.room.jefe.enojo > now, 'al Pollo no le gusta'); q.room.nid.hue[i].h = 0; q.room.jefe.muerto = DIA; q.room.jefe.hp = 0; q.p.ko = null; q.p.hp = 20; Object.assign(q.p, {x: h.x - h.r - 12, y: h.y - 5});
  const caps = []; for (let n = 0; n < h.n * CAPAS; n++) { now += 1500; for (const m of de(handle(q.room, q.c, {t: 'hit', a: 0}, now), 'nidH')) if (m.capa) caps.push(m.c); }
  assert.deepEqual(caps, [1, 2, 3]); assert.equal(q.f.nido.fl, 10); assert.ok([...bagOf(q.room, 'ana').values()].some((b) => b.tpl === 'huevo') || JSON.stringify(bagOf(q.room, 'ana')).includes('"huevo"')); assert.equal(q.f.coins, plata);
  q.room.nid.hue[i].v = now + 1; now += 1500; tick(q.room, now); assert.equal(q.room.nid.hue[i].c, 0);
  for (let n = 0; n < h.n * CAPAS; n++) { now += 1500; handle(q.room, q.c, {t: 'hit', a: 0}, now); } assert.equal(q.f.nido.fl, 10, 'el mismo día no paga dos veces'); assert.ok(HUEVO_VUELVE > 3600000);
});
test('robo: mientras ronca no oye; callado, correr lo despierta e ir quieto no', () => {
  const pasos = (t0, paso, ms) => { const q = dormido(NOCHE); Object.assign(q.p, {x: 300, y: 300}); let now = NOCHE + t0, x = 300; for (let i = 0; i < 10; i++) { now += ms; x += paso; handle(q.room, q.c, {t: 'move', x, y: 300}, now); } return q.room.jefe.zz; };
  assert.equal(pasos(100, 10, 100), true, 'roncando'); assert.equal(pasos(RONCA + 500, 10, 100), false, 'corriendo'); assert.equal(pasos(RONCA + 500, 2, 100), true, 'lento');
  assert.equal(oye({zT: 0}, RONCA + 100), false); assert.equal(oye({zT: 0}, RONCA + 600), true); assert.equal(oye({zT: 0}, RONCA + CALLA + 10), false);
});
test('robo: se toma el huevo dormido, se escapa por la salida, cuenta uno por noche', () => {
  const q = dormido(NOCHE); let now = NOCHE + 1000; const plata = q.f.coins; Object.assign(q.p, {x: ORO.x, y: ORO.y + 10});
  assert.equal(de(a(q, 'oro', now), 'nido')[0].a, 'tomo'); assert.equal(q.room.nid.oro, q.p.id);
  const e = MAPS[N].exits[0], [ex, ey] = e.x !== undefined ? [e.x + (e.w || 0) / 2, e.y + (e.h || 0) / 2] : [92, 286]; Object.assign(q.p, {x: ex, y: ey}); now += 1000;
  const out = handle(q.room, q.c, {t: 'warp'}, now); assert.equal(q.p.map, 'bosque'); const m = de(out, 'nido')[0]; assert.equal(m.a, 'robo'); assert.equal(m.limpio, true); assert.equal(q.f.nido.oro, 1); assert.equal(q.f.coins, plata + PAGA_ROBO); assert.equal(q.room.nid.oro, null);
  Object.assign(q.p, {map: N, x: ORO.x, y: ORO.y + 10}); assert.equal(de(a(q, 'oro', now + 1000), 'nido')[0].k, 'noche');
});
test('robo: despierto o de día no se puede, y si caes o te vas en paz el huevo vuelve', () => {
  const d = entra(DIA); tick(d.room, DIA); tick(d.room, DIA + 110); assert.ok(!d.room.jefe.zz); Object.assign(d.p, {x: ORO.x, y: ORO.y + 10}); a(d, 'oro', DIA + 500); assert.equal(d.room.nid.oro, null);
  const q = dormido(NOCHE); Object.assign(q.p, {x: ORO.x, y: ORO.y + 10}); a(q, 'oro', NOCHE + 1000); assert.ok(q.room.nid.oro);
  handle(q.room, q.c, {t: 'nido', a: 'x'}, NOCHE + 2000); q.p.ko = NOCHE + 9e6; tick(q.room, NOCHE + 2500); assert.equal(q.room.nid.oro, null); assert.equal(q.f.nido.oro, 0);
});
test('incubadora: ocho horas, nace una cría que no tienes y sin crías nuevas paga', () => {
  const q = entra(DIA); tick(q.room, DIA); tick(q.room, DIA + 110); q.room.jefe.muerto = DIA; q.room.jefe.hp = 0; Object.assign(q.p, {x: INCUBADORA.x, y: INCUBADORA.y + 16}); let now = DIA + 1000;
  assert.equal(de(a(q, 'incuba', now), 'nido')[0].k, 'sin'); q.f.nido.oro = 1; assert.equal(de(a(q, 'incuba', now += 500), 'nido')[0].a, 'mete'); assert.equal(q.f.nido.oro, 0);
  assert.equal(de(a(q, 'incuba', now += 500), 'nido')[0].k, 'falta'); now += INCUBA; const m = de(a(q, 'incuba', now), 'nido')[0]; assert.equal(m.a, 'nace'); assert.ok(CRIAS.includes(m.masc)); assert.ok(q.f.mascs.some((x) => x.id === m.masc));
  assert.ok(nace({inc: 1}, CRIAS).mon > 0);
});
test('montón: una vez al día; y todo se guarda y se limpia', () => {
  const q = entra(DIA); Object.assign(q.p, {x: BOTIN.x, y: BOTIN.y + 14}); assert.equal(de(a(q, 'monton', DIA + 500), 'nido')[0].a, 'monton'); assert.equal(de(a(q, 'monton', DIA + 1500), 'nido')[0].k, 'monton'); assert.equal(q.f.nido.fl, 10);
  q.f.nido.oro = 2; q.room.nid.hue[0].c = 2; const r2 = createRoom(); importWorld(r2, JSON.parse(JSON.stringify(exportWorld(q.room)))); assert.equal(r2.nid.hue[0].c, 2);
  assert.deepEqual(limpiarNido({oro: 99, fl: -3, no: 'x', inc: null, bot: 4, hue: {d: 1}}), {oro: OROS_MAX, fl: 0, no: 0, inc: 0, bot: '', hue: {d: '', l: []}}); assert.deepEqual(limpiarNido(undefined).oro, 0);
});
test('flechas con pluma: se gastan solo con arco y pegan más al Pollo', () => {
  const pega = (fl) => { const q = entra(DIA); tick(q.room, DIA); q.f.nido.fl = fl; q.p.weapon = {k: 'arco', fam: 'arco', q: 1}; Object.assign(q.p, {x: JEFE.x - 60, y: JEFE.y}); const r = Math.random; Math.random = () => 0.5; const hp = q.room.jefe.hp; let now = DIA + 1000; try { handle(q.room, q.c, {t: 'hit', a: 0, carga: 5000}, now); for (let i = 0; i < 20; i++) tick(q.room, now += 60); } finally { Math.random = r; } return [hp - q.room.jefe.hp, q.f.nido.fl]; };
  const [d0, f0] = pega(0), [d1, f1] = pega(3); assert.ok(d0 > 0); assert.equal(f0, 0); assert.equal(f1, 2); assert.ok(d1 >= d0 + 1 && d1 <= Math.ceil(d0 * FLECHA_PLUMA) + 1, `${d0} ${d1}`);
});
