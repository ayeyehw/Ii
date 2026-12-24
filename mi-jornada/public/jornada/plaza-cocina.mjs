// La mochila que sirve: el horno caracol del Huerto (se descubren platos juntando ingredientes), los tres frascos que se
// llenan en la fuente, el cofre viejo con su llave y lo que da un arma al fundirla. Reglas puras: el servidor las aplica.
export const HORNO_PAN = {map: 'huerto', x: 462, y: 226, r: 74}, BOCA = [445, 214];
export const DURA = 15 * 60000, OLLA = 3; // cuánto dura el efecto de un plato y cuántas cosas caben en el horno
// pide: ingredientes exactos. ef: qué hace (uno a la vez; comer otro lo reemplaza). Además, todo plato cura la vida entera.
export const PLATOS = [
  {tpl: 'pl_pan', pide: {trigo: 3}, ef: 'vida', hace: 'Un corazón más'},
  {tpl: 'pl_tortilla', pide: {huevo: 2, tomate: 1}, ef: 'fuerza', hace: 'Pegas más fuerte a las bestias'},
  {tpl: 'pl_ensalada', pide: {repollo: 1, zanahoria: 1, tomate: 1}, ef: 'prisa', hace: 'Caminas más rápido'},
  {tpl: 'pl_sopa', pide: {pez: 1, hierba_bruma: 1}, ef: 'manos', hace: 'Una pieza más de cada veta y cada árbol'},
  {tpl: 'pl_choclo', pide: {choclo: 1, madera: 1}, ef: 'suerte', hace: 'Las bestias sueltan el doble de materiales'},
  {tpl: 'pl_queque', pide: {huevo: 1, trigo: 1, zanahoria: 1}, ef: 'saber', hace: 'Más experiencia, también para quienes estén al lado'},
  {tpl: 'pl_bota', pide: {bota_vieja: 1, hierba_bruma: 1}, ef: 'olor', hace: 'Las bestias no se te acercan hasta que les pegues'},
];
export const FUERZA = 1.25, PRISA_PLATO = 1.12, SABER = 1.5, CONVIDA = 64;
export const plato = (tpl) => PLATOS.find((q) => q.tpl === tpl) || null;
export const INGREDIENTES = [...new Set(PLATOS.flatMap((q) => Object.keys(q.pide)))];
// Qué sale de lo que metiste (lista de plantillas): el plato exacto, o null.
export function mezcla(l) {
  if (!Array.isArray(l) || !l.length || l.length > OLLA) return null;
  const c = {}; for (const k of l) c[k] = (c[k] || 0) + 1;
  return PLATOS.find((q) => { const e = Object.entries(q.pide); return e.length === Object.keys(c).length && e.every(([k, n]) => c[k] === n); }) || null;
}
export const enHorno = (p) => p.map === HORNO_PAN.map && Math.hypot(p.x - HORNO_PAN.x, p.y - HORNO_PAN.y) < HORNO_PAN.r;
// La próxima receta que enseña un papel: primero el pan; por atrás siempre tiene anotada otra.
export const porAprender = (r) => PLATOS.find((q) => !r.includes(q.tpl)) || null;
const ent = (x, m) => (Number.isFinite(x) && x > 0 ? Math.min(Math.floor(x), m) : 0);
// r: platos que ya sabes. k y h: el efecto que llevas y hasta cuándo.
export function limpiarCocina(x) {
  const r = PLATOS.map((q) => q.tpl).filter((k) => Array.isArray(x?.r) && x.r.includes(k)), k = PLATOS.some((q) => q.ef === x?.k) ? x.k : null;
  return {r, k, h: k ? ent(x.h, 1e15) : 0, n: ent(x?.n, 1e6)};
}
export const comido = (f, now) => (f?.coc?.k && now < f.coc.h ? f.coc.k : null);

// ── Los tres frascos ── cada uno guarda un trago; la fuente los llena gratis. Vaciarle una poción le enseña ese color para siempre.
export const FRASCOS = 3, ESPERA_FRASCO = 6000, CURA_AGUA = 3;
export const COLOR_FRASCO = {agua: null, roja: 'pocion_roja', verde: 'pocion_verde', azul: 'pocion_azul'};
export const DE_POCION = {pocion_roja: 'roja', pocion_verde: 'verde', pocion_azul: 'azul'};
export const limpiarFrascos = (l) => Array.from({length: FRASCOS}, (_, i) => { const q = Array.isArray(l) ? l[i] : null; return {c: q && Object.hasOwn(COLOR_FRASCO, q.c) ? q.c : 'agua', ll: q ? (q.ll ? 1 : 0) : 1}; });
// Agrupados por color, para la mochila y la barra: [{c, n: llenos, de: cuántos}]
export const juntarFrascos = (l) => Object.keys(COLOR_FRASCO).map((c) => ({c, n: l.filter((q) => q.c === c && q.ll).length, de: l.filter((q) => q.c === c).length})).filter((q) => q.de);

// ── El cofre viejo ── con una llave de bronce se abre en cualquier parte.
export const PREMIOS_VIEJO = ['receta_pan', 'receta_pan', 'diamante', 'piedra_lunar', 'obsidiana', 'plata', 'pocion_azul', 'pergamino_viento', 'trebol', 'anillo_cobre', 'botas_camino'];

// ── Fundir ── un arma vuelve a ser material; de lo forjado se recupera un poco más.
const FUNDE = [['madera', 1], ['madera', 2], ['mineral', 3], ['plata', 3], ['obsidiana', 4], ['piedra_lunar', 5]];
export function fundido(it, tp, metal = null) {
  if (!tp || tp.cat !== 'equipo' || tp.unico || (tp.slot !== 'arma' && !metal)) return null;
  const [k, n] = String(tp.id).startsWith('rm_') ? ['calamina', 3] : metal ? [metal, 3] : FUNDE[Math.max(0, Math.min(5, it?.q ?? tp.q ?? 1))];
  return {k, n: n + Math.floor((it?.fo || 0) / 2)};
}
