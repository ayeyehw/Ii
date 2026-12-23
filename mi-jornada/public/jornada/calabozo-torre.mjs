// La pelea del Cabo Torreón: la sala es su castillo. Pega con los puños y suben murallas que arman un laberinto; te tapan de sus
// flechas y de su aspiradora, pero te cierran el paso. Sus cañonazos, sus saltos y su trompo las botan y abren atajos; tú también
// puedes romperlas. En la segunda fase el soldadito tira las palancas y las murallas desfilan por la sala con un solo hueco.
// Lo corre el anfitrión. Lo que viaja en el objeto del jefe es poco: qué plano está arriba y qué bloques ya cayeron (j.obra), y los desfiles.
export const TORRE = {
  aviso: 760, baja: 320, hp: 3, alto: 18, // ms de piso que tiembla, ms en hundirse, golpes que aguanta un bloque, alto en px
  cada: 4, minimo: 0.45, // cambia de plano cada tantos ataques, o si queda en pie menos de esta parte
  desfile: {aviso: 800, v: 58, vx: 40, hueco: 3, huecoX: 5}, // px por segundo de lado y hacia abajo, y casillas libres
};
export const COLS = 20, FILAS = 9, OX = 32, OY = 64, LADO = 16;
export const PLANOS = [
  ['....................', '..######....######..', '..#..............#..', '..#..............#..', '.........##.........', '..#..............#..', '..#..............#..', '..######....######..', '....................'], // el patio
  ['....#.........#.....', '....#.........#.....', '....#....#....#.....', '....#....#....#.....', '....#....#....#.....', '.........#..........', '.........#..........', '.........#..........', '.........#..........'], // la culebra
  ['....................', '...#....####....#...', '...#............#...', '...####......####...', '....................', '...####......####...', '...#............#...', '...#....####....#...', '....................'], // las cuatro esquinas
  ['.....#........#.....', '.....#........#.....', '.....#..####..#.....', '....................', '..####........####..', '....................', '.....#..####..#.....', '.....#........#.....', '.....#........#.....'], // los cuartos
  ['....................', '....................', '..######....######..', '....................', '####....####....####', '....................', '..######....######..', '....................', '....................'], // los pasillos
  ['....................', '..##############....', '..#.............#...', '..#.............#...', '..#....####.........', '..#.............#...', '..#.............#...', '......###########...', '....................'], // el caracol
];
const CELDAS = PLANOS.map((p) => new Set(p.flatMap((f, y) => [...f].flatMap((c, x) => (c === '#' ? [y * COLS + x] : [])))));
export const celdasDe = (i) => CELDAS[i] || new Set();
export const lugar = (c) => [OX + (c % COLS) * LADO, OY + Math.floor(c / COLS) * LADO];
// Las que están en este plano y no han caído
export const enPie = (j) => (j.obra ? [...celdasDe(j.obra.p)].filter((c) => !j.obra.rotos.includes(c)) : []);
// Cuándo empieza a temblar un bloque: la ola sale desde el jefe
export const salidaDe = (o, c) => { const [x, y] = lugar(c); return o.t0 + Math.round(Math.hypot(x + 8 - o.x, y + 8 - o.y) * 1.6); };
export function levantar(j, p, clock) { j.obra = {v: (j.obra?.v || 0) + 1, p, t0: clock, x: Math.round(j.x), y: Math.round(j.y), rotos: []}; j.hace = 0; }
export function bajar(j, clock) { if (j.obra && j.obra.p >= 0) j.obra = {v: j.obra.v + 1, p: -1, t0: clock, x: Math.round(j.x), y: Math.round(j.y), rotos: []}; }
export const botar = (j, c) => { if (j.obra && !j.obra.rotos.includes(c)) j.obra.rotos.push(c); };

// Dónde va un desfile: los bloques de la fila que avanza, sin los del hueco. Termina al llegar al otro lado.
export function filaDesfile(d, clock) {
  const e = clock - d.t0 - TORRE.desfile.aviso, k = Math.max(0, e) / 1000, out = [];
  if (d.eje === 'x') { const x = d.dir > 0 ? 20 + k * TORRE.desfile.v : 348 - k * TORRE.desfile.v; for (let i = 0; i < FILAS; i++) if (i < d.hueco || i >= d.hueco + TORRE.desfile.hueco) out.push([x, OY + i * LADO - 2]); }
  else { const y = 58 + k * TORRE.desfile.vx; for (let i = 0; i < 21; i++) if (i < d.hueco || i >= d.hueco + TORRE.desfile.huecoX) out.push([24 + i * LADO, y]); }
  return out;
}
export const subeDesfile = (d, clock) => { const e = clock - d.t0, fin = finDesfile(d); return e < 0 ? 0 : clock > fin ? Math.max(0, 1 - (clock - fin) / TORRE.baja) : Math.min(1, Math.max(0, e - TORRE.desfile.aviso * 0.45) / 300); };
export const finDesfile = (d) => d.t0 + TORRE.desfile.aviso + (d.eje === 'x' ? 328 / TORRE.desfile.v : 136 / TORRE.desfile.vx) * 1000;
export const pegaDesfile = (d, clock, x, y) => clock > d.t0 + TORRE.desfile.aviso && clock < finDesfile(d) && filaDesfile(d, clock).some(([bx, by]) => x > bx - 4 && x < bx + 20 && y > by && y < by + 19);
export function pasarDesfiles(j, clock) { if (j.desfiles?.length) j.desfiles = j.desfiles.filter((d) => clock < finDesfile(d) + TORRE.baja); }

// ¿Hay una muralla entre los dos? Entonces no te chupa. muros: [x, y, w, h]
export function tapa(muros, ax, ay, bx, by) {
  const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 5));
  for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (Math.hypot(x - ax, y - ay) > 20) for (const m of muros) if (x > m[0] && x < m[0] + m[2] && y > m[1] && y < m[1] + m[3]) return true; }
  return false;
}
// Qué le toca antes que la baraja: levantar murallas cuando faltan o cuando ya se las conoce
export function urge(j) {
  if (j.desfiles?.length) return null;
  if (!j.obra || j.obra.p < 0 || enPie(j).length < celdasDe(j.obra.p).size * TORRE.minimo || (j.hace || 0) >= TORRE.cada) return 'muralla';
  j.hace = (j.hace || 0) + 1; return null;
}
export const esDeTorre = (st) => st === 'muralla' || st === 'desfile';
export function pensarTorre(J, {pasa, e, p2, fu}) {
  const {j, yo, clock} = J;
  if (j.st === 'muralla') { // alza los puños, pega en el suelo y la ola de piedra sale desde él
    if (!j.hecho && e >= 480) {
      j.hecho = 1; const l = PLANOS.map((_, i) => i).filter((i) => i !== j.plano && (p2 || i < 3)); j.plano = l[Math.floor(J.azar() * l.length)]; levantar(j, j.plano, clock);
      J.son('jchoque', 0.8, 0.8); J.temblor(7); J.vfx('aterriza', j.x, j.y, 1);
    }
    if (j.hecho === 1 && e >= 480 + TORRE.aviso) { j.hecho = 2; J.son('jpilar', 0.8, 0.7); J.temblor(6); }
    if (e > 480 + TORRE.aviso + (fu ? 250 : 450)) pasa('piensa'); return;
  }
  if (j.st === 'desfile') { // se hunde el laberinto y entra una muralla de lado a lado; el hueco es la única salida
    const D = TORRE.desfile;
    if (!j.hecho) { j.hecho = 1; bajar(j, clock); J.son('g-alarma', 0.6); J.temblor(4); }
    if (j.hecho === 1 && e >= 620) {
      j.hecho = 2; J.son('jpilar', 0.9, 0.6); J.temblor(7); const dir = yo.x > 192 ? 1 : -1, h = Math.floor(J.azar() * (FILAS - D.hueco + 1));
      j.desfiles = [{t0: clock, eje: 'x', dir, hueco: h}]; // siempre desde el lado más lejano: da tiempo de leerlo
      if (fu) j.desfiles.push({t0: clock + 2600, eje: 'y', dir: 1, hueco: 2 + Math.floor(J.azar() * (17 - D.huecoX))}); else j.desfiles.push({t0: clock + 2900, eje: 'x', dir, hueco: (h + 3 + Math.floor(J.azar() * 2)) % (FILAS - D.hueco + 1)});
    }
    if (e > 1500) pasa('piensa');
  }
}

// ---------- cómo se ve ----------
export const HOJA = {w: 16, h: 38, sube: 22}; // muralla.png: una columna por vecinos (n 1, e 2, s 4, o 8), filas: sana, trizada, rota, con paño
// k: cuánto salió del piso. La parte que falta queda bajo tierra
export function dibujarBloque(ctx, im, x, y, vecinos, fila, k = 1) {
  if (!im || k <= 0) return; const baja = Math.round((1 - k) * (TORRE.alto + 4)), h = HOJA.h - baja; ctx.drawImage(im, vecinos * HOJA.w, fila * HOJA.h, HOJA.w, h, Math.round(x), Math.round(y) - HOJA.sube + baja, HOJA.w, h);
}
export function avisoBloque(ctx, x, y, q, clock) { // la losa que tiembla antes de subir
  const t = Math.floor(clock / 55 + x) % 2, a = Math.min(1, q * 1.6); x = Math.round(x); y = Math.round(y); ctx.save(); ctx.globalAlpha = a * 0.9;
  ctx.fillStyle = '#1b1c30'; ctx.fillRect(x, y, 16, 16); ctx.fillStyle = '#8d95b8'; ctx.fillRect(x + 1, y + 1 - t, 14, 13); ctx.fillStyle = '#c3cbe2'; ctx.fillRect(x + 1, y + 1 - t, 14, 1); ctx.fillRect(x + 1, y + 1 - t, 1, 13);
  ctx.fillStyle = q > 0.6 ? '#ffb43a' : '#5d6488'; ctx.fillRect(x + 4, y + 7 - t, 8, 2); ctx.fillRect(x + 7, y + 4 - t, 2, 8); ctx.restore();
}
