// Calabozo (zona de batalla): la partida corre en el teléfono; el servidor abre cada partida y la paga una sola vez.
export const CAL_OLAS = 5, CAL_POR_DIA = 5, CAL_MONEDA_OLA = 6, CAL_MONEDA_JEFE = 40;
const MIN_OLA = 8000, MIN_JEFE = 20000; // tiempos mínimos creíbles (ms)

// run: {id, t0} abierto por el servidor; msg: {id, olas, jefe}; pagadas: partidas cobradas hoy.
// Devuelve {coins, objeto} o null si no corresponde pagar.
export function pagoCalabozo(run, msg, now, pagadas) {
  if (!run || !msg || msg.id !== run.id || pagadas >= CAL_POR_DIA) return null;
  const olas = Math.max(0, Math.min(CAL_OLAS, Math.floor(Number(msg.olas) || 0)));
  const jefe = msg.jefe === true && olas === CAL_OLAS;
  if (now - run.t0 < olas * MIN_OLA + (jefe ? MIN_JEFE : 0)) return null;
  return {coins: olas * CAL_MONEDA_OLA + (jefe ? CAL_MONEDA_JEFE : 0), objeto: jefe, olas, jefe};
}
