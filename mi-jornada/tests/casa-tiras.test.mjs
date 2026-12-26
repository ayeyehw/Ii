// Las paredes y pisos de la casa no pueden sumar luces a la escena: three recompila todos los materiales y la casa se
// congela (pasaba con el papel neón). Sus tiras van por casa/tiras.js, que tiene que iluminar igual que una RectAreaLight.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as THREE from 'three';
import {DISENOS, PISOS} from '../public/jornada/casa/paredes.js';
import {tiraDe, difusa, sumarTiras, prenderTiras, tirasPrendidas, MAX_TIRAS} from '../public/jornada/casa/tiras.js';

// un lienzo de mentira: aquí importan las luces, no el dibujo
const datos = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(w * h * 4)});
const lienzo = () => { const c = {width: 1, height: 1}, g = new Proxy({canvas: c, getImageData: (x, y, w, h) => datos(w, h), createImageData: datos}, {get: (o, k) => (k in o ? o[k] : () => ({addColorStop() {}})), set: () => true}); c.getContext = () => g; return c; };
globalThis.document ??= {createElement: lienzo};

const S = 1.92, H = 1.5, V = (x, y, z) => new THREE.Vector3(x, y, z);
const MUROS = [{a: V(-S, 0, -S), b: V(S, 0, -S), n: V(0, 0, 1)}, {a: V(-S, 0, S), b: V(-S, 0, -S), n: V(1, 0, 0)}, {a: V(S, 0, -S), b: V(S, 0, S), n: V(-1, 0, 0)}];
const luces = (g) => { let n = 0; g.traverse((o) => { if (o.isLight) n++; }); return n; };

test('ningún papel ni piso agrega luces a la escena; las tiras del neón caben en los uniformes', () => {
  for (const NOCHE of [true, false]) {
    for (const [id, d] of Object.entries(DISENOS)) {
      const g = new THREE.Group(), tiras = [];
      d({NOCHE, S, H, FR: 0.55, K: 0.58, P: 0.64, u0: -S, muros: MUROS, escalaPapel: 1.4}).extras({scene: g, tiras});
      assert.equal(luces(g), 0, `pared ${id}`);
      assert.equal(tiras.length, id === 'neon' ? 6 : 0, `tiras de ${id}`); assert.ok(tiras.length <= MAX_TIRAS);
    }
    for (const [id, p] of Object.entries(PISOS)) { const g = new THREE.Group(); p({NOCHE, S, SZ: S, Q: new URLSearchParams(), ni: 6, nj: 6}).extras({scene: g}); assert.equal(luces(g), 0, `piso ${id}`); }
  }
});

// lo que recibe un punto de una luz rectangular, sumando sus pedacitos
function sumada(p, n, t) {
  const e = V(0, 0, 0), m = t.alto.clone().cross(t.ancho).normalize(), f = V(0, 0, 0), NA = 600, NB = 6, dA = 4 * t.ancho.length() * t.alto.length() / (NA * NB);
  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) {
    e.copy(t.centro).addScaledVector(t.ancho, (2 * i + 1) / NA - 1).addScaledVector(t.alto, (2 * j + 1) / NB - 1).sub(p);
    const r = e.length(), k = -e.dot(m) / r; if (k > 0) f.addScaledVector(e, k / (r * r * r) * dA / Math.PI);
  }
  const l = f.length(); return Math.max(0, (l * l + f.dot(n)) / (l + 1));
}
test('una tira ilumina igual que la luz rectangular que reemplaza', () => {
  const l = new THREE.RectAreaLight('#ff3fb4', 2.6, 3.84, 0.046); l.position.set(0, 0.52, -1.86); l.lookAt(0, -0.03, -0.86);
  const t = tiraDe(l); let vistos = 0;
  for (const p of [V(0, 0, 0), V(1.5, 0, -1), V(-1.8, 0.3, -1.2), V(0.4, 0, 1.8), V(1.9, 0.5, 0.5), V(0, 0.2, -1.5)]) for (const n of [V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0), V(0.5, 0.7, -0.5).normalize()]) {
    const a = difusa(p, n, t), b = sumada(p, n, t); if (b > 0) vistos++;
    assert.ok(Math.abs(a - b) < 0.0005 + b * 0.02, `${p.toArray()} ${n.toArray()}: ${a} y ${b}`);
  }
  assert.ok(vistos > 12); assert.equal(difusa(V(0, 0.5, -3), V(0, 0, 1), t), 0, 'detrás no alumbra');
});

test('las tiras entran en el sombreador de three y se prenden y apagan sin tocarlo', () => {
  const sh = {uniforms: {}, fragmentShader: THREE.ShaderLib.physical.fragmentShader}; sumarTiras(sh);
  assert.match(sh.fragmentShader, /float tiraDifusa_/); assert.match(sh.fragmentShader, /reflectedLight.directDiffuse \+= material.diffuseColor \* tDif_/);
  const l = new THREE.RectAreaLight('#3ee8ff', 1.6, 3.84, 0.03), t = tiraDe(l);
  prenderTiras([t, t]); assert.equal(tirasPrendidas(), 2); assert.equal(sh.uniforms.uTiras_.value, 2);
  prenderTiras([]); assert.equal(sh.uniforms.uTiras_.value, 0);
  assert.throws(() => prenderTiras(Array(MAX_TIRAS + 1).fill(t)));
});
