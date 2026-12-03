// Inventario como cuaderno dibujado en pixel art (misma escala de pixel que el juego).
// Todo se pinta en un canvas: el cuaderno, las casillas, los íconos y el papelito de descripción.
// Maqueta: objetos de ejemplo, todavía no habla con el servidor.
import {charCanvas, frameCanvas, FONT} from './plaza-gfx.js?v=8';

const $ = (id) => document.getElementById(id);
const STAT = [['vida', 'Vida'], ['fue', 'Fuerza'], ['agi', 'Agilidad'], ['agu', 'Aguante'], ['int', 'Intelecto'], ['cri', 'Crítico'], ['vel', 'Velocidad']];
const STAT_N = Object.fromEntries(STAT);
const SLOT_NAME = {cabeza: 'Cabeza', collar: 'Cuello', hombros: 'Hombros', capa: 'Espalda', pecho: 'Pecho', manos: 'Manos', piernas: 'Piernas', pies: 'Pies', anillo: 'Dedo', arma: 'Mano principal', secundaria: 'Mano secundaria', abalorio: 'Abalorio'};
const SIL = {cabeza: 'casco', collar: 'collar', hombros: 'hombreras', capa: 'capa', pecho: 'peto', manos: 'guantes', piernas: 'pantalones', pies: 'botas', anillo1: 'anillo', anillo2: 'anillo', arma: 'baston', secundaria: 'escudo', abalorio: 'abalorio'};
const TABS = [['todo', 'mochila'], ['equipo', 'peto'], ['consumible', 'pocion_roja'], ['material', 'madera'], ['otro', 'llave']];
const TAB_NAME = {todo: 'Todo', equipo: 'Equipo', consumible: 'Consumibles', material: 'Materiales', otro: 'Otros'};
// colores sobre papel (más oscuros que en WoW para que se lean en crema)
const QC = ['#7d7468', '#3b2a2a', '#2f7d2b', '#245f9e', '#7a3aa8', '#b9561a'];
const INK = '#3b2a2a', INK2 = '#8a6a4a', TEAL = '#307068', GOOD = '#2f7d2b', BAD = '#b23a3a';

// ---- objetos de ejemplo ----
let uid = 0;
const it = (o) => ({uid: ++uid, q: 1, n: 1, ...o});
const BAG = [
  it({icon: 'casco', name: 'Yelmo del Guardián', q: 3, cat: 'equipo', tipo: 'Placas', slot: 'cabeza', ilvl: 24, st: {agu: 9, fue: 6}, liga: 'al_equipar', serie: 12, por: 'Diego', hist: ['Encontrado en un cofre del bosque', 'Intercambiado a ti'], txt: 'Todavía huele a lluvia de la plaza.', precio: 42}),
  it({icon: 'peto', name: 'Coraza de hierro', q: 1, cat: 'equipo', tipo: 'Placas', slot: 'pecho', ilvl: 12, st: {agu: 5}, precio: 8}),
  it({icon: 'hombreras', name: 'Hombreras del Oso', q: 2, cat: 'equipo', tipo: 'Placas', slot: 'hombros', ilvl: 16, st: {fue: 4, agu: 4}, serie: 87, por: 'Camila', precio: 15}),
  it({icon: 'guantes', name: 'Guantes de jardinero', q: 1, cat: 'equipo', tipo: 'Cuero', slot: 'manos', ilvl: 8, st: {agi: 2}, txt: 'Con tierra del huerto en las costuras.', precio: 3}),
  it({icon: 'botas', name: 'Botas del Halcón', q: 2, cat: 'equipo', tipo: 'Cuero', slot: 'pies', ilvl: 15, st: {agi: 5, cri: 2}, serie: 33, por: 'Luis', precio: 14}),
  it({icon: 'capa', name: 'Capa del Alba', q: 4, cat: 'equipo', tipo: 'Tela', slot: 'capa', ilvl: 30, st: {agi: 8, agu: 6, cri: 4}, set: 'Vestimenta del Alba', liga: 'al_recoger', serie: 3, por: 'ti', hist: ['Botín del evento de la fuente'], txt: 'Se mueve aunque no haya viento.', precio: 90}),
  it({icon: 'anillo', name: 'Anillo de jade', q: 3, cat: 'equipo', tipo: 'Anillo', slot: 'anillo', ilvl: 22, st: {int: 6, vel: 3}, serie: 5, por: 'Sofía', precio: 38}),
  it({icon: 'collar', name: 'Colgante de amatista', q: 2, cat: 'equipo', tipo: 'Collar', slot: 'collar', ilvl: 14, st: {int: 4}, precio: 12}),
  it({icon: 'abalorio', name: 'Ojo del Mago', q: 5, cat: 'equipo', tipo: 'Abalorio', slot: 'abalorio', ilvl: 40, st: {int: 14, cri: 8}, unico: true, liga: 'al_recoger', serie: 1, por: 'ti', hist: ['Botín único: último en pie en la lluvia de bombas'], txt: '¡Ayyy, se me paróoo!, gritó quien lo tuvo antes.', precio: 0}),
  it({icon: 'escudo', name: 'Escudo de la plaza', q: 2, cat: 'equipo', tipo: 'Escudo', slot: 'secundaria', ilvl: 13, st: {agu: 6}, precio: 11}),
  it({icon: 'arco', name: 'Arco de sauce', q: 1, cat: 'equipo', tipo: 'Arco', slot: 'arma', ilvl: 10, st: {agi: 4}, dmg: '3–6', precio: 6}),
  it({icon: 'baston', name: 'Bastón del Búho', q: 3, cat: 'equipo', tipo: 'Bastón', slot: 'arma', ilvl: 25, st: {int: 10, vel: 4}, dmg: '5–9', serie: 21, por: 'Mateo', precio: 44}),
  it({icon: 'pantalones', name: 'Pantalones de lino', q: 0, cat: 'equipo', tipo: 'Tela', slot: 'piernas', ilvl: 4, st: {}, precio: 1}),
  it({icon: 'pocion_roja', name: 'Poción de vida', q: 1, cat: 'consumible', tipo: 'Poción', n: 5, uso: 'Recupera 3 corazones.', precio: 2}),
  it({icon: 'pocion_azul', name: 'Poción de rapidez', q: 2, cat: 'consumible', tipo: 'Poción', n: 2, uso: 'Corres más rápido durante 20 s.', precio: 4}),
  it({icon: 'pocion_verde', name: 'Tónico del huerto', q: 2, cat: 'consumible', tipo: 'Poción', n: 3, uso: 'Tus cultivos crecen el doble de rápido hoy.', precio: 5}),
  it({atlas: 'item_bomba', name: 'Bomba', q: 1, cat: 'consumible', tipo: 'Lanzable', n: 4, uso: 'Lánzala: 2 de daño en área.', precio: 2}),
  it({atlas: 'item_fuego', name: 'Fuego', q: 1, cat: 'consumible', tipo: 'Lanzable', n: 2, uso: 'Quema el suelo un rato.', precio: 2}),
  it({icon: 'pergamino', name: 'Pergamino de regreso', q: 2, cat: 'consumible', tipo: 'Pergamino', n: 1, uso: 'Te lleva a la plaza.', precio: 6}),
  it({icon: 'trigo', name: 'Trigo', q: 1, cat: 'material', tipo: 'Cultivo', n: 34, precio: 1}),
  it({icon: 'madera', name: 'Madera de roble', q: 1, cat: 'material', tipo: 'Naturaleza', n: 18, precio: 1}),
  it({icon: 'mineral', name: 'Mineral de oro', q: 2, cat: 'material', tipo: 'Naturaleza', n: 6, precio: 4}),
  it({atlas: 'item_diamante', name: 'Diamante', q: 3, cat: 'material', tipo: 'Gema', n: 1, precio: 25}),
  it({icon: 'pez', name: 'Pez luna', q: 3, cat: 'material', tipo: 'Pesca', n: 1, txt: 'Solo pica de noche cuando llueve.', precio: 18}),
  it({atlas: 'item_rosa', name: 'Rosa', q: 1, cat: 'otro', tipo: 'Coleccionable', n: 3, uso: 'Regálala a alguien.', precio: 1}),
  it({icon: 'llave', name: 'Llave de bronce', q: 2, cat: 'otro', tipo: 'Llave', n: 1, uso: 'Abre un cofre escondido del bosque.', precio: 0}),
  it({icon: 'cofre', name: 'Cofre misterioso', q: 3, cat: 'otro', tipo: 'Cofre', n: 1, uso: 'Ábrelo para ver qué hay.', precio: 0}),
  it({icon: 'bota_vieja', name: 'Bota vieja', q: 0, cat: 'otro', tipo: 'Basura', n: 1, txt: 'Alguien la perdió en la fuente.', precio: 1}),
];
const EQ = {};
for (const [k, uidOf] of [['cabeza', 1], ['capa', 6], ['abalorio', 9], ['pies', 5]]) { const i = BAG.findIndex((x) => x.uid === uidOf); EQ[k] = BAG.splice(i, 1)[0]; }
const BAG_SIZE = 30;


// ---- hojas de sprites ----
const art = {};
const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
async function load() {
  if (art.ui) return;
  [art.ui, art.uiMap, art.obj, art.objMap] = await Promise.all([loadImg('./plaza/ui.png?v=1'), fetch('./plaza/ui.json?v=1').then((r) => r.json()), loadImg('./plaza/objetos.png?v=1'), fetch('./plaza/objetos.json?v=1').then((r) => r.json())]);
}

// ---- dibujo ----
const cv = () => $('invCv');
let ctx, U = 2, OX = 0, OY = 0, hits = [], open = false, tab = 'todo', sel = null, selKey = null, tipRect = null;
const BW = 320, BH = 172;
function layout() {
  const c = cv(), dpr = Math.min(3, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  // pixeles físicos enteros por pixel del juego: nítido y lo más grande que quepa
  U = Math.max(1, Math.floor(Math.min((w - 12) / (BW + 36), (h - 8) / (BH + 16)) * dpr)); OX = Math.round((c.width - BW * U) / 2 - 12 * U); OY = Math.round((c.height - BH * U) / 2 + 6 * U);
}
const X = (x) => OX + x * U, Y = (y) => OY + y * U;
function spr(name, x, y, {flipX = false, alpha = 1} = {}) {
  const f = art.uiMap[name]; if (!f) return; const [sx, sy, w, h] = f;
  ctx.globalAlpha = alpha;
  if (flipX) { ctx.save(); ctx.translate(X(x) + w * U, Y(y)); ctx.scale(-1, 1); ctx.drawImage(art.ui, sx, sy, w, h, 0, 0, w * U, h * U); ctx.restore(); }
  else ctx.drawImage(art.ui, sx, sy, w, h, X(x), Y(y), w * U, h * U);
  ctx.globalAlpha = 1;
}
function icon(item, x, y, {alpha = 1, gray = false} = {}) { // 16x16 centrado en (x,y)
  ctx.globalAlpha = alpha;
  if (gray) ctx.filter = 'grayscale(1) brightness(.55) sepia(.6)';
  if (item.icon && art.objMap[item.icon]) { const [sx, sy, w, h] = art.objMap[item.icon]; ctx.drawImage(art.obj, sx, sy, w, h, X(x - Math.floor(w / 2)), Y(y - Math.floor(h / 2)), w * U, h * U); }
  else if (item.atlas) { const f = frameCanvas(item.atlas, 1); ctx.drawImage(f, X(x - Math.floor(f.width / 2)), Y(y - Math.floor(f.height / 2)), f.width * U, f.height * U); }
  ctx.filter = 'none'; ctx.globalAlpha = 1;
}
function text(t, x, y, {size = 8, color = INK, align = 'left', weight = 600, outline = null} = {}) {
  ctx.font = `${weight} ${Math.round(size * U)}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if (outline) { ctx.fillStyle = outline; const o = U / 2; for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) ctx.fillText(t, X(x) + dx, Y(y) + dy); }
  ctx.fillStyle = color; ctx.fillText(t, X(x), Y(y));
  return ctx.measureText(t).width / U;
}
const hit = (x, y, w, h, fn) => hits.push({x, y, w, h, fn});

function slot(item, x, y, {key = null, onTap}) {
  spr('casilla', x, y);
  if (item) {
    icon(item, x + 10, y + 10);
    if (item.q >= 2) { ctx.fillStyle = QC[item.q]; ctx.fillRect(X(x + 3), Y(y + 3), 3 * U, U); ctx.fillRect(X(x + 3), Y(y + 3), U, 3 * U); }
    if (item.n > 1) { ctx.font = `700 ${Math.round(7 * U)}px ${FONT}`; const tw = Math.ceil(ctx.measureText(String(item.n)).width / U); ctx.fillStyle = '#f6e8c4'; ctx.fillRect(X(x + 17 - tw - 1), Y(y + 12), (tw + 2) * U, 7 * U); text(String(item.n), x + 17, y + 18, {size: 7, color: INK, align: 'right', weight: 700}); }
    if (item.unico) { const k = (Math.sin(performance.now() / 300) + 1) / 2; ctx.fillStyle = `rgba(240,181,65,${0.15 + k * 0.25})`; ctx.fillRect(X(x + 2), Y(y + 2), 16 * U, 16 * U); }
  } else if (key && SIL[key]) icon({icon: SIL[key]}, x + 10, y + 10, {alpha: 0.35, gray: true});
  if (item && sel === item) spr('seleccion', x - 2, y - 2);
  hit(x, y, 20, 20, onTap);
}

const sum = () => { const s = {vida: 5, fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0}; for (const i of Object.values(EQ)) for (const [k, v] of Object.entries(i.st || {})) s[k] += v; s.vida += Math.min(3, Math.floor(s.agu / 6)); return s; };
const ilvl = () => { const e = Object.values(EQ); return e.length ? Math.round(e.reduce((a, i) => a + i.ilvl, 0) / e.length) : 0; };

function draw() {
  if (!open) return;
  const c = cv(); hits = [];
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(14,10,18,.7)'; ctx.fillRect(0, 0, c.width, c.height);
  // pestañas de estadísticas (salen por detrás del borde derecho)
  // marcadores de categoría arriba de la página izquierda (detrás del cuaderno)
  TABS.forEach(([k, ic], i) => {
    const x = 18 + i * 24, on = tab === k, y = on ? -8 : -5;
    spr(on ? 'pestana_on' : 'pestana', x, y); spr(on ? 'pestana_on' : 'pestana', x, y + 6);
    hit(x, -8, 20, 14, () => { tab = k; sel = null; draw(); });
  });
  spr('cuaderno', 0, 0);
  const s = sum();
  STAT.forEach(([k], i) => { const y = 14 + i * 18; spr('stat', BW - 12, y); spr('st_' + k, BW - 8, y + 3); text(String(s[k]), BW + 14, y + 11, {size: 8, color: '#fff6dc', align: 'right', weight: 700}); hit(BW - 12, y, 30, 15, () => note(STAT_N[k] + ': ' + s[k])); });
  TABS.forEach(([k, ic], i) => { const x = 18 + i * 24, on = tab === k; icon({icon: ic}, x + 10, on ? -2 : 1, {alpha: on ? 1 : 0.75}); });
  // página izquierda: mochila
  text(TAB_NAME[tab], 18, 17, {size: 8, color: TEAL, weight: 700});
  const list = BAG.filter((i) => tab === 'todo' || i.cat === tab);
  const rows = 5, cols = 6;
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const item = list[r * cols + q]; slot(item, 17 + q * 22, 22 + r * 22, {onTap: () => pick(item || null)}); }
  ctx.fillStyle = '#f0b541'; ctx.fillRect(X(18), Y(140), 5 * U, 5 * U); ctx.fillStyle = '#c27c1a'; ctx.fillRect(X(19), Y(144), 4 * U, U);
  text(String(window.__pz?.S?.coins ?? 0), 26, 145, {size: 8, weight: 700});
  text(`${BAG.length}/${BAG_SIZE}`, 148, 145, {size: 7, color: INK2, align: 'right'});
  // página derecha: personaje con su equipo
  const look = window.__pz?.S?.look?.c ?? 0, ch = charCanvas(look, {size: 24});
  ctx.fillStyle = 'rgba(122,74,62,.18)'; ctx.beginPath(); ctx.ellipse(X(236), Y(96), 22 * U, 5 * U, 0, 0, 7); ctx.fill();
  ctx.drawImage(ch, X(200), Y(26), 72 * U, 72 * U);
  text('Nivel de objeto ' + ilvl(), 236, 112, {size: 7, color: INK2, align: 'center'});
  const L = ['cabeza', 'collar', 'hombros', 'capa', 'pecho'], R = ['manos', 'piernas', 'pies', 'anillo1', 'anillo2'], B = ['arma', 'secundaria', 'abalorio'];
  L.forEach((k, i) => slot(EQ[k], 172, 22 + i * 22, {key: k, onTap: () => EQ[k] && pick(EQ[k], k)}));
  R.forEach((k, i) => slot(EQ[k], 280, 22 + i * 22, {key: k, onTap: () => EQ[k] && pick(EQ[k], k)}));
  B.forEach((k, i) => slot(EQ[k], 204 + i * 22, 122, {key: k, onTap: () => EQ[k] && pick(EQ[k], k)}));
  // cerrar: una esquina doblada arriba a la derecha
  ctx.fillStyle = '#c9a874'; ctx.fillRect(X(BW - 22), Y(5), 10 * U, 10 * U); text('×', BW - 17, 13, {size: 9, color: INK, align: 'center', weight: 700});
  hit(BW - 24, 3, 14, 14, close);
  tipRect = null; if (sel) drawTip();
  if (Object.values(EQ).some((i) => i.unico) || BAG.some((i) => i.unico)) requestAnimationFrame(draw);
}

// ---- papelito de descripción ----
function tipLines(i, cmp) {
  const L = [];
  const add = (t, o = {}) => L.push({t, ...o});
  add(i.name, {color: QC[i.q], size: 9, weight: 700});
  if (i.unico) add('Único: solo existe uno', {color: QC[5]});
  if (i.liga === 'al_recoger') add('Se liga al recogerlo', {color: INK2}); else if (i.liga === 'al_equipar') add('Se liga al equiparlo', {color: INK2});
  if (i.cat === 'equipo') { const w = SLOT_NAME[i.slot]; add(w, {right: w === i.tipo ? '' : i.tipo}); } else add(i.tipo, {right: i.n > 1 ? 'x' + i.n : ''});
  if (i.dmg) add(i.dmg + ' de daño');
  for (const [k, v] of Object.entries(i.st || {})) { const d = cmp ? v - (cmp.st?.[k] || 0) : 0; add(`+${v} ${STAT_N[k]}`, {right: cmp && d ? (d > 0 ? '+' : '') + d : '', rcolor: d > 0 ? GOOD : BAD}); }
  if (cmp) for (const [k, v] of Object.entries(cmp.st || {})) if (!(k in (i.st || {}))) add(`−${v} ${STAT_N[k]}`, {color: BAD});
  if (i.uso) add('Usar: ' + i.uso, {color: GOOD, wrap: true});
  if (i.set) { add(i.set + ' (1/4)', {color: TEAL, gap: 3}); add('(2) +5 Agilidad', {color: INK2}); }
  if (i.txt) add('“' + i.txt + '”', {color: '#9a6a3a', wrap: true, gap: 3});
  if (i.serie) add(`#${i.serie}${i.unico ? ' de 1' : ''} · lo encontró ${i.por}`, {color: INK2, size: 7, gap: 3});
  for (const h of i.hist || []) add(h, {color: INK2, size: 7, wrap: true});
  add(i.precio ? `Se vende por ${i.precio}` : 'No se puede vender', {color: INK2, size: 7, gap: 3});
  return L;
}
function wrapLines(lines, maxW) {
  const out = [];
  for (const l of lines) {
    const size = l.size || 8; ctx.font = `${l.weight || 600} ${Math.round(size * U)}px ${FONT}`;
    if (!l.wrap) { out.push(l); continue; }
    let cur = '', first = true;
    for (const w of l.t.split(' ')) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width / U > maxW && cur) { out.push({...l, t: cur, gap: first ? l.gap : 0}); cur = w; first = false; } else cur = t; }
    if (cur) out.push({...l, t: cur, gap: first ? l.gap : 0});
  }
  return out;
}
function nine(name, x, y, w, h, b) { // 9-slice con bordes de b pixeles
  const [sx, sy, sw, sh] = art.uiMap[name], D = (ax, ay, aw, ah, dx, dy, dw, dh) => ctx.drawImage(art.ui, sx + ax, sy + ay, aw, ah, X(dx), Y(dy), dw * U, dh * U);
  const mw = sw - 2 * b, mh = sh - 2 * b;
  D(0, 0, b, b, x, y, b, b); D(sw - b, 0, b, b, x + w - b, y, b, b); D(0, sh - b, b, b, x, y + h - b, b, b); D(sw - b, sh - b, b, b, x + w - b, y + h - b, b, b);
  D(b, 0, mw, b, x + b, y, w - 2 * b, b); D(b, sh - b, mw, b, x + b, y + h - b, w - 2 * b, b);
  D(0, b, b, mh, x, y + b, b, h - 2 * b); D(sw - b, b, b, mh, x + w - b, y + b, b, h - 2 * b);
  D(b, b, mw, mh, x + b, y + b, w - 2 * b, h - 2 * b);
}
function drawTip() {
  if (!selRect) return;
  const worn = Object.values(EQ).includes(sel), eqKey = sel.slot === 'anillo' ? (EQ.anillo1 ? 'anillo2' : 'anillo1') : sel.slot;
  const cmp = !worn && sel.cat === 'equipo' ? EQ[eqKey] : null;
  const W = 118, lines = wrapLines(tipLines(sel, cmp), W - 14);
  let h = 8; for (const l of lines) h += (l.gap || 0) + (l.size || 8) + 2;
  const acts = [];
  if (sel.cat === 'equipo') acts.push([worn ? 'Quitar' : 'Equipar', () => (worn ? unequip(sel) : equip(sel, eqKey)), true]);
  else if (sel.uso) acts.push(['Usar', () => note('Maqueta: todavía no hace nada'), true]);
  if (!worn && sel.precio) acts.push(['Vender', () => note('Se vende en el puesto del vendedor')]);
  if (!worn && !sel.unico) acts.push(['Ofrecer', () => note('Abre un intercambio con alguien cerca')]);
  ctx.font = `700 ${Math.round(8 * U)}px ${FONT}`;
  const btns = []; let bxr = 0, row = 0;
  for (const [label, fn, main] of acts) { const bw = Math.ceil(ctx.measureText(label).width / U) + 12; if (bxr && bxr + bw > W - 14) { row++; bxr = 0; } btns.push({label, fn, main, bw, dx: bxr, row}); bxr += bw + 4; }
  h += 6 + (row + 1) * 18 + 4;
  // al lado de la casilla elegida
  const r = selRect; let x = r.x + 24, y = r.y - 6;
  const minX = (-OX) / U + 2, maxX = (cv().width - OX) / U - W - 2, minY = (-OY) / U + 2, maxY = (cv().height - OY) / U - h - 2;
  if (x > maxX) x = r.x - W - 4; x = Math.max(minX, Math.min(maxX, x)); y = Math.max(minY, Math.min(maxY, y));
  ctx.fillStyle = 'rgba(40,20,24,.35)'; ctx.fillRect(X(x + 3), Y(y + 4), W * U, (h - 2) * U);
  ctx.filter = 'brightness(1.06)'; nine('papel', x, y, W, h, 6); ctx.filter = 'none';
  let ty = y + 8;
  for (const l of lines) { ty += (l.gap || 0) + (l.size || 8); text(l.t, x + 7, ty, {size: l.size || 8, color: l.color || INK, weight: l.weight || 600}); if (l.right) text(l.right, x + W - 7, ty, {size: l.size || 8, color: l.rcolor || INK2, align: 'right'}); ty += 2; }
  for (const b of btns) {
    const bx = x + 7 + b.dx, by = ty + 6 + b.row * 18;
    nine(b.main ? 'boton_on' : 'boton', bx, by, b.bw, 14, 4); text(b.label, bx + b.bw / 2, by + 10, {size: 8, color: b.main ? '#fff6dc' : INK, align: 'center', weight: 700});
    hit(bx, by, b.bw, 14, b.fn);
  }
  tipRect = {x, y, w: W, h};
}
let selRect = null;
function pick(item, key = null) {
  if (!item || sel === item) { sel = null; draw(); return; }
  sel = item; selKey = key; draw();
}
function equip(item, key) { const i = BAG.indexOf(item); if (i < 0) return; BAG.splice(i, 1); if (EQ[key]) BAG.splice(i, 0, EQ[key]); EQ[key] = item; sel = null; draw(); }
function unequip(item) { const key = Object.keys(EQ).find((k) => EQ[k] === item); if (!key || BAG.length >= BAG_SIZE) return; delete EQ[key]; BAG.unshift(item); sel = null; draw(); }
function note(msg) { const t = $('toast'); if (!t) return; t.textContent = msg; t.className = 'toast show'; clearTimeout(note.t); note.t = setTimeout(() => (t.className = 'toast'), 1800); }

function onDown(e) {
  e.preventDefault(); e.stopPropagation();
  const c = cv(), r = c.getBoundingClientRect(), dpr = c.width / r.width;
  const gx = ((e.clientX - r.left) * dpr - OX) / U, gy = ((e.clientY - r.top) * dpr - OY) / U;
  for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (gx >= h.x && gx < h.x + h.w && gy >= h.y && gy < h.y + h.h) { if (h.w === 20 && h.h === 20) selRect = {x: h.x, y: h.y}; h.fn(); return; } }
  const inBook = gx >= -4 && gx < BW + 30 && gy >= -10 && gy < BH;
  const inTip = tipRect && gx >= tipRect.x && gx < tipRect.x + tipRect.w && gy >= tipRect.y && gy < tipRect.y + tipRect.h;
  if (inTip) return;
  if (sel) { sel = null; draw(); return; }
  if (!inBook) close();
}

export async function openInv() { await load(); open = true; cv().hidden = false; document.body.classList.add('inv-abierto'); layout(); draw(); }
export function close() { open = false; sel = null; cv().hidden = true; document.body.classList.remove('inv-abierto'); }
export const invOpen = () => open;
export function initInv() {
  const b = $('bagBtn'); if (!b) return;
  load().then(() => { const c = $('bagIcon'), g = c.getContext('2d'), [sx, sy, w, h] = art.objMap.mochila; g.imageSmoothingEnabled = false; g.drawImage(art.obj, sx, sy, w, h, (16 - w) , (16 - h), w * 2, h * 2); });
  b.onclick = () => (open ? close() : openInv());
  cv().addEventListener('pointerdown', onDown);
  addEventListener('resize', () => { if (open) { layout(); draw(); } });
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === 'i' || e.key === 'b') { e.preventDefault(); open ? close() : openInv(); } else if (e.key === 'Escape' && open) close(); });
}
