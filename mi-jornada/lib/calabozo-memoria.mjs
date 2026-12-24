// El Rey se acuerda. Lo que hiciste en las salas de su Cripta vuelve en su pelea, y todo lo que vuelve también sirve contra él.
//   La bodega: los barriles que dejaste vivos (uno que le reviente cerca lo tumba).
//   Piso podrido: por cada tanda de tablas que rompiste, un hoyo en su sala (si el panzazo le cae al lado, queda atorado).
//   Dos puentes: cada mano que te agarró (también lo agarran a él).
//   Los que duermen: los que no despertaste a golpes se levantan con él (su panzazo los pisa y se resbala).
//   El ritual: lo que alcanzó a llamar el invocador (si lo cortaste antes, el Rey llama y no viene nadie).
// Reglas puras. La memoria la arma el anfitrión y viaja en el objeto del jefe:
// m = {visto, b: barriles vivos, veces: peleas con él, r: tablas rotas, a: agarrones, w: despertados a golpes, z: llamados}; null: no pasaste por ahí
export const SITIOS_BARRIL = [[74, 118], [310, 118], [192, 206], [310, 200], [74, 200], [192, 118]];
export const SITIOS_HOYO = [[152, 108], [232, 108], [92, 158], [292, 158], [160, 178], [224, 178]]; // el centro de cada uno; no pisan tumbas ni barriles
export const SITIOS_MANO = [[150, 196], [234, 196], [92, 136], [292, 136]];
export const SITIOS_GUARDIA = [[110, 140], [274, 140], [150, 200], [234, 200]];
export const MEMORIA = {tablas: 5, hoyo: 21, mano: 15, atora: 2300, resbala: 1500, plantado: 2600, sarcofagos: 8};
const hay = (v) => v != null;

export function memoriaRey(m, Q) {
  const b = m?.visto ? Math.max(0, Math.min(6, m.b | 0)) : 0, antes = Math.ceil(b / 2), r = hay(m?.r) ? Math.max(0, m.r | 0) : null, a = hay(m?.a) ? Math.max(0, m.a | 0) : null, w = hay(m?.w) ? Math.max(0, m.w | 0) : null, z = hay(m?.z) ? Math.max(0, m.z | 0) : null;
  const M = {antes, total: b, hoyos: 0, manos: 0, llama: 0, viene: null, intro: m?.veces ? 'Volviste. Traje una silla.' : Q.intro, f2: Q.f2, apodo: null};
  if (m?.visto) Object.assign(M, {f2: b > antes ? '¡Me cansé de estar parado! ¡Y mis barriles también!' : Q.f2,
    intro: b === 0 ? '¡Reventaste TODOS los barriles de mi bodega!' : b === 6 ? 'No tocaste ni un barril. Te los traje.' : b === 1 ? 'Te quedó un barril en mi bodega. Lo traje.' : `Te quedaron ${b} barriles en mi bodega. Los traje.`,
    apodo: b === 0 ? 'Dueño de una bodega vacía' : b === 6 ? 'Dueño de una bodega impecable' : 'Dueño de lo que quedó en la bodega'});
  // al empezar vuelve una de estas dos: la que más se notó. Las dos juntas llenan la sala
  const fr = hay(r) ? (r + 1) / 16 : -1, fa = hay(a) ? (a + 0.1) / 3 : -1, cuenta = b > 1 && b < 6;
  if (fr >= 0 && fr >= fa) { M.hoyos = Math.min(SITIOS_HOYO.length, Math.ceil(r / MEMORIA.tablas));
    if (r > 1 && cuenta) { M.intro = `${r} tablas rotas y ${b} barriles. Te traje la cuenta.`; M.apodo = 'Lleva la cuenta de todo'; }
    else if (!m.visto || (r > 11 && b)) { M.intro = r > 11 ? 'Tres mil años con el mismo piso. Y llegas tú.' : r > 1 ? `${r} tablas rotas. Las conté una por una.` : r ? 'Rompiste una tabla. Era mi favorita.' : 'Ni una tabla rota. Caminas como fantasma.'; M.apodo = r ? 'Dueño de un piso con corriente de aire' : 'Dueño de un piso como nuevo'; } }
  else if (fa >= 0) { M.manos = Math.min(SITIOS_MANO.length, a);
    if (a > 1 && cuenta) { M.intro = `${a} apretones de mano y ${b} barriles. Tu cuenta.`; M.apodo = 'Lleva la cuenta de todo'; }
    else if (!m.visto || a > 1) { M.intro = a > 1 ? `${a} apretones de mano y ni un buenas noches.` : a ? 'Una mano alcanzó a saludarte. La traje.' : 'Mis manos no te tocaron. Están ofendidas.'; M.apodo = a ? 'Tiene más manos que amigos' : 'Tiene las manos ofendidas'; } }
  // en la segunda fase llama a su gente
  const duermen = hay(w) ? Math.max(0, MEMORIA.sarcofagos - w) : null, fg = hay(w) ? 0.35 + Math.abs(w - 4) / 10 : -1, fz = hay(z) ? (z ? 0.3 + z / 10 : 0.9) : -1;
  if (fg >= 0 && fg >= fz) { M.viene = 'guardia'; M.llama = w >= 4 ? 0 : Math.min(SITIOS_GUARDIA.length, Math.ceil(duermen / 2)); M.f2 = M.llama ? '¡Arriba, guardia! ¡Dos mil años de siesta bastan!' : '¡Guardia! ...Cierto. Los despertaste a patadas.'; }
  else if (fz >= 0) { M.viene = 'invocador'; M.llama = Math.min(SITIOS_GUARDIA.length, z); M.f2 = z ? '¡Mi invocador te manda saludos! ¡Con dientes!' : '¡Invocador! ¡Ven! ...¡Invocador!'; }
  return M;
}
// Los hoyos que le quedan a su sala: los que trajo menos los que ya tapó con la panza
export const hoyosDe = (M, tapados = []) => SITIOS_HOYO.slice(0, M?.hoyos || 0).map(([x, y], i) => ({i, x, y})).filter((h) => !tapados.includes(h.i));
// ¿Le cayó al lado a uno? Devuelve cuál
export const cayoEn = (hoyos, x, y) => { let q = null, d = MEMORIA.hoyo; for (const h of hoyos) { const k = Math.hypot(h.x - x, h.y - y); if (k < d) { d = k; q = h; } } return q; };
