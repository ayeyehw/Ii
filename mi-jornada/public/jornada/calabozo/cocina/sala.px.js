pal({ k: "#1d1724", x: "#2a2433", X: "#3a3346", e: "#fff8ea", E: "#d9d2c4", q: "#fff3c4", Q: "#e8f4ff",
  c: "#e6d9bb", C: "#cdbf9d", D: "#b3a47f", t: "#8fbcb0", T: "#6c9a8f",
  m: "#b9d4c4", M: "#9bbcab", n: "#7f9d8e", N: "#5f7d70",
  w: "#c98f5a", W: "#9c6a3e", v: "#6e4628",
  g: "#d7dbe2", G: "#a9afbd", s: "#8a93a8", S: "#5d657a",
  f: "#f2f1ea", F: "#c9c8c0", r: "#d9574a", R: "#a63a37", b: "#7a4a2e", B: "#4d2c1c",
  o: "#9cc957", O: "#5f8f3a", y: "#f2c14e", l: "#7fb7e0", L: "#4f86b5", h: "#6fd36a" })
ramps("DCc", "NnMm", "vWw", "SsGg", "FfE", "BbR")
const W = 384, H = 224, T = 48;
scene("cocina", { w: W, h: H, bg: "x" },
  // piso de linóleo: baldosas de 16 crema, una de cada tantas verde menta; juntas finas
  (c) => {
    for (let y = T; y < H - 16; y += 16) for (let x = 16; x < W - 16; x += 16) {
      const i = x / 16, j = (y - T) / 16, verde = (i + j) % 2 === 0 && ((i * 7 + j * 13) % 11 === 0);
      c.rect(x, y, 16, 16, verde ? "t" : (i + j) % 2 ? "c" : "C");
      c.hline(x, y + 15, 16, verde ? "T" : "D"); c.vline(x + 15, y, 16, verde ? "T" : "D");
    }
    // mancha de café vieja cerca de la cafetera y marcas de sillas
    c.ellipse(70, 70, 7, 2, "D"); c.ellipse(72, 70, 3, 1, "b");
    c.hline(300, 150, 6, "D"); c.hline(302, 154, 6, "D");
    // sombra al pie del mueble
    c.rect(16, T, W - 32, 3, "D"); c.dither(16, T + 3, W - 32, 3, "D", ".", 0.5);
  },
  // muro de arriba: azulejo menta con junta, muebles altos de madera, mesón con cosas
  (c) => {
    c.rect(0, 0, W, 8, "x"); c.rect(0, 8, W, T - 8, "m");
    for (let y = 8; y < T; y += 6) c.hline(16, y, W - 32, "M");
    for (let y = 8, r = 0; y < T; y += 6, r++) for (let x = 16 + (r % 2) * 4; x < W - 16; x += 8) c.vline(x, y, 6, "M");
    // muebles altos (dejan el centro libre para la puerta)
    for (const [x0, x1] of [[16, 168], [216, 300]]) { c.rect(x0, 8, x1 - x0, 14, "w"); c.hline(x0, 21, x1 - x0, "v"); c.hline(x0, 8, x1 - x0, "W");
      for (let x = x0; x < x1; x += 19) { c.vline(x, 9, 12, "W"); c.rect(x + (x % 2 ? 14 : 3), 15, 2, 3, "G"); } }
    // mesón
    for (const [x0, x1] of [[16, 168], [216, 300]]) { c.rect(x0, 38, x1 - x0, 10, "w"); c.rect(x0, 36, x1 - x0, 3, "g"); c.hline(x0, 38, x1 - x0, "G"); c.hline(x0, 47, x1 - x0, "v");
      for (let x = x0; x < x1; x += 19) { c.vline(x, 39, 8, "W"); c.rect(x + 8, 41, 3, 1, "S"); } }
    // cafetera
    c.rect(40, 22, 14, 14, "S"); c.rect(41, 23, 12, 4, "x"); c.rect(43, 28, 8, 7, "s"); c.rect(44, 30, 6, 5, "b"); c.px(42, 24, "h"); c.rect(39, 35, 16, 1, "x");
    // hervidor y frutero
    c.rect(78, 28, 9, 8, "r"); c.rect(80, 26, 5, 2, "R"); c.px(88, 30, "r"); c.px(89, 29, "r");
    c.ellipse(120, 34, 8, 2, "W"); c.circ(116, 31, 2, "y"); c.circ(121, 30, 2, "r"); c.circ(125, 32, 2, "o");
    // lavaplatos con llave
    c.rect(236, 35, 30, 3, "S"); c.rect(238, 36, 26, 1, "x"); c.vline(251, 26, 9, "s"); c.hline(251, 26, 5, "s"); c.px(256, 27, "l");
    // tazas colgando de ganchos (las que no se escaparon)
    for (const [x, col] of [[140, "r"], [148, "l"], [156, "e"]]) { c.px(x + 2, 23, "S"); c.rect(x, 24, 5, 5, col); c.px(x + 5, 25, col); }
    // refrigerador en la esquina, con notas pegadas
    c.rect(312, 2, 44, 46, "f"); c.rect(352, 2, 4, 46, "F"); c.hline(312, 20, 40, "F"); c.rect(316, 10, 2, 7, "G"); c.rect(316, 24, 2, 10, "G");
    c.rect(326, 6, 7, 6, "y"); c.hline(327, 8, 5, "W"); c.rect(336, 26, 6, 7, "l"); c.hline(337, 28, 4, "L"); c.rect(325, 28, 6, 5, "e"); c.hline(326, 30, 4, "r");
    c.rect(356, 8, 12, 40, "m"); // el muro sigue detrás
    // fluorescentes en el techo
    for (const x of [96, 288]) { c.rect(x - 18, 2, 36, 4, "S"); c.rect(x - 16, 3, 32, 2, "Q"); }
  },
  // costados y abajo: muro de azulejo visto de canto
  (c) => {
    for (const x0 of [0, W - 16]) { c.rect(x0, 8, 16, H - 8, "n"); for (let y = 8; y < H; y += 8) c.hline(x0, y, 16, "N"); c.vline(x0 === 0 ? 15 : x0, 8, H - 8, "N"); }
    c.rect(0, H - 16, W, 16, "n"); c.hline(0, H - 16, W, "N"); for (let x = 4; x < W; x += 8) c.vline(x, H - 15, 15, "N");
    c.rect(0, 0, W, 2, "k");
  });
