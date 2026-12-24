// La pijamada de la segunda vuelta de la Cripta (lib/calabozo-pijamada.mjs)
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generarPiso} from '../lib/plaza-descenso.mjs';
import {azar} from '../lib/plaza-salas.mjs';
import {GORROS, PIJAMA, RUIDO, camas, invitar, oyen, pisa, ruidoDe} from '../lib/calabozo-pijamada.mjs';
import {FILAS} from '../lib/calabozo-enemigos.mjs';
import {BICHOS} from '../lib/calabozo-bichos.mjs';
import {FAM} from '../lib/plaza-armas.mjs';

const piso = (s, p) => { const m = generarPiso(s, p); invitar(m, azar(s * 31 + p)); return m; };
const cuerpos = (m) => m.salas.map((sa) => [sa.tipo, sa.hecha, sa.monstruos, sa.vela ?? null]);
test('la misma semilla invita a los mismos, y nadie cambia de lugar ni de cantidad', () => {
  for (let s = 1; s <= 40; s++) for (let p = 1; p <= 4; p++) {
    const antes = generarPiso(s, p), a = piso(s, p), b = piso(s, p); assert.deepEqual(cuerpos(a), cuerpos(b));
    a.salas.forEach((sa, i) => { const q = antes.salas[i]; assert.equal(sa.monstruos?.length, q.monstruos?.length); assert.deepEqual(sa.lugares, q.lugares);
      const dif = (sa.monstruos || []).map((k, j) => [q.monstruos[j], k]).filter(([x, y]) => x !== y);
      if (!sa.lugares || !sa.monstruos?.length) return assert.equal(dif.length, 0);
      assert.ok(dif.length >= 1 && dif.length <= 2, `${sa.hecha}: ${dif.length} visitas`); assert.equal(new Set(dif.map((d) => d[1])).size, dif.length, 'no se repite la visita');
      for (const [x, y] of dif) assert.ok(PIJAMA.cambia.includes(x) && PIJAMA.visitas.includes(y)); });
  }
});
test('duerme la primera oleada, menos quien hace guardia; ni el ritual ni los sarcófagos tienen camas', () => {
  let velas = 0, salas = 0, dormidos = 0, conM = 0;
  for (let s = 1; s <= 80; s++) for (let p = 1; p <= 4; p++) for (const sa of piso(s, p).salas) {
    const l = camas(sa); if (sa.tipo === 'elite' || sa.hecha === 'duermen' || !sa.monstruos?.length) { assert.equal(l.length, 0); continue; }
    salas++; dormidos += l.length; for (const i of l) { assert.equal(sa.lugares[i].ola || 1, 1); assert.ok(GORROS[sa.monstruos[i]]); assert.notEqual(i, sa.vela); }
    if (sa.vela != null) { velas++; const una = sa.monstruos.filter((k, i) => k === 'M' && sa.lugares[i] && (sa.lugares[i].ola || 1) === 1); if (una.length) { conM++; assert.equal(sa.monstruos[sa.vela], 'M', 'si hay monaguillo, la guardia es suya'); } }
  }
  assert.ok(velas / salas > 0.2 && velas / salas < 0.5, `${velas} de ${salas}`); assert.ok(conM > 10); assert.ok(dormidos / salas > 2, `${(dormidos / salas).toFixed(1)} dormidos por sala`);
});
test('el ruido llega a los de cerca, en orden, y quien cae dormido casi no se oye', () => {
  const l = [{x: 100, y: 100}, {x: 140, y: 100}, {x: 200, y: 100}, {x: 300, y: 100}], q = oyen(l, 100, 100, ruidoDe('espada'));
  assert.deepEqual(q.despiertan.map((o) => o.m.x), [100, 140]); assert.ok(q.despiertan[1].ms > q.despiertan[0].ms); assert.deepEqual(q.casi, []);
  assert.deepEqual(oyen(l, 100, 100, ruidoDe('espada', true)).despiertan.map((o) => o.m.x), [100]); assert.deepEqual(oyen(l, 100, 100, 70).casi.map((m) => m.x), [200]);
  assert.equal(oyen(l, 100, 100, ruidoDe('martillo')).despiertan.length, 3); for (const f of Object.keys(FAM)) assert.ok(RUIDO[f], `falta ${f}`);
  assert.ok(ruidoDe('arco') < ruidoDe('espada') && ruidoDe('espada') < ruidoDe('martillo') && ruidoDe('escopeta') < ruidoDe('trabuco'));
  const m = {x: 0, y: 0, r: 6}; assert.ok(!pisa(m, {x: 14, y: 0})); assert.ok(pisa(m, {x: 14, y: 0, rodar: {}})); assert.ok(pisa(m, {x: 8, y: 0}));
});
test('la hoja de los gorros trae las filas de cada uno más la de dormir', () => {
  const b = readFileSync(new URL('../public/jornada/calabozo/gorros.png', import.meta.url)), [w, h] = [b.readUInt32BE(16), b.readUInt32BE(20)]; let n = 0;
  for (const [k, g] of Object.entries(GORROS)) { const filas = Object.values(FILAS[k] || BICHOS[k].filas).length; assert.equal(g.f0, n, k); assert.equal(g.duerme, n + filas, k); n += filas + 1; }
  assert.deepEqual([w, h], [56 * 6, 44 * n]);
});
