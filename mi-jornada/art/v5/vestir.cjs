// Viste el molde de Eris Esra (16x32, celdas de 48x48) con pelo y ropa propios.
// El cuerpo y la animación son del molde; lo nuestro es la ropa, el pelo y los colores.
const P = require("/root/.claude/skills/codixel/core/pixel.js");
const TPL = process.env.TPL; // carpeta 16x32 del molde (no se sube al repo)
const T = { skin: [250, 243, 232], line: [47, 37, 34], shade: [185, 179, 161], d: [231, 213, 198], blush: [209, 157, 167] };
const eq = (c, k) => ((c & 0xff) === k[0] && ((c >> 8) & 0xff) === k[1] && ((c >> 16) & 0xff) === k[2]);
const rgbOf = (c) => [c & 0xff, (c >> 8) & 0xff, (c >> 16) & 0xff];

// Pelo de frente: se pinta sobre la cabeza; 'o' contorno, 'h' pelo, 'H' brillo, '.' no toca.
const HAIR_FRONT = {
  tomate: { dy: -3, rows: [
    "......oooo......",
    ".....ohhHho.....",
    ".....ohhhho.....",
    "...oohhhhhhoo...",
    "..ohhhhhhhhhho..",
    ".ohhhhHhhhHhhho.",
    ".ohhhhhhhhhhhho.",
    ".ohhhhhhhhhhhho.",
    ".ohhhh.hh.hhhho.",
    ".ohh........hho.",
    ".oh..........ho.",
    ".oh..........ho.",
  ] },
};
function dress(cell, ch) {
  const w = cell.w, h = cell.h, out = new P.Buf(w, h);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : cell.px[y * w + x];
  // caja del personaje
  let top = h, bot = -1, l = w, r = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) >>> 24) { top = Math.min(top, y); bot = Math.max(bot, y); l = Math.min(l, x); r = Math.max(r, x); }
  const cx = Math.round((l + r) / 2);
  const width = (y) => { let a = w, b = -1; for (let x = 0; x < w; x++) if (at(x, y) >>> 24) { a = Math.min(a, x); b = Math.max(b, x); } return b < 0 ? 0 : b - a + 1; };
  let neck = top + 6; for (let y = top + 6; y < top + 14; y++) if (width(y) < width(neck)) neck = y;
  const hip = neck + 9; // el torso del molde mide siempre lo mismo desde el cuello
  let hl0 = w, hr0 = -1; for (let y = top; y <= neck; y++) for (let x = 0; x < w; x++) if (at(x, y) >>> 24) { hl0 = Math.min(hl0, x); hr0 = Math.max(hr0, x); }
  if (process.env.DEBUG) console.log({ top, neck, bot, cx, hl0, hr0 });
  const col = (k) => P.col(ch.pal[k]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y); if (!(c >>> 24)) continue;
    let o = c;
    const lit = eq(c, T.skin) || eq(c, T.d), sh = eq(c, T.shade);
    if (y <= neck) { if (lit) o = col("s"); else if (sh) o = col("S"); else if (eq(c, T.blush)) o = col("blush"); else if (eq(c, T.line)) o = col("o"); }
    else if (y < hip) {
      const dx = Math.abs(x - cx - 0.5), arm = dx > 4.5;
      let k = arm ? (y <= neck + ch.sleeve ? "c" : "s") : "c";
      if (!arm && ch.apron && y >= neck + 2 && dx < 3.5) k = "a";
      if (lit) o = col(k); else if (sh) o = col(k === "s" ? "S" : k.toUpperCase()); else o = col("o");
    } else {
      const shoe = y >= bot - 1;
      if (lit) o = col(shoe ? "b" : "p"); else if (sh) o = col(shoe ? "b" : "P"); else o = col("o");
    }
    out.px[y * w + x] = o;
  }
  // pelo
  const hair = HAIR_FRONT[ch.hair];
  const hl = hl0 - 1;
  hair.rows.forEach((row, j) => [...row].forEach((k, i) => { if (k !== ".") out.pset(hl + i, top + j + hair.dy, col(k === "o" ? "o" : k)); }));
  return out;
}
const CH = {
  cajera: { hair: "tomate", sleeve: 2, apron: true, pal: {
    o: [40, 26, 30], s: [252, 214, 176], S: [214, 160, 128], blush: [232, 130, 130],
    h: [126, 64, 46], H: [178, 108, 76], c: [244, 238, 226], C: [196, 186, 172], a: [212, 56, 60], A: [150, 32, 46],
    p: [66, 60, 96], P: [46, 42, 70], b: [36, 26, 32] } },
};
function frames(sheet, row, n) { const f = []; for (let i = 0; i < n; i++) f.push(P.crop(P.load(TPL + "/" + sheet), i * 48, row * 48, 48, 48)); return f; }
module.exports = { dress, CH, frames };
if (require.main === module) {
  const out = process.argv[2];
  const idle = frames("16x32 Idle-Sheet.png", 0, 4), walk = frames("16x32 Walk-Sheet.png", 0, 4);
  const ch = CH.cajera;
  const di = idle.map((f) => dress(f, ch)), dw = walk.map((f) => dress(f, ch));
  const items = [...idle.map((b, i) => ({ buf: b, label: "MOLDE" })), ...di.map((b, i) => ({ buf: b, label: "ESPERA " + (i + 1) })), ...dw.map((b, i) => ({ buf: b, label: "CAMINA " + (i + 1) }))];
  const light = (b) => { const o = new P.Buf(b.w, b.h); for (let i = 0; i < o.px.length; i++) o.px[i] = (b.px[i] >>> 24) ? b.px[i] : P.rgb(226, 222, 212); return o; };
  require("fs").writeFileSync(out + "/camina.gif", P.gif(dw.map((b) => light(P.crop(b, 8, 14, 32, 34))), { delay: 160, scale: 8 }));
  P.save(P.sheet(items.map((it) => ({ ...it, buf: light(P.crop(it.buf, 8, 14, 32, 34)), scale: 6 })), { cols: 4 }), out + "/prueba.png");
  
}
