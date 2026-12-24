// Salas de la Fortaleza hechas a mano. Se arman igual que las de la Cripta (ver plaza-salas-cripta.mjs), con dos piezas propias:
// levadizos: [x, y, w, h, ola], un tramo de foso que tapa un puente cuando entra esa oleada;
// rastrillos: [x, y, w, h, ola], barrotes que se hunden cuando entra esa oleada. Lo que está detrás se ve desde el principio.
import {ponerSala, repartirSalas} from './plaza-salas-cripta.mjs';
import {MUEBLES_ESP} from './plaza-muebles.mjs';

const d = (tipo, x, y) => ({tipo, x, y, f: 0}), barril = (x, y) => [x, y, 'barril'], caja = (x, y) => [x, y, 'caja'], j = (x, y) => [x, y, 'jarron'];
// de la hoja calabozo/fortaleza/cosas.png: [x, y, ancho, alto]; y lo que estorba al caminar, medido desde la esquina del dibujo
export const CUARTEL = {diana: [0, 24, 22, 24], armero: [23, 27, 30, 21], balas: [54, 31, 20, 17], pendon: [75, 17, 16, 31], balin: [92, 37, 12, 11], rastrillo: [105, 8, 16, 40], tabla: [122, 16, 32, 32]};
export const MUEBLES = {diana: {w: 22, h: 24, caja: [2, 14, 18, 9]}, armero: {w: 30, h: 21, caja: [1, 11, 28, 9]}, balas: {w: 20, h: 17, caja: [1, 7, 18, 9]}, pendon: {w: 16, h: 31, caja: [3, 23, 10, 7]}};
export const SALAS_FORTALEZA = {
  patio: {nom: 'Patio de tiro', // dos morteros al fondo y tres parapetos para avanzar a cubierto
    muros: [[80, 112, 48, 16], [256, 112, 48, 16], [168, 160, 48, 16]], deco: [d('diana', 60, 58), d('diana', 128, 58), d('diana', 234, 58), d('diana', 302, 58), d('armero', 36, 180), d('armero', 318, 180)], jarrones: [caja(100, 194), caja(284, 194), j(342, 76), j(42, 76)],
    e: [['A', 104, 98, 1], ['A', 280, 98, 1], ['a', 160, 96, 1], ['a', 224, 96, 1], ['D', 192, 116, 1], ['o', 70, 150, 2], ['o', 314, 150, 2], ['a', 104, 98, 2], ['D', 192, 116, 2], ['r', 280, 98, 2]]},
  foso: {nom: 'Puente levadizo', // un fortín rodeado de foso te bombardea hasta que baja los puentes y sale a pelear
    hoyos: [[112, 80, 160, 16], [112, 160, 160, 16], [112, 96, 32, 16], [112, 144, 32, 16], [240, 96, 32, 16], [240, 144, 32, 16]], levadizos: [[112, 112, 32, 32, 2], [240, 112, 32, 32, 2]],
    deco: [d('pendon', 150, 86), d('pendon', 218, 86), d('balas', 46, 180), d('armero', 316, 62)], jarrones: [caja(60, 78), caja(324, 192), j(44, 80), j(340, 188)],
    e: [['A', 176, 124, 1], ['A', 208, 140, 1], ['a', 192, 112, 1], ['z', 80, 100, 1], ['z', 304, 172, 1], ['o', 304, 100, 1], ['D', 158, 128, 2], ['D', 226, 128, 2], ['N', 192, 146, 2], ['r', 80, 172, 2], ['r', 304, 100, 2]]},
  polvorin: {nom: 'El polvorín', // barriles por todas partes: los bombazos del mortero también los encienden
    muros: [[144, 112, 16, 48], [224, 112, 16, 48]], deco: [d('balas', 182, 122), d('balas', 40, 60), d('balas', 324, 60), d('armero', 40, 182), d('armero', 314, 182)],
    jarrones: [barril(100, 92), barril(114, 98), barril(284, 92), barril(270, 98), barril(100, 178), barril(114, 172), barril(284, 178), barril(270, 172), barril(170, 104), barril(214, 104), barril(192, 172), caja(68, 82), caja(316, 82), caja(82, 194), caja(300, 194)],
    e: [['A', 66, 112, 1], ['k', 120, 136, 1], ['k', 264, 136, 1], ['z', 192, 96, 1], ['z', 316, 112, 1], ['b', 316, 166, 1], ['k', 66, 164, 2], ['k', 316, 164, 2], ['k', 192, 92, 2], ['D', 104, 136, 2], ['o', 280, 136, 2], ['A', 316, 112, 2]]},
  celdas: {nom: 'Las celdas', // cuatro calabozos con los presos a la vista: se abren de a dos
    muros: [[96, 48, 16, 64], [272, 48, 16, 64], [96, 160, 16, 64], [272, 160, 16, 64]], rastrillos: [[16, 96, 80, 16, 2], [288, 96, 80, 16, 3], [16, 160, 80, 16, 3], [288, 160, 80, 16, 2]],
    deco: [d('armero', 124, 60), d('armero', 230, 60), d('pendon', 128, 170), d('pendon', 240, 170)], jarrones: [j(150, 194), j(234, 194), caja(40, 76), caja(344, 194)],
    e: [['D', 160, 124, 1], ['N', 192, 104, 1], ['e', 224, 124, 1], ['a', 192, 128, 1], ['z', 60, 78, 2], ['z', 78, 84, 2], ['r', 40, 88, 2], ['z', 324, 194, 2], ['r', 306, 190, 2], ['z', 308, 78, 3], ['b', 330, 82, 3], ['o', 60, 192, 3], ['z', 80, 196, 3]]},
  cuadra: {nom: 'El dormitorio', // ocho literas y un corneta: mientras toque, se van levantando
    deco: [d('litera1', 40, 56), d('litera', 104, 56), d('litera2', 234, 56), d('litera', 298, 56), d('litera', 40, 134), d('litera2', 104, 134), d('litera1', 234, 134), d('litera', 298, 134), d('osito', 88, 82)], jarrones: [caja(192, 76), j(96, 198), j(290, 198)],
    e: [['N', 192, 100, 1], ['z', 127, 114, 1], ['z', 257, 114, 1], ['a', 63, 114, 1], ['a', 321, 114, 1], ['z', 127, 194, 2], ['z', 257, 194, 2], ['r', 63, 194, 2], ['o', 321, 194, 2], ['D', 170, 150, 3], ['e', 214, 150, 3], ['r', 127, 114, 3]]},
  bateria: {nom: 'La batería', // cuatro cañones que barren su línea: disparan solos al que se quede ahí, y si les pegas, cuando tú quieras
    deco: [d('canon', 32, 58), d('canon', 32, 146), {...d('canon', 310, 80), izq: true}, {...d('canon', 310, 168), izq: true}, d('balas', 34, 96), d('balas', 330, 60), d('pendon', 150, 48), d('pendon', 218, 48)], jarrones: [barril(236, 92), barril(148, 200), caja(44, 194), caja(340, 158)],
    e: [['z', 150, 90, 1], ['z', 220, 112, 1], ['a', 280, 90, 1], ['a', 110, 178, 1], ['o', 192, 176, 1], ['D', 170, 106, 2], ['r', 270, 176, 2], ['z', 236, 200, 2], ['e', 120, 110, 2], ['a', 280, 150, 2], ['z', 130, 150, 2]]},
  marcial: {nom: 'Paso marcial', // cuatro filas de púas que suben al compás: uno, dos. Ellos también las pisan
    pinchos: [64, 80, 96, 112, 128, 144, 160, 176].flatMap((y) => [[96, y, 0], [112, y, 1], [256, y, 1], [272, y, 0]]), deco: [d('pendon', 150, 54), d('pendon', 218, 54), d('armero', 40, 60), d('armero', 314, 60), d('saco', 34, 168), d('saco', 301, 168)], jarrones: [j(44, 198), j(340, 198), caja(150, 196), caja(236, 196)],
    e: [['D', 192, 104, 1], ['z', 164, 118, 1], ['z', 220, 118, 1], ['a', 60, 104, 1], ['a', 324, 104, 1], ['o', 192, 160, 2], ['a', 62, 160, 2], ['a', 322, 160, 2], ['r', 160, 176, 2], ['r', 224, 88, 2], ['N', 192, 92, 3], ['e', 224, 160, 3]]},
  trinchera: {nom: 'La trinchera', // dos líneas de sacos: los de atrás apuntan largo y hay que cruzar de cubierta en cubierta
    deco: [d('saco', 62, 82), d('saco', 112, 82), d('saco', 223, 82), d('saco', 273, 82), d('saco', 34, 144), d('saco', 112, 152), d('saco', 223, 152), d('saco', 301, 144), d('balas', 182, 60)], jarrones: [barril(84, 126), barril(300, 126), caja(340, 76), caja(44, 76), caja(340, 196), j(44, 196)],
    e: [['f', 88, 78, 1], ['A', 296, 78, 1], ['z', 140, 122, 1], ['z', 244, 122, 1], ['o', 60, 128, 1], ['a', 150, 76, 2], ['a', 236, 76, 2], ['b', 60, 186, 2], ['b', 324, 186, 2], ['f', 296, 78, 2], ['D', 192, 100, 3], ['r', 150, 190, 3]]},
  torres: {nom: 'Las cuatro torres', // cada esquina es una torre con su foso y su tirador; los puentes bajan de a dos
    hoyos: [[16, 96, 32, 16], [80, 96, 32, 16], [96, 48, 16, 48], [272, 96, 32, 16], [336, 96, 32, 16], [272, 48, 16, 48], [16, 160, 32, 16], [80, 160, 32, 16], [96, 176, 16, 48], [272, 160, 32, 16], [336, 160, 32, 16], [272, 176, 16, 48]],
    levadizos: [[48, 96, 32, 16, 2], [304, 160, 32, 16, 2], [304, 96, 32, 16, 3], [48, 160, 32, 16, 3]], deco: [d('pendon', 34, 56), d('pendon', 334, 56), d('balas', 34, 184), d('balas', 330, 184)], jarrones: [caja(150, 76), caja(234, 76), caja(150, 196), caja(234, 196)],
    e: [['a', 72, 80, 1], ['A', 312, 192, 1], ['z', 160, 104, 1], ['z', 224, 104, 1], ['z', 160, 164, 1], ['o', 224, 164, 1], ['a', 312, 80, 2], ['A', 72, 192, 2], ['D', 150, 118, 2], ['r', 234, 118, 2], ['e', 192, 100, 3], ['r', 150, 160, 3]]},
  estado: {nom: 'El estado mayor', // mapas, planos y velas: las mesas tapan los tiros y los oficiales pelean desde atrás
    deco: [d('mapa', 48, 62), d('plano', 262, 64), d('plano', 64, 146), d('mapa', 238, 142), d('pizarra', 212, 52)], jarrones: [caja(44, 194), caja(340, 196), caja(340, 90), j(44, 126)],
    e: [['N', 176, 88, 1], ['D', 176, 108, 1], ['a', 97, 118, 1], ['a', 290, 118, 1], ['z', 150, 170, 1], ['f', 92, 196, 2], ['f', 290, 196, 2], ['o', 192, 100, 2], ['e', 150, 128, 2], ['z', 214, 176, 2], ['r', 330, 128, 2]]},
  muralla: {nom: 'La muralla', elite: true, // las troneras barren el paso; las almenas son el único respiro
    muros: [[64, 112, 48, 16], [272, 112, 48, 16], [144, 144, 32, 16], [208, 144, 32, 16]], troneras: [80, 128, 240, 288], deco: [d('pendon', 36, 60), d('pendon', 332, 60), d('balas', 38, 182), d('balas', 326, 182)], jarrones: [caja(64, 196), caja(320, 196)],
    e: [['d', 192, 124, 1], ['D', 160, 116, 1], ['a', 88, 98, 1], ['a', 296, 98, 1], ['A', 316, 150, 1], ['N', 192, 92, 2], ['D', 224, 116, 2], ['o', 66, 150, 2], ['e', 316, 168, 2]]},
};
const DE_AQUI = {...MUEBLES, ...MUEBLES_ESP};
export const ponerFortaleza = (s, k, o) => ponerSala(s, k, {...o, tabla: SALAS_FORTALEZA, muebles: DE_AQUI});
export const salasFortaleza = (m, base, n) => repartirSalas(m, base, n, {tabla: SALAS_FORTALEZA, muebles: DE_AQUI, elite: 'muralla', sal: 5573});
