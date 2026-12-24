// Salas de la Cripta hechas a mano: cada una es una pelea con su propia idea, sus lugares y sus oleadas.
// Reglas puras: con la misma semilla todos arman lo mismo. Todo va en la grilla de 16 de la sala de siempre (384×224).
import {azar, TOPE} from './plaza-salas.mjs';

const bra = (x, y, f = 0) => ({tipo: 'brasero', x, y, f}), sar = (x, y) => ({tipo: 'sarcofago', x, y, f: 0});
const tablas = []; for (let y = 112; y <= 160; y += 16) for (let x = 128; x <= 240; x += 16) tablas.push([x, y]);
// e: [monstruo, x, y, oleada]. Las oleadas entran cuando casi no queda nadie de la anterior.
export const SALAS_CRIPTA = {
  puentes: {nom: 'Dos puentes', // cuatro hoyos dejan una isla al medio y un solo paso a cada lado, y una mano de tumba cuida cada paso
    hoyos: [[112, 64, 32, 48], [112, 160, 32, 48], [240, 64, 32, 48], [240, 160, 32, 48]], deco: [bra(152, 60), bra(216, 60, 2)], jarrones: [[44, 76], [60, 196], [340, 80], [326, 72]],
    e: [['H', 128, 136, 1], ['H', 256, 136, 1], ['G', 192, 146, 1], ['c', 62, 104, 1], ['c', 322, 182, 1], ['z', 90, 136, 2], ['z', 294, 136, 2], ['r', 74, 156, 2], ['r', 310, 112, 2]]},
  duermen: {nom: 'Los que duermen', // ocho sarcófagos: cada oleada sale de adentro y al final despierta el bruto
    deco: [sar(48, 70), sar(112, 70), sar(224, 70), sar(288, 70), sar(48, 150), sar(112, 150), sar(224, 150), sar(288, 150)], jarrones: [[176, 72], [208, 72]],
    e: [['z', 72, 118, 1], ['z', 312, 118, 1], ['z', 136, 198, 1], ['z', 248, 198, 2], ['z', 136, 118, 2], ['r', 312, 198, 2], ['z', 72, 198, 2], ['S', 192, 158, 2], ['G', 192, 120, 3], ['z', 248, 118, 3]]},
  podrido: {nom: 'Piso podrido', centro: true, // las tablas del centro se caen donde las pisas; si hay un enemigo encima, le duele
    grietas: tablas, pilares: [[96, 96], [288, 96], [96, 190], [288, 190]], jarrones: [[140, 200], [246, 200], [48, 74], [336, 74]],
    e: [['G', 192, 140, 1], ['z', 150, 126, 1], ['z', 234, 126, 1], ['m', 70, 150, 2], ['r', 326, 150, 2], ['r', 326, 116, 2], ['z', 70, 112, 2]]},
  bodega: {nom: 'La bodega', // jarrones, cajas y seis barriles que se encienden entre ellos
    jarrones: [[44, 76], [58, 74], [74, 78], [50, 90, 'caja'], [104, 92, 'barril'], [286, 92, 'barril'], [340, 76], [326, 72], [310, 76, 'caja'], [336, 90], [44, 196], [60, 198, 'caja'], [76, 196], [108, 176, 'barril'], [276, 176, 'barril'], [340, 196], [324, 198], [308, 194, 'caja'], [143, 102, 'barril'], [238, 164, 'barril']],
    e: [['z', 172, 92, 1], ['z', 254, 104, 1], ['z', 90, 140, 1], ['k', 192, 140, 1], ['z', 130, 190, 2], ['z', 254, 190, 2], ['k', 60, 130, 2], ['k', 326, 130, 2], ['z', 300, 150, 2]]},
  columbario: {nom: 'El columbario', // cuatro muros de nichos y un pasillo al medio: los cráneos disparan a lo largo
    muros: [[64, 96, 96, 16], [224, 96, 96, 16], [64, 160, 96, 16], [224, 160, 96, 16]], jarrones: [[48, 74], [62, 74], [322, 74], [336, 74], [48, 198], [336, 198]],
    e: [['c', 48, 136, 1], ['c', 336, 136, 1], ['z', 112, 126, 1], ['z', 272, 126, 1], ['z', 192, 96, 1], ['r', 112, 194, 2], ['r', 272, 194, 2], ['z', 112, 80, 2], ['z', 272, 80, 2]]},
  fosa: {nom: 'La fosa común', centro: true, // un hoyo grande y un borde angosto para dar la vuelta; las manos cuidan las esquinas
    hoyos: [[136, 104, 112, 64]], deco: [bra(104, 72), bra(264, 72, 2)], jarrones: [[44, 76], [340, 76], [44, 198], [340, 198]],
    e: [['H', 112, 96, 1], ['H', 272, 180, 1], ['z', 90, 136, 1], ['z', 294, 136, 1], ['z', 150, 190, 1], ['S', 320, 100, 1], ['m', 64, 180, 2], ['r', 310, 176, 2], ['r', 150, 88, 2], ['z', 74, 100, 2]]},
  velorio: {nom: 'El velorio', centro: true, // el cajón al medio con sus cuatro fuegos; la plañidera llora y los caídos se levantan
    deco: [sar(168, 112), bra(120, 88), bra(248, 88, 1), bra(120, 152, 2), bra(248, 152, 3)], jarrones: [[56, 74], [328, 74], [152, 196], [232, 196]],
    e: [['Y', 192, 94, 1], ['z', 84, 112, 1], ['z', 300, 112, 1], ['z', 84, 164, 1], ['z', 300, 164, 1], ['c', 60, 136, 2], ['c', 324, 136, 2], ['r', 144, 186, 2], ['z', 240, 186, 2]]},
  espera: {nom: 'La sala de espera', // dos ventanillas atendidas y una fila que avanza de a tres
    muros: [[96, 96, 64, 16], [224, 96, 64, 16]], jarrones: [[44, 74], [58, 76], [340, 74], [44, 198, 'caja'], [58, 196, 'caja'], [340, 198, 'caja']],
    e: [['c', 128, 84, 1], ['c', 256, 84, 1], ['z', 128, 128, 1], ['z', 192, 128, 1], ['z', 256, 128, 1], ['z', 128, 160, 2], ['r', 192, 164, 2], ['z', 256, 160, 2], ['G', 192, 180, 3], ['z', 128, 190, 3]]},
  ritual: {nom: 'El ritual', elite: true, // el invocador llama zombis desde el altar: hay que entrar por los lados
    hoyos: [[80, 80, 32, 32], [272, 80, 32, 32], [80, 160, 32, 32], [272, 160, 32, 32]], muros: [[144, 96, 96, 16], [144, 160, 96, 16]], deco: [bra(128, 80), bra(240, 80, 1), bra(128, 152, 2), bra(240, 152, 3)], jarrones: [[48, 74], [336, 74]],
    e: [['v', 192, 142, 1], ['z', 60, 120, 1], ['z', 324, 120, 1], ['z', 150, 200, 1], ['z', 234, 200, 1], ['G', 192, 86, 2], ['r', 60, 150, 2], ['r', 324, 150, 2]]},
};
export const MUEBLES = {sarcofago: {w: 48, h: 32, caja: [3, 14, 42, 16]}, brasero: {w: 16, h: 32, caja: [3, 22, 10, 8]}};

// Convierte una sala del mapa en la sala k. flip: la misma, vista en un espejo.
export function ponerSala(s, k, {flip = false, piso = 4, tabla = SALAS_CRIPTA, muebles = MUEBLES} = {}) {
  const P = tabla[k], fx = (x) => (flip ? 384 - x : x), rect = ([x, y, w, h]) => [flip ? 384 - x - w : x, y, w, h];
  for (const c of ['hoyos', 'muros', 'grietas', 'pinchos', 'troneras']) delete s[c];
  if (P.tema) { s.tema = P.tema; delete s.hoyo; delete s.campanas; delete s.luz; for (const c of ['hoyo', 'campanas', 'luz']) if (P[c]) s[c] = P[c]; } // propias de la Catedral
  if (P.aceite) { s.aceite = P.aceite.map(([x, y]) => [flip ? 368 - x : x, y]); if (P.charcos) s.charcos = P.charcos.map(([x, y]) => ({x: flip ? 326 - x : x, y})); if (P.horno) s.horno = true; } // propias del Infierno
  s.hecha = k; s.pilares = (P.pilares || []).map(([x, y]) => [fx(x), y]);
  if (P.hoyos) s.hoyos = P.hoyos.map(rect);
  if (P.muros) s.muros = P.muros.map(rect);
  for (const c of ['levadizos', 'rastrillos']) if (P[c]) s[c] = P[c].map((q) => [...rect(q), q[4]]); // propias de la Fortaleza: se abren con su oleada
  if (P.troneras) s.troneras = P.troneras.map((x) => (flip ? 368 - x : x)).sort((a, b) => a - b);
  if (P.grietas) { s.grietas = P.grietas.map(([x, y]) => [flip ? 368 - x : x, y]); s.podrido = true; }
  s.jarrones = (P.jarrones || []).map(([x, y, t = 'jarron']) => [fx(x), y, t]);
  s.deco = (P.deco || []).map((q) => { const M = muebles[q.tipo], x = flip ? 384 - q.x - M.w : q.x, [dx, dy, w, h] = M.caja; return {...q, x, alto: M.h, caja: [x + dx, q.y + dy, w, h]}; });
  // en el primer piso todavía no hay brutos ni tanta gente; más abajo, los que sobran del grupo de siempre entran por las puertas
  const antes = s.monstruos, e = P.e.map(([m, x, y, o]) => [m === 'G' && piso === 1 && !P.elite ? 'm' : m, fx(x), y, o]);
  if (piso === 1) for (const q of e) if (q[0] === 'H' || q[0] === 'S') q[0] = 'z'; // el sepulturero y las manos esperan más abajo
  if (piso < 3) for (const q of e) if (q[0] === 'Y') q[0] = 'c'; // la plañidera se estrena en el tercero
  if (piso === 1) while (e.length > Math.max(tabla === SALAS_CRIPTA ? 6 : 7, antes.length)) e.splice(e.findLastIndex(([m]) => m === 'z'), 1);
  s.lugares = e.map(([, x, y, ola]) => ({x, y, ola}));
  s.monstruos = [...e.map(([m]) => m), ...antes.slice(e.length).map((k) => (k === 'H' || k === 'S' || (k === 'Y' && e.some(([m]) => m === 'Y')) ? 'z' : k))];
  if (P.tema) s.monstruos = s.monstruos.map((k, i, l) => (TOPE[k] && l.slice(0, i).filter((q) => q === k).length >= TOPE[k] ? 'P' : k)); // los que llegan por las puertas no pasan del tope de la sala
  return s;
}
// Dos por piso. Con ocho salas (la Cripta) ninguna se repite en toda la bajada; con cuatro (la Fortaleza) cada una sale dos veces, la segunda
// en espejo y nunca en el mismo piso. centro: el medio está ocupado, así que ahí no puede ir el portal; a lo más una de esas por piso.
export const salasCripta = (m, base, n) => repartirSalas(m, base, n, {tabla: SALAS_CRIPTA, muebles: MUEBLES, elite: 'ritual', sal: 2311});
export function repartirSalas(m, base, n, {tabla, muebles, elite, sal}) {
  const r = azar(((base >>> 0) * 83 + sal) >>> 0), ks = Object.keys(tabla).filter((k) => !tabla[k].elite);
  for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
  const peleas = m.salas.filter((s) => s.tipo === 'pelea').sort((a, b) => a.dist - b.dist || a.id - b.id), portal = m.salas.find((s) => s.tipo === 'portal');
  const van = [...peleas, ...(portal ? [portal] : [])].slice(0, 2); let hoy = [[ks[n - 1], false], [ks[(n + 1) % 4], true]];
  if (ks.length >= 8) { const c = ks.filter((k) => tabla[k].centro), o = ks.filter((k) => !tabla[k].centro), pares = [0, 1, 2, 3].map(() => [o.shift(), c.shift() ?? null]); for (const p of pares) p[1] ??= o.shift(); hoy = pares[(n - 1 + (base >>> 3)) % 4].map((k) => [k, r() < 0.5]); if (r() < 0.5) hoy.reverse(); }
  if (van[1]?.tipo === 'portal' && tabla[hoy[1][0]].centro) hoy.reverse(); // el portal se abre al centro: ahí no pueden faltar las tablas
  van.forEach((s, i) => ponerSala(s, hoy[i][0], {flip: hoy[i][1], piso: n, tabla, muebles}));
  const e = m.salas.find((s) => s.tipo === 'elite'); if (e) ponerSala(e, elite, {flip: r() < 0.5, piso: n, tabla, muebles});
  return m;
}
