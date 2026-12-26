// La ele: un salón y un rincón a la derecha, sin piso en la esquina de adelante.
import test from 'node:test'; import assert from 'node:assert/strict'; import {existsSync} from 'node:fs';
import {createCasa, canPlace, celdasDe, isFree} from '../lib/casa-core.mjs';

test('la ele: 36 casillas, la esquina no se pisa y en su muro bajo no se cuelga', () => {
  const g = createCasa({plano: 'ele'}); assert.equal(celdasDe('ele').size, 36);
  assert.equal(isFree(g, 5, 4), false); assert.equal(isFree(g, 7, 2), true); assert.equal(isFree(g, 3, 4), true);
  assert.equal(canPlace(g, {uid: 'q', tpl: 'cuadro', muro: 'd', k: 4}), false); assert.equal(canPlace(g, {uid: 'q', tpl: 'cuadro', muro: 'd', k: 2}), true);
  assert.ok(existsSync(new URL('../public/jornada/casa/planos/ele.webp', import.meta.url)), 'la foto de la tarjeta');
});
