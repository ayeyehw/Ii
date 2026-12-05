import test from 'node:test'; import assert from 'node:assert/strict';
import {MUEBLES, createCasa, fpOf, cellsOf, canPlace, place, rotate, move, pickUp, drawOrder, findPath, isFree, seatFacing, at, esAlfombra, alfombraEn, tiendaDelDia, tipoDe} from '../lib/casa-core.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';

test('fpOf: la huella se voltea en las vistas impares', () => {
  assert.deepEqual(MUEBLES.sofa_gato.fp, [1, 3]);
  assert.deepEqual(fpOf('sofa_gato', 0), [1, 3]);
  assert.deepEqual(fpOf('sofa_gato', 1), [3, 1]);
  assert.deepEqual(fpOf('sofa_gato', 2), [1, 3]);
  assert.deepEqual(fpOf('sofa_gato', 3), [3, 1]);
});

test('cellsOf: casillas ocupadas desde la esquina', () => {
  assert.deepEqual(cellsOf({tpl: 'sofa_gato', i: 2, j: 1, dir: 0}), [[2, 1], [2, 2], [2, 3]]);
  assert.deepEqual(cellsOf({tpl: 'sofa_gato', i: 2, j: 1, dir: 1}), [[2, 1], [3, 1], [4, 1]]);
});

test('canPlace: dentro del cuarto, sin chocar, sin tapar la puerta', () => {
  const c = createCasa({w: 6, h: 6, door: [0, 5]});
  assert.ok(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 0, dir: 0}));
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 4, dir: 0}), false, 'se sale del cuarto');
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: -1, j: 0, dir: 1}), false);
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 3, dir: 0}), false, 'tapa la puerta');
  assert.ok(place(c, {uid: 'a', tpl: 'sofa_gato', i: 1, j: 1, dir: 1}));
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 3, j: 0, dir: 0}), false, 'choca con a');
  assert.ok(canPlace(c, {tpl: 'sofa_gato', i: 1, j: 1, dir: 1}, 'a'), 'consigo mismo no choca');
  assert.equal(place(c, {uid: 'b', tpl: 'no_existe', i: 4, j: 4, dir: 0}), false);
});

test('rotate: gira al siguiente lado libre, o no gira', () => {
  const c = createCasa({w: 6, h: 6, door: [5, 5]});
  place(c, {uid: 'a', tpl: 'sofa_gato', i: 0, j: 0, dir: 0});
  assert.equal(rotate(c, 'a'), 1); assert.deepEqual(cellsOf(c.items.get('a')), [[0, 0], [1, 0], [2, 0]]);
  assert.equal(rotate(c, 'a'), 2); assert.equal(rotate(c, 'a'), 3); assert.equal(rotate(c, 'a'), 0);
  place(c, {uid: 'b', tpl: 'sofa_gato', i: 1, j: 0, dir: 0});      // ahora no puede tumbarse hacia i
  assert.equal(rotate(c, 'a'), 2, 'salta la vista que choca');
  const solo = createCasa({w: 1, h: 3, door: [9, 9]});
  place(solo, {uid: 'x', tpl: 'sofa_gato', i: 0, j: 0, dir: 0});
  assert.equal(rotate(solo, 'x'), 2, 'en un pasillo solo puede darse vuelta');
  assert.equal(rotate(solo, 'nadie'), false);
});

test('move y pickUp', () => {
  const c = createCasa({w: 6, h: 6, door: [5, 5]});
  place(c, {uid: 'a', tpl: 'sofa_gato', i: 0, j: 0, dir: 0});
  place(c, {uid: 'b', tpl: 'sofa_gato', i: 2, j: 0, dir: 0});
  assert.equal(move(c, 'a', 2, 1), false, 'choca con b');
  assert.ok(move(c, 'a', 4, 2)); assert.deepEqual([c.items.get('a').i, c.items.get('a').j], [4, 2]);
  const m = pickUp(c, 'a'); assert.equal(m.tpl, 'sofa_gato'); assert.equal(c.items.has('a'), false);
  assert.equal(pickUp(c, 'a'), null);
});

test('drawOrder: lo de atrás primero', () => {
  const c = createCasa({w: 8, h: 8, door: [7, 7]});
  place(c, {uid: 'adelante', tpl: 'sofa_gato', i: 5, j: 2, dir: 0});
  place(c, {uid: 'atras', tpl: 'sofa_gato', i: 0, j: 0, dir: 1});
  assert.deepEqual(drawOrder(c).map((m) => m.uid), ['atras', 'adelante']);
});

test('findPath: rodea muebles y se queda en el cuarto', () => {
  const c = createCasa({w: 4, h: 4, door: [0, 0]});
  place(c, {uid: 'a', tpl: 'sofa_gato', i: 1, j: 0, dir: 0});          // pared en la fila i = 1, j 0..2
  const p = findPath(c, [0, 0], [2, 0]);
  assert.deepEqual(p[0], [0, 0]); assert.deepEqual(p.at(-1), [2, 0]);
  assert.equal(p.length, 1 + 2 + 3 + 3, 'da la vuelta por j = 3');
  for (const [i, j] of p) assert.ok(isFree(c, i, j), `${i},${j} libre`);
  for (let k = 1; k < p.length; k++) assert.equal(Math.abs(p[k][0] - p[k - 1][0]) + Math.abs(p[k][1] - p[k - 1][1]), 1, 'pasos de una casilla');
  assert.equal(findPath(c, [0, 0], [1, 1]), null, 'no se pisa un sofá');
  assert.deepEqual(findPath(c, [0, 0], [1, 1], {seat: true}).at(-1), [1, 1], 'pero sí se sienta en él');
  assert.deepEqual(findPath(c, [3, 3], [3, 3]), [[3, 3]]);
  assert.equal(findPath(c, [0, 0], [9, 9]), null);
});

test('canPlace: no encima de alguien parado', () => {
  const c = createCasa({w: 6, h: 6, door: [5, 5]});
  assert.equal(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 0, dir: 0}, null, [[0, 2]]), false);
  assert.ok(canPlace(c, {tpl: 'sofa_gato', i: 0, j: 0, dir: 0}, null, [[1, 2]]));
});

test('seatFacing: hacia dónde mira quien se sienta', () => {
  assert.deepEqual([0, 1, 2, 3].map(seatFacing), [[1, 0], [0, 1], [-1, 0], [0, -1]]);
});

test('catálogo: 14 muebles en venta en 3 colecciones, 2 paredes y 2 suelos en venta, precio = floor(costo/4)', () => {
  const hogar = Object.values(TEMPLATES).filter((t) => t.cat === 'hogar');
  const venta = hogar.filter((t) => t.costo > 0 && !t.retirado);
  const muebles = venta.filter((t) => t.casa?.fp);
  assert.equal(muebles.length, 14);
  assert.deepEqual([...new Set(muebles.map((t) => t.col))].sort(), ['gallina', 'gato', 'musgo']);
  assert.deepEqual(venta.filter((t) => t.casa?.pared).map((t) => t.id).sort(), ['pared_hojas', 'pared_neon']);
  assert.deepEqual(venta.filter((t) => t.casa?.piso).map((t) => t.id).sort(), ['piso_baldosa', 'piso_neon']);
  for (const t of hogar) { assert.equal(t.precio, Math.floor(t.costo / 4), t.id); assert.equal(t.stack, 1, t.id); }
  assert.deepEqual(Object.keys(MUEBLES).sort(), hogar.filter((t) => t.casa?.fp).map((t) => t.id).sort());
  assert.equal(MUEBLES.sofa_gato.sentar, true); assert.equal(MUEBLES.lampara_gato.luz, true); assert.equal(MUEBLES.alfombra_gato.alfombra, true);
  assert.equal(MUEBLES.sofa_gato.name, 'Sofá gato');
});

test('básicos: la cama de regalo y nueve básicos, sin precio y con sus banderas', () => {
  const regalo = Object.values(TEMPLATES).filter((t) => t.col === 'regalo'), basicos = Object.values(TEMPLATES).filter((t) => t.col === 'basicos');
  assert.deepEqual(regalo.map((t) => t.id), ['cama_campamento']);
  assert.deepEqual(basicos.map((t) => t.id).sort(), ['alfombra_basica', 'baul', 'cuadro', 'lampara_mesa', 'mesa', 'planta_chica', 'repisa', 'silla', 'tazon']);
  for (const t of [...regalo, ...basicos]) { assert.equal(t.costo, 0, t.id); assert.ok(MUEBLES[t.id], t.id); }
  assert.deepEqual(MUEBLES.cama_campamento.fp, [1, 2]); assert.equal(MUEBLES.cama_campamento.sentar, true);
  assert.equal(MUEBLES.mesa.superficie, 2); assert.equal(MUEBLES.repisa.superficie, 1); assert.equal(MUEBLES.baul.superficie, 1);
  assert.equal(MUEBLES.mesita_gato.superficie, 1); assert.equal(MUEBLES.mesa_tronco.superficie, 1); assert.equal(MUEBLES.mesa_granero.superficie, 2);
  assert.equal(MUEBLES.silla.sentar, true); assert.equal(MUEBLES.lampara_mesa.luz, true); assert.equal(MUEBLES.lampara_mesa.chico, true);
  assert.equal(MUEBLES.tazon.vapor, true); assert.equal(MUEBLES.planta_chica.chico, true); assert.equal(MUEBLES.alfombra_basica.alfombra, true);
  assert.equal(MUEBLES.cuadro.muro, true);
  for (const id of ['pared_gato', 'pared_cuadros', 'pared_tablas', 'piso_pasto', 'piso_paja', 'piso_ajedrez']) assert.equal(TEMPLATES[id].retirado, true, id);
});

test('tienda: nunca trae lo sin precio ni lo retirado; paredes y suelos son siempre hojas, neón y baldosa', () => {
  for (let d = 1; d <= 30; d++) {
    const t = tiendaDelDia(`2026-12-${String(d).padStart(2, '0')}`);
    for (const id of [...t.muebles, ...t.paredes, ...t.suelos]) { assert.ok(TEMPLATES[id].costo > 0, id); assert.ok(!TEMPLATES[id].retirado, id); }
    assert.deepEqual([...t.paredes].sort(), ['pared_hojas', 'pared_neon']); assert.deepEqual([...t.suelos].sort(), ['piso_baldosa', 'piso_neon']);
  }
});

test('tipoDe: cómo se ordena en la mochila', () => {
  assert.equal(tipoDe('lampara_gato'), 'grandes'); assert.equal(tipoDe('helecho'), 'grandes'); assert.equal(tipoDe('mesa'), 'grandes');
  assert.equal(tipoDe('tazon'), 'chicos'); assert.equal(tipoDe('lampara_mesa'), 'chicos');
  assert.equal(tipoDe('alfombra_basica'), 'alfombras'); assert.equal(tipoDe('alfombra_gato'), 'alfombras');
  assert.equal(tipoDe('cuadro'), 'cuadros');
});

test('alfombras: se pisan, un mueble cabe encima y otra alfombra no', () => {
  const c = createCasa({w: 6, h: 6, door: [5, 5]});
  assert.ok(place(c, {uid: 'r', tpl: 'alfombra_gato', i: 0, j: 0, dir: 0}));
  assert.ok(esAlfombra('alfombra_gato')); assert.equal(esAlfombra('sofa_gato'), false);
  assert.ok(isFree(c, 0, 0), 'la alfombra se pisa');
  assert.ok(place(c, {uid: 's', tpl: 'sofa_gato', i: 0, j: 0, dir: 0}), 'un sofá cabe sobre la alfombra');
  assert.equal(at(c, 0, 0).uid, 's'); assert.equal(alfombraEn(c, 1, 1).uid, 'r');
  assert.equal(at(c, 1, 1), null, 'at ignora las alfombras');
  assert.equal(canPlace(c, {tpl: 'alfombra_musgo', i: 1, j: 1, dir: 0}), false, 'dos alfombras no se enciman');
  assert.ok(canPlace(c, {tpl: 'alfombra_musgo', i: 2, j: 2, dir: 0}));
  assert.equal(isFree(c, 0, 1), false, 'el sofá no se pisa');
  assert.deepEqual(findPath(c, [1, 0], [1, 1]), [[1, 0], [1, 1]], 'se camina sobre la alfombra');
});

test('tienda: misma tienda el mismo día, cambia otro día, sin repetidos y del tamaño pedido', () => {
  const a = tiendaDelDia('2026-12-03');
  assert.deepEqual(a, tiendaDelDia('2026-12-03'));
  assert.equal(a.muebles.length, 6); assert.equal(a.paredes.length, 2); assert.equal(a.suelos.length, 2);
  for (const k of ['muebles', 'paredes', 'suelos']) assert.equal(new Set(a[k]).size, a[k].length, k);
  for (const id of a.muebles) assert.ok(MUEBLES[id], id);
  for (const id of a.paredes) assert.equal(TEMPLATES[id].sub, 'paredes');
  for (const id of a.suelos) assert.equal(TEMPLATES[id].sub, 'suelos');
  const semana = Array.from({length: 7}, (_, k) => tiendaDelDia(`2026-12-${10 + k}`).muebles.join());
  assert.ok(new Set(semana).size >= 5, 'cambia de un día a otro');
});
