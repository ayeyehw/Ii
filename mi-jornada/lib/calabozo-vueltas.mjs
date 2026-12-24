// La segunda vuelta del calabozo: al jefe que ya venciste lo encuentras distinto la próxima vez. Vuelve así hasta que también lo vences de ese
// modo; desde ahí, a veces sale uno y a veces el otro. El servidor anota quién cayó y decide al empezar la partida, así en grupo todos ven lo mismo.
const CELDA = [128, 116, 64, 92];
export const VUELTAS = {
  cripta: {hoja: 'rey2', nombre: 'El Rey en bata y Fémur', r: 14, esc: 1.5, celda: CELDA, filas: ['quieta', 'lanza', 'correa', 'enredo', 'tumbado', 'descalzo', 'vuela', 'salta', 'monta', 'muere'],
    ataques: ['busca', 'barre', 'pantufla', 'aulla'], ataques2: ['carrera', 'brinco', 'ronda', 'barre'],
    cosas: ['femur', 'huesote', 'pantufla'], apodo: 'Insomne, y con perro',
    intro: '¡Justo ahora! Fémur todavía no hace pipí.', f2: '¡Se acabó el paseo! ¡Arre, Fémur!', col: {fondo: '#1c1430', borde: '#c79cf5'}, col2: {fondo: '#2a1036', borde: '#ffcf6a'}},
};
export const ETAPAS_VUELTA = Object.keys(VUELTAS);
const n = (v) => (Number.isInteger(v) && v > 0 ? Math.min(v, 9999) : 0);
export function limpiarVencidos(v) { // {etapa: [veces que cayó el de siempre, veces que cayó el de la segunda vuelta]}
  const out = {}; if (!v || typeof v !== 'object') return out;
  for (const [maz, l] of Object.entries(v)) if (/^[a-z]{3,12}$/.test(maz) && Array.isArray(l) && (n(l[0]) || n(l[1]))) out[maz] = [n(l[0]), n(l[1])];
  return out;
}
export function anotarVencido(v, maz, otro) { const l = (v[maz] ||= [0, 0]); l[otro ? 1 : 0]++; return v; }
// Cómo toca cada etapa en una partida nueva. 1: segunda vuelta (salas mezcladas) con el jefe de siempre; 2: además vuelve el jefe distinto
export function elegirVueltas(v, semilla) {
  const out = {};
  ETAPAS_VUELTA.forEach((maz, i) => { const [a, b] = v?.[maz] || [0, 0]; if (!a && !b) return; out[maz] = !b || !a || moneda(semilla, i) ? 2 : 1; });
  return out;
}
const moneda = (s, i) => { let x = (Math.imul((s >>> 0) ^ 0x9e3779b9, 2654435761) + i * 40503) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return ((x ^ (x >>> 13)) & 1) === 1; };
export const limpiarVueltas = (v) => { const out = {}; if (v && typeof v === 'object') for (const maz of ETAPAS_VUELTA) if (v[maz] === 1 || v[maz] === 2) out[maz] = v[maz]; return out; };
