// Adornos chicos de prototipo de las Tierras, con arte de CrossCode (solo para probar): matas de espinas y brasas vivas
// en la Tierra Quemada; flores moradas, bambú y rocas en la Bruma. Nada grande, para que no pelee con nuestro arte.
// El mapa los pone como objetos (lib/plaza-tierras.mjs); aquí solo se dibujan.
// Los que chocan entran solos a la lista de plaza.js; los blandos (matas, flores, bambú) los agrega objetos(), por baldes.
import {MAPA_TIERRAS} from './plaza-tierras.mjs';
import {SPRITES} from './plaza-maps.mjs';

const POS = {
  spBrote: [0, 0, 22, 61],
  spBambu1: [23, 0, 19, 50],
  spBambu2: [43, 0, 16, 45],
  vmPlanta: [60, 0, 32, 36],
  vmEspinaRoja: [93, 0, 22, 32],
  vmTorcidoChico: [116, 0, 29, 32],
  vmGancho: [146, 0, 27, 30],
  vmEspina: [174, 0, 21, 30],
  spMataMorada: [196, 0, 24, 29],
  spRoca1: [221, 0, 29, 29],
  vmMata: [0, 62, 29, 28],
  spFlorChica: [30, 62, 23, 24],
  vmHongos: [54, 62, 24, 23],
  spFlor: [79, 62, 47, 23],
  spRoca2: [127, 62, 31, 22],
}; // cuadros de plaza/flora-prototipo.png
const FUEGO = [0, 91, 37, 33, 6]; // la brasa viva: x, y, ancho, alto y cuadros
let img = null, pide = null;
export function cargar() {
  if (pide) return pide;
  pide = new Promise((ok) => { const i = new Image(); i.onload = () => { img = i; ok(i); }; i.onerror = () => ok(null); i.src = './plaza/flora-prototipo.png?v=2'; });
  return pide;
}
export const es = (k) => k in POS || k === 'brasaViva';
function pie(ctx, x, y, r) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y - 1, r, Math.max(2, r / 4), 0, 0, 7); ctx.fill(); }
export function dibujar(ctx, o, t) {
  const x = Math.round(o.x), y = Math.round(o.y);
  if (o.k === 'brasaViva') { // piedras al rojo con fuego que crepita, y un resplandor que tiembla
    pie(ctx, x, y, 14);
    const k = 0.5 + 0.5 * Math.sin(t / 130 + x);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 + k * 0.08; ctx.fillStyle = '#ff7a2a';
    ctx.beginPath(); ctx.ellipse(x, y - 10, 22, 14, 0, 0, 7); ctx.fill(); ctx.restore();
    if (img) { const [sx, sy, w, h, n] = FUEGO, f = (Math.floor(t / 110) + x) % n; ctx.drawImage(img, sx + f * w, sy, w, h, x - Math.round(w / 2), y - h + 4, w, h); }
    return true;
  }
  const p = POS[o.k]; if (!p) return false;
  const [sx, sy, w, h] = p;
  pie(ctx, x, y, Math.max(4, Math.round(w / 3)));
  if (img) ctx.drawImage(img, sx, sy, w, h, x - Math.round(w / 2), y - h, w, h);
  return true;
}
// los blandos no chocan, así que plaza.js no los ordena: se agregan aquí los que se ven, buscados por baldes de 128 px
let baldes = null;
function armarBaldes() {
  baldes = new Map();
  for (const [k, x, y] of MAPA_TIERRAS.objects) {
    if (!es(k)) continue; const s = SPRITES[k]; if (s && (s[2] || s[3])) continue;
    const b = (x >> 7) + ',' + (y >> 7); if (!baldes.has(b)) baldes.set(b, []); baldes.get(b).push({k, x, y});
  }
}
export function objetos(lista, vista, t, ctx) {
  if (!baldes) armarBaldes();
  const [vx, vy, vw, vh] = vista;
  for (let by = (vy - 20) >> 7; by <= (vy + vh + 70) >> 7; by++) for (let bx = (vx - 30) >> 7; bx <= (vx + vw + 30) >> 7; bx++) {
    const l = baldes.get(bx + ',' + by); if (!l) continue;
    for (const o of l) if (o.x > vx - 30 && o.x < vx + vw + 30 && o.y > vy - 4 && o.y < vy + vh + 70) lista.push({y: o.y, fn: () => dibujar(ctx, o, t)});
  }
}
export const _p = {POS, FUEGO};
