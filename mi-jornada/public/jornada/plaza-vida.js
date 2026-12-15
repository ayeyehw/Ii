// Lo que hace que las Tierras se muevan solas, sin menús ni avisos:
//  - el cielo de cada bioma: lluvia en la Pradera y las Ruinas, tormenta con rayos en la Pradera, llovizna con neblina
//    en la Bruma y el Cementerio, y ceniza con brasas en la Tierra Quemada. Sale de la hora, así que todos ven el mismo cielo.
//  - bichos en el suelo que se espantan cuando te acercas: gorriones y conejos en la Pradera, palomas en las Ruinas,
//    cuervos en el Cementerio, ranas a la orilla de las charcas de la ciénaga y lagartijas en la Tierra Quemada.
//    Con lluvia los pájaros y los conejos se esconden y las ranas salen. Un rato después de que te vas, vuelven volando.
import * as T from './plaza-tierras.mjs';
import * as M from './plaza-maps.mjs';

const mezcla = (a, b) => { let h = (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 40503)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const azar = (h) => (h % 10000) / 10000;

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

// En la tormenta cae un rayo cada tanto. rayo() dice cuándo cayó el último y dónde (cerca de quien mira, siempre en
// el mismo punto para todos); rayoEn() es solo qué tan fuerte brilla el cielo ahora (0..1), para el trueno.
const RAYO_MS = 9000;
function rayo(ahora) {
  const s = Math.floor(ahora / RAYO_MS), h = mezcla(s, 911);
  if (h % 3 === 0) return null; // no siempre cae
  const e = ahora - (s * RAYO_MS + (h >>> 4) % 6000);
  if (e < 0 || e > 1800) return null;
  const luz = e > 420 ? 0 : e < 90 ? 1 : e < 170 ? 0.15 : e < 260 ? 0.7 : 1 - (e - 260) / 160; // destello, apagón, segundo destello
  return {e, luz, h};
}
export function rayoEn(ahora) { return rayo(ahora)?.luz || 0; }

// Cómo queda el color de la vista con cada cielo (se multiplica: oscurece y enfría o calienta sin tapar nada)
const GRADO = {lluvia: [172, 184, 212], tormenta: [128, 138, 176], llovizna: [204, 212, 222], ceniza: [236, 190, 168]};
// Dos capas de gotas: las lejanas, cortas y apagadas, y las cercanas, largas y claras (así la lluvia tiene fondo)
const LLUEVE = {
  lluvia: {gotas: 6, cerca: 0.45, per: 460, alto: 90, viento: 20, a: 1, anillos: 1},
  tormenta: {gotas: 9, cerca: 0.55, per: 360, alto: 100, viento: 34, a: 1, anillos: 1.4},
  llovizna: {gotas: 5, cerca: 0.35, per: 820, alto: 70, viento: 8, a: 0.8, anillos: 0},
};
const zonaCelda = new Map();
function zonaEn(cx, cy, P) {
  const key = cx * 4096 + cy; let z = zonaCelda.get(key);
  if (z === undefined) { z = T.zonaDe(cx * P + P / 2, cy * P + P / 2).k; if (zonaCelda.size > 6000) zonaCelda.clear(); zonaCelda.set(key, z); }
  return z;
}
// una gota inclinada de pixeles sueltos: la punta de abajo más clara
function gota(ctx, x, y, largo, dx, color, punta, a) {
  ctx.globalAlpha = a; ctx.fillStyle = color;
  for (let j = 1; j < largo; j++) ctx.fillRect(Math.round(x + j * dx), Math.round(y - j), 1, 1);
  ctx.fillStyle = punta; ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}
// donde cae una gota se abre un anillito de pixeles en el suelo, y salta una gotita
function anillo(ctx, gx, gy, e, grande, a = 1) {
  const x = Math.round(gx), y = Math.round(gy), paso = Math.min(2, Math.floor(e * 3)) + (grande && e > 0.5 ? 1 : 0);
  ctx.globalAlpha = (1 - e) * 0.6 * a; ctx.fillStyle = '#dce8ff';
  if (paso === 0) { ctx.fillRect(x, y, 1, 1); ctx.globalAlpha *= 0.6; ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); }
  else { const r = paso + 1; ctx.fillRect(x - r, y, 1, 1); ctx.fillRect(x + r, y, 1, 1); ctx.fillRect(x - r + 1, y - 1, r * 2 - 1, 1); ctx.fillRect(x - r + 1, y + 1, r * 2 - 1, 1); }
  if (e < 0.6) { ctx.globalAlpha = (1 - e) * 0.8 * a; ctx.fillStyle = '#f2f6ff'; ctx.fillRect(x + (gx & 1 ? 1 : -1) * Math.round(e * 3), Math.round(y - 1 - Math.sin(e / 0.6 * Math.PI) * 3), 1, 1); }
}
// Se dibuja encima de todo lo del suelo y de la luz: el color del cielo, la lluvia o la ceniza y los rayos.
export function dibujarClima(ctx, vista, ahora, me) {
  const [vx, vy, vw, vh] = vista, P = 40, C = {}, cielo = (z) => (C[z] ??= climaEn(ahora, z));
  const aqui = me ? cielo(T.zonaDe(me.x, me.y).k) : {k: null, f: 0};
  ctx.save();
  const g = aqui.k && GRADO[aqui.k];
  if (g) { // el cielo de donde estás parado tiñe la vista
    const m = (i) => Math.round(255 + (g[i] - 255) * aqui.f);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${m(0)},${m(1)},${m(2)})`; ctx.fillRect(vx - 2, vy - 2, vw + 4, vh + 4);
    ctx.globalCompositeOperation = 'source-over';
  }
  const viento = 1 + 0.45 * Math.sin(ahora / 2600) + 0.2 * Math.sin(ahora / 900); // ráfagas: la lluvia se inclina más y menos
  const x0 = Math.floor((vx - 50) / P), x1 = Math.floor((vx + vw + 20) / P), y0 = Math.floor((vy - 20) / P), y1 = Math.floor((vy + vh + 110) / P);
  // neblina de la llovizna: manchas blandas que se arrastran a ras de suelo
  for (let cy = Math.floor((vy - 40) / 120); cy <= Math.floor((vy + vh + 40) / 120); cy++) for (let cx = Math.floor((vx - 140) / 120); cx <= Math.floor((vx + vw + 60) / 120); cx++) {
    const c = cielo(zonaEn(cx * 3 + 1, cy * 3 + 1, P)); if (c.k !== 'llovizna' || c.f <= 0) continue;
    const h = mezcla(cx * 5 + 2, cy * 9 + 4), x = cx * 120 + (h % 120) + ((ahora / 260 + (h >>> 9) % 400) % 400) - 200, y = cy * 120 + (h >>> 7) % 120;
    ctx.fillStyle = '#d4dcdc';
    for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.05 * c.f; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), 58 - i * 12, 16 - i * 3, 0, 0, 7); ctx.fill(); }
  }
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
    const c = cielo(zonaEn(cx, cy, P)); if (!c.k || c.f <= 0) continue;
    const h = mezcla(cx * 31 + 7, cy * 17 + 3);
    if (c.k === 'ceniza') {
      for (let i = 0; i < 8; i++) { // copos grises que bajan despacio meciéndose
        const hi = mezcla(h, i + 1); if (azar(hi) > c.f) continue;
        const k = ((ahora / (5600 + hi % 2600)) + ((hi >>> 8) % 1000) / 1000) % 1;
        const x = cx * P + (hi >>> 4) % P + Math.sin(ahora / 800 + (hi % 50)) * 5 - k * 26, y = cy * P + (hi >>> 12) % P - 60 + k * 100;
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.85; ctx.fillStyle = hi & 1 ? '#d6ccc2' : '#8a7e76';
        ctx.fillRect(Math.round(x), Math.round(y), hi & 4 ? 1 : 2, hi & 4 ? 1 : 2);
      }
      const he = mezcla(h, 77); // y de vez en cuando una brasa que sube, parpadea y se apaga
      if (azar(he) < 0.7 * c.f) {
        const k = ((ahora / (4200 + he % 1800)) + ((he >>> 9) % 1000) / 1000) % 1;
        const x = Math.round(cx * P + (he >>> 3) % P + Math.sin(ahora / 420 + he) * 3 + k * 10), y = Math.round(cy * P + (he >>> 14) % P + 30 - k * 70);
        const vivo = Math.min(1, k * 6, (1 - k) * 3) * (0.8 + 0.2 * Math.sin(ahora / 70 + he)) * c.f;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = vivo * 0.4; ctx.fillStyle = '#ff5a14';
        ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = vivo * 0.6; ctx.fillStyle = '#e0501a'; ctx.fillRect(x, y + 1, 1, 1); // la colita que deja al subir
        ctx.globalAlpha = vivo; ctx.fillStyle = k < 0.55 ? '#ffe6a0' : '#ff9a3a'; ctx.fillRect(x, y, 1, 1);
      }
      continue;
    }
    const L = LLUEVE[c.k], dx = (L.viento * viento) / L.alto;
    for (let i = 0; i < L.gotas; i++) {
      const hi = mezcla(h, i + 11); if (azar(hi) > c.f) continue;
      const cerca = ((hi >>> 3) % 100) / 100 < L.cerca, per = (cerca ? L.per : L.per * 1.5) + hi % 120;
      const gx = cx * P + (hi >>> 4) % P, gy = cy * P + (hi >>> 12) % P, k = ((ahora / per) + ((hi >>> 20) % 1000) / 1000) % 1;
      if (k < 0.86) { // cae inclinada: el viento viene de la derecha
        const q = 1 - k / 0.86, x = gx + L.viento * viento * q, y = gy - L.alto * q;
        if (cerca) gota(ctx, x, y, c.k === 'llovizna' ? 3 : 7, dx, '#c6d6f2', '#eef4ff', 0.6 * L.a);
        else gota(ctx, x, y, c.k === 'llovizna' ? 2 : 4, dx, '#8c9cc0', '#b4c2e0', 0.42 * L.a);
      } else if (L.anillos && cerca) anillo(ctx, gx, gy, (k - 0.86) / 0.14, L.anillos > 1);
      else if (L.anillos && hi & 1) anillo(ctx, gx, gy, (k - 0.86) / 0.14, false, 0.5); // las lejanas también, más tenues
    }
  }
  ctx.globalAlpha = 1;
  // el rayo: un relámpago que baja quebrado hasta el suelo cerca tuyo, el cielo blanco un instante y la marca que queda
  const r = aqui.k === 'tormenta' && me ? rayo(ahora) : null;
  if (r) {
    const tx = Math.round(me.x + ((r.h >>> 5) % 180) - 90), ty = Math.round(me.y + ((r.h >>> 13) % 90) - 50);
    if (r.luz > 0) { // el destello aclara todo de golpe (sumando luz, así no queda lavado)
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = r.luz * aqui.f; ctx.fillStyle = 'rgb(92,100,140)'; ctx.fillRect(vx - 2, vy - 2, vw + 4, vh + 4);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (r.e < 300 && r.luz > 0.5) {
      const quebrado = (x, y, hasta, sem) => { // una línea que baja zigzagueando
        const pts = [[x, y]];
        for (let i = 1; y < hasta[1]; i++) { y = Math.min(hasta[1], y + 6 + (mezcla(sem, i) % 6)); x = y === hasta[1] ? hasta[0] : x + (mezcla(sem, i + 40) % 9) - 4 + (hasta[0] - x) * 0.2; pts.push([Math.round(x), Math.round(y)]); }
        return pts;
      };
      const linea = (pts, ancho, color, a) => {
        ctx.globalAlpha = a * aqui.f; ctx.fillStyle = color;
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.abs(bx - ax), by - ay);
          for (let j = 0; j <= n; j++) ctx.fillRect(Math.round(ax + (bx - ax) * j / n) - (ancho >> 1), Math.round(ay + (by - ay) * j / n), ancho, 1);
        }
      };
      const tronco = quebrado(tx + ((r.h >>> 3) % 40) - 20, vy - 6, [tx, ty], r.h);
      const m = tronco[Math.floor(tronco.length * 0.4)], rama = quebrado(m[0], m[1], [m[0] + ((r.h & 1) ? 22 : -22), m[1] + 26], r.h + 5);
      ctx.globalCompositeOperation = 'lighter';
      linea(tronco, 5, '#3a4c8a', 0.5); linea(rama, 3, '#3a4c8a', 0.4);
      ctx.globalCompositeOperation = 'source-over';
      linea(rama, 1, '#c8d8ff', 0.8); linea(tronco, 3, '#a8c0ff', 0.8); linea(tronco, 1, '#ffffff', 1);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#5a6aa8';
      for (const [rx, ry, a] of [[16, 6, 0.35], [10, 4, 0.5], [5, 2, 0.9]]) { ctx.globalAlpha = a * aqui.f; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); ctx.fillRect(tx - w, ty + j, w * 2 + 1, 1); } }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (r.e > 120) { // humito y brasas en la marca, que se apagan
      const k = (r.e - 120) / 1680;
      ctx.globalAlpha = (1 - k) * 0.5 * aqui.f; ctx.fillStyle = '#1a1412'; ctx.beginPath(); ctx.ellipse(tx, ty, 5, 2.5, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 4; i++) { ctx.globalAlpha = (1 - k) * 0.8 * aqui.f; ctx.fillStyle = i & 1 ? '#ffb24a' : '#ff6a2a'; ctx.fillRect(tx - 3 + i * 2, ty - Math.round(k * (6 + i * 3)), 1, 1); }
    }
  }
  ctx.restore();
}

// ---------- dibujos de los bichos ----------
// Cada letra es un color de la paleta del bicho y '.' es vacío. Miran a la derecha; para el otro lado se dan vuelta.
// Van con contorno de color, como la gallina del atlas, para que se vean del mismo juego que los personajes.
const PAL = {
  gorrion: {o: '#5a3828', h: '#7c4c2c', w: '#f2e6c8', k: '#1a1014', p: '#eaa83c', b: '#a07448', d: '#6c4a2e', c: '#e8d4a4', f: '#5a3828'},
  paloma: {o: '#3c3c54', h: '#6a7494', w: '#dcd8e4', k: '#1a1420', p: '#dca8a0', b: '#a4a2b8', d: '#7c7a94', c: '#c4b6c8', f: '#c86a6a'},
  cuervo: {o: '#08060c', h: '#1e1a28', w: '#3c3650', k: '#c8c0b0', p: '#2c2838', b: '#262032', d: '#16121e', c: '#38324a', f: '#2c2838'},
  conejo: {o: '#6a4a36', b: '#c6a27e', d: '#a07c5c', c: '#f2e4cc', e: '#eaa8a4', k: '#1a1014', n: '#d87c7c', t: '#fffaf0'},
  rana: {o: '#243e1a', b: '#5e9c3a', d: '#3e7428', c: '#d4e47e', e: '#eef49a', k: '#101808', m: '#f0f6c0'},
  lagartija: {o: '#0c0606', b: '#3a2420', d: '#22140f', c: '#ffb238', k: '#ffd87a'}, // salamandra negra con manchas de brasa
};
const SPR = {
  ave: ['......ooo..', '.....ohhho.', '.....owkhpp', '.oo.obwwoo.', 'odbobbbccco', '.oddddbccco', '..ooooooo..', '....f..f...'],
  avePica: ['...........', '...........', '.oo..oooo..', 'odbooohhho.', 'odbbbowkhpp', '.oddddbwco.', '..ooooooo..', '....f..f...'],
  aveArriba: ['.o.......o.', 'odo.....odo', '.odo...odo.', '..odbhhkpp.', '...obbcco..', '....oooo...'],
  aveAbajo: ['...........', '.....ohho..', '...obbhkpp.', '..odbbccdo.', '.odooooo.do', '.oo......oo'],
  cuervo: ['.......ooo...', '......ohhhoo.', '......ohkhppp', '.oo..ooohoo..', 'oddoowbbbwo..', '.oddddbbbbwo.', '..odddddbbbo.', '...oooooooo..', '.....f..f....'],
  cuervoPica: ['.............', '.............', '.oo..........', 'oddoooo.ooo..', '.oddobbbohhoo', '..odddbbhkppp', '..odddddbbbo.', '...oooooooo..', '.....f..f....'],
  conejo: ['.......oo.oo.', '......oeoobo.', '......oeoobo.', '.......obboo.', '..ooooobbkbo.', '.obbbbbbbbbno', 'otbbdbbbcboo.', 'otbddbbbccbo.', '.obddbbbccbo.', '..oooooooooo.'],
  conejoCome: ['.............', '......oo.oo..', '.....oeoobo..', '......oooboo.', '..oooooobbbo.', '.obbbbbbbkbbo', 'otbbdbbbbbbno', 'otbddbbbccoo.', '.obddbbbccbo.', '..oooooooooo.'],
  conejoSalta: ['........ooo..', '.......oeboo.', '..ooooooobbo.', '.obbbbbbbbkbo', 'otbbdbbbbbbno', 'otbddbbccbbo.', '.oddooooooo..', 'ooo.......oo.'],
  rana: ['..oo...oo..', '.oeko.okeo.', '.obbbbbbbo.', 'obbdbbbdbbo', 'odbbbbbbbdo', 'oddcccccddo', '.oo.ooo.oo.'],
  ranaPapo: ['..oo...oo..', '.oeko.okeo.', '.obbbbbbbo.', 'obbdbbbdbbo', 'odbmmmmmbdo', 'oddmmmmmddo', '.oo.ooo.oo.'],
  ranaSalta: ['..oo...oo..', '.oeko.okeo.', '.obbbbbbbo.', 'obbdbbbdbbo', '.odcccccdo.', 'od.ooooo.do', 'o.........o'],
  lagartija: ['..........o...', '.oo.....oobooo', 'obdoooooobbkbo', '.ooddbcbcbbbo.', '...ooooooooo..', '....o.....o...'],
  lagartija2: ['..........o...', '........oobooo', '.oooooooobbkbo', 'obddddbcbcbbo.', '.o.ooooooooo..', '....o....o....'],
};
const hechos = new Map();
function dibujo(nombre, quien) { // se pinta una vez en un lienzo chico y después solo se copia
  const key = nombre + '|' + quien; let c = hechos.get(key);
  if (c) return c;
  const filas = SPR[nombre], pal = PAL[quien];
  c = document.createElement('canvas'); c.width = filas[0].length; c.height = filas.length;
  const g = c.getContext('2d');
  filas.forEach((fila, y) => { for (let x = 0; x < fila.length; x++) { const k = fila[x]; if (k !== '.') { g.fillStyle = pal[k]; g.fillRect(x, y, 1, 1); } } });
  hechos.set(key, c);
  return c;
}
// (x, y) es el suelo bajo sus patas; s < 0 lo da vuelta
function pinta(ctx, nombre, quien, x, y, s) {
  const c = dibujo(nombre, quien);
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (s < 0) ctx.scale(-1, 1);
  ctx.drawImage(c, -Math.floor(c.width / 2), -c.height); ctx.restore();
}
function sombra(ctx, x, y, rx, a = 0.16) { // una manchita de pixeles, como la de la gallina
  if (a <= 0) return;
  x = Math.round(x); y = Math.round(y); rx = Math.round(rx);
  ctx.fillStyle = `rgba(9,8,16,${a})`; ctx.fillRect(x - rx + 1, y - 1, rx * 2 - 1, 1); ctx.fillRect(x - rx, y, rx * 2 + 1, 1); ctx.fillRect(x - rx + 1, y + 1, rx * 2 - 1, 1);
}

// ---------- bichos que se espantan ----------
const QUIEN = {gorriones: 'gorrion', palomas: 'paloma', cuervos: 'cuervo'};
const CUANDO = { // cuántas celdas del bioma tienen algo, y de qué
  pradera: [['gorriones', 0.3], ['conejo', 0.18]],
  afueras: [['gorriones', 0.35], ['conejo', 0.1]],
  ruinas: [['palomas', 0.28]],
  cementerio: [['cuervos', 0.3]],
  quemada: [['lagartija', 0.24]],
};
const ESPANTA = {gorriones: 44, palomas: 46, cuervos: 56, conejo: 40, rana: 30, lagartija: 34}; // a cuántos pixeles huyen
const VUELVE = 22000; // un rato después vuelven, si ya no estás encima
const LLEGA = 1500; // lo que tardan en bajar volando a su lugar
const NIDO_P = 150;
const nidos = new Map(), huidas = new Map(), llegadas = new Map();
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
      b = {k: b, key, x, y, z, h, n, aves: !!QUIEN[b]};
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
      ranas.push({k: 'rana', key: 'r' + i + '-' + j, x: P.x + Math.cos(a) * (P.rx + 4), y: P.y + Math.sin(a) * (P.ry + 3), h, n: 1, charca: P, z: 'bruma'});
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
  return moja < 0.4; // con lluvia los pájaros se esconden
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
      if (t - hu.t > VUELVE && d > 120) { huidas.delete(b.key); if (b.aves) llegadas.set(b.key, {t, ang: hu.ang}); }
      else if (t - hu.t < 1700) lista.push({y: b.y, fn: () => dibujarHuida(ctx, b, hu, t)});
      continue;
    }
    if (!despierto(b, ahora, noche, cielo(b.z))) { llegadas.delete(b.key); continue; }
    if (me && d < ESPANTA[b.k]) { llegadas.delete(b.key); huyeDe(b, me, t); lista.push({y: b.y, fn: () => dibujarHuida(ctx, b, huidas.get(b.key), t)}); continue; }
    const ll = llegadas.get(b.key);
    if (ll && t - ll.t < LLEGA + 400) { lista.push({y: b.y, fn: () => dibujarLlegada(ctx, b, ll, t)}); continue; }
    if (ll) llegadas.delete(b.key);
    lista.push({y: b.y, fn: () => dibujarQuieto(ctx, b, t)});
  }
}
// dónde queda cada pájaro de una bandada, alrededor del nido (cada uno se va corriendo un poquito mientras picotea)
const lugarAve = (b, j, t = 0) => {
  const h = mezcla(b.h, j + 1), paseo = Math.floor(t / (3800 + (h % 1500)) + (h % 7));
  return [b.x + ((h % 29) - 14) + ((mezcla(h, paseo) % 5) - 2), b.y + (((h >>> 8) % 13) - 6) + ((mezcla(h, paseo + 99) % 3) - 1)];
};
function aveQuieta(ctx, b, j, x, y, s, pica) {
  const quien = QUIEN[b.k], cuervo = b.k === 'cuervos';
  sombra(ctx, x, y, cuervo ? 5 : 4);
  pinta(ctx, cuervo ? (pica ? 'cuervoPica' : 'cuervo') : (pica ? 'avePica' : 'ave'), quien, x, y, s);
}
function aveVolando(ctx, b, x, y, t, j, s) {
  pinta(ctx, Math.sin(t / 60 + j * 1.7) > 0 ? 'aveArriba' : 'aveAbajo', QUIEN[b.k], x, y, s);
}
function conejo(ctx, x, y, s, t, ph) {
  const come = Math.sin(t / 700 + ph) > 0.35;
  sombra(ctx, x, y, 6);
  pinta(ctx, come ? 'conejoCome' : 'conejo', 'conejo', x, y, s);
}
function rana(ctx, x, y, t, ph) {
  const papo = (t / 1400 + ph) % 3 < 0.35 && Math.sin(t / 90) > -0.3; // infla el papo a ratos
  sombra(ctx, x, y, 5, 0.2);
  pinta(ctx, papo ? 'ranaPapo' : 'rana', 'rana', x, y, 1);
}
function dibujarQuieto(ctx, b, t) {
  const ph = (b.h % 1000) / 100;
  if (b.aves) {
    const orden = [...Array(b.n).keys()].map((j) => [j, lugarAve(b, j, t)]).sort((a, c) => a[1][1] - c[1][1]);
    for (const [j, [x, y]] of orden) {
      const pj = ph + j * 1.9, s = Math.floor(t / (2300 + j * 400) + pj) % 2 ? 1 : -1;
      const brinco = Math.floor(t / 170 + pj) % 19 === 0 ? 1 : 0; // un saltito de vez en cuando
      aveQuieta(ctx, b, j, Math.round(x), Math.round(y) - brinco, s, Math.sin(t / (330 + j * 70) + pj) > 0.5);
    }
  } else if (b.k === 'conejo') {
    const paso = Math.floor(t / 5200 + ph), dx = (mezcla(b.h, paso) % 11) - 5, ant = (mezcla(b.h, paso - 1) % 11) - 5, e = Math.min(1, ((t / 5200 + ph) % 1) / 0.08);
    const x = b.x + ant + (dx - ant) * e, s = dx >= ant ? 1 : -1;
    if (e < 1) { sombra(ctx, x, b.y, 6); pinta(ctx, 'conejoSalta', 'conejo', x, b.y - Math.round(Math.sin(e * Math.PI) * 3), s); } // un saltito a otro lado
    else conejo(ctx, Math.round(x), Math.round(b.y), Math.floor(t / 4100 + ph) % 2 ? 1 : -1, t, ph);
  } else if (b.k === 'rana') rana(ctx, Math.round(b.x), Math.round(b.y), t, ph);
  else if (b.k === 'lagartija') {
    const x = Math.round(b.x + Math.sin(t / 2600 + ph) * 4), s = Math.cos(t / 2600 + ph) > 0 ? 1 : -1;
    sombra(ctx, x, b.y, 6, 0.14);
    pinta(ctx, Math.abs(Math.cos(t / 2600 + ph)) > 0.3 && Math.floor(t / 140) % 2 ? 'lagartija2' : 'lagartija', 'lagartija', x, b.y, s);
  }
}
function dibujarHuida(ctx, b, hu, t) {
  const e = (t - hu.t) / 1000, cx = Math.cos(hu.ang), cy = Math.sin(hu.ang), s = cx >= 0 ? 1 : -1, ph = (b.h % 1000) / 100;
  ctx.save();
  if (b.aves) { // salen volando cada uno para su lado, suben y se pierden
    const v = b.k === 'cuervos' ? 70 : 95;
    for (let j = 0; j < b.n; j++) {
      const [x0, y0] = lugarAve(b, j, hu.t), demora = j * 0.07, ej = Math.max(0, e - demora), abre = ((mezcla(b.h, j + 3) % 50) - 25) / 60;
      const sx = x0 + Math.cos(hu.ang + abre) * ej * v, sy = y0 + Math.sin(hu.ang + abre) * ej * v * 0.6, alto = ej * 34 + ej * ej * 30;
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.6 - ej) / 0.5));
      if (ej === 0) aveQuieta(ctx, b, j, Math.round(x0), Math.round(y0), s, false);
      else { sombra(ctx, sx, sy, 3, 0.16 * Math.max(0, 1 - alto / 60)); aveVolando(ctx, b, Math.round(sx), Math.round(sy - alto), t, j, s); }
    }
  } else if (b.k === 'conejo') { // se va a los saltos y se mete en el pasto
    const k = Math.min(e, 1), x = b.x + cx * k * 72, y = b.y + cy * k * 46, salto = Math.abs(Math.sin(e * Math.PI * 4.5));
    ctx.globalAlpha = Math.max(0, Math.min(1, (1.15 - e) / 0.35));
    sombra(ctx, x, y, 6);
    pinta(ctx, salto > 0.25 ? 'conejoSalta' : 'conejo', 'conejo', x, y - Math.round(salto * 6), s);
  } else if (b.k === 'rana') { // salta al agua y deja anillos
    const P = b.charca, k = Math.min(1, e / 0.35), x = b.x + (P.x - b.x) * 0.4 * k, y = b.y + (P.y - b.y) * 0.4 * k;
    if (e < 0.35) { sombra(ctx, x, y, 4, 0.18); pinta(ctx, 'ranaSalta', 'rana', x, y - Math.round(Math.sin(k * Math.PI) * 8), x > b.x ? 1 : -1); }
    else for (let i = 0; i < 2; i++) {
      const a = (e - 0.35 - i * 0.18) / 0.8; if (a < 0 || a > 1) continue;
      ctx.globalAlpha = (1 - a) * 0.75; ctx.fillStyle = '#d8ecd0';
      const rx = Math.round(2 + a * 8), ry = Math.round(1 + a * 3), X = Math.round(x), Y = Math.round(y);
      for (let q = 0; q < 24; q++) { const an = (q / 24) * Math.PI * 2; ctx.fillRect(X + Math.round(Math.cos(an) * rx), Y + Math.round(Math.sin(an) * ry), 1, 1); }
    }
  } else if (b.k === 'lagartija') { // sale disparada y desaparece entre las piedras
    const k = Math.min(1, e / 0.3), x = b.x + cx * k * 32, y = b.y + cy * k * 18;
    ctx.globalAlpha = Math.max(0, 1 - (e - 0.22) / 0.15);
    pinta(ctx, Math.floor(t / 50) % 2 ? 'lagartija2' : 'lagartija', 'lagartija', x, y, s);
  }
  ctx.restore();
}
function dibujarLlegada(ctx, b, ll, t) { // vuelven volando del lado por donde se fueron y se posan
  const desde = ll.ang + Math.PI;
  ctx.save();
  for (let j = 0; j < b.n; j++) {
    const [x, y] = lugarAve(b, j, t), e = Math.min(1, Math.max(0, (t - ll.t - j * 130) / LLEGA)), q = 1 - e, f = 1 - q * q;
    const s = Math.cos(desde) > 0 ? -1 : 1, sx = x - Math.cos(desde) * 80 * (1 - f), sy = y - Math.sin(desde) * 40 * (1 - f), alto = 50 * (1 - f);
    ctx.globalAlpha = Math.min(1, e * 4);
    if (e >= 1) aveQuieta(ctx, b, j, Math.round(x), Math.round(y), s, false);
    else { sombra(ctx, sx, sy, 3, 0.16 * (1 - alto / 60)); aveVolando(ctx, b, Math.round(sx), Math.round(sy - alto), t, j, s); }
  }
  ctx.restore();
}
