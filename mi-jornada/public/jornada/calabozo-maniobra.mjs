// Las maniobras en el juego: lo que hacen, lo que dejan en la sala y cómo se ven. J son las manos del calabozo (calabozo.js).
import {MANIOBRA, CARGADA, CARGADOR, RITMO, nivelCarga, tocaRecarga, enGuardia, enfoque, cercano, cadena, rebote, nudo, enFrente} from './calabozo-maniobras.mjs?v=2';
import {dibujarEfecto as pieza, GAMAS, css} from './calabozo-efectos.mjs?v=1';
import {tocaGolpe, geoGolpe, imparable} from './calabozo-combate.mjs?v=4';

const B = '#1d2235', izqDe = (a) => (Math.cos(a) < 0 ? -1 : 1), sal = (k) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;
// ---------- qué hace el brazo y dónde va el arma ----------
const DURA = {guardia: 420, contra: 320, planta: 240, vuela: 460, clava: 240, losa: 260, salta: 260, cuerda: 5000, tiron: 260, suelta: 260, atrapa: 200, orbe: 420, aprieta: 240, moneda: 260, retro: 300, enfoca: 700, dispara: 240, barril: 300, alza: 900, avienta: 260, sube: 260, carga: 1e9, azota: 340, engancha: 260, embiste: 620, estampa: 260, canal: 1e9};
export function poseManiobra(m, t) {
  if (!m) return null; const e = t - m.t, a = m.a, i = izqDe(a), k = sal(e / 90); if (e < 0 || e > (m.dura || DURA[m.k] || 250)) return null;
  switch (m.k) {
    case 'guardia': return {a: a - i * 0.7, largo: 0.9, mano: 'puño'};
    case 'contra': return {a: a + i * (sal(e / 110) * 3 - 1.5), largo: 1, mano: 'puño'};
    case 'planta': return {a: a + i * 0.5 * k, largo: 0.9, mano: 'puño'};
    case 'vuela': return {a: Math.PI / 2 - i * 0.9, largo: 0.8, mano: 'puño'};
    case 'clava': return {a: a + i * 0.4, largo: 1, mano: 'puño'};
    case 'losa': return e < 110 ? {a: -Math.PI / 2 - i * 0.4, largo: 1, mano: 'puño'} : {a: a + i * 0.6, largo: 1, mano: 'puño'};
    case 'salta': case 'retro': case 'enfoca': case 'dispara': return {a, largo: 1, mano: 'puño'};
    case 'tiron': return {a, largo: 1 - 0.65 * k, mano: 'puño', tira: e < 120}; // recoge el cordel hacia el pecho
    case 'suelta': case 'avienta': return e < 70 ? {a: a - i * 2, largo: 0.9, mano: 'puño'} : {a: a + i * 0.3, largo: 1, mano: 'palma'};
    case 'atrapa': return {a, largo: 1 - 0.5 * k, mano: 'puño'};
    case 'orbe': return e < 130 ? {a: -Math.PI / 2 + i * 0.35, largo: 1, mano: 'palma', tira: 1} : {a, largo: 1, mano: 'palma'};
    case 'aprieta': return {a, largo: 1, mano: e < 60 ? 'palma' : 'puño', tira: e < 60};
    case 'moneda': return {a: -Math.PI / 2 + i * (0.9 - 0.6 * k), largo: 1, mano: 'palma'};
    case 'barril': return e < 90 ? {a: -Math.PI / 2 - i * 0.5, largo: 1, mano: 'palma'} : {a: a - i * 0.3, largo: 1, mano: 'palma'};
    case 'alza': return {a: -Math.PI / 2 + i * 0.35, largo: 1, mano: 'palma'};
    case 'carga': return m.fam === 'lanza' ? {a: a + Math.PI, largo: 0.8, mano: 'puño'} : m.fam === 'baston' ? {a, largo: 0.8, mano: 'puño'} : {a: -Math.PI / 2 - i * 0.35, largo: 1, mano: 'puño'};
    case 'azota': return {a: a + i * (e < 60 ? -1.6 : 0.7), largo: 1, mano: 'puño'};
    case 'engancha': return {a: a + i * (sal(e / 160) * 2.6 - 1.9), largo: 1, mano: 'puño'};
    case 'embiste': case 'canal': return {a, largo: 1, mano: 'puño'};
    case 'estampa': return {a, largo: 1 - 0.4 * k, mano: 'puño'};
    case 'sube': return {a: -Math.PI / 2 + i * 0.5 - i * 0.8 * (1 - k), largo: 1, mano: 'puño'};
    default: return null;
  }
}
export function armaManiobra(m, t) { // {a, est} para llevar el arma, u {oculta}
  if (!m) return null; const e = t - m.t, a = m.a, i = izqDe(a); if (e > (m.dura || DURA[m.k] || 250)) return null;
  switch (m.k) {
    case 'guardia': return {a: a - i * 1.15, est: 4};
    case 'contra': return {a: a + i * (sal(e / 110) * 3 - 1.5), est: 5};
    case 'planta': return {a: a + i * 0.7 * sal(e / 90), est: 6};
    case 'vuela': return {a: Math.PI / 2 - i * 0.55 * (1 - e / 330) - i * 0.2, est: 6};
    case 'clava': return {a: a + i * 0.4, est: 7 - 4 * sal((e - 120) / 120)};
    case 'losa': return e < 110 ? {a: -Math.PI / 2 - i * 0.6, est: 5} : {a: a + i * 0.7, est: 5};
    case 'carga': { const tiembla = (m.niv || 0) ? Math.sin(t / 22) * 0.06 * m.niv : 0; return m.fam === 'lanza' ? {a: a + tiembla, est: -5 * sal(e / 300)} : m.fam === 'baston' ? {a, est: 4} : {a: -Math.PI / 2 - i * (0.3 + 0.5 * sal(e / 300)) + tiembla, est: 6}; }
    case 'azota': return {a: a + i * (e < 60 ? -1.6 + e / 60 * 2.3 : 0.7), est: 7};
    case 'engancha': return {a: a + i * (sal(e / 160) * 2.6 - 1.9), est: 7};
    case 'embiste': return {a, est: 9};
    case 'estampa': return {a, est: 9 - 6 * sal(e / 200)};
    case 'canal': return {a, est: 5};
    default: return null;
  }
}
// el brazo en los golpes de siempre: agarra el arma y la acompaña
export const poseArma = ({a, activo, tiro, tensa}) => (activo ? {a, largo: 0.75, mano: 'puño'} : tensa ? {a, largo: 0.95, mano: 'puño'} : tiro ? {a, largo: 0.85, mano: 'puño'} : null);

// ---------- dibujos de la sala ----------
const PAL = {k: B, a: '#6a6488', b: '#958cab', c: '#c4b9cc', d: '#f3e9e4', m: '#5a3626', n: '#8a5534', o: '#b87a48', p: '#dba566', h: '#3c4258', i: '#8b93ad', r: '#d8482e', y: '#ffd968', w: '#fffbe0', g: '#c98a24'};
const LOSA = ['...kkkkkkkk...', '.kkddddddcckk.', 'kddcccccccbbak', 'kdcccccccccbak', 'kdcccyyyccbbak', 'kdccyccywccbak', 'kdccyccccccbak', 'kdcccyyyccbbak', 'kccccccwyccbak', 'kccyccccyccbak', 'kcccyyyycbbbak', 'kccccccccbbbak', 'kccbccccbbbaak', 'kcbakccbbbbaak', 'kbbbakbbbbbaak', 'kkbbbbbbbbaakk', '.kkkkkkkkkkkk.'];
const BARRIL = ['...kkkkkk...', '..kppoonnk..', '.kpoooonnmk.', '.khiiiihhhk.', 'kpoooooonnmk', 'kpoorrroonmk', 'kpoorrronnmk', 'kpooorronnmk', 'kpoooooonnmk', '.khiiiihhhk.', '.kpoooonnmk.', '..koonnnmk..', '...kkkkkk...'];
const hoja = (filas) => { let c = null; return () => { if (!c) { c = document.createElement('canvas'); c.width = filas[0].length; c.height = filas.length; const g = c.getContext('2d'); filas.forEach((f, y) => [...f].forEach((q, x) => { if (PAL[q]) { g.fillStyle = PAL[q]; g.fillRect(x, y, 1, 1); } })); } return c; }; };
const losaIm = hoja(LOSA), barrilIm = hoja(BARRIL);

// Dibujitos del botón, 9 x 9. o: borde, y: claro, m: detalle.
export const GLIFOS = {
  espada: ['......ooo', '.....oyyo', '.o..oyyo.', 'omooyyo..', '.omoyo...', '.oomoo...', 'omoomo...', 'oo..oo...', '.........'],
  lanza: ['...ooo...', '..oyyyo..', '.oyo.oyo.', 'oyo...oyo', 'oo.o.ooyo', '..omo.oyo', '..omooyyy', '..omo.oyo', '..ooo..o.'],
  martillo: ['.ooooooo.', '.oyyyyyo.', '.oyyymyo.', '.oyymyyo.', '.oyyymyo.', '.oyyyyyo.', 'ooyyyyyoo', 'ommmmmmmo', 'ooooooooo'],
  arco: ['.......oo', '......oyo', 'oo...oyo.', 'oyo.oyo..', '.oyooo...', '..oyo.m..', '.oyo.m.m.', 'oyo.m..m.', 'oo...mm..'],
  tirador: ['......ooo', '.....oyyo', '.....oyyo', 'm..m..ooo', '.m.mm..m.', '..m..m.m.', '..m...m..', '.......m.', '.........'],
  baston: ['...o.o...', '.o.....o.', '...ooo...', 'o.oyyyo.o', '..oymyo..', 'o.oyyyo.o', '...ooo...', '.o.....o.', '...o.o...'],
  pistola: ['...ooo...', '..oyyyo..', '.oyymyyo.', '.oymmyyo.', '.oyymyyo.', '.oyymyyo.', '.oymmmyo.', '..oyyyo..', '...ooo...'],
  escopeta: ['.......o.', 'o.....oyo', '.o...oyyo', '..o.oyyyo', 'mmmoyyyyo', '..o.oyyyo', '.o...oyyo', 'o.....oyo', '.......o.'],
  fusil: ['...ooo...', '..oyyyo..', '.oy.m.yo.', 'oy..m..yo', 'oymmommyo', 'oy..m..yo', '.oy.m.yo.', '..oyyyo..', '...ooo...'],
  trabuco: ['...oo..m.', '..oyyomm.', '.oyyyyo..', 'ommmmmmo.', 'oyyyyyyo.', 'oyyyyyyo.', 'ommmmmmo.', '.oyyyyo..', '..oooo...'],
  'puño': ['...oooo..', '..oyoyoo.', '.oyyoyyoo', 'ooyyyyyyo', 'oyoyyyyyo', 'oyyyyyyyo', '.oyyyyyo.', '..oyyyo..', '..ommmo..'],
};

export function crearManiobras(J) {
  let act = null, cosas = [], anclas = new Map(), listaT = -1e9, total = 1, pide = -1e9, tiene = null;
  const pon = (k, a, mas = {}) => { act = {k, a, t: J.clock(), ...mas}; const y = J.yo(); y.a = a; y.flip = Math.cos(a) < 0; return act; };
  const alt = (e) => e.y - 8 * (e.esc || 1) - (e.alz || 0), blancos = () => J.objetivos().filter((e) => !e.enMano).map((e) => ({x: e.x, y: alt(e), r: e.r, e}));
  const avisa = (k, a, mas) => J.evento({k: 'mn', m: k, a: Math.round(a * 100) / 100, ...mas}), r1 = (v) => Math.round(v * 10) / 10;
  const base = () => J.F().dano * J.mult();
  const gasta = (fam, M = MANIOBRA) => { total = M[fam].espera; listaT = J.clock() + total; };
  const premia = (ms) => { listaT = Math.min(listaT, J.clock() + ms); };
  const amparo = (ms) => { const y = J.yo(); y.amparo = Math.max(y.amparo || 0, J.clock() + ms); };
  const quieto = (ms) => { const y = J.yo(); y.quieto = Math.max(y.quieto || 0, J.clock() + ms); };
  const vuela = (a, d, ms, alto) => { const y = J.yo(); y.lanzado = {dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.85, t0: J.clock(), ms, e: 0}; J.impulso(a, 0, ms, alto); quieto(ms); amparo(ms + 60); };
  const enRadio = (x, y, r, f) => { for (const b of blancos()) if (Math.hypot(b.x - x, b.y - y) < r + b.r) f(b.e, Math.atan2(b.y - y, b.x - x)); J.rompeEn(x, y, r); };
  const mias = (k) => cosas.filter((c) => c.k === k && !c.de && !c.fin);

  // ---------- segundo tiempo: ¿hay algo que aprovechar? ----------
  function segunda() {
    const f = J.fam(), y = J.yo();
    if (f === 'puño') return act?.k === 'alza';
    if (f === 'martillo') return mias('losa').some((c) => c.st === 'quieta' && Math.hypot(c.x - y.x, c.y - y.y) < MANIOBRA.martillo.cerca);
    if (f === 'arco') return anclas.size > 0;
    if (f === 'baston') return mias('orbe').length > 0;
    if (f === 'fusil') return act?.k === 'enfoca';
    return false;
  }
  function usar() {
    if (!J.puede()) return; const f = J.fam(), M = MANIOBRA[f], t = J.clock(), y = J.yo(); if (!M) return;
    if (segunda()) { SEGUNDA[f](M, t, y); return; }
    if (t < (y.quieto || 0) || t < listaT) { pide = t; return; }
    pide = -1e9; gasta(f); PRIMERA[f](M, t, y, J.mira());
  }
  // ---------- apretar, mantener y soltar ----------
  // Las que tienen golpe cargado deciden al soltar: corto es la maniobra, largo es el cargado. Las demás salen al apretar.
  const cargable = () => { const f = J.fam(); return !!CARGADA[f] && !J.llena(); };
  function apreta(toque) { if (!J.puede()) return; if (!cargable()) { toque(); return; } tiene = {t: J.clock(), toque, fam: J.fam()}; }
  function suelta0() {
    const h = tiene; tiene = null; if (!h) return; const f = J.fam();
    if (act?.k === 'canal') { finCanal(); return; }
    if (act?.k === 'carga') { const n = act.niv; act = null; if (n && f === h.fam && J.puede()) { gasta(f, CARGADA); CARGA[f](CARGADA[f], n, J.mira()); return; } }
    if (f === h.fam && J.puede()) h.toque();
  }
  function cortaCarga() { tiene = null; if (act?.k === 'carga') act = null; if (act?.k === 'canal') finCanal(); }
  function pasoCarga(t, y) {
    if (!tiene) return; const f = J.fam(), e = t - tiene.t; if (f !== tiene.fam || !J.puede() || (y.rodar && t - y.rodar.t0 < 250)) { cortaCarga(); return; }
    if (act?.k === 'canal') { pasoCanal(t, y); return; }
    if (e < 200 || t < listaT) return;
    if (act?.k !== 'carga') { pon('carga', J.mira(), {fam: f, niv: 0}); avisa('carga', act.a, {f}); J.son('p-carga', 0.3, 1.3); }
    act.a = J.mira(); y.a = act.a; y.flip = Math.cos(act.a) < 0; const n = nivelCarga(f, e);
    if (n > act.niv) { act.niv = n; act.sube = t; if (f === 'baston') { pon('canal', act.a, {sig: t}); y.golpeT = t; return; } J.son('estrella', 0.4 + n * 0.1, 1.1 + n * 0.25); J.tiembla(1 + n); J.brillo('estrellaOro', y.x - Math.cos(act.a) * 4, y.y - 24, 0.35 + n * 0.12, {ms: 16}); }
  }
  const CARGA = {
    hacha(M, n, a) {
      const y = J.yo(), g = M.gancho, o = cercano(y.x, y.y - 9, blancos().filter((b) => enFrente(y.x, y.y - 9, a, g.alcance, 130, b)), g.alcance + 14); y.golpeT = J.clock();
      if (o) { // lo engancha con el filo y lo manda a la pared
        pon('engancha', a); avisa('engancha', a); J.son('dcorte', 0.8, 0.7); J.pausa(70); J.tiembla(5); J.impulso(a, 6, 120, 0);
        if (J.levanta(o.e)) { J.danar(o.e, base() * g.dano, a, 0); if (!o.e.muerto) { o.e.enMano = 1; cosas.push({k: 'volador', M: g, e: o.e, x: o.e.x, y: o.e.y, vx: Math.cos(a) * g.vel, vy: Math.sin(a) * g.vel, a, d: 0, hit: new Set([o.e]), t: J.clock()}); } } else J.fuerte(() => { J.danar(o.e, base() * g.muro, a, 50); J.aturde(o.e, 700); }); return;
      }
      pon('azota', a); quieto(180); avisa('azota', a); const x = y.x + Math.cos(a) * 14, yy = y.y + Math.sin(a) * 11, gm = J.gamaHielo(); J.despues(70, () => { J.cae(a); J.son('g-crack', 0.8, 1.4); J.son('g-explosion', 0.4, 1.6); J.tiembla(7); cosas.push({k: 'hielo', x, y: yy, a, d: 0, puas: [], hit: new Set(), t: J.clock(), gm}); J.evento({k: 'mo', q: 'hielo', x: r1(x), y: r1(yy), a: r2(a), g: gm}); });
    },
    martillo(M, n, a) {
      const y = J.yo(), i = n - 1; pon('azota', a); quieto(200); y.golpeT = J.clock(); avisa('azota', a);
      J.despues(70, () => { const x = y.x + Math.cos(a) * 16, yy = y.y + Math.sin(a) * 13, R = M.radio[i]; J.cae(a); J.son('g-explosion', 0.5 + i * 0.15, 1.3 - i * 0.2); J.tiembla(5 + i * 3); if (i) J.lento(0.35, 80 + i * 60); J.fx('onda', {x, y: yy, dur: 320, R: R * 0.8}); J.vfx('aterriza', x, yy, 0.7 + i * 0.25);
        J.fuerte(() => enRadio(x, yy - 6, R, (e, aa) => { J.danar(e, base() * M.dano[i], aa, 16 + i * 6); J.aturde(e, 400 + i * 200); })); const s = Math.round(a * 10); cosas.push(grieta(x, yy, i, s, null)); J.evento({k: 'mo', q: 'grieta', x: r1(x), y: r1(yy), n: i, s}); });
    },
    lanza(M, n, a) { const y = J.yo(), ms = M.largo / M.vel * 1000; pon('embiste', a, {lleva: [], x0: y.x, y0: y.y, hit: new Set()}); vuela(a, M.largo, ms, 0); J.yo().lanzado.recto = 1; J.son('rodar', 0.8, 0.8); J.son('corte_fuerte', 0.6, 0.9); J.vfx('rodar', y.x, y.y, 0.7, {flip: Math.cos(a) < 0}); avisa('embiste', a); },
  };
  const r2 = (v) => Math.round(v * 100) / 100;
  function grieta(x, y, i, s, de) { // rajas que salen del golpe y revientan en la punta
    const M = CARGADA.martillo, N = M.grietas[i], L = []; for (let q = 0; q < N; q++) { const a0 = s / 10 + (q + 0.5) / N * Math.PI * 2, pts = [[x, y]]; let px = x, py = y; for (let u = 1; u <= 5; u++) { const aa = a0 + Math.sin(s + q * 7.3 + u * 2.9) * 0.55; px += Math.cos(aa) * M.radio[i] * 0.27; py += Math.sin(aa) * M.radio[i] * 0.2; pts.push([px, py]); } L.push(pts); }
    return {k: 'grieta', x, y, L, i, t: J.clock(), de};
  }
  function pasoEmbiste(t, y) {
    const M = CARGADA.lanza, a = act.a, L = act.lleva, fin = !y.lanzado, tapa = J.choca(y.x + Math.cos(a) * 13, y.y - 8 + Math.sin(a) * 13) || y.x + Math.cos(a) * 9 < J.X0() || y.x + Math.cos(a) * 9 > J.X1() || y.y + Math.sin(a) * 9 < J.Y0() || y.y + Math.sin(a) * 9 > J.Y1();
    if (!fin) for (const b of blancos()) if (!act.hit.has(b.e) && Math.hypot(b.e.x - y.x - Math.cos(a) * 14, b.e.y - y.y - Math.sin(a) * 14) < b.r + 11) { act.hit.add(b.e); J.danar(b.e, base() * M.dano, a, 4); J.vfx('crit', b.x, b.y, 0.5); J.pausa(45); if (!b.e.muerto && L.length < M.lleva && J.levanta(b.e)) { b.e.enMano = 1; L.push(b.e); } else if (b.e.jefe) { y.lanzado = null; J.fuerte(() => J.danar(b.e, base() * (M.muro - M.dano), a, 0)); J.tiembla(6); break; } }
    L.forEach((e, i) => { if (e.muerto) return; const d = 17 + i * 5; if (!J.choca(y.x + Math.cos(a) * d, y.y - 8 + Math.sin(a) * d)) { e.x = y.x + Math.cos(a) * d; e.y = y.y + Math.sin(a) * d + 0.1; } e.kx = e.ky = 0; J.aturde(e, 150); });
    if (!fin && !tapa) return; y.lanzado = null; y.quieto = t; const muro = tapa && L.length, vivos = L.filter((e) => !e.muerto); for (const e of L) suelta(e); pon('estampa', a); avisa('estampa', a);
    if (muro) { J.fx('trozos', {x: y.x + Math.cos(a) * 20, y: y.y + Math.sin(a) * 18, dur: 520}); J.son('jpisa', 0.9, 0.8); J.son('g-crack', 0.8, 0.8); J.tiembla(9); J.lento(0.3, 170); J.fuerte(() => vivos.forEach((e) => { J.danar(e, base() * M.muro, a, 0); J.aturde(e, 1300); })); }
    else vivos.forEach((e) => { J.danar(e, base() * 0.5, a, 16); J.aturde(e, 350); });
  }
  const fuerzaCanal = (t) => Math.min(1, (t - act.t) / (CARGADA.baston.dura * 0.7)), va = (v, k) => v[0] + (v[1] - v[0]) * k;
  function largoCanal(x, y, a, L) { let d = 14; while (d < L && !J.choca(x + Math.cos(a) * d, y + Math.sin(a) * d)) d += 6; return d; }
  function pasoCanal(t, y) { // no puedes caminar: el rayo gira lento hacia donde apuntas y crece
    const M = CARGADA.baston, q = J.mira(), dif = Math.atan2(Math.sin(q - act.a), Math.cos(q - act.a)); act.a += Math.max(-0.05, Math.min(0.05, dif)); y.a = act.a; y.flip = Math.cos(act.a) < 0; quieto(60); y.energia -= M.energia * J.dt(); const k = fuerzaCanal(t); act.largo = largoCanal(y.x, y.y - 9, act.a, va(M.largo, k)); act.ancho = va(M.ancho, k);
    if (t >= act.sig) { act.sig = t + M.tic; if (J.primero()) J.son('g-hechizo', 0.3, 0.9 + k * 0.6); J.tiembla(1 + k * 2); J.enLinea(y.x + Math.cos(act.a) * 10, y.y - 9 + Math.sin(act.a) * 10, act.a, act.largo, act.ancho / 2 + 3, (e) => J.danar(e, base() * va(M.dano, k), act.a, 2, Math.floor((t - act.t) / M.tic) % 4 > 0)); for (const c of cosas) if (c.k === 'orbe' && !c.de && !c.fin) { const dx = c.x - y.x, dy = c.y - y.y + 9, lo = dx * Math.cos(act.a) + dy * Math.sin(act.a); if (lo > 0 && lo < act.largo && Math.abs(dy * Math.cos(act.a) - dx * Math.sin(act.a)) < 14) llenaOrbe(c); } }
    if (t > (act.av || 0)) { act.av = t + 250; avisa('canal', act.a, {l: Math.round(act.largo), w: r1(act.ancho)}); }
    if (t - act.t > M.dura || y.energia <= 0) { tiene = null; finCanal(); }
  }
  function finCanal() { const y = J.yo(); gasta('baston', CARGADA); y.energia = Math.max(0, y.energia); y.quieto = J.clock(); const a = act.a; pon('aprieta', a); avisa('aprieta', a); }
  // ---------- el cargador de las armas de fuego ----------
  let tambor = {}; const nivelF = () => CARGADOR[J.fam()];
  const deArma = () => { const id = J.arma(); return (tambor[id] ??= {n: nivelF().balas, r: null, dorada: 0}); };
  function dispara() { // ¿hay bala? Devuelve cuánto pega, o 0 si está recargando
    const c = deArma(); if (c.r) return 0; c.n--; const k = c.dorada ? RITMO.fuerza : 1; c.dorada = 0; if (k > 1) { const y = J.yo(); J.brillo('estrellaOro', y.x + Math.cos(y.a) * 14, y.y - 9 + Math.sin(y.a) * 14, 0.6, {ms: 16}); J.son('estrella', 0.4, 1.6); J.tiembla(3); }
    if (c.n <= 0) c.r = {t0: J.clock() + 120, ms: nivelF().ms * J.ritmo()}; return k;
  }
  function ritmo() { // apretar el ataque mientras recarga
    if (!nivelF()) return false; const c = deArma(); if (!c.r) return false; const t = J.clock(); if (t < c.r.t0 + 60) return true; const q = tocaRecarga(c.r, t); if (!q) return true;
    if (q === 'justo') { c.r = null; c.n = nivelF().balas; c.dorada = 1; c.brilla = t; pon('atrapa', J.yo().a); J.son('estrella', 0.7, 1.4); J.son('g-desvio', 0.4, 1.5); J.brillo('estrellaOro', J.yo().x, J.yo().y - 26, 0.5, {ms: 16}); return true; } c.mal = t; J.son('g-crack', 0.4, 1.8); return true;
  }
  function pasoTambor(t) { if (!nivelF()) return; const c = deArma(); if (c.r && t - c.r.t0 >= c.r.ms) { c.r = null; c.n = nivelF().balas; J.son('g-desvio', 0.25, 1.2); } }
  const PRIMERA = {
    espada(M, t, y, a) { pon('guardia', a); quieto(200); J.son('g-desvio', 0.3, 1.6); J.fx('esquive', {x: y.x, y: y.y - 9, dur: 220}); avisa('guardia', a); },
    lanza(M, t, y, a) { pon('planta', a); quieto(M.planta); amparo(M.planta); J.son('jpisa', 0.4, 1.4); avisa('planta', a);
      J.despues(M.planta, () => { if (act?.k !== 'planta') return; pon('vuela', a); vuela(a, M.largo, M.vuelo, M.alto); J.son('rodar', 0.7, 0.8); J.vfx('rodar', y.x, y.y, 0.5); avisa('vuela', a);
        J.despues(M.vuelo, () => { if (act?.k !== 'vuela') return; pon('clava', a); y.golpeT = J.clock(); J.fuerte(() => enRadio(y.x + Math.cos(a) * 10, y.y - 6, M.radio, (e, aa) => { J.danar(e, base() * M.dano, aa, 14); J.aturde(e, 500); })); J.cae(a); J.son('dcorte', 0.7, 0.8); avisa('clava', a); }); }); },
    martillo(M, t, y, a) { pon('losa', a); quieto(200); avisa('losa', a);
      J.despues(110, () => { const L = mias('losa'); if (L.length >= M.tope) quiebra(L[0]); const x = y.x + Math.cos(a) * M.sale, yy = y.y + Math.sin(a) * M.sale * 0.8; if (J.choca(x, yy - 8)) { J.cae(a); return; }
        cosas.push({k: 'losa', st: 'quieta', x, y: yy, t: J.clock(), id: L.length}); J.fx('trozos', {x, y: yy, dur: 480}); J.fx('onda', {x, y: yy, dur: 260, R: 16}); J.son('jpilar', 0.6, 1.2); J.tiembla(5); J.evento({k: 'mo', q: 'losa', x: r1(x), y: r1(yy)});
        J.fuerte(() => enRadio(x, yy - 6, 18, (e, aa) => { J.danar(e, base() * M.golpe, aa, 20); })); }); },
    arco(M, t, y, a) { pon('salta', a); y.carga = null; vuela(a + Math.PI, M.atras, 240, 9); J.son('cuerda', 0.7); J.son('rodar', 0.5, 1.2); avisa('salta', a);
      for (let i = 0; i < M.flechas; i++) J.flecha(a + (i / (M.flechas - 1) - 0.5) * M.abre, base() * M.dano, (e) => { const n = anclas.get(e); anclas.set(e, {n: (n?.n || 0) + 1, t: J.clock() + M.dura, a: n?.a ?? a}); }); },
    tirador(M, t, y, a) { pon('suelta', a); J.son('rodar', 0.5, 1.6); avisa('suelta', a); const o = cercano(y.x, y.y - 9, blancos().filter((b) => enFrente(y.x, y.y - 9, a, 230, 70, b)), 230);
      cosas.push(piedra(y.x, y.y - 9, a, o, null)); J.evento({k: 'mo', q: 'piedra', x: r1(y.x), y: r1(y.y - 9), a: r2(a)}); },
    baston(M, t, y, a) { pon('orbe', a); quieto(130); let x = y.x, yy = y.y - 9; for (let d = 6; d <= M.lejos; d += 6) { const nx = y.x + Math.cos(a) * d, ny = y.y - 9 + Math.sin(a) * d; if (J.choca(nx, ny)) break; x = nx; yy = ny; }
      cosas.push({k: 'orbe', x, y: yy, x0: y.x, y0: y.y - 24, t, n: 0, gm: J.gama()}); J.son('g-hechizo', 0.6, 1.2); avisa('orbe', a); J.evento({k: 'mo', q: 'orbe', x: r1(x), y: r1(yy), g: J.gama()}); },
    pistola(M, t, y, a) { pon('moneda', a); cosas.push({k: 'moneda', x0: y.x + izqDe(a) * 5, y0: y.y, x: y.x, y: y.y, z: 18, a, t}); J.son('estrella', 0.5, 1.7); avisa('moneda', a); J.evento({k: 'mo', q: 'moneda', x: r1(y.x + izqDe(a) * 5), y: r1(y.y), a: r2(a)}); },
    escopeta(M, t, y, a) { pon('retro', a); y.golpeT = t; J.fogonazo(a); J.fx('cono', {x: y.x, y: y.y - 9, a, dur: 260}); J.son('g-explosion', 0.45, 1.4); J.tiembla(7); avisa('retro', a);
      J.fuerte(() => { for (const b of blancos()) if (enFrente(y.x, y.y - 9, a, M.alcance, M.arco, b)) { J.danar(b.e, base() * M.dano, a, M.empuje); J.aturde(b.e, 400); } }); J.rompeEn(y.x + Math.cos(a) * 34, y.y + Math.sin(a) * 34, 30); vuela(a + Math.PI, M.atras, M.vuelo, 12); },
    fusil(M, t, y, a) { pon('enfoca', a); J.son('p-carga', 0.45, 1.5); avisa('enfoca', a); },
    trabuco(M, t, y, a) { pon('barril', a); let d = M.lejos; while (d > 12 && J.choca(y.x + Math.cos(a) * d, y.y - 6 + Math.sin(a) * d)) d -= 6; const x = y.x + Math.cos(a) * d, yy = y.y + Math.sin(a) * d;
      cosas.push({k: 'barril', x0: y.x, y0: y.y, x1: x, y1: yy, x: y.x, y: y.y, z: 20, t}); J.son('rodar', 0.6, 0.7); avisa('barril', a); J.evento({k: 'mo', q: 'barril', x: r1(y.x), y: r1(y.y), x1: r1(x), y1: r1(yy)}); },
    'puño'(M, t, y, a) {
      const o = cercano(y.x, y.y - 9, blancos().filter((b) => enFrente(y.x, y.y - 9, a, M.alcance, 150, b)), M.alcance + 14);
      if (o && J.levanta(o.e)) { o.e.enMano = 1; pon('alza', a, {e: o.e}); J.son('e-h-agarra', 0.6, 1.2); J.vfx('golpe', o.x, o.y, 0.5); avisa('alza', a); return; }
      pon('sube', a); y.golpeT = t; J.impulso(a, 8, 160, 8); J.son('corte_fuerte', 0.6, 0.8); avisa('sube', a); // a los grandes no se les puede: gancho hacia arriba
      if (o) J.fuerte(() => { J.danar(o.e, base() * M.dano, a, 30); J.aturde(o.e, 800); }); },
  };
  const SEGUNDA = {
    martillo(M, t, y) { const a = J.mira(), L = mias('losa').filter((c) => c.st === 'quieta').sort((p, q) => Math.hypot(p.x - y.x, p.y - y.y) - Math.hypot(q.x - y.x, q.y - y.y)); pon('losa', a); act.t -= 80; y.golpeT = t; avisa('losa', a); empujaLosa(L[0], a); },
    arco(M, t, y) { const L = [...anclas].filter(([e]) => !e.muerto), c = nudo(y.x, y.y, L.map(([e]) => e)); pon('tiron', Math.atan2(c.y - y.y, c.x - y.x)); J.son('cuerda', 0.8, 0.7); J.son('dcorte', 0.5, 1.2); J.tiembla(4); J.lento(0.35, 120); avisa('tiron', act.a);
      for (const [e, n] of L) { const d = Math.hypot(c.x - e.x, c.y - e.y); J.danar(e, base() * M.tiron * n.n, Math.atan2(c.y - e.y, c.x - e.x), Math.min(60, d * 0.95)); J.aturde(e, 650); J.vfx('flecha', e.x, e.y - 9, 0.5); } anclas.clear(); },
    baston() { const o = mias('orbe')[0]; pon('aprieta', Math.atan2(o.y - J.yo().y + 9, o.x - J.yo().x)); avisa('aprieta', act.a); revientaOrbe(o); J.evento({k: 'mu', q: 'orbe'}); },
    fusil(M, t) { const q = enfoque(t - act.t); if (q === 'justo') tiraFusil(true); },
    'puño'(M, t, y) { avienta(J.mira(), y); },
  };
  // ---------- lo que hace cada cosa ----------
  function tiraFusil(justo) {
    const M = MANIOBRA.fusil, y = J.yo(), a = J.mira(), x0 = y.x + Math.cos(a) * 12, y0 = y.y - 9 + Math.sin(a) * 12; pon('dispara', a); y.golpeT = J.clock(); J.fogonazo(a); J.fx('haz', {x: x0, y: y0, a, largo: M.largo, ancho: justo ? 10 : 5, dur: justo ? 420 : 260, gama: justo ? 'luz' : 'rayo'});
    J.fuerte(() => J.enLinea(x0, y0, a, M.largo, M.ancho + (justo ? 5 : 0), (e) => { J.danar(e, base() * (justo ? M.justo : M.dano), a, justo ? 18 : 8); if (justo) J.vfx('crit', e.x, e.y - 8, 0.6); }));
    J.son('g-hechizo', 0.6, 1.5); J.son(justo ? 'p-impacto' : 'corte_fuerte', 0.6); J.tiembla(justo ? 8 : 4); if (justo) { J.lento(0.3, 160); premia(900); } J.impulso(a + Math.PI, justo ? 9 : 4, 120, 0); avisa('dispara', a, {j: justo ? 1 : 0});
  }
  function empujaLosa(c, a) { if (!c || c.st !== 'quieta') return; const v = MANIOBRA.martillo.vel; Object.assign(c, {st: 'va', a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, hit: new Set(), t2: J.clock()}); if (!c.de) { J.son('g-explosion', 0.4, 1.5); J.son('g-crack', 0.6, 0.8); J.tiembla(6); J.lento(0.3, 90); J.evento({k: 'mu', q: 'losa', x: r1(c.x), y: r1(c.y), a: r2(a)}); } }
  function quiebra(c) { c.fin = 1; J.fx('trozos', {x: c.x, y: c.y - 6, dur: 520}); J.fx('trozos', {x: c.x + 6, y: c.y, dur: 420}); J.son('g-crack', 0.7, 0.8); J.tiembla(3); }
  const piedra = (x, y, a, meta, de) => ({k: 'piedra', x, y, a, vx: Math.cos(a) * MANIOBRA.tirador.vel, vy: Math.sin(a) * MANIOBRA.tirador.vel, meta: meta?.e || null, n: 0, ult: null, t: J.clock(), de, cola: []});
  function revientaOrbe(o) {
    o.fin = 1; const M = MANIOBRA.baston, r = M.radio + M.masRadio * o.n; J.pieza('onda', o.gm, o.x, o.y, r, 420); J.pieza('estrella', o.gm, o.x, o.y, r * 0.6, 340); J.pieza('chispa', o.gm, o.x, o.y, r * 0.8, 460); J.son('p-impacto', 0.7); J.tiembla(4 + o.n);
    if (!o.de) { J.lento(0.4, 80 + o.n * 20); J.fuerte(() => enRadio(o.x, o.y, r, (e, a) => { J.danar(e, base() * (M.dano + M.crece * o.n), a, 16); J.aturde(e, 300); })); }
  }
  function llenaOrbe(o) { // un disparo tuyo entra al orbe: crece y reparte chispas
    const M = MANIOBRA.baston; o.n = Math.min(M.llena, o.n + 1); o.late = J.clock(); J.son('estrella', 0.35, 1 + o.n * 0.12); if (o.de) return;
    const L = blancos().filter((b) => Math.hypot(b.x - o.x, b.y - o.y) < M.busca).sort((p, q) => Math.hypot(p.x - o.x, p.y - o.y) - Math.hypot(q.x - o.x, q.y - o.y)).slice(0, M.chispas);
    for (const b of L) { const a = Math.atan2(b.y - o.y, b.x - o.x); J.fx('haz', {x: o.x, y: o.y, a, largo: Math.hypot(b.x - o.x, b.y - o.y), dur: 220, gama: o.gm, ancho: 4}); J.danar(b.e, base() * M.chispa, a, 4, true); }
    J.evento({k: 'mu', q: 'llena', n: o.n}); if (o.n >= M.llena) { revientaOrbe(o); J.evento({k: 'mu', q: 'orbe'}); }
  }
  function revientaBarril(c, tiro) {
    c.fin = 1; const M = MANIOBRA.trabuco, r = tiro ? M.radioTiro : M.radio; J.vfx('aterriza', c.x, c.y, tiro ? 1.4 : 1.1); J.brillo('ondaFuego', c.x, c.y - 4, tiro ? 1.2 : 0.9, {crece: 2, ms: 16}); J.brillo('nubeR', c.x, c.y - 10, tiro ? 1.3 : 1, {ms: 28}); J.son('g-explosion', 0.8); J.tiembla(tiro ? 10 : 7);
    if (c.de) return; if (tiro) J.lento(0.35, 160); J.evento({k: 'mu', q: 'barril', j: tiro ? 1 : 0}); J.fuerte(() => enRadio(c.x, c.y - 6, r, (e, a) => { J.danar(e, base() * (tiro ? M.tiro : M.dano), a, 28); J.aturde(e, 500); }));
  }
  function tiroMoneda(c, b) { // el disparo le pega a la moneda y salta de uno en otro
    c.fin = 1; const M = MANIOBRA.pistola, x = c.x, y = c.y - c.z; if (b) b.fin = 1; J.brillo('estrellaOro', x, y, 0.8, {ms: 18}); J.son('g-desvio', 0.8, 1.6); J.son('estrella', 0.6, 1.9); J.lento(0.25, 150); J.tiembla(4); premia(1100);
    let px = x, py = y; const pts = []; cadena(x, y, blancos()).forEach((o, i) => { const X = px, Y = py; px = o.x; py = o.y; pts.push(r1(o.x), r1(o.y)); J.despues(i * 75, () => { const a = Math.atan2(o.y - Y, o.x - X) || 0; J.fx('haz', {x: X, y: Y, a, largo: Math.hypot(o.x - X, o.y - Y), dur: 300, gama: 'premio', ancho: 5}); if (!o.e.muerto) J.fuerte(() => J.danar(o.e, base() * M.dano * M.baja ** i, a, 10)); J.son('g-desvio', 0.4, 1.7 + i * 0.2); }); });
    J.evento({k: 'mu', q: 'moneda', x: r1(x), y: r1(y), p: pts});
  }
  function suelta(e) { if (e) { e.enMano = 0; e.alz = 0; } }
  function avienta(a, y) {
    const e = act.e, M = MANIOBRA['puño']; pon('avienta', a); y.golpeT = J.clock(); J.son('corte_fuerte', 0.7, 0.8); J.son('rodar', 0.6, 0.8); J.tiembla(3); avisa('avienta', a); if (!e || e.muerto) { suelta(e); return; }
    cosas.push({k: 'volador', e, x: e.x, y: e.y, vx: Math.cos(a) * M.vel, vy: Math.sin(a) * M.vel, a, d: 0, hit: new Set([e]), t: J.clock()});
  }
  const PASO = {
    losa(c, dt, t) {
      if (c.st === 'quieta') { for (const b of J.balas()) if (!b.mia && !b.fin && roza(b, c.x, c.y - 7, 12)) { b.fin = 1; c.gol = t; J.son('g-crack', 0.3, 1.5); J.vfx('vasija', b.x, b.y, 0.25); } if (t - c.t > MANIOBRA.martillo.vive) quiebra(c); return; }
      c.x += c.vx * dt; c.y += c.vy * dt; if (t > (c.hum || 0)) { c.hum = t + 50; J.brillo('humo', c.x - Math.cos(c.a) * 8, c.y - 2, 0.35, {ms: 24}); }
      if (!c.de) for (const b of blancos()) if (!c.hit.has(b.e) && Math.hypot(b.x - c.x, b.y - c.y + 7) < b.r + 11) { c.hit.add(b.e); J.fuerte(() => J.danar(b.e, base2(c) * MANIOBRA.martillo.dano, c.a, 26)); J.aturde(b.e, 800); J.pausa(50); if (b.e.jefe) { quiebra(c); return; } }
      J.rompeEn(c.x, c.y, 12); if (J.choca(c.x, c.y - 8) || t - c.t2 > 1400) quiebra(c);
    },
    piedra(c, dt, t) {
      const M = MANIOBRA.tirador, y = c.de || J.yo(); c.cola.push([c.x, c.y]); if (c.cola.length > 6) c.cola.shift();
      if (c.meta && (c.meta.muerto || c.meta.bajo)) c.meta = null;
      const libre = !c.n && !c.meta && !c.vuelve && t - c.t < 480, ob = c.vuelve ? {x: y.x, y: y.y - 9} : c.meta ? {x: c.meta.x, y: alt(c.meta)} : null;
      if (!libre && !ob) { c.vuelve = 1; return; }
      if (ob) { const a = Math.atan2(ob.y - c.y, ob.x - c.x), v = M.vel * (c.vuelve ? 1.15 : 1); c.a = a; c.vx = Math.cos(a) * v; c.vy = Math.sin(a) * v; }
      const p = Math.hypot(c.vx, c.vy) * dt, d = ob ? Math.hypot(ob.x - c.x, ob.y - c.y) : 1e9;
      if (d > p + 4) { c.x += c.vx * dt; c.y += c.vy * dt; if (libre) { const o = cercano(c.x, c.y, blancos(), 16); if (o) c.meta = o.e; else if (J.choca(c.x, c.y)) c.vuelve = 1; } if (t - c.t > 5000) c.fin = 1; return; }
      c.x = ob.x; c.y = ob.y;
      if (c.vuelve) { c.fin = 1; if (!c.de) { pon('atrapa', c.a + Math.PI); if (c.n) premia(M.premio); J.son('g-desvio', 0.4, 1.3); J.brillo('estrellaOro', y.x, y.y - 10, 0.4, {ms: 16}); } return; }
      const e = c.meta; if (!c.de) J.danar(e, base2(c) * M.dano * (1 + M.sube * c.n), c.a, 6); J.vfx('crit', c.x, c.y, 0.4); J.son('jpisa', 0.35, 1.5 + c.n * 0.12); c.n++; c.ult = e;
      const o = c.n < M.saltos ? rebote(c.x, c.y, blancos(), blancoDe(e)) : null; c.meta = o?.e || null; if (!o) c.vuelve = 1;
    },
    orbe(c, dt, t) { if (t - c.t > MANIOBRA.baston.vive) { revientaOrbe(c); return; } if (c.de || t - c.t < 160) return; for (const b of J.balas()) if (b.mia && !b.fantasma && !b.fin && !b.tajo && !b.alma && roza(b, c.x, c.y, 18 + c.n)) { b.fin = 1; llenaOrbe(c); if (c.fin) return; } },
    moneda(c, dt, t) { const M = MANIOBRA.pistola, k = (t - c.t) / M.vuelo; if (k >= 1) { c.fin = 1; J.son('estrella', 0.15, 0.8); return; } c.x = c.x0 + Math.cos(c.a) * M.lejos * k; c.y = c.y0 + Math.sin(c.a) * M.lejos * k; c.z = 14 * (1 - k) + Math.sin(k * Math.PI) * M.alto; if (c.de) return; for (const b of J.balas()) if (b.mia && !b.fantasma && !b.fin && b.t0 > c.t && roza(b, c.x, c.y - c.z, 13)) { tiroMoneda(c, b); return; } },
    barril(c, dt, t) { const M = MANIOBRA.trabuco, k = Math.min(1, (t - c.t) / M.vuelo); c.x = c.x0 + (c.x1 - c.x0) * k; c.y = c.y0 + (c.y1 - c.y0) * k; c.z = k < 1 ? 16 * (1 - k) + Math.sin(k * Math.PI) * M.alto : 0; if (k >= 1 && !c.cayo) { c.cayo = 1; J.son('jpisa', 0.5, 0.9); J.vfx('rodar', c.x, c.y, 0.4); }
      if (c.de) { if (t - c.t > M.vuelo + M.mecha + 300) c.fin = 1; return; } if (k >= 1 && t - c.t > M.vuelo + M.mecha) { revientaBarril(c, false); return; } for (const b of J.balas()) if (b.mia && !b.fantasma && !b.fin && b.t0 > c.t && roza(b, c.x, c.y - c.z - 6, 12)) { b.fin = 1; revientaBarril(c, true); return; } },
    volador(c, dt, t) { const M = c.M || MANIOBRA['puño'], e = c.e; if (e.muerto) { suelta(e); c.fin = 1; return; } const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt, muro = J.choca(nx, ny - 8); c.d += M.vel * dt; let toco = null; e.alz = Math.max(0, 16 * (1 - c.d / M.largo)); e.giraT = t;
      if (!muro) { c.x = nx; c.y = ny; e.x = nx; e.y = ny; e.kx = e.ky = 0; } for (const b of blancos()) if (!c.hit.has(b.e) && Math.hypot(b.e.x - c.x, b.e.y - c.y) < b.r + 11) { c.hit.add(b.e); toco = b.e; J.fuerte(() => J.danar(b.e, base() * M.otros, c.a, 24)); J.aturde(b.e, 700); }
      if (toco || muro || c.d >= M.largo) { suelta(e); c.fin = 1; J.fuerte(() => J.danar(e, base() * (muro ? M.muro || M.dano : toco ? M.dano : M.dano * 0.5), toco ? c.a + Math.PI : c.a, 6)); J.aturde(e, 900); J.cae(c.a, c.x, c.y); J.pausa(60); if (muro) { J.fx('trozos', {x: c.x, y: c.y, dur: 480}); J.son('jpisa', 0.7, 0.9); J.son('g-crack', 0.6, 0.9); J.tiembla(6); } } },
    hielo(c, dt, t) { const M = CARGADA.hacha;
      if (!c.alto) { const paso = M.vel * dt; c.d += paso; c.x += Math.cos(c.a) * paso; c.y += Math.sin(c.a) * paso; if (c.d >= M.largo || J.choca(c.x, c.y - 8)) c.alto = t; else while (c.puas.length * 9 < c.d) { const n = c.puas.length, l = Math.sin(n * 2.4) * M.ancho * 0.42 * Math.min(1, 0.4 + n / 8); c.puas.push({x: c.x - Math.sin(c.a) * l, y: c.y + Math.cos(c.a) * l * 0.8, t, h: 8 + (n * 5) % 7 + Math.min(5, n >> 1)}); if (n % 3 === 0) J.son('g-crack', 0.25, 1.6 + n * 0.04); }
        J.rompeEn(c.x, c.y, 12); if (!c.de) for (const b of blancos()) if (!c.hit.has(b.e) && Math.hypot(b.e.x - c.x, b.e.y - c.y) < b.r + M.ancho * 0.8) { c.hit.add(b.e); J.fuerte(() => J.danar(b.e, base2(c) * M.dano, c.a, 5)); J.hiela(b.e, M.congela); } }
      else if (t - c.alto > 1100) c.fin = 1; },
    grieta(c, dt, t) { const M = CARGADA.martillo; if (!c.pum && t - c.t > M.tarda) { c.pum = t; J.son('g-explosion', 0.5, 1.5); J.tiembla(4 + c.i); const ya = new Set(); for (const p of c.L) { const [x, y] = p[p.length - 1]; J.pieza('explosion', 'fuego', x, y - 4, 9, 420); if (!c.de) J.fuerte(() => enRadio(x, y - 6, M.rGrieta, (e, a) => { if (!ya.has(e)) { ya.add(e); J.danar(e, base2(c) * M.danoGrieta, a, 12); } })); } } if (c.pum && t - c.pum > 700) c.fin = 1; },
  };
  const roza = (b, x, y, r) => { const dx = b.vx * J.dt(), dy = b.vy * J.dt(), L = dx * dx + dy * dy, k = L ? Math.max(0, Math.min(1, ((b.x - x) * dx + (b.y - y) * dy) / L)) : 0; return Math.hypot(b.x - dx * k - x, b.y - dy * k - y) < r; }; // cuenta todo el tramo que recorrió la bala, aunque el juego vaya lento
  const base2 = (c) => (c.b ??= base()), blancoDe = (e) => blancos().find((b) => b.e === e); // la fuerza queda fijada al soltarlo: cambiar de arma no la cambia
  function tick(dt) {
    const t = J.clock(), y = J.yo();
    if (y.hp <= 0) { if (act?.e) suelta(act.e); act?.lleva?.forEach(suelta); tiene = null; act = null; y.lanzado = null; anclas.clear(); }
    if (y.lanzado) { const L = y.lanzado, k = Math.min(1, (t - L.t0) / L.ms); y.x += L.dx * (k - L.e); y.y += L.dy * (k - L.e); L.e = k; if (k >= 1) y.lanzado = null; }
    pasoCarga(t, y); pasoTambor(t);
    if (act?.k === 'embiste') pasoEmbiste(t, y);
    if (act) {
      const e = t - act.t; if (act.k === 'enfoca') { if (J.fam() !== 'fusil' || (y.rodar && t - y.rodar.t0 < 250)) act = null; else { act.a = y.a; if (!act.din && enfoque(e) === 'justo') { act.din = 1; J.son('estrella', 0.6, 1.8); } if (enfoque(e) === 'tarde') tiraFusil(false); } }
      else if (act.k === 'alza') { const o = act.e; act.a = y.a; if (!o || o.muerto || J.fam() !== 'puño' || (y.rodar && t - y.rodar.t0 < 250)) { suelta(o); act = null; } else { o.x = y.x + 0.01; o.y = y.y + 0.2; o.alz = 20 * sal(e / 120); o.kx = o.ky = 0; J.aturde(o, 200); if (e > MANIOBRA['puño'].sostiene) avienta(J.mira(), y); } }
      else if (e > (DURA[act.k] || 250)) act = null;
    }
    for (const [e, n] of anclas) if (e.muerto || e.bajo || t > n.t) anclas.delete(e);
    if (t - pide < 350 && t >= listaT && t >= (y.quieto || 0)) usar();
    for (const c of cosas) if (!c.fin) PASO[c.k](c, dt, t); cosas = cosas.filter((c) => !c.fin);
  }
  // te iban a pegar: con la guardia arriba, lo devuelves
  function para(de) {
    const t = J.clock(), y = J.yo(); if (act?.k !== 'guardia' || !enGuardia(act.t, t)) return false; const M = MANIOBRA.espada, a = de && de.x != null ? Math.atan2(de.y - y.y, de.x - y.x) : act.a;
    pon('contra', a); y.golpeT = t; y.inv = Math.max(y.inv, t + 450); premia(M.premio); J.lento(0.25, 260); J.pausa(90); J.tiembla(6); J.son('g-desvio', 1, 1.2); J.son('corte_fuerte', 0.8, 1.1); J.brillo('estrellaOro', y.x + Math.cos(a) * 10, y.y - 10 + Math.sin(a) * 8, 0.9, {ms: 18}); J.corte(a, {...geoGolpe('hacha', null, {gracia: true}), adel: 0, alcance: M.radio}); avisa('contra', a);
    const L = blancos(); for (const b of J.balas()) if (!b.mia && !b.fantasma && !imparable(b) && Math.hypot(b.x - y.x, b.y - y.y + 9) < 40) { const o = cercano(b.x, b.y, L), aa = o ? Math.atan2(o.y - b.y, o.x - b.x) : b.a + Math.PI, v = Math.max(200, Math.hypot(b.vx, b.vy) * 1.5); Object.assign(b, {mia: true, a: aa, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, dano: base() * 1.5, t0: t}); }
    J.fuerte(() => enRadio(y.x, y.y - 8, M.radio, (e, aa) => { J.danar(e, base() * M.dano, aa, 22); J.aturde(e, 900); })); return true;
  }
  // un golpe de cerca también empuja la losa y revienta el barril
  function golpe(geo, cx, cy, a) { for (const c of cosas) { if (c.de || c.fin) continue; if (c.k === 'losa' && c.st === 'quieta' && J.clock() - c.t > 260 && tocaGolpe(geo, cx, cy, a, c.x, c.y - 7, 9)) empujaLosa(c, a); else if (c.k === 'barril' && c.cayo && tocaGolpe(geo, cx, cy, a, c.x, c.y - 6, 8)) revientaBarril(c, true); } }
  // con la moneda en el aire, la pistola le apunta sola
  function apuntaMoneda(a) { if (J.fam() !== 'pistola') return a; const c = mias('moneda')[0], y = J.yo(); return c ? Math.atan2(c.y - c.z - y.y + 9, c.x - y.x) : a; }

  // ---------- dibujo ----------
  const cuadro = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  function dibujar(ctx, c, t) { // en pixeles del mundo, ordenado con los personajes
    const x = Math.round(c.x), y = Math.round(c.y);
    if (c.k === 'losa') { const im = losaIm(), k = c.st === 'va' ? 1 : sal((t - c.t) / MANIOBRA.martillo.sube), h = Math.max(1, Math.round(im.height * k)), v = c.st === 'quieta' && t - c.t > MANIOBRA.martillo.vive - 900 && Math.floor(t / 80) % 2 ? 1 : 0, g = c.gol && t - c.gol < 90 ? 1 : 0; J.sombra(c.x, c.y, 8); ctx.drawImage(im, 0, 0, im.width, h, x - 7 + v + g, y + 1 - h - (c.st === 'va' ? 2 : 0), im.width, h); if (c.st === 'quieta') for (const q of [-8, -3, 5]) cuadro(ctx, x + q, y, 3, 2, q < 0 ? '#6f7893' : '#4c5470'); }
    else if (c.k === 'barril') { const im = barrilIm(), z = Math.round(c.z), e = t - c.t - MANIOBRA.trabuco.vuelo, pronto = e > MANIOBRA.trabuco.mecha - 800 && Math.floor(t / 90) % 2; J.sombra(c.x, c.y, 6); if (c.z > 0) { ctx.save(); ctx.translate(x, y - 6 - z); ctx.rotate(Math.round((t - c.t) / 70) * Math.PI / 4); ctx.drawImage(im, -6, -6); ctx.restore(); } else ctx.drawImage(im, x - 6, y - 12); if (pronto && c.z <= 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(im, x - 6, y - 12); ctx.restore(); } if (c.z <= 0) { const q = Math.floor(t / 70) % 3; cuadro(ctx, x + 1, y - 14, 1, 2, '#e8dcbc'); cuadro(ctx, x + 1 + (q - 1), y - 16 - (q & 1), 2, 2, q ? '#ffd968' : '#ff7a3a'); } }
    else if (c.k === 'moneda') { const w = [7, 5, 3, 1, 3, 5][Math.floor((t - c.t) / 45) % 6], Y = Math.round(c.y - c.z); J.sombra(c.x, c.y, 3); cuadro(ctx, x - (w >> 1) - 1, Y - 3, w + 2, 7, B); cuadro(ctx, x - (w >> 1), Y - 4, w, 9, B); cuadro(ctx, x - (w >> 1), Y - 3, w, 7, '#ffd968'); if (w > 2) { cuadro(ctx, x + (w >> 1), Y - 2, 1, 6, '#c98a24'); cuadro(ctx, x - (w >> 1), Y - 3, 1, 5, '#fffbe0'); if (w > 4) cuadro(ctx, x, Y - 1, 1, 3, '#c98a24'); } if (Math.floor((t - c.t) / 45) % 6 === 3) { cuadro(ctx, x - 3, Y, 7, 1, '#fffbe0'); cuadro(ctx, x, Y - 5, 1, 10, '#fffbe0'); } }
    else if (c.k === 'piedra') { c.cola.forEach(([X, Y], i) => { const n = 1 + (i >> 1); cuadro(ctx, X - n / 2, Y - n / 2, n, n, i > 3 ? '#fffbe0' : '#ffd968'); }); cuadro(ctx, x - 3, y - 2, 6, 4, B); cuadro(ctx, x - 2, y - 3, 4, 6, B); cuadro(ctx, x - 2, y - 2, 4, 4, '#98a2b8'); const q = Math.floor((t - c.t) / 50) % 4; cuadro(ctx, x - 2 + (q === 1 || q === 2 ? 2 : 0), y - 2 + (q > 1 ? 2 : 0), 2, 2, '#e8edf4'); }
  }
  const pua = (ctx, p, t, gm, sale2) => { // cristal de tres caras: la izquierda recibe la luz
    const k = Math.min(1, (t - p.t) / 90) * (sale2 ? Math.max(0, 1 - (t - sale2 - 700) / 400) : 1), alto = p.h + 4, h = Math.round(alto * k), x = Math.round(p.x), y = Math.round(p.y), an = 3 + (p.h > 12 ? 1 : 0), w = (j) => Math.max(0, Math.round((j > alto * 0.55 ? (1 - (j - alto * 0.55) / (alto * 0.45)) : 1) * an)), q = p.x % 2 > 1 ? 1 : -1; if (h < 1) return;
    cuadro(ctx, x - 6, y, 12, 2, css(gm, 2)); cuadro(ctx, x - 4, y + 2, 7, 1, css(gm, 1)); // escarcha en el suelo
    for (let j = 0; j < h; j++) { const l = w(j), c = x + Math.round(j * 0.18) * q; cuadro(ctx, c - l - 1, y - j, l * 2 + 3, 1, css(gm, 0)); } for (let j = 0; j < h - 1; j++) { const l = w(j), c = x + Math.round(j * 0.18) * q; cuadro(ctx, c - l, y - j, l + 1, 1, css(gm, 3)); cuadro(ctx, c, y - j, l + 1, 1, css(gm, 2)); if (l > 1) cuadro(ctx, c + l - 1, y - j, 2, 1, css(gm, 1)); }
  };
  function rajas(c, t, pinta) { // recorre cada raja: pinta(x, y, ancho, i)
    const k = Math.min(1, (t - c.t) / 160), v = c.pum ? 1 - (t - c.pum) / 700 : 1; for (const p of c.L) for (let i = 1; i < p.length; i++) { if (i / p.length > k) break; const [x0, y0] = p[i - 1], [x1, y1] = p[i], n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let u = 0; u <= n; u++) { if (v < 1 && (u * 7 + i * 3) % 10 / 10 > v) continue; pinta(Math.round(x0 + (x1 - x0) * u / n), Math.round(y0 + (y1 - y0) * u / n), i < 3 ? 3 : 2, i, u); } }
  }
  const suelo = (ctx, c, t) => { rajas(c, t, (x, y, w) => { cuadro(ctx, x - 2, y - 1, w + 3, w + 1, B); }); rajas(c, t, (x, y, w, i, u) => { if ((u * 5 + i) % 7 === 0) { cuadro(ctx, x - 4 + (u % 3) * 3, y - 2, 3, 2, '#c4b9cc'); cuadro(ctx, x - 3 + (u % 3) * 3, y, 3, 1, '#6a6488'); } }); };
  const deSuelo = () => cosas.flatMap((c) => c.k === 'hielo' ? c.puas.map((p) => ({y: p.y, d: (ctx) => pua(ctx, p, J.clock(), c.gm, c.alto)})) : c.k === 'grieta' ? [{y: -1e7, d: (ctx) => suelo(ctx, c, J.clock())}] : c.k === 'orbe' || c.k === 'volador' ? [] : [c]).map((c) => c.d && !c.k ? c : ({y: c.k === 'piedra' ? c.y + 9 : c.y, d: (ctx) => dibujar(ctx, c, J.clock())}));
  function rayo(ctx, P, sc, x, y, a, largo, ancho, gm, t) { // capas planas que laten, con la punta redonda y chispas que corren
    const g = GAMAS[gm] ? gm : 'arcano', ca = Math.cos(a), sa = Math.sin(a); for (const [c, w] of [[0, ancho + 3], [1, ancho], [2, ancho * 0.62], [3, ancho * 0.3]]) { ctx.fillStyle = css(g, c); for (let d = 11; d < largo; d += 1) { const late = Math.sin(d / 9 - t / 45) * (c ? 0.7 : 0.4), z = Math.max(1, Math.round((w + late) * Math.min(1, (d - 9) / 8))), [px, py] = P(x + ca * d, y + sa * d); ctx.fillRect(Math.round(px / sc - z / 2) * sc, Math.round(py / sc - z / 2) * sc, z * sc, z * sc); } }
    const [px, py] = P(x + ca * largo, y + sa * largo); pieza(ctx, {pieza: 'chispa', gama: g, x: px, y: py, k: (t / 200) % 1, R: 6 + ancho * 0.7, sc});
  }
  function tamborAlPie(ctx, P, sc, t, y) { // las balas que quedan, bajo los pies; al recargar, la franja dorada y la aguja
    const c = deArma(), N = nivelF().balas, r = c.r; if (r && t >= r.t0) { const W = 22, k = Math.min(1, (t - r.t0) / r.ms), [px, py] = P(y.x - W / 2, y.y + 5), X = Math.round(px), Y = Math.round(py); ctx.fillStyle = B; ctx.fillRect(X - sc, Y - sc, (W + 2) * sc, 5 * sc); ctx.fillStyle = '#4c5470'; ctx.fillRect(X, Y, W * sc, 3 * sc); if (!r.uso) { ctx.fillStyle = '#ffd968'; ctx.fillRect(X + Math.round(W * RITMO.desde) * sc, Y, Math.round(W * (RITMO.hasta - RITMO.desde)) * sc, 3 * sc); } ctx.fillStyle = r.uso ? '#ff6a54' : '#ffffff'; ctx.fillRect(X + Math.min(W - 1, Math.round(W * k)) * sc, Y - sc, sc, 5 * sc); return; }
    const w = N > 6 ? 1 : 2, W = N * (w + 1) - 1, [px, py] = P(y.x - W / 2, y.y + 5); for (let i = 0; i < N; i++) { const X = Math.round(px) + i * (w + 1) * sc; ctx.fillStyle = B; ctx.fillRect(X - sc, Math.round(py) - sc, (w + 2) * sc, 5 * sc); } for (let i = 0; i < N; i++) { ctx.fillStyle = i < c.n ? (c.dorada && i === c.n - 1 ? '#ffffff' : c.dorada ? '#ffd968' : '#e8a030') : '#4c5470'; ctx.fillRect(Math.round(px) + i * (w + 1) * sc, Math.round(py), w * sc, 3 * sc); }
  }
  function capa(ctx, P, sc) { // en pixeles de pantalla, encima: el orbe, la cuerda y la mira
    const t = J.clock(), y = J.yo();
    for (const c of cosas) if (c.k === 'orbe') { const k = sal((t - c.t) / 160), X = c.x0 + (c.x - c.x0) * k, Y = c.y0 + (c.y - c.y0) * k + Math.sin(t / 260) * 1.5, [px, py] = P(X, Y), late = c.late && t - c.late < 140 ? 2 : 0, [sx, sy] = P(X, c.y + 11); ctx.globalAlpha = 0.3; ctx.fillStyle = '#0a0812'; ctx.fillRect(Math.round(sx - 5 * sc), Math.round(sy), 10 * sc, 2 * sc); ctx.globalAlpha = 1;
      const g = GAMAS[c.gm] ? c.gm : 'arcano'; pieza(ctx, {pieza: 'bala', gama: g, g2: g, x: px, y: py, k: (t / 520) % 1, R: 7 + c.n + late, sc}); for (let i = 0; i < 2 + c.n; i++) { const aa = t / 380 + i * Math.PI * 2 / (2 + c.n), r = 10 + c.n + (i % 2) * 2; ctx.fillStyle = i % 2 ? '#ffffff' : '#ffe888'; ctx.fillRect(Math.round(px + Math.cos(aa) * r * sc), Math.round(py + Math.sin(aa) * r * 0.55 * sc), sc, sc); } }
    for (const c of cosas) if (c.k === 'grieta' && !c.pum) { const arde = t - c.t > CARGADA.martillo.tarda - 160; for (const paso of [0, 1]) rajas(c, t, (x, y, w, i, u) => { const [px, py] = P(x, y), f = Math.sin(t / 60 + u * 0.7 + i) > 0.2; ctx.fillStyle = paso ? (arde ? '#ffffff' : f ? '#fff1a8' : '#ffdc6c') : arde ? '#ffdc6c' : i > 3 ? '#de523e' : '#ff8a3a'; const z = paso ? w - 2 : w - 1; if (z > 0) ctx.fillRect(Math.round(px / sc) * sc, Math.round(py / sc) * sc, z * sc, z * sc); }); }
      else if (c.k === 'hielo' && !c.alto) { const [px, py] = P(c.x, c.y - 6); pieza(ctx, {pieza: 'chispa', gama: c.gm, x: px, y: py, k: (t / 180) % 1, R: 11, sc}); }
      else if (c.k === 'moneda' && c.z > 8) { const [px, py] = P(c.x, c.y - c.z); pieza(ctx, {pieza: 'estrella', gama: 'premio', x: px + 3 * sc, y: py - 3 * sc, k: ((t - c.t) / 260) % 1, R: 5, sc}); }
    if (anclas.size) { const [mx, my] = P(y.x + (y.flip ? -5 : 5), y.y - 8); for (const [e, n] of anclas) { const [ex, ey] = P(e.x - Math.cos(n.a) * 4, alt(e)), d = Math.hypot(ex - mx, ey - my), N = Math.ceil(d / sc / 2); for (let i = 1; i < N; i++) { const k = i / N, cae = Math.sin(k * Math.PI) * Math.min(5, d / sc / 14) * sc; ctx.fillStyle = i % 2 ? '#e8dcbc' : '#b39a6c'; ctx.fillRect(Math.round(mx + (ex - mx) * k), Math.round(my + (ey - my) * k + cae), sc, sc); } for (let i = 0; i < n.n; i++) { const aa = n.a + (i - (n.n - 1) / 2) * 0.5; for (let u = 0; u < 7; u++) { ctx.fillStyle = u > 4 ? '#d8482e' : '#8a5534'; ctx.fillRect(Math.round(ex - Math.cos(aa) * u * sc), Math.round(ey - Math.sin(aa) * u * sc), sc, sc); } } } }
    if (act?.k === 'canal' && act.largo) rayo(ctx, P, sc, y.x, y.y - 9, act.a, act.largo, act.ancho, J.gama(), t);
    for (const g of J.amigos()) if (g.man?.k === 'canal' && t - g.man.t < 420 && !g.lejos) rayo(ctx, P, sc, g.x, g.y - 9, g.man.a, g.man.l, g.man.w, 'arcano', t);
    if (act?.k === 'carga') { const n = act.niv, N = CARGADA[act.fam].niveles.length, R = 15; for (let i = 0; i < 6 + n * 3; i++) { const k = 1 - (t / (420 - n * 60) + i * 0.37) % 1, aa = i * 2.4 + t / 900, [px, py] = P(y.x + Math.cos(aa) * R * k, y.y - 14 + Math.sin(aa) * R * k); ctx.fillStyle = n ? (i % 2 ? '#ffffff' : '#ffd968') : '#aad6ff'; ctx.fillRect(Math.round(px), Math.round(py), sc, sc); } for (let i = 0; i < N; i++) { const [px, py] = P(y.x - (N * 5 - 1) / 2 + i * 5, y.y + 4); ctx.fillStyle = B; ctx.fillRect(Math.round(px - sc), Math.round(py - sc), 6 * sc, 4 * sc); ctx.fillStyle = i < n ? (t - act.sube < 90 ? '#ffffff' : '#ffd968') : '#5a6284'; ctx.fillRect(Math.round(px), Math.round(py), 4 * sc, 2 * sc); } }
    if (nivelF() && y.hp > 0) tamborAlPie(ctx, P, sc, t, y);
    if (act?.k === 'enfoca') { const e = t - act.t, M = MANIOBRA.fusil, justo = enfoque(e) === 'justo', a = y.a, k = Math.min(1, e / M.listo), ab = 0.34 * (1 - k), L = 210 * (0.35 + 0.65 * k); for (const s of justo ? [0] : [-1, 1]) for (let d = 14; d < L; d += justo ? 2 : 5) { const [px, py] = P(y.x + Math.cos(a + s * ab) * d, y.y - 9 + Math.sin(a + s * ab) * d); ctx.fillStyle = justo ? (Math.floor(d / 2 + t / 30) % 3 ? '#ffe888' : '#ffffff') : '#ff6a5a'; ctx.fillRect(Math.round(px), Math.round(py), sc, sc); } if (justo) { const [px, py] = P(y.x + Math.cos(a) * 15, y.y - 9 + Math.sin(a) * 15); pieza(ctx, {pieza: 'estrella', gama: 'luz', x: px, y: py, k: (e - M.listo) / 400, R: 9, sc}); } }
    ctx.globalAlpha = 1;
  }
  // ---------- lo que hacen los compañeros: solo se ve ----------
  function red(g, ev) {
    const t = J.clock(), x = +ev.x || 0, y = +ev.y || 0, a = +ev.a || 0;
    if (ev.k === 'mn') { g.man = {k: String(ev.m), a, t, fam: ev.f, niv: 0, l: Math.min(240, +ev.l || 0), w: Math.min(14, +ev.w || 0)}; if (ev.m === 'dispara') J.fx('haz', {x: g.x + Math.cos(a) * 12, y: g.y - 9 + Math.sin(a) * 12, a, largo: MANIOBRA.fusil.largo, ancho: ev.j ? 10 : 5, dur: 300, gama: ev.j ? 'luz' : 'rayo'}); else if (ev.m === 'contra') { J.brillo('estrellaOro', g.x, g.y - 10, 0.7, {ms: 18}); J.son('g-desvio', 0.35, 1.2); } else if (ev.m === 'retro') J.fx('cono', {x: g.x, y: g.y - 9, a, dur: 260}); else if (ev.m === 'clava') J.vfx('aterriza', g.x, g.y, 0.5); return; }
    if (ev.k === 'mo') { const o = {losa: () => ({k: 'losa', st: 'quieta', x, y, t}), piedra: () => piedra(x, y, a, cercano(x, y, blancos().filter((b) => enFrente(x, y, a, 230, 70, b)), 230), g), orbe: () => ({k: 'orbe', x, y, x0: g.x, y0: g.y - 24, t, n: 0, gm: String(ev.g || 'arcano')}), moneda: () => ({k: 'moneda', x0: x, y0: y, x, y, z: 18, a, t}), hielo: () => ({k: 'hielo', x, y, a, d: 0, puas: [], hit: new Set(), t, gm: GAMAS[ev.g] ? ev.g : 'hielo'}), grieta: () => grieta(x, y, Math.max(0, Math.min(2, ev.n | 0)), +ev.s || 0, g), barril: () => ({k: 'barril', x0: x, y0: y, x1: +ev.x1 || x, y1: +ev.y1 || y, x, y, z: 20, t})}[ev.q]; if (o && cosas.length < 24) cosas.push({...o(), de: g}); return; }
    const suyas = cosas.filter((c) => c.de === g && !c.fin), de = (k) => suyas.find((c) => c.k === k);
    if (ev.q === 'losa') { const c = suyas.filter((q) => q.k === 'losa' && q.st === 'quieta').sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; if (c) empujaLosa(c, a); }
    else if (ev.q === 'llena') { const c = de('orbe'); if (c) { c.n = Math.min(MANIOBRA.baston.llena, +ev.n || 0); c.late = t; } }
    else if (ev.q === 'orbe') { const c = de('orbe'); if (c) revientaOrbe(c); }
    else if (ev.q === 'barril') { const c = de('barril'); if (c) revientaBarril(c, !!ev.j); }
    else if (ev.q === 'moneda') { const c = de('moneda'); if (c) c.fin = 1; J.brillo('estrellaOro', x, y, 0.7, {ms: 18}); J.son('g-desvio', 0.35, 1.6); let X = x, Y = y; const p = Array.isArray(ev.p) ? ev.p.slice(0, 8).map(Number) : []; for (let i = 0; i + 1 < p.length; i += 2) { const [q, r] = [p[i], p[i + 1]]; if (!Number.isFinite(q + r)) break; J.fx('haz', {x: X, y: Y, a: Math.atan2(r - Y, q - X), largo: Math.hypot(q - X, r - Y), dur: 300, gama: 'premio', ancho: 5}); X = q; Y = r; } }
  }
  function limpiar() { if (act?.e) suelta(act.e); act?.lleva?.forEach(suelta); tiene = null; for (const c of cosas) if (c.e) suelta(c.e); act = null; cosas = []; anclas.clear(); J.yo().lanzado = null; }
  return {apreta, suelta: suelta0, corta: cortaCarga, dispara, ritmo, conTambor: () => !!nivelF(), lento: () => (act?.k === 'carga' ? 0.45 : act?.k === 'enfoca' ? 0.35 : 1), nivel: () => (act?.k === 'carga' ? act.niv : 0), recargando: () => !!nivelF() && !!deArma().r, cargando: () => act?.k === 'carga' || act?.k === 'canal', ocupa: () => ['enfoca', 'embiste', 'vuela', 'planta', 'alza', 'azota', 'guardia'].includes(act?.k), listo() { listaT = -1e9; }, usar, segunda, tick, para, golpe, apuntaMoneda, deSuelo, capa, red, limpiar, pose: () => poseManiobra(act, J.clock()), arma: () => armaManiobra(act, J.clock()), recarga: () => Math.max(0, Math.min(1, 1 - (listaT - J.clock()) / total)), hay: (f) => !!MANIOBRA[f], estado: () => ({act: act?.k || null, cosas: cosas.map((c) => ({k: c.k, x: Math.round(c.x), y: Math.round(c.y), n: c.n, st: c.st})), anclas: anclas.size, niv: act?.niv, tambor: nivelF() ? {...deArma()} : null, lista: J.clock() >= listaT})};
}
