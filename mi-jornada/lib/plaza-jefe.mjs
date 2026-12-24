// El jefe semanal: el Pollo de Hule gigante del claro del bosque. Toda la oficina le pega durante la semana; la vida
// no se recupera. Cuando cae, cada quien cobra según lo que aportó y los tres que más le pegaron se llevan un objeto.
// Vuelve a nacer el lunes (a las 4 a. m. UTC, como el día de la plaza). Reglas puras; plaza-core lo conecta.
import {walkable} from './plaza-maps.mjs';
import {CASA_POLLO, PODIO} from './plaza-nido.mjs';

export const JEFE = {
  map: 'nido', ...CASA_POLLO, nombre: 'El Pollo de Hule',
  hp: 9000, hp0: 4000, vel: 16, // hp0: la vida de antes; los premios se siguen contando en esa medida
   radio: 16,       // radio: el cuerpo (golpes y balas lo tocan en el borde)
  ve: 170,                            // se despierta si alguien se acerca a esta distancia
  cada: 2600, cadaFuria: 1800,        // tiempo entre ataques; en furia (menos de la mitad de vida) ataca más seguido
  salto: {aviso: 1100, avisoFuria: 850, r: 34, dano: 2},
  grito: {aviso: 800, r: 78, dano: 1},
  calaveras: 2, calaverasMax: 4, cacasMax: 5,
  minimo: 10,                         // daño mínimo para cobrar premio
};
// El podio del nido, con los tres que más le pegaron la semana pasada.
export const TABLON_JEFE = {map: 'nido', ...PODIO};
const SEMANA = 7 * 86400000, CORRE = 4 * 86400000 + 4 * 3600000; // el 5 de enero de 1970 fue lunes; el día cambia a las 4 a. m.
export const semanaDe = (now) => Math.floor((now - CORRE) / SEMANA);
export const vuelveEn = (now) => (semanaDe(now) + 1) * SEMANA + CORRE - now;

export function nuevoJefe(sem) {
  return {sem, hp: JEFE.hp, max: JEFE.hp, x: JEFE.x, y: JEFE.y, a: Math.PI / 2, dano: {}, nombres: {}, looks: {}, muerto: 0, ataque: null, sig: 0, despierto: false};
}
// El jefe de esta semana (si cambió la semana, nace uno nuevo).
export function jefeDeSemana(j, now) { const s = semanaDe(now); return j && j.sem === s ? alDia(j) : nuevoJefe(s); }
// Uno que nació con la vida de antes: se estira todo por igual, para que lo que ya le quitaron siga valiendo lo mismo.
function alDia(j) {
  if (j.max !== JEFE.hp0) return j; const k = JEFE.hp / JEFE.hp0;
  j.max = JEFE.hp; j.hp = Math.round(j.hp * k); for (const o of Object.keys(j.dano)) j.dano[o] = Math.round(j.dano[o] * k); return j;
}
export const furia = (j) => j.hp > 0 && j.hp <= j.max / 2;

// Lo que mandan los clientes: posición, vida y el ataque que viene (para dibujar el aviso en el suelo).
export function pubJefe(j, now) {
  return {hp: j.hp, max: j.max, x: Math.round(j.x), y: Math.round(j.y), a: +j.a.toFixed(2), muerto: !!j.muerto, vuelve: j.muerto ? vuelveEn(now) : 0, furia: furia(j),
    ataque: j.ataque ? {k: j.ataque.k, x: Math.round(j.ataque.x), y: Math.round(j.ataque.y), r: j.ataque.r, en: Math.max(0, j.ataque.at - now), dur: j.ataque.dur} : null,
    top: topJefe(j, 3), ...(j.zz ? {zz: Math.max(0, now - (j.zT || now)), falta: j.falta ? 1 : 0} : {})};
}
export const topJefe = (j, n = 3) => Object.entries(j.dano).sort((a, b) => b[1] - a[1]).slice(0, n).map(([o, d]) => ({name: j.nombres[o] || '', d: Math.round(d), ...(j.looks?.[o] ? {look: j.looks[o]} : {})}));
// Lo que queda de un jefe cuando empieza la semana nueva: solo el podio (nada si nadie le pegó).
export const pasadoDe = (j) => (j && Object.keys(j.dano).length ? {sem: j.sem, cayo: !!j.muerto, top: topJefe(j, 3)} : null);
const lookOk = (l) => l && typeof l === 'object' && Number.isInteger(l.c) ? {c: l.c, ...(Number.isInteger(l.h) ? {h: l.h} : {})} : null;
export function importPasado(w) {
  if (!w || typeof w !== 'object' || !Number.isInteger(w.sem) || !Array.isArray(w.top)) return null;
  const top = w.top.slice(0, 3).filter((t) => t && typeof t.name === 'string' && Number.isFinite(t.d)).map((t) => ({name: t.name.slice(0, 24), d: t.d, ...(lookOk(t.look) ? {look: lookOk(t.look)} : {})}));
  return top.length ? {sem: w.sem, cayo: !!w.cayo, top} : null;
}

// El punto del cuerpo más cercano a quien golpea o dispara (el pollo es grande: no hace falta pegarle en los pies).
export function puntoJefe(j, fx, fy) {
  const cx = j.x, cy = j.y - 14, d = Math.hypot(fx - cx, fy - cy);
  if (d <= JEFE.radio) return {x: fx, y: fy};
  return {x: cx + (fx - cx) / d * JEFE.radio, y: cy + (fy - cy) / d * JEFE.radio};
}

// Un golpe al jefe: cuenta el aporte de quien pega. Devuelve el daño hecho (0 si ya estaba caído).
export function pegarJefe(j, owner, name, dmg, look) {
  if (j.muerto || j.hp <= 0 || !(dmg > 0)) return 0;
  const d = Math.min(j.hp, dmg); j.hp = Math.round((j.hp - d) * 10) / 10; j.despierto = true; // un golpe de lejos también lo despierta
  if (owner) { j.dano[owner] = Math.round(((j.dano[owner] || 0) + d) * 10) / 10; if (name) j.nombres[owner] = name; if (lookOk(look)) (j.looks ||= {})[owner] = lookOk(look); }
  return d;
}

// Lo que cobra cada uno al caer el jefe. Los tres que más aportaron se llevan además un objeto.
export function premiosJefe(j) {
  const k = JEFE.hp0 / j.max, filas = Object.entries(j.dano).map(([o, d]) => [o, Math.round(d), d * k]).filter(([, , v]) => v >= JEFE.minimo).sort((a, b) => b[2] - a[2]);
  return filas.map(([owner, d, v], i) => ({owner, d, puesto: i + 1, monedas: Math.min(150, 10 + Math.floor(v / 8)), xp: Math.min(300, 20 + Math.floor(v / 4)), objeto: i < 3}));
}

// Un paso del jefe. jugadores: los del bosque que se pueden atacar. Devuelve eventos para que core los aplique:
//   {k:'aviso'} empezó un ataque (ya está en j.ataque) · {k:'pega', ataque, a:[jugadores]} cayó el ataque ·
//   {k:'invoca', n} quiere calaveras · {k:'caca', x, y} suelta una caca donde aterrizó.
export function pasoJefe(j, jugadores, now, dt, rnd = Math.random) {
  const ev = [];
  if (j.muerto || j.hp <= 0) return ev;
  // el ataque en curso: cae cuando se cumple el aviso
  if (j.ataque && now >= j.ataque.at) {
    const at = j.ataque; j.ataque = null;
    if (at.k === 'salto' && walkable(JEFE.map, at.x, at.y)) { j.x = at.x; j.y = at.y; }
    const cx = at.k === 'salto' ? at.x : j.x, cy = at.k === 'salto' ? at.y : j.y;
    ev.push({k: 'pega', ataque: at, a: jugadores.filter((p) => Math.hypot(p.x - cx, p.y - cy) <= at.r)});
    if (at.k === 'salto') ev.push({k: 'caca', x: Math.round(at.x0), y: Math.round(at.y0)});
  }
  if (j.ataque) return ev; // en el aire o gritando: no camina
  if (j.zz) return ev; // dormido: solo lo despiertan el ruido o un golpe
  let obj = null, mejor = now < (j.enojo || 0) ? 460 : j.despierto ? JEFE.ve + 60 : JEFE.ve;
  for (const p of jugadores) { const d = Math.hypot(p.x - j.x, p.y - j.y); if (d < mejor) { mejor = d; obj = p; } }
  j.despierto = !!obj;
  if (!obj) { // sin nadie cerca vuelve despacio a su nido
    const dx = JEFE.x - j.x, dy = JEFE.y - j.y, d = Math.hypot(dx, dy);
    if (d > 2) { const v = Math.min(d, JEFE.vel * 0.6 * dt / 1000); j.x += dx / d * v; j.y += dy / d * v; j.a = Math.atan2(dy, dx); }
    j.sig = Math.max(j.sig, now + 1200);
    return ev;
  }
  j.a = Math.atan2(obj.y - j.y, obj.x - j.x);
  if (mejor > 30) {
    const v = JEFE.vel * (furia(j) ? 1.4 : 1) * dt / 1000, nx = j.x + Math.cos(j.a) * v, ny = j.y + Math.sin(j.a) * v;
    if (walkable(JEFE.map, nx, ny)) { j.x = nx; j.y = ny; }
  }
  if (now < j.sig) return ev;
  j.sig = now + (furia(j) ? JEFE.cadaFuria : JEFE.cada);
  const r = rnd(), cerca = jugadores.filter((p) => Math.hypot(p.x - j.x, p.y - j.y) < JEFE.grito.r).length;
  if (r < 0.18) { ev.push({k: 'invoca', n: JEFE.calaveras}); return ev; }
  if (cerca >= 2 || (cerca && r < 0.45)) {
    const dur = JEFE.grito.aviso;
    j.ataque = {k: 'grito', x: j.x, y: j.y, r: JEFE.grito.r, at: now + dur, dur, dano: JEFE.grito.dano};
  } else {
    const dur = furia(j) ? JEFE.salto.avisoFuria : JEFE.salto.aviso;
    let tx = obj.x, ty = obj.y; if (!walkable(JEFE.map, tx, ty)) { tx = j.x; ty = j.y; }
    j.ataque = {k: 'salto', x: tx, y: ty, x0: j.x, y0: j.y, r: JEFE.salto.r, at: now + dur, dur, dano: JEFE.salto.dano};
  }
  ev.push({k: 'aviso'});
  return ev;
}

// Para guardar y volver a cargar (el mundo se guarda cuando la sala se duerme).
export function exportJefe(j) { return j ? {sem: j.sem, hp: j.hp, max: j.max, x: j.x, y: j.y, dano: j.dano, nombres: j.nombres, looks: j.looks || {}, muerto: j.muerto, pend: j.pend || {}} : null; }
export function importJefe(w) {
  if (!w || typeof w !== 'object' || !Number.isInteger(w.sem) || !Number.isFinite(w.hp)) return null;
  const j = nuevoJefe(w.sem);
  j.max = Number.isFinite(w.max) && w.max > 0 ? w.max : JEFE.hp; j.hp = Math.max(0, Math.min(j.max, w.hp));
  if (Number.isFinite(w.x) && Number.isFinite(w.y) && walkable(JEFE.map, w.x, w.y)) { j.x = w.x; j.y = w.y; }
  const num = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => typeof k === 'string' && Number.isFinite(v) && v > 0));
  j.dano = num(w.dano); j.nombres = Object.fromEntries(Object.entries(w.nombres && typeof w.nombres === 'object' ? w.nombres : {}).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.slice(0, 24)]));
  for (const [o, l] of Object.entries(w.looks && typeof w.looks === 'object' ? w.looks : {})) if (lookOk(l) && j.dano[o]) j.looks[o] = lookOk(l);
  j.muerto = Number.isFinite(w.muerto) ? w.muerto : 0;
  j.pend = {};
  for (const [o, p] of Object.entries(w.pend && typeof w.pend === 'object' ? w.pend : {})) if (p && Number.isFinite(p.monedas) && Number.isFinite(p.xp)) j.pend[o] = {monedas: p.monedas, xp: p.xp, objeto: !!p.objeto, puesto: p.puesto | 0, d: p.d | 0};
  return j;
}
