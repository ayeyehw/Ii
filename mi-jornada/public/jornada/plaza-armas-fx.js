// Efectos de las armas en pixel: cortes, balas, impactos y el arma en la mano.
// Todo se pinta en bloques del tamaño de un pixel del mundo (s = zoom), con la paleta de los íconos de objetos.
// Ángulos en radianes (0 = derecha, π/2 = abajo). x, y en pixeles de pantalla.

// colores por calidad: [centro, borde]
const COLOR = [['#ffffff', '#a3a7c2'], ['#ffffff', '#d1d3e1'], ['#e6ffb0', '#3f943e'], ['#d8ecff', '#3f6fb0'], ['#f6dcff', '#7a4b9c'], ['#ffee83', '#e67839']];
const ELEMENTO = {brasa: 'fuego', bosque: 'hojas', guardian: 'agua'};
const TINTE = {fuego: ['#ffee83', '#de523e'], hojas: ['#c8f3df', '#3f943e'], agua: ['#c8f3ff', '#3f6fb0'],
  hielo: ['#effbff', '#5fb8e8'], luz: ['#fffbe0', '#f0c541'], sombra: ['#c9b6e8', '#3b2d5a'], arcano: ['#f3dcff', '#9b5fd6'], veneno: ['#e6ffb0', '#4fa63a'], rosa: ['#ffe3f1', '#e0679c']};
const PARTICULA = {fuego: ['#ffee83', '#f0b541', '#de523e'], hojas: ['#9dbd3b', '#3f943e', '#c8f3df'], agua: ['#c8f3ff', '#6fa2e0', '#3f6fb0'],
  hielo: ['#ffffff', '#bfe9ff', '#5fb8e8'], luz: ['#ffffff', '#fff3b0', '#f0c541'], sombra: ['#8a74b8', '#3b2d5a', '#1a1428'], arcano: ['#f3dcff', '#c08af0', '#7a4b9c'],
  veneno: ['#e6ffb0', '#9dd34a', '#4fa63a'], rosa: ['#ffe3f1', '#ff9ccb', '#e0679c']};

// Cuánto efecto lleva un arma según su calidad (0 gris … 5 naranja), su set, su elemento (el) y su forja (fo, +0 a +10).
// Forja +5: doble arco, chispas y brillo; +10: además el corte fantasma y más grueso.
export function estiloEfecto(q, set = null, {el = null, fo = 0} = {}) {
  const c = Math.max(0, Math.min(5, Number.isInteger(q) ? q : 0)), elemento = (TINTE[el] && el) || ELEMENTO[set] || null;
  const f = fo >= 10 ? 2 : fo >= 5 ? 1 : 0;
  const [centro, borde] = elemento && c >= 1 ? TINTE[elemento] : COLOR[c];
  return {q: c, arcos: c >= 3 || f ? 2 : 1, estela: c >= 1, chispas: c >= 2 || f > 0, brillo: c >= 3 || f > 0, temblor: (c >= 5 ? 4 : c >= 4 ? 2 : 0) + f, fantasma: c >= 5 || f >= 2,
    grosor: (c >= 4 ? 4 : c >= 2 ? 3 : 2) + (f >= 2 ? 1 : 0), centro, borde, elemento, forja: f};
}

// ruido fijo por número: las chispas no titilan al azar en cada cuadro
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const px = (ctx, x, y, s, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x / s) * s, Math.round(y / s) * s, s, s); };

function particulas(ctx, x, y, s, estilo, k, n, sem) {
  const cols = estilo.elemento ? PARTICULA[estilo.elemento] : [estilo.centro, estilo.borde];
  for (let i = 0; i < n; i++) {
    const r1 = hash(sem + i), r2 = hash(sem + i * 7.3), ang = r1 * Math.PI * 2, d = (2 + r2 * 8) * s * (0.4 + k);
    const el = estilo.elemento, sube = el === 'fuego' || el === 'luz' ? -k * 10 * s : el === 'agua' || el === 'hielo' || el === 'sombra' ? k * 8 * s : el === 'hojas' || el === 'veneno' || el === 'rosa' ? Math.sin(k * 6 + i) * 3 * s : 0;
    if (hash(sem + i * 3.1) < k * 0.7) continue; // se van apagando
    px(ctx, x + Math.cos(ang) * d, y + Math.sin(ang) * d + sube, s, cols[i % cols.length]);
  }
}

// Arco de un corte (también el giro de 360° y la estocada recta). t: ms desde el golpe; dur: lo que dura.
// El corte es una media luna: gruesa al medio, fina en las puntas, con el filo claro por fuera.
export function dibujarCorte(ctx, {x, y, a, arco = 120, alcance = 30, tipo = 'corte', t, dur = 220, estilo, zoom: s = 2, sem = 1}) {
  const k = Math.min(1, t / dur);
  if (k >= 1) return;
  ctx.save(); ctx.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
  const G = estilo.grosor + 1; // grosor máximo en bloques
  if (tipo === 'estocada') {
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, largo = alcance * (0.35 + 0.65 * Math.min(1, k * 3));
    for (let d = 5; d < largo; d += 0.7) {
      const u = d / largo, ancho = Math.max(0, Math.round((G - 1) * Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.8));
      for (let w = -ancho; w <= ancho; w++) px(ctx, x + (ux * d + vx * w * 0.8) * s, y + (uy * d + vy * w * 0.8) * s, s, Math.abs(w) < ancho || ancho === 0 ? estilo.centro : estilo.borde);
    }
    for (let d = 0; d < 3; d++) px(ctx, x + ux * (largo + d) * s, y + uy * (largo + d) * s, s, d === 2 ? estilo.borde : '#ffffff');
    if (estilo.chispas || estilo.elemento) particulas(ctx, x + ux * largo * s, y + uy * largo * s, s, estilo, k, 3 + estilo.q * 2, sem);
  } else {
    const ab = (arco >= 360 ? 2 * Math.PI : arco * Math.PI / 180), a0 = a - ab / 2, fin = a0 + ab * Math.min(1, k * 2.4);
    const ini = Math.max(a0, fin - ab * (estilo.estela ? 0.9 : 0.55));
    const pinta = (R, grosor, cCentro, cBorde) => {
      for (let g = ini; g <= fin; g += 0.6 / R) {
        const u = (g - ini) / Math.max(1e-6, fin - ini); // 0 cola, 1 punta
        const ancho = Math.max(1, Math.round(grosor * Math.sin(Math.min(1, u * 1.1) * Math.PI) ** 0.7));
        for (let w = 0; w < ancho; w++) px(ctx, x + Math.cos(g) * (R - w * 0.8) * s, y + Math.sin(g) * (R - w * 0.8) * s, s, w === 0 ? cCentro : w === ancho - 1 && ancho > 2 ? cBorde : (u > 0.45 ? cCentro : cBorde));
      }
    };
    // sombra suave para que se lea sobre el pasto claro
    ctx.save(); ctx.globalAlpha *= 0.25; ctx.translate(0, s); pinta(alcance * 0.85, G, '#1a1932', '#1a1932'); ctx.restore();
    pinta(alcance * 0.85, G, estilo.centro, estilo.borde);
    if (estilo.arcos > 1) pinta(alcance * 0.85 - G - 1.5, Math.max(1, G - 2), estilo.borde, estilo.borde);
    if (estilo.fantasma) { // imagen fantasma: el mismo corte, más grande y atrasado
      ctx.save(); ctx.globalAlpha *= 0.4; const R = alcance * 1.15;
      for (let g = a0; g <= a0 + ab * Math.max(0, Math.min(1, k * 2.4 - 0.3)); g += 0.6 / R) px(ctx, x + Math.cos(g) * R * s, y + Math.sin(g) * R * s, s, estilo.centro);
      ctx.restore();
    }
    if (estilo.brillo && k < 0.5) { const R = alcance * 0.85; px(ctx, x + Math.cos(fin) * R * s - s / 2, y + Math.sin(fin) * R * s - s / 2, s * 2, '#ffffff'); }
    if (estilo.chispas || estilo.elemento) particulas(ctx, x + Math.cos(fin) * alcance * 0.8 * s, y + Math.sin(fin) * alcance * 0.8 * s, s, estilo, k, 4 + estilo.q * 2, sem);
  }
  ctx.restore();
}

// Una bala en vuelo: flecha, piedra o bola de hechizo.
export function dibujarBala(ctx, {x, y, a, fam, estilo, t = 0, zoom: s = 2}) {
  const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
  const at = (d, w = 0) => [x + (ux * d + vx * w) * s, y + (uy * d + vy * w) * s];
  ctx.save();
  if (estilo.estela) { // estela detrás
    const largo = 4 + estilo.q * 2, desde = fam === 'arco' ? 5 : 2;
    for (let i = 0; i < largo; i++) { ctx.globalAlpha = 0.7 * (1 - i / largo); px(ctx, ...at(-desde - i), s, i < 2 ? estilo.centro : estilo.borde); if (estilo.q >= 3 && i < largo / 2) { px(ctx, ...at(-desde - i, 1), s, estilo.borde); px(ctx, ...at(-desde - i, -1), s, estilo.borde); } }
    ctx.globalAlpha = 1;
  }
  if (fam === 'arco') {
    for (let i = -4; i <= 2; i++) px(ctx, ...at(i), s, '#c27c4a');
    px(ctx, ...at(3), s, '#d1d3e1'); px(ctx, ...at(4), s, '#ffffff'); px(ctx, ...at(3, 1), s, '#686f99'); px(ctx, ...at(3, -1), s, '#686f99');
    px(ctx, ...at(-4, 1), s, estilo.centro); px(ctx, ...at(-4, -1), s, estilo.centro); px(ctx, ...at(-5, 1), s, estilo.borde); px(ctx, ...at(-5, -1), s, estilo.borde);
  } else if (fam === 'baston') {
    const pulso = Math.floor(t / 80) % 2;
    ctx.globalAlpha = 0.35; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9 + pulso * 3 && dx * dx + dy * dy > 4) px(ctx, x + dx * s, y + dy * s, s, estilo.borde);
    ctx.globalAlpha = 1; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const d = dx * dx + dy * dy; if (d <= 4) px(ctx, x + dx * s, y + dy * s, s, d <= 1 ? '#ffffff' : d <= 2 ? estilo.centro : estilo.borde); }
    if (estilo.elemento || estilo.chispas) particulas(ctx, ...at(-4), s, estilo, (t % 400) / 400, 3 + estilo.q, Math.floor(t / 400));
  } else {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx * dx + dy * dy < 2) px(ctx, x + dx * s, y + dy * s, s, dx === 0 && dy === 0 ? '#ffffff' : '#a3a7c2');
    px(ctx, ...at(-1, 0), s, estilo.centro);
  }
  ctx.restore();
}

// Golpe que acierta o bala que termina: un estallido que crece con la calidad.
export function dibujarImpacto(ctx, {x, y, estilo, t, dur = 260, zoom: s = 2, radio = 0, sem = 3}) {
  const k = Math.min(1, t / dur);
  if (k >= 1) return;
  ctx.save(); ctx.globalAlpha = k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5;
  const rayos = 4 + Math.min(4, estilo.q), R = 2 + k * (5 + estilo.q * 1.2), largo = 2 + Math.round(estilo.q / 2);
  for (let i = 0; i < rayos; i++) {
    const g = i / rayos * Math.PI * 2 + hash(sem) * 0.8;
    for (let d = 0; d < largo; d++) px(ctx, x + Math.cos(g) * (R + d) * s, y + Math.sin(g) * (R + d) * s, s, d === 0 ? estilo.centro : estilo.borde);
  }
  if (k < 0.35) { const c = k < 0.15 ? 2 : 1; for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c) px(ctx, x + dx * s, y + dy * s, s, dx || dy ? estilo.centro : '#ffffff'); }
  if (radio) { const Rr = radio * (0.4 + k * 0.6); for (let g = 0; g < Math.PI * 2; g += 0.7 / Rr) px(ctx, x + Math.cos(g) * Rr * s, y + Math.sin(g) * Rr * 0.6 * s, s, k < 0.4 ? estilo.centro : estilo.borde); }
  if (estilo.elemento || estilo.chispas) particulas(ctx, x, y, s, estilo, k, 5 + estilo.q * 2, sem);
  ctx.restore();
}

// El arma en la mano, girada hacia donde apunta. img + fr = [x, y, w, h] del ícono (16 px).
// carga 0–1 tensa el arco; prepara 0–1 hace brillar el arma antes de un golpe fuerte.
// dónde se agarra cada familia, como fracción de la diagonal del ícono desde el mango (abajo a la izquierda) hasta la punta
const AGARRE = {espada: 0.2, hacha: 0.22, martillo: 0.22, lanza: 0.38, baston: 0.3, tirador: 0.42, arco: 0.5, puño: 0.5};
// Las armas propias (art/armas/soulknight.py) tienen su hoja para la mano (plaza/armas-mano.png): dibujadas de lado apuntando a
// la derecha, al estilo Soul Knight, a su tamaño y sin girarlas 45°. Se agarran por el pixel del puño de cada familia y la mano
// del personaje (un puño de 3x3) va encima del mango.
const PUNO_PROPIA = {espada: [4, 4], lanza: [8, 4], martillo: [5, 5.5], arco: [6.5, 8], tirador: [4, 6.5], baston: [6, 5], pistola: [3, 7], escopeta: [5, 6.5], fusil: [8, 7]}; // las tres últimas: las de Remache (art/armero/armas.py)
const PIEL = ['#1d2235', '#ffae70', '#de8c69'];
function puno(ctx, x, y, s) {
  const X = Math.round(x) - s, Y = Math.round(y) - s;
  ctx.fillStyle = PIEL[0]; ctx.fillRect(X - s, Y, 5 * s, 3 * s); ctx.fillRect(X, Y - s, 3 * s, 5 * s);
  ctx.fillStyle = PIEL[1]; ctx.fillRect(X, Y, 3 * s, 2 * s); ctx.fillStyle = PIEL[2]; ctx.fillRect(X, Y + 2 * s, 3 * s, s);
}
export function dibujarArmaEnMano(ctx, {x, y, a, fam = 'espada', img, fr, carga = 0, prepara = 0, zoom: s = 2, swing = 0, forja = 0, t = 0, propia = false}) {
  if (!img || !fr) return;
  const [fx, fy, fw, fh] = fr, pu = propia && PUNO_PROPIA[fam], esc = pu ? s : s * 0.75 * Math.min(1, 22 / Math.max(fw, fh)); // las armas de 32 px quedan un poco más grandes que las de 16
  const g = AGARRE[fam] ?? 0.25, gx = pu ? -pu[0] * esc : -fw * g * esc, gy = pu ? -pu[1] * esc : -fh * (1 - g) * esc; // el punto de agarre queda en la mano
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  // los íconos apuntan arriba a la derecha (-45°): se gira hacia a y, mirando a la izquierda, se refleja para que no quede de cabeza
  ctx.rotate(a + swing);
  if (Math.cos(a) < 0) ctx.scale(1, -1);
  if (!pu) ctx.rotate(fam === 'arco' ? -Math.PI / 4 : Math.PI / 4); // los íconos van en diagonal; el arco se sostiene cruzado a la línea de tiro
  const dib = () => ctx.drawImage(img, fx, fy, fw, fh, gx, gy, fw * esc, fh * esc);
  dib();
  if (forja > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= (forja >= 2 ? 0.45 : 0.25) + 0.15 * Math.sin(t / 180); dib(); }
  if (prepara > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.35 * Math.sin(prepara * Math.PI * 6) ** 2; dib(); }
  ctx.restore();
  if (pu) puno(ctx, x, y, s);
  if (carga > 0) { // la cuerda tensa: puntitos que se juntan hacia la mano
    ctx.save(); ctx.globalAlpha = 0.5 + carga * 0.5;
    const n = 1 + Math.round(carga * 4);
    for (let i = 0; i < n; i++) px(ctx, x - Math.cos(a) * (2 + i) * s, y - Math.sin(a) * (2 + i) * s, s, carga >= 0.99 ? '#ffee83' : '#fff8e6');
    ctx.restore();
  }
}

// Cortes dibujados por artistas (packs Slashes y Frost Knight, de Frostwindz), en ./plaza/cortes.png.
// La calidad baja sin set se queda con el corte dibujado en código (dibujarCorte).
const COLOR_SET = {brasa: 'rojo', bosque: 'verde', guardian: 'azul'};
export function claveCorte({fam, q = 0, set = null, combo = 1}) {
  if (fam !== 'espada' && fam !== 'hacha') return null;
  if ((Number(q) || 0) < 2 && !COLOR_SET[set]) return null;
  const anim = fam === 'hacha' ? 'barrido' : 'luna';
  let color = COLOR_SET[set] || (q >= 4 ? 'oro' : q >= 3 ? 'morado' : 'blanco');
  if (set === 'guardian' && anim === 'luna') color = 'hielo';
  return {anim: `${anim}_${color}`, espejo: fam === 'espada' && combo === 2, cruz: fam === 'espada' && combo === 3};
}

// t y dur en ms; img y cortes = cortes.png y cortes.json ya cargados.
export function dibujarCorteSprite(ctx, {x, y, a, t, dur = 260, img, cortes, clave, zoom: s = 2}) {
  const an = clave && cortes?.anims?.[clave.anim];
  if (!an || !img || t < 0 || t >= dur) return false;
  const [fx, fy, w, h, ox, oy] = an.fr[Math.min(an.fr.length - 1, Math.floor(t / dur * an.fr.length))];
  for (const espejo of clave.cruz ? [false, true] : [clave.espejo]) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a);
    if (espejo) ctx.scale(1, -1);
    ctx.rotate(-an.dir); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, fx, fy, w, h, ox * s, oy * s, w * s, h * s); ctx.restore();
  }
  return true;
}
