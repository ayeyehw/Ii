// La Guarida larga: el dibujo de sus cosas propias (fogata, brasas de las caídas, hielo, pared rajada, escarabajo lunar y la Flor).
// La fogata, el escarabajo y la Flor son arte prestado que solo se ve dentro de la Guarida: ver calabozo/guarida/LEEME.md.

// fogata.png: 6 cuadros de 40×47 en una fila; las piedras tocan el suelo en la fila 45 y el centro está en x = 20
export const FOGATA = {w: 40, h: 47, n: 6};

// La fogata apagada: el primer cuadro oscurecido una sola vez (un filtro en cada cuadro es lento en el teléfono).
const FRIA = new WeakMap();
function fria(img) {
  let c = FRIA.get(img); if (c) return c;
  c = document.createElement('canvas'); c.width = FOGATA.w; c.height = FOGATA.h; const g = c.getContext('2d');
  g.drawImage(img, 0, 0, FOGATA.w, FOGATA.h, 0, 0, FOGATA.w, FOGATA.h);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, FOGATA.w, FOGATA.h);
  FRIA.set(img, c); return c;
}
// La fogata con los pies en (x, y). Prendida: la llama se mueve. Fría: el primer cuadro, apagado y sin luz.
export function dibujarFogata(ctx, img, x, y, t, prendida) {
  if (!img) return;
  const f = prendida ? Math.floor(t / 110) % FOGATA.n : 0, dx = Math.round(x - 20), dy = Math.round(y - 45);
  ctx.drawImage(prendida ? img : fria(img), f * FOGATA.w, 0, FOGATA.w, FOGATA.h, dx, dy, FOGATA.w, FOGATA.h);
}

// La luz tibia de la fogata prendida: un halo sobre la llama y una mancha en el suelo. Va con 'lighter', después de
// la penumbra de la sala (si se pintara antes, la penumbra la apagaría). `a` de 0 a 1: la luz que va entrando.
export function luzFogata(ctx, x, y, t, a) {
  if (a <= 0) return;
  const f = 1 + Math.sin(t / 97) * 0.06 + Math.sin(t / 41) * 0.04;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(x, y - 24, 2, x, y - 24, 54 * f); // amarilla más que roja: sobre las piedras azules la luz roja se ve rosada
  g.addColorStop(0, `rgba(255,196,48,${(0.26 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,170,40,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 64, y - 86, 128, 128);
  ctx.translate(x, y + 4); ctx.scale(1, 0.45);
  g = ctx.createRadialGradient(0, 0, 18, 0, 0, 66 * f);
  g.addColorStop(0, `rgba(255,186,70,${(0.3 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,160,50,0)');
  ctx.fillStyle = g; ctx.fillRect(-70, -70, 140, 140);
  ctx.restore();
}

// Las tres brasas del HUD, junto a los corazones: cada caída apaga una. Pixel art propio (7×8), escala k.
const BRASA = ['...k...', '..kok..', '..kyok.', '.kyyyk.', 'kyywyyk', 'kywwwyk', 'kywwwyk', '.kkkkk.'];
const VIVA = {k: '#2a1418', o: '#e0602e', y: '#ffa53c', w: '#fff0b0'}, APAGADA = {k: '#161b27', o: '#3a4458', y: '#4a5670', w: '#64708a'};
export function brasasHud(ctx, x, y, k, vivas) {
  for (let i = 0; i < 3; i++) {
    const pal = i < vivas ? VIVA : APAGADA, bx = Math.round(x + i * 9 * k);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) { const ch = BRASA[r][c]; if (ch === '.') continue; ctx.fillStyle = pal[ch]; ctx.fillRect(bx + c * k, Math.round(y + r * k), k, k); }
  }
}

// Hielo del suelo (frena al caminar): una mancha celeste translúcida de borde irregular por los cuatro lados (siempre
// dentro del rectángulo que frena), con el canto de arriba claro y el de abajo más oscuro (se ve el grosor), reflejos
// en diagonal y unos destellos fijos que salen del propio rectángulo (no titilan). Dibujo propio, pintado una vez.
const HIELOS = new Map();
export function dibujarHieloSuelo(ctx, q) {
  const k = q.join(','); if (!HIELOS.has(k)) HIELOS.set(k, pintarHielo(q));
  const c = HIELOS.get(k); if (c) ctx.drawImage(c, q[0], q[1]);
}
function pintarHielo([x, y, w, h]) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), px = im.data;
  const fr = (i) => { const v = Math.sin(x * 12.9898 + y * 78.233 + i * 37.719) * 43758.5453; return v - Math.floor(v); };
  const onda = (t, k) => Math.max(0, Math.round(1.6 + Math.sin(t * 0.27 + fr(k) * 6.28) * 1.4 + Math.sin(t * 0.69 + fr(k + 4) * 6.28) * 0.8));
  const L = [], Rr = [], Tp = [], Bt = [], R = 6;
  for (let j = 0; j < h; j++) { L[j] = onda(j, 0); Rr[j] = onda(j, 1); }
  for (let i = 0; i < w; i++) { Tp[i] = onda(i, 2); Bt[i] = onda(i, 3); }
  const dentro = (i, j) => {
    if (i < 0 || j < 0 || i >= w || j >= h || i < L[j] || i >= w - Rr[j] || j < Tp[i] || j >= h - Bt[i]) return false;
    const dx = i < R ? R - i : i > w - 1 - R ? i - (w - 1 - R) : 0, dy = j < R ? R - j : j > h - 1 - R ? j - (h - 1 - R) : 0;
    return dx * dx + dy * dy <= R * R;
  };
  const pon = (i, j, [r, gg, b, a]) => { const o = (j * w + i) * 4; px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = a; };
  const P = 27 + Math.round(fr(9) * 8), off = Math.round(fr(10) * P);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!dentro(i, j)) continue;
    const u = (i + j + off) % P;
    let col = u < 3 ? [214, 242, 255, 74] : u > 6 && u < 8 ? [214, 242, 255, 58] : [140, 200, 255, 54]; // reflejos en diagonal
    if (!dentro(i, j + 1) || !dentro(i, j + 2)) col = [52, 98, 168, 112]; // el canto de abajo: el grosor del hielo
    else if (!dentro(i, j - 1)) col = [226, 247, 255, 140]; // el canto de arriba, con luz
    else if (!dentro(i - 1, j)) col = [206, 238, 255, 100];
    else if (!dentro(i + 1, j)) col = [72, 122, 192, 92];
    pon(i, j, col);
  }
  g.putImageData(im, 0, 0);
  const n = Math.max(2, Math.round(w * h / 1300));
  for (let k = 0; k < n; k++) {
    const gx = 8 + Math.floor(fr(k + 11) * Math.max(1, w - 20)), gy = 6 + Math.floor(fr(k + 23) * Math.max(1, h - 14));
    g.fillStyle = 'rgba(245,253,255,0.9)'; g.fillRect(gx, gy + 2, 1, 1); g.fillRect(gx + 1, gy + 1, 1, 1); g.fillRect(gx + 2, gy, 1, 1);
    g.fillStyle = 'rgba(245,253,255,0.4)'; g.fillRect(gx + 4, gy + 1, 1, 1); g.fillRect(gx + 5, gy, 1, 1);
  }
  return c;
}

// La pared rajada que esconde una sala: grietas oscuras con un filo de luz, para que se lean sobre el muro de noche.
export function rajaMuro(ctx, x, y) {
  const L = [[-7, -6, -1, 0], [-1, 0, -4, 6], [-1, 0, 6, -3], [6, -3, 4, 7], [-4, 6, -6, 9]];
  ctx.save(); ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(190,210,255,0.5)'; ctx.beginPath(); for (const [a, b, c, d] of L) { ctx.moveTo(x + a + 1.5, y + b + 0.5); ctx.lineTo(x + c + 1.5, y + d + 0.5); } ctx.stroke();
  ctx.strokeStyle = '#05040a'; ctx.beginPath(); for (const [a, b, c, d] of L) { ctx.moveTo(x + a + 0.5, y + b + 0.5); ctx.lineTo(x + c + 0.5, y + d + 0.5); } ctx.stroke();
  ctx.restore();
}

// ---------- el escarabajo lunar ----------
// escarabajo.png (CrossCode): una grilla de 56×56 en la que ningún cuadro se sale de su celda (las estelas de las hoces
// quedan en la celda de su cuerpo). Cada cuadro es la celda entera y en todos los pies van en (28, 53): así la animación
// no salta y nada se corta. Todo mira a la derecha; hacia la izquierda se dibuja al revés, sin escalar.
const celda = (f, c) => [c * 56, f * 56, 56, 56];
const fila = (f, c0, c1) => Array.from({length: c1 - c0 + 1}, (_, i) => celda(f, c0 + i));
export const ESC_PIE = [28, 53];
// Por dirección [arriba, de lado, abajo]: de bicho son diagonales; de pie, espalda, perfil y frente.
export const ESCARABAJO = {
  bicho: [fila(0, 0, 4), fila(1, 0, 4), fila(2, 0, 4)], // corre como bicho
  entierra: [[celda(0, 5)], [celda(1, 5)], [celda(2, 5)]], // se hunde en la tierra
  levanta: [...fila(3, 0, 4), celda(3, 6), celda(3, 7)], // de bicho a de pie; al revés, se agacha
  sale: [celda(3, 5)], // sale del suelo cortando en media luna
  quieto: [fila(4, 0, 3), fila(5, 0, 3), fila(6, 0, 3)],
  anda: [fila(4, 4, 9), fila(5, 4, 9), fila(6, 4, 9)], // de pie con las dos hoces
  prepara: [fila(7, 7, 10), fila(8, 7, 10), fila(9, 7, 10)], // levanta las hoces: viene el giro
  carga: [[celda(4, 10)], [celda(5, 9), celda(5, 10)], [celda(6, 10)]], // se agazapa con las hoces abiertas: viene la embestida
  giro: [celda(7, 4), celda(8, 4), celda(9, 4)], // espalda, perfil y frente: con el perfil al revés da la vuelta entera
  corte: [fila(7, 5, 6), fila(8, 5, 6), fila(9, 5, 6)], // termina el giro con las hoces afuera
  embiste: [fila(7, 0, 3), fila(8, 0, 3), fila(9, 0, 3)],
};
// Cuánto dura cada momento (ms). El cerebro (calabozo.js) y el dibujo usan los mismos.
export const ESC_MS = {entierra: 400, bajo: 1200, aviso: 600, sale: 250, levanta: 300, prepara: 420, carga: 500, giro: 480, dash: 380};

const cuadroN = (e, dur, n) => Math.min(n - 1, Math.max(0, Math.floor(e / dur * n)));
// Un cuadro con los pies en (x, y). `hundido`: lo que queda bajo el suelo no se ve (al enterrarse y al salir).
function cuadroEsc(ctx, img, [sx, sy, sw, sh], x, y, izq, dy, hundido) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (izq) ctx.scale(-1, 1);
  if (hundido) { ctx.beginPath(); ctx.rect(-ESC_PIE[0], -ESC_PIE[1] - 4, sw, ESC_PIE[1] + 5); ctx.clip(); }
  ctx.drawImage(img, sx, sy, sw, sh, -ESC_PIE[0], Math.round(dy) - ESC_PIE[1], sw, sh);
  ctx.restore();
}

// El escarabajo con los pies en (m.x, m.y). Bajo tierra no se ve; mientras avisa solo se ven las grietas en m.sale.
// Usa de m: st y t (el estado y cuándo empezó), dir (0 arriba, 1 de lado, 2 abajo), izq, mueve, ataque, apuntaA, lev0,
// atras, sale, fase, dormido, naciendo, hurt y muerto.
export function dibujarEscarabajo(ctx, img, m, t) {
  if (m.st === 'aviso') return avisoEscarabajo(ctx, m.sale, t - m.t);
  if (!img || m.bajo) return;
  const E = ESCARABAJO, e = t - m.t, dir = m.dir ?? 1;
  let q, dy = 0, hundido = false, izq = !!m.izq, flash = false;
  if (m.dormido) q = E.levanta[0]; // dormido en su grupo: hecho bolita
  else if (m.st === 'bicho' || m.st === 'anda') q = E.bicho[dir][Math.floor((t + (m.fase || 0)) / 70) % 5];
  else if (m.st === 'entierra') { q = E.entierra[dir][0]; dy = Math.min(1, e / ESC_MS.entierra) * 46; hundido = true; }
  else if (m.st === 'sale') { q = E.sale[0]; dy = Math.max(0, 1 - e / 90) * 34; hundido = true; }
  else if (m.st === 'levanta') { const L = E.levanta, i0 = m.atras ? 0 : m.lev0 || 0, k = cuadroN(e, ESC_MS.levanta, L.length - i0); q = L[m.atras ? L.length - 1 - k : i0 + k]; }
  else if (m.st === 'prepara') { const giro = m.ataque === 'giro', P = (giro ? E.prepara : E.carga)[dir]; q = P[cuadroN(e, giro ? ESC_MS.prepara : ESC_MS.carga, P.length)]; flash = Math.floor(t / 60) % 2 === 1; }
  else if (m.st === 'giro') { if (e < 360) { const i = Math.floor(e / 60) % 4; q = E.giro[[0, 1, 2, 1][i]]; if (i === 3) izq = !izq; } else q = E.corte[dir][cuadroN(e - 360, 120, 2)]; }
  else if (m.st === 'dash') q = E.embiste[dir][cuadroN(e, ESC_MS.dash, 4)];
  else q = m.mueve ? E.anda[dir][Math.floor((t + (m.fase || 0)) / 100) % 6] : E.quieto[dir][Math.floor((t + (m.fase || 0)) / 150) % 4];
  if (m.st === 'prepara' && m.ataque === 'carga' && !m.muerto) { // aviso de la embestida: la misma línea roja de los que embisten
    const al = 0.35 + 0.3 * Math.sin(t / 50), a = m.apuntaA || 0;
    ctx.save(); ctx.strokeStyle = `rgba(255,80,90,${al.toFixed(2)})`; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(m.x, m.y - 8); ctx.lineTo(m.x + Math.cos(a) * 75, m.y - 8 + Math.sin(a) * 75); ctx.stroke(); ctx.restore();
  }
  ctx.save();
  if (m.naciendo) ctx.globalAlpha = Math.min(1, (t - m.naciendo) / 450);
  if (m.muerto) ctx.globalAlpha = Math.max(0, 1 - (t - m.muerto) / 420);
  if (m.hurt && t - m.hurt < 90) ctx.filter = 'brightness(2.2)';
  else if (flash) ctx.filter = 'brightness(1.8)';
  else if (m.dormido) ctx.filter = 'brightness(0.8)';
  cuadroEsc(ctx, img, q, m.x, m.y, izq, dy, hundido);
  ctx.restore();
}

// El suelo avisa dónde va a salir: la tierra se abomba en el centro, se raja hacia afuera (grietas oscuras con un filo
// de luz, como la pared rajada) y saltan terrones. Sale justo donde estás parado, así que las grietas pasan bien por
// fuera de tus pies. El suelo se ve en perspectiva: todo se aplasta en vertical.
const RAJAS = [[0.15, 24, 1], [0.95, 17, -1], [1.75, 21, 1], [2.6, 25, -1], [3.35, 19, 1], [4.2, 23, -1], [5.05, 18, 1], [5.75, 22, -1]]; // ángulo, largo y hacia dónde se tuerce
function avisoEscarabajo(ctx, p, e) {
  if (!p) return;
  const k = Math.min(1, e / (ESC_MS.aviso * 0.7)), x = Math.round(p.x), y = Math.round(p.y);
  const tb = e > ESC_MS.aviso * 0.55 ? (Math.floor(e / 45) % 2 ? 1 : -1) : 0; // al final tiembla
  ctx.save();
  ctx.fillStyle = 'rgba(6,5,14,0.6)'; ctx.beginPath(); ctx.ellipse(x + tb, y, 3 + 7 * k, (3 + 7 * k) * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 1;
  for (const pase of [0, 1]) {
    ctx.strokeStyle = pase ? '#05040a' : 'rgba(190,210,255,0.5)'; ctx.beginPath();
    for (const [g, L, b] of RAJAS) {
      const l = L * (0.25 + 0.75 * k), dx = Math.cos(g), dy = Math.sin(g) * 0.55, px = -Math.sin(g), py = Math.cos(g) * 0.55, o = (pase ? 0.5 : 1.5) + tb;
      const pt = (f, t) => [Math.round(x + dx * l * f + px * t) + o, Math.round(y + dy * l * f + py * t) + 0.5];
      const [a0, a1] = pt(0.15, 0), [b0, b1] = pt(0.45, 2 * b), [c0, c1] = pt(0.75, -1.5 * b), [d0, d1] = pt(1, 0.5 * b);
      ctx.moveTo(a0, a1); ctx.lineTo(b0, b1); ctx.lineTo(c0, c1); ctx.lineTo(d0, d1);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 9; i++) { // terrones que saltan
    const f = (e / 230 + i / 9) % 1, g = i * 0.7 + 0.3, r = 6 + (i % 4) * 4, alto = Math.sin(f * Math.PI) * (3 + k * 7), tx = Math.round(x + Math.cos(g) * r), ty = Math.round(y + Math.sin(g) * r * 0.55 - alto), w = i % 2 ? 1 : 2;
    ctx.fillStyle = '#9aa0c0'; ctx.fillRect(tx, ty, w, w); ctx.fillStyle = '#2e3048'; ctx.fillRect(tx, ty + w, w, 1);
  }
  ctx.restore();
}

// ---------- la Flor (CrossCode, ver calabozo/guarida/LEEME.md): semijefe del tramo 1 ----------
// La flor: cuadros enteros de 48×56 con los pies en (24, 53). Los brazos: cuadros enteros de 40×80 desde y 112, con la
// base en el suelo (los cuadros 0 a 4 salen del suelo y flexionan; 5 a 7 bajan, golpean y se deshacen).
const celdaF = (f, c) => [c * 48, f * 56, 48, 56];
export const FLOR_PIE = [24, 53];
export const FLOR = {
  quieta: [0, 1, 2, 3, 4, 5].map((c) => celdaF(0, c)), invoca: [0, 1, 2, 3, 4, 5].map((c) => celdaF(1, c)), golpe: celdaF(1, 6),
  cierra: [celdaF(0, 6), celdaF(0, 7)], capullo: [celdaF(0, 8), celdaF(0, 9)], abre: [celdaF(0, 10), celdaF(1, 8)],
  puno: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i * 40, 112, 40, 80]), punoPie: [[20, 49], [20, 49], [20, 49], [20, 49], [20, 49], [17, 78], [17, 78], [17, 78]],
};
export const FLOR_MS = {capullo: 2500, aviso: 900, sube: 450, arriba: 300, baja: 300};
export const PUNO_FIN = FLOR_MS.aviso + FLOR_MS.sube + FLOR_MS.arriba + FLOR_MS.baja;

// La Flor con los pies en (j.x, j.y). Usa de j: st y t, invoca (hasta cuándo llama a un puño), hurt y muerto.
export function dibujarFlor(ctx, img, j, t) {
  ctx.save(); ctx.fillStyle = 'rgba(10,8,20,0.35)'; ctx.beginPath(); ctx.ellipse(Math.round(j.x), Math.round(j.y), 15, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (!img) return;
  const F = FLOR, e = t - j.t; let q;
  if (j.muerto) q = F.golpe;
  else if (j.st === 'capullo') q = e < 160 ? F.cierra[Math.floor(e / 80)] : e > FLOR_MS.capullo - 240 ? F.abre[Math.min(1, Math.floor((e - FLOR_MS.capullo + 240) / 120))] : F.capullo[Math.floor(e / 300) % 2];
  else if (j.hurt && t - j.hurt < 150) q = F.golpe;
  else if (j.invoca > t) q = F.invoca[Math.min(5, Math.floor((360 - (j.invoca - t)) / 60))];
  else q = F.quieta[Math.floor(t / 120) % 6];
  ctx.save();
  if (j.muerto) ctx.globalAlpha = Math.max(0, 1 - (t - j.muerto) / 700);
  if (j.hurt && t - j.hurt < 90) ctx.filter = 'brightness(2)';
  const [sx, sy, sw, sh] = q;
  ctx.drawImage(img, sx, sy, sw, sh, Math.round(j.x) - FLOR_PIE[0], Math.round(j.y) - FLOR_PIE[1], sw, sh);
  ctx.restore();
}

// El aviso de un puño: un anillo morado en el suelo que crece 900 ms (el tamaño final es donde pega).
export function avisoPuno(ctx, p, t) {
  const e = t - p.t0; if (e >= FLOR_MS.aviso + FLOR_MS.sube + FLOR_MS.arriba) return;
  const k = Math.min(1, e / FLOR_MS.aviso), r = 5 + 9 * k, x = Math.round(p.x), y = Math.round(p.y), fuera = e > FLOR_MS.aviso;
  ctx.save();
  ctx.fillStyle = fuera ? 'rgba(20,6,40,0.45)' : `rgba(140,60,255,${(0.12 + 0.18 * k).toFixed(2)})`;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  if (!fuera) { ctx.lineWidth = 2; ctx.strokeStyle = e > FLOR_MS.aviso - 220 && Math.floor(e / 50) % 2 ? '#f3e6ff' : '#c27bff'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

// El brazo que sale del suelo en (p.x, p.y): sube por la tierra, flexiona arriba, golpea, se deshace.
export function dibujarPuno(ctx, img, p, t) {
  const e = t - p.t0 - FLOR_MS.aviso; if (!img || e < 0 || e >= PUNO_FIN - FLOR_MS.aviso) return;
  let i, dy = 0, hundido = false, a = 1;
  if (e < FLOR_MS.sube) { i = e < 90 ? 0 : 1 + Math.min(2, Math.floor((e - 90) / 120)); const k = Math.min(1, e / 250); dy = (1 - k) * (1 - k) * 50; hundido = true; }
  else if (e < FLOR_MS.sube + FLOR_MS.arriba) i = 3 + Math.floor((e - FLOR_MS.sube) / 150) % 2;
  else { const b = e - FLOR_MS.sube - FLOR_MS.arriba; i = 5 + Math.min(2, Math.floor(b / 100)); if (i === 7) a = Math.max(0, 1 - (b - 200) / 100); }
  const [sx, sy, sw, sh] = FLOR.puno[i], [ax, ay] = FLOR.punoPie[i];
  ctx.save(); ctx.globalAlpha = a; ctx.translate(Math.round(p.x), Math.round(p.y)); if (p.izq) ctx.scale(-1, 1);
  if (hundido) { ctx.beginPath(); ctx.rect(-ax, -ay - 2, sw, ay + 2); ctx.clip(); }
  ctx.drawImage(img, sx, sy, sw, sh, -ax, Math.round(dy) - ay, sw, sh);
  ctx.restore();
}

// ---------- el Taller ----------
// Púas del Taller (hoja calabozo/guarida/puzzle.png, objetos de puzzle de CrossCode): un taladro oscuro que sale del suelo,
// de la punta asomando (0) a entero (3). Pies al centro de la baldosa de 16x16 que ocupa.
export const PUAS_Q = [[74, 528, 19, 15], [54, 516, 13, 26], [30, 505, 12, 37], [7, 497, 10, 45]];
// el hueco del suelo, siempre (el taladro sale de ahí)
export function huecoPua(ctx, x, y) {
  ctx.fillStyle = 'rgba(10,8,18,0.75)'; ctx.fillRect(x + 4, y + 10, 8, 3); ctx.fillRect(x + 5, y + 9, 6, 5);
  ctx.fillStyle = 'rgba(224,138,44,0.55)'; ctx.fillRect(x + 4, y + 13, 8, 1);
}
// n: 1..4 (cuánto salió); 0 no dibuja
export function dibujarPua(ctx, img, x, y, n) {
  if (n <= 0) return; const q = PUAS_Q[Math.min(4, n) - 1];
  ctx.drawImage(img, q[0], q[1], q[2], q[3], Math.round(x + 8 - q[2] / 2), Math.round(y + 14 - q[3]), q[2], q[3]);
}
// del estado de la púa de siempre (pincho(g): fila 272 sube, fila 256 baja; f 0..7) a cuánto salió el taladro
export const nivelPua = (p) => (p.fila === 256 ? Math.max(0, 4 - Math.floor(p.f / 2)) : p.f === 0 ? 0 : p.f <= 2 ? 1 : p.f >= 7 ? 4 : p.f <= 4 ? 2 : 3);

// Bolas de energía del Taller (puzzle.png: el orbe morado, 4 cuadros de 25x25). Ruedan por el suelo: el centro va 6 px
// sobre su punto (x, y) y deja una estela. carga: 0..1 mientras se arma en la boca del carril (todavía no rueda).
export const BOLA_Q = [[132, 173, 25, 25], [164, 173, 25, 25], [196, 173, 25, 25], [228, 173, 25, 25]];
export function dibujarBola(ctx, img, b, t, carga = 1) {
  const q = BOLA_Q[Math.floor(t / 70) % 4], cx = Math.round(b.x), cy = Math.round(b.y - 6);
  ctx.save();
  if (carga >= 1) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(cx - 5, Math.round(b.y) - 1, 10, 2); }
  if (carga >= 1 && b.v) for (let i = 1; i <= 3; i++) { ctx.globalAlpha = 0.18 * (4 - i) / 3; ctx.drawImage(img, q[0], q[1], q[2], q[3], cx - 12, cy - 12 - Math.sign(b.v) * i * 6, q[2], q[3]); }
  ctx.globalAlpha = Math.min(1, 0.25 + 0.75 * carga);
  ctx.drawImage(img, q[0], q[1], q[2], q[3], cx - 12, cy - 12, q[2], q[3]);
  ctx.restore();
}
// Interruptor y teletransportes del Taller (teles.png: recorte de la hoja de puertas y teletransportes de CrossCode,
// bloque «Lab»). Interruptor: 5 cuadros de 32x20 de apagado (0) a encendido (4). Placa: el rombo azul de 31x32.
export function dibujarInterruptor(ctx, img, x, y, on, t0, t) {
  const f = !on ? 0 : Math.min(4, 1 + Math.floor((t - t0) / 60));
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(Math.round(x - 13), Math.round(y), 26, 3);
  ctx.drawImage(img, f * 32, 0, 32, 20, Math.round(x - 16), Math.round(y - 18), 32, 20);
  if (!on && Math.floor(t / 600) % 2) { ctx.fillStyle = 'rgba(224,138,44,0.5)'; ctx.fillRect(Math.round(x - 2), Math.round(y - 13), 4, 4); } // una luz que parpadea: está apagado
}
export function dibujarTele(ctx, img, x, y, t, pisando = 0) {
  ctx.drawImage(img, 33, 26, 31, 32, Math.round(x - 15), Math.round(y - 16), 31, 32);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const a = 0.18 + 0.12 * Math.sin(t / 220) + 0.5 * pisando; ctx.fillStyle = `rgba(120,200,255,${Math.min(0.8, a).toFixed(2)})`;
  ctx.fillRect(Math.round(x - 4), Math.round(y - 4), 8, 8); ctx.fillRect(Math.round(x - 1), Math.round(y - 10 - 10 * pisando), 2, Math.round(8 + 10 * pisando));
  ctx.restore();
}

// turista zanahoria (hoja karotto de CrossCode, cuadros de 56×56, pies abajo al centro; la hoja mira a la derecha)
const TC = (c, f) => [c * 56, f * 56, 56, 56];
export const TURISTA = {
  anda: [0, 1, 2, 3, 4, 5, 6, 7].map((c) => TC(c, 1)),
  foto: [TC(0, 5), TC(0, 3)],           // levanta la cámara y la tiene al ojo
  lanza: [0, 1, 2, 3].map((c) => TC(c, 4)),
  mira: [5, 6, 7].map((c) => TC(c, 4)), // el catalejo grande al hombro
  hurt: TC(1, 3),
};
export const TUR_MS = {foto: 700, flash: 260, lanza: 420, mira: 700, tras: 300};
export function dibujarTurista(ctx, img, m, t) {
  if (!img) return;
  const T = TURISTA, e = t - m.t;
  let q, brilla = false;
  if (m.hurt && t - m.hurt < 160 && !m.muerto) q = T.hurt;
  else if (m.st === 'foto') { q = T.foto[0]; brilla = true; }
  else if (m.st === 'flash') q = T.foto[1];
  else if (m.st === 'lanza') q = T.lanza[Math.min(3, Math.floor(e / (TUR_MS.lanza / 4)))];
  else if (m.st === 'mira') q = T.mira[Math.min(2, Math.floor(e / 160))];
  else if (m.st === 'tras') q = T.mira[2];
  else q = m.mueve ? T.anda[Math.floor((t + (m.fase || 0)) / 90) % 8] : T.anda[0];
  if (m.st === 'mira' && !m.muerto) { // aviso del catalejo: una línea larga que parpadea
    const al = 0.35 + 0.3 * Math.sin(t / 50), a = m.apuntaA || 0;
    ctx.save(); ctx.strokeStyle = `rgba(255,80,90,${al.toFixed(2)})`; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(m.x, m.y - 14); ctx.lineTo(m.x + Math.cos(a) * 320, m.y - 14 + Math.sin(a) * 320); ctx.stroke(); ctx.restore();
  }
  ctx.save();
  if (m.naciendo) ctx.globalAlpha = Math.min(1, (t - m.naciendo) / 450);
  if (m.muerto) ctx.globalAlpha = Math.max(0, 1 - (t - m.muerto) / 420);
  if (m.hurt && t - m.hurt < 90) ctx.filter = 'brightness(2.2)';
  else if (m.dormido) ctx.filter = 'brightness(0.8)';
  const [qx, qy, qw, qh] = q, x = Math.round(m.x), y = Math.round(m.y);
  if (m.izq) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(img, qx, qy, qw, qh, -28, y - 55, qw, qh); }
  else ctx.drawImage(img, qx, qy, qw, qh, x - 28, y - 55, qw, qh);
  ctx.restore();
  if (brilla && !m.muerto) { // el destello de la cámara antes del flash: crece y parpadea
    const k = Math.min(1, e / TUR_MS.foto), lx = x + (m.izq ? -12 : 12), ly = y - 34;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.4 + 0.6 * k) * (Math.floor(t / 70) % 2 ? 1 : 0.6);
    ctx.fillStyle = '#fff6d0'; const r = 1 + Math.round(k * 3);
    ctx.fillRect(lx - r, ly, r * 2 + 1, 1); ctx.fillRect(lx, ly - r, 1, r * 2 + 1); ctx.fillRect(lx - 1, ly - 1, 3, 3); ctx.restore();
  }
}
// lo que tira la turista en arco: cae donde estabas, con su sombra en el suelo
export function dibujarLanzado(ctx, mk, t) {
  const k = Math.min(1, (t - mk.t0) / mk.dur), x = mk.ox + (mk.x - mk.ox) * k, y0 = mk.oy + (mk.y - mk.oy) * k, y = y0 - Math.sin(k * Math.PI) * 46;
  ctx.fillStyle = '#3b2a22'; ctx.fillRect(Math.round(x) - 3, Math.round(y) - 6, 6, 6);
  ctx.fillStyle = '#e88a3a'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 5, 4, 4);
  ctx.fillStyle = '#5fb04a'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 8, 2, 2);
}

// espíritu de fuego (hoja mizree de CrossCode): prendido flota; apagado es una forma oscura que rueda y embiste
const EC = (c, y, h) => [c * 48, y, 48, h];
export const ESPIRITU = {
  prendido: [0, 1, 2, 3, 4, 5, 6, 7].map((c) => EC(c, 0, 74)),
  dispara: [8, 9, 10].map((c) => EC(c, 74, 74)),
  prende: [[195, 229, 57, 59], [257, 231, 62, 56]], // el aura al volver a prenderse
  apagado: [0, 1, 2, 3].map((c) => EC(c, 290, 54)),
  aviso: [EC(7, 346, 56), EC(8, 346, 56)],
  embiste: [10, 11, 12, 13].map((c) => EC(c, 346, 56)),
};
export const APAGA = 0.4, VUELVE = 5000, ESP_MS = {dispara: 300, prende: 320, aviso: 500, embiste: 700};
export function dibujarEspiritu(ctx, img, m, t) {
  if (!img) return;
  const S = ESPIRITU, e = t - m.t, f = (m.fase || 0);
  let q, alto, bob = 0;
  if (m.st === 'prende') { q = S.prende[Math.min(1, Math.floor(e / (ESP_MS.prende / 2)))]; alto = q[3] - 2; }
  else if (m.st === 'apagado') { q = S.apagado[Math.floor((t + f) / 120) % 4]; alto = 50; }
  else if (m.st === 'aviso') { q = S.aviso[Math.floor(t / 80) % 2]; alto = 52; }
  else if (m.st === 'embiste') { q = S.embiste[Math.min(3, Math.floor(e / 90)) % 4]; alto = 52; }
  else { // prendido: flota y, al disparar, se encoge
    q = m.tiroT && t - m.tiroT < ESP_MS.dispara ? S.dispara[Math.min(2, Math.floor((t - m.tiroT) / 100))] : S.prendido[Math.floor((t + f) / 110) % 8];
    alto = 72; bob = Math.round(Math.sin((t + f) / 260) * 2) - 4;
  }
  if (m.st === 'aviso' && !m.muerto) { // aviso de la embestida: la misma línea de los que embisten
    const al = 0.35 + 0.3 * Math.sin(t / 50), a = m.apuntaA || 0;
    ctx.save(); ctx.strokeStyle = `rgba(255,80,90,${al.toFixed(2)})`; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(m.x, m.y - 8); ctx.lineTo(m.x + Math.cos(a) * 110, m.y - 8 + Math.sin(a) * 110); ctx.stroke(); ctx.restore();
  }
  ctx.save();
  if (m.naciendo) ctx.globalAlpha = Math.min(1, (t - m.naciendo) / 450);
  if (m.muerto) ctx.globalAlpha = Math.max(0, 1 - (t - m.muerto) / 420);
  const filtros = [];
  if (m.k === 'C' && m.st !== 'apagado' && m.st !== 'aviso' && m.st !== 'embiste') filtros.push('hue-rotate(185deg) saturate(1.2)'); // la llama fría
  if (m.hurt && t - m.hurt < 90) filtros.push('brightness(2.2)');
  else if (m.dormido) filtros.push('brightness(0.8)');
  if (filtros.length) ctx.filter = filtros.join(' ');
  const [qx, qy, qw, qh] = q, x = Math.round(m.x), y = Math.round(m.y) + bob;
  if (m.izq) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(img, qx, qy, qw, qh, -Math.round(qw / 2), y - alto, qw, qh); }
  else ctx.drawImage(img, qx, qy, qw, qh, x - Math.round(qw / 2), y - alto, qw, qh);
  ctx.restore();
}

// ---------- las Fraguas (tramo 3) ----------
// Hoja calabozo/grieta/fraguas.png (Páramo Bermellón): lava (lisa y con vetas), placas de metal de los puentes y la
// piedra agrietada del puente que se cae.
export const LAVA_Q = {orilla: [[208, 192, 16, 16], [224, 192, 16, 16], [240, 192, 16, 16], [256, 192, 16, 16]], lisa: [224, 176, 16, 16], vetas: [272, 192, 16, 16], placa: [16, 336, 16, 16], placa2: [80, 320, 16, 16], piedra: [16, 32, 16, 16]};
// Un rectángulo [x, y, w, h] relleno con baldosas de 16, recortadas al borde.
function rellenar(ctx, img, [x, y, w, h], elige) {
  for (let j = 0; j < h; j += 16) for (let i = 0; i < w; i += 16) { const q = elige(x + i, y + j), cw = Math.min(16, w - i), ch = Math.min(16, h - j); ctx.drawImage(img, q[0], q[1], cw, ch, x + i, y + j, cw, ch); }
}
// Lava: dos cuadros que se alternan lento (las vetas cambian de baldosa), un borde oscuro y un brillo que respira.
export function dibujarLava(ctx, img, q, t) {
  const f = Math.floor(t / 650) % 2;
  rellenar(ctx, img, q, (x, y) => ((x * 7 + y * 13) / 16 + f) % 2 === 0 ? LAVA_Q.vetas : LAVA_Q.lisa);
  const [x, y, w, h] = q;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,90,120,${(0.14 + 0.07 * Math.sin(t / 420)).toFixed(3)})`; ctx.fillRect(x, y, w, h);
  // corrientes: vetas claras que avanzan despacio y burbujas que se inflan y revientan
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let j = 0; j < h; j += 12) { const ph = (x * 31 + j * 17) % 97, d = ((t / 90 + ph) % (w + 40)) - 20;
    ctx.fillStyle = 'rgba(255,170,150,.28)'; ctx.fillRect(x + d, y + j + (ph % 7), 14, 1); ctx.fillRect(x + d + 5, y + j + (ph % 7) + 1, 6, 1); }
  for (let k = 0; k < Math.max(1, (w * h) / 2600); k++) { const sx = (x * 13 + k * 53) % 997, cyc = (t / 1400 + sx / 97) % 1, bx = x + 9 + (sx * 7) % Math.max(1, w - 18), by = y + 22 + (sx * 11) % Math.max(1, h - 30), r = 1 + cyc * 3;
    ctx.fillStyle = `rgba(255,200,170,${(0.55 * (1 - cyc)).toFixed(2)})`; ctx.fillRect(bx - r, by, 2 * r, 1); ctx.fillRect(bx, by - r, 1, 2 * r); }
  ctx.restore();
  // un foso en la plataforma: arriba la cara de metal de la plataforma cae al fango (con la orilla de roca rosada),
  // a los lados el canto oscuro, y todo el hueco va enmarcado con el filo rojo encendido.
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const alto = Math.min(20, h >> 1);
  for (let i = 0; i < w; i += 16) { const sx = ((x + i) / 16 | 0) % 2 ? 96 : 80; ctx.drawImage(img, sx, 352, 16, alto, x + i, y, 16, alto); ctx.drawImage(img, (i / 16 | 0) % 5 * 16, 400, 16, 12, x + i, y + alto - 4, 16, 12); }
  for (let k = 0; k < 8; k++) { ctx.fillStyle = `rgba(30,2,14,${(0.4 * (1 - k / 8)).toFixed(2)})`; ctx.fillRect(x, y + alto + 8 + k, w, 1); }
  ctx.fillStyle = '#140a16'; ctx.fillRect(x, y, 4, h); ctx.fillRect(x + w - 4, y, 4, h);
  ctx.restore();
  ctx.save(); ctx.shadowColor = '#ff2850'; ctx.shadowBlur = 5; ctx.fillStyle = '#ff3d5e';
  ctx.fillRect(x + 3, y - 1, w - 6, 1); ctx.fillRect(x + 3, y + h, w - 6, 1); ctx.fillRect(x - 1, y + 3, 1, h - 6); ctx.fillRect(x + w, y + 3, 1, h - 6);
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) for (let k = 0; k < 3; k++) ctx.fillRect(cx + dx * k - (dx < 0 ? 1 : 0) - dx, cy + dy * (2 - k) - (dy < 0 ? 1 : 0) - dy, 1, 1);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,225,235,.5)'; ctx.fillRect(x + 3, y + h + 1, w - 6, 1);
}
// Puente: placas de metal con baranda en los lados largos. piedra: el puente angosto de la escondida (piedra agrietada).
// sin(i): el tramo i de 16 px (contando desde arriba o desde la izquierda) ya se cayó y ahí se ve la lava.
export function dibujarPuente(ctx, img, q, piedra = false, sin = null, t = 0) {
  const [x, y, w, h] = q, largoX = w > h, n = Math.ceil((largoX ? w : h) / 16);
  for (let i = 0; i < n; i++) {
    const r = largoX ? [x + 16 * i, y, Math.min(16, w - 16 * i), h] : [x, y + 16 * i, w, Math.min(16, h - 16 * i)];
    if (sin && sin(i)) { dibujarLava(ctx, img, r, t); continue; }
    rellenar(ctx, img, r, (px, py) => piedra ? LAVA_Q.piedra : ((px + py) / 16) % 4 === 3 ? LAVA_Q.placa2 : LAVA_Q.placa);
    ctx.fillStyle = piedra ? '#3a1a26' : '#2a1a2a';
    if (largoX) { ctx.fillRect(r[0], y, r[2], 2); ctx.fillRect(r[0], y + h - 2, r[2], 2); ctx.fillStyle = piedra ? '#c8a098' : '#a38178'; ctx.fillRect(r[0], y + 2, r[2], 1); }
    else { ctx.fillRect(x, r[1], 2, r[3]); ctx.fillRect(x + w - 2, r[1], 2, r[3]); ctx.fillStyle = piedra ? '#c8a098' : '#a38178'; ctx.fillRect(x + 2, r[1], 1, r[3]); }
  }
}

// ---------- el Gólem de magma (CrossCode, ver calabozo/guarida/LEEME.md): semijefe del tramo 3 ----------
// Celdas de 72×72 con los pies en (36, 66). La fila 3 mira a la derecha y la fila 4 a la izquierda (se dan vuelta según la embestida).
const celdaG = (f, c) => [c * 72, f * 72, 72, 72];
export const GOLEM_PIE = [36, 66];
export const GOLEM = {
  anda: [0, 1, 2, 3, 4, 5, 6, 7].map((c) => celdaG(2, c)), agacha: [1, 2, 3].map((c) => celdaG(3, c)), carga: [celdaG(3, 3), celdaG(3, 4)],
  aturdido: celdaG(4, 5), alza: [0, 1, 2, 3, 4].map((c) => celdaG(5, c)), gira: [3, 4, 5, 6, 7, 8].map((c) => celdaG(6, c)),
  piernas: [80, 434, 32, 24], muere: [5, 6, 7, 8, 9].map((c) => celdaG(5, c)),
};
export const GOLEM_MS = {agacha: 700, carga: 900, aturdido: 900, alza: 600, gira: 900, vel: 240, garras: 34};

// El aviso bajo el Gólem: la línea roja de la embestida (j.ax, j.ay hasta j.hasta) o el anillo de las garras.
export function avisoGolem(ctx, j, t) {
  const e = t - j.t, x = Math.round(j.x), y = Math.round(j.y);
  ctx.save();
  if (j.st === 'agacha') {
    const k = Math.min(1, e / GOLEM_MS.agacha), L = j.hasta || 200, bl = e > GOLEM_MS.agacha - 220 && Math.floor(e / 50) % 2;
    ctx.translate(x, y); ctx.rotate(Math.atan2(j.ay, j.ax));
    ctx.fillStyle = `rgba(255,60,40,${(0.10 + 0.15 * k).toFixed(2)})`; ctx.fillRect(0, -9, L * k, 18);
    ctx.fillStyle = bl ? '#ffe2c8' : '#ff4a2a'; ctx.fillRect(0, -9, L * k, 2); ctx.fillRect(0, 7, L * k, 2);
  } else if (j.st === 'garras') {
    const R = GOLEM_MS.garras, fuera = e >= GOLEM_MS.alza, k = Math.min(1, e / GOLEM_MS.alza);
    ctx.fillStyle = fuera ? 'rgba(255,80,30,0.22)' : `rgba(255,70,40,${(0.08 + 0.14 * k).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    if (!fuera) { ctx.lineWidth = 2; ctx.strokeStyle = e > GOLEM_MS.alza - 220 && Math.floor(e / 50) % 2 ? '#ffe2c8' : '#ff5a2a'; ctx.beginPath(); ctx.ellipse(x, y, R * (0.4 + 0.6 * k), R * 0.55 * (0.4 + 0.6 * k), 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
}

// El Gólem con los pies en (j.x, j.y). Usa de j: st, t, ax (hacia dónde embiste), mueve (si camina), hurt y muerto.
export function dibujarGolem(ctx, img, j, t) {
  ctx.save(); ctx.fillStyle = 'rgba(10,8,20,0.35)'; ctx.beginPath(); ctx.ellipse(Math.round(j.x), Math.round(j.y), 18, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (!img) return;
  const G = GOLEM, e = t - j.t, x = Math.round(j.x), y = Math.round(j.y); let q, voltea = false, dx = 0;
  if (j.muerto) q = G.muere[Math.min(4, Math.floor((t - j.muerto) / 110))];
  else if (j.st === 'agacha') { q = G.agacha[Math.min(2, Math.floor(e / 160))]; voltea = j.ax < 0; }
  else if (j.st === 'carga') { q = G.carga[Math.floor(e / 90) % 2]; voltea = j.ax < 0; }
  else if (j.st === 'aturdido') { q = G.aturdido; dx = e < 300 ? Math.round(Math.sin(e / 18) * 2) : 0; voltea = j.ax > 0; }
  else if (j.st === 'garras' && e < GOLEM_MS.alza) q = G.alza[Math.min(4, Math.floor(e / 120))];
  else if (j.st === 'garras') q = 'gira';
  else q = G.anda[j.mueve ? Math.floor(t / 110) % 8 : 0];
  ctx.save();
  if (j.muerto) ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - j.muerto - 550) / 500);
  if (j.hurt && t - j.hurt < 90) ctx.filter = 'brightness(2)';
  ctx.translate(x + dx, y); if (voltea) ctx.scale(-1, 1);
  if (q === 'gira') {
    const [px, py, pw, ph] = G.piernas, [sx, sy, sw, sh] = G.gira[Math.floor(e / 60) % 6];
    ctx.drawImage(img, px, py, pw, ph, -16, -ph + 1, pw, ph);
    ctx.drawImage(img, sx, sy, sw, sh, -GOLEM_PIE[0], -69, sw, sh);
  } else { const [sx, sy, sw, sh] = q; ctx.drawImage(img, sx, sy, sw, sh, -GOLEM_PIE[0], -GOLEM_PIE[1], sw, sh); }
  ctx.restore();
}

// ---------- el Coloso (CrossCode, ver calabozo/guarida/LEEME.md): jefe de la Guarida larga ----------
// El cuerpo armado se dibuja con su esquina de arriba en (j.cx - 205, j.baja - 90): empotrado en la pared del fondo.
export const COLOSO = {cuerpo: [0, 1107, 410, 320], puno: [367, 330, 65, 57], palma: [624, 419, 77, 86], dedo: [443, 541, 77, 65], vert: [828, 157, 34, 143]};
export const COLOSO_MS = {piensa: 1100, apunta: 900, cae: 120, suelo: 1300, vuelve: 500, aviso: 900, barre: 1000, mira: 700, agacha: 4000};
const FASE_COL = ['#ff7a2a', '#c8a070', '#b070ff', '#5fe0a0'];
export function dibujarColoso(ctx, img, j, t) {
  if (!img) return;
  const [sx, sy, sw, sh] = COLOSO.cuerpo, x = Math.round(j.cx - sw / 2), y = Math.round(j.baja || 0) - 90 + Math.round(Math.sin(t / 700) * 2);
  ctx.save();
  if (j.muerto) ctx.globalAlpha = Math.max(0, 1 - (t - j.muerto) / 1500);
  if (j.hurt && t - j.hurt < 90 && j.st === 'agacha') ctx.filter = 'brightness(1.8)';
  ctx.drawImage(img, sx, sy, sw, sh, x, y, sw, sh);
  ctx.filter = 'none';
  if (j.brillaVert > t) { const [vx, vy, vw, vh] = COLOSO.vert; ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t / 60); ctx.drawImage(img, vx, vy, vw, vh, x + 205 - vw / 2, y + 120, vw, vh); }
  ctx.restore();
}
// Una mano suelta en (m.x, m.y) (el centro de la mano). forma: puno | palma | dedo.
export function dibujarMano(ctx, img, m, t) {
  ctx.save(); ctx.fillStyle = 'rgba(10,8,20,0.3)'; ctx.beginPath(); ctx.ellipse(Math.round(m.x), Math.round(m.sy ?? m.y + 26), 18, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (!img) return;
  const [sx, sy, sw, sh] = COLOSO[m.forma || 'puno'];
  ctx.save(); ctx.translate(Math.round(m.x), Math.round(m.y)); if (m.lado < 0) ctx.scale(-1, 1);
  if (m.st === 'aturdida') { ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t / 80); ctx.rotate(0.5); }
  if (m.hurt && t - m.hurt < 90) ctx.filter = 'brightness(2)';
  ctx.drawImage(img, sx, sy, sw, sh, -Math.round(sw / 2), -Math.round(sh / 2), sw, sh);
  ctx.restore();
}
// Los avisos en el suelo: la sombra del puño, la fila de la palma y la línea del dedo. fase = color de la fase.
export function avisoMano(ctx, m, t, fase, X0, X1) {
  const e = t - m.t, col = FASE_COL[fase % 4], bl = Math.floor(e / 60) % 2;
  ctx.save();
  if (m.st === 'apunta') { const k = Math.min(1, e / COLOSO_MS.apunta), r = 8 + 18 * k; ctx.fillStyle = `rgba(20,6,30,${(0.15 + 0.35 * k).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(m.tx, m.ty, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = k > 0.75 && bl ? '#fff' : col; ctx.stroke(); }
  if (m.st === 'aviso') { const k = Math.min(1, e / COLOSO_MS.aviso); ctx.fillStyle = `rgba(255,60,40,${(0.08 + 0.16 * k).toFixed(2)})`; ctx.fillRect(X0, m.fila - 16, X1 - X0, 32); ctx.fillStyle = k > 0.75 && bl ? '#fff' : col; ctx.fillRect(X0, m.fila - 16, X1 - X0, 2); ctx.fillRect(X0, m.fila + 14, X1 - X0, 2); }
  if (m.st === 'mira') { const k = Math.min(1, e / COLOSO_MS.mira); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.fillStyle = k > 0.75 && bl ? '#fff' : col; ctx.globalAlpha = 0.35 + 0.5 * k; ctx.fillRect(0, -1, 420 * k, 3); }
  ctx.restore();
}
