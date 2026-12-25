// Don Largo, el enterrador, y Don Corto: el otro jefe de la Cripta. Un cortejo de huesos que camina como serpiente y va clavando lápidas:
// tapan el paso y sirven para cubrirse, pero también son por donde brota y desde donde dispara. A media vida se parte en dos y del ataúd sale Don Corto; al final queda él solo, con los dos sombreros.
// Cada gusano es un camino y cuánto lleva andado (j.g0 y j.g1): de ahí sale dónde va cada pieza, igual en todas las pantallas. Un punto del camino es [x, y, k]; k = 1: de ahí al siguiente va bajo tierra.
import {TAU, barajar} from './calabozo-ayudas.mjs';
export const GUS = {celda: 24, x0: 36, y0: 78, nx: 14, ny: 6, sep: 18, tunel: 236, cada: 104, maxLap: [7, 9, 9], v: [58, 68, 92], piensa: [1250, 1050, 800], hpLapida: 3,
  escupe: {aviso: 520, tandas: 3, cada: 380, fin: 420}, costillas: {aviso: 520, cada: 95, v: 112}, epitafios: {aviso: 850, cada: 55, v: 88, fin: 500}, apura: {aviso: 430, v: 168, dur: [1500, 1500, 1900], cansa: 1400},
  mide: {rx: 66, ry: 50, v: 205, puntos: 21, cierra: 0.62, aviso: 420}, cava: {v: 175, espera: 840, huye: 420, sale: 200, r: 25, sacude: 950, mareo: 2300}, desarma: 1500};
export const FILAS_GUS = ['cab', 'traje', 'costilla', 'farol', 'ataud', 'pala', 'cab2', 'cab3'];
const PIEZA = {c: 'cab', t: 'traje', r: 'costilla', f: 'farol', a: 'ataud', p: 'pala', C: 'cab2', D: 'cab3'};
const ENTERO = 'ctrfrarfrp', LARGO = 'ctrfr', CORTO = 'Carfrp';
export const ATAQUES_GUS = [['escupe', 'costillas', 'entierra', 'mide', 'epitafios'], ['apura', 'epitafios', 'costillas', 'entierra', 'escupe'], ['apura', 'entierra', 'escupe', 'costillas', 'epitafios']];

// ---------- el camino ----------
// Lo pasa a tramos cortos, con las esquinas redondeadas. mid[i]: cuánto se lleva andado a la mitad del tramo i (o al entrar, si va por debajo).
export function traza(p) {
  const n = p.length / 3, q = [[p[0], p[1], 0, 0]], mid = []; let l = 0, x = p[0], y = p[1];
  const va = (nx, ny, bajo) => { const d = bajo ? GUS.tunel : Math.hypot(nx - x, ny - y); if (d < 1e-6) return; l += d; x = nx; y = ny; q.push([x, y, l, bajo]); };
  for (let i = 1; i < n; i++) {
    const o = i * 3, ax = p[o - 3], ay = p[o - 2], bx = p[o], by = p[o + 1]; if (p[o - 1]) { mid.push(l); va(bx, by, 1); continue; }
    const mx = (ax + bx) / 2, my = (ay + by) / 2; va(mx, my, 0); mid.push(l); if (i + 1 >= n || p[o + 2]) { va(bx, by, 0); continue; }
    const cx = (bx + p[o + 3]) / 2, cy = (by + p[o + 4]) / 2; for (let k = 1; k <= 6; k++) { const u = k / 6, w = 1 - u; va(w * w * mx + 2 * w * u * bx + u * u * cx, w * w * my + 2 * w * u * by + u * u * cy, 0); }
  }
  return {l, q, mid};
}
export function enTraza(T, s) {
  const q = T.q; let i = 1; while (i < q.length - 1 && q[i][2] < s) i++;
  const A = q[i - 1], B = q[i] || A, k = Math.max(0, Math.min(1, (s - A[2]) / (B[2] - A[2] || 1))), a = Math.atan2(B[1] - A[1], B[0] - A[0]);
  return B[3] ? {x: k < 0.5 ? A[0] : B[0], y: k < 0.5 ? A[1] : B[1], a, bajo: s >= A[2] && s <= B[2] ? 1 : 0} : {x: A[0] + (B[0] - A[0]) * k, y: A[1] + (B[1] - A[1]) * k, a, bajo: 0};
}
// Cuánto va metida una pieza en la boca de un túnel: 0 afuera, 1 del todo adentro
function hondo(T, s) { let h = s < -2 ? 1 : 0; for (let i = 1; i < T.q.length; i++) if (T.q[i][3]) { const a = T.q[i - 1][2], b = T.q[i][2]; if (s >= a && s <= b) return 1; if (s < a && s > a - 14) h = Math.max(h, 1 - (a - s) / 14); if (s > b && s < b + 14) h = Math.max(h, 1 - (s - b) / 14); } return h; }
// Todas las piezas a la vista en el momento t: {g, i, k, x, y, a (hacia dónde va), h (cuánto está bajo tierra)}
export function cuerpo(j, t) {
  const out = [];
  for (const n of [0, 1]) { const g = j['g' + n]; if (!g) continue; const T = traza(g.p), s0 = g.s + g.v * Math.max(-0.3, Math.min(0.3, (t - g.t) / 1000));
    for (let i = 0; i < g.q.length; i++) { const s = s0 - i * GUS.sep, o = enTraza(T, s); out.push({g: n, i, k: PIEZA[g.q[i]], x: o.x, y: o.y, a: i === 0 && g.mi != null ? g.mi : o.a, h: hondo(T, s)}); } }
  return out;
}
export const bocas = (j) => { const out = []; for (const n of [0, 1]) { const g = j['g' + n]; if (!g) continue; for (let i = 2; i < g.p.length - 3; i += 3) if (g.p[i]) { out.push([g.p[i - 2], g.p[i - 1], n, 0]); if (g.d !== 1) out.push([g.p[i + 1], g.p[i + 2], n, g.d === 2 ? 1 : 0]); } } return out; }; // los hoyos por donde entra y sale: [x, y, de quién, todavía no sale]

// ---------- moverse ----------
const cen = (x, y) => { const i = Math.max(0, Math.min(GUS.nx - 1, Math.round((x - GUS.x0) / GUS.celda))), k = Math.max(0, Math.min(GUS.ny - 1, Math.round((y - GUS.y0) / GUS.celda))); return [GUS.x0 + i * GUS.celda, GUS.y0 + k * GUS.celda]; };
const adentro = (x, y) => x >= GUS.x0 && x <= GUS.x0 + (GUS.nx - 1) * GUS.celda && y >= GUS.y0 && y <= GUS.y0 + (GUS.ny - 1) * GUS.celda;
const hayLapida = (j, x, y) => (j.lap || []).some((l) => Math.abs(l[1] - x) < 14 && Math.abs(l[2] - 4 - y) < 14);
const hayCuerpo = (j, x, y) => [j.g0, j.g1].some((g) => { if (g) for (let i = 0; i < g.p.length; i += 3) if (Math.abs(g.p[i] - x) < 14 && Math.abs(g.p[i + 1] - y) < 14) return true; return false; });
const libre = (j, x, y) => adentro(x, y) && !hayLapida(j, x, y) && !hayCuerpo(j, x, y);
function sigue(J, g, caza) { // elige el próximo punto del camino; false: quedó encerrado
  const {j, yo} = J, p = g.p, n = p.length, x = p[n - 3], y = p[n - 2];
  if (g.r) { const R = g.r; if (R[5] <= 0) g.r = null; else { R[2] += R[3] * TAU / 10; R[4] = Math.max(GUS.mide.cierra, R[4] - 0.02); R[5]--; p.push(Math.round(R[0] + Math.cos(R[2]) * GUS.mide.rx * R[4]), Math.round(R[1] + Math.sin(R[2]) * GUS.mide.ry * R[4]), 0); return true; } }
  const sale = !!p[n - 4], dx = sale ? 0 : x - p[n - 6], dy = sale ? 0 : y - p[n - 5], C = GUS.celda, c = cen(x, y);
  if (Math.hypot(c[0] - x, c[1] - y) > 1) { const l = Math.hypot(dx, dy) || 1, q = cen(x + dx / l * C, y + dy / l * C), o = [q, c, [q[0], q[1] + C], [q[0], q[1] - C]].find(([a, b]) => libre(j, a, b) && Math.hypot(a - x, b - y) > 8); if (!o) return false; p.push(o[0], o[1], 0); return true; } // viene del anillo: vuelve a la cuadrícula
  const h = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)], op = sale || (!dx && !dy) ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [h, [-h[1], h[0]], [h[1], -h[0]]]; let mejor = null, mp = -1e9;
  for (const [i, [a, b]] of op.entries()) { const X = x + a * C, Y = y + b * C; if (!libre(j, X, Y)) continue;
    const vias = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([u, v]) => (u !== -a || v !== -b) && libre(j, X + u * C, Y + v * C)).length, q = J.azar() * 0.9 + (i === 0 && !sale ? 0.5 : 0) + Math.min(2, vias) * 0.55 - Math.hypot(X - yo.x, Y - yo.y) / 60 * caza;
    if (q > mp) { mp = q; mejor = [X, Y]; } }
  if (!mejor) return false; p.push(mejor[0], mejor[1], 0); return true;
}
const cola = (g) => g.s - (g.q.length - 1) * GUS.sep;
function avanza(J, g, v, dt, caza) {
  g.s += v * dt; g.v = v; g.t = J.clock; let T = traza(g.p);
  if (g.d !== 1 && g.d !== 2) for (let i = 0; i < 6 && T.l - g.s < (g.r ? 62 : 42); i++) { if (!sigue(J, g, caza)) { if (!g.d) { hunde(g); g.huye = 1; } break; } T = traza(g.p); }
  g.s = Math.min(g.s, T.l);
  while (g.p.length > 12 && cola(g) > T.mid[1] + 1) { const m = T.mid[1]; g.p.splice(0, 3); T = traza(g.p); g.s += T.mid[0] - m; } // lo que ya quedó atrás se olvida
  return T;
}
// ---------- bajo tierra: se mete donde termina su camino, espera y brota ----------
function hunde(g) { const n = g.p.length; if (g.d) return; g.p[n - 1] = 1; g.p.push(g.p[n - 3], g.p[n - 2], 0); g.d = 1; g.r = null; g.huye = 0; g.mar = 0; g.la = 0; g.mi = null; }
function salida(J, g) {
  const {j, yo, clock} = J, dist = (l) => Math.hypot(l[1] - yo.x, l[2] - yo.y);
  if (g.huye) { let mejor = [GUS.x0 + 72, GUS.y0], md = -1; for (let i = 0; i < 24; i++) { const x = GUS.x0 + Math.floor(J.azar() * GUS.nx) * GUS.celda, y = GUS.y0 + Math.floor(J.azar() * GUS.ny) * GUS.celda, d = Math.min(110, Math.hypot(x - yo.x, y - yo.y)); if (d > md && libre(j, x, y)) { md = d; mejor = [x, y]; } } return mejor; }
  const l = (j.lap || []).filter((o) => !o[5] && clock - o[4] > 300 && dist(o) < 160).sort((a, b) => dist(a) - dist(b))[0], C = GUS.cava;
  if (l) { l[5] = Math.round(clock); g.la = l[0]; J.son('x-tiembla', 0.8); J.marca({tipo: 'circulo', x: l[1], y: l[2] - 4, r: C.r, dur: C.espera, dano: 1}); return [l[1], l[2] - 4]; }
  const [x, y] = cen(yo.x, yo.y); J.son('x-tiembla', 0.8); J.marca({tipo: 'circulo', x, y, r: C.r, dur: C.espera, dano: 1}); return [x, y];
}
function brota(J, g) {
  const {j, clock} = J, n = g.p.length, x = g.p[n - 3], y = g.p[n - 2]; g.d = 3; g.dt = clock; if (g.la) j.lap = j.lap.filter((l) => l[0] !== g.la); g.la = 0;
  J.son('x-brota', g.huye ? 0.5 : 0.9); if (g.huye) return; J.temblor(6); J.vfx('aterriza', x, y, 0.9); if (g.mar) return;
  const k = j.f3 ? 12 : 10, a0 = J.azar() * TAU; for (let i = 0; i < k; i++) J.bala(x, y - 10, a0 + i / k * TAU, 104, 'clavo', {gira: true});
}
function pasoG(J, g, v, dt, caza) {
  const {clock} = J, t = clock - (g.dt || 0);
  if (g.d === 2) { if (t > (g.huye ? GUS.cava.huye : GUS.cava.espera)) brota(J, g); else { g.s = traza(g.p).l - 6; g.v = 0; g.t = clock; return; } } else if (g.d === 3 && t > GUS.cava.sale) g.d = 0;
  const T = avanza(J, g, g.d === 1 ? GUS.cava.v : g.d === 3 ? 160 : v, dt, caza);
  if (g.d === 1 && cola(g) > T.mid.at(-1) + 4) { g.d = 2; g.dt = clock; const [x, y] = salida(J, g), n = g.p.length; g.p[n - 3] = x; g.p[n - 2] = y; }
}
// ---------- lápidas: [número, x, y, dibujo, cuándo la clavó, desde cuándo tiembla] ----------
function clava(J, x, y) {
  const {j, yo, clock} = J, f = j.f3 ? 2 : j.f2 ? 1 : 0; j.lap ||= []; if (hayLapida(j, x, y) || Math.hypot(x - yo.x, y + 4 - yo.y) < 27) return false;
  while (j.lap.length >= GUS.maxLap[f]) { const i = j.lap.findIndex((l) => !l[5]); if (i < 0) return false; j.lap.splice(i, 1); } // la más vieja se hunde
  j.ln = (j.ln || 0) + 1; j.lap.push([j.ln, x, y + 4, Math.floor(J.azar() * 4), clock, 0]); return true;
}
function planta(J, g, dt) { // la pala de la cola
  if (g.q.at(-1) !== 'p' || g.d || g.r) return; g.cl = (g.cl || 0) + g.v * dt; if (g.cl < GUS.cada) return;
  const T = traza(g.p), a = enTraza(T, cola(g)), [x, y] = cen(...((o) => [o.x, o.y])(enTraza(T, Math.max(0, cola(g) - 16)))), otro = J.j.g0 === g ? J.j.g1 : J.j.g0;
  if (a.bajo || Math.hypot(a.x - x, a.y - y) < 12 || (otro && hayCuerpo({g0: otro}, x, y))) return; if (clava(J, x, y)) { g.cl = 0; g.pl = J.clock; J.son('x-lapida', 0.6); } else g.cl = GUS.cada * 0.7;
}
const grita = (J, txt, x, y, col) => J.flota(txt, Math.max(80, Math.min(304, x)), y, col, false, 1800); // que se lea entero aunque esté contra un muro
// La rompió alguien. Si justo iba a brotar por ahí, sale mareado
export function rotaLapida(J, n) {
  const {j} = J; if (!(j.lap || []).some((l) => l[0] === n)) return false; j.lap = j.lap.filter((l) => l[0] !== n);
  for (const g of [j.g0, j.g1]) if (g?.d === 2 && g.la === n) { g.mar = 1; g.la = 0; grita(J, '¡Mi cabeza!', g.p.at(-3), g.p.at(-2) - 34, '#ffe08a'); } return true;
}
// ---------- la pelea ----------
const nuevo = (q, p, s, clock) => ({q, p, s, v: 0, t: clock, d: 0, dt: 0, cl: 0, pl: 0, mi: null, r: null, la: 0, huye: 0, mar: 0});
function inicia(J) { // brota a la izquierda y desfila derecho hasta el medio: arriba, donde el diálogo no le tapa la cara
  const y = GUS.y0 + 24, p = [GUS.x0, y, 1]; for (let x = GUS.x0; x <= 252; x += 24) p.push(x, y, 0); J.j.g0 = nuevo(ENTERO, p, GUS.tunel - 4, J.clock); J.j.lap ||= [];
}
function parte(J) { // a media vida: las piezas de atrás se van por su cuenta, con Don Corto adelante
  const {j, clock} = J, g = j.g0, T = traza(g.p), s = g.s - LARGO.length * GUS.sep; j.cinta = null; g.r = null; g.mi = null; const tunel = g.p.some((v, i) => i % 3 === 2 && v);
  if (tunel) { const o = nuevo(CORTO, [GUS.x0, GUS.y0, 1, GUS.x0, GUS.y0, 0], 0, clock); o.d = 2; o.dt = clock; o.huye = 1; const [x, y] = salida(J, o); o.p[3] = x; o.p[4] = y; j.g1 = o; g.q = LARGO; return; }
  let m = 1; while (m < T.mid.length && T.mid[m - 1] < s + 2) m++; j.g1 = nuevo(CORTO, g.p.slice(0, (m + 1) * 3), s, clock); g.q = LARGO;
}
function desarma(J) { // Don Largo se deshace: sus huesos quedan en el piso y un par de lápidas en su nombre
  const {j, clock} = J, C = cuerpo(j, clock).filter((o) => o.g === 0); j.res = {t0: Math.round(clock), p: C.flatMap((o) => [Math.round(o.x), Math.round(o.y), FILAS_GUS.indexOf(o.k)])}; j.g0 = null; J.son('jmuere', 0.7, 1.2); J.temblor(5);
  C.forEach((o, i) => { if (i % 2 && o.h < 1) J.despues(700 + i * 130, () => { const [x, y] = cen(o.x, o.y); if (!hayCuerpo(j, x, y) && clava(J, x, y)) J.son('x-lapida', 0.6); }); });
}
export function pensarGusano(J, dt) { if (!J.j.g0 && !J.j.g1) inicia(J); turno(J, dt); const j = J.j, h = cuerpo(j, J.clock).find((o) => o.i === 0); if (h) { j.x = h.x; j.y = h.y; j.bajo = h.h >= 1 ? 1 : 0; } }
function turno(J, dt) {
  const {j, yo, clock} = J, f = j.f3 ? 2 : j.f2 ? 1 : 0, G = [j.g0, j.g1].filter(Boolean), e = clock - j.t, pasa = (st) => { j.st = st; j.t = clock; j.hecho = 0; j.abierto = 0; for (const g of G) g.mi = null; }, abre = (st, ms) => { pasa(st); j.abierto = 1; j.dura = ms; };
  const anda = (v, caza = 0.22) => { for (const g of G) { pasoG(J, g, v, dt, caza); planta(J, g, dt); } }, mira = (g) => { const h = cuerpo(j, clock).find((o) => o.i === 0 && j['g' + o.g] === g); g.mi = Math.round(Math.atan2(yo.y - 10 - (h.y - 14), yo.x - h.x) * 100) / 100; return h; };
  if (j.st === 'entra') { const g = j.g0, falta = GUS.tunel + 172 - g.s; if (falta > 0) avanza(J, g, Math.min(125, 30 + falta * 3), dt, 0); else { avanza(J, g, 0, dt, 0); if (e > 1500) { j.entrando = false; pasa('piensa'); } } return; }
  if (J.intro) { anda(0); j.t = clock; return; }
  if (j.st === 'cambia') { j.entrando = false; anda(0); if (!j.hecho) { j.hecho = 1; parte(J); J.son('g-crack', 0.9, 0.7); } if (e > (J.grupo ? 2900 : 1000)) pasa('piensa'); return; }
  if (j.f2 && !j.f3 && j.hp < j.max / 4 && G.every((g) => !g.d)) { j.f3 = 1; pasa('desarma'); desarma(J); j.mazo = []; return; }
  if (j.st === 'desarma') { anda(0); if (!j.hecho && e > 900 && j.g1) { j.hecho = 1; j.g1.q = 'D' + CORTO.slice(1); grita(J, '¡El sombrero es mío!', j.x, j.y - 50, '#ffcf6a'); J.son('estrella', 0.6, 0.8); } if (e > GUS.desarma) pasa('piensa'); return; }
  const V = GUS.v[f];
  if (j.st === 'piensa') { anda(V); if (e > GUS.piensa[f] && G.every((g) => !g.d)) { let st = barajar(j, ATAQUES_GUS[f], J.azar); if (st === 'epitafios' && (j.lap || []).length < 2) { st = 'costillas'; j.mazo = (j.mazo || []).filter((k) => k !== st).concat('epitafios'); j.ultimo = st; } pasa(st); j.n++; } return; }
  if (j.abierto) { anda(j.st === 'mareado' ? 0 : 12); if (e > j.dura) pasa('piensa'); return; }
  if (j.st === 'escupe') { // se detiene, abre la boca y suelta fuegos fatuos en abanico
    const E = GUS.escupe, i = j.hecho, g = G[i % G.length]; anda(0); for (const o of G) if (!o.d) mira(o);
    if (i < E.tandas + (f === 2 ? 1 : 0) && e >= E.aviso + i * E.cada) { j.hecho++; if (!g.d) { const h = mira(g), n = 5 + (i % 2) + (f ? 1 : 0); J.son('x-fatuo', 0.7); for (let k = 0; k < n; k++) J.bala(h.x + Math.cos(g.mi) * 12, h.y - 12 + Math.sin(g.mi) * 8, g.mi + (k - (n - 1) / 2) * 0.27, 108 + (i % 2) * 16, 'fatuo'); } }
    if (e > E.aviso + (E.tandas + (f === 2 ? 1 : 0) - 1) * E.cada + E.fin) pasa('piensa'); return;
  }
  if (j.st === 'costillas') { // cada pieza dispara a los dos lados, en ola desde la cabeza
    const Q = GUS.costillas; anda(24); const n = Math.max(...G.map((g) => g.q.length)), k = j.hecho + 1;
    if (k < n && e >= Q.aviso + k * Q.cada) { j.hecho = k; J.son('g-crack', 0.35, 1.3 + k * 0.05); for (const o of cuerpo(j, clock)) if (o.i === k && o.h < 1) for (const s of [-1, 1]) J.bala(o.x, o.y - 9, o.a + s * Math.PI / 2, Q.v, 'clavo', {gira: true}); }
    if (e > Q.aviso + n * Q.cada + 350) pasa('piensa'); return;
  }
  if (j.st === 'epitafios') { // las lápidas se encienden y disparan en cruz
    const Q = GUS.epitafios, l = j.lap || [], olas = f ? 2 : 1, n = j.hecho; anda(V * 0.6);
    if (n < l.length * olas && e >= Q.aviso + (n % Math.max(1, l.length)) * Q.cada + Math.floor(n / Math.max(1, l.length)) * 640) { j.hecho++; const o = l[n % l.length], a0 = (o[0] + Math.floor(n / l.length)) % 2 ? Math.PI / 4 : 0; J.son('x-fatuo', 0.35, 1.3); for (let k = 0; k < 4; k++) J.bala(o[1], o[2] - 12, a0 + k * Math.PI / 2, Q.v, 'fatuo'); }
    if (e > Q.aviso + (olas - 1) * 640 + Math.max(1, l.length) * Q.cada + Q.fin) pasa('piensa'); return;
  }
  if (j.st === 'apura') { // el cortejo se apura: corre detrás de ti y queda sin aliento
    const Q = GUS.apura; if (e < Q.aviso) { anda(0); return; } if (!j.hecho) { j.hecho = 1; J.son('jrugido', 0.6, 1.3); } anda(Q.v, 2.2); if (e > Q.aviso + Q.dur[f] && G.every((g) => !g.d)) abre('cansado', Q.cansa); return;
  }
  if (j.st === 'entierra') { // se mete a la tierra y brota por la lápida que tengas más cerca
    if (j.hecho < G.length && e >= j.hecho * 460) hunde(G[j.hecho++]); anda(V); if (j.hecho >= G.length && G.every((g) => !g.d)) { const m = G.some((g) => g.mar); for (const g of G) g.mar = 0; if (m) J.vfx('mareo', j.x, j.y - 30, 0.8); abre(m ? 'mareado' : 'sacude', m ? GUS.cava.mareo : GUS.cava.sacude); } return;
  }
  if (j.st === 'mide') { // te rodea con la huincha; se sale rodando o por el hueco entre la cabeza y la pala
    const Q = GUS.mide, g = j.g0; if (!g) { pasa('piensa'); return; }
    if (!j.hecho) { j.hecho = 1; const cx = Math.round(Math.max(26 + Q.rx + 6, Math.min(358 - Q.rx - 6, yo.x))), cy = Math.round(Math.max(60 + Q.ry + 2, Math.min(204 - Q.ry - 2, yo.y))), n = g.p.length, x = g.p[n - 3], y = g.p[n - 2], a = Math.atan2((y - cy) / Q.ry, (x - cx) / Q.rx), giro = (x - g.p[n - 6]) * -(y - cy) + (y - g.p[n - 5]) * (x - cx) >= 0 ? 1 : -1; j.cinta = [cx, cy, Q.rx, Q.ry]; g.r = [cx, cy, a, giro, 1, Q.puntos]; J.son('x-huincha', 0.8); }
    if (j.hecho === 1) { anda(e < 300 ? V : Q.v); const [cx, cy] = j.cinta; for (const l of j.lap || []) if (Math.hypot(l[1] - j.x, l[2] - 4 - j.y) < 17) rotaLapida(J, l[0]); if (!g.r) { j.hecho = 2; j.t1 = clock; J.son('x-huincha', 0.6, 1.4); void cx; void cy; } return; }
    anda(34); if (clock - j.t1 > Q.aviso) { const [cx, cy] = j.cinta; for (const o of cuerpo(j, clock)) if (o.h < 1) J.bala(o.x, o.y - 9, Math.atan2(cy - 8 - (o.y - 9), cx - o.x), 118, 'clavo', {gira: true}); J.son('g-crack', 0.8); j.cinta = null; pasa('piensa'); } return;
  }
  pasa('piensa');
}
// ---------- dibujo ----------
export function rumbo(a) { const c = Math.cos(a), s = Math.sin(a), g = Math.atan2(s, Math.abs(c)) / Math.PI * 8, i = g > 3 ? 0 : g > 1 ? 1 : g > -1 ? 2 : g > -3 ? 3 : 4; return [i, i > 0 && i < 4 && c < 0]; } // qué fila de las cinco (sur, sureste, este, noreste, norte) y si va espejada
export function cuadroGus(j, o, clock) { // [fila, columna, espejo]
  const g = j['g' + o.g], [i, flip] = rumbo(o.a), e = clock - j.t, paso = g && g.v > 4 ? Math.floor(clock / Math.max(60, 5200 / g.v) + o.i * 1.5) % 4 : 0; let f = paso;
  if (o.k.startsWith('cab')) { if (j.st === 'escupe') f = e < GUS.escupe.aviso * 0.6 ? 4 : 5 + (Math.floor(clock / 90) % 2); else if (j.st === 'mareado' || j.st === 'cansado' || (j.st === 'desarma' && e > 850) || (j.st === 'cambia' && o.k === 'cab2')) f = 4 + (Math.floor(clock / 240) % 2) * 2; }
  else if (o.k === 'pala' && g && clock - g.pl < 420 && g.pl) f = 4 + Math.min(2, Math.floor((clock - g.pl) / 140));
  return [FILAS_GUS.indexOf(o.k) * 5 + i, f, flip];
}
