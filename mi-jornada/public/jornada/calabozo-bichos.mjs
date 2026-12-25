// Los enemigos nuevos de cada zona. Cada uno vive en su propio archivo (calabozo-b-<nombre>.mjs) y su propia hoja (calabozo/bichos/<nombre>.png):
// para sacar uno del juego basta con quitar su línea de LISTA y la suya de NUM (calabozo-b-comun.mjs), donde también dice en qué pisos sale.
// Un enemigo trae: k (letra), nombre, filas {animación: [fila, cuadros]}, pensar(J, m, dt, d, a), cuadro(m, t) y, si quiere, recibe (cambia el golpe que le entra),
// cae (al morir), suelo y encima (lo que dibuja fuera de su cuerpo). Todo lo que se ve vive en m, así en grupo viaja solo.
import {NUM, PRIMERA, W, H, PX, PY} from './calabozo-b-comun.mjs';
import inquilino from './calabozo-b-inquilino.mjs';
import carroza from './calabozo-b-carroza.mjs';
import planidera from './calabozo-b-planidera.mjs';
import candelero from './calabozo-b-candelero.mjs';
import hermanas from './calabozo-b-hermanas.mjs';
import polvorilla from './calabozo-b-polvorilla.mjs';
import centinela from './calabozo-b-centinela.mjs';
import olla from './calabozo-b-olla.mjs';
import pinche from './calabozo-b-pinche.mjs';
import santo from './calabozo-b-santo.mjs';
const LISTA = [
  inquilino,
  carroza,
  planidera,
  candelero,
  hermanas,
  polvorilla,
  centinela,
  olla,
  pinche,
  santo,
];
export const BICHOS = Object.fromEntries(LISTA.map((b) => [b.k, b]));
export const DATOS = Object.fromEntries(LISTA.map((b) => { const n = NUM[b.k]; return [b.k, {hp: n.vida, vel: n.vel, r: n.r, dano: n.dano, suelta: n.suelta}]; }));
export const pensarBicho = (J, m, dt, d, a) => { if (!m._ve) { m._ve = 1; m.tiro = Math.min(m.tiro, J.clock() + PRIMERA); } BICHOS[m.k].pensar(J, m, dt, d, a); };
// el golpe que le entra a e: devuelve cuánto le quita de verdad. mano: si lo dio alguien (no un veneno ni una quemadura)
export const recibeBicho = (J, e, d, a, mano) => { const f = BICHOS[e.k]?.recibe; return f ? f(J, e, d, a, mano) : d; };
export const caeBicho = (J, e) => BICHOS[e.k]?.cae?.(J, e);
export const QUIENES = Object.fromEntries(LISTA.map((b) => [b.k, b.quien])); // cómo los nombra la pantalla de muerte
export const sonMuere = (k) => BICHOS[k]?.muere;

const HOJAS = {};
function hoja(k) { let i = HOJAS[k]; if (!i && typeof Image !== 'undefined') { i = HOJAS[k] = new Image(); i.src = `./calabozo/bichos/${BICHOS[k].nombre}.png?v=1`; } return i?.complete && i.width > 1 ? i : null; }
export const precargarBichos = () => LISTA.forEach((b) => hoja(b.k));
export function pinta(ctx, img, k, an, f, x, y, {izq = false, esc = 1, gira = 0, mas = 0} = {}) { // mas: filas que se corre, cuando una hoja trae a varios
  if (!img) return; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (gira) ctx.rotate(gira); if (izq || esc !== 1) ctx.scale(izq ? -esc : esc, esc);
  ctx.drawImage(img, f * W, (BICHOS[k].filas[an][0] + mas) * H, W, H, -PX, -PY, W, H); ctx.restore();
}
export function cuadroBicho(m, t) { return m.muerto ? ['muere', Math.max(0, Math.min(5, Math.floor((t - m.muerto) / 100)))] : BICHOS[m.k].cuadro(m, t); }
export function dibujarBicho(ctx, m, t, blanco) {
  const B = BICHOS[m.k], img = m.hojaCh?.c || hoja(m.k); if (!img) return; const [an, f] = cuadroBicho(m, t), fila = !B.filas[an] ? (m.triste ? 'b' : 'a') + an : an, o = {izq: !!m.izq, esc: m.esc || 1, mas: B.mas?.(m) || 0}; ctx.save();
  if (m.naciendo) ctx.globalAlpha = Math.max(0, Math.min(1, (t - m.naciendo) / 450));
  const [dx, dy] = m.muerto ? [0, 0] : B.mueve?.(m, t) || [0, 0];
  pinta(ctx, img, m.k, fila, f, m.x + dx, m.y + dy, o);
  if (!m.muerto && m.hurt && t - m.hurt < 70) { ctx.globalAlpha = 0.9; pinta(ctx, blanco(img), m.k, fila, f, m.x + dx, m.y + dy, o); }
  if (!m.muerto) B.encima?.(ctx, m, t, img); ctx.restore();
}
export function dibujarQuedaBicho(ctx, q) { pinta(ctx, q.hojaCh?.c || hoja(q.k), q.k, BICHOS[q.k].filas.muere ? 'muere' : (q.triste ? 'b' : 'a') + 'muere', 5, q.x, q.y, {izq: q.izq, mas: BICHOS[q.k].mas?.(q) || 0}); }
// lo que dejan en el piso o llevan entre dos: entra en la lista por profundidad
export function cosasBichos(ctx, ene, t, cosas) { for (const m of ene) { const B = BICHOS[m.k]; if (!B || m.muerto || m.naciendo) continue; B.suelo && cosas.push({y: -1e9, d: () => B.suelo(ctx, m, t)}); B.entre?.(ctx, m, ene, t, cosas, hoja(m.k)); } }
