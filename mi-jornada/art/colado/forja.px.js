pal({ k: "#1a1932", d: "#363d58", M: "#686f99", m: "#a3a7c2", w: "#d1d3e1", W: "#ffffff",
  B: "#4a2a2e", b: "#8a4b38", n: "#c27c4a", N: "#e6a35a",
  r: "#ad2f45", R: "#de523e", y: "#f0b541", Y: "#ffee83", u: "#3f6fb0", U: "#6fa2e0", g: "#5aa985", G: "#94d9b3", s: "#45293e" })

// todas en 14x14 + contorno = 16x16, en diagonal de abajo-izquierda a arriba-derecha como la espada de la prueba
const diag = (x0, y0, x1, y1, a, b) => [line(x0, y0, x1, y1, a), line(x0 + 1, y0, x1, y1 - 1 + 1, b)];

sprite("espada_palo", { w: 14, h: 14, outline: "k" },
  line(4, 9, 12, 1, "N"), line(5, 9, 13, 1, "n"), line(5, 10, 12, 3, "b"), px(13, 0, "N"),
  line(2, 7, 6, 11, "B"), line(2, 8, 5, 11, "b"),
  line(0, 13, 3, 10, "B"), px(1, 13, "b"), px(0, 12, "b"), px(12, 3, "g"), px(11, 3, "G"))

sprite("espada_hierro", { w: 14, h: 14, outline: "k" },
  line(4, 9, 12, 1, "w"), line(5, 9, 13, 1, "m"), line(5, 10, 13, 2, "M"), px(13, 0, "W"), px(11, 2, "W"),
  line(2, 7, 6, 11, "y"), line(3, 7, 6, 10, "Y"), px(4, 9, "R"),
  line(0, 13, 3, 10, "b"), px(1, 13, "B"), px(0, 12, "n"))

sprite("hacha_lenador", { w: 14, h: 14, outline: "k" },
  line(0, 13, 9, 4, "b"), line(1, 13, 9, 5, "B"), line(0, 12, 8, 4, "n"),
  rect(8, 0, 4, 7, "M"), rect(9, 1, 4, 6, "m"), line(12, 0, 13, 6, "w"), rect(13, 1, 1, 5, "W"), px(9, 6, "d"), px(8, 0, "d"),
  px(9, 3, "B"), px(10, 3, "b"))

sprite("lanza_cana", { w: 14, h: 14, outline: "k" },
  line(0, 13, 9, 4, "n"), line(1, 13, 9, 5, "b"), px(3, 10, "B"), px(6, 7, "B"),
  line(9, 4, 13, 0, "w"), line(10, 4, 13, 1, "m"), px(9, 3, "W"), px(11, 1, "W"), px(10, 5, "M"),
  px(8, 4, "R"), px(8, 6, "r"), px(7, 5, "R"))

sprite("arco_rama", { w: 14, h: 14, outline: "k" },
  line(1, 13, 13, 1, "w"),
  line(1, 12, 1, 8, "b"), line(2, 7, 3, 4, "b"), line(4, 3, 7, 1, "b"), line(8, 1, 12, 1, "b"),
  line(2, 12, 2, 8, "n"), line(3, 7, 4, 4, "n"), line(5, 3, 7, 2, "n"), line(8, 2, 12, 2, "N"),
  px(1, 13, "B"), px(13, 1, "B"), px(3, 5, "g"), px(4, 5, "G"))

sprite("baston_aprendiz", { w: 14, h: 14, outline: "k" },
  line(0, 13, 8, 5, "b"), line(1, 13, 8, 6, "B"), line(0, 12, 7, 5, "n"),
  circ(10, 3, 3, "u"), circ(10, 3, 2, "U"), px(9, 2, "W"), px(10, 2, "W"), px(9, 3, "W"),
  px(7, 4, "N"), px(8, 7, "n"), px(13, 6, "y"))

sprite("honda", { w: 14, h: 14, outline: "k" },
  line(6, 13, 6, 7, "b"), line(7, 13, 7, 7, "B"),
  line(2, 1, 6, 6, "b"), line(3, 1, 6, 5, "n"), line(11, 1, 7, 6, "B"), line(10, 1, 7, 5, "b"),
  line(2, 2, 6, 9, "R"), line(11, 2, 7, 9, "R"), rect(5, 8, 4, 2, "r"), px(6, 8, "R"),
  px(6, 11, "y"), px(7, 11, "y"))

sprite("ballesta", { w: 14, h: 14, outline: "k" },
  line(4, 0, 2, 2, "M"), line(2, 3, 2, 10, "M"), line(2, 11, 4, 13, "M"), line(3, 3, 3, 10, "m"), px(4, 1, "w"), px(4, 12, "w"),
  line(5, 1, 8, 6, "w"), line(5, 12, 8, 7, "w"),
  rect(3, 6, 11, 3, "b"), line(3, 6, 13, 6, "n"), line(3, 8, 13, 8, "B"), rect(9, 9, 3, 4, "b"), line(11, 9, 11, 12, "B"),
  line(1, 5, 8, 5, "w"), px(0, 5, "W"), px(8, 4, "R"), px(9, 5, "R"), px(8, 6, "r"), px(6, 7, "y"))

sprite("yelmo_hierro", { w: 14, h: 14, outline: "k", mx: true },
  `....kkk
   ..kmmmm
   .kmmwwW
   kMmmwww
   kMmmmmm
   kMMmmmm
   kMMddkk
   kMdkkkk
   kMdk...
   kMdk...
   kMMkk..
   .kMMk..
   ..kk...`)

sheet("forja", ["honda", "espada_palo", "lanza_cana", "arco_rama", "baston_aprendiz", "hacha_lenador", "espada_hierro", "ballesta", "yelmo_hierro"], { pad: 0 })
