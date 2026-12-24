import test from 'node:test';
import assert from 'node:assert/strict';
import {generarPiso} from '../lib/plaza-descenso.mjs';
import {SALAS_FORTALEZA, ponerFortaleza} from '../lib/plaza-salas-fortaleza.mjs';
import {MUEBLES} from '../lib/plaza-salas-especiales.mjs';
import {PUNTOS_PUERTA, enRect, TOPE} from '../lib/plaza-salas.mjs';

const nueva = (k, o) => ponerFortaleza({id: 1, tipo: SALAS_FORTALEZA[k].elite ? 'elite' : 'pelea', monstruos: ['z', 'z', 'z']}, k, o);
// a dónde se llega caminando desde la puerta de abajo cuando ya entró la oleada n
function pisables(s, n) {
  const tapa = [...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja), ...[...(s.levadizos || []), ...(s.rastrillos || [])].filter((q) => n < q[4])];
  const libre = (x, y) => !tapa.some(([a, b, w, h]) => x > a - 6 && x < a + w + 6 && y > b - 2 && y < b + h + 6);
  const ya = new Set(['192,196']), cola = [[192, 196]]; assert.ok(libre(192, 196));
  while (cola.length) { const [x, y] = cola.pop(); for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const p = [x + a, y + b]; if (p[0] < 26 || p[0] > 358 || p[1] < 60 || p[1] > 204 || ya.has(p.join()) || !libre(...p)) continue; ya.add(p.join()); cola.push(p); } }
  return (x, y, d = 5) => [...ya].some((q) => { const [a, b] = q.split(',').map(Number); return Math.hypot(a - x, b - y) <= d; });
}
test('salas de la fortaleza: las puertas siempre se alcanzan y, con todo abierto, también cada enemigo', () => {
  for (const k of Object.keys(SALAS_FORTALEZA)) for (const flip of [false, true]) {
    const s = nueva(k, {flip}), uno = pisables(s, 1), todo = pisables(s, 3);
    for (const [x, y] of PUNTOS_PUERTA) assert.ok(uno(Math.min(350, Math.max(34, x)), Math.min(200, Math.max(64, y))), `${k} puerta ${x},${y}`);
    for (const l of s.lugares) { assert.ok(todo(l.x, l.y), `${k} enemigo ${l.x},${l.y}`); assert.ok(PUNTOS_PUERTA.every(([x, y]) => Math.hypot(x - l.x, y - l.y) > 26), `${k} encima de una puerta ${l.x},${l.y}`); }
    for (const [x, y] of s.jarrones) assert.ok(![...(s.hoyos || []), ...(s.muros || []), ...s.deco.map((q) => q.caja)].some((q) => enRect([x, y], q, 2)), `${k} cosa ${x},${y}`);
    for (const q of s.deco) assert.ok(MUEBLES[q.tipo] && q.x >= 24 && q.x + q.caja[2] <= 362, `${k} ${q.tipo}`);
    for (const o of [1, 2, 3]) for (const c of 'DAN') assert.ok(s.monstruos.filter((q, i) => q === c && s.lugares[i]?.ola === o).length <= TOPE[c], `${k} ${c}`);
  }
});
test('puente levadizo y celdas: cierran el paso hasta su oleada', () => {
  const f = nueva('foso'); assert.ok(!pisables(f, 1)(192, 128)); assert.ok(pisables(f, 2)(192, 128));
  const c = nueva('celdas'); assert.ok(!pisables(c, 1)(60, 78)); assert.ok(pisables(c, 2)(60, 78)); assert.ok(!pisables(c, 2)(320, 78)); assert.ok(pisables(c, 3)(320, 78));
  for (const s of [f, c]) for (const q of [...(s.levadizos || []), ...(s.rastrillos || [])]) assert.ok(s.lugares.some((l) => l.ola === q[4]), 'cada cierre se abre con una oleada que existe');
});
test('salas de la fortaleza: distintas en cada piso y con las diez en la etapa', () => {
  const total = new Set();
  for (let s = 1; s < 60; s++) for (let p = 9; p <= 12; p++) {
    const m = generarPiso(s * 7919, p), h = m.salas.filter((x) => x.hecha && x.tipo !== 'elite').map((x) => x.hecha); assert.deepEqual(m, generarPiso(s * 7919, p));
    assert.equal(new Set(h).size, h.length); assert.ok(h.length >= (p === 12 ? 1 : 2)); h.forEach((k) => total.add(k)); for (const x of m.salas) if (x.tipo === 'elite') assert.equal(x.hecha, 'muralla');
    for (const x of m.salas) for (const q of [...(x.levadizos || []), ...(x.rastrillos || [])]) assert.ok(x.lugares.some((l) => l.ola === q[4]), `${x.hecha} piso ${p}`);
  }
  assert.equal(total.size, 10);
});
test('la batería: cada cañón barre su línea entera, sin nada que le tape la bala', () => {
  for (const flip of [false, true]) { const s = ponerFortaleza({id: 1, tipo: 'pelea', monstruos: ['a', 'a', 'a']}, 'bateria', {flip}), cs = s.deco.filter((q) => q.tipo === 'canon'); assert.equal(cs.length, 4); assert.equal(cs.filter((q) => q.izq).length, 2);
    for (const c of cs) { const y = c.caja[1] + 7, bala = c.izq ? [60, c.x] : [c.x + 42, 324]; assert.ok(y > 60 && y < 204);
      for (const q of s.deco) if (q !== c) assert.ok(!(y > q.caja[1] && y < q.caja[1] + q.caja[3] + 2 && q.caja[0] < bala[1] && q.caja[0] + q.caja[2] > bala[0]), `${q.tipo} en ${q.x},${q.y} tapa el cañón de la línea ${y}`); } }
});
