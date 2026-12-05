// Texturas pintadas con canvas. Madera, tablas del piso, cuadrillé, punto de lana, lino,
// papel mural, friso, alfombra, cielo, pelaje del gato y brillos.
import * as THREE from 'three';

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lienzo = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function textura(c, { srgb = true, rep = [1, 1], rot = 0, repetir = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = repetir ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.repeat.set(rep[0], rep[1]);
  if (rot) { t.center.set(0.5, 0.5); t.rotation = rot; }
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}
// Ruido de valor que se repite sin costura (u, v en [0, 1)).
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
export function fbm(cx, cy, oct, r) {
  const fs = []; for (let o = 0; o < oct; o++) fs.push(ruidoValor(cx << o, cy << o, r));
  return (u, v) => { let s = 0, a = 0.5, n = 0; for (const f of fs) { s += f(u, v) * a; n += a; a *= 0.5; } return s / n; };
}
// Mapa de normales (convención OpenGL) desde un mapa de alturas.
function mapaNormal(H, w, h, k) {
  const [c, g] = lienzo(w, h), img = g.createImageData(w, h), d = img.data;
  const at = (x, y) => H[(((y % h) + h) % h) * w + (((x % w) + w) % w)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = -(at(x + 1, y) - at(x - 1, y)) * k, ny = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(nx, ny, 1), i = (y * w + x) * 4;
    d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
export const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function pintar(w, h, fn) {
  const [c, g] = lienzo(w, h), img = g.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const col = fn(x, y), i = (y * w + x) * 4;
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}

// Veta de madera a lo largo de x: anillos ondulados (madera temprana clara, tardía oscura) y fibra fina.
export function madera(seed, {base = '#c98d5a', veta = '#8f5531', luz = '#e2b07a', N = 6} = {}) {
  const r = rng(seed), w = 512, h = 512, B = hex(base), V = hex(veta), L = hex(luz);
  const warp = fbm(2, 5, 3, r), fibra = fbm(4, 128, 2, r), mancha = fbm(2, 4, 3, r);
  return textura(pintar(w, h, (x, y) => {
    const u = x / w, v = y / h;
    const q = v * N + warp(u, v) * 1.9 + 0.12 * Math.sin(u * Math.PI * 4 + v * 5);
    const f = q - Math.floor(q), linea = 1 - ss(0, 0.05, Math.min(f, 1 - f)), tardia = ss(0.45, 0.97, f);
    let col = mezcla(L, B, 0.35 + 0.65 * mancha(u, v));
    col = mezcla(col, V, tardia * 0.42 + linea * 0.28);
    return esc(col, 0.9 + 0.17 * fibra(u, v));
  }));
}

// Tablas del piso (corren a lo largo de x): lienzo de 2,56 m x 0,64 m, cuatro hileras de 16 cm, tablas largas con
// juntas desfasadas, tono propio apenas distinto por tabla, ranuras finas y un borde que toma luz.
export function tablas(seed) {
  const r = rng(seed), w = 2048, h = 512, filas = 4, alto = h / filas;
  const tonos = ['#e2b98b', '#ddb184', '#e6c093', '#d9ad80', '#e0b588'].map(hex);
  const juntas = [];
  for (let f = 0; f < filas; f++) { const x0 = (f * 0.37 + r() * 0.2) * w; juntas.push([x0 % w, (x0 + w * (0.42 + r() * 0.2)) % w].sort((a, b) => a - b)); }
  const tonoDe = Array.from({length: filas * 3}, () => [Math.floor(r() * tonos.length), r() * 10]);
  const warp = fbm(4, 8, 3, r), fibra = fbm(16, 256, 2, r), mancha = fbm(8, 8, 3, r), ranura = hex('#7d5a3f');
  return textura(pintar(w, h, (x, y) => {
    const f = Math.floor(y / alto), yy = y - f * alto, js = juntas[f];
    let k = 0; for (const jx of js) if (x >= jx) k++;
    k = k % js.length;
    const [ti, fase] = tonoDe[f * 3 + k], u = x / w, v = y / h;
    if (yy < 2) return ranura;
    for (const jx of js) if (Math.abs(x - jx) < 1.2) return ranura;
    const q = (yy / alto) * 1.6 + fase + warp(u, v) * 1.3, fr = q - Math.floor(q);
    const linea = 1 - ss(0, 0.05, Math.min(fr, 1 - fr)), tardia = ss(0.5, 0.97, fr);
    let col = mezcla(tonos[ti], esc(tonos[ti], 0.84), tardia * 0.4 + linea * 0.3);
    col = esc(col, 0.95 + 0.08 * fibra(u, v) + 0.05 * (mancha(u, v) - 0.5));
    if (yy < 4) col = mezcla(col, [255, 240, 214], 0.3);
    if (yy > alto - 3) col = esc(col, 0.9);
    return col.map((c) => Math.min(255, c));
  }));
}

// Cuadrillé rojo y blanco: tres tonos (blanco, rosado donde pasa una banda, rojo donde se cruzan) y trama de hilos.
export function cuadrille(seed, {rojo = '#c93a47', blanco = '#fcf6ee'} = {}) {
  const w = 256, R = hex(rojo), Bl = hex(blanco), r = rng(seed), hilo = fbm(64, 64, 1, r), per = 64, banda = 32;
  return textura(pintar(w, w, (x, y) => {
    const a = x % per < banda, b = y % per < banda, t = a && b ? 1 : a || b ? 0.48 : 0;
    const tw = ((x + y) % 4 < 2 ? 0.95 : 1.03) * (0.95 + 0.1 * hilo(x / w, y / w));
    return esc(mezcla(Bl, R, t), tw).map((c) => Math.min(255, c));
  }));
}

// Punto jersey: columnas de V (dos patitas por punto). Devuelve color y normales.
export function punto(seed, {base = '#c4633f', cols = 8, filas = 12, k = 7} = {}) {
  const w = 512, h = 512, B = hex(base), r = rng(seed), H = new Float32Array(w * h), irreg = fbm(8, 8, 2, r), fibra = fbm(64, 64, 2, r);
  const sw = w / cols, sh = h / filas;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const cx = (x % sw) / sw - 0.5, cy = (y % sh) / sh;
    let hv = 0;
    for (const s of [-1, 1]) {
      const dx = cx - s * 0.22, dy = cy - 0.5, a = -s * 0.5;
      const rx = dx * Math.cos(a) - dy * Math.sin(a), ry = dx * Math.sin(a) + dy * Math.cos(a);
      hv = Math.max(hv, 1 - (rx / 0.21) ** 2 - (ry / 0.56) ** 2);
    }
    H[y * w + x] = Math.sqrt(Math.max(0, hv)) * (0.85 + 0.3 * irreg(x / w, y / h)) + 0.08 * fibra(x / w, y / h);
  }
  const map = pintar(w, h, (x, y) => esc(B, 0.5 + 0.55 * H[y * w + x]).map((c) => Math.min(255, c)));
  return {map: textura(map), normal: textura(mapaNormal(H, w, h, k), {srgb: false})};
}

// Lino: tejido plano (urdimbre y trama alternadas) con hilos irregulares. Solo normales.
export function lino(seed, {hilos = 72, k = 1.4} = {}) {
  const w = 512, r = rng(seed), s1 = fbm(6, 96, 2, r), s2 = fbm(96, 6, 2, r), H = new Float32Array(w * w);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / w, iu = Math.floor(u * hilos), iv = Math.floor(v * hilos);
    const a = Math.sin((u * hilos - iu) * Math.PI), b = Math.sin((v * hilos - iv) * Math.PI);
    const arriba = (iu + iv) & 1 ? a * (0.8 + 0.5 * s1(u, v)) : b * (0.8 + 0.5 * s2(u, v));
    H[y * w + x] = arriba;
  }
  return textura(mapaNormal(H, w, w, k), {srgb: false});
}

// Ruido fino para pelaje y felpa (solo normales).
export function felpa(seed, {k = 3} = {}) {
  const w = 256, r = rng(seed), n = fbm(48, 48, 3, r), H = new Float32Array(w * w);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) H[y * w + x] = n(x / w, y / w);
  return textura(mapaNormal(H, w, w, k), {srgb: false});
}

// Papel mural salvia con ramitos en repetición desfasada.
export function papel(seed, {base = '#8ea692', flor = '#a7bda6', centro = '#f0e4c8', hoja = '#7a937f'} = {}) {
  const w = 512, r = rng(seed), n = fbm(32, 32, 3, r), B = hex(base);
  const c = pintar(w, w, (x, y) => esc(B, 0.965 + 0.07 * n(x / w, y / w)));
  const g = c.getContext('2d'), paso = w / 4;
  const ramito = (cx, cy, rot) => {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.fillStyle = hoja;
    for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.9); g.beginPath(); g.ellipse(0, 13, 3.2, 7, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    g.fillStyle = flor;
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.ellipse(Math.cos(a) * 5.5, Math.sin(a) * 5.5, 4.6, 3.4, a, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = centro; g.beginPath(); g.arc(0, 0, 2.6, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = i * paso + paso / 2, cy = j * paso + paso / 2 + (i % 2) * paso / 2, rot = (i * 7 + j * 3) % 5 * 0.4 - 0.8;
    for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) ramito(cx + dx, cy + dy, rot);
  }
  return textura(c);
}

// Friso de tablillas verticales (machihembrado) crema, con ranura y normales.
export function friso({base = '#efe5d3'} = {}) {
  const w = 256, B = hex(base), H = new Float32Array(w * w), paso = 64;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const f = x % paso; H[y * w + x] = f < 3 ? 0 : f < 6 ? (f - 3) / 3 : 1; }
  const map = pintar(w, w, (x, y) => { const f = x % paso; return f < 3 ? esc(B, 0.72) : f < 6 ? esc(B, 1.03).map((c) => Math.min(255, c)) : B; });
  return {map: textura(map), normal: textura(mapaNormal(H, w, w, 3), {srgb: false})};
}

// Alfombra tejida: fondo crema con celosía, medallón azul y óxido, borde óxido con dientes y línea mostaza.
export function alfombra(seed) {
  const w = 1024, h = 680, r = rng(seed), [c, g] = lienzo(w, h);
  g.fillStyle = '#eadcc0'; g.fillRect(0, 0, w, h);
  const bo = 56;
  g.save(); g.beginPath(); g.rect(bo, bo, w - 2 * bo, h - 2 * bo); g.clip();
  g.strokeStyle = '#dccaa5'; g.lineWidth = 4;
  for (let k = -h; k < w + h; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k, h); g.lineTo(k + h, 0); g.stroke(); }
  const rombo = (cx, cy, rx, ry, fill, stroke, lw) => { g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx + rx, cy); g.lineTo(cx, cy + ry); g.lineTo(cx - rx, cy); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  rombo(w / 2, h / 2, 230, 170, '#e9d9b8', '#56708f', 16);
  rombo(w / 2, h / 2, 150, 110, null, '#d9a33f', 8);
  rombo(w / 2, h / 2, 80, 58, '#b5583a', null);
  rombo(w / 2, h / 2, 28, 20, '#f4ead6', null);
  for (const s of [-1, 1]) { rombo(w / 2 + s * 330, h / 2, 46, 46, '#56708f', null); rombo(w / 2 + s * 330, h / 2, 18, 18, '#f4ead6', null); }
  g.restore();
  g.fillStyle = '#b5583a';
  g.fillRect(0, 0, w, bo); g.fillRect(0, h - bo, w, bo); g.fillRect(0, 0, bo, h); g.fillRect(w - bo, 0, bo, h);
  g.fillStyle = '#f2e6cd';
  const diente = 24;
  for (let x = bo; x < w - bo; x += diente) { g.beginPath(); g.moveTo(x, bo); g.lineTo(x + diente / 2, bo - 14); g.lineTo(x + diente, bo); g.fill(); g.beginPath(); g.moveTo(x, h - bo); g.lineTo(x + diente / 2, h - bo + 14); g.lineTo(x + diente, h - bo); g.fill(); }
  for (let y = bo; y < h - bo; y += diente) { g.beginPath(); g.moveTo(bo, y); g.lineTo(bo - 14, y + diente / 2); g.lineTo(bo, y + diente); g.fill(); g.beginPath(); g.moveTo(w - bo, y); g.lineTo(w - bo + 14, y + diente / 2); g.lineTo(w - bo, y + diente); g.fill(); }
  g.strokeStyle = '#d9a33f'; g.lineWidth = 7; g.strokeRect(bo + 12, bo + 12, w - 2 * bo - 24, h - 2 * bo - 24);
  // tejido: hileras con brillo irregular y nudos
  const img = g.getImageData(0, 0, w, h), d = img.data, n = fbm(16, 128, 2, r);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, k = (y % 4 < 2 ? 0.95 : 1.02) * ((x + (y >> 2)) % 6 < 3 ? 0.98 : 1.02) * (0.94 + 0.12 * n(x / w, y / h));
    d[i] = Math.min(255, d[i] * k); d[i + 1] = Math.min(255, d[i + 1] * k); d[i + 2] = Math.min(255, d[i + 2] * k);
  }
  g.putImageData(img, 0, 0);
  return textura(c, {repetir: false});
}

// Cielo para la ventana. Día: celeste, nubes, cerros. Noche: azul profundo, estrellas, luna.
export function cielo(modo, seed = 5) {
  const w = 512, h = 512, r = rng(seed), [c, g] = lienzo(w, h), noche = modo === 'noche';
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (noche) { gr.addColorStop(0, '#0a0f2a'); gr.addColorStop(0.6, '#1c2452'); gr.addColorStop(1, '#3a3a6e'); }
  else { gr.addColorStop(0, '#6eaee6'); gr.addColorStop(0.55, '#a9d2f0'); gr.addColorStop(1, '#fbe6cc'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (noche) {
    for (let k = 0; k < 150; k++) { const x = r() * w, y = r() * h * 0.72, a = 0.3 + r() * 0.7, s = r() < 0.12 ? 2 : 1; g.fillStyle = `rgba(255,248,225,${a})`; g.fillRect(x, y, s, s); }
    const mx = w * 0.42, my = h * 0.4, halo = g.createRadialGradient(mx, my, 10, mx, my, 120);
    halo.addColorStop(0, 'rgba(255,240,200,0.45)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = halo; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff6da'; g.beginPath(); g.arc(mx, my, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(220,205,170,0.5)'; for (const [dx, dy, rr] of [[-8, -6, 5], [7, 5, 4], [-3, 10, 3]]) { g.beginPath(); g.arc(mx + dx, my + dy, rr, 0, Math.PI * 2); g.fill(); }
  } else {
    const nube = (cx, cy, s) => { for (let k = 0; k < 7; k++) { const x = cx + (k - 3) * 18 * s, y = cy - Math.sin(k / 6 * Math.PI) * 14 * s, rr = (18 + Math.sin(k * 1.7) * 6) * s, gg = g.createRadialGradient(x, y - rr * 0.3, rr * 0.2, x, y, rr); gg.addColorStop(0, 'rgba(255,255,255,0.95)'); gg.addColorStop(0.7, 'rgba(255,255,255,0.75)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gg; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); } };
    nube(150, 230, 1.1); nube(390, 170, 0.85); nube(290, 300, 0.6);
  }
  const cerro = (base, amp, col, f) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, base - amp * (0.6 * Math.sin(x / w * Math.PI * f + seed) + 0.4 * Math.sin(x / w * Math.PI * f * 2.3 + 1))); g.lineTo(w, h); g.fill(); };
  if (noche) { cerro(h * 0.8, 30, '#1a2148', 2); cerro(h * 0.9, 24, '#121733', 3); }
  else { cerro(h * 0.8, 30, '#a8c4b4', 2); cerro(h * 0.9, 24, '#86a892', 3); }
  // árboles redondos en el cerro cercano
  for (let k = 0; k < 9; k++) { const x = (k + 0.5) / 9 * w + (r() - 0.5) * 30, y = h * 0.88 - r() * 10, rr = 14 + r() * 10; g.fillStyle = noche ? '#0f1430' : '#6f9a7d'; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); }
  return textura(c, {repetir: false});
}

// Pelaje naranjo atigrado para el cuerpo del gato (u a lo largo, v alrededor).
export function pelajeGato(seed) {
  const w = 512, h = 128, r = rng(seed), n = fbm(32, 8, 3, r), B = hex('#f39a45'), O = hex('#c9612b'), C = hex('#ffe2bd');
  return textura(pintar(w, h, (x, y) => {
    const u = x / w, v = y / h;
    const raya = Math.pow(Math.max(0, Math.sin(u * Math.PI * 2 * 11 + Math.sin(v * Math.PI * 2) * 0.9 + n(u, v) * 2)), 3);
    const arriba = Math.max(0, Math.cos(v * Math.PI * 2));                // v = 0 lomo, v = 0.5 guata
    let col = mezcla(B, O, raya * ss(-0.1, 0.6, arriba) * 0.85);
    col = mezcla(col, C, ss(0.15, 0.6, -Math.cos(v * Math.PI * 2)) * 0.9);
    return esc(col, 0.94 + 0.1 * n(u * 4 % 1, v));
  }), {repetir: true});
}

// Brillo radial (para halos aditivos) y sombra suave de contacto.
export function brillo() {
  const [c, g] = lienzo(128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return textura(c, {repetir: false});
}
export function sombraSuave() {
  const [c, g] = lienzo(128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return textura(c, {repetir: false});
}
// Fondo detrás del diorama.
export function fondo(modo) {
  const [c, g] = lienzo(512, 1024), gr = g.createLinearGradient(0, 0, 0, 1024);
  if (modo === 'noche') { gr.addColorStop(0, '#12142c'); gr.addColorStop(0.55, '#1d1c3d'); gr.addColorStop(1, '#2c2146'); }
  else { gr.addColorStop(0, '#f8ecdd'); gr.addColorStop(0.6, '#f3ddc9'); gr.addColorStop(1, '#e9c9b4'); }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  return textura(c, {repetir: false});
}

// Escocés mostaza para la manta del sofá: bandas iguales en urdimbre y trama (sett de 128 px), sarga 2/2 e hilos irregulares.
export function escoces(seed, {base = '#cf9327', sombra = '#a8701c', banda = '#23776f', linea = '#f4e6c4', oscura = '#4f2f1c'} = {}) {
  const w = 256, r = rng(seed), hilo = fbm(64, 64, 1, r);
  const B = hex(base), S = hex(sombra), T = hex(banda), Ln = hex(linea), O = hex(oscura);
  const tramos = [[26, B], [3, O], [4, B], [18, T], [4, Ln], [18, T], [4, B], [3, O], [26, S], [4, Ln], [18, B]];   // suma 128
  const col = (p) => { let a = 0; for (const [n, c] of tramos) { a += n; if (p < a) return c; } return B; };
  return textura(pintar(w, w, (x, y) => {
    const urdimbre = (x + y) % 4 < 2, c = urdimbre ? col(x % 128) : col(y % 128);
    const k = (urdimbre ? 1.03 : 0.95) * (0.95 + 0.1 * hilo(x / w, y / w));
    return esc(c, k).map((v) => Math.min(255, v));
  }));
}

// Cojín de terciopelo verde agua con una flor bordada (cuatro pétalos crema y centro dorado). Sin flipY: v = 0 arriba.
export function cojinFlor() {
  const w = 256, [c, g] = lienzo(w);
  const gr = g.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w * 0.72);
  gr.addColorStop(0, '#35a79c'); gr.addColorStop(1, '#23756f');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.save(); g.translate(w / 2, w / 2);
  for (let k = 0; k < 4; k++) {
    g.save(); g.rotate(k * Math.PI / 2 + Math.PI / 4);
    g.fillStyle = '#d9cdb0'; g.beginPath(); g.ellipse(0, -36, 22, 36, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f6eedb'; g.beginPath(); g.ellipse(0, -39, 17, 30, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.fillStyle = '#a8701f'; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8b445'; g.beginPath(); g.arc(-2, -2, 15, 0, Math.PI * 2); g.fill();
  g.restore();
  const t = textura(c, {repetir: false}); t.flipY = false; return t;
}

// Cojín de encaje crema con un corazón rojo bordado al centro. Sin flipY: v = 0 arriba.
export function cojinCorazon() {
  const w = 256, [c, g] = lienzo(w);
  g.fillStyle = '#f3e8d2'; g.fillRect(0, 0, w, w);
  // encaje: anillo de ojales alrededor y una fila de ondas
  g.fillStyle = '#d6c4a2';
  for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 92, w / 2 + Math.sin(a) * 92, 5, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#dccbab'; g.lineWidth = 3;
  for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 110, w / 2 + Math.sin(a) * 110, 7, a - 1.4, a + 1.4); g.stroke(); }
  // corazón: (x^2 + y^2 - 1)^3 - x^2 y^3 <= 0
  const img = g.getImageData(0, 0, w, w), d = img.data, R = hex('#c8323e'), Rd = hex('#86202d'), Rl = hex('#e0545a');
  const dentro = (px, py) => { const x = (px - w / 2) / 48, y = -(py - w / 2 - 6) / 48; return (x * x + y * y - 1) ** 3 - x * x * y * y * y <= 0; };
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    if (!dentro(x, y)) continue;
    const borde = !dentro(x - 4, y) || !dentro(x + 4, y) || !dentro(x, y - 4) || !dentro(x, y + 4);
    const luz = !dentro(x - 9, y - 9) && dentro(x + 3, y + 3);
    const col = borde ? Rd : luz ? Rl : R, i = (y * w + x) * 4;
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2];
  }
  g.putImageData(img, 0, 0);
  const t = textura(c, {repetir: false}); t.flipY = false; return t;
}

// Papel de hojas: fondo crema con ramas de hojas alargadas en dos verdes, en diagonal y sin costura.
export function papelHojas(seed, {base = '#efe6cf', hoja = '#6f9a6a', hojaD = '#4f7a55', tallo = '#5d7f58'} = {}) {
  const w = 512, r = rng(seed), n = fbm(32, 32, 3, r), B = hex(base);
  const c = pintar(w, w, (x, y) => esc(B, 0.97 + 0.05 * n(x / w, y / w)));
  const g = c.getContext('2d');
  const rama = (cx, cy, rot, k) => {
    g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(k, k);
    g.strokeStyle = tallo; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(4, 0, 0, -32); g.stroke();
    for (let i = 0; i < 5; i++) {
      const t = -22 + i * 11, s = i % 2 ? 1 : -1;
      g.save(); g.translate(1.5, t); g.rotate(s * (0.95 - i * 0.06));
      g.fillStyle = i % 2 ? hoja : hojaD; g.beginPath(); g.ellipse(0, -9, 4.2, 10, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,255,240,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -16); g.stroke();
      g.restore();
    }
    g.fillStyle = hoja; g.beginPath(); g.ellipse(0, -36, 4, 8, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  const paso = w / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = i * paso + paso / 2, cy = j * paso + paso / 2 + (i % 2) * paso / 2, rot = ((i + j) % 2 ? 0.5 : -0.5) + (r() - 0.5) * 0.3;
    for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) rama(cx + dx, cy + dy, rot, 1.15);
  }
  return textura(c);
}

// Baldosa de greda: una baldosa cuadrada por celda del lienzo (N x N), cada una con su tono, borde biselado y fragüe crema.
export function baldosa(seed, {N = 4, tonos = ['#c99474', '#c08a6b', '#cf9d7d', '#bb8466', '#c69070'], fragua = '#e6d8c0'} = {}) {
  const w = 512, r = rng(seed), P = w / N, T = tonos.map(hex), F = hex(fragua), n = fbm(16, 16, 4, r), poro = fbm(64, 64, 2, r);
  const tono = Array.from({length: N * N}, () => [T[Math.floor(r() * T.length)], 0.94 + r() * 0.1]);
  const H = new Float32Array(w * w), J = 2;
  const map = pintar(w, w, (x, y) => {
    const i = Math.floor(x / P), j = Math.floor(y / P), fx = x - i * P, fy = y - j * P, d = Math.min(fx, fy, P - 1 - fx, P - 1 - fy);
    const h = d < J ? 0 : Math.min(1, (d - J) / 5); H[y * w + x] = h;
    if (d < J) return esc(F, 0.92 + 0.08 * n(x / w, y / w));
    const [t, k] = tono[j * N + i], u = x / w, v = y / w;
    let c = esc(t, k * (0.9 + 0.16 * n(u, v)) * (0.96 + 0.06 * poro(u, v)));
    if (d < J + 2) c = esc(c, fx < fy ? 1.06 : 0.93);
    return c.map((q) => Math.min(255, q));
  });
  return {map: textura(map), normal: textura(mapaNormal(H, w, w, 2.5), {srgb: false})};
}
