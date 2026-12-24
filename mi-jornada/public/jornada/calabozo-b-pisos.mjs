// En qué piso de cada zona (1 a 4) se estrena cada enemigo nuevo, armado desde NUM (calabozo-b-comun.mjs). Reglas puras: las usan el servidor y el navegador.
import {NUM} from './calabozo-b-comun.mjs';
export const POR_PISO = {};
for (const [k, n] of Object.entries(NUM)) n.sale.forEach((v, i) => { (POR_PISO[n.zona] ||= ['', '', '', ''])[i] += k.repeat(v); });
export const TOPE_B = Object.fromEntries(Object.entries(NUM).map(([k, n]) => [k, n.tope])); // nunca más de estos por sala
// los que se suman a la bolsa de una mazmorra en este piso
export const nuevosDe = (maz, piso = 0) => (POR_PISO[maz] || []).slice(0, piso).join('');

// Las salas hechas a mano traen su lista fija: aquí uno o dos de los comunes le dejan su lugar (y su oleada) a los nuevos.
// Después se revisa que lo que se estrena en este piso salga por lo menos una vez. Con la misma semilla, siempre igual.
const COMUNES_DE = {catedral: 'Pc', infierno: 'zbig'}, DE_SIEMPRE = 'zrok';
export function estrenar(m, maz, n, azar) {
  if (!POR_PISO[maz]) return m; const COMUNES = COMUNES_DE[maz] || DE_SIEMPRE;
  const bolsa = [...nuevosDe(maz, n)], hoy = [...new Set(POR_PISO[maz][n - 1])], peleas = m.salas.filter((s) => s.tipo === 'pelea' && s.monstruos?.length);
  const mete = (s, k, fijo) => { const van = s.monstruos.filter((q) => q === k).length, lista = s.monstruos.map((q, i) => [q, i]), com = lista.filter(([q]) => COMUNES.includes(q)), libres = com.length || !fijo ? com : lista.filter(([q]) => !TOPE_B[q]); if (van >= (TOPE_B[k] || 9) || !libres.length) return false; s.monstruos[libres[Math.floor(azar() * libres.length)][1]] = k; return true; };
  if (!bolsa.length) return m;
  for (const s of peleas) if (s.hecha) for (let i = n === 1 ? 1 : 2; i > 0; i--) mete(s, bolsa[Math.floor(azar() * bolsa.length)]);
  for (const k of hoy) if (!peleas.some((s) => s.monstruos.includes(k))) peleas.slice().sort((a, b) => b.monstruos.filter((q) => COMUNES.includes(q)).length - a.monstruos.filter((q) => COMUNES.includes(q)).length).some((s) => mete(s, k, true));
  return m;
}
