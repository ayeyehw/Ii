// La Plaza: menú animado, mundo en vivo (WebSocket), pelea, objetos con uso, gallinas, secretos y la fuente de los deseos.
// Con ?demo=1 todo corre en el navegador con compañeros simulados (para probar sin cuenta).
import {MAPS, SPRITES, ITEM_NAMES, MAP_W, MAP_H, mapW, mapH, FOUNTAIN, SWORD, PORTAL, SECRETS, BOARD, EGG_SIGN, CASAS_DOOR, HERRERO, walkable, exitAt, findPath} from './plaza-maps.mjs';
import {ATAJOS} from './plaza-plano.mjs';
import {BARCO, OLLA} from './plaza-mercadillo.mjs';
import {RECORDS_BOSQUE} from './plaza-bosque.mjs';
import {Plaza as Escena} from './plaza/nueva/escena.js?v=5';
import {costoForja, MAX_FORJA, RECETAS, MATERIALES, cuantoHay} from './plaza-forja.mjs';
import {NOMBRE_HERR, TXT_HERR, RECETAS_HERR, NIVELES_HERR, HACHA_DE, herrPara, ALCANCE_HERR, esperaHerr, SOBRA_HERR} from './plaza-herramientas.mjs';
import {MINERALES, NIVELES, costoTemple} from './plaza-armaduras.mjs';
import {NOTICIAS, ULTIMA, pendientes} from './plaza-noticias.mjs?v=12';
import {gastoBaston, createRoom, join, leave, handle, tick, CHARACTER_COUNT, MAX_INV, MAX_HP, RARITY, RARITY_NAMES, RARITY_ODDS, WISH_COST, WISH10_COST, PITY_LEG, EV_COST, EV_WARN, RACE_NAMES, RACE_AMOUNTS, RACE_PAY, RACE_SEGS, EGG_FALL} from './plaza-core.mjs?v=40';
import {G, FONT, letra, loadArt, drawFrame, drawChar, drawCharArm, charCanvas, frameCanvas, drawIcon, iconCanvas, iconSize, pixelText, pixelBox} from './plaza-gfx.js?v=30';
import {TEMPLATES} from './plaza-catalog.mjs';
import {CR, COLOR_Q, pinta, filigrana, cristal, casilla, boton as piezaBoton, barra as piezaBarra, rombo, romboLleno, separador} from './plaza-cristal.mjs';
import {rollItem, addItem, bagOf, BAG_SIZE} from './plaza-items.mjs';
import {Audio} from './plaza-audio.js?v=15';
import {cuerpoQuieto, soltarCuerpo, tintineo} from './plaza-cliente.mjs';
import {ambienteZona} from './plaza-ambiente.js?v=2';
import {FAM, rodarEspera} from './plaza-armas.mjs';
import {dibujarGolpe, dibujarEstallido, dibujarNumero, estiloGolpe} from './calabozo-golpe.mjs?v=6';
import {nivelDe, xpPara} from './plaza-nivel.mjs';
import {estiloEfecto, claveCorte, dibujarCorte, dibujarCorteSprite, dibujarBala, dibujarImpacto, dibujarArmaEnMano} from './plaza-armas-fx.js?v=9';
import {apilarNombres, subirHastaLibre, suavizar} from './plaza-nombres.js?v=1';
import {iniciarCalabozo, precargarCalabozo} from './calabozo.js?v=202';
import {abrirAntesala} from './antesala.js?v=10';
import {abrirColado} from './plaza-colado.js?v=9';
import * as FR from './plaza-fragua.js?v=17'; // la Fragua del Portón: zona, luz, estanque y pesca
import * as RM from './plaza-remache.js?v=3'; // el taller de Remache (oeste de Las Afueras): zona, robot, trato y conversación
import {crearPelea} from './plaza-pelea.js?v=4'; // la pelea del calabozo, también acá arriba
import * as SK from './plaza-sk.js?v=4'; // balas, fogonazos y el Tajo del Glaciar al estilo Soul Knight
import {PESCAR, PESCADERA} from './plaza-fragua.mjs?v=6';
import {cargarPv, dibujarPv, durPv} from './plaza-pvfx.js?v=2';
import {propsCalabozo} from './calabozo-pixel.js?v=2';
import {JEFE} from './plaza-jefe.mjs';
import {ESPECIALES, especialArma} from './plaza-especial.mjs';
import {ESPANTA} from './plaza-parcela.mjs';
import {abreNoche} from './plaza-feria.mjs';
import {PATIO, FAMS_PATIO, MEDALLAS, medallaDe} from './plaza-patio.mjs';
import {crearNido, lugaresNido, NIDO_MUESTRA} from './nido-robo.mjs';
import {crearRastros, lugaresBosque, RASTROS_MUESTRA} from './bosque-rastros.mjs';
import {crearCocina, lugaresHorno} from './horno-cocina.mjs';
import {crearFogonPlaza, lugarFogon} from './fogon-plaza.mjs'; // la olla de Huesitos, al lado del portal del calabozo
import {PRISA_PLATO, plato} from './plaza-cocina.mjs';
import {crearFeria, lugaresFeria, PUESTOS_MUESTRA} from './feria-puestos.mjs';
import {crearParcela, lugaresParcela, DE_MUESTRA} from './huerto-parcela.mjs';
import {PERDIDOS, PUESTO_Y, CAMBIOS, perdido} from './plaza-vecinos.mjs';
import {SOMBRAS, COSAS, VECINOS, BARRIO, MERCADER, PREMIO_ENCARGO, mercaderAqui} from './plaza-mundo.mjs';
import {TABLON_JEFE} from './plaza-jefe.mjs';
import * as PO from './plaza-pollo.mjs?v=3';
import {CARTEL_RECORDS} from './plaza-records.mjs';
import {etapaDe} from './plaza-descenso.mjs?v=c39';
import {OBRA, MEJORAS, DONES, premioEncargo, minutosMercader} from './plaza-pueblo.mjs';
import {arteMundo} from './plaza-mundo-arte.js?v=1';
import {cargarPoderFx, brillo, dibujarBrillos, brillosActivos} from './plaza-poder-fx.js?v=3';
import * as TZ from './plaza-tierras.js?v=55';
import * as CRI from './plaza-criaturas.js?v=1';
import * as MINAS from './plaza-minas.js?v=1';
import {MONTURAS} from './plaza-monturas.mjs';
import * as MASC from './plaza-mascotas.js?v=13';
import {OBELISCOS, SANTUARIOS, BENDICIONES_MUNDO, DUNGEONS, zonaDe, nieblaEn, lunaRoja, esNoche, RUINAS, BRUMA} from './plaza-tierras.mjs';

const $ = (id) => document.getElementById(id);
const ARMERIA = !!window.PZ_ARMERIA; // página de prueba de armas (demo sin cuenta, con bots que pelean)
const DEMO = new URLSearchParams(location.search).has('demo') || ARMERIA || !!window.PZ_DEMO;
// Objetos: la mochila real llega en 'me' (S.bag); la barra rápida muestra lo que se usa o se lanza, más la espada.
const tplOf = (k) => (k === 'espada' ? 'espada_piedra' : k);
const kindOf = (tpl) => (tpl === 'espada_piedra' ? 'espada' : tpl);
const itemName = (k) => ITEM_NAMES[k] || TEMPLATES[tplOf(k)]?.name || k;
const QUICK = (t) => t && (t.id === 'espada_piedra' || ['lanzar', 'curar', 'rapido', 'gigante', 'regalar', 'comer', 'viento'].includes(t.uso) || ['huevo', 'diamante'].includes(t.id));
G.itemArt = (k) => { const t = TEMPLATES[tplOf(k)]; return t && {atlas: t.atlas, icon: t.icon}; };
function quickbar() {
  const q = S.bag.filter((it) => (it.lugar === 'mochila' || it.tpl === 'espada_piedra') && QUICK(TEMPLATES[it.tpl])); // lo que se usa al tiro: va a la barra de abajo
  acomodarBarra([...q, ...CO.barra()]);
  S.bagUsed = S.bag.filter((it) => it.lugar === 'mochila').length;
}
// ---------- la barra de abajo ----------
// Nueve casillas que se ordenan arrastrando. Guardan el arma, el pico, el hacha y las cosas rápidas de la mochila; el orden queda en este teléfono.
// Lo que se lleva en la mano (S.mano) es el arma, el pico o el hacha: se elige tocando la casilla, con 1 a 9 o con la rueda.
const BARRA_N = 9, MANOS = ['arma', 'pico', 'hacha'];
function leerBarra() {
  try { const b = JSON.parse(localStorage.getItem('pz-barra')); if (Array.isArray(b?.l) && b.l.length === BARRA_N) return {l: b.l.map((k) => (typeof k === 'string' ? k : null)), fuera: Array.isArray(b.fuera) ? b.fuera : []}; } catch {}
  return {l: ['arma', 'pico', 'hacha', ...Array(BARRA_N - 3).fill(null)], fuera: []};
}
function guardarBarra() { try { localStorage.setItem('pz-barra', JSON.stringify(S.barra)); } catch {} }
function acomodarBarra(q) {
  const b = S.barra ||= leerBarra(), hay = new Map();
  for (const it of q) { const k = kindOf(it.tpl), v = hay.get(k); if (v) v.n += it.n ?? 1; else hay.set(k, {uid: it.uid, n: it.n ?? 1}); }
  b.l = b.l.map((k, i) => (k && b.l.indexOf(k) === i && (MANOS.includes(k) || hay.has(k)) ? k : null));
  for (const k of [...MANOS, ...hay.keys()]) if (!b.l.includes(k) && !b.fuera.includes(k)) { const i = b.l.indexOf(null); if (i >= 0) b.l[i] = k; }
  if (!b.l.includes('arma')) { const i = b.l.indexOf(null); b.l[i >= 0 ? i : 0] = 'arma'; } // el arma siempre a mano
  S.inv = b.l.map((k) => (k && !MANOS.includes(k) ? k : null)); S.invUid = S.inv.map((k) => hay.get(k)?.uid); S.invN = S.inv.map((k) => hay.get(k)?.n || 0);
  if (!b.l.includes(S.mano)) S.mano = 'arma';
  guardarBarra();
}
// Desde la mochila: poner o sacar algo de la barra.
function enBarra(k) { return !!S.barra?.l.includes(k); }
function alternarBarra(k) {
  const b = S.barra; if (!b) return;
  if (b.l.includes(k)) { b.l[b.l.indexOf(k)] = null; b.fuera = [...b.fuera.filter((x) => x !== k), k]; }
  else { b.fuera = b.fuera.filter((x) => x !== k); if (!b.l.includes(null)) { const i = b.l.findLastIndex((x) => !MANOS.includes(x)); if (i >= 0) { b.fuera.push(b.l[i]); b.l[i] = null; } } const i = b.l.indexOf(null); if (i >= 0) b.l[i] = k; }
  quickbar(); renderHud();
}
function ponerMano(k) {
  if (S.mano === k || !enBarra(k)) return; S.mano = k; S.manoT = now0(); S.carga = null; const me = meP(); if (me) me.herrT = 0;
  sonar('click', {vol: 0.7, rate: k === 'arma' ? 1 : 0.8}); renderHud();
}
const conHerr = () => S.mano === 'pico' || S.mano === 'hacha';
let invMod = null; // el cuaderno, cuando termina de cargar
const SPEED = 72, REMOTE_SPEED = 75, SEND_EVERY = 120, REGEN_MS = 20000;
const RCOL = ['#9be7a0', '#5fb0e6', '#c07ef0', '#f7c548'];
const HINTS = {
  rosa: ['Regalar', 'Se la das a quien tengas más cerca: le cura toda la vida y suma una rosa a su nombre.'],
  corazon: ['Comer', 'Recuperas toda tu vida.'],
  estrella: ['Usar', 'Corres mucho más rápido durante 15 segundos.'],
  bomba: ['Lanzar', 'Tócala y luego toca dónde tirarla. Quita 2 corazones a quien esté cerca.'],
  huevo: ['Empollar', 'Sale una gallina que se queda paseando. Dicen que a veces sale una dorada…'],
  diamante: ['Canjear', 'Lo cambias por 25 monedas.'],
  fuego: ['Lanzar', 'Una bola de fuego chica. Quita 1 corazón.'],
  hongo: ['Comer', 'Te vuelves gigante un rato.'],
  espada: ['Equipar', 'Con la espada tus golpes llegan más lejos y quitan 2 corazones.'],
};
const SIGNS = {
  tablon: ['Tablón de la plaza: "Se busca a quien saque la espada del bosque. Dicen que se necesita fuerza de equipo… o mucha paciencia."',
    'Tablón de la plaza: "Quien se siente en las dos bancas y en las dos sillas del café el mismo día, encontrará su recompensa."',
    'Tablón de la plaza: "La fuente concede deseos a cambio de monedas. A veces, si te ve triste, te las devuelve."',
    'Tablón de la plaza: "Perdí un diamante detrás del árbol más rosado. Si lo encuentras, quédatelo."'],
  letrero: ['Huerto de Chicken Love You. Las gallinas responden cuando alguien dice cierta frase en el chat…',
    'Huerto. No pisar las flores. Sí se pueden pisar los hongos (con cuidado).',
    'Huerto. Los huevos se empollan en la mochila, no en el suelo.'],
};

// ---------- estado ----------
const S = {
  tz: {obel: [], leidos: TZ.fragmentosLeidos(), bend: null, santuEn: {}, cofT: [], cofAbre: {}, secT: [], secEn: {}}, // las Tierras Calladas: obeliscos, fragmentos leídos, bendición
  mode: 'menu', sub: 'press', joined: false, me: null, map: 'plaza', players: new Map(), items: new Map(), chicks: new Map(),
  fx: [], floats: [], proj: [], stampede: null, sword: {pulls: 0, empty: false, shakeAt: 0, at: 0},
  inv: [], invUid: [], invN: [], bag: [], bagUsed: 0, stats: null, combat: null, coins: 0, own: [], look: null, weapon: null, pity: 40, roster: [], admin: false, name: '', logged: !!DEMO,
  path: null, goal: null, lastSend: 0, sentX: 0, sentY: 0, warping: false, keys: new Set(), joy: null, joyUsed: (() => { try { return localStorage.getItem('pz-joy') === '1'; } catch { return false; } })(), aim: null, sel: -1,
  speedUntil: 0, shakeUntil: 0, shakeMag: 0, flash: null, gacha: null, stepAt: 0, stillSince: 0, searched: new Set(), konami: [],
  menuSel: 0, menuButtons: [], menuNPC: new Map(), petals: [], pointer: null,
  ev: null, drops: new Map(), mago: null, evEnd: null, evPing: 0, aimTouch: false, aimHold: null, slotDrag: null, dragEnd: 0,
  mira: 0, mano: 'arma', balas: new Map(), golpesFx: [], carga: null, stopUntil: 0, stopT: 0, racha: {n: 0, t: -1e9, pop: 0, max: 0}, energia: null, actPress: null, mouseAim: false, rodarUntil: 0, rodarA: 0,
  sombras: new Map(), cosas: new Map(), ondas: [], esp: null, jefe: null, pueblo: {fondo: 0, nivel: 0, meta: MEJORAS[0].meta, desde: 0, top: []}, encargos: [], mercOf: null, mercAqui: false, trozos: [], confeti: [], nivelFx: null, animales: [], coinFloat: null, coinCombo: {n: 0, t: -1e9, ult: -1e9}, coinOtros: {n: 0, t: -1e9, ult: -1e9},
  race: null, raceEnd: null, myBet: null, pick: {c: 0, amt: 10}, eg: null, eggs: new Map(), egEnd: null, wx: [], rainSnd: null,
};
const CORTES = {img: new Image(), map: null}; CORTES.img.src = './plaza/cortes.png?v=1'; fetch('./plaza/cortes.json?v=1').then((r) => r.json()).then((m) => { CORTES.map = m; }).catch(() => {});
const MAGO = new Image(); MAGO.src = './plaza/mago.png?v=1'; // la cabeza del mago (foto pasada a pixel, con su permiso)
const meP = () => S.players.get(S.me);
const now0 = () => performance.now();
function addPlayer(p) {
  const old = S.players.get(p.id), t = now0();
  S.players.set(p.id, {...old, ...p, tx: p.x, ty: p.y, flip: old?.flip || false, moving: false, hp: p.hp ?? maxOf(p), hitAt: old?.hitAt || t,
    say: old?.say || '', sayAt: old?.sayAt || 0, sayUntil: old?.sayUntil || 0, emote: null, emoteAt: 0, emoteUntil: 0, hurtUntil: 0, dance: 0, ko: null, swingAt: 0, giantUntil: 0, starUntil: 0});
}
function maxOf(p) { return p?.maxHp || MAX_HP; }
const hpOf = (p, t) => (p.hp >= maxOf(p) ? maxOf(p) : Math.min(maxOf(p), p.hp + Math.floor((t - p.hitAt) / REGEN_MS)));

// ---------- conexión ----------
let net = null, firstMe = true;
function onMsg(m) {
  if (S.cal) S.cal.msg(m);
  const t = now0(), me = meP();
  switch (m.t) {
    case 'hello': {
      const changed = S.map !== m.map && S.joined;
      S.me = m.you; S.map = m.map; S.players.clear(); S.items.clear(); S.chicks.clear(); S.path = null; S.goal = null; if (S.warping && S.warpT && t - S.warpT < 4000) S.llegaT = t; S.warping = false; S.joined = true;
      for (const p of m.players) addPlayer(p);
      for (const it of m.items) S.items.set(it.id, it);
      for (const c of m.chicks) addChick(c);
      S.sombras.clear(); S.cosas.clear(); S.trozos = []; S.tz.est = null; for (const x of m.sombras || []) addSombra(x, t, false); for (const x of m.cosas || []) addCosa(x, t, false);
      if (m.obel) { S.tz.obel = m.obel; INTER.tierras = interactables('tierras'); }
      if (m.cofT) { S.tz.cofT = m.cofT; INTER.tierras = interactables('tierras'); }
      if (m.secT) { S.tz.secT = m.secT; INTER.tierras = interactables('tierras'); }
      if (m.zonas) S.tz.zonas = m.zonas;
      if (MAPS[m.map]?.mundo) TZ.cargarTierras();
      if (changed || MAPS[m.map]?.mundo) resize(); // el zoom depende del tamaño del mapa: al volver de las Tierras se recalcula (si no, la vista quedaba más ancha que la plaza)
      if (m.huerto) PA.poner(m.huerto, t); if ('cult' in m) PA.cult(m.cult, t); if (m.feria) PF.poner(m.feria); if (m.bos) BR.poner(m.bos, t); if (m.nid) NR.poner(m.nid, t); if (m.cinta) setTimeout(() => BR.cria({a: 'cinta', ...m.cinta}), 2200); if (m.caja && !S.cajaVista) { S.cajaVista = 1; setTimeout(() => PF.saludo(m.caja), 2600); } S.enT ||= t;
      S.mercAqui = !!m.merc; crearAnimales(m.map); setJefe(m.jefe, t); if (m.esp) setEsp(m.esp); if (m.pueblo) S.pueblo = m.pueblo;
      if ('jefeVivo' in m) { S.jefeVivo = m.jefeVivo; if (m.map === 'plaza' && m.jefeVivo && !S.jefeAvisado) { S.jefeAvisado = true; setTimeout(() => toast('El Pollo de Hule anda suelto en su nido, al fondo del bosque.'), 1200); } }
      Object.assign(S.sword, {pulls: m.sword.pulls, empty: m.sword.empty});
      const p = meP(); if (p) { S.sentX = p.x; S.sentY = p.y; }
      S.tranquiloPedido = !!meP()?.tranquilo; S.balas.clear(); S.golpesFx = []; PE.limpiar();
      evSync(m.ev, t); raceSync(m.race, t); eggSync(m.eggs, t); if (m.ev?.phase === 'intro' && m.map === 'plaza' && m.ev.in > 600) S.mago = {start: t - (4200 - m.ev.in)};
      snapCamera = true; if (changed) { sonar('viaje'); S.flash = {start: t, color: '#000', dur: 520, hold: 140}; }
      break;
    }
    case 'me': {
      if (m.herr) S.herr = m.herr; // el mejor pico y hacha que tiene (los forja Bruni)
      const gained = m.coins - S.coins;
      if (!firstMe && gained > 0 && me) { // monedas seguidas: un solo número que crece y un tintineo que sube de tono
        const cf = S.coinFloat, junto = cf && t - cf.start < 450 && S.floats.includes(cf);
        if (junto) { cf.n += gained; cf.text = '+' + cf.n; cf.start = t; cf.until = t + 1100; cf.x = me.x; cf.y = me.y - 30; } else { S.coinFloat = floatText('+' + gained, me.x, me.y - 30, '#6fc3ff'); S.coinFloat.n = gained; }
        const son = tintineo(S.coinCombo, t); if (son) sonar('moneda', son); // muchas seguidas: una cada tanto, no una encima de otra
      }
      firstMe = false;
      Object.assign(S, {nivel: m.nivel, bag: m.bag || [], stats: m.stats, combat: m.combat, coins: m.coins, cristales: m.cristales || 0, own: m.own, look: m.look, weapon: m.weapon, coc: m.coc || null, fra: m.fra || null, vec: m.vec || [], vian: m.vian || [], fog: m.fog || null, cof: m.cof || null, pity: m.pity, pityL: m.pityL ?? PITY_LEG});
      quickbar(); renderCombateHud(); renderNivel(); if (!$('mercader').hidden) renderMercader(); if (!$('puesto').hidden) renderPuesto(); PF.refresca(); ponerPuestos(); CO.pintar(); if (!$('fuente').hidden) CO.pintarFrascos();
      if (me) { me.weapon = m.weapon; me.look = m.look; if (m.combat) me.maxHp = m.combat.maxHp; }
      if (m.look && !DEMO) try { localStorage.setItem('pz-look', String(m.look.c)); } catch {}   // la casa usa el mismo personaje
      { const antes = S.mascCasa; S.masc = m.masc || null; S.mascCasa = !!m.mascCasa; if (me) me.masc = S.mascCasa ? null : S.masc;
        ponerMascBtn?.(S.masc, S.mascCasa, m.mascs); if (S.masc && antes !== undefined && antes !== S.mascCasa) toast(MASC.dichoCasa(S.masc, S.mascCasa), false, '', {icono: MASC.retrato(S.masc)}); }
      if (me) me.mont = m.mont || null; S.monts = m.monts || []; ponerMontBtn?.(S.monts, m.mont);
      quizaAdopcion();
      invMod?.redraw();
      if (S.aim !== null && TEMPLATES[S.inv[S.aim]]?.uso !== 'lanzar') endAim();
      renderHud(); if (!$('coleccion').hidden) renderCollection(); if (!$('fuente').hidden) renderWish(); if (!$('herrero').hidden) renderHerrero();
      break;
    }
    case 'bonus': toast(`Regalo del día: +${m.coins} monedas`, true, '', {icono: monedaIcono(), q: 4, rotulo: 'Obtenido'}); break;
    case 'join': { const nuevo = !S.players.has(m.p?.id); addPlayer(m.p); if (nuevo && S.map === 'tierras' && m.p?.id !== S.me && m.p?.x != null) { trozos(m.p.x, m.p.y - 10, ['#ffffff', '#9fe0ff'], 8, 0.6); addFx('pilar', m.p.x, m.p.y, 500, {col: '#9fe0ff'}); } break; } // y quien llega aparece en luz
    case 'leave': { const q = S.players.get(m.id); S.players.delete(m.id); if (q && S.map === 'tierras' && m.id !== S.me) { trozos(q.x, q.y - 10, ['#ffffff', '#9fe0ff'], 8, 0.6); addFx('pilar', q.x, q.y, 500, {col: '#9fe0ff'}); } break; } // afuera, quien se va (a una mazmorra, de viaje) se deshace en luz
    case 'move': {
      const p = S.players.get(m.id); if (!p || m.id === S.me) return;
      p.tx = m.x; p.ty = m.y; p.sit = false; p.dance = 0;
      if (Math.hypot(p.x - m.x, p.y - m.y) > 90) { p.x = m.x; p.y = m.y; }
      break;
    }
    case 'say': { const p = S.players.get(m.id); if (p) { p.say = m.text; p.sayAt = t; p.sayUntil = t + 4500 + m.text.length * 70; if (oyeA(p)) sonar('gesto', {vol: 0.35 * cerca(p.x, p.y), rate: 1.4}); } break; }
    case 'emote': {
      const p = S.players.get(m.id); if (!p) return;
      if (m.e === 'sentarse') { p.sit = true; sonar('sentarse', {vol: 0.6}); break; }
      p.emote = m.e; p.emoteAt = t; p.emoteUntil = t + 2400; if (oyeA(p)) sonar('gesto', {vol: 0.6 * cerca(p.x, p.y)});
      if ({amor: 1, baile: 1, risa: 1, enojo: 1}[m.e]) pvFx(m.e, p.x + 9, p.y - 30);
      if (m.e === 'baile') p.dance = t + 2600;
      break;
    }
    case 'roster': S.roster = m.list; $('onlineCount').textContent = m.list.length; if (!$('online').hidden) renderOnline(); break;
    case 'spawn': S.items.set(m.it.id, {...m.it, t0: m.it.de ? t + Math.random() * 120 : undefined, alto: Math.random() * 10});
      if (m.it.de && m.it.k !== 'moneda' && (m.it.q ?? 1) >= 3 && cerca(m.it.x, m.it.y) > 0.4) setTimeout(() => sonar(m.it.q >= 4 ? 'epico' : 'raro', {vol: 0.35 * cerca(m.it.x, m.it.y)}), 260); // algo bueno cayó cerca
      break;
    case 'sombra': {
      addSombra(m.m, t, true); { const me = meP(); if (S.map !== 'tierras' && me && Math.hypot(me.x - m.m.x, me.y - m.m.y) < 150) sonar('silbido', {vol: 0.25 * cerca(m.m.x, m.m.y), rate: 0.6}); } // afuera nacen en silencio; aquí solo se oye si es cerca
      if (S.map === 'tierras') { // afuera las bestias salen de algún lado: tierra que se levanta, o bruma pálida si es un alma
        const al = m.m.k === 'alma';
        trozos(m.m.x, m.m.y - 2, al ? ['#cfe0ff', '#ffffff'] : ['#5a4636', '#8a6a4a', '#3a2c24'], al ? 6 : 7, al ? 0.5 : 0.7);
        if (!al) addFx('polvo', m.m.x, m.m.y, 420);
      }
      break;
    }
    case 'sombras': for (const [id, x, y] of m.l) { const o = S.sombras.get(id); if (o && !o.enMano && t - (o.sueltoT || -1e9) > 200) { o.tx = x; o.ty = y; } } break;
    case 'cosa': addCosa(m.c, t, true); if (m.c.k === 'cofre') { trozos(m.c.x, m.c.y - 6, ['#fff3a0', '#f7c548'], 10, 0.6); sonar('brillo'); } break;
    case 'cae': onCae(m, t); break;
    case 'recVa': { const o = S.cosas.get(m.id); if (o) { trozos(o.x, o.y - 10, TZ.TROZOS_RECURSO[o.k] || ['#9e99b8'], 6, 0.5); S.cosas.delete(m.id); } break; } // una veta mística se hunde con el día
    case 'geiser': // Tierra Quemada: primero el suelo al rojo, después el fuego
      if (m.ms) addFx('geiser', m.x, m.y, m.ms, {suelo: 1});
      else { addFx('llamas', m.x, m.y + 4, 650); pvFx('explota', m.x, m.y - 6, {esc: 0.32}); trozos(m.x, m.y - 4, ['#ff8a3a', '#ffd07a', '#5a3a2a'], 10, 1); const v = cerca(m.x, m.y); if (v > 0.2) { sonar('explosion_chica', {vol: 0.5 * v, rate: 1.2}); shake(v > 0.6 ? 2 : 1, 160); } applyHits(m.hits, t, '', 'geiser'); }
      break;
    case 'zonaNueva': S.tz.zonas = m.l; if (m.k !== 'afueras') { TZ.zonaDescubierta(m.k, t); sonar('legendario', {vol: 0.6}); } break;
    case 'estrella': S.tz.est = {id: m.id, x: m.x, y: m.y}; addFx('estrella', m.x, m.y, 1300); toast('Cayó una estrella en las Tierras. Lo que trae es de quien llegue primero.', true); sonar('deseo'); break;
    case 'jefe': if (S.map === JEFE.map) setJefe(m.j, t); break;
    case 'jefePega': onJefePega(m, t); break;
    case 'esp': setEsp(m); break;
    case 'especial': onEspecial(m, t); break;
    case 'poder': onPoder(m, t); break;
    case 'armEf': { // efectos de las armaduras de minerales completas
      const p = S.players.get(m.id); if (!p) break;
      if (m.hp != null) p.hp = m.hp;
      if (m.k === 'obsidiana') { addFx('llamas', m.x, m.y + 4, 500); trozos(m.x, m.y - 8, ['#ff6a3a', '#c48bff', '#3b2a57'], 22, 1.6); const v = cerca(m.x, m.y); if (v > 0.2) { sonar('explosion_chica', {vol: 0.6 * v, rate: 0.8}); shake(v > 0.6 ? 2 : 1, 200); } applyHits(m.hits || [], t, '', m.id); }
      else if (m.k === 'plata') { trozos(p.x, p.y - 12, ['#e3e7f3', '#78b4ff', '#ffffff'], 8, 0.6); if (m.id === S.me) sonar('brillo', {vol: 0.5}); }
      else if (m.k === 'piedra_lunar') { trozos(p.x, p.y - 12, ['#9fe0ff', '#fff1a8', '#ffffff'], 10, 0.8); if (m.id === S.me) sonar('brillo', {vol: 0.6, rate: 1.3}); }
      if (m.id === S.me) renderHearts();
      break;
    }
    case 'jefeGrita': if (S.jefe) { S.jefe.gritoT = t; sonar('cloc', {vol: 0.8 * cerca(S.jefe.x, S.jefe.y), rate: 0.5}); } break;
    case 'jefeCae': S.jefeVivo = false; onJefeCae(m, t); break;
    case 'jefeSemana': S.semana = m; if (!$('semana').hidden) renderSemana(); break;
    case 'records': S.records = m; if (!$('records').hidden) renderRecords(); break;
    case 'patioRecord': if (m.name !== S.players.get(S.me)?.name) toast(`${m.name} le quitó a ${m.quien} el primer lugar con ${PATIO[m.fam]?.nom.toLowerCase()} en el patio: ${m.d}`, true); break;
    case 'recordCal': { const v = m.tipo === 'hondo' ? pisoTxt(m.piso) : reloj(m.ms);
      if (m.nuevo) { if (m.name !== S.players.get(S.me)?.name) toast(m.tipo === 'hondo' ? `${m.name} llegó más hondo que nadie: ${v}` : `${m.name} hizo el récord de la mazmorra: ${v}`, true); }
      else toast(m.puesto === 1 ? `¡Récord de la semana! ${v}` : `Quedaste ${m.puesto}.º en los récords: ${v}`, true); break; }
    case 'jefePremio': toast(`El Pollo de Hule cayó. Quedaste en el puesto ${m.puesto} con ${m.d} de daño: +${m.monedas} monedas y +${m.xp} de experiencia${m.puesto <= 3 ? ', y un objeto de premio' : ''}.`, true); sonar('victoria'); break;
    case 'zarpazo': {
      const o = S.sombras.get(m.id);
      if (o && SOMBRAS[o.k]?.sil) { o.atkAt = t; o.prepAt = 0; o.flip = Math.cos(m.a) < 0; addFx('tajo', o.x + Math.cos(m.a) * 9, o.y - 8, 200, {flip: o.flip}); if (cerca(o.x, o.y) > 0.3) sonar('espadazo', {vol: 0.3 * cerca(o.x, o.y), rate: 0.9}); }
      else if (o && SOMBRAS[o.k]?.prep) { // bestia de las Tierras: el golpe sale donde avisó
        o.atkAt = t; o.pa = m.a; o.prepAt = 0; o.flip = Math.cos(m.a) < 0;
        if (m.dash) { o.x = o.tx = m.dash[0]; o.y = o.ty = m.dash[1]; trozos(o.x, o.y - 4, ['#c8b89a', '#8a7a5a'], 6, 0.6); }
        if (m.tiro) { addFx('flecha', o.x, o.y - 12, 160, {a: m.a, largo: m.tiro}); sonar('flecha', {vol: 0.6 * cerca(o.x, o.y)}); }
        else if (m.pt) { const c = TZ.colorMagia(o.k), v = cerca(m.pt[0], m.pt[1]); addFx('orbe', o.x, o.y - 14, 260, {x1: m.pt[0], y1: m.pt[1], col: c}); // la bola sale de la mano y revienta donde marcó
          setTimeout(() => { addFx('pilar', m.pt[0], m.pt[1], 520, {col: c}); trozos(m.pt[0], m.pt[1] - 4, [c, '#ffffff'], 9, 0.8); if (v > 0.5) shake(2, 140); }, 240);
          sonar('explosion_chica', {vol: 0.4 * v, rate: 1.3}); }
        else if (SOMBRAS[o.k].invoca || SOMBRAS[o.k].cri) {}
        else if (m.area) { pvFx('explota', o.x, o.y - 6, {esc: m.area / 50}); shake(cerca(o.x, o.y) > 0.5 ? 3 : 1, 180); sonar('explosion_chica', {vol: 0.5 * cerca(o.x, o.y), rate: 0.8}); }
        else addFx('tajo', o.x + Math.cos(m.a) * 10, o.y - 8, 220, {flip: o.flip});
        if (!m.tiro && !m.pt && !SOMBRAS[o.k].invoca && !SOMBRAS[o.k].cri) sonar('espadazo', {vol: 0.4 * cerca(o.x, o.y), rate: 0.7});
      } else if (o) { o.atkAt = t; o.flip = Math.cos(m.a) < 0; addFx('tajo', o.x + Math.cos(m.a) * 8, o.y - 8, 200, {flip: o.flip}); }
      applyHits(m.hits, t, '', m.id); break;
    }
    case 'best': { const o = S.sombras.get(m.id); if (o) (SOMBRAS[o.k]?.bicho ? TZ.bichoCambio : CRI.cambio)(o, m, t, {cerca, trozos, addFx, shake, son: (n, vol) => { if (vol > 0.02) sonarArchivo(n, {vol}); }, quien: (id) => S.players.get(id)}); break; } // una criatura cambió de estado
    case 'binvoca': { const o = S.sombras.get(m.id); if (o && m.n) { addFx('pilar', o.x, o.y, 600, {col: '#b07aff'}); trozos(o.x, o.y - 10, ['#b07aff', '#3a1a5a', '#ffffff'], 10, 0.7); sonar('secreto', {vol: 0.12 * cerca(o.x, o.y), rate: 0.6}); } break; } // llamó a los suyos
    case 'bvuelve': { const o = S.sombras.get(m.id); if (o) { o.vu = 1; o.sigue = null; } break; } // se alejó demasiado de su sitio: vuelve sin pelear
    case 'bcasa': { const o = S.sombras.get(m.id); if (o) { o.vu = 0; o.hp = m.hp; trozos(o.x, o.y - 14, ['#9be7a0', '#ffffff'], 5, 0.4); } break; } // llegó y se curó
    case 'bdespierta': { const o = S.sombras.get(m.id); if (o) { o.zz = 0; trozos(o.x, o.y - 18, ['#ffffff', '#cfe0ff'], 4, 0.4); } break; } // se despertó de la siesta
    case 'bve': { const o = S.sombras.get(m.id); if (o) { o.vu = 0; o.veAt = t + (m.llamado ? 120 + Math.random() * 200 : 0); if (m.a === S.me && !m.llamado) voz(o.k, 'gru', 0.32); } break; } // una bestia te acaba de ver
    case 'bprepara': { const o = S.sombras.get(m.id); if (o) { o.prepAt = t; o.prepMs = m.ms; o.pa = m.a; o.pt = m.pt || null; o.flip = Math.cos(m.a) < 0; if (cerca(o.x, o.y) > 0.6 && (S.map === 'tierras' ? (voz(o.k, 'grita', 0.3 * cerca(o.x, o.y)), false) : true)) sonar('silbido', {vol: 0.3, rate: 0.5}); } break; }
    case 'bfuera': {
      const b = S.sombras.get(m.id); S.sombras.delete(m.id);
      if (m.sol && b) { trozos(b.x, b.y - 14, ['#cfe0ff', '#ffffff'], 10, 0.7); addFx('pilar', b.x, b.y, 700, {col: '#cfe0ff'}); sonar('secreto', {vol: 0.08}); } // un alma que se deshace con el sol
      break;
    }
    case 'luna': toast('La luna se puso roja. Todo lo que duerme afuera se despertó.', false, '', {rojo: 1}); sonar('alarma', {vol: 0.5}); break;
    case 'cristal': floatText('+1 cristal', m.x, m.y - 20, '#bfe3ff', true); sonar('brillo'); break;
    case 'cofreT': { // un cofre escondido: se abre en cuatro cuadros, estrella dorada y las monedas saltan solas
      S.tz.cofT = m.l; INTER.tierras = interactables('tierras');
      const c = TZ.cofrePorId(m.i); if (m.cerrado && c) { (S.tz.cofTiembla ||= {})[m.i] = t; sonar('cerrar', {vol: 0.7}); break; }
      if (!m.abre || !c) break;
      S.tz.cofAbre[m.i] = t; cargarPoderFx(); brillo('nubeOro', c.x, c.y - 12, 0.8, {ms: 30}, t); trozos(c.x, c.y - 10, ['#fff3a0', '#f7c548', '#ffffff'], 16, 1);
      sonar('abrir'); setTimeout(() => sonar('moneda', {vol: 0.7}), 260); shake(2, 160); break;
    }
    case 'secretoT': { // un secreto encontrado: se anima, nube dorada, el sonido de secreto y la cámara tiembla
      S.tz.secT = m.l; INTER.tierras = interactables('tierras');
      const s = TZ.SECRETOS_TIERRAS.find((k) => k.id === m.id); if (!m.nuevo || !s) break;
      S.tz.secEn[m.id] = t; const [fx, fy] = m.id === 'aleta' ? [s.x, s.y - 8] : [s.x, s.y - 14];
      cargarPoderFx(); brillo('nubeOro', fx, fy, 0.9, {ms: 30}, t); trozos(fx, fy, ['#fff3a0', '#f7c548', '#ffffff'], 18, 1);
      sonar('secreto'); setTimeout(() => sonar('moneda', {vol: 0.7}), 420); shake(3, 220); break;
    }
    case 'campoLibre': { const me = meP(), c = TZ.CAMPOS.find((k) => k.id === m.id); if (c && me && Math.hypot(me.x - c.x, me.y - c.y) < 300) { sonar('victoria', {vol: 0.5}); const cf = TZ.COFRES.find((k) => k.campo === c.id); if (cf) trozos(cf.x, cf.y - 10, ['#fff3a0', '#f7c548'], 12, 0.9); } break; }
    case 'cofreTa': { const c = TZ.cofrePorId(m.i); if (c && m.id !== S.me) trozos(c.x, c.y - 10, ['#fff3a0', '#f7c548'], 6, 0.6); break; }
    case 'obelisco': {
      S.tz.obel = m.l; INTER.tierras = interactables('tierras');
      const o = OBELISCOS[m.i]; if (m.nuevo && o) { const me = meP(); floatText('Obelisco despierto', o.x, o.y - 44, '#9fe0ff', true); trozos(o.x, o.y - 20, ['#9fe0ff', '#ffffff', '#5a8ac8'], 16, 0.9); sonar('secreto'); if (me) shake(2, 200); }
      break;
    }
    case 'viaje': {
      const p = S.players.get(m.id); if (!p) break;
      trozos(p.x, p.y - 10, ['#9fe0ff', '#ffffff'], 12, 0.8);
      p.x = p.tx = m.x; p.y = p.ty = m.y; p.path = null;
      if (m.id === S.me) { S.path = null; S.goal = null; S.sentX = m.x; S.sentY = m.y; snapCamera = true; S.flash = {start: t, color: '#bfe3ff', dur: 420}; sonar('viaje'); }
      trozos(m.x, m.y - 10, ['#9fe0ff', '#ffffff'], 12, 0.8); addFx('pilar', m.x, m.y, 650, {col: '#9fe0ff'}); // se llega por una columna de luz azul
      break;
    }
    case 'santuario': {
      if (m.falta) { toast(`El fuego está bajito. Vuelve en ${Math.ceil(m.falta / 60000)} min.`); break; }
      const sa = SANTUARIOS[m.i], b = BENDICIONES_MUNDO[m.k], p = S.players.get(m.id);
      if (sa) { trozos(sa.x, sa.y - 12, [b.color, '#fffbe8'], 18, 1); trozos(sa.x, sa.y - 8, ['#ff9b3a', '#ffc850', '#fff3a0'], 14, 1.2); S.tz.santuEn[m.i] = Date.now() + 300000; }
      if (p && m.hp != null) p.hp = m.hp; // junto al fuego: vida llena
      if (m.id === S.me) { S.tz.bend = {k: m.k, hasta: Date.now() + m.ms}; floatText(b.nombre, p?.x ?? sa.x, (p?.y ?? sa.y) - 34, b.color, true); toast(b.txt); sonar('fuego', {vol: 0.6}); sonar('curar'); }
      break;
    }
    case 'xp': { const me2 = meP(); if (me2) floatText('+' + m.n + ' XP', me2.x + 10, me2.y - 40, '#c9a8ff'); if (m.sube) fiestaNivel(m.sube, t); break; }
    case 'encargos': { const antes = S.encargos; S.encargos = m.l; if (!$('encargos').hidden) renderEncargos(); if (antes.length && m.l.some((e, i) => antes[i] && e.h > antes[i].h && e.h < e.n)) { const e = m.l.find((x, i) => antes[i] && x.h > antes[i].h); if (e && e.k !== 'golpes' && e.k !== 'monedas') toast(`${e.txt}: ${e.h} / ${e.n}`); } break; }
    case 'encargoListo': { const v = VECINOS.find((x) => x.id === m.v); toast(`¡Encargo listo! Ve al Mercadillo donde ${v?.nombre || 'el vecino'} a cobrar.`, true); sonar('p-logro'); break; }
    case 'encargoPago': { const me2 = meP(), v = VECINOS.find((x) => x.id === m.v); sonar('victoria'); S.flash = {start: t, dur: 220, color: '#fff3a0'}; shake(4, 260); if (me2) { floatText('¡Gracias!', me2.x, me2.y - 46, '#fff3a0', true); trozos(me2.x, me2.y - 20, ['#f7c548', '#fff3a0', '#e6a83a'], 24, 1.2); } if (v) toast(`${v.nombre} te pagó ${m.monedas} monedas.`, true, '', {icono: monedaIcono(), q: 4, rotulo: 'Obtenido'}); break; }
    case 'cofre': toast(`¡Apareció un cofre dorado en el ${m.nombre}!`, true); sonar('secreto'); break;
    case 'pueblo': onPueblo(m); break;
    case 'grupos': S.grupos = m.list || []; if (!$('grupo').hidden) renderGrupo(); break;
    case 'grupo': S.grupo = m.g ? {g: m.g, yo: m.yo} : null; if (!$('grupo').hidden) renderGrupo(); break;
    case 'grupoNo': toast({ya: 'Ya estás en un grupo.', lleno: 'Ese grupo ya está lleno.', jugando: 'Ese grupo ya bajó.', no: 'Ese grupo ya no existe.'}[m.err] || 'No se pudo.'); break;
    case 'calabozo': if (m.g && !S.cal && S.grupo) { S.antesala?.quitar(); closeSheets(); enterGame(); abrirCalabozo(undefined, {...S.grupo, run: m}); } break;
    case 'mercader': if (m.solo && $('mercader').hidden) break; S.mercOf = {...m, at: t}; if (!m.fuera) S.mercAqui = true; if (!$('mercader').hidden) renderMercader(); break;
    case 'gone': {
      const it = S.items.get(m.id); S.items.delete(m.id);
      if (it && m.by === S.me) { if (it.k !== 'moneda') sonar('recoger'); /* la moneda suena con el 'me' (si no, sonaba dos veces) */ if (it.k !== 'moneda') { // varias iguales de un tirón: un solo nombre que cuenta
        const q = S.agarraTxt, yo2 = meP(); if (q && q.k === it.k && t - q.start < 500 && S.floats.includes(q)) { q.n++; q.text = `${itemName(it.k)} ×${q.n}`; }
        else if (yo2) { S.agarraTxt = floatText(itemName(it.k), yo2.x, yo2.y - 40, '#fff8e6'); Object.assign(S.agarraTxt, {k: it.k, n: 1}); } } }
      if (it && m.by && it.k !== 'moneda') { const p = S.players.get(m.by); if (p) { if (m.by !== S.me) { p.agarraT = t; if (Math.abs(it.x - p.x) > 1) p.flip = it.x < p.x; } addFx('agarra', it.x, it.y, 620, {k: it.k, id: m.by}); addFx('chispas', it.x, it.y - 6, 400); } }
      if (it && m.by && m.by !== S.me) { // otro lo recogió
        const p = S.players.get(m.by), me = meP();
        if (p && it.k === 'moneda') { addFx('sube', p.x, p.y, 800, {k: it.k}); addFx('chispas', it.x, it.y - 6, 500); }
        if (me && Math.hypot(it.x - me.x, it.y - me.y) < 120) { if (it.k !== 'moneda') sonar('recoger', {vol: 0.3}); else { const son = tintineo(S.coinOtros, t); if (son) sonar('moneda', {...son, vol: 0.3 * son.vol}); } }
      }
      if (S.goal?.item === m.id) S.goal = null;
      break;
    }
    case 'fx': useFx(m); break;
    case 'gear': { const p = S.players.get(m.id); if (p) { const ant = p.arm?.pecho || p.arm?.pies, nue = m.arm?.pecho || m.arm?.pies; if (nue && nue !== ant) p.armFx = {t0: t, k: nue}; p.weapon = m.weapon; p.arm = m.arm || null; if (m.maxHp) p.maxHp = m.maxHp; } if (m.id === S.me) { renderHearts(); renderCombateHud(); if (m.weapon) sonar('espadazo', {vol: 0.6}); } break; }
    case 'look': { const p = S.players.get(m.id); if (p) { p.look = m.look; addFx('chispas', p.x, p.y - 12, 600); } break; }
    case 'mont': { const p = S.players.get(m.id); if (!p) break; const sube = m.mont && !p.mont; p.mont = m.mont || null; addFx('polvo', p.x, p.y, 380); if (m.id === S.me) { ponerMontBtn?.(S.monts, p.mont); sonar(sube ? 'rapido' : 'paso2', {vol: 0.6, rate: sube ? 1.3 : 0.8}); } break; }
    case 'masc': { const p = S.players.get(m.id); if (p) p.masc = m.masc; break; }
    case 'mano': { const p = S.players.get(m.id); if (p) p.mano = m.mano; break; } // el espíritu que alguien lleva en alto
    case 'atajo': { const p = S.players.get(m.id), a = ATAJOS.find((q) => q.k === m.k); if (!p || !a) return; p.salto = {k: a.k, x: p.x, y: p.y, t0: t}; p.x = p.tx = a.tx; p.y = p.ty = a.ty; p.sit = false; if (a.k.startsWith('hongo')) S.hongoT = t; if (a.map === 'huerto') S.bodegaT = t; if (m.id === S.me) { S.path = null; S.goal = null; S.sentX = a.tx; S.sentY = a.ty; } sonar(a.k.startsWith('hongo') ? 'lanzar' : 'viaje', {vol: 0.35 * cerca(a.x, a.y), rate: a.k.startsWith('hongo') ? 1.7 : 1.5}); break; }
    case 'sit': { const p = S.players.get(m.id); if (!p) return; p.x = p.tx = m.x; p.y = p.ty = m.y; p.sit = true; if (m.id === S.me) { S.path = null; S.sentX = m.x; S.sentY = m.y; } sonar('sentarse', {vol: 0.6}); break; }
    case 'hit': onHit(m, t); break;
    case 'mh': PE.mh(m); applyHits(m.hits, t, 'arma', m.id); break; // los golpes de una maniobra
    case 'mv': PE.mv(m); break;
    case 'est': PE.est(m); if (m.hits) applyHits(m.hits, t, '', m.id); break; // quemar, envenenar, congelar
    case 'esquive': PE.esquive(m); if (m.id === S.me) soltarHerida(); break;
    case 'sinHerida': { const p = S.players.get(m.id); if (p) { p.hp = m.hp; p.hurtUntil = 0; if (m.id === S.me) { soltarHerida(); renderHearts(); } } break; }
    case 'para': PE.para(m); break;
    case 'espPega': PE.espPega(m); applyHits(m.hits, t, 'arma', m.id); break;
    case 'prepara': { const p = S.players.get(m.id); if (p) PE.prepara(m, p); break; }
    case 'bala': onBala(m, t); break;
    case 'pum': onPum(m, t); break;
    case 'desvio': {
      const b = S.balas.get(m.id); if (b) Object.assign(b, {x: m.x, y: m.y, a: m.a, t0: t, por: m.por});
      const p = S.players.get(m.por); if (p) { addGolpeFx('impacto', m.x, m.y - 8, t, estiloEfecto(4), 220); }
      PE.SONA.choque(cerca(m.x, m.y)); break;
    }
    case 'rodar': { const p = S.players.get(m.id); if (p && m.id !== S.me) { p.rodar = {a: m.a, t0: t}; sonar('rodar', {vol: 0.5 * cerca(p.x, p.y)}); } break; }
    case 'tranquilo': {
      const p = S.players.get(m.id); if (!p) break;
      p.tranquilo = false; clearTimeout(p.tranqT);
      if (m.on) { if (m.en > 0) p.tranqT = setTimeout(() => { p.tranquilo = true; if (m.id === S.me) renderCombateHud(); }, m.en); else p.tranquilo = true; }
      if (m.id === S.me) { S.tranquiloPedido = m.on; renderCombateHud(); sonar('tranquilo'); }
      break;
    }
    case 'energia': S.energia = {e: m.e, max: m.max, at: t}; renderCombateHud(); break;
    case 'sinEnergia': S.energia = {...(S.energia || {max: S.combat?.energia || 100}), e: m.e, at: t}; sonar('sin_energia'); $('energia')?.classList.add('vacia'); setTimeout(() => $('energia')?.classList.remove('vacia'), 300); break;
    case 'throw': onThrow(m, t); break;
    case 'ko': {
      const p = S.players.get(m.id); if (!p) return;
      p.ko = {start: t + m.delay - 1300, x0: m.x0, y0: m.y0, x: m.x, y: m.y};
      if (m.id === S.me && S.map === 'tierras') S.tz.caida = {x: m.x0, y: m.y0, t: t + m.delay, c: p.look?.c ?? 22, flip: p.flip}; // queda tu eco donde caíste
      if (m.by === S.me && m.id !== S.me) { S.stopUntil = Math.max(S.stopUntil, t + 160); S.stopT = t; shake(6, 350); S.flash = {start: t, dur: 220, color: '#fff3a0'}; floatText('¡K.O.!', m.x0, m.y0 - 34, '#fff3a0', true); sumarRacha(3, t); sonar('victoria', {vol: 0.5}); }
      setTimeout(() => { sonar('ko', {vol: m.id === S.me ? 1 : 0.5}); if (m.id === S.me) toast(m.by === m.id ? '¡Te alcanzó una bomba!' : m.by === 'jefe' ? 'El Pollo de Hule te aplastó. Vuelves en un momento…' : m.by === 'geiser' ? 'La tierra te escupió fuego. Vuelves en un momento…' : `${S.players.get(m.by)?.name || SOMBRAS[S.sombras.get(m.by)?.k]?.nombre || 'Alguien'} te dejó K.O. Vuelves en un momento…`); }, Math.max(0, m.delay - 1300));
      break;
    }
    case 'chick': addChick(m.c, true); break;
    case 'ev': onEvent(m, t); break;
    case 'race': onRace(m, t); break;
    case 'myBet': S.myBet = {c: m.c, amt: m.amt}; sonar('moneda'); toast(`Apostaste ${m.amt} a ${RACE_NAMES[m.c]}. Si gana, cobras ${m.amt * RACE_PAY}.`); if (!$('carrera').hidden) renderRace(); break;
    case 'eggs': onEggs(m, t); break;
    case 'egg': S.eggs.set(m.id, {k: m.k, x: m.x, y: m.y, at: t + m.in}); break;
    case 'egged': onEgged(m, t); break;
    case 'drop': {
      S.drops.set(m.id, {x: m.x, y: m.y, at: t + m.in});
      const me = meP(); if (me && Math.hypot(me.x - m.x, me.y - m.y) < 90) sonar('silbido', {vol: 0.35, rate: 0.9 + Math.random() * 0.3});
      break;
    }
    case 'boom': {
      S.drops.delete(m.id); addFx('explosion', m.x, m.y, 700); pvFx('explota', m.x, m.y + 6);
      const me = meP(), d = me ? Math.hypot(me.x - m.x, me.y - m.y) : 999;
      if (d < 170) sonar('explosion', {vol: Math.max(0.2, 1 - d / 170)});
      if (d < 60) shake(5, 300);
      applyHits(m.hits, t, '', null);
      break;
    }
    case 'stampede': startStampede(m.seed); break;
    case 'sword': {
      Object.assign(S.sword, {pulls: m.pulls, empty: m.empty, at: t});
      if (m.by) { S.sword.shakeAt = t; sonar('tirar', {vol: m.by === S.me ? 1 : 0.5}); }
      if (m.won) {
        sonar('espada'); addFx('estallido', SWORD.x, SWORD.y - 14, 900); pvFx('rayo', SWORD.x, SWORD.y + 4); pvFx('logro', SWORD.x, SWORD.y - 18); shake(5, 400);
        toast(m.by === S.me ? '¡Sacaste la espada legendaria! Está en tu mochila.' : `¡${S.players.get(m.by)?.name || 'Alguien'} sacó la espada!`, true);
      } else if (m.back) {
        if (S.map === SWORD.map) { addFx('chispas', SWORD.x, SWORD.y - 14, 900); addFx('estallido', SWORD.x, SWORD.y - 20, 700); }
        sonar('brillo', {vol: 0.7});
        toast(m.back === S.me ? 'Perdiste la espada: volvió a la piedra del bosque.' : `${m.name} cayó y la espada volvió a la piedra del bosque.`, m.back !== S.me);
      } else if (m.empty && !m.by) toast('La piedra está vacía. La espada vuelve en un rato.');
      break;
    }
    case 'anuncio': if (m.id !== S.me) { toast(`¡${m.name} sacó un compañero ${RARITY_NAMES[m.rarity].toLowerCase()} en la fuente!`, true); if (m.rarity === 3) sonar('brillo'); } break;
    case 'wish': if (m.error) { sonar('error'); toast(m.error); } else startGacha(m); break;
    case 'secret': {
      sonar('secreto'); const p = meP(); if (p) { addFx('estallido', p.x, p.y - 14, 900); pvFx('logro', p.x, p.y - 16); }
      toast(m.k === 'bancas' ? `¡Secreto! Te sentaste en todos los asientos de la plaza: +${m.coins} monedas` : '¡Secreto! Encontraste un diamante escondido.', true);
      break;
    }
    case 'gift': toast(`${m.from} te regaló una rosa` + (m.n > 1 ? ` · llevas ${m.n}` : ''), true); sonar('brillo'); sonar('curar', {vol: 0.6}); renderHearts(); break;
    case 'full': toast('Tu mochila está llena.'); sonar('error'); break;
    case 'puestoOk': { sonar('moneda'); const v = perdido(m.v); if (v) { S.puestoT = t; floatText(v.id === 'chatarra' ? '¡Trato!' : v.nom, v.x, PUESTO_Y - 40, '#ffe08a', true); } break; }
    case 'aviso': if (m.txt) toast(m.txt); sonar('error'); break;
    case 'feria': PF.poner(m); break;
    case 'cocina': CO.salio(m); break;
    case 'fogon': FG.msg(m, t); break;
    case 'come': CO.come(m); if (m.id === S.me) renderHearts(); break;
    case 'viento': CO.viento(m); break;
    case 'receta': CO.receta(m); break;
    case 'frasco': CO.mojado(m); break;
    case 'fundido': CO.fundido(m); break;
    case 'hambre': toast('Se te pasó el efecto de la comida.'); break;
    case 'abreViejo': { sonar('abrir'); const p = meP(); if (p) trozos(p.x, p.y - 12, ['#ffe08a', '#c98a4a', '#fff3c8'], 14, 0.9); break; }
    case 'nid': if (S.map === JEFE.map) NR.poner(m, t); break;
    case 'nidH': NR.huevo(m, t); break;
    case 'nidR': NR.ruidoVe(m, t); break;
    case 'nidC': NR.cruje(m, t); break;
    case 'nido': NR.mio(m, t); break;
    case 'bos': BR.poner(m, t); break;
    case 'ras': BR.desconfia(m, t); break;
    case 'bosVe': BR.atrapo(m, t); break;
    case 'cria': BR.cria(m); break;
    case 'vendido': PF.vendido(m); break;
    case 'comprado': PF.comprado(m); break;
    case 'cobrado': PF.cobrado(m); break;
    case 'barcaza': PF.barcaza(m); break;
    case 'huerto': PA.poner(m, t); break;
    case 'cult': PA.cult(m.c, t); break;
    case 'cosecha': PA.cosecha(m); break;
    case 'regaron': PA.regaron(m); break;
    case 'gigante': if (m.id !== S.me) toast(`A ${m.name} le salió un zapallo gigante. Había sembrado ${TEMPLATES[m.c]?.name.toLowerCase()}.`, true); break;
    case 'pesca': FR.mensaje(m); invMod?.redraw(); break;
    case 'remache': RM.mensaje(m); break;
    case 'pescaVe': FR.ve(m); break;
    case 'desmontado': { const me2 = meP(); toast(`Desmontaste ${TEMPLATES[m.tpl]?.name || 'el objeto'}${m.n > 1 ? ' x' + m.n : ''}: +${m.monedas} monedas.`, false, '', {icono: monedaIcono(), q: 1, rotulo: 'Obtenido'}); if (me2) trozos(me2.x, me2.y - 18, ['#c9a26a', '#8a5a34', '#f7c548'], 10, 0.8); break; }
    case 'armeria': S.armeria = m; if (!$('herrero').hidden) renderHerrero(); break;
    case 'armaComprada': toast(`${TEMPLATES[m.it?.tpl]?.name || 'Arma'}: a tu mochila.`, true, '', {icono: iconoDe(m.it?.tpl), q: TEMPLATES[m.it?.tpl]?.q, rotulo: 'Obtenido'}); sonar('moneda'); break;
    case 'legendaria': { const t = TEMPLATES[m.tpl]; if (!t) break; toast(`${m.name} consiguió ${t.name}`, true, 'leg', {icono: iconoDe(m.tpl), q: 5}); sonar('legendario'); break; }
    case 'herrNueva': S.tallerFx = {tpl: 'herr_' + m.tipo, t0: now0()}; toast(`${NOMBRE_HERR[m.tipo][m.nivel]}: ${TXT_HERR[m.tipo][m.nivel]}`, true, '', {rotulo: 'Forjado'}); sonar('espadazo'); if (!$('herrero').hidden) renderHerrero(); break;
    case 'fabricado': S.tallerFx = {tpl: m.it?.tpl, t0: now0()}; toast(`${TEMPLATES[m.it?.tpl]?.name || 'Objeto'}: a tu mochila.`, true, '', {icono: iconoDe(m.it?.tpl), q: TEMPLATES[m.it?.tpl]?.q, rotulo: 'Obtenido'}); sonar('espadazo'); break;
    case 'templado': S.forjaFx = {uid: m.it?.uid, t0: now0()}; toast(`${TEMPLATES[m.it?.tpl]?.name || 'Pieza'} ${NIVELES[m.it?.nv] || ''}`, m.it?.nv >= 2, '', {icono: iconoDe(m.it?.tpl), q: TEMPLATES[m.it?.tpl]?.q}); sonar(m.it?.nv >= 2 ? 'victoria' : 'brillo'); break;
    case 'forjado': S.forjaFx = {uid: m.it?.uid, t0: now0()}; toast(`${TEMPLATES[m.it?.tpl]?.name || 'Arma'} +${m.it?.fo}`, m.it?.fo >= 5, '', {icono: iconoDe(m.it?.tpl), q: TEMPLATES[m.it?.tpl]?.q}); sonar(m.it?.fo >= 10 ? 'victoria' : m.it?.fo >= 5 ? 'brillo' : 'espadazo'); break;
    case 'nivelReq': toast(`Necesitas nivel ${m.n}.`); sonar('error'); break;
    case 'kicked': netState('bad'); toast('Un administrador te sacó de la plaza por un rato.'); break;
  }
}
const send = (msg) => net?.send(msg);

function wsNet() {
  let ws = null, tries = 0, stop = false, timer = 0;
  const open = () => {
    clearTimeout(timer); netState('');
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/plaza/ws`);
    const mine = ws;
    ws.onopen = () => { tries = 0; netState('ok'); };
    ws.onmessage = (e) => { try { onMsg(JSON.parse(e.data)); } catch (err) { console.error(err); } };
    ws.onclose = (e) => {
      if (mine !== ws) return;
      if (e.code === 4000) { stop = true; netState('bad'); toast('Abriste la plaza en otra pestaña o dispositivo.'); return; }
      if (e.code === 4001 || stop) { stop = true; return; }
      netState('bad'); timer = setTimeout(open, Math.min(15000, 1000 * 2 ** tries++));
    };
  };
  open();
  return {send: (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); }};
}

// Modo demo: la misma lógica del servidor, aquí mismo, con compañeros simulados.
let demoDarArma = () => {}, demoBot = () => {}, demoNivel = () => {}, demoPlata = () => {}, demoRoom = null;
const BOT_ARMAS = ['espada_hierro', 'arco_rama', 'lanza_cana', 'baston_musgo', 'hacha_lenador', 'honda'];
// Bot que pelea: se acerca (o se aleja si dispara), apunta hacia ti con un poco de error y a veces descansa.
function botPelea(b, p, yo, now) {
  const fam = FAM[p.weapon?.fam] ? p.weapon.fam : 'puño', f = FAM[fam], dx = yo.x - p.x, dy = yo.y - p.y, d = Math.hypot(dx, dy) || 1;
  const lejos = f.tipo === 'disparo' || f.tipo === 'hechizo', quiero = lejos ? 85 : Math.max(14, f.alcance * 0.7);
  if (now < (b.pausa || 0)) return;
  if (d > quiero + 8 || (lejos && d < 50)) {
    const s = (d > quiero ? 1 : -1) * 9, nx = Math.round(p.x + dx / d * s + (Math.random() - 0.5) * 5), ny = Math.round(p.y + dy / d * s + (Math.random() - 0.5) * 5);
    if (walkable(p.map, nx, ny)) b.mover?.(nx, ny);
  }
  if (d < quiero + 35 && Math.random() < 0.3) {
    b.golpe?.(Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.5, fam === 'arco' ? 300 + Math.random() * 600 : 0);
    if (Math.random() < 0.25) b.pausa = now + 600 + Math.random() * 900;
  }
}
function demoNet() {
  const room = createRoom(), ME = 'me', bots = [];
  demoBot = (i, msg) => { const id = 'bot' + i, p = room.players.get(id), me = room.players.get(ME);
    if (msg.t === 'id') return p.id;
    if (msg.t === 'junto') { Object.assign(p, {map: me.map, x: me.x + msg.dx, y: me.y + (msg.dy || 0)}); bots[i].next = Infinity; bots[i].path = null; deliver(id, handle(room, id, {t: 'move', x: p.x, y: p.y}, Date.now())); return; }
    if (msg.t === 'arma') { const it = rollItem(msg.k, {now: Date.now(), por: 'Demo', serials: room.serials}); addItem(room, 'o' + i, it); deliver(id, handle(room, id, {t: 'equip', uid: it.uid, slot: 'arma'}, Date.now())); return; }
    deliver(id, handle(room, id, msg, Date.now())); };
  // armería: elegir el nivel para probar las mazmorras
  demoRoom = {room, deliver: (out) => deliver(ME, out)}; demoNivel = (n) => { const f = room.profiles.get('yo'); if (!f) return; let xp = 0; for (let i = 1; i < n; i++) xp += xpPara(i); f.xp = xp; S.nivel = nivelDe(xp); };
  demoPlata = (c, cr) => { const f = room.profiles.get('yo'); if (!f) return; f.coins = c; f.cristales = cr; deliver(ME, handle(room, ME, {t: 'look', c: f.look?.c ?? 22}, Date.now())); };
  const dadas = new Set();
  demoDarArma = (k) => { const it = rollItem(k, {now: Date.now(), por: 'Demo', serials: room.serials}); if (!it) return; it.q = TEMPLATES[k].q;
    // La armería reemplaza el arma en la mano: las que dio antes se van (salvo la de reserva), así la mochila nunca se llena.
    const bag = bagOf(room, 'yo'); for (const uid of dadas) if (bag.get(uid)?.lugar !== 'equipo:arma2') { bag.delete(uid); dadas.delete(uid); }
    addItem(room, 'yo', it); dadas.add(it.uid); deliver(ME, handle(room, ME, {t: 'equip', uid: it.uid, slot: 'arma'}, Date.now())); };
  const deliver = (from, out) => {
    const mine = room.players.get(ME);
    for (const {to, map, conn, msg} of out) {
      if (to === 'self' && from !== ME) continue;
      if (to === 'conn' && conn !== ME) continue;
      if ((to === 'map' || to === 'mapOthers') && (mine?.map !== map || (to === 'mapOthers' && from === ME))) continue;
      queueMicrotask(() => onMsg(msg));
    }
  };
  const names = ['Valeria', 'Diego', 'Sofía', 'Mateo', 'Camila', 'Luis'];
  const lines = ['¡Hola!', '¿Quién cierra hoy?', 'Qué bonita la fuente', '¿Alguien sacó la espada del bosque?', 'Vamos al huerto', '¿Alguien cambia turno el sábado?', 'jajaja', 'chicken love you'];
  deliver(ME, join(room, ME, {owner: 'yo', name: S.name || 'Tú', look: null, admin: true}, Date.now(), {coins: 200, inv: ['bomba', 'bomba', 'huevo', 'rosa', 'fuego'], own: [22, 23, 3, 30]}).out);
  // la demo trae algunos objetos del catálogo para probar el cuaderno
  for (const k of ['casco_cuero', 'peto_cuero', 'botas_camino', 'anillo_cobre', 'trebol', 'arco_rama', 'capa_bosque', 'yelmo_guardian', 'pocion_roja', 'trigo', 'madera', 'bota_vieja']) { const it = rollItem(k, {now: Date.now(), por: 'Demo', serials: room.serials}); if (it) addItem(room, 'yo', it); }
  deliver(ME, handle(room, ME, {t: 'look', c: 22}, Date.now()));
  names.forEach((n, i) => {
    const id = 'bot' + i; bots.push({id, path: null, next: Date.now() + 800 * i, mover: (x, y) => deliver(id, handle(room, id, {t: 'move', x, y}, Date.now())), golpe: (a, carga) => deliver(id, handle(room, id, {t: 'hit', a, carga}, Date.now()))});
    const c = (i * 9 + 3) % CHARACTER_COUNT;
    deliver(id, join(room, id, {owner: 'o' + i, name: n}, Date.now(), {own: [c], look: {c}}).out);
  });
  if (ARMERIA) bots.forEach((b, i) => { const k = BOT_ARMAS[i % BOT_ARMAS.length], it = rollItem(k, {now: Date.now(), por: 'Demo', serials: room.serials}); if (it) { addItem(room, 'o' + i, it); deliver(b.id, handle(room, b.id, {t: 'equip', uid: it.uid, slot: 'arma'}, Date.now())); } });
  setInterval(() => {
    const now = Date.now(); deliver(null, tick(room, now));
    const yo = room.players.get(ME); let peleando = 0;
    for (const b of bots) {
      const p = room.players.get(b.id); if (!p) continue;
      if (S.botsPelean && yo && yo.map === p.map && peleando < 3 && Math.hypot(yo.x - p.x, yo.y - p.y) < 240) { peleando++; botPelea(b, p, yo, now); continue; }
      if (b.path?.length) { const [x, y] = b.path.shift(); deliver(b.id, handle(room, b.id, {t: 'move', x, y}, now)); if (!b.path.length && b.take) { deliver(b.id, handle(room, b.id, {t: 'take', id: b.take}, now)); b.take = null; } continue; }
      if (b.warpAfter && exitAt(p.map, p.x, p.y, 8)) { b.warpAfter = false; deliver(b.id, handle(room, b.id, {t: 'warp'}, now)); continue; }
      if (now < b.next) continue;
      b.next = now + 2500 + Math.random() * 5000;
      const r = Math.random(), m = MAPS[p.map];
      const loot = [...room.items.values()].filter((i) => i.map === p.map && Math.hypot(i.x - p.x, i.y - p.y) < 160);
      if (r < 0.3 && loot.length) { const it = loot[Math.floor(Math.random() * loot.length)], path = findPath(p.map, p.x, p.y, it.x, it.y); if (path) { b.path = densify(p.x, p.y, path, 14); b.take = it.id; } }
      else if (r < 0.55) { const path = findPath(p.map, p.x, p.y, 30 + Math.random() * (mapW(p.map) - 60), 40 + Math.random() * (mapH(p.map) - 70)); if (path) b.path = densify(p.x, p.y, path, 14); }
      else if (r < 0.66) deliver(b.id, handle(room, b.id, {t: 'say', text: lines[Math.floor(Math.random() * lines.length)]}, now));
      else if (r < 0.8) deliver(b.id, handle(room, b.id, {t: 'emote', e: ['saludo', 'baile', 'risa', 'amor', 'enojo'][Math.floor(Math.random() * 5)]}, now));
      else if (r < 0.88) { const me = room.players.get(ME); if (me && me.map === p.map && Math.hypot(me.x - p.x, me.y - p.y) < 30) deliver(b.id, handle(room, b.id, {t: 'hit', a: Math.atan2(me.y - p.y, me.x - p.x)}, now)); }
      else if (r < 0.94 && m.exits.length) { const e = m.exits[0], path = findPath(p.map, p.x, p.y, e.x + e.w / 2, e.y + e.h / 2); if (path) { b.path = densify(p.x, p.y, path, 14); b.warpAfter = true; } }
    }
  }, 140);
  return {send: (m) => {
    if (m.t === 'kick') { for (const [c, p] of room.players) if (p.id === m.id && c !== ME) deliver(ME, leave(room, c)); return; }
    deliver(ME, handle(room, ME, m, Date.now()));
  }};
}
function densify(x, y, pts, step) {
  const out = [];
  for (const [px, py] of pts) {
    const d = Math.hypot(px - x, py - y), n = Math.max(1, Math.ceil(d / step));
    for (let i = 1; i <= n; i++) out.push([Math.round(x + (px - x) * i / n), Math.round(y + (py - y) * i / n)]);
    x = px; y = py;
  }
  return out;
}


// ---------- el mundo: sombras, cosas que se rompen, monedas que saltan, vecinos, comerciante y animalitos ----------
const JARRON = new Image(); JARRON.src = './calabozo/jarron.png?v=1';
const SOMBRA_TINTE = 'rgba(34,20,52,.9)';
const siluetas = new Map(); // silueta oscura de cada personaje y cuadro (se arma una vez)
function siluetaSombra(c, row, col, flip) {
  const k = c + ':' + row + ':' + col + ':' + (flip ? 1 : 0); let s = siluetas.get(k);
  if (!s) { s = document.createElement('canvas'); s.width = s.height = 24; const g = s.getContext('2d'); g.imageSmoothingEnabled = false; drawChar(g, c, row, col, 12, 24, flip, 1); g.globalCompositeOperation = 'source-atop'; g.fillStyle = SOMBRA_TINTE; g.fillRect(0, 0, 24, 24); siluetas.set(k, s); }
  return s;
}
const blancos = new WeakMap(); // silueta blanca de un dibujo (destello al recibir un golpe)
function blancoDe(img) {
  let b = blancos.get(img);
  if (!b) { b = document.createElement('canvas'); b.width = img.width; b.height = img.height; const g = b.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, b.width, b.height); blancos.set(img, b); }
  return b;
}
// El portón de las Tierras: vuelve a La Plaza. Dos pilares de piedra, un arco de madera y su farolito.
function drawPorton(t) {
  const e = MAPS[S.map].exits[0]; if (!e) return;
  const x = Math.round(e.x + e.w / 2), y = Math.round(e.y + e.h);
  for (const dx of [-24, 18]) { ctx.fillStyle = '#1d1724'; ctx.fillRect(x + dx - 1, y - 33, 8, 34); ctx.fillStyle = '#7d7898'; ctx.fillRect(x + dx, y - 32, 6, 32); ctx.fillStyle = '#a8a4c0'; ctx.fillRect(x + dx, y - 32, 2, 32); ctx.fillStyle = '#5a5470'; for (let k = 0; k < 4; k++) ctx.fillRect(x + dx, y - 26 + k * 7, 6, 1); }
  ctx.fillStyle = '#1d1724'; ctx.fillRect(x - 27, y - 40, 54, 8); ctx.fillStyle = '#8a5a34'; ctx.fillRect(x - 26, y - 39, 52, 6); ctx.fillStyle = '#b07a48'; ctx.fillRect(x - 26, y - 39, 52, 2);
  ctx.fillStyle = '#e8b77a'; ctx.fillRect(x - 13, y - 37, 26, 3);
  const k = 0.5 + 0.5 * Math.sin(t / 300); ctx.fillStyle = `rgba(255,200,120,${0.5 + k * 0.4})`; ctx.fillRect(x - 1, y - 30, 2, 3);
}
function addSombra(m, t, nueva) { S.sombras.set(m.id, {...m, tx: m.x, ty: m.y, nace: nueva ? t : t - 1000, flip: false, hurtUntil: 0, blanco: 0, atkAt: -1e9}); }
function addCosa(c, t, nueva) { if (c.est) S.tz.est = {id: c.id, x: c.x, y: c.y}; S.cosas.set(c.id, {...c, nace: nueva ? t : t - 1000, hurtUntil: 0, blanco: 0, brillo: Math.random() * 5000, ...(c.pd !== undefined ? {f0c: t - c.pd} : {})}); } // f0c: la luz de la grieta, al compás del servidor
// Las esquinas alrededor de lo que vas a picar o talar.
function marcaPicar(c, t) {
  const arbol = c.k === 'recArbol', w = arbol ? 17 : 22, h = arbol ? 42 : 36, b = Math.round(Math.sin(t / 160)), x = Math.round(c.x), y = Math.round(c.y) + 3;
  for (const [sx, sy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const px = x + sx * (w + b), py = sy ? y + b : y - h - b; for (const [col, o] of [['#1d1724', 1], ['#fff3c8', 0]]) { ctx.fillStyle = col; ctx.fillRect(px - (sx > 0 ? 4 : 0) + (o ? 0 : 0), py + o, 5, 1); ctx.fillRect(px + (o ? -sx : 0), py - (sy ? 4 : 0), 1, 5); } }
}
function drawSombra(m, t) {
  if (SOMBRAS[m.k]?.arte === 'calavera') return PO.polluelo(ctx, m, t);
  if (SOMBRAS[m.k]?.prep && !SOMBRAS[m.k].sil) { TZ.dibujarBestia(ctx, m, t); return; }
  const d = SOMBRAS[m.k] || SOMBRAS.sombra, e = d.escala, nace = Math.min(1, (t - m.nace) / 500), ataca = t - m.atkAt < 260;
  const row = t < m.hurtUntil ? 3 : ataca || m.moving ? 1 : 0, col = row === 3 ? 0 : ataca ? 2 : m.moving ? Math.floor(t / 110) % 4 : Math.floor(t / 160) % 8;
  ctx.fillStyle = 'rgba(34,20,52,.45)'; ctx.beginPath(); ctx.ellipse(m.x, m.y - 1, 8 * e * (0.4 + nace * 0.6), 2.5 * e, 0, 0, 7); ctx.fill(); // charco
  const kp = m.prepAt && t < m.prepAt + m.prepMs ? (t - m.prepAt) / m.prepMs : 0, atras = kp ? -Math.cos(m.pa || 0) * 4 * Math.sin(Math.min(1, kp * 1.4) * Math.PI / 2) : ataca ? Math.cos(m.pa || 0) * 5 * (1 - (t - m.atkAt) / 260) : 0; // se echa atrás para tomar vuelo y se va encima
  const img = siluetaSombra(d.look, row, col, m.flip), s = 24 * e, h = Math.max(1, Math.round(24 * nace)), x = m.x + (t < m.hurtUntil ? Math.sin(t / 20) : 0) + atras, chato = kp ? Math.round(3 * e * Math.min(1, kp * 1.6)) : 0;
  ctx.drawImage(img, 0, 0, 24, h, Math.round(x - s / 2 - chato / 2), Math.round(m.y - s + chato), Math.round(s) + chato, Math.round(h * e) - chato); // sale del suelo; al tomar vuelo se achata
  if (t < m.blanco) { ctx.globalAlpha = 0.85; ctx.drawImage(blancoDe(img), Math.round(x - s / 2), Math.round(m.y - s), Math.round(s), Math.round(s)); ctx.globalAlpha = 1; }
  if (nace < 1) return;
  const parpadea = Math.floor((t + m.x * 37) / 90) % 40 === 0, ey = Math.round(m.y - 13 * e), ox = Math.round(2 * e) + (m.flip ? -1 : 0);
  if (!parpadea) { ctx.fillStyle = ataca ? '#ffffff' : '#ff5a7a'; ctx.fillRect(Math.round(x) - ox - 1, ey, Math.max(1, Math.round(e)), Math.max(1, Math.round(e))); ctx.fillRect(Math.round(x) + ox, ey, Math.max(1, Math.round(e)), Math.max(1, Math.round(e))); }
  ctx.fillStyle = 'rgba(138,106,192,.7)'; // humito que sube
  for (let i = 0; i < 3; i++) { const k = ((t / 22 + i * 13 + m.x) % 18) / 18; ctx.globalAlpha = 0.7 * (1 - k); ctx.fillRect(Math.round(x + Math.sin(t / 300 + i * 2.1) * 5 * e), Math.round(m.y - 8 * e - k * 14 * e), 1, 1); }
  ctx.globalAlpha = 1;
  if (m.hp < m.max) { const w = Math.round(14 * e), bx = Math.round(x - w / 2), by = Math.round(m.y - s - 4); ctx.fillStyle = '#2a1c28'; ctx.fillRect(bx - 1, by - 1, w + 2, 4); ctx.fillStyle = '#5a4a5a'; ctx.fillRect(bx, by, w, 2); ctx.fillStyle = '#c48bff'; ctx.fillRect(bx, by, Math.round(w * m.hp / m.max), 2); }
}
function drawCosa(c, t) {
  if (COSAS[c.k]?.caca) return PO.caca(ctx, c, t);
  if (COSAS[c.k]?.recurso) { const tapa = c.k === 'recArbol' && tapaAlYo(c, [32, 44]); if (tapa) ctx.globalAlpha = 0.55; TZ.dibujarRecurso(ctx, c, t, drawFrame); if (tapa) ctx.globalAlpha = 1; if (S.apunta === c.id) marcaPicar(c, t); return; } // el árbol viejo también se aclara si te tapa
  const P = propsCalabozo(), A = arteMundo(), pop = Math.min(1, (t - c.nace) / 260), sh = t < c.hurtUntil ? Math.round(Math.sin(t / 15) * 1.5) : 0;
  const img = c.k === 'caja' ? P.caja : c.k === 'barril' ? P.barril : c.k === 'cofre' ? A.cofre : null;
  if (c.k === 'cofre') { // brillo dorado que late
    const k = 0.5 + Math.sin(t / 260) * 0.5; ctx.fillStyle = `rgba(247,197,72,${0.18 + k * 0.18})`; ctx.beginPath(); ctx.ellipse(c.x, c.y - 2, 15 + k * 3, 5 + k, 0, 0, 7); ctx.fill();
    if (c.est) for (let i = 0; i < 3; i++) { // el de una estrella: destellos en cruz que suben y titilan
      const u = ((t / 900 + i / 3) % 1), x = Math.round(c.x + Math.sin(i * 2.1 + t / 700) * 9), y = Math.round(c.y - 14 - u * 18), r = Math.round(1 + Math.sin(u * Math.PI) * 2);
      ctx.fillStyle = `rgba(255,246,190,${Math.sin(u * Math.PI)})`; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1);
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(c.x - 6, c.y - 1, 12, 2);
  if (!img) {
    if (!JARRON.complete || !JARRON.naturalWidth) return;
    const f = (t + c.brillo) % 5000 < 800 ? Math.floor(((t + c.brillo) % 5000) / 50) : 0, hh = Math.round(16 * pop);
    ctx.drawImage(JARRON, f * 16, 16 - hh, 16, hh, c.x - 8 + sh, c.y - 15 + (16 - hh), 16, hh);
  } else {
    const w = Math.round(img.width * (0.6 + pop * 0.4)), h = Math.round(img.height * pop), x = Math.round(c.x - w / 2) + sh, y = Math.round(c.y - h + 1);
    ctx.drawImage(img, x, y, w, h);
    if (t < c.blanco) { ctx.globalAlpha = 0.8; ctx.drawImage(blancoDe(img), x, y, w, h); ctx.globalAlpha = 1; }
  }
  if (c.k === 'cofre') { // destellos alrededor
    for (let i = 0; i < 3; i++) { const k = ((t / 600 + i / 3) % 1); if (k > 0.6) continue; const a = i * 2.1 + Math.floor(t / 1800 + i) * 1.3; ctx.fillStyle = '#fff3a0'; const px = Math.round(c.x + Math.cos(a) * 11), py = Math.round(c.y - 7 + Math.sin(a) * 6); ctx.fillRect(px, py - 1, 1, 3); ctx.fillRect(px - 1, py, 3, 1); }
    if (c.hp < c.max) { const w = 18, bx = Math.round(c.x - w / 2), by = Math.round(c.y - 18); ctx.fillStyle = '#2a1c28'; ctx.fillRect(bx - 1, by - 1, w + 2, 4); ctx.fillStyle = '#5a4a5a'; ctx.fillRect(bx, by, w, 2); ctx.fillStyle = '#f7c548'; ctx.fillRect(bx, by, Math.round(w * c.hp / c.max), 2); }
  }
}
// ---------- el Pollo de Hule: jefe semanal del claro del bosque ----------
// Cómo se dibuja (cuerpo, avisos en el suelo, polluelos, nido) está en plaza-pollo.mjs.
function setJefe(j, t) {
  if (!j) { S.jefe = null; return; }
  const o = S.jefe, atk = j.ataque ? {...j.ataque, t0: t + j.ataque.en - j.ataque.dur, at: t + j.ataque.en} : null;
  S.jefe = {...j, tx: j.x, ty: j.y, x: o ? o.x : j.x, y: o ? o.y : j.y, atk, blanco: o?.blanco || 0, hurtUntil: o?.hurtUntil || 0, landT: o?.landT || -1e9, gritoT: o?.gritoT || -1e9, landX: o?.landX, landY: o?.landY, px: o?.px, py: o?.py, andaT: o?.andaT, caeT: o?.caeT, duerme: o?.duerme, eraFuria: j.furia || o?.eraFuria, vuelveAt: Date.now() + (j.vuelve || 0)};
  if (j.zz !== undefined) S.jefe.zT = t - j.zz;
  if (atk && (!o?.atk || o.atk.at !== atk.at) && atk.k === 'grito') sonar('alarma', {vol: 0.5 * cerca(j.x, j.y)});
}
// De noche duerme en su trono: lo dice el servidor (plaza-robo.mjs), que es quien oye los pasos. Al despertar cae al piso de un salto.
function polloDuerme(t) {
  const j = S.jefe, antes = j.duerme;
  j.duerme = !j.muerto && j.zz !== undefined;
  if (antes && !j.duerme && !j.muerto) { j.landT = t; j.landX = j.x; j.landY = j.y; shake(4, 220); sonar('explosion', {vol: 0.35, rate: 0.9}); trozos(j.x, j.y - 2, ['#fff6e0', '#d8c8f0', '#fcc02e'], 14, 1.1); }
  return j.duerme;
}
function onJefePega(m, t) {
  const j = S.jefe; if (!j) return;
  applyHits(m.hits, t, '', 'jefe');
  if (m.k === 'salto') { j.x = j.tx = m.x; j.y = j.ty = m.y; j.landT = t; j.landX = m.x; j.landY = m.y; trozos(m.x, m.y - 2, ['#fcc02e', '#fff6b8', '#e08a1e', '#9a6a48'], 18, 1.2); }
  else j.gritoT = t;
  j.atk = null;
  const vol = cerca(m.x, m.y); shake(m.k === 'salto' ? 7 : 4, 300 * vol + 60);
  sonar(m.k === 'salto' ? 'explosion' : 'cloc', {vol: 0.7 * vol, rate: m.k === 'salto' ? 0.8 : 0.45});
}
function onJefeCae(m, t) {
  toast(m.top?.length ? `¡Cayó el Pollo de Hule! Le pegó más fuerte ${m.top[0].name}. Vuelve el lunes.` : '¡Cayó el Pollo de Hule! Vuelve el lunes.', true);
  if (S.map !== JEFE.map) return;
  if (S.jefe) S.jefe.caeT = t;
  S.flash = {start: t, dur: 320, color: '#fff3a0'}; shake(8, 500); trozos(m.x, m.y - 30, ['#f6d23a', '#fff2a0', '#d8342c', '#f08a2c'], 40, 1.5);
  floatText('¡K.O.!', m.x, m.y - 92, '#fff3a0', true); sonar('legendario');
}
// ---------- piezas de las ventanas ----------
const nodo = (tag, cls, ...hijos) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...hijos.filter((x) => x !== null && x !== undefined && x !== '')); return e; };
const botonPx = (cls, fn, off, ...hijos) => { const b = nodo('button', ('px-btn ' + cls).trim(), ...hijos); b.type = 'button'; b.disabled = !!off; b.onclick = fn; return b; };
function dibujito(k) { // 16x16: la moneda, el cristal o cualquier objeto
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (k === 'cristal') pinta(g, cristal(3, 2), 0, 0, 1); else if (G.A) drawFrame(g, 'item_' + k, 0, 0); return c;
}
const plata = (n, k = 'moneda') => { const e = nodo('span', 'mon', dibujito(k), String(n)); e.setAttribute('aria-label', `${n} ${k === 'cristal' ? 'cristales' : 'monedas'}`); return e; };
const estrellas = (n) => { const e = nodo('span', 'est'); e.style.setProperty('--n', n); return e; };
function pintaBolsas() { for (const el of document.querySelectorAll('[data-bolsa]')) el.replaceChildren(plata(S.coins ?? 0), ...(el.dataset.bolsa === 'c' ? [plata(S.cristales || 0, 'cristal')] : [])); }
// lo que pide una receta: el dibujo y cuánto llevas de lo que hace falta
const pideDe = (l) => nodo('div', 'pide', ...l.map(([k, hay, n]) => { const e = nodo('span', hay < n ? 'falta' : '', dibujito(k), k === 'moneda' ? String(n) : `${Math.min(hay, n)}/${n}`); e.title = k === 'moneda' ? 'monedas' : k === 'cristal' ? 'cristales' : TEMPLATES[k]?.name || k; return e; }));
// Tamaños: --p es un punto de la interfaz y --e un píxel de los dibujos, siempre en píxeles enteros de la pantalla.
function medirLetra() {
  const d = devicePixelRatio || 1, k = Math.max(2, Math.round(15 * d / 11)), r = document.documentElement.style;
  for (const [n, v] of [['--p', k / d], ['--e', Math.max(1, Math.round(d)) / d], ['--tc', 11 * Math.max(1, Math.round(d)) / d], ['--tn', 11 * k / d], ['--tt', 11 * (k + 1) / d]]) r.setProperty(n, v + 'px');
}
medirLetra(); addEventListener('resize', medirLetra);
// tiempo de una partida: 4:07
const reloj = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
let recTab = 'hondo', recFam = 'espada';
const pisoTxt = (p) => { const E = etapaDe(p); return `${E.etapa + 1}-${E.n}`; }; // piso 6 → 2-2
function renderRecords() {
  const m = S.records, tabs = $('recTabs'), list = $('recLista'); tabs.replaceChildren(); list.replaceChildren();
  for (const [k, nom] of [['hondo', 'Más hondo'], ['tiempo', 'Más rápido'], ['patio', 'Patio']]) {
    const b = nodo('button', 'pes' + (k === recTab ? ' sel' : ''), nom); b.type = 'button';
    b.onclick = () => { recTab = k; sonar('click'); renderRecords(); }; tabs.append(b);
  }
  const pat = recTab === 'patio', l = (pat ? m?.patio?.[recFam] : m?.[recTab]) || [], fams = $('recFams'); fams.hidden = !pat; fams.replaceChildren();
  if (pat) for (const k of FAMS_PATIO) {
    const b = botonPx(k === recFam ? 'sel' : '', () => { recFam = k; sonar('click'); renderRecords(); }, false, dibujoDe(PATIO[k].arma)); b.title = PATIO[k].nom; b.setAttribute('aria-label', PATIO[k].nom); fams.append(b);
  }
  l.forEach((d, i) => list.append(nodo('li', 'rec-fila p' + (i + 1), nodo('span', 'rec-n', String(i + 1)), charCanvas(d.look?.c ?? 0, {size: 32}), nodo('b', '', d.name), nodo('span', 'rec-t', String(pat ? d.d : recTab === 'hondo' ? pisoTxt(d.piso) : reloj(d.ms))))));
  $('recVacio').hidden = !!l.length; $('recVacio').textContent = m ? (pat ? `Nadie ha firmado con ${PATIO[recFam].nom.toLowerCase()} todavía.` : recTab === 'hondo' ? 'Nadie ha bajado esta semana.' : 'Nadie ha ganado esta semana.') : '…';
  if (pat) { const d = m?.mio?.[recFam] || 0, md = medallaDe(recFam, d); $('recFin').textContent = m && d ? `Tu marca con ${PATIO[recFam].nom.toLowerCase()}: ${d}${md ? `, medalla de ${MEDALLAS[md - 1].toLowerCase()}` : ''}.` : ''; return; }
  const dias = m ? Math.max(1, Math.ceil(m.fin / 86400000)) : 0;
  $('recFin').textContent = m ? `Se borra el lunes: ${dias === 1 ? 'queda 1 día' : `quedan ${dias} días`}.` : '';
}
function renderSemana() {
  const m = S.semana, box = $('semPodio'), ahora = $('semAhora'); box.replaceChildren(); ahora.replaceChildren();
  const fila = (lista, el, grande) => lista.forEach((d, i) => {
    const li = document.createElement('li'), n = document.createElement('b'), c = document.createElement('small'), pu = document.createElement('span');
    li.className = 'sem-puesto p' + (i + 1); pu.className = 'sem-n'; pu.textContent = i + 1; n.textContent = d.name; c.textContent = `${d.d} de daño`;
    if (grande) li.append(charCanvas(d.look?.c ?? 0, {size: 48}));
    li.append(pu, n, c); el.append(li);
  });
  const pas = m?.pasado?.top || [];
  $('semVacio').hidden = !!pas.length; $('semVacio').textContent = m ? 'La semana pasada nadie le pegó.' : '…';
  fila(pas, box, true);
  const ah = m?.ahora || []; $('semAhoraTit').hidden = !ah.length; fila(ah, ahora, false);
}
// Aviso en el suelo: el círculo del salto se llena hasta que cae; el grito es un anillo alrededor del pollo.
// Barra del jefe arriba de la pantalla (solo en el bosque).
function jefeBanner(t, box) {
  const j = S.jefe; if (!j || S.map !== JEFE.map || j.duerme) return;
  if (j.muerto) { const ms = Math.max(0, j.vuelveAt - Date.now()), d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24; box(['EL POLLO DE HULE', `Desinflado · vuelve en ${d ? d + ' d ' : ''}${h} h`]); return; }
  const top = j.top?.[0], sub = `${j.hp} / ${j.max}${j.furia ? ' · ¡FURIA!' : ''}${top ? ' · más daño: ' + top.name : ''}`;
  box([j.furia ? '¡EL POLLO DE HULE!' : 'EL POLLO DE HULE', sub], false, j.hp / j.max);
}
// Trozos que vuelan al romper algo o deshacer una sombra (con gravedad, en el mundo).
function trozos(x, y, cols, n, fuerza = 1) {
  const t = now0();
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6; S.trozos.push({x, y, vx: Math.cos(a) * (30 + Math.random() * 50) * fuerza, vy: Math.sin(a) * (50 + Math.random() * 60) * fuerza, col: cols[i % cols.length], t0: t, suelo: y + 4 + Math.random() * 6, s: Math.random() < 0.3 ? 2 : 1}); }
}
function drawTrozos(t, dt) {
  S.trozos = S.trozos.filter((p) => t - p.t0 < 900);
  for (const p of S.trozos) {
    if (p.y < p.suelo || p.vy < 0) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } else { p.vx *= 0.8; p.y = p.suelo; }
    ctx.globalAlpha = Math.min(1, (900 - (t - p.t0)) / 300); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
  }
  ctx.globalAlpha = 1;
}
// Monedas: saltan desde donde cayó la sombra o la cosa, rebotan y, si estás cerca, vuelan hacia ti.
function posItem(it, t, me) {
  let x = it.x, y = it.y, alto = 0;
  if (it.de && it.t0 !== undefined) { const k = Math.min(1, (t - it.t0) / 480); x = it.de[0] + (it.x - it.de[0]) * k; y = it.de[1] + (it.y - it.de[1]) * k; alto = Math.sin(k * Math.PI) * (16 + (it.alto || 0)) + (k >= 1 ? Math.abs(Math.sin(Math.min(1, (t - it.t0 - 480) / 220) * Math.PI)) * 3 : 0); }
  if (it.tira && me) { const k = Math.min(1, (t - it.tira) / 170); x += (me.x - x) * k; y += (me.y - 8 - y) * k; }
  return [x, y, alto];
}
function drawItem(it, t) {
  const me = meP(), [x0, y, alto] = posItem(it, t, me), x = x0 + (it.no && t - it.no < 320 ? Math.sin((t - it.no) / 22) * 2 : 0), b = it.de ? 0 : Math.round(Math.sin(t / 260 + it.x) * 1.5);
  if (MINAS.esMineral(it.k) && MINAS.dibujarMineral(ctx, it.k, x, y, alto, it.t0 !== undefined ? t - it.t0 : 60000 + t, ((it.x * 7 + it.y * 3) % 10) / 10)) return; // los minerales tienen su propia manera de caer
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(Math.round(x) - 4, Math.round(y) - 1, 8, 2);
  if (it.de && it.k !== 'moneda' && (it.q ?? 1) >= 2) { const k = 0.5 + Math.sin(t / 200) * 0.5; ctx.fillStyle = (QCOLOR[it.q] || '#fff') + '55'; ctx.beginPath(); ctx.ellipse(x, y - 2, 8 + k * 2, 3, 0, 0, 7); ctx.fill(); } // brillo de rareza
  if (it.de && it.k !== 'moneda' && (it.q ?? 1) >= 3) { // lo bueno se ve de lejos: un haz de luz de su color que sube del suelo
    const k = 0.5 + 0.5 * Math.sin(t / 340 + it.x), col = QCOLOR[it.q] || '#fff', h = 34 + (it.q - 3) * 10;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, col + '00'); gr.addColorStop(1, col + (k > 0.5 ? '66' : '44'));
    ctx.fillStyle = gr; ctx.fillRect(Math.round(x) - 3, Math.round(y - h), 6, Math.round(h)); ctx.fillRect(Math.round(x) - 1, Math.round(y - h * 1.2), 2, Math.round(h * 1.2));
    ctx.restore();
  }
  drawFrame(ctx, 'item_' + it.k, Math.round(x - 8), Math.round(y - 18 + b - alto));
}
// Barra de experiencia y nivel en la pantalla; la fiesta de subir de nivel.
function renderNivel() {
  const n = S.nivel; if (!n) return;
  $('nvN').textContent = n.nivel; $('xpBar').style.width = (n.falta ? Math.round(n.xp / n.falta * 100) : 100) + '%';
}
function fiestaNivel(n, t) {
  S.nivelFx = {n, t0: t}; S.flash = {start: t, dur: 300, color: '#fff3a0'}; shake(5, 400);
  sonar('victoria'); setTimeout(() => sonar('legendario', {vol: 0.6}), 250);
  const cols = ['#ffd877', '#f0dfae', '#9fe0ff', '#fff6d8', '#d3a64f'];
  for (let i = 0; i < 90; i++) S.confeti.push({x: Math.random(), y: -0.05 - Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.25, vy: 0.25 + Math.random() * 0.35, col: cols[i % cols.length], g: Math.random() * 6, t0: t});
  $('nivelBox')?.classList.remove('sube'); void $('nivelBox')?.offsetWidth; $('nivelBox')?.classList.add('sube');
}
function drawFiesta(t, dt) {
  const u = Math.max(2, Math.round(cv.height / 150));
  S.confeti = S.confeti.filter((c) => t - c.t0 < 3200 && c.y < 1.1);
  for (const c of S.confeti) { c.x += c.vx * dt; c.y += c.vy * dt; c.g += dt * 8; ctx.fillStyle = c.col; ctx.fillRect(Math.round(c.x * cv.width), Math.round(c.y * cv.height), u, Math.max(1, Math.round(u * Math.abs(Math.cos(c.g))))); }
  const f = S.nivelFx; if (!f) return;
  const e = t - f.t0; if (e > 2600) { S.nivelFx = null; return; }
  const pop = e < 220 ? 0.4 + (e / 220) * 0.8 : e < 340 ? 1.2 - ((e - 220) / 120) * 0.2 : 1, a = e > 2200 ? (2600 - e) / 400 : 1, cx = cv.width / 2, cy = cv.height * 0.36;
  ctx.globalAlpha = a;
  pixelText(ctx, '¡NIVEL ' + f.n + '!', cx, cy, u * 14 * pop, {fill: '#ffe9a8', stroke: '#12142a', px: Math.max(1, u * 0.8)});
  pixelText(ctx, 'Subiste de nivel', cx, cy + u * 9, u * 5, {fill: CR.txt, stroke: '#12142a', px: Math.max(1, u * 0.5)});
  ctx.globalAlpha = 1;
}
// Vecinos: personajes fijos de la plaza que dan encargos. "!" dorado si tienes algo para cobrarle.
const encargoDe = (v) => S.encargos.find((e) => e.v === v);
function drawVecino(v, t) {
  const me = meP(), mira = me && Math.hypot(me.x - v.x, me.y - v.y) < 70 ? me.x < v.x : Math.floor(t / 4000 + v.x) % 2 === 0;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(v.x, v.y - 1, 6, 2, 0, 0, 7); ctx.fill();
  drawChar(ctx, v.look, 0, Math.floor(t / 180) % 8, v.x, v.y, mira);
}
// ---------- los vecinos rescatados y sus puestos en la Plaza ----------
// Detrás del mesón: se le ve de la cintura para arriba, te sigue con la mirada y salta cuando vende.
function drawPuestero(v, t, c = ctx) {
  const me = meP(), mira = me && Math.hypot(me.x - v.x, me.y - PUESTO_Y) < 80 ? me.x < v.x : Math.floor(t / 4000 + v.x) % 2 === 0, abre = t - (S.abreT?.[v.id] || -1e9), vende = t - (S.puestoT || -1e9) < 700 && S.puesto === v.id;
  const salta = abre < 1800 || vende ? Math.round(Math.abs(Math.sin(t / 110)) * 3) : 0;
  c.save(); c.beginPath(); c.rect(v.x - 24, PUESTO_Y - 32, 48, 17); c.clip(); drawChar(c, v.look, 0, Math.floor(t / 180) % 8, v.x, PUESTO_Y - 8 - salta, mira); c.restore();
}
// Los que ya viste abrir aparecen abiertos; los nuevos levantan la lona de a uno, cuando estás en la Plaza para verlo.
const vistosVec = () => { try { return new Set(JSON.parse(localStorage.getItem('pz-vec') || '[]')); } catch { return S.vecVistos || new Set(); } };
function ponerPuestos() {
  const e = ESC.plaza, l = S.vec || []; S.vecVistos ||= vistosVec();
  if (l.join() !== S.vecAntes) { S.vecAntes = l.join(); INTER.plaza = interactables('plaza'); }
  if (e) for (const k of l) if (S.vecVistos.has(k)) e.abiertos.add(k);
}
function pasoPuestos(t) {
  const e = ESC.plaza; if (!e || S.map !== 'plaza' || S.mode !== 'game' || S.cal || S.antesala?.abierta || !S.vec?.length || t < (S.abreSig || 0)) return;
  const k = S.vec.find((x) => !e.abiertos.has(x)); if (!k) return;
  if (S.abreMira !== 1) { S.abreMira = 1; S.abreSig = t + 1300; return; } // un respiro al llegar
  const v = perdido(k); e.abiertos.add(k); S.vecVistos.add(k); (S.abreT ||= {})[k] = t; S.abreSig = t + 1500;
  try { localStorage.setItem('pz-vec', JSON.stringify([...S.vecVistos])); } catch {}
  trozos(v.x, PUESTO_Y - 20, ['#5a86c8', '#3b67c0', '#8fb4e8', '#ffcf87', '#fff3a0'], 26, 1.2); sonar('legendario', {vol: 0.7}); toast(`${v.nombre} abrió su puesto`, true);
}
const cuantosDe = (l) => (S.bag || []).filter((x) => l.includes(x.tpl) && x.lugar === 'mochila').reduce((a, x) => a + (x.n || 1), 0);
const dibujoDe = (k) => { const q = TEMPLATES[k]; return q?.icon ? iconoObj(q.icon) : frameCanvas(q?.atlas || 'item_' + k, 2); };
function renderPuesto() {
  const v = perdido(S.puesto), box = $('puLista'); if (!v || !box) return; box.replaceChildren();
  $('puNom').textContent = v.nombre; $('puCara').replaceChildren(charCanvas(v.look, {size: 48})); $('puDice').textContent = v.saludo;
  const nom = (k) => TEMPLATES[k]?.name || k;
  const fila = (k, tit, txt, boton, off, i, pide = null) => {
    const li = nodo('li', 'arma-fila', dibujoDe(k), nodo('div', '', nodo('b', '', tit), txt ? nodo('small', '', txt) : null, pide), botonPx('primary', () => { sonar('click'); flushMove(now0(), true); send({t: 'puesto', v: v.id, i}); }, off, boton));
    li.dataset.q = TEMPLATES[k]?.q ?? 1; box.append(li);
  };
  if (v.id === 'chatarra') { $('puPide').textContent = v.da; CAMBIOS.forEach(([a, n, b, m], i) => { const hay = cuantosDe([a]); fila(b, `${nom(b)} ×${m}`, '', 'Cambiar', hay < n, i, pideDe([[a, hay, n]])); }); return; }
  const [acepta, n] = v.pide, hay = cuantosDe(acepta), pide = acepta.map(nom).join(' o ');
  if (v.id === 'llaves') { $('puPide').textContent = `Pide ${pide}. Tienes ${hay}.`; (S.cof || []).forEach((k, i) => fila(k, nom(k), TEMPLATES[k].txt || 'Venía en el fondo del cofre.', 'Elegir', hay < n, i)); return; }
  const ya = (S.vian || []).includes(v.id); $('puPide').textContent = '';
  fila(acepta[0], v.nom, v.da, ya ? 'Listo' : 'Pedir', ya || hay < n, undefined, ya ? null : nodo('div', 'pide', ...acepta.map((k) => dibujito(k)), nodo('span', hay < n ? 'falta' : '', `${Math.min(hay, n)}/${n}`)));
}
function drawMercader(t) {
  if (!S.mercAqui) return; // la olla queda; Panchito anda de viaje
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(MERCADER.x + 22, MERCADER.y - 1, 6, 2, 0, 0, 7); ctx.fill();
  drawChar(ctx, MERCADER.look, 0, Math.floor(t / 180) % 8, MERCADER.x + 22, MERCADER.y, true);
}
function drawNpcTags(t, SX, SY) {
  if (S.map !== BARRIO || S.mode !== 'game') return;
  const fs = Math.max(11 * dpr, zoom * 6), u = Math.max(2, Math.round(zoom * 0.9));
  const tag = (nombre, x, y, marca) => {
    pixelText(ctx, nombre, SX(x), SY(y - 25) - zoom, fs, {fill: '#bfe3ff', px: Math.max(1, zoom / 2.5)});
    if (!marca) return;
    const b = Math.round(Math.abs(Math.sin(t / 220)) * 3) * u, bx = SX(x) - 2.5 * u, by = SY(y - 25) - fs - zoom * 3 - 9 * u - b;
    vidrio(bx - 2 * u, by - 2 * u, 9 * u, 12 * u, u, SX(x), marca === 'listo' ? 'vivo' : 'oscuro');
    ctx.fillStyle = marca === 'listo' ? '#ffd877' : CR.txt2; ctx.fillRect(bx + 2 * u, by + u, u * 1, u * 5); ctx.fillRect(bx + 2 * u, by + 7 * u, u, u);
  };
  for (const v of VECINOS) { const e = encargoDe(v.id); tag(v.nombre, v.x, v.y, e && !e.cob ? (e.h >= e.n ? 'listo' : 'pide') : null); }
  if (S.mercAqui) tag(MERCADER.nombre, MERCADER.x + 22, MERCADER.y, null);
}
// Animalitos de la plaza (solo en tu pantalla): el gato se acerca si te quedas quieto, el perro te sigue un rato,
// los pajaritos saltan y se espantan si corres cerca. Al acariciarlos sale un corazón.
function crearAnimales(map) {
  const lista = {mercadillo: [['gato', 340, 300], ['perro', 590, 330], ['gatoGris', 120, 380]], plaza: [['pajaro', 200, 110], ['pajaro', 214, 116], ['pajaro', 300, 270]], huerto: [['gatoGris', 520, 292]]}[map] || [];
  S.animales = lista.map(([k, x, y], i) => ({id: 'a' + i, k, x, y, tx: x, ty: y, hx: x, hy: y, flip: false, moving: false, next: 0, vuela: 0, salta: 0, amor: 0}));
}
function stepAnimales(dt, t) {
  const me = meP();
  for (const a of S.animales) {
    const dme = me ? Math.hypot(me.x - a.x, me.y - a.y) : 999, quieto = me && t - S.stillSince > 1500;
    if (a.k === 'pajaro') {
      if (a.vuela) { if (t - a.vuela > 6000) { a.vuela = 0; a.x = a.hx; a.y = a.hy; a.alto = 40; } else { a.x += (a.flip ? -1 : 1) * 70 * dt; a.alto = (a.alto || 0) + 50 * dt; } continue; }
      if (a.alto > 0) { a.alto = Math.max(0, a.alto - 40 * dt); continue; }
      if (me && dme < 36 && me.moving) { a.vuela = t; a.flip = me.x > a.x; continue; }
      if (t > a.next) { a.next = t + 700 + Math.random() * 1800; a.salta = t; const nx = a.x + (Math.random() - 0.5) * 16, ny = a.y + (Math.random() - 0.5) * 8; if (walkable(S.map, nx, ny) && Math.hypot(nx - a.hx, ny - a.hy) < 40) { a.flip = nx < a.x; a.tx = nx; a.ty = ny; } }
      if (t - a.salta < 220) { a.x += (a.tx - a.x) * Math.min(1, dt * 10); a.y += (a.ty - a.y) * Math.min(1, dt * 10); }
      continue;
    }
    const gato = a.k !== 'perro', vel = gato ? 22 : 40;
    if (me && dme < (gato ? 60 : 80) && (gato ? quieto : true) && dme > 16) { a.tx = me.x + (a.x < me.x ? -14 : 14); a.ty = me.y + 2; }
    else if (t > a.next) { a.next = t + 2500 + Math.random() * 4000; const nx = a.hx + (Math.random() - 0.5) * 80, ny = a.hy + (Math.random() - 0.5) * 50; if (walkable(S.map, nx, ny)) { a.tx = nx; a.ty = ny; } }
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
    a.moving = d > 1.5;
    if (a.moving) { const s = Math.min(d, vel * dt), nx = a.x + dx / d * s, ny = a.y + dy / d * s; if (walkable(S.map, nx, ny)) { a.x = nx; a.y = ny; } else { a.tx = a.x; a.ty = a.y; } if (Math.abs(dx) > 0.5) a.flip = dx < 0; }
  }
}
function drawAnimal(a, t) {
  const fr = arteMundo().animales[a.k]; if (!fr) return;
  const pajaro = a.k === 'pajaro', alto = a.alto || 0, hop = pajaro && t - a.salta < 220 ? Math.round(Math.sin((t - a.salta) / 220 * Math.PI) * 3) : 0;
  const img = fr[pajaro ? (a.vuela || alto > 0 ? Math.floor(t / 90) % 2 : 0) : a.moving ? Math.floor(t / 160) % 2 : 0];
  if (!a.vuela) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(Math.round(a.x - img.width / 2 + 1), Math.round(a.y - 1), img.width - 2, 2); }
  const bob = !pajaro && !a.moving ? (Math.floor(t / 600) % 2) : 0;
  ctx.save(); ctx.translate(Math.round(a.x), Math.round(a.y - img.height - hop - alto + bob)); if (a.flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -Math.floor(img.width / 2), 0); ctx.restore();
  if (t - a.amor < 900) { const k = (t - a.amor) / 900; ctx.globalAlpha = 1 - k; drawIcon(ctx, 'amor', Math.round(a.x - 4), Math.round(a.y - img.height - 12 - k * 10), 1); ctx.globalAlpha = 1; }
}
function acariciar(a) {
  const t = now0(); a.amor = t; a.next = t + 3000; a.tx = a.x; a.ty = a.y;
  if (a.k === 'pajaro') { a.vuela = t; return; }
  sonar('brillo', {vol: 0.5, rate: a.k === 'perro' ? 0.8 : 1.3}); addFx('chispas', a.x, a.y - 8, 500);
}
// Hojas: encargos de los vecinos y el puesto de Panchito.
function renderEncargos() {
  const box = $('encLista'); if (!box) return; box.replaceChildren();
  const me = meP();
  for (const v of VECINOS) {
    const e = encargoDe(v.id); if (!e) continue;
    const lleno = nodo('i'); lleno.style.width = Math.round(Math.min(1, e.h / e.n) * 100) + '%';
    const cerca = me && S.map === BARRIO && Math.hypot(me.x - v.x, me.y - v.y) < 56, listo = !e.cob && e.h >= e.n;
    const b = botonPx('primary', () => { sonar('click'); flushMove(now0(), true); send({t: 'encargo', v: v.id}); }, e.cob || e.h < e.n || !cerca, e.cob ? 'Cobrado' : plata(premioEncargo(PREMIO_ENCARGO, S.pueblo.nivel).monedas));
    if (listo && !cerca) b.title = `Ve donde ${v.nombre} para cobrar`;
    box.append(nodo('li', 'arma-fila enc' + (e.cob ? ' cobrado' : listo ? ' listo' : '') + (S.saludo?.v === v.id ? ' habla' : ''), charCanvas(v.look, {size: 40}),
      nodo('div', '', nodo('b', '', v.nombre), nodo('small', '', e.txt), nodo('div', 'enc-linea', nodo('span', 'enc-barra', lleno), nodo('small', '', listo && !cerca ? 'Cóbralo en su casa' : `${Math.min(e.h, e.n)}/${e.n}`))), b));
  }
  const sal = $('encSaludo'), quien = S.saludo && VECINOS.find((x) => x.id === S.saludo.v);
  sal.hidden = !quien; if (quien) sal.replaceChildren(charCanvas(quien.look, {size: 48}), nodo('span', '', S.saludo.txt));
}
// ---------- el pueblo que se mejora entre todos ----------
function onPueblo(m) {
  const antes = S.pueblo.nivel; S.pueblo = m.pb;
  if (m.de === S.me && m.n) { toast(`Diste ${m.n} monedas para el Mercadillo. ¡Gracias!`); sonar('cloc'); }
  else if (m.n && S.map === BARRIO) toast(`${m.por} dio ${m.n} monedas para el Mercadillo.`);
  if (m.subio && m.subio > antes) { const mj = MEJORAS[m.subio - 1]; toast(`¡El Mercadillo mejoró! ${mj.nombre}: ${mj.txt}`, true); sonar('legendario'); if (S.map === BARRIO) fiestaPueblo(); }
  if (!$('pueblo').hidden) renderPueblo();
}
function renderPueblo() {
  const pb = S.pueblo, ul = $('pbMejoras'); ul.replaceChildren();
  const lleno = !pb.meta, k = lleno ? 1 : Math.min(1, (pb.fondo - pb.desde) / (pb.meta - pb.desde));
  $('pbBarra').style.width = Math.round(k * 100) + '%';
  $('pbCuenta').textContent = lleno ? 'Completo' : `${pb.fondo} / ${pb.meta}`;
  MEJORAS.forEach((mj, i) => ul.append(nodo('li', 'pb-mejora' + (i < pb.nivel ? ' hecha' : i === pb.nivel ? ' sigue' : ''), nodo('div', '', nodo('b', '', mj.nombre), nodo('small', '', mj.txt)), i < pb.nivel ? nodo('span', 'pb-estado', 'Listo') : plata(mj.meta))));
  const me = meP(), cerca = me && S.map === OBRA.map && Math.hypot(me.x - OBRA.x, me.y - OBRA.y) < 40;
  $('pbDones').replaceChildren(...(lleno ? [] : !cerca ? [nodo('span', 'muted', 'Las monedas se dejan en el letrero de la obra.')] : DONES.map((n) => botonPx('primary', () => { sonar('click'); flushMove(now0(), true); send({t: 'donar', n}); }, (S.coins ?? 0) < n, 'Dar', plata(n)))));
  $('pbTopTit').hidden = !pb.top.length;
  $('pbTop').replaceChildren(...pb.top.map((d, i) => nodo('li', '', nodo('span', '', `${i + 1}. ${d.name}`), nodo('b', '', String(d.n)))));
}
function fiestaPueblo() {
  const t = now0(), cols = ['#ff6b8a', '#f7c548', '#63d46b', '#5fb0e6', '#c07ef0', '#fff8e6'];
  for (let i = 0; i < 60; i++) S.confeti.push({x: Math.random(), y: -0.05 - Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.25, vy: 0.25 + Math.random() * 0.35, col: cols[i % cols.length], g: Math.random() * 6, t0: t});
}
// Sala de espera del portal: bajar solo, armar un grupo o unirse a uno que espera (hasta 4).
function renderGrupo() {
  const acc = $('grupoAcc'), box = $('grupoLista'); if (!acc || !box) return; acc.replaceChildren(); box.replaceChildren();
  const boton = (txt, fn, clase = '') => botonPx(clase, () => { sonar('click'); fn(); }, false, txt);
  const fila = (look, nombre, detalle, btn, yo) => box.append(nodo('li', 'arma-fila' + (yo ? ' yo' : ''), charCanvas(look?.c ?? 0, {size: 40, locked: !look}), nodo('div', '', nodo('b', '', nombre), detalle ? nodo('small', '', detalle) : null), btn));
  const G0 = S.grupo?.g;
  if (G0) {
    const host = G0.host === S.grupo.yo, n = G0.m.filter(Boolean).length;
    $('grupoSub').textContent = `grupo de ${n}`;
    acc.append(boton('Salir del grupo', () => send({t: 'grupo', a: 'salir'})));
    if (host) acc.append(boton(n > 1 ? `Bajar los ${n}` : 'Bajar', () => send({t: 'grupo', a: 'bajar'}), 'primary'));
    G0.m.forEach((x, i) => { if (x) fila(x.look, x.name || 'Alguien', i === G0.host ? 'Anfitrión' : i === S.grupo.yo ? 'Tú' : 'Listo', null, i === S.grupo.yo); });
    for (let i = n; i < 4; i++) fila(null, 'Libre', '', null, false);
    return;
  }
  $('grupoSub').textContent = '';
  acc.append(boton('Crear grupo', () => send({t: 'grupo', a: 'crear'})), boton('Bajar solo', () => { closeSheets(); abrirCalabozo(); }, 'primary'));
  const lista = S.grupos || [];
  if (!lista.length) { box.append(nodo('p', 'muted', 'Nadie está armando grupo ahora.')); return; }
  for (const g of lista) fila(null, `Grupo de ${g.name}`, `${g.n} de 4`, boton('Unirse', () => send({t: 'grupo', a: 'unir', id: g.id}), 'primary'), false);
}
function renderMercader() {
  const box = $('mercLista'); if (!box) return; box.replaceChildren();
  const m = S.mercOf; $('mercHasta').textContent = '';
  if (!m || m.fuera) { box.append(nodo('p', 'muted', m?.fuera ? `Panchito anda de viaje. Vuelve en ${Math.ceil(m.vuelve / 60000)} min.` : '…')); return; }
  $('mercHasta').textContent = `se va en ${Math.max(1, Math.ceil((m.hasta - (now0() - m.at)) / 60000))} min`;
  m.ofertas.forEach((o, i) => {
    const t = TEMPLATES[o.tpl]; if (!t) return;
    const li = nodo('li', 'arma-fila', t.icon ? iconoObj(t.icon) : frameCanvas(t.atlas || 'item_' + o.tpl, 2), nodo('div', '', nodo('b', '', t.name), nodo('small', '', o.quedan ? `Quedan ${o.quedan}` : 'Agotado')),
      botonPx('primary', () => { sonar('click'); flushMove(now0(), true); send({t: 'comprarMerc', i}); }, !o.quedan || (S.coins ?? 0) < o.precio, plata(o.precio)));
    li.dataset.q = t.q ?? 1; box.append(li);
  });
}

// Cae una sombra o se rompe algo: trozos, pausa breve si fuiste tú, y la racha sube.
function onCae(m, t) {
  if (S.tz.est?.id === m.id) S.tz.est = null;
  { const b = S.sombras.get(m.id); if (b && SOMBRAS[b.k]?.prep && !SOMBRAS[b.k].sil) { TZ.bestiaCae(b, t); voz(b.k, 'muere', 0.3 * cerca(m.x, m.y)); if (b.el) { sonar('legendario', {vol: cerca(m.x, m.y)}); trozos(m.x, m.y - 12, ['#f7c548', '#fff3a0', '#c99a2e'], 22, 1.3); } S.sombras.delete(m.id); if (m.by === S.me) { sumarRacha(1, t); S.stopUntil = Math.max(S.stopUntil, t + 70); S.stopT = t; shake(3, 200); } sonar('explosion_chica', {vol: 0.4 * cerca(m.x, m.y), rate: 1.2}); return; } }
  if (COSAS[m.k]?.recurso) { romperRecurso(m, S.cosas.get(m.id)); S.cosas.delete(m.id); trozos(m.x, m.y - 8, TZ.TROZOS_RECURSO[m.k], 14, 1); sonar(m.k === 'recHierba' ? 'recoger' : 'crack', {vol: cerca(m.x, m.y), rate: m.k === 'recCristal' ? 1.5 : m.k === 'recRoca' ? 0.7 : 1}); return; }
  S.sombras.delete(m.id); S.cosas.delete(m.id);
  const sombra = !!SOMBRAS[m.k], mio = m.by === S.me, vol = cerca(m.x, m.y);
  const cols = m.k === 'calavera' ? ['#f2ece4', '#c9bfb3', '#6b5a5a', '#2a1c28'] : m.k === 'cacaOro' ? ['#f7c548', '#fff3a0', '#c99a2e'] : m.k === 'caca' ? ['#7a4a2a', '#5a3420', '#a0683c'] : sombra ? ['#22142f', '#4a3468', '#8a6ac0', '#c48bff'] : m.k === 'jarron' ? ['#c8743a', '#8a4a2a', '#f0a868'] : m.k === 'cofre' ? ['#f7c548', '#fff3a0', '#b47a46', '#e0a868'] : ['#b47a46', '#8a5a34', '#e0a868', '#5a3a22'];
  trozos(m.x, m.y - (sombra ? 10 : 7), cols, sombra ? (m.k === 'grande' ? 26 : 14) : m.k === 'cofre' ? 30 : 10, m.k === 'cofre' || m.k === 'grande' ? 1.3 : 1);
  if (sombra && m.k !== 'calavera') { pvFx('explota', m.x, m.y - 10, {esc: m.k === 'grande' ? 0.7 : 0.45}); sonar('explosion_chica', {vol: 0.5 * vol, rate: 1.3}); }
  else sonar('crack', {vol: vol, rate: m.k === 'jarron' ? 1.3 : 0.9});
  if (!mio) return;
  sumarRacha(1, t);
  if (sombra) { S.stopUntil = Math.max(S.stopUntil, t + (m.k === 'grande' ? 160 : 70)); S.stopT = t; shake(m.k === 'grande' ? 6 : 3, 220); if (m.k === 'grande') { floatText('¡K.O.!', m.x, m.y - 36, '#fff3a0', true); sonar('victoria', {vol: 0.5}); } }
  if (m.k === 'cofre') { S.flash = {start: t, dur: 260, color: '#fff3a0'}; shake(6, 320); floatText('¡Cofre!', m.x, m.y - 30, '#f7c548', true); sonar('legendario'); }
}
// ---------- combate y efectos ----------
let heridaPend = null; const soltarHerida = () => { if (heridaPend) { clearTimeout(heridaPend.t); heridaPend = null; } };
function applyHits(hits, t, by, por, yaEsperó = false) {
  for (const h of hits) {
    if (h.jefe) { // el Pollo de Hule
      const j = S.jefe; if (!j) continue;
      const lost = j.hp - h.hp; j.hp = h.hp; if (!h.gota && t - (j.blancoT ?? -1e9) > 280) { j.blanco = t + 70; j.blancoT = t; } j.hurtUntil = t + 220;
      if (lost > 0) numDano(lost, j.x + (Math.random() * 16 - 8), j.y - 62, h.crit, 'jefe');
      if (h.crit) critFx(j.x, j.y - 44, t, 0.8);
      if (por === S.me && lost > 0) { sumarRacha(1, t); if (Math.random() < 0.3) sonar('cloc', {vol: 0.5, rate: 1.6 + Math.random() * 0.4}); }
      continue;
    }
    if (h.mundo) { // sombra o cosa del mundo
      const o = S.sombras.get(h.id) || S.cosas.get(h.id); if (!o) continue;
      const lost = o.hp - h.hp; o.hp = h.hp; if (!h.gota && t - (o.blancoT ?? -1e9) > 280) { o.blanco = t + 70; o.blancoT = t; } if (!h.gota) o.hurtUntil = t + 260; // un destello corto por tanda, no uno por golpecito
      if (S.sombras.has(h.id)) { o.tx = h.x; o.ty = h.y; }
      if (lost > 0) numDano(lost, o.x, o.y - 26, h.crit, o);
      // cada golpe deja algo: astillas, piedritas u hojas en los recursos; chispas en las bestias (más en un crítico)
      if (lost > 0 && TZ.TROZOS_RECURSO[o.k]) { golpeRecurso(o); trozos(o.x, o.y - 12, TZ.TROZOS_RECURSO[o.k], 9, 1); if (por === S.me) sonar(o.k === 'recHierba' ? 'recoger' : 'crack', {vol: 0.35, rate: (o.k === 'recCristal' ? 1.8 : o.k === 'recRoca' ? 0.9 : 1.2) + Math.random() * 0.2}); }
      else if (lost > 0 && !h.gota && S.sombras.has(h.id)) trozos(o.x, o.y - 12, h.crit ? ['#ffd84a', '#ff9b2f', '#fff3a0'] : ['#fff3a0', '#ffffff'], h.crit ? 7 : 3, h.crit ? 1 : 0.6);
      if (h.justo) { // le pegaste con la luz en el medio de la grieta
        o.justoT = t + 200; trozos(o.x, o.y - 16, ['#ffee83', '#fff3a0', '#ffffff'], 8, 1);
        if (por === S.me) { floatText('¡Justo!', o.x, o.y - 44, '#ffee83'); S.stopUntil = Math.max(S.stopUntil, t + 60); sonar('brillo', {vol: 0.5, rate: 1.2}); }
      }
      if (h.mal) { sonar('cloc', {vol: 0.4 * cerca(o.x, o.y), rate: 1.7}); o.hurtUntil = 0; if (por === S.me && t - (S.malT || 0) > 1200) { S.malT = t; floatText(h.mal === 'pico' ? 'Usa el pico' : 'Usa el hacha', o.x, o.y - 42, '#a7a0b8'); } continue; }
      if (TZ.TROZOS_RECURSO[o.k]) o.sacudeT = t;
      if (h.dura && por === S.me) { floatText(`Pide pico de ${NIVELES_HERR[h.dura]}`, o.x, o.y - 42, '#a7a0b8'); trozos(o.x, o.y - 14, ['#fff3a0', '#ffffff'], 3, 0.5); sonar('cloc', {vol: 0.5, rate: 2}); }
      if (h.triz) { o.triz = h.triz; if (por === S.me) floatText(h.triz >= 3 ? 'trizada' : 'se trizó', o.x, o.y - 42, '#a7a0b8'); trozos(o.x, o.y - 14, ['#6e6a80', '#4a4660'], 3, 0.5); }
      if (h.contra) { // cortaste su ataque: el aviso se apaga, golpe seco y un respiro
        o.prepAt = 0; if (t - (S.contraT || -1e9) > 1400) { S.contraT = t; floatText('¡Contra!', o.x, o.y - 40, '#8fe6ff'); }
        if (por === S.me) { S.stopUntil = Math.max(S.stopUntil, t + 110); S.stopT = t; shake(4, 240); PE.SONA.toca('crit'); pvFx('crit', o.x, o.y - 12, {esc: 0.55}); }
      } else if (h.sorpresa) floatText('¡SORPRESA!', o.x, o.y - 40, '#c9b8ff', true); // la pillaste durmiendo
      else if (h.crit) critFx(o.x, o.y - 12, t);
      
      continue;
    }
    const p = S.players.get(h.id); if (!p) continue;
    if (h.id === S.me && por !== S.me && !yaEsperó && t - (S.rodarUntil - 250) < 320) { heridaPend = {t: setTimeout(() => { heridaPend = null; applyHits([h], now0(), by, por, true); }, 150)}; continue; } // venías rodando: puede que el servidor lo cuente como esquive
    const lost = hpOf(p, t) - h.hp;
    p.hp = h.hp; p.hitAt = t; p.hurtUntil = t + 380; p.sit = false; p.blanco = t + 80;
    if (h.id !== S.me) { p.tx = h.x; p.ty = h.y; }
    if (lost > 0) { if (h.id === S.me) floatText('-' + lost, p.x, p.y - 30, h.crit ? '#ffd84a' : '#ff6b6b', !!h.crit); else numDano(lost, p.x, p.y - 30, h.crit, p); }
    if (h.crit) { critFx(p.x, p.y - 14, t); if (por === S.me || h.id === S.me) { S.stopUntil = Math.max(S.stopUntil, t + 90); S.stopT = t; shake(4, 220); } }
    if (h.id === S.me) { S.empujon = h.e ? {x: h.e[0], y: h.e[1], t} : null; S.sentX = h.x; S.sentY = h.y; shake(3, 250); sonar('dolor'); renderHearts(); if (lost > 0) perderRacha(); }
    else if (por === S.me && lost > 0) sumarRacha(1, t);
  }
  if (by !== 'arma' && hits.some((h) => !h.gota)) sonar(Math.random() < 0.5 ? 'golpe' : 'golpe2', {vol: hits.some((h) => h.id === S.me) || by === 'mine' ? 1 : 0.6});
}
// El crítico, como en el calabozo: el estallido del golpe fuerte y la nube dorada encima (el número ya sale grande).
function critFx(x, y, t, esc = 0.55) { cargarPoderFx(); pvFx('crit', x, y, {esc}); }
const oyeA = (p) => { const me = meP(); return p.id === S.me || (me && Math.hypot(me.x - p.x, me.y - p.y) < 200); }; // solo suena lo de quien está a la vista
const cerca = (x, y) => { const me = meP(); return me ? Math.max(0.15, 1 - Math.hypot(me.x - x, me.y - y) / 200) : 0.5; };
// Efectos en pixel del golpe: impacto, crítico si es fuerte y el elemento del set.
function golpePv(x, y, a, estilo, fuerte, tipo = 'golpe') {
  pvFx(tipo, x, y - 9, {esc: tipo === 'dolor' ? 0.6 : 0.5});
  if (fuerte) pvFx('crit', x, y - 10, {esc: 0.45});
  const el = estilo?.elemento, flip = Math.cos(a) < 0;
  if (el === 'fuego') pvFx('fuego', x, y - 8, {esc: 0.4, flip}); else if (el === 'agua') pvFx('agua', x, y, {esc: 0.32}); else if (el === 'hojas') pvFx('hojas', x, y - 8, {esc: 0.4});
}
function addGolpeFx(kind, x, y, t, estilo, dur, extra = {}) { S.golpesFx.push({kind, x, y, t0: t, dur, estilo, sem: Math.random() * 100, ...extra}); }
// Golpe cuerpo a cuerpo: corte en el ángulo que llegó, impactos y pausa breve al acertar.
// los muñecos del patio de la Plaza se mecen y sueltan paja cuando alguien les pega
const MUNECOS = {muneco: [128, 547], pollo: [196, 547], diana: [262, 560]}, mecidos = {};
const cuadroPatio = (t) => Object.fromEntries(Object.keys(mecidos).filter((k) => t - mecidos[k] < 450).map((k) => [k, [1, 2, 1, 2, k === 'diana' ? 1 : 3, 0][Math.floor((t - mecidos[k]) / 75)] || 0]));
const mecer = (k) => { const [x, y] = MUNECOS[k]; mecidos[k] = now0(); trozos(x, y - 24, ['#fdeeb4', '#eec878', '#a06c42'], 5); };
function onHit(m, t) {
  const p = S.players.get(m.id); if (!p) return;
  const a = typeof m.a === 'number' ? m.a : m.dir < 0 ? Math.PI : 0, fam = FAM[m.fam] ? m.fam : 'puño'; p.combo = m.combo || 0;
  if (m.hr) { p.swingAt = t; p.swingA = a; p.flip = Math.cos(a) < 0; p.sit = false; p.prepara = null; }
  if (m.hr) { // con el pico o el hacha: sin corte de arma; chispas del color de la herramienta y el peso del golpe
    p.herrK = m.hr[0]; p.herrN = m.hr[1]; if (m.id !== S.me) p.herrT = t - HERR_SUBE - HERR_CAE + 30; p.herrPega = m.hits.length ? t : 0;
    for (const h of m.hits) if (!h.mal && !h.dura) trozos(h.x, h.y - 14, HERR_CHISPAS[m.hr[1]] || HERR_CHISPAS[0], 3 + m.hr[1], 0.6 + m.hr[1] * 0.08);
    if (m.id === S.me && m.hits.some((h) => !h.mal && !h.dura)) { S.stopUntil = Math.max(S.stopUntil, t + 40); S.stopT = t; shake(m.hits.some((h) => h.justo) ? 4 : 2, 130); }
    applyHits(m.hits, t, '', m.id); return;
  }
  PE.hit({...m, a, fam}, p); applyHits(m.hits, t, 'arma', m.id); // el corte, el cuerpo y la pausa son los del calabozo (plaza-pelea.js)
  for (const c of S.chicks.values()) if (Math.hypot(c.x - (p.x + Math.cos(a) * 14), c.y - (p.y + Math.sin(a) * 10)) < 18) { c.hopAt = t; c.tx = c.x + Math.cos(a) * 30; c.ty = c.y + Math.sin(a) * 20; sonar('cloc', {vol: 0.5}); }
}
// Pausa del golpe (hit-stop) y temblor, solo si me toca a mí (pegar o recibir).
function acerto(hits, por, t, ms, estilo) {
  if (!hits.length || !(por === S.me || hits.some((h) => h.id === S.me))) return;
  S.stopUntil = Math.max(S.stopUntil, t + ms); S.stopT = t;
  if (estilo.temblor || ms > 60) shake(Math.max(2, estilo.temblor), 160 + estilo.temblor * 30);
}
function onBala(m, t) {
  const estilo = estiloEfecto(m.q ?? 1, m.set, S.players.get(m.por)?.weapon || {});
  S.balas.set(m.id, {...m, x: m.x, y: m.y, t0: t, estilo});
  const am = m.a0 ?? m.a; // a0: hacia dónde apuntaba quien soltó varias a la vez
  PE.bala(m); if (m.luna) return; // el tajo lunar lo dibuja plaza-pelea.js
  const p = S.players.get(m.por); if (p) { p.swingAt = t; p.swingA = am; p.flip = Math.cos(am) < 0; p.sit = false; }
  if (m.por === S.me) S.carga = null;
  if (SK.esTiro(m.fam)) { // las de fuego: un solo fogonazo por disparo (la escopeta suelta cinco balas a la vez)
    const f = (S.fogonazo ||= {}); if (f[m.por] && t - f[m.por] <= 40) return; f[m.por] = t;
    SK.fogonazo(m.x, m.y - 9, am, m.fam, m.q ?? 1, t, m.v, m.alcance);
    const tiembla = {pistola: 0, escopeta: 3, fusil: 2, trabuco: 5}[m.fam];
    PE.SONA.sale(m.fam, null, {fuerte: !!m.esp, vol: cerca(m.x, m.y)}); if (m.por === S.me && tiembla) shake(tiembla, 40 + tiembla * 30);
    if (m.fam === 'trabuco') addFx('polvo', m.x - Math.cos(m.a) * 8, m.y, 380);
    return;
  }
  PE.SONA.sale(m.fam, null, {fuerte: !!m.esp, vol: cerca(m.x, m.y)});
}
function posBalaCliente(b, t) { const d = Math.min(b.alcance, Math.max(0, (t - b.t0) * b.v / 1000)); return [b.x + Math.cos(b.a) * d, b.y + Math.sin(b.a) * d, d >= b.alcance]; }
function onPum(m, t) {
  const b = S.balas.get(m.id); if (!m.pasa) S.balas.delete(m.id); // pasa: la que atraviesa toca y sigue
  const estilo = b?.estilo || estiloEfecto(1);
  PE.pum(m, b); if (b?.luna) { applyHits(m.hits, t, 'arma', b.por); return; }
  if (b && SK.esTiro(b.fam)) {
    SK.impacto(m.x, m.y - (b.radio ? 6 : 9), b.a, b.fam, b.q ?? 1, t, !m.hits.length);
    if (b.radio) { trozos(m.x, m.y - 4, ['#ff962c', '#ffdc64', '#575066'], 14, 1.2); addFx('polvo', m.x, m.y, 420); const v = cerca(m.x, m.y); PE.SONA.toca('revienta', {vol: v}); if (v > 0.4) shake(4, 200); }
  } else if (b?.radio) { addGolpeFx('impacto', m.x, m.y - 6, t, estilo, 420, {radio: b.radio}); pvFx('arcano', m.x, m.y - 6, {esc: Math.max(0.4, b.radio * 2.2 / 72)}); PE.SONA.toca('g-brasa', {vol: cerca(m.x, m.y)}); }
  else if (m.hits.length) { addGolpeFx('impacto', m.x, m.y - 9, t, estilo, 260); const a = b?.a ?? 0; if (b?.fam === 'arco') pvFx('flecha', m.x, m.y - 9, {esc: 0.55, flip: Math.cos(a) < 0}); else if (b?.fam === 'baston') pvFx('magia', m.x, m.y - 9, {esc: 0.6}); }
  applyHits(m.hits, t, 'arma', b?.por);
}
// ---------- lluvia de bombas ----------
function evSync(e, t) {
  S.drops.clear();
  if (!e) { S.ev = null; return; }
  S.ev = {phase: e.phase, name: e.name, by: e.by, liveAt: t + (e.in || 0), alive: new Set(e.alive || []), n0: e.n0 || 0, end: t + (e.left || 0)};
  for (const d of e.drops || []) S.drops.set(d.id, {x: d.x, y: d.y, at: t + d.in});
}
function onEvent(m, t) {
  if (m.phase === 'intro') {
    evSync(m, t); sonar('alarma');
    if (S.map === 'plaza') { S.mago = {start: t}; setTimeout(() => sonarArchivo('grito'), 650); }
    else toast(`¡${m.name} invocó la lluvia de bombas en la plaza! Corre si quieres jugar.`, true);
    if (m.by === S.me) closeSheets();
  } else if (m.phase === 'live') {
    evSync(m, t);
    if (S.map === 'plaza') { const inIt = S.ev.alive.has(S.me); toast(inIt ? '¡Esquiva las bombas! El último que quede gana.' : 'Llegaste tarde: esta vez miras desde afuera.', inIt); }
  } else if (m.phase === 'out') {
    if (S.ev) S.ev.alive = new Set(m.alive);
    if (m.id === S.me) { toast('¡Quedaste fuera! Mira quién gana…'); sonar('error'); }
    else if (S.map === 'plaza') toast(`${m.name} quedó fuera · quedan ${m.alive.length}`);
  } else if (m.phase === 'end') {
    S.ev = null; S.drops.clear();
    S.evEnd = {winners: m.winners, prize: m.prize, crown: m.crown, start: t, until: t + 5500};
    for (const w of m.winners) { const p = S.players.get(w.id); if (p) { if (m.crown) p.crown = true; addFx('estallido', p.x, p.y - 14, 900); pvFx('logro', p.x, p.y - 16); } }
    if (m.winners.some((w) => w.id === S.me)) { sonar('victoria'); S.flash = {start: t, color: '#f7c548', dur: 500}; }
    else sonar('comun');
  }
}
function drawDrops(t, ground) {
  for (const d of S.drops.values()) {
    const k = Math.max(0, Math.min(1, 1 - (d.at - t) / EV_WARN));
    if (ground) { // sombra que crece y parpadea en rojo justo antes de caer
      const r = 4 + k * 12, blink = d.at - t < 380 && Math.floor(t / 70) % 2;
      ctx.fillStyle = blink ? 'rgba(224,70,79,.55)' : `rgba(42,28,40,${0.15 + k * 0.25})`;
      ctx.beginPath(); ctx.ellipse(d.x, d.y, r, r * 0.45, 0, 0, 7); ctx.fill();
    } else {
      const h = (1 - k) * (1 - k) * 190;
      ctx.save(); ctx.translate(Math.round(d.x), Math.round(d.y - 8 - h)); ctx.rotate(Math.round(t / 90) * Math.PI / 4); drawFrame(ctx, 'item_bomba', -8, -8); ctx.restore();
    }
  }
}
const MW = 56, MH = 82;
function drawMago(t) {
  const m = S.mago; if (!m) return;
  const e = t - m.start; if (e > 4300 || S.map !== 'plaza') { S.mago = null; return; }
  if (!MAGO.complete || !MAGO.naturalWidth) return;
  let x = FOUNTAIN.x - MW / 2, y = FOUNTAIN.y - 12 - MH, a = 1; // sale del agua de la fuente
  if (e < 700) { const k = 1 - (1 - e / 700) ** 3; y += (1 - k) * 70; a = Math.min(1, e / 250); }
  else if (e > 3700) { const k = (e - 3700) / 600; y -= k * k * 170; a = 1 - k; }
  if (e > 500 && e < 3700) { x += Math.round(Math.sin(e / 21) * 3); y += Math.round(Math.cos(e / 29) * 2); }
  const open = e > 600 && e < 2800 && Math.floor(e / 110) % 6 !== 0;
  ctx.globalAlpha = Math.max(0, a); ctx.drawImage(MAGO, open ? MW : 0, 0, MW, MH, Math.round(x), Math.round(y), MW, MH); ctx.globalAlpha = 1;
  m.x = x + MW / 2; m.y = y;
  if (e > 1100 && e < 3600 && t - (m.spit || 0) > 170) { // escupe bombas al piso (de adorno: las de verdad caen después)
    m.spit = t; m.n = (m.n || 0) + 1;
    let tx, ty; do { tx = FOUNTAIN.x + (Math.random() - 0.5) * 400; ty = FOUNTAIN.cy + (Math.random() - 0.5) * 230; } while (!walkable('plaza', tx, ty));
    S.proj.push({k: 'bomba', x0: FOUNTAIN.x, y0: y + MH * 0.9, x: tx, y: ty, start: t, end: t + 650});
    const loud = m.n % 3 === 0;
    setTimeout(() => { addFx('explosion', tx, ty, 600); pvFx('explota', tx, ty + 6); if (loud) sonar('explosion', {vol: 0.4}); }, 650);
  }
}
function drawShout(t, SX, SY) {
  const m = S.mago; if (!m || m.x === undefined) return;
  const e = t - m.start; if (e < 600 || e > 3000) return;
  const text = '¡AYY SE ME PAROOO!', size = letra(Math.max(18 * dpr, zoom * 10)), pop = Math.min(1, (e - 600) / 150);
  ctx.font = `${size}px ${FONT}`;
  const w = ctx.measureText(text).width, x0 = Math.max(8, Math.min(cv.width - w - 8, SX(m.x) - w / 2)), y0 = Math.max(size * 1.3, SY(m.y) - zoom * 4);
  let x = x0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], cw = ctx.measureText(ch).width;
    const jx = Math.round(Math.sin(t / 30 + i * 1.7) * zoom * 0.8), jy = Math.round(Math.cos(t / 25 + i * 2.3) * zoom * 1.2);
    pixelText(ctx, ch, x + cw / 2 + jx, y0 + jy, size * (0.6 + 0.4 * pop), {fill: i % 2 ? '#f7c548' : '#ff6b6b', px: Math.max(2, zoom / 1.5), weight: 700});
    x += cw;
  }
}
// el hueco que dejan los botones de arriba (en píxeles del lienzo), para que un cartel no los pise
let hueco = [0, 0, -1e9];
function huecoArriba(t) {
  if (t - hueco[2] > 1000) { const a = document.querySelector('.hud-tl')?.getBoundingClientRect(), b = document.querySelector('.hud-tr')?.getBoundingClientRect(); hueco = [(a?.right || 0) * dpr, (b?.width ? b.left : cv.width / dpr) * dpr, t]; }
  return hueco;
}
const punto = () => Math.max(2, Math.round(15 * dpr / 11)); // el mismo punto de las ventanas (--p), en píxeles del lienzo
function drawEvBanner(t) {
  const u = punto(), f2 = 11 * Math.max(2, u - 1), [izq, der] = huecoArriba(t); let top = 8 * dpr; // arriba, entre los botones; se apilan
  const ancho = (l, f) => { ctx.font = `${f}px ${FONT}`; return ctx.measureText(l).width; };
  const box = (lines, gold, barra = null) => {
    const w = Math.max(barra === null ? 0 : 110 * u, ...lines.map((l, i) => ancho(l, i ? f2 : 11 * u))) + 18 * u, h = 17 * u + (barra === null ? 0 : 8 * u) + (lines.length - 1) * (f2 + u);
    const cx = Math.round(Math.max(izq + 6 * dpr + w / 2, Math.min(der - 6 * dpr - w / 2, cv.width / 2)));
    vidrio(cx - w / 2, top, w, h, u, null, gold ? 'vivo' : 'oscuro');
    let y = top + 12 * u; pixelText(ctx, lines[0], cx, y, 11 * u, {fill: CR.claro, stroke: null});
    if (barra !== null) { const bw = Math.round(w / u) - 14; pinta(ctx, piezaBarra(bw, 5, barra, barra <= 0.5 ? ['#ff9a8c', '#c8434c'] : undefined), Math.round(cx - bw * u / 2), y + 4 * u, u); y += 8 * u; }
    for (const l of lines.slice(1)) { y += f2 + u; pixelText(ctx, l, cx, y, f2, {fill: CR.txt, stroke: null}); }
    top += h + 4 * dpr;
  };
  jefeBanner(t, box);
  if (S.ev) {
    if (S.ev.phase === 'intro') { if (!S.mago) box(['¡LLUVIA DE BOMBAS!', `La invocó ${S.ev.name}`]); }
    else {
      const left = Math.max(0, Math.ceil((S.ev.end - t) / 1000)), mm = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      const me = S.ev.alive.has(S.me), sub = S.map !== 'plaza' ? 'Es en la plaza' : me ? `Quedan ${S.ev.alive.size} · ${mm}` : `Miras desde afuera · quedan ${S.ev.alive.size} · ${mm}`;
      box([S.ev.n0 >= 2 ? '¡EL ÚLTIMO QUE QUEDE GANA!' : '¡SOBREVIVE A LA LLUVIA!', sub]);
    }
  } else if (S.evEnd && t < S.evEnd.until) {
    const w = S.evEnd.winners;
    const title = w.length === 1 ? (w[0].id === S.me ? '¡GANASTE!' : `¡GANÓ ${w[0].name.toUpperCase()}!`) : w.length ? '¡EMPATE!' : 'Nadie sobrevivió';
    box([title, w.length ? `+${S.evEnd.prize} monedas${S.evEnd.crown ? ' y corona por hoy' : ''}` : 'La plaza quedó en silencio'], true);
  }
  if (S.race?.phase === 'bets') {
    const left = Math.max(0, Math.ceil((S.race.end - t) / 1000));
    box(['¡CARRERA DE GALLINAS!', `Parten en ${left} s · ${S.myBet ? `apostaste a ${RACE_NAMES[S.myBet.c]}` : 'apuesta en el tablón de la plaza'}`]);
  }
  if (S.eg) {
    if (t < S.eg.liveAt) box(['¡ATRAPA LOS HUEVOS!', `Empieza en ${Math.ceil((S.eg.liveAt - t) / 1000)} s · en el huerto`]);
    else {
      const left = Math.max(0, Math.ceil((S.eg.end - t) / 1000)), mine = S.eg.scores.find((x) => x.id === S.me)?.n || 0, lead = S.eg.scores[0];
      box([`¡ATRAPA LOS HUEVOS! · ${left} s`, S.map !== 'huerto' ? 'Es en el huerto' : `Tú: ${mine}${lead && lead.n ? ` · Líder: ${lead.id === S.me ? 'tú' : lead.name} ${lead.n}` : ''}`]);
    }
  } else if (S.egEnd && t < S.egEnd.until) {
    const r = S.egEnd.ranking, w = S.egEnd.winners, mine = r.find((x) => x.id === S.me);
    box([w.length ? (w.length === 1 ? (mine && w[0] === mine.name && r[0].id === S.me ? '¡GANASTE LOS HUEVOS!' : `¡GANÓ ${w[0].toUpperCase()}!`) : '¡EMPATE!') : 'Nadie atrapó nada', mine?.prize ? `Te llevas ${mine.prize} monedas` : r.slice(0, 3).map((x) => `${x.name} ${x.n}`).join(' · ') || 'Los huevos ganaron'], true);
  }
}

// ---------- carrera de gallinas ----------
function raceSync(r, t) {
  if (!r) { S.race = null; return; }
  S.race = {phase: r.phase, end: t + r.left, pot: r.pot, n: r.n, plan: r.plan, dur: r.dur, start: t - (r.elapsed || 0)};
}
function onRace(m, t) {
  if (m.phase === 'bets') {
    const first = !S.race; raceSync(m, t);
    if (first && m.bet) { sonar('tambor'); toast(m.bet.name === S.name ? '¡Abriste las apuestas! La carrera parte en 20 s.' : `¡${m.bet.name} abrió las apuestas de la carrera! Ve al quiosco de la gallina, en la plaza.`, true); }
    if (!$('carrera').hidden) renderRace();
  } else if (m.phase === 'run') {
    raceSync(m, t); sonar('largada'); setTimeout(() => sonar('cloc', {vol: 0.6}), 1100);
    if (!$('carrera').hidden) closeSheets();
  } else if (m.phase === 'end') {
    S.race = null; S.raceEnd = {winner: m.winner, payouts: m.payouts, until: t + 5000};
    const b = S.myBet; S.myBet = null;
    if (b && b.c === m.winner) { sonar('victoria'); S.flash = {start: t, color: '#f7c548', dur: 400}; toast(`¡Ganó ${RACE_NAMES[m.winner]}! Cobraste ${b.amt * RACE_PAY} monedas.`, true); }
    else { sonar('comun'); if (b) toast(`Ganó ${RACE_NAMES[m.winner]}. Esta vez no hubo suerte.`); }
  }
}
const RACE_COL = ['#e0464f', '#5fb0e6', '#c07ef0', '#f7c548'];
function raceProgress(plan, e, dur) {
  // tiempo de cada tramo según su velocidad; la más rápida llega al 92 % de la carrera
  const tot = plan.map((segs) => segs.reduce((a, v) => a + 1 / v, 0)), k = dur * 0.92 / Math.min(...tot);
  return plan.map((segs) => { let tt = 0; for (let i = 0; i < segs.length; i++) { const d = k / segs[i]; if (e < tt + d) return (i + (e - tt) / d) / segs.length; tt += d; } return 1; });
}
// La carrera corre de verdad en la pista de la plaza: partida en x 462, meta en x 622, un carril cada 16 px.
function gallinasPista(t) {
  const r = S.race?.phase === 'run' ? S.race : null, end = !r && S.raceEnd && t < S.raceEnd.until ? S.raceEnd : null, prog = r && raceProgress(r.plan, t - r.start, r.dur);
  return RACE_COL.map((_, c) => {
    const k = end ? (c === end.winner ? 1 : 0.9) : prog ? prog[c] : 0, corre = !!r && k > 0 && k < 1;
    return ['corredoras', Math.round(462 + k * 166), 524 + c * 16, {f: c * 4 + (corre ? Math.floor(t / 70 + c) % 4 : 0), z: 525 + c * 16, dy: corre ? -Math.round(Math.abs(Math.sin(t / 70 + c)) * 2) : 0}];
  });
}
const pistaALaVista = () => { const vw = cv.width / zoom, vh = cv.height / zoom; return S.map === 'plaza' && ESC.plaza && camX < 470 && camX + vw > 630 && camY + vh > 560; };
function drawRace(t) {
  const r = S.race, end = S.raceEnd && t < S.raceEnd.until ? S.raceEnd : null;
  if (!(r?.phase === 'run') && !end) return;
  if (pistaALaVista()) { if (end) pixelText(ctx, `¡GANÓ ${RACE_NAMES[end.winner].toUpperCase()}!`, cv.width / 2, cv.height * 0.3, 9 * Math.max(2, Math.round(Math.min(cv.width / 320, cv.height / 200))), {fill: '#f7c548', stroke: '#10141a', px: Math.max(2, Math.round(cv.width / 320)), weight: 700}); return; } // se ve en la pista misma
  if (!G.A) return;
  const u = Math.max(2, Math.round(Math.min(cv.width / 320, cv.height / 200))), W = Math.min(cv.width - 24 * dpr, 300 * u), laneH = 18 * u, H = laneH * 4 + 26 * u;
  const x0 = (cv.width - W) / 2, y0 = cv.height * 0.5 - H / 2;
  vidrio(x0, y0, W, H, u);
  pixelText(ctx, end ? `¡GANÓ ${RACE_NAMES[end.winner].toUpperCase()}!` : 'CARRERA DE GALLINAS', x0 + W / 2, y0 + 15 * u, 9 * u, {fill: CR.claro, stroke: null});
  const tx0 = x0 + 34 * u, tx1 = x0 + W - 14 * u, ty0 = y0 + 22 * u;
  // meta a cuadros
  for (let j = 0; j < laneH * 4 / (2 * u); j++) for (let i = 0; i < 2; i++) { ctx.fillStyle = (i + j) % 2 ? '#2a1c28' : '#fff8e6'; ctx.fillRect(tx1 + i * 2 * u, ty0 + j * 2 * u, 2 * u, 2 * u); }
  const prog = end ? null : raceProgress(r.plan, t - r.start, r.dur);
  for (let c = 0; c < 4; c++) {
    const ly = ty0 + c * laneH;
    ctx.fillStyle = c % 2 ? '#c9a46a' : '#d9b47a'; ctx.fillRect(tx0 - 4 * u, ly, tx1 - tx0 + 4 * u, laneH - u);
    for (let i = 0; i < (tx1 - tx0) / (8 * u); i++) { ctx.fillStyle = 'rgba(255,248,230,.35)'; ctx.fillRect(tx0 + i * 8 * u, ly + laneH - 2 * u, 4 * u, u); }
    // dorsal
    ctx.fillStyle = '#2a1c28'; ctx.fillRect(x0 + 6 * u, ly + 3 * u, 20 * u, laneH - 7 * u); ctx.fillStyle = RACE_COL[c]; ctx.fillRect(x0 + 7 * u, ly + 4 * u, 18 * u, laneH - 9 * u);
    pixelText(ctx, String(c + 1), x0 + 16 * u, ly + laneH - 6 * u, 8 * u, {px: u, weight: 700});
    const p = end ? (c === end.winner ? 1 : 0.9) : prog[c], cx = tx0 + p * (tx1 - tx0 - 14 * u), done = p >= 1;
    const key = (c === 3 ? 'gallinaOro' : 'gallina') + (done || end ? Math.floor(t / 300) % 2 : 2 + Math.floor(t / 70 + c) % 4);
    const hop = done || end ? 0 : Math.abs(Math.sin(t / 70 + c)) * 2 * u;
    ctx.save(); ctx.translate(Math.round(cx), Math.round(ly + laneH - 17 * u - hop)); drawFrame(ctx, key, 0, 0, true, u); ctx.restore();
    if (S.myBet?.c === c || (end && c === end.winner)) drawIcon(ctx, end && c === end.winner ? 'corona' : 'estrellita', cx + 4 * u, ly - 3 * u, u);
  }
  if (end && end.payouts.length) pixelText(ctx, 'Cobran: ' + end.payouts.map((p) => `${p.name} +${p.won}`).join(' · '), x0 + W / 2, y0 + H - 3 * u, 7 * u, {px: u});
}
function renderRace() {
  const r = S.race, box = $('racePick'); box.replaceChildren();
  for (let c = 0; c < 4; c++) {
    const bib = nodo('span', 'bib', String(c + 1)); bib.style.background = RACE_COL[c];
    const b = nodo('button', S.pick.c === c ? 'sel' : '', bib, frameCanvas((c === 3 ? 'gallinaOro' : 'gallina') + '0', 3), nodo('b', '', RACE_NAMES[c]), nodo('small', '', r ? `${r.pot?.[c] || 0} apostado` : 'paga ×' + RACE_PAY));
    b.type = 'button'; b.onclick = () => { S.pick.c = c; sonar('click'); renderRace(); }; box.append(b);
  }
  $('raceAmt').replaceChildren(...RACE_AMOUNTS.map((a) => botonPx(S.pick.amt === a ? 'sel' : '', () => { S.pick.amt = a; sonar('click'); renderRace(); }, false, plata(a))));
  const run = r?.phase === 'run';
  $('raceStatus').textContent = run ? 'La carrera ya partió. ¡Mírala!' : r ? `Las apuestas cierran en ${Math.max(0, Math.ceil((r.end - now0()) / 1000))} s. Van ${r.n}.` : SIGNS.tablon[Math.floor(now0() / 60000) % SIGNS.tablon.length];
  $('raceBtn').disabled = run || S.coins < S.pick.amt; $('raceBtn').textContent = run ? 'Ya partió' : S.coins < S.pick.amt ? 'Te faltan monedas' : S.myBet ? `Cambiar a ${RACE_NAMES[S.pick.c]}` : `Apostar a ${RACE_NAMES[S.pick.c]}`;
}
$('raceBtn').onclick = () => send({t: 'carrera', c: S.pick.c, amt: S.pick.amt});

// ---------- atrapa los huevos ----------
function eggSync(g, t) {
  S.eggs.clear();
  if (!g) { S.eg = null; return; }
  S.eg = {liveAt: t + g.in, end: t + g.left, scores: g.scores || [], name: g.name};
  for (const d of g.drops || []) S.eggs.set(d.id, {k: d.k, x: d.x, y: d.y, at: t + d.in});
}
function onEggs(m, t) {
  if (m.phase === 'end') {
    S.eg = null; S.eggs.clear(); S.egEnd = {ranking: m.ranking, winners: m.winners, until: t + 5500};
    const mine = m.ranking.find((x) => x.id === S.me);
    if (mine && m.winners.includes(mine.name) && m.ranking[0].id === S.me) { sonar('victoria'); S.flash = {start: t, color: '#f7c548', dur: 400}; } else sonar('comun');
    return;
  }
  const fresh = !S.eg; eggSync(m, t);
  if (fresh && m.phase === 'intro') {
    sonar('largada');
    toast(S.map === 'huerto' ? '¡Prepárate! Párate en las sombras para atrapar los huevos.' : `¡${m.name} empezó "Atrapa los huevos" en el huerto!`, true);
    if (!$('huevos').hidden) closeSheets();
  }
}
function onEgged(m, t) {
  S.eggs.delete(m.id);
  const pts = {huevo: 1, dorado: 3, podrido: -2}[m.k], me = meP(), near = me && Math.hypot(me.x - m.x, me.y - m.y) < 140;
  if (m.by) {
    const p = S.players.get(m.by);
    if (p) floatText(pts > 0 ? '+' + pts : String(pts), p.x, p.y - 30, pts > 0 ? (m.k === 'dorado' ? '#f7c548' : '#fff8e6') : '#9be37a');
    if (S.eg) { const s = S.eg.scores.find((x) => x.id === m.by); if (s) s.n = m.n; else S.eg.scores.push({id: m.by, name: p?.name || '', n: m.n}); S.eg.scores.sort((a, b) => b.n - a.n); }
    if (m.by === S.me) sonar(m.k === 'dorado' ? 'brillo' : m.k === 'podrido' ? 'error' : 'recoger');
    else if (near) sonar('recoger', {vol: 0.25});
  } else { addFx('chispas', m.x, m.y - 4, 400); if (near) sonar('crack', {vol: 0.6}); }
}
let tintCache = {};
function tinted(key, color) {
  const id = key + color; if (tintCache[id]) return tintCache[id];
  const c = frameCanvas(key, 1), g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return (tintCache[id] = c);
}
function drawEggs(t, ground) {
  for (const d of S.eggs.values()) {
    const k = Math.max(0, Math.min(1, 1 - (d.at - t) / EGG_FALL));
    if (ground) {
      const r = 3 + k * 6; ctx.fillStyle = d.k === 'dorado' ? `rgba(247,197,72,${0.2 + k * 0.3})` : `rgba(42,28,40,${0.12 + k * 0.25})`;
      ctx.beginPath(); ctx.ellipse(d.x, d.y, r, r * 0.45, 0, 0, 7); ctx.fill();
    } else {
      const h = (1 - k) * (1 - k) * 170, x = Math.round(d.x - 8), y = Math.round(d.y - 14 - h);
      drawFrame(ctx, 'item_huevo', x, y);
      if (d.k !== 'huevo') { ctx.globalAlpha = 0.55; ctx.drawImage(tinted('item_huevo', d.k === 'dorado' ? '#f7c548' : '#5f9e3a'), x, y); ctx.globalAlpha = 1; }
      if (d.k === 'dorado' && Math.floor(t / 150) % 3 === 0) { ctx.fillStyle = '#fff3a0'; ctx.fillRect(x + 12, y + 2, 1, 1); }
    }
  }
}
function renderEggSheet() {
  $('eggBtn').disabled = !!S.eg; $('eggBtn').textContent = S.eg ? '¡Ya están cayendo!' : '¡Que caigan!';
  const huevo = (col, n) => { const c = dibujito('huevo'); if (col) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.55; g.fillStyle = col; g.fillRect(0, 0, 16, 16); } return nodo('span', '', c, n); };
  $('eggVale').replaceChildren(huevo(null, '+1'), huevo('#f7c548', '+3'), huevo('#5f9e3a', '−2'), nodo('span', '', 'Gana', plata(30)));
  $('eggTip').textContent = SIGNS.letrero[0];
}
$('eggBtn').onclick = () => send({t: 'huevos'});

// ---------- día, noche y clima (hora de Chile; el clima es el mismo para todos) ----------
const QS = new URLSearchParams(location.search);
function chileHour() {
  if (QS.has('hora')) return +QS.get('hora');
  if (ARMERIA) return 13;
  try {
    const p = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Santiago', hour: 'numeric', minute: 'numeric', hour12: false}).formatToParts(new Date());
    const h = +p.find((x) => x.type === 'hour').value % 24, m = +p.find((x) => x.type === 'minute').value; return h + m / 60;
  } catch { return new Date().getHours(); }
}
function weatherNow() {
  if (QS.has('clima')) return QS.get('clima');
  const block = Math.floor(Date.now() / 7200000); // cambia cada 2 horas
  let h = block * 2654435761 >>> 0; h = (h ^ (h >>> 15)) * 2246822519 >>> 0; const r = (h % 1000) / 1000;
  return r < 0.18 ? 'lluvia' : r < 0.33 ? 'hojas' : 'sol';
}
function nightLevel(h) { // 0 de día, 1 de noche cerrada
  if (h >= 21 || h < 6) return 1;
  if (h >= 19) return (h - 19) / 2;
  if (h < 8) return 1 - (h - 6) / 2;
  return 0;
}
let lightCv = null, skyCache = {at: 0};
const LAMPS = {};
for (const m of Object.keys(MAPS)) LAMPS[m] = MAPS[m].objects.filter((o) => o[0] === 'farol' || o[0] === 'rmFarolito').map(([k, x, y], i) => [x, y - (k === 'farol' ? 38 : 28), m === 'tierras' && zonaDe(x, y).k === 'cementerio', i * 977]); // y el farolito del taller de Remache
// los faroles del cementerio arden con una llama pálida que nadie prendió, y a ratos titilan
const llamaFria = (t, ph) => { const s = Math.sin(t / 1700 + ph) + Math.sin(t / 310 + ph * 3) * 0.4; return s > 1.15 ? 0.25 : 0.85 + 0.15 * Math.sin(t / 90 + ph); };
function drawSky(t, soloClima = false) {
  if (t - skyCache.at > 20000 || skyCache.at === 0) skyCache = {at: t, h: chileHour(), w: weatherNow()};
  const meQ = S.map === 'tierras' && meP(), ceniza = meQ && zonaDe(meQ.x, meQ.y).k === 'quemada' && skyCache.w !== 'sol'; // en la Tierra Quemada no llueve ni caen hojas: cae ceniza
  const night = nightLevel(skyCache.h), w = ceniza ? 'ceniza' : skyCache.w, dusk = skyCache.h >= 17.5 && skyCache.h < 20 ? Math.min(1, (skyCache.h - 17.5) / 1.5) * (1 - night) : 0;
  // clima: lluvia u hojas que caen (en coordenadas del mundo, así quedan pixeladas)
  const vw = cv.width / zoom, vh = cv.height / zoom;
  const want = w === 'lluvia' ? Math.round(vw * vh / 260) : w === 'hojas' ? Math.round(vw * vh / 3000) : w === 'ceniza' ? Math.round(vw * vh / 1400) : 0;
  while (S.wx.length < want) S.wx.push({x: camX + Math.random() * vw, y: camY + Math.random() * vh, s: Math.random(), ph: Math.random() * 6});
  if (S.wx.length > want) S.wx.length = want;
  const dt = Math.min(0.05, (t - (S.wxT || t)) / 1000); S.wxT = t;
  for (const p of S.wx) {
    // la cámara saltó (cambio de zona, viaje, K.O.): la lluvia se reparte de nuevo en lo que se ve, sin hueco
    if (p.x < camX - 60 || p.x > camX + vw + 60 || p.y < camY - 80 || p.y > camY + vh + 60) { p.x = camX + Math.random() * vw; p.y = camY + Math.random() * vh; }
    if (w === 'lluvia') { p.y += (220 + p.s * 80) * dt; p.x -= 40 * dt; } else { p.y += (14 + p.s * 10) * dt; p.x += Math.sin(t / 700 + p.ph) * 12 * dt + 6 * dt; }
    if (p.y > camY + vh + 4) { p.y = camY - 6; p.x = camX + Math.random() * (vw + 20); }
    if (p.x < camX - 10) p.x += vw + 20; if (p.x > camX + vw + 10) p.x -= vw + 20;
    if (w === 'lluvia') { ctx.fillStyle = 'rgba(190,220,255,.55)'; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 4); if (p.s > 0.93) { ctx.fillStyle = 'rgba(220,235,255,.5)'; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) + 5, 3, 1); } }
    else if (w === 'ceniza') { ctx.fillStyle = p.s > 0.85 ? 'rgba(255,140,80,.7)' : p.s > 0.4 ? 'rgba(200,190,185,.6)' : 'rgba(120,110,115,.6)'; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s > 0.6 ? 2 : 1, 1); }
    else { const fl = Math.sin(t / 300 + p.ph) > 0; ctx.fillStyle = p.s > 0.5 ? '#f28fb5' : '#7cc45a'; ctx.fillRect(Math.round(p.x), Math.round(p.y), fl ? 2 : 1, 1); ctx.fillRect(Math.round(p.x) + (fl ? 0 : 1), Math.round(p.y) + 1, 1, 1); }
  }
  // sonido de lluvia
  const rainOn = w === 'lluvia' && S.mode === 'game' && Audio.sfxOn && !S.cal;
  if (rainOn && S.rainSnd && !S.rainSnd.file && Audio.files.lluvia) { try { S.rainSnd.src.stop(); } catch {} S.rainSnd = null; } // ya cargó la grabación
  if (rainOn && !S.rainSnd) S.rainSnd = Audio.loop('lluvia', 0.2);
  if (!rainOn && S.rainSnd) { try { S.rainSnd.src.stop(); } catch {} S.rainSnd = null; }
  // Luz con mapa multiplicado: de noche todo toma un tono azul-morado y los faroles
  // tiñen el suelo de naranjo suave. Multiplicar nunca aclara, así que nada se quema.
  const rain = w === 'lluvia' ? 1 : 0;
  if (soloClima) return; // la Plaza nueva trae su propia luz
  if (night <= 0.01 && dusk <= 0.01 && !rain) return;
  // la luz cubre solo lo que se ve (el mundo de afuera es enorme)
  // con margen: el temblor de pantalla (golpes, K.O.) mueve la vista y sin margen quedaban bordes sin luz, de día
  const lw = Math.ceil(cv.width / zoom) + 32, lh = Math.ceil(cv.height / zoom) + 32, lx = Math.floor(camX) - 16, ly = Math.floor(camY) - 16;
  if (!lightCv) lightCv = document.createElement('canvas');
  if (lightCv.width !== lw || lightCv.height !== lh) { lightCv.width = lw; lightCv.height = lh; }
  const g = lightCv.getContext('2d'), mix = (a, b, k) => Math.round(a + (b - a) * k);
  // ambiente: día (blanco) → atardecer (durazno) → noche (azul-violeta); la lluvia lo apaga un poco
  let r = 255, gg = 255, bb = 255;
  if (dusk > 0) { r = 255; gg = mix(255, 228, dusk); bb = mix(255, 222, dusk); }
  if (night > 0) { r = mix(r, 92, night); gg = mix(gg, 98, night); bb = mix(bb, 168, night); }
  if (rain) { r = Math.round(r * 0.86); gg = Math.round(gg * 0.88); bb = Math.round(bb * 0.94); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${r},${gg},${bb})`; g.fillRect(0, 0, lw, lh); g.setTransform(1, 0, 0, 1, -lx, -ly);
  const fl = 1 + Math.sin(t / 130) * 0.025 + Math.sin(t / 47) * 0.015;
  const lamp = night > 0.15 ? Math.min(1, (night - 0.15) / 0.5) : 0;
  g.globalCompositeOperation = 'lighter';
  const glow = (x, y, rad, col, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.45, `rgba(${col},${a * 0.55})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad, rad * 0.8, 0, 0, 7); g.fill();
  };
  const enVista = (x, y) => x > lx - 70 && x < lx + lw + 70 && y > ly - 70 && y < ly + lh + 90;
  if (lamp) for (const [x, y, fria, ph] of LAMPS[S.map]) { if (!enVista(x, y)) continue; if (fria) { const f2 = llamaFria(t, ph); glow(x, y + 20, 54 * f2, '110,220,200', 0.45 * lamp * f2); glow(x, y + 4, 20, '180,255,235', 0.3 * lamp * f2); } else { glow(x, y + 20, 58 * fl, '240,140,110', 0.5 * lamp); glow(x, y + 4, 22 * fl, '255,180,140', 0.3 * lamp); } }
  if (lamp && S.map === 'tierras') TZ.lucesTierras(glow, lamp, [lx, ly, lw, lh], S.tz, S.cosas, t);
  if (night > 0.3) for (const p of scenePlayers().values()) glow(p.x, p.y - 8, 20, '120,110,90', 0.4 * night);
  if (night > 0.2) for (const p of scenePlayers().values()) if (p.mano && !p.ko) FR.luzMano(glow, p, Math.min(1, night)); // el espíritu que lleva en las manos
  if (lamp) { // el cristal o la brasa de las armas de fuego alumbra a quien la lleva, y los disparos, lo que tienen cerca
    for (const p of scenePlayers().values()) if (TEMPLATES[p.weapon?.k]?.tiro != null && !p.ko) glow(p.x + (p.flip ? -8 : 8), p.y - 8, 30, '165,150,110', 0.62 * lamp);
    SK.luces(glow, t, lamp, [...S.balas.values()].filter((b) => SK.esTiro(b.fam)).map((b) => [...posBalaCliente(b, t).slice(0, 2), b.fam, b.q]));
  }
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lightCv, lx, ly); ctx.restore();
  // el farol en sí: núcleo cálido pequeño, sin halo gigante
  if (lamp) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, fria, ph] of LAMPS[S.map]) {
      if (!enVista(x, y)) continue;
      const f2 = fria ? llamaFria(t, ph) : 1, gr = ctx.createRadialGradient(x + 0.5, y + 0.5, 0, x + 0.5, y + 0.5, 9 * (fria ? f2 : fl));
      gr.addColorStop(0, fria ? `rgba(120,255,220,${0.5 * lamp * f2})` : `rgba(255,150,80,${0.5 * lamp})`); gr.addColorStop(1, fria ? 'rgba(80,200,180,0)' : 'rgba(255,110,60,0)');
      ctx.fillStyle = gr; ctx.fillRect(x - 10, y - 10, 21, 21);
    }
    ctx.restore();
    for (const [x, y, fria, ph] of LAMPS[S.map]) { if (!enVista(x, y) || (fria && llamaFria(t, ph) < 0.5)) continue; ctx.fillStyle = fria ? '#9af5dc' : '#ffd08a'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = fria ? '#e8fff8' : '#fff1cc'; ctx.fillRect(x, y, 1, 1); }
  }
}
function onThrow(m, t) {
  const p = S.players.get(m.id); if (p) { p.swingAt = t; p.flip = m.x < m.x0; }
  S.proj.push({k: m.k, x0: m.x0, y0: m.y0 - 14, x: m.x, y: m.y, start: t, end: t + m.flight});
  sonar('lanzar');
  setTimeout(() => {
    const t2 = now0();
    addFx(m.k === 'bomba' ? 'explosion' : 'llamas', m.x, m.y, 700);
    sonar(m.k === 'bomba' ? 'explosion' : 'fuego');
    const me = meP(); if (me && Math.hypot(me.x - m.x, me.y - m.y) < 120) shake(m.k === 'bomba' ? 6 : 3, 350);
    applyHits(m.hits, t2, '', m.id);
  }, m.flight);
}
function useFx(m) {
  const t = now0(), p = S.players.get(m.id); if (!p && m.k !== 'deseo') return;
  const x = p?.x ?? FOUNTAIN.x, y = p?.y ?? FOUNTAIN.y;
  switch (m.k) {
    case 'huevo': addFx('sube', x, y, 700, {k: 'huevo'}); sonar('eclosion'); break;
    case 'corazon': addFx('sube', x, y, 900, {k: 'corazon'}); addFx('chispas', x, y - 12, 700); sonar('curar'); p.hp = m.hp ?? maxOf(p); p.hitAt = t; if (m.id === S.me) renderHearts(); break;
    case 'estrella': p.starUntil = t + 15000; addFx('chispas', x, y - 12, 700); sonar('rapido'); if (m.id === S.me) { S.speedUntil = t + 15000; toast('¡Velocidad por 15 segundos!'); } break;
    case 'hongo': p.giantUntil = t + 20000; sonar('hongo'); addFx('chispas', x, y - 20, 700); break;
    case 'diamante': addFx('sube', x, y, 900, {k: 'diamante'}); sonar('brillo'); break;
    case 'rosa': {
      const to = S.players.get(m.to);
      if (to) { S.proj.push({k: 'rosa', x0: x, y0: y - 14, x: to.x, y: to.y - 10, start: t, end: t + 500, soft: true}); setTimeout(() => { to.emote = 'amor'; to.emoteAt = now0(); to.emoteUntil = now0() + 2200; sonar('brillo'); if (m.hp) { to.hp = m.hp; to.hitAt = 0; addFx('sube', to.x, to.y, 900, {k: 'corazon'}); if (m.to === S.me) renderHearts(); } }, 500); }
      else addFx('sube', x, y, 900, {k: 'rosa'});
      break;
    }
    case 'deseo': addFx('chispas', FOUNTAIN.x, FOUNTAIN.y - 30, 900); pvFx('chapuzon', FOUNTAIN.x, FOUNTAIN.y - 8, {esc: 1}); if (m.rarity >= 3) pvFx('rayo', FOUNTAIN.x, FOUNTAIN.y - 6); if (m.rarity >= 2) addFx('estallido', FOUNTAIN.x, FOUNTAIN.y - 30, 900); sonar('deseo', {vol: 0.5}); break;
  }
}
// Pack de efectos hecho en Blender, en luz cálida (fuentes en art/vfx): golpe y rotura de vetas, golpe y caída de árboles,
// armaduras al ponérselas y mientras se llevan. Cada hoja tiene una fila por mineral o bioma y cuadros de 45 ms.
const hojaFx = (src, w, h, n, ox, oy) => { const img = new Image(); img.src = `./plaza/${src}.png?v=2`; return {img, w, h, n, ox, oy}; };
const FX_HOJA = {veta: hojaFx('golpe-veta', 48, 48, 12, 24, 26), vetaRota: hojaFx('romper-veta', 64, 56, 16, 32, 46),
  arbolGolpe: hojaFx('golpe-arbol', 56, 64, 14, 28, 52), arbolCae: hojaFx('caida-arbol', 96, 64, 24, 24, 54),
  armAtras: hojaFx('armadura-equipar-atras', 40, 52, 18, 20, 46), armFrente: hojaFx('armadura-equipar-frente', 40, 52, 18, 20, 46),
  puestaAtras: hojaFx('armadura-puesta-atras', 32, 40, 16, 16, 36), puestaFrente: hojaFx('armadura-puesta-frente', 32, 40, 16, 16, 36)};
function dibujaHoja(H, c, fila, x, y, flip = false, esc = 1) {
  if (!H.img.complete || !H.img.naturalWidth) return;
  const sx = Math.min(H.n - 1, c) * H.w, sy = fila * H.h, dy = Math.round(y - H.oy * esc);
  if (flip) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(H.img, sx, sy, H.w, H.h, -H.ox * esc, dy, H.w * esc, H.h * esc); ctx.restore(); }
  else ctx.drawImage(H.img, sx, sy, H.w, H.h, Math.round(x - H.ox * esc), dy, H.w * esc, H.h * esc);
}
const GOLPE_VETA = {recRoca: 0, recCobre: 1, recPlata: 2, recObsidiana: 3, recLunar: 4, recCristal: 4, recCalamina: 1, recSanguina: 3, recVidrio: 4};
const FILA_ARBOL = {arbolClaro: 0, brumaArbol: 1, otonoArbol: 2, rosa: 2, secoAlto: 2}; // pradera, bruma, ruinas (otoño)
const ARM_FILA = {cobre: 0, mineral: 1, plata: 2, obsidiana: 3, piedra_lunar: 4};
const golpeVeta = (k, x, y) => { if (GOLPE_VETA[k] !== undefined) addFx('hoja', Math.round(x), Math.round(y), 12 * 45, {h: 'veta', fila: GOLPE_VETA[k], flip: Math.random() < 0.5}); };
function golpeRecurso(o) {
  if (o.k === 'recArbol') addFx('hoja', Math.round(o.x), Math.round(o.y), 14 * 45, {h: 'arbolGolpe', fila: FILA_ARBOL[o.ka] ?? 0, flip: Math.random() < 0.5});
  else golpeVeta(o.k, o.x, o.y - 14);
}
// Se acaba un recurso: la veta revienta desde la base; el árbol se viene abajo y levanta polvo y hojas.
function romperRecurso(m, o) {
  const flip = Math.random() < 0.5;
  if (m.k === 'recArbol') addFx('arbolCae', Math.round(m.x), Math.round(m.y), 24 * 45, {ka: o?.ka || 'arbol', fila: FILA_ARBOL[o?.ka] ?? 0, flip});
  else if (MINAS.esMena(m.k) && MINAS.menasListas()) addFx('menaRota', Math.round(m.x), Math.round(m.y), MINAS.DURA_REVIENTA, {k: m.k, suelo: true});
  else if (GOLPE_VETA[m.k] !== undefined) addFx('hoja', Math.round(m.x), Math.round(m.y), 16 * 45, {h: 'vetaRota', fila: GOLPE_VETA[m.k], flip});
}
function addFx(kind, x, y, dur, extra = {}) { const t = now0(); S.fx.push({kind, x, y, start: t, until: t + dur, ...extra}); }
const PV_SON = {amor: 0.8, baile: 0.7, risa: 0.8, enojo: 0.7, logro: 0.8, rayo: 0.6, chapuzon: 0.9};
const pvFx = (n, x, y, o = {}) => {
  cargarPv(); addFx('pv', x, y, durPv(n), {n, ...o});
  if (PV_SON[n]) { const me = meP(), d = me ? Math.hypot(me.x - x, me.y - y) : 0; if (d < 280) sonarArchivo('p-' + n, {vol: PV_SON[n] * Math.max(0.2, 1 - d / 280)}); }
};
// número de daño como en el calabozo: cursiva dorada con pincelada negra; el crítico, más grande y anaranjado
// los golpes pegados al mismo enemigo se suman en un solo número que crece, no en una pila; y con coma, como abajo
const numDano = (n, x, y, crit, de = null) => {
  const t = now0(), r = (v) => String(Math.round(v * 10) / 10).replace('.', ','), j = de && S.floats.find((f) => f.dano && f.de === de && t - f.start < 240);
  if (j) { j.n += n; j.text = r(j.n); j.start = t - 40; j.until = t + (crit || j.grande ? 910 : 760); j.grande ||= !!crit; return j; }
  for (const f of S.floats) if (f.dano && f.de === de && de) f.until = Math.min(f.until, t + 180); // el número nuevo reemplaza al viejo: no se apilan
  const f = floatText(r(n), x, y, '#ffd84a', !!crit); f.until = t + (crit ? 950 : 800); f.dano = true; f.n = n; f.de = de; return f;
};
function floatText(text, x, y, color, grande = false) { const t = now0(), f = {text, x, y, color, start: t, until: t + (grande ? 1300 : 1100), grande, vx: (Math.random() - 0.5) * 18}; S.floats.push(f); return f; }
// Racha de golpes (como en el calabozo): cada golpe que das suma; se corta si pasan 3 s o si te pegan. Colores por escalón y arcoíris desde x20.
const RACHA_TXT = [[25, '¡DIVINO!'], [20, '¡INHUMANO!'], [16, '¡DESATADO!'], [12, '¡LEYENDA!'], [8, '¡IMPARABLE!'], [5, '¡MASACRE!'], [3, '¡COMBO!']];
const RACHA_COL = [[16, '#6fe0ff'], [12, '#c07ef0'], [8, '#ff5a4a'], [5, '#ffb347'], [0, '#fff3a0']], RACHA_MS = 3000;
function colRacha(n, cx, ancho, t) {
  if (n < 20) return RACHA_COL.find(([k]) => n >= k)[1];
  const g = ctx.createLinearGradient(cx - ancho / 2, 0, cx + ancho / 2, 0);
  for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${(t / 6 + i * 60) % 360},100%,68%)`);
  return g;
}
function sumarRacha(n, t) {
  const r = S.racha; r.n = t - r.t < RACHA_MS ? r.n + n : n; r.t = t; r.pop = t; r.max = Math.max(r.max, r.n);
  const hito = RACHA_TXT.find(([k]) => r.n >= k && r.n - n < k), me = meP();
  if (hito && me) { r.pop = t - 1; shake(3, 200); if (r.n >= 12) sonar('victoria', {vol: 0.4}); }
}
function perderRacha() { const r = S.racha, me = meP(); if (r.n >= 3 && me) floatText('racha perdida', me.x, me.y - 40, '#8f98b5'); r.n = 0; }
function drawRacha(t) { // a la izquierda, debajo de los corazones (no tapa globos de chat)
  const r = S.racha; if (S.mode !== 'game' || r.n < 2 || t - r.t > RACHA_MS) return;
  const u = Math.max(2, Math.round(cv.height / 150)), cx = u * 24, cy = u * 36, e = t - r.pop, pop = e < 180 ? 1 + (1 - e / 180) * 0.6 : 1, quedan = 1 - (t - r.t) / RACHA_MS, hito = RACHA_TXT.find(([k]) => r.n >= k);
  ctx.fillStyle = 'rgba(16,20,26,.55)'; ctx.fillRect(cx - u * 16, cy - u * 11, u * 32, u * 21);
  pixelText(ctx, 'x' + r.n, cx, cy, u * 12 * pop, {fill: colRacha(r.n, cx, u * 12, t), stroke: '#10141a', px: Math.max(1, u * 0.7)});
  if (hito) pixelText(ctx, hito[1], cx, cy + u * 6, u * 4.6, {fill: colRacha(r.n, cx, u * 18, t), stroke: '#10141a', px: Math.max(1, u * 0.45)});
  ctx.fillStyle = '#231f30'; ctx.fillRect(cx - u * 13, cy + u * 8, u * 26, u * 2); ctx.fillStyle = colRacha(r.n, cx, u * 26, t); ctx.fillRect(cx - u * 13 + u * 0.4, cy + u * 8.4, (u * 26 - u * 0.8) * quedan, u * 1.2);
}
// Silueta blanca de un personaje (destello al recibir un golpe); funciona también en iPhone, sin filtros.
let blancoCv = null;
function drawBlanco(c, row, col, x, y, flip, big) {
  const s = 24 * big; if (!blancoCv || blancoCv.width < s) { blancoCv = document.createElement('canvas'); blancoCv.width = blancoCv.height = s; }
  const g = blancoCv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, blancoCv.width, blancoCv.height); g.imageSmoothingEnabled = false;
  drawChar(g, c, row, col, s / 2, s, flip, big); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
  ctx.drawImage(blancoCv, 0, 0, s, s, Math.round(x - s / 2), Math.round(y - s), s, s);
}
function shake(mag, ms) { S.shakeMag = mag; S.shakeUntil = now0() + ms; }

// ---------- gallinas ----------
function addChick(c, fresh = false) {
  const t = now0();
  S.chicks.set(c.id, {id: c.id, x: c.x, y: c.y, tx: c.x, ty: c.y, gold: c.gold, die: t + 240000 - (c.age || 0), next: t + 500, flip: false, moving: false, hopAt: fresh ? t : 0, taps: 0, follow: false});
  if (fresh) { sonar('cloc'); if (c.gold) { toast('¡Salió una gallina dorada!', true); sonar('secreto'); } }
}
function startStampede(seed) {
  let a = seed >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  const list = [];
  for (let i = 0; i < 16; i++) list.push({x: -20 - r() * 160, y: 40 + r() * (mapH(S.map) - 70), speed: 80 + r() * 60, gold: r() < 0.1, ph: r() * 10});
  S.stampede = {start: now0(), list};
  toast('¡Las gallinas también te quieren!', true);
  for (let i = 0; i < 6; i++) setTimeout(() => sonar(i % 2 ? 'cloc' : 'cloc2', {vol: 0.7, rate: 0.9 + Math.random() * 0.3}), i * 260);
}

// ---------- dibujo ----------
const cv = $('world'), pantalla = cv.getContext('2d');
let ctx = pantalla; // mientras se dibuja la Plaza nueva apunta a su lienzo chico
let zoom = 2, camX = 0, camY = 0, snapCamera = true, dpr = 1;
// El tamaño se mide del lienzo mismo (lo que de verdad se ve), no de innerWidth: al girar el celular Safari avisa antes de
// tener el tamaño nuevo. Por eso además se revisa en cada cuadro (medida()) y se vuelve a medir un rato después del giro.
const medida = () => { const r = cv.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1); return [Math.round(r.width * d), Math.round(r.height * d), d]; };
function resize() {
  const [w, h, d] = medida(); if (!w || !h) return;
  dpr = d; cv.width = w; cv.height = h;
  if (scrollX || scrollY) scrollTo(0, 0);
  // sin franjas: la vista nunca es más grande que el mapa
  // cámara cerca: se ven unos 240×170 pixeles del mundo (antes 320×230), siempre con zoom entero
  // en las Tierras la cámara va más cerca: unos 200×135 pixeles del mundo
  // en la Plaza nueva se aleja, para que se vean los edificios y la fuente: más en computador que en celular
  const [vw0, vh0] = MAPS[S.map]?.mundo ? [200, 135] : S.map in NUEVAS ? (matchMedia('(pointer:coarse)').matches ? [270, 195] : [360, 240]) : [240, 170];
  // en el bosque y el huerto se pelea: la misma distancia que en el calabozo. La Plaza, el nido (el pollo salta lejos) y el mercadillo se quedan abiertos
  const pelea = S.map === 'bosque' || S.map === 'huerto' ? Math.max(Math.round(Math.min(cv.width / 320, cv.height / 230)), Math.ceil(cv.width / 384), Math.ceil(cv.height / 224)) : 0;
  zoom = Math.max(1, pelea || Math.round(Math.min(cv.width / vw0, cv.height / vh0)), Math.ceil(cv.width / mapW(S.map)), Math.ceil(cv.height / mapH(S.map)));
  snapCamera = true;
}
const reajustar = () => { resize(); for (const ms of [120, 350, 800]) setTimeout(resize, ms); };
addEventListener('resize', reajustar); addEventListener('orientationchange', reajustar); visualViewport?.addEventListener('resize', reajustar);
document.addEventListener('fullscreenchange', reajustar);
const toWorld = (cx, cy) => [(cx * dpr + Math.round(camX * zoom)) / zoom, (cy * dpr + Math.round(camY * zoom)) / zoom];

function updateCamera(dt, t) {
  const vw = cv.width / zoom, vh = cv.height / zoom, me = meP(), MAP_W = mapW(S.map), MAP_H = mapH(S.map);
  let tx, ty;
  if (S.mode === 'menu') { tx = (MAP_W - vw) / 2 + Math.sin(t / 9000) * Math.max(0, MAP_W - vw) / 2; ty = (MAP_H - vh) / 2; }
  else if (S.mago && S.map === 'plaza') { tx = FOUNTAIN.x - vw / 2; ty = FOUNTAIN.y - 75 - vh / 2; } // la cámara mira al mago mientras grita
  else { tx = (me ? me.x : MAP_W / 2) - vw / 2; ty = (me ? me.y - 12 : MAP_H / 2) - vh / 2; }
  if (S.map === JEFE.map && me && S.mode !== 'menu') ty -= vh * 0.26 * Math.max(0, Math.min(1, (400 - me.y) / 90)); // en el nido deja ver al pollo entero y su trono
  else if (S.map in NUEVAS && me && !(S.mago && S.map === 'plaza') && S.mode !== 'menu') ty -= 46 * Math.max(0, Math.min(1, (270 - me.y) / 70)); // arriba, en la calle, mira hacia los edificios
  // afuera la cámara te sigue igual que en La Plaza: centrada en ti, sin adelantarse
  tx = vw >= MAP_W ? (MAP_W - vw) / 2 : Math.max(0, Math.min(MAP_W - vw, tx));
  ty = vh >= MAP_H ? (MAP_H - vh) / 2 : Math.max(0, Math.min(MAP_H - vh, ty));
  if (snapCamera) { camX = tx; camY = ty; snapCamera = false; }
  else { const k = 1 - Math.exp(-dt * (S.mode === 'menu' ? 1.5 : 6)); camX += (tx - camX) * k; camY += (ty - camY) * k; }
}
const scenePlayers = () => (S.joined ? S.players : S.menuNPC);
function interactables(map) {
  const list = [];
  MAPS[map].objects.forEach(([k, x, y], i) => {
    if (k === 'silla') list.push({kind: 'sit', o: i, x, y: y + 4, label: 'Sentarse', icon: 'banca', rect: [x - 7, y - 16, 14, 16]});
    if (k === 'banca') list.push({kind: 'sit', o: i, x, y: y + 5, label: 'Sentarse', icon: 'banca', rect: [x - 16, y - 22, 32, 22]});
    if (k === 'taburete') list.push({kind: 'sit', o: i, x, y: y + 5, label: 'Sentarse', icon: 'banca', rect: [x - 8, y - 14, 16, 15]});
    if (k === 'columpio') list.push({kind: 'sit', o: i, x, y: y + 6, label: 'Sentarse', icon: 'banca', rect: [x - 16, y - 60, 32, 60]});
    if (k === 'tocon') for (const d of [-23, 24]) list.push({kind: 'sit', o: i, x: x + d, y: y + 5, label: 'Sentarse', icon: 'banca', rect: [x + d - 9, y - 16, 18, 16]});
    if (k === 'tablon') list.push({kind: 'race', x, y: y + 8, label: 'Apostar', icon: 'item_moneda', rect: [x - SPRITES[k][0] / 2, y - SPRITES[k][1], SPRITES[k][0], SPRITES[k][1]]});
    else if (k === 'letrero' && map === EGG_SIGN.map) list.push({kind: 'eggs', x, y: y + 8, label: 'Jugar', icon: 'item_huevo', rect: [x - SPRITES[k][0] / 2, y - SPRITES[k][1], SPRITES[k][0], SPRITES[k][1]]});
    else if (k === 'letrero' && map === CARTEL_RECORDS.map && x === CARTEL_RECORDS.x && y === CARTEL_RECORDS.y) list.push({kind: 'records', x, y: y + 8, label: 'Récords', icon: 'letrero', rect: [x - SPRITES[k][0] / 2, y - SPRITES[k][1], SPRITES[k][0], SPRITES[k][1]]});
    else if (k === 'letrero') list.push({kind: 'read', k, x, y: y + 6, label: 'Leer', icon: 'letrero', rect: [x - SPRITES[k][0] / 2, y - SPRITES[k][1], SPRITES[k][0], SPRITES[k][1]]});
  });
  if (map === PORTAL.map) list.push({kind: 'portal', x: PORTAL.x, y: PORTAL.y + 10, label: 'Entrar', icon: 'flecha', rect: [PORTAL.x - 18, PORTAL.y - 46, 36, 48]});
  if (map === SWORD.map) list.push({kind: 'pull', x: SWORD.x, y: SWORD.y + 8, label: 'Tirar', icon: 'item_espada', rect: [SWORD.x - 12, SWORD.y - 24, 24, 24]});
  if (map === CASAS_DOOR.map) { const d = CASAS_DOOR; list.push({kind: 'casas', x: d.x + d.w / 2, y: d.y + d.h + 18, label: 'Casas', icon: 'casita', rect: [d.x, d.y - 16, d.w, d.h + 22]}); }
  if (map === BOARD.map) { list.push({kind: 'race', x: BOARD.x, y: BOARD.y + 4, label: 'Apostar', icon: 'item_moneda', rect: [BOARD.x - 46, BOARD.y - 94, 92, 90]}, {kind: 'records', x: 62, y: 524, label: 'Récords', icon: 'letrero', rect: [30, 456, 64, 60], patio: 1}, {kind: 'patio', x: 262, y: 530, label: 'Practicar', icon: 'item_espada', rect: [234, 482, 56, 46]}); }
  if (map === 'plaza') for (const v of PERDIDOS) if ((S.vec || []).includes(v.id)) list.push({kind: 'puesto', v, x: v.x, y: PUESTO_Y + 12, label: 'Hablar', icon: 'chat', rect: [v.x - 32, PUESTO_Y - 70, 64, 74]});
  if (map === EGG_SIGN.map) list.push({kind: 'eggs', x: EGG_SIGN.x, y: EGG_SIGN.y + 6, label: 'Jugar', icon: 'item_huevo', rect: [EGG_SIGN.x - 13, EGG_SIGN.y - 31, 26, 32]});
  if (map === 'bosque') list.push(lugarFogon(), ...lugaresBosque(S.bos));
  if (map === JEFE.map) list.push(...lugaresNido(S, esDeNoche()));
  if (map === 'mercadillo') list.push(...lugaresFeria(S.fe, esDeNoche()));
  if (map === 'huerto') list.push(...lugaresHorno());
  if (map === 'huerto') list.push(...lugaresParcela(S.hu, performance.now()));
  if (map === 'bosque') list.push({kind: 'records', x: RECORDS_BOSQUE.x, y: RECORDS_BOSQUE.y + 6, label: 'Récords', icon: 'letrero', rect: [RECORDS_BOSQUE.x - 24, RECORDS_BOSQUE.y - 52, 48, 52]});
  for (const a of ATAJOS) if (a.map === map) list.push({kind: 'atajo', k: a.k, x: a.x, y: a.y, label: a.k === 'resbalin' ? 'Bajar' : a.map === 'huerto' ? 'Entrar' : 'Saltar', icon: 'flecha', rect: a.k === 'hongo' ? [670, 214, 48, 42] : a.k === 'resbalin' ? [10, 172, 28, 84] : a.k === 'tunel' ? [2, 236, 52, 50] : a.k === 'bodega' ? [348, 464, 56, 32] : [a.x - 22, a.y - 46, 44, 42]});
  if (map === 'fragua') list.push({kind: 'pescar', x: PESCAR.x, y: PESCAR.y + 2, label: 'Pescar', icon: 'item_estrella', rect: [PESCAR.x - 12, PESCAR.y - 26, 24, 30]});
  if (map === 'fragua') list.push({kind: 'pescadera', x: PESCADERA.x - 34, y: PESCADERA.y - 2, label: 'Pescadera', icon: 'item_estrella', rect: [PESCADERA.x - 30, PESCADERA.y - 56, 60, 56]});
  if (map === HERRERO.map) list.push({kind: 'herrero', x: HERRERO.x - 2, y: HERRERO.y + 10, label: 'Herrero', icon: 'item_espada', rect: [HERRERO.x - 28, HERRERO.y - 30, 48, 34]});
  if (map === TABLON_JEFE.map) list.push({kind: 'semana', x: TABLON_JEFE.x, y: TABLON_JEFE.y + 8, label: 'Ver', icon: 'letrero', rect: [TABLON_JEFE.x - 42, TABLON_JEFE.y - 87, 84, 88]});
  if (map === OBRA.map) list.push({kind: 'obra', x: OBRA.x, y: OBRA.y + 8, label: 'Mejorar', icon: 'item_moneda', rect: [OBRA.x - 24, OBRA.y - 47, 48, 48]});
  if (map === BARRIO) { for (const v of VECINOS) list.push({kind: 'vecino', v, x: v.x, y: v.y + 8, label: 'Hablar', icon: 'chat', rect: [v.x - 10, v.y - 24, 20, 26]}); list.push({kind: 'merc', x: MERCADER.x + 10, y: MERCADER.y + 6, label: 'Comprar', icon: 'item_moneda', rect: [OLLA.x - 46, OLLA.y - 92, 94, 106]}); }
  if (MAPS[map].mundo) list.push(...TZ.lugares(S.tz?.leidos, S.tz?.obel, S.tz?.cofT, S.tz?.secT));
  if (MAPS[map].mundo) list.push(...RM.lugares()); // Remache y las hojas de su plano
  if (map === FOUNTAIN.map) for (const [x, y] of [[0, 10], [-46, -8], [46, -8], [-66, -32], [66, -32]]) list.push({kind: 'wish', x: FOUNTAIN.x + x, y: FOUNTAIN.y + y, label: 'Deseo', icon: 'item_moneda', rect: x ? [0, 0, 0, 0] : [FOUNTAIN.x - 54, FOUNTAIN.y - 110, 108, 110]});
  return list;
}
function imgArma(k) { const m = TEMPLATES[k]?.propia && frManoPropia(k), o = G.objMap?.[TEMPLATES[k]?.icon]; return m ? {img: MANO_ARMAS, fr: m, mano: 1} : o ? {img: G.obj, fr: o} : null; }
function esDeNoche() { return DEMO ? nightLevel(skyCache.h ?? 12) > 0.6 : abreNoche(Date.now()); }
const PA = crearParcela({S, plata: (...a) => plata(...a), send: (m) => { flushMove(now0(), true); send(m); }, toast: (...a) => toast(...a), sonar, trozos, floatText, addFx, meP, ahora: now0, pixelText, globo, drawIcon, dibujoDe,
  rehacer: () => { INTER.huerto = interactables('huerto'); lastAct = ''; }, abrirHoja: () => openSheet('siembra'), cerrarHoja: () => closeSheets(),
  armaImg: imgArma});
const STNOM = {fue: 'Fuerza', agi: 'Agilidad', int: 'Intelecto', agu: 'Aguante', cri: 'Crítico', vel: 'Velocidad', def: 'Defensa', dcr: 'Daño crítico'};
const LUZ_PUESTO = {};
const PF = crearFeria({S, $, T: TEMPLATES, plata: (...a) => plata(...a), STNOM, send: (m) => { flushMove(now0(), true); send(m); }, toast: (...a) => toast(...a), sonar, trozos, floatText, addFx, meP, ahora: now0, pixelText, globo, drawIcon, dibujoDe, drawFrame, charCanvas, noche: () => esDeNoche(),
  rehacer: () => { INTER.mercadillo = interactables('mercadillo'); lastAct = ''; }, abrirHoja: () => openSheet('feria'), luz: (n, si) => { const e = ESC.mercadillo, k = 'puesto' + n; if (e) { if (si) e.json.luces[k] = LUZ_PUESTO[k]; else delete e.json.luces[k]; } }, iconoDe: (k) => { const o = G.objMap?.[TEMPLATES[k]?.icon]; return o && {img: G.obj, fr: o}; }});
const CO = crearCocina({S, $, T: TEMPLATES, send: (m) => { flushMove(now0(), true); send(m); }, toast: (...a) => toast(...a), sonar, trozos, floatText, addFx, meP, ahora: now0, dibujoDe, abrirHoja: () => openSheet('cocina')});
const FG = crearFogonPlaza({S, send: (m) => send(m), sonar, meP, drawChar, look: () => meP()?.look?.c}), {x: FG_X, y: FG_Y} = lugarFogon.sitio;
const NR = crearNido({S, send: (m) => { flushMove(now0(), true); send(m); }, toast: (...a) => toast(...a), sonar, trozos, floatText, shake, meP, pixelText, noche: () => esDeNoche(), nombreDe: (k) => TEMPLATES[k]?.name || k, escena: () => ESC[JEFE.map], rehacer: () => { INTER[JEFE.map] = interactables(JEFE.map); lastAct = ''; }});
const BR = crearRastros({S, $, send: (m) => { flushMove(now0(), true); send(m); }, toast: (...a) => toast(...a), sonar, trozos, floatText, meP, pixelText, rehacer: () => { INTER.bosque = interactables('bosque'); lastAct = ''; }, abrirHoja: () => openSheet('rastros'), escena: () => ESC.bosque});
const INTER = {}; for (const m of Object.keys(MAPS)) INTER[m] = interactables(m);
// ---------- agarrar cosas del suelo ----------
const AGARRE = 24; // hasta dónde alcanza la mano (el servidor acepta 26)
// ¿Entra en la mochila? Una casilla libre, o un montón de lo mismo que todavía no se llena.
function cabe(k) {
  const tpl = tplOf(k), pila = TEMPLATES[tpl]?.stack || 1;
  return S.bagUsed < BAG_SIZE || (pila > 1 && S.bag.some((b) => b.tpl === tpl && b.lugar === 'mochila' && (b.n || 1) < pila));
}
const enSuelo = (it, t) => it.k !== 'moneda' && !it.asked && (!it.de || t - it.t0 > 700);
// Lo que agarrarías ahora: lo más cercano que quepa. Con una bestia encima o una veta a medio picar, el botón sigue pegando.
function aMano(p) {
  if (bestiaCerca(p, 60)) return null;
  const c = S.apunta && S.cosas.get(S.apunta); if (c && c.hp < c.max) return null;
  const t = now0(); let best = null, bd = AGARRE - 2;
  for (const it of S.items.values()) { if (!enSuelo(it, t)) continue; const d = Math.hypot(it.x - p.x, it.y - p.y); if (d < bd && cabe(it.k)) { bd = d; best = it; } }
  return best;
}
// Se agacha, lo toma y lo levanta. Con el botón van también las demás iguales que tenga al alcance; tocando una, solo esa.
function agarrar(it, sola = false) {
  const me = meP(), t = now0(); if (!me || S.mode !== 'game') return;
  if (!cabe(it.k)) { it.no = t; sonar('error'); toast('Tu mochila está llena.'); return; }
  const l = sola ? [it] : [it, ...[...S.items.values()].filter((o) => o !== it && o.k === it.k && enSuelo(o, t) && Math.hypot(o.x - me.x, o.y - me.y) < AGARRE)];
  S.path = null; me.sit = false; me.dance = 0; me.agarraT = t; if (Math.abs(it.x - me.x) > 1) me.flip = it.x < me.x; flushMove(t, true);
  l.forEach((o, i) => { o.asked = true; setTimeout(() => { if (S.items.has(o.id)) send({t: 'take', id: o.id}); }, 90 + i * 80); setTimeout(() => { o.asked = false; }, 1500 + i * 80); });
}
// el objeto va del suelo a las manos en alto, se luce un momento y baja a la mochila
function drawAgarra(f, t) {
  const p = S.players.get(f.id); if (!p) return;
  const e = t - f.start, arriba = p.y - 19; let x = p.x, y = arriba;
  if (e < 170) { const k = e / 170; x = f.x + (p.x - f.x) * k; y = f.y + (arriba - f.y) * k - Math.sin(k * Math.PI) * 7; }
  else if (e > 470) { const k = Math.min(1, (e - 470) / 150); y = arriba + 15 * k * k; ctx.globalAlpha = 1 - k; }
  drawFrame(ctx, 'item_' + f.k, Math.round(x - 8), Math.round(y - 16)); ctx.globalAlpha = 1;
}
function marcaAgarrar(it, t) { // cuatro esquinitas alrededor de lo que vas a tomar
  const b = Math.round(Math.sin(t / 160)), x = Math.round(it.x), y = Math.round(it.y) - 9, r = 10 + b;
  for (const [o, col] of [[1, '#1d1724'], [0, '#fff3c8']]) { ctx.fillStyle = col; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.fillRect(x + sx * r - (sx > 0 ? 3 : 0), y + sy * r + o, 3, 1); ctx.fillRect(x + sx * r - (sx > 0 ? 1 : 0), y + sy * r - (sy > 0 ? 2 : 0) + o, 1, 3); } }
}
function nearInteract(p) {
  let best = null, bd = 24;
  for (const it of INTER[S.map]) { const d = Math.hypot(it.x - p.x, it.y - p.y); if (d < bd) { bd = d; best = it; } }
  if (!best) { const s = aMano(p); if (s) return {kind: 'agarrar', s, x: s.x, y: s.y, label: 'Agarrar', icon: 'item_' + s.k}; }
  if (!best) for (const a of S.animales) { if (a.vuela) continue; const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < 20 && d < bd) { bd = d; best = {kind: 'mascota', a, x: a.x, y: a.y, label: 'Acariciar', icon: 'amor'}; } }
  return best;
}

// ---------- la Plaza nueva ----------
const ESC = {}, NUEVAS = {plaza: '', bosque: 'bosque/', huerto: 'huerto/', mercadillo: 'mercadillo/', nido: 'nido/'}; // escenas cargadas y los mapas que ya usan el dibujo nuevo
function cargarEscena(m, n = 0) {
  Escena.carga('./plaza/nueva/' + NUEVAS[m]).then((e) => { e.per = G.atlas; e.perJ = G.A; e.silPer = e.silueta(G.atlas); e.abiertos.clear(); if (m === BARRIO) for (let i = 0; i < 5; i++) { LUZ_PUESTO['puesto' + i] = e.json.luces['puesto' + i]; delete e.json.luces['puesto' + i]; } ESC[m] = e; if (m === BARRIO && S.fe) PF.poner(S.fe); if (m === 'plaza') ponerPuestos(); }) // los puestos esperan cerrados a sus vecinos
    .catch(() => { if (n < 5) setTimeout(() => cargarEscena(m, n + 1), 2000 * 2 ** n); else toast('No cargó el dibujo de este lugar. Revisa tu conexión.'); });
}
// el cuadro del personaje que hace sombra en el piso
const sombraDe = (p, t) => (t < p.giantUntil || p.ko || p.mont || p.salto ? null : {c: p.look?.c ?? 22, m: p.flip, fila: p.moving ? 1 : p.sit ? 4 : 0, col: p.moving ? Math.floor(t / 100) % 4 : p.sit ? Math.floor(t / 700) % 2 : Math.floor(t / 125) % 8});
// Palomas de la explanada: picotean por ahí y se alzan cuando alguien pasa corriendo cerca.
const PALOMAS = [[300, 330], [312, 336], [292, 342], [420, 300], [432, 306], [520, 330], [530, 338], [250, 300]].map(([x, y], i) => ({x, y, i, v: 0}));
function palomas(t) {
  const gente = [...scenePlayers().values()].filter((p) => p.moving);
  return PALOMAS.map((b) => {
    if (!b.v && gente.some((p) => Math.abs(p.x - b.x) < 24 && Math.abs(p.y - b.y) < 16)) { b.v = t + b.i * 37; b.d = b.i % 2 ? 1 : -1; }
    const e = b.v ? t - b.v : -1; if (e > 14000) b.v = 0;
    if (e < 0) return [b.x, b.y, Math.sin(t / 770 + b.i * 2) > 0.2 && Math.floor(t / 200) % 2 ? 1 : 0, b.i % 2, 0, b.y];
    const k = e < 1500 ? e / 1500 : e > 12500 ? Math.max(0, (14000 - e) / 1500) : 1; if (k === 1) return [-50, -50, 0, 0, 0, 0];
    return [Math.round(b.x + b.d * k * 90), b.y, 2 + Math.floor(t / 70 + b.i) % 4, b.d > 0 ? 0 : 1, -Math.round(k * k * 130 + k * 14), b.y + 60];
  });
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#1d2235'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (!G.A) return;
  let sx = 0, sy = 0;
  if (t < S.shakeUntil) { sx = (Math.random() - 0.5) * S.shakeMag * 2; sy = (Math.random() - 0.5) * S.shakeMag * 2; }
  const ox = -Math.round((camX + sx) * zoom), oy = -Math.round((camY + sy) * zoom);
  ctx.setTransform(zoom, 0, 0, zoom, ox, oy);
  const MAP_W = mapW(S.map), MAP_H = mapH(S.map), vista = [camX - 8, camY - 8, cv.width / zoom + 16, cv.height / zoom + 16], grande = !!MAPS[S.map].mundo, esc = ESC[S.map];
  TZ.yo.me = S.map === 'tierras' ? meP() : null; TZ.yo.sombras = S.sombras;
  const enVista = (x, y, m = 40) => x > vista[0] - m && x < vista[0] + vista[2] + m && y > vista[1] - m && y < vista[1] + vista[3] + m + 30;
  if (grande) { const gx = Math.max(0, Math.floor(vista[0])), gy = Math.max(0, Math.floor(vista[1])), gw = Math.min(MAP_W - gx, Math.ceil(vista[2])), gh = Math.min(MAP_H - gy, Math.ceil(vista[3])); if (gw > 0 && gh > 0) { if (G.ground[S.map]) ctx.drawImage(G.ground[S.map], gx, gy, gw, gh, gx, gy, gw, gh); else { ctx.fillStyle = '#4f8a3c'; ctx.fillRect(gx, gy, gw, gh); } } }
  else if (G.ground[S.map] && !(S.map in NUEVAS)) ctx.drawImage(G.ground[S.map], 0, 0);
  if (S.map === 'fragua') FR.suelo(ctx, t); // el agua del estanque y los espíritus que nadan
  if (S.map === 'tierras') { RM.pedirEstado(); RM.suelo(ctx, t, enVista(1485, 2250, 120)); } // el piso del taller de Remache, su cable y las hojas del plano
  if (grande) { drawPorton(t); TZ.dibujarNiebla(ctx, vista, t); TZ.dibujarAura(ctx, meP(), t, S.tz.bend); ambienteTierras(t); if (!Audio.callado) { Audio.callar(true); S.tz.mudo = true; } } // afuera no hay música: solo el ambiente
  else { ambienteZona(Audio, 0); pistaBioma(null); if (S.tz.musLuna) musicaLuna(false); if (S.tz.mudo) { S.tz.mudo = false; Audio.callar(false); } }
  const piso = () => {
  // salidas: flechas que laten (sin nombres)
  if (S.mode === 'game') for (const e of MAPS[S.map].exits) {
    const left = e.x < MAP_W / 2, cy = e.y + e.h / 2 - 3;
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t / 250);
    if (e.w > e.h) { // salida de arriba o de abajo: flechas que suben o bajan
      const up = e.y < MAP_H / 2, x = Math.round(e.x + e.w / 2 - 3.5);
      for (let i = 0; i < 2; i++) { const off = i * 6 + ((t / 120) % 4), y = Math.round(up ? e.y + e.h + 12 - off : e.y - 6 + off); ctx.save(); ctx.translate(up ? x : x + 7, y); ctx.rotate(up ? -Math.PI / 2 : Math.PI / 2); drawIcon(ctx, 'flecha', 0, 0, 1); ctx.restore(); }
      ctx.globalAlpha = 1; continue;
    }
    for (let i = 0; i < 2; i++) {
      const off = i * 6 + ((t / 120) % 4), x = left ? e.x + 12 - off : e.x + e.w - 17 + off;
      ctx.save(); if (left) { ctx.translate(x + 5, 0); ctx.scale(-1, 1); drawIcon(ctx, 'flecha', 0, cy, 1); } else drawIcon(ctx, 'flecha', x, cy, 1); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  if (S.mode === 'game' && S.map === CASAS_DOOR.map) { // camino a las casas: flechas que suben
    const d = CASAS_DOOR, x = Math.round(d.x + d.w / 2 - 3.5);
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t / 250);
    for (let i = 0; i < 2; i++) { const y = Math.round(d.y + d.h + 12 - i * 6 - ((t / 120) % 4)); ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); drawIcon(ctx, 'flecha', 0, 0, 1); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  if (S.map === 'plaza') drawDrops(t, true);
  if (S.map === PORTAL.map && !sonidosAbajo.pre && precargarCalabozo(Audio)) sonidosAbajo.pre = 1; // en el bosque ya se decodifican los sonidos del calabozo
  if (S.map === 'huerto') drawEggs(t, true);
  if (S.jefe && S.map === JEFE.map) PO.suelo(ctx, S.jefe, t);
  drawOndas(t); SK.dibujarSuelo(ctx, t, (x) => x, (y) => y, 1);
  for (const o of PE.deSuelo()) if (o.y < -1e6) o.d(ctx); // las rajas del martillo van pegadas al suelo
  for (const f of S.fx) if (f.suelo && t < f.until) drawFx(f, t); // lo que queda pegado al suelo va debajo de todos
  };
  if (!esc) piso();
  // si algo de la escena falla en un cuadro, la luz y la lluvia se dibujan igual (si no, se ve un destello de día)
  try {
  // todo lo que tiene profundidad, ordenado por los pies
  const list = [];
  if (!(S.map in NUEVAS)) for (const [k, x, y] of MAPS[S.map].objects) { const s = SPRITES[k]; if ((s[2] || s[3]) && (!grande || enVista(x, y, s[1] > 100 ? 150 : 60))) list.push({y, k, x}); } // lo muy alto (la torre) se asoma desde más abajo
  if (grande) { TZ.objetosTierras(list, vista, t, ctx, S.tz); TZ.dibujarCuerpos(ctx, t, list); }
  for (const it of S.items.values()) list.push({y: it.y, it});
  if (S.map === HERRERO.map) list.push({y: HERRERO.y, herrero: 1});
  if (S.map === 'fragua') FR.objetos(list, t);
  // sentado: se dibuja delante de la banca (el asiento queda un poco más arriba que la base de la banca)
  for (const p of scenePlayers().values()) list.push({y: p.ko && t >= p.ko.start ? p.ko.y0 : p.y + (p.sit ? 12 : 0), p});
  MASC.ponerMascotas(list, scenePlayers(), () => ctx, t);
  for (const c of S.chicks.values()) list.push({y: c.y, c});
  for (const m of S.sombras.values()) if (!grande || enVista(m.x, m.y)) list.push({y: m.y, sm: m});
  for (const c of S.cosas.values()) if (!grande || enVista(c.x, c.y)) list.push({y: c.y, cs: c});
  if (S.map === 'tierras' && S.tz.caida && t > S.tz.caida.t) list.push({y: S.tz.caida.y - 1, fn: () => drawCaida(t)});
  if (S.jefe && S.map === JEFE.map && !polloDuerme(t)) list.push({y: S.jefe.y, jefe: 1});
  for (const a of S.animales) list.push({y: a.y, an: a});
  if (S.map === 'plaza' && esc) for (const v of PERDIDOS) if (esc.abiertos.has(v.id)) list.push({y: PUESTO_Y + 0.4, x: v.x, fn: () => drawPuestero(v, t), tapa: (c) => drawPuestero(v, t, c)});
  if (S.map === 'bosque' && esc) list.push({y: FG_Y - 0.4, x: FG_X, fn: () => FG.dibujar(ctx, t), tapa: (c) => FG.dibujar(c, t)});
  if (S.map === 'huerto' && esc) list.push({y: ESPANTA.y + 0.4, x: ESPANTA.x, fn: () => PA.armaEspanta(ctx, t)});
  if (S.map === BARRIO && esc) list.push(...PF.gente(() => ctx));
  if (S.map === BARRIO && S.mode === 'game') { for (const v of VECINOS) list.push({y: v.y, ve: v}); list.push({y: MERCADER.y, merc: 1}); }
  if (S.mode === 'game') for (const o of PE.deSuelo()) if (o.y > -1e6) list.push({y: o.y, fn: () => o.d(ctx)}); // losas, barriles, púas de hielo
  const pintar = (o) => {
    if (o.herrero) drawHerrero(t);
    else if (o.p) { const mece = o.p.sit && esc && S.map === 'bosque' && Math.abs(o.p.x - 492) < 3 ? [0, 2, 3, 2, 3][esc.cuadroDe('columpio', 492, 226, t)] : 0; if (mece) { ctx.save(); ctx.translate(0, -mece); } drawPlayer(o.p, t); if (mece) ctx.restore(); if (S.map === 'fragua') FR.cana(ctx, o.p, t); if (o.p.mano) FR.mano(ctx, o.p, t); }
    else if (o.c) drawChick(o.c, t);
    else if (o.sm) { const m = o.sm, sube = m.enMano || m.alz ? m.alz || 0 : 0, vuela = m.enMano && m.giraT && t - m.giraT < 60; if (sube || vuela) { ctx.save(); ctx.translate(m.x, m.y - 9 - sube); if (vuela) ctx.rotate(t / 60); ctx.translate(-m.x, 9 - m.y); } drawSombra(m, t); if (sube || vuela) ctx.restore(); if (o.sm.zz) TZ.dibujarSueno(ctx, o.sm, t); }
    else if (o.cs) drawCosa(o.cs, t);
    else if (o.jefe) PO.dibujar(ctx, S.jefe, t);
    else if (o.an) drawAnimal(o.an, t);
    else if (o.ve) drawVecino(o.ve, t);
    else if (o.merc) drawMercader(t);
    else if (o.fn) o.fn();
    else if (o.it) { drawItem(o.it, t); if (S.aMano === o.it.id && S.mode === 'game') marcaAgarrar(o.it, t); }
    else drawObject(o, t);
  };
  if (!esc) { list.sort((a, b) => a.y - b.y); list.forEach(pintar); }
  const encima = () => {
  if (S.map === 'tierras' && enVista(1485, 2240, 120)) RM.luces(ctx, t); // la guirnalda del taller de Remache
  // gallinas en estampida
  if (S.stampede) {
    const el = (t - S.stampede.start) / 1000; let alive = false;
    for (const c of S.stampede.list) {
      const x = c.x + c.speed * el; if (x < MAP_W + 20) alive = true;
      drawFrame(ctx, (c.gold ? 'gallinaOro' : 'gallina') + (2 + Math.floor(t / 90 + c.ph) % 4), x - 8, c.y - 16 - Math.abs(Math.sin(t / 90 + c.ph)) * 3, true);
    }
    if (!alive) S.stampede = null;
  }
  if (S.map === SWORD.map && !S.sword.empty) {
    const {x, y} = SWORD;
    if (S.sword.pulls > 0 && t - S.sword.at < 30000) for (let i = 0; i < 8; i++) { ctx.fillStyle = '#2a1c28'; ctx.fillRect(x - 12 + i * 3, y - 58, 3, 3); ctx.fillStyle = i < S.sword.pulls ? '#f7c548' : '#5a4a5a'; ctx.fillRect(x - 11 + i * 3, y - 57, 1, 1); }
    if (Math.floor(t / 1800) % 3 === 0) drawFrame(ctx, 'chispa' + Math.floor((t % 1800) / 1800 * 16), x - 12, y - 52);
  }
  if (S.map === 'plaza') { drawDrops(t, false); drawMago(t); }
  if (S.map === 'bosque') FG.encima(ctx, t);
  if (S.map === 'huerto') drawEggs(t, false);
  // proyectiles en arco
  S.proj = S.proj.filter((p) => t < p.end);
  for (const p of S.proj) {
    const k = Math.min(1, (t - p.start) / (p.end - p.start)), h = p.soft ? 10 : 26 + Math.hypot(p.x - p.x0, p.y - p.y0) * 0.15;
    const x = p.x0 + (p.x - p.x0) * k, y = p.y0 + (p.y - p.y0) * k - Math.sin(k * Math.PI) * h;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(Math.round(p.x0 + (p.x - p.x0) * k) - 3, Math.round(p.y0 + 14 + (p.y - p.y0) * k), 6, 2);
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(p.soft ? 0 : Math.round(k * 8) * Math.PI / 4); drawFrame(ctx, 'item_' + p.k, -8, -8); ctx.restore();
  }
  // ambiente: motas junto al portal y luciérnagas en el bosque de noche
  cargarPv();
  if (S.map === PORTAL.map) dibujarPv(ctx, 'motas', PORTAL.x, PORTAL.y - 18, t, {loop: true, alpha: 0.8});
  if (S.map === 'tierras') TZ.aireTierras(ctx, vista, t);
  if (S.map === 'tierras') TZ.guiaFragmento(ctx, meP(), S.tz.leidos, t);
  if (S.map === 'tierras') { const nl = nightLevel(skyCache.h); if (nl > 0.2) for (const [fx2, fy2, d] of TZ.lucesBosque(vista)) dibujarPv(ctx, 'luciernagas', fx2, fy2, t + d, {loop: true, alpha: Math.min(1, nl * 1.4)}); }
  // efectos
  S.fx = S.fx.filter((f) => t < f.until);
  for (const f of S.fx) if (!f.suelo) drawFx(f, t);
  dibujarBrillos(ctx, t);
  drawTrozos(t, Math.min(0.05, (t - (S.trozosT || t)) / 1000)); S.trozosT = t;
  if (esc) drawSky(t, true);
  };
  if (!esc) encima();
  else {
    if (t - skyCache.at > 20000 || skyCache.at === 0) skyCache = {at: t, h: chileHour(), w: weatherNow()};
    const vx = Math.floor(camX + sx), vy = Math.floor(camY + sy), yo = S.mode === 'game' ? meP() : null, corre = S.race?.phase === 'run';
    // todo se arma en un lienzo de 2 px por píxel del mundo y se agranda una sola vez: en un celular son 9 veces menos píxeles que pintar
    const ew = Math.ceil(cv.width / zoom) + 1, eh2 = Math.ceil(cv.height / zoom) + 1, k = Math.min(2, zoom), lz = ESC.lienzo ||= document.createElement('canvas');
    if (lz.width !== ew * k || lz.height !== eh2 * k) { lz.width = ew * k; lz.height = eh2 * k; }
    ctx = lz.getContext('2d'); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = false;
    const eh = t - (S.hongoT || -1e9);
    esc.dibuja(ctx, {juego: 1, w: ew, h: eh2, vx, vy, t, hora: skyCache.h, lluvia: skyCache.w === 'lluvia', piso, encima, yo: yo && !yo.ko ? yo : null,
      duerme: nightLevel(skyCache.h) > 0.9 && !S.race, sin: S.map === 'huerto' ? (S.eg ? [...DE_MUESTRA, 'huevo0', 'huevo1', 'huevo2'] : DE_MUESTRA) : S.map === BARRIO ? (S.pueblo.nivel < 3 ? ['barcoListo', ...PUESTOS_MUESTRA] : PUESTOS_MUESTRA) : S.map === 'bosque' ? RASTROS_MUESTRA : S.map === JEFE.map ? NIDO_MUESTRA : null, cuadro: {letreroObra: S.pueblo.nivel, partida: corre ? 1 : 0, espada: S.sword.empty ? 1 : 0, sotano: t - (S.bodegaT || -1e9) < 1500 ? 1 : 0, hongoSalto: eh < 90 ? 1 : eh < 260 ? 2 : 0, ...(S.map === 'plaza' ? cuadroPatio(t) : S.map === JEFE.map ? NR.cuadro(t) : null)}, extra: S.map === JEFE.map ? NR.extra(t) : S.map === 'bosque' ? BR.extra(t) : S.map === 'huerto' ? PA.extra(t, nightLevel(skyCache.h) > 0.6) : S.map === 'plaza' ? gallinasPista(t) : S.map === BARRIO ? PF.extra().concat(S.pueblo.nivel < 3 ? [['barco', BARCO.x, BARCO.y, {f: S.pueblo.nivel}], ['grua', ...BARCO.grua, {}]] : []) : null, palomas: S.map === 'plaza' ? palomas(t) : null, mueve: t - S.sword.shakeAt < 200 ? {espada: Math.round(Math.sin(t / 15))} : null,
      gente: list.map((o) => ({fn: () => pintar(o), x: o.p ? o.p.x : o.x || 0, y: o.p ? o.p.y : o.y, z: o.y, tapa: o.tapa, som: o.p ? sombraDe(o.p, t) : null})),
      brillos: (glow) => {
        for (const p of scenePlayers().values()) { glow(p.x, p.y - 8, 26, '120,105,80', 0.5); if (p.mano && !p.ko) FR.luzMano(glow, p, 1); if (TEMPLATES[p.weapon?.k]?.tiro != null && !p.ko) glow(p.x + (p.flip ? -8 : 8), p.y - 8, 30, '165,150,110', 0.6); }
        SK.luces(glow, t, 1, [...S.balas.values()].filter((b) => SK.esTiro(b.fam)).map((b) => [...posBalaCliente(b, t).slice(0, 2), b.fam, b.q]));
      }});
    ctx = pantalla; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lz, ox + vx * zoom, oy + vy * zoom, ew * zoom, eh2 * zoom); ctx.setTransform(zoom, 0, 0, zoom, ox, oy);
  }
  } catch (err) { ctx = pantalla; ctx.setTransform(zoom, 0, 0, zoom, ox, oy); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (!render.fallo) { render.fallo = 1; console.error('escena', err); } }
  if (!esc) drawSky(t);
  if (S.map === 'fragua') FR.luz(ctx, t, nightLevel(skyCache.h));
  if (S.map === 'tierras') { TZ.pajaros(ctx, vista, Date.now(), nightLevel(skyCache.h)); TZ.fugaces(ctx, vista, t, nightLevel(skyCache.h)); TZ.dibujarAnimas(ctx, vista, Date.now(), nightLevel(skyCache.h)); TZ.polillas(ctx, vista, t, nightLevel(skyCache.h), LAMPS.tierras); }
  // mira para lanzar
  if (S.aim !== null && meP()) {
    const me = meP(), [tx, ty] = aimTarget(), r = TEMPLATES[S.inv[S.aim]]?.r || 26, live = !S.aimTouch || S.aimHold !== null || S.slotDrag?.on;
    // zona donde explota (anillo de puntos) y el arco del lanzamiento
    ctx.fillStyle = live ? 'rgba(224,70,79,.25)' : 'rgba(255,248,230,.18)'; ctx.beginPath(); ctx.ellipse(tx, ty, r, r * 0.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = live ? '#e0464f' : '#fff8e6';
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + t / 900; if (i % 2) ctx.fillRect(Math.round(tx + Math.cos(a) * r), Math.round(ty + Math.sin(a) * r * 0.5), 1, 1); }
    ctx.fillStyle = '#fff8e6';
    for (let i = 1; i < 10; i++) { const q = i / 10; ctx.fillRect(Math.round(me.x + (tx - me.x) * q), Math.round(me.y - 14 + (ty - me.y + 14) * q - Math.sin(q * Math.PI) * 30), 2, 2); }
    drawFrame(ctx, 'item_' + S.inv[S.aim], tx - 8, ty - 12 - Math.abs(Math.sin(t / 200)) * 3);
  }
  // pantalla: nombres, vida, globos, textos flotantes
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const SX = (x) => ox + x * zoom, SY = (y) => oy + y * zoom;
  drawCombate(t, SX, SY);
  if (S.mode !== 'menu') drawTags(t, SX, SY); // con el menú encima, los nombres y globos solo ensucian
  drawNpcTags(t, SX, SY);
  if (S.map === JEFE.map) NR.encima(ctx, t, SX, SY, zoom, dpr);
  if (S.map === 'bosque') BR.encima(ctx, t, SX, SY, zoom, dpr);
  if (S.map === BARRIO) PF.encima(ctx, t, SX, SY, zoom, dpr);
  if (S.map === 'huerto') PA.encima(ctx, t, SX, SY, zoom, dpr);
  if (S.map === 'plaza') { ctx.setTransform(zoom, 0, 0, zoom, ox, oy); if (S.jefeVivo && S.mode === 'game') PO.aviso(ctx, t); ctx.setTransform(1, 0, 0, 1, 0, 0); } // encima de la luz de la noche, para que se lea
  drawShout(t, SX, SY);
  if (S.mode === 'game') { drawEvBanner(t); drawRace(t); }
  S.floats = S.floats.filter((f) => t < f.until);
  for (const f of S.mode === 'menu' ? [] : S.floats) {
    const k = (t - f.start) / (f.until - f.start);
    if (f.susurro) { // palabras sueltas de la pradera: aparecen y se van, bajitas
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.6; const tam = Math.min(zoom * 5.5, cv.height * 0.03);
      pixelText(ctx, f.text, SX(f.x + Math.sin(k * 3 + f.vx) * 4), SY(f.y - 10 * k), tam, {fill: '#dce8ff', stroke: 'rgba(16,20,26,.55)', px: Math.max(1, tam / 14)});
      ctx.globalAlpha = 1; continue;
    }
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    const pop = k < 0.1 ? 1 + (1 - k / 0.1) * (f.dano ? (f.grande ? 0.8 : 0.45) : f.grande ? 0.35 : 0.2) : 1;
    // tamaño con tope según la pantalla: un crítico se nota, pero nunca tapa medio juego
    const tam = Math.min(zoom * (f.dano ? (f.grande ? 11 : 8) : f.grande ? 9 : 7), cv.height * (f.dano ? (f.grande ? 0.062 : 0.045) : f.grande ? 0.055 : 0.04)) * pop;
    if (f.dano) dibujarNumero(ctx, pixelText, {txt: f.text, x: SX(f.x + (f.vx || 0) * Math.min(k, 0.3)), y: SY(f.y - 16 * (1 - (1 - k) ** 2)), size: tam, crit: f.grande});
    else pixelText(ctx, f.text, SX(f.x + (f.vx || 0) * Math.min(k, 0.3)), SY(f.y - 16 * (1 - (1 - k) ** 2)), tam, {fill: f.color, stroke: '#10141a', px: Math.max(1, tam / 14)});
    ctx.globalAlpha = 1;
  }
  if (S.mode === 'game' && grande) { TZ.dibujarCieloTierras(ctx, cv.width, cv.height, t, meP()); TZ.dibujarHudTierras(ctx, cv.width, cv.height, t, meP(), zoom / 2 * Math.max(1, dpr / 1.5), FONT, S.tz); }
  if (S.mode === 'game' && !S.gacha) { if (!FR.abierto()) drawJoy(t); drawRacha(t); }
  drawFiesta(t, Math.min(0.05, (t - (S.fiestaT || t)) / 1000)); S.fiestaT = t;
  if (S.warping && S.warpT && t - S.warpT < 2600) { ctx.globalAlpha = Math.min(1, (t - S.warpT) / 180); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; } // se funde a negro al cruzar una salida
  if (S.llegaT && t - S.llegaT < 340) { ctx.globalAlpha = 1 - (t - S.llegaT) / 340; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; } // y al llegar se aclara de a poco
  if (S.flash) { const h = S.flash.hold || 0, k = Math.max(0, (t - S.flash.start - h) / (S.flash.dur - h)); if (k >= 1) S.flash = null; else { ctx.globalAlpha = (S.flash.a ?? 1) * (1 - k); ctx.fillStyle = S.flash.color; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; } }
  if (S.mode === 'menu') drawMenu(t);
  if (S.gacha) drawGacha(t);
}
// Cortes, balas, impactos y la mira del botón de acción (en pixeles de pantalla, bloques de tamaño zoom).
function drawCombate(t, SX, SY) {
  const z = zoom; PE.capa(ctx, t, SX, SY, z);
  for (const g of S.golpesFx) {
    const e = t - g.t0;
    if (g.kind === 'corte') {
      const p = S.players.get(g.id), x = SX(p ? p.x : g.x), y = SY(p ? p.y - 9 : g.y), q = g.q;
      if (g.fam && dibujarGolpe(ctx, {x, y, a: g.a, k: e / g.dur, es: g.es, fam: g.fam, FF: {...FAM[g.fam], alcance: (FAM[g.fam].alcance || 30) * 0.85}, combo: g.combo, q, el: g.estilo?.elemento, sc: z})) continue;
      if (!dibujarCorteSprite(ctx, {x, y, a: g.a, t: e, dur: g.dur, img: CORTES.img.complete ? CORTES.img : null, cortes: CORTES.map, clave: g.clave, zoom: z}))
        dibujarCorte(ctx, {x, y, a: g.a, arco: g.arco, alcance: g.alcance, tipo: g.tipo, t: e, dur: g.dur, estilo: g.estilo, zoom: z, sem: g.sem});
    } else if (g.kind === 'estallido') dibujarEstallido(ctx, {x: SX(g.x), y: SY(g.y), k: e / g.dur, s: g.s, sc: z, sem: g.sem, a: g.a, q: g.estilo?.q, el: g.estilo?.elemento, fuerte: g.s > 1.15});
    else dibujarImpacto(ctx, {x: SX(g.x), y: SY(g.y), estilo: g.estilo, t: e, dur: g.dur, zoom: z, radio: g.radio || 0, sem: g.sem});
  }
  for (const b of S.balas.values()) {
    if (b.luna) continue; const [x, y, fin] = posBalaCliente(b, t); if (fin && t - b.t0 > b.alcance / b.v * 1000 + 120) continue;
    if (!SK.balaSK(ctx, {x: SX(x), y: SY(y - 9), a: b.a, fam: b.fam, q: b.q, t: t - b.t0, z, ox: SX(b.x), oy: SY(b.y - 9)})) dibujarBala(ctx, {x: SX(x), y: SY(y - 9), a: b.a, fam: b.fam, estilo: b.estilo, t: t - b.t0, zoom: z});
  }
  SK.dibujarFx(ctx, t, SX, SY, z); // fogonazos, impactos y el Tajo del Glaciar
  const me = meP(), pr = S.actPress;
  if (me && S.mode === 'game' && (pr?.a != null || S.carga)) { // línea fina de mira (nunca se pega a otro jugador)
    const a = pr?.a ?? aimAngle(), largo = FAM[famMia()].alcance, carga = S.carga ? Math.min(1, cargaMs(t) / 900) : 0;
    ctx.fillStyle = carga >= 1 ? '#f7c548' : 'rgba(255,248,230,.75)';
    for (let d = 10; d < largo; d += 6) ctx.fillRect(Math.round(SX(me.x + Math.cos(a) * d) - z / 2), Math.round(SY(me.y - 9 + Math.sin(a) * d) - z / 2), z, z);
  }
}
// Joystick pixel: aro de bloques y perilla dorada. Si nunca lo usaste, aparece un fantasma que invita a arrastrar.
function pxDisc(cx, cy, r, u, fill, line) {
  const n = Math.ceil(r / u);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const d = Math.hypot(i + 0.5, j + 0.5) * u; if (d > r) continue;
    ctx.fillStyle = d > r - u * 1.2 ? line : fill; ctx.fillRect(Math.round(cx + i * u), Math.round(cy + j * u), u, u);
  }
}
function drawJoy(t) {
  const j = S.joy, u = Math.max(2, Math.round(2 * dpr)), R = JOY_R * dpr;
  if (!j) {
    if (S.joyUsed || !matchMedia('(pointer:coarse)').matches) return;
    const cx = 90 * dpr, cy = cv.height - 150 * dpr, a = 0.35 + Math.sin(t / 400) * 0.12, k = Math.sin(t / 600);
    ctx.globalAlpha = a; pxDisc(cx, cy, R, u, 'rgba(42,28,40,.5)', '#fff8e6');
    ctx.globalAlpha = a + 0.3; pxDisc(cx + k * R * 0.45, cy, R * 0.42, u, '#f7c548', '#2a1c28'); ctx.globalAlpha = 1;
    return;
  }
  if (!j.active) return;
  const ox = j.ox * dpr, oy = j.oy * dpr, [dx, dy, m] = joyVec(), raw = Math.min(1, Math.hypot(j.x - j.ox, j.y - j.oy) / JOY_R);
  ctx.globalAlpha = 0.55; pxDisc(ox, oy, R, u, 'rgba(42,28,40,.45)', '#fff8e6'); ctx.globalAlpha = 1;
  if (m > 0) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // flecha que se enciende hacia donde vas
    const on = ax * dx + ay * dy > 0.6; ctx.fillStyle = on ? '#f7c548' : 'rgba(255,248,230,.5)';
    const bx = ox + ax * R * 0.72, by = oy + ay * R * 0.72;
    for (let s = 0; s < 3; s++) { const w = (3 - s) * 2 - 1; for (let q = 0; q < w; q++) ctx.fillRect(Math.round(bx + (ax ? ax * s * u : (q - (w - 1) / 2) * u) - u / 2), Math.round(by + (ay ? ay * s * u : (q - (w - 1) / 2) * u) - u / 2), u, u); }
  }
  const kx = ox + (dx || 0) * raw * R * 0.6, ky = oy + (dy || 0) * raw * R * 0.6;
  pxDisc(kx, ky + u, R * 0.42, u, 'rgba(0,0,0,.35)', 'rgba(0,0,0,.35)');
  pxDisc(kx, ky, R * 0.42, u, m > 0 ? '#f7c548' : '#e8d6b0', '#2a1c28');
  ctx.fillStyle = '#fff8e6'; ctx.fillRect(Math.round(kx - R * 0.2), Math.round(ky - R * 0.2), u * 2, u);
}
// Portal del bosque (animación de Frostwindz: 7 cuadros de 64×64 en una hoja de 4 columnas); runas en el suelo que laten.
const PORTAL_IMG = new Image(); PORTAL_IMG.src = './plaza/portal.png?v=1';
// El herrero: yunque, brasero y un martillazo cada tanto, con chispas.
const HERRERO_LOOK = 12;
function drawHerrero(t) {
  const {x, y} = HERRERO, k = (t % 1400) / 1400, pega = k > 0.55 && k < 0.7;
  if (HERRERO.map === 'fragua' && S.map === 'fragua') { // en su fragua: el yunque de Blender a su izquierda, frente al horno
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x - 14, y - 1, 24, 3, 0, 0, 7); ctx.fill();
    if (FR.yunque(ctx, x - 27, y)) {
      drawChar(ctx, HERRERO_LOOK, pega ? 1 : 0, pega ? 2 : Math.floor(t / 400) % 2, x - 6, y, true);
      if (pega) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45, d = (k - 0.55) * 140; ctx.fillStyle = i % 2 ? '#ffee83' : '#f0b541'; ctx.fillRect(Math.round(x - 26 + Math.cos(a) * d), Math.round(y - 16 + Math.sin(a) * d), 1, 1); }
      return;
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x - 30, y - 1, 46, 3);
  // brasero
  ctx.fillStyle = '#3a2f3f'; ctx.fillRect(x + 6, y - 10, 12, 9); ctx.fillStyle = '#5b4a5e'; ctx.fillRect(x + 5, y - 12, 14, 3); ctx.fillStyle = Math.floor(t / 200) % 2 ? '#de523e' : '#f0743e'; ctx.fillRect(x + 6, y - 12, 12, 1); ctx.fillStyle = '#ffb347'; ctx.fillRect(x + 8 + (Math.floor(t / 300) % 3) * 3, y - 12, 2, 1);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#ffee83', '#f0b541', '#de523e', '#f0b541'][(i + Math.floor(t / 120)) % 4]; ctx.fillRect(x + 7 + i * 3, y - 14 - ((t / 90 + i * 2) % 3), 2, 2); }
  // yunque
  ctx.fillStyle = '#2b2d3a'; ctx.fillRect(x - 26, y - 4, 4, 4); ctx.fillRect(x - 18, y - 4, 4, 4);
  ctx.fillStyle = '#4a4d63'; ctx.fillRect(x - 24, y - 8, 8, 5); ctx.fillStyle = '#6d7290'; ctx.fillRect(x - 30, y - 12, 18, 4); ctx.fillRect(x - 33, y - 12, 3, 2);
  ctx.fillStyle = '#a7adc9'; ctx.fillRect(x - 29, y - 12, 15, 1);
  drawChar(ctx, HERRERO_LOOK, pega ? 3 : 0, pega ? 1 : Math.floor(t / 400) % 2, x - 6, y, true);
  if (pega) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45, d = (k - 0.55) * 140; ctx.fillStyle = i % 2 ? '#ffee83' : '#f0b541'; ctx.fillRect(Math.round(x - 20 + Math.cos(a) * d), Math.round(y - 13 + Math.sin(a) * d), 1, 1); }
}
// Hoja del herrero: armería del día (comprar) y forja (+1 a +10 con monedas y cristales).
function iconoObj(icon, px = 40) {
  const c = document.createElement('canvas'), o = icon && G.objMap?.[icon]; c.width = c.height = px; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (o) { const s = Math.max(1, Math.floor(px / Math.max(o[2], o[3]))); g.drawImage(G.obj, o[0], o[1], o[2], o[3], Math.round((px - o[2] * s) / 2), Math.round((px - o[3] * s) / 2), o[2] * s, o[3] * s); }
  return c;
}
const QCOLOR = ['#8f98b5', '#3a3346', '#3f943e', '#3f6fb0', '#7a4b9c', '#d9721f'];
const ELNOM = {fuego: 'Fuego', hielo: 'Hielo', luz: 'Luz', sombra: 'Sombra', arcano: 'Arcano', veneno: 'Veneno', rosa: 'Rosa', agua: 'Agua'};
const FAMNOM = {espada: 'Espada', hacha: 'Hacha', martillo: 'Martillo', lanza: 'Lanza', arco: 'Arco', tirador: 'Tirador', baston: 'Bastón', pistola: 'Pistola', escopeta: 'Escopeta', fusil: 'Fusil', trabuco: 'Trabuco'};
function filaArma(tpl, nombre, sub, boton, icono = null) {
  const t = TEMPLATES[tpl], txt = nodo('div', '', nodo('b', '', nombre), typeof sub === 'string' ? nodo('small', '', sub) : sub);
  if (t?.poder && t.txt) { const p = nodo('small', 'poder', t.txt.split(':')[0]); p.title = t.txt; txt.append(p); }
  const li = nodo('li', 'arma-fila', icono || iconoObj(t?.icon), txt, boton); li.dataset.q = t?.q ?? 0; return li;
}
// El ícono a su tamaño, sin escalar (para el colado).
function iconoNativo(icon) {
  const o = icon && G.objMap?.[icon]; if (!o) return null;
  const c = document.createElement('canvas'); c.width = o[2]; c.height = o[3]; c.getContext('2d').drawImage(G.obj, o[0], o[1], o[2], o[3], 0, 0, o[2], o[3]);
  return c;
}
// Picos y hachas: van primero en el Taller y en la Forja. Cada fila muestra los seis niveles (los que ya tuviste, el que sigue y los que faltan)
// y se hacen en la forja de Bruni como cualquier otra pieza. El botón siempre responde: si falta algo, dice qué.
const MAT_CRI = {bronce_campana: 'bronce de campana', lana_prado: 'lana de pasto'}; // lo que sueltan las criaturas
const MAT_HERR = {mineral: 'hierro', madera: 'madera', cobre: 'cobre', plata: 'plata', obsidiana: 'obsidiana', piedra_lunar: 'piedra lunar'};
const tituloFila = (txt) => nodo('li', 'tit', txt);
function filasHerr(box, bag) {
  box.append(tituloFila('Picos y hachas'));
  for (const tipo of ['pico', 'hacha']) {
    const ya = S.herr?.[tipo] || 0, sig = ya + 1, r = RECETAS_HERR[sig], b = botonPx('primary', null, !r, r ? 'Forjar' : 'Máx.');
    const falta = r ? Object.entries(r).map(([k, n]) => [k, n - cuantoHay(bag, k)]).filter(([, n]) => n > 0) : [];
    if (falta.length) b.classList.add('falta');
    if (r) b.onclick = () => {
      if (falta.length) { sonar('error'); toast('Te falta ' + falta.map(([k, n]) => `${n} de ${MAT_HERR[k]}`).join(' y ') + '.'); return; }
      const pri = MAT_HERR[Object.keys(r)[0]]; sonar('click');
      abrirColado({tpl: '', nombre: NOMBRE_HERR[tipo][sig], linea: TXT_HERR[tipo][sig], pieza: iconoHerr(tipo, sig), premios: ['Sale como siempre', `Sobró 1 de ${pri}`, `Sobraron 3 de ${pri}`], retrato: charCanvas(HERRERO_LOOK), sonido: Audio.sfxOn, onFin: (cal) => send({t: 'herr', tipo, cal, nivel: sig})});
    };
    const fila = filaArma(null, NOMBRE_HERR[tipo][r ? sig : ya], r ? pideDe(Object.entries(r).map(([k, n]) => [k, cuantoHay(bag, k), n])) : TXT_HERR[tipo][ya], b, iconoHerr(tipo, r ? sig : ya)), tira = nodo('div', 'herr-tira');
    for (let n = 0; n < NIVELES_HERR.length; n++) { const c = iconoHerr(tipo, n); c.classList.add(n <= ya ? 'ya' : n === sig ? 'sig' : 'no'); c.title = NOMBRE_HERR[tipo][n]; tira.append(c); }
    fila.classList.add('fila-herr'); fila.dataset.q = Math.min(5, r ? sig : ya); fila.children[1].append(tira);
    if (S.tallerFx?.tpl === 'herr_' + tipo && now0() - S.tallerFx.t0 < 900) fila.classList.add('golpe');
    box.append(fila);
  }
  box.append(tituloFila(S.herTab === 'taller' ? 'Armas y otras cosas' : 'Tu equipo'));
}
function renderHerrero() {
  const box = $('herLista'); if (!box) return; box.replaceChildren(); pintaBolsas();
  for (const b of document.querySelectorAll('#herrero [data-tab]')) b.classList.toggle('sel', b.dataset.tab === S.herTab);
  if (S.herTab === 'armeria') {
    for (const {tpl, precio} of S.armeria?.armas || []) {
      const t = TEMPLATES[tpl], st = Object.keys(t.st || {}).map((k) => STNOM[k]).join(', ');
      box.append(filaArma(tpl, t.name, [FAMNOM[t.fam], ELNOM[t.el], st].filter(Boolean).join(' · '), botonPx('primary', () => { sonar('click'); send({t: 'comprarArma', tpl}); }, (S.coins ?? 0) < precio, plata(precio))));
    }
    if (!S.armeria) box.append(nodo('p', 'muted', '…'));
    return;
  }
  const bag = S.bag || [], monedas = S.coins ?? 0;
  filasHerr(box, bag);
  if (S.herTab === 'taller') {
    const hay = Object.fromEntries(MATERIALES.map(([k, tpl]) => [k, cuantoHay(bag, tpl)])), tplDe = Object.fromEntries(MATERIALES);
    for (const r of RECETAS) {
      const t = TEMPLATES[r.tpl], b = botonPx('primary', () => {
        if (!cabe(r.tpl)) { sonar('error'); toast('Tu mochila está llena: haz un espacio antes de forjar.'); return; }
        sonar('click');
        // las cosas con estadísticas salen del colado; la nota del colado las mejora (las pociones se hacen al tiro)
        if (!Object.keys(t.st || {}).length) { send({t: 'fabricar', tpl: r.tpl}); return; }
        abrirColado({tpl: r.tpl, nombre: t.name, linea: t.txt || '', pieza: iconoNativo(t.icon), retrato: charCanvas(HERRERO_LOOK), sonido: Audio.sfxOn, onFin: (cal) => send({t: 'fabricar', tpl: r.tpl, cal})});
      }, MATERIALES.some(([k]) => hay[k] < r[k]) || monedas < r.monedas, 'Hacer');
      const fila = filaArma(r.tpl, t.name, pideDe([...MATERIALES.filter(([k]) => r[k]).map(([k]) => [tplDe[k], hay[k], r[k]]), ['moneda', monedas, r.monedas]]), b);
      if (S.tallerFx?.tpl === r.tpl && now0() - S.tallerFx.t0 < 900) fila.classList.add('golpe');
      box.append(fila);
    }
    return;
  }
  const armas = bag.filter((it) => TEMPLATES[it.tpl]?.slot === 'arma' && !TEMPLATES[it.tpl].unico).sort((a, b) => (b.lugar === 'equipo:arma') - (a.lugar === 'equipo:arma') || (b.fo || 0) - (a.fo || 0) || b.q - a.q);
  for (const it of armas) {
    const t = TEMPLATES[it.tpl], fo = it.fo || 0, c = costoForja(t.q, fo);
    const b = botonPx('primary', () => { sonar('click'); send({t: 'forjar', uid: it.uid}); }, !c || monedas < c.monedas || (S.cristales || 0) < c.cristales, c ? `Forjar +${fo + 1}` : 'Máx.');
    const fila = filaArma(it.tpl, t.name + (fo ? ` +${fo}` : ''), c ? pideDe([['moneda', monedas, c.monedas], ...(c.cristales ? [['cristal', S.cristales || 0, c.cristales]] : [])]) : `+${MAX_FORJA}`, b);
    if (it.lugar === 'equipo:arma') fila.classList.add('yo');
    if (fo >= 10) fila.classList.add('f10'); else if (fo >= 5) fila.classList.add('f5');
    if (S.forjaFx?.uid === it.uid && now0() - S.forjaFx.t0 < 900) fila.classList.add('golpe');
    box.append(fila);
  }
  // armaduras de minerales: templar sube de tosca a templada y a maestra
  const arms = bag.filter((it) => TEMPLATES[it.tpl]?.arm).sort((a, b) => b.lugar.startsWith('equipo:') - a.lugar.startsWith('equipo:') || (b.nv || 0) - (a.nv || 0));
  for (const it of arms) {
    const t = TEMPLATES[it.tpl], nv = it.nv || 0, c = costoTemple(it), mats = c ? Object.entries(c).filter(([k]) => k !== 'monedas') : [];
    const b = botonPx('primary', () => { sonar('click'); send({t: 'templar', uid: it.uid}); }, !c || monedas < c.monedas || mats.some(([k, n]) => cuantoHay(bag, k) < n), c ? 'Templar' : 'Máx.');
    const fila = filaArma(it.tpl, `${t.name} ${NIVELES[nv]}`, c ? pideDe([...mats.map(([k, n]) => [k, cuantoHay(bag, k), n]), ['moneda', monedas, c.monedas]]) : 'Maestra', b);
    if (it.lugar.startsWith('equipo:')) fila.classList.add('yo');
    if (nv >= 2) fila.classList.add('f10'); else if (nv >= 1) fila.classList.add('f5');
    if (S.forjaFx?.uid === it.uid && now0() - S.forjaFx.t0 < 900) fila.classList.add('golpe');
    box.append(fila);
  }
  if (!armas.length && !arms.length) box.append(nodo('p', 'muted', 'No traes armas.'));
}
for (const b of document.querySelectorAll('#herrero [data-tab]')) b.onclick = () => { S.herTab = b.dataset.tab; sonar('click'); renderHerrero(); };
const sonidosAbajo = {}; // ya se pidieron los sonidos del calabozo
// Si quedas detrás de algo alto (la fuente, un árbol grande), se vuelve medio transparente para que no te pierdas de vista.
function tapaAlYo(o, s) {
  const me = meP(); if (!me || s[1] < 30) return false;
  return me.y < o.y - 2 && me.y > o.y - s[1] + 10 && Math.abs(me.x - o.x) < s[0] / 2 - 2;
}
function drawObject(o, t) {
  const s = SPRITES[o.k];
  if (tapaAlYo(o, s)) { ctx.globalAlpha = 0.55; drawObject0(o, t, s); ctx.globalAlpha = 1; return; }
  drawObject0(o, t, s);
}
function drawObject0(o, t, s) {
  if (S.map === 'tierras' && RM.dibujar(ctx, o, t)) return; // el taller de Remache
  if (S.map === 'tierras' && TZ.dibujarAdorno(ctx, o, t)) return; // adornos y árboles de cada bioma de las Tierras
  if (o.k === 'fuente') { drawFrame(ctx, 'fuente' + (Math.floor(t / 120) % 8), o.x - 24, o.y - 64); return; }
  if (o.k === 'espada') {
    const sh = t - S.sword.shakeAt < 200 ? Math.round(Math.sin(t / 15)) : 0;
    drawFrame(ctx, S.sword.empty ? 'piedra' : 'espada', o.x - 11 + sh, o.y - 24);
    if (!S.sword.empty && S.sword.pulls > 0 && t - S.sword.at < 30000) for (let i = 0; i < 8; i++) { ctx.fillStyle = '#2a1c28'; ctx.fillRect(o.x - 12 + i * 3, o.y - 30, 3, 3); ctx.fillStyle = i < S.sword.pulls ? '#f7c548' : '#5a4a5a'; ctx.fillRect(o.x - 11 + i * 3, o.y - 29, 1, 1); }
    if (!S.sword.empty && Math.floor(t / 1800) % 3 === 0) { const k = (t % 1800) / 1800; drawFrame(ctx, 'chispa' + Math.floor(k * 16), o.x - 12, o.y - 40); }
    return;
  }
  drawFrame(ctx, o.k, o.x - s[0] / 2, o.y - s[1]);
}
function drawPlayer(p, t) {
  const ghost = S.ev?.phase === 'live' && S.map === 'plaza' && S.ev.n0 > 0 && !S.ev.alive.has(p.id);
  if (ghost) ctx.globalAlpha = 0.45;
  drawPlayer0(p, t);
  ctx.globalAlpha = 1;
}
// Afuera cada paso deja algo del suelo: ceniza en la Tierra Quemada, agua en las Ruinas Hundidas, bruma en el bosque, briznas en la pradera.
function pisada(p, t) {
  if (S.map !== 'tierras' || t - (p.pisadaAt || 0) < 230) return;
  p.pisadaAt = t; const z = zonaDe(p.x, p.y).k;
  if (z === 'quemada' || z === 'ruinas' || z === 'bruma' || z === 'pradera') addFx('pisada', p.x + (Math.random() - 0.5) * 4, p.y, z === 'bruma' ? 700 : 450, {z, ph: Math.random() * 7, suelo: 1});
  // al cruzar una mata de pasto o de flores, se le sueltan unas briznas o pétalos (cada mata descansa un rato)
  MATAS ||= MAPS.tierras.objects.filter(([k]) => MATA_COL[k]).map(([k, x, y]) => ({x, y, cols: MATA_COL[k], at: 0}));
  for (const m of MATAS) if (Math.abs(m.x - p.x) < 9 && p.y - m.y > -4 && p.y - m.y < 7 && t - m.at > 900) {
    m.at = t; trozos(m.x + (Math.random() - 0.5) * 6, m.y - 5, m.cols, 3, 0.45);
    if (p.id === S.me) sonar('paso2', {vol: 0.07, rate: 1.7 + Math.random() * 0.3});
  }
}
let MATAS = null;
const MATA_COL = {pasto: ['#6fbf4a', '#9be06a', '#4e9a3a'], flores: ['#ffe27a', '#ffffff', '#9be06a'], floresRosa: ['#ff9ac8', '#ffd0e6', '#9be06a']};
// El eco de donde caíste en las Tierras: tu silueta tendida y pálida que se desvanece sola en unos minutos,
// o se deshace en luz si vuelves a pasar por ahí.
function drawCaida(t) {
  const c = S.tz.caida, edad = t - c.t, me = meP();
  if (edad > 180000 || S.map !== 'tierras') { S.tz.caida = null; return; }
  if (me && !me.ko && edad > 2500 && Math.hypot(me.x - c.x, me.y - c.y) < 12) { trozos(c.x, c.y - 6, ['#bfe3ff', '#ffffff', '#9af5dc'], 14, 0.7); sonar('curar', {vol: 0.3, rate: 0.8}); S.tz.caida = null; return; }
  const a = Math.min(1, edad / 1500) * Math.min(1, (180000 - edad) / 20000) * (0.26 + 0.06 * Math.sin(t / 500));
  ctx.fillStyle = `rgba(150,200,255,${a * 0.6})`; ctx.beginPath(); ctx.ellipse(c.x, c.y - 1, 9, 3, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = a; drawChar(ctx, c.c, 2, 8, c.x, c.y, c.flip); ctx.globalAlpha = 1;
  const k = (t / 1800) % 1; ctx.globalAlpha = a * (1 - k) * 2; ctx.fillStyle = '#dceeff'; ctx.fillRect(Math.round(c.x + Math.sin(t / 400) * 4), Math.round(c.y - 6 - k * 16), 1, 1); ctx.globalAlpha = 1;
}
function drawPlayer0(p, t) {
  if (p.salto && ATAJOS.find((a) => a.k === p.salto.k)?.map === 'huerto') { const e = (t - p.salto.t0) / 800; if (e < 1) return; p.salto = null; addFx('polvo', p.x, p.y, 420); } // va bajo tierra
  if (p.salto) { // baja sentado por el resbalín o sale volando del hongo
    const {k, x, y, t0} = p.salto, hongo = k.startsWith('hongo'), e = (t - t0) / (hongo ? 620 : 520); if (e >= 1) { p.salto = null; if (!hongo) addFx('polvo', p.x, p.y, 420); } else {
      const u = hongo ? e : e * e, X = x + (p.x - x) * u, Y = y + (p.y - y) * u - (hongo ? Math.sin(Math.PI * e) * 58 : 0);
      drawCharArm(ctx, p.look?.c ?? 22, hongo ? 1 : 4, hongo ? 2 : 0, X, Y, p.flip, 1, p.arm, t); return;
    }
  }
  const c = p.look?.c ?? 22, big = t < p.giantUntil ? 2 : 1;
  if (p.ko && t >= p.ko.start) {
    const k = t - p.ko.start;
    if (k < 1300) { drawChar(ctx, c, 2, Math.min(8, Math.floor(k / 140)), p.ko.x0, p.ko.y0, p.flip, big); return; }
  }
  if (p.mont && !p.sit && big === 1) { // montado: las armas van guardadas y el cuerpo va sobre la silla
    const der = !p.flip, golpe = t < p.hurtUntil, m = MASC.dibujarMontura(ctx, p.mont, p.x, p.y, der, p.moving, t);
    if (m) { if (p.moving) pisada(p, t); const c0 = p.moving ? 0 : Math.floor(t / 125) % 8; drawCharArm(ctx, c, golpe ? 3 : 0, golpe ? 0 : c0, p.x + m.dx, p.y - m.sube, p.flip, 1, p.arm, t); if (t < (p.blanco || 0)) drawBlanco(c, golpe ? 3 : 0, golpe ? 0 : c0, p.x + m.dx, p.y - m.sube, p.flip, 1); return; }
  }
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 1, 6 * big, 2 * big, 0, 0, 7); ctx.fill();
  let row = 0, col = Math.floor(t / 125) % 8, flip = p.flip, x = p.x;
  const sw = t - p.swingAt;
  if (t < p.hurtUntil) { row = 3; col = 0; x += Math.sin(t / 20); }
  else if (sw < 200) { row = 1; col = 2; x += (flip ? -1 : 1) * Math.round(3 * Math.sin(sw / 200 * Math.PI)); }
  else if (p.moving) { row = 1; col = Math.floor(t / (t < p.starUntil ? 60 : 100)) % 4; pisada(p, t); }
  else if (t - (p.agarraT ?? -1e9) < 170) { row = 4; col = 0; } // se agacha a tomar algo
  else if (p.sit) { row = 4; col = Math.floor(t / 700) % 2; }
  else if (t < p.dance) { col = Math.floor(t / 90) % 8; flip = Math.floor(t / 250) % 2 === 0; }
  const pez = S.map === 'fragua' && !p.moving && !(t < p.hurtUntil) ? FR.pose(p, t) : null; // pescando: tira la caña, se echa atrás al recoger
  if (pez) { if (pez.row != null) { row = pez.row; col = pez.col; } x += pez.dx; flip = !pez.der; }
  const PP = PE.postura(p, t); if (PP?.golpe) { row = 1; col = 2; } if (PP?.gira) flip = !flip; // la pelea: saltos, giros, brazo y arma
  const rod = p.rodar && t - p.rodar.t0 < 260 ? (t - p.rodar.t0) / 260 : 0;
  if (rod) { // rodada: el personaje da una vuelta con una nubecita
    ctx.save(); ctx.translate(Math.round(x), Math.round(p.y - 8 * big)); ctx.rotate((Math.cos(p.rodar.a) < 0 ? -1 : 1) * rod * Math.PI * 2);
    drawCharArm(ctx, c, 1, 2, 0, 8 * big, flip, big, p.arm, t); ctx.restore(); return;
  }
  if (PP) { ctx.save(); ctx.translate(0, (PP.baja || 0) - (PP.alto || 0)); if (PP.brazo?.tira) flip = Math.cos(PP.brazo.a) < 0; }
  const herrSw = p.herrT ? t - p.herrT : 1e9, lleva = p.id === S.me ? conHerr() : herrSw < 3500; // el pico o el hacha en la mano, y su golpe: sube, cae y pega
  if (p.id === S.me && lleva) { p.herrK = S.mano; p.herrN = S.herr?.[S.mano] || 0; }
  const herrAng = lleva && !(t < p.hurtUntil) && !p.sit && !pez && !p.mano ? (herrSw < HERR_DURA ? herrAngulo(herrSw) : HERR_REPOSO + (p.moving ? Math.sin(t / 90) * 5 : Math.sin(t / 420) * 2)) : null;
  if (herrAng !== null && herrAng > 40) drawHerrMano(p, t, x, big, herrAng);
  const armaVa = herrAng === null && p.weapon && !PP?.oculta && !(t < p.hurtUntil) && !p.sit && !pez && !p.mano, armaDelante = armaVa && esPropia(p), flip0 = flip;
  if (armaVa && !armaDelante) drawArmaMano(p, t, x, big, sw, flip, PP); // las propias se sostienen al frente: van encima del cuerpo
  // armadura: al ponérsela sube la luz y la pieza se funde con un destello; puesta, cada mineral brilla a su manera
  const armK = p.arm && (p.arm.pecho || p.arm.pies), aq = p.armFx && t - p.armFx.t0 < 18 * 45 ? Math.floor((t - p.armFx.t0) / 45) : -1;
  const aFila = ARM_FILA[aq >= 0 ? p.armFx.k : armK], aCua = aq >= 0 ? aq : Math.floor(t / 60 + (p.armSem ??= Math.floor(Math.random() * 16))) % 16;
  const [hAtras, hFrente] = aq >= 0 ? [FX_HOJA.armAtras, FX_HOJA.armFrente] : [FX_HOJA.puestaAtras, FX_HOJA.puestaFrente];
  if (aFila !== undefined) dibujaHoja(hAtras, aCua, aFila, x, p.y, false, big);
  if (aq >= 0 && aq < 10) { drawChar(ctx, c, row, col, x, p.y, flip, big); if (aq >= 5 && p.arm) { ctx.globalAlpha = (aq - 4) / 6; drawCharArm(ctx, c, row, col, x, p.y, flip, big, p.arm, t); ctx.globalAlpha = 1; } }
  else drawCharArm(ctx, c, row, col, x, p.y, flip, big, p.arm, t);
  if (aq === 9 || aq === 10) { ctx.globalAlpha = aq === 9 ? 0.45 : 0.25; drawBlanco(c, row, col, x, p.y, flip, big); ctx.globalAlpha = 1; }
  if (aFila !== undefined) dibujaHoja(hFrente, aCua, aFila, x, p.y, false, big);
  if (t < (p.blanco || 0)) { ctx.globalAlpha = 0.85; drawBlanco(c, row, col, x, p.y, flip, big); ctx.globalAlpha = 1; }
  if (PP?.brazo && herrAng === null) PE.brazo(ctx, c, x, p.y, flip, PP.brazo, t);
  if (armaDelante) drawArmaMano(p, t, x, big, sw, flip0, PP);
  if (herrAng !== null && herrAng <= 40) drawHerrMano(p, t, x, big, herrAng);
  if (PP) ctx.restore();
  if (t < p.starUntil && Math.floor(t / 100) % 3 === 0) { ctx.fillStyle = '#f7c548'; ctx.fillRect(Math.round(p.x + Math.sin(t) * 6), Math.round(p.y - 4 - (t % 300) / 30), 1, 1); }
}
// Picos y hachas de Bruni (art/herramientas/chicas.py): fila 0 picos, fila 1 hachas; columnas = nivel (la lunar tiene 3 cuadros
// de brillo). Van a su tamaño, junto al personaje: cuadro de 26 con el mango en (3, 23). El golpe sube por detrás de la cabeza y baja
// hacia adelante, con una estela del color del mineral; la de obsidiana suelta brasas y la lunar, motas de luz.
const HERR_IMG = Object.assign(new Image(), {src: './plaza/herramientas.png?v=2'}), HERR_C = 26;
const HERR_ESTELA = ['#d6d2e6', '#ffb070', '#e6eaf2', '#ffffff', '#ff8a3a', '#9fe6ff'];
const HERR_CHISPAS = [['#9e99b8', '#d6d2e6'], ['#eb9a55', '#ffd6a8'], ['#aab1c2', '#e6eaf2'], ['#dde3f1', '#ffffff'], ['#ff9a3a', '#ffe08a', '#7c4cb8'], ['#8ed2f2', '#effcff', '#ffffff']];
// ángulos: reposo delante del cuerpo; sube por detrás de la cabeza frenando, cae acelerando, se queda clavado un momento y vuelve
const HERR_REPOSO = 22;
function herrAngulo(sw) {
  if (sw < HERR_SUBE) { const k = sw / HERR_SUBE; return HERR_REPOSO + 118 * (1 - (1 - k) ** 2); }
  if (sw < HERR_SUBE + HERR_CAE) { const k = (sw - HERR_SUBE) / HERR_CAE; return 140 - 172 * k * k; }
  if (sw < 290) return -32 + Math.sin((sw - 210) / 9) * 2 * (1 - (sw - 210) / 80);
  const k = Math.min(1, (sw - 290) / (HERR_DURA - 290)); return -32 + (HERR_REPOSO + 32) * k * k * (3 - 2 * k);
}
function herrCuadro(nivel, t) { return nivel >= 5 ? [5, 6, 7][Math.floor(t / 260) % 3] : nivel; }
// dónde va la cabeza de la herramienta para un ángulo (el cuadro apunta arriba a la derecha; el ángulo la gira al revés del reloj)
function herrPunta(p, x, big, ang) {
  const dir = p.flip ? -1 : 1, l = ((p.herrN || 0) >= 4 ? 18 : 15) * big, f = (-45 - ang) * Math.PI / 180;
  return [x + dir * 4 * big + dir * Math.cos(f) * l, p.y - 8 * big + Math.sin(f) * l];
}
function drawHerrMano(p, t, x, big, ang) {
  if (!HERR_IMG.complete || !HERR_IMG.naturalWidth) return;
  const dir = p.flip ? -1 : 1, nv = p.herrN || 0, fila = p.herrK === 'hacha' ? 1 : 0, col = herrCuadro(nv, t), sw = t - p.herrT;
  if (sw > HERR_SUBE + 10 && sw < 280) { // la estela: el camino que acaba de hacer la cabeza
    ctx.save(); ctx.globalCompositeOperation = nv >= 4 ? 'lighter' : 'source-over'; ctx.lineCap = 'round'; ctx.strokeStyle = HERR_ESTELA[nv];
    let prev = herrPunta(p, x, big, herrAngulo(Math.max(HERR_SUBE, sw - 90)));
    for (let d = 70; d >= 0; d -= 15) {
      const q = herrPunta(p, x, big, herrAngulo(Math.max(HERR_SUBE, sw - d))); ctx.globalAlpha = (1 - d / 90) * (nv >= 4 ? 0.7 : 0.45); ctx.lineWidth = (1 + (1 - d / 90) * 2) * big;
      ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); prev = q;
    }
    ctx.restore();
    if (nv >= 4 && Math.random() < 0.6) { const [hx2, hy2] = herrPunta(p, x, big, ang); trozos(hx2, hy2, nv === 4 ? ['#ff9a3a', '#ffe08a'] : ['#effcff', '#8ed2f2'], 1, 0.25); }
  }
  ctx.save(); ctx.translate(Math.round(x + dir * 4 * big), Math.round(p.y - 8 * big)); ctx.scale(dir * big, big); ctx.rotate(-ang * Math.PI / 180);
  ctx.drawImage(HERR_IMG, col * HERR_C, fila * HERR_C, HERR_C, HERR_C, -3, -23, HERR_C, HERR_C); ctx.restore();
}
// Ícono de una herramienta para la hoja del herrero.
function iconoHerr(tipo, nivel) {
  const c = document.createElement('canvas'); c.width = c.height = HERR_C; c.className = 'herr-ico';
  const pinta = () => { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, HERR_C, HERR_C); x.drawImage(HERR_IMG, herrCuadro(nivel, 0) * HERR_C, (tipo === 'hacha' ? 1 : 0) * HERR_C, HERR_C, HERR_C, 0, 0, HERR_C, HERR_C); };
  if (HERR_IMG.complete) pinta(); else HERR_IMG.addEventListener('load', pinta, {once: true});
  return c;
}
// Las armas propias en la mano salen de su hoja al estilo Soul Knight (art/armas/soulknight.py): de lado, en cuadros de 28x18;
// columnas = familia, filas = mineral.
const MANO_ARMAS = Object.assign(new Image(), {src: './plaza/armas-mano.png?v=3'}), MANO_FAM = ['espada', 'lanza', 'martillo', 'arco', 'ballesta', 'baston'], MANO_MIN = ['cobre', 'hierro', 'plata', 'obsidiana', 'lunar'];
function frManoPropia(id) {
  const [, f, m] = String(id).split('_'), i = MANO_FAM.indexOf(f), j = MANO_MIN.indexOf(m);
  return i >= 0 && j >= 0 && MANO_ARMAS.complete && MANO_ARMAS.naturalWidth ? [i * 28, j * 18, 28, 18] : null;
}
const esPropia = (p) => !!(p.weapon && TEMPLATES[p.weapon.k]?.propia);
// El arma equipada en la mano: apunta hacia el último golpe y hace el vaivén; el arco se tensa al cargar.
function drawArmaMano(p, t, x, big, sw, flip, PP = null) {
  const w = p.weapon, fam = FAM[w.fam] ? w.fam : 'espada', tpl = TEMPLATES[w.k], o = tpl?.icon && G.objMap?.[tpl.icon];
  const mia = p.id === S.me, carga = mia && S.carga ? Math.min(1, cargaMs(t) / 900) : 0;
  const prep = p.prepara && t < p.prepara.until ? (t - p.prepara.t0) / (p.prepara.until - p.prepara.t0) : 0;
  const fuego = tpl?.tiro != null ? SK.armaTiro(tpl.tiro, sw, t) : null, mano = !fuego && tpl?.propia && frManoPropia(tpl.id);
  // quieta: la propia va al frente y en alto (como en Soul Knight; el arco y la ballesta casi derechos), las demás cuelgan hacia adelante
  const alto = fam === 'arco' ? 0.21 : fam === 'tirador' ? 0.3 : fuego ? 0.06 : 0.66, reposo = mano || fuego ? (flip ? Math.PI + alto : -alto) : flip ? Math.PI * 0.8 : Math.PI * 0.2;
  let a = sw < 260 || prep ? (p.swingA ?? (flip ? Math.PI : 0)) : reposo;
  if (mia && (carga || S.actPress?.a != null)) a = S.actPress?.a ?? aimAngle();
  if (fuego) { // las de fuego quedan apuntando un rato, y al disparar el cañón retrocede y se levanta
    if (sw < 700 && p.swingA != null) a = p.swingA; if (mia && S.actPress?.a != null) a = S.actPress.a;
    const l = Math.cos(a) < 0 ? -1 : 1;
    dibujarArmaEnMano(ctx, {x: x + (fuego.hx * l - Math.cos(a) * fuego.atras) * big, y: p.y - (SK.MANO_Y + Math.sin(a) * fuego.atras) * big, a, fam, img: fuego.img, fr: fuego.fr, agarre: fuego.agarre, zoom: big, swing: -l * fuego.sube, forja: w.fo >= 10 ? 2 : w.fo >= 5 ? 1 : 0, t}); return;
  }
    const swing = prep ? -0.9 : 0;
  const empuje = 0;
  const lado = Math.cos(a) < 0 ? -1 : 1;
  if (PP?.arma && (o || mano)) { // en plena pelea el arma acompaña al filo: se echa atrás, barre y vuelve
    const q = PP.arma, l = Math.cos(q.a) < 0 ? -1 : 1, d = 2 + q.est, ax = x + (l * (mano ? 3 : 1.6) + Math.cos(q.a + q.sw) * d) * big, ay = p.y - (mano ? 7 : 6) * big + Math.sin(q.a + q.sw) * d * big;
    dibujarArmaEnMano(ctx, {x: ax, y: ay, a: q.a, fam, img: mano ? MANO_ARMAS : G.obj, fr: mano || o, zoom: big, swing: q.sw, forja: PP.filo || w.fo >= 10 ? 2 : w.fo >= 5 ? 1 : 0, t, propia: !!mano}); return;
  }
  const [hx, hy] = mano ? [x + (lado * (fam === 'arco' ? 8 : 5) + Math.cos(a) * empuje) * big, p.y - 8 * big] // en la mano, delante del cuerpo
    : [x + (lado * 4 + Math.cos(a) * (2 + empuje)) * big, p.y - 6 * big + Math.sin(a) * 2 * big]; // en la mano, al costado
  if (mano) dibujarArmaEnMano(ctx, {x: hx, y: hy, a, fam, img: MANO_ARMAS, fr: mano, carga, prepara: prep, zoom: big, swing, forja: w.fo >= 10 ? 2 : w.fo >= 5 ? 1 : 0, t, propia: true});
  else if (o) dibujarArmaEnMano(ctx, {x: hx, y: hy, a, fam, img: G.obj, fr: o, carga, prepara: prep, zoom: big, swing, forja: w.fo >= 10 ? 2 : w.fo >= 5 ? 1 : 0, t});
  else { ctx.save(); ctx.translate(Math.round(hx), Math.round(hy)); ctx.rotate(a + Math.PI / 4 + swing); drawFrame(ctx, 'item_espada', -4, -14, false, big * 0.85); ctx.restore(); }
}
function drawChick(c, t) {
  const gold = c.gold ? 'gallinaOro' : 'gallina', hop = t - c.hopAt < 400 ? Math.round(Math.sin((t - c.hopAt) / 400 * Math.PI) * 6) : 0;
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(Math.round(c.x) - 4, Math.round(c.y) - 1, 8, 2);
  drawFrame(ctx, gold + (c.moving ? 2 + Math.floor(t / 110) % 4 : Math.floor(t / 500) % 2), c.x - 8, c.y - 15 - hop, c.flip);
  if (c.gold && Math.floor(t / 200) % 4 === 0) { ctx.fillStyle = '#fff3a0'; ctx.fillRect(Math.round(c.x + 5), Math.round(c.y - 14), 1, 1); }
}
// Lo que se oye afuera: un rumor al entrar a la niebla corrupta y un tambor lento mientras la luna está roja.
function ambienteTierras(t) {
  const me = meP(); if (!me || S.mode !== 'game') return;
  const ahora = Date.now(), enNiebla = zonaDe(me.x, me.y).k === nieblaEn(ahora);
  if (enNiebla && !S.tz.enNiebla) shake(1, 300);
  S.tz.enNiebla = enNiebla;
  const luna = lunaRoja(ahora);
  if (luna && t > (S.tz.rayoAt || 0)) { // bajo la luna roja relampaguea a lo lejos: dos destellos rojizos y el trueno que llega después
    if (S.tz.rayoAt && !S.flash) {
      S.flash = {start: t, dur: 280, color: '#ffd6cf', a: 0.32}; setTimeout(() => { if (!S.flash) S.flash = {start: now0(), dur: 200, color: '#ffd6cf', a: 0.2}; }, 140);
    }
    S.tz.rayoAt = t + 14000 + Math.random() * 12000;
  } else if (!luna) S.tz.rayoAt = 0;
  if (luna && t - (S.tz.latido || 0) > 1700) { S.tz.latido = t; sonar('tambor', {vol: 0.18, rate: 0.7}); } // bajo la luna roja late un tambor lento
  // de noche, la pradera susurra
  if (esNoche(ahora) && zonaDe(me.x, me.y).k === 'pradera' && t > (S.tz.susAt || 0)) {
    if (S.tz.susAt) { const a = Math.random() * 7, r = 40 + Math.random() * 50, f = floatText(SUSURROS[Math.floor(Math.random() * SUSURROS.length)], me.x + Math.cos(a) * r, me.y + Math.sin(a) * r * 0.6 - 10, '#dce8ff'); f.susurro = true; f.until = f.start + 3200; }
    S.tz.susAt = t + 18000 + Math.random() * 17000;
  }
  { // el aire propio de cada bioma: entra al cruzar el borde (en las Ruinas y la ciénaga suena más cerca del agua)
    const zk = zonaDe(me.x, me.y).k, cerca = (L) => L.reduce((m, p) => Math.max(m, 1 - Math.hypot(p.x - me.x, (p.y - me.y) * 1.4) / 220), 0);
    ambienteZona(Audio, {zona: zk, aguaR: cerca(RUINAS.pozas), aguaB: cerca(BRUMA.charcas), noche: esNoche(ahora)}); // y el de la ciénaga: ranas, grillos y burbujas
    pistaBioma(zk);
  }
  cargarVoces();
  if (t > (S.tz.gruAt || 0)) { // cada tanto gruñe alguna bestia despierta cercana (más fuerte cuanto más cerca)
    S.tz.gruAt = t + 9000 + Math.random() * 6000;
    const cerca2 = [...S.sombras.values()].filter((b) => GRU[b.k] && !b.zz && Math.hypot(b.x - me.x, b.y - me.y) < 170);
    if (cerca2.length) { const b = cerca2[Math.floor(Math.random() * cerca2.length)]; voz(b.k, 'gru', 0.22 * (1 - Math.hypot(b.x - me.x, b.y - me.y) / 170)); }
  }
  const noche = esNoche(ahora); // al caer la noche y al amanecer, las Tierras cambian de aliento (solo sonido y luz, sin texto)
  if (S.tz.nocheVista !== undefined && noche !== S.tz.nocheVista && t - (S.tz.ambT || 0) < 2000) { // si recién llegas, no suena
    if (noche) trozos(me.x, me.y - 10, ['#9fc8ff', '#c9b8ff', '#ffffff'], 14, 0.6);
    else trozos(me.x, me.y - 10, ['#ffd78a', '#ffb36b', '#fff3a0'], 14, 0.6);
  }
  S.tz.nocheVista = noche; S.tz.ambT = t;
  if (S.tz.recuerdo && $('fragmento').hidden) {
    S.tz.recuerdo = 0; addFx('pilar', me.x, me.y, 1600, {col: '#ffd78a'}); trozos(me.x, me.y - 16, ['#ffd78a', '#fff3a0', '#ffffff'], 26, 1.1); shake(3, 400); sonar('epico', {vol: 0.5});
    floatText('Las Tierras te recuerdan', me.x, me.y - 46, '#ffd78a', true);
  }
  // cuando la bendición se acaba, se suelta en motitas de su color (para que sepas que ya no la tienes)
  const bd = S.tz.bend; if (bd && !bd.fin && bd.hasta <= ahora) { bd.fin = 1; const bc = BENDICIONES_MUNDO[bd.k]?.color || '#ffffff'; if (ahora - bd.hasta < 3000) { trozos(me.x, me.y - 10, [bc, '#ffffff'], 8, 0.6); sonar('brillo', {vol: 0.18, rate: 0.6}); } }
}
// La pista de ambiente de cada bioma (bajita, debajo de pájaros, ranas y lava): al cruzar el borde una se apaga y entra
// la otra. Se cargan la primera vez que sales. Las zonas sin pista quedan solo con su ambiente de siempre.
const PISTAS = {pradera: 'amb-pradera', bruma: 'amb-bruma', quemada: 'amb-quemada'}, PISTA_VOL = 0.32;
let pistasCargadas = false, pista = null; // {k, n: {src, g}}
// Mientras juegas abajo (el calabozo), lo de arriba no suena: ni golpes, ni monedas, ni bestias, ni el ambiente del bioma.
// El calabozo usa su propio Audio, así que esto no lo toca.
function sonar(n, o) { if (!S.cal) return Audio.play(n, o); }
function sonarArchivo(n, o) { if (!S.cal) return Audio.playFile(n, o); }
function callarArriba() {
  ambienteZona(Audio, 0); pistaBioma(null);
  if (S.rainSnd) { try { S.rainSnd.src.stop(); } catch {} S.rainSnd = null; }
}
function pistaBioma(zona) {
  if (!Audio.ctx) return;
  if (!pistasCargadas && zona) { pistasCargadas = true; for (const n of Object.values(PISTAS)) Audio.loadFile(n, `./plaza/${n}.mp3?v=1`); }
  const k = Audio.sfxOn && zona && PISTAS[zona] && Audio.files[PISTAS[zona]] ? zona : null;
  if ((pista?.k || null) === k) return;
  if (pista) { const {src, g} = pista.n, t0 = Audio.ctx.currentTime; g.gain.cancelScheduledValues(t0); g.gain.setValueAtTime(g.gain.value, t0); g.gain.linearRampToValueAtTime(0, t0 + 2.5); try { src.stop(t0 + 2.6); } catch {} pista = null; }
  if (k) { const n = Audio.loop(PISTAS[k], PISTA_VOL); if (n) pista = {k, n}; }
}
const SUSURROS = ['...¿quién anda?...', '...no pises las flores...', '...aquí también caí yo...', '...vuelve antes de la luna...', '...te estaba esperando...', '...shh...', '...más allá, más allá...', '...¿me trajiste algo?...'];
// Afuera las bestias gruñen y se quejan con las mismas voces de las mazmorras (se cargan la primera vez que sales).
const GRU = {zombi: 'z', zombiRojo: 'z', zombiPiedra: 'z', orco: 'o', sangre: 'b', demonio: 'd', brasa: 'a', arquero: 'a'};
const GRU_N = {z: 3, o: 2, b: 2, d: 2, a: 1}, MUERE = {z: ['zmuere1', 'zmuere2'], o: ['omuere'], b: ['bmuere'], d: ['dmuere'], a: ['amuere']}, GRITA = {z: ['zataque1', 'zataque2'], o: ['ogolpe1', 'ogolpe2'], b: ['bchillido'], d: ['dcarga'], a: ['aarco']};
let voces = false;
function cargarVoces() {
  if (voces || !Audio.ctx) return; voces = true;
  for (const n of ['topo', 'cava', 'campana', 'bala', 'galope', 'choque']) Audio.loadFile('c-' + n, `./plaza/c-${n}.mp3?v=1`);
  for (const [g, n] of Object.entries(GRU_N)) for (let i = 1; i <= n; i++) Audio.loadFile('x-' + g + 'gru' + i, `./calabozo/x-${g}gru${i}.mp3?v=4`);
  for (const n of [...Object.values(MUERE), ...Object.values(GRITA)].flat()) Audio.loadFile('x-' + n, `./calabozo/x-${n}.mp3?v=4`);
}
function voz(k, cual, vol) { // cual: 'gru', 'grita' (al avisar el golpe) o 'muere'; devuelve false si aún no hay voz para esa bestia
  if (SOMBRAS[k]?.cri) { if (cual === 'muere') sonarArchivo(k === 'topo' ? 'c-topo' : 'c-bala', {vol}); return true; }
  const g = GRU[k]; if (!g || vol <= 0.01) return false;
  const L = cual === 'muere' ? MUERE[g] : GRITA[g], n = cual === 'gru' ? g + 'gru' + (1 + Math.floor(Math.random() * GRU_N[g])) : L[Math.floor(Math.random() * L.length)];
  if (!Audio.files['x-' + n]) return false;
  sonarArchivo('x-' + n, {vol}); return true;
}
// Mientras dura la luna roja afuera suena la canción de batalla; al pasar, o al entrar a otro mapa, vuelve la de siempre.
function musicaLuna(on) { S.tz.musLuna = on; Audio.tema(on ? M_BATALLA : $('herrero').hidden ? M_PLAZA : M_TIENDA); }
function drawFx(f, t) {
  const k = Math.max(0, (t - f.start) / (f.until - f.start));
  switch (f.kind) {
    case 'hoja': dibujaHoja(FX_HOJA[f.h], Math.floor((t - f.start) / 45), f.fila, f.x, f.y, f.flip); break;
    case 'menaRota': MINAS.dibujarRevienta(ctx, f.k, f.x, f.y, t - f.start); break;
    case 'arbolCae': { // gira sobre su pie (cae a los 8 cuadros con un saltito), queda tendido y se desvanece entre el polvo
      const c = Math.floor((t - f.start) / 45);
      if (c < 22) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate((f.flip ? -1 : 1) * 88 * Math.PI / 180 * Math.min(1, c / 8) ** 2);
        if (c > 11) ctx.globalAlpha = Math.max(0, 1 - (c - 11) / 9);
        TZ.dibujarArbol(ctx, f.ka, -0.5, c === 8 ? -1 : 0, 31, 43, drawFrame); ctx.restore();
      }
      dibujaHoja(FX_HOJA.arbolCae, c, f.fila, f.x, f.y, f.flip); break; }
    case 'pv': dibujarPv(ctx, f.n, f.x, f.y, t - f.start, f); break;
    case 'agarra': drawAgarra(f, t); break;
    case 'sube': ctx.globalAlpha = 1 - k; drawFrame(ctx, 'item_' + f.k, f.x - 8, f.y - 40 - k * 18); ctx.globalAlpha = 1; break;
    case 'chispas': case 'estallido': {
      const n = f.kind === 'estallido' ? 6 : 3, r = f.kind === 'estallido' ? 18 : 9;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; drawFrame(ctx, 'chispa' + Math.min(15, Math.floor(k * 16)), f.x + Math.cos(a) * r * k - 12, f.y + Math.sin(a) * r * 0.6 * k - 14); }
      break;
    }
    case 'explosion': {
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = i ? 16 : 0; drawFrame(ctx, 'chispa' + Math.min(15, Math.floor(k * 16 + i % 3)), f.x + Math.cos(a) * r - 12, f.y + Math.sin(a) * r * 0.6 - 18); }
      if (k < 0.25) { ctx.fillStyle = 'rgba(255,240,200,' + (0.8 - k * 3) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y - 4, 26 * (k * 4), 0, 7); ctx.fill(); }
      break;
    }
    case 'llamas': for (let i = 0; i < 4; i++) drawFrame(ctx, 'item_fuego', f.x - 8 + (i - 1.5) * 8, f.y - 16 - Math.sin(k * Math.PI + i) * 4 - k * 6); break;
    case 'estrella': { // la estrella cae en diagonal con su cola y se aplasta en un destello
      const v = Math.min(1, k / 0.55), sx = f.x + 130 * (1 - v), sy = f.y - 8 - 230 * (1 - v);
      if (k < 0.55) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const q = i * 0.06; ctx.globalAlpha = 0.7 - i * 0.11; ctx.fillStyle = i ? '#f7c548' : '#fff8e6'; const s = i ? 2 : 3; ctx.fillRect(Math.round(sx + 130 * q) - s / 2, Math.round(sy - 230 * q) - s / 2, s, s); } ctx.restore(); }
      else { const w = (k - 0.55) / 0.45, a = 1 - w; ctx.fillStyle = `rgba(255,243,160,${a * 0.6})`; ctx.beginPath(); ctx.ellipse(f.x, f.y - 4, 8 + w * 26, 3 + w * 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(255,248,230,${a})`; const r = Math.round(3 + w * 10); ctx.fillRect(f.x - r, f.y - 9, r * 2 + 1, 1); ctx.fillRect(f.x, f.y - 9 - r, 1, r * 2 + 1); }
      break;
    }
    case 'geiser': { // grietas que se ponen al rojo donde va a salir fuego (el círculo es todo lo que alcanza)
      const p2 = 0.5 + 0.5 * Math.sin(t / (k > 0.7 ? 40 : 90));
      ctx.fillStyle = `rgba(255,${Math.round(110 - 60 * k)},40,${0.12 + 0.3 * k})`; ctx.beginPath(); ctx.ellipse(f.x, f.y, 16 * (0.4 + 0.6 * k), 9 * (0.4 + 0.6 * k), 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(255,140,60,${0.4 + 0.4 * p2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(f.x, f.y, 16, 9, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = `rgba(255,220,140,${0.5 + 0.5 * p2})`; for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; ctx.fillRect(Math.round(f.x + Math.cos(a) * 5 * k), Math.round(f.y + Math.sin(a) * 3 * k), 2, 1); ctx.fillRect(Math.round(f.x + Math.cos(a) * 9 * k), Math.round(f.y + Math.sin(a) * 5 * k), 1, 1); }
      if (Math.random() < 0.3) trozos(f.x + (Math.random() - 0.5) * 20, f.y - 2, ['#ff8a3a', '#ffd07a'], 1, 0.4);
      break;
    }
    case 'pilar': { // columna de luz que sube del santuario al rezar
      const a = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8, w = 6 + 6 * (1 - k);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.5; ctx.fillStyle = f.col; ctx.fillRect(Math.round(f.x - w / 2), Math.round(f.y - 90), Math.round(w), 82);
      ctx.globalAlpha = a * 0.8; ctx.fillRect(Math.round(f.x - 1), Math.round(f.y - 96), 2, 90); ctx.globalAlpha = a * 0.35; ctx.beginPath(); ctx.ellipse(f.x, f.y - 4, 16 * (0.5 + k), 5 * (0.5 + k), 0, 0, 7); ctx.fill(); ctx.restore(); break;
    }
    case 'orbe': { // la bola de magia vuela en arco desde la mano hasta donde marcó
      const x = f.x + (f.x1 - f.x) * k, y = f.y + (f.y1 - 4 - f.y) * k - Math.sin(k * Math.PI) * 16;
      if (S.map === 'tierras') { SK.anillo(ctx, Math.round(x), Math.round(y), 1, t); break; } // afuera, las balas enemigas son anillos rojos como en Soul Knight
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = f.col; ctx.globalAlpha = 0.45; ctx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6);
      ctx.globalAlpha = 1; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); ctx.restore(); break;
    }
    case 'flecha': { // la flecha cruza la línea que avisó, con una estela que se apaga
      const ca = Math.cos(f.a), sa = Math.sin(f.a), hx = f.x + ca * f.largo * Math.min(1, k * 1.6), hy = f.y + sa * f.largo * Math.min(1, k * 1.6);
      if (S.map === 'tierras') { // afuera: una cápsula roja con su estela, como las balas de jefe de Soul Knight
        if (k < 0.62) { ctx.fillStyle = 'rgba(255,58,74,.35)'; for (let d = 2; d < 10; d += 2) ctx.fillRect(Math.round(hx - ca * d * 1.2), Math.round(hy - sa * d * 1.2), 1, 1); SK.capsula(ctx, Math.round(hx), Math.round(hy), f.a, 1); }
        break;
      }
      ctx.strokeStyle = `rgba(255,236,190,${0.55 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(f.x + ca * 6, f.y + sa * 6); ctx.lineTo(hx, hy); ctx.stroke();
      if (k < 0.62) { ctx.strokeStyle = '#5a3a24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx - ca * 7, hy - sa * 7); ctx.lineTo(hx, hy); ctx.stroke(); ctx.fillStyle = '#e8e2d0'; ctx.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 2); }
      ctx.lineWidth = 1; break;
    }
    case 'tajo': {
      ctx.strokeStyle = 'rgba(255,248,230,' + (1 - k) + ')'; ctx.lineWidth = 2; ctx.beginPath();
      const s = f.flip ? -1 : 1; ctx.arc(f.x - s * 10, f.y, 14, s > 0 ? -1.2 : Math.PI - 0.6, s > 0 ? 0.6 + k : Math.PI + 1.2 - k); ctx.stroke();
      break;
    }
    case 'pisada': {
      const a = 1 - k, x = Math.round(f.x), y = Math.round(f.y);
      if (f.z === 'ruinas') { ctx.strokeStyle = `rgba(170,215,230,${0.55 * a})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, 2 + k * 7, 1 + k * 3, 0, 0, 7); ctx.stroke(); if (k < 0.4) { ctx.fillStyle = `rgba(210,240,250,${0.8 * a})`; ctx.fillRect(x - 3, y - 2 - Math.round(k * 10), 1, 1); ctx.fillRect(x + 3, y - 1 - Math.round(k * 8), 1, 1); } }
      else if (f.z === 'quemada') { for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(${i ? '90,80,78' : '120,108,100'},${0.55 * a})`; ctx.fillRect(x - 3 + i * 3, Math.round(y - 1 - k * (3 + i * 2)), 2, 2); } if (f.ph > 5.5) { ctx.fillStyle = `rgba(255,150,60,${a})`; ctx.fillRect(x + 1, Math.round(y - 2 - k * 12), 1, 1); } }
      else if (f.z === 'bruma') { ctx.fillStyle = `rgba(220,230,240,${0.16 * a})`; ctx.beginPath(); ctx.ellipse(x + Math.sin(f.ph + k * 3) * 3, y - 1 - k * 3, 4 + k * 6, 1.5 + k * 1.5, 0, 0, 7); ctx.fill(); }
      else if (f.ph > 3.5) { ctx.fillStyle = `rgba(150,200,110,${0.7 * a})`; ctx.fillRect(x - 2, Math.round(y - 2 - k * 5), 1, 2); ctx.fillRect(x + 2, Math.round(y - 1 - k * 4), 1, 1); }
      break;
    }
    case 'polvo': for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.7 * (1 - k); ctx.fillStyle = i % 2 ? '#e8d6b0' : '#fff8e6'; const r = 2 + k * 6; ctx.fillRect(Math.round(f.x + Math.cos(i * 1.7) * r), Math.round(f.y - 2 - k * 4 + Math.sin(i * 2.3) * r * 0.4), 2, 2); } ctx.globalAlpha = 1; break;
    case 'puño': { // jab: el puño sale rápido en la dirección del golpe, con líneas de velocidad y un ¡pum! al llegar
      const a = f.a ?? 0, ux = Math.cos(a), uy = Math.sin(a) * 0.85, ext = (k < 0.35 ? k / 0.35 : Math.max(0, 1 - (k - 0.35) / 0.5)) * 13;
      const px = Math.round(f.x + ux * (5 + ext)), py = Math.round(f.y + uy * (5 + ext));
      if (k < 0.45) { ctx.fillStyle = 'rgba(255,248,230,.75)'; for (let i = -1; i <= 1; i++) { const ox = -uy * i * 3, oy = ux * i * 3; for (let d = 4; d < 4 + 6 - Math.abs(i) * 2; d++) ctx.fillRect(Math.round(px - ux * d + ox), Math.round(py - uy * d + oy), 1, 1); } }
      if (k > 0.25 && k < 0.65) { const r = 4 + (k - 0.25) * 18; ctx.fillStyle = k < 0.45 ? '#fff8e6' : '#f7c548'; for (let i = 0; i < 6; i++) { const b = a + i * Math.PI / 3; ctx.fillRect(Math.round(px + ux * 3 + Math.cos(b) * r), Math.round(py + uy * 3 + Math.sin(b) * r * 0.8), 2, 2); } }
      if (k < 0.85) { ctx.fillStyle = '#2a1c28'; ctx.fillRect(px - 3, py - 3, 7, 7); ctx.fillStyle = '#fff8e6'; ctx.fillRect(px - 2, py - 2, 5, 5); ctx.fillStyle = '#d9bf8c'; ctx.fillRect(px - 2 + (ux > 0 ? 3 : 0), py - 2, 1, 5); ctx.fillRect(px - 2, py + 2, 5, 1); }
      break;
    }
  }
}
// Globo de vidrio sobre el mundo: noche translúcida, línea dorada y un piquito hacia quien habla (en `cola`).
function vidrio(x, y, w, h, u, cola = null, tono = 'oscuro') {
  x = Math.round(x); y = Math.round(y); const pw = Math.max(6, Math.round(w / u)), ph = Math.max(6, Math.round(h / u)); pinta(ctx, piezaBoton(pw, ph, tono), x, y, u);
  if (cola === null) return;
  const c = Math.max(4, Math.min(pw - 5, Math.round((cola - x) / u))), F = 'rgba(20,22,36,.8)', L = '#9c8660';
  pinta(ctx, [[c - 2, ph - 2, 5, 1, F], [c - 3, ph - 2, 1, 1, L], [c + 3, ph - 2, 1, 1, L], [c - 2, ph - 1, 1, 1, L], [c - 1, ph - 1, 3, 1, F], [c + 2, ph - 1, 1, 1, L], [c - 1, ph, 1, 1, L], [c, ph, 1, 1, F], [c + 1, ph, 1, 1, L], [c, ph + 1, 1, 1, '#e6d3a3']], x, y, u);
}
function globo(x, y, w, h, u) { vidrio(x, y, w, h, u, x + w / 2); }
function emoteBubble(name, x, bottom, age) {
  const [w, h] = iconSize(name), s = Math.max(2, Math.round(zoom * 0.9)), pop = age < 160 ? age / 160 : 1;
  const bw = (w + 4) * s * pop, bh = (h + 4) * s * pop, bx = x - bw / 2, by = bottom - bh - s * 3;
  vidrio(bx, by, bw, bh, s, x);
  if (pop === 1) drawIcon(ctx, name, bx + 2 * s, by + 2 * s + (name === 'baile' ? Math.round(Math.sin(age / 120)) * s : 0), s);
}
// Carteles sobre cada jugador: el nombre y, encima, corona, vida y gesto. Si dos carteles se tapan, el de atrás
// sube encima del de adelante y se desliza a su lugar; los globos de chat van al final y esquivan los carteles.
let placed = [], tagT = 0;
const cercaDeNpc = (p) => {
  const cerca = (x, y) => Math.abs(p.x - x) < 34 && Math.abs(p.y - y) < 26;
  if (S.map === HERRERO.map && cerca(HERRERO.x - 8, HERRERO.y)) return true;
  if (S.map === BARRIO) { if (VECINOS.some((v) => cerca(v.x, v.y))) return true; if (S.mercAqui && cerca(MERCADER.x + 22, MERCADER.y)) return true; }
  return false;
};
function drawTags(t, SX, SY) {
  const nameSize = letra(Math.max(11 * dpr, zoom * 6)), o = Math.max(1, Math.round(zoom / 2.5));
  const cs = Math.max(2, Math.round(zoom * 0.7)), es = Math.max(2, Math.round(zoom * 0.9));
  ctx.font = `${nameSize}px ${FONT}`;
  const m = ctx.measureText('ÁÑgjy'), asc = m.actualBoundingBoxAscent + o, desc = m.actualBoundingBoxDescent + 2 * o;
  const tags = [];
  for (const p of scenePlayers().values()) {
    const ko = p.ko && t >= p.ko.start;
    const px = ko ? p.ko.x0 : p.x, py = ko ? p.ko.y0 : p.y, big = t < p.giantUntil ? 2 : 1;
    const x = SX(px), top = SY(py - Math.max(((p.sit ? 18 : 25) + (p.mont && !ko ? 9 : 0) + (S.map === JEFE.map && S.nido?.oro === p.id ? 21 : 0)) * big, ko ? 0 : FR.altoMano(p))), hp = hpOf(p, t);
    const bar = S.mode === 'game' && hp < maxOf(p) && !ko, emote = p.emote && t < p.emoteUntil;
    // la caja del cartel: desde lo más alto (gesto, vida o corona; si no hay, la letra) hasta la sombra del nombre
    let y = top - nameSize - zoom * 2, w = ctx.measureText(p.name).width + 2 * o;
    if (p.crown) { y -= 8 * cs; w = Math.max(w, 9 * cs); }
    if (bar) { y -= zoom * 3; w = Math.max(w, zoom * 17); }
    if (emote) { y -= zoom * 16; w = Math.max(w, (iconSize(p.emote)[0] + 4) * es); }
    const y0 = p.crown || bar || emote ? y : top - zoom - asc;
    tags.push({p, x, top, hp, bar, emote, caja: {id: p, x: x - w / 2, y: y0, w, h: top - zoom + desc - y0, antes: p.tagMeta, fijo: p.id === S.me}});
  }
  const metas = apilarNombres(tags.map((g) => g.caja), {gap: Math.max(2, Math.round(zoom / 2)), pega: zoom * 1.5});
  const dt = t - tagT; tagT = t;
  placed = []; // carteles y globos ya dibujados en este cuadro
  for (const g of tags) {
    const {p, x, hp} = g;
    p.tagMeta = metas.get(p); p.tagDy = suavizar(p.tagDy, p.tagMeta, dt);
    const d = Math.round(p.tagDy), top = g.top + d;
    // tu nombre se aparta (casi transparente) cuando estás pegado a un vecino, el herrero o el comerciante, para no taparlos
    const tapaNpc = p.id === S.me && cercaDeNpc(p);
    if (tapaNpc) ctx.globalAlpha = 0.3;
    if (!(t - (p.agarraT ?? -1e9) < 780)) pixelText(ctx, p.name, x, top - zoom, nameSize, {fill: p.id === S.me ? '#f7c548' : '#fff8e6', px: Math.max(1, zoom / 2.5)});
    ctx.globalAlpha = 1;
    if (p.tranquilo) { const w2 = ctx.measureText(p.name).width / 2; drawIcon(ctx, 'hoja', x - w2 - 9 * cs * 0.8, top - zoom - nameSize * 0.75, cs * 0.8); }
    let y = top - nameSize - zoom * 2;
    if (p.crown) { drawIcon(ctx, 'corona', x - 4.5 * cs, y - 6 * cs, cs); y -= 8 * cs; }
    if (g.bar) { // barra de vida chica
      const w = zoom * 16, h = Math.max(3, zoom * 1.5);
      ctx.fillStyle = '#2a1c28'; ctx.fillRect(Math.round(x - w / 2 - zoom / 2), Math.round(y), Math.round(w + zoom), Math.round(h + zoom));
      ctx.fillStyle = '#5a4a5a'; ctx.fillRect(Math.round(x - w / 2), Math.round(y + zoom / 2), Math.round(w), Math.round(h));
      ctx.fillStyle = hp <= 2 ? '#e0464f' : '#63d46b'; ctx.fillRect(Math.round(x - w / 2), Math.round(y + zoom / 2), Math.round(w * hp / maxOf(p)), Math.round(h));
      y -= zoom * 3;
    }
    if (g.emote) { emoteBubble(p.emote, x, y, t - p.emoteAt); y -= zoom * 16; }
    g.bottom = y; placed.push({...g.caja, y: g.caja.y + d});
  }
  // un globo de alguien que no está en pantalla no se pega al borde: simplemente no se dibuja
  for (const g of tags) if (g.p.say && t < g.p.sayUntil && g.x > -10 && g.x < cv.width + 10 && g.top > 0 && g.top < cv.height + 10) speech(g.p, g.x, g.bottom, t);
}
function speech(p, x, bottom, t) {
  const fs = 11 * Math.max(1, Math.ceil(Math.max(12 * dpr, zoom * 6.5) / 11)), shown = Math.floor((t - p.sayAt) / 28);
  ctx.font = `${fs}px ${FONT}`;
  const maxW = Math.min(cv.width * 0.4, zoom * 110), words = p.say.split(' '), lines = []; let line = '';
  for (const w of words) { const tt = line ? line + ' ' + w : w; if (ctx.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }
  if (line) lines.push(line);
  // el globo tiene su tamaño final; el texto aparece letra por letra
  let left = shown; const visible = lines.map((l) => { const s = l.slice(0, Math.max(0, left)); left -= l.length + 1; return s; });
  const pad = Math.round(zoom * 2.5), lh = Math.round(fs * 1.05), w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + pad * 2, h = lines.length * lh + pad * 1.4;
  const bx = Math.max(4, Math.min(cv.width - w - 4, x - w / 2)), s = Math.max(2, Math.round(zoom / 2)), gap = s * 2;
  // si choca con otro globo o con un cartel, sube por encima
  const by = subirHastaLibre({x: bx, y: bottom - h - zoom * 3, w, h}, placed, gap);
  placed.push({x: bx, y: by, w, h});
  vidrio(bx, by, w, h, s, x);
  ctx.fillStyle = CR.txt; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  visible.forEach((l, i) => ctx.fillText(l, Math.round(bx + pad), Math.round(by + pad * 0.5 + (i + 1) * lh - fs * 0.15)));
}

// ---------- menú (dibujado en el lienzo) ----------
function menuItems() {
  if (S.sub === 'press') return [];
  return [
    {id: 'jugar', label: S.logged ? (S.mode === 'menu' && S.entered ? 'Volver' : 'Jugar') : 'Iniciar sesión'},
    ...(S.logged ? [{id: 'coleccion', label: 'Colección'}] : []),
    {id: 'novedades', label: 'Novedades'},
    {id: 'opciones', label: 'Opciones'},
  ];
}
// El título (art/ui/titulo.py) y las opciones van en una columna de noche a la izquierda; la Plaza se ve a la derecha.
const TITULO = new Image(); TITULO.src = './plaza/titulo.png?v=1';
function drawMenu(t) {
  const W = cv.width, H = cv.height;
  const u = Math.max(2, Math.round(Math.min(W / 440, H / 230))), f2 = 11 * Math.max(1, u - 1), z = Math.max(2, Math.round(Math.min(W * 0.36 / 145, H * 0.24 / 36)));
  const g = ctx.createLinearGradient(0, 0, W * 0.72, 0);
  for (const [k, a] of [[0, 0.9], [0.45, 0.72], [1, 0.12]]) g.addColorStop(k, `rgba(11,12,26,${a})`);
  ctx.fillStyle = 'rgba(11,12,26,.22)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // motas de luz que suben despacio
  if (S.petals.length < 26) S.petals.push({x: Math.random() * W, y: H * (0.3 + Math.random() * 0.8), v: 0.15 + Math.random() * 0.35, ph: Math.random() * 6, t0: t, dura: 4000 + Math.random() * 5000, c: Math.random() < 0.6 ? '#f0dfae' : '#9fe0ff'});
  for (const p of S.petals) { const k = (t - p.t0) / p.dura; p.y -= p.v * u * 0.35; p.x += Math.sin(t / 1400 + p.ph) * u * 0.08; ctx.globalAlpha = Math.max(0, Math.min(1, k * 5, (1 - k) * 3)) * (0.5 + 0.4 * Math.sin(t / 260 + p.ph)); ctx.fillStyle = p.c; const l = p.ph > 4.6 ? u : Math.max(1, u >> 1); ctx.fillRect(Math.round(p.x), Math.round(p.y), l, l); }
  ctx.globalAlpha = 1; S.petals = S.petals.filter((p) => t - p.t0 < p.dura);
  const items = S.sub === 'press' ? [] : menuItems(), bw = 112, bh = 24, gap = 4, lista = (items.length ? items.length * (bh + gap) - gap : 22) * u;
  const tw = 145 * z, th = 36 * z, bloque = th + 26 * u + lista, x0 = Math.round(Math.max(18 * dpr, W * 0.07)), y0 = Math.round(Math.max(8 * u, (H - bloque) * 0.46));
  if (TITULO.complete && TITULO.width) { ctx.imageSmoothingEnabled = false; ctx.drawImage(TITULO, x0, y0, TITULO.width * z, TITULO.height * z); }
  // la línea dorada con su rombo y, debajo, de quién es
  const ly = y0 + th + 3 * u; pinta(ctx, separador(Math.round(tw / u), 'inicio'), x0, ly, u);
  pixelText(ctx, 'Chicken Love You • Mi Jornada', x0 + 9 * u, ly + 17 * u, f2, {align: 'left', fill: CR.txt2, stroke: 'rgba(10,11,24,.7)', px: Math.max(1, Math.round(dpr / 2))});
  const oy = ly + 24 * u;
  if (!items.length) {
    const a = 0.55 + 0.45 * Math.sin(t / 420); ctx.globalAlpha = a; pinta(ctx, rombo(2, 2, 2, CR.claro, CR.chispa), x0 + 2 * u, oy + 6 * u, u); ctx.globalAlpha = 1;
    pixelText(ctx, 'Toca para empezar', x0 + 13 * u, oy + 12 * u, 11 * u, {align: 'left', fill: CR.chispa, stroke: '#12142a', px: u});
    S.menuButtons = [];
  } else S.menuButtons = items.map((it, i) => {
    const sel = i === S.menuSel, bx = x0, by = oy + i * (bh + gap) * u;
    pinta(ctx, piezaBoton(bw, bh, sel ? 'claro' : 'oscuro'), bx, by, u);
    pinta(ctx, sel ? rombo(2, 2, 2, '#8a6f42', '#5a4730') : romboLleno(1, 1, 1, CR.linea), bx + (sel ? 8 : 9) * u, by + (sel ? 10 : 11) * u, u);
    pixelText(ctx, it.label, bx + 18 * u, by + 16 * u, 11 * u, {align: 'left', fill: sel ? CR.tinta : CR.txt, stroke: null});
    if (it.id === 'novedades' && hayNovedades()) { const k = Math.sin(t / 260) > 0 ? 2 : 1; pinta(ctx, romboLleno(3, 3, k + 1, '#e0464f'), bx + (bw - 14) * u, by + 9 * u, u); }
    return {id: it.id, x: bx / dpr, y: by / dpr, w: bw * u / dpr, h: bh * u / dpr};
  });
  pixelText(ctx, 'Arte: Pixel Plains por SnowHex', W - 10 * dpr, H - 9 * dpr, f2, {align: 'right', fill: 'rgba(214,206,190,.6)', stroke: null});
}
function menuAction(id) {
  sonar('abrir');
  if (id === 'jugar') { if (!S.logged) { location.href = './'; return; } enterGame(); }
  else if (id === 'calabozo') { enterGame(); abrirPortal(); }
  else openSheet(id);
}
function enterGame(toque = true) {
  closeSheets();
  S.mode = 'game'; S.entered = true; document.body.classList.replace('en-menu', 'en-juego'); Audio.setLevel(0.28);
  connect(); send({t: 'pausa', on: 0});
  if (toque) pantallaCompleta();
  novedadesAlEntrar();
  snapCamera = true; quizaAdopcion();
}
// La adopción (plaza-adopcion.js): la primera vez que entras sin mascota se abre el claro y eliges una, una sola vez.
// La ventana no se cierra hasta sellar el pacto; si alguien recarga sin elegir, vuelve a salir al entrar.
function quizaAdopcion() {
  if (S.adopcion || S.adopcionVista || S.masc || !S.joined || S.mode !== 'game' || S.cal || S.antesala?.abierta || firstMe) return;
  S.adopcionVista = true; S.adopcion = true; S.keys.clear(); S.joy = null;
  MASC.cargar();
  MASC.abrirRegalo((id, nombre) => send({t: 'mascota', id, nombre}), {alCerrar: () => { S.adopcion = false; S.keys.clear(); }}).catch((e) => { console.error(e); S.adopcion = false; });
}
// En celular: pantalla completa y horizontal (donde el navegador lo permite; solo después de un toque).
function pantallaCompleta() {
  if (matchMedia('(pointer:coarse)').matches && !document.fullscreenElement) document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
}
// Calabozo: zona de batalla encima de la plaza (pantalla propia); el servidor abre y paga la partida.
// el portal del bosque: la antesala con las piedras del grupo (antesala.js)
function abrirPortal() {
  if (S.antesala?.abierta || S.cal) return;
  closeSheets(); soltarCuerpo(S); sonar('abrir');
  S.antesala = abrirAntesala({S, send, Audio, portal: PORTAL_IMG, alBajarSolo: () => abrirCalabozo(), alCerrar: () => { S.antesala = null; }});
}
function abrirCalabozo(maz, grupo = null, practica = false) {
  if (S.cal) return;
  const go = () => {
    if (!S.joined) { setTimeout(go, 200); return; }
    FG.cerrar(); flushMove(now0(), true); soltarCuerpo(S); send({t: 'abajo', on: 1}); // el cuerpo queda en la entrada sin que lo toquen (y sin seguir un camino que llevaba)
    S.cal = iniciarCalabozo({S, send, Audio, G, drawChar, pixelText, pixelBox, FONT, FAM, TEMPLATES, cortes: {get img() { return CORTES.img.complete ? CORTES.img : null; }, get json() { return CORTES.map; }},
      fx: {estiloEfecto, claveCorte, dibujarCorte, dibujarCorteSprite, dibujarBala, dibujarImpacto, dibujarArmaEnMano},
      maz, grupo, practica, hora: () => (skyCache.at ? skyCache.h : chileHour()), alSalir: () => { S.cal = null; send({t: 'abajo', on: 0}); }, otraVez: (k) => setTimeout(() => abrirCalabozo(k ?? maz), 50)}); // «otra vez» desde un arco de las Tierras vuelve a empezar en la etapa de ese arco
  };
  go();
}
function openMenu() { if (S.entered) { send({t: 'pausa', on: 1}); guardarAvisos(); } S.mode = 'menu'; S.sub = 'main'; S.menuSel = 0; document.body.classList.replace('en-juego', 'en-menu'); closePop(); Audio.setLevel(0.55); S.keys.clear(); S.joy = null; }
function connect() { if (net) return; net = DEMO ? demoNet() : wsNet(); if (DEMO) netState('ok'); }
function startFromPress() { Audio.unlock(); S.sub = 'main'; sonar('abrir'); if (S.logged) connect(); }

// ---------- la fuente de los deseos (animación del gacha) ----------
// La fuente: un tiro o diez. El legendario tiene su propia entrada (silueta, destello, lluvia de oro).
const GACHA_PASO = 170; // ms entre cartas del tiro de 10
function gachaRevela(g) { return g.rarity === 3 ? 3600 : 2100; }
function silueta(c, color) {
  const cv = charCanvas(c, {}), g = cv.getContext('2d');
  g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, cv.width, cv.height); return cv;
}
function startGacha(m) {
  closeSheets(); S.gacha = {...m, start: now0(), done: false, oro: []};
  const g = S.gacha, R = gachaRevela(g), T = (f, ms) => setTimeout(() => { if (S.gacha === g) f(); }, ms);
  if (g.rarity === 3) { g.sil = silueta(g.c, '#0d0a14'); g.halo = silueta(g.c, '#f7c548'); }
  sonar('deseo'); T(() => sonar('tambor'), 500);
  if (g.rarity === 3) { T(() => sonar('tambor'), 1400); T(() => sonar('secreto'), 2100); T(() => sonar('alarma', {vol: 0.4}), 2900); }
  if (g.lista) {
    g.lista.forEach((x, i) => T(() => sonar(x.rarity >= 2 ? 'brillo' : 'moneda', {vol: x.rarity >= 2 ? 1 : 0.6}), R + i * GACHA_PASO));
    T(() => sonar(['comun', 'raro', 'epico', 'legendario'][g.rarity]), R + g.lista.length * GACHA_PASO);
  } else T(() => sonar(['comun', 'raro', 'epico', 'legendario'][g.rarity]), R);
  if (g.rarity === 3) T(() => sonar('victoria'), R + 250);
}
function drawGacha(t) {
  const g = S.gacha, W = cv.width, H = cv.height, u = Math.max(2, Math.round(Math.min(W / 220, H / 130))), e = t - g.start, col = RCOL[g.rarity];
  const leg = g.rarity === 3, R = gachaRevela(g);
  ctx.fillStyle = `rgba(14,10,20,${Math.min(leg && e > 2100 && e < R ? 0.97 : 0.88, e / 400)})`; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (leg && e > 900 && e < R + 400) { const m = e < R ? u * 0.5 * Math.min(4, (e - 900) / 500) : u * 4 * (1 - (e - R) / 400); ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m); }
  const cx = W / 2, base = H * 0.95, fs = u * 1.2, cyc = H * 0.42, sc0 = Math.floor(H * 0.3 / 24), cy0 = cyc + u * 8 - 12 * sc0;
  if (e < Math.min(2100, R)) drawFrame(ctx, 'fuente' + (Math.floor(t / 100) % 8), cx - 24 * fs, base - 64 * fs, false, fs);
  if (e < 900) { const k = e / 900; drawFrame(ctx, 'item_moneda', cx - 8 * u + (1 - k) * W * 0.3, base - 64 * fs - Math.sin(k * Math.PI) * H * 0.2 + (1 - k) * H * 0.2, false, u); }
  if (e > 900 && e < 2100) {
    const k = (e - 900) / 1200; ctx.globalAlpha = 0.3 + 0.5 * k; ctx.fillStyle = col;
    const bw = u * 6 + k * u * (leg ? 40 : 24); ctx.fillRect(cx - bw / 2, 0, bw, base - 50 * fs);
    if (leg) { ctx.globalAlpha = 0.6 * k; ctx.fillStyle = '#fff6d8'; ctx.fillRect(cx - bw / 6, 0, bw / 3, base - 50 * fs); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < (leg ? 12 : 6); i++) drawFrame(ctx, 'chispa' + Math.floor((e / 60 + i * 3) % 16), cx - 12 * u + Math.sin(i * 2 + e / 200) * u * (leg ? 34 : 20), base - 70 * fs - (i % 6) * u * 10 - (i >= 6 ? u * 6 : 0), false, u);
  }
  // Legendario: la silueta aparece mientras el oro se junta en el centro.
  if (leg && e >= 2100 && e < R) {
    const k = (e - 2100) / (R - 2100), sc = Math.max(1, sc0), fy = cyc + u * 8;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + t / 900, r = Math.max(W, H) * (1 - ((e / 700 + i * 0.37) % 1)); ctx.fillStyle = i % 2 ? '#f7c548' : '#fff1c2'; ctx.fillRect(cx + Math.cos(a) * r - u, cy0 + Math.sin(a) * r - u, u * 2, u * 2); }
    ctx.globalAlpha = Math.min(1, k * 2) * (0.5 + 0.5 * Math.abs(Math.sin(e / 160))); ctx.imageSmoothingEnabled = false;
    const s = 24 * sc, x0 = Math.round(cx - s / 2), y0 = Math.round(fy - s);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(g.halo, x0 + dx * u, y0 + dy * u, s, s);
    ctx.globalAlpha = Math.min(1, k * 2); ctx.drawImage(g.sil, x0, y0, s, s); ctx.globalAlpha = 1;
    if (k > 0.3) pixelText(ctx, '…', cx, fy + u * 14, u * 10, {fill: '#f7c548', px: u / 2});
    if (k > 0.75) { ctx.globalAlpha = (k - 0.75) / 0.25; ctx.fillStyle = '#fff6d8'; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.globalAlpha = 1; }
  }
  if (e >= R) {
    const k = Math.min(1, (e - R) / 300);
    if (g.rarity >= 2) for (let i = 0; i < (leg ? 16 : 12); i++) { ctx.save(); ctx.translate(cx, cy0); ctx.rotate(t / (leg ? 1100 : 1500) + i * Math.PI / (leg ? 8 : 6)); ctx.fillStyle = i % 2 ? (leg ? 'rgba(247,197,72,.32)' : 'rgba(192,126,240,.22)') : 'rgba(255,255,255,.1)'; ctx.fillRect(0, -u * 4, Math.max(W, H), u * 8); ctx.restore(); }
    if (leg) { // lluvia de oro
      if (g.oro.length < 60 && Math.random() < 0.6) g.oro.push({x: Math.random() * W, y: -u * 8, v: (0.6 + Math.random()) * u * 0.25, f: Math.random() * 16 | 0, m: Math.random() < 0.3});
      for (const o of g.oro) { o.y += o.v * 16; if (o.y > H) { o.y = -u * 8; o.x = Math.random() * W; } if (o.m) drawFrame(ctx, 'item_moneda', o.x, o.y, false, Math.max(1, u / 2)); else drawFrame(ctx, 'chispa' + ((o.f + Math.floor(t / 60)) % 16), o.x, o.y, false, Math.max(1, u / 2)); }
    }
    if (g.lista) drawGachaDiez(g, t, e - R, u, W, H, cx);
    else {
      ctx.globalAlpha = k * 0.9; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy0, Math.min(u * 30, H * 0.22) * k, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (e - R < 900) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = u * (20 + (e - R) / 20); drawFrame(ctx, 'chispa' + Math.min(15, Math.floor((e - R) / 56)), cx + Math.cos(a) * r - 12 * u, cyc - u * 14 + Math.sin(a) * r - 14 * u, false, u); }
      const sc = Math.max(1, Math.round(sc0 * (0.6 + 0.4 * k))), bounce = Math.abs(Math.sin(e / 300)) * u * 3;
      drawChar(ctx, g.c, 0, Math.floor(t / 125) % 8, cx, cyc + u * 8 - bounce, false, sc);
      const tam = leg ? u * (12 + Math.abs(Math.sin(e / 250)) * 2) : u * 10;
      pixelText(ctx, leg ? '¡' + RARITY_NAMES[3] + '!' : RARITY_NAMES[g.rarity], cx, cyc + u * 22, tam, {fill: col, px: u / 2});
      pixelText(ctx, g.dup ? `Repetido: +${g.refund} monedas` : '¡Nuevo compañero!', cx, cyc + u * 32, u * 7, {px: u / 2});
      if (g.lucky) pixelText(ctx, '¡La fuente te devolvió tu moneda!', cx, cyc + u * 40, u * 6, {fill: '#f7c548', px: u / 2});
    }
    if (leg && e - R < 600) { ctx.globalAlpha = 1 - (e - R) / 600; ctx.fillStyle = '#fff6d8'; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.globalAlpha = 1; }
    const fin = g.lista ? g.lista.length * GACHA_PASO + 500 : 500;
    if (e - R > fin && Math.floor(t / 500) % 2) pixelText(ctx, 'Toca para seguir', cx, H - u * 6, u * 6, {fill: '#d9bf8c', px: u / 2});
    g.done = e - R > fin;
  }
  ctx.restore();
}
// una casilla ya pintada, para no repetir sus puntos en cada cuadro
const casillas = new Map();
function casillaCv(n, q, viva, u) {
  const k = [n, q, viva, u].join(); let c = casillas.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = n * u; pinta(c.getContext('2d'), casilla(n, n, q, viva), 0, 0, u); casillas.set(k, c); }
  return c;
}
// Tiro de 10: las cartas salen una a una; la mejor brilla.
function drawGachaDiez(g, t, e, u, W, H, cx) {
  const q = Math.max(2, letra(u * 6) / 11), cols = 5, filas = Math.ceil(g.lista.length / cols), best = g.lista.findIndex((x) => x.c === g.c && x.rarity === g.rarity);
  const cs = Math.floor(Math.min(W * 0.9 / cols, H * 0.5 / filas) / q) * q, sc = Math.max(1, Math.floor((cs - u * 6) / 24)), gap = Math.max(2, u);
  const x0 = cx - (cols * cs + (cols - 1) * gap) / 2, y0 = H * 0.27;
  const nuevos = g.lista.filter((x) => !x.dup).length, vuelta = g.lista.reduce((a, x) => a + (x.refund || 0), 0);
  pixelText(ctx, g.rarity >= 2 ? '¡' + RARITY_NAMES[g.rarity] + '!' : RARITY_NAMES[g.rarity], cx, y0 - u * 9, u * 9, {fill: RCOL[g.rarity], px: u / 2});
  g.lista.forEach((x, i) => {
    const te = e - i * GACHA_PASO; if (te < 0) return;
    const k = Math.min(1, te / 160), x1 = x0 + (i % cols) * (cs + gap), y1 = y0 + Math.floor(i / cols) * (cs + gap), pop = (1 - k) * u * 4;
    ctx.globalAlpha = k; const n = Math.round(cs / q), viva = i === best && x.rarity >= 2, c = casillaCv(n, x.rarity + 2, viva, q); ctx.drawImage(c, Math.round(x1 - pop), Math.round(y1 - pop), cs + pop * 2, cs + pop * 2); ctx.globalAlpha = 1;
    if (x.rarity >= 2) { ctx.globalAlpha = 0.1 + 0.12 * Math.abs(Math.sin(t / 300 + i)); ctx.fillStyle = RCOL[x.rarity]; ctx.fillRect(x1 + 2 * q, y1 + 2 * q, cs - 4 * q, cs - 4 * q); ctx.globalAlpha = 1; }
    if (k >= 1) drawChar(ctx, x.c, 0, x.rarity >= 2 ? Math.floor(t / 125) % 8 : 0, x1 + cs / 2, y1 + cs - u * 4, false, sc);
    if (te < 300 && x.rarity >= 2) for (let j = 0; j < 4; j++) drawFrame(ctx, 'chispa' + Math.min(15, Math.floor(te / 20)), x1 + cs / 2 - 12 * u + Math.cos(j * 1.57) * cs * 0.4, y1 + cs / 2 - 14 * u + Math.sin(j * 1.57) * cs * 0.4, false, u);
    if (k >= 1) pixelText(ctx, x.dup ? `+${x.refund}` : 'NUEVO', x1 + cs / 2, y1 + cs - u * 2, u * 5, {fill: x.dup ? '#d9bf8c' : '#f7c548', px: u / 2});
  });
  if (e > g.lista.length * GACHA_PASO) pixelText(ctx, `${nuevos} nuevo${nuevos === 1 ? '' : 's'}${vuelta ? ` · +${vuelta} monedas` : ''}`, cx, y0 + filas * (cs + gap) + u * 6, u * 7, {px: u / 2});
}

// ---------- movimiento e interacción ----------
// Algo tapa el juego (mochila o una hoja abierta): no se camina ni se ataca debajo.
const tapadoMover = () => !!document.querySelector('.sheet:not([hidden])');
const tapado = () => tapadoMover() || FR.abierto();
const MOVER = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
// Lo que tu mascota puede oler en las Tierras: cofres escondidos que no abriste hoy, secretos que no hallaste y
// cristales callados en pie (y el cofre de una estrella caída). Se arma cada medio segundo (no cambia tan rápido).
let pistasM = {t: -1e9, l: []};
function pistasMascota(t) {
  if (t - pistasM.t < 500) return pistasM.l;
  const l = [];
  for (const c of TZ.COFRES) if (!c.campo && !S.tz.cofT?.includes(c.id)) l.push(c);
  for (const s of TZ.SECRETOS_TIERRAS) if (!S.tz.secT?.includes(s.id)) l.push({x: s.bx, y: s.by});
  for (const c of S.cosas.values()) if (c.k === 'recCristal' || c.est) l.push(c); // y el cofre que dejó una estrella
  for (const h of RM.lugares()) if (h.kind === 'hojaRm') l.push({x: h.x, y: h.y}); // y las hojas del plano de Remache, mientras dure el trato
  pistasM = {t, l}; return l;
}
function step(dt, t) {
  for (const p of scenePlayers().values()) {
    if (p.ko && t >= p.ko.start + 1300) { p.x = p.tx = p.ko.x; p.y = p.ty = p.ko.y; p.ko = null; p.hp = maxOf(p); p.hitAt = t; if (p.id === S.me) { S.sentX = p.x; S.sentY = p.y; S.path = null; sonar('revivir'); renderHearts(); snapCamera = true; S.flash = {start: t, color: '#000', dur: 600, hold: 160}; } addFx('chispas', p.x, p.y - 12, 600); }
    if (p.id === S.me) continue;
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    if (d < 0.5) { p.moving = false; p.x = p.tx; p.y = p.ty; continue; }
    const s = Math.min(d, (t < p.starUntil ? 120 : REMOTE_SPEED) * dt); p.x += dx / d * s; p.y += dy / d * s; p.moving = true;
    if (Math.abs(dx) > 0.5) p.flip = dx < 0;
  }
  MASC.seguirMascotas(scenePlayers(), dt, S.me, S.joined && S.map === 'tierras' ? pistasMascota(t) : null);
  if (!S.joined) stepMenuNPC(t);
  for (const m of S.sombras.values()) { // las sombras se deslizan hacia la última posición que mandó el servidor
    if (m.enMano || t - (m.sueltoT || -1e9) < 220) { m.moving = false; continue; } // lo llevas tú
    const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy);
    if (d > 60) { m.x = m.tx; m.y = m.ty; }
    m.moving = d > 0.6; if (m.moving) { const s = Math.min(d, Math.max(m.est === 'corre' ? 215 : 30, d * 8) * dt); m.x += dx / d * s; m.y += dy / d * s; if (Math.abs(dx) > 0.4) m.flip = dx < 0; m.vert = Math.abs(dy) > Math.abs(dx) * 1.2 ? Math.sign(dy) : 0; }
  }
  if (S.jefe) { const j = S.jefe, dx = j.tx - j.x, dy = j.ty - j.y, d = Math.hypot(dx, dy); if (d > 80) { j.x = j.tx; j.y = j.ty; } else if (d > 0.3) { const s = Math.min(d, Math.max(20, d * 6) * dt); j.x += dx / d * s; j.y += dy / d * s; } }
  if ((S.sombras.size || S.map === JEFE.map) && S.joined && t - (S.ticAt || 0) > 150) { S.ticAt = t; send({t: 'tic'}); } // latido: que las sombras sigan aunque estés quieto
  if (S.joined) PE.paso(dt, t); pintarEsp();
  stepAnimales(dt, t);
  pasoPuestos(t); PA.paso(t); PF.paso(); CO.paso(t);
  if (S.joined && S.mode === 'game' && t - (S.mercT || 0) > 5000) { S.mercT = t; const aqui = mercaderAqui(Date.now(), minutosMercader(S.pueblo.nivel)); if (aqui && S.mercAqui === false) toast('Llegó Panchito al Mercadillo con ofertas raras.', true); S.mercAqui = aqui; }
  for (const [id, b] of S.balas) if (t - b.t0 > b.alcance / b.v * 1000 + 1500) S.balas.delete(id); // por si se perdió el final
  if (S.balas.size && S.joined && t - (S.ticAt || 0) > 100) { S.ticAt = t; send({t: 'tic'}); } // latido: hace avanzar las balas
  if (S.golpesFx.length) S.golpesFx = S.golpesFx.filter((g) => t - g.t0 < g.dur);
  if ((S.ev || S.race || S.eg) && S.joined && t - S.evPing > 400) { S.evPing = t; send({t: 'ev'}); } // latido: hace avanzar la lluvia en el servidor
  if (S.ev?.phase === 'live' && t > S.ev.end + 8000) S.ev = null; // por si se perdió el final
  stepChicks(dt, t);
  const me = meP();
  if (!me || S.warping || S.mode !== 'game' || S.gacha || (me.ko && t >= me.ko.start) || tapadoMover() || cuerpoQuieto(S)) { if (me) me.moving = false; return; } // jugando abajo, el de arriba no camina, no recoge ni cruza bordes
  const speed = (t < S.speedUntil ? 110 : SPEED) * (S.combat?.speed || 1) * (CO.comida() === 'prisa' ? PRISA_PLATO : 1) * (S.tz.bend?.k === 'prisa' && S.tz.bend.hasta > Date.now() ? BENDICIONES_MUNDO.prisa.vel : 1) * (MONTURAS[me.mont]?.vel || 1);
  const freno = PE.freno(); if (!freno) { me.moving = false; flushMove(t, false); updateActButton(me); return; } // en plena maniobra mandan los pies de la maniobra
  if (S.empujon) { // te pegaron: un toquecito desde donde estás, sin quitarte los controles ni saltar a donde te tenía el servidor
    const e = S.empujon, k = Math.min(1, dt / Math.max(0.001, 0.09 - (t - e.t) / 1000)), vx = e.x * k, vy = e.y * k; e.x -= vx; e.y -= vy;
    if (walkable(S.map, me.x + vx, me.y)) me.x += vx; if (walkable(S.map, me.x, me.y + vy)) me.y += vy;
    if (k >= 1) { S.empujon = null; flushMove(t, true); }
  }
  let kx = 0, ky = 0;
  if (S.keys.has('arrowleft') || S.keys.has('a')) kx--; if (S.keys.has('arrowright') || S.keys.has('d')) kx++;
  if (S.keys.has('arrowup') || S.keys.has('w')) ky--; if (S.keys.has('arrowdown') || S.keys.has('s')) ky++;
  if (t < S.rodarUntil) { // rodada: 36 px hacia donde miras en 250 ms
    const v = 190 * dt, vx = Math.cos(S.rodarA) * v, vy = Math.sin(S.rodarA) * v;
    if (walkable(S.map, me.x + vx, me.y)) me.x += vx; if (walkable(S.map, me.x, me.y + vy)) me.y += vy;
    me.moving = true; flushMove(t, false); updateActButton(me); return;
  }
  let mag = (S.keys.has('c') ? 0.5 : 1); // C: caminar despacio, como con el joystick a medias
  if (!kx && !ky && S.joy?.active) { const [jx, jy, m] = joyVec(); if (m > 0) { kx = jx; ky = jy; mag = m; } }
  if (FR.abierto()) { if (kx || ky) FR.cerrar(); else { me.moving = false; return; } } // pescando o en el puesto: caminar es irse
  let moved = false;
  if (kx || ky) {
    S.path = null; S.goal = null;
    const l = Math.hypot(kx, ky), vx = kx / l * speed * mag * freno * dt, vy = ky / l * speed * mag * freno * dt;
    if (walkable(S.map, me.x + vx, me.y) && libreDeMena(me, me.x + vx, me.y)) { me.x += vx; moved = true; }
    if (walkable(S.map, me.x, me.y + vy) && libreDeMena(me, me.x, me.y + vy)) { me.y += vy; moved = true; }
    if (!PE.man.cargando()) { if (Math.abs(kx) > 0.2) me.flip = kx < 0; S.mira = Math.atan2(ky, kx); }
  } else if (S.path?.length) {
    const [tx, ty] = S.path[0], dx = tx - me.x, dy = ty - me.y, d = Math.hypot(dx, dy), s = speed * dt;
    if (d <= s) { me.x = tx; me.y = ty; S.path.shift(); } else { me.x += dx / d * s; me.y += dy / d * s; }
    if (Math.abs(dx) > 0.5) me.flip = dx < 0;
    if (d > 0.5) S.mira = Math.atan2(dy, dx);
    moved = true;
    if (!S.path.length) { S.path = null; flushMove(t, true); arrive(); }
  }
  { const c = conHerr() ? recursoDelante(me, S.mira) || recursoDelante(me) : null, pide = c && herrPara(c.k); S.apunta = c && (!pide || pide === S.mano) ? c.id : null; } // lo que vas a picar, con sus esquinas marcadas
  me.moving = moved;
  if (moved) {
    me.sit = false; me.dance = 0; flushMove(t, false); S.stillSince = t;
    if (t - S.stepAt > (t < S.speedUntil ? 170 : 260)) { S.stepAt = t; sonar(Math.random() < 0.5 ? 'paso' : 'paso2', {vol: 0.5}); }
  }
  for (const it of S.items.values()) {
    const d = Math.hypot(it.x - me.x, it.y - me.y);
    if (it.k !== 'moneda') { // las cosas se agarran a propósito: con el botón, o tocándolas (y caminas hasta ellas)
      if (S.goal?.item === it.id && !S.path && d < AGARRE) { S.goal = null; agarrar(it, true); }
      else if (d < 12 && !cabe(it.k) && t - (S.llenaT || -1e9) > 8000) { S.llenaT = t; toast('Tu mochila está llena.'); }
      continue;
    }
    if (d < 40 && (!it.de || t - it.t0 > 520) && !it.asked) { // las monedas vuelan solas hacia ti
      it.asked = true; it.tira = t; flushMove(t, true); send({t: 'take', id: it.id}); setTimeout(() => { it.asked = false; it.tira = 0; }, 1500);
    }
  }
  for (const s of SECRETS) if (s.map === S.map && !S.searched.has(s.id) && Math.hypot(s.x - me.x, s.y - me.y) <= s.r && t - S.stillSince > 1500) { S.searched.add(s.id); flushMove(t, true); send({t: 'search'}); }
  if (exitAt(S.map, me.x, me.y, 0)) { S.warping = true; S.warpT = t; S.path = null; flushMove(t, true); send({t: 'warp'}); setTimeout(() => { S.warping = false; }, 2500); }
  if (enPuerta(S.map, me.x, me.y)) { flushMove(t, true); irACasas(); }
  updateActButton(me);
}
function stepChicks(dt, t) {
  const me = meP();
  for (const c of S.chicks.values()) {
    if (t > c.die) { S.chicks.delete(c.id); continue; }
    if (c.follow && me) { if (Math.hypot(me.x - c.x, me.y - c.y) > 18) { c.tx = me.x + (me.flip ? 12 : -12); c.ty = me.y + 2; } }
    else if (t > c.next) {
      c.next = t + 1500 + Math.random() * 3000; const a = Math.random() * 6.28, r = 10 + Math.random() * 30, nx = c.x + Math.cos(a) * r, ny = c.y + Math.sin(a) * r;
      if (walkable(S.map, nx, ny)) { c.tx = nx; c.ty = ny; }
      if (Math.random() < 0.15 && me && Math.hypot(me.x - c.x, me.y - c.y) < 80) sonar(Math.random() < 0.5 ? 'cloc' : 'cloc2', {vol: 0.25});
    }
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
    if (d < 0.5) { c.moving = false; continue; }
    const s = Math.min(d, (c.follow ? 70 : 22) * dt), nx = c.x + dx / d * s, ny = c.y + dy / d * s;
    if (walkable(S.map, nx, ny) || c.follow) { c.x = nx; c.y = ny; c.moving = true; } else { c.tx = c.x; c.ty = c.y; }
    if (Math.abs(dx) > 0.3) c.flip = dx > 0;
  }
}
function stepMenuNPC(t) {
  if (!G.A) return;
  if (S.menuNPC.size === 0) for (let i = 0; i < 9; i++) {
    let x, y; do { x = 60 + Math.random() * (mapW('plaza') - 120); y = 170 + Math.random() * 310; } while (!walkable('plaza', x, y));
    S.menuNPC.set('n' + i, {id: 'n' + i, name: ['Valeria', 'Diego', 'Sofía', 'Mateo', 'Camila', 'Luis', 'Ana', 'Beto', 'Caro'][i], look: {c: [3, 12, 25, 31, 46, 51, 7, 22, 38][i]}, x, y, tx: x, ty: y, flip: false, hp: MAX_HP, hitAt: 0, say: '', sayUntil: 0, emote: null, emoteUntil: 0, hurtUntil: 0, dance: 0, swingAt: 0, giantUntil: 0, starUntil: 0, next: t + Math.random() * 3000});
  }
  for (const p of S.menuNPC.values()) {
    if (t < p.next) continue;
    p.next = t + 2500 + Math.random() * 4000;
    const r = Math.random();
    if (r < 0.6) {
      const path = findPath('plaza', p.x, p.y, p.x + (Math.random() - 0.5) * 120, p.y + (Math.random() - 0.5) * 80);
      if (path?.length === 1) { p.tx = path[0][0]; p.ty = path[0][1]; }
    } else if (r < 0.85) { p.emote = ['saludo', 'baile', 'risa', 'amor'][Math.floor(Math.random() * 4)]; p.emoteAt = t; p.emoteUntil = t + 2200; if (p.emote === 'baile') p.dance = t + 2400; }
  }
}
function flushMove(t, force) {
  const me = meP(); if (!me) return;
  const x = Math.round(me.x), y = Math.round(me.y);
  if (x === S.sentX && y === S.sentY) return;
  if (!force && t - S.lastSend < SEND_EVERY) return;
  if (!walkable(S.map, x, y)) return;
  S.lastSend = t; S.sentX = x; S.sentY = y; send({t: 'move', x, y});
}
// El camino de arriba de la plaza lleva a las casas (otra página: casa.html).
const enPuerta = (map, x, y, m = 0) => map === CASAS_DOOR.map && x >= CASAS_DOOR.x - m && x <= CASAS_DOOR.x + CASAS_DOOR.w + m && y >= CASAS_DOOR.y - m && y <= CASAS_DOOR.y + CASAS_DOOR.h + m;
function irACasas() {
  if (ARMERIA) return;
  if (S.yendo) return; S.yendo = true; S.warping = true; S.path = null; S.keys.clear(); S.joy = null;
  sonar('viaje'); const f = document.createElement('div'); f.className = 'fundido'; document.body.append(f);
  setTimeout(() => { location.href = DEMO ? './casa.html?demo' : './casa.html'; }, 280);
}
addEventListener('pageshow', (e) => { if (e.persisted && S.yendo) location.reload(); }); // volver con "atrás" a una página congelada
function walkTo(wx, wy, goal = null) {
  const me = meP(); if (!me || S.warping) return;
  S.goal = goal;
  const e = exitAt(S.map, wx, wy, 16);
  if (e) { wx = e.w > e.h ? Math.max(e.x + 8, Math.min(e.x + e.w - 8, wx)) : e.x < mapW(S.map) / 2 ? e.x + 3 : e.x + e.w - 3; wy = Math.max(e.y + 8, Math.min(e.y + e.h - 8, wy)); }
  const puerta = !e && enPuerta(S.map, wx, wy, 8);
  if (puerta) { wx = Math.max(CASAS_DOOR.x + 6, Math.min(CASAS_DOOR.x + CASAS_DOOR.w - 6, wx)); wy = CASAS_DOOR.y + CASAS_DOOR.h - 3; }
  const path = findPath(S.map, me.x, me.y, wx, wy);
  if (path) { if (e) path.push([wx, wy]); S.path = path; if (!path.length) { S.path = null; arrive(); } }
}
function arrive() {
  const me = meP(), g = S.goal; if (!me || !g?.act) return;
  if (Math.hypot(g.act.x - me.x, g.act.y - me.y) < 26) interact(g.act);
  S.goal = null;
}
// Viajar entre obeliscos: lista de los que ya despertaste (el más cercano primero queda marcado como "aquí").
// Fragmento de historia: pantalla oscura y el texto que se escribe letra por letra (sin caja).
let fragT = null;
function escribirFragmento(txt, pie) {
  openSheet('fragmento'); const p = $('fragText'); p.textContent = ''; $('fragN').textContent = pie; clearInterval(fragT);
  let i = 0; fragT = setInterval(() => { i++; p.textContent = txt.slice(0, i); if (i % 3 === 0 && txt[i - 1] !== ' ') sonar('click', {vol: 0.15, rate: 1.6 + Math.random() * 0.3}); if (i >= txt.length) clearInterval(fragT); }, 34);
  $('fragmento').onclick = (e) => { if (i < txt.length) { e.stopPropagation(); i = txt.length - 1; } };
}
function renderViaje() {
  const l = $('viajeLista'); l.textContent = ''; const me = meP();
  for (const o of OBELISCOS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tz-op';
    const tiene = S.tz.obel.includes(o.id), aqui = me && Math.hypot(me.x - o.x, me.y - o.y) < 50;
    b.textContent = tiene ? o.nombre + (aqui ? '  · aquí' : '') : '· · ·'; b.disabled = !tiene || aqui;
    b.onclick = () => { send({t: 'viaje', i: o.id}); $('viaje').hidden = true; };
    l.append(b);
  }
}
function interact(it) {
  flushMove(now0(), true); // que el servidor sepa dónde estás antes de pedir sentarte o tirar de la espada
  if (it.kind === 'agarrar') agarrar(it.s);
  else if (it.kind === 'sit') send({t: 'sit', o: it.o});
  else if (it.kind === 'atajo') { flushMove(now0(), true); send({t: 'atajo', k: it.k}); }
  else if (it.kind === 'pull') { if (S.sword.empty) toast('La piedra está vacía. La espada vuelve en un rato.'); else send({t: 'pull'}); }
  else if (it.kind === 'wish') openSheet('fuente');
  else if (it.kind === 'pescar') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para pescar.'); else FR.abrir(); }
  else if (it.kind === 'pescadera') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para venderle a la pescadera.'); else FR.abrirTienda(); }
  else if (it.kind === 'herrero') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para ver al herrero.'); else openSheet('herrero'); }
  else if (it.kind === 'remache') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para hablar con Remache.'); else RM.hablar(); }
  else if (it.kind === 'hojaRm') RM.recoger(it.id);
  else if (it.kind === 'race') openSheet('carrera');
  else if (it.kind === 'vecino') { const e = encargoDe(it.v.id); if (e && !e.cob && e.h >= e.n) send({t: 'encargo', v: it.v.id}); else openSheet('encargos', {saludo: {v: it.v.id, txt: e?.cob ? '¡Gracias por la ayuda! Mañana te pido otra cosa.' : it.v.saludo}}); }
  else if (it.kind === 'nido') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para llevarte cosas.'); else NR.tocar(it); }
  else if (it.kind === 'rastro') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para anotar criaturas.'); else BR.tocar(it); }
  else if (it.kind === 'feria') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para usar los puestos.'); else PF.tocar(it); }
  else if (it.kind === 'cocina') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para usar el horno.'); else CO.tocar(); }
  else if (it.kind === 'fogon') { if (!S.logged && !DEMO) toast('Entra con tu cuenta. Huesitos no le fía a desconocidos.'); else { closeSheets(); flushMove(now0(), true); soltarCuerpo(S); FG.abrir(); } }
  else if (it.kind === 'parcela') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para tener tu parcela.'); else PA.tocar(it); }
  else if (it.kind === 'puesto') { S.puesto = it.v.id; openSheet('puesto'); }
  else if (it.kind === 'merc') openSheet('mercader');
  else if (it.kind === 'obra') openSheet('pueblo');
  else if (it.kind === 'semana') openSheet('semana');
  else if (it.kind === 'records') { recTab = it.patio ? 'patio' : recTab === 'patio' ? 'hondo' : recTab; openSheet('records'); }
  else if (it.kind === 'patio') { closeSheets(); sonar('abrir'); abrirCalabozo(undefined, null, true); }
  else if (it.kind === 'mascota') acariciar(it.a);
  else if (it.kind === 'eggs') openSheet('huevos');
  else if (it.kind === 'casas') irACasas();
  else if (it.kind === 'portal') { if (!S.logged) toast('Entra con tu cuenta para bajar al calabozo.'); else abrirPortal(); }
  else if (it.kind === 'dungeon') { if (!S.logged && !DEMO) toast('Entra con tu cuenta para bajar.'); else { sonar('viaje'); S.flash = {start: now0(), color: '#000', dur: 500}; setTimeout(() => abrirCalabozo(it.d.maz), 320); } }
  else if (it.kind === 'obelisco') { if (!S.tz.obel.includes(it.o.id)) send({t: 'obelisco', i: it.o.id}); else openSheet('viaje'); }
  else if (it.kind === 'santuario') send({t: 'santuario', i: it.i});
  else if (it.kind === 'cofreT') send({t: 'cofreT', i: it.i});
  else if (it.kind === 'secretoT') send({t: 'secretoT', id: it.id});
  else if (it.kind === 'fragmento') {
    const antes = S.tz.leidos.size; S.tz.leidos = TZ.leerFragmento(it.f.id); INTER.tierras = interactables('tierras'); escribirFragmento(it.f.txt, `fragmento ${S.tz.leidos.size} de 8`);
    if (antes === 7 && S.tz.leidos.size === 8) S.tz.recuerdo = 1; // el último: al cerrar el pergamino, las Tierras se acuerdan de ti
  }
  else if (it.kind === 'read') { const list = SIGNS[it.k]; $('leerText').textContent = list[Math.floor(Math.random() * list.length)]; openSheet('leer'); }
}
// Hacia dónde apunta: en PC el mouse; si no, al enemigo más cercano a tu alcance (sombras y el Pollo de Hule, como en
// el calabozo) y si no hay ninguno, hacia donde mira el personaje (S.mira). Nunca se apunta solo a otro jugador.
function aimAngle() {
  const me = meP(); if (!me) return S.mira;
  if (S.actPress?.a != null) return S.actPress.a;
  if (S.mouseAim && S.pointer) { const [wx, wy] = toWorld(S.pointer[0], S.pointer[1]); if (Math.hypot(wx - me.x, wy - me.y + 9) > 4) return Math.atan2(wy - me.y + 9, wx - me.x); }
  const e = enemigoCerca(me); return e ? Math.atan2(e.y - 8 - (me.y - 9), e.x - me.x) : S.mira;
}
function enemigoCerca(me) {
  const f = FAM[famMia()] || {}, lejos = f.tipo === 'disparo' || f.tipo === 'hechizo', max = (lejos ? 150 : (f.alcance || 20) + 40);
  let best = null, bd = max;
  for (const o of S.sombras.values()) { const d = Math.hypot(o.x - me.x, o.y - me.y); if (d < bd) { bd = d; best = o; } }
  const j = S.jefe; if (j && !j.muerto && S.map === JEFE.map) { const d = Math.hypot(j.x - me.x, j.y - me.y) - 16; if (d < bd) { bd = d; best = j; } }
  return best;
}
const famMia = () => (FAM[S.weapon?.fam] ? S.weapon.fam : 'puño');
const cargaMs = (t) => (S.carga ? Math.max(0, t - S.carga.t0) : 0);
// ---------- habilidad especial del arma ----------
function setEsp(m) {
  const antes = S.esp; S.esp = {n: m.n, max: m.max};
  const b = $('espBtn'); if (!b) return;
  const k = Math.max(0, Math.min(1, m.n / m.max)), lleno = m.n >= m.max;
  b.style.setProperty('--carga', k); b.classList.toggle('lleno', lleno);
  if (lleno) pistaEsp(); else ocultarPistaEsp();
  if (lleno && antes && antes.n < antes.max) { sonar('brillo'); const me = meP(); if (me) floatText('¡Especial lista!', me.x, me.y - 40, '#fff3a0'); }
}
// La primera vez que se llena la estrella: globito al lado del botón para que se descubra.
const ESP_VISTO = 'pz-esp-visto';
function pistaEsp() {
  try { if (localStorage.getItem(ESP_VISTO)) return; } catch { return; }
  const b = $('espBtn'), tip = $('espTip'); if (!b || !tip || b.offsetParent === null) return;
  tip.textContent = matchMedia('(pointer:coarse)').matches ? 'Toca la estrella' : 'Pulsa R';
  const r = b.getBoundingClientRect(); tip.hidden = false;
  tip.style.left = Math.round(r.left - tip.offsetWidth - 10) + 'px'; tip.style.top = Math.round(r.top + r.height / 2 - tip.offsetHeight / 2) + 'px';
}
function ocultarPistaEsp(visto) { const tip = $('espTip'); if (tip) tip.hidden = true; if (visto) try { localStorage.setItem(ESP_VISTO, '1'); } catch {} }
function onEspecial(m, t) {
  if (m.ulti !== 'glaciar') { PE.especial(m, S.players.get(m.id)); return; } // las del calabozo; el Tajo del Glaciar es de aquí
  const p = S.players.get(m.id), e = ESPECIALES[m.ulti || m.fam] || ESPECIALES['puño'], vol = cerca(m.x, m.y), mio = m.id === S.me;
  if (p) { p.x = p.tx = m.x; p.y = p.ty = m.y; p.swingAt = t; p.swingA = m.a; p.flip = Math.cos(m.a) < 0; p.sit = false; if (mio) { S.sentX = m.x; S.sentY = m.y; S.path = null; } }
  floatText('¡' + e.nombre + '!', m.x, m.y - 34, '#fff3a0', true);
  const r = e.r || e.alcance || e.largo || 30, col = ['#fff3a0', '#f7c548', '#ffffff'];
  if (e.forma === 'circulo' || e.forma === 'meteoro') { S.ondas.push({x: m.cx, y: m.cy, r, t0: t, dur: 420}); trozos(m.cx, m.cy - 4, m.fam === 'martillo' ? ['#8a6a4a', '#b49070', '#5a4a3a'] : col, m.fam === 'martillo' ? 22 : 14, 1.2); }
  const tiro = SK.esTiro(m.fam);
  if (tiro) { SK.ulti(m.x, m.y, m.a, m.fam, p?.weapon?.q ?? 1, t, e.largo); }
  if (m.fam === 'hacha') pvFx('giro', m.x, m.y - 8, {esc: r / 60});
  if (m.ulti === 'glaciar') { SK.glaciar(m.x, m.y, m.a, m.picos, t); trozos(m.x + Math.cos(m.a) * 20, m.y - 8, ['#e0fffc', '#9af5ec', '#ffffff'], 12, 0.9); setTimeout(() => sonar('crack', {vol: vol * 0.7, rate: 1.3}), 260); }
  else if (m.fam === 'espada') { cargarPoderFx(); const el = TEMPLATES[p?.weapon?.k]?.el, ca = Math.cos(m.a), sa = Math.sin(m.a); brillo(el === 'fuego' ? 'lunaFuego' : el === 'rosa' || el === 'sombra' ? 'lunaRosa' : 'lunaAzul', m.x + ca * 14, m.y - 9 + sa * 14, 1.25, {rot: m.a, ms: 25, va: [ca * 90, sa * 90]}, t); }
  if (m.fam === 'baston') pvFx('explota', m.cx, m.cy - 6, {esc: 0.8});
  if (m.fam === 'lanza') { pvFx('lanza', m.x + Math.cos(m.a) * 10, m.y - 9 + Math.sin(m.a) * 10, {esc: 1, rot: m.a}); addFx('polvo', m.x - Math.cos(m.a) * 10, m.y, 380); }
  if (m.fam === 'puño') { addFx('puño', m.x, m.y - 10, 320, {a: m.a}); S.ondas.push({x: m.x + Math.cos(m.a) * 14, y: m.y + Math.sin(m.a) * 10, r: 26, t0: t, dur: 300}); }
  PE.SONA.sale(m.fam, tiro ? null : 'pesada', {fuerte: true, vol});
  if (mio || m.hits.some((h) => h.id === S.me)) { shake(m.fam === 'martillo' || m.fam === 'baston' ? 7 : 4, 300); S.stopUntil = Math.max(S.stopUntil, t + 90); S.stopT = t; }
  for (const h of m.hits) golpePv(h.x, h.y, m.a, estiloEfecto(4, null, {}), true, 'golpe');
  if (m.hits.length) PE.SONA.pega(m.fam || p?.weapon?.fam, null, {fuerte: true, vol}); applyHits(m.hits, t, 'arma', m.id);
}
// Poderes de las legendarias: el servidor ya decidió a quién le pegó; aquí se ve y se oye.
const PODER_GRITO = {nova: 'Invierno Eterno', luz: 'Rayo del Alba', arcoiris: 'Arcoíris'};
function onPoder(m, t) {
  cargarPoderFx(); precargarCalabozo(Audio);
  const p = S.players.get(m.id), w = p?.weapon || {}, el = TEMPLATES[w.k]?.el, vol = cerca(m.x, m.y), mio = m.id === S.me;
  const a = m.a || 0, ca = Math.cos(a), sa = Math.sin(a), x0 = m.x + ca * 10, y0 = m.y - 9 + sa * 10, son = (n, v = 1) => PE.SONA.viejo(n, v * vol, 1, w.fam) || sonarArchivo('cal:' + n, {vol: v * vol});
  if (PODER_GRITO[m.k]) floatText('¡' + PODER_GRITO[m.k] + '!', m.x, m.y - 34, m.k === 'arcoiris' ? '#ffd0f0' : '#bfe6ff', true);
  if (m.k === 'tajo') { // media luna que cruza
    const luna = el === 'fuego' ? 'lunaFuego' : el === 'rosa' || el === 'sombra' ? 'lunaRosa' : 'lunaAzul';
    brillo(luna, x0, y0, 0.8, {rot: a, ms: 25, va: [ca * 150, sa * 150]}, t); son('corte_fuerte', 0.5);
  } else if (m.k === 'grieta') { // el suelo se abre y avanza
    for (let d = 14; d <= 120; d += 18) brillo('brasa', m.x + ca * d, m.y + sa * d * 0.8, 0.55, {ms: 30, tras: d * 1.6}, t);
    son('jpilar', 0.45); if (mio) shake(3, 220);
  } else if (m.k === 'rayos') { // un rayo sobre cada uno
    m.to.forEach(([x, y], i) => { brillo('pilar', x, y + 2, 0.7, {ms: 30, tras: i * 90}, t); setTimeout(() => { pvFx('rayo', x, y - 10, {esc: 0.45}); son('c-rayo', 0.35); }, i * 90); });
  } else if (m.k === 'nova') { // hielo alrededor
    S.ondas.push({x: m.x, y: m.y, r: 56, t0: t, dur: 520}); brillo('onda', m.x, m.y - 6, 0.8, {crece: 1.6, ms: 14}, t);
    for (let i = 0; i < 6; i++) brillo('cristales', m.x + Math.cos(i * 1.05) * 40, m.y + Math.sin(i * 1.05) * 26, 0.9, {ms: 70, tras: i * 40}, t);
    son('g-hechizo', 0.7); if (mio) shake(4, 260);
  } else if (m.k === 'almas') { // el alma vuela al siguiente
    const [tx, ty] = m.to[0] || [m.x, m.y];
    brillo('humoAzul', m.x, m.y - 8, 0.5, {ms: 30}, t); brillo('llamaAzul', m.x, m.y - 4, 0.7, {ms: 40, va: [tx - m.x, ty - m.y]}, t); brillo('nubeA', tx, ty - 10, 0.6, {ms: 24, tras: 300}, t);
    son('g-curar', 0.5);
    if (m.cura) { const q = S.players.get(m.cura.id); if (q) { q.hp = m.cura.hp; floatText('+1', q.x, q.y - 30, '#9be7a0'); if (m.cura.id === S.me) renderHearts(); } }
  } else if (m.k === 'luz' || m.k === 'arcoiris') { // el golpe de película: la luz sale en línea
    if (m.k === 'arcoiris') brillo('arcoiris', x0, y0, 0.75, {rot: a, ms: 26, largo: 320}, t);
    else { const luz = w.k === 'hx379' ? ['estrellaAzul', 'sol'] : ['lunaAzul', 'columnaAzul']; for (let d = 0; d < 240; d += 22) { brillo(luz[0], x0 + ca * d, y0 + sa * d, 0.7, {ms: 22, rot: luz[0] === 'lunaAzul' ? a : 0, tras: d * 0.9}, t); if (d % 66 === 0) brillo(luz[1], x0 + ca * d, y0 + sa * d + 8, 0.7, {ms: 26, tras: d * 0.9 + 40}, t); } }
    brillo('onda', x0, y0, 0.6, {crece: 1.8, ms: 14}, t); brillo('nubeA', x0, y0, 0.8, {ms: 22}, t);
    son('p-impacto'); son('corte_fuerte', 0.6); if (mio) { shake(7, 360); S.flash = {start: t, dur: 200, color: m.k === 'arcoiris' ? '#ffe6fa' : '#e6f4ff'}; }
  }
  const estilo = estiloEfecto(5, null, w);
  for (const h of m.hits) { golpePv(h.x, h.y, a, estilo, true, 'golpe'); if (m.k === 'luz' || m.k === 'arcoiris') brillo('estrellaAzul', h.x, h.y - 12, 0.8, {ms: 20}, t); }
  acerto(m.hits, m.id, t, 70, estilo);
  if (m.hits.length) PE.SONA.pega(m.fam || p?.weapon?.fam, null, {fuerte: true, vol}); applyHits(m.hits, t, 'arma', m.id);
}
function drawOndas(t) {
  S.ondas = S.ondas.filter((o) => t - o.t0 < o.dur);
  for (const o of S.ondas) {
    const q = (t - o.t0) / o.dur; ctx.strokeStyle = `rgba(255,243,160,${1 - q})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r * (0.3 + 0.7 * q), o.r * 0.55 * (0.3 + 0.7 * q), 0, 0, 7); ctx.stroke();
  }
}
// Las menas tienen cuerpo: no se camina a través de ellas (si quedaste dentro, siempre puedes salir).
const enMena = (c, x, y) => Math.hypot((x - c.x) / 22, (y - c.y + 2) / 10);
function libreDeMena(me, x, y) {
  if (S.map !== 'tierras') return true;
  for (const c of S.cosas.values()) if (MINAS.esMena(c.k)) { const d = enMena(c, x, y); if (d < 1 && d <= enMena(c, me.x, me.y)) return false; }
  return true;
}
// La veta o el árbol que tienes al alcance (el más cercano hacia donde miras; pegado a ti vale en cualquier dirección).
function recursoDelante(me, a = null) {
  if (S.map !== 'tierras') return null;
  let mejor = null, dm = ALCANCE_HERR;
  for (const c of S.cosas.values()) { if (!COSAS[c.k]?.recurso) continue; const dx = c.x - me.x, dy = c.y - me.y, d = Math.hypot(dx, dy); if (d < dm && (a === null || d < 12 || (dx * Math.cos(a) + dy * Math.sin(a)) / d > 0.3)) { dm = d; mejor = c; } }
  return mejor;
}
const bestiaCerca = (me, r) => { for (const b of S.sombras.values()) if (!b.duerme && Math.hypot(b.x - me.x, b.y - me.y) < r) return true; return false; };
const libreParaPicar = (me) => { const c = recursoDelante(me, aimAngle()) || recursoDelante(me); return c && herrPara(c.k) && enBarra(herrPara(c.k)) && !bestiaCerca(me, 90) ? c : null; };
// Un golpe con el pico o el hacha: se levanta, cae, y recién cuando la punta llega se cuenta el golpe.
const HERR_SUBE = 140, HERR_CAE = 70, HERR_DURA = 420;
function usarHerr(me, a, t) {
  const rec = recursoDelante(me, a) || (S.actPress?.a == null ? recursoDelante(me) : null); if (rec) a = Math.atan2(rec.y - me.y, rec.x - me.x); // apunta solo a lo que tienes al lado
  me.flip = Math.cos(a) < 0; me.sit = false; S.mira = a; me.herrT = t; me.herrK = S.mano; me.herrN = S.herr?.[S.mano] || 0; S.ultAtk = performance.now();
  const mano = S.mano; setTimeout(() => { if (S.mode !== 'game' || S.mano !== mano || me.ko) return; const t2 = now0(); me.swingAt = t2; me.swingA = a; flushMove(t2, true); send({t: 'hit', a: Math.round(a * 1000) / 1000, h: mano}); if (!rec) sonar('lanzar', {vol: 0.4, rate: 1.1}); }, HERR_SUBE + HERR_CAE - 30);
}
function attack(a = aimAngle(), extra = {}) {
  const me = meP(); if (!me || S.mode !== 'game' || (me.ko && now0() >= me.ko.start)) return;
  const t = now0();
  { const c = libreParaPicar(me); if (c) ponerMano(herrPara(c.k)); } // al lado de una veta sin nadie que moleste, saca la herramienta solo
  if (conHerr()) { if (performance.now() - (S.ultAtk || 0) >= esperaMia() - 60) usarHerr(me, a, t); return; }
  if (me.mano) { me.mano = null; send({t: 'pesca', a: 'sostener', id: null}); } // para pelear se guarda el espíritu que llevabas en las manos
  S.ultAtk = performance.now(); PE.atacar(a, extra.carga || 0);
}
// Arco: mantener carga (se tensa y suena la cuerda); al soltar se dispara con la carga en ms.
const usaArco = () => { const me = meP(); return !conHerr() && famMia() === 'arco' && !(me && libreParaPicar(me)); };
function pressAttack() {
  const me = meP(), pelea = !conHerr() && !(me && libreParaPicar(me)); if (pelea && PE.ritmo()) { PE.mantiene(true); return; } // recargando: apretar a tiempo da la bala dorada
  if (usaArco()) {
    if (PE.culata()) return; if (!S.carga) { S.carga = {t0: now0()}; PE.SONA.tensa(); } return; }
  S.mantiene = true; if (pelea) PE.mantiene(true); attack();
}
// mantener el ataque: sigue golpeando al ritmo del arma (el pesado más lento)
const esperaMia = () => esperaHerr(S.herr?.[S.mano] || 0) + 40;
function mantenerAtaque() {
  const pr = S.actPress; if (!conHerr()) return; // con el arma lo lleva plaza-pelea.js, a su ritmo
  const ya = performance.now() - (S.ultAtk || 0) >= esperaMia(); if (S.mode !== 'game' || !ya || cuerpoQuieto(S)) return;
  if (S.mantiene) attack();
  else if (pr && performance.now() - pr.t0 > 260) { pr.repite = true; attack(pr.a ?? aimAngle()); }
}
function releaseAttack(a) { S.mantiene = false; PE.mantiene(false); if (!S.carga) return; const ms = cargaMs(now0()); S.carga = null; attack(a ?? aimAngle(), {carga: Math.round(ms)}); }
const rodar = () => PE.rodar();
const llevaDos = () => S.bag.some((it) => it.lugar === 'equipo:arma2');
function cambiarArma() { if (llevaDos() && PE.cambia()) { send({t: 'cambiar'}); sonar('click'); } }
const PE = crearPelea({precarga: (solo) => precargarCalabozo(Audio, solo), S, G, trozos, Audio, meP, send, SOMBRAS, COSAS, JEFE, MUNECOS, mecer, walkable, mapW, mapH, rodarEspera, gastoBaston, flushMove, shake, numDano, floatText, cerca, energiaAhora, ctx: () => ctx, posBala: posBalaCliente, dibujarBala, imgArma, estiloFlecha: () => estiloEfecto(S.weapon?.q ?? 1, S.weapon?.set, S.weapon || {}),
  quieto: () => cuerpoQuieto(S) || tapadoMover() || S.warping || !!S.gacha, mira: () => aimAngle(), herramienta: conHerr, sacaArma: () => { if (conHerr()) ponerMano('arma'); const me = meP(); if (me?.mano) { me.mano = null; send({t: 'pesca', a: 'sostener', id: null}); } }, glaciar: (w) => especialArma(w) === 'glaciar', ocultarPista: () => ocultarPistaEsp(true),
  apunta: () => { if (S.actPress?.a != null) return S.actPress.a; const me = meP(); if (!S.mouseAim || !S.pointer || !me) return null; const [x, y] = toWorld(S.pointer[0], S.pointer[1]); return Math.hypot(x - me.x, y - me.y + 9) > 4 ? Math.atan2(y - me.y + 9, x - me.x) : null; },
  rumbo: () => { const q = teclasMover(); return q ? Math.atan2(q[1], q[0]) : null; }, camina: () => !!teclasMover() || !!S.path,
  sinEnergia: () => { sonar('sin_energia'); $('energia')?.classList.add('vacia'); setTimeout(() => $('energia')?.classList.remove('vacia'), 300); }});
function teclasMover() { // hacia dónde vas con las teclas o el joystick; null si estás quieto
  const k = S.keys, x = (k.has('arrowright') || k.has('d') ? 1 : 0) - (k.has('arrowleft') || k.has('a') ? 1 : 0), y = (k.has('arrowdown') || k.has('s') ? 1 : 0) - (k.has('arrowup') || k.has('w') ? 1 : 0);
  if (x || y) return [x, y]; if (S.joy?.active) { const [jx, jy, m] = joyVec(); if (m > 0) return [jx, jy]; } return null;
}
function renderCombateHud() {
  const fam = famMia(), hay2 = S.bag.some((it) => it.lugar === 'equipo:arma2'), me = meP();
  $('cambiarBtn').hidden = !hay2;
  $('energia').hidden = fam !== 'baston'; pintarEsp();
  $('tranqBtn')?.classList.toggle('on', !!S.tranquiloPedido);
  $('tranqBtn')?.setAttribute('aria-pressed', S.tranquiloPedido ? 'true' : 'false');
  if (me) me.tranquiloPedido = S.tranquiloPedido;
}
// El botón de la especial lleva el dibujito de lo que haría ahora, como abajo: la maniobra del arma, o la estrella cuando está llena.
let espGlifo = '';
function pintarEsp() {
  const b = $('espBtn'); if (!b) return; const q = PE.boton(), id = q.id + (q.arma || '') + (q.oro ? 'o' : '') + (q.rec < 1 ? 'g' : '');
  b.style.setProperty('--rec', Math.round(q.rec * 20) / 20); if (id === espGlifo) return; espGlifo = id;
  if (q.arma) { const im = TEMPLATES[q.arma]?.icon && iconoNativo(TEMPLATES[q.arma].icon); if (im) { im.className = 'glifo'; b.replaceChildren(im); return; } } // el hacha se muestra ella misma, como abajo
  const c = document.createElement('canvas'); c.width = c.height = PE.LADO_SIGNO; c.className = 'glifo'; PE.glifo(c.getContext('2d'), q.id === 'hacha' ? 'vuelve' : q.id, q.oro ? {a: '#ffe6a6', b: '#cf963c'} : q.rec >= 1 ? {a: '#fff6e0', b: '#a99c86'} : {a: '#a8a6b4', b: '#73707f'}); b.replaceChildren(c);
}
function energiaAhora(t) {
  const max = S.energia?.max || S.combat?.energia || 100;
  return S.energia ? Math.min(max, S.energia.e + (t - S.energia.at) * 20 / 1000) : max;
}
function action() {
  const me = meP(); if (!me || S.mode !== 'game') return;
  const it = nearInteract(me);
  if (it) interact(it); else attack();
}
function actionKey() { const me = meP(); if (!me || S.mode !== 'game') return; const it = nearInteract(me); if (it) interact(it); else pressAttack(); }
let lastAct = '';
function updateActButton(me) {
  const it = nearInteract(me), herr = !it && conHerr() ? S.mano : null, key = it ? it.kind + it.label + it.icon + (it.s?.k || '') : 'hit' + (herr ? herr + (S.herr?.[herr] || 0) : S.weapon?.k || '');
  S.aMano = it?.kind === 'agarrar' ? it.s.id : null;
  if (key === lastAct || !G.A) return; lastAct = key;
  const c = $('actIcon'), g = c.getContext('2d'); g.clearRect(0, 0, 48, 48); g.imageSmoothingEnabled = false;
  const wIcon = !it && S.weapon?.k && TEMPLATES[S.weapon.k]?.icon, o = wIcon && G.objMap?.[wIcon];
  const icon = it ? it.icon : S.weapon?.k === 'espada_piedra' ? 'item_espada' : 'guante', f = G.A.frames[icon];
  if (herr) { const h = iconoHerr(herr, S.herr?.[herr] || 0), p2 = () => g.drawImage(h, 0, 0, HERR_C, HERR_C, -2, -2, 52, 52); p2(); if (!HERR_IMG.complete) HERR_IMG.addEventListener('load', p2, {once: true}); }
  else if (o) { const s = Math.max(1, Math.floor(40 / Math.max(o[2], o[3]))); g.drawImage(G.obj, o[0], o[1], o[2], o[3], Math.round((48 - o[2] * s) / 2), Math.round((48 - o[3] * s) / 2), o[2] * s, o[3] * s); }
  else if (f) { const s = Math.max(1, Math.floor(44 / Math.max(f[2], f[3]))); drawFrame(g, icon, (48 - f[2] * s) / 2, (48 - f[3] * s) / 2, false, s); }
  else if (icon.startsWith('item_')) drawFrame(g, icon, 8, 8, false, 2); // las cosas nuevas están en la hoja de objetos
  else { const [w, h] = iconSize(icon), s = Math.max(1, Math.floor(40 / Math.max(w, h))); drawIcon(g, icon, Math.round((48 - w * s) / 2), Math.round((48 - h * s) / 2), s); }
  $('actLabel').textContent = it ? it.label : herr ? (herr === 'pico' ? 'Picar' : 'Talar') : FAM[S.weapon?.fam]?.tipo === 'disparo' || FAM[S.weapon?.fam]?.tipo === 'hechizo' ? 'Disparo' : 'Golpe';
}

// ---------- entrada ----------
const hitBtn = (e) => S.menuButtons.findIndex((b) => e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h);
cv.addEventListener('pointermove', (e) => { S.pointer = [e.clientX, e.clientY]; S.mouseAim = e.pointerType === 'mouse'; if (S.mode === 'menu') { const i = hitBtn(e); if (i >= 0 && i !== S.menuSel) { S.menuSel = i; sonar('click', {vol: 0.5}); } } });
cv.addEventListener('pointerdown', (e) => {
  S.pointer = [e.clientX, e.clientY];
  if (S.gacha) { if (S.gacha.done) { S.gacha = null; openSheet('fuente'); } return; }
  if (S.mode === 'menu') {
    if (S.sub === 'press') { startFromPress(); return; }
    const i = hitBtn(e); if (i >= 0) menuAction(S.menuButtons[i].id);
    return;
  }
  closePop(); $('gestos').hidden = true;
  S.mouseAim = e.pointerType === 'mouse';
  if (e.pointerType === 'mouse' && e.button === 2) { if (S.aim === null) pressAttack(); return; }
  if (S.aim !== null && e.pointerType !== 'mouse') { // en celular: arrastra para apuntar y suelta para lanzar
    S.aimTouch = true; S.aimHold = e.pointerId; $('aimText').textContent = 'Suelta para lanzar';
    try { cv.setPointerCapture(e.pointerId); } catch {}
    return;
  }
  if (e.pointerType === 'touch' && S.aim === null && e.clientX < innerWidth * 0.5) { // un dedo nuevo a la izquierda siempre toma el joystick
    S.joy = {id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, t0: now0(), active: false};
    try { cv.setPointerCapture(e.pointerId); } catch {}
    return;
  }
  tapAt(e.clientX, e.clientY);
});
const JOY_R = 46, JOY_DEAD = 0.18; // radio en px CSS
function joyVec() {
  const j = S.joy; let dx = j.x - j.ox, dy = j.y - j.oy; const d = Math.hypot(dx, dy);
  if (d < 1) return [0, 0, 0];
  const m = Math.min(1, d / JOY_R); if (m < JOY_DEAD) return [0, 0, 0];
  return [dx / d, dy / d, Math.min(1, (m - JOY_DEAD) / (1 - JOY_DEAD) * 1.15)];
}
cv.addEventListener('pointermove', (e) => {
  const j = S.joy; if (!j || e.pointerId !== j.id) return;
  j.x = e.clientX; j.y = e.clientY;
  const d = Math.hypot(j.x - j.ox, j.y - j.oy);
  if (!j.active && d > 10) { j.active = true; S.joyUsed = true; try { localStorage.setItem('pz-joy', '1'); } catch {} }
  if (d > JOY_R * 1.6) { j.ox = j.x - (j.x - j.ox) / d * JOY_R * 1.6; j.oy = j.y - (j.y - j.oy) / d * JOY_R * 1.6; } // la base sigue al dedo
});
function joyEnd(e) {
  const j = S.joy; if (!j || e.pointerId !== j.id) return;
  S.joy = null;
  if (!j.active && now0() - j.t0 < 400 && S.mode === 'game') tapAt(j.ox, j.oy); // fue un toque, no un arrastre
  else flushMove(now0(), true);
}
cv.addEventListener('pointerup', joyEnd);
cv.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 2) releaseAttack(); });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
cv.addEventListener('pointerup', (e) => { if (S.aimHold === e.pointerId) { S.aimHold = null; S.pointer = [e.clientX, e.clientY]; throwAim(); } });
cv.addEventListener('pointercancel', (e) => { if (S.aimHold === e.pointerId) { S.aimHold = null; $('aimText').textContent = aimHint(); } });
// Apuntar: en celular el blanco queda un poco más arriba del dedo para que se vea.
const AIM_LIFT = 48;
function aimTarget() {
  const me = meP(); let wx, wy;
  if (S.pointer && (!S.aimTouch || S.aimHold !== null || S.slotDrag?.on)) [wx, wy] = toWorld(S.pointer[0], S.pointer[1] - (S.aimTouch ? AIM_LIFT : 0));
  else { wx = me.x + (me.flip ? -60 : 60); wy = me.y; } // sin dedo todavía: muestra un tiro hacia donde miras
  const d = Math.hypot(wx - me.x, wy - me.y), k = d > 150 ? 150 / d : 1;
  return [me.x + (wx - me.x) * k, me.y + (wy - me.y) * k];
}
function throwAim() {
  if (S.aim === null || !meP()) return;
  const [x, y] = aimTarget(); send({t: 'throw', uid: S.invUid[S.aim], x: Math.round(x), y: Math.round(y)}); endAim();
}
const aimHint = () => (S.aimTouch ? 'Arrastra en la pantalla y suelta para lanzar' : 'Toca dónde lanzar');
function startAim(i, touch) {
  closePop(); S.aim = i; S.aimTouch = touch; S.aimHold = null; S.pointer = null;
  $('aimText').textContent = aimHint(); $('aim').hidden = false; renderHud(); sonar('abrir');
}
// Arrastrar en la barra: dentro de ella cambia de casilla (como en un inventario); una bomba arrastrada hacia afuera, con el dedo, se lanza.
const enLaBarra = (x, y) => { const r = $('inv').getBoundingClientRect(); return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12; };
let fantasma = null;
function soltarFantasma() { fantasma?.remove(); fantasma = null; document.body.classList.remove('barra-mueve'); for (const x of $('inv').children) x.classList.remove('dest'); }
const casillaEn = (x, y) => { let mejor = null, dm = 40; for (const b of $('inv').children) { const r = b.getBoundingClientRect(), d = Math.abs((r.left + r.right) / 2 - x); if (r.width && d < dm) { dm = d; mejor = b; } } return enLaBarra(x, y) ? mejor : null; };
addEventListener('pointermove', (e) => {
  const d = S.slotDrag; if (!d || e.pointerId !== d.id) return;
  if (!d.on && !d.mueve && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) {
    d.mueve = true; closePop(); document.body.classList.add('barra-mueve');
    fantasma = document.createElement('canvas'); fantasma.width = d.ico?.width || 16; fantasma.height = d.ico?.height || 16; if (d.ico) fantasma.getContext('2d').drawImage(d.ico, 0, 0); fantasma.className = 'fantasma'; document.body.append(fantasma);
  }
  if (d.mueve && d.lanza && !d.raton && !enLaBarra(e.clientX, e.clientY)) { d.mueve = false; soltarFantasma(); d.on = true; startAim(d.i, true); $('aimText').textContent = 'Suelta donde quieres lanzar'; }
  if (d.mueve) { fantasma.style.transform = `translate(${e.clientX - 20}px,${e.clientY - 26}px)`; const c = casillaEn(e.clientX, e.clientY); for (const x of $('inv').children) x.classList.toggle('dest', x === c); }
  if (d.on) S.pointer = [e.clientX, e.clientY];
});
addEventListener('pointerup', (e) => {
  const d = S.slotDrag; if (!d || e.pointerId !== d.id) return;
  S.slotDrag = null;
  if (d.mueve) {
    const c = casillaEn(e.clientX, e.clientY); soltarFantasma(); S.dragEnd = now0();
    if (c) { const l = S.barra.l, a = l.indexOf(d.k), j = +c.dataset.i; if (a >= 0 && a !== j) { [l[a], l[j]] = [l[j], l[a]]; sonar('click', {rate: 1.2}); quickbar(); } }
    renderHud(); return;
  }
  if (!d.on) return;
  S.dragEnd = now0();
  if (enLaBarra(e.clientX, e.clientY)) { endAim(); toast('Lanzamiento cancelado'); } // soltaste sobre la barra
  else { S.pointer = [e.clientX, e.clientY]; throwAim(); }
});
cv.addEventListener('wheel', (e) => { // la rueda pasa entre lo que se lleva en la mano, en el orden de la barra
  if (S.mode !== 'game' || tapadoMover() || !S.barra || now0() - (S.ruedaT || 0) < 90) return; S.ruedaT = now0();
  const l = S.barra.l.filter((k) => MANOS.includes(k)), i = l.indexOf(S.mano); if (l.length > 1) ponerMano(l[(i + (e.deltaY > 0 ? 1 : l.length - 1)) % l.length]);
}, {passive: true});
addEventListener('pointercancel', (e) => { if (S.slotDrag?.id === e.pointerId) { soltarFantasma(); if (S.slotDrag.on) endAim(); S.slotDrag = null; } });
cv.addEventListener('pointercancel', joyEnd); cv.addEventListener('lostpointercapture', joyEnd);
// si el sistema se traga el pointerup (notificación, gesto, cambio de app), el joystick no queda pegado
const joySuelto = () => { if (S.joy) { S.joy = null; flushMove(now0(), true); } };
const sinDedos = (e) => { if (S.joy && ![...e.touches].some((t) => t.clientX < innerWidth * 0.6)) joySuelto(); };
addEventListener('touchend', sinDedos, {passive: true}); addEventListener('touchcancel', sinDedos, {passive: true});
addEventListener('blur', joySuelto); document.addEventListener('visibilitychange', () => { if (document.hidden) joySuelto(); });
function tapAt(cx, cy) {
  const [wx, wy] = toWorld(cx, cy), me = meP(); if (!me) return;
  if (S.aim !== null) { throwAim(); return; }
  for (const c of S.chicks.values()) if (Math.hypot(c.x - wx, c.y - 6 - wy) < 9) { // gallina: salta (y si la tocas mucho, te sigue)
    c.hopAt = now0(); c.taps++; sonar(Math.random() < 0.5 ? 'cloc' : 'cloc2');
    if (c.taps === 5) { c.follow = !c.follow; toast(c.follow ? 'La gallina ahora te sigue' : 'La gallina vuelve a pasear'); c.taps = 0; }
    return;
  }
  for (const it of INTER[S.map]) { const [rx, ry, rw, rh] = it.rect; if (wx >= rx && wx <= rx + rw && wy >= ry && wy <= ry + rh) { walkTo(it.x, it.y, {act: it}); return; } }
  let best = null, bd = 14;
  for (const it of S.items.values()) { const d = Math.hypot(it.x - wx, it.y - 8 - wy); if (d < bd) { bd = d; best = it; } }
  if (best) { // de cerca se agarra al tiro; de lejos, caminas hasta allá
    if (best.k !== 'moneda' && !cabe(best.k)) { best.no = now0(); sonar('error'); toast('Tu mochila está llena: usa o suelta algo.'); return; }
    if (best.k !== 'moneda' && !best.asked && Math.hypot(best.x - me.x, best.y - me.y) < AGARRE) { agarrar(best, true); return; }
    walkTo(best.x, best.y, {item: best.id}); return;
  }
  walkTo(wx, wy);
}
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
addEventListener('keydown', (e) => {
  if (S.cal || S.adopcion) return; // el calabozo y la adopción manejan sus propias teclas
  if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') { e.target.blur(); $('chat').hidden = true; } return; }
  const k = e.key.toLowerCase();
  S.konami = [...S.konami, k].slice(-10);
  if (S.konami.join() === KONAMI.join() && S.mode === 'game') {
    S.konami = []; sonar('secreto'); send({t: 'emote', e: 'baile'});
    const me = meP(); if (me) { me.dance = now0() + 4000; pvFx('baile', me.x + 9, me.y - 30); for (let i = 0; i < 5; i++) setTimeout(() => addFx('estallido', me.x + (Math.random() - 0.5) * 40, me.y - 10 - Math.random() * 20, 900), i * 200); }
    toast('¡Modo fiesta!', true);
  }
  if (S.mode === 'menu') {
    if (document.querySelector('.sheet:not([hidden])')) { if (k === 'escape') closeSheets(); return; }
    if (S.sub === 'press') { if (k === 'enter' || k === ' ') startFromPress(); return; }
    const n = menuItems().length;
    if (k === 'arrowdown' || k === 's') { S.menuSel = (S.menuSel + 1) % n; sonar('click'); }
    if (k === 'arrowup' || k === 'w') { S.menuSel = (S.menuSel + n - 1) % n; sonar('click'); }
    if (k === 'enter' || k === ' ') { const it = menuItems()[S.menuSel]; if (it) menuAction(it.id); e.preventDefault(); }
    if (k === 'escape' && S.entered) enterGame();
    return;
  }
  if (S.gacha) { if (S.gacha.done && (k === 'enter' || k === ' ' || k === 'escape')) { S.gacha = null; openSheet('fuente'); } return; }
  if (k === 'escape') { if (S.aim !== null) endAim(); else if (document.querySelector('.sheet:not([hidden])')) closeSheets(); else openMenu(); return; }
  if (tapadoMover() || (FR.abierto() && !MOVER.includes(k))) return; // con la mochila o una hoja abierta no se mueve ni pega; pescando, caminar es irse
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd', 'c'].includes(k)) { S.keys.add(k); e.preventDefault(); }
  if (e.repeat) return;
  if (k === ' ' || k === 'j' || k === 'e') { actionKey(); e.preventDefault(); }
  if (k === 'f') pressAttack();
  if (k === 'shift') rodar();
  if (k === 'r' || k === 'k') PE.aprieta(); // como abajo: la maniobra, el ataque cargado y la especial
  if (k === 'q') { if (llevaDos()) cambiarArma(); else PE.aprieta(); }
  if (k === 'enter') { openChat(); e.preventDefault(); }
  if (/^[1-9]$/.test(k)) slotTap(+k - 1);
});
addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); S.keys.delete(k); if (['f', ' ', 'j', 'e'].includes(k)) releaseAttack(); if (k === 'r' || k === 'k' || k === 'q') PE.suelta(); });
addEventListener('blur', () => { S.keys.clear(); S.carga = null; S.mantiene = false; PE.corta(); });

// ---------- interfaz ----------
// Avisos: franjas oscuras casi transparentes a media altura a la izquierda, que entran deslizando y se apagan solas.
// Sin cajas ni bordes. La rareza se ve en la baldosa del ícono. o.icono: canvas del objeto; o.q: calidad 0-5; o.rotulo: 'Obtenido'.
// El mismo aviso repetido suma ×2 en vez de apilarse.
const AVISOS_MAX = 4;
const iconoDe = (tpl) => { const t = TEMPLATES[tpl]; return t ? (t.icon ? iconoObj(t.icon, 32) : frameCanvas(t.atlas || 'item_' + tpl, 2)) : null; };
const monedaIcono = () => frameCanvas('item_moneda', 2);
// Con una ventana o el menú abierto solo salen los avisos de lo que acabas de tocar; los demás esperan a que la cierres.
const avisosEnEspera = [], conVentana = () => (S.mode === 'menu' && !!S.entered) || !!document.querySelector('.sheet:not([hidden])');
let tocoVentana = -9e9;
addEventListener('pointerdown', () => { if (conVentana()) tocoVentana = performance.now(); }, true);
function soltarAvisos() { if (avisosEnEspera.length && !conVentana()) for (const a of avisosEnEspera.splice(0).slice(-AVISOS_MAX)) toast(...a); }
function guardarAvisos() { // al abrir: lo que ya se leyó se va y lo recién salido espera
  for (const el of $('toasts').children) { if (performance.now() - el._n < 1500 && !el.classList.contains('sale')) avisosEnEspera.push(el._a); el._n = -9e9; quitarAviso(el); }
}
function toast(text, gold = false, extra = '', o = {}) {
  const box = $('toasts'); if (!box) return null;
  if (conVentana() && performance.now() - tocoVentana > 2500) { avisosEnEspera.push([text, gold, extra, o]); return null; }
  const vida = (el) => { clearTimeout(el._t); el._t = setTimeout(() => quitarAviso(el), Math.min(6500, 2600 + text.length * 40)); };
  for (const el of box.children) if (el.dataset.t === text && !el.classList.contains('sale')) {
    const n = (+el.dataset.n || 1) + 1; el.dataset.n = n; el.querySelector('i').textContent = '×' + n;
    el.classList.remove('pulso'); void el.offsetWidth; el.classList.add('pulso'); vida(el); return el;
  }
  const el = document.createElement('div'), sp = document.createElement('span'), n = document.createElement('i'), q = o.q ?? (gold ? 4 : -1);
  el.className = 'aviso' + (gold ? ' gold' : '') + (extra ? ' ' + extra : ''); el.dataset.t = text; sp.textContent = text; el._n = performance.now(); el._a = [text, gold, extra, o];
  if (o.rotulo) { el.dataset.r = o.rotulo; const r = document.createElement('small'); r.className = 'rotulo'; r.textContent = o.rotulo; el.append(r); }
  const ic = document.createElement('b'); ic.className = 'ic' + (o.icono ? ' q' + Math.max(0, q) : ' punto q' + Math.max(0, q)); if (o.icono) ic.append(o.icono);
  el.append(ic, sp, n); box.append(el); vida(el);
  const vivos = [...box.children].filter((x) => !x.classList.contains('sale'));
  for (const x of vivos.slice(0, Math.max(0, vivos.length - AVISOS_MAX))) quitarAviso(x);
  return el;
}
function quitarAviso(el) { if (el.classList.contains('sale')) return; clearTimeout(el._t); el.classList.add('sale'); setTimeout(() => el.remove(), 260); }
function netState(cls) { $('netDot').className = 'dot ' + cls; }
for (const el of document.querySelectorAll('[data-icon]')) el.replaceChildren(iconCanvas(el.dataset.icon, el.tagName === 'I' ? 2 : 3));
const CORAZONES = new Image(); CORAZONES.onload = () => { const b = $('hearts'); if (b) b.dataset.hp = ''; renderHearts(); }; CORAZONES.src = './calabozo/corazones.png?v=1';
function corazonRojo(lleno) { // rojos de la plaza: 10 lleno, 14 vacío
  const c = document.createElement('canvas'); c.width = c.height = 16; c.className = 'cor';
  c.getContext('2d').drawImage(CORAZONES, (lleno ? 10 : 14) * 16, 0, 16, 16, 0, 0, 16, 16); return c;
}
function renderHearts() {
  const me = meP(), hp = me ? hpOf(me, now0()) : MAX_HP, box = $('hearts'), key = hp + '/' + maxOf(me);
  if (box.dataset.hp === key) return; box.dataset.hp = key;
  box.replaceChildren(...Array.from({length: maxOf(me)}, (_, i) => CORAZONES.complete && CORAZONES.naturalWidth ? corazonRojo(i < hp) : iconCanvas(i < hp ? 'corazon' : 'corazonVacio', 2)));
}
function renderHud() {
  $('coins').textContent = S.coins; pintaBolsas();
  if (G.A) { const g = $('coinIcon').getContext('2d'); g.clearRect(0, 0, 16, 16); drawFrame(g, 'item_moneda', 0, 0); }
  renderHearts();
  const box = $('inv'); box.replaceChildren();
  for (let i = 0; i < BARRA_N; i++) {
    const key = S.barra?.l[i] || null, k = S.inv[i], herr = key === 'pico' || key === 'hacha', b = document.createElement('button');
    b.type = 'button'; b.dataset.i = i; b.className = 'px-btn slot' + (key ? '' : ' empty') + (S.aim === i || S.sel === i || (key && key === S.mano) ? ' sel' : '') + (key && key === S.mano ? ' mano' : '');
    if (key && G.A) {
      if (herr) { const nv = S.herr?.[key] || 0; b.append(iconoHerr(key, nv)); b.setAttribute('aria-label', NOMBRE_HERR[key][nv]); b.title = NOMBRE_HERR[key][nv]; }
      else if (key === 'arma') { const t = TEMPLATES[S.weapon?.k]; b.append(t?.icon && G.objMap?.[t.icon] ? iconoObj(t.icon, 32) : frameCanvas('guante', 2)); b.setAttribute('aria-label', t?.name || 'Manos'); b.title = t?.name || 'Manos'; }
      else {
        b.append(frameCanvas('item_' + k, 2)); b.setAttribute('aria-label', itemName(k)); b.title = itemName(k);
        if (TEMPLATES[k]?.frasco && !S.invN[i]) b.classList.add('vacio');
        if (S.invN[i] > 1 || TEMPLATES[k]?.frasco) { const s = document.createElement('span'); s.className = 'eq'; s.textContent = S.invN[i]; b.append(s); }
        if (k === 'espada' && S.weapon?.k === 'espada_piedra') { const s = document.createElement('span'); s.className = 'eq'; s.textContent = 'EN MANO'; b.append(s); }
      }
      b.onclick = () => { if (now0() - (S.dragEnd || 0) > 350) slotTap(i); };
      b.onpointerdown = (e) => { if (e.button) return; S.slotDrag = {i, k: key, id: e.pointerId, x: e.clientX, y: e.clientY, on: false, lanza: TEMPLATES[k]?.uso === 'lanzar', raton: e.pointerType === 'mouse', ico: b.querySelector('canvas')}; };
    } else { b.tabIndex = -1; b.setAttribute('aria-label', 'Espacio vacío'); }
    if (i < 9) { const n = document.createElement('i'); n.className = 'num'; n.textContent = i + 1; b.append(n); }
    box.append(b);
  }
  lastAct = '';
}
function slotTap(i) {
  const key = S.barra?.l[i]; if (MANOS.includes(key)) { closePop(); if (S.aim !== null) endAim(); ponerMano(key); return; }
  const k = S.inv[i]; if (!k) return;
  sonar('click');
  if (S.aim === i) { endAim(); return; }
  if (S.sel === i && !$('itemPop').hidden) { closePop(); return; }
  S.sel = i;
  const tq = TEMPLATES[k], [verb, hint] = HINTS[k] || (tq?.uso === 'comer' ? ['Comer', plato(k)?.hace || ''] : tq?.frasco ? ['Beber', tq.txt] : ['Usar', '']); $('itemDrop').hidden = !!tq?.frasco;
  $('itemPopName').textContent = itemName(k); $('itemPopHint').textContent = hint;
  $('itemUse').textContent = k === 'espada' && S.weapon?.k === 'espada_piedra' ? 'Guardar' : verb;
  const g = $('itemPopIcon').getContext('2d'); g.clearRect(0, 0, 32, 32); g.imageSmoothingEnabled = false; drawFrame(g, 'item_' + k, 0, 0, false, 2);
  $('itemPop').hidden = false; renderHud();
}
function closePop() { if (!$('itemPop').hidden) { $('itemPop').hidden = true; S.sel = -1; renderHud(); } }
$('itemUse').onclick = () => {
  const i = S.sel, k = S.inv[i]; closePop(); if (!k) return;
  if (TEMPLATES[k]?.uso === 'lanzar') { startAim(i, matchMedia('(pointer:coarse)').matches); return; }
  if (TEMPLATES[k]?.frasco && !S.invN[i]) { toast('Está vacío. Tiene hasta eco.'); return; }
  send({t: 'use', uid: S.invUid[i]});
};
$('itemDrop').onclick = () => { const i = S.sel; closePop(); if (S.inv[i]) { send({t: 'drop', uid: S.invUid[i]}); sonar('cerrar'); } };
function endAim() { S.aim = null; S.aimHold = null; $('aim').hidden = true; renderHud(); }
$('aimCancel').onclick = endAim;

function openSheet(id, op = {}) {
  closeSheets(); guardarAvisos(); sonar('abrir'); S.keys.clear(); S.joy = null; pintaBolsas();
  if (id === 'coleccion') renderCollection();
  if (id === 'fuente') { CO.cerrar(); $('fuente').hidden = false; renderWish(); CO.pintarFrascos(); }
  if (id === 'cocina') { $('cocina').hidden = false; CO.pintar(); }
  if (id === 'herrero') { S.herTab ||= 'armeria'; send({t: 'armeria'}); renderHerrero(); }
  if (id === 'carrera') renderRace();
  if (id === 'encargos') { S.saludo = op.saludo || null; send({t: 'encargos'}); renderEncargos(); }
  if (id === 'puesto') renderPuesto();
  if (id === 'rastros') BR.pintar();
  if (id === 'feria') PF.pintar();
  if (id === 'siembra') PA.hoja($('siLista'));
  if (id === 'mercader') { send({t: 'mercader'}); renderMercader(); }
  if (id === 'grupo') { send({t: 'grupo', a: 'lista'}); renderGrupo(); }
  if (id === 'pueblo') { send({t: 'pueblo'}); renderPueblo(); }
  if (id === 'semana') { send({t: 'jefeSemana'}); renderSemana(); }
  if (id === 'records') { send({t: 'records'}); renderRecords(); }
  if (id === 'huevos') renderEggSheet();
  if (id === 'online') renderOnline();
  if (id === 'opciones') renderOptions();
  if (id === 'novedades') renderNovedades();
  if (id === 'viaje') renderViaje();
  $(id).hidden = false;
}
// ---------- tablón de novedades ----------
const NOV_VISTO = 'pz-novedades';
const conEnfasis = (el, txt) => txt.split('*').forEach((t, k) => { if (!t) return; const n = k % 2 ? document.createElement('b') : document.createTextNode(t); if (k % 2) n.textContent = t; el.append(n); });
const ETQ = {nuevo: 'Nuevo', mejora: 'Mejora', arreglo: 'Arreglo'};
function renderNovedades(i = 0) {
  $('novLista').replaceChildren(...NOTICIAS.map((n, k) => { const b = nodo('button', 'nov-item' + (k === i ? ' sel' : ''), n.titulo, nodo('small', '', n.fecha)); b.type = 'button'; b.onclick = () => { const y = $('novLista').scrollTop; sonar('click'); renderNovedades(k); $('novLista').scrollTop = y; }; return b; }));
  const n = NOTICIAS[i], ul = nodo('ul', 'nov-notas');
  for (const [t, txt] of n.notas) { const p = nodo('span', '', nodo('i', '', ETQ[t] + '. ')); conEnfasis(p, txt); ul.append(nodo('li', t, p)); }
  $('novTexto').replaceChildren(nodo('h3', '', n.titulo), nodo('p', 'muted', n.resumen), ul); $('novTexto').scrollTop = 0;
  try { localStorage.setItem(NOV_VISTO, ULTIMA); } catch {}
  novedadesAlEntrar();
}
// Novedades sin cartel encima: un puntito que late en el botón del menú (y junto a "Novedades" en el menú) hasta que las leas.
function hayNovedades() { if (ARMERIA) return false; let visto = null; try { visto = localStorage.getItem(NOV_VISTO); } catch {} return pendientes(visto).length > 0; }
function novedadesAlEntrar() { $('menuBtn').classList.toggle('con-nuevo', hayNovedades()); }
const M_PLAZA = './temporal/gt/m-plaza.mp3?v=1', M_TIENDA = './temporal/gt/m-tienda.mp3?v=1', M_BATALLA = './temporal/gt/m-batalla.mp3?v=1';
new MutationObserver(() => Audio.tema(!$('herrero').hidden ? M_TIENDA : S.tz.musLuna ? M_BATALLA : M_PLAZA)).observe($('herrero'), {attributes: true, attributeFilter: ['hidden']});
function closeSheets() { for (const s of document.querySelectorAll('.sheet')) s.hidden = true; }
for (const s of document.querySelectorAll('.sheet')) s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('[data-close]')) { s.hidden = true; sonar('cerrar'); } });

function renderCollection() {
  const grid = $('colGrid'), y = grid.scrollTop; grid.replaceChildren();
  $('colCount').textContent = S.joined ? `${S.own.length} de ${CHARACTER_COUNT}` : '…';
  const order = Array.from({length: CHARACTER_COUNT}, (_, i) => i).sort((a, b) => S.own.includes(b) - S.own.includes(a) || RARITY[b] - RARITY[a] || a - b);
  for (const c of order) {
    const owned = S.own.includes(c), b = nodo('button', (owned ? '' : 'locked') + (S.look?.c === c ? ' sel' : ''), charCanvas(c, {locked: !owned, size: 48}));
    b.type = 'button'; b.dataset.q = RARITY[c] + 2;
    b.setAttribute('aria-label', owned ? `Personaje ${c + 1}, ${RARITY_NAMES[RARITY[c]]}` : 'Bloqueado');
    if (owned) b.onclick = () => { if (S.look?.c === c) return; send({t: 'look', c}); sonar('brillo'); S.look = {c}; if (!DEMO) try { localStorage.setItem('pz-look', String(c)); } catch {} renderCollection(); };
    grid.append(b);
  }
  grid.scrollTop = y; $('colEst').style.setProperty('--n', S.look ? RARITY[S.look.c] + 1 : 0);
}
// tu personaje en la Colección y la fuente en su hoja: se mueven mientras la ventana está abierta
function animaHojas(t) {
  if (!$('coleccion').hidden && S.look) { const g = $('colCv').getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 60, 60); g.fillStyle = 'rgba(8,9,18,.5)'; g.fillRect(18, 51, 24, 3); g.fillRect(21, 50, 18, 5); drawChar(g, S.look.c, 0, Math.floor(t / 125) % 8, 30, 53, false, 2); }
  if (!$('fuente').hidden) {
    const g = $('fueCv').getContext('2d'), e = ESC.plaza, f = e?.spr?.fuente; g.imageSmoothingEnabled = false; g.clearRect(0, 0, 124, 114); pinta(g, FILI_FUENTE, 10, 0, 1);
    if (f) { const [x, y] = f.f[Math.floor(t / 110) % f.f.length]; g.drawImage(e.cosas, x, y, f.w, f.h, 7, 3, f.w, f.h); } else if (G.A) drawFrame(g, 'fuente' + (Math.floor(t / 120) % 8), 14, -14, false, 2);
    for (let i = 0; i < 9; i++) { const k = (t / 2600 + i * 0.37) % 1, x = 14 + (i * 53) % 98, y = 96 - k * 92; g.fillStyle = i % 3 ? '#bff2ff' : '#ffe9a8'; g.globalAlpha = Math.min(1, (1 - k) * 2) * Math.min(1, k * 5); g.fillRect(Math.round(x + Math.sin(t / 500 + i) * 3), Math.round(y), 1, 1); if (i % 4 === 0) { g.fillRect(Math.round(x + Math.sin(t / 500 + i) * 3) - 1, Math.round(y), 3, 1); g.fillRect(Math.round(x + Math.sin(t / 500 + i) * 3), Math.round(y) - 1, 1, 3); } }
    g.globalAlpha = 1;
  }
}
const FILI_FUENTE = filigrana(52, 0.4);
function renderWish() {
  $('odds').replaceChildren(...RARITY_ODDS.map((o, i) => { const li = nodo('li', '', estrellas(i + 1), nodo('b', '', (o < 0.01 ? (o * 100).toFixed(1).replace('.', ',') : Math.round(o * 100)) + ' %'), nodo('span', '', RARITY_NAMES[i])); li.dataset.q = i + 2; return li; }));
  const pl = S.pityL ?? PITY_LEG; $('pity').textContent = `Épico seguro en ${S.pity} deseo${S.pity === 1 ? '' : 's'}, legendario en ${pl}.`;
  const cada = (id, n, costo) => { $(id).disabled = S.coins < costo; $(id).replaceChildren(n === 1 ? '1 deseo' : `${n} deseos`, plata(costo)); };
  cada('wishBtn', 1, WISH_COST); cada('wish10Btn', 10, WISH10_COST);
  $('lluviaBtn').disabled = S.coins < EV_COST || !!S.ev; $('lluviaBtn').replaceChildren(...(S.ev ? ['¡Ya llueve!'] : ['Echar', plata(EV_COST)]));
}
$('lluviaBtn').onclick = () => { if (S.coins >= EV_COST && !S.ev) send({t: 'lluvia'}); };
$('wishBtn').onclick = () => { if (S.coins >= WISH_COST) send({t: 'wish'}); };
$('wish10Btn').onclick = () => { if (S.coins >= WISH10_COST) send({t: 'wish', n: 10}); };
function renderOnline() {
  $('onlineList').replaceChildren(...S.roster.map((r) => {
    const li = nodo('li', '', nodo('b', '', r.name + (r.id === S.me ? ' (tú)' : '')));
    if (r.rosas > 0 && G.A) li.append(nodo('span', 'rosas', dibujito('rosa'), String(r.rosas)));
    if (S.admin && r.id !== S.me) li.append(botonPx('danger', () => { if (confirm(`¿Sacar a ${r.name} de la plaza por 10 minutos?`)) send({t: 'kick', id: r.id}); }, false, 'Sacar 10 min'));
    return li;
  }));
}
function renderOptions() {
  $('optMusic').replaceChildren(iconCanvas(Audio.musicOn ? 'musica' : 'silencio', 2), Audio.musicOn ? 'Música: sí' : 'Música: no');
  $('optSfx').replaceChildren(iconCanvas(Audio.sfxOn ? 'sonido' : 'silencio', 2), Audio.sfxOn ? 'Sonidos: sí' : 'Sonidos: no');
}
$('optMusic').onclick = () => { Audio.toggleMusic(); renderOptions(); sonar('click'); };
$('optSfx').onclick = () => { Audio.toggleSfx(); renderOptions(); sonar('click'); };
$('optFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); };
$('menuBtn').onclick = () => { sonar('abrir'); openMenu(); };
$('onlineBtn').onclick = () => openSheet('online');
$('actBtn').addEventListener('pointerdown', (e) => {
  e.preventDefault(); const me = meP(); if (!me || S.mode !== 'game') return;
  const it = nearInteract(me); if (it) { interact(it); return; }
  S.actPress = {id: e.pointerId, x: e.clientX, y: e.clientY, a: null, t0: performance.now()};
  try { $('actBtn').setPointerCapture(e.pointerId); } catch {}
  if (conHerr() || libreParaPicar(me)) return; pressAttack(); // pega apenas aprietas, como abajo; arrastrando apuntas
  S.actPress.pego = 1;
});
$('actBtn').addEventListener('pointermove', (e) => {
  const pr = S.actPress; if (!pr || pr.id !== e.pointerId) return;
  const dx = e.clientX - pr.x, dy = e.clientY - pr.y; if (Math.hypot(dx, dy) > 14) pr.a = Math.atan2(dy, dx);
});
const actUp = (e) => {
  const pr = S.actPress; if (!pr || pr.id !== e.pointerId) return; S.actPress = null;
  if (e.type === 'pointercancel') { S.carga = null; return; }
  const a = pr.a ?? aimAngle(); if (pr.pego) { releaseAttack(a); return; } if (!pr.repite) attack(a); // tocar sin arrastrar: autoapunta
};
$('actBtn').addEventListener('pointerup', actUp); $('actBtn').addEventListener('pointercancel', actUp);
$('rodarBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); rodar(); });
{ const b = $('espBtn'); let dedo = null; // apretar, mantener y soltar: corto es la maniobra, largo es el ataque cargado; el hacha se arrastra para apuntar
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); dedo = e.pointerId; try { b.setPointerCapture(e.pointerId); } catch {} if (e.pointerType === 'mouse') PE.aprieta(); else PE.toque.baja(e.clientX, e.clientY); });
  b.addEventListener('pointermove', (e) => { if (e.pointerId === dedo && e.pointerType !== 'mouse') PE.toque.mueve(e.clientX, e.clientY); });
  const sube = (e) => { if (e.pointerId !== dedo) return; dedo = null; if (e.pointerType === 'mouse') PE.suelta(); else PE.toque.sube(e.type === 'pointerup'); };
  b.addEventListener('pointerup', sube); b.addEventListener('pointercancel', sube); }
$('cambiarBtn').onclick = cambiarArma;
function openChat() { $('chat').hidden = false; $('chatText').focus(); }
// La mascota: el botoncito con su cara la guarda en casa o la vuelve a sacar (plaza-mascotas.js).
const ponerMontBtn = MASC.botonMontura($('montBtn'), (id) => send({t: 'montar', id}));
const ponerMascBtn = MASC.botonMascota($('mascBtn'), (m) => send(m ? {t: 'mascCambia', id: m.id} : {t: 'mascCasa', on: true}));
$('chatBtn').onclick = () => { if ($('chat').hidden) openChat(); else $('chat').hidden = true; };
$('chat').onsubmit = (e) => { e.preventDefault(); const i = $('chatText'), t = i.value.trim(); if (t) send({t: 'say', text: t}); i.value = ''; i.blur(); $('chat').hidden = true; };
for (const g of ['saludo', 'baile', 'risa', 'amor', 'enojo', 'sentarse']) { // gestos con íconos pixel
  const b = document.createElement('button'); b.type = 'button'; b.className = 'px-btn'; b.setAttribute('aria-label', g); b.append(iconCanvas(g, 3));
  b.onclick = () => { send({t: 'emote', e: g}); $('gestos').hidden = true; if (g === 'sentarse') S.path = null; };
  $('gestos').append(b);
}
{ const b = document.createElement('button'); b.type = 'button'; b.className = 'px-btn'; b.id = 'tranqBtn'; b.setAttribute('aria-label', 'Tranquilo'); b.setAttribute('aria-pressed', 'false'); b.append(iconCanvas('hoja', 3)); b.onclick = () => { send({t: 'tranquilo', on: !S.tranquiloPedido}); $('gestos').hidden = true; }; $('gestos').append(b); }
$('gestoBtn').onclick = () => { $('gestos').hidden = !$('gestos').hidden; sonar('click'); };
{ const g = $('rotateIcon').getContext('2d'); g.fillStyle = '#fff8e6'; g.fillRect(30, 10, 36, 76); g.fillStyle = '#2a1c28'; g.fillRect(34, 16, 28, 60); g.fillStyle = '#63ab3f'; g.fillRect(36, 18, 24, 56); g.fillStyle = '#fff8e6'; g.fillRect(44, 79, 8, 3); }

// ---------- arranque ----------
let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  { const [w, h] = medida(); if (w && h && (w !== cv.width || h !== cv.height)) resize(); }
  const parado = t < S.stopUntil;
  { const k = Math.round(Math.max(0, Math.min(1, (t - (S.rodarUntil - 250)) / PE.rodarMs())) * 20) / 20, b = $('rodarBtn'); if (b.dataset.k !== String(k)) { b.dataset.k = k; b.style.setProperty('--carga', k); b.classList.toggle('listo', k >= 1); } }
  FR.musica(Audio, S.map, S.mode === 'game' && $('herrero').hidden && !S.tz.musLuna, M_PLAZA); // la Fragua del Portón tiene su propia música
  try { mantenerAtaque(); animaHojas(t); soltarAvisos(); if (!parado) step(dt, t); updateCamera(dt, t); if (!S.cal) render(parado ? S.stopT : t); else callarArriba(); /* con el calabozo abierto (lienzo opaco encima) la plaza no se dibuja */ if (S.mode === 'game' && Math.floor(t / 1000) !== Math.floor((t - dt * 1000) / 1000)) renderHearts(); if (!$('energia').hidden) { const max = S.energia?.max || S.combat?.energia || 100; $('energiaBar').style.width = Math.round(energiaAhora(t) / max * 100) + '%'; } } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
// ?prueba: los mismos ganchos con el servidor de verdad (para probar el grupo con dos navegadores)
if (DEMO || new URLSearchParams(location.search).has('prueba')) window.__pz = {pelea: PE, pr: {send: (m) => send(m), abrir: (id) => id === 'grupo' ? abrirPortal() : openSheet(id), antesala: () => S.antesala?._prueba(), entrar: () => enterGame(), start: () => startFromPress(), cal: () => S.cal},S, gacha: (m) => startGacha(m), deliver: (m) => onMsg(m), calabozo: (m) => abrirCalabozo(m), botsPelean: (on) => { S.botsPelean = !!on; }, room: () => demoRoom, nivel: (n) => demoNivel?.(n), bot: (i, m) => demoBot(i, m) ?? null, darArma: (k) => demoDarArma(k), plata: (c, cr) => demoPlata?.(c, cr), atacar: (a, carga) => { S.mira = a; if (famMia() === 'arco') { S.carga = {t0: now0() - carga}; releaseAttack(a); } else attack(a); }, rodar, toScreen: (x, y) => [(x * zoom - Math.round(camX * zoom)) / dpr, (y * zoom - Math.round(camY * zoom)) / dpr], walkTo: (x, y, g) => walkTo(x, y, g), INTER, interact, action, send, brillos: brillosActivos};
// El cuaderno (inventario): lee S.bag y manda equip/unequip/use/drop por la misma conexión.
$('bagBtn').hidden = false; import('./plaza-inv.js?v=43').then((m) => { invMod = m; m.initInv({S, send, toast, sonar, plata, abrir: () => openSheet('mochila'), enJuego: () => S.mode === 'game' && !S.cal && !S.adopcion && !S.gacha, enBarra: (k) => enBarra(kindOf(k)), alternarBarra: (k) => alternarBarra(kindOf(k)), rapido: (tpl) => QUICK(TEMPLATES[tpl]), usarHerr: (k) => { if (!enBarra(k)) alternarBarra(k); ponerMano(k); }, herrImg: HERR_IMG, peces: FR.peces, pedirPeces: FR.pedirPeces, dibujaPez: FR.dibujaPez, abrirLibro: FR.abrirLibro, startAim: (k) => { const i = S.inv.indexOf(k); if (i >= 0) startAim(i, matchMedia('(pointer:coarse)').matches); }}); });
async function boot() {
  resize(); Audio.init($('music'));
  FR.init({S, send, Audio, sonar, toast, meP, plata, hoja: (id) => openSheet(id), mochila: () => invMod?.openInv('peces'), drawChar, ctx: () => ctx, aPantalla: (x, y) => [Math.round(x * zoom - Math.round(camX * zoom)), Math.round(y * zoom - Math.round(camY * zoom))]});
  RM.init({S, send, sonar, toast, drawFrame, alCambiar: () => { INTER.tierras = interactables('tierras'); }});
  try { await loadArt(Object.keys(MAPS).filter((m) => !MAPS[m].mundo && (!(m in NUEVAS) || m === 'bosque'))); for (const m in NUEVAS) cargarEscena(m); } // el suelo viejo del bosque lo usa la antesala
  catch { toast('No cargó el arte. Revisa tu conexión.'); }
  // el suelo de las Tierras pesa casi un mega: llega después, sin hacer esperar a nadie (mientras, se ve pasto liso).
  // Si no llega (mala señal), se vuelve a pedir a los 2, 4, 8, 16 y 32 s; si aún así no llega, se avisa.
  const cargarSuelo = (m, n = 0) => { const i = new Image(); i.onload = () => { G.ground[m] = i; }; i.onerror = () => { if (n < 5) setTimeout(() => cargarSuelo(m, n + 1), 2000 * 2 ** n); else toast('No cargó el suelo de las Tierras. Revisa tu conexión.'); }; i.src = `./plaza/suelo-${m}.png?v=7`; };
  for (const m of Object.keys(MAPS)) if (MAPS[m].mundo) cargarSuelo(m);
  renderHud();
  if (DEMO) { S.name = 'Tú'; S.admin = true; }
  else {
    try { const r = await fetch('/api/plaza/avatar'); if (r.ok) { const d = await r.json(); S.logged = true; S.name = d.name; S.admin = !!d.admin; } } catch {}
  }
  if ((QS.has('entrar') || ARMERIA) && S.logged) { // vuelve de una casa: directo a la plaza; el sonido arranca con el primer toque
    S.sub = 'main'; enterGame(false);
    const despertar = () => { Audio.unlock(); pantallaCompleta(); removeEventListener('pointerdown', despertar); removeEventListener('keydown', despertar); };
    addEventListener('pointerdown', despertar); addEventListener('keydown', despertar);
  }
  requestAnimationFrame(frame);
}
boot();
