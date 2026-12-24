// Interfaz cristal: vidrio oscuro, línea dorada fina y rombos en las puntas, igual que los botones de la pantalla de juego.
// Cada pieza es una lista de rectángulos [x, y, ancho, alto, color] medidos en puntos de la interfaz. De aquí salen las dos
// versiones: lo que se dibuja en lienzo (Mochila, pesca, forja, menú) usa pinta(); lo que va en HTML usa los mismos dibujos
// convertidos a imágenes por art/ui/cristal.mjs, que escribe plaza-cristal.css.
export const CR = {
  noche: '#0d0f1b', vidrio: '#141624', vidrio2: '#1b1f34', vidrio3: '#272c49', filo: '#434b78',
  linea: '#b49a6c', linea2: '#6d6048', oro: '#d3bc8e', claro: '#f0dfae', chispa: '#fff6d8',
  txt: '#ece5d8', txt2: '#b7b2ac', txt3: '#7f8094', tinta: '#2a2438',
  bien: '#93d98a', mal: '#ff938c', agua: '#9fe0ff',
};
// rareza: [sombra, medio, luz, brillo] para la baldosa del objeto, y el color del nombre
export const TONO = [['#232532', '#343748', '#4b4f62', '#8b90a6'], ['#262a40', '#3b415e', '#575f82', '#aab3d2'], ['#1c3831', '#2b5b46', '#478c5b', '#9fdc8c'], ['#1c2b56', '#2c4a88', '#4b7cc2', '#9ccbff'], ['#30215a', '#51388c', '#875fc2', '#dcb4ff'], ['#552b1a', '#8f5428', '#d69548', '#ffdf8f']];
export const COLOR_Q = ['#a3a5b4', '#ece5d8', '#93dc82', '#8fc0ff', '#d6abff', '#ffc566'];
// La letra está dibujada en 11 puntos de alto: en múltiplos de 11 sale nítida. Da el tamaño bueno más cercano al pedido.
export const letra = (px) => (px < 16 ? 1 : Math.max(2, Math.round(px / 11))) * 11;

const caja = (x, y, w, h, c) => [[x, y, w, 1, c], [x, y + h - 1, w, 1, c], [x, y + 1, 1, h - 2, c], [x + w - 1, y + 1, 1, h - 2, c]];
/** Línea de marco a `i` puntos del borde, que se corta `g` puntos antes de cada esquina. */
const linea = (w, h, i, g, c) => [[g, i, w - 2 * g, 1, c], [g, h - 1 - i, w - 2 * g, 1, c], [i, g, 1, h - 2 * g, c], [w - 1 - i, g, 1, h - 2 * g, c]];
/** Rombo hueco de radio r con una chispa al centro. */
export function rombo(x, y, r, c, centro = null) {
  const o = [];
  for (let k = 0; k <= r; k++) { o.push([x - k, y - r + k, 1, 1, c]); if (k) o.push([x + k, y - r + k, 1, 1, c]); if (k < r) { o.push([x - k, y + r - k, 1, 1, c]); if (k) o.push([x + k, y + r - k, 1, 1, c]); } }
  if (centro) o.push([x, y, 1, 1, centro]);
  return o;
}
/** Rombo lleno (viñetas, puntas de los separadores). */
export const romboLleno = (x, y, r, c) => Array.from({length: 2 * r + 1}, (_, j) => { const k = r - Math.abs(j - r); return [x - k, y - r + j, 2 * k + 1, 1, c]; });
/** Relleno con las esquinas cortadas en diagonal (`n` puntos). */
export function relleno(w, h, n, c) {
  const o = [[0, n, w, h - 2 * n, c]];
  for (let k = 0; k < n; k++) o.push([n - k, k, w - 2 * (n - k), 1, c], [n - k, h - 1 - k, w - 2 * (n - k), 1, c]);
  return o;
}
const esquinas = (w, h, f) => [[f, f], [w - 1 - f, f], [f, h - 1 - f], [w - 1 - f, h - 1 - f]];

/** Ventana: filo de vidrio por fuera, línea dorada con un rombo en cada punta y una segunda línea tenue por dentro. */
export function ventana(w, h, {fondo = null, tono = CR.linea} = {}) {
  const o = fondo ? relleno(w, h, 2, fondo) : [];
  o.push([2, 0, w - 4, 1, 'rgba(120,132,190,.55)'], [2, h - 1, w - 4, 1, 'rgba(6,7,14,.8)'], [0, 2, 1, h - 4, 'rgba(84,94,146,.42)'], [w - 1, 2, 1, h - 4, 'rgba(84,94,146,.42)']);
  for (const [x, y] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) o.push([x, y, 1, 1, y < h / 2 ? 'rgba(120,132,190,.55)' : 'rgba(20,22,40,.8)']);
  o.push(...linea(w, h, 3, 8, tono), ...linea(w, h, 5, 9, 'rgba(180,154,108,.26)'));
  for (const [x, y] of esquinas(w, h, 4)) {
    o.push(...rombo(x, y, 2, CR.claro, CR.chispa));
    const sx = x < w / 2 ? 1 : -1, sy = y < h / 2 ? 1 : -1;
    o.push([x + sx * 3, y - sy, 1, 1, CR.oro], [x - sx, y + sy * 3, 1, 1, CR.oro], [x + sx * 4, y + sy * 2, 1, 1, 'rgba(180,154,108,.26)'], [x + sx * 3, y + sy * 3, 1, 1, 'rgba(180,154,108,.26)'], [x + sx * 2, y + sy * 4, 1, 1, 'rgba(180,154,108,.26)']);
  }
  return o;
}
const FILA = {
  normal: ['rgba(122,132,186,.10)', 'rgba(180,154,108,.42)', 'rgba(240,223,174,.75)'],
  viva: ['rgba(211,188,142,.17)', '#d3bc8e', '#fff6d8'],
  lista: ['rgba(147,217,138,.15)', '#7fb878', '#d8ffc9'],
  tenue: ['rgba(122,132,186,.05)', 'rgba(180,154,108,.2)', 'rgba(240,223,174,.32)'],
  azul: ['rgba(159,224,255,.13)', '#7fb4d6', '#e2f7ff'],
};
/** Renglón de una lista: vidrio más claro con línea fina y un punto de luz en cada esquina. */
export function fila(w, h, tono = 'normal') {
  const [f, l, e] = FILA[tono];
  return [...relleno(w, h, 1, f), [2, 1, w - 4, 1, l], [2, h - 2, w - 4, 1, l], [1, 2, 1, h - 4, l], [w - 2, 2, 1, h - 4, l], ...esquinas(w, h, 1).map(([x, y]) => [x, y, 1, 1, e])];
}
const BOTON = {
  oscuro: ['rgba(20,22,36,.8)', 'rgba(74,82,128,.35)', '#9c8660', '#e6d3a3', null],
  claro: ['#e4dac6', '#fbf4e2', '#a88c5c', '#fff6d8', '#c3b294'],
  vivo: ['rgba(74,62,34,.92)', 'rgba(240,223,174,.3)', '#f0dfae', '#fff6d8', null],
  rojo: ['rgba(74,26,36,.92)', 'rgba(255,170,170,.22)', '#d0707a', '#f3b0b4', null],
  apagado: ['rgba(40,43,60,.55)', null, 'rgba(156,134,96,.42)', 'rgba(230,211,163,.45)', null],
};
/** Botón: puntas cortadas, línea dorada y una luz arriba, como piedra tallada. */
export function boton(w, h, tono = 'oscuro') {
  const [f, luz, l, e, som] = BOTON[tono];
  const o = [...relleno(w, h, 1, f)];
  if (luz) o.push([2, 2, w - 4, 1, luz]);
  if (som) o.push([2, h - 3, w - 4, 1, som]);
  o.push([2, 1, w - 4, 1, l], [2, h - 2, w - 4, 1, l], [1, 2, 1, h - 4, l], [w - 2, 2, 1, h - 4, l], ...esquinas(w, h, 1).map(([x, y]) => [x, y, 1, 1, e]));
  return o;
}
/** Luz del fondo de una baldosa: cuatro franjas de color que se mezclan con un punteado. */
export function luzQ(w, h, q) {
  const [a, b, c, d] = Array.isArray(q) ? q : TONO[q], o = [], n = h, cortes = [[0, a], [0.36, b], [0.74, c]];
  const col = (j) => { let k = a; for (const [p, v] of cortes) if (j / n >= p) k = v; return k; };
  for (let j = 0; j < h; j++) o.push([0, j, w, 1, col(j)]);
  for (const [p, v] of cortes.slice(1)) { const y = Math.ceil(p * n); for (let i = 0; i < w; i += 2) { o.push([i, y - 1, 1, 1, v]); if (y - 3 >= 0 && i % 4 === 0) o.push([i + 1, y - 2, 1, 1, v]); } }
  o.push([0, h - 1, w, 1, d]);
  return o;
}
/** Casilla de objeto. q = rareza (null: vacía). */
export function casilla(w, h, q = null, viva = false) {
  const o = q === null ? relleno(w, h, 1, 'rgba(20,22,36,.6)') : [[1, 0, w - 2, h, CR.noche], [0, 1, w, h - 2, CR.noche], ...luzQ(w - 4, h - 4, q).map(([x, y, a, b, c]) => [x + 2, y + 2, a, b, c]), [2, 2, w - 4, 1, 'rgba(255,255,255,.13)']];
  const l = viva ? CR.claro : q === null ? 'rgba(156,134,96,.6)' : '#9c8660', e = viva ? CR.chispa : q === null ? 'rgba(230,211,163,.55)' : '#e6d3a3';
  o.push([2, 1, w - 4, 1, l], [2, h - 2, w - 4, 1, l], [1, 2, 1, h - 4, l], [w - 2, 2, 1, h - 4, l], ...esquinas(w, h, 1).map(([x, y]) => [x, y, 1, 1, e]));
  return o;
}
/** Solo la línea de una casilla (el fondo lo pone quien la usa). */
export function borde(w, h, viva = false) {
  const l = viva ? CR.claro : '#9c8660', e = viva ? CR.chispa : '#e6d3a3';
  return [...linea(w, h, 0, 1, l), ...esquinas(w, h, 0).map(([x, y]) => [x, y, 1, 1, e]), ...(viva ? [...linea(w, h, 1, 2, 'rgba(255,246,216,.35)'), ...esquinas(w, h, 1).map(([x, y]) => [x, y, 1, 1, l])] : [])];
}
/** Separador de `w` puntos: línea que se apaga hacia las puntas con un rombo al centro (o al inicio). Alto 5. */
export function separador(w, al = 'centro') {
  const o = [], c = al === 'centro' ? Math.floor(w / 2) : 2;
  const tramo = (x0, x1, dir) => { const L = Math.abs(x1 - x0), n = [1, 0.72, 0.46, 0.22]; for (let k = 0; k < 4; k++) { const a = Math.round(L * [0, 0.55, 0.74, 0.89][k]), b = Math.round(L * [0.55, 0.74, 0.89, 1][k]); o.push([dir > 0 ? x0 + a : x0 - b, 2, b - a, 1, `rgba(180,154,108,${n[k]})`]); } };
  tramo(c + 4, w, 1); if (al === 'centro') tramo(c - 3, 0, -1);
  o.push(...rombo(c, 2, 2, CR.claro, CR.chispa));
  return o;
}
/** Estrella de rareza de 7x7. */
export const estrella = (x, y, c = '#ffd98a', s = '#c98a3e') => [[x + 3, y, 1, 1, c], [x + 2, y + 1, 3, 1, c], [x, y + 2, 7, 1, c], [x + 1, y + 3, 5, 1, c], [x + 1, y + 4, 5, 1, s], [x + 1, y + 5, 2, 1, s], [x + 4, y + 5, 2, 1, s], [x + 1, y + 6, 1, 1, s], [x + 5, y + 6, 1, 1, s]];
/** Cristal callado de 9x12 (la moneda de la forja). */
const F_CRISTAL = ['...o.....', '..oco....', '.occbo...', '.ocbbbo..', 'occbwbbo.', 'occbwbbbo', 'occbbbbdo', '.ocbbbdo.', '.occbddo.', '..ocddo..', '...odo...', '....o....'];
const C_CRISTAL = {o: '#2a2448', c: '#bfe9ff', b: '#6cc4f0', w: '#ffffff', d: '#3d82c4'};
export const cristal = (x, y) => F_CRISTAL.flatMap((r, j) => [...r].flatMap((ch, i) => (C_CRISTAL[ch] ? [[x + i, y + j, 1, 1, C_CRISTAL[ch]]] : [])));
/** Barra de avance: riel oscuro con línea fina y relleno en dos tonos. */
export function barra(w, h, k, [a, b] = ['#f0dfae', '#c9a35c']) {
  const n = Math.round((w - 2) * Math.max(0, Math.min(1, k)));
  return [[0, 0, w, h, 'rgba(8,9,18,.8)'], ...caja(0, 0, w, h, 'rgba(180,154,108,.5)'), ...(n > 0 ? [[1, 1, n, h - 2, b], [1, 1, n, Math.max(1, Math.floor((h - 2) / 2)), a]] : [])];
}
/** Cruz de cerrar de 7x7. */
export const cruz = (x, y, c = CR.txt) => Array.from({length: 7}, (_, k) => (k === 3 ? [[x + 3, y + 3, 1, 1, c]] : [[x + k, y + k, 1, 1, c], [x + 6 - k, y + k, 1, 1, c]])).flat();
/** Filigrana: estrella de los vientos con anillos de puntos, muy tenue, para el fondo de las ventanas. `r` = radio. */
export function filigrana(r, a = 0.1) {
  const o = [], c = r, tint = (k) => `rgba(211,188,142,${(a * k).toFixed(3)})`, ya = new Set();
  const p = (x, y, k) => { x = Math.round(x); y = Math.round(y); const id = x + ',' + y; if (ya.has(id)) return; ya.add(id); o.push([x, y, 1, 1, tint(k)]); };
  const recta = (x0, y0, x1, y1, k) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) p(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k); };
  const anillo = (R, k, salto = 1) => { const n = Math.ceil(R * 7); for (let i = 0; i < n; i++) if (salto === 1 || Math.floor(i / (n / (R * 0.9))) % 2) p(c + Math.cos(i / n * 2 * Math.PI) * R, c + Math.sin(i / n * 2 * Math.PI) * R, k); };
  const estrellaN = (R, r2, giro, k) => { const P = Array.from({length: 8}, (_, i) => { const g = giro + i * Math.PI / 4, q = i % 2 ? r2 : R; return [c + Math.cos(g) * q, c + Math.sin(g) * q]; }); P.forEach(([x, y], i) => recta(x, y, ...P[(i + 1) % 8], k)); for (let i = 0; i < 8; i += 2) recta(c, c, ...P[i], k * 0.7); };
  anillo(r - 1, 0.8); anillo(r - 4, 0.6, 2); estrellaN(r - 6, r * 0.24, 0, 1); estrellaN(r * 0.6, r * 0.2, Math.PI / 4, 0.8); anillo(r * 0.62, 0.7); anillo(r * 0.12, 1);
  return o;
}

/** Corre una pieza de lugar. */
export const mover = (piezas, dx, dy) => piezas.map(([x, y, w, h, c]) => [x + dx, y + dy, w, h, c]);
/** Los cuatro tonos de una baldosa a partir de un color suelto. */
export const tonoDe = (col) => { const n = parseInt(col.slice(1), 16), m = (k) => `rgb(${[16, 8, 0].map((d, i) => Math.round(((n >> d) & 255) * k + [13, 15, 27][i] * (1 - k)))})`; return [m(0.16), m(0.3), m(0.5), col]; };

/** Dibuja una pieza en un lienzo: esquina en (x, y) píxeles y `u` píxeles por punto. */
export function pinta(ctx, piezas, x, y, u) { for (const [a, b, w, h, c] of piezas) if (w > 0 && h > 0) { ctx.fillStyle = c; ctx.fillRect(x + a * u, y + b * u, w * u, h * u); } }

/** El hueco donde hay que atrapar o acertar: dos ganchos dorados que se ponen verdes cuando estás dentro. */
export const ganchos = (w, h, bien = false) => { const l = bien ? CR.bien : CR.oro, e = bien ? '#e4ffd9' : CR.chispa; return [[1, 0, w - 2, 1, l], [1, h - 1, w - 2, 1, l], [0, 1, 1, h - 2, l], [w - 1, 1, 1, h - 2, l], ...[[0, 0], [w - 3, 0], [0, h - 1], [w - 3, h - 1]].map(([x, y]) => [x, y, 3, 1, e]), ...[[0, 0], [w - 1, 0], [0, h - 3], [w - 1, h - 3]].map(([x, y]) => [x, y, 1, 3, e])]; };

const HECHAS = new Map(); // piezas ya pintadas, a un píxel por punto
/** Un pincel para un lienzo: ventanas, placas y textos. x e y van en píxeles del lienzo; los tamaños, en puntos de U píxeles. */
export function pincel(ctx = null, u = 2) {
  const P = {
    g: ctx, U: u,
    usar(g, U) { P.g = g; P.U = U; return P; },
    pieza(id, w, h, hacer) {
      const k = `${id}:${w}x${h}`; let c = HECHAS.get(k);
      if (!c) { if (HECHAS.size > 240) HECHAS.clear(); c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), hacer(w, h), 0, 0, 1); HECHAS.set(k, c); }
      return c;
    },
    poner(c, x, y) { P.g.drawImage(c, Math.round(x), Math.round(y), c.width * P.U, c.height * P.U); },
    marco(x, y, w, h) { P.poner(P.pieza('marco', w, h, (a, b) => ventana(a, b, {fondo: 'rgba(15,17,33,.93)'})), x, y); },
    placa(tono, x, y, w, h) { P.poner(P.pieza(tono, w, h, (a, b) => boton(a, b, tono)), x, y); },
    letra(tam = 'n') { P.g.font = `${11 * (tam === 'c' ? Math.max(1, P.U - 1) : tam === 't' ? P.U + 1 : P.U)}px Adoquin, monospace`; }, // chica, normal o de título
    texto(s, x, y, {tam = 'n', col = CR.txt, al = 'left'} = {}) { // siempre en píxeles enteros, para que no se emborrone
      const g = P.g; P.letra(tam); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = col; const w = al === 'left' ? 0 : g.measureText(s).width;
      g.fillText(s, Math.round(al === 'center' ? x - w / 2 : al === 'right' ? x - w : x), Math.round(y));
    },
    ancho(s, tam = 'n') { P.letra(tam); return Math.ceil(P.g.measureText(s).width / P.U); },
    partir(s, max, tam = 'n') { const out = []; let l = ''; for (const w of s.split(/ (?!%)/)) { const c = l ? l + ' ' + w : w; if (P.ancho(c, tam) > max && l) { out.push(l); l = w; } else l = c; } if (l) out.push(l); return out; },
    cartel(s, cx, y, tono = 'oscuro') { const w = P.ancho(s) + 22; P.placa(tono, cx - w * P.U / 2, y, w, 21); P.texto(s, cx, y + 14 * P.U, {al: 'center', col: tono === 'vivo' ? CR.claro : tono === 'rojo' ? '#ffd2cd' : CR.txt}); },
    boton(s, x, y, tono = 'oscuro') { const w = P.ancho(s) + 20; P.placa(tono, x, y, w, 24); P.texto(s, x + w * P.U / 2, y + 16 * P.U, {al: 'center', col: tono === 'claro' ? CR.tinta : CR.txt}); return w; },
    redondo(cx, cy, r, col) { const {g, U} = P; g.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)); g.fillRect(Math.round(cx) - w * U, Math.round(cy) + j * U, (2 * w + 1) * U, U); } },
    anillo(cx, cy, r, col, gr = 1) { const {g, U} = P, n = Math.max(12, Math.ceil(r * 6.5)); cx = Math.round(cx); cy = Math.round(cy); g.fillStyle = col; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; g.fillRect(cx + Math.round(Math.cos(a) * r) * U, cy + Math.round(Math.sin(a) * r) * U, gr * U, gr * U); } },
  };
  return P;
}
