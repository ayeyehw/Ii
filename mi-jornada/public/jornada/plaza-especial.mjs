// La habilidad especial de cada arma: se carga pegando (cada golpe que acierta suma uno) y se suelta con el botón
// Especial. Mientras mejor es el arma, menos golpes necesita. Reglas puras; plaza-core las aplica en la sala.
import {enCono, enLinea, TOPE_PLAZA} from './plaza-armas.mjs';

export const ESPECIALES = {
  'puño': {nombre: 'Gran golpe', forma: 'cono', alcance: 32, arco: 140, dano: 2, empuje: 26},
  espada: {nombre: 'Tajo lunar', forma: 'cono', alcance: 56, arco: 170, dano: 2, empuje: 20}, // media luna hacia adelante; el remolino queda solo para el hacha
  lanza: {nombre: 'Embestida', forma: 'linea', largo: 80, ancho: 18, dano: 2, empuje: 20, avanza: 44},
  martillo: {nombre: 'Terremoto', forma: 'circulo', r: 52, dano: 3, empuje: 28},
  hacha: {nombre: 'Torbellino', forma: 'circulo', r: 42, dano: 3, empuje: 22},
  arco: {nombre: 'Lluvia de flechas', forma: 'balas', n: 5, abre: 0.7, dano: 2},
  tirador: {nombre: 'Ráfaga', forma: 'balas', n: 7, abre: 0.35, dano: 1},
  baston: {nombre: 'Meteoro', forma: 'meteoro', lejos: 60, r: 44, dano: 3, empuje: 20},
};
// Golpes que hay que acertar para cargarla, según la calidad del arma (0 = sin arma o común; 5 = legendaria).
const CARGA = [16, 14, 12, 10, 8, 6];
export const cargaMax = (q) => CARGA[Math.max(0, Math.min(5, Number.isInteger(q) ? q : 0))];
export const especialDe = (fam) => ESPECIALES[fam] || ESPECIALES['puño'];
export const danoEspecial = (fam) => Math.min(TOPE_PLAZA, especialDe(fam).dano);

// Dónde pega: centro del efecto (cx, cy) y si un punto queda dentro.
export function zonaEspecial(fam, x, y, a) {
  const e = especialDe(fam);
  if (e.forma === 'meteoro') return {forma: 'circulo', cx: x + Math.cos(a) * e.lejos, cy: y + Math.sin(a) * e.lejos, r: e.r};
  if (e.forma === 'circulo') return {forma: 'circulo', cx: x, cy: y, r: e.r};
  if (e.forma === 'linea') return {forma: 'linea', cx: x, cy: y, a, largo: e.largo, ancho: e.ancho};
  if (e.forma === 'cono') return {forma: 'cono', cx: x, cy: y, a, alcance: e.alcance, arco: e.arco};
  return {forma: 'balas', cx: x, cy: y};
}
export function tocaZona(z, tx, ty) {
  if (z.forma === 'circulo') return Math.hypot(tx - z.cx, ty - z.cy) <= z.r + 6;
  if (z.forma === 'linea') return enLinea(z.cx, z.cy, z.a, z.largo, z.ancho, tx, ty);
  if (z.forma === 'cono') return enCono(z.cx, z.cy, z.a, z.alcance, z.arco, tx, ty);
  return false;
}
// Ángulos de las balas de la lluvia de flechas o la ráfaga (en abanico hacia donde apuntas).
export function abanicoEspecial(fam, a) {
  const e = especialDe(fam); if (e.forma !== 'balas') return [];
  return Array.from({length: e.n}, (_, i) => a + (e.n > 1 ? (i / (e.n - 1) - 0.5) * e.abre : 0));
}
