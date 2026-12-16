// Mascotas de regalo en el navegador: la hoja de cuadros y cómo se dibuja cada una detrás de su dueño. Para elegir
// la tuya (una sola vez) se abre la adopción, el claro de noche de plaza-adopcion.js. Las reglas (lista, seguir,
// qué cuadro toca) están en plaza-mascotas.mjs.
import {cuadroMascota, nuevaMascota, seguir} from './plaza-mascotas.mjs?v=2';

const C = 40; // cada cuadro de plaza/mascotas.png mide 40×40, con la mascota abajo al centro (la usa la adopción)
// En la plaza y las Tierras van achicadas al porte de los personajes: plaza/mascotas-chicas.png, la misma hoja al 60 %
// (cuadros de 24×24, hecha con un promedio por caja para que no se rompan los bordes).
const CH = 24, K = CH / C;
// Dónde quedan los pies dentro del cuadro (la fila de abajo con píxeles), para pararlas en el suelo.
const PIE = {zorro: 39, zorroOscuro: 38, lagartija: 39, lobo: 40, pinguino: 40, robotcito: 40, orbe: 36, paraguas: 39, pajaroRojo: 34, shiba: 39, parca: 37};
let hoja = null;
export function cargar() {
  if (hoja !== null || typeof Image === 'undefined') return;
  hoja = false; const i = new Image(); i.onload = () => { hoja = i; }; i.src = './plaza/mascotas-chicas.png?v=1';
}

export function dibujar(ctx, m, t) {
  const c = hoja && cuadroMascota(m, t); if (!c) return;
  const [fila, col, espejo] = c, x = Math.round(m.x), y = Math.round(m.y), pie = Math.round((PIE[m.id] ?? C) * K);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, 5, 1.8, 0, 0, 7); ctx.fill();
  // el robotcito no tiene pasos: salta
  const salto = m.id === 'robotcito' && m.moving ? -Math.abs(Math.sin(t / 90)) * 2 : 0;
  ctx.save(); ctx.translate(x, Math.round(y - pie + salto));
  if (espejo) ctx.scale(-1, 1);
  ctx.drawImage(hoja, col * CH, fila * CH, CH, CH, -CH / 2, 0, CH, CH);
  ctx.restore();
}

// Las de todos los jugadores de la escena: cada uno con masc = {id, nombre} lleva la suya detrás.
export function seguirMascotas(jugadores, dt) {
  for (const p of jugadores.values()) {
    const id = p.masc?.id;
    if (!id) { p.mascota = null; continue; }
    if (p.mascota?.id !== id) p.mascota = nuevaMascota(id, p.x, p.y);
    seguir(p.mascota, p.x, p.y, dt);
  }
}
// Las mete en la lista de la escena (la que se ordena por los pies), para que pasen por delante y por detrás de todo.
export function ponerMascotas(lista, jugadores, ctx, t) {
  for (const p of jugadores.values()) {
    const m = p.mascota; if (!m) continue;
    if (!hoja) { cargar(); continue; } // la hoja se pide la primera vez que alguien en la escena trae mascota
    lista.push({y: m.y, fn: () => dibujar(ctx, m, t)});
  }
}

// La adopción. elegir(id, nombre) la llama la ventana al sellar (plaza.js manda la elección al servidor).
// Mientras no elijas, vuelve a salir la próxima vez que entres (plaza.js lo decide).
export function abrirRegalo(elegir, opciones) {
  if (typeof document === 'undefined') return Promise.resolve();
  return import('./plaza-adopcion.js?v=3').then((m) => m.abrirAdopcion(elegir, opciones));
}

export const _p = {PIE, C, CH};
