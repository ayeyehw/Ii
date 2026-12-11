// Armas de la partida del calabozo: llevas dos y cambias entre ellas (como Soul Knight). Reglas puras, sin pantalla.

// El arma tal como la usa el calabozo (la misma forma que S.weapon), pero sin forja ni set: en la mazmorra
// solo cuenta el arma que encontraste.
export function armaDeTpl(id, TEMPLATES) {
  const t = TEMPLATES[id];
  if (!t || t.slot !== 'arma') return null;
  return {k: id, fam: t.fam, q: t.q, el: t.el ?? null, fo: 0, set: null};
}
// Recoger un arma del suelo: con un espacio libre la sumas y la tomas; con los dos llenos, cambias la de la mano
// y la otra queda en el suelo (suelta).
export function recoger(estado, id) {
  const armas = [...estado.armas];
  if (armas.length < 2) { armas.push(id); return {estado: {armas, mano: armas.length - 1}, suelta: null}; }
  const suelta = armas[estado.mano]; armas[estado.mano] = id;
  return {estado: {armas, mano: estado.mano}, suelta};
}
export const cambiar = (estado) => (estado.armas.length < 2 ? estado : {armas: estado.armas, mano: 1 - estado.mano});
