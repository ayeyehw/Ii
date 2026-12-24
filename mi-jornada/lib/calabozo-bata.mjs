// La segunda vuelta del Rey Huesardo. Lo pillaste en bata, por sacar a pasear a Fémur, su perro. Le tira un hueso y Fémur embiste a buscarlo,
// con el Rey colgado de la correa: si le pegas tú al hueso, cambia de rumbo y puede llevarse al Rey por delante. La correa tensa barre la sala
// hasta que lo enreda, el aullido bota piedras del techo y las pantuflas vuelven solas. A media vida se sube al perro y no se baja más que a la fuerza.
// Lo corre el anfitrión; el perro (can), el hueso (hue) y las pantuflas (pan) viajan en el objeto del jefe.
import {ayudas, barajar, aire, TAU} from './calabozo-ayudas.mjs';
import {VUELTAS} from './calabozo-vueltas.mjs';
export const BATA = {
  correa: 58, // largo de la correa cuando el perro lo arrastra
  busca: {aviso: 700, vuelo: 640, sale: 640, corre: 255, roe: 2200, manda: 112, atropella: 2900, veces: 6}, // manda: qué tan lejos sale el hueso cuando le pegas
  barre: {junta: 1000, aviso: 430, a: 152, b: 62, giro: 3.3, vueltas: 2.3, partes: [1.15, 1.65], corta: 0.16, frena: 460, enreda: 2300},
  pantufla: {aviso: 620, ida: 1500, ancho: 54, corto: 30, largo: 235, r: 8, tiros: [[0, 1], [520, -1], [1600, 1], [1600, -1]], tiros2: [[0, 1], [0, -1], [760, 1], [1520, 1], [1520, -1]]},
  aulla: {aviso: 760, cada: 440, anillos: 3},
  carrera: {aviso: 560, v: 345, pases: 3, ancho: 38, hueso: 185, frena: 150},
  brinco: {cada: 1260, alza: 340, cae: 880, veces: 2},
  ronda: {giro: 1.75, vueltas: 1.2, cada: 340},
  tumba: 2700, vuelo: 520, // cuánto queda sentado cuando el perro lo bota, y lo que tarda en caer
};
const CX = 192, CY = 132;
// El borde por donde corre Fémur alrededor de la sala: casi un rectángulo, para que la correa llegue a las esquinas. k: qué tan larga va
export function orilla(g, k = 1) { const {a, b} = BATA.barre, c = Math.cos(g), s = Math.sin(g), r = k / ((c / a) ** 4 + (s / b) ** 4) ** 0.25; return [CX + c * r, CY + s * r]; }
const anguloDe = (x, y) => Math.atan2((y - CY) / BATA.barre.b, (x - CX) / BATA.barre.a);
// Cuánto lleva girado a los `ms`: g (con signo), k (largo de la correa, que se va enrollando en él), viva (hace daño) y fin
export function vueltaDe(ms, f2) {
  const Q = BATA.barre, w = Q.giro * (f2 ? 1.1 : 1) / 1000, r = 450, P = (f2 ? Q.partes : [Q.vueltas]).map((v) => v * TAU); let t = ms, g = 0, s = 1;
  for (let i = 0; ; i++) {
    const T = P[i] / w + r / 2, ult = i === P.length - 1;
    if (t < T) { const x = w * (t < r ? t * t / (2 * r) : t - r / 2); return {g: g + s * x, k: ult ? Math.max(Q.corta, Math.min(1, (P[i] - x) / (0.8 * TAU))) : 1, viva: t > 200, sen: s}; }
    g += s * P[i]; t -= T; if (ult) return {g, k: Q.corta, viva: false, fin: true, sen: s};
    if (t < Q.frena) return {g, k: 1, viva: false, frena: true, sen: s}; t -= Q.frena; s = -s; // en la segunda fase frena y se devuelve
  }
}
// Dónde va una pantufla: sale por un lado, cruza donde estabas parado y regresa a él por el otro. null: todavía no, o ya volvió
export function panEn(p, clock) {
  const k = (clock - p.t0) / BATA.pantufla.ida; if (k < 0 || k > 1) return null;
  const u = Math.sin(Math.PI * k) * p.l, w = Math.sin(TAU * k) * BATA.pantufla.ancho * p.s, c = Math.cos(p.a), s = Math.sin(p.a); return [p.ox + c * u - s * w, p.oy + (s * u + c * w) * 0.9];
}
// Dónde va el hueso y a qué altura. libre: ya se le puede pegar
export function huesoEn(H, clock) { const k = Math.min(1, Math.max(0, (clock - H.t0) / H.dur)); return {x: H.ox + (H.x - H.ox) * k, y: H.oy + (H.y - H.oy) * k, z: aire(clock - H.t0, H.dur, H.manda ? 22 : 62) + (k ? 0 : 34), libre: !H.come && clock >= H.t0 + H.dur - 130, sale: clock >= H.t0}; }
// Le pegaste al hueso hacia `a`: sale volando y Fémur cambia de rumbo
export function mandarHueso(J, a) {
  const {j, clock} = J, H = j.hue, Q = BATA.busca; if (!H || j.muerto || !huesoEn(H, clock).libre || H.manda >= Q.veces) return false;
  const p = huesoEn(H, clock), x = J.limX(p.x + Math.cos(a) * Q.manda), y = J.limY(p.y + Math.sin(a) * Q.manda); Object.assign(H, {ox: p.x, oy: p.y, x, y, t0: clock, dur: 420, manda: H.manda + 1}); return true;
}

export function pensarBata(J, dt) {
  const {j, yo, clock} = J, {e, a, d, pasa, anda, cansado, cae, vuela, apunta} = ayudas(J, dt), p2 = !!j.f2, fu = j.hp < j.max / 4, B = BATA, V = VUELTAS.cripta;
  const c = j.can ||= {x: j.x - 44, y: j.y + 10, st: 'anda', t: clock, izq: 0};
  const can = (st) => { if (c.st !== st) { c.st = st; c.t = clock; } };
  const irCan = (x, y, v, st) => { const dx = x - c.x, dy = y - c.y, l = Math.hypot(dx, dy), k = l > 0.5 ? Math.min(1, v * dt / l) : 0; c.x += dx * k; c.y += dy * k; if (Math.abs(dx) > 3) c.izq = dx < 0 ? 1 : 0; c.va = l > 3 ? 1 : 0; can(st); return l <= v * dt + 2; };
  const suelta = () => { j.tira = 0; j.tensa = 0; j.hue = null; j.pan = []; }, baja = () => { if (!j.mont) return; j.mont = 0; j.r = V.r; c.x = j.x; c.y = j.y; };
  if (j.st === 'entra') { j.y = Math.min(96, j.y + dt * 30); irCan(j.x - 46, j.y + 14, 60, 'anda'); if (j.y >= 96) { j.entrando = false; pasa('piensa'); } return; }
  if (J.intro) { j.t = clock; irCan(j.x - 46, j.y + 14, 60, 'anda'); return; }
  if (j.st === 'cambia') { suelta(); if (c.st !== 'anda') can('anda'); if (e > (J.grupo ? 2900 : 1000)) pasa('silba'); return; } // en grupo el mundo no se congela mientras habla
  if (fu && !j.furia) { j.furia = 1; J.temblor(6); J.son('jrugido', 0.8, 1.5); }

  if (j.st === 'piensa') {
    if (j.mont) { j.izq = yo.x < j.x ? 1 : 0; anda((fu ? 84 : 64) * (d < 74 ? -0.7 : d > 112 ? 1 : 0)); anda(38 * Math.sin(clock / 700), a + Math.PI / 2); }
    else { anda((fu ? 36 : 26) * (d < 74 ? -0.7 : d > 100 ? 1 : 0)); anda(14 * Math.sin(clock / 900), a + Math.PI / 2); const w = a + Math.sin(clock / 800) * 0.8; irCan(J.limX(j.x + Math.cos(w) * 50), J.limY(j.y + Math.sin(w) * 40), 76, 'anda'); }
    if (e > (fu ? 360 : p2 ? 520 : 760)) { const st = barajar(j, p2 ? V.ataques2 : V.ataques, J.azar); if (p2 && !j.mont && st !== 'barre') { j.mazo.push(st); pasa('silba'); return; } pasa(st); j.dir = a; j.n++; }
    return;
  }
  if (j.abierto) { // mientras se repone: el perro termina de llegar al hueso, o se queda ahí
    const H = j.hue; if (H && !H.come) { if (irCan(H.x, H.y, B.busca.corre, 'corre') && clock >= H.t0 + H.dur) { H.come = clock; can('roe'); } }
    else if (j.st === 'tumbado' && !H && c.st !== 'mareo') { const s = c.x < j.x ? -1 : 1; if (e > 500) irCan(j.x + s * 40, j.y + 3, 60, 'anda'); if (!c.va) c.izq = s > 0 ? 1 : 0; } // va a ver cómo está
    if (e > j.dura) { suelta(); can('anda'); pasa(p2 ? 'silba' : 'piensa'); }
    return;
  }
  if (j.st === 'silba') { // chifla, Fémur viene y se le sube de un salto
    if (!j.hecho) { j.hecho = 1; J.son('estrella', 0.6, 1.9); }
    if (j.hecho === 1) { const llego = irCan(j.x, j.y + 1, 230, 'trota'); if (llego && e > 360) { j.hecho = 2; j.sal = clock; J.son('rodar', 0.5, 1.2); } return; }
    const q = clock - j.sal; c.x = j.x; c.y = j.y; j.z = aire(q, 420, 44); if (q >= 420) { j.mont = 1; j.r = 20; j.izq = c.izq; can('monta'); J.son('jrugido', 0.6, 1.6); J.vfx('aterriza', j.x, j.y, 0.5); J.temblor(3); pasa('piensa'); } return;
  }
  if (j.st === 'busca') {
    const Q = B.busca, H = j.hue;
    if (!j.hecho) { j.hecho = 1; const x = J.limX(yo.x), y = J.limY(yo.y); j.hue = {n: j.hueN = (j.hueN || 0) + 1, x, y, ox: j.x, oy: j.y, t0: clock + Q.aviso, dur: Q.vuelo, manda: 0}; J.marca({tipo: 'circulo', x, y, r: 15, dur: Q.aviso + Q.vuelo, dano: 1}); J.son('jcarga', 0.4, 1.5); return; }
    if (!H) { pasa('piensa'); return; }
    if (j.hecho === 1 && e >= Q.aviso) { j.hecho = 2; J.son('aflecha', 0.8, 0.6); }
    if (e < Q.aviso + Q.sale) { c.izq = H.x < c.x ? 1 : 0; return; }
    if (j.hecho === 2) { j.hecho = 3; J.son('jrugido', 0.55, 1.9); J.vfx('polvoC', c.x, c.y, 0.7); }
    const llega = irCan(H.x, H.y, Q.corre * (1 + 0.07 * H.manda) * (fu ? 1.15 : 1), 'corre'), dx = c.x - j.x, dy = c.y - j.y, l = Math.hypot(dx, dy);
    if (H.manda && !j.tira && l < 24) { cansado('tumbado', Q.atropella); J.son('jchoque'); J.son('jqueja', 0.8); J.temblor(7); J.vfx('aterriza', j.x, j.y, 0.8); J.flota('¡Fémur!', j.x, j.y - 66, '#ffd98a', true); return; } // se lo llevó por delante
    if (l > B.correa) { j.x += dx / l * (l - B.correa); j.y += dy / l * (l - B.correa); j.z = 7 + 3 * Math.sin(clock / 55); j.tira = 1; j.izq = c.izq; if (clock > (j.sigP || 0)) { j.sigP = clock + 130; J.vfx('polvoC', j.x, j.y, 0.35); } }
    else if (j.tira && l < B.correa - 14) { j.tira = 0; j.z = 0; }
    if (llega && clock >= H.t0 + H.dur) { H.come = clock; can('roe'); const t = j.tira; j.tira = 0; cansado('tumbado', Q.roe); if (t) { J.son('jchoque', 0.6); J.vfx('aterriza', j.x, j.y, 0.6); J.temblor(4); } }
    return;
  }
  if (j.st === 'barre') { // al centro, con la correa sobre la cabeza, y Fémur corre por la orilla
    const Q = B.barre;
    if (!j.hecho) { j.hecho = 1; if (j.mont) { baja(); j.x += c.izq ? 16 : -16; } j.giro = J.azar() < 0.5 ? 1 : -1; j.g0 = anguloDe(c.x, c.y); J.son('g-alarma', 0.35, 1.2); }
    if (e < Q.junta) {
      const dx = CX - j.x, dy = CY - j.y, l = Math.hypot(dx, dy); if (l > 1) { const k = Math.min(1, 190 * dt / l); j.x += dx * k; j.y += dy * k; }
      const [x, y] = orilla(j.g0); j.izq = c.x < j.x ? 1 : 0; if (irCan(x, y, 230, 'trota')) c.izq = x > CX ? 1 : 0; // ya en su sitio, mira al Rey j.tensa = e > Q.junta - Q.aviso ? 1 : 0; return;
    }
    const r = vueltaDe(e - Q.junta, p2), g = j.g0 + j.giro * r.g, [x, y] = orilla(g, r.k); j.x = CX; j.y = CY; j.izq = c.x < j.x ? 1 : 0; // siempre de cara al perro, con los talones clavados
    if (r.frena) { if (c.st !== 'frena') { J.son('jchoque', 0.4, 1.5); J.vfx('polvoC', c.x, c.y, 0.8); } can('frena'); j.tensa = 1; }
    else { const mx = x - c.x, my = y - c.y; if (Math.hypot(mx, my) > 0.2) { c.g = Math.round(Math.atan2(my, mx) * 100) / 100; c.izq = mx < 0 ? 1 : 0; } c.x = x; c.y = y; can('cola'); j.tensa = r.viva ? 2 : 1; if (clock > (j.sigP || 0)) { j.sigP = clock + 170; J.son('jpisa', 0.16, 2.1); J.vfx('polvoC', c.x, c.y, 0.3); } }
    if (r.fin) { suelta(); c.x += c.x < j.x ? -22 : 22; cansado('enredo', Q.enreda); can('mareo'); J.son('jqueja', 0.8); J.son('jchoque', 0.5); J.temblor(5); }
    return;
  }
  if (j.st === 'pantufla') {
    const Q = B.pantufla, T = fu ? Q.tiros2 : Q.tiros; j.pan ||= []; // la punta de la vuelta cae donde estás parado: ahí se cruzan
    while (j.hecho < T.length && e >= Q.aviso + T[j.hecho][0]) { const s = T[j.hecho][1]; j.hecho++; j.pan.push({n: j.panN = (j.panN || 0) + 1, t0: clock, ox: j.x, oy: j.y, a, s, l: Math.max(Q.corto, Math.min(Q.largo, d + 10))}); j.lanzo = clock; J.son('jgolpe', 0.55, 1.4); }
    j.pan = j.pan.filter((p) => clock - p.t0 < Q.ida); const u = j.pan.at(-1), q = u && panEn(u, clock); if (q) irCan(J.limX(q[0]), J.limY(q[1]), 105, 'trota'); else c.va = 0; // Fémur la persigue, de puro contento
    if (j.hecho >= T.length && !j.pan.length) { can('anda'); J.son('corte1', 0.5); pasa('piensa'); } return;
  }
  if (j.st === 'aulla') { // el eco bota piedras del techo
    const Q = B.aulla; can('aulla'); c.va = 0; j.izq = c.x < j.x ? 1 : 0; // le tira de la correa para que se calle
    if (!j.hecho) { j.hecho = 1; c.izq = yo.x < c.x ? 1 : 0; J.son('zgru', 0.8, 1.7); }
    while (j.hecho <= Q.anillos && e >= Q.aviso + (j.hecho - 1) * Q.cada) {
      j.hecho++; J.onda(c.x, c.y, 0); J.temblor(3); J.son('jrugido', 0.7, 1.75); if (j.hecho === 2) J.flota('¡Shhh! ¡Los vecinos!', j.x, j.y - 66, '#e6d9ff', true);
      for (let i = 0; i < 3; i++) { const g = J.azar() * TAU, l = i ? 30 + J.azar() * 46 : 0; J.marca({tipo: 'roca', x: J.limX(yo.x + Math.cos(g) * l), y: J.limY(yo.y + Math.sin(g) * l), r: 12, dur: 900, dano: 1}); }
    }
    if (e > Q.aviso + Q.anillos * Q.cada + 620) { can('anda'); pasa('piensa'); } return;
  }
  // ---------- montado ----------
  if (j.st === 'carrera') { // cruza la sala de lado a lado, a tu altura. En la última, Fémur frena en seco y él sigue de largo
    const Q = B.carrera, N = Q.pases + (fu ? 1 : 0), sub = (s) => { j.sub = s; j.subT = clock; };
    if (!j.hecho) { j.hecho = 1; j.pase = 0; j.lado = j.x < CX ? -1 : 1; sub('va'); }
    const q = clock - j.subT, ult = j.pase === N - 1; j.izq = j.lado > 0 ? 1 : 0;
    if (j.sub === 'va') { const x = CX + j.lado * 144, y = J.limY(yo.y), dx = x - j.x, dy = y - j.y, l = Math.hypot(dx, dy), k = l > 1 ? Math.min(1, 250 * dt / l) : 1; j.x += dx * k; j.y += dy * k; if (l < 6 || q > 950) { j.fila = j.y; sub('avisa'); J.marca({tipo: 'carril', x: CX, y: j.fila, r: Q.ancho / 2, dur: Q.aviso * (fu ? 0.8 : 1), sinDano: true, lado: -j.lado}); J.son('jcarga', 0.6, 1.2); } return; }
    if (j.sub === 'avisa') { if (q >= Q.aviso * (fu ? 0.8 : 1)) { j.sx = j.x; sub('corre'); J.son('jrugido', 0.5, 1.7); } return; }
    j.x += -j.lado * Q.v * (fu ? 1.1 : 1) * dt; const rec = Math.abs(j.x - j.sx); j.z = Math.abs(Math.sin(clock / 90)) * 4;
    if (clock > (j.sigB || 0)) { j.sigB = clock + Q.hueso; J.vfx('polvoC', j.x + j.lado * 20, j.y, 0.5); for (const s of [-1, 1]) J.bala(j.x, j.y - 10, s * Math.PI / 2 + (J.azar() - 0.5) * 0.5, 92, 'hueso', {gira: 9, vida: 1900}); }
    if (ult && rec > Q.frena) { const s = -j.lado; baja(); c.izq = j.izq; can('frena'); j.ox = j.x; j.oy = j.y; j.dx = J.limX(j.x + s * 92); j.dy = j.y; pasa('bota'); J.son('jchoque', 0.5, 1.4); J.vfx('polvoC', c.x + s * 26, c.y, 0.9); return; }
    if (rec > 286) { j.pase++; j.lado = -j.lado; j.z = 0; sub('va'); J.temblor(2); } return;
  }
  if (j.st === 'bota') { vuela(0, B.vuelo, 38); if (e >= B.vuelo) { cansado('tumbado', B.tumba); J.son('jchoque'); J.son('jqueja', 0.8); J.temblor(7); J.vfx('aterriza', j.x, j.y, 0.8); } return; }
  if (j.st === 'brinco') { // salta y te cae encima, dos veces
    const Q = B.brinco, N = Q.veces + (fu ? 1 : 0), i = Math.floor(e / Q.cada), q = e % Q.cada;
    if (i >= N) { if (e > N * Q.cada + 360) pasa('piensa'); return; }
    if (j.hecho === i * 2) { j.hecho++; apunta(210, Q.cae, true); j.izq = j.dx < j.x ? 1 : 0; J.son('jcarga', 0.5, 1.2); }
    if (j.hecho === i * 2 + 1) { vuela(i * Q.cada + Q.alza, Q.cae - Q.alza, 54); if (q >= Q.cae) { j.hecho++; j.z = 0; cae(32, 1); const g = J.azar() * TAU; for (let k = 0; k < 6; k++) J.bala(j.x, j.y - 6, g + k / 6 * TAU, 100, 'hueso', {gira: 9}); } }
    return;
  }
  if (j.st === 'ronda') { // galopa por la orilla y te tira huesos desde todos lados
    const Q = B.ronda;
    if (!j.hecho) { j.hecho = 1; j.g0 = anguloDe(j.x, j.y); j.giro = J.azar() < 0.5 ? 1 : -1; j.subT = 0; }
    if (!j.subT) { const [x, y] = orilla(j.g0, 0.93), dx = x - j.x, dy = y - j.y, l = Math.hypot(dx, dy), k = l > 1 ? Math.min(1, 240 * dt / l) : 1; j.x += dx * k; j.y += dy * k; if (l < 6) j.subT = clock; j.izq = dx < 0 ? 1 : 0; return; }
    const q = clock - j.subT, g = Q.giro * (fu ? 1.15 : 1) * q / 1000, [x, y] = orilla(j.g0 + j.giro * g, 0.93); if (Math.abs(x - j.x) > 0.3) j.izq = x < j.x ? 1 : 0; j.x = x; j.y = y; j.z = Math.abs(Math.sin(clock / 95)) * 4;
    if (clock > (j.sigB || 0)) { j.sigB = clock + Q.cada; J.son('aflecha', 0.45); const n = j.tN = (j.tN || 0) + 1, k = n % 3 ? 1 : 3; for (let i = 0; i < k; i++) J.bala(j.x, j.y - 30, a + (i - (k - 1) / 2) * 0.34, 122, 'hueso', {gira: 9}); }
    if (g > Q.vueltas * TAU) pasa('piensa'); return;
  }
  pasa('piensa');
}

// ---------- cómo se ven ----------
export function cuadroBata(j, clock) { // [animación, cuadro] del Rey
  const e = clock - j.t, v = (ms, n = 6) => Math.floor(clock / ms) % n;
  if (j.muerto) return ['muere', Math.min(5, Math.floor((clock - j.muerto) / 170))];
  if (j.mont) return ['monta', j.st === 'brinco' ? ((e % BATA.brinco.cada) < BATA.brinco.alza ? 2 : (e % BATA.brinco.cada) < BATA.brinco.cae ? 0 : 3) : j.st === 'piensa' || j.sub === 'avisa' ? v(105) : v(68)];
  if (j.tira || j.st === 'bota') return ['vuela', v(70)];
  switch (j.st) {
    case 'cambia': return ['salta', Math.min(4, Math.floor(e / 120))];
    case 'silba': return j.hecho > 1 ? ['salta', 1 + v(90, 3)] : ['lanza', 0];
    case 'busca': return ['lanza', e < 300 ? 0 : e < 520 ? 1 : e < BATA.busca.aviso ? 2 : e < BATA.busca.aviso + 170 ? 3 : e < BATA.busca.aviso + 340 ? 4 : 5];
    case 'barre': case 'aulla': return ['correa', v(j.st === 'barre' ? 80 : 150)];
    case 'enredo': return ['enredo', v(105)];
    case 'tumbado': return ['tumbado', v(135)];
    case 'pantufla': { const q = clock - (j.lanzo || -1e9), Q = BATA.pantufla; return e < Q.aviso ? ['lanza', e < 260 ? 0 : e < 460 ? 1 : 2] : q < 130 ? ['lanza', 3] : q < 260 ? ['lanza', 4] : ['descalzo', v(105)]; }
  }
  return j.hurt && clock - j.hurt < 100 && !j.entrando ? ['muere', 0] : ['quieta', v(125)];
}
export const FILAS_CAN = ['anda', 'corre', 'roe', 'aulla', 'cola', 'mareo', 'frena'];
export function cuadroCan(c, clock) { // [animación, cuadro, espejo] de Fémur
  const e = clock - c.t, v = (ms, n = 6) => Math.floor(clock / ms) % n;
  if (c.st === 'cola') return ['cola', ((Math.round((c.g || 0) / (TAU / 6)) % 6) + 6) % 6, 0]; // seis miradas: según hacia dónde corre
  if (c.st === 'corre') return ['corre', v(62), c.izq]; if (c.st === 'trota') return c.va ? ['corre', v(85), c.izq] : ['anda', v(180, 2) * 3, c.izq];
  if (c.st === 'roe') return ['roe', v(140), c.izq]; if (c.st === 'mareo') return ['mareo', v(125), c.izq]; if (c.st === 'frena') return ['frena', Math.min(5, Math.floor(e / 85)), c.izq];
  if (c.st === 'aulla') return ['aulla', e < 660 ? Math.min(2, Math.floor(e / 220)) : 3 + v(110, 3), c.izq];
  return ['anda', c.va ? v(105) : v(260, 2) * 3, c.izq];
}
export const PEGA_CAN = {corre: 1, cola: 1}; // cuando va corriendo, atropella
