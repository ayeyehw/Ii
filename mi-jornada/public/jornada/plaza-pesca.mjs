// El Estanque de los espíritus, en la Fragua del Portón: qué espíritu pica según la hora, el clima y la luna,
// cuánto pesa, si sale con variante, el álbum de cada persona y las cañas. Lo usan el servidor y el teléfono.
// La pesca se juega como en Fisch: lanzar (mantener y soltar), agitar (tocar botones) y recoger (la barra).
import {lunaRoja} from './plaza-tierras.mjs';

export const RAREZAS = [
  {k: 'comun', n: 'Común', tono: 'crema', peso: 60, base: 2},
  {k: 'poco', n: 'Poco común', tono: 'menta', peso: 26, base: 5},
  {k: 'rara', n: 'Rara', tono: 'cielo', peso: 10, base: 12},
  {k: 'leyenda', n: 'Legendaria', tono: 'lila', peso: 3.4, base: 35},
  {k: 'mitica', n: 'Mítica', tono: 'oro', peso: 0.6, base: 120},
];
// Variantes (como las mutaciones de Fisch): cambian el color del espíritu y multiplican lo que se paga.
export const VARIANTES = {
  brillante: {n: 'Brillante', x: 2, p: 0.06, tono: 'oro'},
  sombria: {n: 'Sombría', x: 1.5, p: 0.1, solo: 'noche', tono: 'lila'},
  lunar: {n: 'Lunar', x: 3, p: 0.3, solo: 'luna', tono: 'durazno'},
  dorada: {n: 'Dorada', x: 5, p: 0.008, tono: 'oro'},
};
// mov: cómo se mueve en la barra al recoger. calmo · flota (sube y baja lento) · salton (saltos cortos) · nervioso (cambia
// seguido) · dardo (se queda quieto y de pronto cruza la barra). cuando: hora (manana, dia, tarde, noche), clima (sol,
// lluvia, hojas) y luna (solo con luna roja). Sin `cuando`, pica a cualquier hora.
export const ESPIRITUS = [
  {k: 'pez_farol', n: 'Pez farol', r: 0, kg: [0.2, 1.1], mov: 'calmo', txt: 'Alumbra justo lo que no querías ver.'},
  {k: 'carpa_niebla', n: 'Carpa de niebla', r: 0, kg: [0.6, 2.4], mov: 'flota', txt: 'Si la miras fijo, se va. Como tus planes.'},
  {k: 'renacuajo_alma', n: 'Renacuajo de alma', r: 0, kg: [0.05, 0.3], mov: 'salton', txt: 'Todavía no decide en qué convertirse. Tú tampoco.'},
  {k: 'guppy_eco', n: 'Guppy eco', r: 0, kg: [0.1, 0.5], mov: 'nervioso', txt: 'Repite lo último que dijiste. Mal.'},
  {k: 'koi_ceniza', n: 'Koi de ceniza', r: 0, kg: [0.8, 3.2], mov: 'calmo', cuando: {hora: ['manana', 'dia', 'tarde']}, txt: 'Huele a fogata que nadie prendió.'},
  {k: 'anguila_tinta', n: 'Anguila de tinta', r: 1, kg: [0.7, 2.8], mov: 'nervioso', cuando: {hora: ['noche']}, txt: 'Escribe tu nombre en el agua. Con faltas.'},
  {k: 'pez_campana', n: 'Pez campana', r: 1, kg: [0.4, 1.6], mov: 'flota', cuando: {hora: ['manana', 'tarde']}, txt: 'Suena cuando alguien se acuerda de ti.'},
  {k: 'medusa_te', n: 'Medusa de té', r: 1, kg: [0.3, 1.2], mov: 'flota', cuando: {clima: ['lluvia']}, txt: 'Tibia. Un poco amarga. Dulce si esperas.'},
  {k: 'pez_moneda', n: 'Pez moneda', r: 1, kg: [0.2, 0.9], mov: 'salton', cuando: {hora: ['dia']}, txt: 'Vale más de lo que pesa. No te lo tomes personal.'},
  {k: 'polilla_agua', n: 'Polilla de agua', r: 1, kg: [0.1, 0.6], mov: 'nervioso', cuando: {hora: ['noche', 'tarde']}, txt: 'Buscaba la luz bajo el agua. Encontró a Bruni.'},
  {k: 'koi_luna', n: 'Koi lunar', r: 2, kg: [1.5, 5.5], mov: 'flota', cuando: {hora: ['noche']}, txt: 'Nadie la pescó dos veces. Nadie lo intentó tres.'},
  {k: 'raya_vela', n: 'Raya de vela', r: 2, kg: [2, 7], mov: 'calmo', cuando: {hora: ['noche'], clima: ['sol', 'hojas']}, txt: 'Lleva la llama de alguien que ya no viene.'},
  {k: 'pez_nube', n: 'Pez nube', r: 2, kg: [0.5, 2.5], mov: 'salton', cuando: {clima: ['lluvia']}, txt: 'Se infla cuando llueve. Llora cuando para.'},
  {k: 'caballito_runa', n: 'Caballito de runa', r: 2, kg: [0.1, 0.7], mov: 'dardo', cuando: {hora: ['manana', 'dia']}, txt: 'Tiene escrita una palabra. No te va a decir cuál.'},
  {k: 'hoja_viva', n: 'Hoja viva', r: 2, kg: [0.05, 0.2], mov: 'nervioso', cuando: {clima: ['hojas']}, txt: 'Se cayó del árbol y decidió seguir.'},
  {k: 'ballena_farol', n: 'Ballenita del farol', r: 3, kg: [8, 22], mov: 'calmo', cuando: {hora: ['noche']}, txt: 'Cabe en tu mano. No cabe en el estanque. Nadie entiende.'},
  {k: 'koi_jotun', n: 'Koi de Jötunheim', r: 3, kg: [4, 12], mov: 'dardo', cuando: {hora: ['tarde', 'manana']}, txt: 'Vino del frío. Todavía no se le pasa.'},
  {k: 'sierpe_yunque', n: 'Sierpe del yunque', r: 3, kg: [3, 9], mov: 'nervioso', txt: 'Nació de una chispa que cayó al agua. Bruni lo niega.'},
  {k: 'ojo_estanque', n: 'El Ojo del Estanque', r: 4, kg: [30, 66], mov: 'dardo', cuando: {luna: true}, txt: 'Te estaba mirando antes de que llegaras.'},
  {k: 'carpa_reina', n: 'La Carpa Reina', r: 4, kg: [20, 45], mov: 'flota', cuando: {hora: ['noche'], clima: ['lluvia']}, txt: 'Si la sueltas, vuelve. Si no, también.'},
  // ---- las familias nuevas: cada una pica solo en su momento ----
  {k: 'carbonilla', n: 'Carbonilla', fam: 'fragua', r: 0, kg: [0.1, 0.6], mov: 'calmo', cuando: {hora: ['manana', 'dia', 'tarde']}, txt: 'Sigue caliente por dentro. No lo abraces.'},
  {k: 'pez_escoria', n: 'Pez escoria', fam: 'fragua', r: 0, kg: [0.3, 1.4], mov: 'salton', cuando: {hora: ['manana', 'dia', 'tarde']}, txt: 'Lo que sobró de una espada buena. Nadie se lo dijo.'},
  {k: 'clavo_nadador', n: 'Clavo nadador', fam: 'fragua', r: 1, kg: [0.05, 0.3], mov: 'dardo', cuando: {hora: ['manana', 'dia', 'tarde']}, txt: 'Se escapó del yunque a medio martillazo. Bruni todavía lo busca.'},
  {k: 'lucio_fuelle', n: 'Lucio fuelle', fam: 'fragua', r: 1, kg: [0.8, 3], mov: 'flota', cuando: {hora: ['manana', 'dia', 'tarde']}, txt: 'Respira hondo por los dos. Tú no lo haces.'},
  {k: 'pez_lingote', n: 'Pez lingote', fam: 'fragua', r: 2, kg: [2, 6], mov: 'calmo', cuando: {hora: ['manana', 'dia', 'tarde']}, txt: 'Pesa lo que vale. Vale lo que Bruni diga.'},
  {k: 'salamandra_temple', n: 'Salamandra del temple', fam: 'fragua', r: 3, kg: [6, 16], mov: 'nervioso', cuando: {hora: ['manana', 'dia', 'tarde']}, txt: 'El agua hierve donde nada. El estanque ya se acostumbró.'},
  {k: 'goteron', n: 'Goterón', fam: 'lluvia', r: 0, kg: [0.05, 0.4], mov: 'salton', cuando: {clima: ['lluvia']}, txt: 'Se cayó del tejado y decidió no volver a subir.'},
  {k: 'renacuajo_charco', n: 'Renacuajo de charco', fam: 'lluvia', r: 0, kg: [0.03, 0.2], mov: 'nervioso', cuando: {clima: ['lluvia']}, txt: 'Lleva un pedacito de cielo. Lo cuida más que tú a tus cosas.'},
  {k: 'pez_paraguas', n: 'Pez paraguas', fam: 'lluvia', r: 1, kg: [0.3, 1.3], mov: 'flota', cuando: {clima: ['lluvia']}, txt: 'Alguien lo dejó abierto bajo la lluvia. Se quedó esperando.'},
  {k: 'caracol_tejado', n: 'Caracol del tejado', fam: 'lluvia', r: 1, kg: [0.2, 0.9], mov: 'calmo', cuando: {clima: ['lluvia']}, txt: 'Se mudó con todo y casa. A la teja nadie le preguntó.'},
  {k: 'anguila_trueno', n: 'Anguila de trueno', fam: 'lluvia', r: 2, kg: [1.5, 5], mov: 'dardo', cuando: {clima: ['lluvia']}, txt: 'Se tragó un relámpago. Ahora le debe un trueno a alguien.'},
  {k: 'arcoiris_ahogado', n: 'Arcoíris ahogado', fam: 'lluvia', r: 3, kg: [5, 14], mov: 'flota', cuando: {clima: ['lluvia']}, txt: 'Cayó al estanque una tarde de lluvia. Desde entonces llora colores.'},
  {k: 'pez_bostezo', n: 'Pez bostezo', fam: 'suenos', r: 0, kg: [0.2, 1], mov: 'calmo', cuando: {hora: ['noche']}, txt: 'Bosteza. Tú también. Ya está.'},
  {k: 'calcetin_perdido', n: 'Calcetín perdido', fam: 'suenos', r: 0, kg: [0.05, 0.3], mov: 'nervioso', cuando: {hora: ['noche']}, txt: 'Todos los calcetines que pierdes terminan aquí. Este es tuyo.'},
  {k: 'pez_de_cuento', n: 'Pez de cuento', fam: 'suenos', r: 1, kg: [0.4, 1.5], mov: 'flota', cuando: {hora: ['noche']}, txt: 'Se sabe un final distinto cada noche. Ninguno feliz del todo.'},
  {k: 'medusa_manta', n: 'Medusa de manta', fam: 'suenos', r: 1, kg: [0.5, 2], mov: 'flota', cuando: {hora: ['noche']}, txt: 'Tibia como la frazada de la abuela. Pica igual.'},
  {k: 'pez_almohada', n: 'Pez almohada', fam: 'suenos', r: 2, kg: [1, 4], mov: 'calmo', cuando: {hora: ['noche']}, txt: 'Nunca termina de despertar. Si lo despiertas, te debe una noche.'},
  {k: 'pez_pesadilla', n: 'Pez pesadilla', fam: 'suenos', r: 3, kg: [8, 20], mov: 'dardo', cuando: {hora: ['noche']}, txt: 'Nada en los sueños que no cuentas en la mañana. Te conoce.'},
  {k: 'pez_diente', n: 'Pez diente', fam: 'luna', r: 0, kg: [0.1, 0.6], mov: 'nervioso', cuando: {luna: true}, txt: 'Se cayó solo. Nadie sabe de quién era. Nadie quiere saber.'},
  {k: 'pez_susurro', n: 'Pez susurro', fam: 'luna', r: 0, kg: [0.2, 0.8], mov: 'flota', cuando: {luna: true}, txt: 'Tiene la boca cosida. Igual escuchas tu nombre.'},
  {k: 'pez_muneca', n: 'Pez muñeca', fam: 'luna', r: 1, kg: [0.3, 1.2], mov: 'salton', cuando: {luna: true}, txt: 'Le falta un ojo. Lo está buscando. Está mirando el tuyo.'},
  {k: 'pez_sin_sombra', n: 'Pez sin sombra', fam: 'luna', r: 2, kg: [1, 4], mov: 'dardo', cuando: {luna: true}, txt: 'No tiene sombra. Si lo miras bien, tampoco tiene cuerpo.'},
  {k: 'sin_cara', n: 'La Sin Cara', fam: 'luna', r: 3, kg: [10, 28], mov: 'dardo', cuando: {luna: true}, txt: 'No necesita ojos. Ya sabe dónde estás.'},
  {k: 'duerme_debajo', n: 'El que Duerme Debajo', fam: 'luna', r: 4, kg: [80, 180], mov: 'calmo', cuando: {luna: true}, txt: 'Duerme bajo el estanque. La luna roja casi lo despierta. Casi.'},
];
for (const e of ESPIRITUS) e.fam ||= 'estanque';
export const ESPIRITU = Object.fromEntries(ESPIRITUS.map((e) => [e.k, e]));
// Las páginas del álbum: una por familia, en este orden.
export const FAMILIAS = [
  {k: 'estanque', n: 'Del estanque'},
  {k: 'fragua', n: 'De la fragua'},
  {k: 'lluvia', n: 'De la lluvia'},
  {k: 'suenos', n: 'De los sueños'},
  {k: 'luna', n: 'De la luna roja'},
];

// Cañas: barra más ancha, más suerte (espíritus raros) y menos botones al agitar. Se compran en el muelle.
export const CANAS = [
  {k: 'bambu', n: 'Caña de bambú', ancho: 0.21, suerte: 0, agita: 0, precio: 0, txt: 'La primera. Se dobla, pero no se rinde.'},
  {k: 'hueso', n: 'Caña de hueso', ancho: 0.28, suerte: 0.2, agita: 0, precio: 150, txt: 'De algo grande que ya no la necesita.'},
  {k: 'suerte', n: 'Caña de la suerte', ancho: 0.26, suerte: 0.3, agita: 0, var: 2, precio: 300, txt: 'Un trébol cuelga de la punta. Nadie sabe quién lo amarró.'},
  {k: 'farol', n: 'Caña del farol', ancho: 0.31, suerte: 0.45, agita: 1, precio: 600, txt: 'Lleva una lucecita. Los espíritus se acercan a mirar.'},
  {k: 'fragua', n: 'Caña de la fragua', ancho: 0.3, suerte: 0.35, agita: 1, fam: 'fragua', precio: 900, txt: 'Bruni la sacó del fuego antes de tiempo. Sigue enojada.'},
  {k: 'escarcha', n: 'Caña de escarcha', ancho: 0.33, suerte: 0.4, agita: 1, lento: 0.8, precio: 1200, txt: 'De Jötunheim. El espíritu que muerde se pone lento de frío.'},
  {k: 'trueno', n: 'Caña de trueno', ancho: 0.31, suerte: 0.45, agita: 1, fam: 'lluvia', precio: 1500, txt: 'Cuando llueve, zumba. Cuando no, espera.'},
  {k: 'suenos', n: 'Caña de los sueños', ancho: 0.32, suerte: 0.45, agita: 1, fam: 'suenos', precio: 1500, txt: 'Pesca mejor si bostezas. Probado.'},
  {k: 'runa', n: 'Caña de runa', ancho: 0.35, suerte: 0.8, agita: 1, precio: 2000, txt: 'Bruni grabó algo en el mango. Dice que es "suerte".'},
  {k: 'luna', n: 'Caña de la luna roja', ancho: 0.33, suerte: 0.6, agita: 1, fam: 'luna', precio: 2500, txt: 'El ojo de la punta parpadea. No se lo menciones.'},
];
export const CANA = Object.fromEntries(CANAS.map((c) => [c.k, c]));
export const PESCA_DIA = 300; // monedas por día que paga la pescadera (después, ya no compra hasta mañana)
export const CESTA = 24; // cuántos espíritus caben en la cesta
export const PESCADERA = {x: 566, y: 348, r: 36}; // su puesto, junto al estanque (dónde está y qué tan cerca hay que llegar)
export const MUELLE = {x: 503, y: 320, r: 22}; // la punta del muelle (pies) en la Fragua del Portón
// Dónde cae la boya según la fuerza del lanzamiento (todos la ven en el mismo lugar).
const ESTANQUE = {x: 506, y: 300, rx: 84, ry: 40}; // el agua (igual que en plaza-fragua.mjs, que importa de aquí)
export const boyaDe = (fuerza, a = 0) => { // a: hacia dónde apunta (-1 izquierda … 0 al frente … 1 derecha)
  const f = Math.max(0, Math.min(1, +fuerza || 0)), d = Math.max(-1, Math.min(1, +a || 0)), r = 10 + f * 30, ang = d * 1.25;
  let x = MUELLE.x + Math.sin(ang) * r * (d > 0 ? 0.9 : 1.5), y = MUELLE.y - 12 - Math.cos(ang) * r; // a la derecha está el puesto: no tan lejos
  const ex = (x - ESTANQUE.x) / (ESTANQUE.rx * 0.88), ey = (y - ESTANQUE.y) / (ESTANQUE.ry * 0.8), k = Math.hypot(ex, ey); // siempre dentro del agua
  if (k > 1) { x = ESTANQUE.x + (x - ESTANQUE.x) / k; y = ESTANQUE.y + (y - ESTANQUE.y) / k; }
  return [Math.round(x), Math.round(y)];
};

// ---------- el tiempo (igual en el servidor y en el teléfono) ----------
export const horaChile = (now) => ((now / 3600000) - 3 + 240) % 24;
export function franja(now) {
  const h = horaChile(now);
  return h >= 6 && h < 10 ? 'manana' : h >= 10 && h < 17.5 ? 'dia' : h >= 17.5 && h < 20.5 ? 'tarde' : 'noche';
}
// el mismo clima que dibuja el teléfono (cambia cada 2 horas)
export function climaEn(now) {
  const block = Math.floor(now / 7200000);
  let h = block * 2654435761 >>> 0; h = (h ^ (h >>> 15)) * 2246822519 >>> 0; const r = (h % 1000) / 1000;
  return r < 0.18 ? 'lluvia' : r < 0.33 ? 'hojas' : 'sol';
}
export function ahora(now) { return {hora: franja(now), clima: climaEn(now), luna: lunaRoja(now)}; }
export function pica(e, c) {
  const w = e.cuando; if (!w) return true;
  if (w.luna && !c.luna) return false;
  if (w.hora && !w.hora.includes(c.hora)) return false;
  if (w.clima && !w.clima.includes(c.clima)) return false;
  return true;
}
// Pista para el álbum (lo que se ve bajo la silueta de los que faltan).
const HORAS = {manana: 'en la mañana', dia: 'de día', tarde: 'al atardecer', noche: 'de noche'}, CLIMAS = {lluvia: 'cuando llueve', sol: 'con cielo despejado', hojas: 'cuando vuelan las hojas'};
export function pista(e) {
  const w = e.cuando; if (!w) return 'Pica a cualquier hora.';
  if (w.luna) return 'Solo sube con la luna roja.';
  const partes = [];
  if (w.hora) partes.push(['manana', 'dia', 'tarde'].every((h) => w.hora.includes(h)) ? 'mientras hay luz' : w.hora.map((h) => HORAS[h]).join(' o '));
  if (w.clima) partes.push(w.clima.map((c) => CLIMAS[c]).join(' o '));
  return 'Pica ' + partes.join(', ') + '.';
}

// ---------- el tirón ----------
// fuerza: 0..1 (qué tan lejos cayó la boya). Lejos pican más los raros.
export function elegir(c, fuerza, cana, rnd = Math.random) {
  const ca = CANA[cana] || CANAS[0], lista = ESPIRITUS.filter((e) => pica(e, c)), su = ca.suerte, f = Math.max(0, Math.min(1, +fuerza || 0));
  const pesoDe = (e) => RAREZAS[e.r].peso * (e.r >= 2 ? (0.55 + f * 0.9) * (1 + su) : e.r === 1 ? 1 + su * 0.4 : Math.max(0.35, 1 - su * 0.5)) * (ca.fam && e.fam === ca.fam ? 2.5 : 1); // las cañas de familia atraen a los suyos
  const total = lista.reduce((s, e) => s + pesoDe(e), 0);
  let x = rnd() * total;
  for (const e of lista) { x -= pesoDe(e); if (x <= 0) return e; }
  return lista[lista.length - 1];
}
export function variante(c, rnd = Math.random, x = 1) { // x: cuánto más salen las variantes (la caña de la suerte, el doble)
  if (c.luna && rnd() < VARIANTES.lunar.p * x) return 'lunar';
  if (rnd() < VARIANTES.dorada.p * x) return 'dorada';
  if (rnd() < VARIANTES.brillante.p * x) return 'brillante';
  if (c.hora === 'noche' && rnd() < VARIANTES.sombria.p * x) return 'sombria';
  return '';
}
// El peso: casi siempre dentro de lo normal de la especie, pero a veces sale uno gigante (más pesado que el máximo)
// y muy de vez en cuando uno colosal. El tamaño se nombra según dónde cae el peso.
export const TAMANOS = [
  {k: 'diminuto', n: 'Diminuto', esc: 0.8},
  {k: 'pequeno', n: 'Pequeño', esc: 0.9},
  {k: 'normal', n: 'Normal', esc: 1},
  {k: 'grande', n: 'Grande', esc: 1.12},
  {k: 'gigante', n: 'Gigante', esc: 1.3},
  {k: 'colosal', n: 'Colosal', esc: 1.5},
];
export const TAMANO = Object.fromEntries(TAMANOS.map((t) => [t.k, t]));
export const GIGANTE = 0.04, COLOSAL = 0.006; // probabilidad de cada uno
export function pesoDe(e, rnd = Math.random) {
  const [a, b] = e.kg, r = rnd();
  const kg = r < COLOSAL ? b * (2.5 + rnd() * 1.5) : r < COLOSAL + GIGANTE ? b * (1.3 + rnd() * 0.9) : a + (b - a) * rnd() ** 1.6;
  return Math.round(kg * 100) / 100;
}
export function tamanoDe(e, kg) {
  const [a, b] = e.kg;
  if (kg >= b * 2.4) return 'colosal';
  if (kg > b * 1.2) return 'gigante';
  const q = (kg - a) / Math.max(0.001, b - a);
  return q >= 0.8 ? 'grande' : q < 0.1 ? 'diminuto' : q < 0.33 ? 'pequeno' : 'normal';
}
// Qué tan largo se ve en las manos, en píxeles del juego (el personaje mide 16): según lo que pesa, no según su rareza.
// Uno de 50 gramos es una cosita entre las manos; uno de 20 kilos mide el doble que tú. El tamaño para su especie suma o resta.
export const LARGO = [6, 60];
export function largoDe(k, kg) {
  const e = ESPIRITU[k]; if (!e) return 14;
  return Math.round(Math.max(LARGO[0], Math.min(LARGO[1], 14 * Math.max(0.01, +kg || 0) ** 0.27 * {diminuto: 0.85, pequeno: 0.93, normal: 1, grande: 1.08, gigante: 1.15, colosal: 1.2}[tamanoDe(e, kg)])));
}
// Los enormes pelean más: se demoran más en subir. garra: 0 normal · 1 gigante · 2 colosal (se sabe al picar, sin decir cuál es).
export const garraDe = (e, kg) => ({gigante: 1, colosal: 2}[tamanoDe(e, kg)] || 0);
// Cómo se juega cada uno al recoger: velocidad del espíritu en la barra, cuánto llena y vacía la línea, y botones al agitar.
export function dificultad(e, cana) {
  const ca = CANA[cana] || CANAS[0], r = e.r, s = Math.min(0.8, ca.suerte || 0); // la caña básica cuesta: el espíritu se mueve más y la barra se vacía antes
  return {
    mov: e.mov, vel: (0.35 + r * 0.16 + (e.mov === 'nervioso' ? 0.15 : e.mov === 'dardo' ? 0.1 : 0)) * (ca.lento || 1) * (1.3 - s * 0.4),
    llena: (0.34 - r * 0.035) * (0.8 + s * 0.3), vacia: (0.22 + r * 0.05) * (1.35 - s * 0.4), ancho: ca.ancho, agitas: Math.max(1, 2 + Math.ceil(r * 0.75) - ca.agita),
  };
}
// Se paga por kilo: cada especie tiene su precio por kg (los raros valen más por kilo) y la variante lo multiplica.
export const precioKg = (e) => Math.round(RAREZAS[e.r].base * 2 / ((e.kg[0] + e.kg[1]) / 2) * 100) / 100;
export const monedasDe = (e, kg, v) => Math.max(1, Math.round(precioKg(e) * kg * (VARIANTES[v]?.x || 1)));

// ---------- el perfil ----------
export function limpiarPesca(x) {
  const p = x && typeof x === 'object' ? x : {}, album = {};
  if (p.album && typeof p.album === 'object') for (const [k, v] of Object.entries(p.album)) {
    if (!ESPIRITU[k] || !v || typeof v !== 'object') continue;
    album[k] = {n: Number.isInteger(v.n) && v.n > 0 ? Math.min(v.n, 99999) : 1, max: Number.isFinite(v.max) && v.max > 0 ? Math.min(v.max, 999) : 0,
      v: Array.isArray(v.v) ? [...new Set(v.v.filter((s) => VARIANTES[s]))] : []};
  }
  const canas = [...new Set(['bambu', ...(Array.isArray(p.canas) ? p.canas.filter((k) => CANA[k]) : [])])];
  const cesta = [], ids = new Set();
  if (Array.isArray(p.cesta)) for (const c of p.cesta) {
    if (cesta.length >= CESTA) break;
    if (!c || !ESPIRITU[c.k] || !Number.isInteger(c.id) || c.id < 1 || ids.has(c.id) || !Number.isFinite(c.kg) || c.kg <= 0) continue;
    ids.add(c.id); cesta.push({id: c.id, k: c.k, kg: Math.min(Math.round(c.kg * 100) / 100, 999), v: VARIANTES[c.v] ? c.v : ''});
  }
  const sig = Math.max(Number.isInteger(p.sig) ? p.sig : 1, ...cesta.map((c) => c.id + 1), 1);
  return {album, canas, cesta, sig, mano: ids.has(p.mano) ? p.mano : null, cana: canas.includes(p.cana) ? p.cana : 'bambu', dia: p.dia && typeof p.dia.d === 'string' && Number.isInteger(p.dia.m) ? {d: p.dia.d, m: Math.max(0, p.dia.m)} : null,
    cebo: Number.isInteger(p.cebo) && p.cebo > 0 ? Math.min(p.cebo, 30) : 0, total: Number.isInteger(p.total) && p.total > 0 ? Math.min(p.total, 1e7) : 0};
}
export const valorDe = (c) => monedasDe(ESPIRITU[c.k], c.kg, c.v);
const cestaPub = (pe) => (pe.cesta || []).map((c) => ({...c, tam: tamanoDe(ESPIRITU[c.k], c.kg), valor: valorDe(c)}));
export const albumPub = (pe) => ({album: pe.album, canas: pe.canas, cana: pe.cana, total: pe.total, cesta: cestaPub(pe), mano: pe.mano ?? null});
// Lo que los demás ven en tu mano (o null).
export function manoPub(pe) {
  const c = (pe.cesta || []).find((x) => x.id === pe.mano); if (!c) return null;
  return {k: c.k, v: c.v, kg: c.kg, tam: tamanoDe(ESPIRITU[c.k], c.kg)};
}

// Una tirada en curso vive en la conexión (no en el perfil): si se corta, se pierde, como en cualquier estanque.
// Los pasos: lanzar → (espera) → pica → agitar → recoger → atrapar/soltar. El servidor elige el espíritu y mide el tiempo.
export const ESPERA = [2200, 10000], JUEGO_MIN = 1800, VENCE = 70000;
export function lanzar(pe, fuerza, now, rnd = Math.random) {
  const c = ahora(now), e = elegir(c, fuerza, pe.cana, rnd), f = Math.max(0, Math.min(1, +fuerza || 0)), ca = CANA[pe.cana] || CANAS[0];
  // poco apretado = cae cerca y tarda mucho en picar; bien cargado = pica antes. Las cañas buenas atraen más rápido.
  const espera = Math.round((ESPERA[0] + (ESPERA[1] - ESPERA[0]) * Math.pow(1 - f, 1.3)) * (0.75 + rnd() * 0.5) * (1.3 - Math.min(0.8, ca.suerte || 0) * 0.6));
  const cebo = pe.cebo > 0; if (cebo) pe.cebo--; // la carnada del Bosque: pica en la mitad del tiempo y salen más variantes
  const kg = pesoDe(e, rnd), garra = garraDe(e, kg), dif = dificultad(e, pe.cana); dif.llena *= [1, 0.85, 0.7][garra];
  return {k: e.k, kg, v: variante(c, rnd, (CANA[pe.cana]?.var || 1) * (cebo ? 1.5 : 1)), at: now, espera: cebo ? Math.max(1200, Math.round(espera / 2)) : espera, cebo, dif, garra};
}
// Al atrapar: suma al álbum y paga (con tope diario). Devuelve lo que se le cuenta a la persona.
export function atrapar(pe, t, dia) {
  const e = ESPIRITU[t?.k]; if (!e) return null;
  const a = pe.album[e.k], nuevo = !a, record = !a || t.kg > a.max, varNueva = !!t.v && !(a?.v || []).includes(t.v);
  pe.album[e.k] = {n: (a?.n || 0) + 1, max: Math.max(a?.max || 0, t.kg), v: t.v ? [...new Set([...(a?.v || []), t.v])] : a?.v || []};
  pe.total = (pe.total || 0) + 1;
  // va a la cesta (si cabe); se cobra cuando se le vende a la pescadera
  pe.cesta ||= []; pe.sig ||= 1;
  const cabe = pe.cesta.length < CESTA, id = cabe ? pe.sig++ : 0;
  if (cabe) pe.cesta.push({id, k: e.k, kg: t.kg, v: t.v || ''});
  return {k: e.k, kg: t.kg, tam: tamanoDe(e, t.kg), v: t.v, id, enCesta: cabe, lleno: !cabe, valor: monedasDe(e, t.kg, t.v), nuevo, record: record && !nuevo, varNueva, n: Object.keys(pe.album).length, de: ESPIRITUS.length};
}
// Tener uno en la mano (o ninguno, con null).
export function sostener(pe, id) {
  if (id == null || id === 0) { pe.mano = null; return true; }
  if (!(pe.cesta || []).some((c) => c.id === id)) return false;
  pe.mano = id; return true;
}
// Soltar uno de vuelta al estanque (se va de la cesta; sigue en el álbum).
export function devolver(pe, id) {
  const i = (pe.cesta || []).findIndex((c) => c.id === id); if (i < 0) return false;
  pe.cesta.splice(i, 1); if (pe.mano === id) pe.mano = null; return true;
}
// Vender a la pescadera: los pedidos (o todos), del más barato al más caro hasta el tope del día. Los que no
// alcanzan a pagarse se quedan en la cesta para mañana.
export function vender(pe, ids, dia) {
  if (!pe.dia || pe.dia.d !== dia) pe.dia = {d: dia, m: 0};
  const quiere = ids === 'todo' ? [...pe.cesta] : pe.cesta.filter((c) => ids.includes(c.id));
  quiere.sort((a, b) => valorDe(a) - valorDe(b));
  let monedas = 0; const vendidos = [], quedan = [];
  for (const c of quiere) {
    const v = valorDe(c);
    // uno que vale más que todo un día se paga entero, si todavía no le has vendido nada hoy (si no, nunca se podría vender)
    if (pe.dia.m + monedas + v <= PESCA_DIA || (v > PESCA_DIA && pe.dia.m + monedas === 0)) { monedas += v; vendidos.push(c.id); } else quedan.push(c.id);
  }
  pe.cesta = pe.cesta.filter((c) => !vendidos.includes(c.id)); if (vendidos.includes(pe.mano)) pe.mano = null;
  pe.dia.m += monedas;
  return {monedas, vendidos: vendidos.length, quedan: quedan.length, tope: quedan.length > 0};
}
// Tasar (como el tasador de Fisch): La del velo vuelve a pesar el espíritu y lo mira de nuevo. Cobra según su
// rareza; el peso y la variante se vuelven a tirar, y puede salir mejor… o peor. Si sale un récord, el álbum lo anota.
export const costoTasar = (e) => Math.max(5, Math.round(RAREZAS[e.r].base * 1.2));
export function tasar(pe, id, coins, now, rnd = Math.random) {
  const c = (pe.cesta || []).find((x) => x.id === id); if (!c) return {no: 'Ese espíritu ya no está en tu cesta.'};
  const e = ESPIRITU[c.k], costo = costoTasar(e);
  if (coins < costo) return {no: 'Te faltan monedas.'};
  const antes = {kg: c.kg, v: c.v || '', tam: tamanoDe(e, c.kg), valor: valorDe(c)};
  c.kg = pesoDe(e, rnd); c.v = variante(ahora(now), rnd) || '';
  const despues = {kg: c.kg, v: c.v, tam: tamanoDe(e, c.kg), valor: valorDe(c)};
  const a = pe.album[e.k]; if (a) { a.max = Math.max(a.max, c.kg); if (c.v && !a.v.includes(c.v)) a.v.push(c.v); }
  return {costo, antes, despues, id, k: c.k, record: !!a && c.kg >= a.max && c.kg > antes.kg};
}
export function comprarCana(pe, k, coins) {
  const c = CANA[k]; if (!c) return {no: 'Esa caña no existe.'};
  if (pe.canas.includes(k)) { pe.cana = k; return {ok: true, gasto: 0}; }
  if (coins < c.precio) return {no: 'Te faltan monedas.'};
  pe.canas.push(k); pe.cana = k; return {ok: true, gasto: c.precio};
}
