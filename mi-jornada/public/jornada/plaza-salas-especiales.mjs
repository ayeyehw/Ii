// Las salas que no son pelea, armadas a mano para cada etapa: la bajada, el altar, el desafío, el trato, la jaula y la secreta.
// Reglas puras: con la misma semilla todos arman lo mismo. pieza: lo que se toca (el altar, el gong, la mesa de Cordial); cerca: lo que va pegado a
// ella; deco: el resto. Si la sala tiene puerta arriba, la pieza se corre a un costado con lo suyo. El arte sale de art/calabozo/especiales.py.
import {puertas} from './plaza-salas.mjs';
import {MUEBLES as DE_CRIPTA} from './plaza-salas-cripta.mjs';
import {MUEBLES as DE_FORTALEZA} from './plaza-salas-fortaleza.mjs';
import {MUEBLES_CAT} from './plaza-salas-catedral.mjs';
import {MUEBLES_INF} from './plaza-salas-infierno.mjs';

// de la hoja calabozo/especiales.png: [x, y, ancho, alto]
export const HOJA_ESP = {altC: [0, 0, 52, 42], altC1: [52, 0, 52, 42], altK1: [104, 0, 66, 59], altF1: [170, 0, 48, 56], gonC: [218, 0, 54, 53], cama: [0, 59, 52, 32], velador: [52, 59, 24, 30], tendal: [76, 59, 66, 41], altK: [142, 59, 66, 59], gonK: [208, 59, 48, 59], altF: [256, 59, 48, 56], gonF: [0, 118, 46, 46], canon: [46, 118, 42, 33], litera: [88, 118, 46, 49], mapa: [134, 118, 98, 44], saco: [232, 118, 49, 23], plano: [0, 167, 58, 41], osito: [58, 167, 20, 23], altI: [78, 167, 48, 48], altI1: [126, 167, 48, 48], gonI: [174, 167, 44, 38], cocinita: [218, 167, 42, 40], mecedora: [260, 167, 30, 37], retrato: [290, 167, 26, 32], pizarra: [0, 215, 34, 42], espejo: [34, 215, 39, 56], espejo1: [73, 215, 39, 56], cordial: [112, 215, 52, 55], cordial1: [164, 215, 52, 55], cordial2: [216, 215, 52, 55], cordial3: [268, 215, 52, 55], selloc: [0, 271, 88, 52], selloc1: [88, 271, 88, 52], sellok: [176, 271, 88, 52], sellok1: [0, 323, 88, 52], sellof: [88, 323, 88, 52], sellof1: [176, 323, 88, 52], selloi: [0, 375, 88, 52], selloi1: [88, 375, 88, 52]};
// lo que estorba al caminar, medido desde la esquina del dibujo
const CAJA = {altC: [1, 26, 50, 14], gonC: [1, 42, 52, 9], cama: [2, 14, 48, 16], velador: [1, 16, 22, 12], tendal: [2, 34, 62, 5], altK: [6, 44, 54, 13], gonK: [1, 49, 46, 8], altF: [1, 43, 46, 11], gonF: [1, 36, 44, 8], canon: [2, 19, 37, 12], litera: [1, 31, 44, 16],
  mapa: [1, 21, 96, 21], saco: [1, 12, 47, 9], plano: [1, 22, 56, 17], osito: [4, 15, 12, 6], altI: [9, 38, 30, 8], gonI: [1, 21, 42, 15], cocinita: [1, 24, 40, 14], mecedora: [3, 22, 24, 13], retrato: [0, 0, 1, 1], pizarra: [3, 31, 28, 9], espejo: [3, 45, 33, 9], cordial: [1, 41, 50, 12]};
export const MUEBLES_ESP = Object.fromEntries(Object.entries(CAJA).map(([k, caja]) => [k, {w: HOJA_ESP[k][2], h: HOJA_ESP[k][3], caja}]));
export const MUEBLES = {...DE_CRIPTA, ...DE_FORTALEZA, ...MUEBLES_CAT, ...MUEBLES_INF, ...MUEBLES_ESP};
const doble = (tipo, x, y) => [[tipo, x, y], [tipo, 384 - x - MUEBLES[tipo].w, y]]; // el mueble y su par del otro lado
const cuatro = (tipo, x, y, y2) => [...doble(tipo, x, y), ...doble(tipo, x, y2)];
const caja = (x, y) => [x, y, 'caja'], barril = (x, y) => [x, y, 'barril'];
const ABAJO = [[20, 148], [306, 148]], ARRIBA = [[20, 52], [306, 52]]; // pozos de lava del Infierno

export const ESPECIALES = {
  cripta: {
    entrada: {nom: 'La bajada', sello: 'c', deco: [...doble('sarcofago', 40, 66), ...cuatro('brasero', 112, 68, 152)], jarrones: [[44, 192], [58, 198], [74, 193], [340, 192], [325, 198]]},
    altar: {nom: 'La última vela', pieza: ['altC', 166, 64], cerca: doble('brasero', 138, 74), deco: doble('sarcofago', 52, 158), jarrones: [[44, 74], [58, 72], [50, 86], [340, 74], [326, 72], [334, 86]]},
    reto: {nom: 'El corro de calaveras', pieza: ['gonC', 165, 54], ruedo: 'c', deco: cuatro('brasero', 34, 62, 168)},
    trato: {nom: 'Té para dos', pieza: ['cordial', 166, 58], tapete: true, deco: [...doble('sarcofago', 50, 72), ...doble('brasero', 88, 160)], jarrones: [[44, 196], [58, 192], [340, 196]]},
    rescate: {nom: 'La jaula', deco: cuatro('brasero', 116, 68, 160), jarrones: [[44, 76], [340, 76], [44, 196], [340, 196]]},
    secreta: {nom: 'La pieza del Rey', deco: [['cama', 46, 70], ['velador', 102, 70], ['tendal', 270, 62], ...doble('brasero', 34, 160)], jarrones: [[300, 196], [314, 192]]},
  },
  catedral: {
    entrada: {nom: 'El pórtico', sello: 'k', deco: [...cuatro('velon', 116, 58, 152), ...doble('angel', 56, 24), ...doble('banca', 40, 162)]},
    altar: {nom: 'El cuenco', pieza: ['altK', 159, 50], cerca: doble('velon', 130, 64), deco: [...cuatro('banca', 62, 140, 172), ...doble('angel', 44, 24)]},
    reto: {nom: 'Toque de misa', pieza: ['gonK', 168, 50], ruedo: 'k', deco: cuatro('velon', 32, 62, 160)},
    trato: {nom: 'Té para dos', pieza: ['cordial', 166, 58], tapete: true, deco: [...doble('confe', 62, 16), ...doble('velon', 84, 156)]},
    rescate: {nom: 'La jaula', deco: [...cuatro('velon', 112, 60, 156), ...doble('angel', 56, 24)]},
    secreta: {nom: 'El otro lado del espejo', deco: [['espejo', 62, 60], ['velon', 112, 64], ['atril', 254, 72], ['pila', 288, 74], ['pila', 306, 80], ...doble('velon', 40, 154)]},
  },
  fortaleza: {
    entrada: {nom: 'El puesto de mando', sello: 'f', deco: [['mapa', 38, 64], ['canon', 300, 72], ['balas', 272, 84], ...doble('pendon', 150, 54), ...doble('saco', 44, 168)], jarrones: [caja(110, 194), caja(276, 194)]},
    altar: {nom: 'El último guardia', pieza: ['altF', 168, 52], cerca: doble('pendon', 140, 66), deco: [...doble('armero', 60, 66), ...doble('saco', 56, 166)]},
    reto: {nom: 'El blanco', pieza: ['gonF', 169, 60], ruedo: 'f', deco: cuatro('saco', 30, 64, 178)},
    trato: {nom: 'Té para dos', pieza: ['cordial', 166, 58], tapete: true, deco: [...doble('litera', 44, 60), ['canon', 40, 168], ['balas', 84, 180], ['armero', 306, 176]]},
    rescate: {nom: 'La jaula', deco: [...cuatro('saco', 30, 68, 176), ...doble('pendon', 104, 54)]},
    secreta: {nom: 'Debajo del casco', deco: [['plano', 60, 68], ['balas', 124, 88], ['litera', 268, 60], ['osito', 318, 84], ['pendon', 36, 60]], jarrones: [caja(44, 194), caja(58, 197), caja(340, 194)]},
  },
  infierno: {
    entrada: {nom: 'La recepción', sello: 'i', charcos: ABAJO, deco: [['pizarra', 112, 60], ['meson', 40, 66], ['colgadero', 238, 16], ...doble('lumbre', 146, 60), ['carbon', 326, 72], ['carbon', 304, 64]], jarrones: [caja(290, 92), barril(344, 104)]},
    altar: {nom: 'El postre', pieza: ['altI', 168, 58], cerca: doble('lumbre', 138, 78), charcos: ARRIBA, deco: [...doble('especiero', 88, 14), ...doble('meson', 48, 156), ...doble('taburete', 112, 172)]},
    reto: {nom: 'El plato de fondo', pieza: ['gonI', 170, 66], ruedo: 'i', charcos: [], deco: [...doble('lumbre', 32, 62), ...doble('colgadero', 84, 12)]},
    trato: {nom: 'Té para dos', pieza: ['cordial', 166, 58], tapete: true, charcos: ABAJO, deco: [...doble('especiero', 60, 14), ...doble('lumbre', 116, 62), ...doble('taburete', 100, 176)]},
    rescate: {nom: 'La jaula', charcos: ARRIBA, deco: [...cuatro('lumbre', 108, 64, 164)], jarrones: [caja(44, 194), caja(340, 194)]},
    secreta: {nom: 'La cocina de la abuela', charcos: [[306, 148]], deco: [['cocinita', 56, 68], ['especiero', 102, 14], ['taburete', 104, 94], ['retrato', 238, 12], ['mecedora', 262, 74], ['carbon', 34, 82], ['meson', 40, 160]], jarrones: [caja(338, 92)]},
  },
};
const ENTRAN = [[96, 100], [288, 100], [96, 186], [288, 186]]; // por dónde aparece la horda cuando la sala tiene una sola puerta
const toca = (a, b, m = 0) => a[0] - m < b[0] + b[2] && a[0] + a[2] + m > b[0] && a[1] - m < b[1] + b[3] && a[1] + a[3] + m > b[1];

// la Grieta junta pedazos de todas las etapas: el altar, el gong o la mesa de cualquiera, sin los muebles de al lado
const ORDEN = Object.keys(ESPECIALES), mezcla = (m, s) => { const P = ['altar', 'reto', 'trato'].includes(s.tipo) && ESPECIALES[ORDEN[((m.seed >>> 0) + s.id) % 4]][s.tipo]; return P && {nom: P.nom, pieza: P.pieza, ruedo: P.ruedo, tapete: P.tapete, deco: []}; };

export function vestirSalas(m) {
  const E = ESPECIALES[m.maz]; if (!E && m.maz !== 'grieta') return m;
  for (const s of m.salas) {
    if (s.hecha) continue; for (const k of ['deco', 'nom', 'pieza', 'toca', 'entran', 'sello', 'ruedo', 'tapete']) delete s[k]; const P = E ? E[s.tipo] : mezcla(m, s); if (!P) continue;
    const dx = P.pieza && puertas(m, s).n !== undefined ? (s.id % 2 ? 98 : -98) : 0;
    const pon = ([tipo, x, y], mas = 0) => { const M = MUEBLES[tipo], [a, b, w, h] = M.caja; return {tipo, x: x + mas, y, f: ((x + mas) * 7 + y * 3) % 4, alto: M.h, caja: [x + mas + a, y + b, w, h]}; };
    const pieza = P.pieza && pon(P.pieza, dx), grupo = pieza ? [pieza, ...(P.cerca || []).map((q) => pon(q, dx))] : [], ve = (q) => [q.x, q.y, MUEBLES[q.tipo].w, MUEBLES[q.tipo].h];
    const resto = P.deco.map((q) => pon(q)).filter((q) => !dx || !grupo.some((g) => toca(ve(g), ve(q), 2)));
    s.nom = P.nom; s.deco = [...grupo, ...resto]; s.pilares = []; for (const k of ['hoyos', 'muros', 'grietas', 'pinchos', 'troneras']) delete s[k];
    const libre = ([x, y], r) => !s.deco.some((q) => toca([x - r, y - r, r * 2, r * 2], q.caja));
    s.jarrones = (P.jarrones || []).filter((j) => libre(j, 8) && !(dx && grupo.some((g) => toca([j[0] - 7, j[1] - 14, 14, 16], ve(g))))).map((j) => [...j]); s.entran = ENTRAN.filter((p) => libre(p, 12));
    if (pieza) { s.pieza = pieza.tipo; s.toca = [pieza.x + MUEBLES[pieza.tipo].w / 2, pieza.caja[1] + pieza.caja[3] + 10]; }
    for (const k of ['sello', 'ruedo', 'tapete']) if (P[k]) s[k] = P[k];
    if (P.charcos) s.charcos = P.charcos.map(([x, y]) => ({x, y}));
  }
  return m;
}

// ---------- lo que hay escrito ----------
export const LEE = {
  cama: 'La cosieron con mucho cariño y muy poca piel.', velador: 'Una nota: "No despertar. Firma: el Rey."', tendal: 'La sábana de asustar. Se lava aparte.',
  espejo: 'No está tapado para que no te mires. Está tapado para que no salga.',
  mapa: 'Plan A: defender la puerta. Plan B: cerrar la puerta.', plano: 'Donde decía MOTOR alguien lo tachó y puso YO.', litera: 'Arriba duerme el valor. Abajo, el Cabo.', osito: 'Tiene una placa: SARGENTO.',
  pizarra: 'Plato del día: tú. Guarnición a elección.', cocinita: 'La tetera silba bajito, como para no molestar.', mecedora: 'Se mece sola. El tejido avanza.', retrato: 'La abuela Tizón. Nadie le devolvió nunca un plato.',
};
// Cordial junta latidos. Siempre pregunta antes, siempre sirve té y nunca tiene apuro.
export const CORDIAL = {
  nombre: 'Cordial',
  entra: {cripta: 'Pasa, siéntate. Aquí nadie tiene apuro.', catedral: 'Allá se pide perdón. Acá, lo que quieras.', fortaleza: 'El Cabo me debe dos latidos. Tú te ves más puntual.', infierno: 'No pruebes nada de esta cocina. Salvo mi té.', grieta: 'Aquí se mezcla todo. Menos el té.'},
  sangre: 'Qué latido más bonito. Te lo cuido.', olvido: '¿Un trato? ¿Cuál trato?', no: 'Sin rencores. El té se enfría. Yo no.', hecho: 'Ya tengo lo tuyo. Vuelve cuando te sobre algo.',
};
