import test from 'node:test';
import assert from 'node:assert/strict';
import {generarMazmorra, SALAS_POR, vecinos, TEMAS, HOYO} from '../lib/plaza-salas.mjs';

const conectada = (m) => { // todas las salas no secretas se alcanzan desde la entrada sin pasar por la secreta
  const porId = new Map(m.salas.map((s) => [s.id, s])), vistas = new Set([m.inicio]), cola = [m.inicio];
  while (cola.length) { const s = porId.get(cola.shift()); for (const v of vecinos(m, s)) if (!vistas.has(v.id) && v.tipo !== 'secreta') { vistas.add(v.id); cola.push(v.id); } }
  return m.salas.filter((s) => s.tipo !== 'secreta').every((s) => vistas.has(s.id));
};

test('la misma semilla da el mismo mapa; otra semilla, otro', () => {
  assert.deepEqual(generarMazmorra(1234, 'cripta'), generarMazmorra(1234, 'cripta'));
  assert.notDeepEqual(generarMazmorra(1234, 'cripta').salas.map((s) => [s.gx, s.gy]), generarMazmorra(99, 'cripta').salas.map((s) => [s.gx, s.gy]));
});
test('cantidad de salas por mazmorra: 8, 10 y 12 (más la secreta si sale)', () => {
  assert.deepEqual(SALAS_POR, {cripta: 8, fortaleza: 10, infierno: 12});
  for (let seed = 1; seed < 200; seed++) for (const maz of ['cripta', 'fortaleza', 'infierno']) {
    const m = generarMazmorra(seed, maz), normales = m.salas.filter((s) => s.tipo !== 'secreta');
    assert.equal(normales.length, SALAS_POR[maz], `${maz} ${seed}`);
  }
});
test('tipos: una entrada, un jefe al fondo, 2 altares, 1 tesoro, 1-2 élites, 0-1 secreta', () => {
  for (let seed = 1; seed < 300; seed++) for (const maz of ['cripta', 'fortaleza', 'infierno']) {
    const m = generarMazmorra(seed, maz), n = (t) => m.salas.filter((s) => s.tipo === t).length;
    assert.equal(n('entrada'), 1); assert.equal(n('jefe'), 1); assert.equal(n('altar'), 2); assert.equal(n('tesoro'), 1);
    assert.ok(n('elite') >= 1 && n('elite') <= 2); assert.ok(n('secreta') <= 1);
    const jefe = m.salas.find((s) => s.tipo === 'jefe');
    assert.equal(jefe.id, m.jefe);
    assert.equal(vecinos(m, jefe).filter((v) => v.tipo !== 'secreta').length, 1, 'el jefe es un callejón: una sola puerta');
    assert.ok(jefe.dist >= Math.max(...m.salas.filter((s) => s.tipo !== 'secreta').map((s) => s.dist)) - 0, 'el jefe es la sala más lejana');
  }
});
test('todo conectado, sin salas encimadas, dentro de la grilla de 6×6', () => {
  for (let seed = 1; seed < 300; seed++) for (const maz of ['cripta', 'fortaleza', 'infierno']) {
    const m = generarMazmorra(seed, maz), pos = new Set();
    for (const s of m.salas) { const k = s.gx + ',' + s.gy; assert.ok(!pos.has(k)); pos.add(k); assert.ok(s.gx >= 0 && s.gx < 6 && s.gy >= 0 && s.gy < 6); }
    assert.ok(conectada(m), `${maz} ${seed}`);
  }
});
test('las salas de pelea traen monstruos de su mazmorra; entrada, altar y tesoro vienen vacías', () => {
  const PROPIOS = {cripta: 'zrG', fortaleza: 'zoabgdG', infierno: 'dibg'};
  for (let seed = 1; seed < 100; seed++) for (const maz of ['cripta', 'fortaleza', 'infierno']) {
    for (const s of generarMazmorra(seed, maz).salas) {
      if (['entrada', 'altar', 'tesoro', 'jefe'].includes(s.tipo)) assert.equal(s.monstruos.length, 0);
      if (s.tipo === 'pelea' || s.tipo === 'elite') { assert.ok(s.monstruos.length >= 3); for (const k of s.monstruos) assert.ok(PROPIOS[maz].includes(k), `${maz} ${k}`); }
    }
  }
});
test('cada sala trae su propio sorteo de pilares y jarrones', () => {
  const m = generarMazmorra(7, 'fortaleza'), dibujos = new Set(m.salas.map((s) => JSON.stringify(s.pilares)));
  assert.ok(dibujos.size >= 3, 'no todas las salas tienen los mismos pilares');
  for (const s of m.salas) for (const [x, y] of s.pilares) assert.ok(x >= 60 && x <= 324 && y >= 90 && y <= 180, 'los pilares no tapan las puertas');
});

const MAZ = ['cripta', 'fortaleza', 'infierno'];
const enHoyo = ([x, y], m = 0) => ((x - HOYO.x) / (HOYO.rx + m)) ** 2 + ((y - HOYO.y) / (HOYO.ry + m)) ** 2 < 1;
test('cada sala trae un tema: la entrada de piedra, el jefe con su arena, la secreta con la fuente', () => {
  for (let seed = 1; seed < 300; seed++) for (const maz of MAZ) {
    const m = generarMazmorra(seed, maz);
    for (const s of m.salas) {
      if (s.tipo === 'entrada') assert.equal(s.tema, 'piedra');
      else if (s.tipo === 'jefe') assert.equal(s.tema, 'jefe');
      else if (s.tipo === 'secreta') assert.equal(s.tema, 'fuente');
      else assert.ok(TEMAS[maz].includes(s.tema), `${maz} ${seed} ${s.tema}`);
      if (s.tema === 'abismo' || s.tema === 'bombas') assert.ok(s.tipo === 'pelea' || s.tipo === 'elite', 'el hoyo y las bombas solo en salas de pelea');
    }
  }
});
test('no siempre lo mismo: cada mazmorra mezcla al menos 3 temas y dos salas vecinas casi nunca se repiten', () => {
  let iguales = 0, pares = 0;
  for (let seed = 1; seed < 300; seed++) for (const maz of MAZ) {
    const m = generarMazmorra(seed, maz), comunes = m.salas.filter((s) => !['entrada', 'jefe', 'secreta'].includes(s.tipo));
    assert.ok(new Set(comunes.map((s) => s.tema)).size >= 3, `${maz} ${seed}`);
    for (const s of comunes) for (const v of vecinos(m, s)) if (v.id > s.id && !['entrada', 'jefe', 'secreta'].includes(v.tipo)) { pares++; if (v.tema === s.tema) iguales++; }
  }
  assert.ok(iguales / pares < 0.1, `${iguales}/${pares}`);
});
test('abismo: un hoyo al medio sin pilares ni jarrones adentro; bombas: de 2 a 4, lejos de las puertas', () => {
  let hoyos = 0, bombas = 0;
  for (let seed = 1; seed < 300; seed++) for (const maz of MAZ) for (const s of generarMazmorra(seed, maz).salas) {
    if (s.tema === 'abismo') { hoyos++; assert.equal(s.hoyo, true); for (const p of [...s.pilares, ...s.jarrones]) assert.ok(!enHoyo(p, 14), `${p}`); }
    else assert.ok(!s.hoyo);
    if (s.tema === 'bombas') {
      bombas++; assert.ok(s.bombas.length >= 2 && s.bombas.length <= 4);
      for (const [x, y] of s.bombas) { assert.ok(Math.abs(x - 192) >= 30 && Math.abs(y - 132) >= 22); assert.ok(x >= 40 && x <= 344 && y >= 72 && y <= 198); }
    } else assert.deepEqual(s.bombas ?? [], []);
    if (s.tema === 'campanario') assert.ok(s.campanas >= 1 && s.campanas <= Math.min(2, s.pilares.length));
  }
  assert.ok(hoyos > 50 && bombas > 50, `${hoyos} ${bombas}`);
});
