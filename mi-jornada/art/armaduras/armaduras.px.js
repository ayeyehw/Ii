// Íconos de las armaduras de minerales: 4 formas (yelmo, coraza, guanteletes, grebas) en hierro, y el resto por cambio de colores.
// Colores de cada mineral = MINERALES[m].color en lib/plaza-armaduras.mjs (oscuro, medio, claro, brillo, hebilla).
pal({ k: "#1a1932", d: "#3a3f58", M: "#7d83a3", m: "#c3c7dc", w: "#ffffff", a: "#f7c548" })
const COL = {
  cobre: ["#6b3424", "#b8643a", "#e8995a", "#ffd9a8", "#5fd3b0"],
  plata: ["#4d5470", "#9aa2bf", "#d6dbec", "#ffffff", "#78b4ff"],
  obsidiana: ["#1c1430", "#3b2a57", "#6a4d8f", "#c48bff", "#ff6a3a"],
  piedra_lunar: ["#24507a", "#4f9fd8", "#9fe0ff", "#ffffff", "#fff1a8"],
}
const sw = (c) => ({ d: c[0], M: c[1], m: c[2], w: c[3], a: c[4] })

sprite("arm_mineral_cabeza", { w: 14, h: 14, outline: "k", mx: true }, `
......a
....dMa
..dMMmm
.dMMmmw
.dMmmmw
dMMmmmm
dMkkkkk
dMMmmmm
dMMdMmm
dMd.dMm
dMd..dM
.d....d`)
sprite("arm_mineral_pecho", { w: 14, h: 14, outline: "k", mx: true }, `
.ddd...
dMMmd..
dMmmmdd
dMmmmmm
.dMmmww
..dMmmw
..dMmmm
..dkkkk
..dMmka
..dMmmm
...dMMm
....ddd`)
sprite("arm_mineral_manos", { w: 14, h: 14, outline: "k" }, `
...dMMmd
..dMmmwmd
..dMmmwmd
..dMmmmmd
.dMMMMMMMd
.dmmmmmmmd
.dMmmmmmmd
..dkkkkkd
..dMmamd
..dMmmmd
..dddddd`)
sprite("arm_mineral_pies", { w: 14, h: 14, outline: "k", mx: true }, `
.dMmd..
.dMmd..
.dMwd..
.dkkd..
.dMmd..
.dMad..
.dMmmd.
dMMmmmd
ddddddd`)
sprite("_veta", { w: 12, h: 9, outline: "k" }, `
.....dd
...dMmwd
..dMmwwmd
.dMMmmmmd
.dMMmmmMMd
dMMMMmmMMMd
ddddddddddd`)

const NOM = ["cabeza", "pecho", "manos", "pies"]
for (const [m, c] of Object.entries(COL)) {
  for (const n of NOM) sprite(`arm_${m}_${n}`, { base: `arm_mineral_${n}`, swap: sw(c) })
  sprite(m, { base: "_veta", swap: sw(c) })
}
sheet("armaduras", [...["mineral", ...Object.keys(COL)].flatMap((m) => NOM.map((n) => `arm_${m}_${n}`)), ...Object.keys(COL)], { pad: 0 })
