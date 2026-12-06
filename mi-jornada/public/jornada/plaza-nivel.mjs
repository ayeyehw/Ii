// Niveles del personaje (1 a 50): la experiencia la paga el servidor por cada partida del calabozo.
import {TEMPLATES} from './plaza-catalog.mjs';
import {MAZMORRAS} from './plaza-calabozo.mjs';

export const NIVEL_MAX = 50, XP_OLA = 20, XP_JEFE = 60;

// Experiencia para pasar del nivel n al n+1.
export const xpPara = (n) => Math.round(15 * n ** 1.3);

// xp total → nivel, experiencia dentro del nivel y cuánto falta para el siguiente (0 en el tope).
export function nivelDe(total) {
  let resto = Math.max(0, Math.floor(Number(total) || 0)), n = 1;
  while (n < NIVEL_MAX && resto >= xpPara(n)) { resto -= xpPara(n); n++; }
  return n >= NIVEL_MAX ? {nivel: NIVEL_MAX, xp: 0, falta: 0} : {nivel: n, xp: resto, falta: xpPara(n)};
}

// Nivel para equipar: lo común sirve desde el principio; azul 10, morado 20, naranja 30.
export function reqNivel(tpl) {
  const q = TEMPLATES[tpl]?.q ?? 0;
  return q >= 5 ? 30 : q >= 4 ? 20 : q >= 3 ? 10 : 1;
}

export const xpCalabozo = (olas, jefe, maz) => Math.round((Math.max(0, olas | 0) * XP_OLA + (jefe ? XP_JEFE : 0)) * (MAZMORRAS[maz]?.xp ?? 1));
