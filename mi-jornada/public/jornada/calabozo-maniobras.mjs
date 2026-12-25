// La maniobra de cada familia de armas en el calabozo: el botón de la especial la usa mientras la especial no está llena.
// Todas son de dos tiempos, como el hacha: haces algo y después lo aprovechas. Reglas puras; el cliente dibuja y pega.
// espera: ms entre una y otra. dano: veces el golpe del arma. El hacha tiene la suya aparte (calabozo-hacha.mjs).
export const MANIOBRA = {
  'puño': {nombre: 'Agarrón', espera: 2200, alcance: 34, sostiene: 900, dano: 2, otros: 2.4, vel: 300, largo: 150},
  espada: {nombre: 'Contragolpe', espera: 2300, ventana: 260, dano: 2.4, radio: 46, premio: 300}, // si te pegan en la ventana, no te duele y contestas; si fallas, esperas
  lanza: {nombre: 'Garrocha', espera: 2400, planta: 110, vuelo: 330, largo: 82, alto: 26, dano: 1.8, radio: 32},
  martillo: {nombre: 'Losa', espera: 2600, sale: 26, sube: 150, vive: 7000, tope: 2, dano: 2.4, golpe: 0.8, vel: 310, cerca: 48},
  arco: {nombre: 'Flechas con cuerda', espera: 2800, atras: 46, flechas: 3, abre: 0.42, dano: 0.8, tiron: 1.3, dura: 5000},
  tirador: {nombre: 'Rebote', espera: 3000, saltos: 6, busca: 130, vel: 320, dano: 1.5, sube: 0.15, premio: 250},
  baston: {nombre: 'Orbe', espera: 3200, lejos: 66, vive: 6000, llena: 6, chispa: 0.7, chispas: 3, busca: 110, dano: 1.2, crece: 0.45, radio: 32, masRadio: 5},
  pistola: {nombre: 'Moneda', espera: 2600, vuelo: 820, lejos: 34, alto: 40, dano: 2.6, baja: 0.85, saltos: 4, busca: 170},
  escopeta: {nombre: 'Patada', espera: 2600, atras: 66, vuelo: 270, alcance: 74, arco: 80, dano: 2.6, empuje: 34},
  fusil: {nombre: 'Enfoque', espera: 3000, listo: 430, dura: 640, largo: 340, ancho: 9, dano: 2, justo: 3.4},
  trabuco: {nombre: 'Barril', espera: 3400, vuelo: 380, lejos: 74, alto: 34, mecha: 2600, dano: 2, tiro: 2.9, radio: 46, radioTiro: 62},
};
const dif = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export const enGuardia = (t0, t) => t >= t0 && t - t0 <= MANIOBRA.espada.ventana;
// Fusil: null antes de tiempo, 'justo' mientras dura el destello, 'tarde' si se pasó (dispara igual, sin el premio)
export const enfoque = (e) => (e < MANIOBRA.fusil.listo ? null : e <= MANIOBRA.fusil.dura ? 'justo' : 'tarde');

// El más cercano que no esté en la lista de los ya tocados. `k` dice de quién es cada blanco: las piezas de un mismo jefe cuentan como uno.
export function cercano(x, y, objs, max = Infinity, ya = null) {
  let mejor = null, md = max; for (const o of objs) { if (ya?.has(o.k || o)) continue; const d = Math.hypot(o.x - x, o.y - y); if (d < md) { md = d; mejor = o; } } return mejor;
}
// Moneda: a quiénes les llega el tiro, en orden, saltando de uno al más cercano. Si hay uno solo le llega dos veces.
export function cadena(x, y, objs, {saltos, busca} = MANIOBRA.pistola) {
  const L = [], ya = new Set(); let p = cercano(x, y, objs); while (p && L.length < saltos) { L.push(p); ya.add(p.k || p); p = cercano(p.x, p.y, objs, busca, ya); }
  return L.length === 1 ? [L[0], L[0]] : L;
}
// Piedra: el siguiente rebote. Puede volver a uno ya tocado, pero nunca al último.
export const rebote = (x, y, objs, ultimo) => cercano(x, y, objs.filter((o) => o !== ultimo && !(o.e && o.e === ultimo?.e) && !(o.k && o.k === ultimo?.k)), MANIOBRA.tirador.busca);
// Cuerda: hacia dónde se juntan los enganchados: el centro del grupo, o hacia ti si es uno solo.
export function nudo(x, y, objs) {
  if (objs.length > 1) return {x: objs.reduce((s, o) => s + o.x, 0) / objs.length, y: objs.reduce((s, o) => s + o.y, 0) / objs.length};
  const o = objs[0], d = Math.hypot(o.x - x, o.y - y) || 1, k = Math.min(1, 24 / d); return {x: x + (o.x - x) * k, y: y + (o.y - y) * k};
}
export const enFrente = (x, y, a, alcance, arco, o) => { const d = Math.hypot(o.x - x, o.y - y); return d <= alcance + (o.r || 0) && (d < 10 || dif(Math.atan2(o.y - y, o.x - x), a) <= arco * Math.PI / 360 + 0.12); };

// ---------- mantener el botón: el golpe cargado ----------
// Comparte la espera con la maniobra: es una o la otra. A los jefes y a los grandes les duele, pero no se dejan arrastrar.
export const CARGADA = {
  hacha: {espera: 4200, niveles: [480], largo: 150, ancho: 18, vel: 300, dano: 1.5, congela: 1300, gancho: {alcance: 32, vel: 340, largo: 175, dano: 1.2, muro: 2.6, otros: 1.6}}, // ola de hielo; con uno pegado, lo engancha y lo estampa
  martillo: {espera: 3900, niveles: [420, 850, 1350], radio: [32, 44, 58], dano: [1.5, 2.2, 3], grietas: [3, 4, 6], danoGrieta: 0.8, rGrieta: 15, tarda: 420},
  lanza: {espera: 3700, niveles: [420], largo: 185, vel: 390, dano: 1.1, muro: 2.6, lleva: 3},
  baston: {espera: 2600, niveles: [260], dura: 2600, tic: 170, dano: [0.3, 0.75], largo: [90, 230], ancho: [3, 11], energia: 34},
};
// En qué nivel va la carga (0 = todavía no). El bastón no carga: empieza a los 260 ms.
export const nivelCarga = (fam, ms) => (CARGADA[fam]?.niveles || []).filter((n) => ms >= n).length;
// ---------- arco: soltar justo cuando se llena ----------
export const ARCO_JUSTO = {gracia: 190, abre: 0.2, dano: 0.62}; // tres flechas: a uno solo de cerca le dan todas
export const tiroJusto = (ms, llena) => ms >= llena && ms <= llena + ARCO_JUSTO.gracia;
// ---------- armas de fuego: cargador y recarga al ritmo ----------
// Reemplaza a la energía. Al vaciarse recarga solo; un toque dentro de la franja dorada termina al tiro y la próxima bala sale cargada.
export const CARGADOR = {pistola: {balas: 10, ms: 950}, escopeta: {balas: 4, ms: 1500}, fusil: {balas: 4, ms: 1500}, trabuco: {balas: 3, ms: 1500}};
export const RITMO = {desde: 0.5, hasta: 0.72, fuerza: 1.6, falla: 1.25}; // si tocas fuera de la franja, esa recarga demora un poco más (una sola vez)
export function tocaRecarga(r, t) { // r: {t0, ms, uso}
  if (!r || r.uso) return null; r.uso = 1; const k = (t - r.t0) / r.ms; if (k >= RITMO.desde && k <= RITMO.hasta) return 'justo'; r.ms *= RITMO.falla; return 'mal';
}
