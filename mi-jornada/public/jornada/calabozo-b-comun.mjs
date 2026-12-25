// Lo que comparten los enemigos nuevos de cada zona (calabozo-b-*.mjs): TODOS sus números juntos, en NUM, y los ayudantes de siempre.
// vida, vel (px/s), r (cuerpo), dano (corazones; el calabozo lo ajusta por piso). Los tiempos van en ms. suelta: ingrediente para el fogón.
// zona y sale: cuántas veces entra a la bolsa de su zona desde cada uno de sus cuatro pisos (se estrena en el primero que no es 0 y sigue saliendo más abajo). tope: máximo por sala.
export const NUM = {
  // ---- Cripta ----
  J: {zona: 'cripta', sale: [0, 2, 1, 0], tope: 2, vida: 6, vel: 34, r: 6, dano: 0.5, suelta: 'hueso', casa: 2, corre: 66, asoma: 540, tira: 520, tiros: 3, abre: 0.24, bala: 138, espera: 1500, rondas: 2}, // inquilino; casa: golpes que aguanta el jarrón
  X: {zona: 'cripta', sale: [0, 1, 1, 1], tope: 1, vida: 13, vel: 34, r: 8, dano: 0.5, suelta: 'hueso', avisa: 720, corre: 255, choque: 1500, estrella: 1, atropella: 0.3, espera: 1500, abierto: 2}, // carroza; estrella: lo que duele chocar adentro; atropella: parte de la vida que le quita a otro monstruo
  Y: {zona: 'cripta', sale: [0, 0, 1, 1], tope: 1, vida: 9, vel: 26, r: 7, dano: 0.5, suelta: 'ojo', llora: 2500, susto: 1000, revive: 4, vuelve: 0.5, grita: 800, espera: 2600, gotas: 11}, // plañidera; vuelve: con cuánta vida se levanta el caído
  // ---- Catedral ----
  U: {zona: 'catedral', sale: [1, 0, 1, 0], tope: 1, vida: 12, vel: 28, r: 7, dano: 1, suelta: 'aji', avisa: 620, sopla: 380, vuela: 88, dura: 3400, papa: 3000, pasa: 0.45, espera: 2600, huye: 60}, // candelero; papa: cuánto te queda con la llama encima; pasa: parte de la vida que le quita al que se la pegas
  t: {zona: 'catedral', sale: [0, 2, 0, 1], tope: 1, vida: 7, vel: 52, r: 6, dano: 0.5, suelta: 'pluma', ancho: 33, lejos: 60, tensa: 500, corre: 190, barre: 640, jadea: 1150, viuda: 1.05}, // hermanas del cordón (vida de cada una)
  s: {zona: 'catedral', sale: [0, 0, 0, 0], tope: 3, vida: 5, vel: 40, r: 6, dano: 0.5, suelta: 'vidrio', corre: 235, espera: 1500}, // santos de los vitrales: solo los trae Vitriel
  // ---- Fortaleza ----
  B: {zona: 'fortaleza', sale: [2, 0, 1, 0], tope: 1, vida: 8, vel: 74, r: 6, dano: 0.5, suelta: 'polvora', radio: 56, corre: 1.4, paso: 7, puntos: 30, prende: 640, chispa: 230, arde: 620, susto: 1000, espera: 1900, quema: 0.25}, // polvorilla; puntos: largo del reguero
  W: {zona: 'fortaleza', sale: [0, 2, 0, 1], tope: 1, vida: 12, vel: 30, r: 7, dano: 1, suelta: 'carne', cuenta: [1300, 2200], primera: 700, oye: 48, gira: 340, gracia: 170, mira: 950, tolera: 5, pilla: 240, bala: 330, abre: 0.62, largo: 190, espalda: 1.5}, // centinela; oye: a esta distancia te siente los pasos y se da vuelta antes; tolera: px que puedes moverte sin que te vea
  // ---- Infierno ----
  p: {zona: 'infierno', sale: [0, 2, 0, 1], tope: 2, vida: 12, vel: 30, r: 8, dano: 0.5, suelta: 'aji', golpe: 0.17, enfria: 0.07, avisa: 700, vapor: 1800, giro: 2.1, largo: 78, abierta: 2400, tapada: 0.55, abierto: 2}, // olla; golpe: presión que suma cada golpe tuyo; tapada: parte del daño que le entra con la tapa puesta
  j: {zona: 'infierno', sale: [2, 0, 1, 0], tope: 2, vida: 8, vel: 38, r: 6, dano: 0.5, suelta: 'vidrio', platos: 4, avisa: 400, lanza: 280, vuela: 200, vuelve: 235, silba: 720, espera: 1700, dura: 5200}, // pinche
};
export const PRIMERA = 550; // ms desde que está despierto hasta su primera jugada: que alcance a mostrar lo suyo antes de caer
export const TAU = Math.PI * 2, W = 56, H = 44, PX = 28, PY = 35; // cuadros de calabozo/bichos/*.png, pie en (28, 35), mirando a la derecha
export const pasa = (m, st, t) => { m.st = st; m.t = t; m.pego = 0; m.sono = 0; };
export const lejos = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const camina = (J, m, o, v, dt) => { const r = J.rumbo(m, o, Math.atan2(o.y - m.y, o.x - m.x)); m.x += Math.cos(r) * v * dt; m.y += Math.sin(r) * v * dt; m.mueve = true; };
// se aparta de o; si lo acorralas, se escurre por el costado
export function huye(J, m, o, v, dt) {
  const a = Math.atan2(o.y - m.y, o.x - m.x), x0 = m.x, y0 = m.y, q = v * dt; m.x -= Math.cos(a) * q; m.y -= Math.sin(a) * q; J.chocar(m, m.r); m.mueve = true;
  if (Math.hypot(m.x - x0, m.y - y0) < q * 0.4) { const g = a + Math.PI / 2 * ((m.fase || 0) % 2 < 1 ? 1 : -1); m.x += Math.cos(g) * q; m.y += Math.sin(g) * q; }
}
// se queda entre cerca y lejos_ de o
export function ronda(J, m, o, d, cerca, lejos_, v, dt) { if (d < cerca) huye(J, m, o, v, dt); else if (d > lejos_) camina(J, m, o, v, dt); }
export const de = (e, ms, n) => Math.max(0, Math.min(n - 1, Math.floor(e / ms * n)));
export const gira = (t, m, ms, n) => Math.floor((t + (m.fase || 0)) / ms) % n;
export const distSeg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k); };
export const px = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
// un polígono convexo pintado fila por fila, a píxel (nada de bordes suaves)
export function llena(ctx, pts) {
  const ys = pts.map((p) => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) { let a = 1e9, b = -1e9; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= y + 0.5) === (q[1] <= y + 0.5)) return; const x = p[0] + (q[0] - p[0]) * (y + 0.5 - p[1]) / (q[1] - p[1]); a = Math.min(a, x); b = Math.max(b, x); }); if (b > a) ctx.fillRect(Math.round(a), y, Math.round(b) - Math.round(a), 1); }
}
export const disco = (ctx, c, x, y, r) => { ctx.fillStyle = c; x = Math.round(x); y = Math.round(y); for (let j = -Math.floor(r); j <= r; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - j * j))); if (w) ctx.fillRect(x - w, y + j, w * 2, 1); } };
