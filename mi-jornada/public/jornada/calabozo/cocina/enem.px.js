pal({ k: "#1d1724", x: "#2a2433", e: "#fff8ea", E: "#d9d2c4", q: "#ffe9a0",
  r: "#d9574a", R: "#a63a37", P: "#ef8a6e",
  b: "#7a4a2e", B: "#4d2c1c",
  o: "#9cc957", O: "#5f8f3a", u: "#3f6630",
  l: "#7fb7e0", L: "#4f86b5", p: "#d8e6e8", Q: "#a9c0c4",
  y: "#f2c14e", Y: "#c48a2b", s: "#b8bfcc", S: "#7d8597",
  f: "#eeeadf", F: "#c3bfb2", g: "#6fd36a", G: "#2f5a3a", h: "#8a8f9c" })
ramps("BbP", "uOo", "LlP", "YyP", "SsE", "FfE", "RrP")

// frames: 0-3 andar, 4-5 se prepara, 6-9 muere. Mira a la derecha, pies en y = 29.
const legs = (c, x1, x2, y, f, col = "x") => { const a = f % 2; c.rect(x1, y + (a ? 0 : 1), 2, a ? 3 : 2, col); c.rect(x2, y + (a ? 1 : 0), 2, a ? 2 : 3, col); };

anim("e_taza", { w: 30, h: 30, frames: 10, fps: 8, outline: "k" }, (c) => {
  const f = c.frame;
  if (f < 6) {
    const bob = f % 2, y = 11 + bob;
    legs(c, 11, 17, 25, f); // patitas
    c.rect(8, y, 14, 14, "r"); c.rect(19, y + 1, 3, 13, "R"); c.rect(8, y + 1, 2, 12, "P");
    c.rect(8, y + 13, 14, 1, "R");
    c.rect(9, y, 12, 2, "b"); c.rect(9, y, 12, 1, "B");               // café adentro
    c.ring(5, y + 6, 3, "r"); c.px(5, y + 6, "."); c.rect(4, y + 5, 3, 3, "_"); c.vline(2, y + 5, 3, "R"); // asa
    c.rect(15, y + 5, 2, 2, "x"); c.rect(19, y + 5, 2, 2, "x"); c.px(15, y + 5, "e"); c.px(19, y + 5, "e"); // ojos
    c.rect(16, y + 9, 4, 1, "x"); c.px(17, y + 10, "R");               // boca
    if (f >= 4) { c.rect(14, y + 3, 4, 1, "x"); c.rect(18, y + 3, 4, 1, "x"); } // cejas de enojo
    for (let i = 0; i < 2; i++) { const s = (f + i * 2) % 4; c.px(12 + i * 5 + (s % 2), y - 3 - s, "e"); c.px(12 + i * 5 + ((s + 1) % 2), y - 4 - s, "E"); } // vapor
  } else {
    const k = f - 6;
    c.ellipse(15, 28, 4 + k * 2, 1, "b"); if (k > 0) c.ellipse(15, 28, 2 + k * 2, 1, "B", true);
    if (k < 2) { c.rect(9 + k * 2, 16 + k * 4, 12, 10 - k * 3, "r"); c.rect(18 + k * 2, 17 + k * 4, 3, 9 - k * 3, "R"); c.line(13, 16 + k * 4, 16, 22, "x"); }
    else { c.rect(6, 25, 4, 3, "r"); c.rect(21, 24, 3, 4, "R"); c.rect(13 + k, 26, 3, 2, "r"); c.px(11, 22 - k, "P"); }
  }
});

anim("e_tupper", { w: 30, h: 30, frames: 10, fps: 6, outline: "k" }, (c) => {
  const f = c.frame;
  if (f < 6) {
    const sq = f % 2, top = 15 + sq, w = 20 + sq * 2, x0 = 5 - sq;
    c.rect(x0, top + 1, w, 29 - top - 1, "p"); c.rect(x0, top + 1, 2, 29 - top - 1, "e"); c.rect(x0 + w - 3, top + 1, 3, 29 - top - 1, "Q");
    c.rect(x0 + 2, top + 5, w - 5, 29 - top - 6, "O"); c.rect(x0 + 3, top + 5, w - 8, 2, "o"); c.px(x0 + 6, top + 8, "o"); c.px(x0 + 12, top + 9, "u"); c.px(x0 + 9, top + 11, "u"); // moho adentro
    const abre = (f % 4 === 1 || f % 4 === 2) ? 2 : 1;
    c.poly([x0 - 1, top + 1, x0 + w + 1, top + 1 - abre * 2, x0 + w + 1, top - 1 - abre * 2, x0 - 1, top - 1], "l"); c.poly([x0 - 1, top - 1, x0 + w + 1, top - 1 - abre * 2, x0 + w + 1, top - 2 - abre * 2, x0 - 1, top - 2], "L");
    c.rect(x0 + w - 6, top - 2 * abre + 1, 5, 2 * abre, "x"); c.px(x0 + w - 5, top - 2 * abre + 1 + (abre - 1), "q"); c.px(x0 + w - 3, top - 2 * abre + 1 + (abre - 1), "q"); // ojos en la rendija
    c.px(x0 + 4, top + 1, "o"); c.px(x0 + 5, top + 2, "o"); c.px(x0 + 10, top, "o"); c.vline(x0 + 10, top, 3, "o"); c.px(x0 + 10, top + 3, "O"); // moho que se sale
    if (f >= 4) { c.px(x0 + 2, top - 3, "o"); c.px(x0 + 16, top - 5, "o"); }
  } else {
    const k = f - 6;
    c.ellipse(15, 27, 6 + k * 2, 2, "O"); c.ellipse(15, 27, 3 + k, 1, "o");
    if (k < 3) { c.rect(7, 21 + k, 16, 6 - k, "p"); c.rect(20, 21 + k, 3, 6 - k, "Q"); }
    c.rect(4 + k * 3, 12 - k * 4, 12, 2, "l"); c.rect(4 + k * 3, 14 - k * 4, 12, 1, "L"); // la tapa sale volando
    if (k > 0) { c.px(6 - k, 20 - k * 2, "o"); c.px(24 + k, 19 - k * 2, "o"); c.px(15, 16 - k * 3, "O"); }
  }
});

anim("e_lata", { w: 30, h: 30, frames: 10, fps: 10, outline: "k" }, (c) => {
  const f = c.frame;
  if (f < 6) {
    const prep = f >= 4, sx = prep ? (f === 4 ? -1 : 1) : 0, hop = prep ? 0 : [0, 2, 3, 1][f], y = 7 - hop + 3, X = 10 + sx;
    if (!prep) legs(c, 12, 16, 26 - hop, f); else { c.rect(12, 26, 2, 3, "x"); c.rect(16, 26, 2, 3, "x"); }
    c.rect(X, y, 10, 17, prep && f === 5 ? "r" : "y"); c.rect(X + 7, y + 1, 3, 15, prep && f === 5 ? "R" : "Y"); c.rect(X, y + 1, 1, 15, "P");
    c.rect(X, y, 10, 2, "s"); c.rect(X + 1, y - 1, 8, 1, "S"); c.px(X + 4, y - 2, "S"); c.px(X + 5, y - 2, "s"); // tapa y anilla
    c.rect(X, y + 16, 10, 1, "S");
    c.rect(X, y + 8, 10, 4, "r"); c.line(X + 1, y + 11, X + 7, y + 9, "e"); // etiqueta
    c.rect(X + 4, y + 4, 2, 2, "x"); c.rect(X + 7, y + 4, 2, 2, "x"); c.line(X + 3, y + 3, X + 5, y + 4, "x"); c.line(X + 9, y + 3, X + 7, y + 4, "x"); // ceño
    c.rect(X + 5, y + 7, 3, 1, "x");
    if (prep) for (let i = 0; i < 3; i++) c.px(X + 2 + i * 3 + (f % 2), y - 3 - (i % 2) * 2, "e"); // burbujas
  } else {
    const k = f - 6;
    if (k < 2) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, d = 5 + k * 5; c.circ(Math.round(15 + Math.cos(a) * d), Math.round(16 + Math.sin(a) * d * 0.8), 2 - k, i % 2 ? "e" : "q"); } c.rect(11, 12, 8, 14, "y"); }
    else { c.rect(10, 24, 10, 4, "y"); c.rect(10, 24, 10, 1, "s"); c.rect(17, 25, 3, 3, "Y"); c.line(12, 26, 16, 25, "r"); if (k === 2) { c.px(8, 18, "e"); c.px(22, 17, "e"); c.px(15, 14, "e"); } }
  }
});

anim("e_micro", { w: 30, h: 30, frames: 10, fps: 6, outline: "k" }, (c) => {
  const f = c.frame;
  if (f < 6) {
    const prep = f >= 4, bob = prep ? 0 : f % 2, y = 9 + bob;
    legs(c, 7, 20, 25, prep ? 0 : f, "h");
    c.rect(2, y, 26, 16, "f"); c.rect(2, y, 26, 2, "e"); c.rect(25, y + 2, 3, 14, "F"); c.rect(2, y + 15, 26, 1, "F");
    // ventana con cara
    c.rect(4, y + 3, 15, 10, prep ? "q" : "x"); c.rect(4, y + 3, 15, 1, prep ? "e" : "G");
    if (prep) { c.circ(9, y + 9, 2, "e"); c.circ(14, y + 8, 2, "e"); c.px(11, y + 11, "y"); c.rect(6, y + 5, 2, 2, "x"); c.rect(15, y + 5, 2, 2, "x"); }
    else { c.rect(8, y + 6, 2, 2, "g"); c.rect(13, y + 6, 2, 2, "g"); c.rect(9, y + 10, 5, 1, "g"); }
    // panel
    c.rect(20, y + 3, 4, 3, "G"); c.px(21, y + 4, "g"); c.px(22, y + 4, f % 2 ? "g" : "G");
    for (let i = 0; i < 3; i++) { c.rect(20, y + 7 + i * 2, 1, 1, "S"); c.rect(22, y + 7 + i * 2, 1, 1, "S"); }
    if (prep) { c.rect(19, y + 2, 1, 12, "S"); } // la puerta se abre
  } else {
    const k = f - 6, y = 12 + k;
    c.rect(2, y, 26, 16 - k, "F"); c.rect(4, y + 3, 15, 9 - k, "x"); c.rect(2, y, 26, 1, "f"); c.rect(25, y + 1, 3, 15 - k, "h");
    for (let i = 0; i < 3; i++) c.circ(8 + i * 6 + (k % 2), y - 3 - k * 2 - (i % 2) * 2, 2 + (k > 1 ? 1 : 0), i % 2 ? "h" : "S"); // humo
    if (k < 2) { c.px(23, y + 4, "q"); c.px(6, y - 1, "y"); }
  }
});
