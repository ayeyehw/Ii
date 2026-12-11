// Pixel art dibujado a mano para el calabozo: la bala de los monstruos (dos cuadros que laten) y el escudo del HUD.
// Cada letra es un color de la paleta; el punto es transparente.
const ORBE = [`
..ooooo..
.oRrrrRo.
oRrpwprRo
oRpwwwpRo
oRrpwprDo
oRRrprRDo
oDRRRRDDo
.oDDDDDo.
..ooooo..`, `
..ooooo..
.oRRrRRo.
oRrrrrrRo
oRrpwprRo
oRrrprrDo
oDRrrRRDo
oDDRRRDDo
.oDDDDDo.
..ooooo..`];
const ESCUDO = `
.ooooooooooo.
oWWLLLLLLLsso
oWLLLLoLLLsdo
oLLLLobOLLsdo
oLLLobBbOLsdo
oLLobBwbbOsdo
oLLLobbbOssdo
.oLLLobOLssdo
.oLLLLoLLsdo.
..oLLLLLssdo.
...oLLLsddo..
....oLssdo...
.....oddo....
......oo.....`;
const PAL = {
  rojo: {o: '#3b0a1e', D: '#9a1838', R: '#e0304e', r: '#ff6878', p: '#ffb0b8', w: '#ffffff'},
  fuego: {o: '#4a1206', D: '#b8380f', R: '#ff6a2a', r: '#ff9a4a', p: '#ffd890', w: '#fffbe8'},
  alma: {o: '#1e0f33', D: '#5a2e8f', R: '#9a5ad8', r: '#c49af0', p: '#ecdcff', w: '#ffffff'},
  veneno: {o: '#10260c', D: '#2f6a24', R: '#5aa04a', r: '#8fd06a', p: '#d4f5b0', w: '#ffffff'},
  escudo: {o: '#231f30', W: '#ffffff', L: '#c3cde6', s: '#8a96bd', d: '#5c6589', O: '#1b3c7a', b: '#3f86e0', B: '#7fc4ff', w: '#e8f6ff'},
  vacio: {o: '#231f30', W: '#5c5f78', L: '#46485e', s: '#3a3c50', d: '#2e2f40', O: '#26273a', b: '#33354a', B: '#3a3c52', w: '#46485e'},
};
function lienzo(txt, pal) {
  const filas = txt.trim().split('\n'), w = Math.max(...filas.map((f) => f.length)), c = document.createElement('canvas');
  c.width = w; c.height = filas.length; const g = c.getContext('2d');
  filas.forEach((f, y) => [...f].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
}
let cache = null;
export function pixelCalabozo() {
  if (cache) return cache;
  cache = {orbe: {rojo: ORBE.map((t) => lienzo(t, PAL.rojo)), fuego: ORBE.map((t) => lienzo(t, PAL.fuego)), alma: ORBE.map((t) => lienzo(t, PAL.alma)), veneno: ORBE.map((t) => lienzo(t, PAL.veneno))}, escudo: lienzo(ESCUDO, PAL.escudo), escudoVacio: lienzo(ESCUDO, PAL.vacio)};
  return cache;
}

// Fogonazo al disparar (apunta a la derecha; se gira hacia donde apuntas). b = borde, c = centro, w = blanco.
const FOGONAZO = [`
....b......
..b.cb..b..
...cwcc.b..
.bcwwwwwcb.
...cwcc.b..
..b.cb..b..
....b......`, `
...........
.....b.....
....cwc....
..bcwwwcb..
....cwc....
.....b.....
...........`, `
...........
......b....
...........
....b.c.b..
...........
......b....
...........`];
// Caja de madera (aguanta dos golpes), barril de pólvora (explota) y astillas que saltan al romperse.
const CAJA = `
.oooooooooooooo.
oHHHHHHHHHHHHHHo
oHLLLLLLLLLLLLMo
oHLMMMMMMMMMMLMo
oHLLLLLLLLLLLLMo
oMMMMMMMMMMMMMMo
oooooooooooooooo
oLLLLLLLLLLLLLDo
oLnMMMMMMMMMMnDo
oLMLLMMMMMMLLDDo
oLMMMLLMMLLMMMDo
oLMMMMMLLMMMMMDo
oLMMMLLMMLLMMMDo
oLMLLMMMMMMLLDDo
oLnMMMMMMMMMMnDo
oDDDDDDDDDDDDDDo
.oooooooooooooo.`;
const BARRIL = `
...oooooooo...
.ooMHHHHHHMoo.
oMHLLLLLLLLHMo
oMLMMMMMMMMLMo
oDMLLLLLLLLMDo
obbbbbbbbbbbbo
oBBBBBBBBBBBbo
oMLrrrRrrrMMDo
oMLrrRwRrrMMDo
oMLrRwywRrMMDo
oMLrrRRRrrMMDo
oBBBBBBBBBBBbo
obbbbbbbbbbbbo
oMLLMMMMMMMMDo
.oDDDDDDDDDDo.
..oooooooooo..`;
const ASTILLAS = [`
.oo.
oLMo
oMDo
.oo.`, `
oo..
oLo.
.oMo
..oo`, `
.o.
oHo
oMo
oDo
.o.`];
const MADERA = {o: '#231f30', H: '#e0a868', L: '#b47a46', M: '#8a5a34', D: '#5a3a22', n: '#3a2416', b: '#3a3f55', B: '#8a90a8', r: '#a8203a', R: '#e8484e', w: '#ffe9c0', y: '#ffd86b'};
const fogCache = {};
export function fogonazo(borde, centro) { // tres cuadros con los colores del arma
  const k = borde + centro; return fogCache[k] ||= FOGONAZO.map((t) => lienzo(t, {b: borde, c: centro, w: '#ffffff'}));
}
let props = null;
export function propsCalabozo() { return props ||= {caja: lienzo(CAJA, MADERA), barril: lienzo(BARRIL, MADERA), astillas: ASTILLAS.map((t) => lienzo(t, MADERA))}; }
