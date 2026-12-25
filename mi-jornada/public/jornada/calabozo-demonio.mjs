// El Hambre en cada pantalla: la mano que aplasta el portal, la caverna de lava, las paredes que se caen, el piso que se parte y los saltos entre
// pedazos, la cara, las dos manos, y al final la grieta por donde se ve la Cripta dormida. La pelea la piensa calabozo-hambre.mjs en la pantalla del
// anfitrión; aquí cada quien la dibuja y decide si lo tocaron. El arte sale de art/jefes/demonio.py y foso.py.
import {HAM, PED, areaHambre, pedazoDe, estadoPedazo, pisaHambre, moverHambre, vecinoFirme, blancosHambre, rayoEn, hiereHambre, empujaCara, manosQuietas, cuadroHambre, cuadroMano} from './calabozo-hambre.mjs';
const W = 288, H = 236, PX = 144, PY = 218, MW = 144, MH = 160, MX = 72, MY = 142, AW = HAM.w, AH = HAM.h, CX = HAM.cx, TAU = Math.PI * 2;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, k) => a + (b - a) * k, suave = (k) => k * k * (3 - 2 * k), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LLEGA = {calla: 900, sombra: 1500, cae: 2700, tarda: 150, alto: 240}; // antes de la pelea: silencio, la sombra crece sobre el portal y cae la mano
const FIN = {estalla: 1500, piedra: 2900, hunde: 3500, enfria: 3900, listo: 6100, raja: 700, abre: 1700, mira: 5200}, GRIETA = {x: 304, y: 350, w: 112, h: 47};
const EN_LAVA = {hunde: 1, busca: 1, agarra: 1}, CAIDAS = [[86, 20], [350, 9], [506, 24]]; // CAIDAS: las tres cascadas de lava del fondo

export function crearDemonio(J) {
  const c = () => J.clock(), t = () => J.clock() - J.atras(), suyo = (j) => !!(j && j.otro === 'demonio'), img = (n) => J.cosas()?.[n], pinta = (im, ...a) => { if (im) J.ctx().drawImage(im, ...a); };
  let llega = null, foso = 0, dueno = null, pz = [], vis = [], sc = 0, cuerno = 1, noche = 0, normal = 0, borde = 0, pres = 0, polvo = 0, chispa = 0, fin = null, hojas = {}, orilla = 0, cura = 0, tramo = 0, velo = [1, 1];
  const una = (o, n) => { if (o.n >= n) return false; o.n = n; return true; };
  const nuevo = (j) => { dueno = j; pres = borde = noche = 0; vis = []; fin = null; pz = [0, 1, 2].map((n) => ({jefe: true, dueno: j, n, x: 0, y: 0, r: 20, esc: 1, hp: 1, max: 1, st: '', f: 1, pesa: 0})); };

  // ---------- hojas preparadas una sola vez ----------
  const lienzo = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
  function manoDeshecha() { // la muñeca no se corta: se deshace en tramado
    const im = img('demonio-mano'); if (!im || hojas.mano) return hojas.mano || im; const k = hojas.mano = lienzo(im.width, im.height), g = k.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, im.width, im.height), a = d.data; for (let y = 0; y < im.height; y++) { const f = y % MH, q = (f - 139) / 18 * 16; if (f < 139 || Math.floor(y / MH) === 5) continue; for (let x = 0; x < im.width; x++) if (BAYER[(f & 3) * 4 + (x & 3)] < q) a[(y * im.width + x) * 4 + 3] = 0; } g.putImageData(d, 0, 0); return k;
  }
  function dosCapas() { // los cuernos aparte de la cara: si te tapan, se transparentan
    const im = J.hoja('demonio'); if (!im) return null; if (hojas.cuernos) return hojas; const w = im.width, h = im.height, A = lienzo(w, h), B = lienzo(w, h), ga = A.getContext('2d', {willReadFrequently: true}), gb = B.getContext('2d'); ga.drawImage(im, 0, 0);
    const d = ga.getImageData(0, 0, w, h), a = d.data, o = gb.createImageData(w, h), b = o.data;
    for (let y = 0; y < h; y++) { const f = y % H; if (f > 132) continue; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (a[i + 3] < 9 || Math.abs(x % W - PX) < (f < 66 ? 0 : 47)) continue; if (f < 66 || a[i] > a[i + 2] + 8 || (a[i] < 60 && f < 104)) { for (let k = 0; k < 4; k++) b[i + k] = a[i + k]; a[i + 3] = 0; } } }
    ga.putImageData(d, 0, 0); gb.putImageData(o, 0, 0); return (hojas = {...hojas, cara: A, cuernos: B});
  }
  function pedazosRojos() { const im = img('foso-pedazos'); if (!im || hojas.rojo) return hojas.rojo; const k = hojas.rojo = lienzo(im.width, im.height), g = k.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ff6a2a'; g.fillRect(0, 0, k.width, k.height); return k; }

  // ---------- la caverna ----------
  function lava(q, frio) {
    const ctx = J.ctx(), v = J.vista(), im = img('foso-lava'), f = Math.floor(q / 260) % 4, dy = Math.floor(q / 110) % 96, g = Number.isInteger(sc) ? 0 : 0.6; if (!im) { ctx.fillStyle = '#4a130c'; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); return; }
    for (let y = Math.floor((v.y0 - dy) / 96) * 96 + dy; y < v.y1; y += 96) for (let x = Math.floor(v.x0 / 96) * 96; x < v.x1; x += 96) ctx.drawImage(im, f * 96, 0, 96, 96, x, y, 96 + g, 96 + g); // con el zoom a medio camino se verían las costuras
    if (frio > 0) { ctx.fillStyle = `rgba(26,20,34,${0.88 * frio})`; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); }
  }
  function cascadas(q, frio) { const ctx = J.ctx(); ctx.fillStyle = '#ffe58a'; for (const [n, [x, w]] of CAIDAS.entries()) for (let i = 0; i < 5; i++) { const y = (q * 0.085 + i * 15 + n * 7) % 72, px = x + 3 + (i * 7 + n * 3) % Math.max(1, w - 6); ctx.globalAlpha = 0.75 * (1 - frio) * Math.min(1, (72 - y) / 16); ctx.fillRect(Math.round(px), Math.round(y) - 6, 1 + (i & 1), 7); } ctx.globalAlpha = 1; }
  function piso(j, q) {
    const ctx = J.ctx(), F = img('foso'), M = img('foso-muros'), mu = j?.mu || [0, 0, 0], pe = j?.pe, frio = fin?.frio || 0, roto = (k) => mu[k] && q >= mu[k];
    if (!pe) pinta(F, 0, 0); else pinta(F, 0, 0, AW, 73, 0, 0, AW, 73); cascadas(q, frio);
    if (pe) { const P = img('foso-pedazos'), R = pedazosRojos(); for (const i of [0, 1, 2, 3, 6, 4, 5]) { const [st, k] = estadoPedazo(j, i, q); if (st === 'abajo') continue; let dx = 0, dy = 0, al = 1, ro = 0;
      if (st === 'tiembla') { dx = Math.round(Math.sin(c() / 15 + i) * (0.6 + k)); ro = (0.12 + 0.3 * k) * (Math.sin(c() / (90 - 55 * k)) > 0 ? 1 : 0.35); } else if (st === 'hunde') { dy = Math.round(k * k * 34); al = 1 - k ** 3; ro = 0.45 + 0.5 * k; } else if (st === 'sube') { dy = Math.round((1 - suave(k)) * 24); al = Math.min(1, k * 1.7); ro = 0.7 * (1 - k); }
      const a = [(i % 4) * 168, (i >> 2) * 128, 168, 128, PED[i][0] - 84 + dx, PED[i][1] - 56 + dy, 168, 128]; ctx.globalAlpha = al; pinta(P, ...a); if (ro > 0.02) { ctx.globalAlpha = al * ro; pinta(R, ...a); } } ctx.globalAlpha = 1; return; }
    const cae = (k) => (roto(k) ? 1 : 0); pinta(M, 0, 60 * cae(2), 376, 50, 116, 34, 376, 50); pinta(M, 376 + 24 * cae(0), 0, 20, 206, 116, 54, 20, 206); pinta(M, 424 + 24 * cae(1), 0, 20, 206, 472, 54, 20, 206);
  }
  function espuma(x, y, rx, q, frio = 0) { // la lava sube y baja donde algo la atraviesa
    if (frio >= 1) return; const ctx = J.ctx(); ctx.globalAlpha = 1 - frio; for (let i = -rx; i <= rx; i += 2) { const k = Math.sqrt(1 - (i / rx) ** 2), h = Math.round(k * 5 + Math.sin(i * 0.7 + q / 130) * 1.6 + Math.sin(i * 0.31 - q / 210) * 1.4); if (h < 1) continue; const px = Math.round(x + i), py = Math.round(y + k * 5); ctx.fillStyle = '#a8301c'; ctx.fillRect(px, py - h - 1, 2, h + 3); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(px, py - h, 2, h); if (h > 3) { ctx.fillStyle = '#ffe07a'; ctx.fillRect(px, py - h, 2, 1); } } ctx.globalAlpha = 1;
  }

  // ---------- la cara y las manos ----------
  function laCara(j) {
    const L = dosCapas(), q = t(); if (!L?.cuernos) return; const ctx = J.ctx(), [f, col] = cuadroHambre(j, q), m = j.muerto ? c() - j.muerto : -1, tem = m >= 0 && m < FIN.estalla ? Math.round(Math.sin(c() / 13) * 2.4) : j.st === 'cambia' && q - j.t < 420 ? Math.round(Math.sin(c() / 14) * 2) : 0;
    const x0 = Math.round(j.x) - PX + tem, y0 = Math.round(j.y + (fin?.baja || 0)) - PY, corte = j.bo ? j.bo[1] + 46 : 1e9, alto = lim(corte - y0, 0, H); if (alto < 4 || y0 > J.vista().y1) return; const hit = pz[0] && pz[0].hurt && c() - pz[0].hurt < 80 && !j.muerto;
    ctx.save(); if (hit) ctx.filter = `brightness(${pz[0].f < 1 ? 1.25 : 1.75})`; ctx.drawImage(L.cara, col * W, f * H, W, alto, x0, y0, W, alto); ctx.globalAlpha = cuerno; ctx.drawImage(L.cuernos, col * W, f * H, W, Math.min(alto, 134), x0, y0, W, Math.min(alto, 134)); ctx.restore();
    if (!j.muerto && (f === 0 || f === 1 || f === 4 || f === 5)) { const yo = J.yo(), r = f === 1 || f === 5, dx = lim((yo.x - j.x) / 26, -6, 6), dy = lim((yo.y - j.y + 160) / 60, -2, 1); for (const s of [r ? -26 : -25, r ? 24 : 25]) { const px = Math.round(j.x + tem + s + dx), py = Math.round(j.y - (r ? 90 : 80) + dy); ctx.fillStyle = '#3a0a10'; ctx.fillRect(px - 1, py - (r ? 1 : 3), 3, r ? 3 : 6); } } // te sigue con la mirada
    const base = j.bo ? j.bo[1] + 44 : j.y + 2 + (fin?.baja || 0); if (base < AH + 20 && !(m > FIN.hunde + 1600)) espuma(j.x + tem, base, j.bo ? 74 : 56, q, fin?.frio || 0);
  }
  function laMano(m, i) {
    const im = manoDeshecha(); if (!im) return; const j = J.jefe(), ctx = J.ctx(), q = t(), [f, col] = cuadroMano(m, q), v = vis[i] || m, e = q - m.t, tem = m.st === 'clavado' && e > (m.queda || HAM.puno.queda) - 420 ? Math.round(Math.sin(c() / 16)) : m.st === 'dolor' ? Math.round(Math.sin(c() / 20) * 1.4) : 0, h = pz[i + 1]?.hurt, hit = h && c() - h < 80;
    ctx.save(); ctx.globalAlpha = velo[i]; ctx.translate(Math.round(v.x) + tem, Math.round(v.y + 45 - v.z)); if (m.s < 0) ctx.scale(-1, 1); if (hit) ctx.filter = 'brightness(1.75)'; ctx.drawImage(im, col * MW, f * MH, MW, MH, -MX, -MY, MW, MH); ctx.restore(); if (EN_LAVA[m.st] && v.z < 20 && !(j?.pe && m.st !== 'agarra')) espuma(v.x, v.y + 47, 24, q + i * 300, fin?.frio || 0);
  }
  function laRoca(r) { const [x0, y0, x1, y1, t0, dur] = r, k = lim((t() - t0) / dur, 0, 1), im = img('demonio-mano'), x = mez(x0, x1, k), y = mez(y0, y1, k) - Math.sin(k * Math.PI) * 88; J.sombra(x1, y1, 8 + 16 * k); pinta(im, (Math.floor(k * 11) % 3) * MW, 5 * MH, MW, MH, Math.round(x) - MX + 2, Math.round(y) - MY + 30, MW, MH); }
  function laBrasa(mk) { const im = img('brasa'), k = lim((c() - mk.t0) / mk.dur, 0, 1), y = mk.y - 5 - 190 * (1 - k), ctx = J.ctx(); J.sombra(mk.x, mk.y, 3 + 6 * k); for (const [d, a] of [[26, 0.22], [17, 0.4], [9, 0.65], [0, 1]]) { ctx.globalAlpha = a; if (d) { ctx.fillStyle = d > 20 ? '#c8402a' : '#ffab3d'; ctx.fillRect(Math.round(mk.x) - 2, Math.round(y) - d - 4, 4, 8); } else if (im) for (const [ox, oy] of [[-9, -10], [0, -10], [-4, -14], [-4, -6]]) ctx.drawImage(im, (Math.floor(c() / 80) % 2) * 9, 0, 9, 9, Math.round(mk.x) + ox, Math.round(y) + oy, 9, 9); } ctx.globalAlpha = 1; }
  function elRayo(j) {
    const r = rayoEn(j, t()), ctx = J.ctx(); if (!r) return; const co = Math.cos(r.a), s = Math.sin(r.a); if (!r.arde) { ctx.globalAlpha = 0.45 + 0.55 * r.k; J.franja(ctx, {x: r.x + co * 16, y: r.y + s * 16, a: r.a, largo: HAM.mira.largo - 16, ancho: 16, t: c()}); ctx.fillStyle = '#d8f4ff'; ctx.globalAlpha = 0.35 + 0.6 * r.k * (Math.sin(c() / 45) > 0 ? 1 : 0.5); for (let d = 14 + Math.floor(c() / 20) % 7; d < HAM.mira.largo; d += 7) ctx.fillRect(Math.round(r.x + co * d) - 1, Math.round(r.y + s * d) - 1, 2, 2); ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) { const a = i * 1.05 + c() / 300, d = 30 * (1 - ((c() / 420 + i / 6) % 1)); ctx.fillRect(Math.round(r.x + Math.cos(a) * d), Math.round(r.y + Math.sin(a) * d), 2, 2); } return; }
    J.haz(ctx, {x: r.x, y: r.y, a: r.a, largo: HAM.mira.largo, k: 0.1 + 0.1 * Math.sin(c() / 30), gama: 'rayo', sc: 1, ancho: 17}); ctx.fillStyle = '#ffffff'; const b = 7 + Math.round(Math.sin(c() / 35) * 1.5); ctx.fillRect(Math.round(r.x) - b, Math.round(r.y) - 2, b * 2, 4); ctx.fillRect(Math.round(r.x) - 2, Math.round(r.y) - b, 4, b * 2);
  }
  function carril(j) { // por dónde pasa el manotazo: flechas que corren
    if (!j.ca) return; const [y, h, s, t0] = j.ca, ctx = J.ctx(), [x0, , x1] = areaHambre(j), e = t() - t0, al = Math.min(1, e / 160) * (0.4 + 0.25 * Math.sin(c() / 60)); const k = hojas['ca' + h] ||= (() => { const cv = lienzo(28, h * 2), g = cv.getContext('2d'); for (let i = 0; i < h * 2; i++) { const d = Math.round(Math.abs(i - h) * 0.45); for (const [q, col] of [[0, '#c8283c'], [1, '#ff6a54']]) { g.fillStyle = col; g.fillRect(((22 - d + q * 6) % 28 + 28) % 28, i, q ? 2 : 6, 1); } } return cv; })();
    const pone = (a, b, dir) => { const n = Math.floor(c() / 9) % 28; ctx.save(); ctx.globalAlpha = al; ctx.beginPath(); ctx.rect(Math.min(a, b), Math.round(y) - h, Math.abs(b - a), h * 2); ctx.clip(); for (let d = -28 + n; d < Math.abs(b - a) + 28; d += 28) { ctx.save(); ctx.translate(Math.round(a + dir * d), Math.round(y) - h); if (dir < 0) ctx.scale(-1, 1); ctx.drawImage(k, 0, 0); ctx.restore(); } ctx.globalAlpha = Math.min(1, al * 1.7); ctx.fillStyle = '#ff6a54'; for (const yy of [y - h, y + h - 1]) for (let d = 0; d < Math.abs(b - a); d += 8) ctx.fillRect(Math.round(Math.min(a, b) + d), Math.round(yy), 5, 1); ctx.restore(); };
    if (s < 0) pone(x0, x1, 1); else if (s > 0) pone(x1, x0, -1); else { const m = j.cx ?? CX; pone(x0, m, 1); pone(x1, m, -1); }
  }
  function burbujas(j) { // te busca por debajo del piso
    const [x, y] = j.bu, ctx = J.ctx(), q = c(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 34 + Math.sin(q / 90) * 4, g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(255,120,40,.75)'); g.addColorStop(1, 'rgba(200,40,20,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
    for (let i = 0; i < 7; i++) { const k = ((q / 520) + i * 0.37) % 1, a = i * 2.4, d = 8 + (i * 13) % 22, px = Math.round(x + Math.cos(a) * d), py = Math.round(y + Math.sin(a) * d * 0.6 - k * 7), z = Math.round(1 + 3 * Math.sin(k * Math.PI)); ctx.fillStyle = '#7a1c14'; ctx.fillRect(px - z - 1, py - z, z * 2 + 2, z * 2); ctx.fillRect(px - z, py - z - 1, z * 2, z * 2 + 2); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(px - z, py - z, z * 2, z * 2); ctx.fillStyle = '#ffe07a'; ctx.fillRect(px - z, py - z, Math.max(1, z), 1); }
  }

  // ---------- pisar, saltar y caerse ----------
  const vuela = (x1, y1, dura, alto, o) => { const yo = J.yo(); yo.salto = {x0: yo.x, y0: yo.y, x1, y1, t0: c(), dura, alto, ...o}; yo.mov = null; yo.kx = yo.ky = 0; };
  function rescate(j, q, x, y) { // el punto firme más cercano
    const l = PED.map(([a, b], i) => [Math.hypot(a - x, (b - y) * 1.3), i]).sort((a, b) => a[0] - b[0]), i = (l.find(([, k]) => estadoPedazo(j, k, q)[0] === 'firme' && !(j.pe?.[k] > q)) || l.find(([, k]) => pisaHambre(j, ...PED[k], q) >= 0) || l[0])[1], [px, py] = PED[i];
    for (let k = 0.72; k > 0; k -= 0.12) { const a = mez(px, x, k), b = mez(py, y, k); if (pedazoDe(a, b) === i && !tapado(j, a, b)) return [a, b]; } return [px, py];
  }
  function regalo(j) { // cada vez que él cambia de pelea, del techo cae un corazón en un pedazo firme de al lado
    const yo = J.yo(), q = t(), l = PED.map(([a, b], i) => [Math.abs(Math.hypot(a - yo.x, b - yo.y) - 90), i]).filter(([, i]) => estadoPedazo(j, i, q)[0] === 'firme' && !tapado(j, ...PED[i])).sort((a, b) => a[0] - b[0])[0]; if (!l) return; const [x, y] = PED[l[1]];
    J.item({k: 'corazon', x, y}); J.brillo('humo', x, y - 6, 0.7, {ms: 34}); J.brillo('chispaR', x, y - 10, 0.8, {ms: 26}); J.son('estrella', 0.5, 0.9);
  }
  const tapado = (j, x, y) => !!empujaCara(j, x, y);
  function pisa(de, dt, ang, rueda) {
    const yo = J.yo(), j = J.jefe(), q = t(); if (!suyo(j)) return; const s = yo.salto;
    if (s) { const k = lim((c() - s.t0) / s.dura, 0, 1); yo.x = mez(s.x0, s.x1, k); yo.y = mez(s.y0, s.y1, k); if (s.arde && c() - chispa > 60) { chispa = c(); J.vfx('fuego', yo.x + 6, yo.y - 6 - Math.sin(k * Math.PI) * s.alto, 0.32); } if (k >= 1) { yo.salto = null; yo.cae = c(); borde = 0; J.son('jpisa', 0.22, 1.9); J.vfx('polvoC', yo.x, yo.y, 0.3); } return; }
    let r = moverHambre(j, de, yo, ang, q); if (r.salta) { borde += dt; if (rueda || borde > 0.075) { vuela(r.x, r.y, HAM.salto.dura, HAM.salto.alto); J.son('rodar', 0.3, 1.5); return; } r = moverHambre(j, de, yo, null, q); } else if (r.i >= 0) borde = Math.max(0, borde - dt * 2);
    yo.x = r.x; yo.y = r.y;
    if (r.i < 0) { const [x, y] = rescate(j, q, yo.x, yo.y); if (!J.ceniza()) J.quema(); J.son('g-crack', 0.6, 0.7); J.son('g-explosion', 0.3, 1.6); J.brillo('nubeR', yo.x, yo.y - 4, 0.7, {ms: 26}); J.brillo('ondaFuego', yo.x, yo.y, 0.35, {crece: 1.2, ms: 16}); vuela(x, y, 460, 40, {arde: 1}); return; }
    const p = empujaCara(j, yo.x, yo.y); if (p) aparta(j, q, p[0], p[1]); else for (const m of manosQuietas(j, q)) { const dx = (yo.x - m.x) / 33, dy = (yo.y - m.y) / 23, l = Math.hypot(dx, dy); if (l < 1) { aparta(j, q, l < 0.05 ? m.x + 33 : m.x + dx / l * 33, l < 0.05 ? m.y : m.y + dy / l * 23); break; } }
  }
  function aparta(j, q, x, y) { const yo = J.yo(), [x0, y0, x1, y1] = areaHambre(j); x = lim(x, x0, x1); y = lim(y, y0, y1); if (pisaHambre(j, x, y, q) >= 0 && !tapado(j, x, y)) { yo.x = x; yo.y = y; } else if (tapado(j, yo.x, yo.y)) { const i = pedazoDe(j.x, j.y - HAM.cara.pecho), k = i >= 0 && j.pe ? vecinoFirme(j, i, q) : -1, [a, b] = k >= 0 ? PED[k] : rescate(j, q, x, y); vuela(a, b, 420, 34); } } // si no cabe donde lo empujan, sale volando al pedazo de al lado

  // ---------- lo que pasa en cada cuadro ----------
  function manos(j, dt) { const suelta = J.manda() ? 1 : 1 - Math.exp(-dt * 20); (j.ma || []).forEach((m, i) => { const v = vis[i] ||= {x: m.x, y: m.y, z: m.z || 0}; for (const k of ['x', 'y', 'z']) v[k] += ((m[k] || 0) - v[k]) * suelta; }); }
  function toca(j) { const yo = J.yo(); if (yo.hp <= 0 || yo.salto) return; const h = hiereHambre(j, yo.x, yo.y, t()); if (h) J.herirme(1, {x: h.x, y: h.y, quien: 'j:demonio', ...(h.k === 'rayo' ? {imparable: 1} : {})}); }
  function quemaPiso(j) { const r = rayoEn(j, t()); if (!r?.arde || c() - chispa < 45) return; chispa = c(); for (let i = 0; i < 4; i++) { const d = 70 + Math.random() * 380, x = r.x + Math.cos(r.a) * d, y = r.y + Math.sin(r.a) * d; if (pisaHambre(j, x, y, t()) < 0) continue; J.vfx('fuego', x + 5, y + 2, 0.34); if (Math.random() < 0.4) J.brillo('chispaA', x, y, 0.5, {ms: 18}); break; } }
  function ambiente(j, dt) { // chispas que suben y polvo del techo cuando algo golpea
    if (c() - polvo > 240) { polvo = c(); const x = 30 + Math.random() * (AW - 60); if (!(fin?.frio > 0.4)) J.brillo('brasa', x, 300 + Math.random() * 90, 0.3 + Math.random() * 0.25, {ms: 60}); }
    const f = j.f3 ? 1 : j.pe ? 0.45 : 0; noche += lim(f - noche, -dt * 0.8, dt * 0.8);
    const yo = J.yo(), dx = Math.abs(yo.x - j.x), tapa = dx > 36 && dx < 142 && yo.y > j.y - 206 && yo.y - 18 < j.y - 84 && !j.muerto && !j.entrando; cuerno += lim((tapa ? 0.34 : 1) - cuerno, -dt * 5, dt * 4);
    vis.forEach((v, i) => { const cubre = !j.muerto && v.z < 26 && Math.abs(yo.x - v.x) < 40 && yo.y < v.y + 14 && yo.y > v.y - 58; velo[i] += lim((cubre ? 0.42 : 1) - velo[i], -dt * 6, dt * 4); }); // detrás de una mano tampoco se te pierde
  }

  // ---------- cuando cae ----------
  function adios(j, dt) {
    fin ||= {n: 0, frio: 0, baja: 0, abre: null, t: j.muerto}; const e = c() - j.muerto, F = fin, cy = j.y - HAM.cara.pecho;
    if (una(F, 1)) { J.son('jmuere', 1, 0.6); J.son('g-explosion', 1, 0.5); J.brillo('flashR', j.x, cy, 2.6, {ms: 24}); for (const m of j.ma || []) Object.assign(m, {st: 'dolor', t: t()}); }
    if (e < FIN.estalla) { J.temblor(6 + 5 * e / FIN.estalla); if (c() - polvo > 120) { polvo = c(); const x = j.x + (Math.random() - 0.5) * 130, y = cy + (Math.random() - 0.5) * 100; J.brillo('nubeR', x, y, 0.8 + Math.random() * 0.8, {ms: 28}); J.vfx('fuegoG', x, y, 0.5); J.son('g-explosion', 0.5, 0.8 + Math.random() * 0.6); } }
    for (const [i, m] of (j.ma || []).entries()) { const v = vis[i]; if (v && e > 700) { v.y += dt * lim((e - 700) / 6, 0, 230); if (v.z > 0) v.z = Math.max(0, v.z - dt * 260); if (m.st !== 'hunde' && v.y > 300) m.st = 'hunde'; } }
    if (e > FIN.estalla && una(F, 2)) { J.son('jqueja', 1, 0.45); J.son('jrugido', 0.7, 0.42); J.temblor(9); }
    if (e > FIN.piedra && una(F, 3)) { J.son('g-crack', 0.9, 0.5); J.son('x-lapida', 0.8, 0.5); J.temblor(5); for (let i = 0; i < 9; i++) J.brillo('humo', j.x + Math.cos(i * 0.7) * 62, cy + Math.sin(i * 0.7) * 48, 0.9, {ms: 38, tras: i * 40}); }
    if (e > FIN.hunde) { if (una(F, 4)) J.son('x-tiembla', 1, 0.55); const k = lim((e - FIN.hunde) / 2300, 0, 1); F.baja = 250 * k * k; if (k < 1) J.temblor(3.5 * (1 - k) + 1); }
    if (e > FIN.enfria) F.frio = lim((e - FIN.enfria) / 1900, 0, 1);
    const L = e - FIN.listo; if (L < 0) return; if (F.abre == null && L < 3500) return; if (F.abre) { // la grieta
      if (una(F, 5)) { F.g = c(); J.temblor(9); J.son('g-crack', 1, 0.6); J.son('x-tiembla', 1, 0.8); } const g = c() - F.g; if (g > FIN.raja && una(F, 6)) { J.temblor(12); J.son('g-crack', 1, 0.45); J.son('jroca', 0.9, 0.6); J.son('x-coro', 0.7, 0.7); } if (g > FIN.raja && g < FIN.raja + 900) J.temblor(4);
      if (g > FIN.raja + FIN.abre + 900 && una(F, 7)) J.decir('Más abajo, la Cripta duerme.', 3400); if (g > FIN.raja + 900 && c() - (F.ronca || 0) > 1700) { F.ronca = c(); J.son('e-ronca', 0.45, 0.8 + Math.random() * 0.3); } if (g < FIN.raja + FIN.abre + FIN.mira) return; }
    if (una(F, 9)) { F.fuera = 1; J.termina(CX, 112); }
  }
  // La grieta: se abre desde una línea quebrada y abajo se ve la Cripta, a la luz de la luna, con todos durmiendo
  const quiebre = (x, s) => Math.sin(x * 0.61 + s) * 3 + Math.sin(x * 0.23 + s * 2.3) * 4 + (((x * 7 + s * 13) % 5 + 5) % 5 - 2);
  function grieta() {
    if (!fin?.g) return; const g = c() - fin.g, im = img('cripta-dormida'), {x: gx, y: gy, w, h} = GRIETA, kx = suave(lim(g / FIN.raja, 0, 1)), ky = 1 - (1 - lim((g - FIN.raja) / FIN.abre, 0, 1)) ** 3, n = Math.round(w * kx), dy = Math.round((1 - ky) * 14);
    const hoja = hojas.grieta ||= lienzo(w * 2 + 9, h * 2 + 41), G = hoja.getContext('2d'), mx = w + 4, my = h + 20; if (hoja.k !== n + ky * 2) { hoja.k = n + ky * 2; G.clearRect(0, 0, hoja.width, hoja.height); // se arma aparte: dibujada columna por columna deja rayas mientras la cámara se acerca
      for (let i = -n; i <= n; i++) { const u = Math.sqrt(Math.max(0, 1 - (i / w) ** 2)) ** 0.7, a = Math.round(-ky * h * u + quiebre(i, 1) * (0.25 + 0.75 * ky) * Math.min(1, u * 2)), b = Math.round(ky * h * u + 1 + quiebre(i, 4) * (0.25 + 0.75 * ky) * Math.min(1, u * 2)), x = mx + i; if (b <= a) { G.fillStyle = '#cfe6ff'; G.fillRect(x, my + a, 1, 1); continue; }
        G.fillStyle = '#1a1220'; G.fillRect(x, my + a - 3, 1, b - a + 6); if (im) { const sy = lim(a + 60 + dy, 0, im.height - 1), al = Math.min(b - a, im.height - sy); G.drawImage(im, lim(i + 120, 0, im.width - 1), sy, 1, al, x, my + a, 1, al); } else { G.fillStyle = '#2a3a68'; G.fillRect(x, my + a, 1, b - a); }
        G.fillStyle = 'rgba(8,6,20,.62)'; G.fillRect(x, my + a, 1, Math.min(b - a, Math.round(7 * ky))); G.fillStyle = 'rgba(8,6,20,.3)'; G.fillRect(x, my + a, 1, Math.min(b - a, Math.round(12 * ky))); G.fillStyle = '#6f6a94'; G.fillRect(x, my + b, 1, 1); G.fillStyle = '#42395a'; G.fillRect(x, my + b + 1, 1, 1); G.fillStyle = '#4c4460'; G.fillRect(x, my + a - 1, 1, 1); } }
    const ctx = J.ctx(); ctx.drawImage(hoja, gx - mx, gy - my);
    if (ky > 0.6) for (let i = 0; i < 4; i++) { const k = ((c() / 2600) + i * 0.27) % 1, x = Math.round(gx - 62 + i * 41 + Math.sin(k * 6 + i) * 4), y = Math.round(gy + 6 - k * 62), z = k > 0.45 ? 2 : 1; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.95; ctx.fillStyle = '#eaf4ff'; ctx.fillRect(x, y, 4 * z, z); ctx.fillRect(x + 2 * z, y + z, z, z); ctx.fillRect(x + z, y + 2 * z, z, z); ctx.fillRect(x, y + 3 * z, 4 * z, z); ctx.globalAlpha = 1; }
  }

  // ---------- antes de la pelea ----------
  function previa(dt) {
    if (!llega) return; const l = llega, e = c() - l.t, Q = LLEGA; if (e < Q.calla) return; if (una(l, 1)) { J.musica('silencio'); J.son('x-tiembla', 0.7, 0.7); } J.temblor(1 + 4 * lim((e - Q.calla) / (Q.cae - Q.calla), 0, 1));
    if (c() - polvo > 100) { polvo = c(); J.brillo('humo', 36 + Math.random() * 312, 58 + Math.random() * 14, 0.4 + Math.random() * 0.4, {ms: 34}); } if (e > Q.sombra && una(l, 2)) J.son('x-tiembla', 1, 0.5); if (e > Q.cae && una(l, 3)) J.son('x-huincha', 0.9, 0.4);
    if (e > Q.cae + Q.tarda && J.manda()) cayo(); // en grupo la hora la da el anfitrión: a los demás les llega con su aviso
  }
  function cayo() { // la mano revienta el portal y la sala deja de ser una sala
    llega = null; foso = 1; sc = 0; tramo = 0; cura = c() + 1100; J.alFoso(); // la pelea del final se empieza con la vida entera
    J.lento(0.25, 420); J.temblor(18); J.son('g-explosion', 1, 0.45); J.son('jpisa', 1, 0.5); J.son('jroca', 1, 0.6); J.vfx('crater', CX, 140, 1.3); J.brillo('ondaPolvo', CX, 140, 1.1, {crece: 2, ms: 16}); for (let i = 0; i < 10; i++) J.brillo('humo', CX + Math.cos(i * 0.63) * 54, 140 + Math.sin(i * 0.63) * 30, 1.1, {ms: 36, tras: i * 22});
    const yo = J.yo(), dx = yo.x - CX, dy = yo.y - 140, l = Math.hypot(dx, dy); if (l < 58) { const a = l < 2 ? Math.PI / 2 : Math.atan2(dy, dx); vuela(lim(CX + Math.cos(a) * 74, 146, 462), lim(140 + Math.sin(a) * 66, 94, 240), 420, 30); }
  }

  return {
    toca: 1, soloBlancos: 1,
    viene() { if (!llega && !foso) llega = {t: c(), n: 0}; }, llega: () => !!llega, cayo() { if (!foso) cayo(); }, previa,
    previaSuelo() { if (!llega) return; const e = c() - llega.t, k = lim((e - LLEGA.sombra) / (LLEGA.cae + LLEGA.tarda - LLEGA.sombra), 0, 1); if (k <= 0) return; const ctx = J.ctx(); ctx.fillStyle = `rgba(8,4,14,${0.2 + 0.4 * k})`; ctx.beginPath(); ctx.ellipse(192, 118, 10 + 46 * k, 5 + 22 * k, 0, 0, TAU); ctx.fill(); },
    previaCola(cosas) { if (!llega) return; const e = c() - llega.t - LLEGA.cae; if (e < 0) return; const k = lim(e / LLEGA.tarda, 0, 1), im = manoDeshecha(); cosas.push({y: 400, d: () => pinta(im, 0, 0, MW, MH, 192 - MX, Math.round(112 + 45 - LLEGA.alto * (1 - k * k)) - MY, MW, MH)}); },
    entra() { llega = null; foso = 0; dueno = null; pz = []; vis = []; fin = null; sc = 0; noche = 0; const yo = J.yo(); if (yo) yo.salto = null; },
    enFoso: () => foso, area() { const j = J.jefe(); return foso ? areaHambre(suyo(j) ? j : {}) : null; }, pisa,
    // ---------- la cámara ----------
    escala(cw, ch, tactil, dt, desde) { // cuántos píxeles mide uno del mundo: lejos para que quepa él; en el teléfono se acerca mientras te toca a ti
      const lejos = Math.max(2, Math.floor(Math.min(cw / 400, ch / 330) + 0.4)), j = J.jefe(), cerca = tactil && cw > ch ? Math.max(lejos, Math.min(Math.round(cw / 470), Math.round(ch / 240))) : lejos, s = suyo(j) ? j.st : 'entra';
      let meta = !suyo(j) || j.muerto || ['entra', 'sopla', 'mira', 'animas', 'cambia', 'abre', 'rompe', 'aplauso'].includes(s) ? lejos : cerca; if (fin?.fuera) meta = Math.max(lejos, normal); else if (fin?.g) meta = Math.max(lejos + 1, Math.min(Math.round(cw / 330), Math.round(ch / 190))); if (!sc) sc = normal = desde; const v = (fin?.g ? 1.7 : 3.4) * dt; sc += (meta - sc) * (1 - Math.exp(-v)); if (Math.abs(meta - sc) < 0.02) sc = meta; return sc;
    },
    mira(vw, vh) { // qué encuadra: tú, corrido hacia él. El tercer número es cuánta lava se deja ver más abajo de la sala
      const j = J.jefe(), yo = J.yo(); if (!suyo(j)) return [CX, yo.y + 30, 40]; if (fin?.fuera) return [mez(yo.x, CX, 0.3), yo.y - 10 - lim(yo.y - 140, 0, 60) * 0.5, 0]; // ya terminó: te sigue a ti y deja ver el portal
      if (fin?.g) return [GRIETA.x, GRIETA.y - 30, 60]; if (j.muerto) return [CX, j.y - 96, 60];
      if (j.st === 'entra' || J.intro()) { const k = suave(lim((t() - j.t - 850) / 800, 0, 1)), cara = 412 - 74; return [CX, mez(Math.min(yo.y + 36, 212), j.st === 'entra' || J.intro() ? cara : yo.y, k), 120]; } // primero la mano que reventó el portal; después, la cara que sale
      const fx = mez(yo.x, j.x, 0.32), mx = Math.max(0, vw / 2 - 74), sigo = yo.y - 10 + Math.min(vh * (j.bo ? 0.1 : 0.3), 74), cara = j.bo || j.y > 480 ? sigo : j.y - 46 - vh / 2; return [lim(fx, yo.x - mx, yo.x + mx), Math.min(Math.max(sigo, cara), yo.y - 46 + vh / 2), 44]; // que se le vean los ojos, sin dejarte a ti contra el borde
    },
    // ---------- dibujo ----------
    sala() { const j = J.jefe(), q = t(); lava(q, fin?.frio || 0); piso(suyo(j) ? j : null, q); grieta(); },
    suelo() {
      const j = J.jefe(); if (!suyo(j)) return; if (!j.muerto) { carril(j); if (j.bu) burbujas(j); } (j.ma || []).forEach((m, i) => { const v = vis[i] || m; if (v.y < 300 && (v.z > 4 || m.st === 'clavado' || m.st === 'aplasta' || m.st === 'barre' || m.st === 'cierra')) J.sombra(v.x, v.y + 6, 36 - Math.min(16, v.z / 9)); });
    },
    enCola(cosas) {
      const j = J.jefe(); if (!suyo(j) || dueno !== j) return; const e = j.muerto ? c() - j.muerto : 0, q = t(); if (!(j.muerto && fin?.baja >= 249)) cosas.push({y: j.bo ? j.bo[1] + 42 : j.y, d: () => laCara(j)});
      (j.ma || []).forEach((m, i) => { const v = vis[i] || m; if (v.y > 460 || (j.muerto && e > 2600)) return; cosas.push({y: m.st === 'agarra' || m.st === 'hunde' || m.st === 'busca' ? 300 + v.y * 0.01 : v.y + 14, d: () => laMano(m, i)}); });
      if (j.muerto) return; for (const r of j.ro || []) if (q >= r[4] && q < r[4] + r[5]) cosas.push({y: 900, d: () => laRoca(r)}); for (const mk of J.marcas()) if (mk.brasa && !mk.pego && c() >= mk.t0) cosas.push({y: mk.y + 1, d: () => laBrasa(mk)});
    },
    encima() { const j = J.jefe(); if (suyo(j) && dueno === j && j.ra && !j.muerto) elRayo(j); }, // el rayo alumbra: va sobre la oscuridad
    cine: () => !!(fin?.g && !fin.fuera),
    claros() {
      const j = J.jefe(), yo = J.yo(), l = [], fr = fin?.frio || 0; if (!foso) return l; const A = [178, 152, 150], B = [104, 82, 116], C = [92, 92, 134]; l.base = `rgb(${A.map((v, i) => Math.round(mez(mez(v, B[i], noche), C[i], fr)))})`; for (const [x, w] of CAIDAS) l.push([x + w / 2, 44, 74, 0.8 * (1 - fr)]); for (const g of [yo, ...J.amigos()]) l.push([g.x, g.y - 8, 66, 0.75]); if (!suyo(j)) return l;
      if (!j.muerto || (fin?.baja || 0) < 240) l.push([j.x, j.y - 74 + (fin?.baja || 0), 124, 0.95 * (1 - fr)]); for (const v of vis) l.push([v.x, v.y - v.z, 56, 0.7 * (1 - fr)]); if (fin?.g) l.push([GRIETA.x, GRIETA.y, 170, lim((c() - fin.g) / 1600, 0, 1)]); return l;
    },
    luces(L) { // lo que alumbra la lava
      const fr = fin?.frio || 0, f = (0.26 + Math.sin(c() / 430) * 0.03) * (1 - fr), pon = (x, y, r, a, col = '255,120,50') => { const g = L.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); L.fillStyle = g; L.fillRect(x - r, y - r, r * 2, r * 2); };
      if (f > 0.02) { const g = L.createLinearGradient(0, AH, 0, 268); g.addColorStop(0, `rgba(255,104,38,${f})`); g.addColorStop(1, 'rgba(255,90,30,0)'); L.fillStyle = g; const v = J.vista(); L.fillRect(v.x0, 268, v.x1 - v.x0, Math.max(AH, v.y1) - 268); for (const [x, w] of CAIDAS) pon(x + w / 2, 60, 58, 0.34 * (1 - fr)); }
      const j = J.jefe(); if (suyo(j) && !j.muerto) { if (j.st === 'sopla' || j.st === 'animas') pon(j.x, j.y - 34, 70, 0.5); if (j.f3) pon(j.x, j.y - HAM.cara.ojo, 42, 0.4, '150,220,255'); } if (fin?.g) pon(GRIETA.x, GRIETA.y, 150, 0.12 * lim((c() - fin.g - 500) / 1400, 0, 1), '130,170,255');
    },
    // ---------- lo que se le puede pegar ----------
    blancos() { const j = J.jefe(); if (!suyo(j) || dueno !== j || j.muerto || j.entrando) return []; return blancosHambre(j, t()).map((b) => Object.assign(pz[b.n], {x: b.x, y: b.y, r: b.r, f: b.f, pesa: b.f < 0.4 ? 60 : b.f < 1 ? 26 : 0})); },
    sin(e) { if (e.f >= 0.4 || c() - (e.tin || 0) < 90) return; e.tin = c(); J.son('x-tin', 0.45, 0.7 + Math.random() * 0.1); J.brillo('chispaA', e.x + (Math.random() - 0.5) * 50, e.y - 14 + Math.random() * 20, 0.6, {ms: 18}); }, // cerrada, la cara es piedra
    paso(dt) {
      const j = J.jefe(); if (!suyo(j)) return; if (dueno !== j) nuevo(j); manos(j, dt); ambiente(j, dt);
      { const yo = J.yo(), q = t(); if (yo.hp <= 0) { if (yo.salto) { [yo.x, yo.y] = [yo.salto.x1, yo.salto.y1]; yo.salto = null; } if (pisaHambre(j, yo.x, yo.y, q) < 0) [yo.x, yo.y] = rescate(j, q, yo.x, yo.y); } } // quien cae nunca queda flotando sobre la lava
      if (j.muerto) { adios(j, dt); return; }
      if (j.st === 'entra' && !pres && t() - j.t > 2350) { pres = 1; J.presenta(CX, 326, 1.02); } if (!J.intro()) { toca(j); quemaPiso(j); }
      if (j.pe && !orilla) { orilla = 1; J.alPartir((x, y) => (pedazoDe(x, y) >= 0 ? null : rescate(j, t(), x, y))); } else if (!j.pe) orilla = 0; else J.alPartir((x, y) => (pisaHambre(j, x, y, t()) >= 0 ? null : rescate(j, t(), x, y))); // lo que está en el suelo no se quema: salta al pedazo de al lado
      if (cura && c() > cura) { cura = 0; J.cura(); } const f = j.f3 ? 2 : j.pe ? 1 : 0; if (f < tramo) tramo = f; if (f > tramo && j.st !== 'cambia' && j.st !== 'abre') { tramo = f; regalo(j); }
    },
    premio(m) { fin ||= {n: 0, frio: 0, baja: 0}; fin.abre = m?.ok && m.abre ? 1 : 0; },
    posa(j) { // en la pantalla de muerte no cabe de pie: se asoma por detrás de la losa
      const L = dosCapas(), ctx = J.ctx(), baja = 46; if (!L?.cuernos) return; ctx.save(); ctx.beginPath(); ctx.rect(-PX, -H, W, H); ctx.clip(); for (const im of [L.cara, L.cuernos]) pinta(im, 0, 0, W, H, -PX, baja - PY, W, H);
      ctx.fillStyle = '#3a0a10'; for (const s of [-25, 25]) ctx.fillRect(s + 4, baja - 82, 3, 6); ctx.restore(); j.x = 0;
    },
    piezas() { const j = J.jefe(); return {foso, llega: !!llega, sc, noche, cuerno, fin: fin && {...fin}, j: suyo(j) && {st: j.st, x: j.x, y: j.y, at: j.at, mu: j.mu, pe: j.pe, ma: (j.ma || []).map((m) => ({st: m.st, x: m.x, y: m.y, z: m.z})), f2: j.f2, f3: j.f3, hp: j.hp, max: j.max, abierto: j.abierto}, salto: J.yo().salto && {...J.yo().salto}}; },
  };
}
