// Inventario como cuaderno dibujado en pixel art (misma escala de pixel que el juego).
// Todo se pinta en un canvas: el cuaderno, las casillas, los íconos y el papelito de descripción.
// Lee la mochila real (S.bag, del mensaje 'me') y manda equip/unequip/use/drop al servidor.
import {charCanvas, frameCanvas, FONT} from './plaza-gfx.js?v=29';
import {TEMPLATES, SETS} from './plaza-catalog.mjs';
import {BAG_SIZE} from './plaza-items.mjs';
import {combateMazmorra, setsDe} from './plaza-stats.mjs?v=c7';
import {NOMBRE_HERR, TXT_HERR} from './plaza-herramientas.mjs';
import {reqNivel} from './plaza-nivel.mjs?v=c13';
import {MUESTRAS} from './casa/mochila.js?v=4';
import {ESPIRITU, RAREZAS, VARIANTES, TAMANO, CESTA} from './plaza-pesca.mjs?v=8';

import {usosDe} from './plaza-usos.mjs';
import {plato, fundido, juntarFrascos} from './plaza-cocina.mjs';
import {armTpl} from './plaza-armaduras.mjs';

const $ = (id) => document.getElementById(id);
const STAT = [['vida', 'Vida', 'vida'], ['arm', 'Armadura', 'agu'], ['fue', 'Fuerza', 'fue'], ['agi', 'Agilidad', 'agi'], ['int', 'Intelecto', 'int'], ['cri', 'Prob. crítico', 'cri'], ['dcr', 'Daño crítico', 'dcr'], ['vel', 'Velocidad', 'vel']];
const STAT_N = {...Object.fromEntries(STAT), fue: 'Fuerza', agi: 'Agilidad', int: 'Intelecto', agu: 'Vida', cri: 'Prob. crítico', dcr: 'Daño crítico', vel: 'Velocidad', def: 'Defensa'};
const SLOT_NAME = {cabeza: 'Cabeza', collar: 'Cuello', hombros: 'Hombros', capa: 'Espalda', pecho: 'Pecho', manos: 'Manos', piernas: 'Piernas', pies: 'Pies', anillo: 'Dedo', arma: 'Mano principal', secundaria: 'Mano secundaria', abalorio: 'Abalorio'};
const SIL = {cabeza: 'casco', collar: 'collar', hombros: 'hombreras', capa: 'capa', pecho: 'peto', manos: 'guantes', piernas: 'pantalones', pies: 'botas', anillo1: 'anillo', anillo2: 'anillo', arma: 'espada', arma2: 'arco', secundaria: 'escudo', abalorio: 'abalorio'};
const TABS = [['todo', 'mochila'], ['equipo', 'peto'], ['consumible', 'pocion_roja'], ['material', 'madera'], ['otro', 'llave'], ['peces', 'pez']];
const TAB_NAME = {todo: 'Todo', equipo: 'Equipo', consumible: 'Consumibles', material: 'Materiales', otro: 'Otros', peces: 'Peces'};
// colores sobre papel (más oscuros que en WoW para que se lean en crema)
const QC = ['#7d7468', '#3b2a2a', '#2f7d2b', '#245f9e', '#7a3aa8', '#b9561a'];
const INK = '#3b2a2a', INK2 = '#8a6a4a', TEAL = '#307068', GOOD = '#2f7d2b', BAD = '#b23a3a';

// ---- la mochila real ----
let CTX = {S: {bag: []}, send: () => {}, startAim: () => {}};
const SUB = {muebles: 'Mueble', decoracion: 'Decoración', paredes: 'Papel de pared', suelos: 'Suelo', armas: 'Arma', espadas: 'Espada', arcos: 'Arco', bastones: 'Bastón', escudos: 'Escudo', armadura: 'Armadura', accesorios: 'Accesorio', lanzables: 'Lanzable', platos: 'Plato', frascos: 'Frasco', pociones: 'Poción', pergaminos: 'Pergamino', cultivos: 'Cultivo', naturaleza: 'Naturaleza', animales: 'Animal', crias: 'Cría', regalos: 'Coleccionable', llaves: 'Llave', cofres: 'Cofre', cocina: 'Receta', basura: 'Basura'};
const USO = {curar: 'Recupera toda tu vida.', rapido: 'Corres más rápido un rato.', gigante: 'Te vuelves gigante un rato.', regalar: 'Regálala a quien esté cerca.', viento: 'Te lleva a la Plaza desde donde estés.', receta: 'Aprendes un plato del horno caracol.', cofre: 'Lo abres con una llave de bronce.'};
// Junta el ejemplar (calidad, estadísticas, serie, historia) con su plantilla (nombre, ícono, casilla).
function view(it) {
  const t = TEMPLATES[it.tpl] || {name: it.tpl, cat: 'basura'};
  const uso = t.uso === 'comer' ? `${plato(t.id)?.hace}. Dura 15 minutos.` : t.cura ? `Cura ${t.cura} corazones.` : t.uso === 'lanzar' ? `Lánzala: ${t.dmg} de daño en área.` : USO[t.uso] || (t.id === 'huevo' ? 'Nace una gallina.' : t.id === 'diamante' ? `Cámbialo por ${t.precio} monedas.` : '');
  return {...t, ...it, tplId: t.id, uso0: t.uso, name: t.name + (it.suf ? ' ' + it.suf : '') + (it.fo ? ' +' + it.fo : ''), tipo: SUB[t.sub] || '', uso, lanza: t.uso === 'lanzar', usable: !!uso, liga: it.ligado ? 'ligado' : t.liga};
}
let BAG = [], EQ = {};
function sync() {
  BAG = []; EQ = {};
  for (const it of CTX.S.bag || []) { const v = view(it); if (it.lugar === 'mochila') BAG.push(v); else if (it.lugar?.startsWith('equipo:')) EQ[it.lugar.slice(7)] = v; }
  // los cristales callados se cuentan aparte (no ocupan casilla), pero se ven en la mochila con los materiales
  if (CTX.S.cristales > 0) BAG.push({uid: 'cristales', tplId: 'cristal', cristal: true, cat: 'material', name: 'Cristal callado', n: CTX.S.cristales, q: 3, tipo: 'Material'});
  // el pico y el hacha: no ocupan casilla, pero se ven aquí y se ponen o se sacan de la barra de abajo
  for (const k of ['hacha', 'pico']) { const nv = CTX.S.herr?.[k] || 0; BAG.unshift({uid: 'herr-' + k, herr: k, nivel: nv, cat: 'equipo', name: NOMBRE_HERR[k][nv], tipo: 'Herramienta', q: Math.min(5, nv), txt: TXT_HERR[k][nv]}); }
  for (const q of juntarFrascos(CTX.S.fra || [])) BAG.push({...view({uid: 'fr:' + q.c, tpl: 'frasco_' + q.c, n: q.n}), frasco: q, usable: q.n > 0, ...(q.c === 'agua' ? {uso: 'Cura 3 corazones.'} : {})}); // los tres frascos de la fuente: tampoco ocupan casilla
  if (sel) sel = BAG.find((x) => x.uid === sel.uid) || Object.values(EQ).find((x) => x.uid === sel.uid) || peces().find((x) => x.uid === sel.uid) || null;
}
// Los peces (espíritus del estanque) van aparte: se guardan solos al pescarlos y se venden a La del velo.
const PEZ_Q = [1, 2, 3, 4, 5];
function peces() {
  const d = CTX.peces?.(); if (!d) return [];
  return (d.cesta || []).map((c) => { const e = ESPIRITU[c.k] || {n: c.k, r: 0}, tm = TAMANO[c.tam];
    return {...c, uid: 'pez' + c.id, pez: true, mano: d.mano === c.id, q: PEZ_Q[e.r], r: e.r, txt: e.txt,
      name: e.n, rasgos: [tm && tm.k !== 'normal' ? tm.n : '', c.v ? VARIANTES[c.v]?.n : ''].filter(Boolean).join(' · ')}; });
}
// Un cristal callado de 9x12, dibujado a mano (celeste con brillo), centrado en (x, y).
function cristalIcon(x, y) {
  const F = ['...o.....', '..oco....', '.occbo...', '.ocbbbo..', 'occbwbbo.', 'occbwbbbo', 'occbbbbdo', '.ocbbbdo.', '.occbddo.', '..ocddo..', '...odo...', '....o....'];
  const C = {o: '#2a2448', c: '#bfe9ff', b: '#6cc4f0', w: '#ffffff', d: '#3d82c4'};
  F.forEach((r, j) => [...r].forEach((ch, i) => { if (C[ch]) { ctx.fillStyle = C[ch]; ctx.fillRect(X(x - 4 + i), Y(y - 6 + j), U, U); } }));
}
function pezLines(i) {
  const L = [{t: i.name, color: QC[i.q], size: 9, weight: 700}, {t: i.rasgos || 'Espíritu', right: RAREZAS[i.r]?.n || ''},
    {t: i.kg < 1 ? `${Math.max(1, Math.round(i.kg * 1000))} g` : `${String(i.kg).replace('.', ',')} kg`, right: `vale ${i.valor}`}];
  if (i.mano) L.push({t: 'Lo llevas en las manos', color: GOOD});
  if (i.txt) L.push({t: '“' + i.txt + '”', color: '#9a6a3a', wrap: true, gap: 3});
  L.push({t: 'Véndelo a La del velo, en el estanque de la Fragua.', color: INK2, size: 7, wrap: true, gap: 3});
  return L;
}
const CAT_TAB = (i) => (i.cat === 'equipo' || i.cat === 'consumible' || i.cat === 'material' ? i.cat : 'otro');

// ---- hojas de sprites ----
const art = {};
const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
async function load() {
  if (art.ui) return;
  [art.ui, art.uiMap, art.obj, art.objMap] = await Promise.all([loadImg('./plaza/ui.png?v=2'), fetch('./plaza/ui.json?v=2').then((r) => r.json()), loadImg('./plaza/objetos.png?v=15'), fetch('./plaza/objetos.json?v=15').then((r) => r.json())]);
  // muebles: sus íconos pixel salen del atlas de la Mochila de la casa (arte/iconos/); paredes y pisos, de sus muestras
  [art.casa, art.casaMap] = await Promise.all([loadImg('./casa/iconos.png?v=3'), fetch('./casa/iconos.json?v=3').then((r) => r.json()).catch(() => ({}))]);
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
  if (item.herr) { const im = CTX.herrImg; if (im?.naturalWidth) { const q = 17; ctx.drawImage(im, item.nivel * 26, item.herr === 'hacha' ? 26 : 0, 26, 26, X(x) - q * U / 2, Y(y) - q * U / 2, q * U, q * U); } }
  else if (item.icon && art.objMap[item.icon]) { // las armas de 32 px se dibujan a la mitad para caber en la casilla de 16
    const [sx, sy, w, h] = art.objMap[item.icon], k = Math.max(w, h) > 20 ? 0.5 : 1;
    ctx.drawImage(art.obj, sx, sy, w, h, Math.round(X(x) - w * U * k / 2), Math.round(Y(y) - h * U * k / 2), Math.round(w * U * k), Math.round(h * U * k));
    if (item.fo) brilloForja(item.fo, X(x), Y(y));
  }
  else if (item.atlas) { const f = frameCanvas(item.atlas, 1); ctx.drawImage(f, X(x - Math.floor(f.width / 2)), Y(y - Math.floor(f.height / 2)), f.width * U, f.height * U); }
  else if (item.cat === 'hogar') hogarIcon(item, x, y);
  ctx.filter = 'none'; ctx.globalAlpha = 1;
}
// +5: borde que brilla; +10: además, chispas que giran (forja maestra)
function brilloForja(fo, cx, cy) {
  const t = performance.now() / 1000, r = 7 * U;
  if (fo >= 5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + 0.1 * Math.sin(t * 3); ctx.fillStyle = fo >= 10 ? '#ffb347' : '#8fd3ff'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.restore(); }
  if (fo >= 10) for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; ctx.fillStyle = '#fff3b0'; ctx.fillRect(Math.round(cx + Math.cos(a) * r - U / 2), Math.round(cy + Math.sin(a) * r - U / 2), U, U); }
}
const muestras = new Map();
function hogarIcon(item, x, y) {
  const c = item.casa || {}, k = c.pared ? 'pared' : c.piso ? 'piso' : null, id = item.tplId || item.id;
  if (k) {
    if (!muestras.has(id)) { const m = document.createElement('canvas'); m.width = m.height = 16; (MUESTRAS[k][c[k]] || MUESTRAS[k][k === 'pared' ? 'clasica' : 'madera'])(m.getContext('2d')); muestras.set(id, m); }
    ctx.drawImage(muestras.get(id), X(x - 7), Y(y - 7), 14 * U, 14 * U);
    ctx.fillStyle = INK; for (const [a, b, w, h] of [[-7, -8, 14, 1], [-7, 7, 14, 1], [-8, -7, 1, 14], [7, -7, 1, 14]]) ctx.fillRect(X(x + a), Y(y + b), w * U, h * U);
    return;
  }
  const f = art.casaMap?.[id]; if (!f || !art.casa) return;
  const [sx, sy, w, h] = f; ctx.drawImage(art.casa, sx, sy, w, h, X(x - Math.floor(w / 2)), Y(y - Math.floor(h / 2)), w * U, h * U);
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
  if (item?.pez) {
    CTX.dibujaPez?.(ctx, item.k, item.v, X(x + 10), Y(y + 10), 16 * U);
    if (item.q >= 2) { ctx.fillStyle = QC[item.q]; ctx.fillRect(X(x + 3), Y(y + 3), 3 * U, U); ctx.fillRect(X(x + 3), Y(y + 3), U, 3 * U); }
    if (item.mano) { ctx.fillStyle = '#f0b541'; ctx.fillRect(X(x + 14), Y(y + 3), 3 * U, 3 * U); }
  } else if (item?.cristal) {
    cristalIcon(x + 10, y + 10);
    { ctx.font = `700 ${Math.round(7 * U)}px ${FONT}`; const tw = Math.ceil(ctx.measureText(String(item.n)).width / U); ctx.fillStyle = '#f6e8c4'; ctx.fillRect(X(x + 17 - tw - 1), Y(y + 12), (tw + 2) * U, 7 * U); text(String(item.n), x + 17, y + 18, {size: 7, align: 'right', weight: 700}); }
  } else if (item) {
    icon(item, x + 10, y + 10);
    if (item.q >= 2) { ctx.fillStyle = QC[item.q]; ctx.fillRect(X(x + 3), Y(y + 3), 3 * U, U); ctx.fillRect(X(x + 3), Y(y + 3), U, 3 * U); }
    if (item.n > 1) { ctx.font = `700 ${Math.round(7 * U)}px ${FONT}`; const tw = Math.ceil(ctx.measureText(String(item.n)).width / U); ctx.fillStyle = '#f6e8c4'; ctx.fillRect(X(x + 17 - tw - 1), Y(y + 12), (tw + 2) * U, 7 * U); text(String(item.n), x + 17, y + 18, {size: 7, color: INK, align: 'right', weight: 700}); }
    if (item.unico) { const k = (Math.sin(performance.now() / 300) + 1) / 2; ctx.fillStyle = `rgba(240,181,65,${0.15 + k * 0.25})`; ctx.fillRect(X(x + 2), Y(y + 2), 16 * U, 16 * U); }
  } else if (key && SIL[key]) icon({icon: SIL[key]}, x + 10, y + 10, {alpha: 0.35, gray: true});
  if (item && sel && sel.uid === item.uid) spr('seleccion', x - 2, y - 2);
  hit(x, y, 20, 20, onTap);
}

const sum = () => {
  const st = {fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0, def: 0, dcr: 0, ...(CTX.S.stats || {})}, c = combateMazmorra(st, setsDe(CTX.S.bag), CTX.S.weapon?.fam || 'puño', CTX.S.nivel?.nivel || 1);
  return {...st, vida: c.corazones, arm: c.armadura, cri: Math.round(c.critProb * 100) + '%', dcr: Math.round(c.critDano * 100) + '%'};
};
const ilvl = () => { const e = Object.values(EQ); return e.length ? Math.round(e.reduce((a, i) => a + (i.ilvl || 0), 0) / e.length) : 0; };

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
    hit(x, -8, 20, 14, () => { tab = k; sel = null; if (k === 'peces') CTX.pedirPeces?.(); draw(); });
  });
  spr('cuaderno', 0, 0);
  const s = sum();
  STAT.forEach(([k, , ic], i) => { const y = 12 + i * 18; spr('stat', BW - 12, y); spr('st_' + ic, BW - 8, y + 3); text(String(s[k]), BW + 14, y + 11, {size: String(s[k]).length > 3 ? 5 : String(s[k]).length > 2 ? 6 : 8, color: '#fff6dc', align: 'right', weight: 700}); hit(BW - 12, y, 30, 15, () => note(STAT_N[k] + ': ' + s[k])); });
  TABS.forEach(([k, ic], i) => { const x = 18 + i * 24, on = tab === k; icon({icon: ic}, x + 10, on ? -2 : 1, {alpha: on ? 1 : 0.75}); });
  // página izquierda: mochila
  text(TAB_NAME[tab], 18, 17, {size: 8, color: TEAL, weight: 700});
  let list = tab === 'peces' ? peces() : BAG.filter((i) => (tab === 'todo' ? !i.frasco : CAT_TAB(i) === tab)); // los frascos, en Consumibles
  const rows = 5, cols = 6;
  if (list.length > rows * cols) list = [...list.filter((i) => !i.herr), ...list.filter((i) => i.herr)]; // mochila llena: primero lo tuyo, las herramientas ya están en la barra
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const item = list[r * cols + q]; slot(item, 17 + q * 22, 22 + r * 22, {onTap: () => pick(item || null)}); }
  ctx.fillStyle = '#f0b541'; ctx.fillRect(X(18), Y(140), 5 * U, 5 * U); ctx.fillStyle = '#c27c1a'; ctx.fillRect(X(19), Y(144), 4 * U, U);
  text(String(CTX.S.coins ?? 0), 26, 145, {size: 8, weight: 700});
  text(tab === 'peces' ? `${list.length}/${CESTA}` : `${BAG.filter((i) => !i.cristal && !i.herr && !i.frasco).length}/${BAG_SIZE}`, 148, 145, {size: 7, color: INK2, align: 'right'});
  if (tab === 'peces' && CTX.abrirLibro) { // al libro de pesca: los mismos peces en grande, el álbum y las cañas
    ctx.fillStyle = INK; ctx.fillRect(X(66), Y(136), 52 * U, 13 * U); ctx.fillStyle = '#5aa985'; ctx.fillRect(X(67), Y(137), 50 * U, 11 * U); ctx.fillStyle = '#94d9b3'; ctx.fillRect(X(67), Y(137), 50 * U, 9 * U); text('Ver álbum', 92, 145, {size: 7, align: 'center', weight: 700});
    hit(66, 134, 52, 17, () => { close(); CTX.abrirLibro('album'); });
  }
  // página derecha: personaje con su equipo
  const look = CTX.S.look?.c ?? 0, ch = charCanvas(look, {size: 24});
  ctx.fillStyle = 'rgba(122,74,62,.18)'; ctx.beginPath(); ctx.ellipse(X(236), Y(96), 22 * U, 5 * U, 0, 0, 7); ctx.fill();
  ctx.drawImage(ch, X(200), Y(26), 72 * U, 72 * U);
  { const nv = CTX.S.nivel || {nivel: 1, xp: 0, falta: 0}, k = nv.falta ? nv.xp / nv.falta : 1;
    text('Nivel ' + nv.nivel, 236, 108, {size: 8, color: TEAL, align: 'center', weight: 700});
    ctx.fillStyle = 'rgba(122,74,62,.35)'; ctx.fillRect(X(206), Y(112), 60 * U, 3 * U); ctx.fillStyle = '#49a9a0'; ctx.fillRect(X(206), Y(112), Math.round(60 * k) * U, 3 * U);
    hit(206, 104, 60, 12, () => note(nv.falta ? `Experiencia: ${nv.xp} / ${nv.falta}` : 'Nivel máximo')); }
  const L = ['cabeza', 'collar', 'hombros', 'capa', 'pecho'], R = ['manos', 'piernas', 'pies', 'anillo1', 'anillo2'], B = ['arma', 'arma2', 'secundaria', 'abalorio'];
  L.forEach((k, i) => slot(EQ[k], 172, 22 + i * 22, {key: k, onTap: () => EQ[k] && pick(EQ[k], k)}));
  R.forEach((k, i) => slot(EQ[k], 280, 22 + i * 22, {key: k, onTap: () => EQ[k] && pick(EQ[k], k)}));
  B.forEach((k, i) => slot(EQ[k], 193 + i * 22, 122, {key: k, onTap: () => EQ[k] && pick(EQ[k], k)}));
  // cerrar: una esquina doblada arriba a la derecha
  ctx.fillStyle = '#c9a874'; ctx.fillRect(X(BW - 22), Y(5), 10 * U, 10 * U); text('×', BW - 17, 13, {size: 9, color: INK, align: 'center', weight: 700});
  hit(BW - 24, 3, 14, 14, close);
  tipRect = null; if (sel) drawTip();
  if (Object.values(EQ).some((i) => i.unico || i.fo >= 5) || BAG.some((i) => i.unico || i.fo >= 5)) requestAnimationFrame(draw);
}

// ---- papelito de descripción ----
function tipLines(i, cmp, corto = false) { // corto: sin la cita, la historia ni el detalle del set (pantallas bajas)
  if (i.pez) return pezLines(i);
  if (i.cristal) return [{t: i.name, color: QC[3], size: 9, weight: 700}, {t: 'Material', right: 'x' + i.n}, {t: 'Lo pide Remache en su taller y Bruni para forjar.', color: TEAL, wrap: true}, {t: 'Se pica en las vetas de cristal de las Tierras.', color: INK2, size: 7, wrap: true, gap: 3}];
  if (i.herr) return [{t: i.name, color: QC[i.q], size: 9, weight: 700}, {t: 'Herramienta'}, {t: i.herr === 'pico' ? 'Para picar las vetas de las Tierras.' : 'Para talar los árboles viejos de las Tierras.', color: TEAL, wrap: true}, {t: '“' + i.txt + '”', color: '#9a6a3a', wrap: true, gap: 3}];
  const L = [];
  const add = (t, o = {}) => L.push({t, ...o});
  add(i.name, {color: QC[i.q], size: 9, weight: 700, wrap: true});
  if (i.unico) add('Único: solo existe uno', {color: QC[5]});
  if (i.liga === 'ligado') add('Ligado', {color: INK2}); else if (i.liga === 'al_recoger') add('Se liga al recogerlo', {color: INK2}); else if (i.liga === 'al_equipar') add('Se liga al equiparlo', {color: INK2});
  if (i.cat === 'equipo' && reqNivel(i.tpl) > 1) add('Requiere nivel ' + reqNivel(i.tpl), {color: (CTX.S.nivel?.nivel || 1) >= reqNivel(i.tpl) ? INK2 : BAD});
  if (i.cat === 'equipo') { const w = SLOT_NAME[i.slot]; add(w, {right: w === i.tipo ? '' : i.tipo}); } else add(i.tipo, {right: i.n > 1 ? 'x' + i.n : ''});
  for (const [k, v] of Object.entries(i.st || {})) { const d = cmp ? v - (cmp.st?.[k] || 0) : 0; add(`+${v} ${STAT_N[k]}`, {right: cmp && d ? (d > 0 ? '+' : '') + d : '', rcolor: d > 0 ? GOOD : BAD}); }
  if (cmp) for (const [k, v] of Object.entries(cmp.st || {})) if (!(k in (i.st || {}))) add(`−${v} ${STAT_N[k]}`, {color: BAD});
  if (i.uso) add('Usar: ' + i.uso, {color: GOOD, wrap: true});
  if (i.frasco) add(`${i.frasco.n} de ${i.frasco.de} llenos. Se llenan en la fuente.`, {color: TEAL, wrap: true});
  for (const u of i.cat === 'equipo' ? [] : usosDe(i.tplId).slice(0, corto ? 2 : 5)) add(u + '.', {color: TEAL, wrap: true});
  if (i.cat === 'hogar') add('Para tu casa: sube por el camino de arriba de la plaza.', {color: TEAL, wrap: true});
  if (i.set && SETS[i.set]) {
    const S2 = SETS[i.set], have = Object.values(EQ).filter((e) => e.set === i.set).length, total = Object.values(TEMPLATES).filter((t) => t.set === i.set).length;
    add(`${S2.name} (${have}/${total})`, {color: TEAL, gap: 3});
    if (!corto) for (const [n, b] of Object.entries(S2.bonus)) add(`(${n}) ` + Object.entries(b).map(([k, v]) => `+${v} ${STAT_N[k]}`).join(', '), {color: have >= +n ? GOOD : INK2, wrap: true});
    if (S2.especialTxt && !corto) add('(6) ' + S2.especialTxt, {color: have >= 6 ? GOOD : INK2, wrap: true});
  }
  if (i.txt && !corto) add('“' + i.txt + '”', {color: '#9a6a3a', wrap: true, gap: 3});
  if (i.serie && !corto) add(`#${i.serie}${i.unico ? ' de 1' : ''}${i.por ? ' · lo encontró ' + i.por : ''}`, {color: INK2, size: 7, gap: 3});
  if (!corto) for (const h of i.hist || []) add(h, {color: INK2, size: 7, wrap: true});
  if (i.frasco) return L;
  add(i.unico || !i.precio ? 'No se puede desmontar' : `Desmontar da ${i.precio} moneda${i.precio === 1 ? '' : 's'}`, {color: INK2, size: 7, gap: 3});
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
  const worn = Object.values(EQ).some((e) => e.uid === sel.uid), eqKey = sel.slot === 'anillo' ? (EQ.anillo1 ? 'anillo2' : 'anillo1') : sel.slot === 'arma' && EQ.arma && !EQ.arma2 ? 'arma2' : sel.slot;
  const cmp = !worn && sel.cat === 'equipo' ? EQ[eqKey] : null;
  const W = 118, alto = (ls) => { let a = 8; for (const l of ls) a += (l.gap || 0) + (l.size || 8) + 2; return a; };
  let lines = wrapLines(tipLines(sel, cmp), W - 14);
  const acts = [];
  if (sel.pez) { // sostenerlo en las manos o devolverlo al agua
    const id = sel.id;
    acts.push([sel.mano ? 'Guardar' : 'Sostener', () => act({t: 'pesca', a: 'sostener', id: sel.mano ? null : id}), true]);
    acts.push(confirma === sel.uid ? ['¿Seguro? Sí', () => { confirma = null; act({t: 'pesca', a: 'devolver', id}); }, true, 'Al agua'] : ['Al agua', () => { confirma = sel.uid; draw(); }, false, '¿Seguro? Sí']);
  } else if (sel.herr) { if (CTX.S.mano !== sel.herr) acts.push(['En la mano', () => { CTX.usarHerr?.(sel.herr); draw(); }, true]); }
  else if (sel.cat === 'equipo') acts.push([worn ? 'Quitar' : 'Equipar', () => (worn ? unequip(sel) : equip(sel, eqKey)), true]);
  else if (sel.lanza) acts.push(['Lanzar', () => { const k = sel.tplId; close(); CTX.startAim(k); }, true]);
  else if (sel.usable) acts.push([{comer: 'Comer', receta: 'Leer', viento: 'Leer', cofre: 'Abrir'}[sel.uso0] || (sel.frasco ? 'Beber' : 'Usar'), () => act({t: 'use', uid: sel.uid}), true]);
  { const k = sel.herr || (sel.tplId && CTX.rapido?.(sel.tplId) ? sel.tplId : null); if (k) acts.push([CTX.enBarra?.(k) ? 'Sacar de la barra' : 'A la barra', () => { CTX.alternarBarra?.(k); draw(); }, !!sel.herr]); }
  // Desmontar: lo deshaces por monedas. Lo bueno (raro o mejor), lo puesto en otra casilla o un montón entero piden un segundo toque.
  if (!sel.pez && !sel.cristal && !sel.frasco && !sel.herr && !worn && !sel.unico && sel.precio > 0) {
    const pide = (key, label, fn) => acts.push(confirma === key ? ['¿Seguro? Sí', () => { confirma = null; fn(); }, true, label] : [label, () => { confirma = key; draw(); }, false, '¿Seguro? Sí']); // mismo ancho: el segundo toque cae en el mismo lugar
    const uno = () => act({t: 'desmontar', uid: sel.uid});
    if ((sel.q || 1) >= 3) pide(sel.uid, `Desmontar +${sel.precio}`, uno); else acts.push([`Desmontar +${sel.precio}`, uno]);
    if (sel.n > 1) pide(sel.uid + ':todo', `Todo +${sel.precio * sel.n}`, () => act({t: 'desmontar', uid: sel.uid, todo: true}));
  }
  { const d = !worn && sel.cat === 'equipo' && !sel.herr && TEMPLATES[sel.tplId] ? fundido(sel, TEMPLATES[sel.tplId], armTpl(sel.tplId)) : null; // un arma vuelve a ser material
    if (d) { const key = sel.uid + ':fu', label = `Fundir: ${TEMPLATES[d.k].name.toLowerCase()} ×${d.n}`; acts.push(confirma === key ? ['¿Seguro? Sí', () => { confirma = null; act({t: 'fundir', uid: sel.uid}); }, true, label] : [label, () => { confirma = key; draw(); }, false, '¿Seguro? Sí']); } }
  if (!sel.pez && !sel.cristal && !sel.frasco && !sel.herr && !worn && sel.liga !== 'ligado') acts.push(['Soltar', () => act({t: 'drop', uid: sel.uid})]);
  ctx.font = `700 ${Math.round(8 * U)}px ${FONT}`;
  const btns = []; let bxr = 0, row = 0;
  for (const [label, fn, main, otro] of acts) { const bw = Math.ceil(Math.max(ctx.measureText(label).width, otro ? ctx.measureText(otro).width : 0) / U) + 12; if (bxr && bxr + bw > W - 14) { row++; bxr = 0; } btns.push({label, fn, main, bw, dx: bxr, row}); bxr += bw + 4; }
  const botones = 6 + (row + 1) * 18 + 4, cabe = cv().height / U - 4;
  if (alto(lines) + botones > cabe) lines = wrapLines(tipLines(sel, cmp, true), W - 14); // que los botones siempre se vean
  const h = alto(lines) + botones;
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
let confirma = null; // qué botón espera el segundo toque
function pick(item, key = null) {
  confirma = null;
  if (!item || sel?.uid === item.uid) { sel = null; draw(); return; }
  sel = item; selKey = key; draw();
}
// El servidor decide; el cuaderno se redibuja cuando llega el 'me' con la mochila nueva.
function act(msg) { CTX.send(msg); sel = null; confirma = null; draw(); }
function equip(item, key) { if (item.herr) { CTX.usarHerr?.(item.herr); draw(); return; } act({t: 'equip', uid: item.uid, slot: key}); }
function unequip(item) { if (BAG.filter((i) => !i.cristal && !i.herr && !i.frasco).length >= BAG_SIZE) { note('Tu mochila está llena'); return; } act({t: 'unequip', uid: item.uid}); }
function note(msg) { CTX?.toast?.(msg); }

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

export function redraw() { sync(); if (open) draw(); }
export async function openInv() { await load(); CTX.pedirPeces?.(); sync(); open = true; cv().hidden = false; document.body.classList.add('inv-abierto'); layout(); draw(); }
export function close() { open = false; sel = null; cv().hidden = true; document.body.classList.remove('inv-abierto'); }
export const invOpen = () => open;
export function initInv(ctx) {
  if (ctx) CTX = ctx;
  const b = $('bagBtn'); if (!b) return;
  load().then(() => { const c = $('bagIcon'), g = c.getContext('2d'), [sx, sy, w, h] = art.objMap.mochila; g.imageSmoothingEnabled = false; g.drawImage(art.obj, sx, sy, w, h, (16 - w) , (16 - h), w * 2, h * 2); });
  b.onclick = () => (open ? close() : openInv());
  cv().addEventListener('pointerdown', onDown);
  addEventListener('resize', () => { if (open) { layout(); draw(); } });
  // En captura y sin propagar: con el cuaderno abierto, Escape solo lo cierra (no abre el menú del juego).
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === 'i' || e.key === 'b') { e.preventDefault(); e.stopPropagation(); open ? close() : openInv(); } else if (e.key === 'Escape' && open) { e.stopPropagation(); close(); } }, true);
}
