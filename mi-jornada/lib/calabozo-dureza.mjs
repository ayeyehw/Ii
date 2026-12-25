// Qué tan duro es cada piso y quiénes salen mejor hechos. Proporciones tomadas de Isaac (vida que sube rápido los cuatro primeros
// pisos y después se calma; un monstruo distinto cada tanto, más seguido mientras más bajas), con números y monstruos propios.
import {FILAS, cuadro} from './calabozo-enemigos.mjs?v=4';

// ---------- vida ----------
// Los grandes (vida base de 11 o más) antes subían a menos de la mitad y caían en seis golpes. Ahora aguantan como grandes.
export const GRANDE = 0.58;
export const vidaBase = (hp) => (hp >= 11 ? GRANDE : 1);

// ---------- jefes ----------
// Como los jefes del final de Isaac: hay un ritmo de daño que entra completo, y lo que pasa de ahí entra a un tercio. Un arma rota sigue
// ganando antes, pero no se salta la pelea. Cuando el jefe queda abierto (mareado, dormido) entra todo: leerlo vale más que apretar.
export const CORAZA = {seg: 34, aire: 2.2, pasa: 0.33, cambio: 0.1}; // seg: a ese ritmo caería en 34 s; aire: segundos de golpes que perdona de una; cambio: lo que entra mientras cambia de fase
export function corazaJefe(e, d, now, abierto = false) {
  if (e.st === 'cambia' || e.st === 'rie') return d * CORAZA.cambio;
  if (!abierto) { const cap = e.max / CORAZA.seg, lleno = cap * CORAZA.aire; e.cz = Math.max(0, (e.cz || 0) - cap * Math.max(0, now - (e.czT ?? now)) / 1000); e.czT = now; const libre = Math.max(0, lleno - e.cz), entra = Math.min(d, libre); e.cz = Math.min(lleno, e.cz + d); d = entra + (d - entra) * CORAZA.pasa; }
  const mitad = e.max * (e.corte || 0.5); if (!e.f2 && !e.semi && e.hp > mitad && e.hp - d < mitad) d = e.hp - mitad + 0.1; // ningún golpe se salta la segunda fase (corte: a qué parte de la vida cambia)
  return d;
}

// ---------- zarpazo ----------
// El zombi y los suyos ya no esperan a tenerte pegado: se agachan un poco antes, fijan hacia dónde y se tiran. Si te corres, pasan de largo.
export const ZARPA = {desde: 34, fija: 0.62, ms: 170, vel: 235, roce: 8, descansa: 900, firme: 0.3}; // firme: cuánto los mueve un golpe mientras se preparan
export const turnosZarpa = (piso) => Math.min(3, 1 + Math.floor(piso / 3)); // cuántos se pueden tirar a la vez: en el piso 1, de a uno
export const avisoZarpa = (piso, base = 380) => base + ([170, 90][piso - 1] ?? 0); // en los dos primeros pisos se agachan un poco más antes de saltar: ahí se aprende a leerlos
// ---------- los dos primeros pisos ----------
// Los monstruos aguantan lo mismo, pero entran de a menos, y si limpias una sala casi muerto cae medio corazón. No se avisa: se nota.
export const topeVivos = (maz, piso) => (maz === 'catedral' ? 7 : maz === 'infierno' ? (piso >= 16 ? 5 : 6) : piso <= 2 ? 5 + piso : 9);
export const topeGolpe = (piso) => (piso === 1 ? 0.5 : 3); // corazones que puede quitar un solo golpe: en el piso 1, medio, venga de quien venga
export const alivio = (piso, hp) => piso <= 2 && hp > 0 && hp <= 1;
export const zarpea = (k) => k === 'z' || k === 'r' || k === 'e' || k === 'o';

// ---------- los de otra pasta ----------
// El mismo monstruo, vaciado en otro material. No hay aviso en pantalla: se ve en de qué está hecho.
export const PASTA = {
  bronce: {hp: 2.4, vel: 0.85, empuje: 0.12, firme: true},           // no retrocede ni se le quiebra la guardia
  tinta: {hp: 1.8, vel: 1, charco: 620},                             // va dejando tinta: pisarla te frena
  brasa: {hp: 1.7, vel: 1.05, revienta: 8, mecha: 520},              // al caer queda un momento encendido y revienta
  cera: {hp: 1.6, vel: 0.95, parte: 2, media: 0.4},                  // se parte en dos más chicos
  papel: {hp: 0.9, vel: 1.5},                                        // liviano y con prisa
};
export const PASTAS = Object.keys(PASTA);
const CON = 'zrGcmgaefivSDAV'; // los que tienen hoja propia y pelean de frente
// desde qué piso aparece cada uno (los más enredados, más abajo)
const DESDE = {papel: 1, bronce: 1, tinta: 2, cera: 3, brasa: 4};
export const suertePasta = (piso) => Math.min(0.2, 0.05 + 0.0125 * Math.max(0, piso - 1));
export const POR_SALA = (piso) => (piso < 4 ? 1 : piso < 10 ? 2 : 3);
// azar: función de 0 a 1. ya: cuántos van en la sala. seguro: el élite de la sala siempre es uno.
export function tocaPasta(k, piso, azar, ya = 0, seguro = false) {
  const a = azar(), b = azar(); if (!CON.includes(k) || ya >= POR_SALA(piso)) return null; if (!seguro && a >= suertePasta(piso)) return null;
  const l = PASTAS.filter((p) => piso >= DESDE[p] && !(p === 'papel' && 'Gc'.includes(k)) && !(p === 'cera' && k === 'm')); return l[Math.min(l.length - 1, Math.floor(b * l.length))];
}
export function hacerDe(m, p) { const q = PASTA[p]; m.ch = p; m.hp = m.max = Math.round(m.max * q.hp * 10) / 10; m.esc = Math.round((m.esc || 1) * (p === 'bronce' ? 1.12 : 1) * 100) / 100; return m; }

// ---------- dibujo ----------
// Cinco tonos por material, de la sombra a la luz. Los ojos (amarillos) se quedan como son.
const TONOS = {
  bronce: ['#1a1418', '#4a2f22', '#8a5a2c', '#c98f42', '#f3d58a'], tinta: ['#0b0d16', '#141a30', '#232d52', '#3d4f8a', '#93aee0'],
  brasa: ['#120d10', '#2a1c1e', '#54262a', '#b8401f', '#ffb347'], cera: ['#3a2a2c', '#8f6f5c', '#cfae88', '#eeddb8', '#fffbe8'], papel: ['#33323f', '#82839a', '#b9bccb', '#e2e4ea', '#ffffff'],
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const W = 56, H = 44, hojas = new Map();
export function hojaDe(img, k, p, crea = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h})) { // solo las filas de ese monstruo
  const id = k + p; let o = hojas.get(id); if (o) return o; const f = Object.values(FILAS[k]).map((q) => q[0]), f0 = Math.min(...f), n = Math.max(...f) - f0 + 1, c = crea(W * 6, H * n), g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(img, 0, f0 * H, W * 6, H * n, 0, 0, W * 6, H * n);
  const D = g.getImageData(0, 0, W * 6, H * n), d = D.data, T = TONOS[p].map(rgb); let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if (l < lo) lo = l; if (l > hi) hi = l; }
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) continue; const [r, v, b] = [d[i], d[i + 1], d[i + 2]]; if (r > 215 && v > 150 && b < 110) continue; // ojos y luces
    const l = Math.max(0, Math.min(3.999, Math.pow((r * 0.3 + v * 0.59 + b * 0.11 - lo) / (hi - lo || 1), 0.85) * 4.6)), a = Math.round(l), x = (i / 4) % (W * 6), y = Math.floor(i / 4 / (W * 6)); let t = T[a];
    if (p === 'bronce' && a >= 2 && (x * 7 + y * 11) % 19 < 2) t = rgb('#4f8f7a'); // verdín
    if (p === 'papel' && a >= 3 && y % 4 === 1) t = rgb('#b9c6dc'); // renglones
    d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2]; }
  g.putImageData(D, 0, 0); o = {c, f0, top: []}; for (let j = 0; j < n; j++) for (let q = 0; q < 6; q++) { let y = 0, m = 0; s: for (; y < H; y++) for (let x = 21; x < 36; x++) if (D.data[((j * H + y) * W * 6 + q * W + x) * 4 + 3] > 200) { let x1 = x; while (x1 < W && D.data[((j * H + y) * W * 6 + q * W + x1) * 4 + 3] > 200) x1++; m = (x + x1 - 1) / 2; break s; } o.top[j * 6 + q] = [m - 28, y - 35]; }
  hojas.set(id, o); return o;
}
const px = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
export function dibujarPasta(ctx, m, t, hoja) { // lo que se mueve encima: llama, gotas, chispas, hojas sueltas
  if (m.muerto || m.naciendo) return; const s = (m.esc || 1) / (m.k === 'G' ? 1.5 : 1), [an, f] = cuadro(m, t), fila = FILAS[m.k][an][0] - hoja.f0, [hx, hy] = hoja.top[fila * 6 + f] || [0, -26], x = m.x + (m.izq ? -hx : hx) * s, y = m.y + hy * s, g = Math.floor((t + (m.fase || 0)) / 90);
  if (m.ch === 'cera') { const q = g % 4, d = [0, 1, 0, -1][q]; px(ctx, x, y - 3, 1, 3, '#3a2a2c'); px(ctx, x - 1, y - 7, 3, 4, '#ff9a3a'); px(ctx, x + d, y - 9, 1, 3, '#ffcf5a'); px(ctx, x, y - 6, 1, 3, '#fff6c8'); }
  else if (m.ch === 'brasa') for (let i = 0; i < 3; i++) { const e = ((t + i * 310 + (m.fase || 0)) % 930) / 930; px(ctx, m.x + Math.sin(i * 2.4 + e * 3) * 8, m.y - 6 - e * 26, 1, e < 0.5 ? 2 : 1, e < 0.35 ? '#ffd45c' : e < 0.7 ? '#ff8a3a' : '#8a3030'); }
  else if (m.ch === 'tinta') for (let i = 0; i < 2; i++) { const e = ((t + i * 420 + (m.fase || 0)) % 840) / 840; px(ctx, m.x + (i ? 5 : -6), m.y - 12 + e * 12, 1, 2, '#3d4f8a'); }
  else if (m.ch === 'papel' && m.mueve) for (let i = 0; i < 2; i++) { const e = ((t + i * 330 + (m.fase || 0)) % 660) / 660, a = m.izq ? 1 : -1; ctx.globalAlpha = 1 - e; px(ctx, m.x + a * (8 + e * 14), m.y - 14 - i * 7 + Math.sin(e * 6 + i) * 3, 3, 2 - (g % 2), '#e2e4ea'); ctx.globalAlpha = 1; }
}
export function dibujarTinta(ctx, b, t) { // charco: borde irregular y un brillo que no parpadea
  const v = Math.min(1, (t - b.t0) / 200, (b.hasta - t) / 700); if (v <= 0) return; const R = b.r * v; for (let j = -Math.round(R * 0.6); j <= R * 0.6; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / (R * 0.62)) ** 2)) * R + Math.sin(j * 2.1 + b.x) * 1.2); if (w > 0) px(ctx, b.x - w, b.y + j, w * 2, 1, j < -R * 0.3 ? '#1d2645' : '#11152a'); }
  if (R > 5) { px(ctx, b.x - R * 0.5, b.y - R * 0.3, 3, 1, '#5a72b8'); px(ctx, b.x + R * 0.2, b.y - R * 0.1, 2, 1, '#2f3c70'); }
}
