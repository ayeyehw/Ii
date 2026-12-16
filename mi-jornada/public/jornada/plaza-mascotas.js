// Mascotas de regalo en el navegador: la hoja de cuadros y cómo se dibuja cada una detrás de su dueño. Para elegir
// la tuya (una sola vez) se abre la adopción, el claro de noche de plaza-adopcion.js. Las reglas (lista, seguir,
// qué cuadro toca) están en plaza-mascotas.mjs.
import {cuadroMascota} from './plaza-mascotas.mjs?v=2';

const C = 40; // cada cuadro de plaza/mascotas.png mide 40×40, con la mascota abajo al centro
// Dónde quedan los pies dentro del cuadro (la fila de abajo con píxeles), para pararlas en el suelo.
const PIE = {zorro: 39, zorroOscuro: 38, lagartija: 39, lobo: 40, pinguino: 40, robotcito: 40, orbe: 36, paraguas: 39, pajaroRojo: 34, shiba: 39, parca: 37};
let hoja = null;
export function cargar() {
  if (hoja !== null || typeof Image === 'undefined') return;
  hoja = false; const i = new Image(); i.onload = () => { hoja = i; }; i.src = './plaza/mascotas.png?v=1';
}

export function dibujar(ctx, m, t) {
  const c = hoja && cuadroMascota(m, t); if (!c) return;
  const [fila, col, espejo] = c, x = Math.round(m.x), y = Math.round(m.y), pie = PIE[m.id] ?? C;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, 7, 2.5, 0, 0, 7); ctx.fill();
  // el robotcito no tiene pasos: salta
  const salto = m.id === 'robotcito' && m.moving ? -Math.abs(Math.sin(t / 90)) * 3 : 0;
  ctx.save(); ctx.translate(x, Math.round(y - pie + salto));
  if (espejo) ctx.scale(-1, 1);
  ctx.drawImage(hoja, col * C, fila * C, C, C, -C / 2, 0, C, C);
  ctx.restore();
}

// La adopción. elegir(id, nombre) la llama la ventana al sellar (plaza.js manda la elección al servidor).
// Mientras no elijas, vuelve a salir la próxima vez que entres.
export function abrirRegalo(elegir, opciones) {
  if (typeof document === 'undefined') return Promise.resolve();
  return import('./plaza-adopcion.js?v=1').then((m) => m.abrirAdopcion(elegir, opciones));
}

export const _p = {PIE, C};
