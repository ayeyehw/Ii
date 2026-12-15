// Las Tierras Calladas: el mundo abierto alrededor de La Plaza. La Plaza es la ciudad segura del centro
// (se entra por el portón de las Afueras) y alrededor hay zonas que suben de peligro hacia los bordes.
// Datos y reglas puras: el servidor las usa para poner monstruos, recursos y viajes; el navegador, para dibujar.
// Todo sale de una semilla fija: el mismo mapa en el servidor y en el teléfono.
export const TW = 2400, TH = 1600, CX = 1200, CY = 820;

// ---------- zonas ----------
// tier 0 no muerde; 1 pica; 2 duele; 3 es para ir con ganas (o con amigos).
export const ZONAS = {
  afueras: {nombre: 'Las Afueras', sub: 'Aquí no muerde nada. Casi nada.', tier: 0, pasto: 'claro', color: '#9fc46a'},
  pradera: {nombre: 'Pradera de los Susurros', sub: 'El pasto habla bajito. No le contestes.', tier: 1, pasto: 'prado', color: '#c4d36a'},
  bruma: {nombre: 'Bosque de Bruma', sub: 'Los árboles recuerdan a quien pasa.', tier: 2, pasto: 'bruma', color: '#6f7fc4', maz: 'catedral'},
  quemada: {nombre: 'Tierra Quemada', sub: 'Algo sigue ardiendo bajo la ceniza.', tier: 2, pasto: 'ceniza', color: '#c46a4f', maz: 'infierno'},
  ruinas: {nombre: 'Ruinas Hundidas', sub: 'Un reino entero, tragado de un bostezo.', tier: 2, pasto: 'ruinas', color: '#a8a48a', maz: 'fortaleza'},
  cementerio: {nombre: 'Cementerio de los Faroles', sub: 'Cada farol es alguien que no volvió.', tier: 2, pasto: 'tumba', color: '#6fa89a', maz: 'cripta'},
};
const LADO = [['bruma', -Math.PI, -Math.PI / 2], ['quemada', -Math.PI / 2, 0], ['ruinas', 0, Math.PI / 2], ['cementerio', Math.PI / 2, Math.PI]];
// distancia "de mapa": el mundo es más ancho que alto, así que los anillos son elipses
export const lejania = (x, y) => Math.hypot(x - CX, (y - CY) / 0.72);
export const R_AFUERAS = 220, R_PRADERA = 520, R_HONDO = 860;
// Zona de un punto y su peligro real (las zonas de los bordes suben a 3 lejos del centro).
// Los bordes entre zonas ondulan (con senos fijos), para que no se vean reglas.
const onda = (a, d) => 1 + 0.13 * Math.sin(a * 3 + 0.7) + 0.07 * Math.sin(a * 7 + 2.1) + 0.04 * Math.sin(d / 60);
export function zonaDe(x, y) {
  const d = lejania(x, y), a0 = Math.atan2(y - CY, x - CX), w = onda(a0, d);
  if (d < R_AFUERAS) return {k: 'afueras', tier: 0, d};
  if (d < R_PRADERA * w) return {k: 'pradera', tier: 1, d};
  let a = a0 + 0.32 * Math.sin(d / 110 + 0.5) + 0.16 * Math.sin(d / 47 + 1.9);
  if (a < -Math.PI) a += Math.PI * 2; if (a >= Math.PI) a -= Math.PI * 2;
  const k = (LADO.find(([, b0, b1]) => a >= b0 && a < b1) || LADO[0])[0];
  return {k, tier: d < R_HONDO * w ? 2 : 3, d};
}
export const zonaSegura = (x, y) => lejania(x, y) < R_AFUERAS - 20;

// ---------- azar con semilla ----------
function azar(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const enAnillo = (ang, d) => [Math.round(CX + Math.cos(ang) * d), Math.round(CY + Math.sin(ang) * d * 0.72)];

// ---------- lugares ----------
// Entradas a las mazmorras: una en el fondo de cada zona del borde.
export const DUNGEONS = LADO.map(([k, a0, a1]) => { const [x, y] = enAnillo((a0 + a1) / 2, 1000); return {zona: k, maz: ZONAS[k].maz, x, y}; });
// Obeliscos de viaje: el de las Afueras y uno por zona del borde.
export const OBELISCOS = [{id: 0, zona: 'afueras', nombre: 'Obelisco de las Afueras', x: CX + 120, y: CY + 40},
  ...LADO.map(([k, a0, a1], i) => { const [x, y] = enAnillo((a0 + a1) / 2 + 0.28, 700); return {id: i + 1, zona: k, nombre: 'Obelisco ' + ['de la Bruma', 'de la Ceniza', 'de las Ruinas', 'de los Faroles'][i], x, y}; })];
// Santuarios: piedras viejas que todavía escuchan. Dan una bendición por un rato.
export const SANTUARIOS = [
  {id: 0, x: CX, y: CY - 300, bend: 'filo'},
  {id: 1, x: CX - 410, y: CY + 150, bend: 'piel'},
  {id: 2, x: CX + 410, y: CY + 150, bend: 'prisa'},
];
export const BENDICIONES_MUNDO = {
  filo: {nombre: 'Filo de la Piedra', txt: 'Tus golpes pesan más.', dano: 1.3, ms: 180000, color: '#ff9b6b'},
  piel: {nombre: 'Piel de Musgo', txt: 'Lo que te pega, pega menos.', defensa: 0.7, ms: 180000, color: '#9be7a0'},
  prisa: {nombre: 'Prisa del Viento', txt: 'Ruedas antes y caminas ligero.', vel: 1.15, ms: 180000, color: '#8fd3ff'},
};
export const SANTUARIO_ESPERA = 300000; // una vez cada cinco minutos por persona

// Fragmentos de historia: piedras con letras que alguien dejó. Ocho en todo el mundo.
export const FRAGMENTOS = [
  {zona: 'pradera', txt: 'Día 1. La Plaza tiene fuente, bancas y gente amable. Afuera, el pasto me dijo mi nombre. Yo no se lo había dicho.'},
  {zona: 'pradera', txt: 'Si escuchas risas en la pradera, no te des vuelta. Las risas son de los que se dieron vuelta.'},
  {zona: 'bruma', txt: 'Los árboles se mueven cuando no los miras. Yo los miré toda la noche. Ahora me toca dormir.'},
  {zona: 'bruma', txt: 'La catedral no estaba aquí ayer. O yo no estaba aquí ayer. Ya no sé cuál de los dos llegó tarde.'},
  {zona: 'quemada', txt: 'Encontré brasas que no queman y cenizas que sí. Me guardé una. Me está mirando desde el bolsillo.'},
  {zona: 'ruinas', txt: 'Este reino tenía un rey que nunca dormía. Un día bostezó. Fin del reino.'},
  {zona: 'cementerio', txt: 'Prendí un farol por cada amigo que perdí. Me quedan dos fósforos y un farol que se prende solo.'},
  {zona: 'cementerio', txt: 'Bajo la cripta hay un rey de huesos que todavía cobra impuestos. Págale en monedas, no en dedos.'},
].map((f, i) => ({...f, id: i}));

// Recursos: árboles (madera), rocas (mineral), hierbas y cristales. Vuelven a crecer con el tiempo.
export const RECURSOS = {
  recArbol: {nombre: 'Árbol viejo', hp: 4, suelta: 'madera', n: [1, 2], vuelve: 60000, golpe: 'madera'},
  recRoca: {nombre: 'Veta de hierro', hp: 5, suelta: 'mineral', n: [1, 2], vuelve: 75000, golpe: 'piedra'},
  recHierba: {nombre: 'Hierba de bruma', hp: 1, suelta: 'hierba_bruma', n: [1, 2], vuelve: 45000, golpe: 'hierba'},
  recCristal: {nombre: 'Cristal callado', hp: 6, suelta: 'cristal', n: [1, 1], vuelve: 120000, golpe: 'cristal'},
};
const REC_ZONA = {afueras: [], pradera: ['recHierba', 'recArbol', 'recHierba'], bruma: ['recArbol', 'recHierba', 'recArbol', 'recCristal'], quemada: ['recRoca', 'recRoca', 'recCristal'], ruinas: ['recRoca', 'recArbol', 'recRoca'], cementerio: ['recHierba', 'recCristal', 'recRoca']};

// Monstruos de cada zona (claves de SOMBRAS en plaza-mundo.mjs).
export const BESTIAS_ZONA = {
  pradera: ['sombrita', 'zombi', 'zombi'],
  bruma: ['zombiRojo', 'sangre', 'sombra', 'zombiRojo'],
  quemada: ['demonio', 'orco', 'sangre', 'brasa'],
  ruinas: ['orco', 'zombiPiedra', 'arquero', 'orco', 'arquero'],
  cementerio: ['zombi', 'zombiPiedra', 'calavera', 'zombi'],
};
export const BESTIAS_TIERRAS = 34; // cuántos monstruos hay a la vez en todo el mapa
export const ESCALA_TIER = (t) => ({hp: 1 + 0.5 * Math.max(0, t - 1), dano: 1 + 0.5 * Math.max(0, t - 1), premio: 1 + 0.8 * Math.max(0, t - 1)});

// ---------- tiempo del mundo (igual en el servidor y en el teléfono) ----------
// Niebla corrupta: una zona del borde se pudre cada diez minutos, por turno.
export const NIEBLA_MS = 600000;
export const nieblaEn = (now) => LADO[Math.floor(now / NIEBLA_MS) % LADO.length][0];
// Luna roja: tres minutos cada cuarenta. Los monstruos vuelven todos y más enojados.
export const LUNA_CADA = 2400000, LUNA_DURA = 180000;
export const lunaRoja = (now) => (now % LUNA_CADA) >= LUNA_CADA - LUNA_DURA;
export const lunaFalta = (now) => (lunaRoja(now) ? 0 : LUNA_CADA - LUNA_DURA - (now % LUNA_CADA));
// Noche en Chile (UTC−3): de 20:00 a 6:00 salen almas en pena.
export const esNoche = (now) => { const h = ((now / 3600000) - 3 + 240) % 24; return h >= 20 || h < 6; };

// ---------- armar el mapa ----------
// Caminos: del portón a cada mazmorra, pasando cerca de su obelisco.
function caminos() {
  const out = [];
  for (const [i, d] of DUNGEONS.entries()) { const o = OBELISCOS[i + 1]; out.push([[CX, CY - 40], [o.x, o.y + 20], [d.x, d.y + 30]]); }
  for (const s of SANTUARIOS) out.push([[CX, CY], [s.x, s.y + 16]]);
  return out;
}
function distSeg(px, py, [ax, ay], [bx, by]) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
export const CAMINOS = caminos();
export function enCamino(x, y, m = 0) { for (const c of CAMINOS) for (let i = 1; i < c.length; i++) if (distSeg(x, y, c[i - 1], c[i]) < 16 + m) return true; return false; }

// Rectángulos de arena de los caminos (el suelo los pinta) y de las Afueras.
function arena() {
  const out = [[CX - 120, CY - 70, 240, 150], [CX - 18, CY - 120, 36, 60]];
  for (const c of CAMINOS) for (let i = 1; i < c.length; i++) {
    const [ax, ay] = c[i - 1], [bx, by] = c[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 12);
    for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; out.push([Math.round(x - 14), Math.round(y - 14), 28, 28]); }
  }
  return out;
}
const PORTON = {x: CX - 18, y: CY - 112, w: 36, h: 16};
const LUGARES = () => [...DUNGEONS.map((d) => [d.x, d.y, 56]), ...OBELISCOS.map((o) => [o.x, o.y, 34]), ...SANTUARIOS.map((s) => [s.x, s.y, 34])];

function armar() {
  const r = azar(20261215), objects = [], recursos = [], fragmentos = [];
  const lug = LUGARES();
  const libre = (x, y, m = 0) => !enCamino(x, y, 6 + m) && lug.every(([lx, ly, lr]) => Math.hypot(lx - x, ly - y) > lr + m) && lejania(x, y) > R_AFUERAS + 10 + m;
  // borde: árboles grandes arriba y abajo, altos a los costados
  for (let x = 24; x < TW; x += 48) { objects.push([['arbolGrande', 'arbolGrande2'][(x / 48) % 2 | 0], x, 76]); objects.push([['arbolGrande2', 'arbolGrande'][(x / 48) % 2 | 0], x, TH - 2]); }
  for (let y = 100; y < TH - 20; y += 30) { objects.push(['arbolAlto', 12, y]); objects.push(['arbolAlto', TW - 12, y]); }
  // las Afueras: cerca alrededor, con aberturas donde salen los caminos, y faroles
  for (let a = 0; a < Math.PI * 2; a += 0.11) {
    const [x, y] = enAnillo(a, R_AFUERAS - 6);
    if (enCamino(x, y, 10) || Math.hypot(x - CX, y - (CY - 110)) < 40) continue;
    objects.push(['cerca', x, y]);
  }
  for (const a of [0.4, 1.3, 2.2, 3.1, 4.0, 4.9, 5.8]) { const [x, y] = enAnillo(a, R_AFUERAS - 30); if (!enCamino(x, y, 6)) objects.push(['farol', x, y]); }
  objects.push(['letrero', CX + 40, CY - 96], ['banca', CX - 70, CY + 40], ['banca', CX + 60, CY + 60], ['macetaRosa', CX - 40, CY - 90], ['maceta', CX + 70, CY - 92]);
  // cada zona con su vegetación (los adornos sin choque los pinta el suelo)
  const PLANTAS = {
    pradera: [[0.10, ['arbol', 'arbolClaro', 'rosa', 'arbolAncho', 'rosaAncho']], [0.05, ['rocaChica']], [0.35, ['pasto', 'flores', 'floresRosa']]],
    bruma: [[0.42, ['arbolGrande', 'arbolGrande2', 'arbolAlto', 'arbol', 'arbolAncho']], [0.3, ['hongo', 'hongoRojo', 'pasto']]],
    quemada: [[0.13, ['roca', 'rocaChica', 'rocaChica']], [0.05, ['arbolAlto']], [0.25, ['hongoRojo']]],
    ruinas: [[0.12, ['roca', 'cerca', 'poste', 'rocaChica']], [0.06, ['arbolClaro', 'arbol']], [0.25, ['pasto']]],
    cementerio: [[0.1, ['rocaChica', 'rocaChica', 'farol']], [0.12, ['arbolAlto', 'rosaAlto']], [0.3, ['hongo', 'pasto']]],
  };
  for (let gy = 110; gy < TH - 30; gy += 36) for (let gx = 40; gx < TW - 40; gx += 36) {
    const x = Math.round(gx + (r() - 0.5) * 26), y = Math.round(gy + (r() - 0.5) * 26), z = zonaDe(x, y), tabla = PLANTAS[z.k];
    if (!tabla || !libre(x, y)) { r(); continue; }
    let u = r();
    for (const [p, keys] of tabla) { const pp = p * (z.tier >= 3 ? 1.25 : 1); if (u < pp) { objects.push([keys[Math.floor(r() * keys.length)], x, y]); break; } u -= pp; }
  }
  // recursos: puntos fijos en cada zona
  for (let i = 0; i < 4000 && recursos.length < 90; i++) {
    const x = 60 + Math.round(r() * (TW - 120)), y = 130 + Math.round(r() * (TH - 200)), z = zonaDe(x, y), lista = REC_ZONA[z.k];
    if (!lista?.length || !libre(x, y, 8)) continue;
    if (recursos.some((o) => Math.hypot(o.x - x, o.y - y) < 70) || objects.some(([k, ox, oy]) => Math.hypot(ox - x, oy - y) < 22 && !['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k))) continue;
    recursos.push({id: 'n' + recursos.length, k: lista[Math.floor(r() * lista.length)], x, y, tier: z.tier});
  }
  // fragmentos: cada uno en su zona, lejos de todo
  for (const f of FRAGMENTOS) for (let i = 0; i < 400; i++) {
    const x = 60 + Math.round(r() * (TW - 120)), y = 130 + Math.round(r() * (TH - 200));
    if (zonaDe(x, y).k !== f.zona || !libre(x, y, 10) || recursos.some((o) => Math.hypot(o.x - x, o.y - y) < 40) || fragmentos.some((o) => Math.hypot(o.x - x, o.y - y) < 200)) continue;
    fragmentos.push({...f, x, y}); break;
  }
  // nada que choque encima de un fragmento o un recurso
  const lejos = (k, x, y) => ['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k) || (recursos.every((o) => Math.hypot(o.x - x, o.y - y) > 20) && fragmentos.every((o) => Math.hypot(o.x - x, o.y - y) > 20));
  return {objects: objects.filter(([k, x, y]) => lejos(k, x, y)), recursos, fragmentos};
}
const ARMADO = armar();
export const RECURSOS_TIERRAS = ARMADO.recursos;
export const FRAGMENTOS_TIERRAS = ARMADO.fragmentos;
// El mapa en el formato de plaza-maps.mjs.
export const MAPA_TIERRAS = {
  name: 'Tierras Calladas', grass: 'claro', w: TW, h: TH, mundo: true,
  sand: arena(),
  spawn: [CX, CY - 60],
  exits: [{...PORTON, to: 'plaza', tx: 150, ty: 36, label: 'La Plaza'}],
  objects: ARMADO.objects,
  itemSpots: [[CX - 60, CY - 20], [CX + 60, CY], [CX, CY + 40]],
};
export {PORTON};
