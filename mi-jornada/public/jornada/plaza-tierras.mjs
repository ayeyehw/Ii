// Las Tierras Calladas: el mundo abierto alrededor de La Plaza. La Plaza es la ciudad segura del centro
// (se entra por el portón de las Afueras) y alrededor hay zonas que suben de peligro hacia los bordes.
// Datos y reglas puras: el servidor las usa para poner monstruos, recursos y viajes; el navegador, para dibujar.
// Todo sale de una semilla fija: el mismo mapa en el servidor y en el teléfono.
export const TW = 2400, TH = 1600, CX = 1200, CY = 820;

// ---------- zonas ----------
// tier 0 no muerde; 1 pica; 2 duele; 3 es para ir con ganas (o con amigos).
export const ZONAS = {
  afueras: {nombre: 'Las Afueras', sub: 'Aquí no muerde nada. Casi nada.', tier: 0, pasto: 'claro', color: '#9fc46a'},
  pradera: {nombre: 'Pradera de los Susurros', sub: 'El pasto habla bajito. No le contestes.', tier: 1, pasto: 'prado', color: '#c4d36a'},
  bruma: {nombre: 'Bosque de Bruma', sub: 'Los árboles recuerdan a quien pasa.', tier: 2, pasto: 'bruma', color: '#6f7fc4', maz: 'catedral'},
  quemada: {nombre: 'Tierra Quemada', sub: 'Algo sigue ardiendo bajo la ceniza.', tier: 2, pasto: 'ceniza', color: '#c46a4f', maz: 'infierno'},
  ruinas: {nombre: 'Ruinas Hundidas', sub: 'Un reino entero, tragado de un bostezo.', tier: 2, pasto: 'ruinas', color: '#a8a48a', maz: 'fortaleza'},
  cementerio: {nombre: 'Cementerio de los Faroles', sub: 'Cada farol es alguien que no volvió.', tier: 2, pasto: 'tumba', color: '#6fa89a', maz: 'cripta'},
};
const LADO = [['bruma', -Math.PI, -Math.PI / 2], ['quemada', -Math.PI / 2, 0], ['ruinas', 0, Math.PI / 2], ['cementerio', Math.PI / 2, Math.PI]];
// distancia "de mapa": el mundo es más ancho que alto, así que los anillos son elipses
export const lejania = (x, y) => Math.hypot(x - CX, (y - CY) / 0.72);
export const R_AFUERAS = 220, R_PRADERA = 520, R_HONDO = 860;
// Zona de un punto y su peligro real (las zonas de los bordes suben a 3 lejos del centro).
// Los bordes entre zonas ondulan (con senos fijos), para que no se vean reglas.
const onda = (a, d) => 1 + 0.13 * Math.sin(a * 3 + 0.7) + 0.07 * Math.sin(a * 7 + 2.1) + 0.04 * Math.sin(d / 60);
export function zonaDe(x, y) {
  const d = lejania(x, y), a0 = Math.atan2(y - CY, x - CX), w = onda(a0, d);
  if (d < R_AFUERAS) return {k: 'afueras', tier: 0, d};
  if (d < R_PRADERA * w) return {k: 'pradera', tier: 1, d};
  let a = a0 + 0.32 * Math.sin(d / 110 + 0.5) + 0.16 * Math.sin(d / 47 + 1.9);
  if (a < -Math.PI) a += Math.PI * 2; if (a >= Math.PI) a -= Math.PI * 2;
  const k = (LADO.find(([, b0, b1]) => a >= b0 && a < b1) || LADO[0])[0];
  return {k, tier: d < R_HONDO * w ? 2 : 3, d};
}
// Pozas de las Ruinas: elipses con la orilla ondulada. enc > 0 achica la poza (para dejar la orilla caminable).
export function enPoza(P, x, y, enc = 0) {
  const dx = (x - P.x) / Math.max(1, P.rx - enc), dy = (y - P.y) / Math.max(1, P.ry - enc * 0.7), a = Math.atan2(dy, dx);
  return dx * dx + dy * dy < 1 + 0.1 * Math.sin(a * 3 + P.s) + 0.06 * Math.sin(a * 5 + P.s * 2);
}
export const zonaSegura = (x, y) => lejania(x, y) < R_AFUERAS - 20;

// ---------- azar con semilla ----------
function azar(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const enAnillo = (ang, d) => [Math.round(CX + Math.cos(ang) * d), Math.round(CY + Math.sin(ang) * d * 0.72)];

// ---------- lugares ----------
// Entradas a las mazmorras: una en el fondo de cada zona del borde.
export const DUNGEONS = LADO.map(([k, a0, a1]) => { const [x, y] = enAnillo((a0 + a1) / 2, 1000); return {zona: k, maz: ZONAS[k].maz, x, y}; });
// Obeliscos de viaje: el de las Afueras y uno por zona del borde.
export const OBELISCOS = [{id: 0, zona: 'afueras', nombre: 'Obelisco de las Afueras', x: CX + 120, y: CY + 40},
  ...LADO.map(([k, a0, a1], i) => { const [x, y] = enAnillo((a0 + a1) / 2 + 0.28, 700); return {id: i + 1, zona: k, nombre: 'Obelisco ' + ['de la Bruma', 'de la Ceniza', 'de las Ruinas', 'de los Faroles'][i], x, y}; })];
// Santuarios: piedras viejas que todavía escuchan. Dan una bendición por un rato.
export const SANTUARIOS = [
  {id: 0, x: CX, y: CY - 300, bend: 'filo'},
  {id: 1, x: CX - 410, y: CY + 150, bend: 'piel'},
  {id: 2, x: CX + 410, y: CY + 150, bend: 'prisa'},
];
export const BENDICIONES_MUNDO = {
  filo: {nombre: 'Filo de la Piedra', txt: 'Tus golpes pesan más.', dano: 1.3, ms: 180000, color: '#ff9b6b'},
  piel: {nombre: 'Piel de Musgo', txt: 'Lo que te pega, pega menos.', defensa: 0.7, ms: 180000, color: '#9be7a0'},
  prisa: {nombre: 'Prisa del Viento', txt: 'Ruedas antes y caminas ligero.', vel: 1.15, ms: 180000, color: '#8fd3ff'},
};
export const SANTUARIO_ESPERA = 300000; // una vez cada cinco minutos por persona

// Fragmentos de historia: piedras con letras que alguien dejó. Ocho en todo el mundo.
export const FRAGMENTOS = [
  {zona: 'pradera', txt: 'Día 1. La Plaza tiene fuente, bancas y gente amable. Afuera, el pasto me dijo mi nombre. Yo no se lo había dicho.'},
  {zona: 'pradera', txt: 'Si escuchas risas en la pradera, no te des vuelta. Las risas son de los que se dieron vuelta.'},
  {zona: 'bruma', txt: 'Los árboles se mueven cuando no los miras. Yo los miré toda la noche. Ahora me toca dormir.'},
  {zona: 'bruma', txt: 'La catedral no estaba aquí ayer. O yo no estaba aquí ayer. Ya no sé cuál de los dos llegó tarde.'},
  {zona: 'quemada', txt: 'Encontré brasas que no queman y cenizas que sí. Me guardé una. Me está mirando desde el bolsillo.'},
  {zona: 'ruinas', txt: 'Este reino tenía un rey que nunca dormía. Un día bostezó. Fin del reino.'},
  {zona: 'cementerio', txt: 'Prendí un farol por cada amigo que perdí. Me quedan dos fósforos y un farol que se prende solo.'},
  {zona: 'cementerio', txt: 'Bajo la cripta hay un rey de huesos que todavía cobra impuestos. Págale en monedas, no en dedos.'},
].map((f, i) => ({...f, id: i}));

// Recursos: árboles (madera), rocas (mineral), hierbas y cristales. Vuelven a crecer con el tiempo.
export const RECURSOS = {
  recArbol: {nombre: 'Árbol viejo', hp: 4, suelta: 'madera', n: [1, 2], vuelve: 60000, golpe: 'madera'},
  recRoca: {nombre: 'Veta de hierro', hp: 5, suelta: 'mineral', n: [1, 2], vuelve: 75000, golpe: 'piedra'},
  recHierba: {nombre: 'Hierba de bruma', hp: 1, suelta: 'hierba_bruma', n: [1, 2], vuelve: 45000, golpe: 'hierba'},
  recCristal: {nombre: 'Cristal callado', hp: 6, suelta: 'cristal', n: [1, 1], vuelve: 120000, golpe: 'cristal'},
};
const REC_ZONA = {afueras: [], pradera: ['recHierba', 'recArbol', 'recHierba'], bruma: ['recArbol', 'recHierba', 'recArbol', 'recCristal'], quemada: ['recRoca', 'recRoca', 'recCristal'], ruinas: ['recRoca', 'recArbol', 'recRoca'], cementerio: ['recHierba', 'recCristal', 'recRoca']};

// Monstruos de cada zona (claves de SOMBRAS en plaza-mundo.mjs).
export const BESTIAS_ZONA = {
  pradera: ['sombrita', 'zombi', 'zombi'],
  bruma: ['zombiRojo', 'sangre', 'sombra', 'zombiRojo'],
  quemada: ['demonio', 'orco', 'sangre', 'brasa'],
  ruinas: ['orco', 'zombiPiedra', 'arquero', 'orco', 'arquero'],
  cementerio: ['zombi', 'zombiPiedra', 'calavera', 'zombi'],
};
export const BESTIAS_TIERRAS = 34; // cuántos monstruos hay a la vez en todo el mapa
export const ESCALA_TIER = (t) => ({hp: 1 + 0.5 * Math.max(0, t - 1), dano: 1 + 0.5 * Math.max(0, t - 1), premio: 1 + 0.8 * Math.max(0, t - 1)});

// ---------- tiempo del mundo (igual en el servidor y en el teléfono) ----------
// Niebla corrupta: una zona del borde se pudre cada diez minutos, por turno.
export const NIEBLA_MS = 600000;
export const nieblaEn = (now) => LADO[Math.floor(now / NIEBLA_MS) % LADO.length][0];
// Luna roja: tres minutos cada cuarenta. Los monstruos vuelven todos y más enojados.
export const LUNA_CADA = 2400000, LUNA_DURA = 180000;
export const lunaRoja = (now) => (now % LUNA_CADA) >= LUNA_CADA - LUNA_DURA;
export const lunaFalta = (now) => (lunaRoja(now) ? 0 : LUNA_CADA - LUNA_DURA - (now % LUNA_CADA));
// Noche en Chile (UTC−3): de 20:00 a 6:00 salen almas en pena.
export const esNoche = (now) => { const h = ((now / 3600000) - 3 + 240) % 24; return h >= 20 || h < 6; };

// ---------- árboles de cada bioma ----------
// Un color de árbol por bioma. Los verdes oscuros, los lima y los rosados vienen del atlas;
// los lima altos y grandes, los de otoño y los secos de la Tierra Quemada los dibuja plaza-tierras.js.
const FORMA = {arbol: 'n', arbolClaro: 'n', rosa: 'n', arbolAncho: 'a', arbolClaroAncho: 'a', rosaAncho: 'a', arbolAlto: 't', rosaAlto: 't', arbolGrande: 'g', arbolGrande2: 'g2', rosaGrande: 'g'};
export const ARBOLES_ZONA = {
  bruma: {n: 'brumaArbol', a: 'brumaAncho', t: 'brumaAlto', g: 'brumaGrande', g2: 'brumaGrande2'},
  pradera: {n: 'arbolClaro', a: 'arbolClaroAncho', t: 'claroAlto', g: 'claroGrande', g2: 'claroGrande'},
  cementerio: {n: 'rosa', a: 'rosaAncho', t: 'rosaAlto', g: 'rosaGrande', g2: 'rosaGrande'},
  ruinas: {n: 'otonoArbol', a: 'otonoAncho', t: 'otonoAlto', g: 'otonoGrande', g2: 'otonoGrande2'},
  quemada: {n: 'secoAlto', a: 'secoAlto', t: 'secoAlto', g: 'seco', g2: 'seco'},
};

// ---------- armar el mapa ----------
// Caminos: del portón a cada mazmorra, pasando cerca de su obelisco.
function caminos() {
  const out = [];
  for (const [i, d] of DUNGEONS.entries()) { const o = OBELISCOS[i + 1]; out.push([[CX, CY - 40], [o.x, o.y + 20], [d.x, d.y + 30]]); }
  for (const s of SANTUARIOS) out.push([[CX, CY], [s.x, s.y + 16]]);
  return out;
}
function distSeg(px, py, [ax, ay], [bx, by]) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
export const CAMINOS = caminos();
export function enCamino(x, y, m = 0) { for (const c of CAMINOS) for (let i = 1; i < c.length; i++) if (distSeg(x, y, c[i - 1], c[i]) < 16 + m) return true; return false; }

// Rectángulos de arena de los caminos (el suelo los pinta) y de las Afueras.
function arena() {
  const out = [[CX - 120, CY - 70, 240, 150], [CX - 18, CY - 120, 36, 60]];
  for (const c of CAMINOS) for (let i = 1; i < c.length; i++) {
    const [ax, ay] = c[i - 1], [bx, by] = c[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 12);
    for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; out.push([Math.round(x - 14), Math.round(y - 14), 28, 28]); }
  }
  return out;
}
const PORTON = {x: CX - 18, y: CY - 112, w: 36, h: 16};
const LUGARES = () => [...DUNGEONS.map((d) => [d.x, d.y, 56]), ...OBELISCOS.map((o) => [o.x, o.y, 34]), ...SANTUARIOS.map((s) => [s.x, s.y, 34])];

function armar() {
  const r = azar(20261215), objects = [], recursos = [], fragmentos = [];
  const lug = LUGARES();
  const libre = (x, y, m = 0) => !enCamino(x, y, 6 + m) && lug.every(([lx, ly, lr]) => Math.hypot(lx - x, ly - y) > lr + m) && lejania(x, y) > R_AFUERAS + 10 + m;
  // borde: árboles grandes arriba y abajo, altos a los costados
  for (let x = 24; x < TW; x += 48) { objects.push([['arbolGrande', 'arbolGrande2'][(x / 48) % 2 | 0], x, 76]); objects.push([['arbolGrande2', 'arbolGrande'][(x / 48) % 2 | 0], x, TH - 2]); }
  for (let y = 100; y < TH - 20; y += 30) { objects.push(['arbolAlto', 12, y]); objects.push(['arbolAlto', TW - 12, y]); }
  // las Afueras: cerca alrededor, con aberturas donde salen los caminos, y faroles
  for (let a = 0; a < Math.PI * 2; a += 0.11) {
    const [x, y] = enAnillo(a, R_AFUERAS - 6);
    if (enCamino(x, y, 10) || Math.hypot(x - CX, y - (CY - 110)) < 40) continue;
    objects.push(['cerca', x, y]);
  }
  for (const a of [0.4, 1.3, 2.2, 3.1, 4.0, 4.9, 5.8]) { const [x, y] = enAnillo(a, R_AFUERAS - 30); if (!enCamino(x, y, 6)) objects.push(['farol', x, y]); }
  objects.push(['letrero', CX + 40, CY - 96], ['banca', CX - 70, CY + 40], ['banca', CX + 60, CY + 60], ['macetaRosa', CX - 40, CY - 90], ['maceta', CX + 70, CY - 92]);
  // cada zona con su vegetación (los adornos sin choque los pinta el suelo)
  const PLANTAS = {
    pradera: [[0.10, ['arbol', 'arbolClaro', 'rosa', 'arbolAncho', 'rosaAncho']], [0.05, ['rocaChica']], [0.35, ['pasto', 'flores', 'floresRosa']]],
    bruma: [[0.42, ['arbolGrande', 'arbolGrande2', 'arbolAlto', 'arbol', 'arbolAncho']], [0.3, ['hongo', 'hongoRojo', 'pasto']]],
    quemada: [[0.13, ['roca', 'rocaChica', 'rocaChica']], [0.05, ['rocaChica']], [0.25, ['hongoRojo']]], // sin árboles verdes en la ceniza
    ruinas: [[0.12, ['roca', 'cerca', 'poste', 'rocaChica']], [0.06, ['arbolClaro', 'arbol']], [0.25, ['pasto']]],
    cementerio: [[0.1, ['rocaChica', 'rocaChica', 'farol']], [0.12, ['arbolAlto', 'rosaAlto']], [0.3, ['hongo', 'pasto']]],
  };
  for (let gy = 110; gy < TH - 30; gy += 36) for (let gx = 40; gx < TW - 40; gx += 36) {
    const x = Math.round(gx + (r() - 0.5) * 26), y = Math.round(gy + (r() - 0.5) * 26), z = zonaDe(x, y), tabla = PLANTAS[z.k];
    if (!tabla || !libre(x, y)) { r(); continue; }
    if (z.k === 'ruinas' || z.k === 'bruma') { let u = r(); for (const [p] of tabla) { const pp = p * (z.tier >= 3 ? 1.25 : 1); if (u < pp) { r(); break; } u -= pp; } continue; } // las ruinas y la ciénaga se arman aparte, más abajo
    let u = r();
    for (const [p, keys] of tabla) { const pp = p * (z.tier >= 3 ? 1.25 : 1); if (u < pp) { objects.push([keys[Math.floor(r() * keys.length)], x, y]); break; } u -= pp; }
  }
  // Tierra Quemada: braseros a los dos lados del camino a su mazmorra, pilares con fuego en la puerta y algunos sueltos.
  // Con su propio azar, para no mover lo demás del mapa.
  { const q = azar(666), dq = DUNGEONS.find((d) => d.zona === 'quemada'), cq = CAMINOS[DUNGEONS.indexOf(dq)];
    const cerca = (x, y, m) => objects.some(([k, ox, oy]) => Math.hypot(ox - x, oy - y) < m && !['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k));
    const pon = (k, x, y, m = 18) => { x = Math.round(x); y = Math.round(y); if (zonaDe(x, y).k === 'quemada' && !cerca(x, y, m) && lug.every(([lx, ly, lr]) => Math.hypot(lx - x, ly - y) > lr - 8)) objects.push([k, x, y]); };
    for (let i = 1; i < cq.length; i++) {
      const [ax, ay] = cq[i - 1], [bx, by] = cq[i], L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L;
      for (let s = 70; s < L - 40; s += 120) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L; pon('brasero', x + nx * 30, y + ny * 30); pon('brasero', x - nx * 30, y - ny * 30); }
    }
    pon('pilarFuego', dq.x - 52, dq.y + 6, 10); pon('pilarFuego', dq.x + 52, dq.y + 6, 10);
    for (let i = 0; i < 900; i++) {
      const x = 60 + q() * (TW - 120), y = 130 + q() * (TH - 200), u = q();
      if (zonaDe(x, y).k !== 'quemada' || enCamino(x, y, 14)) continue;
      if (u < 0.025) pon('pilarFuego', x, y, 26); else if (u < 0.07) pon('brasero', x, y, 22);
    }
  }
  // Cementerio de los Faroles: tumbas en filas, sarcófagos, urnas y candelabros encendidos a los lados del camino a la cripta.
  // Con su propio azar, para no mover lo demás del mapa.
  { const q = azar(1313), dc = DUNGEONS.find((d) => d.zona === 'cementerio'), cc = CAMINOS[DUNGEONS.indexOf(dc)];
    const duro = (k) => !['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k);
    const ocupado = (x, y, m) => objects.some(([k, ox, oy]) => duro(k) && Math.hypot(ox - x, oy - y) < m);
    const pon = (k, x, y, m = 16) => { x = Math.round(x); y = Math.round(y); if (zonaDe(x, y).k !== 'cementerio' || enCamino(x, y, 4) || ocupado(x, y, m) || lug.some(([lx, ly, lr]) => Math.hypot(lx - x, ly - y) < lr - 8)) return false; objects.push([k, x, y]); return true; };
    for (let i = 1; i < cc.length; i++) {
      const [ax, ay] = cc[i - 1], [bx, by] = cc[i], L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L;
      for (let s = 60; s < L - 40; s += 90) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L, lado = (s / 90) % 2 < 1 ? 1 : -1; pon('candelabro', x + nx * 28 * lado, y + ny * 28 * lado, 12); }
    }
    pon('candelabro', dc.x - 46, dc.y + 8, 8); pon('candelabro', dc.x + 46, dc.y + 8, 8);
    let grupos = 0;
    for (let i = 0; i < 3000 && grupos < 18; i++) {
      const gx = 60 + q() * (TW - 120), gy = 130 + q() * (TH - 200);
      if (zonaDe(gx, gy).k !== 'cementerio' || enCamino(gx, gy, 36) || ocupado(gx, gy, 34)) continue;
      grupos++;
      const filas = 2 + Math.floor(q() * 2), cols = 2 + Math.floor(q() * 3);
      for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
        const u = q(), k = u < 0.45 ? 'lapida' : u < 0.75 ? 'cruz' : u < 0.9 ? 'rota' : 'urna';
        pon(k, gx + (c - (cols - 1) / 2) * 24 + (q() - 0.5) * 4, gy + f * 28 + (q() - 0.5) * 4, 12);
      }
      if (q() < 0.6) pon('candelabro', gx - (cols / 2) * 24 - 4, gy + 2, 10);
    }
    for (let i = 0; i < 3000; i++) {
      const x = 60 + q() * (TW - 120), y = 130 + q() * (TH - 200), u = q();
      if (zonaDe(x, y).k !== 'cementerio' || enCamino(x, y, 16)) continue;
      if (u < 0.03) pon('sarcofago', x, y, 30); else if (u < 0.05) pon('sarcofagoV', x, y, 26); else if (u < 0.07) pon('urnas', x, y, 22);
    }
  }
  // recursos: puntos fijos en cada zona
  for (let i = 0; i < 4000 && recursos.length < 90; i++) {
    const x = 60 + Math.round(r() * (TW - 120)), y = 130 + Math.round(r() * (TH - 200)), z = zonaDe(x, y), lista = REC_ZONA[z.k];
    if (!lista?.length || !libre(x, y, 8)) continue;
    if (recursos.some((o) => Math.hypot(o.x - x, o.y - y) < 70) || objects.some(([k, ox, oy]) => Math.hypot(ox - x, oy - y) < 22 && !['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k))) continue;
    recursos.push({id: 'n' + recursos.length, k: lista[Math.floor(r() * lista.length)], x, y, tier: z.tier});
  }
  // fragmentos: cada uno en su zona, lejos de todo
  for (const f of FRAGMENTOS) for (let i = 0; i < 400; i++) {
    const x = 60 + Math.round(r() * (TW - 120)), y = 130 + Math.round(r() * (TH - 200));
    if (zonaDe(x, y).k !== f.zona || !libre(x, y, 10) || recursos.some((o) => Math.hypot(o.x - x, o.y - y) < 40) || fragmentos.some((o) => Math.hypot(o.x - x, o.y - y) < 200)) continue;
    fragmentos.push({...f, x, y}); break;
  }
  // Ruinas Hundidas, armadas como bioma con borde: rocas y muros caídos separan la Pradera, con un solo arco donde pasa
  // el camino; adentro, la torre partida (se ve apenas cruzas el arco), tres lugares con ruinas y claros entre ellos.
  // Va después de recursos y fragmentos, con su propio azar, para no mover nada del resto del mapa.
  const ruinas = {borde: [], patios: [], pozas: [], torre: null, arco: null};
  { const q = azar(2020), Z = 'ruinas';
    const blando = (k) => ['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k);
    const enZ = (x, y) => zonaDe(x, y).k === Z;
    const lejosDeTodo = (x, y, m) => recursos.every((o) => Math.hypot(o.x - x, o.y - y) > m) && fragmentos.every((o) => Math.hypot(o.x - x, o.y - y) > m) && lug.every(([lx, ly, lr]) => Math.hypot(lx - x, ly - y) > lr + m - 8);
    const ocupado = (x, y, m) => objects.some(([k, ox, oy]) => !blando(k) && Math.hypot(ox - x, oy - y) < m);
    const pon = (k, x, y, m = 14) => { x = Math.round(x); y = Math.round(y); if (!enZ(x, y) || enCamino(x, y, 2) || ocupado(x, y, m) || !lejosDeTodo(x, y, 18)) return false; objects.push([k, x, y]); return true; };
    const polar = (a, d) => [Math.round(CX + Math.cos(a) * d), Math.round(CY + Math.sin(a) * d * 0.72)];
    const dr = DUNGEONS.find((d) => d.zona === Z), cr = CAMINOS[DUNGEONS.indexOf(dr)];
    // el arco: donde el camino de la fortaleza entra a las Ruinas
    let arco = null;
    for (let i = 1; i < cr.length && !arco; i++) {
      const [ax, ay] = cr[i - 1], [bx, by] = cr[i], L = Math.hypot(bx - ax, by - ay);
      for (let s = 0; s < L; s += 2) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L; if (enZ(x, y)) { arco = {x: Math.round(x + (bx - ax) / L * 14), y: Math.round(y + (by - ay) / L * 14), dx: (bx - ax) / L, dy: (by - ay) / L}; break; } }
    }
    if (arco) { objects.push(['arco', arco.x, arco.y], ['pilar', arco.x - 28, arco.y], ['pilar', arco.x + 28, arco.y]); ruinas.arco = arco; }
    // el borde: una franja de rocas, árboles y muros justo donde se acaba la Pradera, abierta solo en el arco (y en otro camino, si cruzara)
    const pts = [];
    for (let a = -1.2; a < Math.PI / 2 + 1.2; a += 0.004) {
      const P = (d) => [CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.72];
      let lo = R_AFUERAS + 20, hi = R_HONDO;
      if (zonaDe(...P(lo)).k !== 'pradera') continue;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (zonaDe(...P(m)).k === 'pradera') lo = m; else hi = m; }
      const [x, y] = P(hi + 8), [ox, oy] = [Math.cos(a), Math.sin(a) * 0.72];
      if (!enZ(x, y) || (pts.length && Math.hypot(pts.at(-1)[0] - x, pts.at(-1)[1] - y) < 15)) continue;
      pts.push([x, y, ox, oy]);
    }
    pts.forEach(([x, y, ox, oy], i) => {
      if (arco && Math.hypot(x - arco.x, y - arco.y) < 46) return;
      if (enCamino(x, y, 10) || !lejosDeTodo(x, y, 14)) return;
      const [px, py] = pts[i - 1] || pts[i + 1] || [x + 1, y], plano = Math.abs(py - y) < 0.45 * Math.abs(px - x) + 1, u = q();
      const k = i % 5 === 2 ? (u < 0.5 ? 'columna' : 'pedestalRoto') : plano && u < 0.45 ? ['muroBajo', 'muroMedio', 'muro'][Math.floor(q() * 3)] : u < 0.7 ? 'roca' : 'rocaChica';
      objects.push([k, Math.round(x + (q() - 0.5) * 4), Math.round(y + (q() - 0.5) * 4)]); ruinas.borde.push([Math.round(x), Math.round(y)]);
      if (i % 3 === 0) { const tx = Math.round(x + ox * 18 + (q() - 0.5) * 8), ty = Math.round(y + oy * 18 + 6); if (enZ(tx, ty) && !enCamino(tx, ty, 10) && lejosDeTodo(tx, ty, 14)) objects.push([q() < 0.5 ? 'arbolAlto' : 'arbolAncho', tx, ty]); }
    });
    // lugares: buscan un círculo libre (todo dentro de las Ruinas, sin caminos ni lugares del mapa) cerca de donde se les pide
    const libreCirculo = (x, y, R) => {
      if (!enZ(x, y) || enCamino(x, y, R * 0.75) || !lejosDeTodo(x, y, R) || ocupado(x, y, R)) return false;
      for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; for (const f of [0.55, 1]) { const px = x + Math.cos(t) * R * f, py = y + Math.sin(t) * R * f * 0.75; if (!enZ(px, py) || enCamino(px, py, 6)) return false; } }
      return true;
    };
    const buscar = (x0, y0, R) => { for (let i = 0; i < 600; i++) { const x = Math.round(x0 + (i ? (q() - 0.5) * Math.min(400, 40 + i) : 0)), y = Math.round(y0 + (i ? (q() - 0.5) * Math.min(300, 30 + i * 0.75) : 0)); if (libreCirculo(x, y, R)) return [x, y]; } return null; };
    // la torre partida: el hito. A un costado del camino, poco después del arco, para que se vea al cruzar.
    const lado = arco ? [-arco.dy, arco.dx] : [1, 0];
    const t0 = arco ? [arco.x + arco.dx * 170 + lado[0] * 78, arco.y + arco.dy * 170 + lado[1] * 78] : polar(0.9, 760);
    const T = buscar(t0[0], t0[1], 40);
    if (T) {
      const [x, y] = T; objects.push(['torre', x, y]); ruinas.torre = {x, y};
      ruinas.patios.push({x, y: y - 6, rx: 74, ry: 46, s: 1.3});
      pon('pedestalRoto', x - 44, y + 16); pon('columna', x + 46, y - 10); pon('jarron', x + 34, y + 20, 10); pon('pedestalRoto', x - 30, y - 30);
    }
    // el patio de columnas, con su poza al lado
    const C = buscar(...polar(0.32, 720), 74);
    if (C) {
      const [x, y] = C; ruinas.patios.push({x, y, rx: 76, ry: 52, s: 2.1});
      for (let k = 0; k < 9; k++) { const t = -Math.PI / 2 + k / 9 * Math.PI * 2; if (k === 4 || k === 5) continue; pon(k % 3 === 1 ? 'pedestalRoto' : 'columna', x + Math.cos(t) * 56, y + Math.sin(t) * 38 + 8, 10); }
      pon('pedestal', x, y + 6, 8); pon('jarron', x + 14, y + 12, 6);
      const P = {x: x + 96, y: y + 16, rx: 34, ry: 22, s: 0.7}; if (libreCirculo(P.x, P.y, 30)) ruinas.pozas.push(P);
    }
    // la casa caída: muros en dos filas, columnas en las esquinas y jarrones adentro
    const K = buscar(...polar(1.32, 700), 72);
    if (K) {
      const [x, y] = K; ruinas.patios.push({x, y: y + 4, rx: 80, ry: 50, s: 3.4});
      [['muro', -48], ['muro', -16], ['muroMedio', 16], ['muroBajo', 48]].forEach(([k, dx]) => objects.push([k, x + dx, y - 26]));
      [['muroBajo', -48], ['muroMedio', -16], ['muroBajo', 48]].forEach(([k, dx]) => objects.push([k, x + dx, y + 30])); // la puerta queda en +16
      [[-70, -24, 'columna'], [70, -24, 'pedestalRoto'], [-70, 32, 'pedestalRoto'], [70, 32, 'columna']].forEach(([dx, dy, k]) => objects.push([k, x + dx, y + dy]));
      objects.push(['jarron', x - 30, y + 6], ['jarron', x - 14, y + 10], ['jarron', x + 38, y - 4]);
    }
    // el foso: una poza grande en lo hondo, con columnas que asoman del agua
    const F = buscar(...polar(0.72, 940), 78);
    if (F) {
      const [x, y] = F, P = {x, y, rx: 66, ry: 42, s: 2.7}; ruinas.pozas.push(P);
      objects.push(['columna', x - 26, y - 6], ['pedestalRoto', x + 18, y + 10], ['columna', x + 34, y - 14]);
      ruinas.patios.push({x: x - 10, y: y - 30, rx: 50, ry: 26, s: 4.2});
    }
    // agua que no se pisa: bloques invisibles adentro de cada poza (la orilla sí se camina)
    for (const P of ruinas.pozas) for (let gy = P.y - P.ry + 8; gy <= P.y + P.ry + 4; gy += 8) for (let gx = P.x - P.rx; gx <= P.x + P.rx; gx += 16) if (enPoza(P, gx, gy - 4, 6)) objects.push(['agua', gx, gy]);
    // la entrada a la fortaleza: tres pares de columnas antes de la puerta
    const last = cr.at(-1), prev = cr.at(-2), Lr = Math.hypot(last[0] - prev[0], last[1] - prev[1]), ux = (last[0] - prev[0]) / Lr, uy = (last[1] - prev[1]) / Lr;
    for (const s of [70, 120, 170]) { const x = last[0] - ux * s, y = last[1] - uy * s; pon('columna', x - uy * 30, y + ux * 30, 10); pon(s === 120 ? 'pedestalRoto' : 'columna', x + uy * 30, y - ux * 30, 10); }
    pon('columna', dr.x - 48, dr.y + 8, 8); pon('columna', dr.x + 48, dr.y + 8, 8);
    // bosquecitos de otoño en manchas, con claros entre ellas
    const sitios = [T, C, K, F].filter(Boolean);
    for (let g = 0, hechos = 0; g < 400 && hechos < 6; g++) {
      const [x, y] = [60 + q() * (TW - 120), 130 + q() * (TH - 200)];
      if (!enZ(x, y) || enCamino(x, y, 30) || sitios.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 150) || (arco && Math.hypot(arco.x - x, arco.y - y) < 120)) continue;
      hechos++;
      const n = 6 + Math.floor(q() * 6);
      for (let j = 0; j < n * 3; j++) { const a = q() * Math.PI * 2, d = Math.sqrt(q()) * 60; const tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.7; pon(['arbol', 'arbolAncho', 'arbolAlto', 'arbolGrande', 'arbolGrande2'][Math.floor(q() * 5)], tx, ty, 22); }
      for (let j = 0; j < 10; j++) { const a = q() * Math.PI * 2, d = 40 + q() * 50; const tx = Math.round(x + Math.cos(a) * d), ty = Math.round(y + Math.sin(a) * d * 0.7); if (enZ(tx, ty) && !enCamino(tx, ty, 4)) objects.push(['pasto', tx, ty]); }
    }
    // pasto suelto y alguna piedra, poca cosa: los claros son claros
    for (let i = 0; i < 260; i++) { const x = Math.round(60 + q() * (TW - 120)), y = Math.round(130 + q() * (TH - 200)), u = q(); if (!enZ(x, y) || enCamino(x, y, 2) || ruinas.pozas.some((P) => enPoza(P, x, y, -10))) continue; if (u < 0.05) pon('rocaChica', x, y, 30); else if (u < 0.5) objects.push(['pasto', x, y]); }
  }
  // El Bosque de la Bruma, armado como ciénaga con borde: una pared de árboles separa la Pradera y se abre solo donde
  // entra el camino, entre dos linternas de piedra. Adentro, la capilla hundida (se ve apenas cruzas), charcas de agua
  // quieta, el anillo de hongos, la laguna de las linternas y bosquecitos espesos con claros entre ellos.
  // Va después de recursos y fragmentos, con su propio azar, para no mover nada del resto del mapa.
  const bruma = {charcas: [], claros: [], capilla: null, puerta: null, linternas: []};
  { const q = azar(4040), Z = 'bruma';
    const blando = (k) => ['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k);
    const enZ = (x, y) => zonaDe(x, y).k === Z;
    const lejosDeTodo = (x, y, m) => recursos.every((o) => Math.hypot(o.x - x, o.y - y) > m) && fragmentos.every((o) => Math.hypot(o.x - x, o.y - y) > m) && lug.every(([lx, ly, lr]) => Math.hypot(lx - x, ly - y) > lr + m - 8);
    const ocupado = (x, y, m) => objects.some(([k, ox, oy]) => !blando(k) && Math.hypot(ox - x, oy - y) < m);
    const enAgua = (x, y, enc = -10) => bruma.charcas.some((P) => enPoza(P, x, y, enc));
    const pon = (k, x, y, m = 14) => { x = Math.round(x); y = Math.round(y); if (!enZ(x, y) || enCamino(x, y, 2) || ocupado(x, y, m) || !lejosDeTodo(x, y, 18) || enAgua(x, y)) return false; objects.push([k, x, y]); return true; };
    const polar = (a, d) => [Math.round(CX + Math.cos(a) * d), Math.round(CY + Math.sin(a) * d * 0.72)];
    const db = DUNGEONS.find((d) => d.zona === Z), cb = CAMINOS[DUNGEONS.indexOf(db)];
    const linterna = (x, y, m = 10) => { if (pon('linterna', x, y, m)) bruma.linternas.push([Math.round(x), Math.round(y)]); };
    // la puerta: donde el camino de la catedral entra a la ciénaga, con una linterna a cada lado
    let puerta = null;
    for (let i = 1; i < cb.length && !puerta; i++) {
      const [ax, ay] = cb[i - 1], [bx, by] = cb[i], L = Math.hypot(bx - ax, by - ay);
      for (let s = 0; s < L; s += 2) { const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L; if (enZ(x, y)) { puerta = {x: Math.round(x + (bx - ax) / L * 30), y: Math.round(y + (by - ay) / L * 30), dx: (bx - ax) / L, dy: (by - ay) / L}; break; } }
    }
    if (puerta) { bruma.puerta = puerta; linterna(puerta.x - puerta.dy * 30, puerta.y + puerta.dx * 30, 4); linterna(puerta.x + puerta.dy * 30, puerta.y - puerta.dx * 30, 4); }
    // el borde: dos filas de árboles apretados justo donde se acaba la Pradera, abiertas solo en la puerta (y en otro camino, si cruzara)
    const pts = [];
    for (let a = -Math.PI - 1.2; a < -Math.PI / 2 + 1.2; a += 0.004) {
      const P = (d) => [CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.72];
      let lo = R_AFUERAS + 20, hi = R_HONDO;
      if (zonaDe(...P(lo)).k !== 'pradera') continue;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (zonaDe(...P(m)).k === 'pradera') lo = m; else hi = m; }
      const [x, y] = P(hi + 10), [ox, oy] = [Math.cos(a), Math.sin(a) * 0.72];
      if (!enZ(x, y) || (pts.length && Math.hypot(pts.at(-1)[0] - x, pts.at(-1)[1] - y) < 20)) continue;
      pts.push([x, y, ox, oy]);
    }
    const BORDE = ['arbolGrande', 'arbolAlto', 'arbolGrande2', 'arbolAncho', 'arbolAlto', 'arbol'];
    pts.forEach(([x, y, ox, oy], i) => {
      if (puerta && Math.hypot(x - puerta.x, y - puerta.y) < 44) return;
      if (enCamino(x, y, 12) || !lejosDeTodo(x, y, 14)) return;
      objects.push([BORDE[i % BORDE.length], Math.round(x + (q() - 0.5) * 6), Math.round(y + (q() - 0.5) * 4)]);
      const tx = Math.round(x + ox * 20 + (q() - 0.5) * 10), ty = Math.round(y + oy * 20 + 8);
      if (enZ(tx, ty) && !enCamino(tx, ty, 12) && lejosDeTodo(tx, ty, 14) && !(puerta && Math.hypot(tx - puerta.x, ty - puerta.y) < 50)) objects.push([BORDE[(i + 3) % BORDE.length], tx, ty]);
    });
    // lugares: buscan un círculo libre (todo dentro de la ciénaga, sin caminos ni lugares del mapa) cerca de donde se les pide
    const libreCirculo = (x, y, R) => {
      if (!enZ(x, y) || enCamino(x, y, R * 0.75) || !lejosDeTodo(x, y, R) || ocupado(x, y, R) || enAgua(x, y, -R)) return false;
      for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; for (const f of [0.55, 1]) { const px = x + Math.cos(t) * R * f, py = y + Math.sin(t) * R * f * 0.75; if (!enZ(px, py) || enCamino(px, py, 6)) return false; } }
      return true;
    };
    const buscar = (x0, y0, R, ok = () => true) => { for (let i = 0; i < 600; i++) { const x = Math.round(x0 + (i ? (q() - 0.5) * Math.min(400, 40 + i) : 0)), y = Math.round(y0 + (i ? (q() - 0.5) * Math.min(300, 30 + i * 0.75) : 0)); if (libreCirculo(x, y, R) && ok(x, y)) return [x, y]; } return null; };
    // la capilla hundida: el hito. A un costado del camino, poco después de la puerta, con una charca a sus pies.
    // (al norte del camino, para que el camino pase por delante de su puerta y nada la tape)
    const c0 = puerta ? [puerta.x + puerta.dx * 190, puerta.y + puerta.dy * 190 - 72] : polar(-2.2, 700);
    const K = buscar(c0[0], c0[1], 56, (x, y) => !enCamino(x, y - 40, 40) && !enCamino(x, y - 100, 44) && enCamino(x, y + 70, 30));
    if (K) {
      const [x, y] = K; objects.push(['capilla', x, y]); bruma.capilla = {x, y};
      bruma.claros.push({x, y: y - 10, rx: 92, ry: 56, s: 1.1});
      const P = {x: x + 74, y: y + 30, rx: 30, ry: 18, s: 0.4}; if (libreCirculo(P.x, P.y, 26)) bruma.charcas.push(P);
      linterna(x - 40, y + 22, 8);
    }
    // el anillo de hongos: un claro redondo con hongos que brillan en círculo
    const H = buscar(...polar(-2.62, 700), 50);
    if (H) {
      const [x, y] = H; bruma.claros.push({x, y, rx: 62, ry: 42, s: 2.3, anillo: true});
      for (let k = 0; k < 11; k++) { const t = k / 11 * Math.PI * 2; objects.push([k % 3 ? 'hongo' : 'hongoRojo', Math.round(x + Math.cos(t) * 34), Math.round(y + Math.sin(t) * 22)]); }
    }
    // la laguna de las linternas: agua grande y quieta con linternas en la orilla
    const L = buscar(...polar(-2.15, 860), 80);
    if (L) {
      const [x, y] = L, P = {x, y, rx: 70, ry: 44, s: 2.9}; bruma.charcas.push(P); bruma.claros.push({x, y, rx: 112, ry: 72, s: 0.8});
      for (let k = 0; k < 6; k++) { const t = -Math.PI / 2 + k / 6 * Math.PI * 2 + 0.3; linterna(x + Math.cos(t) * (P.rx + 20), y + Math.sin(t) * (P.ry + 16) + 6, 8); }
    }
    // charcas sueltas: agua quieta entre los árboles (las luciérnagas se juntan encima)
    for (let i = 0; i < 900 && bruma.charcas.length < 14; i++) {
      const x = Math.round(60 + q() * (TW - 120)), y = Math.round(130 + q() * (TH - 200)), rx = 22 + Math.round(q() * 26), ry = Math.round(rx * (0.55 + q() * 0.15));
      if (!libreCirculo(x, y, rx + 10) || bruma.charcas.some((P) => Math.hypot(P.x - x, P.y - y) < P.rx + rx + 40)) continue;
      bruma.charcas.push({x, y, rx, ry, s: q() * 6});
    }
    // agua que no se pisa: bloques invisibles adentro de cada charca (la orilla sí se camina)
    for (const P of bruma.charcas) for (let gy = P.y - P.ry + 8; gy <= P.y + P.ry + 4; gy += 8) for (let gx = P.x - P.rx; gx <= P.x + P.rx; gx += 16) if (enPoza(P, gx, gy - 4, 6)) objects.push(['agua', gx, gy]);
    // la puerta de la catedral: linternas a los lados del último tramo
    const last = cb.at(-1), prev = cb.at(-2), Lb = Math.hypot(last[0] - prev[0], last[1] - prev[1]), ux = (last[0] - prev[0]) / Lb, uy = (last[1] - prev[1]) / Lb;
    for (const s of [80, 170]) { const x = last[0] - ux * s, y = last[1] - uy * s; linterna(x - uy * 30, y + ux * 30); linterna(x + uy * 30, y - ux * 30); }
    // bosquecitos espesos en manchas, con claros entre ellos
    const sitios = [K, H, L].filter(Boolean);
    for (let g = 0, hechos = 0; g < 600 && hechos < 12; g++) {
      const [x, y] = [60 + q() * (TW - 120), 130 + q() * (TH - 200)];
      if (!enZ(x, y) || enCamino(x, y, 34) || sitios.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 140) || (puerta && Math.hypot(puerta.x - x, puerta.y - y) < 110)) continue;
      hechos++;
      const n = 14 + Math.floor(q() * 11);
      for (let j = 0; j < n * 3; j++) { const a = q() * Math.PI * 2, d = Math.sqrt(q()) * 72; const tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.7; pon(['arbol', 'arbolAncho', 'arbolAlto', 'arbolGrande', 'arbolGrande2', 'arbolAlto'][Math.floor(q() * 6)], tx, ty, 20); }
      for (let j = 0; j < 12; j++) { const a = q() * Math.PI * 2, d = 30 + q() * 60; const tx = Math.round(x + Math.cos(a) * d), ty = Math.round(y + Math.sin(a) * d * 0.7); if (enZ(tx, ty) && !enCamino(tx, ty, 4) && !enAgua(tx, ty)) objects.push([q() < 0.3 ? 'hongo' : 'pasto', tx, ty]); }
    }
    // árboles sueltos, hongos y pasto en lo abierto, pocos: los claros son claros
    for (let i = 0; i < 500; i++) { const x = Math.round(60 + q() * (TW - 120)), y = Math.round(130 + q() * (TH - 200)), u = q(); if (!enZ(x, y) || enCamino(x, y, 2) || enAgua(x, y) || bruma.claros.some((C) => enPoza(C, x, y, -6))) continue; if (u < 0.07) pon(['arbolAlto', 'arbol', 'arbolAncho'][Math.floor(q() * 3)], x, y, 40); else if (u < 0.2) objects.push(['hongo', x, y]); else if (u < 0.55) objects.push(['pasto', x, y]); }
  }
  // nada que choque encima de un fragmento o un recurso
  const lejos = (k, x, y) => ['pasto', 'flores', 'floresRosa', 'hongo', 'hongoRojo'].includes(k) || (recursos.every((o) => Math.hypot(o.x - x, o.y - y) > 20) && fragmentos.every((o) => Math.hypot(o.x - x, o.y - y) > 20));
  // cada bioma con su color de árbol (la forma se queda: normal, ancho, alto o grande)
  const pinta = ([k, x, y]) => {
    const z = zonaDe(x, y).k, f = FORMA[k], c = f && ARBOLES_ZONA[z];
    if (k === 'rocaChica' && z === 'cementerio') return [['lapida', 'cruz', 'rota'][(x * 7 + y * 13) % 3], x, y]; // en el cementerio las piedras son lápidas
    if (z === 'ruinas' && k === 'poste') return [(x + y) % 2 ? 'pedestal' : 'pedestalRoto', x, y]; // en las ruinas los postes son pedestales
    if (z === 'ruinas' && k === 'cerca') return [['muro', 'muroMedio', 'muroBajo'][(x * 3 + y) % 3], x, y]; // y las cercas, muros caídos
    return c ? [c[f], x, y] : [k, x, y];
  };
  return {objects: objects.filter(([k, x, y]) => lejos(k, x, y)).map(pinta), recursos, fragmentos, ruinas, bruma};
}
const ARMADO = armar();
export const RECURSOS_TIERRAS = ARMADO.recursos;
export const FRAGMENTOS_TIERRAS = ARMADO.fragmentos;
export const BRUMA = ARMADO.bruma; // la capilla, la puerta, las linternas, los claros y las charcas de la ciénaga (el suelo los pinta)
export const RUINAS = ARMADO.ruinas; // dónde quedaron la torre, el arco, el borde, los patios de piedra y las pozas (el suelo los pinta)
// El mapa en el formato de plaza-maps.mjs.
export const MAPA_TIERRAS = {
  name: 'Tierras Calladas', grass: 'claro', w: TW, h: TH, mundo: true,
  sand: arena(),
  spawn: [CX, CY - 60],
  exits: [{...PORTON, to: 'plaza', tx: 150, ty: 36, label: 'La Plaza'}],
  objects: ARMADO.objects,
  itemSpots: [[CX - 60, CY - 20], [CX + 60, CY], [CX, CY + 40]],
};
export {PORTON};
