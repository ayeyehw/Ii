import test from 'node:test';
import assert from 'node:assert/strict';
import {FAM} from '../lib/plaza-armas.mjs';
import {geoGolpe, tocaGolpe, centroGolpe, DANO_MAZ, danoMaz, danoEspecial, vigente, GUARDA, pesoGolpe, sumaAguante, AGUANTE, esquivePerfecto, ESQUIVE, haySalida, pausaGolpe, movDe, PARRY, nuevoParry, pasoParry, golpeParry, imparable, tocaLaser, anguloLaser, CULATA, pegado, danoCulata, RELEVO, cierraCombo, hayRelevo} from '../lib/calabozo-combate.mjs';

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
test('parry: apretar sin parar no devuelve; pegar a tiempo sí, y varias seguidas', () => {
  const spam = nuevoParry(); let abiertos = 0; for (let t = 0; t < 20000; t++) { if (t % 380 === 0) golpeParry(spam, t); if (pasoParry(spam, t)) abiertos++; }
  assert.ok(abiertos <= PARRY.ventana + 1, `la ventana estuvo abierta ${abiertos} ms de 20000`); // solo el primer golpe
  const p = nuevoParry(); assert.ok(golpeParry(p, 1000)); assert.ok(pasoParry(p, 1000 + PARRY.ventana)); p.dio = true; assert.ok(!pasoParry(p, 1001 + PARRY.ventana));
  assert.ok(golpeParry(p, 1001 + PARRY.ventana + PARRY.cadena)); // devolvió: queda listo casi al tiro
  pasoParry(p, 2000); assert.ok(!golpeParry(p, 2100)); assert.ok(!golpeParry(p, 2100 + PARRY.espera - 1)); assert.ok(golpeParry(p, 2100 + PARRY.espera * 2)); // falló: hay que esperar sin pegar
});
test('parry: lo grande y los láseres no se devuelven', () => {
  for (const b of [{spr: 'corona', r: 10}, {spr: 'canon', r: 4}, {tipo: 'laser'}, {imparable: 1, r: 3}, {orbe: 'rojo', r: 8}]) assert.ok(imparable(b));
  for (const b of [{orbe: 'rojo', r: 4}, {spr: 'hueso', r: 5}, {flecha: true, r: 3}]) assert.ok(!imparable(b)); assert.ok(!imparable(null));
});
test('láser: avisa sin pegar, después pega en su franja y se mueve más lento que tú', () => {
  const l = {x: 0, y: 0, a: 0, largo: 200, ancho: 10, t0: 1000, dur: 500, vive: 600, gira: 0.42};
  assert.ok(!tocaLaser(l, 1400, 100, 0)); assert.ok(tocaLaser(l, 1501, 100, 3)); assert.ok(!tocaLaser(l, 1501, 100, 14)); assert.ok(!tocaLaser(l, 1501, 220, 0)); assert.ok(!tocaLaser(l, 2101, 100, 0));
  assert.ok(Math.abs(anguloLaser(l, 1500 + 600) - 0.42 * 0.6) < 1e-9); assert.ok(0.42 * 120 < 72); // a 120 px corre menos que tu paso
});
test('culatazo: con un arma de lejos solo sale con alguien pegado y adelante, y pega menos que disparar', () => {
  const e = {x: 18, y: 0, r: 6}; assert.equal(pegado(0, 0, 0, [e]), e); assert.equal(pegado(0, 0, Math.PI, [e]), null); assert.equal(pegado(0, 0, null, [{x: 40, y: 0, r: 6}]), null);
  for (const f of ['pistola', 'baston', 'tirador', 'fusil']) { const d = FAM[f].dano * danoMaz(f), porS = danoCulata(d, FAM[f].espera) / (CULATA.espera / 1000), tiro = d / (FAM[f].espera / 1000); assert.ok(porS < tiro * 1.05, `${f}: ${porS.toFixed(1)} contra ${tiro.toFixed(1)}`); }
});
test('relevo: solo justo después de cerrar un combo', () => {
  assert.ok(cierraCombo({gracia: true})); assert.ok(cierraCombo({lejos: true, seguidos: 3})); assert.ok(cierraCombo({lleno: true})); assert.ok(!cierraCombo({lejos: true, seguidos: 2})); assert.ok(!cierraCombo({seguidos: 3}));
  assert.ok(hayRelevo(1000, 1000 - RELEVO.desde)); assert.ok(!hayRelevo(1000, 999 - RELEVO.desde)); assert.ok(!hayRelevo(1000, -1e9)); assert.ok(RELEVO.fuerza > 1.4 && RELEVO.fuerza < 2);
});
