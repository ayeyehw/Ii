// El estudio: la pieza de siempre con un pasillito; quien viene de la cuadrada no mueve nada.
import test from 'node:test'; import assert from 'node:assert/strict'; import {existsSync} from 'node:fs';
import {PLANOS, createCasa, canPlace, celdasDe, isFree} from '../lib/casa-core.mjs';

test('el estudio: tu cuadrado de 6 por 6 calza igual que en la cuadrada y el pasillo tiene muros bajos', () => {
  const g = createCasa({plano: 'estudio'}), {ventanas, colgar} = PLANOS.estudio, c = PLANOS.cuadrada;
  assert.equal(celdasDe('estudio').size, 42); for (const x of celdasDe('cuadrada')) assert.ok(celdasDe('estudio').has(x));
  assert.deepEqual([ventanas, colgar], [c.ventanas, c.colgar], 'lo colgado tampoco se mueve');
  assert.equal(canPlace(g, {uid: 'q', tpl: 'cuadro', muro: 'i', k: 7}), false); assert.equal(isFree(g, 0, 7), false); assert.equal(isFree(g, 2, 7), true);
  assert.ok(existsSync(new URL('../public/jornada/casa/planos/estudio.webp', import.meta.url)), 'la foto de la tarjeta');
});
