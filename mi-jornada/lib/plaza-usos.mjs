// Para qué sirve cada cosa de la mochila: sale solo de las recetas, los pedidos y los platos, así nunca queda desactualizado.
import {TEMPLATES} from './plaza-catalog.mjs';
import {RECETAS, MATERIALES} from './plaza-forja.mjs';
import {RECETAS_HERR} from './plaza-herramientas.mjs';
import {MATS_REMACHE} from './plaza-remache.mjs';
import {PERDIDOS} from './plaza-vecinos.mjs';
import {PLATOS, DE_POCION} from './plaza-cocina.mjs';

const CLAVE = Object.fromEntries(MATERIALES.map(([k, tpl]) => [tpl, k]));
export function usosDe(tpl) {
  const out = [], t = TEMPLATES[tpl], k = CLAVE[tpl]; if (!t) return out;
  const forja = k ? RECETAS.filter((r) => r[k] > 0).length : 0;
  if (forja) out.push(`Bruni lo usa en ${forja} ${forja === 1 ? 'forja' : 'forjas'}`);
  if (RECETAS_HERR.some((r) => r?.[tpl])) out.push('Para el pico y el hacha');
  if (MATS_REMACHE.includes(tpl)) out.push('Remache lo pide en su taller');
  if (PLATOS.some((q) => q.pide[tpl])) out.push('Va al horno caracol del Huerto');
  for (const v of PERDIDOS) if (v.pide?.[0].includes(tpl)) out.push(`Lo pide ${v.nombre}`);
  if (DE_POCION[tpl]) out.push('Le da su color a un frasco en la fuente');
  if (tpl === 'llave_bronce') out.push('Abre un cofre viejo');
  return out;
}
export const sirve = (tpl) => { const t = TEMPLATES[tpl]; return !!t && (t.cat === 'equipo' || t.cat === 'hogar' || !!t.uso || tpl === 'huevo' || tpl === 'diamante' || usosDe(tpl).length > 0); };
