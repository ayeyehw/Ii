// La Plaza nueva y sus espacios por capas: suelo, agua, sombras que giran con la hora, cosas ordenadas por altura, luz de cada momento y lo que brilla.
// Lo propio de cada espacio (cielo, humos, cuerdas, mariposas, lo que cae, animaciones) viene en su cosas.json; sin eso valen los datos de la Plaza, al final.
// Todo se dibuja a tamaño real en un lienzo chico; quien la use lo agranda por un número entero.
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const imagen = (u) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = u; });
const mez = (a, b, k) => a + (b - a) * k, azar = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 + 1 / 32);
// hora: color que multiplica, luces prendidas, sombra (hacia el lado, hacia arriba, fuerza), niebla, nubes en el piso, rayos de sol, cielo de arriba a abajo y nubes del cielo (luz, cuerpo, sombra)
const N = ['#191247', '#2a1d66', '#46318f', '#7450ae'], NN = ['#6654ac', '#4a3a90', '#382b76'], D = ['#5b78cc', '#839add', '#b1b9ea', '#dfd3ec'], DN = ['#fbf6ff', '#dfdcf6', '#aeb0e2'];
const MOMENTOS = [
  [0, '#5852b0', 1, .5, .26, .16, 0, 0, 0, N, NN], [5.2, '#5c54b2', 1, -.9, .26, .12, .3, 0, 0, N, NN], [6.6, '#f6c0d2', .7, -1.7, .3, .32, 1, 0, .8, ['#8678cf', '#d393cf', '#ffb0b0', '#ffe2ae'], ['#fff1d6', '#ffc6c2', '#d493c6']],
  [8.4, '#fff0de', 0, -1.1, .34, .34, .3, .4, .4, ['#86c0f3', '#b1d9f8', '#dcecf2', '#fff2d6'], ['#ffffff', '#fdf0e6', '#cdd3ee']], [11, '#fffffc', 0, -.35, .3, .34, 0, 1, 0, D, DN], [14, '#fffffc', 0, .4, .3, .34, 0, 1, 0, D, DN],
  [17.2, '#fff1d8', 0, 1, .34, .34, 0, .7, .3, ['#74afea', '#a6cdf2', '#dbe3ea', '#ffe8bd'], ['#ffffff', '#fdecd8', '#d2c9e4']], [19.2, '#ffc5a9', 1, 1.7, .32, .42, 0, .2, 1, ['#5b4bae', '#bd579f', '#ff7f6c', '#ffc860'], ['#ffd790', '#ff947c', '#ac4f98']],
  [20.4, '#b078b8', 1, 1.9, .26, .26, 0, 0, 0, ['#2b2170', '#5b3696', '#a94c9a', '#f58a70'], ['#de769f', '#8b4b9c', '#54358a']], [21.4, '#5852b0', 1, .5, .26, .16, 0, 0, 0, N, NN], [24, '#5852b0', 1, .5, .26, .16, 0, 0, 0, N, NN],
].map((m) => m.map((v) => (typeof v === 'string' ? rgb(v) : Array.isArray(v) ? v.map(rgb) : v)));
export function momento(h) {
  h = ((h % 24) + 24) % 24; let i = 0; while (MOMENTOS[i + 1][0] <= h && i < MOMENTOS.length - 2) i++;
  const a = MOMENTOS[i], b = MOMENTOS[i + 1], k = (h - a[0]) / (b[0] - a[0]);
  const m = (p, q) => (Array.isArray(p) ? p.map((v, j) => m(v, q[j])) : mez(p, q, k)), [, color, luces, kx, ky, sombra, niebla, nubes, rayos, cielo, nube] = a.map((v, j) => m(v, b[j]));
  return {color, luces, kx, ky, sombra, niebla, nubes, rayos, cielo, nube, noche: Math.max(0, Math.min(1, (190 - color[0]) / 90))};
}
const CARA = [3, -84]; // el centro de la cara del reloj, desde su pie
export class Plaza {
  static async carga(base, atlas) {
    const json = await fetch(base + 'cosas.json').then((r) => r.json()), z = json.zona;
    const [cosas, luz, suelo, sueloLuz, rayo, rayoJ, per, perJ, agua, fondo] = await Promise.all([imagen(base + 'cosas.png'), imagen(base + 'cosas-luz.png'), imagen(base + 'suelo.png'), (!z || json.luzSuelo) && imagen(base + 'suelo-luz.png'), !z && imagen(base + 'rayos.png'), !z && fetch(base + 'rayos.json').then((r) => r.json()), atlas && imagen(atlas + '.png'), atlas && fetch(atlas + '.json').then((r) => r.json()), json.agua && imagen(base + 'agua.png'), json.fondo && imagen(base + 'fondo.png')]);
    return new Plaza({json, cosas, luz, suelo, sueloLuz, rayo, rayoJ, per, perJ, agua, fondo});
  }
  constructor(r) {
    Object.assign(this, r); this.e = {...DE_LA_PLAZA, ...(r.json.zona ? DE_UN_ESPACIO : {}), ...(r.json.zona || {})}; this.puestos = r.json.puestos || [];
    this.spr = r.json.spr; this.sil = this.silueta(r.cosas); this.silPer = r.per && this.silueta(r.per); this.pozos = {}; this.w = this.h = 0; this.abiertos = new Set(this.puestos.map((p) => p[0]));
    [this.nubes] = this.hazNubes(256, .56, 5); [this.bruma] = this.hazNubes(256, .5, 9);
    if (r.agua) { const [c, x] = lienzo(r.agua.width, r.agua.height); x.drawImage(r.agua, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; this.moja = new Uint8Array(c.width * c.height); this.gotas = []; for (let i = 0; i < this.moja.length; i++) if (d[i * 4 + 3]) { this.moja[i] = 1; if (azar(i * .37) < .02) this.gotas.push(i); } }
  }
  cuadroDe(k, x, y, t) { const an = this.e.anima[k]; return an ? an[1][Math.floor(t / 1000 * an[0] + (an[2] ? x * .37 + y * .11 : 0)) % an[1].length] : 0; } // en qué cuadro va algo que se mueve solo
  silueta(im) { const [c, x] = lienzo(im.width, im.height); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#34164f'; x.fillRect(0, 0, c.width, c.height); return c; }
  hazNubes(n, corte, sem) { // mancha que se repite sin costura, con borde escalonado
    const [c, x] = lienzo(n, n), d = x.createImageData(n, n), g = (i, j, m, s) => azar(((i % m) + m) % m * 31 + ((j % m) + m) % m * 57 + s), v = (px, py, m, s) => { const a = px / n * m, b = py / n * m, i = Math.floor(a), j = Math.floor(b); let u = a - i, w = b - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); return mez(mez(g(i, j, m, s), g(i + 1, j, m, s), u), mez(g(i, j + 1, m, s), g(i + 1, j + 1, m, s), u), w); };
    for (let y = 0; y < n; y++) for (let k = 0; k < n; k++) { const q = v(k, y * 1.0, 4, sem) * .6 + v(k, y, 9, sem + 7) * .28 + v(k, y, 20, sem + 13) * .12, i = (y * n + k) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = q > corte + .07 ? 255 : q > corte ? 150 : 0; }
    x.putImageData(d, 0, 0); return [c];
  }
  pozo(r, color) { // óvalo de luz en bandas planas, con la orilla de cada banda tramada
    const k = r + color; if (this.pozos[k]) return this.pozos[k];
    const w = r * 2, h = Math.round(r * 1.44), [c, x] = lienzo(w, h), d = x.createImageData(w, h), n = parseInt(color.slice(1), 16), rgb = [n >> 16, n >> 8 & 255, n & 255].map((v) => mez(v, 255, .3)), ban = [0, .2, .42, .64, .84, .97];
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const q = 1 - Math.hypot((i + .5 - r) / r, (y + .5 - h / 2) / (h / 2)); if (q <= 0) continue; const f = Math.min(1, q * 1.35) * 5, b = Math.min(5, Math.floor(f + (BAYER[(y & 3) * 4 + (i & 3)] - .5) * .5 + .5)), j = (y * w + i) * 4; d.data[j] = rgb[0]; d.data[j + 1] = rgb[1]; d.data[j + 2] = rgb[2]; d.data[j + 3] = 255 * ban[b]; }
    x.putImageData(d, 0, 0); return this.pozos[k] = c;
  }
  // cielo en cuatro franjas onduladas con la orilla tramada, y nubes con luz arriba a la izquierda
  pintaCielo(M) {
    const W = this.json.w, H = this.e.cielo, k = M.cielo.concat(M.nube).map((c) => c.map((v) => v >> 1)).join(); if (k === this.claveCielo) return; this.claveCielo = k; const lado = Math.sign(M.kx) * M.rayos;
    if (!this.cC) { [this.cC, this.xC] = lienzo(W, H); this.nub = NUBES.map((bol) => { const w = 76, h = 26, m = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let z = -1, l = 0; for (const [bx, by, r] of bol) { const dx = (x + .5 - bx) / r, dy = (y + .5 - by) / r, q = 1 - dx * dx - dy * dy; if (q > 0 && Math.sqrt(q) * r > z) { z = Math.sqrt(q) * r; l = -dx * .5 - dy * .8 + Math.sqrt(q) * .25; } } if (z >= 0 && y < 23) m[y * w + x] = y > 20 ? 3 : l > .42 ? 1 : l > -.06 ? 2 : 3; } const [c, cx] = lienzo(w, h); return {m, c, cx, w, h}; }); }
    const d = this.xC.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (y + Math.sin(x / 31) * 1.6 + Math.sin(x / 73 + 2) * 2.4 + lado * (.5 - x / W) * 16) / (H * .2197), b = Math.max(0, Math.min(3, Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] - .5) * .26))), i = (y * W + x) * 4, c = M.cielo[b]; d.data[i] = c[0]; d.data[i + 1] = c[1]; d.data[i + 2] = c[2]; d.data[i + 3] = 255; } this.xC.putImageData(d, 0, 0);
    for (const n of this.nub) { const e = n.cx.createImageData(n.w, n.h); for (let i = 0; i < n.m.length; i++) if (n.m[i]) { const c = M.nube[n.m[i] - 1]; e.data[i * 4] = c[0]; e.data[i * 4 + 1] = c[1]; e.data[i * 4 + 2] = c[2]; e.data[i * 4 + 3] = 255; } n.cx.putImageData(e, 0, 0); }
  }
  cielo(x, M, vx, vy, t) {
    this.pintaCielo(M); x.drawImage(this.cC, -vx, -vy); const W = this.json.w, pt = (X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(X) - vx, Math.round(Y) - vy, w, h); };
    if (M.noche > .3) {
      x.globalAlpha = (M.noche - .3) / .7; for (let i = 0; i < 96; i++) { const X = azar(i + 9) * W, Y = azar(i + 311) ** 1.3 * (this.e.cielo - 16), v = Math.sin(t / 700 + i * 2.7), g = i % 9 === 0; if (v < -.72) continue; pt(X, Y, 1, 1, v > .4 || g ? '#fff8d8' : '#b9a6ee'); if (g && v > .2) { pt(X - 1, Y, 3, 1, '#fff8d8'); pt(X, Y - 1, 1, 3, '#fff8d8'); } }
      const L = this.e.luna; for (const [r, a] of [[15, .1], [11, .14]]) { x.globalAlpha = a * M.noche; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); pt(L[0] - w, L[1] + j, w * 2 + 1, 1, '#ffe9b8'); } } x.globalAlpha = M.noche;
      for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j < 68 && (i - 4.5) ** 2 + (j + 3) ** 2 > 52) pt(L[0] + i, L[1] + j, 1, 1, (i - 4.5) ** 2 + (j + 3) ** 2 < 74 ? '#f2cf8e' : i + j < -6 ? '#fffdf0' : '#ffefbe');
      const f = t % 13000; if (f < 620) { const u = f / 620, X = W * .889 - Math.floor(t / 13000) % 4 * 130 - u * 92, Y = 4 + u * 30; for (let i = 0; i < 16; i++) { x.globalAlpha = (1 - i / 16) * (1 - u * .5) * M.noche; pt(X + i, Y - i * .33, 1, 1, i < 3 ? '#ffffff' : '#cfe2ff'); } }
      x.globalAlpha = 1;
    }
    NUBES.forEach((_, i) => { for (let k = 0; k < 2; k++) { const v = 2.2 + i % 3 * 1.3, X = ((i * 97 + k * 402 + t / 1000 * v) % (W + 90)) - 84, Y = 5 + (i * 7 + k * 11) % 23, n = this.nub[i]; x.drawImage(n.c, Math.round(X) - vx, Y - vy); } });
    if (M.noche < .1) for (let i = 0; i < 3; i++) { const X = (t / 1000 * 13 + 60 - i * 9) % (W + 260) - 60, Y = 26 - i % 2 * 5 + Math.sin(t / 900) * 2, a = Math.sin(t / 130 + i) > 0; x.globalAlpha = .75; if (a) { pt(X - 2, Y - 1, 2, 1, '#5a4a86'); pt(X, Y, 1, 1, '#5a4a86'); pt(X + 1, Y - 1, 2, 1, '#5a4a86'); } else { pt(X - 2, Y + 1, 1, 1, '#5a4a86'); pt(X - 1, Y, 3, 1, '#5a4a86'); pt(X + 2, Y + 1, 1, 1, '#5a4a86'); } x.globalAlpha = 1; }
  }
  mide(w, h) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; for (const k of ['S', 'D', 'G', 'T', 'V']) [this['c' + k], this['x' + k]] = lienzo(w, h); }
  // lista de lo que hay que dibujar en este instante: [z, dibuja(contexto, lámina), sombra?]
  lista(o) {
    const l = [], {spr, json, e} = this, t = o.t / 1000, noche = momento(o.hora).noche, pon = (k, x, y, op = {}) => l.push({k, x, y, z: op.z ?? y, f: op.f || 0, m: op.m, s: op.s, dy: op.dy || 0, a: op.a});
    for (const [k, x, y, op = {}] of json.cosas) {
      if (op.n && noche < .4 || op.d && noche > .6 || o.sin?.includes(k)) continue; // solo de noche, solo de día, o lo que el juego esconde un rato
      let f = op.f || 0; const an = e.anima[k];
      if (an) f = an[1][Math.floor(t * an[0] + (an[2] > 1 ? 1e3 - x / an[2] - y / an[2] * .6 : an[2] ? x * .37 + y * .11 : 0)) % an[1].length];
      else if (spr[k].f.length > 1 && this.puestos.some((p) => p[0] === k)) f = this.abiertos.has(k) ? 0 : 1;
      if (o.cuadro && k in o.cuadro) f = o.cuadro[k];
      pon(k === 'quiosco' && o.duerme ? 'quioscoDuerme' : k, x + (o.mueve?.[k] || 0), y, {...op, f});
      if (k === 'reloj') l.at(-1).hora = o.hora;
    }
    for (const [k, dx, dy, ti] of o.humos || e.humos) for (const c of json.cosas) { if (c[0] !== k || this.puestos.some((p) => p[0] === k) && !this.abiertos.has(k)) continue; for (let i = 0; i < 3; i++) { const u = (t * .42 + i / 3 + dx * .013) % 1; pon(ti, Math.round(c[1] + dx + u * 9 + Math.sin(u * 6 + i) * 2), Math.round(c[2] + dy - u * 26), {f: Math.min(5, Math.floor(u * 6)), z: c[2] + 1, s: 1, a: .9}); } }
    for (const [k, x, y, op] of o.extra || []) pon(k, x, y, op);
    if (noche < .3 && spr.mariposas) e.mariposas.forEach(([x, y], i) => pon('mariposas', Math.round(x + Math.sin(t * .6 + i * 1.7) * 17 + Math.sin(t * 1.7 + i) * 5), Math.round(y + Math.cos(t * .5 + i * 2.1) * 9), {f: i % 4 * 2 + (Math.sin(t * .9 + i * 2) > -.7 ? Math.floor(t * 8 + i) % 2 : 0), dy: Math.round(-9 - Math.sin(t * 3 + i) * 2), z: y + 40, s: 1}));
    for (const p of o.personas || []) l.push({p, x: p.x, y: p.y, z: p.z ?? p.y, dy: p.dy || 0});
    for (const c of o.cuerdas || e.cuerdas) l.push({c, z: c[6]});
    for (const b of o.palomas || []) pon('palomas', b[0], b[1], {f: b[2], m: b[3], dy: b[4] || 0, z: b[5]});
    if (o.gente) l.push(...o.gente); // lo que dibuja el juego: {fn, x, y, z, som: {c, fila, col, m}}
    return l.sort((a, b) => a.z - b.z);
  }
  uno(x, im, q, vx, vy) { // una cosa o una persona en su sitio
    let sx, sy, w, h, ox, oy;
    if (q.p) { const J = this.perJ.chars, c = q.p.c; sx = c % 6 * J.w + (q.p.col || 0) * 24; sy = Math.floor(c / 6) * J.h + (q.p.fila || 0) * 24; w = h = 24; ox = 12; oy = 23; h -= q.p.corte || 0; } else { const s = this.spr[q.k]; [sx, sy] = s.f[q.f] || s.f[0]; ({w, h, ox, oy} = s); }
    const m = q.m || q.p?.m; if (m) { x.save(); x.translate(Math.round(q.x) - vx, 0); x.scale(-1, 1); x.drawImage(im, sx, sy, w, h, -ox - (q.p ? 0 : 1), Math.round(q.y) + q.dy - oy - vy, w, h); x.restore(); } else x.drawImage(im, sx, sy, w, h, Math.round(q.x) - ox - vx, Math.round(q.y) + q.dy - oy - vy, w, h);
  }
  cuerda(x, c, vx, vy, t, noche) { // focos en fila que se mecen
    const [x0, y0, x1, y1, pan] = c, n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 11)), en = (u) => [x0 + (x1 - x0) * u - vx, y0 + (y1 - y0) * u + pan * 4 * u * (1 - u) + Math.sin(t / 700 + u * 5 + x0) * .6 - vy];
    x.fillStyle = '#2e1c40'; const lar = Math.ceil(Math.abs(x1 - x0) * 1.2); for (let i = 0; i <= lar; i++) { const [a, b] = en(i / lar); x.fillRect(Math.round(a), Math.round(b), 1, 1); }
    for (let i = 0; i < n; i++) { const [a, b] = en((i + .5) / n), X = Math.round(a), Y = Math.round(b) + 1; x.fillStyle = '#2e1c40'; x.fillRect(X - 1, Y, 3, 1); x.fillStyle = noche ? '#ffe47c' : '#e8c98a'; x.fillRect(X - 1, Y + 1, 3, 2); x.fillStyle = '#fffcd4'; x.fillRect(X - 1, Y + 1, 1, 1); x.fillStyle = noche ? '#ffc046' : '#a85a30'; x.fillRect(X, Y + 3, 1, 1); }
  }
  manecillas(x, q, hora, vx, vy) { // el bigote del reloj da la hora de verdad
    const h = hora / 12 * Math.PI * 2, m = hora % 1 * Math.PI * 2, X = Math.round(q.x) - vx + CARA[0], Y = Math.round(q.y) - vy + CARA[1]; 
    for (const [an, r, g, co] of [[m, 12, 1, '#8a2458'], [h, 8, 2, '#c63c62']]) { x.fillStyle = co; for (let i = -2; i <= r; i += .5) x.fillRect(Math.round(X + Math.sin(an) * i), Math.round(Y - Math.cos(an) * i), g, g); } x.fillStyle = '#d88e2c'; x.fillRect(X - 1, Y - 1, 3, 3); x.fillStyle = '#fff0a4'; x.fillRect(X - 1, Y - 1, 1, 1);
  }
  rayosDe(x, vx, vy, luz) { if (!this.rayoJ) return; const {w, h, en} = this.rayoJ; this.json.puestos.forEach(([k], i) => { if (this.abiertos.has(k)) x.drawImage(this.rayo, i * w, luz * h, w, h, en[i][0] - vx, en[i][1] - vy, w, h); }); } // el rayo del mosaico de cada vecino que ya volvió
  petalos(x, vx, vy, t) { // pétalos, hojas o plumitas: caen, planean y descansan un rato en el piso
    const {en, n: cu, col: [ca, cb]} = this.e.caen; for (let i = 0; i < (en.length && cu); i++) { const [tx, ty, an, al] = en[i % en.length], T = 9000 + azar(i) * 6000, u = ((t + azar(i + 40) * T) % T) / T, n = Math.floor((t + azar(i + 40) * T) / T), c = Math.min(1, u / .72), Y = ty - al * (1 - c) + 8 * azar(i + n * 7), X = tx + (azar(i * 3 + n) - .5) * an + c * 44 + Math.sin(c * 11 + i) * 7 * (1 - c), g = Math.sin(c * 26 + i) > 0 && u < .72; if (u > .95 && i % 2) continue; x.fillStyle = i % 3 ? ca : cb; x.fillRect(Math.round(X) - vx, Math.round(Y) - vy, g ? 1 : 2, 1); if (g) x.fillRect(Math.round(X) - vx, Math.round(Y) + 1 - vy, 1, 1); }
  }
  neblina(x, M, vx, vy, t, a, y0) { // manchas que pasan; arriba se deshacen de a poco
    const d = Math.floor(t / 120) % 512, {xT, cT, w, h} = this, Y = y0 - vy; if (Y > h) return; xT.globalAlpha = 1; xT.globalCompositeOperation = 'source-over'; xT.clearRect(0, 0, w, h); for (let i = -2; i < 3; i++) for (let j = 0; j < 4; j++) xT.drawImage(this.bruma, i * 512 + d - vx, j * 150 + 96 - vy, 512, 150);
    xT.globalCompositeOperation = 'destination-in'; const g = xT.createLinearGradient(0, Y, 0, Y + 42); for (let i = 0; i < 7; i++) { g.addColorStop(i / 7, `rgba(0,0,0,${i / 7})`); g.addColorStop((i + 1) / 7, `rgba(0,0,0,${i / 7})`); } g.addColorStop(1, '#000'); xT.fillStyle = g; xT.fillRect(0, 0, w, h); xT.globalCompositeOperation = 'source-over'; x.globalAlpha = a * M.niebla; x.drawImage(cT, 0, 0); x.globalAlpha = 1;
  }
  // el agua: devuelve lo que tiene arriba, tiembla, chispea y de noche alarga las luces
  pintaAgua(x, l, M, vx, vy, t, w, h) {
    const {xT, cT, moja, json: {w: W, h: H, luces}} = this, hay = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && moja[(Y | 0) * W + (X | 0)]; xT.globalCompositeOperation = 'source-over'; xT.globalAlpha = 1; xT.clearRect(0, 0, w, h); let algo = 0;
    for (const q of l) { if (q.c || (q.fn && q.som?.c == null) || q.s === 1 || q.y - vy > h + 10 || q.y - vy < -90 || q.x - vx > w + 90 || q.x - vx < -90) continue; let cerca = 0; for (let j = 2; j < 44 && !cerca; j += 6) cerca = hay(q.x, q.y + j) || hay(q.x - 10, q.y + j) || hay(q.x + 10, q.y + j); if (!cerca) continue; algo = 1; const y = Math.round(q.y) - vy + 1; xT.save(); xT.translate(0, y * 2 + (q.dy || 0)); xT.scale(1, -1); this.uno(xT, q.p || q.fn ? this.per : this.cosas, {...q, dy: 0, p: q.p || (q.fn && q.som)}, vx, vy); xT.restore(); }
    if (algo) { xT.globalCompositeOperation = 'destination-in'; xT.drawImage(this.agua, -vx, -vy); xT.globalCompositeOperation = 'source-over'; x.globalAlpha = .3; for (let y = 0; y < h; y += 2) x.drawImage(cT, 0, y, w, 2, Math.round(Math.sin(t / 420 + (y + vy) * .55) * 1.2), y, w, 2); x.globalAlpha = 1; }
    for (let i = 0; i < this.gotas.length; i++) { const T = 2600 + azar(i) * 2600, u = ((t + azar(i + 9) * T) % T) / T; if (u > .5) continue; const p = this.gotas[(i * 7 + Math.floor((t + azar(i + 9) * T) / T) * 13) % this.gotas.length], X = p % W, Y = p / W | 0, g = Math.round(1 + 3.4 * Math.sin(u * 2 * Math.PI)); if (X < vx - 6 || X > vx + w + 6 || Y < vy || Y > vy + h) continue; for (let k = -g; k <= g; k++) if (hay(X + k, Y)) { x.fillStyle = Math.abs(k) < g - 1 ? '#e8fffa' : '#90e5e8'; x.fillRect(X + k - vx, Y - vy, 1, 1); } }
  }
  luzEnAgua(x, l, M, vx, vy, t, w, h) { // cada luz cerca de la orilla baja en rayitas que tiemblan
    const {moja, json: {w: W, h: H, luces}} = this; for (const q of l) { const ls = !q.p && !q.c && !q.fn && luces[q.k]; if (!ls) continue; for (const [dx, dy, r, co] of ls) { const X = Math.round(q.x + dx), Y0 = Math.round(q.y); if (X < vx - 20 || X > vx + w + 20) continue; for (let j = 2; j < 58; j += 2) { const Y = Y0 + j; if (Y < vy || Y >= vy + h || Y >= H) continue; const g = Math.max(0, Math.round((r * .13 + 1) * (1 - j / 70) + Math.sin(t / 260 + j * .9 + X) * 1.6)), s = Math.round(Math.sin(t / 380 + j * .55) * 1.6); x.globalAlpha = .62 * M.luces * (1 - j / 62); x.fillStyle = j % 6 ? co : '#fffbe0'; for (let k = -g; k <= g; k++) { const A = X + k + s; if (A >= 0 && A < W && moja[Y * W + A]) x.fillRect(A - vx, Y - vy, 1, 1); } } } } x.globalAlpha = 1;
  }
  orilla(w, h) { // las esquinas de la vista se hunden en la sombra, en cinco pasos
    const k = w + 'x' + h; if (this.kO === k) return this.cO; this.kO = k; const [c, x] = lienzo(w, h), d = x.createImageData(w, h); this.cO = c;
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const q = Math.hypot((i + .5 - w / 2) / (w * .5), (y + .5 - h / 2) / (h * .52)), b = Math.max(0, Math.min(5, Math.floor((q - .84) * 11 + (BAYER[(y & 3) * 4 + (i & 3)] - .5) * .2 + .5))), j = (y * w + i) * 4; d.data[j] = 14; d.data[j + 1] = 8; d.data[j + 2] = 44; d.data[j + 3] = [0, 50, 100, 150, 200, 240][b]; }
    x.putImageData(d, 0, 0); return c;
  }
  haces(x, M, vx, vy, t) { // luz del sol que se cuela entre las copas
    const a = Math.max(0, 1 - M.noche * 1.6); if (a <= 0) return; x.globalCompositeOperation = 'lighter'; x.fillStyle = this.e.hazCol || '#ffe9a0';
    this.e.haces.forEach(([X, Y, an, al, inc], i) => { for (const [e, f] of [[0, .055], [an * .22, .055]]) { x.globalAlpha = f * a * (.78 + .22 * Math.sin(t / 2600 + i * 2.1)); x.beginPath(); x.moveTo(X + e * .6 - vx, Y - vy); x.lineTo(X + an * .6 - e * .6 - vx, Y - vy); x.lineTo(X + an + inc - e - vx, Y + al - vy); x.lineTo(X + inc + e - vx, Y + al - vy); x.fill(); } for (let k = 0; k < 5; k++) { const u = ((t / 9000 + azar(i * 5 + k)) % 1), px = X + inc * (1 - u) + azar(k + i * 9) * an + Math.sin(t / 900 + k) * 3, py = Y + al * (1 - u); x.globalAlpha = .5 * a * Math.sin(u * Math.PI); x.fillRect(Math.round(px - vx), Math.round(py - vy), 1, 1); } });
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  polen(x, M, vx, vy, t) { // polvo dorado que el viento lleva hacia la derecha
    const {n, en: [x0, y0, x1, y1], col: [a, b]} = this.e.polen, W = x1 - x0, H = y1 - y0; for (let i = 0; i < n; i++) { const v = 7 + azar(i) * 11, u = (azar(i + 30) * W + t / 1000 * v) % W, X = Math.round(x0 + u + Math.sin(t / 1700 + i) * 6 - vx), Y = Math.round(y0 + azar(i + 60) * H + Math.sin(t / 1100 + i * 2.3) * 5 - vy), g = Math.sin(t / 820 + i * 1.7); if (g < -.3) continue; x.globalAlpha = (g > .5 ? .95 : .55) * (1 - M.noche * 2); x.fillStyle = g > .5 ? b : a; x.fillRect(X, Y, 1, 1); } x.globalAlpha = 1;
  }
  rayos(x, M, vx, vy, t) { // luz de lado al amanecer (desde la derecha) y al atardecer (desde la izquierda)
    const l = Math.sign(M.kx) || 1, H = this.json.h, W = this.json.w, y0 = Math.max(0, this.e.cielo - 6); x.globalCompositeOperation = 'lighter'; x.fillStyle = l > 0 ? '#ff9c4a' : '#ffb0a0';
    for (let i = 0; i < 6; i++) { const a = 26 + azar(i + 3) * 44, p = -330 + i * 168 + azar(i) * 50 + Math.sin(t / 5200 + i) * 8, X = (v) => Math.round((l > 0 ? v : W - v) - vx); for (const [e, f] of [[0, .05], [7, .05]]) { x.globalAlpha = f * M.rayos * (.8 + .2 * Math.sin(t / 2300 + i * 1.7)); x.beginPath(); x.moveTo(X(p + e), y0 - vy); x.lineTo(X(p + a - e), y0 - vy); x.lineTo(X(p + a * 1.5 - e + 460), H - vy); x.lineTo(X(p + e + 460), H - vy); x.fill(); } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  // qué tan transparente va lo alto que tapa a `o.yo`: se desvanece y vuelve de a poco
  vela(q, o) {
    if (!o.yo || q.s || q.y <= o.yo.y || q.k === 'suelo') return 1; const k = q.k + q.x + '|' + q.y, s = this.spr[q.k], v = this.velas ||= new Map(); let tapa = false;
    if (s.h > 33 && Math.abs(q.x - o.yo.x) < s.w) { if (!this.bulto) { const [c, x] = lienzo(this.cosas.width, this.cosas.height); x.drawImage(this.cosas, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; this.bulto = new Uint8Array(c.width * c.height); for (let i = 0; i < this.bulto.length; i++) this.bulto[i] = d[i * 4 + 3] ? 1 : 0; }
      const f = s.f[q.f] || s.f[0]; let n = 0; for (const [dx, dy] of [[0, -4], [0, -10], [0, -16], [-5, -10], [5, -10]]) { const i = Math.round(o.yo.x + dx - q.x) * (q.m ? -1 : 1) + s.ox, j = Math.round(o.yo.y + dy - q.y) + s.oy; if (i >= 0 && j >= 0 && i < s.w && j < s.h && this.bulto[(f[1] + j) * this.cosas.width + f[0] + i]) n++; } tapa = n > 2; }
    let a = v.get(k) ?? 1; if (!tapa && a === 1) return 1; a += ((tapa ? .42 : 1) - a) * .16; if (a > .985) { v.delete(k); return 1; } v.set(k, a); return a;
  }
  // En el juego (o.juego): x ya viene puesto en (vx, vy) y agrandado; o.piso(), los fn de o.gente y o.encima() dibujan en coordenadas del mundo.
  dibuja(x, o) {
    const {w, h, vx, vy, t, hora} = o; this.mide(w, h); const M = momento(hora); if (this.e.aire) { const [c, u, d, n] = this.e.aire, k = mez(d * (1 - .55 * M.rayos), n, M.noche); M.cielo = M.cielo.map((v, j) => rgb(c[j]).map((p, i) => mez(v[i], p, k))); M.nube = M.nube.map((v, j) => rgb(u[j]).map((p, i) => mez(v[i], p, k))); } { const [d, n] = this.e.bruma; M.niebla = Math.max(M.niebla * (this.e.alba ?? 1), mez(d, n, M.noche)); } if (this.e.sol) M.kx += this.e.sol * (1 - Math.abs(M.kx) / 1.9) * (1 - M.noche); M.sombra *= this.e.sombra || 1; if (o.lluvia) { M.color = M.color.map((v, i) => v * [.84, .87, .94][i]); M.sombra *= .4; M.nubes = 0; M.rayos = 0; M.niebla = Math.max(M.niebla, .3); } const velo = this.e.velo && M.noche > .04 && this.e.velo, {xV} = this; const {xS, xD, xG, xT, spr, json} = this, l = this.lista(o), ve = (q) => { if (q.fn) return true; if (q.c) return Math.max(q.c[0], q.c[2]) > vx && Math.min(q.c[0], q.c[2]) < vx + w; const s = q.p ? {w: 24, h: 24, ox: 12, oy: 23} : spr[q.k]; return q.x + s.w > vx && q.x - s.w < vx + w && q.y + 12 > vy && q.y - s.oy < vy + h; };
    const mundo = (f) => { x.save(); x.translate(-vx, -vy); f(); x.restore(); }; x.imageSmoothingEnabled = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (!o.juego) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); } const alto = this.e.cielo, alCielo = vy < alto; if (alCielo) this.cielo(x, M, vx, vy, t); x.drawImage(this.suelo, -vx, -vy); this.rayosDe(x, vx, vy, 0); if (this.agua) this.pintaAgua(x, l, M, vx, vy, t, w, h);
    if (M.nubes > .05) { x.save(); x.beginPath(); x.rect(0, Math.max(0, alto - vy), w, h); x.clip(); x.globalAlpha = .1 * M.nubes; const d = Math.floor(t / 90) % 512; for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) { this.nubeO ||= this.silueta(this.nubes); x.drawImage(this.nubeO, i * 512 + d - vx, j * 512 + Math.floor(d / 2) - vy, 512, 512); } x.restore(); }
    // sombras: la silueta de cada cosa echada en el piso
    xS.setTransform(1, 0, 0, 1, 0, 0); xS.clearRect(0, 0, w, h);
    for (const q of l) { const pp = q.som || q.p; if (q.s || q.c || q.fn && !pp || q.y - 200 > vy + h || q.y + 60 < vy) continue; const s = pp ? null : spr[q.k]; let sx, sy, W = 24, H = 24, ox = 12, oy = 23; if (s) { [sx, sy] = s.f[q.f] || s.f[0]; W = s.w; H = s.h; ox = s.ox; oy = s.oy; } else { const J = this.perJ.chars; sx = pp.c % 6 * J.w + (pp.col || 0) * 24; sy = Math.floor(pp.c / 6) * J.h + (pp.fila || 0) * 24; } xS.setTransform(q.m || pp?.m ? -1 : 1, 0, -M.kx, M.ky, Math.round(q.x) - vx, Math.round(q.y) - vy - (pp ? 1 : 2)); xS.drawImage(s ? this.sil : this.silPer, sx, sy, W, H, -ox, -oy, W, H); }
    x.globalAlpha = M.sombra; x.drawImage(this.cS, 0, 0); x.globalAlpha = 1;
    if (M.niebla > .05) this.neblina(x, M, vx, vy, t, .62, this.e.niebla[0]);
    if (o.piso) mundo(o.piso);
    // cosas y personas; a la vez, lo que brilla se recorta con lo que tiene delante
    const noche = M.luces > .02; if (noche) { xG.globalCompositeOperation = 'source-over'; xG.clearRect(0, 0, w, h); if (this.sueloLuz) xG.drawImage(this.sueloLuz, -vx, -vy); this.rayosDe(xG, vx, vy, 1); if (this.agua) this.luzEnAgua(xG, l, M, vx, vy, t, w, h); }
    for (const q of l) {
      if (!ve(q)) continue;
      if (q.c) { this.cuerda(x, q.c, vx, vy, t, noche); if (noche) this.cuerda(xG, q.c, vx, vy, t, true); continue; }
      if (q.fn) { mundo(q.fn); if (noche && q.som) { xG.globalCompositeOperation = 'destination-out'; this.uno(xG, this.per, {p: q.som, x: q.x, y: q.y, dy: 0}, vx, vy); xG.globalCompositeOperation = 'source-over'; }
        if (noche && q.tapa) { xG.save(); xG.globalCompositeOperation = 'destination-out'; xG.translate(-vx, -vy); q.tapa(xG); xG.restore(); } continue; } // tapa(ctx): lo que esto oculta del brillo de los faroles
      if (!q.p) { const v = this.vela(q, o); if (v < 1) q.a = (q.a || 1) * v; }
      if (q.a) x.globalAlpha = q.a; this.uno(x, q.p ? this.per : this.cosas, q, vx, vy); if (q.hora !== undefined) this.manecillas(x, q, q.hora, vx, vy); x.globalAlpha = 1;
      if (noche) { xG.globalCompositeOperation = 'destination-out'; if (q.a) xG.globalAlpha = q.a * .6; this.uno(xG, q.p ? this.per : this.cosas, q, vx, vy); xG.globalAlpha = 1; xG.globalCompositeOperation = 'source-over'; if (!q.p && spr[q.k].luz) { xG.globalAlpha = q.a || 1; this.uno(xG, this.luz, q, vx, vy); xG.globalAlpha = 1; } if (q.hora !== undefined) this.manecillas(xG, q, q.hora, vx, vy); }
    }
    this.petalos(x, vx, vy, t);
    if (o.encima) mundo(o.encima);
    // luz del momento con un óvalo tibio bajo cada farol
    xD.globalCompositeOperation = 'source-over'; xD.globalAlpha = 1; xD.fillStyle = `rgb(${M.color.map(Math.round)})`; xD.fillRect(0, 0, w, h);
    if (alCielo) { // el cielo ya trae el color de la hora: ahí la luz es blanca, salvo donde lo tapa un techo
      xD.fillStyle = '#fff'; xD.fillRect(0, 0, w, Math.max(0, alto - vy)); xT.globalCompositeOperation = 'source-over'; xT.clearRect(0, 0, w, h); xT.drawImage(this.suelo, 0, 0, json.w, alto, -vx, -vy, json.w, alto); for (const q of l) if (q.k && q.y - spr[q.k].oy < alto && ve(q)) this.uno(xT, this.cosas, q, vx, vy);
      xT.globalCompositeOperation = 'source-in'; xT.fillStyle = `rgb(${M.color.map(Math.round)})`; xT.fillRect(0, 0, w, h); xD.drawImage(xT.canvas, 0, 0);
    }
    if (velo) { xV.globalCompositeOperation = 'source-over'; xV.globalAlpha = 1; xV.clearRect(0, 0, w, h); xV.fillStyle = velo[0]; xV.fillRect(0, Math.max(0, alto - vy), w, h); if (alCielo) { xV.drawImage(xT.canvas, 0, 0); xV.globalCompositeOperation = 'source-in'; xV.fillRect(0, 0, w, h); } xV.globalCompositeOperation = 'destination-out'; } // el velo tiñe la noche de un solo color y deja en paz lo que está iluminado
    const osc = Math.max(0, Math.min(1, (225 - M.color[1]) / 120));
    if (noche) for (const q of l) { const ls = !q.p && !q.c && !q.fn && (this.abiertos.has(q.k) || !this.puestos.some((p) => p[0] === q.k)) && json.luces[q.k]; if (!ls) continue; for (const [dx, dy, r, co, fu] of ls) { const X = q.x + dx - vx, Y = q.y + dy - vy; if (X + r < 0 || X - r > w || Y + r < -40 || Y - r > h + 40) continue; const p = this.pozo(r, co); xD.globalAlpha = fu * M.luces * osc * (.94 + .06 * Math.sin(t / 310 + q.x)); const a = [p, Math.round(X - r), Math.round(Y - p.height / 2 + r * .32)]; xD.drawImage(...a); if (velo) { xV.globalAlpha = xD.globalAlpha; xV.drawImage(...a); } } }
    if (noche) for (const p of o.personas || []) if (p.luz) { const c = this.pozo(38, '#ffe2b0'); xD.globalAlpha = .55 * M.luces * osc; xD.drawImage(c, Math.round(p.x - vx - 38), Math.round(p.y - vy - 34)); if (velo) { xV.globalAlpha = xD.globalAlpha; xV.drawImage(c, Math.round(p.x - vx - 38), Math.round(p.y - vy - 34)); } }
    if (noche) for (const c of o.cuerdas || this.e.cuerdas) for (const u of [.2, .5, .8]) { const p = this.pozo(40, '#ffcf87'); xD.globalAlpha = .7 * M.luces * osc; xD.drawImage(p, Math.round(mez(c[0], c[2], u) - vx - 40), Math.round(mez(c[1], c[3], u) + c[4] + 16 - vy)); }
    if (noche && o.brillos) { xD.globalCompositeOperation = 'lighter'; xD.globalAlpha = M.luces * osc; o.brillos((X, Y, r, co, a) => { X -= vx; Y -= vy; if (X + r < 0 || X - r > w || Y + r < 0 || Y - r > h) return; const g = xD.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${co},${a})`); g.addColorStop(.45, `rgba(${co},${a * .55})`); g.addColorStop(1, `rgba(${co},0)`); xD.fillStyle = g; xD.beginPath(); xD.ellipse(X, Y, r, r * .8, 0, 0, 7); xD.fill(); if (velo) { xV.globalAlpha = xD.globalAlpha; xV.fillStyle = g; xV.beginPath(); xV.ellipse(X, Y, r, r * .8, 0, 0, 7); xV.fill(); } }); xD.globalCompositeOperation = 'source-over'; }
    xD.globalAlpha = 1; x.globalCompositeOperation = 'multiply'; x.drawImage(this.cD, 0, 0); x.globalCompositeOperation = 'source-over'; if (velo) { x.globalCompositeOperation = 'color'; x.globalAlpha = velo[1] * M.noche; x.drawImage(this.cV, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    if (noche) {
      x.globalAlpha = M.luces; x.drawImage(this.cG, 0, 0); x.globalCompositeOperation = 'lighter';
      for (const q of l) { const ls = !q.p && !q.c && !q.fn && (this.abiertos.has(q.k) || !this.puestos.some((p) => p[0] === q.k)) && json.luces[q.k]; if (!ls) continue; for (const [dx, dy, r, co] of ls) { const p = this.pozo(Math.round(r * .5), co); x.globalAlpha = .13 * M.luces * osc; x.drawImage(p, Math.round(q.x + dx - vx - p.width / 2), Math.round(q.y + dy - vy - p.height / 2)); } }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      const {n: nl, en: [lx0, ly0, lx1, ly1], col: [la, lb]} = this.e.luciernagas; if (osc > .7) for (let i = 0; i < nl; i++) { const a = lx0 + azar(i) * ((lx1 || json.w) - lx0), b = ly0 + azar(i + 70) * ((ly1 || json.h) - ly0), X = Math.round(a + Math.sin(t / 1900 + i) * 15 - vx), Y = Math.round(b + Math.cos(t / 1500 + i * 2) * 9 - vy), v = Math.sin(t / 640 + i * 1.9); if (v < -.1) continue; x.fillStyle = v > .5 ? lb : la; x.fillRect(X, Y, 1, 1); if (v > .5) { x.globalAlpha = .4; x.fillStyle = la; x.fillRect(X - 1, Y, 3, 1); x.fillRect(X, Y - 1, 1, 3); x.globalAlpha = 1; } }
    }
    if (M.niebla > .05) this.neblina(x, M, vx, vy, t + 9e4, .17, this.e.niebla[1]);
    if (this.e.polen && M.noche < .5) this.polen(x, M, vx, vy, t);
    if (this.e.haces.length) this.haces(x, M, vx, vy, t);
    if (M.rayos > .05) this.rayos(x, M, vx, vy, t);
    if (this.e.vineta) { const [d, n] = this.e.vineta; x.globalAlpha = mez(d, n, M.noche); x.drawImage(this.orilla(w, h), 0, 0); x.globalAlpha = 1; }
  }
}
const NUBES = [[[14, 17, 8], [27, 13, 11], [43, 14, 10], [56, 18, 7]], [[12, 18, 7], [25, 15, 9], [37, 17, 8]], [[16, 18, 8], [31, 12, 12], [47, 16, 9], [61, 19, 6], [38, 18, 9]], [[10, 19, 5], [19, 16, 7], [29, 18, 6]]];
const MARIPOSAS = [[262, 330], [462, 326], [258, 446], [466, 440], [64, 214], [118, 208], [612, 214], [196, 480], [488, 496]], CEREZOS = [[20, 330, 70, 62], [34, 444, 60, 56], [690, 394, 60, 56], [106, 460, 26, 30], [210, 460, 26, 30]];
export const HUMOS = [['fragua', 0, -136, 'humo'], ['casitas', 26, -108, 'humo'], ['cafe', 10, -128, 'vapor'], ['sopa', -2, -68, 'vapor']];
export const CUERDAS = [[238, 431, 314, 431, 9, 0, 490], [314, 431, 406, 431, 10, 0, 490], [406, 431, 482, 431, 9, 0, 490], [459, 510, 622, 484, 9, 0, 509]]; // focos entre los faroles: x, y de cada punta, cuánto cuelga y en qué línea se ordena
const cada = (n) => Array.from({length: n}, (_, i) => i);
const DE_LA_PLAZA = {cielo: 66, bruma: [0, .14], alba: .4, vineta: [.26, .34], velo: ['#4638b8', .42], sol: .6, sombra: 1.2, luna: [268, 19], niebla: [142, 210], humos: HUMOS, cuerdas: CUERDAS, mariposas: MARIPOSAS, caen: {en: CEREZOS, n: 40, col: ['#ffc0dc', '#ff94c4']}, luciernagas: {n: 46, en: [0, 230], col: ['#b8f26a', '#fdffc0']}, haces: [], anima: {fuente: [9, cada(8)], reloj: [5, cada(8)], antorcha: [8, cada(4), 1], meta: [5, cada(3)]}};
const DE_UN_ESPACIO = {velo: null, sol: 0, sombra: 1, alba: 1, humos: [], cuerdas: [], mariposas: [], caen: {en: [], n: 0, col: ['', '']}, anima: {}};
