// La antesala del calabozo: un claro del bosque de noche frente al portal. No hay paneles ni botones:
// - tú estás parado en una de las 4 piedras rúnicas frente al portal; tus compañeros en las otras.
// - tocar una piedra vacía arma el grupo (las piedras se encienden llamando a los demás).
// - los grupos de otros cuelgan como estandartes a los lados: tocar uno es unirse.
// - mantener apretado el portal lo carga y bajan (solo o el anfitrión con todos).
// - el letrero de abajo a la izquierda vuelve a la plaza (y te saca del grupo).
// Todo se pinta en un lienzo chico (píxeles del mundo) y se agranda entero; los textos van encima en nítido.
import {G, drawChar, drawFrame, pixelText, FONT, CELL} from './plaza-gfx.js?v=18';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const MANTENER = 750; // ms apretando el portal para bajar
const BANDERAS = ['#c0485a', '#4a7ac0', '#d0a040', '#5aa070'];

export function abrirAntesala({S, send, Audio, portal, alBajarSolo, alCerrar}) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  cv.className = 'antesala'; cv.setAttribute('aria-label', 'Portal del calabozo');
  Object.assign(cv.style, {position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: 60, touchAction: 'none', background: '#07050c'});
  document.body.append(cv);
  const lo = document.createElement('canvas'), lx = lo.getContext('2d'); // lienzo chico
  let dpr = 1, k = 4, VW = 256, VH = 144, raf = 0, t0 = performance.now(), cierre = 0, carga = null, flash = 0, vistos = new Map(), cerrado = false;
  const luciernagas = Array.from({length: 22}, (_, i) => ({x: (i * 97) % 997 / 997, y: (i * 61) % 613 / 613, f: i * 0.7}));
  function medir() {
    dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    k = Math.max(2, Math.round(cv.height / 112)); VW = Math.ceil(cv.width / k); VH = Math.ceil(cv.height / k); lo.width = VW; lo.height = VH;
  }
  medir(); addEventListener('resize', medir);

  // ---------- lugares de la escena (en píxeles del mundo) ----------
  const L = () => {
    const cx = Math.round(VW / 2), gy = Math.round(VH * 0.56), ancho = Math.min(VW / 2 - 24, 104);
    const piedras = [-46, -16, 16, 46].map((dx, i) => ({x: cx + dx, y: gy + 33 - (i === 0 || i === 3 ? 5 : 0)}));
    const lados = [[cx - ancho - 8, gy + 2], [cx + ancho - 12, gy + 2], [cx - ancho + 14, gy + 30], [cx + ancho - 34, gy + 30]].map(([x, y]) => ({x: Math.round(x), y}));
    return {cx, gy, portal: {x: cx, y: gy - 2}, piedras, lados, letrero: {x: 22, y: VH - 8}};
  };
  const grupo = () => (S.grupo?.g && !S.grupo.g.jugando ? S.grupo.g : null); // un grupo que ya está jugando sin mí no cuenta: puedo bajar solo
  const yoPuesto = () => S.grupo ? S.grupo.yo : -1;
  const soyAnfitrion = () => !grupo() || grupo().host === yoPuesto();
  const miembros = () => {
    const g = grupo();
    const out = [null, null, null, null], PIEDRA = [1, 2, 0, 3]; // puesto → piedra: el que armó el grupo queda al centro
    if (g) { g.m.forEach((m, i) => { if (m && !m.fuera) out[PIEDRA[i]] = {...m, i, host: i === g.host, yo: i === yoPuesto()}; }); return out; }
    const me = S.players?.get(S.me);
    return [null, {name: me?.name || '', look: me?.look || {c: 0}, i: 1, host: true, yo: true}, null, null];
  };

  // ---------- dibujo ----------
  function cielo(t) {
    const bandas = ['#0b0918', '#0f0c20', '#141029', '#191433', '#1f183c'], h = Math.round(VH * 0.62);
    bandas.forEach((c, i) => { lx.fillStyle = c; lx.fillRect(0, Math.round(i * h / bandas.length), VW, Math.ceil(h / bandas.length) + 1); });
    for (let i = 0; i < 40; i++) { const x = (i * 131) % VW, y = (i * 47) % Math.round(VH * 0.4); if (Math.sin(t / 700 + i * 2.1) > 0.6) { lx.fillStyle = i % 5 ? '#6a6390' : '#d8d0ff'; lx.fillRect(x, y, 1, 1); } }
    lx.fillStyle = '#e8e0c8'; lx.fillRect(VW - 46, 14, 7, 7); lx.fillRect(VW - 47, 15, 9, 5); lx.fillStyle = '#1f183c'; lx.fillRect(VW - 44, 13, 6, 6); // luna
  }
  function suelo(gy) {
    const s = G.ground?.bosque;
    if (s) { for (let x = 0; x < VW; x += 96) for (let y = gy - 14; y < VH; y += 96) lx.drawImage(s, 0, 0, 96, 96, x, y, 96, 96); }
    else { lx.fillStyle = '#21402b'; lx.fillRect(0, gy - 14, VW, VH); }
    // noche sobre el suelo: tramado que oscurece hacia los bordes, el portal alumbra el centro
    const im = lx.getImageData(0, gy - 14, VW, VH - gy + 14), d = im.data, cx = VW / 2;
    for (let y = 0; y < im.height; y++) for (let x = 0; x < VW; x++) {
      const dd = Math.hypot((x - cx) / 1.6, y - 10) / 90, osc = Math.min(1, Math.max(0, dd));
      const i = (y * VW + x) * 4, b = BAYER[(y & 3) * 4 + (x & 3)] / 16 < osc * 0.7 ? 0.7 : 0.95;
      d[i] *= b * 0.9; d[i + 1] *= b * 0.85; d[i + 2] = Math.min(255, d[i + 2] * b * 1.15 + 6);
    }
    lx.putImageData(im, 0, gy - 14);
    lx.fillStyle = '#0d1a14'; lx.fillRect(0, gy - 15, VW, 1);
  }
  function arboles(gy, t) { // fila de árboles del bosque al fondo, oscurecidos
    lx.save();
    const cx = VW / 2, fila = ['arbol', 'arbolAncho', 'arbolClaro', 'arbol', 'arbolClaroAncho'];
    // fila del fondo: árboles bajos para que se vea el cielo encima
    for (let x = -24, i = 0; x < VW + 24; x += 26, i++) drawFrame(lx, fila[i % fila.length], x, gy - 52 - (i * 7 % 3) * 3);
    // marco: árboles grandes a los lados, lejos del portal
    for (let x = -30, i = 0; x < VW + 30; x += 40, i++) { if (Math.abs(x + 23 - cx) < 92) continue; drawFrame(lx, i % 2 ? 'arbolGrande2' : 'arbolGrande', x, gy - 66 + (i % 3) * 4); }
    lx.globalCompositeOperation = 'source-atop'; lx.fillStyle = 'rgba(8,6,28,0.45)'; lx.fillRect(0, 0, VW, gy); lx.globalCompositeOperation = 'source-over';
    lx.restore();
  }
  function luz(x, y, r, rgb) { // luz tramada que suma
    lx.globalCompositeOperation = 'lighter';
    for (let yy = -r; yy <= r; yy++) for (let xx = -r * 1.5; xx <= r * 1.5; xx++) { const d = Math.hypot(xx / 1.5, yy) / r; if (d > 1) continue; const X = Math.round(x + xx), Y = Math.round(y + yy * 0.6); if (BAYER[(Y & 3) * 4 + (X & 3)] / 16 > (1 - d) * 0.9) continue; lx.fillStyle = `rgba(${rgb},${0.1 + (1 - d) * 0.12})`; lx.fillRect(X, Y, 1, 1); }
    lx.globalCompositeOperation = 'source-over';
  }
  function brilloPortal(p, t) { // luz morada tramada que respira
    const r = 34 + Math.round(Math.sin(t / 420) * 3);
    for (let y = -r; y <= r; y++) for (let x = -r * 1.6; x <= r * 1.6; x++) {
      const d = Math.hypot(x / 1.6, y) / r; if (d > 1) continue;
      const X = Math.round(p.x + x), Y = Math.round(p.y - 22 + y * 0.9); if (BAYER[(Y & 3) * 4 + (X & 3)] / 16 > (1 - d) * 0.55) continue;
      lx.fillStyle = d < 0.45 ? 'rgba(200,160,255,.22)' : 'rgba(150,100,255,.16)'; lx.fillRect(X, Y, 1, 1);
    }
  }
  function piedra(p, viva, miya, t, i) {
    lx.fillStyle = '#0a0f12'; lx.fillRect(p.x - 9, p.y - 1, 18, 4); lx.fillRect(p.x - 7, p.y + 3, 14, 1);
    lx.fillStyle = '#3c4256'; lx.fillRect(p.x - 8, p.y - 2, 16, 3); lx.fillRect(p.x - 6, p.y + 1, 12, 1);
    lx.fillStyle = '#5a6078'; lx.fillRect(p.x - 6, p.y - 3, 12, 1);
    const on = viva || (Math.sin(t / 380 + i * 1.3) > 0.2 && !grupo()); // sin grupo, las vacías titilan llamando
    lx.fillStyle = on ? (miya ? '#ffe28a' : '#c9a6ff') : '#262a38';
    lx.fillRect(p.x - 3, p.y - 2, 2, 1); lx.fillRect(p.x, p.y - 2, 1, 1); lx.fillRect(p.x + 2, p.y - 2, 2, 1);
    if (viva) { lx.fillStyle = miya ? 'rgba(255,226,138,.18)' : 'rgba(201,166,255,.14)'; for (let y = 0; y < 26; y += 2) lx.fillRect(p.x - 5 + (y % 4 ? 1 : 0), p.y - 4 - y, 10 - (y % 4 ? 2 : 0), 1); }
  }
  function corona(x, y) {
    lx.fillStyle = '#7a4a10'; lx.fillRect(x - 3, y, 7, 3);
    lx.fillStyle = '#f7c548'; lx.fillRect(x - 3, y, 1, 2); lx.fillRect(x, y - 1, 1, 3); lx.fillRect(x + 3, y, 1, 2); lx.fillRect(x - 2, y + 1, 5, 1);
  }
  function estandarte(p, g, i, t) {
    const c = BANDERAS[i % BANDERAS.length], ond = Math.round(Math.sin(t / 300 + i) * 1);
    lx.fillStyle = '#3a2618'; lx.fillRect(p.x - 1, p.y - 34, 2, 36); lx.fillStyle = '#5c3e24'; lx.fillRect(p.x - 1, p.y - 34, 1, 36);
    lx.fillStyle = '#f7c548'; lx.fillRect(p.x - 1, p.y - 36, 2, 2);
    lx.fillStyle = '#10141a'; lx.fillRect(p.x + 1, p.y - 33, 18, 22 + ond);
    lx.fillStyle = c; lx.fillRect(p.x + 2, p.y - 32, 16, 20 + ond); lx.fillRect(p.x + 2, p.y - 12 + ond, 6, 2); lx.fillRect(p.x + 12, p.y - 12 + ond, 6, 2);
    lx.fillStyle = 'rgba(255,255,255,.18)'; lx.fillRect(p.x + 2, p.y - 32, 16, 1);
    // cara del anfitrión en el paño
    lx.save(); lx.beginPath(); lx.rect(p.x + 2, p.y - 32, 16, 13); lx.clip(); drawChar(lx, g.look?.c ?? 0, 0, 0, p.x + 10, p.y - 13, false, 1); lx.restore();
    for (let j = 0; j < 4; j++) { lx.fillStyle = '#10141a'; lx.fillRect(p.x + 3 + j * 4, p.y - 17, 3, 3); lx.fillStyle = j < g.n ? '#f7c548' : '#4a3040'; lx.fillRect(p.x + 4 + j * 4, p.y - 16, 1, 1); }
  }
  function letrero(p) {
    lx.fillStyle = '#2a1a10'; lx.fillRect(p.x - 1, p.y - 16, 3, 17);
    lx.fillStyle = '#10141a'; lx.fillRect(p.x - 16, p.y - 20, 28, 10); lx.fillRect(p.x - 18, p.y - 18, 2, 6);
    lx.fillStyle = '#9c6a3e'; lx.fillRect(p.x - 15, p.y - 19, 26, 8); lx.fillRect(p.x - 17, p.y - 17, 2, 4);
    lx.fillStyle = '#c08a52'; lx.fillRect(p.x - 15, p.y - 19, 26, 1); lx.fillStyle = '#6e4628'; lx.fillRect(p.x - 15, p.y - 12, 26, 1);
  }
  function anillo(p, f) { // carga del portal: 16 segmentos alrededor
    const n = 16, on = Math.floor(f * n);
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * Math.PI * 2, x = Math.round(p.x + Math.cos(a) * 28), y = Math.round(p.y - 22 + Math.sin(a) * 28);
      lx.fillStyle = '#10141a'; lx.fillRect(x - 2, y - 2, 4, 4); lx.fillStyle = i < on ? '#ffe28a' : '#3a2a5a'; lx.fillRect(x - 1, y - 1, 2, 2); }
  }
  function flecha(p, t) { // chevrón que invita a bajar
    const y = Math.max(2, p.y - 62) + Math.round(Math.sin(t / 220) * 2);
    for (let i = 0; i < 4; i++) { lx.fillStyle = '#10141a'; lx.fillRect(p.x - 5 + i, y + i - 1, 10 - 2 * i, 3); }
    for (let i = 0; i < 3; i++) { lx.fillStyle = '#ffe28a'; lx.fillRect(p.x - 4 + i, y + i, 8 - 2 * i, 1); }
  }

  const nombres = []; // textos para pasar en nítido: [txt, x, y, color, tamaño]
  function escena(t) {
    const Lg = L(), {gy, portal: P} = Lg, M = miembros(), lista = S.grupos || [];
    nombres.length = 0;
    lx.imageSmoothingEnabled = false; lx.clearRect(0, 0, VW, VH);
    arboles(gy, t); suelo(gy);
    // flores y piedras de adorno (fijas)
    for (const [dx, dy, n] of [[-80, 6, 'hongo'], [70, 10, 'floresRosa'], [-30, 46, 'flores'], [96, 40, 'hongoRojo'], [-104, 32, 'rocaChica'], [120, 0, 'piedra']]) drawFrame(lx, n, Lg.cx + dx, gy + dy - 16);
    drawFrame(lx, 'farol', Lg.cx - 38, gy - 44); drawFrame(lx, 'farol', Lg.cx + 26, gy - 44);
    if (!grupo()) lista.slice(0, 4).forEach((g, i) => estandarte(Lg.lados[i], g, i, t));
    letrero(Lg.letrero);
    // noche: oscurece solo lo dibujado (el cielo va detrás, con su luna y estrellas intactas)
    lx.globalCompositeOperation = 'source-atop'; lx.fillStyle = 'rgba(16,13,48,0.58)'; lx.fillRect(0, 0, VW, VH);
    lx.globalCompositeOperation = 'destination-over'; cielo(t); lx.globalCompositeOperation = 'source-over';
    for (const fx of [Lg.cx - 32, Lg.cx + 32]) luz(fx, gy - 40, 16, '255,200,120');
    luz(P.x, P.y + 12, 40, '170,120,255');
    brilloPortal(P, t);
    if (portal?.complete && portal.naturalWidth) { const f = Math.floor(t / (carga ? 50 : 100)) % 7; lx.drawImage(portal, (f % 4) * 64, Math.floor(f / 4) * 64, 64, 64, P.x - 32, P.y - 54, 64, 64); }
    const puedo = soyAnfitrion() && !cierre;
    if (carga) anillo(P, Math.min(1, (t - carga) / MANTENER)); else if (puedo) flecha(P, t);
    // estandartes de los grupos de otros (si no estoy en uno)
    if (!grupo()) lista.slice(0, 4).forEach((g, i) => { const p = Lg.lados[i]; nombres.push([g.name, p.x + 10, p.y - 38, '#fff8e6', 3.2]); });
    // piedras y quienes están en ellas (de atrás hacia adelante)
    const orden = [1, 2, 0, 3];
    for (const i of orden) piedra(Lg.piedras[i], !!M[i], !!M[i]?.yo, t, i);
    for (const i of orden) {
      const m = M[i], p = Lg.piedras[i]; if (!m) continue;
      let v = vistos.get(m.name + i); if (!v) { v = {t: t}; vistos.set(m.name + i, v); if (t - t0 > 400) Audio.play('cloc'); }
      const e = t - v.t, cae = e < 260 ? Math.round((1 - e / 260) ** 2 * -40) : 0;
      lx.fillStyle = 'rgba(0,0,0,.35)'; lx.fillRect(p.x - 6, p.y - 2, 12, 2);
      lx.filter = 'brightness(0.82) saturate(0.85)'; drawChar(lx, m.look?.c ?? 0, e < 260 ? 2 : 0, e < 260 ? 0 : Math.floor((t + i * 300) / 140) % 8, p.x, p.y - 2 + cae, i >= 2, 1); lx.filter = 'none';
      if (e >= 260 && e < 420) { lx.fillStyle = '#d8d0ff'; for (const dx of [-8, -5, 5, 8]) lx.fillRect(p.x + dx, p.y - 2 - ((e - 260) / 60 | 0), 1, 1); }
      if (m.host && grupo()) corona(p.x, p.y - CELL - 4 + cae);
      nombres.push([m.name || '', p.x, p.y - CELL - (m.host && grupo() ? 7 : 2) + cae, m.yo ? '#ffe28a' : '#fff8e6', 3.4]);
    }
    nombres.push(['Plaza', Lg.letrero.x - 2, Lg.letrero.y - 12.6, '#fff1d6', 3.2, true]);
    // luciérnagas
    for (const l of luciernagas) { const x = Math.round((l.x * VW + Math.sin(t / 1300 + l.f) * 8) % VW), y = Math.round(gy - 40 + l.y * 70 + Math.cos(t / 900 + l.f) * 4); if (Math.sin(t / 500 + l.f * 3) > -0.2) { lx.fillStyle = '#d8ff8a'; lx.fillRect(x, y, 1, 1); } }
  }
  function frame(now) {
    if (cerrado) return;
    const t = now - t0;
    escena(t);
    if (carga && t - carga >= MANTENER) { carga = null; bajar(t); }
    ctx.imageSmoothingEnabled = false; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#07050c'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(lo, 0, 0, VW * k, VH * k);
    for (const [txt, x, y, col, s, sombra] of nombres) {
      ctx.font = `600 ${Math.round(k * s * 2)}px ${FONT}`;
      if (sombra) { ctx.textAlign = 'center'; ctx.fillStyle = '#5a3418'; ctx.fillText(txt, Math.round(x * k), Math.round(y * k + k)); ctx.fillStyle = col; ctx.fillText(txt, Math.round(x * k), Math.round(y * k)); continue; }
      pixelText(ctx, txt, x * k, y * k, k * s * 2, {fill: col, stroke: '#10141a', px: k / 2});
    }
    // entrada y salida: iris en escalones
    const ab = Math.min(1, t / 320), ci = cierre ? Math.min(1, (now - cierre) / 360) : 0, r = Math.max(0, ab - ci);
    if (r < 1) iris(r);
    if (flash) { const f = (now - flash) / 260; if (f < 1) { ctx.fillStyle = `rgba(255,240,255,${(1 - f) * 0.8})`; ctx.fillRect(0, 0, cv.width, cv.height); } }
    if (cierre && ci >= 1) { fin(); return; }
    raf = requestAnimationFrame(frame);
  }
  function iris(r) {
    const R = Math.hypot(cv.width, cv.height) / 2 * (Math.floor(r * 8) / 8), cx = cv.width / 2, cy = cv.height * 0.45, p = k * 2;
    ctx.fillStyle = '#07050c';
    for (let y = 0; y < cv.height; y += p) { const dy = y + p / 2 - cy, w = R * R - dy * dy; if (w <= 0) { ctx.fillRect(0, y, cv.width, p); continue; } const hw = Math.round(Math.sqrt(w) / p) * p; ctx.fillRect(0, y, Math.max(0, cx - hw), p); ctx.fillRect(cx + hw, y, cv.width, p); }
  }

  // ---------- tocar ----------
  const aMundo = (e) => [e.clientX * dpr / k, e.clientY * dpr / k];
  const cerca = (x, y, p, rx, ry, dy = 0) => Math.abs(x - p.x) < rx && Math.abs(y - (p.y + dy)) < ry;
  function bajar() {
    if (cierre) return;
    flash = performance.now(); Audio.play('viaje');
    if (grupo()) send({t: 'grupo', a: 'bajar'}); // el servidor nos manda a todos al calabozo
    else { cerrar(); alBajarSolo(); }
  }
  cv.addEventListener('pointerdown', (e) => {
    if (cierre) return;
    const [x, y] = aMundo(e), Lg = L(), t = performance.now() - t0;
    if (cerca(x, y, Lg.portal, 26, 30, -26)) { if (soyAnfitrion()) { carga = t; Audio.play('brillo'); } else Audio.play('error'); return; }
    if (cerca(x, y, Lg.letrero, 20, 14, -14)) { Audio.play('cerrar'); if (grupo()) send({t: 'grupo', a: 'salir'}); cerrar(); return; }
    const M = miembros();
    for (let i = 0; i < 4; i++) if (cerca(x, y, Lg.piedras[i], 12, 18, -10)) {
      if (!grupo() && !M[i]) { Audio.play('tambor'); send({t: 'grupo', a: 'crear'}); }
      else if (M[i]?.yo && grupo()) { Audio.play('cerrar'); send({t: 'grupo', a: 'salir'}); }
      return;
    }
    if (!grupo()) (S.grupos || []).slice(0, 4).forEach((g, i) => { const p = Lg.lados[i]; if (x > p.x - 4 && x < p.x + 22 && y > p.y - 38 && y < p.y + 2) { Audio.play('click'); send({t: 'grupo', a: 'unir', id: g.id}); } });
  });
  const soltar = () => { carga = null; };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar); cv.addEventListener('pointerleave', soltar);
  const tecla = (e) => { if (e.key === 'Escape') { if (grupo()) send({t: 'grupo', a: 'salir'}); cerrar(); } };
  addEventListener('keydown', tecla);

  function cerrar() { if (!cierre) cierre = performance.now(); }
  function fin() { cerrado = true; cancelAnimationFrame(raf); removeEventListener('resize', medir); removeEventListener('keydown', tecla); cv.remove(); alCerrar?.(); }
  if (S.grupo?.g?.jugando) { send({t: 'grupo', a: 'salir'}); S.grupo = null; } // quedó colgado de una partida de grupo que ya dejó
  send({t: 'grupo', a: 'lista'});
  raf = requestAnimationFrame(frame);
  return {cerrar, quitar: fin, get abierta() { return !cerrado; }, _prueba: () => ({L: L(), k, VW, VH, dpr})};
}
