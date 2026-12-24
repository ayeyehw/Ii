// Mascotas de regalo en el navegador: la hoja de cuadros y cómo se dibuja cada una detrás de su dueño. Para elegir
// la tuya (una sola vez) se abre la adopción, el claro de noche de plaza-adopcion.js. Las reglas (lista, seguir,
// qué cuadro toca) están en plaza-mascotas.mjs.
import {cuadroMascota, nuevaMascota, seguir, olfatear, pistaCercana, siguienteMasc} from './plaza-mascotas.mjs?v=6';
import {MONTURAS, siguienteMont} from './plaza-monturas.mjs?v=2';

const C = 40; // cada cuadro de plaza/mascotas.png mide 40×40, con la mascota abajo al centro
// Afuera van un poco más chicas que en la adopción (unos 3/4), pero sin reducir el arte: el lienzo ya está ampliado
// (zoom entero), así que se elige la escala que deja cada pixel de la mascota en un número entero de pixeles de
// pantalla. Así no se pierde ningún pixel ni se deforma, aunque el zoom cambie.
const TAM = 0.75;
export const escalaMascota = (zoom) => Math.max(1, Math.round(TAM * zoom)) / zoom;
const PIE = {zorro: 39, zorroOscuro: 38, lagartija: 39, lobo: 40, pinguino: 40, robotcito: 40, orbe: 36, paraguas: 39, pajaroRojo: 34, shiba: 39, parca: 37, huesito: 39, b_conejo: 40, b_erizo: 40, b_rana: 40, b_honguito: 40, b_polilla: 46, b_mapache: 40, n_pollito: 40, n_cuervo: 40, n_hueso: 40};
let hoja = null;
export function cargar() {
  if (hoja !== null || typeof Image === 'undefined') return;
  hoja = false; const i = new Image(); i.onload = () => { hoja = i; }; i.src = './plaza/mascotas.png?v=4';
}

export function dibujar(ctx, m, t) {
  const c = hoja && cuadroMascota(m, t); if (!c) return;
  const [fila, col, espejo] = c, x = Math.round(m.x), y = Math.round(m.y), k = /^[bn]_/.test(m.id) ? 1 : escalaMascota(ctx.getTransform().a || 1); // las del Bosque son chicas de por sí
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, 7 * k, 2.5 * k, 0, 0, 7); ctx.fill();
  // el robotcito no tiene pasos: salta
  const salto = (m.id === 'robotcito' || m.id === 'b_conejo' || m.id === 'b_rana' || m.id === 'n_pollito') && m.moving ? -Math.round(Math.abs(Math.sin(t / 90)) * 3) : m.escarba ? -(Math.floor(t / (150 - 60 * m.escarba)) % 2) : 0;
  if (m.escarba) tierra(ctx, m, x, y, t, k);
  ctx.save(); ctx.translate(x, y); ctx.scale(espejo ? -k : k, k);
  ctx.drawImage(hoja, col * C, fila * C, C, C, -C / 2, salto - (PIE[m.id] ?? C), C, C);
  ctx.restore();
}

// Escarbando: la tierra salta hacia atrás en arquitos (más seguido cuanto más cerca está lo escondido) y, de vez
// en cuando, un resoplido. Todo en pixeles del mundo, sin texto ni flechas.
const TIERRA = ['#c89a64', '#a8783e', '#e2c08a', '#7a5430'];
function tierra(ctx, m, x, y, t, k) {
  const atras = m.face === 1 ? -1 : m.face === 3 ? 1 : 0, vert = m.face === 0 ? -1 : m.face === 2 ? 1 : 0, ciclo = 520 - 220 * m.escarba;
  const z = Math.max(1, Math.round(k)), ox = (atras ? -atras * 6 : 0) * k; // la tierra sale de las patas de atrás
  ctx.fillStyle = 'rgba(70,46,24,.45)'; ctx.fillRect(Math.round(x + ox - 4 * k), Math.round(y - 1), Math.round(8 * k), 2 * z); // el hoyito
  for (let i = 0; i < 4; i++) {
    const f = ((t + i * ciclo / 4) % ciclo) / ciclo, lado = (i - 1.5) * 1.6;
    const dx = (atras || (i - 1.5) * 0.7) * (5 + f * 18) + lado * (atras ? 0 : 1), dy = vert * f * 6 - Math.sin(f * Math.PI) * (10 + 6 * m.escarba);
    const g = f < 0.7 ? 2 : 1; // terrones que se deshacen al caer
    ctx.fillStyle = TIERRA[i]; ctx.fillRect(Math.round(x + ox + dx * k), Math.round(y - 2 + dy * k), g * z, g * z);
  }
  if (Math.floor(t / 900) % 3 === 0) { // resoplido: dos puntitos blancos que se deshacen delante de la nariz
    const f = (t % 900) / 900, n = m.face === 1 ? 1 : m.face === 3 ? -1 : 0, ny = m.face === 2 ? -1 : m.face === 0 ? 1 : 0;
    ctx.fillStyle = `rgba(250,250,240,${(0.85 * (1 - f)).toFixed(2)})`;
    for (let j = 0; j < 2; j++) ctx.fillRect(Math.round(x + (n * (10 + f * 6) + (j ? 1 : -1) * (1 + f * 3)) * k), Math.round(y + (ny * (4 + f * 3) - 7 - f * 3 - j * 2) * k), 2 * Math.max(1, Math.round(k)), Math.max(1, Math.round(k)));
  }
}

// Las de todos los jugadores de la escena: cada uno con masc = {id, nombre} lleva la suya detrás.
// pistas (solo para la tuya, la de yo): lo escondido cerca, en las Tierras; la mascota lo huele y escarba.
export function seguirMascotas(jugadores, dt, yo = null, pistas = null) {
  for (const [k, p] of jugadores) {
    const id = p.masc?.id;
    if (!id) { p.mascota = null; continue; }
    if (p.mascota?.id !== id) p.mascota = nuevaMascota(id, p.x, p.y);
    if (k === yo && pistas) olfatear(p.mascota, p.x, p.y, pistaCercana(p.x, p.y, pistas), dt);
    else { p.mascota.escarba = 0; seguir(p.mascota, p.x, p.y, dt); }
  }
}
// Las mete en la lista de la escena (la que se ordena por los pies), para que pasen por delante y por detrás de todo.
export function ponerMascotas(lista, jugadores, ctx, t) {
  for (const p of jugadores.values()) {
    const m = p.mascota; if (!m) continue;
    if (!hoja) { cargar(); continue; } // la hoja se pide la primera vez que alguien en la escena trae mascota
    lista.push({y: m.y, x: m.x, fn: () => dibujar(typeof ctx === 'function' ? ctx() : ctx, m, t)}); // las escenas nuevas cambian de lienzo: se pide al dibujar
  }
}

// ---------- monturas ----------
let hojaM = null;
function cargarM() { if (hojaM !== null || typeof Image === 'undefined') return; hojaM = false; const i = new Image(); i.onload = () => { hojaM = i; }; i.src = './plaza/monturas.png?v=2'; }
// La montura en el suelo bajo su jinete (x, y: los pies). Devuelve cuánto sube y cuánto se corre quien va montado.
export function dibujarMontura(ctx, id, x, y, der, anda, t) {
  const M = MONTURAS[id]; if (!M) return null; cargarM(); const f = anda ? 2 + Math.floor(t / 75) % 6 : Math.floor(t / 520) % 2, salto = anda ? [0, 1, 2, 2, 1, 0][f - 2] : 0;
  x = Math.round(x); y = Math.round(y); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 12, 3, 0, 0, 7); ctx.fill();
  if (hojaM) { ctx.save(); ctx.translate(x, y - salto); if (!der) ctx.scale(-1, 1); ctx.drawImage(hojaM, f * C, M.i * C, C, C, -C / 2, -C, C, C); ctx.restore(); }
  return {sube: M.alto + salto, dx: der ? -3 : 3};
}
export function iconoMontura(id) { // para el botón y el aviso
  const cv = document.createElement('canvas'); cv.width = 26; cv.height = 23; cargarM();
  const pinta = () => { if (!hojaM) { setTimeout(pinta, 120); return; } const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const M = MONTURAS[id]; g.drawImage(hojaM, M.ico[0], M.i * C + M.ico[1], 26, 23, 0, 0, 26, 23); }; pinta(); return cv;
}
export function botonMontura(btn, alTocar) {
  let l = [], va = null, puesto = null; btn.onclick = () => alTocar(siguienteMont(l, va));
  return function poner(tuyas = [], montada = null) {
    l = tuyas; va = montada; btn.hidden = !l.length; btn.classList.toggle('en-casa', !va); const id = va || l[0]; if (!id) return;
    if (puesto !== id) { puesto = id; btn.replaceChildren(iconoMontura(id)); } btn.setAttribute('aria-label', va ? 'Bajarte de tu montura' : 'Subirte a ' + MONTURAS[id].nombre);
  };
}

// La adopción. elegir(id, nombre) la llama la ventana al sellar (plaza.js manda la elección al servidor).
// Mientras no elijas, vuelve a salir la próxima vez que entres (plaza.js lo decide).
export function abrirRegalo(elegir, opciones) {
  if (typeof document === 'undefined') return Promise.resolve();
  return import('./plaza-adopcion.js?v=10').then((m) => m.abrirAdopcion(elegir, opciones));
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
  let masc = null, mascs = [], enCasa = false, reloj = 0;
  const pintar = () => pintarRetrato(cv, masc, enCasa, performance.now());
  btn.onclick = () => { if (masc) alTocar(siguienteMasc(masc, mascs, enCasa)); }; // da la vuelta por las tuyas y termina en casa
  return function poner(m, casa, otras = []) {
    masc = m || null; mascs = otras; enCasa = !!casa; btn.hidden = !masc; btn.classList.toggle('en-casa', enCasa);
    if (masc) { cargar(); btn.setAttribute('aria-label', (enCasa ? 'Sacar a ' : 'Guardar a ') + masc.nombre); }
    clearInterval(reloj); reloj = masc ? setInterval(pintar, 110) : 0; pintar();
  };
}

export const _p = {PIE, C};
