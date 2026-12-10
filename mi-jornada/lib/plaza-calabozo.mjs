// Calabozo (zona de batalla): la partida corre en el teléfono; el servidor abre cada partida y la paga una sola vez.
export const CAL_OLAS = 5, CAL_POR_DIA = 5, CAL_MONEDA_OLA = 6, CAL_MONEDA_JEFE = 40, CAL_MONEDA_INTENTO = 4;
// Tiempos mínimos creíbles (ms). Una oleada no se puede limpiar en menos de ~3 s (aparecen de a uno y luego hay pausa).
const MIN_OLA = 2000, MIN_JEFE = 5000, MIN_INTENTO = 15000;

// Mazmorras bloqueadas por nivel. rango: nivel de los monstruos (el del jugador, dentro del rango).
// La fortaleza es la de siempre: su dificultad no baja (al nivel 15 los monstruos ya tienen +35 % de vida).
export const MAZMORRAS = {
  cripta: {nombre: 'Cripta', req: 1, rango: [1, 15], monedas: 0.5, xp: 1, jefeHp: 143},
  catedral: {nombre: 'Catedral', req: 1, rango: [1, 30], monedas: 0.6, xp: 1.3, jefeHp: 195},
  fortaleza: {nombre: 'Fortaleza', req: 15, rango: [15, 35], monedas: 1, xp: 2.5, jefeHp: 247},
  infierno: {nombre: 'Infierno', req: 30, rango: [30, 50], monedas: 1.3, xp: 4, jefeHp: 390},
};
export const mazmorraDe = (k) => (Object.hasOwn(MAZMORRAS, k) ? k : 'cripta');

// Monstruos según tu nivel: vida ×(1 + 2,5 % por nivel) y daño que sube parejo, de a ¼ de corazón cada 8 niveles
// por encima del mínimo de la mazmorra (cripta hasta +¼; catedral, fortaleza e infierno hasta +½).
const TOPE_DANO = {cripta: 0.25, catedral: 0.5, fortaleza: 0.5, infierno: 0.5};
export function escalaMonstruo(maz, nivel) {
  const k = mazmorraDe(maz), [a, b] = MAZMORRAS[k].rango, n = Math.max(a, Math.min(b, nivel | 0 || 1));
  return {nivel: n, hp: Math.round((1 + (n - 1) * 0.025) * 100) / 100, dano: Math.min(TOPE_DANO[k], Math.floor((n - a) / 8) * 0.25)};
}

// run: {id, t0, maz} abierto por el servidor; msg: {id, olas, jefe}; pagadas: partidas cobradas hoy.
// Devuelve {coins, objeto} o null si no corresponde pagar.
export function pagoCalabozo(run, msg, now, pagadas) {
  if (!run || !msg || msg.id !== run.id || pagadas >= CAL_POR_DIA) return null;
  const olas = Math.max(0, Math.min(CAL_OLAS, Math.floor(Number(msg.olas) || 0)));
  const jefe = msg.jefe === true && olas === CAL_OLAS;
  const dur = now - run.t0;
  if (dur < olas * MIN_OLA + (jefe ? MIN_JEFE : 0)) return null;
  if (!olas && dur < MIN_INTENTO) return null; // salir de inmediato no cuenta como intento
  const k = MAZMORRAS[run.maz]?.monedas ?? 1; // sin mazmorra: la de siempre
  // cada intento deja unas moneditas, ganes o pierdas
  return {coins: Math.round((olas * CAL_MONEDA_OLA + (jefe ? CAL_MONEDA_JEFE : 0)) * k) + CAL_MONEDA_INTENTO, objeto: jefe, olas, jefe, maz: run.maz};
}
