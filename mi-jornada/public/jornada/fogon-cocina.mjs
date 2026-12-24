// El fogón de Huesitos visto de cerca: la repisa con lo que juntaste abajo, la olla, el recetario y las almas que se quieren
// arrancar mientras se cocina. Todo se dibuja en un lienzo: el arte sale de art/fogon (cosas.png y fondo.png) y los textos,
// de la misma letra y las mismas placas que el resto de la interfaz. Las reglas y los números están en plaza-fogon.mjs.
import {ING, INGREDIENTES, PLATOS, HORNADA, DE_MUERTE, platoFogon, esRaro, bienDe, malDe, quedaEn, numMezcla, deNum} from './plaza-fogon.mjs';
import {CR, COLOR_Q, pincel, pinta, romboLleno, rombo} from './plaza-cristal.mjs';

export const LOOK_HUESITOS = 40;
const RUTA = './plaza/fogon/', V_ARTE = '?v=1', TUTO = 'pz-fogon-tuto', LP = Object.keys(PLATOS), LR = ['gris', 'pure', 'tortilla', 'muda'];
const COLOR = {hueso: '#d8c4a8', carne: '#c84a62', baba: '#6cac66', polvora: '#6a5058', vidrio: '#9470d8', ojo: '#d0d2ec', pluma: '#e8706e', aji: '#ec4f26', sal: '#94b2dc'};
const HOLA = ['No es una despedida. Es un almuerzo.', 'Antes solo recogía gente. Ahora también la alimento. Es el mismo horario.', 'No tengo lengua. Cocino de memoria.', 'Come algo. Allá abajo nadie te va a ofrecer nada.', 'El último que pidió para llevar no se lo llevó.', 'Siéntate. Tú primero, que yo tengo todo el tiempo.', 'Hoy está bueno. Ayer también estaba bueno. Preguntaría, pero no han vuelto.'];
const PRIMERA = 'Pasa. No vengo por ti. Hoy cocino.', YO_MISMO = 'Bonita capucha. ¿Nos conocemos? No contestes.', VACIA = 'Con esto alcanza para agua. Baja, y tráeme lo que suelten.', LLENA = 'No cabe más. La olla también tiene dignidad.';
const CASI = ['Esos tres no se conocen. Se nota.', 'Uno de esos sirve. No te digo cuál. No sé cuál.', 'Dos de esos se llevan bien. El otro vino solo.'];
const NUEVO = ['Eso es un plato. Lo anoto.', 'No sabía que se podía. Y eso que llevo cocinando desde siempre.', 'Mira tú. Tiene nombre y todo.'], OTRA = ['Otro. Nadie se ha quejado. Nadie ha vuelto a quejarse.', 'Este ya me sale con los ojos cerrados. No tengo ojos.'];
const PERFECTO = 'Ni una se arrancó. Quedó de muerte. Perdón. Es el oficio.', PENDIENTE = 'Esto es tuyo. Lleva un rato mirándote.';
const COME = ['Buen provecho. Nos vemos. Ojalá no tan pronto.', 'Mastica tranquilo. Para mí nunca hay apuro.', 'Ya está. Baja, antes de que se te enfríe la valentía.'], DEJA = ['¿Para mí? No tengo dónde ponerlo. Gracias igual.', 'Se me cae por abajo, pero la intención queda.'];
const LECCION = 'Van a asomarse. Húndelas con un toque. A los ingredientes no: esos ya pagaron la entrada.', APAGADO = 'Se me apagó el fuego. No fuiste tú. Otra vez.';
const uno = (l) => l[Math.floor(Math.random() * l.length)], hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (k) => 1 - (1 - lim(k, 0, 1)) ** 3;
const cargar = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const HUECO = [-33, -11, 11, 33], HUECO_Y = [3, 6, 6, 3], TECLA = [['1', 'a', 'arrowleft'], ['2', 's', 'arrowdown'], ['3', 'd', 'arrowup'], ['4', 'f', 'arrowright']];
let arte = null; const traer = () => (arte ||= Promise.all([cargar(RUTA + 'cosas.png' + V_ARTE), cargar(RUTA + 'fondo.png' + V_ARTE), fetch(RUTA + 'cosas.json' + V_ARTE).then((r) => r.json()).catch(() => null), document.fonts?.load?.('11px Adoquin')?.catch?.(() => {})]).then(([im, fondo, m]) => (im && fondo && m ? {im, fondo, m} : (arte = null))));

// d: {S, send, sonar, sonido, look: () => número del personaje que llevas, alCerrar}
export function crearFogon(d) {
  const {S, send} = d; let A = null, abierto = null; const sombras = new Map();
  const son = (n, o) => d.sonar(n, o), fog = () => S.fog || {d: {}, r: [], m: [], sv: null, pl: null, n: 0};
  function sombra(k, col) { // la silueta de un dibujo, en un solo color
    const id = k + col; let c = sombras.get(id); if (c) return c; const [x, y, w, h] = A.m[k]; c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(A.im, x, y, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h); sombras.set(id, c); return c;
  }
  async function abrir() {
    if (abierto) return; const yo = abierto = {cerrar() { abierto = null; }}; A = await traer(); if (abierto !== yo) return; if (!A) { abierto = null; d.alCerrar?.(); return; }
    escena(yo);
  }
  function escena(yo) {
    const caja = document.createElement('div'), cv = document.createElement('canvas'), x = document.createElement('button');
    caja.className = 'colado'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', 'El fogón de Huesitos'); caja.style.cssText = 'position:fixed;inset:0;z-index:90;background:#0b0a16;touch-action:none;-webkit-user-select:none;user-select:none';
    cv.style.cssText = 'display:block;width:100%;height:100%;image-rendering:pixelated;cursor:pointer'; x.type = 'button'; x.className = 'cerrar'; x.setAttribute('aria-label', 'Cerrar'); x.style.cssText = 'position:absolute;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right))'; caja.append(cv, x); document.body.append(caja);
    const g = cv.getContext('2d'), B = pincel(g); let W = 1, H = 1, U = 2, K = 3, k0 = 3, alto = false, X0 = 0, Y0 = 0, raf = 0, last = performance.now(), dpr = 1;
    const medir = () => { dpr = Math.min(3, window.devicePixelRatio || 1); W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr); U = Math.max(2, Math.round(15 * dpr / 11)); alto = H > W * 1.05; k0 = Math.max(1, Math.floor(alto ? Math.min(W / 160, H / 356) : Math.min(W / 350, H / 160))); B.usar(g, U); };
    medir(); addEventListener('resize', medir);
    let visto = 0; try { visto = +localStorage.getItem(TUTO) || 0; } catch {}
    const V = {fase: 'mesa', ft: 0, t: 0, olla: [], vuela: [], foco: -1, sel: LP.find((k) => !fog().r.includes(k)) || LP[0], pag: 0, dice: '', dn: 0, dt: 0, boca: 0, almas: [], prox: 0, bien: 0, mal: 0, lado: 0, zoom: 0, res: null, parts: [], raton: [0, -20], cuch: {x: 30, y: 0, golpe: -1, a: 30}, onda: -1, teclado: false, sabor: new Set(), temblor: 0, encima: null};
    let zonas = [];
    const decir = (s) => { V.dice = s; V.dn = 0; V.dt = 0; }, queda = (k) => (fog().d[k] || 0) - V.olla.filter((o) => o === k).length, a = (f) => { V.fase = f; V.ft = 0; };
    if (fog().sv) { V.res = {...fog().sv, listo: 1}; a('carta'); V.lado = 1; decir(PENDIENTE); } else decir(d.look?.() === LOOK_HUESITOS ? YO_MISMO : !fog().n && !visto ? PRIMERA : fog().pl ? `Ya llevas ${platoFogon(fog().pl.k).nom.toLowerCase()} en la guata. Baja, antes de que se te enfríe la valentía.` : !ING.some((k) => fog().d[k]) ? VACIA : uno(HOLA));

    // ---------- dibujar piezas de la escena ----------
    const px = (v) => Math.round(X0 + v * K), py = (v) => Math.round(Y0 + v * K);
    function pz(n, ex, ey, e = 1) { const [sx, sy, w, h, ox, oy] = A.m[n]; g.drawImage(A.im, sx, sy, w, h, Math.round(X0 + (ex - ox * e) * K), Math.round(Y0 + (ey - oy * e) * K), Math.round(w * K * e), Math.round(h * K * e)); }
    function centrado(n, cx, cy, e, col) { const [sx, sy, w, h] = A.m[n], X = Math.round(cx - w * e / 2), Y = Math.round(cy - h * e / 2); if (col) g.drawImage(sombra(n, col), X, Y, Math.round(w * e), Math.round(h * e)); else g.drawImage(A.im, sx, sy, w, h, X, Y, Math.round(w * e), Math.round(h * e)); }
    const cuadrado = (ex, ey, w, h, c) => { g.fillStyle = c; g.fillRect(px(ex), py(ey), Math.max(1, Math.round(w * K)), Math.max(1, Math.round(h * K))); };
    function halo(cx, cy, r, col, al) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col; for (const [q, v] of [[1, 0.3], [0.72, 0.3], [0.45, 0.45]]) { g.globalAlpha = al * v; const R = Math.round(r * q); for (let j = -R; j <= R; j += 2) { const w = Math.floor(Math.sqrt(Math.max(0, R * R - j * j)) / 2) * 2; g.fillRect(px(cx - w), py(cy + j), Math.round(2 * w * K), Math.ceil(2 * K)); } } g.restore(); }
    const zona = (id, X, Y, w, h, fn, o = {}) => zonas.push({id, X, Y, w, h, fn, ...o});
    const caldo = document.createElement('canvas'); caldo.width = 96; caldo.height = 25;
    function pintarCaldo() { // el color sale de lo que echaste
      const q = caldo.getContext('2d'), l = V.olla.length ? V.olla.map((k) => hex(COLOR[k])) : []; l.push([62, 126, 86]); const c = [0, 1, 2].map((i) => l.reduce((s, v) => s + v[i], 0) / l.length); V.col ||= c; for (let i = 0; i < 3; i++) V.col[i] += (c[i] - V.col[i]) * 0.06;
      const tono = (m) => `rgb(${V.col.map((v) => Math.round(lim(v * m, 0, 255)))})`, T = [tono(0.58), tono(0.78), tono(1), tono(1.28)], giro = V.t * (V.fase === 'revolver' ? 2.6 : 0.9); q.clearRect(0, 0, 96, 25);
      for (let j = 0; j < 25; j++) for (let i = 0; i < 96; i++) { const u = (i - 47.5) / 47, v = (j - 12) / 11.4, r = Math.hypot(u, v); if (r > 1) continue; const an = Math.atan2(v, u), o = Math.sin(an * 2 + r * 9 - giro * 2) * 0.5 + 0.5; const n = v < -0.62 ? 0 : r > 0.93 ? 1 : o > 0.86 && r > 0.25 ? 3 : o > 0.5 ? 2 : 1; q.fillStyle = T[n]; q.fillRect(i, j, 1, 1); }
      for (let b = 0; b < 5; b++) { const f = (V.t * (0.5 + b * 0.13) + b * 0.37) % 1, bx = Math.round(48 + Math.cos(b * 2.4 + Math.floor(V.t * (0.5 + b * 0.13) + b * 0.37)) * 32), by = Math.round(13 + Math.sin(b * 4.1) * 6), R = 1 + Math.floor(f * 3); if (f > 0.9) continue; q.fillStyle = T[3]; q.fillRect(bx - R, by, 1, 1); q.fillRect(bx + R, by, 1, 1); q.fillRect(bx - R + 1, by - R + 1, 2 * R - 1, 1); q.fillStyle = T[2]; q.fillRect(bx - R + 1, by - R + 2, 2 * R - 1, Math.max(1, R - 1)); }
    }
    function salpica(ex, ey, n, col) { for (let i = 0; i < n; i++) V.parts.push({x: ex + (Math.random() - 0.5) * 8, y: ey, vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 60, gr: 220, v: 0.35 + Math.random() * 0.35, c: col, w: Math.random() < 0.3 ? 2 : 1}); }
    const colCaldo = () => `rgb(${(V.col || [62, 126, 86]).map((v) => Math.round(Math.min(255, v * 1.15)))})`;

    // ---------- echar y sacar ----------
    function echar(k, desde) {
      if (V.fase !== 'mesa') return; if (queda(k) <= 0) { son('error', {vol: 0.5}); return; } if (V.olla.length >= HORNADA) { decir(LLENA); son('error', {vol: 0.4}); return; }
      const i = V.olla.length; V.olla.push(k); V.vuela.push({k, i, t: 0, x: desde[0], y: desde[1]}); son('lanzar', {vol: 0.45, rate: 1.2});
      if (!V.sabor.has(k)) { V.sabor.add(k); decir(`${INGREDIENTES[k].nom}. ${INGREDIENTES[k].txt}`); }
    }
    function sacar(i) { if (V.fase !== 'mesa' || !V.olla[i]) return; V.olla.splice(i, 1); V.vuela = V.vuela.filter((v) => v.i !== i).map((v) => (v.i > i ? {...v, i: v.i - 1} : v)); son('recoger', {vol: 0.4}); }
    function poner(k) { if (V.fase !== 'mesa') return; const c = {}; for (const i of PLATOS[k].pide) c[i] = (c[i] || 0) + 1; if (Object.entries(c).some(([i, n]) => (fog().d[i] || 0) < n)) { son('error', {vol: 0.4}); return; } V.olla = []; V.vuela = []; PLATOS[k].pide.forEach((i, n) => setTimeout(() => { if (abierto === yo && V.fase === 'mesa') { V.sabor.add(i); echar(i, lugarDe(i)); } }, n * 130)); }
    const cols = () => (alto ? 5 : 3), lugarDe = (k) => { const i = ING.indexOf(k), [rx, ry] = repisaEn(); return [rx + 17 + (i % cols()) * 27, ry + 17 + Math.floor(i / cols()) * 29]; }, repisaEn = () => (alto ? [-71, 72] : [-158, -68]);
    const enOlla = (i) => { const an = V.t * 0.35 + i * 2.1; return [Math.cos(an) * 24, 1.5 + Math.sin(an) * 4 + Math.sin(V.t * 2 + i) * 0.8]; };

    // ---------- revolver ----------
    function empezar() {
      if (V.olla.length < HORNADA || V.fase !== 'mesa') return; son('fuego', {vol: 0.7}); V.almas = []; V.bien = V.mal = 0; V.prox = visto < 2 ? 3.1 : 0.7; V.hechas = 0; V.lista = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0]; if (Math.random() < 0.5) V.lista = [0, 0, 1, 0, 0, 0, 0, 0, 1, 0]; V.enviado = 0; if (visto < 2) decir(LECCION); else V.dice = ''; visto++; try { localStorage.setItem(TUTO, String(visto)); } catch {} a('revolver');
    }
    const TOTAL = 8;
    function pasoAlmas(dt) {
      V.prox -= dt; const viva = (s) => s.st === 0;
      if (V.prox <= 0 && V.hechas < V.lista.length) {
        const libres = [0, 1, 2, 3].filter((h) => !V.almas.some((s) => s.h === h && s.t < s.dura + 0.4)); if (libres.length) { const n = V.hechas++, falsa = V.lista[n]; V.almas.push({h: uno(libres), t: 0, st: 0, dura: 1.3 - n * 0.045, falsa, k: uno(V.olla), n}); V.prox = (falsa ? 0.5 : 0.78) - n * 0.02; son('cloc', {vol: 0.3, rate: falsa ? 0.8 : 1.3}); salpica(HUECO[V.almas.at(-1).h], 4, 4, colCaldo()); }
      }
      for (const s of V.almas) { s.t += dt; if (viva(s) && s.t > s.dura) { s.st = 2; s.t2 = 0; if (!s.falsa) { V.mal++; s.marca = 1; son('silbido', {vol: 0.3, rate: 1.5}); } } if (s.st) s.t2 += dt; }
      V.almas = V.almas.filter((s) => !s.st || s.t2 < 0.8);
      if (V.hechas >= V.lista.length && !V.almas.some(viva) && !V.enviado && V.ft > 1) { V.enviado = V.t; V.g = V.mal === 0 ? 1 : 0; mandar(); }
      if (V.enviado && V.t - V.enviado > 6) { V.enviado = 0; a('mesa'); V.olla = []; decir(APAGADO); }
    }
    function mandar() { send({t: 'fogon', a: 'cocina', l: [...V.olla], g: V.g}); }
    function golpear(h) {
      if (V.fase !== 'revolver' || V.enviado) return; const s = V.almas.find((o) => o.h === h && o.st === 0); V.cuch.golpe = 0; V.cuch.a = HUECO[h]; V.cuch.ay = HUECO_Y[h];
      if (!s) { son('cloc2', {vol: 0.25}); salpica(HUECO[h], HUECO_Y[h], 3, colCaldo()); return; }
      s.st = 1; s.t2 = 0; V.temblor = 2; salpica(HUECO[h], HUECO_Y[h], 12, colCaldo());
      if (s.falsa) { V.mal++; V.temblor = 4; son('error', {vol: 0.6}); decir('Eso era la cena.'); } else { V.bien++; son('golpe2', {vol: 0.7, rate: 0.9 + V.bien * 0.05}); salpica(HUECO[h], HUECO_Y[h] - 6, 6, '#ecf8ff'); }
    }
    // ---------- lo que contesta el servidor ----------
    yo.msg = (m) => {
      if (m.a === 'sale') { V.res = m; V.olla = []; V.vuela = []; V.almas = []; V.enviado = 0; a('sale'); decir(m.g ? PERFECTO : m.raro ? CASI[m.casi] : uno(m.nuevo ? NUEVO : OTRA)); son(m.raro ? 'hongo' : m.nuevo ? 'epico' : 'raro', {vol: 0.9}); if (m.raro) { V.pag = 1; V.selR = m.k; } else { V.pag = 0; V.sel = m.k; } }
      else if (m.a === 'no') { V.enviado = 0; a('mesa'); V.olla = []; decir(APAGADO); }
      else if (m.a === 'come') { a('come'); decir(uno(COME)); son('curar'); salpica(0, -30, 18, '#ffdf9e'); }
      else if (m.a === 'deja') { V.res = null; a('mesa'); decir(uno(DEJA)); son('gesto', {vol: 0.6}); }
    };

    // ---------- pintar ----------
    function pintarEscena(dt) {
      const Z = suave(V.zoom), kz = Math.max(k0 + 1, Math.round(k0 * (alto ? 1.35 : 1.5))); K = Z <= 0 ? k0 : Z >= 1 ? kz : k0 + (kz - k0) * Z;
      const cx = alto ? W / 2 : W / 2 - 17 * k0 * (1 - Math.max(Z, suave(V.lado))), libre = Math.max(0, H - k0 * (alto ? 352 : 156)), base = alto ? 90 * k0 + Math.min(libre * 0.4, 40 * U) : 88 * k0 + libre * 0.5; X0 = Math.round(cx); Y0 = Math.round(base + (H * 0.6 - base) * Z);
      if (V.temblor > 0) { X0 += Math.round((Math.random() * 2 - 1) * V.temblor * dpr); Y0 += Math.round((Math.random() * 2 - 1) * V.temblor * dpr); V.temblor = Math.max(0, V.temblor - dt * 14); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#0d0820'; g.fillRect(0, 0, W, H);
      const fw = A.fondo.width, fh = A.fondo.height, KF = Math.max(K, Math.ceil(Math.max(X0 / 210, (W - X0) / 210, Y0 / 170, (H - Y0) / 160))), F = KF > K * 1.34 ? K : KF; g.drawImage(A.fondo, Math.round(X0 - 210 * F), Math.round(Y0 - 170 * F), Math.round(fw * F), Math.round(fh * F));
      const vf = 0.5 + 0.08 * Math.sin(V.t * 9) + 0.05 * Math.sin(V.t * 23) + (V.fase === 'revolver' ? 0.16 : 0); halo(0, 48, 92, '#ff8a2a', vf * 0.42); halo(0, -4, 44, colCaldo(), 0.2);
      // Huesitos
      const habla = V.dn < V.dice.length && V.dice, pest = (V.t % 4.3) < 0.13, hy = 6 + Math.round(Math.sin(V.t * 1.7) * 0.9) + (V.fase === 'revolver' ? Math.round(Math.sin(V.t * 6)) : 0); pz(pest ? 'hz1' : habla && Math.floor(V.t * 11) % 2 ? 'hz2' : 'hz0', 0, hy);
      if (!pest) for (const s of [-1, 1]) { const ex = s * 8, ey = -44.6 + hy, mx = (V.raton[0] - X0) / K - ex, my = (V.raton[1] - Y0) / K - ey, m = Math.hypot(mx, my) || 1, r = Math.min(2.6, m / 14); cuadrado(Math.round(ex + mx / m * r) - 1, Math.round(ey + my / m * r) - 1, 2, 2, V.res?.g ? '#9af2f6' : '#fff6d8'); }
      pz('llama' + Math.floor(V.t * 9) % 4, 0, 62); halo(0, 52, 30, '#ffc046', vf * 0.3); pz('olla', 0, 0);
      pintarCaldo(); g.drawImage(caldo, px(-48), py(-12), Math.round(96 * K), Math.round(25 * K));
      // lo que flota
      V.olla.forEach((k, i) => { if (V.vuela.some((v) => v.i === i)) return; const [ex, ey] = enOlla(i); g.save(); g.beginPath(); g.rect(0, 0, W, py(ey + 2)); g.clip(); if (V.fase === 'mesa' || V.ft < 0.3) pz('i_' + k, ex, ey - 2 + (V.fase === 'mesa' ? 0 : V.ft * 50)); g.restore(); if (V.fase === 'mesa') { cuadrado(ex - 7, ey + 2, 14, 1, 'rgba(255,255,255,.28)'); zona('o' + i, px(ex - 10), py(ey - 12), 20 * K, 18 * K, () => sacar(i)); } });
      for (const s of V.almas) {
        const ex = HUECO[s.h], ey = HUECO_Y[s.h], sube = Math.min(1, s.t / 0.2), va = s.st === 1 ? 'alma3' : s.st === 2 ? 'alma2' : s.dura - s.t < 0.4 ? 'alma2' : 'alma' + Math.floor(V.t * 5 + s.n) % 2; let y = ey + (1 - suave(sube)) * 22 - 2; if (s.st === 1) y = ey; if (s.st === 2) y -= s.falsa ? -s.t2 * 60 : s.t2 * 130;
        g.save(); if (s.st !== 2 || s.falsa) { g.beginPath(); g.rect(0, 0, W, py(ey + 3)); g.clip(); } if (s.st === 2) g.globalAlpha = Math.max(0, 1 - s.t2 * 1.4); if (s.falsa) { if (s.st !== 1) pz('i_' + s.k, ex, y - 8); else pz('alma3', ex, y); } else pz(va, ex + (s.st === 2 ? Math.sin(s.t2 * 14) * 4 : 0), y); g.restore(); if (s.st !== 2) cuadrado(ex - 8, ey + 3, 16, 1, 'rgba(255,255,255,.35)');
      }
      // el cucharón y la mano
      const C = V.cuch; let mx = 31 + Math.cos(V.t * 1.3) * 3, my = 1 + Math.sin(V.t * 1.3) * 2; if (C.golpe >= 0) { C.golpe += dt; const q = C.golpe; mx = C.a + 1; my = q < 0.05 ? -14 : (C.ay || 0) + Math.min(0, -18 + (q - 0.05) * 420); if (q > 0.34) C.golpe = -1; } C.x += (mx - C.x) * (C.golpe >= 0 ? 0.75 : 0.14); C.y += (my - C.y) * (C.golpe >= 0 ? 0.8 : 0.2);
      if (!['sale', 'carta', 'come'].includes(V.fase)) { g.save(); g.beginPath(); g.rect(0, 0, W, py(6)); g.clip(); pz('cucharon', C.x, C.y); g.restore(); pz('mano', C.x, C.y - 27); }
      // lo que vuela de la repisa a la olla
      for (const v of V.vuela) { v.t += dt / 0.42; const q = Math.min(1, v.t), [ex, ey] = enOlla(v.i), X = v.x + (ex - v.x) * q, Y = v.y + (ey - v.y) * q - Math.sin(q * Math.PI) * 46; pz('i_' + v.k, X, Y); if (v.t >= 1) { salpica(ex, ey, 14, COLOR[v.k]); son('cloc', {vol: 0.6, rate: 0.8 + v.i * 0.12}); V.temblor = 1.5; } } V.vuela = V.vuela.filter((v) => v.t < 1);
      V.parts = V.parts.filter((p) => (p.v -= dt) > 0); for (const p of V.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt; cuadrado(Math.round(p.x), Math.round(p.y), p.w, p.w, p.c); }
      if (Math.random() < dt * 5) V.parts.push({x: (Math.random() - 0.5) * 70, y: -4, vx: (Math.random() - 0.5) * 6, vy: -14 - Math.random() * 10, gr: -4, v: 1.4, c: 'rgba(220,236,244,.35)', w: 2});
      // el plato que sale
      if (['sale', 'carta', 'come'].includes(V.fase) && V.res) {
        const q = V.fase === 'sale' ? suave(V.ft / 0.7) : 1, n = 'p_' + V.res.k, col = COLOR_Q[platoFogon(V.res.k).q], cy = 2 - q * (V.fase === 'sale' ? 24 + 10 * Math.sin(Math.PI * Math.min(1, V.ft / 1.05)) : 24) + Math.sin(V.t * 2.4) * 1.4, e = V.fase === 'come' ? 2 * Math.max(0, 1 - V.ft / 0.35) : 1 + q;
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = V.res.g ? '#9af2f6' : col; if (e > 0.1) for (let i = 0; i < 12; i++) { const an = V.t * 0.4 + i * Math.PI / 6; for (let r = 20; r < 62; r += 2) { g.globalAlpha = q * 0.16 * (1 - r / 62); const w = 1 + Math.floor(r * 0.1); g.fillRect(px(Math.cos(an) * r - w / 2), py(cy + Math.sin(an) * r * 0.8 - w / 2), Math.ceil(w * K), Math.ceil(w * K)); } } g.restore();
        if (e > 0.05) { const [sx, sy, w, h] = A.m[n]; g.save(); if (V.fase === 'sale' && q < 0.5) { g.beginPath(); g.rect(0, 0, W, py(5)); g.clip(); } g.drawImage(A.im, sx, sy, w, h, px(-w * e / 2), py(cy - h * e / 2), Math.round(w * e * K), Math.round(h * e * K)); g.restore(); }
      }
    }
    const numero = (n, X, Y, tono) => { const s = String(n), w = B.ancho(s) + 6; g.fillStyle = 'rgba(16,8,32,.82)'; g.fillRect(X - w * U, Y - 12 * U, w * U, 12 * U); B.texto(s, X - w * U / 2, Y - 2 * U, {al: 'center', col: tono}); };
    function repisa(dx) {
      const c = cols(), [rx, ry] = repisaEn(), ox = rx + (alto ? 0 : dx), oy = ry + (alto ? -dx : 0); pz('repisa' + c, ox, oy);
      ING.forEach((k, i) => {
        const X = ox + 4 + (i % c) * 27, Y = oy + 4 + Math.floor(i / c) * 29, n = queda(k), tuve = (fog().d[k] || 0) > 0, sel = V.encima === 'r' + i || (V.teclado && V.foco === i), brinca = sel && n > 0 ? Math.round(Math.abs(Math.sin(V.t * 7)) * 2) : 0;
        if (tuve) { g.globalAlpha = n > 0 ? 1 : 0.35; centrado('i_' + k, px(X + 13), py(Y + 14 - brinca), K); g.globalAlpha = 1; numero(n, px(X + 25), py(Y + 25), n ? CR.claro : CR.txt3); } else centrado('i_' + k, px(X + 13), py(Y + 14), K, '#3c2a5c');
        if (sel && n > 0) { g.fillStyle = CR.oro; for (const [a1, b1] of [[1, 1], [22, 1], [1, 23], [22, 23]]) g.fillRect(px(X + a1), py(Y + b1), 3 * K, K); }
        zona('r' + i, px(X), py(Y), 27 * K, 29 * K, () => echar(k, [X + 13, Y + 14]), {nom: tuve ? INGREDIENTES[k].nom : '???'});
      });
    }
    const TINTA = '#3a2440', TINTA2 = '#8a7080', VERDE = '#2c6b40', ROJO = '#a32c48';
    function libro(dx) {
      const n = alto ? 'libroV' : 'libro', [bx, by, bw, bh] = alto ? [-73, 150, 146, 112] : [68, -82, 112, 142], ox = bx + (alto ? 0 : dx), oy = by + (alto ? dx : 0), f = fog(); pz(n, ox, oy); const c = V.pag ? 2 : alto ? 6 : 4, ch = 24, cw = Math.floor((bw - 6) / c), filas = V.pag ? (alto ? 1 : 2) : 12 / c, raros = new Set(f.m.map(deNum)), cR = V.pag && alto ? 4 : c, cW = V.pag && alto ? 35 : cw;
      const l = V.pag ? LR : LP, sabe = (k) => (V.pag ? raros.has(k) : f.r.includes(k)), sel = V.pag ? V.selR || LR[0] : V.sel;
      B.texto(V.pag ? 'Accidentes' : 'Recetario', px(ox + 5), py(oy + 3) + 9 * U, {col: TINTA2}); B.texto(V.pag ? `${f.m.length}` : `${f.r.length} de 12`, px(ox + bw - (alto ? 18 : 17)), py(oy + 3) + 9 * U, {col: TINTA2, al: 'right'});
      const y0 = oy + 3 + Math.ceil(12 * U / K);
      l.forEach((k, i) => {
        const X = ox + 4 + (i % cR) * cW, Y = y0 + Math.floor(i / cR) * ch, ok = sabe(k); if (k === sel) { g.fillStyle = 'rgba(178,64,88,.16)'; g.fillRect(px(X), py(Y), (cW - 1) * K, (ch - 1) * K); g.fillStyle = ROJO; g.fillRect(px(X), py(Y + ch - 2), (cW - 1) * K, K); }
        const e = Math.min(1, (cW - 1) / A.m['p_' + k][2], (ch - 1) / A.m['p_' + k][3]) * K; centrado('p_' + k, px(X + cW / 2 - 0.5), py(Y + ch / 2 - 1), e < K ? Math.max(1, Math.floor(e * 2) / 2) : K, ok ? null : k === sel ? '#a48a92' : '#cdb9a8'); if (f.pl?.k === k) { g.fillStyle = ROJO; g.fillRect(px(X + cW - 5), py(Y + 1), 3 * K, 3 * K); }
        zona('p' + k, px(X), py(Y), cW * K, ch * K, () => { if (V.pag) V.selR = k; else V.sel = k; son('paso', {vol: 0.5}); });
      });
      // el detalle
      const p = platoFogon(sel), tx = px(ox + 6), w = Math.floor((bw - 11) * K / U), fin = py(oy + bh - 3); let y = py(y0 + filas * ch) + 12 * U; const linea = (s, col) => { for (const q of B.partir(s, w)) { B.texto(q, tx, y, {col}); y += 12 * U; } };
      if (sabe(sel)) {
        B.texto(p.nom, tx, y, {col: TINTA}); y += 13 * U; linea('+ ' + bienDe(sel), VERDE); linea('− ' + malDe(sel), ROJO);
        if (!V.pag) { const e = lim(Math.floor((fin - y + 8 * U) / 18), 1, K), hay = {}; let cab = true; p.pide.forEach((i, j) => { hay[i] = (hay[i] || 0) + 1; const ok = (f.d[i] || 0) >= hay[i]; cab &&= ok; g.globalAlpha = ok ? 1 : 0.4; centrado('i_' + i, tx + (9 + j * 19) * e, fin - 9 * e, e); g.globalAlpha = 1; }); if (cab && V.fase === 'mesa') { const bwU = B.ancho('Poner') + 20, X = px(ox + bw - 4) - bwU * U, Y = fin - 24 * U; B.boton('Poner', X, Y, V.encima === 'poner' ? 'vivo' : 'oscuro'); zona('poner', X, Y, bwU * U, 24 * U, () => poner(sel)); } }
      } else { B.texto('? ? ?', tx, y, {col: TINTA2}); y += 13 * U; linea(V.pag ? 'Sale cuando no calza nada. Ya va a salir.' : p.pista, TINTA); }
      zona('cinta', px(ox + bw - 16), py(oy - 8), 14 * K, 21 * K, () => { V.pag = V.pag ? 0 : 1; son('paso2', {vol: 0.5}); });
    }
    function voz() { // lo que dice Huesitos, letra por letra
      if (!V.dice) return; const s = V.dice.slice(0, Math.floor(V.dn)), carta = V.fase === 'carta'; if (V.dt > 4.2 + V.dice.length * 0.03 && !carta) return; const w = Math.min(alto ? 230 : V.fase === 'mesa' ? Math.floor(124 * k0 / U) : 280, Math.floor(W / U) - 12), ls = B.partir(V.dice, w - 24), h = 16 + ls.length * 14, X = Math.round((carta ? W / 2 : X0) - w * U / 2), Y = carta || V.fase === 'come' || V.fase === 'sale' ? 8 * U : V.fase === 'revolver' ? H - (h + 8) * U : Math.min(H - (h + 4) * U, py(68) - h * U);
      B.marco(X, Y, w, h); let n = s.length; ls.forEach((q, i) => { const t = q.slice(0, Math.max(0, n)); n -= q.length + 1; B.texto(t, X + 12 * U, Y + (17 + i * 14) * U); });
    }
    function contador() { const w = TOTAL * 12 + 14, X = Math.round((W - w * U) / 2), Y = 8 * U; B.placa('oscuro', X, Y, w, 21); const l = []; for (let i = 0; i < TOTAL; i++) { const cx = 13 + i * 12; l.push(...(i < V.bien ? romboLleno(cx, 10, 4, '#9af2f6') : i >= TOTAL - V.mal ? romboLleno(cx, 10, 3, '#8a3048') : rombo(cx, 10, 3, CR.linea))); } pinta(g, l, X, Y, U); }
    function carta() {
      const r = V.res, p = platoFogon(r.k), w = Math.min(310, Math.floor(W / U) - 12), pl = fog().pl, L = [[`«${p.txt}»`, CR.txt2], ['+ ' + bienDe(r.k), CR.bien], ['− ' + malDe(r.k), CR.mal], ...(r.g ? [[DE_MUERTE.txt, '#9af2f6']] : []), ...(pl ? [[`En la guata llevas ${platoFogon(pl.k).nom.toLowerCase()}. Este lo reemplaza.`, CR.txt3]] : [])].flatMap(([s, c]) => B.partir(s, w - 28).map((q) => [q, c])), h = 38 + L.length * 14 + 34, q = suave(V.ft / 0.3), X = Math.round((W - w * U) / 2), Y = Math.round(H - (h + 6) * U + (1 - q) * h * U);
      B.marco(X, Y, w, h); B.texto(p.nom, W / 2, Y + 24 * U, {tam: 't', al: 'center', col: COLOR_Q[p.q]}); L.forEach(([s, c], i) => B.texto(s, X + 14 * U, Y + (42 + i * 14) * U, {col: c}));
      const a1 = 'Comer', b1 = 'Dárselo a Huesitos', wa = B.ancho(a1) + 20, wb = B.ancho(b1) + 20, by = Y + (h - 32) * U, x1 = Math.round(W / 2 - (wa + wb + 10) * U / 2); B.boton(a1, x1, by, V.encima === 'come' || V.teclado ? 'vivo' : 'claro'); B.boton(b1, x1 + (wa + 10) * U, by, V.encima === 'deja' ? 'vivo' : 'oscuro');
      if (V.ft > 0.35) { zona('come', x1, by - 4 * U, wa * U, 32 * U, comer); zona('deja', x1 + (wa + 10) * U, by - 4 * U, wb * U, 32 * U, () => { if (V.pide > V.t) return; V.pide = V.t + 1; son('click'); send({t: 'fogon', a: 'deja'}); }); }
    }
    const comer = () => { if (V.fase !== 'carta' || V.pide > V.t) return; V.pide = V.t + 1; son('click'); send({t: 'fogon', a: 'come'}); };
    function pintar(dt) {
      zonas = []; const lados = V.fase !== 'mesa'; V.lado = lim(V.lado + (lados ? dt : -dt) / 0.32, 0, 1); V.zoom = lim(V.zoom + (V.fase === 'revolver' ? dt : -dt) / 0.35, 0, 1); pintarEscena(dt);
      if (V.lado < 1) { const q = suave(V.lado) * (alto ? 260 : 190); repisa(alto ? -q : -q); libro(q); }
      if (V.fase === 'mesa') {
        if (V.olla.length === HORNADA && !V.vuela.length) { // lo que saldría, si ya lo conoces, y el botón
          const k = quedaEn(V.olla), ok = esRaro(k) ? fog().m.includes(numMezcla(V.olla)) : fog().r.includes(k), s = 'Revolver', e = Math.max(1, Math.round(U * 0.75)), lado = ok ? Math.ceil(28 * e / U) : 0, w = B.ancho(s) + 34 + lado, X = Math.round(X0 - w * U / 2), Y = Math.min(py(27), py(68) - 74 * U) + Math.round(Math.sin(V.t * 5)) * U;
          B.placa('vivo', X, Y, w, 27); if (ok) centrado('p_' + k, X + (10 + lado / 2) * U, Y + 13 * U, e); B.texto(s, X0 + lado * U / 2, Y + 18 * U, {al: 'center', col: CR.claro}); zona('rev', X, Y - 4 * U, w * U, 35 * U, empezar);
        }
        const e = V.encima && zonas.find((q) => q.id === V.encima && q.nom); const t = e || (V.teclado && V.foco >= 0 && zonas.find((q) => q.id === 'r' + V.foco)); if (t?.nom) { const w = B.ancho(t.nom) + 14; B.placa('oscuro', lim(t.X + t.w / 2 - w * U / 2, 2, W - w * U - 2), Math.max(2, t.Y - 19 * U), w, 19); B.texto(t.nom, lim(t.X + t.w / 2, w * U / 2 + 2, W - w * U / 2 - 2), Math.max(2, t.Y - 19 * U) + 13 * U, {al: 'center'}); }
      }
      if (V.fase === 'revolver') { contador(); HUECO.forEach((h, i) => { zona('h' + i, px(h - 11), py(-26), 22 * K, 44 * K, () => golpear(i)); if (V.teclado) { const s = String(i + 1); B.placa('oscuro', px(h) - 7 * U, py(19), 15, 17); B.texto(s, px(h) + U / 2, py(19) + 12 * U, {al: 'center'}); } }); }
      if (V.fase === 'carta') carta();
      voz();
    }
    function paso(dt) {
      V.t += dt; V.ft += dt; V.dt += dt; if (V.dn < V.dice.length) { const n0 = Math.floor(V.dn / 3); V.dn = Math.min(V.dice.length, V.dn + dt * 42); if (Math.floor(V.dn / 3) !== n0 && /\S/.test(V.dice[Math.floor(V.dn)] || '')) son('cloc2', {vol: 0.12, rate: 0.75 + Math.random() * 0.25}); }
      if (V.fase === 'revolver') pasoAlmas(dt); if (V.fase === 'sale' && V.ft > 1.05) a('carta'); if (V.fase === 'come' && V.ft > 1.1) { V.res = null; a('mesa'); }
    }
    function bucle(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; paso(dt); if (abierto !== yo) return; pintar(dt); raf = requestAnimationFrame(bucle); }

    // ---------- entrada y cierre ----------
    const en = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / (r.width || innerWidth), (e.clientY - r.top) * H / (r.height || innerHeight)]; }, busca = ([X, Y]) => zonas.findLast((q) => X >= q.X && X < q.X + q.w && Y >= q.Y && Y < q.Y + q.h);
    const apunta = (e) => { V.raton = en(e); if (e.pointerType !== 'touch') { const q = busca(V.raton); V.encima = q?.id || null; } V.teclado = false; };
    const abajo = (e) => { e.preventDefault?.(); V.raton = en(e); V.teclado = false; if (e.pointerType === 'touch') V.encima = null; const q = busca(V.raton); if (q) q.fn(); else if (V.dn < V.dice.length) V.dn = V.dice.length; };
    const tecla = (e) => {
      const k = e.key.toLowerCase(); if (k === 'escape') { e.preventDefault(); e.stopPropagation(); cerrar(); return; } e.stopPropagation(); if (e.type !== 'keydown' || e.repeat) return; const ok = k === 'enter' || k === ' ' || k === 'e'; if (ok || k.startsWith('arrow') || k === 'backspace') e.preventDefault(); V.teclado = true;
      if (V.fase === 'revolver') { const h = TECLA.findIndex((l) => l.includes(k)); if (h >= 0) golpear(h); return; }
      if (V.fase === 'carta') { if (ok && V.ft > 0.4) comer(); return; } if (V.fase !== 'mesa') return;
      const c = cols(), f = V.foco; if (k === 'arrowright' || k === 'd') V.foco = Math.min(ING.length - 1, f + 1); else if (k === 'arrowleft' || k === 'a') V.foco = Math.max(0, f - 1); else if (k === 'arrowdown' || k === 's') V.foco = f < 0 ? 0 : Math.min(ING.length - 1, f + c); else if (k === 'arrowup' || k === 'w') V.foco = Math.max(0, f - c); else if (k === 'backspace') sacar(V.olla.length - 1); else if (ok) { if (V.olla.length === HORNADA) empezar(); else if (f >= 0) echar(ING[f], lugarDe(ING[f])); }
    };
    cv.addEventListener('pointerdown', abajo); cv.addEventListener('pointermove', apunta); addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true); x.onclick = () => cerrar();
    function cerrar() {
      if (abierto !== yo) return; if (V.fase === 'revolver' && !V.enviado) { V.g = 0; mandar(); } // ya está en la olla: queda servido para cuando vuelvas
      abierto = null; cancelAnimationFrame(raf); removeEventListener('resize', medir); removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true); caja.remove(); d.alCerrar?.();
    }
    yo.cerrar = cerrar; yo.V = V; yo.toca = (id) => zonas.findLast((q) => q.id === id)?.fn(); yo.zonas = () => zonas.map((q) => q.id); yo.golpear = golpear; last = performance.now(); raf = requestAnimationFrame(bucle);
  }
  return {abrir, msg: (m) => abierto?.msg?.(m), abierto: () => !!abierto, cerrar: () => abierto?.cerrar(), prueba: () => abierto, precargar: traer};
}
