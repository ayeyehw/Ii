// Adornos de prototipo de las Tierras, con arte de CrossCode (solo para probar): árboles torcidos, matas de espinas,
// pilares de hongo y brasas vivas en la Tierra Quemada; bambú, flores moradas, rocas y árboles de neblina en la Bruma;
// linternas de piedra junto a los santuarios. El mapa los pone como objetos (lib/plaza-tierras.mjs); aquí solo se dibujan.
// Los que chocan entran solos a la lista de plaza.js; los blandos (matas, flores, bambú) los agrega objetos(), por baldes.
import {MAPA_TIERRAS, esNoche} from './plaza-tierras.mjs';
import {SPRITES} from './plaza-maps.mjs';

const POS = {
  spArbolMorado: [0, 0, 117, 131],
  vmArbol1: [118, 0, 76, 93],
  vmArbol2: [195, 0, 76, 93],
  vmArbol3: [272, 0, 76, 93],
  vmArbolPelado: [349, 0, 62, 91],
  spArbolito: [412, 0, 63, 80],
  vmPilarB: [476, 0, 32, 78],
  spPoste: [0, 132, 24, 75],
  spBambuMata: [25, 132, 40, 64],
  spBrote: [66, 132, 22, 61],
  vmPilarA: [89, 132, 32, 55],
  spBambu1: [122, 132, 19, 50],
  spLamparas: [142, 132, 30, 48],
  vmTorcido: [173, 132, 30, 47],
  spBambu2: [204, 132, 16, 45],
  spLinterna: [221, 132, 22, 40],
  vmPlanta: [244, 132, 32, 36],
  vmTorcidoChico: [277, 132, 29, 32],
  vmEspinaRoja: [307, 132, 22, 32],
  vmGancho: [330, 132, 27, 30],
  vmEspina: [358, 132, 21, 30],
  spMataMorada: [380, 132, 24, 29],
  spRoca1: [405, 132, 29, 29],
  vmMata: [435, 132, 29, 28],
  spFlorChica: [465, 132, 23, 24],
  vmHongos: [0, 208, 24, 23],
  spFlor: [25, 208, 47, 23],
  spRoca2: [73, 208, 31, 22],
  spNenufar: [105, 208, 18, 20],
}; // cuadros de plaza/flora-prototipo.png
const FUEGO = [0, 232, 37, 33, 6]; // la brasa viva: x, y, ancho, alto y cuadros
let img = null, pide = null;
export function cargar() {
  if (pide) return pide;
  pide = new Promise((ok) => { const i = new Image(); i.onload = () => { img = i; ok(i); }; i.onerror = () => ok(null); i.src = './plaza/flora-prototipo.png?v=1'; });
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
  if ((o.k === 'spLinterna' || o.k === 'spPoste') && esNoche(Date.now())) { // de noche la boca de la linterna alumbra
    const k = 0.5 + 0.5 * Math.sin(t / 700 + x), ly = y - (o.k === 'spLinterna' ? 15 : 50);
    const g = ctx.createRadialGradient(x, ly, 0, x, ly, 16); g.addColorStop(0, 'rgba(200,108,255,.5)'); g.addColorStop(1, 'rgba(200,108,255,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + k * 0.3; ctx.fillStyle = g;
    ctx.fillRect(x - 16, ly - 16, 32, 32); ctx.restore();
  }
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
