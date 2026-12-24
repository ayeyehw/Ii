// Un calabozo de mentira para los enemigos nuevos (lib/calabozo-b-*.mjs): el reloj avanza de a 16 ms, la sala es de 384×224 y se anota todo lo que hacen.
import assert from 'node:assert/strict';
import {NUM, TAU} from '../lib/calabozo-b-comun.mjs';
import {BICHOS, DATOS, pensarBicho, recibeBicho, caeBicho, cuadroBicho} from '../lib/calabozo-bichos.mjs';
export {NUM, BICHOS, TAU};
const L = {X0: 24, X1: 360, Y0: 62, Y1: 206}, nada = () => {};
export function mundo(k, x, y, yo = {x: 100, y: 130, hp: 3}) {
  let t = 1000; const ene = [], golpes = [], balas = [], charcos = [], jarros = [], caidos = [], golpeados = []; yo.hp ??= 3;
  const nace = (k2, x2, y2, extra) => { const m = {k: k2, x: x2, y: y2, r: DATOS[k2]?.r || 6, hp: 20, max: 20, st: 'anda', t, fase: 0, tiro: t + 1500, aturde: 0, ...extra}; ene.push(m); return m; };
  const J = {clock: () => t, yo: () => yo, ene: () => ene, faltan: () => false, lim: () => L, jarros: () => jarros, caidos: () => caidos, quita: (q) => caidos.splice(caidos.indexOf(q), 1), nace,
    chocar(m) { m.x = Math.max(L.X0, Math.min(L.X1, m.x)); m.y = Math.max(L.Y0, Math.min(L.Y1, m.y)); }, rumbo: (_, o, a) => a, puesto: (m) => ({x: m.x + 20, y: m.y}), ve: () => !J.tapa, rueda: () => !!yo.rueda,
    herirme(d, de, i, s, est) { golpes.push({d, est, t}); if (est === 'agarra') J.preso = 1; return true; }, herirA(q, d) { golpes.push({d, t}); return true; }, golpea(e, d) { golpeados.push({e, d, t}); e.hp -= d; },
    bala: (bx, by, a, v, o) => balas.push({x: bx, y: by, a, v, t, ...o}), charco: (o) => charcos.push({...o, t}), romper: (j) => { j.hp = 0; }, toma: (j) => { j.hp = 0; },
    lleva(m) { if (!J.preso) return false; yo.x = m.x; yo.y = m.y - 3; return true; }, suelta() { J.preso = 0; }, son: nada, temblor: nada, marca: nada, polvo: nada, brillo: nada, vfx: nada, pedazos: nada};
  const m = nace(k, x, y);
  const pasar = (ms, cada) => { for (let i = 0; i < ms; i += 16) { t += 16; for (const e of [...ene]) { if (e.muerto || !BICHOS[e.k]) continue; if ((e.aturde || 0) < t) pensarBicho(J, e, 0.016, Math.hypot(yo.x - e.x, yo.y - e.y), Math.atan2(yo.y - e.y, yo.x - e.x));
      assert.ok(Number.isFinite(e.x + e.y), `${e.k} se perdió en ${e.st}`); const [an, f] = cuadroBicho(e, t), F = BICHOS[e.k].filas[an] || BICHOS[e.k].filas['a' + an]; assert.ok(F && Number.isInteger(f) && f >= 0 && f < F[1], `${e.k} ${e.st} ${an} ${f}`); } if (cada?.(t) === false) return; } };
  const espera = (st, max = 9000) => { let ok = m.st === st; pasar(max, () => { if (m.st === st) { ok = true; return false; } }); assert.ok(ok || m.st === st, `${k} no llegó a ${st}, quedó en ${m.st}`); };
  const pega = (d = 1, e = m, mano = true) => { const q = recibeBicho(J, e, d, 0, mano); e.hp -= q; return q; };
  const mata = (e) => { e.muerto = t; caeBicho(J, e); };
  return {m, yo, ene, J, golpes, balas, charcos, jarros, caidos, golpeados, pasar, espera, pega, mata, nace, t: () => t};
}
