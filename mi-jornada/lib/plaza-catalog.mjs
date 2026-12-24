// Catálogo de objetos de La Plaza: datos puros, compartidos por el servidor y el navegador.
// Calidades: 0 gris, 1 blanco, 2 verde, 3 azul, 4 morado, 5 naranja (legendario/único).
// Estadísticas: fue (fuerza), agi (agilidad), int (intelecto), agu (vida), cri (prob. crítico), vel (velocidad), def (defensa), dcr (daño crítico).

import {ARMAS} from './plaza-armas-lista.mjs';
import {ARMAS_PROPIAS} from './plaza-armas-propias.mjs';
import {PODERES, poderDe, nombreLegendario} from './plaza-legendarias.mjs';
import {PIEZAS as PIEZAS_ARMADURA} from './plaza-armaduras.mjs';

const T = {};
const def = (id, o) => { T[id] = {id, stack: 1, liga: 'libre', precio: 1, ...o}; };
const gear = (id, name, slot, q, icon, st, o = {}) => def(id, {name, cat: 'equipo', sub: o.sub || subOf(slot), slot, q, icon, st, ilvl: 5 + q * 5, precio: 4 + q * q * 6, liga: q >= 3 ? 'al_equipar' : 'libre', ...o});
const subOf = (slot) => ['arma', 'secundaria'].includes(slot) ? 'armas' : ['anillo', 'collar', 'abalorio'].includes(slot) ? 'accesorios' : 'armadura';
const pila = (id, name, cat, sub, q, art, o = {}) => def(id, {name, cat, sub, q, stack: 99, ...(art.startsWith('item_') ? {atlas: art} : {icon: art}), ...o});

// ── Equipo: cabeza ──
gear('casco_cuero', 'Gorro de cuero', 'cabeza', 1, 'casco', {agu: [1, 3], def: [1, 2]}, {txt: 'Huele a lluvia vieja.'});
gear('yelmo_hierro', 'Yelmo de hierro', 'cabeza', 2, 'casco', {agu: [2, 4], fue: [1, 2], def: [2, 3]});
gear('yelmo_guardian', 'Yelmo del Guardián', 'cabeza', 3, 'casco', {agu: [3, 6], fue: [1, 3], def: [3, 5]}, {set: 'guardian', txt: 'Lo forjaron para cuidar la fuente.'});
// ── collar ──
gear('collar_conchas', 'Collar de conchas', 'collar', 1, 'collar', {cri: [1, 2], dcr: [4, 8]});
gear('collar_musgo', 'Collar de musgo', 'collar', 2, 'collar', {agi: [1, 3], cri: [1, 2]}, {set: 'bosque'});
// ── hombros ──
gear('hombreras_cuero', 'Hombreras de cuero', 'hombros', 1, 'hombreras', {agu: [1, 2]});
gear('hombreras_guardian', 'Hombreras del Guardián', 'hombros', 2, 'hombreras', {agu: [2, 4], fue: [1, 2], def: [2, 3]}, {set: 'guardian', liga: 'al_equipar'});
// ── capa ──
gear('capa_lana', 'Capa de lana', 'capa', 1, 'capa', {agu: [1, 2]}, {txt: 'Tejida en la plaza, un martes.'});
gear('capa_bosque', 'Capa del Bosque', 'capa', 2, 'capa', {agi: [2, 4]}, {set: 'bosque', liga: 'al_equipar'});
gear('capa_brasa', 'Capa de Brasa', 'capa', 3, 'capa', {int: [2, 5], cri: [1, 2], dcr: [8, 15]}, {set: 'brasa'});
// ── pecho ──
gear('peto_cuero', 'Peto de cuero', 'pecho', 1, 'peto', {agu: [2, 4], def: [1, 3]});
gear('peto_guardian', 'Peto del Guardián', 'pecho', 3, 'peto', {agu: [4, 7], fue: [2, 3], def: [4, 6]}, {set: 'guardian'});
// ── manos ──
gear('guantes_trabajo', 'Guantes de trabajo', 'manos', 1, 'guantes', {fue: [1, 2]}, {txt: 'Con callos de otro.'});
gear('guantes_bosque', 'Guantes del Bosque', 'manos', 2, 'guantes', {agi: [1, 3], cri: [1, 2]}, {set: 'bosque'});
// ── piernas ──
gear('pantalones_lona', 'Pantalones de lona', 'piernas', 1, 'pantalones', {agu: [1, 3]});
gear('pantalones_bosque', 'Pantalones del Bosque', 'piernas', 2, 'pantalones', {agi: [2, 3], agu: [1, 2]}, {set: 'bosque'});
// ── pies ──
gear('botas_camino', 'Botas de camino', 'pies', 1, 'botas', {agi: [1, 2]});
gear('botas_viento', 'Botas del Viento', 'pies', 3, 'botas', {agi: [3, 5], vel: [2, 4]}, {txt: 'Nunca tocan del todo el suelo.'});
// ── anillos ──
gear('anillo_cobre', 'Anillo de cobre', 'anillo', 1, 'anillo', {cri: [1, 2]});
gear('anillo_brasa', 'Anillo de Brasa', 'anillo', 2, 'anillo', {int: [2, 3], cri: [1, 2], dcr: [6, 12]}, {set: 'brasa'});
// ── armas: cada una trae su familia (fam), que decide cómo se juega (ver plaza-armas.mjs) ──
gear('espada_palo', 'Espada de palo', 'arma', 0, 'pp_espada_madera', {fue: [1, 1]}, {sub: 'espadas', fam: 'espada', txt: 'Para practicar. O para pelear de verdad, si hace falta.'});
gear('espada_hierro', 'Espada de hierro', 'arma', 2, 'pp_espada_hierro', {fue: [2, 4]}, {sub: 'espadas', fam: 'espada'});
gear('espada_brasa', 'Espada de Brasa', 'arma', 3, 'pp_espada_fuego', {fue: [3, 5], cri: [1, 2], dcr: [10, 20]}, {sub: 'espadas', fam: 'espada', set: 'brasa', txt: 'Deja el aire oliendo a carbón.'});
gear('espada_piedra', 'Espada de la Piedra', 'arma', 5, null, {fue: [6, 6], cri: [3, 3]}, {sub: 'espadas', fam: 'espada', atlas: 'item_espada', icon: undefined, unico: true, liga: 'libre', precio: 0, txt: 'Si caes con ella, vuelve a su piedra.'});
gear('lanza_cana', 'Lanza de caña', 'arma', 1, 'pp_lanza_madera', {fue: [1, 2], agi: [1, 1]}, {sub: 'lanzas', fam: 'lanza'});
gear('lanza_guardian', 'Lanza del Guardián', 'arma', 3, 'pp_lanza_diamante', {fue: [3, 5], agu: [1, 3], def: [1, 2]}, {sub: 'lanzas', fam: 'lanza', set: 'guardian'});
gear('hacha_lenador', 'Hacha de leñador', 'arma', 1, 'pp_hacha_madera', {fue: [2, 3]}, {sub: 'hachas', fam: 'hacha', txt: 'Todavía tiene astillas.'});
gear('corona_huesardo', 'Corona de Huesardo', 'arma', 3, 'corona_huesardo', {fue: [4, 6], cri: [2, 3]}, {sub: 'hachas', fam: 'hacha', precio: 0, txt: 'Tírala. Siempre vuelve a una cabeza.'});
gear('canon_torreon', 'Cañón de mano', 'arma', 3, 'canon_torreon', {agi: [2, 4], fue: [2, 3], cri: [1, 2]}, {sub: 'tirador', fam: 'trabuco', propia: true, tiro: 5, precio: 0, txt: 'La bala revienta, rebota y vuelve a reventar. Orden del Cabo.'});
gear('martillo_fuente', 'Martillo de la Fuente', 'arma', 4, 'pp_hacha_diamante', {fue: [5, 7], agu: [2, 3]}, {sub: 'hachas', fam: 'hacha', set: 'guardian', txt: 'Suena como una ola al caer.'});
gear('arco_rama', 'Arco de rama', 'arma', 1, 'pp_arco_madera', {agi: [1, 3]}, {sub: 'arcos', fam: 'arco'});
gear('arco_musgo', 'Arco de musgo', 'arma', 2, 'pp_arco_esmeralda', {agi: [2, 4]}, {sub: 'arcos', fam: 'arco', set: 'bosque'});
gear('arco_halcon', 'Arco del Halcón', 'arma', 4, 'pp_arco_halcon', {agi: [4, 7], cri: [2, 4]}, {sub: 'arcos', fam: 'arco', txt: 'Silba antes de que sueltes la cuerda.'});
gear('honda', 'Honda de goma', 'arma', 0, 'honda', {agi: [1, 1]}, {sub: 'tirador', fam: 'tirador'});
gear('ballesta', 'Ballesta de taller', 'arma', 2, 'pp_ballesta', {agi: [2, 3], cri: [1, 2]}, {sub: 'tirador', fam: 'tirador'});
gear('trabuco_brasa', 'Trabuco de Brasa', 'arma', 4, 'trabuco', {agi: [3, 5], cri: [2, 4], dcr: [12, 24]}, {sub: 'tirador', fam: 'trabuco', propia: true, tiro: 4, set: 'brasa', txt: 'Más ruido que puntería. Casi siempre.'});
gear('baston_aprendiz', 'Bastón de aprendiz', 'arma', 1, 'pp_baston_madera', {int: [1, 3]}, {sub: 'bastones', fam: 'baston'});
gear('baston_musgo', 'Bastón de musgo', 'arma', 2, 'pp_baston_esmeralda', {int: [2, 4]}, {sub: 'bastones', fam: 'baston', set: 'bosque'});
gear('baston_brasa', 'Bastón de Brasa', 'arma', 3, 'pp_baston_fuego', {int: [4, 6], fue: [1, 2], dcr: [8, 14]}, {sub: 'bastones', fam: 'baston', set: 'brasa'});
// ── armas de las mazmorras (art/armas/armar.py): estadística de su familia según la calidad; el.: elemento del golpe ──
const ARMA_ST = {espada: 'fue', hacha: 'fue', martillo: 'fue', lanza: 'fue', arco: 'agi', tirador: 'agi', baston: 'int'};
const ARMA_SUB = {espada: 'espadas', hacha: 'hachas', martillo: 'martillos', lanza: 'lanzas', arco: 'arcos', tirador: 'tirador', baston: 'bastones'};
const nLeg = {};
for (let [id, name, fam, q, el, propio] of ARMAS) {
  const st = {[ARMA_ST[fam]]: [q, q * 2]};
  if (q >= 3) st.cri = [1, q - 1];
  if (q >= 5) st.dcr = [10, 20];
  if (fam === 'martillo') st.agu = [1, q];
  const poder = q >= 5 ? poderDe(fam, el) : undefined; if (poder && !propio) { nLeg[poder] = (nLeg[poder] || 0) + 1; name = nombreLegendario(name, poder, nLeg[poder] - 1); }
  gear(id, name, 'arma', q, 'hx_' + id.slice(2), st, {sub: ARMA_SUB[fam], fam, el, maz: true, ...(poder ? {poder, txt: PODERES[poder].nombre + ': ' + PODERES[poder].txt.toLowerCase()} : {})});
}
// ── armas propias de La Plaza (art/armas/propias.py): las forja Bruni con los minerales de las vetas ──
for (const w of ARMAS_PROPIAS) gear(w.id, w.nombre, 'arma', w.q, w.icon, w.st, {sub: ARMA_SUB[w.fam], fam: w.fam, txt: w.txt, propia: true});
// ── las armas de Remache (lib/plaza-remache.mjs, art/armero/armas.py): disparan reflejando energía con un cristal, sin retroceso ──
// tiro: su fila en plaza/pistolas.png y pistolas-fx.png (art/pistolas, hechas en Blender)
gear('rm_prototipo', 'Prototipo R-1', 'arma', 2, 'rm_prototipo', {agi: [1, 2]}, {sub: 'tirador', fam: 'pistola', propia: true, tiro: 0, liga: 'al_recoger', precio: 12, txt: 'El primero que imprimió Remache. Tiene un cable suelto que, según él, es parte del diseño.'});
gear('rm_pistola', 'Pistola de latón', 'arma', 3, 'rm_pistola', {agi: [3, 5], cri: [1, 2]}, {sub: 'tirador', fam: 'pistola', propia: true, tiro: 1, txt: 'No patea. Remache lo repite cada vez que alguien la sostiene, por si acaso.'});
gear('rm_escopeta', 'Escopeta de sanguina', 'arma', 4, 'rm_escopeta', {agi: [3, 5], fue: [1, 2], cri: [1, 3]}, {sub: 'tirador', fam: 'escopeta', propia: true, tiro: 2, txt: 'Con luna roja los cañones laten. Remache dice que es el cristal. Remache no lo ha comprobado.'});
gear('rm_fusil', 'Fusil de grieta', 'arma', 5, 'rm_fusil', {agi: [5, 7], cri: [2, 4], dcr: [10, 20]}, {sub: 'tirador', fam: 'fusil', propia: true, tiro: 3, txt: 'Si lo miras de reojo cambia de color. Si lo miras de frente, se hace el tonto.'});
// ── mano secundaria ──
gear('escudo_tabla', 'Escudo de tablas', 'secundaria', 1, 'escudo', {agu: [1, 3], def: [2, 3]}, {sub: 'escudos'});
gear('escudo_guardian', 'Escudo del Guardián', 'secundaria', 2, 'escudo', {agu: [2, 4], fue: [1, 2], def: [3, 5]}, {sub: 'escudos', set: 'guardian'});
// ── abalorios ──
gear('trebol', 'Trébol de la suerte', 'abalorio', 1, 'abalorio', {cri: [1, 2]}, {txt: 'Tiene cuatro hojas. Casi.'});
gear('campanita_topo', 'Campanita del topo', 'abalorio', 2, 'campanita_topo', {agu: [2, 3], def: [2, 3]}, {txt: 'Suena sola cuando algo se mueve bajo tierra. O cuando tiene hambre.'});
gear('broche_prado', 'Broche de la Pradera', 'abalorio', 2, 'broche_prado', {agi: [2, 3], cri: [1, 2]}, {txt: 'Las flores siguen vivas. Miran un poco.'});
gear('brasa_viva', 'Brasa viva', 'abalorio', 2, 'abalorio', {int: [1, 3], dcr: [10, 18]}, {set: 'brasa'});
gear('ojo_mago', 'Ojo del Mago', 'abalorio', 5, 'abalorio', {int: [5, 5], cri: [4, 4]}, {unico: true, liga: 'al_recoger', precio: 0, txt: 'Lo soltó el mago cuando dejó de llover fuego.'});

// ── Consumibles (los de hoy conservan su id) ──
pila('bomba', 'Bomba', 'consumible', 'lanzables', 1, 'item_bomba', {uso: 'lanzar', dmg: 2, r: 26, txt: 'Mecha corta, ideas largas.'});
pila('fuego', 'Bola de fuego', 'consumible', 'lanzables', 1, 'item_fuego', {uso: 'lanzar', dmg: 1, r: 18});
pila('corazon', 'Corazón', 'consumible', 'pociones', 1, 'item_corazon', {uso: 'curar', txt: 'Cura un corazón.'});
pila('estrella', 'Estrella fugaz', 'consumible', 'pociones', 1, 'item_estrella', {uso: 'rapido', txt: 'Corres como el viento un rato.'});
pila('hongo', 'Hongo gigante', 'consumible', 'pociones', 1, 'item_hongo', {uso: 'gigante', txt: 'Te hace enorme un rato.'});
pila('pocion_roja', 'Poción roja', 'consumible', 'pociones', 1, 'pocion_roja', {uso: 'curar', precio: 3});
pila('pocion_verde', 'Poción verde', 'consumible', 'pociones', 1, 'pocion_verde', {uso: 'rapido', precio: 3});
pila('pocion_azul', 'Poción azul', 'consumible', 'pociones', 2, 'pocion_azul', {uso: 'gigante', precio: 8});
pila('pergamino_viento', 'Pergamino del viento', 'consumible', 'pergaminos', 2, 'pergamino', {uso: 'viento', precio: 10, txt: 'Léelo en voz alta y agárrate. El viento solo conoce una dirección: la Plaza.'});

// ── Materiales ──
pila('trigo', 'Trigo', 'material', 'cultivos', 1, 'trigo');
// lo que se cosecha en la parcela propia (lib/plaza-parcela.mjs, íconos en art/objetos/cultivos.py)
pila('zanahoria', 'Zanahoria', 'consumible', 'cultivos', 1, 'cu_zanahoria', {uso: 'rapido', precio: 2, txt: 'Corres más rápido. Nadie sabe si es por la vitamina o por el miedo al topo.'});
pila('tomate', 'Tomate', 'consumible', 'cultivos', 1, 'cu_tomate', {uso: 'curar', cura: 2, precio: 2, txt: 'Cura dos corazones. Todavía está tibio de sol.'});
pila('repollo', 'Repollo morado', 'consumible', 'cultivos', 1, 'cu_repollo', {uso: 'curar', cura: 4, precio: 3, txt: 'Cura cuatro corazones. No lo mires mucho: tiene cara de pensar.'});
pila('choclo', 'Choclo', 'consumible', 'cultivos', 2, 'cu_choclo', {uso: 'gigante', precio: 4, txt: 'Te hace enorme un rato. El invernadero queda muy cerca de los cultivos.'});
pila('madera', 'Madera', 'material', 'naturaleza', 1, 'madera');
pila('mineral', 'Hierro', 'material', 'naturaleza', 1, 'mineral', {precio: 2, txt: 'Pesado y terco. Sale en la Bruma y en las Ruinas.'});
pila('cobre', 'Cobre', 'material', 'naturaleza', 1, 'cobre', {precio: 2, txt: 'Liviano y tibio. Sale en la Pradera.'});
pila('plata', 'Plata', 'material', 'naturaleza', 2, 'plata', {precio: 3, txt: 'Brilla aunque no haya sol. Sale en las Ruinas.'});
pila('obsidiana', 'Obsidiana', 'material', 'naturaleza', 2, 'obsidiana', {precio: 3, txt: 'Vidrio negro de la Tierra Quemada. Corta.'});
pila('piedra_lunar', 'Piedra lunar', 'material', 'naturaleza', 3, 'piedra_lunar', {precio: 5, txt: 'Fría al tacto. Sale en el Cementerio y en la Guarida.'});
pila('calamina', 'Calamina', 'material', 'naturaleza', 2, 'calamina', {precio: 3, txt: 'Verde y blanda. Con cobre se vuelve latón. Sale en las Ruinas.'});
pila('sanguina', 'Sanguina', 'material', 'naturaleza', 3, 'sanguina', {precio: 6, txt: 'Late cuando la miras. Solo brota en el Cementerio con la luna roja.'});
pila('vidrio_grieta', 'Vidrio de grieta', 'material', 'naturaleza', 4, 'vidrio_grieta', {precio: 9, txt: 'Un pedazo de otro mundo. Cambia de color si nadie lo mira.'});
pila('bronce_campana', 'Bronce de campana', 'material', 'animales', 2, 'bronce_campana', {precio: 3, txt: 'Un trozo de la campana de un topo. Todavía vibra.'});
pila('lana_prado', 'Lana de pasto', 'material', 'animales', 2, 'lana_prado', {precio: 3, txt: 'Suave, verde y con una flor que nadie plantó.'});
pila('hierba_bruma', 'Hierba de bruma', 'consumible', 'pociones', 1, 'hierba', {uso: 'curar', cura: 2, precio: 1, txt: 'Huele a lluvia de otro mundo. Cura poquito, pero cura.'});
pila('pez', 'Pez plateado', 'material', 'animales', 1, 'pez', {precio: 2});
pila('diamante', 'Diamante', 'material', 'naturaleza', 2, 'item_diamante', {precio: 25, txt: 'Alguien lo escondió bien.'});
// ── Semillas, coleccionables, llaves, recetas, basura ──
pila('huevo', 'Huevo', 'semilla', 'crias', 1, 'item_huevo', {txt: 'Algo se mueve adentro.'});
pila('rosa', 'Rosa', 'coleccionable', 'regalos', 1, 'item_rosa', {uso: 'regalar', txt: 'Para alguien de la plaza.'});
pila('llave_bronce', 'Llave de bronce', 'llave', 'llaves', 1, 'llave', {precio: 2, txt: 'No dice de qué es. Las llaves nunca dicen.'});
pila('cofre_viejo', 'Cofre viejo', 'llave', 'cofres', 2, 'cofre', {uso: 'cofre', precio: 6, txt: 'Algo suena adentro. Podría ser el mismo cofre.'});
pila('receta_pan', 'Papel con una receta', 'receta', 'cocina', 2, 'pergamino', {uso: 'receta', precio: 4, txt: 'Tiene una mancha de aceite y letra de alguien con apuro.'});
// ── Lo que sale del horno caracol (lib/plaza-cocina.mjs, íconos en art/objetos/cocina.py) ──
for (const [id, name, q, txt] of [
  ['pl_pan', 'Pan de trigo', 1, 'Cruje. El caracol dice que él no ayudó.'],
  ['pl_tortilla', 'Tortilla de tomate', 2, 'Redonda, dorada y con muchas ganas de pelear.'],
  ['pl_ensalada', 'Ensalada del Huerto', 2, 'La ensalada no se hornea. El horno lo hizo igual.'],
  ['pl_sopa', 'Sopa de pescado', 2, 'El pescado te mira. Tú miras las vetas.'],
  ['pl_choclo', 'Choclo asado', 2, 'Ahora es de tamaño normal y sabe a fogata.'],
  ['pl_queque', 'Queque de zanahoria', 3, 'Uno no se come un queque a solas. Es la regla.'],
  ['pl_bota', 'Caldo de bota', 1, 'Tiene cordones. Nadie te va a seguir después de esto.'],
]) pila(id, name, 'consumible', 'platos', q, id, {uso: 'comer', precio: 4 + q * 2, txt});
// Los frascos no son objetos de la mochila: van en el perfil, y estas plantillas solo les dan nombre e ícono.
for (const [c, name, uso, txt] of [['agua', 'Frasco de la fuente', 'curar', 'Sabe a moneda.'], ['roja', 'Frasco rojo', 'curar', 'Aprendió de una poción roja y no se le olvidó.'], ['verde', 'Frasco verde', 'rapido', 'Burbujea cuando te quedas quieto.'], ['azul', 'Frasco azul', 'gigante', 'El frasco es chico. Lo demás no.']]) def('frasco_' + c, {name, cat: 'consumible', sub: 'frascos', q: 2, icon: 'frasco_' + c, uso, frasco: c, txt});
pila('bota_vieja', 'Bota vieja', 'basura', 'basura', 0, 'bota_vieja', {precio: 1, txt: 'Alguien la perdió en la fuente.'});

// ── Hogar: muebles (casa.fp = huella en casillas), paredes y suelos. costo = precio en la tienda; precio = lo que paga el vendedor. ──
const hogar = (id, name, sub, q, costo, casa, o = {}) => def(id, {name, cat: 'hogar', sub, q, costo, precio: Math.floor(costo / 4), casa, ...o});
// Colección Gato
hogar('sofa_gato', 'Sofá gato', 'muebles', 2, 120, {fp: [1, 3], sentar: true}, {col: 'gato', txt: 'Ronronea si te sientas encima.'});
hogar('puff_gato', 'Puf gato', 'muebles', 1, 40, {fp: [1, 1], sentar: true}, {col: 'gato', txt: 'Tiene orejas. No preguntes.'});
hogar('lampara_gato', 'Lámpara gato', 'decoracion', 1, 50, {fp: [1, 1], luz: true}, {col: 'gato', txt: 'Se prende si le tocas la cola.'});
hogar('mesita_gato', 'Mesita huella', 'muebles', 1, 45, {fp: [1, 1], superficie: 1}, {col: 'gato', txt: 'Una huella enorme. ¿De quién será?'});
hogar('alfombra_gato', 'Alfombra gato', 'decoracion', 1, 40, {fp: [2, 2], alfombra: true}, {col: 'gato', txt: 'Suave como una panza al sol.'});
// Colección Musgo
hogar('sofa_musgo', 'Sofá de musgo', 'muebles', 2, 120, {fp: [1, 3], sentar: true}, {col: 'musgo', txt: 'Con una gallina de peluche que nadie reclama.'});
hogar('lampara_hongo', 'Lámpara hongo', 'decoracion', 1, 50, {fp: [1, 1], luz: true}, {col: 'musgo', txt: 'Brilla como los hongos del bosque.'});
hogar('mesa_tronco', 'Mesa de tronco', 'muebles', 1, 45, {fp: [1, 1], superficie: 1}, {col: 'musgo', txt: 'Cuenta sus años en anillos.'});
hogar('helecho', 'Helecho en maceta', 'decoracion', 1, 35, {fp: [1, 1]}, {col: 'musgo', txt: 'Riégalo los martes.'});
hogar('alfombra_musgo', 'Alfombra de musgo', 'decoracion', 1, 40, {fp: [2, 2], alfombra: true}, {col: 'musgo', txt: 'Huele a lluvia en el bosque.'});
// Colección Gallina
hogar('sillon_huevo', 'Sillón huevo', 'muebles', 2, 70, {fp: [1, 1], sentar: true}, {col: 'gallina', txt: 'Alguien salió de aquí. Ahora te toca a ti.'});
hogar('lampara_gallina', 'Lámpara gallina', 'decoracion', 1, 50, {fp: [1, 1], luz: true}, {col: 'gallina', txt: 'Pone luz en vez de huevos.'});
hogar('mesa_granero', 'Mesa de granero', 'muebles', 1, 45, {fp: [1, 2], superficie: 2}, {col: 'gallina', txt: 'Roja como el granero de Doña Clara.'});
hogar('alfombra_paja', 'Alfombra de paja', 'decoracion', 1, 35, {fp: [2, 2], alfombra: true}, {col: 'gallina', txt: 'Trenzada con paja del huerto.'});
// Regalo y básicos: los trae la casa (sin precio, nunca en la tienda). superficie = hoyos para cosas chicas encima;
// chico = va encima de una mesa o en el piso; muro = se cuelga en la pared.
hogar('cama_campamento', 'Cama de campamento', 'muebles', 1, 0, {fp: [1, 2], sentar: true}, {col: 'regalo', txt: 'Para que descanses mientras armas tu casa.'});
hogar('trono_huesos', 'Trono de huesos', 'muebles', 3, 0, {fp: [1, 1], sentar: true}, {col: 'jefes', txt: 'Ya no camina. Casi nunca.'});
hogar('almena_torreon', 'Almena del Cabo', 'muebles', 3, 0, {fp: [2, 1], superficie: 2}, {col: 'jefes', txt: 'En los huecos caben dos cosas chicas. O dos arqueros muy chicos.'});
hogar('mesa', 'Mesa', 'muebles', 1, 0, {fp: [2, 1], superficie: 2}, {col: 'basicos'});
hogar('silla', 'Silla', 'muebles', 1, 0, {fp: [1, 1], sentar: true}, {col: 'basicos'});
hogar('repisa', 'Repisa', 'muebles', 1, 0, {fp: [1, 1], superficie: 1}, {col: 'basicos'});
hogar('baul', 'Baúl', 'muebles', 1, 0, {fp: [1, 1], superficie: 1}, {col: 'basicos'});
hogar('lampara_mesa', 'Lámpara de mesa', 'decoracion', 1, 0, {fp: [1, 1], chico: true, luz: true}, {col: 'basicos'});
hogar('tazon', 'Tazón', 'decoracion', 1, 0, {fp: [1, 1], chico: true, vapor: true}, {col: 'basicos'});
hogar('planta_chica', 'Planta chica', 'decoracion', 1, 0, {fp: [1, 1], chico: true}, {col: 'basicos'});
hogar('alfombra_basica', 'Alfombra trenzada', 'decoracion', 1, 0, {fp: [2, 1], alfombra: true}, {col: 'basicos'});
hogar('cuadro', 'Cuadro', 'decoracion', 1, 0, {fp: [1, 1], muro: true}, {col: 'basicos'});
// Paredes y suelos. retirado: ya no sale en la tienda (todavía no tiene su versión en la casa nueva).
hogar('pared_gato', 'Papel de rayas gato', 'paredes', 1, 30, {pared: 'gato'}, {col: 'gato', retirado: true});
hogar('pared_hojas', 'Papel de hojas', 'paredes', 1, 30, {pared: 'hojas'}, {col: 'musgo'});
hogar('pared_cuadros', 'Papel de cuadritos', 'paredes', 1, 30, {pared: 'cuadros'}, {col: 'gallina', retirado: true});
hogar('pared_tablas', 'Tablas de madera', 'paredes', 1, 30, {pared: 'tablas'}, {retirado: true});
hogar('pared_neon', 'Papel neón', 'paredes', 1, 30, {pared: 'neon'});
hogar('piso_baldosa', 'Baldosa crema', 'suelos', 1, 30, {piso: 'baldosa'});
hogar('piso_pasto', 'Piso de pasto', 'suelos', 1, 30, {piso: 'pasto'}, {col: 'musgo', retirado: true});
hogar('piso_paja', 'Piso de paja', 'suelos', 1, 30, {piso: 'paja'}, {col: 'gallina', retirado: true});
hogar('piso_ajedrez', 'Piso de ajedrez', 'suelos', 1, 30, {piso: 'ajedrez'}, {retirado: true});
hogar('piso_neon', 'Piso neón', 'suelos', 1, 30, {piso: 'neon'});

// ── Armaduras de minerales (lib/plaza-armaduras.mjs) ──
for (const [id, name, slot, q, icon, st, o] of PIEZAS_ARMADURA) gear(id, name, slot, q, icon, st, {arm: o.arm, txt: o.txt});

for (const t of Object.values(T)) if (t.icon === undefined) delete t.icon;
export const TEMPLATES = T;

export const SETS = {
  guardian: {name: 'Guardián de la Fuente', bonus: {2: {def: 3}, 4: {def: 3, agu: 4}}, especial: 'escudo', especialTxt: 'El primer golpe de cada oleada rebota en tu escudo.'},
  bosque: {name: 'Andanzas del Bosque', bonus: {2: {vel: 5}, 4: {agi: 3, vel: 5}}, especial: 'hojas', especialTxt: 'Al rodar dejas hojas que cortan.'},
  brasa: {name: 'Brasa Eterna', bonus: {2: {cri: 4}, 4: {dcr: 25}}, especial: 'quema', especialTxt: 'Tus críticos queman.'},
};

export const SUFFIXES = [
  {name: 'del Oso', st: ['fue', 'agu']},
  {name: 'del Halcón', st: ['agi', 'cri']},
  {name: 'del Búho', st: ['int', 'agu']},
  {name: 'del Zorro', st: ['agi', 'vel']},
  {name: 'del Tigre', st: ['fue', 'cri']},
  {name: 'de la Liebre', st: ['vel', 'agu']},
];

export const LEGACY = {bomba: 'bomba', fuego: 'fuego', corazon: 'corazon', estrella: 'estrella', hongo: 'hongo', rosa: 'rosa', diamante: 'diamante', huevo: 'huevo', espada: 'espada_piedra'};

// Si un único viejo ya existe (antes podía haber varias espadas), quien tenía otra recibe esto en su lugar.
export const LEGACY_FALLBACK = {espada_piedra: 'arco_halcon'};

export const SPAWN_POOL = ['bomba', 'fuego', 'corazon', 'estrella', 'hongo', 'rosa', 'trigo', 'madera', 'mineral', 'pez', 'bota_vieja', 'pocion_roja', 'pocion_verde', 'casco_cuero', 'guantes_trabajo', 'botas_camino', 'anillo_cobre', 'trebol', 'llave_bronce', 'espada_palo', 'honda', 'lanza_cana', 'hacha_lenador'];
export const PRIZE_POOL = ['yelmo_hierro', 'collar_musgo', 'hombreras_guardian', 'capa_bosque', 'guantes_bosque', 'pantalones_bosque', 'anillo_brasa', 'escudo_guardian', 'brasa_viva', 'pocion_azul', 'pergamino_viento', 'receta_pan', 'diamante', 'cofre_viejo', 'botas_viento', 'capa_brasa', 'espada_hierro', 'arco_musgo', 'ballesta', 'baston_musgo', 'espada_brasa', 'lanza_guardian'];
