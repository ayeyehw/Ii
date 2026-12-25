// El otro jefe de cada zona. En la Cripta, la Catedral y la Fortaleza hay dos jefes posibles desde la primera partida y no se sabe cuál toca.
// El del Infierno es el del final de verdad: sale cuando cae el Chef, si ya te habías pasado los 16 pisos antes (o sea, la segunda vez que lo logras).
// Lo decide el servidor al empezar (viaja en jz), así en grupo todos ven al mismo. Cada pelea vive en su archivo: calabozo-gusano, -capitan, -angel y -demonio.
import {FINALES, finalesDe} from './calabozo-vueltas.mjs';
export const OTROS = {
  cripta: {id: 'gusano', hoja: 'gusano', cosas: ['lapidas', 'clavo', 'fatuo'], nombre: 'Don Largo, el enterrador', nombre3: 'Don Corto, con sombrero ajeno', r: 12, esc: 1, sinPilares: 1, apodo: 'Mide, cava y cobra por adelantado',
    intro: 'No se mueva. Le estoy tomando las medidas.', f2: 'Por fin. Yo también quería opinar.', col: {fondo: '#171c2a', borde: '#8fd0c8'}, col2: {fondo: '#2a1a10', borde: '#ffb45c'}},
  catedral: {id: 'angel', hoja: 'angel', cosas: ['vitrales', 'pluma', 'plumar', 'astilla', 'pagina', 'brasa'], nombre: 'Vitriel, el del rosetón', r: 13, esc: 1, corte: 0.35, apodo: 'Se ve lindo a contraluz',
    intro: 'No te muevas. Te está dando justo la luz.', f2: 'Me quebraste. Ahora tengo filo.', col: {fondo: '#121a36', borde: '#8ab4ff'}, col2: {fondo: '#22081a', borde: '#ff6a7a'}},
  fortaleza: {id: 'capitan', hoja: 'capitan', cosas: ['berta', 'alabarda', 'balin', 'granbala'], nombre: 'Capitán Salva y Berta', r: 18, esc: 1, corte: 0.4, apodo: 'Tiene más rango que el Cabo',
    intro: '¡Berta, saluda! Con pólvora, como corresponde.', f2: '¡Berta, cúbreme! Esto lo arreglo a pie.', col: {fondo: '#131a2c', borde: '#e8b45c'}, col2: {fondo: '#2a120e', borde: '#ff8a5c'}},
  infierno: {id: 'demonio', hoja: 'demonio', cosas: ['demonio-mano', 'foso', 'foso-pedazos', 'foso-muros', 'foso-lava', 'brasa', 'fatuo', 'ladrillo', 'cripta-dormida'], nombre: 'El Hambre', r: 40, esc: 1, sinCara: 1, corte: 0.66, ojo: 0.33, vida: 1.5, apodo: 'Para esto cocinaba el Chef',
    intro: 'Dos cenas. Me deben dos cenas.', f2: 'Se acabó la mesa. Ahora se come del piso.', col: {fondo: '#1c0a08', borde: '#ff7a3a'}, col2: {fondo: '#2a0608', borde: '#ffb03a'}},
};
export const MIN_DEMONIO = 20000; // nadie lo vence en menos (ms)
export const ZONAS_OTRO = ['cripta', 'catedral', 'fortaleza'];
const moneda = (s, i) => { let x = (Math.imul((s >>> 0) ^ 0x5bd1e995, 2246822519) + Math.imul(i + 1, 3266489917)) >>> 0; x ^= x >>> 16; x = Math.imul(x, 668265263) >>> 0; x ^= x >>> 13; return ((Math.imul(x, 374761393) >>> 17) & 1) === 1; };
// vj: cómo va la segunda vuelta (2: toca el jefe distinto de esa zona); venc: quién cayó ya
export function elegirOtros(semilla, {vj = {}, venc = null} = {}) {
  const out = {}; ZONAS_OTRO.forEach((z, i) => { if (vj?.[z] !== 2 && moneda(semilla, i)) out[z] = 1; });
  if (finalesDe(venc) >= FINALES - 1) out.infierno = 1; // con el Chef de esta partida se completan los dos finales
  return out;
}
export const limpiarOtros = (v) => { const out = {}; if (v && typeof v === 'object') for (const z of Object.keys(OTROS)) if (v[z] === 1) out[z] = 1; return out; };
