// Vitriel en cada pantalla: el ángel, los cuatro vitrales que bajan con cadenas, los charcos de luz, las plumas clavadas en el piso y la mancha de su sombra.
// La pelea la piensa calabozo-angel.mjs en la pantalla del anfitrión; aquí cada quien lo dibuja y decide si lo tocaron. A los vitrales también se les pega.
import {ANG, VITRALES, charcos, luzDe, orbita, pegarVitral, cuadroAngel} from './calabozo-angel.mjs';
const W = 184, H = 152, PX = 92, PY = 122, VW = 64, VH = 96, VX = 32, VY = 84, r2 = (v) => Math.round(v * 100) / 100, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const TINTE = [[255, 188, 92], [132, 176, 255], [140, 232, 176], [214, 148, 255]], DIA = [210, 208, 238], NOCHE = [84, 80, 134]; // color de cada charco; la sala de día y cuando él se apaga
const frena = (k) => 1 - (1 - k) ** 3;

export function crearVitriel(J) {
  const c = () => J.clock(), t = () => J.clock() - J.atras(), suyo = (j) => !!(j && j.otro === 'angel');
  let dueno = null, blanco = [], cayo = new Set(), roto = [], suena = 0, rosas = [], chispa = 0, fin = 0, noche = 0, posado = 0;
  const nuevo = (j) => { dueno = j; cayo = new Set(); roto = [0, 0, 0, 0]; fin = 0; noche = 0; posado = 0; blanco = VITRALES.map(([x, y], n) => ({jefe: true, cosa: 'vitral', n, x, y, r: 21, esc: 2.4, hp: 1, max: 1, st: '', pesa: 0, no: 0})); };
  const sirve = (j) => suyo(j) && !j.muerto && !j.entrando;

  // ---------- los vitrales ----------
  const alto = (v, q) => { if (v.fin) { const k = lim((q - v.fin - 120) / (ANG.vitral.sube - 160), 0, 1); return -118 * k * k; } const k = lim((q - v.t) / ANG.vitral.baja, 0, 1); return k < 0.86 ? -118 * (1 - frena(k / 0.86)) : -Math.sin((k - 0.86) / 0.14 * Math.PI) * 5; }; // cuánto le falta para llegar abajo
  function vitrales(j) {
    const v = j.vi, q = t(); if (!v) { posado = 0; roto = [0, 0, 0, 0]; return; }
    if (!posado && q > v.t + ANG.vitral.baja * 0.86) { posado = 1; J.temblor(4); for (const [x, y] of VITRALES) J.vfx('polvoC', x, y + 2, 0.7); }
    for (let n = 0; n < 4; n++) if (v.m[n] >= ANG.vitral.aguanta - 0.001 && !roto[n]) { roto[n] = c(); const [x, y] = VITRALES[n]; for (let i = 0; i < 3; i++) J.brillo('chispaA', x + (Math.random() - 0.5) * 34, y - 14 - Math.random() * 44, 0.7, {ms: 24}); trozos(x, y - 30, 26); }
  }
  // pedazos de vidrio de colores que saltan, rebotan y quedan un rato en el piso
  function trozos(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, f = 18 + Math.random() * 62; rosas.push({x: x + (Math.random() - 0.5) * 34, y: y + 32 + Math.random() * 10, z: 10 + Math.random() * 46, vx: Math.cos(a) * f, vy: Math.sin(a) * f * 0.5 + 12, vz: 20 + Math.random() * 90, t0: c(), k: Math.floor(Math.random() * 5), w: 1 + Math.floor(Math.random() * 3)}); } if (rosas.length > 130) rosas.splice(0, rosas.length - 130); }
  const COL = ['#c42a3a', '#f8bc3c', '#4c94e6', '#d4ecff', '#7c62b0'];
  function vuelan(dt) { for (const o of rosas) if (o.z > 0 || o.vz > 0) { o.vz -= 330 * dt; o.z += o.vz * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.z <= 0) { o.z = 0; if (o.vz < -60) { o.vz *= -0.32; o.vx *= 0.5; o.vy *= 0.5; } else o.vz = 0; } } rosas = rosas.filter((o) => c() - o.t0 < 4200); }
  const pintaTrozo = (o) => { const e = c() - o.t0; if (e > 3400 && Math.floor(e / 90) % 2) return; const ctx = J.ctx(); ctx.fillStyle = COL[o.k]; ctx.fillRect(Math.round(o.x), Math.round(o.y - o.z), o.w, o.w > 1 ? 2 : 1); ctx.fillStyle = '#ffffff'; if ((Math.floor(e / 120) + o.k) % 7 === 0) ctx.fillRect(Math.round(o.x), Math.round(o.y - o.z), 1, 1); };
  function unVitral(j, n) {
    const im = J.cosas()?.vitrales, ctx = J.ctx(), v = j.vi, q = t(), [x, y] = VITRALES[n], dy = alto(v, q), b = blanco[n], yo = J.yo(), g = b.hurt && c() - b.hurt < 190 ? Math.round(Math.sin(c() / 13) * 2 * (1 - (c() - b.hurt) / 190)) : 0, X = Math.round(x + g), Y = Math.round(y + dy), m = v.m[n], quebrado = m >= ANG.vitral.aguanta - 0.001; if (!im || Y < -4) return;
    if (dy > -20) J.sombra(x, y, 27); const tapa = Math.abs(yo.x - x) < 33 && yo.y < y && yo.y > y - 66 && dy > -30; ctx.save(); ctx.imageSmoothingEnabled = false; if (tapa) ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#17142a'; for (const s of [-19, 18]) { const sx = X + s; ctx.fillStyle = '#17142a'; ctx.fillRect(sx - 1, 0, 3, Math.max(0, Y - VY + 6)); for (let k = Y - VY + 4; k > 0; k -= 4) { ctx.fillStyle = Math.floor(k / 4) % 2 ? '#8a94bc' : '#565e84'; ctx.fillRect(sx, k - 3, 1, 3); } } // las cadenas
    const cu = (f, k) => ctx.drawImage(im, k * VW, f * VH, VW, VH, X - VX, Y - VY, VW, VH); if (quebrado) cu(2, 2 + n % 2); else { const aqui = v.k === n && !v.fin; cu(aqui ? 1 : v.v[n] ? 3 : 0, v.o[n]); if (m >= 0.9) cu(2, m >= 1.9 ? 1 : 0); }
    if (b.hurt && c() - b.hurt < 60 && !quebrado) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; cu(v.k === n ? 1 : v.v[n] ? 3 : 0, v.o[n]); } ctx.restore();
    if (v.k === n && !v.fin && !quebrado) { const e = q - v.tv - (v.a === n ? 0 : ANG.vitral.viaja); if (e < 0) return; const k = v.s ? 0.75 : 0.2 + 0.5 * Math.max(0, 1 - e / 1100) + 0.05 * Math.sin(c() / 260), G = ctx.createRadialGradient(X, Y - 42, 4, X, Y - 42, 44); G.addColorStop(0, `rgba(255,232,168,${r2(k)})`); G.addColorStop(1, 'rgba(255,214,140,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = G; ctx.fillRect(X - 44, Y - 86, 88, 88); ctx.restore(); } // donde está él, brilla suave
  }
  function destello(j) { // la luz que salta de un vitral a otro
    const v = j.vi, e = t() - v.tv; if (v.fin || v.k < 0 || v.a === v.k || e < 0 || e > ANG.vitral.viaja) return; const A = VITRALES[v.a], B = VITRALES[v.k], ctx = J.ctx(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const k = e / ANG.vitral.viaja - i * 0.055; if (k < 0) continue; const x = A[0] + (B[0] - A[0]) * k, y = A[1] - 44 + (B[1] - A[1]) * k - Math.sin(k * Math.PI) * 26, R = 13 - i * 1.4, G = ctx.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, `rgba(255,246,210,${r2(0.95 - i * 0.12)})`); G.addColorStop(0.35, `rgba(255,214,120,${r2(0.5 - i * 0.06)})`); G.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = G; ctx.fillRect(x - R, y - R, R * 2, R * 2); } ctx.restore();
  }
  // ---------- los charcos de luz: el dibujo del rosetón proyectado en el piso ----------
  const rosetones = [];
  function roseton(q) {
    if (rosetones[q]) return rosetones[q]; const w = 64, h = 40, cv = Object.assign(document.createElement('canvas'), {width: w, height: h}), g = cv.getContext('2d'), base = TINTE[q];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x + 0.5 - w / 2) / 30, dy = (y + 0.5 - h / 2) / 18.6, d = Math.hypot(dx, dy); if (d > 1) continue; const a = (Math.atan2(dy, dx) / Math.PI + 1) * 6, an = d < 0.3 ? 0 : d < 0.66 ? 1 : 2, s = Math.floor(a + (an === 2 ? 0.5 : 0)) % 12, fr = (a + (an === 2 ? 0.5 : 0)) % 1;
      const plomo = Math.abs(d - 0.3) < 0.035 || Math.abs(d - 0.66) < 0.03 || (an && Math.min(fr, 1 - fr) * d < 0.07), col = an === 0 ? [255, 246, 214] : (s + an) % 3 === 0 ? TINTE[(q + 1) % 4] : (s + an) % 3 === 1 ? base : base.map((v) => Math.min(255, v + 26)); g.fillStyle = `rgba(${col.map(Math.round)},${plomo ? 0.16 : d > 0.93 ? 0.8 : an === 0 ? 0.72 : 0.56})`; g.fillRect(x, y, 1, 1); }
    return (rosetones[q] = cv);
  }
  function charco(j, l, q) {
    const ctx = J.ctx(), [x, y, k, tin] = l, X = Math.round(x), Y = Math.round(y), [r, g, b] = TINTE[tin], o = (j.luces || []).find((p) => p[0] === l[0] && p[1] === l[1]), queda = o ? o[2] + o[3] - q : 1e9, va = queda < 1300 ? (Math.floor(q / 110) % 2 ? 0.45 : 0.85) * lim(queda / 500, 0, 1) : 1, ancho = 30 * frena(k); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const G = ctx.createLinearGradient(0, Y - 150, 0, Y); G.addColorStop(0, `rgba(${r},${g},${b},0)`); G.addColorStop(1, `rgba(${r},${g},${b},${r2((k < 1 ? 0.42 : 0.2) * va)})`); ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(X - Math.max(1, ancho * 0.42), Y - 150); ctx.lineTo(X + Math.max(1, ancho * 0.42), Y - 150); ctx.lineTo(X + Math.max(2, ancho), Y); ctx.lineTo(X - Math.max(2, ancho), Y); ctx.fill(); // el rayo
    ctx.globalAlpha = va * (k < 1 ? k * 0.7 : 0.9 + 0.1 * Math.sin(c() / 300)); ctx.imageSmoothingEnabled = false; const w = Math.round(64 * frena(k)), h = Math.round(40 * frena(k)); if (w > 2) ctx.drawImage(roseton(tin), X - (w >> 1), Y - (h >> 1), w, h); ctx.restore();
    if (k < 1) { ctx.fillStyle = `rgba(${r},${g},${b},.85)`; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2 + c() / 900; if (i % 3 < 2) ctx.fillRect(Math.round(x + Math.cos(a) * 30), Math.round(y + Math.sin(a) * 18.6), 1, 1); } }
    else for (let i = 0; i < 7; i++) { const s = (c() / 1700 + i * 0.37) % 1, a = i * 2.4; ctx.globalAlpha = Math.sin(s * Math.PI) * 0.8 * va; ctx.fillStyle = i % 2 ? '#ffffff' : `rgb(${r},${g},${b})`; ctx.fillRect(Math.round(x + Math.cos(a) * 21), Math.round(y + Math.sin(a) * 11 - s * 30), 1, 1); } ctx.globalAlpha = 1;
  }
  const tiñe = (x, y, q) => { const ctx = J.ctx(), [r, g, b] = TINTE[q], G = ctx.createRadialGradient(x, y - 9, 1, x, y - 9, 17); G.addColorStop(0, `rgba(${r},${g},${b},.42)`); G.addColorStop(1, `rgba(${r},${g},${b},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = G; ctx.fillRect(x - 18, y - 27, 36, 36); ctx.restore(); };
  // ---------- las plumas que caen y se clavan ----------
  let parada = null; const deCanto = () => { const im = J.cosas()?.pluma, im2 = J.cosas()?.plumar; if (parada || !im || !im2) return parada; return (parada = [im, im2].map((p) => { const cv = Object.assign(document.createElement('canvas'), {width: p.height, height: p.width}), g = cv.getContext('2d'); g.translate(p.height, 0); g.rotate(Math.PI / 2); g.drawImage(p, 0, 0); return cv; })); }; // la misma pluma, con la punta para abajo
  function plumas(j, cosas) {
    const q = t(), P = deCanto(), ctx = J.ctx(); if (!P) return; const im = P[j.fz ? 1 : 0], llama = j.st === 'lluvia' && j.fv ? j.fv - ANG.lluvia.tirita : 1e15;
    for (const f of j.fi || []) for (let i = 1; i < f.length; i += 2) { const x = f[i], y = f[i + 1], e = f[0] - q; if (e > 0) cosas.push({y: y + 0.1, d: () => ctx.drawImage(im, x - 3, Math.round(y - 18 - e * 0.26), im.width, im.height)}); else { const s = q > llama ? Math.round(Math.sin(q / 17 + i)) : 0; cosas.push({y, d: () => { ctx.drawImage(im, 0, 0, im.width, 15, x - 3 + s, y - 15, im.width, 15); if (q > llama && Math.floor(q / 60) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + s, y - 15, 1, 9); } }}); } }
  }
  let avisos = null; const FASES = 10; // el círculo rojo que se llena, dibujado una sola vez
  function hojaAvisos() {
    if (avisos) return avisos; const R = ANG.lluvia.r, cv = Object.assign(document.createElement('canvas'), {width: R * 2 * (FASES + 2), height: 11}), g = cv.getContext('2d');
    for (let n = 0; n < FASES + 2; n++) { const k = Math.min(1, n / FASES), X = n * R * 2 + R; for (let y = -5; y <= 5; y++) { const w = Math.round(Math.sqrt(1 - (y / 5.6) ** 2) * R), m = Math.round(w * k); g.fillStyle = 'rgba(255,74,62,.2)'; g.fillRect(X - w, y + 5, w * 2, 1); if (Math.abs(y) < 5.6 * k) { g.fillStyle = 'rgba(255,74,62,.34)'; g.fillRect(X - m, y + 5, m * 2, 1); } g.fillStyle = n > FASES ? '#ffffff' : '#ff6a54'; g.fillRect(X - w, y + 5, 1, 1); g.fillRect(X + w - 1, y + 5, 1, 1); if (Math.abs(y) === 5) g.fillRect(X - w, y + 5, w * 2, 1); } }
    return (avisos = cv);
  }
  function avisosPlumas(j) {
    const q = t(), ctx = J.ctx(), R = ANG.lluvia.r; for (const f of j.fi || []) { const e = f[0] - q; if (e < 0) { ctx.fillStyle = 'rgba(16,10,34,.42)'; for (let i = 1; i < f.length; i += 2) ctx.fillRect(f[i] - 3, f[i + 1] - 1, 6, 2); continue; }
      const k = 1 - e / ANG.lluvia.cae, n = k > 0.72 && Math.floor(q / 50) % 2 ? FASES + 1 : lim(Math.round(k * FASES), 0, FASES), im = hojaAvisos(); for (let i = 1; i < f.length; i += 2) ctx.drawImage(im, n * R * 2, 0, R * 2, 11, f[i] - R, f[i + 1] - 5, R * 2, 11); }
  }

  // ---------- lo que te toca ----------
  function toca(j) {
    const yo = J.yo(), q = t(); for (const f of j.fi || []) if (f[0] <= q && !cayo.has(f[0])) { cayo.add(f[0]); J.son('x-tin', 0.35, 0.7); J.temblor(1.5); if (q - f[0] < 300 && yo.hp > 0) for (let i = 1; i < f.length; i += 2) if (Math.hypot(f[i] - yo.x, (f[i + 1] - yo.y) * 1.5) < ANG.lluvia.r) { J.herirme(1, {x: f[i], y: f[i + 1] - 6, quien: 'j:angel'}); break; } }
    if (yo.hp <= 0 || j.abierto || j.bajo || j.st === 'cambia' || j.st === 'sale' || (j.st === 'sombra' && j.hecho < 3)) return; if (Math.hypot(j.x - yo.x, (j.y - yo.y) * 1.3) < 13) { J.herirme(1, j); return; }
    if (j.st === 'tajo') { const u = q - (j.t1 || j.t) - (j.hecho ? ANG.tajo.otra : ANG.tajo.aviso); if (u >= 0 && u < ANG.tajo.dura + 40) for (const l of [13, 25, 36]) if (Math.hypot(j.x + Math.cos(j.dir) * l - yo.x, j.y + Math.sin(j.dir) * l * 0.85 - yo.y) < 11) { J.herirme(luzDe(j, j.x, j.y, q) == null ? 1 : 1.5, j); return; } }
  }
  // ---------- él ----------
  let tono = null;
  function pinta(fila, col, x, y, esp, o = {}) {
    const im = J.hoja('angel'), ctx = J.ctx(); if (!im) return; let f = im, sx = col * W, sy = fila * H; const alto_ = o.corta != null ? Math.max(0, H - 30 - Math.round(o.corta)) : H;
    if (o.tinta) { tono ||= Object.assign(document.createElement('canvas'), {width: W, height: H}); const g = tono.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(im, sx, sy, W, H, 0, 0, W, H); g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.tinta; g.fillRect(0, 0, W, H); f = tono; sx = sy = 0; }
    ctx.save(); ctx.imageSmoothingEnabled = false; if (o.alfa != null) ctx.globalAlpha = o.alfa; if (o.brilla) ctx.filter = 'brightness(1.6)'; ctx.translate(Math.round(x), Math.round(y - (o.z || 0))); if (esp) ctx.scale(-1, 1); ctx.drawImage(f, sx, sy, W, alto_, -PX, -PY + (o.corta != null ? Math.round(o.corta) : 0), W, alto_); ctx.restore();
  }
  function aura(x, y, R, [r, g, b], k) { const ctx = J.ctx(), G = ctx.createRadialGradient(x, y, 4, x, y, R); G.addColorStop(0, `rgba(${r},${g},${b},${r2(k)})`); G.addColorStop(1, `rgba(${r},${g},${b},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = G; ctx.fillRect(x - R, y - R, R * 2, R * 2); ctx.restore(); }
  function elAngel(j) {
    const q = t(), e = q - j.t, [fila, col, esp] = cuadroAngel(j, q), pie = !!j.luna || j.st === 'cambia', z = pie || j.st === 'cae' ? 0 : 2 + Math.round(Math.sin(c() / 380) * 2), o = {z, brilla: !!j.hurt && c() - j.hurt < 80}; let dx = 0;
    if (j.st === 'entra') { const k = lim(e / 900, 0, 1); aura(j.x, j.y - 46, 78, [255, 226, 160], 0.7 * (1 - k * 0.7)); if (k < 1) { o.alfa = 0.25 + 0.75 * k; o.tinta = `rgba(255,248,224,${r2(1 - k)})`; } }
    else if (j.fz) aura(j.x, j.y - 44, 66, [255, 120, 92], 0.34 + 0.1 * Math.sin(c() / 120)); else if (!pie && j.st !== 'cae') aura(j.x, j.y - 46, 62, [255, 236, 190], 0.16);
    if (j.tl) { const k = lim((q - j.tl) / ANG.luz.toma, 0, 1); aura(j.x, j.y - 40 * k, 30 + 40 * k, [255, 230, 170], 0.3 + 0.5 * k); } if (j.st === 'vitral' && j.hecho === 1 && e > ANG.vitral.baja) o.tinta = `rgba(255,244,210,${r2(lim((e - ANG.vitral.baja) / 260, 0, 0.9))})`;
    if (j.st === 'sombra' && j.hecho === 0) o.corta = lim((q - j.t1) / ANG.sombra.hunde, 0, 1) * 70; if (j.st === 'tajo' && q - j.t1 < (j.hecho ? ANG.tajo.otra : ANG.tajo.aviso) && q - j.t1 > (j.hecho ? ANG.tajo.otra : ANG.tajo.aviso) - 150) dx = Math.round(Math.sin(c() / 12)); if (j.st === 'cambia') dx = e < 900 ? Math.round(Math.sin(c() / 15)) : 0;
    J.sombra(j.x, j.y, pie ? 10 : 15); pinta(fila, col, j.x + dx, j.y, esp, o);
    if (j.st === 'astillas') { const im = J.cosas()?.astilla, ctx = J.ctx(); if (im) for (let i = j.sa || 0; i < (j.na || 0); i++) { const [x, y] = orbita(j, i, q, j.na), k = lim(e / 260, 0, 1); ctx.save(); ctx.globalAlpha = k; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(Math.atan2(J.yo().y - 8 - y, J.yo().x - x)); ctx.drawImage(im, -6, -3); ctx.restore(); } }
    if (j.st === 'tajo') filo(j, q - j.t1 - (j.hecho ? ANG.tajo.otra : ANG.tajo.aviso));
  }
  function filo(j, u) { // el tajo de vidrio, hacia donde de verdad va
    if (u < 0 || u > 230) return; const ctx = J.ctx(), k = u / 230, x = j.x + Math.cos(j.dir) * 8, y = j.y - 14 + Math.sin(j.dir) * 8, s = j.hecho % 2 ? -1 : 1; ctx.save(); ctx.globalAlpha = 1 - k * k;
    for (const [col, R, g] of [['#2a62b8', 31, 5], ['#a8d8ff', 30, 3], ['#ffffff', 29, 1]]) { ctx.fillStyle = col; for (let i = -48; i <= 48; i++) { const p = (i + 48) / 96; if (p > k * 2.4 + 0.25) continue; const a = j.dir + s * i / 48 * 1.35, w = Math.max(1, Math.round(g * Math.sin(p * Math.PI) * (1 - k * 0.6))); ctx.fillRect(Math.round(x + Math.cos(a) * R - w / 2), Math.round(y + Math.sin(a) * R * 0.86 - w / 2), w, w); } } ctx.restore();
  }
  function mancha(j) { // su sombra, cuando te persigue por el piso
    const q = t(), ctx = J.ctx(), k = j.hecho === 0 ? lim((q - j.t1) / ANG.sombra.hunde, 0, 1) : j.hecho === 3 ? 1 - lim((q - j.t1) / 200, 0, 1) : 1; if (k <= 0) return; const X = Math.round(j.x), Y = Math.round(j.y);
    for (const [R, col] of [[17, 'rgba(28,14,52,.75)'], [13, '#150c2a']]) { ctx.fillStyle = col; for (let y = -8; y <= 8; y++) { const w = Math.sqrt(Math.max(0, 1 - (y / 8) ** 2)) * R * k + Math.sin(c() / 70 + y * 1.3) * 1.6 * k; if (w > 0) ctx.fillRect(Math.round(X - w), Y + Math.round(y * (R / 17)), Math.round(w * 2), 1); } }
    if (k > 0.8) { ctx.fillStyle = Math.floor(c() / 90) % 9 ? '#a8d8ff' : '#ffffff'; ctx.fillRect(X - 5, Y - 2, 3, 1); ctx.fillRect(X + 3, Y - 2, 3, 1); ctx.fillStyle = '#c42a3a'; ctx.fillRect(X + Math.round(Math.sin(c() / 160) * 9), Y + 2, 2, 1); }
  }
  function ruido(j) { // las chispas de la luz que se tomó y lo que suena su sombra
    const q = c(); if (j.fz && !j.bajo && q > chispa) { chispa = q + 170; J.brillo('chispaR', j.x + (Math.random() - 0.5) * 80, j.y - 34 - Math.random() * 34, 0.4, {ms: 20}); }
    if (j.st === 'sombra' && j.hecho === 0 && suena !== j.t1) { suena = j.t1; J.son('x-sombra', 0.7); } if (j.st === 'sombra' && j.hecho === 1 && q % 130 < 17) J.vfx('polvoC', j.x + (Math.random() - 0.5) * 16, j.y + 2, 0.22);
  }
  // ---------- cuando cae: vuelve a ser de luz, sonríe y se quiebra ----------
  function adios(j) { const e = c() - j.muerto; if (!fin) { fin = 1; J.son('x-coro', 0.8, 0.9); } if (fin === 1 && e > 900) { fin = 2; J.son('x-coro', 0.9, 1.25); J.brillo('pilar', j.x, j.y - 24, 1.1, {ms: 30}); } if (fin === 2 && e > 2100) { fin = 3; J.son('x-vitral', 0.9, 1.1); J.temblor(6); J.brillo('cristales', j.x, j.y - 34, 1.2, {ms: 36}); trozos(j.x, j.y - 26, 46); } }
  function elAdios(j) { const e = c() - j.muerto; if (e > 2100) return; const col = e < 900 ? Math.min(2, Math.floor(e / 300)) : e < 1500 ? 3 : 4, k = lim((e - 900) / 400, 0, 1); if (k) aura(j.x, j.y - 34, 74, [255, 234, 180], 0.5 * k); J.sombra(j.x, j.y, 11); pinta(11, col, j.x, j.y - Math.round(k * 5), Math.cos(j.dir ?? 0) < -0.01, e > 900 && e < 1150 ? {tinta: `rgba(255,250,230,${r2(1 - (e - 900) / 250)})`} : e > 1850 ? {tinta: `rgba(255,250,230,${r2((e - 1850) / 260)})`} : {}); }

  return {
    toca: 1,
    entra() { dueno = null; blanco = []; rosas = []; cayo = new Set(); fin = 0; noche = 0; },
    blancos() { const j = J.jefe(), v = j?.vi; if (!sirve(j) || j !== dueno || !v || v.fin || t() < v.t + ANG.vitral.baja) return []; return blanco.filter((b) => v.m[b.n] < ANG.vitral.aguanta - 0.001); },
    pega(e, d, a) { // le diste a un vitral
      const j = J.jefe(), q = c(); if (!sirve(j) || e.cosa !== 'vitral' || q < e.no) return; e.no = q + 90; e.hurt = q; const v = j.vi, firme = v?.s || v?.k < 0; J.son('x-tin', firme ? 0.4 : 0.85, (firme ? 1.5 : 0.92) + Math.random() * 0.12); if (!firme) { J.son('e-v-golpe', 0.5); J.temblor(2); trozos(e.x, e.y - 30, 4); } J.brillo('chispaA', e.x + (Math.random() - 0.5) * 26, e.y - 20 - Math.random() * 30, 0.6, {ms: 20});
      if (J.manda()) pegarVitral(J.presta(), e.n, d); else J.evento({k: 'cp', v: e.n, d: r2(d)});
    },
    red(ev) { const j = J.jefe(); if (J.manda() && suyo(j) && ev.v != null) pegarVitral(J.presta(), +ev.v, +ev.d || 1); }, // le pegó otra persona del grupo
    fuerza: (x, y) => { const j = J.jefe(); return sirve(j) && luzDe(j, x, y, t()) != null ? 1.5 : 1; }, // parado en la luz pegas más fuerte
    paso(dt) {
      const j = J.jefe(); vuelan(dt); if (!suyo(j)) return; if (dueno !== j) nuevo(j); if (j.muerto) { noche = Math.max(0, noche - dt * 0.9); adios(j); return; }
      noche = lim(noche + (j.f2 ? dt * 0.8 : -dt), 0, 1); vitrales(j); ruido(j); if (!j.entrando && !J.intro()) toca(j);
    },
    suelo() {
      const j = J.jefe(), ctx = J.ctx(), q = t(); if (!suyo(j) || j.muerto) return; for (const l of charcos(j, q)) charco(j, l, q); avisosPlumas(j);
      if (j.st === 'sombra') mancha(j); if (j.st === 'tajo') { const u = q - (j.t1 || j.t), av = j.hecho ? ANG.tajo.otra : ANG.tajo.aviso; if (u < av) J.franja(ctx, {x: j.x, y: j.y, a: j.dir, largo: 96, ancho: 20, t: q}); }
    },
    enCola(cosas) {
      const j = J.jefe(); for (const o of rosas) cosas.push({y: o.y, d: () => pintaTrozo(o)}); if (!suyo(j)) return; if (j.muerto) { cosas.push({y: j.y, d: () => elAdios(j)}); return; } if (dueno !== j) return; const yo = J.yo(), q = t();
      if (!j.bajo) cosas.push({y: j.y + 0.3, d: () => elAngel(j)}); if (j.vi) { for (let n = 0; n < 4; n++) cosas.push({y: VITRALES[n][1], d: () => unVitral(j, n)}); cosas.push({y: 1e6, d: () => destello(j)}); } plumas(j, cosas);
      const l = luzDe(j, yo.x, yo.y, q); if (l != null && yo.hp > 0) cosas.push({y: yo.y + 0.2, d: () => tiñe(yo.x, yo.y, l)});
    },
    claros() { // la sala se apaga con él: quedan la luna que se pasea, él y tú
      const j = J.jefe(), l = []; if (!suyo(j) || noche <= 0) return l; l.base = `rgb(${DIA.map((v, i) => Math.round(v + (NOCHE[i] - v) * noche))})`; const yo = J.yo(); l.push([yo.x, yo.y - 8, 62, 0.7 * noche]); if (!j.muerto) { for (const [x, y, k] of charcos(j, t())) l.push([x, y - 4, 64, k * noche]); if (!j.bajo) l.push([j.x, j.y - 26, 66, 0.9]); for (const o of J.jefe().vi ? VITRALES : []) l.push([o[0], o[1] - 40, 40, 0.8]); } else l.push([j.x, j.y - 30, 92, 1]); return l;
    },
    foco() { const j = J.jefe(); return suyo(j) && j.st === 'vitral' ? {x: 192, y: 84} : null; }, // con los vitrales abajo, la cámara los encuadra
    posa(j) { if (j.luna) { J.sombra(0, 0, 11); pinta(6, 0, 0, 0, false); return; } const ctx = J.ctx(); ctx.save(); ctx.beginPath(); ctx.rect(-90, -200, 180, 200); ctx.clip(); pinta(0, 0, 0, 20, false); ctx.restore(); }, // asoma detrás de la losa: entero no cabe y se le cortaba la aureola
    piezas() { const j = J.jefe(); return {j: j && {x: j.x, y: j.y, st: j.st, bajo: j.bajo, fz: j.fz, luna: j.luna}, vi: j?.vi && {...j.vi}, luces: j && charcos(j, t()), fi: (j?.fi || []).length, trozos: rosas.length, noche}; },
  };
}
