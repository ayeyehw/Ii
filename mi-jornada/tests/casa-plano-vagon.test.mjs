// El vagón: larga y angosta, con dos ventanas.
import test from 'node:test'; import assert from 'node:assert/strict'; import {existsSync} from 'node:fs';
import {createCasa, canPlace, celdasDe} from '../lib/casa-core.mjs';

test('el vagón: 9 por 4, dos ventanas y se cuelga en todo lo demás del fondo', () => {
  const g = createCasa({plano: 'vagon'}); assert.equal(celdasDe('vagon').size, 36); assert.deepEqual([g.w, g.h], [9, 4]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((k) => canPlace(g, {uid: 'q', tpl: 'cuadro', muro: 'f', k})), [0, 3, 4, 7, 8]);
  assert.ok(existsSync(new URL('../public/jornada/casa/planos/vagon.webp', import.meta.url)), 'la foto de la tarjeta');
});
