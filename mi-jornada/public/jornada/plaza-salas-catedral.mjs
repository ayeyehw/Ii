// Salas de la Catedral hechas a mano, y su regla: aquí manda la luz. El que está parado en la luz de un vitral (o de unas velas prendidas)
// pega más fuerte y tira más rápido, seas tú o sean ellos. No se avisa en pantalla: se ve en el color que te cae encima.
// Se arman igual que las de la Cripta (ver plaza-salas-cripta.mjs). Lo propio: tema (el fondo), luz ('camina' o 'velas') y hoyo (el abismo del medio).
import {ponerSala, repartirSalas} from './plaza-salas-cripta.mjs';
import {MUEBLES_ESP} from './plaza-muebles.mjs';

// de la hoja calabozo/catedral/muebles.png: [x, y, ancho, alto]; caja: lo que estorba al caminar, medido desde la esquina del dibujo
export const HOJA_CAT = {banca: [0, 0, 48, 30], velon: [48, 0, 21, 40], velon1: [69, 0, 21, 40], velon2: [90, 0, 21, 40], velonx: [111, 0, 21, 40], confe: [132, 0, 44, 57], confe1: [176, 0, 44, 57], confe2: [0, 57, 44, 57], estante: [44, 57, 50, 47], estante2: [94, 57, 50, 47], atril: [144, 57, 24, 33], campanon: [168, 57, 58, 49], organo: [0, 114, 66, 64], angel: [66, 114, 28, 50], rota: [94, 114, 40, 39], pila: [134, 114, 21, 21]};
export const MUEBLES_CAT = {banca: {w: 48, h: 30, caja: [1, 14, 46, 14]}, velon: {w: 21, h: 40, caja: [6, 31, 9, 7]}, confe: {w: 44, h: 57, caja: [1, 40, 42, 15]}, estante: {w: 50, h: 47, caja: [1, 28, 48, 17]}, estante2: {w: 50, h: 47, caja: [1, 28, 48, 17]},
  atril: {w: 24, h: 33, caja: [7, 24, 10, 7]}, campanon: {w: 58, h: 49, caja: [6, 28, 48, 18]}, organo: {w: 66, h: 64, caja: [1, 44, 64, 18]}, angel: {w: 28, h: 50, caja: [3, 38, 22, 10]}, rota: {w: 40, h: 39, caja: [2, 26, 35, 11]}, pila: {w: 21, h: 21, caja: [3, 12, 14, 7]}};
const d = (tipo, x, y) => ({tipo, x, y, f: (x * 7 + y * 3) % 3});
// e: [monstruo, x, y, oleada]
export const SALAS_CATEDRAL = {
  misa: {nom: 'La última misa', tema: 'nave', // cuatro bancas para cubrirse; el monaguillo dirige desde el frente y las columnas del pasillo no son columnas
    deco: [d('banca', 44, 84), d('banca', 98, 84), d('banca', 238, 84), d('banca', 292, 84), d('banca', 44, 152), d('banca', 98, 152), d('banca', 238, 152), d('banca', 292, 152), d('angel', 62, 22), d('angel', 294, 22)],
    e: [['M', 192, 88, 1], ['P', 164, 108, 1], ['P', 220, 108, 1], ['V', 192, 118, 1], ['c', 72, 132, 1], ['O', 150, 76, 2], ['P', 164, 168, 2], ['P', 220, 168, 2], ['V', 312, 132, 2]]},
  confesion: {nom: 'La confesión', tema: 'nave', // dos confesionarios contra el muro: alguien espera adentro
    deco: [d('confe', 74, 14), d('confe', 266, 14), d('banca', 72, 146), d('banca', 264, 146), d('velon', 128, 32), d('velon', 235, 32)],
    e: [['c', 96, 118, 1], ['P', 150, 112, 1], ['P', 234, 112, 1], ['V', 192, 158, 1], ['V', 96, 80, 2], ['c', 288, 80, 2], ['P', 192, 96, 2], ['O', 96, 80, 3], ['V', 288, 80, 3]]},
  vitral: {nom: 'Un solo vitral', tema: 'vigilia', luz: 'camina', // a oscuras, con un único rayo que cambia de ventana: todos quieren estar ahí
    pilares: [[110, 176], [274, 176]], deco: [d('atril', 180, 62), d('pila', 36, 60), d('pila', 326, 60), d('pila', 160, 72)],
    e: [['V', 120, 104, 1], ['V', 264, 104, 1], ['P', 80, 150, 1], ['P', 304, 150, 1], ['c', 192, 118, 1], ['O', 192, 160, 2], ['P', 150, 130, 2], ['V', 234, 130, 2], ['c', 320, 90, 2]]},
  biblioteca: {nom: 'La biblioteca', tema: 'biblioteca', // cuatro libreros y pasillos largos: el tiro limpio es a lo largo
    deco: [d('estante', 58, 66), d('estante2', 108, 66), d('estante2', 226, 66), d('estante', 276, 66), d('estante2', 58, 136), d('estante', 108, 136), d('estante', 226, 136), d('estante2', 276, 136), d('pila', 32, 56), d('pila', 331, 182), d('pila', 30, 180)],
    e: [['c', 84, 132, 1], ['c', 300, 132, 1], ['V', 192, 104, 1], ['P', 150, 132, 1], ['P', 234, 132, 1], ['O', 192, 90, 2], ['V', 60, 80, 2], ['P', 320, 80, 2], ['c', 192, 160, 2]]},
  campana: {nom: 'La campana caída', tema: 'campanario', centro: true, campanas: 2, // la grande se vino abajo; las otras dos todavía suenan, y ella también si le pegas
    pilares: [[96, 112], [288, 172]], deco: [d('campanon', 163, 98)],
    e: [['M', 192, 88, 1], ['P', 130, 160, 1], ['P', 254, 104, 1], ['V', 300, 100, 1], ['V', 76, 168, 1], ['O', 128, 90, 2], ['c', 320, 90, 2], ['P', 192, 176, 2], ['c', 60, 92, 2]]},
  coro: {nom: 'El coro', tema: 'vitrales', // el órgano toca solo y suelta sus notas; el coro responde desde el otro lado
    deco: [d('organo', 40, 8), d('banca', 58, 146), d('banca', 116, 146), d('velon', 112, 30)],
    e: [['c', 286, 84, 1], ['c', 312, 172, 1], ['V', 240, 108, 1], ['P', 250, 168, 1], ['P', 150, 100, 1], ['O', 300, 118, 2], ['V', 72, 92, 2], ['c', 322, 96, 2], ['P', 224, 132, 2]]},
  derrumbe: {nom: 'El derrumbe', tema: 'abismo', centro: true, hoyo: true, // el piso cedió: se pelea dando la vuelta, con las columnas rotas de parapeto
    deco: [d('rota', 78, 66), d('rota', 266, 66), d('rota', 78, 150), d('rota', 266, 150), d('angel', 30, 22)],
    e: [['O', 192, 88, 1], ['P', 128, 96, 1], ['P', 256, 96, 1], ['V', 64, 126, 1], ['V', 320, 126, 1], ['c', 60, 184, 2], ['c', 326, 184, 2], ['P', 140, 184, 2], ['P', 244, 184, 2]]},
  vigilia: {nom: 'La vigilia', tema: 'vigilia', luz: 'velas', // solo alumbran cinco candelabros: sus tiros los apagan y tus golpes los prenden
    deco: [d('velon', 70, 64), d('velon', 181, 74), d('velon', 293, 64), d('velon', 70, 152), d('velon', 293, 152)],
    e: [['P', 120, 104, 1], ['P', 264, 104, 1], ['c', 80, 122, 1], ['c', 304, 122, 1], ['V', 192, 140, 1], ['V', 130, 170, 2], ['O', 250, 88, 2], ['P', 192, 164, 2], ['c', 320, 182, 2]]},
  espejos: {nom: 'Los espejos', tema: 'nave', // seis espejos a medio tapar: de ahí sale más gente de la que entró
    deco: [d('espejo', 48, 18), d('espejo', 102, 18), d('espejo', 243, 18), d('espejo', 297, 18), d('espejo', 60, 116), d('espejo', 285, 116), d('velon', 150, 34), d('velon', 213, 34)],
    e: [['V', 68, 86, 1], ['V', 316, 86, 1], ['P', 122, 90, 1], ['P', 262, 90, 1], ['c', 192, 100, 1], ['O', 192, 96, 2], ['P', 80, 188, 2], ['P', 304, 188, 2], ['c', 122, 88, 2], ['c', 262, 88, 2]]},
  lectura: {nom: 'La última página', tema: 'biblioteca', luz: 'velas', // la biblioteca de noche: solo se lee, y se pelea, al lado de una vela
    deco: [d('estante', 48, 66), d('estante2', 286, 66), d('estante2', 48, 138), d('estante', 286, 138), d('velon', 118, 56), d('velon', 245, 56), d('velon', 118, 148), d('velon', 245, 148), d('atril', 150, 70), d('pila', 214, 74), d('pila', 100, 180)],
    e: [['V', 192, 90, 1], ['P', 150, 124, 1], ['P', 234, 124, 1], ['c', 72, 128, 1], ['c', 312, 128, 1], ['O', 192, 88, 2], ['V', 72, 194, 2], ['P', 192, 172, 2], ['c', 312, 194, 2]]},
  consagracion: {nom: 'La consagración', tema: 'nave', elite: true, // el ojo mayor entre cuatro candelabros y dos ángeles que miran para otro lado
    deco: [d('velon', 106, 62), d('velon', 257, 62), d('velon', 106, 152), d('velon', 257, 152), d('angel', 40, 22), d('angel', 316, 22), d('atril', 180, 56)],
    e: [['O', 192, 112, 1], ['V', 146, 118, 1], ['V', 238, 118, 1], ['M', 72, 96, 1], ['P', 312, 100, 1], ['P', 72, 170, 2], ['c', 312, 172, 2], ['P', 192, 164, 2], ['O', 192, 110, 2]]},
};
export const salasCatedral = (m, base, n) => repartirSalas(m, base, n, {tabla: SALAS_CATEDRAL, muebles: {...MUEBLES_CAT, ...MUEBLES_ESP}, elite: 'consagracion', sal: 3907});

// ---------- la luz ----------
export const LUZ = {pega: 1.3, tira: 1.22, vela: 44, paso: 5600, cruza: 800, ancho: 17, desde: 52, hasta: 148, cae: 0.42, notas: 5200};
const VENTANAS = {nave: [2, 4, 6], vitrales: [1, 2, 3, 4, 5, 6, 7], abismo: [0, 1, 3, 5, 7, 8]}; // qué arcos del muro (cada 48 px) tienen vitral
const VUELTA = [2, 5, 3, 6, 1, 4]; // por dónde camina el rayo solitario
export const enHaz = (i, x, y) => y > LUZ.desde && y < LUZ.hasta && Math.abs(x - i * 48 - (y - 48) * LUZ.cae) < LUZ.ancho;
// haces encendidos ahora: [ventana, fuerza de 0 a 1]. t: ms desde que se cerró la sala
export function haces(s, t = 0) {
  if (s?.luz === 'camina') { const n = Math.floor(Math.max(0, t) / LUZ.paso), e = Math.max(0, t) % LUZ.paso, k = Math.min(1, e / LUZ.cruza), l = [[VUELTA[n % VUELTA.length], n ? k : 1]]; if (n && k < 1) l.push([VUELTA[(n - 1) % VUELTA.length], 1 - k]); return l; }
  return (VENTANAS[s?.tema] || []).map((i) => [i, 1]);
}
// ¿hay luz ahí? devuelve de qué ventana (0 a 8), 'vela' o null. velas: los candelabros prendidos como [x, y]
export function luzEn(s, x, y, t = 0, velas = []) {
  for (const [i, k] of haces(s, t)) if (k > 0.5 && enHaz(i, x, y)) return i;
  return velas.some(([a, b]) => Math.hypot(x - a, (y - b) * 1.25) < LUZ.vela) ? 'vela' : null;
}
