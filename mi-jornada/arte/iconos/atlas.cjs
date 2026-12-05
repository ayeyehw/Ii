const P = require('/root/.claude/skills/codixel/core/pixel.js'), fs = require('fs'), path = require('path');
const dir = process.argv[2], sal = process.argv[3];
const ks = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)).sort();
const bufs = ks.map((k) => P.load(path.join(dir, k + '.png')));
const W = 256; let x = 0, y = 0, fila = 0; const rects = {};
for (let i = 0; i < ks.length; i++) { const b = bufs[i]; if (x + b.w > W) { x = 0; y += fila + 1; fila = 0; } rects[ks[i]] = [x, y, b.w, b.h]; x += b.w + 1; fila = Math.max(fila, b.h); }
const A = new P.Buf(W, y + fila);
for (let i = 0; i < ks.length; i++) { const [rx, ry] = rects[ks[i]]; const b = bufs[i]; for (let j = 0; j < b.h; j++) for (let k = 0; k < b.w; k++) { const v = b.px[j * b.w + k]; if (v) A.px[(ry + j) * W + rx + k] = v; } }
P.save(A, path.join(sal, 'iconos.png')); fs.writeFileSync(path.join(sal, 'iconos.json'), JSON.stringify(rects));
console.log(A.w, A.h, Object.keys(rects).length, Math.max(...Object.values(rects).map((r) => Math.max(r[2], r[3]))));
