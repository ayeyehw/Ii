// Cuatro enemigos del calabozo: M monaguillo con campana, V vitral roto (Catedral), S sepulturero y H mano de tumba (Cripta).
// La tropa del Cabo Torreón: D guardia del portón, A artillero con su mortero y N corneta.
// Aquí van sus números, cómo piensan y cómo se dibujan. El calabozo presta lo demás (choques, sonidos, daño) en J.
import {DATOS, BICHOS, pensarBicho, cuadroBicho, dibujarBicho, dibujarQuedaBicho} from './calabozo-bichos.mjs';
export const NUEVOS = {
  M: {hp: 5, vel: 30, r: 6, dano: 0},               // no ataca: su campana apura a los demás; si te acercas se asusta
  V: {hp: 10, vel: 27, r: 7, dano: 1},              // devuelve los disparos de frente y pincha con la lanza
  S: {hp: 11, vel: 26, r: 7, dano: 1},              // cava, viaja bajo tierra y sale donde estabas
  H: {hp: 5, vel: 0, r: 6, dano: 0.5, fijo: true},  // escondida en su montón: agarra las piernas un segundo
  D: {hp: 12, vel: 34, r: 7, dano: 0.5, escudo: true}, // se planta entre tú y su compañero: lo que cubre casi no recibe daño
  A: {hp: 8, vel: 36, r: 7, dano: 1},               // busca un puesto lejos, tira dos bombazos y se traslada
  N: {hp: 6, vel: 34, r: 6, dano: 0},               // toca y entran refuerzos; un golpe a tiempo le corta el toque
  ...DATOS, // los de calabozo-bichos.mjs, cada uno en su archivo
};
// hoja calabozo/enemigos.png: cuadros de 56×44 con los pies en (28, 35), mirando a la derecha; [fila, cuadros]
const W = 56, H = 44, PX = 28, PY = 35;
export const FILAS = {
  M: {quieto: [0, 6], anda: [1, 6], toca: [2, 6], susto: [3, 5], muere: [4, 6]},
  V: {quieto: [5, 6], anda: [6, 6], refleja: [7, 5], golpe: [8, 6], muere: [9, 6]},
  S: {quieto: [10, 6], anda: [11, 6], cava: [12, 6], monton: [13, 6], avisa: [14, 4], salta: [15, 6], muere: [16, 6]},
  H: {oculto: [17, 6], sale: [18, 5], espera: [19, 6], agarra: [20, 6], muere: [21, 6]},
  // los de siempre, con dibujo nuevo (piensan igual que antes, en calabozo.js)
  z: {quieto: [22, 6], anda: [23, 6], prepara: [24, 4], golpe: [25, 4], muere: [26, 6]},
  r: {quieto: [27, 6], anda: [28, 6], prepara: [29, 4], golpe: [30, 4], muere: [31, 6]},
  G: {quieto: [32, 6], anda: [33, 6], prepara: [34, 4], golpe: [35, 4], muere: [36, 6]},
  k: {quieto: [37, 6], anda: [38, 6], prepara: [39, 4], muere: [40, 6]},
  c: {quieto: [41, 6], prepara: [42, 4], muere: [43, 6]},
  m: {anda: [44, 6], golpe: [45, 4], muere: [46, 6]},
  g: {quieto: [47, 6], prepara: [48, 4], muere: [49, 6]},
  T: {anda: [50, 6], muere: [51, 6]},
  a: {quieto: [52, 6], anda: [53, 6], prepara: [54, 4], golpe: [55, 4], muere: [56, 6]},
  e: {quieto: [57, 6], anda: [58, 6], prepara: [59, 4], golpe: [60, 4], muere: [61, 6]},
  f: {quieto: [62, 6], anda: [63, 6], prepara: [64, 4], golpe: [65, 4], muere: [66, 6]},
  i: {quieto: [67, 6], anda: [68, 6], prepara: [69, 4], golpe: [70, 4], muere: [71, 6]},
  v: {quieto: [72, 6], anda: [73, 6], prepara: [74, 4], golpe: [75, 4], muere: [76, 6]},
  P: {oculto: [77, 6], sale: [78, 4], anda: [79, 6], prepara: [80, 4], golpe: [81, 4], muere: [82, 6]}, // pilar vivo
  O: {quieto: [83, 6], prepara: [84, 4], pliega: [85, 4], golpe: [86, 4], muere: [87, 6]}, // ojo alado
  D: {quieto: [88, 6], anda: [89, 6], cubre: [90, 6], golpe: [91, 6], muere: [92, 6]},
  A: {quieto: [93, 6], anda: [94, 6], prepara: [95, 4], golpe: [96, 4], muere: [97, 6]},
  N: {quieto: [98, 6], anda: [99, 6], toca: [100, 6], susto: [101, 5], muere: [102, 6]},
};
// cuánto dura el aviso de cada uno (el mismo tiempo que usa calabozo.js para pegar o disparar)
const AVISO = {z: 380, r: 380, G: 700, k: 560, c: 620, g: 520, a: 700, e: 420, f: 1150, i: 700, v: 820}, PASO = {z: 110, r: 75, G: 150, k: 70, m: 160, T: 70, c: 120, g: 95};
export const CLASICOS = Object.fromEntries('zrGkcmgTaefivPO'.split('').map((k) => [k, 1]));
export const MS = {toca: 950, susto: 1400, golpe: 900, lanza: 430, cava: 650, avisa: 680, salta: 700, palada: 640, sale: 320, agarra: 1000, espera: 1700, prisa: 4000, muere: 600, porton: 420, portonFin: 1250, apunta: 900, tira: 480, carga: 1000, vuelo: 950, llama: 1150, corte: 1100};
export const PRISA = 1.45; // cuánto más rápido caminan los que oyeron la campana

const pasa = (m, st, t) => { m.st = st; m.t = t; m.pego = 0; m.sono = 0; };
const camina = (J, m, o, v, dt) => { const r = J.rumbo(m, o, Math.atan2(o.y - m.y, o.x - m.x)); m.x += Math.cos(r) * v * dt; m.y += Math.sin(r) * v * dt; m.mueve = true; };

function monaguillo(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t; m.mueve = false;
  if (m.st === 'susto') { if (e > MS.susto) { pasa(m, 'anda', t); m.susT = t + 2400; } J.chocar(m, m.r); return; }
  if (d < 42 && t > (m.susT || 0)) { pasa(m, 'susto', t); m.izq = J.yo().x < m.x; J.son('e-m-susto', 0.7); return; } // deja de tocar y abraza la campana
  if (m.st === 'toca') {
    if (!m.sono && e > 160) { m.sono = 1; m.campT = t; J.son('e-m-toca', 0.5); for (const o of J.ene()) if (o !== m && !o.muerto && o.k !== 'M') o.prisaT = t + MS.prisa; }
    if (e > MS.toca) { pasa(m, 'anda', t); m.tiro = t + 2300; }
    return;
  }
  const otros = J.ene().some((o) => !o.muerto && o.k !== 'M');
  if (otros && d > 60 && t > m.tiro) { pasa(m, 'toca', t); m.izq = J.yo().x < m.x; return; }
  if (d < 105) { // se aleja; si lo acorralas, se escurre por el costado
    const x0 = m.x, y0 = m.y, v = NUEVOS.M.vel * dt; m.x -= Math.cos(a) * v; m.y -= Math.sin(a) * v; J.chocar(m, m.r); m.mueve = true;
    if (Math.hypot(m.x - x0, m.y - y0) < v * 0.4) { const g = a + Math.PI / 2 * (m.fase % 2 < 1 ? 1 : -1); m.x += Math.cos(g) * v; m.y += Math.sin(g) * v; }
    m.izq = Math.cos(a) > 0;
  } else { if (d > 190) camina(J, m, J.yo(), NUEVOS.M.vel, dt); m.izq = J.yo().x < m.x; }
  J.chocar(m, m.r);
}

// de frente (la bala viene contra el escudo) y sin estar atacando, el disparo rebota. a: hacia dónde va la bala
export const devuelve = (m, a) => m.k === 'V' && m.st !== 'golpe' && Math.cos(a) * (m.izq ? 1 : -1) > 0.35;
function vitral(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(), dx = yo.x - m.x, dy = yo.y - m.y; m.mueve = false;
  m.izq ??= dx < 0; // nace mirándote
  if (m.st === 'golpe') {
    if (!m.sono && e > MS.lanza - 130) { m.sono = 1; J.son('e-v-lanza', 0.55); }
    const f = dx * (m.izq ? -1 : 1); if (!m.pego && e > MS.lanza && e < MS.lanza + 240 && f > -5 && f < 30 && Math.abs(dy) < 13) { m.pego = 1; J.herirme(NUEVOS.V.dano, m); }
    if (e > MS.golpe) { pasa(m, 'anda', t); m.golT = t + 900; } J.chocar(m, m.r); return;
  }
  if ((dx < 0) !== !!m.izq) { m.gira ??= t; if (t - m.gira > 650) { m.izq = dx < 0; m.gira = null; } } else m.gira = null; // le cuesta darse vuelta: se le puede ganar la espalda
  if (m.gira == null && Math.abs(dx) < 32 && Math.abs(dy) < 11 && t > (m.golT || 0)) { pasa(m, 'golpe', t); return; }
  const lado = {x: yo.x + (dx < 0 ? 20 : -20), y: yo.y}; if (Math.hypot(lado.x - m.x, lado.y - m.y) > 5) camina(J, m, d > 60 ? yo : lado, NUEVOS.V.vel, dt);
  J.chocar(m, m.r);
}

function sepulturero(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false;
  if (m.st === 'cava') { if (e > MS.cava) { pasa(m, 'monton', t); m.bajo = 1; } return; }
  if (m.st === 'monton') { // bajo tierra va hacia ti; se ve la punta de la pala
    if (d > 12) camina(J, m, yo, 112, dt); J.chocar(m, 5); m.izq = yo.x < m.x;
    if (t > (m.ruido || 0)) { m.ruido = t + 850; J.son('e-s-tiembla', 0.3); }
    if (d < 14 || e > 2800) { if (d < 40) { m.x = yo.x; m.y = yo.y; } pasa(m, 'avisa', t); J.marca(m.x, m.y, 18, MS.avisa); J.son('e-s-tiembla', 0.75); }
    return;
  }
  if (m.st === 'avisa') { J.temblor(1); if (e > MS.avisa) { pasa(m, 'salta', t); m.bajo = 0; J.temblor(3); J.son('e-s-sale', 0.8); J.polvo(m.x, m.y); if (d < 18) J.herirme(NUEVOS.S.dano, m); m.izq = yo.x < m.x; } return; }
  if (m.st === 'salta') { if (e > MS.salta) { pasa(m, 'anda', t); m.cavaT = t + 2600; } J.chocar(m, m.r); return; }
  if (m.st === 'palada') { if (!m.pego && e > 380) { m.pego = 1; J.son('e-v-lanza', 0.35, 0.7); if (d < 26) J.herirme(NUEVOS.S.dano, m); } if (e > MS.palada) { pasa(m, 'anda', t); m.palT = t + 1300; } J.chocar(m, m.r); return; }
  m.cavaT ??= t + 700; m.izq = yo.x < m.x;
  if (t > m.cavaT) { pasa(m, 'cava', t); J.son('e-s-cava', 0.6); J.polvo(m.x, m.y, 0.6); return; }
  if (d < 21 && t > (m.palT || 0)) { pasa(m, 'palada', t); return; }
  if (d > 17) camina(J, m, yo, NUEVOS.S.vel, dt); J.chocar(m, m.r);
}

function mano(J, m, dt, d) { // no se mueve de su montón
  const t = J.clock(), e = t - m.t; m.x0 ??= m.x; m.y0 ??= m.y; m.x = m.x0; m.y = m.y0; m.mueve = false; m.izq = J.yo().x < m.x;
  const sola = !J.faltan() && !J.ene().some((o) => !o.muerto && o.k !== 'H'); // cuando ya no queda nadie más sale igual: la sala siempre se puede terminar
  if (m.st === 'anda') { pasa(m, 'oculto', t); return; }
  if (m.st === 'oculto') { if ((d < 20 && t > (m.cd || 0)) || (sola && e > 600)) { pasa(m, 'sale', t); J.son('e-h-sale', 0.7); J.polvo(m.x, m.y, 0.5); } return; }
  if (m.st === 'agarra') { if (e > MS.agarra || (e > 120 && d > 24)) { pasa(m, 'espera', t); m.cd = t + 2200; } return; } // rodaste: te solté
  if (m.st === 'sale' && e < MS.sale) return;
  if (d < 21 && t > (m.cd || 0)) { pasa(m, 'agarra', t); J.herirme(NUEVOS.H.dano, m, undefined, false, 'agarra'); return; }
  if (m.st === 'sale') { pasa(m, 'espera', t); return; }
  if (!sola && e > MS.espera) { pasa(m, 'oculto', t); m.cd = Math.max(m.cd || 0, t + 900); }
}
// ---------- la tropa ----------
const cuida = new WeakMap(), PRIMERO = 'ANvaif'; // a quién cubre cada guardia: primero a los que pelean de lejos
function elegido(J, m, t) {
  const ya = cuida.get(m); if (ya && t < ya.hasta && !ya.o.muerto && !ya.o.bajo && J.ene().includes(ya.o)) return ya.o;
  const suyos = J.ene().filter((o) => o !== m && o.k === 'D' && !o.muerto).map((o) => cuida.get(o)?.o);
  let mejor = null, bd = 1e9;
  for (const o of J.ene()) { if (o === m || o.muerto || o.bajo || o.k === 'D' || o.k === 'H' || o.k === 'k') continue; const v = Math.hypot(o.x - m.x, o.y - m.y) - (PRIMERO.includes(o.k) ? 140 : 0) + (suyos.includes(o) ? 200 : 0); if (v < bd) { bd = v; mejor = o; } }
  if (mejor) cuida.set(m, {o: mejor, hasta: t + 1600}); else cuida.delete(m); return mejor;
}
function guardia(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t, yo = J.yo(), dx = yo.x - m.x, dy = yo.y - m.y; m.mueve = false; m.izq ??= dx < 0;
  if (m.st === 'golpe') { // portazo: avisa, embiste y queda abierto un momento
    if (e > MS.porton && e < MS.porton + 170) { m.x += (m.izq ? -1 : 1) * 150 * dt; if (!m.sono) { m.sono = 1; J.son('g-desvio', 0.5, 0.7); J.polvo(m.x, m.y, 0.6); } if (!m.pego && dx * (m.izq ? -1 : 1) > -5 && Math.abs(dx) < 24 && Math.abs(dy) < 14) { m.pego = 1; J.herirme(NUEVOS.D.dano, m); } }
    if (e > MS.portonFin) { pasa(m, 'anda', t); m.golT = t + 1500; } J.chocar(m, m.r); return;
  }
  if ((dx < 0) !== !!m.izq) { m.gira ??= t; if (t - m.gira > 420) { m.izq = dx < 0; m.gira = null; } } else m.gira = null;
  if (m.gira == null && Math.abs(dx) < 27 && Math.abs(dy) < 11 && t > (m.golT || 0)) { pasa(m, 'golpe', t); return; }
  const o = elegido(J, m, t);
  if (o) { // su lugar: a un paso de su compañero, del lado por donde vienes
    const b = Math.atan2(yo.y - o.y, yo.x - o.x), p = {x: o.x + Math.cos(b) * 19, y: o.y + Math.sin(b) * 15}, dd = Math.hypot(p.x - m.x, p.y - m.y);
    if (dd > 4) camina(J, m, p, NUEVOS.D.vel * (dd > 40 ? 1.5 : 1.1), dt);
    const st = dd < 15 ? 'cubre' : 'anda'; if (m.st !== st) pasa(m, st, t);
  } else { if (m.st !== 'anda') pasa(m, 'anda', t); if (d > 19) camina(J, m, yo, NUEVOS.D.vel, dt); }
  J.chocar(m, m.r);
}
// el guardia que tapa a e de un golpe que viaja hacia a (o null si no hay ninguno en el camino)
export function cubierto(e, ene, a, t = 0) {
  if (e.k === 'D' || e.jefe) return null; const cx = Math.cos(a), cy = Math.sin(a);
  return ene.find((g) => { if (g.k !== 'D' || g.muerto || g.st !== 'cubre' || g.aturde > t) return false; const x = e.x - g.x, y = e.y - g.y, l = x * cx + y * cy; return l > 4 && l < 44 && Math.abs(x * cy - y * cx) < 14; }) || null;
}
function artillero(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false;
  if (m.st === 'prepara') {
    m.izq = yo.x < m.x; if (e > MS.apunta) { pasa(m, 'golpe', t); m.n = (m.n || 0) + 1; J.obus(m, yo.x + (m.n % 2 ? 0 : (yo.x - (m.ux ?? yo.x)) * 0.6), yo.y + (m.n % 2 ? 0 : (yo.y - (m.uy ?? yo.y)) * 0.6), MS.vuelo); } m.ux = yo.x; m.uy = yo.y; J.chocar(m, m.r); return;
  }
  if (m.st === 'golpe') { if (e > MS.tira) { pasa(m, 'quieto', t); if (m.n >= 2) { m.n = 0; m.px = null; } } J.chocar(m, m.r); return; }
  if (m.st === 'quieto' && m.px != null && d > 52) { m.izq = yo.x < m.x; if (e > MS.carga) { pasa(m, 'prepara', t); J.son('g-alarma', 0.35, 1.3); } J.chocar(m, m.r); return; }
  if (m.px == null || (d < 52 && t > (m.huyeT || 0))) { const p = J.puesto(m); m.px = p.x; m.py = p.y; m.huyeT = t + 1500; m.saleT = t; pasa(m, 'anda', t); }
  const o = {x: m.px, y: m.py};
  if (Math.hypot(o.x - m.x, o.y - m.y) < 7 || t - m.saleT > 5000) { pasa(m, 'quieto', t - MS.carga + 350); return; }
  const x0 = m.x; camina(J, m, o, NUEVOS.A.vel * (d < 70 ? 1.35 : 1), dt); J.chocar(m, m.r); if (Math.abs(m.x - x0) > 0.05) m.izq = m.x < x0;
}
export const REFUERZOS = [['a', 'a'], ['o'], ['b', 'a']]; // lo que llama cada toque; después ya no viene nadie
function corneta(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false;
  if (m.st === 'susto') { if (e > MS.corte) { pasa(m, 'anda', t); m.tiro = t + 2600; } J.chocar(m, m.r); return; }
  if (m.st === 'toca') {
    if (m.hurt > m.t) { pasa(m, 'susto', t); m.campT = 0; J.son('e-m-susto', 0.7); return; } // le pegaste: se le corta el toque
    if (!m.sono && e > 180) { m.sono = 1; m.campT = t; J.son('ola', 0.7, 1.25); }
    if (e > MS.llama) { const l = REFUERZOS[m.n || 0]; m.n = (m.n || 0) + 1; J.llama(l); pasa(m, 'anda', t); m.tiro = t + 6500; }
    return;
  }
  if ((m.n || 0) < REFUERZOS.length && d > 46 && t > m.tiro && J.ene().filter((o) => !o.muerto).length < 9) { pasa(m, 'toca', t); m.izq = yo.x < m.x; return; }
  if (d < 100) {
    const x0 = m.x, y0 = m.y, v = NUEVOS.N.vel * dt; m.x -= Math.cos(a) * v; m.y -= Math.sin(a) * v; J.chocar(m, m.r); m.mueve = true;
    if (Math.hypot(m.x - x0, m.y - y0) < v * 0.4) { const g = a + Math.PI / 2 * (m.fase % 2 < 1 ? 1 : -1); m.x += Math.cos(g) * v; m.y += Math.sin(g) * v; }
    m.izq = Math.cos(a) > 0;
  } else { if (d > 190) camina(J, m, yo, NUEVOS.N.vel, dt); m.izq = yo.x < m.x; }
  J.chocar(m, m.r);
}
const IA = {M: monaguillo, V: vitral, S: sepulturero, H: mano, D: guardia, A: artillero, N: corneta};
export const pensar = (J, m, dt, d, a) => (BICHOS[m.k] ? pensarBicho : IA[m.k])(J, m, dt, d, a);

// ---------- dibujo ----------
const de = (e, ms, n) => Math.max(0, Math.min(n - 1, Math.floor(e / ms * n)));
export function cuadro(m, t) { // [animación, cuadro]
  if (BICHOS[m.k]) return cuadroBicho(m, t);
  const e = t - m.t, F = FILAS[m.k], g = (ms, n) => Math.floor((t + (m.fase || 0)) / ms) % n;
  if (m.muerto) return ['muere', de(t - m.muerto, MS.muere, 6)];
  if (m.k === 'P') { // salta 420 ms y descansa el resto del segundo
    if (m.st === 'oculto') return ['oculto', (t + (m.fase || 0)) % 2900 < 260 ? 4 : 0]; // dormido, a veces entreabre los ojos
    if (m.st === 'sale') return ['sale', de(e, 440, 4)];
    if (m.carga) { m._av = 1; return ['prepara', de(t - m.carga, 380, 4)]; }
    if (m._av) { m._av = 0; m._gv = t; }
    if (t - (m._gv ?? -1e9) < 260) return ['golpe', de(t - m._gv, 260, 4)];
    const s = e % 1000; return ['anda', s < 420 ? de(s, 420, 3) : 3 + de(s - 420, 300, 3)];
  }
  if (m.k === 'O') {
    if (m.st === 'pica') return ['golpe', g(60, 4)];
    if (m.st === 'carga') return m.ataque === 'pica' ? ['pliega', de(e, 480, 4)] : ['prepara', g(80, 4)];
    return ['quieto', g(95, 6)];
  }
  if (CLASICOS[m.k]) {
    const av = m.st2 ? t - m.st2 : m.st === 'prepara' ? e : -1; // avisando: con st2 (disparan) o en 'prepara' (pegan)
    if (av >= 0 && F.prepara) { m._av = 1; return ['prepara', de(av, AVISO[m.k], 4)]; }
    if (m._av) { m._av = 0; m._gv = t; } // recién soltó el golpe
    const go = m.k === 'm' ? (m.mueve && !m.naciendo ? e : 1e9) : t - (m._gv ?? -1e9);
    if (F.golpe && go >= 0 && go < 280) return ['golpe', de(go, 280, 4)];
    return F.anda && (m.mueve || !F.quieto) && !m.naciendo ? ['anda', g(PASO[m.k] || 115, 6)] : ['quieto' in F ? 'quieto' : 'anda', g(PASO[m.k] || 165, 6)];
  }
  if (m.k === 'V' && m.refT && t - m.refT < 260) return ['refleja', de(t - m.refT, 260, 5)];
  if (m.k === 'D' && m.st === 'golpe') return ['golpe', e < MS.porton ? de(e, MS.porton, 2) : e < MS.porton + 420 ? 2 + de(e - MS.porton, 420, 2) : 4 + de(e - MS.porton - 420, MS.portonFin - MS.porton - 420, 2)];
  if (m.k === 'A' && m.st === 'golpe') return ['golpe', de(e, MS.tira, 4)];
  switch (m.st) {
    case 'cubre': return ['cubre', g(130, 6)];
    case 'prepara': return ['prepara', de(e, MS.apunta, 4)];
    case 'toca': return ['toca', de(e, m.k === 'N' ? MS.llama : MS.toca, 6)];
    case 'susto': return ['susto', e < 400 ? de(e, 400, 4) : 3 + g(110, 2)];
    case 'golpe': return ['golpe', e < MS.lanza ? de(e, MS.lanza, 3) : 3 + de(e - MS.lanza, MS.golpe - MS.lanza, 3)];
    case 'cava': return ['cava', de(e, MS.cava, 6)];
    case 'monton': return ['monton', g(80, 6)];
    case 'avisa': return ['avisa', g(70, 4)];
    case 'salta': return ['salta', de(e, 420, 6)];
    case 'palada': return ['salta', e < 380 ? 1 + de(e, 380, 2) : 3 + de(e - 380, 260, 3)];
    case 'oculto': return ['oculto', g(260, 6)];
    case 'sale': if (m.k === 'H') return ['sale', de(e, MS.sale, 5)]; break;
    case 'agarra': return ['agarra', e < 260 ? de(e, 260, 3) : 3 + g(130, 3)];
    case 'espera': return ['espera', g(130, 6)];
  }
  if (m.k === 'H') return ['oculto', 0];
  return m.mueve && F.anda ? ['anda', g(110, 6)] : ['quieto', g(170, 6)];
}
function pega(ctx, img, m, an, f, blanca) { // hojaCh: los de otra pasta traen su hoja teñida
  const [fila] = FILAS[m.k][an]; ctx.save(); ctx.translate(Math.round(m.x), Math.round(m.y)); const s = (m.esc || 1) / (m.k === 'G' ? 1.5 : 1); if (m.izq || s !== 1) ctx.scale(m.izq ? -s : s, s);
  const q = m.hojaCh; if (q) ctx.drawImage(blanca || q.c, f * W, (fila - q.f0) * H, W, H, -PX, -PY, W, H); else ctx.drawImage(img, f * W, fila * H, W, H, -PX, -PY, W, H); ctx.restore();
}
export function dibujarNuevo(ctx, img, m, t, blanco) {
  if (BICHOS[m.k]) return dibujarBicho(ctx, m, t, blanco);
  if (!img) return; const [an, f] = cuadro(m, t); ctx.save(); if (m.k === 'T' && !m.muerto) m.izq = m.face === 3 || (m.face !== 1 && m.izq); // el duende mira hacia donde huye
  if (m.naciendo && m.k !== 'H') ctx.globalAlpha = Math.max(0, Math.min(1, (t - m.naciendo) / 450));
  if (an === 'prepara' && !m.st2 && Math.floor(t / 45) % 2) ctx.translate(m.izq ? 1 : -1, 0); else if (an === 'prepara' && m.st2 && Math.floor(t / 60) % 2) ctx.filter = 'brightness(1.5)'; // el que se te va a tirar encima tiembla, no destella; el que dispara sigue avisando con luz
  pega(ctx, img, m, an, f); ctx.filter = 'none';
  if (!m.muerto && m.hurt && t - m.hurt < 70) { ctx.globalAlpha = 0.9; pega(ctx, m.hojaCh ? img : blanco(img), m, an, f, m.hojaCh && blanco(m.hojaCh.c)); }
  if (!m.muerto && m.campT && t - m.campT < 1000) { // aros dorados desde la campana
    const x = Math.round(m.x + (m.izq ? -11 : 11)), y = Math.round(m.y - 17); ctx.lineWidth = 1; ctx.strokeStyle = '#ffd660';
    for (let i = 0; i < 3; i++) { const k = (t - m.campT - i * 170) / 620; if (k <= 0 || k >= 1) continue; ctx.globalAlpha = (1 - k) * 0.9; ctx.beginPath(); ctx.ellipse(x, y, 4 + k * 26, 3 + k * 16, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
}
export function dibujarQueda(ctx, img, q, t) { if (BICHOS[q.k]) { if (t >= q.t0) dibujarQuedaBicho(ctx, q); return; } if (img && t >= q.t0) pega(ctx, img, q.e || q, 'muere', 5); } // túnica y campana, vidrios, pala o huesos: se quedan en el piso
export function dibujarPrisa(ctx, m, t) { // el que oyó la campana: dos rayitas doradas detrás y chispas a los pies
  const s = m.izq ? 1 : -1, k = Math.floor(t / 90) % 3; ctx.fillStyle = '#ffd660';
  for (let i = 0; i < 2; i++) ctx.fillRect(Math.round(m.x + s * (9 + k) - (s < 0 ? 4 : 0)), Math.round(m.y - 6 - i * 6), 4 - k, 1);
  ctx.fillStyle = '#fff3a6'; ctx.fillRect(Math.round(m.x + Math.sin(t / 130 + (m.fase || 0)) * 7), Math.round(m.y - 1 - (t / 60) % 5), 1, 1);
}
