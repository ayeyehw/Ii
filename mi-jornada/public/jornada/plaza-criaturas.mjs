// Criaturas de las Tierras con vida propia: no persiguen y pegan como las demás bestias, cada una tiene sus estados.
//  topo:    asomado → cava → va por debajo hasta tus pies → tiembla la tierra → salta. Si falla, queda de cabeza en su campana (golpe doble).
//  carnero: pasta → si te ve de lejos se hace arbusto → si te acercas rasca el suelo → embiste. Si choca con algo, queda aturdido (golpe doble).
// Datos y pasos puros: los usan el servidor y las pruebas. Cada cambio de estado sale en out.est = {e, ms} para que todos lo vean.
import {walkable} from './plaza-maps.mjs';

export const TOPO = {ve: 125, pierde: 230, vel: 74, tope: 3600, r: 17, cava: 520, tiembla: 620, salta: 460, atascado: 2500, descanso: 1000, sube: 420};
export const CARNERO = {ve: 125, encara: 50, pierde: 175, vel: 13, vuelve: 45, corre: 205, largo: 165, r: 13, encoge: 400, avisa: 750, otra: 480, frena: 380, cansado: 1500, aturdido: 2700, cargas: 3, espera: 9000, choque: 5};
export const LEJOS = 230; // cuánto se alejan de su sitio antes de volver a lo suyo
export const ABIERTO = {atascado: 1, aturdido: 1}; // estados en que recibe golpe doble y nadie la mueve
export const CALMO = {quieto: 1, pasta: 1, arbusto: 1};
export const bajoTierra = (m) => m.k === 'topo' && (m.est === 'bajo' || m.est === 'tiembla');

const dist = (m, p) => Math.hypot(p.x - m.x, p.y - m.y);
const pisa = (m, x, y) => walkable(m.map, x, y) && !m.noPisa?.(x, y);
function busca(m, jugadores, now, ve, pierde, tranquilo) {
  let o = m.sigue ? jugadores.find((p) => p.id === m.sigue) : null;
  if (o && (tranquilo(o) || dist(m, o) > pierde)) o = null;
  if (!o && now >= (m.calma || 0)) { let mejor = ve * (m.ve || 1); for (const p of jugadores) { const d = dist(m, p); if (d < mejor && !tranquilo(p)) { mejor = d; o = p; } } }
  m.sigue = o ? o.id : null; return o;
}
// da un paso hacia (tx, ty); si topa con algo lo rodea, siempre por el mismo lado. Devuelve lo que falta, o -1 si no puede.
function camina(m, tx, ty, v) {
  const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy); if (d < 1) return 0;
  const a = Math.atan2(dy, dx), l = Math.min(d, v), s = m.lado || 1;
  for (const g of [0, 0.5 * s, 1 * s, 1.5 * s, 2 * s, 2.5 * s, -0.5 * s, -1 * s, -1.5 * s]) {
    const nx = m.x + Math.cos(a + g) * l, ny = m.y + Math.sin(a + g) * l;
    if (pisa(m, nx, ny)) { m.x = nx; m.y = ny; if (g) m.lado = Math.sign(g); return d; }
  }
  return -1;
}
function paseo(m, now, rnd, rx, ry) { m.tx = m.hx + Math.round((rnd() * 2 - 1) * rx); m.ty = m.hy + Math.round((rnd() * 2 - 1) * ry); m.vago = now + 5000 + rnd() * 6000; }

export function pasoCriatura(m, jugadores, now, dt, rnd = Math.random, tranquilo = () => false) {
  const out = {pega: [], prepara: 0, a: 0, dash: null};
  const pon = (e, ms = 0) => { m.est = e; m.desde = now; m.hasta = ms ? now + ms : 0; out.est = {e, ms}; };
  const fin = m.hasta && now >= m.hasta;
  if (!m.est) { m.est = m.k === 'topo' ? 'quieto' : 'pasta'; m.desde = now; m.hasta = 0; }
  if (m.k === 'topo') {
    const T = TOPO, lejos = Math.hypot(m.x - m.hx, m.y - m.hy) > LEJOS;
    if (m.est === 'quieto') {
      if (lejos) { m.sigue = null; m.calma = now + 5000; }
      const o = busca(m, jugadores, now, T.ve, T.pierde, tranquilo);
      if (o && now >= m.atk) { out.ve = o.id; pon('cava', T.cava); }
      else if (!o && (lejos || now >= m.vago)) { if (lejos) { m.tx = m.hx; m.ty = m.hy; m.vago = now + 9000; } else paseo(m, now, rnd, 70, 50); pon('cava', T.cava); }
    } else if (m.est === 'cava') { if (fin) pon('bajo'); }
    else if (m.est === 'bajo') {
      m.inv = now + 250;
      if (lejos && !m.sigue && now - m.desde > 1500) { m.x = m.hx; m.y = m.hy; pon('sube', T.sube); return out; } // vuelve por sus túneles: sale en su sitio
      const o = m.sigue ? busca(m, jugadores, now, 0, T.pierde, tranquilo) : null;
      if (o) { m.tx = o.x; m.ty = o.y; }
      const falta = camina(m, m.tx, m.ty, T.vel * (o ? 1 : 0.6) * (m.prisa || 1) * dt / 1000), tarde = now - m.desde > T.tope;
      if (o && (falta < 9 || tarde) && dist(m, o) < 46) { m.pa = Math.atan2(o.y - m.y, o.x - m.x); pon('tiembla', T.tiembla); }
      else if (falta < 4 || tarde) { m.sigue = null; pon('sube', T.sube); }
    } else if (m.est === 'tiembla') {
      m.inv = now + 250;
      if (fin) {
        m.inv = 0; for (const p of jugadores) if (!tranquilo(p) && dist(m, p) < T.r) out.pega.push(p);
        m.fallo = !out.pega.length; out.suelta = true; out.a = m.pa || 0; pon('salta', T.salta);
      }
    } else if (m.est === 'salta') { if (fin) { if (m.fallo) pon('atascado', T.atascado); else { m.atk = now + T.descanso; pon('quieto'); } } }
    else if (fin) { m.atk = now + T.descanso; m.vago = now + 3000 + rnd() * 5000; pon('quieto'); } // sube o atascado
    return out;
  }
  // ---- carnero ----
  const C = CARNERO, encara = (o, ms) => { m.sigue = o.id; m.pa = Math.atan2(o.y - m.y, o.x - m.x); m.prep = now + ms; out.a = m.pa; pon('avisa', ms); };
  if (m.est === 'pasta') {
    const casa = Math.hypot(m.x - m.hx, m.y - m.hy);
    if (casa <= LEJOS) m.fuera = 0; else { m.fuera ||= now; if (now - m.fuera > 9000) { m.hx = Math.round(m.x); m.hy = Math.round(m.y); m.fuera = 0; } // si se traba, se queda a vivir donde está: nunca salta por el mapa m.sigue = null; m.calma = now + 6000; m.tx = m.hx; m.ty = m.hy; m.vago = now + 20000;
    }
    const o = busca(m, jugadores, now, C.ve, C.pierde, tranquilo);
    if (o) { if (dist(m, o) < C.encara || m.enojo) { out.ve = o.id; m.enojo = 0; encara(o, C.avisa); } else pon('arbusto', C.espera); return out; }
    if (now >= m.vago) paseo(m, now, rnd, 60, 40);
    if (camina(m, m.tx, m.ty, (casa > 90 ? C.vuelve : C.vel) * dt / 1000) < 0) { m.tx = m.x; m.ty = m.y; }
  } else if (m.est === 'arbusto') {
    const o = busca(m, jugadores, now, C.ve, C.pierde, tranquilo);
    if (now - m.desde < C.encoge && !m.enojo) return out;
    if (o && (dist(m, o) < C.encara || m.enojo)) { out.ve = o.id; m.enojo = 0; encara(o, C.avisa); }
    else if (!o || fin) { m.sigue = null; m.calma = now + 5000; pon('pasta'); } // se aburre de esconderse
  } else if (m.est === 'avisa') {
    if (!m.prep) { m.cargas = 0; pon('aturdido', C.aturdido * 0.6); } // un contragolpe lo dejó tonto
    else if (fin) { m.prep = 0; m.tocados = []; m.corrido = 0; m.cargas = (m.cargas || 0) + 1; pon('corre', Math.round(C.largo / C.corre * 1000)); }
  } else if (m.est === 'corre') {
    const ca = Math.cos(m.pa), sa = Math.sin(m.pa), largo = Math.min(C.corre * dt / 1000, C.largo - m.corrido), n = Math.max(1, Math.ceil(largo / 4)); let choca = false, para = false;
    for (let i = 0; i < n && !choca && !para; i++) {
      const nx = m.x + ca * largo / n, ny = m.y + sa * largo / n;
      if (!walkable(m.map, nx, ny)) { choca = true; break; } if (m.noPisa?.(nx, ny)) { para = true; break; }
      m.x = nx; m.y = ny; m.corrido += largo / n;
      for (const p of jugadores) if (!m.tocados.includes(p.id) && !tranquilo(p) && dist(m, p) < C.r) { m.tocados.push(p.id); out.pega.push(p); }
    }
    if (out.pega.length) { out.suelta = true; out.a = m.pa; }
    if (choca) { m.cargas = 0; out.choca = [Math.round(m.x + ca * 8), Math.round(m.y + sa * 8)]; for (let i = 0; i < 7 && pisa(m, m.x - ca * 2, m.y - sa * 2); i++) { m.x -= ca * 2; m.y -= sa * 2; } pon('aturdido', C.aturdido); } // rebota
    else if (para || m.corrido >= C.largo - 0.5) { const cansado = m.cargas >= C.cargas; if (cansado) m.cargas = 0; pon('frena', cansado ? C.cansado : C.frena); }
  } else if (fin) { // frena o aturdido
    const o = busca(m, jugadores, now, C.ve, C.pierde, tranquilo);
    if (o && Math.hypot(m.x - m.hx, m.y - m.hy) < LEJOS) encara(o, m.est === 'frena' && m.cargas ? C.otra : C.avisa); else { m.cargas = 0; m.sigue = null; m.calma = now + 2500; pon('pasta'); }
  }
  return out;
}
