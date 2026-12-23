// La Fragua del Portón: el dibujo de la zona (adornos con profundidad, fuego, humo, faroles, el estanque que respira y
// los espíritus que nadan en él) y la pesca, que se juega como en Fisch: lanzar (mantener y soltar), agitar (tocar los
// botones) y recoger (la barra). Arte de prototipo: jardín nocturno de CrossCode, como el claro de las adopciones.
// La interfaz usa el kit pixel de La Plaza (window.PX): papel crema, borde tinta, labio abajo y sombra corta.
import {DECOR, FAROLES, HORNO, CHIMENEA, ESTANQUE, MUELLE_RECT, TORII} from './plaza-fragua.mjs?v=6';
import {ESPIRITUS, ESPIRITU, RAREZAS, VARIANTES, CANAS, CANA, MUELLE, PESCADERA, CESTA, PESCA_DIA as PESCA_DIA_C, TAMANO, costoTasar, tamanoDe, precioKg, pista, boyaDe, ahora, pica, FAMILIAS, largoDe} from './plaza-pesca.mjs?v=8';

let dep = null; // {S, send, Audio, sonar, toast, meP, aPantalla, dpr}
const G = {fr: null, frM: null, pe: null, peM: null};
const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let listo = null;
export function init(d) {
  dep = d;
  listo ||= Promise.all([cargar('./plaza/fragua.png?v=4'), fetch('./plaza/fragua.json?v=3').then((r) => r.json()).catch(() => null), cargar('./plaza/pesca.png?v=3'), fetch('./plaza/pesca.json?v=3').then((r) => r.json()).catch(() => null)])
    .then(([a, b, c, e]) => {
      G.fr = a; G.frM = b; G.pe = c; G.peM = e; cargar('./plaza/agua-fragua.png?v=1').then((w) => { G.agua = w; });
      cargar('./plaza/forja.png?v=1').then((w) => { G.fo = w; }); cargar('./plaza/pesca-fx.png?v=1').then((w) => { G.px = w; }); fetch('./plaza/forja.json?v=1').then((r) => r.json()).then((j) => { G.foM = j; }).catch(() => {});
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
export const anchoDe = (k) => celda(k)?.[1] || 32;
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
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate((k - 0.5) * (salto.dx > 0 ? 1.4 : -1.4)); const c = salto.L ? chico(salto.k, salto.v || '', Math.floor(t / 90), salto.L) : null;
  if (c) { if (salto.dx < 0) ctx.scale(-1, 1); ctx.drawImage(c, -Math.round(c.width / 2), -Math.round(c.height / 2)); } else espiritu(ctx, salto.k, '', Math.floor(t / 90), 0, 0, {flip: salto.dx < 0, esc: escNada(salto.k)});
  ctx.restore();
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

// ---------- el espíritu que alguien lleva en las manos: se ve del porte que pesa (largoDe) ----------
// Un cuadro del pliego recortado a lo que se ve y llevado a `ancho` píxeles: cada píxel toma el color más parecido al promedio
// de lo que reemplaza, así sigue siendo pixel art y no se emborrona.
const RECORTES = new Map(), CHICOS = new Map();
function recorte(k) { // [x, y, w, h] de lo que se ve dentro de la celda (según el primer cuadro)
  let r = RECORTES.get(k); if (r) return r;
  const q = celda(k); if (!q || !G.pe) return null;
  const c = document.createElement('canvas'); c.width = q[1]; c.height = q[2]; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(G.pe, 0, q[0], q[1], q[2], 0, 0, q[1], q[2]);
  const d = x.getImageData(0, 0, q[1], q[2]).data; let a = q[1], b = q[2], z = 0, w = 0;
  for (let j = 0; j < q[2]; j++) for (let i = 0; i < q[1]; i++) if (d[(j * q[1] + i) * 4 + 3] > 90) { a = Math.min(a, i); z = Math.max(z, i); b = Math.min(b, j); w = Math.max(w, j); }
  r = z >= a ? [a, b, z - a + 1, w - b + 1] : [0, 0, q[1], q[2]]; RECORTES.set(k, r); return r;
}
function chico(k, v, fr, ancho, sil = false) {
  const q = celda(k), r = recorte(k); if (!q || !r) return null;
  const vi = Math.max(0, G.peM.variantes.indexOf(v || '')), f = ((fr % q[3]) + q[3]) % q[3], id = `${k}|${vi}|${f}|${ancho}|${sil ? 1 : 0}`; let c = CHICOS.get(id); if (c) return c;
  if (CHICOS.size > 500) CHICOS.clear();
  // el recorte lleva un píxel de aire: los otros cuadros mueven un poco las aletas
  const x0 = Math.max(0, r[0] - 1), y0 = Math.max(0, r[1] - 1), sw = Math.min(q[1] - x0, r[2] + 2), sh = Math.min(q[2] - y0, r[3] + 2), e = ancho / r[2], w = Math.max(1, Math.round(sw * e)), h = Math.max(1, Math.round(sh * e));
  const o = document.createElement('canvas'); o.width = sw; o.height = sh; const ox = o.getContext('2d', {willReadFrequently: true}); ox.drawImage(sil && G.sil ? G.sil : G.pe, (vi * q[3] + f) * q[1] + x0, q[0] + y0, sw, sh, 0, 0, sw, sh);
  const s = ox.getImageData(0, 0, sw, sh).data; c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d'), im = cx.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const xa = Math.floor(i / e), xb = Math.max(xa + 1, Math.min(sw, Math.ceil((i + 1) / e))), ya = Math.floor(j / e), yb = Math.max(ya + 1, Math.min(sh, Math.ceil((j + 1) / e))), P0 = []; let n = 0, m = [0, 0, 0];
    for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const p = (y * sw + x) * 4; if (p >= s.length) continue; n++; if (s[p + 3] > 90) { P0.push(p); m[0] += s[p]; m[1] += s[p + 1]; m[2] += s[p + 2]; } }
    if (P0.length * 2 < n || !P0.length) continue;
    m = m.map((z) => z / P0.length); let mejor = P0[0], dm = 1e9; for (const p of P0) { const d = (s[p] - m[0]) ** 2 + (s[p + 1] - m[1]) ** 2 + (s[p + 2] - m[2]) ** 2; if (d < dm) { dm = d; mejor = p; } }
    const z = (j * w + i) * 4; im.data[z] = s[mejor]; im.data[z + 1] = s[mejor + 1]; im.data[z + 2] = s[mejor + 2]; im.data[z + 3] = 255;
  }
  cx.putImageData(im, 0, 0); CHICOS.set(id, c); return c;
}
// Los efectos de pesca-fx.png (art/pesca-fx): chicos de 12 px para el mundo, de 24 para la ficha, y los grandes de 64.
const FXN = {brillo: 0, sombra: 1, luna: 2, moneda: 3, polvo: 4, surtidor: 0, estallido: 1, onda: 2};
function fx(c, n, f, x, y, {esc = 1, mini = true} = {}) {
  if (!G.px || f < 0 || f > 7) return;
  const gr = n === 'surtidor' || n === 'estallido' || n === 'onda', l = gr ? 64 : mini ? 12 : 24, sx = (gr || !mini ? 0 : 192) + f * l, sy = gr ? 120 + FXN[n] * 64 : FXN[n] * 24;
  c.drawImage(G.px, sx, sy, l, l, Math.round(x - l * esc / 2), Math.round(y - l * esc / 2), l * esc, l * esc);
}
const HALO = {brillante: '190,235,255', sombria: '150,100,230', lunar: '255,70,70', dorada: '255,205,80'};
function halo(c, x, y, r, col, a) { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.5, `rgba(${col},${a * 0.5})`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
// Lo que rodea a un espíritu según su variante y su tamaño. atras: lo que va detrás de él. w y h: lo que ocupa; o: escala y si usa los chicos.
function aura(c, m, x, y, w, h, t, atras, o = {}) {
  const e = ESPIRITU[m.k], u = o.esc || 1, n = w / u > 26 ? 2 : 1, enorme = m.tam === 'gigante' || m.tam === 'colosal';
  if (atras) {
    if (m.v) halo(c, x, y, Math.max(w, h) * 0.5 + 9 * u, HALO[m.v], m.v === 'sombria' ? 0.4 : 0.36 + 0.08 * Math.sin(t / 260));
    else if (e.r >= 2 || m.tam === 'colosal') halo(c, x, y, Math.max(w, h) * 0.5 + 8 * u, BRILLO[m.k] || '255,255,255', 0.34);
  }
  if (m.v === 'sombria') { // humo que le sale del lomo
    for (let i = 0; i < 2 + n * 2; i++) if ((i % 2 === 0) === atras) { const d = 900, k = t / d + azar(i + 3), f = Math.floor((k % 1) * 8), lado = azar(Math.floor(k) * 7 + i) - 0.5; fx(c, 'sombra', f, x + lado * w * 0.9, y - h * 0.3 - (k % 1) * 7 * u, o); }
  } else if (m.v === 'lunar') { // una luna roja chiquita le da vueltas
    const a = t / 900, sa = Math.sin(a); if ((sa < 0) === atras) fx(c, 'luna', Math.floor(t / 130) % 8, x + Math.cos(a) * (w / 2 + 5 * u), y + sa * (h / 2 + 2 * u) * 0.6, o);
  }
  if (atras) return;
  const chispas = (cada, cuantas, sem) => { for (let i = 0; i < cuantas; i++) { const k = t / cada + i / cuantas, v = Math.floor(k), f = Math.floor((k % 1) * 16); if (f < 8) fx(c, 'brillo', f, x + (azar(v * 3 + i + sem) - 0.5) * w * 0.9, y + (azar(v * 5 + i + sem) - 0.5) * h * 0.9, o); } };
  if (m.v === 'brillante') chispas(1100, 2 + n, 1);
  if (m.v === 'dorada') { // monedas que se le caen, y destellos
    chispas(1500, 1 + n, 9);
    for (let i = 0; i < 1 + n; i++) { const k = (t / 1300 + i / (1 + n)) % 1, v = Math.floor(t / 1300 + i / (1 + n)), lado = azar(v * 11 + i) - 0.5; c.globalAlpha *= k > 0.8 ? 0.5 : 1; fx(c, 'moneda', Math.floor(t / 70 + i * 3) % 8, x + lado * (w * 0.6 + k * 16 * u), y + (-Math.sin(k * 2.4) * 11 + k * 16) * u, o); if (k > 0.8) c.globalAlpha *= 2; }
  }
  if (m.tam === 'colosal' && !m.v) chispas(1700, 2, 5);
  if (enorme) for (let i = 0; i < 3; i++) { const k = (t / 700 + azar(i + 2)) % 1, v = Math.floor(t / 700 + azar(i + 2)); c.fillStyle = `rgba(190,230,255,${1 - k})`; c.fillRect(Math.round(x + (azar(v + i * 4) - 0.5) * w * 0.8), Math.round(y + h * 0.35 + k * k * 11 * u), Math.max(1, u), Math.max(1, Math.round(u * 1.5))); } // todavía chorrea
}
const MANGAS = new Map();
function manga(look) { // el color de la ropa de cada personaje (para los brazos en alto): el más repetido del cuerpo, sin contar los bordes
  let r = MANGAS.get(look); if (r) return r; if (!dep?.drawChar) return '#ffffff';
  const c = document.createElement('canvas'); c.width = 24; c.height = 28; const x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingEnabled = false; dep.drawChar(x, look, 0, 0, 12, 26, false, 1);
  const d = x.getImageData(6, 17, 12, 5).data, n = {}; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] + d[i + 1] + d[i + 2] > 150) { const k = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; n[k] = (n[k] || 0) + 1; }
  r = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0]; if (r) MANGAS.set(look, r); return r || '#ffffff';
}
const ALTO = 24; // desde este largo ya no se abraza: se levanta con los dos brazos
export function altoMano(p) { // cuánto sube lo que lleva sobre los pies (para que el nombre no lo tape)
  const m = p.mano; if (!m || !ESPIRITU[m.k] || p.sit) return 0; const l = largoDe(m.k, m.kg), r = recorte(m.k); return l < ALTO || !r ? 0 : 20 + Math.round(r[3] * l / r[2]);
}
export function mano(ctx, p, t) {
  const m = p.mano; if (!m || !ESPIRITU[m.k] || p.ko || poseDe(p, t)) return;
  const l = largoDe(m.k, m.kg), c = chico(m.k, m.v, Math.floor(t / 260), l); if (!c) return;
  const alto = l >= ALTO && !p.sit, pesa = l >= 36, w = c.width, h = c.height, sg = p.flip ? -1 : 1, enorme = m.tam === 'gigante' || m.tam === 'colosal';
  const paso = p.moving ? Math.sin(t / (pesa ? 130 : 90)) : 0, bob = Math.round(p.moving ? Math.abs(paso) * (alto ? 1.4 : 1) : Math.sin(t / 380 + (p.x || 0)) * 0.6);
  const x = Math.round(p.x + (alto ? 0 : sg)), y = alto ? Math.round(p.y - 16 - h * 0.4 + bob) : Math.round(Math.min(p.y - 8 + h / 2, p.y + 1 - h / 2) + bob); // abrazado bajo la cara, o apoyado en las palmas
  if (enorme || pesa) { // el suelo lo nota: polvo a cada paso, y los colosales marcan un anillo
    if (m.tam === 'colosal' && G.px) { const f = Math.floor((t % 2200) / 90); if (f < 8) { ctx.globalAlpha = 0.8; ctx.drawImage(G.px, f * 64, 248, 64, 64, Math.round(p.x - 20), Math.round(p.y - 21), 40, 40); ctx.globalAlpha = 1; } }
    if (p.moving && t - (p.polvoT || 0) > 300) { p.polvoT = t; p.polvos = [...(p.polvos || []).slice(-3), {x: p.x, y: p.y, t0: t}]; }
    for (const q of p.polvos || []) fx(ctx, 'polvo', Math.floor((t - q.t0) / 60), q.x, q.y - 2);
  }
  ctx.save(); aura(ctx, m, x, y, w, h, t, true); ctx.restore();
  if (alto) { // los dos brazos arriba, antes del espíritu
    const col = manga(p.look?.c ?? 0); for (const s of [-1, 1]) { const ax = Math.round(p.x + s * 6) - 1; ctx.fillStyle = '#2a1a24'; ctx.fillRect(ax - 1, Math.round(p.y) - 18 + bob, 4, 10); ctx.fillStyle = col; ctx.fillRect(ax, Math.round(p.y) - 17 + bob, 2, 9); }
  }
  ctx.save(); ctx.translate(x, y); if (pesa || p.moving) ctx.rotate((pesa ? Math.sin(t / 520) * 0.03 : 0) + paso * (alto ? 0.05 : 0.03));
  if (p.flip) ctx.scale(-1, 1); ctx.drawImage(c, -Math.round(w / 2), -Math.round(h / 2)); ctx.restore();
  const dx = alto ? 6 : Math.max(3, Math.min(6, Math.round(l * 0.34))), hy = alto ? Math.round(p.y) - 18 + bob : y + (l <= 11 ? 1 : 0); // las manitas
  for (const s of [-1, 1]) { const hx = Math.round(alto ? p.x + s * dx : x + s * dx) - 1; ctx.fillStyle = '#2a1a24'; ctx.fillRect(hx - 1, hy - 1, 4, 4); ctx.fillStyle = '#f4d2b4'; ctx.fillRect(hx, hy, 2, 2); ctx.fillStyle = '#fff1e2'; ctx.fillRect(hx, hy, 1, 1); }
  ctx.save(); aura(ctx, m, x, y, w, h, t, false); ctx.restore();
}
// De noche, los que tienen variante, los raros y los colosales alumbran a quien los lleva.
export function luzMano(glow, p, a) {
  const m = p.mano; if (!m || !ESPIRITU[m.k]) return; const e = ESPIRITU[m.k], l = largoDe(m.k, m.kg); if (!m.v && e.r < 2 && m.tam !== 'colosal') return;
  glow(p.x, p.y - (l >= ALTO ? 26 : 8), 12 + l * 0.55, m.v ? HALO[m.v] : BRILLO[m.k] || '220,220,255', (m.v === 'sombria' || m.v === 'lunar' ? 0.32 : 0.5) * a);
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
const SURTE = []; // columnas de agua: salió uno enorme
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
  if (m.k && v?.b) { salto = {k: m.k, v: m.v, x: v.b[0], y: v.b[1], dx: 10, t0: t, L: m.kg ? largoDe(m.k, m.kg) : 0}; if (m.tam === 'gigante' || m.tam === 'colosal') SURTE.push({x: v.b[0], y: v.b[1], t0: t}); efecto(v.c, 'sacar', v.b[0], v.b[1]); SACA.set(m.id, {t0: t, c: v.c}); }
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
  for (let i = SURTE.length - 1; i >= 0; i--) { const z = SURTE[i], f = Math.floor((t - z.t0) / 85); if (f > 7) SURTE.splice(i, 1); else fx(ctx, 'surtidor', f, z.x, z.y - 26); }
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
  P.abierto = true; P.fase = 'listo'; P.panel = null; P.carta = null; P.solo = false; document.body.classList.add('pescando');
  if (!cv) {
    cv = document.createElement('canvas'); cv.className = 'pesca-ui';
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;touch-action:none;-webkit-user-select:none;user-select:none';
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); apuntar(e.clientX); apretar(e.clientX, e.clientY); });
    cv.addEventListener('pointermove', (e) => { mouseX = e.clientX; if (P.fase === 'cargando') apuntar(e.clientX); });
    addEventListener('pointerup', () => soltar()); addEventListener('pointercancel', () => soltar());
    addEventListener('keydown', (e) => { if (!P.abierto) return; const k = e.key; if (k === ' ' || k === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) apretar(null, null); } else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (P.panel && P.panel !== 'tienda') cerrarPanel(); else cerrar(); } }, true);
    addEventListener('keyup', (e) => { if (P.abierto && (e.key === ' ' || e.key === 'Enter')) soltar(); }, true);
    g = cv.getContext('2d');
  }
  document.body.append(cv); medir();
  dep.send({t: 'pesca', a: 'album'});
  dep.sonar('abrir', {vol: 0.5});
  cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro);
}
// Abrir directo el puesto de la pescadera (o la cesta, desde cualquier parte).
export function abrirTienda() { abrir(); P.solo = true; P.panel = 'tienda'; P.sel = null; P.dice = decir(ahora(Date.now()).luna ? 'luna' : 'hola'); P.diceT = performance.now(); }
export function abrirLibro(hoja = 'peces') { if (P.abierto) { P.panel = hoja; return; } abrir(); P.solo = true; P.panel = hoja; P.sel = null; } // el libro solo, desde cualquier parte
export function cerrar() {
  if (!P.abierto) return;
  if (['esperando', 'agitar', 'recoger', 'lanzando'].includes(P.fase)) dep.send({t: 'pesca', a: 'soltar'});
  BOYAS.delete(dep.S.me); P.abierto = false; P.panel = null; document.body.classList.remove('pescando'); cv?.remove(); cancelAnimationFrame(raf); dep.sonar('cerrar', {vol: 0.5});
}
function medir() {
  const d = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d);
  U = Math.max(2, Math.min(6, Math.round(Math.min(cv.height / 185, cv.width / 235))));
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
  if (m.a === 'lanzado' && m.cebo) dep?.toast?.(m.cebo > 1 ? `Va con carnada. Quedan ${m.cebo - 1}.` : 'Va con la última carnada.');
  if (m.a === 'lanzado') { P.dif = m.dif; P.r = m.r || 0; P.garra = m.garra || 0; P.espera = m.espera; P.tEspera = performance.now(); if (P.fase === 'lanzando') P.listoEspera = true; else { P.fase = 'esperando'; P.t0 = performance.now(); } return; }
  if (m.a === 'captura') {
    P.fase = 'captura'; P.t0 = performance.now(); P.carta = m; BOYAS.delete(dep.S.me);
    const e = ESPIRITU[m.k], son = ['comun', 'comun', 'raro', 'epico', 'legendario'][e?.r || 0];
    dep.sonar(son, {vol: 0.8});
    const me = dep.meP(), b = P.boya || boyaDe(P.fuerza, P.dir); if (me) salto = {k: m.k, v: m.v, x: b[0], y: b[1], dx: me.x - b[0], t0: performance.now(), mio: 1, L: largoDe(m.k, m.kg)};
    if (m.tam === 'gigante' || m.tam === 'colosal') { SURTE.push({x: b[0], y: b[1], t0: performance.now()}); chapuzon(b[0], b[1], 18); }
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
  if (P.panel || P.solo) return; // con el álbum o las cañas abiertos, tocar afuera no lanza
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
  if (!P.solo) paso(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; zonas = [];
  const W = cv.width, H = cv.height;
  if (!P.panel) {
    if (P.fase !== 'captura') boton('×', W - 24 * U, 8 * U, 'durazno', cerrar, 9);
    if (P.fase === 'listo') {
      const d = P.datos || {cesta: [], album: {}}, y = H - 23 * U; let x = 8 * U;
      for (const [k, s, tono] of [['peces', `Mis peces ${d.cesta?.length || 0}/${CESTA}`, 'cielo'], ['album', `Álbum ${Object.keys(d.album || {}).length}/${ESPIRITUS.length}`, 'menta'], ['canas', 'Cañas', 'oro']]) x += boton(s, x, y, tono, () => irA(k)).w + 4 * U;
      const me = dep.meP(), cerca = me && Math.hypot(me.x - MUELLE.x, me.y - MUELLE.y) <= MUELLE.r;
      if (!cerca) guia('Camina hasta la punta del muelle'); else if ((d.total || 0) < 3) guia('Mantén apretado y suelta para lanzar');
    }
    if (P.fase === 'cargando') barraFuerza(t);
    if (P.fase === 'esperando' && (P.datos?.total || 0) < 3) guia('Espera a que pique…');
    if (P.fase === 'agitar') dibujarAgitar(t);
    if (P.fase === 'recoger' || P.fase === 'subiendo') dibujarRecoger(t);
    if (P.fase === 'captura' && P.carta) dibujarCarta(t);
    if (P.fase === 'escapo') dibujarEscapo(t);
  }
  if (P.panel === 'tienda') dibujarTienda(t); else if (P.panel) dibujarLibro(t);
  if (P.aviso && t - P.avisoT < 2200 && P.fase !== 'escapo') { g.globalAlpha = Math.min(1, (2200 - (t - P.avisoT)) / 300); pastilla(P.aviso, W / 2, 26 * U - Math.max(0, 1 - (t - P.avisoT) / 160) * 8 * U, 'oro', 8); g.globalAlpha = 1; }
  // chispitas de los botones de agitar
  for (let i = CHISPAS.length - 1; i >= 0; i--) { const c = CHISPAS[i], k = (t - c.t0) / 420; if (k > 1) { CHISPAS.splice(i, 1); continue; } g.fillStyle = k < 0.5 ? K().oro[0] : K().oro[2]; const l = k < 0.6 ? 2 * U : U; g.fillRect(Math.round(c.x + c.vx * k * 14), Math.round(c.y + c.vy * k * 14), l, l); }
}
const irA = (k) => { P.panel = k; P.confirma = null; dep.sonar('abrir', {vol: 0.4}); };
const cerrarPanel = () => { if (P.solo) return cerrar(); P.panel = null; dep.sonar('cerrar', {vol: 0.4}); };
function guia(s) { pastilla(s, cv.width / 2, cv.height - 44 * U, 'crema', 7); }
const kgT = (n) => (n < 1 ? `${Math.max(1, Math.round(n * 1000))} g` : `${String(Math.round(n * 100) / 100).replace('.', ',')} kg`); // 0,05 kg no dice nada; 50 g sí
const SUAVE = '#8a6a52', TONO_R = ['crema', 'menta', 'cielo', 'lila', 'oro'], TONO_T = {diminuto: 'cielo', pequeno: 'cielo', normal: 'crema', grande: 'menta', gigante: 'durazno', colosal: 'oro'}, TONO_V = {brillante: 'cielo', sombria: 'lila', lunar: 'durazno', dorada: 'oro'};
const PARTE = {diminuto: 0.5, pequeno: 0.65, normal: 0.8, grande: 0.9, gigante: 1, colosal: 1.12}; // cuánto del espacio llena, para que el tamaño se note en los cuadros
// Un espíritu dentro de un espacio: tan grande como quepa, en píxeles enteros (o achicado con cuidado si no cabe). Devuelve lo que ocupa.
function pezEn(k, v, fr, cx, cy, mw, mh, {sil = false, alfa = 1} = {}) {
  const r = recorte(k), q = celda(k); if (!r) return [0, 0];
  const e = Math.min(mw / r[2], mh / r[3]); g.save(); g.globalAlpha *= alfa;
  let w, h;
  if (e >= 2) { const z = Math.floor(e * 2) / 2 >= 4 ? Math.floor(e * 2) / 2 : Math.floor(e); w = r[2] * z; h = r[3] * z; espiritu(g, k, v, fr, cx - (r[0] + r[2] / 2 - q[1] / 2) * z, cy - (r[1] + r[3] / 2 - q[2] / 2) * z, {esc: z, silueta: sil}); }
  else { const c = chico(k, v, fr, Math.max(4, Math.round(r[2] * e)), sil); w = c.width; h = c.height; g.drawImage(c, Math.round(cx - w / 2), Math.round(cy - h / 2)); }
  g.restore(); return [w, h];
}
function placaT(s, x, y, tono, tam = 6, aire = 8) { // una etiqueta chica pegada a la izquierda; devuelve su ancho
  const w = Math.ceil(ancho(s, tam) / U) + aire, T = tono === 'crema' ? [K().crema2, K().labio] : [K()[tono][1], K()[tono][2]]; dibujarCaja(x, y, w, Math.ceil(tam) + 5, {relleno: T[0], labio: T[1], r: 3}); texto(s, x + w * U / 2, y + 1.6 * U, {tam, al: 'center'}); return w * U;
}
function etiquetas(l, x, y, max) { let cx = x, cy = y; for (const [s, tono] of l) { const w = (Math.ceil(ancho(s, 6) / U) + 8) * U; if (cx > x && cx + w > x + max) { cx = x; cy += 13 * U; } placaT(s, cx, cy, tono); cx += w + 2 * U; } return cy + 13 * U; }
const etqPez = (c) => { const e = ESPIRITU[c.k]; return [[RAREZAS[e.r].n, TONO_R[e.r]], ...(c.tam && c.tam !== 'normal' ? [[TAMANO[c.tam].n, TONO_T[c.tam]]] : []), ...(c.v ? [[VARIANTES[c.v].n, TONO_V[c.v]]] : [])]; };
function cabe(s, max, tam) { while (tam > 5 && ancho(s, tam) > max) tam -= 0.5; return tam; }
// Una ventana al agua: el fondo azul donde se muestra un espíritu (con rayos si es especial).
function ventana(x, y, w, h, t, tono = null) {
  dibujarCaja(x, y, w, h, {relleno: '#24507e', labio: '#173556', r: 4});
  const X0 = x + 2 * U, Y0 = y + 2 * U, w2 = (w - 4) * U, h2 = (h - 4) * U; g.save(); g.beginPath(); g.rect(X0, Y0, w2, h2); g.clip();
  g.fillStyle = '#1c4069'; g.fillRect(X0, Y0 + h2 * 0.62, w2, h2); g.fillStyle = '#2f6496'; g.fillRect(X0, Y0, w2, h2 * 0.2);
  if (tono) { g.save(); g.translate(x + w * U / 2, y + h * U / 2); g.rotate(t / 4000); g.fillStyle = `rgba(${tono},.2)`; for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * U * 0.1, -w * U); g.lineTo(w * U * 0.1, -w * U); g.fill(); } g.restore(); }
  for (let i = 0; i < 7; i++) { const k = (t / (2600 + i * 420) + azar(i + 11)) % 1; g.fillStyle = `rgba(190,230,255,${0.45 * (1 - k)})`; const l = i % 3 ? U : 2 * U; g.fillRect(Math.round(X0 + azar(i + 5) * w2 + Math.sin(t / 600 + i) * 2 * U), Math.round(Y0 + h2 * (1 - k)), l, l); }
  g.restore();
}
// Un pez dentro de su ventana, del porte que le toca y con sus efectos alrededor.
function retratoPez(c, x, y, w, h, t, o = {}) {
  const e = ESPIRITU[c.k], tono = c.v ? HALO[c.v] : e.r >= 3 || c.tam === 'colosal' ? BRILLO[c.k] : null; ventana(x, y, w, h, t, o.sil ? null : tono);
  const cx = x + w * U / 2, cy = y + h * U / 2 + Math.sin(t / 420) * U, f = o.sil ? 0.8 : c.kg ? Math.max(0.24, Math.min(1, largoDe(c.k, c.kg) / 42)) : Math.min(1, PARTE[c.tam] || 0.8), r = recorte(c.k); if (!r) return;
  const mw = (w - 22) * U * f, mh = (h - 12) * U * f, z = Math.min(mw / r[2], mh / r[3]), m = {k: c.k, v: c.v, tam: c.tam}, esc = Math.max(1, Math.round(U * 0.7));
  g.save(); g.beginPath(); g.rect(x + 2 * U, y + 2 * U, (w - 4) * U, (h - 4) * U); g.clip();
  const ax = (t2) => aura(g, m, cx, cy, r[2] * z, r[3] * z, t, t2, {esc, mini: true}); if (!o.sil) ax(true);
  pezEn(c.k, c.v, Math.floor(t / 150), cx, cy, mw, mh, {sil: o.sil, alfa: o.sil ? 0.75 : 1}); if (!o.sil) ax(false);
  g.restore();
}
// Una casilla con un pez: el borde de abajo dice su rareza, el puntito su variante y la manito cuál llevas.
function casillaPez(c, x, y, sl, sel, t, enMano) {
  const C = K(), e = c && ESPIRITU[c.k];
  dibujarCaja(x, y, sl, sl, {relleno: sel ? '#fff1c4' : C.hueco, labio: e && e.r ? C[TONO_R[e.r]][2] : C.huecoD, r: 3, ...(sel ? {borde: C.oro[2]} : {})});
  if (!c) return;
  const p = PARTE[c.tam] || 0.8; pezEn(c.k, c.v, sel ? Math.floor(t / 150) : 0, x + sl * U / 2, y + (sl / 2 - 2.5) * U, (sl - 4) * U * p, (sl - 11) * U * p);
  texto(kgT(c.kg), x + sl * U / 2, y + (sl - 7.5) * U, {tam: 5, col: SUAVE, al: 'center'});
  if (c.v) { const T = C[TONO_V[c.v]]; g.fillStyle = C.tinta; g.fillRect(x + (sl - 7) * U, y + 2 * U, 4 * U, 4 * U); g.fillStyle = T[1]; g.fillRect(x + (sl - 6) * U, y + 3 * U, 2 * U, 2 * U); }
  if (enMano) { g.fillStyle = C.tinta; g.fillRect(x + 2 * U, y + 2 * U, 5 * U, 5 * U); g.fillStyle = '#f4d2b4'; g.fillRect(x + 3 * U, y + 3 * U, 3 * U, 3 * U); g.fillStyle = '#fff1e2'; g.fillRect(x + 3 * U, y + 3 * U, U, U); }
}

// ----- lanzar, agitar y recoger -----
function barraFuerza(t) { // un tubito de papel junto al personaje: se llena, y arriba está lo verde
  const me = dep.meP(); if (!me) return;
  const [sx, sy] = dep.aPantalla(me.x + 14, me.y - 40), w = 12, h = 50, x = Math.round(sx), y = Math.round(sy), C = K(), bien = P.fuerza > 0.93;
  dibujarCaja(x, y, w, h, {r: 4}); const ix = x + 3 * U, iy = y + 3 * U, iw = 6 * U, ih = (h - 6) * U;
  g.fillStyle = C.huecoB; g.fillRect(ix, iy, iw, ih); g.fillStyle = '#e6d2a6'; g.fillRect(ix + U, iy + U, iw - U, ih - U);
  g.fillStyle = C.menta[1]; g.fillRect(ix + U, iy + U, iw - U, 4 * U); g.fillStyle = C.menta[0]; g.fillRect(ix + U, iy + U, iw - U, U);
  const n = 11, alto = (ih - U) / n, ll = P.fuerza * n; // por escalones, como los demás medidores del juego
  for (let i = 0; i < n; i++) { const a = Math.min(1, ll - i); if (a <= 0) break; const T = i >= n - 1 ? C.menta : i > n * 0.55 ? C.oro : C.durazno, hh = (alto - U) * a, yy = iy + ih - (i + 1) * alto + (alto - U) * (1 - a) + U * 0; g.fillStyle = T[2]; g.fillRect(ix + U, yy, iw - 2 * U, hh); g.fillStyle = T[1]; g.fillRect(ix + U, yy, iw - 2 * U, Math.max(0, hh - U)); }
  if (bien) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t / 45); g.strokeStyle = C.menta[1]; g.lineWidth = 2 * U; g.strokeRect(x - 2 * U, y - 2 * U, (w + 4) * U, (h + 4) * U); g.globalAlpha = 1; }
}
function dibujarAgitar(t) { // un botón redondo del juego, que se va gastando
  const b = P.botones[0]; if (!b) return; const C = K();
  const k = Math.min(1, (t - b.t0) / b.dura), pop = Math.min(1, (t - b.t0) / 130), salta = 1 - Math.pow(1 - pop, 3), d = 36, x = b.x - d * U / 2, y = b.y - d * U / 2 + (1 - salta) * 8 * U + (k > 0.65 ? Math.sin(t / 25) * U * 0.8 : 0), T = k > 0.65 ? C.durazno : C.oro;
  g.globalAlpha = salta; dibujarCaja(x, y, d, d, {relleno: T[1], rellenoL: T[0], labio: T[2], r: 14});
  texto('¡AGITA!', b.x, y + 10.5 * U, {tam: 8, al: 'center'});
  const w = 22 * U; g.fillStyle = C.tinta; g.fillRect(b.x - w / 2, y + 22 * U, w, 4 * U); g.fillStyle = C.crema; g.fillRect(b.x - w / 2 + U, y + 23 * U, Math.round((w - 2 * U) * (1 - k)), 2 * U);
  g.globalAlpha = 1;
  if (P.garra) pastilla(P.garra > 1 ? '¡Algo colosal!' : '¡Es de los grandes!', cv.width / 2, 26 * U + Math.sin(t / 40) * U * 0.5, P.garra > 1 ? 'oro' : 'durazno', 8);
}
// La silueta del que está peleando: no dice cuál es, solo su rareza (el color) y si es de los grandes.
const PECECITO = ['.....xx.......', '....xxxx....x.', '..xxxxxxxx.xx.', '.xxoxxxxxxxxx.', '.xxxxxxxxxxxx.', '..xxxxxxxx.xx.', '....xxxx....x.', '.....x........'];
function pececito(cx, cy, col, esc, flip) {
  const w = 14, h = 8, x0 = Math.round(cx - w * esc / 2), y0 = Math.round(cy - h * esc / 2), hay = (i, j) => (PECECITO[j]?.[i] || '.') !== '.';
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
    const c = hay(i, j), borde = !c && (hay(i - 1, j) || hay(i + 1, j) || hay(i, j - 1) || hay(i, j + 1)); if (!c && !borde) continue;
    g.fillStyle = borde || PECECITO[j][i] === 'o' ? K().tinta : j < 3 ? col[0] : j < 5 ? col[1] : col[2]; g.fillRect(x0 + (flip ? w - 1 - i : i) * esc, y0 + j * esc, esc, esc);
  }
}
function dibujarRecoger(t) { // el estanque en una caja: tu red verde, el que pelea y, abajo, cuánto falta para subirlo
  const W = cv.width, H = cv.height, d = P.dif || {ancho: 0.25}, C = K(), gr = P.garra || 0;
  const bw = Math.floor(Math.min(W * 0.86 / U, 250)), tiembla = gr ? Math.round(Math.sin(t / 28) * gr * 0.5) * U : 0, x = Math.round(W / 2 - bw * U / 2) + tiembla, y = Math.round(H - 58 * U);
  dibujarCaja(x, y, bw, 40, {r: 6});
  const ix = x + 6 * U, iy = y + 7 * U, iw = (bw - 12) * U, ih = 16 * U;
  g.fillStyle = C.tinta; g.fillRect(ix - U, iy - U, iw + 2 * U, ih + 2 * U); g.fillStyle = '#2f6496'; g.fillRect(ix, iy, iw, ih); g.fillStyle = '#24507e'; g.fillRect(ix, iy + ih * 0.55, iw, ih * 0.45);
  g.fillStyle = 'rgba(200,235,255,.4)'; for (let i = 0; i < 14; i++) { const px = ((azar(i) + t / 26000 * (1 + azar(i + 9))) % 1) * (iw - 7 * U); g.fillRect(Math.round(ix + px), Math.round(iy + (2 + Math.floor(azar(i + 30) * 12)) * U), (3 + i % 4) * U, U); }
  // tu franja
  const dentro = P.pez >= P.barra && P.pez <= P.barra + d.ancho, fx0 = Math.round(ix + P.barra * iw), fw = Math.round(d.ancho * iw), T = dentro ? C.menta : C.crema2 ? [C.crema, C.crema2, C.huecoB] : C.oro;
  g.fillStyle = C.tinta; g.fillRect(fx0 - U, iy - 2 * U, fw + 2 * U, ih + 4 * U); g.globalAlpha = 1; g.fillStyle = T[2]; g.fillRect(fx0, iy - U, fw, ih + 2 * U); g.fillStyle = T[1]; g.fillRect(fx0, iy - U, fw, ih); g.fillStyle = T[0]; g.fillRect(fx0, iy - U, fw, 2 * U);
  g.fillStyle = T[2]; for (const s of [3, fw / U - 5]) g.fillRect(Math.round(fx0 + s * U), iy + 4 * U, 2 * U, ih - 8 * U);
  // el que pelea
  const col = P.r ? C[TONO_R[P.r]] : ['#e4eaf2', '#b4c2d6', '#8292ae'], izq = P.pezObj < P.pez; if (Math.abs(P.pezObj - P.pez) > 0.02) P.mira = izq;
  pececito(ix + P.pez * iw + Math.sin(t / 60) * U * 0.6, iy + ih / 2, col, Math.max(1, Math.round(U * [0.8, 1.15, 1.5][gr])), !P.mira);
  // cuánto falta
  const py = y + 28 * U, pw = iw; g.fillStyle = C.tinta; g.fillRect(ix - U, py - U, pw + 2 * U, 6 * U); g.fillStyle = '#e6d2a6'; g.fillRect(ix, py, pw, 4 * U);
  const Tp = P.prog > 0.66 ? C.menta : P.prog > 0.25 ? C.oro : C.durazno, lw = Math.round(pw * P.prog); g.fillStyle = Tp[2]; g.fillRect(ix, py, lw, 4 * U); g.fillStyle = Tp[1]; g.fillRect(ix, py, lw, 3 * U); g.fillStyle = Tp[0]; g.fillRect(ix, py, lw, U);
  if (P.fase === 'subiendo') pastilla('¡Ya sube!', W / 2, y - 19 * U, 'menta', 8);
  else if (gr && t - P.t0 < 2600) pastilla(gr > 1 ? '¡Es colosal! No lo sueltes' : '¡Es gigante! Aguanta', W / 2, y - 19 * U, gr > 1 ? 'oro' : 'durazno', 8);
  else if ((P.datos?.total || 0) < 3 && t - P.t0 < 3600) pastilla('Mantén: derecha · Suelta: izquierda', W / 2, y - 19 * U, 'crema', 7);
  if (gr && P.fase === 'recoger' && Math.random() < 0.05 * gr) chapuzonBoya(); // en el estanque también se nota
}
function dibujarEscapo(t) {
  const k = Math.min(1, (t - P.t0) / 220), e = ESPIRITU[P.escapo], W = cv.width, H = cv.height, s = e ? (e.r >= 2 ? 'Se fue… y brillaba raro.' : 'Se fue…') : P.aviso || 'Se fue…', w = Math.max(96, Math.ceil(ancho(s, 8) / U) + 24);
  g.globalAlpha = k; const x = W / 2 - w * U / 2, y = H * 0.36 + (1 - k) * 8 * U; dibujarCaja(x, y, w, e ? 62 : 24, {r: 5});
  if (e) retratoPez({k: e.k, tam: 'normal'}, x + 6 * U, y + 6 * U, w - 12, 36, t, {sil: true});
  texto(s, W / 2, y + (e ? 46 : 7) * U, {tam: 8, al: 'center'}); g.globalAlpha = 1; if (t - P.t0 > 2200) P.fase = 'listo';
}
// ----- la captura: su ficha -----
function dibujarCarta(t) {
  const m = P.carta, e = ESPIRITU[m.k]; if (!e) return;
  const W = cv.width, H = cv.height, U0 = U, k = Math.min(1, (t - P.t0) / 380), sube = 1 - Math.pow(1 - k, 3), C = K(), pw = 176;
  const frase = partir(e.txt, (pw - 20) * U, 6).slice(0, 2), ph = 134 + frase.length * 8; U = Math.max(2, Math.min(U0, Math.floor((H - 8 * U0) / ph), Math.floor((W - 8 * U0) / pw)));
  const x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2 + (1 - sube) * 26 * U), especial = e.r >= 2 || m.v || m.tam === 'gigante' || m.tam === 'colosal';
  g.fillStyle = `rgba(20,12,24,${0.42 * k})`; g.fillRect(0, 0, W, H);
  if (especial && G.px) { const f = Math.floor((t - P.t0) / 75); if (f < 8) fx(g, 'estallido', f, W / 2, y + 40 * U, {esc: Math.round(U * 4.2)}); }
  g.globalAlpha = Math.min(1, k * 2); dibujarCaja(x, y, pw, ph, {r: 6});
  retratoPez({k: m.k, v: m.v, tam: m.tam, kg: m.kg}, x + 7 * U, y + 7 * U, pw - 14, 66, t);
  if (m.nuevo || m.varNueva || m.record) pastilla(m.nuevo ? `¡Nuevo! ${m.n} de ${m.de}` : m.varNueva ? '¡Variante nueva!' : '¡Tu récord!', x + pw * U / 2, y - 7 * U + Math.sin(t / 260) * U, m.nuevo ? 'menta' : 'oro', 7);
  texto(e.n, x + 9 * U, y + 78 * U, {tam: cabe(e.n, (pw - 66) * U, 10)}); texto(kgT(m.kg), x + (pw - 9) * U, y + 78 * U, {tam: 10, al: 'right', col: '#5aa985'});
  etiquetas(etqPez(m), x + 9 * U, y + 91 * U, (pw - 60) * U); texto(m.lleno ? '' : `vale ${m.valor}`, x + (pw - 9) * U, y + 92.5 * U, {tam: 7, al: 'right', col: SUAVE});
  frase.forEach((l, i) => texto(l, x + 9 * U, y + (106 + i * 8) * U, {tam: 6, col: SUAVE}));
  if (m.lleno) texto('No te caben más: volvió al agua', x + 9 * U, y + (ph - 14) * U, {tam: 6, col: C.durazno[2]});
  if (k >= 1) {
    const by = y + (ph - 21) * U, seg = () => { P.fase = 'listo'; P.carta = null; dep.sonar('click', {vol: 0.4}); };
    const w2 = (Math.ceil(ancho('Seguir', 7) / U) + 12) * U; boton('Seguir', x + (pw - 8) * U - w2, by, 'menta', seg);
    if (m.enCesta) boton('Sostenerlo', x + 8 * U, by, 'cielo', () => { dep.send({t: 'pesca', a: 'sostener', id: m.id}); P.carta = null; P.fase = 'listo'; cerrar(); });
    zonas.push({x, y, w: pw * U, h: ph * U, fn: () => {}}); // tocar la ficha no la cierra; tocar afuera, sí
  }
  g.globalAlpha = 1; U = U0;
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
// El puesto de La del velo, en el papel del juego: su retrato detrás del mostrador, lo que dice y tu pecera para vender.
let retrato = null;
function dibujarRetrato(x, y, esc, t) { // el mismo dibujo del puesto, recortado alrededor de ella
  retrato ||= document.createElement('canvas'); retrato.width = 26; retrato.height = 24;
  const c = retrato.getContext('2d'); c.clearRect(0, 0, 26, 24); c.imageSmoothingEnabled = false;
  c.save(); c.translate(-(PESCADERA.x - 14), -(PESCADERA.y - 39)); pescadera(c, t); c.restore();
  g.drawImage(retrato, 0, 0, 26, 24, Math.round(x), Math.round(y), 26 * esc, 24 * esc);
}
function dibujarTienda(t) {
  const W = cv.width, H = cv.height, d = P.datos || {cesta: [], mano: null}, cesta = d.cesta || [], C = K();
  g.fillStyle = 'rgba(20,12,24,.55)'; g.fillRect(0, 0, W, H);
  const U0 = U, sl = 24, gap = 2, cols = W / H > 1.2 ? 8 : 6, pw = 16 + cols * (sl + gap) - gap, filas = Math.ceil(CESTA / cols), ph0 = 66 + filas * (sl + gap) + 30;
  U = Math.max(2, Math.min(U0 + 1, Math.floor(H / (ph0 + 10)), Math.floor(W / (pw + 10)))); // su propio tamaño: que quepa entera
  const ph = Math.min(Math.floor(H / U) - 4, ph0), x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2);
  dibujarCaja(x, y, pw, ph, {r: 6});
  // arriba: ella y lo que dice
  dibujarCaja(x + 8 * U, y + 8 * U, 54, 50, {relleno: '#2a1c30', labio: '#160e1c', r: 4});
  dibujarRetrato(x + 9 * U, y + 9 * U, 2 * U, t);
  const nx = x + 68 * U; pastilla(PESCADERA_NOMBRE, nx + (ancho(PESCADERA_NOMBRE, 7) / U + 10) * U / 2, y + 8 * U, 'lila', 7);
  const linea = P.dice || DICE.hola[0], n = Math.max(0, Math.floor((performance.now() - (P.diceT || 0)) / 28));
  partir(linea.slice(0, n), (pw - 77) * U, 7).slice(0, 3).forEach((l, i) => texto(l, nx, y + (24 + i * 9) * U, {tam: 7}));
  texto(`${cesta.length}/${CESTA}`, x + (pw - 9) * U, y + 55 * U, {tam: 6, col: C.huecoB, al: 'right'});
  // la pecera
  const gx = x + 8 * U, gy = y + 64 * U, pie = 30;
  for (let i = 0; i < CESTA; i++) {
    const sx = gx + (i % cols) * (sl + gap) * U, sy = gy + Math.floor(i / cols) * (sl + gap) * U; if (sy + sl * U > y + (ph - pie) * U) break;
    const c = cesta[i], sel = c && P.sel === c.id;
    casillaPez(c, sx, sy, sl, sel, t, c && d.mano === c.id); if (!c) continue;
    zonas.push({x: sx, y: sy, w: sl * U, h: sl * U, fn: () => { P.sel = P.sel === c.id ? null : c.id; dep.sonar('click', {vol: 0.4}); }});
  }
  if (!cesta.length) texto('No traes nada para vender.', x + pw * U / 2, gy + 9 * U, {tam: 7, col: C.huecoB, al: 'center'});
  // abajo: el elegido y los botones
  const py = y + (ph - pie + 4) * U, c = cesta.find((z) => z.id === P.sel), e = c && ESPIRITU[c.k];
  if (c && e) {
    const w = ((Math.ceil(ancho(`Vender · ${c.valor}`, 7) / U) + Math.ceil(ancho(`Tasar · ${costoTasar(e)}`, 7) / U)) + 38) * U; texto(e.n, x + 9 * U, py, {tam: cabe(e.n, pw * U - w - 6 * U, 7)}); texto(`${kgT(c.kg)} · vale ${c.valor}`, x + 9 * U, py + 9 * U, {tam: 6, col: C.huecoB});
  } else { const queda = Math.max(0, PESCA_DIA_C - (d.hoy || 0)); texto(`Hoy le quedan ${queda} monedas`, x + 9 * U, py + 4 * U, {tam: 6, col: C.huecoB}); }
  let bx = x + (pw - 8) * U; const by = py + 2 * U, der = (s2, tono, fn) => { const w = (Math.ceil(ancho(s2, 7) / U) + 12) * U; bx -= w; boton(s2, bx, by, tono, fn); bx -= 3 * U; };
  const total = cesta.reduce((k, z) => k + z.valor, 0), queda = Math.max(0, PESCA_DIA_C - (d.hoy || 0));
  if (c) { der(`Vender · ${c.valor}`, 'oro', () => { P.vendiendo = [c]; dep.send({t: 'pesca', a: 'vender', ids: [c.id]}); }); der(`Tasar · ${costoTasar(e)}`, 'lila', () => { if (P.tasado && performance.now() - P.tasado.t0 < 1500) return; dep.send({t: 'pesca', a: 'tasar', id: c.id}); }); }
  else if (cesta.length) der(`Vender todo · ${Math.min(total, queda)}`, 'oro', () => { P.vendiendo = [...cesta]; dep.send({t: 'pesca', a: 'vender', todo: true}); });
  boton('×', x + (pw - 14) * U, y - 7 * U, 'durazno', cerrar, 9);
  dibujarTasacion(t, x, y, pw * U, ph * U);
  U = U0;
}
// La tasación: el espíritu tiembla detrás del velo un momento y después se ve qué cambió.
function dibujarTasacion(t, x, y, pw, ph) {
  const z = P.tasado; if (!z) return; const e = ESPIRITU[z.k]; if (!e) return;
  const k = (performance.now() - z.t0) / 1000; if (k > 4.2) { P.tasado = null; return; }
  const w = 170, h = 100, bx = Math.round(x + pw / 2 - w * U / 2), by = Math.round(y + ph / 2 - h * U / 2), cx = bx + w * U / 2, revela = k > 0.9, C = K();
  g.globalAlpha = Math.max(0, Math.min(1, k * 4, (4.2 - k) * 2)); dibujarCaja(bx, by, w, h, {r: 6, labio: C.lila[2]});
  if (!revela) { const n = Math.floor(k * 12) % 2 ? z.antes : z.despues; ventana(bx + 7 * U, by + 7 * U, w - 14, 52, t, HALO.sombria); pezEn(z.k, n.v, Math.floor(t / 90), cx + Math.sin(k * 60) * 2 * U, by + 33 * U, 70 * U, 38 * U, {sil: Math.floor(k * 9) % 2 === 0}); texto('La del velo lo está mirando…', cx, by + 70 * U, {tam: 7, al: 'center', col: C.lila[2]}); }
  else {
    const mejor = z.despues.valor > z.antes.valor, peor = z.despues.valor < z.antes.valor, tono = mejor ? 'menta' : peor ? 'durazno' : 'crema'; retratoPez({k: z.k, v: z.despues.v, tam: z.despues.tam, kg: z.despues.kg}, bx + 7 * U, by + 7 * U, w - 14, 52, t);
    pastilla(z.record ? '¡Tu récord!' : mejor ? 'Salió mejor' : peor ? 'Salió peor' : 'Quedó igual', cx, by - 7 * U, z.record ? 'oro' : tono, 7);
    texto(`${kgT(z.antes.kg)} > ${kgT(z.despues.kg)}`, bx + 9 * U, by + 64 * U, {tam: 8}); texto(`vale ${z.despues.valor}`, bx + (w - 9) * U, by + 64 * U, {tam: 8, al: 'right', col: C.oro[2]}); etiquetas(etqPez({k: z.k, ...z.despues}), bx + 9 * U, by + 77 * U, (w - 18) * U);
  }
  g.globalAlpha = 1;
}
function partir(s, max, tam) { const p = s.split(' '), out = []; let l = ''; for (const w of p) { const c = l ? l + ' ' + w : w; if (ancho(c, tam) > max && l) { out.push(l); l = w; } else l = c; } if (l) out.push(l); return out; }
// ----- el libro de pesca: lo que llevas, el álbum y las cañas, en tres pestañas -----
const HOJAS = [['peces', 'Mis peces', 'cielo'], ['album', 'Álbum', 'menta'], ['canas', 'Cañas', 'oro']];
const CORTO = {estanque: 'Estanque', fragua: 'Fragua', lluvia: 'Lluvia', suenos: 'Sueños', luna: 'Luna'};
function dibujarLibro(t) {
  const W = cv.width, H = cv.height, U0 = U, C = K(), vert = W < H, d = P.datos || {album: {}, cesta: [], canas: ['bambu'], cana: 'bambu', mano: null}; if (P.panel === 'cesta') P.panel = 'peces';
  const iz = 156, der = 122, cab = 18, alto = 104, pw = vert ? iz + 16 : iz + der + 24, ph = vert ? cab + alto + 148 : cab + alto + 30;
  U = Math.max(2, Math.min(U0 + 1, Math.floor(H / (ph + 26)), Math.floor(W / (pw + (vert ? 4 : 14)))));
  const x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2 + 8 * U);
  g.fillStyle = 'rgba(20,12,24,.55)'; g.fillRect(0, 0, W, H);
  let px = x + 8 * U; const pest = HOJAS.map(([k, n, tono]) => { const w = Math.ceil(ancho(n, 8) / U) + 14, q = {k, n, tono, x: px, w}; px += (w + 2) * U; return q; });
  const pinta = (q) => { const on = P.panel === q.k; dibujarCaja(q.x, y - (on ? 15 : 12) * U, q.w, on ? 16 : 13, {relleno: on ? C.crema : C[q.tono][1], rellenoL: on ? C.crema : C[q.tono][0], labio: on ? C.crema : C[q.tono][2], r: 5}); texto(q.n, q.x + q.w * U / 2, y - (on ? 11 : 9) * U, {tam: 8, al: 'center'}); };
  pest.filter((q) => q.k !== P.panel).forEach(pinta); dibujarCaja(x, y, pw, ph, {r: 6});
  const on = pest.find((q) => q.k === P.panel); pinta(on); g.fillStyle = C.crema; g.fillRect(on.x + U, y - 2 * U, (on.w - 2) * U, 5 * U); // la pestaña abierta se une a la hoja
  for (const q of pest) zonas.push({x: q.x, y: y - 16 * U, w: q.w * U, h: 16 * U, fn: () => { if (P.panel !== q.k) { P.panel = q.k; P.confirma = null; dep.sonar('click', {vol: 0.4}); } }});
  const ax = x + 8 * U, ay = y + 8 * U, gy = y + cab * U, bx = vert ? ax : x + (iz + 16) * U, by = vert ? gy + (alto + 12) * U : ay, bw = vert ? iz : der, bh = vert ? 128 : ph - 16;
  if (!vert) { g.fillStyle = C.labio; g.fillRect(x + (iz + 11.5) * U, y + 9 * U, U, (ph - 18) * U); }
  (P.panel === 'album' ? hojaAlbum : P.panel === 'canas' ? hojaCanas : hojaPeces)(t, d, {ax, ay, gy, iz, alto, bx, by, bw, bh});
  boton('×', x + (pw - 14) * U, y - 7 * U, 'durazno', cerrarPanel, 9);
  U = U0;
}
const ORDEN = {nuevo: ['Los nuevos primero', (a, b) => b.id - a.id], peso: ['Los pesados primero', (a, b) => b.kg - a.kg], valor: ['Los valiosos primero', (a, b) => b.valor - a.valor]};
function hojaPeces(t, d, q) {
  const C = K(), lista = [...(d.cesta || [])].sort((ORDEN[P.orden] || ORDEN.nuevo)[1]), c = lista.find((z) => z.id === P.sel) || lista.find((z) => z.id === d.mano) || lista[0], cel = 26;
  texto(`Llevas ${lista.length} de ${CESTA}`, q.ax, q.ay - U, {tam: 7});
  if (lista.length > 1) { const s = (ORDEN[P.orden] || ORDEN.nuevo)[0], w = (Math.ceil(ancho(s, 6) / U) + 8) * U, xx = q.ax + q.iz * U - w; placaT(s, xx, q.ay - 2.5 * U, 'oro'); zonas.push({x: xx, y: q.ay - 4 * U, w, h: 14 * U, fn: () => { const l = Object.keys(ORDEN); P.orden = l[(l.indexOf(P.orden || 'nuevo') + 1) % l.length]; dep.sonar('click', {vol: 0.4}); }}); }
  for (let i = 0; i < CESTA; i++) {
    const z = lista[i], sx = q.ax + (i % 6) * cel * U, sy = q.gy + Math.floor(i / 6) * cel * U; casillaPez(z, sx, sy, cel - 2, z && z === c, t, z && z.id === d.mano);
    if (z) zonas.push({x: sx, y: sy, w: cel * U, h: cel * U, fn: () => { P.sel = z.id; P.confirma = null; dep.sonar('click', {vol: 0.4}); }});
  }
  if (!c) { ventana(q.bx, q.by, q.bw, 52, t); ['Todavía no llevas ninguno.', 'Lánzate al muelle del estanque.'].forEach((l, i) => texto(l, q.bx, q.by + (60 + i * 9) * U, {tam: 7, col: SUAVE})); return; }
  const e = ESPIRITU[c.k]; retratoPez(c, q.bx, q.by, q.bw, 50, t);
  texto(e.n, q.bx, q.by + 55 * U, {tam: cabe(e.n, q.bw * U, 9)});
  let y = etiquetas(etqPez(c), q.bx, q.by + 67 * U, q.bw * U) + U;
  texto(kgT(c.kg), q.bx, y, {tam: 8, col: '#5aa985'}); texto(`vale ${c.valor}`, q.bx + q.bw * U, y, {tam: 8, al: 'right', col: C.oro[2]}); y += 11 * U;
  const fin = q.by + (q.bh - 18) * U; partir(e.txt, q.bw * U, 6).forEach((l, i) => { if (y + (i + 1) * 8 * U <= fin) texto(l, q.bx, y + i * 8 * U, {tam: 6, col: SUAVE}); });
  const mia = d.mano === c.id, b = boton(mia ? 'Guardar' : 'Sostener', q.bx, fin, mia ? 'oro' : 'menta', () => { dep.send({t: 'pesca', a: 'sostener', id: mia ? null : c.id}); dep.sonar('click', {vol: 0.4}); });
  const s = P.confirma === c.id ? '¿Seguro?' : 'Al agua', w = (Math.ceil(ancho(s, 7) / U) + 12) * U; boton(s, Math.max(b.x + b.w + 3 * U, q.bx + q.bw * U - w), fin, 'durazno', () => { if (P.confirma !== c.id) { P.confirma = c.id; return; } P.confirma = null; P.sel = null; dep.send({t: 'pesca', a: 'devolver', id: c.id}); dep.sonar('cuerda', {vol: 0.3}); });
}
function hojaAlbum(t, d, q) {
  const C = K(), c0 = ahora(Date.now()), fam = FAMILIAS.find((f) => f.k === P.fam) || FAMILIAS[0], lista = ESPIRITUS.filter((e) => e.fam === fam.k), cel = 26;
  let fx0 = q.ax, fy = q.ay - 2.5 * U; // las familias, con cuántos llevas de cada una
  for (const f of FAMILIAS) {
    const l = ESPIRITUS.filter((e) => e.fam === f.k), n = l.filter((e) => d.album[e.k]).length, on = f === fam, s = on ? `${CORTO[f.k]} ${n}/${l.length}` : CORTO[f.k], w = (Math.ceil(ancho(s, 5.5) / U) + 6) * U; if (fx0 + w > q.ax + q.iz * U + U) { fx0 = q.ax; fy += 13 * U; }
    placaT(s, fx0, fy, on ? 'menta' : 'crema', 5.5, 6); zonas.push({x: fx0, y: fy - U, w, h: 13 * U, fn: () => { P.fam = f.k; P.selE = null; dep.sonar('click', {vol: 0.4}); }}); fx0 += w + U;
  }
  const e = lista.find((z) => z.k === P.selE) || lista.find((z) => d.album[z.k]) || lista[0];
  lista.forEach((z, i) => {
    const sx = q.ax + (i % 6) * cel * U, sy = q.gy + Math.floor(i / 6) * cel * U, a = d.album[z.k], sel = z === e, s = cel - 2, n = (d.cesta || []).filter((k) => k.k === z.k).length;
    dibujarCaja(sx, sy, s, s, {relleno: sel ? '#fff1c4' : a ? C.hueco : '#e6d5b0', labio: a && z.r ? C[TONO_R[z.r]][2] : C.huecoD, r: 3, ...(sel ? {borde: C.oro[2]} : {})});
    pezEn(z.k, '', a && sel ? Math.floor(t / 150) : 0, sx + s * U / 2, sy + s * U / 2, (s - 5) * U, (s - 7) * U, {sil: !a, alfa: a ? 1 : 0.42});
    if (n) { g.fillStyle = C.tinta; g.fillRect(sx + (s - 10) * U, sy + (s - 9) * U, 9 * U, 7 * U); texto('x' + n, sx + (s - 5.5) * U, sy + (s - 8.6) * U, {tam: 5, al: 'center', col: '#fff7e2'}); }
    if (pica(z, c0)) boyita(sx + 5 * U, sy + 5 * U, t + i * 130);
    zonas.push({x: sx, y: sy, w: cel * U, h: cel * U, fn: () => { P.selE = z.k; dep.sonar('click', {vol: 0.4}); }});
  });
  const ly = q.gy + (Math.ceil(lista.length / 6) * cel + 2) * U; boyita(q.ax + 4 * U, ly + 4 * U, t); texto('pica ahora', q.ax + 9 * U, ly + 0.5 * U, {tam: 6, col: SUAVE}); g.fillStyle = C.tinta; g.fillRect(q.ax + 52 * U, ly + U, 9 * U, 7 * U); texto('x2', q.ax + 56.5 * U, ly + 1.4 * U, {tam: 5, al: 'center', col: '#fff7e2'}); texto('los que llevas', q.ax + 64 * U, ly + 0.5 * U, {tam: 6, col: SUAVE});
  // el elegido
  const a = d.album[e.k], llevas = (d.cesta || []).filter((k) => k.k === e.k), v = a?.v?.includes(P.verV) ? P.verV : '';
  retratoPez({k: e.k, v, tam: 'normal'}, q.bx, q.by, q.bw, 46, t, {sil: !a});
  const nom = a ? e.n : '¿Quién será?'; texto(nom, q.bx, q.by + 51 * U, {tam: cabe(nom, q.bw * U, 9)});
  let y = etiquetas([[RAREZAS[e.r].n, TONO_R[e.r]], ...(pica(e, c0) ? [['Pica ahora', 'menta']] : [])], q.bx, q.by + 63 * U, q.bw * U) + U;
  const L = a ? [`Atrapados: ${a.n}`, `Récord: ${kgT(a.max)}${tamanoDe(e, a.max) !== 'normal' ? ' · ' + TAMANO[tamanoDe(e, a.max)].n.toLowerCase() : ''}`] : []; for (const l of L) { texto(l, q.bx, y, {tam: 6.5}); y += 8.5 * U; }
  for (const l of partir(pista(e), q.bw * U, 6).slice(0, 2)) { texto(l, q.bx, y, {tam: 6, col: SUAVE}); y += 8 * U; }
  if (a) { // sus variantes: las que tienes se tocan para verlas arriba
    const vs = Object.keys(VARIANTES), s = 19, vy = q.by + (q.bh - s - 9) * U; vs.forEach((k, i) => {
      const sx = q.bx + i * (s + 3) * U, si = a.v?.includes(k); dibujarCaja(sx, vy, s, s, {relleno: v === k ? '#fff1c4' : si ? C[TONO_V[k]][0] : '#e6d5b0', labio: si ? C[TONO_V[k]][2] : C.huecoD, r: 3});
      pezEn(e.k, k, 0, sx + s * U / 2, vy + s * U / 2, (s - 5) * U, (s - 6) * U, {sil: !si, alfa: si ? 1 : 0.25}); if (si) zonas.push({x: sx, y: vy, w: (s + 2) * U, h: (s + 8) * U, fn: () => { P.verV = v === k ? '' : k; dep.sonar('click', {vol: 0.4}); }});
      texto(VARIANTES[k].n, sx + s * U / 2, vy + (s + 2) * U, {tam: 4.6, al: 'center', col: si ? C.tinta : C.huecoB});
    });
    if (llevas.length) { const w = (Math.ceil(ancho('Ver', 6) / U) + 8) * U, xx = q.bx + q.bw * U - w; placaT('Ver', xx, vy + 4 * U, 'cielo'); zonas.push({x: xx - 2 * U, y: vy, w: w + 4 * U, h: s * U, fn: () => { P.panel = 'peces'; P.sel = llevas[0].id; dep.sonar('click', {vol: 0.4}); }}); }
  }
}
function boyita(x, y, t) { const b = Math.round(Math.sin(t / 300)) * U * 0.5; g.fillStyle = K().tinta; g.fillRect(x - 2.5 * U, y - 2.5 * U + b, 5 * U, 6 * U); g.fillStyle = '#fff7e2'; g.fillRect(x - 1.5 * U, y - 1.5 * U + b, 3 * U, 2 * U); g.fillStyle = '#e8604a'; g.fillRect(x - 1.5 * U, y + 0.5 * U + b, 3 * U, 2 * U); }
function iconoC(k, x, y, lado, alfa = 1) { if (!G.ci) return; const j = Math.max(0, (G.cfM?.orden || CANAS.map((c) => c.k)).indexOf(k)), l = 80 * Math.max(1, Math.floor(lado / 80)), r = lado < 80 ? lado : l; g.save(); g.globalAlpha *= alfa; g.drawImage(G.ci, j * 80, 0, 80, 80, Math.round(x + (lado - r) / 2), Math.round(y + (lado - r) / 2), r, r); g.restore(); }
function hojaCanas(t, d, q) { // las diez cañas de Bruni, y qué hace mejor cada una
  const C = K(), cel = 31, c = CANA[P.selCana] || CANA[d.cana] || CANAS[0], usa = d.cana === c.k, tiene = d.canas.includes(c.k);
  texto(`Tienes ${d.canas.length} de ${CANAS.length}`, q.ax, q.ay - U, {tam: 7});
  CANAS.forEach((z, i) => {
    const sx = q.ax + (i % 5) * cel * U, sy = q.gy + Math.floor(i / 5) * cel * U, s = cel - 2, mia = d.canas.includes(z.k);
    dibujarCaja(sx, sy, s, s, {relleno: z === c ? '#fff1c4' : mia ? C.hueco : '#e6d5b0', labio: d.cana === z.k ? C.menta[2] : C.huecoD, r: 3, ...(z === c ? {borde: C.oro[2]} : {})});
    iconoC(z.k, sx + U, sy + U, (s - 2) * U, mia ? 1 : 0.6); if (!mia) texto(String(z.precio), sx + s * U / 2, sy + (s - 8) * U, {tam: 5.5, al: 'center'});
    if (d.cana === z.k) { g.fillStyle = C.tinta; g.fillRect(sx + 2 * U, sy + 2 * U, 5 * U, 5 * U); g.fillStyle = C.menta[1]; g.fillRect(sx + 3 * U, sy + 3 * U, 3 * U, 3 * U); }
    zonas.push({x: sx, y: sy, w: cel * U, h: cel * U, fn: () => { P.selCana = z.k; dep.sonar('click', {vol: 0.4}); }});
  });
  const M = {ancho: Math.max(...CANAS.map((z) => z.ancho)), suerte: Math.max(...CANAS.map((z) => z.suerte || 0))}, act = CANA[d.cana] || CANAS[0]; // medidores: la rayita oscura es la caña que usas
  [['Red ancha', c.ancho / M.ancho, act.ancho / M.ancho], ['Suerte', (c.suerte || 0) / M.suerte, (act.suerte || 0) / M.suerte]].forEach(([n, v, w], i) => { const yy = q.gy + (2 * cel + 7 + i * 13) * U, xx = q.ax + 46 * U, ww = (q.iz - 48) * U; texto(n, q.ax, yy, {tam: 7}); g.fillStyle = C.tinta; g.fillRect(xx - U, yy, ww + 2 * U, 8 * U); g.fillStyle = '#e6d2a6'; g.fillRect(xx, yy + U, ww, 6 * U); const T = v >= w ? C.menta : C.durazno; g.fillStyle = T[2]; g.fillRect(xx, yy + U, Math.round(ww * v), 6 * U); g.fillStyle = T[1]; g.fillRect(xx, yy + U, Math.round(ww * v), 4 * U); if (!usa) { g.fillStyle = C.tinta; g.fillRect(Math.round(xx + ww * w) - U, yy, U, 8 * U); } });
  ventana(q.bx, q.by, q.bw, 50, t); iconoC(c.k, q.bx + (q.bw / 2 - 23) * U, q.by + 2 * U, 46 * U);
  texto(c.n, q.bx, q.by + 55 * U, {tam: cabe(c.n, q.bw * U, 9)});
  const extra = [c.fam ? [`Atrae: ${CORTO[c.fam]}`, 'cielo'] : null, c.var ? ['Doble de variantes', 'oro'] : null, c.lento ? ['Va más lento', 'menta'] : null].filter(Boolean); let y = extra.length ? etiquetas(extra, q.bx, q.by + 67 * U, q.bw * U) + U : q.by + 68 * U;
  partir(c.txt, q.bw * U, 6.5).slice(0, 4).forEach((l) => { texto(l, q.bx, y, {tam: 6.5, col: SUAVE}); y += 8.5 * U; });
  const by = q.by + (q.bh - 18) * U; if (usa) placaT('La estás usando', q.bx, by + 2 * U, 'menta', 7); else boton(tiene ? 'Usar' : `Comprar · ${c.precio}`, q.bx, by, tiene ? 'cielo' : 'oro', () => dep.send({t: 'pesca', a: 'cana', k: c.k}));
}
// para las capturas de prueba (sin navegador)
export const _prueba = {P, cuadro: (t) => cuadro(t), medir: () => medir(), cv: () => cv, boya: (c, t0) => { BOYAS.set(dep.S.me, {b: boyaDe(P.fuerza), c, t0, cayo: 1}); }};
