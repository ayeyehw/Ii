// El mundo de La Plaza fuera del combate entre jugadores: sombras (rivales), cosas que se rompen, el cofre dorado,
// los encargos de los vecinos y el comerciante. Datos y reglas puras; plaza-core las conecta con la sala.
import {SITIOS} from './plaza-mercadillo.mjs';
import {pasoCriatura} from './plaza-criaturas.mjs';
import {andar, loVe, recta} from './plaza-rutas.mjs';
import {walkable, MAPS, mapW, mapH} from './plaza-maps.mjs';
import {TEMPLATES, SPAWN_POOL, PRIZE_POOL} from './plaza-catalog.mjs';
import {RECURSOS} from './plaza-tierras.mjs';
import {vidaAfuera} from './plaza-pelea.mjs';

// ---------- sombras ----------
// Siluetas oscuras de personajes del atlas, con ojos que brillan. Solo en el bosque y el huerto: la plaza queda tranquila.
export const SOMBRA_MAPS = ['bosque', 'huerto'];
// sil: las de siempre (silueta con ojos); avisan antes de pegar igual que las bestias, para que haya qué esquivar.
export const SOMBRAS = {
  sombrita: {hp: 3, vel: 40, dano: 1, espera: 1000, look: 21, escala: 0.8, xp: 4, monedas: [2, 3], nombre: 'Sombrita', sil: 1, prep: 420, alcance: 18},
  sombra: {hp: 6, vel: 30, dano: 1, espera: 1200, look: 39, escala: 1, xp: 8, monedas: [3, 5], nombre: 'Sombra', sil: 1, prep: 480, alcance: 19},
  grande: {hp: 14, vel: 22, dano: 2, espera: 1600, look: 46, escala: 1.4, xp: 20, monedas: [8, 12], nombre: 'Sombra grande', sil: 1, prep: 640, alcance: 25},
  calavera: {hp: 3, vel: 34, dano: 1, espera: 1100, look: 21, escala: 1, xp: 5, monedas: [1, 2], nombre: 'Calavera', arte: 'calavera', sil: 1, prep: 420, alcance: 17}, // la invoca el Pollo de Hule
  // ---- bestias de las Tierras Calladas: las del calabozo, sueltas (arte: hojas del calabozo) ----
  // prep: ms que avisa antes de pegar (se puede esquivar rodando); alcance: hasta dónde llega el golpe; area: golpe en círculo; embiste: se lanza en línea;
  // tiro: dispara una flecha en línea desde lejos; manada: aparecen de a varias.
  zombi: {hp: 6, vel: 28, dano: 1, espera: 1200, escala: 1, xp: 6, monedas: [1, 3], nombre: 'Zombi', zarte: 'z', prep: 380, alcance: 18},
  zombiRojo: {hp: 5, vel: 50, dano: 1, espera: 1000, escala: 1, xp: 8, monedas: [2, 3], nombre: 'Zombi rabioso', zarte: 'r', prep: 300, alcance: 18, manada: [2, 3]},
  zombiPiedra: {hp: 22, vel: 20, dano: 2, espera: 1700, escala: 1.5, xp: 22, monedas: [6, 10], nombre: 'Zombi de piedra', zarte: 'G', prep: 600, alcance: 24},
  orco: {hp: 14, vel: 26, dano: 2, espera: 1500, escala: 1, xp: 16, monedas: [4, 7], nombre: 'Orco', spr: 'orco', prep: 520, alcance: 24},
  sangre: {hp: 7, vel: 38, dano: 1, espera: 1400, escala: 1, xp: 10, monedas: [2, 4], nombre: 'Bestia de sangre', spr: 'sangre', prep: 560, alcance: 16, embiste: 70},
  demonio: {hp: 26, vel: 24, dano: 2, espera: 1800, escala: 1, xp: 30, monedas: [8, 14], nombre: 'Demonio', spr: 'demonio', prep: 700, alcance: 30, area: 32},
  brasa: {hp: 9, vel: 28, dano: 1, espera: 2300, escala: 1, xp: 12, monedas: [3, 5], nombre: 'Brujo de brasa', spr: 'brujo', prep: 850, alcance: 20, magia: {r: 24, lejos: 105}},
  arquero: {hp: 6, vel: 30, dano: 1, espera: 1900, escala: 1, xp: 12, monedas: [3, 5], nombre: 'Arquero hundido', spr: 'soldado', prep: 700, alcance: 18, tiro: 120}, // guarda distancia y dispara en línea
  // magia: marca dónde estás y, al terminar el aviso, la magia cae ahí (r: radio; lejos: desde dónde la lanza). Guarda distancia.
  // invoca: llama bestias de su bioma (k) de a n, sin pasar de max vivas a la vez. Guarda distancia y no pega.
  cazador: {hp: 5, vel: 30, dano: 1, espera: 2000, escala: 1, xp: 10, monedas: [2, 4], nombre: 'Cazador del prado', spr: 'cazador', prep: 700, alcance: 18, tiro: 110},
  chaman: {hp: 6, vel: 28, dano: 1, espera: 2400, escala: 1, xp: 12, monedas: [3, 5], nombre: 'Chamán del prado', spr: 'chaman', prep: 900, alcance: 18, magia: {r: 20, lejos: 100}},
  pastor: {hp: 8, vel: 24, dano: 1, espera: 5500, escala: 1, xp: 14, monedas: [3, 6], nombre: 'Pastor de muertos', spr: 'pastor', prep: 900, alcance: 18, invoca: {k: 'zombi', n: 2, max: 3}},
  arqueroBruma: {hp: 6, vel: 32, dano: 1, espera: 1900, escala: 1, xp: 12, monedas: [3, 5], nombre: 'Arquero de la bruma', spr: 'arqBruma', prep: 650, alcance: 18, tiro: 120},
  bruja: {hp: 7, vel: 30, dano: 1, espera: 2200, escala: 1, xp: 14, monedas: [3, 5], nombre: 'Bruja de la niebla', spr: 'bruja', prep: 850, alcance: 18, magia: {r: 22, lejos: 105}},
  llamador: {hp: 9, vel: 26, dano: 1, espera: 5500, escala: 1, xp: 16, monedas: [4, 6], nombre: 'Llamador de la bruma', spr: 'llamador', prep: 900, alcance: 18, invoca: {k: 'zombiRojo', n: 2, max: 4}},
  arqueroCeniza: {hp: 7, vel: 30, dano: 1, espera: 1800, escala: 1, xp: 14, monedas: [3, 6], nombre: 'Arquero de ceniza', spr: 'arqCeniza', prep: 650, alcance: 18, tiro: 125},
  cenizo: {hp: 10, vel: 24, dano: 1, espera: 6500, escala: 1, xp: 18, monedas: [4, 7], nombre: 'Invocador de ceniza', spr: 'cenizo', prep: 1000, alcance: 18, invoca: {k: 'sangre', n: 1, max: 2}},
  hechicero: {hp: 8, vel: 28, dano: 1, espera: 2200, escala: 1, xp: 14, monedas: [3, 6], nombre: 'Hechicero de runas', spr: 'hechicero', prep: 850, alcance: 18, magia: {r: 24, lejos: 110}},
  runero: {hp: 11, vel: 22, dano: 1, espera: 7000, escala: 1, xp: 18, monedas: [4, 7], nombre: 'Guardián de runas', spr: 'runero', prep: 1000, alcance: 18, invoca: {k: 'zombiPiedra', n: 1, max: 2}},
  arqueroHueso: {hp: 6, vel: 30, dano: 1, espera: 1900, escala: 1, xp: 12, monedas: [3, 5], nombre: 'Arquero de hueso', spr: 'arqHueso', prep: 700, alcance: 18, tiro: 115},
  vidente: {hp: 7, vel: 28, dano: 1, espera: 2200, escala: 1, xp: 14, monedas: [3, 5], nombre: 'Vidente pálida', spr: 'vidente', prep: 850, alcance: 18, magia: {r: 22, lejos: 105}},
  nigromante: {hp: 10, vel: 24, dano: 1, espera: 5500, escala: 1, xp: 18, monedas: [4, 7], nombre: 'Nigromante', spr: 'nigromante', prep: 900, alcance: 18, invoca: {k: 'zombi', n: 2, max: 4}},
  // criaturas con vida propia (sus estados están en plaza-criaturas.mjs; el arte, en art/criaturas). suelta: su material y qué tan seguido
  topo: {hp: 10, vel: 60, dano: 1, espera: 1000, escala: 1, xp: 14, monedas: [3, 5], nombre: 'Topo campana', cri: 1, prep: 620, alcance: 17, suelta: ['bronce_campana', 0.6]},
  carnero: {hp: 14, vel: 13, dano: 1, espera: 1000, escala: 1, xp: 16, monedas: [3, 6], nombre: 'Carnero de pasto', cri: 1, prep: 750, alcance: 20, manada: [1, 2], duerme: 'noche', suelta: ['lana_prado', 0.6]},
  // los enemigos nuevos del calabozo, sueltos en su zona (sus pasos están en tierras-bichos.mjs; el arte, en calabozo/bichos)
  inquilino: {hp: 6, vel: 34, dano: 1, espera: 1500, escala: 1, xp: 12, monedas: [3, 5], nombre: 'Inquilino', cri: 1, bicho: 1, clase: 'tirador', prep: 540, alcance: 18},
  planidera: {hp: 9, vel: 26, dano: 1, espera: 2600, escala: 1, xp: 16, monedas: [4, 7], nombre: 'Plañidera', cri: 1, bicho: 1, clase: 'invocador', prep: 500, alcance: 18},
  candelero: {hp: 12, vel: 28, dano: 1, espera: 2600, escala: 1, xp: 14, monedas: [3, 6], nombre: 'Candelero', cri: 1, bicho: 1, clase: 'mago', prep: 620, alcance: 18},
  polvorilla: {hp: 8, vel: 74, dano: 1, espera: 1900, escala: 1, xp: 14, monedas: [3, 6], nombre: 'Polvorilla', cri: 1, bicho: 1, clase: 'mago', prep: 640, alcance: 18},
  centinela: {hp: 12, vel: 30, dano: 1, espera: 1300, escala: 1, xp: 14, monedas: [3, 6], nombre: 'Centinela', cri: 1, bicho: 1, clase: 'tirador', prep: 240, alcance: 18},
  pinche: {hp: 8, vel: 38, dano: 1, espera: 1700, escala: 1, xp: 14, monedas: [3, 6], nombre: 'Pinche de cocina', cri: 1, bicho: 1, clase: 'tirador', prep: 400, alcance: 18},
  olla: {hp: 12, vel: 30, dano: 1, espera: 1000, escala: 1, xp: 18, monedas: [4, 7], nombre: 'Olla a presión', cri: 1, bicho: 1, clase: 'melee', prep: 700, alcance: 18},
  alma: {hp: 8, vel: 36, dano: 1, espera: 1300, look: 39, escala: 1.1, xp: 18, monedas: [5, 9], nombre: 'Alma en pena', prep: 450, alcance: 18, alma: 1}, // solo de noche
};
// Las bestias de las Tierras (las que no son sombras de siempre).
export const esBestia = (k) => !!(SOMBRAS[k]?.prep);
export const esSilueta = (k) => !!SOMBRAS[k]?.sil;
export const claseBestia = (k) => { const s = SOMBRAS[k] || {}; return s.clase || (s.tiro ? 'tirador' : s.magia ? 'mago' : s.invoca ? 'invocador' : 'melee'); }; // clase: el papel que hace en su zona uno del calabozo
export const CORREA = 200; // cuánto se aleja una bestia de donde nació antes de volver
export const PERSIGUE_MS = 8000; // cuánto rato te sigue una bestia sin rendirse; después vuelve a su sitio
export const SOMBRAS_POR_MAPA = 4, SOMBRA_CADA = 9000, SOMBRA_VE = 110, SOMBRA_SIGUE = 170, SOMBRA_ALCANCE = 15, MUNDO_PASO = 100;
export const MONEDAS_MUNDO_DIA = 250; // tope diario de monedas que sueltan sombras, cosas y cofres (por quien las rompe)
export const DROP_VIDA = 60000; // lo que sueltan desaparece al minuto

export function tipoSombra(r = Math.random()) { return r < 0.45 ? 'sombrita' : r < 0.9 ? 'sombra' : 'grande'; }

// Un lugar caminable del mapa lejos de las salidas y del punto de aparición.
export function lugarLibre(map, rnd = Math.random, lejosDe = []) {
  const m = MAPS[map];
  for (let i = 0; i < 40; i++) {
    const x = 30 + Math.round(rnd() * (mapW(map) - 60)), y = 40 + Math.round(rnd() * (mapH(map) - 70));
    if (!walkable(map, x, y) || !walkable(map, x - 8, y) || !walkable(map, x + 8, y)) continue;
    if (Math.hypot(x - m.spawn[0], y - m.spawn[1]) < 60) continue;
    if ((m.exits || []).some((e) => x > e.x - 30 && x < e.x + e.w + 30 && y > e.y - 30 && y < e.y + e.h + 30)) continue;
    if (lejosDe.some((o) => Math.hypot(o.x - x, o.y - y) < 28)) continue;
    return [x, y];
  }
  return null;
}

export function nuevaSombra(id, map, k, x, y, now) {
  const hp = vidaAfuera(SOMBRAS[k].hp); // SOMBRAS guarda la vida base; afuera vale como en el primer piso del calabozo
  return {id, map, k, x, y, hp, max: hp, hx: x, hy: y, tx: x, ty: y, atk: now + 800, vago: now, sigue: null, nace: now};
}

// Un paso de la sombra: busca a alguien cerca (que no esté tranquilo), lo persigue y, si lo alcanza, avisa que pega.
// Devuelve el jugador al que le pega en este paso (o null).
export function pasoSombra(m, jugadores, now, dt, rnd = Math.random, tranquilo = () => false) {
  const s = SOMBRAS[m.k];
  let obj = m.sigue ? jugadores.find((p) => p.id === m.sigue) : null;
  if (obj && (tranquilo(obj) || Math.hypot(obj.x - m.x, obj.y - m.y) > SOMBRA_SIGUE)) obj = null;
  if (!obj) {
    let mejor = SOMBRA_VE;
    for (const p of jugadores) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < mejor && !tranquilo(p) && loVe(m, p, now)) { mejor = d; obj = p; } }
  }
  m.sigue = obj ? obj.id : null;
  if (obj) { m.tx = obj.x; m.ty = obj.y; } else if (now >= m.vago) {
    m.tx = m.hx + Math.round((rnd() * 2 - 1) * 50); m.ty = m.hy + Math.round((rnd() * 2 - 1) * 36); m.vago = now + 2500 + rnd() * 3000;
  }
  const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), v = s.vel * (obj ? 1 : 0.5) * dt / 1000;
  if (d > (obj ? SOMBRA_ALCANCE - 4 : 2) && !andar(m, m.tx, m.ty, v, now)) { if (obj) { m.sigue = null; m.ciego = now + 700; } else m.vago = Math.min(m.vago, now + 600); } // no hay cómo llegar: lo deja
  if (obj && d <= SOMBRA_ALCANCE && now >= m.atk) { m.atk = now + s.espera; return obj; }
  return null;
}

// Paso de una bestia de las Tierras: igual que una sombra, pero avisa antes de pegar (prep) y el golpe sale
// al terminar el aviso, hacia donde miraba: si rodaste o te alejaste, falla. tier sube vida y daño (lo pone el servidor).
// Devuelve {pega: [jugadores], prepara: ms|0, a, dash, tiro}. m.ve y m.prisa (los pone el servidor de noche) estiran la vista y el paso.
export function pasoBestia(m, jugadores, now, dt, rnd = Math.random, tranquilo = () => false) {
  if (SOMBRAS[m.k].cri) return pasoCriatura(m, jugadores, now, dt, rnd, tranquilo);
  const s = SOMBRAS[m.k], out = {pega: [], prepara: 0, a: 0, dash: null};
  if (m.prep) { // está avisando: quieto hasta que suelta el golpe
    if (now < m.prep) return out;
    m.prep = 0; m.atk = now + s.espera;
    if (s.embiste) { // se lanza en línea recta y pega a quien toque en el camino
      const n = 10, ca = Math.cos(m.pa), sa = Math.sin(m.pa);
      for (let i = 1; i <= n; i++) { const nx = m.x + ca * s.embiste / n, ny = m.y + sa * s.embiste / n; if (!walkable(m.map, nx, ny) || m.noPisa?.(nx, ny)) break; m.x = nx; m.y = ny; // no se lanza dentro de la zona segura ni de la luz de un santuario
        for (const p of jugadores) if (!out.pega.includes(p) && !tranquilo(p) && Math.hypot(p.x - m.x, p.y - m.y) < 12) out.pega.push(p); }
      out.dash = [Math.round(m.x), Math.round(m.y)];
    } else if (s.tiro) { // la flecha sale derecho hasta chocar con algo
      const ca = Math.cos(m.pa), sa = Math.sin(m.pa); let largo = s.tiro;
      for (let i = 8; i <= s.tiro; i += 8) if (!walkable(m.map, m.x + ca * i, m.y + sa * i)) { largo = i; break; }
      for (const p of jugadores) { if (tranquilo(p)) continue; const t = (p.x - m.x) * ca + (p.y - m.y) * sa; if (t > 0 && t < largo && Math.abs((p.y - m.y) * ca - (p.x - m.x) * sa) < 7) out.pega.push(p); }
      out.tiro = Math.round(largo);
    } else if (s.magia) { // la magia cae donde estabas cuando empezó el aviso
      const [px, py] = m.pt || [m.x, m.y];
      for (const p of jugadores) if (!tranquilo(p) && Math.hypot(p.x - px, p.y - py) < s.magia.r) out.pega.push(p);
      out.magia = [px, py]; m.pt = null;
    } else if (s.invoca) { out.invoca = true; // no pega: llama a los suyos (los pone el servidor)
    } else if (s.area) { for (const p of jugadores) if (!tranquilo(p) && Math.hypot(p.x - m.x, p.y - m.y) < s.area) out.pega.push(p); }
    else { const cx = m.x + Math.cos(m.pa) * s.alcance * 0.6, cy = m.y + Math.sin(m.pa) * s.alcance * 0.6;
      for (const p of jugadores) if (!tranquilo(p) && Math.hypot(p.x - cx, p.y - cy) < s.alcance * 0.75) out.pega.push(p); }
    out.a = m.pa; out.suelta = true;
    return out;
  }
  // la correa: si la persecución la aleja mucho de donde nació, suelta y vuelve a su sitio (no la tocan mientras vuelve; llega sana)
  // y si lleva mucho rato persiguiendo sin alcanzarte, se cansa y vuelve igual
  if (!m.vuelve && m.hx !== undefined && now >= (m.terco || 0) && (Math.hypot(m.x - m.hx, m.y - m.hy) > CORREA || (m.sigue && m.persigue && now - m.persigue > PERSIGUE_MS))) { m.vuelve = now; m.sigue = null; m.persigue = 0; out.vuelve = true; }
  if (m.vuelve) { // vuelve caminando y se le puede pegar (golpearla la hace pelear otra vez); recién en su sitio se cura
    const d = Math.hypot(m.hx - m.x, m.hy - m.y), casa = () => { m.vuelve = 0; m.hp = m.max; m.vago = now + 1500; m.veAt = now + 1500; m.calma = now + 4000; m.ruta = null; out.casa = true; };
    if (d < 16) { casa(); return out; }
    if (!andar(m, m.hx, m.hy, s.vel * 1.3 * dt / 1000, now)) { m.trabada ||= now; if (now - m.trabada > 4000) { m.trabada = 0; m.hx = Math.round(m.x); m.hy = Math.round(m.y); casa(); } } else m.trabada = 0; // sin camino: se queda a vivir aquí (nunca salta por el mapa)
    return out;
  }
  let obj = m.sigue ? jugadores.find((p) => p.id === m.sigue) : null;
  if (obj && (tranquilo(obj) || Math.hypot(obj.x - m.x, obj.y - m.y) > SOMBRA_SIGUE * 1.3)) obj = null;
  if (!obj && now >= (m.calma || 0)) { let mejor = SOMBRA_VE * 1.2 * (m.ve || 1); for (const p of jugadores) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < mejor && !tranquilo(p) && loVe(m, p, now)) { mejor = d; obj = p; } } }
  if (obj && !m.sigue && now >= (m.veAt || 0)) { out.ve = obj.id; m.veAt = now + 4000; } // te acaba de ver (no repite el aviso enseguida)
  if (obj && !m.sigue) m.persigue = now; else if (!obj) m.persigue = 0;
  m.sigue = obj ? obj.id : null;
  if (obj) { m.tx = obj.x; m.ty = obj.y; } else if (now >= m.vago) {
    m.tx = m.hx + Math.round((rnd() * 2 - 1) * 70); m.ty = m.hy + Math.round((rnd() * 2 - 1) * 50); m.vago = now + 2500 + rnd() * 3000;
  }
  const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), lejos = s.tiro ? s.tiro * 0.8 : s.magia ? s.magia.lejos * 0.8 : s.invoca ? 90 : s.embiste ? s.embiste * 0.8 : s.alcance - 4;
  const claro = obj && d <= lejos + 40 && recta((x, y) => walkable(m.map, x, y), m.x, m.y, obj.x, obj.y); // no pega ni dispara a través de un muro
  const cuerpo = !s.tiro && !s.magia && !s.invoca, espera = obj && cuerpo && m.turno === false; // ya hay dos pegándole: rodea y espera su turno
  if (obj && claro && !espera && d <= lejos + 2 && now >= m.atk) { m.prep = now + s.prep; m.pa = Math.atan2(dy, dx); out.prepara = s.prep; out.a = m.pa; if (s.magia) out.pt = m.pt = [Math.round(obj.x), Math.round(obj.y)]; return out; }
  const v = s.vel * (obj ? 1 : 0.5) * (m.prisa || 1) * dt / 1000;
  if (obj && (s.tiro || s.magia || s.invoca) && d < 46) { // el arquero (y el mago y el invocador) no deja que te le acerques: retrocede
    const k = -Math.min(1, v / d), nx = m.x + dx * k, ny = m.y + dy * k;
    if (walkable(m.map, nx, ny) && !m.noPisa?.(nx, ny)) { m.x = nx; m.y = ny; }
  } else if (espera && claro && d < lejos + 34) { // da vueltas alrededor, siempre para su lado
    m.lado ||= rnd() < 0.5 ? -1 : 1; const a = Math.atan2(-dy, -dx) + m.lado * 0.5, r = lejos + 24;
    if (!andar(m, obj.x + Math.cos(a) * r, obj.y + Math.sin(a) * r, v * 0.7, now)) m.lado = -m.lado;
  } else if (d > (obj ? (claro || m.noPisa?.(m.tx, m.ty) ? lejos : 2) : 2)) {
    if (andar(m, m.tx, m.ty, v, now)) m.trabada = 0;
    else if (!obj) m.vago = Math.min(m.vago, now + 600);
    else if (now - (m.trabada ||= now) > 2500) { m.trabada = 0; m.sigue = null; m.persigue = 0; m.calma = now + 3000; } // no hay cómo llegar: se aburre
  }
  return out;
}

// ---------- cosas que se rompen ----------
export const COSAS = {
  jarron: {hp: 1, monedas: [1, 2], objeto: 0.06},
  caja: {hp: 2, monedas: [2, 3], objeto: 0.1},
  barril: {hp: 3, monedas: [2, 4], objeto: 0.12},
  cofre: {hp: 30, monedas: [15, 22], objeto: 1, premio: 0.35, aparte: 1}, // el cofre dorado: aparece cada tanto y todos lo ven
  // las que suelta el Pollo de Hule al aterrizar (aparte: no cuentan para reponer jarrones y cajas)
  caca: {hp: 3, monedas: [1, 2], objeto: 0, aparte: 1, caca: 1},
  cacaOro: {hp: 4, monedas: [6, 10], objeto: 0, aparte: 1, caca: 1},
};
export const COSAS_POR_MAPA = {plaza: 2, bosque: 4, huerto: 4, mercadillo: 3}, COSA_CADA = 25000, COFRE_CADA = 240000;
// Recursos de las Tierras (árboles, vetas, hierbas y cristales): se rompen como las cosas y vuelven a crecer.
for (const [k, r] of Object.entries(RECURSOS)) COSAS[k] = {hp: r.hp, monedas: [0, 0], objeto: 0, aparte: 1, recurso: 1};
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
  {id: 'ramon', nombre: 'Don Ramón', look: 21, ...SITIOS.ramon, saludo: '¡Buenas! Las sombras del bosque no me dejan dormir.'},
  {id: 'rosa', nombre: 'Tía Rosa', look: 43, ...SITIOS.rosa, saludo: 'Mijita, ¿me haces un favorcito?'},
  {id: 'nieves', nombre: 'Nieves', look: 44, ...SITIOS.nieves, saludo: 'Hace frío, pero se trabaja igual.'},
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
export const hash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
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
export const MERCADER = {nombre: 'Panchito', look: 14, ...SITIOS.panchito, minutos: 15};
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
