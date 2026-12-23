// El bazar de Panchito: la tienda del calabozo. Todo dibujado pixel por pixel a resolución de mundo.
// La Luna dormilona es el letrero: despierta y sonríe cuando te acercas a comprar. Luz desde arriba a la izquierda.
const BORDE = '#2a1238';
const R = { // sombra → luz, el tono se corre: sombras hacia el violeta, luces hacia el amarillo
  rosa: ['#6e1f5c', '#b4336f', '#ec5a7e', '#ff9c94'], crema: ['#a8708c', '#e0b0a0', '#ffe6c0', '#fffbe8'], oro: ['#8a3c2c', '#d8812c', '#ffc940', '#fff3a0'],
  noche: ['#1c1244', '#2f1f6c', '#4a34a0', '#7c5cd8'], teal: ['#164a68', '#1f8a90', '#48ccA8', '#b8f8c8'], madera: ['#4c2038', '#80384a', '#b8605a', '#e89a70'], rojo: ['#7a1848', '#c82c50', '#ff5c5c', '#ffa088'],
};
const TAU = Math.PI * 2, az = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const BAZAR = {medio: 70, base: 22, separa: 56, fila: 20}; // medio ancho del mesón, su frente sobre el centro de la sala, distancia entre cojines y su fila
export const cajaBazar = (x, cy) => [x - BAZAR.medio, 40, BAZAR.medio * 2, cy - BAZAR.base - 40];

export function crearTienda(doc = document) {
  const lienzo = (w, h, f) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), p = (col, x, y, a = 1, b = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), a, b); }; f(p, g); return c; };
  const guarda = new Map(), una = (k, f) => { let c = guarda.get(k); if (!c) guarda.set(k, c = f()); return c; };
  const disco = (p, cx, cy, rx, ry, col) => { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const m = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)), a = Math.round(cx - m), b = Math.round(cx + m); if (b > a) p(col, a, y, b - a, 1); } };
  const estrella = (p, x, y, r, col, luz) => { for (let i = -r; i <= r; i++) { const g = Math.floor((r - Math.abs(i)) / 2); p(col, x + i, y - g, 1, g * 2 + 1); p(col, x - g, y + i, g * 2 + 1, 1); } p(luz, x, y); if (r > 2) { p(luz, x - 1, y); p(luz, x, y - 1); } };

  // alfombra redonda: noche con lunas y estrellas, orla de ondas rosa y borde dorado con borlas
  const alfombra = () => una('alfombra', () => lienzo(232, 84, (p) => {
    const cx = 116, cy = 41;
    for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; disco(p, cx + Math.cos(a) * 109, cy + Math.sin(a) * 36, 5, 3.6, BORDE); }
    for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; disco(p, cx + Math.cos(a) * 109, cy + Math.sin(a) * 36, 4, 2.8, R.oro[i % 2 ? 1 : 2]); }
    disco(p, cx, cy, 109, 36, BORDE); disco(p, cx, cy, 107.5, 35, R.rosa[1]); disco(p, cx, cy, 98, 31, R.rosa[2]);
    for (let i = 0; i < 36; i++) { const a = (i + 0.5) / 36 * TAU; disco(p, cx + Math.cos(a) * 95, cy + Math.sin(a) * 30, 7, 4, R.crema[i % 2 ? 1 : 2]); }
    disco(p, cx, cy, 93, 28.5, BORDE); disco(p, cx, cy, 91.5, 27.6, R.noche[1]); disco(p, cx, cy, 80, 23, R.noche[2]); disco(p, cx, cy, 77.5, 21.8, R.noche[1]);
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; estrella(p, Math.round(cx + Math.cos(a) * 85), Math.round(cy + Math.sin(a) * 25), i % 2 ? 1 : 2, R.oro[2], R.oro[3]); }
    for (let i = 0; i < 26; i++) p(i % 3 ? R.noche[3] : R.crema[3], cx + (az(i, 1) - 0.5) * 140 * (0.4 + az(i, 5) * 0.6), cy + (az(i, 2) - 0.5) * 34);
    for (const m of [-28, 28]) { disco(p, cx + m, cy + 4, 7, 6, R.oro[1]); disco(p, cx + m, cy + 3.5, 6, 5.2, R.oro[2]); disco(p, cx + m + 3, cy + 2, 5, 4.6, R.noche[1]); } // una luna entre cojín y cojín
  }));

  // el fondo del puesto: cortina de noche con pliegues, repisas con frascos y los dos postes
  const fondo = () => una('fondo', () => lienzo(156, 66, (p) => {
    p(BORDE, 8, 0, 140, 60); for (let x = 9; x < 147; x++) { const f = Math.sin(x * 0.42) + Math.sin(x * 0.17 + 1) * 0.5; p(R.noche[f > 0.7 ? 2 : f > -0.6 ? 1 : 0], x, 0, 1, 60); }
    for (let i = 0; i < 16; i++) { const x = 14 + az(i, 3) * 126, y = 6 + az(i, 4) * 40; if (x > 56 && x < 100) continue; p(i % 2 ? R.oro[2] : R.noche[3], x, y); }
    const frasco = (x, y, w, h, c, tapa = R.madera[2]) => { p(BORDE, x - 1, y - h - 1, w + 2, h + 1); p(BORDE, x + 1, y - h - 4, w - 2, 4); p(c[1], x, y - h, w, h); p(c[2], x, y - h + 2, w - 1, h - 3); p(c[3], x + 1, y - h + 2, 1, Math.max(1, h - 5)); p(tapa, x + 2, y - h - 3, Math.max(1, w - 4), 2); };
    for (const [x0, w] of [[17, 36], [103, 36]]) for (const y of [27, 45]) { p(BORDE, x0 - 1, y, w + 2, 4); p(R.madera[2], x0, y, w, 2); p(R.madera[3], x0, y, w, 1); p(R.madera[1], x0, y + 2, w, 1); }
    frasco(19, 27, 7, 8, R.teal); frasco(29, 27, 6, 10, R.rosa); frasco(38, 27, 9, 6, R.oro); frasco(19, 45, 9, 7, R.rojo); frasco(31, 45, 6, 9, R.noche, R.oro[2]); frasco(40, 45, 7, 7, R.teal);
    frasco(105, 27, 9, 7, R.noche, R.oro[2]); frasco(117, 27, 6, 9, R.oro); frasco(127, 27, 7, 8, R.rojo); frasco(106, 45, 6, 10, R.teal); frasco(115, 45, 8, 6, R.rosa); frasco(127, 45, 8, 9, R.oro);
    for (const x of [4, 146]) { p(BORDE, x - 1, 0, 8, 66); p(R.oro[1], x, 0, 6, 65); p(R.oro[2], x, 0, 4, 65); p(R.oro[3], x + 1, 0, 1, 65); for (let y = 3; y < 64; y += 9) { p(R.rosa[1], x, y, 6, 4); p(R.rosa[2], x, y, 4, 4); p(R.rosa[3], x + 1, y, 1, 4); } }
  }));

  // el mesón: tapa con mantel de ondas y frente acolchado con una estrella por rombo
  const meson = () => una('meson', () => lienzo(156, 26, (p) => {
    p(BORDE, 6, 4, 144, 21); p(BORDE, 3, 0, 150, 9);
    for (let y = 8; y < 24; y++) for (let x = 7; x < 149; x++) { const u = (x - 78 + 156) % 18, v = (y - 8) % 18, d = Math.abs(u - 9) + Math.abs(v - 9), luz = u + v; p(d === 9 ? R.rosa[0] : luz < 13 ? R.rosa[2] : R.rosa[1], x, y); }
    for (let x = 24 - 9; x < 146; x += 9) for (const y of [17]) if (((x - 15) / 9) % 2 === 0) estrella(p, x, y, 2, R.oro[2], R.oro[3]);
    p(R.madera[0], 7, 23, 142, 1); p(R.oro[1], 7, 22, 142, 1);
    p(R.crema[2], 4, 1, 148, 4); p(R.crema[3], 4, 1, 148, 1); for (let x = 6, i = 0; x < 150; x += 8, i++) { const c = i % 2 ? R.crema : R.teal; disco(p, x + 4, 6, 5, 5, BORDE); disco(p, x + 4, 5, 4, 4.6, c[2]); p(c[3], x + 1, 5, 2, 1); p(c[1], x + 3, 9, 3, 1); } p(R.crema[2], 4, 1, 148, 3); p(R.crema[3], 4, 1, 148, 1); p(R.crema[1], 4, 4, 148, 1);
  }));

  // el toldo: ocho cuadros para que las ondas del borde respiren
  const toldo = (f) => una('toldo' + f, () => lienzo(180, 37, (p) => {
    const N = 10, alto = 19;
    for (let y = 0; y < alto; y++) { const k = y / (alto - 1), m = 62 + 24 * Math.pow(k, 0.7); p(BORDE, 90 - m - 1, y + 1, m * 2 + 2, 2); for (let x = Math.round(90 - m); x < 90 + m; x++) { const u = (x - 90 + m) / (2 * m) * N, i = Math.floor(u), q = u - i, c = i % 2 ? R.crema : R.rosa, luz = k < 0.16 ? 3 : q < 0.14 && k < 0.8 ? 3 : q > 0.86 || k > 0.86 ? 1 : 2; p(c[luz], x, y + 1); } }
    p(BORDE, 28, 0, 124, 1); const w = 172 / N;
    for (let i = 0; i < N; i++) { const cx = 4 + w * (i + 0.5), b = Math.round(Math.sin(f / 8 * TAU + i * 0.8) * 1.2), c = i % 2 ? R.crema : R.rosa; disco(p, cx, alto + 5 + b, w / 2 + 0.6, 10, BORDE); disco(p, cx, alto + 4 + b, w / 2 - 0.6, 9, c[1]); disco(p, cx - 1, alto + 3 + b, w / 2 - 2, 8, c[2]); disco(p, cx, alto + 14 + b, 2.4, 2.4, BORDE); disco(p, cx, alto + 13.6 + b, 1.6, 1.6, R.oro[2]); }
    p(BORDE, 3, alto - 1, 174, 5); p(R.oro[1], 4, alto, 172, 3); p(R.oro[2], 4, alto, 172, 2); p(R.oro[3], 4, alto, 172, 1);
  }));

  // la Luna: 0 dormida, 1 entreabierta, 2 contenta
  const luna = (cara) => una('luna' + cara, () => lienzo(40, 40, (p) => {
    disco(p, 20, 20, 17, 17, BORDE); disco(p, 20, 20, 15.6, 15.6, R.oro[1]); disco(p, 19, 19, 14.4, 14.4, R.oro[2]); disco(p, 16.5, 15, 9, 8, R.oro[3]); disco(p, 18.5, 17.5, 10, 9, R.oro[2]);
    for (const [x, y, r] of [[27, 11, 2], [10, 27, 1.6], [29, 29, 2.2]]) disco(p, x, y, r, r, R.oro[1]);
    const ojo = (x) => { if (cara === 0) { p(BORDE, x - 2, 19); p(BORDE, x - 1, 20, 3, 1); p(BORDE, x + 2, 19); } else if (cara === 1) { p(BORDE, x - 2, 18, 5, 1); p(BORDE, x - 1, 19, 3, 2); } else { p(BORDE, x - 1, 15, 3, 7); p(BORDE, x - 2, 16, 5, 5); p('#ffffff', x - 1, 16, 2, 2); p(R.noche[3], x, 20, 2, 1); } };
    ojo(14); ojo(25); p(R.rosa[3], 9, 23, 4, 2); p(R.rosa[3], 27, 23, 4, 2);
    if (cara === 2) { p(BORDE, 16, 24, 8, 1); p(BORDE, 17, 25, 6, 3); p(BORDE, 18, 28, 4, 1); p(R.rojo[2], 18, 26, 4, 2); } else { p(BORDE, 18, 24, 3, 1); if (!cara) p(BORDE, 19, 25, 1, 1); }
    for (let y = 0; y < 11; y++) { const a = 11 - y; p(BORDE, 9 + a * 0.7, y + 1, 22 - a * 1.2, 1); p(y < 8 ? R.noche[2] : R.noche[1], 10 + a * 0.7, y + 1, 20 - a * 1.2, 1); if (y % 4 === 1) p(R.noche[3], 11 + a * 0.7, y + 1, 16 - a * 1.2, 1); } // gorro de dormir
    p(BORDE, 7, 11, 26, 5); p(R.crema[2], 8, 12, 24, 3); p(R.crema[3], 8, 12, 24, 1); for (let x = 11; x < 32; x += 4) p(R.crema[1], x, 13, 1, 2);
    disco(p, 13, 3, 3.4, 3.2, BORDE); disco(p, 13, 3, 2.4, 2.2, R.crema[3]);
  }));

  const farol = (c, k) => una('farol' + k, () => lienzo(11, 17, (p) => { p(BORDE, 5, 0, 1, 3); disco(p, 5.5, 8, 5.4, 6, BORDE); disco(p, 5.5, 8, 4.4, 5, c[1]); disco(p, 5.2, 8, 3.4, 4.6, c[2]); p(c[3], 3, 5, 2, 5); p(R.oro[2], 3, 2, 5, 1); p(R.oro[2], 3, 13, 5, 1); p(c[2], 5, 14, 1, 3); }));

  const cojin = (k) => una('cojin' + k, () => lienzo(38, 28, (p) => { // taburete con cojín gordo: cada mercancía tiene su color
    const c = {bend: R.noche, cora: R.rojo, arma: R.teal}[k];
    p(BORDE, 6, 14, 26, 12); p(R.madera[1], 7, 14, 24, 11); for (let x = 8; x < 30; x += 6) { p(R.madera[2], x, 14, 4, 11); p(R.madera[3], x, 14, 1, 10); } p(R.oro[1], 6, 20, 26, 3); p(R.oro[2], 6, 20, 26, 2); p(R.oro[3], 8, 20, 6, 1); p(BORDE, 7, 25, 4, 3); p(BORDE, 27, 25, 4, 3);
    disco(p, 19, 11, 17.5, 7.5, BORDE); disco(p, 19, 10.6, 16.4, 6.6, c[1]); disco(p, 18, 9.4, 15, 5, c[2]); disco(p, 13, 7.6, 7, 2, c[3]); p(c[1], 9, 12, 20, 1); p(c[1], 18, 10, 3, 1);
    for (const x of [2, 34]) { p(BORDE, x - 1, 11, 4, 8); p(R.oro[2], x, 12, 2, 3); p(R.oro[1], x, 15, 2, 3); }
  }));
  const campana = () => una('campana', () => lienzo(26, 30, (p, g) => { // campana de vidrio de la bendición
    g.globalAlpha = 0.28; disco(p, 13, 13, 11.5, 11.5, '#a8c8ff'); p('#a8c8ff', 2, 13, 23, 14); g.globalAlpha = 1;
    for (let i = 0; i <= 60; i++) { const a = Math.PI + i / 60 * Math.PI; p('#e8f4ff', 13 + Math.cos(a) * 11.5, 13 + Math.sin(a) * 11.5); } p('#b8d0ff', 1, 13, 1, 14); p('#8ca0e8', 24, 13, 1, 14); p('#ffffff', 5, 8, 2, 9); p('#ffffff', 7, 5, 2, 3); p('#ffffff', 5, 19, 1, 3); p(R.oro[1], 0, 26, 26, 3); p(R.oro[2], 0, 26, 26, 2); p(R.oro[3], 2, 26, 8, 1); disco(p, 13, 1.5, 2, 1.5, R.oro[2]);
  }));

  const gato = (f) => una('gato' + f, () => lienzo(28, 17, (p) => { // gato de noche, hecho un pan
    const b = f ? 1 : 0; disco(p, 13, 11 - b / 2, 10.5, 5.6 + b / 2, BORDE); disco(p, 13, 11 - b / 2, 9.4, 4.6 + b / 2, R.noche[2]); disco(p, 11, 9 - b, 6, 2, R.noche[3]); disco(p, 7, 9, 5.6, 5, BORDE); disco(p, 7, 9, 4.6, 4, R.noche[2]);
    for (const x of [3, 9]) { p(BORDE, x - 1, 2, 4, 4); p(R.noche[2], x, 3, 2, 3); p(R.rosa[2], x, 4); } p(R.crema[3], 4, 9, 2, 1); p(R.crema[3], 8, 9, 2, 1); p(R.rosa[3], 6, 10, 2, 1); p(R.noche[1], 14, 14, 8, 1); p(BORDE, 20, 12, 7, 4); p(R.noche[3], 20, 13, 6, 2);
  }));
  const baul = () => una('baul', () => lienzo(36, 30, (p) => { // baúl que no cierra de tanto que tiene
    disco(p, 18, 13, 14, 7, BORDE); disco(p, 18, 13, 13, 6, R.oro[1]); for (let i = 0; i < 26; i++) { const x = 6 + az(i, 7) * 23, y = 8 + Math.abs(x - 18) * 0.3 + az(i, 8) * 4; p(R.oro[2], x, y, 3, 2); p(R.oro[3], x, y, 2, 1); }
    p(R.teal[2], 12, 7, 4, 4); p(R.teal[3], 12, 7, 2, 2); p(R.rosa[2], 21, 8, 4, 3); p(R.rosa[3], 21, 8, 2, 1);
    p(BORDE, 2, 14, 32, 15); p(R.madera[1], 3, 15, 30, 13); p(R.madera[2], 3, 15, 30, 9); p(R.madera[3], 3, 15, 30, 1); p(R.madera[0], 3, 20, 30, 1); for (const x of [6, 26]) { p(R.oro[1], x, 15, 4, 13); p(R.oro[2], x, 15, 3, 12); p(R.oro[3], x, 15, 1, 8); } p(BORDE, 15, 16, 6, 7); p(R.oro[2], 16, 17, 4, 5); p(BORDE, 18, 19, 1, 2);
  }));

  let animo = 0; // 0 dormida … 1 despierta: la Luna sigue tu cercanía
  const FAROLES = [[-104, 10, 'rosa'], [-66, 0, 'oro'], [66, 0, 'teal'], [104, 10, 'rojo']], colgando = (i, t) => Math.sin(t / 900 + i * 1.9) * 2;
  const im = (ctx, c, x, y, w = c.width, h = c.height) => ctx.drawImage(c, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  return {
    alfombra(ctx, x, cy) { im(ctx, alfombra(), x - 116, cy + BAZAR.fila - 36); },
    // el puesto entero; vendedor() se dibuja entre la cortina y el mesón
    puesto(ctx, x, cy, t, dt, atento, vendedor) {
      const y = cy - BAZAR.base; animo += ((atento ? 1 : 0) - animo) * Math.min(1, dt * 7);
      ctx.fillStyle = 'rgba(16,6,30,.42)'; ctx.beginPath(); ctx.ellipse(x, y, 82, 7, 0, 0, TAU); ctx.fill();
      im(ctx, fondo(), x - 78, y - 70); vendedor(x, y - 19); im(ctx, meson(), x - 78, y - 25);
      im(ctx, toldo(Math.floor(t / 150) % 8), x - 90, y - 89); im(ctx, luna(animo > 0.75 ? (t % 3400 < 130 ? 1 : 2) : animo > 0.2 ? 1 : 0), x - 20, y - 107 + Math.sin(t / 700) * 1.2 - animo * 2);
    },
    // adornos a los lados; solo cuando el puesto va al centro
    lados(ctx, x, cy, t) {
      const y = cy - BAZAR.base; ctx.fillStyle = 'rgba(16,6,30,.4)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 104, y + 1, 19, 5, 0, 0, TAU); ctx.fill(); }
      im(ctx, baul(), x - 122, y - 28); im(ctx, baul(), x + 86, y - 28); im(ctx, gato(Math.floor(t / 900) % 2), x + 90, y - 34);
      if (animo < 0.3) for (let i = 0; i < 2; i++) { const k = (t / 2600 + i * 0.5) % 1, zx = Math.round(x + 96 + k * 8 + Math.sin(k * 9) * 2), zy = Math.round(y - 36 - k * 14); ctx.globalAlpha = 1 - k; ctx.fillStyle = R.crema[3]; for (const [a, b, w] of [[0, 0, 4], [2, 1, 1], [1, 2, 1], [0, 3, 4]]) ctx.fillRect(zx + a, zy + b, w, 1); ctx.globalAlpha = 1; }
    },
    faroles(ctx, x, cy, t, angosto) {
      const y = cy - BAZAR.base - 64; ctx.fillStyle = BORDE; const L = angosto ? FAROLES.slice(1, 3) : FAROLES;
      if (!angosto) for (const s of [-1, 1]) for (let i = 0; i <= 44; i++) { const k = i / 44; ctx.fillRect(Math.round(x + s * (84 + k * 44)), Math.round(y + Math.sin(k * Math.PI) * 9 - k * 6), 1, 1); }
      L.forEach(([dx, dy, k], i) => im(ctx, farol(R[k], k), x + dx * (angosto ? 0.95 : 1) - 5 + colgando(i, t), y + dy + (Math.abs(dx) < 80 ? 14 : 0)));
    },
    // un cojín con su mercancía. cerca: 0..1; dibuja(x, y, esc) pinta la cosa; precio(x, y) pinta la etiqueta
    mercancia(ctx, p, t, dibuja, precio, col) {
      const {x, y, k} = p, c = p.cerca = (p.cerca || 0) + ((p.junto && !p.vendido ? 1 : 0) - (p.cerca || 0)) * 0.18, s = Math.sin(t / 260 + x), ap = c * 0.08 * Math.sin(t / 90);
      ctx.fillStyle = 'rgba(16,6,30,.45)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 17, 5, 0, 0, TAU); ctx.fill();
      const cw = 38 * (1 + ap), ch = 28 * (1 - ap) - (p.vendido ? 0 : 0); im(ctx, cojin(k), x - cw / 2, y + 2 - ch, cw, ch);
      if (p.vendido) { ctx.fillStyle = R.oro[2]; for (const [a, b] of [[-5, 0], [2, 1], [-1, -2]]) { ctx.fillRect(x + a, y - 17 + b, 4, 2); } ctx.fillStyle = R.oro[3]; for (const [a, b] of [[-5, 0], [2, 1], [-1, -2]]) ctx.fillRect(x + a, y - 17 + b, 2, 1); return; } // quedan tus monedas
      const by = y - 31 - c * 3 + s * 1.4; // rayos que giran detrás, más largos cuando estás al lado
      ctx.fillStyle = col; for (let i = 0; i < 8; i++) { const a = t / 1500 + i * TAU / 8, l = (i % 2 ? 11 : 15) + c * 6; ctx.globalAlpha = 0.35 + c * 0.35; for (let r = 7; r < l; r += 1) { const g = r < l - 4 ? 2 : 1; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(by + Math.sin(a) * r * 0.9), g, g); } } ctx.globalAlpha = 1;
      dibuja(Math.round(x), Math.round(by), 1 + c * 0.2); if (k === 'bend') im(ctx, campana(), x - 13, y - 45 + Math.round(c * -2));
      for (let i = 0; i < 3; i++) { const q = (t / 1300 + i / 3 + az(i, x)) % 1, ex = Math.round(x + Math.sin(i * 2.4 + x) * 15), ey = Math.round(y - 16 - q * 26), r = q > 0.25 && q < 0.75 ? 1 : 0; ctx.fillStyle = R.oro[3]; ctx.fillRect(ex - r, ey, r * 2 + 1, 1); ctx.fillRect(ex, ey - r, 1, r * 2 + 1); }
      precio(x, y + 4);
    },
    // luces: van en la capa que aclara
    luces(foco, x, cy, t, angosto) {
      const y = cy - BAZAR.base; foco(x, y - 20, 110, 0.2, '255,196,130'); foco(x, y - 34, 40, 0.22, '255,214,140'); foco(x, cy + BAZAR.fila, 120, 0.22, '255,190,190');
      const C = {rosa: '255,120,160', oro: '255,210,110', teal: '110,240,200', rojo: '255,120,100'}; (angosto ? FAROLES.slice(1, 3) : FAROLES).forEach(([dx, dy, k], i) => foco(x + dx + colgando(i, t), y - 54 + dy, 28 + Math.sin(t / 130 + i * 2) * 1.5, 0.26, C[k]));
    },
  };
}
