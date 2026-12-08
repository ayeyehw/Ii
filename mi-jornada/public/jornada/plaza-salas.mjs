// Mazmorra de salas: el servidor da una semilla y el teléfono arma el mismo mapa con ella.
// Mapa en una grilla de 6×6. Cada sala nueva se pega a UNA sola sala existente, así el mapa es un árbol:
// sin vueltas, con callejones donde van el jefe, el tesoro y los altares. Cada sala es una arena como la de siempre.

export const GRILLA = 6;
export const SALAS_POR = {cripta: 8, fortaleza: 10, infierno: 12};
// Monstruos de cada mazmorra: los de pelea normal y los que solo salen en las élites.
const BANDO = {
  cripta: {pelea: 'zzzzrr', elite: 'G'},
  fortaleza: {pelea: 'zzoabbgg', elite: 'dG'},
  infierno: {pelea: 'iiibbgd', elite: 'dd'},
};
// Temas de sala: cambian el piso, los muros y lo que hay adentro (hoyo, bombas, campanas, hielo).
export const TEMAS = {
  cripta: ['piedra', 'capilla', 'biblioteca', 'abismo', 'escarlata'],
  fortaleza: ['piedra', 'biblioteca', 'campanario', 'helada', 'bombas', 'capilla'],
  infierno: ['piedra', 'abismo', 'bombas', 'escarlata', 'campanario'],
};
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
function temas(r, m) {
  const especial = {entrada: 'piedra', jefe: 'jefe', secreta: 'fuente'}, lista = TEMAS[m.maz] || TEMAS.cripta;
  let bolsa = [];
  for (const s of m.salas) {
    if (especial[s.tipo]) { s.tema = especial[s.tipo]; continue; }
    const vale = (t) => (t !== 'abismo' && t !== 'bombas') || s.tipo === 'pelea' || s.tipo === 'elite';
    const usados = new Set(vecinos(m, s).map((v) => v.tema));
    if (!bolsa.length) bolsa = barajar(r, [...lista]);
    let i = bolsa.findIndex((t) => vale(t) && !usados.has(t));
    if (i < 0) i = bolsa.findIndex(vale);
    if (i < 0) { s.tema = lista.find((t) => vale(t) && !usados.has(t)) || 'piedra'; continue; }
    s.tema = bolsa.splice(i, 1)[0];
  }
}
function monstruosDe(r, maz, tipo, dist) {
  const b = BANDO[maz], n = Math.min(maz === 'cripta' ? 6 : 8, 3 + Math.floor(dist * 0.6) + (tipo === 'elite' ? 1 : 0)), out = [];
  if (tipo === 'elite') { out.push(uno(r, b.elite)); if (dist >= 4) out.push(uno(r, b.elite)); }
  while (out.length < n) out.push(uno(r, b.pelea));
  return out;
}

export function generarMazmorra(seed, maz = 'cripta') {
  const N = SALAS_POR[maz] || SALAS_POR.cripta;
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
    // distancia desde la entrada
    const dist = new Map([[0, 0]]), cola = [salas[0]];
    while (cola.length) { const s = cola.shift(); for (const v of vecinos(m, s)) if (!dist.has(v.id)) { dist.set(v.id, dist.get(s.id) + 1); cola.push(v); } }
    for (const s of salas) s.dist = dist.get(s.id);
    const hojas = salas.filter((s) => s.id && vecinos(m, s).length === 1).sort((a, b) => b.dist - a.dist);
    if (hojas.length < 2) continue;
    salas[0].tipo = 'entrada';
    const jefe = hojas[0]; jefe.tipo = 'jefe'; m.jefe = jefe.id;
    const libres = (prefHoja) => barajar(r, salas.filter((s) => s.tipo === 'pelea' && (!prefHoja || vecinos(m, s).length === 1)));
    for (const t of ['tesoro', 'altar', 'altar']) { const s = libres(true)[0] || libres(false)[0]; if (!s) break; s.tipo = t; }
    const nElite = r() < 0.5 ? 1 : 2, cand = salas.filter((s) => s.tipo === 'pelea').sort((a, b) => b.dist - a.dist);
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
      s.pilares = s.tipo === 'jefe' ? DIBUJOS[maz === 'infierno' ? 5 : 1] : s.tipo === 'entrada' ? [] : pilaresAzar(r);
      if (s.tema === 'abismo') { s.hoyo = true; s.pilares = s.pilares.filter((p) => fueraHoyo(p, 16)); }
      s.jarrones = s.tipo === 'jefe' ? [] : jarronesAzar(r, s.pilares).filter((p) => !s.hoyo || fueraHoyo(p, 16));
      if (s.tema === 'bombas') { s.bombas = jarronesAzar(r, s.pilares).slice(0, 4); while (s.bombas.length < 2) s.bombas.push([[84, 96], [300, 180], [84, 180], [300, 96]].find((p) => !s.bombas.some((b) => b[0] === p[0] && b[1] === p[1]))); s.jarrones = s.jarrones.filter((j) => s.bombas.every((b) => Math.hypot(b[0] - j[0], b[1] - j[1]) > 26)).slice(0, 2); }
      if (s.tema === 'campanario') { if (!s.pilares.length) s.pilares = [[124, 118], [260, 176]]; s.campanas = Math.min(2, s.pilares.length); }
      s.monstruos = s.tipo === 'pelea' || s.tipo === 'elite' ? monstruosDe(r, maz, s.tipo, s.dist) : [];
    }
    return m;
  }
}
