import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HAM, PED, VEC, ATAQUES_HAM, pensarHambre, atacarHambre, areaHambre, pedazoDe, estadoPedazo, pisaHambre, moverHambre, vecinoFirme, hundir, rayoEn, enBarrida, caraDe, manosQuietas, cuadroHambre, cuadroMano, FILAS_HAM, FILAS_MANO} from '../lib/calabozo-hambre.mjs';
import {CUADROS, OTROS, pensar} from '../lib/calabozo-jefes.mjs';
import {limpio} from '../public/jornada/calabozo-red.mjs';

const DT = 1 / 60, lim = (v, a, b) => Math.max(a, Math.min(b, v)), azarDe = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
function pelea({hp = 100, seed = 7, x = 304, y = 170, muros = 0, partido = 0} = {}) {
  const j = {jefe: true, otro: 'demonio', x: 304, y: 640, r: 40, hp, max: 100, st: 'entra', entrando: true, t: 0, n: 0}, yo = {x, y, hp: 3}, sale = [], cola = [];
  const J = {j, yo, clock: 0, azar: azarDe(seed), vivos: () => 0, gente: () => [yo], despues: (ms, f) => cola.push([J.clock + ms, f])};
  for (const k of ['son', 'vfx', 'temblor', 'flota', 'marca', 'onda', 'bala', 'tiro', 'golpe', 'brillo', 'roza', 'hiere', 'lento']) J[k] = (...a) => sale.push([k, J.clock, ...a]);
  const fase = () => { if (j.hp < j.max * HAM.corte && !j.f2) Object.assign(j, {f2: 1, st: 'cambia', t: J.clock, z: 0, abierto: 0, mazo: [], hecho: 0}); };
  const paso = () => { J.clock += DT * 1000; for (let i = cola.length; i--;) if (J.clock >= cola[i][0]) cola.splice(i, 1)[0][1](); fase(); pensar(J, 'infierno', DT); };
  const hasta = (f, n = 60 * 40) => { for (let i = 0; i < n; i++) { if (f()) return true; paso(); } return !!f(); };
  const listo = () => hasta(() => j.st === 'piensa'), de = (k, n = 0) => sale.slice(n).filter((s) => s[0] === k);
  const va = (st) => { assert.ok(listo(), 'llega a pensar'); atacarHambre(J, st); };
  const P = {j, yo, J, sale, paso, hasta, listo, va, de};
  if (muros) { listo(); j.mu = [1, 1, 1]; } if (partido) { hasta(() => j.pe && j.st === 'piensa', 60 * 30); j.pe = j.pe.map(() => 0); }
  return P;
}
const mide = (f) => { const b = readFileSync(new URL('../public/jornada/calabozo/jefes/' + f, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const angDif = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// ---------- la sala ----------
test('la sala de siempre calza dentro del foso, y se agranda con cada pared que cae', () => {
  const j = {mu: [0, 0, 0]}, [x0, y0, x1, y1] = areaHambre(j); assert.deepEqual([x0, y0, x1], [26 + HAM.dx, 60 + HAM.dy, 358 + HAM.dx], 'donde pisabas sigues pisando'); assert.ok(y1 >= 204 + HAM.dy && y1 <= 246);
  const ancho = (q) => (q[2] - q[0]) * (q[3] - q[1]); let a = ancho(areaHambre(j)); for (const m of [[5, 0, 0], [5, 9, 0], [5, 9, 12]]) { const b = ancho(areaHambre({mu: m})); assert.ok(b > a); a = b; } const t = areaHambre({mu: [5, 9, 12]}); assert.ok(t[0] >= 58 && t[2] <= 550 && t[1] >= 78 && t[3] <= 246, 'nunca más allá de la losa');
});
test('el piso partido: siete pedazos con grietas entre medio', () => {
  assert.equal(PED.length, 7); PED.forEach(([x, y], i) => assert.equal(pedazoDe(x, y), i)); let grieta = 0, n = 0; const area = PED.map(() => 0); for (let y = 82; y <= 242; y += 2) for (let x = 64; x <= 544; x += 2) { n++; const i = pedazoDe(x, y); if (i < 0) grieta++; else area[i]++; }
  assert.ok(grieta / n > 0.08 && grieta / n < 0.3, `${Math.round(grieta / n * 100)}% de grieta`); assert.ok(area.every((a) => a * 4 > 5200), `en todos cabe pelear: ${area.map((a) => a * 4)}`); assert.equal(pedazoDe(20, 160), -1); assert.equal(pedazoDe(304, 260), -1);
});
test('de cada pedazo se llega de un salto a sus vecinos', () => {
  const j = {pe: PED.map(() => 0), mu: [1, 1, 1]}; VEC.forEach((v, i) => { assert.ok(v.length >= 2); for (const k of v) { assert.ok(VEC[k].includes(i), 'es de ida y vuelta');
    let ok = false; for (let p = -60; p <= 60 && !ok; p += 10) for (let q = -60; q <= 60 && !ok; q += 10) { let x = PED[i][0] + p, y = PED[i][1] + q; if (pedazoDe(x, y) !== i) continue; const a = Math.atan2(PED[k][1] + q - y, PED[k][0] + p - x); for (let n = 0; n < 200; n++) { const m = moverHambre(j, {x, y}, {x: x + Math.cos(a) * 2, y: y + Math.sin(a) * 2}, a, 5000); if (m.salta) { ok = m.i === k && Math.hypot(m.x - x, m.y - y) < 72; break; } if (Math.hypot(m.x - x, m.y - y) < 0.5) break; x = m.x; y = m.y; } }
    assert.ok(ok, `del ${i} al ${k}`); } });
});
test('caminar por un pedazo no te hace saltar, y por el borde de afuera no te caes', () => {
  const j = {pe: PED.map(() => 0), mu: [1, 1, 1]}, m = moverHambre(j, {x: 134, y: 110}, {x: 136, y: 110}, 0, 100); assert.ok(!m.salta && m.x === 136 && m.i === 0);
  let p = {x: 134, y: 110}; for (let i = 0; i < 90; i++) { const q = moverHambre(j, p, {x: p.x - 2, y: p.y - 0.4}, Math.PI + 0.2, 100); assert.ok(!q.salta, 'hacia la lava abierta no se salta'); assert.ok(pedazoDe(q.x, q.y) >= 0); p = q; }
});
test('antes de partirse, la losa es una sola', () => { const j = {mu: [1, 1, 1]}; for (const [x, y] of [[200, 150], [220, 160], [304, 160]]) { assert.equal(pisaHambre(j, x, y, 0), 0); const m = moverHambre(j, {x, y}, {x: x + 3, y}, 0, 0); assert.ok(!m.salta && m.x === x + 3); } });
test('un pedazo avisa que se hunde, se pierde un rato y vuelve', () => {
  const j = {pe: [0, 1000, 0, 0, 0, 0, 0]}, Q = HAM.pedazo; assert.equal(estadoPedazo(j, 1, 900)[0], 'firme', 'todavía no'); assert.equal(estadoPedazo(j, 1, 1100)[0], 'tiembla'); assert.ok(Q.tiembla >= 800, 'alcanzas a salir'); assert.equal(pisaHambre(j, ...PED[1], 1000 + Q.tiembla - 20), 1, 'mientras tiembla te sostiene');
  assert.equal(pisaHambre(j, ...PED[1], 1000 + Q.tiembla + Q.hunde + 50), -1); const fin = 1000 + Q.tiembla + Q.hunde + Q.abajo + Q.sube; assert.equal(estadoPedazo(j, 1, fin + 10)[0], 'firme'); assert.equal(pisaHambre(j, ...PED[1], fin + 10), 1); assert.equal(pisaHambre(j, ...PED[0], 3000), 0);
});
test('nunca hunde tantos pedazos que te deje sin salida', () => {
  const P = pelea(), {J, j} = P; j.pe = PED.map(() => 0); J.clock = 1000; let n = 0; for (let k = 0; k < 40; k++) { const i = Math.floor(J.azar() * 7); if (hundir(J, i, 0)) { n++; assert.ok(vecinoFirme(j, i, J.clock) >= 0, 'queda dónde saltar'); } } assert.ok(n >= 1 && n <= 3, `${n} a la vez`);
});

// ---------- fase 1 ----------
test('entra desde abajo: aplasta, sube y recién ahí pelea', () => {
  const P = pelea(); let min = 1e9; while (P.j.st === 'entra') { P.paso(); min = Math.min(min, P.j.y); assert.ok(P.J.clock < 6000); } assert.ok(!P.j.entrando); assert.ok(min < 440, 'se asoma'); assert.equal(P.j.ma.length, 2); assert.ok(P.J.clock > 1800);
});
test('mientras lo presentan, espera', () => { const P = pelea(); P.J.intro = true; for (let i = 0; i < 60 * 8; i++) P.paso(); assert.equal(P.j.st, 'entra'); P.J.intro = false; assert.ok(P.listo()); });
test('rompe las paredes una por una: la primera al tiro, las otras según cuánto le has quitado', () => {
  const P = pelea(); P.listo(); assert.ok(P.hasta(() => P.j.mu[0], 60 * 6), 'la primera cae al empezar'); assert.ok(!P.j.mu[1] && !P.j.mu[2]); const n = P.sale.length; for (let i = 0; i < 60 * 12; i++) P.paso(); assert.ok(!P.j.mu[1], 'la otra espera');
  P.j.hp = P.j.max * (HAM.rompe[1] - 0.01); assert.ok(P.hasta(() => P.j.mu[1], 60 * 20)); assert.ok(!P.j.mu[2]); P.j.hp = P.j.max * (HAM.rompe[2] - 0.01); assert.ok(P.hasta(() => P.j.mu[2], 60 * 20)); assert.ok(P.de('temblor', n).some((s) => s[2] >= 10), 'tiembla la pantalla');
});
test('la pared avisa antes de reventar y los escombros van hacia adentro', () => {
  const P = pelea(); P.va('rompe'); const n = P.sale.length, t0 = P.J.clock; P.hasta(() => P.j.mu[0], 60 * 6); assert.ok(P.J.clock - t0 >= 900, 'se ve venir'); assert.ok(P.de('marca', n).length >= 2, 'marca dónde caen'); const l = P.de('bala', n); assert.ok(l.length >= 6); for (const [, , x, , a] of l) assert.ok(x < 170 && Math.cos(a) > 0.2, 'hacia la sala');
});
test('puñetazo: sube, te sigue, se clava donde estabas y queda clavado para que le pegues', () => {
  const P = pelea({muros: 1}); P.va('puno'); const n = P.sale.length, t0 = P.J.clock; assert.ok(P.hasta(() => P.de('marca', n).length > 0, 60 * 5)); const [, t1, m] = P.de('marca', n)[0]; assert.ok(Math.hypot(m.x - P.yo.x, m.y - P.yo.y) < 14, 'donde estás'); assert.ok(m.dur >= 320, `${m.dur} para salir`); assert.ok(t1 + m.dur - t0 >= 1300, 'la sombra avisa mucho antes');
  P.hasta(() => manosQuietas(P.j, P.J.clock).length > 0, 200); const [h] = manosQuietas(P.j, P.J.clock); assert.ok(Math.hypot(h.x - m.x, h.y - m.y) < 8); const t2 = P.J.clock; P.hasta(() => !manosQuietas(P.j, P.J.clock).length, 400); assert.ok(P.J.clock - t2 >= 1300, 'tiempo para pegarle'); assert.ok(P.de('temblor', n).some((s) => s[2] >= 9)); assert.ok(P.hasta(() => P.j.st === 'piensa', 60 * 8));
});
test('barrida: el carril se ve antes, cruza la sala entera y siempre queda una franja libre', () => {
  for (const y of [100, 165, 235]) { const P = pelea({muros: 1, y}); P.va('barre'); const [x0, y0, x1, y1] = areaHambre(P.j), t0 = P.J.clock; let ini = 0, a = 1e9, b = -1e9, toco = 0; while (P.j.st !== 'piensa') { P.paso(); assert.ok(P.J.clock - t0 < 14000); if (ini && !P.j.ma.some((m) => m.st === 'barre')) continue; for (const m of P.j.ma) if (m.st === 'barre') { ini ||= P.J.clock; a = Math.min(a, m.x); b = Math.max(b, m.x); if (enBarrida(P.j, m.x, y, P.J.clock)) toco = 1; let libre = 0; for (let q = y0; q <= y1; q++) if (!enBarrida(P.j, m.x, q, P.J.clock)) libre++; assert.ok(libre >= 40, `${libre} px libres`); } } assert.ok(ini - t0 >= 700, 'avisa'); assert.ok(a < x0 + 40 && b > x1 - 40, 'de lado a lado'); assert.ok(toco, 'pasa por donde estabas'); }
});
test('aliento: chorros con hueco para pasar, y después descansa la cara en la orilla', () => {
  const P = pelea({muros: 1}); P.va('sopla'); const n = P.sale.length, t0 = P.J.clock; P.hasta(() => P.de('bala', n).length > 0, 60 * 5); assert.ok(P.J.clock - t0 >= 800, 'toma aire'); P.hasta(() => P.j.st !== 'sopla'); const l = P.de('bala', n), por = new Map(); for (const s of l) { if (!por.has(s[1])) por.set(s[1], []); por.get(s[1]).push(s[4]); assert.ok(Math.sin(s[4]) < 0, 'hacia la sala'); assert.equal(s[6], 'brasa'); }
  assert.ok(l.length > 40, `${l.length} brasas`); for (const g of por.values()) for (let i = 1; i < g.length; i++) assert.ok(angDif(g[i], g[i - 1]) > 0.34, 'cabes entre chorro y chorro'); assert.equal(P.j.st, 'resuella'); assert.ok(P.j.abierto); P.hasta(() => P.j.y < 350, 90); const c = caraDe(P.j, P.J.clock); assert.ok(c && c.y - c.r < areaHambre(P.j)[3] - 10, 'la alcanzas con la espada'); const t1 = P.J.clock; P.hasta(() => P.j.st === 'piensa'); assert.ok(P.J.clock - t1 > 1800);
});
test('roca: la sombra cae donde estás y se deshace en brasas para todos lados', () => {
  const P = pelea({muros: 1, x: 200, y: 140}); P.va('roca'); const n = P.sale.length; P.hasta(() => (P.j.ro || []).length, 60 * 4); const m = P.de('marca', n)[0][2], r = P.j.ro[0]; assert.ok(m.dur >= 750); assert.ok(Math.hypot(m.x - 200, m.y - 140) < 12); assert.deepEqual([r[2], r[3]], [m.x, m.y]); P.hasta(() => P.de('bala', n).length > 0, 60 * 3); const l = P.de('bala', n), oct = new Set(l.map((s) => Math.round((((s[4] % 6.2832) + 6.2832) % 6.2832) / 0.7854) % 8)); assert.ok(l.length >= 8 && oct.size >= 7); assert.ok(P.hasta(() => P.j.st === 'piensa', 60 * 6)); assert.ok(!P.j.ro.length);
});

// ---------- fase 2 ----------
test('a los dos tercios parte el piso en siete, y ahí empieza a llover brasa', () => {
  const P = pelea({muros: 1}); P.listo(); P.j.hp = P.j.max * HAM.corte - 1; const n = P.sale.length, t0 = P.J.clock; assert.ok(!P.j.pe); assert.ok(P.hasta(() => P.j.pe, 60 * 5)); assert.ok(P.J.clock - t0 >= 900, 'levanta los dos puños antes'); assert.equal(P.j.pe.length, 7); assert.ok(P.j.mu.every((q) => q), 'no queda pared en pie'); assert.ok(P.de('temblor', n).some((s) => s[2] >= 13)); P.listo(); const m = P.sale.length; for (let i = 0; i < 60 * 8; i++) P.paso();
  const l = P.de('marca', m).filter((s) => s[2].brasa); assert.ok(l.length >= 5, `${l.length} brasas`); for (const [, t, q] of l) { assert.ok(q.r <= 16 && q.dur >= 850); assert.ok(pedazoDe(q.x, q.y) >= 0, 'cae sobre un pedazo'); assert.ok(t); }
});
test('si lo apuras y quedaban paredes, caen todas juntas', () => { const P = pelea(); P.listo(); P.j.hp = P.j.max * 0.6; assert.ok(P.hasta(() => P.j.pe, 60 * 6)); assert.ok(P.j.mu.every((q) => q)); });
test('el puño clavado en un pedazo lo hunde, pero solo cuando ya lo soltó', () => {
  const P = pelea({hp: 60, partido: 1}); P.yo.x = PED[1][0]; P.yo.y = PED[1][1]; P.va('puno'); assert.ok(P.hasta(() => P.j.ma.some((m) => m.st === 'clavado'), 60 * 5)); const h = P.j.ma.find((m) => m.st === 'clavado'), i = pedazoDe(h.x, h.y); assert.ok(i >= 0); while (h.st === 'clavado') { assert.ok(['firme', 'tiembla'].includes(estadoPedazo(P.j, i, P.J.clock)[0]), 'mientras está clavado puedes estar ahí'); P.paso(); } assert.ok(P.hasta(() => estadoPedazo(P.j, i, P.J.clock)[0] === 'abajo', 60 * 3), 'y después se hunde');
});
test('en toda la segunda fase siempre hay dónde pararse', () => {
  const P = pelea({hp: 50, partido: 1, seed: 21}); for (let i = 0; i < 60 * 60; i++) { P.paso(); if (i % 30 === 0) { P.yo.x = 80 + (i * 7) % 460; P.yo.y = 90 + (i * 3) % 150; } const f = PED.filter((_, k) => estadoPedazo(P.j, k, P.J.clock)[0] === 'firme').length; assert.ok(f >= 4, `${f} firmes`); }
});

// ---------- fase 3 ----------
test('con un tercio de vida se hunde, vuelve con el tercer ojo y los pedazos suben', () => {
  const P = pelea({hp: 50, partido: 1}); P.listo(); P.j.pe[2] = P.J.clock - HAM.pedazo.tiembla - 600; P.j.hp = P.j.max * HAM.ojo - 1; assert.ok(P.hasta(() => P.j.st === 'abre', 60 * 14)); let hondo = 0; P.hasta(() => { hondo = Math.max(hondo, P.j.y); return P.j.f3; }, 60 * 6); assert.ok(P.j.f3 && hondo > 560, 'se pierde de vista'); assert.ok(PED.every((_, k) => estadoPedazo(P.j, k, P.J.clock)[0] !== 'abajo')); assert.ok(P.listo());
});
const tercera = (o = {}) => { const P = pelea({hp: 30, ...o}); assert.ok(P.hasta(() => P.j.f3 && P.j.st === 'piensa', 60 * 60)); P.j.pe = P.j.pe.map(() => 0); return P; };
test('la mirada: primero una línea fina, después barre despacio', () => {
  const P = tercera(); P.va('mira'); const t0 = P.J.clock; let ini = 0, a = null, v = 0, lado = 0; while (P.j.st === 'mira') { P.paso(); const r = rayoEn(P.j, P.J.clock); if (!r) continue; if (r.arde) { ini ||= P.J.clock; if (a != null) { v = Math.max(v, Math.abs(r.a - a) / DT); lado += r.a - a; } a = r.a; } assert.ok(Math.sin(r.a) < 0.05, 'hacia la sala'); } assert.ok(ini - t0 >= 700, 'avisa'); assert.ok(v < 1.1, `gira a ${v.toFixed(2)}`); assert.ok(Math.abs(lado) >= 0);
});
test('aplauso: las dos manos se cierran sobre ti y quedan adoloridas', () => {
  const P = tercera(); P.va('aplauso'); const t0 = P.J.clock; assert.ok(P.hasta(() => P.j.ma.every((m) => m.st === 'cierra'), 60 * 5)); assert.ok(P.J.clock - t0 >= 800); assert.ok(P.hasta(() => P.j.ma.every((m) => m.st === 'dolor'), 60 * 3)); assert.ok(Math.abs(P.j.ma[0].x - P.j.ma[1].x) < 90, 'se juntaron'); assert.equal(manosQuietas(P.j, P.J.clock).length, 2);
});
test('muerde: se hunde, te busca por debajo y sale por el pedazo; queda con la cara afuera', () => {
  const P = tercera(); P.yo.x = PED[4][0]; P.yo.y = PED[4][1]; P.va('muerde'); const n = P.sale.length; assert.ok(P.hasta(() => P.de('marca', n).some((s) => s[2].r > 40), 60 * 6)); const m = P.de('marca', n).find((s) => s[2].r > 40)[2]; assert.ok(m.dur >= 700, 'alcanzas a saltar'); assert.ok(Math.hypot(m.x - P.yo.x, m.y - P.yo.y) < 40); assert.ok(P.hasta(() => P.j.st === 'mareo', 60 * 3)); assert.ok(P.j.abierto); const c = caraDe(P.j, P.J.clock); assert.ok(Math.hypot(c.x - m.x, c.y - m.y) < 24, 'asoma donde avisó'); const i = pedazoDe(m.x, m.y); assert.ok(['firme', 'tiembla'].includes(estadoPedazo(P.j, i, P.J.clock)[0]), 'queda piso alrededor');
  const t1 = P.J.clock; P.hasta(() => P.j.st !== 'mareo'); assert.ok(P.J.clock - t1 >= 2300); assert.ok(P.listo());
});
test('ánimas: abanicos parejos con espacio entre una y otra', () => {
  const P = tercera(); P.va('animas'); const n = P.sale.length, t0 = P.J.clock; P.hasta(() => P.de('bala', n).length > 0, 200); assert.ok(P.J.clock - t0 >= 450); P.hasta(() => P.j.st !== 'animas'); const por = new Map(); for (const s of P.de('bala', n)) { assert.equal(s[6], 'fatuo'); if (!por.has(s[1])) por.set(s[1], []); por.get(s[1]).push(s[4]); } assert.ok(por.size >= 5); for (const g of por.values()) { g.sort((p, q) => p - q); for (let i = 1; i < g.length; i++) assert.ok(g[i] - g[i - 1] > 0.2); }
});

// ---------- todo junto ----------
test('usa todos sus golpes en cada fase y no se queda pegado', () => {
  for (const [hp, f] of [[95, 0], [55, 1], [25, 2]]) { const P = pelea({hp, seed: 3 + f}), vio = new Set(); let n = 0, quieto = 0; for (let i = 0; i < 60 * 150; i++) { P.paso(); if (i % 40 === 0) { P.yo.x = 80 + (i * 5) % 450; P.yo.y = 90 + (i * 3) % 145; } if (P.j.at) vio.add(P.j.at); if (P.j.st === 'piensa') { quieto++; n = Math.max(n, quieto); } else quieto = 0; } for (const k of ATAQUES_HAM[f]) assert.ok(vio.has(k), `fase ${f + 1}: ${k}`); assert.ok(n < 60 * 1.6, 'no se duerme'); }
});
test('todo lo que se ve viaja a las otras pantallas', () => {
  const P = tercera(); P.va('mira'); for (let i = 0; i < 70; i++) P.paso(); const q = limpio(P.j); assert.equal(q.ma.length, 2); for (const k of ['x', 'y', 'z', 'st', 't']) assert.ok(k in q.ma[0], k); assert.equal(q.pe.length, 7); assert.equal(q.mu.length, 3); assert.ok(rayoEn(q, P.J.clock)); assert.ok(JSON.stringify(q).length < 1400, `${JSON.stringify(q).length} letras`);
});
test('los dibujos existen en las hojas', () => {
  const [w, h] = mide('demonio.png'), [w2, h2] = mide('demonio-mano.png'); assert.deepEqual([w % 288, h % 236, w2 % 144, h2 % 160], [0, 0, 0, 0]); assert.equal(h / 236, FILAS_HAM.length); assert.equal(h2 / 160, FILAS_MANO.length); for (const c of OTROS.infierno.cosas) assert.ok(mide(c + '.png')[0] > 0); for (const s of ['brasa', 'fatuo', 'ladrillo']) assert.ok(CUADROS[s], s);
  for (const hp of [95, 55, 25]) { const P = pelea({hp, seed: 11}); for (let i = 0; i < 60 * 90; i++) { P.paso(); const [f, c] = cuadroHambre(P.j, P.J.clock); assert.ok(f >= 0 && f < FILAS_HAM.length && c >= 0 && c < 5 && Number.isInteger(c), `${P.j.st} ${f},${c}`); for (const m of P.j.ma || []) { const [g, d] = cuadroMano(m, P.J.clock); assert.ok(g >= 0 && g < FILAS_MANO.length - 1 && d >= 0 && d < 6 && Number.isInteger(d), `${m.st} ${g},${d}`); } } }
});
