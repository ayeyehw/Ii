// Las Tierras Calladas en el teléfono: bestias con las hojas del calabozo, recursos que se pueden sacar,
// entradas a las mazmorras, obeliscos, fogatas, fragmentos de historia, minimapa y el cielo raro (niebla, luna roja).
// Todo lo dibuja quien lo llama (plaza.js); este módulo no toca el DOM salvo para cargar imágenes.
import {luzVeta, MAPA_TIERRAS, ARBOLES_ZONA, ZONAS, DUNGEONS, OBELISCOS, SANTUARIOS, FRAGMENTOS_TIERRAS, COFRES_ESCONDIDOS, COFRES_CAMPO, CAMPOS, SECRETOS_TIERRAS, RECURSOS, BENDICIONES_MUNDO, zonaDe, zonaSegura, nieblaEn, lunaRoja, lunaFalta, esNoche, TW, TH, CAMINOS, BRUMA} from './plaza-tierras.mjs';
import {SOMBRAS} from './plaza-mundo.mjs';
import {sueloEn, SUELO} from './tierras-geo.mjs';
import * as VIDA from './plaza-vida.js?v=2'; // el clima de cada bioma y los bichos que se espantan
import * as SEN from './plaza-senales.js?v=3'; // rayos de los santuarios, humo de campamentos, cuervos y secretos chicos
import * as ARB from './plaza-arbol.js?v=2'; // el Árbol Viejo y su espíritu, que recibe las hojitas
import * as INTRO from './plaza-intro.js?v=1'; // el video de la primera salida al mundo abierto
import * as FLO from './plaza-flora.js?v=4';
import * as SEC from './plaza-secretos.js?v=1'; // los cuatro secretos: comedor perdido, reloj de control, madriguera y aleta // adornos chicos de prototipo: matas y brasas de la Quemada, flores y bambú de la Bruma

const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const A = {listo: false};
// Recolorea solo los verdes (igual que en el calabozo: el zombi rabioso es rojizo, el de piedra gris).
function teñir(img, fn) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] && a[i + 1] > a[i] + 12 && a[i + 1] > a[i + 2]) { const [r, gg, b] = fn(a[i], a[i + 1], a[i + 2]); a[i] = r; a[i + 1] = gg; a[i + 2] = b; }
  g.putImageData(d, 0, 0); return c;
}
function todo(img, fn) { // recolorea todo el sprite (brasa, alma en pena)
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const [r, gg, b, al] = fn(a[i], a[i + 1], a[i + 2], a[i + 3]); a[i] = r; a[i + 1] = gg; a[i + 2] = b; if (al !== undefined) a[i + 3] = al; }
  g.putImageData(d, 0, 0); return c;
}
const BLANCOS = new WeakMap();
function blanco(img) {
  let c = BLANCOS.get(img); if (c) return c;
  c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  BLANCOS.set(img, c); return c;
}
// Hojas de 72×46 del calabozo (orco, sangre, demonio, soldado).
const SPR = {
  orco: {cx: 35, fy: 35, idle: [0, 6], walk: [1, 8], attack01: [2, 6], attack02: [3, 6], hurt: [4, 4], death: [5, 4]},
  soldado: {cx: 30, fy: 38, idle: [0, 6], walk: [1, 8], attack01: [2, 6], attack02: [3, 6], attack03: [4, 9], hurt: [5, 4], death: [6, 4]},
  sangre: {cx: 32, fy: 36, idle: [0, 6], walk: [1, 8], attack01: [2, 8], attack02: [3, 8], hurt: [4, 4], death: [5, 4]},
  demonio: {cx: 33, fy: 37, idle: [0, 6], walk: [1, 8], attack01: [2, 7], attack02: [3, 7], hurt: [4, 4], death: [5, 4]},
};
SPR.brujo = SPR.soldado;
// tiradores, magos e invocadores de cada bioma: el soldado teñido con el color de su tierra (el luz de cada uno)
const TINTES = {cazador: [150, 175, 95], chaman: [90, 210, 175], pastor: [205, 185, 115], arqBruma: [140, 160, 205], bruja: [185, 115, 235], llamador: [125, 85, 175],
  arqCeniza: [175, 95, 85], cenizo: [205, 145, 95], hechicero: [95, 145, 245], runero: [225, 195, 125], arqHueso: [232, 222, 192], vidente: [195, 240, 250], nigromante: [95, 160, 105]};
for (const k of Object.keys(TINTES)) SPR[k] = SPR.soldado;
// el color de la magia de cada mago (la bola, la marca en el suelo y el estallido)
const MAGIA = {chaman: '#7affc8', bruja: '#d08aff', brasa: '#ff8a3a', hechicero: '#7ab8ff', vidente: '#c8f4ff'};
export const colorMagia = (k) => MAGIA[k] || '#d08aff';

export function cargarTierras() {
  INTRO.primeraVez(); // solo la primera vez en este teléfono
  FLO.cargar();
  if (A.pide) return A.pide;
  A.pide = (async () => {
    const [zq, zc, zg, zm] = await Promise.all(['z-quieto', 'z-corre', 'z-golpe', 'z-muere'].map((n) => cargar(`./calabozo/${n}.png?v=1`)));
    if (zq && zc) {
      const rojo = (r, g, b) => [Math.min(255, g * 1.05 + 30), r * 0.55, b * 0.45], piedra = (r, g, b) => [g * 0.62, g * 0.68, g * 0.82];
      A.z = {q: zq, c: zc, g: zg, m: zm}; A.r = {q: teñir(zq, rojo), c: teñir(zc, rojo), g: zg, m: zm}; A.G = {q: teñir(zq, piedra), c: teñir(zc, piedra), g: zg, m: zm};
    }
    A.spr = {};
    await Promise.all(['orco', 'sangre', 'demonio', 'soldado'].map(async (n) => { A.spr[n] = await cargar(`./calabozo/e-${n}.png?v=1`); }));
    if (A.spr.soldado) for (const [k, c] of Object.entries(TINTES)) A.spr[k] = todo(A.spr.soldado, (r, g, b) => { const l = (r + g + b) / 765 * 1.55; return [Math.min(255, c[0] * l), Math.min(255, c[1] * l), Math.min(255, c[2] * l)]; });
    if (A.spr.soldado) A.spr.brujo = todo(A.spr.soldado, (r, g, b) => { const l = (r + g + b) / 3; return [Math.min(255, l * 1.35 + 30), l * 0.55, l * 0.4]; });
    A.portal = await cargar('./plaza/portal.png?v=1');
    A.inf = await cargar('./calabozo/infierno.png?v=1'); // braseros y pilares de la Tierra Quemada
    const atlas = await cargar('./plaza/atlas.png?v=3');
    if (atlas) { // las rocas de la Tierra Quemada son de basalto: sin pasto verde al pie
      A.basalto = {};
      for (const [k, [sx, sy, w, h]] of Object.entries(ROCAS)) {
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(atlas, sx, sy, w, h, 0, 0, w, h);
        A.basalto[k] = todo(c, (r, g, b, a) => { if (g > r + 12 && g > b) return [44, 26, 37, a > 0 ? 255 : 0]; const l = (r + g + b) / 765; return [Math.round(18 + 170 * l), Math.round(10 + 100 * l), Math.round(16 + 104 * l)]; });
      }
    }
    if (atlas) A.arb = arbolesBiomas(atlas);
    A.seco = await cargar('./plaza/arbol-seco.png?v=1');
    A.cem = await cargar('./plaza/cementerio.png?v=1'); // lápidas, sarcófagos, urnas y candelabros del cementerio
    A.rui = await cargar('./plaza/ruinas.png?v=1'); // columnas, pedestales, muros caídos y jarrones de las ruinas
    A.torre = await cargar('./plaza/ruinas-torre.png?v=1'); // la torre partida: se ve desde lejos y marca dónde está la mazmorra
    A.arco = await cargar('./plaza/ruinas-arco.png?v=1'); // el arco roto por donde se entra a las Ruinas
    A.capilla = await cargar('./plaza/bruma-capilla.png?v=1'); // la capilla hundida de la ciénaga: el hito del Bosque de la Bruma
    A.linterna = await cargar('./plaza/bruma-linterna.png?v=1'); // linternas de piedra con fuego verde: la puerta de la ciénaga y la laguna
    if (A.portal) { // un portal por zona, con el color de la zona (lo blanco del centro se queda blanco)
      A.portalZona = {};
      for (const [k, z] of Object.entries(ZONAS)) {
        const n = parseInt(z.color.slice(1), 16), zc = [n >> 16, (n >> 8) & 255, n & 255];
        A.portalZona[k] = todo(A.portal, (r, g, b) => { const l = Math.max(r, g, b) / 255, w = Math.max(0, Math.min(r, g, b) / 255 - 0.45) * 1.8 * 255; return zc.map((c) => Math.min(255, Math.round(c * (0.35 + l) + w))); });
      }
      const zc = [180, 140, 255]; // la grieta: violeta de base; al dibujarla le va girando el tono
      A.portalGrieta = todo(A.portal, (r, g, b) => { const l = Math.max(r, g, b) / 255, w = Math.max(0, Math.min(r, g, b) / 255 - 0.45) * 1.8 * 255; return zc.map((c) => Math.min(255, Math.round(c * (0.35 + l) + w))); });
      const zg = [95, 214, 224]; // la guarida de las linternas: celeste de farol
      A.portalGuarida = todo(A.portal, (r, g, b) => { const l = Math.max(r, g, b) / 255, w = Math.max(0, Math.min(r, g, b) / 255 - 0.45) * 1.8 * 255; return zg.map((c) => Math.min(255, Math.round(c * (0.35 + l) + w))); });
    }
    A.listo = true;
  })();
  return A.pide;
}

const esBestia = (k) => !!SOMBRAS[k]?.prep;
const COFRES = [...COFRES_ESCONDIDOS, ...COFRES_CAMPO], cofrePorId = (i) => COFRES.find((c) => c.id === i);
export {esBestia, COFRES, cofrePorId, CAMPOS, SECRETOS_TIERRAS};
// La Grieta y la Guarida esperan su visto bueno: en el juego publicado no se ven; con ?prueba sí (para revisarlas).
const PRUEBA = typeof location !== 'undefined' && new URLSearchParams(location.search).has('prueba');
// De momento solo el arco de la Guarida existe en el mundo y en el mapa; los otros portales no se dibujan (con ?prueba
// se ven sellados, para revisarlos).
const ENTRADAS = DUNGEONS.filter((d) => d.guarida), SELLADAS = PRUEBA ? DUNGEONS.filter((d) => !d.guarida) : [];
const cara = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2));
const COLOR_TIER = ['', '#cfeec0', '#ffe07a', '#ff9a5a', '#ff5a6a'];

// Una bestia de las Tierras. m viene de plaza.js (x, y, tx, ty, moving, flip, hurtUntil, blanco, atkAt, nace, hp, max, t)
// y de los avisos del servidor (prepAt, prepMs, pa).
// Dónde estás tú (lo fija plaza.js cada cuadro): en el Bosque de Bruma las bestias lejanas se pierden en la niebla.
export const yo = {me: null, sombras: null};
const enBruma = (m) => { if (!yo.me || zonaDe(m.x, m.y).k !== 'bruma') return 1; const d = Math.hypot(m.x - yo.me.x, m.y - yo.me.y); return d < 70 ? 1 : Math.max(0.2, 1 - (d - 70) / 90); };
// Siesta: unas zetas pequeñas que suben y se desvanecen sobre la cabeza de la bestia dormida.
export function dibujarSueno(ctx, m, t) {
  const fase = (m.fase ??= Math.random() * 1000), esc = (SOMBRAS[m.k]?.escala || 1) * (m.el ? 1.3 : 1);
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const k = ((t + fase * 7) / 1800 + i / 3) % 1, tam = k < 0.45 ? 4 : 5;
    const x = Math.round(m.x + 4 * esc + k * 6 + Math.sin(k * 6 + i) * 1.5), y = Math.round(m.y - 20 * esc - k * 12);
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9;
    ctx.fillStyle = '#1d1724'; ctx.fillRect(x - 1, y - 1, tam + 2, tam + 2);
    ctx.fillStyle = '#e8eeff'; ctx.fillRect(x, y, tam, 1); ctx.fillRect(x, y + tam - 1, tam, 1); // una zeta de píxeles: arriba, abajo y la diagonal
    for (let d = 1; d < tam - 1; d++) ctx.fillRect(x + tam - 1 - d, y + d, 1, 1);
  }
  ctx.restore();
}
export function dibujarBestia(ctx, m, t, muerta = 0) {
  const s = SOMBRAS[m.k]; if (!s) return false;
  const vis = muerta ? 1 : enBruma(m) * (m.vu ? 0.5 : 1); // si vuelve a su sitio (la soltó la correa) se ve desvaída
  const nace = Math.min(1, (t - m.nace) / 450), avisa = m.prepAt && t < m.prepAt + m.prepMs, ataca = t - m.atkAt < 380;
  if (m.lx === undefined) { m.lx = m.x; m.ly = m.y; }
  const vx = m.x - m.lx, vy = m.y - m.ly; if (Math.abs(vx) + Math.abs(vy) > 0.3) m.face = cara(vx, vy); m.lx = m.x; m.ly = m.y;
  if (avisa || ataca) m.face = cara(Math.cos(m.pa || 0), Math.sin(m.pa || 0));
  const fase = (m.fase ??= Math.random() * 1000);
  // aviso en el suelo: el golpe que viene (círculo, línea de embestida o media luna)
  if (avisa && !muerta) {
    const k = (t - m.prepAt) / m.prepMs, al = 0.25 + 0.35 * k;
    ctx.save(); ctx.strokeStyle = `rgba(255,80,90,${al + 0.2 * Math.sin(t / 40)})`; ctx.fillStyle = `rgba(255,60,70,${al * 0.35})`; ctx.lineWidth = 1;
    if (s.magia && m.pt) { // la marca de la magia donde estabas: un círculo de su color que se cierra
      const c = colorMagia(m.k), r = s.magia.r, [px, py] = m.pt; ctx.strokeStyle = c; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t / 50); ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.55, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = c; ctx.globalAlpha = 0.18 + 0.2 * k; ctx.beginPath(); ctx.ellipse(px, py, r * k, r * 0.55 * k, 0, 0, 7); ctx.fill();
    } else if (s.invoca) { // runas que giran a sus pies mientras llama
      ctx.fillStyle = '#b07aff'; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t / 300; ctx.globalAlpha = 0.4 + 0.5 * k; ctx.fillRect(Math.round(m.x + Math.cos(a) * 16) - 1, Math.round(m.y + Math.sin(a) * 7) - 1, 2, 2); }
    } else if (s.area) { ctx.beginPath(); ctx.ellipse(m.x, m.y, s.area * k, s.area * 0.55 * k, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(m.x, m.y, s.area, s.area * 0.55, 0, 0, 7); ctx.stroke(); }
    else if (s.embiste || s.tiro) { const L = s.embiste || s.tiro * k; ctx.setLineDash(s.tiro ? [2, 4] : [3, 3]); ctx.beginPath(); ctx.moveTo(m.x, m.y - 4); ctx.lineTo(m.x + Math.cos(m.pa) * L, m.y - 4 + Math.sin(m.pa) * L); ctx.stroke(); ctx.setLineDash([]); }
    else { const r = s.alcance; ctx.beginPath(); ctx.moveTo(m.x, m.y - 2); ctx.arc(m.x, m.y - 2, r * (0.5 + 0.5 * k), m.pa - 0.8, m.pa + 0.8); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  // charco de sombra (morado y vivo si nació en la niebla corrupta)
  const esc = s.escala || 1;
  if (m.cor && !muerta) { const k = 0.5 + 0.5 * Math.sin(t / 260 + fase); ctx.fillStyle = `rgba(110,40,160,${0.35 + 0.15 * k})`; ctx.beginPath(); ctx.ellipse(m.x, m.y, (11 + k) * esc, (4 + k * 0.4) * esc, 0, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(200,140,255,${0.4 + 0.3 * k})`; ctx.lineWidth = 1; ctx.stroke(); }
  if (m.lu && !muerta) { const k = 0.5 + 0.5 * Math.sin(t / 420 + fase); ctx.fillStyle = `rgba(230,40,45,${0.4 + 0.15 * k})`; ctx.beginPath(); ctx.ellipse(m.x, m.y, 12 * esc, 4 * esc, 0, 0, 7); ctx.fill(); } // la trajo la luna roja
  ctx.fillStyle = 'rgba(20,12,30,.35)'; ctx.beginPath(); ctx.ellipse(m.x, m.y, 7 * esc * (0.4 + nace * 0.6), 2.4 * esc, 0, 0, 7); ctx.fill();
  if (m.el && !muerta) { const k = 0.5 + 0.5 * Math.sin(t / 300 + fase); ctx.strokeStyle = `rgba(247,197,72,${0.55 + 0.3 * k})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(m.x, m.y, 13 * esc, 4.5 * esc, 0, 0, 7); ctx.stroke(); }
  ctx.save();
  if (m.el) { ctx.translate(m.x, m.y); ctx.scale(1.3, 1.3); ctx.translate(-m.x, -m.y); } // la élite se ve más grande
  ctx.globalAlpha = muerta ? Math.max(0, 1 - (t - muerta) / 700) : nace * vis;
  if (s.alma) ctx.globalAlpha *= 0.55 + 0.2 * Math.sin(t / 300 + fase);
  if (avisa && Math.floor(t / 60) % 2) ctx.filter = 'brightness(1.7)';
  const herido = t < m.hurtUntil;
  if (s.zarte || s.alma) {
    const S2 = s.alma ? (A.alma || (A.z && (A.alma = {q: todo(A.z.q, (r, g, b) => [190 + g * 0.2, 200 + g * 0.2, 255, 220]), c: todo(A.z.c, (r, g, b) => [190 + g * 0.2, 200 + g * 0.2, 255, 220]), g: A.z.g, m: A.z.m}))) : A[s.zarte];
    if (S2) {
      let img = m.moving ? S2.c : S2.q, col = Math.floor((t + fase) / (m.moving ? 90 : 140)) % 8;
      if (muerta) { img = S2.m; col = Math.min(7, Math.floor((t - muerta) / 85)); }
      else if (herido) { img = S2.g; col = 0; }
      else if (avisa) { img = S2.q; col = Math.floor(t / 70) % 8; }
      const sz = 32 * esc, row = m.face ?? 0, dx = Math.round(m.x - sz / 2 + (herido ? Math.sin(t / 20) : 0)), dy = Math.round(m.y - sz * 0.87 + (s.alma ? Math.sin(t / 260 + fase) * 2 - 3 : 0));
      ctx.drawImage(img, col * 32, row * 32, 32, 32, dx, dy, sz, sz);
      if (!muerta && t < m.blanco) { ctx.globalAlpha = 0.85; ctx.drawImage(blanco(img), col * 32, row * 32, 32, 32, dx, dy, sz, sz); }
    }
  } else if (s.spr) {
    const M = SPR[s.spr], img = A.spr?.[s.spr];
    if (img) {
      const prog = (d, dur, n) => Math.min(n - 1, Math.floor(Math.max(0, Math.min(0.999, d / dur)) * n));
      let an = m.moving ? 'walk' : 'idle', col = Math.floor((t + fase) / (m.moving ? 100 : 140)) % M[an][1];
      if (muerta) { an = 'death'; col = prog(t - muerta, 480, 4); }
      else if (herido) { an = 'hurt'; col = prog(t - (m.hurtUntil - 180), 180, 4); }
      else if (s.tiro && M.attack03 && (avisa || ataca)) { an = 'attack03'; col = avisa ? prog(t - m.prepAt, m.prepMs, M.attack03[1] - 3) : Math.min(M.attack03[1] - 1, M.attack03[1] - 3 + prog(t - m.atkAt, 380, 3)); } // tensa el arco y suelta
      else if (ataca) { an = 'attack02'; col = prog(t - m.atkAt, 380, M.attack02[1]); }
      else if (avisa) { an = 'attack01'; col = prog(t - m.prepAt, m.prepMs + 150, M.attack01[1]); }
      const izq = m.face === 3 || (m.face !== 1 && m.flip);
      ctx.translate(Math.round(m.x + (herido ? Math.sin(t / 20) : 0)), Math.round(m.y - M.fy)); if (izq) ctx.scale(-1, 1);
      ctx.drawImage(img, col * 72, M[an][0] * 46, 72, 46, -M.cx, 0, 72, 46);
      if (!muerta && t < m.blanco) { ctx.globalAlpha = 0.85; ctx.drawImage(blanco(img), col * 72, M[an][0] * 46, 72, 46, -M.cx, 0, 72, 46); }
      if (!muerta && s.magia) { // la bola que flota en la mano del mago (crece mientras avisa)
        const c = colorMagia(m.k), b = avisa ? 2 + Math.round(2 * (t - m.prepAt) / m.prepMs) : 1, oy = M.fy - 20 + Math.round(Math.sin(t / 220 + fase) * 1.5);
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c; ctx.globalAlpha = 0.4; ctx.fillRect(7 - b - 1, oy - b - 1, b * 2 + 2, b * 2 + 2); ctx.globalAlpha = 0.95; ctx.fillRect(7 - b, oy - b, b * 2, b * 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(6, oy - 1, 1, 1); ctx.globalCompositeOperation = 'source-over';
      }
    }
  }
  if (s.invoca && !muerta) { ctx.save(); ctx.globalAlpha = 0.5 * vis; ctx.fillStyle = '#b07aff'; for (let i = 0; i < 2; i++) { const k = ((t / 1400) + i / 2 + fase / 1000) % 1; ctx.globalAlpha = (1 - k) * 0.8 * vis; ctx.fillRect(Math.round(m.x + (i ? 6 : -6) + Math.sin(t / 300 + i) * 2), Math.round(m.y - 6 - k * 26), 1, 2); } ctx.restore(); } // motas moradas que suben del invocador
  ctx.restore();
  if (m.cor && !muerta) for (let i = 0; i < 3; i++) { const k = ((t / 1300) + i / 3 + fase) % 1; ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = i % 2 ? '#d8a8ff' : '#9a4ad8'; ctx.fillRect(Math.round(m.x - 6 * esc + ((i * 53 + fase * 7) % (12 * esc)) + Math.sin(t / 300 + i) * 2), Math.round(m.y - 4 - k * 26 * esc), 2, 2); }
  if (m.lu && !muerta) for (let i = 0; i < 2; i++) { const k = ((t / 1600) + i / 2 + fase / 1000) % 1; ctx.globalAlpha = (1 - k) * 0.9 * vis; ctx.fillStyle = i ? '#ff5a4a' : '#ffb070'; ctx.fillRect(Math.round(m.x + (i ? 5 : -5) * esc + Math.sin(t / 300 + i) * 2), Math.round(m.y - 4 - k * 22 * esc), 1, 1); }
  ctx.globalAlpha = 1;
  if (muerta || nace < 1) return true;
  ctx.globalAlpha = vis;
  // vida: barrita fina sin caja, con el color del peligro (solo si ya recibió un golpe)
  const barY = Math.round(m.y - (m.el ? (s.spr ? 18 : 26) * 1.3 : 30) * esc - 3);
  if (m.el) { // corona dorada de píxeles y motas que suben: se distingue de lejos
    const cy = barY - 6, cx = Math.round(m.x);
    ctx.fillStyle = '#1d1724'; ctx.fillRect(cx - 5, cy - 1, 11, 5); ctx.fillStyle = '#f7c548'; ctx.fillRect(cx - 4, cy + 1, 9, 2); ctx.fillRect(cx - 4, cy - 1, 1, 2); ctx.fillRect(cx, cy - 2, 1, 3); ctx.fillRect(cx + 4, cy - 1, 1, 2); ctx.fillStyle = '#fff3a0'; ctx.fillRect(cx, cy + 1, 1, 1);
    for (let i = 0; i < 2; i++) { const k = ((t / 1200) + i / 2 + fase) % 1; ctx.globalAlpha = (1 - k) * 0.9; ctx.fillStyle = '#fff3a0'; ctx.fillRect(Math.round(m.x - 8 + ((i * 37 + fase * 3) % 16)), Math.round(m.y - 6 - k * 26), 1, 1); }
    ctx.globalAlpha = vis;
  }
  if (m.hp < m.max || m.el) {
    const w = Math.round((m.el ? 22 : 14) * esc), x = Math.round(m.x - w / 2), y = barY;
    ctx.fillStyle = 'rgba(20,12,30,.7)'; ctx.fillRect(x - 1, y - 1, w + 2, 3);
    ctx.fillStyle = m.el ? '#f7c548' : COLOR_TIER[Math.min(4, m.t || 1)]; ctx.fillRect(x, y, Math.max(1, Math.round(w * m.hp / m.max)), 1);
  }
  // ¡te vio!: un signo rojo que salta sobre la cabeza un instante
  if (m.veAt && t >= m.veAt && t - m.veAt < 750 && !muerta) {
    const k = (t - m.veAt) / 750, cx = Math.round(m.x), cy = Math.round(barY - (m.el ? 14 : 6) - Math.sin(Math.min(1, k * 4) * Math.PI) * 3);
    ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1;
    ctx.fillStyle = '#1d1724'; ctx.fillRect(cx - 2, cy - 8, 4, 7); ctx.fillRect(cx - 2, cy, 4, 4);
    ctx.fillStyle = '#ff5a4a'; ctx.fillRect(cx - 1, cy - 7, 2, 5); ctx.fillRect(cx - 1, cy + 1, 2, 2);
    ctx.globalAlpha = vis;
  }
  // marca de peligro: puntitos sobre la cabeza desde el tier 2
  if ((m.t || 1) >= 2 && !m.el) { ctx.fillStyle = COLOR_TIER[Math.min(4, m.t)]; for (let i = 0; i < m.t - 1; i++) ctx.fillRect(Math.round(m.x - (m.t - 2) * 2 + i * 4), Math.round(m.y - 30 * esc - 7), 2, 2); }
  ctx.globalAlpha = 1;
  return true;
}

// Cuerpos que caen (la animación de muerte sigue unos instantes después de que el servidor la saca).
const cuerpos = [];
export function bestiaCae(m, t) { if (SOMBRAS[m.k]?.prep) cuerpos.push({...m, muerta: t}); }
export function dibujarCuerpos(ctx, t, lista) {
  for (let i = cuerpos.length - 1; i >= 0; i--) { if (t - cuerpos[i].muerta > 700) { cuerpos.splice(i, 1); continue; } lista.push({y: cuerpos[i].y, fn: () => dibujarBestia(ctx, cuerpos[i] || cuerpos[0], t, cuerpos[i]?.muerta || t)}); }
}

// ---------- recursos ----------
// Rocas con vetas: la piedra (oscuro, medio, claro) y el color del mineral que asoma, más su destello.
const VETAS = {
  recRoca: ['#4a4660', '#6e6a80', '#9e99b8', '#d8894a', '#fff3d0'],
  recCobre: ['#4a4660', '#6e6a80', '#9e99b8', '#e8995a', '#5fd3b0'],
  recPlata: ['#3e4258', '#646a84', '#9097b4', '#e3e7f3', '#ffffff'],
  recObsidiana: ['#2a1e2a', '#4a3640', '#6e5560', '#8a5ad0', '#ff6a3a'],
  recLunar: ['#3a3e58', '#5a6080', '#8a92b4', '#9fe0ff', '#ffffff'],
  recCalamina: ['#4a4660', '#6e6a80', '#9e99b8', '#6bd25c', '#e6ffc8'],
  recSanguina: ['#3a1a22', '#5a2a34', '#7a3a46', '#ff3a4a', '#ffd0d6'],
  recVidrio: ['#2a2240', '#3e345e', '#5a4e80', '#30e4dc', '#ff7af0'],
};
// Árboles y rocas se dibujan con el atlas de la plaza (quien llama pasa drawFrame); hierbas y cristales a mano.
const AURA_VETA = {recObsidiana: 0, recLunar: 1}; let auraImg = null;
// Las vetas en geoda (Blender, art/vetas): filas = mineral; columnas = base, la luz de la grieta en 8 puntos, justo y 3 trizaduras.
const FILA_GEODA = {recRoca: 0, recCobre: 1, recPlata: 2, recObsidiana: 3, recLunar: 4, recCalamina: 5, recSanguina: 6, recVidrio: 7}, GEODA = 44; let geodaImg = null;
const geodaLista = () => (geodaImg ||= Object.assign(new Image(), {src: './plaza/vetas.png?v=2'})).complete && geodaImg.naturalWidth > 0;
// en qué cuadro va la luz: c.f0c es cuándo (en el reloj del teléfono) la luz empezó una vuelta, según el servidor
export function cuadroVeta(c, t) {
  if (t < (c.justoT || 0)) return 9;
  const pos = luzVeta(c.k, c.f0c !== undefined ? t - c.f0c : t + c.x * 37);
  return pos === null ? 0 : 1 + Math.round(pos * 7);
}
export function dibujarRecurso(ctx, c, t, drawFrame) {
  const r = RECURSOS[c.k]; if (!r) return false;
  const pop = Math.min(1, (t - c.nace) / 400), sh = t < c.hurtUntil ? Math.round(Math.sin(t / 15) * 1.5) : 0, x = Math.round(c.x) + sh, y = Math.round(c.y);
  ctx.save(); if (pop < 1) ctx.globalAlpha = pop;
  const geo = FILA_GEODA[c.k] !== undefined && geodaLista();
  if (geo) {
    const fila = FILA_GEODA[c.k] * GEODA, col = cuadroVeta(c, t), dib = (cx) => ctx.drawImage(geodaImg, cx * GEODA, fila, GEODA, GEODA, x - 22, y - 38, GEODA, GEODA);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 16, 4, 0, 0, 7); ctx.fill();
    dib(col); if (c.triz) dib(9 + Math.min(3, c.triz)); // las trizaduras encima
    if (t < c.blanco) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.45; dib(col); ctx.globalAlpha = pop < 1 ? pop : 1; ctx.globalCompositeOperation = 'source-over'; }
    const fa = AURA_VETA[c.k];
    if (fa !== undefined) { auraImg ||= Object.assign(new Image(), {src: './plaza/aura-veta.png?v=1'}); if (auraImg.complete && auraImg.naturalWidth) ctx.drawImage(auraImg, (Math.floor(t / 60 + c.x) % 16) * 32, fa * 40, 32, 40, x - 16, y - 42, 32, 40); }
  } else if (c.k === 'recArbol') {
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 11, 3, 0, 0, 7); ctx.fill();
    const ka = (c.ka ??= ARBOLES_ZONA[zonaDe(c.x, c.y).k]?.n || 'arbol'); // el árbol que se tala tiene el color de su bioma
    dibujarArbol(ctx, ka, x - 0.5, y, 31, 43, drawFrame);
  } else if (VETAS[c.k]) {
    const [bajo, medio, alto, veta, brillo] = VETAS[c.k];
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 10, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d1724'; ctx.fillRect(x - 9, y - 11, 18, 11); ctx.fillRect(x - 7, y - 13, 14, 2);
    ctx.fillStyle = medio; ctx.fillRect(x - 8, y - 10, 16, 9); ctx.fillRect(x - 6, y - 12, 12, 2);
    ctx.fillStyle = alto; ctx.fillRect(x - 6, y - 11, 6, 3); ctx.fillRect(x - 7, y - 8, 3, 2);
    ctx.fillStyle = bajo; ctx.fillRect(x + 2, y - 5, 6, 4);
    ctx.fillStyle = veta; ctx.fillRect(x - 3, y - 6, 2, 2); ctx.fillRect(x + 3, y - 9, 2, 1); ctx.fillRect(x + 1, y - 3, 1, 1); ctx.fillRect(x + 4, y - 4, 2, 1); // las vetas del mineral
    if ((t + c.x * 7) % 3000 < 160) { ctx.fillStyle = brillo; ctx.fillRect(x - 3, y - 7, 1, 1); ctx.fillRect(x + 4, y - 9, 1, 1); }
    const fa = AURA_VETA[c.k]; // las vetas místicas respiran: brasas en la obsidiana, motas frías en la piedra lunar (Blender, art/vfx)
    if (fa !== undefined) { auraImg ||= Object.assign(new Image(), {src: './plaza/aura-veta.png?v=1'}); if (auraImg.complete && auraImg.naturalWidth) ctx.drawImage(auraImg, (Math.floor(t / 60 + c.x) % 16) * 32, fa * 40, 32, 40, x - 16, y - 36, 32, 40); }
  } else if (c.k === 'recHierba') {
    const v = Math.sin(t / 500 + c.x) * 1.2;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - 5, y - 1, 10, 2);
    for (const [dx, h, col] of [[-4, 7, '#3a7a5a'], [-2, 10, '#5ab08a'], [0, 12, '#7ad8a8'], [2, 9, '#5ab08a'], [4, 6, '#3a7a5a']]) { ctx.fillStyle = col; ctx.fillRect(Math.round(x + dx + v * h / 12), y - h, 1, h); }
    ctx.fillStyle = '#d8f8ff'; ctx.fillRect(Math.round(x + v), y - 13, 1, 1); ctx.fillStyle = 'rgba(180,240,255,.5)'; ctx.fillRect(Math.round(x + v) - 1, y - 14, 3, 3);
  } else if (c.k === 'recCristal') {
    const k = 0.5 + 0.5 * Math.sin(t / 400 + c.x);
    ctx.fillStyle = `rgba(160,200,255,${0.12 + k * 0.12})`; ctx.beginPath(); ctx.ellipse(x, y - 2, 12 + k * 2, 5, 0, 0, 7); ctx.fill();
    const pin = (px, h, w, a, b) => { ctx.fillStyle = '#1d1724'; ctx.fillRect(px - w / 2 - 1, y - h - 1, w + 2, h + 1); ctx.fillStyle = a; ctx.fillRect(px - w / 2, y - h, w, h); ctx.fillStyle = b; ctx.fillRect(px - w / 2, y - h, 1, h); ctx.fillRect(px - w / 2 + 1, y - h - 1, w - 2, 1); };
    pin(x - 5, 8, 4, '#5a8ac8', '#bfe3ff'); pin(x + 5, 10, 4, '#5a8ac8', '#bfe3ff'); pin(x, 15, 5, '#7ab8f0', '#e8f8ff');
    if (k > 0.85) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y - 18, 1, 3); ctx.fillRect(x - 1, y - 17, 3, 1); }
  }
  if (t < c.blanco && !geo) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - 10, y - (c.k === 'recArbol' ? 44 : 16), 20, c.k === 'recArbol' ? 44 : 16); }
  ctx.restore();
  if (c.hp < c.max) { const w = 14, bx = Math.round(c.x - w / 2), by = Math.round(c.y - (c.k === 'recArbol' ? 48 : FILA_GEODA[c.k] !== undefined && geodaLista() ? 36 : 21)); ctx.fillStyle = 'rgba(20,12,30,.7)'; ctx.fillRect(bx - 1, by - 1, w + 2, 3); ctx.fillStyle = '#b8f0a0'; ctx.fillRect(bx, by, Math.round(w * c.hp / c.max), 1); }
  return true;
}
// Partículas al golpear un recurso (astillas, chispas, pétalos o esquirlas).
export const TROZOS_RECURSO = {recArbol: ['#8a5a34', '#b07a48', '#5a3a22'], recRoca: ['#9e99b8', '#6e6a80', '#d8894a'], recHierba: ['#7ad8a8', '#5ab08a', '#d8f8ff'], recCristal: ['#bfe3ff', '#7ab8f0', '#ffffff'], recCobre: ['#9e99b8', '#6e6a80', '#e8995a'], recPlata: ['#9097b4', '#646a84', '#e3e7f3'], recObsidiana: ['#6e5560', '#4a3640', '#8a5ad0'], recLunar: ['#8a92b4', '#5a6080', '#9fe0ff'], recCalamina: ['#9e99b8', '#6e6a80', '#6bd25c'], recSanguina: ['#7a3a46', '#5a2a34', '#ff3a4a'], recVidrio: ['#5a4e80', '#3e345e', '#30e4dc']};

// ---------- lugares: entradas, obeliscos, santuarios, fragmentos ----------
export function lugares(leidos, obel, cofT, secT) {
  const l = [];
  for (const d of ENTRADAS) l.push({kind: 'dungeon', d, x: d.x, y: d.y + 14, label: 'Bajar', icon: 'flecha', rect: [d.x - 32, d.y - 40, 64, 48]});
  for (const o of OBELISCOS) l.push({kind: 'obelisco', o, x: o.x, y: o.y + 10, label: obel?.includes(o.id) ? 'Viajar' : 'Tocar', icon: 'estrellita', rect: [o.x - 10, o.y - 40, 20, 42]});
  for (const [i, s] of SANTUARIOS.entries()) l.push({kind: 'santuario', i, s, x: s.x, y: s.y + 10, label: 'Descansar', icon: 'amor', rect: [s.x - 24, s.y - 24, 48, 28]});
  for (const c of COFRES) if (!cofT?.includes(c.id)) l.push({kind: 'cofreT', i: c.id, x: c.x, y: c.y + 8, label: 'Abrir', icon: 'estrellita', rect: [c.x - 11, c.y - 22, 22, 24]});
  l.push(...SEC.lugares(secT));
  for (const f of FRAGMENTOS_TIERRAS) l.push({kind: 'fragmento', f, x: f.x, y: f.y + 8, label: leidos?.has(f.id) ? 'Releer' : 'Leer', icon: 'letrero', rect: [f.x - 8, f.y - 12, 16, 14]});
  return l;
}
// Objetos con profundidad que no son del atlas: se agregan a la lista ordenada de plaza.js.
export function objetosTierras(lista, vista, t, ctx, estado) {
  const [vx, vy, vw, vh] = vista, dentro = (x, y, m) => x > vx - m && x < vx + vw + m && y > vy - m && y < vy + vh + m + 40;
  for (const d of ENTRADAS) if (dentro(d.x, d.y, 80)) lista.push({y: d.y, fn: () => dibujarEntrada(ctx, d, t)});
  for (const d of SELLADAS) if (dentro(d.x, d.y, 80)) lista.push({y: d.y, fn: () => dibujarSellada(ctx, d)});
  for (const o of OBELISCOS) if (dentro(o.x, o.y, 40)) lista.push({y: o.y, fn: () => dibujarObelisco(ctx, o, t, estado.obel?.includes(o.id))});
  for (const [i, s] of SANTUARIOS.entries()) if (dentro(s.x, s.y, 40)) lista.push({y: s.y, fn: () => dibujarSantuario(ctx, s, t, estado.santuEn?.[i] > Date.now())});
  for (const c of COFRES) if (dentro(c.x, c.y, 30)) lista.push({y: c.y, fn: () => dibujarCofre(ctx, c, t, estado.cofT?.includes(c.id), estado.cofAbre?.[c.id], estado.cofTiembla?.[c.id])});
  for (const f of FRAGMENTOS_TIERRAS) if (dentro(f.x, f.y, 20)) lista.push({y: f.y, fn: () => dibujarFragmento(ctx, f, t, estado.leidos?.has(f.id))});
  VIDA.bichos(lista, vista, t, ctx, yo.me);
  SEN.objetos(lista, vista, t, ctx, estado, yo.me);
  ARB.objetos(lista, vista, t, ctx, estado, yo.me);
  FLO.objetos(lista, vista, t, ctx);
  SEC.objetos(lista, vista, t, ctx, estado);
}
// Adornos de la Tierra Quemada que chocan (los pone el mapa como objetos): braseros que crepitan y pilares con fuego adentro.
const BRASERO = [71, 102, 134, 165, 197];
const ROCAS = {roca: [890, 1080, 23, 32], rocaChica: [126, 1157, 23, 23]}; // cuadros de plaza/atlas.json
const enQuemada = new Map();
// Árboles de los biomas que no vienen en el atlas, sacados de los verdes oscuros:
//  - lima (pradera): cada color del verde oscuro pasa al lima que tiene el mismo píxel en el árbol claro;
//  - otoño (ruinas): cada verde de la hoja tiene su naranja fijo (mismas bandas que el árbol original) y el pasto del pie queda en musgo.
const CUADRO = {arbol: [659, 1080, 31, 43], arbolClaro: [736, 1080, 31, 43], arbolAncho: [691, 1080, 44, 43], arbolAlto: [534, 1080, 24, 54], arbolGrande: [0, 1080, 46, 76], arbolGrande2: [47, 1080, 47, 76]};
// otoño: cada verde de la hoja de Pixel Plains tiene su naranja (mismas bandas y sombras que el árbol original);
// el pastito al pie del tronco queda en musgo, como el suelo de las Ruinas
const OTONO = {'233b36': '4a1e22', '2a594f': '6e2a28', '336b4f': '8c3529', '3b7d4f': 'a8452b', '3f943e': 'c55c2e', '63ab3f': 'dd7c34', '84b841': 'e8963b', 'a4c443': 'f0ae45', 'b6ca4e': 'f4bf55', 'c8d45d': 'f9d36f'};
// bruma: los mismos árboles en azules de neblina (el color del bosque en el mapa), con el pie en musgo frío
const BRUMA_HOJA = {'233b36': '16261e', '2a594f': '1e3322', '336b4f': '284227', '3b7d4f': '33502c', '3f943e': '3f5f31', '63ab3f': '526f36', '84b841': '68823d', 'a4c443': '7f9545', 'b6ca4e': '93a64e', 'c8d45d': 'aab85c'}; // ciénaga: verde oliva turbio
const BRUMA_PIE = {'233b36': '1a2e26', '2a594f': '1f3a2c', '336b4f': '264733', '3b7d4f': '2e553a', '3f943e': '386440', '63ab3f': '4a7646'};
const MUSGO_PIE = {'233b36': '243a30', '2a594f': '33503f', '336b4f': '3d5e45', '3b7d4f': '46694b', '3f943e': '4f7450', '63ab3f': '5b7f54'};
function arbolesBiomas(atlas) {
  const corta = ([sx, sy, w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(atlas, sx, sy, w, h, 0, 0, w, h); return c; };
  const px = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, hex = (a, i) => (a[i] << 16) | (a[i + 1] << 8) | a[i + 2];
  const verde = (r, g, b) => g > r + 8 && g >= b;
  // mapa verde oscuro -> lima, píxel a píxel entre el árbol normal y el claro
  const a = px(corta(CUADRO.arbol)), b = px(corta(CUADRO.arbolClaro)), lima = new Map();
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] && b[i + 3] && verde(a[i], a[i + 1], a[i + 2])) lima.set(hex(a, i), [b[i], b[i + 1], b[i + 2]]);
  const luz = ([r, g, bb]) => r * 0.3 + g * 0.59 + bb * 0.11, claves = [...lima.keys()].map((k) => [k, luz([k >> 16, (k >> 8) & 255, k & 255])]);
  const aLima = (r, g, bb) => { const k = (r << 16) | (g << 8) | bb; if (lima.has(k)) return lima.get(k); const l = luz([r, g, bb]); let m = claves[0]; for (const c of claves) if (Math.abs(c[1] - l) < Math.abs(m[1] - l)) m = c; return lima.get(m[0]); };
  const deHex = (t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [parseInt(k, 16), [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4), 16)]]));
  const OT0 = deHex(OTONO), MP0 = deHex(MUSGO_PIE), BH = deHex(BRUMA_HOJA), BP = deHex(BRUMA_PIE);
  const otono = (k, OT = OT0, MP = MP0) => { // hojas naranjas y, desde donde empieza el tronco hacia abajo, el pasto en musgo
    const c = corta(CUADRO[k]), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a2 = d.data, w = c.width;
    let tronco = c.height; for (let i = 0; i < a2.length; i += 4) if (a2[i + 3] && a2[i] > a2[i + 1] + 20 && a2[i] > 90) { tronco = Math.floor(i / 4 / w); break; }
    for (let i = 0; i < a2.length; i += 4) {
      if (!a2[i + 3] || !verde(a2[i], a2[i + 1], a2[i + 2])) continue;
      const t = Math.floor(i / 4 / w) >= tronco ? MP : OT, k2 = hex(a2, i);
      let col = t[k2]; if (!col) { const l = luz([a2[i], a2[i + 1], a2[i + 2]]); let m = null; for (const kk of Object.keys(t)) { const n = +kk, dl = Math.abs(luz([n >> 16, (n >> 8) & 255, n & 255]) - l); if (!m || dl < m[0]) m = [dl, t[kk]]; } col = m[1]; }
      a2[i] = col[0]; a2[i + 1] = col[1]; a2[i + 2] = col[2];
    }
    g.putImageData(d, 0, 0); return c;
  };
  const tine = (k, f) => todo(corta(CUADRO[k]), (r, g, bb) => (verde(r, g, bb) ? f(r, g, bb) : [r, g, bb]));
  return {claroAlto: tine('arbolAlto', aLima), claroGrande: tine('arbolGrande', aLima),
    otonoArbol: otono('arbol'), otonoAncho: otono('arbolAncho'), otonoAlto: otono('arbolAlto'), otonoGrande: otono('arbolGrande'), otonoGrande2: otono('arbolGrande2'),
    brumaArbol: otono('arbol', BH, BP), brumaAncho: otono('arbolAncho', BH, BP), brumaAlto: otono('arbolAlto', BH, BP), brumaGrande: otono('arbolGrande', BH, BP), brumaGrande2: otono('arbolGrande2', BH, BP)};
}
const SECO = {seco: [0, 0, 46, 76], secoAlto: [48, 22, 24, 54]}; // cuadros de plaza/arbol-seco.png
const TUMBA = {lapida: [0, 0, 14, 20], cruz: [16, 0, 13, 22], rota: [31, 0, 16, 17], sarcofago: [48, 0, 46, 34], sarcofagoV: [96, 0, 29, 46], urna: [126, 0, 16, 26], urnas: [144, 0, 33, 30]}; // cuadros de plaza/cementerio.png
const RUINA = {columna: [0, 0, 19, 42], pedestal: [20, 0, 14, 32], pedestalRoto: [35, 0, 14, 32], muro: [50, 0, 32, 16], muroMedio: [50, 17, 32, 13], muroBajo: [50, 31, 32, 10], jarron: [83, 0, 16, 16]}; // cuadros de plaza/ruinas.png
// Árbol de un bioma por su clave: los del atlas con drawFrame, los teñidos o secos desde sus lienzos.
export function dibujarArbol(ctx, k, x, y, ancho, alto, drawFrame) {
  if (SECO[k]) { if (A.seco) { const [sx, sy, w, h] = SECO[k]; ctx.drawImage(A.seco, sx, sy, w, h, Math.round(x - w / 2), Math.round(y - h), w, h); } return true; }
  const c = A.arb?.[k]; if (c) { ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); return true; }
  if (k in (A.arb || {}) || /^(claro|otono|bruma[A-Z])/.test(k)) return true; // todavía cargando: no se dibuja nada
  if (drawFrame) drawFrame(ctx, k, Math.round(x - ancho / 2), Math.round(y - alto));
  return !!drawFrame;
}
export function dibujarAdorno(ctx, o, t) {
  if (o.k === 'arbolViejo') return ARB.dibujar(ctx, o, t, yo.me);
  if (FLO.es(o.k)) return FLO.dibujar(ctx, o, t);
  if (SECO[o.k] || /^(claro|otono|bruma[A-Z])/.test(o.k)) return dibujarArbol(ctx, o.k, o.x, o.y);
  if (ROCAS[o.k]) { // roca: solo cambia en la Tierra Quemada
    const id = o.x + ',' + o.y; let q = enQuemada.get(id); if (q === undefined) { q = zonaDe(o.x, o.y).k === 'quemada'; enQuemada.set(id, q); }
    const c = q && A.basalto?.[o.k]; if (!c) return false;
    ctx.drawImage(c, Math.round(o.x - c.width / 2), Math.round(o.y - c.height)); return true;
  }
  if (o.k === 'pilar' || o.k === 'agua') return true; // solo choque: la pata del arco y el agua de las pozas no se dibujan
  if (o.k === 'capilla' || o.k === 'linterna') { // la capilla hundida y las linternas de la ciénaga
    const x = Math.round(o.x), y = Math.round(o.y), img = A[o.k], [w, h] = o.k === 'capilla' ? [104, 124] : [16, 34];
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y - 1, o.k === 'capilla' ? 46 : 7, o.k === 'capilla' ? 7 : 2.5, 0, 0, 7); ctx.fill();
    if (img) ctx.drawImage(img, x - w / 2, y - h, w, h);
    return true;
  }
  if (o.k === 'torre' || o.k === 'arco') { // la torre partida y el arco de la entrada
    const x = Math.round(o.x), y = Math.round(o.y), img = A[o.k], w = o.k === 'torre' ? 64 : 84, h = o.k === 'torre' ? 132 : 70;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y - 1, o.k === 'torre' ? 30 : 40, o.k === 'torre' ? 6 : 4, 0, 0, 7); ctx.fill();
    if (img) ctx.drawImage(img, x - w / 2, y - h, w, h);
    return true;
  }
  if (RUINA[o.k]) { // ruinas: piedra quieta con su sombra
    const x = Math.round(o.x), y = Math.round(o.y), [sx, sy, w, h] = RUINA[o.k];
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y - 1, w / 2 + 1, 3, 0, 0, 7); ctx.fill();
    if (A.rui) ctx.drawImage(A.rui, sx, sy, w, h, x - Math.round(w / 2), y - h, w, h);
    return true;
  }
  if (TUMBA[o.k] || o.k === 'candelabro') { // el cementerio: tumbas quietas y candelabros con la llama que baila
    const x = Math.round(o.x), y = Math.round(o.y);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y - 1, o.k === 'sarcofago' ? 22 : o.k === 'sarcofagoV' || o.k === 'urnas' ? 14 : 7, 3, 0, 0, 7); ctx.fill();
    if (!A.cem) return true;
    if (o.k === 'candelabro') ctx.drawImage(A.cem, 178 + ((Math.floor(t / 140) + x) % 3) * 16, 0, 16, 32, x - 8, y - 32, 16, 32);
    else { const [sx, sy, w, h] = TUMBA[o.k]; ctx.drawImage(A.cem, sx, sy, w, h, x - Math.round(w / 2), y - h, w, h); }
    return true;
  }
  if (o.k !== 'brasero' && o.k !== 'pilarFuego') return false; // lo demás lo dibuja plaza.js con el atlas
  const x = Math.round(o.x), y = Math.round(o.y), img = A.inf;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y, o.k === 'brasero' ? 9 : 11, 3, 0, 0, 7); ctx.fill();
  if (!img) return true;
  if (o.k === 'brasero') ctx.drawImage(img, BRASERO[(Math.floor(t / 110) + x) % 5], 225, 21, 28, x - 10, y - 27, 21, 28);
  else ctx.drawImage(img, (Math.floor(t / 170) + x) % 2 ? 39 : 10, 192, 22, 57, x - 11, y - 56, 22, 57);
  return true;
}
// arco sellado: el túmulo y el portal quieto, en gris y apagado (sin remolino ni motas)
function dibujarSellada(ctx, d) {
  const img = (d.grieta && A.portalGrieta) || A.portalZona?.[d.zona] || A.portal, x = Math.round(d.x), y = Math.round(d.y);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 40, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a2436'; ctx.beginPath(); ctx.ellipse(x, y, 36, 12, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 36, y, 72, 5);
  ctx.fillStyle = '#4a4660'; ctx.fillRect(x - 30, y - 2, 60, 3); ctx.fillStyle = '#6e6a80'; ctx.fillRect(x - 24, y + 2, 48, 2);
  if (img) { ctx.save(); ctx.filter = 'grayscale(1) brightness(0.45)'; ctx.drawImage(img, 0, 0, 64, 64, x - 32, y - 54, 64, 64); ctx.restore(); }
}
function dibujarEntrada(ctx, d, t) {
  const img = (d.grieta && A.portalGrieta) || (d.guarida && A.portalGuarida) || A.portalZona?.[d.zona] || A.portal, x = Math.round(d.x), y = Math.round(d.y), tono = d.grieta ? (t / 16) % 360 : 0;
  const col = d.grieta ? `hsl(${Math.round(tono + 260) % 360},80%,75%)` : d.color || ZONAS[d.zona].color;
  // escalones y túmulo de piedra
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 40, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a2436'; ctx.beginPath(); ctx.ellipse(x, y, 36, 12, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 36, y, 72, 5);
  ctx.fillStyle = '#4a4660'; ctx.fillRect(x - 30, y - 2, 60, 3); ctx.fillStyle = '#6e6a80'; ctx.fillRect(x - 24, y + 2, 48, 2);
  // el portal gira encima del túmulo, con el color de su zona
  if (img) { const f = (Math.floor(t / 100) + x) % 7; if (tono) { ctx.save(); ctx.filter = `hue-rotate(${Math.round(tono)}deg)`; } ctx.drawImage(img, (f % 4) * 64, Math.floor(f / 4) * 64, 64, 64, x - 32, y - 54, 64, 64); if (tono) ctx.restore(); }
  // la grieta suelta pedacitos de los cuatro mundos que tiene adentro (CrossCode, las arenas, el bosque escarlata y la nieve)
  if (d.grieta) for (let i = 0; i < 4; i++) { const a = t / 900 + i * Math.PI / 2, r = 26 + Math.sin(t / 700 + i) * 3, px = Math.round(x + Math.cos(a) * r), py = Math.round(y - 24 + Math.sin(a) * r * 0.45); ctx.fillStyle = '#1d1724'; ctx.fillRect(px - 2, py - 2, 4, 4); ctx.fillStyle = ['#5fd0c8', '#e0a84a', '#d8324a', '#eef4ff'][i]; ctx.fillRect(px - 1, py - 1, 2, 2); }
  // motas que suben de adentro
  for (let i = 0; i < 4; i++) { const k = ((t / 1600) + i / 4) % 1, px = Math.round(x - 8 + ((i * 37) % 16) + Math.sin(t / 400 + i) * 2), py = Math.round(y - 8 - k * 34); ctx.globalAlpha = 1 - k; ctx.fillStyle = col; ctx.fillRect(px, py, 1, 1); }
  ctx.globalAlpha = 1;
}
function dibujarObelisco(ctx, o, t, activo) {
  const x = Math.round(o.x), y = Math.round(o.y), k = 0.5 + 0.5 * Math.sin(t / 600 + o.id);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, 10, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1d1724'; ctx.fillRect(x - 6, y - 36, 12, 37); ctx.fillRect(x - 8, y - 6, 16, 7); ctx.fillRect(x - 4, y - 40, 8, 4);
  ctx.fillStyle = '#4a4660'; ctx.fillRect(x - 5, y - 35, 10, 30); ctx.fillStyle = '#6e6a80'; ctx.fillRect(x - 5, y - 35, 3, 30); ctx.fillRect(x - 3, y - 39, 6, 4);
  ctx.fillStyle = '#5a5470'; ctx.fillRect(x - 7, y - 5, 14, 5);
  // runas: apagadas hasta que lo tocas; después laten en celeste
  const run = activo ? `rgba(150,230,255,${0.6 + k * 0.4})` : '#2a2436';
  ctx.fillStyle = run; ctx.fillRect(x - 1, y - 31, 2, 2); ctx.fillRect(x - 2, y - 25, 4, 1); ctx.fillRect(x, y - 21, 1, 3); ctx.fillRect(x - 2, y - 15, 2, 2); ctx.fillRect(x + 1, y - 12, 1, 2);
  if (activo) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,200,255,${0.08 + k * 0.08})`; ctx.beginPath(); ctx.ellipse(x, y - 20, 12, 24, 0, 0, 7); ctx.fill(); ctx.restore(); }
}
// Fogata (antes santuario): el mismo fuego animado de la adopción (6 cuadros de 40x47). Recién usada queda en brasas,
// oscura y quieta, hasta que se puede volver a descansar.
let fuegoImg = null;
function dibujarSantuario(ctx, s, t, gastado) {
  if (!fuegoImg) { fuegoImg = new Image(); fuegoImg.src = './plaza/adopcion-fuego.png?v=1'; }
  const x = Math.round(s.x), y = Math.round(s.y), k = 0.65, w = Math.round(40 * k), h = Math.round(47 * k);
  // la base: un claro de tierra pisada, con el centro chamuscado y un borde de ceniza, dibujado por filas (pixel)
  const fila = (rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const hw = Math.round(rx * Math.sqrt(1 - (dy / (ry + 0.5)) ** 2)); ctx.fillStyle = c; ctx.fillRect(x - hw, y - 3 + dy, hw * 2, 1); } };
  fila(21, 7, '#3b2a22'); fila(20, 6, '#7a5a3e'); fila(17, 5, '#5e4430'); fila(12, 3, '#3a2a26'); fila(7, 2, '#2a1e1e');
  ctx.fillStyle = '#9a7a56'; for (const [dx, dy] of [[-17, -5], [-12, -8], [9, -8], [15, -6], [-18, -1], [17, 0]]) ctx.fillRect(x + dx, y - 3 + dy + 3, 2, 1); // tierra suelta en el borde
  ctx.fillStyle = '#8a8898'; for (const [dx, dy] of [[-13, 2], [11, 3], [-6, 4], [4, 4]]) ctx.fillRect(x + dx, y - 3 + dy, 1, 1); // ceniza
  if (!fuegoImg.complete || !fuegoImg.naturalWidth) return;
  if (gastado) { ctx.save(); ctx.filter = 'brightness(0.65) saturate(0.45)'; ctx.drawImage(fuegoImg, 0, 0, 40, 47, x - w / 2, y + 2 - h, w, h); ctx.restore(); return; }
  const f = Math.floor(t / 100) % 6;
  ctx.drawImage(fuegoImg, f * 40, 0, 40, 47, x - w / 2, y + 2 - h, w, h);
}
// Cofre escondido: el mismo cofre del calabozo (4 cuadros: cerrado ... abierto). Lleno brilla apenas; abierto hoy queda vacío.
let cofreImg = null;
function dibujarCofre(ctx, c, t, abierto, abreT, tiembla) {
  if (!cofreImg) { cofreImg = new Image(); cofreImg.src = './calabozo/temporal/cofre/cofre.png?v=1'; }
  const x = Math.round(c.x), y = Math.round(c.y), k = 0.6;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 10, 3, 0, 0, 7); ctx.fill();
  if (!cofreImg.complete || !cofreImg.naturalWidth) return;
  const f = !abierto ? 0 : abreT ? Math.min(3, Math.floor((t - abreT) / 90)) : 3;
  const sx = tiembla && t - tiembla < 420 ? Math.round(Math.sin((t - tiembla) / 22) * 1.5) : 0; // con guardias cerca, se sacude y no se abre
  ctx.drawImage(cofreImg, f * 34, 0, 34, 47, Math.round(x - 17 * k) + sx, Math.round(y + 1 - 47 * k), 34 * k, 47 * k);
  if (!abierto && Math.floor(t / 700 + c.id * 1.7) % 4 === 0) { const b = Math.floor(t / 120) % 3; ctx.fillStyle = '#fff3a0'; ctx.fillRect(x + 6, y - 20 - b, 1, 3); ctx.fillRect(x + 5, y - 19 - b, 3, 1); }
}
function dibujarFragmento(ctx, f, t, leido) {
  const x = Math.round(f.x), y = Math.round(f.y), b = Math.round(Math.sin(t / 500 + f.id) * 1.5);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 5, y - 1, 10, 2);
  ctx.fillStyle = '#1d1724'; ctx.fillRect(x - 5, y - 9 + b, 10, 8); ctx.fillStyle = leido ? '#b8a888' : '#f2ead8'; ctx.fillRect(x - 4, y - 8 + b, 8, 6);
  ctx.fillStyle = '#a8743a'; ctx.fillRect(x - 5, y - 9 + b, 2, 8); ctx.fillRect(x + 3, y - 9 + b, 2, 8);
  ctx.fillStyle = '#6a5a4a'; ctx.fillRect(x - 2, y - 6 + b, 4, 1); ctx.fillRect(x - 2, y - 4 + b, 3, 1);
  if (!leido && Math.floor(t / 900 + f.id) % 3 === 0) { ctx.fillStyle = '#fff3a0'; ctx.fillRect(x + 4, y - 12 + b, 1, 3); ctx.fillRect(x + 3, y - 11 + b, 3, 1); }
}

// ---------- el cielo raro: niebla corrupta y luna roja ----------
// Niebla: manchas moradas que se arrastran por la zona podrida (en coordenadas del mundo, dentro de la vista).
export function dibujarNiebla(ctx, vista, t) {
  const z = nieblaEn(Date.now()), [vx, vy, vw, vh] = vista;
  ctx.save(); ctx.globalCompositeOperation = 'source-over';
  const paso = 40;
  for (let gy = Math.floor(vy / paso) * paso; gy < vy + vh + paso; gy += paso) for (let gx = Math.floor(vx / paso) * paso; gx < vx + vw + paso; gx += paso) {
    const zz = zonaDe(gx, gy); if (zz.k !== z) continue;
    const n = Math.sin(gx * 0.013 + t / 3000) + Math.sin(gy * 0.017 - t / 4100) + Math.sin((gx + gy) * 0.009 + t / 5300);
    if (n < 0.2) continue;
    ctx.fillStyle = `rgba(70,30,90,${Math.min(0.22, (n - 0.2) * 0.12)})`;
    ctx.beginPath(); ctx.ellipse(gx + Math.sin(t / 2000 + gy) * 10, gy, 34, 18, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
// Tinte de pantalla completo (se llama sin transformación). La luna roja tiñe todo; la niebla, solo si estás dentro.
// Cada zona tiñe apenas el aire con su color; al cruzar de una a otra el tono se funde despacio.
const TONO_ZONA = {afueras: [255, 255, 255, 0], pradera: [255, 220, 120, 0.05], bruma: [70, 130, 80, 0.12], quemada: [255, 90, 40, 0.07], ruinas: [90, 140, 150, 0.07], cementerio: [90, 80, 140, 0.09]};
const tono = {c: null, t: 0};
export function tonoZona(ctx, W, H, t, me) {
  const z = TONO_ZONA[me ? zonaDe(me.x, me.y).k : 'afueras'] || TONO_ZONA.afueras, k = tono.c ? 1 - Math.exp(-Math.min(0.1, Math.max(0, (t - tono.t) / 1000)) * 1.2) : 1;
  tono.c = (tono.c || z).map((v, i) => v + (z[i] - v) * k); tono.t = t;
  const [r, g, b] = tono.c, a = tono.c[3] * (esNoche(Date.now()) ? 0.5 : 1); if (a < 0.004) return; // de noche, más tenue (la oscuridad manda)
  ctx.fillStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a.toFixed(3)})`; ctx.fillRect(0, 0, W, H);
}
export function dibujarCieloTierras(ctx, W, H, t, me) {
  const ahora = Date.now();
  tonoZona(ctx, W, H, t, me);
  if (lunaRoja(ahora)) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(255,150,150)'; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = `rgba(160,20,30,${0.06 + 0.03 * Math.sin(t / 700)})`; ctx.fillRect(0, 0, W, H); }
  const falta = lunaFalta(ahora); if (lunaRoja(ahora) || falta < 30000) dibujarLuna(ctx, W, H, t, lunaRoja(ahora) ? 1 : 1 - falta / 30000);
  if (me && zonaDe(me.x, me.y).k === nieblaEn(ahora)) { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, 'rgba(40,10,60,0)'); g.addColorStop(1, 'rgba(40,10,60,.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}

// La luna roja: un disco de píxeles arriba a la derecha que se asoma medio minuto antes, y brasas que caen mientras dura.
function dibujarLuna(ctx, W, H, t, k) {
  const u = Math.max(2, Math.round(Math.min(W, H) / 180)), r = 9, cx = Math.round(W - u * 26), cy = Math.round(u * 30 + (1 - k) * u * 10);
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.2);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(200,30,40,${0.12 + 0.05 * Math.sin(t / 700)})`; ctx.beginPath(); ctx.arc(cx, cy, u * r * 2.2, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue;
    const crater = (x === -3 && y === -2) || (x === 2 && y === 3) || (x === 3 && y === -4) || (x === -2 && y === 4) || (x === 4 && y === 0);
    ctx.fillStyle = crater ? '#7a1420' : d > r - 1.2 ? '#a81c2a' : x + y < -4 ? '#ff6a5a' : '#d9343c'; ctx.fillRect(cx + x * u, cy + y * u, u, u); }
  if (k >= 1) for (let i = 0; i < 18; i++) { const sp = 0.04 + (i % 5) * 0.012, ph = ((t * sp / 100) + i * 0.137) % 1, x = ((i * 97.3) % 1) * W + Math.sin(t / 900 + i) * u * 6, y = ph * H;
    ctx.globalAlpha = 0.7 * (1 - ph * 0.6); ctx.fillStyle = i % 3 ? '#ff5a4a' : '#ffb070'; ctx.fillRect(Math.round(x), Math.round(y), u, u); }
  ctx.restore();
}
// Aura de la bendición: un anillo del color de la piedra a tus pies y motas que suben mientras dura.
export function dibujarAura(ctx, me, t, bend) {
  const b = BENDICIONES_MUNDO[bend?.k]; if (!b || !me || bend.hasta < Date.now()) return;
  const queda = bend.hasta - Date.now(), parpa = queda < 15000 && Math.floor(t / 200) % 2; if (parpa) return; // avisa que se acaba
  ctx.save(); ctx.strokeStyle = b.color; ctx.globalAlpha = 0.6 + 0.25 * Math.sin(t / 300); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(Math.round(me.x), Math.round(me.y), 10, 3.5, 0, 0, 7); ctx.stroke(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const k = ((t / 1100) + i / 4) % 1, a = i * 1.7 + t / 900; ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = b.color; ctx.fillRect(Math.round(me.x + Math.cos(a) * 9), Math.round(me.y + Math.sin(a) * 3 - k * 22), 1, 1); }
  ctx.restore();
}

// ---------- interfaz: nombre de la zona y minimapa ----------
// Al cruzar a otra zona aparece su nombre arriba al centro, grande y sin caja, con su frase debajo; se desvanece solo.
const banner = {k: null, at: -1e9, nueva: null};
// El servidor avisa que es la primera vez en esta zona: el nombre sale de nuevo, con la línea dorada encima.
export function zonaDescubierta(k, t) { banner.nueva = k; if (banner.k !== k) { banner.k = k; banner.tier = ZONAS[k]?.tier ?? 0; } banner.at = t; }
export function zonaActual(me, t) {
  if (!me) return null;
  const z = zonaDe(me.x, me.y), k = zonaSegura(me.x, me.y) ? 'afueras' : z.k;
  if (k !== banner.k) { banner.k = k; banner.at = t; banner.tier = z.tier; }
  return k;
}
function textoBorde(ctx, txt, x, y, col, borde = 'rgba(16,10,24,.85)') {
  ctx.fillStyle = borde; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) ctx.fillText(txt, x + dx, y + dy);
  ctx.fillStyle = col; ctx.fillText(txt, x, y);
}
export function dibujarHudTierras(ctx, W, H, t, me, px, font, estado) {
  if (!me) return;
  zonaActual(me, t);
  // nombre de zona
  const el = t - banner.at;
  if (el < 4200 && banner.k) {
    const z = ZONAS[banner.k], a = el < 400 ? el / 400 : el > 3200 ? 1 - (el - 3200) / 1000 : 1;
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const y = Math.round(H * 0.2), sz = Math.round(16 * px);
    ctx.font = `${sz}px ${font}`; textoBorde(ctx, z.nombre, W / 2, y, '#fff8e6');
    ctx.fillStyle = z.color; const lw = Math.min(W * 0.5, ctx.measureText(z.nombre).width * (0.4 + 0.6 * Math.min(1, el / 700))); ctx.fillRect(Math.round(W / 2 - lw / 2), Math.round(y + sz * 0.7), Math.round(lw), Math.max(1, Math.round(px)));
    ctx.font = `${Math.round(8 * px)}px ${font}`; textoBorde(ctx, z.sub, W / 2, Math.round(y + sz * 1.4), 'rgba(255,248,230,.8)');
    if (banner.nueva === banner.k) { ctx.font = `${Math.round(7 * px)}px ${font}`; textoBorde(ctx, '·  zona descubierta  ·', W / 2, Math.round(y - sz * 1.05), '#f7c548'); }
    if (banner.tier >= 2 && banner.k !== 'afueras') { ctx.font = `${Math.round(7 * px)}px ${font}`; textoBorde(ctx, '·'.repeat(banner.tier) + '  peligro  ' + '·'.repeat(banner.tier), W / 2, Math.round(y + sz * 2.15), COLOR_TIER[Math.min(4, banner.tier + 1)]); }
    ctx.restore();
  }
  // minimapa: círculo translúcido arriba a la derecha, el mundo gira alrededor tuyo (norte arriba)
  const R = Math.round(Math.min(W, H) * 0.11), cx = Math.round(W - R - 12 * px), cy = Math.round(R + 12 * px + (estado.topPad || 0)), esc = R / 520;
  estado.mini = {x: cx, y: cy, r: R};
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = 'rgba(16,12,28,.55)'; ctx.fill(); ctx.clip();
  const mapa = minimapa(estado.zonas);
  if (mapa) { const s = R * 2 / 520 * (TW / mapa.width); ctx.globalAlpha = 0.85; ctx.imageSmoothingEnabled = true; ctx.drawImage(mapa, cx - me.x * esc, cy - me.y * esc, TW * esc, TH * esc); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; void s; }
  const punto = (x, y) => [cx + (x - me.x) * esc, cy + (y - me.y) * esc];
  const enBorde = (x, y) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); return d > R - 5 * px ? [cx + dx / d * (R - 5 * px), cy + dy / d * (R - 5 * px), true] : [x, y, false]; };
  ctx.restore();
  ctx.save();
  // mazmorras (siempre visibles, pegadas al borde si están lejos), obeliscos descubiertos y santuarios
  const marca = (x, y, dib) => { const [ax, ay] = punto(x, y), [bx, by, borde] = enBorde(ax, ay); ctx.globalAlpha = borde ? 0.7 : 1; dib(Math.round(bx), Math.round(by)); ctx.globalAlpha = 1; };
  for (const d of SELLADAS) marca(d.x, d.y, (x, y) => { const s = Math.round(3 * px); ctx.fillStyle = '#1d1724'; ctx.fillRect(x - s - 1, y - s - 1, s * 2 + 2, s * 2 + 2); ctx.fillStyle = '#5a5866'; ctx.fillRect(x - s, y - s, s * 2, s * 2); });
  for (const d of ENTRADAS) marca(d.x, d.y, (x, y) => { const s = Math.round(3 * px); ctx.fillStyle = '#1d1724'; ctx.fillRect(x - s - 1, y - s - 1, s * 2 + 2, s * 2 + 2); ctx.fillStyle = d.color || ZONAS[d.zona].color; ctx.fillRect(x - s, y - s, s * 2, s * 2); ctx.fillStyle = '#1d1724'; ctx.fillRect(x - Math.round(px), y - Math.round(px), Math.round(2 * px), Math.round(3 * px)); });
  if (estado.est) marca(estado.est.x, estado.est.y, (x, y) => { const s = Math.round(3 * px), b = Math.max(1, Math.round(px)), on = Math.floor(Date.now() / 400) % 2; ctx.fillStyle = '#1d1724'; ctx.fillRect(x - s - b, y - b * 2, (s + b) * 2 + 1, b * 4 + 1); ctx.fillRect(x - b * 2, y - s - b, b * 4 + 1, (s + b) * 2 + 1); ctx.fillStyle = on ? '#fff3a0' : '#f7c548'; ctx.fillRect(x - s, y - b, s * 2 + 1, b * 2 + 1); ctx.fillRect(x - b, y - s, b * 2 + 1, s * 2 + 1); });
  for (const o of OBELISCOS) if (estado.obel?.includes(o.id)) marca(o.x, o.y, (x, y) => { const s = Math.round(2 * px); ctx.fillStyle = '#9fe0ff'; ctx.fillRect(x - s / 2, y - s * 2, s, s * 3); });
  for (const s2 of SANTUARIOS) { const [ax, ay] = punto(s2.x, s2.y); if (Math.hypot(ax - cx, ay - cy) < R - 4) { ctx.fillStyle = BENDICIONES_MUNDO[s2.bend].color; ctx.fillRect(Math.round(ax - px), Math.round(ay - px), Math.round(2 * px), Math.round(2 * px)); } }
  // tú: flechita blanca al centro
  ctx.fillStyle = '#fff8e6'; const p = Math.round(2 * px); ctx.fillRect(cx - p, cy - p, p * 2, p * 2); ctx.fillStyle = '#1d1724'; ctx.fillRect(cx - Math.round(px / 2), cy - Math.round(px / 2), Math.max(1, Math.round(px)), Math.max(1, Math.round(px)));
  // aro fino y la hora del mundo (luna roja que se acerca)
  ctx.strokeStyle = lunaRoja(Date.now()) ? 'rgba(255,90,100,.9)' : 'rgba(255,248,230,.55)'; ctx.lineWidth = Math.max(1, Math.round(px)); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  ctx.font = `${Math.round(7 * px)}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const falta = lunaFalta(Date.now()), luna = lunaRoja(Date.now());
  const linea = luna ? 'luna roja' : falta < 300000 ? `luna roja en ${Math.ceil(falta / 60000)} min` : esNoche(Date.now()) ? 'noche' : '';
  if (linea) textoBorde(ctx, linea, cx, Math.round(cy + R + 4 * px), luna || falta < 300000 ? '#ff8a90' : 'rgba(255,248,230,.75)');
  // bendición activa: una línea de color debajo
  if (estado.bend && estado.bend.hasta > Date.now()) { const b = BENDICIONES_MUNDO[estado.bend.k], s = Math.ceil((estado.bend.hasta - Date.now()) / 1000); textoBorde(ctx, `${b.nombre} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, cx, Math.round(cy + R + (linea ? 13 : 4) * px), b.color); }
  ctx.restore();
}
// El minimapa: un dibujo chico del mundo (zonas y caminos), una sola vez.
// Las zonas que aún no pisas quedan a oscuras, con una trama de niebla; los caminos y los arcos se ven igual, para guiar.
let MINI = null, MINI_K = null;
function minimapa(zonas) {
  const clave = zonas ? [...zonas].sort().join(',') : '*';
  if (MINI && MINI_K === clave) return MINI;
  MINI_K = clave; const visto = (k) => !zonas || zonas.includes(k);
  const s = 4, c = document.createElement('canvas'); c.width = TW / s; c.height = TH / s; const g = c.getContext('2d');
  const img = g.createImageData(c.width, c.height), a = img.data;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const cols = {}; for (const [k, z] of Object.entries(ZONAS)) cols[k] = hex(z.color);
  // el agua, la roca y la lava se ven con su color, encima del de la zona (también bajo la niebla de lo no pisado)
  const TERRENO_COL = {[SUELO.AGUA]: hex('#3d7fb0'), [SUELO.HONDA]: hex('#2c5f8c'), [SUELO.ROCA]: hex('#6b625a'), [SUELO.LAVA]: hex('#e0602a')};
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const wx = x * s, wy = y * s, z = zonaDe(wx, wy), seg = zonaSegura(wx, wy), ter = TERRENO_COL[sueloEn(wx + s / 2, wy + s / 2)], o = (y * c.width + x) * 4;
    const col = ter || (seg ? cols.afueras : cols[z.k] || cols.pradera), conoce = seg || visto(z.k);
    const osc = conoce ? (ter ? 0.85 : 0.45 - 0.07 * Math.min(3, z.tier)) : (x + y) % 3 ? 0.1 : 0.16;
    a[o] = col[0] * osc; a[o + 1] = col[1] * osc; a[o + 2] = col[2] * osc; a[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = 'rgba(232,210,160,.7)'; g.lineWidth = 2;
  for (const cam of CAMINOS) { g.beginPath(); cam.forEach(([x, y], i) => (i ? g.lineTo(x / s, y / s) : g.moveTo(x / s, y / s))); g.stroke(); }
  MINI = c; return c;
}

// Fragmentos leídos: se guardan en el teléfono.
export function fragmentosLeidos() { try { return new Set(JSON.parse(localStorage.getItem('pz-fragmentos') || '[]')); } catch { return new Set(); } }
export function leerFragmento(id) { const s = fragmentosLeidos(); s.add(id); try { localStorage.setItem('pz-fragmentos', JSON.stringify([...s])); } catch {} return s; }
export {A as arteTierras};

// ---------- de noche ----------
// Las Tierras se encienden solas: fogatas de fuego, obeliscos (más si ya despertaron), arcos de las mazmorras,
// cristales y el cofre de una estrella. Se pintan en el mapa de luz, así que solo se notan cuando oscurece.
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
let hongos = null, fuegos = null, velas = null, torres = null, linternas = null, capillas = null;
export function lucesTierras(glow, k, vista, estado, cosas, t) {
  const [vx, vy, vw, vh] = vista, ve = (x, y, m = 90) => x > vx - m && x < vx + vw + m && y > vy - m && y < vy + vh + m, pulso = 0.85 + 0.15 * Math.sin(t / 900);
  const cer = (x, y, r) => (yo.me ? Math.max(0, 1 - Math.hypot(yo.me.x - x, yo.me.y - y) / r) : 0); // lo que está cerca de ti se enciende un poco más
  for (const [i, s] of SANTUARIOS.entries()) if (ve(s.x, s.y)) { const dormido = estado.santuEn?.[i] > Date.now(); glow(s.x, s.y - 8, (dormido ? 30 : 64) * pulso, '255,150,70', (dormido ? 0.2 : 0.5) * k); } // luz de fuego; en brasas, apenas
  for (const o of OBELISCOS) if (ve(o.x, o.y)) { const vivo = estado.obel?.includes(o.id), c = vivo ? 0 : cer(o.x, o.y, 120); glow(o.x, o.y - 14, vivo ? 56 : 30 + 18 * c, '120,200,255', (vivo ? 0.45 : 0.16 + 0.2 * c * pulso) * k); }
  const luna = lunaRoja(Date.now()); // bajo la luna roja los arcos de las mazmorras laten en rojo
  for (const d of ENTRADAS) if (ve(d.x, d.y)) { const c = cer(d.x, d.y, 140), late = luna ? 0.75 + 0.25 * Math.sin(t / 380) : 1; glow(d.x, d.y - 8, (72 + 26 * c) * (luna ? late : pulso), luna ? '255,70,60' : rgb(d.color || ZONAS[d.zona].color), (0.4 + 0.2 * c) * k); }
  for (const [x, y] of animas(vista, Date.now())) glow(x, y + 6, 26, '150,210,255', 0.3 * k);
  fuegos ||= MAPA_TIERRAS.objects.filter(([kk]) => kk === 'brasero' || kk === 'pilarFuego').map(([kk, x, y]) => [x, kk === 'brasero' ? y - 20 : y - 10]);
  for (const [x, y] of fuegos) if (ve(x, y, 40)) glow(x, y, 46 * (0.88 + 0.12 * Math.sin(t / 90 + x) * Math.sin(t / 37 + y)), '255,140,60', 0.5 * k); // el fuego titila
  velas ||= MAPA_TIERRAS.objects.filter(([kk]) => kk === 'candelabro').map(([, x, y]) => [x, y - 28]);
  for (const [x, y] of velas) if (ve(x, y, 30)) glow(x, y, 32 * (0.9 + 0.1 * Math.sin(t / 120 + x)), '255,205,130', 0.45 * k); // velas del cementerio
  hongos ||= MAPA_TIERRAS.objects.filter(([kk, x, y], i) => (kk === 'hongo' || kk === 'hongoRojo') && i % 2 === 0 && !['quemada', 'cementerio'].includes(zonaDe(x, y).k)).map(([kk, x, y]) => [x, y, kk === 'hongoRojo' ? '255,120,70' : '120,230,220']);
  for (const [x, y, col] of hongos) if (ve(x, y, 20)) glow(x, y - 4, 14 * (0.85 + 0.15 * Math.sin(t / 700 + x)), col, 0.35 * k); // algunos hongos brillan de noche
  torres ||= MAPA_TIERRAS.objects.filter(([kk]) => kk === 'torre');
  for (const [, x, y] of torres) if (ve(x, y - 86, 60)) { const p = 0.7 + 0.3 * Math.sin(t / 1300); glow(x, y - 88, 30 * p, '120,240,220', 0.5 * k); } // los ojos de la ventana de la torre, de noche
  linternas ||= MAPA_TIERRAS.objects.filter(([kk]) => kk === 'linterna').map(([, x, y]) => [x, y - 25]);
  for (const [x, y] of linternas) if (ve(x, y, 40)) glow(x, y, 30 * (0.9 + 0.1 * Math.sin(t / 160 + x) * Math.sin(t / 61 + y)), '170,235,110', 0.5 * k); // fuego verde de las linternas
  capillas ||= MAPA_TIERRAS.objects.filter(([kk]) => kk === 'capilla');
  for (const [, x, y] of capillas) if (ve(x, y - 60, 80)) { const p = 0.75 + 0.25 * Math.sin(t / 1700); glow(x - 13, y - 58, 22 * p, '110,170,255', 0.45 * k); glow(x + 13, y - 58, 22 * p, '110,170,255', 0.45 * k); glow(x, y - 20, 18, '170,235,110', 0.3 * k); } // los vitrales y la puerta
  for (const f of FRAGMENTOS_TIERRAS) if (ve(f.x, f.y) && !estado.leidos?.has(f.id)) glow(f.x, f.y - 4, 24 * pulso, '255,215,150', 0.32 * k); // los que faltan por leer
  // en lo oscuro, donde hay una bestia despierta se ve un brillo de ojos (rojo si nació con la luna o en la niebla)
  for (const m of yo.sombras?.values() || []) {
    const s = SOMBRAS[m.k]; if (!s?.prep || s.alma || m.zz || m.vu || !ve(m.x, m.y, 30)) continue;
    const fase = (m.fase ??= Math.random() * 1000); if ((t + fase * 13) % 4200 < 160) continue; // parpadea de vez en cuando
    glow(m.x, m.y - 15 * (s.escala || 1) * (m.el ? 1.3 : 1), 8, m.lu || m.cor ? '255,70,60' : m.el ? '255,215,90' : '200,255,170', 0.45 * k);
  }
  for (const c of cosas.values()) if (ve(c.x, c.y, 40)) { if (c.k === 'recCristal') glow(c.x, c.y - 6, 26, '150,210,255', 0.4 * k); else if (c.est) glow(c.x, c.y - 6, 46 * pulso, '255,230,140', 0.55 * k); }
  SEN.luces(glow, k, vista); ARB.luces(glow, k, vista); // la fogata de los campamentos y las setas de la Bruma
  // la lava brilla de noche: una luz por cada celda de lava de 24 px que se ve
  for (let gy = Math.floor(vy / 24) * 24 + 12; gy < vy + vh + 24; gy += 24) for (let gx = Math.floor(vx / 24) * 24 + 12; gx < vx + vw + 24; gx += 24) {
    if (sueloEn(gx, gy) === SUELO.LAVA) glow(gx, gy, 28, '255,120,40', 0.35 * k);
  }
}
// Un fuego fatuo que va y vuelve hacia el fragmento sin leer más cercano, si hay uno a pocos pasos: no dice qué es, solo invita.
export function guiaFragmento(ctx, me, leidos, t) {
  if (!me) return;
  let f = null, d = 260; for (const g of FRAGMENTOS_TIERRAS) { if (leidos?.has(g.id)) continue; const dd = Math.hypot(g.x - me.x, g.y - me.y); if (dd < d) { d = dd; f = g; } }
  if (!f || d < 34) return;
  const ux = (f.x - me.x) / d, uy = (f.y - me.y) / d, cerca = 1 - d / 260;
  for (let j = 0; j < 4; j++) {
    const k = ((t / 2200) % 1) - j * 0.025; if (k < 0) continue;
    const ida = Math.min(1, k * 1.3), x = me.x + ux * (14 + (d - 22) * ida) + Math.sin(t / 240) * 3 * (1 - ida), y = me.y - 12 + uy * (14 + (d - 22) * ida) + Math.cos(t / 310) * 2 - Math.sin(ida * Math.PI) * 10;
    const al = (j ? 0.4 / j : 0.95) * Math.min(1, (1 - k) * 3, k * 8) * (0.65 + 0.35 * cerca);
    if (!j) { ctx.globalAlpha = al * 0.3; ctx.fillStyle = '#9af5dc'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); }
    ctx.globalAlpha = al; ctx.fillStyle = j ? '#9af5dc' : '#e8fff8'; ctx.fillRect(Math.round(x), Math.round(y), j ? 1 : 2, j ? 1 : 2);
  }
  ctx.globalAlpha = 1;
}
// Procesión de ánimas: de noche, por cada camino que va a una mazmorra, una fila de lucecitas camina despacio
// de ida y vuelta. Va por la hora del mundo, así que todos la ven en el mismo lugar.
const PROC_VEL = 13, PROC_N = 5;
const PROC = CAMINOS.slice(0, 4).map((c) => { const largo = []; let L = 0; for (let i = 1; i < c.length; i++) { L += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); largo.push(L); } return {c, largo, L}; });
function enRuta(r, d) {
  d = Math.max(0, Math.min(r.L, d)); let i = 0; while (i < r.largo.length - 1 && r.largo[i] < d) i++;
  const a = r.c[i], b = r.c[i + 1], d0 = i ? r.largo[i - 1] : 0, k = (d - d0) / (r.largo[i] - d0 || 1);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
export function animas(vista, ahora) {
  const [vx, vy, vw, vh] = vista, out = [];
  for (const [j, r] of PROC.entries()) {
    const vuelta = 2 * (r.L - 120), s = ((ahora / 1000) * PROC_VEL + j * 517) % vuelta, d = 60 + (s < vuelta / 2 ? s : vuelta - s); // de la mazmorra al centro y de vuelta
    for (let i = 0; i < PROC_N; i++) {
      const [x, y] = enRuta(r, r.L - d + (s < vuelta / 2 ? 1 : -1) * i * 13), b = Math.sin(ahora / 420 + i * 1.3) * 2;
      if (x > vx - 30 && x < vx + vw + 30 && y > vy - 30 && y < vy + vh + 40) out.push([x + Math.sin(ahora / 900 + i) * 3, y - 12 + b, i]);
    }
  }
  return out;
}
export function dibujarAnimas(ctx, vista, ahora, noche) {
  if (noche < 0.4) return;
  const a = Math.min(1, (noche - 0.4) / 0.4);
  for (const [x, y, i] of animas(vista, ahora)) {
    const px = Math.round(x), py = Math.round(y), f = 0.75 + 0.25 * Math.sin(ahora / 260 + i * 2);
    ctx.globalAlpha = 0.25 * a * f; ctx.fillStyle = '#9fd8ff'; ctx.fillRect(px - 2, py - 2, 5, 5);
    ctx.globalAlpha = 0.9 * a * f; ctx.fillStyle = i ? '#cfeaff' : '#ffffff'; ctx.fillRect(px - 1, py - 1, 3, 3);
    ctx.globalAlpha = 0.5 * a; ctx.fillStyle = '#9fd8ff'; ctx.fillRect(px, py + 3 + (Math.floor(ahora / 300 + i) % 2), 1, 2); // una colita que tiembla
  }
  ctx.globalAlpha = 1;
}
// De noche, alrededor de cada farol revolotean dos o tres polillas pálidas (se dibujan encima de la luz).
export function polillas(ctx, vista, t, noche, faroles) {
  if (noche < 0.4 || !faroles) return;
  const [vx, vy, vw, vh] = vista, a = Math.min(1, (noche - 0.4) / 0.4);
  ctx.fillStyle = '#f4ecd8';
  for (const [x, y, , sd] of faroles) {
    if (x < vx - 30 || x > vx + vw + 30 || y < vy - 30 || y > vy + vh + 30) continue;
    for (let i = 0; i < 2 + (sd % 2); i++) {
      const ang = t / (380 + i * 140) * (i % 2 ? 1 : -1) + sd + i * 2.1, r = 6 + i * 3 + Math.sin(t / 300 + i + sd) * 2;
      const mx = Math.round(x + Math.cos(ang) * r), my = Math.round(y + Math.sin(ang) * r * 0.6 + Math.sin(t / 170 + i) * 1.5);
      ctx.globalAlpha = 0.85 * a; ctx.fillRect(mx, my, 1, 1);
      if (Math.floor(t / 70 + i) % 2) { ctx.globalAlpha = 0.55 * a; ctx.fillRect(mx - 1, my, 1, 1); ctx.fillRect(mx + 1, my, 1, 1); } // alas que aletean
    }
  }
  ctx.globalAlpha = 1;
}
// Estrellas fugaces de noche: de vez en cuando una cruza lo alto de la vista (se dibuja encima de la luz, así brilla).
// De día, sobre la pradera y las afueras pasan bandadas: solo se ve su sombra cruzando el suelo (todos la ven igual).
export function pajaros(ctx, vista, ahora, noche) {
  SEN.encima(ctx, vista, ahora, noche, yo.me); ARB.encima(ctx, vista, ahora, noche, yo.me); // rayos de luz, humo, cuervos y las hojitas que saltan
  VIDA.dibujarClima(ctx, vista, ahora, yo.me); // lluvia, ceniza y rayos encima de todo
  if (noche > 0.3 || VIDA.climaEn(ahora, 'pradera').f > 0.5) return; // con lluvia no pasan bandadas
  const [vx, vy, vw, vh] = vista, C = 700, P = 26000;
  ctx.save(); ctx.fillStyle = `rgba(20,12,30,${0.22 * (1 - noche / 0.3)})`;
  for (let cy = Math.floor((vy - 300) / C); cy <= Math.floor((vy + vh + 300) / C); cy++) for (let cx = Math.floor((vx - 300) / C); cx <= Math.floor((vx + vw + 300) / C); cx++) {
    const sd = (Math.sin(cx * 12.9898 + cy * 78.233) * 43758.5453) % 1, h = Math.abs(sd), f = ((ahora / P) + h) % 1;
    const x0 = cx * C - 150 + f * (C + 300), y0 = cy * C + C * 0.8 - f * C * 0.6 + h * 120;
    if (!['pradera', 'afueras'].includes(zonaDe(x0, y0).k)) continue;
    for (let i = 0; i < 3 + Math.floor(h * 3); i++) {
      const bx = Math.round(x0 - i * 9 + (i % 2) * 3), by = Math.round(y0 + i * 6 * (i % 2 ? 1 : -1) + i * 2), ala = Math.sin(ahora / 110 + i) > 0 ? 1 : 0;
      if (bx < vx - 10 || bx > vx + vw + 10 || by < vy - 10 || by > vy + vh + 10) continue;
      ctx.fillRect(bx - 3, by - ala, 3, 1); ctx.fillRect(bx + 1, by - ala, 3, 1); ctx.fillRect(bx - 1, by + 1 - ala, 3, 1); ctx.fillRect(bx, by, 1, 1);
    }
  }
  ctx.restore();
}
export function fugaces(ctx, vista, t, noche) {
  if (noche < 0.5) return;
  const [vx, vy, vw, vh] = vista, P = 22000, slot = Math.floor(t / P);
  for (const s of [slot, slot - 1]) {
    let h = (s * 2654435761) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0;
    if (h % 5 < 2) continue; // no siempre pasa una
    const t0 = s * P + (h % 14000), dur = 650 + (h >>> 8) % 400, k = (t - t0) / dur; if (k < 0 || k > 1) continue;
    const izq = (h >>> 4) & 1, x0 = vx + vw * (0.15 + ((h >>> 12) % 70) / 100), y0 = vy + vh * (0.05 + ((h >>> 20) % 25) / 100), dx = izq ? -1 : 1, largo = 70 + (h >>> 6) % 50;
    const x = x0 + dx * largo * k, y = y0 + largo * 0.45 * k, a = Math.sin(k * Math.PI) * (noche - 0.3);
    for (let i = 0; i < 12; i++) { ctx.globalAlpha = a * (1 - i / 12); ctx.fillStyle = i < 2 ? '#ffffff' : '#cfe0ff'; ctx.fillRect(Math.round(x - dx * i * 2), Math.round(y - i * 0.9), i ? 1 : 2, 1); }
  }
  ctx.globalAlpha = 1;
}
// Luciérnagas de noche en la pradera, el bosque de bruma y el cementerio: unas pocas por trozo de mapa, siempre en el mismo sitio.
export function lucesBosque(vista) {
  const [vx, vy, vw, vh] = vista, P = 170, out = [];
  for (let gy = Math.floor(vy / P) * P; gy < vy + vh + P; gy += P) for (let gx = Math.floor(vx / P) * P; gx < vx + vw + P; gx += P) {
    const h = ((gx * 73856093) ^ (gy * 19349663)) >>> 0; if ((h >>> 5) % 5 > 1) continue;
    const x = gx + (h % 140) + 15, y = gy + ((h >>> 9) % 140) + 15, z = zonaDe(x, y).k;
    if ((z === 'pradera' || z === 'bruma' || z === 'cementerio') && !zonaSegura(x, y)) out.push([x, y, h % 3000]);
  }
  return out;
}
// El aire de cada zona: brasas que suben en la Tierra Quemada, jirones de bruma en el bosque, fuegos fatuos en el
// cementerio, polvo que cae en las ruinas y polen en la pradera. Siempre en los mismos lugares, se mueven en el sitio.
const AIRE = {
  quemada: (ctx, x, y, t, h) => { for (let i = 0; i < 3; i++) { const k = ((t / (1800 + (h >> 3) % 900)) + i / 3 + (h % 97) / 97) % 1, px = x + i * 23 + Math.sin(t / 500 + i + h) * 3; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.fillStyle = i % 2 ? '#ff8a3a' : '#ffd07a'; ctx.fillRect(Math.round(px), Math.round(y - k * 46), 1, 1); } },
  bruma: (ctx, x, y, t, h) => luciernagas(ctx, x, y, t, h, 3),
  cementerio: (ctx, x, y, t, h) => { const f = Math.sin(t / 700 + h) * 0.5 + 0.5, px = Math.round(x + Math.sin(t / 1900 + h) * 10), py = Math.round(y + Math.sin(t / 1300 + h * 2) * 5); ctx.globalAlpha = 0.18 + 0.2 * f; ctx.fillStyle = '#8affd8'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill(); ctx.globalAlpha = 0.6 + 0.4 * f; ctx.fillStyle = '#e8fff6'; ctx.fillRect(px - 1, py - 1, 2, 2); },
  ruinas: (ctx, x, y, t, h) => { for (let i = 0; i < 3; i++) { const k = ((t / (5200 + (h >> 4) % 1500)) + i / 3 + (h % 83) / 83) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.5; ctx.fillStyle = '#e6dcc0'; ctx.fillRect(Math.round(x + i * 19 + Math.sin(t / 900 + i) * 4), Math.round(y - 30 + k * 40), 1, 1); } },
  pradera: (ctx, x, y, t, h) => { for (let i = 0; i < 2; i++) { const k = ((t / 6400) + i / 2 + (h % 71) / 71) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.55; ctx.fillStyle = '#fff3a0'; ctx.fillRect(Math.round(x + k * 40 + i * 15), Math.round(y + Math.sin(t / 600 + i + h) * 6), 1, 1); } },
};
// con la luna roja cae una ceniza roja muy fina sobre todo lo que no es el centro
function cenizaRoja(ctx, x, y, t, h) {
  for (let i = 0; i < 2; i++) {
    const k = ((t / (7000 + (h >> 5) % 2500)) + i / 2 + (h % 61) / 61) % 1, px = Math.round(x + i * 31 + Math.sin(t / 900 + h + i) * 6), py = Math.round(y - 50 + k * 100);
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.6; ctx.fillStyle = i ? '#ff6a5a' : '#c8283a'; ctx.fillRect(px, py, 2, 1); ctx.fillRect(px + (k > 0.5 ? 1 : 0), py + 1, 1, 1);
  }
}
// De día las luciérnagas son pocas y tenues (solo se ven en la sombra); de noche son muchas, sobre todo encima del agua.
// Cada bioma con su aire bajo: niebla verdosa en la ciénaga, calima rojiza de calor en la Tierra Quemada (tiembla y sube),
// y en el Cementerio una niebla lila, fría y baja, que se arrastra entre las tumbas. Un banco se dibuja con un degradado
// guardado por color; se mueve despacio en su sitio.
const NIEBLA = {
  bruma: {col: [150, 205, 125], dia: 0.62, noche: 0.5, v: 4, dx: 140},
  quemada: {col: [255, 120, 60], dia: 0.22, noche: 0.3, v: 2.2, dx: 50, sube: 1},
  cementerio: {col: [175, 165, 225], dia: 0.4, noche: 0.55, v: 5, dx: 110},
};
const BANCO = {};
function banco([r, g, b]) {
  const k = r + ',' + g + ',' + b; if (BANCO[k]) return BANCO[k];
  const c = document.createElement('canvas'); c.width = 96; c.height = 40; const x = c.getContext('2d'), d = x.createRadialGradient(48, 20, 2, 48, 20, 48);
  d.addColorStop(0, `rgba(${k},.55)`); d.addColorStop(0.5, `rgba(${k},.25)`); d.addColorStop(1, `rgba(${k},0)`); x.setTransform(1, 0, 0, 0.42, 0, 11.6); x.fillStyle = d; x.fillRect(0, 0, 96, 96);
  return (BANCO[k] = c);
}
function nieblaBaja(ctx, z, x, y, t, h) {
  const N = NIEBLA[z]; if (!N) return;
  const img = banco(N.col), noche = esNoche(Date.now());
  for (let i = 0; i < 2; i++) {
    const v = 5200 + (h >> 6) % 3000, k = ((t / (v * N.v)) + i / 2 + (h % 97) / 97) % 1, a = Math.sin(k * Math.PI);
    const px = x - N.dx / 2 + k * N.dx + Math.sin(t / 3100 + h + i) * 8, py = y + 10 + i * 30 + Math.sin(t / 2300 + i * 2 + h) * 4 - (N.sube ? k * 26 : 0), s = 1 + ((h >> (3 + i)) % 5) * 0.18;
    const tiembla = N.sube ? 1 + Math.sin(t / 140 + i + h) * 0.04 : 1; // el calor hace temblar el aire
    ctx.globalAlpha = a * (noche ? N.noche : N.dia); ctx.drawImage(img, Math.round(px - 48 * s * tiembla), Math.round(py - 20 * s), Math.round(96 * s * tiembla), Math.round(40 * s));
  }
}
// La ciénaga: luciérnagas que flotan y se prenden y apagan.
function luciernagas(ctx, x, y, t, h, n) {
  const noche = esNoche(Date.now()), cuantas = noche ? n : (h >> 2) % 3 === 0 ? 1 : 0;
  for (let i = 0; i < cuantas; i++) {
    const ph = ((h >> (i * 3)) % 997) / 97 + i * 2.1, px = Math.round(x + 20 + i * 23 + Math.sin(t / 2100 + ph) * 18 + Math.sin(t / 530 + ph * 3) * 3), py = Math.round(y + 10 + i * 17 + Math.sin(t / 1700 + ph * 2) * 12);
    const prende = Math.max(0, Math.sin(t / (900 + (i * 137 + h) % 700) + ph)); if (prende < 0.1) continue;
    const a = prende * (noche ? 1 : 0.45);
    ctx.globalAlpha = a * 0.28; ctx.fillStyle = '#c8ff6a'; ctx.beginPath(); ctx.arc(px + 0.5, py + 0.5, 4, 0, 7); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = '#eaffa0'; ctx.fillRect(px, py, 1, 1); ctx.globalAlpha = a * 0.7; ctx.fillStyle = '#b8f060'; ctx.fillRect(px - 1, py, 1, 1); ctx.fillRect(px + 1, py, 1, 1); ctx.fillRect(px, py + 1, 1, 1);
  }
}
// mariposas de día en la pradera: vuelan en curvas lentas y aletean
function mariposa(ctx, x, y, t, h) {
  const ph = (h % 1000) / 160, px = Math.round(x + Math.sin(t / 2300 + ph) * 26 + Math.sin(t / 700 + ph) * 5), py = Math.round(y + Math.sin(t / 1700 + ph * 2) * 12 - Math.abs(Math.sin(t / 380 + ph)) * 4);
  const abre = Math.sin(t / 70 + ph) > 0, col = ['#f7a8d0', '#fff6e0', '#a8d8ff'][h % 3];
  ctx.globalAlpha = 0.9; ctx.fillStyle = col;
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(px - 1, Math.round(y + 14), 3, 1); // su sombrita en el pasto
  ctx.fillStyle = col;
  if (abre) { ctx.fillRect(px - 3, py - 1, 3, 2); ctx.fillRect(px + 1, py - 1, 3, 2); ctx.fillRect(px - 2, py + 1, 2, 1); ctx.fillRect(px + 1, py + 1, 2, 1); }
  else { ctx.fillRect(px - 1, py - 2, 1, 3); ctx.fillRect(px + 1, py - 2, 1, 3); }
  ctx.fillStyle = '#3a2a2a'; ctx.fillRect(px, py - 1, 1, 3);
}
// Efectos chicos que solo se dibujan si su lugar está en la vista.
const hs = (i, j, k) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// La niebla que se arrastra en el borde oeste: un velo que se apaga hacia adentro, con bocanadas más espesas junto al
// borde, que sube despacio (2 px por segundo). Se pinta una vez en un lienzo de 300 × 256 que se repite hacia abajo.
let NIEBLA_O = null;
export function nieblaOeste(ctx, vista, t) {
  const [vx, vy, vw, vh] = vista;
  if (vx >= 300) return;
  if (!NIEBLA_O) {
    NIEBLA_O = document.createElement('canvas'); NIEBLA_O.width = 300; NIEBLA_O.height = 256;
    const g = NIEBLA_O.getContext('2d'), velo = g.createLinearGradient(0, 0, 300, 0);
    velo.addColorStop(0, 'rgba(206,216,220,0.5)'); velo.addColorStop(0.3, 'rgba(206,216,220,0.2)'); velo.addColorStop(0.7, 'rgba(206,216,220,0.04)'); velo.addColorStop(1, 'rgba(206,216,220,0)');
    g.fillStyle = velo; g.fillRect(0, 0, 300, 256);
    for (let i = 0; i < 46; i++) { // más bocanadas cerca del borde; cada una se pinta también arriba y abajo, así el corte de la repetición no se ve
      const u = hs(i, 7, 301), x = 280 * u * u, y = 256 * hs(i, 8, 302), rx = 26 + 34 * hs(i, 9, 303), ry = 10 + 10 * hs(i, 10, 304);
      g.fillStyle = `rgba(214,222,226,${(0.16 * (1 - x / 300)).toFixed(3)})`;
      for (const dy of [-256, 0, 256]) { g.beginPath(); g.ellipse(x, y + dy, rx, ry, 0, 0, 7); g.fill(); }
    }
  }
  const sube = Math.floor(t / 500) % 256;
  for (let y = Math.floor(vy / 256) * 256 - sube; y < vy + vh; y += 256) if (y + 256 > vy) ctx.drawImage(NIEBLA_O, 0, y);
}
// El humo que sube del Paso del Humo: seis bocanadas grises que nacen en el piso del paso y se deshacen al subir.
export function humoPaso(ctx, vista, t) {
  const [vx, vy, vw, vh] = vista;
  if (1955 < vx - 80 || 1955 > vx + vw + 80 || 990 < vy - 60 || 990 > vy + vh + 120) return;
  ctx.save(); ctx.fillStyle = '#9a9490';
  for (let i = 0; i < 6; i++) {
    const f = (t / 4000 + i / 6) % 1, x0 = 1955 + (hs(i, 1, 7) - 0.5) * 24, y0 = 990 + (hs(i, 2, 7) - 0.5) * 60;
    const x = x0 + Math.sin(f * 6.3 + i) * 5, y = y0 - f * 56, r = 3 + f * 9;
    ctx.globalAlpha = 0.35 * Math.sin(f * Math.PI);
    ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), r, r * 0.8, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
// Destellos sobre el agua: en cada celda de 8 px de agua de la vista, de vez en cuando, uno o dos pixeles claros.
export function destellosAgua(ctx, vista, t) {
  const [vx, vy, vw, vh] = vista, k = Math.floor(t / 700);
  ctx.fillStyle = '#d8f0f0';
  for (let j = Math.max(0, Math.floor(vy / 8)); j * 8 < vy + vh && j < TH / 8; j++) for (let i = Math.max(0, Math.floor(vx / 8)); i * 8 < vx + vw && i < TW / 8; i++) {
    const su = sueloEn(i * 8 + 4, j * 8 + 4);
    if ((su !== SUELO.AGUA && su !== SUELO.HONDA) || hs(i, j, k) >= 0.03) continue;
    const h = hs(j, i, k + 77), x = i * 8 + Math.floor(h * 7), y = j * 8 + Math.floor(h * 53) % 8;
    ctx.fillRect(x, y, h < 0.5 ? 1 : 2, 1);
  }
}
export function aireTierras(ctx, vista, t, luna = lunaRoja(Date.now()), noche = esNoche(Date.now())) {
  const [vx, vy, vw, vh] = vista, P = 110;
  destellosAgua(ctx, vista, t); humoPaso(ctx, vista, t); nieblaOeste(ctx, vista, t);
  ctx.save();
  for (let gy = Math.floor(vy / P) * P; gy < vy + vh + P; gy += P) for (let gx = Math.floor(vx / P) * P; gx < vx + vw + P; gx += P) {
    const h = ((gx * 2654435761) ^ (gy * 40503)) >>> 0, x = gx + (h % 80) + 15, y = gy + ((h >>> 11) % 80) + 15;
    if (zonaSegura(x, y)) continue;
    const z = zonaDe(x, y).k, f = AIRE[z]; nieblaBaja(ctx, z, x, y, t, h);
    if (!f || (z === 'cementerio' && (h >>> 3) % 3)) continue; // fuegos fatuos: pocos
    f(ctx, x, y, t, h);
  }
  for (const P of BRUMA.charcas) if (P.x + P.rx > vx - 30 && P.x - P.rx < vx + vw + 30 && P.y + P.ry > vy - 40 && P.y - P.ry < vy + vh + 30) { // encima del agua de la ciénaga se juntan más luciérnagas
    const hc = (P.x * 2654435761 ^ P.y * 40503) >>> 0; for (let j = 0; j < Math.max(1, Math.round(P.rx / 22)); j++) luciernagas(ctx, P.x - P.rx * 0.7 + j * 34, P.y - P.ry - 18, t, (hc + j * 7919) >>> 0, 3);
  }
  if (!noche) for (let gy = Math.floor(vy / 120) * 120; gy < vy + vh + 120; gy += 120) for (let gx = Math.floor(vx / 120) * 120; gx < vx + vw + 120; gx += 120) {
    const h = ((gx * 19349663) ^ (gy * 83492791)) >>> 0, x = gx + (h % 90) + 15, y = gy + ((h >>> 10) % 90) + 15;
    if ((h >>> 4) % 3 !== 0 && zonaDe(x, y).k === 'pradera') mariposa(ctx, x, y, t, h);
  }
  if (luna) for (let gy = Math.floor(vy / P) * P; gy < vy + vh + P; gy += P) for (let gx = Math.floor(vx / P) * P; gx < vx + vw + P; gx += P) {
    const h = ((gx * 40503) ^ (gy * 2654435761)) >>> 0, x = gx + (h % 70) + 20, y = gy + ((h >>> 9) % 70) + 20;
    if (!zonaSegura(x, y)) cenizaRoja(ctx, x, y, t, h);
  }
  ctx.restore();
}
