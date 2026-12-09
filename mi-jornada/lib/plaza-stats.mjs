// Reglas de combate de la mazmorra según el equipo (la plaza sigue con combatOf y su tope).
// Compartido por el servidor y el navegador: datos puros, sin red ni dibujo.
import {TEMPLATES, SETS} from './plaza-catalog.mjs';
import {FAM} from './plaza-armas.mjs';
import {multForja} from './plaza-forja.mjs';

const STAT_TIPO = {corte: 'fue', estocada: 'fue', giro: 'fue', disparo: 'agi', hechizo: 'int'};
const r2 = (x) => Math.round(x * 100) / 100;
const n = (v) => Number(v) || 0;

// Cuántas piezas de cada set lleva puestas (bag: objetos con tpl y lugar).
export function setsDe(bag) {
  const out = {};
  for (const it of bag || []) {
    if (!String(it?.lugar || '').startsWith('equipo:')) continue;
    const set = TEMPLATES[it.tpl]?.set;
    if (set) out[set] = (out[set] || 0) + 1;
  }
  return out;
}

// forja: nivel de forja del arma en la mano (+0 a +10), multiplica el daño.
export function combateMazmorra(st = {}, sets = {}, fam = 'puño', nivel = 1, forja = 0) {
  const lv = Math.max(1, Math.min(50, nivel | 0 || 1)), corazones = 3 + Math.min(3, Math.floor(n(st.agu) / 6)) + Math.floor(lv / 15); // pocos corazones: cada golpe tiene que doler
  const tipo = (FAM[fam] || FAM['puño']).tipo;
  return {
    corazones,
    armadura: Math.min(3, Math.floor(n(st.def) / 3)),
    critProb: r2(Math.min(0.6, 0.05 + n(st.cri) * 0.015)),
    critDano: r2(Math.min(3, 1.5 + n(st.dcr) * 0.02)),
    dano: r2((1 + n(st[STAT_TIPO[tipo]]) * 0.03) * (1 + (lv - 1) * 0.02) * multForja(forja)),
    vel: r2(1 + Math.min(0.3, n(st.vel) * 0.01)),
    especial: Object.entries(sets).filter(([id, k]) => k >= 6 && SETS[id]?.especial).map(([id]) => SETS[id].especial),
  };
}

// Un golpe: base × daño del equipo, y si sale crítico, × daño crítico. azar() devuelve 0..1.
export function golpeMazmorra(base, c, azar = Math.random) {
  const crit = azar() < c.critProb;
  return {dano: r2(base * c.dano * (crit ? c.critDano : 1)), crit};
}
