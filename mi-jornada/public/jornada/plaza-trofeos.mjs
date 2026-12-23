// Lo que suelta cada jefe, con su tema: su arma, su mascota o un mueble. La primera vez que cae suelta uno seguro; después, con suerte.
// Nunca repite uno que ya soltó, y si la mochila está llena busca otro que sí quepa (la mascota no ocupa lugar).
export const TROFEOS = {
  cripta: [{id: 'corona_huesardo', tipo: 'arma'}, {id: 'huesito', tipo: 'mascota'}, {id: 'trono_huesos', tipo: 'casa'}],
};
export const PROB_TROFEO = 0.25;
const TODOS = Object.values(TROFEOS).flat();
export const trofeoDe = (id) => TODOS.find((t) => t.id === id) || null;
export const limpiarTrofeos = (l) => (Array.isArray(l) ? [...new Set(l.filter((x) => typeof x === 'string' && trofeoDe(x)))] : []);
export function sueltaJefe(maz, tiene, cabe, rnd = Math.random) {
  const l = TROFEOS[maz]; if (!l) return null;
  const faltan = l.filter((t) => !tiene.includes(t.id)); if (!faltan.length) return null;
  if (faltan.length < l.length && rnd() >= PROB_TROFEO) return null;
  const ok = faltan.filter((t) => t.tipo === 'mascota' || cabe(t.id));
  return ok[Math.floor(rnd() * ok.length)] || null;
}
