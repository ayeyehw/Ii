import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// Dos fallas de la noche del 24: que no vuelvan.
const s = readFileSync(new URL('../public/jornada/calabozo.js', import.meta.url), 'utf8');
test('un monstruo cae una sola vez: dos congelados ya no se revientan uno al otro sin fin', () => {
  const f = s.match(/function morir\(e\) \{ if \((.+?)\) return; e\._cae = 1;.*? conTurno/); assert.ok(f, 'morir marca al que ya va cayendo');
  assert.match(s, /if \(e\.muerto \|\| e\.bajo \|\| \(e\._cae && e\.hp <= 0\)\) return;/, 'y ya no recibe golpes');
});
test('el que se agacha para tirarse encima sabe desde el primer cuadro hacia dónde', () => { assert.match(s, /m\.st = 'prepara'; m\.t = clock; m\.apuntaA = a; son\(D\.grita/); });
test('en grupo nadie pierde la partida de golpe: si caes justo cuando tu amigo se pone de pie, quedas en el suelo y te puede levantar', () => {
  assert.match(s, /if \(GR && amigos\.size\) \{ yo\.caido = clock;/); assert.match(s, /clock - caidosT > 1200 && fase !== 'derrota'/, 'y si de verdad cayeron todos, se acaba al rato');
});
