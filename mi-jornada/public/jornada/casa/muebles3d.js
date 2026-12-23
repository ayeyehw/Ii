// Los muebles de la casa en 3D, hechos en código (colecciones Gato, Musgo y Gallina) y los básicos modelados en Blender.
// Cada mueble se arma con formas simples a su medida real (metros; el personaje mide una casilla, 64 cm) y se pinta con
// texturas de pixel a la densidad del mundo: un pixel de la textura mide lo mismo que un pixel del personaje (D por metro).
// Las texturas se arman con DataTexture (sin document): así la regla de los muebles corre en las pruebas de Node.
// Ejes del modelo: x a lo largo, y arriba, +z al frente. Cada mueble entrega {grupo, alto, medidas, asientos, luz?,
// prender?, animar?}; se coloca con escala 1. Las mesas llevan superficie: su cubierta queda a la altura alto y en ella
// van las cosas chicas (lado: el marco de un hoyo). Los básicos (Blender) se cargan una vez con cargarModelos().
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MUEBLES, fpOf} from '../casa-core.mjs';

// ---------------------------------------------------------------- ruido (de la demo: texturas.js)
function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function ruidoValor(cx, cy, r) {
  const g = Float32Array.from({length: cx * cy}, r);
  const at = (i, j) => g[(((j % cy) + cy) % cy) * cx + (((i % cx) + cx) % cx)];
  return (u, v) => {
    const x = u * cx, y = v * cy, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
function fbm(cx, cy, oct, r) {
  const fs = []; for (let o = 0; o < oct; o++) fs.push(ruidoValor(cx << o, cy << o, r));
  return (u, v) => { let s = 0, a = 0.5, n = 0; for (const f of fs) { s += f(u, v) * a; n += a; a *= 0.5; } return s / n; };
}
const TX = {rng, fbm};
// Tubo de radio variable a lo largo de una curva: radio(t) con t en [0, 1] (de la demo: tela.js).
function tuboVariable(curva, radio, segs = 64, lados = 16) {
  const g = new THREE.TubeGeometry(curva, segs, 1, lados, false), p = g.attributes.position, c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    curva.getPointAt(i / segs, c); const r = radio(i / segs);
    for (let j = 0; j <= lados; j++) { const k = i * (lados + 1) + j; q.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, q.x, q.y, q.z); }
  }
  const tapas = [];
  for (const i of [0, segs]) { curva.getPointAt(i / segs, c); const r = radio(i / segs); tapas.push(new THREE.SphereGeometry(r, lados, 8).translate(c.x, c.y, c.z)); }
  g.computeVertexNormals();
  return mergeGeometries([g.toNonIndexed(), ...tapas.map((t) => { const u = t.toNonIndexed(); u.deleteAttribute('uv'); u.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(u.attributes.position.count * 2), 2)); return u; })]);
}

let D = 24 / 0.88;                                              // pixeles del mundo por metro (el demo lo fija)
export function densidad(d) { if (d) D = d; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hash = (...n) => { let h = 2166136261; for (const v of n) { h ^= v & 0xffff; h = Math.imul(h, 16777619); h ^= v >>> 16; h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- paleta
const K = {
  naranja: '#f39c4a', naranjaC: '#ffb86c', raya: '#d8742e', rayaO: '#b95c26', crema: '#fff0d8', cremaS: '#f1dcbc',
  rosa: '#f7a8a8', nariz: '#ec8b9b', ojo: '#5a3326', rosaCojin: '#f3a3b8', rosaCojinO: '#de8aa1',
  rojo: '#d6433f', rojoO: '#b8322f', blanco: '#fbf8f0', pico: '#f2b33d', cresta: '#e0464f',
  paja: '#dfa836', pajaC: '#f0b541', pajaO: '#c38f2d', yema: '#ffc84a', yemaC: '#ffd970',
};

// ---------------------------------------------------------------- pixeles
const RGB = new Map();
const rgb = (h) => { let c = RGB.get(h); if (!c) { const n = parseInt(h.slice(1), 16); c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; RGB.set(h, c); } return c; };
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return this; const k = (y * this.w + x) * 4, v = rgb(c); this.d[k] = v[0]; this.d[k + 1] = v[1]; this.d[k + 2] = v[2]; this.d[k + 3] = 255; return this; }
  lleno(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  todo(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.set(x, y, fn(x, y)); return this; }
  dibujo(filas, x0, y0, pal) { filas.forEach((f, y) => [...f].forEach((ch, x) => this.set(x0 + x, y0 + y, pal[ch]))); return this; }
}
// Silueta por función (x, y) -> bool, con relleno y un borde de 1 px por dentro.
function silueta(px, dentro, relleno, borde) {
  const m = (x, y) => x >= 0 && y >= 0 && x < px.w && y < px.h && dentro(x + 0.5, y + 0.5);
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    if (!m(x, y)) continue;
    const b = borde && (!m(x - 1, y) || !m(x + 1, y) || !m(x, y - 1) || !m(x, y + 1));
    px.set(x, y, b ? borde : typeof relleno === 'function' ? relleno(x, y) : relleno);
  }
  return px;
}

// ---------------------------------------------------------------- texturas (un pixel = 1/D metros)
function tex(px, {repite = true, srgb = true} = {}) {
  // filas de abajo hacia arriba, como un lienzo con flipY: el pixel (0, 0) del dibujo queda arriba a la izquierda
  const filas = new Uint8Array(px.d.length), fila = px.w * 4;
  for (let y = 0; y < px.h; y++) filas.set(px.d.subarray(y * fila, (y + 1) * fila), (px.h - 1 - y) * fila);
  const t = new THREE.DataTexture(filas, px.w, px.h); t.generateMipmaps = true; t.needsUpdate = true;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapNearestFilter;
  t.wrapS = t.wrapT = repite ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repite) t.repeat.set(D / px.w, D / px.h);                  // las UV van en metros
  return t;
}
// Relieve desde el brillo de cada pixel (lo oscuro queda hundido): normales por pixel, la luz los marca en escalones.
function relieve(px, k = 1.2, repite = true) {
  const {w, h, d} = px, H = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) H[i] = d[i * 4 + 3] ? (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255 : 0;
  const at = (x, y) => repite ? H[(((y % h) + h) % h) * w + (((x % w) + w) % w)] : H[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  const out = new Px(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = -(at(x + 1, y) - at(x - 1, y)) * k, ny = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(nx, ny, 1), i = (y * w + x) * 4;
    out.d[i] = (nx / l * 0.5 + 0.5) * 255; out.d[i + 1] = (ny / l * 0.5 + 0.5) * 255; out.d[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.d[i + 3] = 255;
  }
  return tex(out, {repite, srgb: false});
}
const mat = (o) => new THREE.MeshStandardMaterial({roughness: 0.85, ...o});
const matPx = (px, {k = 1.2, ...o} = {}) => mat({map: tex(px), ...(k ? {normalMap: relieve(px, k)} : {}), ...o});

// Pelaje atigrado: franjas que cruzan 'u' (a lo largo del cuerpo echado) o 'v' (anillos del cuerpo sentado).
function pelaje(dir = 'u', seed = 3) {
  const N = 30, r = TX.rng(seed), f1 = r() * 6.3, f2 = r() * 6.3, px = new Px(N, N);
  const FR = [[0, 2], [5, 1], [9, 2], [15, 1], [19, 2], [25, 1]];
  return px.todo((x, y) => {
    const a = dir === 'u' ? x : y, b = dir === 'u' ? y : x;
    const q = (((a + Math.round(Math.sin(b / N * 12.566 + f1) * 1.1 + Math.sin(b / N * 18.85 + f2) * 0.5)) % N) + N) % N;
    for (const [p, w] of FR) if (q >= p && q < p + w) return hash(p, b >> 2, seed) < 0.18 ? K.naranja : w > 1 && q === p ? K.rayaO : K.raya;
    return hash(x, y, seed) < 0.06 ? K.naranjaC : K.naranja;
  });
}
function pelajeLiso(seed = 4) { const px = new Px(16, 16); return px.todo((x, y) => hash(x, y, seed) < 0.08 ? K.naranjaC : hash(y, x, seed) < 0.05 ? '#e8893e' : K.naranja); }
function musgo(seed = 5) {
  const N = 32, r = TX.rng(seed), f = TX.fbm(4, 4, 3, r), g = TX.fbm(8, 8, 2, r), px = new Px(N, N);
  return px.todo((x, y) => {
    const n = f(x / N, y / N) + (g(x / N, y / N) - 0.5) * 0.45, h = hash(x, y, seed);
    if (h > 0.986) return ['#fff6e8', '#f7b3c8', '#ffe27a'][Math.floor(hash(y, x, 7) * 3)];
    return n > 0.64 ? '#93c95a' : n > 0.55 ? '#6fb04a' : n > 0.43 ? '#4e8f3c' : n > 0.35 ? '#3d7334' : '#2d5729';
  });
}
function madera(seed = 6, {base = '#d9a467', claro = '#e9bf86', oscuro = '#bd8450'} = {}) {
  const px = new Px(32, 16), r = TX.rng(seed), f = r() * 6.3;
  return px.todo((x, y) => { const w = (((y + Math.round(Math.sin(x / 32 * 12.566 + f) * 0.9)) % 5) + 5) % 5; return w === 0 ? oscuro : w === 2 && hash(x >> 2, y, seed) > 0.55 ? claro : base; });
}
function corteza(seed = 7) {
  const px = new Px(24, 24), r = TX.rng(seed), f = r() * 6.3;
  return px.todo((x, y) => {
    const q = (((x + Math.round(Math.sin(y / 24 * 12.566 + f + x) * 0.8)) % 4) + 4) % 4, h = hash(x, y, seed);
    if (h > 0.97) return '#5f9a3c';
    return q === 0 ? '#55321f' : q === 2 ? (h > 0.5 ? '#9a6440' : '#8a5636') : '#7b4a2c';
  });
}
function terracota(seed = 8) { const px = new Px(16, 16); return px.todo((x, y) => { const h = hash(x, y, seed); return h > 0.9 ? '#bf6040' : h < 0.08 ? '#e48e62' : '#d4744a'; }); }
function granero(dir = 'u', seed = 9) {
  const px = new Px(32, 16);
  return px.todo((x, y) => {
    const [a, b] = dir === 'u' ? [x, y] : [y, x], k = b % 4;
    if (k === 0) return '#8f2b2d';
    if (k === 1) return '#dc5c4d';
    if ((a + (b >> 2) * 11) % 16 === 3 && k === 2) return '#ecd9c2';      // clavos
    return hash(a >> 3, b >> 2, seed) > 0.8 ? '#bd3c37' : '#c9453e';
  });
}
function pajaTex(seed = 10) {
  const px = new Px(28, 14);
  return px.todo((x, y) => { const k = (x + Math.floor(hash(y, seed) * 8)) % 7; return k === 0 ? K.pajaO : k === 3 ? K.pajaC : K.paja; });
}
function cascara(seed = 11) { const px = new Px(24, 24); return px.todo((x, y) => { const h = hash(x, y, seed); return h > 0.985 ? '#d6c094' : h > 0.94 ? '#ead9b6' : '#fbf2dc'; }); }
function plumas(seed = 12) { const px = new Px(16, 16); return px.todo((x, y) => (y % 4 === 3 && (x + (y >> 2) * 2) % 4 !== 0 ? '#ece2d2' : hash(x, y, seed) > 0.95 ? '#ffffff' : K.blanco)); }
function hongo(brilla = false, seed = 13) {
  const N = 24, px = new Px(N, N), M = [[3, 4, 2.4], [14, 2, 1.6], [20, 10, 2.2], [9, 13, 1.7], [4, 19, 1.5], [16, 18, 2.4], [23, 22, 1.2]];
  return px.todo((x, y) => {
    for (const [cx, cy, rr] of M) for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
      const d = Math.hypot(x + 0.5 - cx - dx, y + 0.5 - cy - dy); if (d < rr) return brilla ? '#fff0cc' : d > rr - 0.8 ? '#f1d9c2' : '#fff4e6';
    }
    return brilla ? '#5a1c18' : hash(x, y, seed) > 0.9 ? K.rojoO : K.rojo;
  });
}
function pastoTex(seed = 14) {
  const px = new Px(20, 20);
  return px.todo((x, y) => { const r = hash(x, y, seed); return r > 0.985 ? '#ffee83' : r > 0.972 ? '#f8bcff' : r < 0.16 ? '#84b841' : r < 0.28 ? '#3f943e' : '#63ab3f'; });
}
function tallo(seed = 15) { const px = new Px(12, 12); return px.todo((x, y) => (hash(x, seed) > 0.75 && hash(x, y >> 2, seed) > 0.4 ? '#eadcc0' : '#f6ebd4')); }
function pantalla(seed = 16) {
  // tela crema con una franja de patitas abajo
  const px = new Px(24, 12), PATA = ['.#.#.', '#...#', '.###.', '.###.'];
  px.todo((x, y) => (hash(x, y, seed) > 0.96 ? '#efe4d2' : '#f8f1e4'));
  for (let x = 0; x < 24; x++) { px.set(x, 11, '#e8893e'); px.set(x, 10, '#f6c08a'); }
  for (const x0 of [1, 13]) px.dibujo(PATA, x0, 5, {'#': '#f2b27a'});
  return px;
}

// ---------------------------------------------------------------- UV
// UV en metros por caja: cada triángulo se proyecta en el plano de su eje dominante. Así un patrón sigue parejo entre las
// piezas de un mismo mueble (las rayas del gato pasan del cuerpo a la cola).
function uvCaja(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), n = V(0, 0, 0), e = V(0, 0, 0);
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(b, a).cross(e.subVectors(c, a));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    [a, b, c].forEach((v, k) => {
      let u, w;
      if (ax >= ay && ax >= az) { u = n.x > 0 ? -v.z : v.z; w = v.y; }
      else if (ay >= az) { u = v.x; w = n.y > 0 ? -v.z : v.z; }
      else { u = n.z > 0 ? v.x : -v.x; w = v.y; }
      uv[(i + k) * 2] = u; uv[(i + k) * 2 + 1] = w;
    });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
// UV de calcomanía: proyecta el rectángulo [u0, v0, u1, v1] (metros) mirado desde +eje sobre la textura entera.
// Los triángulos que no miran hacia ese lado quedan fuera (la textura tiene borde transparente).
function uvPlano(geo, eje, [u0, v0, u1, v1], min = 0.2) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), n = V(0, 0, 0), e = V(0, 0, 0);
  const ax = {x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1), '-x': V(-1, 0, 0), '-z': V(0, 0, -1)}[eje];
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(b, a).cross(e.subVectors(c, a)); const mira = n.lengthSq() > 0 && n.normalize().dot(ax) > min;
    [a, b, c].forEach((v, k) => {
      let u = -1, w = -1;
      if (mira) {
        const [cu, cv] = eje === 'z' ? [v.x, v.y] : eje === '-z' ? [-v.x, v.y] : eje === 'y' ? [v.x, -v.z] : eje === 'x' ? [-v.z, v.y] : [v.z, v.y];
        u = (cu - u0) / (u1 - u0); w = (cv - v0) / (v1 - v0);
      }
      uv[(i + k) * 2] = u; uv[(i + k) * 2 + 1] = w;
    });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
// Rectángulo de una calcomanía de w x h pixeles (impares: el pixel del medio cae en el centro) centrada en (cu, cv).
const rectPx = (cu, cv, w, h) => [cu - w / 2 / D, cv - h / 2 / D, cu + w / 2 / D, cv + h / 2 / D];

// ---------------------------------------------------------------- formas (ya en coordenadas del modelo)
const caja = (w, h, d, r, [x, y0, z] = [0, 0, 0], seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)).translate(x, y0 + h / 2, z);
const esfera = ([rx, ry, rz], [x, y, z], ws = 28, hs = 18) => new THREE.SphereGeometry(1, ws, hs).scale(rx, ry, rz).translate(x, y, z);
const torno = (puntos, [x, y, z] = [0, 0, 0], seg = 40) => new THREE.LatheGeometry(puntos.map(([r, h]) => new THREE.Vector2(r, h)), seg).translate(x, y, z);
const cono = (r, h, seg = 10) => new THREE.ConeGeometry(r, h, seg).translate(0, h / 2, 0);
const cil = (r0, r1, h, [x, y0, z], seg = 24) => new THREE.CylinderGeometry(r1, r0, h, seg).translate(x, y0 + h / 2, z);
// gira una geometría (en radianes, orden xyz) alrededor de un punto
function girar(geo, [rx = 0, ry = 0, rz = 0], [px = 0, py = 0, pz = 0] = []) {
  geo.translate(-px, -py, -pz); const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)); geo.applyMatrix4(m); geo.translate(px, py, pz); return geo;
}
const cola = (puntos, r0, r1) => tuboVariable(new THREE.CatmullRomCurve3(puntos.map((p) => V(...p))), (t) => r0 + (r1 - r0) * t, 40, 12);
// oreja de gato: cono un poco aplastado, inclinado hacia afuera, con el interior rosado adelante
function oreja(M, mat, [x, y, z], lado, {alto = 0.13, r = 0.07, abre = 0.38, atras = -0.12, parte} = {}) {
  const g = cono(r, alto, 10).scale(1, 1, 0.62); girar(g, [atras, 0, -lado * abre]); g.translate(x, y, z);
  M.pon(g, mat, {parte});
  const gi = cono(r * 0.55, alto * 0.62, 8).scale(1, 1, 0.4); girar(gi, [atras, 0, -lado * abre]); gi.translate(x, y + 0.012, z + r * 0.34);
  M.pon(gi, ROSA_OREJA(), {parte, uv: 'caja'});
}
let _rosaOreja = null;
const ROSA_OREJA = () => _rosaOreja || (_rosaOreja = mat({color: '#f3a0a6', roughness: 0.9}));

// ---------------------------------------------------------------- armado de un modelo
// Junta en una malla por material lo que no se mueve (pocas llamadas de dibujo); las partes con nombre quedan aparte,
// en un grupo con su pivote, para animarlas.
class Modelo {
  constructor() { this.grupo = new THREE.Group(); this.lotes = new Map(); this.partes = {}; }
  parte(nombre, pivote) { const g = new THREE.Group(); g.position.copy(pivote); this.grupo.add(g); this.partes[nombre] = g; return g; }
  pon(geo, material, {uv = 'caja', sombra = true, parte = null} = {}) {
    let g = uv === 'caja' ? uvCaja(geo) : geo;
    if (!g.attributes.normal) g.computeVertexNormals();
    if (parte) {
      const pg = this.partes[parte]; g = g.clone(); g.translate(-pg.position.x, -pg.position.y, -pg.position.z);
      const m = new THREE.Mesh(g, material); m.castShadow = sombra; m.receiveShadow = true; pg.add(m); return m;
    }
    const k = material.uuid + (sombra ? 's' : 'n');
    if (!this.lotes.has(k)) this.lotes.set(k, {material, sombra, geos: []});
    this.lotes.get(k).geos.push(g); return null;
  }
  // calcomanía: la misma geometría con UV planas y una textura con transparencia, encima de la base
  calco(geo, px, eje, rect, {parte = null} = {}) {
    const m = mat({map: tex(px, {repite: false}), alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, roughness: 0.8});
    return this.pon(eje ? uvPlano(geo.clone(), eje, rect) : geo, m, {uv: 'no', sombra: false, parte});
  }
  fin() {
    const limpia = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; };
    for (const {material, sombra, geos} of this.lotes.values()) {
      const m = new THREE.Mesh(mergeGeometries(geos.map(limpia)), material); m.castShadow = sombra; m.receiveShadow = true; this.grupo.add(m);
    }
    this.lotes.clear(); return this.grupo;
  }
}

// ---------------------------------------------------------------- caras (calcomanías de pixel)
// Gato contento con los ojos cerrados: (cx, cy) es el pixel del medio de la cara; sep, la distancia de cada ojo al medio.
function caraGato(px, cx, cy, {sep = 2, frente = true, mejillas = true} = {}) {
  for (const s of [-1, 1]) { const ex = cx + s * sep; px.set(ex - 1, cy, K.ojo).set(ex + 1, cy, K.ojo).set(ex, cy + 1, K.ojo); }
  px.set(cx - 1, cy + 2, K.crema).set(cx + 1, cy + 2, K.crema).set(cx - 1, cy + 4, K.crema).set(cx, cy + 4, K.crema).set(cx + 1, cy + 4, K.crema);
  px.set(cx, cy + 2, K.nariz).set(cx - 1, cy + 3, K.ojo).set(cx, cy + 3, K.crema).set(cx + 1, cy + 3, K.ojo);
  if (mejillas) for (const s of [-1, 1]) { px.set(cx + s * (sep + 2), cy + 2, K.rosa); px.set(cx + s * (sep + 1), cy + 2, K.rosa); }
  if (frente) for (const dx of [-2, 0, 2]) { px.set(cx + dx, cy - 3, K.rayaO); px.set(cx + dx, cy - 2 - (dx ? 0 : 1), K.rayaO); }
  return px;
}
// corazoncito de pixel (para el ronroneo) y gota de agua (para regar)
function sprite(filas, pal, {ancho}) {
  const px = new Px(filas[0].length, filas.length).dibujo(filas, 0, 0, pal), t = tex(px, {repite: false});
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthWrite: false, opacity: 0}));
  s.scale.set(ancho / D, filas.length / D * (ancho / filas[0].length), 1); s.userData.sinAO = true; s.visible = false; return s;
}
const CORAZON = ['.H.H.', 'HhHHH', 'HHHHH', '.HHH.', '..H..'];
const GOTA = ['.b.', 'bbb', 'bBb', '.b.'];

// ================================================================= COLECCIÓN GATO
// ---- Sofá gato (1 x 3): un gato echado. La cabeza es el brazo izquierdo, el anca y la cola el derecho, el lomo el respaldo.
export function sofaGato() {
  const M = new Modelo(), fur = matPx(pelaje('u', 3), {k: 1.1, roughness: 0.92}), liso = matPx(pelajeLiso(4), {k: 0.6, roughness: 0.92});
  const crema = mat({color: K.crema, roughness: 0.95}), F = 0.54;
  M.pon(caja(1.84, 0.22, F, 0.07, [0, 0, 0]), liso);                                 // panza (base)
  M.pon(caja(0.34, 0.40, F, 0.13, [0.75, 0, 0]), fur);                               // anca: brazo derecho
  M.pon(caja(0.13, 0.06, 0.12, 0.03, [0.70, 0, 0.215]), crema);                      // pata de atrás
  for (const [x, w] of [[-0.25, 0.54], [0.31, 0.54]]) M.pon(caja(w, 0.08, 0.40, 0.035, [x, 0.20, 0.06]), crema);   // cojines: asiento a 28 cm
  for (const x of [-0.62, -0.47]) M.pon(caja(0.11, 0.075, 0.13, 0.035, [x, 0, 0.215]), crema);                     // patitas de adelante
  // lomo (respalda): respira
  M.parte('lomo', V(0.04, 0.18, -0.16));
  M.pon(caja(1.36, 0.40, 0.22, 0.10, [0.04, 0.18, -0.16]), fur, {parte: 'lomo'});
  // cabeza: brazo izquierdo, con orejas y cara
  M.parte('cabeza', V(-0.66, 0.26, 0));
  const gc = esfera([0.22, 0.20, 0.21], [-0.70, 0.43, 0.02]);
  M.pon(gc, liso, {parte: 'cabeza'});
  M.calco(gc, caraGato(new Px(13, 11), 6, 5, {sep: 3}), 'z', rectPx(-0.70, 0.43, 13, 11), {parte: 'cabeza'});
  for (const s of [-1, 1]) oreja(M, liso, [-0.70 + s * 0.115, 0.575, 0.0], s, {parte: 'cabeza'});
  // cola: sube por detrás del anca y se curva hacia adelante
  M.parte('cola', V(0.80, 0.30, -0.20));
  M.pon(cola([[0.80, 0.30, -0.20], [0.89, 0.45, -0.16], [0.895, 0.59, -0.05], [0.83, 0.66, 0.07], [0.73, 0.63, 0.13]], 0.048, 0.03), fur, {parte: 'cola'});
  M.fin();
  // corazones al ronronear
  const corazones = [0, 1, 2].map(() => { const s = sprite(CORAZON, {H: '#f2788f', h: '#ffd0da'}, {ancho: 5}); M.grupo.add(s); return s; });
  let tc = 0;
  return {
    grupo: M.grupo, alto: 0.725, medidas: {asiento: 0.28, respaldo: 0.58},
    asientos: [V(-0.30, 0.28, 0.12), V(0.04, 0.28, 0.12), V(0.38, 0.28, 0.12)],
    animar(t, dt, {ronronea = false} = {}) {
      const P = M.partes, f = ronronea ? 1.6 : 0.45, a = ronronea ? 0.035 : 0.012;
      P.lomo.scale.y = 1 + a * (0.5 + 0.5 * Math.sin(t * f * 6.283));
      P.cabeza.rotation.z = (ronronea ? 0.05 : 0.015) * Math.sin(t * f * 3.14);
      P.cabeza.position.y = 0.26 + (ronronea ? 0.006 : 0.002) * Math.sin(t * f * 6.283);
      P.cola.rotation.x = (ronronea ? 0.16 : 0.06) * Math.sin(t * 1.1);
      // corazoncitos que suben desde la cabeza
      tc = ronronea ? tc + dt : 0;
      corazones.forEach((s, i) => {
        const fase = ronronea ? ((tc + i * 0.75) % 2.25) / 2.25 : 1;
        s.visible = ronronea && tc > i * 0.75;
        s.position.set(-0.70 + Math.sin((tc + i) * 2.2) * 0.05 + (i - 1) * 0.06, 0.78 + fase * 0.45, 0.05);
        s.material.opacity = Math.min(1, fase * 5) * (1 - fase);
      });
    },
  };
}

// ---- Puf gato (1 x 1): redondo, con orejas y carita adelante. "Tiene orejas. No preguntes."
export function pufGato() {
  const M = new Modelo(), fur = matPx(pelaje('u', 21), {k: 1.1, roughness: 0.92}), liso = matPx(pelajeLiso(22), {k: 0.6, roughness: 0.92});
  const crema = mat({color: K.crema, roughness: 0.95});
  const cuerpo = torno([[0, 0], [0.22, 0], [0.25, 0.03], [0.262, 0.10], [0.258, 0.18], [0.24, 0.235], [0.205, 0.265], [0.11, 0.279], [0, 0.281]], [0, 0, 0], 44);
  M.pon(cuerpo, fur);
  M.calco(cuerpo, caraGato(new Px(13, 9), 6, 3, {sep: 2, frente: false}), 'z', rectPx(0, 0.165, 13, 9));
  for (const s of [-1, 1]) oreja(M, liso, [s * 0.125, 0.245, -0.12], s, {alto: 0.12, r: 0.065, abre: 0.32, atras: -0.25});
  for (const s of [-1, 1]) M.pon(esfera([0.05, 0.03, 0.045], [s * 0.075, 0.022, 0.225]), crema);
  M.pon(cola([[0.17, 0.035, -0.17], [0.265, 0.035, -0.04], [0.26, 0.04, 0.10], [0.19, 0.06, 0.19]], 0.03, 0.022), fur);
  M.fin();
  return {grupo: M.grupo, alto: 0.37, medidas: {asiento: 0.28}, asientos: [V(0, 0.28, 0.06)]};
}

// ---- Lámpara gato (1 x 1): gato sentado con la pantalla puesta como sombrero. "Se prende si le tocas la cola."
export function lamparaGato() {
  const M = new Modelo(), fur = matPx(pelaje('v', 31), {k: 1.1, roughness: 0.92}), liso = matPx(pelajeLiso(32), {k: 0.6, roughness: 0.92});
  const crema = mat({color: K.crema, roughness: 0.95});
  M.pon(torno([[0, 0], [0.19, 0], [0.222, 0.04], [0.228, 0.14], [0.21, 0.26], [0.17, 0.38], [0.12, 0.47], [0.08, 0.52], [0, 0.53]], [0, 0, 0], 40), fur);
  M.pon(esfera([0.09, 0.12, 0.05], [0, 0.30, 0.168]), crema);                               // pechera
  for (const s of [-1, 1]) M.pon(esfera([0.05, 0.035, 0.06], [s * 0.07, 0.03, 0.19]), crema);
  const gc = esfera([0.165, 0.155, 0.16], [0, 0.635, 0.02]);
  M.pon(gc, liso);
  M.calco(gc, caraGato(new Px(11, 9), 5, 3, {sep: 2, frente: false}), 'z', rectPx(0, 0.585, 11, 9));
  for (const s of [-1, 1]) oreja(M, liso, [s * 0.15, 0.70, 0.0], s, {alto: 0.11, r: 0.06, abre: 1.05, atras: 0});
  // pantalla: tela por fuera y por dentro, ribete naranjo y una perilla arriba
  const Y0 = 0.765, telaPx = pantalla(), tt = tex(telaPx); tt.offset.y = -(Y0 + 0.002) * D / telaPx.h;
  const tela = mat({map: tt, side: THREE.DoubleSide, roughness: 0.95, emissive: '#ffcf7a', emissiveIntensity: 0, emissiveMap: tt});
  const tapa = mat({color: '#f8f1e4', roughness: 0.95, emissive: '#ffcf7a', emissiveIntensity: 0});
  M.pon(torno([[0.262, 0], [0.165, 0.255]], [0, Y0, 0], 40), tela);
  M.pon(new THREE.CircleGeometry(0.166, 36).rotateX(-Math.PI / 2).translate(0, Y0 + 0.255, 0), tapa);
  const naranja = mat({color: '#e8893e', roughness: 0.6});
  M.pon(new THREE.TorusGeometry(0.262, 0.011, 8, 40).rotateX(Math.PI / 2).translate(0, Y0 + 0.002, 0), naranja);
  M.pon(esfera([0.026, 0.026, 0.026], [0, Y0 + 0.285, 0]), naranja);
  M.parte('cola', V(0, 0.05, -0.20));
  M.pon(cola([[0, 0.05, -0.20], [0.17, 0.04, -0.15], [0.235, 0.04, 0.0], [0.205, 0.05, 0.15], [0.13, 0.10, 0.22]], 0.036, 0.026), fur, {parte: 'cola'});
  M.fin();
  const luz = new THREE.PointLight('#ffc98a', 0, 3.6, 2); luz.position.set(0, 0.87, 0.04); M.grupo.add(luz);
  return lampara(M, {alto: 1.076, luz, mats: [[tela, 1.35], [tapa, 1.1]], fuerza: 1.5, cola: M.partes.cola});
}
// ---- Mesita huella (1 x 1): mesa redonda de madera con una huella rosada enorme. "¿De quién será?"
export function mesitaHuella() {
  const M = new Modelo(), clara = matPx(madera(6), {k: 0.7, roughness: 0.6}), oscura = matPx(madera(7, {base: '#b67a48', claro: '#c88c57', oscuro: '#9a6238'}), {k: 0.7, roughness: 0.6});
  M.pon(cil(0.25, 0.25, 0.045, [0, 0.30, 0], 44), clara);
  M.pon(cil(0.205, 0.205, 0.04, [0, 0.262, 0], 32), oscura);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.pon(cil(0.024, 0.03, 0.27, [x * 0.135, 0, z * 0.135], 10), oscura);
  // la huella: almohadilla y cuatro dedos, con borde
  const px = new Px(15, 15), forma = [[7.5, 9.6, 3.3, 2.6], [3.6, 6.0, 1.45, 1.6], [5.9, 3.9, 1.45, 1.6], [9.1, 3.9, 1.45, 1.6], [11.4, 6.0, 1.45, 1.6]];
  silueta(px, (x, y) => forma.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1), '#f39db1', '#d9778e');
  px.set(6, 8, '#ffc8d4').set(5, 9, '#ffc8d4');
  M.calco(new THREE.CircleGeometry(0.235, 44).rotateX(-Math.PI / 2).translate(0, 0.3452, 0), px, 'y', rectPx(0, 0, 15, 15));
  M.fin();
  return {grupo: M.grupo, alto: 0.345, medidas: {}};
}
// ---- Alfombra gato (2 x 2): un gato echado visto desde arriba. "Suave como una panza al sol."
export function alfombraGato() {
  const px = new Px(35, 33);
  const cuerpo = (x, y) => ((x - 19) / 12.5) ** 2 + ((y - 20.5) / 8.6) ** 2 <= 1;
  const cabeza = (x, y) => Math.hypot(x - 8.6, y - 13) <= 6.4;
  const tri = (x, y, a, b, c) => { const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]); const d1 = s([x, y], a, b), d2 = s([x, y], b, c), d3 = s([x, y], c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const orejas = (x, y) => tri(x, y, [2.6, 10.4], [3.9, 3.6], [8.2, 7.6]) || tri(x, y, [9.4, 7.4], [13.6, 3.8], [14.8, 10.6]);
  const colaPts = [[30.5, 23], [32.6, 19.5], [32.8, 15], [31.2, 11.2], [28.6, 9.6]];
  const enCola = (x, y) => { for (let i = 0; i < colaPts.length - 1; i++) { const [ax, ay] = colaPts[i], [bx, by] = colaPts[i + 1], t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); if (Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= 1.75 - i * 0.15) return true; } return false; };
  const patas = (x, y) => [[12.5, 28.3], [17, 29], [27.5, 27.6]].some(([cx, cy]) => ((x - cx) / 2.3) ** 2 + ((y - cy) / 1.6) ** 2 <= 1);
  const gato = (x, y) => cuerpo(x, y) || cabeza(x, y) || orejas(x, y) || enCola(x, y) || patas(x, y);
  silueta(px, gato, (x, y) => {
    if (patas(x - 0.5, y - 0.5) && !cuerpo(x + 0.5, y - 0.5)) return K.crema;
    if (cuerpo(x + 0.5, y + 0.5) && !cabeza(x + 0.5, y + 0.5)) { const q = (x + Math.round(Math.sin(y * 0.55) * 1.2)) % 4; if (x > 11 && q === 0) return K.raya; if (y > 24 && x > 13 && x < 27) return '#ffcf96'; }
    if (enCola(x + 0.5, y + 0.5) && !cuerpo(x + 0.5, y + 0.5) && (x + y) % 3 === 0) return K.raya;
    if (orejas(x + 0.5, y + 0.5) && !cabeza(x + 0.5, y + 0.5)) return (x > 4 && x < 7 && y > 6) || (x > 10 && x < 13 && y > 6) ? K.rosa : K.naranja;
    return hash(x, y, 41) < 0.05 ? K.naranjaC : K.naranja;
  }, K.rayaO);
  caraGato(px, 8, 13, {sep: 2});
  // sombra de 1 px bajo el borde de adelante: el grosor de la alfombra
  for (let y = px.h - 1; y > 0; y--) for (let x = 0; x < px.w; x++) if (!px.lleno(x, y) && px.lleno(x, y - 1)) px.set(x, y, '#9c4a22');
  return alfombra(px);
}

// ================================================================= COLECCIÓN MUSGO
// ---- Sofá de musgo (1 x 3): todo de musgo con cojines rosados y una gallina de peluche en el brazo.
export function sofaMusgo() {
  const M = new Modelo(), moss = matPx(musgo(5), {k: 1.6, roughness: 1}), rosa = matPx(new Px(8, 8).todo((x, y) => (x === 7 || y === 7 ? K.rosaCojinO : hash(x, y, 3) > 0.9 ? '#f7b6c7' : K.rosaCojin)), {k: 0.5, roughness: 0.95});
  const F = 0.54;
  M.pon(caja(1.84, 0.20, F, 0.07, [0, 0, 0]), moss);
  M.pon(caja(1.84, 0.42, 0.18, 0.08, [0, 0.16, -0.18]), moss);
  for (const s of [-1, 1]) M.pon(caja(0.17, 0.40, F, 0.075, [s * 0.835, 0, 0]), moss);
  for (const x of [-0.49, 0, 0.49]) M.pon(caja(0.47, 0.09, 0.38, 0.04, [x, 0.19, 0.07]), rosa);          // asiento a 28 cm
  for (const x of [-0.43, 0.41]) M.pon(girar(caja(0.36, 0.27, 0.09, 0.045, [0, 0, 0]), [-0.28, 0, (x > 0 ? 1 : -1) * 0.05]).translate(x, 0.275, -0.035), rosa);
  // hongos chicos en el brazo izquierdo
  const tallo_ = mat({color: '#f6ebd4', roughness: 0.8}), sombrero = matPx(hongo(false, 51), {k: 0.4, roughness: 0.6});
  for (const [x, z, s] of [[-0.86, 0.12, 1], [-0.80, 0.19, 0.75]]) {
    M.pon(cil(0.014 * s, 0.012 * s, 0.05 * s, [x, 0.39, z], 8), tallo_);
    M.pon(esfera([0.034 * s, 0.024 * s, 0.034 * s], [x, 0.39 + 0.05 * s, z], 14, 8), sombrero);
  }
  // la gallina de peluche que nadie reclama, sentada en el brazo derecho
  const blanco = mat({color: K.blanco, roughness: 0.95}), rojo = mat({color: K.cresta, roughness: 0.8}), pico = mat({color: K.pico, roughness: 0.7});
  const x0 = 0.835;
  M.pon(esfera([0.075, 0.07, 0.095], [x0, 0.465, 0.0]), blanco);
  M.pon(girar(cono(0.045, 0.09, 8), [-0.7, 0, 0]).translate(x0, 0.47, -0.075), blanco);
  const cg = esfera([0.052, 0.052, 0.052], [x0, 0.555, 0.07]); M.pon(cg, blanco);
  M.calco(cg, new Px(5, 5).set(1, 2, K.ojo).set(3, 2, K.ojo), 'z', rectPx(x0, 0.56, 5, 5));
  for (const dx of [-0.018, 0.016]) M.pon(esfera([0.016, 0.02, 0.022], [x0 + dx * 0.3, 0.612, 0.065 + dx]), rojo);
  M.pon(girar(cono(0.016, 0.035, 6), [Math.PI / 2, 0, 0]).translate(x0, 0.548, 0.117), pico);
  M.fin();
  return {grupo: M.grupo, alto: 0.62, medidas: {asiento: 0.28, respaldo: 0.58}, asientos: [V(-0.49, 0.28, 0.13), V(0, 0.28, 0.13), V(0.49, 0.28, 0.13)]};
}
// ---- Lámpara hongo (1 x 1): hongo rojo de pintas sobre un montoncito de pasto. "Brilla como los hongos del bosque."
export function lamparaHongo() {
  const M = new Modelo(), pasto = matPx(pastoTex(14), {k: 1.2, roughness: 1});
  const talloM = matPx(tallo(15), {k: 0.5, roughness: 0.8, emissive: '#ffd9b0', emissiveIntensity: 0});
  const capPx = hongo(false, 13), cap = mat({map: tex(capPx), normalMap: relieve(capPx, 0.8), roughness: 0.55, emissive: '#ffffff', emissiveMap: tex(hongo(true, 13)), emissiveIntensity: 0});
  M.pon(torno([[0, 0], [0.245, 0], [0.255, 0.02], [0.225, 0.052], [0.15, 0.072], [0, 0.08]], [0, 0, 0], 40), pasto);
  M.pon(torno([[0.075, 0], [0.086, 0.07], [0.088, 0.19], [0.08, 0.31], [0.068, 0.40], [0.062, 0.44]], [0, 0.04, 0], 28), talloM);
  M.pon(torno([[0.272, 0], [0.274, 0.024], [0.262, 0.07], [0.222, 0.13], [0.152, 0.178], [0.07, 0.204], [0, 0.21]], [0, 0.46, 0], 44), cap);
  M.pon(torno([[0.07, 0.035], [0.27, 0.001]], [0, 0.46, 0], 44), mat({color: '#efdcbc', roughness: 0.9, side: THREE.DoubleSide}));    // laminillas
  // hongo chiquito al pie
  M.pon(cil(0.022, 0.018, 0.07, [0.15, 0.05, 0.11], 10), talloM);
  M.pon(torno([[0.055, 0], [0.05, 0.02], [0.03, 0.04], [0, 0.046]], [0.15, 0.115, 0.11], 20), cap);
  M.fin();
  const luz = new THREE.PointLight('#ffbe94', 0, 3.2, 2); luz.position.set(0, 0.40, 0.14); M.grupo.add(luz);
  return lampara(M, {alto: 0.67, luz, mats: [[cap, 1.1], [talloM, 0.35]], fuerza: 1.3});
}
// ---- Mesa de tronco (1 x 1): tocón con corteza, anillos arriba y un poco de musgo. "Cuenta sus años en anillos."
export function mesaTronco() {
  const M = new Modelo(), bark = matPx(corteza(7), {k: 1.4, roughness: 0.95});
  M.pon(torno([[0.262, 0], [0.248, 0.03], [0.234, 0.08], [0.228, 0.20], [0.225, 0.31], [0.22, 0.325]], [0, 0, 0], 32), bark);
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + 0.4; M.pon(girar(esfera([0.05, 0.04, 0.085], [0, 0, 0], 12, 8), [0, -a, 0]).translate(Math.sin(a) * 0.235, 0.012, Math.cos(a) * 0.235), bark); }
  // anillos del corte y musgo en un borde
  const px = new Px(13, 13).todo(() => '#6a3f25');
  silueta(px, (x, y) => Math.hypot(x - 6.5, y - 6.5) <= 6.1, (x, y) => {
    const d = Math.hypot(x + 0.5 - 6.5, y + 0.5 - 6.5) + Math.sin(Math.atan2(y - 6, x - 6) * 3) * 0.2;
    if (((x - 2.6) / 2.6) ** 2 + ((y - 3.4) / 2.0) ** 2 <= 1) return hash(x, y, 2) > 0.5 ? '#6fb04a' : '#4e8f3c';   // musgo
    if (d < 1.0) return '#8a5a35';
    return Math.floor(d / 1.3) % 2 ? '#e8c48f' : '#d2a066';
  }, '#7b4a2c');
  M.pon(uvPlano(new THREE.CircleGeometry(0.222, 36).rotateX(-Math.PI / 2).translate(0, 0.325, 0), 'y', rectPx(0, 0, 13, 13)), mat({map: tex(px, {repite: false}), roughness: 0.75}), {uv: 'no'});
  // un hongo de repisa en el costado
  const repisa = mat({color: '#e9a24a', roughness: 0.7});
  M.pon(esfera([0.055, 0.016, 0.04], [0.17, 0.20, 0.16]), repisa);
  M.pon(esfera([0.04, 0.013, 0.03], [0.19, 0.15, 0.12]), repisa);
  M.fin();
  return {grupo: M.grupo, alto: 0.325, medidas: {}};
}
// ---- Helecho en maceta (1 x 1). "Riégalo los martes."
export function helecho() {
  const M = new Modelo(), barro = matPx(terracota(8), {k: 0.7, roughness: 0.9}), borde = mat({color: '#e0855a', roughness: 0.85});
  M.pon(torno([[0, 0], [0.12, 0], [0.13, 0.02], [0.158, 0.19], [0.165, 0.2]], [0, 0, 0], 32), barro);
  M.pon(torno([[0.165, 0.2], [0.186, 0.205], [0.186, 0.245], [0.168, 0.25], [0.152, 0.236]], [0, 0, 0], 32), borde);
  M.pon(new THREE.CircleGeometry(0.155, 28).rotateX(-Math.PI / 2).translate(0, 0.232, 0), mat({color: '#5a3a2a', roughness: 1}));
  // frondas: tiras curvas con una textura de hojitas recortada en pixeles
  const fr = new Px(5, 13).dibujo(['..G..', '..G..', '.gGg.', '.gGg.', 'lgGgl', '.gGg.', 'lgGgl', 'lgGgl', '.dGd.', 'lgGgl', 'ldGdl', '.dGd.', '..G..'], 0, 0, {G: '#3b7d4f', g: '#63ab3f', l: '#8cc455', d: '#3f943e'});
  const hojaM = mat({map: tex(fr, {repite: false}), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8});
  M.parte('hojas', V(0, 0.24, 0));
  const r = TX.rng(17), N = 10;
  for (let k = 0; k < N; k++) {
    const a = k / N * 6.283 + r() * 0.35, h = k % 2 ? 0.30 : 0.40, alcance = k % 2 ? 0.25 : 0.17, S = 10, pos = [], uv = [], idx = [];
    const w = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(5 / D / 2);
    for (let s = 0; s <= S; s++) {
      const t = s / S, R = 0.02 + alcance * Math.pow(t, 1.25), y = 0.235 + h * (2.2 * t - 1.5 * t * t);
      const c = V(Math.cos(a) * R, y, Math.sin(a) * R);
      for (const [sg, u] of [[-1, 0], [1, 1]]) { const p = c.clone().addScaledVector(w, sg * (0.55 + 0.45 * Math.sin(Math.min(1, t * 1.4) * Math.PI / 2))); pos.push(p.x, p.y, p.z); uv.push(u, t); }
      if (s < S) { const b = s * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    M.pon(g, hojaM, {uv: 'no', parte: 'hojas'});
  }
  M.fin();
  const gotas = [0, 1, 2, 3, 4, 5].map(() => { const s = sprite(GOTA, {b: '#7cc8ee', B: '#e6f7ff'}, {ancho: 3}); M.grupo.add(s); return s; });
  let tr = 99;
  return {
    grupo: M.grupo, alto: 0.56, medidas: {},
    regar() { tr = 0; },
    animar(t, dt) {
      tr += dt; const h = M.partes.hojas, k = tr < 2.2 ? Math.exp(-tr * 1.6) : 0;
      h.scale.y = 1 + 0.12 * k * Math.sin(tr * 11) + 0.01 * Math.sin(t * 1.3);
      h.rotation.y = 0.04 * k * Math.sin(tr * 7);
      gotas.forEach((s, i) => {
        const f = (tr - i * 0.12) / 0.55; s.visible = f > 0 && f < 1;
        if (s.visible) { s.position.set(Math.sin(i * 2.4) * 0.12, 0.95 - f * 0.5, Math.cos(i * 2.4) * 0.1); s.material.opacity = 1 - f * 0.6; }
      });
    },
  };
}
// ---- Alfombra de musgo (2 x 2): mancha de musgo con florcitas. "Huele a lluvia en el bosque."
export function alfombraMusgo() {
  const px = new Px(35, 31), r = TX.rng(61), f = TX.fbm(5, 5, 3, r);
  const bultos = [[17.5, 15.5, 14.5, 11.6], [9, 12, 7, 6.5], [26, 18, 7.5, 7], [15, 22, 8, 6], [22, 8.5, 7.5, 5.5]];
  const dentro = (x, y) => bultos.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (f(x / 35, y / 31) - 0.5) * 0.5);
  silueta(px, dentro, (x, y) => { const n = f(x / 35 * 2, y / 31 * 2); return n > 0.62 ? '#93c95a' : n > 0.52 ? '#6fb04a' : n > 0.4 ? '#4e8f3c' : '#3d7334'; }, '#2d5729');
  // florcitas en cruz (centro amarillo)
  for (const [x, y, c] of [[8, 11, '#fff6e8'], [15, 7, '#f7b3c8'], [23, 12, '#fff6e8'], [12, 19, '#f7b3c8'], [27, 19, '#fff6e8'], [19, 23, '#ffe27a'], [20, 16, '#f7b3c8'], [6, 16, '#ffe27a']]) {
    if (!px.lleno(x, y)) continue; px.set(x - 1, y, c).set(x + 1, y, c).set(x, y - 1, c).set(x, y + 1, c).set(x, y, c === '#ffe27a' ? '#fff6e8' : '#ffd04a');
  }
  for (let y = px.h - 1; y > 0; y--) for (let x = 0; x < px.w; x++) if (!px.lleno(x, y) && px.lleno(x, y - 1)) px.set(x, y, '#244a22');
  return alfombra(px, 1.4);
}

// ================================================================= COLECCIÓN GALLINA
// ---- Sillón huevo (1 x 1): un huevo abierto por delante, con el borde quebrado, sobre un nido. "Ahora te toca a ti."
export function sillonHuevo() {
  const M = new Modelo(), shell = matPx(cascara(11), {k: 0.4, roughness: 0.85});
  const dentro = mat({color: '#ffe3a1', roughness: 0.9, side: THREE.BackSide}), canto = mat({color: '#f1e0bd', roughness: 0.85, side: THREE.DoubleSide});
  const PERFIL = [[0.12, 0], [0.20, 0.03], [0.25, 0.10], [0.276, 0.22], [0.28, 0.34], [0.27, 0.46], [0.245, 0.58], [0.20, 0.69], [0.14, 0.78], [0.07, 0.84], [0, 0.865]];
  const rDe = (y) => { for (let i = 0; i < PERFIL.length - 1; i++) { const [r0, y0] = PERFIL[i], [r1, y1] = PERFIL[i + 1]; if (y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
  // abertura: óvalo al frente, con zigzag arriba (la cáscara quebrada)
  const abierto = (th, y) => { const zz = y > 0.45 ? 0.055 * (1 - Math.abs(((th / 0.15) % 2 + 2) % 2 - 1) * 2) : 0; return (th / 0.9) ** 2 + ((y - 0.455) / (0.235 + zz)) ** 2 < 1; };
  const NA = 72, NY = 48, Y1 = 0.865, GROSOR = 0.03;
  const quita = [];
  for (let j = 0; j < NY; j++) { quita.push([]); for (let i = 0; i < NA; i++) quita[j].push(abierto(-Math.PI + 2 * Math.PI * (i + 0.5) / NA, Y1 * (j + 0.5) / NY)); }
  const punto = (i, j, enco) => { const y = Y1 * j / NY, r = Math.max(0, rDe(y) - enco), th = -Math.PI + 2 * Math.PI * i / NA; return [Math.sin(th) * r, y, Math.cos(th) * r]; };
  const concha = (enco) => {
    const pos = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) pos.push(...punto(i, j, enco));
    for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { if (quita[j][i]) continue; const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; idx.push(a, b, c, b, d, c); }   // normales hacia afuera
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  };
  M.pon(concha(0), shell);
  M.pon(concha(GROSOR), dentro);
  // canto de la cáscara: une la cara de afuera con la de adentro en cada borde de la abertura
  const borde = [];
  const lado = (i0, j0, i1, j1) => { const o0 = punto(i0, j0, 0), o1 = punto(i1, j1, 0), n0 = punto(i0, j0, GROSOR), n1 = punto(i1, j1, GROSOR); borde.push(...o0, ...o1, ...n1, ...o0, ...n1, ...n0); };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) {
    if (!quita[j][i]) continue;
    if (i > 0 && !quita[j][i - 1]) lado(i, j, i, j + 1);
    if (i < NA - 1 && !quita[j][i + 1]) lado(i + 1, j, i + 1, j + 1);
    if (j > 0 && !quita[j - 1][i]) lado(i, j, i + 1, j);
    if (j < NY - 1 && !quita[j + 1][i]) lado(i, j + 1, i + 1, j + 1);
  }
  const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(borde, 3)); gb.computeVertexNormals();
  M.pon(gb, canto);
  // nido de paja abajo
  M.pon(torno([[0.15, 0], [0.215, 0.006], [0.238, 0.045], [0.222, 0.082], [0.19, 0.09], [0.17, 0.07]], [0, 0, 0], 40), matPx(pajaTex(10), {k: 1.2, roughness: 1}));
  // cojín de yema y respaldo
  const yema = mat({color: K.yema, roughness: 0.85}), yemaC = mat({color: K.yemaC, roughness: 0.85});
  M.pon(esfera([0.205, 0.045, 0.185], [0, 0.255, 0.025]), yema);
  M.pon(girar(caja(0.30, 0.30, 0.08, 0.04, [0, 0, 0]), [-0.18, 0, 0]).translate(0, 0.29, -0.17), yemaC);
  M.fin();
  return {grupo: M.grupo, alto: 0.865, medidas: {asiento: 0.30, respaldo: 0.865}, asientos: [V(0, 0.30, 0.17)]};
}
// ---- Lámpara gallina (1 x 1): gallina blanca en su nido que brilla tibia. "Pone luz en vez de huevos."
export function lamparaGallina() {
  const M = new Modelo(), plumaPx = plumas(12);
  const cuerpo = mat({map: tex(plumaPx), normalMap: relieve(plumaPx, 0.6), roughness: 0.9, emissive: '#ffcf7a', emissiveIntensity: 0});
  const rojo = mat({color: K.cresta, roughness: 0.75}), pico = mat({color: K.pico, roughness: 0.6});
  M.pon(torno([[0.13, 0], [0.22, 0], [0.25, 0.04], [0.245, 0.10], [0.22, 0.13], [0.18, 0.12], [0.15, 0.09]], [0, 0, 0], 40), matPx(pajaTex(18), {k: 1.2, roughness: 1}));
  M.pon(new THREE.CircleGeometry(0.15, 28).rotateX(-Math.PI / 2).translate(0, 0.07, 0), mat({color: K.pajaO, roughness: 1}));
  // la gallina mira a la derecha, girada hacia la cámara
  const GIRO = -0.62, gg = (g) => girar(g, [0, GIRO, 0]);
  const partes = [
    [esfera([0.17, 0.14, 0.14], [-0.01, 0.20, 0]), cuerpo],
    [girar(cono(0.075, 0.15, 10), [0, 0, 0.62]).translate(-0.15, 0.24, 0), cuerpo],
    [esfera([0.1, 0.07, 0.03], [-0.02, 0.21, 0.13]), cuerpo], [esfera([0.1, 0.07, 0.03], [-0.02, 0.21, -0.13]), cuerpo],
    [esfera([0.088, 0.088, 0.085], [0.13, 0.385, 0]), cuerpo],
    ...[[0.095, 0.47], [0.132, 0.483], [0.168, 0.468]].map(([x, y]) => [esfera([0.026, 0.028, 0.02], [x, y, 0]), rojo]),
    [girar(cono(0.026, 0.065, 8), [0, 0, -Math.PI / 2]).translate(0.205, 0.38, 0), pico],
    [esfera([0.016, 0.032, 0.012], [0.19, 0.335, 0]), rojo],
  ];
  for (const [g, m] of partes) M.pon(gg(g), m);
  const cabeza = esfera([0.088, 0.088, 0.085], [0.13, 0.385, 0]);
  M.calco(gg(uvPlano(cabeza.clone(), 'z', rectPx(0.13, 0.385, 7, 7))), new Px(7, 7).set(4, 2, K.ojo), null, null);
  M.fin();
  // la luz va dentro del cuerpo: alumbra alrededor sin quemar la gallina, que brilla suave y se le sigue viendo la forma
  const luz = new THREE.PointLight('#ffd58a', 0, 3.0, 2); luz.position.set(-0.01, 0.2, 0); M.grupo.add(luz);
  return lampara(M, {alto: 0.51, luz, mats: [[cuerpo, 0.5]], fuerza: 1.2});
}
// ---- Mesa de granero (1 x 2): tablas rojas con ribete blanco y cruces de puerta de granero.
export function mesaGranero() {
  const M = new Modelo(), tablas = matPx(granero('u', 9), {k: 1.0, roughness: 0.7}), puerta = matPx(granero('v', 19), {k: 1.0, roughness: 0.75}), blanco = mat({color: '#f6f1e7', roughness: 0.6});
  M.pon(caja(1.20, 0.05, 0.50, 0.012, [0, 0.34, 0]), tablas);
  for (const s of [-1, 1]) {
    M.pon(caja(1.10, 0.06, 0.03, 0.008, [0, 0.28, s * 0.205]), blanco);
    M.pon(caja(0.03, 0.06, 0.38, 0.008, [s * 0.535, 0.28, 0]), blanco);
    for (const t of [-1, 1]) M.pon(caja(0.05, 0.34, 0.05, 0.01, [s * 0.54, 0, t * 0.20]), blanco);
    // puerta de granero en cada costado largo: tablero rojo, riel abajo y una X blanca
    M.pon(caja(1.03, 0.20, 0.012, 0.004, [0, 0.08, s * 0.199]), puerta);
    M.pon(caja(1.03, 0.04, 0.026, 0.008, [0, 0.04, s * 0.205]), blanco);
    const L = Math.hypot(1.0, 0.2), a = Math.atan2(0.2, 1.0);
    for (const sg of [-1, 1]) M.pon(girar(caja(L, 0.032, 0.022, 0.008, [0, -0.016, 0]), [0, 0, sg * a]).translate(0, 0.18, s * 0.212), blanco);
  }
  M.fin();
  return {grupo: M.grupo, alto: 0.39, medidas: {}};
}
// ---- Alfombra de paja (2 x 2): redonda, trenzada, con el centro rosado. "Trenzada con paja del huerto."
export function alfombraPaja() {
  const N = 33, px = new Px(N, N), c = N / 2;
  silueta(px, (x, y) => Math.hypot(x - c, y - c) <= 16.2, (x, y) => {
    const d = Math.hypot(x + 0.5 - c, y + 0.5 - c), a = Math.atan2(y + 0.5 - c, x + 0.5 - c);
    if (d < 3.6) return d < 1.6 ? '#ffd0da' : '#f6a7b7';
    if (d < 4.8) return '#ec8aa0';
    const anillo = Math.floor((d - 4.8) / 2.3), s = Math.floor((a + Math.PI) / (2 * Math.PI) * Math.max(8, Math.round(d * 2.6)) + anillo * 0.5);
    if ((d - 4.8) % 2.3 < 0.55) return K.pajaO;
    return (s + anillo) % 2 ? K.pajaC : K.paja;
  }, '#a8731f');
  for (let y = px.h - 1; y > 0; y--) for (let x = 0; x < px.w; x++) if (!px.lleno(x, y) && px.lleno(x, y - 1)) px.set(x, y, '#7d561a');
  return alfombra(px, 1.0);
}

// ---------------------------------------------------------------- comunes
// Alfombra: plano en el piso con la textura recortada en pixeles (el borde sigue la grilla del mundo).
// ---- Trono de huesos (1 x 1): el del Rey Huesardo, ya quieto. Patas de araña dobladas, respaldo de huesos largos y su calavera.
export function tronoHuesos() {
  const M = new Modelo(), hueso = mat({color: '#efe5c8', roughness: 0.8}), sombra = mat({color: '#cbbd9a', roughness: 0.85}), negro = mat({color: '#2a1c3a', roughness: 1}), tela = mat({color: '#c0304c', roughness: 0.9}), oro = mat({color: '#ffc53d', roughness: 0.45, metalness: 0.2});
  const palo = (a, b, r, m = hueso, nudo = 1.5, r2 = r) => { // un hueso de a hasta b, con sus dos cabezas
    const p = V(...a), q = V(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r2, r, d.length(), 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const c = p.clone().add(q).multiplyScalar(0.5);
    M.pon(g.translate(c.x, c.y, c.z), m); if (nudo) for (const e of [p, q]) for (const s of [-1, 1]) M.pon(esfera([r * nudo, r * nudo, r * nudo], [e.x + s * r * 0.8, e.y, e.z], 8, 6), m);
  };
  const calavera = (x, y, z, r) => { M.pon(esfera([r, r * 0.92, r], [x, y, z], 14, 10), hueso); M.pon(caja(r * 1.2, r * 0.6, r, r * 0.2, [x, y - r * 1.15, z + r * 0.25]), hueso); for (const s of [-1, 1]) M.pon(esfera([r * 0.28, r * 0.32, r * 0.16], [x + s * r * 0.42, y - r * 0.05, z + r * 0.9], 8, 6), negro); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { palo([sx * 0.13, 0.17, sz * 0.12], [sx * 0.255, 0.27, sz * 0.2], 0.022); palo([sx * 0.255, 0.27, sz * 0.2], [sx * 0.285, 0.004, sz * 0.245], 0.022, hueso, 0, 0.008); }
  M.pon(caja(0.38, 0.05, 0.36, 0.02, [0, 0.15, 0.01]), negro); for (const z of [-0.14, 0.02, 0.18]) palo([-0.18, 0.18, z], [0.18, 0.18, z], 0.028, z ? hueso : sombra);
  M.pon(caja(0.33, 0.055, 0.31, 0.026, [0, 0.2, 0.02]), tela);
  M.pon(caja(0.34, 0.42, 0.02, 0.008, [0, 0.24, -0.185]), negro);
  for (const [x, h, dx] of [[-0.17, 0.76, -0.05], [-0.09, 0.84, -0.02], [0, 0.88, 0], [0.09, 0.84, 0.02], [0.17, 0.76, 0.05]]) palo([x, 0.2, -0.17], [x + dx, h - 0.06, -0.2], 0.024);
  palo([-0.2, 0.46, -0.155], [0.2, 0.46, -0.155], 0.02, sombra);
  for (const s of [-1, 1]) { palo([s * 0.2, 0.36, -0.15], [s * 0.2, 0.36, 0.16], 0.024); palo([s * 0.19, 0.2, 0.14], [s * 0.2, 0.34, 0.15], 0.02, sombra); calavera(s * 0.2, 0.4, 0.17, 0.05); }
  calavera(0, 0.72, -0.13, 0.085); for (const x of [-0.05, 0, 0.05]) M.pon(cono(0.02, x ? 0.06 : 0.08, 6).translate(x, 0.79, -0.13), oro); M.pon(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 14).translate(0, 0.79, -0.13), oro);
  M.fin();
  return {grupo: M.grupo, alto: 0.88, medidas: {asiento: 0.255, respaldo: 0.88}, asientos: [V(0, 0.255, 0.05)]};
}
// ---- Almena del Cabo (2 x 1): un pedazo de su muralla. En los dos huecos caben cosas chicas; el paño lleva el galón.
export function almenaTorreon() {
  const M = new Modelo(), c = (h, r = 0.85) => mat({color: h, roughness: r}), piedra = c('#8791b4'), clara = c('#b4bedb', 0.8), losa = c('#dfe7f5', 0.75), junta = c('#4b5174', 1), rojo = c('#c53a4c', 0.9), oro = mat({color: '#ffc84a', roughness: 0.45, metalness: 0.2});
  M.pon(caja(1.18, 0.05, 0.46, 0.012, [0, 0, 0]), junta); M.pon(caja(1.1, 0.33, 0.38, 0.008, [0, 0.05, 0]), junta); M.pon(caja(1.16, 0.045, 0.44, 0.012, [0, 0.375, 0]), losa);
  for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { // hiladas trabadas por delante y por detrás
    const n = f % 2 ? 4 : 5, an = 1.1 / n; for (let i = 0; i < n; i++) M.pon(caja(an - 0.018, 0.092, 0.03, 0.008, [-0.55 + an * (i + 0.5), 0.062 + f * 0.105, s * 0.19]), (i * 7 + f * 3) % 4 ? piedra : clara);
  }
  for (const s of [-1, 1]) for (let f = 0; f < 3; f++) M.pon(caja(0.03, 0.092, 0.36, 0.008, [s * 0.55, 0.062 + f * 0.105, 0]), f % 2 ? piedra : clara);
  for (const [x, w] of [[-0.525, 0.13], [0, 0.17], [0.525, 0.13]]) { M.pon(caja(w, 0.15, 0.4, 0.012, [x, 0.42, 0]), clara); M.pon(caja(w + 0.025, 0.035, 0.43, 0.01, [x, 0.565, 0]), losa); }
  M.pon(caja(0.24, 0.27, 0.014, 0.004, [0, 0.13, 0.215]), rojo); for (const s of [-1, 1]) M.pon(girar(caja(0.115, 0.06, 0.014, 0.003, [0, 0, 0]), [0, 0, -s * 0.55]).translate(s * 0.06, 0.1, 0.215), rojo); M.pon(caja(0.28, 0.028, 0.03, 0.008, [0, 0.4, 0.222]), oro);
  for (const y of [0.2, 0.27]) for (const s of [-1, 1]) M.pon(girar(caja(0.095, 0.024, 0.01, 0.003, [0, 0, 0]), [0, 0, -s * 0.6]).translate(s * 0.037, y, 0.226), oro);
  M.fin();
  return {grupo: M.grupo, alto: 0.42, medidas: {}};
}
function alfombra(px, k = 1.1) {
  const m = mat({map: tex(px, {repite: false}), normalMap: relieve(px, k, false), alphaTest: 0.5, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4});
  // las de 2 x 2 casillas dejan 1 cm de aire por lado (35 pixeles pasaban 3 mm: se aprietan sin que se note)
  const ancho = Math.min(px.w / D, 2 * 0.64 - 0.02), hondo = Math.min(px.h / D, 2 * 0.64 - 0.02);
  const g = new THREE.PlaneGeometry(ancho, hondo).rotateX(-Math.PI / 2);
  const malla = new THREE.Mesh(g, m); malla.position.y = 0.004; malla.receiveShadow = true; malla.castShadow = false;
  const grupo = new THREE.Group(); grupo.add(malla);
  return {grupo, alto: 0.004, medidas: {}, alfombra: true, ancho, hondo};
}
// Lámpara: luz que se prende y apaga suave; los materiales que brillan suben con ella. Si tiene cola, la cola se mueve.
// La luz cae suave y amplia (charco tibio, sin quemar); lo que brilla, brilla poco.
const SUAVE = 0.62;
function lampara(M, {alto, luz, mats, fuerza, cola: parteCola = null}) {
  let on = false, k = 0, tg = 99;
  luz.decay = 1.3; luz.distance *= 1.15; fuerza *= SUAVE; mats = mats.map(([m, i]) => [m, i * SUAVE]);
  const o = {
    grupo: M.grupo, alto, medidas: {}, luz,
    get prendida() { return on; },
    prender(v = !on, ya = false) { on = v; tg = 0; if (ya) k = on ? 1 : 0; o.animar(0, 0); },
    animar(t, dt) {
      k += ((on ? 1 : 0) - k) * Math.min(1, dt * 7);
      luz.intensity = fuerza * k; luz.visible = true;
      for (const [m, i] of mats) m.emissiveIntensity = i * k;
      tg += dt;
      if (parteCola) parteCola.rotation.y = tg < 0.9 ? 0.55 * Math.sin(tg * 16) * Math.exp(-tg * 4) : 0.04 * Math.sin(t * 0.9);
    },
  };
  return o;
}

export const CATALOGO = {
  sofa_gato: {nombre: 'Sofá gato', fp: [3, 1], crear: sofaGato},
  puff_gato: {nombre: 'Puf gato', fp: [1, 1], crear: pufGato},
  lampara_gato: {nombre: 'Lámpara gato', fp: [1, 1], crear: lamparaGato},
  mesita_gato: {nombre: 'Mesita huella', fp: [1, 1], superficie: {lado: 0.34}, crear: mesitaHuella},
  alfombra_gato: {nombre: 'Alfombra gato', fp: [2, 2], crear: alfombraGato},
  sofa_musgo: {nombre: 'Sofá de musgo', fp: [3, 1], crear: sofaMusgo},
  lampara_hongo: {nombre: 'Lámpara hongo', fp: [1, 1], crear: lamparaHongo},
  mesa_tronco: {nombre: 'Mesa de tronco', fp: [1, 1], superficie: {lado: 0.32}, crear: mesaTronco},
  helecho: {nombre: 'Helecho en maceta', fp: [1, 1], crear: helecho},
  alfombra_musgo: {nombre: 'Alfombra de musgo', fp: [2, 2], crear: alfombraMusgo},
  sillon_huevo: {nombre: 'Sillón huevo', fp: [1, 1], escala: 0.85, crear: sillonHuevo},
  lampara_gallina: {nombre: 'Lámpara gallina', fp: [1, 1], escala: 0.8, crear: lamparaGallina},
  mesa_granero: {nombre: 'Mesa de granero', fp: [2, 1], superficie: {lado: 0.46}, crear: mesaGranero},
  alfombra_paja: {nombre: 'Alfombra de paja', fp: [2, 2], crear: alfombraPaja},
  almena_torreon: {nombre: 'Almena del Cabo', fp: [2, 1], superficie: {lado: 0.36}, crear: almenaTorreon},
  trono_huesos: {nombre: 'Trono de huesos', fp: [1, 1], crear: tronoHuesos},
};

// ---------------------------------------------------------------- básicos modelados en Blender
// Cama de campamento (el regalo: colchoneta con saco de dormir y almohada, huella 1 x 2; saco de 1,10 x 0,56 m, tapa a
// 13,5 cm, ahí se sienta), mesa (2 x 1, cubierta a 40 cm), lámpara de mesa y tazón (van encima de las mesas), silla,
// repisa, alfombra trenzada, planta chica, cuadro y baúl. Cada .glb viene en base64 dentro de un módulo (arte/blender/
// empacar.py) y sus texturas pixel vienen aparte, en RGBA crudo, y se arman aquí con filtro NEAREST. El forro a cuadros
// de la cama se pinta aquí (material con extras.cuadrille).
const GLB = ['cama_campamento', 'mesa', 'lampara_mesa', 'tazon', 'silla', 'repisa', 'alfombra_basica', 'planta_chica', 'cuadro', 'baul'];
const MODELOS = {};
function cuadrille() {
  const n = 16, d = new Uint8Array(n * n * 4), hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const [crema, medio, rojo] = ['#f6ead4', '#e49a8a', '#c4473d'].map(hex);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = y < 8, b = x < 8, c = a && b ? rojo : a || b ? medio : crema;
    d.set([...c, 255], (y * n + x) * 4);
  }
  const t = new THREE.DataTexture(d, n, n);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  return t;
}
const deB64 = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
async function modeloBlender(mod) {
  if (typeof mod === 'string') mod = {glb: mod};                  // los primeros módulos traían solo el glb
  const escena = (await new GLTFLoader().parseAsync(deB64(mod.glb).buffer, './')).scene, mapas = {};
  for (const [nombre, t] of Object.entries(mod.tex || {})) {     // filas de arriba hacia abajo, como el uv del glTF (sin voltear)
    const m = new THREE.DataTexture(deB64(t.d), t.w, t.h);
    m.magFilter = m.minFilter = THREE.NearestFilter; m.generateMipmaps = false; m.flipY = false;
    m.wrapS = m.wrapT = THREE.RepeatWrapping; m.colorSpace = THREE.SRGBColorSpace; m.needsUpdate = true; mapas[nombre] = m;
  }
  escena.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) {
      if (mapas[m.name] && !m.map) { m.map = mapas[m.name]; m.needsUpdate = true; }
      if (m.userData?.cuadrille && !m.map) { m.map = cuadrille(); m.needsUpdate = true; }
    }
  });
  return {escena, alto: cajaMallas(escena).getSize(V(0, 0, 0)).y};
}
// Carga los modelos de Blender una sola vez. traer(nombre) devuelve el módulo {glb, tex}.
let cargando = null;
export function cargarModelos(traer = (n) => import(`./modelos/${n}.glb.js`).then((m) => m.default)) {
  cargando ||= Promise.all(GLB.map(async (n) => { MODELOS[n] = await modeloBlender(await traer(n)); }));
  return cargando;
}
const copia = (n) => { if (!MODELOS[n]) throw new Error('Falta cargar el modelo ' + n); return MODELOS[n].escena.clone(true); };
const glb = (n, extra = {}) => () => ({grupo: copia(n), alto: MODELOS[n].alto, medidas: {}, ...extra});
const CAMPAMENTO = {colchon: 0.135, largo: 1.10, ancho: 0.56};
// la lámpara de mesa: su pantalla (un material por lámpara) brilla y su luz se prende de noche
function lamparaMesa() {
  const grupo = copia('lampara_mesa'); let tela = null;
  grupo.traverse((o) => {
    if (!o.isMesh || o.material.name !== 'lampara_tela') return;
    if (!tela) { tela = o.material.clone(); delete tela.userData.hd2d; tela.emissive = new THREE.Color('#ffd79a'); tela.emissiveIntensity = 0; }
    o.material = tela;
  });
  const luz = new THREE.PointLight('#ffc98e', 0, 3.8, 1.25); luz.position.set(0, 0.34, 0); grupo.add(luz);
  let on = false, k = 0;
  const o = {
    grupo, alto: MODELOS.lampara_mesa.alto, medidas: {}, luz,
    get prendida() { return on; },
    prender(v = !on, ya = false) { on = v; if (ya) k = on ? 1 : 0; o.animar(0, 0); },
    animar(t, dt) { k += ((on ? 1 : 0) - k) * Math.min(1, dt * 7); luz.intensity = 0.62 * k; if (tela) tela.emissiveIntensity = 0.7 * k; },
  };
  return o;
}
export const BASICOS = {
  cama_campamento: {nombre: 'Cama de campamento', fp: [1, 2], crear: () => ({grupo: copia('cama_campamento'), alto: MODELOS.cama_campamento.alto, medidas: {...CAMPAMENTO, asiento: CAMPAMENTO.colchon}, asientos: [V(0, CAMPAMENTO.colchon, 0.22)]})},
  mesa: {nombre: 'Mesa', fp: [2, 1], superficie: {lado: 0.5}, crear: glb('mesa')},
  lampara_mesa: {nombre: 'Lámpara de mesa', fp: [1, 1], encima: true, crear: lamparaMesa},
  tazon: {nombre: 'Tazón', fp: [1, 1], encima: true, crear: glb('tazon', {vapor: true})},
  silla: {nombre: 'Silla', fp: [1, 1], crear: glb('silla', {medidas: {asiento: 0.23, respaldo: 0.56}, asientos: [V(0, 0.23, 0.02)]})},
  repisa: {nombre: 'Repisa', fp: [1, 1], superficie: {lado: 0.42}, crear: glb('repisa')},
  alfombra_basica: {nombre: 'Alfombra trenzada', fp: [2, 1], crear: glb('alfombra_basica', {alfombra: true})},
  planta_chica: {nombre: 'Planta chica', fp: [1, 1], encima: true, escala: 1.4, crear: glb('planta_chica')},
  cuadro: {nombre: 'Cuadro', fp: [1, 1], muro: true, crear: glb('cuadro')},
  baul: {nombre: 'Baúl', fp: [1, 1], superficie: {lado: 0.38}, crear: glb('baul')},
};

// ---------------------------------------------------------------- la API de la casa
// INFO[tpl]: huella del modelo a lo largo de x y z (puede ir girada respecto de la del servidor), hoyo de la superficie,
// si va encima de una mesa o en la pared.
export const INFO = {...CATALOGO, ...BASICOS};
// Crea el mueble 3D de una plantilla. texturas: false deja los materiales sin mapas (más rápido; para medir).
export function crearMueble(tpl, {texturas = true} = {}) {
  const f = INFO[tpl];
  if (!f) throw new Error('No hay modelo para ' + tpl);
  const o = f.crear();
  // escala: el ajuste de tamaño contra el personaje de una casilla (sillón huevo y gallina más chicos, la planta más grande)
  if (f.escala) {
    const s = f.escala, w = new THREE.Group(); o.grupo.scale.multiplyScalar(s); w.add(o.grupo); o.grupo = w; o.alto *= s;   // va dentro de otro grupo: las animaciones de colocar le cambian la escala al de afuera
    for (const v of o.asientos || []) v.multiplyScalar(s);
    for (const k of Object.keys(o.medidas || {})) if (typeof o.medidas[k] === 'number') o.medidas[k] *= s;
  }
  if (!texturas) o.grupo.traverse((m) => { if (m.isMesh) for (const x of [m.material].flat()) { x.map = null; x.normalMap = null; } });
  return o;
}
// Cuartos de vuelta del modelo para una vista del servidor: el modelo va a lo largo de x; si en la vista 0 el servidor lo
// pone a lo largo de j (z), se gira una vez más.
export function giroModelo(tpl, dir) {
  const a = INFO[tpl]?.fp, b = MUEBLES[tpl] ? fpOf(tpl, 0) : a;
  return ((a && b && a[0] !== b[0] ? 1 : 0) + (dir | 0)) & 3;
}

// ---------------------------------------------------------------- la regla: cada mueble contra el personaje
export const CASILLA = 0.64;                                   // la sala de 3,84 m tiene 6 x 6 casillas
// El personaje de la plaza es un cuadro de 24 px en un plano de 1 m: mide 23 px de alto y 16 de ancho. La cabeza es
// grande (16 px) y las piernas cortas (4 px): la cadera queda a 0,17 m; la cabeza parte en el cuello, a 0,29 m.
export const PJ = {alto: 23 / 24, ancho: 16 / 24, cadera: 4 / 24, cuello: 7 / 24, sentado: 5 / 24, pies: 0.3};
// Caja de las mallas visibles, vértice por vértice (sin luces, halos ni partículas).
export function cajaMallas(obj) {
  obj.updateWorldMatrix(true, true);
  const caja = new THREE.Box3(), v = new THREE.Vector3(), mi = new THREE.Matrix4(), mw = new THREE.Matrix4();
  const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  obj.traverse((o) => {
    if (!o.isMesh || o.isSprite || !visible(o)) return;
    const pos = o.geometry.attributes.position, n = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < n; k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, mi); mw.multiplyMatrices(o.matrixWorld, mi); } else mw.copy(o.matrixWorld);
      for (let i = 0; i < pos.count; i++) caja.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(mw));
    }
  });
  return caja;
}
// Medidas de un mueble puesto en una vista: caja girada (x a lo ancho de la pieza, z a lo hondo, y alto) y sus medidas
// de asiento, respaldo y largo, en metros.
export function medirMueble(tpl, dir = 0) {
  const o = crearMueble(tpl, {texturas: false}), padre = new THREE.Group();
  padre.add(o.grupo); padre.rotation.y = giroModelo(tpl, dir) * Math.PI / 2;
  const t = cajaMallas(padre).getSize(new THREE.Vector3()), md = o.medidas || {};
  return {x: t.x, y: t.y, z: t.z, asiento: md.asiento, respaldo: md.respaldo, largo: md.largo};
}
