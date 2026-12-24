// Convierte las piezas de public/jornada/plaza-cristal.mjs en imágenes para el CSS y escribe public/jornada/plaza-cristal.css.
//   node art/ui/cristal.mjs
import {writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import * as K from '../../public/jornada/plaza-cristal.mjs';

// ---- lienzo mínimo y PNG ----
const rgba = (c) => { let m = /^#(..)(..)(..)$/.exec(c); if (m) return [1, 2, 3].map((i) => parseInt(m[i], 16)).concat(1); m = /rgba?\(([^)]+)\)/.exec(c)[1].split(',').map(Number); return [m[0], m[1], m[2], m[3] ?? 1]; };
function lienzo(w, h) {
  const d = new Float64Array(w * h * 4);
  return {w, h, d, pinta(piezas, ox = 0, oy = 0) {
    for (const [x, y, a, b, c] of piezas) { const [r, g, z, al] = rgba(c); for (let j = y + oy; j < y + oy + b; j++) for (let i = x + ox; i < x + ox + a; i++) { if (i < 0 || j < 0 || i >= w || j >= h) continue; const k = (j * w + i) * 4, A = d[k + 3], N = al + A * (1 - al); if (!N) continue; for (const [q, v] of [[0, r], [1, g], [2, z]]) d[k + q] = (v * al + d[k + q] * A * (1 - al)) / N; d[k + 3] = N; } }
    return this;
  }};
}
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const trozo = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + d.length + 4); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), 8 + d.length); return o; };
function png({w, h, d}) {
  const f = Buffer.alloc(h * (w * 4 + 1));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, o = j * (w * 4 + 1) + 1 + i * 4; for (let q = 0; q < 3; q++) f[o + q] = Math.round(d[k + q]); f[o + 3] = Math.round(d[k + 3] * 255); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ih), trozo('IDAT', deflateSync(f, {level: 9})), trozo('IEND', Buffer.alloc(0))]);
}
// los marcos van como dibujo de líneas (SVG): quedan nítidos en cualquier pantalla
function svg(w, h, piezas) {
  const grupos = [];
  for (const [x, y, a, b, c] of piezas) { if (a <= 0 || b <= 0) continue; const g = grupos.at(-1), d = `M${x} ${y}h${a}v${b}h-${a}z`; if (g?.c === c) g.d += d; else grupos.push({c, d}); }
  const tinta = (c) => { const [r, g, b, a] = rgba(c); return `fill='#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}'${a < 1 ? ` fill-opacity='${a}'` : ''}`; };
  const t = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' shape-rendering='crispEdges'>${grupos.map((g) => `<path ${tinta(g.c)} d='${g.d}'/>`).join('')}</svg>`;
  return `url("data:image/svg+xml,${t.replace(/[<>#%]/g, (c) => encodeURIComponent(c))}")`;
}
const url = (l) => `url("data:image/png;base64,${png(l).toString('base64')}")`;
const pieza = (w, h, p) => url(lienzo(w, h).pinta(p));

// ---- fondos ----
// luz que baja desde arriba: franjas planas mezcladas con punteado
function luz() {
  const w = 4, h = 64, l = lienzo(w, h), cols = ['rgba(110,122,190,.30)', 'rgba(104,116,182,.22)', 'rgba(98,110,174,.15)', 'rgba(92,104,166,.09)', 'rgba(88,100,160,.04)'], cortes = [0, 9, 20, 33, 48, 64];
  for (let k = 0; k < 5; k++) l.pinta([[0, cortes[k], w, cortes[k + 1] - cortes[k], cols[k]]]);
  // el punteado se pinta encima con la diferencia entre franja y franja
  for (let k = 0; k < 4; k++) { const y = cortes[k + 1]; for (let i = 0; i < w; i += 2) l.pinta([[i, y, 1, 1, 'rgba(110,122,190,.07)'], [i + 1, y + 1, 1, 1, i % 4 ? 'rgba(110,122,190,.0)' : 'rgba(110,122,190,.07)']]); }
  return url(l);
}
// reflejo del vidrio: tres tajos diagonales
function reflejo() {
  const w = 120, h = 90, l = lienzo(w, h);
  for (const [x0, an, a] of [[30, 16, 0.05], [50, 4, 0.045], [74, 26, 0.028]]) for (let y = 0; y < h; y++) { const x = x0 + h - y - 40, f = y < 54 ? 1 : y < 72 ? 0.6 : 0.3; l.pinta([[x, y, an, 1, `rgba(214,222,255,${(a * f).toFixed(3)})`]]); }
  return url(l);
}
const filig = (r, a) => pieza(2 * r + 1, 2 * r + 1, K.filigrana(r, a));

const V = {
  marco: svg(28, 28, K.ventana(28, 28)),
  ...Object.fromEntries(['normal', 'viva', 'lista', 'tenue', 'azul'].map((t) => ['fila-' + t, svg(12, 12, K.fila(12, 12, t))])),
  ...Object.fromEntries(['oscuro', 'claro', 'vivo', 'rojo', 'apagado'].map((t) => ['btn-' + t, svg(12, 12, K.boton(12, 12, t))])),
  casilla: svg(12, 12, K.casilla(12, 12)),
  borde: svg(8, 8, K.borde(8, 8)), 'borde-vivo': svg(8, 8, K.borde(8, 8, true)),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((q) => ['q' + q, pieza(4, 24, K.luzQ(4, 24, q))])),
  rombo: svg(5, 5, K.rombo(2, 2, 2, K.CR.claro, K.CR.chispa)),
  punto: svg(3, 3, K.romboLleno(1, 1, 1, K.CR.oro)),
  estrella: svg(8, 7, K.estrella(0, 0)),
  cruz: svg(7, 7, K.cruz(0, 0)),
  luz: luz(), reflejo: reflejo(), filigrana: filig(44, 0.13),
};
const css = `/* Hecho por art/ui/cristal.mjs a partir de plaza-cristal.mjs: no se edita a mano. Un punto de la interfaz = --p. */
:root{
${Object.entries(V).map(([k, v]) => `--cr-${k}:${v};`).join('\n')}
${Object.entries(K.CR).map(([k, v]) => `--c-${k}:${v};`).join('')}
${K.COLOR_Q.map((v, k) => `--q-${k}:${v};--s-${k}:${K.TONO[k][0]};`).join('')}
}
`;
writeFileSync(new URL('../../public/jornada/plaza-cristal.css', import.meta.url), css);
console.log(css.length, 'letras');
