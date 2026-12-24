// Lo que hace distinta cada partida del descenso: salas que se visitan si quieres (tienda, desafío y trato) y el camino
// que eliges al terminar cada piso. Reglas puras: con la misma semilla, el servidor y todos los del grupo arman lo mismo.
import {azar, vecinos, bandoDe, sumar, GRILLA} from './plaza-salas.mjs';
import {vestirSalas} from './plaza-salas-especiales.mjs';

export const EXTRAS = ['tienda', 'reto', 'trato'];
const uno = (r, l) => l[Math.floor(r() * l.length)];
const LADOS = [[0, -1], [0, 1], [1, 0], [-1, 0]];

// Dónde cabe una sala optativa: celdas vacías pegadas a UNA sola sala. A la tienda nunca se entra ni se sale por arriba:
// el puesto ocupa todo ese muro, así que su celda no puede tener nada encima (y nada se le cuelga después).
function huecosDe(m, tipo, fuera) {
  const en = new Map(m.salas.filter((s) => s !== fuera).map((s) => [s.gx + ',' + s.gy, s])), huecos = [], b = tipo === 'tienda' ? 1 : 0; // b: también mira un paso fuera de la grilla
  for (let gx = -b; gx < GRILLA + b; gx++) for (let gy = -b; gy < GRILLA + b; gy++) {
    if (en.has(gx + ',' + gy) || (tipo === 'tienda' && en.has(gx + ',' + (gy - 1)))) continue;
    const v = LADOS.map(([dx, dy]) => en.get((gx + dx) + ',' + (gy + dy))).filter(Boolean);
    if (v.length === 1 && ['entrada', 'pelea', 'altar', 'elite'].includes(v[0].tipo)) huecos.push({gx, gy, dist: v[0].dist + 1});
  }
  const dentro = huecos.filter((h) => h.gx >= 0 && h.gy >= 0 && h.gx < GRILLA && h.gy < GRILLA);
  if (dentro.length || !b) return dentro;
  const cabe = (e) => { const l = [...en.values()].map((s) => s[e]), lo = Math.min(...l), hi = Math.max(...l); return (h) => Math.max(hi, h[e]) - Math.min(lo, h[e]) < GRILLA; };
  return huecos.filter(cabe('gx')).filter(cabe('gy')); // no queda sitio dentro: se corre el mapa entero un paso (centrar)
}
function centrar(m) { for (const e of ['gx', 'gy']) { const l = m.salas.map((s) => s[e]), d = Math.min(...l) < 0 ? 1 : Math.max(...l) >= GRILLA ? -1 : 0; if (d) for (const s of m.salas) s[e] += d; } }
// Una sala nueva colgada de UNA sola sala: siempre es un desvío, nunca el único paso, y no mueve nada del mapa de siempre.
function colgar(r, m, tipo, n) {
  const huecos = huecosDe(m, tipo);
  if (!huecos.length) return null;
  const s = {id: m.salas.length, ...uno(r, huecos), tipo, tema: m.maz === 'catedral' ? 'nave' : 'piedra', pilares: [], jarrones: [], monstruos: []};
  if (tipo === 'reto') s.reto = monstruosReto(r, m.maz, s.dist, n);
  if (tipo === 'rescate') s.reto = monstruosJaula(r, m.maz, n);
  m.salas.push(s); centrar(m); return s;
}
// Quienes cuidan la jaula de un vecino: pocos, se vence en un momento.
function monstruosJaula(r, maz, n) { const b = bandoDe(maz, n); return sumar([], Array.from({length: 6}, () => uno(r, b.pelea)), b.pelea[0]); }
// El desafío: una horda larga, o pocos pero todos de los grandes.
function monstruosReto(r, maz, dist, n) {
  const b = bandoDe(maz, n), horda = r() < 0.5;
  return sumar([], horda ? Array.from({length: 11 + Math.min(4, dist)}, () => uno(r, b.pelea)) : [uno(r, b.elite), uno(r, b.elite), ...Array.from({length: 4}, () => uno(r, b.pelea))], b.pelea[0]);
}
// Cada piso trae una sala optativa, y casi la mitad de las veces dos. Antes del jefe siempre hay tienda.
export function salasExtra(m, semilla, n) {
  const r = azar(((semilla >>> 0) * 61 + 401) >>> 0), bolsa = ['tienda', 'tienda', 'reto', 'reto', 'trato'];
  const primera = n === 4 ? 'tienda' : uno(r, bolsa); colgar(r, m, primera, n);
  if (r() < 0.45) colgar(r, m, uno(r, bolsa.filter((t) => t !== primera)), n);
  // la jaula de un vecino perdido, en los pisos 2 y 3 de cada etapa (quién es: plaza-vecinos). Va al final y con su propio azar
  if (['cripta', 'catedral', 'fortaleza', 'infierno'].includes(m.maz) && (n === 2 || n === 3)) { const r2 = azar(((semilla >>> 0) * 73 + 2203) >>> 0); if (!colgar(r2, m, 'rescate', n)) { const s = m.salas.filter((x) => EXTRAS.includes(x.tipo)).at(-1); if (s) Object.assign(s, {tipo: 'rescate', reto: monstruosJaula(r2, m.maz, n)}); } } // sin hueco: ocupa el de otra optativa
  return m;
}

// Precios de la tienda. ingreso: las monedas que deja limpiar un piso entero de esa mazmorra.
export function precios(ingreso, mitad = false) {
  const p = (k) => Math.max(2, Math.round(ingreso * k * (mitad ? 0.5 : 1)));
  return {cora: p(0.4), bend: p(0.9), arma: p(1.25)};
}

// Los caminos: cada uno cambia el piso siguiente. riesgo: los que ponen el piso más duro a cambio de algo.
// premio: niveles que sube la bendición que eliges al llegar.
export const CAMINOS = {
  calma: {nom: 'Sendero en calma', txt: 'Al llegar recuperas 1 corazón.', col: '#9be7a0', cura: 1},
  mercado: {nom: 'Día de feria', txt: 'Hay tienda segura y todo cuesta la mitad.', col: '#6fc3ff', mitad: true},
  oro: {nom: 'Vena de oro', txt: 'Doble de monedas. Los monstruos aguantan un 25 % más.', col: '#f7c548', riesgo: true, hp: 1.25, monedas: 2},
  horda: {nom: 'El nido', txt: 'Muchos más monstruos por sala. Al llegar eliges una bendición.', col: '#ff9b2f', riesgo: true, premio: 1},
  caceria: {nom: 'Cacería', txt: 'Dos salas más son de élite, y cada una deja una bendición.', col: '#c07ef0', riesgo: true},
  maldito: {nom: 'Camino maldito', txt: 'Cada golpe te quita ½ corazón más. Al llegar eliges una bendición que sube 2 niveles.', col: '#ff5a6a', riesgo: true, premio: 2, dano: 0.5},
};
// Tres para elegir al salir del piso: siempre uno tranquilo y dos con riesgo.
export function ofertaCaminos(semilla) {
  const r = azar(((semilla >>> 0) * 67 + 907) >>> 0), saca = (l) => l.splice(Math.floor(r() * l.length), 1)[0];
  const ks = Object.keys(CAMINOS), malos = ks.filter((k) => CAMINOS[k].riesgo);
  return [saca(ks.filter((k) => !CAMINOS[k].riesgo)), saca(malos), saca(malos)];
}
// Deja el mapa como lo pide el camino.
export function aplicarCamino(m, k, semilla) {
  const r = azar(((semilla >>> 0) * 71 + 1301) >>> 0), b = bandoDe(m.maz, 2), peleas = m.salas.filter((s) => s.tipo === 'pelea');
  if (k === 'horda') for (const s of m.salas) { if (['pelea', 'elite', 'portal'].includes(s.tipo)) { const mas = Math.ceil(s.monstruos.length * 0.4); sumar(s.monstruos, Array.from({length: mas}, () => uno(r, b.pelea)), b.pelea[0]); } }
  if (k === 'caceria') for (const s of peleas.sort((x, y) => y.dist - x.dist).slice(0, 2)) { s.tipo = 'elite'; s.monstruos = [uno(r, b.elite), ...s.monstruos.slice(1)]; }
  if (k === 'mercado' && !m.salas.some((s) => s.tipo === 'tienda') && !colgar(r, m, 'tienda')) { // sin sitio: la feria reemplaza a otra optativa, mudada a donde la tienda no quede con puerta arriba
    for (const s of m.salas) if (s.tipo === 'reto' || s.tipo === 'trato') { const h = huecosDe(m, 'tienda', s); if (h.length) { Object.assign(s, uno(r, h), {tipo: 'tienda'}); delete s.reto; centrar(m); break; } }
  }
  return vestirSalas(m); // si una sala cambió de oficio o de lugar, se arma otra vez
}
export const esDesvio = (m, s) => (EXTRAS.includes(s.tipo) || s.tipo === 'rescate') && vecinos(m, s).length === 1;
