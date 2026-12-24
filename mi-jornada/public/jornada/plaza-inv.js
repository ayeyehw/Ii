// La Mochila: a la izquierda lo que llevas, a la derecha tu personaje con su equipo; al elegir algo, su ficha tapa el otro lado.
// Lee la mochila real (S.bag, del mensaje 'me') y manda equip/unequip/use/drop al servidor.
import {G, drawChar, frameCanvas} from './plaza-gfx.js?v=30';
import {pinta, cristal, filigrana, CR} from './plaza-cristal.mjs';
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
  if (sel) sel = [...BAG, ...Object.values(EQ), ...peces()].find((x) => x.uid === sel.uid) || null;
}
// Los peces (espíritus del estanque) van aparte: se guardan solos al pescarlos y se venden a La del velo.
const PEZ_Q = [1, 2, 3, 4, 5];
function peces() {
  const d = CTX.peces?.(); if (!d) return [];
  return (d.cesta || []).map((c) => { const e = ESPIRITU[c.k] || {n: c.k, r: 0}, tm = TAMANO[c.tam];
    return {...c, uid: 'pez' + c.id, pez: true, mano: d.mano === c.id, q: PEZ_Q[e.r], r: e.r, txt: e.txt,
      name: e.n, rasgos: [tm && tm.k !== 'normal' ? tm.n : '', c.v ? VARIANTES[c.v]?.n : ''].filter(Boolean).join(' · ')}; });
}
const CAT_TAB = (i) => (i.cat === 'equipo' || i.cat === 'consumible' || i.cat === 'material' ? i.cat : 'otro');

// ---- dibujos ----
const art = {};
const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src; });
async function load() {
  if (art.ui) return;
  [art.ui, art.uiMap, art.obj, art.objMap] = await Promise.all([loadImg('./plaza/ui.png?v=2'), fetch('./plaza/ui.json?v=2').then((r) => r.json()), loadImg('./plaza/objetos.png?v=15'), fetch('./plaza/objetos.json?v=15').then((r) => r.json())]);
  // muebles: sus íconos pixel salen del atlas de la Mochila de la casa (arte/iconos/); paredes y pisos, de sus muestras
  [art.casa, art.casaMap] = await Promise.all([loadImg('./casa/iconos.png?v=3'), fetch('./casa/iconos.json?v=3').then((r) => r.json()).catch(() => ({}))]);
}
const lienzo = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
// un recorte centrado en un cuadro de `px`, al doble si es chico
function centrado(img, [sx, sy, w, h], px) { const [c, g] = lienzo(px), k = Math.max(1, Math.floor(px / Math.max(w, h))); g.drawImage(img, sx, sy, w, h, Math.round((px - w * k) / 2), Math.round((px - h * k) / 2), w * k, h * k); return c; }
const sprite = (name) => { const [x, y, w, h] = art.uiMap[name], [c, g] = lienzo(w, h); g.drawImage(art.ui, x, y, w, h, 0, 0, w, h); return c; };
function icono(item, px = 32) {
  if (item.pez) { const [c, g] = lienzo(px); CTX.dibujaPez?.(g, item.k, item.v, px / 2, px / 2, px); return c; }
  if (item.cristal) { const [c, g] = lienzo(px), k = Math.floor(px / 13); pinta(g, cristal(0, 0), Math.round((px - 9 * k) / 2), Math.round((px - 12 * k) / 2), k); return c; }
  if (item.herr) return CTX.herrImg?.naturalWidth ? centrado(CTX.herrImg, [item.nivel * 26, item.herr === 'hacha' ? 26 : 0, 26, 26], px) : lienzo(px)[0];
  if (item.icon && art.objMap[item.icon]) return centrado(art.obj, art.objMap[item.icon], px);
  if (item.atlas) { const f = frameCanvas(item.atlas, 1); return centrado(f, [0, 0, f.width, f.height], px); }
  if (item.cat === 'hogar') {
    const c = item.casa || {}, k = c.pared ? 'pared' : c.piso ? 'piso' : null, id = item.tplId || item.id;
    if (k) { const [m, g] = lienzo(16); (MUESTRAS[k][c[k]] || MUESTRAS[k][k === 'pared' ? 'clasica' : 'madera'])(g); return centrado(m, [0, 0, 16, 16], px); }
    const f = art.casaMap?.[id]; if (f && art.casa) return centrado(art.casa, f, px);
  }
  return lienzo(px)[0];
}

// ---- la ventana ----
let tab = 'todo', sel = null, confirma = null; // confirma: qué botón espera el segundo toque
const open = () => !$('mochila').hidden;
const nodo = (tag, cls, ...hijos) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...hijos.filter((x) => x !== null && x !== undefined && x !== '')); return e; };
const cuantas = () => BAG.filter((i) => !i.cristal && !i.herr && !i.frasco).length;

function casilla(item, onTap, clave = null) {
  const b = nodo('button', 'ca'); b.type = 'button'; b.onclick = onTap;
  if (!item) { b.classList.add('vacia'); if (clave) { b.append(icono({icon: SIL[clave]})); b.setAttribute('aria-label', SLOT_NAME[clave.replace(/\d/, '')] + ': vacío'); } else b.tabIndex = -1; return b; }
  b.dataset.q = item.q ?? 1; b.append(icono(item)); b.title = item.name; b.setAttribute('aria-label', item.name + (item.n > 1 ? ` ×${item.n}` : ''));
  if (item.n > 1) b.append(nodo('span', 'n', String(item.n))); else if (item.fo) b.append(nodo('span', 'n fo', '+' + item.fo));
  if (item.mano) b.append(nodo('span', 'mano'));
  if (item.unico || item.fo >= 10) b.classList.add('oro'); else if (item.fo >= 5) b.classList.add('azul');
  if (sel?.uid === item.uid) b.classList.add('sel');
  return b;
}
const sum = () => {
  const st = {fue: 0, agi: 0, int: 0, agu: 0, cri: 0, vel: 0, def: 0, dcr: 0, ...(CTX.S.stats || {})}, c = combateMazmorra(st, setsDe(CTX.S.bag), CTX.S.weapon?.fam || 'puño', CTX.S.nivel?.nivel || 1);
  return {...st, vida: c.corazones, arm: c.armadura, cri: Math.round(c.critProb * 100) + '%', dcr: Math.round(c.critDano * 100) + '%'};
};
const LADOS = [['a', ['cabeza', 'collar', 'hombros', 'capa', 'pecho']], ['b', ['manos', 'piernas', 'pies', 'anillo1', 'anillo2']], ['c', ['arma', 'arma2', 'secundaria', 'abalorio']]];
let dicho = 0;
function decir(txt) { $('moNivel').textContent = txt; clearTimeout(dicho); dicho = setTimeout(nivel, 2200); } // el nombre del dato que tocaste, un momento
function nivel() { const nv = CTX.S.nivel || {nivel: 1, xp: 0, falta: 0}; $('moNivel').textContent = 'Nivel ' + nv.nivel; $('moXp').style.width = Math.round((nv.falta ? nv.xp / nv.falta : 1) * 100) + '%'; $('moXp').parentNode.title = nv.falta ? `Experiencia: ${nv.xp} de ${nv.falta}` : 'Nivel máximo'; }
function pintar() {
  if (!open()) return;
  $('moTabs').replaceChildren(...TABS.map(([k, ic]) => { const b = nodo('button', 'pes' + (k === tab ? ' sel' : ''), icono({icon: ic})); b.type = 'button'; b.title = TAB_NAME[k]; b.setAttribute('aria-label', TAB_NAME[k]);
    b.onclick = () => { tab = k; sel = null; CTX.sonar?.('click'); if (k === 'peces') CTX.pedirPeces?.(); $('moLista').scrollTop = 0; pintar(); }; return b; }));
  let list = tab === 'peces' ? peces() : BAG.filter((i) => (tab === 'todo' ? !i.frasco : CAT_TAB(i) === tab)); // los frascos, en Consumibles
  list = [...list.filter((i) => !i.herr), ...list.filter((i) => i.herr)]; // primero lo tuyo: las herramientas ya están en la barra
  $('moCuenta').textContent = tab === 'peces' ? `${list.length}/${CESTA}` : `${cuantas()}/${BAG_SIZE}`;
  const y = $('moLista').scrollTop, hay = Math.max(BAG_SIZE, list.length);
  $('moGrid').replaceChildren(...Array.from({length: hay}, (_, i) => casilla(list[i] || null, () => pick(list[i] || null))));
  $('moLista').scrollTop = y; $('moAlbum').hidden = tab !== 'peces' || !CTX.abrirLibro;
  for (const [l, ks] of LADOS) $('mo-' + l).replaceChildren(...ks.map((k) => casilla(EQ[k] || null, () => (EQ[k] ? pick(EQ[k]) : decir(SLOT_NAME[k.replace(/\d/, '')])), k)));
  const s = sum(); $('moStats').replaceChildren(...STAT.map(([k, nom, ic]) => { const b = nodo('button', '', sprite('st_' + ic), String(s[k])); b.type = 'button'; b.title = nom; b.setAttribute('aria-label', `${nom}: ${s[k]}`); b.onclick = () => decir(`${nom}: ${s[k]}`); return b; }));
  nivel(); ficha();
}
// tu personaje sobre su constelación; se mueve mientras la ventana está abierta
function anima(t) {
  if (!open()) return;
  requestAnimationFrame(anima);
  const c = $('moCv'), d = devicePixelRatio || 1, W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d); if (!W || !H) return;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d'), u = Math.max(2, Math.round(15 * d / 11)), cx = Math.round(W / 2), k = Math.max(2, Math.min(Math.round(8 * d), Math.floor((H - 16 * u) / 24))), pie = Math.min(H - 7 * u, Math.round(H / 2 + 14 * k)); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
  const r = Math.min(44, Math.floor(H / u / 2) - 1); pinta(g, (anima.f ||= {})[r] ||= filigrana(r, 0.3), cx - r * u, Math.round(H / 2 - r * u), u);
  for (const [w, a] of [[34, .10], [26, .16], [16, .22]]) { g.fillStyle = `rgba(159,224,255,${a})`; g.fillRect(cx - w * u / 2, pie - u, w * u, 2 * u); g.fillRect(cx - (w - 6) * u / 2, pie - 2 * u, (w - 6) * u, 4 * u); }
  drawChar(g, CTX.S.look?.c ?? 0, 0, Math.floor(t / 125) % 8, cx, pie, false, k);
  for (let i = 0; i < 8; i++) { const q = (t / 3200 + i * 0.29) % 1, x = cx + Math.round(((i * 37) % 60 - 30) + Math.sin(t / 700 + i) * 2) * u, y = Math.round(pie / u - q * (H / u - 14)) * u; g.globalAlpha = Math.min(1, q * 6) * (1 - q); g.fillStyle = i % 3 ? CR.agua : CR.claro; g.fillRect(x, y, u, u); }
  g.globalAlpha = 1;
}

// ---- la ficha ----
const pesoTxt = (kg) => (kg < 1 ? `${Math.max(1, Math.round(kg * 1000))} g` : `${String(kg).replace('.', ',')} kg`);
// {tipo, st: [[ícono, nombre, valor, diferencia]], l: [[clase, texto]]}
function datos(i, cmp) {
  const l = [], add = (t, cls = '') => l.push([cls, t]);
  if (i.pez) { if (i.mano) add('Lo llevas en las manos.', 'bien'); if (i.txt) add(`“${i.txt}”`, 'cita'); add('Véndelo a La del velo, en el estanque de la Fragua.', 'baja'); return {tipo: [RAREZAS[i.r]?.n, i.rasgos, pesoTxt(i.kg), `vale ${i.valor}`], st: [], l}; }
  if (i.cristal) { add('Lo pide Remache en su taller y Bruni para forjar.'); add('Se pica en las vetas de cristal de las Tierras.', 'baja'); return {tipo: ['Material', `Tienes ${i.n}`], st: [], l}; }
  if (i.herr) { add(i.herr === 'pico' ? 'Para picar las vetas de las Tierras.' : 'Para talar los árboles viejos de las Tierras.'); add(`“${i.txt}”`, 'cita'); return {tipo: ['Herramienta'], st: [], l}; }
  const lugar = i.cat === 'equipo' ? SLOT_NAME[i.slot] : '', tipo = [i.tipo, lugar === i.tipo ? '' : lugar, i.n > 1 ? `Tienes ${i.n}` : '', i.unico ? 'Único' : i.liga === 'ligado' ? 'Ligado' : i.liga === 'al_recoger' ? 'Se liga al recogerlo' : i.liga === 'al_equipar' ? 'Se liga al equiparlo' : ''];
  const req = i.cat === 'equipo' ? reqNivel(i.tpl) : 1; if (req > 1) add('Requiere nivel ' + req, (CTX.S.nivel?.nivel || 1) >= req ? 'baja' : 'mal');
  const claves = [...new Set([...Object.keys(i.st || {}), ...Object.keys(cmp?.st || {})])], st = claves.map((k) => [k, STAT_N[k], i.st?.[k] || 0, cmp ? (i.st?.[k] || 0) - (cmp.st?.[k] || 0) : 0]);
  if (i.uso) add(i.uso, 'bien');
  if (i.frasco) add(`${i.frasco.n} de ${i.frasco.de} llenos. Se llenan en la fuente.`);
  for (const u of i.cat === 'equipo' ? [] : usosDe(i.tplId).slice(0, 5)) add(u + '.');
  if (i.cat === 'hogar') add('Para tu casa: sube por el camino de arriba de la plaza.');
  if (i.set && SETS[i.set]) {
    const S2 = SETS[i.set], have = Object.values(EQ).filter((e) => e.set === i.set).length, total = Object.values(TEMPLATES).filter((t) => t.set === i.set).length;
    add(`${S2.name} ${have}/${total}`, 'set');
    for (const [n, b] of Object.entries(S2.bonus)) add(`${n} piezas: ` + Object.entries(b).map(([k, v]) => `+${v} ${STAT_N[k]}`).join(', '), have >= +n ? 'bien' : 'baja');
    if (S2.especialTxt) add('6 piezas: ' + S2.especialTxt, have >= 6 ? 'bien' : 'baja');
  }
  if (i.txt) add(`“${i.txt}”`, 'cita');
  if (i.serie) add(`N.º ${i.serie}${i.unico ? ' de 1' : ''}${i.por ? `, lo encontró ${i.por}` : ''}`, 'baja');
  for (const h of i.hist || []) add(h, 'baja');
  return {tipo, st, l};
}
function acciones(worn, eqKey) { // [texto, qué hace, 'primary' | 'danger' | '']
  const acts = [], pide = (key, label, fn) => acts.push(confirma === key ? ['¿Seguro?', () => { confirma = null; fn(); }, 'danger'] : [label, () => { confirma = key; ficha(); }, '']);
  if (sel.pez) { // sostenerlo en las manos o devolverlo al agua
    const id = sel.id; pide(sel.uid, 'Al agua', () => act({t: 'pesca', a: 'devolver', id}));
    acts.push([sel.mano ? 'Guardar' : 'Sostener', () => act({t: 'pesca', a: 'sostener', id: sel.mano ? null : id}), 'primary']); return acts;
  }
  const suelto = !sel.cristal && !sel.frasco && !sel.herr && !worn;
  if (suelto && sel.liga !== 'ligado') acts.push(['Soltar', () => act({t: 'drop', uid: sel.uid}), '']);
  // Desmontar: lo deshaces por monedas. Lo bueno (raro o mejor), lo puesto en otra casilla o un montón entero piden un segundo toque.
  if (suelto && !sel.unico && sel.precio > 0) {
    const uno = () => act({t: 'desmontar', uid: sel.uid}), con = (txt, n) => [txt, CTX.plata(n)];
    if ((sel.q || 1) >= 3) pide(sel.uid, con('Desmontar', sel.precio), uno); else acts.push([con('Desmontar', sel.precio), uno, '']);
    if (sel.n > 1) pide(sel.uid + ':todo', con('Todo', sel.precio * sel.n), () => act({t: 'desmontar', uid: sel.uid, todo: true}));
  }
  { const d = !worn && sel.cat === 'equipo' && !sel.herr && TEMPLATES[sel.tplId] ? fundido(sel, TEMPLATES[sel.tplId], armTpl(sel.tplId)) : null; // un arma vuelve a ser material
    if (d) pide(sel.uid + ':fu', `Fundir: ${d.n} de ${TEMPLATES[d.k].name.toLowerCase()}`, () => act({t: 'fundir', uid: sel.uid})); }
  { const k = sel.herr || (sel.tplId && CTX.rapido?.(sel.tplId) ? sel.tplId : null); if (k) acts.push([CTX.enBarra?.(k) ? 'Sacar de la barra' : 'A la barra', () => { CTX.alternarBarra?.(k); ficha(); }, '']); }
  if (sel.herr) { if (CTX.S.mano !== sel.herr) acts.push(['En la mano', () => { CTX.usarHerr?.(sel.herr); ficha(); }, 'primary']); }
  else if (sel.cat === 'equipo') acts.push([worn ? 'Quitar' : 'Equipar', () => (worn ? unequip(sel) : equip(sel, eqKey)), 'primary']);
  else if (sel.lanza) acts.push(['Lanzar', () => { const k = sel.tplId; close(); CTX.startAim(k); }, 'primary']);
  else if (sel.usable) acts.push([{comer: 'Comer', receta: 'Leer', viento: 'Leer', cofre: 'Abrir'}[sel.uso0] || (sel.frasco ? 'Beber' : 'Usar'), () => act({t: 'use', uid: sel.uid}), 'primary']);
  return acts;
}
function ficha() {
  const f = $('moFicha'); f.hidden = !sel; $('moYo').classList.remove('tapado'); $('moIzq').classList.remove('tapado'); if (!sel) return;
  const worn = Object.values(EQ).some((e) => e.uid === sel.uid), eqKey = sel.slot === 'anillo' ? (EQ.anillo1 ? 'anillo2' : 'anillo1') : sel.slot === 'arma' && EQ.arma && !EQ.arma2 ? 'arma2' : sel.slot;
  const cmp = !worn && sel.cat === 'equipo' ? EQ[eqKey] : null, d = datos(sel, cmp), q = Math.max(0, Math.min(5, sel.q ?? 1));
  f.dataset.q = q; f.classList.toggle('izq', worn); $(worn ? 'moIzq' : 'moYo').classList.add('tapado');
  const est = nodo('span', 'est'); est.style.setProperty('--n', q);
  const cab = nodo('header', 'fi-cab', nodo('div', '', nodo('b', '', sel.name), nodo('small', '', d.tipo.filter(Boolean).join(' · ')), q ? est : null), icono(sel, 64));
  const st = d.st.map(([k, nom, v, dif]) => nodo('li', '', sprite('st_' + ({def: 'agu', agu: 'vida'}[k] || k)), nodo('span', '', nom), nodo('b', '', v ? '+' + v : '0'), dif ? nodo('i', dif > 0 ? 'bien' : 'mal', (dif > 0 ? '+' : '−') + Math.abs(dif)) : null));
  const pie = nodo('footer', 'fi-pie', ...acciones(worn, eqKey).map(([txt, fn, cls]) => { const b = nodo('button', ('px-btn ' + cls).trim(), ...[txt].flat()); b.type = 'button'; b.onclick = () => { CTX.sonar?.('click'); fn(); }; return b; }));
  f.replaceChildren(cab, nodo('div', 'fi-cuerpo rueda', st.length ? nodo('ul', 'fi-st', ...st) : null, ...d.l.map(([cls, t]) => nodo('p', cls, t))), pie);
}
function pick(item) {
  confirma = null; CTX.sonar?.('click'); sel = !item || sel?.uid === item.uid ? null : item; pintar();
}
// El servidor decide; la ventana se redibuja cuando llega el 'me' con la mochila nueva.
function act(msg) { CTX.send(msg); sel = null; confirma = null; pintar(); }
function equip(item, key) { act({t: 'equip', uid: item.uid, slot: key}); }
function unequip(item) { if (cuantas() >= BAG_SIZE) { CTX.toast?.('Tu mochila está llena'); return; } act({t: 'unequip', uid: item.uid}); }

export function redraw() { if (!open()) return; sync(); pintar(); }
export async function openInv(t) { await load(); if (TAB_NAME[t]) tab = t; CTX.pedirPeces?.(); sel = null; confirma = null; sync(); CTX.abrir(); pintar(); requestAnimationFrame(anima); }
export function close() { sel = null; $('mochila').hidden = true; CTX.sonar?.('cerrar'); }
export const invOpen = open;
export function initInv(ctx) {
  if (ctx) CTX = ctx;
  const b = $('bagBtn'); if (!b) return;
  load().then(() => $('bagIcon').getContext('2d').drawImage(icono({icon: 'mochila'}), 0, 0));
  b.onclick = () => (open() ? close() : openInv());
  $('moAlbum').onclick = () => { close(); CTX.abrirLibro('album'); };
  $('moFicha').onclick = (e) => { if (e.target.closest('.fi-cab')) { sel = null; pintar(); } }; // tocar su encabezado la guarda
  // En captura y sin propagar: con la Mochila abierta, Escape solo la cierra (no abre el menú del juego).
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' || !CTX.enJuego?.()) return; if (e.key === 'i' || e.key === 'b') { e.preventDefault(); e.stopPropagation(); open() ? close() : openInv(); } else if (e.key === 'Escape' && open()) { e.stopPropagation(); if (sel) { sel = null; pintar(); } else close(); } }, true);
}
