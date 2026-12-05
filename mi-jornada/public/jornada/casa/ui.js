// Kit de interfaz pixel de la casa. Cada caja (globo de diálogo, botones, bandeja, letreros) se pinta
// pixel por pixel en un canvas chico y se agranda sin suavizar, con un mismo tamaño de pixel para toda la interfaz (--u).
// Guía de sensación, no de aspecto: las interfaces de Nintendo (Animal Crossing, Pokopia). Formas blandas y redondas,
// crema y café en vez de blanco y negro, un labio abajo y una sombra corta que las hace flotar, y rebotes al abrir.
'use strict';
window.PX = (() => {
  const C = {
    tinta: '#4a3226', crema: '#fff7e2', crema2: '#f6e8c8', labio: '#ecd6aa', luz: '#ffffff', sombra: 'rgba(58,36,26,.3)',
    hueco: '#f2e2bf', huecoD: '#dcc394', huecoL: '#fffaea', huecoB: '#b99467',
    // tonos de los botones: [claro, medio, oscuro]
    oro: ['#ffe48f', '#f7c548', '#d6962a'], durazno: ['#ffd6c6', '#ffac92', '#de7a64'], menta: ['#d2f4df', '#94d9b3', '#5aa985'],
    lila: ['#e6defd', '#bdaaf0', '#8b77cf'], cielo: ['#d8f1fb', '#9dd5ee', '#5aa9cf'],
    naranjo: '#f08a3c', rojo: '#e2603c', verde: '#7cc45a', verdeD: '#4f9a3a',
  };
  let U = 3;
  function medir() {
    U = Math.max(2, Math.min(5, Math.round(Math.min(innerHeight / 137, innerWidth / 300))));
    document.documentElement.style.setProperty('--u', U + 'px');
    return U;
  }
  medir();

  // ---------------------------------------------------------------- colores a bytes (con transparencia)
  const cache = new Map();
  function rgba(c) {
    if (cache.has(c)) return cache.get(c);
    const g = document.createElement('canvas').getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 1, 1);
    const d = [...g.getImageData(0, 0, 1, 1).data]; cache.set(c, d); return d;
  }

  // ---------------------------------------------------------------- forma redondeada (con punta opcional hacia arriba)
  // w x h pixeles de interfaz, radio r. cola = {x, alto, ancho}: una punta sobre el borde de arriba, centrada en x.
  function forma(w, h, r, cola) {
    const top = cola ? cola.alto : 0, H = top + h, M = new Uint8Array(w * H);
    r = Math.min(r, h / 2, w / 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = Math.max(r - (x + 0.5), x + 0.5 - (w - r), 0), dy = Math.max(r - (y + 0.5), y + 0.5 - (h - r), 0);
      if (dx * dx + dy * dy <= r * r) M[(y + top) * w + x] = 1;
    }
    if (cola) for (let k = 0; k < cola.alto + 1; k++) {
      const media = (cola.ancho / 2) * (1 - k / (cola.alto + 0.6));
      for (let x = Math.round(cola.x - media); x <= Math.round(cola.x + media); x++) if (x >= 0 && x < w && top - 1 - k + 1 >= 0) M[(top - k) * w + x] = 1;
    }
    return {M, H, top};
  }

  // ---------------------------------------------------------------- caja pintada
  // o: r (radio), relleno, rellenoL (mitad de arriba, opcional), labio, borde, luz (fila clara arriba), alzado (alto de la
  // sombra: 0 = sin sombra), hueco (caja hundida: sombra adentro arriba y luz abajo), patron (puntitos de papel), cola.
  function pintar(cv, w, h, o = {}) {
    const {M, H, top} = forma(w, h, o.r ?? 6, o.cola);
    const S = o.alzado ?? 2;
    cv.width = w; cv.height = H + S;
    const g = cv.getContext('2d'), img = g.createImageData(w, H + S), d = img.data;
    const en = (x, y) => x >= 0 && y >= 0 && x < w && y < H && M[y * w + x] === 1;
    const poner = (x, y, c) => { const [r0, g0, b0, a0] = rgba(c), i = (y * w + x) * 4; d[i] = r0; d[i + 1] = g0; d[i + 2] = b0; d[i + 3] = a0; };
    const mitad = top + Math.round(h * (o.corte ?? 0.46));
    for (let y = 0; y < H + S; y++) for (let x = 0; x < w; x++) {
      if (!en(x, y)) { if (S && (en(x, y - 1) || (S > 1 && en(x, y - 2)))) poner(x, y, o.sombra || C.sombra); continue; }
      if (!en(x - 1, y) || !en(x + 1, y) || !en(x, y - 1) || !en(x, y + 1)) { poner(x, y, o.borde || C.tinta); continue; }
      let c = o.rellenoL && y < mitad ? o.rellenoL : (o.relleno || C.crema);
      if (o.patron && (x + (y >> 2) * 2) % 4 === 0 && y % 4 === 1) c = o.patron;
      if (o.hueco) {
        if (!en(x, y - 2)) c = o.huecoD || C.huecoD;
        else if (!en(x, y + 2)) c = o.huecoL || C.huecoL;
      } else {
        if (o.labio && (!en(x, y + 2) || (o.labioAlto !== 1 && !en(x, y + 3)))) c = o.labio;
        else if (o.luz && !en(x, y - 2)) c = o.luz;
      }
      poner(x, y, c);
    }
    g.putImageData(img, 0, 0);
    return {w, H: H + S, top};
  }

  // ---------------------------------------------------------------- íconos (filas de letras; '.' transparente)
  const P = {
    k: C.tinta, w: '#fffaf0',
    r: '#f59a83', R: '#d06a56', p: '#ffc4b2', y: '#b07a4c', Y: '#7f5232',
    m: '#9fe0bc', M: '#5aa985', n: '#d8f6e5',
    t: '#e0605a', c: '#fff1d6', d: '#a8714a',
    o: '#f05a3c', g: C.verde, G: C.verdeD, a: '#ffe48f', A: '#f2b33d', s: '#fff6c8',
  };
  const ICONOS = {
    catalogo: [
      '............', '...kkkkkk...', '..krrwwrrk..', '..krwrrrrk..', 'kkkrrrrrrkkk', 'kwwkrrrrkwwk',
      'krrkkkkkkrrk', 'krrkppppkrrk', 'kRRkppppkRRk', 'kkkkkkkkkkkk', '.kyk....kyk.', '.kkk....kkk.',
    ],
    rodillo: [
      '............', '..kkkkkkkk..', '.knnmmmmmmk.', '.knmmmmmmMk.', '.kMMMMMMMMk.', '..kkkkkkkk..',
      '.....kk.....', '.....kk.....', '....kyyk....', '....kyYk....', '....kyYk....', '....kkkk....',
    ],
    casa: [
      '.....kk.....', '....kttk....', '...kttttk...', '..kttttttk..', '.kttttttttk.', 'kkkkkkkkkkkk',
      '.kcccccccck.', '.kcccccccck.', '.kcccddccck.', '.kcccddccck.', '.kcccddccck.', '.kkkkkkkkkk.',
    ],
    exclama: [
      '.kkkkkkkk.', 'kwwwwwwwwk', 'kwwwoowwwk', 'kwwwoowwwk', 'kwwwoowwwk', 'kwwwoowwwk',
      'kwwwwwwwwk', 'kwwwoowwwk', 'kwwwwwwwwk', '.kkkkkkkk.', '...kwk....', '....k.....',
    ],
    flecha: ['kkkkkkkkk', 'koooooook', '.koooook.', '..koook..', '...kok...', '....k....'],
    puntero: ['k......', 'kok....', 'koook..', 'kooooko', 'koook..', 'kok....', 'k......'],
    check: ['..kkkk..', '.kggggk.', 'kggggwgk', 'kgggwggk', 'kwgwgggk', 'kgwggggk', '.kggggk.', '..kkkk..'],
  };
  // luna y sol: formas por fórmula, con contorno automático
  function porFormula(w, h, f) {
    const filas = [];
    for (let y = 0; y < h; y++) { let s = ''; for (let x = 0; x < w; x++) s += f(x + 0.5, y + 0.5) || '.'; filas.push(s); }
    return contornear(filas);
  }
  function contornear(filas) {
    const h = filas.length, w = filas[0].length, lleno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && filas[y][x] !== '.';
    return filas.map((f, y) => [...f].map((c, x) => c !== '.' ? c : [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => lleno(x + a, y + b)) ? 'k' : '.').join(''));
  }
  ICONOS.luna = porFormula(12, 12, (x, y) => {
    const a = Math.hypot(x - 5.6, y - 6.2) < 4.6, b = Math.hypot(x - 7.9, y - 4.6) < 3.7;
    if (a && !b) return Math.hypot(x - 4.2, y - 4.8) < 1.6 ? 's' : 'a';
    if (Math.abs(x - 9.5) + Math.abs(y - 9.5) < 1.2) return 'a';
    return null;
  });
  ICONOS.charla = ['............', '..kkkkkkkk..', '.kwwwwwwwwk.', 'kwwwwwwwwwwk', 'kwwYwwYwwYwk', 'kwwwwwwwwwwk',
    '.kwwwwwwwwk.', '..kkwkkkkk..', '...kwk......', '...kk.......', '............', '............'];
  ICONOS.sol = porFormula(12, 12, (x, y) => {
    const r = Math.hypot(x - 6, y - 6), ang = Math.atan2(y - 6, x - 6);
    if (r < 2.9) return r < 1.3 && x < 6 && y < 6 ? 's' : 'a';
    if (r < 4.9 && r > 3.9 && Math.abs(Math.sin(ang * 4)) < 0.38) return 'A';
    return null;
  });
  // íconos de decorar: flecha curva, visto, cruz, mochila, tienda, moneda y brillo
  const seg = (x, y, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); return Math.hypot(x - ax - t * vx, y - ay - t * vy); };
  ICONOS.girar = porFormula(12, 12, (x, y) => {
    const dx = x - 5, dy = y - 6.2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (r > 3.0 && r < 4.4 && !(a > 0.05 && a < 2.4)) return 'w';
    if (y > 6.0 && y < 10.2 && Math.abs(x - 8.7) < (10.2 - y) * 0.62) return 'w';
    return null;
  });
  ICONOS.listo = porFormula(12, 12, (x, y) => Math.min(seg(x, y, 2.6, 6.4, 5, 8.8), seg(x, y, 5, 8.8, 9.4, 3.4)) < 1.2 ? 'w' : null);
  ICONOS.cerrar = porFormula(12, 12, (x, y) => Math.min(seg(x, y, 3.2, 3.2, 8.8, 8.8), seg(x, y, 8.8, 3.2, 3.2, 8.8)) < 1.15 ? 'w' : null);
  ICONOS.tienda = [
    '............', '.kkkkkkkkkk.', 'kttccttccttk', 'kttccttccttk', 'kkkkkkkkkkkk', '.kcccccccck.',
    '.kcaaackkck.', '.kcasAkdkck.', '.kcaAAkdkck.', '.kckkkkdkck.', 'kkkkkkkkkkkk', '............',
  ];
  ICONOS.moneda = ['..kkk..', '.kaaak.', 'kasaaAk', 'kaaaaAk', 'kaaaAAk', '.kAAAk.', '..kkk..'];
  ICONOS.brillo = ['....o....', '...oao...', '...oao...', '.ooasaoo.', 'oassssaao', '.ooasaoo.', '...oao...', '...oao...', '....o....'];
  ICONOS.mochila = porFormula(12, 12, (x, y) => {
    const cuerpo = x > 2.2 && x < 9.8 && y > 3.8 && y < 10.6 && !((x < 3 || x > 9) && (y < 4.6 || y > 9.8));
    if (!cuerpo) return y > 1.8 && y < 3.8 && ((x > 4 && x < 5) || (x > 7 && x < 8) || (y < 2.8 && x > 4 && x < 8)) ? 'Y' : null;
    if (y < 6.8) return Math.abs(x - 6) < 1 && y > 5.6 ? 'a' : 'Y';
    return x > 4 && x < 8 && y > 7.8 && y < 9.6 ? 'Y' : 'y';
  });
  ICONOS.corazon = ['.kk...kk.', 'krrk.krrk', 'krwrkrrrk', 'krrrrrrRk', '.krrrrRk.', '..krrRk..', '...kRk...', '....k....'];
  ICONOS.gente = ['..kkk..', '.kpppk.', '.kpppk.', '..kkk..', '.kmmmk.', 'kmmmmmk', 'kmmmmMk', 'kkkkkkk'];
  ICONOS.candado = ['..kkkk..', '.k.kk.k.', '.k.kk.k.', 'kkkkkkkk', 'kaaaaaak', 'kasaAaak', 'kaaAAaak', 'kaaaaaAk', 'kkkkkkkk'];
  ICONOS.casas = (() => {                                       // dos casitas: la de adelante tapa a la de atrás
    const front = (x, y) => (y > 3.5 && y < 7 && Math.abs(x - 4) < (y - 3) + 0.5) || (y >= 7 && y < 10.5 && x > 1.2 && x < 6.8);
    const back = (x, y) => (y > 0.5 && y < 4.5 && Math.abs(x - 9) < (y - 0.5) * 0.9 + 0.3) || (y >= 4.5 && y < 9 && x > 6.5 && x < 11.5);
    return porFormula(12, 12, (x, y) => {
      if (front(x, y)) return y < 7 ? 't' : x > 3 && x < 5 && y > 8.2 ? 'd' : 'c';
      if (back(x, y)) return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => front(x + a, y + b)) ? 'k' : y < 4.5 ? 'r' : 'p';
      return null;
    });
  })();
  function icono(g, nombre, ox, oy, pal = P) {
    const filas = Array.isArray(nombre) ? nombre : ICONOS[nombre]; if (!filas) return;
    filas.forEach((f, y) => [...f].forEach((c, x) => { if (c !== '.' && pal[c]) { g.fillStyle = pal[c]; g.fillRect(ox + x, oy + y, 1, 1); } }));
  }

  // ---------------------------------------------------------------- fondo de un elemento (se vuelve a pintar al cambiar de tamaño)
  function fondo(el, opciones) {
    let cv = el.querySelector(':scope > canvas.pxfondo');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'pxfondo'; el.prepend(cv); }
    const pinta = () => {
      if (!el.offsetWidth) return;
      const o = typeof opciones === 'function' ? opciones(el) : opciones;
      const w = Math.max(8, Math.round(el.offsetWidth / U)), h = Math.max(8, Math.round(el.offsetHeight / U));
      const r = pintar(cv, w, h, o);
      cv.style.width = r.w * U + 'px'; cv.style.height = r.H * U + 'px'; cv.style.top = -(r.top * U) + 'px';
    };
    new ResizeObserver(pinta).observe(el); pinta();
    el.__pintar = pinta;
    return pinta;
  }

  // ---------------------------------------------------------------- botones de app (cuadro redondeado con ícono y nombre)
  function app(btn) {
    const cv = btn.querySelector('canvas'), tmp = document.createElement('canvas');
    const dibujar = () => {
      const tono = C[btn.dataset.tono] || C.oro, abajo = btn.classList.contains('abajo');
      pintar(tmp, 20, 20, {r: 7, relleno: tono[1], rellenoL: tono[0], labio: tono[2], borde: C.tinta, alzado: abajo ? 1 : 2});
      const tg = tmp.getContext('2d');
      tg.fillStyle = 'rgba(255,255,255,.85)'; tg.fillRect(4, 2, 3, 1); tg.fillRect(3, 3, 1, 1);      // brillo
      const f = ICONOS[btn.dataset.icono]; if (f) icono(tg, f, Math.round((20 - f[0].length) / 2), Math.floor((19 - f.length) / 2));
      cv.width = 20; cv.height = 22; const g = cv.getContext('2d'); g.clearRect(0, 0, 20, 22); g.drawImage(tmp, 0, abajo ? 1 : 0);
    };
    btn.addEventListener('pointerdown', () => { btn.classList.add('abajo'); dibujar(); window.SONIDO?.toque(); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, () => { if (btn.classList.contains('abajo')) { btn.classList.remove('abajo'); dibujar(); } });
    btn.__dibujar = dibujar; dibujar();
  }
  function rotular(btn, texto, icono, tono) {
    const s = btn.querySelector('span'); if (s) s.textContent = texto;
    btn.setAttribute('aria-label', texto);
    if (icono) btn.dataset.icono = icono; if (tono) btn.dataset.tono = tono;
    btn.__dibujar?.();
  }

  // ---------------------------------------------------------------- botón redondo de acción (teléfono)
  function accion(cv, filas, pal, apagado) {
    const tmp = document.createElement('canvas');
    pintar(tmp, 28, 28, {r: 14, relleno: C.oro[1], rellenoL: C.oro[0], labio: C.oro[2], borde: C.tinta, alzado: 2, corte: 0.5});
    const g = tmp.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(8, 3, 4, 1); g.fillRect(6, 4, 2, 1);
    if (filas) { const fw = filas[0].length, fh = filas.length; icono(g, filas, Math.round((28 - fw) / 2), Math.round((27 - fh) / 2), {...P, ...pal, k: C.tinta}); }
    cv.width = 28; cv.height = 30; const cg = cv.getContext('2d'); cg.clearRect(0, 0, 28, 30); cg.drawImage(tmp, 0, 0);
  }

  // ---------------------------------------------------------------- ranura de la bandeja (hundida) con una muestra adentro
  function ranura(cv, muestra, elegido) {
    pintar(cv, 24, 24, {r: 6, relleno: C.hueco, hueco: true, borde: elegido ? C.oro[2] : C.huecoB, alzado: 0});
    const g = cv.getContext('2d');
    // la muestra (16 x 16) con esquinas redondeadas y su propio contorno
    const m = document.createElement('canvas'); m.width = m.height = 16; muestra(m.getContext('2d'));
    const md = m.getContext('2d').getImageData(0, 0, 16, 16).data, {M} = forma(16, 16, 4);
    const en = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 16 && M[y * 16 + x] === 1;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!en(x, y)) continue;
      const borde = !en(x - 1, y) || !en(x + 1, y) || !en(x, y - 1) || !en(x, y + 1), i = (y * 16 + x) * 4;
      g.fillStyle = borde ? C.tinta : `rgb(${md[i]},${md[i + 1]},${md[i + 2]})`; g.fillRect(4 + x, 3 + y, 1, 1);
    }
    if (elegido) {
      // anillo dorado de 1 px justo por dentro del contorno y el visto verde arriba a la derecha
      const R = forma(24, 24, 6).M, en2 = (x, y) => x >= 0 && y >= 0 && x < 24 && y < 24 && R[y * 24 + x] === 1;
      const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], borde = (x, y) => en2(x, y) && N4.some(([a, b]) => !en2(x + a, y + b));
      g.fillStyle = C.oro[1];
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (en2(x, y) && !borde(x, y) && N4.some(([a, b]) => borde(x + a, y + b))) g.fillRect(x, y, 1, 1);
      icono(g, 'check', 16, 0);
    }
  }

  // ---------------------------------------------------------------- arranque de los botones que ya están en la página
  function armar() {
    for (const b of document.querySelectorAll('.app')) app(b);
    const nombre = document.getElementById('nombre'); if (nombre) fondo(nombre, {r: 6, relleno: C.crema, borde: C.tinta, luz: C.luz, labio: C.labio, alzado: 2});
  }
  addEventListener('resize', () => { const antes = U; medir(); if (antes !== U) { for (const b of document.querySelectorAll('.app')) b.__dibujar?.(); } });
  return {C, P, ICONOS, U: () => U, medir, pintar, forma, icono, fondo, app, rotular, accion, ranura, armar};
})();
