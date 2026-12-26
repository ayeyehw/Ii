// El altillo: la mitad de atrás va más arriba y se sube por tres peldaños a la derecha.
import test from 'node:test'; import assert from 'node:assert/strict'; import {existsSync} from 'node:fs';
import {createCasa, findPath, celdasDe, nivelDe, alturaEn} from '../lib/casa-core.mjs';
import {createRoom, join, handle} from '../lib/plaza-core.mjs';

test('el altillo: arriba y abajo se unen solo por los peldaños, y la cama de regalo parte arriba', () => {
  const g = createCasa({plano: 'altillo'}), c = findPath(g, [2, 5], [0, 0]).map(String); assert.equal(celdasDe('altillo').size, 36);
  assert.ok(c.indexOf('5,3') < c.indexOf('5,2') && c.indexOf('5,2') < c.indexOf('5,1')); assert.equal(nivelDe(g, 0, 1), 2); assert.equal(alturaEn(g, 8, 8), 0.42);
  const r = createRoom(); join(r, 'a', {owner: 'ana@x', name: 'Ana Pérez', look: null, admin: false, casa: 'mia'}, 0);
  const h = handle(r, 'a', {t: 'mudar', plano: 'altillo'}, 2000).find((o) => o.msg.t === 'hello').msg; assert.equal(h.casa.plano, 'altillo');
  const [cama] = h.casa.muebles; assert.equal(cama.tpl, 'cama_campamento'); assert.equal(nivelDe(g, cama.i, cama.j), 2);
  assert.ok(existsSync(new URL('../public/jornada/casa/planos/altillo.webp', import.meta.url)), 'la foto de la tarjeta');
});
