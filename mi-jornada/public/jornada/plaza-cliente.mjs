// Reglas pequeñas del cliente de La Plaza, aparte para poder probarlas sin navegador (se copian a public/jornada).

// Mientras juegas el calabozo (o estás en la antesala del portal), tu personaje de arriba queda quieto en la entrada:
// no camina, no recoge, no cruza bordes ni pega. El servidor lo protege mientras no se mueva (abajo).
export const cuerpoQuieto = (S) => !!S.cal || !!S.antesala?.abierta;

// Al bajar se suelta todo lo que lo hacía moverse o pegar: si ibas caminando por un toque, el camino quedaba
// pendiente y el personaje seguía andando debajo de la pantalla del calabozo.
export function soltarCuerpo(S) {
  S.path = null; S.goal = null; S.keys?.clear(); S.joy = null;
  S.mantiene = false; S.carga = null; S.actPress = null; S.rodarUntil = 0;
}

// Tintineo de monedas: si recoges muchas seguidas no suena una encima de otra. Suena como mucho una cada
// TINTINEO.hueco ms; el tono sube con la racha hasta un techo y una racha larga baja un poco el volumen.
export const TINTINEO = {hueco: 70, racha: 600, sube: 0.05, subeMax: 0.6, volMin: 0.55};
export function tintineo(c, t) {
  c.n = t - c.t < TINTINEO.racha ? c.n + 1 : 0; c.t = t;
  if (t - c.ult < TINTINEO.hueco) return null;
  c.ult = t;
  return {rate: 1 + Math.min(TINTINEO.subeMax, c.n * TINTINEO.sube), vol: c.n < 4 ? 1 : Math.max(TINTINEO.volMin, 1 - (c.n - 3) * 0.04)};
}
