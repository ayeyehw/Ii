// La pelea de La Plaza y de todo lo que hay afuera: la misma del calabozo. Aquí no hay números propios: las formas, los pesos,
// el daño, la vida y las maniobras salen de lib/calabozo-*.mjs y de plaza-descenso; esto solo dice cómo se aplican cuando
// quien decide es el servidor. Puro: lo usan plaza-core (servidor), plaza-pelea.js (navegador) y las pruebas.
import {FAM, esperaDe} from './plaza-armas.mjs';
import {TEMPLATES} from './plaza-catalog.mjs';
import {combateMazmorra} from './plaza-stats.mjs';
import {escalaPiso} from './plaza-descenso.mjs';
import {geoGolpe, tocaGolpe, danoMaz, danoEspecial, pesoGolpe, topeAguante, ARCO_LLENO, ESQUIVE, SALIDA} from './calabozo-combate.mjs';
import {ARCO_JUSTO, MANIOBRA} from './calabozo-maniobras.mjs';
import {HACHA} from './calabozo-hacha.mjs';

// ---------- el arma ----------
// Cómo pega según la primera palabra del nombre, y su peso [cuánto tarda, cuánto pega]. Es la tabla de calabozo-golpe.mjs (que
// también dibuja y por eso no corre en el servidor); una prueba revisa que digan lo mismo.
const ESTILOS = {Estoque: 'estoque', Sable: 'sable', Filo: 'filo', Montante: 'pesada', Mandoble: 'pesada', Tizona: 'tizona', Hoja: 'hoja', Tridente: 'tridente', Lucero: 'lucero', Katana: 'filo'};
export const estiloDe = (w) => ESTILOS[String(TEMPLATES[w?.k]?.name || '').split(' ')[0]] || null;
export const PESO = {estoque: [0.75, 0.72], filo: [0.88, 0.86], pesada: [1.45, 1.6]};
export const famArma = (w) => (w && FAM[w.fam] ? w.fam : 'puño');
export const esDeLejos = (fam) => FAM[fam]?.tipo === 'disparo' || FAM[fam]?.tipo === 'hechizo';
const LENTAS = {arco: 1.8, tirador: 1.5}; // de lejos se dispara más lento, como abajo
export const esperaPelea = (w, st = {}) => { const fam = famArma(w); return Math.round(esperaDe(fam, st) * (PESO[estiloDe(w)]?.[0] || 1) * (LENTAS[fam] || 1)); };
// Tu equipo cuenta (abajo, en el descenso, todos parten iguales): fuerza, agilidad, crítico y la forja.
export const combate = (w, st = {}) => combateMazmorra(st, {}, famArma(w), 1, w?.fo || 0);
// Lo que pega un golpe normal a un monstruo, antes del crítico (manos: el hacha anda volando y pega a puños con su fuerza).
export const danoPelea = (w) => { const fam = famArma(w), es = estiloDe(w); if (w?.manos) return HACHA.puños.dano * (1 + (w.q ?? 0) * 0.3); return FAM[fam].dano * (1 + (w?.q ?? 0) * 0.3) * (PESO[es]?.[1] || 1) * danoMaz(fam, es); };
export const danoFlecha = (w, {lleno = false, justo = false} = {}) => danoPelea(w) * (lleno ? FAM.arco.danoCarga * ARCO_LLENO : 1) * (justo ? ARCO_JUSTO.dano : 1);
export const baseEspecial = (w) => danoPelea(w) * danoEspecial(famArma(w));
export const r1 = (v) => Math.round(v * 10) / 10;

// ---------- la vida de lo que vive afuera ----------
// SOMBRAS guarda la vida base (la misma escala de los monstruos del calabozo) y afuera se multiplica como en el primer piso.
export const VIDA = escalaPiso(1).hp;
export const vidaAfuera = (base) => Math.max(1, Math.round(base * VIDA));
export const pesado = (base) => topeAguante(base) > 8; // a estos no se los levanta ni se los arrastra

// ---------- los golpes ----------
export const RADIO = {persona: 6, cosa: 8, monstruo: (esc = 1) => 6.5 * esc};
export const geoPelea = (w, {gracia = false, salida = false} = {}) => geoGolpe(famArma(w), estiloDe(w), {gracia, salida});
export {tocaGolpe, pesoGolpe, ESQUIVE, SALIDA};
// cómo se mueve cada arma: igual que en calabozo.js
export const movimiento = (fam, es) => (es === 'lucero' ? 'martillo' : es === 'tridente' || fam === 'lanza' ? 'tridente' : es || (fam === 'espada' ? 'espada' : fam));
export const serieDe = (fam) => FAM[fam].combo || 3; // el tercer golpe seguido es el de gracia, con cualquier arma
// Los momentos en que un ataque pega: en (ms), mult (sobre el golpe), emp (empujón), sin (corte de más: no se dibuja entero ni toca a las personas).
export function planGolpe(fam, es, {gracia = false, salida = false} = {}) {
  const p = (en, mult = 1, mas = {}) => ({en, mult, ...mas});
  if (salida) return [p(0)];
  switch (movimiento(fam, es)) {
    case 'sable': return gracia ? [p(0), p(140, 0.35, {sin: 1}), p(280, 0.35)] : [p(0)];
    case 'tizona': return [p(gracia ? 260 : 0)];
    case 'hoja': return gracia ? [p(50), p(200, 0.6)] : [p(50)];
    case 'pesada': return [p(gracia ? 420 : 120)];
    case 'tridente': return [p(gracia ? 120 : 60, 1, gracia ? {emp: 2} : {})];
    case 'martillo': return [p(gracia ? 280 : FAM.martillo.prepara)];
    case 'hacha': return gracia ? [p(0), p(130, 0.35, {sin: 1}), p(260, 0.35), p(390, 0.35, {sin: 1})] : [p(FAM.hacha.prepara)];
    case 'puño': return [p(gracia ? 180 : 0)];
    case 'espada': return [p(gracia ? 230 : 0)];
    default: return [p(0)]; // estoque y filo pegan al tiro
  }
}
// El salto del golpe de gracia [px, ms, alto, cae pesado]; null si no salta.
export function saltoDe(fam, es) {
  return {tizona: [6, 260, 16, 0], pesada: [6, 300, 22, 1], martillo: [5, 280, 20, 1], 'puño': [4, 180, 10, 0], espada: [6, 230, 16, 0]}[movimiento(fam, es)] || null;
}
export const FUERZA_GRACIA = 1.5;
export const amparoExtra = (fam, es) => (FAM[fam].prepara || 0) + (movimiento(fam, es) === 'pesada' ? 120 : 0);

// ---------- la especial ----------
// Las mismas del calabozo, contadas como una lista de momentos que el servidor va soltando:
//   zona: {en, forma: circulo|linea|cono|anillo, x, y, r/largo..., mult, emp, aturde, pers}   balas: {en, angs, mult, luna?}
// pers: lo que quita a otra persona (corazones enteros, con el tope de siempre). ob: el enemigo más cercano (o null).
export const NOMBRE_ESP = {'puño': 'Gran golpe', espada: 'Tajo lunar', lanza: 'Rayo perforante', martillo: 'Terremoto', hacha: 'Torbellino', arco: 'Lluvia de flechas', tirador: 'Ráfaga', baston: 'Pilar de luz', pistola: 'Seis de latón', escopeta: 'Rosa de sangre', fusil: 'Corte de la grieta', trabuco: 'Salva de brasa'};
export const nombreEsp = (fam, el) => (fam === 'baston' ? (el === 'fuego' ? 'Meteoro' : ['sombra', 'veneno', 'hojas'].includes(el) ? 'Nube tóxica' : 'Pilar de luz') : NOMBRE_ESP[fam] || NOMBRE_ESP['puño']);
export function planEspecial(fam, el, x, y, a, ob = null, azar = Math.random) {
  const ca = Math.cos(a), sa = Math.sin(a), R = (n) => Math.round(n * 10) / 10, punto = (d, k = 1) => [R(x + ca * d), R(y + sa * d * k)];
  const circulo = (en, [cx, cy], r, mult, emp, pers, mas = {}) => ({en, forma: 'circulo', x: cx, y: cy, r, mult, emp, pers, ...mas});
  switch (fam) {
    case 'espada': return {pasos: [{en: 0, forma: 'balas', angs: [a], mult: 3, luna: 1, pers: 2}]};
    case 'lanza': return {pasos: [{en: 0, forma: 'linea', x, y, a, largo: 250, ancho: 24, mult: 3.5, emp: 18, pers: 2}]};
    case 'martillo': { const c = punto(30, 0.8); return {c, pasos: [circulo(0, c, 58, 3, 26, 3, {aturde: 1400}), circulo(260, c, 96, 1.2, 14, 0, {menos: 58})]}; }
    case 'hacha': return {pasos: Array.from({length: 8}, (_, i) => ({en: i * 180, forma: 'circulo', mio: 1, r: 46, mult: 0.8, emp: 3, pers: i ? 1 : 2, atrae: 110}))};
    case 'arco': {
      const c = ob ? [ob.x, ob.y] : punto(90), pts = Array.from({length: 16}, () => { const t = azar() * Math.PI * 2, r = Math.sqrt(azar()) * 44; return [R(c[0] + Math.cos(t) * r), R(c[1] + Math.sin(t) * r * 0.7)]; });
      return {c, pts, pasos: pts.map((q, i) => circulo(530 + i * 55, q, 13, 1.1, 4, 1))};
    }
    case 'tirador': return {pasos: [0, 130, 260].map((en) => ({en, forma: 'balas', angs: Array.from({length: 7}, (_, i) => a + (i / 6 - 0.5) * 0.7), mult: 1.2, v: 300, pers: 1}))};
    case 'pistola': return {pasos: Array.from({length: 6}, (_, i) => ({en: i * 70, forma: 'balas', angs: [a + (i % 2 ? 1 : -1) * 0.05], mult: 2.5, pers: 2}))};
    case 'escopeta': return {pasos: [{en: 0, forma: 'balas', angs: Array.from({length: 14}, (_, i) => a + i / 14 * Math.PI * 2), mult: 2.5, pasa: 1, pers: 2}]};
    case 'fusil': return {pasos: [{en: 0, forma: 'linea', x, y, a, largo: 320, ancho: 20, mult: 5, emp: 14, pers: 3}]};
    case 'trabuco': return {pasos: Array.from({length: 4}, (_, i) => ({en: i * 110, forma: 'balas', angs: [a + (i - 1.5) * 0.3], mult: 1.6, pers: 2}))};
    case 'baston': {
      const c = ob ? [ob.x, ob.y] : punto(70);
      if (el === 'fuego') return {c, pasos: [circulo(480, c, 52, 3.5, 22, 3)]};
      if (['sombra', 'veneno', 'hojas'].includes(el)) return {c, nube: 3200, pasos: Array.from({length: 8}, (_, i) => circulo(i * 400, c, 46, 0.45, 0, i % 3 ? 0 : 1, {chico: 1}))};
      return {c, pasos: [circulo(300, c, 40, 4, 6, 3)]};
    }
    default: return {pasos: [{en: 0, forma: 'cono', x, y: y - 9, a, r: 64, abre: 1.25, mult: 4, emp: 60, aturde: 700, pers: 2}]};
  }
}
const dif = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
// ¿el momento z toca a un cuerpo de radio r con los pies en (tx, ty) y el pecho en cy?
export function tocaPaso(z, tx, ty, cy, r) {
  if (z.forma === 'circulo') { const d = Math.hypot(tx - z.x, ty - z.y); return d < z.r + r && !(z.menos && d <= z.menos); }
  if (z.forma === 'linea') { const dx = tx - z.x, dy = cy - (z.y - 9), l = dx * Math.cos(z.a) + dy * Math.sin(z.a); return l > -6 && l < z.largo + 10 && Math.abs(-dx * Math.sin(z.a) + dy * Math.cos(z.a)) < z.ancho / 2 + r; }
  if (z.forma === 'cono') { const dx = tx - z.x, dy = cy - z.y; return Math.hypot(dx, dy) < z.r + r && dif(Math.atan2(dy, dx), z.a) < z.abre; }
  return false;
}

// ---------- las maniobras: las calcula el navegador de quien pelea y el servidor las revisa ----------
// Cuánto puede pegar seguido una maniobra (en golpes del arma): un tope que se vacía y se vuelve a llenar.
// el elemento del arma: el suyo o el de su juego (igual que ELEMENTO en plaza-armas-fx.js)
export const ELEMENTO_JUEGO = {brasa: 'fuego', bosque: 'hojas', guardian: 'agua'};
export const elementoDe = (w) => (w && !w.manos && (TEMPLATES[w.k]?.el || ELEMENTO_JUEGO[w.set || TEMPLATES[w.k]?.set])) || null;
export const MANO = {tope: 26, porSeg: 8, max: 5.5, lejos: 270, lote: 14, aturde: 2200};
export function gastaMano(p, mult, now) {
  const m = p.mhB ||= {n: MANO.tope, t: now}; m.n = Math.min(MANO.tope, m.n + (now - m.t) * MANO.porSeg / 1000); m.t = now;
  if (!(mult > 0) || mult > m.n) return 0; m.n -= mult; return mult;
}
// lo que el servidor alcanza a perdonar: si rodaste justo cuando te pegaban, el aviso venía viajando
export const PERDON = 110;
export const GUARDIA = {ms: MANIOBRA.espada.ventana + 80, cada: MANIOBRA.espada.espera - 150, premio: 200}; // la espada en guardia: su ventana, más lo que tarda el aviso

// lo que pega el hacha lanzada, en golpes del hacha (abajo parte de otra base)
export const MULT_LANZA = 1.2 / danoMaz('hacha', null);
