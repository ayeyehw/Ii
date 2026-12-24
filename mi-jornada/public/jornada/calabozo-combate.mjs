// Reglas del combate del calabozo: puras, sin red ni dibujo. Tiempos en ms del reloj de la partida, distancias en px.
// Un golpe tiene UNA forma (geoGolpe): con ella se decide a quién toca y con ella se dibuja, así lo que ves es lo que pega.
import {FAM} from './plaza-armas.mjs';

const cono = (alcance, arco, grosor = 7) => ({t: 'cono', alcance, arco, grosor});
const linea = (alcance, ancho) => ({t: 'linea', alcance, ancho});
const ruedo = (alcance, adel = 0, grosor = 7) => ({t: 'ruedo', alcance, adel, grosor}); // todo alrededor de un punto que queda `adel` px adelante
// [golpe normal, golpe de gracia]
const GEO = {
  'puño': [cono(20, 90, 5), cono(25, 120, 7)],
  espada: [cono(30, 120), cono(34, 150, 9)],
  tizona: [cono(30, 120), cono(34, 170, 9)],
  hoja: [cono(29, 120, 6), cono(31, 130, 7)],
  sable: [cono(30, 130, 6), ruedo(35, 0, 8)],
  filo: [cono(31, 100, 5), linea(48, 12)],
  estoque: [linea(40, 10), linea(54, 13)],
  pesada: [cono(37, 130, 10), ruedo(34, 14, 10)],
  lanza: [linea(48, 11), linea(57, 14)],
  tridente: [linea(44, 20), linea(50, 24)],
  martillo: [cono(28, 110, 10), ruedo(34, 16, 10)],
  lucero: [cono(29, 110, 10), ruedo(42, 16, 10)],
  hacha: [ruedo(28, 0, 8), ruedo(34, 0, 9)],
};
const PESADAS = new Set(['martillo', 'lucero', 'hacha', 'pesada']);
export const movDe = (fam, es) => (GEO[es] ? es : GEO[fam] ? fam : 'puño');
// salida: el golpe que sale justo al terminar un dash. k: alarga el alcance (bendiciones, puños del hacha).
export function geoGolpe(fam, es, {gracia = false, salida = false, k = 1} = {}) {
  const m = movDe(fam, es), g = salida ? (PESADAS.has(m) ? ruedo(32, 12, 10) : linea(46, 15)) : GEO[m][gracia ? 1 : 0];
  return {...g, alcance: g.alcance * k};
}
const dif = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
export const centroGolpe = (g, x, y, a) => (g.t === 'ruedo' && g.adel ? [x + Math.cos(a) * g.adel, y + Math.sin(a) * g.adel * 0.8] : [x, y]);
// ¿toca a un cuerpo de radio r parado en (tx, ty)? Con que el dibujo le roce el cuerpo, basta.
export function tocaGolpe(g, x, y, a, tx, ty, r) {
  const [cx, cy] = centroGolpe(g, x, y, a), dx = tx - cx, dy = ty - cy, d = Math.hypot(dx, dy);
  if (g.t === 'ruedo') return d <= g.alcance + r;
  if (g.t === 'linea') { const l = dx * Math.cos(a) + dy * Math.sin(a), s = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); return l >= -r && l <= g.alcance + r && s <= g.ancho / 2 + r; }
  if (d > g.alcance + r) return false;
  return d <= r + 3 || dif(Math.atan2(dy, dx), a) <= g.arco * Math.PI / 360 + Math.asin(Math.min(1, r / d));
}

// ---------- balance ----------
// Cuánto pega cada familia aquí, sobre el daño que comparte con la plaza. Meta, a igual calidad: de cerca ~7 por segundo a
// uno solo; de lejos ~4,5 a 5 (estar a salvo se paga); la escopeta solo empata a quemarropa.
export const DANO_MAZ = {espada: 1.1, lanza: 1.85, martillo: 1.15, hacha: 1.05, arco: 1.95, tirador: 1.95, baston: 1.9, pistola: 1.3, escopeta: 0.95, fusil: 2.1, trabuco: 1.45};
export const DANO_ES = {hoja: 0.85, sable: 0.92, estoque: 1.25, filo: 1.05};
export const LEJOS = new Set(['arco', 'tirador', 'baston', 'pistola', 'escopeta', 'fusil', 'trabuco']);
export const danoMaz = (fam, es) => (DANO_MAZ[fam] || 1) * (DANO_ES[es] || 1);
// las especiales de lejos ya pegaban lo suyo: no suben con el ajuste de arriba
export const danoEspecial = (fam) => (LEJOS.has(fam) ? 1.15 / (DANO_MAZ[fam] || 1) : Math.min(1, 1.65 / (DANO_MAZ[fam] || 1)));
export const ARCO_LLENO = 1.35; // premio por tensar hasta el final (además atraviesa a uno)

// ---------- memoria de botones ----------
// Lo que aprietas un poco antes de poder hacerlo queda guardado y sale apenas se puede.
export const GUARDA = {ataque: 230, rodar: 200, especial: 260};
export const vigente = (p, now, tipo) => !!p && now - p.t <= GUARDA[tipo];

// ---------- aguante de los enemigos ----------
// Cada golpe suma su peso; al llegar al tope el enemigo se quiebra: pierde lo que estaba haciendo y queda aturdido.
// Después aguanta un rato sin quebrarse, para que nadie quede encerrado a golpes.
const PESO_G = {'puño': 1, espada: 1.5, tizona: 1.6, hoja: 1, sable: 1.2, filo: 1.3, estoque: 1, pesada: 3.2, lanza: 2, tridente: 2, martillo: 4, lucero: 4, hacha: 3.5,
  arco: 1.2, tirador: 1.1, baston: 2, pistola: 0.8, escopeta: 0.9, fusil: 3.5, trabuco: 4};
export const pesoGolpe = (fam, es, {gracia = false, salida = false, lleno = false} = {}) => (PESO_G[es] || PESO_G[fam] || 1) * (gracia ? 2 : salida ? 1.6 : lleno ? 2 : 1);
export const AGUANTE = {olvida: 1500, descanso: 2200, aturde: 420, aturdeElite: 650};
export const topeAguante = (hp) => (hp <= 6 ? 3 : hp <= 12 ? 6 : hp <= 14 ? 8 : 14);
// e guarda ag (peso juntado), agT (último golpe) y agD (hasta cuándo descansa). hp: vida base de su tipo.
export function sumaAguante(e, peso, now, hp) {
  if (now < (e.agD || 0)) return false;
  e.ag = (now - (e.agT ?? -1e9) > AGUANTE.olvida ? 0 : e.ag || 0) + peso; e.agT = now;
  if (e.ag < topeAguante(hp)) return false;
  e.ag = 0; e.agD = now + AGUANTE.descanso; return true;
}

// ---------- dash ----------
export const ESQUIVE = {ventana: 170, cada: 2200, filo: 1500, fuerza: 1.5, carga: 2};
// te habrían pegado recién empezado el dash: esquive perfecto (uno cada tanto)
export const esquivePerfecto = (now, rodarT, ultimo) => now - rodarT >= 0 && now - rodarT <= ESQUIVE.ventana && now - ultimo >= ESQUIVE.cada;
export const SALIDA = {desde: 130, hasta: 420, fuerza: 1.3, paso: 13}; // golpe al salir del dash
export const haySalida = (now, rodarT) => now - rodarT >= SALIDA.desde && now - rodarT <= SALIDA.hasta;

// ---------- pausa al pegar ----------
// Cuánto se congela el mundo (ms reales). Los golpes repetidos casi no frenan: antes el sable congelaba un quinto de la pelea.
export function pausaGolpe(peso, crit, desde) {
  const p = Math.min(80, 14 + peso * 7 + (crit ? 22 : 0));
  return Math.round(desde < 160 ? p * 0.25 : p);
}
// con qué familia se compara cada arma en el calabozo (para las pruebas de balance)
export const esCerca = (fam) => !LEJOS.has(fam) && !!FAM[fam];

// ---------- devolver balas ----------
// Un golpe abre una ventana corta: lo que venga por donde pegas, vuelve. Si no devolviste nada hay que esperar, y cada golpe
// dado mientras esperas la vuelve a correr: apretar sin parar no devuelve nada, pegar a tiempo sí.
export const PARRY = {ventana: 170, espera: 620, cadena: 90};
export const nuevoParry = () => ({abre: -1e9, lista: -1e9, dio: false, abierto: false});
export function pasoParry(p, now) { // cierra la ventana cuando se acaba
  if (p.abierto && now - p.abre > PARRY.ventana) { p.abierto = false; p.lista = now + (p.dio ? PARRY.cadena : PARRY.espera); }
  return p.abierto;
}
export function golpeParry(p, now) { // cada golpe con un arma que devuelve
  if (pasoParry(p, now)) return true;
  if (now < p.lista) { p.lista = now + PARRY.espera; return false; }
  Object.assign(p, {abierto: true, abre: now, dio: false}); return true;
}
// Lo grande no se devuelve ni se para: hay que moverse. Láseres, y lo que pesa más que tú.
const GRANDES = new Set(['corona', 'canon', 'albondiga', 'aro']);
export const imparable = (b) => !!b && (!!b.imparable || b.tipo === 'laser' || GRANDES.has(b.spr) || (b.r || 0) >= 8);

// ---------- láser ----------
// Primero la línea fina que avisa (ya no se mueve), después el rayo grueso que se queda un rato y va barriendo despacio.
// l: {x, y, a, largo, ancho, t0, dur, vive, gira}. Todo sale del reloj, así en grupo se ve igual en cada pantalla.
export const anguloLaser = (l, now) => l.a + (l.gira || 0) * Math.max(0, Math.min(l.vive, now - l.t0 - l.dur)) / 1000;
export const laserVivo = (l, now) => now >= l.t0 + l.dur && now < l.t0 + l.dur + l.vive;
export function tocaLaser(l, now, x, y, r = 4) {
  if (!laserVivo(l, now)) return false; const a = anguloLaser(l, now), dx = x - l.x, dy = y - l.y, lo = dx * Math.cos(a) + dy * Math.sin(a);
  return lo > 0 && lo < l.largo + r && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < l.ancho / 2 + r;
}

// ---------- con un arma de lejos y el enemigo pegado ----------
// Le das con la misma arma, como un garrote. No gasta balas ni energía y lo empuja, pero pega menos que disparar.
export const CULATA = {cerca: 13, espera: 430, tras: 160, alcance: 25, arco: 130, empuje: 15, peso: 2.4, k: 0.75, min: 2, max: 5, apunta: 1.45};
// a: hacia dónde apuntas. Devuelve al enemigo pegado que tengas adelante, o null
export function pegado(x, y, a, objs) {
  let mejor = null, md = CULATA.cerca; for (const o of objs) { const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d < md && (a == null || dif(Math.atan2(o.y - y, o.x - x), a) < CULATA.apunta)) { md = d; mejor = o; } } return mejor;
}
// dano: lo que pega un disparo; ms: cada cuánto disparas; n: perdigones
export const danoCulata = (dano, ms, n = 1) => Math.max(CULATA.min, Math.min(CULATA.max, dano * n * CULATA.k * CULATA.espera / Math.max(250, ms)));

// ---------- relevo ----------
// Cambias de arma justo al terminar un combo y el primer golpe de la que entra sale al tiro y pega más.
// Terminar un combo: el golpe de gracia, el tercer disparo seguido o el arco lleno.
export const RELEVO = {desde: 750, dura: 1300, fuerza: 1.7, peso: 1.8};
export const cierraCombo = ({gracia = false, lejos = false, seguidos = 0, lleno = false}) => gracia || lleno || (lejos && seguidos > 0 && seguidos % 3 === 0);
export const hayRelevo = (now, cierreT) => now - cierreT >= 0 && now - cierreT <= RELEVO.desde;
