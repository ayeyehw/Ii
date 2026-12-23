// El hacha que se lanza y vuelve: el vuelo, sin dibujo ni red. Estados: alza (la levanta) → va (gira derecho) →
// clavada (en un muro, en el suelo o en un enemigo) → tira (tiembla y se suelta) → vuelve (en curva y cada vez más rápido).
// Las posiciones van a la altura de la mano; el que llama decide qué choca y a quién le pega.
export const HACHA = {alza: 130, vel: 330, largo: 215, tira: 120, espera: 1800, regreso: 450, fuerza: 1.3, clava: 800,
  dano: 0.9, vuelta: 0.6, puños: {dano: 1.7, aturde: 450}, radio: 8, torbellino: 1400};

export const lanzarHacha = (x, y, a, t) => ({st: 'alza', t, x, y, a, giro: 0, hit: new Set(), huella: []});

export function llamarHacha(h, t) { // desde donde esté; en pleno vuelo no hay nada que soltar
  if (h.st !== 'va' && h.st !== 'clavada') return false;
  Object.assign(h, {st: h.st === 'va' ? 'vuelve' : 'tira', t, x0: h.x, y0: h.y, en: null, u: 0}); h.hit = new Set(); return true;
}

export const clavarHacha = (h, t, en = null, suelo = false) => Object.assign(h, {st: 'clavada', t, en, suelo, huella: []});

// Un paso. mano = {x, y} viva; choca(x, y) dice si ahí hay un muro. Devuelve 'sale', 'muro', 'suelo', 'suelta', 'llega' o null.
export function pasoHacha(h, dt, t, mano, choca) {
  const e = t - h.t;
  if (h.st === 'alza') { h.x = mano.x; h.y = mano.y; if (e < HACHA.alza) return null; Object.assign(h, {st: 'va', t, d: 0}); return 'sale'; }
  if (h.st === 'va') {
    marca(h); h.giro += dt * 24;
    if (h.meta) h.a = Math.atan2(h.meta.y - h.y, h.meta.x - h.x); // la ulti persigue: nada la frena en el camino
    for (let falta = HACHA.vel * dt; falta > 0; falta -= 4) { // de a poco: no se salta un pilar aunque el cuadro venga lento
      const p = Math.min(4, falta), x = h.x + Math.cos(h.a) * p, y = h.y + Math.sin(h.a) * p;
      if (!h.meta && choca(x, y)) { clavarHacha(h, t); return 'muro'; }
      h.x = x; h.y = y; h.d += p;
    }
    if (!h.meta && h.d >= HACHA.largo) { clavarHacha(h, t, null, true); return 'suelo'; }
    return null;
  }
  if (h.st === 'tira') { if (e < HACHA.tira) return null; Object.assign(h, {st: 'vuelve', t}); return 'suelta'; }
  if (h.st === 'vuelve') {
    marca(h); h.giro -= dt * 30;
    const dx = mano.x - h.x0, dy = mano.y - h.y0, L = Math.hypot(dx, dy) || 1, dur = Math.min(560, 170 + L * 1.5);
    h.u = Math.min(1, e / dur); const k = h.u ** 1.8, c = Math.sin(k * Math.PI) * Math.min(38, L * 0.24); // la curva se abre siempre hacia el mismo lado del brazo
    const x = h.x0 + dx * k - dy / L * c, y = h.y0 + dy * k + dx / L * c;
    h.av = Math.atan2(y - h.y, x - h.x); h.x = x; h.y = y;
    return h.u >= 1 ? 'llega' : null;
  }
  return null;
}
function marca(h) { h.huella.push([h.x, h.y, h.giro]); if (h.huella.length > 6) h.huella.shift(); }

// ---------- la ulti: busca a quién clavarse ----------
// Primero al que está hacia donde la lanzas; al saltar de uno a otro (a = null), al más cercano.
export function presaHacha(x, y, a, objs) {
  let mejor = null, mp = Infinity;
  for (const o of objs) { const p = Math.hypot(o.x - x, o.y - y) * (a == null ? 1 : 1 + dif(Math.atan2(o.y - y, o.x - x), a) * 1.2); if (p < mp) { mp = p; mejor = o; } }
  return mejor;
}
export const saltarHacha = (h, t) => Object.assign(h, {st: 'va', t, d: 0, en: null, suelo: false, salto: 1});

// ---------- apuntar en el teléfono ----------
const dif = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
// Arrastrando: si el dedo quedó casi en línea con alguien, se endereza hacia él.
export function imanHacha(a, x, y, objs) {
  let mejor = a, md = 0.26;
  for (const o of objs) { const d = Math.hypot(o.x - x, o.y - y); if (d > HACHA.largo || d < 4) continue; const b = Math.atan2(o.y - y, o.x - x), k = dif(a, b); if (k < md) { md = k; mejor = b; } }
  return mejor;
}
// De un toque: el más cercano, pero antes los que están hacia donde caminas y sin un muro por medio.
export function blancoHacha(x, y, objs, mov, choca) {
  let mejor = null, mp = Infinity;
  for (const o of objs) {
    const d = Math.hypot(o.x - x, o.y - y); if (d > HACHA.largo) continue;
    let p = d * (mov == null ? 1 : 1 + dif(Math.atan2(o.y - y, o.x - x), mov) * 0.5);
    for (let k = 6; k < d - 8; k += 6) if (choca(x + (o.x - x) * k / d, y + (o.y - y) * k / d)) { p += 1000; break; }
    if (p < mp) { mp = p; mejor = o; }
  }
  return mejor;
}
// Hasta dónde llegaría: para dibujar la mira.
export function caeHacha(x, y, a, objs, choca) {
  for (let d = 0; d < HACHA.largo; d += 5) { const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; const o = objs.find((q) => Math.hypot(q.x - px, q.y - py) < (q.r || 6) + HACHA.radio); if (o) return {x: o.x, y: o.y, d, o}; if (choca(px, py)) return {x: px, y: py, d, o: null}; }
  return {x: x + Math.cos(a) * HACHA.largo, y: y + Math.sin(a) * HACHA.largo, d: HACHA.largo, o: null};
}
