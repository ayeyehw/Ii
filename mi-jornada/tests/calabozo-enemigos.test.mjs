import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NUEVOS, CLASICOS, FILAS, MS, pensar, devuelve, cuadro, cubierto, REFUERZOS} from '../lib/calabozo-enemigos.mjs';
import {generarPiso} from '../lib/plaza-descenso.mjs';
import {TOPE, sumar} from '../lib/plaza-salas.mjs';
import {aplicarCamino} from '../lib/plaza-roguelike.mjs';

// un calabozo de mentira: el reloj avanza de a 16 ms y se anota a quién le pegan
function mundo(k, x, y, yo = {x: 100, y: 100}) {
  let t = 1000; const m = {k, x, y, r: NUEVOS[k].r, hp: 9, st: 'anda', t, fase: 0, tiro: t}, ene = [m], golpes = [];
  const J = {clock: () => t, yo: () => yo, ene: () => ene, faltan: () => true, chocar() {}, rumbo: (_, o, a) => a, son() {}, temblor() {}, marca() {}, polvo() {}, herirme: (d, de, i, s, est) => { golpes.push({d, est, t}); return true; }};
  const pasar = (ms, cada) => { for (let i = 0; i < ms; i += 16) { t += 16; const d = Math.hypot(yo.x - m.x, yo.y - m.y); pensar(J, m, 0.016, d, Math.atan2(yo.y - m.y, yo.x - m.x)); const [an, f] = cuadro(m, t); assert.ok(f >= 0 && f < FILAS[k][an][1], `${k} ${m.st} ${an} ${f}`); cada?.(t); } };
  return {m, yo, ene, golpes, pasar, J, t: () => t};
}
test('monaguillo: su campana apura a los demás, nunca pega y se asusta de cerca', () => {
  const w = mundo('M', 250, 100), otro = {k: 'P', x: 200, y: 100}; w.ene.push(otro); w.pasar(800);
  assert.ok(otro.prisaT > w.t()); assert.equal(w.m.prisaT, undefined);
  w.yo.x = w.m.x - 20; w.yo.y = w.m.y; w.pasar(1100); assert.equal(w.m.st, 'susto'); assert.equal(w.golpes.length, 0);
});
test('vitral: devuelve de frente, no por la espalda ni mientras ataca, y tarda en darse vuelta', () => {
  assert.ok(devuelve({k: 'V', st: 'anda', izq: true}, 0)); assert.ok(!devuelve({k: 'V', st: 'anda', izq: true}, Math.PI)); assert.ok(!devuelve({k: 'V', st: 'golpe', izq: true}, 0));
  assert.ok(!devuelve({k: 'V', st: 'anda', izq: true}, -Math.PI / 2)); assert.ok(!devuelve({k: 'z', st: 'anda', izq: true}, 0));
  const w = mundo('V', 160, 100); w.m.izq = true; w.pasar(200); w.yo.x = w.m.x + 60; w.pasar(300); assert.equal(w.m.izq, true); w.pasar(600); assert.equal(w.m.izq, false);
  w.pasar(4000); assert.ok(w.golpes.length >= 1 && w.golpes.every((g) => g.d === 1));
});
test('sepulturero: viaja bajo tierra, avisa y sale donde estabas; si te corres no te pega', () => {
  const w = mundo('S', 250, 100); let sale = null, aviso = 0;
  w.pasar(6000, (t) => { if (w.m.st === 'avisa' && !aviso) { aviso = t; w.yo.x += 60; } if (w.m.st === 'salta' && !sale) sale = t; });
  assert.ok(aviso && sale - aviso >= MS.avisa); assert.ok(!w.golpes.some((g) => g.t <= sale + 32)); assert.equal(w.m.bajo, 0);
});
test('mano de tumba: agarra al pasar, suelta si te alejas y sale sola cuando no queda nadie', () => {
  const w = mundo('H', 100, 100, {x: 180, y: 100}); w.ene.push({k: 'z'}); w.pasar(3000); assert.equal(w.m.st, 'oculto'); assert.equal(w.golpes.length, 0);
  w.yo.x = 108; w.pasar(500); assert.equal(w.m.st, 'agarra'); assert.equal(w.golpes[0].est, 'agarra'); w.yo.x = 150; w.pasar(200); assert.equal(w.m.st, 'espera'); assert.equal(w.golpes.length, 1);
  const s = mundo('H', 100, 100, {x: 180, y: 100}); s.J.faltan = () => false; s.pasar(1400); assert.equal(s.m.st, 'espera'); s.pasar(6000); assert.equal(s.m.st, 'espera');
});
test('los enemigos nuevos salen donde toca y sin amontonarse', () => {
  const van = {};
  for (let s = 1; s < 80; s++) for (let p = 1; p <= 8; p++) for (const camino of p % 4 === 1 ? [null] : [null, 'horda']) {
    const m = generarPiso(s * 977, p); if (camino) aplicarCamino(m, camino, s);
    for (const x of m.salas) for (const l of [x.monstruos, x.reto || []]) {
      const n = (k) => l.filter((q) => q === k).length; for (const k of 'MVSH') if (n(k)) van[k + (p > 4 ? 'cat' : 'cri')] = 1;
      if (p === 1) assert.ok(!n('S') && !n('H'), `piso 1 ${l}`);
      for (const k of 'MVSH') assert.ok(n(k) <= TOPE[k], `${k} ${l}`); if (n('M')) assert.ok(l.length > 3);
    }
  }
  assert.deepEqual(Object.keys(van).sort(), ['Hcri', 'Mcat', 'Scri', 'Vcat']);
  assert.deepEqual(sumar(['M'], ['M', 'V'], 'P'), ['M', 'P', 'V']);
});

test('la hoja de dibujos trae una fila por animación, sin saltos ni repetidas, y mide lo justo', () => {
  const filas = Object.values(FILAS).flatMap((f) => Object.values(f)).map(([n]) => n).sort((a, b) => a - b);
  assert.deepEqual(filas, filas.map((_, i) => i));
  const png = readFileSync(new URL('../public/jornada/calabozo/enemigos.png', import.meta.url));
  assert.equal(png.readUInt32BE(16), 336); assert.equal(png.readUInt32BE(20), filas.length * 44);
});
test('los de siempre: avisan, sueltan el golpe y vuelven a caminar', () => {
  for (const k of Object.keys(CLASICOS).filter((q) => !'PO'.includes(q))) {
    const m = {k, x: 0, y: 0, st: 'anda', t: 0, fase: 0, mueve: true};
    for (const t of [0, 900, 5000]) { const [an, f] = cuadro(m, t); assert.ok(FILAS[k][an] && f >= 0 && f < FILAS[k][an][1], `${k} ${an} ${f}`); }
    if (FILAS[k].prepara) { m.st = 'prepara'; m.t = 5000; assert.equal(cuadro(m, 5010)[0], 'prepara'); m.st = 'anda'; if (FILAS[k].golpe) assert.equal(cuadro(m, 5400)[0], 'golpe'); assert.notEqual(cuadro(m, 5900)[0], 'golpe'); }
    m.muerto = 6000; assert.deepEqual(cuadro(m, 9000), ['muere', 5]);
  }
});
test('pilar vivo y ojo alado: cada momento tiene su dibujo', () => {
  const ver = (m, t, an) => { const [a, f] = cuadro(m, t); assert.equal(a, an); assert.ok(f >= 0 && f < FILAS[m.k][a][1], `${m.k} ${a} ${f}`); };
  const p = {k: 'P', st: 'oculto', t: 0, fase: 0}; ver(p, 100, 'oculto'); p.st = 'sale'; ver(p, 430, 'sale'); p.st = 'anda'; for (const t of [0, 419, 420, 999, 1500]) ver(p, t, 'anda');
  p.carga = 1600; ver(p, 1700, 'prepara'); p.carga = 0; ver(p, 1990, 'golpe'); ver(p, 2400, 'anda'); p.muerto = 2500; ver(p, 9000, 'muere');
  const o = {k: 'O', st: 'anda', t: 0, fase: 0}; ver(o, 500, 'quieto'); o.st = 'carga'; o.ataque = 'aro'; ver(o, 300, 'prepara'); o.ataque = 'pica'; ver(o, 479, 'pliega'); o.st = 'pica'; ver(o, 400, 'golpe'); o.muerto = 500; ver(o, 700, 'muere');
});
test('guardia: se planta delante de su compañero, lo tapa de frente y queda abierto tras el portazo', () => {
  const w = mundo('D', 200, 140, {x: 100, y: 100}), c = {k: 'A', x: 240, y: 100}; w.ene.push(c); w.pasar(4000);
  assert.equal(w.m.st, 'cubre'); assert.ok(w.m.x < c.x && Math.abs(w.m.y - 100) < 5);
  assert.equal(cubierto(c, w.ene, 0), w.m); assert.equal(cubierto(c, w.ene, Math.PI), null, 'por atrás no lo tapa'); assert.equal(cubierto(c, w.ene, Math.PI / 2), null);
  w.m.aturde = 99; assert.equal(cubierto(c, w.ene, 0, 50), null); w.m.aturde = 0;
  w.yo.x = w.m.x - 22; w.yo.y = w.m.y; w.pasar(300); assert.equal(w.m.st, 'golpe'); assert.equal(cubierto(c, w.ene, 0), null); w.pasar(400); assert.equal(w.golpes.length, 1);
});
test('artillero: tira dos bombazos por puesto, se traslada y huye si te acercas', () => {
  const w = mundo('A', 260, 100), tiros = []; let puestos = 0; w.J.puesto = () => (puestos++ % 2 ? {x: 300, y: 160} : {x: 280, y: 90}); w.J.obus = (m, x, y, dur) => tiros.push({x, y, dur, puestos});
  w.pasar(14000); assert.ok(tiros.length >= 4); assert.deepEqual(tiros.slice(0, 4).map((q) => q.puestos), [1, 1, 2, 2]); assert.ok(tiros.every((q) => q.dur >= 800)); assert.equal(w.golpes.length, 0);
  const p = puestos; w.yo.x = w.m.x - 20; w.yo.y = w.m.y; w.pasar(1700); assert.ok(puestos > p);
});
test('corneta: llama refuerzos tres veces como mucho y un golpe le corta el toque', () => {
  const w = mundo('N', 260, 100), van = []; w.J.llama = (l) => van.push(l); w.pasar(40000); assert.deepEqual(van, REFUERZOS);
  const v = mundo('N', 260, 100), no = []; v.J.llama = (l) => no.push(l); v.pasar(300); assert.equal(v.m.st, 'toca'); v.m.hurt = v.t(); v.pasar(500); assert.equal(v.m.st, 'susto'); assert.equal(no.length, 0);
});
