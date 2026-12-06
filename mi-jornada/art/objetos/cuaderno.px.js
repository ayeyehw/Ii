// Interfaz del inventario como cuaderno abierto (todo en pixeles del juego; se escala x2 o x3).
pal({
  k: "#1a1932", K: "#2b1d24",                 // tinta y sombra profunda
  U: "#3d2629", u: "#5a3633", t: "#7a4a3e",   // tapa de cuero
  P: "#c9a874", p: "#dcc08c", c: "#ecd8aa", C: "#f6e8c4", w: "#fff6dc", // papel
  s: "#b8935f",                               // mancha / borde de hoja
  M: "#24524f", m: "#307068", n: "#49a9a0", N: "#92e8c0", // turquesa de acento
  r: "#8f2b3a", R: "#b8404a",                 // cinta roja
  y: "#f0b541", Y: "#ffee83", o: "#e67839",
})

const W = 320, H = 172, SP = 160

// --- el cuaderno ---
sprite("cuaderno", { w: W, h: H },
  // tapa de cuero (asoma alrededor y abajo)
  rect(3, 10, W - 6, H - 10, "U"), rect(1, 12, W - 2, H - 15, "U"), rect(5, 12, W - 10, H - 14, "u"),
  hline(6, H - 3, W - 12, "t"), hline(6, H - 4, W - 12, "u"),
  // capas de hojas (bordes exteriores y abajo)
  poly([7, 9, SP, 13, SP, H - 7, 7, H - 9], "P"), poly([SP, 13, W - 7, 9, W - 7, H - 9, SP, H - 7], "P"),
  poly([8, 7, SP, 11, SP, H - 9, 8, H - 11], "p"), poly([SP, 11, W - 8, 7, W - 8, H - 11, SP, H - 9], "p"),
  // páginas: el borde de arriba baja hacia el lomo (la hoja se curva)
  poly([9, 4, 60, 4, SP - 1, 9, SP - 1, H - 11, 9, H - 13], "c"),
  poly([SP + 1, 9, W - 60, 4, W - 10, 4, W - 10, H - 13, SP + 1, H - 11], "c"),
  poly([11, 6, 60, 6, SP - 6, 10, SP - 6, H - 14, 11, H - 15], "C"),
  poly([SP + 6, 10, W - 60, 6, W - 12, 6, W - 12, H - 15, SP + 6, H - 14], "C"),
  // sombra del lomo
  rect(SP - 6, 10, 2, H - 24, "c"), rect(SP - 4, 10, 2, H - 22, "p"), vline(SP - 2, 9, H - 19, "P"),
  vline(SP + 1, 9, H - 19, "P"), rect(SP + 2, 10, 2, H - 22, "p"), rect(SP + 4, 10, 2, H - 24, "c"),
  vline(SP - 1, 8, H - 15, "s"), vline(SP, 7, H - 12, "K"),
  // bordes envejecidos: banda irregular más oscura pegada al borde exterior
  (cv) => {
    for (let y = 8; y < H - 16; y++) {
      const a = (y * 7 % 5 === 0) ? 3 : (y * 3 % 4 === 0 ? 2 : 1);
      for (let i = 0; i < a; i++) { cv.px(11 + i, y, "c"); cv.px(W - 13 - i, y, "c"); }
    }
    for (let x = 14; x < SP - 10; x++) { if (x % 9 < 2) cv.px(x, 7, "c"); if (x % 13 < 3) cv.px(x, H - 16, "c"); }
    for (let x = SP + 10; x < W - 14; x++) { if (x % 11 < 2) cv.px(x, 7, "c"); if (x % 7 < 2) cv.px(x, H - 16, "c"); }
  },
  // marcas de dedo en la esquina de abajo de la hoja izquierda
  px(14, H - 18, "c"), px(15, H - 19, "c"), px(16, H - 18, "c"),
  // cinta roja del marcador: sale del lomo y cuelga
  poly([SP + 3, H - 12, SP + 7, H - 12, SP + 8, H + 0, SP + 6, H - 2, SP + 4, H + 0], "r"), vline(SP + 4, H - 12, 10, "R"),
)

// --- casilla hundida en el papel (20x20) ---
sprite("casilla", `
..pppppppppppppppp..
.pPPPPPPPPPPPPPPPPp.
pPPccccccccccccccPPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPPccccccccccccccPPp
.pPPPPPPPPPPPPPPPPp.
..pppppppppppppppp..`)

// esquinas turquesa de selección (24x24)
sprite("_esq", "nnnn\nn...\nn...\nn...")
sprite("seleccion", { w: 24, h: 24 },
  stamp("_esq", 0, 0), stamp("_esq", 20, 0, { flip: "x" }), stamp("_esq", 0, 20, { flip: "y" }), stamp("_esq", 20, 20, { flip: "xy" }))

// pestaña marcador (arriba de la página izquierda), normal y activa
sprite("pestana", `
.pppppppppppppppppp.
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp
pPccccccccccccccccPp`)
sprite("pestana_on", { base: "pestana", swap: { p: "M", P: "m", c: "n" } })

// pestaña de estadística (sale por el borde derecho): 30x15
sprite("stat", `
mmmmmmmmmmmmmmmmmmmmmmmmmmmmm.
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nNNnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
nnnnnnnnnnnnnnnnnnnnnnnnnnnnnm
mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm
MMMMMMMMMMMMMMMMMMMMMMMMMMMMM.`)

// íconos de estadísticas (9x9, color papel sobre turquesa)
sprite("st_fue", `
.......ww
......www
.....www.
.w..www..
.wwwww...
..www....
.wwww....
ww..w....
w........`)
sprite("st_agi", `
...ww....
...ww....
...ww....
...ww....
...wwww..
..wwwwwww
..wwwwwww
.........
.........`)
sprite("st_int", `
.........
wwww.wwww
w..w.w..w
wwww.wwww
w..w.w..w
wwww.wwww
wwwwwwwww
....w....
.........`)
sprite("st_agu", `
.wwwwwww.
.wwwwwww.
.wwwwwww.
.wwwwwww.
..wwwww..
..wwwww..
...www...
....w....
.........`)
sprite("st_cri", `
....w....
....w....
..wwwww..
wwwwwwwww
..wwwww..
..ww.ww..
.ww...ww.
.........
.........`)
sprite("st_vel", `
.....ww..
....ww...
...ww....
..wwwww..
....ww...
...ww....
..ww.....
.........
.........`)
sprite("st_dcr", `
w...w...w
.w..w..w.
..w.w.w..
...www...
wwwwwwwww
...www...
..w.w.w..
.w..w..w.
w...w...w`)
sprite("st_vida", `
.ww...ww.
wwww.wwww
wwwwwwwww
wwwwwwwww
.wwwwwww.
..wwwww..
...www...
....w....
.........`)

// papelito recortado para la descripción: 9-slice de 18x18 (6 px por lado), borde de abajo rasgado
sprite("papel", `
..pppppppppppppp..
.pCCCCCCCCCCCCCCp.
pCwwwwwwwwwwwwwwCp
pCwCCCCCCCCCCCCwCp
pCwCCCCCCCCCCCCwCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
pCCCCCCCCCCCCCCCCp
.pCCCpCCCCpCCCCpp.
..pp.pCCp.pCCp....
......pp...pp.....`)

// botón de papel (9-slice 12x12, 4 por lado) y su versión turquesa
sprite("boton", `
.pppppppppp.
pCCCCCCCCCCp
pCwwwwwwwwCp
pCCCCCCCCCCp
pCCCCCCCCCCp
pCCCCCCCCCCp
pCCCCCCCCCCp
pCCCCCCCCCCp
pCCCCCCCCCCp
pPPPPPPPPPPp
pssssssssssp
.pppppppppp.`)
sprite("boton_on", { base: "boton", swap: { p: "M", C: "n", w: "N", P: "m", s: "M" } })

sheet("ui", ["cuaderno","casilla","seleccion","pestana","pestana_on","stat","st_*","papel","boton","boton_on"], { pad: 1 })
