// Pone los nombres al informe del libro de visitas. Los nombres están en la base de Mi Jornada; el juego solo conoce el
// identificador, que aquí se cambia por un número para que no salga del servidor. Quien borró su cuenta no aparece.
const nombre = (n) => { const l = String(n || '').trim().split(/\s+/); return {n: [...(l[0] || 'Sin nombre')].slice(0, 12).join(''), a: l[1]?.[0]?.toUpperCase() || ''}; };
export function conNombres(informe, usuarios) {
  const U = new Map(usuarios.map((u) => [u.journal_owner, nombre(u.name)])), veces = new Map();
  for (const {n} of U.values()) veces.set(n, (veces.get(n) || 0) + 1);
  const dice = ({n, a}) => (veces.get(n) > 1 && a ? `${n} ${a}.` : n), estan = new Set(informe.gente.map((g) => g.owner));
  return {...informe, gente: informe.gente.filter((g) => U.has(g.owner)).map(({owner, ...g}, i) => ({...g, id: i, n: dice(U.get(owner))})),
    nunca: [...U].filter(([o]) => !estan.has(o)).map(([, x]) => dice(x))};
}
