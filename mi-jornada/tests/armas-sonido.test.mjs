import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import {FAM} from '../lib/plaza-armas.mjs'; import {PESO} from '../public/jornada/calabozo-golpe.mjs';
import {TOMAS, CON_SEGUNDA, archivos, sonidoSale, sonidoPega, sonidoDuro, sonidoMuro, punta, crearSonidoArmas} from '../public/jornada/armas-sonido.mjs';
const J = new URL('../public/jornada/', import.meta.url), existe = (u) => fs.existsSync(new URL(u.replace(/\?.*$/, ''), J));

test('sonidos de armas: cada familia y cada estilo tiene lo suyo al salir y al dar', () => {
  for (const f of [...Object.keys(FAM), 'culata']) { if (f !== 'culata') assert.ok(TOMAS[sonidoSale(f)], f); assert.ok(TOMAS[sonidoPega(f)], f); assert.ok(TOMAS[sonidoDuro(f)], f); if (sonidoMuro(f)) assert.ok(TOMAS[sonidoMuro(f)], f); }
  for (const es of Object.keys(PESO)) for (const f of ['espada', 'lanza', 'martillo']) { assert.ok(TOMAS[sonidoSale(f, es)], es); assert.ok(TOMAS[sonidoPega(f, es)], es); }
  assert.notEqual(sonidoPega('martillo'), sonidoPega('espada')); assert.notEqual(sonidoSale('espada', 'pesada'), sonidoSale('espada', 'hoja'));
});
test('sonidos de armas: están todos los archivos, los elegidos y las segundas opciones', () => {
  for (const l of [archivos([]), archivos(CON_SEGUNDA)]) for (const u of Object.values(l).flat()) assert.ok(existe(u), u);
  assert.equal(archivos(['espada']).espada.length, 2); assert.match(archivos(['espada']).espada[0], /armas\/b\/espada1/);
});
// un sonido de mentira con su golpe a los `ms` milisegundos
const falso = (ms, sr = 1000) => { const x = new Float32Array(400); x[ms] = x[ms + 1] = 1; return {sampleRate: sr, getChannelData: () => x}; };
function banco(ms) {
  const salen = []; let t = 0; const g = () => ({gain: {value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}}, connect: (d) => d});
  const A = {sfxOn: true, files: {}, loadFile(k) { this.files[k] = falso(ms); }, ctx: {state: 'running', currentTime: 5, destination: {}, createGain: g, createBufferSource: () => { const s = {playbackRate: {value: 1}, connect: (d) => d, start(c, o) { salen.push({en: c, desde: o, rate: s.playbackRate.value, b: s.buffer}); }}; return s; }}};
  const S = crearSonidoArmas(A, {azar: () => 0.5, reloj: () => t}); S.cargar(); return {S, A, salen, pasa: (d) => { t += d; }};
}
test('sonidos de armas: la punta del silbido cae en el cuadro del impacto', () => {
  const cae = (q) => Math.round((q.en - 5 + (punta(q.b) - q.desde) / q.rate) * 1000);
  { const {S, salen} = banco(40); S.sale('martillo', null, {en: 160}); assert.equal(cae(salen[0]), 160); }
  { const {S, salen} = banco(100); S.sale('hacha', null, {en: 60}); assert.equal(cae(salen[0]), 60); assert.ok(salen[0].desde > 0); }
  { const {S, salen} = banco(100); S.sale('espada'); assert.ok(cae(salen[0]) <= 24); } // sin aviso, casi al tiro
});
test('sonidos de armas: un tajo que toca a cinco suena una vez, y no se repite la misma toma', () => {
  const {S, salen, pasa} = banco(5); for (let i = 0; i < 5; i++) S.pega('espada', 'espada'); assert.equal(salen.length, 1);
  pasa(400); S.pega('espada', 'espada'); assert.equal(salen.length, 2); assert.notEqual(salen[0].b, salen[1].b);
});
test('sonidos de armas: callado si los efectos están apagados', () => { const {S, A, salen} = banco(5); A.sfxOn = false; S.pega('espada'); S.sale('arco'); assert.equal(salen.length, 0); });
