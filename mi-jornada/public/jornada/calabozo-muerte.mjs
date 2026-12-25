// La pantalla de muerte del calabozo. El suelo de la sala se ve cortado de lado: arriba, sobre la losa, sigue de pie lo que te
// mató; debajo quedas tú, con tu arma y con lo que llevabas encima. Se lee en ese orden: quién, dónde, y después lo tuyo.
// Aquí están los textos, a quién se le echa la culpa y todo el dibujo. calabozo.js solo presta los datos de la partida.
import {CR, COLOR_Q, pinta, pincel} from './plaza-cristal.mjs';

// ---------- quién fue ----------
// Una letra: monstruo (las de ENEM). 'j:' jefe. 't:' trampa. n: cómo se llama; t: lo que se lee debajo; v: si no es «Te mató».
export const QUIEN = {
  z: {n: 'Un zombi', t: 'Camina lento y no piensa en nada. Te alcanzó igual.'},
  r: {n: 'Un zombi con prisa', t: 'Lleva años muerto y llega antes que tú.'},
  G: {n: 'Un zombi de piedra', t: 'Levantó el brazo entero antes de pegar. Te quedaste a mirar.'},
  g: {n: 'Una gárgola', t: 'Estaba de adorno. Ahora el adorno eres tú.'},
  o: {n: 'Un orco', t: 'Un hachazo. Ni siquiera estaba enojado.'},
  a: {n: 'Un soldado arquero', t: 'Apuntó, esperó y soltó. En ese orden.'},
  b: {n: 'Un monstruo de sangre', t: 'Solo sabe ir en línea recta. Estabas en la línea.'},
  d: {n: 'Un demonio', t: 'Corta en círculo. Adivina quién estaba adentro.'},
  i: {n: 'Un brujo de fuego', t: 'Tres bolas de fuego. Una para ti y dos para donde corriste.'},
  k: {n: 'Un kamikaze', t: 'Él también murió. Eso no lo hace un empate.'},
  e: {n: 'Un escudero', t: 'Se tapó con el escudo y empujó. Con eso alcanzó.'},
  v: {n: 'Un invocador', t: 'Nunca se te acercó. Tiene gente para eso.'},
  f: {n: 'Un francotirador', t: 'La línea roja era para ti.'},
  c: {n: 'Un cráneo', t: 'No tiene cuerpo y te ganó por una cabeza.'},
  T: {n: 'El duende del tesoro', t: 'Ni él sabe cómo pasó.'},
  m: {n: 'Un limo', t: 'Perdiste contra un charco.'},
  M: {n: 'Un monaguillo', t: 'Tocó la campana. Era por ti.'},
  V: {n: 'Un vitral roto', t: 'Devuelve todo lo que le tiran. La lanza la puso él.'},
  S: {n: 'El sepulturero', t: 'Salió justo donde estabas parado. El hoyo ya venía hecho.'},
  H: {n: 'Una mano de tumba', t: 'Te agarró el tobillo y no soltó. Se ve que buscaba compañía.'},
  D: {n: 'El guardia del portón', t: 'Le pagan para que nadie pase. Buen empleado.'},
  A: {n: 'Un artillero', t: 'No te apuntó a ti. Apuntó a donde ibas a estar.'},
  N: {n: 'Un corneta', t: 'Desafinó. Igual vinieron todos.'},
  P: {n: 'Un pilar vivo', t: 'Parecía una columna. Esa era la idea.'},
  O: {n: 'Un ojo alado', t: 'Te vio venir. Es lo único que sabe hacer.'},
  n: {n: 'Un caparazón', t: 'Se hizo bolita y rodó. Eso fue todo.'},
  u: {n: 'El del tridente', t: 'Un tridente tiene tres puntas. Te bastó con una.'},
  w: {n: 'Un arbusto escarlata', t: 'Te mató una planta. Arriba no hace falta contarlo.'},
  q: {n: 'Una bola de concha', t: 'Rebotó en todas las paredes y en ti.'},
  h: {n: 'Un cristal de hielo', t: 'No se movió de su sitio. Tú tampoco.'},
  L: {n: 'Una linterna viva', t: 'Te acercaste a la luz. Las polillas te saludan.'},
  E: {n: 'Un escarabajo lunar', t: 'Se metió bajo la tierra. Ahora te toca a ti.'},
  F: {n: 'Un espíritu de fuego', t: 'Se apaga y se vuelve a prender. Tú no.'},
  C: {n: 'Un espíritu de llama fría', t: 'Te quemó de frío. No preguntes cómo funciona.'},
  K: {n: 'Un turista', t: 'Quería una foto tuya. Ya la tiene.'},
  'j:cripta': {n: 'El Rey Huesardo', t: 'Lleva quinientos años muerto. Tú, unos segundos. Se nota.'},
  'j:cripta2': {n: 'El Rey en bata', t: 'Lo pillaste en pantuflas. Con pantuflas te ganó.'},
  'j:gusano': {n: 'Don Largo, el enterrador', t: 'Te tomó las medidas. Sobró cajón.'},
  'j:angel': {n: 'Vitriel, el del rosetón', t: 'Te dio justo la luz. Quedaste precioso.'},
  'j:capitan': {n: 'Capitán Salva y Berta', t: 'Berta pide disculpas. El capitán, no.'},
  'j:demonio': {n: 'El Hambre', t: 'Quedó con hambre. No fuiste ni la entrada.'},
  'j:catedral': {n: 'Kiki, la ídola', t: 'El público aplaudió. No era por ti.'},
  'j:fortaleza': {n: 'Cabo Torreón', t: 'Pidió permiso por escrito para aplastarte. Se lo dieron.'},
  'j:infierno': {n: 'Chef Tizón', t: 'Te sirvió tibio. Una mesa devolvió el plato.'},
  'j:grieta': {n: 'La Fuente Oscura', t: 'No quería matarte. No quería nada.'},
  'j:guarida': {n: 'El Coloso', t: 'Le pegó al piso. Estabas en el piso.'},
  'j:flor': {n: 'La Flor', t: 'Olía bien. Tenía puños.'},
  'j:golem': {n: 'Un gólem de magma', t: 'Se te vino un cerro encima, y venía por ti.'},
  't:pinchos': {n: 'Los pinchos', v: 'Te mataron', t: 'Suben y bajan siempre igual. Siempre.'},
  't:lava': {n: 'La lava', t: 'Es el piso de otro color. Ese no se pisa.'},
  't:fuego': {n: 'El fuego del suelo', t: 'Estaba ahí, quieto. El que se acercó fuiste tú.'},
  't:roca': {n: 'Una roca', t: 'La sombra crecía debajo de ti. Era un dato.'},
  't:bola': {n: 'Una bola de energía', t: 'Va y viene por el mismo carril hace siglos. Hoy le tocó alguien.'},
  't:canon': {n: 'Un cañón', t: 'Avisa con la mecha, con el piso y con el ruido. Aun así.'},
  't:aceite': {n: 'El aceite', t: 'Lo viste venir por la canaleta. Te pareció bonito.'},
  't:caida': {n: 'El piso', t: 'Crujió. Te quedaste a escuchar.'},
  't:geiser': {n: 'Un géiser', t: 'Burbujeó antes. Siempre burbujea antes.'},
  't:plato': {n: 'Tu propia cena', t: 'Albóndigas de mecha. Te las sirvió la parca y no sospechaste.'},
  't:flecha': {n: 'Una flecha de la pared', t: 'La pared avisó con un clic. Creíste que era tu rodilla.'},
  't:barril': {n: 'Un barril', t: 'No tenía nada contra ti. Pólvora, nomás.'},
};
const NADIE = {n: 'Algo de aquí abajo', t: 'No alcanzaste a verle la cara.'};
export const quienFue = (key, nom = null) => ({v: 'Te mató', ...(QUIEN[key] || (nom ? {...NADIE, n: nom} : NADIE))});
export const claveJefe = (j, maz) => 'j:' + (j?.semi || (j?.coloso ? 'guarida' : j?.otro || maz + (j?.var ? 2 : ''))); // con 2, el de la segunda vuelta

// De un golpe, la clave de quien lo dio. de: lo que tocó (monstruo, bala, marca, barril); est: 't:…' si fue una trampa;
// turno: de quién era el turno cuando salió el golpe. Lo que dispara alguien lleva su firma en `quien`.
export function culpable({de = null, est = null, jefe = null, turno = null, maz = 'cripta'}) {
  if (de && de === jefe) return claveJefe(jefe, maz);
  if (de?.tipo === 'barril' || de?.tipo === 'caja') return 't:barril';
  if (de?.tipo === 'bloque' || de?.tipo === 'mano') return claveJefe(jefe, maz);
  if (typeof de?.quien === 'string') return de.quien;
  if (typeof de?.k === 'string' && QUIEN[de.k]) return de.k;
  if (typeof est === 'string' && est.startsWith('q:')) return est.slice(2);
  if (typeof est === 'string' && est.startsWith('t:')) return est;
  return turno || (typeof de?.k === 'string' ? de.k : null);
}

// ---------- lo que se cuenta abajo ----------
const reloj = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const y = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);
/** Las frases del final: renglones {b, mas}, cada uno con trozos [texto, tono]; `mas` solo se muestra si cabe.
 * tono: '' normal, 'n' número tuyo, 'm' monedas, 'x' experiencia, 'o' algo bueno. */
export function cuentas({ms = 0, bajas = 0, racha = 0, premio = null, espera = false}) {
  const out = [{b: [['Duraste', ''], [reloj(ms), 'n'], ...(bajas ? [['y te llevaste a', ''], [`${bajas}.`, 'n']] : [['y no te llevaste a nadie.', '']])], mas: racha >= 3 ? [['Racha:', ''], [`${racha}.`, 'n']] : []}];
  if (premio) {
    const g = []; if (premio.coins > 0) g.push([`+${premio.coins} monedas`, 'm']); if (premio.xp > 0) g.push([`+${premio.xp} XP`, 'x']); if (premio.cristales > 0) g.push([`+${premio.cristales} cristales`, 'x']);
    const b = g.length ? [['Te pagan', ''], ...g.flatMap((q, i) => (i ? [[i === g.length - 1 ? 'y' : ',', ''], q] : [q])), ['.', '']] : [['No terminaste ningún piso: hoy no pagan.', '']];
    out.push({b, mas: premio.sube ? [[`Nivel ${premio.sube}.`, 'o']] : []});
  } else if (espera) out.push({b: [['Contando las monedas…', '']], mas: []});
  return out;
}
export const textoRecord = (r) => (r?.tipo !== 'hondo' ? null : r.puesto === 1 ? 'nadie bajó más esta semana' : `${r.puesto}.º más hondo de la semana`);
export const inscripcion = (nombres) => { const l = nombres.filter(Boolean); return l.length ? `${l.length > 1 ? 'Aquí yacen' : 'Aquí yace'} ${y(l)}` : 'Aquí yace alguien'; };

// ---------- medidas ----------
// U: píxeles por punto de la interfaz (letra de 11). Q: píxeles por punto del dibujo, parecido al de la pantalla de juego.
export function plano(W, H, n = 99) { // n: cuántas medallas van; de pie, si son pocas, el hueco se achica y la sala de arriba crece
  const alto = H > W * 1.05, U = Math.max(1, Math.floor(alto ? Math.min(W / 230, H / 400) : Math.min(W / 400, H / 200))), Q = Math.max(1, Math.round(alto ? W / 172 : H / 150));
  const al = (v) => Math.round(v / Q) * Q, L = 14 * U, hl = Math.max(10 * Q, al(13 * U));
  if (alto) {
    const m = al(W * 0.045), pie = 76 * U, nh = al(Math.min(46 * Q, H * 0.13)), l0 = al(H * 0.34), resto = hl + 5 * Q + nh + L * 2 + 5 * U, g0 = H - pie - l0 - resto, R = repisas(Math.max(1, n), W - 2 * m, g0, U), pide = Math.ceil(Math.min(Math.max(1, n), R.c * R.f) / R.c) * R.ch + 22 * U;
    const ls = l0 + al(Math.max(0, Math.min(g0 - pide, H * 0.15))), z = ls + hl + 5 * Q, gy = ls + resto, gh = H - pie - gy;
    return {alto, U, Q, L, losa: {x: 0, y: ls, w: W, h: hl}, pies: {x: al(W * 0.5), y: ls - 3 * Q}, texto: {x: m, y: al(H * 0.035), w: W - 2 * m, h: ls - 60 * Q - al(H * 0.035), al: 'center'},
      nicho: {x: m, y: z, w: W - 2 * m, h: nh}, arma: {x: m, y: z + nh, w: W - 2 * m, h: L}, titulo: {x: m, y: gy - L, w: W - 2 * m, h: L}, hueco: {x: m, y: gy, w: W - 2 * m, h: gh},
      cuentas: {x: m, y: H - pie + 5 * U, w: W - 2 * m, h: pie - 40 * U, al: 'center'}, botones: {x: m, y: H - 34 * U, w: W - 2 * m, h: 28 * U, todo: true}};
  }
  const m = al(Math.max(6 * Q, W * 0.045)), ls = al(H * 0.43), pie = 36 * U, z = ls + hl + 5 * Q, nw = al(Math.min(W * 0.3, 92 * Q)), gx = m + nw + 9 * Q, gw = W - m - gx, zh = H - pie - z, bw = Math.min(152 * U, W * 0.42);
  return {alto, U, Q, L, losa: {x: 0, y: ls, w: W, h: hl}, pies: {x: al(m + nw / 2), y: ls - 3 * Q}, texto: {x: gx, y: al(H * 0.06), w: gw, h: ls - al(H * 0.06) - 4 * U, al: 'left'},
    nicho: {x: m, y: z, w: nw, h: zh - L}, arma: {x: m, y: H - pie - L, w: nw, h: L}, titulo: {x: gx, y: z, w: gw, h: L}, hueco: {x: gx, y: z + L, w: gw, h: zh - L},
    cuentas: {x: m, y: H - pie + 5 * U, w: W - 2 * m - bw - 6 * U, h: pie - 8 * U, al: 'left'}, botones: {x: W - m - bw, y: H - 34 * U, w: bw, h: 28 * U, todo: false}};
}
/** Cuántas medallas caben y de qué porte: {e: escala, c: columnas, f: filas, cw, ch: celda}. ic: lado de la medalla en puntos.
 * Si son demasiadas se arriman hasta taparse un poco, antes que achicarse de más; f × c puede quedar corto y ahí se dice cuántas faltan. */
export function repisas(n, w, h, U, ic = 24) {
  const an = w - 6 * U, al = h - 3 * U; let u = null;
  for (let e = U + 1; e >= Math.max(1, U - 1); e--) {
    const ch = (ic + 8) * e, cw = (ic + (e > 2 ? 4 : 3)) * e, f = Math.floor(al / ch), c = Math.floor(an / cw); if (f < 1 || c < 1) continue;
    u = {e, c, f, cw, ch}; if (c * f >= n) return u;
    const justo = Math.ceil(n / f); if (Math.floor(an / justo) >= (ic + 1) * e) return {...u, c: justo, cw: Math.floor(an / justo)};
  }
  const mini = {e: 1, c: Math.max(1, Math.floor(an / (ic + 3))), f: Math.max(1, Math.floor(al / (ic + 8))), cw: ic + 3, ch: ic + 8}; if (!u) return mini;
  const c = Math.ceil(n / u.f), cw = Math.max(Math.ceil(ic * u.e * 0.62), Math.floor((an - ic * u.e * 0.3) / c)); const c2 = Math.min(c, Math.floor((an - ic * u.e * 0.3) / cw)); return c2 * u.f >= n || mini.c * mini.f <= c2 * u.f ? {...u, cw, c: c2} : mini;
}

// ---------- dibujo ----------
const PAL = { // tierra: de lo hondo a lo claro. losa: igual. luz: la vela
  cripta: {t: ['#0a0910', '#14121b', '#1f1b25', '#2b2630', '#3a333c', '#4d4549'], l: ['#0e1416', '#1f2b2d', '#334443', '#4c615a', '#72897a', '#a8bb9f'], musgo: ['#2f5a34', '#4c8a3e', '#7fbf4e']},
  fortaleza: {t: ['#0a0811', '#13101c', '#1e1829', '#2a2137', '#392d47', '#4c3d59'], l: ['#121024', '#26233f', '#3d3a5e', '#5a5782', '#8583ab', '#bfbdd9'], musgo: ['#3a3560', '#5a5388', '#8f88bf']},
  catedral: {t: ['#080914', '#0f1224', '#181c34', '#232946', '#323a5e', '#475078'], l: ['#111532', '#232b56', '#3b4780', '#5d6baa', '#909ed6', '#d0d8fb'], musgo: ['#4b2f6e', '#7a49a6', '#b98ae0']},
  infierno: {t: ['#0c0607', '#1a0b0c', '#2a1211', '#3f1b17', '#592820', '#78392a'], l: ['#170b0d', '#331718', '#522623', '#783b33', '#a85a47', '#dc946f'], musgo: ['#7a2a14', '#c8501c', '#ffa03a']},
  grieta: {t: ['#08060f', '#110d1e', '#1b152f', '#272042', '#362e58', '#4b4274'], l: ['#120d24', '#261d45', '#41346c', '#625294', '#9481c4', '#d4c4f4'], musgo: ['#6a2a5e', '#a8467c', '#e87aa0']},
  guarida: {t: ['#060a10', '#0c1420', '#142031', '#1e2e44', '#2b405a', '#3e5874'], l: ['#0c1626', '#1b2f48', '#2f4c6c', '#4c7092', '#7ca2c0', '#c0dcec'], musgo: ['#1f5a5e', '#2f8f88', '#6cdcb8']},
};
const azar = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sale = (k) => 1 - (1 - lim(k)) ** 3;
// Cada letra es un tono de la paleta que se le pase; el punto no se pinta.
function letras(g, filas, x, y0, pal, espejo = false) { for (let j = 0; j < filas.length; j++) { const f = filas[j]; for (let i = 0; i < f.length; i++) { const c = pal[f[espejo ? f.length - 1 - i : i]]; if (c) { g.fillStyle = c; g.fillRect(x + i, y0 + j, 1, 1); } } } }
const HUESOS = [
  ['..obbbbo..', '.obBBBbbo.', 'obBBBbbbbo', 'obooBbooso', 'obooboooso', 'osbbobbsso', '.osbbbsso.', '..obsbso..', '..osbsbo..', '...oooo...'],
  ['.oo......oo.', 'obBo....obBo', 'obbbooooobbo', '.obBBbbbbso.', 'osbssssssbso', 'obso....osbo', '.oo......oo.'],
  ['.ooooooo.', 'obBbbbbso', '.oosbooo.', 'obBbsbbso', '.oosbooo.', 'obbbsbso.', '.oosboo..', '..obso...'],
  ['oo...', 'obo..', '.obo.', '.oBbo', '..obo', '..oso', '...o.'],
];
const PIEDRAS = [['.ooo..', 'oLllo.', 'olllmo', 'ollmmo', '.ommo.', '..oo..'], ['.oooo.', 'oLlllo', 'olmmmo', '.oooo.'], ['.oo.', 'oLlo', 'olmo', '.oo.'], ['..oooo..', '.oLlllo.', 'oLlllmmo', 'olllmmmo', 'ollmmmo.', '.ooooo..'], ['oo.', 'olo', 'omo', '.o.']];
const TELA = ['w.....w.......w', '.w.....w....ww.', '..wwwww.wwww...', '..w.w...w......', '.w...w.w.......', 'w.....w........', '.w...w.........', '..www..........', '..w............', '.w.............', 'w..............'];

// La tierra: capas onduladas, terrones con luz de arriba, piedras, huesos de otros y raíces que cuelgan de la losa.
function pintarTierra(g, w, h, y0, P, sem, libres) {
  const r = azar(sem), T = P.t, choca = (x, y1, a, b) => libres.some((q) => x < q.x + q.w + 2 && x + a > q.x - 2 && y1 < q.y + q.h + 2 && y1 + b > q.y - 2);
  g.fillStyle = T[2]; g.fillRect(0, y0, w, h - y0);
  const f1 = r() * 9, f2 = r() * 9, capa = (k, x) => y0 + (h - y0) * k + Math.sin(x / 23 + f1 + k * 7) * 3 + Math.sin(x / 9 + f2 + k * 3) * 1.4;
  for (let x = 0; x < w; x++) {
    const a = Math.round(capa(0.12, x)), b = Math.round(capa(0.5, x)), c = Math.round(capa(0.82, x));
    g.fillStyle = T[3]; g.fillRect(x, y0, 1, a - y0); g.fillStyle = T[1]; g.fillRect(x, b, 1, h - b); g.fillStyle = T[0]; g.fillRect(x, c, 1, h - c);
    if ((x * 7 + a) % 3) { g.fillStyle = T[1]; g.fillRect(x, a, 1, 1); } if ((x * 5 + b) % 4) { g.fillStyle = T[3]; g.fillRect(x, b - 1, 1, 1); }
  }
  // terrones: un arco claro arriba y su sombra abajo, del tono de la capa donde caen
  for (let n = Math.round(w * (h - y0) / 34); n > 0; n--) {
    const x = Math.floor(r() * w), v = y0 + Math.floor(r() * (h - y0)), k = v < capa(0.12, x) ? 4 : v < capa(0.5, x) ? 3 : v < capa(0.82, x) ? 2 : 1, l = 2 + Math.floor(r() * 3);
    g.fillStyle = T[k]; g.fillRect(x, v, l, 1); if (l > 2) g.fillRect(x - 1, v + 1, 1, 1); g.fillStyle = T[Math.max(0, k - 2)]; g.fillRect(x + 1, v + 2, l, 1);
  }
  const pon = (S, pal, veces) => { for (let n = veces * 6, q = veces; n > 0 && q > 0; n--) { const s = S[Math.floor(r() * S.length)], x = Math.floor(r() * (w - 12)), v = y0 + 3 + Math.floor(r() * (h - y0 - 14)); if (choca(x, v, 12, 10)) continue; letras(g, s, x, v, pal, r() < 0.5); libres.push({x, y: v, w: s[0].length, h: s.length}); q--; } };
  pon(HUESOS, {o: T[0], b: '#9c8f86', B: '#cbbfae', s: '#6b6066'}, Math.round(w / 48));
  pon(PIEDRAS, {o: T[0], L: P.l[3], l: P.l[2], m: P.l[1]}, Math.round(w / 15));
}
// El corte de la losa: bloques con canto claro, junta, picaduras y musgo que chorrea.
function pintarLosa(g, x0, y0, w, h, P, sem) {
  const r = azar(sem), L = P.l; g.fillStyle = L[0]; g.fillRect(x0, y0 - 1, w, h + 3);
  for (let x = x0 - 4; x < x0 + w;) {
    const b = 26 + Math.floor(r() * 20); g.fillStyle = L[2]; g.fillRect(x, y0, b - 1, h); g.fillStyle = L[4]; g.fillRect(x, y0, b - 1, 1); g.fillStyle = L[3]; g.fillRect(x, y0 + 1, b - 1, 1); g.fillRect(x, y0, 1, h - 1);
    g.fillStyle = L[1]; g.fillRect(x + 1, y0 + h - 2, b - 2, 2); g.fillRect(x + b - 2, y0 + 2, 1, h - 2); g.fillStyle = L[5]; g.fillRect(x + 2, y0, 3 + Math.floor(r() * 8), 1);
    for (let n = 3; n > 0; n--) { const a = x + 3 + Math.floor(r() * (b - 8)), v = y0 + 3 + Math.floor(r() * (h - 6)); g.fillStyle = L[1]; g.fillRect(a, v, 2, 1); g.fillStyle = L[3]; g.fillRect(a, v + 1, 2, 1); }
    if (r() < 0.45) { let a = x + 6 + Math.floor(r() * (b - 14)), v = y0; g.fillStyle = L[0]; while (v < y0 + h) { g.fillRect(a, v, 1, 2); a += r() < 0.5 ? 1 : -1; v += 2; } } // trizadura
    if (r() < 0.6) { const a = x + 2 + Math.floor(r() * (b - 8)), n = 4 + Math.floor(r() * 7); for (let i = 0; i < n; i++) { const c = 1 + Math.floor(r() * 4); g.fillStyle = P.musgo[1]; g.fillRect(a + i, y0 - 1, 1, 1 + c); g.fillStyle = P.musgo[2]; g.fillRect(a + i, y0 - 1, 1, 1); g.fillStyle = P.musgo[0]; g.fillRect(a + i, y0 + c, 1, 1); } }
    x += b;
  }
}
function pintarRaices(g, w, y0, P, sem, libres) {
  const r = azar(sem);
  for (let n = Math.round(w / 26); n > 0; n--) { let x = Math.floor(r() * w), v = y0, l = 5 + Math.floor(r() * 15); if (libres.some((q) => x > q.x - 4 && x < q.x + q.w + 4 && q.y < y0 + 10)) l = 3;
    for (; l > 0; l--, v++) { g.fillStyle = l > 8 ? '#6b4a34' : '#4b3328'; g.fillRect(x, v, l > 9 ? 2 : 1, 1); if (l === 7) { g.fillRect(x + 1, v + 1, 1, 1); g.fillRect(x + 2, v + 2, 1, 2); } if (r() < 0.4) x += r() < 0.5 ? 1 : -1; } }
}
// Un hueco tallado en la tierra: marco de piedra, fondo oscuro y repisa abajo. arco: esquinas de arriba redondeadas.
function pintarHueco(g, x, y0, w, h, P, sem, arco) {
  const r = azar(sem), L = P.l, corte = (j) => (arco ? (j < 7 ? [9, 6, 4, 3, 2, 1, 1][j] : 0) : j < 2 ? 2 - j : 0);
  for (let j = -3; j < h + 3; j++) { const c = corte(lim(j, 0, h)); g.fillStyle = L[0]; g.fillRect(x + c - 3, y0 + j, w - 2 * c + 6, 1); }
  for (let j = -2; j < h + 2; j++) { const c = corte(lim(j, 0, h)); g.fillStyle = L[1]; g.fillRect(x + c - 2, y0 + j, w - 2 * c + 4, 1); }
  for (let i = 0; i < w; i++) { const c = i % 11 === 0 ? L[0] : i % 11 < 3 ? L[4] : L[3]; if (i > (arco ? 9 : 2) && i < w - (arco ? 9 : 2)) { g.fillStyle = c; g.fillRect(x + i, y0 - 2, 1, 1); g.fillStyle = i % 11 === 0 ? L[0] : L[2]; g.fillRect(x + i, y0 - 1, 1, 1); } }
  for (let j = 0; j < h; j++) { const c = corte(j), k = j / h; g.fillStyle = k < 0.16 ? '#050409' : k < 0.5 ? P.t[0] : P.t[1]; g.fillRect(x + c, y0 + j, w - 2 * c, 1); if (j % 12) { g.fillStyle = L[2]; g.fillRect(x + c - 2, y0 + j, 1, 1); g.fillRect(x + w - c + 1, y0 + j, 1, 1); } }
  for (let n = Math.round(w * h / 130); n > 0; n--) { const a = x + 4 + Math.floor(r() * (w - 12)), v = y0 + 7 + Math.floor(r() * (h - 12)); g.fillStyle = P.t[2]; g.fillRect(a, v, 4, 1); g.fillStyle = '#050409'; g.fillRect(a, v + 1, 5, 1); }
  // la repisa donde se apoya todo
  g.fillStyle = L[3]; g.fillRect(x, y0 + h - 4, w, 1); g.fillStyle = L[2]; g.fillRect(x, y0 + h - 3, w, 3); g.fillStyle = L[1]; g.fillRect(x, y0 + h - 1, w, 1); g.fillStyle = L[4]; for (let i = 3; i < w - 3; i += 5 + Math.floor(r() * 9)) g.fillRect(x + i, y0 + h - 4, 2 + Math.floor(r() * 3), 1);
}
function vela(g, x, y0, t, alto = 7) {
  const f = Math.floor(t / 110) % 4, s = [0, 1, 0, -1][f]; g.fillStyle = '#2a1c28'; g.fillRect(x - 2, y0 - alto - 1, 5, alto + 1); g.fillStyle = '#b9a88e'; g.fillRect(x - 1, y0 - alto, 3, alto); g.fillStyle = '#f0e4c4'; g.fillRect(x - 1, y0 - alto, 1, alto); g.fillRect(x - 1, y0 - alto, 3, 1); g.fillStyle = '#f0e4c4'; g.fillRect(x + 1, y0 - alto + 1, 1, 3);
  g.fillStyle = '#c6421f'; g.fillRect(x - 1, y0 - alto - 4, 3, 3); g.fillStyle = '#ff9b2f'; g.fillRect(x, y0 - alto - 5, 1, 4); g.fillRect(x + s, y0 - alto - 6, 1, 2); g.fillStyle = '#ffe9a0'; g.fillRect(x, y0 - alto - 3, 1, 2);
}
const halo = (g, x, y0, r, c, a) => { const q = g.createRadialGradient(x, y0, 1, x, y0, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.45, `rgba(${c},${a * 0.42})`); q.addColorStop(1, `rgba(${c},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y0 - r, r * 2, r * 2); g.restore(); };

// Las trampas no posan: se pintan aquí, de pie sobre la losa. (x, y0): el centro de la base.
export const TRAMPAS = {
  pinchos(g, x, y0) { for (const [dx, h] of [[-15, 17], [15, 17], [-8, 23], [8, 23], [0, 28]]) { const a = x + dx; for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round(j / h * 7)), v = y0 - h + j, l = a - (w >> 1); g.fillStyle = '#14121f'; g.fillRect(l - 1, v, w + 2, 1); g.fillStyle = '#6d7690'; g.fillRect(l, v, w, 1); g.fillStyle = '#c6cde0'; g.fillRect(l, v, Math.max(1, w >> 1), 1); if (j < h * 0.42) { g.fillStyle = j % 5 === 4 ? '#e0544e' : '#8e1f35'; g.fillRect(l, v, w - (j % 3 === 2 && w > 2 ? 1 : 0), 1); } } g.fillStyle = '#14121f'; g.fillRect(a - 5, y0 - 1, 11, 2); g.fillStyle = '#3b4056'; g.fillRect(a - 4, y0 - 1, 9, 1); } g.fillStyle = '#8e1f35'; g.fillRect(x - 21, y0 + 1, 13, 1); g.fillRect(x + 3, y0 + 1, 9, 1); },
  flecha(g, x, y0, t) { // clavadas en la losa, la última todavía tiembla
    for (const [dx, al, inc, tb] of [[-15, 21, 0.34, 0], [13, 18, -0.42, 0], [0, 29, 0.12, 1]]) {
      const v = tb ? Math.sin(t / 45) * 0.9 * Math.max(0.25, 1 - (t % 2600) / 900) : 0, px = (j) => Math.round(x + dx + j * inc + (j / al) ** 2 * v * 2);
      g.fillStyle = '#07060d'; g.fillRect(x + dx - 4, y0 - 1, 9, 2);
      for (let j = 0; j < al; j++) { g.fillStyle = '#14121f'; g.fillRect(px(j) - 1, y0 - j, 4, 1); }
      for (let j = 0; j < al; j++) { g.fillStyle = j < 4 ? '#8791a8' : '#8a5a3a'; g.fillRect(px(j), y0 - j, 1, 1); g.fillStyle = j < 4 ? '#e4e9f2' : '#c98f5a'; g.fillRect(px(j) + 1, y0 - j, 1, 1); }
      for (let j = al - 8; j < al + 2; j++) { const a = j < al - 6 ? 1 : 2, corta = j >= al, q = px(Math.min(j, al)); g.fillStyle = '#14121f'; g.fillRect(q - a - 1, y0 - j, corta ? a : a * 2 + 4, 1); if (corta) g.fillRect(q + 3, y0 - j, a, 1); const osc = j % 3 === 0; if (!corta || j === al) { g.fillStyle = osc ? '#7a1f2e' : '#c8353f'; g.fillRect(q - a, y0 - j, corta ? 1 : a, 1); g.fillStyle = osc ? '#c8353f' : '#f0706a'; g.fillRect(corta ? q + 3 : q + 2, y0 - j, corta ? 1 : a, 1); } if (!corta) { g.fillStyle = '#c98f5a'; g.fillRect(q, y0 - j, 2, 1); } } // las plumas, con la muesca arriba
    }
  },
  lava(g, x, y0, t) { const C = ['#5c1210', '#a82416', '#e8501c', '#ff9a2c', '#ffe07a']; for (let i = -26; i <= 26; i++) { const a = Math.sin(i / 5 + t / 420) * 1.6 + Math.sin(i / 2.3 - t / 300), h = Math.round(8 - (i * i) / 110 + a); if (h < 1) continue; g.fillStyle = C[0]; g.fillRect(x + i, y0 - h - 1, 1, 1); for (let j = 0; j < h + 2; j++) { g.fillStyle = C[j === 0 ? 4 : j < 3 ? 3 : j < 6 ? 2 : 1]; g.fillRect(x + i, y0 - h + j, 1, 1); } }
    for (let n = 0; n < 5; n++) { const k = (t / 1300 + n * 0.21) % 1, a = x - 18 + n * 9, v = y0 - 7 - k * 22; g.fillStyle = k < 0.35 ? C[4] : k < 0.7 ? C[3] : C[1]; g.fillRect(Math.round(a + Math.sin(k * 7 + n) * 2), Math.round(v), k < 0.5 ? 2 : 1, k < 0.5 ? 2 : 1); } for (const [dx, l] of [[-14, 7], [-4, 11], [9, 6]]) { g.fillStyle = C[2]; g.fillRect(x + dx, y0, 2, l); g.fillStyle = C[3]; g.fillRect(x + dx, y0, 1, l - 2); g.fillStyle = C[4]; g.fillRect(x + dx, y0 + l - 1, 2, 1); } },
  fuego(g, x, y0, t) { const C = ['#7a1c1c', '#d8401c', '#ff8a24', '#ffd45c', '#fff6cc']; for (const [dx, hm, ph] of [[-10, 20, 0], [9, 22, 2], [0, 34, 4]]) for (let j = 0; j < hm; j++) { const k = j / hm, w = Math.round((dx ? 6 : 9) * Math.sin(Math.min(1, (1 - k) * 1.25) * Math.PI * 0.5) * (0.75 + 0.25 * Math.sin(t / 90 + ph + j / 4))), s = Math.round(Math.sin(t / 130 + ph + j / 5) * k * 3); for (let q = 0; q < 4; q++) { const v = w - q * 2 - Math.round(k * q * 2); if (v < 0) break; g.fillStyle = C[q + (k < 0.4 && q === 3 ? 1 : 0)]; g.fillRect(x + dx + s - v, y0 - j, v * 2 + 1, 1); } } },
  geiser(g, x, y0, t) { g.fillStyle = '#120a0c'; g.fillRect(x - 13, y0 - 3, 27, 4); g.fillStyle = '#5a3028'; g.fillRect(x - 12, y0 - 4, 25, 2); g.fillStyle = '#8a4c3a'; g.fillRect(x - 11, y0 - 5, 6, 1); g.fillRect(x + 4, y0 - 5, 7, 1); TRAMPAS.fuego(g, x, y0 - 4, t * 1.6); for (let n = 0; n < 9; n++) { const k = (t / 700 + n / 9) % 1; g.fillStyle = k < 0.5 ? '#ffd45c' : '#d8401c'; g.fillRect(Math.round(x + Math.sin(n * 2.4) * k * 22), Math.round(y0 - 20 - Math.sin(k * 2.6) * 26), 2, 2); } },
  caida(g, x, y0, t, P) { const L = P.l; for (let i = -22; i <= 22; i++) { const h = Math.round(12 - Math.abs(i) * 0.36 + ((i * 7 + 40) % 5) * 0.6); g.fillStyle = '#030208'; g.fillRect(x + i, y0 - 2, 1, h + 2); g.fillStyle = L[3]; g.fillRect(x + i, y0 - 3, 1, 1); g.fillStyle = L[1]; g.fillRect(x + i, y0 - 2, 1, 1 + (Math.abs(i * 3) % 3)); }
    for (const [dx, dy, a, w, s] of [[-13, -9, 9, 5, 0], [2, -17, 11, 6, 700], [13, -8, 7, 4, 1400], [-5, -26, 6, 4, 300]]) { const v = Math.round(y0 + dy + Math.sin((t + s) / 600) * 2); g.fillStyle = '#0a0812'; g.fillRect(x + dx - 1, v - 1, a + 2, w + 2); g.fillStyle = L[3]; g.fillRect(x + dx, v, a, w); g.fillStyle = L[5]; g.fillRect(x + dx, v, a - 2, 1); g.fillStyle = L[1]; g.fillRect(x + dx + 1, v + w - 1, a - 1, 1); g.fillStyle = L[2]; g.fillRect(x + dx + a - 2, v + 1, 2, w - 2); } },
  aceite(...a) { TRAMPAS.fuego(...a); },
};

/**
 * La pantalla. dep: {cv, son, drawChar, boton: (id) => …}. Se abre con abre(datos) y se pinta entera en cada cuadro con pinta().
 * datos: {clave, nom, maz, lugar, piso, sala, foto (lienzo de la sala), modelo: (g, x, y) => dibuja a quien te mató con los pies ahí,
 *   nombres, looks, armas: [{nom, q, img, fr}], cosas: [{nom, txt, nivel, ic, col}], formas: [{nom, col}], cuentas: () => …}
 */
export function crearMuerte({cv, son = () => {}, drawChar, tactil = () => false}) {
  const lz = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  let D = null, t0 = 0, M = null, base = null, esc = null, sel = -1, zonas = [], botones = [], hechos = 0;
  const ctx = cv.getContext('2d'), pz = pincel();
  function armar() { // lo que no se mueve, pintado una vez por medida de pantalla
    M = {...plano(cv.width, cv.height, D.cosas.length), W: cv.width, H: cv.height}; const {Q} = M, w = Math.ceil(M.W / Q), h = Math.ceil(M.H / Q), P = PAL[D.maz] || PAL.cripta, q = (r) => ({x: Math.round(r.x / Q), y: Math.round(r.y / Q), w: Math.round(r.w / Q), h: Math.round(r.h / Q)});
    const losa = q(M.losa), N = q(M.nicho), G = q(M.hueco), [c, g] = lz(w, h); M.s = {w, h, losa, N, G, P, pies: {x: Math.round(M.pies.x / Q), y: Math.round(M.pies.y / Q)}};
    // arriba: la sala donde caíste, a oscuras
    g.fillStyle = '#07060d'; g.fillRect(0, 0, w, losa.y);
    if (D.foto) { const f = D.foto, sx = Math.round((f.width - w) / 2), sy = 12; g.drawImage(f, Math.max(0, sx), sy, Math.min(w, f.width), losa.y, Math.max(0, -sx), 0, Math.min(w, f.width), losa.y); }
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5b5676'; g.fillRect(0, 0, w, losa.y); g.restore();
    const sombra = (x0, y0, x1, y1, a, b) => { const k = g.createLinearGradient(x0, y0, x1, y1); k.addColorStop(0, `rgba(7,6,13,${a})`); k.addColorStop(1, `rgba(7,6,13,${b})`); g.fillStyle = k; g.fillRect(0, 0, w, losa.y); };
    if (M.alto) sombra(0, 0, 0, losa.y, 0.94, 0.12); else { sombra(M.s.pies.x + 8, 0, M.s.pies.x + 70, 0, 0, 0.84); sombra(0, 0, 0, losa.y * 0.6, 0.6, 0); }
    // la placa donde va grabado el nombre
    { ctx.font = `${11 * M.U}px Adoquin, monospace`; const txt = inscripcion(D.nombres), a = Math.min(w - 8, Math.ceil(ctx.measureText(txt).width / Q) + 14); M.placa = Math.round((w - a) / 2); M.anP = a; }
    const libres = [N, G, q(M.cuentas), q(M.botones)].map((r) => ({x: r.x - 3, y: r.y - 3, w: r.w + 6, h: r.h + 6})), sem = 77 + (D.piso || 1) * 131 + (D.maz || '').length * 17;
    pintarTierra(g, w, h, losa.y + losa.h, P, sem, libres.slice()); pintarRaices(g, w, losa.y + losa.h + 2, P, sem + 1, libres); pintarLosa(g, 0, losa.y, w, losa.h, P, sem + 2);
    { const L = P.l, x = M.placa, a = M.anP, v = losa.y, b = losa.h; g.fillStyle = L[0]; g.fillRect(x - 1, v, a + 2, b); g.fillStyle = L[1]; g.fillRect(x, v + 1, a, b - 2); g.fillStyle = L[4]; g.fillRect(x, v + b - 2, a, 1); g.fillRect(x, v, a, 1); g.fillStyle = L[2]; g.fillRect(x + 1, v + 2, a - 2, 1); g.fillStyle = '#b49a6c'; for (const e of [x + 3, x + a - 5]) { g.fillRect(e, v + (b >> 1) - 1, 2, 2); g.fillStyle = '#f0dfae'; g.fillRect(e, v + (b >> 1) - 1, 1, 1); g.fillStyle = '#b49a6c'; } }
    pintarHueco(g, N.x, N.y, N.w, N.h, P, sem + 3, true); pintarHueco(g, G.x, G.y, G.w, G.h, P, sem + 4, false);
    { const k = g.createLinearGradient(0, h - 30, 0, h); k.addColorStop(0, 'rgba(6,5,11,0)'); k.addColorStop(1, 'rgba(6,5,11,.72)'); g.fillStyle = k; g.fillRect(0, h - 30, w, 30); }
    if (!D.cosas.length) { letras(g, TELA, G.x + 1, G.y + 1, {w: P.l[2]}); letras(g, TELA, G.x + G.w - 16, G.y + 1, {w: P.l[2]}, true); }
    // las repisas de las medallas
    M.r = D.cosas.length ? repisas(D.cosas.length, M.hueco.w, M.hueco.h, M.U, 24) : null;
    M.armas = D.armas.map((a) => ({...a, im: a.fr ? recorte(a.img, a.fr) : null}));
    base = c; esc = lz(w, h);
  }
  function recorte(img, [x, y1, w, h]) { // el dibujo del arma sin el aire de los bordes, para que se apoye en la repisa
    const [c, g] = lz(w, h); g.drawImage(img, x, y1, w, h, 0, 0, w, h); let d; try { d = g.getImageData(0, 0, w, h).data; } catch { return c; }
    let a = w, b = h, e = -1, f = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 40) { a = Math.min(a, i); e = Math.max(e, i); b = Math.min(b, j); f = Math.max(f, j); }
    if (e < 0) return c; const [c2, g2] = lz(e - a + 1, f - b + 1); g2.drawImage(c, -a, -b); return c2;
  }
  function abre(datos, ahora) { D = datos; t0 = ahora; base = null; sel = -1; hechos = 0; zonas = []; botones = []; }
  function cierra() { D = null; base = null; }
  const letra = (n) => { ctx.font = `${11 * n}px Adoquin, monospace`; };
  function rico(renglones, r, U, chica = false) { // frases con números de color, cortadas por palabra; si no caben, con la letra un punto más chica
    const col = {'': CR.txt2, n: CR.txt, m: '#6fc3ff', x: '#9fe0ff', o: '#ffd98a'}; letra(U); const esp = ctx.measureText(' ').width;
    const cortar = (l) => { const out = []; let f = [], an = 0; for (const [s, tono] of l) for (const p of s.split(' ')) { const w = ctx.measureText(p).width, pega = p === ',' || p === '.'; if (an && !pega && an + esp + w > r.w) { out.push([f, an]); f = []; an = 0; } const x = an ? an + (pega ? 0 : esp) : 0; f.push([p, x, col[tono] ?? tono]); an = x + w; } if (f.length) out.push([f, an]); return out; };
    const n = Math.max(1, Math.floor(r.h / (13 * U))), base = renglones.map((l) => cortar(l.b)), tot = base.reduce((a, l) => a + l.length, 0); if (tot > n && !chica && U > 1) { rico(renglones, r, U - 1, true); return; } let libre = n - tot; const filas = renglones.flatMap((l, i) => { if (!l.mas.length) return base[i]; const con = cortar([...l.b, ...l.mas]), de = con.length - base[i].length; if (de > libre) return base[i]; libre -= de; return con; });
    filas.slice(0, n).forEach(([f, an], i) => { const x0 = r.al === 'center' ? r.x + (r.w - an) / 2 : r.x; for (const [p, x, c] of f) sombrea(p, Math.round(x0 + x), Math.round(r.y + (10 + i * 13) * U), c, U); });
  }
  function sombrea(s, x, y0, c, U) { ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(5,4,10,.9)'; for (const [a, b] of [[U, U], [0, U], [U, 0], [-U, 0], [0, -U]]) ctx.fillText(s, x + a, y0 + b); ctx.fillStyle = c; ctx.fillText(s, x, y0); }
  function pintaPantalla(ahora) {
    if (!D) return; if (!base || M.W !== cv.width || M.H !== cv.height) armar();
    const t = ahora - t0, {U, Q, W, H, s} = M, [ec, g] = esc, {losa, N, P} = s, q = quienFue(D.clave, D.nom), listo = (d, ms = 160) => lim((t - d) / ms);
    // la tierra sube y golpea: el piso se cierra sobre ti
    const cierre = sale(t / 230), baja = Math.round((1 - cierre) * (s.h - losa.y)), tiembla = t > 200 && t < 380 ? (Math.floor(t / 32) % 2 ? 1 : -1) * (t < 290 ? 2 : 1) : 0;
    if (hechos < 1 && t > 190) { hechos = 1; son('jpisa', 0.8, 0.8); son('g-crack', 0.5, 0.6); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#07060d'; g.fillRect(0, 0, s.w, s.h);
    g.drawImage(base, 0, 0, s.w, losa.y, 0, tiembla, s.w, losa.y);
    const tr = D.clave?.startsWith('t:') && TRAMPAS[D.clave.slice(2)];
    // quien te mató: primero la silueta, después la luz
    const px = s.pies.x, py = s.pies.y + tiembla, luz = listo(260, 320), tit = 0.92 + 0.08 * Math.sin(ahora / 90) * Math.sin(ahora / 37);
    const nadie = !D.modelo && !tr; if (luz > 0 && !nadie) halo(g, px, py - 16, 54, '255,176,92', 0.34 * luz * tit);
    if (nadie) { // no se sabe quién fue: solo dos ojos en lo oscuro, que parpadean
      const a = ahora % 3400; g.fillStyle = 'rgba(4,3,8,.8)'; g.beginPath(); g.ellipse(px, py - 13, 21, 17, 0, 0, 7); g.fill();
      if (luz >= 1 && a > 160) for (const x of [px - 8, px + 4]) { g.fillStyle = '#8e1f35'; g.fillRect(x - 1, py - 17, 6, 4); g.fillStyle = '#ffb03a'; g.fillRect(x, py - 17, 4, 3); g.fillStyle = '#fff3c4'; g.fillRect(x + 1, py - 17, 2, 2); g.fillStyle = '#1a0b0c'; g.fillRect(x + 2, py - 17, 1, 3); }
    } else { g.fillStyle = 'rgba(4,3,8,.55)'; g.beginPath(); g.ellipse(px, py + 1, 17, 4, 0, 0, 7); g.fill(); }
    if (!tr && D.modelo) { g.save(); g.beginPath(); g.rect(0, 0, M.alto ? s.w : Math.floor(M.texto.x / Q) - 2, losa.y + 2); g.clip(); D.modelo(g, px, py, luz); g.restore(); } // por grande que sea, no pisa las letras
    g.save(); g.translate(0, baja + tiembla); g.drawImage(base, 0, losa.y, s.w, s.h - losa.y, 0, losa.y, s.w, s.h - losa.y);
    if (t < 260) { g.fillStyle = '#07060d'; g.fillRect(0, losa.y - 1, s.w, 1); }
    if (tr) { g.save(); g.translate(0, -baja); tr(g, px, py + 1, ahora, P); if (luz < 1) { g.globalAlpha = 1 - luz; g.fillStyle = '#07060d'; g.fillRect(px - 32, py - 44, 64, 47); } g.restore(); }
    // el nicho: tú, los que cayeron contigo, la vela y tus armas
    const suelo = N.y + N.h - 3, gente = D.looks.slice(0, 4), aire = Math.max(0, Math.floor((N.w - 104) / 2)), nx = N.x + aire, nw = N.w - aire * 2, vx = nx + 9, fv = 0.9 + 0.1 * Math.sin(ahora / 70) * Math.sin(ahora / 41);
    halo(g, vx, suelo - 13, Math.min(46, N.w * 0.6), '255,160,70', 0.42 * fv);
    vela(g, vx, suelo, ahora);
    // los que cayeron contigo van en la repisa de arriba, hasta donde empieza tu arma
    if (gente.length > 1) { const x0 = nx + 19, x1 = nx + nw - 5 - (M.armas[0]?.im?.width || 16), y1 = suelo - 18, n = gente.length - 1, paso = n > 1 ? Math.min(25, (x1 - x0 - 26) / (n - 1)) : 0;
      gente.slice(1).forEach((c, i) => drawChar(g, c, 2, 8, Math.round(x0 + 13 + i * paso), y1 + 1, false, 1)); g.fillStyle = P.l[0]; g.fillRect(x0 - 1, y1, x1 - x0 + 2, 5); g.fillStyle = P.l[4]; g.fillRect(x0, y1, x1 - x0, 1); g.fillStyle = P.l[2]; g.fillRect(x0, y1 + 1, x1 - x0, 2); g.fillStyle = P.l[1]; g.fillRect(x0, y1 + 3, x1 - x0, 1); g.fillStyle = P.l[0]; for (let x = x0 + 9; x < x1; x += 13) g.fillRect(x, y1 + 1, 1, 3); }
    drawChar(g, gente[0], 2, 8, nx + 28, suelo + 1, false, 1);
    let der = nx + nw - 3; const cuerpo = nx + 40;
    M.armas.forEach((a, i) => { if (!a.im) return; const {width: w, height: h} = a.im, dx = der - w, dy = suelo - h + 1; if (i && dx < cuerpo - 2) return;
      if (!i) halo(g, dx + w / 2, dy + h / 2, 24, a.q >= 5 ? '255,190,80' : a.q >= 4 ? '190,120,255' : a.q >= 3 ? '120,170,255' : '150,150,180', a.q >= 3 ? 0.32 : 0.14);
      g.drawImage(a.im, dx, dy); der = dx - 1; });
    // polvo que se desprende de la losa
    for (let i = 0; i < (t < 1400 ? 16 : 3); i++) { const per = t < 1400 ? 700 : 2600, k = ((ahora + i * 431) % per) / per, x = (i * 97 + Math.floor((ahora + i * 431) / per) * 53) % s.w, v = losa.y + losa.h + 2 + k * k * 34; g.fillStyle = k < 0.6 ? P.l[3] : P.l[1]; g.fillRect(x, Math.round(v), 1, k < 0.4 ? 2 : 1); }
    g.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(ec, 0, 0, s.w * Q, s.h * Q);
    if (t < 140) { ctx.fillStyle = `rgba(7,6,13,${1 - t / 140})`; ctx.fillRect(0, 0, W, H); }
    const dy = (baja + tiembla) * Q;
    // grabado en la losa
    letra(U); { const l = M.losa; let txt = inscripcion(D.nombres); while (txt.length > 12 && ctx.measureText(txt).width > l.w - 12 * U) txt = txt.slice(0, -2).trimEnd() + '…'; const x = Math.round((l.w - ctx.measureText(txt).width) / 2), yy = Math.round(l.y + l.h / 2 + 4 * U + dy); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#07060d'; ctx.fillText(txt, x, yy - Math.max(1, U >> 1)); ctx.fillStyle = '#d3bc8e'; ctx.fillText(txt, x, yy); }
    // quién, cómo y dónde
    if (t > 280) { const r = M.texto; let k = 2 * U; const cab = (n) => { letra(n); return ctx.measureText(q.n).width <= r.w; }; while (k > U && !cab(k)) k--;
      pz.usar(ctx, U); const notas = pz.partir(q.t, Math.floor(r.w / U)), marca = textoRecord(D.record?.()), donde = [`${D.lugar}, piso ${D.piso}`, marca || D.sala].filter(Boolean).join(' · '), alto = 13 * U + 11 * k + 5 * U + notas.length * 13 * U + 15 * U;
      let y1 = M.alto ? r.y : Math.max(r.y, Math.round(r.y + (r.h - alto) / 2)); const pon = (s2, n, c, yy) => { letra(n); const w = ctx.measureText(s2).width; sombrea(s2, Math.round(r.al === 'center' ? r.x + (r.w - w) / 2 : r.x), Math.round(yy), c, Math.max(1, Math.round(n / 2))); };
      ctx.globalAlpha = listo(280); pon(q.v, U, '#e0605a', y1 + 9 * U); y1 += 13 * U; const golpe = 1 + (1 - sale((t - 280) / 150)) * 0.35; ctx.save(); const cx = r.al === 'center' ? r.x + r.w / 2 : r.x, cy = y1 + 5 * k; ctx.translate(cx, cy); ctx.scale(golpe, golpe); ctx.translate(-cx, -cy); pon(q.n, k, '#fff3d6', y1 + 9 * k); ctx.restore(); y1 += 11 * k + 5 * U;
      ctx.globalAlpha = listo(430); for (const l of notas) { pon(l, U, CR.txt, y1 + 9 * U); y1 += 13 * U; } ctx.globalAlpha = listo(520); pon(donde, U, marca ? '#ffd98a' : '#a99a78', y1 + 11 * U); ctx.globalAlpha = 1; }
    if (cierre < 1) { zonas = []; botones = []; return; }
    // tu arma, por su nombre
    { const a = D.armas[0], r = M.arma; if (a) { letra(U); let n = a.nom; while (n.length > 6 && ctx.measureText(n).width > r.w) n = n.slice(0, -2).trimEnd() + '…'; sombrea(n, Math.round(r.x + (r.w - ctx.measureText(n).width) / 2), r.y + 11 * U, COLOR_Q[a.q] || CR.txt, U); } }
    medallas(t, ahora);
    ctx.globalAlpha = listo(480); { const o = D.cosas[sel]; rico(o ? [{b: [[o.nom + (o.nivel > 1 ? ' ' + 'I'.repeat(o.nivel) : '') + (o.nivel ? ':' : '.'), o.col || CR.claro], [o.txt || '', 'n']], mas: []}] : D.cuentas(t), M.cuentas, U); } // al tocar una medalla, aquí dice qué hacía
    ctx.globalAlpha = 1;
    pintaBotones(t);
  }
  function medallas(t) {
    const {U, hueco: r, titulo: T, r: R} = M, n = D.cosas.length; zonas = [];
    if (R) { const {e, c, f, cw, ch} = R, ver = Math.min(n, c * f), filas = Math.ceil(ver / c), x0 = Math.round(r.x + (r.w - Math.min(ver, c) * cw) / 2), y0 = Math.round(r.y + (r.h - 3 * U - filas * ch) / 2);
      for (let j = 0; j < filas; j++) { const an = Math.min(ver, c) * cw + 6 * U, yy = y0 + (j + 1) * ch - 7 * e; pinta(ctx, [[0, 0, an / U, 1, M.s.P.l[3]], [0, 1, an / U, 1, M.s.P.l[1]], [0, 2, an / U, 1, 'rgba(0,0,0,.5)']], x0 - 3 * U, yy, U); }
      for (let i = 0; i < ver; i++) { const o = D.cosas[i], k = lim((t - 420 - i * Math.min(34, 520 / n)) / 130); if (k <= 0) break; if (hechos < i + 2) { hechos = i + 2; if (i < 14) son('conteo', 0.35, 0.8 + i * 0.05); }
        const x = x0 + (i % c) * cw, y1 = y0 + Math.floor(i / c) * ch, w = o.ic.width * e, h = o.ic.height * e, cae = Math.round((1 - sale(k)) * -8 * e), bx = Math.round(x + (cw - w) / 2), by = Math.round(y1 + ch - 7 * e - h) + cae, viva = i === sel;
        ctx.globalAlpha = k; if (viva) { ctx.fillStyle = 'rgba(240,223,174,.2)'; ctx.fillRect(x, y1, cw, ch - 7 * e); } ctx.drawImage(o.ic, bx, by, w, h);
        for (let l = 0; l < (o.nivel || 0); l++) { const p = 2 * e, lx = Math.round(x + cw / 2 - (o.nivel * 3 - 1) * e / 2 + l * 3 * e), ly = y1 + ch - 4 * e; ctx.fillStyle = '#07060d'; ctx.fillRect(lx - e / 2, ly - e / 2, p + e, p + e); ctx.fillStyle = o.nivel >= 3 ? '#ffd45c' : o.nivel === 2 ? '#d6abff' : '#8fc0ff'; ctx.fillRect(lx, ly, p, p); }
        ctx.globalAlpha = 1; zonas.push({x, y: y1, w: cw, h: ch, i}); }
      if (ver < n) { letra(U); sombrea(`y ${n - ver} más`, Math.round(r.x + r.w - 40 * U), Math.round(r.y + r.h - 6 * U), CR.txt2, U); } }
    letra(U);
    const s1 = n ? 'Lo que llevabas encima' : 'No llevabas nada encima. Así bajaste.'; sombrea(s1, T.x, T.y + 9 * U, n ? '#d3bc8e' : CR.txt2, U);
    let x = T.x + ctx.measureText(s1).width + 8 * U; for (const F of D.formas) { const w = ctx.measureText(F.nom).width; if (x + w > T.x + T.w) break; pinta(ctx, [[0, 1, 1, 3, F.col], [1, 0, 1, 5, F.col], [2, 1, 1, 3, F.col]], x, T.y + 3 * U, U); sombrea(F.nom, Math.round(x + 6 * U), T.y + 9 * U, F.col, U); x += w + 14 * U; }
  }
  function pintaBotones(t) {
    const {U, botones: r} = M, k = sale((t - 330) / 180); if (k <= 0) { botones = []; return; }
    const g = 5 * U, w2 = Math.round(r.w * 0.42), w1 = r.w - w2 - g, y1 = r.y + Math.round((1 - k) * 14 * U), pc = !tactil(); pz.usar(ctx, U); letra(U);
    const lista = [{id: 'otra', x: r.x + w2 + g, y: y1, w: w1, h: r.h, s: pc ? 'Otra vez (R)' : 'Otra vez', tono: 'vivo', c: '#fff6d8'}, {id: 'volver', x: r.x, y: y1, w: w2, h: r.h, s: 'A la Plaza', tono: 'oscuro', c: CR.txt}];
    for (const b of lista) { pz.placa(b.tono, b.x, b.y, Math.round(b.w / U), Math.round(b.h / U)); letra(U); sombrea(b.s, Math.round(b.x + (b.w - ctx.measureText(b.s).width) / 2), Math.round(b.y + b.h / 2 + 4 * U), b.c, Math.max(1, U >> 1)); }
    botones = t > ESPERA ? lista : [];
  }
  // x, y en píxeles del lienzo. Devuelve 'otra', 'volver' o null
  const en = (z, x, y1, m = 0) => x >= z.x - m && x <= z.x + z.w + m && y1 >= z.y - m && y1 <= z.y + z.h + m;
  function toca(x, y1) { const m = 4 * (M?.U || 1), b = botones.find((z) => en(z, x, y1, 0)) || botones.find((z) => en(z, x, y1, m)); if (b) return b.id; const z = zonas.find((q) => en(q, x, y1)); sel = z && z.i !== sel ? z.i : -1; return null; }
  function pasa(x, y1) { const z = zonas.find((q) => en(q, x, y1)); sel = z ? z.i : -1; }
  const tecla = (k) => (!botones.length ? null : k === 'r' || k === 'enter' ? 'otra' : k === 'escape' ? 'volver' : null);
  return {abre, cierra, pinta: pintaPantalla, toca, pasa, tecla, abierta: () => !!D, zonas: () => ({botones, zonas})};
}
export const ESPERA = 520; // los botones recién responden aquí: quien venía apretando no se salta la pantalla
