// La pantalla de muerte del calabozo: a quién se le echa la culpa, qué se cuenta y que todo quepa en cualquier pantalla.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {QUIEN, quienFue, culpable, claveJefe, cuentas, textoRecord, inscripcion, plano, repisas, TRAMPAS} from '../public/jornada/calabozo-muerte.mjs';

const juego = readFileSync(new URL('../public/jornada/calabozo.js', import.meta.url), 'utf8');

test('la culpa es de quien dio el golpe: el monstruo, el dueño de la bala, la trampa o el jefe', () => {
  const jefe = {x: 1}, maz = 'fortaleza';
  assert.equal(culpable({de: {k: 'z'}}), 'z');
  assert.equal(culpable({de: {x: 1, y: 2, quien: 'a'}, turno: 'z'}), 'a'); // la bala trae su firma
  assert.equal(culpable({de: jefe, jefe, maz}), 'j:fortaleza');
  assert.equal(culpable({de: {quien: 'j:cripta'}, jefe, maz: 'cripta'}), 'j:cripta');
  assert.equal(culpable({de: {tipo: 'barril', x: 1}}), 't:barril');
  assert.equal(culpable({de: {tipo: 'bloque'}, jefe, maz}), 'j:fortaleza');
  assert.equal(culpable({est: 't:pinchos', turno: null}), 't:pinchos');
  assert.equal(culpable({de: {x: 1}, est: 'lento', turno: 'h'}), 'h');
  assert.equal(culpable({est: 'q:j:infierno'}), 'j:infierno'); // el charco que dejó el Chef
  assert.equal(culpable({de: {x: 1, vx: 2, orbe: 'veneno', quien: 'm'}}), 'm'); // lo que escupe el limo al reventar
  assert.equal(culpable({de: {x: 1, flecha: true, muro: 1, quien: 't:flecha'}}), 't:flecha');
  assert.equal(culpable({}), null);
  assert.equal(claveJefe({semi: 'golem'}, 'guarida'), 'j:golem'); assert.equal(claveJefe({coloso: 1}, 'guarida'), 'j:guarida');
});

test('todos tienen nombre y frase, ninguna se repite y las trampas que usa el juego existen', () => {
  const frases = Object.values(QUIEN).map((q) => q.t);
  assert.equal(new Set(frases).size, frases.length);
  for (const [k, q] of Object.entries(QUIEN)) { assert.ok(q.n && q.t, k); assert.ok(q.t.length <= 72, `${k}: ${q.t.length}`); assert.ok(!/[—–!¡]/.test(q.t), k); }
  for (const m of juego.matchAll(/'(t:[a-z]+)'/g)) assert.ok(QUIEN[m[1]], m[1]);
  for (const k of Object.keys(TRAMPAS)) assert.ok(QUIEN['t:' + k], k);
  assert.equal(quienFue('no-existe').v, 'Te mató'); assert.ok(quienFue(null).n); assert.equal(quienFue('Z9', 'La cosa nueva').n, 'La cosa nueva');
});

test('las cuentas solo dicen lo que pasó', () => {
  const plana = (l) => l.map((q) => q.b.map((x) => x[0]).join(' '));
  assert.deepEqual(plana(cuentas({ms: 41000, premio: {coins: 0, xp: 0}})), ['Duraste 0:41 y no te llevaste a nadie.', 'No terminaste ningún piso: hoy no pagan.']);
  const l = cuentas({ms: 272000, bajas: 27, racha: 12, premio: {coins: 34, xp: 20, sube: 8}});
  assert.deepEqual(plana(l), ['Duraste 4:32 y te llevaste a 27.', 'Te pagan +34 monedas y +20 XP .']);
  assert.equal(l[0].mas[1][0], '12.'); assert.equal(l[1].mas[0][0], 'Nivel 8.');
  assert.equal(cuentas({ms: 0, espera: true}).length, 2); assert.equal(cuentas({ms: 0}).length, 1); // sin respuesta del servidor no inventa un pago
  assert.equal(textoRecord(null), null); assert.match(textoRecord({tipo: 'hondo', puesto: 3}), /^3\.º/);
  assert.equal(inscripcion(['Ana']), 'Aquí yace Ana'); assert.equal(inscripcion(['Ana', 'Beto', 'Caro']), 'Aquí yacen Ana, Beto y Caro');
});

const PANTALLAS = [[1280, 720], [1920, 1080], [1366, 768], [1024, 768], [2560, 1440], [1688, 780], [1688, 662], [1334, 750], [1280, 600], [780, 1688], [750, 1334], [720, 1600], [1536, 2048], [844, 390]];
test('en computador y en celular nada se sale ni se pisa', () => {
  for (const [W, H] of PANTALLAS) for (const n of [0, 3, 12, 40]) {
    const p = plano(W, H, n), c = ['texto', 'nicho', 'arma', 'titulo', 'hueco', 'cuentas', 'botones'], id = `${W}x${H}`;
    for (const k of c) { const r = p[k]; assert.ok(r.w > 0 && r.h > 0 && r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H, `${id} ${k} ${JSON.stringify(r)}`); }
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const a = p[c[i]], b = p[c[j]]; assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${id}: ${c[i]} pisa a ${c[j]}`); }
    assert.ok(p.texto.y + p.texto.h <= p.losa.y, id); assert.ok(p.nicho.h >= 26 * p.Q, `${id} nicho ${p.nicho.h / p.Q}`);
  }
});

test('las medallas caben siempre, pocas o muchas', () => {
  for (const [W, H] of PANTALLAS) for (const n of [1, 4, 12, 25, 45]) {
    const {hueco: h, U} = plano(W, H, n), r = repisas(n, h.w, h.h, U), filas = Math.ceil(Math.min(n, r.c * r.f) / r.c);
    assert.ok(r.c * r.cw <= h.w && filas * r.ch <= h.h, `${W}x${H} con ${n}: ${JSON.stringify(r)}`);
    assert.ok(r.c * r.f >= Math.min(n, 25), `${W}x${H}: de ${n} se ven ${r.c * r.f}`);
  }
});
