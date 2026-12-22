// La forja de Bruni: calentar el metal, darle forma a martillazos, templarlo y levantarlo. El taller y Bruni se modelaron en
// Blender (fuentes en art/taller): taller.png trae los cuadros enteros de 256x160 y taller.json su orden y dónde va el metal en cada uno.
// La nota (0 buena, 1 excelente, 2 rara) la aplica el servidor. La primera vez, Bruni explica cada paso.
// íconos propios (16×16) de las cosas de las Tierras, en este orden en colado-forja.png
const FORJA = ['honda', 'espada_palo', 'lanza_cana', 'arco_rama', 'baston_aprendiz', 'hacha_lenador', 'espada_hierro', 'ballesta', 'yelmo_hierro'];
const HOJA = './plaza/taller.png?v=1', DATOS = './plaza/taller.json?v=1', TIRA = './plaza/colado-forja.png?v=1', TUTO = 'pz-forja-tuto';
// La interfaz va con el kit pixel de La Plaza (window.PX): papel crema, borde tinta, labio abajo y sombra corta.
const K = window.PX?.C || {tinta: '#4a3226', crema: '#fff7e2', crema2: '#f6e8c8', labio: '#ecd6aa', luz: '#ffffff', hueco: '#f2e2bf', huecoD: '#dcc394', huecoL: '#fffaea', huecoB: '#b99467',
  oro: ['#ffe48f', '#f7c548', '#d6962a'], durazno: ['#ffd6c6', '#ffac92', '#de7a64'], menta: ['#d2f4df', '#94d9b3', '#5aa985'], cielo: ['#d8f1fb', '#9dd5ee', '#5aa9cf'], lila: ['#e6defd', '#bdaaf0', '#8b77cf']};
const PREMIOS = ['Sale como siempre', '+1 a cada estadística', 'Todo al máximo y +1'];
const CAL = [['Buena', 'oro'], ['Excelente', 'menta'], ['Rara', 'cielo']];
const TINTA = K.tinta, SUAVE = '#8a6a52';
const FUEGO = [0.64, 0.84], FUEGO_C = 0.74, ZONA = [0.30, 0.48], CENTRO = 0.39, GOLPES = 4, CIERRA = 0.8;
const LECCION = {
  calentar: ['Primero, el fuego.', 'Mantén apretado y soplo', 'el fuelle. Suelta cuando', 'llegue entre las marcas.'],
  martillo: ['Ahora, el martillo.', 'Golpea cuando el anillo', 'se cierre. Son cuatro.'],
  templar: ['Falta el temple.', 'Se enfría solo. Toca', 'cuando esté rojo cereza,', 'entre las marcas.'],
  fin: ['Mientras mejor la forja,', 'mejor sale la pieza: Buena,', 'Excelente o Rara. El', 'material se gasta igual.'],
};
const CAL_STOPS = [[1, [255, 244, 200]], [0.75, [255, 176, 64]], [0.55, [255, 106, 26]], [0.39, [200, 30, 40]], [0.2, [90, 20, 20]], [0, [26, 8, 8]]];
function calor(h) { for (let i = 0; i < CAL_STOPS.length - 1; i++) { const [a, ca] = CAL_STOPS[i], [b, cb] = CAL_STOPS[i + 1]; if (h <= a && h >= b) { const t = (a - h) / (a - b); return ca.map((v, j) => Math.round(v + (cb[j] - v) * t)); } } return h > 1 ? CAL_STOPS[0][1] : [26, 8, 8]; }
const cargar = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
// hacia dónde mira la cámara en cada paso: centro y acercamiento
const CAMARA = {intro: [128, 80, 1], calentar: [64, 98, 2], llevar: [100, 96, 2], martillo: [128, 95, 2], girar: [160, 92, 2], templar: [192, 92, 2], sumergir: [192, 92, 2], alzar: [160, 80, 1], fin: [128, 80, 1]};
let abierto = null;

// pieza: canvas con el ícono del objeto (a su tamaño). premios: qué da cada nota. onFin(cal) se llama una sola vez; cerrar antes de soplar no gasta nada.
export function abrirColado({tpl = '', nombre, linea = '', pieza, premios = PREMIOS, retrato = null, sonido = true, onFin}) {
  if (abierto) return;
  const caja = document.createElement('div'), cv = document.createElement('canvas'), x = document.createElement('button');
  caja.className = 'colado'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', 'La forja de Bruni');
  caja.style.cssText = 'position:fixed;inset:0;z-index:90;background:rgba(8,9,16,.94);display:flex;align-items:center;justify-content:center;touch-action:none;-webkit-user-select:none;user-select:none';
  cv.width = 256; cv.height = 160; cv.style.cssText = 'image-rendering:pixelated;width:min(100vw,160vh);height:auto;aspect-ratio:256/160;display:block;cursor:pointer';
  x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Cerrar');
  x.style.cssText = 'position:absolute;top:max(12px,env(safe-area-inset-top));right:14px;width:44px;height:44px;border:0;padding:0;background:none;cursor:pointer';
  caja.append(cv, x); document.body.append(caja);
  if (window.PX) { // el mismo botón de cerrar que el tablón del herrero
    const b = document.createElement('canvas'), ic = document.createElement('canvas'), U = 4; x.textContent = '';
    const r = window.PX.pintar(b, 11, 10, {r: 5, relleno: K.durazno[1], rellenoL: K.durazno[0], labio: K.durazno[2], labioAlto: 1, borde: TINTA, alzado: 2, corte: 0.5});
    b.style.cssText = `position:absolute;left:0;top:0;width:${r.w * U}px;height:${r.H * U}px;image-rendering:pixelated`;
    const f = window.PX.ICONOS.cerrar; if (f) { ic.width = f[0].length; ic.height = f.length; window.PX.icono(ic.getContext('2d'), 'cerrar', 0, 0); ic.style.cssText = `position:absolute;left:${(11 - f[0].length) / 2 * U}px;top:${(10 - f.length) / 2 * U}px;width:${f[0].length * U}px;height:${f.length * U}px;image-rendering:pixelated`; }
    x.append(b, ic);
  } else { x.style.cssText += ';color:#fff7e2;font:28px Pixelify,monospace'; }
  const g = cv.getContext('2d');
  // Se dibuja en coordenadas de 256x160, pero el lienzo tiene la resolución real de la pantalla: el pixel art se agranda
  // en múltiplos enteros (nítido) y el texto se escribe a su tamaño final (limpio, sin borronearse al estirar).
  let R = 1;
  const medir = () => { const w = cv.getBoundingClientRect().width || 256, r = Math.max(1, Math.min(8, Math.ceil(w * (window.devicePixelRatio || 1) / 256))); if (r !== R || cv.width !== 256 * r) { R = r; cv.width = 256 * R; cv.height = 160 * R; } };
  medir(); addEventListener('resize', medir);
  const E = document.createElement('canvas'); E.width = 256; E.height = 160; const s = E.getContext('2d'); // la escena, a su tamaño
  let A = null, D = null, raf = 0, held = false, last = performance.now(), avisado = false;
  let iw = pieza?.width || 16, ih = pieza?.height || 16;
  // el tutorial sale una sola vez por paso: lo ya visto se guarda aunque se cierre a la mitad
  let tuto = false, yaVistas = []; try { const v = localStorage.getItem(TUTO); tuto = v !== '1'; yaVistas = tuto && v ? JSON.parse(v) : []; } catch {}
  const S = {fase: 'intro', ft: 0, t: 0, heat: 0.12, fuego: null, temple: null, golpes: [], bt: -0.5, dio: -1, forma: 0, shake: 0, parts: [], msg: '', msgT: 0, cal: null, empezo: false, leccion: null, cam: [128, 80, 1], destello: -1, soplo: 0,
    vistas: new Set(Array.isArray(yaVistas) ? yaVistas : [])};

  // ---------- sonido (provisorio, sintetizado) ----------
  let AC = null, M = null, NB = null, pourG = null, fireG = null;
  function audioInit() {
    if (AC || !sonido) return;
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    M = AC.createGain(); M.gain.value = 0.8; M.connect(AC.destination);
    NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const lazo = (freq, tipo, q) => { const s = AC.createBufferSource(); s.buffer = NB; s.loop = true; const f = AC.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q; const gg = AC.createGain(); gg.gain.value = 0; s.connect(f).connect(gg).connect(M); s.start(); return gg; };
    fireG = lazo(380, 'lowpass', 0.5); fireG.gain.value = 0.07;
    pourG = lazo(650, 'bandpass', 0.6);
  }
  function tono(t0, freq, dur, v, tipo = 'sine', f2) { const o = AC.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(freq, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur); const gg = AC.createGain(); gg.gain.setValueAtTime(0, t0); gg.gain.linearRampToValueAtTime(v, t0 + 0.005); gg.gain.exponentialRampToValueAtTime(0.0008, t0 + dur); o.connect(gg).connect(M); o.start(t0); o.stop(t0 + dur + 0.05); }
  function ruido(t0, dur, v, tipo, freq, q = 1) { const s = AC.createBufferSource(); s.buffer = NB; const f = AC.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q; const gg = AC.createGain(); gg.gain.setValueAtTime(v, t0); gg.gain.exponentialRampToValueAtTime(0.0008, t0 + dur); s.connect(f).connect(gg).connect(M); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05); }
  function sfx(s, v = 1, r = 1) {
    if (!AC) return; const t = AC.currentTime;
    if (s === 'click') tono(t, 620 * r, 0.05, 0.12 * v, 'square');
    else if (s === 'brillo') { tono(t, 880 * r, 0.7, 0.12 * v); tono(t, 1760 * r, 0.45, 0.05 * v); tono(t + 0.04, 1320 * r, 0.5, 0.05 * v, 'triangle'); }
    else if (s === 'golpe' || s === 'golpe2') { const b = s === 'golpe' ? 1 : 0.8; ruido(t, 0.09, 0.5 * v, 'bandpass', 2400 * r, 1.2); tono(t, 160 * b * r, 0.18, 0.5 * v, 'sine', 70); tono(t, 1240 * b * r, 0.55, 0.09 * v, 'triangle'); tono(t, 1870 * b * r, 0.4, 0.06 * v, 'triangle'); tono(t, 2710 * b * r, 0.25, 0.04 * v); }
    else if (s === 'crack') { ruido(t, 0.3, 0.6 * v, 'highpass', 1400); for (let i = 0; i < 5; i++) ruido(t + 0.03 * i + Math.random() * 0.02, 0.04, 0.35 * v, 'bandpass', 900 + Math.random() * 2500, 3); tono(t, 90, 0.35, 0.5 * v, 'sine', 40); }
    else if (s === 'epico') [523, 659, 784, 1047].forEach((fq, i) => { tono(t + i * 0.08, fq, 0.9 - i * 0.1, 0.09 * v, 'square'); tono(t + i * 0.08, fq * 2, 0.5, 0.03 * v); });
    else if (s === 'recoger') { tono(t, 660, 0.12, 0.1 * v, 'square'); tono(t + 0.09, 990, 0.22, 0.1 * v, 'square'); }
  }
  function siseo(dur = 1.6, v = 0.35) { if (!AC) return; const s = AC.createBufferSource(); s.buffer = NB; s.loop = true; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2200; const gg = AC.createGain(); const t = AC.currentTime; gg.gain.setValueAtTime(v, t); gg.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f).connect(gg).connect(M); s.start(); s.stop(t + dur + 0.05); }
  function fuelle(on) { if (pourG) { pourG.gain.setTargetAtTime(on ? 0.2 : 0, AC.currentTime, 0.08); fireG.gain.setTargetAtTime(on ? 0.16 : 0.07, AC.currentTime, 0.2); } }

  // ---------- la escena ----------
  // qué cuadro toca según el paso
  function pose() {
    const f = S.ft, c = (n, v) => Math.floor(f * v) % n;
    if (S.fase === 'intro') return f < 0.8 ? 'i' + c(4, 5) : 'ah' + Math.min(2, Math.floor((f - 0.8) * 11));
    if (S.fase === 'calentar') return held ? 'h' + Math.floor(S.soplo * 9) % 4 : 'h' + (c(2, 1.6));
    if (S.fase === 'llevar') return 'hy' + Math.min(2, Math.floor(f * 11));
    if (S.fase === 'martillo') { const d = S.dio; if (d >= 0 && d < 0.4) return d < 0.04 ? 'g1' : d < 0.2 ? 'g2' : 'g3'; return S.bt > 0.22 ? 'g0' : 'y' + (Math.floor(S.t * 3) % 2); }
    if (S.fase === 'girar') return 'yt' + Math.min(2, Math.floor(f * 11));
    if (S.fase === 'templar') return 't0';
    if (S.fase === 'sumergir') return f < 0.07 ? 't1' : f < 0.14 ? 't2' : f < 1.05 ? 't3' : f < 1.15 ? 't2' : f < 1.25 ? 't1' : 't0';
    if (S.fase === 'alzar') return 'tf' + Math.min(2, Math.floor(f * 10));
    return 'f' + c(4, 6);
  }
  // el metal: un lingote que a cada golpe toma más la forma de la pieza; se tiñe según lo caliente que esté
  const forjas = new Map(); let base = null;
  function metal(forma, h) {
    const hq = Math.round(Math.max(0, Math.min(1, h)) * 12) / 12, k = forma + ':' + hq; let c = forjas.get(k); if (c || !base) return c;
    c = document.createElement('canvas'); c.width = iw; c.height = ih; const x2 = c.getContext('2d'), im = x2.createImageData(iw, ih), q = forma / GOLPES, tono3 = [calor(Math.max(0.08, hq - 0.22)), calor(hq), calor(Math.min(1, hq + 0.28))];
    const lw = Math.min(iw, 13) / 2, lh = 3; // medio lingote
    for (let y = 0; y < ih; y++) for (let x0 = 0; x0 < iw; x0++) {
      const i = (y * iw + x0) * 4, dx = x0 + 0.5 - iw / 2, dy = y + 0.5 - ih / 2, enL = Math.abs(dx) < lw && Math.abs(dy) < lh, a = base[i + 3] > 100, lejos = Math.hypot(dx, dy) / Math.hypot(iw / 2, ih / 2);
      let n = -1;
      if (a && (forma >= GOLPES || lejos < q * 1.05 + 0.12 || enL)) { const l = (base[i] * 0.3 + base[i + 1] * 0.59 + base[i + 2] * 0.11) / 255; n = l < 0.3 ? 0 : l < 0.62 ? 1 : 2; }
      else if (enL && forma < GOLPES && Math.abs(dx) < lw * (1 - q * 0.5)) n = dy < -1.5 ? 2 : dy > 1.4 ? 0 : 1;
      if (n >= 0) { const [r0, g0, b0] = tono3[n]; im.data[i] = r0; im.data[i + 1] = g0; im.data[i + 2] = b0; im.data[i + 3] = 255; }
    }
    x2.putImageData(im, 0, 0); forjas.set(k, c); return c;
  }
  // luz por escalones (sin degradado suave: es pixel art)
  function halo(x0, y, r, col, al) { s.save(); s.globalCompositeOperation = 'lighter'; s.fillStyle = col; for (const [k, a] of [[1, 0.35], [0.7, 0.35], [0.42, 0.5]]) { s.globalAlpha = al * a; const R2 = Math.round(r * k); for (let yy = -R2; yy <= R2; yy++) { const ww = Math.round(Math.sqrt(R2 * R2 - yy * yy)); s.fillRect(Math.round(x0) - ww, Math.round(y) + yy, ww * 2 + 1, 1); } } s.restore(); }
  function donde(n) { // centro del metal en el cuadro n
    const F = S.fase, a = D.anclas[n] || [128, 80, 0];
    if (F === 'martillo') { const y = D.yunque; return [y[0] + 1, y[1] - Math.round(ih / 2) + 2]; }
    if (F === 'templar' || F === 'sumergir' || F === 'girar') return [a[0], a[1] + Math.round(ih * 0.28)];
    if (F === 'alzar' || F === 'fin') return [a[0], a[1] - Math.round(ih / 2) * (F === 'fin' ? 2 : 1) + (F === 'fin' ? 4 : 3)];
    return [a[0], a[1]];
  }
  function rayos(cx, cy, k) {
    s.save(); s.globalCompositeOperation = 'lighter'; const col = ['#ffd68c', '#9ff0c4', '#a8e2ff'][S.cal ?? 0];
    for (let i = 0; i < 10; i++) { const a = S.t * 0.35 + i * Math.PI / 5; for (let r = 12; r < 74; r += 1) { const w = Math.max(1, Math.round(r * 0.13)); s.globalAlpha = k * 0.2 * (1 - r / 74); s.fillStyle = col; s.fillRect(Math.round(cx + Math.cos(a) * r - w / 2), Math.round(cy + Math.sin(a) * r - w / 2), w, w); } }
    s.restore();
  }
  function escena(dt) {
    const n = pose(), i = D.cuadros.indexOf(n); s.globalAlpha = 1; s.imageSmoothingEnabled = false;
    s.drawImage(A, (i % D.cols) * 256, Math.floor(i / D.cols) * 160, 256, 160, 0, 0, 256, 160);
    const F = S.fase, vivo = F !== 'intro', [mx, my] = donde(n), hecho = F === 'fin' || F === 'alzar' || (F === 'sumergir' && S.ft > 1);
    const fuego = F === 'calentar' ? 0.16 + S.heat * (held ? 0.42 : 0.26) : 0.16; halo(D.horno[0], D.horno[1], 34 + Math.sin(S.t * 9) * 2, '#ff8a2a', fuego);
    if (vivo) {
      const h = F === 'calentar' ? S.heat : F === 'llevar' ? 0.86 : F === 'martillo' ? 0.84 - S.golpes.length * 0.05 : F === 'girar' ? 0.95 : S.heat;
      if (F === 'fin') rayos(mx, my, Math.min(1, S.ft * 3));
      if (hecho) { if (pieza) { const q = F === 'fin' && S.ft > 0.08 ? 2 : 1; s.drawImage(pieza, 0, 0, iw, ih, Math.round(mx - iw * q / 2), Math.round(my - ih * q / 2), iw * q, ih * q); } } // en alto se ve al doble
      else {
        const c = metal(S.forma, h), bajo = F === 'sumergir' && S.ft > 0.07; if (h > 0.3 && !bajo) halo(mx, my, 11, `rgb(${calor(h)})`, 0.4 * h);
        if (bajo) { s.save(); s.beginPath(); s.rect(0, 0, 256, D.barril[1] + 1); s.clip(); }
        if (c) s.drawImage(c, Math.round(mx - iw / 2), Math.round(my - ih / 2));
        if (bajo) s.restore();
      }
      if (S.destello >= 0 && S.destello < 0.1) { s.fillStyle = '#fffbe6'; const q = Math.round(13 - S.destello * 90); s.fillRect(mx - q, my, q * 2 + 1, 1); s.fillRect(mx, my - q, 1, q * 2 + 1); s.fillRect(mx - q / 2 | 0, my - 1, q, 3); s.fillRect(mx - 1, my - q / 2 | 0, 3, q); }
    }
    // chispas, humo y vapor viven en la escena: se acercan con la cámara
    S.parts = S.parts.filter((p) => (p.v -= dt) > 0);
    for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt; if (p.vap) p.vx *= 1 - dt * 1.5; const w = p.vap ? Math.max(1, Math.round(p.w * Math.min(1, p.v / p.v0 * 1.6))) : 1; s.globalAlpha = p.vap ? 0.85 : 1; s.fillStyle = p.c; s.fillRect(Math.round(p.x - w / 2), Math.round(p.y - w / 2), w, w); if (!p.vap && p.larga) s.fillRect(Math.round(p.x - p.vx * 0.014), Math.round(p.y - p.vy * 0.014), 1, 1); }
    s.globalAlpha = 1;
  }
  function chispas(x0, y, n, col) { for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), v = 40 + Math.random() * 100; S.parts.push({x: x0, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, gr: 230, v: 0.25 + Math.random() * 0.45, c: col || ['#fffbe0', '#ffd466', '#ff9a30'][i % 3], larga: i % 2}); } }
  function vapor(x0, y, n) { for (let i = 0; i < n; i++) { const v = 0.6 + Math.random() * 0.7; S.parts.push({x: x0 + (Math.random() - 0.5) * 24, y: y + Math.random() * 3, vx: (Math.random() - 0.5) * 30, vy: -22 - Math.random() * 34, gr: -8, v, v0: v, w: 4 + Math.random() * 6, c: ['#fbf4f4', '#e8dfec', '#cfc4dc'][i % 3], vap: 1}); } }

  // ---------- la interfaz ----------
  // cajas del kit pixel, pintadas una vez y guardadas
  const cajas = new Map();
  const ESTILO = {
    papel: {r: 5, relleno: K.crema, patron: K.crema2, borde: TINTA, luz: K.luz, labio: K.labio, alzado: 2},
    hueco: {r: 4, relleno: K.hueco, hueco: true, borde: K.huecoB, alzado: 0},
    ...Object.fromEntries(['oro', 'menta', 'cielo', 'durazno', 'lila'].map((t) => [t, {r: 5, relleno: K[t][1], rellenoL: K[t][0], labio: K[t][2], labioAlto: 1, borde: TINTA, alzado: 2, corte: 0.5}])),
  };
  function cajita(x0, y0, w, h, estilo = 'papel') {
    const k = `${estilo}:${w}x${h}`; let c = cajas.get(k);
    if (!c) {
      c = document.createElement('canvas');
      if (window.PX) { const r = window.PX.pintar(c, w, h, ESTILO[estilo]); c.top = r.top; }
      else { c.width = w; c.height = h; const x2 = c.getContext('2d'); x2.fillStyle = TINTA; x2.fillRect(0, 0, w, h); x2.fillStyle = ESTILO[estilo].relleno; x2.fillRect(1, 1, w - 2, h - 2); c.top = 0; }
      cajas.set(k, c);
    }
    g.drawImage(c, Math.round(x0), Math.round(y0 - (c.top || 0)));
  }
  function panel(x0, y0, x1, y1, estilo) { cajita(x0, y0, x1 - x0 + 1, y1 - y0 + 1, estilo); }
  function txt(s, x0, y, col = TINTA, al = 'left') { g.font = '10px Pixelify, monospace'; g.textBaseline = 'top'; g.textAlign = al; g.fillStyle = col; g.fillText(s, x0, y); }
  function ancho(s) { g.font = '10px Pixelify, monospace'; return Math.ceil(g.measureText(s).width); }
  function pista(s, y = 141) { if (!tuto) return; const w = ancho(s) + 24, x0 = Math.round(128 - w / 2); panel(x0, y, x0 + w, y + 15); txt(s, 128, y + 2, TINTA, 'center'); }
  function mensaje() {
    if (S.msgT <= 0) return; g.globalAlpha = Math.min(1, S.msgT * 3);
    const malo = S.malo, w = ancho(S.msg) + 16, x0 = Math.round(128 - w / 2);
    panel(x0, 22, x0 + w, 36, malo ? 'durazno' : 'oro'); txt(S.msg, 128, 24, TINTA, 'center'); g.globalAlpha = 1;
  }
  function contador(n, lleno, color) { const w = n * 10 + 10, x0 = Math.round(128 - w / 2); panel(x0, 3, x0 + w, 16); for (let i = 0; i < n; i++) rombo(x0 + 10 + i * 10, 9, lleno(i), color(i)); }
  function rombo(x0, y, on, col) {
    g.fillStyle = TINTA; g.fillRect(x0 - 1, y - 4, 3, 9); g.fillRect(x0 - 4, y - 1, 9, 3); g.fillRect(x0 - 3, y - 2, 7, 5); g.fillRect(x0 - 2, y - 3, 5, 7);
    g.fillStyle = on ? col : K.huecoD; g.fillRect(x0 - 1, y - 3, 3, 7); g.fillRect(x0 - 3, y - 1, 7, 3); g.fillRect(x0 - 2, y - 2, 5, 5);
    if (on) { g.fillStyle = '#fffaea'; g.fillRect(x0 - 1, y - 2, 1, 2); }
  }
  function anillo(cx, cy, r, col, gr = 1) { g.fillStyle = col; const n = Math.max(12, Math.round(r * 6.3)); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), gr, gr); } }
  // la barra de calor: v 0..1 de izquierda a derecha, con las marcas de la zona buena
  function barra(v, z, color) {
    panel(52, 136, 204, 153); panel(57, 140, 199, 149, 'hueco');
    for (let i = 0; i < 137; i++) { const enZ = i / 136 >= z[0] && i / 136 <= z[1]; g.fillStyle = `rgb(${color(i / 136)})`; g.globalAlpha = i / 136 <= v || enZ ? 1 : 0.35; g.fillRect(60 + i, 142, 1, 6); }
    g.globalAlpha = 1; const z0 = 60 + Math.round(z[0] * 136), z1 = 60 + Math.round(z[1] * 136);
    g.fillStyle = TINTA; g.fillRect(z0 - 1, 139, 1, 12); g.fillRect(z1 + 1, 139, 1, 12); g.fillStyle = '#fffaea'; g.fillRect(z0, 141, z1 - z0 + 1, 1);
    const mx = 60 + Math.round(v * 136); g.fillStyle = TINTA; g.fillRect(mx - 3, 132, 7, 3); g.fillRect(mx - 2, 135, 5, 1); g.fillRect(mx - 1, 136, 3, 2); g.fillRect(mx - 1, 138, 3, 13); g.fillStyle = '#fffaea'; g.fillRect(mx - 2, 133, 5, 1); g.fillRect(mx, 134, 1, 16);
  }
  function carta() {
    const c = S.cal, kk = 1 - Math.pow(1 - Math.min(1, S.ft / 0.35), 3), bien = S.golpes.filter((v) => v > 0).length;
    const res = [S.fuego[0], bien + '/' + GOLPES + ' golpes', S.temple[0]].join(' · '), nota = CAL[c][0], wn = ancho(nota) + 14;
    const w = Math.min(250, Math.max(190, ancho(linea) + 56, ancho(nombre) + wn + 66, ancho(premios[c]) + 56, ancho(res) + 18)), x0 = Math.round(128 - w / 2), y = Math.round(162 - kk * 62);
    panel(x0, y, x0 + w, y + 57);
    panel(x0 + 7, y + 7, x0 + 40, y + 40, 'hueco'); if (pieza) { const k = Math.max(1, Math.floor(32 / Math.max(iw, ih))); g.drawImage(pieza, 0, 0, iw, ih, Math.round(x0 + 24 - iw * k / 2), Math.round(y + 24 - ih * k / 2), iw * k, ih * k); }
    txt(nombre, x0 + 47, y + 6); panel(x0 + w - wn - 7, y + 3, x0 + w - 7, y + 16, CAL[c][1]); txt(nota, x0 + w - 7 - wn / 2, y + 5, TINTA, 'center');
    if (linea) txt(linea, x0 + 47, y + 19, SUAVE);
    txt(premios[c], x0 + 47, y + 30, K[CAL[c][1]][2]);
    g.fillStyle = K.labio; g.fillRect(x0 + 6, y + 43, w - 12, 1);
    txt(res, x0 + w / 2, y + 45, SUAVE, 'center');
  }
  function leccion() {
    const L = LECCION[S.leccion]; if (!L) return;
    g.fillStyle = 'rgba(40,24,18,.45)'; g.fillRect(0, 0, 256, 160);
    const ret = retrato ? 34 : 0, w = Math.max(...L.map(ancho)) + 30 + ret, x0 = Math.round(128 - w / 2), y0 = S.leccion === 'fin' ? 12 : 36, h = 16 + L.length * 12 + 10;
    panel(x0, y0, x0 + w, y0 + h);
    if (retrato) { panel(x0 + 7, y0 + 14, x0 + 34, y0 + 41, 'hueco'); g.drawImage(retrato, x0 + 9, y0 + 15); }
    const cw = ancho('Bruni') + 16; panel(x0 + 8, y0 - 7, x0 + 8 + cw, y0 + 6, 'oro'); txt('Bruni', x0 + 16, y0 - 5);
    L.forEach((l, i) => txt(l, x0 + 14 + ret, y0 + 12 + i * 12, i ? SUAVE : TINTA));
    // flechita que late: toca para seguir
    const fy = y0 + h - 9 + (Math.floor(S.t * 3) % 2); g.fillStyle = K.oro[2];
    for (let i = 0; i < 4; i++) g.fillRect(x0 + w - 14 + i, fy + i, 7 - i * 2, 1);
  }

  // ---------- los pasos ----------
  function aprender(fase) { if (tuto && LECCION[fase] && !S.vistas.has(fase)) { S.vistas.add(fase); try { localStorage.setItem(TUTO, S.vistas.size >= Object.keys(LECCION).length ? '1' : JSON.stringify([...S.vistas])); } catch {} S.leccion = fase; held = false; if (AC) fuelle(false); } }
  function decir(msg, malo = false, dur = 1) { S.msg = msg; S.malo = malo; S.msgT = dur; }
  function a(fase) { S.fase = fase; S.ft = 0; aprender(fase); }
  function paso(dt) {
    S.t += dt; S.msgT -= dt; S.shake = Math.max(0, S.shake - dt * 16);
    if (S.destello >= 0) S.destello += dt;
    if (S.leccion) return;
    S.ft += dt; const F = S.fase, f = S.ft;
    if (F === 'intro') { if (f > 1.05) a('calentar'); }
    else if (F === 'calentar') {
      if (held) {
        S.empezo = true; const v0 = Math.floor(S.soplo * 9 / 4); S.soplo += dt; S.heat = Math.min(1, S.heat + dt * (0.3 + S.heat * 0.2));
        if (Math.floor(S.soplo * 9 / 4) !== v0) { for (let i = 0; i < 6; i++) S.parts.push({x: D.horno[0] + (Math.random() - 0.5) * 26, y: D.horno[1] + 6, vx: (Math.random() - 0.5) * 24, vy: -30 - Math.random() * 45, gr: -10, v: 0.4 + Math.random() * 0.5, c: i % 2 ? '#ffd466' : '#ff9a30'}); if (AC) ruido(AC.currentTime, 0.28, 0.25, 'bandpass', 420, 0.8); }
        if (S.heat >= 1) soltar();
      } else S.heat = Math.max(0.12, S.heat - dt * 0.05);
      fuelleSi(held);
    }
    else if (F === 'llevar') { if (f > 0.3) { S.bt = -0.35; a('martillo'); } }
    else if (F === 'martillo') {
      S.bt += dt; if (S.dio >= 0) S.dio += dt;
      if (S.dio < 0 || S.dio > 0.3) { if (S.golpes.length >= GOLPES) { S.heat = 0.95; sfx('click', 0.4, 0.7); a('girar'); } else if (S.bt > CIERRA + 0.22) golpe(false); }
    }
    else if (F === 'girar') { if (f > 0.3) a('templar'); }
    else if (F === 'templar') { S.heat -= dt / 3.4; if (Math.random() < dt * 8) S.parts.push({x: D.anclas.t0[0], y: D.anclas.t0[1], vx: (Math.random() - 0.5) * 10, vy: -16, gr: 0, v: 0.6, c: '#ff9a30'}); if (S.heat <= 0.04) juzgarTemple(); }
    else if (F === 'sumergir') {
      if (f - dt < 0.08 && f >= 0.08) { siseo(1.5, 0.42); vapor(D.barril[0], D.barril[1], 26); chispas(D.barril[0], D.barril[1], 8, '#d0f2f0'); S.shake = 2; }
      if (f > 0.1 && f < 0.8 && Math.random() < dt * 38) vapor(D.barril[0], D.barril[1], 1);
      if (f > 1.32) {
        const p = S.fuego[1] + S.temple[1] + S.golpes.reduce((q, b) => q + b, 0); S.cal = p >= 13 ? 2 : p >= 8 ? 1 : 0;
        a('alzar');
      }
    }
    else if (F === 'alzar') { if (f > 0.3) { a('fin'); const [cx, cy] = donde('f0'); sfx('epico', 0.8); chispas(cx, cy, 14 + S.cal * 14, S.cal ? ['', '#9ff0c4', '#c0f0ff'][S.cal] : null); S.destello = 0; avisar(S.cal); if (tuto) try { localStorage.setItem(TUTO, '1'); } catch {} } }
  }
  let soplando = false; function fuelleSi(on) { if (on !== soplando) { soplando = on; if (AC) fuelle(on); } }
  function avisar(cal) { if (avisado) return; avisado = true; try { onFin?.(cal); } catch {} }
  function soltar() {
    if (S.fase !== 'calentar' || S.heat < 0.45) return; held = false; fuelleSi(false); const h = S.heat;
    if (Math.abs(h - FUEGO_C) < 0.04) { S.fuego = ['calor justo', 4]; decir('Calor justo'); sfx('brillo', 0.8); } else if (h >= FUEGO[0] && h <= FUEGO[1]) { S.fuego = ['buen calor', 3]; decir('Buen calor'); sfx('brillo', 0.5, 0.9); }
    else if (h > FUEGO[1]) { S.fuego = ['muy caliente', 1]; decir('Se pasó de calor', true); } else { S.fuego = ['poco calor', 1]; decir('Le faltó calor', true); }
    a('llevar');
  }
  function juzgarTemple() {
    const h = S.heat;
    if (Math.abs(h - CENTRO) < 0.045) { S.temple = ['temple justo', 3]; decir('Rojo cereza'); sfx('brillo', 0.8, 1.2); } else if (h >= ZONA[0] && h <= ZONA[1]) { S.temple = ['buen temple', 2]; decir('Casi cereza'); }
    else if (h > ZONA[1]) { S.temple = ['muy caliente', 0]; decir('Todavía muy caliente', true); } else { S.temple = ['se enfrió', 1]; decir('Ya estaba frío', true); }
    a('sumergir');
  }
  function golpe(tocado) {
    const d = Math.abs(S.bt - CIERRA), pts = !tocado ? 0 : d < 0.075 ? 2 : d < 0.17 ? 1 : 0, [mx, my] = donde('g2');
    S.golpes.push(pts); S.dio = 0; S.forma = S.golpes.length; S.destello = pts ? 0 : -1;
    if (pts) { sfx(pts === 2 ? 'golpe' : 'golpe2', 1, (pts === 2 ? 1 : 0.9) + S.golpes.length * 0.04); chispas(mx, my + 3, pts === 2 ? 26 : 13); S.shake = pts === 2 ? 5 : 3; decir(pts === 2 ? 'Perfecto' : 'Bien', false, 0.6); }
    else { sfx('golpe2', 0.5, 0.55); chispas(mx, my + 3, 3); S.shake = 1; decir(tocado ? 'Fuera de ritmo' : 'Se te pasó', true, 0.6); }
    S.bt = -0.42;
  }
  function apretar() {
    if (S.leccion) { S.leccion = null; sfx('click', 0.5); return false; }
    if (S.fase === 'calentar') return true;
    if (S.fase === 'martillo') { if (S.bt >= 0.15 && S.golpes.length < GOLPES) golpe(true); return false; }
    if (S.fase === 'templar') { if (S.ft > 0.15) juzgarTemple(); return false; }
    if (S.fase === 'fin' && S.ft > 0.5) cerrar();
    return false;
  }

  // ---------- pintar ----------
  function pintar(dt) {
    const F = S.fase; escena(dt);
    const T = CAMARA[F], c = S.cam, q = 1 - Math.exp(-dt * 9); for (let i = 0; i < 3; i++) { c[i] += (T[i] - c[i]) * q; if (Math.abs(T[i] - c[i]) < (i === 2 ? 0.01 : 0.3)) c[i] = T[i]; }
    const vw = 256 / c[2], vh = 160 / c[2]; let vx = Math.max(0, Math.min(256 - vw, c[0] - vw / 2)), vy = Math.max(0, Math.min(160 - vh, c[1] - vh / 2)); const px = 1 / (R * c[2]); vx = Math.round(vx / px) * px; vy = Math.round(vy / px) * px;
    const sh = S.shake > 0 ? S.shake : 0, ox = Math.round((Math.random() * 2 - 1) * sh), oy = Math.round((Math.random() * 2 - 1) * sh);
    g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#14102a'; g.fillRect(0, 0, 256, 160);
    g.drawImage(E, vx, vy, vw, vh, ox, oy, 256, 160);
    const pant = ([x0, y]) => [(x0 - vx) * c[2], (y - vy) * c[2]];
    if (F === 'calentar') { barra(S.heat, FUEGO, (v) => calor(v)); if (tuto) pista(!S.empezo ? 'Mantén apretado para soplar' : S.heat > FUEGO[0] ? '¡Suelta!' : 'Sigue soplando', 4); }
    if (F === 'templar') { barra(1 - S.heat, [1 - ZONA[1], 1 - ZONA[0]], (v) => calor(1 - v)); pista('Toca al rojo cereza', 4); }
    if (F === 'martillo') {
      const [mx, my] = pant(donde('g0')), k = S.bt / CIERRA;
      if (S.bt >= 0 && S.golpes.length < GOLPES) { const r = Math.max(9, 11 + 46 * (1 - k)), listo = Math.abs(S.bt - CIERRA) < 0.1; anillo(mx, my, 10, listo ? K.oro[0] : 'rgba(255,247,226,.55)'); anillo(mx, my, r + 1, TINTA, 2); anillo(mx, my, r, listo ? K.oro[0] : K.crema, listo ? 2 : 1); }
      contador(GOLPES, (i) => i < S.golpes.length, (i) => (S.golpes[i] === 0 ? K.lila[2] : S.golpes[i] === 2 ? K.oro[1] : K.menta[1]));
    }
    if (F === 'fin') { carta(); }
    mensaje(); leccion();
  }
  function bucle(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; paso(dt); if (!abierto) return; pintar(dt); raf = requestAnimationFrame(bucle); }

  // ---------- entrada y cierre ----------
  const abajo = (e) => { e.preventDefault(); audioInit(); if (AC?.state === 'suspended') AC.resume(); held = apretar(); };
  const arriba = () => { if (held) { held = false; soltar(); } };
  const tecla = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); return; }
    if (e.repeat || !(e.code === 'Space' || e.key === 'Enter')) return;
    e.preventDefault(); e.stopPropagation(); if (e.type === 'keydown') abajo(e); else arriba();
  };
  cv.addEventListener('pointerdown', abajo);
  addEventListener('pointerup', arriba); addEventListener('pointercancel', arriba);
  addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true);
  x.onclick = () => cerrar();
  function cerrar() {
    if (!abierto) return; abierto = null;
    // si ya empezó a verter, el material se gasta aunque cierre: sale con la nota más baja
    if (S.empezo && S.cal === null) avisar(0);
    cancelAnimationFrame(raf);
    removeEventListener('pointerup', arriba); removeEventListener('pointercancel', arriba); removeEventListener('resize', medir);
    removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true);
    try { AC?.close(); } catch {}
    caja.remove();
  }
  abierto = {cerrar};
  if (new URLSearchParams(location.search).has('demo')) window.__forja = S; // para las pruebas
  Promise.all([cargar(HOJA), fetch(DATOS).then((r) => r.json()).catch(() => null), FORJA.includes(tpl) ? cargar(TIRA) : null, document.fonts?.load('10px Pixelify').catch(() => {})]).then(([im, d, tira]) => {
    if (!abierto) return;
    if (!im || !d) { avisar(0); cerrar(); return; } // sin el arte no se juega: sale con la nota normal
    A = im; D = d;
    if (tira) { const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').drawImage(tira, FORJA.indexOf(tpl) * 16, 0, 16, 16, 0, 0, 16, 16); pieza = c; iw = ih = 16; }
    if (pieza) { // sin el margen transparente, para que se apoye bien en el yunque
      const w0 = pieza.width, h0 = pieza.height, dd = pieza.getContext('2d').getImageData(0, 0, w0, h0).data; let x0 = w0, y0 = h0, x1 = -1, y1 = -1;
      for (let i = 0; i < w0 * h0; i++) if (dd[i * 4 + 3] > 100) { const q = i % w0, w = Math.floor(i / w0); x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, w); y1 = Math.max(y1, w); }
      if (x1 >= 0) { const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext('2d').drawImage(pieza, -x0, -y0); pieza = c; }
    }
    if (pieza) { iw = pieza.width; ih = pieza.height; base = pieza.getContext('2d').getImageData(0, 0, iw, ih).data; }
    last = performance.now(); raf = requestAnimationFrame(bucle);
  });
}
