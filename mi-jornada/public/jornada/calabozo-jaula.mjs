// La jaula donde espera un vecino perdido: fierro viejo, paja en el piso, un plato y las rayitas de los días contados.
// Pixel por pixel a resolución de mundo; la luz viene de arriba a la izquierda. (x, y): el centro del borde de adelante.
const F = ['#120d20', '#241d38', '#3d3a5a', '#646c8c', '#9fb0bd', '#e0e6cf']; // fierro: sombra violeta → luz tibia
const O = ['#5a2c22', '#a85a24', '#e8a53a', '#ffe79a'], P = ['#4a2f2c', '#7c5434', '#b58a48', '#e2c476']; // candado y paja
export const JAULA = {medio: 19, alto: 46, fondo: 15};
export const cajaJaula = (x, y) => [x - JAULA.medio, y - JAULA.fondo, JAULA.medio * 2, JAULA.fondo];
const guarda = new Map();
const lienzo = (k, w, h, f, doc = document) => { let c = guarda.get(k); if (!c) { c = doc.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f((col, x, y, a = 1, b = 1) => { g.fillStyle = col; g.fillRect(x, y, a, b); }); guarda.set(k, c); } return c; };
const az = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };

const barra = (p, x, y, h) => { p(F[0], x - 1, y, 4, h); p(F[3], x, y, 1, h); p(F[2], x + 1, y, 1, h); p(F[4], x, y + 3, 1, Math.max(2, Math.round(h * 0.3))); };
// lo de atrás: base, barrotes del fondo y paja
const atras = () => lienzo('atras', 46, 56, (p) => {
  p(F[0], 3, 36, 40, 17); p(F[1], 4, 37, 38, 15); p('#1b1630', 5, 38, 36, 12); // el piso de la jaula
  for (let i = 0; i < 5; i++) { p(F[1], 8 + i * 7, 13, 2, 25); p(F[2], 8 + i * 7, 14, 1, 20); }
  for (let i = 0; i < 46; i++) { const x = 6 + Math.floor(az(i) * 32), y = 40 + Math.floor(az(i + 60) * 9), l = 2 + Math.floor(az(i + 120) * 3); p(P[y < 43 ? 1 : i % 3 ? 2 : 3], x, y, l, 1); if (i % 4 === 0) p(P[0], x, y + 1, l, 1); }
});
// el techo: una cúpula de cuatro cinchos con su argolla y dos eslabones
const techo = () => lienzo('techo', 46, 56, (p) => {
  const fila = [[19, 8, 8], [14, 9, 18], [10, 10, 26], [7, 11, 32], [5, 12, 36], [4, 13, 38]];
  for (const [x, y, w] of fila) { p(F[0], x - 1, y - 1, w + 2, 3); } for (const [x, y, w] of fila) p(F[2], x, y, w, 1);
  for (const [x, y, w] of fila) { p(F[4], x + 1, y, Math.max(2, Math.round(w * 0.34)), 1); p(F[1], x + w - Math.round(w * 0.25), y, Math.round(w * 0.25), 1); }
  p(F[0], 3, 13, 40, 5); p(F[2], 4, 14, 38, 3); p(F[4], 4, 14, 20, 1); p(F[3], 24, 14, 12, 1); p(F[1], 4, 16, 38, 1); for (let i = 0; i < 5; i++) { p(F[4], 8 + i * 7, 15); p(F[0], 9 + i * 7, 16); }
  p(F[0], 20, 1, 6, 8); p(F[3], 21, 2, 4, 6); p(F[0], 22, 4, 2, 3); p(F[5], 21, 2, 2, 1);
});
const frente = (abierta) => lienzo('frente' + abierta, 46, 56, (p) => {
  for (const x of [5, 11, 17, 28, 34, 39]) { if (abierta && x > 12 && x < 33) continue; barra(p, x, 17, 33); }
  p(F[0], 2, 48, 42, 7); p(F[2], 3, 49, 40, 4); p(F[4], 3, 49, 22, 1); p(F[3], 25, 49, 12, 1); p(F[1], 3, 52, 40, 1); p('#0b0816', 3, 53, 40, 1); // el zócalo
  for (const x of [6, 22, 38]) { p(F[4], x, 50); p(F[0], x + 1, 51); }
  if (!abierta) { p(F[0], 13, 39, 19, 4); p(F[3], 14, 40, 17, 1); p(F[1], 14, 41, 17, 1); p(F[0], 18, 37, 10, 12); p(F[4], 20, 38, 6, 1); p(F[3], 20, 39, 1, 2); p(F[2], 25, 39, 1, 2); p(O[1], 19, 41, 8, 7); p(O[2], 19, 41, 7, 5); p(O[3], 20, 41, 4, 1); p(O[3], 19, 42, 1, 2); p(O[0], 22, 43, 2, 3); p(O[0], 19, 47, 8, 1); }
});
// la puerta que se cae hacia adelante y queda en el piso
const puerta = () => lienzo('puerta', 26, 14, (p) => { p('rgba(10,8,20,.4)', 1, 11, 24, 3); p(F[0], 0, 1, 26, 11); p(F[2], 1, 2, 24, 9); p('#1b1630', 3, 4, 20, 5); for (const x of [6, 12, 18]) { p(F[1], x, 3, 3, 7); p(F[3], x, 3, 1, 7); } p(F[4], 1, 2, 15, 1); p(F[4], 1, 2, 1, 5); p(F[1], 1, 10, 24, 1); });
// las rayitas de los días y el plato vacío: en el piso, alrededor
const suelo = () => lienzo('suelo', 120, 60, (p) => {
  for (let i = 0; i < 40; i++) { const a = az(i + 9) * 6.283, r = 0.55 + az(i + 77) * 0.45; p(P[i % 3], Math.round(60 + Math.cos(a) * 36 * r), Math.round(34 + Math.sin(a) * 17 * r), 2 + i % 2, 1); }
  for (let g = 0; g < 4; g++) { const x = 88 + g % 2 * 13, y = 16 + (g >> 1) * 10; for (let i = 0; i < 4; i++) { p('#1a1226', x + i * 2, y, 1, 6); p('#8d86a8', x + i * 2 + 1, y, 1, 6); } if (g < 3) for (let i = 0; i < 9; i++) p('#8d86a8', x - 1 + i, y + 5 - Math.floor(i * 0.6), 1, 1); }
  p('rgba(8,6,16,.4)', 13, 45, 14, 3); p(F[0], 13, 41, 14, 5); p(F[3], 14, 41, 12, 1); p(F[2], 14, 42, 12, 2); p(F[1], 15, 44, 10, 1); p('#1b1630', 16, 42, 8, 1); p(F[5], 14, 41, 3, 1);
});
export const dibujarSueloJaula = (ctx, x, y) => ctx.drawImage(suelo(), Math.round(x) - 60, Math.round(y) - 38);
// quien: función que dibuja a la persona (o lo que haya) dentro, con los pies en (x, y - 7). ab: ms desde que se abrió (0: cerrada). tiembla: 0..1
export function dibujarJaula(ctx, x, y, clock, {quien, ab = 0, tiembla = 0} = {}) {
  const sh = tiembla ? Math.round(Math.sin(clock / 22) * 1.6 * tiembla) : 0, X = Math.round(x) - 23 + sh, Y = Math.round(y) - 54;
  ctx.fillStyle = 'rgba(8,6,16,.42)'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y) - 3, 25, 8, 0, 0, 7); ctx.fill();
  ctx.drawImage(atras(), X, Y); quien?.(Math.round(x) + sh, Math.round(y) - 7); ctx.drawImage(frente(!!ab), X, Y); ctx.drawImage(techo(), X, Y);
  if (!ab) return;
  const k = Math.min(1, ab / 260), bota = ab > 260 && ab < 420 ? Math.round(Math.sin((ab - 260) / 160 * Math.PI) * 3) : 0, h = Math.max(3, Math.round(33 * (1 - k) + 14 * k)); // se vuelca y rebota una vez
  ctx.drawImage(puerta(), Math.round(x) - 13, Math.round(y) - Math.round(33 * (1 - k)) + 1 - bota, 26, h);
}
