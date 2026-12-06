// Íconos de objetos (16x16 con contorno), misma paleta que los íconos de la plaza.
pal({
  k: "#1a1932", w: "#ffffff",
  D: "#611e4a", R: "#811f4f", r: "#ad2f45", e: "#de523e",
  O: "#e67839", y: "#f0b541", Y: "#ffee83",
  M: "#307068", m: "#49a9a0", n: "#92e8c0", N: "#c8f3df",
  S: "#363d58", s: "#454a6a", b: "#686f99", l: "#a3a7c2", L: "#d1d3e1",
  G: "#2f5c43", g: "#3f943e", h: "#9dbd3b",
  U: "#4a2a2e", u: "#8a4b38", t: "#c27c4a", T: "#e8b07a",
  P: "#3e2a63", p: "#7a4b9c", q: "#b07cd6",
  C: "#283f73", c: "#3f6fb0", v: "#6fa2e0",
})
ramps("kDRreOyYw", "kMmnNw", "kSsblLw", "kGgh", "kUutTw", "kPpqw", "kCcvw")
const o = { selout: "k" }

sprite("casco", { ...o, mx: true }, `
....sss
..sblll
.sbllLL
.sblLLw
sbllLLL
sbll...
sbl.kkk
sbl.kkk
sbllkkk
.sb.kkk
.s.....`)

sprite("peto", { ...o, mx: true }, `
.ss....
sbls..s
sblllbl
.sblLLL
.sbllLw
.sblllL
.sbbllL
.sbblll
.ssbbll
..sssbb
...ssss`)

sprite("hombreras", o, `
...........
.sssss.....
sbllLLs....
sblLLwLs...
sbllLLLs...
sbbllLls...
.sbbblls...
..sbbbs....
...yyy.....`)

sprite("guantes", o, `
..uu.uu....
.utttttu...
.uttTTTtu..
.utTTTTtu..
.utTTTTtuu.
.uttTTttttu
.uuttttttu.
..UuuuuuU..
..yYYYYYy..
..UUUUUUU..`)

sprite("botas", o, `
..UUUU.....
..utTU.....
..utTU.....
..utTU.....
..utTU.....
..uttUUU...
..utttTTuU.
..uutttttuU
..UUUUUUUUU`)

sprite("pantalones", { ...o, mx: true }, `
.yyyyyy
.cccccc
.cvvvcc
.cvvccc
.cvvc..
.cvvc..
.cvvc..
.cvvc..
.cccc..
.CCCC..`)

sprite("capa", { ...o, mx: true }, `
....yyy
..rrYrr
.rreerr
.rreerr
rreerrr
rreerrr
rrerrrr
rrerrrr
RrrrrRr
.RRRRRR`)

sprite("anillo", { ...o, mx: true }, `
.....n
....nNw
.....m
...yyyy
..yY..y
.yY....
.yY....
.yy....
..yy..y
...yyyy`)

sprite("collar", { ...o, mx: true }, `
.y.....
.y.....
..y....
..y....
...y...
....y..
.....yy
.....qq
....pqw
....ppq
.....pp`)

sprite("abalorio", { ...o, mx: true }, `
.....y
....yYy
.....y
...pppp
..pqqqq
.pqwqqq
.pqqqqp
.ppqqpp
..pppp
...ppp`)

sprite("escudo", { ...o, mx: true }, `
yyyyyyy
yccccvv
ycvvvvw
ycvvvvv
ycvvyyy
ycvvYYY
.ycvvvv
.yccvvv
..yccvv
...yccc
....yyy`)

sprite("arco", o, `
.....uu....
....utU....
...utU..l..
..utU...l..
..tU....l..
.ut.....l..
.ut....yYO.
.ut.....l..
..tU....l..
..utU...l..
...utU..l..
....utU....
.....uu....`)

sprite("baston", o, `
.........qq.
........qwqq
.......pqqqp
.......Ppppu
......Uu.pU.
.....Uu.....
....Uu......
...Uu.......
..Uu........
.Uu.........
Uu..........`)

sprite("pocion_roja", { ...o, mx: true }, `
.....uu
.....tt
.....LL
....L..
...Lerr
..Leerr
..Lewrr
..Lerrr
..LrrrR
...LRRR`)
sprite("pocion_azul", { base: "pocion_roja", swap: { e: "v", r: "c", R: "C" } })
sprite("pocion_verde", { base: "pocion_roja", swap: { e: "h", r: "g", R: "G" } })

sprite("trigo", o, `
..y...y...y..
.yYy.yYy.yYy.
.yYy.yYy.yYy.
.yYy.yYy.yYy.
..yh.yYy.hy..
...h..h..h...
....h.h.h....
.....hhh.....
.....yYy.....
.....hhh.....
....h.h.h....`)

sprite("madera", o, `
....uuuuuuuu.
...utttttttTu
..uTUUuttttTu
..uUtTuttttTu
..uTUUutttTu.
...uuuuuuuu..
.uuuuuuuu....
uTUUuttttu...
uUtTutttTTu..
uTUUutttTu...
.uuuuuuuu....`)

sprite("mineral", o, `
....ssss....
...sblllbs..
..sblYYlbbs.
.sbbYyylbbs.
.sbllyyblbs.
.sbblllbbbs.
..ssbbbbbs..
...sssssss..`)

sprite("pergamino", o, `
.TTTTTTTTT.
tTwwwwwwTTt
.tTTTTTTTt.
..TwwwwwT..
..TbbbbwT..
..TwwwwwT..
..TbbbwwT..
..TwwwwwT..
.tTTTTTTTt.
tTwwwwwwTTt
.TTTTTTTTT.`)

sprite("llave", o, `
.yyy.........
yY.Yy........
yY.Yyyyyyyyyy
yYYYy...y.y..
.yyy....y....`)

sprite("cofre", { ...o, mx: true }, `
.uuuuuu
utttttt
uTTTTTT
uuuuuuu
uttttyy
uttttYw
uttttyy
utttttt
uuuuuuu`)

sprite("pez", o, `
......mm.....
....mmnnm..m.
..mmnNnnmmmm.
.mnNwNnnnmmm.
mnkNnnnnmm.m.
.mnnnnnmmm.m.
..mmmmmm.....`)

sprite("bota_vieja", o, `
..ss.......
..sb.......
..sb.......
..sbb......
..sbbbs....
..sbbbbbs..
..sbbbbbbs.
..sssssssss
...l.l.l...`)

sprite("mochila", { ...o, mx: true }, `
.....uu
....u..
...uuuu
..utttt
.utTTTT
.utTyyy
.utTyYw
.utTyyy
.utTTTT
.uttttt
..uuuuu`)


// ── armas nuevas (familias) ──
sprite("espada", o, `
..........lL
.........lLw
........lLl.
.......lLl..
......lLl...
..y..lLl....
..yYlLl.....
...yYl......
...uyYy.....
..ut..yy....
.ut.........
.u..........`)

sprite("lanza", o, `
..........lw
.........lLL
........lLl.
.......rt...
......et....
.....ut.....
....ut......
...ut.......
..ut........
.ut.........
ut..........`)

sprite("hacha", o, `
....lll.....
...lLLLl....
..lLLwLl....
..lLLtUL....
...llUtl....
.....ut.....
....ut......
...ut.......
..ut........
.ut.........
ut..........`)

sprite("martillo", o, `
...cccc.....
..cvvvvc....
..cvwvvcu...
..cvvvvtc...
...ccttc....
.....ut.....
....ut......
...ut.......
..ut........
.uY.........
uY..........`)

sprite("honda", o, `
.u.....u..
.tu...ut..
..tu.ut...
...rrr....
...rer....
....t.....
....u.....
....t.....
....u.....`)

sprite("ballesta", o, `
.uu.......
.tUu......
..lUu.....
..ltttttll
..lUu..TLw
.ttUu.....
.tuu......
..........`)

sprite("trabuco", o, `
......SSs.
.....Ssbbl
....Ssbl..
...uSl....
..utS.....
.utUeO....
ututU.....
uut.......`)

sheet("objetos", ["mochila","casco","peto","hombreras","guantes","botas","pantalones","capa","anillo","collar","abalorio","escudo","arco","baston","pocion_roja","pocion_azul","pocion_verde","trigo","madera","mineral","pergamino","llave","cofre","pez","bota_vieja","espada","lanza","hacha","martillo","honda","ballesta","trabuco"], { pad: 1, cols: 8 })
