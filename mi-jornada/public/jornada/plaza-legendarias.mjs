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
export function poderDe(fam, el) {
  if (el === 'hielo') return 'nova';
  if (el === 'sombra') return 'almas';
  return fam === 'martillo' || fam === 'hacha' ? 'grieta' : fam === 'baston' || fam === 'tirador' || fam === 'arco' ? 'rayos' : 'tajo';
}
