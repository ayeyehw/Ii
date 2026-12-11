// El descenso: una sola mazmorra larga de 4 etapas (las mazmorras de siempre) con 4 pisos cada una.
// Pisos 1-3 de cada etapa terminan en un portal; el piso 4, en el jefe de la etapa.
// Reglas puras, compartidas por el servidor y el navegador: con la misma semilla los dos arman el mismo piso
// y el mismo botín, así el servidor puede revisar lo que dice el teléfono.
import {generarMazmorra} from './plaza-salas.mjs';

export const ETAPAS = ['cripta', 'catedral', 'fortaleza', 'infierno'];
export const PISOS_ETAPA = 4, PISOS = ETAPAS.length * PISOS_ETAPA;

const pisoOk = (piso) => Math.max(1, Math.min(PISOS, Math.floor(Number(piso)) || 1));
// etapa 0..3, la mazmorra de esa etapa y el número de piso dentro de ella (1..4)
export function etapaDe(piso) {
  const p = pisoOk(piso), etapa = Math.floor((p - 1) / PISOS_ETAPA);
  return {etapa, maz: ETAPAS[etapa], n: p - etapa * PISOS_ETAPA};
}
export const semillaPiso = (seedBase, piso) => (Math.imul(seedBase >>> 0, 2654435761) + pisoOk(piso) * 97) >>> 0;

// Los monstruos se ponen más duros piso a piso (ya no según tu nivel): vida ×1 en el piso 1 hasta ×1,9 en el 16,
// y +¼ de corazón de daño en los pisos 6, 11 y 16.
export function escalaPiso(piso) {
  const p = pisoOk(piso);
  return {hp: Math.round((1 + 0.06 * (p - 1)) * 100) / 100, dano: Math.floor((p - 1) / 5) * 0.25};
}

// El mapa de un piso: 5 o 6 salas, un altar como mucho, sin tesoro (el cofre va a la entrada del piso siguiente).
export function generarPiso(seedBase, piso) {
  const p = pisoOk(piso), {maz, n} = etapaDe(p), semilla = semillaPiso(seedBase, p);
  return generarMazmorra(semilla, maz, {salas: 5 + (semilla & 1), final: n === PISOS_ETAPA ? 'jefe' : 'portal', tesoro: false, altares: 1, n});
}
