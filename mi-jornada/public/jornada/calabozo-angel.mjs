// Vitriel, el del rosetón: el otro jefe de la Catedral. De luz flota sobre los pilares, suelta plumas en espiral y en hileras, abre charcos de luz (quien los pisa pega más fuerte, tú o él)
// y se esconde en los vitrales: hay que quebrar el que tiene los ojos abiertos; de los otros saltan los santos pintados. Con poca vida se le quiebran las alas y pelea a pie, oscuro y rápido, con una sola luz que se pasea.
// Todo lo que se ve viaja en j: fi (plumas clavadas: [cuándo cae, x, y, x, y...]), luces ([x, y, desde cuándo, cuánto dura, color]), vi (los cuatro vitrales) y luna (desde cuándo hay noche).
import {TAU, barajar, ayudas} from './calabozo-ayudas.mjs';
export const ANG = {corte: 0.35, r: 13, rPie: 11, v: [44, 54], vPie: [76, 90], piensa: [1250, 950, 640, 420], cae: 2900, cambia: 1700, pecho: 30, centro: [192, 108],
  luz: {r: 30, alto: 0.62, baja: 900, dura: 8600, aviso: 520, v: 118, busca: 3600, toma: 620},
  espiral: {aviso: 720, dura: [3600, 4300], cada: 100, brazos: [2, 3], v: 84, vuelta: 2400, abre: 1.9, fin: 420},
  lluvia: {aviso: 460, filas: [3, 4], cada: 640, cae: 720, sep: 34, lado: 56, quieta: 380, tirita: 460, sale: 230, v: 185, r: 9},
  vitral: {aguanta: 3, vivos: 3, baja: 900, sube: 700, baila: [4, 6], paso: [430, 330], viaja: 260, santo: [2700, 2200], cambia: [4600, 3700], sujeta: 1500, tope: 14500, hiere: 0.009},
  tajo: {aviso: 430, otra: 300, fija: 100, dura: 170, v: 520, cobra: 150, fin: 950}, astillas: {n: [8, 12], aviso: 660, cada: 130, abre: 0.66, v: 158, radio: 26, fin: 800},
  sombra: {hunde: 320, sigue: 950, v: 150, aviso: 480, r: 30, sale: 330, fin: 900}};
export const VITRALES = [[75, 92], [153, 92], [231, 92], [309, 92]]; // dónde cuelgan: al centro de la base
export const ATAQUES_ANG = [['espiral', 'lluvia', 'luz', 'vitral'], ['luz', 'lluvia', 'espiral', 'vitral']], ATAQUES_NOCHE = [['tajo', 'astillas', 'sombra'], ['tajo', 'sombra', 'astillas']];
export const FILAS_ANG = ['quieta', 'abre', 'alza', 'llama', 'cae', 'quiebra', 'quieta2', 'corre', 'tajo', 'astillas', 'mareo', 'muere'];
const SITIOS = [[74, 112], [192, 116], [310, 112], [74, 162], [192, 164], [310, 160]], NO = ['Ese no.', 'Tampoco.', 'Frío, frío.'], lim = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- los charcos de luz: [x, y, cuánto ha bajado el rayo (1: ya está), color] ----------
export function charcos(j, t) {
  if (j.luna) { const s = (t - j.luna) / 1000, q = j.lf || 0; return [[192 + 118 * Math.sin(s * 0.36 + q), 137 + 44 * Math.sin(s * 0.53 + q * 2), lim((t - j.luna) / ANG.luz.baja, 0, 1), 1]]; } // de noche queda una sola, y se pasea
  return (j.luces || []).filter((l) => t < l[2] + l[3]).map((l) => [l[0], l[1], lim((t - l[2]) / ANG.luz.baja, 0, 1), l[4]]);
}
const dentro = (x, y, l) => ((x - l[0]) / ANG.luz.r) ** 2 + ((y - l[1]) / (ANG.luz.r * ANG.luz.alto)) ** 2 <= 1;
export function luzDe(j, x, y, t) { const l = charcos(j, t).find((q) => q[2] >= 1 && dentro(x, y, q)); return l ? l[3] : null; } // qué luz le da a quien está ahí; null: ninguna
export const giroEspiral = (t) => ANG.espiral.abre * Math.asin(0.97 * Math.sin(t / ANG.espiral.vuelta * TAU)) / Math.asin(0.97); // va, frena y vuelve
export function orbita(j, i, t, n) { const g = i / n * TAU + t / 340; return [j.x + Math.cos(g) * ANG.astillas.radio, j.y - 24 + Math.sin(g) * 12]; }

// ---------- los vitrales ----------
// vi: k en cuál está, a de cuál viene y tv cuándo saltó; s saltos que faltan para quedarse; o qué santo hay pintado en cada uno; m golpes que lleva; v 1 si su santo ya salió
const enteros = (v, sin) => [0, 1, 2, 3].filter((i) => i !== sin && v.m[i] < ANG.vitral.aguanta);
function salta(J, v) { const l = enteros(v, v.k); if (!l.length) return; v.a = v.k; v.k = l[Math.floor(J.azar() * l.length)]; v.v[v.k] = 0; v.tv = J.clock; const [x, y] = VITRALES[v.k]; J.j.x = x; J.j.y = y + 16; J.son('x-tin', 0.45, 1 + v.k * 0.12); }
function santo(J, v, m) { const [x, y] = VITRALES[m]; v.v[m] = 1; J.nace('s', x, y + 14, {cual: v.o[m]}); }
function revienta(J, m, fuerte) { const [x, y] = VITRALES[m]; J.son('x-vitral', fuerte ? 1 : 0.7, fuerte ? 1 : 1.2); J.temblor(fuerte ? 8 : 4); J.brillo('cristales', x, y - 34, fuerte ? 1.2 : 0.9, {ms: 34}); }
// Le pegaron al vitral m. d: cuánto daño (sin d, un golpe entero). true: contó
export function pegarVitral(J, m, d = null) {
  const {j, clock} = J, v = j.vi, Q = ANG.vitral; if (!v || v.fin || v.s || v.k < 0 || j.muerto || j.st !== 'vitral' || !(v.m[m] < Q.aguanta)) return false;
  v.m[m] = Math.round((v.m[m] + (d == null ? 1 : lim(d / (j.max * Q.hiere), 0.2, 1))) * 100) / 100; if (m === v.k) v.h = clock; if (v.m[m] < Q.aguanta - 0.001) return true; v.m[m] = Q.aguanta;
  revienta(J, m, m === v.k);
  if (m === v.k) { const [x, y] = VITRALES[m]; v.fin = clock; Object.assign(j, {st: 'cae', t: clock, hecho: 0, abierto: 1, dura: ANG.cae, bajo: 0, x, y: y + 16}); J.son('jqueja', 0.8, 1.3); J.brillo('flashM', x, y - 30, 1, {ms: 20}); return true; }
  v.n = (v.n || 0) + 1; if (!v.v[m]) { santo(J, v, m); const [x, y] = VITRALES[v.k]; J.flota(NO[(v.n - 1) % 3], lim(x, 80, 304), y + 26, '#ffe9b0', false, 1800); } return true;
}

// ---------- la pelea ----------
export function pensarAngel(J, dt) {
  const {j, clock} = J, A = ayudas(J, dt), {e, pasa} = A, f = j.luna ? (j.hp < j.max * 0.17 ? 1 : 0) : j.hp < j.max * 0.7 ? 1 : 0;
  if (j.vi?.fin && clock > j.vi.fin + ANG.vitral.sube) j.vi = null; if (j.luces?.length) j.luces = j.luces.filter((l) => clock < l[2] + l[3]);
  if (j.st === 'entra') { // baja con la luz del rosetón
    if (!j.hecho) { j.hecho = 1; J.son('x-coro', 0.7); } const k = Math.min(1, e / 1500); j.y = 62 + 52 * k * (2 - k); if (e > 1900 && !J.intro) { j.entrando = false; j.r = ANG.r; pasa('piensa'); } return;
  }
  if (J.intro) { j.t = clock; return; }
  if (j.st === 'cambia') { // se le quiebran las alas y se apaga la sala
    j.entrando = false; if (!j.hecho) { j.hecho = 1; if (j.vi && !j.vi.fin) j.vi.fin = clock; Object.assign(j, {fi: [], luces: [], fz: 0, bajo: 0, tl: 0, dir: 0}); J.son('x-vitral', 1, 0.8); J.temblor(7); }
    if (j.hecho === 1 && e > ANG.cambia * 0.6) { j.hecho = 2; J.son('x-vitral', 0.8, 0.62); J.temblor(5); J.brillo('cristales', j.x, j.y - 46, 1.3, {ms: 34}); J.apaga?.('s'); } // sin su luz, los santos vuelven a ser vidrio
    const p = {x: j.x, y: Math.max(j.y, 74)}; J.chocar(p, ANG.rPie + 2); const l = Math.hypot(p.x - j.x, p.y - j.y), m = 46 * dt; if (l > 0) { const k = Math.min(1, m / l); j.x += (p.x - j.x) * k; j.y += (p.y - j.y) * k; } // si estaba sobre un pilar, se corre
    if (e < (J.grupo ? 2900 : ANG.cambia)) return; j.r = ANG.rPie; j.luna = Math.round(clock); j.lf = Math.round(J.azar() * 628) / 100; pasa('piensa'); return;
  }
  if (j.abierto && j.dura) { if (e > j.dura) { j.dura = 0; pasa('piensa'); } return; }
  if (j.luna) aPie(J, dt, {...A, f}); else deLuz(J, dt, {...A, f});
}
function deLuz(J, dt, {e, pasa, f}) {
  const {j, yo, clock} = J, va = (x, y, v) => { const dx = x - j.x, dy = y - j.y, l = Math.hypot(dx, dy), m = v * dt; if (l <= m) { j.x = x; j.y = y; return true; } j.x += dx / l * m; j.y += dy / l * m; return false; };
  const pluma = j.fz ? 'plumar' : 'pluma', acaba = () => { j.fz = 0; pasa('piensa'); };
  if (j.st === 'piensa') {
    const L = ANG.luz, gente = J.gente?.() || [yo], m = j.fz ? null : (j.luces || []).filter((l) => clock > l[2] + L.baja && clock < l[2] + l[3] - 700 && !gente.some((g) => dentro(g.x, g.y, l))).sort((p, q) => Math.hypot(p[0] - j.x, p[1] - j.y) - Math.hypot(q[0] - j.x, q[1] - j.y))[0];
    if (m && e < L.busca) { // hay una luz libre: va por ella, y si alcanza a quedarse un momento, se la toma
      if (!va(m[0], m[1], L.v)) { j.tl = 0; return; } j.tl ||= clock; if (clock - j.tl < L.toma) return;
      j.luces = j.luces.filter((l) => l !== m); j.tl = 0; j.fz = 1; J.son('x-coro', 0.8, 1.35); J.brillo('pilar', j.x, j.y - 24, 1, {ms: 26}); J.temblor(3); pasa('piensa'); j.t = clock - ANG.piensa[f] + 320; return;
    }
    j.tl = 0; va(J.limX(192 + 104 * Math.sin(clock / 1900)), J.limY(106 + 20 * Math.sin(clock / 950)), ANG.v[f]);
    if (e > ANG.piensa[f]) { let st = barajar(j, ATAQUES_ANG[f], J.azar); if (j.fz && (st === 'luz' || st === 'vitral')) st = J.azar() < 0.5 ? 'espiral' : 'lluvia'; pasa(st); j.t1 = clock; j.n++; } return;
  }
  if (j.st === 'espiral') { // al centro; pliega las alas y las abre
    const Q = ANG.espiral, q = clock - j.t1; if (!j.hecho) { if (!va(...ANG.centro, 250)) return; j.hecho = 1; j.t1 = clock; J.son('x-coro', 0.6, 1.15); return; } if (q < Q.aviso) return;
    if (j.hecho === 1) { J.son('x-pluma', 0.8, 0.8); J.temblor(3); j.lado = J.azar() < 0.5 ? 1 : -1; j.g0 = J.azar() * TAU; }
    const i = j.hecho - 1, s = i * Q.cada, n = Q.brazos[f] + (j.fz ? 1 : 0); if (s > Q.dura[f]) { if (q > Q.aviso + Q.dura[f] + Q.fin) acaba(); return; } if (q < Q.aviso + s) return; j.hecho++;
    const g = j.g0 + giroEspiral(s) * j.lado; for (let k = 0; k < n; k++) { const b = g + k / n * TAU; J.bala(j.x + Math.cos(b) * 12, j.y - ANG.pecho + Math.sin(b) * 10, b, Q.v * (j.fz ? 1.12 : 1), pluma, {gira: 1}); } if (i % 3 === 0) J.son('x-pluma', 0.22, 1.1 + (i % 9) * 0.04); return;
  }
  if (j.st === 'lluvia') { // las hileras caen donde estás; después las llama de vuelta
    const Q = ANG.lluvia, i = j.hecho, n = Q.filas[f]; if (!i && e < Q.aviso) return;
    if (i < n) { if (e >= Q.aviso + i * Q.cada) { j.hecho++; if (!i) j.fi = []; j.fi.push(hilera(J, i)); J.son('x-pluma', 0.5, 0.9); if (j.hecho === n) j.fv = clock + Q.cae + Q.quieta + Q.tirita; } return; }
    if (j.fi.length) { if (i === n && clock > j.fv - Q.tirita) { j.hecho++; J.son('x-coro', 0.5, 1.5); } if (clock < j.fv) return; j.fv += Q.sale; const l = j.fi.shift(); for (let k = 1; k < l.length; k += 2) { const dx = j.x - l[k], dy = j.y - ANG.pecho - l[k + 1], v = Q.v * (j.fz ? 1.15 : 1); J.bala(l[k], l[k + 1], Math.atan2(dy, dx), v, pluma, {gira: 1, vida: Math.hypot(dx, dy) / v * 1000}); } J.son('x-pluma', 0.8, 1.2); j.t1 = clock; return; }
    if (clock - j.t1 > 620) acaba(); return;
  }
  if (j.st === 'luz') { // junta las manos y abre dos: una cerca tuyo y otra lejos de esa
    const L = ANG.luz; if (!j.hecho && e >= L.aviso) { j.hecho = 1; const lejos = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), aqui = [yo.x, yo.y], p = SITIOS.filter((s) => lejos(s, aqui) > 34).sort((m, n) => lejos(m, aqui) - lejos(n, aqui))[0], o = SITIOS.filter((s) => lejos(s, p) > 100), c = Math.floor(J.azar() * 4); j.luces = [p, o[Math.floor(J.azar() * o.length)]].map((s, k) => [...s, Math.round(clock), L.dura, (c + k * 2) % 4]); J.son('x-coro', 0.9); }
    if (e > L.aviso + L.baja + 60) pasa('piensa'); return;
  }
  if (j.st === 'vitral') { const Q = ANG.vitral, v = j.vi;
    if (!j.hecho) { j.hecho = 1; const o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const k = Math.floor(J.azar() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } j.vi = {t: Math.round(clock), k: -1, a: -1, tv: 0, s: Q.baila[f], o, m: [0, 0, 0, 0], v: [0, 0, 0, 0], tk: 0, tm: 0, h: 0, fin: 0}; j.kv = [0, 1, 2, 3].sort((p, q) => Math.abs(VITRALES[p][0] - j.x) - Math.abs(VITRALES[q][0] - j.x))[0]; J.son('x-cadena', 0.8); return; }
    if (j.hecho === 1) { const [x, y] = VITRALES[j.kv]; if (!va(x, y + 16, 150) || e < Q.baja + 250) return; j.hecho = 2; j.bajo = 1; v.k = v.a = j.kv; v.tv = clock; J.son('x-coro', 0.6, 1.6); J.brillo('flashM', x, y - 30, 0.8, {ms: 20}); return; } // se vuelve luz y entra
    if (v.s) { if (clock - v.tv > Q.paso[f]) { v.s--; salta(J, v); if (!v.s) { v.tk = clock + 1100; v.tm = clock + Q.cambia[f]; } } return; } // baila de uno a otro
    if (clock - v.t > Q.tope) { const [x, y] = VITRALES[v.k]; v.m[v.k] = Q.aguanta; v.fin = clock; j.bajo = 0; revienta(J, v.k, true); for (let i = 0; i < 16; i++) J.bala(x, y - 14, i / 16 * TAU, 112, 'astilla', {gira: 1}); pasa('sale'); return; }
    if (clock >= v.tk) { const l = enteros(v, v.k).filter((m) => !v.v[m]); if (l.length && J.vivos() < Q.vivos) { santo(J, v, l[Math.floor(J.azar() * l.length)]); v.tk = clock + Q.santo[f]; } else v.tk = clock + 500; }
    if (clock >= v.tm && clock - v.h > Q.sujeta) { salta(J, v); v.tm = clock + Q.cambia[f]; } return;
  }
  if (j.st === 'sale') { if (e > 700) pasa('piensa'); return; }
  pasa('piensa');
}
// Una hilera de plumas que pasa justo por donde estás, y otra al lado: [cuándo caen, x, y, x, y...]
function hilera(J, i) {
  const {j, yo, clock} = J, Q = ANG.lluvia, corre = (x, y, g) => { const l = [], c = Math.cos(g) * Q.sep, s = Math.sin(g) * Q.sep; for (let k = -10; k <= 10; k++) { const px = x + c * k, py = y + s * k; if (px >= 32 && px <= 352 && py >= 62 && py <= 202) l.push(Math.round(px), Math.round(py)); } return l; };
  const x = lim(yo.x, 34, 350), y = lim(yo.y, 64, 200), g = 0.34 * (i % 2 ? 1 : -1), g2 = corre(x, y, g).length >= corre(x, y, -g).length - (i % 2 ? 0 : 6) ? g : -g, u = J.azar() < 0.5 ? 1 : -1, out = [Math.round(clock + Q.cae), ...corre(x, y, g2)];
  for (const s of j.fz ? [u, -u] : [u]) out.push(...corre(x - Math.sin(g2) * Q.lado * s + 11, y + Math.cos(g2) * Q.lado * s, g2)); return out;
}
function aPie(J, dt, {e, a, d, pasa, cansado, f}) {
  const {j, yo, clock} = J; if (!j.hecho && !(j.t1 >= j.t)) { j.t1 = j.t; j.sono = 0; } // t1: desde cuándo corre el golpe que toca, dentro del mismo ataque
  const camina = (v, aa = a) => { j.x += Math.cos(aa) * v * dt; j.y += Math.sin(aa) * v * dt; J.chocar(j, j.r); }, fuerte = luzDe(j, j.x, j.y, clock) != null; // pisa la luna: pega más fuerte
  if (j.st === 'piensa') { j.dir = a; if (d > 26) camina(ANG.vPie[f]); if (e > ANG.piensa[2 + f]) { pasa(barajar(j, ATAQUES_NOCHE[f], J.azar)); j.t1 = clock; j.sono = j.vez = 0; j.n++; } return; }
  if (j.st === 'tajo') { // tres o cuatro tajos seguidos, cada uno vuelve a apuntar
    const Q = ANG.tajo, q = clock - j.t1, av = j.hecho ? Q.otra : Q.aviso; if (q < av - Q.fija) j.dir = a; if (q < av) return;
    if (q < av + Q.dura) { if (j.sono !== j.hecho + 1) { j.sono = j.hecho + 1; J.son('x-filo', 0.8, 0.94 + J.azar() * 0.14); if (fuerte) for (let i = -2; i <= 2; i++) J.bala(j.x + Math.cos(j.dir) * 18, j.y - 12 + Math.sin(j.dir) * 14, j.dir + i * 0.26, 150, 'astilla', {gira: 1}); } camina(Q.v * (1 - 0.4 * (q - av) / Q.dura), j.dir); return; }
    if (q > av + Q.dura + Q.cobra) { j.hecho++; j.t1 = clock; if (j.hecho >= 3 + f) cansado('resuella', Q.fin); } return;
  }
  if (j.st === 'astillas') { // giran a su alrededor y salen de a dos, cerrándose como una tijera; las últimas vienen derecho
    const Q = ANG.astillas; j.dir = a; if (d < 90) camina(-34); if (!j.hecho) { j.hecho = 1; j.na = Q.n[f] + (fuerte ? 4 : 0); j.sa = 0; J.son('x-tin', 0.6, 0.8); }
    if (j.sa < j.na && e >= Q.aviso + j.sa / 2 * Q.cada) { const k = j.sa / 2 / Math.max(1, j.na / 2 - 1); for (const s of [1, -1]) { const [x, y] = orbita(j, j.sa, clock, j.na); J.bala(x, y, Math.atan2(yo.y - 8 - y, yo.x - x) + s * Q.abre * (1 - k) + s * 0.05, Q.v, 'astilla', {gira: 1}); j.sa++; } J.son('x-filo', 0.3, 1.5 + k * 0.3); }
    if (j.sa >= j.na && e > Q.aviso + j.na / 2 * Q.cada + 260) cansado('resuella', Q.fin); return;
  }
  if (j.st === 'sombra') { // se hunde, te sigue como una mancha y sale con un tajo en redondo
    const Q = ANG.sombra, q = clock - j.t1; if (!j.hecho) { if (q < Q.hunde) return; j.hecho = 1; j.bajo = 1; j.t1 = clock; return; }
    if (j.hecho === 1) { j.bajo = 1; if (d > 5) camina(Math.min(Q.v, d / dt)); if (q > Q.sigue) { j.hecho = 2; j.t1 = clock; j.fu = fuerte ? 1 : 0; J.marca({tipo: 'filo', x: j.x, y: j.y, r: Q.r, dur: Q.aviso, dano: fuerte ? 1.5 : 1}); } return; }
    if (j.hecho === 2) { if (q < Q.aviso) return; j.hecho = 3; j.bajo = 0; j.t1 = clock; j.dir = a; J.son('x-filo', 1, 0.8); J.temblor(4); J.roza(j.x, j.y, Q.r); const n = j.fu ? 12 : 6; for (let i = 0; i < n; i++) J.bala(j.x, j.y - 12, i / n * TAU + 0.26, 118, 'astilla', {gira: 1}); return; }
    if (q > Q.sale) { if ((j.vez || 0) < f) { j.vez = 1; j.hecho = 0; j.t1 = clock; } else { j.vez = 0; cansado('resuella', Q.fin); } } return;
  }
  pasa('piensa');
}

// ---------- dibujo: [fila, columna, espejo] ----------
export function cuadroAngel(j, t) {
  const e = t - j.t, u = t - (j.t1 || j.t), v = (ms, n) => ((Math.floor(t / ms) % n) + n) % n, F = FILAS_ANG, fila = (k) => F.indexOf(k), pie = !!j.luna, izq = pie && Math.cos(j.dir ?? 0) < -0.01;
  if (j.st === 'cambia') return [fila('quiebra'), lim(Math.floor(e / ANG.cambia * 6), 0, 5), false];
  if (!pie) {
    if (j.st === 'cae') return [fila('cae'), e < 330 ? lim(Math.floor(e / 110), 0, 2) : 3 + v(150, 3), false]; if (j.st === 'espiral') return j.hecho === 1 ? [fila('abre'), u < ANG.espiral.aviso - 130 ? v(140, 2) : 2, false] : j.hecho ? [fila('abre'), 2 + v(120, 4), false] : [0, v(110, 6), false];
    if (j.st === 'sale') return [fila('abre'), 2 + v(120, 4), false]; if (j.st === 'lluvia') return [fila('alza'), v(120, 6), false]; if (j.st === 'luz' || j.st === 'vitral' || j.tl) return [fila('llama'), v(120, 6), false]; return [0, v(130, 6), false];
  }
  if (j.abierto) return [fila('mareo'), v(110, 6), izq]; if (j.st === 'piensa') return [fila('corre'), v(75, 6), izq];
  if (j.st === 'tajo') { const av = j.hecho ? ANG.tajo.otra : ANG.tajo.aviso; return [fila('tajo'), u < av * 0.6 ? 0 : u < av ? 1 : u < av + ANG.tajo.dura ? 2 : lim(3 + Math.floor((u - av - ANG.tajo.dura) / 60), 3, 5), izq]; }
  if (j.st === 'astillas') return [fila('astillas'), v(100, 6), izq]; if (j.st === 'sombra' && j.hecho === 3) return [fila('tajo'), lim(2 + Math.floor(u / 80), 2, 5), izq]; return [fila('quieta2'), v(130, 6), izq];
}
