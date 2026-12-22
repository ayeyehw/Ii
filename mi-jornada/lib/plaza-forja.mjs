import {RECETAS as ARM_RECETAS} from './plaza-armaduras.mjs';
import {ARMAS_PROPIAS} from './plaza-armas-propias.mjs';
// Forja del herrero: sube un arma de +0 a +10. Cada nivel cuesta más monedas y, desde +3, cristales de forja.
// Datos puros, compartidos por el servidor y el navegador.
export const MAX_FORJA = 10;

const nivel = (f) => Math.max(0, Math.min(MAX_FORJA, Number(f) | 0));

// Lo que cuesta pasar de +f a +f+1 un arma de calidad q; null si ya está en +10.
export function costoForja(q, f) {
  const k = nivel(f), c = Math.max(0, Math.min(5, Number(q) | 0));
  if (k >= MAX_FORJA) return null;
  return {monedas: (10 + 6 * c) * (k + 1) + 6 * k * k, cristales: k < 3 ? 0 : k < 6 ? 1 : k < 9 ? 2 : 3};
}

// Daño ×(1 + 8 % por nivel): +10 pega 1,8 veces.
export const multForja = (f) => Math.round((1 + nivel(f) * 0.08) * 100) / 100;

// Cómo se ve: 0 normal, 1 con brillo (+5), 2 forja maestra (+10).
export const brilloForja = (f) => (nivel(f) >= 10 ? 2 : nivel(f) >= 5 ? 1 : 0);

// Taller del herrero: con la madera, el mineral y las hierbas que se juntan en las Tierras se arman cosas del catálogo.
// Las monedas completan lo que vale el objeto, así fabricar y desmontar nunca deja ganancia.
export const MATERIALES = [['madera', 'madera'], ['mineral', 'mineral'], ['hierba', 'hierba_bruma'], ['cobre', 'cobre'], ['plata', 'plata'], ['obsidiana', 'obsidiana'], ['piedra_lunar', 'piedra_lunar'], ['bronce_campana', 'bronce_campana'], ['lana_prado', 'lana_prado']]; // campo de la receta, objeto que se gasta
const MAT = {madera: 1, mineral: 2, hierba: 1}; // lo que paga el desmontaje por cada uno
const receta = (tpl, madera, mineral, precio, hierba = 0) => ({tpl, madera, mineral, hierba, monedas: Math.max(1, precio - madera * MAT.madera - mineral * MAT.mineral - hierba * MAT.hierba)});
export const RECETAS = [
  receta('honda', 2, 0, 4), receta('espada_palo', 3, 0, 4), receta('lanza_cana', 4, 0, 10), receta('arco_rama', 5, 0, 10),
  receta('baston_aprendiz', 5, 0, 10), receta('hacha_lenador', 4, 1, 10), receta('espada_hierro', 2, 5, 28),
  receta('ballesta', 5, 4, 28), receta('yelmo_hierro', 0, 6, 28),
  receta('pocion_roja', 0, 0, 3, 3), receta('pocion_verde', 0, 0, 3, 3), receta('pocion_azul', 0, 1, 8, 4),
  {...receta('campanita_topo', 0, 0, 28), bronce_campana: 5, cobre: 4, monedas: 5}, {...receta('broche_prado', 2, 0, 28), lana_prado: 6, monedas: 8}, // con lo que sueltan las criaturas de la Pradera
  ...ARM_RECETAS.map((r) => ({madera: 0, mineral: 0, hierba: 0, ...r})),
  ...ARMAS_PROPIAS.map((w) => ({madera: 0, mineral: 0, hierba: 0, tpl: w.id, ...w.pide, monedas: w.monedas})), // las armas propias, de cobre a lunar
];
// Cuánto de un material hay en la mochila (sumando pilas).
export const cuantoHay = (items, tpl) => items.reduce((a, it) => a + (it.tpl === tpl && it.lugar === 'mochila' ? it.n || 1 : 0), 0);
