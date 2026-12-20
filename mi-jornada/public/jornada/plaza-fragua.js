// La Fragua del Portón: el dibujo de la zona (adornos con profundidad, fuego, humo, faroles, el estanque que respira y
// los espíritus que nadan en él) y la pesca, que se juega como en Fisch: lanzar (mantener y soltar), agitar (tocar los
// botones) y recoger (la barra). Arte de prototipo: jardín nocturno de CrossCode, como el claro de las adopciones.
// La interfaz usa el kit pixel de La Plaza (window.PX): papel crema, borde tinta, labio abajo y sombra corta.
import {DECOR, FAROLES, HORNO, CHIMENEA, ESTANQUE, MUELLE_RECT, TORII} from './plaza-fragua.mjs?v=5';
import {ESPIRITUS, ESPIRITU, RAREZAS, VARIANTES, CANAS, CANA, MUELLE, PESCADERA, CESTA, PESCA_DIA as PESCA_DIA_C, TAMANO, costoTasar, tamanoDe, precioKg, pista, boyaDe, ahora, pica, FAMILIAS} from './plaza-pesca.mjs?v=6';
// el ancho (en píxeles del juego) con que se muestra un espíritu al atraparlo, según su rareza: los raros se ven más grandes
const TALLA = [70, 74, 92, 116, 150];

let dep = null; // {S, send, Audio, sonar, toast, meP, aPantalla, dpr}
const G = {fr: null, frM: null, pe: null, peM: null};
const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let listo = null;
export function init(d) {
  try { cargarFuentes(); } catch {}
  dep = d;
  listo ||= Promise.all([cargar('./plaza/fragua.png?v=4'), fetch('./plaza/fragua.json?v=3').then((r) => r.json()).catch(() => null), cargar('./plaza/pesca.png?v=3'), fetch('./plaza/pesca.json?v=3').then((r) => r.json()).catch(() => null)])
    .then(([a, b, c, e]) => {
      G.fr = a; G.frM = b; G.pe = c; G.peM = e; cargar('./plaza/agua-fragua.png?v=1').then((w) => { G.agua = w; });
      cargar('./plaza/forja.png?v=1').then((w) => { G.fo = w; }); fetch('./plaza/forja.json?v=1').then((r) => r.json()).then((j) => { G.foM = j; }).catch(() => {});
      cargar('./plaza/canas-mano.png?v=1').then((w) => { G.cm = w; }); cargar('./plaza/canas-icono.png?v=1').then((w) => { G.ci = w; });
      cargar('./plaza/canas-fx.png?v=1').then((w) => { G.cf = w; }); fetch('./plaza/canas-fx.json?v=1').then((r) => r.json()).then((j) => { G.cfM = j; }).catch(() => {});
      if (c) { // las siluetas (para los que faltan en el álbum): el mismo pliego, todo en tinta
        const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const x = s.getContext('2d');
        x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#4a3226'; x.fillRect(0, 0, s.width, s.height); G.sil = s;
      }
    });
  return listo;
}
const azar = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TONO = {crema: ['#fff7e2', '#ecd6aa', '#b99467'], menta: ['#d2f4df', '#94d9b3', '#5aa985'], cielo: ['#d8f1fb', '#9dd5ee', '#5aa9cf'], lila: ['#e6defd', '#bdaaf0', '#8b77cf'], oro: ['#ffe48f', '#f7c548', '#d6962a'], durazno: ['#ffd6c6', '#ffac92', '#de7a64']};
// el color con que brilla cada espíritu bajo el agua (el tono medio de su dibujo)
const BRILLO = {pez_farol: '170,190,255', carpa_niebla: '210,220,255', renacuajo_alma: '120,230,240', guppy_eco: '255,160,210', koi_ceniza: '230,210,200',
  anguila_tinta: '150,140,255', pez_campana: '255,210,120', medusa_te: '255,200,150', pez_moneda: '255,220,90', polilla_agua: '210,210,255', koi_luna: '200,220,255',
  raya_vela: '255,180,90', pez_nube: '220,235,255', caballito_runa: '110,240,210', hoja_viva: '160,230,110', ballena_farol: '150,190,255', koi_jotun: '170,230,255',
  sierpe_yunque: '255,140,60', ojo_estanque: '255,120,170', carpa_reina: '255,150,110',
  carbonilla: '255,130,60', pez_escoria: '230,170,120', clavo_nadador: '200,205,225', lucio_fuelle: '240,180,110', pez_lingote: '255,190,100', salamandra_temple: '255,120,50',
  goteron: '150,200,255', renacuajo_charco: '140,200,240', pez_paraguas: '255,150,180', caracol_tejado: '140,190,240', anguila_trueno: '255,230,110', arcoiris_ahogado: '255,220,240',
  pez_bostezo: '190,190,255', calcetin_perdido: '255,160,180', pez_de_cuento: '255,230,150', medusa_manta: '240,200,230', pez_almohada: '220,210,255', pez_pesadilla: '200,80,140',
  pez_diente: '255,240,220', pez_susurro: '210,210,225', pez_muneca: '255,200,210', pez_sin_sombra: '255,90,110', sin_cara: '255,80,90', duerme_debajo: '255,60,80'};

// ---------- un espíritu del pliego (cuadro de nado y variante) ----------
// Cada espíritu tiene su fila en el pliego: [y, ancho, alto, cuadros]. Los raros son más grandes y tienen más cuadros.
function celda(k) {
  const M = G.peM; if (!M) return null;
  if (M.pos) return M.pos[k] || null;
  const fi = M.orden.indexOf(k); return fi < 0 ? null : [fi * M.ch, M.cw, M.ch, 4];
}
// Cuánto se agranda un espíritu para que llene `ancho` píxeles de pantalla (siempre en píxeles enteros).
export const anchoDe = (k) => celda(k)?.[1] || 32;
const escPara = (k, ancho) => Math.max(1, Math.round(ancho / anchoDe(k)));
function espiritu(ctx, k, v, fr, x, y, {esc = 1, flip = false, alfa = 1, silueta = false} = {}) {
  if (!G.pe || !G.peM) return;
  const q = celda(k); if (!q) return;
  const [sy, cw, ch, n] = q, vi = Math.max(0, G.peM.variantes.indexOf(v || '')), sx = (vi * n + (((fr % n) + n) % n)) * cw;
  ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(silueta && G.sil ? G.sil : G.pe, sx, sy, cw, ch, Math.round(-cw * esc / 2), Math.round(-ch * esc / 2), cw * esc, ch * esc);
  ctx.restore();
}

// ---------- la zona: lo que va pegado al suelo ----------
const NADAN = []; // los que se ven nadar bajo el agua (cambian según lo que pica ahora)
let nadanAt = 0, saltoAt = 0, salto = null;
const ONDAS = [];
const escNada = (k) => Math.min(1, 28 / anchoDe(k)); // bajo el agua se ven más chicos (los grandes no caben)
const CAJA_AGUA = [ESTANQUE.x - ESTANQUE.rx - 4, ESTANQUE.y - ESTANQUE.ry - 6, ESTANQUE.rx * 2 + 8, ESTANQUE.ry * 2 + 12];
let bajo = null;
function nadadores(ctx, t) {
  const [bx, by, bw, bh] = CAJA_AGUA.map(Math.round);
  if (!bajo) { bajo = document.createElement('canvas'); bajo.width = bw; bajo.height = bh; }
  const b = bajo.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, bw, bh); b.imageSmoothingEnabled = false;
  b.translate(-bx, -by);
  for (const n of NADAN) { const p = posNadador(n, t); espiritu(b, n.k, '', Math.floor(t / 160 + n.ph * 3), p.x, p.y + 1, {flip: p.flip, esc: escNada(n.k)}); }
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.globalCompositeOperation = 'source-atop'; b.fillStyle = 'rgba(16,48,88,.5)'; b.fillRect(0, 0, bw, bh); // el color del agua encima
  b.globalCompositeOperation = 'destination-in'; if (G.agua) b.drawImage(G.agua, bx, by, bw, bh, 0, 0, bw, bh); // solo donde hay agua
  b.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha = 0.72; ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < bh; y++) { const dx = Math.round(Math.sin((by + y) / 3 + t / 260) * 0.7); ctx.drawImage(bajo, 0, y, bw, 1, bx + dx, by + y, bw, 1); } // la ondita del agua
  ctx.restore();
}
function elegirNadadores(now) {
  const c = ahora(now), lista = ESPIRITUS.filter((e) => pica(e, c) && e.r <= 2);
  NADAN.length = 0;
  for (let i = 0; i < 6; i++) { const e = lista[Math.floor(azar(i + Math.floor(now / 60000)) * lista.length)]; if (e) NADAN.push({k: e.k, ph: i * 1.7, vel: 0.00018 + azar(i + 9) * 0.00014, rx: 0.35 + azar(i + 3) * 0.4, ry: 0.3 + azar(i + 5) * 0.35}); }
}
function posNadador(n, t) {
  const a = t * n.vel + n.ph, x = ESTANQUE.x + Math.cos(a) * ESTANQUE.rx * n.rx, y = ESTANQUE.y + Math.sin(a * 1.3) * ESTANQUE.ry * n.ry;
  const dx = -Math.sin(a) * n.rx; return {x, y, flip: dx < 0};
}
export function suelo(ctx, t) {
  const now = Date.now();
  if (now - nadanAt > 60000 || !NADAN.length) { nadanAt = now; elegirNadadores(now); }
  // brillos del agua: rayitas que van y vienen
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const a = azar(i) * 6.283, r = Math.sqrt(azar(i + 40)) * 0.82, x = ESTANQUE.x + Math.cos(a) * ESTANQUE.rx * r + Math.sin(t / 1900 + i) * 3, y = ESTANQUE.y + Math.sin(a) * ESTANQUE.ry * r;
    const k = (Math.sin(t / (700 + i * 37) + i * 2) + 1) / 2; if (k < 0.35) continue;
    ctx.fillStyle = `rgba(150,210,255,${0.18 + k * 0.32})`; ctx.fillRect(Math.round(x), Math.round(y), 1 + Math.round(k * 3), 1);
  }
  // los espíritus bajo el agua: azulados, ondulando, y solo dentro del agua que se ve (no bajo el muelle ni la terraza)
  nadadores(ctx, t);
  // ondas: las del salto, las de la boya y las que salen solas
  if (Math.random() < 0.012) ONDAS.push({x: ESTANQUE.x + (Math.random() - 0.5) * ESTANQUE.rx * 1.3, y: ESTANQUE.y + (Math.random() - 0.5) * ESTANQUE.ry * 1.2, t0: t, r: 6});
  for (let i = ONDAS.length - 1; i >= 0; i--) {
    const o = ONDAS[i], k = (t - o.t0) / 1400; if (k > 1 || k < 0) { ONDAS.splice(i, 1); continue; }
    ctx.strokeStyle = `rgba(190,230,255,${0.5 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(o.x, o.y, 2 + k * o.r * 2, 1 + k * o.r * 0.8, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
  // de vez en cuando un espíritu salta (y suena el chapuzón si estás cerca)
  if (!salto && now - saltoAt > 9000 + azar(Math.floor(now / 9000)) * 9000 && NADAN.length) {
    saltoAt = now; const n = NADAN[Math.floor(Math.random() * NADAN.length)], p = posNadador(n, t);
    salto = {k: n.k, x: p.x, y: p.y, dx: p.flip ? -18 : 18, t0: t};
  }
}
function dibujarSalto(ctx, t) {
  if (!salto) return;
  const k = (t - salto.t0) / 750;
  if (k < 0) { salto = null; return; }
  if (k >= 1) { ONDAS.push({x: salto.x + salto.dx, y: salto.y, t0: t, r: 9}); chapuzon(salto.x + salto.dx, salto.y, 8); salto = null; return; }
  if (k < 0.05 && !salto.ola) { salto.ola = 1; ONDAS.push({x: salto.x, y: salto.y, t0: t, r: 7}); chapuzon(salto.x, salto.y, 5); }
  const x = salto.x + salto.dx * k, y = salto.y - Math.sin(k * Math.PI) * 16;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate((k - 0.5) * (salto.dx > 0 ? 1.4 : -1.4)); espiritu(ctx, salto.k, '', Math.floor(t / 90), 0, 0, {flip: salto.dx < 0, esc: escNada(salto.k)}); ctx.restore();
}
const GOTAS = [];
function chapuzon(x, y, n) {
  for (let i = 0; i < n; i++) GOTAS.push({x, y, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, t0: performance.now(), v: 500 + Math.random() * 300});
  const me = dep?.meP?.(); if (me && Math.hypot(me.x - x, me.y - y) < 120) dep.Audio?.playFile?.('p-chapuzon', {vol: 0.18});
}
function dibujarGotas(ctx, t) {
  for (let i = GOTAS.length - 1; i >= 0; i--) {
    const g = GOTAS[i], k = (t - g.t0) / 1000; if (k * 1000 > g.v || k < 0) { GOTAS.splice(i, 1); continue; }
    ctx.fillStyle = 'rgba(200,235,255,.9)'; ctx.fillRect(Math.round(g.x + g.vx * k), Math.round(g.y + g.vy * k + 120 * k * k), 1, 1);
  }
}

// ---------- la zona: lo que tiene profundidad (va en la lista ordenada por los pies) ----------
const HUMO = []; let humoAt = 0;
// El yunque de Bruni (hecho en Blender), para plaza.js; false si la hoja todavía no carga.
export function yunque(ctx, x, y) { const f = G.foM?.yunque; if (!f || !G.fo) return false; ctx.drawImage(G.fo, f[0], f[1], f[2], f[3], x - f[4], y - f[5], f[2], f[3]); return true; }
export function objetos(list, t) {
  if (!G.fr || !G.frM) return;
  for (const [k, x, y] of DECOR) {
    const m = G.frM[k]; if (m) { list.push({y, fn: () => adorno(k, x, y, m, t)}); continue; }
    const f = G.foM?.[k]; if (f && G.fo) list.push({y: y + 0.5, fn: () => { const n = f[6] || 1, c = Math.floor(t / 140) % n; dep.ctx().drawImage(G.fo, f[0] + c * f[2], f[1], f[2], f[3], x - f[4], y - f[5], f[2], f[3]); }}); // la fragua de Blender (el fuego se mueve)
  }
  list.push({y: PESCADERA.y - 1, fn: () => pescadera(dep.ctx(), t)});
  list.push({y: 9998, fn: () => humo(t)}); // el humo y las chispas de la chimenea van sobre el techo
  list.push({y: 9999, fn: () => { dibujarSalto(dep.ctx(), t); dibujarGotas(dep.ctx(), t); }});
}
function adorno(k, x, y, [sx, sy, w, h, ax, ay], t) {
  const ctx = dep.ctx();
  ctx.drawImage(G.fr, sx, sy, w, h, x - ax, y - ay, w, h);
  if (k === 'horno') { // llamitas que se mueven dentro de la boca
    for (let i = 0; i < 5; i++) {
      const fx = x - 6 + i * 3, alto = 2 + Math.round(2 * (Math.sin(t / 90 + i * 1.7) + 1));
      ctx.fillStyle = i % 2 ? '#ffe48f' : '#ffb347'; ctx.fillRect(fx, y - 6 - alto, 2, alto);
      if (alto > 4) { ctx.fillStyle = '#fff6c4'; ctx.fillRect(fx, y - 6 - alto, 1, 1); }
    }
  }
  if (k === 'farol') { // la llamita de adentro titila
    const f = 0.65 + 0.35 * Math.sin(t / 130 + x);
    ctx.fillStyle = `rgba(255,214,140,${f})`; ctx.fillRect(x - 5, y - 44, 2, 1); ctx.fillRect(x - 1, y - 44, 2, 1); ctx.fillRect(x + 3, y - 44, 2, 1);
  }
}
function humo(t) {
  const ctx = dep.ctx();
  if (t - humoAt > 420) { humoAt = t; HUMO.push({t0: t, x: CHIMENEA.x + (Math.random() - 0.5) * 4, s: Math.random()}); if (Math.random() < 0.5) HUMO.push({t0: t, chispa: 1, x: CHIMENEA.x + (Math.random() - 0.5) * 6, s: Math.random()}); }
  for (let i = HUMO.length - 1; i >= 0; i--) {
    const h = HUMO[i], k = (t - h.t0) / (h.chispa ? 1400 : 4200); if (k >= 1 || k < 0) { HUMO.splice(i, 1); continue; }
    const x = h.x + k * 22 + Math.sin(t / 600 + h.s * 9) * 3 * k, y = CHIMENEA.y - 2 - k * (h.chispa ? 34 : 60);
    if (h.chispa) { ctx.fillStyle = k < 0.5 ? '#ffe48f' : '#ff8a3c'; ctx.globalAlpha = 1 - k; ctx.fillRect(Math.round(x + Math.sin(k * 20 + h.s * 9) * 2), Math.round(y), 1, 1); ctx.globalAlpha = 1; continue; }
    const r = 2 + k * 7; ctx.fillStyle = `rgba(160,160,196,${0.42 * (1 - k)})`; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, 7); ctx.fill();
  }
}

// ---------- la luz (después del cielo): fuego, faroles, el estanque y luciérnagas ----------
export function luz(ctx, t, noche) {
  const fl = 1 + Math.sin(t / 110) * 0.05 + Math.sin(t / 37) * 0.03;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const brilla = (x, y, r, col, a, ry = 0.75) => { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.5, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r, r * ry, 0, 0, 7); ctx.fill(); };
  brilla(HORNO.x, HORNO.y + 6, 96 * fl, '255,130,50', 0.22 + 0.2 * noche);
  brilla(HORNO.x, HORNO.y, 22 * fl, '255,200,120', 0.35 + 0.15 * noche, 1);
  brilla(HORNO.x - 20, HORNO.y + 32, 46 * fl, '255,140,60', 0.1 + 0.22 * noche); // la luz del horno cae sobre Bruni y su yunque
  for (const [x, y] of FAROLES) { const f = 0.85 + 0.15 * Math.sin(t / 130 + x); brilla(x, y - 42, 12 * f, '255,200,130', 0.25 + 0.35 * noche, 1); brilla(x, y - 6, 44 * f, '255,180,100', 0.06 + 0.22 * noche); }
  brilla(ESTANQUE.x, ESTANQUE.y, 110, '80,160,255', 0.05 + 0.12 * noche, 0.5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(ESTANQUE.x, ESTANQUE.y, ESTANQUE.rx * 0.88, ESTANQUE.ry * 0.86, 0, 0, 7); ctx.clip(); // la luz de los espíritus no sale del agua
  for (const n of NADAN) { const p = posNadador(n, t); brilla(p.x, p.y, 12, BRILLO[n.k] || '200,220,255', 0.12 + 0.3 * noche, 0.6); }
  ctx.restore();
  brilla(TORII.x, TORII.y - 70, 90, '120,160,255', 0.05 + 0.08 * noche, 1);
  brilla(PESCADERA.x + 25, PESCADERA.y - 35, 26 * fl, '255,150,80', 0.18 + 0.3 * noche, 1); // el farol de papel del puesto
  brilla(PESCADERA.x, PESCADERA.y - 22, 30, '150,200,255', 0.06 + 0.12 * noche, 0.5); // los espíritus de los canastos
  // la boya de quien pesca (la tuya y las de los demás) brilla un poquito
  for (const [, b] of BOYAS) if (b.b) brilla(b.b[0], b.b[1], 8, '255,120,120', 0.15 + 0.25 * noche, 0.6);
  if (noche > 0.25) for (let i = 0; i < 16; i++) { // luciérnagas
    const x = 40 + azar(i) * 560 + Math.sin(t / (1400 + i * 90) + i) * 14, y = 170 + azar(i + 20) * 190 + Math.cos(t / (1100 + i * 70) + i) * 9;
    const a = (Math.sin(t / 500 + i * 2) + 1) / 2 * noche; ctx.fillStyle = `rgba(220,255,160,${a})`; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); brilla(x, y, 5, '200,255,140', a * 0.35, 1);
  }
  ctx.restore();
}

// ---------- la pescadera: detrás de su mostrador, con sombrero de paja y un velo que no deja verle la cara ----------
const PESCADERA_LOOK = 16; // el personaje del sombrero de paja
function pescadera(ctx, t) {
  const {x, y} = PESCADERA;
  ctx.fillStyle = '#140c18'; ctx.fillRect(x - 22, y - 40, 43, 21); // la penumbra de adentro del puesto
  ctx.fillStyle = '#1e1426'; ctx.fillRect(x - 22, y - 40, 43, 2);
  if (dep.drawChar) dep.drawChar(ctx, PESCADERA_LOOK, 0, Math.floor(t / 520) % 2, x - 1, y - 13, false);
  // el velo: cuelga del ala del sombrero y le tapa la cara, con un vaivén lento
  const vy = y - 27, sw = Math.round((Math.sin(t / 900) + 1) / 2);
  ctx.fillStyle = 'rgba(26,14,36,.92)'; ctx.fillRect(x - 5, vy, 8, 5 + sw);
  ctx.fillStyle = 'rgba(80,52,104,.95)'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 5 + i * 2, vy, 1, 5 + ((i + sw) % 2));
  // a veces se le ven los ojos
  const k = (t % 7000) / 7000; if (k > 0.82 && k < 0.9) { ctx.fillStyle = '#ffd0e8'; ctx.fillRect(x - 3, vy + 2, 1, 1); ctx.fillRect(x, vy + 2, 1, 1); }
}

// ---------- el espíritu que alguien lleva en alto (como en Fisch: lo que pescaste lo puedes mostrar) ----------
export function mano(ctx, p, t) {
  const m = p.mano; if (!m || !ESPIRITU[m.k]) return;
  const e = ESPIRITU[m.k], q = celda(m.k); if (!q) return;
  const ancho = Math.min(q[1], 14 + e.r * 2), esc = ancho / q[1];
  const bob = Math.round(Math.sin(t / 380 + (p.x || 0)) * 0.6), y = Math.round(p.y - 9 + bob), x = Math.round(p.x + (p.flip ? -1 : 1)); // abrazado frente al pecho
  if (e.r >= 2) { // los raros brillan en la mano
    const gw = BRILLO[e.k] || '255,255,255', gr = ctx.createRadialGradient(x, y, 0, x, y, ancho * 0.8);
    gr.addColorStop(0, `rgba(${gw},.35)`); gr.addColorStop(1, `rgba(${gw},0)`); ctx.fillStyle = gr; ctx.fillRect(x - ancho, y - ancho, ancho * 2, ancho * 2);
  }
  espiritu(ctx, m.k, m.v, Math.floor(t / 300), x, y, {esc, flip: !!p.flip});
  // las dos manitas que lo sujetan por los lados
  const mw = Math.max(5, Math.round(ancho * 0.36));
  for (const s of [-1, 1]) { const hx = x + s * mw - 1, hy = y - 1 + (s > 0 ? 1 : 0); ctx.fillStyle = '#2a1a24'; ctx.fillRect(hx - 1, hy - 1, 4, 4); ctx.fillStyle = '#f4d2b4'; ctx.fillRect(hx, hy, 2, 2); ctx.fillStyle = '#fff1e2'; ctx.fillRect(hx, hy, 1, 1); }
}

// ---------- música de la zona ----------
export const M_FRAGUA = './plaza/m-fragua.mp3?v=1';
export function musica(Audio, map, puede, plaza) {
  const src = Audio.music?.getAttribute('src');
  if (map === 'fragua') { if (puede && src !== M_FRAGUA) Audio.tema(M_FRAGUA); }
  else if (src === M_FRAGUA) Audio.tema(plaza);
}

// ---------- quienes pescan: la caña (de Blender, en 36 poses), el hilo, la boya, el cuerpo y los efectos de cada caña ----------
const BOYAS = new Map(); // id → {b: [x, y], c: caña, t0: lanzó, tira: picó, vuela: arco mientras cae}
const SACA = new Map(); // id → cuándo sacó un espíritu (para la pose de sacar)
let efxT = -1;
const EFX = []; // efectos de las cañas en el mundo: {f: 'caña-efecto', x, y, t0}
export function efecto(c, ef, x, y) { const f = `${c}-${ef}`; if (G.cfM?.fx?.[f]) EFX.push({f, x, y, t0: performance.now()}); }
function vuelo(v, de, b, t0, c) { // la boya en arco; al caer, el chapuzón de la caña
  v.vuela = (t) => { const k = Math.min(1, (t - t0) / 520); if (k >= 1 && !v.cayo) { v.cayo = 1; v.vuela = null; ONDAS.push({x: b[0], y: b[1], t0: t, r: 6}); chapuzon(b[0], b[1], 4); efecto(c, 'chapuzon', b[0], b[1]); } return [de[0] + (b[0] - de[0]) * k, de[1] + (b[1] - de[1]) * k - Math.sin(k * Math.PI) * 26]; };
}
export function ve(m) { // otro jugador lanzó, picó o terminó
  const t = performance.now(), p = dep?.S?.players?.get?.(m.id);
  if (m.b) { const v = {b: m.b, c: m.c || 'bambu', t0: t}; const de = p ? [p.x + (m.b[0] > p.x + 3 ? 15 : -15), p.y - 27] : m.b; vuelo(v, de, m.b, t + 160, v.c); BOYAS.set(m.id, v); if (p) setTimeout(() => efecto(v.c, 'lanzar', p.x + (m.b[0] > p.x + 3 ? 14 : -14), p.y - 26), 120); return; }
  if (m.tira) { const v = BOYAS.get(m.id); if (v) { v.tira = t; efecto(v.c, 'pica', v.b[0], v.b[1]); } return; }
  const v = BOYAS.get(m.id); BOYAS.delete(m.id);
  if (m.k && v?.b) { salto = {k: m.k, x: v.b[0], y: v.b[1], dx: 10, t0: t}; efecto(v.c, 'sacar', v.b[0], v.b[1]); SACA.set(m.id, {t0: t, c: v.c}); }
}
const miCana = () => P.datos?.cana || 'bambu';
// La pose de quien pesca: ángulo de la caña (desde la izquierda), curva 0..3, y si el cuerpo cambia de cuadro.
function poseDe(p, t) {
  const q = poseDe0(p, t); if (q) { const b = BOYAS.get(p.id)?.b; q.der = p.id === dep?.S?.me && P.abierto ? P.dir > 0.15 : !!b && b[0] > p.x + 3; } return q;
}
function poseDe0(p, t) {
  const yo = p.id === dep?.S?.me, nada = null;
  if (yo && P.abierto) {
    const k = t - P.t0, f = P.fase;
    if (f === 'cargando') { const q = P.fuerza; return {c: miCana(), ang: 80 + 55 * q, cur: 0, dx: Math.round(q), row: 0, col: 0}; }
    if (f === 'lanzando') { const i = k < 90 ? 0 : k < 180 ? 1 : k < 270 ? 2 : 3; return {c: miCana(), ang: [120, 70, 35, 25][i], cur: 1, dx: i < 3 ? -1 : 0, row: i < 3 ? 1 : null, col: 2}; }
    if (f === 'esperando') return {c: miCana(), ang: 30 + Math.sin(t / 500) * 2, cur: 0};
    if (f === 'agitar') return {c: miCana(), ang: 18, cur: 2, dx: k < 400 ? (Math.floor(k / 80) % 2 ? 0 : -1) : 0, row: k < 300 ? 3 : null, col: 0};
    if (f === 'recoger' || f === 'subiendo') { const s = Math.floor(t / 70) % 2; return {c: miCana(), ang: 55 + (s ? 3 : -3), cur: 3, dx: 2}; }
    if (f === 'captura' && k < 900) return {c: miCana(), ang: 95 - 30 * Math.min(1, k / 600), cur: k < 300 ? 1 : 0, row: k < 200 ? 1 : null, col: 2};
    if (Math.hypot(p.x - MUELLE.x, p.y - MUELLE.y) <= MUELLE.r + 4) return {c: miCana(), ang: 75, cur: 0}; // con la pesca abierta, la caña en la mano
    return nada;
  }
  const v = BOYAS.get(p.id);
  if (v) {
    const c = v.c || 'bambu', k = t - v.t0;
    if (k < 400) { const i = k < 100 ? 0 : k < 200 ? 1 : k < 300 ? 2 : 3; return {c, ang: [120, 70, 35, 25][i], cur: 1, dx: i < 3 ? -1 : 0, row: i < 3 ? 1 : null, col: 2}; }
    if (v.tira) { const kt = t - v.tira; if (kt < 400) return {c, ang: 18, cur: 2, dx: Math.floor(kt / 80) % 2 ? 0 : -1, row: kt < 300 ? 3 : null, col: 0}; const s = Math.floor(t / 70) % 2; return {c, ang: 55 + (s ? 3 : -3), cur: 3, dx: 2}; }
    return {c, ang: 30 + Math.sin(t / 500) * 2, cur: 0};
  }
  const sa = SACA.get(p.id);
  if (sa) { const k = t - sa.t0; if (k > 900) { SACA.delete(p.id); return nada; } return {c: sa.c, ang: 95 - 30 * Math.min(1, k / 600), cur: k < 300 ? 1 : 0, row: k < 200 ? 1 : null, col: 2}; }
  return nada;
}
// Para plaza.js: el cuadro del cuerpo mientras pesca (o null).
export function pose(p, t) { const q = poseDe(p, t); return q && {row: q.row ?? null, col: q.col ?? 0, dx: (q.dx || 0) * (q.der ? -1 : 1), der: q.der}; }
function dibujarEfectos(ctx, t) {
  const M = G.cfM?.fx; if (!G.cf || !M) return;
  for (let i = EFX.length - 1; i >= 0; i--) {
    const e = EFX[i], q = M[e.f]; if (!q) { EFX.splice(i, 1); continue; }
    const [y, w, h, n, ox, oy] = q, fr = Math.floor((t - e.t0) / 70);
    if (fr >= n) { EFX.splice(i, 1); continue; }
    if (fr >= 0) ctx.drawImage(G.cf, fr * w, y, w, h, Math.round(e.x - ox), Math.round(e.y - oy), w, h);
  }
}
export function cana(ctx, p, t) {
  const q = poseDe(p, t);
  if (efxT !== t) { efxT = t; dibujarEfectos(ctx, t); } // los efectos, una vez por cuadro
  if (!q) return;
  const v = BOYAS.get(p.id);
  if (v && Math.hypot(p.x - MUELLE.x, p.y - MUELLE.y) > MUELLE.r + 4) { BOYAS.delete(p.id); return; }
  const M = G.cfM, ci = Math.max(0, M?.orden?.indexOf(q.c) ?? 0), ai = Math.max(0, Math.min(8, Math.round((q.ang - 15) / 15))), bi = q.cur;
  const sg = q.der ? -1 : 1, mano = [Math.round(p.x - sg * (4 - (q.dx || 0))), Math.round(p.y - 10)]; // lanzando a la derecha, todo al revés
  let punta;
  if (G.cm && M) {
    ctx.save(); if (q.der) { ctx.translate(mano[0] * 2, 0); ctx.scale(-1, 1); }
    ctx.drawImage(G.cm, ai * 48, (ci * 4 + bi) * 48, 48, 48, mano[0] - 24, mano[1] - 24, 48, 48); ctx.restore();
    const d = M.puntas?.[q.c]?.[bi]?.[ai] || [-15, -17]; punta = [mano[0] + d[0] * sg, mano[1] + d[1]];
  } else { // mientras carga la hoja: la caña de antes, de un trazo
    punta = [p.x - 15 * sg, p.y - 27]; ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mano[0] + 0.5, mano[1] + 0.5); ctx.lineTo(punta[0] + 0.5, punta[1] + 0.5); ctx.stroke();
  }
  if (p.id === dep?.S?.me && P.abierto && P.fase === 'cargando') { // dónde va a caer: una mirilla chica sobre el agua
    const [bx, by] = boyaDe(P.fuerza, P.dir), a = 0.55 + 0.35 * Math.sin(t / 120);
    ctx.fillStyle = `rgba(255,236,170,${a})`; ctx.fillRect(bx - 4, by, 2, 1); ctx.fillRect(bx + 3, by, 2, 1); ctx.fillRect(bx, by - 2, 1, 1); ctx.fillRect(bx, by + 2, 1, 1);
  }
  if (!v) return;
  const tira = q.cur >= 2, b = v.vuela ? v.vuela(t) : v.b; if (!b) return;
  const hunde = (v.pica && t - v.pica < 900) || (v.tira && t - v.tira < 900) ? 2 : 0, bob = Math.round(Math.sin(t / 420) * 0.6);
  ctx.strokeStyle = 'rgba(235,235,250,.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(punta[0] + 0.5, punta[1] + 0.5);
  ctx.quadraticCurveTo((punta[0] + b[0]) / 2, Math.max(punta[1], b[1]) + (tira ? 0 : 8), b[0] + 0.5, b[1] + bob + hunde + 0.5); ctx.stroke();
  if (v.vuela && !v.cayo) return;
  ctx.fillStyle = '#0e0c1e'; ctx.fillRect(Math.round(b[0]) - 1, Math.round(b[1]) - 2 + bob + hunde, 3, 4);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(b[0]), Math.round(b[1]) - 1 + bob + hunde, 1, 1);
  ctx.fillStyle = '#e2603c'; ctx.fillRect(Math.round(b[0]), Math.round(b[1]) + bob + hunde, 1, 1);
  if (hunde && Math.random() < 0.3) GOTAS.push({x: b[0], y: b[1], vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 20, t0: t, v: 400});
}

// =====================================================================================================================
// La pesca en pantalla (encima del juego): lanzar, agitar, recoger y la captura; más el álbum y las cañas.
// =====================================================================================================================
const P = {dir: 0, boya: null, abierto: false, fase: 'listo', t0: 0, fuerza: 0, sube: true, dif: null, r: 0, espera: 0, botones: [], hechos: 0,
  barra: 0.4, velB: 0, pez: 0.5, pezV: 0, pezObj: 0.5, pezCambio: 0, prog: 0.25, carta: null, aviso: null, avisoT: 0, panel: null, sel: null, datos: null, apretado: false};
let cv = null, g = null, U = 3, raf = 0;
const K = () => window.PX?.C || {tinta: '#4a3226', crema: '#fff7e2', crema2: '#f6e8c8', labio: '#ecd6aa', hueco: '#f2e2bf', huecoD: '#dcc394', huecoL: '#fffaea', huecoB: '#b99467', oro: TONO.oro, durazno: TONO.durazno, menta: TONO.menta, cielo: TONO.cielo, lila: TONO.lila};
export const abierto = () => P.abierto;
// Para la mochila (pestaña Peces): lo que pescaste, pedirlo al servidor y dibujar uno.
export const peces = () => P.datos;
export function pedirPeces() { dep?.send({t: 'pesca', a: 'album'}); }
export function dibujaPez(c, k, v, x, y, lado) { const q = celda(k); if (!q) return; const e = lado / Math.max(q[1], q[2] * 1.2); espiritu(c, k, v, 0, x, y, {esc: e >= 1 ? Math.floor(e) : e}); }
export function abrir() {
  if (P.abierto || !dep) return;
  P.abierto = true; P.fase = 'listo'; P.panel = null; P.carta = null; cargarFuentes();
  if (!cv) {
    cv = document.createElement('canvas'); cv.className = 'pesca-ui';
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;touch-action:none;-webkit-user-select:none;user-select:none';
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); apuntar(e.clientX); apretar(e.clientX, e.clientY); });
    cv.addEventListener('pointermove', (e) => { mouseX = e.clientX; if (P.fase === 'cargando') apuntar(e.clientX); });
    addEventListener('pointerup', () => soltar()); addEventListener('pointercancel', () => soltar());
    addEventListener('keydown', (e) => { if (!P.abierto) return; const k = e.key; if (k === ' ' || k === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) apretar(null, null); } else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); } }, true);
    addEventListener('keyup', (e) => { if (P.abierto && (e.key === ' ' || e.key === 'Enter')) soltar(); }, true);
    g = cv.getContext('2d');
  }
  document.body.append(cv); medir();
  dep.send({t: 'pesca', a: 'album'});
  dep.sonar('abrir', {vol: 0.5});
  cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro);
}
// Abrir directo el puesto de la pescadera (o la cesta, desde cualquier parte).
export function abrirTienda() { abrir(); P.panel = 'tienda'; P.sel = null; P.dice = decir(ahora(Date.now()).luna ? 'luna' : 'hola'); P.diceT = performance.now(); }
export function abrirCesta() { abrir(); P.panel = 'cesta'; P.sel = null; }
export function cerrar() {
  if (!P.abierto) return;
  if (['esperando', 'agitar', 'recoger', 'lanzando'].includes(P.fase)) dep.send({t: 'pesca', a: 'soltar'});
  BOYAS.delete(dep.S.me); P.abierto = false; cv?.remove(); cancelAnimationFrame(raf); dep.sonar('cerrar', {vol: 0.5});
}
function medir() {
  const d = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d);
  U = Math.max(2, Math.min(6, Math.round(Math.min(cv.height / 150, cv.width / 280))));
}
addEventListener('resize', () => { if (P.abierto) medir(); });

// mensajes del servidor
export function mensaje(m) {
  if (m.album) P.datos = {album: m.album || {}, canas: m.canas || ['bambu'], cana: m.cana || 'bambu', total: m.total || 0, cesta: m.cesta || [], mano: m.mano ?? null, hoy: m.hoy ?? P.datos?.hoy ?? 0};
  if (m.a === 'album' || m.a === 'cesta') return;
  if (m.a === 'cana') { dep.sonar('brillo'); avisar('Ahora pescas con la ' + CANA[m.cana].n.toLowerCase() + '.'); return; }
  if (m.a === 'vendido') {
    P.sel = null; const caro = m.vendidos && Math.max(0, ...(P.vendiendo || []).map((c) => ESPIRITU[c.k]?.r || 0));
    P.dice = decir(!m.vendidos ? (m.tope ? 'tope' : 'nada') : caro >= 4 ? 'mitico' : caro >= 2 ? 'raro' : m.tope ? 'tope' : 'vendido');
    P.diceT = performance.now(); if (m.monedas) { dep.sonar('moneda', {vol: 0.7}); avisar(`+${m.monedas} monedas`); } return;
  }
  if (m.a === 'lejos') { avisar('Acércate al puesto de la pescadera.'); return; }
  if (m.a === 'tasado') {
    P.tasado = {...m, t0: performance.now()}; P.sel = m.id; dep.sonar('brillo', {vol: 0.5});
    const d = m.despues.valor - m.antes.valor; P.dice = decir(d > 0 ? 'mejor' : d < 0 ? 'peor' : 'igual'); P.diceT = performance.now() + 900;
    setTimeout(() => dep.sonar(d > 0 ? (ESPIRITU[m.k]?.r >= 2 ? 'epico' : 'raro') : d < 0 ? 'error' : 'comun', {vol: 0.5}), 900); return;
  }
  if (!P.abierto) return;
  if (m.a === 'nada') { P.fase = 'listo'; BOYAS.delete(dep.S.me); avisar('Acércate a la punta del muelle.'); return; }
  if (m.a === 'lanzado') { P.dif = m.dif; P.r = m.r || 0; P.espera = m.espera; P.tEspera = performance.now(); if (P.fase === 'lanzando') P.listoEspera = true; else { P.fase = 'esperando'; P.t0 = performance.now(); } return; }
  if (m.a === 'captura') {
    P.fase = 'captura'; P.t0 = performance.now(); P.carta = m; BOYAS.delete(dep.S.me);
    const e = ESPIRITU[m.k], son = ['comun', 'comun', 'raro', 'epico', 'legendario'][e?.r || 0];
    dep.sonar(son, {vol: 0.8});
    const me = dep.meP(), b = P.boya || boyaDe(P.fuerza, P.dir); if (me) salto = {k: m.k, x: b[0], y: b[1], dx: me.x - b[0], t0: performance.now(), mio: 1};
    efecto(miCana(), 'sacar', b[0], b[1]); // se guarda solo en la mochila (pestaña Peces)
    return;
  }
  if (m.a === 'escapo') { if (P.fase === 'captura') return; P.fase = 'escapo'; P.t0 = performance.now(); P.escapo = m.k; BOYAS.delete(dep.S.me); dep.sonar('error', {vol: 0.4}); }
}
// Hacia dónde apunta: el mouse (o el dedo) a la izquierda o a la derecha de tu personaje. Con teclado, donde quedó el mouse.
let mouseX = null;
function apuntar(cx) {
  const me = dep.meP(), c = dep.ctx?.()?.canvas; if (!me || !c || cx == null) return;
  const r = c.getBoundingClientRect(), sx = r.left + dep.aPantalla(me.x, me.y)[0] * r.width / c.width;
  P.dir = Math.max(-1, Math.min(1, (cx - sx) / Math.max(60, r.width * 0.22)));
}
function avisar(txt) { P.aviso = txt; P.avisoT = performance.now(); }

// ----- entrada -----
function apretar(cx, cy) {
  P.apretado = true;
  const t = performance.now(), x = cx == null ? null : cx * (cv.width / innerWidth), y = cy == null ? null : cy * (cv.height / innerHeight);
  if (x != null) for (const b of zonas) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
  if (P.panel) return; // con el álbum o las cañas abiertos, tocar afuera no lanza
  if (P.fase === 'listo') { const me = dep.meP(); if (!me || Math.hypot(me.x - MUELLE.x, me.y - MUELLE.y) > MUELLE.r) { avisar('Acércate a la punta del muelle.'); return; } if (x == null) { if (mouseX != null) apuntar(mouseX); else P.dir = Math.random() * 1.6 - 0.8; } P.fase = 'cargando'; P.fuerza = 0; P.sube = true; P.t0 = t; me.flip = P.dir <= 0.15; return; }
  if (P.fase === 'agitar') {
    const b = P.botones[0]; if (!b) return;
    const d = x == null ? 0 : Math.hypot(x - b.x, y - b.y);
    if (x == null || d < b.r * 1.35) { P.botones.shift(); P.hechos++; dep.sonar('cuerda', {vol: 0.5, rate: 1 + P.hechos * 0.12}); estallar(b.x, b.y); if (!P.botones.length) empezarRecoger(t); else P.botones[0].t0 = t; }
    return;
  }
  if (P.fase === 'captura' && t - P.t0 > 900) { P.fase = 'listo'; P.carta = null; return; }
  if (P.fase === 'escapo' && t - P.t0 > 500) { P.fase = 'listo'; return; }
}
function soltar() {
  if (!P.apretado) return; P.apretado = false;
  if (!P.abierto || P.fase !== 'cargando') return;
  // suelta: lanza con la fuerza que tenía la barra
  const me = dep.meP(); P.fase = 'lanzando'; P.t0 = performance.now(); P.listoEspera = false;
  const b = P.boya = boyaDe(P.fuerza, P.dir), sg = P.dir > 0.15 ? -1 : 1, de = me ? [me.x - 15 * sg, me.y - 27] : b, t0 = performance.now(); if (me) me.flip = sg > 0;
  const v = {b, c: miCana(), t0}; vuelo(v, de, b, t0 + 160, v.c); BOYAS.set(dep.S.me, v);
  if (me) setTimeout(() => efecto(v.c, 'lanzar', me.x - 14 * sg, me.y - 26), 120);
  dep.sonar('lanzar', {vol: 0.6}); dep.send({t: 'pesca', a: 'lanzar', fuerza: Math.round(P.fuerza * 100) / 100, dir: Math.round(P.dir * 100) / 100});
  if (P.fuerza > 0.94) avisar('¡Lanzamiento perfecto!');
}
function empezarRecoger(t) {
  P.fase = 'recoger'; P.t0 = t; P.barra = 0.5 - P.dif.ancho / 2; P.velB = 0; P.pez = 0.5; P.pezObj = 0.5; P.pezCambio = t; P.prog = 0.28;
  const v = BOYAS.get(dep.S.me); if (v && !v.tira) v.tira = t;
}
const CHISPAS = [];
function estallar(x, y) { for (let i = 0; i < 10; i++) { const a = Math.random() * 6.28; CHISPAS.push({x, y, vx: Math.cos(a) * 3 * U, vy: Math.sin(a) * 3 * U, t0: performance.now()}); } }

// ----- la lógica de cada cuadro -----
let ultimo = 0;
function paso(t) {
  const dt = Math.min(0.05, (t - (ultimo || t)) / 1000); ultimo = t;
  const me = dep.meP();
  if (me && P.fase !== 'listo' && P.fase !== 'captura' && P.fase !== 'escapo' && Math.hypot(me.x - MUELLE.x, me.y - MUELLE.y) > MUELLE.r + 2) { dep.send({t: 'pesca', a: 'soltar'}); P.fase = 'listo'; BOYAS.delete(dep.S.me); }
  if (P.fase === 'cargando') { // la barra sube y baja mientras se mantiene apretado
    P.fuerza += (P.sube ? 1 : -1) * dt * 0.85; if (P.fuerza >= 1) { P.fuerza = 1; P.sube = false; } if (P.fuerza <= 0) { P.fuerza = 0; P.sube = true; }
  }
  if (P.fase === 'lanzando' && t - P.t0 > 560 && P.listoEspera) { P.fase = 'esperando'; P.t0 = t; }
  if (P.fase === 'esperando' && P.dif && t - P.tEspera > P.espera) { // ¡pica!
    P.fase = 'agitar'; P.t0 = t; P.hechos = 0; P.botones = [];
    { const v = BOYAS.get(dep.S.me); if (v) { v.tira = t; efecto(v.c, 'pica', v.b[0], v.b[1]); } dep.send({t: 'pesca', a: 'tira'}); }
    const v = BOYAS.get(dep.S.me); if (v) v.pica = t;
    dep.sonar('alarma', {vol: 0.35, rate: 1.4}); chapuzonBoya();
    for (let i = 0; i < P.dif.agitas; i++) P.botones.push(nuevoBoton(i));
    P.botones[0].t0 = t;
  }
  if (P.fase === 'agitar') { const b = P.botones[0]; if (b && t - b.t0 > b.dura) { fallar('Se soltó del anzuelo.'); } }
  if (P.fase === 'recoger') {
    const d = P.dif, w = d.ancho;
    // tu franja: mantener empuja a la derecha, soltar la deja caer a la izquierda (con un poco de rebote en las orillas)
    P.velB += (P.apretado ? 2.4 : -2.1) * dt; P.velB *= Math.pow(0.18, dt); P.barra += P.velB * dt;
    if (P.barra < 0) { P.barra = 0; P.velB = Math.abs(P.velB) * 0.3; } if (P.barra > 1 - w) { P.barra = 1 - w; P.velB = -Math.abs(P.velB) * 0.3; }
    // el espíritu: cada tipo se mueve a su manera
    if (t > P.pezCambio) {
      const m = d.mov, r = Math.random();
      P.pezObj = m === 'dardo' ? (r < 0.5 ? 0.06 + Math.random() * 0.2 : 0.74 + Math.random() * 0.2) : m === 'nervioso' ? Math.random() : m === 'salton' ? Math.max(0.03, Math.min(0.97, P.pez + (Math.random() - 0.5) * 0.5)) : 0.15 + Math.random() * 0.7;
      P.pezCambio = t + (m === 'dardo' ? 700 + Math.random() * 1400 : m === 'nervioso' ? 250 + Math.random() * 500 : m === 'salton' ? 400 + Math.random() * 600 : 900 + Math.random() * 1500);
    }
    const vel = d.vel * (d.mov === 'dardo' ? 2.4 : d.mov === 'flota' ? 0.7 : 1);
    P.pez += Math.sign(P.pezObj - P.pez) * Math.min(Math.abs(P.pezObj - P.pez), vel * dt) + (d.mov === 'flota' ? Math.sin(t / 300) * 0.002 : 0);
    const dentro = P.pez >= P.barra && P.pez <= P.barra + w;
    P.prog += (dentro ? d.llena : -d.vacia) * dt;
    if (dentro && Math.random() < dt * 5) dep.sonar('cuerda', {vol: 0.12, rate: 0.8 + P.prog * 0.8});
    if (P.prog >= 1) { P.prog = 1; P.fase = 'subiendo'; P.t0 = t; dep.send({t: 'pesca', a: 'atrapar'}); }
    if (P.prog <= 0) fallar('Se fue…');
  }
  if (P.fase === 'subiendo' && t - P.t0 > 5000) { P.fase = 'listo'; } // si el servidor no contesta
}
function chapuzonBoya() { const b = P.boya || boyaDe(P.fuerza, P.dir); ONDAS.push({x: b[0], y: b[1], t0: performance.now(), r: 8}); chapuzon(b[0], b[1], 6); }
function fallar(txt) { dep.send({t: 'pesca', a: 'soltar'}); P.fase = 'escapo'; P.t0 = performance.now(); P.escapo = ''; avisar(txt); BOYAS.delete(dep.S.me); dep.sonar('error', {vol: 0.4}); }
function nuevoBoton(i) {
  const W = cv.width, H = cv.height, r = 15 * U;
  return {x: W * (0.22 + Math.random() * 0.56), y: H * (0.22 + Math.random() * 0.42), r, t0: 0, dura: Math.max(900, 1700 - P.r * 160 - i * 60)};
}

// ----- dibujo -----
let zonas = [];
const pint = new Map();
function caja(w, h, o = {}) { // una caja del kit pintada en un lienzo chico (se guarda por tamaño y estilo)
  const key = w + 'x' + h + JSON.stringify(o); let c = pint.get(key);
  if (!c) { c = document.createElement('canvas'); if (window.PX) window.PX.pintar(c, w, h, {r: 5, ...o}); else { c.width = w; c.height = h + 2; const x = c.getContext('2d'); x.fillStyle = K().tinta; x.fillRect(0, 0, w, h); x.fillStyle = o.relleno || K().crema; x.fillRect(1, 1, w - 2, h - 2); } pint.set(key, c); }
  return c;
}
function dibujarCaja(x, y, w, h, o) { const c = caja(w, h, o); g.drawImage(c, Math.round(x), Math.round(y), c.width * U, c.height * U); return {x, y, w: w * U, h: h * U}; }
function texto(s, x, y, {tam = 8, col = K().tinta, al = 'left', base = 'top', peso = ''} = {}) {
  g.font = `${peso} ${tam * U}px Pixelify, monospace`; g.textAlign = al; g.textBaseline = base; g.fillStyle = col; g.fillText(s, Math.round(x), Math.round(y));
  return g.measureText(s).width;
}
function ancho(s, tam = 8) { g.font = `${tam * U}px Pixelify, monospace`; return g.measureText(s).width; }
function pastilla(s, cx, y, tono = 'crema', tam = 7) {
  const T = tono === 'crema' ? [K().crema, K().labio] : [K()[tono][1], K()[tono][2]];
  const w = Math.ceil(ancho(s, tam) / U) + 10, h = tam + 7;
  dibujarCaja(cx - w * U / 2, y, w, h, {relleno: T[0], labio: T[1], r: 4});
  texto(s, cx, y + 2.5 * U, {tam, al: 'center'});
  return w * U;
}
function boton(s, x, y, tono, fn, tam = 7) {
  const T = [K()[tono][1], K()[tono][2], K()[tono][0]];
  const w = Math.ceil(ancho(s, tam) / U) + 12, h = tam + 8;
  const r = dibujarCaja(x, y, w, h, {relleno: T[0], rellenoL: T[2], labio: T[1], r: 5});
  texto(s, x + w * U / 2, y + 2.5 * U, {tam, al: 'center'});
  zonas.push({x: r.x, y: r.y, w: r.w, h: r.h + 2 * U, fn});
  return r;
}
function cuadro(t) {
  if (!P.abierto) return;
  raf = requestAnimationFrame(cuadro);
  paso(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; zonas = [];
  const W = cv.width, H = cv.height;
  // cerrar
  if (!P.panel || P.panel === 'cesta') botonF('✕', W - 22 * U, 8 * U, () => { if (P.panel === 'cesta' && P.fase === 'listo') { P.panel = null; dep.sonar('cerrar', {vol: 0.4}); } else cerrar(); }, {tam: 8, w: 14 * U}); else if (P.panel !== 'tienda') boton('×', W - 22 * U, 8 * U, 'durazno', cerrar, 9);
  if (P.fase === 'listo' && !P.panel) {
    const b1 = botonF('Álbum', 8 * U, H - 24 * U, () => { P.panel = 'album'; P.sel = null; dep.sonar('abrir', {vol: 0.4}); });
    botonF('Cañas', b1.x + b1.w + 4 * U, H - 24 * U, () => { P.panel = 'canas'; P.selCana = null; dep.sonar('abrir', {vol: 0.4}); });
    const me = dep.meP(), cerca = me && Math.hypot(me.x - MUELLE.x, me.y - MUELLE.y) <= MUELLE.r;
    guia(cerca ? 'Mantén apretado y suelta para lanzar' : 'Camina hasta la punta del muelle', H - 44 * U);
    if (P.datos) { const n = Object.keys(P.datos.album).length; textoF(`${n} de ${ESPIRITUS.length} en el álbum  ·  ${CANA[P.datos.cana]?.n || ''}`, 10 * U, 15 * U, {tam: 7, al: 'left', col: 'rgba(255,255,255,.9)'}); }
  }
  if (P.fase === 'cargando') barraFuerza(t);
  if (P.fase === 'lanzando' || P.fase === 'esperando') guia(P.fase === 'esperando' ? 'Espera a que pique…' : '¡Allá va!', H - 44 * U);
  if (P.fase === 'agitar') dibujarAgitar(t);
  if (P.fase === 'recoger' || P.fase === 'subiendo') dibujarRecoger(t);
  if (P.fase === 'captura' && P.carta) dibujarCarta(t);
  if (P.fase === 'escapo') {
    const k = Math.min(1, (t - P.t0) / 300), e = ESPIRITU[P.escapo];
    g.globalAlpha = k; textoF(e ? (e.r >= 2 ? 'Se fue… y brillaba de una forma rara.' : 'Se fue…') : P.aviso || 'Se fue…', W / 2, H * 0.42, {tam: 10, col: '#ff8a8a', peso: 600, borde: 2});
    if (e) espiritu(g, e.k, '', 0, W / 2, H * 0.42 - 26 * U, {esc: escPara(e.k, TALLA[e.r] * U * 1.6), silueta: true, alfa: 0.6});
    g.globalAlpha = 1; if (t - P.t0 > 2200) P.fase = 'listo';
  }
  if (P.panel === 'album') dibujarAlbum(t);
  if (P.panel === 'canas') dibujarCanas(t);
  if (P.panel === 'cesta') dibujarCesta(t, false); else if (P.panel === 'tienda') dibujarTienda(t);
  // avisos chicos arriba
  if (P.aviso && t - P.avisoT < 2200 && P.fase !== 'escapo') { g.globalAlpha = Math.min(1, (2200 - (t - P.avisoT)) / 300); textoF(P.aviso, W / 2, 34 * U, {tam: 9, col: '#ffe48f', peso: 600, borde: 2}); g.globalAlpha = 1; }
  // chispitas de los botones de agitar
  for (let i = CHISPAS.length - 1; i >= 0; i--) { const c = CHISPAS[i], k = (t - c.t0) / 400; if (k > 1) { CHISPAS.splice(i, 1); continue; } g.fillStyle = k < 0.5 ? '#ffffff' : 'rgba(200,200,220,.8)'; g.fillRect(Math.round(c.x + c.vx * k * 20), Math.round(c.y + c.vy * k * 20), U, U); }
}
// ----- la interfaz de la pesca, al estilo de Fisch: oscura, fina y limpia -----
const FUENTE = 'PescaSans, Inter, "Helvetica Neue", Roboto, Arial, sans-serif';
let fuentes = false;
function cargarFuentes() { // Inter (licencia OFL), solo las letras que usa el juego
  if (fuentes || typeof FontFace === 'undefined' || !document.fonts) return; fuentes = true;
  for (const [w, st, f] of [[300, 'normal', '300'], [400, 'normal', '400'], [600, 'normal', '600'], [700, 'normal', '700'], [400, 'italic', '400i']]) {
    const ff = new FontFace('PescaSans', `url(./plaza/inter-${f}.woff2?v=1)`, {weight: String(w), style: st}); ff.load().then((x) => document.fonts.add(x)).catch(() => {});
  }
}
const COLOR_RAREZA = ['#e9e9ef', '#7fe08a', '#5fb6ff', '#ffb547', '#ff5fa2']; // común, poco común, rara, legendaria, mítica
function textoF(s, x, y, {tam = 8, col = '#ffffff', al = 'center', base = 'middle', peso = 400, borde = 0, sombra = true} = {}) {
  g.font = `${peso} ${Math.round(tam * U)}px ${FUENTE}`; g.textAlign = al; g.textBaseline = base;
  if (borde) { g.lineJoin = 'round'; g.lineWidth = borde * U; g.strokeStyle = 'rgba(8,8,20,.9)'; g.strokeText(s, x, y); }
  else if (sombra) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(s, x, y + Math.max(1, U * 0.6)); }
  g.fillStyle = col; g.fillText(s, x, y); return g.measureText(s).width;
}
function anchoF(s, tam = 8, peso = 400) { g.font = `${peso} ${Math.round(tam * U)}px ${FUENTE}`; return g.measureText(s).width; }
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function placa(x, y, w, h, {r = 3, fondo = 'rgba(10,10,22,.62)', linea = 'rgba(255,255,255,.22)'} = {}) { // panel oscuro translúcido
  rr(x, y, w, h, r * U); g.fillStyle = fondo; g.fill(); if (linea) { g.lineWidth = Math.max(1, U * 0.5); g.strokeStyle = linea; g.stroke(); }
}
function botonF(s, x, y, fn, {tam = 7, w = null} = {}) { // botón oscuro con texto fino
  const bw = w ?? anchoF(s, tam) + 14 * U, bh = (tam + 8) * U;
  placa(x, y, bw, bh, {r: 3});
  textoF(s, x + bw / 2, y + bh / 2, {tam, sombra: false});
  zonas.push({x, y, w: bw, h: bh, fn}); return {x, y, w: bw, h: bh};
}
function guia(s, y, {tam = 7, col = 'rgba(255,255,255,.92)'} = {}) { textoF(s, cv.width / 2, y, {tam, col, peso: 400}); }

function barraFuerza(t) { // la barrita vertical junto al personaje: sube blanco, arriba el verde
  const me = dep.meP(); if (!me) return;
  const [sx, sy] = dep.aPantalla(me.x + 13, me.y - 42), w = 5 * U, h = 46 * U, x = Math.round(sx), y = Math.round(sy);
  rr(x - U, y - U, w + 2 * U, h + 2 * U, U); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill();
  g.fillStyle = '#14142a'; g.fillRect(x, y, w, h);
  const verde = Math.round(h * 0.07); g.fillStyle = '#5fd35a'; g.fillRect(x, y, w, verde); g.fillStyle = '#9af08f'; g.fillRect(x, y, w, U);
  const alto = Math.round(h * P.fuerza); g.fillStyle = '#f4f4ee'; g.fillRect(x, y + h - alto, w, alto); g.fillStyle = '#ffffff'; g.fillRect(x, y + h - alto, w, U);
  g.lineWidth = Math.max(1, U * 0.5); g.strokeStyle = 'rgba(255,255,255,.35)'; g.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
  if (P.fuerza > 0.93) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t / 50); g.fillStyle = 'rgba(154,240,143,.35)'; g.fillRect(x - 2 * U, y - 2 * U, w + 4 * U, h + 4 * U); g.globalAlpha = 1; }
}
function dibujarAgitar(t) { // un círculo oscuro con AGITA, en cualquier parte de la pantalla
  const b = P.botones[0]; if (!b) return;
  const k = Math.min(1, (t - b.t0) / b.dura), pop = Math.min(1, (t - b.t0) / 110), r = b.r * (0.75 + 0.25 * (1 - Math.pow(1 - pop, 3)));
  g.globalAlpha = k > 0.75 ? 1 - (k - 0.75) * 1.6 : 1;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(b.x, b.y + U, r + 2 * U, 0, 7); g.fill();
  g.fillStyle = '#080824'; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill();
  g.lineWidth = Math.max(1, U * 0.6); g.strokeStyle = 'rgba(215,215,230,.85)'; g.beginPath(); g.arc(b.x, b.y, r * 0.82, 0, 7); g.stroke();
  textoF('AGITA', b.x, b.y + U * 0.3, {tam: r / U * 0.42, col: '#eeeef4', peso: 300, sombra: false});
  g.globalAlpha = 1;
}
function flecha(x, y, s, dir, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x + dir * s, y); g.lineTo(x - dir * s * 0.6, y - s); g.lineTo(x - dir * s * 0.6, y + s); g.fill(); }
function dibujarRecoger(t) { // barra ancha oscura, tu franja blanca, el espíritu como una rayita gris y el progreso abajo
  const W = cv.width, H = cv.height, d = P.dif || {ancho: 0.25};
  const bw = Math.round(Math.min(W * 0.82, 300 * U)), bh = 14 * U, bx = Math.round(W / 2 - bw / 2), by = Math.round(H - 40 * U);
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(bx, by, bw, bh); g.lineWidth = Math.max(1, U * 0.4); g.strokeStyle = 'rgba(255,255,255,.16)'; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  flecha(bx - 5 * U, by + bh / 2, 3 * U, 1, 'rgba(150,100,80,.85)'); flecha(bx + bw + 5 * U, by + bh / 2, 3 * U, -1, 'rgba(150,100,80,.85)');
  // tu franja
  const fx = bx + P.barra * bw, fw = d.ancho * bw, dentro = P.pez >= P.barra && P.pez <= P.barra + d.ancho;
  rr(fx, by + U, fw, bh - 2 * U, U); g.fillStyle = dentro ? '#f6f6f4' : 'rgba(236,236,232,.88)'; g.fill();
  const dir = P.velB >= 0 ? 1 : -1, ax = fx + (dir > 0 ? fw - 9 * U : 9 * U), ay = by + bh / 2, as = 3 * U; // la flechita gris de hacia dónde va
  g.strokeStyle = 'rgba(120,120,128,.8)'; g.lineWidth = 1.6 * U; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax - dir * as * 1.4, ay); g.lineTo(ax + dir * as, ay); g.moveTo(ax + dir * as * 0.1, ay - as); g.lineTo(ax + dir * as, ay); g.lineTo(ax + dir * as * 0.1, ay + as); g.stroke();
  // el espíritu: rayita gris y su silueta encima (los raros con un brillo de su color)
  const px = bx + P.pez * bw, col = COLOR_RAREZA[P.r] || '#e9e9ef', sac = Math.sin(t / 60) * U * 0.6;
  rr(px - 2 * U + sac, by - U, 4 * U, bh + 2 * U, 2 * U); g.fillStyle = '#5b606b'; g.fill(); g.lineWidth = Math.max(1, U * 0.5); g.strokeStyle = '#8d93a0'; g.stroke();
  const e = ESPIRITU[P.carta?.k] || null;
  g.globalAlpha = 0.55; pezSombra(px + sac, by - 7 * U, P.r >= 2 ? col : '#9aa6bd'); g.globalAlpha = 1;
  // el progreso
  const pw = Math.round(bw * 0.62), pxx = Math.round(W / 2 - pw / 2), py = by + bh + 6 * U;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(pxx, py, pw, 3 * U); g.fillStyle = '#f4f4f0'; g.fillRect(pxx, py, Math.round(pw * P.prog), 3 * U);
  g.lineWidth = Math.max(1, U * 0.4); g.strokeStyle = 'rgba(255,255,255,.7)'; g.strokeRect(pxx + 0.5, py + 0.5, pw - 1, 3 * U - 1);
  if (P.fase === 'subiendo') guia('¡Ya sube!', by - 18 * U, {tam: 9});
  else if (t - P.t0 < 2600) { g.globalAlpha = Math.min(1, (2600 - (t - P.t0)) / 400); guia('Mantén para ir a la derecha · suelta para volver', by - 18 * U); g.globalAlpha = 1; }
}
function pezSombra(x, y, col) { // la silueta de un pez, de lado
  const s = U; g.fillStyle = col; g.beginPath();
  g.ellipse(x, y, 6.5 * s, 3.2 * s, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - 5 * s, y); g.lineTo(x - 10 * s, y - 3.6 * s); g.lineTo(x - 9 * s, y); g.lineTo(x - 10 * s, y + 3.6 * s); g.fill();
  g.beginPath(); g.moveTo(x - 1 * s, y - 2.8 * s); g.lineTo(x + 2.5 * s, y - 5.5 * s); g.lineTo(x + 3 * s, y - 2.4 * s); g.fill();
}
function dibujarCarta(t) { // la captura: el espíritu en alto y su nombre en el color de su rareza, como en Fisch
  const m = P.carta, e = ESPIRITU[m.k]; if (!e) return;
  const W = cv.width, H = cv.height, k = Math.min(1, (t - P.t0) / 420), ease = 1 - Math.pow(1 - k, 3), col = COLOR_RAREZA[e.r];
  const cx = W / 2, cy = H * 0.3 - (1 - ease) * 14 * U;
  g.globalAlpha = Math.min(1, k * 2);
  // un halo suave del color del espíritu (más grande si es raro)
  const glow = BRILLO[e.k] || '255,255,255', rad = (28 + e.r * 8) * U, gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
  gr.addColorStop(0, `rgba(${glow},${0.35 + e.r * 0.06})`); gr.addColorStop(1, `rgba(${glow},0)`); g.fillStyle = gr; g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  if (e.r >= 3) { g.save(); g.translate(cx, cy); g.rotate(t / 3000); g.fillStyle = `rgba(${glow},.10)`; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-6 * U, -110 * U); g.lineTo(6 * U, -110 * U); g.fill(); } g.restore(); }
  const q = celda(e.k) || [0, 32, 22, 4], esc = Math.max(1, Math.min(escPara(e.k, TALLA[e.r] * U * (TAMANO[m.tam]?.esc || 1)), Math.floor(H * 0.4 / q[2])));
  espiritu(g, e.k, m.v, Math.floor(t / 140), cx, cy + Math.sin(t / 320) * 1.5 * U, {esc});
  // los textos: nombre (con la variante delante), peso y rareza
  let y = cy + q[2] * esc * 0.42 + 12 * U;
  const tm = TAMANO[m.tam], nombre = (tm && tm.k !== 'normal' ? tm.n + ' · ' : '') + (m.v ? VARIANTES[m.v].n + ' · ' : '') + e.n;
  textoF(nombre, cx, y, {tam: 13, col, peso: 700, borde: 2.2}); y += 13 * U;
  textoF(`${String(m.kg).replace('.', ',')} kg${m.record ? '  ·  ¡récord!' : ''}`, cx, y, {tam: 8, col: '#ffffff', peso: 600, borde: 1.6}); y += 10 * U;
  textoF(RAREZAS[e.r].n, cx, y, {tam: 7.5, col, peso: 600, borde: 1.6}); y += 13 * U;
  // la línea del espíritu, chiquita y en cursiva
  for (const l of partirF(e.txt, Math.min(W * 0.8, 220 * U), 7).slice(0, 2)) { g.font = `italic 400 ${Math.round(7 * U)}px ${FUENTE}`; textoF(l, cx, y, {tam: 7, col: 'rgba(235,235,245,.85)', peso: 'italic 400'}); y += 9 * U; }
  // abajo a la izquierda, el aviso de lo que ganaste (como la notificación de Fisch)
  const linea1 = m.nuevo ? `¡Nuevo en el álbum!  ${m.n} de ${m.de}` : m.varNueva ? '¡Variante nueva en el álbum!' : `Ya lo tenías · van ${P.datos?.album?.[m.k]?.n || 1}`;
  const linea2 = m.lleno ? 'Tu pecera está llena: volvió al agua' : `A tu mochila · vale ${m.valor} monedas`;
  const nw = Math.max(anchoF(linea1, 7, 600), anchoF(linea2, 7)) + 16 * U, nx = 8 * U + (1 - ease) * -40 * U, ny = H - 34 * U;
  placa(nx, ny, nw, 24 * U, {r: 3}); g.fillStyle = col; g.fillRect(nx, ny + 3 * U, 1.5 * U, 18 * U);
  textoF(linea1, nx + 9 * U, ny + 8 * U, {tam: 7, al: 'left', peso: 600, col: m.nuevo ? '#9af08f' : '#ffffff', sombra: false});
  textoF(linea2, nx + 9 * U, ny + 17 * U, {tam: 7, al: 'left', col: m.lleno ? '#ff8a8a' : '#ffd86b', sombra: false});
  if (t - P.t0 > 900) { g.globalAlpha = 0.45 + 0.35 * Math.sin(t / 320); guia('Toca para seguir', H - 10 * U, {tam: 6.5}); }
  g.globalAlpha = 1;
}
// La del velo: la pescadera. Nunca se le ve la cara; compra espíritus "para devolverlos a donde iban".
const PESCADERA_NOMBRE = 'La del velo';
const DICE = {
  hola: ['Tráeme lo que el agua no quiere devolver.', 'Los espíritus pesan más de lo que marca la balanza. Yo pago la balanza.', 'No me mires la cara. A ellos tampoco les gusta.',
    'Llegas tarde. O temprano. Aquí cuesta saberlo.', 'Dejaste algo en el agua. No, no un pez.'],
  luna: ['Esta noche la luna sangra. Pago lo mismo. Cobro distinto.'],
  nada: ['Una cesta vacía también pesa. Vuelve cuando no.', 'No traes nada. Y aun así viniste. Eso me gusta.'],
  vendido: ['Hecho. Este va a donde iba.', 'Contado. No preguntes a dónde.', 'Gracias. Él también te las da, a su manera.'],
  raro: ['Ese… a ese lo estaba esperando alguien.', 'Hace años que no veía uno así. Hace años que no veía.'],
  mitico: ['No le digas a nadie que me lo vendiste.', 'Ahora te debo algo. O tú a mí. Ya veremos.'],
  tope: ['Por hoy no me quedan monedas. Lo demás, mañana.', 'La balanza ya se cansó. Vuelve mañana.'],
  mejor: ['La balanza te quiere hoy.', 'Ahora sí. Ahora pesa lo que debía.', 'Mira eso. Se estaba guardando.'],
  peor: ['A veces el agua cobra.', 'No me mires así. Yo solo lo miré.', 'Se encogió de vergüenza. Pasa.'],
  igual: ['Pesa lo mismo. Ya decidió quién es.'],
};
const decir = (k) => { const l = DICE[k]; return l[Math.floor(Math.random() * l.length)]; };
// ----- la cesta (y el puesto de la pescadera, que es la misma cesta con botones de vender) -----
function dibujarCesta(t, tienda) {
  const W = cv.width, H = cv.height, d = P.datos || {cesta: [], mano: null}, cesta = d.cesta || [];
  g.fillStyle = 'rgba(4,4,12,.55)'; g.fillRect(0, 0, W, H);
  const slot = 30 * U, gap = 4 * U, cols = Math.max(4, Math.min(8, Math.floor((Math.min(W * 0.92, 340 * U) - 16 * U) / (slot + gap))));
  const filas = Math.max(1, Math.ceil(CESTA / cols)), pw = cols * (slot + gap) - gap + 18 * U, cab = tienda ? 34 * U : 20 * U, pie = tienda ? 46 * U : 34 * U;
  const ph = Math.min(H - 16 * U, cab + filas * (slot + gap) + pie), x = Math.round(W / 2 - pw / 2), y = Math.round(H / 2 - ph / 2);
  placa(x, y, pw, ph, {r: 4, fondo: 'rgba(10,10,24,.9)'});
  if (tienda) {
    textoF(PESCADERA_NOMBRE, x + 9 * U, y + 9 * U, {tam: 8, al: 'left', peso: 700, col: '#c9a8ff', sombra: false});
    const linea = P.dice || DICE.hola[0], n = Math.max(0, Math.floor((performance.now() - (P.diceT || 0)) / 28)); // aparece letra por letra
    partirF(linea.slice(0, n), pw - 18 * U, 7).slice(0, 2).forEach((l, i) => textoF(l, x + 9 * U, y + (19 + i * 8) * U, {tam: 7, al: 'left', peso: 'italic 400', col: '#ececf6', sombra: false}));
  } else textoF('Cesta', x + 9 * U, y + 10 * U, {tam: 8, al: 'left', peso: 700, sombra: false});
  textoF(`${cesta.length}/${CESTA}`, x + pw - 9 * U, y + 10 * U, {tam: 7, al: 'right', col: 'rgba(255,255,255,.6)', sombra: false});
  // los espacios
  const gx = x + 9 * U, gy = y + cab;
  for (let i = 0; i < CESTA; i++) {
    const sx = gx + (i % cols) * (slot + gap), sy = gy + Math.floor(i / cols) * (slot + gap); if (sy + slot > y + ph - pie) break;
    const c = cesta[i], sel = c && P.sel === c.id, e = c && ESPIRITU[c.k];
    rr(sx, sy, slot, slot, 2 * U); g.fillStyle = sel ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.05)'; g.fill();
    g.lineWidth = Math.max(1, U * (sel ? 0.8 : 0.4)); g.strokeStyle = e ? (sel ? '#ffffff' : COLOR_RAREZA[e.r] + '99') : 'rgba(255,255,255,.1)'; g.stroke();
    if (!c) continue;
    const q = celda(c.k); if (q) espiritu(g, c.k, c.v, sel ? Math.floor(t / 150) : 0, sx + slot / 2, sy + slot / 2 - 3 * U, {esc: Math.max(1, Math.floor((slot - 6 * U) / Math.max(q[1], q[2] * 1.3)))});
    textoF(`${String(c.kg).replace('.', ',')} kg`, sx + slot / 2, sy + slot - 5 * U, {tam: 5.5, col: 'rgba(255,255,255,.8)', sombra: false});
    if (d.mano === c.id) { g.fillStyle = '#ffd86b'; g.beginPath(); g.arc(sx + slot - 4 * U, sy + 4 * U, 1.6 * U, 0, 7); g.fill(); } // el que llevas en la mano
    zonas.push({x: sx, y: sy, w: slot, h: slot, fn: () => { P.sel = P.sel === c.id ? null : c.id; P.confirma = null; dep.sonar('click', {vol: 0.4}); }});
  }
  if (tienda) dibujarTasacion(t, x, y, pw, ph);
  if (!cesta.length) textoF(tienda ? 'No traes nada para vender.' : 'Todavía no pescas nada.', W / 2, gy + slot / 2, {tam: 7, col: 'rgba(255,255,255,.6)', sombra: false});
  // abajo: el elegido y lo que se puede hacer
  const py = y + ph - pie + 6 * U, c = cesta.find((z) => z.id === P.sel), e = c && ESPIRITU[c.k];
  if (c && e) {
    const tm = TAMANO[c.tam], nom = (tm && tm.k !== 'normal' ? tm.n + ' · ' : '') + (c.v ? VARIANTES[c.v].n + ' · ' : '') + e.n;
    textoF(nom, x + 9 * U, py + 4 * U, {tam: 7, al: 'left', peso: 700, col: COLOR_RAREZA[e.r], sombra: false});
    textoF(`${String(c.kg).replace('.', ',')} kg · vale ${c.valor} monedas`, x + 9 * U, py + 13 * U, {tam: 6.5, al: 'left', col: 'rgba(255,255,255,.75)', sombra: false});
  }
  let bx = x + pw - 9 * U; const by = tienda ? py + 19 * U : py, der = (s, fn, o) => { const w = anchoF(s, 7) + 14 * U; bx -= w; const b = botonF(s, bx, by, fn, o); bx -= 4 * U; return b; };
  if (tienda) {
    const total = cesta.reduce((n, z) => n + z.valor, 0), queda = Math.max(0, PESCA_DIA_C - (d.hoy || 0));
    if (cesta.length) der(`Vender todo · ${Math.min(total, queda)}`, () => { P.vendiendo = [...cesta]; dep.send({t: 'pesca', a: 'vender', todo: true}); });
    if (c) der(`Vender este · ${c.valor}`, () => { P.vendiendo = [c]; dep.send({t: 'pesca', a: 'vender', ids: [c.id]}); });
    if (c) der(`Tasar · ${costoTasar(ESPIRITU[c.k])}`, () => { if (P.tasado && performance.now() - P.tasado.t0 < 1500) return; dep.send({t: 'pesca', a: 'tasar', id: c.id}); });
    if (!c) textoF(`Hoy me quedan ${queda} monedas para ti`, x + 9 * U, py + 6 * U, {tam: 6.5, al: 'left', col: 'rgba(255,255,255,.6)', sombra: false});
  } else if (c) {
    der(P.confirma === c.id ? '¿Seguro? Toca otra vez' : 'Devolver al agua', () => { if (P.confirma !== c.id) { P.confirma = c.id; return; } P.confirma = null; dep.send({t: 'pesca', a: 'devolver', id: c.id}); P.sel = null; dep.sonar('cuerda', {vol: 0.3}); });
    der(d.mano === c.id ? 'Guardar' : 'Sostener', () => { dep.send({t: 'pesca', a: 'sostener', id: d.mano === c.id ? null : c.id}); dep.sonar('click', {vol: 0.4}); });
  } else textoF('Toca uno para sostenerlo o devolverlo al agua.', x + 9 * U, py + 8 * U, {tam: 6.5, al: 'left', col: 'rgba(255,255,255,.6)', sombra: false});
}
// El puesto de La del velo, en el papel del juego: su retrato detrás del mostrador, lo que dice y tu pecera para vender.
let retrato = null;
function dibujarRetrato(x, y, esc, t) { // el mismo dibujo del puesto, recortado alrededor de ella
  retrato ||= document.createElement('canvas'); retrato.width = 26; retrato.height = 24;
  const c = retrato.getContext('2d'); c.clearRect(0, 0, 26, 24); c.imageSmoothingEnabled = false;
  c.save(); c.translate(-(PESCADERA.x - 14), -(PESCADERA.y - 39)); pescadera(c, t); c.restore();
  g.drawImage(retrato, 0, 0, 26, 24, Math.round(x), Math.round(y), 26 * esc, 24 * esc);
}
function partirP(s, max, tam) { const out = []; let l = ''; for (const w of s.split(' ')) { const c = l ? l + ' ' + w : w; if (ancho(c, tam) > max && l) { out.push(l); l = w; } else l = c; } if (l) out.push(l); return out; }
function dibujarTienda(t) {
  const W = cv.width, H = cv.height, d = P.datos || {cesta: [], mano: null}, cesta = d.cesta || [], C = K();
  g.fillStyle = 'rgba(20,12,24,.55)'; g.fillRect(0, 0, W, H);
  const U0 = U, sl = 22, gap = 3, cols = W / H > 1.2 ? 8 : 6, pw = 16 + cols * (sl + gap) - gap, filas = Math.ceil(CESTA / cols), ph0 = 66 + filas * (sl + gap) + 30;
  U = Math.max(2, Math.min(U0 + 1, Math.floor(H / (ph0 + 10)), Math.floor(W / (pw + 10)))); // su propio tamaño: que quepa entera
  const ph = Math.min(Math.floor(H / U) - 4, ph0), x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2);
  dibujarCaja(x, y, pw, ph, {r: 6});
  // arriba: ella y lo que dice
  dibujarCaja(x + 8 * U, y + 8 * U, 54, 50, {relleno: '#2a1c30', labio: '#160e1c', r: 4});
  dibujarRetrato(x + 9 * U, y + 9 * U, 2 * U, t);
  const nx = x + 68 * U; pastilla(PESCADERA_NOMBRE, nx + (ancho(PESCADERA_NOMBRE, 7) / U + 10) * U / 2, y + 8 * U, 'lila', 7);
  const linea = P.dice || DICE.hola[0], n = Math.max(0, Math.floor((performance.now() - (P.diceT || 0)) / 28));
  partirP(linea.slice(0, n), (pw - 77) * U, 7).slice(0, 3).forEach((l, i) => texto(l, nx, y + (24 + i * 9) * U, {tam: 7}));
  texto(`${cesta.length}/${CESTA}`, x + (pw - 9) * U, y + 55 * U, {tam: 6, col: C.huecoB, al: 'right'});
  // la pecera
  const gx = x + 8 * U, gy = y + 64 * U, pie = 30;
  for (let i = 0; i < CESTA; i++) {
    const sx = gx + (i % cols) * (sl + gap) * U, sy = gy + Math.floor(i / cols) * (sl + gap) * U; if (sy + sl * U > y + (ph - pie) * U) break;
    const c = cesta[i], sel = c && P.sel === c.id, e = c && ESPIRITU[c.k];
    dibujarCaja(sx, sy, sl, sl, {relleno: sel ? C.huecoL : C.hueco, labio: e ? (sel ? C.oro[2] : C.huecoD) : C.huecoD, r: 3});
    if (!c) continue;
    if (e.r >= 1) { g.fillStyle = COLOR_RAREZA[e.r]; g.fillRect(sx + 3 * U, sy + 3 * U, 3 * U, U); g.fillRect(sx + 3 * U, sy + 3 * U, U, 3 * U); }
    const q = celda(c.k); if (q) espiritu(g, c.k, c.v, sel ? Math.floor(t / 150) : 0, sx + sl * U / 2, sy + sl * U / 2 - 3 * U, {esc: Math.max(1, Math.floor((sl - 5) * U / Math.max(q[1], q[2] * 1.3)))});
    texto(`${String(c.kg).replace('.', ',')}`, sx + sl * U / 2, sy + (sl - 8) * U, {tam: 5, col: C.huecoB, al: 'center'});
    zonas.push({x: sx, y: sy, w: sl * U, h: sl * U, fn: () => { P.sel = P.sel === c.id ? null : c.id; dep.sonar('click', {vol: 0.4}); }});
  }
  if (!cesta.length) texto('No traes nada para vender.', x + pw * U / 2, gy + 9 * U, {tam: 7, col: C.huecoB, al: 'center'});
  // abajo: el elegido y los botones
  const py = y + (ph - pie + 4) * U, c = cesta.find((z) => z.id === P.sel), e = c && ESPIRITU[c.k];
  if (c && e) {
    const tm = TAMANO[c.tam], nom = (tm && tm.k !== 'normal' ? tm.n + ' · ' : '') + (c.v ? VARIANTES[c.v].n + ' · ' : '') + e.n;
    texto(nom, x + 9 * U, py, {tam: 7}); texto(`${String(c.kg).replace('.', ',')} kg · vale ${c.valor}`, x + 9 * U, py + 9 * U, {tam: 6, col: C.huecoB});
  } else { const queda = Math.max(0, PESCA_DIA_C - (d.hoy || 0)); texto(`Hoy le quedan ${queda} monedas`, x + 9 * U, py + 4 * U, {tam: 6, col: C.huecoB}); }
  let bx = x + (pw - 8) * U; const by = py + 2 * U, der = (s2, tono, fn) => { const w = (Math.ceil(ancho(s2, 7) / U) + 12) * U; bx -= w; boton(s2, bx, by, tono, fn); bx -= 3 * U; };
  const total = cesta.reduce((k, z) => k + z.valor, 0), queda = Math.max(0, PESCA_DIA_C - (d.hoy || 0));
  if (c) { der(`Vender · ${c.valor}`, 'oro', () => { P.vendiendo = [c]; dep.send({t: 'pesca', a: 'vender', ids: [c.id]}); }); der(`Tasar · ${costoTasar(e)}`, 'lila', () => { if (P.tasado && performance.now() - P.tasado.t0 < 1500) return; dep.send({t: 'pesca', a: 'tasar', id: c.id}); }); }
  else if (cesta.length) der(`Vender todo · ${Math.min(total, queda)}`, 'oro', () => { P.vendiendo = [...cesta]; dep.send({t: 'pesca', a: 'vender', todo: true}); });
  boton('×', x + (pw - 12) * U, y - 4 * U, 'durazno', cerrar, 9);
  dibujarTasacion(t, x, y, pw * U, ph * U);
  U = U0;
}
// La tasación: el espíritu tiembla detrás del velo un momento y después se ve qué cambió.
function dibujarTasacion(t, x, y, pw, ph) {
  const z = P.tasado; if (!z) return; const e = ESPIRITU[z.k]; if (!e) return;
  const k = (performance.now() - z.t0) / 1000; if (k > 4.2) { P.tasado = null; return; }
  const W2 = Math.min(pw - 30 * U, 230 * U), H2 = 74 * U, bx = x + pw / 2 - W2 / 2, by = y + ph / 2 - H2 / 2 - 6 * U;
  g.globalAlpha = Math.min(1, k * 4, (4.2 - k) * 2);
  placa(bx, by, W2, H2, {r: 4, fondo: 'rgba(14,8,26,.96)', linea: 'rgba(201,168,255,.5)'});
  const cx = bx + W2 / 2, cy = by + 26 * U, revela = k > 0.9;
  // el velo: un anillo morado que gira mientras mira
  g.save(); g.translate(cx, cy); g.rotate(k * 3); g.strokeStyle = `rgba(201,168,255,${revela ? 0.25 : 0.7})`; g.lineWidth = U; g.setLineDash([3 * U, 3 * U]); g.beginPath(); g.arc(0, 0, 18 * U, 0, 7); g.stroke(); g.restore(); g.setLineDash([]);
  const q = celda(z.k) || [0, 32, 22, 4], esc = Math.max(1, Math.floor(30 * U / Math.max(q[1], q[2] * 1.4)));
  if (!revela) { const sh = Math.sin(k * 60) * 2 * U; espiritu(g, z.k, Math.floor(k * 12) % 2 ? z.antes.v : z.despues.v, Math.floor(t / 90), cx + sh, cy, {esc, alfa: 0.5 + 0.5 * Math.abs(Math.sin(k * 20))}); }
  else espiritu(g, z.k, z.despues.v, Math.floor(t / 150), cx, cy, {esc});
  if (revela) {
    const kg = (n) => String(n).replace('.', ','), nom = (o) => [o.tam !== 'normal' ? TAMANO[o.tam]?.n : '', o.v ? VARIANTES[o.v].n : ''].filter(Boolean).join(' · ') || 'Sin nada especial';
    const mejor = z.despues.valor > z.antes.valor, peor = z.despues.valor < z.antes.valor, col = mejor ? '#9af08f' : peor ? '#ff8a8a' : '#ffffff';
    textoF(`${kg(z.antes.kg)} kg  →  ${kg(z.despues.kg)} kg`, cx, by + 50 * U, {tam: 8, peso: 700, col, sombra: false});
    textoF(`${nom(z.antes)}  →  ${nom(z.despues)}`, cx, by + 60 * U, {tam: 6.5, col: 'rgba(255,255,255,.8)', sombra: false});
    textoF(`vale ${z.despues.valor} monedas${z.record ? ' · ¡récord!' : ''}`, cx, by + 68 * U, {tam: 6.5, col: '#ffd86b', sombra: false});
  } else textoF('La del velo lo está mirando…', cx, by + 56 * U, {tam: 7, peso: 'italic 400', col: '#c9a8ff', sombra: false});
  g.globalAlpha = 1;
}
function partirF(s, max, tam) { const p = s.split(' '), out = []; let l = ''; for (const w of p) { const c = l ? l + ' ' + w : w; if (anchoF(c, tam) > max && l) { out.push(l); l = w; } else l = c; } if (l) out.push(l); return out; }
function pastillaIzq(s, x, y, tono) { const w = Math.ceil(ancho(s, 7) / U) + 10; dibujarCaja(x, y, w, 14, {relleno: K()[tono]?.[1] || K().crema, labio: K()[tono]?.[2] || K().labio, r: 4}); texto(s, x + w * U / 2, y + 2.5 * U, {tam: 7, al: 'center'}); return w * U; }
function partir(s, max, tam) { const p = s.split(' '), out = []; let l = ''; for (const w of p) { const c = l ? l + ' ' + w : w; if (ancho(c, tam) > max && l) { out.push(l); l = w; } else l = c; } if (l) out.push(l); return out; }

function dibujarAlbum(t) {
  const W = cv.width, H = cv.height, d = P.datos || {album: {}}, cols = 5, cel = Math.max(20, Math.min(34, Math.floor((H / U - 74) / 4))), pw = Math.max(cols * cel + 16, 190), ph = 4 * cel + 58;
  const x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2);
  g.fillStyle = 'rgba(10,12,24,.55)'; g.fillRect(0, 0, W, H);
  dibujarCaja(x, y, pw, ph, {r: 6, patron: '#fbefd2'});
  // una página por familia; se pasan con las flechas de los costados
  const fi = Math.max(0, FAMILIAS.findIndex((q) => q.k === P.fam)), fam = FAMILIAS[fi], lista = ESPIRITUS.filter((e) => e.fam === fam.k);
  const tiene = lista.filter((e) => d.album[e.k]).length;
  texto(fam.n, x + 9 * U, y + 7 * U, {tam: 10});
  texto(`${tiene} de ${lista.length}`, x + pw * U - 9 * U, y + 9 * U, {tam: 8, al: 'right', col: '#8a6a52'});
  for (let k = 0; k < FAMILIAS.length; k++) { g.fillStyle = k === fi ? '#8a6a52' : '#d8c4a0'; g.fillRect(x + (9 + k * 5) * U, y + 18 * U, 3 * U, 2 * U); } // en qué página vas
  const pasar = (dd) => () => { P.fam = FAMILIAS[(fi + dd + FAMILIAS.length) % FAMILIAS.length].k; P.sel = null; dep.sonar('click', {vol: 0.4}); };
  boton('‹', x - 12 * U, y + (ph / 2 - 8) * U, 'oro', pasar(-1), 9);
  boton('›', x + (pw - 7) * U, y + (ph / 2 - 8) * U, 'oro', pasar(1), 9);
  boton('×', x + pw * U - 14 * U, y - 6 * U, 'durazno', () => { P.panel = null; dep.sonar('cerrar', {vol: 0.4}); }, 8);
  lista.forEach((e, i) => {
    const cx = x + Math.round((pw - cols * cel) / 2 + 1) * U + (i % cols) * cel * U, cy = y + 24 * U + Math.floor(i / cols) * cel * U, a = d.album[e.k], sel = P.sel === e.k, m = (cel - 3) / 2;
    dibujarCaja(cx, cy, cel - 3, cel - 3, {r: 4, hueco: true, relleno: sel ? '#fff1c4' : a ? K().hueco : '#e8d8b4'});
    if (a) { const gw = BRILLO[e.k]; const gr = g.createRadialGradient(cx + m * U, cy + m * U, 0, cx + m * U, cy + m * U, m * U); gr.addColorStop(0, `rgba(${gw},.35)`); gr.addColorStop(1, `rgba(${gw},0)`); g.fillStyle = gr; g.fillRect(cx + U, cy + U, (cel - 5) * U, (cel - 5) * U); }
    espiritu(g, e.k, '', a ? Math.floor(t / 160 + i) : 0, cx + m * U, cy + m * U, {esc: Math.max(1, Math.floor((cel - 4) * U * 1.05 / anchoDe(e.k))), silueta: !a, alfa: a ? 1 : 0.35});
    if (!a) texto('?', cx + m * U, cy + (m + 7) * U, {tam: 7, col: '#b99467', al: 'center'});
    else if (a.v?.length) { g.fillStyle = K().oro[1]; g.fillRect(cx + (cel - 8) * U, cy + 3 * U, 2 * U, 2 * U); }
    zonas.push({x: cx, y: cy, w: (cel - 3) * U, h: (cel - 3) * U, fn: () => { P.sel = e.k; dep.sonar('click', {vol: 0.4}); }});
  });
  // detalle del elegido
  const e = ESPIRITU[P.sel] || null, fy = y + (ph - 32) * U;
  if (e) {
    const a = d.album[e.k];
    texto(a ? e.n : '???', x + 9 * U, fy, {tam: 8});
    const kg = (n) => String(n).replace('.', ','), tm = a ? TAMANO[tamanoDe(e, a.max)] : null;
    const linea = a ? `${RAREZAS[e.r].n} · ${kg(precioKg(e))} monedas el kilo · atrapados: ${a.n} · récord: ${kg(a.max)} kg${tm && tm.k !== 'normal' ? ' (' + tm.n.toLowerCase() + ')' : ''}` : RAREZAS[e.r].n + ' · ' + pista(e);
    partir(linea, (pw - 18) * U, 6).slice(0, 2).forEach((l, i) => texto(l, x + 9 * U, fy + (10 + i * 8) * U, {tam: 6, col: '#8a6a52'}));
  } else texto('Toca uno para ver de dónde sale.', x + 9 * U, fy + 4 * U, {tam: 7, col: '#8a6a52'});
}
function dibujarCanas(t) { // las diez cañas de Bruni: una grilla de íconos (hechos en Blender) y el detalle de la elegida
  const W = cv.width, H = cv.height, d = P.datos || {canas: ['bambu'], cana: 'bambu'}, cols = 5, cel = 40, pw = cols * cel + 18, ph = 2 * cel + 70;
  const x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2);
  g.fillStyle = 'rgba(10,12,24,.55)'; g.fillRect(0, 0, W, H);
  dibujarCaja(x, y, pw, ph, {r: 6, patron: '#fbefd2'});
  texto('Cañas de Bruni', x + 9 * U, y + 7 * U, {tam: 10});
  texto(`${d.canas.length} de ${CANAS.length}`, x + pw * U - 9 * U, y + 9 * U, {tam: 8, al: 'right', col: '#8a6a52'});
  boton('×', x + pw * U - 14 * U, y - 6 * U, 'durazno', () => { P.panel = null; dep.sonar('cerrar', {vol: 0.4}); }, 8);
  const sel = CANA[P.selCana] ? P.selCana : d.cana, orden = G.cfM?.orden || CANAS.map((c) => c.k);
  CANAS.forEach((c, i) => {
    const cx = x + 9 * U + (i % cols) * cel * U, cy = y + 22 * U + Math.floor(i / cols) * cel * U, tiene = d.canas.includes(c.k), usa = d.cana === c.k, es = sel === c.k;
    dibujarCaja(cx, cy, cel - 3, cel - 3, {r: 4, hueco: true, relleno: es ? '#fff1c4' : tiene ? K().hueco : '#e8d8b4'});
    if (G.ci) {
      const j = Math.max(0, orden.indexOf(c.k)), e = Math.max(1, Math.floor((cel - 5) * U / 80)), lado = 80 * e;
      g.save(); if (!tiene) g.globalAlpha = 0.4; g.imageSmoothingEnabled = false;
      g.drawImage(G.ci, j * 80, 0, 80, 80, Math.round(cx + ((cel - 3) * U - lado) / 2), Math.round(cy + ((cel - 3) * U - lado) / 2), lado, lado); g.restore();
    } else iconoCana(cx + 8 * U, cy + 8 * U, Math.min(3, i));
    if (usa) { g.fillStyle = TONO.menta[2]; g.fillRect(cx + (cel - 9) * U, cy + 3 * U, 3 * U, 3 * U); }
    else if (!tiene) texto(`${c.precio}`, cx + (cel - 3) * U / 2, cy + (cel - 11) * U, {tam: 6, al: 'center', col: '#8a6a52'});
    zonas.push({x: cx, y: cy, w: (cel - 3) * U, h: (cel - 3) * U, fn: () => { P.selCana = c.k; dep.sonar('click', {vol: 0.4}); }});
  });
  // el detalle: nombre, qué hace, su frase y el botón
  const c = CANA[sel], fy = y + (22 + 2 * cel + 4) * U, tiene = d.canas.includes(c.k), usa = d.cana === c.k;
  texto(c.n, x + 9 * U, fy, {tam: 8});
  const fam = c.fam ? ` · atrae a los ${{fragua: 'de la fragua', lluvia: 'de la lluvia', suenos: 'de los sueños', luna: 'de la luna roja'}[c.fam]}` : '';
  const extra = (c.var ? ' · el doble de variantes' : '') + (c.lento ? ' · el espíritu va más lento' : '') + fam;
  partir(`Barra ${Math.round(c.ancho * 100)} · Suerte +${Math.round(c.suerte * 100)} %${c.agita ? ' · menos botones' : ''}${extra}`, (pw - 60) * U, 6).slice(0, 2).forEach((l, i) => texto(l, x + 9 * U, fy + (10 + i * 8) * U, {tam: 6, col: '#8a6a52'}));
  texto(c.txt, x + 9 * U, fy + 28 * U, {tam: 6, col: '#a8845e'});
  const der = x + (pw - 8) * U, etq = usa ? 'En uso' : tiene ? 'Usar' : `${c.precio} mon.`, bw = (Math.ceil(ancho(etq, 7) / U) + (usa ? 10 : 12)) * U;
  if (usa) pastillaIzq(etq, der - bw, fy + 2 * U, 'menta');
  else boton(etq, der - bw, fy + U, tiene ? 'cielo' : 'oro', () => dep.send({t: 'pesca', a: 'cana', k: c.k}), 7);
}
function iconoCana(x, y, i) { // la caña dibujada: palo, carrete y punta de color
  const s = U, cols = [['#b07a4c', '#7cc45a'], ['#e8e0d0', '#9aa2bf'], ['#8a5a3a', '#ffd27a'], ['#4a3a6a', '#78b4ff']][i];
  g.fillStyle = K().tinta; for (let k = 0; k < 14; k++) g.fillRect(x + (k + 2) * s, y + (16 - k) * s, 2 * s, 2 * s);
  g.fillStyle = cols[0]; for (let k = 0; k < 14; k++) g.fillRect(x + (k + 2) * s, y + (16 - k) * s, s, s);
  g.fillStyle = cols[1]; g.fillRect(x + 15 * s, y + 2 * s, 2 * s, 2 * s);
  g.fillStyle = K().tinta; g.fillRect(x + 4 * s, y + 12 * s, 4 * s, 4 * s); g.fillStyle = '#c9c4d8'; g.fillRect(x + 5 * s, y + 13 * s, 2 * s, 2 * s);
}
// para las capturas de prueba (sin navegador)
export const _prueba = {P, cuadro: (t) => cuadro(t), medir: () => medir(), cv: () => cv, boya: (c, t0) => { BOYAS.set(dep.S.me, {b: boyaDe(P.fuerza), c, t0, cayo: 1}); }};
