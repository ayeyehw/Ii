// Un personaje original. Reglas medidas de las referencias: 20x30, cabeza ~ mitad del alto, colores planos,
// contorno oscuro de 1 px (café, no negro puro), cara mínima, sin cuello, pelo como una masa.
// Se dibuja la mitad izquierda, se refleja, y después se agregan las asimetrías a mano.
const P = require("/root/.claude/skills/codixel/core/pixel.js");
const PAL = {
  o: [44, 20, 26], h: [96, 54, 40], H: [134, 82, 56],
  s: [248, 200, 146], S: [218, 158, 112], e: [44, 20, 26],
  w: [242, 234, 216], a: [232, 170, 58], A: [190, 124, 40],
  p: [66, 58, 88], b: [34, 22, 28],
};
const HALF = [
  "......oooo", // 0
  "....oohhhh",
  "...ohhhhhh",
  "..ohhhhhhh",
  "..ohhhhhhh",
  ".ohhhhhhhh", // 5
  ".ohhhhhhhh",
  ".ohhhhhhhh",
  ".ohhhSShhS",
  ".ohhSsssSs",
  ".ohhssssss", // 10
  ".ohhsssess",
  ".ohhsssess",
  ".ohhssssss",
  "..ohosssss",
  "...ooooooo", // 15
  "...owwwwww",
  "..owwwwaaa",
  "..owwowaaa",
  "..owwowaaa",
  "..owwoAAAA", // 20 cintura
  "..owwoaaaa",
  "..ossoaaaa",
  "..ossoaaaa",
  "...ooaaaaa",
  "......oppo", // 25
  "......oppo",
  "......oppo",
  ".....obbbo",
  ".....obbbo",
  "......ooo.",
];
// Asimetrías: [x, y, color]
const EDITS = [
  [10, 13, "e"], [11, 13, "e"],                 // boca chica, corrida a la derecha
  [13, 0, "h"], [12, -1, "o"], [13, -1, "h"], [14, -1, "o"], [13, -2, "o"], // mechón parado
  [9, 8, "h"], [10, 8, "h"], [10, 9, "h"],      // un mechón que cae sobre la frente
  [4, 24, "o"], [15, 24, "o"], [5, 24, "o"], [14, 24, "o"], // falda del delantal
];
function build() {
  const rows = HALF.map(r => r + [...r].reverse().join(""));
  const b = new P.Buf(20, 33); b.oy = -2;
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (PAL[c]) b.pset(x, y, P.col(PAL[c])); }));
  for (const [x, y, c] of EDITS) b.pset(x, y, P.col(PAL[c]));
  return b;
}
module.exports = { PAL, build };
if (require.main === module) {
  const out = process.argv[2] || ".", s = build();
  P.save(s, out + "/uno-1x.png");
  const items = [{ buf: s, label: "1X", scale: 1 }, { buf: s, label: "X4", scale: 4 }, { buf: s, label: "ZOOM", scale: 12 }];
  if (process.argv[3]) items.push({ buf: P.load(process.argv[3]), label: "REF", scale: 12 });
  P.save(P.sheet(items), out + "/uno.png");
  console.log(JSON.stringify(P.edgeCheck(s)));
}
