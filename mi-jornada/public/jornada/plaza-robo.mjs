// El Nido entre pelea y pelea: huevos gigantes que se rompen por capas, el montón de cosas robadas, la incubadora y el
// robo de noche. El Pollo duerme y ronca: mientras ronca no oye nada; cuando se calla, cualquier paso lo despierta.
// Reglas puras; plaza-core las conecta.
import {JEFE} from './plaza-jefe.mjs';

export const HUEVOS = [ // k: el dibujo; n: golpes por capa; r: medio ancho del pie
  {k: 'huevoCalavera', x: 612, y: 288, n: 3, r: 16}, {k: 'huevoGigante', x: 588, y: 320, n: 5, r: 23}, {k: 'huevoSerio', x: 556, y: 326, n: 3, r: 16},
  {k: 'huevoLlave', x: 598, y: 350, n: 3, r: 16}, {k: 'huevoTriste', x: 568, y: 356, n: 3, r: 14}, {k: 'huevoChico0', x: 546, y: 342, n: 2, r: 10},
  {k: 'huevoLuna', x: 540, y: 366, n: 3, r: 12}, {k: 'huevoPez', x: 558, y: 384, n: 3, r: 14}, {k: 'huevoChico1', x: 584, y: 372, n: 2, r: 10}, {k: 'huevoChico2', x: 526, y: 380, n: 2, r: 10},
];
// Lo que guarda cada uno. fl: flechas con pluma (cada pluma arma cinco).
export const ADENTRO = {
  huevoGigante: {mon: 20, fl: 10, cria: 0.25}, huevoSerio: {obj: 'huevo', fl: 10}, huevoTriste: {obj: 'bota_vieja'}, huevoLlave: {obj: 'llave_bronce'}, huevoPez: {obj: 'pez', fl: 5},
  huevoCalavera: {mon: 12, sale: 'calavera'}, huevoLuna: {obj: 'pergamino_viento'}, huevoChico0: {mon: 4, fl: 5}, huevoChico1: {mon: 5}, huevoChico2: {mon: 3, fl: 5},
};
export const CAPAS = 3, HUEVO_VUELVE = 4 * 3600000, FLECHAS_MAX = 200, FLECHA_PLUMA = 1.3, OROS_MAX = 5, INCUBA = 8 * 3600000, PAGA_ROBO = 20, PAGA_CRIAS = 60;
export const CRIAS = ['n_pollito', 'n_cuervo', 'n_hueso'];
export const ORO = {x: 372, y: 216}, INCUBADORA = {x: 254, y: 232}, BOTIN = {x: 472, y: 230}, CAJA = {x: 566, y: 264};
export const BOTINES = ['bota_vieja', 'rosa', 'cobre', 'plata', 'sillon_huevo', 'lampara_gallina'];
export const CASCARAS = [[292, 268], [446, 292], [410, 398], [220, 330]], LATAS = {x: 200, y: 392, w: 30};
// El sueño: ronca RONCA ms y se calla CALLA ms. Con su huevo afuera duerme peor.
export const RONCA = 3000, CALLA = 2400, GRACIA = 350, PASO_LENTO = 36, OIDO = 185, RUIDO = 22, REPOSA = 6000;
const tramo = (j) => (j.falta ? [2300, 2900] : [RONCA, CALLA]);
export const faseSueno = (j, now) => { const [r, c] = tramo(j), f = (((now - (j.zT || 0)) % (r + c)) + r + c) % (r + c); return {ronca: f < r, f, r, c}; };
export const oye = (j, now) => { const s = faseSueno(j, now); return !s.ronca && s.f > s.r + GRACIA; };

export const nuevoNid = () => ({hue: HUEVOS.map(() => ({c: 0, h: 0, v: 0, por: {}})), oro: null});
export const pubNid = (n) => ({c: n.hue.map((h) => h.c), oro: n.oro || 0});
export const exportNid = (n) => ({hue: n.hue.map((h) => [h.c, h.h, h.v])});
export function importNid(w) {
  const n = nuevoNid(); if (!Array.isArray(w?.hue)) return n;
  n.hue.forEach((h, i) => { const q = w.hue[i]; if (Array.isArray(q) && q.every(Number.isFinite)) { h.c = Math.max(0, Math.min(CAPAS, Math.floor(q[0]))); h.h = Math.max(0, Math.floor(q[1])); h.v = q[2]; } }); return n;
}
const ent = (v, m) => (Number.isInteger(v) && v > 0 ? Math.min(v, m) : 0);
export const limpiarNido = (x) => ({oro: ent(x?.oro, OROS_MAX), fl: ent(x?.fl, FLECHAS_MAX), no: ent(x?.no, 1e6), inc: ent(x?.inc, 1e15), bot: typeof x?.bot === 'string' ? x.bot.slice(0, 10) : '',
  hue: typeof x?.hue?.d === 'string' && Array.isArray(x.hue.l) ? {d: x.hue.d.slice(0, 10), l: x.hue.l.filter((i) => Number.isInteger(i) && HUEVOS[i]).slice(0, HUEVOS.length)} : {d: '', l: []}});

// Los que se rompieron vuelven a las cuatro horas. Dice si cambió algo.
export function pasoNid(n, now) { let c = false; for (const h of n.hue) if (h.c >= CAPAS && now >= h.v) { Object.assign(h, {c: 0, h: 0, v: 0, por: {}}); c = true; } return c; }
// Qué huevo entero le queda al frente a quien pega (de lejos alcanza más, pero en línea).
export function huevoAl(n, p, a, lejos) {
  let mejor = null, md = 1e9; const hueco = HUEVOS.some((e, i) => n.hue[i].c >= CAPAS && Math.hypot(e.x - p.x, e.y - 5 - p.y) < e.r + 30), llega = lejos ? 130 : hueco ? 50 : 26; // rotos los de adelante, se alcanza a los de atrás
  HUEVOS.forEach((e, i) => {
    if (n.hue[i].c >= CAPAS) return; const dx = e.x - p.x, dy = e.y - 5 - p.y, d = Math.max(0, Math.hypot(dx, dy) - e.r), da = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a)));
    if (d > llega || da > (lejos ? 0.3 : 1.1)) return; const v = d + da * 14; if (v < md) { md = v; mejor = i; }
  });
  return mejor;
}
// Un golpe a un huevo: {i, c, capa} y, si se abrió, a quiénes les toca.
export function golpeHuevo(n, i, owner, now) {
  const h = n.hue[i], e = HUEVOS[i]; if (owner) h.por[owner] = 1; h.h++; let capa = false;
  if (h.h >= e.n) { h.h = 0; h.c++; capa = true; }
  const abre = h.c >= CAPAS; if (abre) h.v = now + HUEVO_VUELVE;
  return {i, c: h.c, capa, abre, de: abre ? Object.keys(h.por) : []};
}

// ---- el sueño del Pollo ----
// Un paso cerca: cuánto lo oye. El ruido se junta y se olvida de a poco.
export function pasos(j, p, x, y, now) {
  if (!j.zz || Math.hypot(x - j.x, y - j.y) > OIDO) { p.pasoT = now; return 0; }
  const d = Math.hypot(x - p.x, y - p.y), dt = Math.max(60, Math.min(400, now - (p.pasoT || now - 120))) / 1000; p.pasoT = now;
  let r = 0;
  if (oye(j, now)) r += d * (d / dt <= PASO_LENTO ? 0.3 : 1) / RUIDO;
  if (now - (p.crujeT || 0) > 1500 && CASCARAS.some(([a, b]) => Math.hypot(x - a, y - b) < 9)) { p.crujeT = now; r += oye(j, now) ? 0.6 : 0.3; p.cruje = 1; }
  if (Math.abs(x - LATAS.x) < LATAS.w && (p.y - LATAS.y) * (y - LATAS.y) < 0) { r += 0.7; p.cruje = 2; }
  return r;
}
export function ruido(j, r, now) { if (!j.zz) return false; j.ru = Math.max(0, (j.ru || 0) - (now - (j.ruT || now)) / 1000 * 0.16) + r; j.ruT = now; return j.ru >= 1; }
export function despertar(j, now) { if (!j.zz) return false; j.zz = false; j.ru = 0; j.falta = 0; j.despierto = true; j.vio = now; j.sig = now + 900; return true; }
// De noche, en su trono y sin pelea a la vista, se duerme. Devuelve 'duerme', 'despierta' o null.
export function sueno(j, noche, now) {
  if (j.muerto || j.hp <= 0 || !noche) { const s = j.zz; j.zz = false; return s ? 'despierta' : null; }
  if (j.zz) return null; if (j.despierto) j.vio = now;
  if (j.despierto || j.ataque || now - (j.vio ?? -1e12) < REPOSA || Math.hypot(j.x - JEFE.x, j.y - JEFE.y) > 4) return null;
  j.zz = true; j.zT = now; j.ru = 0; return 'duerme';
}

// ---- la incubadora ----
export const meter = (f, now) => { if (f.inc || f.oro < 1) return false; f.oro--; f.inc = now; return true; };
export const listo = (f, now) => !!f.inc && now - f.inc >= INCUBA;
// Nace una cría que no tengas; si ya están todas, el Pollo paga por no contarlo.
export function nace(f, tengo, rnd = Math.random) { f.inc = 0; const l = CRIAS.filter((k) => !tengo.includes(k)); return l.length ? {masc: l[Math.floor(rnd() * l.length)]} : {mon: PAGA_CRIAS}; }
