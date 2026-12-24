// Grupos del calabozo (como Soul Knight / Isaac): de 1 a 4, en la memoria de la sala. Cada miembro tiene un puesto fijo
// (0-3) que no cambia aunque otro se vaya, así los teléfonos se reconocen entre sí. El anfitrión es el que calcula los
// monstruos; si se va, pasa al siguiente que siga conectado.
export const GRUPO_MAX = 4;
export const FUERA_MS = 120000; // quien se desconecta en plena partida tiene 2 minutos para volver

const mapa = (room) => (room.grupos ||= new Map());
const nuevoId = () => Math.random().toString(36).slice(2, 8);

export function grupoDe(room, owner) {
  for (const g of mapa(room).values()) if (g.m.some((x) => x?.owner === owner)) return g;
  return null;
}
export const puestoDe = (g, owner) => g.m.findIndex((x) => x?.owner === owner);
export const ocupados = (g) => g.m.filter(Boolean).length;
const conectados = (g) => g.m.filter((x) => x && !x.fuera).length;

// Saca a los que llevan mucho rato desconectados y borra los grupos vacíos.
export function limpiarGrupos(room, now) {
  for (const [id, g] of mapa(room)) {
    g.m = g.m.map((x) => (x && x.fuera && now - x.fuera > FUERA_MS ? null : x));
    if (!conectados(g)) mapa(room).delete(id);
    else if (!g.m[g.host] || g.m[g.host].fuera) g.host = g.m.findIndex((x) => x && !x.fuera);
  }
}

export function crearGrupo(room, quien, now) {
  if (grupoDe(room, quien.owner)) return {err: 'ya'};
  const g = {id: nuevoId(), host: 0, jugando: false, seed: 0, n0: 0, t0: now, m: [{owner: quien.owner, name: quien.name || '', look: quien.look || null}, null, null, null]};
  mapa(room).set(g.id, g);
  return {g};
}

export function unirGrupo(room, quien, id) {
  if (grupoDe(room, quien.owner)) return {err: 'ya'};
  const g = mapa(room).get(String(id || ''));
  if (!g) return {err: 'no'};
  if (g.jugando) return {err: 'jugando'};
  const i = g.m.findIndex((x) => !x);
  if (i < 0) return {err: 'lleno'};
  g.m[i] = {owner: quien.owner, name: quien.name || '', look: quien.look || null};
  return {g};
}

// Se va del grupo (para siempre). Devuelve el grupo (o null si quedó vacío y se borró).
export function salirGrupo(room, owner) {
  const g = grupoDe(room, owner);
  if (!g) return {g: null, antes: null};
  const i = puestoDe(g, owner), antes = g.host;
  g.m[i] = null;
  if (!conectados(g)) { mapa(room).delete(g.id); return {g: null, antes: g, puesto: i}; }
  if (g.host === i || g.m[g.host]?.fuera) g.host = g.m.findIndex((x) => x && !x.fuera);
  return {g, antes: antes !== g.host ? antes : null, puesto: i};
}

// Se cortó la conexión: antes de bajar sale del grupo; en plena partida queda guardado su puesto por un rato.
export function desconectar(room, owner, now) {
  const g = grupoDe(room, owner);
  if (!g) return null;
  if (!g.jugando) return salirGrupo(room, owner).g;
  const i = puestoDe(g, owner);
  g.m[i].fuera = now;
  if (!conectados(g)) { mapa(room).delete(g.id); return null; }
  if (g.host === i) g.host = g.m.findIndex((x) => x && !x.fuera);
  return g;
}
export function volver(room, owner) {
  const g = grupoDe(room, owner);
  if (g) { const x = g.m[puestoDe(g, owner)]; delete x.fuera; if (g.m[g.host]?.fuera) g.host = puestoDe(g, owner); }
  return g;
}

export function bajarGrupo(room, owner, seed) {
  const g = grupoDe(room, owner);
  if (!g) return {err: 'no'};
  if (g.m[g.host]?.owner !== owner) return {err: 'anfitrion'};
  if (g.jugando) return {err: 'jugando'};
  g.jugando = true; g.seed = seed >>> 0; g.n0 = ocupados(g);
  return {g};
}

// Lo que ve cada miembro del grupo.
export const pubGrupo = (g) => ({id: g.id, host: g.host, jugando: g.jugando, n0: g.n0, m: g.m.map((x) => x && {name: x.name, look: x.look, fuera: !!x.fuera})});
// Lo que ven todos junto al portal: los grupos que esperan gente.
export const listaGrupos = (room) => [...mapa(room).values()].filter((g) => !g.jugando && ocupados(g) < GRUPO_MAX).map((g) => ({id: g.id, name: g.m[g.host]?.name || '', n: ocupados(g)}));
// Dueños de los demás miembros conectados (o de uno solo, por puesto).
export function destinos(g, owner, puesto) {
  return g.m.map((x, i) => (x && !x.fuera && x.owner !== owner && (puesto === undefined || puesto === i) ? x.owner : null)).filter(Boolean);
}
// La sala se duerme cuando nadie manda nada (por ejemplo, un grupo esperando quieto a un amigo). Los grupos se guardan y
// vuelven al despertar, con quienes sigan conectados; los demás quedan fuera como si se hubieran desconectado.
export const exportGrupos = (room) => [...mapa(room).values()];
export function importGrupos(room, l, aqui, now) {
  const sirve = (g) => g && typeof g.id === 'string' && Array.isArray(g.m) && g.m.length === GRUPO_MAX && Number.isInteger(g.host);
  for (const g of Array.isArray(l) ? l : []) if (sirve(g) && !mapa(room).has(g.id)) {
    g.m = g.m.map((x) => (!x?.owner ? null : aqui.has(x.owner) ? x : g.jugando ? {...x, fuera: x.fuera || now} : null)); mapa(room).set(g.id, g);
  }
  limpiarGrupos(room, now);
}
