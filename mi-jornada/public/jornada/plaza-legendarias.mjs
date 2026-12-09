// Poderes de las armas legendarias: cada una trae uno que ninguna otra calidad tiene.
// Datos puros (el calabozo los dibuja y los aplica). cada: cada cuántos golpes salta (1 = siempre).
export const PODERES = {
  tajo: {nombre: 'Tajo del Alba', cada: 1, dano: 1.2, txt: 'Cada golpe suelta un tajo que cruza la sala.'},
  grieta: {nombre: 'Tierra Rota', cada: 1, dano: 0.9, txt: 'Al golpear, el suelo se abre en una grieta que avanza.'},
  rayos: {nombre: 'Tormenta', cada: 1, dano: 0.9, txt: 'Cada ataque llama rayos sobre los tres enemigos más cercanos.'},
  nova: {nombre: 'Invierno Eterno', cada: 3, dano: 0.8, txt: 'Cada tres golpes estalla una nova de hielo que congela todo alrededor.'},
  almas: {nombre: 'Cosecha de Almas', cada: 1, dano: 1.5, txt: 'Cada enemigo que cae suelta un alma que busca al siguiente y te cura.'},
};

// el elemento manda primero (hielo y sombra); si no, la familia
// qué poder lleva cada legendaria, según su elemento y su familia
export function poderDe(fam, el) {
  if (el === 'sombra' || el === 'veneno' || el === 'rosa') return 'almas';
  if (el === 'hielo' && fam !== 'espada') return 'nova';
  if (el === 'fuego' || fam === 'martillo' || fam === 'hacha') return 'grieta';
  if (el === 'luz' || el === 'agua' || fam === 'baston' || fam === 'tirador' || fam === 'arco') return 'rayos';
  return 'tajo';
}

// Las legendarias no se llaman como las demás: conservan su forma (Hoja, Bardiche, Vara…) y llevan un nombre de leyenda según su poder.
const EPITETOS = {
  tajo: ['del Alba', 'Cortavientos', 'de la Aurora Blanca', 'del Último Ocaso', 'Rompecielos', 'de los Mil Tajos', 'del Horizonte', 'Partenubes', 'del Filo Eterno', 'de la Luna Quebrada', 'del Viento Cortado', 'de la Estrella Caída'],
  grieta: ['del Volcán Dormido', 'Rompetierras', 'del Abismo Ardiente', 'de la Falla Roja', 'Quiebramontes', 'del Corazón de Magma', 'de la Tierra Rota', 'Hiendeabismos', 'del Titán Caído', 'de las Brasas Antiguas', 'del Fuego Hondo', 'de la Montaña Rota'],
  rayos: ['de la Tormenta', 'del Trueno Eterno', 'Llamarrayos', 'del Cielo Partido', 'de la Tempestad', 'del Relámpago Azul', 'de los Siete Truenos', 'del Ojo de la Tormenta', 'de la Centella', 'del Rayo Errante'],
  nova: ['del Invierno Eterno', 'de la Escarcha Antigua', 'del Glaciar Sin Fin', 'Congelaalmas', 'de la Nevada Silenciosa', 'del Hielo Eterno', 'de la Reina del Hielo', 'del Norte Helado', 'de la Tundra', 'del Aliento Blanco', 'del Lago Dormido', 'de la Noche Blanca'],
  almas: ['de las Almas Perdidas', 'del Último Suspiro', 'Segadora', 'de la Sombra Hambrienta', 'del Réquiem', 'de los Mil Ecos'],
};
// i: cuántas legendarias con ese poder van antes (así ningún nombre se repite)
export function nombreLegendario(nombre, poder, i) {
  const forma = nombre.split(' ')[0], lista = EPITETOS[poder] || EPITETOS.tajo;
  return `${forma} ${lista[i % lista.length]}`;
}
