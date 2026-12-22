// Combate de La Plaza (y después de la mazmorra): reglas puras, sin red ni dibujo.
// Ángulos en radianes: 0 = derecha, π/2 = abajo (la y del mapa crece hacia abajo). Distancias en px del mapa.
import {TEMPLATES} from './plaza-catalog.mjs';

// tipo: 'corte' (cono), 'estocada' (línea), 'giro' (cono de 360°), 'disparo' y 'hechizo' (balas).
// Los números son de partida: se afinan jugando.
export const FAM = {
  'puño': {tipo: 'corte', alcance: 20, arco: 80, espera: 420, dano: 1, empuje: 9},
  espada: {tipo: 'corte', alcance: 30, arco: 120, espera: 380, dano: 2, empuje: 12, combo: 3, desvia: 150},
  lanza: {tipo: 'estocada', alcance: 48, ancho: 10, espera: 560, dano: 2, empuje: 16},
  martillo: {tipo: 'corte', alcance: 26, arco: 100, espera: 850, dano: 4, empuje: 22, prepara: 160, aturde: 700},
  hacha: {tipo: 'giro', alcance: 28, arco: 360, espera: 950, dano: 4, empuje: 20, prepara: 260},
  arco: {tipo: 'disparo', alcance: 220, espera: 250, dano: 1, danoCarga: 2, empuje: 6, carga: [150, 900], vel: [120, 220]},
  tirador: {tipo: 'disparo', alcance: 170, espera: 260, dano: 1, empuje: 4, vel: 180, dispersion: 0.18},
  baston: {tipo: 'hechizo', alcance: 180, espera: 600, dano: 2, empuje: 10, vel: 130, energia: 25, radio: 20},
  // Las armas de Remache (lib/plaza-remache.mjs): no usan pólvora ni patean. Un cristal adentro refleja tu energía y
  // la suelta como disparo, así que gastan energía (100, vuelve a 20 por segundo) y no tienen retroceso.
  pistola: {tipo: 'disparo', alcance: 190, espera: 290, dano: 1, empuje: 5, vel: 270, dispersion: 0.04, energia: 5},           // la confiable: rápida, derecha y casi no se cansa
  escopeta: {tipo: 'disparo', alcance: 105, espera: 900, dano: 1, empuje: 14, vel: 260, dispersion: 0.05, energia: 22, perdigones: 5, abre: 0.6, cerca: 42}, // la de cerca: cinco astillas en abanico; a quemarropa (`cerca` px) cada una pega uno más
  fusil: {tipo: 'disparo', alcance: 300, espera: 1050, dano: 3, empuje: 8, vel: 620, energia: 26, atraviesa: true},             // la de lejos: un rayo que atraviesa la fila entera; lento y caro
  // El Trabuco de Brasa sí es de pólvora: un solo bolazo que revienta en área y empuja a todos hacia afuera.
  trabuco: {tipo: 'disparo', alcance: 135, espera: 1150, dano: 3, empuje: 22, vel: 190, dispersion: 0.07, energia: 28, radio: 24},
};
const STAT = {corte: 'fue', estocada: 'fue', giro: 'fue', disparo: 'agi', hechizo: 'int'};
export const DE_REMACHE = new Set(['pistola', 'escopeta', 'fusil']); // las de cristal (se dibujan sus balas al estilo Soul Knight)

export const VEL_MAZMORRA = 1.6;
export const TOPE_PLAZA = 3, RODAR_MS = 250, RODAR_ESPERA = 1000, INVULN_GOLPE = 450, PROTEGE_APARECER = 3000, TRANQUILO_ESPERA = 5000;
export const ENERGIA_BASE = 100, ENERGIA_REGEN = 20;
const CUERPO = 6; // radio del cuerpo de quien recibe

export const famDe = (tpl) => (FAM[TEMPLATES[tpl]?.fam] ? TEMPLATES[tpl].fam : 'puño');

export function angulo(a) {
  if (typeof a !== 'number' || !Number.isFinite(a)) return null;
  let r = a % (2 * Math.PI);
  if (r <= -Math.PI) r += 2 * Math.PI; else if (r > Math.PI) r -= 2 * Math.PI;
  return r;
}

export function enCono(ox, oy, ang, alcance, arcoGrados, tx, ty) {
  const dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy);
  if (d > alcance + CUERPO) return false;
  if (arcoGrados >= 360 || d <= CUERPO) return true;
  const dif = Math.abs(angulo(Math.atan2(dy, dx) - ang));
  return dif <= (arcoGrados / 2) * Math.PI / 180 + Math.asin(Math.min(1, CUERPO / d));
}

export function enLinea(ox, oy, ang, largo, ancho, tx, ty) {
  const ux = Math.cos(ang), uy = Math.sin(ang), dx = tx - ox, dy = ty - oy;
  const a = dx * ux + dy * uy, lado = Math.abs(-dx * uy + dy * ux);
  return a >= -CUERPO && a <= largo + CUERPO && lado <= ancho / 2 + CUERPO;
}

export function segmentoToca(x0, y0, x1, y1, cx, cy, r) {
  const vx = x1 - x0, vy = y1 - y0, l2 = vx * vx + vy * vy;
  const k = l2 ? Math.max(0, Math.min(1, ((cx - x0) * vx + (cy - y0) * vy) / l2)) : 0;
  return Math.hypot(x0 + vx * k - cx, y0 + vy * k - cy) <= r;
}

// carga va de 0 a 1 (ya normalizada contra cargaLlena).
export function danoPlaza(fam, stats = {}, {carga = 0, crit = false} = {}) {
  const f = FAM[fam] || FAM['puño'], st = Number(stats[STAT[f.tipo]]) || 0;
  let d = f.dano + (f.danoCarga ? Math.round(Math.max(0, Math.min(1, carga)) * f.danoCarga) : 0) + Math.min(1, Math.floor(Math.max(0, st) / 12));
  if (crit) d *= 2;
  return Math.max(1, Math.min(TOPE_PLAZA, d));
}

const rebaja = (v, por, tope) => 1 - Math.min(tope, Math.max(0, Number(v) || 0) * por);
export const esperaDe = (fam, {vel = 0} = {}) => Math.round((FAM[fam] || FAM['puño']).espera * rebaja(vel, 0.01, 0.2));
// Mientras dura la animación de un golpe cuerpo a cuerpo (o de un especial) nada te daña, como en el dash. Entre un golpe
// normal y otro siempre queda un hueco sin protección (AMPARO.hueco): pegar sin parar no te hace intocable.
export const AMPARO = {golpe: 180, gracia: 300, especial: 400, hueco: 200};
export const amparoHasta = (hasta, now, tipo, extra = 0) => tipo === 'golpe' && now < hasta + AMPARO.hueco ? hasta : Math.max(hasta, now + AMPARO[tipo] + extra);
// Lo que se corre un jugador cuando le pegan: un toquecito, nunca más de 5 px (a los monstruos se los empuja completo).
export const RETROCESO = 0.3, RETROCESO_MAX = 5;
export const retroceso = ([x, y]) => { const d = Math.hypot(x, y); if (!d) return [0, 0]; const k = Math.min(RETROCESO, RETROCESO_MAX / d); return [Math.round(x * k), Math.round(y * k)]; };
export const rodarEspera = ({vel = 0} = {}) => Math.round(RODAR_ESPERA * rebaja(vel, 0.01, 0.2));
export const cargaLlena = ({agi = 0} = {}) => Math.round(FAM.arco.carga[1] * rebaja(agi, 0.01, 0.25));

// Lo que pega una bala a la distancia que ya recorrió: la escopeta pega más a quemarropa.
export const danoBala = (b, d) => Math.min(TOPE_PLAZA, b.dano + (FAM[b.fam]?.cerca && d <= FAM[b.fam].cerca ? 1 : 0));

export function nuevaBala({id, por, map, x, y, ang, fam, q = 1, set = null, carga = 0, now, vel = 1, dano = 1}) {
  const f = FAM[fam], c = Math.max(0, Math.min(1, carga));
  const v = (Array.isArray(f.vel) ? f.vel[0] + (f.vel[1] - f.vel[0]) * c : f.vel) * vel;
  return {id, por, map, x0: x, y0: y, dx: Math.cos(ang), dy: Math.sin(ang), a: ang, v, t0: now, alcance: f.alcance, dano,
    atraviesa: (fam === 'arco' && c >= 0.99) || !!f.atraviesa, radio: f.radio || 0, fam, q, set, tocados: []};
}

export function posBala(b, now) {
  const d = Math.min(b.alcance, Math.max(0, (now - b.t0) * b.v / 1000));
  return {x: b.x0 + b.dx * d, y: b.y0 + b.dy * d, fin: d >= b.alcance};
}
