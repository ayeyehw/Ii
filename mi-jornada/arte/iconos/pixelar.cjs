const P = require('/root/.claude/skills/codixel/core/pixel.js'), fs = require('fs'), path = require('path');
const dir = process.argv[2], N = +(process.argv[3] || 30), CUB = +(process.argv[4] || 0.3);
const claves = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4));
const TINTA = [74, 46, 66, 255], LUZ = [122, 74, 92, 255];
// reduce: una celda es sólida si la cubre más de CUB, y su color es el promedio de lo que la cubre (así las patas finas no se pierden)
function reducir(b, w, h) {
  const o = new P.Buf(w, h), sx = b.w / w, sy = b.h / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 0, r = 0, g = 0, bl = 0, n = 0;
    for (let j = Math.floor(y * sy); j < Math.floor((y + 1) * sy); j++) for (let i = Math.floor(x * sx); i < Math.floor((x + 1) * sx); i++) {
      const v = b.px[j * b.w + i]; n++; if (!v) continue; const c = P.unpack(v); if (c[3] !== undefined && c[3] < 40) continue; a++; r += c[0]; g += c[1]; bl += c[2];
    }
    if (a / n > CUB) o.pset(x, y, [Math.round(r / a), Math.round(g / a), Math.round(bl / a), 255]);
  }
  return o;
}
// un poco más de color y contraste: en chico los tonos se lavan
function viva(b) {
  const o = new P.Buf(b.w, b.h);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const v = b.px[y * b.w + x]; if (!v) continue; const c = P.unpack(v);
    let [h, s, l] = P.toHsl(c); s = Math.min(1, s * 1.18); l = Math.max(0, Math.min(1, 0.5 + (l - 0.5) * 1.12));
    const k = P.hsl(h, s, l); o.pset(x, y, [k[0], k[1], k[2], 255]); }
  return o;
}
const out = [];
for (const k of claves) {
  const b = P.trim(P.load(path.join(dir, k + '.png')), 0);
  const w = b.w >= b.h ? N : Math.round(N * b.w / b.h), h = b.w >= b.h ? Math.round(N * b.h / b.w) : N;
  let q = viva(reducir(b, w, h));
  q = P.quantize(q, 11).buf;
  q = P.cleanup(q, {tol: 18});
  q = P.selout(q, LUZ, TINTA, {dir: [-1, -1]});
  out.push({k, buf: q});
  P.save(q, path.join(dir, '..', 'px', k + '.png'));
}
P.save(P.sheet(out.map((o) => ({buf: o.buf, label: o.k.slice(0, 10)})), {cols: 6, scale: 5}), path.join(dir, '..', 'hoja.png'));
