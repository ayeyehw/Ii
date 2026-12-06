import test from 'node:test'; import assert from 'node:assert/strict';
import {MUEBLES, createCasa, fpOf, cellsOf, canPlace, place, rotate, move, pickUp, drawOrder, findPath, isFree, seatFacing, at, esAlfombra, alfombraEn, tiendaDelDia, tipoDe, VENTANA, VUELTA, formaDe, piezaDe, vueltaDe, VANO} from '../lib/casa-core.mjs';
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
  const [m] = pickUp(c, 'a'); assert.equal(m.tpl, 'sofa_gato'); assert.equal(c.items.has('a'), false);
  assert.deepEqual(pickUp(c, 'a'), []);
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

// ── casa nueva: puerta al frente, cosas encima y en la pared ──
const casaNueva = () => createCasa({...formaDe(0), door: [[2, 5], [3, 5]]});

test('puerta: (2,5) y (3,5) no aceptan muebles; una alfombra sí', () => {
  const c = casaNueva();
  assert.equal(canPlace(c, {tpl: 'puff_gato', i: 2, j: 5, dir: 0}), false);
  assert.equal(canPlace(c, {tpl: 'puff_gato', i: 3, j: 5, dir: 0}), false);
  assert.ok(canPlace(c, {tpl: 'puff_gato', i: 4, j: 5, dir: 0}));
  assert.ok(canPlace(c, {tpl: 'alfombra_basica', i: 2, j: 5, dir: 0}), 'la alfombra va en la puerta');
  assert.equal(canPlace(createCasa({w: 6, h: 6, door: [0, 5]}), {tpl: 'puff_gato', i: 0, j: 5, dir: 0}), false, 'la puerta de una casilla sigue valiendo');
});

test('encima: un tazón en un hoyo libre de una mesa; ocupado, en una silla o sin mesa, no', () => {
  const c = casaNueva();
  assert.ok(place(c, {uid: 'mesa', tpl: 'mesa', i: 2, j: 2, dir: 0}));
  assert.ok(place(c, {uid: 'silla', tpl: 'silla', i: 5, j: 2, dir: 0}));
  assert.ok(place(c, {uid: 'taza', tpl: 'tazon', sobre: {uid: 'mesa', k: 1}, dir: 0}));
  assert.deepEqual(c.items.get('taza').sobre, {uid: 'mesa', k: 1});
  assert.equal(canPlace(c, {tpl: 'planta_chica', sobre: {uid: 'mesa', k: 1}, dir: 0}), false, 'hoyo ocupado');
  assert.ok(canPlace(c, {tpl: 'planta_chica', sobre: {uid: 'mesa', k: 0}, dir: 0}));
  assert.equal(canPlace(c, {tpl: 'planta_chica', sobre: {uid: 'mesa', k: 2}, dir: 0}), false, 'la mesa tiene dos hoyos');
  assert.equal(canPlace(c, {tpl: 'planta_chica', sobre: {uid: 'silla', k: 0}, dir: 0}), false, 'la silla no tiene superficie');
  assert.equal(canPlace(c, {tpl: 'planta_chica', sobre: {uid: 'nada', k: 0}, dir: 0}), false);
  assert.equal(canPlace(c, {tpl: 'puff_gato', sobre: {uid: 'mesa', k: 0}, dir: 0}), false, 'lo grande no va encima');
  assert.equal(canPlace(c, {tpl: 'planta_chica', sobre: {uid: 'taza', k: 0}, dir: 0}), false, 'no encima de algo que está encima');
  assert.ok(canPlace(c, {tpl: 'planta_chica', i: 0, j: 0, dir: 0}), 'lo chico también va en el piso');
  assert.ok(move(c, 'mesa', 3, 4));
  assert.deepEqual(c.items.get('taza').sobre, {uid: 'mesa', k: 1}, 'el tazón se va con la mesa');
  assert.ok(isFree(c, 2, 2) && !isFree(c, 3, 4));
  assert.deepEqual(cellsOf(c.items.get('taza')), []);
});

test('guardar la mesa devuelve la mesa y lo de encima', () => {
  const c = casaNueva();
  place(c, {uid: 'mesa', tpl: 'mesa', i: 2, j: 2, dir: 0});
  place(c, {uid: 'taza', tpl: 'tazon', sobre: {uid: 'mesa', k: 0}, dir: 0});
  place(c, {uid: 'luz', tpl: 'lampara_mesa', sobre: {uid: 'mesa', k: 1}, dir: 0});
  assert.deepEqual(pickUp(c, 'mesa').map((m) => m.uid), ['mesa', 'taza', 'luz']);
  assert.equal(c.items.size, 0);
  place(c, {uid: 'taza', tpl: 'tazon', i: 0, j: 0, dir: 0});
  assert.deepEqual(pickUp(c, 'taza').map((m) => m.uid), ['taza']);
  assert.deepEqual(pickUp(c, 'nada'), []);
});

test('pared: un cuadro por lugar, dentro del muro y fuera de la ventana', () => {
  const c = casaNueva();
  assert.ok(place(c, {uid: 'q1', tpl: 'cuadro', muro: 'f', k: 1}));
  assert.deepEqual(c.items.get('q1'), {uid: 'q1', tpl: 'cuadro', muro: 'f', k: 1});
  assert.equal(canPlace(c, {tpl: 'cuadro', muro: 'f', k: 1}), false, 'ocupado');
  for (const k of VENTANA) assert.equal(canPlace(c, {tpl: 'cuadro', muro: 'f', k}), false, 'ventana ' + k);
  assert.equal(canPlace(c, {tpl: 'cuadro', muro: 'f', k: 6}), false);
  assert.equal(canPlace(c, {tpl: 'cuadro', muro: 'i', k: -1}), false);
  assert.equal(canPlace(c, {tpl: 'cuadro', muro: 'x', k: 1}), false);
  assert.ok(canPlace(c, {tpl: 'cuadro', muro: 'i', k: 5}) && canPlace(c, {tpl: 'cuadro', muro: 'd', k: 0}));
  assert.equal(canPlace(c, {tpl: 'cuadro', i: 0, j: 0, dir: 0}), false, 'el cuadro no va en el piso');
  assert.equal(canPlace(c, {tpl: 'puff_gato', muro: 'f', k: 0}), false, 'un puf no se cuelga');
  assert.equal(VUELTA.length, 16, 'sin las dos casillas de la ventana'); assert.deepEqual(VUELTA[0], ['i', 5, 0]); assert.deepEqual(VUELTA[6], ['f', 0, 0]); assert.deepEqual(VUELTA[15], ['d', 5, 0]);
});

test('findPath: ni los cuadros ni lo de encima estorban', () => {
  const c = casaNueva();
  place(c, {uid: 'q', tpl: 'cuadro', muro: 'f', k: 0});
  place(c, {uid: 'mesa', tpl: 'mesa', i: 4, j: 4, dir: 0});
  place(c, {uid: 'taza', tpl: 'tazon', sobre: {uid: 'mesa', k: 0}, dir: 0});
  assert.ok(isFree(c, 0, 0));
  assert.ok(findPath(c, [0, 0], [4, 3]));
  assert.equal(at(c, 4, 4).uid, 'mesa');
});

test('formaDe: tres niveles, anchos 6, 13 y 20, alto 6, con sus muros y ventanas', () => {
  assert.deepEqual([0, 1, 2].map((n) => formaDe(n).w), [6, 13, 20]); assert.equal(formaDe(0).h, 6);
  assert.deepEqual(formaDe(1).muros, [6]); assert.deepEqual(formaDe(2).muros, [6, 13]);
  assert.deepEqual(formaDe(2).ventanas, [[2, 3], [9, 10], [16, 17]]);
  assert.equal(formaDe(9).nivel, 2); assert.equal(formaDe(-1).nivel, 0);
  assert.deepEqual([0, 5, 6, 7, 12, 13, 14, 19].map((i) => piezaDe(formaDe(2), i)), [0, 0, -1, 1, 1, -1, 2, 2]);
});
test('columna de muro: solo se pisa por el vano; ahí no va nada, ni alfombra', () => {
  const f = formaDe(1), g = createCasa({...f, door: [[2, 5], [3, 5]]});
  assert.equal(isFree(g, 6, 2), false); assert.equal(isFree(g, 6, 3), true); assert.equal(isFree(g, 6, 4), true);
  assert.equal(canPlace(g, {uid: 'a', tpl: 'alfombra_basica', i: 6, j: 3, dir: 0}), false);
  assert.equal(canPlace(g, {uid: 'b', tpl: 'mesa', i: 5, j: 0, dir: 0}), false, 'la mesa (2 x 1) no se mete en la columna');
  assert.equal(canPlace(g, {uid: 'b', tpl: 'mesa', i: 7, j: 0, dir: 0}), true, 'en la pieza 2 sí');
  assert.ok(findPath(g, [2, 1], [10, 1]).some(([i, j]) => i === 6 && (j === 3 || j === 4)), 'el camino pasa por el vano');
});
test('cuadros: en el costado de cada pieza, nunca en el vano ni en una ventana', () => {
  const g = createCasa({...formaDe(2), door: [[2, 5], [3, 5]]});
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 3, p: 0}), false, 'vano');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 1, p: 0}), true);
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'i', k: 4, p: 1}), false, 'vano, del otro lado');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'f', k: 9}), false, 'ventana de la pieza 2');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'f', k: 6}), false, 'sobre la columna');
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 3, p: 2}), true, 'el muro de afuera no tiene vano');
  const v = vueltaDe(g);
  assert.ok(!v.some(([m, k, p]) => m !== 'f' && VANO.includes(k) && !((m === 'i' && p === 0) || (m === 'd' && p === 2))));
  assert.ok(!v.some(([m, k]) => m === 'f' && [2, 3, 6, 9, 10, 13, 16, 17].includes(k)));
});
test('casa de nivel 0: todo como antes', () => {
  const g = createCasa({w: 10, h: 10, door: [[4, 9], [5, 9]]});
  assert.equal(canPlace(g, {uid: 'c', tpl: 'cuadro', muro: 'd', k: 6}), true);
  assert.equal(VUELTA.length, vueltaDe(formaDe(0)).length);
});
