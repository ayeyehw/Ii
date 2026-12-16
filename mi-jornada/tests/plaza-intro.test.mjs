import test from 'node:test';
import assert from 'node:assert/strict';

// Un DOM mínimo: lo justo para ver que la intro sale una sola vez y que se va al terminar el video.
function montaDom() {
  const ls = new Map(), oyentes = {}, hijos = [];
  globalThis.localStorage = {getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v))};
  globalThis.performance = globalThis.performance || {now: () => Date.now()};
  globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
  globalThis.window = {addEventListener: (k, f) => { oyentes[k] = f; }, removeEventListener: (k) => { delete oyentes[k]; }};
  const nodo = (tag) => {
    const ev = {};
    return {tag, style: {}, readyState: 0, paused: true, currentTime: 0, volume: 1, muted: false, hijos: [],
      setAttribute() {}, removeAttribute() {}, load() {}, pause() { this.paused = true; },
      play() { this.paused = false; return Promise.resolve(); },
      appendChild(c) { this.hijos.push(c); }, remove() { const i = hijos.indexOf(this); if (i >= 0) hijos.splice(i, 1); },
      addEventListener(k, f) { ev[k] = f; }, dispara(k) { ev[k]?.({stopPropagation() {}, preventDefault() {}}); }};
  };
  globalThis.document = {createElement: nodo, body: {appendChild: (c) => hijos.push(c)}};
  return {ls, hijos, oyentes};
}

test('la intro de las Tierras sale la primera vez y no vuelve', async () => {
  const d = montaDom();
  const I = await import('../public/jornada/plaza-intro.js');
  assert.equal(I.primeraVez(), true);
  assert.equal(d.ls.get(I._p.CLAVE), '1');
  assert.equal(d.hijos.length, 1);
  assert.equal(I.primeraVez(), false, 'mientras corre no se duplica');
  const capa = d.hijos[0], video = capa.hijos[0];
  assert.equal(video.src, I._p.SRC);
  assert.ok(d.oyentes.keydown, 'las teclas no llegan al juego mientras corre');
  video.dispara('canplay');
  assert.equal(video.paused, false);
  video.dispara('ended');
  await new Promise((ok) => setTimeout(ok, 700));
  assert.equal(d.hijos.length, 0, 'al terminar se va');
  assert.equal(d.oyentes.keydown, undefined);
  assert.equal(I.primeraVez(), false, 'ya la vio en este teléfono');
});
