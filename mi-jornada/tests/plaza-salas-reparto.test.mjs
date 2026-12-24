import test from 'node:test';
import assert from 'node:assert/strict';
import {generarPiso} from '../lib/plaza-descenso.mjs';
import {SALAS_CRIPTA} from '../lib/plaza-salas-cripta.mjs';
import {SALAS_CATEDRAL} from '../lib/plaza-salas-catedral.mjs';
import {SALAS_FORTALEZA} from '../lib/plaza-salas-fortaleza.mjs';
import {SALAS_INFIERNO} from '../lib/plaza-salas-infierno.mjs';

const TABLAS = [SALAS_CRIPTA, SALAS_CATEDRAL, SALAS_FORTALEZA, SALAS_INFIERNO];
test('en las cuatro etapas toda pelea y todo portal pasan en una sala hecha a mano', () => {
  TABLAS.forEach((tabla, etapa) => { const vistas = new Set();
    for (let s = 1; s < 150; s++) { const van = new Map();
      for (let n = 1; n <= 4; n++) { const m = generarPiso(s * 7919, etapa * 4 + n), hoy = new Set();
        for (const x of m.salas) if (x.tipo === 'pelea' || x.tipo === 'portal') {
          assert.ok(tabla[x.hecha] && !tabla[x.hecha].elite, `semilla ${s}, etapa ${etapa}, piso ${n}: ${x.tipo} sin sala`);
          assert.ok(!hoy.has(x.hecha), `${x.hecha} sale dos veces en el piso ${n}`); hoy.add(x.hecha); vistas.add(x.hecha);
          assert.ok(x.tipo !== 'portal' || !tabla[x.hecha].centro, `${x.hecha}: el portal se abre donde hay algo`);
          van.set(x.hecha, [...(van.get(x.hecha) || []), JSON.stringify([x.deco.map((q) => q.x), x.hoyos, x.muros, x.jarrones])]);
        } }
      for (const [k, l] of van) { assert.ok(l.length <= 2, `${k} sale ${l.length} veces en una etapa`); if (l.length === 2) assert.notEqual(l[0], l[1], `${k} se repite sin espejo`); }
    }
    assert.equal(vistas.size, 10); });
});
