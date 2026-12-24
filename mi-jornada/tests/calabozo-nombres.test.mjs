// calabozo.js es una sola función enorme: si dos funciones internas se llaman igual, la segunda tapa a la primera sin avisar
// (así fue que pisar el veneno de un limo congelaba el calabozo).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('en calabozo.js no hay dos funciones con el mismo nombre', () => {
  const src = readFileSync(new URL('../public/jornada/calabozo.js', import.meta.url), 'utf8');
  const ns = [...src.matchAll(/^ {0,2}(?:async )?function ([\p{L}\d_$]+)/gmu)].map((m) => m[1]);
  assert.ok(ns.length > 200);
  assert.deepEqual(ns.filter((n, i) => ns.indexOf(n) !== i), []);
});
test('en calabozo.js ninguna función tapa a una importada', () => {
  const src = readFileSync(new URL('../public/jornada/calabozo.js', import.meta.url), 'utf8');
  const imp = [...src.matchAll(/^import \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/ as /).pop().trim())).filter(Boolean);
  const ns = new Set([...src.matchAll(/^ {0,2}(?:async )?function ([\p{L}\d_$]+)/gmu)].map((m) => m[1]));
  assert.ok(imp.length > 80); assert.deepEqual(imp.filter((n) => ns.has(n)), []);
});
