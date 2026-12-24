// Calabozo (zona de batalla): la partida corre en el teléfono; el servidor abre cada partida, la sigue piso a piso
// y la paga por tramo (al terminar cada etapa, o al morir). El descenso está en plaza-descenso.mjs.
export const CAL_POR_DIA = 5, CAL_MONEDA_PISO = 8, CAL_MONEDA_JEFE = 40, CAL_MONEDA_INTENTO = 4, XP_PISO = 25, XP_JEFE_ETAPA = 60;
// Tiempos mínimos creíbles (ms) por sala de pelea y por el jefe.
export const MIN_SALA = 6000, MIN_JEFE = 5000;
export const MIN_PACK = 3000; // la Guarida larga: tiempo mínimo creíble por cada grupo dormido de un pasillo

// Las 4 etapas del descenso son las mazmorras de siempre: cuánto pagan y la vida base de su jefe.
export const MAZMORRAS = {
  cripta: {nombre: 'Cripta', monedas: 0.5, xp: 1, jefeHp: 300},
  catedral: {nombre: 'Catedral', monedas: 0.6, xp: 1.3, jefeHp: 275},
  fortaleza: {nombre: 'Fortaleza', monedas: 1, xp: 2.5, jefeHp: 320},
  infierno: {nombre: 'Infierno', monedas: 1.3, xp: 4, jefeHp: 430},
  grieta: {nombre: 'Grieta de los Mundos', monedas: 1.5, xp: 4.5, jefeHp: 360},
  guarida: {nombre: 'La Guarida de las Linternas', monedas: 1.6, xp: 4.8, jefeHp: 380},
};
export const mazmorraDe = (k) => (Object.hasOwn(MAZMORRAS, k) ? k : 'cripta');

// Pago de un tramo: los pisos limpiados (0..3) y, si botaste al jefe de la etapa, su premio.
export function pagoTramo(maz, pisos, jefe) {
  const M = MAZMORRAS[mazmorraDe(maz)], n = Math.max(0, Math.min(3, Math.floor(Number(pisos)) || 0));
  return {coins: Math.round((n * CAL_MONEDA_PISO + (jefe ? CAL_MONEDA_JEFE : 0)) * M.monedas) + CAL_MONEDA_INTENTO,
    xp: Math.round((n * XP_PISO + (jefe ? XP_JEFE_ETAPA : 0)) * M.xp), cristales: jefe ? 2 : 0};
}
