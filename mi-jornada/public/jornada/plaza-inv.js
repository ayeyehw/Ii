// Maqueta del inventario (estilo WoW en pixel): personaje con equipo, mochila por categorías y
// descripción de cada objeto. Datos de ejemplo; todavía no habla con el servidor.
import {charCanvas, frameCanvas} from './plaza-gfx.js?v=8';

const $ = (id) => document.getElementById(id);
const Q = ['Pobre', 'Común', 'Poco común', 'Raro', 'Épico', 'Legendario'];
const STAT = {fue: 'Fuerza', agi: 'Agilidad', int: 'Intelecto', agu: 'Aguante', cri: 'Crítico', vel: 'Velocidad'};
const SLOTS = {
  izq: [['cabeza', 'Cabeza'], ['collar', 'Cuello'], ['hombros', 'Hombros'], ['capa', 'Espalda'], ['pecho', 'Pecho']],
  der: [['manos', 'Manos'], ['piernas', 'Piernas'], ['pies', 'Pies'], ['anillo1', 'Dedo'], ['anillo2', 'Dedo']],
  abajo: [['arma', 'Mano principal'], ['secundaria', 'Mano secundaria'], ['abalorio', 'Abalorio']],
};
const SIL = {cabeza: 'casco', collar: 'collar', hombros: 'hombreras', capa: 'capa', pecho: 'peto', manos: 'guantes', piernas: 'pantalones', pies: 'botas', anillo: 'anillo', arma: 'baston', secundaria: 'escudo', abalorio: 'abalorio'};
const TABS = [['todo', 'Todo'], ['equipo', 'Equipo'], ['consumible', 'Consumibles'], ['material', 'Materiales'], ['otro', 'Otros']];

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
const BAG_SIZE = 32;

// ---- íconos ----
let sheet = null, map = null;
const iconCache = new Map();
async function loadSheet() {
  if (sheet) return;
  const [img, j] = await Promise.all([new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = './plaza/objetos.png?v=1'; }), fetch('./plaza/objetos.json?v=1').then((r) => r.json())]);
  sheet = img; map = j;
}
function iconOf(item, px = 32) {
  const key = (item.icon || item.atlas) + px;
  if (iconCache.has(key)) return iconCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (item.icon && map?.[item.icon]) { const [x, y, w, h] = map[item.icon]; g.drawImage(sheet, x, y, w, h, Math.floor((16 - w) / 2), Math.floor((16 - h) / 2), w, h); }
  else if (item.atlas) { const f = frameCanvas(item.atlas, 1); g.drawImage(f, Math.floor((16 - f.width) / 2), Math.floor((16 - f.height) / 2)); }
  iconCache.set(key, c); return c;
}
const iconEl = (item) => { const c = iconOf(item); const n = document.createElement('canvas'); n.width = n.height = 16; n.getContext('2d').drawImage(c, 0, 0); return n; };

// ---- estado de la ventana ----
let tab = 'todo', sel = null, open = false;
const stats = () => { const s = {fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0}; for (const i of Object.values(EQ)) for (const [k, v] of Object.entries(i.st || {})) s[k] += v; return s; };
const ilvl = () => { const e = Object.values(EQ); return e.length ? Math.round(e.reduce((a, i) => a + i.ilvl, 0) / e.length) : 0; };

function slotBtn(item, label, onTap, key) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'iv-slot' + (item ? ' q' + item.q : ' vacio');
  if (key) b.dataset.slot = key;
  if (item) { b.append(iconEl(item)); if (item.n > 1) { const n = document.createElement('b'); n.textContent = item.n; b.append(n); } if (sel === item) b.classList.add('sel'); }
  else if (label) { b.title = label; const sil = SIL[key?.replace(/\d$/, '')]; if (sil) { const c = iconEl({icon: sil}); c.className = 'sil'; b.append(c); } }
  b.onclick = (e) => { e.stopPropagation(); onTap(); };
  return b;
}
function render() {
  const root = $('ivBox'); if (!root) return;
  // personaje
  for (const side of ['izq', 'der', 'abajo']) {
    const col = $('iv-' + side); col.replaceChildren();
    for (const [k, label] of SLOTS[side]) col.append(slotBtn(EQ[k], label, () => select(EQ[k] || null, k), k));
  }
  const look = window.__pz?.S?.look?.c ?? 0;
  const cc = charCanvas(look, {size: 24}); const pd = $('ivChar'); const g = pd.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, pd.width, pd.height); g.drawImage(cc, 0, 0, pd.width, pd.height);
  const s = stats(); $('ivStats').replaceChildren(...Object.entries(STAT).map(([k, name]) => { const li = document.createElement('li'); li.innerHTML = `<span>${name}</span><b class="${s[k] ? 'pos' : ''}">${s[k]}</b>`; return li; }));
  $('ivIlvl').textContent = 'Nivel de objeto ' + ilvl();
  // mochila
  $('ivTabs').replaceChildren(...TABS.map(([k, name]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.className = tab === k ? 'on' : ''; b.onclick = () => { tab = k; render(); }; return b; }));
  const list = BAG.filter((i) => tab === 'todo' || i.cat === tab);
  const grid = $('ivGrid'); grid.replaceChildren();
  for (let i = 0; i < (tab === 'todo' ? BAG_SIZE : Math.max(16, Math.ceil(list.length / 8) * 8)); i++) grid.append(slotBtn(list[i], '', () => select(list[i] || null)));
  $('ivUsed').textContent = `${BAG.length}/${BAG_SIZE}`;
  $('ivCoins').textContent = window.__pz?.S?.coins ?? 0;
  renderTip();
}
function select(item, slotKey) { sel = item && sel === item ? null : item; selSlot = slotKey || null; render(); }
let selSlot = null;

function tipHTML(i, compare) {
  const lines = [];
  lines.push(`<h4 class="q${i.q}">${i.name}</h4>`);
  if (i.unico) lines.push('<p class="q5">Único · solo existe uno</p>');
  if (i.liga === 'al_recoger') lines.push('<p>Se liga al recogerlo</p>'); else if (i.liga === 'al_equipar') lines.push('<p>Se liga al equiparlo</p>');
  if (i.cat === 'equipo') { const where = (Object.values(SLOTS).flat().find(([k]) => k === i.slot || (i.slot === 'anillo' && k === 'anillo1')) || [, ''])[1]; lines.push(`<p class="dos"><span>${where}</span><span>${where === i.tipo ? '' : i.tipo}</span></p>`); }
  else lines.push(`<p class="dos"><span>${i.tipo}</span><span>${i.n > 1 ? 'x' + i.n : ''}</span></p>`);
  if (i.dmg) lines.push(`<p>${i.dmg} de daño</p>`);
  for (const [k, v] of Object.entries(i.st || {})) {
    const d = compare ? v - (compare.st?.[k] || 0) : 0;
    lines.push(`<p>+${v} ${STAT[k]}${compare && d ? ` <span class="${d > 0 ? 'pos' : 'neg'}">(${d > 0 ? '+' : ''}${d})</span>` : ''}</p>`);
  }
  if (compare) for (const [k, v] of Object.entries(compare.st || {})) if (!(k in (i.st || {}))) lines.push(`<p class="neg">−${v} ${STAT[k]}</p>`);
  if (i.uso) lines.push(`<p class="uso">Usar: ${i.uso}</p>`);
  if (i.set) lines.push(`<p class="set">${i.set} (1/4)</p><p class="set off">(2) +5 Agilidad · (4) Dejas huella de luz</p>`);
  if (i.ilvl) lines.push(`<p class="gris">Nivel de objeto ${i.ilvl}</p>`);
  if (i.txt) lines.push(`<p class="lore">“${i.txt}”</p>`);
  if (i.serie) lines.push(`<p class="gris">#${i.serie}${i.unico ? ' de 1' : ''} · encontrado por ${i.por}</p>`);
  for (const h of i.hist || []) lines.push(`<p class="gris">· ${h}</p>`);
  if (i.precio) lines.push(`<p class="precio">Venta: <b>${i.precio}</b> <i class="moneda"></i></p>`); else lines.push('<p class="gris">No se puede vender</p>');
  return lines.join('');
}
function renderTip() {
  const t = $('ivTip');
  if (!sel) { t.hidden = true; return; }
  const eqKey = sel.slot === 'anillo' ? (EQ.anillo1 ? 'anillo2' : 'anillo1') : sel.slot;
  const worn = Object.values(EQ).includes(sel);
  const cmp = !worn && sel.cat === 'equipo' ? EQ[eqKey] : null;
  t.innerHTML = `<div class="iv-tipbox">${tipHTML(sel, cmp)}</div>` + (cmp ? `<div class="iv-tipbox puesto"><p class="gris">Equipado</p>${tipHTML(cmp)}</div>` : '');
  const acts = document.createElement('div'); acts.className = 'iv-acts';
  const btn = (txt, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.className = cls; b.onclick = fn; acts.append(b); };
  if (sel.cat === 'equipo') btn(worn ? 'Quitar' : 'Equipar', () => worn ? unequip(sel) : equip(sel, eqKey), 'main');
  else if (sel.uso) btn('Usar', () => toast('Esto es una maqueta: todavía no hace nada'), 'main');
  if (!worn) { if (sel.precio) btn('Vender', () => toast('Se vende en el puesto del vendedor')); btn('Ofrecer', () => toast('Abre un intercambio con alguien cercano')); }
  btn('Cerrar', () => { sel = null; render(); });
  t.querySelector('.iv-tipbox').append(acts); t.hidden = false;
  // junto a la casilla elegida, sin salirse de la pantalla
  const el = document.querySelector('.iv-slot.sel'); if (!el) return;
  const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, tw = t.offsetWidth, th = t.offsetHeight;
  let x = r.right + 8; if (x + tw > W - 6) x = r.left - tw - 8; if (x < 6) x = Math.max(6, Math.min(W - tw - 6, r.left));
  const y = Math.max(6, Math.min(H - th - 6, r.top - 4));
  t.style.left = x + 'px'; t.style.top = y + 'px';
}
function equip(item, key) {
  const i = BAG.indexOf(item); if (i < 0) return;
  BAG.splice(i, 1); if (EQ[key]) BAG.splice(i, 0, EQ[key]); EQ[key] = item; sel = item; window.__pz?.audio?.('equipar'); render();
}
function unequip(item) {
  const key = Object.keys(EQ).find((k) => EQ[k] === item); if (!key || BAG.length >= BAG_SIZE) return;
  delete EQ[key]; BAG.unshift(item); sel = item; render();
}
function toast(msg) { const t = $('toast'); if (!t) return; t.textContent = msg; t.className = 'toast show'; clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = 'toast'), 1800); }

export async function openInv() {
  await loadSheet();
  open = true; $('inventario').hidden = false; render();
}
export function closeInv() { open = false; sel = null; $('inventario').hidden = true; }
export const invOpen = () => open;

export function initInv() {
  const b = $('bagBtn'); if (!b) return;
  loadSheet().then(() => { const c = $('bagIcon'); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(iconOf({icon: 'mochila'}), 0, 0, c.width, c.height); });
  b.onclick = () => (open ? closeInv() : openInv());
  $('inventario').addEventListener('click', (e) => { if (e.target.id === 'inventario') closeInv(); });
  $('ivClose').onclick = closeInv;
  $('ivBox').addEventListener('click', () => { if (sel) { sel = null; render(); } });
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.key === 'i' || e.key === 'b') { e.preventDefault(); open ? closeInv() : openInv(); } else if (e.key === 'Escape' && open) closeInv(); });
}
