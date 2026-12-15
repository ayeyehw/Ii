// Lo que se ve de lejos y lo que se esconde cerca, sin flechas ni avisos en la pantalla:
//  - un rayo de luz sube de cada santuario listo para rezar y de cada obelisco que sigue dormido. Como sube hacia el
//    cielo, se ve aunque la piedra quede fuera de la vista (más abajo). Se apaga cuando llegas, o cuando ya lo usaste.
//  - de cada campamento sale una columna de humo: tiene su fogata, un tronco para sentarse y una carpa.
//  - sobre cada fragmento sin leer dan vueltas unos cuervos, con su sombra en el suelo. De noche o con lluvia no vuelan.
//  - secretos chicos cada pocos pasos: una piedra con cara que se hace la dormida, un círculo de flores con una
//    distinta y una seta que se esconde cuando te acercas (hay que quedarse quieto encima hasta que se asome).
//    Cada uno suelta una hojita que se guarda en este teléfono.
// Todo sale de semillas fijas: todos ven los mismos secretos en el mismo lugar.
import * as T from './plaza-tierras.mjs';
import * as M from './plaza-maps.mjs';
import * as VIDA from './plaza-vida.js?v=2';

const mezcla = (a, b) => { let h = (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const lejos = (me, x, y) => (me ? Math.hypot(me.x - x, me.y - y) : 9999);
const pisable = (x, y) => (M.walkable ? M.walkable('tierras', x, y) : true);
const oir = (k, x, y) => { for (const f of VIDA.oidos) try { f(k, x, y); } catch {} };

// ---------- pixeles ----------
const PAL = {
  fuego: {r: '#d8431c', y: '#ff9a2e', W: '#ffe6a0'},
  hoguera: {o: '#241a22', p: '#6e6a80', q: '#9e99b8', d: '#3a3648', l: '#5a3a22', m: '#8a5a34', n: '#c99a6a', a: '#2a2228', c: '#6a2a1a'},
  tronco: {o: '#241a16', l: '#5a3a22', m: '#8a5a34', n: '#c99a6a', r: '#e8c890'},
  tienda: {o: '#3a2c1e', b: '#c8b48a', h: '#ecdfb8', d: '#9a8458', e: '#7a6440', f: '#7a6440', k: '#1e161a'},
  hojita: {o: '#2a2030', b: '#eadcb4', s: '#c4b088', e: '#2a2030', l: '#3f943e', L: '#84d85a', k: '#f0a0a0'},
  hoja: {l: '#3f943e', L: '#84d85a', w: '#d8f8a8'},
  ave: {o: '#1d1426'},
  num: {w: '#fff3c8', o: '#2a2030'},
};
const SPR = {
  // la llama: tres cuadros que se mecen
  fuego0: ['...r...', '...r...', '..rr...', '..ryr..', '.rryr..', '.ryyyr.', '.ryWyr.', 'rryWWyr', 'ryyWWyr', '.ryyyr.'],
  fuego1: ['....r..', '...rr..', '...ryr.', '..ryr..', '..ryyr.', '.ryyyr.', '.ryWyr.', '.ryWWyr', 'ryyWWyr', '.ryyyr.'],
  fuego2: ['..r....', '..rr...', '.ryr...', '..ryr..', '.ryyr..', '.ryyyr.', '.ryWyr.', 'ryWWyr.', 'ryWWyyr', '.ryyyr.'],
  // el anillo de piedras con los leños cruzados y la ceniza
  hoguera: ['...oo.oooo.oo...', '..opqoqqqpoqpo..', '.opqdaaaaaaadqpo', 'opqdalmmmmlaadqo', 'opdaanmmmmnaadpo', '.opdclmmmmlcdpo.', '..oppoaaaaoppo..', '...oo.oooo.oo...'],
  tronco: ['.oooooooooooooo.', 'onrrmmmmmmmmlmno', 'onrnmlmmmmlmmlno', 'onrrmmmlmmmmmlno', '.oooooooooooooo.'],
  tienda: ['...............o...............', '..............ofo..............', '..............ofo..............', '.............ohfeo.............', '............ohhfdeo............', '...........ohhbfddeo...........', '...........ohhbfddeo...........', '..........ohhbbfdddeo..........', '.........ohhbbbfddddeo.........', '.........ohhbbbfddddeo.........', '........ohhbbbbfdddddeo........', '.......ohhbbbbbfddddddeo.......', '......ohhbbbbfkkkfdddddeo......', '......ohhbbbbfkkkfdddddeo......', '.....ohhbbbbfkkkkkfdddddeo.....', '....ohhbbbbbfkkkkkfddddddeo....', '....ohhbbbbfkkkkkkkfdddddeo....', '...ohhbbbbbfkkkkkkkfddddddeo...', '..ohhbbbbbfkkkkkkkkkfddddddeo..', '.ohhbbbbbbfkkkkkkkkkfdddddddeo.', '.ohhbbbbbbfkkkkkkkkkfdddddddeo.', 'ooooooooooooooooooooooooooooooo'],
  hojita: ['....L..', '...LlL.', '..LlL..', '.ooooo.', 'obbbbbo', 'obebebo', 'obkbkbo', '.osssso', '..o.o..'],
  hojitaSalta: ['...L...', '..LlL..', '...lL..', '.ooooo.', 'obbbbbo', 'obebebo', 'obkbkbo', 'oossso.', 'o....o.'],
  hoja: ['...LL', '..LwL', '.LLL.', 'LlL..', 'l....'],
  aveGira: ['oo.....oo', '.ooo.ooo.', '...ooo...', '....o....'],
  aveAleta: ['...o.o...', '..oo.oo..', '...ooo...', '....o....'],
};
// cifras de 3x5 para el contador de hojitas
const CIFRAS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
const hechos = new Map();
function dibujo(nombre, quien, pal = PAL[quien]) {
  const key = nombre + '|' + quien; let c = hechos.get(key);
  if (c) return c;
  const filas = SPR[nombre];
  c = document.createElement('canvas'); c.width = Math.max(...filas.map((f) => f.length)); c.height = filas.length;
  const g = c.getContext('2d');
  filas.forEach((fila, y) => { for (let x = 0; x < fila.length; x++) { const k = fila[x]; if (k !== '.' && pal[k]) { g.fillStyle = pal[k]; g.fillRect(x, y, 1, 1); } } });
  hechos.set(key, c);
  return c;
}
// (x, y) es el suelo bajo el dibujo; s < 0 lo da vuelta
function pinta(ctx, nombre, quien, x, y, s = 1, pal) {
  const c = dibujo(nombre, quien, pal);
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (s < 0) ctx.scale(-1, 1);
  ctx.drawImage(c, -Math.floor(c.width / 2), -c.height); ctx.restore();
}
function sombra(ctx, x, y, rx, a = 0.16) {
  if (a <= 0) return;
  x = Math.round(x); y = Math.round(y); rx = Math.round(rx);
  ctx.fillStyle = `rgba(9,8,16,${a})`; ctx.fillRect(x - rx + 1, y - 1, rx * 2 - 1, 1); ctx.fillRect(x - rx, y, rx * 2 + 1, 1); ctx.fillRect(x - rx + 1, y + 1, rx * 2 - 1, 1);
}
// un óvalo de pixeles (sin bordes borrosos), lleno o solo el contorno
function ovalo(ctx, x, y, rx, ry, lleno = true) {
  x = Math.round(x); y = Math.round(y);
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / ((ry + 0.5) * (ry + 0.5)))));
    if (lleno) ctx.fillRect(x - w, y + j, w * 2 + 1, 1);
    else { ctx.fillRect(x - w, y + j, 1, 1); ctx.fillRect(x + w, y + j, 1, 1); if (Math.abs(j) === ry) ctx.fillRect(x - w, y + j, w * 2 + 1, 1); }
  }
}
function numero(ctx, n, x, y) { // cifras con borde, x es el borde izquierdo y y la base
  const s = String(n), w = s.length * 4 - 1;
  ctx.fillStyle = PAL.num.o;
  for (let i = 0; i < s.length; i++) { const f = CIFRAS[+s[i]]; for (let p = 0; p < 15; p++) if (f[p] === '1') ctx.fillRect(x + i * 4 + (p % 3) - 1, y - 5 + Math.floor(p / 3) - 1, 3, 3); }
  ctx.fillStyle = PAL.num.w;
  for (let i = 0; i < s.length; i++) { const f = CIFRAS[+s[i]]; for (let p = 0; p < 15; p++) if (f[p] === '1') ctx.fillRect(x + i * 4 + (p % 3), y - 5 + Math.floor(p / 3), 1, 1); }
  return w;
}

// ---------- lo que se ve de lejos ----------
let estadoTierras = {};
const ALTO = 560; // lo que sube el rayo
function fuentesDeLuz() {
  const l = [], ahora = Date.now();
  for (const [i, s] of (T.SANTUARIOS || []).entries()) if (!(estadoTierras.santuEn?.[i] > ahora)) l.push({x: s.x, base: s.y - 28, pie: s.y, col: rgb(T.BENDICIONES_MUNDO?.[s.bend]?.color || '#ffe6a0'), sem: 11 + i * 7});
  for (const o of T.OBELISCOS || []) if (!estadoTierras.obel?.includes(o.id)) l.push({x: o.x, base: o.y - 38, pie: o.y, col: [130, 205, 255], sem: 31 + o.id * 5});
  return l;
}
function rayo(ctx, r, vista, a, ahora, me, modo) {
  const [vx, vy, vw, vh] = vista, x = Math.round(r.x), base = Math.round(r.base);
  if (x < vx - 8 || x > vx + vw + 8 || base - ALTO > vy + vh || base < vy - 4) return;
  const claro = r.col.map((c) => Math.round(c + (255 - c) * 0.35)), blanco = r.col.map((c) => Math.round(c + (255 - c) * 0.75));
  const y0 = Math.max(base - ALTO, Math.floor(vy / 4) * 4 - 4), y1 = Math.min(base, vy + vh + 4);
  // la columna va en franjas de 4 px: más fuerte abajo, se pierde arriba; por dentro suben pulsos de luz, como si respirara
  for (let y = y0; y < y1; y += 4) {
    const k = (base - y) / ALTO, ola = Math.max(0, Math.sin((y + ahora / 9) / 26 + r.sem)) ** 3, f = a * Math.pow(1 - k, 1.5) * (0.8 + 0.35 * ola);
    ctx.fillStyle = rgba(r.col, 0.08 * f); ctx.fillRect(x - 7, y, 15, 4);
    ctx.fillStyle = rgba(r.col, 0.14 * f); ctx.fillRect(x - 4, y, 9, 4);
    ctx.fillStyle = rgba(r.col, 0.2 * f); ctx.fillRect(x - 2, y, 5, 4);
    ctx.globalCompositeOperation = 'source-over'; // el centro se pinta encima, así conserva su color sobre el pasto claro
    ctx.fillStyle = rgba(claro, 0.32 * f); ctx.fillRect(x - 1, y, 3, 4);
    ctx.fillStyle = rgba(blanco, 0.5 * f); ctx.fillRect(x, y, 1, 4);
    ctx.globalCompositeOperation = modo;
  }
  // al pie la luz se junta: un brillo más ancho que se va afinando hacia arriba
  for (let j = 0; j < 24; j += 2) {
    const y = base - j; if (y < vy - 2 || y > vy + vh + 2) continue;
    const w = Math.round(6 - j / 5), f = a * (1 - j / 24) * (0.85 + 0.15 * Math.sin(ahora / 300 + r.sem));
    ctx.fillStyle = rgba(claro, 0.14 * f); ctx.fillRect(x - w, y, w * 2 + 1, 2);
  }
  // destellos que suben por el centro
  for (let i = 0; i < 4; i++) {
    const k = ((ahora / 6400 + i / 4 + r.sem * 0.13) % 1), y = Math.round(base - k * ALTO), f = a * Math.pow(1 - k, 1.3);
    if (y < vy - 10 || y > vy + vh + 10) continue;
    ctx.fillStyle = rgba(blanco, 0.5 * f); ctx.fillRect(x - 1, y - 3, 3, 7); ctx.fillStyle = rgba([255, 255, 255], 0.6 * f); ctx.fillRect(x, y - 6, 1, 13);
  }
  for (let i = 0; i < 9; i++) {
    const h = mezcla(r.sem, i + 3), k = ((ahora / (3800 + (h % 1600)) + (h % 997) / 997) % 1), y = Math.round(base + 6 - k * 150);
    const mx = Math.round(x + ((h >>> 10) % 15) - 7 + Math.sin(ahora / 700 + i) * 1.5), f = a * Math.min(1, k * 5) * (1 - k);
    if (y < vy - 4 || y > vy + vh + 4) continue;
    ctx.fillStyle = rgba(blanco, 0.85 * f); ctx.fillRect(mx, y, 1, 1);
  }
  // al pie, un anillo que se abre despacio (solo se ve si estás cerca de la piedra)
  const d = lejos(me, r.x, r.pie);
  if (d < 320) {
    const k = (ahora / 2200 + r.sem * 0.1) % 1, f = a * (1 - k) * Math.min(1, (320 - d) / 120);
    ctx.fillStyle = rgba(blanco, 0.45 * f); ovalo(ctx, r.x, r.pie + 1, Math.round(5 + 9 * k), Math.round(2 + 3 * k), false);
  }
}

// ---------- campamentos ----------
let campos = null;
function campamentos() {
  if (campos) return campos;
  const fuegos = (T.MAPA_TIERRAS?.objects || []).filter(([k]) => /fogata|hoguera|campamento/i.test(k));
  campos = (T.SITIOS || CAMPOS_EXTRA).filter((s) => s.tipo === 'campamento' && !fuegos.some(([, x, y]) => Math.hypot(x - s.x, y - s.y) < (s.r || 90)))
    .map((s, i) => ({id: s.id, x: Math.round(s.x), y: Math.round(s.y), sem: 101 + i * 17}));
  return campos;
}
const CAMPOS_EXTRA = []; // el mapa viejo (sin sitios) no tiene campamentos
function dibujarFogata(ctx, c, ahora, noche) {
  const {x, y} = c;
  sombra(ctx, x - 20, y + 13, 8, 0.18); pinta(ctx, 'tronco', 'tronco', x - 20, y + 13); // el tronco para sentarse
  pinta(ctx, 'hoguera', 'hoguera', x, y + 4);
  const fr = Math.floor(ahora / 140 + c.sem) % 3;
  pinta(ctx, 'fuego' + fr, 'fuego', x, y - 1);
  // chispas que saltan y se apagan
  for (let i = 0; i < 6; i++) {
    const h = mezcla(c.sem, i), k = ((ahora / (900 + (h % 700)) + (h % 991) / 991) % 1), sx = Math.round(x + ((h >>> 9) % 9) - 4 + Math.sin(ahora / 300 + i) * 2 * k), sy = Math.round(y - 8 - k * 22);
    if (k > 0.85) continue;
    ctx.fillStyle = k < 0.4 ? '#ffe6a0' : k < 0.7 ? '#ff9a2e' : '#d8431c'; ctx.fillRect(sx, sy, 1, 1);
  }
  if (noche > 0.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,140,60,${0.12 * noche})`; ovalo(ctx, x, y + 2, 16, 6); ctx.restore(); } // el suelo alumbrado
}
const BOLAS = new Map();
function bola(r, tono) { // una bocanada de humo redonda, con el lado de arriba más claro
  const key = r + tono; let c = BOLAS.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = r * 2 + 1; const g = c.getContext('2d'), [base, luz] = tono.split('|');
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) { g.fillStyle = i + j < -r * 0.5 ? luz : base; g.fillRect(i + r, j + r, 1, 1); }
  BOLAS.set(key, c); return c;
}
const HUMO = 260, BOCANADAS = 44, BOCANADA_MS = 9000;
function humo(ctx, c, vista, ahora, noche) {
  const [vx, vy, vw, vh] = vista;
  if (c.x < vx - 140 || c.x > vx + vw + 140 || c.y - HUMO > vy + vh || c.y < vy - 10) return;
  const viento = 0.55 + 0.45 * Math.sin(ahora / 23000 + c.sem), tono = noche > 0.5 ? '#2e2a38|#423e4e' : '#8a8494|#b6b0be', fuerte = noche > 0.5 ? 0.22 : 0.34;
  for (let i = BOCANADAS - 1; i >= 0; i--) { // muchas bocanadas que se pisan: de cerca es una cinta delgada, arriba se abre y se dobla con el viento
    const k = ((ahora + i * BOCANADA_MS / BOCANADAS) % BOCANADA_MS) / BOCANADA_MS, h = mezcla(c.sem, i);
    const y = c.y - 12 - k * HUMO + ((h >>> 7) % 5) - 2, x = c.x + viento * Math.pow(k, 1.7) * 110 + Math.sin(k * 9 + i * 0.7) * (1 + k * 6) + (((h >>> 3) % 9) - 4) * (0.3 + k);
    const r = Math.max(1, Math.round(1 + k * 9 + (h % 3) - 1)), a = fuerte * Math.min(1, k * 9) * Math.pow(1 - k, 1.25);
    if (a <= 0.01 || y + r < vy || y - r > vy + vh) continue;
    ctx.globalAlpha = a; const b = bola(r, tono); ctx.drawImage(b, Math.round(x - r), Math.round(y - r));
  }
  ctx.globalAlpha = 1;
}

// ---------- cuervos sobre los fragmentos sin leer ----------
function cuervos(ctx, vista, ahora, noche, me) {
  if (noche > 0.55) return;
  const [vx, vy, vw, vh] = vista, leidos = estadoTierras.leidos;
  for (const f of T.FRAGMENTOS_TIERRAS || []) {
    if (leidos?.has(f.id) || f.x < vx - 90 || f.x > vx + vw + 90 || f.y < vy - 20 || f.y - 110 > vy + vh) continue;
    const z = T.zonaDe(f.x, f.y).k; if (VIDA.climaEn(ahora, z).f > 0.5) continue;
    const d = lejos(me, f.x, f.y), sube = Math.max(0, 1 - d / 70) * 40, luz = 1 - noche / 0.55; // cuando llegas, suben un poco más
    for (let i = 0; i < 3; i++) {
      const vuelta = 5200 + i * 900, ang = (ahora / vuelta) * Math.PI * 2 * (i % 2 ? -1 : 1) + i * 2.1 + f.id, rad = 20 + i * 7;
      const gx = f.x + Math.cos(ang) * rad, gy = f.y + Math.sin(ang) * rad * 0.5, alt = 54 + i * 10 + sube + Math.sin(ahora / 900 + i) * 3;
      sombra(ctx, gx, gy, 3, 0.1 * luz);
      ctx.globalAlpha = luz;
      const aleta = (ahora / 140 + i * 5) % 40 < 6; // casi siempre planean, a veces dan un aletazo
      pinta(ctx, aleta ? 'aveAleta' : 'aveGira', 'ave', gx, gy - alt, Math.cos(ang) * (i % 2 ? -1 : 1) > 0 ? 1 : -1);
      ctx.globalAlpha = 1;
    }
  }
}

// ---------- secretos chicos ----------
const CELDA = 120, CHANCE = 0.42;
const QUE = { // qué secretos hay en cada bioma
  afueras: [['piedra', 0.4], ['flores', 0.45], ['seta', 0.15]],
  pradera: [['piedra', 0.35], ['flores', 0.4], ['seta', 0.25]],
  bruma: [['seta', 0.5], ['piedra', 0.3], ['flores', 0.2]],
  ruinas: [['piedra', 0.5], ['flores', 0.3], ['seta', 0.2]],
  cementerio: [['flores', 0.5], ['seta', 0.25], ['piedra', 0.25]],
  quemada: [['piedra', 0.7], ['seta', 0.3]],
};
const PIEDRA = { // o borde, b cuerpo, h luz, d sombra, m musgo, c grieta
  pradera: {o: '#2c2a3a', b: '#8fa3b8', h: '#c8d8e6', d: '#5e7088', m: '#6fa84a'},
  bruma: {o: '#1c2620', b: '#6f8a7a', h: '#a8c4a0', d: '#3e5448', m: '#4f8a3e'},
  ruinas: {o: '#3a2c1e', b: '#c9b98a', h: '#eadcaa', d: '#8c7a52', m: '#7a8a4a'},
  cementerio: {o: '#2a2836', b: '#d8d4e0', h: '#ffffff', d: '#9a96aa', m: '#9a96aa'},
  quemada: {o: '#0c060c', b: '#2a2230', h: '#6a5a8a', d: '#140e18', c: '#ff7a2a'},
};
SPR.piedra = ['....oooo...', '..oommhboo.', '.ommhbbbddo', 'ohbbbbbbbdo', 'obbbbbbbbdo', 'obbbbbbbddo', 'oddbbbbdddo', '.ooooooooo.'];
SPR.piedraQ = ['....oooo...', '..oohhcboo.', '.ohhbbcbddo', 'ohbbbcbbbdo', 'obbbbcbbbdo', 'obbbcbbbddo', 'oddbbcbdddo', '.ooooooooo.'];
const SETA = { // c sombrero, h pintas, s pie
  pradera: {o: '#2a1a1e', c: '#d8463a', h: '#fff4e0', s: '#eadcc4', d: '#9a2a24'},
  bruma: {o: '#10201e', c: '#3fb0a0', h: '#c8fff0', s: '#d8e4d0', d: '#1e6e64'},
  ruinas: {o: '#2a1a12', c: '#b07a48', h: '#f2d8a8', s: '#eadcc4', d: '#7a4e2c'},
  cementerio: {o: '#1e1628', c: '#a08ac8', h: '#f0e8ff', s: '#e0dcea', d: '#6a568e'},
  quemada: {o: '#0c060c', c: '#5a4a52', h: '#ff9a3a', s: '#a8988c', d: '#3a2c34'},
};
SPR.seta = ['..ooo..', '.ochco.', 'occccho', 'ohccccd', 'odddddo', '.oooso.', '..oso..', '..oso..', '..ooo..'];
const FLOR = { // el color de todas y el de la distinta
  pradera: ['#f7d24a', '#e86aa0'], afueras: ['#f7d24a', '#e86aa0'],
  bruma: ['#a8d0ff', '#c68aff'], ruinas: ['#f09a3a', '#f4f0e8'],
  cementerio: ['#f0ecf4', '#d8463a'],
};
const bioma = (z) => (z === 'afueras' ? 'pradera' : z);
let lugaresCerca = null, objetosEn = null;
function apartado(x, y, m) { // lejos de caminos, piedras importantes y adornos del mapa
  if (!lugaresCerca) {
    lugaresCerca = [...(T.OBELISCOS || []), ...(T.SANTUARIOS || []), ...(T.DUNGEONS || []), ...(T.FRAGMENTOS_TIERRAS || [])].map((o) => [o.x, o.y, 44]);
    for (const s of T.SITIOS || []) lugaresCerca.push([s.x, s.y, (s.r || 60) + 10]);
    for (const l of T.LUGARES || []) lugaresCerca.push([l.x, l.y, 50]);
    objetosEn = new Map();
    for (const [k, ox, oy] of T.MAPA_TIERRAS?.objects || []) { const key = Math.floor(ox / 32) + ',' + Math.floor(oy / 32); if (!objetosEn.has(key)) objetosEn.set(key, []); objetosEn.get(key).push([ox, oy, k]); }
  }
  if (T.enCamino?.(x, y, 8)) return false;
  for (const [lx, ly, r] of lugaresCerca) if (Math.hypot(lx - x, ly - y) < r) return false;
  for (let j = Math.floor((y - m) / 32); j <= Math.floor((y + m) / 32); j++) for (let i = Math.floor((x - m) / 32); i <= Math.floor((x + m) / 32); i++)
    for (const [ox, oy] of objetosEn.get(i + ',' + j) || []) if (Math.abs(ox - x) < m && Math.abs(oy - y) < m * 0.8) return false;
  return true;
}
// bajo la copa del Árbol Viejo no se esconde nada: no se vería
let VIEJO;
const bajoArbol = (x, y) => { if (VIEJO === undefined) { const o = M.MAPS?.tierras?.objects?.find((o) => o[0] === 'arbolViejo'); VIEJO = o ? {x: o[1], y: o[2]} : null; } return !!VIEJO && Math.abs(x - VIEJO.x) < 84 && y > VIEJO.y - 172 && y < VIEJO.y + 14; };
let hallados = null;
function encontrados() { if (!hallados) { try { hallados = new Set(JSON.parse(localStorage.getItem('pz-hojitas') || '[]')); } catch { hallados = new Set(); } } return hallados; }
function guardar(key) { encontrados().add(key); try { localStorage.setItem('pz-hojitas', JSON.stringify([...hallados])); } catch {} }
export const hojitas = () => encontrados().size;
const secretos = new Map();
function secreto(cx, cy) {
  const key = cx + ',' + cy; if (secretos.has(key)) return secretos.get(key);
  let s = null;
  const h0 = mezcla(cx * 31 + 7, cy * 17 + 3);
  if (((h0 >>> 20) % 1000) / 1000 < CHANCE) for (let intento = 0; intento < 3 && !s; intento++) { // si el primer lugar no sirve, prueba otro de la misma celda
    const h = intento ? mezcla(h0, intento) : h0, x = cx * CELDA + 20 + h % (CELDA - 40), y = cy * CELDA + 20 + (h >>> 8) % (CELDA - 40);
    if (x < 40 || y < 40 || x > (T.TW || 3200) - 40 || y > (T.TH || 2400) - 40) continue;
    const z = T.zonaDe(x, y).k, lista = QUE[z];
    let r = ((h >>> 12) % 1000) / 1000, k = null;
    if (lista) for (const [kk, p] of lista) { if (r < p) { k = kk; break; } r -= p; }
    const m = k === 'flores' ? 14 : 10;
    if (k && !bajoArbol(x, y) && pisable(x, y) && pisable(x - m, y) && pisable(x + m, y) && pisable(x, y - 6) && pisable(x, y + 6) && apartado(x, y, m + 4)) {
      s = {key: 'h' + key, k, x, y, z: bioma(z), h};
      if (encontrados().has(s.key)) s.listo = 1; // ya lo encontraste antes
    }
  }
  secretos.set(key, s);
  return s;
}
const saltos = []; // las hojitas que acaban de salir
function hallar(s, ahora, me) {
  s.listo = ahora; guardar(s.key);
  const n = hojitas();
  saltos.push({x: s.k === 'flores' ? s.fx : s.x, y: s.k === 'flores' ? s.fy : s.y, at: ahora, n, s: me && me.x > s.x ? -1 : 1});
  oir('hojita', s.x, s.y);
}
function florAt(s, i) { // las siete flores en ronda, un poco torcidas
  const a = (i / 7) * Math.PI * 2 + (s.h % 100) / 100, h = mezcla(s.h, i);
  return [Math.round(s.x + Math.cos(a) * 10 + ((h % 3) - 1)), Math.round(s.y + Math.sin(a) * 5 + (((h >>> 4) % 3) - 1))];
}
function flor(ctx, x, y, col, ahora, i, salto = 0) {
  const mece = Math.sin(ahora / 900 + i * 1.7) > 0.6 ? 1 : 0; y -= salto;
  ctx.fillStyle = '#3e7a34'; ctx.fillRect(x, y - 2, 1, 3); ctx.fillStyle = '#5aa040'; ctx.fillRect(x + 1, y - 1, 1, 1);
  ctx.fillStyle = '#20201c'; ctx.fillRect(x - 1 + mece, y - 6, 3, 1); ctx.fillRect(x - 2 + mece, y - 5, 5, 1); ctx.fillRect(x - 1 + mece, y - 3, 3, 1); ctx.fillRect(x - 2 + mece, y - 4, 1, 1); ctx.fillRect(x + 2 + mece, y - 4, 1, 1);
  ctx.fillStyle = col; ctx.fillRect(x - 1 + mece, y - 5, 3, 1); ctx.fillRect(x - 1 + mece, y - 4, 1, 1); ctx.fillRect(x + 1 + mece, y - 4, 1, 1);
  ctx.fillStyle = '#ffe27a'; ctx.fillRect(x + mece, y - 4, 1, 1);
}
function brillito(ctx, x, y, ahora, sem) { // de vez en cuando algo destella, para quien se fija
  const k = (ahora + sem * 977) % 5200; if (k > 260) return;
  const f = k < 130 ? 1 : 0.5; ctx.fillStyle = `rgba(255,255,240,${f})`; ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
}
function dibujarSecreto(ctx, s, ahora, me) {
  const d = lejos(me, s.x, s.y);
  if (s.k === 'piedra') {
    const pal = PIEDRA[s.z] || PIEDRA.pradera, q = s.z === 'quemada';
    if (s.listo) { // se corrió para un lado: queda el hoyito donde estaba
      const k = Math.min(1, (ahora - s.listo) / 450), dx = Math.round((s.huye || 1) * 10 * (1 - Math.pow(1 - k, 3)));
      ctx.fillStyle = 'rgba(20,14,18,0.55)'; ovalo(ctx, s.x, s.y - 1, 3, 1); ctx.fillStyle = 'rgba(20,14,18,0.25)'; ovalo(ctx, s.x, s.y - 1, 4, 2);
      sombra(ctx, s.x + dx, s.y, 5, 0.2); pinta(ctx, q ? 'piedraQ' : 'piedra', 'p' + s.z, s.x + dx, s.y - (k < 1 ? Math.round(Math.sin(k * Math.PI) * 3) : 0), 1, pal);
      return;
    }
    if (d < 13 && me) { s.huye = me.x > s.x ? -1 : 1; hallar(s, ahora, me); return; }
    sombra(ctx, s.x, s.y, 5, 0.2);
    const tiembla = d < 40 && (ahora / 110) % 9 < 1 ? 1 : 0; // cuando te acercas se pone nerviosa
    pinta(ctx, q ? 'piedraQ' : 'piedra', 'p' + s.z, s.x + tiembla, s.y, 1, pal);
    const ex = s.x + tiembla, ey = s.y - 4; ctx.fillStyle = pal.o;
    if (d < 40) { ctx.fillRect(ex - 3, ey, 1, 1); ctx.fillRect(ex + 1, ey - 1, 2, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(ex + 1, ey, 1, 1); ctx.fillStyle = pal.o; ctx.fillRect(ex + 2, ey, 1, 1); } // un ojo cerrado y el otro espiando
    else { ctx.fillRect(ex - 3, ey, 2, 1); ctx.fillRect(ex + 1, ey, 2, 1); } // se hace la dormida
    if (q) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,110,40,${0.25 + 0.2 * Math.sin(ahora / 500 + s.h)})`; ctx.fillRect(s.x - 1, s.y - 6, 2, 5); ctx.restore(); }
    brillito(ctx, s.x + 3, s.y - 7, ahora, s.h);
  } else if (s.k === 'flores') {
    const [col, otra] = FLOR[s.z] || FLOR.pradera, odd = s.h % 7;
    if (s.fx == null) [s.fx, s.fy] = florAt(s, odd);
    const baila = s.listo ? Math.max(0, 1 - (ahora - s.listo) / 700) : 0;
    const orden = [...Array(7).keys()].sort((a, b) => florAt(s, a)[1] - florAt(s, b)[1]);
    for (const i of orden) {
      const [x, y] = florAt(s, i), salto = baila ? Math.round(Math.abs(Math.sin((ahora - s.listo) / 90 + i)) * 3 * baila) : 0;
      flor(ctx, x, y, i === odd && !s.listo ? otra : col, ahora, i, salto);
    }
    if (!s.listo) {
      if (me && Math.hypot(me.x - s.fx, me.y - s.fy) < 7) { hallar(s, ahora, me); return; }
      brillito(ctx, s.fx + 2, s.fy - 7, ahora, s.h);
    }
  } else if (s.k === 'seta') {
    const pal = SETA[s.z] || SETA.pradera, cerca = d < 44;
    if (s.listo) { // se fue con la hojita: queda la tierra removida
      ctx.fillStyle = 'rgba(40,26,20,0.5)'; ovalo(ctx, s.x, s.y - 1, 3, 1); ctx.fillStyle = 'rgba(40,26,20,0.3)'; ctx.fillRect(s.x - 4, s.y - 1, 1, 1); ctx.fillRect(s.x + 4, s.y, 1, 1);
      return;
    }
    if (cerca && !s.oculta) { s.oculta = true; s.cambio = ahora; oir('seta', s.x, s.y); }
    else if (!cerca && s.oculta && ahora - s.cambio > 1800) { s.oculta = false; s.cambio = ahora; }
    let alto = 1; // 1 afuera, 0 escondida
    if (s.oculta) {
      const k = ahora - s.cambio, fase = k % 3400;
      alto = k < 160 ? 1 - k / 160 : fase > 2400 && fase < 3200 ? Math.sin(((fase - 2400) / 800) * Math.PI) * 0.7 : 0; // se asoma de a ratitos
      if (fase > 2400 && k > 600 && alto > 0.35 && me && d < 11) { hallar(s, ahora, me); return; } // solo la pillas cuando se asoma
    } else if (s.cambio && ahora - s.cambio < 240) alto = (ahora - s.cambio) / 240;
    const hh = Math.round(9 * alto);
    ctx.fillStyle = 'rgba(40,26,20,0.45)'; ovalo(ctx, s.x, s.y, 4, 1); // el montoncito de tierra
    if (hh > 0) {
      const c = dibujo('seta', 's' + s.z, pal);
      sombra(ctx, s.x, s.y, 3, 0.18);
      ctx.drawImage(c, 0, 0, c.width, hh, Math.round(s.x - 3), Math.round(s.y - hh), c.width, hh);
    }
    if (hh < 4) { // los ojitos que miran desde el hoyo
      const parpa = (ahora + s.h) % 2600 < 120;
      ctx.fillStyle = pal.o; ctx.fillRect(s.x - 3, s.y - 2, 2, 2); ctx.fillRect(s.x + 1, s.y - 2, 2, 2);
      if (!parpa) { ctx.fillStyle = '#ffffff'; ctx.fillRect(s.x - 2, s.y - 2, 1, 1); ctx.fillRect(s.x + 2, s.y - 2, 1, 1); }
    }
    if (!s.oculta) brillito(ctx, s.x + 2, s.y - 9, ahora, s.h);
  }
}
function dibujarSaltos(ctx, ahora) {
  for (let i = saltos.length - 1; i >= 0; i--) {
    const p = saltos[i], e = ahora - p.at; if (e > 2600) { saltos.splice(i, 1); continue; }
    const sube = e < 420 ? Math.sin((e / 420) * Math.PI * 0.5) * 16 : 16 + Math.sin(e / 160) * 1, se = e > 2150 ? (e - 2150) / 450 : 0;
    const x = Math.round(p.x), y = Math.round(p.y - sube);
    if (se < 1) {
      ctx.globalAlpha = 1 - se;
      sombra(ctx, p.x, p.y, 3, 0.15 * (1 - se));
      pinta(ctx, e < 420 || (e > 900 && e < 1150) ? 'hojitaSalta' : 'hojita', 'hojita', x, y, e % 1200 < 600 ? p.s : -p.s); // salta y saluda
      if (e > 380) { const w = 6 + String(p.n).length * 4; pinta(ctx, 'hoja', 'hoja', x - Math.floor(w / 2) + 2, y - 13); numero(ctx, p.n, x - Math.floor(w / 2) + 6, y - 13); }
      ctx.globalAlpha = 1;
    }
    if (e > 2000) { // se va en chispitas
      const k = (e - 2000) / 600;
      for (let j = 0; j < 8; j++) { const a = j * 0.785 + p.at, r = 3 + k * 10; ctx.fillStyle = `rgba(210,255,160,${1 - k})`; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 5 + Math.sin(a) * r * 0.7 - k * 4), 1, 1); }
    }
    if (e < 300) { const k = e / 300; ctx.fillStyle = `rgba(255,250,210,${1 - k})`; ovalo(ctx, p.x, p.y - 2, Math.round(2 + k * 8), Math.round(1 + k * 3), false); } // el ¡puf! al salir
  }
}

// ---------- el susurro: cerca de un secreto que no has encontrado, se oyen hojas y cae una ----------
let cercano = null, proxSusurro = 0;
const revuelo = [];
function susurro(ctx, ahora) {
  if (cercano && !cercano.s.listo && cercano.d < 70 && cercano.d > 16 && ahora > proxSusurro) {
    const s = cercano.s; proxSusurro = ahora + 4200 + (mezcla(ahora | 0, 3) % 3000);
    oir('susurro', s.x, s.y); revuelo.push({at: ahora, x: s.x + ((s.h >>> 3) % 9) - 4, y: s.y - 22, s: s.h & 1 ? 1 : -1, suelo: s.y + 2});
  }
  for (let i = revuelo.length - 1; i >= 0; i--) { // una hoja que baja dando vueltas hasta el suelo, justo donde está el secreto
    const r = revuelo[i], e = (ahora - r.at) / 1000, y = Math.min(r.suelo, r.y + e * 11), quieta = y >= r.suelo ? (ahora - r.at) - (r.suelo - r.y) / 11 * 1000 : 0;
    if (quieta > 900) { revuelo.splice(i, 1); continue; }
    ctx.save(); ctx.globalAlpha *= Math.min(1, e * 4) * (1 - quieta / 900);
    pinta(ctx, 'hoja', 'hoja', Math.round(r.x + Math.sin(e * 3) * 4 * r.s), Math.round(y) + 4, Math.sin(e * 3) > 0 ? r.s : -r.s);
    ctx.restore();
  }
}

// ---------- lo que llama plaza-tierras.js ----------
// Lo que va ordenado por profundidad con lo demás: fogatas y secretos.
export function objetos(lista, vista, t, ctx, estado, me) {
  estadoTierras = estado || {};
  const [vx, vy, vw, vh] = vista, ahora = Date.now(), noche = T.esNoche?.(ahora) ? 1 : 0;
  for (const c of campamentos()) if (c.x > vx - 50 && c.x < vx + vw + 50 && c.y > vy - 30 && c.y < vy + vh + 40) {
    lista.push({y: c.y, fn: () => dibujarFogata(ctx, c, ahora, noche)});
    lista.push({y: c.y - 10, fn: () => { sombra(ctx, c.x + 34, c.y - 9, 15, 0.2); pinta(ctx, 'tienda', 'tienda', c.x + 34, c.y - 8); }}); // la carpa, detrás y al lado del fuego
  }
  let best = 9999; cercano = null;
  for (let cy = Math.floor((vy - 20) / CELDA); cy <= Math.floor((vy + vh + 20) / CELDA); cy++) for (let cx = Math.floor((vx - 20) / CELDA); cx <= Math.floor((vx + vw + 20) / CELDA); cx++) {
    const s = secreto(cx, cy);
    if (s && !s.listo && me) { const d = lejos(me, s.x, s.y); if (d < best) { best = d; cercano = {s, d}; } }
    if (s && s.x > vx - 20 && s.x < vx + vw + 20 && s.y > vy - 4 && s.y < vy + vh + 14) lista.push({y: s.y, fn: () => dibujarSecreto(ctx, s, ahora, me)});
  }
}
// Lo que va encima de todo (antes de la lluvia): los rayos, el humo, los cuervos y las hojitas que saltan.
export function encima(ctx, vista, ahora, noche, me) {
  const n = Math.max(0, Math.min(1, noche || 0));
  // de noche la luz se suma (brilla); de día se pinta encima, para que el rayo conserve su color sobre el pasto claro
  const modo = n > 0.4 ? 'lighter' : 'source-over';
  ctx.save(); ctx.globalCompositeOperation = modo;
  for (const r of fuentesDeLuz()) {
    const d = lejos(me, r.x, r.pie), cerca = Math.max(0, Math.min(1, (d - 36) / 80)), lejano = d < 700 ? 1 : Math.max(0.45, 1 - (d - 700) / 1800);
    const a = cerca * lejano * (0.6 + 0.4 * n);
    if (a > 0.02) rayo(ctx, r, vista, a, ahora, me, modo);
  }
  ctx.restore();
  for (const c of campamentos()) humo(ctx, c, vista, ahora, n);
  cuervos(ctx, vista, ahora, n, me);
  susurro(ctx, ahora);
  dibujarSaltos(ctx, ahora);
}
// De noche, la fogata y las setas de la Bruma alumbran.
export function luces(glow, k, vista) {
  const [vx, vy, vw, vh] = vista, t = Date.now(), ve = (x, y, m) => x > vx - m && x < vx + vw + m && y > vy - m && y < vy + vh + m;
  for (const c of campamentos()) if (ve(c.x, c.y, 90)) glow(c.x, c.y - 6, 64 * (0.9 + 0.1 * Math.sin(t / 90 + c.x) * Math.sin(t / 37)), '255,140,60', 0.6 * k);
  for (const s of secretos.values()) if (s && !s.listo && ve(s.x, s.y, 20)) {
    if (s.k === 'seta' && s.z === 'bruma' && !s.oculta) glow(s.x, s.y - 5, 12, '120,240,220', 0.4 * k);
    else if (s.k === 'piedra' && s.z === 'quemada') glow(s.x, s.y - 4, 10, '255,120,50', 0.3 * k);
  }
}
// lo que usa el Árbol Viejo (plaza-arbol.js)
export {mezcla, numero, sombra, pinta};
export const _p = {secretos, revuelo}; // para las pruebas
