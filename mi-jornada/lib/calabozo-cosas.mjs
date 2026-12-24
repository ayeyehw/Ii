// Cachivaches: cosas perdidas de la oficina de arriba que terminaron en el calabozo. Llevas una sola, se usa con su botón y se
// recarga limpiando salas (como los objetos activos de Isaac, con cosas propias). Reglas y dibujos; el calabozo aplica el efecto.
// salas: cuántas hay que limpiar para volver a usarla.
export const COSAS = {
  reloj: {nom: 'Despertador de las 6:59', salas: 3, txt: 'Lo pararon de un manotazo. Todavía espera las siete, y los demás con él.', ms: 2300, jefe: 1100},
  botiquin: {nom: 'Botiquín con ranura', salas: 1, txt: 'Un corazón, quince monedas. La boleta se pide arriba.', precio: 15, cura: 1},
  timbre: {nom: 'Timbre del mesón', salas: 2, txt: 'Tócalo una vez. Vienen todos. Nadie atiende.', ms: 650, junta: 24, vel: 260, aturde: 1100},
  paraguas: {nom: 'Paraguas que nadie reclamó', salas: 3, txt: 'Lleva tres inviernos en objetos perdidos. Adentro llueven huesos.', ms: 2800, r: 24},
  sello: {nom: 'Sello de RECHAZADO', salas: 4, txt: 'Gastado en la C. Alguien tuvo un muy mal año.', alcance: 84, dano: 5, min: 13, remata: 0.35},
  termo: {nom: 'Termo de los lunes', salas: 3, txt: 'Seis segundos creyendo que puedes con todo. Después es lunes.', ms: 6000, corre: 1.3, pega: 0.7, bajon: 1700},
};
export const CLAVES = Object.keys(COSAS);
// La primera sale al limpiar tu primera sala; después, solo de los élites y de los desafíos, con suerte.
export const SUERTE_COSA = {elite: 0.4, reto: 0.5};
// azar: de 0 a 1. ya: la que llevas (nunca te ofrece la misma)
export function cualCosa(azar, ya = null) { const l = CLAVES.filter((k) => k !== ya); return l[Math.min(l.length - 1, Math.floor(azar * l.length))]; }
export const nuevaCosa = (k) => ({k, carga: COSAS[k].salas}); // recién encontrada viene lista
export const listaCosa = (c) => !!c && c.carga >= COSAS[c.k].salas;
export const cargarCosa = (c) => { if (c) c.carga = Math.min(COSAS[c.k].salas, c.carga + 1); return c; };

// ---------- dibujos ----------
const P = {k: '#1c1524', // borde
  a: '#7a1f2e', b: '#c8353f', c: '#f0706a', d: '#ffc2b0', // rojos
  e: '#4a5068', f: '#8791a8', g: '#c4ccda', h: '#f4f7fb', // metal y papel
  i: '#8a5a1c', j: '#d9942e', l: '#ffd45c', m: '#fff3b8', // bronce
  n: '#2c4a66', o: '#3f7fae', p: '#7cc0e0', q: '#c9ecf8', // azules
  r: '#4a2c1e', s: '#7d4d30', t: '#b57b4a', u: '#e0b07a', // madera
  v: '#2f5a44', w: '#4f9468', x: '#93cf8c'}; // verdes
export const DIBUJO = {
  reloj: ['..kkk....kkk..', '.kljik..kljik.', 'kljjik..kljjik', 'kjjikkkkkkjjik', '.kkkbbbbbbkkk.', '..kbcggggbbak.', '.kbcghhhhfbbak', '.kbghhkhhhfbak', '.kbghhkhhhfbak', '.kbghkkhkhfbak', '.kbghkhhhkfbak', '.kbbghhhhffaak', '..kbbgfffbaak.', '..kkaaaaaakk..', '.kekkkkkkkkek.', '.kk........kk.'],
  botiquin: ['....kkkkkk....', '...kfggggfk...', '...kfkkkkfk...', '.kkkkkkkkkkkk.', 'khhhhkeekhhggk', 'khhhhhhhhhhggk', 'khhhhhcbhhhgfk', 'khhhhhcbhhhgfk', 'khhhcccbbbhgfk', 'khhhbbbbbahgfk', 'khhhhhcbhhhgfk', 'khhhhhbahhhgfk', 'kggggggggggffk', 'kffffffffffeek', '.kkkkkkkkkkkk.'],
  timbre: ['......kk......', '.....kmlk.....', '.....kljk.....', '....kkkkkk....', '...kllljjik...', '..kmlllljjik..', '.kmmlllljjjik.', '.kmlllljjjjik.', 'kmlllljjjjjiik', 'kmllljjjjjjiik', 'kiiiiiiiiiiiik', '.kkkkkkkkkkkk.', '.kttssssssrrk.', '.krrrrrrrrrrk.', '..kkkkkkkkkk..'],
  paraguas: ['......kk......', '......kk......', '....kkookk....', '..kkpooonnkk..', '.kppooooonnnk.', 'kpppoooooonnnk', 'kppooookoonnnk', 'kkkokkkkkkokkk', '...k..kt.k....', '......kt......', '......kt......', '......kt......', '......ks.kk...', '......kskksk..', '.......kssk...', '........kk....'],
  sello: ['.....kkkk.....', '....kuttsk....', '...kuttttsk...', '...kuttttsk...', '...kttttssk...', '....kttssk....', '.....ktsk.....', '.....ktsk.....', '....kttssk....', '..kkkkkkkkkk..', '.kgfffffffeek.', '.kgfffffffeek.', '.kkkkkkkkkkkk.', '.kccbbbbbbaak.', '..kkkkkkkkkk..'],
  termo: ['....kkkkkk....', '....kgffek....', '....kgffek....', '...kkkkkkkk...', '...kxwwwvvk...', '..kxxwwwwvvk..', '..kxwwwwwvvkk.', '..khgggggffkek', '..khgggggffk.k', '..kxwwwwwvvk.k', '..kxwwwwwvvkek', '..kxwwwwwvvkk.', '..kxwwwwwvvk..', '..kwwwwwvvvk..', '...kkkkkkkk...'],
};
export function pintarCosas(crea = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h})) {
  return Object.fromEntries(CLAVES.map((k) => { const F = DIBUJO[k], c = crea(F[0].length, F.length), g = c.getContext('2d'); F.forEach((f, y) => [...f].forEach((q, x) => { if (P[q]) { g.fillStyle = P[q]; g.fillRect(x, y, 1, 1); } })); return [k, c]; }));
}
const px = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
// el paraguas abierto sobre tu cabeza: cada gajo cambia de tono al girar
export function dibujarParaguas(ctx, x, y, now, queda) {
  const ab = Math.min(1, queda / 180), R = Math.round(17 * ab), Y = Math.round(y - 30), g = Math.floor(now / 90) % 6; if (R < 3) return; px(ctx, x, Y, 1, 18, P.s); px(ctx, x - 1, Y, 1, 18, P.k);
  for (let i = -R; i <= R; i++) { const h = Math.round(Math.sqrt(R * R - i * i) * 0.62), gajo = (Math.floor((i + R) / (R * 2 + 1) * 6) + g) % 6, onda = ((i + R) % 6 === 0) ? 1 : 0; px(ctx, x + i, Y - h - 1, 1, h + 2 - onda, P.k); if (h > 1) { px(ctx, x + i, Y - h, 1, h - onda, [P.o, P.p, P.o, P.n, P.o, P.n][gajo]); px(ctx, x + i, Y - h, 1, 1, P.q); } }
  px(ctx, x - 1, Y - Math.round(R * 0.62) - 3, 2, 3, P.k);
}
// el timbrazo de tinta: cae de golpe, queda pegado al suelo y se borra
const LETRAS = {R: ['110', '101', '110', '101', '101'], E: ['111', '100', '110', '100', '111'], C: ['011', '100', '100', '100', '011'], H: ['101', '101', '111', '101', '101'], A: ['010', '101', '111', '101', '101'], Z: ['111', '001', '010', '100', '111'], D: ['110', '101', '101', '101', '110'], O: ['010', '101', '101', '101', '010']};
export function dibujarSello(ctx, x, y, e) { // e: ms desde que cayó
  if (e > 2600) return; const pal = 'RECHAZADO', w = pal.length * 4 + 5, h = 11, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2), col = e < 500 ? P.d : P.c, borra = Math.max(0, (e - 1700) / 900);
  const pinta = (i, j, firme) => { if (borra && ((i * 7 + j * 13) % 10) / 10 < borra) return; if (!firme && (i * 31 + j * 17) % 13 === 0) return; px(ctx, x0 + i, y0 + j - Math.round(i * 0.14) + 3, 1, 1, col); }; // tinta gastada y torcida
  for (let i = 0; i < w; i++) { pinta(i, 0); pinta(i, h - 1); } for (let j = 0; j < h; j++) { pinta(0, j); pinta(w - 1, j); }
  [...pal].forEach((L, n) => LETRAS[L].forEach((f, j) => [...f].forEach((b, i) => { if (b === '1') pinta(3 + n * 4 + i, 3 + j, true); })));
}
