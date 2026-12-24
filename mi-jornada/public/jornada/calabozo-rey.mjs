// La pelea del Rey Huesardo. Todo es de su casa: manos con anillo que salen del piso y te agarran para que él caiga encima, tumbas
// donde se esconde (la corona que asoma lo delata) y los huesos que tira, que quedan en el piso y en la segunda fase se vuelven su
// trono con patas. Lo que barras antes es trono que no tendrá. Lo corre el anfitrión; manos, tumbas y huesos viajan en el objeto del jefe.
import {MEMORIA} from './calabozo-memoria.mjs';
export {memoriaRey, SITIOS_BARRIL} from './calabozo-memoria.mjs';
const TAU = Math.PI * 2;
export const REY = {
  mano: {aviso: 700, cada: 250, vive: 5200, r: 13}, // ms de tierra que tiembla, entre manos, cuánto quedan de pie; r del agarrón
  tumba: {abre: 780, aviso: 720, arriba: 1050, baja: 280, atora: 2300, aguanta: 0.022}, // aguanta: parte de su vida que hay que pegarle asomado para que se atore
  trono: {arma: 1000, paso: 1350, alza: 560, dura: 13000, base: 0.05, porHueso: 0.011, cuerpo: 0.3, rompe: 2700}, // vida del trono según los huesos del piso; cuerpo: lo que le llega a él
  huesos: 14, // los que caben en el piso
};
export const SITIOS_TUMBA = [[110, 116], [274, 116], [192, 146], [126, 192], [254, 192]];
// Una mano que sale en (x, y) a los `tras` ms: la tierra tiembla, agarra a quien siga ahí y se queda de pie un rato
export function brotar(J, x, y, tras = 0) {
  const j = J.j, M = REY.mano, p = {x: J.limX(x), y: J.limY(y)}; J.chocar(p, 6); j.manoN = (j.manoN || 0) + 1;
  (j.palmas ||= []).push({i: j.manoN, x: p.x, y: p.y, t0: J.clock + tras + M.aviso, fin: J.clock + tras + M.aviso + M.vive});
  J.despues(tras, () => J.marca({tipo: 'circulo', x: p.x, y: p.y, r: M.r, dur: M.aviso, dano: 0.5, est: 'agarra'}));
}
// Un hueso que cae y se queda (el más viejo se deshace si no caben)
export function dejarHueso(j, x, y) { j.huesoN = (j.huesoN || 0) + 1; (j.huesos ||= []).push([j.huesoN, Math.round(x), Math.round(y)]); if (j.huesos.length > REY.huesos) j.huesos.shift(); }
export const vidaTrono = (max, huesos) => max * (REY.trono.base + REY.trono.porHueso * Math.min(REY.huesos, huesos));
// Lo que deja a medias al cortarle un ataque: sale del hoyo, se cierran las tumbas y el trono se acaba
export function limpiarRey(j, clock) { j.bajo = 0; j.hoyo = null; j.trono = 0; j.r = 17; for (const t of j.tumbas || []) t.fin ||= clock; }

export const esDelRey = (st) => ['manos', 'tumbas', 'atora', 'junta', 'trono', 'pisa', 'quiebra', 'convoca'].includes(st);
export function pensarRey(J, K) {
  const {j, yo, clock} = J, {pasa, anda, apunta, vuela, a, d, e, p2, fu} = K;
  if (j.st === 'manos') { // clava el cetro: brotan debajo de ti y alrededor. Al que agarran le cae el panzazo
    const M = REY.mano, n = (p2 ? 7 : 5) + (J.grupo ? 1 : 0);
    if (!j.hecho && e >= 420) {
      j.hecho = 1; J.son('g-alarma', 0.5); J.temblor(4); const g = J.azar() * TAU; brotar(J, yo.x, yo.y);
      for (let i = 1; i < n; i++) { const an = g + i / (n - 1) * TAU, l = i % 2 ? 40 : 64; brotar(J, yo.x + Math.cos(an) * l, yo.y + Math.sin(an) * l * 0.8, i * M.cada * (p2 ? 0.6 : 0.8)); }
    }
    if (j.hecho && j.hecho < 3 && e >= 420 + M.aviso * j.hecho) { j.hecho++; brotar(J, yo.x, yo.y); } // te sigue: dos más bajo tus pies
    if (e > 420 + M.aviso * 2.4) pasa('salto'); return;
  }
  if (j.st === 'tumbas') { // se mete en una y juega a las escondidas
    const T = REY.tumba, k = p2 ? 0.78 : 1, veces = p2 ? 4 : 3;
    if (!j.tumbas?.length || j.tumbas[0].fin) {
      const l = SITIOS_TUMBA.map((s) => [J.azar(), s]).sort((x, y) => x[0] - y[0]).slice(0, p2 ? 4 : 3).map(([, [x, y]]) => { const p = {x, y}; J.chocar(p, 20); return p; });
      j.tumbas = l.map((s, i) => ({x: s.x, y: s.y, t0: clock + i * 130})); J.son('jpisa', 0.7, 0.7); J.temblor(5); j.vez = 0; j.hoyo = null; return;
    }
    if (!j.hoyo) { // salta adentro
      if (j.hecho === 0 && e >= T.abre) { j.hecho = 1; const s = j.tumbas.map((t) => [Math.hypot(t.x - j.x, t.y - j.y), t]).sort((x, y) => x[0] - y[0])[0][1]; Object.assign(j, {ox: j.x, oy: j.y, dx: s.x, dy: s.y}); J.son('rodar', 0.6, 0.7); }
      if (j.hecho === 1) { vuela(T.abre, 460, 34); if (e >= T.abre + 460) { j.x = j.dx; j.y = j.dy; j.z = 0; j.bajo = 1; j.hoyo = {i: -1, t: clock - 9999, fase: 'nada'}; J.son('jpisa', 0.5, 1.3); } }
      return;
    }
    const H = j.hoyo, q = clock - H.t;
    if (H.fase === 'nada') {
      if (H.t > 0 && q < T.baja) return;
      if (j.vez >= veces) { pasa('piensa'); limpiarRey(j, clock); const s = {x: j.x, y: j.y + 22}; J.chocar(s, j.r); j.x = s.x; j.y = s.y; J.vfx('aterriza', j.x, j.y, 0.5); return; }
      let i = Math.floor(J.azar() * j.tumbas.length); if (i === H.i) i = (i + 1) % j.tumbas.length;
      j.vez++; j.x = j.tumbas[i].x; j.y = j.tumbas[i].y; j.hoyo = {i, t: clock, fase: 'aviso'}; J.son('g-crack', 0.35, 0.8); return;
    }
    if (H.fase === 'aviso') { if (q >= T.aviso * k) { j.hoyo = {i: H.i, t: clock, fase: 'arriba', hp: j.hp}; j.bajo = 0; J.son('jqueja', 0.5, 1.3); J.temblor(2); } return; }
    if (H.fase === 'arriba') {
      if (H.hp - j.hp >= j.max * T.aguanta) { atorar(J); return; }
      if (!H.tiro && q >= 260) { // él tira un abanico; cada mano de las otras tumbas, un hueso
        H.tiro = 1; J.son('aflecha', 0.7); const n = p2 ? 6 : 5; for (let i = 0; i < n; i++) J.bala(j.x, j.y - 26, a + (i - (n - 1) / 2) * 0.3, 118, 'hueso', {gira: 9});
        j.tumbas.forEach((t, i) => { if (i !== H.i) J.bala(t.x, t.y - 14, Math.atan2(yo.y - t.y, yo.x - t.x), 96, 'hueso', {gira: 9}); });
      }
      if (q >= T.arriba * k) { j.bajo = 1; j.hoyo = {i: H.i, t: clock, fase: 'nada'}; }
    }
    return;
  }
  if (j.st === 'convoca') { // llama a los que te guardó. Si no queda nadie, se queda esperando con el brazo en alto
    if (!j.hecho) { j.hecho = 1; J.son('jrugido', 0.8); J.temblor(4); }
    if (e >= 900 && j.hecho === 1) { j.hecho = 2; if (!J.convoca()) { pasa('duerme'); j.abierto = 1; j.dura = MEMORIA.plantado; J.son('jqueja', 0.8); J.flota('...', j.x, j.y - 74, '#d8dcef'); return; } }
    if (e > 1500) pasa('piensa'); return;
  }
  if (j.st === 'junta') { // los huesos del piso vuelven a él y le hacen un trono con patas
    if (!j.hecho) { j.hecho = 1; j.conH = Math.min(REY.huesos, J.quedan?.() ?? (j.huesos?.length || 0)); j.junta = clock; j.juntaN = j.huesoN || 0; j.huesos = []; J.son('g-crack', 0.8, 0.6); J.temblor(4); }
    if (e >= REY.trono.arma) { pasa('trono'); j.trono = j.tronoMax = vidaTrono(j.max, j.conH || 0); j.sube = clock; j.pisadas = 0; j.r = 22; J.son('jrugido', 0.8); J.temblor(6); J.onda(j.x, j.y, 0); }
    return;
  }
  if (j.st === 'trono' || j.st === 'pisa') {
    if (j.trono <= 0 || clock - j.sube > REY.trono.dura) { quebrar(J); return; }
    if (j.st === 'trono') { if (d > 26) anda(fu ? 62 : 50); if (clock >= (j.sigP || 0)) { j.sigP = clock + 240; J.son('jpisa', 0.22, 1.9); } if (e > REY.trono.paso * (fu ? 0.7 : 1)) { pasa('pisa'); const l = Math.min(d, 62), p = {x: J.limX(j.x + Math.cos(a) * l), y: J.limY(j.y + Math.sin(a) * l)}; j.dx = p.x; j.dy = p.y; J.marca({tipo: 'circulo', x: p.x, y: p.y, r: 32, dur: REY.trono.alza, dano: 1, jefe: true}); } return; }
    if (!j.hecho && e >= REY.trono.alza) { // cada tercera pisada levanta manos en fila
      j.hecho = 1; j.pisadas = (j.pisadas || 0) + 1; J.son('jpisa'); J.temblor(6); J.vfx('aterriza', j.dx, j.dy, 0.7); J.roza?.(j.dx, j.dy, 32); J.onda(j.dx, j.dy, 0);
      if (j.pisadas % 3 === 0) { const g = Math.atan2(yo.y - j.dy, yo.x - j.dx); for (let i = 1; i <= 5; i++) brotar(J, j.dx + Math.cos(g) * i * 32, j.dy + Math.sin(g) * i * 32, i * 120); }
      else for (let i = 0; i < 5; i++) J.bala(j.dx, j.dy - 5, a + (i - 2) * 0.42, 110, 'hueso', {gira: 9});
    }
    if (e > REY.trono.alza + 460) pasa('trono');
  }
}
// El panzazo cayó al borde de uno de los hoyos que hiciste tú: se queda metido hasta la cintura y lo deja tapado
export function caerHoyo(J, h) { const {j, clock} = J; limpiarRey(j, clock); (j.tapados ||= []).push(h.i); j.x = h.x; j.y = h.y; j.z = 0; j.tumbas = [{x: h.x, y: h.y, t0: clock - 600}]; Object.assign(j, {st: 'atora', t: clock, hecho: 0, bajo: 0, abierto: 1, dura: MEMORIA.atora}); j.hoyo = {i: 0, t: clock, fase: 'atora'}; J.son('jqueja', 0.9); J.son('g-crack', 0.8, 0.6); J.temblor(7); }
function atorar(J) { const {j, clock} = J, H = j.hoyo; Object.assign(j, {st: 'atora', t: clock, hecho: 0, bajo: 0, abierto: 1, dura: REY.tumba.atora}); if (H) j.hoyo = {i: H.i, t: clock, fase: 'atora'}; J.son('jqueja', 0.9); J.son('jchoque', 0.5); J.temblor(5); }
function quebrar(J) { // el trono se desarma: los huesos vuelven al piso y él queda sentado
  const {j, clock} = J, roto = j.trono <= 0; limpiarRey(j, clock); Object.assign(j, {st: 'quiebra', t: clock, hecho: 0, z: 0, abierto: 1, dura: roto ? REY.trono.rompe : 1500});
  J.son('g-crack', 1, 0.7); J.son('jchoque', 0.8); J.temblor(8); J.vfx('aterriza', j.x, j.y, 1);
  for (let i = 0; i < 7; i++) { const g = i / 7 * TAU + J.azar() * 0.5, l = 44 + J.azar() * 30; dejarHueso(j, J.limX(j.x + Math.cos(g) * l), J.limY(j.y + Math.sin(g) * l * 0.7)); }
}
// Cuando se le pasa lo abierto: sale de donde estaba
export function repuesto(J) { const j = J.j; if (j.st === 'atora') { limpiarRey(j, J.clock); const p = {x: j.x, y: j.y + 22}; J.chocar(p, 17); j.x = p.x; j.y = p.y; } }
export function pasarTumbas(j, clock) { if (j.tumbas?.length && j.tumbas[0].fin && clock > j.tumbas[0].fin + 800) j.tumbas = []; if (j.palmas?.length) j.palmas = j.palmas.filter((m) => clock < m.fin + 400); }

// Un barril le reventó al lado: queda tirado y recibe el doble. Sin cabeza, primero la recupera; en el trono, se le desarma; asomado, se atora.
export function aturdirRey(j, clock) {
  if (j.muerto || j.entrando || j.abierto || j.bajo || j.st === 'cambia' || j.st === 'entra') return false;
  if (j.st === 'trono' || j.st === 'pisa') { j.trono = 0; return true; }
  if (j.hoyo?.fase === 'arriba') { j.hoyo.hp = 1e9; return true; }
  if (j.st === 'cabeza' && j.cuerpo) { if (clock - j.t < 4700) j.t = clock - 4700; j.golpeado = 1; return true; }
  limpiarRey(j, clock); Object.assign(j, {st: 'duerme', t: clock, hecho: 0, z: 0, abierto: 1, dura: 2200}); return true;
}

// ---------- cómo se ve ----------
export const CELDA = [128, 116, 64, 92], CHICA = [80, 72, 40, 58]; // [ancho, alto, pie x, pie y]: el Rey, su tumba y su trono; y las manos
const lamina = (ctx, im, f, fila, x, y, izq, [W, H, PX, PY] = CHICA) => { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); if (izq) ctx.scale(-1, 1); ctx.drawImage(im, f * W, fila * H, W, H, -PX, -PY, W, H); ctx.restore(); };
const FILA_TRONO = ['trono_arma', 'trono_anda', 'trono_pisa', 'trono_rompe'];
export function cuadroRey(j, clock) { // [animación, cuadro]; las del trono están en su propia hoja
  const e = clock - j.t, v = (ms, n = 6) => Math.floor(clock / ms) % n;
  switch (j.st) {
    case 'manos': return ['llama', e < 420 ? Math.min(3, Math.floor(e / 110)) : 2 + v(140, 2)];
    case 'tumbas': return j.hoyo ? ['huesos', j.hoyo.tiro ? 2 : 1] : e < REY.tumba.abre ? ['llama', Math.min(3, Math.floor(e / 130))] : ['salto', 2 + v(110, 2)];
    case 'atora': return ['muere', v(150, 2)];
    case 'convoca': return ['llama', e < 420 ? Math.min(3, Math.floor(e / 110)) : 2 + v(140, 2)];
    case 'junta': return ['trono_arma', Math.min(5, Math.floor(e / REY.trono.arma * 6))];
    case 'trono': return ['trono_anda', v(85)];
    case 'pisa': return ['trono_pisa', e < REY.trono.alza ? Math.min(2, Math.floor(e / 150)) : e < REY.trono.alza + 160 ? 3 : 4];
    case 'quiebra': return ['trono_rompe', Math.min(5, Math.floor(e / 110))];
  }
  return null;
}
export function dibujarTrono(ctx, im, j, n, f, izq) { if (im) lamina(ctx, im, f, FILA_TRONO.indexOf(n), j.x, j.y + 2 - Math.round(j.z || 0), izq, CELDA); }
// Asomado en el hoyo: cuánto sale (0 a 1). En el aviso solo se ve la punta de la corona
export function asoma(j, clock) {
  const o = j.hoyo; if (!o) return null; const q = clock - o.t;
  if (o.fase === 'aviso') return 0.36 * Math.min(1, q / 200) + 0.03 * Math.sin(clock / 60);
  if (o.fase === 'arriba') return 0.36 + 0.64 * Math.min(1, q / 110);
  if (o.fase === 'atora') return 0.8 + 0.05 * Math.sin(clock / 90);
  return q < 140 && o.i >= 0 ? 1 - q / 140 : 0;
}
export function dibujarTumba(ctx, im, j, i, clock, mano) { // la tumba y, si es de las falsas, la mano que hace de señuelo
  const t = j.tumbas[i]; if (!im || clock < t.t0) return; const s = Math.floor((clock - t.t0) / 95), c = t.fin ? 5 - Math.floor((clock - t.fin) / 95) : 9, f = Math.min(5, s, c); if (f < 0) return;
  lamina(ctx, im, f, 0, t.x, t.y, false, CELDA);
  const o = j.hoyo; if (!o || o.i < 0 || o.i === i || !mano || t.fin || !['aviso', 'arriba'].includes(o.fase)) return;
  const q = clock - o.t, k = o.fase === 'aviso' ? Math.min(1, q / 220) * 0.55 : q < 620 ? 1 : Math.max(0, 1 - (q - 620) / 160);
  recorte(ctx, t.x, t.y, () => lamina(ctx, mano, Math.floor(clock / 100 + i * 2) % 6, 1, t.x, t.y + 8 + Math.round((1 - k) * 34), false));
}
export function recorte(ctx, x, y, f) { ctx.save(); ctx.beginPath(); ctx.rect(x - 48, y - 110, 96, 117); ctx.clip(); f(); ctx.restore(); }
export function dibujarPalma(ctx, im, m, clock, cierra) { // tierra que tiembla, sale de golpe, espera moviendo los dedos y se hunde
  if (!im) return; const e = clock - m.t0; if (e < -REY.mano.aviso) return;
  if (e < 0) { lamina(ctx, im, Math.floor(clock / 90) % 2, 0, m.x, m.y + 2, false); return; }
  if (clock > m.fin) { const f = 3 - Math.floor((clock - m.fin) / 90); if (f >= 0) lamina(ctx, im, f, 0, m.x, m.y + 2, false); return; }
  if (cierra != null && clock - cierra < 1000) { lamina(ctx, im, Math.min(5, 2 + Math.floor((clock - cierra) / 90)), 2, m.x, m.y + 2, false); return; }
  if (e < 260) lamina(ctx, im, 2 + Math.floor(e / 65), 0, m.x, m.y + 2, false); else lamina(ctx, im, Math.floor(clock / 120 + m.i) % 6, 1, m.x, m.y + 2, false);
}
