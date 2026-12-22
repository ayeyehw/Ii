// Picos y hachas de Bruni, a la manera de Terraria: uno por mineral, se forjan con lo que se pica y la madera que se tala.
// Cada nivel pega más fuerte a vetas (pico) y árboles (hacha), y el pico abre la veta siguiente (la plata pide hierro, etc.).
// No son objetos de la mochila: se guarda el mejor nivel de cada uno en el perfil (f.picos, f.hachas) y se usa solo.
export const NIVELES_HERR = ['piedra', 'cobre', 'hierro', 'plata', 'obsidiana', 'lunar'];
export const NOMBRE_HERR = {
  pico: ['Pico de piedra', 'Pico de cobre', 'Pico de hierro', 'Pico de plata', 'Pico de obsidiana', 'Pico lunar'],
  hacha: ['Hacha de piedra', 'Hacha de cobre', 'Hacha de hierro', 'Hacha de plata', 'Hacha de obsidiana', 'Hacha lunar'],
};
export const TXT_HERR = {
  pico: ['Pesa más de lo que saca. Igual sirve.', 'Rojiza y terca, como quien la pidió.', 'La plata ya no se le resiste.', 'Suena distinto cuando acierta. Más limpio.', 'Vidrio de volcán con una brasa adentro. No la apagues.', 'Bruni no quiso decir de dónde sacó la luna.'],
  hacha: ['Corta. Despacio, pero corta.', 'Deja olor a moneda en la madera.', 'Los árboles viejos ya la conocen.', 'Brilla un poco al salir del tronco.', 'Corta y quema a la vez. Huele a otoño.', 'De noche corta más hondo. Dicen.'],
};
// lo que pide Bruni por cada nivel (claves = objetos de la mochila); el nivel anterior hace falta tenerlo
export const RECETAS_HERR = [null,
  {cobre: 8, madera: 3}, {mineral: 10, madera: 4}, {plata: 12, madera: 4}, {obsidiana: 12, plata: 2}, {piedra_lunar: 10, obsidiana: 4}];
export const DANO_HERR = [1, 2, 2, 3, 3, 4]; // cuánto le saca cada nivel a una veta (pico) o a un árbol (hacha)
// el pico mínimo para que la veta ceda (las demás se pican con cualquiera)
export const PODER_VETA = {recPlata: 2, recObsidiana: 3, recLunar: 4, recCalamina: 2, recSanguina: 3, recVidrio: 4};
export const HACHA_DE = new Set(['recArbol']); // lo que se corta con el hacha; las vetas y los cristales, con el pico
// con qué se trabaja cada recurso (null: con lo que sea, hasta con las manos)
export const herrPara = (k) => (k === 'recHierba' ? null : HACHA_DE.has(k) ? 'hacha' : 'pico');
export const ALCANCE_HERR = 34; // hasta dónde llega el pico o el hacha
export const esperaHerr = (nivel) => 440 - 16 * Math.max(0, Math.min(5, nivel | 0)); // ms entre golpe y golpe: la mejor es un poco más ligera
// Una buena forja no gasta todo: Excelente guarda 1 del mineral principal y Rara guarda 3.
export const SOBRA_HERR = [0, 1, 3];
export const herrDe = (f) => ({pico: Math.max(0, Math.min(5, f?.picos | 0)), hacha: Math.max(0, Math.min(5, f?.hachas | 0))});
// Con qué se le pega a un recurso y cuánto: {tipo, nivel, dano} o, si el pico no alcanza, {dura: nivel que pide}.
export function golpeHerr(f, k) {
  const h = herrDe(f), tipo = HACHA_DE.has(k) ? 'hacha' : 'pico', nivel = h[tipo];
  if (tipo === 'pico' && nivel < (PODER_VETA[k] || 0)) return {tipo, nivel, dura: PODER_VETA[k], dano: 0};
  return {tipo, nivel, dano: DANO_HERR[nivel]};
}
// ¿Se puede forjar el siguiente nivel? Devuelve {nivel, receta} o {no: motivo}.
export function siguienteHerr(f, tipo, cuanto) {
  if (tipo !== 'pico' && tipo !== 'hacha') return {no: 'Eso no lo forja Bruni.'};
  const nivel = herrDe(f)[tipo] + 1;
  if (nivel >= NIVELES_HERR.length) return {no: 'Ya tienes la mejor.'};
  const receta = RECETAS_HERR[nivel];
  if (Object.entries(receta).some(([k, n]) => cuanto(k) < n)) return {no: 'Te falta material.', nivel, receta};
  return {nivel, receta};
}
