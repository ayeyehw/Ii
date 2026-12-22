import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../lib/plaza-core.mjs';
import {MAPS, walkable, findPath, exitAt, alcanzable, HERRERO} from '../lib/plaza-maps.mjs';
import {ESPIRITUS, ESPIRITU, CANAS, RAREZAS, VARIANTES, MUELLE, PESCA_DIA, CESTA, PESCADERA, sostener, devolver, vender, manoPub, elegir, pica, pista, limpiarPesca, atrapar, lanzar, franja, climaEn, dificultad, monedasDe} from '../lib/plaza-pesca.mjs';
import {ESTANQUE, MUELLE_RECT, FAROLES, DECOR, enAgua} from '../lib/plaza-fragua.mjs';

const T0 = Date.UTC(2026, 11, 15, 15, 0, 0); // de día en Chile
const NOCHE = Date.UTC(2026, 11, 16, 2, 0, 0); // 23:00 en Chile

test('la Fragua del Portón: de la plaza se llega, el torii lleva a las Tierras y el portón de las Tierras vuelve aquí', () => {
  const m = MAPS.fragua;
  assert.equal(MAPS.plaza.exits.find((e) => e.x === 132).to, 'fragua');
  assert.deepEqual(m.exits.map((e) => e.to).sort(), ['plaza', 'tierras']);
  assert.equal(MAPS.tierras.exits[0].to, 'fragua');
  assert.ok(walkable('fragua', ...MAPS.tierras.exits[0].tx === undefined ? m.spawn : [MAPS.tierras.exits[0].tx, MAPS.tierras.exits[0].ty]));
  assert.equal(HERRERO.map, 'fragua');
  assert.ok(findPath('fragua', ...m.spawn, HERRERO.x - 2, HERRERO.y + 10), 'se llega a Bruni');
});

test('el estanque no se pisa, pero el muelle sí, y se llega caminando a la punta', () => {
  assert.ok(enAgua(ESTANQUE.x, ESTANQUE.y));
  assert.ok(!walkable('fragua', ESTANQUE.x - 40, ESTANQUE.y));
  assert.ok(walkable('fragua', MUELLE.x, MUELLE.y));
  assert.ok(alcanzable('fragua', MUELLE.x, MUELLE.y));
  const [mx, my, mw, mh] = MUELLE_RECT; assert.ok(MUELLE.x >= mx && MUELLE.x < mx + mw && MUELLE.y >= my && MUELLE.y < my + mh);
  for (const [x, y] of FAROLES) assert.ok(!walkable('fragua', x, y - 3), 'el farol choca');
  assert.ok(DECOR.length > 20);
});

test('cada espíritu tiene nombre, texto, rareza y pesos; hay de todas las rarezas', () => {
  assert.equal(ESPIRITUS.length, 44);
  for (const e of ESPIRITUS) {
    assert.ok(e.n && e.txt && RAREZAS[e.r] && e.kg[0] > 0 && e.kg[1] > e.kg[0], e.k);
    assert.ok(['calmo', 'flota', 'salton', 'nervioso', 'dardo'].includes(e.mov), e.k);
    assert.ok(pista(e).endsWith('.'), e.k);
  }
  for (let r = 0; r < RAREZAS.length; r++) assert.ok(ESPIRITUS.some((e) => e.r === r), 'rareza ' + r);
});

test('solo pica lo que corresponde a la hora, el clima y la luna', () => {
  const dia = {hora: 'dia', clima: 'sol', luna: false}, noche = {hora: 'noche', clima: 'lluvia', luna: false}, luna = {hora: 'noche', clima: 'sol', luna: true};
  assert.ok(!pica(ESPIRITU.koi_luna, dia)); assert.ok(pica(ESPIRITU.koi_luna, noche));
  assert.ok(!pica(ESPIRITU.ojo_estanque, noche)); assert.ok(pica(ESPIRITU.ojo_estanque, luna));
  assert.ok(pica(ESPIRITU.carpa_reina, noche)); assert.ok(!pica(ESPIRITU.carpa_reina, luna));
  for (let i = 0; i < 300; i++) assert.ok(pica(elegir(dia, Math.random(), 'bambu'), dia));
  assert.equal(franja(T0), 'dia'); assert.equal(franja(NOCHE), 'noche');
  assert.ok(['sol', 'lluvia', 'hojas'].includes(climaEn(T0)));
});

test('lanzar lejos y una caña mejor traen más espíritus raros', () => {
  const c = {hora: 'noche', clima: 'lluvia', luna: false}; let s = 0;
  const raros = (fuerza, cana) => { let n = 0; for (let i = 0; i < 4000; i++) { s = (s * 9301 + 49297) % 233280; const e = elegir(c, fuerza, cana, () => (s = (s * 9301 + 49297) % 233280) / 233280); if (e.r >= 2) n++; } return n; };
  assert.ok(raros(1, 'bambu') > raros(0, 'bambu'));
  assert.ok(raros(1, 'runa') > raros(1, 'bambu'));
  const d1 = dificultad(ESPIRITU.pez_farol, 'bambu'), d4 = dificultad(ESPIRITU.carpa_reina, 'bambu');
  assert.ok(d4.vel > d1.vel && d4.agitas > d1.agitas);
  assert.ok(dificultad(ESPIRITU.pez_farol, 'runa').ancho > d1.ancho);
});

test('el álbum suma, marca nuevos y récords, y lo pescado va a la cesta', () => {
  const pe = limpiarPesca(null), e = ESPIRITU.koi_luna;
  const a = atrapar(pe, {k: e.k, kg: 2, v: ''}, '2026-12-15');
  assert.ok(a.nuevo && !a.record && a.valor === monedasDe(e, 2, '') && a.n === 1 && a.enCesta && a.id > 0);
  const b = atrapar(pe, {k: e.k, kg: 3, v: 'brillante'}, '2026-12-15');
  assert.ok(!b.nuevo && b.record && b.varNueva && b.valor === monedasDe(e, 3, 'brillante') && b.id !== a.id);
  assert.equal(pe.album[e.k].n, 2); assert.equal(pe.album[e.k].max, 3); assert.deepEqual(pe.album[e.k].v, ['brillante']);
  assert.equal(pe.cesta.length, 2);
  for (let i = 0; i < 40; i++) atrapar(pe, {k: 'pez_farol', kg: 1, v: ''}, '2026-12-15');
  assert.equal(pe.cesta.length, CESTA, 'la cesta tiene un tope');
  const ll = atrapar(pe, {k: 'pez_farol', kg: 1, v: ''}, '2026-12-15'); assert.ok(ll.lleno && !ll.enCesta);
  assert.ok(VARIANTES.dorada.x > VARIANTES.brillante.x);
});

test('sostener, devolver y vender: paga por kilo hasta el tope del día; lo que no alcanza queda para mañana', () => {
  const pe = limpiarPesca(null);
  const a = atrapar(pe, {k: 'koi_luna', kg: 4, v: ''}, 'd1'), b = atrapar(pe, {k: 'pez_farol', kg: 1, v: ''}, 'd1');
  assert.ok(sostener(pe, a.id) && pe.mano === a.id); assert.equal(manoPub(pe).k, 'koi_luna');
  assert.ok(!sostener(pe, 999)); assert.ok(sostener(pe, null) && pe.mano === null);
  sostener(pe, b.id); assert.ok(devolver(pe, b.id) && pe.mano === null && pe.cesta.length === 1);
  const r = vender(pe, 'todo', 'd1'); assert.equal(r.monedas, monedasDe(ESPIRITU.koi_luna, 4, '')); assert.equal(pe.cesta.length, 0);
  for (let i = 0; i < 6; i++) atrapar(pe, {k: 'ojo_estanque', kg: 60, v: ''}, 'd1');
  const r2 = vender(pe, 'todo', 'd1'); assert.ok(r2.tope && r2.quedan > 0 && pe.dia.m <= PESCA_DIA);
  assert.equal(pe.cesta.length, r2.quedan);
  const r3 = vender(pe, 'todo', 'd2'); assert.ok(r3.monedas > 0, 'otro día vuelve a comprar');
  // el perfil guarda la cesta limpia
  const pl = limpiarPesca({cesta: [{id: 3, k: 'koi_luna', kg: 2, v: 'brillante'}, {id: 3, k: 'koi_luna', kg: 1}, {id: 4, k: 'inventado', kg: 1}, {id: 5, k: 'pez_farol', kg: -1}], mano: 3, sig: 1});
  assert.equal(pl.cesta.length, 1); assert.equal(pl.mano, 3); assert.ok(pl.sig >= 4);
});

test('el perfil se limpia: nada inventado en el álbum ni cañas que no existen', () => {
  const pe = limpiarPesca({album: {koi_luna: {n: 3, max: 4.5, v: ['brillante', 'falsa']}, pez_inventado: {n: 9}}, canas: ['hueso', 'laser'], cana: 'laser', total: 3});
  assert.deepEqual(Object.keys(pe.album), ['koi_luna']); assert.deepEqual(pe.album.koi_luna.v, ['brillante']);
  assert.deepEqual(pe.canas, ['bambu', 'hueso']); assert.equal(pe.cana, 'bambu');
  assert.equal(CANAS[0].precio, 0);
});

function alMuelle(now = T0) {
  const room = core.createRoom();
  core.join(room, 'c1', {owner: 'o1', name: 'Ana', look: {c: 0}}, now, null);
  const p = room.players.get('c1'); p.x = 150; p.y = 6;
  core.handle(room, 'c1', {t: 'warp'}, now);
  assert.equal(p.map, 'fragua');
  p.x = MUELLE.x; p.y = MUELLE.y;
  return {room, p};
}
const de = (out, a) => out.find((o) => o.msg?.t === 'pesca' && o.msg.a === a)?.msg;

test('servidor: lanzar en el muelle, no atrapar antes de tiempo, y atrapar después', () => {
  const {room, p} = alMuelle();
  const l = de(core.handle(room, 'c1', {t: 'pesca', a: 'lanzar', fuerza: 0.7}, T0), 'lanzado');
  assert.ok(l && l.espera > 0 && l.dif && l.dif.agitas >= 1);
  assert.ok(de(core.handle(room, 'c1', {t: 'pesca', a: 'atrapar'}, T0 + 100), 'escapo'), 'muy rápido: se escapa');
  core.handle(room, 'c1', {t: 'pesca', a: 'lanzar', fuerza: 0.7}, T0 + 1000);
  const antes = room.profiles.get('o1').coins;
  p.pesca.espera = 1000;
  const c = de(core.handle(room, 'c1', {t: 'pesca', a: 'atrapar'}, T0 + 1000 + 9000), 'captura');
  assert.ok(c && ESPIRITU[c.k] && c.nuevo && c.valor > 0 && c.cesta.length === 1);
  assert.equal(room.profiles.get('o1').coins, antes, 'no se paga al pescar');
  // en alto: los demás lo ven
  const out = core.handle(room, 'c1', {t: 'pesca', a: 'sostener', id: c.id}, T0 + 10500);
  assert.ok(out.some((o) => o.msg?.t === 'mano' && o.msg.mano?.k === c.k));
  // vender lejos de la pescadera no; cerca sí
  assert.ok(de(core.handle(room, 'c1', {t: 'pesca', a: 'vender', todo: true}, T0 + 11000), 'lejos'));
  p.x = PESCADERA.x - 30; p.y = PESCADERA.y;
  const v = de(core.handle(room, 'c1', {t: 'pesca', a: 'vender', todo: true}, T0 + 12000), 'vendido');
  assert.ok(v.monedas === c.valor && v.cesta.length === 0);
  assert.equal(room.profiles.get('o1').coins, antes + c.valor);
  const al = de(core.handle(room, 'c1', {t: 'pesca', a: 'album'}, T0 + 11000), 'album');
  assert.ok(al.album[c.k] && al.album[c.k].n === 1);
});

test('servidor: lejos del muelle no se pesca, y las cañas se compran con monedas', () => {
  const {room, p} = alMuelle(); p.x = 320; p.y = 300;
  assert.ok(de(core.handle(room, 'c1', {t: 'pesca', a: 'lanzar', fuerza: 1}, T0), 'nada'));
  const f = room.profiles.get('o1'); f.coins = 100;
  assert.ok(core.handle(room, 'c1', {t: 'pesca', a: 'cana', k: 'hueso'}, T0).some((o) => o.msg?.t === 'aviso'), 'sin monedas no');
  f.coins = 1000;
  const r = de(core.handle(room, 'c1', {t: 'pesca', a: 'cana', k: 'hueso'}, T0 + 1000), 'cana');
  assert.ok(r.canas.includes('hueso') && r.cana === 'hueso'); assert.equal(f.coins, 850);
  core.handle(room, 'c1', {t: 'pesca', a: 'cana', k: 'bambu'}, T0 + 2000);
  assert.equal(f.coins, 850, 'volver a una caña que ya tienes no cobra');
});

test('lanzar de noche con luna roja puede subir el Ojo del Estanque', () => {
  const pe = limpiarPesca(null); let ojo = false;
  const luna = 2400000 * 1000 + 2400000 - 60000; // dentro de una luna roja
  for (let i = 0; i < 3000 && !ojo; i++) ojo = lanzar(pe, 1, luna).k === 'ojo_estanque';
  assert.ok(ojo);
});

test('peso, tamaños y precio por kilo', async () => {
  const {pesoDe, tamanoDe, precioKg, TAMANO, GIGANTE, COLOSAL} = await import('../lib/plaza-pesca.mjs');
  const e = ESPIRITU.koi_luna;
  // casi todos caen dentro del rango; algunos gigantes y muy pocos colosales
  let rng = 7; const rnd = () => { rng = (rng * 16807) % 2147483647; return rng / 2147483647; };
  const cuenta = {}; for (let i = 0; i < 20000; i++) { const kg = pesoDe(e, rnd); const t = tamanoDe(e, kg); cuenta[t] = (cuenta[t] || 0) + 1; assert.ok(kg >= e.kg[0] && kg <= e.kg[1] * 4, kg); }
  for (const k of Object.keys(TAMANO)) assert.ok(cuenta[k] > 0, 'sale ' + k);
  assert.ok(Math.abs(cuenta.gigante / 20000 - GIGANTE) < 0.01 && cuenta.colosal / 20000 < COLOSAL * 2);
  assert.equal(tamanoDe(e, e.kg[0]), 'diminuto'); assert.equal(tamanoDe(e, e.kg[1]), 'grande'); assert.equal(tamanoDe(e, e.kg[1] * 2), 'gigante'); assert.equal(tamanoDe(e, e.kg[1] * 3), 'colosal');
  // se paga por kilo: el doble de kilos, el doble de monedas; los raros valen más por kilo
  assert.equal(monedasDe(e, 4, ''), Math.round(precioKg(e) * 4)); assert.ok(Math.abs(monedasDe(e, 8, '') - 2 * monedasDe(e, 4, '')) <= 1);
  assert.equal(monedasDe(e, 4, 'brillante'), Math.round(precioKg(e) * 4 * 2));
  assert.ok(precioKg(ESPIRITU.koi_luna) > precioKg(ESPIRITU.koi_ceniza));
  // la captura dice su tamaño
  const pe = limpiarPesca({}); const c = atrapar(pe, {k: 'koi_luna', kg: e.kg[1] * 2, v: ''}, '2026-12-20');
  assert.equal(c.tam, 'gigante');
});

test('tasar: cobra según la rareza, vuelve a tirar peso y variante, y lejos del puesto no se puede', async () => {
  const {tasar, costoTasar} = await import('../lib/plaza-pesca.mjs');
  const pe = limpiarPesca(null), a = atrapar(pe, {k: 'koi_luna', kg: 2, v: ''}, 'd1');
  assert.ok(tasar(pe, a.id, costoTasar(ESPIRITU.koi_luna) - 1, T0).no, 'sin monedas no');
  assert.ok(tasar(pe, 999, 9999, T0).no, 'uno que no está, no');
  let rng = 3; const rnd = () => { rng = (rng * 16807) % 2147483647; return rng / 2147483647; };
  const vistos = new Set();
  for (let i = 0; i < 60; i++) { const r = tasar(pe, a.id, 9999, T0, rnd); assert.equal(r.costo, costoTasar(ESPIRITU.koi_luna)); vistos.add(r.despues.kg); }
  assert.ok(vistos.size > 20, 'el peso cambia');
  assert.ok(costoTasar(ESPIRITU.carpa_reina) > costoTasar(ESPIRITU.pez_farol));
  assert.ok(pe.album.koi_luna.max >= 2);
  // en el servidor
  const {room, p} = alMuelle();
  core.handle(room, 'c1', {t: 'pesca', a: 'lanzar', fuerza: 0.5}, T0);
  p.pesca.espera = 1000; // cuánto tarda en picar es al azar: aquí, siempre lo mismo
  const c = de(core.handle(room, 'c1', {t: 'pesca', a: 'atrapar'}, T0 + 9000), 'captura');
  room.profiles.get('o1').coins = 1000;
  assert.ok(de(core.handle(room, 'c1', {t: 'pesca', a: 'tasar', id: c.id}, T0 + 10000), 'lejos'));
  p.x = PESCADERA.x - 30; p.y = PESCADERA.y;
  const r = de(core.handle(room, 'c1', {t: 'pesca', a: 'tasar', id: c.id}, T0 + 11000), 'tasado');
  assert.ok(r && r.costo > 0 && r.despues && r.cesta[0].kg === r.despues.kg);
  assert.equal(room.profiles.get('o1').coins, 1000 - r.costo);
});

test('las familias nuevas: seis cada una, con su momento para picar y una página en el álbum', async () => {
  const {FAMILIAS} = await import('../lib/plaza-pesca.mjs');
  assert.deepEqual(FAMILIAS.map((f) => f.k), ['estanque', 'fragua', 'lluvia', 'suenos', 'luna']);
  for (const e of ESPIRITUS) assert.ok(FAMILIAS.some((f) => f.k === e.fam), e.k);
  const de = (k) => ESPIRITUS.filter((e) => e.fam === k);
  assert.equal(de('estanque').length, 20);
  for (const k of ['fragua', 'lluvia', 'suenos', 'luna']) assert.equal(de(k).length, 6, k);
  const dia = {hora: 'dia', clima: 'sol', luna: false}, lluvia = {hora: 'tarde', clima: 'lluvia', luna: false}, noche = {hora: 'noche', clima: 'sol', luna: false}, roja = {hora: 'noche', clima: 'sol', luna: true};
  for (const e of de('fragua')) { assert.ok(pica(e, dia), e.k); assert.ok(!pica(e, noche), e.k); }
  for (const e of de('lluvia')) { assert.ok(pica(e, lluvia), e.k); assert.ok(!pica(e, dia), e.k); }
  for (const e of de('suenos')) { assert.ok(pica(e, noche), e.k); assert.ok(!pica(e, dia), e.k); }
  for (const e of de('luna')) { assert.ok(pica(e, roja), e.k); assert.ok(!pica(e, noche), e.k); }
  assert.equal(ESPIRITU.duerme_debajo.r, 4); // el mítico nuevo
  const hoja = JSON.parse((await import('node:fs')).readFileSync(new URL('../public/jornada/plaza/pesca.json', import.meta.url)));
  for (const e of ESPIRITUS) assert.ok(hoja.pos[e.k], 'sprite de ' + e.k);
});

test('las diez cañas: cada una con lo suyo, y las de familia atraen a los suyos', async () => {
  const {CANA, variante, VARIANTES} = await import('../lib/plaza-pesca.mjs');
  assert.equal(CANAS.length, 10);
  assert.deepEqual(CANAS.map((c) => c.k), ['bambu', 'hueso', 'suerte', 'farol', 'fragua', 'escarcha', 'trueno', 'suenos', 'runa', 'luna']);
  for (const c of CANAS) assert.ok(c.n && c.txt && c.ancho > 0.2 && c.precio >= 0, c.k);
  const hoja = JSON.parse((await import('node:fs')).readFileSync(new URL('../public/jornada/plaza/canas-fx.json', import.meta.url)));
  for (const c of CANAS) { assert.ok(hoja.orden.includes(c.k), 'sprite de ' + c.k); assert.ok(hoja.fx[c.k + '-sacar'], 'efecto de ' + c.k); assert.equal(hoja.puntas[c.k].length, 4); }
  // con la caña de la fragua pican más los de la fragua (de día)
  const dia = {hora: 'dia', clima: 'sol', luna: false}; let base = 0, fam = 0, sem = 12345;
  const r = () => { sem = (sem + 0x6D2B79F5) | 0; let x = Math.imul(sem ^ (sem >>> 15), 1 | sem); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < 4000; i++) { if (elegir(dia, 0.5, 'bambu', r).fam === 'fragua') base++; if (elegir(dia, 0.5, 'fragua', r).fam === 'fragua') fam++; }
  assert.ok(fam > base * 1.4, `${fam} vs ${base}`);
  // la de la suerte: el doble de variantes; la de escarcha: el espíritu va más lento
  let v1 = 0, v2 = 0; for (let i = 0; i < 20000; i++) { if (variante(dia, r)) v1++; if (variante(dia, r, CANA.suerte.var)) v2++; }
  assert.ok(v2 > v1 * 1.6, `${v2} vs ${v1}`);
  assert.ok(dificultad(ESPIRITU.koi_luna, 'escarcha').vel < dificultad(ESPIRITU.koi_luna, 'farol').vel);
});

test('servidor: los demás ven con qué caña lanzas y cuándo pica', () => {
  const {room} = alMuelle();
  const out = core.handle(room, 'c1', {t: 'pesca', a: 'lanzar', fuerza: 0.5}, T0);
  const ve = out.find((o) => o.msg?.t === 'pescaVe'); assert.ok(ve && ve.to === 'mapOthers' && ve.msg.c === 'bambu' && ve.msg.b);
  const t = core.handle(room, 'c1', {t: 'pesca', a: 'tira'}, T0 + 3000).find((o) => o.msg?.t === 'pescaVe');
  assert.ok(t && t.msg.tira === 1);
  assert.equal(core.handle(room, 'c1', {t: 'pesca', a: 'tira'}, T0 + 3100).length, 0, 'no se repite enseguida');
});

test('en las manos: se ve según lo que pesa; el enorme pelea más y se sabe al picar', async () => {
  const {largoDe, LARGO, garraDe, ESPIRITU, ESPIRITUS} = await import('../lib/plaza-pesca.mjs');
  assert.ok(largoDe('renacuajo_alma', 0.05) <= 7, 'uno de 50 gramos es una cosita');
  assert.ok(largoDe('koi_ceniza', 2) >= 15 && largoDe('koi_ceniza', 2) <= 20);
  assert.ok(largoDe('ballena_farol', 20) >= 28);
  assert.ok(largoDe('duerme_debajo', 180) >= 55 && largoDe('duerme_debajo', 700) === LARGO[1]);
  for (const e of ESPIRITUS) { let antes = 0; for (const f of [1, 1.5, 3, 6, 12, 24]) { const l = largoDe(e.k, e.kg[0] * f); assert.ok(l >= antes && l >= LARGO[0] && l <= LARGO[1]); antes = l; } }
  assert.equal(garraDe(ESPIRITU.koi_ceniza, 2), 0); assert.equal(garraDe(ESPIRITU.koi_ceniza, 4.5), 1); assert.equal(garraDe(ESPIRITU.koi_ceniza, 9), 2);
});

test('un espíritu que vale más que el tope del día se puede vender, pero solo si es lo primero del día', () => {
  const pe = limpiarPesca({cesta: [{id: 1, k: 'duerme_debajo', kg: 400, v: ''}, {id: 2, k: 'koi_ceniza', kg: 2, v: ''}], sig: 3});
  const r = vender(pe, [1], 'd1'); assert.equal(r.vendidos, 1); assert.ok(r.monedas > PESCA_DIA);
  assert.equal(vender(pe, [2], 'd1').vendidos, 0, 'ese día ya no compra más');
  assert.equal(vender(pe, [2], 'd2').vendidos, 1);
});
