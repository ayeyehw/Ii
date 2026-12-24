// Monturas: las sueltan los jefes. Sirven para llegar antes por la plaza y las Tierras; abajo, en el calabozo, no entran.
// Te bajas solo al pelear, picar, rodar, pescar o sentarte, y también si te pegan.
// i: su fila en plaza/monturas.png. alto: a qué altura va sentado quien la monta. ico: qué trozo del cuadro sale en el botón
export const MONTURAS = {
  caballito: {i: 0, nombre: 'Caballito de madera', txt: 'Cruje al galopar. No come, pero igual pide azúcar.', vel: 1.45, alto: 9, ico: [7, 17]},
  femur: {i: 1, nombre: 'Fémur', txt: 'Era del Rey Huesardo. Te eligió a ti y a tu pierna.', vel: 1.5, alto: 11, ico: [13, 15]},
};
export const esMontura = (id) => typeof id === 'string' && Object.hasOwn(MONTURAS, id);
export const limpiarMonts = (l) => (Array.isArray(l) ? [...new Set(l.filter(esMontura))] : []);
export const BAJA_DE = new Set(['hit', 'especial', 'rodar', 'throw', 'sit', 'pull', 'pesca', 'calabozo']);
// el botón da la vuelta por las tuyas y termina a pie
export const siguienteMont = (tuyas, va) => tuyas[va ? tuyas.indexOf(va) + 1 : 0] || null;
