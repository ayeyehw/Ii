// Mascotas de regalo en el navegador: la hoja de cuadros y cómo se dibuja cada una detrás de su dueño. Para elegir
// la tuya (una sola vez) se abre la adopción, el claro de noche de plaza-adopcion.js. Las reglas (lista, seguir,
// qué cuadro toca) están en plaza-mascotas.mjs.
import {cuadroMascota, nuevaMascota, seguir} from './plaza-mascotas.mjs?v=2';

const C = 40; // cada cuadro de plaza/mascotas.png mide 40×40, con la mascota abajo al centro
// Afuera van un poco más chicas que en la adopción (unos 3/4), pero sin reducir el arte: el lienzo ya está ampliado
// (zoom entero), así que se elige la escala que deja cada pixel de la mascota en un número entero de pixeles de
// pantalla. Así no se pierde ningún pixel ni se deforma, aunque el zoom cambie.
const TAM = 0.75;
export const escalaMascota = (zoom) => Math.max(1, Math.round(TAM * zoom)) / zoom;
const PIE = {zorro: 39, zorroOscuro: 38, lagartija: 39, lobo: 40, pinguino: 40, robotcito: 40, orbe: 36, paraguas: 39, pajaroRojo: 34, shiba: 39, parca: 37};
let hoja = null;
export function cargar() {
  if (hoja !== null || typeof Image === 'undefined') return;
  hoja = false; const i = new Image(); i.onload = () => { hoja = i; }; i.src = './plaza/mascotas.png?v=1';
}

export function dibujar(ctx, m, t) {
  const c = hoja && cuadroMascota(m, t); if (!c) return;
  const [fila, col, espejo] = c, x = Math.round(m.x), y = Math.round(m.y), k = escalaMascota(ctx.getTransform().a || 1);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, 7 * k, 2.5 * k, 0, 0, 7); ctx.fill();
  // el robotcito no tiene pasos: salta
  const salto = m.id === 'robotcito' && m.moving ? -Math.round(Math.abs(Math.sin(t / 90)) * 3) : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(espejo ? -k : k, k);
  ctx.drawImage(hoja, col * C, fila * C, C, C, -C / 2, salto - (PIE[m.id] ?? C), C, C);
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
  return import('./plaza-adopcion.js?v=4').then((m) => m.abrirAdopcion(elegir, opciones));
}

export const _p = {PIE, C};
