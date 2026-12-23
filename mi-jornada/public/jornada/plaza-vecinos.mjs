// Los ocho vecinos que se perdieron en el calabozo. Cada uno espera encerrado en un piso fijo; al rescatarlo vuelve a la
// Plaza, abre su puesto y enciende su farol. Cada puesto recibe un objeto que antes sobraba en la mochila.
import {etapaDe, generarPiso} from './plaza-descenso.mjs';
import {TEMPLATES} from './plaza-catalog.mjs';

// etapa y n: el piso donde está. pide: [plantillas que acepta, cuántas]. da: lo que te llevas a la próxima bajada.
export const PERDIDOS = [
  {id: 'pan', nombre: 'Doña Miga', look: 37, etapa: 0, n: 2, x: 80, pide: [['trigo'], 3], nom: 'Pan de la casa', da: 'Un corazón más en tu próxima bajada.',
    preso: 'Conté las piedras del techo. Son 212. Ninguna es pan.', libre: 'Se me va a quemar el horno. Lo dejé prendido hace un mes.', saludo: 'Del horno mejor no hablemos.'},
  {id: 'botas', nombre: 'Taco', look: 28, etapa: 0, n: 3, x: 208, pide: [['bota_vieja'], 1], nom: 'Botas arregladas', da: 'Ruedas más lejos en tu próxima bajada.',
    preso: 'Me quitaron un zapato. Uno. Eso es lo que más me ofende.', libre: 'Camina tú adelante. Yo voy en calcetín.', saludo: 'Zapato solo también se arregla.'},
  {id: 'sopa', nombre: 'Cucharón', look: 33, etapa: 1, n: 2, x: 144, pide: [['pez'], 2], nom: 'Sopa para el camino', da: 'Medio corazón al llegar a cada piso de tu próxima bajada.',
    preso: 'Querían que cocinara para la jefa. Le faltaba sal y se lo dije.', libre: 'Me llevo la olla. No es robo, es rescate.', saludo: 'Hoy hay sopa. Ayer también. Mañana ya veremos.'},
  {id: 'musica', nombre: 'Corchea', look: 17, etapa: 1, n: 3, x: 448, pide: [['rosa'], 1], nom: 'Una marcha', da: 'Caminas más rápido en tu próxima bajada.',
    preso: 'Este eco es buenísimo. Lo único bueno, eso sí.', libre: 'Compuse algo aquí adentro. Es triste, pero se baila.', saludo: 'Toco lo que quieras, menos lo que me pidas.'},
  {id: 'frascos', nombre: 'Azafrán', look: 38, etapa: 2, n: 2, x: 272, pide: [['pocion_roja', 'pocion_verde', 'pocion_azul'], 2], nom: 'Frasco hirviendo', da: 'Llegas a cada piso con el especial cargado en tu próxima bajada.',
    preso: 'Mezclé la humedad con el óxido. Ahora la pared me contesta.', libre: 'Si brillo en la oscuridad, no me digas.', saludo: 'No lo huelas. En serio.'},
  {id: 'llaves', nombre: 'Ganzúa', look: 12, etapa: 2, n: 3, x: 576, pide: [['llave_bronce', 'cofre_viejo'], 1], nom: 'Abrir un cofre viejo', da: 'Eliges uno de los tres premios de adentro.',
    preso: 'Abro cualquier puerta. Sí, menos esta. Ríete tranquilo.', libre: 'Que conste que ya casi la abría.', saludo: 'Tú pones la llave o el cofre. Del resto me encargo yo.'},
  {id: 'cometas', nombre: 'Volantín', look: 31, etapa: 3, n: 2, x: 512, pide: [['estrella'], 1], nom: 'Una cometa que mira', da: 'Ves el mapa entero de cada piso en tu próxima bajada.',
    preso: 'Aquí no corre viento. Lo peor de estar preso es eso.', libre: 'Dime que arriba sigue habiendo cielo.', saludo: 'Lo ve todo desde arriba. No cuenta todo lo que ve.'},
  {id: 'chatarra', nombre: 'Perno', look: 18, etapa: 3, n: 3, x: 640, pide: null, nom: 'Cambiar materiales', da: 'Tus materiales de sobra por otros mejores.',
    preso: 'La jaula es de buen fierro. Me la quiero llevar.', libre: 'Ayúdame con la jaula. No la voy a dejar botada.', saludo: 'Nada es basura. Tú tampoco.'},
];
export const PUESTO_Y = 262; // el pie de los ocho puestos en la Plaza
export const perdido = (id) => PERDIDOS.find((v) => v.id === id) || null;
// Los que te dan algo para la próxima bajada (los otros dos entregan en el momento).
export const VIANDAS = PERDIDOS.filter((v) => !['llaves', 'chatarra'].includes(v.id)).map((v) => v.id);
export const limpiarVecinos = (l) => { const s = new Set(Array.isArray(l) ? l : []); return PERDIDOS.filter((v) => s.has(v.id)).map((v) => v.id); };
export const limpiarViandas = (l) => limpiarVecinos(l).filter((k) => VIANDAS.includes(k));

// Quién está encerrado en este piso (null si nadie). La sala de la jaula la pone plaza-roguelike.
export const presoDe = (piso) => { const e = etapaDe(piso); return PERDIDOS.find((v) => v.etapa === e.etapa && v.n === e.n) || null; };
export const hayJaula = (semilla, piso) => generarPiso(semilla, piso).salas.some((s) => s.tipo === 'rescate');

// Perno cambia lo que sobra por algo mejor: [entrega, cuántos, recibe, cuántos].
export const CAMBIOS = [['madera', 4, 'cobre', 2], ['cobre', 4, 'mineral', 3], ['mineral', 5, 'plata', 2], ['plata', 4, 'obsidiana', 2]];

// Los tres premios del cofre de Ganzúa: siempre uno de cada clase. Los mismos hasta que abras uno (n: los que ya abriste).
const COFRE = [['diamante', 'piedra_lunar', 'obsidiana', 'plata'], ['pergamino_viento', 'pocion_azul', 'hongo', 'estrella'], ['trebol', 'anillo_cobre', 'botas_camino', 'guantes_trabajo']];
export function premiosCofre(dueno, n) {
  let h = 2166136261; for (const c of `${dueno}:${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return COFRE.map((l, i) => { const ok = l.filter((k) => TEMPLATES[k]); h = Math.imul(h ^ (h >>> 13) ^ (i + 1), 16777619) >>> 0; return ok[h % ok.length]; });
}
