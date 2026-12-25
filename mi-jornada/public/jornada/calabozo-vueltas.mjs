// La segunda vuelta del calabozo: la abre vencer a El Hambre, el demonio que sale cuando te pasas los 16 pisos por segunda vez (FINALES; ver calabozo-otros.mjs).
// Desde ahí, al jefe que ya venciste lo encuentras distinto. Vuelve así hasta que también lo vences de ese modo; después, a veces sale uno y a veces el otro. El servidor anota quién cayó y decide al empezar la partida, así en grupo todos ven lo mismo.
const CELDA = [128, 116, 64, 92];
export const VUELTAS = {
  cripta: {hoja: 'rey2', nombre: 'El Rey en bata y Fémur', r: 14, esc: 1.5, celda: CELDA, filas: ['quieta', 'lanza', 'correa', 'enredo', 'tumbado', 'descalzo', 'vuela', 'salta', 'monta', 'muere'],
    ataques: ['busca', 'barre', 'pantufla', 'aulla'], ataques2: ['carrera', 'brinco', 'ronda', 'barre'],
    cosas: ['femur', 'huesote', 'pantufla'], apodo: 'Insomne, y con perro',
    intro: '¡Justo ahora! Fémur todavía no hace pipí.', f2: '¡Se acabó el paseo! ¡Arre, Fémur!', col: {fondo: '#1c1430', borde: '#c79cf5'}, col2: {fondo: '#2a1036', borde: '#ffcf6a'}},
};
export const ETAPAS_VUELTA = Object.keys(VUELTAS);
const n = (v) => (Number.isInteger(v) && v > 0 ? Math.min(v, 9999) : 0);
export function limpiarVencidos(v) { // {etapa: [veces que cayó el de siempre, el de la segunda vuelta, el otro jefe de la zona (en el Infierno, el demonio)]}
  const out = {}; if (!v || typeof v !== 'object') return out;
  for (const [maz, l] of Object.entries(v)) if (/^[a-z]{3,12}$/.test(maz) && Array.isArray(l) && (n(l[0]) || n(l[1]) || n(l[2]))) out[maz] = [n(l[0]), n(l[1]), ...(n(l[2]) ? [n(l[2])] : [])];
  return out;
}
export function anotarVencido(v, maz, cual = 0) { const l = (v[maz] ||= [0, 0]), i = cual === 2 ? 2 : cual ? 1 : 0; l[i] = (l[i] || 0) + 1; return v; } // cual: 0 el de siempre, 1 el de la segunda vuelta, 2 el otro
export const FINALES = 2, ULTIMA_ETAPA = 'infierno'; // cuántas veces hay que terminar el calabozo, y la etapa cuyo jefe lo termina
export const finalesDe = (v) => n(v?.[ULTIMA_ETAPA]?.[0]) + n(v?.[ULTIMA_ETAPA]?.[1]);
export const vueltaAbierta = (v) => n(v?.[ULTIMA_ETAPA]?.[2]) > 0; // el demonio ya cayó
// Cómo toca cada etapa en una partida nueva. Antes de vencer al demonio, todo es como siempre. 1: segunda vuelta (salas mezcladas) con el jefe de siempre; 2: además vuelve el jefe distinto
export function elegirVueltas(v, semilla) {
  const out = {}; if (!vueltaAbierta(v)) return out;
  ETAPAS_VUELTA.forEach((maz, i) => { const [a, b, c] = v?.[maz] || [0, 0]; if (!a && !b) { if (c) out[maz] = 1; return; } /* si aquí solo te tocó el otro jefe, igual se abre: salas dormidas y el de siempre por conocer */ out[maz] = !b || !a || moneda(semilla, i) ? 2 : 1; });
  return out;
}
const moneda = (s, i) => { let x = (Math.imul((s >>> 0) ^ 0x9e3779b9, 2654435761) + i * 40503) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return ((x ^ (x >>> 13)) & 1) === 1; };
export const limpiarVueltas = (v) => { const out = {}; if (v && typeof v === 'object') for (const maz of ETAPAS_VUELTA) if (v[maz] === 1 || v[maz] === 2) out[maz] = v[maz]; return out; };
