// Lo que comparten los jefes del calabozo para pensar: caminar, saltar de un punto a otro, quedar abiertos y barajar sus ataques.
export const TAU = Math.PI * 2;
export const aire = (e, dur, alto) => (e <= 0 || e >= dur ? 0 : Math.sin(e / dur * Math.PI) * alto);
// Baraja: salen todos los ataques antes de repetir la vuelta, en otro orden cada vez y nunca dos iguales seguidos.
export function barajar(j, lista, azar = Math.random) {
  if (!j.mazo?.length || j.mazo.some((k) => !lista.includes(k))) {
    j.mazo = [...lista];
    for (let i = j.mazo.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [j.mazo[i], j.mazo[k]] = [j.mazo[k], j.mazo[i]]; }
  }
  let i = j.mazo.findIndex((k) => k !== j.ultimo);
  if (i < 0) { j.mazo = lista.filter((k) => k !== j.ultimo); i = 0; }
  return (j.ultimo = j.mazo.splice(i, 1)[0]);
}
// Los pasos sueltos de un turno del jefe. J.yo es a quien persigue; e: ms en este estado; a y d: hacia dónde y qué tan lejos está quien juega.
export function ayudas(J, dt) {
  const {j, yo, clock} = J, e = clock - j.t, a = Math.atan2(yo.y - j.y, yo.x - j.x), d = Math.hypot(yo.x - j.x, yo.y - j.y);
  const pasa = (st) => { j.st = st; j.t = clock; j.hecho = 0; j.abierto = 0; j.z = 0; };
  const anda = (v, aa = a) => { j.x += Math.cos(aa) * v * dt; j.y += Math.sin(aa) * v * dt; J.chocar(j, j.r); };
  const cansado = (st, ms) => { pasa(st); j.abierto = 1; j.dura = ms; }; // queda abierto: recibe el doble
  const cae = (r, n) => { J.temblor(6); J.son('jpisa'); J.vfx('aterriza', j.x, j.y, 0.8); J.golpe(j.x, j.y, r); for (let i = 0; i < n; i++) J.onda(j.x, j.y, i * 420); };
  // de un punto a otro por el aire en `dur` ms
  const vuela = (e0, dur, alto) => { const k = Math.min(1, Math.max(0, (e - e0) / dur)); j.x = j.ox + (j.dx - j.ox) * k; j.y = j.oy + (j.dy - j.oy) * k; j.z = aire(e - e0, dur, alto); };
  const apunta = (largo, dur, porAire) => { const l = Math.min(largo, d), p = {x: j.x + Math.cos(a) * l, y: j.y + Math.sin(a) * l}; J.chocar(p, j.r, porAire); j.ox = j.x; j.oy = j.y; j.dx = p.x; j.dy = p.y; J.marca({tipo: 'circulo', x: p.x, y: p.y, r: 26, dur, dano: 1, sinDano: true}); };
  return {e, a, d, pasa, anda, cansado, cae, vuela, apunta};
}
