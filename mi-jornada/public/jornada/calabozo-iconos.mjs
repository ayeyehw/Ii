// Íconos de las bendiciones: todas son la misma medalla de 22x22 con el color de su familia, y encima un dibujo de una sola mano.
// Cada letra es un material; la luz (arriba a la izquierda) y la sombra se calculan del borde. Mayúscula: brillo. x: hueco oscuro.
// Las que se te ven puestas usan el mismo motivo que llevas encima (corona de fuego, astas, aureola, murciélago…).
const M = { // sombra → brillo, el tono se corre hacia el violeta abajo y hacia el amarillo arriba
  f: ['#a3263a', '#ec5a34', '#ffae3a', '#fff2a0'], c: ['#d8782c', '#ffc044', '#ffe884', '#fffbe0'], i: ['#2c62ac', '#58b0ec', '#aee4ff', '#ffffff'], y: ['#b8661c', '#f6b82c', '#ffe45c', '#fffbd0'], g: ['#24604a', '#4fa838', '#a4e04c', '#f2ffc0'],
  r: ['#7a1840', '#cc2c48', '#ff6468', '#ffd0c0'], u: ['#40246e', '#7a48bc', '#b684f0', '#f0dcff'], b: ['#8c6e84', '#d4bca8', '#fbf0d8', '#ffffff'], m: ['#46587c', '#8ea4c4', '#d8e6f4', '#ffffff'], w: ['#5a2c34', '#965040', '#cc8850', '#f4c888'],
  p: ['#a03868', '#ec6c98', '#ffacc0', '#fff0f0'], n: ['#241c48', '#40387c', '#6860b0', '#b0a8f0'], s: ['#4c4660', '#7c768c', '#b0aab8', '#e4e0e0'], t: ['#1c5a70', '#2c9c98', '#6cdcb8', '#e0fff0'],
};
const O = '#1c1230';
export const MEDALLA = { // [borde oscuro, borde, borde claro, fondo, fondo claro]
  fuego: ['#7c2030', '#d8502c', '#ffa04c', '#3c1430', '#5a1e38'], rayo: ['#7c4a18', '#d89c28', '#ffe070', '#2c1c48', '#443068'], escarcha: ['#24508c', '#4c9cd8', '#b0e4ff', '#142850', '#20407a'],
  sangre: ['#6c1438', '#c02c4c', '#ff7c80', '#30102c', '#4c1838'], hueso: ['#6c5468', '#b8a094', '#f4e8d0', '#30263c', '#483a54'], sombra: ['#3c2064', '#7848b4', '#bc90f0', '#1c1238', '#302056'], oro: ['#885018', '#dc9c2c', '#ffe07c', '#3c1c38', '#5c2c44'], acero: ['#3c4c70', '#7c94b8', '#d4e4f4', '#1c2440', '#2c3a60'],
};
const D = {
  // ---- fuego ----
  brasas: ['......f......', '......ff.....', '..f..fff.....', '..ff.fffff...', '..ffffccff.f.', '.fffcfcccfff.', '.ffcccCccfff.', '.ffccCCCccff.', '..fcccCcccf..', '...ffcccff...', '.w..wwwww..w.', 'wwwwwwwwwwwww', '.w.www.www.w.'],
  polvora: ['.........y...', '........yCy..', '.......w.y...', '.....ww......', '....nn.......', '...nnnn......', '..nnnnnnn....', '.nnNnnnnnn...', '.nNNnnnnnn...', '.nnNnnnnnn...', '.nnnnnnnnn...', '..nnnnnnn....', '...nnnnn.....'],
  halo: ['.....f...f...', '..f..ff.ff...', '..ff.fffff.f.', '.fff.....fff.', '.ff.......ff.', 'ff...ccc...f.', '.f..ccCcc..ff', '.f..cCCcc..ff', 'ff..ccccc..f.', '.ff..ccc..ff.', '.fff.....fff.', '..f.fffff.f..', '.....f.ff....'],
  orbita: ['......n......', '..c...nnn....', '.cCc.........', '..c....uu....', '.....uunnuu..', '....u.nnnn.u.', '....u.nNNn.u.', '....u.nnnn.u.', '.....uunnuu..', '..c....uu....', '.cCc.....c...', '..c.....cCc..', '.........c...'],
  ceniza: ['...sss.sss...', '..sssssssss..', '.ssssfssssss.', '.sssffsssfss.', '.ssfcfssffss.', '.sssffsfcfss.', '.ssssfsffsss.', '.sfsssssfsss.', '.sffsssssss..', '..sfcfsssss..', '..ssffssss...', '...sssssss...', '.....sss.....'],
  estela: ['..ff.........', '.fccff.......', '..fccccf.....', '....fcCccf...', '.f....fcCcf..', '..f....fcCcf.', '........cCcf.', '....f...fcCcf', '........fcCcf', '..f.....fcCf.', '.......fcCcf.', '......fccff..', '....ffff.....'],
  // ---- rayo ----
  tormenta: ['....sss......', '..sssssss....', '.sssSssssss..', '.ssSSssssssss', 'sssssssssssss', '.sssssssssss.', '......yyy....', '.....yyy.....', '....yyyyy....', '......yy.....', '.....yy......', '....yy.......', '....y........'],
  chispa: ['........yy...', '.......yyy...', '......yyy....', '.....yyy.....', '....yyyyyyy..', '...yyyyyyy...', '......yyy....', '.....yyy.....', '....yyy......', '...yyy.......', '..yyy........', '..yy.........', '..y..........'],
  rebote: ['.........mmmm', '..........mmm', '.........mmmm', '........mm.mm', '.m.....mm....', '..m...mm.....', '...m.mm......', '....mm.......', '...y.y.......', '..y...y......', 'nnnnnnnnnnnnn', '.nnnnnnnnnnn.', '.............'],
  embestida: ['..yy.........', '...yy...bbb..', '.....y.bbbbb.', '.yy...bbbbbbb', '...yybbxbbxbb', '......bxbbxbb', 'yyyy..bbbbbbb', '...yy..bbbbb.', '......yybbb..', '.yy..yy..b...', '...yyy.......', '..yy.........', '.............'],
  pies: ['.............', '....wwwww....', '....wwwww..i.', '....wwwww.ii.', '....yyyyyiiii', '....wwwwwiii.', '....wwwwwii..', '...wwwwwwi...', '.wwwwwwwww...', 'wwwwwwwwww...', 'wwwwwwwwww...', 'bbbbbbbbbb...', '.............'],
  carrerilla: ['.....yy......', '....yyyy.....', '...yyyyyy....', '..yyy..yyy...', '.yy......yy..', '.....yy......', '....yyyy.....', '...yyyyyy....', '..yyy..yyy...', '.yy......yy..', '.....ff......', '....ffff.....', '...ff..ff....'],
  reflejo: ['.........mm..', '........mmm..', '.......mmm...', '......mmm....', '.y...mmm.....', '..y.mmm...i..', '.yyCmm...iii.', '..CCCy..iIIii', '.yyCy....iii.', '..y.y.y...i..', '.y..y........', '....y........', '.............'],
  // ---- escarcha ----
  escarcha: ['......i......', '......i......', '..i...ii..i..', '..i..iii..i..', '.ii..iIi..ii.', '.iii.iIi.iii.', '.iIi.iIi.iIi.', '.iIiiiIiiiIi.', '.iiiIiiiIiii.', '..iiiiiiiii..', '..nnnnnnnnn..', '...nnnnnnn...', '.............'],
  cristal: ['.............', '..iii...iii..', '.iiiii.iiiii.', 'iiIIiiiiiiiii', 'iIIiiiiiiiiii', 'iIiiiiiiiiiii', 'iiiiiiiiiiiii', '.iiiiiiiiiii.', '..iiiiiiiii..', '...iiiiiii...', '....iiiii....', '.....iii.....', '......i......'],
  desvio: ['.............', 'mmmmmmm...y..', 'miiiiim..y..y', 'miIIiim.y.yy.', 'miIiiim..yy..', 'miIiiim.yyrr.', 'miiiiimyy.rRr', 'miiiiim.yyrr.', 'miiiiim..yy..', '.miiim..y.yy.', '.mmimm...y..y', '..mmm.....y..', '...m.........'],
  // ---- sangre ----
  sed: ['.............', 'rr.........rr', 'rrr.r...r.rrr', 'rrrrrr.rrrrrr', 'rrrrrrrrrrrrr', 'rrrryrrryrrrr', 'rr.rrrrrrr.rr', 'r...rbrbr...r', '....rbrbr....', '.....rrr.....', '......r......', '......r......', '.............'],
  espinas: ['......r......', '......r......', '..r..rrr..r..', '...r.rrr.r...', '....rrrrr....', '..rrrpppprr..', 'rrrrpppppprrr', '..rrpppppr...', '....rrrrr....', '...r.rrr.r...', '..r..rrr..r..', '......r......', '......r......'],
  costra: ['.............', '..rrr...rrr..', '.rrrrr.rrrrr.', '.rRRrrxrrrrr.', '.rRrrxxrrrrr.', '.rrrrrxrrrrr.', '..wwwwwwwww..', '..wbwwwwwbw..', '...wwwwwww...', '....rrrrr....', '.....rrr.....', '......r......', '.............'],
  rencor: ['.............', 'r...........r', 'rr.........rr', '.rrrrrrrrrrr.', '.rrrrrrrrrrr.', '.rxxrrrrrxxr.', '.rrxxrrrxxrr.', '.rryxrrrxyrr.', '.rrrrrrrrrrr.', '..rrbxbxbrr..', '..rrxbxbxrr..', '...rrrrrrr...', '.............'],
  alborde: ['.............', '..rrr...rrr..', '.rrrrr.rrrrr.', '.rRRrrxrrrrr.', '.rRrrx.xrrrr.', '.rrrx...xrrr.', '.rrrrx.xrrrr.', '..rrrxxrrrr..', '...rrxrrrr...', '....rrxrr....', '.....rrr.....', '......r......', '......r......'],
  // ---- hueso ----
  hueso: ['.bb...b...bb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bbbbbbbbbbb.', '.bxxbbbbbxxb.', '.bxxxbbbxxxb.', '.bxxbbxbbxxb.', '.bbbbxxxbbbb.', '..bbbbbbbbb..', '...bxbxbxb...', '...bbbbbbb...', '....bbbbb....', '.............'],
  astillas: ['..........bb.', '.b......bbbb.', '.bb....bbbb..', '..bb..bbbb...', '..bbbbbbb....', '...bbbbb.....', '....bbbb..b..', '...bbbbbbbbb.', '..bbb..bbbb..', '.bbb....bb...', '.bb......b...', '..........b..', '.............'],
  coraza: ['.............', '.bbb.....bbb.', 'bbbbbb.bbbbbb', 'bbbbbbbbbbbbb', 'bbbbbbbbbbbbb', '..bbxxbxxbb..', '..bbbbbbbbb..', '..bxxxbxxxb..', '..bbbbbbbbb..', '..bxxxbxxxb..', '...bbbbbbb...', '....bbbbb....', '.............'],
  segunda: ['...yyyyyyy...', '..y.......y..', '...yyyyyyy...', '.............', '....bbbbb....', '...bbbbbbb...', '...bxxbxxb...', '...bxxbxxb...', '...bbbxbbb...', '....bbbbb....', '....bxbxb....', '....bbbbb....', '.............'],
  estatua: ['...sssssss...', '..ssSSsssss..', '.ssSsssssssss', '.ssssssssssss', '.ssxxxsxxxsss', '.ssxxxsxxxsss', '.sssssssssss.', '.sssssxsssss.', '.sssxxxxxsss.', '..sssssssss..', '.ggsssssssgg.', 'gggggsssggggg', '.............'],
  pisoton: ['....bbbb.....', '....bbbb.....', '....bbbb.....', '....bbbbb....', '....bbbbbbb..', '...bbbbbbbbb.', '...bbbbbbbbb.', '.............', '.s.sssssss.s.', 's.sssssssss.s', '..s.s.s.s.s..', '.s....s....s.', '.............'],
  // ---- sombra ----
  veneno: ['......g......', '......g......', '.....ggg.....', '.....ggg.....', '....ggggg....', '...ggggggg...', '..gGGgggggg..', '..gGggggggg..', '..gggxgxggg..', '..gggggggggg.', '...gggxgggg..', '....ggggg....', '.............'],
  telarana: ['b.....b.....b', '.b....b....b.', '..bbbbbbbbb..', '..bb..b..bb..', '..b.b.b.b.b..', '..b..uuu..b..', 'bbbbbuuubbbbb', '..b..uuu..b..', '..b.b.b.b.b..', '..bb..b..bb..', '..bbbbbbbbb..', '.b....b....b.', 'b.....b.....b'],
  espanto: ['..n.......n..', '..nn.....nn..', '..nnnnnnnnn..', '.nnnnnnnnnnn.', '.nCCnnnnnCCn.', '.nCCCnnnCCCn.', '.nnCCnnnCCnn.', '.nnnnnnnnnnn.', '.nbnbnbnbnbn.', '.nxbxbxbxbxn.', '.nbxbxbxbxbn.', '..nnnnnnnnn..', '...nnnnnnn...'],
  campanazo: ['.....yyy.....', '......y......', '.....yyy.....', '....yyyyy....', '...yyyyyyy...', '...yYyyyyy...', 'u..yYyyyyy..u', '.u.yYyyyyy.u.', 'u..yyyyyyy..u', '..yyyyyyyyy..', '.yyyyyyyyyyy.', '.....www.....', '......w......'],
  verdugo: ['..mm.....w...', '.mmmm...ww...', 'mmmmmm.ww....', 'mMmmmmmw.....', 'mMmmmmww.....', 'mmmmmwwm.....', '.mmmwwmmm....', '..mwwmmmm....', '..ww.mmm.....', '.ww..........', 'ww...........', 'w............', '.............'],
  fantasma: ['....uuuuu....', '...uuuuuuu...', '..uuUUuuuuu..', '..uUuuuuuuu..', '..uxxuuxxuu..', '..uxxuuxxuu..', '..uuuuuuuuu..', '..uuuxxuuuu.u', '..uuuuuuuuuuu', '.uuuuuuuuuuu.', 'uuuuuuuuuuu..', '.uu.uuu.uu...', '.....u.......'],
  sangria: ['.........mm..', '........mmm..', '.......mmm...', '......mmm....', '.....mmm.....', '.w..mmm......', '.ww.mm.......', '..wwm........', '..www........', '.ww.ww...r...', '.w......rrr..', '........rRr..', '.........r...'],
  danza: ['......u......', '..u..uuu..u..', '.uuu.uUu.uuu.', '.uUu.uUu.uUu.', '.uUu.uUu.uUu.', '.uUu.uUu.uUu.', '.uUu.uUu.uUu.', '.uuu.uuu.uuu.', '.uuuyyyyyuuu.', 'yyyyy.w.yyyyy', '..w...w...w..', '..w...y...w..', '..y.......y..'],
  // ---- oro ----
  iman: ['.rrr.....rrr.', '.rrr.....rrr.', '.rrr.....rrr.', '.rrr.....rrr.', '.rrr.....rrr.', '.rrrr...rrrr.', '..rrrrrrrrr..', '...rrrrrrr...', '....rrrrr....', '.............', '..y...y...y..', '.yyy.yyy.yyy.', '..y...y...y..'].reverse(),
  suerte: ['....gg.gg....', '...gggggggg..', '...gGggGggg..', '....ggggg....', '.gg..ggg..gg.', 'gggg.ggg.gggg', 'ggGggggggGggg', 'gggggggggggg.', '.ggg.ggg.ggg.', '......gg.....', '......g......', '.....gg......', '....gg.......'],
  doble: ['.....yyyyy...', '....yyYYyyy..', '....yyyyyyy..', '.....yyyyy...', '..yyyyy......', '.yyYYyyyyyy..', '.yyyyyyyYYyy.', '..yyyyyyyyyy.', '.yyyyyyyyyy..', 'yyYYyyyyyy...', 'yyyyyyyyYYyy.', '.yyyyyyyyyyy.', '....yyyyyyy..'],
  alcancia: ['......yyy....', '......yYy....', '......yyy....', '...pp........', '..pppppppp...', '.ppPPxxxppp..', 'ppPpppppppppp', 'ppxpppppppp.p', 'pppppppppppp.', '.ppppppppppp.', '..ppppppppp..', '..pp.pp.pp...', '.............'],
  gallina: ['...rr........', '..rrr........', '..bbbb.......', '.bbxbb....bb.', 'yybbbb...bbbb', '.rbbbbbbbbbb.', '..bbbbbbbbbb.', '..bbbBBbbbbb.', '...bbbbbbbb..', '....bbbbbb...', '.....y..y....', '..bb.y..y....', '..bb.........'],
  fuente: ['......i......', '....i.i.i....', '...i..i..i...', '......r......', '..sssssssss..', '..siiiiiiis..', '...sssssss...', '.....sss.....', '.....sss.....', '.sssssssssss.', '.siiiiiiiiis.', '..sssssssss..', '...sssssss...'],
  // ---- acero ----
  filo: ['..........mmm', '.........mmmm', '........mmMm.', '.......mmMm..', '......mmMm...', '.....mmMm....', '.y..mmMm.....', '.yymmMm......', '..yymm.......', '..wyyy.......', '.www.yy......', 'www..........', 'yw...........'],
  eco: ['.......u....m', '......u....mm', '.....u....mm.', '....u....mMm.', '...u....mMm..', '..u....mMm...', '.u..y.mMm....', '.....ymm.....', '.....yyy.....', '....ww.yy....', '...ww........', '..yw.........', '.............'],
  mazazo: ['...mmmmmm....', '..mmmmmmmm...', '..mMMmmmmm...', '..mMmmmmmm...', '..mmmmmmmm...', '...mmmmmm....', '.....ww......', '.....ww......', '.....ww......', '.....ww......', '.....ww......', '.....yy......', '.............'],
  frenesi: ['mm.........mm', 'mmm.......mmm', '.mmm.....mmm.', '..mmm...mmm..', '...mmm.mmm...', '....mmmmm....', '.....mmm.....', '....mmmmm....', '.yymmm.mmmyy.', '..yym...myy..', '..wyy...yyw..', '.ww.......ww.', 'ww.........ww'],
  caraacara: ['.............', 'm...........m', 'mm.........mm', '.mm...y...mm.', '..mm.yyy.mm..', '...mmyCymm...', '....yCCCy....', '...mmyCymm...', '.y.m.yyy.m.y.', '.yy...y...yy.', '..yy.....yy..', '.ww.y...y.ww.', 'ww.........ww'],
  atraviesa: ['...r.........', '..rrr........', '..rRrr.......', '..rrrr...y...', '..rrrr....y..', '..rrrr.....y.', 'wwwwwwwmmmmmm', '..rrrr.....y.', '..rrrr....y..', '..rrrr...y...', '..rrrr.......', '..rrr........', '...r.........'],
  tajo: ['m...mmm......', '......mmmm...', '.m......mmm..', '...m.....mmm.', '..........mMm', 'mmmm......mMm', '..........mMm', 'mmmmmm....mMm', '..........mMm', '...m.....mMm.', '.m......mMm..', '......mmmm...', 'm...mmm......'],
};
export const CON_ICONO = Object.keys(D);
export const LADO_ICONO = 22;
// colores del ícono: función (x, y) → '#hex' o null. Sin lienzo, para poder probarlo.
export function icono(k, fam, suelto = false) {
  const L = LADO_ICONO, N = 13, C = MEDALLA[fam] || MEDALLA.acero, out = new Array(L * L).fill(null), f = D[k], en = (x, y) => { const c = f?.[y]?.[x]; return c && c !== '.' ? c : null; };
  const esq = (x, y) => { const a = Math.min(x, L - 1 - x), b = Math.min(y, L - 1 - y); return a + b < 3 || (a < 1 && b < 3) || (b < 1 && a < 3); }, borde = (x, y, n) => { for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = x + i, Y = y + j; if (Math.abs(i) + Math.abs(j) <= n && (X < 0 || Y < 0 || X >= L || Y >= L || esq(X, Y))) return true; } return false; };
  if (!suelto) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { if (esq(x, y)) continue; out[y * L + x] = borde(x, y, 1) ? O : borde(x, y, 2) ? (x + y < L - 3 ? C[2] : x + y > L + 4 ? C[0] : C[1]) : borde(x, y, 3) ? (x + y < L - 2 ? C[0] : C[1]) : x + y < L - 1 ? C[4] : C[3]; }
  if (!f) return out;
  const ox = 4 + Math.floor((N - f[0].length) / 2) + 1, oy = 5, pon = (x, y, h) => { if (x >= 0 && y >= 0 && x < L && y < L) out[y * L + x] = h; };
  for (let y = -1; y <= N; y++) for (let x = -1; x <= N; x++) if (!en(x, y) && (en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1))) pon(x + ox, y + oy, O);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = en(x, y); if (!c) continue; const m = c.toLowerCase(), g = M[m]; if (!g) { pon(x + ox, y + oy, O); continue; }
    const igual = (a, b) => en(a, b)?.toLowerCase() === m, luz = !igual(x, y - 1) || !igual(x - 1, y), som = !igual(x, y + 1) || !igual(x + 1, y); pon(x + ox, y + oy, c !== m ? g[3] : g[luz && !som ? 2 : som && !luz ? 0 : luz ? 2 : 1]); }
  return out;
}
export function pintarIconos(bend, suelto = false, doc = document) { // suelto: solo el dibujo, para el mundo (pedestales, tienda)
  return Object.fromEntries(CON_ICONO.map((k) => { const c = doc.createElement('canvas'); c.width = c.height = LADO_ICONO; const g = c.getContext('2d'); icono(k, bend[k]?.fam, suelto).forEach((h, i) => { if (h) { g.fillStyle = h; g.fillRect(i % LADO_ICONO, Math.floor(i / LADO_ICONO), 1, 1); } }); return [k, c]; }));
}
