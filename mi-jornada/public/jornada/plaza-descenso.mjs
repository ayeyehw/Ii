// El descenso: una sola mazmorra larga de 4 etapas (las mazmorras de siempre) con 4 pisos cada una.
// Pisos 1-3 de cada etapa terminan en un portal; el piso 4, en el jefe de la etapa.
// Reglas puras, compartidas por el servidor y el navegador: con la misma semilla los dos arman el mismo piso
// y el mismo botín, así el servidor puede revisar lo que dice el teléfono.
import {generarMazmorra} from './plaza-salas.mjs';
import {tramoGuarida} from './plaza-guarida.mjs';
import {salasExtra} from './plaza-roguelike.mjs';
import {salasCripta} from './plaza-salas-cripta.mjs';
import {salasFortaleza} from './plaza-salas-fortaleza.mjs';
import {salasCatedral} from './plaza-salas-catedral.mjs';
import {salasInfierno} from './plaza-salas-infierno.mjs';
import {vestirSalas} from './plaza-salas-especiales.mjs';
import {estrenar} from './calabozo-b-pisos.mjs';

// La grieta (etapa 4) va aparte: se entra solo por su propia boca en las Tierras y cruza un mundo de arte distinto
// en cada piso. La Guarida de las Linternas (etapa 5) también va aparte: se entra por su arco en el Cementerio de los
// Faroles. Ganarle al jefe del infierno, al de la grieta o al de la guarida termina la partida.
export const ETAPAS = ['cripta', 'catedral', 'fortaleza', 'infierno', 'grieta', 'guarida'];
export const APARTE = ['grieta', 'guarida']; // las que van aparte: arte propio, se entra de cero y su jefe cierra la partida
export const PISOS_ETAPA = 4, PISOS = ETAPAS.length * PISOS_ETAPA;
export const ULTIMA = ETAPAS.length - 1;
export const esFinal = (etapa) => etapa >= 3;
// El botín de la grieta y de la guarida sale de las tablas del infierno (armas, calidades y legendarias).
export const botinDe = (maz) => (APARTE.includes(maz) ? 'infierno' : maz);

const pisoOk = (piso) => Math.max(1, Math.min(PISOS, Math.floor(Number(piso)) || 1));
// etapa 0..3, la mazmorra de esa etapa y el número de piso dentro de ella (1..4)
export function etapaDe(piso) {
  const p = pisoOk(piso), etapa = Math.floor((p - 1) / PISOS_ETAPA);
  return {etapa, maz: ETAPAS[etapa], n: p - etapa * PISOS_ETAPA};
}
export const semillaPiso = (seedBase, piso) => (Math.imul(seedBase >>> 0, 2654435761) + pisoOk(piso) * 97) >>> 0;

// Los monstruos se ponen más duros piso a piso (ni tu nivel ni tus stats de la plaza cuentan adentro): vida ×2,7 en el
// piso 1 hasta ×5,4 en el 16, con el salto grande en el infierno. jefe: la escala de vida propia del jefe.
export function escalaPiso(piso) {
  const p = pisoOk(piso);
  // daño: en la cripta todo golpe quita medio corazón (como el primer piso de Isaac); sube de a cuarto después.
  // vida, con la forma de Isaac: sube rápido los cuatro primeros (+0.25), se calma (+0.15) y el infierno sigue (+0.18): ahí lo difícil son los monstruos, no que sean esponjas; el jefe sigue su escala de antes
  const E = etapaDe(p);
  if (E.maz === 'grieta') return {hp: Math.round((3.2 + 0.4 * E.n) * 100) / 100, dano: 0.25, jefe: 1.7}; // se entra de cero: dura como la fortaleza alta
  if (E.maz === 'guarida') return {hp: Math.round((3.4 + 0.45 * E.n) * 100) / 100, dano: 0.25, jefe: 1.8}; // un poco más dura que la grieta
  const hp = 2.7 + 0.25 * Math.min(p - 1, 3) + 0.15 * Math.max(0, Math.min(p, 12) - 4) + 0.18 * Math.max(0, p - 12);
  return {hp: Math.round(hp * 100) / 100, dano: [-0.5, 0, 0.25, 0.25][E.etapa], jefe: Math.round((1 + 0.06 * (p - 1)) * 100) / 100};
}

// El mapa de un piso: 5 o 6 salas más 1 o 2 optativas, un altar como mucho, sin tesoro (el cofre va a la entrada del piso siguiente).
export function generarPiso(seedBase, piso) {
  const p = pisoOk(piso), {maz, n} = etapaDe(p), semilla = semillaPiso(seedBase, p);
  if (maz === 'guarida' && n >= 1 && n <= 4) return tramoGuarida(semilla, n); // la Guarida larga: los tramos 1, 2 y 3 van por piezas y el 4 es el Coloso
  const m = generarMazmorra(semilla, maz, {salas: APARTE.includes(maz) ? 7 + (semilla & 1) : 5 + (semilla & 1), final: n === PISOS_ETAPA ? 'jefe' : 'portal', tesoro: false, altares: 1, n});
  if (maz === 'cripta') salasCripta(m, seedBase, n); if (maz === 'catedral') salasCatedral(m, seedBase, n); if (maz === 'infierno') salasInfierno(m, seedBase, n); if (maz === 'fortaleza') salasFortaleza(m, seedBase, n); // las salas hechas a mano
  estrenar(m, maz, n, azar((semilla ^ 0x51ab) >>> 0)); // los enemigos que se estrenan en este piso
  return maz === 'guarida' ? m : vestirSalas(salasExtra(m, semilla, n)); // tienda, desafío o trato: desvíos que se visitan si quieres; y las que no son pelea, con lo suyo
}

// ---------- botín de la partida ----------
// Todo sale de la semilla del piso (cada tirada con su propia sal), así el servidor puede rehacerlo y revisar
// que el arma que te llevas a la plaza de verdad te la pudo ofrecer tu partida.
import {TEMPLATES} from './plaza-catalog.mjs';
import {azar} from './plaza-salas.mjs';
import {armasDe, RANGO_Q, PROB_LEG, LEGENDARIAS, elegirArma} from './plaza-botin.mjs';

export const ARMA_INICIAL = 'hx044'; // Estoque del Camino: espada común
export const MITICAS = ['hx370', 'hx374', 'hx379'];
const SAL = {cofre: 0x0c0f, cofre2: 0x0c1f, elite: 0x0e1e, secreta: 0x05ec, jefe: 0x0fe0, tienda: 0x71e4};
const rngDe = (seedBase, piso, sal) => azar((semillaPiso(seedBase, piso) ^ sal) >>> 0);

// Legendarias solo desde la fortaleza; las míticas, solo en el infierno.
export function armaDescenso(mazOrig, tipo, rng) {
  const maz = botinDe(mazOrig);
  const [lo, hi] = RANGO_Q[maz] || RANGO_Q.cripta;
  const pLeg = maz === 'fortaleza' || maz === 'infierno' ? PROB_LEG[maz] : 0;
  const legs = maz === 'infierno' ? LEGENDARIAS : LEGENDARIAS.filter((id) => !MITICAS.includes(id));
  const alta = tipo === 'jefe' || tipo === 'secreta'; // el jefe y el cofre dorado: la calidad más alta de la etapa
  if (rng() < (alta ? pLeg : pLeg / 5)) return elegirArma(maz, legs, rng);
  const todas = armasDe(maz).filter((id) => TEMPLATES[id].q >= lo && TEMPLATES[id].q <= hi);
  if (alta) return elegirArma(maz, todas.filter((id) => TEMPLATES[id].q === hi), rng);
  const top = rng() < 0.1;
  return elegirArma(maz, todas.filter((id) => (top ? TEMPLATES[id].q === hi : TEMPLATES[id].q < hi)), rng);
}

// Cofre a la entrada del piso: dos armas y una bendición. No hay cofre al empezar una etapa (el jefe ya dejó su arma).
export function ofertaCofre(seedBase, piso) {
  const p = pisoOk(piso), {maz, n} = etapaDe(p);
  if (n === 1) return [];
  const a = armaDescenso(maz, 'cofre', rngDe(seedBase, p, SAL.cofre)), r2 = rngDe(seedBase, p, SAL.cofre2);
  let b = armaDescenso(maz, 'cofre', r2);
  for (let i = 0; i < 8 && b === a; i++) b = armaDescenso(maz, 'cofre', r2);
  return [{k: 'arma', id: a}, {k: 'arma', id: b}, {k: 'bend'}];
}
const tiene = (seedBase, piso, tipo) => generarPiso(seedBase, piso).salas.some((s) => s.tipo === tipo);
export const armaElite = (seedBase, piso) => (tiene(seedBase, piso, 'elite') ? armaDescenso(etapaDe(piso).maz, 'elite', rngDe(seedBase, piso, SAL.elite)) : null);
export const armaSecreta = (seedBase, piso) => (tiene(seedBase, piso, 'secreta') ? armaDescenso(etapaDe(piso).maz, 'secreta', rngDe(seedBase, piso, SAL.secreta)) : null);
// el arma de la tienda: puede haber tienda en cualquier piso (la feria la pone aunque el mapa no la traiga)
export const armaTienda = (seedBase, piso) => (etapaDe(piso).maz === 'guarida' ? null : armaDescenso(etapaDe(piso).maz, 'elite', rngDe(seedBase, piso, SAL.tienda)));
export const armaJefeEtapa = (seedBase, etapa) => { const piso = (Math.max(0, Math.min(ULTIMA, etapa | 0)) + 1) * PISOS_ETAPA; return armaDescenso(etapaDe(piso).maz, 'jefe', rngDe(seedBase, piso, SAL.jefe)); };

// Todas las armas que la partida pudo ofrecer hasta pisoMax (fin: ya botó al jefe de ese piso).
export function armasPosibles(seedBase, pisoMax, fin = false) {
  const max = pisoOk(pisoMax), out = new Set([ARMA_INICIAL]);
  for (let p = 1; p <= max; p++) {
    for (const c of ofertaCofre(seedBase, p)) if (c.id) out.add(c.id);
    for (const id of [armaElite(seedBase, p), armaSecreta(seedBase, p), armaTienda(seedBase, p)]) if (id) out.add(id);
    if (p % PISOS_ETAPA === 0 && (p < max || fin)) out.add(armaJefeEtapa(seedBase, p / PISOS_ETAPA - 1));
  }
  return out;
}
// ¿Se puede llevar esta arma a la plaza? Al retirarse, como mucho la calidad más alta de la etapa.
export function armaValida(seedBase, pisoMax, id, {retirada = false, etapa = 0} = {}) {
  if (typeof id !== 'string' || !TEMPLATES[id] || !armasPosibles(seedBase, pisoMax, true).has(id)) return false;
  return !retirada || TEMPLATES[id].q <= (RANGO_Q[botinDe(ETAPAS[etapa])] || RANGO_Q.cripta)[1];
}

// Tiempo mínimo creíble para limpiar un piso: cada sala de pelea (élite y portal incluidas), cada jefe o semijefe y,
// en los pasillos de la Guarida larga, cada grupo dormido.
import {MIN_SALA, MIN_JEFE, MIN_PACK} from './plaza-calabozo.mjs';
export function minPiso(seedBase, piso) {
  let t = 0;
  for (const s of generarPiso(seedBase, piso).salas) {
    if (s.tipo === 'pelea' || s.tipo === 'elite' || s.tipo === 'portal' || s.tipo === 'pruebas' || s.tipo === 'puentes') t += MIN_SALA;
    else if (s.tipo === 'jefe' || s.tipo === 'semijefe') t += MIN_JEFE;
    else if (s.tipo === 'pasillo') t += (s.packs || []).length * MIN_PACK;
  }
  return t;
}
