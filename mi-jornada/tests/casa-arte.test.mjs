import test from 'node:test'; import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {PAREDES, SUELOS, DEFECTO, pintarCuarto} from '../public/jornada/casa-estilos.js';

const png = readFileSync(new URL('../public/jornada/casa/muebles.png', import.meta.url));
const W = png.readUInt32BE(16), H = png.readUInt32BE(20);
const atlas = JSON.parse(readFileSync(new URL('../public/jornada/casa/muebles.json', import.meta.url)));
// el arte isométrico de la fase 1 (se va con la casa nueva): solo lo que se vendía entonces
const hogar = Object.values(TEMPLATES).filter((t) => t.cat === 'hogar' && t.costo > 0 && !['pared_neon', 'piso_neon'].includes(t.id));
const dentro = (x, y, w, h) => x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= W && y + h <= H;

test('arte de la casa: cada mueble tiene 4 vistas con ancla, su ícono y, si es lámpara, la versión prendida', () => {
  const muebles = hogar.filter((t) => t.casa.fp);
  assert.equal(muebles.length, 14);
  for (const t of muebles) {
    const v = atlas.vistas[t.id];
    assert.equal(v?.length, 4, t.id + ' vistas');
    for (const f of v) {
      assert.ok(dentro(f.x, f.y, f.w, f.h), t.id + ' dentro del atlas');
      assert.ok(Number.isInteger(f.ax) && Number.isInteger(f.ay), t.id + ' ancla');
    }
    const ic = atlas.iconos[t.id];
    assert.ok(ic && dentro(...ic), t.id + ' ícono');
    assert.ok(ic[2] <= 18 && ic[3] <= 18, t.id + ' el ícono cabe en una casilla de la mochila');
    if (t.casa.luz) {
      assert.equal(atlas.prendida[t.id]?.length, 4, t.id + ' prendida');
      atlas.prendida[t.id].forEach((f, d) => assert.ok(dentro(f.x, f.y, f.w, f.h) && f.ax === v[d].ax && f.ay === v[d].ay, t.id + ' prendida ' + d));
    } else assert.equal(atlas.prendida[t.id], undefined, t.id + ' no es lámpara');
  }
});

test('arte de la casa: cada pared y cada suelo del catálogo tiene su estilo', () => {
  const paredes = hogar.filter((t) => t.casa.pared), suelos = hogar.filter((t) => t.casa.piso);
  assert.equal(paredes.length, 4); assert.equal(suelos.length, 4);
  const hex = /^#[0-9a-f]{6}$/;
  for (const t of paredes) for (const [u, v] of [[0, 0], [3, 10], [17, 30]]) assert.match(PAREDES[t.casa.pared]?.color(u, v) ?? '', hex, t.id);
  for (const t of suelos) for (const [i, j, x, y] of [[0, 0, 0, 0], [5, 2, 3, 7], [9, 9, 7, 7]]) assert.match(SUELOS[t.casa.piso]?.color(i, j, x, y) ?? '', hex, t.id);
  assert.ok(PAREDES[DEFECTO.pared] && SUELOS[DEFECTO.piso], 'estilo de una casa sin pared ni suelo');
});

// Un contexto 2D de mentira: lo justo para pintar píxeles sin navegador.
const lienzo = (W, H) => {
  const data = new Uint8ClampedArray(W * H * 4);
  return {
    getImageData: (x, y, w, h) => ({width: w, height: h, data: new Uint8ClampedArray(w * h * 4)}),
    putImageData(img, x, y) { for (let r = 0; r < img.height; r++) for (let c = 0; c < img.width; c++) for (let k = 0; k < 4; k++) if (x + c >= 0 && x + c < W && y + r >= 0 && y + r < H) data[((y + r) * W + x + c) * 4 + k] = img.data[(r * img.width + c) * 4 + k]; },
    px: (x, y) => '#' + [0, 1, 2].map((k) => data[(y * W + x) * 4 + k].toString(16).padStart(2, '0')).join(''),
    alfa: (x, y) => data[(y * W + x) * 4 + 3],
  };
};

test('pintarCuarto: suelo y paredes con el estilo elegido; fuera del cuarto queda transparente', () => {
  const g = {w: 10, h: 10, door: [0, 6], ox: 90, oy: 44, TW: 8, TH: 4, WALL: 36}, P = (i, j) => [g.ox + (i - j) * g.TW, g.oy + (i + j) * g.TH];
  const c = lienzo(180, 140);
  pintarCuarto(c, g, {pared: 'cuadros', piso: 'ajedrez'});
  const [cx, cy] = P(5.5, 5.5), [ax, ay] = P(2.5, 5.5);
  const colores = (i, j) => new Set([0, 3, 7].flatMap((x) => [0, 3, 7].map((y) => SUELOS.ajedrez.color(i, j, x, y))));
  assert.ok(colores(5, 5).has(c.px(cx, cy)), 'centro de la casilla 5,5');
  assert.ok(colores(2, 5).has(c.px(ax, ay)), 'centro de la casilla 2,5');
  assert.notEqual(c.px(cx, cy), c.px(ax, ay), 'el ajedrez alterna');
  assert.equal(c.alfa(2, 2), 0, 'fuera del cuarto');
  assert.equal(c.alfa(cx, cy), 255);
  const [wx, wy] = P(2.5, 0);                                          // pared derecha, a media altura
  const tonos = new Set(Array.from({length: 12}, (_, u) => PAREDES.cuadros.color(u, 18)));
  assert.equal(c.alfa(wx, wy - 18), 255, 'pared pintada');
  assert.notEqual(c.px(wx, wy - 18), c.px(cx, cy));
  const sinEstilo = lienzo(180, 140); pintarCuarto(sinEstilo, g, {pared: null, piso: null});
  assert.notEqual(sinEstilo.px(cx, cy), c.px(cx, cy), 'sin suelo comprado se ve el de siempre');
  assert.ok(tonos.size >= 2, 'los cuadritos tienen al menos dos tonos');
});
