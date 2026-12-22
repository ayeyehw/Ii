// Cuatro enemigos del calabozo: M monaguillo con campana, V vitral roto (Catedral), S sepulturero y H mano de tumba (Cripta).
// Aquí van sus números, cómo piensan y cómo se dibujan. El calabozo presta lo demás (choques, sonidos, daño) en J.
export const NUEVOS = {
  M: {hp: 5, vel: 30, r: 6, dano: 0},               // no ataca: su campana apura a los demás; si te acercas se asusta
  V: {hp: 10, vel: 27, r: 7, dano: 1},              // devuelve los disparos de frente y pincha con la lanza
  S: {hp: 11, vel: 26, r: 7, dano: 1},              // cava, viaja bajo tierra y sale donde estabas
  H: {hp: 5, vel: 0, r: 6, dano: 0.5, fijo: true},  // escondida en su montón: agarra las piernas un segundo
};
// hoja calabozo/enemigos.png: cuadros de 56×44 con los pies en (28, 35), mirando a la derecha; [fila, cuadros]
const W = 56, H = 44, PX = 28, PY = 35;
export const FILAS = {
  M: {quieto: [0, 6], anda: [1, 6], toca: [2, 6], susto: [3, 5], muere: [4, 6]},
  V: {quieto: [5, 6], anda: [6, 6], refleja: [7, 5], golpe: [8, 6], muere: [9, 6]},
  S: {quieto: [10, 6], anda: [11, 6], cava: [12, 6], monton: [13, 6], avisa: [14, 4], salta: [15, 6], muere: [16, 6]},
  H: {oculto: [17, 6], sale: [18, 5], espera: [19, 6], agarra: [20, 6], muere: [21, 6]},
};
export const MS = {toca: 950, susto: 1400, golpe: 900, lanza: 430, cava: 650, avisa: 680, salta: 700, palada: 640, sale: 320, agarra: 1000, espera: 1700, prisa: 4000, muere: 600};
export const PRISA = 1.45; // cuánto más rápido caminan los que oyeron la campana

const pasa = (m, st, t) => { m.st = st; m.t = t; m.pego = 0; m.sono = 0; };
const camina = (J, m, o, v, dt) => { const r = J.rumbo(m, o, Math.atan2(o.y - m.y, o.x - m.x)); m.x += Math.cos(r) * v * dt; m.y += Math.sin(r) * v * dt; m.mueve = true; };

function monaguillo(J, m, dt, d, a) {
  const t = J.clock(), e = t - m.t; m.mueve = false;
  if (m.st === 'susto') { if (e > MS.susto) { pasa(m, 'anda', t); m.susT = t + 2400; } J.chocar(m, m.r); return; }
  if (d < 42 && t > (m.susT || 0)) { pasa(m, 'susto', t); m.izq = J.yo().x < m.x; J.son('e-m-susto', 0.7); return; } // deja de tocar y abraza la campana
  if (m.st === 'toca') {
    if (!m.sono && e > 160) { m.sono = 1; m.campT = t; J.son('e-m-toca', 0.5); for (const o of J.ene()) if (o !== m && !o.muerto && o.k !== 'M') o.prisaT = t + MS.prisa; }
    if (e > MS.toca) { pasa(m, 'anda', t); m.tiro = t + 2300; }
    return;
  }
  const otros = J.ene().some((o) => !o.muerto && o.k !== 'M');
  if (otros && d > 60 && t > m.tiro) { pasa(m, 'toca', t); m.izq = J.yo().x < m.x; return; }
  if (d < 105) { // se aleja; si lo acorralas, se escurre por el costado
    const x0 = m.x, y0 = m.y, v = NUEVOS.M.vel * dt; m.x -= Math.cos(a) * v; m.y -= Math.sin(a) * v; J.chocar(m, m.r); m.mueve = true;
    if (Math.hypot(m.x - x0, m.y - y0) < v * 0.4) { const g = a + Math.PI / 2 * (m.fase % 2 < 1 ? 1 : -1); m.x += Math.cos(g) * v; m.y += Math.sin(g) * v; }
    m.izq = Math.cos(a) > 0;
  } else { if (d > 190) camina(J, m, J.yo(), NUEVOS.M.vel, dt); m.izq = J.yo().x < m.x; }
  J.chocar(m, m.r);
}

// de frente (la bala viene contra el escudo) y sin estar atacando, el disparo rebota. a: hacia dónde va la bala
export const devuelve = (m, a) => m.k === 'V' && m.st !== 'golpe' && Math.cos(a) * (m.izq ? 1 : -1) > 0.35;
function vitral(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(), dx = yo.x - m.x, dy = yo.y - m.y; m.mueve = false;
  m.izq ??= dx < 0; // nace mirándote
  if (m.st === 'golpe') {
    if (!m.sono && e > MS.lanza - 130) { m.sono = 1; J.son('e-v-lanza', 0.55); }
    const f = dx * (m.izq ? -1 : 1); if (!m.pego && e > MS.lanza && e < MS.lanza + 240 && f > -5 && f < 30 && Math.abs(dy) < 13) { m.pego = 1; J.herirme(NUEVOS.V.dano, m); }
    if (e > MS.golpe) { pasa(m, 'anda', t); m.golT = t + 900; } J.chocar(m, m.r); return;
  }
  if ((dx < 0) !== !!m.izq) { m.gira ??= t; if (t - m.gira > 650) { m.izq = dx < 0; m.gira = null; } } else m.gira = null; // le cuesta darse vuelta: se le puede ganar la espalda
  if (m.gira == null && Math.abs(dx) < 32 && Math.abs(dy) < 11 && t > (m.golT || 0)) { pasa(m, 'golpe', t); return; }
  const lado = {x: yo.x + (dx < 0 ? 20 : -20), y: yo.y}; if (Math.hypot(lado.x - m.x, lado.y - m.y) > 5) camina(J, m, d > 60 ? yo : lado, NUEVOS.V.vel, dt);
  J.chocar(m, m.r);
}

function sepulturero(J, m, dt, d) {
  const t = J.clock(), e = t - m.t, yo = J.yo(); m.mueve = false;
  if (m.st === 'cava') { if (e > MS.cava) { pasa(m, 'monton', t); m.bajo = 1; } return; }
  if (m.st === 'monton') { // bajo tierra va hacia ti; se ve la punta de la pala
    if (d > 12) camina(J, m, yo, 112, dt); J.chocar(m, 5); m.izq = yo.x < m.x;
    if (t > (m.ruido || 0)) { m.ruido = t + 850; J.son('e-s-tiembla', 0.3); }
    if (d < 14 || e > 2800) { if (d < 40) { m.x = yo.x; m.y = yo.y; } pasa(m, 'avisa', t); J.marca(m.x, m.y, 18, MS.avisa); J.son('e-s-tiembla', 0.75); }
    return;
  }
  if (m.st === 'avisa') { J.temblor(1); if (e > MS.avisa) { pasa(m, 'salta', t); m.bajo = 0; J.temblor(3); J.son('e-s-sale', 0.8); J.polvo(m.x, m.y); if (d < 18) J.herirme(NUEVOS.S.dano, m); m.izq = yo.x < m.x; } return; }
  if (m.st === 'salta') { if (e > MS.salta) { pasa(m, 'anda', t); m.cavaT = t + 2600; } J.chocar(m, m.r); return; }
  if (m.st === 'palada') { if (!m.pego && e > 380) { m.pego = 1; J.son('e-v-lanza', 0.35, 0.7); if (d < 26) J.herirme(NUEVOS.S.dano, m); } if (e > MS.palada) { pasa(m, 'anda', t); m.palT = t + 1300; } J.chocar(m, m.r); return; }
  m.cavaT ??= t + 700; m.izq = yo.x < m.x;
  if (t > m.cavaT) { pasa(m, 'cava', t); J.son('e-s-cava', 0.6); J.polvo(m.x, m.y, 0.6); return; }
  if (d < 21 && t > (m.palT || 0)) { pasa(m, 'palada', t); return; }
  if (d > 17) camina(J, m, yo, NUEVOS.S.vel, dt); J.chocar(m, m.r);
}

function mano(J, m, dt, d) { // no se mueve de su montón
  const t = J.clock(), e = t - m.t; m.x0 ??= m.x; m.y0 ??= m.y; m.x = m.x0; m.y = m.y0; m.mueve = false; m.izq = J.yo().x < m.x;
  const sola = !J.faltan() && !J.ene().some((o) => !o.muerto && o.k !== 'H'); // cuando ya no queda nadie más sale igual: la sala siempre se puede terminar
  if (m.st === 'anda') { pasa(m, 'oculto', t); return; }
  if (m.st === 'oculto') { if ((d < 20 && t > (m.cd || 0)) || (sola && e > 600)) { pasa(m, 'sale', t); J.son('e-h-sale', 0.7); J.polvo(m.x, m.y, 0.5); } return; }
  if (m.st === 'agarra') { if (e > MS.agarra || (e > 120 && d > 24)) { pasa(m, 'espera', t); m.cd = t + 2200; } return; } // rodaste: te solté
  if (m.st === 'sale' && e < MS.sale) return;
  if (d < 21 && t > (m.cd || 0)) { pasa(m, 'agarra', t); J.herirme(NUEVOS.H.dano, m, undefined, false, 'agarra'); return; }
  if (m.st === 'sale') { pasa(m, 'espera', t); return; }
  if (!sola && e > MS.espera) { pasa(m, 'oculto', t); m.cd = Math.max(m.cd || 0, t + 900); }
}
const IA = {M: monaguillo, V: vitral, S: sepulturero, H: mano};
export const pensar = (J, m, dt, d, a) => IA[m.k](J, m, dt, d, a);

// ---------- dibujo ----------
const de = (e, ms, n) => Math.max(0, Math.min(n - 1, Math.floor(e / ms * n)));
export function cuadro(m, t) { // [animación, cuadro]
  const e = t - m.t, F = FILAS[m.k], g = (ms, n) => Math.floor((t + (m.fase || 0)) / ms) % n;
  if (m.muerto) return ['muere', de(t - m.muerto, MS.muere, 6)];
  if (m.k === 'V' && m.refT && t - m.refT < 260) return ['refleja', de(t - m.refT, 260, 5)];
  switch (m.st) {
    case 'toca': return ['toca', de(e, MS.toca, 6)];
    case 'susto': return ['susto', e < 400 ? de(e, 400, 4) : 3 + g(110, 2)];
    case 'golpe': return ['golpe', e < MS.lanza ? de(e, MS.lanza, 3) : 3 + de(e - MS.lanza, MS.golpe - MS.lanza, 3)];
    case 'cava': return ['cava', de(e, MS.cava, 6)];
    case 'monton': return ['monton', g(80, 6)];
    case 'avisa': return ['avisa', g(70, 4)];
    case 'salta': return ['salta', de(e, 420, 6)];
    case 'palada': return ['salta', e < 380 ? 1 + de(e, 380, 2) : 3 + de(e - 380, 260, 3)];
    case 'oculto': return ['oculto', g(260, 6)];
    case 'sale': if (m.k === 'H') return ['sale', de(e, MS.sale, 5)]; break;
    case 'agarra': return ['agarra', e < 260 ? de(e, 260, 3) : 3 + g(130, 3)];
    case 'espera': return ['espera', g(130, 6)];
  }
  if (m.k === 'H') return ['oculto', 0];
  return m.mueve && F.anda ? ['anda', g(110, 6)] : ['quieto', g(170, 6)];
}
function pega(ctx, img, m, an, f) {
  const [fila] = FILAS[m.k][an]; ctx.save(); ctx.translate(Math.round(m.x), Math.round(m.y)); if (m.izq) ctx.scale(-1, 1);
  ctx.drawImage(img, f * W, fila * H, W, H, -PX, -PY, W, H); ctx.restore();
}
export function dibujarNuevo(ctx, img, m, t, blanco) {
  if (!img) return; const [an, f] = cuadro(m, t); ctx.save();
  if (m.naciendo && m.k !== 'H') ctx.globalAlpha = Math.max(0, Math.min(1, (t - m.naciendo) / 450));
  pega(ctx, img, m, an, f);
  if (!m.muerto && m.hurt && t - m.hurt < 70) { ctx.globalAlpha = 0.9; pega(ctx, blanco(img), m, an, f); }
  if (!m.muerto && m.campT && t - m.campT < 1000) { // aros dorados desde la campana
    const x = Math.round(m.x + (m.izq ? -11 : 11)), y = Math.round(m.y - 17); ctx.lineWidth = 1; ctx.strokeStyle = '#ffd660';
    for (let i = 0; i < 3; i++) { const k = (t - m.campT - i * 170) / 620; if (k <= 0 || k >= 1) continue; ctx.globalAlpha = (1 - k) * 0.9; ctx.beginPath(); ctx.ellipse(x, y, 4 + k * 26, 3 + k * 16, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
}
export function dibujarQueda(ctx, img, q, t) { if (img && t >= q.t0) pega(ctx, img, q, 'muere', 5); } // túnica y campana, vidrios, pala o huesos: se quedan en el piso
export function dibujarPrisa(ctx, m, t) { // el que oyó la campana: dos rayitas doradas detrás y chispas a los pies
  const s = m.izq ? 1 : -1, k = Math.floor(t / 90) % 3; ctx.fillStyle = '#ffd660';
  for (let i = 0; i < 2; i++) ctx.fillRect(Math.round(m.x + s * (9 + k) - (s < 0 ? 4 : 0)), Math.round(m.y - 6 - i * 6), 4 - k, 1);
  ctx.fillStyle = '#fff3a6'; ctx.fillRect(Math.round(m.x + Math.sin(t / 130 + (m.fase || 0)) * 7), Math.round(m.y - 1 - (t / 60) % 5), 1, 1);
}
