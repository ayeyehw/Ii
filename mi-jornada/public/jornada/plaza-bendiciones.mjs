// Bendiciones del calabozo: en cada altar (y al limpiar una élite) se elige 1 de 3 cartas. Duran la partida.
// Si sale repetida sube de nivel (hasta 3). Dos bendiciones de un par desbloquean una combinación.
// Reglas puras (el calabozo las aplica); los valores van por nivel: v[0] es el nivel 1.
export const BEND_MAX = 3;
export const BENDICIONES = {
  brasas: {nom: 'Brasas', v: [0.5, 0.75, 1], txt: (v) => `Al rodar dejas fuego: ${coma(v)} de daño por segundo.`},
  tormenta: {nom: 'Tormenta', v: [14, 12, 10], txt: (v) => `Cada ${v} golpes cae un rayo (daño ×2,5).`},
  sed: {nom: 'Sed', v: [0.5, 0.75, 1], txt: (v) => `Cada monstruo grande que cae te cura ${cora(v)}.`},
  rebote: {nom: 'Rebote', v: [1, 2, 3], txt: (v) => `Tus balas y flechas saltan a otro enemigo ${v === 1 ? 'una vez' : `${v} veces`} (cada salto pega menos).`},
  cristal: {nom: 'Cristal', v: [1, 1, 1], txt: (v, n) => (n >= 3 ? '+1 corazón de cristal y cada sala limpia te devuelve uno.' : '+1 corazón de cristal (máximo 2).')},
  filo: {nom: 'Filo', v: [0.1, 0.18, 0.25], txt: (v) => `+${Math.round(v * 100)} % de daño.`},
  pies: {nom: 'Pies ligeros', v: [0.2, 0.35, 0.5], txt: (v) => `Rodar recarga un ${Math.round(v * 100)} % más rápido.`},
  espinas: {nom: 'Espinas', v: [1, 2, 3], txt: (v) => `Quien te pega recibe ${v} de daño.`},
  iman: {nom: 'Imán', v: [60, 110, 400], txt: (v, n) => (n >= 3 ? 'Corazones y monedas de toda la sala vienen a ti.' : 'Los corazones y las monedas del suelo vienen solos hacia ti.')},
  suerte: {nom: 'Golpe de suerte', v: [0.06, 0.1, 0.14], txt: (v) => `+${Math.round(v * 100)} % de crítico.`},
  hueso: {nom: 'Escudo de hueso', v: [1, 2, 2], txt: (v, n) => `Cada sala empieza con ${v === 1 ? 'un bloqueo' : `${v} bloqueos`}${n >= 3 ? '; al romperse aturde a los de al lado' : ''}.`},
  eco: {nom: 'Eco', v: [0.35, 0.5, 0.65], txt: (v) => `Cada 3.er golpe se repite al ${Math.round(v * 100)} % del daño.`},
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
// salto: cuántos niveles sube de una vez (la del jefe sube 2).
export function cartaBend(tengo, k, salto = 1) {
  const n = Math.min(BEND_MAX, (tengo[k] || 0) + salto), b = BENDICIONES[k];
  return {k, nom: b.nom, nivel: n, salto, txt: b.txt(b.v[n - 1], n), combo: comboQueAbre(tengo, k)};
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
export function tomarBend(tengo, k, salto = 1) {
  if (!BENDICIONES[k] || (tengo[k] || 0) >= BEND_MAX) return null;
  const antes = combosDe(tengo); tengo[k] = Math.min(BEND_MAX, (tengo[k] || 0) + Math.max(1, salto | 0));
  const nuevo = combosDe(tengo).find((c) => !antes.includes(c)) || null;
  return {k, nivel: tengo[k], combo: nuevo};
}
// Daño de cada salto de Rebote (el primero 40 %, el segundo 16 %…) y del rayo de Tormenta.
export const REBOTE_K = 0.4, RAYO_K = 2.5;
// La mazmorra se pone más dura cuando tus bendiciones te hacen pegar más: los monstruos y el jefe ganan vida para
// absorber casi la mitad de esa ventaja. Así se siente la mejora sin fulminarlos. Las bendiciones de defensa no suben nada.
export const VIDA_EXP = 0.45;
export const vidaBend = (tengo, lejos = false, critDano = 1.5) => Math.round(fuerzaBend(tengo, lejos, critDano) ** VIDA_EXP * 1000) / 1000;
// Cuánto más daño haces, en promedio, con estas bendiciones (lejos: armas de disparo). Sirve para medir el balance.
export function fuerzaBend(tengo, lejos = false, critDano = 1.5) {
  const v = (k) => valorBend(tengo, k), c = combosDe(tengo);
  let f = (1 + v('filo')) * (1 + v('suerte') * (critDano - 1));
  f *= 1 + v('eco') * (c.includes('lluvia') && !lejos ? 2 : 1) / 3;
  if (tengo.tormenta) f *= 1 + RAYO_K / v('tormenta') + (c.includes('tempestad') ? 0.04 : 0);
  if (tengo.brasas) f *= 1 + v('brasas') * 0.08;
  if (lejos && tengo.rebote) { let extra = 0, k = 1; for (let i = 0; i < v('rebote'); i++) { k *= REBOTE_K; extra += k; } f *= 1 + extra * 0.7 * (c.includes('lluvia') ? 1.1 : 1); }
  return f;
}
export const combosDe = (tengo) => Object.entries(COMBOS).filter(([, c]) => c.par.every((x) => tengo[x])).map(([k]) => k);
