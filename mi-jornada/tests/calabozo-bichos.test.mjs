// Lo que tienen en común los enemigos nuevos de cada zona. Lo propio de cada uno está en calabozo-b-<nombre>.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mundo, NUM, BICHOS} from './bichos-mundo.mjs';
import {POR_PISO, nuevosDe, TOPE_B, estrenar} from '../lib/calabozo-b-pisos.mjs';
import {generarPiso, etapaDe} from '../lib/plaza-descenso.mjs';
import {generarMazmorra} from '../lib/plaza-salas.mjs';
import {QUIEN} from '../public/jornada/calabozo-muerte.mjs';
import {ING, ingDe} from '../lib/plaza-fogon.mjs';
import {CLASICOS, NUEVOS} from '../lib/calabozo-enemigos.mjs';

test('cada enemigo nuevo tiene sus números, su letra propia y una hoja que mide lo justo', () => {
  assert.deepEqual(Object.keys(BICHOS).sort(), Object.keys(NUM).sort());
  for (const [k, b] of Object.entries(BICHOS)) {
    assert.ok(!CLASICOS[k], `la letra ${k} ya tiene dueño`); assert.ok(NUEVOS[k].hp > 0 && NUEVOS[k].vel > 0 && ING.includes(NUM[k].suelta) && ingDe(k) === NUM[k].suelta, k);
    assert.ok(b.quien.n && b.quien.t.length <= 72 && !/[—–!¡]/.test(b.quien.t) && !QUIEN[k], `${k}: ${b.quien.t}`);
    const filas = Object.values(b.filas), png = readFileSync(new URL(`../public/jornada/calabozo/bichos/${b.nombre}.png`, import.meta.url));
    assert.deepEqual(filas.map(([n]) => n).sort((x, y) => x - y), filas.map((_, i) => i)); assert.equal(png.readUInt32BE(16), 336); assert.equal(png.readUInt32BE(20), filas.length * 44 * (b.cuales || 1), `${k}: ${b.cuales || 1} dibujos distintos en la misma hoja`);
  }
});
test('un minuto suelto en la sala, con y sin gente, y no se pierde ni se traba', () => {
  for (const k of Object.keys(BICHOS)) for (const extra of [0, 1]) {
    const w = mundo(k, 280, 120); if (extra) { w.nace('z', 200, 150); w.caidos.push({k: 'z', x: 230, y: 140, t0: 0}); } w.jarros.push({x: 60, y: 80, hp: 1, tipo: 'jarron'}); const vistos = new Set(); let g = 0;
    w.pasar(60000, (t) => { g += 0.016; w.yo.x = 190 + Math.cos(g) * 70; w.yo.y = 130 + Math.sin(g * 1.3) * 45; vistos.add(w.m.st); if (Math.floor(t / 900) !== Math.floor((t - 16) / 900)) w.pega(0.01); }); assert.ok(vistos.size >= 3, `${k} solo hizo ${[...vistos]}`);
  }
});
test('se estrenan en su piso, siguen más abajo, nunca pasan del tope y no se cuelan antes', () => {
  for (let p = 1; p <= 16; p++) { const {maz, n} = etapaDe(p), hay = nuevosDe(maz, n), hoy = new Set(POR_PISO[maz]?.[n - 1] || '');
    for (let s = 1; s < 40; s++) { const m = generarPiso(s * 977, p), salen = new Set();
      for (const q of m.salas) for (const l of [q.monstruos || []]) for (const k of l) if (TOPE_B[k]) { salen.add(k); assert.ok(hay.includes(k), `piso ${p}: ${k} no debería salir todavía`); assert.ok(l.filter((x) => x === k).length <= TOPE_B[k], `piso ${p}: ${l}`); }
      for (const k of hoy) assert.ok(salen.has(k), `piso ${p}, semilla ${s}: falta el estreno de ${k}`); } }
});
test('las salas a mano no pierden gente ni lugares, y los mundos aparte no reciben a nadie', () => {
  for (const p of [2, 4, 10, 12]) for (let s = 1; s < 30; s++) for (const q of generarPiso(s * 31, p).salas) if (q.hecha) assert.ok(q.monstruos.length >= q.lugares.length);
  const m = generarMazmorra(5, 'grieta'), antes = JSON.stringify(m); assert.equal(JSON.stringify(estrenar(m, 'grieta', 1, Math.random)), antes);
  assert.deepEqual(generarPiso(77, 3), generarPiso(77, 3));
});
test('no pisan las marcas que el calabozo les pone a todos (otra pasta, fuego, veneno, hielo)', () => {
  const ajenas = ['ch', 'chico', 'quema', 'vene', 'hielo', 'hieloD', 'hieloT', 'frio', 'falla', 'pack', 'jefe', 'semi', 'escapo', 'vuela', 'st2'];
  for (const [k, b] of Object.entries(BICHOS)) { const s = readFileSync(new URL(`../lib/calabozo-b-${b.nombre}.mjs`, import.meta.url), 'utf8'); for (const f of ajenas) assert.ok(!new RegExp(`\\b[me]\\.${f}\\b`).test(s), `${k} usa ${f}`); }
});
