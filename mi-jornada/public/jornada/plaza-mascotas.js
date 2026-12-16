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
  return import('./plaza-adopcion.js?v=5').then((m) => m.abrirAdopcion(elegir, opciones));
}

// ---------- guardarla y sacarla ----------
// Un botón chico arriba a la derecha con la cara de tu mascota, que se mueve como ella. Al tocarlo se va a casa:
// en el botón queda su sombra durmiendo (con zetas doradas) y nadie la ve en la plaza hasta que la vuelvas a sacar.
const RET = 22; // el retrato: un cuadro de 22×22 de la mascota de frente, centrado en la cabeza (los pies quedan fuera)
const cajas = new Map(); // id → caja de la mascota dentro de su cuadro, juntando los cuadros de quieto (para que no salte)
function cajaDe(id, frente) {
  if (cajas.has(id)) return cajas.get(id);
  const c = document.createElement('canvas'); c.width = C * 4; c.height = C; const x = c.getContext('2d');
  x.drawImage(hoja, 0, frente * C, C * 4, C, 0, 0, C * 4, C);
  const d = x.getImageData(0, 0, C * 4, C).data; let a = C, b = C, e = -1;
  for (let py = 0; py < C; py++) for (let px = 0; px < C * 4; px++) if (d[(py * C * 4 + px) * 4 + 3] > 20) { const cx = px % C; a = Math.min(a, cx); e = Math.max(e, cx); b = Math.min(b, py); }
  const caja = e < 0 ? {cx: C / 2, top: 0} : {cx: Math.round((a + e + 1) / 2), top: b};
  cajas.set(id, caja); return caja;
}
const Z = ['####', '..#.', '.#..', '####'];
function pintarRetrato(cv, masc, enCasa, t) {
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height);
  const c = hoja && masc && cuadroMascota({id: masc.id, face: 0, moving: false}, enCasa ? 0 : t); if (!c) return;
  const [fila, col] = c, k = cajaDe(masc.id, fila);
  const sx = Math.max(0, Math.min(C - RET, k.cx - RET / 2)), sy = Math.max(0, Math.min(C - RET, k.top - 1));
  const baja = enCasa ? 5 : 0; // dormida se acurruca más abajo y deja lugar arriba para las zetas
  x.drawImage(hoja, col * C + sx, fila * C + sy, RET, RET - baja, 0, baja, RET, RET - baja);
  if (!enCasa) return;
  // guardada: queda su sombra, y arriba unas zetas que suben despacio
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(26,30,58,.62)'; x.fillRect(0, 0, RET, RET);
  x.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 2; i++) {
    const v = ((t / 1600) + i * 0.5) % 1, zx = RET - 7 + Math.round(v * 2), zy = 5 - Math.round(v * 5);
    x.globalAlpha = Math.min(1, (1 - v) * 1.8); x.fillStyle = '#d3bc8e';
    Z.forEach((r, ry) => [...r].forEach((ch, rx) => { if (ch === '#') x.fillRect(zx + rx, zy + ry, 1, 1); }));
  }
  x.globalAlpha = 1;
}
export function retrato(masc) {
  const cv = document.createElement('canvas'); cv.width = cv.height = RET; pintarRetrato(cv, masc, false, 0); return cv;
}
const DICHOS = {
  casa: ['{n} se va a tu casa. Promete no tocar nada.', '{n} vuelve a casa. Te deja la cama tibia.', '{n} se va a dormir. Sueña contigo, o con comida.'],
  fuera: ['{n} vuelve a tu lado como si nunca se hubiera ido.', '{n} te encontró. Siempre te encuentra.', '{n} sale de un salto. Te estaba esperando en la puerta.'],
};
export const dichoCasa = (masc, enCasa) => { const l = DICHOS[enCasa ? 'casa' : 'fuera']; return l[Math.floor(Math.random() * l.length)].replace('{n}', masc.nombre); };
// btn: el botón del HUD. Devuelve poner(masc, enCasa) para mostrarlo con la mascota que toca (o esconderlo sin mascota).
export function botonMascota(btn, alTocar) {
  const cv = document.createElement('canvas'); cv.width = cv.height = RET; btn.replaceChildren(cv);
  let masc = null, enCasa = false, reloj = 0;
  const pintar = () => pintarRetrato(cv, masc, enCasa, performance.now());
  btn.onclick = () => { if (masc) alTocar(!enCasa); };
  return function poner(m, casa) {
    masc = m || null; enCasa = !!casa; btn.hidden = !masc; btn.classList.toggle('en-casa', enCasa);
    if (masc) { cargar(); btn.setAttribute('aria-label', (enCasa ? 'Sacar a ' : 'Guardar a ') + masc.nombre); }
    clearInterval(reloj); reloj = masc ? setInterval(pintar, 110) : 0; pintar();
  };
}

export const _p = {PIE, C};
