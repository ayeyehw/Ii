// Mazmorra de salas: el servidor da una semilla y el teléfono arma el mismo mapa con ella.
// Mapa en una grilla de 6×6. Cada sala nueva se pega a UNA sola sala existente, así el mapa es un árbol:
// sin vueltas, con callejones donde van el jefe, el tesoro y los altares. Cada sala es una arena como la de siempre.

import {nuevosDe, TOPE_B} from './calabozo-b-pisos.mjs'; // los enemigos que se estrenan en cada piso
export const GRILLA = 6;
export const SALAS_POR = {cripta: 8, catedral: 10, fortaleza: 10, infierno: 12, grieta: 12, guarida: 12};
// Monstruos de cada mazmorra: los de pelea normal y los que solo salen en las élites.
const BANDO = {
  cripta: {pelea: 'zzzrrkcm', hondo: 'zzzzrrrkkccmmSSHH', elite: 'Gv'}, // hondo: desde el segundo piso se suman S sepulturero y H mano de tumba; c cráneo (dispara almas), m limo (deja veneno)
  catedral: {pelea: 'PPPPPOOcVVVM', elite: 'O'}, // pilar vivo, ojo alado, V vitral roto y M monaguillo con campana
  fortaleza: {pelea: 'aazzobkefgDA', hondo: 'aaaozzbkefgDDAAN', elite: 'dGv'},
  infierno: {pelea: 'iibbgdkefcm', elite: 'ddv'},
  grieta: {pelea: 'nnnaek', elite: 'u'},
  guarida: {pelea: 'qqhhLLk', elite: 'u'},
};
// La grieta cambia de mundo en cada piso, y con él cambia quién vive ahí. n tortuga de concha (rueda), u Trigenbu
// (élite con tridente), w arbusto escarlata (escupe rombos); los demás son de las mazmorras de siempre, de paso.
export const MUNDOS = ['rombo', 'arenas', 'escarlata', 'nieve'];
// Fracturas: algunas salas de cada piso se cuelan de otro mundo. El Templo Zafiro (telarañas que te frenan) y el Páramo
// Bermellón (llueven rocas de lava y ruedan bombitas) solo aparecen así; a veces se cuela un mundo de otro piso.
export const FRACTURAS = ['templo', 'paramo', 'paramo', 'templo'];
const GRIETA = [
  {pelea: 'nnnnaek', elite: 'u'},
  {pelea: 'nnnafkc', elite: 'u'},
  {pelea: 'nnwwwbk', elite: 'u'},
  {pelea: 'nnwwiec', elite: 'uu'},
];
// La Guarida de las Linternas: un escondite de noche (CrossCode). q bola de concha (rebota por la sala sin parar),
// h cristal de hielo (no se mueve; levanta hileras de hielo hacia ti), L linterna viva (duerme como farol, despierta y
// escupe fuego azul); k las bombitas del Páramo.
const GUARIDA = [
  {pelea: 'qqqhLnk', elite: 'u'},
  {pelea: 'qqhhLLa', elite: 'u'},
  {pelea: 'qhhLLnkf', elite: 'u'},
  {pelea: 'qqhhLLki', elite: 'uu'},
];
export const bandoDe = (maz, piso) => { const b = BANDO[maz] || BANDO.cripta; return {pelea: [...(piso > 1 && b.hondo || b.pelea), ...nuevosDe(maz, piso)], elite: [...b.elite]}; };
// Nunca más de estos por sala (el que sobra se cambia por el monstruo común de esa mazmorra).
export const TOPE = {M: 1, V: 3, S: 2, H: 2, D: 2, A: 2, N: 1, ...TOPE_B};
export function sumar(ms, nuevos, comun) { for (const k of nuevos) ms.push(TOPE[k] && ms.filter((q) => q === k).length >= TOPE[k] ? comun : k); return ms; }
// Temas de sala. Cada mazmorra usa solo los de su propia hoja de arte: las de siempre, solo piedra
// (su hoja no tiene abismo); la catedral, sus naves, vitrales, biblioteca, campanario y abismo.
export const TEMAS = {
  cripta: ['piedra'],
  catedral: ['nave', 'vitrales', 'biblioteca', 'campanario', 'abismo'],
  fortaleza: ['piedra'],
  infierno: ['piedra'],
  grieta: ['piedra'],
  guarida: ['piedra'],
};
const ESPECIAL = {catedral: {entrada: 'nave', jefe: 'jefe', secreta: 'fuente'}, otra: {entrada: 'piedra', jefe: 'jefe', secreta: 'piedra'}};
export const HOYO = {x: 192, y: 140, rx: 32, ry: 24}; // el abismo del medio (elipse)
const fueraHoyo = ([x, y], m) => ((x - HOYO.x) / (HOYO.rx + m)) ** 2 + ((y - HOYO.y) / (HOYO.ry + m)) ** 2 >= 1;
const DIRS = [[0, -1, 'n'], [0, 1, 's'], [1, 0, 'e'], [-1, 0, 'o']];

// Azar con semilla (mulberry32): el mismo número da siempre la misma secuencia.
export function azar(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const uno = (r, l) => l[Math.floor(r() * l.length)];
const barajar = (r, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

export function vecinos(m, s) {
  const k = new Map(m.salas.map((x) => [x.gx + ',' + x.gy, x]));
  return DIRS.map(([dx, dy]) => k.get((s.gx + dx) + ',' + (s.gy + dy))).filter(Boolean);
}
// Puertas de una sala: {n, s, e, o} → id de la sala vecina (o undefined).
export function puertas(m, s) {
  const k = new Map(m.salas.map((x) => [x.gx + ',' + x.gy, x])), out = {};
  for (const [dx, dy, d] of DIRS) { const v = k.get((s.gx + dx) + ',' + (s.gy + dy)); if (v) out[d] = v.id; }
  return out;
}

// Pilares: unos dibujos fijos y otros al azar, siempre lejos de las puertas (centro de cada muro).
const DIBUJOS = [[], [[124, 118], [260, 118], [124, 176], [260, 176]], [[124, 147], [260, 147]], [[96, 110], [192, 160], [288, 180]],
  [[150, 100], [234, 176]], [[124, 118], [260, 118], [124, 176], [260, 176], [64, 147], [320, 147]]];
function pilaresAzar(r) {
  if (r() < 0.55) return DIBUJOS[entre(r, 0, DIBUJOS.length - 1)].map(([x, y]) => [Math.min(324, Math.max(60, x)), Math.min(180, Math.max(90, y))]);
  const out = [], n = entre(r, 2, 5);
  for (let i = 0; i < 40 && out.length < n; i++) {
    const p = [entre(r, 60, 324), entre(r, 90, 180)];
    if (Math.abs(p[0] - 192) < 26 && (p[1] < 100 || p[1] > 170)) continue; // pasillo de las puertas de arriba y abajo
    if (out.every(([x, y]) => Math.hypot(x - p[0], y - p[1]) > 44)) out.push(p);
  }
  return out;
}
function jarronesAzar(r, pilares) {
  const out = [], n = entre(r, 2, 6);
  for (let i = 0; i < 60 && out.length < n; i++) {
    const p = [entre(r, 40, 344), entre(r, 72, 198)];
    if (Math.abs(p[0] - 192) < 30 || Math.abs(p[1] - 132) < 22) continue; // no en la línea de las puertas
    if ([...out, ...pilares].every(([x, y]) => Math.hypot(x - p[0], y - p[1]) > 26)) out.push(p);
  }
  return out;
}
// Forma de la sala y trampas (solo cripta y fortaleza, en peleas y élites). Van con su propio azar
// para no mover nada de lo que ya sale con la semilla. Todo alineado a la grilla de 16 del tileset.
// Hoyos: abismos fijos. Muros: muretes bajos que suben al cerrarse la sala y bajan al limpiarla.
const FORMAS = {
  hoyos: [
    [[64, 64, 48, 32], [272, 64, 48, 32], [64, 160, 48, 32], [272, 160, 48, 32]],
    [[96, 80, 32, 96], [256, 80, 32, 96]],
    [[112, 64, 32, 32], [240, 64, 32, 32], [64, 112, 32, 48], [288, 112, 32, 48], [112, 176, 32, 16], [240, 176, 32, 16]],
  ],
  muros: [
    [[64, 96, 96, 16], [224, 160, 96, 16]],
    [[96, 96, 64, 16], [224, 96, 64, 16], [96, 160, 64, 16], [224, 160, 64, 16]],
    [[128, 96, 128, 16], [128, 160, 128, 16]],
    [[64, 80, 32, 16], [288, 80, 32, 16], [128, 128, 32, 16], [224, 128, 32, 16], [64, 176, 32, 16], [288, 176, 32, 16]],
  ],
};
export const TRONERAS = [64, 112, 128, 256, 272]; // huecos del muro de arriba libres de antorchas, cascadas y la puerta
export const PUNTOS_PUERTA = [[192, 52], [18, 132], [366, 132], [192, 210]];
// medida, suelo y puertas de una pieza: sin w/h es la sala de siempre (384×224); las piezas largas de la Guarida
// traen su propia medida y pueden correr la puerta de arriba o la de abajo (pn, ps)
export function geoSala(s) {
  const W = s.w ?? 384, H = s.h ?? 224, X0 = 26, X1 = W - 26, Y0 = 60, Y1 = H - 20, CX = W / 2, CY = (Y0 + Y1) / 2;
  return {W, H, X0, X1, Y0, Y1, CX, CY, pu: {
    n: {x: s.pn ?? CX, y: 52, dx: 0, dy: 1}, o: {x: 18, y: CY, dx: 1, dy: 0},
    e: {x: W - 18, y: CY, dx: -1, dy: 0}, s: {x: s.ps ?? CX, y: H - 14, dx: 0, dy: -1}}};
}
const lejosPuerta = (x, y, d) => PUNTOS_PUERTA.every(([px, py]) => Math.hypot(px - x, py - y) > d);
export const enRect = ([x, y], [rx, ry, rw, rh], m = 0) => x > rx - m && x < rx + rw + m && y > ry - m && y < ry + rh + m;
function formaYTrampas(seed, s) {
  const r = azar(((seed >>> 0) * 31 + s.id * 977 + 13) >>> 0), libre = (x, y, m = 10) => ![...(s.hoyos || []), ...(s.muros || [])].some((q) => enRect([x + 8, y + 8], q, m));
  const f = r();
  if (f < 0.3) s.hoyos = uno(r, FORMAS.hoyos).map((q) => [...q]); else if (f < 0.6) s.muros = uno(r, FORMAS.muros).map((q) => [...q]);
  const lejos = (q) => (p) => !q.some((h) => enRect(p, h, 20));
  if (s.hoyos) { s.pilares = s.pilares.filter(lejos(s.hoyos)); s.jarrones = s.jarrones.filter(lejos(s.hoyos)); }
  if (s.muros) { s.pilares = s.pilares.filter(lejos(s.muros)); s.jarrones = s.jarrones.filter(lejos(s.muros)); }
  const ocupado = (x, y) => !libre(x, y) || !lejosPuerta(x + 8, y + 8, 44) || [...s.pilares, ...s.jarrones].some(([px, py]) => Math.hypot(px - x - 8, py - y - 8) < 22);
  const tira = (n, vertical) => { // una fila de baldosas libres en la grilla
    for (let i = 0; i < 30; i++) {
      const x = 32 + 16 * entre(r, 1, 19), y = 64 + 16 * entre(r, 0, 7), out = [];
      for (let k = 0; k < n; k++) { const tx = vertical ? x : x + 16 * k, ty = vertical ? y + 16 * k : y; if (tx > 336 || ty > 176 || ocupado(tx, ty)) break; out.push([tx, ty]); }
      if (out.length === n) return out;
    }
    return [];
  };
  if (r() < 0.4) { s.pinchos = []; for (let g = 0; g < entre(r, 1, 2); g++) s.pinchos.push(...tira(entre(r, 2, 4), r() < 0.5).map(([x, y]) => [x, y, g])); if (!s.pinchos.length) delete s.pinchos; }
  if (r() < 0.35) s.troneras = barajar(r, [...TRONERAS]).slice(0, entre(r, 1, 2)).sort((a, b) => a - b); // flechas que salen del muro de arriba
  if (r() < 0.3) { const g = tira(entre(r, 2, 3), r() < 0.5).filter(([x, y]) => !(s.pinchos || []).some(([a, b]) => a === x && b === y)); if (g.length) s.grietas = g; }
}
// Con su propio azar, para no mover nada de lo que ya sale con la semilla. Al menos una fractura por piso.
function fracturas(seed, m, n) {
  const r = azar(((seed >>> 0) * 53 + n * 7919 + 5) >>> 0), nuevo = FRACTURAS[Math.max(0, Math.min(3, n - 1))];
  const cand = m.salas.filter((s) => s.tipo === 'pelea' || s.tipo === 'elite');
  let rotas = cand.filter(() => r() < 0.4); if (!rotas.length && cand.length) rotas = [uno(r, cand)];
  for (const s of rotas) {
    s.mundo = r() < 0.7 ? nuevo : uno(r, MUNDOS.filter((w) => w !== m.mundo));
    if (s.mundo === 'templo') {
      s.telas = [];
      for (let i = 0, k = entre(r, 3, 5); i < 40 && s.telas.length < k; i++) {
        const p = [56 + Math.floor(r() * 272), 84 + Math.floor(r() * 104)];
        if (lejosPuerta(p[0], p[1], 46) && Math.hypot(p[0] - 192, p[1] - 132) > 40 && [...s.pilares, ...s.telas].every(([x, y]) => Math.hypot(x - p[0], y - p[1]) > 40)) s.telas.push(p);
      }
    }
    if (s.mundo === 'paramo') { s.lluvia = true; s.monstruos = [...s.monstruos, ...Array(entre(r, 2, 3)).fill('k')]; }
  }
}
function temas(r, m) {
  const especial = ESPECIAL[m.maz] || ESPECIAL.otra, lista = TEMAS[m.maz] || TEMAS.cripta;
  let bolsa = [];
  for (const s of m.salas) {
    if (especial[s.tipo]) { s.tema = especial[s.tipo]; continue; }
    const vale = (t) => t !== 'abismo' || s.tipo === 'pelea' || s.tipo === 'elite';
    const usados = new Set(vecinos(m, s).map((v) => v.tema));
    if (!bolsa.length) bolsa = barajar(r, [...lista]);
    let i = bolsa.findIndex((t) => vale(t) && !usados.has(t));
    if (i < 0) i = bolsa.findIndex(vale);
    if (i < 0) { s.tema = lista.find((t) => vale(t) && !usados.has(t)) || 'piedra'; continue; }
    s.tema = bolsa.splice(i, 1)[0];
  }
}
function monstruosDe(r, maz, tipo, dist, piso) {
  // hordas: muchos monstruos por sala; el cliente los suelta de a poco con un tope de vivos a la vez
  // en el descenso (piso = 1..4 dentro de la etapa) la cantidad sube con el piso y vuelve a bajar al empezar la etapa
  const tope = maz === 'catedral' ? 10 : maz === 'cripta' || maz === 'grieta' || maz === 'guarida' ? 14 : maz === 'infierno' && piso ? 14 : 18, b = (maz === 'grieta' && GRIETA[(piso || 1) - 1]) || (maz === 'guarida' && GUARIDA[(piso || 1) - 1]) || bandoDe(maz, piso), extra = tipo === 'elite' ? 2 : 0;
  const n = Math.min(tope, piso ? (maz === 'cripta' && piso === 1 ? 4 : 5) + 2 * (piso - 1) + dist + extra : 7 + Math.floor(dist * 1.4) + extra), out = [];
  if (tipo === 'elite') { out.push(uno(r, b.elite)); if (dist >= 4) out.push(uno(r, b.elite)); }
  while (out.length < n) out.push(uno(r, b.pelea));
  return sumar([], out, b.pelea[0]);
}

// opts (descenso): salas = cuántas salas sin contar la secreta; final = 'jefe' | 'portal' (la sala del fondo);
// tesoro = false para no poner tesoro; altares = cuántos altares; n = piso dentro de la etapa (1..4).
// Sin opciones el mapa sale idéntico al de siempre.
export function generarMazmorra(seed, maz = 'cripta', opts = {}) {
  const N = opts.salas || SALAS_POR[maz] || SALAS_POR.cripta, desc = !!opts.salas;
  for (let intento = 0; ; intento++) {
    const r = azar((seed >>> 0) + intento * 7919), celdas = new Map(), orden = [];
    const poner = (gx, gy) => { const s = {gx, gy}; celdas.set(gx + ',' + gy, s); orden.push(s); };
    const vecCount = (gx, gy) => DIRS.filter(([dx, dy]) => celdas.has((gx + dx) + ',' + (gy + dy))).length;
    poner(entre(r, 2, 3), entre(r, 2, 3));
    for (let i = 0; i < 400 && orden.length < N; i++) {
      const base = uno(r, orden), [dx, dy] = uno(r, DIRS), gx = base.gx + dx, gy = base.gy + dy;
      if (gx < 0 || gy < 0 || gx >= GRILLA || gy >= GRILLA || celdas.has(gx + ',' + gy) || vecCount(gx, gy) !== 1) continue;
      poner(gx, gy);
    }
    if (orden.length < N) continue;
    const salas = orden.map((s, id) => ({id, gx: s.gx, gy: s.gy, tipo: 'pelea', dist: 0}));
    const m = {seed, maz, salas, inicio: 0, jefe: 0};
    if (maz === 'grieta') m.mundo = MUNDOS[Math.max(0, Math.min(3, (opts.n || 1) - 1))];
    if (maz === 'guarida') m.mundo = 'guarida';
    // distancia desde la entrada
    const dist = new Map([[0, 0]]), cola = [salas[0]];
    while (cola.length) { const s = cola.shift(); for (const v of vecinos(m, s)) if (!dist.has(v.id)) { dist.set(v.id, dist.get(s.id) + 1); cola.push(v); } }
    for (const s of salas) s.dist = dist.get(s.id);
    const hojas = salas.filter((s) => s.id && vecinos(m, s).length === 1).sort((a, b) => b.dist - a.dist);
    if (hojas.length < 2) continue;
    salas[0].tipo = 'entrada';
    const jefe = hojas[0]; jefe.tipo = opts.final || 'jefe'; m.jefe = jefe.id;
    const libres = (prefHoja) => barajar(r, salas.filter((s) => s.tipo === 'pelea' && (!prefHoja || vecinos(m, s).length === 1)));
    const lista = desc ? [...(opts.tesoro === false ? [] : ['tesoro']), ...Array(opts.altares ?? 2).fill('altar')] : ['tesoro', 'altar', 'altar'];
    for (const t of lista) { const s = libres(true)[0] || libres(false)[0]; if (!s) break; s.tipo = t; }
    const nElite = desc ? (r() < 0.5 ? 0 : 1) : r() < 0.5 ? 1 : 2, cand = salas.filter((s) => s.tipo === 'pelea').sort((a, b) => b.dist - a.dist);
    if (cand.length < nElite + 1) continue; // siempre queda al menos una sala de pelea
    for (let i = 0; i < nElite; i++) cand[i].tipo = 'elite';
    // sala secreta: una celda vacía pegada a dos o más salas (que no sean el jefe)
    if (r() < 0.6) {
      const huecos = [];
      for (let gx = 0; gx < GRILLA; gx++) for (let gy = 0; gy < GRILLA; gy++) {
        if (celdas.has(gx + ',' + gy)) continue;
        const v = DIRS.map(([dx, dy]) => salas.find((s) => s.gx === gx + dx && s.gy === gy + dy)).filter(Boolean);
        if (v.length >= 2 && v.every((s) => s.tipo !== 'jefe')) huecos.push({gx, gy, dist: Math.min(...v.map((s) => s.dist)) + 1});
      }
      if (huecos.length) { const h = uno(r, huecos); salas.push({id: salas.length, gx: h.gx, gy: h.gy, tipo: 'secreta', dist: h.dist}); }
    }
    temas(r, m);
    for (const s of salas) {
      s.pilares = s.tipo === 'jefe' ? (maz === 'fortaleza' ? [] : DIBUJOS[maz === 'infierno' ? 5 : 1]) : s.tipo === 'entrada' ? [] : pilaresAzar(r);
      if (s.tema === 'abismo') { s.hoyo = true; s.pilares = s.pilares.filter((p) => fueraHoyo(p, 16)); }
      s.jarrones = s.tipo === 'jefe' ? [] : jarronesAzar(r, s.pilares).filter((p) => !s.hoyo || fueraHoyo(p, 16));
      if (maz === 'catedral' || maz === 'grieta' || maz === 'guarida') s.jarrones = []; // los jarrones son de la hoja de las mazmorras de siempre
      if (s.tema === 'campanario') { if (!s.pilares.length) s.pilares = [[124, 118], [260, 176]]; s.campanas = Math.min(2, s.pilares.length); }
      s.monstruos = s.tipo === 'pelea' || s.tipo === 'elite' || s.tipo === 'portal' ? monstruosDe(r, maz, s.tipo === 'portal' ? 'pelea' : s.tipo, s.dist, opts.n) : [];
    }
    if (maz === 'cripta' || maz === 'fortaleza') for (const s of salas) if (s.tipo === 'pelea' || s.tipo === 'elite' || s.tipo === 'portal') formaYTrampas(seed, s);
    if (maz === 'grieta') fracturas(seed, m, opts.n || 1);
    return m;
  }
}
