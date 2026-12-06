// Efectos de sonido de la Plaza (chirp). Se compilan a un banco OGG/WAV en public/jornada/plaza/.
const midi = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (+m[3] + 1); };
const arp = (notes, rate) => ({ freq: notes[0], arp: { notes: notes.map((n) => midi(n) - midi(notes[0])), rate } });
const UI = { wave: "square", duty: 0.25 };

sfx("click", { vol: 0.35 }, tone({ ...UI, freq: "E6", dur: 0.03, env: [0.001, 0.02, 0.3, 0.02] }))
sfx("abrir", { vol: 0.35 }, tone({ ...UI, freq: "C5", to: "G5", slide: 0.06, dur: 0.07, env: [0.002, 0.04, 0.5, 0.04] }))
sfx("cerrar", { vol: 0.32 }, tone({ ...UI, freq: "G5", to: "C5", slide: 0.06, dur: 0.07, env: [0.002, 0.04, 0.5, 0.04] }))

sfx("paso", { vol: 1, fx: [drive({ amount: 3 })] }, noise({ color: "brown", dur: 0.035, env: [0.001, 0.03, 0, 0.01], filter: { type: "bp", cutoff: 900 } }))
sfx("paso2", { base: "paso", pitch: 3 })

sfx("recoger", { vol: 0.4 },
  tone({ ...UI, freq: "A5", dur: 0.05, env: [0.001, 0.02, 0.6, 0.02] }),
  at(0.05, tone({ ...UI, freq: "E6", dur: 0.12, env: [0.001, 0.04, 0.5, 0.1] })))
sfx("moneda", { vol: 0.4 },
  tone({ wave: "square", duty: 0.5, freq: "B5", dur: 0.05, env: [0.001, 0.02, 0.6, 0.02] }),
  at(0.05, tone({ wave: "square", duty: 0.5, freq: "E6", dur: 0.2, env: [0.001, 0.05, 0.5, 0.16] })))

sfx("golpe", { vol: 0.55, fx: [drive({ amount: 1.4 })] },
  noise({ color: "white", dur: 0.04, env: [0.001, 0.03, 0, 0.02], filter: { type: "lp", from: 6000, to: 800 } }),
  tone({ wave: "sine", freq: 180, to: 60, dur: 0.09, env: [0.001, 0.05, 0.4, 0.04] }))
sfx("golpe2", { base: "golpe", pitch: -3 })
sfx("espadazo", { vol: 0.45 },
  noise({ color: "white", dur: 0.12, env: [0.01, 0.08, 0.2, 0.05], filter: { type: "bp", from: 1500, to: 6000 } }),
  at(0.04, tone({ wave: "fm", fm: { ratio: 3.5, index: 3, decay: 0.2 }, freq: "E6", dur: 0.08, env: [0.001, 0.1, 0.2, 0.15], vol: 0.4 })))
sfx("dolor", { vol: 0.45 }, tone({ wave: "square", duty: 0.5, freq: "A4", to: "D4", slide: 0.15, dur: 0.15, env: [0.001, 0.05, 0.6, 0.05] }))
sfx("ko", { vol: 0.45 },
  tone({ wave: "square", duty: 0.5, freq: "G4", to: "C3", slide: 0.6, dur: 0.6, vibrato: { rate: 9, depth: 0.4 }, env: [0.005, 0.2, 0.6, 0.2] }))
sfx("revivir", { vol: 0.4 }, tone({ ...UI, ...arp(["C5", "E5", "G5", "C6"], 0.06), dur: 0.36, env: [0.002, 0.1, 0.6, 0.1] }))

sfx("lanzar", { vol: 1, fx: [drive({ amount: 4 })] }, noise({ color: "pink", dur: 0.18, env: [0.02, 0.1, 0.3, 0.06], filter: { type: "bp", from: 600, to: 3000 } }))
sfx("explosion", { vol: 0.75, fx: [crush({ bits: 8 }), drive({ amount: 1.5 })] },
  noise({ color: "brown", dur: 0.45, env: [0.002, 0.2, 0.5, 0.5], filter: { type: "lp", from: 4000, to: 150 } }),
  tone({ wave: "sine", freq: 110, to: 35, dur: 0.35 }))
sfx("fuego", { vol: 1, fx: [drive({ amount: 2 })] }, noise({ color: "pink", dur: 0.6, env: [0.02, 0.2, 0.5, 0.3], filter: { type: "hp", from: 300, to: 2500 }, tremolo: { rate: 18, depth: 0.5 } }))

sfx("eclosion", { vol: 0.4 },
  noise({ color: "white", dur: 0.03, env: [0.001, 0.02, 0, 0.01], filter: { type: "hp", cutoff: 2000 } }),
  at(0.08, noise({ color: "white", dur: 0.03, env: [0.001, 0.02, 0, 0.01], filter: { type: "hp", cutoff: 2500 } })),
  at(0.16, tone({ ...UI, ...arp(["G5", "B5", "D6"], 0.07), dur: 0.25,  })))
sfx("cloc", { vol: 0.35 },
  tone({ wave: "square", duty: 0.3, freq: 700, to: 520, slide: 0.05, dur: 0.06, env: [0.001, 0.03, 0.5, 0.02] }),
  at(0.09, tone({ wave: "square", duty: 0.3, freq: 760, to: 900, slide: 0.08, dur: 0.1, env: [0.001, 0.04, 0.5, 0.04] })))
sfx("cloc2", { base: "cloc", pitch: 2 })

sfx("sentarse", { vol: 0.3 }, tone({ wave: "triangle", freq: "D4", to: "A3", slide: 0.08, dur: 0.1 }))
sfx("tirar", { vol: 0.45 }, // forcejear con la espada
  noise({ color: "brown", dur: 0.12, env: [0.005, 0.08, 0.3, 0.05], filter: { type: "bp", cutoff: 500 } }),
  tone({ wave: "triangle", freq: 140, to: 120, dur: 0.1 }))
sfx("espada", { vol: 0.5, fx: [reverb({ mix: 0.25 })] },
  tone({ wave: "fm", fm: { ratio: 3.5, index: 5, decay: 0.6 }, freq: "E5", dur: 0.6, env: [0.001, 0.3, 0.3, 0.6] }),
  at(0.15, tone({ ...UI, ...arp(["C5", "E5", "G5", "C6", "E6"], 0.08), dur: 0.6, vol: 0.5 })))
sfx("brillo", { vol: 0.3 }, tone({ wave: "fm", fm: { ratio: 5, index: 2, decay: 0.3 }, freq: "B6", dur: 0.25, env: [0.001, 0.15, 0.2, 0.2] }))
sfx("curar", { vol: 0.35 }, tone({ wave: "triangle", ...arp(["C5", "G5", "E6"], 0.1), dur: 0.4, vibrato: { rate: 6, depth: 0.2 } }))
sfx("rapido", { vol: 0.35 }, tone({ ...UI, freq: "C5", to: "C7", slide: 0.25, dur: 0.25 }))
sfx("hongo", { vol: 0.35 }, tone({ wave: "triangle", freq: "C5", to: "C3", slide: 0.5, dur: 0.5, vibrato: { rate: 5, depth: 1 } }))
sfx("deseo", { vol: 0.9, fx: [reverb({ mix: 0.3 })] }, // moneda a la fuente
  tone({ wave: "sine", freq: "E6", dur: 0.05 }),
  at(0.18, noise({ color: "pink", dur: 0.12, env: [0.005, 0.1, 0, 0.1], filter: { type: "lp", cutoff: 2000 } })))
sfx("tambor", { vol: 0.45 }, // la fuente gira el deseo
  ...Array.from({ length: 10 }, (_, i) => at(i * (0.05 + i * 0.012), tone({ ...UI, freq: i % 2 ? "G5" : "C6", dur: 0.03 }))))
sfx("comun", { vol: 0.4 }, tone({ ...UI, ...arp(["C5", "E5", "G5"], 0.08), dur: 0.3,  }))
sfx("raro", { vol: 0.45 }, tone({ ...UI, ...arp(["C5", "E5", "G5", "C6", "E6"], 0.07), dur: 0.5,  }))
sfx("epico", { vol: 0.45, fx: [reverb({ mix: 0.2 })] },
  tone({ ...UI, ...arp(["C5", "E5", "G5", "B5", "D6", "G6"], 0.07), dur: 0.8,  }),
  tone({ wave: "triangle", freq: "C3", dur: 0.8, vol: 0.5 }))
sfx("legendario", { vol: 0.5, fx: [reverb({ mix: 0.3 })] },
  tone({ wave: "square", duty: 0.5, ...arp(["C5", "E5", "G5", "C6", "G5", "C6", "E6", "G6"], 0.09), dur: 1.2, vol: 0.6 }),
  tone({ wave: "fm", fm: { ratio: 2, index: 3, decay: 1 }, freq: "C4", dur: 1.2, vol: 0.5 }),
  noise({ color: "white", dur: 1.2, env: [0.3, 0.5, 0.2, 0.4], filter: { type: "hp", cutoff: 6000 }, vol: 0.15 }))
sfx("error", { vol: 0.35 }, tone({ ...UI, freq: "E4", dur: 0.08 }), at(0.1, tone({ ...UI, freq: "C4", dur: 0.12 })))
sfx("viaje", { vol: 1, fx: [drive({ amount: 4 })] }, noise({ color: "pink", dur: 0.35, env: [0.1, 0.1, 0.4, 0.15], filter: { type: "bp", from: 400, to: 2500 } }))
sfx("secreto", { vol: 0.4, fx: [reverb({ mix: 0.25 })] }, tone({ ...UI, ...arp(["G5", "F#5", "D#5", "A4", "G#4", "E5", "G#5", "C6"], 0.075), dur: 0.6,  }))
sfx("gesto", { vol: 0.3 }, tone({ wave: "triangle", freq: "A5", to: "D6", slide: 0.05, dur: 0.08 }))

sfx("alarma", { vol: 0.4, fx: [drive({ amount: 1.5 })] },
  tone({ wave: "square", duty: 0.5, freq: "A4", to: "E5", slide: 0.22, dur: 0.25 }),
  at(0.3, tone({ wave: "square", duty: 0.5, freq: "A4", to: "E5", slide: 0.22, dur: 0.25 })),
  at(0.6, tone({ wave: "square", duty: 0.5, freq: "A4", to: "E5", slide: 0.22, dur: 0.25 })))
sfx("silbido", { vol: 0.3 }, tone({ wave: "sine", freq: 2200, to: 700, slide: 1.1, dur: 1.1, env: [0.05, 0.2, 0.8, 0.05], vibrato: { rate: 9, depth: 0.15 } }))
sfx("victoria", { vol: 0.45, fx: [reverb({ mix: 0.25 })] },
  tone({ wave: "square", duty: 0.25, ...arp(["G4", "C5", "E5", "G5", "E5", "G5", "C6"], 0.11), dur: 1.0, vol: 0.6 }),
  tone({ wave: "triangle", freq: "C3", dur: 1.0, vol: 0.6 }))

sfx("largada", { vol: 0.4 },
  tone({ wave: "square", duty: 0.25, freq: "A4", dur: 0.12 }),
  at(0.5, tone({ wave: "square", duty: 0.25, freq: "A4", dur: 0.12 })),
  at(1.0, tone({ wave: "square", duty: 0.25, freq: "A5", dur: 0.35 })))
sfx("crack", { vol: 0.5 }, noise({ color: "white", dur: 0.06, env: [0.001, 0.03, 0.3, 0.03], filter: { type: "bp", cutoff: 2500 } }),
  at(0.03, tone({ wave: "triangle", freq: 500, to: 200, dur: 0.06 })))
sfx("lluvia", { dur: 4, loop: true, vol: 1 }, noise({ color: "pink", dur: 4.5, filter: { type: "lp", cutoff: 3500 }, vol: 0.9 }),
  noise({ color: "white", dur: 4.5, filter: { type: "hp", cutoff: 5000 }, vol: 0.06, tremolo: { rate: 13, depth: 0.6 } }))

// Armas nuevas: cortes, estocada, giro, arco, tirador, bastón, desvío y rodada.
sfx("corte", { vol: 0.55 },
  noise({ color: "white", dur: 0.09, env: [0.004, 0.06, 0.2, 0.04], filter: { type: "bp", from: 2500, to: 7000 } }),
  at(0.01, tone({ wave: "triangle", freq: "C6", to: "G6", slide: 0.06, dur: 0.05, env: [0.001, 0.03, 0.2, 0.03], vol: 0.3 })))
sfx("corte2", { base: "corte", pitch: 2 })
sfx("corte_fuerte", { vol: 0.45, fx: [drive({ amount: 1.3 })] },
  noise({ color: "white", dur: 0.16, env: [0.004, 0.1, 0.3, 0.06], filter: { type: "bp", from: 1200, to: 7000 } }),
  tone({ wave: "sine", freq: 220, to: 70, dur: 0.12, env: [0.001, 0.06, 0.4, 0.05], vol: 0.6 }),
  at(0.03, tone({ wave: "fm", fm: { ratio: 3.5, index: 3, decay: 0.2 }, freq: "A6", dur: 0.08, env: [0.001, 0.1, 0.2, 0.12], vol: 0.35 })))
sfx("corte_leyenda", { vol: 0.6, fx: [reverb({ mix: 0.12, size: 0.3 })] },
  noise({ color: "white", dur: 0.16, env: [0.004, 0.1, 0.3, 0.06], filter: { type: "bp", from: 1500, to: 8000 } }),
  at(0.02, tone({ wave: "square", duty: 0.25, ...arp(["E6", "B6", "E7"], 0.04), dur: 0.14, env: [0.001, 0.06, 0.4, 0.1], vol: 0.25 })))
sfx("estocada", { vol: 0.65 },
  noise({ color: "pink", dur: 0.07, env: [0.002, 0.05, 0.1, 0.02], filter: { type: "hp", from: 1500, to: 5000 } }),
  tone({ wave: "triangle", freq: 330, to: 880, slide: 0.05, dur: 0.06, env: [0.001, 0.03, 0.3, 0.03], vol: 0.4 }))
sfx("giro", { vol: 0.5, fx: [drive({ amount: 1.4 })] },
  noise({ color: "pink", dur: 0.28, env: [0.03, 0.12, 0.4, 0.08], filter: { type: "bp", from: 400, to: 2500 }, tremolo: { rate: 14, depth: 0.5 } }),
  at(0.18, tone({ wave: "sine", freq: 150, to: 45, dur: 0.12, env: [0.001, 0.06, 0.4, 0.05] })))
sfx("cuerda", { vol: 0.3 }, tone({ wave: "triangle", freq: "A3", to: "E4", slide: 0.35, dur: 0.35, vibrato: { rate: 22, depth: 0.15 }, env: [0.01, 0.1, 0.5, 0.05] }))
sfx("flecha", { vol: 0.42 },
  tone({ wave: "triangle", freq: "E4", dur: 0.04, env: [0.001, 0.03, 0, 0.02], vol: 0.6 }),
  noise({ color: "white", dur: 0.12, env: [0.01, 0.08, 0.2, 0.04], filter: { type: "bp", from: 5000, to: 2000 } }))
sfx("disparo", { vol: 0.4, fx: [crush({ bits: 6 })] },
  noise({ color: "white", dur: 0.06, env: [0.001, 0.04, 0, 0.02], filter: { type: "lp", from: 7000, to: 1500 } }),
  tone({ wave: "square", duty: 0.5, freq: 520, to: 160, dur: 0.06, env: [0.001, 0.03, 0.3, 0.02], vol: 0.35 }))
sfx("hechizo", { vol: 0.35 },
  tone({ wave: "fm", fm: { ratio: 2, index: 2.5, decay: 0.3 }, freq: "E5", to: "B5", slide: 0.15, dur: 0.18, env: [0.01, 0.08, 0.5, 0.1], vibrato: { rate: 12, depth: 0.3 } }),
  noise({ color: "pink", dur: 0.15, env: [0.02, 0.08, 0.3, 0.05], filter: { type: "hp", cutoff: 4000 }, vol: 0.3 }))
sfx("explosion_chica", { vol: 0.55, fx: [crush({ bits: 8 })] },
  noise({ color: "brown", dur: 0.2, env: [0.002, 0.1, 0.4, 0.2], filter: { type: "lp", from: 3500, to: 300 } }),
  tone({ wave: "sine", freq: 160, to: 60, dur: 0.15 }))
sfx("desvio", { vol: 0.4 },
  tone({ wave: "fm", fm: { ratio: 3.5, index: 4, decay: 0.3 }, freq: "B6", dur: 0.06, env: [0.001, 0.12, 0.2, 0.15] }),
  noise({ color: "white", dur: 0.03, env: [0.001, 0.02, 0, 0.01], filter: { type: "hp", cutoff: 5000 } }))
sfx("rodar", { vol: 0.9, fx: [drive({ amount: 2 })] }, noise({ color: "brown", dur: 0.22, env: [0.02, 0.1, 0.4, 0.06], filter: { type: "bp", from: 700, to: 300 } }))
sfx("sin_energia", { vol: 0.3 }, tone({ ...UI, freq: "E4", to: "C4", slide: 0.08, dur: 0.1, env: [0.001, 0.04, 0.4, 0.04] }))
sfx("tranquilo", { vol: 0.3 }, tone({ wave: "triangle", ...arp(["G5", "E5", "C5"], 0.07), dur: 0.24, env: [0.005, 0.08, 0.5, 0.1] }))

bank("plaza_sfx", ["click", "abrir", "cerrar", "paso*", "recoger", "moneda", "golpe*", "espadazo", "dolor", "ko", "revivir", "lanzar", "explosion", "fuego", "eclosion", "cloc*", "sentarse", "tirar", "espada", "brillo", "curar", "rapido", "hongo", "deseo", "tambor", "comun", "raro", "epico", "legendario", "error", "viaje", "secreto", "gesto", "alarma", "silbido", "victoria", "largada", "crack", "lluvia", "corte*", "estocada", "giro", "cuerda", "flecha", "disparo", "hechizo", "explosion_chica", "desvio", "rodar", "sin_energia", "tranquilo"])
