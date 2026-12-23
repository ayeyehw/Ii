// Bendiciones puestas: lo que tomas se te ve encima, sobre cualquiera de los personajes (cuadros de 24x24 con el mismo cuerpo).
// Se arma en un lienzo de 44x44 con el personaje en (10, 16): capa 0 detrás, 1 y 2 delante. Las de cabeza se apilan.
export const MX = 10, MY = 16, LADO = 44; const O = '#1d1a2c';
const P = {a: '#8c2430', b: '#de523e', c: '#ffab3d', d: '#fff1a8', e: '#2f6aa8', f: '#5fb8e8', g: '#bfe9ff', h: '#ffffff', i: '#5c5cd0', j: '#ffd84a', k: '#fff9c8', l: '#2c5a34', m: '#5cae34', n: '#b4ec4c', o: '#6c1830', p: '#b8283c', q: '#e8505a', r: '#2c1c4c', s: '#5c3c94', t: '#9a70d8', u: '#d0b0ff', v: '#c87820', w: '#ffd45c', x: '#fff8d0', y: '#5a6a8c', z: '#b4c4dc', A: '#eef6ff', B: '#8a5a34'};
// ancla: 'corona' (borde de arriba de la cabeza, se apila), 'hombro' (atrás), 'cara', 'aire'. pos: columna y fila del borde de arriba izq. respecto del ancla
export const PUESTAS = {
  ascua: {nom: 'Ascua', ojos: ['#ff7a2c', '#ffe88a'], corona: 7, piezas: [{ancla: 'corona', dx: -6, dy: -8, capa: 1, f: [
    ['.......b....', '..b...bb....', '..bb..bcb.b.', '.bcb.bccb.bb', '.bccbbcdcbcb', 'bbcdccddccdb', 'bcdddddddcb.', '.bccddddcb..', '..bbcccbb...'],
    ['....b.......', '....bb..b...', '.b.bcb.bb...', '.bbbccbbcb..', '.bcbcdcbccb.', 'bbccddccdcb.', '.bcdddddddcb', '..bcddddccb.', '...bbcccbb..'],
    ['......b.....', '.b...bb...b.', '.bb.bcb..bb.', '.bcbbccb.bcb', 'bbccbcdcbccb', 'bcddcdddcdcb', '.bcdddddddb.', '..bccddddb..', '...bbccbb...']]}]},
  escarcha: {nom: 'Escarcha', ojos: ['#3f9fe0', '#dff6ff'], pies: ['#5fb8e8', '#bfe9ff', '#ffffff'], corona: 5, piezas: [{ancla: 'corona', dx: -6, dy: -7, capa: 1, f: [
    ['.....hg.....', '.....hg.....', '.hg..hgf....', '.hgf.hgf.hg.', '.hgf.hgf.hgf', 'hggfhggfhggf', 'gggffggffgfe', '.ffeeffeefe.']]},
    {ancla: 'aire', dx: -9, dy: 6, capa: 2, f: [['.h................', 'hgh...............', '.h................', '..................', '.................g'], ['.................h', '.g..............hgh', '.................h', '..................', '..................']]}]},
  chispa: {nom: 'Tronador', ojos: ['#ffe24a', '#ffffff'], piezas: [{ancla: 'corona', dx: -9, dy: -7, capa: 0, corto: 1, f: [
    ['jk..............kj', '.jk............kj.', '..jk..........kj..', '.jkk..........kkj.', '..jk..........kj..', '...jk........kj...', '....jk......kj....', '.....jj....jj.....', '......jj..jj......'],
    ['.jk............kj.', 'jk..............kj', '.jk............kj.', '..jkk........kkj..', '...jk........kj...', '..jk..........kj..', '...jk........kj...', '.....jj....jj.....', '......jj..jj......']]},
    {ancla: 'aire', capa: 2, f: [['k..............', 'jk.............', '.j.............', '...............', '..............k', '.............kj', '.............j.'], ['...............', '..............k', '.............kj', 'k............j.', 'jk.............', '.jk............', '..j............']], dx: -7, dy: 13}]},
  ponzona: {nom: 'Ponzoña', ojos: ['#8ae02c', '#eaffb0'], baba: 1, piezas: [{ancla: 'cara', dx: 1, dy: 3, capa: 2, f: [
    ['nnnn', 'm.mn', 'm..m', '...m', '....'], ['nnnn', 'mm.n', '.m.m', '.m.m', '...m'], ['nnnn', 'm.mm', '...m', 'm...', '...m']]},
    {ancla: 'aire', dx: -5, dy: 3, capa: 2, f: [['...............n', '..............n.n', '...............n'], ['..............n', '................', 'n...............', '................'], ['nn..............', 'nn...............', '................n']]}]},
  sangre: {nom: 'Vampiro', ojos: ['#e0283c', '#ff9aa0'], piezas: [{ancla: 'hombro', dx: -6, dy: 0, capa: 0, f: [
    ['.....pqqpqqqqpo', '....pqpppppppo.', '...ppqppppppo..', '..opqpppppppo..', '..opqpoppppo...', '.opqpooppppo...', '.opppoopppo....', '.op.oo.oo......'],
    ['.....pqqpqqqqpo', '...ppqpppppppo.', '..pqqpppppppo..', '.opqpppppppo...', 'opqpooppppo....', 'oppooopppo.....', '.oo..oppo......', '......oo.......']]},
    {ancla: 'cara', dx: 1, dy: 2, capa: 2, plano: 1, f: [['h.h']]}]},
  umbra: {nom: 'Umbra', ojos: ['#b07ef0', '#f0e0ff'], piezas: [{ancla: 'hombro', dx: -10, dy: -7, capa: 0, f: [
    ['..t...................t..', '.tst.................tst.', 'tssst...............tssst', 'tsssstt...........ttsssst', 'srssssst.........tsssssrs', 'srsssssst.......tssssssrs', '.rsrsssss.......sssssrsr.', '.r.rssrss.......ssrssr.r.', '....r.rss.......ssr.r....'],
    ['.........................', '.........................', '..ttt...............ttt..', 'ttssstt...........ttssstt', 'ssssssst.........tsssssss', 'srsssssst.......tssssssrs', 'srsrsssss.......sssssrsrs', 'r.r.srsss.......sssrs.r.r', '......rss.......ssr......']]},
    {ancla: 'cara', dx: -8, dy: -7, capa: 1, f: [['u...............u', 'tu.............ut', 'st.............ts', 'sst...........tss', 'rsst.........tssr', '.rss.........ssr.']]}]},
  luz: {nom: 'Alba', ojos: ['#e8a030', '#fff8d0'], piezas: [{ancla: 'corona', dx: -5, dy: -6, capa: 1, corto: 1, f: [['..wxxxxxw..', '.w.......w.', '..vwwwwwv..'], ['..wwxxxxx..', '.x.......w.', '..vwwwwwv..']]}]},
  filos: {nom: 'Lluvia de filos', piezas: [{ancla: 'hombro', dx: -7, dy: -12, capa: 0, f: [['...............................', '...............................', '...............................', '...............................', 'A.............................A', 'Az...........................zA', '.Az.........................zA.', '..Az.......................zA..', '...Az.....................zA...', '....Az...................zA....', '....Az...................zA....', '.....Az.................zA.....', '......Az...............zA......', '......Az...............zA......', 'A......Az.............zA......A', '.Azz...www...........www...zzA.', '...Azz...................zzA...', '.....Azw...............wzA.....', '...............................']]}]},
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// cuadro: Uint8 RGBA 24x24 del personaje; base: su cuadro quieto (para saber cuánto bajó la cabeza)
export function vestir(px, L, t = 0) {
  const W = LADO, out = new Uint8ClampedArray(W * W * 4), op = (x, y) => x >= 0 && y >= 0 && x < 24 && y < 24 && px[(y * 24 + x) * 4 + 3] > 0, lum = (x, y) => { const i = (y * 24 + x) * 4; return 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]; };
  const p = new Uint8ClampedArray(px), set = (x, y, h) => { const i = (y * 24 + x) * 4, c = rgb(h); p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; };
  let b = 0; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (op(x, y)) b = Math.max(b, y + 1);
  let cor = 24; for (const x of [11, 12, 13]) for (let y = 0; y < 24; y++) if (op(x, y)) { cor = Math.min(cor, y); break; }
  const O2 = L.map((k) => PUESTAS[k]), ojos = O2.filter((o) => o.ojos).pop()?.ojos;
  if (ojos) for (let y = b - 12; y <= b - 9; y++) for (let x = 11; x <= 16; x++) if (op(x, y) && lum(x, y) < 75 && op(x, y - 1) && op(x - 1, y) && op(x + 1, y)) set(x, y, lum(x, y - 1) < 75 ? ojos[0] : ojos[1]);
  for (const o of O2) if (o.pies) for (let y = b - 4; y < b; y++) for (let x = 0; x < 24; x++) if (op(x, y) && lum(x, y) > 75) set(x, y, o.pies[y === b - 4 ? ((x + y) % 2 ? 1 : 2) : lum(x, y) > 200 ? 1 : 0]);
  const capas = [[], [], []], piso = (o) => (o === PUESTAS.escarcha ? 0 : o === PUESTAS.ascua ? 1 : o === PUESTAS.luz ? 3 : 2); let alto = 0; // sobre la cabeza: hielo, fuego y arriba la aureola
  for (const o of O2.slice().sort((a, c) => piso(a) - piso(c))) { for (const z of o.piezas) { const g = z.f[t % z.f.length], ax = {corona: 12, hombro: 12, cara: 11, aire: 12}[z.ancla], ay = {corona: cor + 1 - (z.capa === 1 ? alto : 0), hombro: b - 8, cara: b - 10, aire: b - 22}[z.ancla], m = new Map(); const x0 = z.ancla === 'hombro' ? ax - (z.f[0][0].length >> 1) + (o === PUESTAS.escarcha ? -5 : o === PUESTAS.sangre ? -4 : 0) : ax + z.dx;
      g.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') m.set((x0 + i + MX) + (ay + z.dy + j + MY) * W, P[ch]); })); capas[z.capa].push([m, !z.plano && z.ancla !== 'aire']); } if (o.corona) alto += o.corona - 1; }
  const pinta = (m, borde) => { const q = (i, h) => { if (i < 0 || i >= W * W) return; const c = rgb(h); out.set([...c, 255], i * 4); }; if (borde) for (const i of m.keys()) for (const d of [-1, 1, -W, W]) if (!m.has(i + d)) q(i + d, O); for (const [i, h] of m) q(i, h); };
  for (const [m, e] of capas[0]) pinta(m, e);
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (op(x, y)) out.set(p.subarray((y * 24 + x) * 4, (y * 24 + x) * 4 + 4), ((y + MY) * W + x + MX) * 4);
  for (const n of [1, 2]) for (const [m, e] of capas[n]) pinta(m, e && n === 1);
  return out;
}

// Qué bendición te pone qué. Las que no están aquí todavía no se ven en el personaje.
export const PUESTA_DE = {brasas: 'ascua', halo: 'ascua', escarcha: 'escarcha', tormenta: 'chispa', chispa: 'chispa', veneno: 'ponzona', sed: 'sangre', alborde: 'sangre',
  verdugo: 'umbra', fantasma: 'umbra', segunda: 'luz', filo: 'filos', eco: 'filos', tajo: 'filos', estela: 'ascua', reflejo: 'chispa', danza: 'umbra'};
const DE_FAM = {fuego: 'ascua', rayo: 'chispa', escarcha: 'escarcha', sangre: 'sangre', sombra: 'umbra', acero: 'filos'}; // la transformación también viste
// Lista de lo que llevas puesto, en el orden en que lo tomaste y sin repetir.
export function puestasDe(tengo, fams = []) {
  const out = new Set(); for (const k in tengo) if (tengo[k] && PUESTA_DE[k]) out.add(PUESTA_DE[k]);
  for (const f of fams) if (DE_FAM[f]) out.add(DE_FAM[f]); return [...out];
}
// lo que llega de otro teléfono: solo claves que existan, sin repetir
export const limpiarPuestas = (L) => (Array.isArray(L) ? [...new Set(L)].filter((k) => typeof k === 'string' && Object.hasOwn(PUESTAS, k)) : []);
// Lo que da luz propia (fuego, rayo, aureola, hielo, ojos) se vuelve a pintar encima de la penumbra.
const LUZ = new Set(['#ffab3d', '#fff1a8', '#de523e', '#ffd84a', '#fff9c8', '#ffd45c', '#fff8d0', '#bfe9ff', '#b4ec4c', ...Object.values(PUESTAS).flatMap((o) => o.ojos || [])].filter((h) => h !== '#ffffff').map((h) => rgb(h).join()));
export function soloLuz(d) {
  const o = new Uint8ClampedArray(d.length); let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] && LUZ.has(`${d[i]},${d[i + 1]},${d[i + 2]}`)) { o.set(d.subarray(i, i + 4), i); n++; }
  return n ? o : null;
}
// Devuelve un drawChar (pies en x, y) que además pone las bendiciones de L. G y drawChar son los de la plaza.
export function crearVestidor({G, drawChar}) {
  const cache = new Map();
  const lienzo = (c, row, col, L, t) => {
    const key = `${c}|${row}|${col}|${t}|${L.join()}`; let cv = cache.get(key); if (cv) return cv;
    if (cache.size > 500) cache.clear();
    const A = G.A, a = document.createElement('canvas'); a.width = a.height = 24; const g = a.getContext('2d', {willReadFrequently: true});
    g.drawImage(G.atlas, (c % 6) * A.chars.w + col * 24, Math.floor(c / 6) * A.chars.h + row * 24, 24, 24, 0, 0, 24, 24);
    const pinta = (d) => { const q = document.createElement('canvas'); q.width = q.height = LADO; q.getContext('2d').putImageData(new ImageData(d, LADO, LADO), 0, 0); return q; };
    const d = vestir(g.getImageData(0, 0, 24, 24).data, L, t), l = soloLuz(d); cv = {todo: pinta(d), luz: l && pinta(l)};
    cache.set(key, cv); return cv;
  };
  let luces = [];
  const pon = (ctx, im, dx, dy, flip) => { if (flip) { ctx.save(); ctx.translate(dx + LADO, dy); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore(); } else ctx.drawImage(im, dx, dy); };
  const vestido = (ctx, c, row, col, x, y, flip, L, clock = 0) => {
    if (!L?.length || !G.A) return drawChar(ctx, c, row, col, x, y, flip, 1);
    const cv = lienzo(c, row, col, L, Math.floor(clock / 130) % 6), dx = Math.round(x) - LADO / 2, dy = Math.round(y) - MY - 24;
    pon(ctx, cv.todo, dx, dy, flip);
    if (cv.luz) luces.push([cv.luz, dx, dy, flip, ctx.getTransform(), ctx.globalAlpha]);
  };
  vestido.luces = (ctx) => { for (const [im, dx, dy, flip, m, al] of luces) { ctx.save(); ctx.setTransform(m); ctx.globalAlpha = al * 0.8; pon(ctx, im, dx, dy, flip); ctx.restore(); } luces = []; };
  return vestido;
}
