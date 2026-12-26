// Plaza: reglas de la sala compartida en vivo. Módulo puro (sin red), usado por el Durable Object, el modo demo y las pruebas.
// El chat nunca se guarda: solo se reparte a quienes están en el mismo mapa.
// Cada salida es {to, map?, conn?, msg}: 'self' (quien mandó), 'conn' (otra conexión), 'map', 'mapOthers' o 'all'.
// El perfil de cada persona (mochila, monedas, personajes, look) lo guarda el Durable Object cuando sale un mensaje 'me'.
import {MAPS, MAP_IDS, mapW, mapH, enFuente, ASIENTOS, SWORD, BOARD, EGG_SIGN, EGG_AREA, SECRETS, walkable, alcanzable, exitAt, seatsOf} from './plaza-maps.mjs';
import {ATAJOS} from './plaza-plano.mjs';

import {TEMPLATES, LEGACY, SPAWN_POOL as CAT_SPAWN, PRIZE_POOL} from './plaza-catalog.mjs';
import {rollItem, bagOf, canAdd, addItem, takeOne, takeN, partir, equip, unequip, cambiarArmas, statsOf, combatOf, migrateLegacy, pubItem as pubInst} from './plaza-items.mjs';
import {isCasa, casaDe, arreglar, entradaDe, pubCasa, listaCasas, noEntra, vetar, pisable, poner, mover, quitar, pintar, despintar, prender, asiento, sobreAsiento, darCorazon, comprar, ampliar, mudar, PRECIOS_AMPLIAR, CASA_U} from './plaza-casas.mjs';
import {tiendaDelDia} from './casa-core.mjs';
import {armasDelDia, precioArma} from './plaza-botin.mjs';
import {ABIERTO, CARNERO, bajoTierra} from './plaza-criaturas.mjs';
import {pasoBicho, recibeBicho, pasoBalas, LLORA_CERCA, CAIDO_DURA} from './tierras-bichos.mjs';
import {costoForja, RECETAS, MATERIALES, cuantoHay} from './plaza-forja.mjs';
import {golpeHerr, siguienteHerr, herrDe, herrPara, ALCANCE_HERR, esperaHerr, SOBRA_HERR} from './plaza-herramientas.mjs';
import {armTpl, armDe, costoTemple, templar, NIVELES} from './plaza-armaduras.mjs';
import {pagoTramo, CAL_POR_DIA, MIN_SALA} from './plaza-calabozo.mjs';
import {nivelDe, reqNivel} from './plaza-nivel.mjs';
import {HORNO_PAN, OLLA, DURA, FUERZA, SABER, CONVIDA, plato, mezcla, enHorno, porAprender, limpiarCocina, comido, ESPERA_FRASCO, CURA_AGUA, DE_POCION, limpiarFrascos, PREMIOS_VIEJO, fundido} from './plaza-cocina.mjs';
import {HUEVOS, ADENTRO, BOTINES, FLECHAS_MAX, FLECHA_PLUMA, OROS_MAX, INCUBA, PAGA_ROBO, ORO, INCUBADORA, BOTIN, CAJA, nuevoNid, pubNid, exportNid, importNid, limpiarNido, pasoNid, huevoAl, golpeHuevo, pasos, ruido, despertar, sueno, oye, meter, listo, nace} from './plaza-robo.mjs';
import {LIBRETA, CEBO_MAX, mascotaDe, nuevoBosque, pubBosque, acecho, espantar, pasoBosque, alAlcance, limpiarCria, anotar, cobrarDeuda, exportBosque, importBosque} from './plaza-rastros.mjs';
import {PUESTOS, POR_FILA, EJ, CARTEL_FERIA, BARCAZA, PRECIO_MAX, abreNoche, nocheDe, cierraNoche, vendible, precioOk, nuevaFeria, miPuesto, tomarPuesto, limpiarFeria, anotarVenta, pasarNoches, rarezas, abrirPaquete, pubFeria, exportFeria, importFeria} from './plaza-feria.mjs';
import {PUESTO_Y, CAMBIOS, perdido, presoDe, premiosCofre, limpiarVecinos, limpiarViandas} from './plaza-vecinos.mjs';
import {anotarPatio, esFamPatio, limpiarPatio, medallaDe, pruebaVale, PREMIO_MEDALLA} from './plaza-patio.mjs';
import {nuevaTierra, exportTierra, importTierra, pubTierra, miParcela, tomarParcela, puedeRegar, lista as cultivoListo, falta as faltaCultivo, cosechaDe, esCultivo, CULTIVOS, CAJONES, POR_HOJA, ESPANTA, AYUDA_MAX, GIGANTE_MONEDAS} from './plaza-parcela.mjs';
import {limpiarFogon, limpiarPlato, limpiarJunta, juntar, cocinar, cercaFogon} from './plaza-fogon.mjs';
import {etapaDe, minPiso, armasPosibles, armaValida, ARMA_INICIAL, PISOS_ETAPA, ETAPAS, ULTIMA, esFinal} from './plaza-descenso.mjs';
import {BENDICIONES, BEND_MAX} from './plaza-bendiciones.mjs';
import {CAIDAS_MAX, notaGuarida, cofreGrande, premioVuelta, limpiarGuPerfil} from './plaza-guarida.mjs';
import {esVetaPD, cicloVeta, juzgarGolpe, mineralVeta, misticaVisible, TRIZ_MAX, ZONAS, MAPA_TIERRAS, RECURSOS, RECURSOS_TIERRAS, BESTIAS_ZONA, BESTIAS_TIERRAS, ESCALA_TIER, NIDO_VUELVE, NIDO_LEJOS, NIDO_CERCA, OBELISCOS, SANTUARIOS, BENDICIONES_MUNDO, SANTUARIO_ESPERA, DUNGEONS, COFRES_ESCONDIDOS, COFRE_ESC, CAMPOS, COFRES_CAMPO, COFRE_CAMPO, CAMPO_VUELVE, CAMPO_CERCA, SECRETOS_TIERRAS, SECRETO, zonaDe, zonaSegura, nieblaEn, lunaRoja, esNoche} from './plaza-tierras.mjs';
import {guaridas, apartar, pisaBestia, recta} from './plaza-rutas.mjs';
import {SOMBRA_MAPS, SOMBRAS, SOMBRAS_POR_MAPA, SOMBRA_CADA, MUNDO_PASO, MONEDAS_MUNDO_DIA, DROP_VIDA, COSAS, COSAS_POR_MAPA, COSA_CADA, COFRE_CADA, VECINOS, BARRIO, PREMIO_ENCARGO, MERCADER, tipoSombra, lugarLibre, nuevaSombra, pasoSombra, pasoBestia, esBestia, tipoCosa, botinMundo, abanico, encargosDelDia, textoEncargo, mercaderAqui, visitaMercader, ofertasMercader, claseBestia} from './plaza-mundo.mjs';
import {JEFE, jefeDeSemana, pubJefe, puntoJefe, pegarJefe, premiosJefe, pasoJefe, exportJefe, importJefe, topJefe, pasadoDe, importPasado, vuelveEn} from './plaza-jefe.mjs';
import {anotarTumba, tumbasPara, importTumbas} from './plaza-tumbas.mjs';
import {recordsDeSemana, anotarHondo, anotarTiempo, anotarGuarida, pubRecords, importRecords} from './plaza-records.mjs';
import {OBRA, nuevoPueblo, nivelPueblo, premioEncargo, minutosMercader, donar, pubPueblo, importPueblo} from './plaza-pueblo.mjs';
import {limpiarMasc, limpiarMascs, MASCOTA} from './plaza-mascotas.mjs';
import {esMontura, limpiarMonts, BAJA_DE} from './plaza-monturas.mjs';
import {TROFEOS, limpiarTrofeos, sueltaJefe} from './plaza-trofeos.mjs';
import {limpiarVencidos, limpiarVueltas, elegirVueltas, anotarVencido, vueltaAbierta} from './calabozo-vueltas.mjs';
import {elegirOtros, limpiarOtros, MIN_DEMONIO} from './calabozo-otros.mjs';
import {HOJAS, ENTREGA, PREMIO, RECETAS_REMACHE, MATS_REMACHE, tratoOk, falta, hojaCerca, cercaDeRemache} from './plaza-remache.mjs';
import {limpiarPesca, albumPub, manoPub, tasar as tasarPesca, sostener as sostenerPesca, devolver as devolverPesca, vender as venderPesca, lanzar as lanzarPesca, atrapar as atraparPesca, comprarCana, boyaDe, ESPIRITU, MUELLE, PESCADERA, JUEGO_MIN, VENCE as PESCA_VENCE} from './plaza-pesca.mjs';
import {poderesDe, toca as tocaPoder, danoPoder, rayosSobre, PODER_PLAZA} from './plaza-poderes.mjs';
import {grupoDe, puestoDe, crearGrupo, unirGrupo, salirGrupo, desconectar, volver, bajarGrupo, pubGrupo, listaGrupos, limpiarGrupos, destinos} from './plaza-grupos.mjs';
import {especialDe, especialArma, cargaMax, zonaEspecial, tocaZona, danoEspecial} from './plaza-especial.mjs';
import * as PEL from './plaza-pelea.mjs';
import {sumaAguante, AGUANTE, topeAguante, ESQUIVE, esquivePerfecto, haySalida, nuevoParry, pasoParry, golpeParry} from './calabozo-combate.mjs';
import {HACHA} from './calabozo-hacha.mjs';
import {ESTADO, prende, reaccion, puedeHelar, pedazos} from './calabozo-estados.mjs';
import {CULATA, pegado, danoCulata, RELEVO, cierraCombo} from './calabozo-combate.mjs';
import {CARGADOR, RITMO, ARCO_JUSTO, tiroJusto} from './calabozo-maniobras.mjs';
import {FAM, famDe, angulo, enCono, enLinea, danoPlaza, esperaDe, cargaLlena, nuevaBala, danoBala, posBala, segmentoToca, ENERGIA_REGEN, rodarEspera, RODAR_MS, INVULN_GOLPE, PROTEGE_APARECER, TRANQUILO_ESPERA, amparoHasta, retroceso} from './plaza-armas.mjs';
export const EMOTES = ['saludo', 'baile', 'risa', 'amor', 'enojo', 'sentarse'];
export const CHARACTER_COUNT = 54;
export const MAX_INV = 6 /* casillas de la barra rápida */, MAX_HP = 5, WISH_COST = 50, WISH10_COST = 450, START_COINS = 60;
export const DESMONTAR_DIA = 300; // monedas por día que se pueden sacar desmontando objetos
// Lluvia de bombas: 10 monedas a la fuente y llega el mago; el último que quede en la plaza gana.
// Carrera de gallinas: 20 s de apuestas, luego corren 4 gallinas; quien acierta recibe el triple.
export const RACE_BETS = 20000, RACE_PAY = 3, RACE_AMOUNTS = [5, 10, 25], RACE_N = 4, RACE_SEGS = 10, RACE_COOLDOWN = 15000;
export const RACE_NAMES = ['Pepa', 'Turbo', 'Doña Clara', 'Dorada'];
// Atrapa los huevos: 40 s en el huerto; normal 1, dorado 3, podrido -2. El que más junta gana 30 y cada uno se lleva lo que juntó.
export const EGG_INTRO = 3000, EGG_TIME = 40000, EGG_FALL = 1100, EGG_CATCH = 14, EGG_PRIZE = 30, EGG_COOLDOWN = 60000, EGG_PTS = {huevo: 1, dorado: 3, podrido: -2};
export const EV_COST = 10, EV_INTRO = 4200, EV_MAX = 90000, EV_SOLO = 30000, EV_COOLDOWN = 120000, EV_WARN = 1200, EV_R = 22, EV_DMG = 2, EV_PRIZE = 50, EV_TIE = 20, EV_SOLO_PRIZE = 15;
// Rareza de cada personaje (0 común, 1 raro, 2 épico, 3 legendario), en el orden del atlas.
export const RARITY = Array.from({length: CHARACTER_COUNT}, (_, i) => (i === 0 ? 1 : i <= 23 ? 0 : i <= 44 ? 1 : i <= 49 ? 2 : 3));
export const RARITY_NAMES = ['Común', 'Raro', 'Épico', 'Legendario'];
export const RARITY_ODDS = [0.744, 0.2, 0.05, 0.006];
export const STARTERS = [22, 23];
const PITY = 40; // cada 40 deseos sin épico o legendario, el siguiente lo es
export const PITY_LEG = 180; // y a los 180 sin legendario, sale uno seguro
const SIT_RANGE = 44; // margen: la última posición puede llegar un poco tarde
const MAX_TEXT = 80, MOVES_PER_SEC = 10, SAY_GAP = 1500, BAN_MS = 600000;
const ITEMS_PER_MAP = 6, MAX_ITEMS_PER_MAP = 14, SPAWN_EVERY = 20000, PICK_RANGE = 26, IMAN = 48; // las monedas se recogen solas un poco más lejos (imán)
const REGEN_MS = 20000, RESPAWN_KO = 1300;
// En el suelo aparecen monedas y cosas comunes; lo bueno sale de premios y cofres.
const SPAWN_POOL = ['moneda', 'moneda', 'moneda', 'moneda', 'moneda', 'bomba', 'fuego', 'corazon', 'huevo', ...CAT_SPAWN];
const HIST_MAX = 20;
const DROP_COSA = 180000; // lo que no son monedas se agarra a mano: espera tres minutos en el suelo
const MAX_CHICKS = 8, CHICK_LIFE = 240000;

export const today = (now) => new Date(now - 4 * 3600000).toISOString().slice(0, 10); // el día cambia a las 4 a. m. (UTC)
export function validLook(x) {
  const c = x && typeof x === 'object' ? x.c : undefined;
  return {c: Number.isInteger(c) && c >= 0 && c < CHARACTER_COUNT ? c : STARTERS[0]};
}
export function firstName(name) {
  const f = String(name || '').trim().split(/\s+/)[0] || '';
  return f ? [...f].slice(0, 14).join('') : 'Compañero';
}
export function cleanText(s) {
  const t = String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...t].slice(0, MAX_TEXT).join('').trim();
}
// Perfil guardado: se limpia todo lo que venga de afuera.
export function cleanProfile(x, seedLook) {
  const p = x && typeof x === 'object' ? x : {};
  const own = [...new Set((Array.isArray(p.own) ? p.own : []).filter((c) => Number.isInteger(c) && c >= 0 && c < CHARACTER_COUNT))];
  for (const s of STARTERS) if (!own.includes(s)) own.push(s);
  // Quien ya había elegido un personaje común antes del gacha lo conserva.
  const seed = seedLook && Number.isInteger(seedLook.c) ? seedLook.c : -1;
  if (!x && seed >= 0 && RARITY[seed] === 0 && !own.includes(seed)) own.push(seed);
  const look = validLook(p.look);
  return {
    // La mochila vieja (nombres) se guarda solo para migrarla una vez a objetos de verdad.
    legacy: p.migrated ? [] : (Array.isArray(p.legacy) ? p.legacy : Array.isArray(p.inv) ? p.inv : []).filter((k) => LEGACY[k]).slice(0, 12),
    migrated: !!p.migrated,
    coins: Number.isInteger(p.coins) && p.coins >= 0 ? Math.min(p.coins, 999999) : START_COINS,
    cristales: Number.isInteger(p.cristales) && p.cristales > 0 ? Math.min(p.cristales, 9999) : 0, // cristales de forja
    own, look: !x ? {c: own.includes(seed) ? seed : own[0]} : own.includes(look.c) ? look : {c: own[0]},
    day: typeof p.day === 'string' ? p.day : '', pity: Number.isInteger(p.pity) ? p.pity : 0, rolls: Number.isInteger(p.rolls) ? p.rolls : 0, pityL: Number.isInteger(p.pityL) && p.pityL > 0 ? p.pityL : 0,
    bench: p.bench && typeof p.bench.day === 'string' && Array.isArray(p.bench.set) ? {day: p.bench.day, set: p.bench.set.filter(Number.isInteger).slice(0, 8), done: !!p.bench.done} : {day: '', set: [], done: false},
    crown: typeof p.crown === 'string' ? p.crown : '',
    tranquilo: !!p.tranquilo,
    xp: Number.isInteger(p.xp) && p.xp > 0 ? Math.min(p.xp, 1e7) : 0,
    rosas: Number.isInteger(p.rosas) && p.rosas > 0 ? Math.min(p.rosas, 99999) : 0, // rosas recibidas
    // la partida del calabozo en curso y las cobradas hoy: van en el perfil porque la sala se duerme mientras juegas
    calRun: limpiarRun(p.calRun), // la partida del descenso guardada (la del formato viejo se descarta)
    gu: limpiarGuPerfil(p.gu), // lo ganado en la Guarida larga: set del Coloso, materiales, seguro, cofre del día y marcas
    calGu: limpiarGu(p.calGu), // la partida de la Guarida larga: va en su propio lugar y no toca la del descenso
    calDia: p.calDia && typeof p.calDia.d === 'string' && Number.isInteger(p.calDia.n) ? {d: p.calDia.d, n: p.calDia.n} : null,
    // encargos de los vecinos (del día) y monedas que ya soltó el mundo hoy para esta persona (tope diario)
    mis: p.mis && typeof p.mis.d === 'string' && Array.isArray(p.mis.l) ? {d: p.mis.d, l: p.mis.l.filter((e) => e && typeof e.k === 'string' && Number.isInteger(e.n) && Number.isInteger(e.h)).slice(0, 3).map((e) => ({v: String(e.v), k: e.k, n: e.n, h: e.h, cob: !!e.cob}))} : null,
    mundo: p.mundo && typeof p.mundo.d === 'string' && Number.isInteger(p.mundo.c) ? {d: p.mundo.d, c: p.mundo.c} : null,
    desm: p.desm && typeof p.desm.d === 'string' && Number.isInteger(p.desm.c) ? {d: p.desm.d, c: p.desm.c} : null, // monedas sacadas hoy desmontando
    found: p.found && typeof p.found === 'object' ? Object.fromEntries(Object.entries(p.found).filter(([, v]) => typeof v === 'string').slice(0, 10)) : {},
    cofT: p.cofT && typeof p.cofT.d === 'string' && Array.isArray(p.cofT.l) ? {d: p.cofT.d, l: [...new Set(p.cofT.l.filter((i) => Number.isInteger(i) && i >= 0 && i < 100))]} : null, // cofres escondidos abiertos hoy
    secT: Array.isArray(p.secT) ? [...new Set(p.secT.filter((k) => typeof k === 'string' && SECRETOS_TIERRAS.some((x) => x.id === k)))] : [], // secretos de las Tierras ya encontrados (para siempre)
    obel: Array.isArray(p.obel) ? [...new Set(p.obel.filter((i) => Number.isInteger(i) && i >= 0 && i < 16))] : [], // obeliscos de viaje descubiertos
    zonas: Array.isArray(p.zonas) ? [...new Set(p.zonas.filter((k) => typeof k === 'string' && ZONAS[k]))] : [], // zonas de las Tierras ya pisadas
    masc: limpiarMasc(p.masc), // la mascota adoptada {id, nombre}; null = le toca la adopción al entrar
    mascs: limpiarMascs(p.mascs, limpiarMasc(p.masc)), // las otras mascotas que ganaste
    monts: limpiarMonts(p.monts), // las monturas que te ganaste
    trof: limpiarTrofeos(p.trof), // lo que ya te soltaron los jefes
    jef: vencidosDe(p), // cuántas veces cayó cada jefe del calabozo: el de siempre y el de la segunda vuelta
    mascCasa: !!p.mascCasa, // la mascota se quedó en casa (guardada): no te sigue hasta que la saques
    pesca: limpiarPesca(p.pesca), // el Estanque de los espíritus: álbum, récords, cañas y lo pagado hoy
    picos: herrDe(p).pico, hachas: herrDe(p).hacha, // el nivel del pico y del hacha que forjó Bruni
    vec: limpiarVecinos(p.vec), // los vecinos que sacaste del calabozo: su puesto está abierto
    vian: limpiarViandas(p.vian), // lo que te dieron los puestos para la próxima bajada
    cofG: Number.isInteger(p.cofG) && p.cofG > 0 ? Math.min(p.cofG, 1e6) : 0, // cofres que te abrió Ganzúa
    patio: limpiarPatio(p.patio), // tu mejor marca con cada arma en el patio de práctica
    coc: limpiarCocina(p.coc), fra: limpiarFrascos(p.fra), fog: limpiarFogon(p.fog), // recetas aprendidas, el plato que llevas en la guata y los tres frascos de la fuente
    nido: limpiarNido(p.nido), // huevos robados, incubadora y flechas con pluma
    cria: limpiarCria(p.cria), // la libreta del guardabosques
    noct: Number.isInteger(p.noct?.n) && Array.isArray(p.noct.l) ? {n: p.noct.n, l: p.noct.l.filter((i) => i >= 0 && i < 3).slice(0, 3)} : {n: 0, l: []}, // qué compraste esta noche en la barcaza
    ayuH: Number.isInteger(p.ayuH) && p.ayuH > 0 ? Math.min(p.ayuH, AYUDA_MAX) : 0, // cosecha de más que ganaste regando parcelas ajenas
    remache: tratoOk(p.remache), // el trato de Remache: en qué va y qué hojas del plano encontró
  };
}

export function createRoom() {
  return {golpes: [], poderes: [], balas: new Map(), players: new Map(), bans: new Map(), items: new Map(), profiles: new Map(), nextSpawn: new Map(), chicks: new Map(), sword: {pulls: 0, last: 0, emptyUntil: 0}, stampede: new Map(),
    ledger: new Map(), serials: new Map(), dirty: new Set(), gone: new Set(), stone: null,
    casas: new Map(), casaDe: new Map(), casasSucias: new Set(),
    huerto: nuevaTierra(), feria: nuevaFeria(), bos: nuevoBosque(), nid: nuevoNid(), sombras: new Map(), cosas: new Map(), mundoT: 0, mundoNext: new Map(), cofreAt: 0, merc: null, jefe: null, jefePasado: null, jefeSucio: false, records: null, pueblo: nuevoPueblo()};
}
// Estado compartido del mundo (ítems en el suelo, gallinas, espada). Se guarda para que, si la sala se duerme
// (hibernación) y despierta, todos sigan viendo exactamente los mismos objetos.
export const WORLD_MSGS = new Set(['spawn', 'gone', 'chick', 'sword', 'jefeCae', 'pueblo']);
export function exportWorld(room) {
  return {items: [...room.items.values()], chicks: [...room.chicks.values()], nextSpawn: Object.fromEntries(room.nextSpawn), sword: {...room.sword}, serials: Object.fromEntries(room.serials), stone: room.stone, jefe: exportJefe(room.jefe), jefePasado: room.jefePasado || null, records: room.records || null, tumbas: room.tumbas || [], pueblo: room.pueblo, huerto: exportTierra(room.huerto), feria: exportFeria(room.feria), bos: exportBosque(room.bos), nid: exportNid(room.nid)};
}
export function importWorld(room, w) {
  if (!w || typeof w !== 'object') return;
  const ok = (o) => o && typeof o.id === 'string' && MAP_IDS.includes(o.map) && Number.isFinite(o.x) && Number.isFinite(o.y);
  const inst = (o) => o && typeof o === 'object' && typeof o.uid === 'string' && TEMPLATES[o.tpl] ? o : undefined;
  room.items.clear();
  for (const it of Array.isArray(w.items) ? w.items : []) {
    if (!ok(it)) continue;
    const k = it.k === 'moneda' ? 'moneda' : LEGACY[it.k] || it.k;
    if (k !== 'moneda' && !TEMPLATES[k]) continue;
    const o = {id: it.id, map: it.map, k, x: it.x, y: it.y}, i = inst(it.inst);
    if (Number.isFinite(it.vence)) o.vence = it.vence;
    if (Number.isInteger(it.v) && it.v > 0 && it.v <= 5) o.v = it.v;
    if (i) o.inst = i;
    if (MAPS[o.map].bloques && !alcanzable(o.map, o.x, o.y)) [o.x, o.y] = pick(MAPS[o.map].itemSpots); // quedó del plano viejo
    room.items.set(o.id, o);
  }
  for (const [tpl, n] of Object.entries(w.serials && typeof w.serials === 'object' ? w.serials : {})) if (TEMPLATES[tpl] && Number.isInteger(n) && n > (room.serials.get(tpl) || 0)) room.serials.set(tpl, n);
  if (inst(w.stone)) room.stone = w.stone;
  room.chicks.clear(); for (const c of Array.isArray(w.chicks) ? w.chicks : []) if (ok(c) && Number.isFinite(c.born)) room.chicks.set(c.id, c);
  room.nextSpawn.clear(); for (const [m, at] of Object.entries(w.nextSpawn || {})) if (MAP_IDS.includes(m) && Number.isFinite(at)) room.nextSpawn.set(m, at);
  if (w.sword && typeof w.sword === 'object') for (const k of ['pulls', 'last', 'emptyUntil']) if (Number.isFinite(w.sword[k])) room.sword[k] = w.sword[k];
  room.jefe = importJefe(w.jefe); room.jefePasado = importPasado(w.jefePasado); room.records = importRecords(w.records); room.tumbas = importTumbas(w.tumbas);
  room.pueblo = importPueblo(w.pueblo); room.huerto = importTierra(w.huerto); room.feria = importFeria(w.feria); room.bos = importBosque(w.bos); room.nid = importNid(w.nid);
}
export function isBanned(room, owner, now) { const u = room.bans.get(owner); return !!u && now < u; }

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
const maxOf = (p) => p.maxHp || MAX_HP;
const hpNow = (p, now) => (p.hp >= maxOf(p) ? maxOf(p) : Math.min(maxOf(p), p.hp + Math.floor((now - p.lastHit) / REGEN_MS)));
const pub = (p, now) => ({id: p.id, name: p.name, look: p.look, x: p.x, y: p.y, hp: hpNow(p, now), maxHp: maxOf(p), weapon: p.weapon || null, sit: !!p.sit, crown: p.crown === today(now), tranquilo: tranqOn(p, now), masc: p.masc || null, mont: p.mont || null, arm: p.arm || null, mano: p.mano || null});
const pubItem = (i) => ({id: i.id, k: i.k, x: i.x, y: i.y, q: i.inst ? i.inst.q : TEMPLATES[i.k]?.q ?? 1, ...(i.de ? {de: i.de} : {})});
const pubChick = (c, now) => ({id: c.id, x: c.x, y: c.y, gold: c.gold, age: now - c.born});
const inMap = (room, map) => [...room.players.values()].filter((p) => p.map === map);
// quienes están de verdad en el mapa: el que juega una mazmorra (abajo) no está, ni para pegarle ni para verlo
const enJuego = (room, map) => inMap(room, map).filter((p) => !p.abajo);
const visibles = (room, p) => inMap(room, p.map).filter((q) => q === p || !q.abajo);
const itemsIn = (room, map) => [...room.items.values()].filter((i) => i.map === map);
const chicksIn = (room, map) => [...room.chicks.values()].filter((c) => c.map === map);
const roster = (room) => ({to: 'all', msg: {t: 'roster', list: [...room.players.values()].map((p) => ({id: p.id, name: p.name, map: p.map, rosas: room.profiles.get(p.owner)?.rosas || 0}))}});
// La espada es única: la piedra está vacía mientras alguien la tenga (o esté tirada en el suelo).
const swordFree = (room) => !!room.stone || !(room.serials.get('espada_piedra') > 0);
const swordMsg = (room, now, extra = {}) => ({t: 'sword', pulls: room.sword.pulls, empty: now < room.sword.emptyUntil || !swordFree(room), ...extra});
const connOf = (room, p) => { for (const [c, q] of room.players) if (q === p) return c; return null; };
const prof = (room, p) => room.profiles.get(p.owner);
const meMsg = (room, p, to = 'self') => {
  const f = prof(room, p);
  const st = statsOf(room, p.owner);
  const msg = {t: 'me', bag: [...bagOf(room, p.owner).values()].map(pubInst), stats: st, combat: {...combatOf(st), maxHp: combatOf(st).maxHp + (p.panza || 0)}, coc: f.coc, fra: f.fra, fog: f.fog, coins: f.coins, herr: herrDe(f), cristales: f.cristales || 0, own: [...f.own], look: f.look, masc: f.masc, mascs: f.mascs || [], monts: f.monts || [], mont: p.mont || null, mascCasa: !!f.mascCasa, weapon: p.weapon || null, vec: f.vec || [], vian: f.vian || [], cof: (f.vec || []).includes('llaves') ? premiosCofre(p.owner, f.cofG || 0) : null, pity: PITY - f.pity, pityL: PITY_LEG - (f.pityL || 0), nivel: nivelDe(f.xp)};
  return to === 'self' ? {to, msg} : {to: 'conn', conn: connOf(room, p), msg};
};
// Recalcula lo que el equipo cambia en el personaje: vida máxima y arma visible.
function refresh(room, p, now) {
  const c = combatOf(statsOf(room, p.owner)), bag = bagOf(room, p.owner);
  p.panza = comido(prof(room, p), now) === 'vida' ? 1 : 0; c.maxHp += p.panza; // pan de trigo: un corazón más
  let w = null;
  for (const it of bag.values()) if (it.lugar === 'equipo:arma' && TEMPLATES[it.tpl]) w = {k: it.tpl, fam: famDe(it.tpl), q: it.q ?? TEMPLATES[it.tpl].q, set: TEMPLATES[it.tpl].set || null, el: TEMPLATES[it.tpl].el || null, fo: it.fo || 0};
  const old = p.weapon && typeof p.weapon === 'object' ? p.weapon : null, a = armDe(bag.values());
  const arm = a.ver.pecho || a.ver.pies ? a.ver : null, s = statsOf(room, p.owner);
  const changed = JSON.stringify(w) !== JSON.stringify(old) || c.maxHp !== maxOf(p) || JSON.stringify(arm) !== JSON.stringify(p.arm || null);
  p.arm = arm; p.armEf = a.efecto; p.def = s.def || 0; // lo que se ve, el efecto de 4 piezas y la defensa
  // p.hp no se toca: hpNow ya topa con la vida máxima nueva (reescribirla contaba dos veces la regeneración).
  p.weapon = w; p.maxHp = c.maxHp;
  return changed;
}
const gearMsg = (p) => ({to: 'map', map: p.map, msg: {t: 'gear', id: p.id, weapon: p.weapon || null, maxHp: maxOf(p), arm: p.arm || null}});
const hist = (it, txt) => { it.hist = [...(it.hist || []), txt].slice(-HIST_MAX); };
const conns = (room, owner) => [...room.players].filter(([, q]) => q.owner === owner);
// Premio a alguien (por owner): si no cabe, se pierde y se avisa.
// Objeto por vencer al jefe: uno que quepa en la mochila; si está llena del todo, se paga en monedas.
const PAGO_SIN_ESPACIO = 30;
function premioJefe(room, p, now, tpl = null) {
  if (tpl && canAdd(room, p.owner, tpl)) return award(room, p.owner, tpl, now);
  const caben = tpl ? [] : PRIZE_POOL.filter((k) => canAdd(room, p.owner, k));
  if (caben.length) return award(room, p.owner, pick(caben), now);
  const f = prof(room, p); f.coins += PAGO_SIN_ESPACIO;
  return [{to: 'self', msg: {t: 'full', k: null, coins: PAGO_SIN_ESPACIO}}, meMsg(room, p)];
}
function award(room, owner, tplId, now) {
  const out = [], who = conns(room, owner), name = who[0]?.[1].name || '';
  if (!canAdd(room, owner, tplId)) { for (const [c] of who) out.push({to: 'conn', conn: c, msg: {t: 'full', k: tplId}}); return out; }
  const it = rollItem(tplId, {now, por: name, serials: room.serials});
  if (!it || !addItem(room, owner, it)) return out;
  for (const [c, q] of who) out.push({to: 'conn', conn: c, msg: {t: 'prize', it: pubInst(it)}}, meMsg(room, q, 'conn'));
  // una legendaria es noticia: toda la plaza se entera (nombre visible y arma; nunca el owner)
  if (TEMPLATES[tplId].q >= 5 && TEMPLATES[tplId].slot === 'arma' && name) out.push({to: 'all', msg: {t: 'legendaria', name, tpl: tplId}});
  return out;
}
// el Huerto a cada quien que está ahí: qué cajón es suyo y cuál puede regar cambia según quién mira
const huertoMsgs = (room, now, ev = {}) => [...room.players].filter(([, q]) => q.map === 'huerto').map(([c, q]) => ({to: 'conn', conn: c, msg: {t: 'huerto', ...pubTierra(room.huerto, q.owner, now), ...ev}}));
const miCultivo = (room, owner, now) => { const c = room.huerto.l[miParcela(room.huerto, owner)]?.c; return c ? {k: c.k, f: faltaCultivo(c, now)} : null; };
// los puestos del Mercadillo, a cada quien que está ahí (la caja y las ventas solo las ve su dueño)
const feriaDe = (room, q, ev = {}) => ({t: 'feria', ...pubFeria(room.feria, q.owner, pubInst), ...ev});
const feriaMsgs = (room, ev) => [...room.players].filter(([, q]) => q.map === 'mercadillo').map(([c, q]) => ({to: 'conn', conn: c, msg: feriaDe(room, q, ev)}));
const vendidoMsgs = (room, owner, m) => [...room.players].filter(([, q]) => q.owner === owner).map(([c]) => ({to: 'conn', conn: c, msg: {t: 'vendido', ...m}}));
function feriaStep(room, now) { // la barcaza pasa una vez por noche
  const v = pasarNoches(room.feria, now); if (!v.length) return [];
  room.jefeSucio = true; return [...v.flatMap((x) => vendidoMsgs(room, x.o, {de: null, tpl: x.tpl, n: x.n, p: x.p})), ...feriaMsgs(room, {})];
}
// las criaturas del Bosque
const bosqueMsg = (room, now) => ({to: 'map', map: 'bosque', msg: {t: 'bos', ...pubBosque(room.bos, now)}});
function bosqueStep(room, now) {
  if (!inMap(room, 'bosque').length) return [];
  const {cambio, cae} = pasoBosque(room.bos, now, esNoche(now)), out = cambio ? [bosqueMsg(room, now)] : [];
  for (const c of cae) { const p = [...room.players.values()].find((q) => q.id === c.por); if (p?.owner) out.push(...tomada(room, p, c, now)); }
  return out;
}
function tomada(room, p, c, now) { // a la libreta: monedas, carnada y, con cinco, mascota
  const f = prof(room, p), r = anotar(room.bos, f.cria, c, p, today(now), now); f.coins += r.paga; room.jefeSucio = true;
  const pe = (f.pesca ||= limpiarPesca(null)); pe.cebo = Math.min(CEBO_MAX, (pe.cebo || 0) + r.cebo);
  if (r.masc) { const id = mascotaDe(c.k); f.mascs ||= []; if (f.masc?.id !== id && !f.mascs.some((m) => m.id === id)) f.mascs.push(limpiarMasc({id})); }
  const out = [{to: 'map', map: 'bosque', msg: {t: 'bosVe', id: p.id, k: c.k, v: c.v, x: c.x, y: c.y}}, {to: 'self', msg: {t: 'cria', a: 'toma', ...r}}].map((o) => (o.to === 'self' ? {to: 'conn', conn: [...room.players].find(([, q]) => q === p)?.[0], msg: o.msg} : o));
  const me = meMsg(room, p); out.push({to: 'conn', conn: out[1].conn, msg: me.msg});
  if (r.de) for (const [conn, q] of room.players) if (q.owner === c.cinta.o) { const d = cobrarDeuda(room.bos, q.owner); if (d) { prof(room, q).coins += d.n; out.push({to: 'conn', conn, msg: {t: 'cria', a: 'cinta', ...d}}, {to: 'conn', conn, msg: meMsg(room, q).msg}); } }
  return out;
}
const asusta = (room, p, c, now) => { espantar(room.bos, c, p, now); return [bosqueMsg(room, now)]; };
const conPluma = (b, d = b.dano) => (b.pluma ? Math.max(d + 1, Math.round(d * FLECHA_PLUMA)) : d); // sin pluma pega lo de siempre
// ---------- el Nido: huevos por capas, robo de noche e incubadora ----------
const nidMsg = (room) => ({to: 'map', map: JEFE.map, msg: {t: 'nid', ...pubNid(room.nid)}});
const mioNido = (room, p, now) => { const n = prof(room, p)?.nido; return n ? {oro: n.oro, fl: n.fl, bot: n.bot === today(now) ? 1 : 0, no: n.no === nocheDe(now) ? 1 : 0, inc: n.inc ? Math.max(0, n.inc + INCUBA - now) : null} : undefined; };
const nidoYo = (room, p, now, m = {}) => ({to: 'conn', conn: connOf(room, p), msg: {t: 'nido', mio: mioNido(room, p, now), ...m}});
function hazRuido(room, p, r, now) { // el Pollo dormido oye algo; si junta mucho, despierta
  const j = room.jefe; if (!j?.zz || !(r > 0)) return [];
  if (!ruido(j, r, now)) return [{to: 'map', map: JEFE.map, msg: {t: 'nidR', n: +j.ru.toFixed(2)}}];
  despertar(j, now); return [jefeMsg(room, now)];
}
function nidoStep(room, now) {
  const out = pasoNid(room.nid, now) ? [nidMsg(room)] : [], j = room.jefe, n = room.nid;
  if (n.oro) { const p = [...room.players.values()].find((q) => q.id === n.oro); if (!p || p.map !== JEFE.map || p.ko || p.abajo || (j && !j.zz && tranqOn(p, now))) { // en paz y con el Pollo despierto no se roba: el huevo vuelve
      n.oro = null; if (j) j.falta = 0; out.push(nidMsg(room)); if (p) out.push(nidoYo(room, p, now, {a: 'cayo'})); } }
  const s = j && sueno(j, esNoche(now), now); if (s) out.push(jefeMsg(room, now)); return out;
}
const sueltaOro = (room, p, now) => { if (room.nid.oro !== p.id) return []; room.nid.oro = null; if (room.jefe) room.jefe.falta = 0; return [nidMsg(room), nidoYo(room, p, now, {a: 'cayo'})]; };
function escapa(room, p, now) { // cruzó el hueco con el huevo en brazos
  if (room.nid.oro !== p.id) return []; const f = prof(room, p), n = f.nido, limpio = !!room.jefe?.zz;
  room.nid.oro = null; if (room.jefe) room.jefe.falta = 0; n.oro = Math.min(OROS_MAX, n.oro + 1); n.no = nocheDe(now); f.coins += PAGA_ROBO; room.jefeSucio = true;
  return [{to: 'map', map: JEFE.map, msg: {t: 'nid', ...pubNid(room.nid), nota: 1}}, nidoYo(room, p, now, {a: 'robo', limpio, mon: PAGA_ROBO}), meMsg(room, p, 'conn')];
}
function pegaHuevo(room, p, i, now) {
  const r = golpeHuevo(room.nid, i, p.owner, now), e = HUEVOS[i], j = room.jefe, out = [{to: 'map', map: JEFE.map, msg: {t: 'nidH', i, c: r.c, capa: r.capa ? 1 : 0}}];
  if (j?.zz) out.push(...hazRuido(room, p, oye(j, now) ? 0.55 : 0, now)); else if (j && !j.muerto) { j.enojo = now + 7000; j.despierto = true; } // son sus huevos: viene
  if (!r.abre) return out; const que = ADENTRO[e.k]; room.jefeSucio = true;
  if (que.sale) { const m = nuevaSombra(newId(), JEFE.map, que.sale, p.x, p.y + 1, now); room.sombras.set(m.id, m); out.push({to: 'map', map: JEFE.map, msg: {t: 'sombra', m: pubSombra(m)}}); }
  for (const o of r.de) {
    const q = [...room.players.values()].find((z) => z.owner === o && z.map === JEFE.map), f = q && prof(room, q); if (!f) continue; const n = f.nido, d = today(now);
    if (n.hue.d !== d) n.hue = {d, l: []}; if (n.hue.l.includes(i)) { out.push(nidoYo(room, q, now, {a: 'huevo', k: e.k, ya: 1})); continue; } n.hue.l.push(i); // cada huevo paga una vez al día
    let mon = que.mon || 0, obj = que.obj; const it = obj && rollItem(obj, {now, por: q.name, serials: room.serials}); if (obj && !(it && addItem(room, o, it))) { mon += 6; obj = undefined; }
    f.coins += mon; n.fl = Math.min(FLECHAS_MAX, n.fl + (que.fl || 0)); let cria = 0; if (que.cria && Math.random() < que.cria && n.oro < OROS_MAX) { n.oro++; cria = 1; }
    out.push(nidoYo(room, q, now, {a: 'huevo', k: e.k, mon, obj, fl: que.fl, cria}), meMsg(room, q, 'conn'));
  }
  return out;
}
const hello = (room, p, now) => (reponerCosas(room, p.map, now), {to: 'self', msg: {
  cinta: ((d) => { if (!d) return undefined; prof(room, p).coins += d.n; room.jefeSucio = true; return d; })(cobrarDeuda(room.bos, p.owner)), // va primero: las monedas de abajo ya la cuentan
  t: 'hello', you: p.id, map: p.map, players: visibles(room, p).map((q) => pub(q, now)), items: itemsIn(room, p.map).map(pubItem),
  chicks: chicksIn(room, p.map).map((c) => pubChick(c, now)), sword: swordMsg(room, now), ev: evPub(room, now), race: racePub(room, now), eggs: eggPub(room, now),
  sombras: sombrasIn(room, p.map).map(pubSombra), cosas: cosasIn(room, p.map).map((c) => pubCosa(c, now)), merc: mercaderAqui(now, minutosMercader(nivelPueblo(room.pueblo.fondo))), pueblo: pubPueblo(room.pueblo),
  jefe: p.map === JEFE.map ? pubJefe(jefeAhora(room, now), now) : null,
  obel: p.map === 'tierras' ? [...((prof(room, p)?.obel) || p.obel || [])] : undefined,
  zonas: p.map === 'tierras' ? [...((prof(room, p)?.zonas) || p.zonas || [])] : undefined,
  cofT: p.map === 'tierras' ? cofresHoy(prof(room, p) || p, now) : undefined,
  secT: p.map === 'tierras' ? [...((prof(room, p) || p).secT || [])] : undefined,
  jefeVivo: !jefeAhora(room, now).muerto, cult: miCultivo(room, p.owner, now),
  huerto: p.map === 'huerto' ? pubTierra(room.huerto, p.owner, now) : undefined,
  nid: p.map === JEFE.map ? {...pubNid(room.nid), mio: mioNido(room, p, now)} : undefined,
  bos: p.map === 'bosque' ? pubBosque(room.bos, now) : undefined,
  feria: p.map === 'mercadillo' ? feriaDe(room, p) : undefined, caja: room.feria.l[miPuesto(room.feria, p.owner)]?.caja || 0,
  esp: {n: p.esp || 0, max: espMax(p)},
}});
const evPub = (room, now) => {
  const e = room.ev; if (!e) return null;
  return {phase: e.phase, by: e.by, name: e.name, in: Math.max(0, e.liveAt - now), alive: e.alive ? [...e.alive] : [], n0: e.n0 || 0, left: e.end ? Math.max(0, e.end - now) : 0,
    drops: (e.drops || []).map((d) => ({id: d.id, x: d.x, y: d.y, in: Math.max(0, d.at - now)}))};
};
// ---------- casas ----------
// Mensaje para quien mandó (self) o para otra conexión (cuando la dueña cierra o echa a alguien).
const para = (room, p, msg, mine) => (mine ? {to: 'self', msg} : {to: 'conn', conn: connOf(room, p), msg});
const others = (room, map, but, msg) => [...room.players].filter(([, q]) => q.map === map && q !== but).map(([c]) => ({to: 'conn', conn: c, msg}));
const helloCasa = (room, p, casa, now, mine = true) => {
  const mia = casa.owner === p.owner;
  return para(room, p, {t: 'hello', you: p.id, map: p.map, players: visibles(room, p).map((q) => pub(q, now)), casa: {...pubCasa(room, casa), ...(mia ? {bienvenida: casa.bienvenida, elegir: casa.porElegir, estreno: casa.estreno, precio: PRECIOS_AMPLIAR[casa.nivel] ?? null} : {})}, mia}, mine);
};
const AVISO = {cerrada: (c) => `${c.nombre} cerró su casa.`, llena: (c) => `La casa de ${c.nombre} está llena.`, vetado: (c) => `${c.nombre} te pidió salir un rato.`, echado: (c) => `${c.nombre} te pidió salir de su casa.`};
const aviso = (k, casa) => ({t: 'aviso', k, txt: AVISO[k](casa)});
// Lleva a alguien a una casa: lo ven salir del mapa que deja y llegar al nuevo; entra por la puerta.
function aCasa(room, p, casa, now, mine = true) {
  const old = p.map, map = 'casa:' + casa.id, out = [];
  if (old && old !== map) out.push(...evOut(room, p), {to: 'map', map: old, msg: {t: 'leave', id: p.id}});
  arreglar(room, casa, casa.owner === p.owner ? room.profiles.get(p.owner) : null, now, today(now));
  const [x, y] = entradaDe(casa);
  Object.assign(p, {map, x, y, sit: false});
  if (old !== map) out.push(...others(room, map, p, {t: 'join', p: pub(p, now)}));
  out.push(helloCasa(room, p, casa, now, mine), roster(room));
  return out;
}
// Manda a una visita de vuelta a su propia casa, con aviso.
function aSuCasa(room, q, k, casa, now) {
  return [...aCasa(room, q, casaDe(room, q.owner, q.name, now), now, false), para(room, q, aviso(k, casa), false)];
}
// Si un asiento se movió o se guardó, quien estaba sentada ahí queda de pie (todos lo ven).
const levantar = (room, casa, map) => inMap(room, map).filter((q) => q.sit && !sobreAsiento(room, casa, q)).map((q) => { q.sit = false; return {to: 'map', map, msg: {t: 'move', id: q.id, x: q.x, y: q.y}}; });
// Lo único que se puede hacer dentro de una casa: en casa no se pelea, no se lanza ni se tira nada.
const EN_CASA = new Set(['pausa', 'tranquilo', 'move', 'say', 'emote', 'look', 'use', 'equip', 'unequip', 'casa', 'casas', 'tienda', 'comprar', 'poner', 'mover', 'quitar', 'pintar', 'despintar', 'abrir', 'echar', 'prender', 'sentar', 'corazon', 'bienvenida', 'ampliar', 'mudar', 'estreno', 'desmontar', 'mascota', 'mascCasa', 'mascCambia']);
const SOLO_CASA = new Set(['casa', 'poner', 'mover', 'quitar', 'pintar', 'despintar', 'abrir', 'echar', 'prender', 'sentar', 'corazon', 'bienvenida', 'ampliar', 'mudar', 'estreno']);

const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function spawnItem(room, map, k, x, y) {
  const it = {id: newId(), map, k, x: Math.round(x), y: Math.round(y)};
  room.items.set(it.id, it);
  return {to: 'map', map, msg: {t: 'spawn', it: pubItem(it)}};
}

// ---------- el mundo: sombras, cosas que se rompen y el cofre dorado ----------
const sombrasIn = (room, map) => [...room.sombras.values()].filter((m) => m.map === map);
const cosasIn = (room, map) => [...room.cosas.values()].filter((c) => c.map === map);
const pubSombra = (m) => ({id: m.id, k: m.k, x: Math.round(m.x), y: Math.round(m.y), hp: m.hp, max: m.max, ...(m.t ? {t: m.t} : {}), ...(m.cor ? {cor: 1} : {}), ...(m.lu ? {lu: 1} : {}), ...(m.duerme ? {zz: 1} : {}), ...(m.vuelve ? {vu: 1} : {}), ...(m.elite ? {el: 1} : {}), ...(m.est ? {est: m.est, pa: +(m.pa || 0).toFixed(2)} : {})});
// pd: en qué punto de su vuelta va la luz de la grieta de una veta (ms), para que el teléfono la dibuje al compás del servidor
const pubCosa = (c, now) => ({id: c.id, k: c.k, x: c.x, y: c.y, hp: c.hp, max: c.max, ...(c.est ? {est: 1} : {}), ...(c.f0 !== undefined && now ? {pd: (now + c.f0) % cicloVeta(c.k)} : {}), ...(c.triz ? {triz: c.triz} : {})});
// Mensaje a la conexión de una persona: sirve aunque el golpe lo haya avanzado el latido de otra (tick).
const aEl = (room, p, msg) => ({to: 'conn', conn: connOf(room, p), msg});
const lejosDeTodos = (room, map, pt, r) => pt && inMap(room, map).every((q) => Math.hypot(q.x - pt[0], q.y - pt[1]) > r);
function nuevaCosa(room, map, k) {
  const ocupado = [...cosasIn(room, map), ...itemsIn(room, map), ...sombrasIn(room, map)];
  let pt = null;
  for (let i = 0; i < 6 && !lejosDeTodos(room, map, pt, 40); i++) pt = lugarLibre(map, Math.random, ocupado);
  if (!lejosDeTodos(room, map, pt, 40)) return null;
  const c = {id: newId(), map, k, x: pt[0], y: pt[1], hp: COSAS[k].hp, max: COSAS[k].hp};
  room.cosas.set(c.id, c);
  return c;
}
// Repone jarrones, cajas y barriles de un mapa (cada 25 s; la primera vez, apenas llega alguien).
function reponerCosas(room, map, now) {
  const out = [];
  if (!COSAS_POR_MAPA[map] || now < (room.mundoNext.get('c:' + map) ?? -Infinity)) return out;
  room.mundoNext.set('c:' + map, now + COSA_CADA);
  let falta = COSAS_POR_MAPA[map] - cosasIn(room, map).filter((c) => !COSAS[c.k]?.aparte).length;
  while (falta-- > 0) { const c = nuevaCosa(room, map, tipoCosa()); if (!c) break; out.push({to: 'map', map, msg: {t: 'cosa', c: pubCosa(c)}}); }
  return out;
}
function mundoStep(room, now) {
  const out = [];
  if (now - room.mundoT < MUNDO_PASO) return out;
  const dt = room.mundoT ? Math.min(250, now - room.mundoT) : MUNDO_PASO; room.mundoT = now;
  const hay = new Set([...room.players.values()].map((p) => p.map)); // solo trabaja donde hay gente
  for (const map of Object.keys(COSAS_POR_MAPA)) if (hay.has(map)) out.push(...reponerCosas(room, map, now));
  for (const map of SOMBRA_MAPS) {
    if (!hay.has(map) || now < (room.mundoNext.get('s:' + map) || 0)) continue;
    room.mundoNext.set('s:' + map, now + SOMBRA_CADA);
    if (sombrasIn(room, map).length >= SOMBRAS_POR_MAPA) continue;
    let pt = null;
    { let mejor = 0; for (let i = 0; i < 10; i++) { const q = lugarLibre(map), d = q && Math.min(...inMap(room, map).map((o) => Math.hypot(o.x - q[0], o.y - q[1]))); if (q && d > mejor) { mejor = d; pt = q; } } } // lo más lejos posible de la gente
    if (!lejosDeTodos(room, map, pt, 90)) continue;
    const m = nuevaSombra(newId(), map, tipoSombra(), pt[0], pt[1], now);
    room.sombras.set(m.id, m);
    out.push({to: 'map', map, msg: {t: 'sombra', m: pubSombra(m)}});
  }
  // el cofre dorado: cada cuatro minutos, en el bosque o el huerto; toda la plaza se entera
  if (!room.cofreAt) room.cofreAt = now + 60000;
  if (now >= room.cofreAt) {
    room.cofreAt = now + COFRE_CADA;
    const donde = SOMBRA_MAPS.filter((m) => hay.has(m)), map = pick(donde.length ? donde : SOMBRA_MAPS);
    if (![...room.cosas.values()].some((c) => c.k === 'cofre' && !c.est)) {
      const c = nuevaCosa(room, map, 'cofre');
      if (c) out.push({to: 'map', map, msg: {t: 'cosa', c: pubCosa(c)}}, {to: 'all', msg: {t: 'cofre', map, nombre: MAPS[map].name}});
    }
  }
  if (hay.has(JEFE.map)) out.push(...jefeStep(room, now, dt), ...nidoStep(room, now));
  if (hay.has('tierras')) out.push(...tierrasStep(room, now));
  const mov = new Map(), turnos = new Map(); // cuántas le están pegando a cada quien: dos a la vez, las demás rodean
  for (const m of room.sombras.values()) if (m.sigue && m.prep && !SOMBRAS[m.k].tiro && !SOMBRAS[m.k].magia && !SOMBRAS[m.k].invoca) turnos.set(m.sigue, (turnos.get(m.sigue) || 0) + 1);
  const porMapa = new Map(), delMapa = (map) => { let l = porMapa.get(map); if (!l) porMapa.set(map, l = sombrasIn(room, map)); return l; };
  const cuerpo = (m) => { if (!m.duerme && !m.prep && !(SOMBRAS[m.k].cri && m.est !== 'pasta')) apartar(m, delMapa(m.map).filter((o) => !bajoTierra(o) && room.sombras.has(o.id) && Math.abs(o.x - m.x) < 30 && Math.abs(o.y - m.y) < 30), (o) => (o.elite ? 1.4 : SOMBRAS[o.k].escala || 1)); };
  // nadie pega a quien está tranquilo, recién aparecido, en la zona segura de las Tierras o junto a la entrada de un mapa
  const quieto = (q) => comido(prof(room, q), now) === 'olor' || q.pausa || q.abajo || tranqOn(q, now) || now < (q.prot || 0) || (q.map === 'tierras' ? zonaSegura(q.x, q.y) : Math.hypot(q.x - MAPS[q.map].spawn[0], q.y - MAPS[q.map].spawn[1]) < 70);
  const anota = (m) => { if (!mov.has(m.map)) mov.set(m.map, []); mov.get(m.map).push([m.id, Math.round(m.x), Math.round(m.y)]); };
  for (const m of room.sombras.values()) {
    if (!hay.has(m.map)) continue;
    const x0 = m.x, y0 = m.y;
    if (m.preso && now < m.preso) { anota(m); continue; } // alguien lo lleva en una maniobra
    if (now < (m.aturde || 0)) { cuerpo(m); if (Math.abs(m.x - x0) + Math.abs(m.y - y0) > 0.05) anota(m); continue; } // aturdido: no camina ni pega
    if (m.duerme) { const d = despierta(room, m, now, quieto); if (!d) continue; out.push(d); }
    if (esBestia(m.k)) { m.turno = m.prep || (turnos.get(m.sigue) || 0) < 2; const av = m.prep; out.push(...bestiaStep(room, m, now, now < (m.lentoT || 0) ? dt * 0.5 : dt, quieto)); if (!av && m.prep && claseBestia(m.k) === 'melee') turnos.set(m.sigue, (turnos.get(m.sigue) || 0) + 1); cuerpo(m); if (Math.abs(m.x - x0) + Math.abs(m.y - y0) > 0.05) { if (!mov.has(m.map)) mov.set(m.map, []); mov.get(m.map).push([m.id, Math.round(m.x), Math.round(m.y)]); } continue; }
    const v = pasoSombra(m, inMap(room, m.map), now, now < (m.lentoT || 0) ? dt * 0.5 : dt, Math.random, quieto);
    if (v) {
      const d = Math.hypot(v.x - m.x, v.y - m.y) || 1, r = damage(room, m, v, m.dano || SOMBRAS[m.k].dano, now, [(v.x - m.x) / d * 10, (v.y - m.y) / d * 10]);
      out.push({to: 'map', map: m.map, msg: {t: 'zarpazo', id: m.id, a: Math.atan2(v.y - m.y, v.x - m.x), hits: r.hit ? [r.hit] : []}}, ...r.out);
    }
    cuerpo(m);
    if (Math.abs(m.x - x0) + Math.abs(m.y - y0) > 0.05) { if (!mov.has(m.map)) mov.set(m.map, []); mov.get(m.map).push([m.id, Math.round(m.x), Math.round(m.y)]); }
  }
  out.push(...balasBichosStep(room, now, dt, quieto));
  for (const [map, l] of mov) out.push({to: 'map', map, msg: {t: 'sombras', l}});
  return out;
}
// ---------- las Tierras Calladas: bestias por zona, recursos que vuelven a crecer ----------
// Las bestias viven en guaridas fijas (nidosTierras): se pueblan cuando alguien se acerca, siempre fuera de su vista, y se van cuando nadie anda cerca.
// Más lejos de La Plaza, más duras (tier); en la zona con niebla corrupta, un tier más; con luna roja, más vida.
// Árboles, vetas y rocas del mundo por casillas de 32 px: la gente los rodea a mano, las bestias también.
let durosHechos = null;
function enDuro(x, y) {
  if (!durosHechos) { durosHechos = new Map(); for (const n of RECURSOS_TIERRAS) if (n.k !== 'recHierba') for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (Math.floor(n.x / 32) + i) + ',' + (Math.floor(n.y / 32) + j); if (!durosHechos.has(k)) durosHechos.set(k, []); durosHechos.get(k).push(n); } }
  return (durosHechos.get(Math.floor(x / 32) + ',' + Math.floor(y / 32)) || []).some((n) => Math.abs(x - n.x) < 11 && Math.abs(y - n.y) < 8);
}
export const ELITE_PROB = 0.07;
export const DUERME_PROB = 0.3, DUERME_CERCA = 26, LLAMADO = 90; const DUERMEN = ['pradera', 'ruinas'];
export const ALBA_ALMAS = 15000; // en cuánto rato se deshacen las almas al llegar el día
export const SANTUARIO_LUZ = 30;
function nuevaBestia(room, x, y, now, fija, elite = false, raza = null) { // raza: la de su guarida (de noche igual puede salir un alma)
  const z = zonaDe(x, y), pool = BESTIAS_ZONA[z.k] || BESTIAS_ZONA.pradera;
  const k = fija || (z.k === 'cementerio' && esNoche(now) && Math.random() < 0.45 ? 'alma' : raza || pool[Math.floor(Math.random() * pool.length)]); // las almas en pena salen solo de noche y solo en el cementerio: en todas partes, el mundo entero parecía de fantasmas
  const cor = nieblaEn(now) === z.k, t = Math.min(4, Math.max(1, z.tier) + (cor ? 1 : 0)), e = ESCALA_TIER(t), luna = lunaRoja(now) ? 1.5 : 1;
  const m = nuevaSombra(newId(), 'tierras', k, x, y, now);
  m.t = t; m.hp = m.max = Math.max(1, Math.round(SOMBRAS[k].hp * PEL.VIDA * e.hp * luna)); m.dano = Math.max(1, Math.round(SOMBRAS[k].dano * e.dano)); m.premio = e.premio * (luna > 1 ? 1.5 : 1); if (cor) m.cor = 1; if (luna > 1) m.lu = 1; // nació en la niebla corrupta / bajo la luna roja
  if (elite || (!fija && k !== 'alma' && t >= 2 && Math.random() < ELITE_PROB)) { m.elite = 1; m.hp = m.max = m.max * 3; m.dano += 1; m.premio *= 2.5; } // una de vez en cuando es élite: grande, dorada y dura
  if (!fija && !m.elite && k !== 'alma' && !cor && luna === 1 && !esNoche(now) && DUERMEN.includes(z.k) && SOMBRAS[k].duerme !== 'noche' && Math.random() < DUERME_PROB) m.duerme = 1; // de día, algunas duermen la siesta
  if (!fija && !m.elite && !cor && luna === 1 && esNoche(now) && SOMBRAS[k].duerme === 'noche' && Math.random() < 0.7) m.duerme = 1; // y otras duermen de noche
  m.noPisa = (px, py) => zonaSegura(px, py) || (enDuro(px, py) && !enDuro(m.x, m.y)) || SANTUARIOS.some((sa) => Math.hypot(px - sa.x, py - sa.y) < SANTUARIO_LUZ); // la luz de los santuarios las espanta
  room.sombras.set(m.id, m);
  return m;
}
function tierrasStep(room, now) {
  const out = [], gente = enJuego(room, 'tierras'), T = room.tierras || (room.tierras = {rec: new Map(), luna: false, sig: 0});
  // recursos: todos en su lugar salvo los que alguien sacó y aún no vuelven a crecer
  for (const n of RECURSOS_TIERRAS) {
    if (!misticaVisible(n.k, n.x, n.y, now)) { // obsidiana y piedra lunar: de noche o con niebla; con el día se hunden
      if (room.cosas.has(n.id)) { room.cosas.delete(n.id); out.push({to: 'map', map: 'tierras', msg: {t: 'recVa', id: n.id}}); }
      continue;
    }
    if (room.cosas.has(n.id) || now < (T.rec.get(n.id) || 0)) continue;
    const c = {id: n.id, map: 'tierras', k: n.k, x: n.x, y: n.y, hp: RECURSOS[n.k].hp, max: RECURSOS[n.k].hp};
    if (esVetaPD(n.k)) c.f0 = Math.floor(Math.random() * cicloVeta(n.k)); // cada veta con su propio compás
    room.cosas.set(c.id, c); T.rec.delete(n.id);
    out.push({to: 'map', map: 'tierras', msg: {t: 'cosa', c: pubCosa(c, now)}});
  }
  const bestias = sombrasIn(room, 'tierras');
  // se van las que quedaron lejos de todos (sin aviso de botín: solo se esfuman)
  for (const m of bestias) if (!m.sigue && !m.campo && gente.every((q) => Math.hypot(q.x - m.x, q.y - m.y) > 1000)) { room.sombras.delete(m.id); if (m.nido !== undefined && T.nidos) T.nidos[m.nido].hay = 0; out.push({to: 'map', map: 'tierras', msg: {t: 'bfuera', id: m.id}}); }
  // al amanecer las almas en pena se deshacen con la luz (cada una a su ritmo, en los primeros segundos del día)
  if (!esNoche(now)) for (const m of bestias) {
    if (m.k !== 'alma' || !room.sombras.has(m.id)) continue;
    if (!m.solAt) { m.solAt = now + Math.random() * ALBA_ALMAS; continue; }
    if (now >= m.solAt) { room.sombras.delete(m.id); if (m.nido !== undefined && T.nidos) T.nidos[m.nido].hay = 0; out.push({to: 'map', map: 'tierras', msg: {t: 'bfuera', id: m.id, sol: 1}}); }
  }
  // campamentos: se pueblan cuando alguien se acerca (no en su cara) y, vaciados, descansan un rato
  T.campo = T.campo || {};
  for (const c of CAMPOS) {
    const st = T.campo[c.id] || (T.campo[c.id] = {vuelve: 0, hay: false});
    if (bestias.some((m) => m.campo === c.id && room.sombras.has(m.id))) { st.hay = true; continue; }
    if (st.hay) { st.hay = false; st.vuelve = now + CAMPO_VUELVE; out.push({to: 'map', map: 'tierras', msg: {t: 'campoLibre', id: c.id}}); }
    if (now < st.vuelve) continue;
    const d = gente.map((q) => Math.hypot(q.x - c.x, q.y - c.y));
    if (!d.some((v) => v < CAMPO_CERCA) || d.some((v) => v < 160)) continue;
    c.guardias.forEach((k, i) => {
      for (let n = 0; n < 8; n++) {
        const a = (i / c.guardias.length + n * 0.13) * Math.PI * 2, r = 30 + (n % 3) * 12, x = Math.round(c.x + Math.cos(a) * r), y = Math.round(c.y + 8 + Math.sin(a) * r * 0.7);
        if (!walkable('tierras', x, y)) continue;
        const m = nuevaBestia(room, x, y, now, k, i === 0 && k === c.jefe); m.campo = c.id; st.hay = true;
        out.push({to: 'map', map: 'tierras', msg: {t: 'sombra', m: pubSombra(m)}}); break;
      }
    });
  }
  // luna roja: al salir, aparecen todas de golpe alrededor de cada quien
  const luna = lunaRoja(now), sale = luna && !T.luna; T.luna = luna;
  if (sale) {
    out.push({to: 'map', map: 'tierras', msg: {t: 'luna', on: 1}});
    for (const m of room.sombras.values()) if (m.map === 'tierras' && m.duerme) { m.duerme = 0; out.push({to: 'map', map: 'tierras', msg: {t: 'bdespierta', id: m.id}}); } // con la luna roja se despierta todo
  }
  // zonas descubiertas: la primera vez que se pisa una se celebra y da experiencia; el minimapa deja de tenerla a oscuras
  for (const p of gente) {
    const f = prof(room, p), l = f ? (f.zonas = f.zonas || []) : (p.zonas = p.zonas || []), k = zonaSegura(p.x, p.y) ? 'afueras' : zonaDe(p.x, p.y).k;
    if (l.includes(k)) continue;
    l.push(k); out.push({to: 'conn', conn: connOf(room, p), msg: {t: 'zonaNueva', k, l: [...l]}});
    if (k !== 'afueras' && p.owner && f) out.push(...darXp(room, p, ZONA_NUEVA_XP, now));
  }
  // géiseres de la Tierra Quemada: el suelo se pone al rojo cerca de quien camina por ahí y al rato escupe fuego
  T.geis = T.geis || [];
  for (const g of T.geis.filter((g) => now >= g.at)) {
    T.geis.splice(T.geis.indexOf(g), 1);
    const hits = [], fuego = {id: 'geiser', map: 'tierras', x: g.x, y: g.y};
    for (const q of gente) { const d = Math.hypot(q.x - g.x, q.y - g.y); if (d > GEISER.r) continue; const h = damage(room, fuego, q, GEISER.dano, now, [(q.x - g.x) / (d || 1) * 12, (q.y - g.y) / (d || 1) * 12]); if (h.hit) hits.push(h.hit); out.push(...h.out); }
    out.push({to: 'map', map: 'tierras', msg: {t: 'geiser', x: g.x, y: g.y, hits}});
  }
  for (const p of gente) {
    if (p.abajo || zonaSegura(p.x, p.y) || zonaDe(p.x, p.y).k !== 'quemada' || now < (p.geisAt || 0)) continue;
    p.geisAt = now + GEISER.cada[0] + Math.random() * (GEISER.cada[1] - GEISER.cada[0]);
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * 7, d = Math.random() < 0.25 ? Math.random() * 8 : 24 + Math.random() * 70, x = Math.round(p.x + Math.cos(a) * d), y = Math.round(p.y + Math.sin(a) * d * 0.7);
      if (!walkable('tierras', x, y) || zonaSegura(x, y)) continue;
      T.geis.push({x, y, at: now + GEISER.aviso}); out.push({to: 'map', map: 'tierras', msg: {t: 'geiser', x, y, ms: GEISER.aviso}}); break;
    }
  }
  // estrella caída: cada tanto cae una en algún lugar lejos del centro y deja un cofre; todo el mundo ve dónde
  if (gente.length) {
    if (!T.estrellaAt) T.estrellaAt = now + ESTRELLA_PRIMERA;
    if (now >= T.estrellaAt) { T.estrellaAt = now + ESTRELLA_CADA; out.push(...estrellaCae(room, gente)); }
  }
  if (now < T.sig && !sale) return out;
  T.sig = now + (luna ? 600 : 1000);
  // guaridas: cada una con los suyos; la que se vació descansa (la luna roja las despierta todas)
  const nidos = guaridas(); if (!T.nidos) { T.nidos = {}; for (const g of nidos) T.nidos[g.id] = {hay: 0, vuelve: 0}; }
  if (sale) for (const n of Object.values(T.nidos)) n.vuelve = 0;
  const vivos = new Map(); let total = 0; for (const m of sombrasIn(room, 'tierras')) { if (!m.campo) total++; if (m.nido !== undefined) vivos.set(m.nido, (vivos.get(m.nido) || 0) + 1); }
  for (const g of nidos) { const st = T.nidos[g.id]; if (st.hay && !vivos.get(g.id)) { st.hay = 0; st.vuelve = now + NIDO_VUELVE * (luna ? 0.2 : 1); } }
  for (const p of gente) {
    const cerca = nidos.map((g) => [Math.hypot(g.x - p.x, g.y - p.y), g]).filter(([d]) => d >= NIDO_LEJOS && d <= NIDO_CERCA).sort((a, b) => a[0] - b[0]);
    let elite = sale, alrededor = sombrasIn(room, 'tierras').filter((m) => !m.campo && Math.hypot(m.x - p.x, m.y - p.y) < NIDO_CERCA).length;
    for (const [, g] of cerca) {
      const st = T.nidos[g.id]; if (st.hay || now < st.vuelve || total >= BESTIAS_TIERRAS || alrededor >= (luna ? 14 : 10) || !lejosDeTodos(room, 'tierras', [g.x, g.y], NIDO_LEJOS)) continue;
      const man = SOMBRAS[g.k].manada, n = Math.max(man ? man[0] + (man[1] > man[0] && g.n > 1 ? 1 : 0) : SOMBRAS[g.k].invoca || SOMBRAS[g.k].hp >= 20 ? 1 : Math.min(2, g.n), luna ? 2 : 1);
      for (let i = 0, puestas = 0; i < 14 && puestas < n && total < BESTIAS_TIERRAS; i++) {
        const a = (puestas / n) * Math.PI * 2 + i * 0.7, r = puestas || i ? 20 + (i % 3) * 8 : 0, x = Math.round(g.x + Math.cos(a) * r), y = Math.round(g.y + Math.sin(a) * r * 0.8);
        if (!walkable('tierras', x, y) || zonaSegura(x, y) || enDuro(x, y) || !recta((q, w) => walkable('tierras', q, w), g.x, g.y, x, y) || !alcanzable('tierras', x, y)) continue;
        const m = nuevaBestia(room, x, y, now, null, elite, g.k); elite = false; m.nido = g.id; st.hay = 1; puestas++; total++; alrededor++; // con la luna sale una élite para cada quien
        out.push({to: 'map', map: 'tierras', msg: {t: 'sombra', m: pubSombra(m)}});
      }
    }
  }
  return out;
}
export const ZONA_NUEVA_XP = 40;
export const GEISER = {r: 16, dano: 1, aviso: 1300, cada: [8000, 14000]};
export const ESTRELLA_CADA = 8 * 60000, ESTRELLA_PRIMERA = 2 * 60000;
function estrellaCae(room, gente) {
  if ([...room.cosas.values()].some((c) => c.est)) return []; // la anterior sigue esperando a alguien
  const W = MAPA_TIERRAS.w, H = MAPA_TIERRAS.h, p = gente[Math.floor(Math.random() * gente.length)];
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * Math.PI * 2, d = 300 + Math.random() * 400, x = Math.round(p.x + Math.cos(a) * d), y = Math.round(p.y + Math.sin(a) * d * 0.8);
    if (x < 40 || y < 100 || x > W - 40 || y > H - 40 || zonaDe(x, y).tier < 1 || zonaSegura(x, y) || !walkable('tierras', x, y)) continue;
    if (DUNGEONS.some((g) => Math.hypot(g.x - x, g.y - y) < 70) || !lejosDeTodos(room, 'tierras', [x, y], 40) || !alcanzable('tierras', x, y)) continue;
    const c = {id: newId(), map: 'tierras', k: 'cofre', x, y, hp: COSAS.cofre.hp, max: COSAS.cofre.hp, est: 1, premio: 1.5}; // lo que trae una estrella vale algo más
    room.cosas.set(c.id, c);
    return [{to: 'map', map: 'tierras', msg: {t: 'cosa', c: pubCosa(c)}}, {to: 'map', map: 'tierras', msg: {t: 'estrella', id: c.id, x, y}}];
  }
  return [];
}
const lejania = (p) => Math.hypot(p.x - MAPA_TIERRAS.spawn[0], p.y - MAPA_TIERRAS.spawn[1]);
// Un paso de una bestia: si avisa, todos ven el aviso; si suelta el golpe, pega a quien siga ahí.
// Dormida: no ve ni se mueve hasta que cae la noche o alguien se le acerca mucho. Devuelve el aviso si se despierta.
function despierta(room, m, now, quieto) {
  if (esNoche(now) === (SOMBRAS[m.k].duerme === 'noche') && !inMap(room, m.map).some((p) => !quieto(p) && Math.hypot(p.x - m.x, p.y - m.y) < DUERME_CERCA)) return null;
  m.duerme = 0; m.veAt = 0;
  return {to: 'map', map: m.map, msg: {t: 'bdespierta', id: m.id}};
}
function bestiaStep(room, m, now, dt, quieto) {
  if (SOMBRAS[m.k].bicho) return bichoStep(room, m, now, dt, quieto);
  const noche = m.map === 'tierras' && esNoche(now); m.ve = noche ? 1.3 : 1; m.prisa = noche ? 1.1 : 1; // de noche ven más lejos y andan más ligero
  const out = [], r = pasoBestia(m, inMap(room, m.map), now, dt, Math.random, quieto);
  if (r.ve) {
    out.push({to: 'map', map: m.map, msg: {t: 'bve', id: m.id, a: r.ve}});
    for (const o of room.sombras.values()) { // avisa a las de su misma clase que estén cerca: se le suman (y despiertan si dormían)
      if (o === m || o.map !== m.map || o.k !== m.k || o.sigue || Math.hypot(o.x - m.x, o.y - m.y) > LLAMADO) continue;
      o.sigue = r.ve; o.veAt = now + 4000; if (o.duerme) { o.duerme = 0; out.push({to: 'map', map: o.map, msg: {t: 'bdespierta', id: o.id}}); }
      out.push({to: 'map', map: o.map, msg: {t: 'bve', id: o.id, a: r.ve, llamado: 1}});
    }
  }
  if (r.est) out.push({to: 'map', map: m.map, msg: {t: 'best', id: m.id, e: r.est.e, ms: r.est.ms, a: +(m.pa || 0).toFixed(2), x: Math.round(m.x), y: Math.round(m.y), ...(r.choca ? {choca: r.choca} : {})}});
  if (m.est === 'corre') out.push(...atropella(room, m, now));
  if (r.vuelve) out.push({to: 'map', map: m.map, msg: {t: 'bvuelve', id: m.id}});
  if (r.casa) out.push({to: 'map', map: m.map, msg: {t: 'bcasa', id: m.id, hp: m.hp}});
  if (r.prepara) out.push({to: 'map', map: m.map, msg: {t: 'bprepara', id: m.id, a: +r.a.toFixed(2), ms: r.prepara, ...(r.pt ? {pt: r.pt} : {})}});
  if (r.invoca) out.push(...invocar(room, m, now));
  if (r.suelta) {
    const hits = [], s = SOMBRAS[m.k];
    for (const v of r.pega) {
      const d = Math.hypot(v.x - m.x, v.y - m.y) || 1, emp = s.cri ? 18 : s.embiste ? 16 : s.area || s.magia ? 14 : s.tiro ? 8 : 10;
      const h = damage(room, m, v, m.dano || s.dano, now, [(v.x - m.x) / d * emp, (v.y - m.y) / d * emp]);
      if (h.hit) hits.push(h.hit); out.push(...h.out);
    }
    out.unshift({to: 'map', map: m.map, msg: {t: 'zarpazo', id: m.id, a: +r.a.toFixed(2), hits, ...(s.area ? {area: s.area} : {}), ...(r.dash ? {dash: r.dash} : {}), ...(r.tiro ? {tiro: r.tiro} : {}), ...(r.magia ? {pt: r.magia} : {})}});
  }
  return out;
}
// Los enemigos del calabozo sueltos en las Tierras (tierras-bichos.mjs): su estado, sus balas, sus golpes y lo que hacen a las demás bestias.
const bestMsg = (m, est, d = est.d) => ({to: 'map', map: m.map, msg: {t: 'best', id: m.id, e: m.est, ms: est.ms || 0, a: +(m.pa || 0).toFixed(2), x: Math.round(m.x), y: Math.round(m.y), d, ...(est.igual ? {igual: 1} : {})}});
function bichoStep(room, m, now, dt, quieto) {
  m.ve = m.map === 'tierras' && esNoche(now) ? 1.3 : 1;
  const out = [], jug = enJuego(room, m.map);
  const vecinas = () => sombrasIn(room, m.map).filter((o) => o !== m && room.sombras.has(o.id) && Math.hypot(o.x - m.x, o.y - m.y) < 200);
  const caidos = () => (room.tCaidos || []).filter((q) => q.map === m.map && now - q.t < CAIDO_DURA && Math.hypot(q.x - m.x, q.y - m.y) < LLORA_CERCA);
  const r = pasoBicho(m, jug, now, dt, {rnd: Math.random, tranquilo: quieto, pisa: (b, x, y) => pisaBestia(b, x, y), vecinas, caidos});
  if (r.ve) out.push({to: 'map', map: m.map, msg: {t: 'bve', id: m.id, a: r.ve}});
  if (r.est || r.balas.length) {
    const d = {...(r.est?.d || {})};
    if (r.balas.length) { room.bbalas ||= []; d.balas = r.balas.map((b) => { const id = (room.bseq = (room.bseq || 0) + 1); room.bbalas.push({...b, id, por: m.id, map: m.map, ido: 0}); return {id, x: b.x, y: b.y, a: b.a, v: b.v, spr: b.spr, alcance: b.alcance}; }); }
    out.push(bestMsg(m, {ms: r.est?.ms, igual: !r.est}, d));
  }
  const hits = [];
  for (const {p, dano, de} of r.pega) { const dd = Math.hypot(p.x - de.x, p.y - de.y) || 1, h = damage(room, m, p, dano, now, [(p.x - de.x) / dd * 12, (p.y - de.y) / dd * 12]); if (h.hit) hits.push(h.hit); out.push(...h.out); }
  for (const {o, frac, por} of r.bestias) { // la llama que le pasaste o la pólvora que la quemó: cuenta como golpe de quien la llevaba
    const p = jug.find((q) => q.id === por) || jug.find((q) => q.id === m.sigue); if (!p || !room.sombras.has(o.id)) continue;
    const g = golpeMundo(room, p, o, Math.max(1, o.max * frac), now, null, true, null, {gota: true}); if (g.hit) hits.push(g.hit); out.push(...g.out);
  }
  if (hits.length) out.push({to: 'map', map: m.map, msg: {t: 'zarpazo', id: m.id, a: +(m.pa || 0).toFixed(2), hits}});
  if (r.revive) { // la plañidera terminó de llorar: el caído se levanta con media vida
    const i = (room.tCaidos || []).findIndex((q) => q.id === r.revive.id);
    if (i >= 0) { room.tCaidos.splice(i, 1); const c = nuevaBestia(room, r.revive.x, r.revive.y, now, r.revive.k); c.hp = Math.max(1, Math.round(c.max * r.revive.frac)); c.rev = 1; c.sigue = m.sigue; c.duerme = 0; out.push({to: 'map', map: m.map, msg: {t: 'sombra', m: pubSombra(c)}}); }
  }
  return out;
}
function balasBichosStep(room, now, dt, quieto) {
  const out = [], L = room.bbalas; if (!L?.length) return out;
  for (const map of new Set(L.map((b) => b.map))) {
    const golpes = pasoBalas(L.filter((b) => b.map === map), enJuego(room, map), dt, quieto, (x, y) => walkable(map, x, y));
    for (const {b, p} of golpes) {
      const m = room.sombras.get(b.por) || {id: b.por, k: 'bala', map, x: b.x, y: b.y}, h = damage(room, m, p, b.dano, now, [Math.cos(b.a) * 10, Math.sin(b.a) * 10]);
      out.push(...h.out, {to: 'map', map, msg: {t: 'zarpazo', id: b.por, a: b.a, hits: h.hit ? [h.hit] : []}});
      if (room.sombras.has(b.por)) out.push(bestMsg(m, {igual: 1}, {fin: b.id}));
    }
  }
  room.bbalas = L.filter((b) => !b.fin);
  return out;
}
// El carnero embistiendo se lleva por delante a las otras bestias: cuenta como golpe de quien lo hizo correr.
function atropella(room, m, now) {
  const p = [...room.players.values()].find((q) => q.id === m.sigue), out = [], hits = []; if (!p) return out;
  for (const o of sombrasIn(room, m.map)) {
    if (o === m || o.k === 'carnero' || m.tocados.includes(o.id) || Math.hypot(o.x - m.x, o.y - m.y) > CARNERO.r + 3) continue;
    m.tocados.push(o.id); const g = golpeMundo(room, p, o, CARNERO.choque, now, [Math.cos(m.pa) * 14, Math.sin(m.pa) * 14]); if (g.hit) hits.push(g.hit); out.push(...g.out);
  }
  if (hits.length) out.unshift({to: 'map', map: m.map, msg: {t: 'zarpazo', id: m.id, a: +m.pa.toFixed(2), hits}});
  return out;
}
// El invocador llama a los suyos alrededor (sin pasar de su tope de vivos); salen ya persiguiendo a quien él sigue.
function invocar(room, m, now) {
  const s = SOMBRAS[m.k].invoca, vivos = [...room.sombras.values()].filter((o) => o.amo === m.id).length, out = [], ya = [];
  for (let i = 0; i < 12 && ya.length < Math.min(s.n, s.max - vivos); i++) {
    const a = Math.random() * Math.PI * 2, x = Math.round(m.x + Math.cos(a) * 24), y = Math.round(m.y + Math.sin(a) * 18);
    if (!walkable(m.map, x, y) || m.noPisa?.(x, y)) continue;
    const c = nuevaBestia(room, x, y, now, s.k); c.amo = m.id; c.sigue = m.sigue; c.atk = now + 900; ya.push(c);
    out.push({to: 'map', map: m.map, msg: {t: 'sombra', m: pubSombra(c)}});
  }
  out.unshift({to: 'map', map: m.map, msg: {t: 'binvoca', id: m.id, n: ya.length}});
  return out;
}
// Santuarios, obeliscos y viajes (los mensajes del jugador).
const bendDe = (p, now) => (p.bend && now < p.bend.hasta ? p.bend.k : null);
function santuario(room, p, i, now) {
  const s = SANTUARIOS[i]; if (p.map !== 'tierras' || !s || Math.hypot(p.x - s.x, p.y - s.y) > 44) return [];
  room.santu = room.santu || new Map(); const llave = p.owner || p.id, usado = room.santu.get(llave) || {};
  if (now < (usado[i] || 0)) return [{to: 'self', msg: {t: 'santuario', i, falta: usado[i] - now}}];
  usado[i] = now + SANTUARIO_ESPERA; room.santu.set(llave, usado);
  const ms = BENDICIONES_MUNDO[s.bend].ms; p.bend = {k: s.bend, hasta: now + ms};
  p.hp = maxOf(p); p.lastHit = 0; // junto al fuego se descansa: vida llena
  return [{to: 'map', map: p.map, msg: {t: 'santuario', i, id: p.id, k: s.bend, ms, hp: p.hp}}];
}
// Cofre escondido: de cerca, una vez al día por persona; suelta monedas, a veces algo, y da experiencia.
const cofresHoy = (f, now) => (f.cofT && f.cofT.d === today(now) ? [...f.cofT.l] : []);
function cofreEscondido(room, p, i, now) {
  const c = COFRES_ESCONDIDOS[i] || COFRES_CAMPO.find((k) => k.id === i), P = c?.campo ? COFRE_CAMPO : COFRE_ESC;
  if (p.map !== 'tierras' || !c || Math.hypot(p.x - c.x, p.y - c.y) > COFRE_ESC.cerca) return [];
  const f = prof(room, p) || p, hoy = today(now);
  if (!f.cofT || f.cofT.d !== hoy) f.cofT = {d: hoy, l: []};
  if (f.cofT.l.includes(i)) return [{to: 'self', msg: {t: 'cofreT', i, l: [...f.cofT.l]}}];
  if (c.campo && [...room.sombras.values()].some((m) => m.campo === c.campo)) return [{to: 'self', msg: {t: 'cofreT', i, l: [...f.cofT.l], cerrado: 1}}]; // con guardias en pie no se abre
  f.cofT.l.push(i);
  const out = [{to: 'self', msg: {t: 'cofreT', i, l: [...f.cofT.l], abre: 1}}], de = [c.x, c.y];
  const suelta = (k) => { const [[x, y]] = abanico('tierras', c.x, c.y + 6, 1), sp = spawnItem(room, 'tierras', k, x, y), it = room.items.get(sp.msg.it.id); it.vence = now + (k === 'moneda' ? DROP_VIDA : DROP_COSA); it.de = de; if (k === 'moneda') it.v = 1; sp.msg.it.de = de; out.push(sp); };
  const [a, b] = P.monedas, n = a + Math.floor(Math.random() * (b - a + 1));
  for (let j = 0; j < n; j++) suelta('moneda');
  if (Math.random() < P.objeto) { const k = pick(P.cosas.filter((x) => TEMPLATES[x])); if (k) suelta(k); }
  if (p.owner) { out.push(...darXp(room, p, P.xp, now)); out.push(...progreso(room, p, 'cofre', 1, now)); }
  out.push({to: 'map', map: 'tierras', msg: {t: 'cofreTa', i, id: p.id}}); // los demás ven que alguien lo abrió (un destello)
  return out;
}
// Secreto de las Tierras: de cerca, una sola vez por persona; su premio único, una lluvia de monedas y experiencia.
function secreto(room, p, id, now) {
  const s = SECRETOS_TIERRAS.find((k) => k.id === id);
  if (p.map !== 'tierras' || !s || Math.hypot(p.x - s.bx, p.y - s.by) > SECRETO.cerca) return [];
  const f = prof(room, p) || p, l = (f.secT = f.secT || []);
  if (l.includes(id)) return [{to: 'self', msg: {t: 'secretoT', id, l: [...l]}}];
  if (p.owner && !canAdd(room, p.owner, s.premio)) return [{to: 'self', msg: {t: 'full', k: s.premio}}];
  l.push(id);
  const out = [{to: 'self', msg: {t: 'secretoT', id, l: [...l], nuevo: 1}}], de = [s.bx, s.by - 10];
  if (p.owner) out.push(...award(room, p.owner, s.premio, now));
  const [a, b] = SECRETO.monedas, n = a + Math.floor(Math.random() * (b - a + 1));
  for (const [x, y] of abanico('tierras', s.bx, s.by, n)) { const sp = spawnItem(room, 'tierras', 'moneda', x, y), it = room.items.get(sp.msg.it.id); it.vence = now + DROP_VIDA; it.de = de; it.v = 3; sp.msg.it.de = de; out.push(sp); }
  if (p.owner) { out.push(...darXp(room, p, SECRETO.xp, now)); out.push(...progreso(room, p, 'secreto', 1, now)); }
  return out;
}
function obelisco(room, p, i, now) {
  const o = OBELISCOS[i], f = prof(room, p); if (p.map !== 'tierras' || !o || Math.hypot(p.x - o.x, p.y - o.y) > 44) return [];
  const lista = f ? (f.obel = f.obel || []) : (p.obel = p.obel || []);
  const nuevo = !lista.includes(i); if (nuevo) lista.push(i);
  return [{to: 'self', msg: {t: 'obelisco', i, nuevo: nuevo ? 1 : 0, l: [...lista]}}];
}
function viaje(room, p, i, now) {
  const o = OBELISCOS[i], f = prof(room, p), lista = (f ? f.obel : p.obel) || [];
  if (p.map !== 'tierras' || !o || !lista.includes(i) || now < (p.viajeEn || 0)) return [];
  // se viaja desde la zona segura o junto a un obelisco ya descubierto
  if (!zonaSegura(p.x, p.y) && !lista.some((j) => Math.hypot(p.x - OBELISCOS[j].x, p.y - OBELISCOS[j].y) < 50)) return [];
  p.viajeEn = now + 3000; p.x = o.x; p.y = o.y + 26; p.sit = false; p.prot = now + 1500;
  return [{to: 'map', map: p.map, msg: {t: 'viaje', id: p.id, x: p.x, y: p.y}}];
}
// ---------- el jefe semanal: el Pollo de Hule ----------
function jefeAhora(room, now) {
  const j = jefeDeSemana(room.jefe, now);
  if (j !== room.jefe) { const pa = pasadoDe(room.jefe); if (pa) room.jefePasado = pa; room.jefe = j; room.jefeSucio = true; }
  return j;
}
const jefeVivo = (room, map, now) => { if (map !== JEFE.map) return null; const j = jefeAhora(room, now); return j.muerto || j.hp <= 0 ? null : j; };
const jefeMsg = (room, now, extra = {}) => ({to: 'map', map: JEFE.map, msg: {t: 'jefe', j: pubJefe(room.jefe, now), ...extra}});
function jefeStep(room, now, dt) {
  const j = jefeAhora(room, now), out = [];
  if (j.muerto) return out;
  const x0 = j.x, y0 = j.y, ataco = j.ataque;
  const blancos = enJuego(room, JEFE.map).filter((q) => !tranqOn(q, now) && now >= (q.prot || 0));
  const ev = pasoJefe(j, blancos, now, dt);
  for (const e of ev) {
    if (e.k === 'pega') {
      const hits = [], mas = [], at = e.ataque, cx = at.k === 'salto' ? at.x : j.x, cy = at.k === 'salto' ? at.y : j.y;
      for (const q of e.a) {
        const d = Math.hypot(q.x - cx, q.y - cy) || 1, emp = at.k === 'grito' ? 22 : 14;
        const r = damage(room, {id: 'jefe'}, q, at.dano, now, [(q.x - cx) / d * emp, (q.y - cy) / d * emp]);
        if (r.hit) { hits.push(r.hit); mas.push(...sueltaOro(room, q, now)); } mas.push(...r.out);
      }
      out.push({to: 'map', map: JEFE.map, msg: {t: 'jefePega', k: at.k, x: Math.round(cx), y: Math.round(cy), r: at.r, hits}}, ...mas);
    } else if (e.k === 'invoca') {
      let n = Math.min(e.n, JEFE.calaverasMax - sombrasIn(room, JEFE.map).filter((m) => m.k === 'calavera').length);
      for (let i = 0; i < 8 && n > 0; i++) {
        const a = Math.random() * Math.PI * 2, x = Math.round(j.x + Math.cos(a) * 30), y = Math.round(j.y + Math.sin(a) * 20);
        if (!walkable(JEFE.map, x, y)) continue;
        const m = nuevaSombra(newId(), JEFE.map, 'calavera', x, y, now); room.sombras.set(m.id, m); n--;
        out.push({to: 'map', map: JEFE.map, msg: {t: 'sombra', m: pubSombra(m)}});
      }
      out.push({to: 'map', map: JEFE.map, msg: {t: 'jefeGrita', k: 'invoca'}});
    } else if (e.k === 'caca') {
      if (cosasIn(room, JEFE.map).filter((c) => COSAS[c.k]?.caca).length >= JEFE.cacasMax || !walkable(JEFE.map, e.x, e.y)) continue;
      const k = Math.random() < 0.2 ? 'cacaOro' : 'caca', c = {id: newId(), map: JEFE.map, k, x: e.x, y: e.y, hp: COSAS[k].hp, max: COSAS[k].hp};
      room.cosas.set(c.id, c); out.push({to: 'map', map: JEFE.map, msg: {t: 'cosa', c: pubCosa(c)}});
    }
  }
  if (ev.length || j.ataque !== ataco || Math.abs(j.x - x0) + Math.abs(j.y - y0) > 0.3) { out.unshift(jefeMsg(room, now)); room.jefeSucio = true; }
  return out;
}
// Un golpe al pollo. Cuenta lo que aporta cada quien; si cae, todos cobran según lo que aportaron.
function golpeJefe(room, p, dmg, now) {
  const j = room.jefe, out = [];
  if (!j || j.muerto) return {hit: null, out};
  if (despertar(j, now)) out.push(jefeMsg(room, now));
  const d = pegarJefe(j, p.owner, p.name, dmg, p.look); room.jefeSucio = true;
  if (!d) return {hit: null, out};
  const hit = {id: 'jefe', hp: j.hp, x: Math.round(j.x), y: Math.round(j.y), mundo: 1, jefe: 1};
  if (p.owner) out.push(...progreso(room, p, 'golpes', 1, now));
  if (j.hp > 0) return {hit, out};
  j.muerto = now; j.ataque = null; j.pend = j.pend || {};
  out.push({to: 'all', msg: {t: 'jefeCae', por: p.name || '', top: topJefe(j, 3), x: Math.round(j.x), y: Math.round(j.y)}}, jefeMsg(room, now));
  for (const pr of premiosJefe(j)) {
    j.pend[pr.owner] = {monedas: pr.monedas, xp: pr.xp, objeto: pr.objeto, puesto: pr.puesto, d: pr.d};
    const q = [...room.players.values()].find((x) => x.owner === pr.owner && !isCasa(x.map));
    if (q) out.push(...cobrarJefe(room, q, now));
  }
  return {hit, out};
}
// Cobra lo que dejó el pollo (al caer si estabas, o la próxima vez que entres a la plaza).
function cobrarJefe(room, p, now) {
  const j = room.jefe, pr = j?.pend?.[p.owner], f = prof(room, p);
  if (!pr || !f) return [];
  delete j.pend[p.owner]; room.jefeSucio = true;
  f.coins += pr.monedas;
  const out = [aEl(room, p, {t: 'jefePremio', monedas: pr.monedas, xp: pr.xp, puesto: pr.puesto, d: pr.d}), ...darXp(room, p, pr.xp, now)];
  if (pr.objeto) out.push(...premioJefe(room, p, now).map((o) => (o.to === 'self' ? {...o, to: 'conn', conn: connOf(room, p)} : o)));
  out.push(meMsg(room, p, 'conn'));
  return out;
}
// Lo que se puede golpear en el mundo (sombras y cosas) en un mapa.
const blancosMundo = (room, map) => [...sombrasIn(room, map), ...cosasIn(room, map)];
// Golpe a una sombra o a una cosa. Si cae, suelta su botín y le paga la experiencia a quien la tumbó.
// Probabilidad de crítico: la de tus estadísticas, y afuera en las Tierras un 8 % de base para que se sienta.
const critMundo = (p, cb) => (cb.crit || 0) + (p.map === 'tierras' ? 0.08 : 0);
// peso: cuánto cansa el golpe (lib/calabozo-combate.mjs); al llenarse el aguante, el monstruo se quiebra.
function golpeMundo(room, p, o, dmg, now, push, forzar = false, h = null, {peso = 1, aturde = 0, gota = false} = {}) { // h: 'pico' o 'hacha' si es lo que lleva en la mano
  const out = [], esSombra = room.sombras.has(o.id);
  if (!forzar && now < (o.inv || 0)) return {hit: null, out};
  // los recursos se trabajan con el pico o el hacha de Bruni, no con el arma: pega lo que dé su nivel (y la veta dura no cede)
  const gh = !room.sombras.has(o.id) && COSAS[o.k]?.recurso && p.owner ? golpeHerr(prof(room, p), o.k) : null;
  if (gh) { // un arma no saca mineral ni madera: hay que tener la herramienta que corresponde en la mano
    const pide = herrPara(o.k);
    if (pide && pide !== h) { o.inv = now + 120; return {hit: {id: o.id, hp: o.hp, x: Math.round(o.x), y: Math.round(o.y), mundo: 1, mal: pide}, out}; }
  }
  if (gh?.dura) { o.inv = now + 120; return {hit: {id: o.id, hp: o.hp, x: Math.round(o.x), y: Math.round(o.y), mundo: 1, dura: gh.dura, hr: [gh.tipo, gh.nivel]}, out}; }
  if (gh) dmg = gh.dano;
  const guata = p.owner ? comido(prof(room, p), now) : null; // lo que comió del horno caracol
  if (esSombra && guata === 'fuerza') dmg *= FUERZA;
  if (esSombra && guata === 'olor') { prof(room, p).coc.h = 0; out.push(meMsg(room, p, 'conn')); } // pegarles les recuerda que existes
  if (bendDe(p, now) === 'filo') dmg *= BENDICIONES_MUNDO.filo.dano;
  // el aguante, igual que en el calabozo: cada golpe pesa y, al llenarse, el monstruo se quiebra (pierde el ataque y queda
  // aturdido). Pegarle mientras avisa pesa el doble: si ahí se quiebra es un contragolpe, y duele el doble. A los chicos les
  // basta un golpe; a los grandes hay que cansarlos.
  const avisando = esSombra && o.prep && now < o.prep, s0 = esSombra ? SOMBRAS[o.k] : null;
  const quiebra = esSombra && (s0.cri ? !!avisando : sumaAguante(o, peso * (avisando ? 2 : 1), now, s0.hp)), contra = quiebra && avisando;
  if (contra) dmg *= 2;
  if (quiebra) { o.prep = 0; o.atk = now + 900; if (!s0.cri) o.aturde = Math.max(o.aturde || 0, now + (topeAguante(s0.hp) > 8 ? AGUANTE.aturdeElite : AGUANTE.aturde)); }
  if (aturde && esSombra && !s0.cri) { o.aturde = Math.max(o.aturde || 0, now + aturde); if (aturde >= 400) o.prep = 0; }
  const abierto = esSombra && !contra && ABIERTO[o.est]; if (abierto) { dmg *= 2; push = null; } // de cabeza o aturdida: golpe doble
  const sorpresa = esSombra && (o.duerme || o.est === 'arbusto') && !contra; if (sorpresa) dmg *= 2; // pillarla durmiendo o escondida: golpe doble
  if (esSombra && SOMBRAS[o.k].cri) { if (o.k === 'carnero' && (o.est === 'pasta' || o.est === 'arbusto')) o.enojo = 1; if (o.est === 'corre') push = null; o.calma = 0; }
  // vetas: con la luz en el medio de la grieta es un golpe justo (doble y un mineral más); con la grieta apagada, se triza
  const pd = !esSombra && esVetaPD(o.k) ? juzgarGolpe(o.k, o.f0 || 0, now) : null;
  if (pd === 'justo') { dmg *= 2; o.justos = (o.justos || 0) + 1; } else if (pd === 'destiempo') o.triz = Math.min(TRIZ_MAX, (o.triz || 0) + 1);
  if (esSombra && s0.bicho) { const rb = recibeBicho(o, dmg, now, !gota); dmg = rb.dmg; if (rb.est) out.push(bestMsg(o, rb.est)); } // el jarrón del inquilino, la tapa de la olla, la espalda del centinela
  dmg = PEL.r1(dmg); if (!gota) o.inv = now + 100; o.hp = Math.max(0, PEL.r1(o.hp - dmg));
  if (esSombra && push) { for (let i = 0; i < 4; i++) { const nx = o.x + push[0] / 4, ny = o.y + push[1] / 4; if (!pisaBestia(o, nx, ny)) break; o.x = nx; o.y = ny; } if (!avisando || quiebra) o.atk = Math.max(o.atk, now + 350); o.sigue = p.id; }
  if (esSombra && o.vuelve) { o.vuelve = 0; o.sigue = p.id; o.persigue = now; o.terco = now + 3500; out.push({to: 'map', map: o.map, msg: {t: 'bve', id: o.id, a: p.id}}); } // pegarle mientras se retira la hace volver a pelear
  if (esSombra && o.persigue) o.persigue = now; // mientras le pegas no se aburre: antes, una pelea larga la mandaba a su casa a curarse
  if (esSombra && o.duerme) { o.duerme = 0; out.push({to: 'map', map: o.map, msg: {t: 'bdespierta', id: o.id}}); } // un golpe la despierta
  const hit = {id: o.id, hp: o.hp, x: Math.round(o.x), y: Math.round(o.y), mundo: 1, ...(quiebra && !contra ? {qb: 1} : {}), ...(o.aturde > now ? {at: o.aturde - now} : {}), ...(contra ? {crit: 1, contra: 1} : sorpresa ? {crit: 1, sorpresa: 1} : abierto ? {crit: 1, abierto: 1} : {}), ...(pd === 'justo' ? {justo: 1} : pd === 'destiempo' ? {triz: o.triz} : {}), ...(gh ? {hr: [gh.tipo, gh.nivel]} : {})};
  if (p.owner && !gota) out.push(...progreso(room, p, 'golpes', 1, now));
  if (o.hp > 0) return {hit, out};
  if (esSombra && o.vene) out.push(...contagia(room, p, o, now));
  if (esSombra && o.map === 'tierras' && !o.amo && !o.rev && o.k !== 'alma' && o.k !== 'planidera') { room.tCaidos = (room.tCaidos || []).filter((q) => now - q.t < CAIDO_DURA).slice(-20); room.tCaidos.push({id: o.id, k: o.k, map: o.map, x: Math.round(o.x), y: Math.round(o.y), t: now}); } // donde cayó: la plañidera lo puede llorar
  (esSombra ? room.sombras : room.cosas).delete(o.id);
  if (COSAS[o.k]?.recurso) room.tierras?.rec.set(o.id, now + RECURSOS[o.k].vuelve);
  if (COSAS[o.k]?.recurso && !(p.owner && prof(room, p))) out.push({to: 'map', map: o.map, msg: {t: 'cae', id: o.id, k: o.k, by: p.id, x: Math.round(o.x), y: Math.round(o.y), n: 0}});
  if (p.owner && prof(room, p)) out.push(...botinMundoPara(room, p, o, now));
  return {hit, out};
}
function botinMundoPara(room, p, o, now) {
  const f = prof(room, p), hoy = today(now);
  if (!f.mundo || f.mundo.d !== hoy) f.mundo = {d: hoy, c: 0};
  const b = botinMundo(o.k, Math.random, MONEDAS_MUNDO_DIA - f.mundo.c), de = [Math.round(o.x), Math.round(o.y)];
  if (o.premio > 1) { b.monedas = Math.min(MONEDAS_MUNDO_DIA - f.mundo.c, Math.round(b.monedas * o.premio)); b.xp = Math.round(b.xp * o.premio); if (!b.objeto && Math.random() < 0.05 * o.premio) b.objeto = pick(['pocion_roja', 'mineral', 'madera']); }
  if (o.map === 'tierras' && b.monedas) b.monedas = Math.max(1, Math.round(b.monedas / 3)); // afuera las monedas son de a poco (las bestias abundan)
  if (o.amo) { b.monedas = 0; b.objeto = null; b.xp = Math.ceil(b.xp / 3); } // los invocados no traen botín
  if (o.elite && !b.objeto) b.objeto = pick(['pocion_roja', 'pocion_verde', 'mineral', 'hierba_bruma']); // la élite siempre deja algo
  const mat = SOMBRAS[o.k]?.suelta; // las criaturas dejan su material para la forja
  if (mat && !o.amo && !b.objeto && (o.elite || Math.random() < mat[1] * (comido(f, now) === 'suerte' ? 2 : 1))) b.objeto = mat[0];
  const rec = RECURSOS[o.k];
  if (rec) { b.monedas = 0; b.objeto = null; b.xp = 2; }
  f.mundo.c += b.monedas;
  const out = [{to: 'map', map: o.map, msg: {t: 'cae', id: o.id, k: o.k, by: p.id, x: de[0], y: de[1], n: b.monedas}}];
  const suelta = (k, x, y) => { const sp = spawnItem(room, o.map, k, x, y), it = room.items.get(sp.msg.it.id); it.vence = now + (k === 'moneda' ? DROP_VIDA : DROP_COSA); it.de = de; if (k === 'moneda') it.v = 1; sp.msg.it.de = de; out.push(sp); };
  for (const [x, y] of abanico(o.map, o.x, o.y, b.monedas)) suelta('moneda', x, y);
  if (b.objeto && TEMPLATES[b.objeto]) { const [[x, y]] = abanico(o.map, o.x, o.y, 1); suelta(b.objeto, x, y); }
  if (rec && rec.suelta === 'cristal') { f.cristales = Math.min(9999, (f.cristales || 0) + 1); out.push(aEl(room, p, {t: 'cristal', n: 1, x: de[0], y: de[1]}), meMsg(room, p, 'conn')); }
  else if (rec && TEMPLATES[rec.suelta]) { let n = rec.n[0] + Math.floor(Math.random() * (rec.n[1] - rec.n[0] + 1)); if (esVetaPD(o.k)) n = mineralVeta(n, o.justos, o.triz); if (comido(f, now) === 'manos') n++; for (const [x, y] of abanico(o.map, o.x, o.y, n)) suelta(rec.suelta, x, y); }
  out.push(...darXp(room, p, b.xp, now));
  const k = room.sombras.has(o.id) || SOMBRAS[o.k] ? 'sombras' : o.k === 'cofre' ? 'cofre' : rec ? 'recoger' : 'romper';
  out.push(...progreso(room, p, k, 1, now));
  if (o.k === 'grande') out.push(...progreso(room, p, 'grande', 1, now));
  return out;
}
// Experiencia ganada en la plaza: sube de nivel con fiesta (el cliente la hace con el mensaje 'xp').
function darXp(room, p, n, now) {
  const f = prof(room, p); if (!f || !n) return [];
  if (comido(f, now) === 'saber') n = Math.ceil(n * SABER);
  const antes = nivelDe(f.xp).nivel; f.xp = Math.min(1e7, (f.xp || 0) + n);
  const ahora = nivelDe(f.xp).nivel;
  return [aEl(room, p, {t: 'xp', n, sube: ahora > antes ? ahora : 0}), meMsg(room, p, 'conn')];
}
// ---------- encargos de los vecinos ----------
function encargosDe(f, owner, now) { const d = today(now); if (!f.mis || f.mis.d !== d) f.mis = {d, l: encargosDelDia(owner, d)}; return f.mis.l; }
const encargosMsg = (room, p, now) => aEl(room, p, {t: 'encargos', l: encargosDe(prof(room, p), p.owner, now).map((e) => ({...e, txt: textoEncargo(e)}))});
function progreso(room, p, k, n, now) {
  const f = prof(room, p); if (!f || !p.owner) return [];
  const e = encargosDe(f, p.owner, now).find((x) => x.k === k && !x.cob && x.h < x.n);
  if (!e) return [];
  e.h = Math.min(e.n, e.h + n);
  return [encargosMsg(room, p, now), ...(e.h >= e.n ? [aEl(room, p, {t: 'encargoListo', v: e.v})] : [])];
}
const cercaDe = (p, o, r) => p.map === BARRIO && Math.hypot(p.x - o.x, p.y - o.y) <= r;
// Hace aparecer ítems en los lugares libres de cada mapa y retira gallinas viejas.
export function tick(room, now) {
  const out = [];
  for (const [c, p] of room.players) if (p.comeFin && now >= p.comeFin) { p.comeFin = 0; if (refresh(room, p, now)) out.push(gearMsg(p)); out.push({to: 'conn', conn: c, msg: {t: 'hambre'}}, meMsg(room, p, 'conn')); }
  for (const map of MAP_IDS) {
    const first = !room.nextSpawn.has(map);
    if (!first && now < room.nextSpawn.get(map)) continue;
    const spots = MAPS[map].itemSpots, current = itemsIn(room, map).filter((i) => !i.vence);
    let want = first ? ITEMS_PER_MAP : 1;
    while (want-- > 0 && current.length < ITEMS_PER_MAP) {
      const free = spots.filter(([x, y]) => !current.some((i) => Math.abs(i.x - x) < 12 && Math.abs(i.y - y) < 12));
      if (!free.length) break;
      const [x, y] = pick(free), o = spawnItem(room, map, pick(SPAWN_POOL), x, y);
      current.push(room.items.get(o.msg.it.id));
      out.push(o);
    }
    room.nextSpawn.set(map, now + SPAWN_EVERY);
  }
  for (const [id, c] of room.chicks) if (now - c.born > CHICK_LIFE) room.chicks.delete(id);
  for (const it of [...room.items.values()]) if (it.vence && now > it.vence) { room.items.delete(it.id); out.push({to: 'map', map: it.map, msg: {t: 'gone', id: it.id, by: null}}); }
  out.push(...mundoStep(room, now), ...feriaStep(room, now), ...bosqueStep(room, now));
  out.push(...estadosStep(room, now));
  if (room.golpes.length) {
    const due = room.golpes.filter((g) => g.at <= now); room.golpes = room.golpes.filter((g) => g.at > now);
    for (const g of due) { const p = [...room.players.values()].find((q) => q.id === g.por); if (!p || p.map !== g.map) continue; out.push(...(g.esp ? pasoEspecial(room, p, g, now) : g.turno !== undefined && g.turno !== p.turno ? [] : golpear(room, p, {...g, x: p.x, y: p.y}, now))); }
  }
  if (room.poderes?.length) {
    const due = room.poderes.filter((g) => g.at <= now); room.poderes = room.poderes.filter((g) => g.at > now);
    for (const g of due) { const p = [...room.players.values()].find((q) => q.id === g.por); if (p && p.map === g.map) out.push(...resolverPoder(room, p, g, now)); }
  }
  if (room.balas.size) out.push(...balasStep(room, now));
  if (room.ev) out.push(...evStep(room, now));
  if (room.race) out.push(...raceStep(room, now));
  if (room.eg) out.push(...eggStep(room, now));
  return out;
}

// casa: 'mia' o el id de una casa (la página de la casa se conecta así); sin casa, siempre a la plaza.
export function join(room, connId, {owner, name, look, admin, casa, regalos}, now, stored) {
  let replaced = null, prev = null;
  for (const [c, p] of room.players) if (p.owner === owner) { replaced = c; prev = p; }
  if (replaced) room.players.delete(replaced);
  if (stored !== undefined || !room.profiles.has(owner)) room.profiles.set(owner, cleanProfile(stored, look));
  const f = room.profiles.get(owner), out = [];
  if (!f.migrated) { migrateLegacy(room, owner, f.legacy, {now, por: firstName(name)}); f.migrated = true; f.legacy = []; }
  // Regalo de la administración: un compañero ganado que no quedó guardado. Llega una sola vez (si ya lo tiene, nada).
  const regalados = (Array.isArray(regalos) ? regalos : []).filter((c) => Number.isInteger(c) && c >= 0 && c < CHARACTER_COUNT && !f.own.includes(c));
  for (const c of regalados) f.own.push(c);
  // Regalo del día
  let bonus = 0;
  if (f.day !== today(now)) { bonus = f.day ? 30 : 0; f.coins += bonus; f.day = today(now); }
  const start = MAPS.plaza.spawn;
  const p = prev ? {...prev} : {id: newId(), owner, map: 'plaza', x: start[0] + Math.round(Math.random() * 40 - 20), y: start[1] + Math.round(Math.random() * 10), hp: MAX_HP, lastHit: 0};
  const prevMap = prev ? prev.map : null;
  if (isCasa(p.map) && !casa) Object.assign(p, {map: 'plaza', x: start[0], y: start[1]}); // la plaza nunca recibe un hello de casa
  if (!isCasa(p.map) && !walkable(p.map, p.x, p.y)) { p.x = start[0]; p.y = start[1]; }
  Object.assign(p, {mont: null, name: firstName(name), look: f.look, masc: f.mascCasa ? null : f.masc, mano: f.pesca ? manoPub(f.pesca) : null, admin: !!admin, moves: [], lastSay: -Infinity, lastAct: {}, sit: false, crown: f.crown, tranquiloEn: f.tranquilo ? now : null});
  p.comeFin = comido(f, now) ? f.coc.h : 0; refresh(room, p, now);
  room.players.set(connId, p);
  out.push(...tick(room, now));
  if (casa) {
    const own = casaDe(room, owner, p.name, now), want = (casa !== 'mia' && room.casas.get(String(casa))) || own, why = noEntra(room, want, owner, now);
    if (!prev) p.map = null; // recién llegada: nadie la vio en la plaza
    out.push(...aCasa(room, p, why ? own : want, now), meMsg(room, p));
    if (why) out.push({to: 'self', msg: aviso(why, want)});
  } else {
    out.push(hello(room, p, now), meMsg(room, p), encargosMsg(room, p, now));
    if (!prev) out.push({to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p, now)}}, roster(room));
    else if (prevMap !== p.map) out.push({to: 'map', map: prevMap, msg: {t: 'leave', id: p.id}}, {to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p, now)}}, roster(room));
  }
  if (bonus) out.push({to: 'self', msg: {t: 'bonus', coins: bonus}});
  if (!casa) out.push(...cobrarJefe(room, p, now));
  for (const c of regalados) out.push({to: 'self', msg: {t: 'wish', c, rarity: RARITY[c], dup: false, refund: 0, lucky: false}}); // su revelación, como en la fuente
  const grupo = volver(room, owner); // volvió en plena partida de grupo: recupera su puesto
  if (grupo) out.push(...avisoGrupo(room, grupo));
  return {replaced, out};
}
export function leave(room, connId) {
  const p = room.players.get(connId);
  if (!p) return [];
  room.players.delete(connId);
  const enGrupo = !!grupoDe(room, p.owner), g = enGrupo ? desconectar(room, p.owner, Date.now()) : null;
  return [{to: 'map', map: p.map, msg: {t: 'leave', id: p.id}}, roster(room), ...evOut(room, p), ...(enGrupo ? [...avisoGrupo(room, g), listaMsg(room)] : [])];
}
export function kick(room, adminConn, targetId, now) {
  const a = room.players.get(adminConn);
  if (!a?.admin) return {target: null, out: []};
  for (const [c, p] of room.players) if (p.id === targetId && c !== adminConn) {
    room.bans.set(p.owner, now + BAN_MS);
    return {target: c, out: leave(room, c)};
  }
  return {target: null, out: []};
}
// Evita que alguien mande la misma acción demasiado rápido.
// El ritmo del arma. Los mensajes no llegan parejos: uno que viene un pelo antes vale igual, pero cuenta desde su hora justa.
function aDestiempo(p, espera, now) {
  const toca = (p.lastAct.hit ?? -Infinity) + espera; if (now < toca - 90) return true;
  p.lastAct.hit = Math.max(now - 200, now < toca ? toca : now); return false;
}
function slow(p, what, ms, now) {
  if (now - (p.lastAct[what] || -Infinity) < ms) return true;
  p.lastAct[what] = now; return false;
}
// Daño a otra persona; si queda sin vida, vuelve a aparecer en la entrada del mapa.
// Modo tranquilo: activo desde tranquiloEn (null = apagado).
const tranqOn = (p, now) => p.tranquiloEn !== undefined && p.tranquiloEn !== null && now >= p.tranquiloEn;
// Obsidiana completa: con media vida o menos, estalla y empuja (y lastima un poco) a lo que tenga cerca. Cada 30 s.
function estallido(room, p, now) {
  p.obsCd = now + 30000; const out = [], hits = [];
  for (const o of blancosMundo(room, p.map)) {
    const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy);
    if (d > 48) continue;
    const r = golpeMundo(room, p, o, 2, now, [dx / (d || 1) * 26, dy / (d || 1) * 26]);
    if (r.hit) hits.push(r.hit); out.push(...r.out);
  }
  return [{to: 'map', map: p.map, msg: {t: 'armEf', id: p.id, k: 'obsidiana', x: Math.round(p.x), y: Math.round(p.y), hits}}, ...out];
}
// Esquive perfecto: te habrían pegado recién empezado el dash. El próximo golpe sale más fuerte y la especial avanza.
function esquivar(room, p, now) {
  p.esquivoT = now; p.filoHasta = now + ESQUIVE.filo; const max = espMax(p); p.esp = Math.min(max, (p.esp || 0) + ESQUIVE.carga);
  return [{to: 'map', map: p.map, msg: {t: 'esquive', id: p.id, ms: ESQUIVE.filo}}, espMsg(room, p)];
}
// Rodaste a tiempo, pero el golpe se contó mientras tu aviso venía viajando: se deshace y vale como esquive perfecto.
function perdonar(room, p, now) {
  const h = p.herida; p.herida = null;
  if (!h || now - h.at > PEL.PERDON || p.hp <= 0 || p.hp !== h.queda || now - (p.esquivoT ?? -1e9) < ESQUIVE.cada) return [];
  p.hp = h.hp; p.lastHit = h.lastHit; p.inv = 0; p.x = h.x; p.y = h.y;
  return [{to: 'map', map: p.map, msg: {t: 'sinHerida', id: p.id, hp: p.hp}}, ...esquivar(room, p, now)];
}
function damage(room, by, target, dmg, now, push, delay = 0, forzar = false) {
  const out = [];
  const libre = by !== target && !target.abajo && !target.pausa && now >= (target.inv || 0) && now >= (target.prot || 0) && !tranqOn(target, now) && !tranqOn(by, now);
  if (libre && !forzar && esquivePerfecto(now, target.rodarT ?? -1e9, target.esquivoT ?? -1e9)) return {hit: null, out: esquivar(room, target, now)};
  // rodando, en plena animación de un golpe, recién golpeado o recién aparecido: no recibe daño (un poder legendario sí alcanza al recién golpeado)
  if (now < (target.rodar || 0) || now < (target.amparo || 0) || (!forzar && now < (target.inv || 0)) || now < (target.prot || 0)) return {hit: null, out};
  if (libre && !forzar && target.guardia && now <= target.guardia) { // la espada en guardia lo devuelve (la respuesta la da su maniobra)
    target.guardia = 0; target.guardio = 1; target.inv = now + INVULN_GOLPE; return {hit: null, out: [aEl(room, target, {t: 'para', x: Math.round(by.x ?? target.x), y: Math.round(by.y ?? target.y)})]};
  }
  // con el menú de pausa abierto nadie te toca (y al primer gesto la pausa se suelta sola)
  if (target.abajo || (target.pausa && by !== target)) return {hit: null, out}; // abajo ni sus propias bombas le llegan: no está aquí
  // entre jugadores, quien está tranquilo ni recibe ni hace daño (las bombas de la lluvia sí lo alcanzan: by === target)
  if (by !== target && (tranqOn(target, now) || tranqOn(by, now))) return {hit: null, out};
  if (bendDe(target, now) === 'piel' && by !== target) dmg = Math.floor(dmg * BENDICIONES_MUNDO.piel.defensa + Math.random());
  // armadura: cada punto de daño se puede parar (2 % por punto de defensa, hasta 40 %); el hierro completo para
  // entero el primer golpe tras 8 s sin daño
  if (dmg > 0 && by !== target) {
    if (target.armEf === 'mineral' && now - (target.ultDano || 0) >= 8000) dmg = 0;
    const para = Math.min(0.4, (target.def || 0) * 0.02);
    if (para > 0) for (let i = dmg; i > 0; i--) if (Math.random() < para) dmg--;
  }
  target.inv = now + INVULN_GOLPE;
  if (dmg <= 0) return {hit: {id: target.id, hp: target.hp, x: target.x, y: target.y, para: 1}, out};
  const antes = {at: now, hp: hpNow(target, now), lastHit: target.lastHit, x: target.x, y: target.y};
  target.hp = Math.max(0, antes.hp - dmg); target.herida = by === target ? null : {...antes, queda: target.hp}; target.lastHit = now; target.ultDano = now; target.sit = false; if (target.mont) { target.mont = null; out.push(montMsg(target)); }
  // el empujón viaja aparte (e): quien lo recibe se corre eso desde donde se ve, no salta a donde lo tenía el servidor
  let e = null;
  if (push) { const [ex, ey] = retroceso(push), nx = target.x + ex, ny = target.y + ey; if ((ex || ey) && walkable(target.map, nx, ny)) { target.x = nx; target.y = ny; e = [ex, ey]; } }
  const hit = {id: target.id, hp: target.hp, x: target.x, y: target.y, ...(e ? {e} : {})};
  if (target.armEf === 'obsidiana' && target.hp > 0 && target.hp * 2 <= maxOf(target) && now >= (target.obsCd || 0)) out.push(...estallido(room, target, now));
  if (target.hp <= 0) {
    const [sx, sy] = MAPS[target.map].spawn, x0 = target.x, y0 = target.y;
    Object.assign(target, {x: sx + Math.round(Math.random() * 30 - 15), y: sy, hp: maxOf(target), lastHit: 0, prot: now + PROTEGE_APARECER});
    if (!walkable(target.map, target.x, target.y)) { target.x = sx; target.y = sy; }
    out.push({to: 'map', map: target.map, msg: {t: 'ko', id: target.id, by: by.id, x0, y0, x: target.x, y: target.y, delay: delay + RESPAWN_KO}});
    // Quien cae con la espada la pierde: vuelve a la piedra del bosque y cualquiera puede sacarla otra vez.
    const tb = bagOf(room, target.owner), sw = [...tb.values()].find((it) => it.tpl === 'espada_piedra');
    if (sw) {
      tb.delete(sw.uid); room.gone.add(sw.uid); room.dirty.delete(sw.uid);
      hist(sw, 'volvió a la piedra'); sw.lugar = 'piedra'; room.stone = sw;
      const hadIt = target.weapon?.k === 'espada_piedra';
      refresh(room, target); target.hp = maxOf(target);
      room.sword.emptyUntil = 0; room.sword.pulls = 0; room.sword.last = 0;
      out.push({to: 'all', msg: swordMsg(room, now, {back: target.id, name: target.name})}, meMsg(room, target, 'conn'));
      if (hadIt) out.push(gearMsg(target), espMsg(room, target));
    }
    if (by !== target && by.owner && prof(room, by)) { prof(room, by).coins += 3; out.push(meMsg(room, by)); }
    out.push(...evOut(room, target));
  }
  return {hit, out};
}

// ---------- carrera de gallinas ----------
const racePub = (room, now) => {
  const r = room.race; if (!r) return null;
  const pot = Array(RACE_N).fill(0); for (const b of r.bets.values()) pot[b.c] += b.amt;
  return {phase: r.phase, left: Math.max(0, (r.phase === 'bets' ? r.until : r.end) - now), pot, n: r.bets.size, plan: r.phase === 'run' ? r.plan : null, dur: r.dur, elapsed: r.phase === 'run' ? now - r.start : 0};
};
const raceMsg = (room, now, extra = {}) => ({to: 'all', msg: {t: 'race', ...racePub(room, now), ...extra}});
function raceStep(room, now) {
  const r = room.race, out = [];
  if (r.phase === 'bets' && now >= r.until) {
    // Cada gallina corre por tramos con velocidades al azar; gana la que suma menos tiempo.
    const plan = Array.from({length: RACE_N}, () => Array.from({length: RACE_SEGS}, () => +(0.75 + Math.random() * 0.5).toFixed(3)));
    const times = plan.map((segs) => segs.reduce((a, v) => a + 1 / v, 0));
    const winner = times.indexOf(Math.min(...times)), dur = 9000;
    Object.assign(r, {phase: 'run', plan, winner, start: now, dur, end: now + dur});
    out.push(raceMsg(room, now));
  } else if (r.phase === 'run' && now >= r.end) {
    const payouts = [];
    for (const [owner, b] of r.bets) {
      if (b.c !== r.winner) continue;
      const won = b.amt * RACE_PAY, f = room.profiles.get(owner); if (!f) continue;
      f.coins += won; payouts.push({name: b.name, won});
      for (const q of room.players.values()) if (q.owner === owner) out.push(meMsg(room, q, 'conn'));
      out.push(...award(room, owner, pick(PRIZE_POOL), now));
    }
    out.push({to: 'all', msg: {t: 'race', phase: 'end', winner: r.winner, payouts}});
    room.race = null; room.raceReady = now + RACE_COOLDOWN;
  }
  return out;
}
function raceBet(room, p, f, msg, now) {
  const c = msg.c, amt = msg.amt;
  if (p.map !== BOARD.map || Math.hypot(BOARD.x - p.x, BOARD.y - p.y) > 50) return [];
  if (!Number.isInteger(c) || c < 0 || c >= RACE_N || !RACE_AMOUNTS.includes(amt)) return [];
  if (room.race?.phase === 'run') return [{to: 'self', msg: {t: 'wish', error: 'La carrera ya partió. Espera la próxima.'}}];
  if (!room.race && now < (room.raceReady || 0)) return [{to: 'self', msg: {t: 'wish', error: 'Las gallinas están descansando un momento.'}}];
  if (!room.race) room.race = {phase: 'bets', until: now + RACE_BETS, bets: new Map()};
  const prev = room.race.bets.get(p.owner), back = prev ? prev.amt : 0;
  if (f.coins + back < amt) return [{to: 'self', msg: {t: 'wish', error: 'Te faltan monedas.'}}];
  f.coins += back - amt;
  room.race.bets.set(p.owner, {c, amt, name: p.name});
  return [raceMsg(room, now, {bet: {name: p.name, c, amt}}), meMsg(room, p), {to: 'self', msg: {t: 'myBet', c, amt}}];
}

// ---------- atrapa los huevos ----------
const eggPub = (room, now) => {
  const g = room.eg; if (!g) return null;
  return {phase: now < g.liveAt ? 'intro' : 'live', in: Math.max(0, g.liveAt - now), left: Math.max(0, g.end - now), name: g.name,
    scores: [...g.scores.values()].sort((a, b) => b.n - a.n).slice(0, 5), drops: g.drops.map((d) => ({id: d.id, k: d.k, x: d.x, y: d.y, in: Math.max(0, d.at - now)}))};
};
function eggSpot() {
  const [x0, y0, x1, y1] = EGG_AREA;
  for (let i = 0; i < 40; i++) { const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0); if (walkable('huerto', x, y)) return [Math.round(x), Math.round(y)]; }
  return MAPS.huerto.spawn;
}
function eggStep(room, now) {
  const g = room.eg, out = [];
  if (now < g.liveAt) return out;
  if (!g.started) { g.started = true; g.nextDrop = now; out.push({to: 'all', msg: {t: 'eggs', ...eggPub(room, now)}}); }
  if (g.nextDrop < now - 2000) g.nextDrop = now;
  while (g.nextDrop <= now && g.nextDrop < g.end - EGG_FALL) {
    const k = Math.min(1, (g.nextDrop - g.liveAt) / EGG_TIME), r = Math.random();
    const kind = r < 0.12 ? 'dorado' : r < 0.3 ? 'podrido' : 'huevo', [x, y] = eggSpot();
    const d = {id: 'h' + (++g.seq), k: kind, x, y, at: g.nextDrop + EGG_FALL};
    g.drops.push(d);
    out.push({to: 'map', map: 'huerto', msg: {t: 'egg', id: d.id, k: kind, x, y, in: Math.max(0, d.at - now)}});
    g.nextDrop += Math.round(650 - k * 380);
  }
  const due = g.drops.filter((d) => d.at <= now); g.drops = g.drops.filter((d) => d.at > now);
  for (const d of due) {
    let best = null, bd = EGG_CATCH;
    for (const q of enJuego(room, 'huerto')) { const dd = Math.hypot(q.x - d.x, q.y - d.y); if (dd <= bd) { bd = dd; best = q; } }
    if (best) {
      const s = g.scores.get(best.owner) || {id: best.id, name: best.name, n: 0};
      s.n = Math.max(0, s.n + EGG_PTS[d.k]); s.id = best.id; g.scores.set(best.owner, s);
    }
    out.push({to: 'map', map: 'huerto', msg: {t: 'egged', id: d.id, k: d.k, x: d.x, y: d.y, by: best?.id || null, n: best ? g.scores.get(best.owner).n : 0}});
  }
  if (now >= g.end) {
    const ranking = [...g.scores.entries()].sort((a, b) => b[1].n - a[1].n);
    const top = ranking.length && ranking[0][1].n > 0 ? ranking[0][1].n : 0, winners = top ? ranking.filter(([, s]) => s.n === top) : [];
    for (const [owner, s] of ranking) {
      const f = room.profiles.get(owner); if (!f || s.n <= 0) continue;
      const prize = s.n + (winners.some(([o]) => o === owner) ? EGG_PRIZE : 0);
      f.coins += prize; s.prize = prize;
      for (const q of room.players.values()) if (q.owner === owner) out.push(meMsg(room, q, 'conn'));
    }
    for (const [owner] of winners) out.push(...award(room, owner, pick(PRIZE_POOL), now));
    out.push({to: 'all', msg: {t: 'eggs', phase: 'end', ranking: ranking.slice(0, 5).map(([, s]) => s), winners: winners.map(([, s]) => s.name)}});
    room.eg = null; room.egReady = now + EGG_COOLDOWN;
  }
  return out;
}
function eggStart(room, p, now) {
  if (p.map !== EGG_SIGN.map || Math.hypot(EGG_SIGN.x - p.x, EGG_SIGN.y - p.y) > 40) return [];
  if (room.eg) return [{to: 'self', msg: {t: 'wish', error: '¡Ya están cayendo huevos!'}}];
  if (now < (room.egReady || 0)) return [{to: 'self', msg: {t: 'wish', error: `Las gallinas descansan. Prueba en ${Math.ceil((room.egReady - now) / 1000)} s.`}}];
  room.eg = {name: p.name, liveAt: now + EGG_INTRO, end: now + EGG_INTRO + EGG_TIME, drops: [], scores: new Map(), seq: 0, started: false};
  return [{to: 'all', msg: {t: 'eggs', ...eggPub(room, now)}}];
}

// ---------- lluvia de bombas ----------
// Quien cae, sale de la plaza o se desconecta durante la lluvia queda fuera.
function evOut(room, p) {
  const e = room.ev;
  if (!e || e.phase !== 'live' || !e.alive.delete(p.id)) return [];
  return [{to: 'all', msg: {t: 'ev', phase: 'out', id: p.id, name: p.name, alive: [...e.alive]}}];
}
function evStart(room, p, now) {
  room.ev = {phase: 'intro', by: p.id, name: p.name, liveAt: now + EV_INTRO};
  return [{to: 'all', msg: {t: 'ev', ...evPub(room, now)}}];
}
const plazaSpot = () => {
  for (let i = 0; i < 40; i++) { const x = 30 + Math.random() * (mapW('plaza') - 60), y = 40 + Math.random() * (mapH('plaza') - 70); if (alcanzable('plaza', x, y)) return [Math.round(x), Math.round(y)]; }
  return MAPS.plaza.spawn;
};
function evStep(room, now) {
  const e = room.ev, out = [];
  if (e.phase === 'intro') {
    if (now < e.liveAt) return out;
    const ids = inMap(room, 'plaza').map((q) => q.id);
    Object.assign(e, {phase: 'live', alive: new Set(ids), n0: ids.length, end: now + (ids.length >= 2 ? EV_MAX : EV_SOLO), nextDrop: now + 300, drops: [], seq: 0});
    out.push({to: 'all', msg: {t: 'ev', ...evPub(room, now)}});
  }
  // nuevas bombas: cada vez más seguido; la sombra avisa EV_WARN ms antes
  if (now < e.end) {
    if (e.nextDrop < now - 2000) e.nextDrop = now; // la sala estuvo callada: no lanzar todas las atrasadas
    while (e.nextDrop <= now) {
      const k = Math.min(1, (e.nextDrop - (e.end - (e.n0 >= 2 ? EV_MAX : EV_SOLO))) / 40000);
      const n = 1 + (k > 0.5 ? 1 : 0) + (k > 0.85 ? 1 : 0), alive = enJuego(room, 'plaza').filter((q) => e.alive.has(q.id));
      for (let i = 0; i < n; i++) {
        let x, y;
        const t = alive.length && Math.random() < 0.45 ? pick(alive) : null;
        if (t) { x = Math.round(t.x + (Math.random() - 0.5) * 40); y = Math.round(t.y + (Math.random() - 0.5) * 30); if (!walkable('plaza', x, y)) [x, y] = [t.x, t.y]; }
        else [x, y] = plazaSpot();
        const d = {id: 'b' + (++e.seq), x, y, at: e.nextDrop + EV_WARN};
        e.drops.push(d);
        out.push({to: 'map', map: 'plaza', msg: {t: 'drop', id: d.id, x, y, in: Math.max(0, d.at - now)}});
      }
      e.nextDrop += Math.round(650 - k * 470);
    }
  }
  // explosiones
  const due = e.drops.filter((d) => d.at <= now); e.drops = e.drops.filter((d) => d.at > now);
  for (const d of due) {
    const hits = [], more = [];
    for (const q of inMap(room, 'plaza')) {
      if (!e.alive.has(q.id)) continue;
      const dd = Math.hypot(q.x - d.x, q.y - d.y); if (dd > EV_R) continue;
      const res = damage(room, q, q, EV_DMG, now, dd > 1 ? [(q.x - d.x) / dd * 10, (q.y - d.y) / dd * 10] : [0, 0]);
      if (res.hit) hits.push(res.hit); more.push(...res.out);
    }
    out.push({to: 'map', map: 'plaza', msg: {t: 'boom', id: d.id, x: d.x, y: d.y, hits}}, ...more);
  }
  // final
  const left = e.alive.size;
  if ((e.n0 >= 2 && left <= 1) || left === 0 || now >= e.end) {
    const winners = inMap(room, 'plaza').filter((q) => e.alive.has(q.id));
    const prize = e.n0 >= 2 ? (winners.length === 1 ? EV_PRIZE : EV_TIE) : EV_SOLO_PRIZE;
    for (const w of winners) {
      const wf = prof(room, w); wf.coins += prize;
      if (e.n0 >= 2 && winners.length === 1) { wf.crown = today(now); w.crown = wf.crown; }
      out.push(meMsg(room, w, 'conn'));
      // Objeto solo si hubo rivales: el Ojo del Mago para el primer ganador único de la historia.
      if (e.n0 >= 2) out.push(...award(room, w.owner, winners.length === 1 && !(room.serials.get('ojo_mago') > 0) ? 'ojo_mago' : pick(PRIZE_POOL), now));
    }
    out.push({to: 'all', msg: {t: 'ev', phase: 'end', winners: winners.map((w) => ({id: w.id, name: w.name})), prize, crown: e.n0 >= 2 && winners.length === 1}});
    room.ev = null; room.evReady = now + EV_COOLDOWN;
  }
  return out;
}

// ---------- poderes de las legendarias ----------
// Cada ataque con una legendaria cuenta; al tocarle, su poder sale un instante después (para que se vea y pegue aparte del golpe).
const PODER_DEMORA = 160;
function soltarPoderes(room, p, a, base, hits, now) {
  const ps = poderesDe(p.weapon); if (!ps.length || isCasa(p.map)) return;
  p.podN ||= {};
  for (const pw of ps) {
    if (pw.k === 'almas') continue;
    p.podN[pw.k] = (p.podN[pw.k] || 0) + 1;
    if (p.podN[pw.k] % pw.cada) continue;
    room.poderes.push({por: p.id, map: p.map, k: pw.k, a, x: p.x, y: p.y, base, at: now + PODER_DEMORA});
  }
  almasTras(room, p, hits, base, now);
}
// Cosecha de Almas: quien cae suelta un alma que busca al siguiente (y te cura un poco).
function almasTras(room, p, hits, base, now) {
  if (!poderesDe(p.weapon).some((pw) => pw.k === 'almas')) return;
  for (const h of hits) if (h.hp === 0 && !h.jefe && h.id !== p.id) room.poderes.push({por: p.id, map: p.map, k: 'almas', a: 0, x: h.x, y: h.y, sin: h.id, base, at: now + PODER_DEMORA + 120});
}
// a quién puede tocar un poder: otras personas, sombras y cosas, y el pollo
function blancosPoder(room, p, x, y, now) {
  const j = jefeVivo(room, p.map, now);
  return [...enJuego(room, p.map).filter((o) => o !== p).map((o) => ({o, tipo: 'p', x: o.x, y: o.y})),
    ...blancosMundo(room, p.map).map((o) => ({o, tipo: 'm', x: o.x, y: o.y})),
    ...(j ? [{o: j, tipo: 'j', ...puntoJefe(j, x, y)}] : [])];
}
function resolverPoder(room, p, g, now) {
  const pp = PODER_PLAZA[g.k], todos = blancosPoder(room, p, g.x, g.y, now), out = [], hits = [];
  let toca;
  if (pp.forma === 'rayos') toca = rayosSobre(g.x, g.y, todos);
  else if (pp.forma === 'alma') toca = rayosSobre(g.x, g.y, todos.filter((b) => b.o.id !== g.sin), 1, pp.r);
  else toca = todos.filter((b) => tocaPoder(g.k, g.x, g.y, g.a, b.x, b.y));
  for (const b of toca) {
    const d = Math.hypot(b.x - g.x, b.y - g.y) || 1, emp = [(b.x - g.x) / d * 14, (b.y - g.y) / d * 14];
    const r = b.tipo === 'p' ? damage(room, p, b.o, danoPoder(g.k, g.base, true), now, emp, 0, true)
      : b.tipo === 'm' ? golpeMundo(room, p, b.o, danoPoder(g.k, g.base, false), now, emp, true)
        : golpeJefe(room, p, danoPoder(g.k, g.base, false), now);
    if (r.hit) hits.push(r.hit); out.push(...r.out);
  }
  let cura = null;
  if (g.k === 'almas' && toca.length && hpNow(p, now) < maxOf(p)) { p.hp = hpNow(p, now) + 1; p.lastHit = now; cura = {id: p.id, hp: p.hp}; }
  if (g.k !== 'almas') almasTras(room, p, hits, g.base, now);
  return [{to: 'map', map: p.map, msg: {t: 'poder', id: p.id, k: g.k, a: g.a, x: Math.round(g.x), y: Math.round(g.y), to: toca.map((b) => [Math.round(b.x), Math.round(b.y)]), hits, ...(cura ? {cura} : {})}}, ...out];
}
// A quién le puede llegar un golpe tuyo: personas, monstruos, cosas y el pollo, cada uno con su cuerpo (cy: a la altura del pecho).
function cuerposDe(room, p, now, fx = p.x, fy = p.y) {
  const j = jefeVivo(room, p.map, now), pj = j && puntoJefe(j, fx, fy);
  return [...enJuego(room, p.map).filter((o) => o !== p).map((o) => ({o, tipo: 'p', x: o.x, y: o.y, cy: o.y - 8, r: PEL.RADIO.persona})),
    ...sombrasIn(room, p.map).map((o) => { const esc = (SOMBRAS[o.k].escala || 1) * (o.elite ? 1.4 : 1); return {o, tipo: 'm', x: o.x, y: o.y, cy: o.y - 8 * esc, r: PEL.RADIO.monstruo(esc)}; }),
    ...cosasIn(room, p.map).map((o) => ({o, tipo: 'c', x: o.x, y: o.y, cy: o.y - 6, r: PEL.RADIO.cosa})),
    ...(j ? [{o: j, tipo: 'j', x: pj.x, y: pj.y, cy: pj.y, r: 4}] : [])];
}
// Un golpe a uno de esos cuerpos. mult: veces lo que pega el arma (a un monstruo). pers: corazones a otra persona (0: no la toca).
function pegarle(room, p, b, {base, mult, pers, push, peso = 1, aturde = 0, forzar = false, cb = null, w = null, fuerte = false}, now) {
  if (b.tipo === 'p') return pers > 0 ? damage(room, p, b.o, pers, now, push, 0, forzar) : {hit: null, out: []};
  const crit = !!cb && Math.random() < cb.critProb + (p.map === 'tierras' ? 0.08 : 0), d = base * mult * (cb?.dano || 1) * (crit ? cb.critDano : 1);
  const pega = (d) => (b.tipo === 'j' ? golpeJefe(room, p, PEL.r1(d), now) : golpeMundo(room, p, b.o, d, now, push, forzar, null, {peso, aturde}));
  const r = b.tipo === 'c' ? pega(d) : conEstado(room, p, b.o, b.tipo === 'j', d, w, fuerte, now, pega);
  if (r.hit && crit) { r.hit.crit = 1; r.out.push(...curaPlata(p, now)); }
  return r;
}
// ---------- quemar, envenenar y congelar: las mismas reglas de abajo (lib/calabozo-estados.mjs) ----------
// El arma con elemento deja su estado; dos juntos hacen otra cosa. Todo lo decide el servidor y lo avisa con 'est'.
const avisaEst = (e, now, mas = {}) => ({to: 'map', map: e.map, msg: {t: 'est', l: [[e.id, e.quema ? e.quema.n * 450 : 0, e.vene ? e.vene.n * 450 : 0, Math.max(0, ((e.jefe ? e.frio : e.hielo) || 0) - now), Math.max(0, (e.lentoT || 0) - now)]], ...mas}});
const delJefe = (room, j) => Object.assign((room.estJ ||= {jefe: 1}), {id: 'jefe', map: JEFE.map, hp: j.hp, max: j.max, x: j.x, y: j.y});
function conEstado(room, p, o, esJ, d, w, fuerte, now, pega) {
  if (!esJ && !room.sombras.has(o.id)) return pega(d);
  const e = esJ ? delJefe(room, o) : o, fam = PEL.famArma(w), deja = ESTADO.deArma[PEL.elementoDe(w)], g = pedazos(e, d, fuerte || fam === 'martillo' || fam === 'hacha', now), mal = e.vene, r = pega(g ?? d);
  if (!r.hit) return r;
  if (g !== null) { // se hizo pedazos: los trozos cortan a los de al lado, y si estaba envenenado se lo pegan
    e.hielo = e.frio = 0; if (!esJ) e.aturde = Math.min(e.aturde || 0, now + 250); if (r.hit.at) r.hit.at = Math.min(r.hit.at, 250);
    r.out.push(...salpica(room, p, e, ESTADO.pedazos.r, g * ESTADO.pedazos.otros, now, 'anicos', (o2, e2) => (o2 === o ? null : mal && !e2.vene ? pone(room, p, e2, 'vene', {...mal, n: 4, sig: now + 400}, now) : [])));
  }
  if ((esJ ? o.muerto : !room.sombras.has(o.id)) || !deja || !prende(e, deja, Math.random())) return r;
  r.out.push(...pone(room, p, e, deja, deja === 'quema' ? {n: 4, sig: now + 450, d: Math.max(0.3, d * 0.17), por: p.id, w} : deja === 'vene' ? {n: 6, sig: now + 600, d: Math.max(0.25, d * 0.13), por: p.id, w} : null, now));
  return r;
}
// Le pone un estado; si ya tenía otro, reaccionan.
function pone(room, p, e, k, q, now) {
  const H = ESTADO.hielo;
  if (k === 'hielo' && e.jefe) { e.frio = now + H.jefe; return [avisaEst(e, now)]; }
  const rx = reaccion(e, k, now), w = q?.w || p.weapon, base = PEL.danoPelea(w) * PEL.combate(w, statsOf(room, p.owner)).dano;
  if (rx === 'estalla') { e.vene = e.quema = null; if (now < (e.estT || 0)) return [avisaEst(e, now)]; e.estT = now + 1200; return salpica(room, p, e, 30, Math.max(1, base * 0.8), now, 'estalla', () => []); }
  if (rx === 'vapor') { const V = ESTADO.vapor; e.hielo = 0; e.quema = null; e.aturde = Math.min(e.aturde || 0, now + 200); if (now < (e.estT || 0)) return [avisaEst(e, now)]; e.estT = now + 900; return salpica(room, p, e, V.r, Math.max(1, base * V.dano), now, 'vapor', (o, e2) => { if (!e2.jefe) { e2.lentoT = now + V.lento; return [avisaEst(e2, now)]; } return []; }); }
  if (k === 'hielo') {
    const helado = now < (e.hielo || 0); if (!helado && !puedeHelar(e, now)) return [];
    e.hielo = Math.max(e.hielo || 0, now + H.ms); e.aturde = Math.max(e.aturde || 0, e.hielo); e.prep = 0; e.hieloD = e.hielo + H.descansa;
  } else e[k] = q;
  return [avisaEst(e, now)];
}
// Un estallido alrededor de e. tras: qué más le pasa a cada uno (null: a ese no le toca)
function salpica(room, p, e, radio, d, now, fx, tras) {
  const out = [], hits = [], x = e.x, y = e.y;
  for (const b of cuerposDe(room, p, now, x, y)) {
    if ((b.tipo !== 'm' && b.tipo !== 'j') || !(b.o.hp > 0) || Math.hypot(b.x - x, b.y - y) >= radio + b.r) continue;
    const e2 = b.tipo === 'j' ? delJefe(room, b.o) : b.o, l = tras(b.o, e2); if (!l) continue; out.push(...l);
    const aa = Math.atan2(b.y - y, b.x - x), r = b.tipo === 'j' ? golpeJefe(room, p, PEL.r1(d), now) : golpeMundo(room, p, b.o, d, now, [Math.cos(aa) * 5, Math.sin(aa) * 5], true, null, {peso: 0.3, gota: true});
    if (r.hit) hits.push(r.hit); out.push(...r.out);
  }
  return [avisaEst(e, now, {id: p.id, fx: [fx, Math.round(x), Math.round(y)], hits}), ...out];
}
// El envenenado que cae se lo pega al vecino más cercano.
function contagia(room, p, o, now) {
  const v = o.vene; o.vene = null; let q = null, md = ESTADO.contagio;
  for (const m of sombrasIn(room, o.map)) if (m !== o && m.hp > 0 && !m.vene) { const d = Math.hypot(m.x - o.x, m.y - o.y); if (d < md) { md = d; q = m; } }
  return q ? pone(room, p, q, 'vene', {...v, n: 4, sig: now + 500}, now) : [];
}
// El fuego y el veneno muerden de a poco.
function estadosStep(room, now) {
  const out = [], j = room.jefe, l = [...room.sombras.values()].filter((m) => m.quema || m.vene);
  if (room.estJ) { if (!j || j.muerto) room.estJ = null; else if (room.estJ.quema || room.estJ.vene) l.push(delJefe(room, j)); }
  for (const e of l) for (const k of ['quema', 'vene']) {
    const q = e[k]; if (!q || now < q.sig) continue; if (--q.n <= 0) e[k] = null; q.sig = now + 450;
    const p = [...room.players.values()].find((o) => o.id === q.por && o.map === e.map); if (!p) { e[k] = null; continue; }
    const r = e.jefe ? golpeJefe(room, p, Math.max(1, q.d), now) : golpeMundo(room, p, e, q.d, now, null, true, null, {peso: 0, gota: true});
    if (r.hit) out.push({to: 'map', map: e.map, msg: {t: 'est', id: p.id, l: [], hits: [{...r.hit, gota: k}]}}); out.push(...r.out); if (!(e.hp > 0) || (!e.jefe && !room.sombras.has(e.id))) break;
  }
  return out;
}
// Golpe cuerpo a cuerpo desde g.x, g.y hacia g.a. La forma es la del calabozo (lib/calabozo-combate.mjs): lo que se ve es lo que pega.
// g.paso: cuál de los momentos del ataque es (planGolpe); g.gracia: el tercero de la serie; g.salida: el que sale de un dash.
function golpear(room, p, g, now) {
  const f = FAM[g.fam], w = g.w || {}, es = PEL.estiloDe(w), paso = g.paso || {mult: 1}, geo = PEL.geoPelea(w, g), cb = combatOf(g.st), CB = PEL.combate(w, g.st), out = [], hits = [];
  const x2 = p.cobre > now ? 2 : 1; if (x2 > 1) p.cobre = 0; // cobre completo: el golpe después de rodar pega doble
  const filo = now < (p.filoHasta || 0) + 150; if (filo) p.filoHasta = 0; // el que sigue a un esquive perfecto
  const fuerza = (g.gracia ? PEL.FUERZA_GRACIA : g.salida ? PEL.SALIDA.fuerza : g.regreso ? HACHA.fuerza : 1) * (g.relevo ? RELEVO.fuerza : 1) * (filo ? ESQUIVE.fuerza : 1) * paso.mult * x2, peso = PEL.pesoGolpe(g.fam, es, g) * (paso.sin ? 0.3 : 1) * (g.relevo ? RELEVO.peso : 1);
  for (const b of cuerposDe(room, p, now, g.x, g.y)) {
    if (!PEL.tocaGolpe(geo, g.x, g.y - 9, g.a, b.x, b.cy, b.r)) continue;
    const emp = f.empuje * (g.gracia && f.combo ? 1.6 : 1) * (paso.emp || 1), aa = geo.t === 'ruedo' ? Math.atan2(b.y - g.y, b.x - g.x) : g.a;
    const cp = b.tipo === 'p' && !!cb.crit && Math.random() < cb.crit;
    const r = pegarle(room, p, b, {base: PEL.danoPelea(w), mult: fuerza, pers: paso.sin ? 0 : danoPlaza(g.fam, g.st, {crit: cp}), push: [Math.cos(aa) * emp, Math.sin(aa) * emp], peso, aturde: w.manos && g.gracia ? HACHA.puños.aturde : f.aturde && b.tipo === 'm' && Math.random() < 0.35 ? f.aturde : 0, cb: CB, w, fuerte: !paso.sin && !!(g.gracia || g.salida || filo || g.relevo)}, now);
    if (r.hit && cp) r.hit.crit = 1; // el cliente lo muestra como ¡CRIT!
    if (r.hit) hits.push(r.hit); out.push(...r.out);
  }
  if (f.desvia && !paso.sin) golpeParry(p.parry ||= nuevoParry(), now); // el golpe abre la ventana para devolver balas
  if (!paso.sin) soltarPoderes(room, p, g.a, danoPlaza(g.fam, g.st), hits, now);
  const hr = hits.find((h) => h.hr)?.hr; // le pegó a un recurso: los demás lo ven con el pico o el hacha en la mano
  return [{to: 'map', map: p.map, msg: {t: 'hit', id: p.id, a: g.a, fam: g.fam, k: w.k || null, q: w.q ?? 0, set: w.set || null, combo: g.combo || 0, hits, ...(g.gracia ? {g: 1} : {}), ...(g.salida ? {sa: 1} : {}), ...(g.n ? {n: g.n} : {}), ...(paso.sin ? {sin: 1} : {}), ...(filo ? {fi: 1} : {}), ...(hr ? {hr} : {})}}, ...out, ...cargarEsp(room, p, hits)];
}
// Con un arma de lejos y alguien pegado: le da con la misma arma, como abajo. No gasta balas ni energía.
// Relevo: cambiar de arma justo al cerrar un combo hace que el primer golpe de la que entra salga al tiro y pegue más.
function usaRelevo(p, now) { const si = now < (p.relevoHasta || 0); p.relevoHasta = 0; return si; }
function culatazo(room, p, a, fam, w, st, now) {
  const cs = cuerposDe(room, p, now); if (!pegado(p.x, p.y, null, cs.map((b) => ({x: b.x, y: b.y, r: b.r + 8}))) || slow(p, 'culata', CULATA.espera - 60, now)) return []; // 8 px de más: el otro se mueve mientras viaja el aviso
  const geo = {t: 'cono', alcance: CULATA.alcance, arco: CULATA.arco, grosor: 6}, CB = PEL.combate(w, st), out = [], hits = [], f = FAM[fam];
  p.sit = false; p.swingA = a; p.swingAt = now; p.turno = (p.turno || 0) + 1; p.amparo = amparoHasta(p.amparo || 0, now, 'golpe');
  const filo = now < (p.filoHasta || 0) + 150; if (filo) p.filoHasta = 0;
  const relevo = usaRelevo(p, now), golpe = danoCulata(PEL.danoPelea(w), PEL.esperaPelea(w, {}), f.perdigones || 1) * (relevo ? RELEVO.fuerza : 1);
  for (const b of cs) if (PEL.tocaGolpe(geo, p.x, p.y - 9, a, b.x, b.cy, b.r)) { const r = pegarle(room, p, b, {base: golpe, mult: filo ? ESQUIVE.fuerza : 1, pers: 1, push: [Math.cos(a) * CULATA.empuje, Math.sin(a) * CULATA.empuje], peso: CULATA.peso, cb: CB, w, fuerte: relevo}, now); if (r.hit) hits.push(r.hit); out.push(...r.out); }
  p.cuN = ((p.cuN || 0) + 1) % 2;
  return [{to: 'map', map: p.map, msg: {t: 'hit', id: p.id, a, fam, cu: 1, k: w?.k || null, q: w?.q ?? 0, set: w?.set || null, combo: p.cuN, hits, ...(filo ? {fi: 1} : {})}}, ...out, ...cargarEsp(room, p, hits)];
}
// Lo que pega una maniobra (calabozo-maniobra.mjs) lo calcula el navegador de quien la hace, igual que abajo. Aquí se revisa que
// le alcance, que no pase del tope y que esté a tiro, y se aplica. l: [[id, golpes, ángulo, empujón, aturde ms, chico]]
function manoLargo(room, p, l, now) {
  const w = p.weapon && typeof p.weapon === 'object' ? p.weapon : null, st = statsOf(room, p.owner), CB = PEL.combate(w, st), out = [], hits = [], cs = cuerposDe(room, p, now); let carga = 0;
  for (const it of l.slice(0, PEL.MANO.lote)) {
    if (!Array.isArray(it)) continue; const [id, m, a, emp, au, como] = it, chico = como & 1, b = cs.find((q) => (q.tipo === 'j' ? 'jefe' : q.o.id) === id), aa = angulo(a);
    if (!b || aa === null || (b.tipo !== 'p' && !(b.o.hp > 0)) || Math.hypot(b.x - p.x, b.y - p.y) > PEL.MANO.lejos) continue;
    const mult = PEL.gastaMano(p, Math.min(PEL.MANO.max, Number(m) || 0), now); if (!mult) continue;
    const e = Math.max(0, Math.min(60, Number(emp) || 0)), r = pegarle(room, p, b, {base: PEL.danoPelea(w), mult, pers: chico ? (mult >= 0.6 ? 1 : 0) : mult >= 2 ? 2 : 1, push: [Math.cos(aa) * e, Math.sin(aa) * e], peso: PEL.pesoGolpe(PEL.famArma(w), PEL.estiloDe(w), {gracia: mult >= 2}) * (chico ? 0.3 : 1), aturde: Math.max(0, Math.min(PEL.MANO.aturde, Number(au) || 0)), forzar: b.tipo !== 'p', cb: CB, w, fuerte: !!(como & 2) || (!chico && mult >= 2)}, now);
    if (r.hit && como & 4 && b.tipo === 'm' && room.sombras.has(b.o.id)) r.out.push(...pone(room, p, b.o, 'hielo', null, now)); // la ola de hielo del hacha
    if (r.hit) { r.hit.a = Math.round(aa * 100) / 100; hits.push(r.hit); if (!chico) carga++; } out.push(...r.out);
  }
  if (!hits.length) return out; p.espDev = 0;
  return [{to: 'map', map: p.map, msg: {t: 'mh', id: p.id, hits}}, ...out, ...(carga ? cargarEsp(room, p, hits) : [])];
}
// Un golpe con el pico o el hacha en la mano: va a lo que tenga más cerca al frente. Trabaja las vetas y los árboles;
// contra una bestia pega como a mano limpia.
function picar(room, p, a, h, now) {
  const nivel = herrDe(prof(room, p))[h], st = statsOf(room, p.owner), out = [], hits = []; let mejor = null, dm = ALCANCE_HERR;
  for (const o of blancosMundo(room, p.map)) {
    const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy);
    if (d < dm && (d < 12 || (dx * Math.cos(a) + dy * Math.sin(a)) / d > 0.25)) { dm = d; mejor = o; }
  }
  if (mejor) { const r = golpeMundo(room, p, mejor, danoPlaza('puño', st), now, [Math.cos(a) * 4, Math.sin(a) * 4], false, h); if (r.hit) hits.push(r.hit); out.push(...r.out); }
  return [{to: 'map', map: p.map, msg: {t: 'hit', id: p.id, a, fam: 'puño', k: null, q: 0, set: null, combo: 0, hits, hr: [h, nivel]}}, ...out];
}
// Plata completa: un crítico cura un corazón (cada 10 s).
function curaPlata(p, now) {
  if (p.armEf !== 'plata' || now < (p.plataCd || 0) || hpNow(p, now) >= maxOf(p)) return [];
  p.plataCd = now + 10000; p.hp = hpNow(p, now) + 1; p.lastHit = now;
  return [{to: 'map', map: p.map, msg: {t: 'armEf', id: p.id, k: 'plata', hp: p.hp}}];
}
// ---------- la habilidad especial del arma ----------
const ARCO_ABRE = ARCO_JUSTO.abre * 2;
// Cada golpe que acierta (a otra persona, una sombra, una cosa o el pollo) suma uno; llena, se puede soltar.
const espMax = (p) => cargaMax(p.weapon?.q ?? 0);
// Al cambiar de arma cambia cuánto hay que cargar (lo ya cargado se queda, hasta el nuevo tope).
const espMsg = (room, p) => { const max = espMax(p); p.esp = Math.min(p.esp || 0, max); return aEl(room, p, {t: 'esp', n: p.esp, max}); };
function cargarEsp(room, p, hits) {
  if (!p.owner || !hits.some((h) => h.id !== p.id)) return [];
  const max = espMax(p), antes = p.esp || 0; p.esp = Math.min(max, antes + Math.max(1, hits.filter((h) => h.id !== p.id && (!h.mundo || h.jefe || room.sombras.has(h.id) || h.hp === 0)).length));
  return p.esp === antes ? [] : [aEl(room, p, {t: 'esp', n: p.esp, max})];
}
// Las especiales son las del calabozo (planEspecial): una lista de momentos que se van soltando; room.golpes los guarda.
function especial(room, p, a, now) {
  const w = p.weapon && typeof p.weapon === 'object' ? p.weapon : null, fam = PEL.famArma(w), k = especialArma(w);
  const gratis = p.armEf === 'piedra_lunar' && Math.random() < 0.25; // piedra lunar completa: a veces no gasta la carga
  p.esp = gratis ? p.esp : 0; p.sit = false; p.turno = (p.turno || 0) + 1;
  const pre = gratis ? [{to: 'map', map: p.map, msg: {t: 'armEf', id: p.id, k: 'piedra_lunar'}}] : [], fin = {to: 'self', msg: {t: 'esp', n: p.esp, max: espMax(p)}};
  p.x = Math.round(p.x); p.y = Math.round(p.y);
  if (k === 'glaciar') return [...glaciar(room, p, a, now), ...pre, fin];
  const lejos = {arco: 170, baston: 190}[fam], ob = lejos ? cuerposDe(room, p, now).filter((b) => (b.tipo === 'm' || b.tipo === 'j') && Math.hypot(b.x - p.x, b.y - p.y) < lejos).sort((q, r) => Math.hypot(q.x - p.x, q.y - p.y) - Math.hypot(r.x - p.x, r.y - p.y))[0] : null;
  const plan = PEL.planEspecial(fam, w?.el || null, p.x, p.y, a, ob ? {x: Math.round(ob.x), y: Math.round(ob.y)} : null), out = [];
  const lista = plan.pasos.map((z, i) => ({esp: 1, i, z, a, fam, w, st: statsOf(room, p.owner), por: p.id, map: p.map, at: now + z.en}));
  for (const g of lista) if (g.at <= now) out.push(...pasoEspecial(room, p, g, now)); else room.golpes.push(g);
  return [...pre, {to: 'map', map: p.map, msg: {t: 'especial', id: p.id, fam, a, x: p.x, y: p.y, cx: plan.c?.[0] ?? p.x, cy: plan.c?.[1] ?? p.y, ...(plan.pts ? {pts: plan.pts} : {}), ...(w?.el ? {el: w.el} : {}), hits: []}}, ...out, fin];
}
// Un momento de la especial: una zona que pega o un puñado de balas.
function pasoEspecial(room, p, g, now) {
  const {z, w, fam} = g, out = [], hits = [], base = PEL.baseEspecial(w), CB = PEL.combate(w, g.st);
  if (z.forma === 'balas') {
    for (const ang of z.angs) {
      const b = nuevaBala({id: newId(), por: p.id, map: p.map, x: p.x, y: p.y, ang: angulo(ang), fam, q: w?.q ?? 0, set: w?.set || null, carga: 1, now, dano: z.pers}); b.esp = 1; b.mult = z.mult; b.base2 = base; b.CB = CB; b.peso = 2;
      if (z.luna) Object.assign(b, {luna: 1, radio: 0, atraviesa: true, v: 250, alcance: 375, toca: 16}); else { b.v = z.v || b.v * 1.25; b.alcance *= 1.4; if (z.pasa) b.atraviesa = true; else if (fam !== 'fusil') b.atraviesa = false; }
      room.balas.set(b.id, b);
      out.push({to: 'map', map: p.map, msg: {t: 'bala', id: b.id, por: p.id, x: b.x0, y: b.y0, a: b.a, v: b.v, alcance: b.alcance, fam, q: b.q, set: b.set, radio: b.radio, esp: 1, a0: g.a, ...(z.luna ? {luna: 1, el: w?.el || null} : {}), ...(b.atraviesa ? {pasa: 1} : {})}});
    }
    return out;
  }
  const c = z.mio ? {...z, x: p.x, y: p.y} : z;
  for (const b of cuerposDe(room, p, now, c.x, c.y)) {
    const d = Math.hypot(b.x - c.x, b.y - c.y) || 1;
    if (!PEL.tocaPaso(c, b.x, b.y, b.cy, b.r)) { if (z.atrae && b.tipo === 'm' && d < z.atrae) { const nx = b.o.x - (b.o.x - c.x) / d * 5, ny = b.o.y - (b.o.y - c.y) / d * 5; if (pisaBestia(b.o, nx, ny)) { b.o.x = nx; b.o.y = ny; } } continue; } // el torbellino arrastra a los de cerca
    const aa = c.a !== undefined ? c.a : Math.atan2(b.y - c.y, b.x - c.x), r = pegarle(room, p, b, {base, mult: z.mult, pers: z.pers, push: [Math.cos(aa) * z.emp, Math.sin(aa) * z.emp], aturde: z.aturde || 0, peso: z.chico ? 0.3 : 3, cb: CB, w: p.weapon, fuerte: !z.chico}, now);
    if (r.hit) hits.push(r.hit); out.push(...r.out);
  }
  return hits.length ? [{to: 'map', map: p.map, msg: {t: 'espPega', id: p.id, fam, i: g.i, a: g.a, hits}}, ...out] : out;
}
// Tajo del Glaciar (las lunares de Bruni): la escarcha avanza y deja picos de hielo que revientan (pegan aunque el tajo ya haya pegado).
function glaciar(room, p, a, now) {
  const e = especialDe('glaciar'), w = p.weapon, z = zonaEspecial('glaciar', p.x, p.y, a), base = PEL.baseEspecial(w), CB = PEL.combate(w, statsOf(room, p.owner)), out = [], hits = [];
  const picos = e.picos.map((d) => [Math.round(p.x + Math.cos(a) * d), Math.round(p.y + Math.sin(a) * d)]);
  const pega = (zona, cx, cy, mult, pers, emp, aturde, forzar) => { for (const b of cuerposDe(room, p, now, cx, cy)) if (tocaZona(zona, b.x, b.y) && (b.tipo === 'p' || b.o.hp > 0)) { const d = Math.hypot(b.x - cx, b.y - cy) || 1, r = pegarle(room, p, b, {base, mult, pers, push: [(b.x - cx) / d * emp, (b.y - cy) / d * emp], aturde, peso: 3, forzar, cb: CB, w, fuerte: !forzar}, now); if (r.hit) hits.push(r.hit); out.push(...r.out); } };
  pega(z, z.cx, z.cy, 3, danoEspecial('glaciar'), e.empuje, 650, false);
  for (const [x, y] of picos) pega({forma: 'circulo', cx: x, cy: y, r: e.rPico}, x, y, 1.2, e.danoPico, 6, 650, true);
  return [{to: 'map', map: p.map, msg: {t: 'especial', id: p.id, fam: PEL.famArma(w), ulti: 'glaciar', picos, a, x: p.x, y: p.y, cx: Math.round(z.cx), cy: Math.round(z.cy), hits}}, ...out];
}
// Energía de los bastones: se recupera sola, sin timer (como la vida).
const energiaMax = (room, p) => combatOf(statsOf(room, p.owner)).energia;
export const energiaNow = (room, p, now) => { const m = energiaMax(room, p); return p.energia === undefined ? m : Math.min(m, p.energia + Math.max(0, now - (p.energiaT ?? now)) * ENERGIA_REGEN / 1000); };

// Disparos y hechizos: la bala vive en room.balas y avanza en tick().
export const gastoBaston = Math.round(FAM.baston.energia * 1.4); // lo que gasta un hechizo, como abajo
// El cargador de las armas de fuego: el navegador lleva la cuenta y la recarga al ritmo; aquí se revisa que no dispare de más.
function hayBala(p, w, fam, dorada, now) {
  const C = CARGADOR[fam]; if (!C) return 1;
  const t = p.tam?.k === w?.k ? p.tam : (p.tam = {k: w?.k, n: C.balas, t: now}); let k = 1;
  if (t.n <= 0) { const e = now - t.t; if (e < (120 + C.ms * (dorada ? RITMO.desde : 1)) * 0.85) return 0; t.n = C.balas; if (dorada) k = RITMO.fuerza; }
  t.n--; t.t = now; return k;
}
function disparar(room, p, a, fam, w, st, msg, prev, now) {
  const f = FAM[fam], out = [], bala = hayBala(p, w, fam, !!msg.r, now);
  if (!bala) return [];
  if (fam === 'baston') {
    const e = energiaNow(room, p, now);
    if (e < gastoBaston) return [{to: 'self', msg: {t: 'sinEnergia', e: Math.floor(e)}}];
    p.energia = e - gastoBaston; p.energiaT = now;
    out.push({to: 'self', msg: {t: 'energia', e: Math.floor(p.energia), max: energiaMax(room, p)}});
  }
  let carga = 0, justo = false;
  if (f.carga) {
    const llena = cargaLlena(st), pide = Number.isFinite(Number(msg.carga)) ? Math.max(0, Number(msg.carga)) : 0;
    const ms = prev !== undefined ? Math.min(pide, now - prev + 60) : pide;
    carga = Math.min(1, ms / llena); justo = tiroJusto(ms, llena); // soltar justo cuando se llena: tres flechas
  }
  p.serieP = prev !== undefined && now - prev < PEL.esperaPelea(w, st) + 350 ? (p.serieP || 0) + 1 : 1; const relevo = usaRelevo(p, now); if (cierraCombo({lejos: fam !== 'arco', seguidos: p.serieP, lleno: fam === 'arco' && carga >= 1})) p.cierreT = now;
  const cb = combatOf(st), CB = PEL.combate(w, st), n = justo ? 3 : f.perdigones || 1, abre = justo ? ARCO_ABRE : f.abre, salen = [], lleno = carga >= 1;
  const filo = now < (p.filoHasta || 0) + 150; if (filo) p.filoHasta = 0;
  for (let i = 0; i < n; i++) { // la escopeta suelta varios perdigones en abanico; las demás, uno
    const ang = angulo(a + (n > 1 ? (i / (n - 1) - 0.5) * abre : 0) + (f.dispersion ? (Math.random() * 2 - 1) * f.dispersion : 0));
    const crit = Math.random() < (cb.crit || 0), dano = danoPlaza(fam, st, {carga, crit});
    const b = nuevaBala({id: newId(), por: p.id, map: p.map, x: p.x, y: p.y, ang, fam, q: w?.q ?? 0, set: w?.set || null, carga, now, dano}); if (crit) b.crit = 1;
    b.v *= 1.25; b.alcance *= 1.4; b.CB = CB; b.w = w; b.base2 = fam === 'arco' ? PEL.danoFlecha(w, {lleno, justo}) : PEL.danoPelea(w); b.mult = bala * (filo ? ESQUIVE.fuerza : 1) * (relevo ? RELEVO.fuerza : 1); b.peso = PEL.pesoGolpe(fam, null, {lleno}) * (relevo ? RELEVO.peso : 1);
    if (fam === 'arco' && !i && p.owner) { const nf = prof(room, p)?.nido; if (nf?.fl > 0) { nf.fl--; b.pluma = 1; } } // flecha con pluma del Pollo: pega más, menos a las personas
    room.balas.set(b.id, b); b.base = danoPlaza(fam, st); salen.push(b);
    if (!i) soltarPoderes(room, p, ang, b.base, [], now);
  }
  out.unshift(...salen.map((b) => ({to: 'map', map: p.map, msg: {t: 'bala', id: b.id, por: p.id, x: b.x0, y: b.y0, a: b.a, v: b.v, alcance: b.alcance, fam, q: b.q, set: b.set, radio: b.radio, ...(n > 1 ? {a0: a} : {}), ...(justo ? {justo: 1} : {}), ...(b.atraviesa ? {pasa: 1} : {})}})));
  return out;
}

// Lo que hace una bala en quien toca: a una persona, lo de siempre (dano); a un monstruo o al pollo, lo que pega abajo.
function balaPega(room, by, b, o, dano, empuja, now, d = 1e9) {
  if (!o.jefe && o.max === undefined) return damage(room, by, o, dano, now, empuja);
  const CB = b.CB || PEL.combate(by.weapon), crit = Math.random() < CB.critProb + (b.map === 'tierras' ? 0.08 : 0), cerca = FAM[b.fam].cerca && d <= FAM[b.fam].cerca ? 2 : 1;
  const dm = (b.base2 ?? b.dano) * (b.mult || 1) * cerca * (b.pluma ? FLECHA_PLUMA : 1) * CB.dano * (crit ? CB.critDano : 1);
  const pega = (d) => (o.jefe ? golpeJefe(room, by, PEL.r1(d), now) : golpeMundo(room, by, o, d, now, empuja, !!b.esp || FAM[b.fam].perdigones > 1, null, {peso: b.peso || 1})); // los perdigones entran todos
  const r = by.owner !== undefined && room.players ? conEstado(room, by, o.jefe ? room.jefe : o, !!o.jefe, dm, b.w, (b.peso || 0) >= 2.4, now, pega) : pega(dm);
  if (r.hit && crit) r.hit.crit = 1; return r;
}
// Avanza las balas: revisa el tramo recorrido desde la última vez contra los jugadores del mismo mapa.
function balasStep(room, now) {
  const out = [];
  for (const b of [...room.balas.values()]) {
    const ini = b.last || {x: b.x0, y: b.y0}, cur = posBala(b, now), tFin = b.t0 + b.alcance / b.v * 1000;
    // si nadie avisó a tiempo, la bala ya pasó: termina sin tocar a quien llegó después
    if (cur.fin && now > tFin + 300) { room.balas.delete(b.id); out.push({to: 'map', map: b.map, msg: {t: 'pum', id: b.id, x: cur.x, y: cur.y, hits: []}}); continue; }
    const by = [...room.players.values()].find((q) => q.id === b.por && q.map === b.map) || {id: b.por};
    let fin = cur.fin, impacto = null, desviada = false;
    const hits = [], mas = [];
    const jb = jefeVivo(room, b.map, now), jp = jb ? {id: 'jefe', jefe: 1, ...puntoJefe(jb, ini.x, ini.y)} : null;
    const cerca = [...enJuego(room, b.map), ...blancosMundo(room, b.map), ...(jp ? [jp] : [])].filter((o) => o.id !== b.por && !b.tocados.includes(o.id) && segmentoToca(ini.x, ini.y, cur.x, cur.y, o.x, o.y, b.toca || 6))
      .sort((o1, o2) => Math.hypot(o1.x - ini.x, o1.y - ini.y) - Math.hypot(o2.x - ini.x, o2.y - ini.y));
    for (const o of cerca) {
      const viene = Math.atan2(-b.dy, -b.dx);
      if (!b.luna && b.fam !== 'fusil' && b.fam !== 'trabuco' && o.weapon?.fam === 'espada' && o.parry && pasoParry(o.parry, now) && Math.abs(angulo(o.swingA - viene)) <= FAM.espada.arco / 2 * Math.PI / 180) {
        const a2 = angulo(b.a + Math.PI); o.parry.dio = true;
        Object.assign(b, {x0: o.x, y0: o.y, t0: now, dx: Math.cos(a2), dy: Math.sin(a2), a: a2, por: o.id, tocados: [], last: {x: o.x, y: o.y}});
        out.push({to: 'map', map: b.map, msg: {t: 'desvio', id: b.id, por: o.id, x: o.x, y: o.y, a: a2}});
        desviada = true; break;
      }
      if (b.radio) { impacto = {x: o.x, y: o.y}; fin = true; break; }
      const empuja = [b.dx * FAM[b.fam].empuje, b.dy * FAM[b.fam].empuje], dano = danoBala(b, Math.hypot(o.x - b.x0, o.y - b.y0)), r = balaPega(room, by, b, o, dano, empuja, now, Math.hypot(o.x - b.x0, o.y - b.y0));
      if (r.hit && b.crit && !r.hit.mundo) r.hit.crit = 1;
      if (r.hit) { hits.push(r.hit); if (!b.esp && by.owner) mas.push(...cargarEsp(room, by, [r.hit])); } mas.push(...r.out); b.tocados.push(o.id);
      if (!b.atraviesa) { impacto = {x: o.x, y: o.y}; fin = true; break; }
    }
    if (desviada) continue;
    b.last = {x: cur.x, y: cur.y};
    if (!fin) { // la que atraviesa sigue su camino, pero lo que tocó ya cuenta
      if (hits.length || mas.length) out.push({to: 'map', map: b.map, msg: {t: 'pum', id: b.id, pasa: 1, x: Math.round(hits.at(-1)?.x ?? cur.x), y: Math.round(hits.at(-1)?.y ?? cur.y), hits}}, ...mas);
      if (by.map === b.map && hits.length) almasTras(room, by, hits, b.base || b.dano, now);
      continue;
    }
    const pt = impacto || cur;
    const jr = b.radio && jefeVivo(room, b.map, now);
    if (b.radio) for (const o of [...enJuego(room, b.map), ...blancosMundo(room, b.map), ...(jr ? [{id: 'jefe', jefe: 1, ...puntoJefe(jr, pt.x, pt.y)}] : [])]) {
      const d = Math.hypot(o.x - pt.x, o.y - pt.y);
      if (o.id === b.por || d > b.radio) continue;
      const empuja = d > 1 ? [(o.x - pt.x) / d * FAM[b.fam].empuje, (o.y - pt.y) / d * FAM[b.fam].empuje] : [0, 0];
      const r = balaPega(room, by, b, o, b.dano, empuja, now);
      if (r.hit) hits.push(r.hit); mas.push(...r.out);
    }
    room.balas.delete(b.id);
    if (by.map === b.map && hits.length) almasTras(room, by, hits, b.base || b.dano, now);
    out.push({to: 'map', map: b.map, msg: {t: 'pum', id: b.id, x: Math.round(pt.x), y: Math.round(pt.y), hits}}, ...mas);
  }
  return out;
}

// ---------- descenso (calabozo) ----------
// La partida guardada en el perfil: dónde va y con qué empezó la etapa en curso (armas, bendiciones, vida).
const armasOk = (l, ok) => { const out = (Array.isArray(l) ? l : []).filter((id) => typeof id === 'string' && ok(id)).slice(0, 2); return out.length ? out : [ARMA_INICIAL]; };
const bendOk = (b) => Object.fromEntries(Object.entries(b && typeof b === 'object' ? b : {}).filter(([k, n]) => Object.hasOwn(BENDICIONES, k) && Number.isInteger(n) && n >= 1).map(([k, n]) => [k, Math.min(BEND_MAX, n)]));
const hpOk = (h) => (Number.isFinite(h) ? Math.max(1, Math.min(20, Math.round(h * 4) / 4)) : null);
function limpiarRun(r) {
  if (!r || typeof r.id !== 'string' || !Number.isInteger(r.seedBase) || !Number.isInteger(r.etapa) || r.etapa < 0 || r.etapa > ULTIMA) return null;
  const n = (v) => (Number.isFinite(v) ? v : 0), g = r.guardado || {};
  return {id: r.id.slice(0, 12), seedBase: r.seedBase >>> 0, etapa: r.etapa, piso: Math.max(r.etapa * PISOS_ETAPA + 1, Math.min((r.etapa + 1) * PISOS_ETAPA, Math.floor(n(r.piso)) || 1)),
    pisoT0: n(r.pisoT0), tramoT0: n(r.tramoT0), ultimoT: n(r.ultimoT), jugadoMs: Math.max(0, n(r.jugadoMs)),
    cobrado: r.cobrado && Number.isInteger(r.cobrado.etapa) ? {etapa: Math.max(0, Math.min(ULTIMA, r.cobrado.etapa)), piso: (Math.max(0, Math.min(ULTIMA, r.cobrado.etapa)) + 1) * PISOS_ETAPA, pago: {coins: n(r.cobrado.pago?.coins), xp: n(r.cobrado.pago?.xp), cristales: n(r.cobrado.pago?.cristales), sube: 0}} : null,
    traida: typeof r.traida === 'string' && TEMPLATES[r.traida] ? r.traida : null, ...(Number.isInteger(r.desde) && r.desde > 1 ? {desde: Math.min(r.desde, ULTIMA * PISOS_ETAPA + 1)} : {}),
    guardado: {armas: armasOk(g.armas, (id) => !!TEMPLATES[id]), bend: bendOk(g.bend), hp: hpOk(g.hp)},
    ...(limpiarViandas(r.vian).length ? {vian: limpiarViandas(r.vian)} : {}),
    ...(limpiarPlato(r.pl) ? {pl: limpiarPlato(r.pl)} : {}), ...(r.jun ? {jun: limpiarJunta(r.jun)} : {}), ...(r.vj ? {vj: limpiarVueltas(r.vj)} : {}), ...(r.jz ? {jz: limpiarOtros(r.jz)} : {}), ...(Number.isFinite(r.dem) && r.dem ? {dem: r.dem} : {}), // jz: en qué zonas toca el otro jefe; dem: desde cuándo pelea con el demonio (-1: ya lo venció); qué etapas van en segunda vuelta; el plato del fogón que va en la guata y lo que ya juntó en cada piso
    caidas: Math.max(0, Math.min(CAIDAS_MAX, Math.floor(n(r.caidas))))}; // la Guarida larga: caídas de esta vuelta
}
// La partida de la Guarida larga solo vale dentro de su etapa.
// Quien ya tiene algo que soltó un jefe lo venció antes de que se llevara la cuenta.
function vencidosDe(p) { const v = limpiarVencidos(p.jef), t = limpiarTrofeos(p.trof); for (const [maz, l] of Object.entries(TROFEOS)) if (!v[maz] && l.some((x) => t.includes(x.id))) v[maz] = [1, 0]; return v; }
const limpiarGu = (r) => { const x = limpiarRun(r); return x && x.etapa === ETAPAS.indexOf('guarida') ? x : null; };
// Cada mensaje de la partida va a su lugar del perfil: la del grupo, la de la Guarida larga o la del descenso.
const lugarRun = (msg) => (msg.g ? 'calRunG' : msg.gu ? 'calGu' : 'calRun');
// La partida empieza con el arma equipada en la plaza (sin ella, la inicial). Va prestada: sigue en la mochila y no cuenta como botín.
// maz: se entró por el arco de esa mazmorra en las Tierras, así que la partida empieza en su etapa (desde: su primer piso).
const nuevaRun = (now, traida = null, maz = null) => { const e = Math.max(0, ETAPAS.indexOf(maz)), desde = e * PISOS_ETAPA + 1; return {...runBase(now, traida), etapa: e, piso: desde, ...(e ? {desde} : {})}; };
// Los récords del descenso solo cuentan para quien bajó desde el primer piso.
const recordRun = (room, p, run, tipo, v, now) => (run.desde > 1 ? [] : recordCal(room, p, tipo, v, now));
const runBase = (now, traida = null) => ({id: Math.random().toString(36).slice(2, 10), seedBase: Math.floor(Math.random() * 2 ** 31), etapa: 0, piso: 1, pisoT0: now, tramoT0: now, ultimoT: now, jugadoMs: 0, cobrado: null, traida, guardado: {armas: [traida || ARMA_INICIAL], bend: {}, hp: null}});
const armaTraida = (room, owner) => { for (const it of bagOf(room, owner).values()) if (it.lugar === 'equipo:arma' && TEMPLATES[it.tpl]?.slot === 'arma') return it.tpl; return null; };
const jefesDe = (f, seed) => { const vj = elegirVueltas(f.jef, seed); return {vj, jz: elegirOtros(seed, {vj, venc: f.jef})}; }; // cómo toca cada zona en una partida nueva
const conVueltas = (f, run) => Object.assign(run, jefesDe(f, run.seedBase));
const runMsg = (run) => ({t: 'calabozo', id: run.id, seed: run.seedBase, piso: run.piso, armas: [...run.guardado.armas], bend: {...run.guardado.bend}, hp: run.guardado.hp, traida: run.traida || null, caidas: run.caidas || 0, vian: run.vian || [], pl: run.pl || null, jun: run.jun || {}, vj: run.vj || {}, jz: run.jz || {}});
// Lo de los puestos se gasta al empezar una bajada nueva.
const conViandas = (f, run) => { if (f.vian?.length) { run.vian = f.vian; f.vian = []; } if (f.fog?.pl) { run.pl = f.fog.pl; f.fog.pl = null; } return run; }; // y el plato del fogón
// Tiempo mínimo para terminar los pisos desde..hasta (así un portal perdido se pone al día con el siguiente).
const minTramo = (seed, desde, hasta) => { let t = 0; for (let q = desde; q <= hasta; q++) t += minPiso(seed, q); return t; };
const tocaOtro = (run, maz) => maz !== 'infierno' && run.jz?.[maz] === 1; // en el Infierno el otro no reemplaza al Chef: sale después de él
// Botó al jefe de la etapa: paga una sola vez, anota el piso y guarda con qué sigue (la etapa siguiente empieza ya).
function cobrarJefeEtapa(room, p, f, run, msg, now) {
  const {etapa, maz} = etapaDe(run.piso), piso = (etapa + 1) * PISOS_ETAPA;
  if (run.piso < piso - 1 || now - run.pisoT0 < minTramo(run.seedBase, run.piso, piso)) return null; // a lo más un portal perdido antes del jefe
  run.piso = piso; anotarVencido(f.jef ||= {}, maz, tocaOtro(run, maz) ? 2 : run.vj?.[maz] === 2 ? 1 : 0); if (esFinal(etapa) && run.jz?.infierno) run.dem = now; const pago = pagarTramo(room, p, f, maz, PISOS_ETAPA - 1, true, now);
  run.jugadoMs += Math.max(0, now - run.tramoT0); run.cobrado = {etapa, piso, pago};
  const ok = armasPosibles(run.seedBase, piso, true);
  run.guardado = {armas: armasOk(msg.armas, (id) => ok.has(id) || id === run.traida), bend: bendOk(msg.bend), hp: hpOk(msg.hp)};
  if (!esFinal(etapa)) Object.assign(run, {etapa: etapa + 1, piso: piso + 1, tramoT0: now, pisoT0: now, ultimoT: now});
  return recordRun(room, p, run, 'hondo', piso, now);
}
const montMsg = (p) => ({to: 'map', map: p.map, msg: {t: 'mont', id: p.id, mont: p.mont || null}});
// Lo que suelta el jefe: el arma y el mueble van a la mochila, la mascota se suma a las tuyas.
function soltarTrofeo(room, p, f, maz, now, vuelta = 0) {
  const s = sueltaJefe(maz, f.trof ||= [], (id) => canAdd(room, p.owner, id), Math.random, vuelta); if (!s) return null;
  if (s.tipo === 'mascota') { f.mascs ||= []; if (f.masc?.id !== s.id && !f.mascs.some((m) => m.id === s.id)) f.mascs.push(limpiarMasc({id: s.id})); }
  else if (s.tipo === 'montura') { f.monts ||= []; if (!f.monts.includes(s.id)) f.monts.push(s.id); }
  else { const it = rollItem(s.id, {now, por: p.name, serials: room.serials}); if (!it || !addItem(room, p.owner, it)) return null; }
  f.trof.push(s.id); return s;
}
// Se vuelve a la plaza (o ganó): el arma elegida si la partida pudo dársela; la partida termina.
function cerrarRun(room, p, f, run, armaPedida, now, slot = 'calRun') {
  const {etapa, piso, pago} = run.cobrado, gano = esFinal(etapa);
  const arma = armaValida(run.seedBase, piso, armaPedida, {retirada: !gano, etapa}) ? armaPedida : null;
  f[slot] = null;
  const tiempo = gano ? recordRun(room, p, run, 'tiempo', run.jugadoMs, now) : [];
  const obj = arma ? premioJefe(room, p, now, arma) : [];
  const gu = gano && slot === 'calGu' ? premiosGuarida(room, p, f, run, now) : null;
  return [{to: 'self', msg: {t: 'calabozoPremio', ...pago, sube: 0, etapa, sigue: false, gano, arma, ...(gu ? {gu: gu.msg} : {})}}, meMsg(room, p), ...obj, ...tiempo, ...(gu ? gu.out : [])];
}
// Ganó la Guarida larga: nota, materiales de los semijefes, cofre grande (una vez al día), primera vez, mascota rara y récord.
function premiosGuarida(room, p, f, run, now, rnd = Math.random) {
  const g = f.gu = limpiarGuPerfil(f.gu), nota = notaGuarida(run.jugadoMs, run.caidas || 0), v = premioVuelta(g, rnd), hoy = today(now);
  g.mat.petalo = Math.min(9999, g.mat.petalo + v.petalo); g.mat.nucleo = Math.min(9999, g.mat.nucleo + v.nucleo);
  if (v.trofeo) g.vencedor = true; if (v.mascota) g.mascota = true;
  let cofre = null;
  if (g.cofreDia !== hoy) {
    cofre = cofreGrande(nota, g.set, g.sinPieza, rnd); g.cofreDia = hoy; g.sinPieza = cofre.sinPieza;
    f.cristales = Math.min(9999, (f.cristales || 0) + cofre.cristales);
    for (const t of cofre.tiradas) {
      if (t.k === 'pieza') g.set[t.pieza] = Math.max(g.set[t.pieza] || 0, t.q);
      else if (t.k === 'material') g.mat[t.mat] = Math.min(9999, g.mat[t.mat] + t.n);
      else if (t.k === 'cristales') f.cristales = Math.min(9999, f.cristales + t.n);
      else f.coins += t.n;
    }
  }
  room.records = recordsDeSemana(room.records, now);
  const puesto = anotarGuarida(room.records, p.owner, p.name || '', p.look || null, nota, run.jugadoMs), out = [];
  if (puesto) { room.jefeSucio = true; out.push({to: 'self', msg: {t: 'recordCal', tipo: 'guarida', puesto, nota, ms: run.jugadoMs}}); if (puesto === 1) out.push({to: 'all', msg: {t: 'recordCal', tipo: 'guarida', nuevo: true, name: p.name || '', nota, ms: run.jugadoMs}}); }
  return {msg: {nota, ms: run.jugadoMs, caidas: run.caidas || 0, ...v, cofre: cofre && {tiradas: cofre.tiradas, cristales: cofre.cristales}}, out};
}
// Paga un tramo: monedas solo dentro del tope del día; experiencia y cristales siempre.
function pagarTramo(room, p, f, maz, pisos, jefe, now) {
  const hoy = today(now), d = f.calDia, pagadas = d && d.d === hoy ? d.n : 0, pr = pagoTramo(maz, pisos, jefe);
  const coins = pagadas < CAL_POR_DIA ? pr.coins : 0, antes = nivelDe(f.xp).nivel;
  if (coins) { f.coins += coins; f.calDia = {d: hoy, n: pagadas + 1}; }
  f.xp = Math.min(1e7, (f.xp || 0) + pr.xp); f.cristales = Math.min(9999, (f.cristales || 0) + pr.cristales);
  const ahora = nivelDe(f.xp).nivel;
  return {coins, xp: pr.xp, cristales: pr.cristales, sube: ahora > antes ? ahora : 0};
}
// Récords: el piso más hondo y, al ganar, el tiempo jugado. Un primer lugar nuevo se anuncia a toda la plaza.
function recordCal(room, p, tipo, v, now) {
  room.records = recordsDeSemana(room.records, now);
  const puesto = (tipo === 'hondo' ? anotarHondo : anotarTiempo)(room.records, p.owner, p.name || '', p.look || null, v);
  if (!puesto) return [];
  room.jefeSucio = true; // guarda el mundo (la bandera sirve para todo lo que no avisa a la plaza)
  const dato = tipo === 'hondo' ? {piso: v} : {ms: v}, out = [{to: 'self', msg: {t: 'recordCal', tipo, puesto, ...dato}}];
  if (puesto === 1) out.push({to: 'all', msg: {t: 'recordCal', tipo, nuevo: true, name: p.name || '', ...dato}});
  return out;
}
// ---------- grupos del calabozo ----------
const connDe = (room, owner) => { for (const [c, q] of room.players) if (q.owner === owner) return c; return null; };
// a cada miembro conectado, el grupo y su propio puesto
function avisoGrupo(room, g) {
  if (!g) return [];
  return g.m.map((x, i) => { const c = x && !x.fuera && connDe(room, x.owner); return c ? {to: 'conn', conn: c, msg: {t: 'grupo', g: pubGrupo(g), yo: i}} : null; }).filter(Boolean);
}
const listaMsg = (room) => ({to: 'all', msg: {t: 'grupos', list: listaGrupos(room)}});
// dejó la partida de grupo (murió, volvió o ganó): sale del grupo y los demás se enteran
function dejaGrupo(room, p) {
  if (!grupoDe(room, p.owner)) return [];
  const {g} = salirGrupo(room, p.owner); return [{to: 'self', msg: {t: 'grupo', g: null}}, ...avisoGrupo(room, g), listaMsg(room)]; // también a quien sale: si no, su pantalla lo sigue creyendo en el grupo
}
export function handle(room, connId, msg, now) {
  const p = room.players.get(connId);
  if (!p || !msg || typeof msg !== 'object') return [];
  const pre = tick(room, now);
  let vuelve = []; // quien vuelve de una mazmorra reaparece para los demás antes de lo que haga
  const done = (out) => { if (vuelve.length) out = [...vuelve, ...out]; return out.length ? [...pre, ...out] : pre.length ? pre : []; };
  const f = prof(room, p), bag = bagOf(room, p.owner);
  const mine = (uid) => (typeof uid === 'string' ? bag.get(uid) : undefined);
  const full = (k) => done([{to: 'self', msg: {t: 'full', k}}]);
  const casa = isCasa(p.map) ? room.casas.get(p.map.slice(5)) : null, duena = !!casa && casa.owner === p.owner;
  if (isCasa(p.map) ? !casa || !EN_CASA.has(msg.t) : SOLO_CASA.has(msg.t)) return done([]);
  // pausa: mientras el menú está abierto no recibe daño; cualquier otra acción la suelta (no sirve para pelear invencible)
  if (msg.t === 'pausa') { p.pausa = !!msg.on; if (!p.pausa) p.prot = Math.max(p.prot || 0, now + 600); return done([]); }
  if (p.pausa && msg.t !== 'tic') p.pausa = false;
  // abajo: mientras juega una mazmorra, su cuerpo queda en la entrada; nadie de afuera lo toca. Al moverse afuera, se suelta.
  // Para los demás se va (se deshace en luz) y al volver reaparece donde entró.
  if (msg.t === 'abajo') {
    const on = !!msg.on, antes = !!p.abajo; p.abajo = on;
    if (!on) p.prot = Math.max(p.prot || 0, now + 1500);
    if (on === antes) return done([]);
    return done([{to: 'mapOthers', map: p.map, msg: on ? {t: 'leave', id: p.id} : {t: 'join', p: pub(p, now)}}]);
  }
  if (p.abajo && (msg.t === 'move' || msg.t === 'hit' || msg.t === 'warp')) { p.abajo = false; if (msg.t !== 'warp') vuelve = [{to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p, now)}}]; }
  if (p.mont && BAJA_DE.has(msg.t)) { p.mont = null; vuelve.push(montMsg(p)); }
  switch (msg.t) {
    case 'move': {
      const x = Math.round(Number(msg.x)), y = Math.round(Number(msg.y));
      if (casa ? !pisable(room, casa, x, y) : !walkable(p.map, x, y)) return done([]);
      p.moves = p.moves.filter((t) => now - t < 1000);
      if (p.moves.length >= MOVES_PER_SEC) return done([]);
      p.moves.push(now);
      const ac = p.map === 'bosque' && p.owner ? acecho(room.bos, p, x, y, now) : null;
      const rui = p.map === JEFE.map && !p.ko && room.jefe?.zz ? pasos(room.jefe, p, x, y, now) : 0; let nid = [];
      if (p.cruje) { nid.push({to: 'map', map: p.map, msg: {t: 'nidC', x, y, k: p.cruje}}); p.cruje = 0; }
      p.x = x; p.y = y; p.sit = false; if (rui) nid.push(...hazRuido(room, p, rui, now));
      return done([{to: 'map', map: p.map, msg: {t: 'move', id: p.id, x, y}}, ...nid, ...(ac?.huye ? asusta(room, p, ac.huye, now) : ac?.sospecha ? [{to: 'self', msg: {t: 'ras', ...ac.sospecha}}] : [])]);
    }
    case 'say': {
      const text = cleanText(msg.text);
      if (!text || now - p.lastSay < SAY_GAP) return done([]);
      p.lastSay = now;
      const out = [{to: 'map', map: p.map, msg: {t: 'say', id: p.id, text}}];
      // Secreto: "chicken love you" hace pasar una estampida de gallinas.
      if (/chicken\s*love\s*you/i.test(text) && now - (room.stampede.get(p.map) || -Infinity) > 30000) {
        room.stampede.set(p.map, now);
        out.push({to: 'map', map: p.map, msg: {t: 'stampede', seed: Math.floor(Math.random() * 1e9)}});
      }
      return done(out);
    }
    case 'emote': {
      if (!EMOTES.includes(msg.e)) return done([]);
      if (msg.e === 'sentarse') p.sit = true;
      return done([{to: 'map', map: p.map, msg: {t: 'emote', id: p.id, e: msg.e}}]);
    }
    case 'warp': {
      const e = exitAt(p.map, p.x, p.y, 8);
      if (!e) return done([]);
      const old = p.map, robo = old === JEFE.map ? escapa(room, p, now) : [];
      Object.assign(p, {map: e.to, x: e.tx, y: e.ty, sit: false});
      return done([...evOut(room, p), {to: 'map', map: old, msg: {t: 'leave', id: p.id}}, {to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p, now)}}, hello(room, p, now), roster(room), ...robo]);
    }
    case 'take': {
      const id = String(msg.id || ''), it = room.items.get(id);
      if (!it || it.map !== p.map) return done([{to: 'self', msg: {t: 'gone', id, by: null}}]); // ya no existe: que desaparezca también en tu pantalla
      if (!near(it, p, it.k === 'moneda' ? IMAN : PICK_RANGE)) return done([]);
      if (it.k === 'moneda') { room.items.delete(it.id); const v = it.v || 5; f.coins += v; return done([{to: 'map', map: p.map, msg: {t: 'gone', id: it.id, by: p.id, v}}, meMsg(room, p), ...progreso(room, p, 'monedas', v, now)]); }
      if (!canAdd(room, p.owner, it.k, it.inst?.n || 1)) return full(it.k);
      const obj = it.inst || rollItem(it.k, {now, por: p.name, serials: room.serials});
      room.items.delete(it.id);
      if (obj) { if (it.inst) hist(obj, `recogido por ${p.name}`); addItem(room, p.owner, obj); }
      return done([{to: 'map', map: p.map, msg: {t: 'gone', id: it.id, by: p.id}}, meMsg(room, p)]);
    }
    case 'drop': {
      const it = mine(msg.uid), aviso = (txt) => done([{to: 'self', msg: {t: 'aviso', k: 'soltar', txt}}]);
      if (!it) return done([]);
      if (it.liga_a) return aviso('Está ligado a ti: no se puede soltar, pero sí desmontar.');
      if (itemsIn(room, p.map).length >= MAX_ITEMS_PER_MAP) return aviso('Aquí ya hay muchas cosas en el suelo. Prueba en otro lado o desmóntalo.');
      if (it.lugar !== 'mochila') { it.lugar = 'mochila'; room.dirty.add(it.uid); }
      const one = takeOne(room, p.owner, it.uid), solo = TEMPLATES[one.tpl].stack === 1;
      if (solo) hist(one, `soltado por ${p.name}`);
      const sp = spawnItem(room, p.map, one.tpl, p.x, p.y + 2);
      if (solo) { one.lugar = 'suelo'; room.items.get(sp.msg.it.id).inst = one; }
      const ch = refresh(room, p, now), out = [sp, meMsg(room, p)];
      if (ch) out.push(gearMsg(p), espMsg(room, p));
      return done(out);
    }
    case 'desmontar': { // lo deshaces y te dan su precio de venta en monedas (todo: el montón entero)
      const it = mine(msg.uid), tp = it && TEMPLATES[it.tpl];
      if (!it || !tp || it.lugar !== 'mochila' || tp.unico || !(tp.precio > 0) || slow(p, 'desmontar', 200, now)) return done([]);
      const hoy = today(now); if (!f.desm || f.desm.d !== hoy) f.desm = {d: hoy, c: 0};
      const puede = Math.floor((DESMONTAR_DIA - f.desm.c) / tp.precio);
      if (puede < 1) return done([{to: 'self', msg: {t: 'aviso', k: 'desmontar', txt: 'Por hoy ya desmontaste mucho. Mañana puedes seguir.'}}]);
      const n = Math.min(msg.todo ? it.n || 1 : 1, puede), monedas = n * tp.precio;
      for (let i = 0; i < n; i++) takeOne(room, p.owner, it.uid);
      f.coins += monedas; f.desm.c += monedas;
      return done([{to: 'self', msg: {t: 'desmontado', tpl: it.tpl, n, monedas}}, meMsg(room, p)]);
    }
    case 'equip': case 'unequip': {
      const it = mine(msg.uid);
      if (!it) return done([]);
      if (msg.t === 'equip' && !it.lugar.startsWith('equipo:') && nivelDe(prof(room, p).xp).nivel < reqNivel(it.tpl)) return done([{to: 'self', msg: {t: 'nivelReq', n: reqNivel(it.tpl)}}]);
      if (msg.t === 'unequip' ? !it.lugar.startsWith('equipo:') : !equip(room, p.owner, it.uid, String(msg.slot || ''))) return done([]);
      if (msg.t === 'unequip' && !unequip(room, p.owner, it.uid)) return full(it.tpl);
      const ch = refresh(room, p, now), out = [meMsg(room, p)];
      if (ch) out.push(gearMsg(p), espMsg(room, p));
      return done(out);
    }
    case 'hit': {
      // Ángulo libre (a, en radianes). Los clientes viejos mandan dir ±1.
      const a = msg.a !== undefined ? angulo(msg.a) : msg.dir === -1 ? Math.PI : msg.dir === 1 || msg.dir === undefined ? 0 : null;
      if (a === null) return done([]);
      const oye = p.map === 'bosque' && room.bos.l.find((c) => c.est === 'oculta' && Math.hypot(p.x - c.x, p.y - c.y) < 60); if (oye) pre.push(...asusta(room, p, oye, now)); // el ruido las espanta
      if (msg.h === 'pico' || msg.h === 'hacha') {
        if (!p.owner || slow(p, 'pica', esperaHerr(herrDe(prof(room, p))[msg.h]) - 60, now)) return done([]);
        p.sit = false; p.swingA = a; p.swingAt = now; return done(picar(room, p, a, msg.h, now));
      }
      const w0 = p.weapon && typeof p.weapon === 'object' ? p.weapon : null, w = msg.pu && w0?.fam === 'hacha' ? {...w0, fam: 'puño', manos: 1} : w0; // pu: con el hacha lanzada, a puños
      const fam = PEL.famArma(w), f = FAM[fam], st = statsOf(room, p.owner), cuerpo = !PEL.esDeLejos(fam), espera = PEL.esperaPelea(w, st);
      if (msg.cu && !cuerpo) return done(culatazo(room, p, a, fam, w, st, now));
      const prev = p.lastAct.hit, salida = cuerpo && !!msg.sa && haySalida(now, (p.rodarT ?? -1e9) - 60) && p.salidaT !== p.rodarT; // el golpe que sale del dash no espera al anterior
      const regreso = !!msg.rg && w0?.fam === 'hacha' && !w.manos && !salida && !slow(p, 'regreso', HACHA.espera * 0.8, now); // recién atrapada: sale al tiro y pega más
      if (salida) { p.salidaT = p.rodarT; p.lastAct.hit = now; p.rodar = 0; } else if (regreso) p.lastAct.hit = now; else if (now < (p.libreT || 0) || aDestiempo(p, espera, now)) return done([]);
      p.sit = false; p.swingA = a; p.swingAt = now; p.turno = (p.turno || 0) + 1;
      const hv = p.map === JEFE.map && p.owner ? huevoAl(room.nid, p, a, !cuerpo) : null; if (hv !== null) pre.push(...pegaHuevo(room, p, hv, now));
      if (!cuerpo) return done(disparar(room, p, a, fam, w, st, msg, prev, now));
      const seguido = prev !== undefined && now - prev < espera + 350, serie = PEL.serieDe(fam);
      p.serie = seguido ? ((p.serie || 0) + 1) % serie : 0; p.combo = f.combo ? p.serie : 0; const gracia = p.serie === serie - 1 && !salida, es = PEL.estiloDe(w);
      p.amparo = amparoHasta(p.amparo || 0, now, gracia ? 'gracia' : 'golpe', PEL.amparoExtra(fam, es));
      const relevo = usaRelevo(p, now); if (cierraCombo({gracia})) p.cierreT = now;
      const g = {por: p.id, map: p.map, a, fam, w, st, combo: p.combo, gracia, salida, ...(regreso ? {regreso} : {}), ...(relevo ? {relevo} : {}), turno: p.turno, x: p.x, y: p.y}, out = [];
      PEL.planGolpe(fam, es, g).forEach((paso, n) => { // cada arma pega en sus momentos; rodar corta lo que falta
        if (!paso.en) { out.push(...golpear(room, p, {...g, paso, n}, now)); return; }
        room.golpes.push({...g, paso, n, at: now + paso.en}); if (!n) out.push({to: 'map', map: p.map, msg: {t: 'prepara', id: p.id, a, ms: paso.en, fam, ...(gracia ? {g: 1} : {})}});
      });
      return done(out);
    }
    case 'mh': { // los golpes de una maniobra (los calcula quien la hace; aquí se revisan)
      if (isCasa(p.map) || !Array.isArray(msg.h) || slow(p, 'mh', 25, now)) return done([]);
      if (Number(msg.en) > 0 && p.weapon?.fam === 'baston') { p.energia = Math.max(0, energiaNow(room, p, now) - Math.min(40, Number(msg.en))); p.energiaT = now; } // el rayo sostenido gasta energía
      return done(manoLargo(room, p, msg.h, now));
    }
    case 'ml': { // lleva a uno en una maniobra: dónde va
      if (!Array.isArray(msg.l) || isCasa(p.map)) return done([]);
      for (const it of msg.l.slice(0, 4)) {
        const m = Array.isArray(it) ? room.sombras.get(it[0]) : null, x = Number(it?.[1]), y = Number(it?.[2]);
        if (!m || m.map !== p.map || !Number.isFinite(x + y) || Math.hypot(x - p.x, y - p.y) > PEL.MANO.lejos || SOMBRAS[m.k].cri || m.elite || PEL.pesado(SOMBRAS[m.k].hp) || (m.preso > now && m.presoDe !== p.id)) continue;
        if (walkable(m.map, x, y) && !m.noPisa?.(x, y)) { m.x = x; m.y = y; }
        m.preso = it[3] ? 0 : now + 260; m.presoDe = p.id; m.prep = 0; m.duerme = 0; m.sigue = p.id;
      }
      return done([]);
    }
    case 'mv': { // qué maniobra hace: los demás la ven. La guardia y los saltos valen también aquí
      const l = (Array.isArray(msg.e) ? msg.e : [msg.e]).slice(0, 4).filter((e) => e && typeof e === 'object'); if (slow(p, 'mv', 25, now) || JSON.stringify(l).length > 700) return done([]);
      const am = Number(msg.am); if (am > 0 && now - (p.manT ?? -1e9) > 1500) { p.manT = now; p.manAm = now + 1000; }
      if (am > 0 && now < (p.manAm || 0)) p.amparo = Math.max(p.amparo || 0, now + Math.min(700, am));
      if (!l.length) return done([]);
      if (l.some((e) => e.k === 'mn' && e.m === 'guardia') && p.weapon?.fam === 'espada' && now - (p.lastAct.guardia ?? -1e9) >= (p.guardio ? PEL.GUARDIA.premio : PEL.GUARDIA.cada)) { p.lastAct.guardia = now; p.guardio = 0; p.guardia = now + PEL.GUARDIA.ms; }
      if (l.some((e) => e.k === 'mn')) p.sit = false;
      return done([{to: 'mapOthers', map: p.map, msg: {t: 'mv', id: p.id, e: l}}]);
    }
    case 'calabozo': { // abre o retoma la partida del descenso o la de la Guarida larga (una de cada por jugador; sobreviven a reconexiones)
      if (!msg.seguir && !msg.nuevo && slow(p, 'calabozo', 1500, now)) return done([]); // seguir y nuevo responden a un menú: van siempre
      const gu = msg.maz === 'guarida', slot = gu ? 'calGu' : 'calRun', marca = gu ? {gu: 1} : {};
      let run = f[slot] = (gu ? limpiarGu : limpiarRun)(f[slot]), antes = [];
      if (run?.cobrado && esFinal(run.cobrado.etapa)) { antes = cerrarRun(room, p, f, run, run.guardado.armas[0], now, slot); run = null; } // ganó y cerró antes de elegir arma
      if (run && !msg.seguir && !msg.nuevo) return done([...antes, {to: 'self', msg: {t: 'calabozoGuardada', etapa: run.etapa, ...marca}}]);
      if (run && msg.seguir) { // el tramo abandonado igual cuenta
        run.jugadoMs += Math.max(0, run.ultimoT - run.tramoT0);
        // la Guarida sigue en su última fogata (el piso donde iba); el descenso vuelve al inicio de su etapa
        Object.assign(run, {...(gu ? {} : {piso: run.etapa * PISOS_ETAPA + 1}), tramoT0: now, pisoT0: now, ultimoT: now, cobrado: null});
      } else run = f[slot] = conViandas(f, gu ? {...nuevaRun(now, armaTraida(room, p.owner), 'guarida'), caidas: 0} : conVueltas(f, nuevaRun(now, armaTraida(room, p.owner), ETAPAS.includes(msg.maz) ? msg.maz : null)));
      return done([...antes, {to: 'self', msg: {...runMsg(run), ...marca, tumbas: tumbasPara(room.tumbas, p.owner, now)}}, meMsg(room, p)]); // el 'me' hace que se guarde el perfil
    }
    case 'grupo': {
      if (slow(p, 'grupo', 300, now)) return done([]);
      limpiarGrupos(room, now);
      const quien = {owner: p.owner, name: p.name, look: p.look};
      if (msg.a === 'crear' || msg.a === 'unir') {
        const r = msg.a === 'crear' ? crearGrupo(room, quien, now) : unirGrupo(room, quien, msg.id);
        if (r.err) return done([{to: 'self', msg: {t: 'grupoNo', err: r.err}}]);
        return done([...avisoGrupo(room, r.g), listaMsg(room)]);
      }
      if (msg.a === 'salir') { if (!grupoDe(room, p.owner)) return done([]); const {g} = salirGrupo(room, p.owner); return done([{to: 'self', msg: {t: 'grupo', g: null}}, ...avisoGrupo(room, g), listaMsg(room)]); }
      if (msg.a === 'bajar') { // todos bajan con la misma semilla; cada uno con su partida (en otro espacio: la guardada no se toca)
        const r = bajarGrupo(room, p.owner, Math.floor(Math.random() * 2 ** 31));
        if (r.err) return done([]);
        const runs = [], van = jefesDe(f, r.g.seed); // manda la cuenta de quien abrió el grupo: todos ven al mismo jefe
        for (const x of r.g.m) {
          const c = x && connDe(room, x.owner), f2 = c && room.profiles.get(x.owner);
          if (!f2) continue;
          f2.calRunG = conViandas(f2, {...nuevaRun(now, armaTraida(room, x.owner)), seedBase: r.g.seed, ...van});
          runs.push({to: 'conn', conn: c, msg: {...runMsg(f2.calRunG), g: 1, tumbas: tumbasPara(room.tumbas, room.players.get(c)?.owner, now)}}, meMsg(room, room.players.get(c), 'conn'));
        }
        return done([...avisoGrupo(room, r.g), ...runs, listaMsg(room)]);
      }
      if (msg.a === 'lista') return done([{to: 'self', msg: {t: 'grupos', list: listaGrupos(room)}}]);
      return done([]);
    }
    case 'g': { // reenvío dentro del grupo (posiciones, monstruos, golpes); el servidor no calcula la pelea
      const g = grupoDe(room, p.owner);
      if (!g?.jugando || !msg.d || typeof msg.d !== 'object' || Array.isArray(msg.d)) return done([]);
      if (now - (p.gT || 0) > 1000) { p.gT = now; p.gN = 0; }
      if (++p.gN > 150) return done([]); // van ~30 por segundo, pero tras un tirón de la red llegan todos juntos: botar uno dejaba a alguien en otra sala
      const de = puestoDe(g, p.owner), para = Number.isInteger(msg.a) ? msg.a : undefined;
      return done(destinos(g, p.owner, para).map((o) => connDe(room, o)).filter(Boolean).map((c) => ({to: 'conn', conn: c, msg: {t: 'g', de, d: msg.d}})));
    }
    case 'calabozoPiso': { // terminó el piso msg.piso y cruzó su portal; si un aviso se perdió, este pone al día
      const run = f[lugarRun(msg)];
      if (!run || msg.id !== run.id || !Number.isInteger(msg.piso)) return done([]);
      const ack = () => ({to: 'self', msg: {t: 'calabozoPiso', piso: run.piso}});
      if (msg.piso < run.piso || msg.piso % PISOS_ETAPA === 0 || etapaDe(msg.piso).etapa !== run.etapa || now - run.pisoT0 < minTramo(run.seedBase, run.piso, msg.piso)) return done([ack()]);
      run.piso = msg.piso + 1; run.pisoT0 = run.ultimoT = now; run.cobrado = null;
      // la Guarida larga guarda en la fogata del piso nuevo las armas y bendiciones con que llegas (y la vida llena)
      if (msg.gu) run.guardado = {armas: armasOk(msg.armas, (id) => armasPosibles(run.seedBase, msg.piso).has(id) || id === run.traida), bend: bendOk(msg.bend), hp: null};
      return done([ack(), ...recordRun(room, p, run, 'hondo', run.piso, now), meMsg(room, p)]);
    }
    case 'calabozoJunta': { // lo que soltaron los monstruos del piso msg.piso, para el fogón: llega el total, se suma solo lo nuevo
      if (!Number.isInteger(msg.piso) || msg.piso < 1) return done([]);
      const run = f[lugarRun(msg)], eco = {to: 'self', msg: {t: 'calabozoJunta', piso: msg.piso, n: Object.values(msg.l || {}).reduce((a, n) => a + (+n || 0), 0)}}; // siempre contesta: así el teléfono deja de reintentar
      if (!run || msg.id !== run.id || msg.piso > run.piso + 1 || msg.piso < run.piso - PISOS_ETAPA) return done([eco]);
      const n = juntar(f.fog, run.jun ||= {}, msg.piso, msg.l, msg.piso % PISOS_ETAPA === 0); run.jun = limpiarJunta(run.jun);
      return done([eco, ...(Object.keys(n).length ? [meMsg(room, p)] : [])]);
    }
    case 'fogon': { // el fogón de Huesitos: cocinar, comerse lo servido (va a la próxima bajada) o dejárselo a él
      if (!cercaFogon(p) || p.ko || !p.owner || slow(p, 'fogon', 250, now)) return done([]);
      if (msg.a === 'cocina') { const r = cocinar(f.fog, msg.l, !!msg.g); return done(r ? [{to: 'self', msg: {t: 'fogon', a: 'sale', ...r, g: f.fog.sv.g || 0}}, {to: 'mapOthers', map: p.map, msg: {t: 'fogon', a: 'humo', raro: r.raro ? 1 : 0}}, meMsg(room, p)] : [{to: 'self', msg: {t: 'fogon', a: 'no'}}, meMsg(room, p)]); }
      if (!f.fog.sv) return done([]);
      if (msg.a === 'come') { f.fog.pl = f.fog.sv; f.fog.sv = null; return done([{to: 'self', msg: {t: 'fogon', a: 'come', k: f.fog.pl.k}}, meMsg(room, p)]); }
      if (msg.a === 'deja') { f.fog.sv = null; return done([{to: 'self', msg: {t: 'fogon', a: 'deja'}}, meMsg(room, p)]); }
      return done([]);
    }
    case 'calabozoRescate': { // abrió la jaula del piso msg.piso; siempre responde, para que el teléfono deje de reintentar
      const run = f[lugarRun(msg)], v = Number.isInteger(msg.piso) ? presoDe(msg.piso) : null, eco = (ok, nuevo) => ({to: 'self', msg: {t: 'calabozoRescate', piso: msg.piso, ok, nuevo}});
      if (!run || msg.id !== run.id || !v) return done([]);
      if (f.vec.includes(v.id)) return done([eco(true, false)]);
      // el piso donde va, uno que ya pasó, o el siguiente si el aviso del portal se perdió: con el tiempo de recorrerlo
      const llego = msg.piso <= run.piso || etapaDe(msg.piso).etapa === run.etapa, falta = msg.piso < run.piso ? 0 : MIN_SALA + (msg.piso > run.piso ? minTramo(run.seedBase, run.piso, msg.piso - 1) : 0);
      if (!llego || msg.piso < (run.desde || 1) || now - run.pisoT0 < falta) return done([eco(false, false)]);
      f.vec = limpiarVecinos([...f.vec, v.id]);
      return done([eco(true, true), meMsg(room, p)]);
    }
    case 'puesto': { // comprar en el puesto de un vecino rescatado
      const v = perdido(msg.v), no = (txt) => done([{to: 'self', msg: {t: 'aviso', k: 'puesto', txt}}]);
      if (!v || !f.vec.includes(v.id) || p.map !== 'plaza' || Math.hypot(p.x - v.x, p.y - PUESTO_Y - 10) > 60 || slow(p, 'puesto', 350, now)) return done([]);
      const cobra = (tpls, n) => { // junta n entre todas las que acepta; si no alcanza no toca nada
        const l = [...bagOf(room, p.owner).values()].filter((x) => tpls.includes(x.tpl) && x.lugar === 'mochila');
        if (l.reduce((a, x) => a + x.n, 0) < n) return false;
        for (let i = 0; i < n; i++) takeOne(room, p.owner, l.find((x) => bagOf(room, p.owner).has(x.uid)).uid);
        return true;
      };
      const entrega = (tpl, n) => { for (let i = 0; i < n; i++) { const it = rollItem(tpl, {now, por: p.name, serials: room.serials}); if (it) addItem(room, p.owner, it); } };
      if (v.id === 'chatarra') {
        const c = CAMBIOS[msg.i]; if (!c) return done([]);
        if (!canAdd(room, p.owner, c[2])) return full(c[2]);
        if (!cobra([c[0]], c[1])) return no('Te faltan materiales.');
        entrega(c[2], c[3]);
      } else if (v.id === 'llaves') {
        const k = premiosCofre(p.owner, f.cofG || 0)[msg.i]; if (!k) return done([]);
        if (!canAdd(room, p.owner, k)) return full(k);
        if (!cobra(...v.pide)) return no('Trae una llave de bronce o un cofre viejo.');
        entrega(k, 1); f.cofG = (f.cofG || 0) + 1;
      } else {
        if (f.vian.includes(v.id)) return no('Ya lo llevas contigo.');
        if (!cobra(...v.pide)) return no('Todavía no te alcanza.');
        f.vian = limpiarViandas([...f.vian, v.id]);
      }
      return done([{to: 'self', msg: {t: 'puestoOk', v: v.id}}, meMsg(room, p)]);
    }
    case 'calabozoEtapa': { // jefe: sin seguir/arma cobra y guarda; con seguir actualiza lo guardado; con arma vuelve a la plaza
      const slot = lugarRun(msg), run = f[slot];
      if (!run || msg.id !== run.id) return done([]);
      let rec = [], suelta = null;
      if (!run.cobrado) { rec = cobrarJefeEtapa(room, p, f, run, msg, now); if (!rec) return done([]); const m = etapaDe(run.cobrado.piso).maz; suelta = soltarTrofeo(room, p, f, m, now, tocaOtro(run, m) ? 3 : run.vj?.[m]); }
      else if (msg.seguir === undefined && msg.arma === undefined) return done([{to: 'self', msg: {t: 'calabozoPremio', ...run.cobrado.pago, etapa: run.cobrado.etapa, sigue: true, ...(run.dem > 0 ? {dem: 1} : {})}}]); // repetido: mismo premio, sin pagar
      const {etapa, pago} = run.cobrado;
      if (msg.seguir === true && !esFinal(etapa)) {
        if (msg.armas !== undefined) { const ok = armasPosibles(run.seedBase, run.cobrado.piso, true); run.guardado = {armas: armasOk(msg.armas, (id) => ok.has(id) || id === run.traida), bend: bendOk(msg.bend), hp: hpOk(msg.hp)}; }
        return done([{to: 'self', msg: {t: 'calabozoPremio', ...pago, etapa, sigue: true}}, meMsg(room, p), ...rec]);
      }
      if (msg.seguir === undefined && msg.arma === undefined) return done([{to: 'self', msg: {t: 'calabozoPremio', ...pago, etapa, sigue: true, ...(suelta ? {suelta} : {}), ...(run.dem > 0 ? {dem: 1} : {})}}, meMsg(room, p), ...rec]);
      return done([...cerrarRun(room, p, f, run, msg.arma, now, slot), ...rec, ...(msg.g ? dejaGrupo(room, p) : [])]);
    }
    case 'calabozoDemonio': { // cayó El Hambre: el final de verdad. La primera vez abre la segunda vuelta
      const run = f[lugarRun(msg)], di = (o) => ({to: 'self', msg: {t: 'calabozoDemonio', ...o}});
      if (!run || msg.id !== run.id || !run.dem) return done([di({ok: false})]);
      if (run.dem < 0) return done([di({ok: true})]); // aviso repetido
      if (now - run.dem < MIN_DEMONIO) return done([di({ok: false})]);
      const abre = !vueltaAbierta(f.jef); anotarVencido(f.jef ||= {}, 'infierno', 2); run.dem = -1; const suelta = soltarTrofeo(room, p, f, 'infierno', now, 3);
      return done([di({ok: true, ...(abre ? {abre: 1} : {}), ...(suelta ? {suelta} : {})}), meMsg(room, p)]);
    }
    case 'calabozoFin': { // murió: se pagan los pisos limpiados de la etapa en curso y la partida se pierde
      const slot = lugarRun(msg), run = f[slot], sale = msg.g ? dejaGrupo : () => [];
      if (!run || msg.id !== run.id) return done([]);
      if (run.cobrado) return done([...cerrarRun(room, p, f, run, run.dem ? msg.arma ?? null : null, now, slot), ...sale(room, p)]); // ya cobró al jefe: no se paga de nuevo (si cayó contra el demonio, se queda con su arma)
      const {etapa, maz} = etapaDe(run.piso), pago = pagarTramo(room, p, f, maz, run.piso - (etapa * PISOS_ETAPA + 1), false, now);
      f[slot] = null; if (msg.tu) { room.tumbas = anotarTumba(room.tumbas, p.owner, p.name, run.piso, msg.tu, now); room.jefeSucio = true; } // donde cayó queda su tumba
      return done([{to: 'self', msg: {t: 'calabozoPremio', ...pago, etapa, sigue: false, muerto: true}}, meMsg(room, p), ...recordRun(room, p, run, 'hondo', run.piso, now), ...sale(room, p)]);
    }
    case 'calabozoCaida': { // la Guarida larga: el teléfono avisa la caída número n (repetirla no suma; la cuarta cierra la vuelta con calabozoFin)
      const run = f[lugarRun(msg)];
      if (!run || msg.id !== run.id || !Number.isInteger(msg.n) || slow(p, 'caida', 1000, now)) return done([]);
      if (msg.n >= 1 && msg.n <= CAIDAS_MAX) run.caidas = Math.max(run.caidas || 0, msg.n);
      return done([{to: 'self', msg: {t: 'calabozoCaida', caidas: run.caidas || 0}}, meMsg(room, p)]);
    }
    case 'forjar': { // el herrero sube un arma +1 (en la mochila o en la mano)
      if (slow(p, 'forjar', 300, now)) return done([]);
      const it = bagOf(room, p.owner).get(String(msg.uid || '')), t = it && TEMPLATES[it.tpl];
      if (!t || t.slot !== 'arma' || t.unico) return done([]);
      const c = costoForja(t.q, it.fo || 0), no = (k, txt) => done([{to: 'self', msg: {t: 'aviso', k, txt}}]);
      if (!c) return no('max', 'Ya está forjada al máximo.');
      if (f.coins < c.monedas) return no('falta', 'Te faltan monedas.');
      if ((f.cristales || 0) < c.cristales) return no('cristales', 'Te faltan cristales de forja.');
      f.coins -= c.monedas; f.cristales = (f.cristales || 0) - c.cristales;
      it.fo = (it.fo || 0) + 1; hist(it, `Forjada a +${it.fo}`); (room.dirty ||= new Set()).add(it.uid);
      const out = [{to: 'self', msg: {t: 'forjado', it: pubInst(it)}}, meMsg(room, p)];
      if (it.lugar === 'equipo:arma' && refresh(room, p, now)) out.push(gearMsg(p), espMsg(room, p));
      return done(out);
    }
    case 'templar': { // el herrero sube una pieza de armadura de mineral: tosca → templada → maestra
      if (slow(p, 'templar', 300, now)) return done([]);
      const it = bagOf(room, p.owner).get(String(msg.uid || '')), c = it && costoTemple(it), no = (k, txt) => done([{to: 'self', msg: {t: 'aviso', k, txt}}]);
      if (!it || !TEMPLATES[it.tpl]?.arm) return done([]);
      if (!c) return no('max', 'Ya es maestra.');
      const items = [...bagOf(room, p.owner).values()], mats = Object.entries(c).filter(([k]) => k !== 'monedas');
      if (mats.some(([k, n]) => cuantoHay(items, k) < n)) return no('material', 'Te falta mineral.');
      if (f.coins < c.monedas) return no('falta', 'Te faltan monedas.');
      for (const [k, n] of mats) for (let i = 0; i < n; i++) { const x = [...bagOf(room, p.owner).values()].find((o) => o.tpl === k && o.lugar === 'mochila'); if (x) takeOne(room, p.owner, x.uid); }
      f.coins -= c.monedas; templar(it); hist(it, `Templada a ${NIVELES[it.nv]}`); (room.dirty ||= new Set()).add(it.uid);
      const out = [{to: 'self', msg: {t: 'templado', it: pubInst(it)}}, meMsg(room, p)];
      if (it.lugar.startsWith('equipo:') && refresh(room, p, now)) out.push(gearMsg(p));
      return done(out);
    }
    case 'herr': { // Bruni forja el pico o el hacha del nivel siguiente con lo que se picó y taló (como en Terraria)
      if (slow(p, 'herr', 400, now)) return done([]);
      const bag = bagOf(room, p.owner), tipo = msg.tipo === 'hacha' ? 'hacha' : 'pico';
      const cal = msg.cal === 1 || msg.cal === 2 ? msg.cal : 0, r = siguienteHerr(f, tipo, (k) => cuantoHay([...bag.values()], k));
      if (r.no) return done([{to: 'self', msg: {t: 'aviso', k: 'material', txt: r.no}}]);
      if (Number.isInteger(msg.nivel) && msg.nivel !== r.nivel) return done([{to: 'self', msg: {t: 'aviso', k: 'material', txt: 'Bruni revisó tu herramienta. Mira de nuevo cuál sigue.'}}, meMsg(room, p)]); // la pantalla estaba atrasada: no se gasta nada
      Object.entries(r.receta).forEach(([k, n], j) => { for (let i = j ? 0 : SOBRA_HERR[cal]; i < n; i++) { const x = [...bag.values()].find((o) => o.tpl === k && o.lugar === 'mochila'); if (x) takeOne(room, p.owner, x.uid); } });
      f[tipo === 'pico' ? 'picos' : 'hachas'] = r.nivel;
      return done([{to: 'self', msg: {t: 'herrNueva', tipo, nivel: r.nivel, cal}}, meMsg(room, p)]);
    }
    case 'fabricar': { // el taller del herrero: madera y mineral de las Tierras, más monedas, dan un objeto del catálogo
      if (slow(p, 'fabricar', 400, now)) return done([]);
      const r = RECETAS.find((x) => x.tpl === msg.tpl), no = (k, txt) => done([{to: 'self', msg: {t: 'aviso', k, txt}}]);
      if (!r || !TEMPLATES[r.tpl]) return done([]);
      const bag = bagOf(room, p.owner), items = [...bag.values()];
      if (MATERIALES.some(([k, tpl]) => cuantoHay(items, tpl) < r[k])) return no('material', 'Te falta material.');
      if (f.coins < r.monedas) return no('falta', 'Te faltan monedas.');
      if (!canAdd(room, p.owner, r.tpl)) return full(r.tpl);
      const it = rollItem(r.tpl, {now, por: p.name, serials: room.serials, cal: msg.cal});
      if (!it) return done([]);
      for (const [k, mat] of MATERIALES) for (let i = 0; i < r[k]; i++) { const x = [...bag.values()].find((o) => o.tpl === mat && o.lugar === 'mochila'); if (x) takeOne(room, p.owner, x.uid); }
      f.coins -= r.monedas; hist(it, it.cal === 2 ? 'Colado raro en el taller del herrero' : it.cal === 1 ? 'Colado excelente en el taller del herrero' : 'Hecha en el taller del herrero');
      if (!addItem(room, p.owner, it)) return done([meMsg(room, p)]);
      return done([{to: 'self', msg: {t: 'fabricado', it: pubInst(it)}}, meMsg(room, p)]);
    }
    case 'remache': { // el taller de Remache (oeste de Las Afueras): el trato de las tres hojas y lo que imprime después
      const tr = f.remache = tratoOk(f.remache), a = String(msg.a || ''), bag = bagOf(room, p.owner);
      // el cristal callado no va a la mochila: se cuenta con los cristales de forja
      const tiene = () => { const items = [...bag.values()]; return Object.fromEntries(MATS_REMACHE.map((k) => [k, k === 'cristal' ? f.cristales || 0 : cuantoHay(items, k)])); };
      const yo = (m) => ({to: 'self', msg: {t: 'remache', e: tr.e, h: [...tr.h], tiene: tiene(), coins: f.coins, ...m}});
      const gastar = (pide) => { for (const [k, n] of Object.entries(pide)) if (k === 'cristal') f.cristales = (f.cristales || 0) - n; else for (let i = 0; i < n; i++) { const x = [...bag.values()].find((o) => o.tpl === k && o.lugar === 'mochila'); if (x) takeOne(room, p.owner, x.uid); } };
      const cerca = p.map === 'tierras' && cercaDeRemache(p.x, p.y, 44);
      if (a === 'estado') return done([yo({a: 'estado'})]);
      if (slow(p, 'remache', 250, now)) return done([]);
      if (a === 'hablar') return done([yo({a: 'hablar'})]);
      if (a === 'aceptar') { if (!cerca || tr.e !== 'nada') return done([yo({a: 'estado'})]); tr.e = 'trato'; return done([yo({a: 'aceptado'})]); }
      if (a === 'hoja') { // recoger una hoja del plano: hay que estar encima y tener el trato
        const h = HOJAS.find((o) => o.id === msg.id);
        if (!h || tr.e !== 'trato' || tr.h.includes(h.id) || p.map !== 'tierras' || !hojaCerca(p.x, p.y, h)) return done([yo({a: 'estado'})]);
        tr.h.push(h.id); return done([yo({a: 'hoja', id: h.id})]);
      }
      if (a === 'entregar') { // las tres hojas y el material: imprime el Prototipo R-1 y te lo regala
        if (!cerca || tr.e !== 'trato') return done([yo({a: 'estado'})]);
        const fl = tr.h.length < HOJAS.length ? `${HOJAS.length - tr.h.length} hoja${HOJAS.length - tr.h.length > 1 ? 's' : ''} del plano` : falta(ENTREGA, tiene());
        if (fl) return done([yo({a: 'falta', f: fl})]);
        if (!canAdd(room, p.owner, PREMIO)) return full(PREMIO);
        const it = rollItem(PREMIO, {now, por: 'Remache', serials: room.serials}); if (!it) return done([]);
        gastar(ENTREGA); tr.e = 'listo'; hist(it, 'Impreso por Remache, de regalo, por traerle su plano');
        if (!addItem(room, p.owner, it)) return done([meMsg(room, p)]);
        return done([yo({a: 'entregado', it: pubInst(it)}), meMsg(room, p)]);
      }
      if (a === 'imprimir') { // después del trato: con material y monedas imprime cualquiera de su lista
        const r = RECETAS_REMACHE.find((x) => x.tpl === msg.tpl);
        if (!cerca || tr.e !== 'listo' || !r || !TEMPLATES[r.tpl]) return done([yo({a: 'estado'})]);
        const fl = falta(r.pide, tiene()) || (f.coins < r.monedas ? `${r.monedas - f.coins} monedas` : '');
        if (fl) return done([yo({a: 'falta', f: fl, tpl: r.tpl})]);
        if (!canAdd(room, p.owner, r.tpl)) return full(r.tpl);
        const it = rollItem(r.tpl, {now, por: 'Remache', serials: room.serials}); if (!it) return done([]);
        gastar(r.pide); f.coins -= r.monedas; hist(it, 'Impresa en el taller de Remache');
        if (!addItem(room, p.owner, it)) return done([meMsg(room, p)]);
        return done([yo({a: 'impreso', it: pubInst(it)}), meMsg(room, p)]);
      }
      return done([]);
    }
    case 'pesca': { // el Estanque de los espíritus (Fragua del Portón): lanzar, atrapar o soltar, el álbum y las cañas
      const pe = (f.pesca ||= limpiarPesca(null)), a = String(msg.a || ''), aqui = p.map === 'fragua' && Math.hypot(p.x - MUELLE.x, p.y - MUELLE.y) <= MUELLE.r;
      const yo = (m) => ({to: 'self', msg: {t: 'pesca', ...m}});
      if (a === 'album') return done([yo({a: 'album', ...albumPub(pe), hoy: pe.dia?.d === today(now) ? pe.dia.m : 0})]);
      if (a === 'cana') {
        if (slow(p, 'cana', 300, now)) return done([]);
        const r = comprarCana(pe, String(msg.k || ''), f.coins);
        if (r.no) return done([{to: 'self', msg: {t: 'aviso', k: 'falta', txt: r.no}}]);
        f.coins -= r.gasto;
        return done([yo({a: 'cana', ...albumPub(pe)}), meMsg(room, p)]);
      }
      if (a === 'lanzar') { // el servidor elige quién pica (según la hora, el clima, la luna, la caña y qué tan lejos cayó)
        if (!aqui || slow(p, 'pesca', 500, now)) return done([yo({a: 'nada'})]);
        const t = p.pesca = lanzarPesca(pe, msg.fuerza, now);
        return done([yo({a: 'lanzado', cebo: t.cebo ? pe.cebo + 1 : undefined, espera: t.espera, dif: t.dif, r: ESPIRITU[t.k].r, garra: t.garra}), {to: 'mapOthers', map: p.map, msg: {t: 'pescaVe', id: p.id, b: boyaDe(msg.fuerza, msg.dir), c: pe.cana}}]); // los demás ven la caña (cuál es) y la boya
      }
      if (a === 'atrapar') { // se gana solo si pasó el tiempo de la espera y del juego (no se puede atrapar antes de que pique)
        const t = p.pesca; p.pesca = null;
        if (!t || !aqui || now < t.at + t.espera + JUEGO_MIN || now > t.at + PESCA_VENCE) return done([yo({a: 'escapo', k: t?.k || ''}), ...(t ? [{to: 'mapOthers', map: p.map, msg: {t: 'pescaVe', id: p.id, b: null}}] : [])]);
        const c = atraparPesca(pe, t, today(now));
        return done([yo({a: 'captura', ...c, ...albumPub(pe)}), {to: 'mapOthers', map: p.map, msg: {t: 'pescaVe', id: p.id, b: null, k: c.k, v: c.v, kg: c.kg, tam: c.tam}}]);
      }
      if (a === 'sostener' || a === 'devolver') { // en alto (los demás lo ven) o de vuelta al agua
        if (slow(p, 'mano', 200, now)) return done([]);
        const id = msg.id == null ? null : Number(msg.id);
        const ok = a === 'sostener' ? sostenerPesca(pe, id) : devolverPesca(pe, id); if (!ok) return done([]);
        const antes = p.mano; p.mano = manoPub(pe);
        return done([yo({a: 'cesta', ...albumPub(pe)}), ...(JSON.stringify(antes) !== JSON.stringify(p.mano) ? [{to: 'map', map: p.map, msg: {t: 'mano', id: p.id, mano: p.mano}}] : [])]);
      }
      if (a === 'vender') { // a la pescadera, en su puesto
        if (slow(p, 'vender', 400, now)) return done([]);
        if (p.map !== 'fragua' || Math.hypot(p.x - PESCADERA.x, p.y - PESCADERA.y) > PESCADERA.r + 6) return done([yo({a: 'lejos'})]);
        const ids = msg.todo ? 'todo' : (Array.isArray(msg.ids) ? msg.ids.map(Number).filter(Number.isInteger).slice(0, 30) : []);
        const r = venderPesca(pe, ids, today(now)); f.coins += r.monedas;
        const antes = p.mano; p.mano = manoPub(pe);
        return done([yo({a: 'vendido', ...r, ...albumPub(pe), hoy: pe.dia.m}), meMsg(room, p), ...(JSON.stringify(antes) !== JSON.stringify(p.mano) ? [{to: 'map', map: p.map, msg: {t: 'mano', id: p.id, mano: p.mano}}] : [])]);
      }
      if (a === 'tasar') { // La del velo lo vuelve a pesar: cobra y tira de nuevo el peso y la variante
        if (slow(p, 'tasar', 700, now)) return done([]);
        if (p.map !== 'fragua' || Math.hypot(p.x - PESCADERA.x, p.y - PESCADERA.y) > PESCADERA.r + 6) return done([yo({a: 'lejos'})]);
        const r = tasarPesca(pe, Number(msg.id), f.coins, now);
        if (r.no) return done([{to: 'self', msg: {t: 'aviso', k: 'falta', txt: r.no}}]);
        f.coins -= r.costo;
        const antes = p.mano; p.mano = manoPub(pe);
        return done([yo({a: 'tasado', ...r, ...albumPub(pe)}), meMsg(room, p), ...(JSON.stringify(antes) !== JSON.stringify(p.mano) ? [{to: 'map', map: p.map, msg: {t: 'mano', id: p.id, mano: p.mano}}] : [])]);
      }
      if (a === 'tira') { // picó: los demás ven el tirón y cómo se dobla la caña
        if (!p.pesca || slow(p, 'pescaTira', 800, now)) return done([]);
        return done([{to: 'mapOthers', map: p.map, msg: {t: 'pescaVe', id: p.id, tira: 1}}]);
      }
      if (a === 'soltar') { const t = p.pesca; p.pesca = null; return done([yo({a: 'escapo', k: t?.k || ''}), ...(t ? [{to: 'mapOthers', map: p.map, msg: {t: 'pescaVe', id: p.id, b: null}}] : [])]); }
      return done([]);
    }
    case 'armeria': return done([{to: 'self', msg: {t: 'armeria', day: today(now), armas: armasDelDia(today(now)).map((tpl) => ({tpl, precio: precioArma(tpl)}))}}]);
    case 'comprarArma': {
      if (slow(p, 'comprarArma', 400, now)) return done([]);
      const tpl = String(msg.tpl || ''), no = (k, txt) => done([{to: 'self', msg: {t: 'aviso', k, txt}}]);
      if (!armasDelDia(today(now)).includes(tpl)) return no('no', 'Esa arma no está hoy en la armería.');
      if (f.coins < precioArma(tpl)) return no('falta', 'Te faltan monedas.');
      if (!canAdd(room, p.owner, tpl)) return full(tpl);
      const it = rollItem(tpl, {now, por: p.name, serials: room.serials});
      if (!it || !addItem(room, p.owner, it)) return done([]);
      f.coins -= precioArma(tpl);
      return done([{to: 'self', msg: {t: 'armaComprada', it: pubInst(it)}}, meMsg(room, p)]);
    }
    case 'cambiar': {
      if (slow(p, 'cambiar', 250, now) || !cambiarArmas(room, p.owner)) return done([]);
      const falta = (p.lastAct.hit ?? -1e9) + PEL.esperaPelea(p.weapon, statsOf(room, p.owner)); refresh(room, p, now); p.serie = -1; p.serieP = 0; p.guardia = 0;
      if (now - (p.cierreT ?? -1e9) <= RELEVO.desde + 60) { p.cierreT = -1e9; p.relevoHasta = now + RELEVO.dura + 100; delete p.lastAct.hit; p.libreT = 0; } else p.libreT = falta - 90; // cambiar no te ahorra lo que le faltaba a la otra, salvo en un relevo
      return done([meMsg(room, p), gearMsg(p), espMsg(room, p)]);
    }
    case 'tic': return done(slow(p, 'tic', 80, now) ? [] : []);
    case 'secretoT': return done(slow(p, 'secretoT', 600, now) ? [] : secreto(room, p, String(msg.id || ''), now));
    case 'cofreT': return done(slow(p, 'cofreT', 400, now) ? [] : cofreEscondido(room, p, Number(msg.i), now));
    case 'santuario': return done(slow(p, 'santuario', 500, now) ? [] : santuario(room, p, Number(msg.i), now));
    case 'obelisco': return done(slow(p, 'obelisco', 500, now) ? [] : obelisco(room, p, Number(msg.i), now));
    case 'viaje': return done(slow(p, 'viaje', 500, now) ? [] : viaje(room, p, Number(msg.i), now));
    case 'especial': {
      const a = angulo(msg.a);
      if (msg.dev && p.espDev && now - p.espDev < 6000) { p.espDev = 0; p.esp = espMax(p); return done([espMsg(room, p)]); } // el hacha brava no encontró a nadie: no se gasta
      if (a === null || isCasa(p.map) || (p.esp || 0) < espMax(p) || slow(p, 'especial', 400, now)) return done([]);
      if (msg.lz && p.weapon?.fam === 'hacha') { // la lanza: los golpes los cuenta quien la tiró (mh)
        p.esp = 0; p.espDev = now; p.sit = false; p.amparo = amparoHasta(p.amparo || 0, now, 'especial');
        return done([{to: 'map', map: p.map, msg: {t: 'especial', id: p.id, fam: 'hacha', lz: 1, a, x: Math.round(p.x), y: Math.round(p.y), cx: Math.round(p.x), cy: Math.round(p.y), hits: []}}, espMsg(room, p)]);
      }
      p.amparo = amparoHasta(p.amparo || 0, now, 'especial');
      return done(especial(room, p, a, now));
    } // latido: hace avanzar golpes preparados y balas
    case 'rodar': {
      if (slow(p, 'rodar', rodarEspera(statsOf(room, p.owner)), now)) return done([]);
      const a = angulo(msg.a) ?? 0;
      p.rodar = now + RODAR_MS; p.rodarT = now; p.turno = (p.turno || 0) + 1; p.guardia = 0; p.sit = false; // corta el golpe que aún no sale: siempre puedes salvarte
      if (p.armEf === 'cobre') p.cobre = now + 3000;
      return done([{to: 'map', map: p.map, msg: {t: 'rodar', id: p.id, a}}, ...perdonar(room, p, now)]);
    }
    case 'tranquilo': {
      if (slow(p, 'tranquilo', 300, now)) return done([]);
      const on = !!msg.on; f.tranquilo = on;
      p.tranquiloEn = !on ? null : now - (p.lastHit || 0) < TRANQUILO_ESPERA && p.lastHit ? p.lastHit + TRANQUILO_ESPERA : now;
      return done([{to: 'map', map: p.map, msg: {t: 'tranquilo', id: p.id, on, en: on ? p.tranquiloEn - now : 0}}, meMsg(room, p)]);
    }
    case 'throw': {
      const it = mine(msg.uid), tp = it && TEMPLATES[it.tpl], k = it?.tpl;
      if (!tp || tp.uso !== 'lanzar' || it.lugar !== 'mochila' || slow(p, 'throw', 500, now)) return done([]);
      let tx = Number(msg.x), ty = Number(msg.y);
      if (!Number.isFinite(tx) || !Number.isFinite(ty)) return done([]);
      const d = Math.hypot(tx - p.x, ty - p.y), max = 150;
      if (d > max) { tx = p.x + (tx - p.x) * max / d; ty = p.y + (ty - p.y) * max / d; }
      tx = Math.round(tx); ty = Math.round(ty);
      takeOne(room, p.owner, it.uid);
      const flight = Math.round(250 + Math.min(d, max) * 3), {r, dmg} = tp, out = [], hits = [];
      for (const o of enJuego(room, p.map)) {
        const dd = Math.hypot(o.x - tx, o.y - ty);
        if (dd > r) continue;
        const res = damage(room, p, o, dmg, now, dd > 1 ? [(o.x - tx) / dd * 10, (o.y - ty) / dd * 10] : [0, 0], flight);
        if (res.hit) hits.push(res.hit); out.push(...res.out);
      }
      return done([{to: 'map', map: p.map, msg: {t: 'throw', id: p.id, k, x0: p.x, y0: p.y, x: tx, y: ty, flight, hits}}, ...out, meMsg(room, p)]);
    }
    case 'cocina': { // el horno caracol: entra lo que elegiste y sale un plato, o te lo devuelve sin gastarlo
      if (!enHorno(p) || p.ko || !p.owner || slow(p, 'cocina', 700, now)) return done([]);
      const l = Array.isArray(msg.l) ? msg.l.filter((k) => typeof k === 'string').slice(0, OLLA) : [], q = mezcla(l), hay = (k) => [...bag.values()].find((o) => o.tpl === k && o.lugar === 'mochila');
      const cuenta = {}; for (const k of l) cuenta[k] = (cuenta[k] || 0) + 1;
      if (!l.length || Object.entries(cuenta).some(([k, n]) => cuantoHay([...bag.values()], k) < n)) return done([]);
      if (!q) return done([{to: 'map', map: p.map, msg: {t: 'cocina', id: p.id, l, no: 1}}]);
      const usadas = l.map((k) => { const x = hay(k); takeOne(room, p.owner, x.uid); return k; });
      if (!canAdd(room, p.owner, q.tpl)) { for (const k of usadas) addItem(room, p.owner, rollItem(k, {now, por: p.name, serials: room.serials})); return full(q.tpl); }
      addItem(room, p.owner, rollItem(q.tpl, {now, por: p.name, serials: room.serials}));
      const nuevo = !f.coc.r.includes(q.tpl); if (nuevo) f.coc = limpiarCocina({...f.coc, r: [...f.coc.r, q.tpl]}); f.coc.n++;
      return done([{to: 'map', map: p.map, msg: {t: 'cocina', id: p.id, l, tpl: q.tpl, ...(nuevo ? {nuevo: 1} : {})}}, meMsg(room, p)]);
    }
    case 'frasco': { // los tres frascos, en la fuente: se llenan gratis, o se les enseña el color de una poción
      if (!enFuente(p) || p.ko || !p.owner || slow(p, 'frasco', 300, now)) return done([]);
      if (msg.a === 'verter') {
        const q = f.fra[msg.i], it = mine(msg.uid), c = it && it.lugar === 'mochila' && DE_POCION[it.tpl]; if (!q || !c || q.c === c) return done([]);
        takeOne(room, p.owner, it.uid); f.fra[msg.i] = {c, ll: 1};
        return done([{to: 'self', msg: {t: 'frasco', a: 'color', i: msg.i, c}}, meMsg(room, p)]);
      }
      if (f.fra.every((q) => q.ll)) return done([]);
      for (const q of f.fra) q.ll = 1;
      return done([{to: 'self', msg: {t: 'frasco', a: 'llena'}}, meMsg(room, p)]);
    }
    case 'fundir': { // un arma (o una pieza de metal) que ya no usas vuelve a ser material
      const it = mine(msg.uid), tp = it && TEMPLATES[it.tpl], d = tp && it.lugar === 'mochila' ? fundido(it, tp, armTpl(it.tpl)) : null;
      if (!d || slow(p, 'fundir', 250, now)) return done([]);
      takeOne(room, p.owner, it.uid);
      let n = 0; for (; n < d.n && canAdd(room, p.owner, d.k); n++) addItem(room, p.owner, rollItem(d.k, {now, por: p.name, serials: room.serials}));
      return done([{to: 'self', msg: {t: 'fundido', de: it.tpl, k: d.k, n}}, meMsg(room, p)]);
    }
    case 'use': {
      if (typeof msg.uid === 'string' && msg.uid.startsWith('fr:')) { // un trago de frasco
        const q = f.fra?.find((o) => 'fr:' + o.c === msg.uid && o.ll); if (!q || p.ko || !p.owner) return done([]);
        if (now < (p.tragoEn || 0)) return done([{to: 'self', msg: {t: 'aviso', k: 'frasco', txt: 'Todavía estás tragando.'}}]);
        q.ll = 0; p.tragoEn = now + ESPERA_FRASCO; const cura = q.c === 'agua' ? CURA_AGUA : q.c === 'roja' ? 99 : 0;
        if (cura) { p.hp = Math.min(maxOf(p), hpNow(p, now) + cura); p.lastHit = p.hp >= maxOf(p) ? 0 : now; }
        return done([{to: 'map', map: p.map, msg: {t: 'fx', id: p.id, k: cura ? 'corazon' : q.c === 'verde' ? 'estrella' : 'hongo', ...(cura ? {hp: p.hp} : {}), fr: q.c}}, meMsg(room, p)]);
      }
      const it = mine(msg.uid), tp = it && TEMPLATES[it.tpl];
      if (!tp || slow(p, 'use', 300, now)) return done([]);
      // Equipo: usar = ponérselo o sacárselo (así la barra rápida sirve para la espada).
      if (tp.cat === 'equipo') {
        if (it.lugar.startsWith('equipo:')) { if (!unequip(room, p.owner, it.uid)) return full(it.tpl); } else if (!equip(room, p.owner, it.uid, tp.slot)) return done([]);
        const ch = refresh(room, p, now), out = [meMsg(room, p)];
        if (ch) out.push(gearMsg(p), espMsg(room, p));
        return done(out);
      }
      if (it.lugar !== 'mochila' || (casa && it.tpl === 'huevo')) return done([]); // en casa no nacen gallinas
      const k = {curar: 'corazon', rapido: 'estrella', gigante: 'hongo'}[tp.uso] || it.tpl;
      const fx = (extra = {}) => ({to: 'map', map: p.map, msg: {t: 'fx', id: p.id, k, ...extra}});
      if (it.tpl === 'rosa') {
        // Se la regala a quien esté más cerca: la rosa se gasta, le cura la vida y le suma una rosa recibida (una por amigo al día).
        const to = enJuego(room, p.map).filter((o) => o !== p && near(o, p, 44)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
        if (!to) return done([fx()]);
        takeOne(room, p.owner, it.uid);
        const tf = prof(room, to), dia = (room.rosasDia ||= new Map()), clave = p.owner + '>' + to.owner, cuenta = dia.get(clave) !== today(now);
        if (cuenta && tf) { dia.set(clave, today(now)); tf.rosas = (tf.rosas || 0) + 1; }
        to.hp = maxOf(to); to.lastHit = 0;
        return done([fx({to: to.id, hp: to.hp}), meMsg(room, p), meMsg(room, to, 'conn'), {to: 'conn', conn: connOf(room, to), msg: {t: 'gift', from: p.name, k: 'rosa', n: tf?.rosas || 0}}, ...(cuenta ? [roster(room)] : [])]);
      }
      if (it.tpl === 'huevo') {
        takeOne(room, p.owner, it.uid);
        const gold = Math.random() < 1 / 15, c = {id: newId(), map: p.map, x: p.x, y: p.y + 4, gold, born: now};
        const mine2 = chicksIn(room, p.map).sort((a, b) => a.born - b.born);
        if (mine2.length >= MAX_CHICKS) room.chicks.delete(mine2[0].id);
        room.chicks.set(c.id, c);
        return done([fx({gold}), {to: 'map', map: p.map, msg: {t: 'chick', c: pubChick(c, now)}}, meMsg(room, p)]);
      }
      const nop = (txt) => done([{to: 'self', msg: {t: 'aviso', k: 'uso', txt}}]);
      if (tp.uso === 'comer') { // uno a la vez: el último plato manda. El queque se comparte con quien esté al lado.
        const q = plato(it.tpl), come = [p, ...(q.ef === 'saber' ? enJuego(room, p.map).filter((o) => o !== p && o.owner && near(o, p, CONVIDA)) : [])], out = [];
        takeOne(room, p.owner, it.uid);
        for (const o of come) {
          const g = prof(room, o); if (!g) continue; g.coc.k = q.ef; g.coc.h = now + DURA; o.comeFin = g.coc.h;
          if (refresh(room, o, now)) out.push(gearMsg(o)); o.hp = maxOf(o); o.lastHit = 0;
          out.push({to: 'map', map: o.map, msg: {t: 'come', id: o.id, tpl: it.tpl, hp: o.hp, ...(o === p ? {} : {de: p.name})}}, meMsg(room, o, 'conn'));
        }
        return done(out);
      }
      if (tp.uso === 'viento') { // el pergamino te deja en la Plaza
        if (casa) return nop('Adentro no corre viento.');
        if (p.map === 'plaza') return nop('El viento ya te trajo. Estás en la Plaza.');
        if (p.ko || p.abajo) return done([]);
        if (room.nid.oro === p.id) return nop('El huevo pesa más que el viento.');
        const old = p.map, [x, y] = MAPS.plaza.spawn; takeOne(room, p.owner, it.uid); p.bend = null;
        const sale = {to: 'mapOthers', map: old, msg: {t: 'viento', id: p.id, x: p.x, y: p.y}};
        const antes = [sale]; Object.assign(p, {map: 'plaza', x, y, sit: false, prot: now + 1500});
        return done([...antes, ...evOut(room, p), {to: 'map', map: old, msg: {t: 'leave', id: p.id}}, {to: 'mapOthers', map: p.map, msg: {t: 'join', p: pub(p, now)}}, hello(room, p, now), roster(room), meMsg(room, p), {to: 'map', map: p.map, msg: {t: 'viento', id: p.id, x, y, llega: 1}}]);
      }
      if (tp.uso === 'receta') {
        const q = porAprender(f.coc.r); if (!q) return nop('Ya te sabes todas. Este papel solo tiene la mancha.');
        takeOne(room, p.owner, it.uid); f.coc = limpiarCocina({...f.coc, r: [...f.coc.r, q.tpl]});
        return done([{to: 'self', msg: {t: 'receta', tpl: q.tpl}}, meMsg(room, p)]);
      }
      if (tp.uso === 'cofre') {
        const ll = [...bag.values()].find((o) => o.tpl === 'llave_bronce' && o.lugar === 'mochila'); if (!ll) return nop('Está cerrado. Le falta una llave de bronce.');
        const caben = PREMIOS_VIEJO.filter((k) => canAdd(room, p.owner, k)); if (!caben.length) return full('diamante');
        takeOne(room, p.owner, it.uid); takeOne(room, p.owner, ll.uid);
        return done([{to: 'self', msg: {t: 'abreViejo'}}, meMsg(room, p), ...award(room, p.owner, pick(caben), now)]);
      }
      if (it.tpl === 'diamante') { takeOne(room, p.owner, it.uid); f.coins += tp.precio; return done([fx(), meMsg(room, p)]); }
      if (tp.uso === 'curar') { takeOne(room, p.owner, it.uid); p.hp = tp.cura ? Math.min(maxOf(p), p.hp + tp.cura) : maxOf(p); p.lastHit = 0; return done([fx({hp: p.hp}), meMsg(room, p)]); }
      if (tp.uso === 'rapido' || tp.uso === 'gigante') { takeOne(room, p.owner, it.uid); return done([fx(), meMsg(room, p)]); } // efecto en el navegador
      return done([]);
    }
    case 'sit': {
      // Sentarse en una banca: objeto por número dentro del mapa.
      const o = MAPS[p.map].objects[msg.o];
      if (!o || !ASIENTOS[o[0]] || Math.hypot(o[1] - p.x, o[2] - p.y) > SIT_RANGE) return done([]);
      const seats = seatsOf(o[1], o[2], o[0]), taken = (s) => inMap(room, p.map).some((q) => q !== p && q.sit && q.x === s[0] && q.y === s[1]);
      const seat = seats.filter((s) => !taken(s)).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0];
      if (!seat) return done([]);
      [p.x, p.y] = seat; p.sit = true;
      const out = [{to: 'map', map: p.map, msg: {t: 'sit', id: p.id, x: p.x, y: p.y}}];
      // Secreto: sentarse en los cuatro asientos de la plaza (dos bancas y las dos sillas del café) el mismo día.
      if (p.map === 'plaza') {
        const day = today(now);
        if (f.bench.day !== day) f.bench = {day, set: [], done: false};
        if (!f.bench.set.includes(msg.o)) f.bench.set.push(msg.o);
        const all = MAPS.plaza.objects.map((x, i) => (ASIENTOS[x[0]] ? i : -1)).filter((i) => i >= 0);
        if (!f.bench.done && all.every((i) => f.bench.set.includes(i))) {
          f.bench.done = true; f.coins += 20;
          out.push({to: 'self', msg: {t: 'secret', k: 'bancas', coins: 20}}, meMsg(room, p));
        }
      }
      return done(out);
    }
    case 'atajo': {
      // El resbalín y los hongos que lanzan: la calle con la explanada, y las dos orillas del Bosque.
      const a = ATAJOS.find((q) => q.k === msg.k && q.map === p.map);
      if (!a || Math.hypot(a.x - p.x, a.y - p.y) > 30 || slow(p, 'atajo', 500, now)) return done([]);
      Object.assign(p, {x: a.tx, y: a.ty, sit: false});
      return done([{to: 'map', map: p.map, msg: {t: 'atajo', id: p.id, k: a.k}}]);
    }
    case 'pull': {
      // La espada en la piedra: hacen falta 8 tirones (de quien sea) seguidos.
      if (p.map !== SWORD.map || Math.hypot(SWORD.x - p.x, SWORD.y - p.y) > 26 || slow(p, 'pull', 280, now)) return done([]);
      const s = room.sword;
      if (now < s.emptyUntil || !swordFree(room)) return done([{to: 'self', msg: swordMsg(room, now)}]);
      if (now - s.last > 30000) s.pulls = 0;
      s.last = now; s.pulls++;
      if (s.pulls < 8) return done([{to: 'map', map: p.map, msg: swordMsg(room, now, {by: p.id})}]);
      if (!canAdd(room, p.owner, 'espada_piedra')) { s.pulls = 7; return full('espada_piedra'); }
      const sw = room.stone || rollItem('espada_piedra', {now, por: p.name, serials: room.serials});
      if (!sw) return done([{to: 'self', msg: swordMsg(room, now)}]);
      room.stone = null; hist(sw, `sacada por ${p.name}`); addItem(room, p.owner, sw);
      s.pulls = 0; s.emptyUntil = now + 600000;
      return done([{to: 'map', map: p.map, msg: swordMsg(room, now, {by: p.id, won: true})}, meMsg(room, p)]);
    }
    case 'carrera': return done(raceBet(room, p, f, msg, now));
    case 'huevos': return done(slow(p, 'huevos', 1000, now) ? [] : eggStart(room, p, now));
    case 'ev': return done([]); // latido durante la lluvia: hace avanzar las bombas aunque nadie se mueva
    case 'lluvia': {
      if (!enFuente(p) || slow(p, 'lluvia', 1200, now)) return done([]);
      if (room.ev) return done([{to: 'self', msg: {t: 'wish', error: '¡Ya hay una lluvia de bombas!'}}]);
      if (now < (room.evReady || 0)) return done([{to: 'self', msg: {t: 'wish', error: `La fuente está descansando. Prueba en ${Math.ceil((room.evReady - now) / 1000)} s.`}}]);
      if (f.coins < EV_COST) return done([{to: 'self', msg: {t: 'wish', error: 'Te faltan monedas.'}}]);
      f.coins -= EV_COST;
      return done([...evStart(room, p, now), meMsg(room, p)]);
    }
    case 'wish': {
      // La fuente de los deseos: 50 monedas por un personaje al azar, o 10 deseos por 450 con un raro o mejor asegurado.
      if (!enFuente(p) || slow(p, 'wish', 1200, now)) return done([]);
      const diez = msg.n === 10, costo = diez ? WISH10_COST : WISH_COST;
      if (f.coins < costo) return done([{to: 'self', msg: {t: 'wish', error: 'Te faltan monedas.'}}]);
      f.coins -= costo;
      const tiro = (minimo = 0) => {
        f.rolls++; f.pity++; f.pityL = (f.pityL || 0) + 1;
        let r = Math.random(), rarity = 0;
        for (let i = 3; i >= 1; i--) { const sum = RARITY_ODDS.slice(i).reduce((a, b) => a + b, 0); if (r < sum) { rarity = i; break; } }
        rarity = Math.max(rarity, minimo);
        if (f.pity >= PITY && rarity < 2) rarity = 2;
        if (f.pityL >= PITY_LEG) rarity = 3;
        if (rarity >= 2) f.pity = 0;
        if (rarity === 3) f.pityL = 0;
        const pool = RARITY.map((x, i) => (x === rarity ? i : -1)).filter((i) => i >= 0), c = pick(pool);
        const dup = f.own.includes(c), refund = dup ? [5, 10, 25, 50][rarity] : 0;
        if (dup) f.coins += refund; else f.own.push(c);
        return {c, rarity, dup, refund};
      };
      const lista = [];
      for (let i = 0; i < (diez ? 10 : 1); i++) lista.push(tiro(diez && i === 9 && !lista.some((x) => x.rarity >= 1) ? 1 : 0));
      const mejor = lista.reduce((a, b) => (b.rarity > a.rarity ? b : a));
      // Secreto: a veces la fuente devuelve la moneda (solo en el deseo suelto).
      const lucky = !diez && Math.random() < 1 / 25;
      if (lucky) f.coins += WISH_COST;
      const anuncios = lista.filter((x) => x.rarity >= 2).map((x) => ({to: 'all', msg: {t: 'anuncio', id: p.id, name: p.name, c: x.c, rarity: x.rarity}}));
      return done([{to: 'self', msg: {t: 'wish', ...mejor, lucky, ...(diez ? {lista} : {})}}, meMsg(room, p), ...progreso(room, p, 'deseo', 1, now), {to: 'mapOthers', map: p.map, msg: {t: 'fx', id: p.id, k: 'deseo', rarity: mejor.rarity}}, ...anuncios]);
    }
    case 'look': {
      const c = msg.c;
      if (!Number.isInteger(c) || !f.own.includes(c)) return done([]);
      f.look = {c}; p.look = f.look;
      return done([{to: 'map', map: p.map, msg: {t: 'look', id: p.id, look: p.look}}, meMsg(room, p)]);
    }
    case 'mascota': { // la adopción: una sola vez por cuenta
      const m = limpiarMasc(msg);
      if (f.masc || !m || MASCOTA[m.id].premio) return done([]);
      f.masc = m; p.masc = m;
      return done([{to: 'map', map: p.map, msg: {t: 'masc', id: p.id, masc: m}}, meMsg(room, p)]);
    }
    case 'mascCambia': { // sale otra de tus mascotas y la que iba contigo queda guardada
      const m = (f.mascs || []).find((q) => q.id === msg.id) || (f.mascCasa && f.masc?.id === msg.id ? f.masc : null);
      if (!f.masc || !m || slow(p, 'mascCasa', 300, now)) return done([]);
      if (m !== f.masc) { f.mascs = [...f.mascs.filter((q) => q !== m), f.masc]; f.masc = m; }
      f.mascCasa = false; p.masc = m;
      return done([{to: 'map', map: p.map, msg: {t: 'masc', id: p.id, masc: m}}, meMsg(room, p)]);
    }
    case 'montar': { // subirse a una de tus monturas, o bajarse (id vacío)
      const id = esMontura(msg.id) && (f.monts || []).includes(msg.id) ? msg.id : null;
      if (casa || (msg.id && !id) || (p.mont || null) === id || slow(p, 'montar', 250, now)) return done([]);
      p.mont = id; if (id) p.sit = false; return done([montMsg(p)]);
    }
    case 'mascCasa': { // guardar la mascota en casa o volver a sacarla (los demás dejan de verla o la ven volver)
      if (!f.masc || !!msg.on === !!f.mascCasa || slow(p, 'mascCasa', 600, now)) return done([]);
      f.mascCasa = !!msg.on; p.masc = f.mascCasa ? null : f.masc;
      return done([{to: 'map', map: p.map, msg: {t: 'masc', id: p.id, masc: p.masc}}, meMsg(room, p)]);
    }
    // ---------- casas ----------
    case 'casa': {
      const want = msg.id ? room.casas.get(String(msg.id)) : casaDe(room, p.owner, p.name, now);
      if (!want) return done([{to: 'self', msg: {t: 'aviso', k: 'nada', txt: 'Esa casa ya no existe.'}}]);
      const why = noEntra(room, want, p.owner, now);
      return done(why ? [{to: 'self', msg: aviso(why, want)}] : aCasa(room, p, want, now));
    }
    case 'casas': return done([{to: 'self', msg: {t: 'casas', list: listaCasas(room, p.owner)}}]);
    case 'tienda': return done([{to: 'self', msg: {t: 'tienda', day: today(now), ...tiendaDelDia(today(now))}}]);
    case 'comprar': {
      if (slow(p, 'comprar', 400, now)) return done([]);
      const r = comprar(room, p.owner, f, String(msg.tpl || ''), today(now), p.name, now);
      if (r === 'full') return full(String(msg.tpl || ''));
      if (typeof r === 'string') return done([{to: 'self', msg: {t: 'aviso', k: r, txt: r === 'falta' ? 'Te faltan monedas.' : 'Eso no está hoy en la tienda.'}}]);
      return done([{to: 'self', msg: {t: 'comprado', it: pubInst(r)}}, meMsg(room, p)]);
    }
    case 'poner': case 'mover': {
      if (!duena) return done([]);
      const blocked = inMap(room, p.map).filter((q) => !q.sit).map((q) => [Math.floor(q.x / CASA_U), Math.floor(q.y / CASA_U)]);
      const m = (msg.t === 'poner' ? poner : mover)(room, casa, String(msg.uid || ''), msg, blocked);
      if (!m) return done([]);
      return done([{to: 'map', map: p.map, msg: {t: 'mueble', m}}, ...levantar(room, casa, p.map), ...(msg.t === 'poner' ? [meMsg(room, p)] : [])]);
    }
    case 'quitar': {
      if (!duena) return done([]);
      const r = quitar(room, casa, String(msg.uid || ''));
      if (r === 'full') return full('mueble');
      if (!r) return done([]);
      return done([{to: 'map', map: p.map, msg: {t: 'quitado', uids: r.map((x) => x.uid)}}, ...levantar(room, casa, p.map), meMsg(room, p)]);
    }
    case 'ampliar': {
      if (!duena) return done([]);
      const r = ampliar(room, casa, prof(room, p), today(now));
      if (r) return done([{to: 'self', msg: {t: 'aviso', k: r, txt: {falta: 'Te faltan monedas.', max: 'Tu casa ya está completa.', obra: 'Tito ya está trabajando en tu casa.', plano: 'Este plano no se amplía.'}[r]}}]);
      return done([{to: 'map', map: p.map, msg: {t: 'obra', casa: pubCasa(room, casa)}}, meMsg(room, p)]);
    }
    case 'mudar': { // elegir el plano la primera vez, o cambiarse a otro: todos vuelven a la puerta y ven la casa nueva
      if (!duena || slow(p, 'mudar', 1000, now)) return done([]);
      const r = mudar(room, casa, String(msg.plano || ''));
      if (typeof r === 'string') return done(r === 'ampliada' ? [{to: 'self', msg: {t: 'aviso', k: 'mudar', txt: 'Una casa ampliada no se puede mudar.'}}] : []);
      if (!r.cambio) return done([helloCasa(room, p, casa, now)]);
      const aqui = inMap(room, p.map), [x, y] = entradaDe(casa);
      for (const q of aqui) Object.assign(q, {x, y, sit: false});
      return done([...aqui.map((q) => helloCasa(room, q, casa, now, q === p)), meMsg(room, p)]);
    }
    case 'estreno': {
      if (!duena || !casa.estreno) return done([]);
      casa.estreno = false; room.casasSucias.add(casa.id);
      return done([]);
    }
    case 'bienvenida': {
      if (!duena || casa.bienvenida) return done([]);
      casa.bienvenida = true; room.casasSucias.add(casa.id);
      return done([]);
    }
    case 'pintar': case 'despintar': {
      if (!duena) return done([]);
      const pz = msg.p == null ? 0 : msg.p;
      const r = msg.t === 'pintar' ? pintar(room, casa, String(msg.uid || ''), pz) : despintar(room, casa, String(msg.k || ''), pz);
      if (r === 'full') return full(String(msg.k || ''));
      if (!r) return done([]);
      return done([{to: 'map', map: p.map, msg: {t: 'cuarto', ...r}}, meMsg(room, p)]);
    }
    case 'abrir': {
      if (!duena) return done([]);
      casa.abierta = !!msg.abierta; room.casasSucias.add(casa.id);
      const out = [{to: 'map', map: p.map, msg: {t: 'abierta', abierta: casa.abierta}}];
      if (!casa.abierta) for (const q of inMap(room, p.map)) if (q.owner !== casa.owner) out.push(...aSuCasa(room, q, 'cerrada', casa, now));
      return done(out);
    }
    case 'echar': {
      const q = duena && inMap(room, p.map).find((x) => x.id === msg.id && x.owner !== casa.owner);
      if (!q) return done([]);
      vetar(room, casa, q.owner, now);
      return done(aSuCasa(room, q, 'echado', casa, now));
    }
    case 'prender': {
      if (slow(p, 'prender', 250, now)) return done([]);
      const on = prender(room, casa, String(msg.uid || ''));
      return done(on === null ? [] : [{to: 'map', map: p.map, msg: {t: 'luz', uid: String(msg.uid), on}}]);
    }
    case 'sentar': {
      const s = asiento(room, casa, String(msg.uid || ''), msg.i, msg.j, p);
      if (!s) return done([]);
      [p.x, p.y] = s; p.sit = true;
      return done([{to: 'map', map: p.map, msg: {t: 'sit', id: p.id, x: p.x, y: p.y}}]);
    }
    case 'corazon': {
      const n = darCorazon(room, casa, p.owner, today(now));
      return done(n === null ? [] : [{to: 'map', map: p.map, msg: {t: 'corazones', n, de: p.id}}]);
    }
    case 'encargos': return done([encargosMsg(room, p, now)]);
    case 'huerto': { // tu parcela: sembrar, regar (la tuya o la de otra persona), cosechar y prestarle el arma al espantapájaros
      const h = room.huerto, k = msg.k, i = msg.i, no = (txt) => done([{to: 'self', msg: {t: 'aviso', k: 'huerto', txt}}]);
      if (p.map !== 'huerto' || p.ko || slow(p, 'huerto', 250, now)) return done([]);
      const cambio = (ev, ...mas) => { room.jefeSucio = true; return done([...huertoMsgs(room, now, {ev: {...ev, id: p.id}}), {to: 'self', msg: {t: 'cult', c: miCultivo(room, p.owner, now)}}, ...mas]); };
      if (k === 'mira') return done([{to: 'self', msg: {t: 'huerto', ...pubTierra(h, p.owner, now)}}]);
      const mia = miParcela(h, p.owner);
      if (k === 'espanta') {
        const c = h.l[mia]?.c;
        if (Math.hypot(p.x - ESPANTA.x, p.y - ESPANTA.y) > 46) return done([]);
        if (!c) return no('Primero siembra algo que valga la pena cuidar.');
        if (!p.weapon?.k) return no('Necesita que tengas un arma equipada.');
        c.esp = p.weapon.k; return cambio({k});
      }
      if (!Number.isInteger(i) || i < 0) return done([]);
      const [bx, by] = CAJONES[i % POR_HOJA]; if (Math.hypot(p.x - bx, p.y - (by - 14)) > 62) return done([]);
      if (k === 'siembra') {
        if (!esCultivo(msg.c)) return done([]);
        if (mia >= 0 ? mia !== i || h.l[i].c : h.l[i]) return done([]);
        const precio = CULTIVOS[msg.c].precio; if (f.coins < precio) return no('Te faltan monedas para esa semilla.');
        const j = mia >= 0 ? mia : tomarParcela(h, i, p.owner, p.name || '', p.look ?? null, now); if (j < 0) return done([]);
        f.coins -= precio; Object.assign(h.l[j], {name: p.name || '', look: p.look ?? null, u: now, c: {k: msg.c, at: now, s: Math.random(), esp: null, rg: []}});
        return cambio({k, i: j, c: msg.c}, meMsg(room, p));
      }
      const q = h.l[i], c = q?.c; if (!c) return done([]);
      if (k === 'riega') {
        if (!puedeRegar(c, p.owner, q.o, now)) return done([]);
        c.rg.push({o: p.owner, name: p.name || ''}); const ajena = q.o !== p.owner, out = [];
        if (ajena) {
          f.ayuH = Math.min(AYUDA_MAX, f.ayuH + 1); out.push(meMsg(room, p));
          for (const [cn, d] of room.players) if (d.owner === q.o) out.push({to: 'conn', conn: cn, msg: {t: 'regaron', name: p.name || '', c: c.k}}, {to: 'conn', conn: cn, msg: {t: 'cult', c: miCultivo(room, q.o, now)}});
        } else q.u = now;
        return cambio({k, i, ajena, de: q.name}, ...out);
      }
      if (k === 'cosecha') {
        if (q.o !== p.owner || !cultivoListo(c, now)) return done([]);
        if (!canAdd(room, p.owner, c.k)) return full(c.k);
        const r = cosechaDe(c, now, f.ayuH); let n = 0;
        while (n < r.n) { const it = rollItem(c.k, {now, por: p.name, serials: room.serials}); if (!it || !addItem(room, p.owner, it)) break; n++; }
        f.ayuH = 0; if (r.gig) f.coins += GIGANTE_MONEDAS; q.c = null; q.u = now;
        const out = [meMsg(room, p), {to: 'self', msg: {t: 'cosecha', c: c.k, n, rob: r.rob, gig: r.gig, coins: r.gig ? GIGANTE_MONEDAS : 0, ay: c.rg.filter((x) => x.o !== p.owner).map((x) => x.name)}}];
        if (r.gig) out.push({to: 'all', msg: {t: 'gigante', id: p.id, name: p.name || '', c: c.k}});
        return cambio({k, i, c: c.k, n, gig: r.gig}, ...out);
      }
      return done([]);
    }
    case 'nido': { // el huevo de oro, el montón, la incubadora y la caja de música
      if (p.map !== JEFE.map || p.ko || !p.owner || slow(p, 'nido', 250, now)) return done([]);
      const n = f.nido, j = room.jefe, lado = (o, r = 34) => Math.hypot(p.x - o.x, p.y - o.y) <= r, yo = (m) => nidoYo(room, p, now, m);
      if (msg.a === 'oro') {
        if (!lado(ORO) || !esNoche(now) || !j?.zz || room.nid.oro) return done([yo()]); // despierto lo tiene abrazado
        if (n.no === nocheDe(now) || n.oro >= OROS_MAX) return done([yo({a: 'no', k: n.oro >= OROS_MAX ? 'lleno' : 'noche'})]);
        room.nid.oro = p.id; j.falta = 1; j.zT = now; return done([nidMsg(room), jefeMsg(room, now), yo({a: 'tomo'})]);
      }
      if (msg.a === 'monton' && lado(BOTIN)) {
        if (n.bot === today(now)) return done([yo({a: 'no', k: 'monton'})]); n.bot = today(now); let obj; const mon = 8 + Math.floor(Math.random() * 9);
        if (Math.random() < 0.4) { obj = BOTINES[Math.floor(Math.random() * BOTINES.length)]; const it = rollItem(obj, {now, por: p.name, serials: room.serials}); if (!it || !addItem(room, p.owner, it)) obj = undefined; }
        f.coins += mon; n.fl = Math.min(FLECHAS_MAX, n.fl + 10); room.jefeSucio = true; return done([yo({a: 'monton', mon, obj, fl: 10}), meMsg(room, p), ...hazRuido(room, p, j && oye(j, now) ? 0.6 : 0, now)]);
      }
      if (msg.a === 'incuba' && lado(INCUBADORA)) {
        if (listo(n, now)) {
          const r = nace(n, [f.masc?.id, ...(f.mascs || []).map((m) => m.id)]); room.jefeSucio = true; if (r.mon) f.coins += r.mon; else (f.mascs ||= []).push(limpiarMasc({id: r.masc}));
          return done([yo({a: 'nace', ...r}), meMsg(room, p)]);
        }
        if (n.inc) return done([yo({a: 'no', k: 'falta'})]); if (!meter(n, now)) return done([yo({a: 'no', k: 'sin'})]); room.jefeSucio = true; return done([yo({a: 'mete'})]);
      }
      if (msg.a === 'cuerda' && lado(CAJA) && j?.zz) { despertar(j, now); return done([{to: 'map', map: JEFE.map, msg: {t: 'nidC', x: CAJA.x, y: CAJA.y, k: 3}}, jefeMsg(room, now)]); }
      return done([]);
    }
    case 'rastro': { // atrapar a mano la criatura que tienes al lado, o leer la libreta
      if (p.map !== 'bosque' || p.ko || slow(p, 'rastro', 250, now)) return done([]);
      if (msg.a === 'libro') return done(Math.hypot(p.x - LIBRETA.x, p.y - LIBRETA.y) <= LIBRETA.r + 10 ? [{to: 'self', msg: {t: 'cria', a: 'libro', l: f.cria.l, cebo: f.pesca?.cebo || 0}}] : []);
      const c = room.bos.l.find((q) => q.id === msg.id); if (msg.a !== 'toma' || !c || !alAlcance(c, p)) return done([{to: 'self', msg: {t: 'bos', ...pubBosque(room.bos, now)}}]);
      const l = room.bos.l; l.splice(l.indexOf(c), 1); room.bos.repone = now + 25000;
      return done([bosqueMsg(room, now), ...tomada(room, p, c, now)]);
    }
    case 'feria': { // tu puesto del Mercadillo: poner algo a la venta, quitarlo, comprarle a otra persona y sacar las monedas de la caja
      const m = room.feria, k = msg.k, i = msg.i, s = msg.s, no = (txt) => done([{to: 'self', msg: {t: 'aviso', k: 'feria', txt}}, {to: 'self', msg: feriaDe(room, p)}]);
      if (p.map !== 'mercadillo' || p.ko || slow(p, 'feria', 200, now)) return done([]);
      if (k === 'mira') { limpiarFeria(m, now); return done([{to: 'self', msg: feriaDe(room, p)}]); }
      if (!Number.isInteger(i) || i < 0) return done([]);
      const [bx, by] = PUESTOS[i % POR_FILA]; if (Math.hypot(p.x - bx, p.y - (by - 6)) > 66) return done([]);
      const cambio = (ev, ...mas) => { room.jefeSucio = true; return done([...mas, ...feriaMsgs(room, {ev: {k, i, ...ev, id: p.id}})]); };
      if (k === 'pon') {
        const it = mine(msg.uid), n = msg.n ?? 1, p1 = msg.p;
        if (!vendible(it)) return no('Eso no se puede vender: es solo tuyo.');
        if (!precioOk(p1)) return no(`El precio va de 1 a ${PRECIO_MAX} monedas.`);
        if (!Number.isInteger(n) || n < 1 || n > (it.n || 1)) return done([]);
        const lleno = m.l[i]?.o === p.owner && !m.l[i].ej.includes(null); if (lleno) return no(`En el puesto caben ${EJ} cosas.`);
        const j = tomarPuesto(m, i, p.owner, p.name || '', p.look ?? null, now); if (j < 0) return no('Ese puesto ya tiene a alguien, o el tuyo todavía tiene cosas.');
        const q = m.l[j], uno = takeN(room, p.owner, it.uid, n); if (!uno) return done([]);
        uno.lugar = 'puesto'; q.ej[q.ej.indexOf(null)] = {it: uno, p: p1}; Object.assign(q, {u: now, name: p.name || '', look: p.look ?? null});
        return cambio({tpl: uno.tpl}, meMsg(room, p));
      }
      const q = m.l[i], mio = q?.o === p.owner; if (!q) return no('Ese puesto quedó vacío.');
      if (k === 'cobra') {
        if (!mio || !q.caja) return done([]);
        const n = q.caja; f.coins += n; q.caja = 0; q.u = now;
        return cambio({n}, meMsg(room, p), {to: 'self', msg: {t: 'cobrado', n}});
      }
      const e = Number.isInteger(s) ? q.ej[s] : null;
      if (!e || e.it.uid !== msg.uid || e.p !== msg.p) return no('Eso ya no está, o cambió de precio.'); // lo que ves es lo que pagas
      const n = msg.n ?? 1, hay = e.it.n || 1; if (!Number.isInteger(n) || n < 1 || n > hay) return no('Ya no quedan tantos.');
      if (!canAdd(room, p.owner, e.it.tpl, n)) return full(e.it.tpl);
      if (k === 'compra' ? mio || f.coins < n * e.p : k !== 'saca' || !mio) return k === 'compra' && !mio ? no('Te faltan monedas.') : done([]);
      const uno = n < hay ? partir(e.it, n) : e.it; if (n < hay) e.it.n = hay - n; else q.ej[s] = null;
      if (k === 'compra' && TEMPLATES[uno.tpl].stack === 1) hist(uno, `comprado a ${q.name}`);
      addItem(room, p.owner, uno);
      if (k === 'saca') { q.u = now; return cambio({tpl: uno.tpl}, meMsg(room, p)); }
      f.coins -= n * e.p; anotarVenta(q, p.name || '', uno.tpl, n, e.p);
      return cambio({tpl: uno.tpl, n}, meMsg(room, p), {to: 'self', msg: {t: 'comprado', tpl: uno.tpl, n, p: e.p, de: q.name}}, ...vendidoMsgs(room, q.o, {de: p.name || '', tpl: uno.tpl, n, p: e.p}));
    }
    case 'barcaza': { // el mercado nocturno: tres rarezas por noche, una de cada una por persona
      if (p.map !== 'mercadillo' || p.ko || !abreNoche(now)) return done([{to: 'self', msg: {t: 'barcaza', cerrado: true}}]);
      const noche = nocheDe(now), l = rarezas(noche); if (f.noct.n !== noche) f.noct = {n: noche, l: []};
      const ver = () => ({to: 'self', msg: {t: 'barcaza', l: l.map((o, i) => ({...o, ya: f.noct.l.includes(i)})), f: cierraNoche(now)}});
      if (msg.i === undefined) return done([ver()]);
      const o = l[msg.i]; if (!o || f.noct.l.includes(msg.i) || !cercaDe(p, BARCAZA, 60) || slow(p, 'barcaza', 400, now)) return done([ver()]);
      const no = (txt) => done([{to: 'self', msg: {t: 'aviso', k: 'feria', txt}}, ver()]); if (f.coins < o.precio) return no('Te faltan monedas.');
      const tpl = o.tpl || abrirPaquete(); if (!canAdd(room, p.owner, tpl, o.n)) return full(tpl);
      f.coins -= o.precio; f.noct.l.push(msg.i); const out = [];
      if (o.n === 1) out.push(...award(room, p.owner, tpl, now));
      else { for (let j = 0; j < o.n; j++) addItem(room, p.owner, rollItem(tpl, {now, por: p.name, serials: room.serials})); out.push(meMsg(room, p), {to: 'self', msg: {t: 'comprado', tpl, n: o.n, p: 0, de: ''}}); }
      return done([...out, ver()]);
    }
    case 'patio': { // el patio de práctica: empieza una prueba de 20 segundos o cuenta cómo te fue
      if (!esFamPatio(msg.fam)) return done([]);
      if (msg.k === 'va') { p.patio = {fam: msg.fam, at: now}; return done([]); }
      const pr = p.patio; p.patio = null; if (!pruebaVale(pr, msg.fam, msg.d, now)) return done([]);
      const {fam, d} = msg, antes = f.patio[fam] || 0, eco = {t: 'patio', fam, d, antes, mejor: Math.max(antes, d), puesto: 0, med: medallaDe(fam, d), coins: 0};
      if (d <= antes) return done([{to: 'self', msg: eco}]);
      f.patio[fam] = d; for (let i = medallaDe(fam, antes); i < eco.med; i++) eco.coins += PREMIO_MEDALLA[i];
      f.coins += eco.coins;
      room.records = recordsDeSemana(room.records, now); const tabla = room.records.patio ||= {}, lider = tabla[fam]?.[0];
      eco.puesto = anotarPatio(tabla, fam, p.owner, p.name || '', p.look || null, d); if (eco.puesto) room.jefeSucio = true;
      const out = [{to: 'self', msg: eco}, meMsg(room, p)]; // el 'me' hace que se guarde el perfil
      if (eco.puesto === 1 && lider && lider.owner !== p.owner) out.push({to: 'all', msg: {t: 'patioRecord', fam, d, name: p.name || '', quien: lider.name}});
      return done(out);
    }
    case 'records': { // el cartel junto al portal y la pantalla de elegir mazmorra
      if (slow(p, 'records', 500, now)) return done([]);
      room.records = recordsDeSemana(room.records, now);
      return done([{to: 'self', msg: {t: 'records', ...pubRecords(room.records), mio: {...f.patio}, fin: vuelveEn(now)}}]);
    }
    case 'jefeSemana': { // el tablón del nido: los tres de la semana pasada y cómo va esta
      const j = jefeAhora(room, now);
      return done([{to: 'self', msg: {t: 'jefeSemana', pasado: room.jefePasado || null, ahora: topJefe(j, 3), vivo: !j.muerto}}]);
    }
    case 'pueblo': return done([{to: 'self', msg: {t: 'pueblo', pb: pubPueblo(room.pueblo)}}]);
    case 'donar': { // dona monedas al letrero de obra del Mercadillo (hay que estar al lado)
      if (p.map !== OBRA.map || Math.hypot(p.x - OBRA.x, p.y - OBRA.y) > 40 || slow(p, 'donar', 400, now)) return done([]);
      const r = donar(room.pueblo, p.owner, p.name, Number(msg.n), f.coins);
      if (!r.dado) return done([{to: 'self', msg: {t: 'pueblo', pb: pubPueblo(room.pueblo)}}]);
      f.coins -= r.dado;
      return done([{to: 'all', msg: {t: 'pueblo', pb: pubPueblo(room.pueblo), por: p.name, de: p.id, n: r.dado, ...(r.subio ? {subio: r.subio} : {})}}, meMsg(room, p)]);
    }
    case 'encargo': { // cobrar el encargo de un vecino (hay que estar a su lado)
      const v = VECINOS.find((x) => x.id === msg.v), e = v && encargosDe(f, p.owner, now).find((x) => x.v === v.id);
      if (!e || !cercaDe(p, v, 56) || slow(p, 'encargo', 500, now)) return done([]);
      if (e.cob || e.h < e.n) return done([encargosMsg(room, p, now)]);
      const pago = premioEncargo(PREMIO_ENCARGO, nivelPueblo(room.pueblo.fondo));
      e.cob = true; f.coins += pago.monedas;
      return done([{to: 'self', msg: {t: 'encargoPago', v: v.id, monedas: pago.monedas, xp: pago.xp}}, ...darXp(room, p, pago.xp, now), encargosMsg(room, p, now)]);
    }
    case 'mercader': case 'comprarMerc': { // el comerciante: llega los primeros minutos de cada hora
      const minMerc = minutosMercader(nivelPueblo(room.pueblo.fondo));
      if (!mercaderAqui(now, minMerc)) return done([{to: 'self', msg: {t: 'mercader', fuera: true, vuelve: 3600000 - (now % 3600000)}}]);
      const vis = visitaMercader(now);
      if (!room.merc || room.merc.vis !== vis) room.merc = {vis, ofertas: ofertasMercader(vis)};
      const lista = () => ({to: 'self', msg: {t: 'mercader', ofertas: room.merc.ofertas, hasta: minMerc * 60000 - (now % 3600000)}});
      if (msg.t === 'mercader') return done([lista()]);
      if (!cercaDe(p, MERCADER, 60) || slow(p, 'comprarMerc', 400, now)) return done([]);
      const o = room.merc.ofertas[msg.i], no = (k, txt) => done([{to: 'self', msg: {t: 'aviso', k, txt}}, lista()]);
      if (!o) return done([lista()]);
      if (o.quedan <= 0) return no('agotado', 'Panchito ya vendió eso.');
      if (f.coins < o.precio) return no('falta', 'Te faltan monedas.');
      if (!canAdd(room, p.owner, o.tpl)) return full(o.tpl);
      const it = rollItem(o.tpl, {now, por: p.name, serials: room.serials});
      if (!it || !addItem(room, p.owner, it)) return done([]);
      f.coins -= o.precio; o.quedan--;
      return done([{to: 'self', msg: {t: 'prize', it: pubInst(it)}}, meMsg(room, p), {to: 'all', msg: {t: 'mercader', ofertas: room.merc.ofertas, hasta: MERCADER.minutos * 60000 - (now % 3600000), solo: true}}]);
    }
    case 'search': {
      // Escondites: una vez al día dejan un diamante.
      const s = SECRETS.find((x) => x.map === p.map && Math.hypot(x.x - p.x, x.y - p.y) <= x.r);
      if (!s || f.found[s.id] === today(now)) return done([]);
      if (!canAdd(room, p.owner, 'diamante')) return full('diamante');
      f.found[s.id] = today(now); addItem(room, p.owner, rollItem('diamante', {now, por: p.name, serials: room.serials}));
      return done([{to: 'self', msg: {t: 'secret', k: s.id}}, meMsg(room, p)]);
    }
  }
  return done([]);
}
