// Pack de personajes propio para la Plaza: chibi 16x20, contorno marcado, calza con casillas de 16 px.
// Todo se arma con formas (elipses) por capas; cada capa trae su contorno, así las uniones quedan marcadas.
const P = require("/root/.claude/skills/codixel/core/pixel.js");
const W = 18, H = 26;
const OUT = [38, 30, 44];
const ell = (cx, cy, rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
const and = (a, b) => (x, y) => a(x, y) && b(x, y);
const or = (...f) => (x, y) => f.some((g) => g(x, y));
const not = (a) => (x, y) => !a(x, y);
function layer(buf, mask, fill, opt = {}) {
  const m = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask(x, y)) m.push([x, y]);
  const inside = new Set(m.map(([x, y]) => x + "," + y));
  if (opt.outline !== false) for (const [x, y] of m) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const k = (x + dx) + "," + (y + dy); if (!inside.has(k)) buf.pset(x + dx, y + dy, P.col(OUT));
  }
  for (const [x, y] of m) buf.pset(x, y, P.col(typeof fill === "function" ? fill(x, y) : fill));
}
// sombra simple: la parte de abajo-derecha de una forma un tono más oscura
const shade = (mask, base, dark, cx, cy) => (x, y) => (mask(x + 1, y + 1) ? base : dark);

// ---------- pelos (por dirección); hx, hy = centro de la cabeza ----------
const fringe = (hx, hy) => (x, y) => y < hy - 1.5 - ((Math.round(x - hx + 0.5) % 3 === 0) ? 1 : 0);
const HAIR = {
  corto: (d, hx, hy) => {
    const cap = ell(hx, hy - 1.3, 6.4, 5.2);
    if (d === "up") return ell(hx, hy - 0.3, 6.3, 5.6);
    if (d === "side") return or(and(cap, (x, y) => y < hy - 1.5 || x < hx - 1.5), ell(hx - 4.5, hy + 0.5, 2, 2.6));
    return or(and(cap, fringe(hx, hy)), ell(hx - 5.6, hy, 1.1, 2.4), ell(hx + 5.6, hy, 1.1, 2.4));
  },
  tomate: (d, hx, hy) => or(HAIR.corto(d, hx, hy), ell(d === "side" ? hx - 2.5 : hx, hy - 6.6, 2.3, 2)),
  largo: (d, hx, hy) => {
    if (d === "up") return or(ell(hx, hy - 0.3, 6.3, 5.6), ell(hx, hy + 3, 5.6, 4));
    if (d === "side") return or(HAIR.corto(d, hx, hy), ell(hx - 3, hy + 2.5, 3.2, 4.5));
    return or(HAIR.corto(d, hx, hy), ell(hx - 5.4, hy + 2.6, 1.6, 4.2), ell(hx + 5.4, hy + 2.6, 1.6, 4.2));
  },
};
// ---------- gorros ----------
const HAT = {
  jockey: (d, hx, hy) => {
    const crown = and(ell(hx, hy - 2.4, 6.2, 4.4), (x, y) => y < hy - 2.2);
    if (d === "side") return or(crown, and(ell(hx + 5.5, hy - 2.6, 3.2, 1.1), (x, y) => x > hx + 2));
    if (d === "up") return crown;
    return or(crown, and(ell(hx, hy - 2.6, 4.6, 1.3), (x, y) => y >= hy - 2.6));
  },
  lana: (d, hx, hy) => or(and(ell(hx, hy - 2, 6.5, 5), (x, y) => y < hy - 1.8), ell(hx, hy - 7.2, 1.5, 1.3)),
};

function draw(look, dir, f) {
  const b = new P.Buf(W, H), pal = look.pal;
  const hx = 8.5, hy = 10 + f.bob, by = 18 + f.bob, fy = 22.6;
  const head = ell(hx, hy, 6, 5.3), body = ell(hx, by, 3.8, 3.3);
  const bodyFill = shade(body, pal.shirt, pal.shirtD);
  const hand = (cx, cy) => layer(b, ell(cx, cy, 1, 0.8), pal.skin, { outline: false });
  if (dir === "side") {
    layer(b, ell(hx - 1.5 + f.lf[0], fy + f.lf[1], 1.8, 1.1), pal.shoeD || pal.shoe);
    layer(b, body, bodyFill);
    layer(b, ell(hx + 1 + f.rf[0], fy + f.rf[1], 1.8, 1.1), pal.shoe);
    if (look.apron) layer(b, and(body, (x, y) => x + 0.5 > hx + 1 && y > by - 2), pal.apron, { outline: false });
    layer(b, ell(hx + f.la * 0.9, by + 0.2, 1.3, 1.9), pal.shirtD); hand(hx + f.la * 0.9, by + 1.6);
  } else {
    layer(b, ell(hx - 2 + f.lf[0], fy + f.lf[1], 1.8, 1.1), pal.shoe);
    layer(b, ell(hx + 2 + f.rf[0], fy + f.rf[1], 1.8, 1.1), pal.shoe);
    const aL = [hx - 4.1, by - 0.2 + f.la], aR = f.wave !== undefined ? [hx + 5.2, by - 4.2 + f.wave] : [hx + 4.1, by - 0.2 + f.ra];
    const arms = () => { layer(b, ell(aL[0], aL[1], 1.3, 1.9), pal.shirtD); layer(b, ell(aR[0], aR[1], 1.3, 1.9), pal.shirtD); };
    if (dir === "up") arms();
    layer(b, body, bodyFill);
    if (look.apron && dir === "down") layer(b, and(body, (x, y) => Math.abs(x + 0.5 - hx) < 2.3 && y > by - 2.4), pal.apron, { outline: false });
    if (dir === "down") { arms(); hand(aL[0], aL[1] + 1.4); hand(aR[0], f.wave !== undefined ? aR[1] - 1.4 : aR[1] + 1.4); }
  }
  layer(b, head, shade(head, pal.skin, pal.skinD));
  const hair = HAIR[look.hair](dir, hx, hy);
  layer(b, hair, shade(hair, pal.hair, pal.hairD));
  const ey = Math.round(hy);
  if (dir === "down") {
    for (const ex of [5, 11]) { b.pset(ex, ey, P.col(OUT)); b.pset(ex, ey + 1, P.col(OUT)); }
    b.pset(4, ey + 2, P.col(pal.blush)); b.pset(12, ey + 2, P.col(pal.blush));
    if (f.mouth === "open") { b.pset(8, ey + 2, P.col([170, 56, 70])); b.pset(8, ey + 3, P.col([170, 56, 70])); }
    else if (f.mouth) { b.pset(8, ey + 2, P.col(OUT)); }
  } else if (dir === "side") {
    b.pset(12, ey, P.col(OUT)); b.pset(12, ey + 1, P.col(OUT)); b.pset(13, ey + 2, P.col(pal.blush));
  }
  if (look.hat && HAT[look.hat]) { const hm = HAT[look.hat](dir, hx, hy); layer(b, hm, shade(hm, pal.hat, pal.hatD)); }
  return b;
}
const WALK = [
  { bob: 0, lf: [0, -1], rf: [0, 0], la: 1, ra: -1 },
  { bob: -1, lf: [0, 0], rf: [0, 0], la: 0, ra: 0 },
  { bob: 0, lf: [0, 0], rf: [0, -1], la: -1, ra: 1 },
  { bob: -1, lf: [0, 0], rf: [0, 0], la: 0, ra: 0 },
];
const WALK_SIDE = [
  { bob: 0, lf: [-1, 0], rf: [1, 0], la: 1, ra: -1 },
  { bob: -1, lf: [0, -1], rf: [0, 0], la: 0, ra: 0 },
  { bob: 0, lf: [1, 0], rf: [-1, 0], la: -1, ra: 1 },
  { bob: -1, lf: [0, 0], rf: [0, -1], la: 0, ra: 0 },
];
const IDLE = [{ bob: 0, lf: [0, 0], rf: [0, 0], la: 0, ra: 0 }, { bob: 0, lf: [0, 0], rf: [0, 0], la: 0, ra: 0, breath: 1 }];
const WAVE = [{ bob: 0, lf: [0, 0], rf: [0, 0], la: 0, ra: 0, wave: 0, mouth: "open" }, { bob: 0, lf: [0, 0], rf: [0, 0], la: 0, ra: 0, wave: -1, mouth: "open" }];
const LOOKS = {
  cajera: { hair: "tomate", hat: null, apron: true, pal: { skin: [252, 220, 184], skinD: [226, 182, 146], blush: [240, 150, 150], hair: [126, 66, 48], hairD: [92, 46, 36], shirt: [246, 242, 232], shirtD: [206, 198, 186], apron: [212, 58, 60], shoe: [60, 50, 66] } },
  jockey: { hair: "corto", hat: "jockey", pal: { skin: [222, 168, 120], skinD: [190, 134, 94], blush: [214, 120, 110], hair: [44, 36, 40], hairD: [30, 24, 28], shirt: [90, 160, 110], shirtD: [64, 122, 84], hat: [214, 58, 60], hatD: [160, 36, 46], shoe: [60, 50, 66] } },
  largo: { hair: "largo", hat: "lana", pal: { skin: [252, 220, 184], skinD: [226, 182, 146], blush: [240, 150, 150], hair: [230, 180, 90], hairD: [196, 140, 62], shirt: [120, 120, 200], shirtD: [88, 88, 160], hat: [240, 200, 80], hatD: [200, 150, 50], shoe: [60, 50, 66] } },
};
module.exports = { draw, LOOKS, WALK, WALK_SIDE, IDLE, WAVE };
if (require.main === module) {
  const out = process.argv[2] || ".";
  const items = [], gifs = [];
  for (const [name, look] of Object.entries(LOOKS)) {
    for (const [dir, seq] of [["down", WALK], ["side", WALK_SIDE], ["up", WALK]]) seq.forEach((f, i) => items.push({ buf: draw(look, dir, f), label: (dir + (i + 1)).toUpperCase() }));
    WAVE.forEach((f) => items.push({ buf: draw(look, "down", f), label: "SALUDA" }));
  }
  const bg = (b) => { const o = new P.Buf(b.w, b.h); for (let i = 0; i < o.px.length; i++) o.px[i] = (b.px[i] >>> 24) ? b.px[i] : P.rgb(99, 171, 63); return o; };
  P.save(P.sheet(items.map((it) => ({ ...it, buf: bg(it.buf), scale: 6 })), { cols: 14 }), out + "/pack.png");
}
