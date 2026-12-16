// Bichos nuevos de las Tierras Calladas, con arte de prototipo (CrossCode y Deltarune; solo para probar, se cambia después):
// la tortuga de púas que se esconde y sale rodando, el Trigenbu del tridente que gira, y el fantasma que flota de noche en la Bruma.
// Cada hoja es una grilla de cuadros iguales con los pies abajo al centro; una fila por animación.
const HOJAS = {
  tortuga: {src: './plaza/bicho-tortuga.png?v=1', w: 24, h: 24, a: {arriba: [0, 3], lado: [1, 3], abajo: [2, 3], esconde: [3, 7], rueda: [4, 9], gira: [5, 6]}},
  trigenbu: {src: './plaza/bicho-trigenbu.png?v=1', w: 54, h: 48, a: {arriba: [0, 8], lado: [1, 7], abajo: [2, 7], prepara: [3, 3], golpe: [4, 2], cae: [5, 1]}},
  fantasma: {src: './plaza/bicho-fantasma.png?v=1', w: 32, h: 33, a: {flota: [0, 5]}},
};
const IMG = {}, BLANCO = {};
function hoja(k) {
  if (IMG[k] !== undefined) return IMG[k];
  IMG[k] = null;
  if (typeof Image === 'undefined') return null;
  const i = new Image(); i.onload = () => { IMG[k] = i; }; i.src = HOJAS[k].src;
  return null;
}
function blanca(k) { // la silueta blanca para el destello del golpe
  if (BLANCO[k]) return BLANCO[k];
  const i = IMG[k]; if (!i) return null;
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
  const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  return (BLANCO[k] = c);
}
export function cargar() { for (const k in HOJAS) hoja(k); }
const prog = (d, dur, n) => Math.min(n - 1, Math.floor(Math.max(0, Math.min(0.999, d / dur)) * n));

// Qué cuadro toca: [anim, columna, espejo]. face: 0 abajo, 1 derecha, 2 arriba, 3 izquierda (como en plaza-tierras).
export function cuadro(k, m, t, {avisa, ataca, herido, muerta, fase = 0} = {}) {
  const H = HOJAS[k], face = m.face ?? 0, izq = face === 3 || (face !== 1 && !!m.flip);
  const paso = (an, ms) => [an, Math.floor((t + fase) / ms) % H.a[an][1], izq];
  const dir = face === 2 ? 'arriba' : face === 0 ? 'abajo' : 'lado';
  if (k === 'fantasma') return paso('flota', 150);
  if (k === 'tortuga') {
    if (muerta) return ['esconde', Math.min(6, 3 + prog(t - muerta, 420, 4)), izq]; // se mete en el caparazón y se queda
    if (ataca) return ['rueda', Math.floor(t / 45) % 9, izq]; // sale rodando
    if (avisa) return ['esconde', prog(t - m.prepAt, m.prepMs, 7), izq]; // se asusta y se esconde: ojo, que viene
    if (herido) return ['esconde', 0, izq];
    return m.moving ? paso(dir, 150) : [dir, 0, izq];
  }
  // Trigenbu
  if (muerta) return ['cae', 0, izq];
  if (ataca) return ['golpe', prog(t - m.atkAt, 380, 2), izq]; // el giro del tridente
  if (avisa) return ['prepara', prog(t - m.prepAt, m.prepMs, 3), izq];
  return m.moving ? paso(dir, 110) : [dir, Math.floor((t + fase) / 260) % 2, izq];
}

// Dibuja el bicho con los pies en (m.x, m.y). Devuelve false si la hoja aún no carga (quien llama dibuja otra cosa).
export function dibujar(ctx, k, m, t, opc = {}) {
  const H = HOJAS[k], img = hoja(k) || IMG[k]; if (!H || !img) return false;
  const [an, col, izq] = cuadro(k, m, t, opc), [fila] = H.a[an], esc = opc.esc ?? 1;
  const w = H.w * esc, h = H.h * esc, flota = k === 'fantasma' ? Math.sin(t / 300 + (opc.fase || 0)) * 2 - 3 : 0;
  ctx.save();
  ctx.translate(Math.round(m.x + (opc.herido ? Math.sin(t / 20) : 0)), Math.round(m.y + flota));
  if (izq) ctx.scale(-1, 1);
  ctx.drawImage(img, col * H.w, fila * H.h, H.w, H.h, -w / 2, -h + 2 * esc, w, h);
  if (opc.blanco) { const b = blanca(k); if (b) { ctx.globalAlpha *= 0.85; ctx.drawImage(b, col * H.w, fila * H.h, H.w, H.h, -w / 2, -h + 2 * esc, w, h); } }
  ctx.restore();
  return true;
}
export const _p = {HOJAS};
