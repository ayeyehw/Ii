// El Árbol Viejo, el hito de la Pradera, y el espíritu que vive en el hueco de su tronco.
// Las hojitas que sueltan los secretos chicos (y tres por cada fragmento leído y cada obelisco despierto) se le llevan a él:
// cuando te paras frente al hueco, el espíritu sale y tus hojitas vuelan solas hasta él. Con cada tanto, el árbol cambia:
// le salen flores, frutos que alumbran de noche, motas de luz, pétalos que caen y al final una corona dorada.
// Todo se guarda en este teléfono, como las hojitas. Sin ventanas ni avisos: solo el árbol y un contador chico.
import * as SEN from './plaza-senales.js?v=3';
import * as VIDA from './plaza-vida.js?v=2';

const {mezcla, numero, sombra, pinta} = SEN;
const oir = (k, x, y) => { for (const f of VIDA.oidos) try { f(k, x, y); } catch {} };

// las hojitas que pide cada cambio del árbol: flores, frutos, motas, pétalos y corona
export const UMBRAL = [6, 15, 28, 45, 70];
const etapaDe = (n) => UMBRAL.filter((u) => n >= u).length;
let dadas = null;
const ofrecidas = () => { if (dadas == null) { try { dadas = Math.max(0, parseInt(localStorage.getItem('pz-ofrenda') || '0', 10) || 0); } catch { dadas = 0; } } return dadas; };
const guardar = () => { try { localStorage.setItem('pz-ofrenda', String(dadas)); } catch {} };
// lo que tienes para dar: las hojitas de los secretos y tres por cada fragmento leído y cada obelisco que despertaste
export function ganadas(estado = {}) { return SEN.hojitas() + 3 * (estado.leidos?.size || 0) + 3 * (estado.obel?.length || 0); }

// ---------- el árbol (se dibuja una vez en un lienzo) ----------
// La copa sigue el estilo de los árboles de Pixel Plains: cajas con el borde punteado, una banda clara arriba, una media y
// una oscura abajo, con rulitos de hoja. Son cuatro cajas encimadas (la de atrás arriba, dos a los lados y una grande al
// frente), el tronco es ancho y con raíces, y abajo tiene el hueco donde vive el espíritu.
const HOJA = {o: '#233b36', c: '#2a594f', e: '#84b841', a: '#63ab3f', f: '#a4c443', b: '#3b7d4f', d: '#336b4f'};
const ATRAS = {o: '#1f3430', c: '#26504a', e: '#6fa83e', a: '#4f9a42', f: '#8cba44', b: '#33704b', d: '#2d5f48'}; // las cajas de atrás, un poco en sombra
const CORTEZA = {T: '#bd6a62', U: '#8f4d57', V: '#52333f', H: '#d8897a', K: '#1c1220', k: '#2e1c2a', m: '#2a594f'};
const W = 172, H = 176, BX = 86, BY = 168; // el lienzo; (BX, BY) es el pie del tronco
const CAJAS = [ // x e y de la esquina, ancho, alto, paleta (de atrás hacia adelante; la del frente es la última)
  [BX - 30, BY - 166, 60, 44, ATRAS], [BX - 64, BY - 152, 50, 44, ATRAS], [BX + 12, BY - 158, 52, 46, ATRAS], [BX - 28, BY - 136, 56, 42, ATRAS],
  [BX - 78, BY - 128, 54, 50, HOJA], [BX + 22, BY - 132, 58, 52, HOJA], [BX - 58, BY - 106, 116, 56, HOJA],
];
const FRENTE = CAJAS.length - 1;
function caja(g, x0, y0, w, h, P, sem) {
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x0 + x, y0 + y, 1, 1); }, fila = (xa, xb, y, c) => { if (xb >= xa) { g.fillStyle = c; g.fillRect(x0 + xa, y0 + y, xb - xa + 1, 1); } };
  const cortes = new Set(); for (let x = 6 + (sem % 3); x < w - 5; x += 6 + (mezcla(sem, x) % 2)) cortes.add(x);
  const L = Math.round(h * 0.5), M = Math.round(h * 0.28), D = h - L - M - 3, hueco = (j) => (j % 4 === 1 && j > 3 ? 1 : 0);
  for (let j = 0; j < h; j++) {
    const z = hueco(j);
    if (j === 0) { for (let x = 3; x <= w - 4; x++) if (!cortes.has(x)) px(x, j, P.c); }
    else if (j === 1) { px(2, j, P.c); px(w - 3, j, P.c); for (let x = 3; x <= w - 4; x++) px(x, j, cortes.has(x) ? P.c : P.e); }
    else if (j === 2) { px(1, j, P.c); px(w - 2, j, P.c); px(2, j, P.e); px(w - 3, j, P.e); for (let x = 3; x <= w - 4; x++) px(x, j, cortes.has(x) ? P.e : P.a); }
    else if (j < L - 1) { px(1 + z, j, P.c); px(w - 2 - z, j, P.c); fila(2 + z, w - 3 - z, j, P.a); }
    else if (j === L - 1) { px(1, j, P.c); px(w - 2, j, P.c); px(2, j, P.f); px(w - 3, j, P.f); for (let x = 3; x <= w - 4; x++) px(x, j, cortes.has(x) ? P.f : P.a); }
    else if (j === L) { px(1, j, P.o); px(w - 2, j, P.o); px(2, j, P.b); px(w - 3, j, P.b); for (let x = 3; x <= w - 4; x++) px(x, j, cortes.has(x) ? P.b : P.f); }
    else if (j < L + M) { px(1 + z, j, P.o); px(w - 2 - z, j, P.o); fila(2 + z, w - 3 - z, j, P.b); }
    else if (j === L + M) { px(1, j, P.o); px(w - 2, j, P.o); px(2, j, P.d); px(w - 3, j, P.d); for (let x = 3; x <= w - 4; x++) px(x, j, cortes.has(x) ? P.d : P.b); }
    else if (j < L + M + D) { px(1 + z, j, P.o); px(w - 2 - z, j, P.o); fila(2 + z, w - 3 - z, j, P.d); }
    else if (j === L + M + D) { px(2, j, P.o); px(w - 3, j, P.o); px(3, j, P.b); px(w - 4, j, P.b); for (let x = 4; x <= w - 5; x++) px(x, j, cortes.has(x) ? P.b : P.d); }
    else if (j === h - 2) { px(2, j, P.o); px(w - 3, j, P.o); for (let x = 3; x <= w - 4; x++) px(x, j, cortes.has(x) ? P.o : P.b); }
    else if (j === h - 1) { for (let x = 3; x <= w - 4; x++) if (!cortes.has(x)) px(x, j, P.o); }
    else { px(1, j, P.o); px(w - 2, j, P.o); fila(2, w - 3, j, P.b); }
  }
  // rulitos de hoja: en la banda clara en el tono medio, en la media en el borde oscuro
  const rulo = (x, y, c, espejo) => { for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [0, 1], [3, 1], [1, 2]]) px(espejo ? x + 3 - dx : x + dx, y + dy, c); };
  const n = Math.max(2, Math.round(w / 26));
  for (let i = 0; i < n; i++) { const r = mezcla(sem + 9, i); rulo(6 + (r % (w - 16)), 5 + ((r >>> 9) % (L - 10)), P.b, r & 1); }
  for (let i = 0; i < Math.max(1, n - 1); i++) { const r = mezcla(sem + 21, i); rulo(6 + (r % (w - 16)), L + 3 + ((r >>> 9) % Math.max(1, M - 6)), P.c, r & 1); }
  return {x: x0, y: y0, w, h, L};
}
function tronco(g) {
  const C = CORTEZA, px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  // el musgo del pie, como el de los árboles del atlas
  g.fillStyle = C.m; g.fillRect(BX - 44, BY - 7, 88, 9); g.fillRect(BX - 42, BY - 8, 84, 11); g.fillRect(BX - 38, BY + 3, 76, 1);
  // las raíces: salen del tronco hacia los lados y se meten en el musgo
  const raiz = (dir, largo, baja, ancho) => {
    for (let i = 0; i <= largo; i++) {
      const x = BX + dir * (14 + i), y = BY - 4 - Math.round(ancho * (1 - i / largo)) + Math.round(baja * (i / largo) ** 1.6), a = Math.max(2, Math.round(ancho * (1 - i / largo) + 2));
      for (let k = 0; k < a; k++) px(x, y + k, k === 0 ? C.V : k === a - 1 ? C.V : k === 1 ? C.T : C.U);
    }
    px(BX + dir * (15 + largo), BY - 3 + baja, C.V);
  };
  raiz(-1, 18, 5, 5); raiz(1, 20, 4, 6); raiz(-1, 9, 7, 3); raiz(1, 10, 7, 3);
  // el tronco: ancho, un poco más abierto abajo
  for (let y = BY - 64; y <= BY - 2; y++) {
    const j = BY - 2 - y, hw = 16 + Math.max(0, Math.round((12 - j) * 0.7)) - (y < BY - 54 ? 1 : 0);
    for (let x = BX - hw; x <= BX + hw; x++) {
      const e = x - (BX - hw), f = BX + hw - x, r = mezcla(x * 7, 3);
      let c = C.T;
      if (e === 0 || f === 0) c = C.V; else if (e < 3 || f < 5) c = C.U; else if (e === 3 && (y + r) % 9 < 6) c = C.H;
      else if ((x * 5 + 3) % 7 === 0 && (y + (r % 13)) % 17 < 11) c = C.U; // las vetas de la corteza
      px(x, y, c);
    }
  }
  // dos nudos y musgo que trepa por el lado de la sombra
  for (const [nx, ny] of [[BX + 9, BY - 44], [BX - 8, BY - 30]]) { g.fillStyle = C.V; g.fillRect(nx - 2, ny - 1, 5, 3); g.fillRect(nx - 1, ny - 2, 3, 5); g.fillStyle = C.U; g.fillRect(nx - 1, ny - 1, 3, 3); g.fillStyle = C.V; g.fillRect(nx, ny, 1, 1); g.fillStyle = C.H; g.fillRect(nx - 1, ny - 2, 2, 1); }
  for (let y = BY - 40; y < BY - 2; y++) { const r = mezcla(y, 61), a = 1 + (r % 3) + Math.max(0, Math.round((y - (BY - 26)) / 4)); for (let k = 0; k < a; k++) px(BX + 16 + Math.max(0, Math.round((12 - (BY - 2 - y)) * 0.7)) - k - 1, y, (k + y) % 3 ? '#3b7d4f' : '#2a594f'); }
  // el hueco: un arco oscuro con el borde de corteza gruesa
  const hx = BX - 1, hb = BY - 4, hw = 7, hh = 18;
  for (let y = hb - hh; y <= hb; y++) {
    const j = y - (hb - hh), w = j < 4 ? Math.round(hw * Math.sqrt(1 - ((4 - j) / 4.6) ** 2)) : hw;
    for (let x = hx - w - 1; x <= hx + w + 1; x++) px(x, y, Math.abs(x - hx) > w ? C.V : j < 3 ? C.k : C.K);
  }
  for (let x = hx - hw - 1; x <= hx + hw + 1; x++) px(x, hb - hh - 1, C.V);
  for (let x = hx - hw + 1; x <= hx + hw - 1; x++) px(x, hb, C.m); // musgo en el umbral
  px(hx - hw - 2, hb, C.U); px(hx + hw + 2, hb, C.U);
}
let LIENZO = null, COPAS = null;
function lienzo() {
  if (LIENZO) return LIENZO;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  tronco(g);
  COPAS = CAJAS.map(([x, y, w, h, P], i) => caja(g, x, y, w, h, P, 101 + i * 37));
  // musgo que cuelga del borde de abajo de las cajas: lo que más lo hace ver viejo
  const cuelga = (x, y, largo) => { for (let j = 0; j < largo; j++) { g.fillStyle = j === largo - 1 ? '#3b7d4f' : '#233b36'; g.fillRect(x + (j > 3 && largo > 6 ? 1 : 0), y + j, 1, 1); } g.fillStyle = '#2a594f'; g.fillRect(x - 1, y, 3, 1); };
  for (const i of [4, 5, FRENTE]) { const b = COPAS[i]; for (let k = 0; k < (i === FRENTE ? 7 : 3); k++) { const r = mezcla(515 + i, k), x = b.x + 6 + (r % (b.w - 12)); if ((i === FRENTE && Math.abs(x - BX) < 20) || COPAS.slice(i + 1).some((c) => x > c.x - 2 && x < c.x + c.w + 2 && b.y + b.h > c.y - 2)) continue; cuelga(x, b.y + b.h - 1, 3 + ((r >>> 8) % 8)); } }
  LIENZO = c; return c;
}
// dónde van las flores: sobre las bandas claras de las cajas, sin pisarse
let FLORES = null;
function flores() {
  if (FLORES) return FLORES;
  lienzo(); FLORES = [];
  for (let i = 0; FLORES.length < 34 && i < 600; i++) {
    const r = mezcla(4242, i), b = COPAS[[FRENTE, FRENTE, FRENTE, 4, 5, 4, 5, 0, 1, 2][r % 10]];
    const x = b.x + 5 + ((r >>> 4) % (b.w - 10)), y = b.y + 4 + ((r >>> 12) % (b.L - 6));
    if (COPAS.slice(COPAS.indexOf(b) + 1).some((c) => x > c.x - 2 && x < c.x + c.w + 2 && y > c.y - 3 && y < c.y + c.h)) continue; // tapada por una caja de más adelante
    if (FLORES.some((f) => Math.abs(f.x - x) < 7 && Math.abs(f.y - y) < 5)) continue;
    FLORES.push({x: x - BX, y: y - BY, h: r, rosa: (r >>> 20) % 3 !== 0});
  }
  return FLORES;
}
const FRUTOS = [[-36, -52, 6], [-6, -52, 4], [30, -52, 7], [52, -82, 5], [-60, -80, 5]]; // cuelgan del borde de abajo de las cajas

// ---------- el espíritu ----------
const ESP = {o: '#243a30', b: '#d4f0bc', s: '#9fcf92', e: '#1e2a30', k: '#f2a2a8', L: '#84d85a', l: '#3f943e', w: '#ffffff', c: '#f6c0d8', y: '#ffe27a'};
const FIG = {
  quieto: ['....LL.....', '...LlLL....', '....lL.....', '..ooooooo..', '.obbbbbbbo.', 'obbebbbebbo', 'obbebbbebbo', 'obkbbbbbkbo', 'obbbbbbbbbo', '.osbbbbbso.', '..oo...oo..'],
  feliz: ['...LL......', '..LlLL.....', '...lL......', '..ooooooo..', '.obbbbbbbo.', 'obbebbbebbo', 'obebbbbbebo', 'obkbbbbbkbo', 'obbbooobbbo', '.osbbbbbso.', '..oo...oo..'],
  salta: ['.....LL....', '....LlLL...', '.....lL....', '..ooooooo..', '.obbbbbbbo.', 'obbebbbebbo', 'obkbbbbbkbo', 'obbbbbbbbbo', '.osssssso..', '..o.....o..'],
};
const figs = new Map();
function fig(k) {
  let c = figs.get(k); if (c) return c;
  const filas = FIG[k]; c = document.createElement('canvas'); c.width = filas[0].length; c.height = filas.length;
  const g = c.getContext('2d');
  filas.forEach((f, y) => { for (let x = 0; x < f.length; x++) if (f[x] !== '.') { g.fillStyle = ESP[f[x]]; g.fillRect(x, y, 1, 1); } });
  figs.set(k, c); return c;
}
const E = {sx: 0, fuera: 0, sale: 0, entra: 0, vuelan: [], llegadas: 0, cuenta: 0, mira: 0, crece: 0, etapa: -1, salto: 0};
let BASE = null; // dónde está el árbol (lo pone el mapa)
const HX = -1, HB = -4; // el hueco, respecto del pie

function dibujarEspiritu(ctx, ahora, me) {
  if (!BASE) return;
  const hx = BASE.x + HX, hb = BASE.y + HB, d = me ? Math.hypot(me.x - BASE.x, me.y - (BASE.y + 8)) : 999;
  const parpa = (ahora + 700) % 3100 < 130;
  if (!E.fuera && !E.entra) {
    if (d < 95 && d > 0) { // se asoma: la cabeza sale del hueco, mirando hacia ti
      const p = Math.min(1, (95 - d) / 40), alto = Math.round(4 + 4 * p), c = fig('quieto');
      ctx.save(); ctx.beginPath(); ctx.rect(hx - 8, hb - 18, 17, 18); ctx.clip();
      ctx.drawImage(c, Math.round(hx - 5 + (me && me.x > hx + 10 ? 1 : me && me.x < hx - 10 ? -1 : 0)), hb - alto - 3);
      ctx.restore();
    } else { // solo los ojos en lo oscuro
      if (!parpa) { ctx.fillStyle = 'rgba(190,255,200,0.9)'; ctx.fillRect(hx - 2, hb - 9, 1, 2); ctx.fillRect(hx + 2, hb - 9, 1, 2); }
    }
    return;
  }
  // afuera, delante del hueco; si te le pones encima, se corre a una raíz del lado
  const quiere = me && Math.abs(me.x - hx) < 16 && me.y - BASE.y < 34 ? (me.x >= hx ? -15 : 15) : 0;
  E.sx += (quiere - E.sx) * 0.12; if (Math.abs(quiere - E.sx) < 0.5) E.sx = quiere;
  let y = BASE.y + 6, x = Math.round(hx + E.sx);
  if (E.entra) { // vuelve al hueco de un salto
    const k = Math.min(1, (ahora - E.entra) / 380); if (k >= 1) { E.entra = 0; E.sx = 0; return; }
    x = Math.round(hx + E.sx * (1 - k));
    y = Math.round(BASE.y + 6 - (BASE.y + 6 - hb) * k - Math.sin(k * Math.PI) * 8);
    ctx.save(); ctx.globalAlpha *= 1 - k * k; pinta0(ctx, 'salta', x, y, 1); ctx.restore(); return;
  }
  const k = Math.min(1, (ahora - E.sale) / 420);
  if (k < 1) y = Math.round(hb + (BASE.y + 6 - hb) * k - Math.sin(k * Math.PI) * 9);
  const bota = E.salto && ahora - E.salto < 360 ? Math.round(Math.sin(((ahora - E.salto) / 360) * Math.PI) * 5) : 0;
  const recibe = E.vuelan.length > 0 || ahora - E.llegadas < 200;
  const forma = k < 1 || bota ? 'salta' : recibe || ahora - E.salto < 1400 ? 'feliz' : 'quieto';
  sombra(ctx, x, BASE.y + 7, 4, 0.22);
  const mira = me && me.x < x - 4 ? -1 : 1;
  pinta0(ctx, forma, x, y - bota, mira);
  if (E.etapa >= 5) { ctx.fillStyle = ESP.c; ctx.fillRect(x - 3, y - bota - 8, 1, 1); ctx.fillRect(x + 2, y - bota - 8, 1, 1); ctx.fillStyle = ESP.y; ctx.fillRect(x, y - bota - 9, 1, 1); } // la corona de flores
  if (parpa && forma === 'quieto') { ctx.fillStyle = ESP.b; ctx.fillRect(x - 2, y - 6, 1, 2); ctx.fillRect(x + 2, y - 6, 1, 2); }
  // el contador: una hojita y cuántas le has dado, chiquito sobre la cabeza mientras te atiende
  if (ahora - E.mira < 3200 || E.vuelan.length) {
    const n = ofrecidas(), w = 6 + String(n).length * 4, sube = ahora - E.llegadas < 160 ? 1 : 0, cx = x - Math.floor(w / 2);
    ctx.save(); ctx.globalAlpha *= Math.min(1, (3200 - (ahora - E.mira)) / 400 + (E.vuelan.length ? 1 : 0));
    pinta(ctx, 'hoja', 'hoja', cx + 2, y - 16 - sube); numero(ctx, n, cx + 6, y - 16 - sube);
    ctx.restore();
  }
}
function pinta0(ctx, forma, x, y, s) {
  const c = fig(forma); ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (s < 0) ctx.scale(-1, 1);
  ctx.drawImage(c, -Math.floor(c.width / 2), -c.height); ctx.restore();
}

// ---------- lo que pasa cada cuadro ----------
function pensar(ahora, me, estado) {
  if (!BASE) return;
  const d = me ? Math.hypot(me.x - BASE.x, me.y - (BASE.y + 10)) : 999, n = ofrecidas();
  if (E.etapa < 0) E.etapa = etapaDe(n);
  if (d < 44 && !E.fuera) { E.fuera = 1; E.sale = ahora; E.mira = ahora; E.entra = 0; }
  if (E.fuera && d > 80 && !E.vuelan.length) { E.fuera = 0; E.entra = ahora; }
  if (!E.fuera || ahora - E.sale < 450) return;
  // las hojitas salen de ti una tras otra y vuelan al espíritu
  const quedan = ganadas(estado) - n - E.vuelan.length;
  if (me && quedan > 0 && d < 56 && ahora - (E.ultima || 0) > Math.max(70, 170 - E.cuenta * 6)) {
    E.vuelan.push({at: ahora, x: me.x, y: me.y - 14, s: (E.cuenta++ % 2) ? 1 : -1});
    E.ultima = ahora; E.mira = ahora;
  }
  for (let i = E.vuelan.length - 1; i >= 0; i--) {
    const h = E.vuelan[i]; if (ahora - h.at < 560) continue;
    E.vuelan.splice(i, 1); dadas = ofrecidas() + 1; guardar(); E.llegadas = ahora; E.mira = ahora;
    oir('ofrenda', BASE.x, BASE.y);
    const et = etapaDe(dadas);
    if (et > E.etapa) { E.etapa = et; E.crece = ahora; E.salto = ahora; setTimeout(() => oir('crece', BASE.x, BASE.y), 150); }
  }
  if (!E.vuelan.length && E.cuenta && ahora - E.llegadas > 300) { E.cuenta = 0; if (ahora - E.salto > 1500) E.salto = ahora; } // terminó: salta contento
}

// ---------- lo que llama plaza-tierras.js ----------
// El árbol mismo: es un objeto del mapa ('arbolViejo'), así choca su tronco y se ordena con lo demás.
export function dibujar(ctx, o, t, me) {
  BASE = {x: o.x, y: o.y};
  const c = lienzo(), ahora = Date.now(), x0 = Math.round(o.x - BX), y0 = Math.round(o.y - BY);
  if (E.etapa < 0) E.etapa = etapaDe(ofrecidas());
  ctx.drawImage(c, x0, y0);
  const et = E.etapa, nuevo = ahora - E.crece < 1600 ? (ahora - E.crece) / 1600 : 1;
  // flores: seis por cada etapa; las de la última etapa que llegó se abren de a poco
  if (et >= 1) {
    const F = flores(), tope = Math.min(F.length, et * 7);
    for (let i = 0; i < tope; i++) {
      const f = F[i], x = x0 + BX + f.x, y = y0 + BY + f.y, recien = i >= (et - 1) * 7 && nuevo < 1;
      if (recien && nuevo < (i - (et - 1) * 7) / 9) continue;
      const abre = recien ? Math.min(1, (nuevo - (i - (et - 1) * 7) / 9) * 5) : 1; // recién salida: primero el botón
      ctx.fillStyle = 'rgba(35,59,54,0.55)'; ctx.fillRect(x - 1, y + 2, 3, 1); // su sombrita en la hoja
      if (abre < 0.5) { ctx.fillStyle = f.rosa ? '#e3829e' : '#e9d6c4'; ctx.fillRect(x, y, 1, 2); continue; }
      ctx.fillStyle = f.rosa ? '#d9748f' : '#d9c6b4'; ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1);
      ctx.fillStyle = f.rosa ? '#f7b4c8' : '#fff6ea'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);
      ctx.fillStyle = '#ffe27a'; ctx.fillRect(x, y, 1, 1);
    }
  }
  // frutos que cuelgan: semillas de luz
  if (et >= 2) for (const [fx, fy, largo] of FRUTOS) {
    const x = x0 + BX + fx, y = y0 + BY + fy, m = Math.round(Math.sin(ahora / 1100 + fx) * 0.6);
    ctx.fillStyle = '#2e5a3a'; ctx.fillRect(x, y, 1, largo);
    const yy = y + largo;
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x - 1 + m, yy, 3, 1);
    ctx.fillStyle = '#e8a84a'; ctx.fillRect(x - 1 + m, yy + 1, 3, 3); ctx.fillStyle = '#ffe9a6'; ctx.fillRect(x + m, yy + 1, 1, 2); ctx.fillStyle = '#c07a34'; ctx.fillRect(x - 1 + m, yy + 4, 3, 1);
  }
  // la corona: hojas doradas arriba de todo
  if (et >= 5) {
    for (const b of COPAS.slice(0, 3)) for (let x = b.x + 4; x < b.x + b.w - 4; x += 3 + (mezcla(b.x, x) % 3)) { // hojas doradas por el borde de arriba
      const r = mezcla(x, 77), y = b.y + 1 + (r % 3), brilla = Math.sin(ahora / 600 + x * 0.7) > 0.9;
      ctx.fillStyle = '#c9a23a'; ctx.fillRect(x0 + x, y0 + y + 1, 2, 1); ctx.fillStyle = brilla ? '#fff6c8' : '#f2cf55'; ctx.fillRect(x0 + x, y0 + y, 2, 1);
    }
  }
  return true;
}
// El espíritu va ordenado con lo demás, delante del tronco.
export function objetos(lista, vista, t, ctx, estado, me) {
  if (!BASE) return;
  const [vx, vy, vw, vh] = vista, ahora = Date.now();
  if (BASE.x < vx - 120 || BASE.x > vx + vw + 120 || BASE.y < vy - 60 || BASE.y > vy + vh + 200) { if (E.fuera && !E.vuelan.length) E.fuera = 0; return; }
  pensar(ahora, me, estado);
  lista.push({y: BASE.y + 6, fn: () => dibujarEspiritu(ctx, ahora, me)});
}
// Encima de todo: las hojitas que vuelan, las motas, los pétalos y el brote de luz cuando el árbol cambia.
const petalos = [];
export function encima(ctx, vista, ahora, noche, me) {
  if (!BASE) return;
  const [vx, vy, vw, vh] = vista;
  if (BASE.x < vx - 120 || BASE.x > vx + vw + 120 || BASE.y - 170 > vy + vh || BASE.y + 40 < vy) return;
  const et = E.etapa, hx = Math.round(BASE.x + HX + E.sx), hy = BASE.y - 2;
  for (const h of E.vuelan) { // un arco desde ti hasta el espíritu
    const k = Math.min(1, (ahora - h.at) / 560), e = k * k * (3 - 2 * k), x = h.x + (hx - h.x) * e, y = h.y + (hy - h.y) * e - Math.sin(k * Math.PI) * 22;
    pinta(ctx, 'hoja', 'hoja', Math.round(x) + 2, Math.round(y) + 3, (ahora / 90) % 2 < 1 ? h.s : -h.s);
    if (k > 0.2) { ctx.fillStyle = `rgba(214,255,170,${0.5 * (1 - k)})`; ctx.fillRect(Math.round(h.x + (hx - h.x) * (e - 0.08)), Math.round(h.y + (hy - h.y) * (e - 0.08) - Math.sin((k - 0.08) * Math.PI) * 22), 1, 1); }
  }
  if (ahora - E.llegadas < 260) { const k = (ahora - E.llegadas) / 260; ctx.fillStyle = `rgba(230,255,200,${0.8 * (1 - k)})`; for (let i = 0; i < 6; i++) { const a = i * 1.047 + E.llegadas; ctx.fillRect(Math.round(hx + Math.cos(a) * (3 + k * 7)), Math.round(hy - 6 + Math.sin(a) * (2 + k * 5)), 1, 1); } }
  // motas de luz que dan vueltas por la copa
  if (et >= 3) for (let i = 0; i < 8; i++) {
    const r = mezcla(909, i), per = 7000 + (r % 5000), a = (ahora / per) * Math.PI * 2 + r, x = Math.round(BASE.x + Math.cos(a) * (40 + (r >>> 8) % 34)), y = Math.round(BASE.y - 96 + Math.sin(a * 1.3) * 34 + ((r >>> 16) % 20));
    const f = 0.35 + 0.65 * Math.max(0, Math.sin(ahora / (500 + (r % 400)) + i)), n = Math.max(0.25, noche || 0);
    ctx.fillStyle = `rgba(255,250,200,${(0.45 + 0.5 * n) * f})`; ctx.fillRect(x, y, 1, 1);
    if (f > 0.8) { ctx.fillStyle = `rgba(255,250,200,${0.25 * f})`; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
  }
  // pétalos que caen de la copa
  if (et >= 4) {
    if (!petalos.length || ahora - petalos[petalos.length - 1].at > 520) { const r = mezcla(ahora | 0, 5); petalos.push({at: ahora, x: BASE.x - 50 + (r % 100), y: BASE.y - 60 - ((r >>> 8) % 30), suelo: BASE.y + 4 + ((r >>> 16) % 26), s: r & 1 ? 1 : -1}); }
    for (let i = petalos.length - 1; i >= 0; i--) {
      const p = petalos[i], e = (ahora - p.at) / 1000, y = p.y + e * 14; if (y > p.suelo + 6 || e > 7) { petalos.splice(i, 1); continue; }
      const enSuelo = y >= p.suelo, x = Math.round(p.x + Math.sin(e * 2.2) * 6 * p.s + e * 3), yy = Math.round(Math.min(y, p.suelo)), a = enSuelo ? Math.max(0, 1 - (y - p.suelo) / 6) : 1;
      ctx.fillStyle = `rgba(247,180,200,${a})`; ctx.fillRect(x, yy, Math.sin(e * 4) > 0 ? 2 : 1, 1);
    }
  }
  // cuando el árbol cambia: un brote de luz que sube desde el hueco y se abre en la copa
  if (ahora - E.crece < 1800) {
    const k = (ahora - E.crece) / 1800;
    for (let i = 0; i < 26; i++) {
      const r = mezcla(E.crece | 0, i), a = (r % 628) / 100, sube = Math.min(1, k * 1.6), rad = k * (30 + (r >>> 10) % 40);
      const x = Math.round(hx + Math.cos(a) * rad), y = Math.round(hy - 8 - sube * 80 + Math.sin(a) * rad * 0.6), f = 1 - k;
      ctx.fillStyle = i % 3 ? `rgba(220,255,180,${f})` : `rgba(255,236,150,${f})`; ctx.fillRect(x, y, 1, 1);
    }
  }
}
// De noche: un brillo verde en el hueco, los frutos y la corona.
export function luces(glow, k, vista) {
  if (!BASE) return;
  const [vx, vy, vw, vh] = vista, t = Date.now(), et = E.etapa;
  if (BASE.x < vx - 120 || BASE.x > vx + vw + 120 || BASE.y - 170 > vy + vh || BASE.y + 40 < vy) return;
  glow(BASE.x + HX, BASE.y - 10, 18 + (E.fuera ? 6 : 0), '150,255,180', 0.4 * k);
  if (et >= 2) for (const [fx, fy, largo] of FRUTOS) glow(BASE.x + fx, BASE.y + fy + largo + 2, 14 * (0.9 + 0.1 * Math.sin(t / 700 + fx)), '255,200,110', 0.5 * k);
  if (et >= 5) glow(BASE.x, BASE.y - 120, 70, '255,230,150', 0.22 * k);
  if (t - E.crece < 1800) glow(BASE.x, BASE.y - 60, 90 * (1 - (t - E.crece) / 1800), '220,255,180', 0.5 * k);
}
// para las pruebas
export const _p = {E, reset: () => { dadas = null; E.etapa = -1; E.vuelan.length = 0; E.fuera = 0; E.cuenta = 0; }, ofrecidas, etapaDe};
