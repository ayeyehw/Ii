import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CRIATURAS, IDS_CRIATURA, ESCONDITES, TRAMPAS, LIBRETA, TOMA, OYE, CICLO, AVISA, MIRA, VIVAS, PAGAS_DIA, PARA_MASCOTA, REGALO_CINTA, huellas, nuevoBosque, pasoBosque, espantar, fase, limpiarCria, importBosque, exportBosque, mascotaDe} from '../lib/plaza-rastros.mjs';
import {walkable, MAPS} from '../lib/plaza-maps.mjs';
import {esMascota} from '../lib/plaza-mascotas.mjs';
import {createRoom, join, handle, tick, exportWorld, importWorld} from '../lib/plaza-core.mjs';

const H = 3600000, T0 = Date.UTC(2026, 11, 23, 15), NOCHE = T0 + 12 * H; // mediodía y medianoche en Chile
const nueva = (n = 1, t = T0) => { const r = createRoom(); for (let i = 0; i < n; i++) { join(r, 'p' + i, {name: 'Persona ' + i, owner: 'o' + i}, t); Object.assign(r.players.get('p' + i), {map: 'bosque', x: 44, y: 242}); } return r; };
const pon = (r, k, h, t, mas = {}) => { r.bos.l = [{id: 900, k, v: 0, cm: 20, cinta: null, h, x: ESCONDITES[h][0], y: ESCONDITES[h][1], pts: huellas([44, 242], ESCONDITES[h]), est: 'oculta', f0: t, al: 0, u: t, t, hu: 0, ...mas}]; r.bos.repone = t + 100 * H; return r.bos.l[0]; };
const msg = (out, t) => out.map((o) => o.msg).find((m) => m.t === t);
// camina en línea recta mandando un paso cada 120 ms, como el teléfono
function camina(r, id, x, y, vel, t, para = () => false) { const p = r.players.get(id), out = []; let px = p.x, py = p.y; while (Math.hypot(x - px, y - py) > 1) { t += 120; if (para(t)) continue; const d = Math.hypot(x - px, y - py), s = Math.min(d, vel * 0.12); px += (x - px) / d * s; py += (y - py) / d * s; out.push(...handle(r, id, {t: 'move', x: Math.round(px), y: Math.round(py)}, t)); } return [t, out]; }
const cercaLibre = (i, d) => { const [x, y] = ESCONDITES[i]; for (let a = 0; a < 64; a++) { const an = a / 32 * Math.PI, q = [Math.round(x + Math.cos(an) * d), Math.round(y + Math.sin(an) * d)]; let ok = true; for (let k = 0; k <= d - 12; k += 2) ok &&= walkable('bosque', Math.round(q[0] - Math.cos(an) * k), Math.round(q[1] - Math.sin(an) * k)); if (ok) return [...q, Math.cos(an), Math.sin(an)]; } };

test('rastros: a cada escondite se llega a pie y se alcanza a tomar', () => {
  for (const [i, e] of ESCONDITES.entries()) { const l = huellas([44, 242], e); assert.ok(l.length > 3, 'sin camino ' + i); const [x, y] = l.at(-1); assert.ok(Math.hypot(x - e[0], y - e[1]) <= TOMA + 8, `${i}: queda a ${Math.hypot(x - e[0], y - e[1])}`);
    let toma = false; for (let dx = -TOMA; dx <= TOMA; dx += 4) for (let dy = -TOMA; dy <= TOMA; dy += 4) toma ||= Math.hypot(dx, dy) <= TOMA - 4 && walkable('bosque', e[0] + dx, e[1] + dy); assert.ok(toma, 'no se alcanza ' + i); assert.ok(cercaLibre(i, 60), 'sin por donde acercarse ' + i); }
  assert.ok(walkable('bosque', LIBRETA.x, LIBRETA.y + 6)); assert.ok(MAPS.bosque);
});
test('rastros: siempre hay tres con huellas largas; de día unas y de noche otras', () => {
  for (const [t, noche] of [[T0, 0], [NOCHE, 1]]) { const r = nueva(1, t); for (let i = 0; i < 12; i++) tick(r, t + i * 100); assert.equal(r.bos.l.length, VIVAS); for (const c of r.bos.l) { assert.equal(CRIATURAS[c.k].noche, noche); assert.ok(c.pts.length >= 5); } assert.equal(new Set(r.bos.l.map((c) => c.h)).size, VIVAS); }
  const vacio = createRoom(); for (let i = 0; i < 9; i++) tick(vacio, T0 + i * 100); assert.equal(vacio.bos.l.length, 0); // sin nadie, nada
});
test('rastros: corriendo se arranca; lento y quieto cuando mira, se deja tomar', () => {
  let ganadas = 0; for (let i = 0; i < ESCONDITES.length; i++) {
    const [x, y, cx, cy] = cercaLibre(i, 60), fin = [Math.round(ESCONDITES[i][0] + cx * 14), Math.round(ESCONDITES[i][1] + cy * 14)];
    let r = nueva(), c = pon(r, 'conejo', i, T0); Object.assign(r.players.get('p0'), {x, y}); camina(r, 'p0', ...fin, 64, T0); assert.notEqual(r.bos.l[0]?.est, 'oculta', 'no se asustó ' + i);
    r = nueva(); c = pon(r, 'conejo', i, T0); Object.assign(r.players.get('p0'), {x, y}); const [t] = camina(r, 'p0', ...fin, 32, T0, (q) => fase(c, q) > AVISA); assert.equal(r.bos.l[0].est, 'oculta', 'se asustó igual ' + i);
    const o = handle(r, 'p0', {t: 'rastro', a: 'toma', id: 900}, t + 200); ganadas += msg(o, 'cria')?.a === 'toma';
  } assert.equal(ganadas, ESCONDITES.length);
});
test('rastros: caminar lento mientras mira también la espanta, y con 300 ms de demora no', () => {
  const [x, y, cx, cy] = cercaLibre(10, 60), prueba = (ini, pasos) => { const r = nueva(), c = pon(r, 'erizo', 10, T0 - ini); Object.assign(r.players.get('p0'), {x, y}); let t = T0; for (let i = 1; i <= pasos; i++) handle(r, 'p0', {t: 'move', x: Math.round(x - cx * 4 * i), y: Math.round(y - cy * 4 * i)}, t += 120); return c.est; };
  assert.equal(prueba(MIRA + 300, 4), 'huye'); assert.equal(prueba(MIRA, 2), 'oculta'); assert.ok(CICLO > MIRA + 300);
});
test('rastros: si la conexión entrega tres pasos lentos de golpe, no cuenta como correr', () => {
  const [x, y, cx, cy] = cercaLibre(10, 60), r = nueva(), c = pon(r, 'erizo', 10, T0); Object.assign(r.players.get('p0'), {x, y}); let t = T0;
  for (let i = 1; i <= 9; i++) { if (i % 3 === 1) t += 360; handle(r, 'p0', {t: 'move', x: Math.round(x - cx * 4 * i), y: Math.round(y - cy * 4 * i)}, t); } assert.equal(c.est, 'oculta');
});
test('rastros: espantada hacia una red libre, cae y es de quien la espantó', () => {
  const r = nueva(2), c = pon(r, 'erizo', 10, T0), tr = TRAMPAS[1]; const a = Math.atan2(tr.y - c.y, tr.x - c.x), p = r.players.get('p0'); p.x = c.x - Math.cos(a) * 40; p.y = c.y - Math.sin(a) * 40;
  handle(r, 'p0', {t: 'hit', a: 0}, T0 + 10); assert.deepEqual([c.est, c.tr], ['huye', 1]); assert.equal(Object.keys(r.profiles.get('o0').cria.l).length, 0);
  assert.equal(msg(handle(r, 'p1', {t: 'rastro', a: 'toma', id: 900}, T0 + 300), 'cria'), undefined); // en plena carrera nadie la toma
  const out = tick(r, T0 + 20 + c.dur); assert.equal(c.est, 'red'); assert.equal(out.find((o) => o.msg.t === 'cria').conn, 'p0'); assert.equal(r.profiles.get('o0').cria.l.erizo.n, 1); assert.equal(r.profiles.get('o1').cria.l.erizo, undefined);
  tick(r, T0 + 6000 + c.dur); assert.equal(r.bos.l.length, 0); assert.equal(r.profiles.get('o0').cria.l.erizo.n, 1);
});
test('rastros: a la tercera carrera se aburre y se va', () => {
  const b = nuevoBosque(); let c = null; for (let i = 0; !c; i++) { pasoBosque(b, T0 + i, 0); c = b.l[0]; } b.l = [c]; b.repone = T0 + 9 * H; let t = T0 + 100, n = 0;
  while (b.l.length && n < 9) { const q = espantar(b, c, {id: 'x', x: c.x, y: c.y - 200}, t, () => 0.3); if (!q) break; n++; if (q.tr >= 0) return; t += c.dur + 10; pasoBosque(b, t, 0); } assert.ok(n <= 2, String(n));
});
test('rastros: la libreta paga las primeras del día, deja carnada y con cinco se queda una', () => {
  const r = nueva(), f = r.profiles.get('o0'), antes = f.coins; let t = T0; f.masc = {id: 'shiba', nombre: 'Tobi'};
  for (let i = 0; i < PAGAS_DIA + 3; i++) { const c = pon(r, 'conejo', 10, t += 1000); Object.assign(r.players.get('p0'), {x: c.x, y: c.y}); const m = msg(handle(r, 'p0', {t: 'rastro', a: 'toma', id: 900}, t), 'cria'); assert.equal(!!m.masc, i === PARA_MASCOTA - 1); assert.equal(m.nueva, i === 0); }
  assert.equal(f.coins - antes, PAGAS_DIA * CRIATURAS.conejo.paga); assert.equal(f.pesca.cebo, PAGAS_DIA + 3); assert.deepEqual(f.mascs.map((m) => m.id), ['b_conejo']);
  for (const k of IDS_CRIATURA) assert.ok(esMascota(mascotaDe(k)), k);
  assert.equal(msg(handle(r, 'p0', {t: 'rastro', a: 'toma', id: 900}, t + 1000), 'cria'), undefined);
});
test('rastros: la que soltaste vuelve otro día con tu cinta y les paga a las dos personas, aunque no estés', () => {
  const r = nueva(2), a = r.profiles.get('o0'), b = r.profiles.get('o1'), ca = a.coins, cb = b.coins; let c = pon(r, 'rana', 10, T0, {cinta: {o: 'o0', name: 'Persona 0'}}); Object.assign(r.players.get('p1'), {x: c.x, y: c.y});
  r.players.delete('p0'); const m = msg(handle(r, 'p1', {t: 'rastro', a: 'toma', id: 900}, T0 + 500), 'cria'); assert.equal(m.de, 'Persona 0'); assert.equal(b.coins - cb, CRIATURAS.rana.paga + REGALO_CINTA); assert.equal(a.coins, ca);
  const r2 = createRoom(); importWorld(r2, JSON.parse(JSON.stringify(exportWorld(r)))); assert.deepEqual(r2.bos.deuda, r.bos.deuda); assert.equal(r2.bos.cintas[0].o, 'o1');
  const h = join(r, 'p0', {name: 'Persona 0', owner: 'o0'}, T0 + H), out = Array.isArray(h) ? h : h.out; assert.equal(msg(out, 'hello').cinta.n, REGALO_CINTA); assert.equal(a.coins, ca + REGALO_CINTA); assert.equal(r.bos.deuda.o0, undefined);
  c = null; for (let i = 0; i < 400 && !c; i++) { r.bos.l = []; r.bos.repone = 0; pasoBosque(r.bos, T0 + 25 * H + i, 0); c = r.bos.l.find((q) => q.cinta); } assert.equal(c?.cinta.name, 'Persona');
});
test('rastros: la libreta se lee al lado de la casa del hongo', () => {
  const r = nueva(); assert.equal(msg(handle(r, 'p0', {t: 'rastro', a: 'libro'}, T0 + 1000), 'cria'), undefined); Object.assign(r.players.get('p0'), {x: LIBRETA.x, y: LIBRETA.y + 6}); assert.deepEqual(msg(handle(r, 'p0', {t: 'rastro', a: 'libro'}, T0 + 2000), 'cria').l, {});
});
test('rastros: datos raros no rompen nada', () => {
  for (const x of [null, 3, {l: {conejo: {n: -1}, __proto__: {n: 4}, foo: {n: 2}}, dia: 4}]) assert.deepEqual(limpiarCria(x), {l: {}, dia: null});
  assert.deepEqual(exportBosque(importBosque({cintas: [null, {k: 'nada', o: 'a', t: 1}], deuda: {a: {n: 'x'}}})), {cintas: [], deuda: {}});
  const r = nueva(); for (const m of [{}, {a: 'toma'}, {a: 'toma', id: {}}, {a: 9}]) handle(r, 'p0', {t: 'rastro', ...m}, T0 + 1000); assert.ok(OYE > TOMA);
});
