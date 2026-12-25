// El Capitán Salva y Berta, su cañón: el otro jefe de la Fortaleza. Montado la maneja como un vehículo: acelera, dobla de a poco, dispara y retrocede, y va dejando
// pólvora que después prende. Sus balas grandes ruedan, rebotan en las murallas y se devuelven de un golpe. Con poca vida se baja: él te persigue con la alabarda y Berta dispara sola.
// Una bala grande es [número, x, y, vx, vy, desde cuándo, rebotes que aguanta, 1 si es tuya]: de ahí sale dónde va, igual en todas las pantallas.
import {TAU, barajar, ayudas} from './calabozo-ayudas.mjs';
export const CAP = {corte: 0.4, r: 18, rPie: 11, v: [62, 76], gira: [2.5, 3.1], piensa: [1050, 780, 700, 480], vPie: [60, 72], mareo: 2100, hiere: 0.035, baja: 1000,
  abanico: {aviso: 470, cada: 430, n: 7, abre: 0.2, v: 130, patada: 105, fin: 460},
  rebota: {aviso: 640, fija: 170, cada: 150, abre: 0.3, v: 150, botes: 3, fin: 520},
  carga: {aviso: 660, otra: 480, fija: 180, v: 325, mareo: 1250},
  reguero: {aviso: 420, v: 205, tramos: 4, largo: [72, 160], paso: 12, max: 60, corre: 20, dura: 540, espera: 460, r: 9, gira: 7},
  estocada: {aviso: 400, otra: 300, fija: 110, dura: 240, v: 430, cobra: 190, fin: 850}, barrido: {aviso: 430, otra: 480, r: 46, dura: 260, fin: 700}, salto: {aviso: 260, vuela: 480, alto: 26, r: 30, clavado: 850}, orden: {aviso: 460, dura: 1350},
  berta: {v: 24, gira: 1.6, aviso: 640, fija: 170, cada: [2300, 1650], aguanta: 6, humo: 4300, vb: 140, parte: 0.5}};
export const ATAQUES_CAP = [['abanico', 'rebota', 'carga', 'reguero'], ['carga', 'rebota', 'reguero', 'abanico']], ATAQUES_PIE = [['estocada', 'barrido', 'salto', 'orden'], ['estocada', 'salto', 'orden', 'barrido']];
export const BOLA = {r: 10, xa: 36, xb: 348, ya: 68, yb: 198, v: 270};

// ---------- las balas grandes ----------
const dobla = (v, a, b) => { const L = b - a, m = (((v - a) % (2 * L)) + 2 * L) % (2 * L); return m <= L ? a + m : a + 2 * L - m; }, veces = (v, a, b) => Math.abs(Math.floor((v - a) / (b - a)));
export function bolaEn(o, t) { const s = Math.max(0, t - o[5]) / 1000, x = o[1] + o[3] * s, y = o[2] + o[4] * s, b = veces(x, BOLA.xa, BOLA.xb) + veces(y, BOLA.ya, BOLA.yb); return {x: dobla(x, BOLA.xa, BOLA.xb), y: dobla(y, BOLA.ya, BOLA.yb), b, fin: b > o[6]}; }
export function caminoBola(o) { // las esquinas de su recorrido, para avisar por dónde va a pasar
  let [, x, y, vx, vy] = o; const l = [[x, y]]; for (let i = 0; i <= o[6]; i++) { const tx = vx > 0 ? (BOLA.xb - x) / vx : vx < 0 ? (BOLA.xa - x) / vx : 1e9, ty = vy > 0 ? (BOLA.yb - y) / vy : vy < 0 ? (BOLA.ya - y) / vy : 1e9, t = Math.min(tx, ty); x += vx * t; y += vy * t; l.push([x, y]); if (tx <= ty) vx = -vx; else vy = -vy; } return l;
}
const bolaDe = (x, y, a, v, botes, clock) => [0, Math.max(BOLA.xa + 1, Math.min(BOLA.xb - 1, x + Math.cos(a) * 28)), Math.max(BOLA.ya + 1, Math.min(BOLA.yb - 1, y + Math.sin(a) * 16)), Math.cos(a) * v, Math.sin(a) * v, clock, botes, 0];
function tiraBola(J, x, y, a, v, botes) { const {j, clock} = J, o = bolaDe(x, y, a, v, botes, clock); if ((j.bolas ||= []).length >= 8) return; j.nb = (j.nb || 0) + 1; o[0] = j.nb; j.bolas.push(o.map((k) => Math.round(k * 100) / 100)); }
// Los ángulos en que va a tirar las grandes, y las que tiraría ahora (para dibujar el camino antes)
export const angulosRebota = (j) => { const Q = CAP.rebota, s = j.sen || 1; return j.hp < j.max * 0.7 ? [0, Q.abre * s, -Q.abre * s] : [0, Q.abre * 1.3 * s]; }; // la primera viene derecho a ti
export function miras(j) {
  if (j.st === 'rebota') return angulosRebota(j).slice(j.hecho).map((g) => caminoBola(bolaDe(j.x, j.y, j.dir + g, CAP.rebota.v, 1, 0)));
  const c = j.can; return c && c.st === 'apunta' && c.n % 2 ? [caminoBola(bolaDe(c.x, c.y, c.a, CAP.berta.vb, 1, 0))] : [];
}
// Le pegaste a una bala grande hacia `a`: sale disparada para ese lado, y si por ahí está el capitán, derecho a él
export function mandarBola(J, n, a) {
  const {j, clock} = J, o = j.bolas?.find((b) => b[0] === n); if (!o || o[7] || j.muerto) return false; const p = bolaEn(o, clock); if (p.fin) return false;
  const g = Math.atan2(j.y - p.y, j.x - p.x), dif = Math.abs(Math.atan2(Math.sin(g - a), Math.cos(g - a))), b = dif < 0.8 ? g : a; Object.assign(o, [o[0], p.x, p.y, Math.cos(b) * BOLA.v, Math.sin(b) * BOLA.v, clock, 1, 1]); return true;
}
// ---------- la pólvora: 0 en el piso, 1 ardiendo, 2 quemada. i se cuenta desde la punta que se prende ----------
export const polvoraEn = (j, i, t) => { const e = t - j.polT - i * CAP.reguero.corre; return !j.polT || e < 0 ? 0 : e < CAP.reguero.dura ? 1 : 2; };

// ---------- moverse ----------
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dif = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), hacia = (a, b, m) => { const d = dif(a, b); return Math.abs(d) <= m ? b : a + Math.sign(d) * m; };
function rueda(J, v, dt) { const {j} = J, x = j.x + Math.cos(j.dir) * v * dt, y = j.y + Math.sin(j.dir) * v * dt; j.x = x; j.y = y; J.chocar(j, j.r); return Math.abs(j.x - x) + Math.abs(j.y - y) > 0.4; } // true: dio contra un muro
function maneja(J, v, g, dt) { // te ronda como quien maneja: de lejos se acerca, de cerca se abre, y dobla antes del muro
  const {j, yo} = J, d = Math.hypot(yo.x - j.x, yo.y - j.y), a = Math.atan2(yo.y - j.y, yo.x - j.x), px = j.x + Math.cos(j.dir) * 46, py = j.y + Math.sin(j.dir) * 34, s = j.sen || 1;
  const meta = px < 46 || px > 338 || py < 74 || py > 194 ? Math.atan2(132 - j.y, 192 - j.x) : a + (d > 135 ? 0.35 : d < 84 ? 2.2 : 1.4) * s; j.dir = hacia(j.dir, meta, g * dt); rueda(J, v, dt);
}
const patada = (j, a, v) => { j.ix = -Math.cos(a) * v; j.iy = -Math.sin(a) * v; }; // el retroceso
export const boca = (x, y, a) => [x + Math.cos(a) * 30, y - 21 + Math.sin(a) * 11];
function truena(J, o, a, fuerte = 1) { const [x, y] = boca(o.x, o.y, a); J.son('x-canon', 0.8 * fuerte, 0.94 + J.azar() * 0.12); J.temblor(3 * fuerte + 1); J.vfx('polvoC', x, y, 0.7); }
function abanico(J, o, a, n, abre, v) { truena(J, o, a); const [x, y] = boca(o.x, o.y, a); for (let i = 0; i < n; i++) J.bala(x, y, a + (i - (n - 1) / 2) * abre, v, 'balin'); }

// ---------- la pelea ----------
export function pensarCapitan(J, dt) {
  const {j, yo, clock} = J, A = ayudas(J, dt), {e, a, d, pasa, cansado} = A, pie = !!j.can, f = pie ? (j.hp < j.max * 0.18 ? 1 : 0) : j.hp < j.max * 0.7 ? 1 : 0; j.dir ??= Math.PI / 2; j.bolas ||= [];
  if (j.ix || j.iy) { j.x += j.ix * dt; j.y += j.iy * dt; const k = Math.exp(-dt * 8); j.ix *= k; j.iy *= k; if (Math.abs(j.ix) + Math.abs(j.iy) < 2) j.ix = j.iy = 0; J.chocar(j, j.r); }
  if (j.polT && clock > j.polT + (j.pol?.length || 0) / 2 * CAP.reguero.corre + CAP.reguero.dura + 250) { j.pol = []; j.polT = 0; }
  const marea = (txt) => { if (j.pol?.length && !j.polT) j.pol = []; j.ix = j.iy = 0; cansado('mareado', CAP.mareo); J.son('jqueja', 0.7); J.vfx('mareo', j.x, j.y - (pie ? 62 : 80), 0.8); if (txt) J.flota(txt, lim(j.x, 80, 304), j.y - (pie ? 76 : 92), '#ffe08a', false, 1800); };
  for (const o of [...j.bolas]) { // las tuyas lo marean siempre; a pie, también las de Berta que ya rebotaron
    const p = bolaEn(o, clock); if (p.fin) { j.bolas.splice(j.bolas.indexOf(o), 1); continue; } J.roza(p.x, p.y, 13);
    if (j.st !== 'entra' && j.st !== 'cambia' && !j.z && (o[7] || (pie && p.b)) && Math.hypot(p.x - j.x, p.y - j.y) < j.r + BOLA.r + 2) { j.bolas.splice(j.bolas.indexOf(o), 1); J.temblor(7); J.son('jchoque', 0.9); J.hiere(j.max * CAP.hiere, Math.atan2(j.y - p.y, j.x - p.x)); if (!j.abierto) marea(o[7] ? '' : '¡Berta, a mí no!'); }
    else if (o[7] && pie && j.can.st !== 'humo' && Math.hypot(p.x - j.can.x, p.y - j.can.y) < 26) { j.bolas.splice(j.bolas.indexOf(o), 1); J.temblor(5); recalienta(J); }
  }
  if (j.st === 'entra') { // baja por la puerta, saluda con un cañonazo al aire y recién ahí empieza
    if (!j.hecho) { j.hecho = 1; j.y = 60; j.dir = Math.PI / 2; J.son('x-ruedas', 0.6); } j.y = 60 + 58 * Math.min(1, e / 1100); // llega hasta el emblema: más arriba, en el celular se le cortaría la cara
    if (j.hecho === 1 && e > 1350) { j.hecho = 2; j.tir = clock; truena(J, j, Math.PI / 2, 0.8); } if (e > 1900 && !J.intro) { j.entrando = false; j.r = CAP.r; pasa('piensa'); } return;
  }
  if (J.intro) { j.t = clock; return; }
  if (j.st === 'cambia') { // se baja; Berta queda sola y sigue
    j.entrando = false; if (!j.hecho) { j.hecho = 1; j.bolas = []; j.pol = []; j.polT = 0; j.ix = j.iy = 0; J.son('x-ruedas', 0.5, 0.7); } if (e < CAP.baja) return; const s = Math.cos(j.dir) < -0.01 ? 1 : -1;
    j.can = {x: j.x, y: j.y, a: s < 0 ? 0.6 : Math.PI - 0.6, st: 'quieta', t: clock, g: 0, n: 0, prox: clock + 1500}; j.x += 12 * s; j.y += 8; j.r = CAP.rPie; j.tir = 0; J.chocar(j, j.r); pasa(J.grupo ? 'espera' : 'piensa'); return;
  }
  if (j.st === 'espera') { if (e > 1900) pasa('piensa'); return; }
  if (pie) pensarBerta(J, dt, f);
  if (j.abierto && j.dura) { if (e > j.dura) { j.dura = 0; pasa('piensa'); } return; }
  if (!pie) return montado(J, dt, {e, a, d, pasa, cansado, f});
  return aPie(J, dt, {...A, f});
}
function montado(J, dt, {e, a, pasa, cansado, f}) {
  const {j, yo, clock} = J, apunta = (v) => { j.dir = hacia(j.dir, a, v * dt); };
  if (j.st === 'piensa') { maneja(J, CAP.v[f], CAP.gira[f], dt); if (e > CAP.piensa[f]) { pasa(barajar(j, ATAQUES_CAP[f], J.azar)); j.n++; j.sen = J.azar() < 0.5 ? 1 : -1; } return; }
  if (j.st === 'abanico') { // tres o cuatro cañonazos abiertos: cada uno lo echa para atrás
    const Q = CAP.abanico, n = 3 + f, i = j.hecho, sig = Q.aviso + i * Q.cada; if (e < sig - 110) apunta(i ? 1.9 : 6);
    if (i < n && e >= sig) { j.hecho++; j.tir = clock; abanico(J, j, j.dir, Q.n + (i % 2), Q.abre, Q.v + (i % 2) * 14); patada(j, j.dir, Q.patada); } if (e > Q.aviso + (n - 1) * Q.cada + Q.fin) pasa('piensa'); return;
  }
  if (j.st === 'rebota') { // las grandes: se ve por dónde van a pasar antes de que salgan
    const Q = CAP.rebota, L = angulosRebota(j), i = j.hecho; if (e < Q.aviso - Q.fija) apunta(5);
    if (i < L.length && e >= Q.aviso + i * Q.cada) { j.hecho++; j.tir = clock; truena(J, j, j.dir); tiraBola(J, j.x, j.y, j.dir + L[i], Q.v, Q.botes); patada(j, j.dir, 60); } if (e > Q.aviso + L.length * Q.cada + Q.fin) pasa('piensa'); return;
  }
  if (j.st === 'carga') { // revienta pólvora a su espalda y sale como un ariete hasta el muro
    const Q = CAP.carga, av = j.vez ? Q.otra : Q.aviso; if (!j.hecho) { if (e < av - Q.fija) apunta(7); if (e < av) return; j.hecho = 1; const s = j.dir + Math.PI; J.son('g-explosion', 0.9, 1.1); J.temblor(6); J.vfx('aterriza', j.x + Math.cos(s) * 24, j.y + Math.sin(s) * 14, 0.9); for (let i = -2; i <= 2; i++) J.bala(j.x + Math.cos(s) * 22, j.y - 14 + Math.sin(s) * 10, s + i * 0.34, 118, 'balin'); }
    J.roza(j.x, j.y, 22); if (!rueda(J, Q.v, dt) && e < av + 1500) return; J.temblor(8); J.son('jchoque', 0.9); J.vfx('aterriza', j.x, j.y, 1); for (let i = 0; i < 8; i++) J.bala(j.x, j.y - 14, j.dir + Math.PI + (i - 3.5) * 0.36, 96, 'balin');
    if (f && !j.vez) { pasa('carga'); j.vez = 1; return; } j.vez = 0; patada(j, j.dir, 90); cansado('mareado', Q.mareo); return;
  }
  if (j.st === 'reguero') { // cruza la sala varias veces por donde estás, dejando pólvora; al final la prende de un tiro
    const Q = CAP.reguero; if (!j.hecho) { apunta(5); if (e < Q.aviso) return; j.hecho = 1; j.pol = []; j.polT = 0; j.tr = 0; j.td = j.tl = 0; }
    if (j.hecho === 1) {
      if (j.td >= j.tl) { if (j.tr >= Q.tramos + f) { j.hecho = 2; j.t1 = clock; return; } j.tr++; j.td = 0; const x = lim(yo.x + (J.azar() - 0.5) * 44, 50, 334), y = lim(yo.y + (J.azar() - 0.5) * 30, 78, 190); j.tm = Math.atan2(y - j.y, x - j.x); j.tl = lim(Math.hypot(x - j.x, y - j.y) + 40, ...Q.largo); J.son('x-ruedas', 0.45, 1.25); }
      const v = Q.v * lim(1.15 - Math.abs(dif(j.dir, j.tm)) * 0.4, 0.45, 1); j.dir = hacia(j.dir, j.tm, Q.gira * dt); const choco = rueda(J, v, dt); j.td += v * dt; if (choco) { if (Math.abs(dif(j.dir, j.tm)) < 0.3) j.td = 1e4; }
      const p = j.pol, n = p.length; if (n / 2 < Q.max && (!n || Math.hypot(p[n - 2] - j.x, p[n - 1] - j.y) >= Q.paso)) p.push(Math.round(j.x), Math.round(j.y)); return;
    }
    if (j.hecho === 2) { const p = j.pol, n = p.length, m = Math.max(0, n - 10); j.dir = hacia(j.dir, Math.atan2((p[m + 1] ?? j.y) - j.y, (p[m] ?? j.x) - j.x), 6 * dt); if (clock - j.t1 > Q.espera) { j.hecho = 3; j.polT = Math.round(clock); j.tir = clock; truena(J, j, j.dir); J.son('x-mecha', 0.8); patada(j, j.dir, 60); } return; }
    if (clock - j.polT > 520) pasa('piensa'); return;
  }
  pasa('piensa');
}
function aPie(J, dt, {e, a, d, pasa, cansado, cae, f}) {
  const {j, yo, clock} = J; if (!(j.t1 >= j.t)) j.t1 = j.t; // t1: desde cuándo corre el golpe que toca, dentro del mismo ataque
  const camina = (v, aa = a) => { j.x += Math.cos(aa) * v * dt; j.y += Math.sin(aa) * v * dt; J.chocar(j, j.r); };
  if (j.st === 'piensa') { j.dir = hacia(j.dir, a, 9 * dt); if (d > 24) camina(CAP.vPie[f]); if (e > CAP.piensa[2 + f]) { let st = barajar(j, ATAQUES_PIE[f], J.azar); if (st === 'orden' && j.can.st === 'humo') st = 'estocada'; pasa(st); j.t1 = clock; j.n++; } return; }
  if (j.st === 'estocada') { // dos o tres estocadas seguidas, cada una vuelve a apuntar
    const Q = CAP.estocada, n = 2 + f, q = clock - j.t1, av = j.hecho ? Q.otra : Q.aviso; if (q < av - Q.fija) j.dir = hacia(j.dir, a, 8 * dt); if (q < av) return;
    if (q < av + Q.dura) { if (j.golpeN !== j.hecho || !j.sono) { j.golpeN = j.hecho; j.sono = 1; J.son('corte_fuerte', 0.7, 0.85); } camina(Q.v * (1 - 0.55 * (q - av) / Q.dura), j.dir); return; }
    if (q > av + Q.dura + Q.cobra) { j.sono = 0; j.hecho++; j.t1 = clock; if (j.hecho >= n) cansado('resuella', Q.fin); } return;
  }
  if (j.st === 'barrido') { // gira la alabarda entera, dos veces, y avanza
    const Q = CAP.barrido, q = clock - j.t1, av = j.hecho < 2 ? Q.aviso : Q.otra; if (j.hecho % 2 === 0) { const l = Math.min(26, d) * (j.hecho ? 1 : 0.6), p = {x: j.x + Math.cos(a) * l, y: j.y + Math.sin(a) * l}; J.chocar(p, j.r); j.hecho++; j.dir = a; j.ox = j.x; j.oy = j.y; j.dx = p.x; j.dy = p.y; J.marca({tipo: 'filo', x: p.x, y: p.y, r: Q.r, dur: av, dano: 1}); return; }
    if (q < av) { const k = Math.min(1, q / av); j.x = j.ox + (j.dx - j.ox) * k; j.y = j.oy + (j.dy - j.oy) * k; J.chocar(j, j.r); return; } if (!j.sono) { j.sono = 1; j.x = j.dx; j.y = j.dy; J.son('corte_fuerte', 0.9, 0.7); J.temblor(4); J.roza(j.x, j.y, Q.r); }
    if (q > av + Q.dura) { j.sono = 0; if (j.hecho >= 3 + f * 2) { cansado('resuella', Q.fin); return; } j.hecho++; j.t1 = clock; } return;
  }
  if (j.st === 'salto') { // salto con garrocha: cae donde estabas y le cuesta sacar la alabarda
    const Q = CAP.salto; if (e < Q.aviso) { j.dir = a; return; } if (!j.hecho) { j.hecho = 1; const l = Math.min(150, d), p = {x: j.x + Math.cos(a) * l, y: j.y + Math.sin(a) * l}; J.chocar(p, j.r); j.ox = j.x; j.oy = j.y; j.dx = p.x; j.dy = p.y; J.son('rodar', 0.7, 0.8); J.marca({tipo: 'circulo', x: p.x, y: p.y, r: Q.r, dur: Q.vuela, dano: 1, sinDano: true}); }
    const k = Math.min(1, (e - Q.aviso) / Q.vuela); j.x = j.ox + (j.dx - j.ox) * k; j.y = j.oy + (j.dy - j.oy) * k; j.z = Math.sin(k * Math.PI) * Q.alto; if (k < 1) return; j.z = 0; cae(Q.r, 1 + f); for (let i = 0; i < 6 + f * 4; i++) J.bala(j.x, j.y - 6, i / (6 + f * 4) * TAU + 0.3, 104, 'balin'); cansado('clavado', Q.clavado); return;
  }
  if (j.st === 'orden') { // se queda quieto dando la orden: Berta suelta todo, y él queda abierto
    const Q = CAP.orden; j.dir = hacia(j.dir, a, 6 * dt); if (!j.hecho) { j.hecho = 1; j.abierto = 1; j.dura = 0; } if (j.hecho === 1 && e >= Q.aviso) { j.hecho = 2; J.flota('¡Fuego!', lim(j.x, 60, 324), j.y - 78, '#ffb45c'); J.son('estrella', 0.5, 0.7); if (j.can.st !== 'humo') Object.assign(j.can, {st: 'salva', t: clock, i: 0}); } if (e > Q.aviso + Q.dura) pasa('piensa'); return;
  }
  pasa('piensa');
}
// ---------- Berta sola ----------
function recalienta(J) { const {j, clock} = J, c = j.can; Object.assign(c, {st: 'humo', t: clock, g: 0}); J.son('x-vapor', 0.8); J.vfx('polvoC', c.x, c.y - 24, 1); J.flota('¡Berta!', lim(j.x, 60, 324), j.y - 78, '#ffe08a'); }
export function pegarBerta(J, d = null) { const {j} = J, c = j.can; if (!c || c.st === 'humo' || j.muerto) return; c.g = Math.round((c.g + (d == null ? 1 : lim(d / (j.max * 0.009), 0.15, 1))) * 100) / 100; if (c.g >= CAP.berta.aguanta - 0.001) recalienta(J); }
function pensarBerta(J, dt, f) {
  const {j, yo, clock} = J, B = CAP.berta, c = j.can, e = clock - c.t, a = Math.atan2(yo.y - c.y, yo.x - c.x), d = Math.hypot(yo.x - c.x, yo.y - c.y), pon = (st) => { c.st = st; c.t = clock; }, anda = (v, g = c.a) => { const p = {x: c.x + Math.cos(g) * v * dt, y: c.y + Math.sin(g) * v * dt}; J.chocar(p, 14); c.x = p.x; c.y = p.y; }, retro = () => { const p = {x: c.x - Math.cos(c.a) * 7, y: c.y - Math.sin(c.a) * 5}; J.chocar(p, 14); c.x = p.x; c.y = p.y; };
  if (c.st === 'humo') { if (e > B.humo) { pon('quieta'); c.g = 0; c.prox = clock + 900; } return; }
  if (c.st === 'quieta') { c.a = hacia(c.a, a, B.gira * dt); const cerca = Math.hypot(c.x - j.x, c.y - j.y) < 34; if (cerca) anda(B.v, Math.atan2(c.y - j.y, c.x - j.x)); else if (d < 72) anda(-B.v); else if (d > 150) anda(B.v); if (clock >= c.prox && j.st !== 'orden') { c.n++; pon('apunta'); } return; }
  if (c.st === 'apunta') { if (e < B.aviso - B.fija) c.a = hacia(c.a, a, 3.4 * dt); if (e >= B.aviso) { pon('dispara'); if (c.n % 2) { truena(J, c, c.a, 0.8); tiraBola(J, c.x, c.y, c.a, B.vb, 2); } else abanico(J, c, c.a, 5, 0.24, 118); retro(); } return; }
  if (c.st === 'dispara') { if (e > 420) { pon('quieta'); c.prox = clock + B.cada[f] * (0.85 + J.azar() * 0.3); } return; }
  if (c.st === 'salva') { c.a = hacia(c.a, a, 2.6 * dt); if (c.i < 3 && e >= 120 + c.i * 380) { c.i++; c.d = clock; if (c.i === 3) { truena(J, c, c.a); for (const g of [-0.3, 0.3]) tiraBola(J, c.x, c.y, c.a + g, B.vb, 2); } else abanico(J, c, c.a, 5 + c.i % 2, 0.22, 124); retro(); } if (e > 1500) { pon('quieta'); c.prox = clock + B.cada[f]; } return; }
  pon('quieta');
}
// ---------- dibujo ----------
export function rumboDe(a) { const c = Math.cos(a), g = Math.atan2(Math.sin(a), Math.abs(c)) / Math.PI * 8, i = g > 3 ? 0 : g > 1 ? 1 : g > -1 ? 2 : g > -3 ? 3 : 4; return [i, i > 0 && i < 4 && c < 0]; } // de sur a norte, y si va espejado
const tiro = (q) => (q < 75 ? 2 : q < 160 ? 3 : q < 260 ? 4 : 5);
export function cuadroCap(j, t) { // [hoja, fila, columna, espejo]
  const e = t - j.t, [i, esp] = rumboDe(j.dir ?? Math.PI / 2), v = (ms, n) => ((Math.floor(t / ms) % n) + n) % n, q = t - (j.tir || -1e9), izq = Math.cos(j.dir ?? 0) < -0.01, u = t - (j.t1 || 0);
  if (!j.can) {
    if (j.st === 'cambia') return ['capitan', 16, lim(Math.floor(e / CAP.baja * 6), 0, 5), izq]; if (j.abierto) return ['capitan', 15, v(90, 6), izq]; if (j.st === 'carga') return ['capitan', 10 + i, v(70, 4), esp];
    if (q >= 0 && q < 360) return ['capitan', 5 + i, tiro(q), esp]; if (j.st === 'abanico' || j.st === 'rebota') return ['capitan', 5 + i, v(110, 2), esp]; return ['capitan', i, v(j.st === 'reguero' ? 60 : 105, 6), esp];
  }
  if (j.st === 'estocada') { const av = j.hecho ? CAP.estocada.otra : CAP.estocada.aviso; return ['alabarda', 5 + i, u < av * 0.5 ? 0 : u < av ? 1 : u < av + 90 ? 2 : u < av + CAP.estocada.dura ? 3 : 4, esp]; }
  if (j.st === 'barrido') { const av = j.hecho < 2 ? CAP.barrido.aviso : CAP.barrido.otra; return ['alabarda', 10 + i, u < av * 0.6 ? 0 : u < av ? 1 : lim(2 + Math.floor((u - av) / 65), 2, 5), esp]; }
  if (j.st === 'salto') { const Q = CAP.salto, k = (e - Q.aviso) / Q.vuela; return ['alabarda', 15 + i, k < 0 ? 0 : k < 0.3 ? 1 : k < 0.72 ? 2 : 3, esp]; } if (j.st === 'clavado') return ['alabarda', 15 + i, 4, esp];
  if (j.st === 'orden') return ['alabarda', 20, v(120, 4), izq]; if (j.abierto) return ['alabarda', 21, v(95, 6), izq]; return ['alabarda', i, v(90, 6), esp];
}
export function cuadroBerta(j, t) { // [fila, columna, espejo]
  const c = j.can, e = t - c.t, [i, esp] = rumboDe(c.a), v = (ms, n) => ((Math.floor(t / ms) % n) + n) % n; if (c.st === 'humo') return [10, v(130, 4), Math.cos(c.a) < 0];
  if (c.st === 'dispara') return [5 + i, tiro(Math.max(0, e)), esp]; if (c.st === 'salva') { const q = t - (c.d || -1e9); return [5 + i, q >= 0 && q < 360 ? tiro(q) : v(90, 2), esp]; } if (c.st === 'apunta') return [5 + i, v(100, 2), esp]; return [i, v(170, 4), esp];
}
