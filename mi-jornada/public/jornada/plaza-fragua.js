// La Fragua del Portón: el dibujo de la zona (adornos con profundidad, fuego, humo, faroles, el estanque que respira y
// los espíritus que nadan en él) y la pesca, que se juega como en Fisch: lanzar (mantener y soltar), agitar (tocar los
// botones) y recoger (la barra). Arte de prototipo: jardín nocturno de CrossCode, como el claro de las adopciones.
// La interfaz usa el kit pixel de La Plaza (window.PX): papel crema, borde tinta, labio abajo y sombra corta.
import {DECOR, FAROLES, HORNO, CHIMENEA, ESTANQUE, MUELLE_RECT, TORII} from './plaza-fragua.mjs?v=1';
import {ESPIRITUS, ESPIRITU, RAREZAS, VARIANTES, CANAS, CANA, MUELLE, pista, boyaDe, ahora, pica} from './plaza-pesca.mjs?v=1';

let dep = null; // {S, send, Audio, sonar, toast, meP, aPantalla, dpr}
const G = {fr: null, frM: null, pe: null, peM: null};
const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let listo = null;
export function init(d) {
  dep = d;
  listo ||= Promise.all([cargar('./plaza/fragua.png?v=1'), fetch('./plaza/fragua.json?v=1').then((r) => r.json()).catch(() => null), cargar('./plaza/pesca.png?v=1'), fetch('./plaza/pesca.json?v=1').then((r) => r.json()).catch(() => null)])
    .then(([a, b, c, e]) => {
      G.fr = a; G.frM = b; G.pe = c; G.peM = e;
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
  sierpe_yunque: '255,140,60', ojo_estanque: '255,120,170', carpa_reina: '255,150,110'};

// ---------- un espíritu del pliego (cuadro de nado y variante) ----------
function espiritu(ctx, k, v, fr, x, y, {esc = 1, flip = false, alfa = 1, silueta = false} = {}) {
  if (!G.pe || !G.peM) return;
  const fi = G.peM.orden.indexOf(k); if (fi < 0) return;
  const vi = Math.max(0, G.peM.variantes.indexOf(v || '')), {cw, ch} = G.peM, sx = (vi * 4 + (fr & 3)) * cw, sy = fi * ch;
  ctx.save(); ctx.globalAlpha *= alfa; ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(silueta && G.sil ? G.sil : G.pe, sx, sy, cw, ch, Math.round(-cw * esc / 2), Math.round(-ch * esc / 2), cw * esc, ch * esc);
  ctx.restore();
}

// ---------- la zona: lo que va pegado al suelo ----------
const NADAN = []; // los que se ven nadar bajo el agua (cambian según lo que pica ahora)
let nadanAt = 0, saltoAt = 0, salto = null;
const ONDAS = [];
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
  // los espíritus bajo el agua (borrosos y azulados) y su luz
  for (const n of NADAN) {
    const p = posNadador(n, t), fr = Math.floor(t / 160 + n.ph * 3) % 4;
    ctx.globalAlpha = 0.55; espiritu(ctx, n.k, '', fr, p.x, p.y, {flip: p.flip});
    ctx.globalAlpha = 1;
  }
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
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate((k - 0.5) * (salto.dx > 0 ? 1.4 : -1.4)); espiritu(ctx, salto.k, '', Math.floor(t / 90) % 4, 0, 0, {flip: salto.dx < 0}); ctx.restore();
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
export function objetos(list, t) {
  if (!G.fr || !G.frM) return;
  for (const [k, x, y] of DECOR) { const m = G.frM[k]; if (m) list.push({y, fn: () => adorno(k, x, y, m, t)}); }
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
  for (const [x, y] of FAROLES) { const f = 0.85 + 0.15 * Math.sin(t / 130 + x); brilla(x, y - 42, 12 * f, '255,200,130', 0.25 + 0.35 * noche, 1); brilla(x, y - 6, 44 * f, '255,180,100', 0.06 + 0.22 * noche); }
  brilla(ESTANQUE.x, ESTANQUE.y, 110, '80,160,255', 0.05 + 0.12 * noche, 0.5);
  for (const n of NADAN) { const p = posNadador(n, t); brilla(p.x, p.y, 12, BRILLO[n.k] || '200,220,255', 0.12 + 0.3 * noche, 0.6); }
  brilla(TORII.x, TORII.y - 70, 90, '120,160,255', 0.05 + 0.08 * noche, 1);
  // la boya de quien pesca (la tuya y las de los demás) brilla un poquito
  for (const [, b] of BOYAS) if (b.b) brilla(b.b[0], b.b[1], 8, '255,120,120', 0.15 + 0.25 * noche, 0.6);
  if (noche > 0.25) for (let i = 0; i < 16; i++) { // luciérnagas
    const x = 40 + azar(i) * 560 + Math.sin(t / (1400 + i * 90) + i) * 14, y = 170 + azar(i + 20) * 190 + Math.cos(t / (1100 + i * 70) + i) * 9;
    const a = (Math.sin(t / 500 + i * 2) + 1) / 2 * noche; ctx.fillStyle = `rgba(220,255,160,${a})`; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); brilla(x, y, 5, '200,255,140', a * 0.35, 1);
  }
  ctx.restore();
}

// ---------- música de la zona ----------
export const M_FRAGUA = './plaza/m-fragua.mp3?v=1';
export function musica(Audio, map, puede, plaza) {
  const src = Audio.music?.getAttribute('src');
  if (map === 'fragua') { if (puede && src !== M_FRAGUA) Audio.tema(M_FRAGUA); }
  else if (src === M_FRAGUA) Audio.tema(plaza);
}

// ---------- quienes pescan: la caña, el hilo y la boya (se ve en el mundo, para todos) ----------
const BOYAS = new Map(); // id → {b: [x, y] | null, pica: t, tira: bool}
export function ve(m) { // otro jugador lanzó o terminó
  if (m.b) BOYAS.set(m.id, {b: m.b, t0: performance.now()});
  else { const v = BOYAS.get(m.id); BOYAS.delete(m.id); if (m.k && v?.b) { salto = {k: m.k, x: v.b[0], y: v.b[1], dx: 10, t0: performance.now()}; } }
}
export function cana(ctx, p, t) {
  const v = BOYAS.get(p.id); if (!v) return;
  if (Math.hypot(p.x - MUELLE.x, p.y - MUELLE.y) > MUELLE.r + 4) { BOYAS.delete(p.id); return; }
  const tira = v.tira, mano = [p.x - 4, p.y - 10], punta = tira ? [p.x - 13, p.y - 21] : [p.x - 15, p.y - 27];
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mano[0] + 0.5, mano[1] + 0.5); ctx.quadraticCurveTo(p.x - 10, p.y - 22, punta[0] + 0.5, punta[1] + 0.5); ctx.stroke();
  ctx.fillStyle = '#c9a26b'; ctx.fillRect(Math.round(punta[0]), Math.round(punta[1]), 1, 1);
  const b = v.vuela ? v.vuela(t) : v.b; if (!b) return;
  const hunde = v.pica && t - v.pica < 900 ? 2 : 0, bob = Math.round(Math.sin(t / 420) * 0.6);
  ctx.strokeStyle = 'rgba(235,235,250,.75)'; ctx.beginPath(); ctx.moveTo(punta[0] + 0.5, punta[1] + 0.5);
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
const P = {abierto: false, fase: 'listo', t0: 0, fuerza: 0, sube: true, dif: null, r: 0, espera: 0, botones: [], hechos: 0,
  barra: 0.4, velB: 0, pez: 0.5, pezV: 0, pezObj: 0.5, pezCambio: 0, prog: 0.25, carta: null, aviso: null, avisoT: 0, panel: null, sel: null, datos: null, apretado: false};
let cv = null, g = null, U = 3, raf = 0;
const K = () => window.PX?.C || {tinta: '#4a3226', crema: '#fff7e2', crema2: '#f6e8c8', labio: '#ecd6aa', hueco: '#f2e2bf', huecoD: '#dcc394', huecoL: '#fffaea', huecoB: '#b99467', oro: TONO.oro, durazno: TONO.durazno, menta: TONO.menta, cielo: TONO.cielo, lila: TONO.lila};
export const abierto = () => P.abierto;
export function abrir() {
  if (P.abierto || !dep) return;
  P.abierto = true; P.fase = 'listo'; P.panel = null; P.carta = null;
  if (!cv) {
    cv = document.createElement('canvas'); cv.className = 'pesca-ui';
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;touch-action:none;-webkit-user-select:none;user-select:none';
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); apretar(e.clientX, e.clientY); });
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
  if (m.a === 'album' || m.a === 'cana') { P.datos = {album: m.album || {}, canas: m.canas || ['bambu'], cana: m.cana || 'bambu', total: m.total || 0, hoy: m.hoy ?? P.datos?.hoy ?? 0}; if (m.a === 'cana') { dep.sonar('brillo'); avisar('Ahora pescas con la ' + CANA[m.cana].n.toLowerCase() + '.'); } return; }
  if (!P.abierto) return;
  if (m.a === 'nada') { P.fase = 'listo'; BOYAS.delete(dep.S.me); avisar('Acércate a la punta del muelle.'); return; }
  if (m.a === 'lanzado') { P.dif = m.dif; P.r = m.r || 0; P.espera = m.espera; P.tEspera = performance.now(); if (P.fase === 'lanzando') P.listoEspera = true; else { P.fase = 'esperando'; P.t0 = performance.now(); } return; }
  if (m.a === 'captura') {
    P.fase = 'captura'; P.t0 = performance.now(); P.carta = m; BOYAS.delete(dep.S.me);
    const e = ESPIRITU[m.k], son = ['comun', 'comun', 'raro', 'epico', 'legendario'][e?.r || 0];
    dep.sonar(son, {vol: 0.8}); if (m.monedas) setTimeout(() => dep.sonar('moneda', {vol: 0.6}), 500);
    const me = dep.meP(); if (me) salto = {k: m.k, x: boyaDe(P.fuerza)[0], y: boyaDe(P.fuerza)[1], dx: me.x - boyaDe(P.fuerza)[0], t0: performance.now(), mio: 1};
    if (P.datos) { const a = P.datos.album[m.k] || {n: 0, max: 0, v: []}; P.datos.album[m.k] = {n: a.n + 1, max: Math.max(a.max, m.kg), v: m.v ? [...new Set([...a.v, m.v])] : a.v}; P.datos.hoy = (P.datos.hoy || 0) + (m.monedas || 0); }
    return;
  }
  if (m.a === 'escapo') { if (P.fase === 'captura') return; P.fase = 'escapo'; P.t0 = performance.now(); P.escapo = m.k; BOYAS.delete(dep.S.me); dep.sonar('error', {vol: 0.4}); }
}
function avisar(txt) { P.aviso = txt; P.avisoT = performance.now(); }

// ----- entrada -----
function apretar(cx, cy) {
  P.apretado = true;
  const t = performance.now(), x = cx == null ? null : cx * (cv.width / innerWidth), y = cy == null ? null : cy * (cv.height / innerHeight);
  if (x != null) for (const b of zonas) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
  if (P.panel) return; // con el álbum o las cañas abiertos, tocar afuera no lanza
  if (P.fase === 'listo') { const me = dep.meP(); if (!me || Math.hypot(me.x - MUELLE.x, me.y - MUELLE.y) > MUELLE.r) { avisar('Acércate a la punta del muelle.'); return; } P.fase = 'cargando'; P.fuerza = 0; P.sube = true; P.t0 = t; me.flip = true; return; }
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
  const b = boyaDe(P.fuerza), de = me ? [me.x - 15, me.y - 27] : b, t0 = performance.now();
  const v = {b, vuela: (t) => { const k = Math.min(1, (t - t0) / 520); if (k >= 1 && !v.cayo) { v.cayo = 1; v.vuela = null; ONDAS.push({x: b[0], y: b[1], t0: t, r: 6}); chapuzon(b[0], b[1], 4); } return [de[0] + (b[0] - de[0]) * k, de[1] + (b[1] - de[1]) * k - Math.sin(k * Math.PI) * 26]; }};
  BOYAS.set(dep.S.me, v);
  dep.sonar('lanzar', {vol: 0.6}); dep.send({t: 'pesca', a: 'lanzar', fuerza: Math.round(P.fuerza * 100) / 100});
  if (P.fuerza > 0.94) avisar('¡Lanzamiento perfecto!');
}
function empezarRecoger(t) {
  P.fase = 'recoger'; P.t0 = t; P.barra = 0.5 - P.dif.ancho / 2; P.velB = 0; P.pez = 0.5; P.pezObj = 0.5; P.pezCambio = t; P.prog = 0.28;
  const v = BOYAS.get(dep.S.me); if (v) v.tira = true;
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
function chapuzonBoya() { const b = boyaDe(P.fuerza); ONDAS.push({x: b[0], y: b[1], t0: performance.now(), r: 8}); chapuzon(b[0], b[1], 6); }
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
  boton('×', W - 22 * U, 8 * U, 'durazno', cerrar, 9);
  if (P.fase === 'listo' && !P.panel) {
    boton('Álbum', 8 * U, H - 26 * U, 'cielo', () => { P.panel = 'album'; P.sel = null; dep.sonar('abrir', {vol: 0.4}); });
    boton('Cañas', 48 * U, H - 26 * U, 'menta', () => { P.panel = 'canas'; dep.sonar('abrir', {vol: 0.4}); });
    const me = dep.meP(), cerca = me && Math.hypot(me.x - MUELLE.x, me.y - MUELLE.y) <= MUELLE.r;
    pastilla(cerca ? 'Mantén apretado y suelta para lanzar' : 'Camina hasta la punta del muelle', W / 2, H - 30 * U, 'crema');
    if (P.datos) { const n = Object.keys(P.datos.album).length; texto(`${n} de ${ESPIRITUS.length} en el álbum · ${CANA[P.datos.cana]?.n || ''}`, 10 * U, 10 * U, {tam: 7, col: '#fff7e2'}); }
  }
  if (P.fase === 'cargando') barraFuerza(t);
  if (P.fase === 'lanzando' || P.fase === 'esperando') pastilla(P.fase === 'esperando' ? 'Espera a que pique…' : '¡Allá va!', W / 2, H - 30 * U, 'cielo');
  if (P.fase === 'agitar') dibujarAgitar(t);
  if (P.fase === 'recoger' || P.fase === 'subiendo') dibujarRecoger(t);
  if (P.fase === 'captura' && P.carta) dibujarCarta(t);
  if (P.fase === 'escapo') {
    const k = Math.min(1, (t - P.t0) / 300), e = ESPIRITU[P.escapo];
    g.globalAlpha = k; pastilla(e ? (e.r >= 2 ? 'Se fue… y brillaba de una forma rara.' : 'Se fue…') : P.aviso || 'Se fue…', W / 2, H * 0.4, 'durazno', 8);
    if (e) espiritu(g, e.k, '', 0, W / 2, H * 0.4 - 22 * U, {esc: U * 2, silueta: true, alfa: 0.6});
    g.globalAlpha = 1; if (t - P.t0 > 2200) P.fase = 'listo';
  }
  if (P.panel === 'album') dibujarAlbum(t);
  if (P.panel === 'canas') dibujarCanas(t);
  // avisos chicos arriba
  if (P.aviso && t - P.avisoT < 2200 && P.fase !== 'escapo') { g.globalAlpha = Math.min(1, (2200 - (t - P.avisoT)) / 300); pastilla(P.aviso, W / 2, 30 * U, 'oro', 7); g.globalAlpha = 1; }
  // chispitas de los botones de agitar
  for (let i = CHISPAS.length - 1; i >= 0; i--) { const c = CHISPAS[i], k = (t - c.t0) / 400; if (k > 1) { CHISPAS.splice(i, 1); continue; } g.fillStyle = k < 0.5 ? '#fff6c4' : '#f7c548'; g.fillRect(Math.round(c.x + c.vx * k * 20), Math.round(c.y + c.vy * k * 20), U, U); }
}
function barraFuerza(t) {
  const me = dep.meP(); if (!me) return;
  const [sx, sy] = dep.aPantalla(me.x + 14, me.y - 40), h = 44, w = 10;
  const r = dibujarCaja(sx, sy, w, h, {r: 4, hueco: true, relleno: K().hueco});
  const alto = Math.round((h - 6) * P.fuerza), perf = P.fuerza > 0.94;
  for (let i = 0; i < alto; i++) { const k = i / (h - 6); g.fillStyle = k > 0.94 ? '#ffffff' : k > 0.7 ? K().durazno[1] : k > 0.4 ? K().oro[1] : K().menta[1]; g.fillRect(r.x + 3 * U, r.y + (h - 3 - i) * U, (w - 6) * U, U); }
  g.fillStyle = K().tinta; g.fillRect(r.x + 2 * U, r.y + Math.round((h - 3 - (h - 6) * 0.94)) * U, (w - 4) * U, U); // la marca del lanzamiento perfecto
  if (perf) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t / 60); texto('¡!', r.x + r.w / 2, r.y - 10 * U, {tam: 8, col: '#fff6c4', al: 'center'}); g.globalAlpha = 1; }
}
function dibujarAgitar(t) {
  const b = P.botones[0]; if (!b) return;
  const k = Math.min(1, (t - b.t0) / b.dura), pop = Math.min(1, (t - b.t0) / 120), r = b.r * (0.6 + 0.4 * pop);
  // el anillo que se cierra (cuánto tiempo queda)
  g.strokeStyle = k > 0.7 ? K().durazno[2] : '#fff7e2'; g.lineWidth = U; g.beginPath(); g.arc(b.x, b.y, r + 4 * U + (1 - k) * 10 * U, 0, 7); g.stroke();
  // botón redondo del kit
  g.fillStyle = 'rgba(58,36,26,.35)'; g.beginPath(); g.arc(b.x, b.y + 2 * U, r, 0, 7); g.fill();
  g.fillStyle = K().tinta; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill();
  g.fillStyle = K().durazno[2]; g.beginPath(); g.arc(b.x, b.y, r - U, 0, 7); g.fill();
  g.fillStyle = K().durazno[1]; g.beginPath(); g.arc(b.x, b.y - U, r - 2 * U, 0, 7); g.fill();
  g.fillStyle = K().durazno[0]; g.fillRect(b.x - r * 0.45, b.y - r * 0.62, r * 0.35, U);
  texto('¡Agita!', b.x, b.y - U, {tam: 8, al: 'center', base: 'middle'});
  pastilla(`Toca los botones · ${P.hechos} de ${P.hechos + P.botones.length}`, cv.width / 2, cv.height - 30 * U, 'durazno');
}
function dibujarRecoger(t) {
  const W = cv.width, H = cv.height, bw = Math.min(220, Math.floor(W / U) - 24), bx = Math.round(W / 2 - bw * U / 2), by = H - 46 * U, d = P.dif || {ancho: 0.25};
  dibujarCaja(bx, by, bw, 24, {r: 5});
  const ix = bx + 4 * U, iw = (bw - 8) * U, iy = by + 4 * U, ih = 11 * U;
  g.fillStyle = K().huecoD; g.fillRect(ix, iy, iw, ih); g.fillStyle = K().huecoB; g.fillRect(ix, iy, iw, U);
  // tu franja
  const fx = ix + Math.round(P.barra * iw / U) * U, fw = Math.round(d.ancho * iw / U) * U, dentro = P.pez >= P.barra && P.pez <= P.barra + d.ancho;
  g.fillStyle = dentro ? '#fffaea' : '#fff1d6'; g.fillRect(fx, iy, fw, ih); g.fillStyle = '#ffffff'; g.fillRect(fx, iy, fw, U);
  g.fillStyle = K().tinta; g.fillRect(fx, iy, U, ih); g.fillRect(fx + fw - U, iy, U, ih);
  // el espíritu en la barra (su silueta, para no adelantar quién es; los raros brillan de su color)
  const px = ix + P.pez * iw, col = [null, K().menta[1], K().cielo[1], K().lila[1], K().oro[1]][P.r];
  if (col) { g.fillStyle = col; g.globalAlpha = 0.5 + 0.3 * Math.sin(t / 120); g.fillRect(px - 7 * U, iy + U, 14 * U, ih - 2 * U); g.globalAlpha = 1; }
  pezIcono(px, iy + ih / 2, t);
  // la línea de progreso
  const py = iy + ih + 2 * U; g.fillStyle = K().hueco; g.fillRect(ix, py, iw, 3 * U);
  g.fillStyle = P.prog > 0.7 ? K().menta[2] : P.prog > 0.3 ? K().oro[2] : K().durazno[2]; g.fillRect(ix, py, Math.round(P.prog * iw / U) * U, 3 * U);
  pastilla(P.fase === 'subiendo' ? '¡Ya sube!' : 'Mantén para ir a la derecha, suelta para volver', W / 2, by - 18 * U, 'cielo', 7);
}
function pezIcono(x, y, t) { // un pececito de tinta que se sacude
  const s = Math.round(U * 1.5), b = Math.round(Math.sin(t / 70) * 1) * s;
  g.fillStyle = K().tinta;
  g.fillRect(x - 4 * s, y - 2 * s + b, 7 * s, 4 * s); g.fillRect(x - 3 * s, y - 3 * s + b, 5 * s, 6 * s); g.fillRect(x - 7 * s, y - 3 * s + b, 2 * s, 6 * s); g.fillRect(x - 5 * s, y - s + b, s, 2 * s);
  g.fillStyle = '#fffaea'; g.fillRect(x + s, y - s + b, s, s);
}
function dibujarCarta(t) {
  const m = P.carta, e = ESPIRITU[m.k]; if (!e) return;
  const W = cv.width, H = cv.height, cw = Math.min(200, Math.floor(W / U) - 20), ch = 98, k = Math.min(1, (t - P.t0) / 380), ease = 1 - Math.pow(1 - k, 3);
  const x = Math.round(W / 2 - cw * U / 2), y = Math.round(H / 2 - ch * U / 2 + (1 - ease) * 40 * U);
  g.globalAlpha = Math.min(1, k * 2);
  // rayos detrás (los raros más)
  if (e.r >= 2) { g.save(); g.translate(W / 2, y + 30 * U); g.rotate(t / 2400); g.fillStyle = `rgba(255,236,170,${0.12 + 0.04 * e.r})`; for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(-10 * U, -140 * U); g.lineTo(10 * U, -140 * U); g.fill(); } g.restore(); }
  dibujarCaja(x, y, cw, ch, {r: 6, patron: '#fbefd2'});
  // la ventanita del espíritu
  const vx = x + 8 * U, vy = y + 8 * U, vw = 52, vh = 44;
  dibujarCaja(vx, vy, vw, vh, {r: 4, hueco: true, relleno: '#263a63', huecoD: '#1a2848', huecoL: '#3a5488'});
  const glow = BRILLO[e.k] || '255,255,255', cx = vx + vw * U / 2, cy = vy + vh * U / 2;
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 24 * U); gr.addColorStop(0, `rgba(${glow},.55)`); gr.addColorStop(1, `rgba(${glow},0)`); g.fillStyle = gr; g.fillRect(vx + U, vy + U, (vw - 2) * U, (vh - 2) * U);
  espiritu(g, e.k, m.v, Math.floor(t / 140) % 4, cx, cy + Math.sin(t / 300) * U, {esc: U * 1.4});
  // textos
  const tx = vx + (vw + 7) * U; let ty = y + 8 * U;
  texto(e.n, tx, ty, {tam: 10}); ty += 13 * U;
  const lineas = partir(e.txt, (x + cw * U - 8 * U) - tx, 7);
  for (const l of lineas) { texto(l, tx, ty, {tam: 7, col: '#8a6a52'}); ty += 9 * U; }
  // datos
  const fy = y + 58 * U;
  texto(`${String(m.kg).replace('.', ',')} kg${m.record ? ' · ¡récord!' : ''}`, x + 10 * U, fy, {tam: 8});
  let px = x + 10 * U; const ry = fy + 12 * U;
  const rar = RAREZAS[e.r]; px += pastillaIzq(rar.n, px, ry, rar.tono) + 4 * U;
  if (m.v) px += pastillaIzq(VARIANTES[m.v].n, px, ry, VARIANTES[m.v].tono) + 4 * U;
  texto(m.nuevo ? `¡Nuevo en el álbum! ${m.n} de ${m.de}` : m.varNueva ? '¡Variante nueva en el álbum!' : `Ya lo tenías. Van ${P.datos?.album?.[m.k]?.n || 1}.`, x + 10 * U, fy + 28 * U, {tam: 7, col: m.nuevo ? K().menta[2] : '#8a6a52'});
  const mon = m.monedas ? `+${m.monedas} monedas` : m.tope ? 'El estanque ya pagó lo de hoy' : '';
  if (mon) texto(mon, x + cw * U - 10 * U, fy, {tam: 8, al: 'right', col: m.monedas ? K().oro[2] : '#8a6a52'});
  if (t - P.t0 > 900) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t / 300); texto('Toca para seguir', W / 2, y + ch * U + 6 * U, {tam: 7, col: '#fff7e2', al: 'center'}); }
  g.globalAlpha = 1;
}
function pastillaIzq(s, x, y, tono) { const w = Math.ceil(ancho(s, 7) / U) + 10; dibujarCaja(x, y, w, 14, {relleno: K()[tono]?.[1] || K().crema, labio: K()[tono]?.[2] || K().labio, r: 4}); texto(s, x + w * U / 2, y + 2.5 * U, {tam: 7, al: 'center'}); return w * U; }
function partir(s, max, tam) { const p = s.split(' '), out = []; let l = ''; for (const w of p) { const c = l ? l + ' ' + w : w; if (ancho(c, tam) > max && l) { out.push(l); l = w; } else l = c; } if (l) out.push(l); return out; }

function dibujarAlbum(t) {
  const W = cv.width, H = cv.height, d = P.datos || {album: {}}, cols = 5, cel = Math.max(20, Math.min(34, Math.floor((H / U - 74) / 4))), pw = Math.max(cols * cel + 16, 190), ph = 4 * cel + 58;
  const x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2);
  g.fillStyle = 'rgba(10,12,24,.55)'; g.fillRect(0, 0, W, H);
  dibujarCaja(x, y, pw, ph, {r: 6, patron: '#fbefd2'});
  texto('Álbum del estanque', x + 9 * U, y + 7 * U, {tam: 10});
  texto(`${Object.keys(d.album).length} de ${ESPIRITUS.length}`, x + pw * U - 9 * U, y + 9 * U, {tam: 8, al: 'right', col: '#8a6a52'});
  boton('×', x + pw * U - 14 * U, y - 6 * U, 'durazno', () => { P.panel = null; dep.sonar('cerrar', {vol: 0.4}); }, 8);
  ESPIRITUS.forEach((e, i) => {
    const cx = x + Math.round((pw - cols * cel) / 2 + 1) * U + (i % cols) * cel * U, cy = y + 24 * U + Math.floor(i / cols) * cel * U, a = d.album[e.k], sel = P.sel === e.k, m = (cel - 3) / 2;
    dibujarCaja(cx, cy, cel - 3, cel - 3, {r: 4, hueco: true, relleno: sel ? '#fff1c4' : a ? K().hueco : '#e8d8b4'});
    if (a) { const gw = BRILLO[e.k]; const gr = g.createRadialGradient(cx + m * U, cy + m * U, 0, cx + m * U, cy + m * U, m * U); gr.addColorStop(0, `rgba(${gw},.35)`); gr.addColorStop(1, `rgba(${gw},0)`); g.fillStyle = gr; g.fillRect(cx + U, cy + U, (cel - 5) * U, (cel - 5) * U); }
    espiritu(g, e.k, '', a ? Math.floor(t / 160 + i) % 4 : 0, cx + m * U, cy + m * U, {esc: Math.max(1, Math.round(U * 0.9 * cel / 34)), silueta: !a, alfa: a ? 1 : 0.35});
    if (!a) texto('?', cx + m * U, cy + (m + 7) * U, {tam: 7, col: '#b99467', al: 'center'});
    else if (a.v?.length) { g.fillStyle = K().oro[1]; g.fillRect(cx + (cel - 8) * U, cy + 3 * U, 2 * U, 2 * U); }
    zonas.push({x: cx, y: cy, w: (cel - 3) * U, h: (cel - 3) * U, fn: () => { P.sel = e.k; dep.sonar('click', {vol: 0.4}); }});
  });
  // detalle del elegido
  const e = ESPIRITU[P.sel] || null, fy = y + (ph - 32) * U;
  if (e) {
    const a = d.album[e.k];
    texto(a ? e.n : '???', x + 9 * U, fy, {tam: 8});
    const linea = a ? `${RAREZAS[e.r].n} · atrapados: ${a.n} · récord: ${String(a.max).replace('.', ',')} kg` : RAREZAS[e.r].n + ' · ' + pista(e);
    partir(linea, (pw - 18) * U, 6).slice(0, 2).forEach((l, i) => texto(l, x + 9 * U, fy + (10 + i * 8) * U, {tam: 6, col: '#8a6a52'}));
  } else texto('Toca uno para ver de dónde sale.', x + 9 * U, fy + 4 * U, {tam: 7, col: '#8a6a52'});
}
function dibujarCanas(t) {
  const W = cv.width, H = cv.height, d = P.datos || {canas: ['bambu'], cana: 'bambu'}, pw = 210, fila = 30, ph = CANAS.length * fila + 34;
  const x = Math.round(W / 2 - pw * U / 2), y = Math.round(H / 2 - ph * U / 2);
  g.fillStyle = 'rgba(10,12,24,.55)'; g.fillRect(0, 0, W, H);
  dibujarCaja(x, y, pw, ph, {r: 6, patron: '#fbefd2'});
  texto('Cañas de Bruni', x + 9 * U, y + 7 * U, {tam: 10});
  boton('×', x + pw * U - 14 * U, y - 6 * U, 'durazno', () => { P.panel = null; dep.sonar('cerrar', {vol: 0.4}); }, 8);
  CANAS.forEach((c, i) => {
    const fy = y + 24 * U + i * fila * U, tiene = d.canas.includes(c.k), usa = d.cana === c.k;
    iconoCana(x + 10 * U, fy + 2 * U, i);
    texto(c.n, x + 32 * U, fy, {tam: 8});
    texto(`Barra ${Math.round(c.ancho * 100)} · Suerte +${Math.round(c.suerte * 100)} %${c.agita ? ' · menos botones' : ''}`, x + 32 * U, fy + 10 * U, {tam: 6, col: '#8a6a52'});
    const der = x + (pw - 8) * U, etq = usa ? 'En uso' : tiene ? 'Usar' : `${c.precio} mon.`, bw = (Math.ceil(ancho(etq, 7) / U) + (usa ? 10 : 12)) * U;
    if (usa) pastillaIzq(etq, der - bw, fy + 3 * U, 'menta');
    else boton(etq, der - bw, fy + 2 * U, tiene ? 'cielo' : 'oro', () => dep.send({t: 'pesca', a: 'cana', k: c.k}), 7);
  });
}
function iconoCana(x, y, i) { // la caña dibujada: palo, carrete y punta de color
  const s = U, cols = [['#b07a4c', '#7cc45a'], ['#e8e0d0', '#9aa2bf'], ['#8a5a3a', '#ffd27a'], ['#4a3a6a', '#78b4ff']][i];
  g.fillStyle = K().tinta; for (let k = 0; k < 14; k++) g.fillRect(x + (k + 2) * s, y + (16 - k) * s, 2 * s, 2 * s);
  g.fillStyle = cols[0]; for (let k = 0; k < 14; k++) g.fillRect(x + (k + 2) * s, y + (16 - k) * s, s, s);
  g.fillStyle = cols[1]; g.fillRect(x + 15 * s, y + 2 * s, 2 * s, 2 * s);
  g.fillStyle = K().tinta; g.fillRect(x + 4 * s, y + 12 * s, 4 * s, 4 * s); g.fillStyle = '#c9c4d8'; g.fillRect(x + 5 * s, y + 13 * s, 2 * s, 2 * s);
}
// para las capturas de prueba (sin navegador)
export const _prueba = {P, cuadro: (t) => cuadro(t), medir: () => medir(), cv: () => cv};
