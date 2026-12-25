// Lo que suelta cada jefe, con su tema: su arma, su mascota, su montura o un mueble. La primera vez que cae suelta uno seguro; después, con suerte.
// En la segunda vuelta (calabozo-vueltas.mjs) la suerte es mejor, y el jefe distinto trae lo suyo (`otra`): cae seguro la primera vez que lo vences.
// Nunca repite uno que ya soltó, y si la mochila está llena busca otro que sí quepa (la mascota y la montura no ocupan lugar).
export const TROFEOS = {
  cripta: [{id: 'corona_huesardo', tipo: 'arma'}, {id: 'huesito', tipo: 'mascota'}, {id: 'trono_huesos', tipo: 'casa'}, {id: 'femur', tipo: 'montura', otra: 1}],
  fortaleza: [{id: 'canon_torreon', tipo: 'arma'}, {id: 'caballito', tipo: 'montura'}, {id: 'almena_torreon', tipo: 'casa'}],
};
const SUELTOS = new Set(['mascota', 'montura']); // no ocupan lugar en la mochila
export const PROB_TROFEO = 0.25, PROB_OTRA = 0.5;
const TODOS = Object.values(TROFEOS).flat();
export const trofeoDe = (id) => TODOS.find((t) => t.id === id) || null;
export const limpiarTrofeos = (l) => (Array.isArray(l) ? [...new Set(l.filter((x) => typeof x === 'string' && trofeoDe(x)))] : []);
export function sueltaJefe(maz, tiene, cabe, rnd = Math.random, vuelta = 0) { // vuelta: 0 la primera, 1 segunda vuelta con el jefe de siempre, 2 con el distinto, 3 el otro jefe de la zona (calabozo-otros.mjs)
  if (!TROFEOS[maz]) return null; const suyo = vuelta === 2 && TROFEOS[maz].find((t) => t.otra && !tiene.includes(t.id) && (SUELTOS.has(t.tipo) || cabe(t.id))); if (suyo) return suyo;
  const l = TROFEOS[maz].filter((t) => (vuelta === 3 ? t.otro : !t.otro && (!t.otra || vuelta === 2)));
  const faltan = l.filter((t) => !tiene.includes(t.id)); if (!faltan.length) return null;
  if (faltan.length < l.length && rnd() >= (vuelta === 1 || vuelta === 2 ? PROB_OTRA : PROB_TROFEO)) return null;
  const ok = faltan.filter((t) => SUELTOS.has(t.tipo) || cabe(t.id));
  return ok[Math.floor(rnd() * ok.length)] || null;
}
