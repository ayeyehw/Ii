import test from 'node:test';
import assert from 'node:assert/strict';
import {generarMazmorra, SALAS_POR, vecinos, TEMAS, HOYO, geoSala, PUNTOS_PUERTA} from '../lib/plaza-salas.mjs';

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
  assert.deepEqual(SALAS_POR, {cripta: 8, catedral: 10, fortaleza: 10, infierno: 12, grieta: 12, guarida: 12});
  for (let seed = 1; seed < 200; seed++) for (const maz of ['cripta', 'catedral', 'fortaleza', 'infierno']) {
    const m = generarMazmorra(seed, maz), normales = m.salas.filter((s) => s.tipo !== 'secreta');
    assert.equal(normales.length, SALAS_POR[maz], `${maz} ${seed}`);
  }
});
test('tipos: una entrada, un jefe al fondo, 2 altares, 1 tesoro, 1-2 élites, 0-1 secreta', () => {
  for (let seed = 1; seed < 300; seed++) for (const maz of ['cripta', 'catedral', 'fortaleza', 'infierno']) {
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
  for (let seed = 1; seed < 300; seed++) for (const maz of ['cripta', 'catedral', 'fortaleza', 'infierno']) {
    const m = generarMazmorra(seed, maz), pos = new Set();
    for (const s of m.salas) { const k = s.gx + ',' + s.gy; assert.ok(!pos.has(k)); pos.add(k); assert.ok(s.gx >= 0 && s.gx < 6 && s.gy >= 0 && s.gy < 6); }
    assert.ok(conectada(m), `${maz} ${seed}`);
  }
});
test('las salas de pelea traen monstruos de su mazmorra; entrada, altar y tesoro vienen vacías', () => {
  const PROPIOS = {cripta: 'zrGkvcm', catedral: 'POcVM', fortaleza: 'zoabgdGkefvDAN', infierno: 'dibgkefvcm'};
  for (let seed = 1; seed < 100; seed++) for (const maz of ['cripta', 'catedral', 'fortaleza', 'infierno']) {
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

const MAZ = ['cripta', 'catedral', 'fortaleza', 'infierno'];
const enHoyo = ([x, y], m = 0) => ((x - HOYO.x) / (HOYO.rx + m)) ** 2 + ((y - HOYO.y) / (HOYO.ry + m)) ** 2 < 1;
test('la catedral tiene 10 salas y sus propios monstruos: pilares vivos, ojos alados, vitrales y monaguillos', () => {
  assert.equal(SALAS_POR.catedral, 10);
  for (let seed = 1; seed < 100; seed++) for (const s of generarMazmorra(seed, 'catedral').salas) {
    for (const k of s.monstruos) assert.ok('POcVM'.includes(k), k);
    assert.deepEqual(s.jarrones, [], 'la catedral no usa jarrones de otra hoja');
  }
});
test('temas: cada mazmorra usa solo los suyos; la entrada, el jefe y la secreta tienen el propio', () => {
  for (let seed = 1; seed < 300; seed++) for (const maz of MAZ) {
    const m = generarMazmorra(seed, maz), cat = maz === 'catedral';
    for (const s of m.salas) {
      if (s.tipo === 'entrada') assert.equal(s.tema, cat ? 'nave' : 'piedra');
      else if (s.tipo === 'jefe') assert.equal(s.tema, 'jefe');
      else if (s.tipo === 'secreta') assert.equal(s.tema, cat ? 'fuente' : 'piedra');
      else assert.ok(TEMAS[maz].includes(s.tema), `${maz} ${seed} ${s.tema}`);
      if (s.tema === 'abismo') assert.ok(s.tipo === 'pelea' || s.tipo === 'elite', 'el hoyo solo en salas de pelea');
    }
  }
  assert.deepEqual(TEMAS.cripta, ['piedra']); assert.deepEqual(TEMAS.fortaleza, ['piedra']); assert.deepEqual(TEMAS.infierno, ['piedra']);
});
test('la catedral mezcla al menos 3 temas y dos salas vecinas casi nunca se repiten', () => {
  let iguales = 0, pares = 0;
  for (let seed = 1; seed < 300; seed++) {
    const m = generarMazmorra(seed, 'catedral'), comunes = m.salas.filter((s) => !['entrada', 'jefe', 'secreta'].includes(s.tipo));
    assert.ok(new Set(comunes.map((s) => s.tema)).size >= 3, `${seed}`);
    for (const s of comunes) for (const v of vecinos(m, s)) if (v.id > s.id && !['entrada', 'jefe', 'secreta'].includes(v.tipo)) { pares++; if (v.tema === s.tema) iguales++; }
  }
  assert.ok(iguales / pares < 0.1, `${iguales}/${pares}`);
});
test('abismo: un hoyo al medio sin pilares ni jarrones adentro; campanario: 1 o 2 campanas', () => {
  let hoyos = 0;
  for (let seed = 1; seed < 300; seed++) for (const maz of MAZ) for (const s of generarMazmorra(seed, maz).salas) {
    if (maz !== 'catedral') assert.ok(!s.hoyo, 'las mazmorras de siempre no tienen abismo: no está en su hoja');
    if (s.tema === 'abismo') { hoyos++; assert.equal(s.hoyo, true); for (const p of [...s.pilares, ...s.jarrones]) assert.ok(!enHoyo(p, 14), `${p}`); }
    else assert.ok(!s.hoyo);
    assert.ok(!s.bombas, 'ya no hay salas de bombas');
    if (s.tema === 'campanario') assert.ok(s.campanas >= 1 && s.campanas <= Math.min(2, s.pilares.length));
  }
  assert.ok(hoyos > 50, `${hoyos}`);
});

test('formas y trampas: solo en peleas de cripta y fortaleza, lejos de las puertas y sin pisar pilares', async () => {
  const {PUNTOS_PUERTA, enRect, TRONERAS} = await import('../lib/plaza-salas.mjs');
  let hoyos = 0, muros = 0, pinchos = 0, troneras = 0, grietas = 0;
  for (let seed = 1; seed < 200; seed++) for (const maz of MAZ) for (const s of generarMazmorra(seed, maz).salas) {
    const algo = s.hoyos || s.muros || s.pinchos || s.troneras || s.grietas;
    if (maz === 'catedral' || maz === 'infierno' || !['pelea', 'elite'].includes(s.tipo)) { assert.ok(!algo, `${maz} ${s.tipo}`); continue; }
    assert.ok(!(s.hoyos && s.muros));
    hoyos += !!s.hoyos; muros += !!s.muros; pinchos += !!s.pinchos; troneras += !!s.troneras; for (const x of s.troneras || []) assert.ok(TRONERAS.includes(x)); grietas += !!s.grietas;
    const bloques = [...(s.hoyos || []), ...(s.muros || [])];
    for (const q of bloques) for (const p of PUNTOS_PUERTA) assert.ok(!enRect(p, q, 30), 'nada tapa una puerta');
    for (const p of [...s.pilares, ...s.jarrones]) assert.ok(!bloques.some((q) => enRect(p, q, 8)), 'pilares y jarrones fuera de hoyos y muros');
    for (const [x, y] of [...(s.pinchos || []), ...(s.grietas || [])]) {
      assert.ok(x % 16 === 0 && y % 16 === 0 && x >= 32 && x <= 336 && y >= 48 && y <= 192, 'en la grilla y dentro del piso');
      for (const [px, py] of PUNTOS_PUERTA) assert.ok(Math.hypot(px - x - 8, py - y - 8) > 40);
      assert.ok(!bloques.some((q) => enRect([x + 8, y + 8], q, 8)));
    }
  }
  for (const n of [hoyos, muros, pinchos, troneras, grietas]) assert.ok(n > 30, 'cada cosa sale seguido');
});
test('las formas no cambian el resto del mapa de la misma semilla', () => {
  const m = generarMazmorra(4321, 'catedral');
  assert.deepEqual(m, generarMazmorra(4321, 'catedral'));
});

test('geoSala: una sala sin medida es la de siempre', () => {
  assert.deepEqual(geoSala({}), {W: 384, H: 224, X0: 26, X1: 358, Y0: 60, Y1: 204, CX: 192, CY: 132,
    pu: {n: {x: 192, y: 52, dx: 0, dy: 1}, o: {x: 18, y: 132, dx: 1, dy: 0}, e: {x: 366, y: 132, dx: -1, dy: 0}, s: {x: 192, y: 210, dx: 0, dy: -1}}});
  const g = geoSala({gx: 2, gy: 3, tipo: 'pelea'});
  assert.deepEqual(['n', 'o', 'e', 's'].map((d) => [g.pu[d].x, g.pu[d].y]), PUNTOS_PUERTA);
});
test('geoSala: pieza larga con la puerta de arriba corrida', () => {
  const g = geoSala({w: 1152, h: 288, pn: 760});
  assert.equal(g.W, 1152); assert.equal(g.H, 288); assert.equal(g.X1, 1126); assert.equal(g.Y1, 268); assert.equal(g.CY, 164);
  assert.deepEqual(g.pu.n, {x: 760, y: 52, dx: 0, dy: 1}); assert.deepEqual(g.pu.e, {x: 1134, y: 164, dx: -1, dy: 0}); assert.deepEqual(g.pu.s, {x: 576, y: 274, dx: 0, dy: -1});
});
