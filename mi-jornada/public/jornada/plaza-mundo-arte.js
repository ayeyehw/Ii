// Pixel art a mano para el mundo de La Plaza: animalitos, el cofre dorado y el carrito del comerciante.
// Cada letra es un color de la paleta; el punto es transparente. Mismo contorno oscuro que los personajes.
const O = '#2a1c28';
function lienzo(txt, pal) {
  const filas = txt.trim().split('\n'), w = Math.max(...filas.map((f) => f.length)), c = document.createElement('canvas');
  c.width = w; c.height = filas.length; const g = c.getContext('2d');
  filas.forEach((f, y) => [...f].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
}
// Gato de frente (dos cuadros: patas que se alternan).
const GATO = [`
.oo......oo.
oPLo....oLPo
oLLLooooLLLo
oLLLLLLLLLLo
oLkLLLLLLkLo
oLLLLppLLLLo
.oLLLLLLLLo.
.oLWLLLLWLo.
oLLWWWWWWLLo
oLLWWWWWWLLo
.oooo..oooo.`, `
.oo......oo.
oPLo....oLPo
oLLLooooLLLo
oLLLLLLLLLLo
oLkLLLLLLkLo
oLLLLppLLLLo
.oLLLLLLLLo.
.oLWLLLLWLo.
oLLWWWWWWLLo
oLLWWWWWWLLo
..ooo..ooo..`];
// Perro de frente, orejas caídas.
const PERRO = [`
..oooooooo..
.oLLLLLLLLo.
oDLLLLLLLLDo
oDDLkLLkLDDo
oDDLLLLLLDDo
.oDLLnnLLDo.
..oLLWWLLo..
.oLLLWWLLLo.
oLLLLLLLLLLo
oLLLLLLLLLLo
.oooo..oooo.`, `
..oooooooo..
.oLLLLLLLLo.
oDLLLLLLLLDo
oDDLkLLkLDDo
oDDLLLLLLDDo
.oDLLnnLLDo.
..oLLWWLLo..
.oLLLWWLLLo.
oLLLLLLLLLLo
oLLLLLLLLLLo
..ooo..ooo..`];
// Pajarito de lado: parado y aleteando.
const PAJARO = [`
..ooo....
.oBBBo...
oBBkBBoyy
oBBBBBBo.
.oWWWBBBo
..oooooo.
...y.y...`, `
.oo.oo...
oBBoBBo..
oBBkBBoyy
oBBBBBBo.
.oWWWBBBo
..oooooo.
.........`];
const COFRE = `
.oooooooooooooo.
oHHHHHHHHHHHHHHo
oYLLLLLLLLLLLLYo
oYMMMMMMMMMMMMYo
oooooooooooooooo
oYYYYYooooYYYYYo
oLLLLLoyyoLLLLLo
oLMMMMoyyoMMMMLo
oLMMMMMooMMMMMLo
oYMMMMMMMMMMMMYo
oYDDDDDDDDDDDDYo
oooooooooooooooo`;
const MADERA = {o: O, H: '#e0a868', L: '#b47a46', M: '#8a5a34', D: '#5a3a22', Y: '#f7c548', y: '#fff3a0'};
export const ANIMALES = {
  gato: {pal: {o: O, P: '#f08aa0', L: '#f39a4a', W: '#fff1d6', k: O, p: '#f08aa0'}, cuadros: GATO, voz: 'miau'},
  gatoGris: {pal: {o: O, P: '#f08aa0', L: '#9aa0b5', W: '#fff1d6', k: O, p: '#f08aa0'}, cuadros: GATO, voz: 'miau'},
  perro: {pal: {o: O, L: '#e8c690', D: '#9a6a3c', W: '#fff1d6', k: O, n: O}, cuadros: PERRO, voz: 'guau'},
  pajaro: {pal: {o: O, B: '#8a6a4a', W: '#f3e2bd', k: O, y: '#f7a53a'}, cuadros: PAJARO, voz: 'pio'},
};
let cache = null;
export function arteMundo() {
  if (cache) return cache;
  cache = {animales: {}, cofre: lienzo(COFRE, MADERA)};
  for (const [k, a] of Object.entries(ANIMALES)) cache.animales[k] = a.cuadros.map((c) => lienzo(c, a.pal));
  return cache;
}
// El carrito de Panchito: toldo a rayas con borde ondulado, mostrador de madera y dos ruedas. Base en (x, y).
export function dibujarCarrito(ctx, x, y, t) {
  const L = Math.round(x - 17), T = Math.round(y - 34), r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(L + a, T + b, w, h); };
  r('rgba(0,0,0,.22)', 1, 32, 32, 3);
  r(O, 3, 7, 3, 20); r(O, 28, 7, 3, 20); r('#8a5a34', 4, 7, 1, 19); r('#8a5a34', 29, 7, 1, 19); // postes
  r(O, 0, 0, 34, 9);
  for (let i = 0; i < 8; i++) r(i % 2 ? '#fff8e6' : '#e0464f', 1 + i * 4, 1, 4, 6);
  for (let i = 0; i < 8; i++) r(O, 1 + i * 4 + 1, 7, 2, 1); // borde ondulado
  r('#ffffff', 1, 1, 32, 1);
  r(O, 1, 17, 32, 13); r('#b47a46', 2, 18, 30, 11); r('#e0a868', 2, 18, 30, 2); r('#8a5a34', 2, 26, 30, 3);
  for (let i = 0; i < 3; i++) r('#8a5a34', 7 + i * 9, 21, 1, 5);
  for (const wx of [5, 26]) { r(O, wx - 1, 28, 6, 6); r('#5a3a22', wx, 29, 4, 4); r('#e0a868', wx + 1, 30, 2, 2); }
  const b = Math.floor(t / 400) % 2; // una banderita que flamea
  r(O, 16, -6, 1, 7); r('#f7c548', 17, -6, 4 - b, 3);
}
