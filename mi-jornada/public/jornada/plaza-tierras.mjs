// Las Tierras Calladas: el mundo abierto alrededor de La Plaza. Se entra desde La Plaza por el portón de la muralla del
// sur y se llega a las Afueras, donde no muerde nada; de ahí salen los caminos hacia las zonas, que suben de peligro.
// La geografía (agua, roca, lava, caminos, puentes y zonas) está en tierras-geo.mjs; aquí van encima los lugares, los
// hitos de cada zona, la vegetación, las charcas (que se vuelven agua en el terreno) y las reglas del mundo. El servidor
// las usa para poner monstruos, recursos y viajes; el navegador, para dibujar.
// Todo sale de semillas fijas y de matemática exacta (sumas, restas, multiplicaciones, divisiones y raíces): el mismo
// mapa en el servidor y en el teléfono.
import {TW, TH, PORTON, SPAWN, AFUERAS, MURALLA_Y, enElipse, PUNTOS, SENDAS, CURVAS, LUGARES, SITIOS, SUELO, pisable, sueloEn,
  distCamino, distBarrera, biomaEn, bordeBosque, ruido, PUENTES, CALZADA, enPoza, agregarCharca} from './tierras-geo.mjs';
import {TALLER_OBJETOS, TALLER_QUITA} from './plaza-remache.mjs';
export {TW, TH, PORTON, LUGARES, SITIOS, enPoza};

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
export const zonaSegura = (x, y) => enElipse(AFUERAS, x, y, 0.9);

// ---------- azar con semilla ----------
function azar(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const dist = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); };
// tierra firme alrededor de un punto: no queda en la orilla misma del agua, la roca o la lava
const firme = (x, y) => pisable(x, y) && pisable(x - 8, y) && pisable(x + 8, y) && pisable(x, y - 6) && pisable(x, y + 6);

// ---------- lugares ----------
// Entradas a las mazmorras: una al fondo de cada zona de peligro, al final de su camino.
// La última, la Grieta de los Mundos, se abrió en el borde del Bosque de Bruma, hacia el centro, y cambia de color.
export const DUNGEONS = [['bruma', 'catedral'], ['quemada', 'infierno'], ['ruinas', 'fortaleza'], ['cementerio', 'cripta'], ['bruma', 'grieta'], ['cementerio', 'guarida']]
  .map(([zona, maz]) => ({zona, maz, x: PUNTOS[maz][0], y: PUNTOS[maz][1], ...(maz === 'grieta' ? {grieta: true, color: '#b48cff'} : maz === 'guarida' ? {guarida: true, color: '#5fd6e0'} : {})}));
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
// Fogatas (antes santuarios): descansar junto al fuego cura del todo y deja una bendición por un rato.
// En el Altar del lago, junto al Árbol Viejo y en el Claro de luciérnagas, cada uno al lado de su senda.
export const SANTUARIOS = [['filo', 2520, 2050], ['piel', 1400, 1880], ['prisa', 1060, 620]]
  .map(([bend, x0, y0], id) => { const [x, y] = alLado(x0, y0, 16); return {id, x, y, bend}; });
export const BENDICIONES_MUNDO = {
  filo: {nombre: 'Filo de la Piedra', txt: 'Tus golpes pesan más.', dano: 1.3, ms: 180000, color: '#ff9b6b'},
  piel: {nombre: 'Piel de Musgo', txt: 'Lo que te pega, pega menos.', defensa: 0.7, ms: 180000, color: '#9be7a0'},
  prisa: {nombre: 'Prisa del Viento', txt: 'Ruedas antes y caminas ligero.', vel: 1.15, ms: 180000, color: '#8fd3ff'},
};
export const SANTUARIO_ESPERA = 300000; // una vez cada cinco minutos por persona
// Campamentos: guardias de su bioma que se quedan cerca (el que manda, élite) y un cofre que se abre solo cuando no queda
// ninguno en pie; se llena de nuevo cada día para cada persona. Vacío, el campamento vuelve a poblarse a los CAMPO_VUELVE.
export const CAMPOS = [
  {id: 'forja', nombre: 'Forja del demonio', x: 1720, y: 500, guardias: ['demonio', 'brasa', 'brasa', 'demonio'], jefe: 'demonio',
    cerco: [['pilarFuego', -62, -30], ['pilarFuego', 62, -30], ['brasero', -78, 18], ['brasero', 78, 18], ['brasero', -34, 56], ['brasero', 34, 56], ['muroBajo', -42, -64], ['muroBajo', 42, -64], ['roca', -92, -6], ['roca', 92, -6]]},
  {id: 'perdido', nombre: 'Campamento perdido', x: 300, y: 820, guardias: ['zombiRojo', 'sangre', 'zombiRojo', 'bruja'], jefe: 'zombiRojo',
    cerco: [['cerca', -66, -44], ['cerca', -38, -60], ['cerca', 38, -60], ['cerca', 66, -44], ['linterna', -82, 14], ['linterna', 82, 14], ['jarron', -42, 46], ['urna', -66, 40], ['jarron', 46, 42], ['pedestalRoto', 0, -74]]},
  {id: 'fosa', nombre: 'Fosa de zombis', x: 480, y: 1440, guardias: ['zombi', 'zombi', 'nigromante', 'zombiPiedra'], jefe: 'zombi',
    cerco: [['sarcofago', 0, -74], ['candelabro', -34, -62], ['candelabro', 34, -62], ['lapida', -62, -30], ['lapida', 62, -30], ['cruz', -78, 10], ['cruz', 78, 10], ['lapida', -50, 46], ['lapida', 50, 46], ['rota', -84, 40], ['urna', 84, 40]]},
  {id: 'fuerte', nombre: 'Fuerte orco', x: 2860, y: 1260, guardias: ['orco', 'arquero', 'orco', 'hechicero', 'orco'], jefe: 'orco',
    cerco: [['muro', -78, -72], ['muro', -46, -72], ['muro', 46, -72], ['muro', 78, -72], ['columna', -100, -40], ['columna', 100, -40], ['muroMedio', -100, 10], ['muroMedio', 100, 10], ['muroBajo', -62, 72], ['muroBajo', 62, 72], ['jarron', -30, -50], ['jarron', 30, -50]]},
];
export const CAMPO_VUELVE = 8 * 60000, CAMPO_CERCA = 650; // se vuelve a poblar a los 8 min, cuando alguien anda a menos de 650 px
// el cofre de cada campamento, al norte de la fogata (ids desde 50, para no chocar con los escondidos)
export const COFRES_CAMPO = CAMPOS.map((c, i) => ({id: 50 + i, campo: c.id, x: c.x, y: c.y - 34}));
export const COFRE_CAMPO = {monedas: [24, 36], xp: 45, objeto: 1, cosas: ['pocion_roja', 'pocion_verde', 'pocion_azul', 'mineral', 'hierba_bruma', 'pergamino']};
// Cofres escondidos: tres por bioma, lejos de los caminos y entre árboles o piedras. Cada persona abre cada uno una vez
// al día (se llenan de nuevo a las 4 a. m.). Sin flechas ni avisos: se encuentran andando.
export const COFRES_ESCONDIDOS = [[2153, 1580], [2238, 1911], [1710, 1952], [931, 1836], [194, 2261], [225, 1648], [298, 236], [254, 623],
  [1257, 1061], [2599, 1142], [3025, 1378], [2407, 2268], [2855, 841], [2407, 383], [1621, 693]].map(([x, y], id) => ({id, x, y}));
export const COFRE_ESC = {monedas: [10, 18], xp: 20, objeto: 0.45, cosas: ['pocion_roja', 'pocion_verde', 'mineral', 'madera', 'hierba_bruma'], cerca: 30};
// Los cuatro secretos: sin cartel ni pista. (x, y) es donde se dibuja; (bx, by) donde hay que pararse. Una vez por persona, para siempre.
export const SECRETOS_TIERRAS = [
  {id: 'comedor', x: 210, y: 1300, bx: 210, by: 1312, premio: 'tazon'},     // una mesa de oficina con su almuerzo, perdida en la bruma
  {id: 'reloj', x: 960, y: 2280, bx: 960, by: 2292, premio: 'trebol'},      // un reloj de control con su tarjeta, en medio del cementerio
  {id: 'madriguera', x: 2010, y: 2030, bx: 2000, by: 2048, premio: 'llave_bronce'}, // un hoyo junto a la fogata: algo vive ahí
  {id: 'aleta', x: 2620, y: 1995, bx: 2601, by: 2048, premio: 'diamante'},  // una aleta que da vueltas en el lago; se ve desde la orilla
];
export const SECRETO = {monedas: [12, 16], xp: 60, cerca: 34};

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
  // vetas de los minerales de las armaduras (lib/plaza-armaduras.mjs)
  recCobre: {nombre: 'Veta de cobre', hp: 4, suelta: 'cobre', n: [1, 2], vuelve: 70000, golpe: 'piedra'},
  recPlata: {nombre: 'Veta de plata', hp: 6, suelta: 'plata', n: [1, 2], vuelve: 90000, golpe: 'piedra'},
  recObsidiana: {nombre: 'Veta de obsidiana', hp: 6, suelta: 'obsidiana', n: [1, 2], vuelve: 90000, golpe: 'piedra'},
  recLunar: {nombre: 'Piedra lunar', hp: 7, suelta: 'piedra_lunar', n: [1, 1], vuelve: 120000, golpe: 'cristal'},
  // vetas de las armas de Remache (lib/plaza-remache.mjs): latón para los cuerpos y cristales que reflejan el disparo
  recCalamina: {nombre: 'Veta de calamina', hp: 6, suelta: 'calamina', n: [1, 2], vuelve: 90000, golpe: 'piedra'},
  recSanguina: {nombre: 'Sanguina', hp: 7, suelta: 'sanguina', n: [1, 1], vuelve: 120000, golpe: 'cristal'},
  recVidrio: {nombre: 'Vidrio de grieta', hp: 8, suelta: 'vidrio_grieta', n: [1, 1], vuelve: 150000, golpe: 'cristal'},
};
// ---------- minería con punto débil ----------
// Cada veta tiene una grieta; una luz la recorre de punta a punta, una y otra vez. Pegarle cuando la luz pasa por el medio
// es un golpe justo (vale doble y suelta un mineral más, hasta dos); pegarle con la grieta apagada la triza, y con tres
// trizaduras da un mineral menos. Las místicas (obsidiana y piedra lunar) solo salen de noche o con niebla, y su luz corre más rápido.
export const VETAS_PD = ['recRoca', 'recCobre', 'recPlata', 'recObsidiana', 'recLunar', 'recCalamina', 'recSanguina', 'recVidrio'];
export const MISTICAS = ['recObsidiana', 'recLunar'];
// la sanguina solo brota con la luna roja; el vidrio de la grieta está siempre, pero su luz corre como la de las místicas
const RAPIDAS = ['recObsidiana', 'recLunar', 'recSanguina', 'recVidrio'];
export const esVetaPD = (k) => VETAS_PD.includes(k);
export const cicloVeta = (k) => (RAPIDAS.includes(k) ? 1300 : 1800); // ms de una vuelta de la luz (corre y descansa)
export const LUZ_CORRE = 0.6; // parte de la vuelta en que la luz va por la grieta
export const JUSTO = [0.36, 0.64]; // el medio de la grieta
export const TRIZ_MAX = 3, JUSTOS_MAX = 2;
export const TOLERANCIA_JUSTO = 260; // lo que tarda el golpe en llegar: se mira la luz hasta este tanto antes
// Dónde va la luz (0 a 1 por la grieta) en el momento ms de la vuelta, o null si está apagada.
export function luzVeta(k, ms) { const P = cicloVeta(k), f = (((ms % P) + P) % P) / P; return f < LUZ_CORRE ? f / LUZ_CORRE : null; }
// El servidor juzga el golpe con su reloj: fase = now + f0 (f0 es propio de cada veta).
export function juzgarGolpe(k, f0, now, tol = TOLERANCIA_JUSTO) {
  let prendida = false;
  for (let d = 0; d <= tol; d += 20) {
    const pos = luzVeta(k, now - d + f0); if (pos === null) continue;
    prendida = true; if (pos >= JUSTO[0] && pos <= JUSTO[1]) return 'justo';
  }
  return prendida ? 'normal' : 'destiempo';
}
// Cuánto mineral suelta al romperse: lo que salió + los justos (hasta dos) − uno si quedó con tres trizaduras.
export const mineralVeta = (n, justos = 0, triz = 0) => Math.max(0, n + Math.min(JUSTOS_MAX, justos) - (triz >= TRIZ_MAX ? 1 : 0));
// Las místicas aparecen de noche o cuando la niebla corrupta cubre su zona.
export const misticaVisible = (k, x, y, now) => (k === 'recSanguina' ? lunaRoja(now) : !MISTICAS.includes(k) || esNoche(now) || nieblaEn(now) === zonaDe(x, y).k);
const REC_ZONA = {afueras: [], pradera: ['recHierba', 'recArbol', 'recHierba', 'recCobre'], bruma: ['recArbol', 'recHierba', 'recRoca', 'recCristal'], quemada: ['recObsidiana', 'recObsidiana', 'recCristal'], ruinas: ['recRoca', 'recArbol', 'recPlata'], cementerio: ['recHierba', 'recCristal', 'recLunar']};

// Monstruos de cada zona (claves de SOMBRAS en plaza-mundo.mjs).
export const BESTIAS_ZONA = { // cada bioma con sus cuatro clases: cuerpo a cuerpo, tiradores, magos e invocadores (repetir = sale más seguido)
  pradera: ['topo', 'topo', 'topo', 'carnero', 'carnero', 'carnero', 'zombi', 'zombi', 'cazador', 'chaman', 'pastor'],
  bruma: ['zombiRojo', 'zombiRojo', 'sangre', 'arqueroBruma', 'arqueroBruma', 'candelero', 'llamador'], // el candelero de la Catedral en lugar de la bruja
  quemada: ['demonio', 'olla', 'sangre', 'pinche', 'pinche', 'brasa', 'cenizo'], // la olla y el pinche del Infierno en lugar del orco y el arquero de ceniza
  ruinas: ['orco', 'orco', 'zombiPiedra', 'centinela', 'centinela', 'polvorilla', 'runero'], // el centinela y la polvorilla de la Fortaleza en lugar del arquero y el hechicero
  cementerio: ['zombi', 'zombi', 'zombiPiedra', 'inquilino', 'inquilino', 'vidente', 'planidera'], // el inquilino y la plañidera de la Cripta en lugar del arquero de hueso y el nigromante
};
export const BESTIAS_TIERRAS = 34; // cuántos monstruos hay a la vez en todo el mapa
// Guaridas: los lugares donde viven las bestias. Siempre los mismos, repartidos por el mapa y lejos de lo que ya tiene dueño.
// Cada una es de una sola clase de bestia; vaciada, descansa NIDO_VUELVE antes de llenarse, y nunca a la vista de alguien.
export const NIDO_VUELVE = 3 * 60000, NIDO_LEJOS = 290, NIDO_CERCA = 760;
let nidosHechos = null;
export function nidosTierras() {
  if (nidosHechos) return nidosHechos;
  const r = azar(4471), P = 250, out = []; // una casilla de 250 px, una guarida movida dentro de ella
  for (let j = 0; j * P < TH; j++) for (let i = 0; i * P < TW; i++) for (let n = 0; n < 14; n++) {
    const x = Math.round((i + 0.12 + r() * 0.76) * P), y = Math.round((j + 0.12 + r() * 0.76) * P);
    if (x < 40 || y < 90 || x > TW - 40 || y > TH - 40 || !firme(x, y) || enElipse(AFUERAS, x, y, 1.25) || distCamino(x, y) < 34) continue;
    if (DUNGEONS.some((g) => dist(g.x, g.y, x, y) < 110) || SANTUARIOS.some((g) => dist(g.x, g.y, x, y) < 90) || CAMPOS.some((g) => dist(g.x, g.y, x, y) < 190) || out.some((g) => dist(g.x, g.y, x, y) < 170)) continue;
    const z = zonaDe(x, y).k, pool = BESTIAS_ZONA[z]; if (!pool) continue;
    out.push({id: out.length, x, y, zona: z, k: pool[Math.floor(r() * pool.length)], n: 1 + Math.floor(r() * 3)}); break;
  }
  return (nidosHechos = out);
}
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
const BLANDO = new Set(['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo']); // adornos que no chocan
// los ocho rumbos de la rosa de los vientos, para revisar la orilla de un círculo sin senos
const RUMBOS = [[1, 0], [0.7071, 0.7071], [0, 1], [-0.7071, 0.7071], [-1, 0], [-0.7071, -0.7071], [0, -1], [0.7071, -0.7071]];
// Anillos con medidas fijas, en px desde el centro (ya calculadas, así no hacen falta senos al armar):
// las columnas del patio (abierto al sur), los once hongos del anillo y las seis linternas de la laguna.
const PATIO = [[0, -30, 'columna'], [36, -21, 'pedestalRoto'], [55, 1, 'columna'], [48, 27, 'columna'], [-48, 27, 'columna'], [-55, 1, 'pedestalRoto'], [-36, -21, 'columna']];
const HONGOS = [[34, 0], [29, 12], [14, 20], [-5, 22], [-22, 17], [-33, 6], [-33, -6], [-22, -17], [-5, -22], [14, -20], [29, -12]];
const LAGUNA = [[27, -51], [88, -7], [61, 50], [-27, 63], [-88, 19], [-61, -38]];
// Grilla de baldes de 64 px para preguntar rápido si hay algo cerca.
function rejilla() {
  const m = new Map(), B = 64;
  return {
    pon(x, y) { const k = Math.floor(y / B) * 64 + Math.floor(x / B); let l = m.get(k); if (!l) m.set(k, l = []); l.push(x, y); },
    cerca(x, y, r) {
      for (let j = Math.floor((y - r) / B); j <= Math.floor((y + r) / B); j++) for (let i = Math.floor((x - r) / B); i <= Math.floor((x + r) / B); i++) {
        const l = m.get(j * 64 + i); if (!l) continue;
        for (let n = 0; n < l.length; n += 2) { const dx = l[n] - x, dy = l[n + 1] - y; if (dx * dx + dy * dy < r * r) return true; }
      }
      return false;
    },
  };
}
// Una lista de puntos medida a lo largo: el punto a s px del comienzo y la dirección del camino ahí.
function medir(C) {
  const a = [0];
  for (let i = 1; i < C.length; i++) a.push(a[i - 1] + dist(C[i - 1][0], C[i - 1][1], C[i][0], C[i][1]));
  const en = (s) => {
    s = Math.max(0, Math.min(a.at(-1), s));
    let lo = 0, hi = a.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] <= s) lo = m; else hi = m; }
    const t = (s - a[lo]) / (a[hi] - a[lo] || 1);
    return [C[lo][0] + (C[hi][0] - C[lo][0]) * t, C[lo][1] + (C[hi][1] - C[lo][1]) * t];
  };
  const rumbo = (s) => { const [x, y] = en(s), [ax, ay] = en(s - 10), [bx, by] = en(s + 10), dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy) || 1; return [x, y, dx / L, dy / L]; };
  return {largo: a.at(-1), en, rumbo};
}
// La orilla ondulada de una charca, una poza, un claro o un patio: dos vectores unitarios sacados del azar.
function forma(q) {
  const u = q() * 2 - 1, v = q() * 2 - 1, a = Math.sqrt(u * u + v * v) || 1, w = q() * 2 - 1, z = q() * 2 - 1, b = Math.sqrt(w * w + z * z) || 1;
  return {c3: u / a, s3: v / a, c5: w / b, s5: z / b};
}

// Adornos chicos de prototipo de las Tierras, con arte de CrossCode: en la Bruma, flores moradas, bambú y rocas.
// En la Tierra Quemada no va ninguno: sobre la lava y la piedra no pegaban.
// Solo cosas chicas, que no peleen con los árboles y el suelo que ya hay.
// Se eligen por la posición (no por el azar), así el resto del mapa queda donde estaba. Los dibuja plaza-flora.js.
const FLORA_FLOR = ['spMataMorada', 'spFlor', 'spFlorChica', 'spBrote'];
function flora([k, x, y]) {
  const z = zonaDe(x, y).k, h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0, u = h % 100, i = h >>> 8;
  if (z === 'bruma') {
    if (k === 'hongo') return u < 45 ? [FLORA_FLOR[i % FLORA_FLOR.length], x, y] : null;
    if (k === 'pasto') return u < 14 ? [i % 2 ? 'spBambu1' : 'spBambu2', x, y] : null;
    if (k === 'roca' || k === 'rocaChica') return u < 60 ? [k === 'roca' ? 'spRoca1' : 'spRoca2', x, y] : null;
  }
  return null;
}
function armar() {
  const objects = [], recursos = [], fragmentos = [];
  const ruinas = {borde: [], patios: [], pozas: [], torre: null, arco: null};
  const bruma = {charcas: [], claros: [], capilla: null, puerta: null, linternas: []};
  const ocupa = rejilla(), cosas = rejilla(); // lo que choca; los recursos y los fragmentos
  const poner = (k, x, y) => { x = Math.round(x); y = Math.round(y); objects.push([k, x, y]); if (!BLANDO.has(k)) ocupa.pon(x, y); return [x, y]; };
  const duro = (x, y, m) => ocupa.cerca(x, y, m);
  const enSitio = (x, y, m) => SITIOS.some((s) => s.r && dist(s.x, s.y, x, y) < s.r + m);
  const reservado = []; // claros, patios, charcas y pozas: la vegetación, los recursos y los fragmentos los dejan libres
  const enReservado = (x, y, m) => reservado.some((P) => enPoza(P, x, y, -m));
  const enAgua = (x, y) => bruma.charcas.some((P) => enPoza(P, x, y, -6)) || ruinas.pozas.some((P) => enPoza(P, x, y, -6));
  // lugares que se dejan libres: mazmorras, obeliscos y santuarios (con donde se para la gente) y los lugares con nombre
  const lug = [...DUNGEONS.map((d) => [d.x, d.y + 10, 64]), ...OBELISCOS.map((o) => [o.x, o.y + 13, 60]), ...SANTUARIOS.map((s) => [s.x, s.y + 8, 60]), ...LUGARES.map((l) => [l.x, l.y, 60])];
  const lejosDeLugares = (x, y, m = 0) => lug.every(([lx, ly, lr]) => dist(lx, ly, x, y) >= lr + m);
  // un adorno de un hito: en tierra firme (de la zona Z, si se pide), fuera de los caminos, los lugares, los sitios y el agua
  const pon = (k, x, y, m, Z) => {
    x = Math.round(x); y = Math.round(y);
    if ((Z && zonaDe(x, y).k !== Z) || !firme(x, y) || distCamino(x, y) < 16 || duro(x, y, m) || !lejosDeLugares(x, y) || enSitio(x, y, 4) || enAgua(x, y)) return false;
    poner(k, x, y); return true;
  };
  // en la puerta de una mazmorra: dentro de su lugar reservado, pero sin tapar la puerta
  const ponEntrada = (k, x, y, d) => {
    x = Math.round(x); y = Math.round(y);
    if (!firme(x, y) || distCamino(x, y) < 16 || duro(x, y, 10) || dist(x, y, d.x, d.y + 10) < 40 || enSitio(x, y, 4)) return false;
    poner(k, x, y); return true;
  };
  // ¿cabe un círculo de radio R en la zona Z? Todo en tierra firme de esa zona, lejos de caminos, lugares, sitios y de lo
  // que ya está puesto. La forma se mira en dos anillos de ocho rumbos.
  const libreCirculo = (x, y, R, Z) => {
    if (zonaDe(x, y).k !== Z || !firme(x, y) || distCamino(x, y) < 16 + R * 0.75 || !lejosDeLugares(x, y) || enSitio(x, y, R) || duro(x, y, R) || enReservado(x, y, R)) return false;
    for (const [c, s] of RUMBOS) for (const f of [0.55, 1]) {
      const px = x + c * R * f, py = y + s * R * f * 0.75;
      if (zonaDe(px, py).k !== Z || !firme(px, py) || distCamino(px, py) < 22 || !lejosDeLugares(px, py, -20)) return false;
    }
    return true;
  };
  // busca dónde cabe: primero en el ancla y después cada vez más lejos, hasta 120 px
  const buscar = (q, x0, y0, R, Z) => {
    for (let i = 0; i < 600; i++) {
      let ox = 0, oy = 0;
      if (i) { do { ox = q() * 2 - 1; oy = q() * 2 - 1; } while (ox * ox + oy * oy > 1); const r = Math.min(120, 8 + i / 2); ox *= r; oy *= r; }
      const x = Math.round(x0 + ox), y = Math.round(y0 + oy);
      if (libreCirculo(x, y, R, Z)) return [x, y];
    }
    return null;
  };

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
      poner('cerca', x, y); lx = x; ly = y;
    }
  }
  // faroles, el letrero de la bifurcación, bancas y maceteros
  for (const [x, y] of [[1570, 2310], [1630, 2310], [1570, 2190], [1632, 2200], [1400, 2215], [1800, 2215], [1570, 2075]]) poner('farol', x, y);
  poner('letrero', 1630, 2150); poner('banca', 1490, 2230); poner('banca', 1720, 2255); poner('macetaRosa', 1556, 2330); poner('maceta', 1644, 2330);
  // letreros en el Cruce de los Vientos (antes de llegar, fuera de su plaza) y al cruzar el puente de la Bruma
  const letrero = (x0, y0) => {
    let mejor = null, md = Infinity;
    for (let oy = -60; oy <= 60; oy += 2) for (let ox = -60; ox <= 60; ox += 2) {
      const d2 = ox * ox + oy * oy, x = x0 + ox, y = y0 + oy, dc = distCamino(x, y);
      if (d2 < md && dc >= 22 && dc <= 32 && firme(x, y) && !enSitio(x, y, 10) && !duro(x, y, 24)) { mejor = [x, y]; md = d2; }
    }
    if (mejor) poner('letrero', ...mejor);
  };
  letrero(1690, 1440);
  const puenteBruma = PUENTES.reduce((m, p) => (p.x < m.x ? p : m));
  { const b = puenteBruma, w = b.dx < 0 ? 1 : -1, ex = b.x + b.dx * w * 100, ey = b.y + b.dy * w * 100;
    letrero(Math.round(ex - b.dy * w * 26), Math.round(ey + b.dx * w * 26)); }

  // ---------- Bosque de la Bruma ----------
  // La puerta con dos linternas al bajar del puente, la capilla hundida con su charca, el anillo de hongos, la laguna de
  // las linternas, charcas sueltas alrededor de la Ciénaga y linternas en el último tramo a la Catedral.
  {
    const q = azar(4040), Z = 'bruma', cb = medir(CAMINOS[0]);
    const charca = (P) => { bruma.charcas.push(P); reservado.push(P); agregarCharca(P); };
    const linterna = (x, y, m = 10) => { if (pon('linterna', x, y, m, Z)) bruma.linternas.push([Math.round(x), Math.round(y)]); };
    const sePone = (x, y, m) => { x = Math.round(x); y = Math.round(y); return zonaDe(x, y).k === Z && firme(x, y) && distCamino(x, y) >= 16 && !duro(x, y, m) && lejosDeLugares(x, y) && !enSitio(x, y, 4); };
    // la puerta: donde el camino de la Catedral deja el puente y entra al bosque (las dos linternas o ninguna)
    let s0 = 0, md = Infinity;
    for (let s = 0; s < cb.largo; s += 4) { const [x, y] = cb.en(s), d = dist(x, y, puenteBruma.x, puenteBruma.y); if (d < md) { md = d; s0 = s; } }
    for (let s = s0; s < s0 + 160 && !bruma.puerta; s += 4) {
      const [x, y, ux, uy] = cb.rumbo(s);
      if (sueloEn(x, y) === SUELO.PUENTE || zonaDe(x, y).k !== Z) continue;
      for (let o = s + 20; o < s + 80 && !bruma.puerta; o += 6) {
        const [px, py, vx, vy] = cb.rumbo(o);
        if (!sePone(px - vy * 30, py + vx * 30, 4) || !sePone(px + vy * 30, py - vx * 30, 4)) continue;
        bruma.puerta = {x: Math.round(px), y: Math.round(py), dx: vx, dy: vy};
        linterna(px - vy * 30, py + vx * 30, 4); linterna(px + vy * 30, py - vx * 30, 4);
      }
      break;
    }
    // la capilla hundida: el hito de la ciénaga, con una charca a su lado y una linterna junto a la puerta
    const K = buscar(q, 700, 1010, 56, Z);
    if (K) {
      const [x, y] = K, C = {x, y: y - 10, rx: 92, ry: 56, ...forma(q)};
      poner('capilla', x, y); bruma.capilla = {x, y};
      for (const [dx, dy] of [[74, 30], [-78, 30], [0, 76]]) { const P = {x: x + dx, y: y + dy, rx: 30, ry: 18, ...forma(q)}; if (libreCirculo(P.x, P.y, 26, Z)) { charca(P); break; } }
      const n = bruma.linternas.length;
      for (const [dx, dy] of [[-40, 22], [40, 22], [-56, 10], [56, 10]]) { linterna(x + dx, y + dy, 8); if (bruma.linternas.length > n) break; }
      bruma.claros.push(C); reservado.push(C);
    }
    // el anillo de hongos: un claro redondo con hongos que brillan en círculo
    const H = buscar(q, 900, 450, 50, Z);
    if (H) {
      const [x, y] = H, C = {x, y, rx: 62, ry: 42, anillo: true, ...forma(q)};
      HONGOS.forEach(([dx, dy], k) => poner(k % 3 ? 'hongo' : 'hongoRojo', x + dx, y + dy));
      bruma.claros.push(C); reservado.push(C);
    }
    // la laguna de las linternas: agua grande y quieta con seis linternas en la orilla
    const L = buscar(q, 560, 1150, 80, Z);
    if (L) {
      const [x, y] = L, C = {x, y, rx: 112, ry: 72, ...forma(q)};
      charca({x, y, rx: 70, ry: 44, ...forma(q)});
      for (const [dx, dy] of LAGUNA) linterna(x + dx, y + dy, 8);
      bruma.claros.push(C); reservado.push(C);
    }
    // charcas sueltas alrededor de la Ciénaga (las luciérnagas se juntan encima)
    for (let i = 0; i < 900 && bruma.charcas.length < 14; i++) {
      let ox, oy; do { ox = q() * 2 - 1; oy = q() * 2 - 1; } while (ox * ox + oy * oy > 1);
      const x = Math.round(650 + ox * 320), y = Math.round(1080 + oy * 320), rx = 22 + Math.round(q() * 26), ry = Math.round(rx * (0.55 + q() * 0.15));
      if (!libreCirculo(x, y, rx + 10, Z) || bruma.charcas.some((P) => dist(P.x, P.y, x, y) < P.rx + rx + 40)) continue;
      charca({x, y, rx, ry, ...forma(q)});
    }
    // la Catedral: linternas a los dos lados del último tramo del camino
    for (const s of [80, 170]) { const [x, y, ux, uy] = cb.rumbo(cb.largo - s); linterna(x - uy * 30, y + ux * 30); linterna(x + uy * 30, y - ux * 30); }
  }

  // ---------- Ruinas Hundidas ----------
  // El arco donde el Camino del Lago entra a las Ruinas, el patio de columnas con su poza, la casa caída, el foso, la
  // Torre Hundida junto a la calzada, columnas en la calzada y en la entrada de la Fortaleza, y cascotes en el borde.
  {
    const q = azar(2020), Z = 'ruinas', cr = medir(CAMINOS[2]), d = DUNGEONS[2];
    const poza = (P) => { ruinas.pozas.push(P); reservado.push(P); agregarCharca(P); };
    // El arco mira de frente: el camino entra de lado, así que se para al norte del camino y el camino pasa por delante.
    let s0 = -1;
    for (let s = 0; s < cr.largo; s += 4) { const [x, y] = cr.en(s); if (zonaDe(x, y).k === Z) { s0 = s; break; } }
    for (let s = s0; s0 >= 0 && s < s0 + 200 && !ruinas.arco; s += 6) {
      const [x, y, ux, uy] = cr.rumbo(s), [nx, ny] = ux > 0 ? [uy, -ux] : [-uy, ux];
      const ax = Math.round(x + nx * 38), ay = Math.round(y + ny * 38);
      if (zonaDe(ax, ay).k !== Z || !firme(ax, ay) || distCamino(ax, ay) < 30 || !lejosDeLugares(ax, ay) || enSitio(ax, ay, 40) || duro(ax, ay, 40)) continue;
      if ([-28, 28].some((o) => !firme(ax + o, ay) || distCamino(ax + o, ay) < 16)) continue;
      poner('arco', ax, ay); poner('pilar', ax - 28, ay); poner('pilar', ax + 28, ay);
      ruinas.arco = {x: ax, y: ay, dx: ux, dy: uy};
    }
    // la Torre Hundida, en el agua junto a la calzada
    poner('torre', 2540, 1515); ruinas.torre = {x: 2540, y: 1515};
    // el patio de columnas, con su poza al lado
    const C = buscar(q, 2420, 1330, 74, Z);
    if (C) {
      const [x, y] = C, Pt = {x, y, rx: 76, ry: 52, tipo: 'columnas', ...forma(q)};
      for (const [dx, dy, k] of PATIO) pon(k, x + dx, y + dy, 10, Z);
      pon('pedestal', x, y + 6, 8, Z); pon('jarron', x + 14, y + 12, 6, Z);
      for (const [dx, dy] of [[96, 16], [-96, 16], [0, 90], [96, -40]]) { const P = {x: x + dx, y: y + dy, rx: 34, ry: 22, ...forma(q)}; if (libreCirculo(P.x, P.y, 30, Z)) { poza(P); break; } }
      ruinas.patios.push(Pt); reservado.push(Pt);
    }
    // la casa caída: muros en dos filas (con la puerta abajo), columnas en las esquinas y jarrones adentro
    const K = buscar(q, 2230, 2010, 72, Z);
    if (K) {
      const [x, y] = K, Pt = {x, y: y + 4, rx: 80, ry: 50, tipo: 'casa', ...forma(q)};
      for (const [k, dx, dy] of [['muro', -48, -26], ['muro', -16, -26], ['muroMedio', 16, -26], ['muroBajo', 48, -26], ['muroBajo', -48, 30], ['muroMedio', -16, 30], ['muroBajo', 48, 30],
        ['columna', -70, -24], ['pedestalRoto', 70, -24], ['pedestalRoto', -70, 32], ['columna', 70, 32], ['jarron', -30, 6], ['jarron', -14, 10], ['jarron', 38, -4]]) pon(k, x + dx, y + dy, 6, Z);
      ruinas.patios.push(Pt); reservado.push(Pt);
    }
    // el foso: una poza grande con columnas en la orilla, como si el agua se hubiera tragado el resto
    const F = buscar(q, 2760, 2230, 78, Z);
    if (F) {
      const [x, y] = F, Pt = {x: x - 10, y: y - 30, rx: 50, ry: 26, tipo: 'foso', ...forma(q)};
      poza({x, y, rx: 66, ry: 42, ...forma(q)});
      for (const [dx, dy, k] of [[-80, -4, 'columna'], [78, -14, 'columna'], [-50, 44, 'pedestalRoto'], [42, 46, 'columna']]) pon(k, x + dx, y + dy, 10, Z);
      ruinas.patios.push(Pt); reservado.push(Pt);
    }
    // columnas en los bordes de la calzada, turnándose de lado cada 35 px (cada borde, cada 70 px): nunca dos enfrente
    { const [[x0, y0], [x1, y1]] = CALZADA, L = dist(x0, y0, x1, y1), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
      for (let s = 20, lado = 1; s < L - 10; s += 35, lado = -lado) for (const o of [13, 12, 11, 10]) {
        const x = Math.round(x0 + ux * s - uy * o * lado), y = Math.round(y0 + uy * s + ux * o * lado);
        if (sueloEn(x, y) !== SUELO.CALZADA || duro(x, y, 10)) continue;
        poner('columna', x, y); break;
      } }
    // la entrada de la Fortaleza: pares de columnas en el último tramo y una a cada lado de la puerta
    for (const s of [50, 95]) { const [x, y, ux, uy] = cr.rumbo(cr.largo - s); ponEntrada('columna', x - uy * 30, y + ux * 30, d); ponEntrada(s === 95 ? 'pedestalRoto' : 'columna', x + uy * 30, y - ux * 30, d); }
    ponEntrada('columna', d.x - 48, d.y + 8, d); ponEntrada('columna', d.x + 48, d.y + 8, d);
  }

  // ---------- Cementerio de los Faroles ----------
  {
    const q = azar(1313), Z = 'cementerio', d = DUNGEONS[3], cc = medir(CAMINOS[3]), cf = medir(CURVAS.caminos.faroles);
    // candelabros a los lados del camino de la cripta, turnándose cada 90 px; y faroles cada 160 px por todo el camino
    for (let s = 60, lado = 1; s < cc.largo - 40; s += 90, lado = -lado) { const [x, y, ux, uy] = cc.rumbo(s); pon('candelabro', x - uy * 28 * lado, y + ux * 28 * lado, 12, Z); }
    for (let s = 80, lado = -1; s < cf.largo - 60; s += 160, lado = -lado) { const [x, y, ux, uy] = cf.rumbo(s); if (!zonaSegura(x, y)) pon('farol', x - uy * 32 * lado, y + ux * 32 * lado, 14); }
    ponEntrada('candelabro', d.x - 46, d.y + 8, d); ponEntrada('candelabro', d.x + 46, d.y + 8, d);
    // dieciocho grupos de tumbas en filas, algunos con su candelabro
    let grupos = 0;
    for (let i = 0; i < 3000 && grupos < 18; i++) {
      const gx = Math.round(60 + q() * (TW - 120)), gy = Math.round(130 + q() * (TH - 200));
      if (zonaDe(gx, gy).k !== Z || distCamino(gx, gy) < 44 || gx < bordeBosque(gy) + 90 || duro(gx, gy, 40) || enSitio(gx, gy, 40) || !lejosDeLugares(gx, gy, 30)) continue;
      grupos++;
      const filas = 2 + Math.floor(q() * 2), cols = 2 + Math.floor(q() * 3);
      for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
        const u = q(), k = u < 0.45 ? 'lapida' : u < 0.75 ? 'cruz' : u < 0.9 ? 'rota' : 'urna';
        pon(k, gx + (c - (cols - 1) / 2) * 24 + (q() - 0.5) * 4, gy + f * 28 + (q() - 0.5) * 4, 12, Z);
      }
      if (q() < 0.6) pon('candelabro', gx - (cols / 2) * 24 - 4, gy + 2, 10, Z);
    }
    // sarcófagos y urnas sueltos
    for (let i = 0; i < 3000; i++) {
      const x = 60 + q() * (TW - 120), y = 130 + q() * (TH - 200), u = q();
      if (zonaDe(x, y).k !== Z || distCamino(x, y) < 30) continue;
      if (u < 0.03) pon('sarcofago', x, y, 30, Z); else if (u < 0.05) pon('sarcofagoV', x, y, 26, Z); else if (u < 0.07) pon('urnas', x, y, 22, Z);
    }
  }

  // ---------- Tierra Quemada ----------
  {
    const q = azar(666), Z = 'quemada', d = DUNGEONS[1], ch = medir(CAMINOS[1]);
    // braseros a los dos lados del camino del Humo, cada 120 px; pilares de fuego en la puerta; algunos sueltos
    for (let s = 70; s < ch.largo - 40; s += 120) { const [x, y, ux, uy] = ch.rumbo(s); pon('brasero', x - uy * 30, y + ux * 30, 18, Z); pon('brasero', x + uy * 30, y - ux * 30, 18, Z); }
    ponEntrada('pilarFuego', d.x - 52, d.y + 6, d); ponEntrada('pilarFuego', d.x + 52, d.y + 6, d);
    for (let i = 0; i < 900; i++) {
      const x = 60 + q() * (TW - 120), y = 130 + q() * (TH - 200), u = q();
      if (zonaDe(x, y).k !== Z || distCamino(x, y) < 30) continue;
      if (u < 0.025) pon('pilarFuego', x, y, 26, Z); else if (u < 0.07) pon('brasero', x, y, 22, Z);
    }
  }

  // ---------- bordes en tierra abierta ----------
  // Donde una zona toca la Pradera lejos del río y las crestas, una línea de cosas propias de la zona sobre el borde
  // ondulado (el mismo que pinta el suelo), a sep px o más una de otra, nunca en un camino, con alguna pieza suelta un
  // poco más adentro. En cada cuadro de 72 px se saca la pieza más cerca del centro: siempre hay huecos, no es una muralla.
  const zk = [], ZW16 = TW / 16, ZH16 = TH / 16;
  for (let j = 0; j < ZH16; j++) for (let i = 0; i < ZW16; i++) zk.push(biomaEn(i * 16 + 8, j * 16 + 8).k);
  const borde = (Z, q, sep, elegir, suelta, lista) => {
    const pts = [], hay = rejilla();
    for (let j = 1; j < ZH16 - 1; j++) for (let i = 1; i < ZW16 - 1; i++) {
      const c = j * ZW16 + i; if (zk[c] !== Z) continue;
      const n = zk[c - ZW16] === 'pradera', sur = zk[c + ZW16] === 'pradera', o = zk[c - 1] === 'pradera', e = zk[c + 1] === 'pradera', nv = n || sur, nh = o || e;
      if (!nv && !nh) continue;
      const x = i * 16 + 8, y = j * 16 + 8;
      if (distBarrera(x, y) < 24 || distCamino(x, y) < 36 || !firme(x, y) || enSitio(x, y, 10) || !lejosDeLugares(x, y) || enReservado(x, y, 10) || duro(x, y, 18) || hay.cerca(x, y, sep)) continue;
      hay.pon(x, y); pts.push([x, y, nv && !nh, (o ? 1 : 0) - (e ? 1 : 0), (n ? 1 : 0) - (sur ? 1 : 0)]);
    }
    const cuadros = new Map();
    for (const p of pts) { const k = Math.floor(p[1] / 72) * 64 + Math.floor(p[0] / 72); if (!cuadros.has(k)) cuadros.set(k, []); cuadros.get(k).push(p); }
    const fuera = new Set();
    for (const [k, l] of cuadros) {
      const cx = (k % 64) * 72 + 36, cy = Math.floor(k / 64) * 72 + 36;
      let m = l[0], md = Infinity; for (const p of l) { const dd = dist(p[0], p[1], cx, cy); if (dd < md) { md = dd; m = p; } }
      fuera.add(m);
    }
    for (const p of pts) {
      if (fuera.has(p)) continue;
      const k = elegir(p[2]);
      if (k) { const xy = poner(k, p[0] + Math.round((q() - 0.5) * 6), p[1] + Math.round((q() - 0.5) * 4)); if (lista) lista.push(xy); }
      // una pieza suelta hacia adentro de la zona, a 16 a 24 px
      const ks = suelta(), d = 16 + q() * 8, f = p[3] && p[4] ? 0.7071 : 1, x = Math.round(p[0] + p[3] * f * d + (q() - 0.5) * 10), y = Math.round(p[1] + p[4] * f * d + (q() - 0.5) * 6);
      if (!ks || zonaDe(x, y).k !== Z || !firme(x, y) || distCamino(x, y) < 30 || enSitio(x, y, 4) || !lejosDeLugares(x, y) || enReservado(x, y, 6) || duro(x, y, BLANDO.has(ks) ? 8 : 18)) continue;
      poner(ks, x, y);
    }
  };
  // las Ruinas: cascotes, muros caídos (solo donde el borde corre de lado) y alguna columna
  { const q = azar(2121);
    borde('ruinas', q, 18, (horiz) => { const u = q(); return u < 0.08 ? 'columna' : u < 0.15 ? 'pedestalRoto' : horiz && u < 0.5 ? ['muroBajo', 'muroMedio', 'muro'][Math.floor(q() * 3)] : u < 0.75 ? 'roca' : 'rocaChica'; },
      () => { const u = q(); return u < 0.25 ? 'rocaChica' : u < 0.35 ? 'pedestalRoto' : u < 0.7 ? 'pasto' : null; }, ruinas.borde); }
  // el Cementerio: rejas caídas, faroles y lápidas viejas
  { const q = azar(1414);
    borde('cementerio', q, 20, (horiz) => { const u = q(); return horiz ? (u < 0.65 ? 'cerca' : u < 0.8 ? 'farol' : 'rocaChica') : u < 0.2 ? 'cerca' : u < 0.45 ? 'farol' : u < 0.9 ? 'rocaChica' : null; },
      () => { const u = q(); return u < 0.2 ? 'rocaChica' : u < 0.5 ? 'pasto' : null; }); }

  // ---------- recursos y fragmentos ----------
  // recursos: unos 130 puntos fijos, con el tipo de su zona, fuera de los caminos, los sitios, los claros y el bosque del borde
  { const r = azar(20261215);
    for (let i = 0; i < 9000 && recursos.length < 130; i++) {
      const x = 60 + Math.round(r() * (TW - 120)), y = 140 + Math.round(r() * (TH - 200)), z = zonaDe(x, y), lista = REC_ZONA[z.k];
      if (!lista?.length || zonaSegura(x, y) || !firme(x, y) || distCamino(x, y) <= 22 || enSitio(x, y, 10) || !lejosDeLugares(x, y)) continue;
      if (x < bordeBosque(y) + 70 || enReservado(x, y, 16) || cosas.cerca(x, y, 70) || duro(x, y, 22)) continue;
      recursos.push({id: 'n' + recursos.length, k: lista[Math.floor(r() * lista.length)], x, y, tier: z.tier}); cosas.pon(x, y);
    }
  }
  // más recursos (parte 2): una segunda pasada con su propia semilla, que no mueve los 130 de antes; las Ruinas y el
  // Cementerio, que quedaban pelados, reciben la mayoría
  { const r = azar(20261216), cupo = {ruinas: 14, cementerio: 14, bruma: 8, pradera: 6, quemada: 6}, puesto = {};
    for (let i = 0; i < 40000 && Object.keys(cupo).some((k) => (puesto[k] || 0) < cupo[k]); i++) {
      const x = 60 + Math.round(r() * (TW - 120)), y = 140 + Math.round(r() * (TH - 200)), z = zonaDe(x, y), lista = REC_ZONA[z.k];
      if (!lista?.length || (puesto[z.k] || 0) >= (cupo[z.k] || 0)) continue;
      if (zonaSegura(x, y) || !firme(x, y) || distCamino(x, y) <= 22 || enSitio(x, y, 10) || !lejosDeLugares(x, y)) continue;
      if (x < bordeBosque(y) + 70 || enReservado(x, y, 16) || cosas.cerca(x, y, 52) || duro(x, y, 22)) continue;
      recursos.push({id: 'n' + recursos.length, k: lista[Math.floor(r() * lista.length)], x, y, tier: z.tier}); cosas.pon(x, y); puesto[z.k] = (puesto[z.k] || 0) + 1;
    }
  }
  // fragmentos: cada uno en su zona, a 120 px o menos de un lugar con nombre o del final de una senda, nunca en un camino
  { const q = azar(808), anclas = [...LUGARES, ...SITIOS, ...DUNGEONS, ...OBELISCOS, ...SANTUARIOS, ...Object.values(SENDAS).map((P) => ({x: P.at(-1)[0], y: P.at(-1)[1]}))];
    for (const f of FRAGMENTOS) for (let i = 0; i < 4000; i++) {
      const a = anclas[Math.floor(q() * anclas.length)], ox = Math.round((q() * 2 - 1) * 120), oy = Math.round((q() * 2 - 1) * 120), x = a.x + ox, y = a.y + oy;
      if (ox * ox + oy * oy > 14400 || zonaDe(x, y).k !== f.zona || zonaSegura(x, y) || !firme(x, y) || distCamino(x, y) <= 24 || enSitio(x, y, 10)) continue;
      if (!lejosDeLugares(x, y) || x < bordeBosque(y) + 70 || enReservado(x, y, 16) || fragmentos.some((o) => dist(o.x, o.y, x, y) < 200) || recursos.some((o) => dist(o.x, o.y, x, y) < 40) || duro(x, y, 20)) continue;
      fragmentos.push({...f, x, y}); cosas.pon(x, y); break;
    }
  }

  // ---------- vegetación ----------
  // Candidatos cada 32 px en filas corridas a medias, como un panal, movidos por el azar hasta 12 px de lado y 10 de alto
  // para que no se vean filas, y nunca a menos de 22 px de otro árbol. Bosquecitos y claros salen de un ruido suave.
  {
    const v = azar(31337), ARB = ['arbol', 'arbolAncho', 'arbolAlto', 'arbolGrande', 'arbolGrande2'];
    const PISO = {
      pradera: (x, y, u, w) => {
        const p = ruido(x, y, 220, 31) > 0.72 ? 0.35 : 0.04;
        if (u < p) return 'T';
        if (ruido(x, y, 90, 33) > 0.6) return u < p + 0.45 ? (w < 0.55 ? 'flores' : 'floresRosa') : null;
        return u < p + 0.12 ? 'pasto' : u > 0.985 ? 'rocaChica' : null;
      },
      bruma: (x, y, u, w) => {
        const n = ruido(x, y, 240, 41), p = n < 0.3 ? 0.08 : n > 0.66 ? 0.7 : 0.4;
        return u < p ? 'T' : u < p + 0.1 ? (w < 0.7 ? 'hongo' : 'hongoRojo') : u < p + 0.3 ? 'pasto' : null;
      },
      cementerio: (x, y, u, w) => (u < 0.06 ? 'T' : u < 0.26 ? 'pasto' : u < 0.32 ? 'hongo' : u > 0.98 ? 'rocaChica' : null),
      ruinas: (x, y, u, w) => {
        const p = ruido(x, y, 200, 37) > 0.7 ? 0.38 : 0.05;
        return u < p ? 'T' : u < p + 0.25 ? 'pasto' : u > 0.985 ? 'roca' : u > 0.97 ? 'rocaChica' : null;
      },
      quemada: (x, y, u, w) => (u < 0.05 ? 'T' : u > 0.97 ? 'roca' : null), // sin hongos ni piedritas: sobre la piedra no pegaban
    };
    for (let j = 0, gy = 150; gy < TH - 40; j++, gy += 32) for (let gx = 16 + (j % 2) * 16; gx < TW - 16; gx += 32) {
      const x = Math.round(gx + (v() * 2 - 1) * 12), y = Math.round(gy + (v() * 2 - 1) * 10), u = v(), w = v();
      const f = PISO[zonaDe(x, y).k]; if (!f) continue;
      let k = f(x, y, u, w); if (!k) continue;
      const choca = !BLANDO.has(k);
      if (k === 'T') k = ARB[Math.floor(w * ARB.length)];
      if (!(choca ? firme(x, y) : pisable(x, y)) || distCamino(x, y) < (choca ? 20 : 8) || enSitio(x, y, choca ? 4 : 0) || !lejosDeLugares(x, y) || enReservado(x, y, choca ? 10 : 0)) continue;
      if (choca ? x < bordeBosque(y) + 50 || duro(x, y, 22) || cosas.cerca(x, y, 20) : duro(x, y, 8) || cosas.cerca(x, y, 12)) continue;
      poner(k, x, y);
    }
  }
  // rocas al pie de las montañas y las crestas, y en la costa del mar: pocas
  { const q = azar(999);
    for (let y = 120; y < MURALLA_Y - 10; y += 16) for (let x = 40; x < TW - 40; x += 16) {
      const u = q(), w = q(), t = sueloEn(x, y);
      if (t !== SUELO.TIERRA && t !== SUELO.PLAYA) continue;
      const pie = sueloEn(x, y - 16) === SUELO.ROCA, costa = x > 2800 && sueloEn(x + 24, y) === SUELO.AGUA;
      if (!(pie && u < 0.07) && !(costa && u < 0.05)) continue;
      if (!pisable(x - 8, y) || !pisable(x + 8, y) || !pisable(x, y + 6) || distCamino(x, y) < 18 || enSitio(x, y, 4) || !lejosDeLugares(x, y) || enReservado(x, y, 6) || duro(x, y, 24) || cosas.cerca(x, y, 20)) continue;
      poner(w < 0.4 ? 'roca' : 'rocaChica', x, y);
    }
  }

  // cada bioma con su color de árbol (la forma se queda: normal, ancho, alto o grande)
  const pinta = ([k, x, y]) => {
    const z = zonaDe(x, y).k, f = FORMA[k], c = f && ARBOLES_ZONA[z];
    if (k === 'rocaChica' && z === 'cementerio') return [['lapida', 'cruz', 'rota'][(x * 7 + y * 13) % 3], x, y]; // en el cementerio las piedras son lápidas
    if (z === 'ruinas' && k === 'poste') return [(x + y) % 2 ? 'pedestal' : 'pedestalRoto', x, y]; // en las ruinas los postes son pedestales
    if (z === 'ruinas' && k === 'cerca') return [['muro', 'muroMedio', 'muroBajo'][(x * 3 + y) % 3], x, y]; // y las cercas, muros caídos
    return c ? [c[f], x, y] : [k, x, y];
  };
  const final = objects.map(pinta);

  // ---------- el borde oeste: bosque cerrado ----------
  // Árboles desde el borde del mapa hasta 50 px más adentro del límite del bosque, a 18 px o más uno de otro, mezclando
  // especies: verdes oscuros con los de la bruma al norte y con los rosados en el cementerio. Se camina hasta la primera fila.
  { const b = azar(777), banda = rejilla();
    const MEZCLA = {bruma: ['brumaArbol', 'brumaAncho', 'brumaAlto', 'brumaGrande', 'brumaGrande2', 'arbol', 'arbolAlto', 'arbolGrande', 'arbolGrande2'],
      cementerio: ['rosa', 'rosaAncho', 'rosaAlto', 'rosaGrande', 'arbol', 'arbolAlto', 'arbolGrande', 'arbolGrande2']};
    for (let i = 0; i < 9000; i++) {
      const y = Math.round(150 + b() * (MURALLA_Y - 160)), x = Math.round(4 + b() * (bordeBosque(y) + 46)), w = b(), t = sueloEn(x, y);
      if (t !== SUELO.TIERRA && t !== SUELO.BOSQUE) continue;
      if (banda.cerca(x, y, 18) || duro(x, y, 18) || cosas.cerca(x, y, 24) || enSitio(x, y, 4) || !lejosDeLugares(x, y) || (t === SUELO.TIERRA && distCamino(x, y) < 20)) continue;
      const lista = MEZCLA[zonaDe(x, y).k] || MEZCLA.bruma;
      banda.pon(x, y); final.push([lista[Math.floor(w * lista.length)], x, y]);
    }
  }
  // adornos chicos de prototipo (arte de CrossCode): cambian algunos de cada bioma según el lugar, sin tocar el azar del armado
  for (let i = 0; i < final.length; i++) final[i] = flora(final[i]) || final[i];
  // los campamentos: su cerco con piezas del mismo mapa (lo que no cae en tierra firme o en un camino se salta)
  for (const c of CAMPOS) for (const [k, dx, dy] of c.cerco) { const x = c.x + dx, y = c.y + dy; if (firme(x, y) && distCamino(x, y) >= 14) final.push([k, x, y]); }
  final.push(['arbolViejo', 1384, 1850]); // el Árbol Viejo, hito de la Pradera, con el santuario a sus pies (lo dibuja plaza-arbol.js)
  // ---------- vetas de las armas de Remache (20 dic) ----------
  // Una pasada aparte al final, con su semilla, para no mover nada de lo de antes: calamina en las Ruinas, sanguina en el
  // Cementerio (brota con la luna roja) y vidrio alrededor de la Grieta de los Mundos. Nunca encima de otra cosa.
  { const r = azar(20261220), libre = (x, y) => !final.some(([, ox, oy]) => Math.abs(ox - x) < 24 && Math.abs(oy - y) < 20) && !recursos.some((o) => dist(o.x, o.y, x, y) < 56);
    const sirve = (x, y) => !zonaSegura(x, y) && firme(x, y) && distCamino(x, y) > 22 && !enSitio(x, y, 10) && lejosDeLugares(x, y) && x >= bordeBosque(y) + 70 && !enReservado(x, y, 16) && !duro(x, y, 22) && libre(x, y);
    const pon = (k, x, y) => recursos.push({id: 'n' + recursos.length, k, x, y, tier: zonaDe(x, y).tier});
    for (const [k, zona, n] of [['recCalamina', 'ruinas', 12], ['recSanguina', 'cementerio', 10]]) {
      let puestos = 0;
      for (let i = 0; i < 40000 && puestos < n; i++) {
        const x = 60 + Math.round(r() * (TW - 120)), y = 140 + Math.round(r() * (TH - 200));
        if (zonaDe(x, y).k === zona && sirve(x, y)) { pon(k, x, y); puestos++; }
      }
    }
    const G = DUNGEONS.find((d) => d.grieta); let puestos = 0;
    for (let i = 0; i < 20000 && puestos < 6; i++) { // un punto en el anillo de 60 a 230 px del portal (sin trigonometría: igual en todos lados)
      const x = G.x + Math.round((r() * 2 - 1) * 230), y = G.y + Math.round((r() * 2 - 1) * 230), dx = x - G.x, dy = y - G.y, d2 = dx * dx + dy * dy;
      if (d2 >= 3600 && d2 <= 52900 && sirve(x, y)) { pon('recVidrio', x, y); puestos++; }
    }
  }
  return {objects: final, recursos, fragmentos, ruinas, bruma};
}
const ARMADO = armar();
export const RECURSOS_TIERRAS = ARMADO.recursos;
export const FRAGMENTOS_TIERRAS = ARMADO.fragmentos;
export const BRUMA = ARMADO.bruma; // la capilla, la puerta, las linternas, los claros y las charcas de la ciénaga (el suelo los pinta)
export const RUINAS = ARMADO.ruinas; // dónde quedaron la torre, el arco, el borde, los patios de piedra (con su tipo: columnas, casa o foso) y las pozas (el suelo los pinta)
// El mapa en el formato de plaza-maps.mjs; `terreno` dice qué se pisa (agua, roca, lava, muralla y bosque no).
export const MAPA_TIERRAS = {
  name: 'Tierras Calladas', grass: 'claro', w: TW, h: TH, mundo: true,
  sand: [],
  spawn: [...SPAWN],
  exits: [{...PORTON, to: 'fragua', tx: 320, ty: 196, label: 'Fragua del Portón'}], // el portón vuelve a la fragua (y de ahí a la plaza)
  // más el taller de Remache, en el oeste de Las Afueras (donde estaba una banca)
  objects: [...ARMADO.objects.filter(([k, x, y]) => !TALLER_QUITA.some(([qk, qx, qy]) => qk === k && qx === x && qy === y)), ...TALLER_OBJETOS],
  itemSpots: [[1590, 2240], [1665, 2240], [1600, 2195]],
  terreno: pisable,
};
