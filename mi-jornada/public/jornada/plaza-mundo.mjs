// El mundo de La Plaza fuera del combate entre jugadores: sombras (rivales), cosas que se rompen, el cofre dorado,
// los encargos de los vecinos y el comerciante. Datos y reglas puras; plaza-core las conecta con la sala.
import {walkable, MAPS} from './plaza-maps.mjs';
import {TEMPLATES, SPAWN_POOL, PRIZE_POOL} from './plaza-catalog.mjs';

// ---------- sombras ----------
// Siluetas oscuras de personajes del atlas, con ojos que brillan. Solo en el bosque y el huerto: la plaza queda tranquila.
export const SOMBRA_MAPS = ['bosque', 'huerto'];
export const SOMBRAS = {
  sombrita: {hp: 3, vel: 40, dano: 1, espera: 1000, look: 21, escala: 0.8, xp: 4, monedas: [2, 3], nombre: 'Sombrita'},
  sombra: {hp: 6, vel: 30, dano: 1, espera: 1200, look: 39, escala: 1, xp: 8, monedas: [3, 5], nombre: 'Sombra'},
  grande: {hp: 14, vel: 22, dano: 2, espera: 1600, look: 46, escala: 1.4, xp: 20, monedas: [8, 12], nombre: 'Sombra grande'},
  calavera: {hp: 3, vel: 34, dano: 1, espera: 1100, look: 21, escala: 1, xp: 5, monedas: [1, 2], nombre: 'Calavera', arte: 'calavera'}, // la invoca el Pollo de Hule
};
export const SOMBRAS_POR_MAPA = 4, SOMBRA_CADA = 9000, SOMBRA_VE = 110, SOMBRA_SIGUE = 170, SOMBRA_ALCANCE = 15, MUNDO_PASO = 100;
export const MONEDAS_MUNDO_DIA = 250; // tope diario de monedas que sueltan sombras, cosas y cofres (por quien las rompe)
export const DROP_VIDA = 60000; // lo que sueltan desaparece al minuto

export function tipoSombra(r = Math.random()) { return r < 0.45 ? 'sombrita' : r < 0.9 ? 'sombra' : 'grande'; }

// Un lugar caminable del mapa lejos de las salidas y del punto de aparición.
export function lugarLibre(map, rnd = Math.random, lejosDe = []) {
  const m = MAPS[map];
  for (let i = 0; i < 40; i++) {
    const x = 30 + Math.round(rnd() * 420), y = 40 + Math.round(rnd() * 250);
    if (!walkable(map, x, y) || !walkable(map, x - 8, y) || !walkable(map, x + 8, y)) continue;
    if (Math.hypot(x - m.spawn[0], y - m.spawn[1]) < 60) continue;
    if ((m.exits || []).some((e) => x > e.x - 30 && x < e.x + e.w + 30 && y > e.y - 30 && y < e.y + e.h + 30)) continue;
    if (lejosDe.some((o) => Math.hypot(o.x - x, o.y - y) < 28)) continue;
    return [x, y];
  }
  return null;
}

export function nuevaSombra(id, map, k, x, y, now) {
  const s = SOMBRAS[k];
  return {id, map, k, x, y, hp: s.hp, max: s.hp, hx: x, hy: y, tx: x, ty: y, atk: now + 800, vago: now, sigue: null, nace: now};
}

// Un paso de la sombra: busca a alguien cerca (que no esté tranquilo), lo persigue y, si lo alcanza, avisa que pega.
// Devuelve el jugador al que le pega en este paso (o null).
export function pasoSombra(m, jugadores, now, dt, rnd = Math.random, tranquilo = () => false) {
  const s = SOMBRAS[m.k];
  let obj = m.sigue ? jugadores.find((p) => p.id === m.sigue) : null;
  if (obj && (tranquilo(obj) || Math.hypot(obj.x - m.x, obj.y - m.y) > SOMBRA_SIGUE)) obj = null;
  if (!obj) {
    let mejor = SOMBRA_VE;
    for (const p of jugadores) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < mejor && !tranquilo(p)) { mejor = d; obj = p; } }
  }
  m.sigue = obj ? obj.id : null;
  if (obj) { m.tx = obj.x; m.ty = obj.y; } else if (now >= m.vago) {
    m.tx = m.hx + Math.round((rnd() * 2 - 1) * 50); m.ty = m.hy + Math.round((rnd() * 2 - 1) * 36); m.vago = now + 2500 + rnd() * 3000;
  }
  const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), v = s.vel * (obj ? 1 : 0.5) * dt / 1000;
  if (d > (obj ? SOMBRA_ALCANCE - 4 : 2)) {
    const k = Math.min(1, v / d), nx = m.x + dx * k, ny = m.y + dy * k;
    if (walkable(m.map, nx, ny)) { m.x = nx; m.y = ny; } else if (walkable(m.map, nx, m.y)) m.x = nx; else if (walkable(m.map, m.x, ny)) m.y = ny; else m.vago = now;
  }
  if (obj && d <= SOMBRA_ALCANCE && now >= m.atk) { m.atk = now + s.espera; return obj; }
  return null;
}

// ---------- cosas que se rompen ----------
export const COSAS = {
  jarron: {hp: 1, monedas: [1, 2], objeto: 0.06},
  caja: {hp: 2, monedas: [2, 3], objeto: 0.1},
  barril: {hp: 3, monedas: [2, 4], objeto: 0.12},
  cofre: {hp: 12, monedas: [15, 22], objeto: 1, premio: 0.35, aparte: 1}, // el cofre dorado: aparece cada tanto y todos lo ven
  // las que suelta el Pollo de Hule al aterrizar (aparte: no cuentan para reponer jarrones y cajas)
  caca: {hp: 3, monedas: [1, 2], objeto: 0, aparte: 1, caca: 1},
  cacaOro: {hp: 4, monedas: [6, 10], objeto: 0, aparte: 1, caca: 1},
};
export const COSAS_POR_MAPA = {plaza: 2, bosque: 4, huerto: 4, mercadillo: 3}, COSA_CADA = 25000, COFRE_CADA = 240000;
export const tipoCosa = (r = Math.random()) => (r < 0.5 ? 'jarron' : r < 0.8 ? 'caja' : 'barril');

const entre = ([a, b], rnd) => a + Math.floor(rnd() * (b - a + 1));
// Lo que suelta una sombra o una cosa rota: cuántas monedas (de 1) y, a veces, un objeto del suelo o un premio.
export function botinMundo(k, rnd = Math.random, quedan = Infinity) {
  const s = SOMBRAS[k], c = COSAS[k];
  const monedas = Math.max(0, Math.min(quedan, entre((s || c).monedas, rnd)));
  let objeto = null;
  if (c && rnd() < c.objeto) objeto = c.premio && rnd() < c.premio ? PRIZE_POOL[Math.floor(rnd() * PRIZE_POOL.length)] : SPAWN_POOL[Math.floor(rnd() * SPAWN_POOL.length)];
  else if (s && rnd() < (k === 'grande' ? 0.3 : 0.06)) objeto = SPAWN_POOL[Math.floor(rnd() * SPAWN_POOL.length)];
  return {monedas, objeto, xp: s ? s.xp : k === 'cofre' ? 25 : 1};
}
// Dónde cae cada moneda: un abanico alrededor de donde cayó la sombra (el cliente las hace saltar desde ahí).
export function abanico(map, x, y, n, rnd = Math.random) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, r = 10 + rnd() * (14 + n * 1.5);
    let px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r * 0.7);
    if (!walkable(map, px, py)) { px = Math.round(x); py = Math.round(y); }
    out.push([px, py]);
  }
  return out;
}

// ---------- encargos de los vecinos ----------
// Tres vecinos en la plaza; cada uno da un encargo al día. Lo cuenta el servidor.
// Los vecinos y Panchito viven en el Mercadillo, al sur de la plaza.
export const BARRIO = 'mercadillo';
export const VECINOS = [
  {id: 'ramon', nombre: 'Don Ramón', look: 21, x: 112, y: 168, saludo: '¡Buenas! Las sombras del bosque no me dejan dormir.'},
  {id: 'rosa', nombre: 'Tía Rosa', look: 43, x: 372, y: 142, saludo: 'Mijita, ¿me haces un favorcito?'},
  {id: 'nieves', nombre: 'Nieves', look: 44, x: 146, y: 244, saludo: 'Hace frío, pero se trabaja igual.'},
];
export const ENCARGOS = {
  sombras: {txt: (n) => `Derrota ${n} sombras`, n: [5, 8]},
  grande: {txt: () => 'Derrota una sombra grande', n: [1, 1]},
  romper: {txt: (n) => `Rompe ${n} jarrones, cajas o barriles`, n: [4, 7]},
  monedas: {txt: (n) => `Junta ${n} monedas del suelo`, n: [20, 35]},
  golpes: {txt: (n) => `Da ${n} golpes que acierten`, n: [25, 40]},
  cofre: {txt: () => 'Abre un cofre dorado', n: [1, 1]},
  deseo: {txt: () => 'Pide un deseo en la fuente', n: [1, 1]},
};
export const PREMIO_ENCARGO = {monedas: 40, xp: 40};
const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const semilla = (seed) => { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
// Los encargos del día de una persona (siempre los mismos ese día; distintos entre personas).
export function encargosDelDia(owner, dia) {
  const rnd = semilla(hash(owner + '|' + dia)), tipos = Object.keys(ENCARGOS), usados = new Set();
  return VECINOS.map((v) => {
    let k; do k = tipos[Math.floor(rnd() * tipos.length)]; while (usados.has(k));
    usados.add(k);
    return {v: v.id, k, n: entre(ENCARGOS[k].n, rnd), h: 0, cob: false};
  });
}
export const textoEncargo = (e) => ENCARGOS[e.k].txt(e.n);

// ---------- el comerciante ----------
// Llega los primeros 15 minutos de cada hora con tres ofertas que cambian con cada visita.
export const MERCADER = {nombre: 'Panchito', look: 14, x: 240, y: 196, minutos: 15};
export const mercaderAqui = (now, minutos = MERCADER.minutos) => new Date(now).getUTCMinutes() < minutos;
export const visitaMercader = (now) => Math.floor(now / 3600000);
export function ofertasMercader(visita) {
  const rnd = semilla(hash('mercader|' + visita)), pool = [...new Set([...SPAWN_POOL, ...PRIZE_POOL])].filter((k) => TEMPLATES[k]), out = [];
  while (out.length < 3) {
    const k = pool[Math.floor(rnd() * pool.length)];
    if (out.some((o) => o.tpl === k)) continue;
    const q = TEMPLATES[k].q ?? 1, base = 12 + q * q * 14;
    out.push({tpl: k, precio: Math.round(base * (0.7 + rnd() * 0.2)), quedan: q >= 3 ? 1 : 3});
  }
  return out;
}
