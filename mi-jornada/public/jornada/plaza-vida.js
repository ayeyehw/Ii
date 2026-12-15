// Lo que hace que las Tierras se muevan solas, sin menús ni avisos:
//  - el cielo de cada bioma: lluvia en la Pradera y las Ruinas, tormenta con rayos en la Pradera, llovizna en la Bruma
//    y el Cementerio, y ceniza que cae en la Tierra Quemada. Sale de la hora, así que todos ven el mismo cielo.
//  - bichos en el suelo que se espantan cuando te acercas: gorriones y conejos en la Pradera, palomas en las Ruinas,
//    cuervos en el Cementerio, ranas a la orilla de las charcas de la ciénaga y lagartijas en la Tierra Quemada.
//    Con lluvia los pájaros y los conejos se esconden y las ranas salen. Vuelven un rato después de que te vas.
// Todo se dibuja con pixeles sueltos, como las bandadas y las polillas.
import * as T from './plaza-tierras.mjs';
import * as M from './plaza-maps.mjs';

const mezcla = (a, b) => { let h = (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^ (h >>> 16)) >>> 0; };

// ---------- el cielo de cada bioma ----------
const CLIMA_MS = 420000; // cada siete minutos el cielo de un bioma puede cambiar
const SUBE = 45000; // lo que tarda en largarse o en escampar
const CIELOS = {
  pradera: [['lluvia', 0.22], ['tormenta', 0.1]],
  bruma: [['llovizna', 0.4], ['lluvia', 0.15]],
  cementerio: [['llovizna', 0.35]],
  ruinas: [['lluvia', 0.25]],
  quemada: [['ceniza', 0.4]],
};
const NUM = {pradera: 1, bruma: 2, quemada: 3, ruinas: 4, cementerio: 5};
const cieloDe = (z) => (z === 'afueras' ? 'pradera' : z);
function tipoEn(slot, z) {
  const lista = CIELOS[z]; if (!lista) return null;
  let r = (mezcla(slot, NUM[z] * 7919) % 1000) / 1000;
  for (const [k, p] of lista) { if (r < p) return k; r -= p; }
  return null;
}
// {k: 'lluvia'|'tormenta'|'llovizna'|'ceniza'|null, f: 0..1} para un bioma en un momento
export function climaEn(ahora, zona) {
  const z = cieloDe(zona), s = Math.floor(ahora / CLIMA_MS), k = tipoEn(s, z);
  if (!k) return {k: null, f: 0};
  const dentro = ahora - s * CLIMA_MS, antes = tipoEn(s - 1, z) === k, despues = tipoEn(s + 1, z) === k;
  const f = Math.min(antes ? 1 : dentro / SUBE, despues ? 1 : (CLIMA_MS - dentro) / SUBE, 1);
  return {k, f: Math.max(0, f)};
}
const mojado = (c) => (c.k === 'lluvia' || c.k === 'tormenta' ? c.f : c.k === 'llovizna' ? c.f * 0.5 : 0);
// En la tormenta cae un rayo cada tanto: devuelve qué tan fuerte brilla ahora (0..1).
const RAYO_MS = 9000;
export function rayoEn(ahora) {
  const s = Math.floor(ahora / RAYO_MS), h = mezcla(s, 911);
  if (h % 3 === 0) return 0; // no siempre cae
  const e = ahora - (s * RAYO_MS + (h >>> 4) % 6000);
  if (e < 0 || e > 420) return 0;
  return e < 90 ? 1 : e < 170 ? 0.15 : e < 260 ? 0.7 : 1 - (e - 260) / 160; // destello, apagón, segundo destello que se apaga
}

const LLUEVE = {
  lluvia: {gotas: 5, per: 520, largo: 6, alto: 84, viento: 16, a: 0.6, salpica: 1},
  tormenta: {gotas: 7, per: 430, largo: 8, alto: 96, viento: 26, a: 0.6, salpica: 1},
  llovizna: {gotas: 3, per: 900, largo: 3, alto: 70, viento: 8, a: 0.35, salpica: 0},
};
const TINTE = {lluvia: [30, 38, 60, 0.16], tormenta: [24, 28, 50, 0.24], llovizna: [60, 70, 90, 0.08], ceniza: [70, 50, 40, 0.14]};
const zonaCelda = new Map();
function zonaEn(cx, cy, P) {
  const key = cx * 4096 + cy; let z = zonaCelda.get(key);
  if (z === undefined) { z = T.zonaDe(cx * P + P / 2, cy * P + P / 2).k; if (zonaCelda.size > 6000) zonaCelda.clear(); zonaCelda.set(key, z); }
  return z;
}
// Se dibuja encima de todo lo del suelo y de la luz: lluvia y ceniza en el aire, el cielo más oscuro y los rayos.
export function dibujarClima(ctx, vista, ahora, me) {
  const [vx, vy, vw, vh] = vista, P = 40, C = {}, cielo = (z) => (C[z] ??= climaEn(ahora, z));
  ctx.save();
  if (me) { // el cielo de donde estás parado oscurece la vista
    const c = cielo(T.zonaDe(me.x, me.y).k), tn = c.k && TINTE[c.k];
    if (tn) { ctx.fillStyle = `rgba(${tn[0]},${tn[1]},${tn[2]},${tn[3] * c.f})`; ctx.fillRect(vx - 2, vy - 2, vw + 4, vh + 4); }
    const r = c.k === 'tormenta' ? rayoEn(ahora) * c.f : 0;
    if (r > 0) { ctx.fillStyle = `rgba(232,238,255,${0.42 * r})`; ctx.fillRect(vx - 2, vy - 2, vw + 4, vh + 4); }
  }
  for (let cy = Math.floor((vy - 20) / P); cy <= Math.floor((vy + vh + 100) / P); cy++) for (let cx = Math.floor((vx - 40) / P); cx <= Math.floor((vx + vw + 20) / P); cx++) {
    const c = cielo(zonaEn(cx, cy, P)); if (!c.k || c.f <= 0) continue;
    const h = mezcla(cx * 31 + 7, cy * 17 + 3);
    if (c.k === 'ceniza') { // copos grises que bajan despacio y se mecen
      for (let i = 0; i < 5; i++) {
        const hi = mezcla(h, i + 1); if ((hi % 100) / 100 > c.f) continue;
        const k = ((ahora / (5200 + hi % 2400)) + (hi >>> 8) % 1000 / 1000) % 1, x = cx * P + (hi >>> 4) % P + Math.sin(ahora / 900 + hi % 50) * 6 - k * 20, y = cy * P + (hi >>> 12) % P - 60 + k * 100;
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8; ctx.fillStyle = hi & 1 ? '#c8beb4' : '#7e746c';
        ctx.fillRect(Math.round(x), Math.round(y), hi & 2 ? 2 : 1, 1);
      }
      continue;
    }
    const L = LLUEVE[c.k];
    for (let i = 0; i < L.gotas; i++) {
      const hi = mezcla(h, i + 11); if ((hi % 100) / 100 > c.f) continue;
      const gx = cx * P + (hi >>> 4) % P, gy = cy * P + (hi >>> 12) % P, k = ((ahora / (L.per + hi % 140)) + ((hi >>> 20) % 1000) / 1000) % 1;
      if (k < 0.84) { // cae inclinada (el viento viene de la derecha)
        const q = 1 - k / 0.84, x = gx + L.viento * q, y = gy - L.alto * q;
        ctx.globalAlpha = L.a; ctx.fillStyle = '#d2e0ff';
        for (let j = 0; j < L.largo; j++) ctx.fillRect(Math.round(x + j * L.viento / L.alto), Math.round(y - j), 1, 1);
      } else if (L.salpica) { // al tocar el suelo salta en dos gotitas
        const e = (k - 0.84) / 0.16;
        ctx.globalAlpha = (1 - e) * 0.65; ctx.fillStyle = '#dbe6ff';
        ctx.fillRect(Math.round(gx - 1 - e * 2), Math.round(gy - e * 2), 1, 1); ctx.fillRect(Math.round(gx + 1 + e * 2), Math.round(gy - e * 2), 1, 1);
        ctx.globalAlpha = (1 - e) * 0.35; ctx.fillRect(Math.round(gx - 1), gy, 3, 1);
      }
    }
  }
  ctx.restore();
}

// ---------- bichos que se espantan ----------
const COLORES = {
  gorrion: {cuerpo: '#7a5a3c', pecho: '#d8c49a', cabeza: '#5a4030', pico: '#e0a83a'},
  paloma: {cuerpo: '#8c8a9a', pecho: '#b8b0c4', cabeza: '#646a86', pico: '#d8a8a0'},
  cuervo: {cuerpo: '#1c1824', pecho: '#2e2a3c', cabeza: '#15111b', pico: '#5a5468'},
};
const CUANDO = { // cuántas celdas del bioma tienen algo, y de qué
  pradera: [['gorriones', 0.3], ['conejo', 0.18]],
  afueras: [['gorriones', 0.35], ['conejo', 0.1]],
  ruinas: [['palomas', 0.28]],
  cementerio: [['cuervos', 0.3]],
  quemada: [['lagartija', 0.24]],
};
const ESPANTA = {gorriones: 44, palomas: 46, cuervos: 56, conejo: 40, rana: 30, lagartija: 34}; // a cuántos pixeles huyen
const VUELVE = 22000; // un rato después vuelven, si ya no estás encima
const NIDO_P = 150;
const nidos = new Map(), huidas = new Map();
export const oidos = new Set(); // quien quiera oír cuando algo huye (el sonido de las alas, el chapuzón)
const pisable = (x, y) => (M.walkable ? M.walkable('tierras', x, y) : true);
function nido(cx, cy) {
  const key = cx * 4096 + cy; if (nidos.has(key)) return nidos.get(key);
  const h = mezcla(cx * 7 + 13, cy * 11 + 5), x = cx * NIDO_P + 24 + h % (NIDO_P - 48), y = cy * NIDO_P + 24 + (h >>> 8) % (NIDO_P - 48);
  let b = null;
  if (x > 0 && y > 0 && x < (T.TW || 3200) && y < (T.TH || 2400)) {
    const z = T.zonaDe(x, y).k, lista = CUANDO[z];
    let r = ((h >>> 16) % 1000) / 1000;
    if (lista) for (const [k, p] of lista) { if (r < p) { b = k; break; } r -= p; }
    if (b && !pisable(x, y)) b = null;
    if (b) {
      const n = b === 'conejo' || b === 'lagartija' ? 1 : b === 'cuervos' ? 2 : 3 + (h & 1);
      b = {k: b, key, x, y, z, h, n, aves: b === 'gorriones' || b === 'palomas' || b === 'cuervos'};
    }
  }
  nidos.set(key, b);
  return b;
}
// las ranas viven a la orilla de cada charca de la ciénaga, dos o tres por charca
let ranas = null;
function lasRanas() {
  if (ranas) return ranas;
  ranas = [];
  for (const [i, P] of (T.BRUMA?.charcas || []).entries()) {
    const n = 2 + (i % 2);
    for (let j = 0; j < n; j++) {
      const h = mezcla(i * 97 + 3, j * 13 + 1), a = (j / n) * Math.PI * 2 + (h % 100) / 60;
      ranas.push({k: 'rana', key: 'r' + i + '-' + j, x: P.x + Math.cos(a) * (P.rx + 3), y: P.y + Math.sin(a) * (P.ry + 2), h, n: 1, charca: P, z: 'bruma'});
    }
  }
  return ranas;
}
const huyeDe = (b, me, t) => { // se espanta: guarda hacia dónde se va y avisa a quien escucha
  const ang = Math.atan2(b.y - me.y, b.x - me.x) + ((b.h % 60) - 30) / 100;
  huidas.set(b.key, {t, ang});
  for (const f of oidos) try { f(b.k, b.x, b.y); } catch {}
};
function despierto(b, ahora, noche, cielo) {
  const moja = mojado(cielo);
  if (b.k === 'rana') return noche || moja > 0.2 || (b.h >>> 3) % 3 === 0; // de día solo unas pocas, con lluvia todas
  if (b.k === 'conejo') return moja < 0.4; // los conejos salen de día y de noche
  if (noche) return false; // de noche los pájaros y las lagartijas duermen
  if (b.k === 'lagartija') return true;
  return moja < 0.4; // con lluvia los pájaros y los conejos se esconden
}
// Se agregan a la lista ordenada de plaza.js (así quedan detrás o delante de quien pase).
export function bichos(lista, vista, t, ctx, me) {
  const [vx, vy, vw, vh] = vista, ahora = Date.now(), noche = T.esNoche(ahora), C = {}, cielo = (z) => (C[z] ??= climaEn(ahora, z));
  const ver = (b) => b.x > vx - 40 && b.x < vx + vw + 40 && b.y > vy - 30 && b.y < vy + vh + 50;
  const cerca = [];
  for (let cy = Math.floor((vy - 60) / NIDO_P); cy <= Math.floor((vy + vh + 60) / NIDO_P); cy++) for (let cx = Math.floor((vx - 60) / NIDO_P); cx <= Math.floor((vx + vw + 60) / NIDO_P); cx++) { const b = nido(cx, cy); if (b && ver(b)) cerca.push(b); }
  for (const b of lasRanas()) if (ver(b)) cerca.push(b);
  for (const b of cerca) {
    const hu = huidas.get(b.key), d = me ? Math.hypot(b.x - me.x, b.y - me.y) : 1e9;
    if (hu) {
      if (t - hu.t > VUELVE && d > 120) huidas.delete(b.key);
      else if (t - hu.t < 1600) lista.push({y: b.y, fn: () => dibujarHuida(ctx, b, hu, t)});
      continue;
    }
    if (!despierto(b, ahora, noche, cielo(b.z))) continue;
    if (me && d < ESPANTA[b.k]) { huyeDe(b, me, t); lista.push({y: b.y, fn: () => dibujarHuida(ctx, b, huidas.get(b.key), t)}); continue; }
    lista.push({y: b.y, fn: () => dibujarQuieto(ctx, b, t)});
  }
}
// dónde queda cada pájaro de una bandada, alrededor del nido
const lugarAve = (b, j) => [b.x + ((mezcla(b.h, j + 1) % 21) - 10), b.y + ((mezcla(b.h, j + 7) % 11) - 5)];
function pajarito(ctx, x, y, s, picotea, c) {
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - 2, y, 5, 1); // sombra
  ctx.fillStyle = c.cuerpo; ctx.fillRect(x - 2, y - 3, 4, 2); ctx.fillRect(s > 0 ? x - 3 : x + 2, y - 4, 1, 1); // cuerpo y cola
  ctx.fillStyle = c.pecho; ctx.fillRect(s > 0 ? x - 1 : x - 2, y - 2, 3, 1);
  const hx = s > 0 ? x + 1 + (picotea ? 1 : 0) : x - 3 - (picotea ? 1 : 0), hy = picotea ? y - 2 : y - 5;
  ctx.fillStyle = c.cabeza; ctx.fillRect(hx, hy, 2, 2);
  ctx.fillStyle = c.pico; ctx.fillRect(s > 0 ? hx + 2 : hx - 1, hy + 1, 1, 1);
  ctx.fillStyle = '#120c10'; ctx.fillRect(s > 0 ? hx + 1 : hx, hy, 1, 1);
  ctx.fillStyle = '#3a2a22'; ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1); // patitas
}
function aveVolando(ctx, x, y, t, j, c) { // una "v" que aletea
  const arriba = Math.sin(t / 55 + j * 1.7) > 0;
  ctx.fillStyle = c.cuerpo;
  if (arriba) { ctx.fillRect(x - 3, y - 2, 1, 1); ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 1, y - 1, 2, 1); ctx.fillRect(x + 3, y - 2, 1, 1); }
  else { ctx.fillRect(x - 3, y + 1, 1, 1); ctx.fillRect(x - 2, y, 2, 1); ctx.fillRect(x + 1, y, 2, 1); ctx.fillRect(x + 3, y + 1, 1, 1); }
  ctx.fillStyle = c.cabeza; ctx.fillRect(x, y - 1, 1, 2);
}
function conejo(ctx, x, y, s, t, ph, salto = 0) {
  const come = Math.sin(t / 640 + ph) > 0.55, oreja = Math.sin(t / 1900 + ph * 2) > 0.85; // mastica y a veces baja una oreja
  const yy = y - salto, hx = s > 0 ? x + 2 : x - 4, hy = yy - (come ? 4 : 5), ox = s > 0 ? hx : hx + 2;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - 3, y, 7, 1);
  ctx.fillStyle = '#b89878'; ctx.fillRect(x - 2, yy - 3, 5, 3); ctx.fillRect(x - 1, yy - 4, 3, 1); // lomo redondo
  ctx.fillStyle = '#e8d8c0'; ctx.fillRect(x - 1, yy - 1, 3, 1); // panza
  ctx.fillStyle = '#a88868'; ctx.fillRect(hx, hy, 3, 3); // cabeza
  ctx.fillRect(ox, hy - 2, 1, 2); ctx.fillRect(ox + (s > 0 ? -1 : 1), hy - (oreja ? 1 : 2), 1, oreja ? 1 : 2); // orejas hacia atrás
  ctx.fillStyle = '#e8a8a8'; ctx.fillRect(ox, hy - 1, 1, 1);
  ctx.fillStyle = '#120c10'; ctx.fillRect(s > 0 ? hx + 2 : hx, hy + 1, 1, 1);
  ctx.fillStyle = '#fff8ee'; ctx.fillRect(s > 0 ? x - 3 : x + 3, yy - 3, 1, 1); // colita
}
function rana(ctx, x, y, t, ph, salto = 0) {
  const yy = y - salto, papo = Math.sin(t / 260 + ph) > 0.4;
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 2, y, 5, 1);
  ctx.fillStyle = '#3f7a2c'; ctx.fillRect(x - 2, yy - 2, 5, 2);
  ctx.fillStyle = '#6aa83e'; ctx.fillRect(x - 1, yy - 3, 3, 1);
  ctx.fillStyle = '#c8e870'; ctx.fillRect(x - 2, yy - 4, 1, 1); ctx.fillRect(x + 2, yy - 4, 1, 1); // ojos saltones
  ctx.fillStyle = '#120c10'; ctx.fillRect(x - 2, yy - 3, 1, 1); ctx.fillRect(x + 2, yy - 3, 1, 1);
  if (papo && !salto) { ctx.fillStyle = '#e0eea8'; ctx.fillRect(x, yy - 1, 2, 1); }
}
function lagartija(ctx, x, y, s, t, ph) {
  const cola = Math.sin(t / 180 + ph) > 0 ? 1 : 0;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - 3, y + 1, 7, 1);
  ctx.fillStyle = '#c0602a'; ctx.fillRect(x - 2, y - 1, 4, 1);
  ctx.fillStyle = '#8a3a1a'; ctx.fillRect(s > 0 ? x - 4 : x + 2, y - 1 + cola, 2, 1); ctx.fillRect(s > 0 ? x - 5 : x + 4, y - cola, 1, 1); // cola que se mueve
  ctx.fillStyle = '#e0884a'; ctx.fillRect(s > 0 ? x + 2 : x - 3, y - 1, 1, 1); // cabeza
  ctx.fillStyle = '#6a2a12'; ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y - 2, 1, 1); // patitas
}
function dibujarQuieto(ctx, b, t) {
  const ph = (b.h % 1000) / 100;
  if (b.aves) {
    const c = COLORES[b.k === 'gorriones' ? 'gorrion' : b.k === 'palomas' ? 'paloma' : 'cuervo'];
    for (let j = 0; j < b.n; j++) {
      const [x, y] = lugarAve(b, j), pj = ph + j * 1.9, s = Math.floor(t / (2300 + j * 400) + pj) % 2 ? 1 : -1;
      const brinco = Math.floor(t / 180 + pj) % 17 === 0 ? 1 : 0; // un saltito de vez en cuando
      pajarito(ctx, Math.round(x), Math.round(y) - brinco, s, Math.sin(t / (310 + j * 70) + pj) > 0.55, c);
    }
  } else if (b.k === 'conejo') conejo(ctx, Math.round(b.x), Math.round(b.y), Math.floor(t / 4100 + ph) % 2 ? 1 : -1, t, ph);
  else if (b.k === 'rana') rana(ctx, Math.round(b.x), Math.round(b.y), t, ph);
  else if (b.k === 'lagartija') lagartija(ctx, Math.round(b.x + Math.sin(t / 2600 + ph) * 3), Math.round(b.y), Math.floor(t / 3000 + ph) % 2 ? 1 : -1, t, ph);
}
function dibujarHuida(ctx, b, hu, t) {
  const e = (t - hu.t) / 1000, cx = Math.cos(hu.ang), cy = Math.sin(hu.ang), s = cx >= 0 ? 1 : -1, ph = (b.h % 1000) / 100;
  ctx.save();
  if (b.aves) { // salen volando cada uno para su lado, suben y se pierden
    const c = COLORES[b.k === 'gorriones' ? 'gorrion' : b.k === 'palomas' ? 'paloma' : 'cuervo'], v = b.k === 'cuervos' ? 70 : 95;
    for (let j = 0; j < b.n; j++) {
      const [x0, y0] = lugarAve(b, j), demora = j * 0.06, ej = Math.max(0, e - demora), abre = ((mezcla(b.h, j + 3) % 50) - 25) / 60;
      const x = x0 + Math.cos(hu.ang + abre) * ej * v, y = y0 + Math.sin(hu.ang + abre) * ej * v * 0.6 - ej * 34 - ej * ej * 26;
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.5 - ej) / 0.5));
      if (ej === 0) pajarito(ctx, Math.round(x0), Math.round(y0), s, false, c);
      else { ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(Math.round(x0 + Math.cos(hu.ang + abre) * ej * v) - 2, Math.round(y0 + Math.sin(hu.ang + abre) * ej * v * 0.6) + 2, 4, 1); aveVolando(ctx, Math.round(x), Math.round(y), t, j, c); }
    }
  } else if (b.k === 'conejo') { // se va a los saltos y se mete en el pasto
    const k = Math.min(e, 1), x = b.x + cx * k * 70, y = b.y + cy * k * 45, salto = Math.abs(Math.sin(e * Math.PI * 4.5)) * 5;
    ctx.globalAlpha = Math.max(0, Math.min(1, (1.15 - e) / 0.35));
    conejo(ctx, Math.round(x), Math.round(y), s, t, ph, Math.round(salto));
  } else if (b.k === 'rana') { // salta al agua y deja un anillo
    const P = b.charca, k = Math.min(1, e / 0.35), x = b.x + (P.x - b.x) * 0.35 * k, y = b.y + (P.y - b.y) * 0.35 * k;
    if (e < 0.35) rana(ctx, Math.round(x), Math.round(y), t, ph, Math.round(Math.sin(k * Math.PI) * 7));
    else { const a = (e - 0.35) / 0.7; if (a < 1) { ctx.globalAlpha = (1 - a) * 0.7; ctx.strokeStyle = '#d8ecd0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Math.round(x) + 0.5, Math.round(y) + 0.5, 2 + a * 7, 1 + a * 3, 0, 0, 7); ctx.stroke(); } }
  } else if (b.k === 'lagartija') { // sale disparada y desaparece entre las piedras
    const k = Math.min(1, e / 0.28);
    ctx.globalAlpha = Math.max(0, 1 - (e - 0.2) / 0.15);
    lagartija(ctx, Math.round(b.x + cx * k * 30), Math.round(b.y + cy * k * 18), s, t * 4, ph);
  }
  ctx.restore();
}
