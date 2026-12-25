// El Hambre: el demonio del final de verdad. No cabe en la sala: por abajo asoma la cara y por los lados las dos manos.
// Rompe las paredes a puñetazos y la sala crece; después parte el piso en siete pedazos sobre la lava y hay que saltar entre ellos; al final abre el tercer ojo.
// Se le pega a los puños cuando quedan clavados y a la cara cuando descansa en la orilla (ahí entra el doble).
// Todo lo que se ve viaja en j: mu (cuándo cayó cada pared: izquierda, derecha, arriba), pe (cuándo empezó a hundirse cada pedazo), ma (las dos manos), ro (rocas en el aire), ra (la mirada), bu (burbujas) y ca (el carril de un manotazo).
import {TAU, barajar} from './calabozo-ayudas.mjs';
export const HAM = {w: 608, h: 416, dx: 112, dy: 28, cx: 304, corte: 0.66, ojo: 0.33, rompe: [2, 0.88, 0.77], espera: [620, 520, 430],
  cara: {pecho: 78, boca: 30, ojo: 109, r: 40, rAbierta: 44, lejos: 446, pelea: 412, orilla: 336, hondo: 640},
  mano: {x: 150, y: 262, r: 28, alza: 112}, pedazo: {tiembla: 900, hunde: 400, abajo: 4200, sube: 700}, salto: {largo: 54, dura: 290, alto: 16},
  muro: {aviso: 250, pega: 1150, fin: 2150}, puno: {alza: 350, sigue: 800, fija: 220, cae: 130, queda: 1700, otra: 1500, r: 34, v: 200},
  barre: {busca: 620, aviso: 900, v: 330, alto: 42, ancho: 32}, sopla: {aviso: 850, dura: 2700, cada: 115, chorros: 6, sep: 0.46, vaiven: 0.27, v: 126, descansa: 2500},
  roca: {busca: 480, carga: 460, vuela: 1000, r: 40, brasas: [10, 12], v: 104}, parte: {pega: 1080, queda: 1000, fin: 2500}, lluvia: {cada: [900, 640], aviso: 1050, r: 13},
  abre: {baja: 1000, calla: 620, sube: 800, fin: 3500}, mira: {aviso: 850, ida: 2700, lado: 0.72, largo: 460, r: 7, descansa: 1900},
  aplauso: {busca: 640, aviso: 1000, v: 430, queda: 1500}, muerde: {baja: 700, busca: 950, aviso: 950, r: 56, queda: 2700, vuelve: 1300}, animas: {aviso: 600, dura: 2700, cada: 250, n: 7, sep: 0.4, v: 92}};
export const ATAQUES_HAM = [['puno', 'barre', 'sopla', 'roca'], ['doble', 'puno', 'sopla', 'barre', 'roca'], ['mira', 'aplauso', 'muerde', 'animas', 'doble']];
export const FILAS_HAM = [4, 4, 2, 4, 4, 4, 5], FILAS_MANO = [6, 3, 4, 4, 4, 3]; // cuántos cuadros tiene cada fila: quieta, ruge, dolor, rendido, quieta y ruge con el tercer ojo, muere · palma, puño, garra, agarra, dolor, roca
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, k) => a + (b - a) * k, suave = (k) => k * k * (3 - 2 * k), r1 = (v) => Math.round(v * 10) / 10;

// ---------- la sala y el piso ----------
export function areaHambre(j) { const m = j.mu || []; return [m[0] ? 62 : 26 + HAM.dx, m[2] ? 80 : 60 + HAM.dy, m[1] ? 546 : 358 + HAM.dx, 244]; }
export const PED = [[134, 104], [304, 96], [474, 104], [96, 204], [226, 208], [382, 208], [512, 204]]; // el centro de cada pedazo; el corte es el mismo del dibujo (art/jefes/foso.py)
export const VEC = [[1, 3, 4], [0, 2, 4, 5], [1, 5, 6], [0, 4], [3, 0, 1, 5], [4, 1, 2, 6], [5, 2]];
export function pedazoDe(x, y) { // en qué pedazo cae un punto; -1: en una grieta o afuera
  if (x < 56 || x > 552 || y < 76 || y > 248) return -1; let a = 1e9, b = 1e9, i = -1;
  for (let k = 0; k < 7; k++) { const d = Math.hypot((x - PED[k][0]) * (k < 3 ? 0.98 : 1.12), (y - PED[k][1]) * 1.35); if (d < a) { b = a; a = d; i = k; } else if (d < b) b = d; }
  return b - a > 13 ? i : -1;
}
const cerca = (x, y) => { let i = 0, m = 1e9; PED.forEach(([a, b], k) => { const d = Math.hypot(x - a, (y - b) * 1.4); if (d < m) { m = d; i = k; } }); return i; };
export function estadoPedazo(j, i, t) { // [cómo está, cuánto lleva (0..1)]
  const t0 = j.pe?.[i]; if (!t0 || t < t0) return ['firme', 0]; let e = t - t0;
  for (const k of ['tiembla', 'hunde', 'abajo', 'sube']) { if (e < HAM.pedazo[k]) return [k, e / HAM.pedazo[k]]; e -= HAM.pedazo[k]; } return ['firme', 0];
}
const libre = (j, i, t) => estadoPedazo(j, i, t)[0] === 'firme' && !(j.pe?.[i] > t), aguanta = (j, i, t) => { const s = estadoPedazo(j, i, t)[0]; return s === 'firme' || s === 'tiembla'; };
export const vecinoFirme = (j, i, t) => VEC[i].find((k) => libre(j, k, t)) ?? -1;
export function pisaHambre(j, x, y, t) { // qué pedazo te sostiene; -1: lava
  if (!j.pe) { const [a, b, c, d] = areaHambre(j); return x >= a - 6 && x <= c + 6 && y >= b - 6 && y <= d + 6 ? 0 : -1; }
  const i = pedazoDe(x, y); return i >= 0 && aguanta(j, i, t) ? i : -1;
}
// Un paso: si hay piso, se da; si hay una grieta y del otro lado un pedazo firme, se salta; si no, se resbala por el borde.
export function moverHambre(j, de, a, ang, t) {
  const i = pisaHambre(j, a.x, a.y, t); if (i >= 0) return {x: a.x, y: a.y, i}; const desde = pisaHambre(j, de.x, de.y, t);
  if (j.pe && ang != null) for (let d = 6; d <= HAM.salto.largo; d += 2) {
    const c = Math.cos(ang), s = Math.sin(ang), k = pedazoDe(a.x + c * d, a.y + s * d); if (k < 0 || k === desde) continue; if (!libre(j, k, t)) break;
    let x = a.x + c * d, y = a.y + s * d; for (let q = 8; q > 0; q -= 2) if (pedazoDe(x + c * q, y + s * q) === k) { x += c * q; y += s * q; break; } return {salta: 1, i: k, x, y};
  }
  const l = Math.hypot(a.x - de.x, a.y - de.y), g = Math.atan2(a.y - de.y, a.x - de.x);
  for (const q of [0.5, -0.5, 0.95, -0.95, 1.35, -1.35]) { const x = de.x + Math.cos(g + q) * l * Math.cos(q), y = de.y + Math.sin(g + q) * l * Math.cos(q); if (pisaHambre(j, x, y, t) === desde && desde >= 0) return {x, y, i: desde}; }
  return {x: de.x, y: de.y, i: desde};
}
// Hunde un pedazo dentro de `espera` ms, si no te deja sin salida: nunca más de tres a la vez y siempre con un vecino firme
export function hundir(J, i, espera = 0) {
  const {j, clock} = J; if (!j.pe || !(i >= 0) || !libre(j, i, clock)) return false; const malos = PED.map((_, k) => k).filter((k) => !libre(j, k, clock)), antes = j.pe[i]; if (malos.length >= 3) return false;
  j.pe[i] = Math.round(clock + espera); if ([i, ...malos].some((k) => vecinoFirme(j, k, clock) < 0)) { j.pe[i] = antes; return false; } return true;
}
const salva = (J, l) => { const {j, clock} = J, Q = HAM.pedazo; for (const i of l) { if (!j.pe) return; const s = estadoPedazo(j, i, clock)[0]; if (s === 'abajo' || s === 'hunde') j.pe[i] = Math.round(clock - Q.tiembla - Q.hunde - Q.abajo); else if (s !== 'sube') j.pe[i] = 0; } }; // para que puedas llegar a pegarle

// ---------- qué se le puede pegar y qué te pega ----------
const EXPUESTA = {clavado: 1, dolor: 1};
export const manosQuietas = (j, t) => (j.ma || []).filter((m) => EXPUESTA[m.st]).map((m) => ({x: m.x, y: m.y, r: HAM.mano.r, s: m.s, t}));
export function caraDe(j) { return j.y > 520 ? null : {x: j.x, y: j.y - HAM.cara.pecho, r: j.abierto ? HAM.cara.rAbierta : HAM.cara.r, abierta: !!j.abierto}; }
// f: cuánto le entra. Cerrada, la cara es piedra; una mano que solo está agarrada siente la mitad
export function blancosHambre(j, t) {
  const l = [], c = caraDe(j); if (c && !['entra', 'cambia', 'abre'].includes(j.st)) l.push({k: 'cara', n: 0, ...c, f: c.abierta ? 1 : 0.3});
  (j.ma || []).forEach((m, i) => { if (EXPUESTA[m.st]) l.push({k: 'mano', n: i + 1, x: m.x, y: m.y, r: HAM.mano.r, f: 1}); else if (m.st === 'agarra' && t - m.t > 420 && j.st !== 'entra') l.push({k: 'mano', n: i + 1, x: m.x, y: m.y, r: HAM.mano.r - 2, f: 0.5}); }); return l;
}
export const enBarrida = (j, x, y) => (j.ma || []).some((m) => (m.st === 'barre' || m.st === 'cierra') && Math.abs(x - m.x) < HAM.barre.ancho && Math.abs(y - m.y) < HAM.barre.alto);
export function rayoEn(j, t) { // la mirada: va, frena y vuelve. arde: ya quema
  if (!j.ra || j.st !== 'mira') return null; const [a0, a1, t0] = j.ra, e = t - t0, Q = HAM.mira; if (e < 0 || e > Q.aviso + Q.ida * 2) return null;
  const k = lim((e - Q.aviso) / Q.ida, 0, 2), a = mez(a0, a1, k <= 1 ? suave(k) : suave(2 - k)); return {x: j.x, y: j.y - HAM.cara.ojo, a, arde: e >= Q.aviso, k: lim(e / Q.aviso, 0, 1)};
}
export function hiereHambre(j, x, y, t) { // lo que quema o aplasta sin marca en el piso: desde dónde viene, o null
  if (enBarrida(j, x, y)) { const m = j.ma.find((q) => (q.st === 'barre' || q.st === 'cierra') && Math.abs(x - q.x) < HAM.barre.ancho && Math.abs(y - q.y) < HAM.barre.alto); return {k: 'mano', x: m.x - (m.st === 'cierra' ? m.s : -m.s) * -30, y: m.y}; }
  const r = rayoEn(j, t); if (r?.arde) { const dx = x - r.x, dy = y - 6 - r.y, l = dx * Math.cos(r.a) + dy * Math.sin(r.a), q = Math.abs(dy * Math.cos(r.a) - dx * Math.sin(r.a)); if (l > 0 && l < HAM.mira.largo && q < HAM.mira.r) return {k: 'rayo', x: r.x, y: r.y}; }
  return null;
}
export function empujaCara(j, x, y) { // la cara en el piso no se atraviesa
  if (!j.abierto) return null; const cy = j.y - 74, dx = (x - j.x) / 60, dy = (y - cy) / 58, l = Math.hypot(dx, dy); if (l >= 1) return null; if (l < 0.01) return [j.x, cy - 58]; return [j.x + dx / l * 60, cy + dy / l * 58];
}

// ---------- las manos: cada una lleva su propio turno ----------
const pone = (J, m, st, o) => Object.assign(m, {st, t: Math.round(J.clock), _x: m.x, _y: m.y, _z: m.z}, o);
const lleva = (m, x, y, z, k) => { const q = suave(lim(k, 0, 1)); m.x = r1(mez(m._x, x, q)); m.y = r1(mez(m._y, y, q)); m.z = r1(mez(m._z, z, q)); };
const enOrilla = (m) => [HAM.cx + m.s * HAM.mano.x, HAM.mano.y];
function pasoMano(J, m, dt) {
  const {j, yo, clock} = J, e = clock - m.t, P = HAM.puno, R = HAM.roca, [ox, oy] = enOrilla(m), A = areaHambre(j), tx = lim(yo.x + (m.lado || 0), A[0] + 8, A[2] - 8), ty = lim(yo.y, A[1] + 8, A[3] - 4);
  if (m.st === 'agarra') { const k = e / 420; lleva(m, ox, oy, 0, k); if (k < 1) m.z = r1(m.z + Math.sin(lim(k, 0, 1) * Math.PI) * 22); return; }
  if (m.st === 'alza') { lleva(m, tx, ty, HAM.mano.alza, e / P.alza); if (e >= P.alza) pone(J, m, 'sigue'); return; }
  if (m.st === 'sigue') { const dx = tx - m.x, dy = ty - m.y, l = Math.hypot(dx, dy), v = P.v * dt; if (l > 0) { const k = Math.min(1, v / l); m.x = r1(m.x + dx * k); m.y = r1(m.y + dy * k); } m.z = HAM.mano.alza + Math.round(Math.sin(e / 90) * 2);
    if (e >= P.sigue) { pone(J, m, 'fija'); J.marca({tipo: 'circulo', x: m.x, y: m.y, r: P.r, dur: P.fija + P.cae, dano: 1, puno: 1}); J.son('x-huincha', 0.5, 0.6); } return; }
  if (m.st === 'fija') { m.z = r1(HAM.mano.alza + 14 * Math.min(1, e / 140)); if (e >= P.fija) pone(J, m, 'cae'); return; }
  if (m.st === 'cae') { const k = lim(e / P.cae, 0, 1); m.z = r1(m._z * (1 - k * k)); if (k < 1) return; m.z = 0; pone(J, m, 'clavado'); golpeEnPiso(J, m, 9); if (m.anillo) J.onda(m.x, m.y, 0); m.anillo = 0; return; }
  if (m.st === 'clavado') { if (e >= (m.queda || P.queda)) { const i = pedazoDe(m.x, m.y); pone(J, m, 'agarra', {queda: 0, lado: 0}); hundir(J, i, 0); J.son('jqueja', 0.5, 0.7); } return; }
  if (m.st === 'dolor') { if (e >= HAM.aplauso.queda) pone(J, m, 'agarra'); return; }
  if (m.st === 'busca') { lleva(m, HAM.cx + m.s * 128, 330, 0, e / R.busca); if (e >= R.busca) { pone(J, m, 'carga'); J.son('x-brota', 0.6, 0.6); J.brillo('nubeR', m.x, 300, 0.9, {ms: 34}); } return; }
  if (m.st === 'carga') { lleva(m, HAM.cx + m.s * 128, 258, 96, e / (R.carga * 0.7)); if (e >= R.carga) { const x = lim(yo.x, A[0] + 6, A[2] - 6), y = lim(yo.y, A[1] + 6, A[3] - 2); pone(J, m, 'tira'); j.ro.push([r1(m.x), r1(m.y - m.z - 40), r1(x), r1(y), Math.round(clock), R.vuela]); J.marca({tipo: 'circulo', x: r1(x), y: r1(y), r: R.r, dur: R.vuela, dano: 1, roca: 1}); J.son('jroca', 0.7, 0.8); } return; }
  if (m.st === 'tira') { lleva(m, HAM.cx + m.s * 128, 240, 60, e / 160); if (e >= 380) pone(J, m, 'agarra'); return; }
  if (m.st === 'hunde') { lleva(m, ox, 470, 0, e / 700); return; }
}
function golpeEnPiso(J, m, n) { J.temblor(n); J.son('jpisa', 1, 0.7); J.son('g-crack', 0.6, 0.7); J.vfx('crater', m.x, m.y, 0.9); J.brillo('ondaPolvo', m.x, m.y, 0.6, {crece: 1.5, ms: 16}); }
const quietas = (j, clock) => j.ma.every((m) => m.st === 'agarra' && clock - m.t > 420);

// ---------- la pelea ----------
export function atacarHambre(J, st) { const {j, clock} = J; Object.assign(j, {st, at: st, t: clock, hecho: 0, abierto: 0, n: (j.n || 0) + 1}); if (st === 'rompe') j.cual = Math.max(0, j.mu.findIndex((q) => !q)); return st; }
const acerca = (j, dt, x, y, k = 5) => { const q = 1 - Math.exp(-dt * k); j.x += (x - j.x) * q; j.y += (y - j.y) * q; };
export function pensarHambre(J, dt) {
  const {j, yo, clock} = J, C = HAM.cara, pasa = (st, o) => Object.assign(j, {st, t: clock, hecho: 0, abierto: 0}, o);
  j.mu ||= [0, 0, 0]; j.ro ||= []; j.ma ||= [{s: -1, x: HAM.cx - HAM.mano.x, y: 470, z: 0, st: 'hunde', t: clock, _x: HAM.cx - HAM.mano.x, _y: 470, _z: 0}, {s: 1, x: HAM.cx, y: 140, z: 0, st: 'aplasta', t: clock, _x: HAM.cx, _y: 140, _z: 0}];
  const e = clock - j.t, [m0, m1] = j.ma, f = j.f3 ? 2 : j.pe ? 1 : 0, una = (n) => { if (j.hecho >= n) return false; j.hecho = n; return true; };
  if (J.intro && j.st !== 'entra') { j.t = clock; return; }
  for (const m of j.ma) pasoMano(J, m, dt); rocas(J); if (f && !['cambia', 'abre', 'entra'].includes(j.st)) lluvia(J, f);
  switch (j.st) {
    case 'entra': { // la mano que aplastó el portal se devuelve a la orilla, sale la otra y recién ahí asoma la cara
      if (e > 650 && una(1)) { pone(J, m1, 'agarra'); J.son('x-huincha', 0.5, 0.5); } if (e > 900 && una(2)) { pone(J, m0, 'agarra'); J.temblor(5); J.son('jpisa', 0.7, 0.8); J.brillo('nubeR', m0.x, 300, 0.9, {ms: 34}); }
      const k = lim((e - 1250) / 1000, 0, 1); j.x = HAM.cx; j.y = mez(C.hondo, C.pelea, 1 - (1 - k) ** 3); if (e > 1250 && una(3)) { J.temblor(7); J.son('x-tiembla', 0.9, 0.7); } if (e > 1950 && una(4)) { J.temblor(12); J.son('jrugido', 1, 0.6); }
      if (e > 2800 && !J.intro) { j.entrando = false; pasa('piensa'); } return; }
    case 'piensa': { acerca(j, dt, HAM.cx + lim((yo.x - HAM.cx) * 0.32, -78, 78), C.lejos, 3); j.at = null; j.bo = null; if (e < HAM.espera[f] || !quietas(j, clock)) return;
      const k = j.pe ? -1 : j.mu.findIndex((q, i) => !q && j.hp <= j.max * HAM.rompe[i]); if (k >= 0) { atacarHambre(J, 'rompe'); j.cual = k; return; }
      if (j.pe && !j.f3 && j.hp <= j.max * HAM.ojo) return void atacarHambre(J, 'abre'); return void atacarHambre(J, barajar(j, ATAQUES_HAM[f], J.azar)); }
    case 'rompe': return rompe(J, dt, e, una, pasa);
    case 'puno': { acerca(j, dt, HAM.cx, C.pelea + 14); const a = una(1) ? (yo.x < HAM.cx ? 0 : 1) : null; if (a != null) { j.cual = a; pone(J, j.ma[a], 'alza'); J.son('jqueja', 0.5, 0.6); } if (e > HAM.puno.otra && una(2)) pone(J, j.ma[1 - j.cual], 'alza'); if (j.hecho === 2 && e > HAM.puno.otra + 400 && quietas(j, clock)) pasa('piensa'); return; }
    case 'doble': { acerca(j, dt, HAM.cx, C.pelea); if (una(1)) { const l = J.azar() < 0.5 ? -1 : 1; pone(J, m0, 'alza', {anillo: 1, lado: l < 0 ? 0 : -86, queda: 1500}); pone(J, m1, 'alza', {anillo: 1, lado: l < 0 ? 86 : 0, queda: 1500}); J.son('jrugido', 0.6, 0.75); } if (e > 900 && quietas(j, clock)) pasa('piensa'); return; }
    case 'barre': return barre(J, dt, e, una, pasa, f);
    case 'sopla': { const Q = HAM.sopla; acerca(j, dt, HAM.cx, C.pelea); if (una(1)) J.son('x-vapor', 0.8, 0.6); if (e > Q.aviso && una(2)) { j.tk = clock; J.temblor(5); J.son('jrugido', 0.9, 0.7); }
      while (j.hecho === 2 && j.tk <= clock && j.tk < j.t + Q.aviso + Q.dura) { const u = j.tk - j.t - Q.aviso, g = Q.vaiven * Math.sin(u / (f ? 1900 : 2400) * TAU) + (f && Math.floor(u / 900) % 2 ? Q.sep / 2 : 0); j.tk += Q.cada; for (let i = 0; i < Q.chorros; i++) { const a = -Math.PI / 2 + (i - (Q.chorros - 1) / 2) * Q.sep + g; if (Math.sin(a) < -0.1) J.bala(j.x + Math.cos(a) * 16, j.y - C.boca + Math.sin(a) * 10, a, Q.v, 'brasa', {vida: 3600}); } }
      if (e > Q.aviso + Q.dura) descansa(J, pasa, Q.descansa); return; }
    case 'resuella': acerca(j, dt, HAM.cx, C.orilla, 5); if (e > 300 && una(1)) { J.temblor(7); J.son('jpisa', 0.9, 0.6); J.son('jqueja', 0.8, 0.6); J.brillo('ondaPolvo', j.x, 246, 1, {crece: 1.6, ms: 16}); } if (e > j.dura) pasa('piensa'); return;
    case 'roca': { acerca(j, dt, HAM.cx, C.pelea + 14); const n = f ? 3 : 2; for (let i = 0; i < n; i++) if (e > i * 900 && j.hecho === i) { const m = j.ma[(i + (j.n & 1)) % 2]; if (m.st !== 'agarra' || clock - m.t < 420) break; j.hecho = i + 1; pone(J, m, 'busca'); } if (j.hecho === n && !j.ro.length && quietas(j, clock)) pasa('piensa'); return; }
    case 'cambia': return parte(J, dt, e, pasa);
    case 'abre': return abre(J, dt, e, una, pasa);
    case 'mira': { const Q = HAM.mira, y = C.pelea; if (una(1)) { j.ra = null; J.son('g-hechizo', 0.8, 0.6); } acerca(j, dt, HAM.cx, y, 7); if (e > 260 && una(2)) { const a = Math.atan2(yo.y - 6 - (y - C.ojo), yo.x - HAM.cx), l = J.azar() < 0.5 ? -1 : 1; j.ra = [r3(lim(a + l * Q.lado, -2.86, -0.28)), r3(lim(a - l * Q.lado, -2.86, -0.28)), Math.round(clock)]; }
      if (e > 260 + Q.aviso && una(3)) { J.temblor(6); J.son('c-rayo', 0.9, 0.6); } if (e > 260 + Q.aviso + Q.ida * 2 + 200) { j.ra = null; descansa(J, pasa, Q.descansa); } return; }
    case 'aplauso': return aplauso(J, dt, e, una, pasa);
    case 'muerde': return muerde(J, dt, e, una, pasa);
    case 'mareo': if (e > j.dura) { hundir(J, pedazoDe(j.x, j.y - C.pecho), 0); pasa('baja'); J.son('jqueja', 0.7, 0.6); } return;
    case 'baja': { const k = lim(e / 520, 0, 1); if (k < 1 && !j.hecho) { j.y = mez(j.bo[1] + C.pecho, j.bo[1] + C.pecho + 230, k * k); return; } if (una(1)) { j.bo = null; j.x = HAM.cx; j.y = C.hondo; } acerca(j, dt, HAM.cx, C.lejos, 5); if (e > HAM.muerde.vuelve) pasa('piensa'); return; }
    case 'animas': { const Q = HAM.animas; acerca(j, dt, HAM.cx, C.pelea); if (una(1)) J.son('x-fatuo', 0.9, 0.7); if (e > Q.aviso && una(2)) j.tk = clock;
      while (j.hecho === 2 && j.tk <= clock && j.tk < j.t + Q.aviso + Q.dura) { const i = Math.round((j.tk - j.t - Q.aviso) / Q.cada), g = (((i * 0.13) % Q.sep) - Q.sep / 2) * (j.n & 1 ? 1 : -1); j.tk += Q.cada; J.son('x-fatuo', 0.35, 0.9 + (i % 4) * 0.12); for (let k = 0; k < Q.n; k++) { const a = -Math.PI / 2 + (k - (Q.n - 1) / 2) * Q.sep + g; J.bala(j.x + Math.cos(a) * 22, j.y - 60 + Math.sin(a) * 16, a, Q.v, 'fatuo', {vida: 4200}); } }
      if (e > Q.aviso + Q.dura + 300) pasa('piensa'); return; }
    default: return void pasa('piensa');
  }
}
const r3 = (v) => Math.round(v * 1000) / 1000;
function descansa(J, pasa, ms) { pasa('resuella', {abierto: 1, dura: ms}); salva(J, [4, 5]); } // la cara cae sobre la orilla, entre los dos pedazos de abajo
function rocas(J) {
  const {j, clock} = J, R = HAM.roca, l = j.ro.filter((r) => clock >= r[4] + r[5]); if (!l.length) return; j.ro = j.ro.filter((r) => clock < r[4] + r[5]);
  for (const [, , x, y] of l) { const n = R.brasas[j.pe ? 1 : 0], a0 = J.azar() * TAU; J.temblor(7); J.son('jroca', 1, 0.7); J.son('g-explosion', 0.5, 0.8); J.vfx('crater', x, y, 0.8); J.brillo('nubeR', x, y - 6, 1, {ms: 32}); for (let i = 0; i < n; i++) J.bala(x, y - 6, a0 + i / n * TAU, R.v, 'brasa', {vida: 2600}); if (j.pe && j.f2) hundir(J, pedazoDe(x, y), 700); }
}
function lluvia(J, f) { // brasas del techo: una para quien juega y el resto donde caiga
  const {j, yo, clock} = J, Q = HAM.lluvia; if (!j._ll) { j._ll = clock + 700; return; } if (clock < j._ll) return; j._ll = clock + Q.cada[f - 1] * (0.8 + 0.4 * J.azar()) * (j.abierto ? 1.6 : 1);
  let x = yo.x + (J.azar() - 0.5) * 30, y = yo.y + (J.azar() - 0.5) * 20; if (J.azar() < 0.55 || pedazoDe(x, y) < 0) { const l = PED.map((_, k) => k).filter((k) => aguanta(j, k, clock)), [a, b] = PED[l[Math.floor(J.azar() * l.length)] ?? 1]; x = a + (J.azar() - 0.5) * 60; y = b + (J.azar() - 0.5) * 34; if (pedazoDe(x, y) < 0) { x = a; y = b; } }
  J.marca({tipo: 'circulo', brasa: 1, x: Math.round(x), y: Math.round(y), r: Q.r, dur: Q.aviso, dano: 1});
}
function rompe(J, dt, e, una, pasa) { // un puñetazo desde afuera y la pared se viene adentro
  const {j, clock} = J, Q = HAM.muro, k = j.cual, [m0, m1] = j.ma, [x0, , x1] = areaHambre(j), l = k === 0 ? [m0] : k === 1 ? [m1] : [m0, m1]; acerca(j, dt, HAM.cx + (k === 0 ? -60 : k === 1 ? 60 : 0), HAM.cara.pelea);
  const lejos = (m) => k === 2 ? [HAM.cx + m.s * 84, 74, 118] : [HAM.cx + m.s * 262, 168, 44], cerca_ = (m) => k === 2 ? [HAM.cx + m.s * 84, 70, 0] : [HAM.cx + m.s * 178, 160, 18];
  if (una(1)) { for (const m of l) pone(J, m, 'puño'); J.son('jqueja', 0.6, 0.6); }
  if (e > Q.aviso && una(2)) { const s = k === 1 ? -1 : 1, bx = k === 1 ? x1 : x0; if (k === 2) for (const x of [-120, -42, 42, 120]) J.marca({tipo: 'circulo', x: HAM.cx + x, y: 104 + Math.abs(x) * 0.06, r: 22, dur: Q.pega - Q.aviso, dano: 1}); else for (const [x, y] of [[30, 116], [44, 164], [28, 214]]) J.marca({tipo: 'circulo', x: bx + s * x, y, r: 22, dur: Q.pega - Q.aviso, dano: 1}); }
  if (j.hecho < 4) for (const m of l) { if (e < Q.pega - 160) { lleva(m, ...lejos(m), e / 620); if (e > 700) m.x = r1(m.x + Math.sin(e / 18) * 1.5); } else { if (m.st === 'puño') pone(J, m, 'pega'); const q = lim((clock - m.t) / 150, 0, 1), [x, y, z] = cerca_(m); m.x = r1(mez(m._x, x, q * q)); m.y = r1(mez(m._y, y, q * q)); m.z = r1(mez(m._z, z, q * q)); } }
  if (e >= Q.pega && una(4)) { cae(J, k, k === 1 ? x1 + 6 : x0 - 6); J.temblor(12); J.lento?.(0.3, 320); J.son('g-explosion', 0.9, 0.6); J.son('jroca', 1, 0.6); }
  if (e > Q.pega + 420 && una(5)) for (const m of l) pone(J, m, 'agarra'); if (e > Q.fin) pasa('piensa');
}
function cae(J, k, x) { // los escombros salen volando hacia la sala
  const {j, clock} = J; j.mu[k] = Math.round(clock); const n = k === 2 ? 10 : 8;
  for (let i = 0; i < n; i++) { const g = (i + 0.5) / n * 2 - 1, v = 105 + J.azar() * 60; if (k === 2) J.bala(HAM.cx + g * 150, 84, Math.PI / 2 - g * 0.5 + (J.azar() - 0.5) * 0.4, v, 'ladrillo', {gira: 6, vida: 2600}); else J.bala(x + (k ? -4 : 4), 160 + g * 62, (k ? Math.PI : 0) + (k ? -1 : 1) * g * 0.95, v, 'ladrillo', {gira: 6, vida: 2600}); }
  if (k === 2) for (const q of [-100, 0, 100]) J.brillo('humo', HAM.cx + q, 76, 1.2, {ms: 34}); else for (const y of [100, 160, 220]) J.brillo('humo', x, y, 1.2, {ms: 34});
}
function barre(J, dt, e, una, pasa, f) { // un manotazo de lado a lado; desde la segunda fase, la otra mano barre después por el otro carril
  const {j, yo, clock} = J, Q = HAM.barre, [x0, y0, x1, y1] = areaHambre(j), carril = (y) => lim(y, y0 + 36, y1 - 36); acerca(j, dt, HAM.cx, HAM.cara.pelea + 14); const total = f ? 2 : 1;
  if (una(1)) { j.cual = yo.x < HAM.cx ? 1 : 0; j.va = 0; pone(J, j.ma[j.cual], 'palmas'); j.tb = clock; J.son('x-huincha', 0.7, 0.5); }
  const m = j.ma[(j.cual + j.va) % 2], u = clock - j.tb, fuera = m.s < 0 ? x0 - 34 : x1 + 34, llega = m.s < 0 ? x1 + 34 : x0 - 34; if (j.hecho >= 9) { if (quietas(j, clock)) pasa('piensa'); return; }
  if (m.st === 'palmas') {
    if (u < Q.busca) { j.ca = null; lleva(m, fuera, carril(yo.y), 12, u / 420); if (u > 420) m.y = r1(carril(yo.y)); } else if (!j.ca) { j.ca = [r1(carril(yo.y)), Q.alto, m.s, Math.round(clock)]; m.y = j.ca[0]; m.x = fuera; }
    if (u >= Q.busca) m.x = r1(fuera + m.s * 16 * Math.min(1, (u - Q.busca) / 200)); if (u >= Q.aviso) { pone(J, m, 'barre', {z: 0}); J.son('c-varita', 0.9, 0.5); J.temblor(4); } return;
  }
  if (m.st === 'barre') { m.x = r1(m.x - m.s * Q.v * dt); j._p = (j._p || 0) + dt; if (j._p > 0.07) { j._p = 0; J.brillo('humo', m.x + m.s * 20, m.y + 14, 0.6, {ms: 26}); } if ((m.x - llega) * m.s <= 0) { j.ca = null; pone(J, m, 'agarra'); j.va++; if (j.va >= total) j.hecho = 9; else { j.tb = clock - 120; pone(J, j.ma[(j.cual + j.va) % 2], 'palmas'); } } }
}
function parte(J, dt, e, pasa) { // los dos puños al medio y el piso se abre
  const {j, clock} = J, Q = HAM.parte, C = HAM.cara; j.entrando = false; if (!j.pa) { j.pa = 1; Object.assign(j, {ro: [], ra: null, ca: null, at: null, bo: null}); for (const m of j.ma) pone(J, m, 'puño', {anillo: 0, lado: 0, queda: 0}); J.marca({tipo: 'circulo', x: HAM.cx, y: 160, r: 56, dur: Q.pega, dano: 1}); J.son('jrugido', 1, 0.55); J.temblor(7); }
  acerca(j, dt, HAM.cx, C.pelea, 4);
  if (j.pa === 1) for (const m of j.ma) { const X = HAM.cx + m.s * 38; if (e < Q.pega - 150) { lleva(m, X, 162, 158, e / 640); m.x = r1(m.x + Math.sin(e / 16) * Math.min(2, e / 300)); } else { const k = lim((e - Q.pega + 150) / 150, 0, 1); m.x = X; m.y = 162; m.z = r1(158 * (1 - k * k)); } }
  if (e >= Q.pega && j.pa === 1) { j.pa = 2; j.mu.forEach((q, k) => { if (!q) cae(J, k, k === 1 ? 476 : 132); }); j.pe = PED.map(() => 0); for (const m of j.ma) { pone(J, m, 'clavado', {queda: Q.queda, z: 0}); golpeEnPiso(J, m, 9); } J.temblor(16); J.lento?.(0.2, 620); J.son('g-explosion', 1, 0.5); J.brillo('flashR', HAM.cx, 160, 2.4, {ms: 22}); j._ll = clock + 2600; }
  if (j.pa === 2 && e > Q.fin && quietas(j, clock)) pasa('piensa');
}
function abre(J, dt, e, una, pasa) { // se hunde, se calla todo, y vuelve con el tercer ojo
  const {j, clock} = J, Q = HAM.abre, C = HAM.cara; if (una(1)) { for (const m of j.ma) pone(J, m, 'hunde'); J.son('jqueja', 1, 0.5); J.temblor(6); Object.assign(j, {ro: [], ra: null, ca: null}); }
  if (e < Q.baja + Q.calla) { acerca(j, dt, HAM.cx, C.hondo + 20, 4.4); if (e > Q.baja && una(2)) salva(J, PED.map((_, i) => i)); return; }
  if (una(3)) { j.f3 = 1; j.y = C.hondo - 10; J.temblor(8); J.son('x-tiembla', 1, 0.6); J.brillo('nubeR', HAM.cx, 320, 1.6, {ms: 34}); } const k = lim((e - Q.baja - Q.calla) / Q.sube, 0, 1); j.x = HAM.cx; j.y = mez(C.hondo - 10, C.pelea - 10, 1 - (1 - k) ** 3);
  if (e > Q.baja + Q.calla + Q.sube * 0.8 && una(4)) { J.temblor(14); J.lento?.(0.25, 460); J.son('jrugido', 1, 0.5); J.son('x-coro', 0.6, 0.6); J.brillo('flashM', HAM.cx, j.y - C.ojo, 2, {ms: 22}); for (const m of j.ma) pone(J, m, 'agarra'); } if (e > Q.fin && quietas(j, clock)) pasa('piensa');
}
function aplauso(J, dt, e, una, pasa) {
  const {j, yo, clock} = J, Q = HAM.aplauso, [x0, y0, x1, y1] = areaHambre(j), y = lim(yo.y, y0 + 30, y1 - 30), [m0, m1] = j.ma; acerca(j, dt, HAM.cx, HAM.cara.pelea);
  if (una(1)) { for (const m of j.ma) pone(J, m, 'palmas'); J.son('x-huincha', 0.8, 0.45); } const fuera = (m) => m.s < 0 ? x0 - 28 : x1 + 28;
  if (j.hecho === 1) for (const m of j.ma) { lleva(m, fuera(m), y, 14, e / 420); if (e > 420) m.y = r1(y); }
  if (e > Q.busca && una(2)) { j.ca = [r1(y), HAM.barre.alto - 4, 0, Math.round(clock)]; j.cx = r1(lim(yo.x, x0 + 44, x1 - 44)); }
  if (j.hecho === 2) for (const m of j.ma) { m.y = j.ca[0]; m.x = r1(fuera(m) + m.s * 18 * Math.min(1, (e - Q.busca) / 240)); }
  if (e > Q.aviso && una(3)) { for (const m of j.ma) pone(J, m, 'cierra', {z: 0}); j.tc = Math.max(...j.ma.map((m) => Math.abs(m.x - j.cx))) / Q.v * 1000; J.son('c-varita', 1, 0.45); }
  if (j.hecho === 3) { const k = lim((clock - m0.t) / j.tc, 0, 1); for (const m of j.ma) m.x = r1(mez(m._x, j.cx + m.s * 34, k ** 1.5)); if (k >= 1) { j.hecho = 4; const p = {x: j.cx, y: j.ca[0]}; j.ca = null; for (const m of j.ma) pone(J, m, 'dolor'); J.golpe(p.x, p.y, 44); J.temblor(11); J.lento?.(0.35, 220); J.son('jchoque', 1, 0.6); J.son('g-explosion', 0.6, 0.7); J.brillo('ondaFuego', p.x, p.y, 0.8, {crece: 1.8, ms: 16}); J.onda(p.x, p.y, 0); } }
  if (j.hecho === 4 && quietas(j, clock)) pasa('piensa');
}
function muerde(J, dt, e, una, pasa) { // se hunde, te busca por debajo (se ven las burbujas) y sale mordiendo el pedazo
  const {j, yo, clock} = J, Q = HAM.muerde, C = HAM.cara; if (una(1)) { J.son('jqueja', 0.7, 0.5); J.brillo('nubeR', j.x, 330, 1.4, {ms: 34}); j.bu = null; } acerca(j, dt, j.x, C.hondo + 20, 5);
  if (e < Q.baja) return; if (una(2)) { j.bu = [HAM.cx, 250]; J.son('x-tiembla', 0.7, 0.8); }
  if (j.hecho === 2) { const dx = yo.x - j.bu[0], dy = yo.y - j.bu[1], l = Math.hypot(dx, dy), k = Math.min(1, 300 * dt / Math.max(1, l)); j.bu = [r1(j.bu[0] + dx * k), r1(j.bu[1] + dy * k)]; }
  if (e > Q.baja + Q.busca && una(3)) { const [x, y] = j.bu, i = pedazoDe(x, y) >= 0 ? pedazoDe(x, y) : cerca(x, y), [px, py] = PED[i]; let q = 0.25, a = mez(x, px, q), b = mez(y, py, q); while (pedazoDe(a, b) !== i && q < 1) { q += 0.15; a = mez(x, px, q); b = mez(y, py, q); } j.bu = [Math.round(a), Math.round(b)]; J.marca({tipo: 'circulo', x: j.bu[0], y: j.bu[1], r: Q.r, dur: Q.aviso, dano: 1, boca: 1}); J.temblor(5); J.son('x-tiembla', 1, 1.1); salva(J, [i]); }
  if (e > Q.baja + Q.busca + Q.aviso && una(4)) { const [x, y] = j.bu; j.bu = null; Object.assign(j, {x, y: y + C.pecho}); salva(J, VEC[pedazoDe(x, y)] || []); pasa('mareo', {abierto: 1, dura: Q.queda, bo: [x, y]}); J.temblor(14); J.lento?.(0.3, 320); J.son('jgolpe', 1, 0.5); J.son('jrugido', 0.8, 0.8); J.brillo('nubeR', x, y, 1.6, {ms: 34}); J.brillo('ondaFuego', x, y, 1, {crece: 1.8, ms: 16}); J.onda(x, y, -480); /* el anillo sale de debajo de su cara */ }
}

// ---------- los cuadros ----------
const bucle = (t, ms, n) => Math.floor(t / ms) % n;
export function cuadroHambre(j, t) { // [fila, columna] de demonio.png
  const e = Math.max(0, t - j.t), q = j.f3 ? 4 : 0, ruge = [q + 1, bucle(t, 90, 4)], quieta = [q, bucle(t, 190, 4)];
  if (j.muerto || j.st === 'muere') { const d = t - (j.muerto || j.t); return [6, d < 1500 ? bucle(d, 110, 2) : d < 2100 ? 2 : d < 2900 ? 3 : 4]; }
  if (j.st === 'resuella' || j.st === 'mareo') return [3, bucle(e, 210, 4)]; if (j.st === 'baja') return j.hecho ? quieta : [3, bucle(e, 90, 4)];
  if (j.st === 'entra') return e > 1900 && e < 3000 ? ruge : quieta; if (j.st === 'cambia') return e < 420 ? [2, bucle(e, 90, 2)] : e < 2000 ? ruge : quieta; if (j.st === 'abre') return e < HAM.abre.baja + HAM.abre.calla ? [2, bucle(e, 120, 2)] : e > 2200 && e < 3300 ? ruge : quieta;
  if (j.st === 'sopla' || j.st === 'animas') return ruge; if (j.st === 'rompe' && e > HAM.muro.pega - 160 && e < HAM.muro.pega + 700) return ruge; if (j.st === 'doble' && e < 700) return ruge; return quieta;
}
const FILA = {palmas: 0, barre: 0, cierra: 0, aplasta: 0, alza: 1, sigue: 1, fija: 1, cae: 1, clavado: 1, 'puño': 1, pega: 1, busca: 2, carga: 2, tira: 0, agarra: 3, hunde: 3, dolor: 4};
export function cuadroMano(m, t) { // [fila, columna] de demonio-mano.png
  const e = Math.max(0, t - m.t), f = FILA[m.st] ?? 3; if (f === 1) return [1, m.st === 'clavado' ? 1 + bucle(e, 200, 2) : m.st === 'fija' || m.st === 'cae' ? 1 : 0]; if (f === 0) return [0, m.st === 'aplasta' ? 0 : bucle(e, 70, 6)]; return [f, bucle(e, f === 4 ? 80 : 210, 4)];
}
