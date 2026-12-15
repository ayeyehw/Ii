// Las Tierras Calladas: el mundo abierto alrededor de La Plaza. Se entra desde La Plaza por el portón de la muralla del
// sur y se llega a las Afueras, donde no muerde nada; de ahí salen los caminos hacia las zonas, que suben de peligro.
// La geografía (agua, roca, lava, caminos, puentes y zonas) está en tierras-geo.mjs; aquí van encima los lugares, los
// objetos y las reglas del mundo. El servidor las usa para poner monstruos, recursos y viajes; el navegador, para dibujar.
// Todo sale de semillas fijas y de matemática exacta (sumas, restas, multiplicaciones, divisiones y raíces): el mismo
// mapa en el servidor y en el teléfono.
import {TW, TH, PORTON, SPAWN, AFUERAS, MURALLA_Y, enElipse, PUNTOS, SENDAS, CURVAS, LUGARES, SITIOS, pisable, distCamino, biomaEn, PUENTES} from './tierras-geo.mjs';
export {TW, TH, PORTON, LUGARES, SITIOS};

// ---------- zonas ----------
// tier 0 no muerde; 1 pica; 2 duele; 3 es para ir con ganas (o con amigos).
export const ZONAS = {
  afueras: {nombre: 'Las Afueras', sub: 'Aquí no muerde nada. Casi nada.', tier: 0, pasto: 'claro', color: '#9fc46a'},
  pradera: {nombre: 'Pradera de los Susurros', sub: 'El pasto habla bajito. No le contestes.', tier: 1, pasto: 'prado', color: '#c4d36a'},
  bruma: {nombre: 'Bosque de Bruma', sub: 'Los árboles recuerdan a quien pasa.', tier: 2, pasto: 'bruma', color: '#6f7fc4', maz: 'catedral'},
  quemada: {nombre: 'Tierra Quemada', sub: 'Algo sigue ardiendo bajo la ceniza.', tier: 3, pasto: 'ceniza', color: '#c46a4f', maz: 'infierno'},
  ruinas: {nombre: 'Ruinas Hundidas', sub: 'Un reino entero, tragado de un bostezo.', tier: 2, pasto: 'ruinas', color: '#a8a48a', maz: 'fortaleza'},
  cementerio: {nombre: 'Cementerio de los Faroles', sub: 'Cada farol es alguien que no volvió.', tier: 2, pasto: 'tumba', color: '#6fa89a', maz: 'cripta'},
};
// Zona de un punto, su peligro (tier) y qué tan lejos queda de la entrada.
export function zonaDe(x, y) {
  const b = biomaEn(x, y), dx = x - SPAWN[0], dy = y - SPAWN[1];
  return {k: b.k, tier: b.tier, d: Math.sqrt(dx * dx + dy * dy)};
}
// Pozas de las Ruinas: elipses con la orilla ondulada. enc > 0 achica la poza (para dejar la orilla caminable).
export function enPoza(P, x, y, enc = 0) {
  const dx = (x - P.x) / Math.max(1, P.rx - enc), dy = (y - P.y) / Math.max(1, P.ry - enc * 0.7), a = Math.atan2(dy, dx);
  return dx * dx + dy * dy < 1 + 0.1 * Math.sin(a * 3 + P.s) + 0.06 * Math.sin(a * 5 + P.s * 2);
}
export const zonaSegura = (x, y) => enElipse(AFUERAS, x, y, 0.9);

// ---------- azar con semilla ----------
function azar(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const dist = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); };
// tierra firme alrededor de un punto: no queda en la orilla misma del agua, la roca o la lava
const firme = (x, y) => pisable(x, y) && pisable(x - 8, y) && pisable(x + 8, y) && pisable(x, y - 6) && pisable(x, y + 6);

// ---------- lugares ----------
// Entradas a las mazmorras: una al fondo de cada zona de peligro, al final de su camino.
export const DUNGEONS = [['bruma', 'catedral'], ['quemada', 'infierno'], ['ruinas', 'fortaleza'], ['cementerio', 'cripta']]
  .map(([zona, maz]) => ({zona, maz, x: PUNTOS[maz][0], y: PUNTOS[maz][1]}));
// Busca, a 40 px o menos del punto pedido, el más cercano que queda al lado de un camino (a 30 px o más de su línea
// central y a 120 o menos), en tierra firme y con tierra firme también donde se para la gente (pie px más abajo).
function alLado(x0, y0, pie) {
  let mejor = [x0, y0], md = Infinity;
  for (let oy = -40; oy <= 40; oy += 2) for (let ox = -40; ox <= 40; ox += 2) {
    const d2 = ox * ox + oy * oy; if (d2 > 1600 || d2 >= md) continue;
    const x = x0 + ox, y = y0 + oy, dc = distCamino(x, y);
    if (dc < 30 || dc > 120 || !firme(x, y) || !firme(x, y + pie)) continue;
    mejor = [x, y]; md = d2;
  }
  return mejor;
}
// Obeliscos de viaje: el de las Afueras, uno por zona y el del Cruce. Al viajar se aparece 26 px más abajo.
export const OBELISCOS = [['afueras', 'de las Afueras', 1720, 2170], ['bruma', 'de la Bruma', 900, 740], ['quemada', 'de la Ceniza', 2210, 650],
  ['ruinas', 'de las Ruinas', 2280, 1520], ['cementerio', 'de los Faroles', 750, 1800], ['pradera', 'del Cruce', 1720, 1330]]
  .map(([zona, nombre, x0, y0], id) => { const [x, y] = alLado(x0, y0, 26); return {id, zona, nombre: 'Obelisco ' + nombre, x, y}; });
// Santuarios: piedras viejas que todavía escuchan. Dan una bendición por un rato.
// En el Altar del lago, junto al Árbol Viejo y en el Claro de luciérnagas, cada uno al lado de su senda.
export const SANTUARIOS = [['filo', 2520, 2050], ['piel', 1400, 1880], ['prisa', 1060, 620]]
  .map(([bend, x0, y0], id) => { const [x, y] = alLado(x0, y0, 16); return {id, x, y, bend}; });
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
const NIEBLA_ORDEN = ['bruma', 'quemada', 'ruinas', 'cementerio'];
export const nieblaEn = (now) => NIEBLA_ORDEN[Math.floor(now / NIEBLA_MS) % NIEBLA_ORDEN.length];
// Luna roja: tres minutos cada cuarenta. Los monstruos vuelven todos y más enojados.
export const LUNA_CADA = 2400000, LUNA_DURA = 180000;
export const lunaRoja = (now) => (now % LUNA_CADA) >= LUNA_CADA - LUNA_DURA;
export const lunaFalta = (now) => (lunaRoja(now) ? 0 : LUNA_CADA - LUNA_DURA - (now % LUNA_CADA));
// Noche en Chile (UTC−3): de 20:00 a 6:00 salen almas en pena.
export const esNoche = (now) => { const h = ((now / 3600000) - 3 + 240) % 24; return h >= 20 || h < 6; };

// ---------- árboles de cada bioma ----------
// Un color de árbol por bioma. Los verdes oscuros, los lima y los rosados vienen del atlas;
// los lima altos y grandes, los de otoño y los secos de la Tierra Quemada los dibuja plaza-tierras.js.
const FORMA = {arbol: 'n', arbolClaro: 'n', rosa: 'n', arbolAncho: 'a', arbolClaroAncho: 'a', rosaAncho: 'a', arbolAlto: 't', rosaAlto: 't', arbolGrande: 'g', arbolGrande2: 'g2', rosaGrande: 'g'};
export const ARBOLES_ZONA = {
  bruma: {n: 'brumaArbol', a: 'brumaAncho', t: 'brumaAlto', g: 'brumaGrande', g2: 'brumaGrande2'},
  pradera: {n: 'arbolClaro', a: 'arbolClaroAncho', t: 'claroAlto', g: 'claroGrande', g2: 'claroGrande'},
  cementerio: {n: 'rosa', a: 'rosaAncho', t: 'rosaAlto', g: 'rosaGrande', g2: 'rosaGrande'},
  ruinas: {n: 'otonoArbol', a: 'otonoAncho', t: 'otonoAlto', g: 'otonoGrande', g2: 'otonoGrande2'},
  quemada: {n: 'secoAlto', a: 'secoAlto', t: 'secoAlto', g: 'seco', g2: 'seco'},
};

// ---------- caminos ----------
// Listas de puntos seguidos. Primero, del portón a cada mazmorra en el orden de DUNGEONS: el Camino Real y su rama
// (el de los Faroles sale del Real antes, a la altura del letrero). Después, las sendas.
const REAL = CURVAS.caminos.real, rama = (k) => [...REAL, ...CURVAS.caminos[k].slice(1)];
const realHasta = (y) => REAL.slice(0, REAL.findIndex((p) => p[1] <= y) + 1);
export const CAMINOS = [rama('bruma'), rama('humo'), rama('lago'), [...realHasta(2150), ...CURVAS.caminos.faroles], ...Object.values(CURVAS.sendas)];
// ¿Cae en un camino? (m agranda el margen)
export const enCamino = (x, y, m = 0) => distCamino(x, y) < 16 + m;

// ---------- armar el mapa ----------
const BLANDO = ['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo']; // adornos que no chocan
function armar() {
  const objects = [], recursos = [], fragmentos = [];
  const duro = (x, y, m) => objects.some(([k, ox, oy]) => !BLANDO.includes(k) && dist(ox, oy, x, y) < m);
  const enSitio = (x, y, m) => SITIOS.some((s) => s.r && dist(s.x, s.y, x, y) < s.r + m);
  // Las Afueras: una cerca sobre la elipse al 97 %, abierta donde salen los caminos y pegada a la muralla.
  // Se recorre la elipse girando de a poco con una rotación exacta (sin senos): un poste cada 22 px de camino, o cada
  // 10 px de alto en los costados, para que la cerca no deje huecos por donde colarse.
  {
    const rx = AFUERAS.rx * 0.97, ry = AFUERAS.ry * 0.97, u = 0.002, C = (1 - u * u) / (1 + u * u), S = 2 * u / (1 + u * u);
    let c = 1, s = 0, lx = Infinity, ly = Infinity;
    for (let k = 0; k < 1571; k++) {
      const nc = c * C - s * S; s = c * S + s * C; c = nc;
      const x = Math.round(AFUERAS.x + rx * c), y = Math.round(AFUERAS.y + ry * s);
      if (dist(x, y, lx, ly) < 22 && Math.abs(y - ly) < 10) continue;
      if (y > MURALLA_Y || !pisable(x, y) || Math.min(distCamino(x - 15, y), distCamino(x, y), distCamino(x + 15, y)) < 22) continue;
      objects.push(['cerca', x, y]); lx = x; ly = y;
    }
  }
  // faroles, el letrero de la bifurcación, bancas y maceteros
  for (const [x, y] of [[1570, 2310], [1630, 2310], [1570, 2190], [1632, 2200], [1400, 2215], [1800, 2215], [1570, 2075]]) objects.push(['farol', x, y]);
  objects.push(['letrero', 1630, 2150], ['banca', 1490, 2230], ['banca', 1720, 2255], ['macetaRosa', 1556, 2330], ['maceta', 1644, 2330]);
  // letreros en el Cruce de los Vientos (antes de llegar, fuera de su plaza) y al cruzar el puente de la Bruma
  const letrero = (x0, y0) => {
    let mejor = null, md = Infinity;
    for (let oy = -60; oy <= 60; oy += 2) for (let ox = -60; ox <= 60; ox += 2) {
      const d2 = ox * ox + oy * oy, x = x0 + ox, y = y0 + oy, dc = distCamino(x, y);
      if (d2 < md && dc >= 22 && dc <= 32 && firme(x, y) && !enSitio(x, y, 10) && !duro(x, y, 24)) { mejor = [x, y]; md = d2; }
    }
    if (mejor) objects.push(['letrero', ...mejor]);
  };
  letrero(1690, 1440);
  { const b = PUENTES.reduce((m, p) => (p.x < m.x ? p : m)), w = b.dx < 0 ? 1 : -1, ex = b.x + b.dx * w * 100, ey = b.y + b.dy * w * 100;
    letrero(Math.round(ex - b.dy * w * 26), Math.round(ey + b.dx * w * 26)); }
  // lugares que se dejan libres: mazmorras, obeliscos y santuarios (con donde se para la gente) y los lugares con nombre
  const lug = [...DUNGEONS.map((d) => [d.x, d.y + 10, 64]), ...OBELISCOS.map((o) => [o.x, o.y + 13, 60]), ...SANTUARIOS.map((s) => [s.x, s.y + 8, 60]), ...LUGARES.map((l) => [l.x, l.y, 60])];
  const lejosDeLugares = (x, y) => lug.every(([lx, ly, lr]) => dist(lx, ly, x, y) >= lr);
  // recursos: unos 130 puntos fijos, con el tipo de su zona, fuera de los caminos y de los sitios
  { const r = azar(20261215);
    for (let i = 0; i < 9000 && recursos.length < 130; i++) {
      const x = 60 + Math.round(r() * (TW - 120)), y = 140 + Math.round(r() * (TH - 200)), z = zonaDe(x, y), lista = REC_ZONA[z.k];
      if (!lista?.length || zonaSegura(x, y) || !firme(x, y) || distCamino(x, y) <= 22 || enSitio(x, y, 10) || !lejosDeLugares(x, y)) continue;
      if (recursos.some((o) => dist(o.x, o.y, x, y) < 70) || duro(x, y, 22)) continue;
      recursos.push({id: 'n' + recursos.length, k: lista[Math.floor(r() * lista.length)], x, y, tier: z.tier});
    }
  }
  // fragmentos: cada uno en su zona, a 120 px o menos de un lugar con nombre o del final de una senda, nunca en un camino
  { const q = azar(808), anclas = [...LUGARES, ...SITIOS, ...DUNGEONS, ...OBELISCOS, ...SANTUARIOS, ...Object.values(SENDAS).map((P) => ({x: P.at(-1)[0], y: P.at(-1)[1]}))];
    for (const f of FRAGMENTOS) for (let i = 0; i < 4000; i++) {
      const a = anclas[Math.floor(q() * anclas.length)], ox = Math.round((q() * 2 - 1) * 120), oy = Math.round((q() * 2 - 1) * 120), x = a.x + ox, y = a.y + oy;
      if (ox * ox + oy * oy > 14400 || zonaDe(x, y).k !== f.zona || zonaSegura(x, y) || !firme(x, y) || distCamino(x, y) <= 24 || enSitio(x, y, 10)) continue;
      if (!lejosDeLugares(x, y) || fragmentos.some((o) => dist(o.x, o.y, x, y) < 200) || recursos.some((o) => dist(o.x, o.y, x, y) < 40) || duro(x, y, 20)) continue;
      fragmentos.push({...f, x, y}); break;
    }
  }
  return {objects, recursos, fragmentos, ruinas: {borde: [], patios: [], pozas: [], torre: null, arco: null}, bruma: {charcas: [], claros: [], capilla: null, puerta: null, linternas: []}};
}
const ARMADO = armar();
export const RECURSOS_TIERRAS = ARMADO.recursos;
export const FRAGMENTOS_TIERRAS = ARMADO.fragmentos;
export const BRUMA = ARMADO.bruma; // la capilla, la puerta, las linternas, los claros y las charcas de la ciénaga (el suelo los pinta)
export const RUINAS = ARMADO.ruinas; // dónde quedaron la torre, el arco, el borde, los patios de piedra y las pozas (el suelo los pinta)
// El mapa en el formato de plaza-maps.mjs; `terreno` dice qué se pisa (agua, roca, lava, muralla y bosque no).
export const MAPA_TIERRAS = {
  name: 'Tierras Calladas', grass: 'claro', w: TW, h: TH, mundo: true,
  sand: [],
  spawn: [...SPAWN],
  exits: [{...PORTON, to: 'plaza', tx: 150, ty: 36, label: 'La Plaza'}],
  objects: ARMADO.objects,
  itemSpots: [[1540, 2235], [1665, 2240], [1600, 2195]],
  terreno: pisable,
};
