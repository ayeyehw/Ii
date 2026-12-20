// El taller de Remache: un robot armero que vive en el oeste de Las Afueras (Tierras Calladas), junto a la cerca.
// Aquí vive la forma del taller (piso, adornos con su pie y lo que choca), la misión "El trato de Remache",
// sus diálogos y lo que imprime después. El dibujo está en plaza-remache.js; el servidor guarda la misión en el perfil.

// ---------- el lugar ----------
export const PISO = {x: 1415, y: 2209, w: 140, h: 86}; // tierra apisonada con lajas, en los tonos del camino
export const REMACHE = {x: 1479, y: 2248};              // los pies del robot, entre su mesa y la impresora
export const IMPRESORA = {x: 1516, y: 2248};
// [clave, x, y (el pie)]: se suman a los objetos de las Tierras (los dibuja plaza-remache.js)
export const TALLER_OBJETOS = [
  ['rmMesa', 1446, 2246], ['rmRobot', REMACHE.x, REMACHE.y], ['rmImpresora', IMPRESORA.x, IMPRESORA.y],
  ['rmPoste', 1547, 2254], ['rmFarolito', 1556, 2226],
  ['rmCajas', 1434, 2284], ['rmCajaMin', 1503, 2287], ['rmBarril', 1535, 2283], ['rmChatarra', 1480, 2289], ['rmTanques', 1554, 2281],
  ['rmPiedra', 1456, 2296], // la piedra donde termina su cable (la midió tres veces)
];
// lo que había antes donde ahora está el taller
export const TALLER_QUITA = [['banca', 1490, 2230]];
// [ancho, alto, ancho de la base que choca, alto de la base que choca], como SPRITES de plaza-maps
export const SPRITES_TALLER = {
  rmMesa: [52, 44, 36, 8], rmRobot: [24, 24, 12, 5], rmImpresora: [52, 64, 32, 10], rmPoste: [12, 36, 8, 4], rmFarolito: [6, 32, 4, 3],
  rmCajas: [34, 30, 30, 9], rmCajaMin: [18, 24, 16, 6], rmBarril: [14, 19, 12, 5], rmChatarra: [26, 14, 22, 5], rmTanques: [20, 20, 18, 6], rmPiedra: [23, 23, 20, 8],
};
// el cable del poste al robot (por el piso) y la guirnalda de luces entre los faroles
export const CABLE = [[1545, 2250], [1530, 2258], [1506, 2257], [1488, 2251], [1479, 2247]];
export const GUIRNALDA = [[1404, 2188], [1556, 2198]];
export const CORREA = 46; // hasta dónde lo deja ir el cable (px desde sus pies)

// ---------- la misión: El trato de Remache ----------
// Tres hojas del plano se las llevó el viento; tú las traes con el material y él imprime su primer prototipo para ti.
export const HOJAS = [
  {id: 'h1', x: 1660, y: 1356, donde: 'el Cruce de los Vientos', txt: 'Hoja 1 de 3. El cañón, de perfil. Alguien dibujó una carita en la boca del cañón y después la tachó.'},
  {id: 'h2', x: 1948, y: 1000, donde: 'el Paso del Humo', txt: 'Hoja 2 de 3. El cristal, por dentro. Hay una nota al margen: "no mirar el foco". Hay otra abajo: "lo miré".'},
  {id: 'h3', x: 2412, y: 1352, donde: 'un patio de las Ruinas Hundidas', txt: 'Hoja 3 de 3. La empuñadura. Medidas exactas para una mano humana. Las cinco medidas tienen un signo de pregunta.'},
];
export const ENTREGA = {calamina: 4, cobre: 3, cristal: 1}; // lo que pide, además de las hojas
export const PREMIO = 'rm_prototipo';                    // el Prototipo R-1: el primer arma que imprime
// en qué va la misión: nada → trato (buscando) → listo (entregó y recibió el R-1)
export const ETAPAS_TRATO = ['nada', 'trato', 'listo'];
export const RADIO_HOJA = 14;

// ---------- lo que imprime después ----------
// Las armas de fuego de Remache no usan pólvora: un cristal adentro refleja la energía del tirador y la suelta como disparo.
export const RECETAS_REMACHE = [
  {tpl: 'rm_pistola', pide: {calamina: 6, cobre: 4, cristal: 1}, monedas: 30},
  {tpl: 'rm_escopeta', pide: {sanguina: 4, calamina: 6, mineral: 4}, monedas: 60},
  {tpl: 'rm_fusil', pide: {vidrio_grieta: 3, sanguina: 2, plata: 4}, monedas: 110},
];

// todo lo que Remache cuenta en tu mochila (para el trato y las recetas)
export const MATS_REMACHE = [...new Set([...Object.keys(ENTREGA), ...RECETAS_REMACHE.flatMap((r) => Object.keys(r.pide))])];

// ---------- lo que dice ----------
// Habla como una máquina que aprendió a ser amable leyendo manuales. Cada lista se recorre en orden y vuelve al principio.
export const DICE = {
  conocer: [
    'Ah. Un humano. Bien. Los humanos tienen piernas que funcionan.',
    'Me llamo Remache. Me armaron con lo que sobró de otra cosa. No sé de qué. No pregunto.',
    'Calculé 4.812 maneras de deshacer a las bestias de las Tierras. La mejor cabe en una mano.',
    'Problema: mi cable llega hasta esa piedra. La medí. Tres veces.',
    'El viento se llevó tres hojas de mi plano. Una al cruce, otra al humo, otra a las ruinas. El viento no devuelve nada.',
    'Trato: tú traes las hojas y el material. Yo imprimo. El primer prototipo es tuyo. Gratis. No lo digas en voz alta.',
  ],
  buscando: [
    'Hojas: {h} de 3. Material: {m}. No te apuro. Mi batería sí, pero yo no.',
    'Calamina verde, de las ruinas. Cobre, de cualquier lado. Un cristal callado, que no hable. Ese es el pedido.',
    'Si tu mascota olfatea papel viejo, sigue a tu mascota. Tiene mejor nariz que mis sensores.',
    'Mientras no estabas conté las lajas del piso. Son 31. Ayer eran 31. Me tranquiliza.',
  ],
  falta: 'Falta {f}. No es un reproche. Es un inventario.',
  entrega: [
    'Tres hojas. El material completo. Bien. Esto es lo que se siente cuando algo sale bien. Creo.',
    'Imprimiendo. No mires el láser. Bueno, míralo, es bonito.',
    'Prototipo R-1. El cristal de adentro refleja tu energía y la escupe hacia adelante. No patea. Lo diseñé para que no pateara.',
    'Es tuyo. Si se rompe, tráelo. Si te rompes tú, eso ya no es mi área.',
  ],
  despues: [
    'Con las hojas completas puedo imprimir más. Tráeme material y te hago lo que pidas. Lo que pidas de esta lista.',
    'La sanguina brilla solo con luna roja. Es tímida. Como yo, pero roja.',
    'El vidrio de la grieta cambia de color cuando no lo miras. Lo sé porque no lo miré. Fue difícil.',
    'Ningún arma mía patea. Las bestias no te dan tiempo para acomodarte el hombro.',
    'A veces miro el camino hasta la plaza. Es lindo. Mi cable no está de acuerdo.',
  ],
  sinMaterial: 'Para esa me falta {f}. Yo espero. Esperar es lo único que hago sin consumir batería.',
  imprime: 'Imprimiendo {n}. Sale caliente. No la toques por la parte que brilla.',
  hoja: 'Una hoja del plano de Remache. Está seca, como si el viento la hubiera cuidado.',
};
// cada cuántos pasos de la conversación cambia la frase (lo maneja el cliente)
export const DICE_ESPERA = 0;

// Qué le falta a alguien para cerrar el trato, en palabras ("2 calamina y 1 cristal callado").
const NOMBRES = {calamina: 'calamina', cobre: 'cobre', cristal: 'cristal callado', sanguina: 'sanguina', vidrio_grieta: 'vidrio de grieta', mineral: 'hierro', plata: 'plata'};
export function falta(pide, tiene) {
  const f = [];
  for (const [k, n] of Object.entries(pide)) { const d = n - (tiene[k] || 0); if (d > 0) f.push(`${d} ${NOMBRES[k] || k}`); }
  return f.length ? f.length === 1 ? f[0] : f.slice(0, -1).join(', ') + ' y ' + f.at(-1) : '';
}
// El estado limpio del trato en el perfil: {e: etapa, h: [ids de hojas encontradas]}
export function tratoOk(t) {
  const e = ETAPAS_TRATO.includes(t?.e) ? t.e : 'nada';
  const h = Array.isArray(t?.h) ? [...new Set(t.h.filter((id) => HOJAS.some((o) => o.id === id)))] : [];
  return {e, h: e === 'nada' ? [] : h};
}
export const hojaCerca = (x, y, h) => (x - h.x) * (x - h.x) + (y - h.y) * (y - h.y) <= RADIO_HOJA * RADIO_HOJA;
export const cercaDeRemache = (x, y, r = 34) => (x - REMACHE.x) * (x - REMACHE.x) + (y - REMACHE.y - 8) * (y - REMACHE.y - 8) <= r * r;
