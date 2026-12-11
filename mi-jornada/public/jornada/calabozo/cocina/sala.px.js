pal({ k: "#1d1724", x: "#2a2433", X: "#3a3346", e: "#fff8ea", E: "#e9dcc4", q: "#fff3c4", Q: "#ffd98a",
  // piso: damero crema y terracota cálido
  a: "#f3e2bd", A: "#e6cf9f", z: "#d9b57f", c: "#ebbd8f", C: "#d6a073", D: "#a8683f",
  // muro: amarillo mantequilla, zócalo de madera
  m: "#f6e2a6", M: "#e8cc86", n: "#d4b06a", N: "#b48d4f",
  w: "#c98f5a", W: "#9c6a3e", v: "#6e4628", V: "#4e301c",
  g: "#e5e1d6", G: "#bdb7a8", s: "#8a93a8", S: "#5d657a",
  f: "#f4f2ea", F: "#cfcbbf", r: "#d9574a", R: "#a63a37", b: "#7a4a2e", B: "#4d2c1c",
  o: "#8fc35a", O: "#5d9441", u: "#3e6b34", y: "#f2c14e", Y: "#d49a2e", l: "#8ec6ec", L: "#5b95c8", i: "#c9e6f7",
  p: "#f3a7b5", P: "#d97a8f", h: "#6fd36a", j: "#b98a5e", J: "#8f6340" })
ramps("DCcA", "zAaq", "NnMm", "VvWw", "SsGg", "FfE", "BbR", "uOo", "Lli", "JjE")
const W = 384, H = 224, T = 48;
const planta = (c, x, y) => { // maceta de terracota con monstera
  c.rect(x - 4, y - 6, 9, 6, "C"); c.rect(x - 5, y - 7, 11, 2, "c"); c.rect(x + 2, y - 5, 2, 5, "D");
  for (const [dx, dy, r] of [[-5, -12, 3], [4, -13, 3], [0, -16, 3], [-3, -19, 2], [5, -19, 2]]) { c.circ(x + dx, y + dy, r, "O"); c.px(x + dx - 1, y + dy - 1, "o"); }
  c.vline(x, y - 15, 8, "u"); c.px(x - 2, y - 12, "u"); c.px(x + 2, y - 12, "u");
};
scene("cocina", { w: W, h: H, bg: "x" },
  // piso: damero cálido con juntas suaves
  (c) => {
    for (let y = T; y < H - 16; y += 16) for (let x = 16; x < W - 16; x += 16) {
      const i = x / 16, j = (y - T) / 16, osc = (i + j) % 2 === 0;
      c.rect(x, y, 16, 16, osc ? "c" : "a"); c.hline(x, y + 15, 16, osc ? "C" : "A"); c.vline(x + 15, y, 16, osc ? "C" : "A");
    }
    // alfombra redonda tejida bajo la mesa del medio
    c.ellipse(192, 140, 54, 22, "L"); c.ellipse(192, 140, 50, 20, "l"); c.ellipse(192, 140, 40, 16, "p", true); c.ellipse(192, 140, 30, 12, "l", true); c.ellipse(192, 140, 20, 8, "y", true); c.ellipse(192, 140, 51, 21, "L", true);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.px(Math.round(192 + Math.cos(a) * 55), Math.round(140 + Math.sin(a) * 23), "E"); }
    // felpudo en la puerta de abajo
    c.rect(172, 194, 40, 12, "j"); c.box(172, 194, 40, 12, "J"); c.text(192, 197, "HOLA", "J", { align: "c" });
    // mancha de café vieja
    c.ellipse(64, 66, 6, 2, "z"); c.ellipse(66, 66, 2, 1, "D");
    // sombra al pie del mueble
    c.rect(16, T, W - 32, 2, "D"); c.dither(16, T + 2, W - 32, 3, "C", ".", 0.5);
  },
  // sol de la tarde entrando por la ventana: dos rayos sobre el piso
  layer("sol", { light: 1, density: 0.6 }, poly([96, 48, 128, 48, 196, 196, 148, 196], "q"), poly([134, 48, 150, 48, 222, 180, 196, 180], "q")),
  // muro: amarillo mantequilla, zócalo, ventana con persiana, repisas, refri y diario mural
  (c) => {
    c.rect(0, 0, W, 6, "x"); c.rect(0, 6, W, T - 6, "m");
    for (let x = 18; x < W - 16; x += 12) c.vline(x, 6, 26, "M"); // papel a rayas
    // mesón con azulejo de colores detrás
    for (const [x0, x1] of [[16, 92], [228, 306]]) {
      for (let x = x0, k = 0; x < x1; x += 6, k++) { c.rect(x, 28, 6, 8, k % 3 === 0 ? "l" : k % 3 === 1 ? "e" : "i"); c.vline(x, 28, 8, "G"); }
      c.rect(x0, 38, x1 - x0, 10, "w"); c.rect(x0, 35, x1 - x0, 3, "g"); c.hline(x0, 38, x1 - x0, "G"); c.hline(x0, 47, x1 - x0, "v");
      for (let x = x0; x < x1; x += 19) { c.vline(x, 39, 8, "W"); c.rect(x + 8, 41, 3, 1, "S"); }
      c.rect(x0, 8, x1 - x0, 12, "w"); c.hline(x0, 19, x1 - x0, "v"); c.hline(x0, 8, x1 - x0, "W"); for (let x = x0; x < x1; x += 19) { c.vline(x, 9, 10, "W"); c.rect(x + 9, 13, 2, 2, "y"); }
    }
    // ventana grande con cielo de tarde, nubes y persiana a medio subir
    c.rect(100, 6, 56, 30, "W"); c.rect(102, 8, 52, 26, "i"); c.rect(102, 24, 52, 10, "Q"); c.grad(102, 8, 52, 26, "iQ", "v", 0.6);
    c.ellipse(116, 16, 6, 2, "e"); c.ellipse(140, 13, 5, 2, "e"); c.vline(128, 8, 26, "W"); c.hline(102, 21, 52, "W");
    for (let y = 8; y < 15; y += 2) c.hline(102, y, 52, "E"); c.hline(102, 15, 52, "G"); // persiana
    c.rect(98, 34, 60, 3, "w"); c.hline(98, 36, 60, "v"); // alféizar
    planta(c, 108, 34); c.rect(122, 30, 5, 4, "p"); c.rect(123, 28, 3, 2, "o"); c.rect(140, 29, 6, 5, "l"); c.px(146, 30, "l"); // cactus y taza
    // repisa con tarros
    // reloj de pared
    c.circ(166, 16, 6, "w"); c.circ(166, 16, 5, "e"); c.vline(166, 12, 4, "x"); c.hline(166, 16, 3, "x"); c.px(166, 16, "r");
    c.rect(212, 9, 14, 13, "j"); c.box(212, 9, 14, 13, "J"); c.rect(214, 11, 4, 4, "y"); c.rect(219, 12, 5, 3, "p"); c.rect(215, 16, 8, 4, "e"); c.hline(216, 17, 6, "L"); // corcho con notas
    // diario mural de corcho con notas
    // cafetera, frutero, hervidor, radio
    c.rect(30, 21, 13, 14, "S"); c.rect(31, 22, 11, 4, "x"); c.rect(33, 27, 7, 7, "s"); c.rect(34, 29, 5, 5, "b"); c.px(32, 23, "h"); c.rect(29, 34, 15, 1, "x");
    c.ellipse(64, 33, 8, 2, "W"); c.circ(60, 30, 2, "y"); c.circ(65, 29, 2, "r"); c.circ(69, 31, 2, "o");
    c.rect(78, 27, 9, 8, "r"); c.rect(80, 25, 5, 2, "R"); c.px(88, 29, "r");
    c.rect(238, 27, 16, 8, "p"); c.rect(240, 29, 6, 4, "P"); c.circ(250, 31, 2, "e"); c.vline(253, 21, 6, "s"); // radio rosada
    c.rect(270, 33, 18, 2, "S"); c.vline(280, 24, 9, "s"); c.hline(280, 24, 4, "s"); // lavaplatos
    planta(c, 298, 35);
    // refri con imanes y la nota famosa
    c.rect(312, 2, 44, 46, "f"); c.rect(352, 2, 4, 46, "F"); c.hline(312, 18, 40, "F"); c.rect(315, 8, 2, 7, "G"); c.rect(315, 22, 2, 12, "G");
    c.rect(320, 22, 28, 9, "y"); c.text(334, 24, "MI YOGUR", "B", { align: "c", gap: 0 });
    c.rect(322, 6, 6, 6, "p"); c.circ(338, 9, 2, "r"); c.rect(342, 5, 7, 8, "e"); c.hline(343, 7, 5, "L"); c.hline(343, 9, 4, "L");
    c.rect(326, 35, 5, 5, "o"); c.rect(336, 36, 8, 6, "l"); c.hline(337, 38, 6, "L");
    c.rect(356, 6, 12, 42, "m");
    c.rect(34, 9, 50, 9, "e"); c.box(34, 9, 50, 9, "W"); c.text(59, 11, "CAFE=VIDA", "b", { align: "c", gap: 1 });
    // lámparas colgantes cálidas
    for (const x of [72, 260]) { c.vline(x, 0, 3, "x"); c.rect(x - 5, 3, 11, 3, "Y"); c.rect(x - 3, 6, 7, 1, "q"); }
    // guirnalda de banderines
    for (let x = 160, k = 0; x < 226; x += 6, k++) { const yy = 3 + Math.round(Math.sin((x - 160) / 66 * Math.PI) * 3); c.poly([x, yy, x + 5, yy, x + 2, yy + 4], ["r", "y", "l", "p", "o"][k % 5]); }
  },
  // costados y abajo: muro cálido con zócalo
  (c) => {
    for (const x0 of [0, W - 16]) { c.rect(x0, 6, 16, H - 6, "n"); for (let y = 6; y < H; y += 12) c.hline(x0, y, 16, "N"); c.vline(x0 === 0 ? 15 : x0, 6, H - 6, "N"); }
    c.rect(0, H - 16, W, 16, "n"); c.hline(0, H - 16, W, "N"); for (let x = 6; x < W; x += 12) c.vline(x, H - 15, 15, "N");
    planta(c, 26, 70); planta(c, 358, 206); c.rect(0, 0, W, 2, "k");
  });
