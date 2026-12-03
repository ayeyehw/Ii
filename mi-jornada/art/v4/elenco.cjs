// Elenco en el estilo de la referencia: ~16x24, contorno negro, dos tonos por color, cara chica,
// orejas y manos que asoman, brillo punteado en el pelo. Personajes originales.
// Cada cabeza y cuerpo se escribe como mitad izquierda (9 columnas) que se refleja; las asimetrías van en EDITS.
const P = require("/root/.claude/skills/codixel/core/pixel.js");
const W = 18;
const base = {
  o: [20, 16, 22], e: [20, 16, 22], m: [214, 84, 92], k: [255, 255, 255],
};
const SKIN = { claro: [[252, 222, 170], [232, 182, 132]], medio: [[226, 170, 118], [192, 132, 88]], moreno: [[168, 108, 70], [132, 80, 52]] };
// cuerpo: c/C polera, s/S piel, p/P pantalón, b zapatos
const BODY = [
  "....ooooo",
  "...occccc",
  "..occcccc",
  "..occoccc",
  "..occoccc",
  "..ossoCCC",
  "...oooppp",
  ".....oppo",
  ".....obbo",
  ".....oooo",
];
const mirror = (r) => r + [...r].reverse().join("");
function make(ch) {
  const rows = [...(ch.full ? ch.head : ch.head.map(mirror)), ...(ch.body || BODY).map(mirror)];
  const pal = { ...base, s: ch.skin[0], S: ch.skin[1], ...ch.pal };
  const b = new P.Buf(W, rows.length + 2); b.oy = -2;
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (pal[c]) b.pset(x, y, P.col(pal[c])); }));
  for (const [x, y, c] of ch.edits || []) { if (c === ".") b.pset(x, y, 0); else b.pset(x, y, P.col(pal[c])); }
  return b;
}
const CAST = {};
// 1) La del delantal: tomate alto, flequillo recto
CAST.cajera = {
  skin: SKIN.claro,
  pal: { h: [120, 62, 46], H: [170, 104, 78], c: [242, 236, 222], C: [206, 196, 178], a: [214, 58, 58], A: [160, 36, 44], p: [70, 62, 92], P: [50, 44, 68], b: [34, 26, 32] },
  head: [
    "......ooo",
    ".....ohhh",
    "....oohhh",
    "...ohhhhh",
    "..ohhhhhh",
    "..ohhHhHh",
    ".ohhhhhhh",
    ".ohhhhhhh",
    ".ohsssSSS",
    "osohsesss",
    "osohsesss",
    ".ohsssssm",
    "..oosssss",
    "....ooooo",
  ],
  body: [
    "...oocccc",
    "..occcaaa",
    "..occoaaa",
    "..occoaaa",
    "..ossoAAA",
    "...ooaaaa",
    "....oaaaa",
    ".....oppo",
    ".....obbo",
    ".....oooo",
  ],
  edits: [[9, 11, "m"], [8, 11, "s"], [7, -1, "o"], [8, -2, "o"], [9, -2, "o"], [10, -1, "o"], [8, -1, "h"], [9, -1, "h"]],
};
// 2) El barbón con jockey hacia atrás
CAST.barba = {
  skin: SKIN.medio,
  pal: { h: [60, 40, 34], H: [96, 66, 52], r: [60, 110, 190], R: [40, 74, 140], c: [120, 128, 136], C: [90, 96, 104], p: [92, 82, 70], P: [70, 60, 52], b: [34, 26, 32] },
  head: [
    "....ooooo",
    "...orrrrr",
    "..orrrrrr",
    "..orrRrrr",
    ".oRRRRRRR",
    ".ohhhhhhh",
    ".ohsssSSS",
    "osohsssss",
    "osohsesss",
    "osohsesss",
    ".ohhsssss",
    ".ohhhhhmm",
    "..ohhhhhh",
    "...oooooo",
  ],
  edits: [],
};
// 3) La de anteojos y pelo crespo
CAST.lentes = {
  skin: SKIN.moreno,
  pal: { h: [40, 28, 30], H: [80, 58, 56], g: [240, 240, 250], c: [236, 200, 70], C: [196, 156, 44], p: [60, 80, 120], P: [44, 60, 92], b: [34, 26, 32] },
  head: [
    "...o.ooo.",
    "..ohohhho",
    ".ohhhhhhh",
    "ohhhHhhhH",
    "ohhhhhhhh",
    "ohhhhhhhh",
    "ohhhssSSS",
    "ohhsssssS",
    "ohoooooss",
    "osogegogo",
    "ohoooooss",
    "ohhssssss",
    ".ohoossmm",
    "..o..oooo",
  ],
  edits: [[9, 12, "s"], [8, 12, "m"], [9, 9, "o"], [8, 9, "o"]],
};
// 4) El del flequillo que le tapa un ojo, cara de "ya, ya"
CAST.flequillo = {
  skin: SKIN.claro,
  full: true,
  pal: { h: [44, 40, 58], H: [88, 84, 112], c: [112, 74, 150], C: [84, 52, 116], p: [46, 46, 56], P: [34, 34, 42], b: [34, 26, 32] },
  head: [
    "......oooooo......",
    "....oohhhhhhoo....",
    "...ohhhhhhhhhhho..",
    "..ohhhHhhhhhhhhho.",
    "..ohhhhHHhhhhhhho.",
    ".ohhhhhhhhhhhhhho.",
    ".ohhhhhhhhhhSSSho.",
    "osohhhhhhhsssssoso",
    "osohhhhhhsssessoso",
    "osohhhhsssssessoso",
    ".ohhsssssssssshho.",
    ".ohhsssssseesshho.",
    "..oossssssssssoo..",
    "....oooooooooo....",
  ],
};
module.exports = { CAST, make };
if (require.main === module) {
  const out = process.argv[2] || ".";
  const bufs = Object.entries(CAST).map(([k, ch]) => ({ buf: make(ch), label: k.toUpperCase() }));
  P.save(P.sheet(bufs.map(b => ({ ...b, scale: 8 }))), out + "/elenco.png");
  const row = new P.Buf(bufs.length * 22, 30); row.clear?.(P.rgb(255, 255, 255));
  for (let y = 0; y < 30; y++) for (let x = 0; x < row.w; x++) row.pset(x, y, P.rgb(255, 255, 255));
  bufs.forEach((b, i) => row.sprite ? row.sprite(b.buf, i * 22 + 2, 2) : 0);
  P.save(P.sheet([{ buf: row, label: "1X", scale: 1 }, { buf: row, label: "X4", scale: 4 }]), out + "/elenco-chico.png");
  for (const b of bufs) console.log(b.label, JSON.stringify(P.edgeCheck(b.buf)));
}
