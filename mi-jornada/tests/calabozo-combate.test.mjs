import test from 'node:test';
import assert from 'node:assert/strict';
import {FAM} from '../lib/plaza-armas.mjs';
import {geoGolpe, tocaGolpe, centroGolpe, DANO_MAZ, danoMaz, danoEspecial, vigente, GUARDA, pesoGolpe, sumaAguante, AGUANTE, esquivePerfecto, ESQUIVE, haySalida, pausaGolpe, movDe} from '../lib/calabozo-combate.mjs';

test('combate: el golpe toca a quien roza el dibujo y a nadie más', () => {
  const g = geoGolpe('espada', null);
  assert.ok(tocaGolpe(g, 0, 0, 0, 35, 0, 6)); assert.ok(!tocaGolpe(g, 0, 0, 0, 37, 0, 6)); assert.ok(!tocaGolpe(g, 0, 0, 0, -20, 0, 6));
  assert.ok(tocaGolpe(g, 0, 0, Math.PI, -30, 4, 6)); // justo donde el ángulo da la vuelta
  const l = geoGolpe('lanza', null); assert.ok(tocaGolpe(l, 0, 0, 0, 50, 8, 6)); assert.ok(!tocaGolpe(l, 0, 0, 0, 30, 14, 6));
});
test('combate: el estoque es una estocada larga y el martillo de gracia pega alrededor de donde cae', () => {
  assert.equal(geoGolpe('espada', 'estoque').t, 'linea'); assert.ok(geoGolpe('espada', 'estoque').alcance > geoGolpe('espada', null).alcance);
  const m = geoGolpe('martillo', null, {gracia: true}), [cx] = centroGolpe(m, 0, 0, 0); assert.ok(cx > 0);
  assert.ok(tocaGolpe(m, 0, 0, 0, cx, 30, 6)); assert.ok(tocaGolpe(m, 0, 0, 0, cx - 30, 0, 6));
});
test('combate: todas las armas de cerca tienen forma propia, y un nombre raro usa la de su familia', () => {
  for (const f of ['puño', 'espada', 'lanza', 'martillo', 'hacha']) for (const o of [{}, {gracia: true}, {salida: true}]) assert.ok(geoGolpe(f, null, o).alcance > 0);
  assert.equal(movDe('espada', 'noexiste'), 'espada'); assert.equal(movDe('nada', null), 'puño');
  assert.equal(geoGolpe('espada', null, {k: 1.1}).alcance, 33);
});
test('combate: a distancia se pega menos por segundo que de cerca, pero nunca menos de la mitad', () => {
  const cad = {arco: 1.8, tirador: 1.5}, dps = (f) => FAM[f].dano * danoMaz(f) / (FAM[f].espera * (cad[f] || 1) / 1000);
  const espada = dps('espada') * 1.17; // más el golpe de gracia
  for (const f of ['arco', 'tirador', 'baston', 'pistola']) { const r = dps(f) / espada; assert.ok(r > 0.5 && r < 1, `${f} ${r.toFixed(2)}`); }
  for (const f of Object.keys(DANO_MAZ)) assert.ok(danoEspecial(f) * danoMaz(f) <= 1.7, f);
});
test('combate: lo que aprietas un poco antes queda guardado, lo viejo no', () => {
  assert.ok(vigente({t: 1000}, 1000 + GUARDA.ataque, 'ataque')); assert.ok(!vigente({t: 1000}, 1001 + GUARDA.ataque, 'ataque')); assert.ok(!vigente(null, 0, 'rodar'));
});
test('combate: el aguante se quiebra, descansa y se olvida', () => {
  const e = {}; assert.equal(sumaAguante(e, 1.5, 0, 5), false); assert.equal(sumaAguante(e, 1.5, 300, 5), true);
  assert.equal(sumaAguante(e, 99, 400, 5), false); assert.equal(sumaAguante(e, 99, 300 + AGUANTE.descanso, 5), true);
  const f = {}; sumaAguante(f, 2, 0, 5); assert.equal(sumaAguante(f, 2, AGUANTE.olvida + 1, 5), false);
  const elite = {}; assert.equal(sumaAguante(elite, pesoGolpe('martillo', null, {gracia: true}), 0, 22), false); // a un élite no lo quiebra un solo golpe
  assert.ok(pesoGolpe('martillo') > pesoGolpe('espada') && pesoGolpe('espada', null, {gracia: true}) > pesoGolpe('espada'));
});
test('combate: esquive perfecto solo al empezar el dash y no dos veces seguidas', () => {
  assert.ok(esquivePerfecto(1100, 1000, -1e9)); assert.ok(!esquivePerfecto(1000 + ESQUIVE.ventana + 1, 1000, -1e9)); assert.ok(!esquivePerfecto(1100, 1000, 900));
  assert.ok(haySalida(1200, 1000)); assert.ok(!haySalida(1050, 1000)); assert.ok(!haySalida(1500, 1000));
});
test('combate: la pausa crece con el peso, tiene tope y casi desaparece en los golpes repetidos', () => {
  assert.ok(pausaGolpe(4, false, 999) > pausaGolpe(1, false, 999)); assert.ok(pausaGolpe(50, true, 999) <= 80); assert.ok(pausaGolpe(1, false, 100) < 8);
});
