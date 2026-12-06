// Música del calabozo: oscura y melancólica (órgano, coro, cajita de música, bajo que late), larga y por secciones.
inst("organo", (f, d, acc) => [
  tone({ wave: "sine", freq: f, dur: d, env: [0.02, 0.1, 0.9, 0.18], tremolo: { rate: 5.5, depth: 0.12 }, vol: 0.16 }),
  tone({ wave: "sine", freq: f * 2, dur: d, env: [0.02, 0.1, 0.8, 0.18], vol: 0.08 }),
  tone({ wave: "sine", freq: f * 4, dur: d, env: [0.02, 0.1, 0.6, 0.15], vol: 0.03 }),
  tone({ wave: "sine", freq: f / 2, dur: d, env: [0.02, 0.1, 0.9, 0.18], vol: 0.07 })])
inst("coro", (f, d) => [
  tone({ wave: "saw", freq: f, dur: d, env: [0.7, 0.3, 0.8, 0.9], vibrato: { rate: 4.5, depth: 0.08 }, filter: { type: "lp", cutoff: 1000 }, vol: 0.045, pan: -0.3 }),
  tone({ wave: "saw", freq: f * 1.007, dur: d, env: [0.7, 0.3, 0.8, 0.9], vibrato: { rate: 4.1, depth: 0.08 }, filter: { type: "lp", cutoff: 900 }, vol: 0.045, pan: 0.3 })])
inst("cajita", { wave: "fm", fm: { ratio: 3.5, index: 2.2, decay: 0.25 }, env: [0.001, 0.5, 0.0, 0.5], vol: 0.13 })
inst("bajo", { wave: "saw", env: [0.004, 0.12, 0.6, 0.06], filter: { type: "lp", cutoff: 360 }, vol: 0.32 })
inst("bajoDuro", (f, d) => [tone({ wave: "saw", freq: f, dur: d, env: [0.003, 0.08, 0.7, 0.04], filter: { type: "lp", cutoff: 700 }, vol: 0.26 }),
  tone({ wave: "square", freq: f / 2, dur: d, duty: 0.5, env: [0.003, 0.08, 0.6, 0.04], filter: { type: "lp", cutoff: 300 }, vol: 0.14 })])

const R = (n) => Array(n).fill(". . . . . . . .").join(" | ")
const rep = (s, n) => Array(n).fill(s).join(" | ")
const pads = (prog) => prog.map((c) => chord(c, 3) + " - - - - - - -").join(" | ")
const raiz = (prog, o, pat) => prog.map((c) => { const r = chord(c, o).split("+")[0]; return pat.replace(/R/g, r).replace(/O/g, chord(c, o + 1).split("+")[0]) }).join(" | ")

// ---------- oleadas: re menor, 104 bpm, 64 compases (~2 min 28 s) ----------
const P1 = ["Dm", "Bb", "Gm", "A", "Dm", "F", "C", "A"]
const caja1 = "A5 . F5 . D5 . F5 . | D6 . Bb5 . F5 . Bb5 . | G5 . Bb5 . D6 . Bb5 . | C#6 . A5 . E5 . A5 . | A5 . F5 . D5 . F5 . | C6 . A5 . F5 . A5 . | G5 . E5 . C5 . E5 . | E5 . C#5 . A4 - - ."
const caja2 = "D6 . . A5 F5 . A5 . | F6 . . D6 Bb5 . D6 . | D6 . . Bb5 G5 . Bb5 . | E6 . . C#6 A5 . E5 . | D6 . . A5 F5 . A5 . | C6 . . A5 F5 . C6 . | E6 . . C6 G5 . E5 . | C#6 - - - A5 - - ."
const org1 = "D5 - - - F5 - E5 - | D5 - - - Bb4 - - - | G4 - - - Bb4 - D5 - | C#5 - - - - - - - | D5 - - - F5 - A5 - | C6 - - - A5 - - - | G5 - F5 - E5 - C5 - | E5 - - - C#5 - - -"
const org2 = "A5 - - - G5 - F5 - | F5 - - - D5 - - - | D5 - E5 - F5 - G5 - | E5 - - - - - - - | A5 - - - C6 - A5 - | F5 - - - A5 - - - | G5 - - - E5 - C5 - | C#5 - - - - - - -"
const K = "x . . . x . x .", Sn = ". . x . . . x .", H = ". x . x . x . x", K2 = "x . . x x . x .", Sn2 = ". . x . . . x x"
// secciones de 8 compases: intro, ritmo, melodía, melodía 2, quiebre, regreso, todo, cierre
song("calabozo2", { bpm: 104, steps: 2, vol: 0.7, fx: [chorus({ mix: 0.25 }), reverb({ mix: 0.28, size: 0.85 }), limiter({ ceiling: 0.9 })] },
  track("coro", [pads(P1), pads(P1), pads(P1), pads(P1), pads(P1), pads(P1), pads(P1), pads(P1)].join(" | ")),
  track("cajita", [caja1, caja1, R(8), caja2, caja1, R(8), caja2, caja1].join(" | ")),
  track("organo", [R(8), R(8), org1, org2, R(8), org1, org2, R(8)].join(" | ")),
  track("bajo", [R(8), raiz(P1, 2, "R . R O R . R O"), raiz(P1, 2, "R . R O R . R O"), raiz(P1, 2, "R R R O R R R O"), raiz(P1, 2, "R - - - - - - -"), raiz(P1, 2, "R . R O R . R O"), raiz(P1, 2, "R R R O R R R O"), raiz(P1, 2, "R . R O R . R O")].join(" | ")),
  track("kick", [R(8), rep(K, 8), rep(K, 8), rep(K2, 8), rep("x . . . . . . .", 8), rep(K, 8), rep(K2, 8), rep(K, 8)].join(" | ")),
  track("snare", [R(8), rep(Sn, 8), rep(Sn, 8), rep(Sn2, 8), R(8), rep(Sn, 8), rep(Sn2, 8), rep(Sn, 8)].join(" | ")),
  track("hat", [R(8), rep(H, 8), rep(H, 8), rep("x x x x x x x x", 8), R(8), rep(H, 8), rep("x x x x x x x x", 8), rep(H, 8)].join(" | "), { vol: 0.5 }))

// ---------- jefe: la menor, 140 bpm, 48 compases (~1 min 22 s) ----------
const P2 = ["Am", "F", "Dm", "E", "Am", "C", "G", "E"]
const orgJ1 = "A5 - - C6 B5 - A5 - | F5 - - A5 C6 - A5 - | D5 - F5 - A5 - D6 - | G#5 - - - E5 - - - | A5 - - C6 E6 - C6 - | G5 - - C6 E6 - G5 - | D6 - B5 - G5 - D5 - | E5 - G#5 - B5 - E6 -"
const orgJ2 = "E6 - D6 - C6 - B5 - | A5 - - - F5 - - - | F5 - G5 - A5 - D6 - | B5 - - - G#5 - - - | E6 - D6 - C6 - E6 - | G6 - - - E6 - - - | D6 - C6 - B5 - G5 - | G#5 - - - - - - -"
const cajJ = "E6 C6 A5 C6 E6 C6 A5 C6 | F6 C6 A5 C6 F6 C6 A5 C6 | F6 D6 A5 D6 F6 D6 A5 D6 | E6 B5 G#5 B5 E6 B5 G#5 B5 | E6 C6 A5 C6 E6 C6 A5 C6 | G6 E6 C6 E6 G6 E6 C6 E6 | G6 D6 B5 D6 G6 D6 B5 D6 | G#6 E6 B5 E6 G#6 E6 B5 E6"
const KJ = "x . x . x . x x", SJ = ". . x . . . x .", TJ = ". . . . . . x x"
song("jefe2", { bpm: 140, steps: 2, vol: 0.72, fx: [drive({ amount: 1.15 }), chorus({ mix: 0.2 }), reverb({ mix: 0.2, size: 0.7 }), limiter({ ceiling: 0.9 })] },
  track("coro", rep(pads(P2), 6)),
  track("bajoDuro", [raiz(P2, 2, "R R R R R R R R"), raiz(P2, 2, "R R O R R R O R"), raiz(P2, 2, "R R O R R R O R"), raiz(P2, 2, "R - - - R - - -"), raiz(P2, 2, "R R O R R R O R"), raiz(P2, 2, "R R R R O O O O")].join(" | ")),
  track("organo", [R(8), orgJ1, orgJ2, R(8), orgJ1, orgJ2].join(" | ")),
  track("cajita", [cajJ, R(8), R(8), cajJ, cajJ, R(8)].join(" | "), { vol: 0.8 }),
  track("kick", [rep("x . . . x . . .", 8), rep(KJ, 8), rep(KJ, 8), rep("x . . . . . . .", 8), rep(KJ, 8), rep(KJ, 8)].join(" | ")),
  track("snare", [R(8), rep(SJ, 8), rep(SJ, 8), R(8), rep(SJ, 8), rep(SJ, 8)].join(" | ")),
  track("tom", [R(8), rep(TJ, 8), rep(TJ, 8), rep(". . . . . . . x", 8), rep(TJ, 8), rep(TJ, 8)].join(" | ")),
  track("hat", [rep(". x . x . x . x", 8), rep("x x x x x x x x", 8), rep("x x x x x x x x", 8), R(8), rep("x x x x x x x x", 8), rep("x x x x x x x x", 8)].join(" | "), { vol: 0.5 }))
