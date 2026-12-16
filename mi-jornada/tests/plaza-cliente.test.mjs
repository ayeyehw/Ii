// Reglas del cliente de La Plaza que se prueban sin navegador: el cuerpo que queda arriba mientras juegas abajo
// y el tintineo de las monedas cuando recoges muchas seguidas.
import test from 'node:test'; import assert from 'node:assert/strict';
import {cuerpoQuieto, soltarCuerpo, tintineo, TINTINEO} from '../lib/plaza-cliente.mjs';

const estado = (extra = {}) => ({cal: null, antesala: null, path: [[10, 10], [40, 10]], goal: {item: 'x'}, keys: new Set(['w']), joy: {active: true}, mantiene: true, carga: {t0: 1}, actPress: {id: 1}, rodarUntil: 9e9, ...extra});

test('cuerpo: con el calabozo o la antesala abiertos, el personaje de arriba no se mueve', () => {
  assert.equal(cuerpoQuieto(estado()), false);
  assert.equal(cuerpoQuieto(estado({cal: {}})), true);
  assert.equal(cuerpoQuieto(estado({antesala: {abierta: true}})), true);
  assert.equal(cuerpoQuieto(estado({antesala: {abierta: false}})), false, 'la antesala ya cerrada no frena');
});

test('cuerpo: al bajar se suelta todo lo que lo hacía caminar o pegar (camino, destino, teclas, joystick, ataque)', () => {
  const S = estado(); soltarCuerpo(S);
  assert.equal(S.path, null); assert.equal(S.goal, null); assert.equal(S.keys.size, 0); assert.equal(S.joy, null);
  assert.equal(S.mantiene, false); assert.equal(S.carga, null); assert.equal(S.actPress, null); assert.equal(S.rodarUntil, 0);
});

// El bug: ibas caminando (un toque deja un camino), entrabas al calabozo y tu personaje de la plaza seguía el camino
// debajo de la pantalla del calabozo; podía salir por un borde (hasta las Tierras) y dejaba de estar protegido.
test('cuerpo: un camino pendiente al bajar no sigue avanzando mientras juegas abajo', () => {
  const S = estado(), me = {x: 10, y: 10};
  const paso = () => { if (cuerpoQuieto(S) || !S.path?.length) return; const [tx, ty] = S.path[0]; me.x = tx; me.y = ty; S.path.shift(); }; // lo mínimo de step()
  S.cal = {}; soltarCuerpo(S);
  for (let i = 0; i < 10; i++) paso();
  assert.deepEqual(me, {x: 10, y: 10});
});

test('monedas: muchas seguidas no se amontonan; suena una cada tanto y el tono sube', () => {
  const c = {n: 0, t: -1e9, ult: -1e9}; const sonidos = [];
  for (let i = 0; i < 20; i++) { const s = tintineo(c, 1000 + i * 10); if (s) sonidos.push(s); } // 20 monedas en 200 ms
  assert.ok(sonidos.length <= Math.ceil(200 / TINTINEO.hueco) + 1, `sonaron ${sonidos.length}`);
  assert.ok(sonidos.length >= 2, 'igual se oye la racha');
  for (let i = 1; i < sonidos.length; i++) assert.ok(sonidos[i].rate >= sonidos[i - 1].rate, 'el tono no baja dentro de la racha');
  assert.ok(sonidos.at(-1).rate <= 1 + TINTINEO.subeMax + 1e-9, 'el tono tiene techo');
  assert.ok(sonidos.at(-1).vol < 1, 'una racha larga suena más suave');
});

test('monedas: una moneda sola suena normal y tras una pausa la racha vuelve a empezar', () => {
  const c = {n: 0, t: -1e9, ult: -1e9};
  assert.deepEqual(tintineo(c, 1000), {rate: 1, vol: 1});
  tintineo(c, 1100); tintineo(c, 1200);
  assert.deepEqual(tintineo(c, 5000), {rate: 1, vol: 1});
});
