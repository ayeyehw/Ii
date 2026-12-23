import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DE_REGALO, limpiarMascs, siguienteMasc, MASCOTAS, MASCOTA, esMascota, mascotaValida, nuevaMascota, seguir, cuadroMascota, CERCA, LEJOS} from '../lib/plaza-mascotas.mjs';
import {_p} from '../public/jornada/plaza-mascotas.js';

test('las once mascotas de regalo, sin las de la plaza, y cada una con su nombre y su frase', () => {
  assert.equal(DE_REGALO.length, 11); assert.equal(MASCOTAS.length, 12);
  for (const k of ['gato', 'gatoGris', 'perro', 'pajaro']) assert.equal(esMascota(k), false, k);
  for (const m of MASCOTAS) { assert.ok(m.nombre && m.frase, m.id); assert.ok(_p.PIE[m.id], 'sin pie: ' + m.id); }
  assert.equal(mascotaValida('shiba'), 'shiba');
  for (const x of ['toString', '__proto__', '', null, 3]) assert.equal(mascotaValida(x), null);
});

test('la hoja trae tres filas por mascota', () => {
  const png = readFileSync(new URL('../public/jornada/plaza/mascotas.png', import.meta.url));
  assert.equal(png.readUInt32BE(16), 8 * _p.C); assert.equal(png.readUInt32BE(20), MASCOTAS.length * 3 * _p.C);
});

test('la mascota sigue a su dueño, se queda cerca y reaparece si queda muy lejos', () => {
  const m = nuevaMascota('shiba', 100, 100);
  for (let i = 0; i < 120; i++) seguir(m, 200, 100, 1 / 60);
  assert.ok(Math.hypot(200 - m.x, 104 - m.y) <= CERCA + 1); assert.equal(m.face, 1);
  seguir(m, 200 + LEJOS + 100, 100, 1 / 60); assert.ok(Math.abs(m.x - (200 + LEJOS + 100 - 14)) < 1); assert.equal(m.moving, false);
});

test('cuadros: quieta usa los primeros, caminando los de paso, y de lado a la izquierda va en espejo', () => {
  const m = {id: 'zorro', face: 3, moving: true};
  for (let t = 0; t < 2000; t += 37) { const [f, c, e] = cuadroMascota(m, t); assert.equal(f, MASCOTA.zorro.i * 3 + 1); assert.ok(c >= 4 && c < 8); assert.equal(e, true); }
  m.moving = false; m.face = 0; assert.equal(cuadroMascota(m, 0)[0], MASCOTA.zorro.i * 3 + 2);
  const r = {id: 'robotcito', face: 2, moving: true};
  for (let t = 0; t < 2000; t += 37) assert.ok(cuadroMascota(r, t)[1] < 3);
  assert.equal(cuadroMascota({id: 'gato'}, 0), null);
});

test('la adopción: cada mascota tiene su carácter y su dato', () => {
  for (const m of MASCOTAS) { assert.ok(m.caracter && m.dato, m.id); assert.ok(m.caracter.length < 90 && m.dato.length < 110, m.id); }
});

test('el claro de adopción se carga sin DOM y cada mascota tiene su sitio dentro del dibujo', async () => {
  const {_p2} = await import('../public/jornada/plaza-adopcion.js');
  const {SITIO, W, H, FUEGO} = _p2;
  assert.deepEqual(Object.keys(SITIO).sort(), DE_REGALO.map((m) => m.id).sort());
  const pies = Object.entries(SITIO);
  for (const [id, s] of pies) {
    assert.ok(s.x >= 10 && s.x <= W - 10 && s.y >= 30 && s.y <= H, id);
    assert.ok(Math.hypot(s.x - FUEGO.x, s.y - FUEGO.y) > 12, 'encima del fuego: ' + id);
  }
  for (let i = 0; i < pies.length; i++) for (let j = i + 1; j < pies.length; j++) {
    const [a, p] = pies[i], [b, q] = pies[j];
    assert.ok(Math.abs(p.x - q.x) > 12 || Math.abs(p.y - q.y) > 12, `${a} pisa a ${b}`);
  }
});

test('limpiarMasc: solo mascotas de la lista, nombre corto y sin cosas raras', async () => {
  const {limpiarMasc, NOMBRE_MAX} = await import('../lib/plaza-mascotas.mjs');
  assert.equal(limpiarMasc(null), null); assert.equal(limpiarMasc({id: 'gato'}), null); assert.equal(limpiarMasc({id: '__proto__'}), null);
  assert.deepEqual(limpiarMasc({id: 'shiba', nombre: '  Pan\ncho  '}), {id: 'shiba', nombre: 'Pan cho'});
  assert.deepEqual(limpiarMasc({id: 'orbe', nombre: '   '}), {id: 'orbe', nombre: 'Orbe'});
  assert.equal([...limpiarMasc({id: 'zorro', nombre: 'x'.repeat(40)}).nombre].length, NOMBRE_MAX);
  assert.ok(!limpiarMasc({id: 'zorro', nombre: '<b>hola</b>'}).nombre.includes('<'));
});

test('la adopción en la sala: una sola vez, la ven los demás y queda en el perfil', async () => {
  const {createRoom, join, handle, cleanProfile} = await import('../lib/plaza-core.mjs');
  const r = createRoom(), who = (owner, name) => ({owner, name, look: null, admin: false});
  const hola = join(r, 'a', who('ana@x', 'Ana'), 0).out, me0 = hola.find((o) => o.to === 'self' && o.msg.t === 'me')?.msg;
  if (me0) assert.equal(me0.masc, null);
  join(r, 'b', who('beto@x', 'Beto'), 0);
  assert.deepEqual(handle(r, 'a', {t: 'mascota', id: 'gato', nombre: 'X'}, 10), []);
  const out = handle(r, 'a', {t: 'mascota', id: 'shiba', nombre: 'Pancho'}, 20);
  assert.deepEqual(out.find((o) => o.msg.t === 'masc')?.msg.masc, {id: 'shiba', nombre: 'Pancho'});
  assert.deepEqual(out.find((o) => o.msg.t === 'me')?.msg.masc, {id: 'shiba', nombre: 'Pancho'});
  assert.deepEqual(handle(r, 'a', {t: 'mascota', id: 'orbe', nombre: 'Otro'}, 30), []); // no se cambia
  assert.equal(r.profiles.get('ana@x').masc.id, 'shiba');
  assert.deepEqual(cleanProfile(JSON.parse(JSON.stringify(r.profiles.get('ana@x')))).masc, {id: 'shiba', nombre: 'Pancho'});
  const vista = join(r, 'c', who('caro@x', 'Caro'), 40).out.find((o) => o.msg.t === 'hello').msg.players.find((p) => p.name === 'Ana');
  assert.deepEqual(vista.masc, {id: 'shiba', nombre: 'Pancho'});
});

test('guardar la mascota en casa y sacarla: los demás dejan de verla, queda en el perfil y no se pierde', async () => {
  const {createRoom, join, handle, cleanProfile} = await import('../lib/plaza-core.mjs');
  const r = createRoom(), who = (owner, name) => ({owner, name, look: null, admin: false});
  join(r, 'a', who('ana@x', 'Ana'), 0);
  assert.deepEqual(handle(r, 'a', {t: 'mascCasa', on: true}, 5), []); // sin mascota no hay nada que guardar
  handle(r, 'a', {t: 'mascota', id: 'lobo', nombre: 'Sombra'}, 10);
  const out = handle(r, 'a', {t: 'mascCasa', on: true}, 1000);
  assert.equal(out.find((o) => o.msg.t === 'masc').msg.masc, null);
  const me = out.find((o) => o.msg.t === 'me').msg;
  assert.deepEqual(me.masc, {id: 'lobo', nombre: 'Sombra'}); assert.equal(me.mascCasa, true);
  assert.deepEqual(handle(r, 'a', {t: 'mascCasa', on: false}, 1200), []); // muy seguido: espera un poco
  assert.deepEqual(handle(r, 'a', {t: 'mascCasa', on: true}, 2000), []); // ya estaba en casa
  const prof = cleanProfile(JSON.parse(JSON.stringify(r.profiles.get('ana@x'))));
  assert.equal(prof.mascCasa, true); assert.equal(prof.masc.id, 'lobo');
  const vista = join(r, 'c', who('caro@x', 'Caro'), 2100).out.find((o) => o.msg.t === 'hello').msg.players.find((p) => p.name === 'Ana');
  assert.equal(vista.masc, null);
  const vuelta = handle(r, 'a', {t: 'mascCasa', on: false}, 3000);
  assert.deepEqual(vuelta.find((o) => o.msg.t === 'masc').msg.masc, {id: 'lobo', nombre: 'Sombra'});
  assert.equal(vuelta.find((o) => o.msg.t === 'me').msg.mascCasa, false);
});

test('en la escena: cada jugador con mascota la lleva detrás, y se cambia si cambia', async () => {
  const {seguirMascotas, ponerMascotas} = await import('../public/jornada/plaza-mascotas.js');
  const js = new Map([['a', {x: 100, y: 100, masc: {id: 'shiba', nombre: 'Pancho'}}], ['b', {x: 50, y: 50, masc: null}]]);
  for (let i = 0; i < 60; i++) { js.get('a').x += 1; seguirMascotas(js, 1 / 60); }
  const m = js.get('a').mascota; assert.equal(m.id, 'shiba'); assert.ok(Math.hypot(160 - m.x, 104 - m.y) < 40); assert.equal(js.get('b').mascota, null);
  js.get('a').masc = {id: 'orbe', nombre: 'Bip'}; seguirMascotas(js, 1 / 60); assert.equal(js.get('a').mascota.id, 'orbe');
  const lista = []; ponerMascotas(lista, js, null, 0); assert.equal(lista.length, 0); // sin hoja (sin navegador) no dibuja nada
});

test('afuera la mascota queda a unos 3/4 y cada pixel cae entero en la pantalla', async () => {
  const {escalaMascota} = await import('../public/jornada/plaza-mascotas.js');
  for (const z of [1, 2, 3, 4, 5, 6, 7, 8, 10]) {
    const k = escalaMascota(z), px = k * z;
    assert.ok(Math.abs(px - Math.round(px)) < 1e-9, 'zoom ' + z); assert.ok(z < 3 || (k >= 0.6 && k <= 0.9), 'zoom ' + z + ' → ' + k);
  }
});
