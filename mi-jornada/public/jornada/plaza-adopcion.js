// La adopción: la primera vez que entras te llevan a un claro de noche, alrededor de una fogata, donde esperan las
// once mascotas. Eliges una (tocándola en el claro o en su botón), le pones nombre y la sellas.
// El claro se dibuja en un lienzo chico (334×187) y se agranda sin suavizar; el panel es HTML (plaza-adopcion.css).
// Arte de prototipo: el jardín y la fogata salen de las hojas de CrossCode que el grupo pasó.
import {DE_REGALO as MASCOTAS, MASCOTA} from './plaza-mascotas.mjs?v=6';
import {_p} from './plaza-mascotas.js?v=13';

const W = 334, H = 187, CEL = _p.C, PIE = _p.PIE;
// Dónde vive cada una (los pies) y qué hace mientras nadie la elige. Todas alrededor de la fogata o de algo del claro.
// mira: de espaldas, mirando el fuego · duerme · pasea: va y viene entre a y b · flota · posada: en el techo del farol.
const SITIO = {
  pinguino: {x: 204, y: 150, hace: 'quieta'},            // a la izquierda del fuego, calentándose
  zorroOscuro: {x: 214, y: 174, hace: 'mira'},           // delante del fuego, de espaldas, mirándolo
  shiba: {x: 250, y: 172, hace: 'quieta'},               // delante del fuego, mirando a quien llega
  lobo: {x: 268, y: 148, hace: 'duerme'},                // enrollado al lado del fuego
  lagartija: {x: 166, y: 133, hace: 'quieta'},           // arriba de la piedra
  zorro: {x: 176, y: 183, hace: 'pasea', a: -20, b: 20}, // al pie de la piedra, de un lado a otro
  orbe: {x: 203, y: 86, hace: 'flota'},                  // entre el farolito y la fogata
  paraguas: {x: 278, y: 102, hace: 'quieta'},            // a la sombra del árbol grande
  robotcito: {x: 291, y: 131, hace: 'pasea', a: -6, b: 6, lento: true}, // al pie del farol de la derecha
  pajaroRojo: {x: 317, y: 68, hace: 'posada'},           // en el techo del farol de la derecha
  parca: {x: 290, y: 180, hace: 'flota'},                // junto al arbusto, en lo oscuro
};
const SALTO = [0, 0, 3, 7, 9, 7, 3, 0], APLASTE = [.82, .9, 1.12, 1.08, 1, 1.06, 1.12, .86];
const FUEGO = {x: 228, y: 140}, FAROLES = [[150, 62], [316, 93]];
const FRENTE = 2, LADO = 1, ESPALDA = 0;

const HTML = `
  <canvas class="claro-escena" width="${W}" height="${H}" aria-label="Un claro de noche con una fogata y once mascotas"></canvas>
  <section class="claro-panel" aria-live="polite">
    <canvas class="claro-estrellas"></canvas>
    <div class="claro-paso" data-paso="elegir">
      <p class="claro-cinta">Adopción</p>
      <p class="claro-sub">Una de ellas ya te eligió. Falta que tú la elijas.</p>
      <div class="claro-ficha">
        <div class="claro-burbuja" data-r="elegir"></div>
        <div class="claro-quien"><span class="claro-numero"></span><h2 class="claro-nombre" data-n="elegir"></h2></div>
      </div>
      <div class="claro-caja"><span class="claro-et">Carácter</span><p class="claro-tinta" data-t="caracter"></p></div>
      <div class="claro-caja"><span class="claro-et">Dato curioso</span><p class="claro-tinta" data-t="dato"></p></div>
      <div class="claro-sellos"></div>
      <button class="claro-boton" data-b="adoptar" type="button"><span>Adoptar</span></button>
      <p class="claro-pie">Tus mascotas: 0 de 1</p>
    </div>
    <div class="claro-paso" data-paso="nombre" hidden>
      <p class="claro-cinta">El pacto</p>
      <p class="claro-sub">Un nombre es para siempre. O hasta que lo cambie un administrador.</p>
      <div class="claro-burbuja claro-grande" data-r="nombre"></div>
      <label class="claro-et claro-suelta" for="claroPonNombre">¿Cómo se llamará?</label>
      <input class="claro-poner" id="claroPonNombre" maxlength="12" autocomplete="off" spellcheck="false">
      <button class="claro-boton" data-b="sellar" type="button"><span>Sellar</span></button>
      <button class="claro-boton claro-segundo" data-b="atras" type="button"><span>Mejor no, volver</span></button>
    </div>
    <div class="claro-paso" data-paso="listo" hidden>
      <p class="claro-cinta">Hecho</p>
      <div class="claro-burbuja claro-grande claro-fiesta" data-r="listo"></div>
      <h2 class="claro-nombre" data-n="listo"></h2>
      <p class="claro-tinta" data-t="listo"></p>
      <button class="claro-boton claro-segundo" data-b="salir" type="button"><span>Volver a la plaza</span></button>
    </div>
  </section>`;

const cargar = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
let hojas = null;
const traerHojas = () => (hojas ??= Promise.all([cargar('./plaza/adopcion-jardin.png?v=1'), cargar('./plaza/adopcion-fuego.png?v=1'), cargar('./plaza/mascotas.png?v=2')]));
function ponerEstilo() {
  if (document.getElementById('adopcionCss')) return;
  const l = document.createElement('link'); l.id = 'adopcionCss'; l.rel = 'stylesheet'; l.href = './plaza-adopcion.css?v=2'; document.head.append(l);
}

// Abre el claro. elegir(id, nombre) se llama al sellar (quien la abre guarda la elección); al salir se cierra solo.
export async function abrirAdopcion(elegir, {alCerrar} = {}) {
  if (typeof document === 'undefined' || document.getElementById('adopcion')) return;
  ponerEstilo();
  const [jardin, fuego, hoja] = await traerHojas();
  const raiz = document.createElement('div'); raiz.id = 'adopcion'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-label', 'Adopción');
  raiz.innerHTML = HTML; document.body.append(raiz);
  const $ = (s) => raiz.querySelector(s);
  const lienzo = $('.claro-escena'), ctx = lienzo.getContext('2d');
  const luz = Object.assign(document.createElement('canvas'), {width: W, height: H}), lctx = luz.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  let vivo = true;

  // Cada cuadro de la hoja va a su propio lienzo: así ningún dibujo agrandado toma pixeles del cuadro vecino.
  const CUADROS = {}, CAJA = {};
  for (const m of MASCOTAS) {
    const M = MASCOTA[m.id]; CUADROS[m.id] = []; CAJA[m.id] = [];
    for (let f = 0; f < 3; f++) {
      const fila = [], u = {x0: CEL, y0: CEL, x1: -1, y1: -1};
      for (let c = 0; c < M.n; c++) {
        const cv = Object.assign(document.createElement('canvas'), {width: CEL, height: CEL}), x = cv.getContext('2d');
        x.drawImage(hoja, c * CEL, (M.i * 3 + f) * CEL, CEL, CEL, 0, 0, CEL, CEL);
        const d = x.getImageData(0, 0, CEL, CEL).data;
        for (let p = 3; p < d.length; p += 4) if (d[p]) { const px = (p >> 2) % CEL, py = (p >> 2) / CEL | 0; u.x0 = Math.min(u.x0, px); u.x1 = Math.max(u.x1, px); u.y0 = Math.min(u.y0, py); u.y1 = Math.max(u.y1, py); }
        fila.push(cv);
      }
      CUADROS[m.id].push(fila); CAJA[m.id].push(u);
    }
  }

  // --- las mascotas del claro ---
  const bichos = MASCOTAS.map((m) => ({id: m.id, ...SITIO[m.id], dir: 1, fase: Math.random() * 6, dx: 0, dy: 0, salto: -1, aleteo: 0}));
  let elegida = 'shiba', sellada = false;
  const foco = {x: SITIO.shiba.x, y: SITIO.shiba.y - 14};
  const chispas = [], corazones = [], estrellitas = [];
  const luciernagas = Array.from({length: 16}, () => ({x: 120 + Math.random() * 214, y: 20 + Math.random() * 150, f: Math.random() * 9, v: .25 + Math.random() * .4}));

  function cuadro(b, t) {
    const M = MASCOTA[b.id], largo = M.n >= 8, quieto = largo ? Math.floor(t * 4.5 + b.fase) % 4 : 0;
    const anda = largo ? 4 + (Math.floor(t * 9) % 4) : Math.floor(t * (b.lento ? 6 : 9)) % M.n;
    if (b.id === elegida) return [FRENTE, b.id === 'pajaroRojo' && b.aleteo > 0 ? Math.floor(t * 12) % M.n : quieto, false];
    switch (b.hace) {
      case 'mira': return [ESPALDA, quieto, false];
      case 'duerme': return [FRENTE, 0, false];
      case 'pasea': return [LADO, b.anda ? anda : quieto, b.dir < 0];
      case 'posada': return [FRENTE, b.aleteo > 0 ? Math.floor(t * 12) % M.n : 0, false];
      case 'flota': return [FRENTE, largo ? quieto : Math.floor(t * 6) % M.n, false];
      default: return [FRENTE, quieto, false];
    }
  }
  function mover(b, t, dt) {
    const suave = Math.min(1, dt * 3);
    if (b.aleteo > 0) b.aleteo -= dt; else if (b.hace === 'posada' && Math.random() < dt * .35) b.aleteo = .7;
    if (b.id === elegida) { // la elegida se queda donde está y te mira
      b.anda = false;
      if (b.salto < 0 && Math.sin(t * 2.2 + b.fase) > .985) b.salto = 0;
      if (b.hace === 'flota') b.dy += (Math.sin(t * 1.6 + b.fase) * 2 - 1 - b.dy) * suave;
    } else if (b.hace === 'pasea') { // camina hasta un extremo, descansa y vuelve
      b.espera = (b.espera ?? 0) - dt;
      if (b.espera > 0) b.anda = false;
      else {
        const meta = b.dir > 0 ? b.b : b.a, v = b.lento ? 6 : 16;
        b.anda = true; b.dx += Math.sign(meta - b.dx) * Math.min(Math.abs(meta - b.dx), v * dt);
        if (Math.abs(meta - b.dx) < .1) { b.dir = -b.dir; b.espera = 1 + Math.random() * 2.5; }
      }
    } else if (b.hace === 'flota') b.dy += (Math.sin(t * 1.6 + b.fase) * 2 - 1 - b.dy) * suave;
    if (b.salto >= 0) { b.salto += dt * 16; if (b.salto >= SALTO.length) b.salto = -1; }
  }
  function dibujarBicho(b, t) {
    const [f, col, espejo] = cuadro(b, t), k = b.salto >= 0 ? Math.floor(b.salto) : -1;
    const alto = k >= 0 ? SALTO[k] : 0, ap = k >= 0 ? APLASTE[k] : (b.hace === 'duerme' && b.id !== elegida ? 1 + Math.sin(t * 2) * .03 : 1);
    const x = Math.round(b.x + b.dx), y = Math.round(b.y + b.dy), pie = PIE[b.id], c = CAJA[b.id][f];
    const suelo = Math.round(b.y + (b.hace === 'flota' ? 3 : 0));
    ctx.fillStyle = 'rgba(0,0,0,.34)'; ctx.beginPath(); ctx.ellipse(x, suelo, Math.max(4, (c.x1 - c.x0) / 2.6 - alto * .3), 2.5, 0, 0, 7); ctx.fill();
    if (b.id === elegida) { // anillo dorado en el suelo
      const r = 12 + Math.sin(t * 4) * 1.2;
      ctx.strokeStyle = `rgba(255,212,90,${.75 + Math.sin(t * 4) * .2})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, suelo, r, r * .36, 0, 0, 7); ctx.stroke();
    }
    const w = Math.round(CEL * (2 - ap)), h = Math.round(CEL * ap);
    ctx.save(); ctx.translate(x, y - alto + (CEL - pie));
    if (espejo) ctx.scale(-1, 1);
    ctx.drawImage(CUADROS[b.id][f][col], -Math.round(w / 2), -h, w, h);
    ctx.restore();
    const cx0 = espejo ? CEL - 1 - c.x1 : c.x0, cx1 = espejo ? CEL - 1 - c.x0 : c.x1;
    b.caja = {x: x - CEL / 2 + cx0 - 3, y: y - pie + c.y0 - alto - 3, w: cx1 - cx0 + 7, h: c.y1 - c.y0 + 7};
  }
  const brillo = (c, x, y, r, color) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const corazon = (x, y) => { ctx.fillRect(x - 2, y - 1, 2, 2); ctx.fillRect(x + 1, y - 1, 2, 2); ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x - 1, y + 1, 3, 1); ctx.fillRect(x, y + 2, 1, 1); };
  const estrella = (x, y, r) => { ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1); if (r > 1) ctx.fillRect(x - 1, y - 1, 3, 3); };

  let antes = performance.now();
  function pintar(ahora) {
    if (!vivo) return;
    const dt = Math.min(.05, (ahora - antes) / 1000), t = ahora / 1000; antes = ahora;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(jardin, 0, 0);
    const sel = bichos.find((b) => b.id === elegida) ?? bichos[0];
    foco.x += (sel.x + sel.dx - foco.x) * Math.min(1, dt * 5); foco.y += (sel.y + sel.dy - 12 - foco.y) * Math.min(1, dt * 5);
    const fc = Math.floor(t * 10) % 6; ctx.drawImage(fuego, fc * 40, 0, 40, 47, FUEGO.x - 20, FUEGO.y - 47, 40, 47);
    for (const b of bichos) mover(b, t, dt);
    [...bichos].sort((a, b) => a.y - b.y).forEach((b) => dibujarBicho(b, t));
    // la noche: todo oscuro menos donde hay luz
    const titila = 1 + Math.sin(t * 13) * .05 + Math.sin(t * 7.3) * .04;
    lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, W, H);
    lctx.fillStyle = 'rgba(7,6,28,.64)'; lctx.fillRect(0, 0, W, H);
    lctx.globalCompositeOperation = 'destination-out';
    brillo(lctx, FUEGO.x, FUEGO.y - 12, 78 * titila, 'rgba(0,0,0,1)');
    for (const [x, y] of FAROLES) brillo(lctx, x, y, 36, 'rgba(0,0,0,.85)');
    brillo(lctx, foco.x, foco.y, 28, 'rgba(0,0,0,.9)');
    ctx.drawImage(luz, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    brillo(ctx, FUEGO.x, FUEGO.y - 14, 46 * titila, 'rgba(255,120,40,.20)');
    for (const [x, y] of FAROLES) brillo(ctx, x, y, 18, 'rgba(255,190,90,.22)');
    brillo(ctx, foco.x, foco.y, 24, 'rgba(150,120,255,.12)');
    for (const l of luciernagas) {
      l.x += Math.sin(t * .7 + l.f) * .25; l.y += Math.cos(t * .5 + l.f) * .15 - .03 * l.v;
      if (l.y < 8) l.y = 170; if (l.x < 110) l.x = W; if (l.x > W) l.x = 110;
      const a = Math.max(0, Math.sin(t * 2 * l.v + l.f));
      ctx.fillStyle = `rgba(200,255,140,${a * .9})`; ctx.fillRect(Math.round(l.x), Math.round(l.y), 1, 1);
      brillo(ctx, l.x, l.y, 4, `rgba(170,255,120,${a * .25})`);
    }
    if (Math.random() < .35) chispas.push({x: FUEGO.x + (Math.random() - .5) * 10, y: FUEGO.y - 22, vx: (Math.random() - .5) * 8, vy: -14 - Math.random() * 16, v: 1});
    for (let i = chispas.length; i--;) {
      const c = chispas[i]; c.x += (c.vx + (c.oro ? 0 : Math.sin(t * 3 + i) * 6)) * dt; c.y += c.vy * dt; if (c.oro) c.vy += 30 * dt; c.v -= dt * (c.oro ? .9 : .55);
      if (c.v <= 0) { chispas.splice(i, 1); continue; }
      ctx.fillStyle = c.oro ? `rgba(255,230,150,${c.v})` : `rgba(255,${120 + c.v * 80 | 0},50,${c.v})`; ctx.fillRect(Math.round(c.x), Math.round(c.y), 1, 1);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (let i = estrellitas.length; i--;) {
      const e = estrellitas[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= .9; e.vy *= .9; e.v -= dt * 1.6;
      if (e.v <= 0) { estrellitas.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(255,236,150,${Math.min(1, e.v * 1.5)})`; estrella(Math.round(e.x), Math.round(e.y), e.v > .5 ? 2 : 1);
    }
    const lobo = bichos.find((b) => b.id === 'lobo');
    if (elegida !== 'lobo') for (let i = 0; i < 3; i++) {
      const p = (t * .5 + i / 3) % 1; ctx.fillStyle = `rgba(210,220,255,${Math.sin(p * Math.PI) * .9})`;
      ctx.font = `${6 + p * 4 | 0}px Adoquin, monospace`; ctx.fillText('z', lobo.x + 7 + p * 9, lobo.y - 22 - p * 14);
    }
    for (let i = corazones.length; i--;) {
      const c = corazones[i]; c.y -= 14 * dt; c.v -= dt * .8; if (c.v <= 0) { corazones.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(255,120,160,${c.v})`; corazon(Math.round(c.x + Math.sin(c.v * 6) * 2), Math.round(c.y));
    }
    requestAnimationFrame(pintar);
  }
  requestAnimationFrame(pintar);

  // --- encuadre: el claro llena la pantalla, pero las mascotas quedan a la vista y no debajo del panel ---
  const movil = () => innerWidth / innerHeight <= 1;
  function encuadrar() {
    const vw = innerWidth, vh = innerHeight, m = movil();
    let s, cx, cy;
    if (m) { s = Math.max(vw / W, Math.min(vw / 190, vh * .44 / H)); cx = vw / 2; cy = H * s / 2; }
    else { s = Math.max(vw / W, vh / H); cx = vw * .66; cy = vh / 2; }
    const ancho = W * s, altoL = H * s;
    const left = Math.min(0, Math.max(vw - ancho, cx - 238 * s));
    const top = m ? 0 : Math.min(0, Math.max(vh - altoL, cy - 112 * s));
    Object.assign(lienzo.style, {width: ancho + 'px', height: altoL + 'px', left: left + 'px', top: top + 'px'});
  }
  addEventListener('resize', encuadrar); encuadrar();

  // --- tocar una mascota en el claro ---
  const aLienzo = (ev) => { const r = lienzo.getBoundingClientRect(); return {x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height}; };
  const tocada = (p) => bichos.filter((b) => b.caja && p.x >= b.caja.x && p.x <= b.caja.x + b.caja.w && p.y >= b.caja.y && p.y <= b.caja.y + b.caja.h).sort((a, b) => b.y - a.y)[0];
  lienzo.addEventListener('pointerdown', (ev) => { if (sellada) return; const b = tocada(aLienzo(ev)); if (b) elegir2(b.id); });
  lienzo.addEventListener('pointermove', (ev) => { lienzo.style.cursor = tocada(aLienzo(ev)) ? 'pointer' : 'default'; });

  // --- retratos del panel: la mascota de frente, recortada justo ---
  function retrato(id, maximo, enteros) {
    const c = CAJA[id][FRENTE], w = c.x1 - c.x0 + 1, h = c.y1 - c.y0 + 1;
    const cv = Object.assign(document.createElement('canvas'), {width: w, height: h});
    let k = maximo / Math.max(w, h); if (enteros && k >= 1) k = Math.floor(k);
    cv.style.width = Math.round(w * k) + 'px'; cv.style.height = Math.round(h * k) + 'px';
    cv.dataset.id = id; dibujarRetrato(cv, 0); return cv;
  }
  function dibujarRetrato(cv, col) {
    const id = cv.dataset.id, c = CAJA[id][FRENTE], x = cv.getContext('2d');
    x.clearRect(0, 0, cv.width, cv.height); x.drawImage(CUADROS[id][FRENTE][col], -c.x0, -c.y0);
  }
  const retratosVivos = new Set();
  const reloj = setInterval(() => {
    const t = performance.now() / 1000;
    for (const cv of retratosVivos) { if (!cv.isConnected) { retratosVivos.delete(cv); continue; } const n = MASCOTA[cv.dataset.id].n; dibujarRetrato(cv, n >= 8 ? Math.floor(t * 4.5) % 4 : Math.floor(t * 6) % n); }
  }, 110);
  function ponerRetrato(caja, id, maximo) {
    const cv = retrato(id, maximo, true); caja.replaceChildren(cv); retratosVivos.add(cv);
    caja.classList.remove('claro-pop'); void caja.offsetWidth; caja.classList.add('claro-pop');
  }

  const sellos = $('.claro-sellos');
  for (const m of MASCOTAS) {
    const b = document.createElement('button'); b.className = 'claro-sello'; b.type = 'button'; b.dataset.id = m.id; b.title = m.nombre; b.setAttribute('aria-label', m.nombre);
    const cv = retrato(m.id, 40, false); retratosVivos.add(cv); b.append(cv);
    b.onclick = () => elegir2(m.id); sellos.append(b);
  }
  const escribirNombre = (el, texto) => el.replaceChildren(...[...texto].map((ch, i) => Object.assign(document.createElement('b'), {textContent: ch === ' ' ? ' ' : ch, style: `animation-delay:${i * 55}ms`})));
  const entintar = (el, texto, desde = 0) => el.replaceChildren(...texto.split(' ').flatMap((p, i) => [Object.assign(document.createElement('span'), {textContent: p, style: `animation-delay:${desde + i * 60}ms`}), ' ']));
  function lluvia(b, n, fuerza) {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * .4, v = fuerza * (.6 + Math.random() * .6); estrellitas.push({x: b.x + b.dx, y: b.y + b.dy - 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, v: 1}); }
  }
  function elegir2(id) {
    if (sellada) return;
    const nueva = id !== elegida; elegida = id;
    for (const s of sellos.children) s.classList.toggle('claro-sel', s.dataset.id === id);
    ponerRetrato($('[data-r=elegir]'), id, movil() ? 54 : 72);
    $('.claro-numero').textContent = 'N.º ' + String(MASCOTA[id].i + 1).padStart(2, '0');
    escribirNombre($('[data-n=elegir]'), MASCOTA[id].nombre);
    entintar($('[data-t=caracter]'), MASCOTA[id].caracter, 150); entintar($('[data-t=dato]'), MASCOTA[id].dato, 400);
    const b = bichos.find((x) => x.id === id); b.salto = 0; b.anda = false;
    if (nueva) { lluvia(b, 8, 40); for (let i = 0; i < 3; i++) corazones.push({x: b.x + b.dx + (i - 1) * 6, y: b.y + b.dy - 30 - i * 3, v: 1 - i * .15}); }
  }
  elegida = null; elegir2('shiba');

  const ir = (p) => { for (const el of raiz.querySelectorAll('.claro-paso')) el.hidden = el.dataset.paso !== p; $('.claro-panel').scrollTop = 0; };
  const boton = (n) => $(`[data-b=${n}]`);
  function apretar(btn, luego) {
    btn.classList.add('claro-apretado'); fiesta(16);
    setTimeout(() => btn.classList.remove('claro-apretado'), 140); setTimeout(luego, 300);
  }
  const poner = $('.claro-poner');
  boton('adoptar').onclick = () => apretar(boton('adoptar'), () => {
    ir('nombre'); ponerRetrato($('[data-r=nombre]'), elegida, movil() ? 66 : 84);
    poner.value = MASCOTA[elegida].nombre; if (!movil()) { poner.focus(); poner.select(); }
  });
  boton('atras').onclick = () => apretar(boton('atras'), () => ir('elegir'));
  const sellar = () => { if (sellada) return; apretar(boton('sellar'), () => {
    const nombre = (poner.value.trim() || MASCOTA[elegida].nombre).slice(0, 12);
    sellada = true; ir('listo'); ponerRetrato($('[data-r=listo]'), elegida, movil() ? 66 : 84);
    escribirNombre($('[data-n=listo]'), nombre);
    entintar($('[data-t=listo]'), `Desde hoy te sigue a todas partes. ${MASCOTA[elegida].frase}`, 350);
    const b = bichos.find((x) => x.id === elegida); b.salto = 0;
    lluvia(b, 18, 70);
    for (let i = 0; i < 40; i++) { const a = Math.random() * 7, v = 10 + Math.random() * 30; chispas.push({x: b.x + b.dx, y: b.y + b.dy - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, v: 1, oro: true}); }
    for (let i = 0; i < 6; i++) corazones.push({x: b.x + b.dx + (Math.random() - .5) * 20, y: b.y + b.dy - 28 - Math.random() * 10, v: 1});
    fiesta(50);
    try { elegir?.(elegida, nombre); } catch (e) { console.error(e); }
  }); };
  boton('sellar').onclick = sellar;
  poner.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') sellar(); });
  poner.addEventListener('keyup', (e) => e.stopPropagation());
  boton('salir').onclick = () => apretar(boton('salir'), cerrar);

  // --- estrellitas que suben por el panel ---
  const panel = $('.claro-panel'), lie = $('.claro-estrellas'), lc = lie.getContext('2d'), polvo = [];
  const medir = () => { lie.width = Math.max(1, panel.clientWidth / 3 | 0); lie.height = Math.max(1, panel.clientHeight / 3 | 0); };
  const mide = new ResizeObserver(medir); mide.observe(panel); medir();
  function fiesta(n) { for (let i = 0; i < n; i++) polvo.push(nuevoPolvo(true)); }
  function nuevoPolvo(arriba) {
    return {x: Math.random() * lie.width, y: arriba ? lie.height * (.3 + Math.random() * .7) : lie.height + 2, vy: 3 + Math.random() * 6, f: Math.random() * 9, v: 1, oro: Math.random() < .45, grande: Math.random() < .25};
  }
  let antesP = performance.now();
  (function polvear(ahora) {
    if (!vivo) return;
    const dt = Math.min(.05, (ahora - antesP) / 1000); antesP = ahora;
    if (polvo.length < 18 && Math.random() < .15) polvo.push(nuevoPolvo(false));
    lc.clearRect(0, 0, lie.width, lie.height);
    for (let i = polvo.length; i--;) {
      const p = polvo[i]; p.y -= p.vy * dt; p.x += Math.sin(ahora / 700 + p.f) * dt * 3; p.v -= dt * .14;
      if (p.v <= 0 || p.y < -3) { polvo.splice(i, 1); continue; }
      const a = p.v * (.5 + .5 * Math.sin(ahora / 260 + p.f)), x = Math.round(p.x), y = Math.round(p.y);
      lc.fillStyle = p.oro ? `rgba(255,214,110,${a})` : `rgba(190,170,255,${a})`;
      lc.fillRect(x, y, 1, 1); if (p.grande && a > .5) { lc.fillRect(x - 1, y, 3, 1); lc.fillRect(x, y - 1, 1, 3); }
    }
    requestAnimationFrame(polvear);
  })(antesP);

  function cerrar() {
    raiz.classList.add('claro-se-va');
    setTimeout(() => { vivo = false; clearInterval(reloj); mide.disconnect(); removeEventListener('resize', encuadrar); raiz.remove(); alCerrar?.(); }, 450);
  }
}

export const _p2 = {SITIO, W, H, FUEGO, FAROLES};
