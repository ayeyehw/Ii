// El colado del taller del herrero: verter el metal, templar el molde y romperlo a martillazos.
// La nota (0 buena, 1 excelente, 2 rara) la aplica el servidor al fabricar. La primera vez, el herrero explica cada paso.
// íconos propios del colado (16×16, en el estilo de las piezas de la prueba), en este orden en colado-forja.png
const FORJA = ['honda', 'espada_palo', 'lanza_cana', 'arco_rama', 'baston_aprendiz', 'hacha_lenador', 'espada_hierro', 'ballesta', 'yelmo_hierro'];
const CUADROS = './plaza/colado-cuadros.webp?v=1', PIEZAS = './plaza/colado-piezas.png?v=1', TIRA = './plaza/colado-forja.png?v=1', TUTO = 'pz-colado-tuto';
const POS = {156: [0.5, 0.5195], 157: [0.5, 0.5219], 158: [0.5, 0.5117], 159: [0.4701, 0.4913], 160: [0.5241, 0.5435], 161: [0.4909, 0.531], 162: [0.4954, 0.5364], 163: [0.5, 0.5413], 164: [0.5, 0.5454], 165: [0.5, 0.5483], 166: [0.5, 0.5501], 167: [0.5, 0.5508], 168: [0.5, 0.5505], 169: [0.5, 0.5492], 170: [0.5, 0.5469], 171: [0.5, 0.5437], 172: [0.5, 0.5397], 173: [0.5, 0.5349], 174: [0.5, 0.5293], 175: [0.5, 0.5283], 176: [0.5, 0.5267], 177: [0.5, 0.5246], 178: [0.5, 0.522], 179: [0.5, 0.519], 180: [0.5, 0.5156], 181: [0.5, 0.5119], 182: [0.5, 0.5081], 183: [0.5, 0.504], 184: [0.5, 0.4999], 185: [0.5, 0.4957], 186: [0.5, 0.4916], 187: [0.5, 0.4875], 188: [0.5, 0.4836], 189: [0.5, 0.48], 190: [0.5, 0.4766], 191: [0.5, 0.4736], 192: [0.5, 0.4709], 193: [0.5, 0.4688], 194: [0.5, 0.4672], 195: [0.5, 0.4662], 196: [0.5, 0.4658]};
// La interfaz va con el kit pixel de La Plaza (window.PX): papel crema, borde tinta, labio abajo y sombra corta.
const K = window.PX?.C || {tinta: '#4a3226', crema: '#fff7e2', crema2: '#f6e8c8', labio: '#ecd6aa', luz: '#ffffff', hueco: '#f2e2bf', huecoD: '#dcc394', huecoL: '#fffaea', huecoB: '#b99467',
  oro: ['#ffe48f', '#f7c548', '#d6962a'], durazno: ['#ffd6c6', '#ffac92', '#de7a64'], menta: ['#d2f4df', '#94d9b3', '#5aa985'], cielo: ['#d8f1fb', '#9dd5ee', '#5aa9cf'], lila: ['#e6defd', '#bdaaf0', '#8b77cf']};
const CAL = [['Buena', 'oro', 'Sale como siempre'], ['Excelente', 'menta', '+1 a cada estadística'], ['Rara', 'cielo', 'Todo al máximo y +1']];
const TINTA = K.tinta, SUAVE = '#8a6a52', ORO = K.oro[2];
const RUNAS = [54, 59, 64, 69], ZONA = [0.30, 0.48], CENTRO = 0.39;
const LECCION = {
  verter: ['Primero, el metal.', 'Mantén apretado para llenar', 'el molde, y suelta cuando', 'brillen las 4 runas.'],
  templar: ['Ahora, el temple.', 'El molde se enfría solo.', 'Tócalo cuando esté rojo', 'cereza, entre las marcas.'],
  martillo: ['Por último, el martillo.', 'Golpea cuando el anillo', 'se cierre. Son tres golpes.'],
  fin: ['Mientras mejor el colado,', 'mejor sale la pieza: Buena,', 'Excelente o Rara. El', 'material se gasta igual.'],
};
const CAL_STOPS = [[1, [255, 244, 200]], [0.75, [255, 176, 64]], [0.55, [255, 106, 26]], [0.39, [200, 30, 40]], [0.2, [90, 20, 20]], [0, [26, 8, 8]]];
function calor(h) { for (let i = 0; i < CAL_STOPS.length - 1; i++) { const [a, ca] = CAL_STOPS[i], [b, cb] = CAL_STOPS[i + 1]; if (h <= a && h >= b) { const t = (a - h) / (a - b); return ca.map((v, j) => Math.round(v + (cb[j] - v) * t)); } } return h > 1 ? CAL_STOPS[0][1] : [26, 8, 8]; }
const cargar = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const cruza = (a, b, x) => a < x && b >= x;
let abierto = null;
const VEL = 20; // cuadros de la película por segundo en las partes que se miran (antes 12: se sentía lento)

// pieza: canvas con el ícono del objeto (a su tamaño). onFin(cal) se llama una sola vez, al quedar la nota; cerrar antes de verter no gasta nada.
export function abrirColado({tpl = '', nombre, linea = '', pieza, retrato = null, sonido = true, onFin}) {
  if (abierto) return;
  const caja = document.createElement('div'), cv = document.createElement('canvas'), x = document.createElement('button');
  caja.className = 'colado'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', 'Colado');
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
  let A = null, P = null, blanco = null, raf = 0, held = false, last = performance.now(), avisado = false;
  let iw = pieza?.width || 16, ih = pieza?.height || 16, lado = Math.max(iw, ih);
  // el tutorial sale una sola vez por paso: lo ya visto se guarda aunque se cierre a la mitad
  let tuto = false, yaVistas = []; try { const v = localStorage.getItem(TUTO); tuto = v !== '1'; yaVistas = tuto && v ? JSON.parse(v) : []; } catch {}
  const S = {fase: 'intro', f: 1, runas: 0, derrame: 0, temple: null, golpes: [], beat: 0, bt: -0.6, ham: -1, shake: 0, parts: [], msg: '', msgT: 0, heat: 1, t: 0, cal: null, yaVertio: false, leccion: null, vistas: new Set(Array.isArray(yaVistas) ? yaVistas : [])};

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
  function vertido(on) { if (pourG) pourG.gain.setTargetAtTime(on ? 0.22 : 0, AC.currentTime, 0.06); }

  // ---------- dibujo ----------
  function cuadro(f) {
    if (!A) return; const i = Math.max(0, Math.min(97, Math.round((f - 1) / 2)));
    let ox = 0, oy = 0; if (S.shake > 0) { ox = Math.round((Math.random() * 2 - 1) * S.shake); oy = Math.round((Math.random() * 2 - 1) * S.shake); }
    g.drawImage(A, (i % 10) * 256, Math.floor(i / 10) * 160, 256, 160, ox, oy, 256, 160);
  }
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
  function pista(s, y = 141) { const w = ancho(s) + 24, x0 = Math.round(128 - w / 2); panel(x0, y, x0 + w, y + 15); txt(s, 128, y + 2, TINTA, 'center'); }
  function mensaje() {
    if (S.msgT <= 0) return; g.globalAlpha = Math.min(1, S.msgT * 3);
    const malo = /Se |Fuera|frío|caliente|rebalsa/.test(S.msg), w = ancho(S.msg) + 16, x0 = Math.round(128 - w / 2);
    panel(x0, 22, x0 + w, 36, malo ? 'durazno' : 'oro'); txt(S.msg, 128, 24, TINTA, 'center'); g.globalAlpha = 1;
  }
  // contador (runas o golpes): fila de rombos sobre papel
  function contador(n, lleno, color) { const w = n * 10 + 10, x0 = Math.round(128 - w / 2); panel(x0, 3, x0 + w, 16); for (let i = 0; i < n; i++) rombo(x0 + 10 + i * 10, 9, lleno(i), color(i)); }
  // la pieza a escala entera: esc es el tamaño en "piezas de 16"
  function dibPieza(img, cx, cy, esc) { if (!img) return; const k = Math.max(1, Math.round(esc * 16 / lado)); g.drawImage(img, 0, 0, iw, ih, Math.round(cx - iw * k / 2), Math.round(cy - ih * k / 2), iw * k, ih * k); }
  function anillo(cx, cy, r, col) { g.fillStyle = col; const n = Math.max(12, Math.round(r * 6.3)); for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); } }
  function brillo(x0, y, r, col, al) { const gr = g.createRadialGradient(x0, y, 0, x0, y, r); gr.addColorStop(0, col.replace('A', al)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x0 - r, y - r, r * 2, r * 2); }
  function rombo(x0, y, on, col) {
    g.fillStyle = TINTA; g.fillRect(x0 - 1, y - 4, 3, 9); g.fillRect(x0 - 4, y - 1, 9, 3); g.fillRect(x0 - 3, y - 2, 7, 5); g.fillRect(x0 - 2, y - 3, 5, 7);
    g.fillStyle = on ? col : K.huecoD; g.fillRect(x0 - 1, y - 3, 3, 7); g.fillRect(x0 - 3, y - 1, 7, 3); g.fillRect(x0 - 2, y - 2, 5, 5);
    if (on) { g.fillStyle = '#fffaea'; g.fillRect(x0 - 1, y - 2, 1, 2); }
  }
  function rayos(f, cx, cy, k) {
    const rot = f * 0.02; g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 72); gr.addColorStop(0, `rgba(255,214,140,${0.24 * k})`); gr.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = gr;
    for (let i = 0; i < 8; i++) { const a = -rot + i * Math.PI / 4; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 72, a - 0.12, a + 0.12); g.closePath(); g.fill(); }
    brillo(cx, cy, 28, 'rgba(255,214,140,A)', 0.32 * k); g.restore();
  }
  function objeto(f, tt) {
    const p = POS[Math.round(Math.min(196, Math.max(156, f)))] || POS[196];
    const cx = p[0] * 256, cy0 = p[1] * 160, t = f - 158; if (t < 1) return;
    let esc = 3; if (t < 3) esc = 1.6 + t; else if (t < 6) esc = 3.6 - (t - 3) * 0.2;
    dibPieza(t < 3 ? blanco : pieza, cx, cy0 - 2 * Math.sin(tt * 2.2), esc);
  }
  function puntos() { const g3 = S.golpes.reduce((a, b) => a + b, 0); return S.runas - Math.min(3, Math.floor(S.derrame / 0.4)) + (S.temple ? S.temple[1] : 0) + g3; }
  function carta(f) {
    const c = S.cal, kk = Math.min(1, (f - 172) / 5), g3 = S.golpes.filter((v) => v > 0).length;
    const tmp = {perfecto: 'temple justo', bien: 'temple bueno', caliente: 'muy caliente', frio: 'muy frío', tarde: 'se enfrió'}[S.temple[0]];
    const res = [S.derrame > 0.39 ? 'se rebalsó' : S.runas + '/4 runas', tmp, g3 + '/3 golpes'].join(' · ');
    const nota = CAL[c][0], wn = ancho(nota) + 14;
    const w = Math.min(250, Math.max(190, ancho(linea) + 56, ancho(nombre) + wn + 66, ancho(CAL[c][2]) + 56, ancho(res) + 18)), x0 = Math.round(128 - w / 2), y = Math.round(166 - kk * 74);
    panel(x0, y, x0 + w, y + 57);
    panel(x0 + 7, y + 7, x0 + 40, y + 40, 'hueco'); dibPieza(pieza, x0 + 24, y + 24, 1.6);
    txt(nombre, x0 + 47, y + 6); panel(x0 + w - wn - 7, y + 5, x0 + w - 7, y + 18, CAL[c][1]); txt(nota, x0 + w - 7 - wn / 2, y + 7, TINTA, 'center');
    if (linea) txt(linea, x0 + 47, y + 18, SUAVE);
    txt(CAL[c][2], x0 + 47, y + 30, K[CAL[c][1]][2]);
    g.fillStyle = K.labio; g.fillRect(x0 + 6, y + 43, w - 12, 1);
    txt(res, x0 + w / 2, y + 45, SUAVE, 'center');
  }
  function leccion() {
    const L = LECCION[S.leccion]; if (!L) return;
    g.fillStyle = 'rgba(40,24,18,.45)'; g.fillRect(0, 0, 256, 160);
    const ret = retrato ? 34 : 0, w = Math.max(...L.map(ancho)) + 30 + ret, x0 = Math.round(128 - w / 2), y0 = S.leccion === 'fin' ? 12 : 36, h = 16 + L.length * 12 + 10;
    panel(x0, y0, x0 + w, y0 + h);
    if (retrato) { panel(x0 + 7, y0 + 14, x0 + 34, y0 + 41, 'hueco'); g.drawImage(retrato, x0 + 9, y0 + 15); }
    const cw = ancho('El herrero') + 16; panel(x0 + 8, y0 - 7, x0 + 8 + cw, y0 + 6, 'oro'); txt('El herrero', x0 + 16, y0 - 5);
    L.forEach((l, i) => txt(l, x0 + 14 + ret, y0 + 12 + i * 12, i ? SUAVE : TINTA));
    // flechita que late: toca para seguir
    const fy = y0 + h - 9 + (Math.floor(S.t * 3) % 2); g.fillStyle = K.oro[2];
    for (let i = 0; i < 4; i++) g.fillRect(x0 + w - 14 + i, fy + i, 7 - i * 2, 1);
  }
  function particulas(dt) {
    g.save(); g.globalCompositeOperation = 'lighter';
    S.parts = S.parts.filter((p) => (p.v -= dt) > 0);
    for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt; g.globalAlpha = Math.min(1, p.v * 2); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.w || 1, p.h || 1); }
    g.restore(); g.globalAlpha = 1;
  }
  function chispas(x0, y, n, col) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 70; S.parts.push({x: x0, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, gr: 140, v: 0.3 + Math.random() * 0.5, c: col || (Math.random() < 0.5 ? '#ffd27a' : '#fff1c4')}); } }

  // ---------- lógica ----------
  function aprender(fase) { if (tuto && !S.vistas.has(fase)) { S.vistas.add(fase); try { localStorage.setItem(TUTO, S.vistas.size >= Object.keys(LECCION).length ? '1' : JSON.stringify([...S.vistas])); } catch {} S.leccion = fase; held = false; if (AC) vertido(false); } }
  function avanzar(f0, f1) {
    if (cruza(f0, f1, 104)) sfx('click', 0.4, 0.6);
    if (cruza(f0, f1, 121)) { siseo(1.9, 0.4); sfx('golpe2', 0.6, 0.8); S.shake = 3; }
    if (cruza(f0, f1, 157)) { sfx('crack', 1); sfx('golpe', 0.8, 0.8); S.shake = 4; }
    if (cruza(f0, f1, 159)) { sfx('epico', 0.8); chispas(128, 82, 30); }
    if (cruza(f0, f1, 172)) sfx('recoger', 0.8);
  }
  function paso(dt) {
    S.t += dt; S.msgT -= dt; S.shake = Math.max(0, S.shake - dt * 14); if (S.ham >= 0) { S.ham += dt; if (S.ham > 0.32) S.ham = -1; }
    if (S.leccion) return;
    const F = S.fase, f0 = S.f;
    if (F === 'intro') { S.f += dt * VEL; if (S.f >= 43) { S.f = 43; S.fase = 'verter'; aprender('verter'); } }
    else if (F === 'verter') {
      vertido(held && S.f < 75.5);
      if (held) {
        S.yaVertio = true; S.f = Math.min(75, S.f + dt * 16);
        RUNAS.forEach((r, i) => { if (cruza(f0, S.f, r)) { S.runas++; sfx('brillo', 0.7, 0.9 + i * 0.12); } });
        if (S.f >= 75) {
          S.derrame += dt;
          if (Math.random() < dt * 40) S.parts.push({x: Math.random() < 0.5 ? 113 + Math.random() * 2 : 171 + Math.random() * 2, y: 74, vx: 0, vy: 10 + Math.random() * 25, gr: 60, v: 1.1, c: Math.random() < 0.5 ? '#ff8a20' : '#ffc24a', w: 1, h: 2});
          if (Math.random() < dt * 25) chispas(133, 72, 1, '#ffb040');
          if (S.derrame > 0.12 && S.msg !== 'Se rebalsa') { S.msg = 'Se rebalsa'; S.msgT = 1.4; siseo(0.6, 0.25); }
          if (S.derrame > 0.12) S.msgT = Math.max(S.msgT, 0.4);
        }
      }
    }
    else if (F === 'enfriar') { S.f += dt * VEL; if (S.f >= 101) { S.f = 101; S.fase = 'templar'; S.heat = 1; aprender('templar'); } }
    else if (F === 'templar') { S.heat -= dt / 3.6; if (S.heat <= 0.04) juzgarTemple(); }
    else if (F === 'sumergir') { S.f += dt * VEL; if (S.f >= 145) { S.f = 145; S.fase = 'martillo'; S.bt = -0.3; aprender('martillo'); } }
    else if (F === 'martillo') { S.bt += dt; if (S.bt > 1.12) golpe(false); }
    else if (F === 'romper') {
      S.f += dt * VEL;
      if (S.f >= 172 && S.cal === null) { const p = puntos(); S.cal = p >= 11 ? 2 : p >= 7 ? 1 : 0; avisar(S.cal); }
      if (S.f >= 196) { S.f = 196; S.fase = 'fin'; aprender('fin'); if (tuto) try { localStorage.setItem(TUTO, '1'); } catch {} }
    }
    if (S.fase !== 'intro') avanzar(f0, S.f);
  }
  function avisar(cal) { if (avisado) return; avisado = true; try { onFin?.(cal); } catch {} }
  function soltar() { if (S.fase === 'verter' && S.f >= 54) { vertido(false); S.fase = 'enfriar'; S.f = 77; if (S.derrame < 0.12 && S.runas === 4) { S.msg = 'Justo'; S.msgT = 1; } } }
  function juzgarTemple() {
    const h = S.heat; let r;
    if (Math.abs(h - CENTRO) < 0.04) r = ['perfecto', 3]; else if (h >= ZONA[0] && h <= ZONA[1]) r = ['bien', 2]; else if (h > ZONA[1]) r = ['caliente', 0]; else if (h > 0.05) r = ['frio', 1]; else r = ['tarde', 0];
    S.temple = r; S.msg = {perfecto: 'Rojo cereza', bien: 'Casi cereza', caliente: 'Muy caliente. Se trizó', frio: 'Ya estaba frío', tarde: 'Se enfrió solo'}[r[0]]; S.msgT = 1.6;
    S.fase = 'sumergir'; sfx('click', 0.5, 0.7);
  }
  function golpe(tocado) {
    const d = S.bt - 0.9; let pts = 0;
    if (tocado) { if (Math.abs(d) < 0.08) pts = 2; else if (Math.abs(d) < 0.18) pts = 1; }
    S.golpes.push(pts); S.ham = 0;
    if (pts > 0) { sfx(pts === 2 ? 'golpe' : 'golpe2', 1, pts === 2 ? 1 : 0.9); chispas(128, 78, pts === 2 ? 22 : 12); S.shake = pts === 2 ? 4 : 2; S.msg = pts === 2 ? 'Perfecto' : 'Bien'; }
    else { sfx('golpe2', 0.5, 0.55); S.shake = 1; S.msg = tocado ? 'Fuera de ritmo' : 'Se te pasó'; }
    S.msgT = 0.8; S.f = [149, 153, 155][S.beat]; S.beat++; S.bt = -0.25;
    if (S.beat >= 3) { S.fase = 'romper'; S.f = 155; }
  }
  function apretar() {
    if (S.leccion) { S.leccion = null; sfx('click', 0.5); return false; }
    if (S.fase === 'templar') { juzgarTemple(); return false; }
    if (S.fase === 'martillo') { if (S.bt >= 0) golpe(true); return false; }
    if (S.fase === 'fin') { cerrar(); return false; }
    return true; // verter: se mantiene apretado
  }

  // ---------- pintar ----------
  function pintar(dt) {
    const F = S.fase; g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, 256, 160);
    cuadro(S.f);
    if (F === 'intro') { const a = Math.max(0, 1 - Math.max(0, S.f - 28) / 12); g.globalAlpha = a; pista('Hoy cuelas: ' + nombre); g.globalAlpha = 1; }
    if (F === 'verter') {
      contador(4, (i) => S.f >= RUNAS[i], () => (S.derrame > 0.12 ? K.durazno[2] : K.oro[1]));
      if (S.f >= 75 && held) { g.save(); g.globalCompositeOperation = 'lighter'; brillo(133, 73, 10 + Math.sin(S.t * 30) * 2, 'rgba(255,120,30,A)', 0.6); g.restore(); }
      pista(!S.yaVertio ? 'Mantén apretado para verter' : S.runas < 4 ? (held ? 'Vierte hasta las 4 runas' : 'Sigue vertiendo') : '¡Suelta!');
    }
    if (F === 'templar') {
      const c = calor(S.heat), h = S.heat; g.save();
      if (h > 0.3) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 + h * 0.45; } else { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; }
      g.fillStyle = `rgb(${c})`; g.fillRect(101, 66, 52, 42); g.restore();
      g.save(); g.globalCompositeOperation = 'lighter'; brillo(127, 87, 40, `rgba(${c},A)`, 0.35 * h); g.restore();
      panel(40, 124, 216, 156); txt('Húndelo al rojo cereza', 128, 126, TINTA, 'center');
      panel(55, 140, 200, 151, 'hueco');
      for (let x0 = 0; x0 < 140; x0++) { g.fillStyle = `rgb(${calor(1 - x0 / 139)})`; g.fillRect(58 + x0, 143, 1, 6); }
      const z0 = 58 + Math.round((1 - ZONA[1]) * 139), z1 = 58 + Math.round((1 - ZONA[0]) * 139);
      g.fillStyle = TINTA; g.fillRect(z0, 141, 1, 10); g.fillRect(z1, 141, 1, 10); g.fillRect(z0, 141, 3, 1); g.fillRect(z1 - 2, 141, 3, 1); g.fillRect(z0, 150, 3, 1); g.fillRect(z1 - 2, 150, 3, 1);
      const mx = 58 + Math.round((1 - h) * 139); g.fillStyle = TINTA; g.fillRect(mx - 1, 138, 3, 2); g.fillRect(mx, 140, 1, 12); g.fillStyle = '#fffaea'; g.fillRect(mx, 138, 1, 1);
    }
    if (F === 'martillo') {
      const p = S.bt < 0 ? 0 : Math.min(1, S.bt / 0.9);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const x0 of [105, 117, 135, 148]) brillo(x0, 86, 7, 'rgba(255,190,90,A)', 0.15 + 0.75 * p * p * p); g.restore();
      if (S.bt >= 0 && S.bt < 1.1) { const r = Math.max(5, 6 + 44 * (1 - S.bt / 0.9)); anillo(128, 82, r + 1, TINTA); anillo(128, 82, r, p > 0.85 ? K.oro[0] : K.crema); if (p > 0.85) anillo(128, 82, r - 1, K.oro[1]); }
      contador(3, (i) => i < S.beat, (i) => (S.golpes[i] === 0 ? K.lila[2] : S.golpes[i] === 2 ? K.oro[1] : K.menta[1]));
      pista('Golpea cuando el anillo cierre');
    }
    if (S.ham >= 0 && P) { const k = S.ham / 0.32, a = k < 0.35 ? 0.3 - k / 0.35 * 1.87 : -1.57 + (k - 0.35) * 0.5; g.save(); g.translate(178, 104); g.rotate(a); g.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; g.drawImage(P, 64, 0, 16, 16, -4, -44, 48, 48); g.restore(); g.globalAlpha = 1; }
    if (F === 'romper' || F === 'fin') {
      const f = F === 'fin' ? 196 : S.f;
      if (f >= 158) { const pp = POS[Math.round(Math.min(196, f))] || POS[196]; rayos(F === 'fin' ? 196 + S.t * 6 : f, pp[0] * 256, pp[1] * 160, Math.min(1, (f - 158) / 8)); }
      objeto(f, S.t);
      if (f >= 172 && S.cal !== null) carta(f);
      if (F === 'fin' && !S.leccion) pista('Toca para guardarla', 4);
    }
    particulas(dt); mensaje(); leccion();
  }
  function bucle(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; paso(dt); pintar(dt); raf = requestAnimationFrame(bucle); }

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
    if (S.yaVertio && S.cal === null) avisar(0);
    cancelAnimationFrame(raf);
    removeEventListener('pointerup', arriba); removeEventListener('pointercancel', arriba); removeEventListener('resize', medir);
    removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true);
    try { AC?.close(); } catch {}
    caja.remove();
  }
  abierto = {cerrar};
  Promise.all([cargar(CUADROS), cargar(PIEZAS), FORJA.includes(tpl) ? cargar(TIRA) : null, document.fonts?.load('10px Pixelify').catch(() => {})]).then(([a, p, tira]) => {
    if (!abierto) return;
    A = a; P = p;
    if (tira) { const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').drawImage(tira, FORJA.indexOf(tpl) * 16, 0, 16, 16, 0, 0, 16, 16); pieza = c; iw = ih = lado = 16; }
    if (pieza) { const c = document.createElement('canvas'); c.width = iw; c.height = ih; const x2 = c.getContext('2d'); x2.drawImage(pieza, 0, 0); x2.globalCompositeOperation = 'source-in'; x2.fillStyle = '#fffae6'; x2.fillRect(0, 0, iw, ih); blanco = c; }
    raf = requestAnimationFrame(bucle);
  });
}
