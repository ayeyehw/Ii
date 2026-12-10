// Bendiciones del calabozo: en cada altar (y al limpiar una élite) se elige 1 de 3 cartas. Duran la partida.
// Si sale repetida sube de nivel (hasta 3). Dos bendiciones de un par desbloquean una combinación.
// Reglas puras (el calabozo las aplica); los valores van por nivel: v[0] es el nivel 1.
export const BEND_MAX = 3;
export const BENDICIONES = {
  brasas: {nom: 'Brasas', v: [0.5, 1, 1.5], txt: (v) => `Al rodar dejas fuego: ${coma(v)} de daño por segundo.`},
  tormenta: {nom: 'Tormenta', v: [10, 8, 6], txt: (v) => `Cada ${v} golpes cae un rayo (daño ×3).`},
  sed: {nom: 'Sed', v: [0.5, 0.75, 1], txt: (v) => `Cada monstruo grande que cae te cura ${cora(v)}.`},
  rebote: {nom: 'Rebote', v: [1, 2, 3], txt: (v) => `Tus balas y flechas saltan a otro enemigo ${v === 1 ? 'una vez' : `${v} veces`}.`},
  cristal: {nom: 'Cristal', v: [1, 1, 1], txt: (v, n) => (n >= 3 ? '+1 corazón de cristal y cada sala limpia te devuelve uno.' : '+1 corazón de cristal (máximo 2).')},
  filo: {nom: 'Filo', v: [0.15, 0.3, 0.45], txt: (v) => `+${Math.round(v * 100)} % de daño.`},
  pies: {nom: 'Pies ligeros', v: [0.2, 0.35, 0.5], txt: (v) => `Rodar recarga un ${Math.round(v * 100)} % más rápido.`},
  espinas: {nom: 'Espinas', v: [1, 2, 3], txt: (v) => `Quien te pega recibe ${v} de daño.`},
  iman: {nom: 'Imán', v: [60, 110, 400], txt: (v, n) => (n >= 3 ? 'Corazones y monedas de toda la sala vienen a ti.' : 'Los corazones y las monedas del suelo vienen solos hacia ti.')},
  suerte: {nom: 'Golpe de suerte', v: [0.08, 0.16, 0.24], txt: (v) => `+${Math.round(v * 100)} % de crítico.`},
  hueso: {nom: 'Escudo de hueso', v: [1, 2, 2], txt: (v, n) => `Cada sala empieza con ${v === 1 ? 'un bloqueo' : `${v} bloqueos`}${n >= 3 ? '; al romperse aturde a los de al lado' : ''}.`},
  eco: {nom: 'Eco', v: [0.5, 0.75, 1], txt: (v) => `Cada 3.er golpe se repite al ${Math.round(v * 100)} % del daño.`},
};
export const COMBOS = {
  tempestad: {nom: 'Tempestad de fuego', par: ['brasas', 'tormenta'], txt: 'El rayo deja fuego en el suelo.'},
  lluvia: {nom: 'Lluvia de filos', par: ['rebote', 'eco'], txt: 'El eco también salta a otro enemigo.'},
  sangre: {nom: 'Sangre fría', par: ['sed', 'espinas'], txt: 'Las espinas te curan ¼ de corazón.'},
};
const coma = (v) => String(v).replace('.', ',');
const cora = (v) => (v === 0.5 ? '½ corazón' : v === 0.75 ? '¾ de corazón' : '1 corazón');

// Valor de una bendición según el nivel que tienes (0 si no la tienes).
export const valorBend = (tengo, k) => (tengo[k] ? BENDICIONES[k].v[Math.min(BEND_MAX, tengo[k]) - 1] : 0);
// Texto de la carta: lo que te daría tomarla (el nivel siguiente).
export function cartaBend(tengo, k) {
  const n = Math.min(BEND_MAX, (tengo[k] || 0) + 1), b = BENDICIONES[k];
  return {k, nom: b.nom, nivel: n, txt: b.txt(b.v[n - 1], n), combo: comboQueAbre(tengo, k)};
}
// la carta abre una combinación si todavía no la tienes y ya tienes su pareja
const comboQueAbre = (tengo, k) => (tengo[k] ? null : Object.entries(COMBOS).find(([, c]) => c.par.includes(k) && tengo[c.par.find((x) => x !== k)])?.[0] || null);

// Tres cartas distintas al azar (rng() en [0,1)), sin las que ya están en nivel 3. Si quedan menos, menos cartas.
export function ofrecerBend(rng, tengo) {
  const libres = Object.keys(BENDICIONES).filter((k) => (tengo[k] || 0) < BEND_MAX), out = [];
  while (out.length < 3 && libres.length) out.push(libres.splice(Math.floor(rng() * libres.length), 1)[0]);
  return out;
}
// Toma una: sube el nivel y dice si se abrió una combinación nueva.
export function tomarBend(tengo, k) {
  if (!BENDICIONES[k] || (tengo[k] || 0) >= BEND_MAX) return null;
  const antes = combosDe(tengo); tengo[k] = (tengo[k] || 0) + 1;
  const nuevo = combosDe(tengo).find((c) => !antes.includes(c)) || null;
  return {k, nivel: tengo[k], combo: nuevo};
}
export const combosDe = (tengo) => Object.entries(COMBOS).filter(([, c]) => c.par.every((x) => tengo[x])).map(([k]) => k);
