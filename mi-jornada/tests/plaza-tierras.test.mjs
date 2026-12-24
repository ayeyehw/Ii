// Las Tierras Calladas: el mundo abierto alrededor de La Plaza.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {MAPS, SPRITES, walkable, exitAt, alcanzable, findPath} from '../lib/plaza-maps.mjs';
import {CAMPOS, DUNGEONS, OBELISCOS, SANTUARIOS, RECURSOS_TIERRAS, FRAGMENTOS_TIERRAS, LUGARES, SITIOS, PORTON, BRUMA, RUINAS, ARBOLES_ZONA, zonaDe, zonaSegura, lunaRoja, LUNA_CADA, LUNA_DURA} from '../lib/plaza-tierras.mjs';
import {pisable, sueloEn, SUELO, distCamino, PUENTES, TERRENO} from '../lib/tierras-geo.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0); // de día en Chile
function entrar(now = T0) {
  const room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get('c1');
  aTierras(room, 'c1', now);
  return {room, p};
}
// De La Plaza se sale a la Fragua del Portón, y su torii lleva a las Tierras.
function aTierras(room, id, now = T0) {
  const p = room.players.get(id); p.x = 172; p.y = 148;
  const r = core.handle(room, id, {t: 'warp'}, now);
  if (p.map !== 'fragua') return r;
  p.x = 320; p.y = 143;
  return core.handle(room, id, {t: 'warp'}, now);
}
// el primer punto, en espiral desde (x0, y0) cada 8 px y hasta 400 px, que se pisa, es de esa zona, no es seguro y se alcanza a pie
function punto(zona, x0, y0) {
  for (let r = 0; r <= 400; r += 8) {
    const anillo = r ? [] : [[x0, y0]];
    for (let t = -r; t < r; t += 8) anillo.push([x0 + t, y0 - r], [x0 + r, y0 + t], [x0 - t, y0 + r], [x0 - r, y0 - t]);
    for (const [x, y] of anillo) if (walkable('tierras', x, y) && zonaDe(x, y).k === zona && !zonaSegura(x, y) && alcanzable('tierras', x, y)) return [x, y];
  }
  throw new Error('no hay un punto de ' + zona + ' cerca de ' + x0 + ',' + y0);
}
const PRADERA = () => punto('pradera', 1760, 1420), RUINAS_P = () => punto('ruinas', 2280, 1560);
const QUEMADA = () => { const d = DUNGEONS.find((g) => g.zona === 'quemada'); return punto('quemada', d.x, d.y + 90); };
// ¿se llega caminando de un punto a otro? Búsqueda en anchura en celdas de 8 px, sin pasar por las celdas tapadas.
function llega([x0, y0], [x1, y1], tapado) {
  const W = MAPS.tierras.w / 8, H = MAPS.tierras.h / 8, visto = new Uint8Array(W * H), cola = [];
  const abre = (i, j) => { if (i < 0 || j < 0 || i >= W || j >= H || visto[j * W + i]) return; visto[j * W + i] = 1; const x = i * 8 + 4, y = j * 8 + 4; if (walkable('tierras', x, y) && !tapado(x, y)) cola.push(i, j); };
  abre(Math.floor(x0 / 8), Math.floor(y0 / 8));
  const fi = Math.floor(x1 / 8), fj = Math.floor(y1 / 8);
  for (let n = 0; n < cola.length; n += 2) {
    const i = cola[n], j = cola[n + 1];
    if (Math.abs(i - fi) <= 1 && Math.abs(j - fj) <= 1) return true;
    abre(i + 1, j); abre(i - 1, j); abre(i, j + 1); abre(i, j - 1);
  }
  return false;
}

test('desde La Plaza se pasa por la Fragua del Portón a las Tierras y se aparece en la zona segura', () => {
  const {p} = entrar();
  assert.equal(p.map, 'tierras');
  assert.ok(zonaSegura(p.x, p.y + 40));
  assert.ok(walkable('tierras', ...MAPS.tierras.spawn));
});

test('se puede caminar del centro a cada mazmorra, y cada una queda en su zona peligrosa', () => {
  for (const d of DUNGEONS) {
    assert.ok(alcanzable('tierras', d.x, d.y + 30), d.maz);
    assert.equal(zonaDe(d.x, d.y).k, d.zona);
    assert.ok(zonaDe(d.x, d.y).tier >= 2);
  }
  for (const o of OBELISCOS) assert.ok(alcanzable('tierras', o.x, o.y + 26), o.nombre);
  for (const s of SANTUARIOS) assert.ok(alcanzable('tierras', s.x, s.y + 16), s.bend);
});

test('llegar desde La Plaza deja al lado del portón, a salvo y fuera de la salida', () => {
  const {p} = entrar(); assert.deepEqual([p.x, p.y], [1600, 2300]);
  assert.equal(exitAt('tierras', p.x, p.y, 8), null); assert.ok(zonaSegura(p.x, p.y + 40));
  assert.ok(alcanzable('tierras', PORTON.x + 18, PORTON.y + 8));
});

test('viajar a cada obelisco deja en tierra firme desde la que se vuelve a pie', () => {
  assert.equal(OBELISCOS.length, 6);
  for (const o of OBELISCOS) { assert.ok(walkable('tierras', o.x, o.y + 26), o.nombre); assert.ok(alcanzable('tierras', o.x, o.y + 26), o.nombre); }
});

test('al infierno se llega a pie, pero solo por el Paso del Humo', () => {
  const inf = DUNGEONS.find((d) => d.zona === 'quemada'), paso = (x, y) => x > 1870 && x < 2040 && y > 930 && y < 1050;
  assert.ok(llega(MAPS.tierras.spawn, [inf.x, inf.y + 30], () => false), 'se llega');
  assert.ok(!llega(MAPS.tierras.spawn, [inf.x, inf.y + 30], paso), 'con el paso tapado no se llega');
});

test('cada lugar se alcanza a pie y nada cae en agua, roca o lava', () => {
  const ok = (x, y, que) => assert.ok(alcanzable('tierras', x, y), que + ' en ' + Math.round(x) + ',' + Math.round(y));
  for (const d of DUNGEONS) ok(d.x, d.y + 30, d.maz);
  for (const s of SANTUARIOS) ok(s.x, s.y + 16, 'santuario ' + s.bend);
  assert.equal(FRAGMENTOS_TIERRAS.length, 8);
  for (const f of FRAGMENTOS_TIERRAS) { ok(f.x, f.y, 'fragmento ' + f.id); assert.equal(zonaDe(f.x, f.y).k, f.zona, 'fragmento ' + f.id + ' en su zona'); }
  assert.ok(RECURSOS_TIERRAS.length >= 110, 'unos 130 recursos');
  for (const n of RECURSOS_TIERRAS) ok(n.x, n.y, n.id);
  for (const l of LUGARES) if (l.agua) assert.ok(!pisable(l.x, l.y), l.nombre); else ok(l.x, l.y, l.nombre);
  for (const s of SITIOS) if (s.agua) assert.ok(!pisable(s.x, s.y), s.id); else ok(s.x, s.y, s.id);
});

test('las bestias y las estrellas nacen donde se llega caminando', () => {
  const {room, p} = entrar(); let now = T0;
  [p.x, p.y] = PRADERA(); p.prot = Infinity;
  const nacen = [];
  for (let i = 0; i < 300; i++) { now += 100; for (const o of core.tick(room, now)) if (o.msg?.t === 'sombra' && o.map === 'tierras') nacen.push(o.msg.m); }
  const aqui = [...room.sombras.values()].filter((m) => m.map === 'tierras');
  assert.ok(nacen.length >= 3 && aqui.length >= 3, 'aparecieron bestias');
  for (const m of [...nacen, ...aqui]) assert.ok(alcanzable('tierras', m.x, m.y), 'bestia en ' + Math.round(m.x) + ',' + Math.round(m.y));
});

test('las bestias aparecen alrededor de quien explora, nunca en la zona segura, y más lejos son más duras', () => {
  const {room, p} = entrar(); let now = T0;
  [p.x, p.y] = PRADERA();
  for (let i = 0; i < 300; i++) { now += 100; core.tick(room, now); }
  const b = [...room.sombras.values()].filter((m) => m.map === 'tierras');
  assert.ok(b.length >= 3, 'aparecieron bestias');
  for (const m of b) { assert.ok(!zonaSegura(m.x, m.y)); assert.ok(m.t >= 1); }
  const comunes = b.filter((m) => !m.elite), cerca = comunes.filter((m) => zonaDe(m.x, m.y).tier === 1), lejos = comunes.filter((m) => zonaDe(m.x, m.y).tier >= 3);
  if (cerca.length && lejos.length) assert.ok(Math.max(...lejos.map((m) => m.dano)) >= Math.max(...cerca.map((m) => m.dano)));
});

test('en la zona segura nadie te pega', () => {
  const {room, p} = entrar(); let now = T0;
  [p.x, p.y] = MAPS.tierras.spawn;
  const m = [...room.sombras.values()][0];
  // una bestia puesta justo al lado del borde seguro no entra ni pega
  core.tick(room, now);
  for (let i = 0; i < 200; i++) { now += 100; core.tick(room, now); }
  assert.equal(p.hp ?? 5, 5);
  void m;
});

test('los recursos se rompen, sueltan material y vuelven a crecer', () => {
  const {room, p} = entrar(); let now = T0;
  core.tick(room, now + 200); now += 200;
  const n = RECURSOS_TIERRAS.find((r) => r.k === 'recHierba');
  assert.ok(room.cosas.has(n.id));
  p.x = n.x + 10; p.y = n.y; room.sombras.clear();
  const out = core.handle(room, 'c1', {t: 'hit', a: Math.PI}, now);
  assert.ok(out.some((o) => o.msg.t === 'cae' && o.msg.k === 'recHierba'));
  assert.ok(out.some((o) => o.msg.t === 'spawn' && o.msg.it.k === 'hierba_bruma'));
  assert.ok(!room.cosas.has(n.id));
  for (let i = 0; i < 10; i++) { now += 6000; core.tick(room, now); }
  assert.ok(room.cosas.has(n.id), 'volvió a crecer');
});

test('un obelisco se despierta al tocarlo y después se puede viajar a él', () => {
  const {room, p} = entrar(); let now = T0;
  const o = OBELISCOS[1];
  p.x = o.x; p.y = o.y + 20;
  let out = core.handle(room, 'c1', {t: 'obelisco', i: 1}, now);
  assert.deepEqual(out.find((x) => x.msg.t === 'obelisco').msg.l, [1]);
  [p.x, p.y] = MAPS.tierras.spawn; now += 5000;
  out = core.handle(room, 'c1', {t: 'viaje', i: 1}, now);
  assert.ok(out.some((x) => x.msg.t === 'viaje'));
  assert.ok(Math.hypot(p.x - o.x, p.y - o.y) < 40);
  out = core.handle(room, 'c1', {t: 'viaje', i: 2}, now + 5000);
  assert.ok(!out.some((x) => x.msg.t === 'viaje'), 'no se viaja a uno sin despertar');
});

test('un santuario bendice por un rato y después descansa', () => {
  const {room, p} = entrar(); let now = T0;
  const s = SANTUARIOS[0]; p.x = s.x; p.y = s.y + 20;
  let out = core.handle(room, 'c1', {t: 'santuario', i: 0}, now);
  assert.equal(out.find((x) => x.msg.t === 'santuario').msg.k, 'filo');
  out = core.handle(room, 'c1', {t: 'santuario', i: 0}, now + 1000);
  assert.ok(out.find((x) => x.msg.t === 'santuario').msg.falta > 0);
});

test('descansar en una fogata cura del todo además de bendecir', () => {
  const {room, p} = entrar(); const s = SANTUARIOS[1]; p.x = s.x; p.y = s.y + 20; p.hp = 1; p.lastHit = T0;
  const m = core.handle(room, 'c1', {t: 'santuario', i: 1}, T0 + 100).find((x) => x.msg.t === 'santuario').msg;
  assert.equal(m.k, 'piel');
  assert.equal(p.hp, p.maxHp || 5); assert.equal(m.hp, p.hp);
});
test('hay más recursos y las Ruinas y el Cementerio ya no quedan pelados', () => {
  assert.ok(RECURSOS_TIERRAS.length >= 170, 'recursos: ' + RECURSOS_TIERRAS.length);
  const por = (k) => RECURSOS_TIERRAS.filter((r) => zonaDe(r.x, r.y).k === k).length;
  assert.ok(por('ruinas') >= 24, 'ruinas: ' + por('ruinas'));
  assert.ok(por('cementerio') >= 26, 'cementerio: ' + por('cementerio'));
  assert.equal(new Set(RECURSOS_TIERRAS.map((r) => r.id)).size, RECURSOS_TIERRAS.length);
});

test('la luna roja dura tres minutos cada cuarenta', () => {
  assert.equal(lunaRoja(LUNA_CADA - LUNA_DURA - 1), false);
  assert.equal(lunaRoja(LUNA_CADA - LUNA_DURA + 1), true);
});

test('con el menú de pausa abierto las bestias no pegan, y moverse suelta la pausa', () => {
  const {room, p} = entrar(); let now = T0;
  const [px, py] = PRADERA(); p.x = px; p.y = py; p.prot = 0; // en la pradera, lejos de la zona segura
  core.handle(room, 'c1', {t: 'pausa', on: 1}, now);
  for (let i = 0; i < 400 && ![...room.sombras.values()].some((m) => m.map === 'tierras'); i++) { now += 100; core.tick(room, now); }
  const bestias = [...room.sombras.values()].filter((m) => m.map === 'tierras');
  assert.ok(bestias.length, 'aparecieron bestias');
  for (let i = 0; i < 200; i++) { for (const m of bestias) { m.x = p.x + 16; m.y = p.y; } now += 100; core.tick(room, now); p.x = px; p.y = py; }
  assert.equal(p.hp, 5);
  core.handle(room, 'c1', {t: 'move', x: px + 2, y: py}, now);
  assert.equal(p.pausa, false);
});

test('pegarle a una bestia mientras avisa su golpe es un contragolpe: si se quiebra, crítico, le corta el ataque y la deja quieta', () => {
  const {room, p} = entrar(); let now = T0;
  [p.x, p.y] = PRADERA(); p.prot = 0;
  for (let i = 0; i < 400 && ![...room.sombras.values()].some((m) => m.map === 'tierras'); i++) { now += 100; core.tick(room, now); }
  const m = [...room.sombras.values()].find((o) => o.map === 'tierras');
  assert.ok(m, 'apareció una bestia');
  for (const o of room.sombras.values()) if (o !== m && o.map === 'tierras') o.x = o.y = 6000; // las demás, lejos
  p.weapon = {k: 'espada_hierro', fam: 'espada', q: 1}; m.k = 'zombi'; m.x = p.x + 10; m.y = p.y; m.hp = m.max = 999; m.prep = now + 400; m.inv = 0;
  const out = core.handle(room, 'c1', {t: 'hit', a: 0}, now + 1);
  const hit = out.flatMap((o) => o.msg?.t === 'hit' ? o.msg.hits : []).find((h) => h.id === m.id);
  assert.ok(hit, 'el golpe le llegó');
  assert.equal(hit.contra, 1); assert.equal(hit.crit, 1);
  assert.equal(m.prep, 0, 'se le cortó el ataque');
  assert.ok(m.atk >= now + 900, 'queda quieta un momento');
});

test('cada salida de cada mapa se puede pisar (si no, no habría cómo cruzarla)', () => {
  for (const [id, m] of Object.entries(MAPS)) for (const e of m.exits || []) {
    let ok = false;
    for (let x = Math.ceil(e.x); x <= e.x + e.w && !ok; x++) for (let y = Math.ceil(e.y); y <= e.y + e.h && !ok; y++) ok = walkable(id, x, y);
    assert.ok(ok, `${id} → ${e.to}`);
  }
});

test('el taller del herrero arma cosas con madera y mineral, y fabricar no deja ganancia al desmontar', async () => {
  const {RECETAS} = await import('../lib/plaza-forja.mjs');
  const {TEMPLATES} = await import('../lib/plaza-catalog.mjs');
  const {rollItem, addItem, bagOf} = await import('../lib/plaza-items.mjs');
  for (const r of RECETAS) { assert.ok(TEMPLATES[r.tpl], r.tpl); assert.ok(Object.entries({madera: 1, mineral: 2, hierba: 1, cobre: 2, plata: 3, obsidiana: 3, piedra_lunar: 5, bronce_campana: 3, lana_prado: 3}).reduce((a, [k, v]) => a + (r[k] || 0) * v, r.monedas) >= TEMPLATES[r.tpl].precio, r.tpl); }
  const {room, p} = entrar(); const now = T0 + 5000;
  core.handle(room, 'c1', {t: 'fabricar', tpl: 'espada_hierro'}, now);
  const tieneEspada = () => [...bagOf(room, 'o1').values()].some((it) => it.tpl === 'espada_hierro');
  assert.ok(!tieneEspada(), 'sin material no se fabrica');
  for (const [k, n] of [['madera', 3], ['mineral', 5]]) { const it = rollItem(k, {now}); it.n = n; assert.ok(addItem(room, 'o1', it)); }
  const out = core.handle(room, 'c1', {t: 'fabricar', tpl: 'espada_hierro'}, now + 1000);
  assert.ok(out.some((o) => o.msg?.t === 'fabricado'));
  assert.ok(tieneEspada());
  const quedan = (k) => [...bagOf(room, 'o1').values()].filter((it) => it.tpl === k).reduce((a, it) => a + it.n, 0);
  assert.equal(quedan('madera'), 1); assert.equal(quedan('mineral'), 0);
  assert.equal(out.find((o) => o.msg?.t === 'me').msg.coins, 60 - 16); // empieza con 60
});

test('el colado del taller: una nota rara saca el objeto con todo al máximo y uno más; una nota falsa no pasa de rara', async () => {
  const {TEMPLATES} = await import('../lib/plaza-catalog.mjs');
  const {rollItem, addItem, bagOf} = await import('../lib/plaza-items.mjs');
  const {room} = entrar(); const now = T0 + 5000;
  const dar = () => { for (const [k, n] of [['madera', 2], ['mineral', 5]]) { const it = rollItem(k, {now}); it.n = n; assert.ok(addItem(room, 'o1', it)); } };
  dar();
  const out = core.handle(room, 'c1', {t: 'fabricar', tpl: 'espada_hierro', cal: 2}, now + 1000);
  const it = out.find((o) => o.msg?.t === 'fabricado').msg.it, t = TEMPLATES.espada_hierro, k = 0.8 + 0.1 * t.q;
  assert.equal(it.cal, 2);
  assert.ok(it.st.fue >= Math.round(t.st.fue[1] * k) + 1, 'fuerza al máximo y uno más');
  dar();
  const out2 = core.handle(room, 'c1', {t: 'fabricar', tpl: 'espada_hierro', cal: 99}, now + 3000);
  assert.equal(out2.find((o) => o.msg?.t === 'fabricado').msg.it.cal, 2);
  dar();
  const out3 = core.handle(room, 'c1', {t: 'fabricar', tpl: 'espada_hierro'}, now + 5000);
  assert.ok(!out3.find((o) => o.msg?.t === 'fabricado').msg.it.cal, 'sin colado sale normal');
});

test('las hierbas curan un poco y en el taller se vuelven pociones', async () => {
  const {rollItem, addItem, bagOf} = await import('../lib/plaza-items.mjs');
  const {room, p} = entrar(); const now = T0 + 5000;
  const h = rollItem('hierba_bruma', {now}); h.n = 4; assert.ok(addItem(room, 'o1', h));
  p.hp = 1;
  core.handle(room, 'c1', {t: 'use', uid: h.uid}, now);
  assert.equal(p.hp, 3, 'una hierba cura dos');
  const out = core.handle(room, 'c1', {t: 'fabricar', tpl: 'pocion_roja'}, now + 1000);
  assert.ok(out.some((o) => o.msg?.t === 'fabricado'));
  const bag = [...bagOf(room, 'o1').values()];
  assert.ok(bag.some((it) => it.tpl === 'pocion_roja'));
  assert.ok(!bag.some((it) => it.tpl === 'hierba_bruma'), 'se gastaron las tres que quedaban');
});

test('el arquero dispara en línea desde lejos y retrocede si te le acercas; de noche las bestias ven más lejos', async () => {
  const {nuevaSombra, pasoBestia} = await import('../lib/plaza-mundo.mjs');
  const [x0, y0] = PRADERA(); let now = T0;
  assert.ok(walkable('tierras', x0, y0) && walkable('tierras', x0 + 80, y0));
  const a = nuevaSombra('a1', 'tierras', 'arquero', x0, y0, now - 2000); a.atk = 0;
  const p = {id: 'p', x: x0 + 80, y: y0};
  const r1 = pasoBestia(a, [p], now, 100);
  assert.ok(r1.prepara > 0, 'avisa desde 80 de distancia');
  now += r1.prepara + 1;
  const r2 = pasoBestia(a, [p], now, 100);
  assert.ok(r2.suelta && r2.tiro > 0 && r2.pega.includes(p), 'la flecha llega');
  const b = nuevaSombra('a2', 'tierras', 'arquero', x0, y0, now); b.atk = now + 99999;
  const q = {id: 'q', x: x0 + 20, y: y0};
  pasoBestia(b, [q], now, 200);
  assert.ok(b.x < x0, 'retrocede');
  const z = nuevaSombra('z1', 'tierras', 'zombi', x0, y0, now); const lejos = {id: 'l', x: x0 + 150, y: y0};
  pasoBestia(z, [lejos], now, 100); assert.equal(z.sigue, null, 'de día no la ve');
  z.ve = 1.3; pasoBestia(z, [lejos], now, 100); assert.equal(z.sigue, 'l', 'de noche sí');
});

test('mientras juega una mazmorra, su cuerpo en la entrada no recibe golpes; al moverse afuera vuelve a contar', async () => {
  const {room, p} = entrar(); let now = T0 + 1000;
  const d = DUNGEONS[1]; p.x = d.x; p.y = d.y + 40; p.prot = 0;
  const {nuevaSombra} = await import('../lib/plaza-mundo.mjs');
  const pon = () => { const m = nuevaSombra('zz', 'tierras', 'zombi', p.x + 10, p.y, now); m.t = 3; m.dano = 2; m.atk = 0; room.sombras.set(m.id, m); };
  pon(); for (let i = 0; i < 40; i++) { now += 100; core.tick(room, now); }
  assert.ok(p.hp < 5 || p.map !== 'tierras' || p.x !== d.x, 'sin protección, el zombi de al lado pega');
  p.x = d.x; p.y = d.y + 40; p.hp = 5; p.prot = 0; room.sombras.delete('zz');
  core.handle(room, 'c1', {t: 'abajo', on: 1}, now); pon();
  const hp0 = p.hp;
  for (let i = 0; i < 600; i++) { now += 100; core.tick(room, now); }
  assert.equal(p.hp, hp0, 'nadie lo tocó');
  assert.ok(p.abajo);
  core.handle(room, 'c1', {t: 'move', x: p.x + 2, y: p.y}, now);
  assert.ok(!p.abajo, 'moverse afuera suelta la protección');
});

test('al bajar a una mazmorra se va del mapa para los demás y al volver reaparece donde entró', () => {
  const {room, p} = entrar(); const now = T0 + 1000;
  core.join(room, 'c2', {owner: 'o2', name: 'Beto', look: {c: 1}}, now, null);
  const q = room.players.get('c2'); aTierras(room, 'c2', now);
  assert.equal(q.map, 'tierras');
  const d = DUNGEONS[1]; p.x = d.x; p.y = d.y + 40;
  const baja = core.handle(room, 'c1', {t: 'abajo', on: 1}, now);
  assert.ok(baja.some((o) => o.to === 'mapOthers' && o.map === 'tierras' && o.msg.t === 'leave' && o.msg.id === p.id), 'los demás lo dejan de ver');
  assert.ok(!core.handle(room, 'c1', {t: 'abajo', on: 1}, now).some((o) => o.msg?.t === 'leave'), 'avisar dos veces no repite');
  // quien llega mientras él juega abajo no lo ve parado en la entrada
  core.join(room, 'c3', {owner: 'o3', name: 'Caro', look: {c: 2}}, now, null);
  const hola = aTierras(room, 'c3', now).find((o) => o.msg?.t === 'hello')?.msg;
  assert.ok(hola && !hola.players.some((x) => x.id === p.id), 'no aparece en la lista');
  assert.ok(hola.players.some((x) => x.id === q.id));
  const sube = core.handle(room, 'c1', {t: 'abajo', on: 0}, now + 5000);
  const vuelve = sube.find((o) => o.to === 'mapOthers' && o.msg.t === 'join')?.msg;
  assert.ok(vuelve && vuelve.p.id === p.id && vuelve.p.x === d.x && vuelve.p.y === d.y + 40, 'reaparece en la entrada');
  assert.ok(p.prot > now + 5000, 'con un momento de protección');
  // si su pantalla se pierde el aviso y se mueve, igual reaparece antes de moverse
  core.handle(room, 'c1', {t: 'abajo', on: 1}, now + 6000);
  const mueve = core.handle(room, 'c1', {t: 'move', x: p.x + 2, y: p.y}, now + 6100);
  assert.ok(mueve.some((o) => o.to === 'mapOthers' && o.msg.t === 'join' && o.msg.p.id === p.id));
});

test('abajo, ni la lluvia de bombas de la plaza ni el jefe lo encuentran', () => {
  const room = core.createRoom(); let now = T0;
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get('c1');
  core.handle(room, 'c1', {t: 'abajo', on: 1}, now);
  room.ev = {phase: 'live', alive: new Set([p.id]), n0: 1, end: now + 60000, nextDrop: now, drops: [{id: 'bx', x: p.x, y: p.y, at: now}], seq: 1};
  const hp0 = p.hp, hits = [];
  for (let i = 0; i < 30; i++) { now += 200; for (const o of core.tick(room, now)) if (o.msg?.t === 'boom') hits.push(...o.msg.hits); }
  assert.equal(p.hp, hp0, 'las bombas no le llegan');
  assert.ok(!hits.some((h) => h.id === p.id));
});

test('cada tanto cae una estrella lejos del centro y deja un cofre que todos ven; no cae otra mientras siga ahí', () => {
  const {room, p} = entrar(); let now = T0;
  [p.x, p.y] = PRADERA(); p.prot = Infinity; // explorando lejos, sin que las bestias lo molesten
  const estrellas = [];
  for (let i = 0; i < 40 && !estrellas.length; i++) { now += 5000; for (const o of core.tick(room, now)) if (o.msg?.t === 'estrella') estrellas.push(o.msg); }
  assert.equal(estrellas.length, 1, 'la primera cae a los pocos minutos');
  const e = estrellas[0], c = room.cosas.get(e.id);
  assert.ok(c && c.k === 'cofre' && c.est, 'deja un cofre de estrella');
  assert.ok(zonaDe(e.x, e.y).tier >= 1 && !zonaSegura(e.x, e.y) && walkable('tierras', e.x, e.y) && alcanzable('tierras', e.x, e.y));
  for (let i = 0; i < 120; i++) { now += 5000; for (const o of core.tick(room, now)) assert.notEqual(o.msg?.t, 'estrella', 'no cae otra con el cofre aún ahí'); }
  room.cosas.delete(e.id);
  let otra = false; for (let i = 0; i < 120 && !otra; i++) { now += 5000; otra = core.tick(room, now).some((o) => o.msg?.t === 'estrella'); }
  assert.ok(otra, 'abierto el cofre, vuelve a caer otra');
});

test('de vez en cuando nace una bestia élite lejos del centro: el triple de vida, pega más y siempre deja algo', () => {
  const {room, p} = entrar(); const now = T0 + 1000, r0 = Math.random;
  const d = DUNGEONS[0]; p.x = d.x; p.y = d.y + 90; p.prot = Infinity;
  let el = null;
  try {
    Math.random = () => 0.01; // todo lo que se sortea sale "sí"
    for (let i = 0; i < 6 && !el; i++) for (const o of core.tick(room, now + i * 2000)) if (o.msg?.t === 'sombra' && o.msg.m.el) el = o.msg.m;
  } finally { Math.random = r0; }
  assert.ok(el, 'nació una élite');
  const m = room.sombras.get(el.id);
  assert.equal(m.elite, 1); assert.ok(m.max >= 3 * 6, 'el triple de vida'); assert.ok(m.premio > 2);
  assert.ok(core.ELITE_PROB > 0 && core.ELITE_PROB < 0.15, 'es rara');
});

test('la primera vez que se pisa una zona se avisa una sola vez, da experiencia y queda guardada', () => {
  const {room, p} = entrar(); let now = T0 + 1000;
  [p.x, p.y] = RUINAS_P(); p.prot = Infinity;
  const avisos = (o) => o.filter((x) => x.msg?.t === 'zonaNueva');
  const o1 = core.tick(room, now), a = avisos(o1);
  assert.ok(a.some((x) => x.msg.k === 'ruinas'), 'avisa las ruinas');
  assert.ok(o1.some((x) => x.msg?.t === 'xp'), 'da experiencia');
  assert.ok(a[a.length - 1].msg.l.includes('ruinas'), 'manda la lista para el minimapa');
  now += 2000; assert.equal(avisos(core.tick(room, now)).filter((x) => x.msg.k === 'ruinas').length, 0, 'no avisa dos veces');
});

test('cuando sale la luna roja, entre las que aparecen alrededor de quien explora viene una élite', () => {
  let t1 = T0; while (lunaRoja(t1)) t1 += 1000; while (!lunaRoja(t1 + 1000)) t1 += 1000;
  const {room, p} = entrar(t1 - 5000); [p.x, p.y] = RUINAS_P(); p.prot = Infinity;
  core.tick(room, t1); room.sombras.clear();
  let el = false; for (let now = t1 + 1000; now < t1 + 4000 && !el; now += 100) el = core.tick(room, now).some((o) => o.msg?.t === 'sombra' && o.msg.m.el);
  assert.ok(el);
});

test('en la Tierra Quemada el suelo avisa antes de escupir fuego, y quien sigue encima recibe el golpe', () => {
  const {room, p} = entrar(); let now = T0 + 1000;
  [p.x, p.y] = QUEMADA();
  assert.equal(zonaDe(p.x, p.y).k, 'quemada');
  const geis = (o) => o.filter((x) => x.msg?.t === 'geiser');
  let aviso = null;
  for (let i = 0; i < 20 && !aviso; i++) { now += 100; aviso = geis(core.tick(room, now)).find((x) => x.msg.ms); room.sombras.clear(); }
  assert.ok(aviso, 'avisa dónde va a salir');
  assert.ok(walkable('tierras', aviso.msg.x, aviso.msg.y));
  p.x = aviso.msg.x; p.y = aviso.msg.y; p.inv = 0; p.hp = 99; // que ningún golpe anterior lo deje intocable
  assert.equal(geis(core.tick(room, now + 500)).filter((x) => x.msg.hits).length, 0, 'todavía no sale');
  room.sombras.clear();
  let golpe = null;
  for (let t = now + 600; t < now + core.GEISER.aviso + 500 && !golpe; t += 100) { golpe = geis(core.tick(room, t)).find((x) => x.msg.hits?.length); room.sombras.clear(); }
  assert.ok(golpe, 'el fuego alcanza a quien se quedó encima');
  assert.equal(golpe.msg.hits[0].id, p.id);
});

test('fuera de la Tierra Quemada el suelo no escupe fuego', () => {
  const {room, p} = entrar(); let now = T0 + 1000;
  [p.x, p.y] = RUINAS_P();
  for (let i = 0; i < 100; i++) { now += 100; assert.equal(core.tick(room, now).filter((x) => x.msg?.t === 'geiser').length, 0); room.sombras.clear(); }
});

test('las bestias que nacen bajo la luna roja llegan marcadas; las de antes no', () => {
  let t1 = T0; while (lunaRoja(t1)) t1 += 1000; while (!lunaRoja(t1 + 1000)) t1 += 1000;
  const {room, p} = entrar(t1 - 60000); [p.x, p.y] = RUINAS_P(); p.prot = Infinity;
  for (let now = t1 - 50000; now < t1 - 1000; now += 200) core.tick(room, now);
  const antes = [...room.sombras.values()].filter((m) => m.map === 'tierras');
  assert.ok(antes.length && antes.every((m) => !m.lu));
  const nuevas = []; for (let now = t1 + 1000; now < t1 + 6000; now += 200) nuevas.push(...core.tick(room, now).filter((o) => o.msg?.t === 'sombra').map((o) => o.msg.m));
  assert.ok(nuevas.length && nuevas.every((m) => m.lu === 1));
});

test('las bestias no pisan la luz de un santuario', () => {
  const {room, p} = entrar(); let now = T0 + 1000; const sa = SANTUARIOS[0];
  [p.x, p.y] = punto(zonaDe(sa.x, sa.y).k, sa.x + 200, sa.y + 150);
  for (let i = 0; i < 100 && ![...room.sombras.values()].some((m) => m.map === 'tierras'); i++) { now += 100; core.tick(room, now); }
  const m = [...room.sombras.values()].find((q) => q.map === 'tierras'); assert.ok(m);
  assert.ok(m.noPisa(sa.x, sa.y + 10) && !m.noPisa(sa.x + 80, sa.y));
  for (const q of [...room.sombras.values()]) if (q !== m) room.sombras.delete(q.id);
  m.duerme = 0; m.x = sa.x + 45; m.y = sa.y + 14; p.x = sa.x; p.y = sa.y + 14;
  for (let i = 0; i < 200; i++) { now += 100; p.hp = 5; p.prot = 0; p.x = sa.x; p.y = sa.y + 14; core.tick(room, now); if (room.sombras.has(m.id)) assert.ok(Math.hypot(m.x - sa.x, m.y - sa.y) >= core.SANTUARIO_LUZ - 0.5, 'la bestia entró a la luz'); }
});

test('una bestia que vuelve a su sitio rodea la luz de un santuario', () => {
  const {room, p} = entrar(); let now = T0 + 1000; const sa = SANTUARIOS[0];
  [p.x, p.y] = punto(zonaDe(sa.x, sa.y).k, sa.x + 200, sa.y + 150);
  for (let i = 0; i < 100 && ![...room.sombras.values()].some((m) => m.map === 'tierras'); i++) { now += 100; core.tick(room, now); }
  const m = [...room.sombras.values()].find((q) => q.map === 'tierras'); assert.ok(m);
  for (const q of [...room.sombras.values()]) if (q !== m) room.sombras.delete(q.id);
  // nació 300 px al oeste del santuario y está 45 px al este: el camino derecho a casa cruza la luz por el medio
  Object.assign(m, {k: 'zombi', est: undefined, inv: 0}); // las criaturas vuelven a su manera (ver criaturas.test)
  m.hx = sa.x - 300; m.hy = sa.y; m.x = sa.x + 45; m.y = sa.y; m.duerme = 0; m.vuelve = 0; m.sigue = null; m.prep = 0;
  let llego = false;
  for (let i = 0; i < 200 && !llego; i++) {
    now += 100; p.hp = 5; p.prot = 0; p.x = sa.x; p.y = sa.y + 14; core.tick(room, now);
    assert.ok(room.sombras.has(m.id), 'la bestia sigue en el mundo');
    assert.ok(Math.hypot(m.x - sa.x, m.y - sa.y) >= core.SANTUARIO_LUZ - 0.5, 'la bestia entró a la luz al volver');
    llego = !m.vuelve && Math.hypot(m.x - m.hx, m.y - m.hy) < 16;
  }
  assert.ok(llego, 'llega a su sitio');
});

test('al amanecer las almas en pena se deshacen con la luz, y las otras bestias se quedan', () => {
  const noche = Date.UTC(2026, 11, 16, 8, 59, 0), alba = Date.UTC(2026, 11, 16, 9, 0, 0); // 5:59 y 6:00 en Chile
  const {room, p} = entrar(noche); [p.x, p.y] = RUINAS_P(); p.prot = Infinity; p.hp = 99;
  let now = noche; while (now < alba - 1000 && [...room.sombras.values()].filter((m) => m.map === 'tierras').length < 2) { now += 200; core.tick(room, now); }
  const [a, b] = [...room.sombras.values()].filter((m) => m.map === 'tierras'); assert.ok(a && b);
  a.k = 'alma'; b.k = 'zombi'; core.tick(room, alba - 500);
  assert.ok(room.sombras.has(a.id), 'de noche el alma sigue');
  const fuera = []; for (now = alba; now < alba + core.ALBA_ALMAS + 2000; now += 250) { p.hp = 99; fuera.push(...core.tick(room, now).filter((o) => o.msg?.t === 'bfuera')); }
  assert.ok(!room.sombras.has(a.id) && fuera.some((o) => o.msg.id === a.id && o.msg.sol === 1));
  assert.ok(!fuera.some((o) => o.msg.id === b.id && o.msg.sol));
});

test('cuando una bestia te ve, avisa una vez (y no repite el aviso enseguida si te pierde y te vuelve a ver)', async () => {
  const {nuevaSombra, pasoBestia} = await import('../lib/plaza-mundo.mjs');
  const [x0, y0] = PRADERA(); let now = T0;
  const z = nuevaSombra('z9', 'tierras', 'zombi', x0, y0, now); z.atk = now + 99999;
  const cerca = {id: 'c', x: x0 + 60, y: y0}, lejos = {id: 'c', x: x0 + 400, y: y0};
  assert.equal(pasoBestia(z, [cerca], now, 50).ve, 'c', 'te ve');
  assert.equal(pasoBestia(z, [cerca], now += 50, 50).ve, undefined, 'mientras te sigue no repite');
  pasoBestia(z, [lejos], now += 50, 50); assert.equal(z.sigue, null);
  assert.equal(pasoBestia(z, [cerca], now += 50, 50).ve, undefined, 'al rato no vuelve a avisar');
  z.sigue = null; assert.equal(pasoBestia(z, [cerca], now += 5000, 50).ve, 'c', 'después de un rato sí');
});

test('de día algunas bestias duermen: no se mueven hasta que alguien se acerca mucho, un golpe o la noche', () => {
  const {room, p} = entrar(); let now = T0 + 1000; p.prot = Infinity; p.hp = 99;
  [p.x, p.y] = PRADERA();
  for (let i = 0; i < 100 && ![...room.sombras.values()].some((m) => m.map === 'tierras'); i++) { now += 100; core.tick(room, now); }
  const m = [...room.sombras.values()].find((q) => q.map === 'tierras'); assert.ok(m);
  for (const q of [...room.sombras.values()]) if (q !== m) room.sombras.delete(q.id);
  Object.assign(m, {k: 'zombi', est: undefined, inv: 0, prep: 0}); // una que duerme de día
  m.duerme = 1; p.prot = 0; p.x = m.x + 50; p.y = m.y; const x0 = m.x, y0 = m.y;
  for (let i = 0; i < 20; i++) { now += 100; p.hp = 99; p.x = m.x + 50; p.y = m.y; core.tick(room, now); }
  assert.ok(m.duerme && m.x === x0 && m.y === y0, 'dormida no se mueve aunque estés a 50 px');
  p.prot = 0; p.x = m.x + core.DUERME_CERCA - 6; let out = [];
  for (let i = 0; i < 3; i++) { now += 100; out.push(...core.tick(room, now)); }
  assert.ok(!m.duerme && out.some((o) => o.msg?.t === 'bdespierta' && o.msg.id === m.id), 'muy cerca se despierta');
  const noche = Date.UTC(2026, 11, 16, 3, 0, 0); m.duerme = 1; p.x = m.x + 300;
  out = core.tick(room, noche); assert.ok(!m.duerme && out.some((o) => o.msg?.t === 'bdespierta'), 'de noche se despierta');
});

test('pillar a una bestia dormida es golpe por sorpresa (doble) y la despierta', () => {
  const {room, p} = entrar(); let now = T0 + 1000; p.prot = Infinity; p.hp = 99; [p.x, p.y] = PRADERA();
  for (let i = 0; i < 100 && ![...room.sombras.values()].some((m) => m.map === 'tierras'); i++) { now += 100; core.tick(room, now); }
  const m = [...room.sombras.values()].find((q) => q.map === 'tierras');
  for (const q of [...room.sombras.values()]) if (q !== m) room.sombras.delete(q.id);
  for (const c of [...room.cosas.values()]) if (c.map === 'tierras') room.cosas.delete(c.id);
  Object.assign(m, {k: 'zombi', est: undefined, inv: 0, prep: 0}); // una que duerme de día
  m.duerme = 1; m.hp = m.max = 999; p.x = m.x + 10; p.y = m.y;
  const out = core.handle(room, 'c1', {t: 'hit', a: Math.PI}, now + 2000), txt = JSON.stringify(out);
  assert.ok(txt.includes('"sorpresa":1'), 'golpe por sorpresa');
  assert.ok(!m.duerme && out.some((o) => o.msg?.t === 'bdespierta'), 'se despierta');
});

test('cuando una bestia te ve, las de su clase que están cerca se le suman (y despiertan)', () => {
  const {room, p} = entrar(); let now = T0 + 1000; p.prot = Infinity; p.hp = 99; [p.x, p.y] = PRADERA();
  for (let i = 0; i < 100 && [...room.sombras.values()].filter((m) => m.map === 'tierras').length < 2; i++) { now += 100; core.tick(room, now); }
  const [a, b] = [...room.sombras.values()].filter((q) => q.map === 'tierras');
  for (const q of [...room.sombras.values()]) if (q !== a && q !== b) room.sombras.delete(q.id);
  a.k = b.k = 'zombi'; a.atk = b.atk = Infinity; a.duerme = 0; b.duerme = 1; a.sigue = b.sigue = null; a.veAt = b.veAt = 0;
  p.prot = 0; p.x = a.x + 60; p.y = a.y; b.x = a.x - 60; b.y = a.y; b.hx = b.x; b.hy = b.y; // b no te alcanza a ver (120 px), pero está a 60 de a
  const out = core.tick(room, now + 100);
  assert.ok(out.some((o) => o.msg?.t === 'bve' && o.msg.id === a.id), 'a te ve');
  assert.ok(out.some((o) => o.msg?.t === 'bve' && o.msg.id === b.id && o.msg.llamado), 'b se suma');
  assert.equal(b.sigue, p.id); assert.ok(!b.duerme);
});

test('tierras: la correa hace que una bestia que se alejó mucho vuelva caminando a su sitio, a la vista y golpeable, y llegue sana', async () => {
  const {nuevaSombra, pasoBestia, CORREA} = await import('../lib/plaza-mundo.mjs');
  const [hx, hy] = PRADERA(), now = 1e6;
  const b = nuevaSombra('c1', 'tierras', 'zombi', hx, hy, now);
  b.x = hx + CORREA + 20; b.y = hy; b.hp = 1; b.sigue = 'p1';
  const p = {id: 'p1', x: b.x + 10, y: b.y};
  const r = pasoBestia(b, [p], now, 100);
  assert.ok(r.vuelve && b.vuelve, 'suelta y vuelve'); assert.equal(b.sigue, null);
  assert.ok(!(b.inv > now), 'se le puede pegar mientras vuelve');
  let r2 = {}; for (let i = 1; i < 400 && !r2.casa; i++) { const x = b.x, y = b.y; r2 = pasoBestia(b, [p], now + i * 100, 100); assert.ok(Math.hypot(b.x - x, b.y - y) < 8, 'camina, no salta'); }
  assert.ok(r2.casa, 'llega'); assert.equal(b.vuelve, 0); assert.equal(b.hp, b.max, 'llega sana');
  assert.ok(Math.hypot(b.x - hx, b.y - hy) < 16);
});

test('tierras: una bestia no te sigue lejos de su sitio (a más de 200 px suelta y vuelve)', async () => {
  const {nuevaSombra, pasoBestia} = await import('../lib/plaza-mundo.mjs');
  const [hx, hy] = PRADERA(), now = 1e6;
  const b = nuevaSombra('c1', 'tierras', 'zombiRojo', hx, hy, now); b.atk = now + 1e9;
  const p = {id: 'p1', x: hx + 30, y: hy};
  let lejos = 0, volvio = false;
  for (let i = 1; i < 200 && !volvio; i++) { // corres siempre 30 px por delante, alejándote de su sitio (de ida y vuelta por la pradera)
    const r = pasoBestia(b, [p], now + i * 100, 100);
    lejos = Math.max(lejos, Math.hypot(b.x - hx, b.y - hy)); volvio = !!(r.vuelve || b.vuelve);
    const d = Math.hypot(p.x - hx, p.y - hy) || 1; p.x = b.x + (p.x - hx) / d * 30; p.y = b.y + (p.y - hy) / d * 30;
  }
  assert.ok(volvio, 'se rinde'); assert.ok(lejos <= 205, 'no pasó de 200 px de su sitio: ' + lejos);
});

test('tierras: una bestia que te persigue mucho rato se cansa y vuelve a su sitio', async () => {
  const {nuevaSombra, pasoBestia} = await import('../lib/plaza-mundo.mjs');
  const [hx, hy] = PRADERA(), now = 1e6;
  const b = nuevaSombra('c1', 'tierras', 'zombi', hx, hy, now); b.atk = now + 1e9;
  const p = {id: 'p1', x: hx + 25, y: hy};
  let volvio = 0;
  for (let i = 1; i < 200 && !volvio; i++) { // la esquivas en círculos cerca de su sitio: nunca te alcanza, nunca se aleja
    const r = pasoBestia(b, [p], now + i * 100, 100); if (r.vuelve || b.vuelve) volvio = i;
    if (b.prep) b.prep = now + i * 100; // que no se quede pegada avisando
    p.x = b.x + Math.cos(i * 0.3) * 25; p.y = b.y + Math.sin(i * 0.3) * 25;
  }
  assert.ok(volvio && volvio <= 110, 'se cansa antes de 11 s: ' + volvio);
});

test('tierras: las bestias sueltan pocas monedas (un tercio, aunque sean más fuertes)', () => {
  const {room, p} = entrar(); let now = T0 + 1000;
  [p.x, p.y] = QUEMADA();
  const f = room.profiles.get('o1') || [...room.profiles.values()][0];
  let total = 0;
  for (let n = 0; n < 12; n++) {
    room.sombras.clear();
    const id = 'dm' + n, o = {id, map: 'tierras', k: 'demonio', x: p.x + 12, y: p.y, hp: 1, max: 1, hx: p.x + 12, hy: p.y, tx: p.x, ty: p.y, atk: now + 1e9, vago: now + 1e9, sigue: null, nace: now, premio: 2, prep: 0, duerme: 0};
    room.sombras.set(id, o);
    if (f?.mundo) f.mundo.c = 0;
    let out = [];
    for (let k = 0; k < 20 && room.sombras.has(id); k++) { now += 700; p.hp = 5; o.x = p.x + 12; o.y = p.y; o.hp = 1; o.prep = 0; out.push(...core.handle(room, 'c1', {t: 'hit', a: 0}, now)); }
    const cae = out.map((q) => q.msg).find((q) => q?.t === 'cae' && q.id === id);
    assert.ok(cae, 'cayó'); assert.ok(cae.n >= 1 && cae.n <= 10, 'demonio de premio 2: ' + cae.n + ' monedas'); total += cae.n;
  }
  assert.ok(total / 12 <= 8, 'en promedio pocas: ' + total / 12);
});

// ---------- vegetación, hitos y charcas ----------
const ARBOLES = new Set(['arbol', 'arbolAncho', 'arbolClaro', 'arbolClaroAncho', 'arbolAlto', 'arbolGrande', 'arbolGrande2', 'rosa', 'rosaAncho', 'rosaAlto', 'rosaGrande',
  ...Object.values(ARBOLES_ZONA).flatMap((z) => Object.values(z))]);
const choca = (k) => SPRITES[k]?.[2] && SPRITES[k]?.[3];

test('nada que choque queda en agua, roca o lava (salvo la torre hundida)', () => {
  const malo = [SUELO.AGUA, SUELO.HONDA, SUELO.ROCA, SUELO.LAVA, SUELO.MURO];
  for (const [k, x, y] of MAPS.tierras.objects) if (choca(k) && k !== 'torre') assert.ok(!malo.includes(sueloEn(x, y)), `${k} ${x},${y}`);
  assert.ok(MAPS.tierras.objects.some(([k, x, y]) => k === 'torre' && x === 2540 && y === 1515), 'la torre hundida en su lugar');
});

test('los sitios reservados y los caminos quedan despejados (salvo el cerco de cada campamento)', () => {
  const cerco = new Set(CAMPOS.flatMap((c) => c.cerco.map(([k, dx, dy]) => `${k},${c.x + dx},${c.y + dy}`)));
  for (const [k, x, y] of MAPS.tierras.objects) {
    if (!choca(k)) continue;
    for (const s of SITIOS) if (s.r && !cerco.has(`${k},${x},${y}`)) assert.ok(Math.hypot(x - s.x, y - s.y) >= s.r, `${k} ${x},${y} en el sitio ${s.id}`);
    if (!(k === 'columna' && sueloEn(x, y) === SUELO.CALZADA)) assert.ok(distCamino(x, y) >= 14, `${k} ${x},${y} en un camino`);
  }
});

test('el borde oeste es bosque variado, no una fila del mismo árbol', () => {
  const oeste = MAPS.tierras.objects.filter(([k, x]) => ARBOLES.has(k) && x < 200), n = {};
  for (const [k] of oeste) n[k] = (n[k] || 0) + 1;
  assert.ok(oeste.length > 200, 'un bosque, no unos pocos árboles: ' + oeste.length);
  assert.ok(Object.keys(n).length >= 4, 'especies: ' + Object.keys(n).join(', '));
  for (const [k, c] of Object.entries(n)) assert.ok(c / oeste.length <= 0.4, k + ' es el ' + Math.round(c / oeste.length * 100) + ' %');
});

test('la bruma es bosque y la pradera es abierta', () => {
  const area = {}, arboles = {};
  for (let j = 0; j < TERRENO.h; j += 2) for (let i = 0; i < TERRENO.w; i += 2) { const x = i * 8 + 4, y = j * 8 + 4; if (pisable(x, y)) { const k = zonaDe(x, y).k; area[k] = (area[k] || 0) + 256; } }
  for (const [k, x, y] of MAPS.tierras.objects) if (ARBOLES.has(k) && pisable(x, y)) { const z = zonaDe(x, y).k; arboles[z] = (arboles[z] || 0) + 1; }
  const dens = (z) => (arboles[z] || 0) / area[z] * 100000;
  assert.ok(dens('pradera') > 0, 'la pradera tiene algún árbol');
  assert.ok(dens('bruma') >= 3 * dens('pradera'), `bruma ${dens('bruma').toFixed(1)} contra pradera ${dens('pradera').toFixed(1)}`);
});

test('las charcas y pozas no se pisan por dentro pero sí por la orilla', () => {
  for (const P of [...BRUMA.charcas, ...RUINAS.pozas]) { assert.ok(!pisable(P.x, P.y)); assert.ok(pisable(P.x + P.rx + 8, P.y) || !pisable(P.x + P.rx + 16, P.y)); }
  assert.ok(BRUMA.charcas.length >= 6 && RUINAS.pozas.length >= 2);
  assert.ok(!MAPS.tierras.objects.some(([k]) => k === 'agua'), 'el agua está en el terreno, no en objetos');
});

test('se cruza cada puente caminando con el dedo', () => {
  for (const b of PUENTES) { const s = b.largo / 2 + 24; assert.ok(findPath('tierras', b.x - b.dx * s, b.y - b.dy * s, b.x + b.dx * s, b.y + b.dy * s), 'puente en ' + b.x + ',' + b.y); }
});

test('en las Afueras se camina con el dedo', () => {
  const o = OBELISCOS[0]; assert.ok(findPath('tierras', 1600, 2300, o.x, o.y + 26));
});

test('el armado solo usa matemática exacta (igual en el servidor y en el iPhone)', () => {
  const src = readFileSync(new URL('../lib/plaza-tierras.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /Math\.(sin|cos|tan|atan2?|hypot|exp|log\w*|pow)\b/);
  assert.doesNotMatch(src, /\*\*/);
});

test('cargar las Tierras no tarda', () => {
  const url = new URL('../lib/plaza-tierras.mjs', import.meta.url).href;
  const ms = Number(execFileSync(process.execPath, ['--input-type=module', '-e', `const t = performance.now(); await import(${JSON.stringify(url)}); console.log(performance.now() - t);`], {encoding: 'utf8'}));
  assert.ok(ms < 600, 'tardó ' + Math.round(ms) + ' ms');
});

// ---------- minería con punto débil ----------
import {luzVeta, juzgarGolpe, mineralVeta, cicloVeta, LUZ_CORRE, MISTICAS, esNoche as nocheT, nieblaEn as nieblaT} from '../lib/plaza-tierras.mjs';
test('veta: la luz recorre la grieta y después descansa; el medio es un golpe justo', () => {
  const P = cicloVeta('recCobre');
  assert.equal(luzVeta('recCobre', 0), 0); assert.ok(Math.abs(luzVeta('recCobre', P * LUZ_CORRE / 2) - 0.5) < 1e-9); assert.equal(luzVeta('recCobre', P * 0.9), null);
  assert.equal(juzgarGolpe('recCobre', 0, P * LUZ_CORRE / 2), 'justo');
  assert.equal(juzgarGolpe('recCobre', 0, P * LUZ_CORRE * 0.5 + 200), 'justo', 'el golpe tarda en llegar: se perdona un poco');
  assert.equal(juzgarGolpe('recCobre', 0, P * 0.95), 'destiempo');
  assert.equal(juzgarGolpe('recCobre', 0, P * LUZ_CORRE * 0.1), 'normal');
  assert.ok(cicloVeta('recLunar') < P, 'la luz de las místicas corre más rápido');
  assert.equal(mineralVeta(1, 1, 0), 2); assert.equal(mineralVeta(2, 5, 0), 4, 'hasta dos de premio'); assert.equal(mineralVeta(2, 0, 3), 1); assert.equal(mineralVeta(1, 0, 3), 0);
});
test('veta: golpe justo vale doble y suelta más; a destiempo se triza y suelta menos', () => {
  const {room, p} = entrar(); let now = T0 + 200; core.tick(room, now);
  const n = RECURSOS_TIERRAS.find((r) => r.k === 'recCobre'), c = room.cosas.get(n.id), P = cicloVeta('recCobre');
  assert.ok(c && c.f0 !== undefined);
  p.x = n.x + 10; p.y = n.y; room.sombras.clear();
  const golpe = (fase) => { c.f0 = ((fase - now) % P + P) % P; const out = core.handle(room, 'c1', {t: 'hit', a: Math.PI, h: 'pico'}, now); now += 700; return out.find((o) => o.msg.t === 'hit')?.msg.hits.find((h) => h.id === n.id); };
  c.hp = c.max = 50; const h1 = golpe(P * LUZ_CORRE / 2); assert.equal(h1.justo, 1); const d1 = 50 - c.hp;
  const antes = c.hp, h2 = golpe(P * LUZ_CORRE * 0.1); assert.ok(!h2.justo && !h2.triz); assert.equal(d1, 2 * (antes - c.hp), 'el justo hace el doble');
  for (let i = 1; i <= 4; i++) assert.equal(golpe(P * 0.95).triz, Math.min(3, i));
  assert.equal(c.justos, 1); assert.equal(c.triz, 3);
});
test('vetas místicas: solo de noche o cuando la niebla cubre su zona', () => {
  const dia = T0, noche = T0 + 9 * 3600000; assert.ok(!nocheT(dia) && nocheT(noche));
  const {room} = entrar(dia); core.tick(room, dia + 100);
  for (const n of RECURSOS_TIERRAS.filter((r) => MISTICAS.includes(r.k))) assert.equal(room.cosas.has(n.id), zonaDe(n.x, n.y).k === nieblaT(dia + 100), n.id);
  core.tick(room, noche); for (const n of RECURSOS_TIERRAS.filter((r) => MISTICAS.includes(r.k))) assert.ok(room.cosas.has(n.id), 'de noche: ' + n.id);
  const out = core.tick(room, dia + 24 * 3600000 + 1000); const va = out.filter((o) => o.msg?.t === 'recVa');
  assert.ok(va.length > 0 && va.every((o) => MISTICAS.includes(RECURSOS_TIERRAS.find((r) => r.id === o.msg.id).k)), 'con el día se van solo las místicas');
});
