// Calabozo: música de las oleadas, música del jefe y sonidos propios (rejas, zombis, guardián).

sfx("reja", { vol: 0.5, fx: [reverb({ mix: 0.25, size: 0.6 })] },
  noise({ color: "white", dur: 0.05, env: [0.001, 0.03, 0.2, 0.05], filter: { type: "bp", cutoff: 3200 } }),
  tone({ wave: "fm", freq: "D3", fm: { ratio: 3.7, index: 5, decay: 0.3 }, dur: 0.25, env: [0.001, 0.12, 0.3, 0.3] }),
  at(0.09, tone({ wave: "fm", freq: "A2", fm: { ratio: 3.7, index: 4, decay: 0.3 }, dur: 0.3, env: [0.001, 0.15, 0.3, 0.35] })))

sfx("grunido", { vol: 0.42 },
  tone({ wave: "saw", freq: 95, to: 70, slide: 0.45, dur: 0.45, vibrato: { rate: 9, depth: 0.6 }, env: [0.04, 0.2, 0.6, 0.15], filter: { type: "lp", cutoff: 700 } }),
  noise({ color: "brown", dur: 0.45, env: [0.04, 0.2, 0.4, 0.15], filter: { type: "lp", cutoff: 500 }, vol: 0.5 }))
sfx("grunido2", { base: "grunido", pitch: 3 })

sfx("rugido", { vol: 0.6, fx: [drive({ amount: 1.4 }), reverb({ mix: 0.3, size: 0.8 })] },
  tone({ wave: "saw", freq: 70, to: 48, slide: 1.1, dur: 1.1, vibrato: { rate: 7, depth: 0.8 }, env: [0.08, 0.4, 0.7, 0.4], filter: { type: "lp", from: 1400, to: 300 } }),
  noise({ color: "brown", dur: 1.1, env: [0.05, 0.4, 0.6, 0.4], filter: { type: "lp", from: 1800, to: 250 }, vol: 0.6 }))

sfx("estrella", { vol: 0.4, fx: [delay({ time: 0.09, feedback: 0.3, mix: 0.25 })] },
  tone({ wave: "square", freq: "E6", dur: 0.06, duty: 0.25, env: [0.001, 0.03, 0.6, 0.05] }),
  at(0.06, tone({ wave: "square", freq: "B6", dur: 0.14, duty: 0.25, env: [0.001, 0.05, 0.5, 0.12] })))

sfx("conteo", { vol: 0.3 }, tone({ wave: "square", freq: "A6", dur: 0.025, duty: 0.25, env: [0.001, 0.01, 0.5, 0.02] }))

sfx("fanfarria", { vol: 0.5, fx: [reverb({ mix: 0.2 })] },
  ...[["C5", 0], ["E5", 0.11], ["G5", 0.22], ["C6", 0.33]].map(([n, t]) => at(t, tone({ wave: "square", freq: n, dur: 0.1, duty: 0.5, env: [0.002, 0.04, 0.6, 0.05] }))),
  at(0.46, tone({ wave: "square", freq: "C6", dur: 0.5, duty: 0.25, vibrato: { rate: 6, depth: 0.15 }, env: [0.002, 0.1, 0.6, 0.3] })),
  at(0.46, tone({ wave: "square", freq: "G5", dur: 0.5, duty: 0.5, env: [0.002, 0.1, 0.5, 0.3], vol: 0.5 })),
  at(0.46, tone({ wave: "triangle", freq: "C4", dur: 0.5, env: [0.002, 0.1, 0.7, 0.3] })))

// ----- música -----
inst("lead", { wave: "square", duty: 0.25, env: [0.004, 0.08, 0.5, 0.06], vol: 0.2 })
inst("arp", { wave: "square", duty: 0.125, env: [0.002, 0.05, 0.3, 0.03], vol: 0.12 })
inst("bass", { wave: "triangle", env: [0.003, 0.06, 0.85, 0.04], vol: 0.5 })
inst("pad", { wave: "saw", env: [0.08, 0.2, 0.5, 0.3], filter: { type: "lp", cutoff: 1200 }, vol: 0.08 })

// Oleadas: re menor, tenso pero con empuje (132 bpm), 8 compases.
const progO = ["Dm", "Dm", "Bb", "C", "Dm", "Dm", "Gm", "A"]
song("calabozo", { bpm: 132, steps: 2, vol: 0.6, fx: [reverb({ mix: 0.12 }), limiter({ ceiling: 0.9 })] },
  track("lead", [
    "D5 . F5 . A5 - G5 F5 | E5 . D5 . E5 F5 E5 . | D5 . F5 . A5 - Bb5 A5 | G5 - - . E5 - - . |",
    "D5 . F5 . A5 - G5 F5 | E5 . D5 . C5 D5 E5 . | F5 . E5 . D5 - C5 . | C#5 - - . E5 - A4 . |"].join(" ")),
  track("arp", progO.map((c) => { const n = chord(c, 4).split("+"); return [n[0], n[1], n[2], n[1], n[0], n[1], n[2], n[1]].join(" ") }).join(" | ")),
  track("bass", progO.map((c) => { const r = chord(c, 2).split("+")[0]; return `${r} . ${r} . ${r} . ${r} ${r}` }).join(" | ")),
  track("kick", "x . . . x . . x x . . . x . . ."),
  track("snare", ". . . . x . . . . . . . x . x ."),
  track("hat", "x x x x x x x x"))

// Jefe: más rápido (150 bpm), bajo que martilla y melodía que sube.
const progJ = ["Am", "Am", "F", "G", "Am", "Am", "Dm", "E"]
song("jefe", { bpm: 150, steps: 2, vol: 0.62, fx: [reverb({ mix: 0.1 }), limiter({ ceiling: 0.9 })] },
  track("lead", [
    "A5 . A5 C6 B5 . A5 . | G5 . E5 . G5 A5 G5 . | F5 . A5 . C6 - B5 A5 | G5 - B5 - D6 - B5 . |",
    "A5 . A5 C6 B5 . A5 . | G5 . E5 . C6 B5 A5 . | D6 . C6 . A5 - F5 . | E5 - G#5 - B5 - E6 . |"].join(" ")),
  track("pad", progJ.map((c) => chord(c, 4) + " - - - - - - -").join(" | ")),
  track("bass", progJ.map((c) => { const r = chord(c, 2).split("+")[0]; return `${r} ${r} ${r} ${r} ${r} ${r} ${r} ${r}` }).join(" | ")),
  track("kick", "x . . . x . x . x . . . x . x ."),
  track("snare", ". . . . x . . . . . . . x . . x"),
  track("hat", "x . x x x . x x x . x x x . x x"))
