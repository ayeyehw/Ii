// Los enemigos nuevos del calabozo, sueltos en las Tierras: cada zona tiene los de su mazmorra.
//  Cementerio: el inquilino (vive en su jarrón y te tira huesos) y la plañidera (levanta a los caídos si la dejas llorar).
//  Bosque de Bruma: el candelero (te pasa su llama; pégasela a otra bestia o te revienta encima).
//  Ruinas Hundidas: la polvorilla (te rodea de pólvora y la prende) y el centinela (un, dos, tres, momia es).
//  Tierra Quemada: el pinche (te rodea de platos que vuelven a su mano) y la olla a presión (tú eliges cuándo reventarla).
// Son las mismas criaturas del calabozo (sus números salen de NUM, en calabozo-b-comun.mjs), pero aquí afuera las mueve el
// servidor y pueden ser varios jugadores. Pasos puros: los usan el servidor y las pruebas. Cada cambio de estado sale en
// out.est = {e, ms, d}: el estado con los mismos nombres que en el calabozo (así el teléfono los dibuja con sus mismas hojas)
// y en d lo que hace falta para dibujarlo (la llama, los platos, el reguero, hacia dónde mira el farol).
import {NUM} from './calabozo-b-comun.mjs';

export const BICHO = {inquilino: 'J', planidera: 'Y', candelero: 'U', polvorilla: 'B', centinela: 'W', pinche: 'j', olla: 'p'};
export const VE = 150, PIERDE = 260, LEJOS = 240; // ve a quien se acerca; lo suelta si se aleja; no se aleja de su sitio más que esto
export const BALA_R = 7; // qué tan cerca pasa una bala para pegarte
export const LLORA_CERCA = 220, CAIDO_DURA = 20000; // la plañidera ve a los caídos hasta aquí, y un caído sirve este rato
const INICIO = {J: 'quieto', Y: 'anda', U: 'anda', B: 'anda', W: 'anda', j: 'anda', p: 'anda'};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const N = (m) => NUM[BICHO[m.k]];
const r1 = (v) => Math.round(v * 10) / 10;

function busca(m, jug, now, c) {
  let o = m.sigue ? jug.find((p) => p.id === m.sigue) : null;
  if (o && (c.tranquilo(o) || dist(m, o) > PIERDE)) o = null;
  if (!o && now >= (m.calma || 0)) { let mejor = VE * (m.ve || 1); for (const p of jug) { const d = dist(m, p); if (d < mejor && !c.tranquilo(p)) { mejor = d; o = p; } } }
  if (o && !m.sigue) m.vio = o.id;
  m.sigue = o ? o.id : null; return o;
}
// da un paso hacia (tx, ty); si topa, rodea siempre por el mismo lado
function paso(m, tx, ty, v, c) {
  const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy); if (d < 0.5) return false;
  const a = Math.atan2(dy, dx), l = Math.min(d, v), s = m.lado || 1;
  for (const g of [0, 0.5 * s, 1 * s, -0.5 * s, -1 * s, 1.5 * s, -1.5 * s]) {
    const nx = m.x + Math.cos(a + g) * l, ny = m.y + Math.sin(a + g) * l;
    if (c.pisa(m, nx, ny)) { m.x = nx; m.y = ny; if (g) m.lado = Math.sign(g); return true; }
  }
  return false;
}
const huye = (m, o, v, c) => paso(m, m.x + (m.x - o.x) * 4, m.y + (m.y - o.y) * 4, v, c);
const ronda = (m, o, d, cerca, lejos, v, c) => (d < cerca ? huye(m, o, v, c) : d > lejos ? paso(m, o.x, o.y, v, c) : false);
const casa = (m) => Math.hypot(m.x - m.hx, m.y - m.hy);
// sin nadie a quien molestar: vuelve a su sitio y da vueltas por ahí
function ocio(m, now, v, c) {
  if (casa(m) > 40 || now < (m.vago || 0)) { if (m.tx == null || casa(m) > 40) { m.tx = m.hx; m.ty = m.hy; } return paso(m, m.tx, m.ty, v * 0.7, c); }
  m.tx = m.hx + Math.round((c.rnd() * 2 - 1) * 46); m.ty = m.hy + Math.round((c.rnd() * 2 - 1) * 32); m.vago = now + 3000 + c.rnd() * 4000; return false;
}
const bala = (out, m, a, v, dano, spr, alcance, x = m.x, y = m.y - 2) => out.balas.push({x: r1(x), y: r1(y), a: +a.toFixed(3), v, dano, spr, alcance});

// Un paso de un bicho. c: {rnd, tranquilo(p), pisa(m, x, y), vecinas() (las otras bestias cerca), caidos() (bestias caídas cerca)}.
// out: pega [{p, dano}], balas [{x, y, a, v, dano, spr, alcance}], bestias [{o, frac}] (le quita esa parte de su vida a otra bestia),
// revive {id, k, x, y, frac}, est {e, ms, d}, ve (a quién acaba de ver).
export function pasoBicho(m, jug, now, dt, c) {
  const out = {pega: [], balas: [], bestias: [], est: null}, s = dt / 1000, K = BICHO[m.k], n = N(m);
  const pon = (e, d = {}, ms = 0) => { m.est = e; m.desde = now; m.sono = 0; m.pego = 0; out.est = {e, ms, d}; };
  const avisa = (e, ms, d = {}) => { m.prep = now + ms; pon(e, d, ms); m.prepEn = m.desde; }; // lo que avisa se puede cortar con un contragolpe
  if (!m.est) { m.est = INICIO[K]; m.desde = now; }
  const e = now - m.desde, lejos = casa(m) > LEJOS;
  if (lejos && m.sigue) { m.sigue = null; m.calma = now + 4000; }
  const o = busca(m, jug, now, c), d = o ? dist(m, o) : 1e9, a = o ? Math.atan2(o.y - m.y, o.x - m.x) : 0;
  if (o && m.vio) { out.ve = m.vio; m.vio = null; }
  const cortado = m.prepEn === m.desde && !m.prep; // le pegaron justo mientras avisaba
  if (m.prep && now >= m.prep) { m.prep = 0; m.prepEn = null; } // el aviso terminó solo: no es un corte
  BICHOS_PASO[K](m, o, d, a, e, now, s, n, c, out, pon, avisa, cortado, jug);
  return out;
}

const BICHOS_PASO = {
  // ---- el inquilino: en su jarrón no le haces nada; asoma, tira huesos y se mete. Sin jarrón sale en calzones a buscar otro.
  J(m, o, d, a, e, now, s, n, c, out, pon, avisa) {
    m.casa ??= n.casa;
    if (m.est === 'asoma') { if (e > n.asoma) { for (let i = 0; i < n.tiros; i++) bala(out, m, (o ? a : m.pa || 0) + (i - (n.tiros - 1) / 2) * n.abre, n.bala, m.dano, 'hueso', 170, m.x, m.y - 14); pon('tira'); } return; }
    if (m.est === 'tira') { if (e > n.tira) { m.n = (m.n || 0) + 1; pon('quieto'); } return; }
    if (m.casa > 0) {
      if (m.est === 'quieto') {
        if (!o) { if (casa(m) > 60 && e > 3000) { m.px = m.hx; m.py = m.hy; pon('muda'); } return; }
        if (e > 380 && (d < 32 || e > n.espera + (m.fase || 0) % 500)) {
          if ((m.n || 0) >= n.rondas || (d < 26 && m.n)) { m.n = 0; const g = a + Math.PI + (c.rnd() - 0.5) * 1.6; m.px = m.x + Math.cos(g) * 70; m.py = m.y + Math.sin(g) * 50; if (Math.hypot(m.px - m.hx, m.py - m.hy) > LEJOS * 0.8) { m.px = m.hx; m.py = m.hy; } pon('muda'); }
          else { m.pa = a; avisa('asoma', n.asoma, {izq: o.x < m.x ? 1 : 0}); }
        }
        return;
      }
      if (m.est !== 'muda') pon('muda');
      if (m.px == null) { m.px = m.hx; m.py = m.hy; }
      if (!paso(m, m.px, m.py, n.vel * s, c) || Math.hypot(m.px - m.x, m.py - m.y) < 6 || e > 4500) { m.px = null; pon('quieto'); }
      return;
    }
    // sin casa: arranca de ti y te tira lo que tiene; si lo dejas en paz, vuelve a su sitio y arma otro jarrón
    if (m.est !== 'corre') pon('corre');
    if (o) { huye(m, o, n.corre * (d < 90 ? 0.8 : 0.35) * s, c); if (now > (m.tiro || 0)) { m.tiro = now + 1700; bala(out, m, a, n.bala, m.dano, 'hueso', 170, m.x, m.y - 10); } m.solo = now; }
    else if (paso(m, m.hx, m.hy, n.corre * 0.5 * s, c) === false || casa(m) < 8) { if (now - (m.solo || 0) > 2500) { m.casa = n.casa; m.n = 0; pon('quieto', {casa: m.casa}); } }
  },
  // ---- la plañidera: no pelea, llora. Va donde cayó una bestia y, si la dejas terminar, la levanta con media vida.
  Y(m, o, d, a, e, now, s, n, c, out, pon, avisa, cortado) {
    m.quedan ??= n.revive;
    if (m.est === 'susto') { if (e > n.susto) { pon('anda'); m.tiro = now + 1200; } if (o) ronda(m, o, d, 400, 500, n.vel * 1.7 * s, c); return; }
    if (m.est === 'llora') {
      const q = c.caidos().find((x) => x.id === m.llora);
      if (!q) { pon('anda'); return; }
      if (e > n.llora) { out.revive = {id: q.id, k: q.k, x: q.x, y: q.y, frac: n.vuelve}; m.quedan--; m.tiro = now + 900; pon('anda'); }
      return;
    }
    if (m.est === 'grita') {
      if (cortado) { pon('susto'); return; }
      if (!m.sono && e > n.grita * 0.62) { m.sono = 1; const g = Math.floor(c.rnd() * n.gotas); for (let i = 0; i < n.gotas; i++) if (i !== g && i !== (g + 1) % n.gotas) bala(out, m, i / n.gotas * Math.PI * 2, 82, m.dano, 'lagrima', 150, m.x, m.y - 16); }
      if (e > n.grita + 300) { m.tiro = now + n.espera; pon('anda'); }
      return;
    }
    let q = null, bd = 1e9;
    if (m.quedan > 0 && now > (m.tiro || 0)) for (const x of c.caidos()) { const v = dist(x, m); if (v < bd) { bd = v; q = x; } }
    if (q) { if (bd < 15) { m.llora = q.id; pon('llora', {izq: q.x < m.x ? 1 : 0}); return; } paso(m, q.x, q.y, n.vel * 1.6 * s, c); return; }
    if (!o) { ocio(m, now, n.vel * s, c); return; }
    const vivas = c.vecinas().filter((x) => x.k !== m.k && dist(x, m) < 160);
    if (!vivas.length && now > (m.tiro || 0) && d < 170) { m.pa = a; avisa('grita', Math.round(n.grita * 0.62), {izq: o.x < m.x ? 1 : 0}); return; }
    if (vivas.length && d > 70) { const x = vivas.reduce((p, q2) => (dist(p, m) < dist(q2, m) ? p : q2)); if (dist(x, m) > 38) paso(m, x.x, x.y, n.vel * s, c); }
    else ronda(m, o, d, 80, 150, n.vel * s, c);
  },
  // ---- el candelero: te manda su llama, que te sigue despacio. Si te toca se te queda encima y crece: arrímate a otra bestia y se
  // la pegas (le quema harto), o te revienta a ti. Mientras la llevas, él te huye.
  U(m, o, d, a, e, now, s, n, c, out, pon, avisa, cortado, jug) {
    const f = m.fl;
    if (f && !f.quien) { // vuela y dobla de a poco hacia quien persigue
      const p = jug.find((x) => x.id === f.va) || o;
      if (p) { let g = Math.atan2(p.y - 6 - f.y, p.x - f.x) - f.a; while (g > Math.PI) g -= Math.PI * 2; while (g < -Math.PI) g += Math.PI * 2; f.a += Math.max(-2.2 * s, Math.min(2.2 * s, g)); }
      f.x += Math.cos(f.a) * n.vuela * s; f.y += Math.sin(f.a) * n.vuela * s;
      const t = jug.find((x) => !c.tranquilo(x) && Math.hypot(x.x - f.x, x.y - 6 - f.y) < 10);
      if (t) { f.quien = t.id; f.hasta = now + n.papa; pon('huye', {fl: {quien: t.id, ms: n.papa}}); }
      else if (now > f.hasta) { m.fl = null; pon('anda', {fl: {fin: 'apaga', x: Math.round(f.x), y: Math.round(f.y)}}); m.tiro = now + n.espera; }
    } else if (f) { // encima de alguien
      const p = jug.find((x) => x.id === f.quien);
      if (!p || c.tranquilo(p)) { m.fl = null; pon('anda', {fl: {fin: 'apaga', x: Math.round(m.x), y: Math.round(m.y)}}); m.tiro = now + n.espera; return; }
      f.x = p.x; f.y = p.y - 8;
      const otra = c.vecinas().find((x) => x !== m && Math.hypot(x.x - p.x, x.y - p.y) < 17);
      if (otra) { m.fl = null; out.bestias.push({o: otra, frac: n.pasa, por: p.id}); pon('anda', {fl: {fin: 'pasa', x: Math.round(otra.x), y: Math.round(otra.y)}}); m.tiro = now + n.espera; return; }
      if (now > f.hasta) { m.fl = null; out.pega.push({p, dano: m.dano, de: {x: p.x + 0.1, y: p.y + 8}}); pon('anda', {fl: {fin: 'boom', x: Math.round(p.x), y: Math.round(p.y)}}); m.tiro = now + n.espera; return; }
      if (m.est !== 'huye') pon('huye', {fl: {quien: p.id, ms: Math.max(0, f.hasta - now)}});
      huye(m, p, n.huye * s, c); return;
    }
    if (m.est === 'avisa') { if (cortado) { m.tiro = now + 1500; pon('anda'); return; } if (e > n.avisa) { const izq = Math.cos(m.pa) < 0; m.fl = {x: m.x + (izq ? -9 : 9), y: m.y - 16, a: m.pa, hasta: now + n.dura, quien: 0, va: m.sigue}; pon('sopla', {fl: {x: Math.round(m.fl.x), y: Math.round(m.fl.y), a: +m.pa.toFixed(2), va: m.sigue, ms: n.dura}}); } return; }
    if (m.est === 'sopla') { if (e > n.sopla) pon('anda'); return; }
    if (m.est !== 'anda') pon('anda');
    if (!o) { ocio(m, now, n.vel * s, c); return; }
    if (!m.fl && now > (m.tiro || 0) && d < 210) { m.pa = a; avisa('avisa', n.avisa, {izq: o.x < m.x ? 1 : 0}); return; }
    ronda(m, o, d, 78, 135, n.vel * s, c);
  },
  // ---- la polvorilla: corre a tu alrededor derramando pólvora; al cerrar la vuelta prende un fósforo. La chispa recorre el
  // reguero: sal antes, o cruza por lo que ya se quemó. Un golpe con el fósforo en la mano se lo apaga.
  B(m, o, d, a, e, now, s, n, c, out, pon, avisa, cortado, jug) {
    if (m.chispa) quema(m, now, n, c, out, jug);
    if (m.est === 'oidos') { if (!m.chispa && e > 300) { m.tiro = now + n.espera; pon('anda'); } return; }
    if (m.est === 'prende') { if (cortado) { m.tr = null; pon('susto'); return; } if (e > n.prende) { m.chispa = now; m.q = 0; m.quemo = {}; pon('oidos', {chispa: 1}); } return; }
    if (m.est === 'susto') { if (e > n.susto) pon('anda'); if (o) ronda(m, o, d, 300, 400, n.vel * s, c); return; }
    if (m.est === 'siembra') {
      if (!o) { m.tr = null; pon('anda', {tr: 0}); return; }
      m.fi += m.gi * n.vel * n.corre / n.radio * s;
      paso(m, o.x + Math.cos(m.fi) * n.radio, o.y + Math.sin(m.fi) * n.radio * 0.72, n.vel * n.corre * s, c);
      const l = m.tr.length; if (!l || Math.hypot(m.x - m.tr[l - 2], m.y - m.tr[l - 1]) >= n.paso) m.tr.push(Math.round(m.x), Math.round(m.y));
      if (m.tr.length >= n.puntos * 2 || (e > 4300 && m.tr.length > 16)) { m.pa = a; avisa('prende', n.prende, {tr: m.tr, izq: o.x < m.x ? 1 : 0}); }
      else if (e > 5200) { m.tr = null; m.tiro = now + 900; pon('anda', {tr: 0}); }
      return;
    }
    if (m.est !== 'anda') pon('anda');
    if (!o) { ocio(m, now, n.vel * s, c); return; }
    if (now > (m.tiro || 0) && !m.tr && d < 120) { m.fi = Math.atan2((m.y - o.y) / 0.72, m.x - o.x); m.gi = c.rnd() < 0.5 ? 1 : -1; m.tr = []; pon('siembra', {gi: m.gi}); return; }
    ronda(m, o, d, 62, 100, n.vel * 0.7 * s, c);
  },
  // ---- el centinela: cuenta de espaldas, se da vuelta con el farol y al que vea moverse dentro de la luz le dispara.
  // Si corres cerca mientras cuenta, te oye y se da vuelta antes. Quieto no te ve. De espaldas le entra más.
  W(m, o, d, a, e, now, s, n, c, out, pon, avisa, cortado, jug) {
    const visto = () => { m.vis = {}; for (const p of jug) m.vis[p.id] = [p.x, p.y]; };
    if (m.est === 'cuenta') {
      const corre = o && m.ox != null && Math.hypot(o.x - m.ox, o.y - m.oy) > 0.4; if (o) { m.ox = o.x; m.oy = o.y; }
      if (!o && e > m.dura) { pon('anda'); return; }
      if (e > m.dura || (e > 420 && d < n.oye && corre)) { m.ang = a; pon('gira', {ang: +a.toFixed(2)}); }
      return;
    }
    if (m.est === 'gira') { if (o) m.ang = a; if (e > n.gira) { visto(); pon('mira', {ang: +m.ang.toFixed(2)}); } return; }
    if (m.est === 'mira') {
      if (e < n.gracia) { visto(); return; }
      for (const p of jug) {
        if (c.tranquilo(p)) continue; const v = m.vis[p.id]; if (!v) { m.vis[p.id] = [p.x, p.y]; continue; }
        if (Math.hypot(p.x - v[0], p.y - v[1]) <= n.tolera) continue;
        const g = Math.atan2(p.y - m.y, p.x - m.x) - m.ang, enLuz = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) < n.abre && dist(m, p) < n.largo;
        if (enLuz) { m.pilla = p.id; m.ang = Math.atan2(p.y - m.y, p.x - m.x); avisa('pilla', n.pilla, {ang: +m.ang.toFixed(2)}); return; }
        m.vis[p.id] = [p.x, p.y];
      }
      if (e > n.mira) sigue(m, now, n, c, pon);
      return;
    }
    if (m.est === 'pilla') {
      const p = jug.find((x) => x.id === m.pilla); if (p && !m.pego) m.ang = Math.atan2(p.y - 8 - (m.y - 14), p.x - m.x);
      if (!m.pego && e > n.pilla) { m.pego = 1; if (!cortado) bala(out, m, m.ang, n.bala, m.dano * 2, 'flecha', n.largo + 30, m.x + Math.cos(m.ang) * 9, m.y - 14); }
      if (e > n.pilla + 420) sigue(m, now, n, c, pon);
      return;
    }
    // anda: va a su puesto y se pone a contar apenas alguien anda cerca
    if (o && (m.px == null || Math.hypot(m.px - m.x, m.py - m.y) < 7 || e > 3200)) { m.n = 0; cuenta(m, now, n, c, pon); return; }
    if (!o) { ocio(m, now, n.vel * s, c); return; }
    paso(m, m.px, m.py, n.vel * s, c);
  },
  // ---- el pinche: te rodea de platos que quedan girando en el piso; cuando se le acaban, silba y vuelven todos a su mano.
  // El peligro es quedar entre él y su vajilla. Mientras los tiene afuera anda desarmado.
  j(m, o, d, a, e, now, s, n, c, out, pon, avisa, cortado, jug) {
    m.pl ??= []; m.n ??= n.platos; platos(m, now, s, n, c, out, jug);
    if (m.est === 'avisa') {
      if (cortado || !o) { pon(m.n === n.platos ? 'anda' : 'lanza'); return; }
      if (e > n.avisa) { const g = m.g0 + m.n / n.platos * Math.PI * 2, r = m.n % 2 ? 34 : 20; let x = o.x + Math.cos(g) * r, y = o.y + Math.sin(g) * r * 0.8; if (!c.pisa(m, x, y)) { x = o.x; y = o.y; } m.n--; m.pl.push([m.x, m.y - 2, x, y, 0]); pon('lanza', {pl: [Math.round(m.x), Math.round(m.y - 2), Math.round(x), Math.round(y)], n: m.n}); }
      return;
    }
    if (m.est === 'lanza') { if (e > n.lanza) { if (m.n > 0 && o) avisa('avisa', n.avisa, {izq: o.x < m.x ? 1 : 0}); else { m.afuera = now; pon('anda'); } } return; }
    if (m.est === 'silba') {
      if (!m.pego && e > n.silba) { m.pego = 1; for (const p of m.pl) p[4] = 2; pon('silba', {vuelven: 1}); m.desde = now - n.silba - 1; m.pego = 1; }
      if (m.pego && !m.pl.length) { m.n = n.platos; m.tiro = now + n.espera; pon('anda', {n: m.n}); }
      else if (e > 4000) { m.pl = []; }
      return;
    }
    if (m.est !== 'anda') pon('anda');
    if (m.n > 0) {
      if (!o) { ocio(m, now, n.vel * s, c); return; }
      if (now > (m.tiro || 0) && d < 190) { m.g0 = c.rnd() * Math.PI * 2; avisa('avisa', n.avisa, {izq: o.x < m.x ? 1 : 0}); return; }
      ronda(m, o, d, 85, 140, n.vel * s, c); return;
    }
    // sin platos: se pone del otro lado, para que al volver te crucen
    const p = o || {x: m.hx, y: m.hy}, cx = m.pl.reduce((v, q) => v + q[0] / m.pl.length, 0), cy = m.pl.reduce((v, q) => v + q[1] / m.pl.length, 0), g = Math.atan2(p.y - cy, p.x - cx), tx = p.x + Math.cos(g) * 62, ty = p.y + Math.sin(g) * 50;
    if (o && d < 40) huye(m, o, n.vel * 1.3 * s, c); else paso(m, tx, ty, n.vel * 1.3 * s, c);
    if (!m.pl.length) { m.n = n.platos; pon('anda', {n: m.n}); return; }
    if (now - (m.afuera || 0) > 1100 && (Math.hypot(tx - m.x, ty - m.y) < 12 || now - (m.afuera || 0) > n.dura * 0.6)) pon('silba', {izq: p.x < m.x ? 1 : 0});
  },
  // ---- la olla a presión: con la tapa puesta casi no le entra nada, pero cada golpe le sube la presión. Llena, suelta dos chorros
  // de vapor que giran (gira con ellos). Después queda destapada y vacía: ahí le entra el doble.
  p(m, o, d, a, e, now, s, n, c, out, pon, avisa, cortado, jug) {
    m.pr ??= 0;
    if (m.est === 'abierta') { if (e > n.abierta) { m.pr = 0; pon('anda', {pr: 0}); } return; }
    if (m.est === 'avisa') { if (e > n.avisa) { m.gi = c.rnd() < 0.5 ? 1 : -1; m.ang = (o ? a : m.pa || 0) + m.gi * Math.PI / 2 * -0.8; m.quemo = {}; pon('vapor', {ang: +m.ang.toFixed(3), gi: m.gi}); } return; }
    if (m.est === 'vapor') {
      const g = m.ang + m.gi * e / 1000 * n.giro, k = Math.min(1, e / 180) * n.largo, ca = Math.cos(g), sa = Math.sin(g);
      for (const p of jug) {
        if (c.tranquilo(p) || now < (m.quemo[p.id] || 0)) continue;
        const dx = p.x - m.x, dy = (p.y - m.y) / 0.8, l = dx * ca + dy * sa;
        if (Math.abs(l) > 7 && Math.abs(l) < k + 4 && Math.abs(dx * sa - dy * ca) < 7) { m.quemo[p.id] = now + 900; out.pega.push({p, dano: m.dano, de: {x: m.x, y: m.y}}); }
      }
      if (e > n.vapor) pon('abierta');
      return;
    }
    if (m.pr >= 1) { m.pa = a; pon('avisa', {}, n.avisa); return; }
    const antes = m.pr; m.pr = Math.max(0, Math.min(1, m.pr + (o && d < 34 ? 0.05 : -n.enfria) * s));
    if ((antes >= 0.5) !== (m.pr >= 0.5)) pon('anda', {pr: m.pr >= 0.5 ? 1 : 0});
    if (!o) { ocio(m, now, n.vel * s, c); return; }
    if (d > 14) paso(m, o.x, o.y, n.vel * (1 + m.pr * 0.7) * s, c);
    if (d < 16 && now > (m.toque || 0)) { m.toque = now + 1000; out.pega.push({p: o, dano: m.dano, de: {x: m.x, y: m.y}}); }
  },
};
function cuenta(m, now, n, c, pon) { m.dura = Math.round(n.cuenta[0] + c.rnd() * (n.cuenta[1] - n.cuenta[0])); m.ox = null; pon('cuenta', {dura: m.dura}); }
function sigue(m, now, n, c, pon) { m.n = (m.n || 0) + 1; if (m.n >= 3) { const g = c.rnd() * Math.PI * 2; m.px = m.hx + Math.cos(g) * 50; m.py = m.hy + Math.sin(g) * 36; pon('anda'); } else cuenta(m, now, n, c, pon); }
// la chispa recorre el reguero; lo que arde quema a quien lo pise (y a las bestias)
const arden = (m, now, n) => Math.floor((now - m.chispa) / 1000 * n.chispa / n.paso);
function quema(m, now, n, c, out, jug) {
  const pts = m.tr.length / 2, ya = Math.min(pts - 1, arden(m, now, n)), dura = Math.ceil(n.arde / 1000 * n.chispa / n.paso);
  for (let i = Math.max(0, ya - dura); i <= ya; i++) {
    const x = m.tr[i * 2], y = m.tr[i * 2 + 1];
    for (const p of jug) if (!m.quemo['p' + p.id] && !c.tranquilo(p) && Math.hypot(p.x - x, p.y - y) < 9) { m.quemo['p' + p.id] = 1; out.pega.push({p, dano: m.dano, de: {x, y}}); }
    for (const o of c.vecinas()) if (o !== m && !m.quemo[o.id] && Math.hypot(o.x - x, o.y - y) < 10) { m.quemo[o.id] = 1; out.bestias.push({o, frac: n.quema, por: m.sigue}); }
  }
  if (arden(m, now, n) > pts + dura) { m.tr = null; m.chispa = 0; }
}
// los platos vuelan a su sitio, giran en el piso y al silbido vuelven a la mano: cortan a quien esté en el camino
function platos(m, now, s, n, c, out, jug) {
  for (const p of m.pl) {
    if (p[4] === 0) { const l = Math.hypot(p[2] - p[0], p[3] - p[1]), q = n.vuela * s; if (l <= q) { p[0] = p[2]; p[1] = p[3]; p[4] = 1; } else { p[0] += (p[2] - p[0]) / l * q; p[1] += (p[3] - p[1]) / l * q; } }
    else if (p[4] === 2) { const l = Math.hypot(m.x - p[0], m.y - p[1]), q = n.vuelve * s; if (l <= q + 6) p[4] = 3; else { p[0] += (m.x - p[0]) / l * q; p[1] += (m.y - p[1]) / l * q; } }
    m.corta ??= {};
    for (const j of jug) if (!c.tranquilo(j) && now > (m.corta[j.id] || 0) && Math.hypot(j.x - p[0], (j.y - p[1]) * 1.2) < (p[4] === 1 ? 8 : 10)) { m.corta[j.id] = now + 700; out.pega.push({p: j, dano: m.dano, de: {x: p[0], y: p[1]}}); }
  }
  m.pl = m.pl.filter((p) => p[4] !== 3);
}

// El golpe que le entra (mano: lo dio alguien). Devuelve {dmg, est} (est: si cambió de estado por el golpe).
export function recibeBicho(m, dmg, now, mano = true) {
  const K = BICHO[m.k], n = NUM[K]; let est = null;
  const pon = (e, d = {}) => { m.est = e; m.desde = now; m.sono = 0; m.pego = 0; m.prep = 0; est = {e, ms: 0, d}; };
  if (K === 'J') { // tapado, el golpe se lo lleva el jarrón
    if (m.casa > 0 && m.est !== 'asoma' && m.est !== 'tira') {
      if (!mano || now - (m.toque || -1e9) < 160) return {dmg: 0, est}; m.toque = now; m.casa--;
      if (!m.casa) { m.aturde = Math.max(m.aturde || 0, now + 320); pon('corre', {casa: 0, rompe: 1}); } else { pon('quieto', {casa: m.casa, raja: 1}); m.desde = now - 381 - n.espera; }
      return {dmg: 0, est};
    }
  } else if (K === 'Y') { if (mano && (m.est === 'llora' || (m.est === 'grita' && !m.sono))) pon('susto'); }
  else if (K === 'B') { if (mano && m.est === 'siembra' && m.tr?.length >= 28) { m.prep = now + 200; m.est = 'prende'; m.desde = now - n.prende + 200; est = {e: 'prende', ms: 200, d: {tr: m.tr}}; } }
  else if (K === 'W') { if (m.est === 'cuenta') dmg *= n.espalda; }
  else if (K === 'p') {
    if (m.est === 'abierta') dmg *= n.abierto; else if (m.est === 'avisa' || m.est === 'vapor') dmg *= n.tapada;
    else { const antes = m.pr || 0; if (mano) m.pr = Math.min(1, antes + n.golpe); if ((antes >= 0.5) !== (m.pr >= 0.5)) est = {e: m.est, ms: 0, d: {pr: 1}}; dmg *= n.tapada; }
  }
  return {dmg, est};
}

// Balas de los bichos: avanzan en línea y pegan al primero que tocan. Devuelve [{b, p}] con los golpes de este paso.
export function pasoBalas(balas, jug, dt, tranquilo, pisa) {
  const golpes = [], s = dt / 1000;
  for (const b of balas) {
    const q = b.v * s, n = Math.max(1, Math.ceil(q / 4)), ca = Math.cos(b.a), sa = Math.sin(b.a);
    for (let i = 0; i < n && !b.fin; i++) {
      b.x += ca * q / n; b.y += sa * q / n; b.ido += q / n;
      if (b.ido > b.alcance || !pisa(b.x, b.y + 2)) { b.fin = 1; break; }
      const p = jug.find((j) => !tranquilo(j) && Math.hypot(j.x - b.x, j.y - 8 - b.y) < BALA_R);
      if (p) { b.fin = 1; golpes.push({b, p}); }
    }
  }
  return golpes;
}
