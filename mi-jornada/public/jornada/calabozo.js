// Calabozo: zona de batalla bajo el castillo. 5 oleadas y el guardián de piedra.
// La partida corre entera en el navegador; el servidor abre la partida (t:'calabozo') y la paga una vez (t:'calabozoFin').
// Arte: Dungeon Gathering y zombis de SnowHex; la gárgola y el guardián se pintan en código con la misma paleta.
import * as cr from './plaza-cristal.mjs'; // las piezas de la interfaz, las mismas de la Plaza
import {CAL_MONEDA_PISO, CAL_MONEDA_JEFE, MAZMORRAS} from './plaza-calabozo.mjs?v=c22';
import {RANGO_Q} from './plaza-botin.mjs?v=c13';
import {pixelCalabozo, fogonazo, propsCalabozo} from './calabozo-pixel.js?v=3';
import {combateMazmorra, golpeMazmorra} from './plaza-stats.mjs?v=c7';
import {armaDeTpl, recoger, cambiar} from './calabozo-armas.js?v=1';
import {ARMA_INICIAL, etapaDe, escalaPiso, generarPiso, ofertaCofre, armaElite, armaSecreta, armaJefeEtapa, armaTienda, semillaPiso, PISOS_ETAPA, esFinal} from './plaza-descenso.mjs?v=c39';
import {EXTRAS, CAMINOS, ofertaCaminos, aplicarCamino, precios} from './plaza-roguelike.mjs';
import {MERCADER} from './plaza-mundo.mjs';
import {presoDe, perdido} from './plaza-vecinos.mjs';
import {cajaJaula, dibujarJaula, dibujarSueloJaula} from './calabozo-jaula.mjs';
import {pintarSala as pintarGrieta, pilar as pilarGrieta, rejas as rejasGrieta, cuadroFuente, FUENTE, EFECTOS, PIEZAS as PZG} from './calabozo-grieta.js?v=21';
import {CUARTEL, SALAS_FORTALEZA} from './plaza-salas-fortaleza.mjs';
import {SALAS_CRIPTA} from './plaza-salas-cripta.mjs';
import {crearCocina, HOJA_INF} from './calabozo-aceite.mjs?v=1'; // la cocina del Infierno: aceite, fuego que camina y muebles
import {crearLuz, LUZ as LUZ_CAT, HOJA_CAT} from './calabozo-luz.mjs?v=1'; // la luz de la Catedral y sus muebles
import {crearCortejo} from './calabozo-cortejo.mjs'; // Don Largo, el otro jefe de la Cripta
import {crearVitriel} from './calabozo-vitriel.mjs'; // Vitriel, el otro jefe de la Catedral
import {crearBerta} from './calabozo-berta.mjs'; // el Capitán Salva y Berta, el otro jefe de la Fortaleza
import {crearDemonio} from './calabozo-demonio.mjs'; // El Hambre, que sale después del Chef
import {crearFemur} from './calabozo-femur.mjs?v=1'; // el perro del Rey en la segunda vuelta
import {PIJAMA, GORROS, invitar} from './calabozo-pijamada.mjs'; // la segunda vuelta de la Cripta: visitas, gorros y gente durmiendo
import {crearSueno} from './calabozo-sueno.mjs?v=1';
import {crearCanones} from './calabozo-canon.mjs?v=1'; // los cañones de la Fortaleza
import {crearEspeciales, HOJA_ESP} from './calabozo-especiales.mjs?v=1'; // altares, desafíos, tratos, entradas y secretas
import {mundoPieza, pilarPieza, pinchosPieza, losaPieza, hoyosPieza, muretePieza, troneraPieza, rajaPieza, rajaLado, hiedraPieza, bordesInfierno, vanoInfierno} from './calabozo-piezas.js?v=1';
import {amparoHasta, RODAR_MS} from './plaza-armas.mjs';
import {puertas as puertasDe, HOYO, enRect, geoSala} from './plaza-salas.mjs?v=c22';
import {miembrosDe, enVista, despiertan, trasCaida, CAIDAS_MAX, BOLA_R} from './plaza-guarida.mjs?v=c36';
import {dibujarFogata, luzFogata, brasasHud, dibujarHieloSuelo, rajaMuro, dibujarEscarabajo, ESC_MS, dibujarFlor, avisoPuno, dibujarPuno, FLOR_MS, PUNO_FIN, PUAS_Q, huecoPua, dibujarPua, nivelPua, dibujarBola, dibujarInterruptor, dibujarTele, dibujarTurista, dibujarLanzado, TUR_MS, dibujarEspiritu, APAGA, VUELVE, ESP_MS, dibujarLava, dibujarPuente, dibujarGolem, avisoGolem, GOLEM_MS, dibujarColoso, dibujarMano, avisoMano, COLOSO_MS} from './calabozo-guarida.js?v=23';
import {PODERES} from './plaza-legendarias.mjs';
import {dibujarEfecto as dibujarPieza, sumarPieza, piezasDe, dibujarFranja, dibujarHaz, css as cssFx, GAMAS} from './calabozo-efectos.mjs?v=1'; // todos los efectos, de una sola familia
import {crearSonidoArmas, sonidoSale} from './armas-sonido.mjs?v=1'; // lo que suena al pegar y disparar: grabaciones reales por tipo de arma
import * as SK from './plaza-sk.js?v=4'; // las armas de fuego: en la mano, balas, fogonazos e impactos
import {recibeBicho, caeBicho, sonMuere, cosasBichos, precargarBichos, QUIENES} from './calabozo-bichos.mjs';
import {NUEVOS, CLASICOS, pensar, devuelve, dibujarNuevo, dibujarQueda, dibujarPrisa, PRISA, cubierto} from './calabozo-enemigos.mjs?v=4';
import {JEFES, CUADROS, pensar as pensarJefe, tiron, dibujarJefe as dibujarPropio, caraDe, barajar, focos, memoriaRey, hoyosDe, cayoEn, SITIOS_HOYO, SITIOS_MANO, SITIOS_GUARDIA, aturdirRey, SITIOS_BARRIL, REY, dejarHueso, dibujarTumba, dibujarPalma, TORRE, celdasDe, lugar, salidaDe, botar, filaDesfile, subeDesfile, pegaDesfile, dibujarBloque, avisoBloque, fichaDe, VUELTAS, OTROS} from './calabozo-jefes.mjs?v=7'; // el Rey Huesardo, el Cabo Torreón y el Chef Tizón
import {limpio, bufPush, bufEn, ajustarReloj, RETRASO, CADA_MS, YO_MS} from './calabozo-red.mjs?v=1';
import {INTRO, capaIntro, barraJefe, letrasEn} from './calabozo-intro.mjs?v=4';
import {dibujarEstallido, dibujarNumero, dibujarOnda, estiloGolpe, PESO, dibujarGolpe} from './calabozo-golpe.mjs?v=6';
import {crearPlato, pideCorazon} from './calabozo-plato.mjs'; // lo que comiste en el fogón de Huesitos
import {geoGolpe, tocaGolpe, movDe, danoMaz, danoEspecial, ARCO_LLENO, vigente, pesoGolpe, sumaAguante, AGUANTE, topeAguante, ESQUIVE, esquivePerfecto, SALIDA, haySalida, pausaGolpe, LEJOS, nuevoParry, pasoParry, golpeParry, imparable, laserVivo, tocaLaser, anguloLaser, CULATA, pegado, danoCulata, RELEVO, cierraCombo, hayRelevo} from './calabozo-combate.mjs?v=4';
import {HACHA, lanzarHacha, llamarHacha, clavarHacha, pasoHacha, imanHacha, blancoHacha, caeHacha, presaHacha, saltarHacha} from './calabozo-hacha.mjs?v=2'; // el hacha que se lanza y vuelve
import {BENDICIONES, COMBOS, FAMILIAS, familiasDe, combosDe, pactosDe, ofrecerBend, tomarBend, valorBend, cartaBend, parDe, REBOTE_K, RAYO_K} from './plaza-bendiciones.mjs?v=9';
import {MONTURAS} from './plaza-monturas.mjs';
import * as MASC from './plaza-mascotas.js?v=12';
import {MASCOTA, nuevaMascota, seguir as seguirMasc} from './plaza-mascotas.mjs?v=6';
import {ESTADO, prende, reaccion, puedeHelar, pedazos, dibujarHelado, dibujarQuema, dibujarVeneno} from './calabozo-estados.mjs?v=1'; // quemar, envenenar, congelar y lo que pasa cuando se juntan
import {COSAS, SUERTE_COSA, cualCosa, nuevaCosa, listaCosa, cargarCosa, pintarCosas, dibujarParaguas, dibujarSello} from './calabozo-cosas.mjs?v=1'; // cachivaches de la oficina: el objeto que se usa con un botón
import {corazaJefe, vidaBase, ZARPA, zarpea, turnosZarpa, avisoZarpa, topeVivos, topeGolpe, alivio, PASTA, tocaPasta, hacerDe, hojaDe, dibujarPasta, dibujarTinta} from './calabozo-dureza.mjs?v=2'; // vida, zarpazo y los de otra pasta
import {repartirTumbas, dibujarTumbaAmigo, epitafio} from './plaza-tumbas.mjs?v=1'; // donde cayó alguien
import {dibujarLaser, puas} from './calabozo-laser.mjs?v=1';
import {SIGNOS, LADO_SIGNO} from './calabozo-signos.mjs'; // los dibujos de los botones
import {crearManiobras, poseManiobra, poseArma} from './calabozo-maniobra.mjs?v=3'; // lo que hace cada familia con el botón de la especial
import {CARGADOR, tiroJusto, ARCO_JUSTO} from './calabozo-maniobras.mjs?v=2';
import {crearBrazo, poseHacha} from './calabozo-brazo.mjs?v=1'; // el brazo que lanza, llama y atrapa
import {pintarIconos} from './calabozo-iconos.mjs?v=1'; // medallas de las bendiciones
import {crearPatio, SALA_PATIO, MUNECO} from './calabozo-patio.mjs?v=2'; // el patio de práctica
import {crearMuerte, culpable, claveJefe, cuentas, QUIEN} from './calabozo-muerte.mjs?v=5'; // la pantalla de muerte: quién fue y qué llevabas
import {crearTienda, BAZAR} from './calabozo-tienda.mjs?v=3'; // el bazar de Panchito
import {PUESTA_DE, puestasDe, limpiarPuestas, crearVestidor} from './calabozo-puestas.mjs?v=2'; // las bendiciones se te ven encima
// Catedral: arte propio (art/catedral). Un fondo por tipo de sala, lo suelto, y Kiki en una hoja de 72×64 con los pies en (36, 50)
const CAT_SALAS = ['nave', 'vitrales', 'biblioteca', 'campanario', 'abismo', 'jefe', 'fuente'];
const CAT = [...CAT_SALAS.map((n) => 'sala-' + n), 'sala-vigilia', 'haces', 'muebles', 'puerta-n', 'puerta-o', 'puerta-s', 'campana', 'fuente', 'explosion', 'pilar-bala', 'ojo-aro', 'ojo-punta', 'bala-gato', 'corazon', 'bomba-grande', 'aro', 'bomba', 'estalla', 'rayo'];
// cuadros de cada tira: ancho del cuadro
const CAT_FW = {'bala-gato': 20, corazon: 24, aro: 20, bomba: 18, estalla: 26, rayo: 60, explosion: 48, fuente: 64};
const CAT_VELAS = {nave: [0, 144, 240, 384], biblioteca: [144, 240], abismo: [192], jefe: [0, 384, 164, 220], fuente: [48, 192, 336]}; // dónde titilan las velas del muro
const KIKI = {quieta: 0, varita: 1, corte: 2, bombas: 3, rie: 4, muere: 5}; // filas; la segunda fase, seis más abajo

const W0 = 384, H0 = 224, T = 48; // sala de siempre en pixeles (de ella sale el zoom); T = alto del muro de arriba
const PILARES4 = [[124, 118], [260, 118], [124, 176], [260, 176]], PILARES6 = [...PILARES4, [64, 147], [320, 147]];
let PILARES = PILARES4, OLAS = null; // según la mazmorra elegida
// z zombi · r zombi rojo rápido · G zombi de piedra · g gárgola · o orco · a soldado arquero · b monstruo de sangre · d demonio · i brujo de fuego
// k kamikaze · e escudero · v invocador · f francotirador
// La fortaleza conserva las oleadas de siempre.
const LUZ_FRACTURA = {templo: '#7480c8', paramo: '#c08e98'}; const LUZ_TRAMO = {taller: '#b4a8a0', fraguas: '#e0a898'}; // la Guarida larga: el Taller tiene luz de lámparas, no de noche
// las fracturas de la Grieta traen la luz de su mundo
const ARTE = (z) => z === 'grieta' || z === 'guarida'; // dungeons con arte propio (calabozo-grieta.js)
const OLAS_DE = {
  cripta: [['z', 'z', 'z'], ['z', 'r', 'z', 'k'], ['z', 'r', 'k', 'r', 'z'], ['G', 'z', 'v', 'k', 'z'], ['G', 'z', 'r', 'v', 'k', 'r']],
  fortaleza: [
    ['z', 'z', 'e', 'o'],
    ['z', 'b', 'k', 'a', 'f'],
    ['o', 'b', 'e', 'a', 'k', 'g'],
    ['d', 'b', 'f', 'e', 'o', 'v', 'k'],
    ['G', 'd', 'b', 'e', 'f', 'k', 'a', 'v'],
  ],
  catedral: [['P', 'P', 'P'], ['P', 'P', 'O'], ['P', 'P', 'P', 'O'], ['O', 'P', 'P', 'O'], ['O', 'P', 'O', 'P', 'P']],
  grieta: [['n', 'n', 'n'], ['n', 'w', 'n', 'k'], ['n', 'u', 'n', 'w'], ['u', 'n', 'w', 'n', 'k'], ['u', 'w', 'n', 'u', 'w', 'n']],
  guarida: [['q', 'q', 'h'], ['q', 'u', 'q', 'k'], ['h', 'u', 'q', 'u'], ['u', 'q', 'u', 'h', 'k'], ['u', 'q', 'q', 'u', 'h', 'q']],
  infierno: [['d', 'i', 'e', 'k'], ['d', 'b', 'i', 'f', 'k', 'e'], ['d', 'v', 'i', 'b', 'g', 'f', 'k'], ['d', 'i', 'e', 'd', 'f', 'g', 'k', 'v'], ['d', 'd', 'i', 'e', 'f', 'b', 'v', 'k', 'k']],
};
OLAS = OLAS_DE.fortaleza;
// hoja del infierno (calabozo/infierno.png): [x, y, ancho, alto]
const INF = {piso: [[7, 7], [48, 7], [89, 7]], grieta: [[130, 7], [171, 7], [212, 7]], muro: [38, 48, 47, 53], rejaC: [131, 72, 57, 53], rejaA: [192, 72, 57, 53],
  lava: [[6, 131, 58, 57], [130, 131, 58, 57]], pilar: [[10, 192, 21, 56], [40, 192, 20, 56]], cadena: [[71, 192, 5, 24], [87, 192, 5, 26], [111, 192, 5, 30], [136, 192, 5, 31]],
  huesos: [[164, 194, 28, 26], [194, 194, 28, 26], [226, 198, 27, 22]], brasero: [71, 102, 134, 165, 197], escombro: [[7, 111, 37, 14], [48, 113, 37, 12], [89, 109, 37, 16]]};
const CHARCOS = [{x: 20, y: 52}, {x: 306, y: 52}], BRASEROS = [100, 146, 238, 284];
const FLOR_HP = 190, SEMI_HP = {flor: 190, golem: 230}, SEMI_NOM = {flor: 'La Flor', golem: 'Gólem de magma'}; // semijefes de la Guarida larga
const JEFE_NOM = {catedral: 'Kiki, la ídola', ...Object.fromEntries(Object.entries(JEFES).map(([k, q]) => [k, q.nombre])), grieta: 'La Fuente Oscura', guarida: 'El Coloso', guardianViejo: 'El Guardián de los Faroles'};
const LUZ = {catedral: '#d2d0ee', cripta: '#6f8f86', fortaleza: '#a99fc9', infierno: '#a89290', grieta: '#8f80c0', guarida: '#9aa8e2'};
const ENEM = {
  muneco: MUNECO,
  ...NUEVOS, // monaguillo, vitral, sepulturero y mano de tumba (calabozo-enemigos.mjs)
  z: {hp: 5, vel: 30, r: 6, dano: 0.5},
  r: {hp: 3, vel: 54, r: 6, dano: 0.5},
  G: {hp: 22, vel: 20, r: 10, dano: 1.5, esc: 1.5},
  g: {hp: 4, vel: 34, r: 6, dano: 0.5},
  o: {hp: 12, gru: 'ogru', grita: 'ogolpe', muere: 'omuere', vel: 26, r: 7, dano: 1, spr: 'orco', prep: 480, alcance: 22},              // bruto: hachazo
  a: {hp: 5, gru: 'agru', muere: 'amuere', vel: 32, r: 6, dano: 1, tirador: true},                      // guarda distancia y dispara flechas
  b: {hp: 6, gru: 'bgru', grita: 'bchillido', muere: 'bmuere', vel: 40, r: 6, dano: 0.5, spr: 'sangre', prep: 520, embiste: true},           // se lanza en línea recta
  d: {hp: 16, gru: 'dgru', grita: 'dcarga', muere: 'dmuere', vel: 24, r: 8, dano: 1.5, spr: 'demonio', prep: 650, alcance: 26, area: 30}, // élite: corte en círculo
  P: {hp: 10, vel: 30, r: 7, dano: 0.5},  // pilar vivo: duerme como columna, sale y avanza a saltos
  O: {hp: 14, vel: 30, r: 9, dano: 1}, // ojo alado: aros, puntas y picada
  i: {hp: 7, gru: 'agru', muere: 'amuere', vel: 30, r: 6, dano: 1, tirador: true, abanico: 3},                 // brujo: tres bolas de fuego en abanico
  k: {hp: 2, vel: 64, r: 6, dano: 1, prep: 560, explota: 34},                                                             // kamikaze: corre, parpadea y explota
  e: {hp: 11, gru: 'agru', muere: 'amuere', vel: 24, r: 7, dano: 0.5, prep: 420, alcance: 22, escudo: true},       // escudero: bloquea de frente, hay que rodearlo
  v: {hp: 9, gru: 'agru', muere: 'amuere', vel: 28, r: 6, dano: 0.5, invoca: true},                          // invocador: llama zombis cada tanto
  f: {hp: 5, gru: 'agru', muere: 'amuere', vel: 26, r: 6, dano: 1, tirador: true, franco: true},                // francotirador: línea larga y flecha muy rápida
  c: {hp: 6, vel: 22, r: 6, dano: 0.5},  // cráneo: guarda distancia y suelta almas en anillo, espiral o ráfaga
  T: {hp: 6, vel: 66, r: 6, dano: 0},    // duende del tesoro: huye soltando monedas; si lo atrapas deja un cofre
  m: {hp: 9, vel: 20, r: 7, dano: 0.5},  // limo: lento, deja charcos de veneno y al morir revienta en gotas
  // la Grieta de los Mundos (arte prestado de otros juegos, ver calabozo/grieta/LEEME.md)
  n: {hp: 5, gru: 'bgru', grita: 'bchillido', muere: 'bmuere', vel: 34, r: 7, dano: 0.5, spr: 'tortuga', prep: 520, embiste: true},          // tortuguita: se hace bolita y sale rodando
  u: {hp: 22, gru: 'dgru', grita: 'dcarga', muere: 'dmuere', vel: 24, r: 10, dano: 1.5, spr: 'trigenbu', prep: 650, alcance: 30, area: 34, esc: 2.4}, // élite: tridente en círculo
  w: {hp: 9, gru: 'agru', muere: 'amuere', vel: 0, r: 11, dano: 0.5, spr: 'arbusto', tirador: true, abanico: 3, orbe: 'rojo', fijo: true, esc: 1.8}, // arbusto escarlata: no se mueve, escupe abanicos rojos
  // la Guarida de las Linternas
  q: {hp: 6, gru: 'bgru', muere: 'bmuere', vel: 96, r: 8, dano: 0.5, spr: 'tortuga', bola: true},                         // bola de concha: rebota por la sala; tras cuatro rebotes se marea
  h: {hp: 10, muere: 'amuere', vel: 0, r: 10, dano: 1, fijo: true, cristal: true},                                       // cristal de hielo: levanta una hilera de hielo hacia ti
  L: {hp: 8, gru: 'agru', muere: 'amuere', vel: 22, r: 7, dano: 0.5, linterna: true, tirador: true, abanico: 3, orbe: 'alma'}, // linterna viva: duerme como farol; si te acercas, la golpeas o pasa un rato, despierta y escupe fuego azul
  E: {hp: 9, vel: 34, r: 8, dano: 1, escarabajo: true, gru: 'bgru', muere: 'bmuere'},
  F: {hp: 10, vel: 26, r: 7, dano: 1, esc: 2.4, espiritu: true, gru: 'agru', muere: 'amuere'},                         // espíritu de fuego: prendido tira bolas de fuego; bajo el 40% se apaga, rueda y embiste; si no lo rematas se vuelve a prender
  C: {hp: 10, vel: 26, r: 7, dano: 1, esc: 2.4, espiritu: true, frio: true, gru: 'agru', muere: 'amuere'},               // el mismo de llama fría: abanico de tres llamas que te ponen lento
  K: {hp: 10, vel: 22, r: 7, dano: 1, esc: 2, turista: true, gru: 'agru', muere: 'amuere'},                                      // turista zanahoria: flash de cámara si la miras, lanza cosas en arco y dispara lejos con el catalejo                                   // escarabajo lunar: corre como bicho, se entierra y sale a tu lado; de pie corta girando y embiste
};
// hojas de los enemigos (Tiny RPG Character Asset Pack): cuadros de 72×46; fila y cantidad de cuadros por animación; cx/fy = centro y pies dentro del cuadro
const SPR = {
  orco: {cx: 35, fy: 35, idle: [0, 6], walk: [1, 8], attack01: [2, 6], attack02: [3, 6], hurt: [4, 4], death: [5, 4]},
  sangre: {cx: 32, fy: 36, idle: [0, 6], walk: [1, 8], attack01: [2, 8], attack02: [3, 8], hurt: [4, 4], death: [5, 4]},
  demonio: {cx: 33, fy: 37, idle: [0, 6], walk: [1, 8], attack01: [2, 7], attack02: [3, 7], hurt: [4, 4], death: [5, 4]},
  tortuga: {w: 48, h: 48, cx: 24, fy: 44, idle: [0, 3], walk: [1, 3], attack01: [2, 7], attack02: [3, 6], hurt: [4, 2], death: [5, 4]},
  trigenbu: {w: 88, h: 92, cx: 44, fy: 88, idle: [0, 7], walk: [1, 8], attack01: [2, 5], attack02: [3, 5], hurt: [4, 2], death: [5, 4]},
  arbusto: {w: 80, h: 64, cx: 40, fy: 62, idle: [0, 4], walk: [0, 4], attack01: [1, 4], attack02: [2, 4], attack03: [3, 4], hurt: [4, 1], death: [5, 4]},
};
const JEFE_HP = 190;
// Prueba de identidad: el calabozo está debajo de la oficina. Solo con ?cocina en la dirección.
const COCINA = typeof location !== 'undefined' && new URLSearchParams(location.search).has('cocina');
const PIEL_COCINA = {z: 'taza', m: 'tupper', k: 'lata', i: 'micro'}; // cada enemigo de cocina usa la conducta de uno que ya existe
const A_COCINA = {z: 'z', r: 'z', g: 'z', o: 'z', e: 'z', G: 'm', m: 'm', c: 'm', v: 'm', P: 'm', O: 'm', k: 'k', b: 'k', a: 'i', f: 'i', i: 'i', d: 'i'};
const QCOL = ['#a3a7c2', '#fff8e6', '#9be7a0', '#5fb0e6', '#c07ef0', '#f7c548'];
const QSON = ['comun', 'comun', 'raro', 'raro', 'epico', 'legendario'];
const PAL = {o: '#231f30', d: '#4a4f6b', s: '#7d86a6', l: '#b3bad1', w: '#e2e6f2', r: '#b4573a', R: '#e8894a', e: '#ffd86b', m: '#5e7f4a'};
const PAL_JEFE = {cripta: {...PAL, d: '#3d5a4a', s: '#6b8f72', l: '#9fbf96', m: '#8fbf5a', e: '#d8ff8a'}, infierno: {...PAL, d: '#4a2426', s: '#7a3a34', l: '#b0584a', w: '#ffd0a0', r: '#ff8a3a', R: '#ffd24a', e: '#fff1a0', m: '#e0482e'}};

const cargar = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angDif = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// Silueta blanca del sprite (destello al recibir un golpe); se pinta una vez por imagen.
const BLANCOS = new WeakMap();
function blanco(img) {
  let c = BLANCOS.get(img); if (c) return c;
  c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  BLANCOS.set(img, c); return c;
}
// Reliquias: objetos de la partida en los altares (estilo Isaac). Solo duran la partida. q: rareza (3 rara, 4 épica, 5 legendaria).
const RELIQ = [
  {k: 'colmillo', nom: 'Colmillo Maldito', txt: '+25% de daño', q: 3, ico: ['..ww..', '.wwww.', '.wwww.', '.wwww.', '..www.', '..ww..', '..wr..', '...r..'], pal: {w: '#f2ead8', r: '#d83a3a'}},
  {k: 'ojo', nom: 'Ojo del Cuervo', txt: '+12% de crítico', q: 3, ico: ['..kkkk..', '.kwwwwk.', 'kwwppwwk', 'kwpkkpwk', 'kwwppwwk', '.kwwwwk.', '..kkkk..'], pal: {k: '#2a2238', w: '#f2ead8', p: '#9a4fd8'}},
  {k: 'botas', nom: 'Botas de Ceniza', txt: '+15% de velocidad', q: 3, ico: ['.bbb....', '.bbb....', '.bbb....', '.bbb....', '.bbbbb..', 'bbbbbbb.', 'fffffff.'], pal: {b: '#8a8fa8', f: '#ff8a3a'}},
  {k: 'reloj', nom: 'Reloj de Arena', txt: 'La racha dura el doble', q: 3, ico: ['ggggggg', '.yyyyy.', '..yyy..', '...y...', '..y.y..', '.yyyyy.', 'ggggggg'], pal: {g: '#a8743a', y: '#ffe08a'}},
  {k: 'calavera', nom: 'Calavera Risueña', txt: 'Críticos +60% de daño', q: 4, ico: ['.wwwww.', 'wwwwwww', 'wkkwkkw', 'wwwwwww', '.wwkww.', '.w.w.w.'], pal: {w: '#f2ead8', k: '#2a2238'}},
  {k: 'piedra', nom: 'Corazón de Piedra', txt: '+1 corazón y te cura', q: 4, ico: ['.ss.ss.', 'sssssss', 'slsssss', 'sssssss', '.sssss.', '..sss..', '...s...'], pal: {s: '#c04a5a', l: '#ffb0b8'}},
  {k: 'vela', nom: 'Vela Eterna', txt: '+1 escudo', q: 4, ico: ['...f...', '..fyf..', '...f...', '..www..', '..www..', '..www..', '.ttttt.'], pal: {f: '#ff8a3a', y: '#ffe08a', w: '#e8e0f0', t: '#7a5a3a'}},
  {k: 'corona', nom: 'Corona de Huesos', txt: 'Cada 4 bajas: +½ corazón', q: 5, ico: ['w..w..w', 'ww.w.ww', 'wwwwwww', 'wrwgwrw', 'wwwwwww'], pal: {w: '#f2ead8', r: '#d83a3a', g: '#4fc06a'}},
];
// letreros de las salas optativas: moneda (tienda), calavera (desafío) y llama en un cuenco (trato)
const LETREROS = {
  tienda: [['..aaaa..', '.abbbba.', 'abbccbba', 'abcbbbba', 'abcbbbba', 'abbccbba', '.abbbba.', '..aaaa..'], {a: '#2a6fd0', b: '#4fa8ff', c: '#d4f0ff'}],
  reto: [['.aaaaaa.', 'abbbbbba', 'abbbbbba', 'accbbcca', 'accbbcca', 'abbccbba', '.bbbbbb.', '.b.bb.b.'], {a: '#c8bfae', b: '#f2ead8', c: '#7a1f2e'}],
  rescate: [['.aaaaaa.', 'abababab', 'a.b..b.a', 'a.b..b.a', 'a.bccb.a', 'a.bccb.a', 'a.b..b.a', 'aaaaaaaa'], {a: '#9fb0bd', b: '#646c8c', c: '#ffc940'}],
  trato: [['...a....', '..aa.a..', '.abba...', '.abcba..', '..bccb..', 'd.bccb.d', 'deeeeeed', '.dddddd.'], {a: '#8a3ad8', b: '#c07ef0', c: '#f6dcff', d: '#6b4a3a', e: '#a8744e'}],
};
const DIG = {0: ['xxx', 'x.x', 'x.x', 'x.x', 'xxx'], 1: ['.x.', 'xx.', '.x.', '.x.', 'xxx'], 2: ['xxx', '..x', 'xxx', 'x..', 'xxx'], 3: ['xxx', '..x', '.xx', '..x', 'xxx'], 4: ['x.x', 'x.x', 'xxx', '..x', '..x'], 5: ['xxx', 'x..', 'xxx', '..x', 'xxx'], 6: ['xxx', 'x..', 'xxx', 'x.x', 'xxx'], 7: ['xxx', '..x', '..x', '.x.', '.x.'], 8: ['xxx', 'x.x', 'xxx', 'x.x', 'xxx'], 9: ['xxx', 'x.x', 'xxx', '..x', 'xxx']};
const HORDA = {o: 0.85, d: 1, G: 1, O: 0.9}, hordaHp = (k) => HORDA[k] ?? 0.7; // vida de los monstruos de sala (vienen en hordas)
const RACHA_TXT = [[25, '¡DIVINO!'], [20, '¡INHUMANO!'], [16, '¡DESATADO!'], [12, '¡LEYENDA!'], [8, '¡IMPARABLE!'], [5, '¡MASACRE!'], [3, '¡COMBO!']];
// Pixel art desde filas de letras (paleta PAL) con contorno automático.
function pintar(filas, pal = PAL) {
  const h = filas.length, w = Math.max(...filas.map((f) => f.length)), c = document.createElement('canvas');
  c.width = w + 2; c.height = h + 2; const g = c.getContext('2d'), lleno = (x, y) => filas[y]?.[x] && filas[y][x] !== '.';
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (lleno(x, y)) { g.fillStyle = pal[filas[y][x]]; g.fillRect(x + 1, y + 1, 1, 1); }
    else if (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)) { g.fillStyle = PAL.o; g.fillRect(x + 1, y + 1, 1, 1); }
  }
  return c;
}
const GUARDIAN = [
  '.........llll.........',
  '.......lsssssssl......',
  '......lssseeessss.....',
  '......ssssrRrssss.....',
  '.......dssssssssd.....',
  '...lll.ddsssssdd.lll..',
  '..lsssllsssssssslsssl.',
  '.lssrsssslllllssssrssl',
  '.sssRrssslwwwlssssRsss',
  '.ssssssssllelssssssss.',
  '.dsssmsssslllssssmsss.',
  '..dssmmsssssssssmmssd.',
  '..dds.ssssrrRsssss.sdd',
  '..sss.sssssssssssd.sss',
  '..sll.dsssmssssssd.lls',
  '..lll..ssssssssss..lll',
  '.......sssd..dsss.....',
  '......ssssd..dssss....',
  '......dddd....dddd....',
];

// efectos: se decodifican una sola vez con Web Audio (como el banco de la plaza) y se reproducen sin crear elementos nuevos
const SFX = {}, VAR = {}, ultimo = {};
for (const n of ['estrella', 'conteo', 'fanfarria']) SFX[n] = `./calabozo/s-${n}.mp3?v=1`;
for (const n of ['portal', 'ola', 'zgru1', 'zgru2', 'zgru3', 'ogru1', 'ogru2', 'ogolpe1', 'ogolpe2', 'omuere', 'agru1', 'aarco', 'amuere', 'bgru1', 'bgru2', 'bchillido', 'bembiste', 'bmuere', 'dgru1', 'dgru2', 'dcarga', 'dcorte', 'dmuere', 'zataque1', 'zataque2', 'zmuere1', 'zmuere2', 'dolor1', 'dolor2', 'rodar', 'reja', 'jrugido', 'jqueja1', 'jqueja2', 'jqueja3', 'jcarga', 'jchoque', 'jpisa', 'jroca', 'jpilar', 'jgolpe', 'jmuere', 'gescupe']) SFX[n] = `./calabozo/x-${n}.mp3?v=4`;
// catedral y efectos grabados que reemplazan a los de chiptune
for (const n of ['c-pdespierta', 'c-psalta', 'c-pdispara', 'c-pmuere', 'c-golpe1', 'c-golpe2', 'c-oaro', 'c-opunta', 'c-opica', 'c-omuere', 'c-varita', 'c-corte', 'c-bomba', 'c-aros', 'c-rayo', 'c-bombota', 'c-bombota-sale', 'c-campana', 'g-hechizo', 'g-crack', 'g-curar', 'g-alarma']) SFX[n] = `./calabozo/x-${n}.mp3?v=5`;
for (const n of ['p-carga', 'p-impacto', 'e-m-toca', 'e-m-susto', 'e-m-muere', 'e-v-refleja', 'e-v-golpe', 'e-v-lanza', 'e-v-muere', 'e-s-cava', 'e-s-tiembla', 'e-s-sale', 'e-s-muere', 'e-h-sale', 'e-h-agarra', 'e-h-muere', 'e-ronca1', 'e-ronca2', 'e-burbuja', 'x-tiembla', 'x-brota', 'x-lapida', 'x-fatuo', 'x-huincha', 'x-huesos1', 'x-huesos2', 'x-huesos3', 'x-canon', 'x-ruedas', 'x-mecha', 'x-vapor', 'x-bote', 'x-talan', 'x-vitral', 'x-cadena', 'x-pluma', 'x-coro', 'x-tin', 'x-filo', 'x-sombra']) SFX[n] = `./calabozo/x-${n}.mp3?v=1`;
for (const n of Object.keys(SFX)) { const m = n.match(/^(.*\D)\d$/); if (m) (VAR[m[1]] ??= []).push(n); }
export const precargarCalabozo = (Audio, solo) => { if (!Audio?.ctx) return false; crearSonidoArmas(Audio).cargar(); for (const [n, url] of Object.entries(SFX)) if ((!solo || solo.includes(n)) && Audio.files['cal:' + n] === undefined) { Audio.files['cal:' + n] = 0; Audio.loadFile('cal:' + n, url); } return true; };

Object.assign(QUIEN, QUIENES);
export function iniciarCalabozo(dep) {
  const {S, Audio, G, drawChar, pixelText, FONT, FAM, TEMPLATES, fx, alSalir} = dep;
  const dibujarVestido = crearVestidor({G, drawChar}), brazo = crearBrazo({G});
  // en grupo: puesto propio, anfitrión (calcula los monstruos), miembros y con cuántos se bajó (sube la vida de los monstruos)
  const GR = dep.grupo ? {yo: dep.grupo.yo, host: dep.grupo.g.host, m: dep.grupo.g.m, n0: Math.max(1, dep.grupo.g.n0 || 1)} : null;
  let soyHost = !GR || GR.host === GR.yo;
  const grupoK = GR ? 1 + 0.6 * (GR.n0 - 1) : 1;
  // la Guarida larga (por su arco, sin grupo) tiene su propia partida guardada en el servidor
  const GU = !GR && dep.maz === 'guarida';
  // los avisos al servidor de una partida de grupo llevan g: 1 (es otra partida que la guardada); los de la Guarida, gu: 1
  const deRun = (m) => typeof m?.t === 'string' && m.t.startsWith('calabozo');
  const PR = !!dep.practica; let patio = null; // el patio de práctica: el mismo combate en una sala propia, sin partida en el servidor
  const send = (m) => PR && deRun(m) ? null : dep.send(GR && deRun(m) ? {...m, g: 1} : GU && deRun(m) ? {...m, gu: 1} : m);
  // medida de la pieza en que estás: la sala de siempre (384x224) o una pieza más grande de la Guarida larga.
  // X0..Y1: donde se pisa (pies); CX, CY: centro; PUERTAS y DIR_PUERTA: el punto de cada puerta. Se ponen al entrar a cada sala.
  let W, H, X0, X1, Y0, Y1, CX, CY, PUERTAS, DIR_PUERTA;
  const ponerGeo = (sa) => { const g = geoSala(sa || {}); ({W, H, X0, X1, Y0, Y1, CX, CY} = g); DIR_PUERTA = g.pu; PUERTAS = [g.pu.n, g.pu.o, g.pu.e, g.pu.s]; };
  ponerGeo(null);
  const cv = document.createElement('canvas'); cv.className = 'calabozo';
  Object.assign(cv.style, {position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: 900, touchAction: 'none', background: '#120f1c'});
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  let dpr = 1, sc = 2, ox = 0, oy = 0; const Z = cr.pincel(ctx), CZ = cr.CR; // Z pinta ventanas, placas y textos; Z.U son los píxeles que mide un punto
  function medir() { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; Z.usar(ctx, Math.max(2, Math.round(15 * dpr / 11))); sc = Math.max(1, Math.round(Math.min(cv.width / 320, cv.height / 230)), Math.ceil(cv.width / W0), Math.ceil(cv.height / H0)); camSnap = true; } // el zoom no cambia con la medida de la pieza
  // cámara como la de la plaza: zoom entero que llena la pantalla y sigue al personaje con suavidad
  let camX = 0, camY = 0, camSnap = true, camT = 0;
  const vista = {x0: 0, y0: 0, x1: 1e4, y1: 1e4}; // lo que se ve del mundo en este cuadro: lo de afuera no se pinta (las piezas largas son varias pantallas)
  const enVista = (x0, y0, x1, y1) => x1 > vista.x0 && x0 < vista.x1 && y1 > vista.y0 && y0 < vista.y1;
  const luzCv = document.createElement('canvas'), luzG = luzCv.getContext('2d');
  function capaLuz() { // la capa de los halos, del tamaño de lo que se ve, limpia y movida a la vista
    const w = vista.x1 - vista.x0, h = vista.y1 - vista.y0; if (luzCv.width !== w || luzCv.height !== h) { luzCv.width = w; luzCv.height = h; }
    luzG.setTransform(1, 0, 0, 1, 0, 0); luzG.globalCompositeOperation = 'source-over'; luzG.clearRect(0, 0, w, h);
    luzG.setTransform(1, 0, 0, 1, -vista.x0, -vista.y0); luzG.globalCompositeOperation = 'lighter'; return luzG;
  }
  function camara(now) {
    const dt = Math.min(0.05, (now - (camT || now)) / 1000), foso = otros.demonio.enFoso(); camT = now;
    if (foso) { const z = otros.demonio.escala(cv.width, cv.height, tactil(), dt, sc); if (z !== sc) { camX += cv.width / 2 / sc - cv.width / 2 / z; camY += cv.height / 2 / sc - cv.height / 2 / z; sc = z; } } // con El Hambre la cámara se aleja y se acerca sin perder el centro
    const vw = cv.width / sc, vh = cv.height / sc;
    let fx = yo.x, fy = yo.y - 10, mas = 0;
    if (foso) [fx, fy, mas] = otros.demonio.mira(vw, vh); else if (jefe && enIntro()) { fx = CX; fy = 86; } else if (jefe?.entrando) { fx = (yo.x + jefe.x) / 2; fy = (yo.y + jefe.y) / 2 - 10; } // en la presentación la cámara mira al jefe
    else if (jefe && !jefe.muerto && !jefe.semi && !jefe.coloso && vh < 205) { const f = suyo()?.foco?.(); fx += clamp(((f || jefe).x - yo.x) * 0.35, -vw * 0.2, vw * 0.2); fy += clamp(((f ? f.y - 14 : jefe.y - 46) - yo.y) * 0.6, -vh * 0.3, vh * 0.2); } // en pantallas bajas la cámara encuadra también al jefe
    else if (tactil() && w?.fam === 'hacha') { // en el teléfono se ve poco: la cámara se corre hacia donde apuntas o hacia el hacha
      if (tirar?.a != null) { fx += Math.cos(tirar.a) * vw * 0.22; fy += Math.sin(tirar.a) * vh * 0.18; } else if (hacha && hacha.st !== 'alza') { fx += clamp((hacha.x - yo.x) * 0.5, -vw * 0.26, vw * 0.26); fy += clamp((hacha.y - yo.y) * 0.5, -vh * 0.2, vh * 0.2); }
    }
    const tx = W <= vw ? (W - vw) / 2 : clamp(fx - vw / 2, 0, W - vw), ty = H + mas <= vh ? (H + mas - vh) / 2 : clamp(fy - vh / 2, 0, H + mas - vh);
    if (camSnap) { camX = tx; camY = ty; camSnap = false; } else { const k = 1 - Math.exp(-dt * 6); camX += (tx - camX) * k; camY += (ty - camY) * k; }
    ox = -Math.round(camX * sc); oy = -Math.round(camY * sc);
  }
  medir(); addEventListener('resize', medir);

  const A = {}; let listo = false;
  // interfaz de la mazmorra (corazones, botones y cursor) recortada en una sola hoja
  const UI = {lleno: [0, 0, 16, 16], medio: [17, 0, 16, 16], vacio: [34, 0, 16, 16], bota: [51, 0, 24, 26], botaP: [76, 0, 24, 24], espada: [101, 0, 24, 26], espadaP: [126, 0, 24, 24], caja: [151, 0, 42, 26], cajaO: [194, 0, 42, 26], cursor: [237, 0, 8, 12], panel: [246, 0, 26, 24], ranura: [273, 0, 26, 24], chico: [300, 0, 16, 16]};
  function hacerArmado(img) { // corazón lleno con borde amarillo (armadura)
    const [sx, sy, sw, sh] = UI.lleno, c = document.createElement('canvas'); c.width = sw + 2; c.height = sh + 2;
    const g = c.getContext('2d'); g.drawImage(img, sx, sy, sw, sh, 1, 1, sw, sh);
    const d = g.getImageData(0, 0, c.width, c.height), a = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && d.data[(y * c.width + x) * 4 + 3] > 100, o = new Uint8ClampedArray(d.data);
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) { const i = (y * c.width + x) * 4; o[i] = 255; o[i + 1] = 214; o[i + 2] = 74; o[i + 3] = 255; }
    d.data.set(o); g.putImageData(d, 0, 0); return c;
  }
  const ui = (n, x, y, k) => { const r = UI[n]; ctx.drawImage(A.ui, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), r[2] * k, r[3] * k); };
  function ponerCursor(img) {
    const k = 3, [sx, sy, sw, sh] = UI.cursor, c = document.createElement('canvas'); c.width = sw * k; c.height = sh * k;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, sx, sy, sw, sh, 0, 0, sw * k, sh * k);
    cv.style.cursor = `url(${c.toDataURL()}) 0 0, default`;
  }
  Promise.all(['set', 'antorcha', 'jarron', 'agua'].map((n) => cargar(`./calabozo/${n}.png?v=1`))).then(([set, antorcha, jarron, agua]) => {
    Object.assign(A, {set, antorcha, jarron, agua});
    A.jefes = Object.fromEntries(Object.keys(MAZMORRAS).map((k) => [k, pintar(GUARDIAN, PAL_JEFE[k] || PAL)])); A.jefe = A.jefes[maz || 'fortaleza'];
    A.spr = {}; for (const n of Object.keys(SPR)) cargar(`./calabozo/e-${n}.png?v=1`).then((i) => { A.spr[n] = i; });
    cargar('./calabozo/fortaleza/cosas.png?v=1').then((i) => { A.cuartel = i; }); cargar('./calabozo/especiales.png?v=1').then((i) => { A.esp = i; }); cargar('./calabozo/especiales-suelos.png?v=1').then((i) => { A.espSuelo = i; }); cargar('./calabozo/fortaleza/patio-cabo.png?v=1').then((i) => { A.patioCabo = i; }); cargar('./calabozo/fortaleza/patio-ruedas.png?v=1').then((i) => { A.ruedas = i; });
    cargar('./calabozo/enemigos.png?v=4').then((i) => { A.nuevos = i; }); precargarBichos();
    cargar('./calabozo/e-flecha.png?v=2').then((i) => { A.flecha = i; });
    cargar('./calabozo/piezas.png?v=1').then((i) => { A.pz = i; });
    cargar('./calabozo/infierno.png?v=1').then((i) => { A.inf = i; }); cargar('./calabozo/infierno-cocina.png?v=1').then((i) => { A.infCo = i; });
    A.gri = {}; for (const n of ['rombo', 'arenas', 'escarlata', 'nieve', 'templo', 'paramo', 'guarida']) cargar(`./calabozo/grieta/${n}.png?v=1`).then((i) => { A.gri[n] = i; }); cargar('./calabozo/grieta/efectos.png?v=1').then((i) => { A.gef = i; }); // arte temporal, ver calabozo/grieta/LEEME.md
    if (GU) { cargar('./calabozo/guarida/fogata.png?v=1').then((i) => { A.fogata = i; }); cargar('./calabozo/guarida/escarabajo.png?v=1').then((i) => { A.esca = i; }); cargar('./calabozo/guarida/flor.png?v=1').then((i) => { A.flor = i; }); cargar('./calabozo/guarida/golem.png?v=1').then((i) => { A.golem = i; }); cargar('./calabozo/guarida/coloso.png?v=1').then((i) => { A.coloso = i; }); cargar('./calabozo/grieta/taller.png?v=1').then((i) => { A.gri.taller = i; }); cargar('./calabozo/grieta/fraguas.png?v=1').then((i) => { A.gri.fraguas = i; }); cargar('./calabozo/guarida/puzzle.png?v=1').then((i) => { A.puzzle = i; }); cargar('./calabozo/guarida/teles.png?v=1').then((i) => { A.teles = i; }); cargar('./calabozo/guarida/turista.png?v=1').then((i) => { A.turista = i; }); cargar('./calabozo/guarida/espiritu.png?v=1').then((i) => { A.espiritu = i; }); } // arte temporal de la Guarida larga, ver calabozo/guarida/LEEME.md
    A.fue = {}; for (const n of Object.keys(FUENTE).concat('chispa')) cargar(`./calabozo/grieta/fuente-${n}.png?v=1`).then((i) => { A.fue[n] = i; });
    if (COCINA) { A.coc = {}; for (const n of ['sala', ...Object.values(PIEL_COCINA)]) cargar(`./calabozo/cocina/${n}.png?v=2`).then((i) => { A.coc[n] = i; }); }
    A.isa = {}; for (const [k, f] of [['pelea', 'door_01_normaldoor'], ['jefe', 'door_10_bossroomdoor'], ['tesoro', 'door_02_treasureroomdoor'], ['altar', 'door_07_holyroomdoor'], ['elite', 'door_03_ambushroomdoor'], ['secreta', 'door_08_holeinwall']]) cargar(`./calabozo/temporal/isaac/${f}.png?v=1`).then((i) => { A.isa[k] = i; });
    cargar('./calabozo/temporal/isaac/door_01_mausoleumdoor.png?v=1').then((i) => { A.isaCri = i; }); // puerta de mausoleo para la cripta (temporal)
    A.reliq = {...Object.fromEntries(RELIQ.map((R) => [R.k, pintar(R.ico, R.pal)])), ...pintarIconos(BENDICIONES)}; A.suelto = pintarIconos(BENDICIONES, true); A.cachi = pintarCosas(); for (const k in A.cachi) A.suelto['c:' + k] = A.cachi[k]; for (const [k, [f, pal]] of Object.entries(LETREROS)) A.reliq[k] = pintar(f, pal); A.cri = {}; for (const n of ['cripta', 'huesos', 'fuegos', 'velas', 'luciernagas']) cargar(`./calabozo/cripta/${n}.png?v=1`).then((i) => { A.cri[n] = i; }); // ver calabozo/cripta/LEEME.md
    cargar('./calabozo/catedral/kiki-caras.png?v=1').then((i) => { A.caras = i; }); cargar('./calabozo/catedral/kiki.png?v=1').then((i) => { A.kiki = i; });
    A.cat = {}; for (const n of CAT) cargar(`./calabozo/catedral/${n}.png?v=${n.startsWith('sala-') ? 2 : 1}`).then((i) => { A.cat[n] = i; });
    cargar('./calabozo/temporal/cofre/cofre.png?v=1').then((i) => { A.cofre = i; });
    const aparte = new Set(Object.values(OTROS).flatMap((q) => q.cosas)); A.cosas = {}; for (const k of [...Object.keys(CUADROS).filter((k) => !aparte.has(k)), 'rey-mano', 'rey-tumba', 'rey-trono', 'muralla']) cargar(`./calabozo/jefes/${k}.png?v=3`).then((i) => { A.cosas[k] = i; });
    A.propios = {}; for (const [k, q] of Object.entries(JEFES)) { cargar(`./calabozo/jefes/${q.hoja}.png?v=3`).then((i) => { A.propios[k] = i; }); cargar(`./calabozo/jefes/${q.hoja}-caras.png?v=2`).then((i) => { A.propios[k + 'Cara'] = i; }); } traerOtros();
    cargar('./calabozo/corazones.png?v=1').then((i) => { A.cor = i; }); // 0-4 azul lleno→vacío por cuartos, 5-9 con armadura, 10-19 rojos, 20-22 cristal, 23-25 para el suelo
    cargar('./calabozo/ui.png?v=3').then((i) => { A.ui = i; A.armado = hacerArmado(i); ponerCursor(i); });
    listo = true;
  });

  // ---------- estado ----------
  // El arma en la mano: en el descenso llevas dos que encontraste en la partida (sin forja ni sets de la plaza).
  // equipar() recalcula todo lo que depende del arma; tus estadísticas y tu nivel de la plaza sí cuentan.
  let ESG = null; // estilo del arma en la mano (estoque, sable…)
  let PE = [1, 1], w, fam, F, q, estilo, mult, EL, PODER, PD, AURA, LIBERA, ARCOIRIS, CB, ESP, ESPERA, ESPERA0, base0;
  let golpesPoder = 0, grietas = [], rastro = [], rastroT = 0;
  let disparos = 0; let peli = null, peliSig = 0, temX = 0, temY = 0;
  let corte = null; const CORTE_MS = 2900; // corte de Kiki al pasar a la fase 2
  let intro = null, focoIntro = null; // presentación del jefe (ver calabozo-intro.mjs)
  const enIntro = () => !!intro && clock - intro.t0 < INTRO.sale;
  function empezarIntro() { intro = {t0: clock, n: 0, tic: 0}; acercar(192, 80, 1.25, INTRO.sale + 200); }
  let mochila = {armas: [ARMA_INICIAL], mano: 0}, armaLista = false; // las dos armas de la partida (ids) y cuál va en la mano
  // como Isaac: dentro todos entran igual de débiles (sin stats ni nivel de la plaza); la fuerza sale de lo que encuentras
  function equipar(nueva) {
    w = nueva && FAM[nueva.fam] ? nueva : null; fam = w ? w.fam : 'puño'; F = FAM[fam]; q = w?.q ?? 0;
    estilo = fx.estiloEfecto(q, TEMPLATES[w?.k]?.set || null, {el: w?.el, fo: 0}); // las de Brasa también queman y las de Musgo envenenan
    ESG = estiloGolpe(w && TEMPLATES[w.k]?.name); PE = PESO[ESG] || [1, 1]; mult = (1 + q * 0.3) * PE[1] * danoMaz(fam, ESG); EL = estilo.elemento;
    // arma legendaria: su poder (tajo, grieta, rayos, nova, almas) y el color de su aura
    PODER = (w && TEMPLATES[w.k]?.poder) || null; PD = PODER ? PODERES[PODER] : null; golpesPoder = 0;
    AURA = q >= 5 ? ['#fff6c8', '#ffd84a', '#e67839'] : q >= 4 ? ['#f6dcff', '#c08af0', '#7a4b9c'] : q >= 3 ? ['#ffffff', '#bfe3ff', '#6fa2e0'] : null;
    // Libera (las dos armas del Guardián): el rayo arcoíris sale como escena de película
    LIBERA = !!w && (w.k === 'hx370' || w.k === 'hx379'); ARCOIRIS = !!w && w.k === 'hx374'; disparos = 0;
    CB = combateMazmorra({}, {}, fam, 1, 0); ESP = new Set(CB.especial); ESPERA0 = F.espera * PE[0] * ({arco: 1.8, tirador: 1.5}[fam] || 1) / CB.vel; ESPERA = ESPERA0; // de lejos se dispara más lento que en la plaza
    base0 = {dano: CB.dano, crit: CB.critProb}; hacha = null;
    if (armaLista) recalcBend();
    if (armaLista) { yo.carga = null; yo.combo = 0; yo.max = Math.max(yo.max, CB.corazones - (yo.pactos || 0)); } // cambiar de arma no devuelve los corazones de los pactos
  }
  // ---------- el hacha que se lanza y vuelve ----------
  // Con un hacha, el botón de la especial la lanza y la llama. Mientras anda fuera peleas a puños. Con la especial llena,
  // el lanzamiento es el Torbellino: donde cae se queda girando y arrastra a los de cerca.
  let hacha = null, hachaT = -1e9, hachaPide = -1e9, regresoT = -1e9, hachaDir = null;
  const manoYo = () => ({x: YO.x + (YO.flip ? -5 : 5), y: YO.y - 10});
  function manos(vacias) { // con el hacha fuera pegas a puños; al atraparla vuelve todo
    fam = vacias ? 'puño' : w.fam; F = vacias ? {...FAM['puño'], ...HACHA.puños} : FAM[fam];
    mult = (1 + q * 0.3) * PE[1] * (vacias ? 1 : danoMaz(fam, ESG)); ESPERA0 = F.espera * (vacias ? 1 : PE[0]) / CB.vel; YO.prepara = 0; YO.combo = 0; YO.serie = 0; recalcBend();
  }
  function guardarHacha() { hacha = null; if (w?.fam === 'hacha' && fam !== 'hacha') manos(false); }
  function miraHacha() { // en el teléfono, sin arrastrar, busca a cualquiera a tiro
    if ((mouse && !tocando) || apunta?.a != null) return mira();
    const m = manoYo(); if (tirar?.a != null) return imanHacha(tirar.a, m.x, m.y, blancosHacha());
    const [mx, my] = mover(), o = blancoHacha(m.x, m.y, blancosHacha(), mx || my ? Math.atan2(my, mx) : null, chocaHacha);
    return o ? Math.atan2(o.y - m.y, o.x - m.x) : mx || my ? Math.atan2(my, mx) : yo.a;
  }
  const blancosHacha = () => objetivos().map((e) => ({x: e.x, y: e.y - 8 * (e.esc || 1), r: e.r}));
  const vib = (ms) => { if (tactil()) try { navigator.vibrate?.(ms); } catch { /* sin vibración */ } };
  // el botón en el teléfono: un toque la lanza al más cercano; arrastrando apuntas y al soltar sale; si vuelves al centro, no se lanza.
  // Con el hacha fuera, vuelve apenas lo tocas.
  let tirar = null; // {id, x0, y0, a, movio}
  function tocarHacha(e) { if (hacha) { if (hacha.st === 'alza') hacha.pide = 1; else botonHacha(); return; } if (!vivo() || eleccion) return; tirar = {id: e.pointerId, x0: e.clientX, y0: e.clientY, a: null, movio: 0}; try { cv.setPointerCapture(e.pointerId); } catch { /* el dedo ya se fue */ } }
  function arrastrarHacha(e) { const dx = e.clientX - tirar.x0, dy = e.clientY - tirar.y0, d = Math.hypot(dx, dy); if (d > 16) { man.corta(); tirar.a = Math.atan2(dy, dx); if (d > 26) tirar.movio = 1; } else if (tirar.movio) tirar.a = null; }
  function soltarHacha(lanza) { const t = tirar; if (lanza && !(t.movio && t.a == null)) botonHacha(miraHacha()); tirar = null; }
  function botonHacha(dir = null) {
    if (!vivo() || eleccion || cambio || clock < (yo.quieto || 0)) return;
    if (hacha) {
      const desde = hacha.st; if (!llamarHacha(hacha, clock)) return;
      hacha.brava = 0; yo.a = Math.atan2(hacha.y - yo.y + 9, hacha.x - yo.x); yo.flip = Math.cos(yo.a) < 0; evento({k: 'hv'}); son('rodar', 0.5, 0.7); if (desde === 'clavada') son('g-crack', 0.35, 1.7); return;
    }
    if (clock < hachaT + HACHA.espera || clock - yo.golpeT < 200) { hachaPide = clock; hachaDir = dir; return; } // apretaste un pelo antes: sale apenas pueda
    const a = dir ?? miraHacha(), m = manoYo(); hachaDir = null; yo.a = a; yo.flip = Math.cos(a) < 0; hachaPide = -1e9; hachaT = clock;
    hacha = lanzarHacha(m.x, m.y, a, clock);
    if (espN >= espMax()) { espN = 0; plato.especial(); hacha.brava = 1; flotar('¡' + NOM_ESP.hacha + '!', yo.x, yo.y - 34, '#fff3a0', true); brillo('ondaOro', yo.x, yo.y - 6, 0.35, {crece: 1.2, ms: 16}); }
    yo.amparo = amparoHasta(yo.amparo, clock, 'golpe', HACHA.alza); evento({k: 'hl', a: Math.round(a * 100) / 100});
  }
  const chocaHacha = (x, y) => x < 12 || x > W - 12 || y < T - 2 || y > H - 12 || PILARES.some(([px, py]) => Math.hypot(x - px, y - (py - 10)) < 8) || bloques().some((b) => enRect([x, y + 4], cajaDe(b))) || murosAct().some((m) => enRect([x, y + 4], m)) || deco.some((o) => enRect([x, y + 4], o.caja));
  function golpeHacha(e, m, a, emp) { const antes = e.hp; clavo = e.jefe ? 0 : HACHA.clava; if (hacha.brava) golpeEsp(e, F0.dano * multHacha() * m, a, emp); else dañar(e, F0.dano * multHacha() * m, a, emp); clavo = 0; return antes > 0 && (e.hp <= 0 || e.muerto); }
  const F0 = FAM.hacha, multHacha = () => (1 + q * 0.3) * PE[1] * 1.2;
  function clavadaEn(tipo) { // el golpe seco: tiembla, salta polvo y el mundo se frena un instante
    const h = hacha; evento({k: 'hc', x: r1(h.x), y: r1(h.y), s: h.suelo ? 1 : 0, b: h.brava ? 1 : 0});
    temblor = Math.max(temblor, tipo === 'carne' ? 4 : 3); stopHasta = Math.max(stopHasta, performance.now() + (tipo === 'carne' ? 80 : 45));
    vib(tipo === 'carne' ? 30 : 18);
    if (tipo === 'carne') { son('dcorte', 0.7, 0.8); son('jpisa', 0.4, 1.1); } else { son('jpisa', 0.5, 1.4); son('g-crack', 0.45, 1.2); fxAdd('trozos', {x: h.x, y: h.y + (h.suelo ? 9 : 3), dur: 420}); vfx('aterriza', h.x, h.y + 9, 0.4); }
    if (h.brava) { h.sig = clock; h.fin = clock + (h.quedan ?? HACHA.torbellino); son('corte_fuerte', 0.8); }
  }
  const alturaDe = (e) => e.y - 8 * (e.esc || 1) - (e.z || 0);
  function apuntaBrava(h) { // la ulti no se clava en muros: elige una presa, la persigue y se le clava encima
    const l = objetivos(); if (!l.includes(h.presa)) { const o = presaHacha(h.x, h.y, h.salto ? null : h.a, l.map((e) => ({x: e.x, y: alturaDe(e), e}))); h.presa = o?.e || null; h.hit.delete(h.presa && raiz(h.presa)); }
    h.meta = h.presa && {x: h.presa.x, y: alturaDe(h.presa)};
  }
  function vuelveSola(h) { if (!h.toco) espN = espMax(); h.brava = 0; h.meta = null; llamarHacha(h, clock); evento({k: 'hv'}); } // no quedó nadie: a la mano; si no tocó a nadie, no se gasta
  function tickHacha(dt) {
    if (!hacha) { if (w?.fam === 'hacha' && clock - hachaPide < 700 && clock >= hachaT + HACHA.espera) botonHacha(hachaDir); return; }
    if (YO.hp <= 0) { guardarHacha(); return; }
    const h = hacha; if (h.brava && (h.st === 'alza' || h.st === 'va')) apuntaBrava(h); else h.meta = null;
    const st0 = h.st, r = pasoHacha(h, dt, clock, manoYo(), chocaHacha);
    if (h.brava && (h.salto || h.st === 'clavada') && clock > (h.av2 || 0)) { h.av2 = clock + 200; evento({k: 'hp', x: r1(h.x), y: r1(h.y)}); } // los compañeros la ven seguir a su presa
    if (r === 'sale') { manos(true); YO.golpeT = clock; impulso(h.a, 5, 110); temblor = Math.max(temblor, 2); son('corte_fuerte', 0.7, 0.75); son('rodar', 0.5, 1.2); vib(12); if (h.pide) botonHacha(); }
    if ((h.st === 'va' || h.st === 'vuelve') && clock > (h.zum || 0)) { h.zum = clock + 110; son('corte', 0.3, h.st === 'va' ? 0.75 : 0.8 + h.u * 0.7); } // el zumbido sube mientras se acerca
    if (st0 === 'va' || st0 === 'vuelve') {
      const ida = st0 === 'va', a = ida ? h.a : h.av ?? 0;
      for (const e of objetivos()) {
        if (h.hit.has(raiz(e)) || Math.hypot(h.x - e.x, h.y - (e.y - 8 * (e.esc || 1) - (e.z || 0))) > e.r + HACHA.radio + 2) continue;
        h.hit.add(raiz(e)); h.toco = 1; const mato = golpeHacha(e, ida ? HACHA.dano : HACHA.vuelta, a, ida ? 7 : 11); vfx('crit', e.x, e.y - 8, 0.5); acerto(ida ? 60 : 45);
        if (mato) { lento(0.35, 130); continue; } // al que mata lo atraviesa y sigue; en el primero que aguanta, se clava
        if (ida && h.st === 'va' && (!h.brava || e === h.presa)) { clavarHacha(h, clock, e); h.ex = clamp(h.x - e.x, -5, 5); h.ey = clamp(h.y - e.y, -14, -5); clavadaEn('carne'); break; }
      }
      for (const j of jarrones) if (j.hp > 0 && !h.hit.has(j) && Math.hypot(h.x - j.x, h.y - j.y + 6) < 12) { h.hit.add(j); romper(j); }
      { const it = salaAct()?.interruptor; if (it && !h.hit.has(it) && Math.hypot(h.x - it[0], h.y - (it[1] - 8)) < 14) { h.hit.add(it); pegarInterruptor(); } }
      for (let i = 0; i < (salaAct()?.campanas || 0); i++) if (!h.hit.has(i) && Math.hypot(h.x - PILARES[i][0], h.y - PILARES[i][1] + 12) < 13) { h.hit.add(i); tocarCampana(i); }
    }
    if (r === 'muro' || r === 'suelo') { if (h.brava) vuelveSola(h); else clavadaEn(r); }
    if (h.st === 'clavada') {
      if (h.en) { const e = h.en; if (e.muerto || e.bajo || (e !== jefe && e.dueno !== jefe && !ene.includes(e))) { h.en = null; if (h.brava) { h.quedan = h.fin - clock; if (h.quedan > 120 && objetivos().length) { saltarHacha(h, clock); h.hit = new Set(); son('corte_fuerte', 0.6, 1.2); } else if (!objetivos().length) vuelveSola(h); else { h.brava = 0; h.suelo = true; h.t = clock; } } else { h.suelo = true; h.t = clock; } } else { h.x = e.x + h.ex; h.y = e.y + h.ey - (e.z || 0); } }
      if (h.brava && h.st === 'clavada') { h.giro += dt * 26; if (clock > h.fin) h.brava = 0; else if (clock >= h.sig) { h.sig = clock + 180; vfx('giro', h.x, h.y + 4, 0.8); son('corte', 0.45, 0.9);
        for (const e of objetivos()) { const dx = e.x - h.x, dy = e.y - h.y - 6, d = Math.hypot(dx, dy) || 1; if (d < 42 + e.r) golpeEsp(e, F0.dano * multHacha() * 0.45, Math.atan2(dy, dx), 2); else if (d < 105 && !e.jefe) { e.kx -= dx / d * 60; e.ky -= dy / d * 60; } } } }
    }
    if (r === 'llega') { // el golpe en la mano
      const a = h.av ?? 0; guardarHacha(); regresoT = clock; YO.golpeT = Math.min(YO.golpeT, clock - ESPERA); YO.a = a + Math.PI; YO.flip = Math.cos(YO.a) < 0; impulso(a, 4, 90); evento({k: 'ha'});
      temblor = Math.max(temblor, 4); stopHasta = Math.max(stopHasta, performance.now() + 65); const m = manoYo(); brillo('estrellaOro', m.x, m.y, 0.55, {ms: 16}); fxAdd('onda', {x: YO.x, y: YO.y, dur: 260, R: 18}); vfx('rodar', YO.x, YO.y, 0.5, {flip: !YO.flip});
      son('g-desvio', 0.55, 0.75); son('jpisa', 0.55, 1.1); vib([0, 38]);
    }
  }
  // las de los compañeros: solo se ven
  function pasoHachaAmigo(g, dt) { const h = g.hacha; if (!h) return; if (g.lejos || g.cai) { g.hacha = null; return; } if (h.brava) { if (h.px != null) { const f = Math.min(1, dt * 10); h.x += (h.px - h.x) * f; h.y += (h.py - h.y) * f; } h.giro += dt * 26; if (clock > h.brava) h.brava = 0; else if (clock > (h.sig || 0)) { h.sig = clock + 180; vfx('giro', h.x, h.y + 4, 0.8); } } if (pasoHacha(h, dt, clock, {x: g.x + (g.flip ? -5 : 5), y: g.y - 10}, chocaHacha) === 'llega') { g.hacha = null; g.regT = clock; brillo('estrellaOro', g.x, g.y - 10, 0.4, {ms: 16}); son('g-desvio', 0.25, 0.75); } }
  function dibujarHacha(h, tpl, borde) {
    const fr = tpl?.icon && G.objMap?.[tpl.icon]; if (!fr || h.st === 'alza') return;
    const [fx0, fy0, fw, fh] = fr, esc = sc * 0.75 * Math.min(1, 22 / Math.max(fw, fh)), e = clock - h.t, vuela = h.st === 'va' || h.st === 'vuelve' || h.brava, izq = Math.cos(h.a) < 0 ? -1 : 1;
    const dib = (x, y, rot, alfa) => { const [px, py] = P(x, y); ctx.globalAlpha = alfa; ctx.save(); ctx.translate(Math.round(px), Math.round(py)); ctx.rotate(rot); ctx.scale(1, izq); ctx.drawImage(G.obj, fx0, fy0, fw, fh, -fw * esc / 2, -fh * esc / 2, fw * esc, fh * esc); ctx.restore(); };
    ctx.save(); ctx.imageSmoothingEnabled = false;
    const alto = vuela ? 9 : h.suelo ? 2 : 8; { const [px, py] = P(h.x, h.y + alto); ctx.globalAlpha = 0.28; ctx.fillStyle = '#0a0812'; ctx.fillRect(Math.round(px - 5 * sc), Math.round(py), 10 * sc, 2 * sc); }
    if (vuela) {
      ctx.globalCompositeOperation = 'lighter'; h.huella.forEach(([x, y, g], i) => { const k = (i + 1) / h.huella.length; dib(x, y, g * izq, 0.1 + 0.22 * k); const [px, py] = P(x, y), n = Math.max(1, Math.round(k * 3)) * sc; ctx.globalAlpha = 0.35 * k; ctx.fillStyle = borde; ctx.fillRect(Math.round(px - n / 2), Math.round(py - n / 2), n, n); });
      ctx.globalCompositeOperation = 'source-over'; dib(h.x, h.y, h.giro * izq, 1);
    } else { // clavada: el filo adentro y el mango hacia quien la lanzó, temblando
      const tir = h.st === 'tira' ? Math.sin(e / 9) * 0.22 : Math.sin(e / 16) * 0.34 * Math.exp(-e / 130), base = h.suelo ? Math.PI / 2 - izq * 0.6 : h.a;
      dib(h.x + (h.st === 'tira' ? Math.sin(e / 7) : 0), h.y + (h.suelo ? 5 : 0), base + izq * Math.PI / 4 + tir, 1);
    }
    ctx.restore();
  }
  const enMano = () => armaDeTpl(mochila.armas[mochila.mano], TEMPLATES);
  function cambiarArma() {
    const antes = mochila.mano; mochila = cambiar(mochila); if (mochila.mano === antes) return;
    const listo = hayRelevo(clock, cierreT), falta = Math.max(yo.golpeT + ESPERA, libreT); equipar(enMano()); serieP = 0; yo.serie = 0; libreT = listo ? -1e9 : falta; if (listo) { cierreT = -1e9; relevoHasta = clock + RELEVO.dura; yo.golpeT = -1e9; yo.quieto = 0; guarda = null; son('corte_fuerte', 0.35, 1.6); } // relevo: el que entra pega al tiro y más fuerte
    Audio.play('click'); flotar(TEMPLATES[w.k]?.name || '', yo.x, yo.y - 28, QCOL[q] || '#fff8e6');
  }
  // tomar un arma del suelo: con espacio libre se suma; si no, se cambia por la de la mano (que queda en el suelo)
  function tomarArma(it) {
    const r = recoger(mochila, it.id); mochila = r.estado; it.tomado = 1; equipar(enMano());
    if (r.suelta) items.push({k: 'arma', id: r.suelta, x: it.x, y: it.y, t0: clock, nueva: false});
    son('estrella', 0.7); flotar(TEMPLATES[it.id]?.name || '', yo.x, yo.y - 28, QCOL[TEMPLATES[it.id]?.q] || '#fff8e6');
  }
  // el arma del suelo sobre la que estás parado (para cambiarla con Q o el botón)
  const armaBajo = () => items.find((it) => it.k === 'arma' && !it.tomado && Math.hypot(it.x - yo.x, it.y - yo.y) < 14);
  function iconoArma(id, x, y, esc) { // ícono del arma desde la hoja de objetos de la plaza, centrado en (x, y)
    const fr = TEMPLATES[id]?.icon && G.objMap?.[TEMPLATES[id].icon]; if (!fr || !G.obj) return false;
    ctx.drawImage(G.obj, fr[0], fr[1], fr[2], fr[3], Math.round(x - fr[2] * esc / 2), Math.round(y - fr[3] * esc / 2), fr[2] * esc, fr[3] * esc); return true;
  }
  // ---------- cachivaches ----------
  // Llevas uno. Se usa con C o su botón y se recarga limpiando salas. Las reglas y los dibujos: calabozo-cosas.mjs
  let cosa = null, cosaT = -1e9, letreroCosa = null, paradoT = 0, paradoJT = 0, imanes = [], sellos = [], paraT = 0, cafeT = 0, salasCosa = 0;
  const guardarCosa = () => { try { if (cosa) sessionStorage.setItem('cal-cosa', JSON.stringify({run, ...cosa})); else sessionStorage.removeItem('cal-cosa'); } catch { /* sin memoria del navegador */ } };
  const cosaBajo = () => items.find((it) => it.k === 'cosa' && !it.tomado && Math.hypot(it.x - yo.x, it.y - yo.y) < 14);
  function soltarCosa(id, x, y) { const it = {k: 'cosa', id, x: clamp(x, X0 + 10, X1 - 10), y: clamp(y, Y0 + 10, Y1 - 4), t0: clock}; for (let i = 0; i < 6; i++) chocar(it, 8); items.push(it); } // que no caiga en un hoyo ni detrás de un pilar
  function tomarCosa(it) {
    it.tomado = 1; if (cosa) items.push({k: 'cosa', id: cosa.k, carga: cosa.carga, x: it.x, y: it.y, t0: clock, nueva: false}); cosa = {...nuevaCosa(it.id), ...(it.carga != null ? {carga: it.carga} : {})}; guardarCosa();
    alza = {k: 'c:' + it.id, antes: puestasDe(bend, famAct), t0: clock, ms: 1100}; letreroCosa = {nom: COSAS[it.id].nom, txt: COSAS[it.id].txt, im: A.cachi?.[it.id], t0: clock}; son('mejora', 0.6);
  }
  function usarCosa() {
    if (!cosa || !vivo() || eleccion || cambio || clock - cosaT < 350) return; const D = COSAS[cosa.k];
    if (!listaCosa(cosa)) { cosaT = clock; Audio.play('error'); return; }
    if (cosa.k === 'botiquin') { if (yo.hp >= yo.max || oro < D.precio) { cosaT = clock; Audio.play('error'); flotar(yo.hp >= yo.max ? 'Ya estás sano' : 'No alcanza', yo.x, yo.y - 30, '#c8cde0'); return; } oro -= D.precio; oroPop = clock; yo.hp = Math.min(yo.max, yo.hp + D.cura); Audio.play('moneda', {vol: 0.7}); son('g-curar', 0.8); flotar('+1', yo.x, yo.y - 26, '#ff8a9a', true); }
    let ob = null; if (cosa.k === 'sello') { const a = mira(); ob = objetivos().filter((e) => Math.hypot(e.x - yo.x, e.y - yo.y) < D.alcance + e.r).sort((p, q2) => (Math.hypot(p.x - yo.x, p.y - yo.y) + angDif(Math.atan2(p.y - yo.y, p.x - yo.x), a) * 22) - (Math.hypot(q2.x - yo.x, q2.y - yo.y) + angDif(Math.atan2(q2.y - yo.y, q2.x - yo.x), a) * 22))[0]; if (!ob) { cosaT = clock; Audio.play('error'); return; } }
    cosaT = clock; cosa.carga = 0; guardarCosa(); evento({k: 'cv', c: cosa.k, x: r1(yo.x), y: r1(yo.y), ...(ob ? {ox: r1(ob.x), oy: r1(ob.y)} : {})}); temblor = Math.max(temblor, 3);
    efectoCosa(cosa.k, yo.x, yo.y, ob && [ob.x, ob.y]);
    if (ob) { const golpe = Math.max(D.min, F.dano * mult * D.dano); despues(150, () => { if (ob.muerto) return; const queda = ob.hp - golpe; dañar(ob, !ob.jefe && queda < ob.max * D.remata ? Math.max(golpe, ob.hp) : golpe, -Math.PI / 2, 4, false); }); }
    if (cosa.k === 'paraguas') paraT = clock + D.ms; if (cosa.k === 'termo') { cafeT = clock + D.ms; son('g-curar', 0.5, 0.8); }
  }
  function efectoCosa(k, x, y, en) { // lo que pasa en la sala, igual en todas las pantallas
    const D = COSAS[k];
    if (k === 'reloj') { paradoT = clock + D.ms; paradoJT = clock + D.jefe; son('conteo', 0.7, 0.6); son('campana', 0.4, 1.8); brillo('ondaOro', x, y - 6, 0.9, {crece: 2.4, ms: 16}); }
    else if (k === 'timbre') { imanes.push({x, y, hasta: clock + D.ms}); son('campana', 0.8, 1.5); for (let i = 0; i < 3; i++) despues(i * 110, () => ponPieza({pieza: 'onda', gama: 'luz', R: 26 + i * 16, dur: 380, x, y: y - 4})); if (soyHost) for (const e of ene) if (!e.muerto && !e.bajo && !ENEM[e.k]?.fijo) e.aturde = Math.max(e.aturde || 0, clock + D.aturde); }
    else if (k === 'sello' && en) { despues(130, () => { sellos.push({x: en[0], y: en[1] + 4, t0: clock}); son('jpisa', 0.9, 1.4); son('corte_fuerte', 0.5, 0.6); temblor = Math.max(temblor, 7); vfx('aterriza', en[0], en[1], 0.8); }); }
    else if (k === 'paraguas') son('rodar', 0.6, 0.7);
  }
  function pasoCosas(dt) { // lo que sigue corriendo después de usarlos
    const ms = dt * 1000;
    if (clock < paradoT) { // todo espera las siete: monstruos, balas y avisos se corren el mismo tiempo
      for (const m of ene) { m.t += ms; if (m.tiro) m.tiro += ms; if (m.st2) m.st2 += ms; } for (const b of balas) if (!b.mia) { b.t0 += ms; b.x -= b.vx * dt; b.y -= b.vy * dt; } for (const mk of marcas) if (!mk.pego) mk.t0 += ms; for (const o of ondas) o.t0 += ms;
      if (jefe && clock < paradoJT) jefe.t += ms; }
    imanes = imanes.filter((q) => clock < q.hasta); if (soyHost) for (const q of imanes) for (const e of ene) if (!e.muerto && !e.bajo && !e.naciendo && !ENEM[e.k]?.fijo) { const d = Math.hypot(q.x - e.x, q.y - e.y); if (d > COSAS.timbre.junta) { const v = Math.min(COSAS.timbre.vel * dt, d - COSAS.timbre.junta); e.x += (q.x - e.x) / d * v; e.y += (q.y - e.y) / d * v; chocar(e, e.r); } }
    sellos = sellos.filter((q) => clock - q.t0 < 2600);
    if (clock < paraT) for (const b of balas) if (!b.mia && !b.fantasma && !b.fin && Math.hypot(b.x - yo.x, b.y - yo.y + 14) < COSAS.paraguas.r) { if (imparable(b)) continue; b.mia = true; b.vx *= -1.1; b.vy *= -1.1; b.a += Math.PI; b.dano = F.dano * mult * 0.7; b.t0 = clock; son('g-desvio', 0.4, 1.4); }
    if (cafeT && clock > cafeT) { cafeT = 0; ralentizar(COSAS.termo.bajon); } // y después es lunes
  }
  function ganarCosa(id) { // al limpiar la sala id: la primera de la partida trae uno; élites y desafíos, con suerte
    cargarCosa(cosa); guardarCosa(); if (mapa?.larga) return; const t = salaAct().tipo, dado = azarCri((mapa.seed >>> 0) * 101 + id * 37 + 5);
    if ((piso === 1 && !salasCosa++ && t === 'pelea') || dado() < (SUERTE_COSA[t] || 0)) soltarCosa(cualCosa(dado(), cosa?.k), t === 'pelea' ? CX : CX - 24, CY + 8);
  }
  function cosaSuelo(it) {
    const im = A.cachi?.[it.id]; if (!im) return; const e = clock - it.t0, cae = Math.min(1, e / 380), z = cae < 1 ? Math.sin(cae * Math.PI) * 18 : 2 + Math.sin(e / 280) * 1.5; sombra(it.x, it.y, 6); ctx.drawImage(im, Math.round(it.x - im.width / 2), Math.round(it.y - im.height - z));
  }
  const ritmoCafe = () => (clock < cafeT ? COSAS.termo.pega : 1);
  const parado = () => clock < paradoT;
  function cosaCapa(u) { // sobre todo lo demás, en pixeles de pantalla
    if (parado()) { ctx.fillStyle = 'rgba(96,120,170,.16)'; ctx.fillRect(0, 0, cv.width, cv.height); pixelText(ctx, paradoT - clock < 160 ? '7:00' : '6:59', cv.width / 2, u * 24, u * 7, {fill: '#ffd0c8', stroke: '#3a1420', px: Math.max(2, Math.round(u / 3))}); }
    if (letreroCosa) { // la misma banda de las bendiciones: el dibujo, su nombre y lo que dice la etiqueta
      const e = clock - letreroCosa.t0, U = Z.U, im = letreroCosa.im, l = Z.partir(letreroCosa.txt, Math.min(250, cv.width / U - 90)), y0 = Math.round(cv.height * 0.2), cx = cv.width / 2 + 16 * U; if (e > 4200) { letreroCosa = null; return; }
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.min(1, e / 180, (4200 - e) / 400); banda(y0, 32 + l.length * 13, ctx.globalAlpha); const an = Math.max(Z.ancho(letreroCosa.nom, 't'), ...l.map((q) => Z.ancho(q)));
      if (im) ctx.drawImage(im, Math.round(cx - (an / 2 + 42) * U), Math.round(y0 + (16 + l.length * 6.5) * U - im.height * U), im.width * 2 * U, im.height * 2 * U);
      Z.texto(letreroCosa.nom, cx, y0 + 20 * U, {tam: 't', al: 'center', col: CZ.claro}); l.forEach((q, i) => Z.texto(q, cx, y0 + (34 + i * 13) * U, {al: 'center'})); ctx.restore();
    }
  }
  function botonCosa(b) { // redondo como los demás: adentro lo que llevas, y en el aro un tramo por sala que falta
    if (!cosa) return; const im = A.cachi[cosa.k], n = COSAS[cosa.k].salas, lista = listaCosa(cosa), [x, y, r] = redondo(b.cosa, {falta: 1 - cosa.carga / n}), e = Math.max(1, Math.min(Z.U, Math.floor(r * 1.5 / im.height)));
    if (n > 1 && !lista) for (let i = 0; i < n; i++) aro(x, y, r + dpr, CZ.noche, 4 * dpr, i / n - 0.012, i / n + 0.012);
    ctx.save(); ctx.imageSmoothingEnabled = false; if (!lista) ctx.globalAlpha *= 0.45; ctx.drawImage(im, Math.round(x - im.width * e / 2), Math.round(y - im.height * e / 2), im.width * e, im.height * e); ctx.restore();
    if (!tactil()) teclita('C', x, y + r - 2 * Z.U);
  }
  function armaSuelo(it) { // flota con un brillo del color de su calidad
    const col = QCOL[TEMPLATES[it.id]?.q] || '#fff8e6', bob = Math.sin((clock - it.t0) / 260) * 1.5;
    sombra(it.x, it.y, 6); ctx.globalAlpha = 0.35 + 0.15 * Math.sin(clock / 180); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(it.x, it.y - 1, 9, 3.5, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    if (!iconoArma(it.id, it.x, it.y - 10 + bob, 0.75)) { ctx.fillStyle = col; ctx.fillRect(it.x - 2, it.y - 16 + bob, 4, 12); }
  }
  equipar(enMano());
  let yo = {x: 192, y: 150, hp: CB.corazones, max: CB.corazones, arm: CB.armadura, cristal: 0, rompe: 0, escudo: false, hojas: null, a: -Math.PI / 2, flip: false, inv: 0, amparo: 0, rodar: null, rodarT: -9999, golpeT: -9999, combo: 0, carga: null, energia: 100, muerto: 0, esc: 1, escMax: 1, heridoT: -9999, escSig: 0}; // esc: escudo que se recarga si no te pegan
  const YO = yo; // en el anfitrión, mientras piensa un monstruo, yo apunta a su blanco (puede ser un compañero)
  let bajas = 0, maz = 'cripta', ESC = {nivel: 1, hp: 1, dano: 0};
  // el descenso: piso actual (1..16), semilla de la partida, portal de salida y la oferta del cofre de la entrada
  let piso = 1, seed = 0, portal = null, ofertaPiso = [], jefeFin = false, cobradoEn = 0;
  // avisos al servidor que esperan respuesta: se reenvían cada 4 s hasta que llega (la red del celular se corta)
  const pend = {};
  const enviar = (clave, m) => { pend[clave] = {m, t: performance.now()}; send(m); };
  const reenviar = () => { const t = performance.now(); for (const x of Object.values(pend)) if (t - x.t > 4000) { x.t = t; send(x.m); } };
  PILARES = PILARES4; OLAS = OLAS_DE.fortaleza;
  let diferidos = [], restos = [], manchas = [], quedan = [], agarre = null; // restos: astillas de cajas y barriles
  const tipoProp = (x, y, id) => { const h = (x * 7 + y * 13 + (id + 3) * 29) % 9; return h < 2 ? 'caja' : h < 3 ? 'barril' : 'jarron'; }; // ráfagas de los monstruos: disparos que salen un poco después
  let ene = [], balas = [], marcas = [], ondas = [], fxs = [], textos = [], jarrones = [], items = [], efc = [], campanaT = -9999; // efc: efectos de la jefa de la catedral
  let inicio = 0, jefe = null, ola = 0, fase = 'abriendo', faseT = 0, rejas = 0, run = null, pausa = 0, temblor = 0, stopHasta = 0, cartel = null, premio = null, objeto = null, lleno = false, fin = null, clock = 0, spawnCola = [];
  for (const [x, y] of [[44, 74], [340, 74], [44, 196], [340, 196], [192, 92], [96, 150], [288, 150]]) jarrones.push({x, y, hp: 1, brillo: Math.random() * 5000});
  // mazmorra de salas: mapa armado con la semilla del servidor; cada sala es esta misma arena
  let nucleo = false; // el Gólem de magma cayó en esta vuelta (el premio lo cobra el paso 5)
  let caidasN = 0, fogataPrendida = false, fogataT = 0; const abatidos = new Set(); // la Guarida larga: caídas de la vuelta, la fogata del piso y los monstruos muertos (siguen muertos tras una caída)
  let bolasT = [], sobreTele = 0; const llaves = new Map(); // el Taller: bolas que ruedan, cuándo pisaste el teletransporte y los interruptores prendidos (sala -> cuándo)
  let packsDespiertos = new Set(), packsTocados = new Set(); // grupos dormidos de la pieza (Guarida larga): los que ya despertaron y los que recibieron un golpe
  const caeSin = new Set(), rocasT = new Map(); let caeT0 = 0, caeDesde = 0; // las Fraguas: tramos del puente de la escondida que ya se cayeron, cuándo lo pisaste y por qué punta; cuándo cae la próxima roca de cada zona
  let mapa = null, salaId = -1, cambio = null, puntos = [], cofre = null, cofres = 0; // cofres: abiertos + salas secretas halladas (el servidor da botín por cada uno)
  const fondoCri = new Map(); let deco = [];
  const charcosAct = () => (mapa && salaId >= 0 && salaAct()?.charcos) || CHARCOS; // los pozos de lava: dos de siempre, o los que traiga la sala hecha a mano
  const cocina = crearCocina({ctx: () => ctx, clock: () => clock, sala: () => (mapa && salaId >= 0 ? salaAct() : null), deco: () => deco, ene: () => ene, yo: () => YO, jarrones: () => jarrones, manda: () => soyHost, ceniza: () => bend.ceniza, img: () => A.infCo, inf: () => A.inf, llama: INF.brasero,
    son: (...a) => son(...a), vfx: (...a) => vfx(...a), sombra: (...a) => sombra(...a), temblor: (n) => { temblor = Math.max(temblor, n); }, evento: (e) => evento(e), romper: (j) => romper(j), herirme: (...a) => { yo = YO; return herirme(...a); }, quemar: (m, d) => { llamear(m); dañar(m, d, -Math.PI / 2, 2, false); if (!m.muerto) prender(m, {n: 3, sig: clock + 450, d: Math.max(0.3, d * 0.15)}); }});
  const luzCat = crearLuz({ctx: () => ctx, clock: () => clock, maz: () => maz, sala: () => (mapa && salaId >= 0 ? salaAct() : null), deco: () => deco, ene: () => ene, yo: () => YO, A: () => A.cat || {}, campana: () => campanaT, son: (...a) => son(...a), vfx: (...a) => vfx(...a), brillo: (...a) => brillo(...a), sombra: (...a) => sombra(...a), orbe: (...a) => orbe(...a), evento: (e) => evento(e)});
  const sueno = crearSueno({ctx: () => ctx, clock: () => clock, ene: () => ene, yo: () => YO, gente: () => [YO, ...amigosVivos()].filter((g) => g.hp > 0), manda: () => soyHost, img: () => A.gorros, son: (...a) => son(...a), fx: (o) => fxAdd('estallido', {...o, dur: 170, a: -Math.PI / 2, q: 1, el: 'agua', s: 0.6, sem: 1}), nace: (k, x, y, extra) => { const n = ene.length; nacerEn(k, x, y, extra); const m = ene.length > n ? ene.at(-1) : null; if (m) chocar(m, m.r); return m; }, premio: () => { evento({k: 'ds', s: salaId}); dulcesSuenos(); }});
  const prestado = {ctx: () => ctx, clock: () => clock, jefe: () => jefe, yo: () => YO, cosas: () => A.cosas, manda: () => soyHost, intro: () => enIntro(), presta: () => prestaJefe(), sombra: (...a) => sombra(...a), herirme: (d, de) => herirme(d, de), vfx: (...a) => vfx(...a), brillo: (...a) => brillo(...a), son: (...a) => son(...a), franja: dibujarFranja, evento: (e) => evento(e), temblor: (n) => { temblor = Math.max(temblor, n); }, para: (ms) => { stopHasta = Math.max(stopHasta, performance.now() + ms); }, limX: (x) => clamp(x, X0 + 12, X1 - 12), limY: (y) => clamp(y, Y0 + 10, Y1 - 10),
    atras: () => (soyHost ? 0 : RETRASO), hoja: (n) => A.propios?.[n], jarrones: () => jarrones, pon: (o) => { jarrones.push(o); }, saca: (f) => { jarrones = jarrones.filter((o) => !f(o)); }, item: (o) => items.push({t0: clock, ...o}), monedas: (...a) => soltarMonedas(...a), esquirlas: (...a) => esquirlas(...a), flota: (...a) => flotar(...a),
    vista: () => vista, haz: dibujarHaz, marcas: () => marcas, amigos: () => [...amigos.values()].filter((g) => !g.lejos), ceniza: () => !!bend.ceniza, quema: () => herirme(1, null, 900, true, 't:lava'), decir: (...a) => decir(...a), musica: (n) => musica(n), lento: (...a) => lento(...a),
    cura: (n = 99) => { const de = Math.max(0, YO.hp); if (YO.caido) revivir(n); else if (YO.hp > 0) YO.hp = Math.min(YO.max, YO.hp + n); const d = YO.hp - de; if (d <= 0) return; const e = Math.floor(d + 0.01); flotar(`+${e || ''}${['', '¼', '½', '¾'][Math.round((d - e) * 4) % 4]}`, YO.x, YO.y - 24, '#ff8a9a', true); son('g-curar', 0.8); vfx('corazon', YO.x, YO.y - 12, 0.6); },
    alFoso: () => alFoso(), presenta: (x, y, z = 1.18) => { intro = {t0: clock, n: 0, tic: 0}; acercar(x, y, z, INTRO.sale + 200); }, alPartir: (f) => alPartir(f), termina: (x, y) => { fase = 'libre'; faseT = clock; musica('victoria'); abrirPortal(x, y, true); }};
  const femur = crearFemur(prestado), otros = {gusano: crearCortejo(prestado), angel: crearVitriel(prestado), capitan: crearBerta(prestado), demonio: crearDemonio(prestado)}; // el otro jefe de cada zona: cada uno en su módulo, con las mismas puertas
  const suyo = () => (jefe?.otro ? otros[jefe.otro] : jefe?.var ? femur : null) || null, raiz = (e) => e.dueno || e; // raiz: a quién le duele de verdad (una pieza, a su jefe)
  const porCuadro = (e, k) => { const o = raiz(e); if (o[k] === clock) return false; o[k] = clock; return true; }; // lo que quema de a poco cuenta una vez por dueño, aunque toque varias piezas
  const canones = crearCanones({ctx: () => ctx, clock: () => clock, sala: () => (mapa && salaId >= 0 ? salaAct() : null), deco: () => deco, ene: () => objetivos(), yo: () => YO, gente: () => [YO, ...amigosVivos()].filter((g) => g.hp > 0), jarrones: () => jarrones, manda: () => soyHost, img: () => A.esp, cuartel: () => A.cuartel, tapan: () => [...murosAct(), ...barrotes(), ...deco.map((q) => q.caja)], danar: (m, d, a, emp) => dañar(m, Math.max(d, (m.max || 0) * 0.5), a, emp, false), romper: (...a) => romper(...a), herirme: (...a) => herirme(...a), son: (...a) => son(...a), vfx: (...a) => vfx(...a), brillo: (...a) => brillo(...a), sombra: (...a) => sombra(...a), evento: (e) => evento(e), temblor: (n) => { temblor = Math.max(temblor, n); }});
  const esp = crearEspeciales({ctx: () => ctx, clock: () => clock, maz: () => maz, sala: () => (mapa && salaId >= 0 ? salaAct() : null), deco: () => deco, yo: () => YO, img: () => A.esp, suelos: () => A.espSuelo, centro: () => [CX, CY], limpia: () => limpias.has(salaId), menu: () => !!eleccion, habla: () => habla?.v, hablar: (...a) => hablar(...a), son: (...a) => son(...a), sombra: (...a) => sombra(...a), brillo: (...a) => brillo(...a), pide: () => { if (salaAct().tipo === 'reto' && pedestal && !pedestal.tomado && !eleccion && fase === 'libre' && yo.hp > 0) { pedestal.dentro = true; tocarReto(); } }});
  // sensación: racha de bajas, cámara lenta con zoom, monedas que saltan y reliquias de los altares
  let racha = {n: 0, t: -1e9, max: 0, pop: 0}, lentoHasta = 0, lentoK = 1, zoom = null, monedas = [], oro = 0, oroPop = 0, oroCadena = 0, oroUlt = 0, oroSon = 0, cuota = 0, cuotaPor = 1, pedestal = null, anuncio = null, reliqs = [], coronaN = 0; const rel = {};
  // bendiciones de la partida: nivel de cada una, la elección abierta (el juego se queda quieto) y sus contadores
  let camino = null, caminoSig = null, puestos = []; // el camino que se eligió para este piso y lo que vende la tienda
  const bend = {}; armaLista = true; let eleccion = null, golpesN = 0, ataquesN = 0, brasasL = [], brasaT = 0, espinaT = 0;
  // bendiciones nuevas: familias activas (transformación), rencor de la sala, sangría y codicia acumuladas, segunda vida, huevos
  let famAct = [], rencorN = 0, sangriaK = 0, segundaYa = false, salasN = 0, alcanciaT = -1e9, combateS = 0, quietoT = 0, flashT = -1e9, serieP = 0, serieT = -1e9, monedasRun = 0;
  const tieneFam = (f) => famAct.includes(f);
  // el plato del fogón: qué hace cada uno está en calabozo-plato.mjs y sus números en plaza-fogon.mjs
  const plato = crearPlato({clock: () => clock, yo: () => YO, vivo: () => YO.hp > 0 && !fin && !!run, practica: () => !!PR, host: () => soyHost, run: () => run, piso: () => piso, peleando: () => (fase === 'olas' || fase === 'jefe') && !eleccion, objetivos: () => objetivos(), fuerza: () => F.dano * mult * CB.dano, oro: () => oro, paga: (n) => { oro -= n; oroPop = clock; },
    enviar: (k, m) => enviar(k, m), evento: (o) => evento(o), despues: (ms, f) => despues(ms, f), elegir: (sem, salto, tit) => abrirEleccion(sem, salto, tit), herirme: (d, de) => herirme(d, de), danar: (e, d, a, emp) => dañar(e, d, a, emp, false), dentro: (x, y) => [clamp(x, X0 + 4, X1 - 4), clamp(y, Y0 + 2, Y1)], tiembla: (n) => { temblor = Math.max(temblor, n); }, lento: (k, ms) => lento(k, ms),
    flotar: (...a) => flotar(...a), son: (...a) => son(...a), audio: (n, o) => Audio.play(n, o), brillo: (...a) => brillo(...a), vfx: (...a) => vfx(...a), fx: (k, o) => fxAdd(k, o), pieza: (n, g, x, y, R, dur) => ponPieza({pieza: n, gama: g, x, y, R, dur}), sombra: (...a) => sombra(...a)});
  function recalcBend() { // daño, crítico y ritmo según lo que tienes
    if (!base0) return;
    famAct = familiasDe(bend, EL); // el elemento del arma cuenta: cambiar de arma puede armar o desarmar tu familia
    const k = (1 + bv('filo')) * (1 + bv('mazazo')) * (bend.frenesi ? 0.85 : 1) * (1 + sangriaK) * (1 + Math.min(bv('doble'), Math.floor(monedasRun / 10) * 0.01)) * plato.dano();
    CB.dano = Math.round(base0.dano * k * 100) / 100; CB.critProb = Math.min(0.75, base0.crit + bv('suerte') + (tieneFam('sombra') ? 0.08 : 0) + plato.crit());
    if (ESPERA0) ESPERA = ESPERA0 * (bend.mazazo ? 1.35 : 1) * (1 - bv('frenesi'));
  }
  // vida de los monstruos: tu nivel y, encima, lo que suben tus bendiciones de daño
  const hpEsc = (base = 0) => ESC.hp * vidaBase(base) * grupoK; // la vida solo la sube el piso (lo que agarras te hace más fuerte de verdad); los grandes ya vienen duros: suben menos
  const bv = (k) => valorBend(bend, k), rodarMs = () => 1000 / CB.vel * (1 - bv('pies')) * plato.espera();
  const kMon = () => (MAZMORRAS[maz]?.monedas ?? 1) * (CAMINOS[camino]?.monedas ?? 1) * plato.monedas(), rachaDur = () => (rel.reloj ? 7000 : 3500); // cripta: fondo pintado por sala y adornos que estorban (sarcófagos, braseros)
  const rotasDe = new Map(); let trampas = {rotas: new Set(), pisa: new Map(), tiro: new Map()};
  const rotosLejos = new Map(); // en grupo: golpes a jarrones de salas donde no estás (sala:índice → golpes)
  const limpias = new Set(), visitadas = new Set(), jarrosDe = new Map(), itemsDe = new Map(), abiertas = new Set(), golpesMuro = new Map();
  const OPUESTA = {n: 's', s: 'n', e: 'o', o: 'e'};
  const salaAct = () => mapa?.salas[salaId];
  const enCocina = () => COCINA && maz !== 'catedral' && !!A.coc?.sala && salaAct()?.tipo !== 'jefe';
  const temaAct = () => (mapa && salaId >= 0 ? salaAct()?.tema : null) || 'piedra';
  const PELEA_T = ['pelea', 'elite', 'portal', 'pasillo', 'semijefe', 'pruebas', 'puentes']; // salas donde se pelea (el pasillo, la Flor, las pruebas y los puentes son de la Guarida larga)
  const peleas = () => mapa ? mapa.salas.filter((x) => PELEA_T.includes(x.tipo)) : [];
  const avance = () => peleas().filter((x) => limpias.has(x.id)).length;
  // puertas visibles de la sala: las secretas solo después de romper el muro
  const abierta = (id) => abiertas.has(Math.min(id, salaId) + '-' + Math.max(id, salaId)) || !!(mapa.salas[id].cae || salaAct().cae || (salaAct().tipo === 'secreta' && mapa.mundo === 'fraguas')); // en las Fraguas el desafío de la escondida es el puente que se cae, no un muro
  const salidas = () => { const ps = puertasDe(mapa, salaAct()); for (const [d, id] of Object.entries(ps)) if ((mapa.salas[id].tipo === 'secreta' || salaAct().tipo === 'secreta') && !abierta(id)) delete ps[d]; return ps; };
  const secretaJunto = () => { const ps = puertasDe(mapa, salaAct()); return Object.entries(ps).filter(([, id]) => mapa.salas[id].tipo === 'secreta' && !abierta(id)); };
  function entrarSala(id, por) {
    if (salaId >= 0) { jarrosDe.set(salaId, jarrones); itemsDe.set(salaId, items.filter((it) => !it.tomado)); } // lo que dejaste en el suelo te espera
    salaId = id; visitadas.add(id); const sa = salaAct(); ponerGeo(sa); camSnap = true;
    guardarHacha(); man.limpiar(); for (const g of amigos.values()) g.hacha = g.man = null; // la puerta no se la queda
    olaT = 0; pastasN = 0; pastaD = null; if (!rotasDe.has(id)) rotasDe.set(id, new Set()); trampas = {rotas: rotasDe.get(id), pisa: new Map(), tiro: new Map((sa.troneras || []).map((x, i) => [x, Infinity])), carril: new Map()}; bolasT = []; sobreTele = 0;
    PILARES = sa.tipo === 'jefe' && otroAqui()?.sinPilares ? [] : sa.pilares; caidas = []; caeSin.clear(); caeT0 = 0; rocasT.clear(); yo.seguro = null; hielos = []; lluviaT = clock + 1800; ene = []; balas = []; diferidos = []; restos = []; manchas = []; quedan = []; agarre = null; marcas = []; ondas = []; items = itemsDe.get(id) || []; spawnCola = []; jefe = null;
    jarrones = jarrosDe.get(id) || sa.jarrones.filter(([x, y]) => maz !== 'infierno' || !charcosAct().some((c) => x > c.x && x < c.x + 58 && y > c.y && y < c.y + 57)).map(([x, y, t], i) => { const tipo = t || (maz === 'cripta' && !COCINA ? 'jarron' : tipoProp(x, y, id)), g = rotosLejos.get(id + ':' + i) || 0; return {x, y, i, tipo, hp: Math.max(0, (tipo === 'caja' ? 2 : 1) - g), brillo: Math.random() * 5000}; });
    if (sa.hecha === 'bodega') bodega = jarrones;
    if (!limpias.has(id)) { if (sa.hecha === 'podrido') recuerdo.tablas = rotasDe.get(id); if (sa.hecha === 'puentes') recuerdo.a = 0; if (sa.hecha === 'duermen') recuerdo.w = 0; if (sa.hecha === 'ritual') recuerdo.z = 0; }
    const lado = GR ? (GR.yo - 1.5) * 9 : 0; // en grupo cada uno entra un poco al lado del otro
    if (por) { const p = DIR_PUERTA[por]; yo.x = clamp(p.x + p.dx * 26 + (p.dx ? 0 : lado), X0, X1); yo.y = clamp(p.y + p.dy * 26 + (p.dy ? 0 : lado * 0.6), Y0, Y1); } else { yo.x = CX + lado; yo.y = CY; }
    yo.rodar = null; efc = []; brasasL = []; fxs = []; nubes = []; giroEsp = null; babas = []; // el fuego del dash y los efectos no pasan a la sala nueva
    const ps = puertasDe(mapa, sa);
    puntos = Object.entries(ps).filter(([d]) => d !== por).map(([d]) => DIR_PUERTA[d]);
    if (!puntos.length) puntos = (sa.entran?.length ? sa.entran : [[96, 100], [288, 100], [96, 186], [288, 186]]).filter(([x, y]) => Math.hypot(x - yo.x, y - yo.y) > 70).map(([x, y]) => ({x, y, dx: 0, dy: 0}));
    cofre = sa.tipo === 'tesoro' && !limpias.has(id) ? {x: CX, y: CY + 8, abierto: 0} : id === mapa.inicio && ofertaPiso.length && !limpias.has(id) ? {x: sa.fogata ? sa.fogata[0] : CX, y: sa.fogata ? sa.fogata[1] + 44 : CY - 32, abierto: 0, oferta: true} : null; // junto a la fogata de la Guarida larga, no encima
    portal = (sa.tipo === 'portal' || sa.tipo === 'semijefe') && limpias.has(id) ? {x: CX, y: CY, t0: clock - 1000, dentro: 1} : sa.tipo === 'jefe' && jefeFin ? {x: CX, y: CY - 20, t0: clock - 1000, jefe: true, dentro: 1} : null;
    deco = PR ? [] : sa.deco || (['fortaleza', 'catedral', 'infierno'].includes(maz) && sa.hecha) ? decoCripta(sa, id) : maz === 'cripta' && !(COCINA && sa.tipo !== 'jefe') ? decoCripta(sa, id) : []; monedas = []; luzCat.entra(limpias.has(id)); cocina.entra(); canones.entra(); femur.entra(); { const f = otros.demonio.enFoso(); for (const o of Object.values(otros)) o.entra(); if (f) medir(); } sueno.entra();
    pedestal = !limpias.has(id) && ['altar', 'reto', 'trato'].includes(sa.tipo) ? {x: sa.toca?.[0] ?? CX, y: sa.toca?.[1] ?? CY - 20, t0: clock} : null;
    if (sa.tipo === 'tienda') bazarX = CX; // la tienda nunca trae puerta arriba (plaza-roguelike): el puesto va siempre al centro
    puestos = sa.tipo === 'tienda' ? abrirTienda(sa) : []; if (puestos.length) deco = [{tipo: 'bazar', y: 0, caja: [CX - 122, 40, 244, CY - BAZAR.base - 40]}];
    ponerJaula(sa); if (sa.tipo !== 'rescate') habla = null; esp.entra();
    packsDespiertos = new Set(); packsTocados = new Set();
    const conPacks = !!sa.packs?.length && !limpias.has(id);
    if (conPacks && soyHost) sa.packs.forEach((pk, i) => miembrosDe(pk).forEach((mb, j) => { if (!abatidos.has(`p${id}:${i}:${j}`)) nacerEn(mb.k, mb.x, mb.y, {pack: i, mi: j, dormido: 1}); })); // esperan quietos en su sitio (los muertos no vuelven)
    yo.hueso = (sa.monstruos.length || conPacks || sa.tipo === 'jefe' || sa.tipo === 'semijefe') && !limpias.has(id) ? bv('hueso') + (tieneFam('hueso') ? 1 : 0) : 0; rencorN = 0; combateS = 0;
    if (PELEA_T.includes(sa.tipo) && !limpias.has(id)) { const n = sa.packs ? sa.packs.reduce((a, pk) => a + pk.k.length, 0) : sa.tipo === 'semijefe' ? 1 : sa.monstruos.length; cuota = Math.round(CAL_MONEDA_PISO * 3 / Math.max(1, peleas().length) * kMon()); cuotaPor = Math.max(1, Math.round(cuota / Math.max(1, n))); const ya = abatidosEn(id); if (ya) cuota = Math.round(cuota * Math.max(0, n - ya) / Math.max(1, n)); } else cuota = 0; // tras una caída la sala no paga otra vez lo que ya pagó
    if ((sa.tipo === 'jefe' || sa.tipo === 'semijefe') && !limpias.has(id)) { fase = 'cerrando'; faseT = clock; son('reja'); return; }
    if ((sa.monstruos.length || conPacks) && !limpias.has(id)) {
      fase = 'cerrando'; faseT = clock; son('reja');
      if (soyHost && pijama()) sueno.acuesta(sa, (i) => abatidos.has(`o${id}:${i}`));
      if (sa.tipo === 'elite') decir('¡Élite!', 1400);
      return;
    }
    fase = 'libre'; rejas = 0;
    if (sa.tipo === 'secreta' && !limpias.has(id) && mapa.larga) { limpias.add(id); cofres++; decir('¡Sala secreta!', 1600); son('estrella'); cofre = {x: CX, y: CY - 8, abierto: 0, escondido: true, q: 2}; return; } // la Guarida larga: un cofre escondido
    if (sa.tipo === 'secreta' && !limpias.has(id)) { limpias.add(id); cofres++; decir('¡Sala secreta!', 1600); son('estrella'); const a = armaSecreta(seed, piso); for (let i = 0; i < 3; i++) items.push(!i && a ? {k: 'arma', id: a, x: CX - 20, y: CY + 8, t0: clock} : {k: i ? 'corazon' : 'cristal', x: CX - 20 + i * 20, y: CY + 8, t0: clock}); }
  }
  function dulcesSuenos() { flotar('¡Dulces sueños!', yo.x, yo.y - 52, '#e6d4ff', true); son('estrella', 0.5, 0.75); soltarMonedas(clamp(yo.x, X0 + 20, X1 - 20), clamp(yo.y - 20, Y0 + 10, Y1), Math.max(2, Math.round(PIJAMA.monedas * kMon()))); } // cayeron todos sin despertar a nadie
  function limpiarSala() {
    if (GR && soyHost) evento({k: 'limpia', id: salaId});
    limpias.add(salaId); fase = 'libre'; faseT = clock; luzCat.limpia(); ganarCosa(salaId); if (alivio(piso, yo.hp) && !mapa?.larga) items.push({k: 'medio', x: CX + 26, y: CY + 10, t0: clock + 250}); son('reja'); yo.arm = Math.max(yo.arm, 0); temblor = Math.max(temblor, 4);
    decir(salaAct().tipo === 'elite' ? '¡ÉLITE DERROTADA!' : salaAct().tipo === 'reto' ? '¡DESAFÍO SUPERADO!' : salaAct().tipo === 'rescate' ? '¡JAULA ABIERTA!' : '¡SALA LIMPIA!', 1300); son('estrella', 0.8);
    if (cuota > 0) { soltarMonedas(clamp(yo.x, X0 + 20, X1 - 20), clamp(yo.y - 20, Y0 + 10, Y1), cuota); cuota = 0; }
    if (salaAct().tipo === 'elite') { items.push({k: 'cristal', x: CX, y: CY + 8, t0: clock}); const a = armaElite(seed, piso); if (a) items.push({k: 'arma', id: a, x: CX + 24, y: CY + 8, t0: clock}); despues(900, () => abrirEleccion(salaId * 13 + 5)); }
    if (salaAct().tipo === 'rescate') abrirJaula();
    if (salaAct().tipo === 'reto') { items.push({k: 'corazon', x: CX, y: CY + 12, t0: clock}); despues(900, () => abrirEleccion(salaId * 13 + 9, 2, 'Premio del desafío')); }
    if (salaAct().tipo === 'portal' || salaAct().tipo === 'pruebas') abrirPortal(CX, CY, false); // la sala de pruebas del Taller cierra el tramo 2
    if ((bend.cristal || 0) >= 3 && yo.cristal < 2) { yo.cristal++; flotar('+1', yo.x, yo.y - 24, '#bfe3ff'); }
    rencorN = 0; combateS = 0; salasN++;
    if (bend.sangria && sangriaK < 0.3) { sangriaK = Math.min(0.3, sangriaK + bv('sangria')); recalcBend(); flotar(`Sangría +${Math.round(bv('sangria') * 100)} %`, yo.x, yo.y - 34, '#ff6878'); }
    if (bend.gallina && salasN % bv('gallina') === 0) { items.push({k: 'huevo', cu: (bend.gallina || 0) >= 3 ? 1 : 0.5, x: clamp(yo.x + 18, X0 + 10, X1 - 10), y: clamp(yo.y + 6, Y0 + 10, Y1), t0: clock}); son('estrella', 0.5, 1.4); }
  }
  function cruzarPuertas() { // al empujar contra una puerta abierta, pasa a la sala vecina
    if (fase !== 'libre' || cambio) return;
    const ps = salidas(), [mx, my] = mover();
    const D = DIR_PUERTA, toca = {n: yo.y <= Y0 + 1 && Math.abs(yo.x - D.n.x) < 24 && my < -0.3, s: yo.y >= Y1 - 1 && Math.abs(yo.x - D.s.x) < 24 && my > 0.3,
      o: yo.x <= X0 + 1 && Math.abs(yo.y - D.o.y) < 24 && mx < -0.3, e: yo.x >= X1 - 1 && Math.abs(yo.y - D.e.y) < 24 && mx > 0.3};
    for (const [d, id] of Object.entries(ps)) if (toca[d]) { if (GR) pedirSala(id, OPUESTA[d]); else { cambio = {t0: clock, id, por: OPUESTA[d], hecho: false}; son('paso', 0.5); } return; }
  }

  // todo efecto entra como pieza de calabozo-efectos.mjs: el nombre dice cuál, y las que caen juntas se funden
  const ponPieza = (p) => sumarPieza(fxs, {k: 'pieza', t0: clock, s: Math.floor(Math.random() * 4), ...p});
  const ORBE_G = {rojo: 'peligro', fuego: 'fuego', veneno: 'veneno', alma: 'arcano', lagrima: 'agua'};
  const gamaEl = () => (GAMAS[EL] ? EL : 'acero');
  const fxAdd = (k, o) => {
    if (k === 'trozos') return ponPieza({pieza: 'trozos', gama: 'polvo', R: 16, dur: 420, x: o.x, y: o.y});
    if (k === 'polvo') return ponPieza({pieza: 'humo', gama: 'polvo', R: 12, dur: 380, x: o.x, y: o.y});
    if (k === 'impacto') return ponPieza({pieza: 'chispa', gama: gamaEl(), R: 9, dur: 240, x: o.x, y: o.y});
    if (k === 'estalla') { ponPieza({pieza: 'explosion', gama: gamaEl() === 'acero' ? 'fuego' : gamaEl(), R: Math.min(32, Math.max(10, o.r || 14)), dur: 500, x: o.x, y: o.y}); return ponPieza({pieza: 'onda', gama: 'polvo', R: Math.max(12, o.r || 14), dur: 340, x: o.x, y: o.y}); }
    if (k === 'nova') { for (let i = 0; i < 7; i++) ponPieza({pieza: 'hielo', gama: 'hielo', R: 11, dur: 460, t0: (o.t0 ?? clock) + 70, x: o.x + Math.cos(i * 0.9) * 44, y: o.y + Math.sin(i * 0.9) * 26}); return ponPieza({pieza: 'onda', gama: 'hielo', R: 74, dur: 420, x: o.x, y: o.y}); }
    fxs.push({k, t0: clock, ...o});
  };
  const brillo = (n, x, y, esc = 1, o = {}) => {
    const t0 = clock + (o.tras || 0); if (n === 'arcoiris') { fxs.push({k: 'haz', gama: 'rosa', x, y, a: o.rot || 0, largo: o.largo || 120, t0, dur: 420}); return; }
    for (const p of piezasDe('b', n, esc, o.crece)) ponPieza({...p, gama: n === 'lunaAzul' ? gamaEl() : p.gama, dur: p.dur || Math.max(400, (o.ms || 80) * 5), x, y, t0, sigue: o.sigue, dx: o.sigue ? x - o.sigue.x : 0, dy: o.sigue ? y - o.sigue.y : 0});
  };
  const BR_EL = {fuego: ['chispaR', 0.8], hielo: ['hielo', 0.75], agua: ['nubeA', 0.5], sombra: ['morada', 0.45], luz: ['flashR', 0.8], arcano: ['chispaA', 0.8], rosa: ['lunaRosa', 0.6]};
  const vfx = (n, x, y, esc = 1, o = {}) => { let f = null; for (const p of piezasDe('v', n, esc)) f = ponPieza({...p, x, y, sigue: o.sigue, dx: o.sigue ? x - o.sigue.x : 0, dy: o.sigue ? y - o.sigue.y : 0, loop: !!o.loop, hasta: o.hasta}); return f; };
  const flotar = (txt, x, y, col = '#fff8e6', grande = false, ms = 0) => textos.push({txt, x, y, col, t0: clock, grande, ms, vx: ms ? 0 : (Math.random() - 0.5) * 20}); // ms: lo que dura, si es una frase para leer
  const decir = (txt, dur = 1600) => { cartel = {txt, t0: clock, dur}; };

  // música (oleadas / jefe) y sonidos propios del calabozo; respetan los interruptores de música y sonido
  const MUS = {};
  // batalla, jefe, infierno, victoria y derrota: música temporal (ver temporal/gt/LEEME.md)
  for (const [n, url, loop = true] of [['calabozo', 'temporal/gt/m-batalla'], ['jefe', 'temporal/gt/m-jefe'], ['infierno', 'temporal/gt/m-infierno'], ['victoria', 'temporal/gt/m-victoria'], ['derrota', 'temporal/gt/m-derrota', false], ['catedral', 'calabozo/c-ambiente'], ['catedralJefe', 'calabozo/c-ambiente-jefe']]) { const a = new window.Audio(`./${url}.mp3?v=1`); a.loop = loop; a.volume = 0; a.preload = 'auto'; MUS[n] = a; }
  if (!precargarCalabozo(Audio)) { const t = setInterval(() => { if (precargarCalabozo(Audio)) clearInterval(t); }, 500); setTimeout(() => clearInterval(t), 15000); }
  let voces = 0, tema = null;
  // las armas suenan aparte (armas-sonido.mjs); los nombres viejos que usan especiales y maniobras caen en la grabación que toca
  const SONA = crearSonidoArmas(Audio); let sonoT = -1, pegaCon = null; // sonoT: el turno cuyo silbido ya salió con el aviso. pegaCon: el arma de la bala que llega
  const son = (n, vol = 1, rate = 1) => {
    if (SONA.viejo(n, vol, rate, fam, ESG)) return;
    if (!SFX[n] && VAR[n]) n = VAR[n][Math.floor(Math.random() * VAR[n].length)];
    const b = Audio.files['cal:' + n], c = Audio.ctx, ahora = performance.now();
    if (!Audio.sfxOn || !b || c?.state !== 'running' || ahora - (ultimo[n] ?? -1e9) < 70 || voces >= 10) return;
    ultimo[n] = ahora; voces++;
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; src.playbackRate.value = rate; g.gain.value = Math.min(1, vol);
    src.connect(g).connect(c.destination); src.onended = () => { voces--; }; src.start();
  };
  const musica = (n) => {
    const t = maz === 'catedral' && (n === 'calabozo' || n === 'jefe') ? (n === 'jefe' ? 'catedralJefe' : 'catedral') : n === 'calabozo' && maz === 'infierno' ? 'infierno' : n;
    if (t !== tema && MUS[t]) { MUS[t].currentTime = 0; MUS[t].v = t === 'victoria' || t === 'derrota' ? 0.38 : MUS[t].v ?? 0; MUS[t].volume = MUS[t].v; }
    tema = t;
  };
  // voz de Kiki: 10 frases cortas (arte temporal, ver LEEME de la catedral)
  const VOZ = []; let vozAct = null;
  const voz = (i) => { if (!Audio.sfxOn) return; if (!VOZ[i]) { VOZ[i] = new window.Audio(`./calabozo/temporal/catedral/voz-${i}.mp3?v=1`); } if (vozAct && !vozAct.ended) vozAct.pause(); vozAct = VOZ[i]; vozAct.currentTime = 0; vozAct.volume = 0.85; vozAct.play().catch(() => {}); };
  function mezclar(dt) { for (const [n, a] of Object.entries(MUS)) { const callar = peli && performance.now() - peli.t0 < PELI.fin - 400, meta = Audio.musicOn && n === tema ? (callar ? 0.05 : sueno.calma() ? 0.13 : 0.38) : 0, paso = dt * (callar ? 2.5 : 0.8); a.v = clamp((a.v ?? 0) + clamp(meta - (a.v ?? 0), -paso, paso), 0, 1); a.volume = a.v; if (meta > 0 && a.paused && !a.ended) a.play().catch(() => {}); if (!meta && !a.paused && a.v === 0) a.pause(); } } // a.v: el volumen propio (en iPhone a.volume no cambia y la música vieja nunca se pausaba)
  Audio.callar(true);
  // ---------- el descenso ----------
  // cada piso es un mapa nuevo, armado con la semilla de la partida (el servidor arma el mismo)
  function entrarPiso(p) {
    plato.piso();
    if (yo.caido) revivir(); // al bajar de piso los caídos se levantan
    piso = p; const E = etapaDe(p); maz = E.maz; if (E.n === 1) { bodega = null; recuerdo = {}; } OLAS = OLAS_DE[maz]; PILARES = maz === 'infierno' ? PILARES6 : PILARES4;
    ESC = {nivel: p, ...escalaPiso(p)}; if (A.jefes) A.jefe = A.jefes[maz];
    if (PR) { mapa = {salas: [{...SALA_PATIO}], inicio: 0, seed: 1}; salaId = -1; ofertaPiso = []; fase = 'abriendo'; faseT = clock; return; }
    mapa = generarPiso(seed, p); camino = caminoSig; caminoSig = null;
    if (camino) { const K = CAMINOS[camino]; aplicarCamino(mapa, camino, semillaPiso(seed, p)); ESC.hp *= K.hp || 1; ESC.dano += K.dano || 0; }
    if (pijama()) invitar(mapa, azarCri(semillaPiso(seed, p) ^ 0x50a1));
    if (COCINA && maz !== 'catedral') for (const sa of mapa.salas) if (sa.monstruos) sa.monstruos = sa.monstruos.map((k) => A_COCINA[k] || 'z');
    salaId = -1; portal = null; cofre = null; jefeFin = false; pedestal = null; puestos = []; fogataPrendida = false; abatidos.clear();
    for (const c of [limpias, visitadas, abiertas, jarrosDe, itemsDe, rotasDe, golpesMuro, rotosLejos, llaves]) c.clear();
    ofertaPiso = ofertaCofre(seed, p); fase = 'abriendo'; faseT = clock;
    decir(camino ? CAMINOS[camino].nom : pijama() ? `La pijamada - Piso ${E.n}` : `Etapa ${E.etapa + 1} - Piso ${E.n}`, 1800);
  }
  // al llegar por un camino: el corazón de la calma o la bendición de los difíciles
  function premioCamino() {
    if (vian.has('sopa') && yo.hp > 0 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + 0.5); flotar('+½', yo.x, yo.y - 24, '#ff8a9a', true); son('g-curar', 0.5); }
    if (vian.has('frascos')) espN = espMax();
    const K = CAMINOS[camino]; if (!K) return;
    if (K.cura && yo.hp > 0 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + K.cura); flotar('+1', yo.x, yo.y - 24, '#ff8a9a', true); son('g-curar', 0.6); }
    if (K.premio) despues(900, () => abrirEleccion(piso * 19 + 5, K.premio, K.nom));
  }
  // ---------- las salas optativas ----------
  // tienda: una bendición, un corazón y un arma; se paga con las monedas de la partida (lo que ganas para la plaza no se toca)
  // vecino perdido: su jaula, quienes la cuidan y lo que dice. Sale una vez; si ya lo rescataste, la jaula guarda un corazón
  let jaula = null, habla = null; const vian = new Set(); let vianDice = false; // vian: lo que trajiste de los puestos de la Plaza
  const hablar = (v, txt, dur = 4200) => { habla = {v, txt, t0: clock, dur}; };
  function ponerJaula(sa) {
    jaula = null; if (sa.tipo !== 'rescate') return;
    const v = presoDe(piso), x = CX, y = CY - 6, abierta = limpias.has(salaId);
    jaula = {x, y, v: v && !abierta && !(S.vec || []).includes(v.id) ? v : null, premio: !abierta, ab: abierta ? -1e6 : 0};
    deco = [...deco, {tipo: 'jaula', y: 0, caja: cajaJaula(x, y)}];
    if (jaula.v) despues(500, () => { if (salaAct()?.tipo === 'rescate' && jaula?.v && !jaula.ab) hablar(jaula.v, jaula.v.preso, 5200); });
  }
  function abrirJaula() { // cayó quien la cuidaba: se abre sola
    if (!jaula || jaula.ab) return; jaula.ab = clock; jaula.premio = false; temblor = Math.max(temblor, 5); son('g-crack', 0.7); son('reja', 0.6);
    for (let i = 0; i < 3; i++) brillo('sol', jaula.x - 12 + i * 12, jaula.y - 14, 0.45, {tras: i * 25}); vfx('polvoC', jaula.x, jaula.y + 6, 0.6);
    items.push({k: 'corazon', x: jaula.x + (jaula.v ? 30 : 0), y: jaula.y + 20, t0: clock});
    const v = jaula.v; if (!v) return;
    jaula.sale = clock + 380; enviar('rescate' + piso, {t: 'calabozoRescate', id: run, piso}); S.vec = [...(S.vec || []), v.id];
    despues(900, () => { hablar(v, v.libre, 4600); son('estrella', 0.7); });
  }
  function pasoJaula() {
    if (!jaula) return;
    if (jaula.sale && !jaula.fue && clock - jaula.sale > 5600) { jaula.fue = clock; for (let i = 0; i < 8; i++) brillo('estrellaOro', jaula.x + 4 + Math.cos(i * 0.8) * 10, jaula.y + 6 - i * 5, 0.7, {ms: 26, tras: i * 40}); vfx('polvoC', jaula.x + 4, jaula.y + 16, 0.5); son('portal', 0.4); decir(`${jaula.v.nombre} vuelve a la Plaza`, 2600); jaula.v = null; }
    if (jaula.ab || fase !== 'libre' || cambio || eleccion || yo.hp <= 0 || limpias.has(salaId)) return;
    if (Math.abs(yo.x - jaula.x) < 27 && yo.y > jaula.y - 24 && yo.y < jaula.y + 15) { if (GR) evento({k: 'reto', s: salaId}); jaula.golpe = clock; empezarReto(); }
  }
  function dibujarRescate() {
    const J = jaula, v = J.v, dentro = v && !(J.sale && clock > J.sale), fr = Math.floor(clock / 150) % 8;
    dibujarJaula(ctx, J.x, J.y, clock, {ab: J.ab ? clock - J.ab : 0, tiembla: J.golpe && clock - J.golpe < 420 ? 1 - (clock - J.golpe) / 420 : 0, quien: (x, y) => {
      if (dentro) drawChar(ctx, v.look, 0, fr, x, y, yo.x < x, 1); else if (J.premio && !v && A.cor) ctx.drawImage(A.cor, 0, 0, 16, 16, x - 8, Math.round(y - 19 + Math.sin(clock / 300) * 2), 16, 16);
    }});
  }
  function dibujarLibre() { // sale de un salto y se queda a decir lo suyo
    const J = jaula, k = clamp((clock - J.sale) / 420, 0, 1), y = J.y - 7 + k * 24, z = Math.sin(k * Math.PI) * 16 + (k >= 1 && clock - J.sale < 2600 ? Math.abs(Math.sin((clock - J.sale) / 150)) * 5 : 0);
    sombra(J.x + k * 4, y, 6); drawChar(ctx, J.v.look, 0, Math.floor(clock / 130) % 8, J.x + k * 4, y - z, yo.x < J.x, 1);
  }
  // lo que dice: su cara en un cuadro y el texto letra por letra, donde no tapa ni la jaula ni los botones
  function dibujarHabla() {
    const h = habla; if (!h) return; const t = clock - h.t0; if (t > h.dur) { habla = null; return; }
    const U = Z.U, W1 = cv.width / U, parado = cv.height > cv.width, bR = botones().rodar, an = Math.floor(Math.min(parado ? W1 - 12 : W1 * 0.52, 320, !parado && tactil() ? 2 * ((bR.x - bR.r) * dpr - cv.width / 2) / U - 12 : 320)), l = Z.partir(h.txt, an - 82), al = Math.max(66, 44 + l.length * 13), todo = h.txt.length; let n = Math.floor(Math.max(0, t - 220) / 32);
    const e = Math.floor(clamp(Math.min(t, h.dur - t) / 200, 0, 1) * 4) / 4, x = Math.round((cv.width - an * U) / 2), y = Math.round(parado ? cv.height * 0.15 - (1 - e) * (al * U + cv.height * 0.15) : cv.height - (al + 6) * U + (1 - e) * (al + 6) * U); // acostado va abajo, entre la palanca y los botones
    ctx.save(); ctx.imageSmoothingEnabled = false; Z.marco(x, y, an, al); Z.poner(Z.pieza('vecino', 46, 46, (a, b) => [...cr.luzQ(a, b, 3), ...cr.borde(a, b)]), x + 12 * U, y + 10 * U);
    const k = Math.max(1, Math.floor(44 * U / 24)); ctx.save(); ctx.beginPath(); ctx.rect(x + 13 * U, y + 11 * U, 44 * U, 44 * U); ctx.clip(); if (h.v.cara) h.v.cara(x + 35 * U, y + 55 * U, 44 * U); else drawChar(ctx, h.v.look, 0, n < todo ? Math.floor(t / 90) % 8 : 0, x + 35 * U, y + 55 * U, false, k); ctx.restore();
    const tx = x + 66 * U; Z.texto(h.v.nombre, tx, y + 20 * U, {col: CZ.claro}); cr.pinta(ctx, cr.separador(an - 80, 'inicio'), tx, y + 24 * U, U);
    l.forEach((s, i) => { Z.texto(s.slice(0, Math.max(0, n)), tx, y + (41 + i * 13) * U); n -= s.length + 1; }); ctx.restore();
  }
  let bazarX = 0; const bazar = crearTienda();
  function abrirTienda(sa) {
    const P0 = precios(CAL_MONEDA_PISO * 3 * (MAZMORRAS[maz]?.monedas ?? 1), !!CAMINOS[camino]?.mitad);
    const V = sa.venta ||= {bend: ofrecerBend(azarCri((mapa?.seed || 1) * 41 + 7), bend, gustos())[0], cora: 1, arma: armaTienda(seed, piso)};
    if (V.bend && (bend[V.bend] || 0) >= 3) V.bend = ofrecerBend(azarCri((mapa?.seed || 1) * 43 + 11), bend, gustos())[0];
    return [['bend', -1], ['cora', 0], ['arma', 1]].map(([k, i]) => ({k, x: bazarX + i * BAZAR.separa, y: CY + BAZAR.fila + 4, id: V[k], precio: Math.round(P0[k] * plato.tienda()), vendido: !V[k]}));
  }
  function comprar(p) {
    if (oro < p.precio) { Audio.play('error'); flotar('No alcanza', p.x, p.y - 34, '#ff8a9a'); return; }
    if (p.k === 'cora') { if (yo.hp >= yo.max) { Audio.play('error'); flotar('Ya estás sano', p.x, p.y - 34, '#c8cde0'); return; } pagar(p); yo.hp = Math.min(yo.max, yo.hp + 1); flotar('+1', yo.x, yo.y - 24, '#ff8a9a', true); son('g-curar', 0.7); return; }
    const no = op('no', 'Ahora no', 'Sigue mirando.', '#c8cde0');
    abrirMenu(`Cuesta ${p.precio}`, [p.k === 'bend' ? cartaBend(bend, p.id) : {k: 'arma', id: p.id}, no], (c) => {
      if (c.id === 'no' || oro < p.precio) return; pagar(p);
      if (p.k === 'bend') aplicarBend(c); else { const it = {k: 'arma', id: p.id, x: p.x, y: p.y + 18, t0: clock}; items.push(it); tomarArma(it); }
    });
  }
  function pagar(p) { oro -= p.precio; oroPop = clock; p.vendido = true; salaAct().venta[p.k] = null; Audio.play('moneda', {vol: 0.7}); brillo('estrellaOro', p.x, p.y - 20, 0.8, {ms: 28}); }
  function pasoPuestos() { // se compra al acercarse; para volver a mirar hay que apartarse
    for (const p of puestos) { const lejos = Math.hypot(yo.x - p.x, yo.y - p.y - 4), cerca = lejos < 13; p.junto = lejos < 30; if (!cerca) p.dentro = false; else if (!p.dentro && !p.vendido && !eleccion && yo.hp > 0) { p.dentro = true; comprar(p); } }
  }
  // desafío: nada empieza hasta que lo aceptas; en grupo empieza para todos
  function tocarReto() {
    abrirMenu('Desafío', [op('si', 'Aceptar', 'Se cierran las puertas. Si ganas, una bendición que sube 2 niveles y un corazón.', '#ff5a6a', {ic: 'reto'}), op('no', 'Ahora no', 'Puedes volver después.', '#c8cde0')],
      (c) => { if (c.id === 'si') { if (GR) evento({k: 'reto', s: salaId}); empezarReto(); } });
  }
  function empezarReto() {
    const sa = salaAct(); if (!['reto', 'rescate'].includes(sa?.tipo) || limpias.has(salaId) || fase !== 'libre' || cambio) return;
    eleccion = null; if (pedestal) pedestal.tomado = clock; sa.monstruos = [...sa.reto]; cuota = Math.round(10 * kMon()); cuotaPor = Math.max(1, Math.round(cuota / sa.monstruos.length));
    yo.hueso = bv('hueso') + (tieneFam('hueso') ? 1 : 0); rencorN = 0; combateS = 0; fase = 'cerrando'; faseT = clock; son('reja'); temblor = Math.max(temblor, 5); if (sa.tipo === 'reto') { decir('¡Desafío!', 1400); esp.suena(); } else if (jaula) jaula.golpe = clock;
  }
  // trato: poder grande a cambio de algo que no vuelve en toda la partida
  function tocarTrato() {
    const sa = salaId, tengo = Object.keys(bend).filter((k) => bend[k] && !BENDICIONES[k].pacto);
    const hecho = () => { limpias.add(sa); if (pedestal) pedestal.tomado = clock; brillo('morada', pedestal?.x ?? CX, (pedestal?.y ?? CY) - 24, 1, {ms: 30}); son('g-hechizo', 0.7); temblor = Math.max(temblor, 5); };
    abrirMenu('Un trato', [op('sangre', 'Tu sangre', 'Pierdes 1 corazón máximo. Eliges una bendición y llega al nivel 3.', '#ff5a6a', {ic: 'sed', off: yo.max <= 2}),
      op('olvido', 'Tu memoria', 'Olvidas una bendición al azar. Eliges otra que sube 2 niveles.', '#c07ef0', {ic: 'espanto', off: !tengo.length}), op('no', 'Irse', 'Sigues sin prometer nada.', '#c8cde0')], (c) => {
      esp.dice(c.id); if (c.id === 'sangre') { hecho(); yo.pactos = (yo.pactos || 0) + 1; yo.max--; yo.hp = Math.min(yo.hp, yo.max); flotar('−1 corazón máximo', yo.x, yo.y - 34, '#ff6878', true); son('dolor', 0.6); despues(700, () => abrirEleccion(sa * 23 + 3, 3, 'Lo prometido')); }
      if (c.id === 'olvido') { hecho(); const k = tengo[Math.floor(Math.random() * tengo.length)]; delete bend[k]; famAct = familiasDe(bend, EL); recalcBend(); flotar(`Olvidaste ${BENDICIONES[k].nom}`, yo.x, yo.y - 34, '#c07ef0', true); despues(700, () => abrirEleccion(sa * 23 + 7, 2, 'Lo prometido')); }
    }, {sel: 2});
  }
  function dibujarPuesto(p) { // un cojín con lo que vende encima y su etiqueta
    const caro = oro < p.precio;
    bazar.mercancia(ctx, p, clock, (x, y, k) => { if (p.k === 'arma') iconoArma(p.id, x, y, k); else { const ic = p.k === 'cora' ? null : A.suelto?.[p.id] || A.reliq?.[p.id], z = p.k === 'cora' ? 16 * k : 0; if (ic) ctx.drawImage(ic, Math.round(x - ic.width / 2), Math.round(y - ic.height / 2)); else if (A.cor && z) ctx.drawImage(A.cor, 0, 0, 16, 16, Math.round(x - z / 2), Math.round(y - z / 2), Math.round(z), Math.round(z)); } }, (x, y) => {
      const t = String(p.precio), w0 = t.length * 4 + 9, x0 = Math.round(x - w0 / 2); // etiqueta de papel con el cristal y el precio
      ctx.fillStyle = '#2a1238'; ctx.fillRect(x0 - 2, y, w0 + 4, 11); ctx.fillStyle = caro ? '#d0a8a8' : '#fff1cf'; ctx.fillRect(x0 - 1, y + 1, w0 + 2, 9); ctx.fillStyle = caro ? '#a87c8c' : '#e8b890'; ctx.fillRect(x0 - 1, y + 9, w0 + 2, 1);
      ctx.fillStyle = '#2f6aa8'; ctx.fillRect(x0 + 1, y + 2, 4, 7); ctx.fillStyle = '#4fc0ff'; ctx.fillRect(x0 + 2, y + 2, 3, 6); ctx.fillStyle = '#e8fbff'; ctx.fillRect(x0 + 2, y + 3, 1, 3); ctx.fillStyle = caro ? '#b8284c' : '#2a1238';
      [...t].forEach((d, i) => DIG[d].forEach((f, j) => [...f].forEach((c, h) => { if (c === 'x') ctx.fillRect(x0 + 7 + i * 4 + h, y + 3 + j, 1, 1); })));
    }, {bend: '#c0a0ff', cora: '#ff8a9a', arma: '#9af0c8'}[p.k]);
  }
  function dibujarBazar() {
    const atento = Math.hypot((yo.x - bazarX) * 0.6, yo.y - CY - 8) < 46, comprado = clock - oroPop < 900 && puestos.some((p) => p.vendido);
    bazar.puesto(ctx, bazarX, CY, clock, 1 / 60, atento, (x, y) => { const salta = comprado ? Math.abs(Math.sin((clock - oroPop) / 110)) * 7 : 0; drawChar(ctx, MERCADER.look, 0, Math.floor(clock / (atento ? 130 : 180)) % 8, x, y - salta, yo.x < x - 4, 1); });
    bazar.lados(ctx, bazarX, CY, clock); bazar.faroles(ctx, bazarX, CY, clock);
  }
  function pisoOptativa() { if (puestos.length) bazar.alfombra(ctx, bazarX, CY); } // lo demás que va en el piso lo pinta calabozo-especiales
  function luzOptativa(L) {
    if (jaula) { const g = L.createRadialGradient(jaula.x, jaula.y - 16, 3, jaula.x, jaula.y - 16, 74); g.addColorStop(0, 'rgba(255,214,140,.34)'); g.addColorStop(1, 'rgba(255,214,140,0)'); L.fillStyle = g; L.fillRect(jaula.x - 74, jaula.y - 90, 148, 148); return; }
    if (puestos.length) bazar.luces((x, y, r0, a, c) => { const g = L.createRadialGradient(x, y, 2, x, y, r0); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); L.fillStyle = g; L.fillRect(x - r0, y - r0, r0 * 2, r0 * 2); }, bazarX, CY, clock);
  }
  function letrerosPuertas() { // un letrero al lado de la puerta dice qué sala optativa hay detrás
    if (!mapa || salaId < 0 || otros.demonio.enFoso()) return;
    for (const [d, id] of Object.entries(salidas())) { const sa = mapa.salas[id]; if (!EXTRAS.includes(sa.tipo) && sa.tipo !== 'rescate') continue; const ic = A.reliq?.[sa.tipo], p = DIR_PUERTA[d]; if (!ic) continue;
      const x = Math.round(p.dx ? (p.dx > 0 ? X0 + 2 : X1 - 2) : p.x + 32), y = Math.round(p.dx ? p.y - 34 : p.dy > 0 ? 38 : H - 12) + (p.dx ? Math.round(Math.sin(clock / 420)) : 0), hecho = limpias.has(id);
      ctx.fillStyle = '#10141a'; ctx.fillRect(x - 7, y - 7, 14, 14); ctx.fillStyle = '#6b4a3a'; ctx.fillRect(x - 6, y - 6, 12, 12); ctx.fillStyle = '#3a2836'; ctx.fillRect(x - 5, y - 5, 10, 10); if (hecho) ctx.globalAlpha = 0.35; ctx.drawImage(ic, x - 5, y - 5); ctx.globalAlpha = 1; }
  }
  // si ya estás encima cuando se abre, tienes que salir y volver a pisarlo
  function abrirPortal(x, y, deJefe) { portal = {x, y, t0: clock, jefe: deJefe, dentro: Math.hypot(yo.x - x, yo.y - y) < 13 ? 1 : 0}; son('portal', 0.8); brillo('ondaMorada', x, y - 6, 0.9, {crece: 1.8, ms: 14}); for (let i = 0; i < 6; i++) brillo('estrellaAzul', x + Math.cos(i * 1.05) * 18, y - 8 + Math.sin(i * 1.05) * 8, 0.6, {ms: 30, tras: i * 50}); }
  // cruzar el portal: al piso siguiente con un fundido (el de la sala del jefe pregunta antes)
  function cruzarPortal() {
    if (portal.jefe) { menuJefe(); return; }
    if (maz === 'guarida') { bajarPor(null); return; }
    if (GR) { if (!soyHost) return; evento({k: 'elige'}); } // en grupo elige el anfitrión
    abrirMenu('Elige el camino', ofertaCaminos(semillaPiso(seed, piso + 1)).map((k) => op(k, CAMINOS[k].nom, CAMINOS[k].txt, CAMINOS[k].col, {ic: {calma: 'gallina', mercado: 'tienda', oro: 'doble', horda: 'telarana', caceria: 'verdugo', maldito: 'trato'}[k]})), (c) => { if (GR) evento({k: 'camino', c: c.id, p: piso}); bajarPor(c.id); }, {camino: true});
  }
  function bajarPor(cam) {
    if (cambio) return; caminoSig = CAMINOS[cam] ? cam : null;
    enviar('piso', {t: 'calabozoPiso', id: run, piso, ...(GU ? {armas: [...mochila.armas], bend: {...bend}} : {})}); portal = null; cambio = {t0: clock, piso: piso + 1, hecho: false}; son('portal', 0.8); // la Guarida guarda en la fogata con qué llegas
  }
  function seguirBajando() {
    enviar('jefe', {t: 'calabozoEtapa', id: run, seguir: true, armas: [...mochila.armas], bend: {...bend}, hp: yo.hp});
    if (GR) { yo.sigo = 1; decir('Esperando al grupo…', 2200); return; } // bajan juntos cuando todos eligieron
    portal = null; cambio = {t0: clock, piso: piso + 1, hecho: false}; son('portal', 0.8);
  }
  // botaste al jefe: su arma cae al suelo y se abre un portal; al tocarlo eliges seguir o volver
  function finJefe() {
    lugarJefe = jefe && {x: jefe.x, y: jefe.y}; jefeFin = true; limpias.add(salaId); fase = 'libre'; rejas = 0;
    enviar('jefe', {t: 'calabozoEtapa', id: run, armas: [...mochila.armas], bend: {...bend}, hp: yo.hp}); // se cobra y se guarda ya, antes de elegir
    const gx = salaAct()?.coloso ? CX : 192, gy = salaAct()?.coloso ? CY + 40 : 112; // la arena del Coloso es más grande
    items.push({k: 'arma', id: armaJefeEtapa(seed, etapaDe(piso).etapa), x: gx, y: gy + 44, t0: clock});
    abrirPortal(gx, gy, true); if (maz === 'infierno' && tocan.infierno) portal.espera = 1; decir(esFinal(etapaDe(piso).etapa) ? (maz === 'grieta' ? 'Los mundos vuelven a su sitio.' : maz === 'guarida' ? 'Los faroles se apagan, uno por uno.' : '¡El infierno es tuyo!') : 'Toca el portal', 1800);
    if (esFinal(etapaDe(piso).etapa)) return;
    const p0 = piso, abre = () => { bendJefe = null; if (piso === p0 && jefeFin) abrirEleccion(salaId * 7 + 991, 2); }; bendJefe = abre;
    const espera = (n) => { if (bendJefe !== abre) return; if (n && (suelta || alza)) despues(250, () => espera(n - 1)); else abre(); }; despues(1300, () => espera(40)); // primero levantas lo que soltó; después eliges
  }
  let bendJefe = null, luegoPortal = false;
  let traida = null;
  const op = (id, nom, txt, col = '#fff8e6', o = {}) => ({k: 'op', id, nom, txt, col, ...o});
  function menuJefe() {
    if (bendJefe) { bendJefe(); luegoPortal = !!GR; return; } // en grupo el portal se pisa una sola vez: la pregunta sale apenas eliges la bendición
    const E = etapaDe(piso), ult = esFinal(E.etapa);
    if (ult) { elegirQueLlevar(false); return; }
    abrirMenu('Etapa superada', [op('seguir', 'Seguir bajando', `Etapa ${E.etapa + 2}: ${MAZMORRAS[etapaDe(piso + 1).maz].nombre}. Si caes, vuelves al inicio de esa etapa.`, '#9be7a0'),
      op('volver', 'Volver a la plaza', 'Te llevas una de tus armas (hasta la calidad de esta etapa).', '#f7c548')],
    (c) => { if (c.id === 'seguir') seguirBajando(); else elegirQueLlevar(true); });
  }
  // con qué arma vuelves a la plaza; al retirarte, solo hasta la calidad más alta de la etapa
  function elegirQueLlevar(retirada) {
    const tope = RANGO_Q[maz]?.[1] ?? 5, cartas = mochila.armas.map((id) => ({k: 'arma', id, tuya: id === traida, off: id === traida || (retirada && (TEMPLATES[id]?.q ?? 0) > tope)}));
    const fin2 = (id) => { delete pend.jefe; enviar('fin', {t: 'calabozoEtapa', id: run, seguir: false, arma: id}); portal = null; terminar(retirada ? 'retirada' : 'gano'); };
    if (!cartas.some((c) => !c.off)) { fin2(null); return; }
    abrirMenu('Elige el arma que te llevas', cartas, (c) => fin2(c.id));
  }
  // partida guardada: seguir desde el inicio de la etapa, empezar de nuevo (con confirmación) o salir
  // pausa: en solitario el mundo se congela mientras hay menú abierto; en grupo sigue corriendo
  const puedePausar = () => run && !fin && !eleccion && (GR || !yo.muerto);
  function menuPausa() {
    const salirTxt = PR ? 'El de paja se queda esperando.' : GR ? 'Dejas al grupo y vuelves a la plaza.' : GU ? 'Luego sigues desde la última fogata.' : 'Luego sigues desde el inicio de esta etapa.';
    abrirMenu('Pausa', [op('seguir', 'Seguir', GR ? 'El grupo no se detiene: vuelve rápido.' : 'Todo quedó quieto donde lo dejaste.', '#9be7a0'),
      op('musica', Audio.musicOn ? 'Música: sí' : 'Música: no', 'Los efectos siguen sonando.', '#c8cde0'),
      op('salir', 'Salir a la plaza', salirTxt, '#e0544e')],
    (c) => { if (c.id === 'musica') { Audio.toggleMusic(); menuPausa(); eleccion.sel = 1; } else if (c.id === 'salir') cerrar(); }, {pausa: true});
  }
  function menuGuardada(etapa, seguro = false) {
    abrirMenu('Tienes una partida a medias', [op('seguir', 'Seguir', GU ? 'Vuelves a la última fogata con lo que tenías.' : `Vuelves al inicio de la etapa ${etapa + 1} con lo que tenías.`, '#9be7a0'),
      seguro ? op('nuevo', '¿Seguro?', 'Toca otra vez para perder la partida guardada.', '#e0544e', {seguro: true}) : op('nuevo', 'Empezar de nuevo', GU ? 'Desde la entrada de la Guarida.' : 'Desde la etapa 1, con el arma inicial.', '#f7c548'),
      op('salir', 'Volver', 'A la plaza, sin perder nada.', '#c8cde0')],
    (c) => { if (c.id === 'seguir') send({t: 'calabozo', seguir: true, ...(dep.maz ? {maz: dep.maz} : {})}); else if (c.id === 'salir') cerrar(); else if (c.seguro) send({t: 'calabozo', nuevo: true, ...(dep.maz ? {maz: dep.maz} : {})}); else menuGuardada(etapa, true); }, {sel: seguro ? 1 : 0});
  }
  if (PR) { patio = crearPatio({ctx, cv, S, G, TEMPLATES, pixelText, Z, send, hora: dep.hora, j: {
    clock: () => clock, yo: () => yo, son: (...a) => son(...a), brillo: (...a) => brillo(...a), despues: (...a) => despues(...a), hablar, callar: () => { habla = null; }, choca: (m) => chocar(m, m.r), nace: (...a) => nacerEn(...a), tiembla: (n) => { temblor = Math.max(temblor, n); },
    baja: () => keys.has('s') || keys.has('arrowdown') || !!joy && joy.y - joy.oy > 12, salir: () => { paso.saliendo ??= clock; }, parte: () => { espN = 0; }, suelta: () => { apretado = false; yo.carga = null; },
    menu: (o) => { abrirMenu(o.titulo, o.cartas, o.fn, {pausa: true, sel: o.sel}); eleccion.grilla = true; }, usar: (id) => { mochila = {armas: [id], mano: 0}; guardarHacha(); man.limpiar(); equipar(enMano()); espN = 0; }}});
    setTimeout(() => api.msg({t: 'calabozo', id: 'practica', seed: 1, armas: [patio.arma()], piso: 1}), 0); }
  else if (!GR) send({t: 'calabozo', ...(dep.maz ? {maz: dep.maz} : {})}); // por el arco de una mazmorra de las Tierras: empieza en su etapa
  son('portal', 0.8);

  // ---------- entrada ----------
  const keys = new Set(); let mouse = null, joy = null, apunta = null, tocando = false;
  const tecla = (e) => {
    const k = e.key.toLowerCase(); e.stopImmediatePropagation();
    if (e.type === 'keydown') {
      if (e.repeat) return;
      if (muerte.abierta()) { salirMuerte(muerte.tecla(k)); e.preventDefault(); return; }
      if (eleccion) { const n = eleccion.cartas.length; if (eleccion.pausa && (k === 'escape' || k === 'p')) eleccion = null; else if (k === 'escape' && eleccion.fn && !run) cerrar(); else if (k === 'arrowleft' || k === 'a') eleccion.sel = (eleccion.sel + n - 1) % n; else if (k === 'arrowright' || k === 'd') eleccion.sel = (eleccion.sel + 1) % n; else if ((eleccion.grilla || eleccion.lista) && /^(arrow(up|down)|w|s)$/.test(k)) { const c = eleccion.lista ? 1 : eleccion.cols || 6, q = eleccion.sel + (k === 'w' || k === 'arrowup' ? -c : c); if (q >= 0 && q < n) eleccion.sel = q; else if (q >= n && Math.floor(eleccion.sel / c) < Math.floor((n - 1) / c)) eleccion.sel = n - 1; } else if (/^[1-3]$/.test(k)) elegirBend(+k - 1); else if (k === 'enter' || k === ' ' || k === 'e' || k === 'f' || k === 'j') elegirBend(eleccion.sel); e.preventDefault(); return; }
      if ((k === 'escape' || k === 'p') && puedePausar()) { menuPausa(); e.preventDefault(); return; }
      keys.add(k);
      if (k === ' ' || k === 'shift') { rodar(); e.preventDefault(); }
      if (k === 'q') { const it = armaBajo(), co = cosaBajo(); if (it) tomarArma(it); else if (co) tomarCosa(co); else cambiarArma(); }
      if (k === 'c') usarCosa();
      if (k === 'f' || k === 'j' || k === 'e') presionar();
      if (k === 'r' || k === 'k') apretarEsp();
    } else { keys.delete(k); if (k === 'r' || k === 'k') man.suelta(); if (k === 'f' || k === 'j' || k === 'e') soltar(); }
  };
  addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true);
  const aMundo = (cx, cy) => [((cx * dpr) - ox) / sc, ((cy * dpr) - oy) / sc];
  const botones = () => { // en pantalla (px css)
    const u = Math.min(innerWidth, innerHeight) / 100;
    const p = Z.U / dpr; return {pausa: {x: innerWidth - 10 - 13 * p, y: 10 + 13 * p, r: 15 * p}, ataque: {x: innerWidth - u * 16, y: innerHeight - u * 17, r: u * 11}, rodar: {x: innerWidth - u * 42, y: innerHeight - u * 14, r: u * 11}, cambio: {x: innerWidth - u * 17, y: innerHeight - (tactil() ? u * 41 : u * 12), r: u * 13}, esp: tactil() && w ? {x: innerWidth - u * 45, y: innerHeight - u * 40, r: u * 11} : {x: innerWidth - u * (tactil() ? 42 : 37), y: innerHeight - (tactil() ? u * 39 : u * 12), r: u * 8}, cosa: tactil() ? {x: innerWidth - u * 45, y: innerHeight - u * 62, r: u * 9} : {x: innerWidth - u * 53, y: innerHeight - u * 10, r: u * 8}, u};
  };
  const tactil = () => tocando || matchMedia('(pointer:coarse)').matches;
  const dentro = (b, x, y) => Math.hypot(x - b.x, y - b.y) <= b.r;
  cv.addEventListener('pointerdown', (e) => {
    const b = botones(); tocando = e.pointerType !== 'mouse';
    if (fin?.panel) { panelToque(e.clientX, e.clientY); return; }
    if (eleccion) { const i = eleccion.cajas.findIndex((c) => e.clientX * dpr >= c.x && e.clientX * dpr <= c.x + c.w && e.clientY * dpr >= c.y && e.clientY * dpr <= c.y + c.h); if (i >= 0) elegirBend(i); return; }
    if (puedePausar() && dentro({...b.pausa, r: b.pausa.r * 1.4}, e.clientX, e.clientY)) { menuPausa(); return; }
    if (tactil() && dentro(b.rodar, e.clientX, e.clientY)) { rodar(); return; }
    if (tactil() && dentro(w?.fam === 'hacha' ? {...b.esp, r: b.esp.r * 1.15} : b.esp, e.clientX, e.clientY)) { dedoEsp = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch { /* el dedo ya se fue */ } if (w?.fam === 'hacha') { tocarHacha(e); if (tirar) man.apreta(() => {}); } else apretarEsp(); return; }
    if (tactil() && dentro(b.cambio, e.clientX, e.clientY)) { const it = armaBajo(), co = cosaBajo(); if (it) tomarArma(it); else if (co) tomarCosa(co); else cambiarArma(); return; }
    if (cosa && tactil() && dentro(b.cosa, e.clientX, e.clientY)) { usarCosa(); return; }
    if (e.pointerType === 'mouse') { mouse = [e.clientX, e.clientY]; if (e.button === 2) apretarEsp(); else presionar(); return; }
    if (dentro(b.ataque, e.clientX, e.clientY)) { apunta = {id: e.pointerId, x0: e.clientX, y0: e.clientY, a: null}; presionar(true); cv.setPointerCapture(e.pointerId); return; }
    if (e.clientX < innerWidth * 0.55) { joy = {id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY}; cv.setPointerCapture(e.pointerId); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (eleccion) { const i = eleccion.cajas.findIndex((c) => e.clientX * dpr >= c.x && e.clientX * dpr <= c.x + c.w && e.clientY * dpr >= c.y && e.clientY * dpr <= c.y + c.h); if (i >= 0) eleccion.sel = i; return; }
    if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY];
    if (joy && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; }
    if (tirar && e.pointerId === tirar.id) { arrastrarHacha(e); return; }
    if (apunta && e.pointerId === apunta.id) { const dx = e.clientX - apunta.x0, dy = e.clientY - apunta.y0; if (Math.hypot(dx, dy) > 14) apunta.a = Math.atan2(dy, dx); }
  });
  const arriba = (e) => {
    if (tirar && e.pointerId === tirar.id) { dedoEsp = null; const cargo = man.nivel() > 0; man.suelta(); if (cargo) tirar = null; else soltarHacha(e.type === 'pointerup'); return; }
    if (dedoEsp != null && e.pointerId === dedoEsp) { dedoEsp = null; man.suelta(); return; }
    if (e.pointerType === 'mouse') { if (e.button === 2) man.suelta(); else soltar(); return; }
    if (joy && e.pointerId === joy.id) joy = null;
    if (apunta && e.pointerId === apunta.id) { if (apunta.a !== null) yo.a = apunta.a; soltar(apunta.a); apunta = null; }
  };
  cv.addEventListener('pointerup', arriba); cv.addEventListener('pointercancel', arriba); cv.addEventListener('lostpointercapture', arriba);
  // si el sistema se traga el pointerup (notificación, gesto, cambio de app), el joystick no puede quedar pegado:
  // al levantar dedos, si ya no queda ninguno en la mitad izquierda, se suelta
  const sinDedos = (e) => { if (joy && ![...e.touches].some((t) => t.clientX < innerWidth * 0.6)) joy = null; if (apunta && ![...e.touches].some((t) => t.clientX >= innerWidth * 0.4)) { soltar(apunta.a); apunta = null; } };
  addEventListener('touchend', sinDedos, {passive: true}); addEventListener('touchcancel', sinDedos, {passive: true});
  const soltarTodo = () => { joy = null; tirar = null; dedoEsp = null; man.corta(); apunta = null; apretado = false; if (yo) yo.carga = null; keys.clear(); }, alEsconder = () => { if (document.hidden) soltarTodo(); }; // al perder el foco nada queda apretado
  addEventListener('blur', soltarTodo); document.addEventListener('visibilitychange', alEsconder);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- jugador ----------
  function mira() {
    if (mouse && !tocando) { const [mx, my] = aMundo(...mouse); return Math.atan2(my - (yo.y - 10), mx - yo.x); }
    if (apunta?.a != null) return apunta.a;
    // en celular, sin arrastrar: apunta al enemigo más cercano a tiro
    let best = null, bd = F.alcance + 40;
    for (const e of objetivos()) { if (e.enMano) continue; const d = dist(yo, e) + (e.pesa || 0); if (d < bd) { bd = d; best = e; } } // pesa: a eso se apunta solo si no hay algo mejor cerca
    return best ? Math.atan2(best.y - 8 - (yo.y - 10), best.x - yo.x) : yo.a;
  }
  let apretado = false; // mantener el ataque: sigue golpeando a su ritmo mientras no lo sueltes
  function presionar() { if (!vivo()) return; { const e = aCulata(mira()); if (e) { culatazo(e); apretado = fam !== 'arco'; return; } } if (man.ritmo()) { apretado = true; return; } if (fam === 'arco') { if (!yo.carga) { yo.carga = {t0: clock}; SONA.tensa(); } return; } apretado = true; atacar(mira()); }
  let guarda = null, turno = 0, esquivoT = -1e9, filoHasta = -1e9, golpeFuerte = false; // guarda: el botón apretado un poco antes de tiempo; turno: cambia con cada ataque o dash, y corta lo que quedaba del anterior
  function soltar(a) { apretado = false; if (fam !== 'arco' || !yo.carga) return; const ms = clock - yo.carga.t0; yo.carga = null; atacar(a ?? mira(), ms * ESPERA0 / ESPERA); }
  const vivo = () => yo.hp > 0 && !fin && run;
  function rodar() {
    if (!vivo() || eleccion) return;
    if (clock - yo.rodarT < rodarMs() || clock < (yo.quieto || 0)) { guarda = {que: 'rodar', t: clock}; return; }
    guarda = null; turno++; yo.prepara = 0; yo.alza = null; yo.tajo = null; yo.giro = null; // el dash corta el golpe que aún no sale: siempre puedes salvarte
    let [mx, my] = mover(); if (!mx && !my) { mx = Math.cos(yo.a); my = Math.sin(yo.a); }
    const d = Math.hypot(mx, my) || 1; yo.rodar = {dx: mx / d, dy: my / d, t0: clock}; yo.rodarT = clock; brillo('viento', yo.x - mx / d * 6, yo.y - 2, 0.7, {flip: mx < 0, ms: 30}); if (ESP.has('hojas')) yo.hojas = new Set();
    son('rodar', 0.6); vfx('rodar', yo.x, yo.y, 0.6, {flip: mx < 0});
  }
  function atacar(a, carga = 0) {
    if (hacha?.st === 'alza') return;
    { const e = aCulata(a); if (e && !carga) { culatazo(e); return; } }
    if (eleccion || man.cargando() || man.ocupa() || man.recargando()) return; a = man.apuntaMoneda(a);
    const cuerpo = F.tipo !== 'disparo' && F.tipo !== 'hechizo', salida = cuerpo && !hacha && haySalida(clock, yo.rodarT) && yo.salidaT !== yo.rodarT;
    if ((clock - yo.golpeT < ESPERA * ritmoCafe() && !salida) || clock < libreT || clock < (yo.quieto || 0) || (cuerpo && yo.rodar && !salida)) { guarda = {que: 'ataque', t: clock, a, carga}; return; }
    guarda = null; turno++; if (salida) { yo.salidaT = yo.rodarT; if (yo.rodar) finRodar(); yo.rodar = null; }
    const eco = bend.eco && ++ataquesN % 3 === 0; // Eco: cada tercer golpe se repite
    yo.combo = F.combo && clock - yo.golpeT < ESPERA + 350 ? (yo.combo + 1) % F.combo : 0;
    yo.serie = clock - yo.golpeT < ESPERA + 350 ? ((yo.serie || 0) + 1) % (F.combo || 3) : 0; // armas sin combo: cada tercer golpe seguido es el de gracia
    serieP = clock - serieT < ESPERA + 400 ? serieP + 1 : 1; serieT = clock; const polvora = bend.polvora && serieP % 3 === 0; // Pólvora: cada tercer golpe seguido
    yo.golpeT = clock; yo.a = a; yo.flip = Math.cos(a) < 0;
    const es = hacha ? null : ESG, regreso = !hacha && clock - regresoT < HACHA.regreso; regresoT = -1e9; // recién atrapada: el golpe sale al tiro y pega más
    evento({k: 'at', a: Math.round(a * 100) / 100, fam, q, cb: yo.combo, es, g: (F.combo ? yo.combo : yo.serie) === 2 && !salida ? 1 : undefined, sa: salida ? 1 : undefined});
    const relevo = clock < relevoHasta; relevoHasta = -1e9; if (relevo) { golpeRelevo(a); } if (cierraCombo({gracia: !deLejos() && !salida && (F.combo ? yo.combo : yo.serie) === 2, lejos: deLejos() && fam !== 'arco', seguidos: serieP, lleno: fam === 'arco' && carga >= F.carga[1]})) cierreT = clock;
    const base = F.dano * mult * (relevo ? RELEVO.fuerza : 1), cx = yo.x, cy = yo.y - 9;
    if (F.tipo === 'disparo' || F.tipo === 'hechizo') {
      let bala = 1; if (man.conTambor()) { bala = man.dispara(); if (!bala) return; } else if (F.energia) { const gasta = Math.min(95, F.energia * 1.4 * ESPERA / ESPERA0); if (yo.energia < gasta) { Audio.play('sin_energia'); return; } yo.energia -= gasta; /* Mazazo y Frenesí cambian el gasto: es lo que marca su ritmo */ }
      let vel = Array.isArray(F.vel) ? F.vel[0] + (F.vel[1] - F.vel[0]) * clamp((carga - F.carga[0]) / (F.carga[1] - F.carga[0]), 0, 1) : F.vel;
      vel *= 1.25; const aa = a + (F.dispersion ? (Math.random() - 0.5) * F.dispersion * 2.8 : 0);
      const lleno = fam === 'arco' && carga >= F.carga[1], justo = fam === 'arco' && tiroJusto(carga, F.carga[1]), filo = clock < filoHasta; if (filo) filoHasta = -1e9;
      const dano = (lleno ? F.danoCarga * mult * ARCO_LLENO : base) * (filo ? ESQUIVE.fuerza : 1) * maestro() * bala * (justo ? ARCO_JUSTO.dano : 1), pesoB = pesoGolpe(fam, null, {lleno}) * (relevo ? RELEVO.peso : 1);
      if (LIBERA && fam === 'arco' && carga >= F.carga[1] && clock >= peliSig) { pelicula(aa, F.danoCarga * mult); return; }
      if (ARCOIRIS && ++disparos >= 5 && clock >= peliSig) { disparos = 0; pelicula(aa, base * 3, true); return; } // el cetro: cada cinco disparos, el rayo arcoíris
      if (SK.esTiro(fam)) { // las de fuego: la escopeta suelta sus perdigones en abanico y el fusil atraviesa la fila
        const n = F.perdigones || 1, canon = w?.k === 'canon_torreon';
        for (let i = 0; i < n; i++) {
          const ab = aa + (n > 1 ? (i / (n - 1) - 0.5) * F.abre : 0), v2 = vel * (n > 1 ? 0.94 + Math.random() * 0.12 : 1);
          const b = {x: cx + Math.cos(ab) * 8, y: cy + Math.sin(ab) * 8, ox: cx, oy: cy, vx: Math.cos(ab) * v2, vy: Math.sin(ab) * v2, a: ab, dano, cerca: F.cerca ? base : 0, mia: true, fam, q, vida: F.alcance * 1.4 / v2 * 1000, t0: clock, radio: F.radio || 0, r: 4, rebotes: bv('rebote') + (canon ? 1 : 0), bomba: canon, pasa: F.atraviesa ? 99 : bv('atraviesa'), polvora: polvora && !i, peso: pesoB};
          balas.push(b); evento({k: 'tiro', x: r1(b.x), y: r1(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), a: Math.round(ab * 100) / 100, fam, q, vida: Math.round(b.vida)});
          if (eco) { const cop = {...b}; despues(150, () => { if (vivo()) balas.push({...cop, x: yo.x + Math.cos(ab) * 8, y: yo.y - 9 + Math.sin(ab) * 8, ox: yo.x, oy: yo.y - 9, t0: clock, dano: cop.dano * bv('eco'), cerca: cop.cerca * bv('eco'), eco: true, hit: null}); }); }
        }
        SK.fogonazo(cx, cy, aa, fam, q, clock, vel, F.alcance * 1.4); yo.fogT = clock; yo.fogA = aa;
        SONA.sale(fam);
        temblor = Math.max(temblor, {pistola: 1, escopeta: 4, fusil: 3, trabuco: 6}[fam]); poder(a, cx, cy, base); return;
      }
      const bl = {x: cx + Math.cos(aa) * 8, y: cy + Math.sin(aa) * 8, vx: Math.cos(aa) * vel, vy: Math.sin(aa) * vel, a: aa, dano, mia: true, fam, vida: F.alcance * 1.4 / vel * 1000, t0: clock, radio: F.radio || 0, r: 4, rebotes: bv('rebote'), pasa: bv('atraviesa') + (lleno ? 1 : 0), polvora, peso: pesoB};
      balas.push(bl); evento({k: 'tiro', x: r1(bl.x), y: r1(bl.y), vx: Math.round(bl.vx), vy: Math.round(bl.vy), a: Math.round(aa * 100) / 100, fam, vida: Math.round(bl.vida)});
      if (justo) { fxAdd('estallido', {x: cx + Math.cos(aa) * 16, y: cy + Math.sin(aa) * 16, dur: 200, a: aa, q, el: EL, fuerte: true, s: 1, sem: 1}); brillo('estrellaOro', cx + Math.cos(aa) * 12, cy + Math.sin(aa) * 12, 0.6, {ms: 16}); son('estrella', 0.6, 1.5); temblor = Math.max(temblor, 3); for (const s of [-1, 1]) { const ab = aa + s * ARCO_JUSTO.abre, b = {...bl, a: ab, vx: Math.cos(ab) * vel, vy: Math.sin(ab) * vel, hit: null}; balas.push(b); evento({k: 'tiro', x: r1(b.x), y: r1(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), a: Math.round(ab * 100) / 100, fam, vida: Math.round(b.vida)}); } }
      const copia = eco && {...bl}; if (eco) despues(150, () => { if (!vivo()) return; balas.push({...copia, x: yo.x + Math.cos(aa) * 8, y: yo.y - 9 + Math.sin(aa) * 8, t0: clock, dano: copia.dano * bv('eco'), eco: true, rebotes: copia.rebotes + (bend.rebote ? 1 : 0), hit: null}); brillo('morada', yo.x + Math.cos(aa) * 10, yo.y - 9 + Math.sin(aa) * 10, 0.4, {ms: 22}); });
      SONA.sale(fam, null, {fuerte: lleno}); yo.fogT = clock; yo.fogA = aa; temblor = Math.max(temblor, 1); if (fam === 'baston') brillo(BR_EL[EL]?.[0] === 'chispaR' ? 'chispaR' : 'chispaA', cx + Math.cos(aa) * 14, cy + Math.sin(aa) * 14, 0.35, {ms: 14});
      poder(a, cx, cy, base);
      return;
    }
    if (LIBERA && fam !== 'arco' && yo.combo === (F.combo || 3) - 1 && clock >= peliSig) { pelicula(a, base * 1.5); return; }
    // cada arma se mueve distinto; el último golpe de la serie es el de gracia
    const n3 = F.combo ? yo.combo : yo.serie, gracia = n3 === 2 && !salida, geo = geoGolpe(fam, es, {gracia, salida, k: (1 + bv('atraviesa') * 0.1) * F.alcance / FAM[fam].alcance}), peso = pesoGolpe(fam, es, {gracia, salida}) * (relevo ? RELEVO.peso : 1), lado = (gracia ? 3 : yo.combo + 1 + (F.combo ? 0 : yo.serie)) % 2 ? 1 : -1, mio = turno;
    const mv = es === 'lucero' ? 'martillo' : es === 'tridente' || fam === 'lanza' ? 'tridente' : es || (fam === 'espada' ? 'espada' : fam);
    yo.amparo = amparoHasta(yo.amparo, clock, gracia ? 'gracia' : 'golpe', (F.prepara || 0) + (mv === 'pesada' ? 120 : 0));
    const ritmo = ESPERA0 ? Math.min(1, ESPERA / ESPERA0) : 1; // con Frenesí también se apuran la carga y el salto: si no, el golpe siguiente borraba al de gracia
    const sec = (ms, f) => despues(ms * ritmo, () => { if (vivo() && mio === turno) f(); }); let yaPol = false, yaTajo = false;
    const pega = (o = {}) => {
      const cx = yo.x, cy = yo.y - 9;
      const filo = clock < filoHasta; if (filo) filoHasta = -1e9; // el golpe que sigue a un esquive perfecto
      const fuerte = maestro() * (gracia ? 1.5 : salida ? SALIDA.fuerza : regreso ? HACHA.fuerza : 1) * (filo ? ESQUIVE.fuerza : 1) * (o.mult || 1); if (regreso) temblor = Math.max(temblor, 4);
      const durG = geo.t === 'ruedo' ? 300 : gracia ? 270 : 220;
      if (!o.sinCorte) { fxAdd('corte', {x: cx, y: cy, a, combo: gracia ? 3 : lado > 0 ? 1 : 2, dur: durG, es, geo, fam, q, el: EL}); yo.tajo = {t0: clock, a, lado, mitad: geo.t === 'cono' ? geo.arco * Math.PI / 360 : geo.t === 'ruedo' ? 1.9 : 0, linea: geo.t === 'linea'}; yo.alza = null; }
      if (geo.t === 'linea' && gracia) impulso(a, 8, 90); if (filo) son('corte_fuerte', 0.6, 1.3);
      if (fam === 'martillo' && !gracia) temblor = Math.max(temblor, 3);
      let n = 0; const tocados = [], alc = geo.alcance;
      for (const e of objetivos()) {
        const ok = tocaGolpe(geo, cx, cy, a, e.x, e.y - 8 * (e.esc || 1), e.r);
        if (ok) { if (hacha && gracia && !e.jefe) clavo = HACHA.puños.aturde; golpeFuerte = !o.sinCorte && (gracia || salida || filo || relevo); golpePeso = o.sinCorte ? peso * 0.3 : peso; dañar(e, base * fuerte, geo.t === 'ruedo' ? Math.atan2(e.y - yo.y, e.x - yo.x) : a, F.empuje * (o.emp || 1)); clavo = 0; golpeFuerte = false; golpePeso = null; n++; tocados.push(e); }
      }
      for (const j of jarrones) if (j.hp > 0 && tocaGolpe(geo, cx, cy, a, j.x, j.y - 6, 8)) romper(j);
      for (const d of deco) if (SUENA_DECO.has(d.tipo) && tocaGolpe(geo, cx, cy, a, clamp(cx, d.caja[0], d.caja[0] + d.caja[2]), clamp(cy + 6, d.caja[1], d.caja[1] + d.caja[3]) - 6, 3)) golpearDeco(d);
      man.golpe(geo, cx, cy, a);
      { const it = salaAct()?.interruptor; if (it && Math.hypot(it[0] - cx, it[1] - 8 - cy) < F.alcance + 12) pegarInterruptor(); }
      for (let i = 0; i < (salaAct()?.campanas || 0); i++) { const [px, py] = PILARES[i]; if (Math.hypot(px - cx, py - 12 - cy) < F.alcance + 12) tocarCampana(i); }
      // muro agrietado de una sala secreta: tres golpes y se abre
      if (mapa && salaId >= 0) for (const [d, id] of secretaJunto()) { const p = DIR_PUERTA[d]; if (Math.hypot(p.x - yo.x, p.y - yo.y) < 40) { const k = Math.min(id, salaId) + '-' + Math.max(id, salaId), n2 = (golpesMuro.get(k) || 0) + 1; golpesMuro.set(k, n2); temblor = Math.max(temblor, 2); vfx('vasija', p.x, p.y, 0.4); if (n2 >= 3) { abiertas.add(k); evento({k: 'muro', id: k}); son('crack'); decir('¡Un pasadizo!', 1200); } else son('g-crack', 0.5); } }
      // devolver balas: el golpe abre la ventana y desde ahí manda pasoDevolver
      if ((F.desvia || bend.desvio) && !o.sinCorte && golpeParry(parry, clock)) { parry.geo = {...geo, alcance: alc + 5 + bv('desvio')}; parry.a = a; parry.base = base; devolver(); }
      if (sonoT === turno) sonoT = -1; else SONA.sale(fam, es, {fuerte: gracia || salida, vol: o.sinCorte ? 0.6 : 1});
      poder(a, cx, cy, base);
      if (fam === 'espada' && !o.sinCorte) { if (bend.estela) dejarEstela(cx, cy, a, geo); if (bend.tajo && gracia && !yaTajo) { yaTajo = true; tajoVolador(cx, cy, a, base * bv('tajo')); } }
      if (eco && n) despues(180, () => ecoGolpe(tocados, base * fuerte * bv('eco'), a));
      if (polvora && n && !yaPol) { const t = tocados[0]; yaPol = true; despues(90, () => reventar(t.x, t.y, base * bv('polvora'))); }
      if (n) acerto(0); // la pausa ya la puso cada golpe según su peso (pausaGolpe)
    };
    const salto = (d, ms, alto, alCaer) => { alza(ms); impulso(a, d, ms * ritmo, alto); son('rodar', 0.45, 0.8); sec(ms, () => { pega(); alCaer(); }); };
    const alza = (ms) => { yo.alza = {t0: clock, ms: ms * ritmo, lado, a, linea: geo.t === 'linea'}; sonoT = turno; SONA.sale(fam, es, {fuerte: gracia, en: ms * ritmo}); }, conPrep = () => { if (F.prepara && !regreso) { yo.prepara = clock; alza(F.prepara); sec(F.prepara, pega); } else pega(); };
    if (salida) { impulso(a, SALIDA.paso, 110); son('rodar', 0.5, 1.4); pega(); if (geo.t === 'ruedo') temblor = Math.max(temblor, 4); return; } // del dash sale directo un golpe con envión
    switch (mv) {
      case 'estoque': // pasitos cortos y rápidos; el de gracia es una embestida larga y recta que atraviesa
        if (gracia) { impulso(a, 8, 150); pega(); son('rodar', 0.5, 1.3); } else pega(); break;
      case 'sable': // gira con cada golpe; el de gracia es un remolino que avanza cortando alrededor
        if (gracia) { girar(330); pega(); sec(140, () => pega({mult: 0.35, sinCorte: true})); sec(280, () => pega({mult: 0.35})); }
        else { girar(160); pega(); } break;
      case 'filo': pega(); break; // el de gracia es el tajo relámpago
      case 'tizona': // el de gracia salta
        if (gracia) salto(6, 260, 16, () => aterrizar(a, false));
        else pega(); break;
      case 'hoja': // dos cortes casi pegados
        sec(50, pega);
        if (gracia) sec(200, () => pega({mult: 0.6})); break;
      case 'pesada': // un momento de carga antes de cada golpe; el de gracia salta alto
        if (gracia) sec(120, () => salto(6, 300, 22, () => aterrizar(a, true))); else { alza(120); sec(120, pega); } break;
      case 'tridente': // la estocada; la de gracia empuja lejos
        alza(gracia ? 120 : 60); sec(gracia ? 120 : 60, () => { if (gracia) impulso(a, 6, 120); pega({emp: gracia ? 2 : 1}); }); break;
      case 'martillo': // cada golpe sacude; el de gracia salta y aplasta con onda doble
        if (gracia) salto(5, 280, 20, () => { aterrizar(a, true); });
        else { conPrep(); temblor = Math.max(temblor, 2); } break;
      case 'hacha': // el de gracia gira como trompo
        if (gracia) { girar(400); pega(); for (const ms of [130, 260, 390]) sec(ms, () => pega({mult: 0.35, sinCorte: ms !== 260})); }
        else conPrep(); break;
      case 'puño': if (gracia) salto(4, 180, 10, () => {}); else pega(); break;
      default: // espada: el de gracia salta y cae
        if (gracia) salto(6, 230, 16, () => aterrizar(a, false)); else conPrep();
    }
  }
  // la ventana del golpe: devuelve lo que entre por donde pegaste. Lo grande (imparable) pasa de largo: hay que moverse
  const parry = nuevoParry();
  function devolver() {
    if (!pasoParry(parry, clock) || !vivo()) return; const cx = yo.x, cy = yo.y - 9;
    for (const b of balas) if (!b.mia && !b.fantasma && !b.fin && !(b.espera && clock < b.espera) && !imparable(b) && tocaGolpe(parry.geo, cx, cy, parry.a, b.x, b.y, (b.r || 4) + 1)) {
      b.mia = true; b.vx *= -1.3; b.vy *= -1.3; b.a += Math.PI; b.dano = parry.base; b.t0 = clock; parry.dio = true; if (bend.reflejo && fam === 'espada') contraataque(b, parry.base);
      son('g-desvio'); fxAdd('impacto', {x: b.x, y: b.y, dur: 220}); stopHasta = Math.max(stopHasta, performance.now() + 28); temblor = Math.max(temblor, 2);
    }
  }
  function golpeRelevo(a) { fxAdd('estallido', {x: yo.x + Math.cos(a) * 12, y: yo.y - 9 + Math.sin(a) * 12, dur: 220, a, q, el: EL, fuerte: true, s: 1.1, sem: 2}); son('corte_fuerte', 0.7, 0.9); temblor = Math.max(temblor, 3.5); }
  // con un arma de lejos y alguien pegado: le das con la misma arma. No gasta balas ni energía
  let culataT = -1e9, cierreT = -1e9, relevoHasta = -1e9, libreT = -1e9; // libreT: cambiar de arma no te ahorra lo que le faltaba a la otra (salvo en un relevo); cierreT: cuándo cerraste tu último combo
  const deLejos = () => F.tipo === 'disparo' || F.tipo === 'hechizo';
  function aCulata(a) { // ¿hay alguien a quien darle así? La escopeta vive de cerca: solo cuando se queda sin cartuchos
    if (!deLejos() || !vivo() || eleccion || yo.rodar || clock < (yo.quieto || 0) || man.cargando() || man.ocupa() || (fam === 'escopeta' && !man.recargando())) return null;
    return pegado(yo.x, yo.y, a, objetivos());
  }
  function culatazo(e) {
    if (clock - culataT < CULATA.espera || clock - yo.golpeT < CULATA.tras) return true; // todavía viene de vuelta
    culataT = clock; guarda = null; turno++; yo.carga = null; const a = Math.atan2(e.y - yo.y, e.x - yo.x), lado = (yo.serie = ((yo.serie || 0) + 1) % 2) ? 1 : -1, geo = {t: 'cono', alcance: CULATA.alcance, arco: CULATA.arco, grosor: 6}, cx = yo.x, cy = yo.y - 9;
    yo.golpeT = clock; yo.a = a; yo.flip = Math.cos(a) < 0; yo.amparo = amparoHasta(yo.amparo, clock, 'golpe'); impulso(a, 5, 100);
    evento({k: 'at', a: Math.round(a * 100) / 100, fam: 'puño', q, cb: yo.serie, es: null});
    fxAdd('corte', {x: cx, y: cy, a, combo: lado > 0 ? 1 : 2, dur: 210, es: null, geo, fam: 'martillo', q, el: EL}); yo.tajo = {t0: clock, a, lado, mitad: CULATA.arco * Math.PI / 360, linea: false}; yo.alza = null;
    const relevo = clock < relevoHasta; relevoHasta = -1e9; if (relevo) golpeRelevo(a);
    const d = danoCulata(F.dano * mult, ESPERA0, F.perdigones || 1) * (relevo ? RELEVO.fuerza : 1), filo = clock < filoHasta; if (filo) filoHasta = -1e9;
    for (const o of objetivos()) if (tocaGolpe(geo, cx, cy, a, o.x, o.y - 8 * (o.esc || 1), o.r)) { golpePeso = CULATA.peso; pegaCon = 'culata'; dañar(o, d * (filo ? ESQUIVE.fuerza : 1), Math.atan2(o.y - yo.y, o.x - yo.x), CULATA.empuje); golpePeso = pegaCon = null; }
    for (const j of jarrones) if (j.hp > 0 && tocaGolpe(geo, cx, cy, a, j.x, j.y - 6, 8)) romper(j);
    SONA.toca('puno', {vol: 1.2, rate: 0.85, antes: 22}); acerto(0); return true;
  }
  function girar(ms) { yo.giro = {t0: clock, ms}; }
  // movimiento del cuerpo al pegar, solo en los golpes de gracia y siempre hacia donde pegas (alto = altura del salto en px).
  // Mientras te mueves mandas tú: el paso no se suma ni te quita los controles.
  function impulso(a, d, ms, alto = 0) { yo.mov = {t0: clock, dur: ms, dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8, e: 0, alto}; }
  // la caída del golpe de gracia: polvo, onda y un temblor corto (el piso no se rompe)
  function aterrizar(a, pesado, x = yo.x + Math.cos(a) * 9, y = yo.y + Math.sin(a) * 5, remoto = false) {
    if (!pesado) fxAdd('onda', {x, y, dur: 260, R: 15}); else if (remoto) fxAdd('onda', {x, y, dur: 340, R: 34}); // el pesado ya trae su choque: es el golpe mismo
    temblor = Math.max(temblor, pesado ? 4 : 3); if (pesado) stopHasta = Math.max(stopHasta, performance.now() + 60);
    yo.cae = clock; son('jpisa', pesado ? 0.55 : 0.35, pesado ? 0.9 : 1.2);
    if (!remoto) evento({k: 'cr', x: r1(x), y: r1(y), p: pesado ? 1 : 0});
  }
  // ---------- Libera: escena de película ----------
  // 0-650 ms: todo se congela, bajan las barras de cine, se oscurece y la luz se junta en el arma.
  // 650: destello blanco y sale el rayo; luego cámara lenta un momento y las barras se van.
  const PELI = {carga: 650, lento: 1500, fin: 2300};
  function pelicula(a, dano, arcoiris = false) {
    const t = performance.now(); peli = {t0: t, a, dano, arcoiris, x: yo.x, y: yo.y - 9, salio: false}; peliSig = clock + 4500;
    stopHasta = t + PELI.carga; yo.a = a; yo.flip = Math.cos(a) < 0; son('p-carga');
  }
  function peliDisparo() {
    const {a, dano, arcoiris} = peli, x0 = yo.x + Math.cos(a) * 10, y0 = yo.y - 9 + Math.sin(a) * 10; peli.salio = true; peli.x = x0; peli.y = y0;
    // la luz sale en línea: una cadena de destellos que avanza por el camino del golpe
    const luz = w.k === 'hx379' ? ['estrellaAzul', 'sol'] : ['lunaAzul', 'columnaAzul'], largo = arcoiris ? 460 : 300;
    if (arcoiris) brillo('arcoiris', x0, y0, 0.75, {rot: a, ms: 26, largo});
    else for (let d = 0; d < 300; d += 22) { brillo(luz[0], x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, 0.7, {ms: 22, rot: luz[0] === 'lunaAzul' ? a : 0, tras: d * 0.9}); if (d % 66 === 0) brillo(luz[1], x0 + Math.cos(a) * d, y0 + Math.sin(a) * d + 8, 0.7, {ms: 26, tras: d * 0.9 + 40}); }
    brillo('onda', x0, y0, 0.6, {crece: 1.8, ms: 14}); brillo('nubeA', x0, y0, 0.8, {ms: 22});
    temblor = 10; son('p-impacto'); son('corte_fuerte', 0.6);
    for (const e of objetivos()) { // todo lo que esté en la línea del rayo
      const dx = e.x - x0, dy = e.y - 8 * (e.esc || 1) - y0, lo = dx * Math.cos(a) + dy * Math.sin(a), ancho = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
      if (lo > -6 && lo < largo && ancho < 16 + e.r) { dañar(e, dano * 3, a, 14, false); brillo('nubeA', e.x, e.y - 10, 0.7, {ms: 24, tras: lo * 0.6}); brillo('estrellaAzul', e.x, e.y - 12, 0.8, {ms: 20, tras: lo * 0.6}); }
    }
    for (const j of jarrones) if (j.hp > 0) { const dx = j.x - x0, dy = j.y - 6 - y0; if (dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < 16) romper(j); }
  }
  function peliCapa() { // en coordenadas de pantalla, encima de todo
    if (!peli) return; const t = performance.now() - peli.t0, Wc = cv.width, Hc = cv.height;
    if (t > PELI.fin) { peli = null; return; }
    // la luz se junta en el arma
    if (t < PELI.carga) { const [px, py] = P(yo.x + Math.cos(peli.a) * 10, yo.y - 9 + Math.sin(peli.a) * 10), k = t / PELI.carga;
      const ge = gamaEl() === 'acero' ? 'luz' : gamaEl(); dibujarPieza(ctx, {pieza: 'onda', gama: ge, x: px, y: py, k: Math.max(0, 0.75 * (1 - k)), R: 24, sc}); dibujarPieza(ctx, {pieza: 'estrella', gama: ge, x: px, y: py, k: k * 0.5, R: 13, sc}); }
    // destello blanco
    if (t >= PELI.carga && t < PELI.carga + 320) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - (t - PELI.carga) / 320)})`; ctx.fillRect(0, 0, Wc, Hc); }
  }

  // ---------- estados: veneno, quemadura y lentitud ----------
  // Pican de a cuarto de corazón pero nunca te matan solos (siempre te dejan con medio); el dash no los quita.
  let babas = [];
  const est = {veneno: 0, quema: 0, lento: 0, sig: 0};
  function envenenar(ms = 2200) { if (yo.dios || (bend.ceniza || 0) >= 2) return; if (clock > est.veneno) flotar('¡Veneno!', yo.x, yo.y - 30, '#8fd06a'); est.veneno = Math.max(est.veneno, clock + ms); }
  function quemar(ms = 2000) { if (yo.dios) return; if (clock > est.quema) flotar('¡Quema!', yo.x, yo.y - 30, '#ff9a4a'); est.quema = Math.max(est.quema, clock + ms); }
  function ralentizar(ms = 1500) { if (yo.dios) return; if (clock > est.lento) flotar('¡Lento!', yo.x, yo.y - 30, '#bfe3ff'); est.lento = Math.max(est.lento, clock + ms); }
  const velEstado = () => clock < est.lento ? 0.6 : 1;
  function tickEstados() {
    if (yo.hp <= 0) return;
    if ((clock < est.veneno || clock < est.quema) && clock >= est.sig) { est.sig = clock + 1000; if (yo.hp > 0.5) { yo.hp = Math.max(0.5, yo.hp - 0.25); yo.heridoT = clock; flotar('−¼', yo.x + 6, yo.y - 22, clock < est.veneno ? '#8fd06a' : '#ff9a4a'); son('dolor', 0.3); } }
    if (!(yo.rodar && clock - yo.rodar.t0 < 250)) for (const b of babas) if (clock < b.hasta && Math.hypot(yo.x - b.x, (yo.y - b.y) * 1.6) < b.r) { if (b.fuego) { if (herirme(0.5, null, 700, true, b.quien ? 'q:' + b.quien : 't:fuego')) vfx('fuego', yo.x, yo.y - 6, 0.4, {desde: 300}); } else if (b.tinta) ralentizar(500); else envenenar(1500); break; }
    babas = babas.filter((b) => clock < b.hasta);
  }
  function balaEstado(b) { if (b.orbe === 'veneno') envenenar(); else if ((b.orbe === 'fuego' || b.fuego) && !b.noQuema) quemar(); if (b.frio) ralentizar(1000); }
  function huevoSuelo(it) { // el huevo de la Gallina ponedora
    const x = Math.round(it.x), y = Math.round(it.y - 2 + Math.sin(clock / 220) * 1); sombra(it.x, it.y, 4);
    const px = (c, xx, yy, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(x + xx, y + yy, ww, hh); };
    px('#1a1426', -3, -9, 6, 9); px('#1a1426', -4, -7, 8, 6); px('#f4e4c0', -2, -8, 4, 7); px('#f4e4c0', -3, -6, 6, 4); px('#d8c098', 1, -5, 2, 4); px('#ffffff', -2, -7, 1, 2);
  }
  // encima y debajo del personaje: aura de la transformación, piedra de Estatua, luciérnagas y halo (nada lo deforma)
  function dibujarBendSuelo() {
    if (yo.hp <= 0) return;
    famAct.slice(-2).forEach((f, i) => { const r = 11 + i * 4; ctx.fillStyle = FAMILIAS[f].col; for (let u = 0; u < 9; u++) { const aa = u / 9 * Math.PI * 2 + clock / 900 * (i ? -1 : 1), g = u % 3 ? 1 : 2; ctx.fillRect(Math.round(yo.x + Math.cos(aa) * r), Math.round(yo.y + Math.sin(aa) * r * 0.45), g, 1); } }); // tu familia: motas que giran a los pies
    if (bend.halo) { ctx.fillStyle = cssFx('fuego', 2); for (let u = 0; u < 60; u++) { if (u % 6 > 3) continue; const aa = u / 60 * Math.PI * 2 + clock / 1400; ctx.fillRect(Math.round(yo.x + Math.cos(aa) * 26), Math.round(yo.y + Math.sin(aa) * 15), 1, 1); } }
    if (yo.piedra) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#9e99b8'; ctx.fillRect(Math.round(yo.x - 8), Math.round(yo.y - 1), 16, 3); ctx.fillStyle = '#d8d4ea'; ctx.fillRect(Math.round(yo.x - 6), Math.round(yo.y - 1), 4, 1); ctx.restore(); }
  }
  function dibujarBendArriba() {
    if (yo.hp <= 0) return;
    famAct.forEach((f, i) => { const col = FAMILIAS[f].col; for (let k2 = 0; k2 < 3; k2++) { const ph = ((clock / 900) + k2 / 3 + i * 0.17) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9; ctx.fillStyle = col; ctx.fillRect(Math.round(yo.x - 7 + ((k2 * 5 + i * 3) % 14)), Math.round(yo.y - 2 - ph * 24), 1, 2); } });
    ctx.globalAlpha = 1;
    if (yo.piedra) { const ph = (clock / 400) % 1; ctx.globalAlpha = 0.8; ctx.fillStyle = '#d8d4ea'; ctx.fillRect(Math.round(yo.x - 5 + ph * 10), Math.round(yo.y - 26), 1, 1); ctx.globalAlpha = 1; }
    if (bend.orbita) for (const [lx, ly] of luciernagas()) { const x = Math.round(lx), y = Math.round(ly); ctx.fillStyle = cssFx('luz', 1); ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); ctx.fillStyle = cssFx('luz', 3); ctx.fillRect(x, y, 1, 1); }
  }
  function estadoEne(m) { // marcas de los estados de las bendiciones sobre el monstruo
    if (m.prisaT > clock && !(m.k === 'H')) dibujarPrisa(ctx, m, clock);
    const top = m.y - 24 * (m.esc || 1);
    if (m.lentoT > clock) { ctx.fillStyle = '#e8e4f0'; for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(m.x - 5 + i * 4), Math.round(m.y - 3 - (i % 2) * 2), 3, 1); }
    if (m.miedoT > clock) { ctx.fillStyle = '#ffe07a'; ctx.fillRect(Math.round(m.x), Math.round(top - 4), 1, 3); ctx.fillRect(Math.round(m.x), Math.round(top), 1, 1); }
  }
  function estadosVivos() { // fuego, veneno y hielo alumbran: van encima de la penumbra
    for (const m of jefe && !jefe.muerto ? [...ene, jefe] : ene) { if (m.muerto || m.bajo || !(m.vene || m.quema || m.hielo > clock || m.frio > clock)) continue;
    const esc = m.jefe ? 1.7 : m.r / 6, fa = (m.fase || 0) % 7; if (m.vene) dibujarVeneno(ctx, m.x, m.y - (m.z || 0) - (m.alto || 0), esc, clock, fa); if (m.quema) dibujarQuema(ctx, m.x, m.y - (m.z || 0) - (m.alto || 0), esc, clock, fa);
    if (m.hielo > clock) dibujarHelado(ctx, m.x, m.y + 2, esc, clock, m.hieloT || clock - 200, m.hielo); else if (m.jefe && m.frio > clock) dibujarHelado(ctx, m.x, m.y + 3, 1.1, clock, m.frio - ESTADO.hielo.jefe, m.frio);
    }
  }
  function dibujarEstados() { // encima del personaje: burbujas verdes, llamitas o copos según lo que tengas
    const v = clock < est.veneno, q2 = clock < est.quema, l = clock < est.lento; if (!v && !q2 && !l || yo.hp <= 0) return;
    for (let i = 0; i < 4; i++) { const ph = ((clock / 700) + i / 4) % 1, x = yo.x - 6 + i * 4, y = yo.y - 4 - ph * 22; ctx.globalAlpha = Math.sin(ph * Math.PI);
      if (v) { ctx.fillStyle = i % 2 ? '#8fd06a' : '#5aa04a'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
      if (q2) { ctx.fillStyle = i % 2 ? '#ffd890' : '#ff6a2a'; ctx.fillRect(Math.round(x + 1), Math.round(y - 3), 1, 2); }
      if (l) { ctx.fillStyle = '#dff4ff'; ctx.fillRect(Math.round(x), Math.round(yo.y - 26 + Math.sin(clock / 300 + i) * 2), 1, 1); } }
    ctx.globalAlpha = 1;
  }
  // ---------- especial del arma ----------
  // Se carga pegando (cada golpe que acierta suma uno; mejores armas cargan antes) y se suelta con R o el botón de la
  // estrella. Cada familia tiene la suya, con su forma y su color: nada de un remolino para todas.
  const ESP_CARGA = [14, 12, 11, 10, 8, 6];
  const espMax = () => Math.ceil(ESP_CARGA[clamp(q | 0, 0, 5)] * plato.carga());
  let espN = 0, usandoEsp = false, giroEsp = null, nubes = [];
  const NOM_ESP = {'puño': 'Gran golpe', espada: 'Tajo lunar', lanza: 'Rayo perforante', martillo: 'Terremoto', hacha: 'Torbellino', arco: 'Lluvia de flechas', tirador: 'Ráfaga', baston: 'Pilar de luz', pistola: 'Seis de latón', escopeta: 'Rosa de sangre', fusil: 'Corte de la grieta', trabuco: 'Salva de brasa'};
  const nomEsp = () => fam === 'baston' ? (EL === 'fuego' ? 'Meteoro' : EL === 'sombra' || EL === 'veneno' || EL === 'hojas' ? 'Nube tóxica' : 'Pilar de luz') : NOM_ESP[fam] || NOM_ESP['puño'];
  const golpeEsp = (e, d, a, emp) => { usandoEsp = true; dañar(e, d, a, emp); usandoEsp = false; };
  function enLineaEsp(x0, y0, a, largo, ancho, fn) { for (const e of objetivos()) { const dx = e.x - x0, dy = e.y - 8 * (e.esc || 1) - y0, lo = dx * Math.cos(a) + dy * Math.sin(a); if (lo > -6 && lo < largo && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < ancho + e.r) fn(e, lo); } }
  function enCirculoEsp(x, y, r, fn) { for (const e of objetivos()) { const d = Math.hypot(e.x - x, e.y - 6 - y); if (d < r + e.r) fn(e, d); } for (const j of jarrones) if (j.hp > 0 && Math.hypot(j.x - x, j.y - y) < r) romper(j); }
  let dedoEsp = null;
  const apretarEsp = () => { if (hacha) especialYa(); else man.apreta(especialYa); };
  function especialYa() {
    if (w?.fam === 'hacha') { botonHacha(); return; }
    if (man.segunda() || espN < espMax()) { man.usar(); return; }
    if (!vivo() || eleccion || espN < espMax() || clock - yo.golpeT < 120 || clock < (yo.quieto || 0)) { if (vivo() && !eleccion && espN >= espMax()) guarda = {que: 'especial', t: clock}; return; }
    guarda = null; espN = 0; plato.especial(); const a = mira(), cx = yo.x, cy = yo.y - 9, base = F.dano * mult * danoEspecial(fam), ca = Math.cos(a), sa = Math.sin(a);
    yo.amparo = amparoHasta(yo.amparo, clock, 'especial');
    yo.golpeT = clock; yo.a = a; yo.flip = ca < 0; flotar('¡' + nomEsp() + '!', yo.x, yo.y - 34, '#fff3a0', true); evento({k: 'esp', n: nomEsp(), ...(SK.esTiro(fam) ? {f: fam, q, a: Math.round(a * 100) / 100} : {})}); stopHasta = performance.now() + 110;
    if (fam === 'espada') { // media luna enorme que cruza la sala y atraviesa a todos
      balas.push({x: cx + ca * 12, y: cy + sa * 12, vx: ca * 250, vy: sa * 250, a, dano: base * 3, mia: true, fam, vida: 1500, t0: clock, radio: 0, r: 16, tajo: new Set(), grande: 1.9, esp: true});
      brillo(EL === 'fuego' ? 'lunaFuego' : EL === 'rosa' || EL === 'sombra' ? 'lunaRosa' : 'lunaAzul', cx + ca * 16, cy + sa * 16, 1.3, {rot: a, ms: 25}); son('corte_fuerte'); son('p-impacto', 0.5); temblor = 5;
    } else if (fam === 'lanza') { // haz recto que perfora todo lo que está en la línea
      const x0 = cx + ca * 10, y0 = cy + sa * 10; fxAdd('haz', {x: x0, y: y0, a, largo: 250, dur: 420});
      enLineaEsp(x0, y0, a, 250, 12, (e, lo) => despues(lo * 0.5, () => { if (!e.muerto) { golpeEsp(e, base * 3.5, a, 18); vfx('crit', e.x, e.y - 8, 0.6); } }));
      for (const j of jarrones) if (j.hp > 0) { const dx = j.x - x0, dy = j.y - 6 - y0; if (dx * ca + dy * sa > 0 && Math.abs(-dx * sa + dy * ca) < 14) romper(j); }
      son('p-impacto'); son('corte_fuerte', 0.6); temblor = 7;
    } else if (fam === 'martillo') { // golpe al suelo: explosión dorada, roca que salta y todos mareados
      const x = clamp(cx + ca * 30, X0, X1), y = clamp(yo.y + sa * 24, Y0, Y1); vfx('aterriza', x, y, 1.4); brillo('ondaOro', x, y - 4, 1.1, {crece: 2.2, ms: 16}); brillo('ondaPolvo', x, y, 1.4, {crece: 2.6, ms: 18, tras: 120});
      for (let i = 0; i < 3; i++) fxAdd('trozos', {x: x + Math.cos(i * 2.1) * 20, y: y + Math.sin(i * 2.1) * 12, dur: 600});
      enCirculoEsp(x, y, 58, (e) => { golpeEsp(e, base * 3, Math.atan2(e.y - y, e.x - x), 26); if (!e.jefe) { e.aturde = Math.max(e.aturde || 0, clock + 1400); vfx('mareo', e.x, e.y - 22 * (e.esc || 1), 0.6, {sigue: e, loop: true, hasta: () => clock < e.aturde && !e.muerto}); } });
      despues(260, () => enCirculoEsp(x, y, 96, (e, d) => { if (d > 58) golpeEsp(e, base * 1.2, Math.atan2(e.y - y, e.x - x), 14); }));
      son('g-explosion'); son('jpisa', 0.8); temblor = 11; lento(0.35, 260);
    } else if (fam === 'hacha') { // el único remolino: gira 1,4 s, arrastra a los de cerca y corta cada 180 ms
      giroEsp = {hasta: clock + 1400, sig: clock}; son('corte_fuerte'); temblor = 4;
    } else if (fam === 'arco') { // diana dorada y lluvia de flechas encima
      const ob = objetivos().filter((e) => Math.hypot(e.x - yo.x, e.y - yo.y) < 170).sort((p, r) => Math.hypot(p.x - yo.x, p.y - yo.y) - Math.hypot(r.x - yo.x, r.y - yo.y))[0];
      const x = ob ? ob.x : clamp(cx + ca * 90, X0, X1), y = ob ? ob.y : clamp(yo.y + sa * 90, Y0, Y1); fxAdd('diana', {x, y, r: 46, dur: 1300}); son('cuerda');
      for (let i = 0; i < 16; i++) despues(380 + i * 55, () => { const aa = Math.random() * 7, rr = Math.sqrt(Math.random()) * 44, px = x + Math.cos(aa) * rr, py = y + Math.sin(aa) * rr * 0.7; fxAdd('flechaCae', {x: px, y: py, dur: 260});
        despues(150, () => { enCirculoEsp(px, py, 13, (e) => golpeEsp(e, base * 1.1, Math.PI / 2, 4)); vfx('flecha', px, py, 0.5); if (i % 4 === 0) son('aflecha', 0.5); }); });
    } else if (fam === 'tirador') { // tres ráfagas en abanico
      for (let w2 = 0; w2 < 3; w2++) despues(w2 * 130, () => { if (!vivo()) return; for (let i = 0; i < 7; i++) { const aa = yo.a + (i / 6 - 0.5) * 0.7; balas.push({x: yo.x + Math.cos(aa) * 8, y: yo.y - 9 + Math.sin(aa) * 8, vx: Math.cos(aa) * 300, vy: Math.sin(aa) * 300, a: aa, dano: base * 1.2, mia: true, fam, vida: 700, t0: clock, radio: 0, r: 4, rebotes: 0, esp: true}); } SONA.sale('tirador'); temblor = Math.max(temblor, 2); });
    } else if (SK.esTiro(fam)) { // las de fuego: la misma especial que en la plaza
      const una = (aa, mas = {}) => { const v = F.vel * 1.25; balas.push({x: yo.x + Math.cos(aa) * 8, y: yo.y - 9 + Math.sin(aa) * 8, ox: yo.x, oy: yo.y - 9, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, a: aa, dano: base * 1.5, mia: true, fam, q, vida: F.alcance * 1.4 / v * 1000, t0: clock, radio: F.radio || 0, r: 4, rebotes: 0, pasa: 0, esp: true, ...mas}); };
      const tira = (aa) => { SK.fogonazo(yo.x, yo.y - 9, aa, fam, q, clock, F.vel * 1.25, F.alcance * 1.4); yo.fogT = clock; yo.fogA = aa; SONA.sale(fam); temblor = Math.max(temblor, 4); };
      SK.ulti(yo.x, yo.y, a, fam, q, clock, 320); temblor = Math.max(temblor, 5);
      if (fam === 'pistola') for (let i = 0; i < 6; i++) despues(i * 70, () => { if (!vivo()) return; const aa = yo.a + (i % 2 ? 1 : -1) * 0.05; tira(aa); una(aa, {dano: base * 2.5}); });
      else if (fam === 'escopeta') { tira(yo.a); for (let i = 0; i < 14; i++) una(yo.a + i / 14 * Math.PI * 2, {dano: base * 2.5, pasa: 1}); }
      else if (fam === 'fusil') { yo.fogT = clock; yo.fogA = a; SONA.sale('fusil', null, {fuerte: true}); Audio.play('explosion_chica'); enLineaEsp(cx, cy, a, 320, 10, (e) => golpeEsp(e, base * 5, a, 14)); for (const j of jarrones) { const dx = j.x - cx, dy = j.y - cy, lo = dx * ca + dy * sa; if (j.hp > 0 && lo > 0 && lo < 320 && Math.abs(dy * ca - dx * sa) < 14) romper(j); } } // un solo gran rayo que abre la grieta
      else for (let i = 0; i < 4; i++) despues(i * 110, () => { if (!vivo()) return; const aa = yo.a + (i - 1.5) * 0.3; tira(aa); una(aa, {dano: base * 1.6}); });
    } else if (fam === 'baston') {
      const ob = objetivos().sort((p, r) => Math.hypot(p.x - yo.x, p.y - yo.y) - Math.hypot(r.x - yo.x, r.y - yo.y))[0];
      const x = ob ? ob.x : clamp(cx + ca * 70, X0, X1), y = ob ? ob.y : clamp(yo.y + sa * 70, Y0, Y1);
      if (EL === 'fuego') { fxAdd('meteoro', {x, y, dur: 520}); son('g-hechizo'); despues(480, () => { vfx('aterriza', x, y, 1.2); brillo('nubeR', x, y - 10, 1.6, {ms: 30}); brillo('ondaFuego', x, y, 1.2, {crece: 2, ms: 16}); enCirculoEsp(x, y, 52, (e) => golpeEsp(e, base * 3.5, Math.atan2(e.y - y, e.x - x), 22)); son('g-explosion'); temblor = 9; }); }
      else if (EL === 'sombra' || EL === 'veneno' || EL === 'hojas') { nubes.push({x, y, r: 46, t0: clock, hasta: clock + 3200, sig: clock}); son('g-hechizo'); }
      else { fxAdd('pilar', {x, y, dur: 900}); son('p-carga', 0.6); despues(300, () => { brillo('pilar', x, y + 4, 1.2, {ms: 40}); brillo('estrellaOro', x, y - 20, 1.2, {ms: 22}); enCirculoEsp(x, y, 40, (e) => golpeEsp(e, base * 4, -Math.PI / 2, 6)); son('p-impacto'); temblor = 7; }); }
    } else { // puño: onda de choque en cono que manda a volar
      const x = cx + ca * 14, y = cy + sa * 10; brillo('ondaPolvo', x, y + 6, 1, {crece: 2, ms: 14}); vfx('golpe', x, y, 1.2); fxAdd('cono', {x: cx, y: cy, a, dur: 300});
      for (const e of objetivos()) { const d = Math.hypot(e.x - cx, e.y - 8 - cy); if (d < 64 + e.r && angDif(Math.atan2(e.y - 8 - cy, e.x - cx), a) < 1.25) { golpeEsp(e, base * 4, a, 60); if (!e.jefe) e.aturde = Math.max(e.aturde || 0, clock + 700); } }
      son('corte_fuerte'); son('g-explosion', 0.5); temblor = 8;
    }
  }
  // las manos que le presto a las maniobras (calabozo-maniobra.mjs)
  let dtMan = 0, sinCarga = false; // sinCarga: los golpecitos seguidos (el rayo del bastón, las chispas del orbe) no llenan la especial
  const man = crearManiobras({yo: () => YO, clock: () => clock, fam: () => fam, F: () => F, mult: () => mult * maestro(), gama: () => (GAMAS[EL] ? EL : fam === 'baston' ? 'arcano' : 'acero'), gamaHielo: () => (['fuego', 'veneno', 'rayo', 'sombra', 'luz'].includes(EL) ? EL : 'hielo'), arma: () => mochila.mano + ':' + (w?.k || ''), dt: () => dtMan, ritmo: () => Math.min(1.2, ESPERA / ESPERA0),
    puede: () => vivo() && !eleccion && !cambio && !hacha && yo === YO, llena: () => espN >= espMax(), primero: () => true, mira: () => (mouse && !tocando) || apunta?.a != null ? mira() : miraMan(), objetivos: () => objetivos(), balas: () => balas, amigos: () => amigos.values(), choca: (x, y) => chocaHacha(x, y), X0: () => X0, X1: () => X1, Y0: () => Y0, Y1: () => Y1,
    danar: (e, d, a, emp, chico) => { if (e.muerto) return; sinCarga = !!chico; try { dañar(e, d, a, emp); } finally { sinCarga = false; } }, fuerte: (f) => { golpeFuerte = true; try { f(); } finally { golpeFuerte = false; } }, aturde: (e, ms) => { if (!e.jefe && !e.muerto) e.aturde = Math.max(e.aturde || 0, clock + ms); }, hiela: (e, ms) => { if (e.jefe || e.muerto) return; e.aturde = Math.max(e.aturde || 0, clock + ms); e.hielo = Math.max(e.hielo || 0, clock + ms); brillo('bloqueHielo', e.x, e.y + 2, 0.75 * (e.esc || 1), {ms: 90, sigue: e}); },
    levanta: (e) => soyHost && !e.jefe && !e.semi && !e.vuela && !e.muerto && e.hp > 0 && !ENEM[e.k]?.fijo && !!ENEM[e.k] && topeAguante(ENEM[e.k].hp) <= 8, rompeEn: (x, y, r) => { for (const j of jarrones) if (j.hp > 0 && Math.hypot(j.x - x, j.y - 6 - y) < r + 5) romper(j); }, enLinea: enLineaEsp,
    flecha: (a, d, alDar) => { const b = {x: yo.x + Math.cos(a) * 8, y: yo.y - 9 + Math.sin(a) * 8, vx: Math.cos(a) * 285, vy: Math.sin(a) * 285, a, dano: d, mia: true, fam: 'arco', vida: 900, t0: clock, radio: 0, r: 4, rebotes: 0, pasa: 0, alDar}; balas.push(b); evento({k: 'tiro', x: r1(b.x), y: r1(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), a: Math.round(a * 100) / 100, fam: 'arco', vida: 900}); },
    fogonazo: (a) => { SK.fogonazo(yo.x, yo.y - 9, a, fam, q, clock, F.vel * 1.25, F.alcance * 1.4); yo.fogT = clock; yo.fogA = a; }, corte: (a, geo) => fxAdd('corte', {x: yo.x, y: yo.y - 9, a, combo: 3, dur: 300, es: null, geo, fam: 'espada', q, el: EL}), cae: (a, x, y) => aterrizar(a, false, x, y),
    pieza: (n, g, x, y, R, dur) => ponPieza({pieza: n, gama: g, x, y, R, dur}), fx: (k, o) => fxAdd(k, o), vfx: (...a) => vfx(...a), brillo: (...a) => brillo(...a), son: (...a) => son(...a), sombra: (...a) => sombra(...a), impulso: (...a) => impulso(...a), despues: (ms, f) => despues(ms, () => { if (vivo()) f(); }), lento: (k, ms) => lento(k, ms), tiembla: (n) => { temblor = Math.max(temblor, n); }, pausa: (ms) => { stopHasta = Math.max(stopHasta, performance.now() + ms); }, evento: (o) => evento(o)});
  function miraMan() { let o = null, md = 190; for (const e of objetivos()) { if (e.enMano) continue; const d = Math.hypot(e.x - YO.x, e.y - YO.y) + (e.pesa || 0); if (d < md) { md = d; o = e; } } return o ? Math.atan2(o.y - 8 * (o.esc || 1) - YO.y + 9, o.x - YO.x) : YO.a; } // en el teléfono apunta al más cercano
  function tickEspecial() { // lo que dura más de un instante: el torbellino y la nube tóxica
    if (giroEsp) { if (clock > giroEsp.hasta || !vivo()) giroEsp = null; else if (clock >= giroEsp.sig) { giroEsp.sig = clock + 180; vfx('giro', yo.x, yo.y - 4, 0.9); son('corte', 0.5);
      for (const e of objetivos()) { const d = Math.hypot(e.x - yo.x, e.y - yo.y); if (d < 46 + e.r) golpeEsp(e, F.dano * mult * 0.8, Math.atan2(e.y - yo.y, e.x - yo.x), 3); else if (d < 110 && !e.jefe) { e.kx -= (e.x - yo.x) / d * 60; e.ky -= (e.y - yo.y) / d * 60; } } } }
    nubes = nubes.filter((n) => { if (clock > n.hasta) return false; if (clock >= n.sig) { n.sig = clock + 400; enCirculoEsp(n.x, n.y, n.r, (e) => { golpeEsp(e, F.dano * mult * 0.45, 0, 0); e.venenoT = clock; }); for (let i = 0; i < 2; i++) brillo('humoVerde', n.x + (Math.random() - 0.5) * n.r * 1.4, n.y + (Math.random() - 0.5) * n.r * 0.8, 0.8 + Math.random() * 0.4, {ms: 45, tras: i * 150}); } return true; });
  }
  // ---------- poderes legendarios ----------
  function poder(a, cx, cy, base) {
    if (!PD) return;
    golpesPoder++; if (golpesPoder % PD.cada) return;
    const d = base * PD.dano;
    if (PODER === 'tajo') { // media luna que cruza la sala y atraviesa a todos
      balas.push({x: cx + Math.cos(a) * 12, y: cy + Math.sin(a) * 12, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, a, dano: d, mia: true, fam, vida: 1500, t0: clock, radio: 0, r: 9, tajo: new Set()});
      son('corte_fuerte', 0.5); brillo(EL === 'fuego' ? 'lunaFuego' : EL === 'rosa' || EL === 'sombra' ? 'lunaRosa' : 'lunaAzul', cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 0.8, {rot: a, ms: 25});
    } else if (PODER === 'grieta') { brillo('brasa', yo.x + Math.cos(a) * 14, yo.y, 0.6, {ms: 30}); // el suelo se abre y avanza
      grietas.push({x: yo.x + Math.cos(a) * 10, y: yo.y + Math.sin(a) * 6, a, t0: clock, d, hit: new Set(), pts: []});
      son('jpilar', 0.45); temblor = Math.max(temblor, 2.5);
    } else if (PODER === 'rayos') { // tres rayos sobre los más cercanos
      const cerca = objetivos().map((e) => [e, Math.hypot(e.x - yo.x, e.y - yo.y)]).filter(([, k]) => k < 170).sort((p, q2) => p[1] - q2[1]).slice(0, 3);
      cerca.forEach(([e], i) => setTimeout(() => { if (e.muerto || !run) return; fxAdd('rayo', {x: e.x, y: e.y - 8 * (e.esc || 1), dur: 260, sem: Math.random() * 99}); brillo('pilar', e.x, e.y + 2, 0.7, {ms: 30}); dañar(e, d, Math.atan2(e.y - yo.y, e.x - yo.x), 3, false); if (!e.jefe) e.aturde = Math.max(e.aturde || 0, clock + 250); son('c-rayo', 0.35); temblor = Math.max(temblor, 1.5); }, 70 + i * 90));
    } else if (PODER === 'nova') { // cada tres golpes, hielo alrededor
      fxAdd('nova', {x: yo.x, y: yo.y - 6, dur: 520}); brillo('onda', yo.x, yo.y - 6, 0.8, {crece: 1.6, ms: 14}); for (let i = 0; i < 6; i++) brillo('cristales', yo.x + Math.cos(i * 1.05) * 40, yo.y + Math.sin(i * 1.05) * 26, 0.9, {ms: 70, tras: i * 40}); son('g-hechizo', 0.7); temblor = Math.max(temblor, 3);
      for (const e of objetivos()) if (Math.hypot(e.x - yo.x, e.y - yo.y) < 72 + e.r) { dañar(e, d, Math.atan2(e.y - yo.y, e.x - yo.x), 6, false); congelar(e, 1300); }
    }
  }
  // Cosecha de Almas: el que cae suelta un alma que busca al siguiente y te cura
  // ---------- bendiciones ----------
  // las cartas miran las armas que llevas, su elemento y lo que ya tomaste; la primera de la partida trae una que se te ve puesta
  const misFams = () => mochila.armas.map((id) => TEMPLATES[id]?.fam).filter(Boolean);
  const gustos = () => ({fams: [...new Set([fam, ...misFams()])], el: EL, ver: Object.keys(bend).length ? null : Object.keys(PUESTA_DE)});
  function abrirEleccion(sem, salto = 1, titulo = null) { // tres cartas; el juego queda quieto hasta que eliges (la del jefe sube 2 niveles)
    if (!vivo()) return;
    const ks = ofrecerBend(azarCri((mapa?.seed || 1) * 17 + sem + Object.keys(bend).length * 101), bend, gustos()); if (!ks.length) return;
    eleccion = {cartas: ks.map((k) => cartaBend(bend, k, salto, EL)), sel: 1 % ks.length, t0: performance.now(), cajas: [], ...(titulo || salto > 1 ? {titulo: titulo || 'Bendición del jefe'} : {})};
    if (salto > 1) { Audio.play('legendario'); son('fanfarria'); }
    keys.clear(); joy = null; apunta = null; tirar = null; yo.carga = null; apretado = false;
    Audio.play('raro'); son('estrella');
  }
  // menú con cartas (seguir, volver, armas): usa la misma pantalla que las bendiciones
  function abrirMenu(titulo, cartas, fn, o = {}) {
    eleccion = {titulo, cartas, fn, pausa: o.pausa, sel: o.sel ?? Math.max(0, cartas.findIndex((c) => !c.off)), t0: performance.now(), cajas: []};
    keys.clear(); joy = null; apunta = null; tirar = null; yo.carga = null; Audio.play('click');
  }
  function elegirBend(i) {
    const c = eleccion?.cartas[i]; if (!c || performance.now() - eleccion.t0 < 350) return;
    if (c.off) { Audio.play('error'); return; }
    const fn = eleccion.fn; eleccion = null;
    if (fn) { fn(c); return; }
    aplicarBend(c);
  }
  function aplicarBend(c) {
    const antes = puestasDe(bend, famAct), r = tomarBend(bend, c.k, c.salto || 1, EL); if (!r) return;
    recalcBend();
    if (c.k === 'cristal') { yo.cristal = Math.min(2, (yo.cristal || 0) + (c.salto || 1)); brillo('llamaAzul', yo.x, yo.y - 6, 0.8, {ms: 40}); }
    if (c.k === 'hueso' && (fase === 'olas' || fase === 'jefe')) yo.hueso = Math.max(yo.hueso || 0, bv('hueso'));
    famAct = familiasDe(bend, EL); alza = {k: c.k, antes, t0: clock};
    if (r.pacto) { yo.pactos = (yo.pactos || 0) + 1; yo.max = Math.max(1, yo.max - 1); yo.hp = Math.min(yo.hp, yo.max); despues(500, () => { flotar('−1 corazón máximo', yo.x, yo.y - 34, '#ff6878', true); son('dolor', 0.6); brillo('nubeR', yo.x, yo.y - 10, 0.7, {ms: 30}); }); }
    if (r.trans) despues(r.combo ? 3000 : 1500, () => { // transformación: tres de una familia
      const Fm = FAMILIAS[r.trans]; anuncio = {R: {k: c.k, nom: Fm.nom, txt: Fm.txt, q: 5, combo: true, col: Fm.col}, t0: clock};
      son('fanfarria'); Audio.play('legendario'); temblor = 7; lento(0.3, 700); brillo('ondaOro', yo.x, yo.y - 8, 1.2, {crece: 2.6, ms: 16});
      for (let i2 = 0; i2 < 12; i2++) brillo('sol', yo.x + Math.cos(i2 * 0.52) * 30, yo.y - 10 + Math.sin(i2 * 0.52) * 20, 0.7, {ms: 30, tras: i2 * 35});
    });
    const q = c.salto > 1 ? 5 : Math.min(5, 2 + r.nivel);
    anuncio = {R: {k: c.k, nom: r.nivel > 1 ? `${c.nom} ${'I'.repeat(r.nivel)}` : c.nom, txt: c.txt, q}, t0: clock};
    Audio.play(QSON[q] || 'raro'); son('estrella'); temblor = 3; lento(0.35, 450);
    for (let i2 = 0; i2 < 8; i2++) brillo(q >= 5 ? 'sol' : q >= 4 ? 'lunaRosa' : 'estrellaAzul', yo.x + Math.cos(i2 * 0.785) * 20, yo.y - 10 + Math.sin(i2 * 0.785) * 12, 0.6, {ms: 30, tras: i2 * 30});
    if (r.combo) despues(1500, () => { // combinación: aviso grande y dorado
      const C = COMBOS[r.combo], [p1, p2] = parDe(C, bend); anuncio = {R: {k: p1, k2: p2, nom: C.nom, txt: C.txt, q: 5, combo: true}, t0: clock};
      son('fanfarria'); Audio.play('legendario'); temblor = 6; lento(0.3, 600); brillo('ondaOro', yo.x, yo.y - 8, 1, {crece: 2.2, ms: 16});
      for (let i2 = 0; i2 < 10; i2++) brillo('sol', yo.x + Math.cos(i2 * 0.63) * 28, yo.y - 10 + Math.sin(i2 * 0.63) * 18, 0.7, {ms: 30, tras: i2 * 40});
    });
  }
  const combo = (k) => combosDe(bend).includes(k);
  function cercano(x, y, fuera, max = 140) { let best = null, bd = max; for (const e of objetivos()) { if (fuera?.has?.(raiz(e)) || fuera === e || fuera === raiz(e)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } } return best; }
  function revientaTiro(b) { if (SK.esTiro(b.fam)) temblor = Math.max(temblor, 6); else vfx('arcano', b.x, b.y, b.radio * 2.2 / 72); son('g-explosion'); for (const e of objetivos()) if (Math.hypot(b.x - e.x, b.y - e.y + 8) < b.radio + e.r) dañar(e, b.dano * 0.6, Math.atan2(e.y - b.y, e.x - b.x), 8); }
  function rebotar(b, e) { // Rebote: la bala salta al enemigo más cercano que no haya tocado
    if (!(b.rebotes > 0)) return false;
    (b.hit ||= new Set()).add(raiz(e)); const sig = cercano(b.x, b.y, b.hit); if (!sig && !b.bomba) return false;
    if (b.bomba) { SK.impacto(b.x, b.y, b.a, b.fam, b.q, clock, true); revientaTiro(b); if (!sig) b.vida = 240; } // el cañón de mano: revienta en cada bote, y sin nadie cerca vuelve de un salto corto
    const a = sig ? Math.atan2(sig.y - 8 * (sig.esc || 1) - b.y, sig.x - b.x) : b.a + Math.PI + (Math.random() - 0.5), v = Math.hypot(b.vx, b.vy);
    b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.a = a; b.t0 = clock; b.rebotes--; b.dano = Math.round(b.dano * REBOTE_K * 100) / 100; brillo('estrellaOro', b.x, b.y, 0.45, {ms: 20}); son('g-desvio', 0.4, 1.4);
    return true;
  }
  function ecoGolpe(tocados, d, a) { // el golpe se repite; con Lluvia de filos, también salta a otro
    const vivos = tocados.filter((e) => !e.muerto); if (!vivos.length) return;
    for (const e of vivos) { brillo('morada', e.x, e.y - 10 * (e.esc || 1), 0.55, {ms: 22}); dañar(e, d, a, 2, false); }
    if (combo('lluvia')) { const o = cercano(vivos[0].x, vivos[0].y, new Set(vivos)); if (o) { fxAdd('rayo', {x: o.x, y: o.y - 8 * (o.esc || 1), dur: 200, sem: Math.random() * 99}); dañar(o, d, a, 2, false); } }
    son('corte', 0.45, 1.3);
  }
  function rayoTormenta() { // Tormenta: cae un rayo sobre el enemigo más cercano (daño ×3)
    const e = cercano(yo.x, yo.y, null, 220); if (!e) return;
    fxAdd('rayo', {x: e.x, y: e.y - 8 * (e.esc || 1), dur: 300, sem: Math.random() * 99}); brillo('pilar', e.x, e.y + 2, 0.8, {ms: 30}); son('c-rayo', 0.5); temblor = Math.max(temblor, 3);
    dañar(e, F.dano * mult * RAYO_K, Math.atan2(e.y - yo.y, e.x - yo.x), 4, false);
    if (combo('tempestad')) for (let i = 0; i < 3; i++) brasasL.push({x: e.x + (i - 1) * 9, y: e.y + (i % 2) * 4, t0: clock});
  }
  function espinas(de) { // Espinas: quien te pega recibe daño (y con Sangre fría, te cura)
    const v = bv('espinas'); if (!v || !de || de.muerto || de.hp == null || !objetivos().includes(de)) return;
    dañar(de, v, Math.atan2(de.y - yo.y, de.x - yo.x), 6, false); brillo('chispaR', de.x, de.y - 10, 0.5, {ms: 22});
    if (combo('sangre') && clock > espinaT && yo.hp < yo.max) { espinaT = clock + 800; yo.hp = Math.min(yo.max, yo.hp + 0.25); flotar('+¼', yo.x, yo.y - 24, '#ff8a9a'); }
  }
  function pasoBendiciones(dt) {
    if (bend.brasas && yo.rodar && clock - yo.rodar.t0 < 250 && clock - brasaT > 45) { brasaT = clock; brasasL.push({x: yo.x, y: yo.y, t0: clock}); vfx('fuego', yo.x, yo.y - 3, 0.3, {desde: 200}); }
    brasasL = brasasL.filter((q) => clock - q.t0 < 1500);
    for (const q of brasasL) if (clock - (q.f ?? q.t0 - 400) > 380) { q.f = clock; vfx('fuego', q.x, q.y - 3, q.k || 0.28, {desde: 200}); }
    if (brasasL.length) for (const e of objetivos()) if (brasasL.some((q) => Math.hypot(e.x - q.x, (e.y - q.y) * 1.6) < 9 + e.r) && porCuadro(e, 'brasaT')) { const o = raiz(e); o.brasa = (o.brasa || 0) + Math.max(0.5, bv('brasas'), fam === 'espada' ? bv('estela') : 0) * dt; if (o.brasa >= 0.5) { const d = o.brasa; o.brasa = 0; llamear(e); dañar(e, d, 0, 0, false); } }
    if (bend.iman) for (const it of items) if (!it.tomado && !it.iman && it.k !== 'arma' && Math.hypot(yo.x - it.x, yo.y - it.y) < 70 + bv('iman')) it.iman = 60;
    if (yo.hp <= 0) return;
    const pelea = fase === 'olas' || fase === 'jefe';
    if (pelea) combateS += dt;
    // Luciérnagas: giran a tu alrededor y queman al tocar
    if (bend.orbita) for (const [ox2, oy2] of luciernagas()) for (const e of objetivos()) if (clock > (raiz(e).orbT || 0) && Math.hypot(e.x - ox2, e.y - 8 * (e.esc || 1) - oy2) < e.r + 5) { raiz(e).orbT = clock + 450; brillo('chispaR', ox2, oy2, 0.35, {ms: 18}); llamear(e); dañar(e, F.dano * mult * 0.35, Math.atan2(e.y - yo.y, e.x - yo.x), 2, false); }
    // Halo: quema a quien se acerca
    if (bend.halo) for (const e of objetivos()) if (Math.hypot(e.x - yo.x, e.y - yo.y) < 26 + e.r && porCuadro(e, 'haloT')) { const o = raiz(e); o.halo = (o.halo || 0) + bv('halo') * dt; if (o.halo >= 0.5) { const d = o.halo; o.halo = 0; llamear(e); vfx('fuego', e.x, e.y - 8, 0.3, {desde: 300}); dañar(e, d, 0, 0, false); } }
    // Embestida: rodar daña a quien atraviesas
    if (bend.embestida && yo.rodar && clock - yo.rodar.t0 < 250) { const h = (yo.rodar.hit ||= new Set()); for (const e of objetivos()) if (!h.has(raiz(e)) && Math.hypot(e.x - yo.x, e.y - yo.y) < e.r + 10) { h.add(raiz(e)); brillo('chispaA', e.x, e.y - 10, 0.5, {ms: 20}); dañar(e, F.dano * mult * bv('embestida'), Math.atan2(yo.rodar.dy, yo.rodar.dx), 7, false); } }
    // Estatua: quieto un rato en plena pelea, te vuelves de piedra
    if (bend.estatua) { const quieto = !yo.corre && !yo.rodar && !yo.mov && clock - yo.golpeT > 300; if (!quieto || !pelea) { quietoT = clock; if (yo.piedra && !quieto) yo.piedra = false; } else if (!yo.piedra && clock - quietoT > bv('estatua') * 1000) { yo.piedra = true; son('g-crack', 0.5, 0.6); astillas(yo.x, yo.y - 4, 3); brillo('humo', yo.x, yo.y - 4, 0.5, {ms: 26}); } }
  }
  const RODAR_V = () => (vian.has('botas') ? 250 : 190) * plato.lejos(); // las botas de Taco ruedan más lejos
  const velBend = () => (clock < cafeT ? COSAS.termo.corre : 1) * (clock < paraT ? 0.85 : 1) * (1 + (vian.has('musica') ? 0.1 : 0) + (bend.carrerilla ? bv('carrerilla') * clamp(combateS / 6, 0, 1) : 0));
  // ---------- bendiciones de la espada ----------
  function tajoVolador(x, y, a, d) { // la media luna que sale del tercer golpe y cruza a todos
    const ca = Math.cos(a), sa = Math.sin(a), fuego = combo('medialuna'); balas.push({x: x + ca * 12, y: y + sa * 12, vx: ca * 240, vy: sa * 240, a, dano: d, mia: true, fam, vida: 620, t0: clock, radio: 0, r: 8, tajo: new Set(), fuego2: fuego, chico: 0.8});
    evento({k: 'tiro', u: 't', x: r1(x + ca * 12), y: r1(y + sa * 12), vx: Math.round(ca * 240), vy: Math.round(sa * 240), a: Math.round(a * 100) / 100, fam, vida: 620}); son('corte_fuerte', 0.4, 1.35);
  }
  function dejarEstela(x, y, a, geo) { // el filo toca el suelo: tres llamas en el borde del golpe
    const A3 = geo.t === 'linea' ? [[0, 0.45], [0, 0.72], [0, 1]] : geo.t === 'ruedo' ? [[-2.1, 0.8], [0, 0.8], [2.1, 0.8]] : [[-0.6, 0.85], [0, 0.9], [0.6, 0.85]];
    for (const [da, k] of A3) { const fx = x + Math.cos(a + da) * geo.alcance * k, fy = y + 9 + Math.sin(a + da) * geo.alcance * k * 0.8, ya = brasasL.find((q) => Math.hypot(q.x - fx, q.y - fy) < 11); if (ya) ya.t0 = clock; else brasasL.push({x: fx, y: fy, t0: clock, k: 0.18}); } if (brasasL.length > 24) brasasL.splice(0, brasasL.length - 24);
  }
  function contraataque(b, base) { // la bala devuelta se va derecho a un enemigo y después salta a otro
    const e = cercano(b.x, b.y, null, 260), v = Math.max(200, Math.hypot(b.vx, b.vy)); if (e) b.a = Math.atan2(e.y - 8 * (e.esc || 1) - b.y, e.x - b.x);
    b.vx = Math.cos(b.a) * v; b.vy = Math.sin(b.a) * v; b.t0 = clock; b.vida = Math.max(b.vida || 0, 1500); b.dano = base * bv('reflejo'); b.rebotes = Math.max(b.rebotes || 0, 1); b.hit = null; b.bota = 0;
    brillo('chispaA', b.x, b.y, 0.6, {ms: 18}); son('c-rayo', 0.25, 1.6);
  }
  function danzaSombras() { // al rodar: espadas de sombra que se quedan un instante en el aire y salen a buscar
    const n = bv('danza') | 0, d = F.dano * mult * 0.45; if (!objetivos().length) return;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7; balas.push({x: yo.x + Math.cos(a) * 15, y: yo.y - 10 + Math.sin(a) * 15, vx: 0, vy: 0, a, dano: d, mia: true, fam, vida: 2200, t0: clock, sale: 180 + i * 90, radio: 0, r: 4, hoja: true, libre: true}); evento({k: 'tiro', u: 'h', x: r1(yo.x + Math.cos(a) * 15), y: r1(yo.y - 10 + Math.sin(a) * 15), vx: Math.round(Math.cos(a) * 30), vy: Math.round(Math.sin(a) * 30), a: Math.round(a * 100) / 100, fam, vida: 450}); }
    son('corte', 0.35, 0.7);
  }
  function pasoHoja(b, dt) {
    const e = clock - b.t0, o = cercano(b.x, b.y, null, 400); if (e > b.vida || (!o && e > b.sale)) { b.fin = 1; brillo('morada', b.x, b.y, 0.35, {ms: 22}); return; } if (!o) return;
    const ty = o.y - 8 * (o.esc || 1), a = Math.atan2(ty - b.y, o.x - b.x); if (e < b.sale) { b.a += Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a)) * Math.min(1, dt * 14); return; }
    const v = Math.min(300, 120 + (e - b.sale) * 0.7), g = Math.min(1, dt * 11); b.vx += (Math.cos(a) * v - b.vx) * g; b.vy += (Math.sin(a) * v - b.vy) * g; b.a = Math.atan2(b.vy, b.vx);
    if (Math.hypot(b.x - o.x, b.y - ty) < o.r + 5) { b.fin = 1; dañar(o, b.dano, b.a, 3, false); brillo('morada', b.x, b.y, 0.5, {ms: 20}); son('corte', 0.3, 1.3); }
  }
  function dibujarHoja(b) { // 11x5 px: hoja violeta con filo claro y guarda dorada
    const tt = clock - b.t0, R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x * sc, y * sc, w * sc, h * sc); }; if (!b.fantasma && tt > b.sale) { ctx.globalAlpha = 0.35; R('#7a48bc', -14, -0.5, 8, 1); ctx.globalAlpha = 1; }
    R('#1c1230', -6, -2, 13, 4); R('#1c1230', -3.5, -3, 3, 6); R('#9a5ce0', -1, -1, 6, 2); R('#f0dcff', -1, -1, 6, 1); R('#f0dcff', 5, -0.5, 1, 1); R('#b684f0', -5, -0.5, 2, 1); R('#f6b82c', -2.5, -2, 1, 4);
  }
  function luciernagas() { const n = bv('orbita') | 0, out = []; for (let i = 0; i < n; i++) { const g = clock / 520 + i * Math.PI * 2 / n; out.push([yo.x + Math.cos(g) * 22, yo.y - 9 + Math.sin(g) * 14]); } return out; }
  function finRodar() { // al terminar de rodar: Pisotón, las espadas de sombra y las chispas del Tronador
    plato.rodo();
    if (bend.danza && fam === 'espada') danzaSombras();
    if (bend.pisoton) { const d = F.dano * mult * bv('pisoton'); aterrizar(0, false, yo.x, yo.y + 2); fxAdd('onda', {x: yo.x, y: yo.y + 2, dur: 320, R: 36}); for (const e of objetivos()) if (Math.hypot(e.x - yo.x, e.y - yo.y) < 34 + e.r) dañar(e, d, Math.atan2(e.y - yo.y, e.x - yo.x), 10, false); }
    if (tieneFam('rayo')) { const ya = new Set(); for (let i = 0; i < 2; i++) { const o = cercano(yo.x, yo.y, ya, 100); if (!o) break; ya.add(o); despues(i * 90, () => { if (o.muerto) return; fxAdd('rayo', {x: o.x, y: o.y - 8 * (o.esc || 1), dur: 220, sem: Math.random() * 99}); dañar(o, F.dano * mult * 0.6, 0, 3, false); son('c-rayo', 0.3, 1.3); }); } }
  }
  function lento(k, ms) { const ahora = performance.now(); lentoK = Math.min(k, ahora < lentoHasta ? lentoK : 1); lentoHasta = Math.max(lentoHasta, ahora + ms); }
  function acercar(x, y, z, ms) { zoom = {x, y, z, t0: performance.now(), ms}; }
  function soltarMonedas(x, y, n) { // salen volando, rebotan y después vuelan hacia ti
    const piezas = Math.min(n, 14), cada = n / piezas;
    for (let i = 0; i < piezas; i++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60; monedas.push({x, y, z: 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 70 + Math.random() * 60, t0: clock + i * 25, v: Math.round(cada * (i + 1)) - Math.round(cada * i), fase: Math.random() * 999}); }
  }
  function pasoMonedas(dt) {
    for (const m of monedas) {
      if (clock < m.t0) continue;
      const vuela = clock - m.t0 > 420 && yo.hp > 0;
      if (!vuela) { m.x += m.vx * dt; m.y += m.vy * dt; m.vz -= 300 * dt; m.z = Math.max(0, m.z + m.vz * dt); if (m.z === 0) { m.vx *= 0.85; m.vy *= 0.85; m.vz = m.vz < -40 ? -m.vz * 0.4 : 0; } m.x = clamp(m.x, X0, X1); m.y = clamp(m.y, Y0, Y1); continue; }
      m.iman = (m.iman || 80) + 700 * dt; const dx = yo.x - m.x, dy = yo.y - 6 - m.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, m.iman * dt);
      m.x += dx / d * v; m.y += dy / d * v; m.z = Math.max(0, m.z - 60 * dt);
      if (d < 7) { m.fin = 1; oro += m.v; monedasRun += m.v; if (bend.doble && monedasRun % 10 < m.v) recalcBend(); oroPop = clock; oroCadena = clock - oroUlt < 450 ? oroCadena + 1 : 0; oroUlt = clock;
        if (performance.now() - oroSon > 45) { oroSon = performance.now(); Audio.play('moneda', {vol: 0.32, rate: 1 + Math.min(0.6, oroCadena * 0.05)}); } }
    }
    monedas = monedas.filter((m) => !m.fin);
  }
  function dibujarMoneda(m) { // la moneda azul de la plaza, girando
    if (clock < m.t0) return; const sx = Math.max(0.25, Math.abs(Math.cos((clock + m.fase) / 140))), r = 3, x = m.x, y = m.y - m.z - 4;
    if (m.z < 3) sombra(m.x, m.y, 3);
    const w2 = Math.max(1, Math.round(r * sx)), X = Math.round(x), Y = Math.round(y), disco = (c, e) => { ctx.fillStyle = c; ctx.fillRect(X - w2 - e, Y - r + 1, (w2 + e) * 2, r * 2 - 2); ctx.fillRect(X - w2 + 1 - e, Y - r - e + (e ? 0 : 0), Math.max(1, (w2 - 1 + e) * 2), r * 2 + e * 2 - (e ? 0 : 0)); };
    disco('#14203a', 1); disco('#4fa8ff', 0); ctx.fillStyle = '#d4f0ff'; if (w2 > 1) ctx.fillRect(X - w2 + 1, Y - r + 1, 1, 2);
  }
  // color de la racha: amarillo, naranjo, rojo, morado, celeste y desde 20 un arcoíris que corre
  const RACHA_COL = [[16, '#6fe0ff'], [12, '#c07ef0'], [8, '#ff5a4a'], [5, '#ffb347'], [0, '#fff3a0']];
  function colRacha(n, cx, ancho) {
    if (n < 20) return RACHA_COL.find(([k]) => n >= k)[1];
    const g = ctx.createLinearGradient(cx - ancho / 2, 0, cx + ancho / 2, 0), d = clock / 6;
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${(d + i * 60) % 360},100%,68%)`);
    return g;
  }
  function bajaRacha(e) { // cada baja suma a la racha; el tono sube mientras dura
    if (e.jefe) return;
    racha.n = clock - racha.t < rachaDur() ? racha.n + 1 : 1; racha.t = clock; racha.max = Math.max(racha.max, racha.n); racha.pop = clock;
    if (racha.n >= 2) son('estrella', 0.3, 1 + Math.min(0.9, (racha.n - 2) * 0.08));
    const hito = RACHA_TXT.find(([n]) => racha.n === n); if (hito) { flotar(hito[1], yo.x, yo.y - 34, racha.n >= 20 ? `hsl(${(clock / 6) % 360},100%,68%)` : colRacha(racha.n), true); if (racha.n >= 12) son('fanfarria', 0.5); temblor = Math.max(temblor, 3); }
    if (rel.corona && ++coronaN % 4 === 0 && yo.hp > 0 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + 0.5); flotar('+½', yo.x, yo.y - 24, '#ff8a9a'); son('g-curar', 0.4); }
    if (cuota > 0) { const n = Math.min(cuota, cuotaPor); cuota -= n; soltarMonedas(e.x, e.y - 6, n); }
    const ultima = (fase === 'olas' && spawnCola.every((s) => s.hecho) && ene.every((o) => o === e || o.muerto));
    if (ultima) { lento(0.25, 700); acercar(e.x, e.y - 8, 1.18, 900); flotar('¡ÚLTIMO!', e.x, e.y - 30, '#fff3a0', true); }
  }
  function soltarAlma(e) {
    if (PODER !== 'almas' || !run) return;
    balas.push({x: e.x, y: e.y - 10, vx: 0, vy: -60, a: -Math.PI / 2, dano: F.dano * mult * PD.dano, mia: true, fam, vida: 2600, t0: clock, radio: 0, r: 5, alma: true}); brillo('morada', e.x, e.y - 10, 0.5, {ms: 25});
  }
  function pasoGrietas() {
    for (const g of grietas) {
      const k = (clock - g.t0) / 420, largo = Math.min(1, k) * 130;
      while (g.pts.length * 6 < largo) { const i = g.pts.length, x = g.x + Math.cos(g.a) * i * 6 + Math.sin(i * 2.7 + g.t0) * 3 * -Math.sin(g.a), y = g.y + Math.sin(g.a) * i * 6 + Math.sin(i * 2.7 + g.t0) * 3 * Math.cos(g.a); if (x < X0 - 6 || x > X1 + 6 || y < Y0 - 6 || y > Y1 + 6) { g.tope = 1; break; } g.pts.push([x, y]); if (i % 4 === 0) vfx('fuego', x, y - 4, 0.3, {desde: 200}); }
      if (g.tope && g.pts.length * 6 < largo) g.parado = 1;
      const pt = g.pts[g.pts.length - 1];
      if (pt && k <= 1.05) for (const e of objetivos()) if (!g.hit.has(raiz(e)) && Math.hypot(e.x - pt[0], e.y - pt[1]) < e.r + 10) { g.hit.add(raiz(e)); dañar(e, g.d, g.a, 5, false); if (Math.random() < 0.5) prender(e, {n: 3, sig: clock + 450, d: Math.max(0.3, g.d * 0.12)}); }
      if (clock - g.t0 > 1300) g.fin = 1;
    }
    grietas = grietas.filter((g) => !g.fin);
  }
  const objetivos = () => [...ene.filter((e) => !e.muerto && !e.naciendo && !e.bajo && e.st !== 'oculto' && e.st !== 'sale'), ...(!jefe || jefe.muerto || jefe.entrando ? [] : [...(suyo()?.soloBlancos || jefe.bajo ? [] : [jefe]), ...(suyo()?.blancos() || [])])];
  function acerto(ms) { if (ms) stopHasta = Math.max(stopHasta, performance.now() + ms); temblor = Math.max(temblor, estilo.temblor + 1.5); }
  let golpePeso = null; // cuánto cansa al enemigo el golpe que está entrando (null: el de tu arma)
  let clavo = 0; // ms que el próximo golpe deja quieto al que lo recibe (el hacha clavada, el tercer puño)
  function dañar(e, d, a, empuje, puedeCrit = true) {
    if (e.cosa) { if (empuje > 0) suyo()?.pega(e, d, a); return; } // las balas grandes y Berta: se les pega, pero no tienen vida
    if (e.hueso) { femur.pega(a); return; } // el hueso de Fémur no tiene vida: sale volando
    if (e.dueno) { const j = e.dueno, {x, y, bajo} = j; if (e.bajo || j.muerto || (j.golpeT === clock && e.suyo !== clock)) return; suyo()?.sin?.(e); e.hurt = e.suyo = clock; j.x = e.x; j.y = e.y; j.bajo = 0; try { dañar(j, d * (e.f ?? 1), a, empuje, puedeCrit); } finally { j.x = x; j.y = y; j.bajo = bajo; } return; } // Fémur comparte la vida con el Rey; un mismo golpe a los dos cuenta una vez
    if (e.muerto || e.bajo || (e._cae && e.hp <= 0)) return; // el escarabajo bajo tierra no recibe golpes; el que ya está cayendo tampoco (dos congelados se reventaban uno al otro sin fin)
    if (e.semi === 'flor' && e.st === 'capullo') { son('g-desvio', 0.7); brillo('estrellaOro', e.x + (Math.random() - 0.5) * 16, e.y - 20 - Math.random() * 14, 0.5, {ms: 18}); return; } // cerrada no recibe daño
    if (e.semi === 'flor') { e.golpes = (e.golpes || []).filter((g) => clock - g < 2000); e.golpes.push(clock); if (e.golpes.length >= 6) cerrarFlor(e); } // seis golpes seguidos: se cierra (este golpe sí entra)
    if (e.pack != null) packsTocados.add(e.pack);
    const qu0 = e.quema, ve0 = e.vene, au0 = e.aturde; // en grupo el invitado avisa al anfitrión qué dejó su golpe
    if (clavo && !e.jefe) e.aturde = Math.max(e.aturde || 0, clock + clavo);
    let crit = false;
    if (puedeCrit) { const g = golpeMazmorra(d, CB); d = g.dano; crit = g.crit; }
    if (e.sueno) { d *= PIJAMA.golpe; crit = true; } // al que duerme
    if (crit && ESP.has('quema')) prender(e, {n: 3, sig: clock + 450, d: Math.max(0.3, d * 0.15)});
    if (e.jefe && (e.st === 'aturdido' || e.abierto)) { d *= 2; vfx('crit', e.x, e.y - 16, 0.6); }
    { const g = cubierto(e, ene, a, clock); if (g) { d *= 0.2; g.hurt = clock - 40; son('g-desvio', 0.6, 0.85); brillo('estrellaOro', g.x + (g.izq ? -8 : 8), g.y - 12, 0.5, {ms: 18}); } } // el guardia del portón lo tapa
    if (ENEM[e.k]?.escudo && e.st !== 'prepara' && !(e.k === 'D' && (e.st === 'golpe' || e.aturde > clock)) && Math.cos(a) * (e.izq ? 1 : -1) > 0.35) { d *= 0.15; son('g-desvio', 0.7); brillo('estrellaOro', e.x + (e.izq ? -7 : 7), e.y - 10, 0.5, {ms: 18}); e.kx = Math.cos(a) * 30; e.ky = Math.sin(a) * 30; }
    if (soyHost && NUEVOS[e.k]) { d = recibeBicho(JN, e, d, a, puedeCrit); if (!d) return; } // el jarrón, la olla, el ataúd volcado...
    if (puedeCrit) d = elementoGolpe(e, d, a);
    if (puedeCrit) d *= golpeBend(e) * plato.contra(e) * (luzCat.en(yo.x, yo.y) != null ? LUZ_CAT.pega : suyo()?.fuerza?.(yo.x, yo.y) ?? 1); plato.marca(e);
    if (puedeCrit) { const g = pedazos(e, d, golpeFuerte || bend.mazazo || fam === 'martillo' || fam === 'hacha', clock); if (g != null) d = hacerAnicos(e, g); }
    d = Math.round(d * 10) / 10;
    if (e.coloso) d = Math.round(golpeColoso(e, d) * 10) / 10; // el Coloso: las manos aguantan, el ojo agachado recibe el daño grande
    const remate = puedeCrit && bend.verdugo && !e.jefe && e.hp - d > 0 && (e.hp - d) / e.max < bv('verdugo');
    if (remate) { d = Math.ceil(e.hp * 10) / 10; flotar('¡Remate!', e.x, e.y - 30 * (e.esc || 1), '#ff6a6a'); brillo('nubeR', e.x, e.y - 10, 0.6, {ms: 26}); son('corte_fuerte', 0.6, 0.8); }
    if (e.trono > 0) { if (soyHost) e.trono -= d; d = Math.round(d * REY.trono.cuerpo * 100) / 100; if (puedeCrit) { son('g-crack', 0.45, 1.4); esquirlas(e.x + (Math.random() - 0.5) * 18, e.y - 14, 2); } } // sentado, el trono recibe el golpe
    if (e.jefe && soyHost && !e.coloso && !e.prac) d = Math.round(corazaJefe(e, d, clock, e.st === 'aturdido' || !!e.abierto) * 100) / 100;
    const ex0 = puedeCrit ? estadosBend(e, d, a, crit) : null;
    e.hp -= d; e.hurt = clock; e.ultA = a; if (e.prac) patio.golpe(e, d, crit, a); else if (puedeCrit) sueno.suena(e, pegaCon || fam, e.hp <= 0);
    if (!usandoEsp && !sinCarga && puedeCrit && espN < espMax()) { espN++; if (espN === espMax()) { son('estrella', 0.6); flotar('¡Especial lista!', yo.x, yo.y - 34, '#fff3a0'); } }
    if (!e.jefe) { const k = EL === 'agua' ? 17 : 12; const f = (e.ch ? PASTA[e.ch].empuje ?? 1 : 1) * (e.st === 'prepara' && zarpea(e.k) && !golpeFuerte ? ZARPA.firme : 1); e.kx = Math.cos(a) * empuje * k * f; e.ky = Math.sin(a) * empuje * k * f; }
    const pes = golpePeso ?? pesoGolpe(fam, ESG), desde = clock - (e.golpeT ?? -1e9); e.golpeT = clock;
    if (soyHost && puedeCrit) cansar(e, pes);
    const junto = textos.find((t) => t.de === e && clock - t.t0 < 240); // golpes pegados: un solo número que crece, no una pila
    if (junto) { junto.n += d; junto.txt = String(Math.round(junto.n * 10) / 10).replace('.', ','); junto.t0 = clock - 40; junto.grande ||= crit; } else textos.push({de: e, n: d, txt: String(Math.round(d * 10) / 10).replace('.', ','), x: e.x + (Math.random() - 0.5) * 8, y: e.y - 20 * (e.esc || 1) - (textos.length % 3) * 5, t0: clock, grande: crit, dano: true, vx: (Math.random() - 0.3) * 24});
    // un solo efecto por golpe: chispas del color del arma hacia donde va el golpe; el dibujo del elemento queda para los fuertes
    fxAdd('estallido', {x: e.x - Math.cos(a) * 3, y: e.y - 9 * (e.esc || 1), dur: crit || golpeFuerte ? 230 : 160, a, q, el: EL, fuerte: crit || golpeFuerte, s: puedeCrit ? 1 : 0.8, sem: Math.random() * 6});
    if (crit) temblor = Math.max(temblor, 2.5);
    if (puedeCrit) stopHasta = Math.max(stopHasta, performance.now() + pausaGolpe(pes, crit, desde));
    if (BR_EL[EL] && (crit || golpeFuerte)) { const [n, k] = BR_EL[EL]; brillo(n, n === 'hielo' ? e.x - Math.cos(a) * 8 : e.x, e.y - 10 * (e.esc || 1), k * 0.8, {rot: n === 'hielo' || n === 'lunaRosa' ? a : 0, ms: 24}); if (crit && EL === 'hielo' && !e.jefe) brillo('bloqueHielo', e.x, e.y + 2, 0.75 * (e.esc || 1), {ms: 90, sigue: e}); }
    if (!e.prac && crit && !e.jefe && !'gGPOMVH'.includes(e.k)) vfx('sangre', e.x, e.y - 8, 0.45, {flip: Math.cos(a) < 0}); if (e.k === 'V') son('e-v-golpe', 0.8); SONA.pega(pegaCon || fam, pegaCon ? null : ESG, {fuerte: golpeFuerte, crit, duro: !e.prac && (maz === 'catedral' || !!e.jefe || e.k === 'g'), vol: puedeCrit ? 1 : 0.4});
    if (e.jefe && maz === 'catedral' && !e.otro && e.hp > 0 && clock > (e.vozT || 0) && e.st === 'piensa') { e.vozT = clock + 5000; voz(9); }
    if (puedeCrit && bend.tormenta && ++golpesN % bv('tormenta') === 0) despues(120, rayoTormenta);
    if (!soyHost) { if (e.id != null) evento({k: 'dn', id: e.id, d, pz: puedeCrit ? Math.round(pes * 10) / 10 : undefined, a: Math.round(a * 100) / 100, emp: empuje, qu: e.quema !== qu0 ? e.quema || undefined : undefined, ve: e.vene !== ve0 ? e.vene || undefined : undefined, au: e.aturde !== au0 ? 1 : undefined, ex: ex0 || undefined}); e.hp = Math.max(0.01, e.hp); return; } // la baja la decide el anfitrión
    if (e.hp <= 0) morir(e);
  }
  // el aguante: al quebrarse pierde el ataque que preparaba y queda aturdido un momento (los jefes tienen sus propias ventanas)
  function cansar(e, peso) {
    if (e.jefe || e.semi || e.muerto || e.bajo || e.st === 'oculto' || e.st === 'sale' || !ENEM[e.k] || (e.ch && PASTA[e.ch].firme)) return;
    const hp = ENEM[e.k].hp; if (!sumaAguante(e, peso, clock, hp)) return;
    e.aturde = Math.max(e.aturde || 0, clock + (topeAguante(hp) > 8 ? AGUANTE.aturdeElite : AGUANTE.aturde));
    if (e.st === 'prepara' || e.st === 'dash') { e.st = 'anda'; e.t = clock; } if (e.st2) { e.st2 = 0; e.tiro = Math.max(e.tiro || 0, clock + 1100); }
    e.quiebre = clock; evento({k: 'qb', id: e.id}); fxAdd('quiebre', {x: e.x, y: e.y - 22 * (e.esc || 1), dur: 420, sigue: e}); son('g-crack', 0.35, 1.5);
  }
  // ---------- bendiciones en cada golpe tuyo ----------
  function golpeBend(e) { // multiplicador de daño que depende del momento
    let k = 1;
    if (bend.caraacara && Math.hypot(e.x - yo.x, e.y - yo.y) < e.r + 22) k *= 1 + bv('caraacara');
    if (bend.alborde && yo.hp <= 1) k *= 1 + bv('alborde');
    if (bend.rencor && rencorN) k *= 1 + bv('rencor') * rencorN;
    return k;
  }
  const maestro = () => (tieneFam('acero') && yo.serie === 2 ? 1.3 : 1); // Maestro de armas: el tercer golpe seguido
  // ---- reacciones: el fuego hace estallar al envenenado, el golpe pesado revienta al congelado ----
  const congelado = (e) => clock < (e.hielo || 0);
  const REACCION = {estalla: (e) => estallar(e), vapor: (e) => vapor(e)};
  function prender(e, q) { e = raiz(e); const r = reaccion(e, 'quema', clock); if (r) return REACCION[r](e); const ya = e.quema; e.quema = q; if (!ya && e.lentoT > clock && combo('mecha')) correMecha(e, q); }
  function correMecha(e, q) { // Mecha: el fuego camina por la tela hasta el enredado más cercano, y de ahí al que sigue
    let o = null, bd = 120; for (const m of ene) if (m !== e && !m.muerto && !m.bajo && m.lentoT > clock && !m.quema) { const d = Math.hypot(m.x - e.x, m.y - e.y); if (d < bd) { bd = d; o = m; } } if (!o) return;
    const x0 = e.x, y0 = e.y - 6, n = Math.max(3, Math.round(bd / 11)); for (let i = 1; i < n; i++) brillo('brasa', x0 + (o.x - x0) * i / n, y0 + (o.y - 6 - y0) * i / n + Math.sin(i / n * Math.PI) * 5, 0.42, {ms: 22, tras: i * 26});
    despues(n * 26 + 40, () => { if (!o.muerto && !o.quema) { son('g-hechizo', 0.35, 1.4); prender(o, {...q, sig: clock + 400}); } });
  }
  function emponzonar(e, q) { e = raiz(e); const r = reaccion(e, 'vene', clock); if (r) return REACCION[r](e); e.vene = q; }
  function congelar(e, ms = ESTADO.hielo.ms) { // true si quedó helado
    if (e.muerto) return false; if (e.jefe) { e.frio = clock + ESTADO.hielo.jefe; return false; }
    const r = reaccion(e, 'hielo', clock); if (r) { REACCION[r](e); return false; }
    if (!congelado(e) && !puedeHelar(e, clock)) return false;
    if (!congelado(e)) { e.hieloT = clock; son('g-crack', 0.4, 1.6); } e.hielo = Math.max(e.hielo || 0, clock + ms); e.aturde = Math.max(e.aturde || 0, e.hielo); e.hieloD = e.hielo + ESTADO.hielo.descansa; return true;
  }
  function llamear(e) { if (e.vene || congelado(e)) prender(e, null); } // fuego que solo roza: brasas, halo, luciérnagas y pólvora
  function vapor(e) { // el hielo se va de golpe: una nube que quema un poco y deja lentos a los de cerca
    e.hielo = 0; e.quema = null; e.aturde = Math.min(e.aturde || 0, clock + 200); if (clock < (e.estT || 0)) return; e.estT = clock + 900; const V = ESTADO.vapor, x = e.x, y = e.y, d = Math.max(1, F.dano * mult * CB.dano * V.dano);
    for (let i = 0; i < 5; i++) brillo('humo', x + Math.cos(i * 1.26) * 13, y - 8 + Math.sin(i * 1.26) * 8, 0.7, {ms: 44, tras: i * 35}); ponPieza({pieza: 'onda', gama: 'hielo', R: V.r, dur: 340, x, y}); son('g-hechizo', 0.45, 1.7);
    for (const o of objetivos()) if (Math.hypot(o.x - x, o.y - y) < V.r + o.r) { if (!o.jefe) o.lentoT = clock + V.lento; dañar(o, d, Math.atan2(o.y - y, o.x - x), 3, false); }
  }
  function estallar(e) {
    e.vene = e.quema = null; if (clock < (e.estT || 0)) return; e.estT = clock + 1200; const x = e.x, y = e.y, d = Math.max(1, F.dano * mult * CB.dano * 0.8);
    despues(60, () => { ponPieza({pieza: 'explosion', gama: 'veneno', R: 22, dur: 460, x, y: y - 8}); ponPieza({pieza: 'onda', gama: 'fuego', R: 30, dur: 320, x, y}); son('g-explosion', 0.4, 1.3); temblor = Math.max(temblor, 3); for (const o of objetivos()) if (!o.muerto && Math.hypot(o.x - x, o.y - y) < 30 + o.r) dañar(o, d, Math.atan2(o.y - y, o.x - x), 5, false); });
  }
  function hacerAnicos(e, d) { // d ya trae lo que pega; los trozos cortan a los de al lado, y si estaba envenenado se lo pegan
    const P = ESTADO.pedazos, x = e.x, y = e.y, mal = e.vene; e.hielo = e.frio = 0; if (!e.jefe) e.aturde = Math.min(e.aturde || 0, clock + 250);
    ponPieza({pieza: 'trozos', gama: 'hielo', R: e.jefe ? 30 : 24, dur: 460, x, y: y - 8}); esquirlas(x, y - 8, 7, 2); son('g-crack', 0.8, 1.2); son('corte_fuerte', 0.4, 1.7); temblor = Math.max(temblor, 3.5);
    despues(40, () => { for (const o of objetivos()) if (o !== e && !o.muerto && Math.hypot(o.x - x, o.y - y) < P.r + o.r) { if (mal && !o.vene) emponzonar(o, {...mal, n: 4, sig: clock + 400}); dañar(o, d * P.otros, Math.atan2(o.y - y, o.x - x), 5, false); } }); return d;
  }
  // estados que deja el golpe (congelar, veneno, telaraña, espanto, mareo) y lo que salta (chispa, esquirlas). Devuelve los
  // estados nuevos para avisarle al anfitrión en grupo.
  function estadosBend(e, d, a, crit) {
    const ex = {}, r = () => Math.random();
    if (bend.escarcha && r() < bv('escarcha') && congelar(e, 1200)) ex.h = 1;
    if (heladoYa) { ex.h = 1; heladoYa = 0; }
    if ((bend.veneno && r() < bv('veneno')) || plato.veneno()) { emponzonar(e, {n: 4, sig: clock + 500, d: Math.max(0.2, d * 0.15)}); vfx('hojas', e.x, e.y - 8, 0.4); }
    if (bend.telarana && !e.jefe && r() < bv('telarana')) { e.lentoT = clock + 2000; ex.l = 1; }
    if (bend.espanto && !e.jefe && r() < bv('espanto')) { e.miedoT = clock + 2000; ex.m = 1; if (combo('boche')) e.boche = ex.b = r1(F.dano * mult * 0.7); flotar('!', e.x, e.y - 26 * (e.esc || 1), '#ffe07a'); }
    if (bend.campanazo && !e.jefe && r() < bv('campanazo')) { e.mareoT = clock + 1500; ex.z = 1; if (combo('boche')) e.boche = ex.b = r1(F.dano * mult * 0.7); son('campana', 0.35, 1.3); vfx('mareo', e.x, e.y - 22 * (e.esc || 1), 0.5, {sigue: e, loop: true, hasta: () => clock < e.mareoT && !e.muerto}); }
    if (tieneFam('fuego') && r() < 0.25) prender(e, {n: 3, sig: clock + 450, d: Math.max(0.3, d * 0.15)});
    if (bend.chispa && r() < bv('chispa')) { const frio = congelado(e), ya = new Set([e]); for (let i = 0; i < (frio ? 2 : 1); i++) { const o = cercano(e.x, e.y, ya, 90); if (!o) break; ya.add(o); despues(80 + i * 60, () => { if (o.muerto) return; fxAdd('rayo', {x: o.x, y: o.y - 8 * (o.esc || 1), dur: 200, sem: Math.random() * 99}); brillo('chispaA', o.x, o.y - 10, 0.5, {ms: 20}); dañar(o, d * (frio ? 0.75 : 0.5), Math.atan2(o.y - e.y, o.x - e.x), 3, false); son('c-rayo', 0.25, 1.4); }); } }
    if (bend.astillas && r() < 0.3) { astillas(e.x, e.y - 8, 4); const ya = new Set([e]); for (let i = 0; i < bv('astillas'); i++) { const o = cercano(e.x, e.y, ya, 80); if (!o) break; ya.add(o); despues(60 + i * 50, () => { if (o.muerto) return; brillo('estrellaOro', o.x, o.y - 10, 0.4, {ms: 18}); dañar(o, d * 0.35, Math.atan2(o.y - e.y, o.x - e.x), 2, false); }); } }
    return Object.keys(ex).length ? ex : null;
  }
  // lo que hiciste en las salas de la Cripta que visitaste al último: el Rey se acuerda (calabozo-memoria.mjs)
  let bodega = null, recuerdo = {}; // {tablas: las rotas de Piso podrido, a: agarrones, w: despertados a golpes, z: llamados}
  const memoria = () => (jefe?.mem ? memoriaRey(jefe.mem) : null);
  // la segunda vuelta (calabozo-vueltas.mjs): qué jefes vuelven distintos en esta partida lo decide el servidor al empezar
  let vueltas = {}; const vuelta = () => vueltas[maz] || 0, pijama = () => maz === PIJAMA.maz && vuelta() > 0 && !PR && !COCINA, conGorro = (m) => !!GORROS[m.k] && !m.ch && pijama() && !!A.gorros, nomJefe = () => { const q = (jefe?.var || jefe?.otro) && fichaDe(maz, jefe); return (q && ((jefe.f3 && q.nombre3) || q.nombre)) || JEFE_NOM[maz]; }, hojaJefe = (cara = '') => A.propios?.[(jefe?.var || jefe?.otro ? fichaDe(maz, jefe).hoja : maz) + cara];
  // cada zona tiene dos jefes posibles desde la primera partida (calabozo-otros.mjs): cuál toca viene decidido del servidor
  let tocan = {}; const otroAqui = () => (maz !== 'infierno' && tocan[maz] && OTROS[maz]) || null, conFicha = () => !!(JEFES[maz] || jefe?.otro);
  function traerOtros() { // sus dibujos se piden solo si van a salir
    if (vueltas[PIJAMA.maz] && !('gorros' in A)) { A.gorros = null; cargar('./calabozo/gorros.png?v=1').then((i) => { A.gorros = i; }); }
    if (!A.propios || !A.cosas) return; for (const q of [...Object.keys(VUELTAS).filter((k) => vueltas[k] === 2).map((k) => VUELTAS[k]), ...Object.keys(OTROS).filter((k) => tocan[k]).map((k) => OTROS[k])]) if (!(q.hoja in A.propios)) { A.propios[q.hoja] = null; cargar(`./calabozo/jefes/${q.hoja}.png?v=1`).then((i) => { A.propios[q.hoja] = i; }); if (!q.sinCara) cargar(`./calabozo/jefes/${q.hoja}-caras.png?v=1`).then((i) => { A.propios[q.hoja + 'Cara'] = i; }); for (const n of q.cosas || []) cargar(`./calabozo/jefes/${n}.png?v=1`).then((i) => { A.cosas[n] = i; }); }
  }
  let memoFija = null; // solo para las pruebas
  function recordar() { // solo lo arma el anfitrión: viaja en el objeto del jefe
    if (memoFija) return memoFija; let veces = 0; try { veces = +localStorage.getItem('rey-veces') || 0; localStorage.setItem('rey-veces', veces + 1); } catch { /* sin memoria del navegador */ }
    const R = recuerdo; return {visto: bodega ? 1 : 0, b: bodega ? bodega.filter((o) => o.tipo === 'barril' && o.hp > 0).length : 0, veces, r: R.tablas ? R.tablas.size : null, a: R.a ?? null, w: R.w ?? null, z: R.z ?? null};
  }
  function traerMemoria() { // igual en todas las pantallas: barriles (la mitad al empezar y el resto en la segunda fase), hoyos y manos
    const M = memoria(); if (!M || jefe.muerto || (jefe.f2 && jefe.st === 'cambia')) return;
    for (let i = jefe._bar || 0, n = jefe.f2 ? M.total : M.antes; i < n; i++) { const [x, y] = SITIOS_BARRIL[i]; jarrones.push({x, y, i: 100 + i, tipo: 'barril', hp: 1, brillo: 0}); jefe._bar = i + 1; if (jefe.f2) { vfx('aterriza', x, y, 0.6); son('jpisa', 0.4, 1.4); } }
    if (jefe._tap !== (jefe.tapados?.length || 0)) { jefe._tap = jefe.tapados?.length || 0; trampas.rotas = new Set(hoyosDe(M, jefe.tapados).map((h) => (h.x - 8) + ',' + (h.y - 8))); if (!jefe._tap) sacarDeHoyo(yo); }
    if (soyHost && !jefe._man) { jefe._man = 1; for (let i = 0; i < M.manos; i++) { const [x, y] = SITIOS_MANO[i]; jefe.manoN = (jefe.manoN || 0) + 1; (jefe.palmas ||= []).push({i: jefe.manoN, x, y, t0: clock + 500 + i * 160, fin: clock + 1e7, vieja: 1}); } }
    if (soyHost && !jefe.abierto && !jefe.bajo && !(jefe.z > 8) && !jefe.entrando && !enIntro()) { const o = jarrones.find((q) => q.tipo === 'mano' && q.hp > 0 && q.m.vieja && clock > q.m.t0 + 400 && Math.hypot(q.x - jefe.x, q.y - jefe.y) < 16); // sus propias manos no distinguen
      if (o && aturdirRey(jefe, clock)) { son('e-h-agarra', 0.9); son('jqueja', 0.8); jefe.palmas = jefe.palmas.map((m) => (m.i === o.m.i ? {...m, fin: clock + 900} : m)); o.m = {...o.m, fin: clock + 900}; o.cierra = clock; } }
  }
  // un sarcófago cerrado que golpeas en plena pelea despierta antes de su turno al que duerme adentro
  function golpearSarcofago(q) {
    if (salaAct()?.hecha !== 'duermen' || q.tipo !== 'sarcofago' || q.abre || q.desp || clock - (q.golpe || -1e9) < 300) return; q.golpe = clock; son('jroca', 0.4, 1.2); vfx('polvoC', q.sx + 24, q.sy + 30, 0.4);
    if (!soyHost) { evento({k: 'sa', x: q.sx}); return; } if (fase !== 'olas') return;
    const s = spawnCola.filter((c) => !c.hecho && c.at === Infinity && c.x != null && Math.abs(c.x - q.sx - 24) < 16 && c.y > q.sy + 28 && c.y < q.sy + 60)[0]; if (!s) return;
    q.desp = 1; s.at = clock + 120; s.esp = 9; recuerdo.w = (recuerdo.w || 0) + 1; son('zgru', 0.8);
  }
  // las manos y los huesos del Rey son cosas de la sala que se rompen como un jarrón; salen de la lista que viaja con él
  let vuelan = [];
  // las murallas del Torreón también se rompen como un jarrón. Salen del plano que viaja con él; i = 10000 + casilla
  const bloqueVivo = (o) => o.tipo === 'bloque' && o.hp > 0, bloqueAlto = (o) => clamp((clock - o.t0 - TORRE.aviso) / 190, 0, 1) * (o.fin ? clamp(1 - (clock - o.fin) / TORRE.baja, 0, 1) : 1);
  const bloqueFirme = (o) => (o.tipo === 'lapida' ? o.hp > 0 && clock >= o.t0 + 160 : bloqueVivo(o) && !o.fin && clock >= o.t0 + TORRE.aviso), bloques = () => (jefe?.obra || jefe?.lap ? jarrones.filter(bloqueFirme) : []);
  const alto = (o) => o.tipo === 'bloque' || o.tipo === 'lapida', cajaDe = (o) => (o.tipo === 'lapida' ? [o.x - 10, o.y - 12, 20, 13] : [o.x - 8, o.y - 14, 16, 16]); // lo que tapa el paso y los tiros, de los dos lados
  function caerBloque(o, chupa) { // chupa: se lo traga el portón
    o.hp = 0; if (jefe?.obra) botar(jefe, o.c); esquirlas(o.x, o.y - 14, 5, 1); vfx('aterriza', o.x, o.y, 0.45); son('jroca', 0.35, 1.1 + Math.random() * 0.3);
    if (chupa) for (let i = 0; i < 3; i++) vuelan.push({x: o.x - 4 + i * 4, y: o.y - 8, t0: clock + i * 50, n: i, spr: 'ladrillo'});
  }
  const cercaDe = (x, y, r) => bloques().filter((o) => Math.hypot(clamp(x, o.x - 8, o.x + 8) - x, clamp(y, o.y - 14, o.y + 2) - y) < r);
  function murallas() {
    const j = jefe, O = j.obra; vuelan = vuelan.filter((v) => clock - v.t0 < 620);
    if (j._obra !== O.v) { j._obra = O.v; const van = j.muerto ? new Set() : celdasDe(O.p); jarrones = jarrones.filter((o) => o.tipo !== 'bloque' || o.hp > 0); const hay = new Set();
      for (const o of jarrones) if (o.tipo === 'bloque' && !o.fin) { if (van.has(o.c)) hay.add(o.c); else o.fin = salidaDe(O, o.c); }
      for (const c of van) if (!hay.has(c)) { const [x, y] = lugar(c); jarrones.push({x: x + 8, y: y + 14, i: 10000 + c, c, tipo: 'bloque', hp: TORRE.hp, brillo: 0, t0: salidaDe(O, c)}); } }
    const rotos = new Set(O.rotos);
    for (const o of jarrones) { if (o.tipo !== 'bloque' || o.hp <= 0) continue;
      if (j.muerto && !o.fin) o.fin = clock + Math.hypot(o.x - j.x, o.y - j.y) * 3;
      if (o.fin && clock > o.fin + TORRE.baja) { o.hp = 0; o.fuera = 1; continue; }
      if (!o.fin && rotos.has(o.c)) { caerBloque(o); continue; }
      if (!o.subio && clock >= o.t0 + TORRE.aviso) { o.subio = 1; brillo('humo', o.x, o.y, 0.35, {ms: 26}); if (!o.fin && Math.abs(YO.x - o.x) < 11 && YO.y > o.y - 16 && YO.y < o.y + 4) herirme(0.5, o); } } // subió justo debajo de ti
    for (const d of j.desfiles || []) if (!j.muerto && pegaDesfile(d, clock, YO.x, YO.y) && dist(j, YO) > j.r + 12 && herirme(1, d.eje === 'x' ? {x: YO.x - d.dir * 20, y: YO.y} : {x: YO.x, y: YO.y - 20})) temblor = Math.max(temblor, 4);
  }
  const FILA_BLOQUE = (o) => o.hp < TORRE.hp ? (o.hp > 1 ? 1 : 2) : (o.c * 7 + Math.floor(o.c / 20) * 5) % 9 === 4 ? 3 : 0;
  function dibujarMurallas(cosas) {
    const im = A.cosas?.muralla, j = jefe, vivos = jarrones.filter(bloqueVivo), alza = new Map(vivos.map((o) => [o.c, bloqueAlto(o)]));
    for (const o of vivos) { const k = alza.get(o.c), q = (clock - o.t0) / TORRE.aviso, x = o.x - 8, y = o.y - 14; if (q < 0) continue;
      if (k <= 0) { if (!o.fin) cosas.push({y: -1e9, d: () => avisoBloque(ctx, x, y, q, clock)}); continue; }
      const v = (c) => (alza.get(c) || 0) >= k - 0.01, cx = o.c % 20, m = (v(o.c - 20) ? 1 : 0) + (cx < 19 && v(o.c + 1) ? 2 : 0) + (v(o.c + 20) ? 4 : 0) + (cx && v(o.c - 1) ? 8 : 0), sh = o.golpe && clock - o.golpe < 160 ? Math.round(Math.sin((clock - o.golpe) / 20) * 1.5) : 0;
      cosas.push({y: o.y, d: () => { const tapa = Math.abs(yo.x - o.x) < 13 && yo.y < o.y - 8 && o.y - yo.y < 30; if (tapa) ctx.globalAlpha = 0.72; dibujarBloque(ctx, im, x + sh, y, m, FILA_BLOQUE(o), k); ctx.globalAlpha = 1; }}); }
    for (const d of j.muerto ? [] : j.desfiles || []) { const k = subeDesfile(d, clock); if (clock < d.t0) continue; const l = filaDesfile(d, clock), q = (clock - d.t0) / TORRE.desfile.aviso;
      l.forEach(([x, y], i) => { if (Math.hypot(x + 8 - j.x, y + 8 - j.y) < j.r + 14) return; if (k <= 0) { cosas.push({y: -1e9, d: () => avisoBloque(ctx, x, y, q, clock)}); return; }
        const lado = d.eje === 'x' ? 16 : 0, v = (a) => a && Math.abs(a[0] - x) + Math.abs(a[1] - y) < 17, m = lado ? (v(l[i - 1]) ? 1 : 0) + (v(l[i + 1]) ? 4 : 0) : (v(l[i + 1]) ? 2 : 0) + (v(l[i - 1]) ? 8 : 0), b = Math.round(Math.abs(Math.sin(clock / 110 + i)) * 2);
        cosas.push({y: y + 14, d: () => { dibujarBloque(ctx, im, x, y - (k >= 1 ? b : 0), m, i % 2 ? 3 : 0, k); }}); }); }
  }
  function cosasDelRey() {
    const j = jefe, H = new Set((j.muerto ? [] : j.huesos || []).map((h) => h[0])), junta = j.junta && clock - j.junta < 500;
    if (!j.muerto) for (const m of j.palmas || []) if (m.i > (j._pa || 0)) { j._pa = m.i; jarrones.push({x: m.x, y: m.y, i: 300 + m.i, tipo: 'mano', hp: 1, brillo: 0, m}); }
    if (!j.muerto) for (const [n, x, y] of j.huesos || []) if (n > (j._hu || 0)) { j._hu = n; jarrones.push({x, y, i: 9000 + n, n, tipo: 'hueso', hp: 1, brillo: 0}); }
    if (!j.muerto || clock - j.muerto > 300) for (const o of jarrones) if (o.tipo === 'hueso' && o.hp > 0 && !H.has(o.n) && !j.muerto) { o.hp = 0; if (junta) vuelan.push({x: o.x, y: o.y, t0: clock + (o.n % 5) * 45, n: o.n}); }
    for (const o of jarrones) if (o.tipo === 'mano') {
      if (j.muerto && o.m.fin > clock) o.m = {...o.m, fin: Math.max(clock, o.m.t0 + 1)};
      if (clock > o.m.fin + 380) { o.hp = 0; o.fuera = 1; continue; }
      if (o.hp <= 0 || clock < o.m.t0 || clock > o.m.fin) continue;
      if (agarre && Math.hypot(agarre.e.x - o.x, agarre.e.y - o.y) < 8) o.cierra ??= clock; else if (o.cierra && clock - o.cierra > 1000) o.cierra = null;
      if (clock > o.m.t0 + 350 && !agarre && clock > (o.sig || 0) && Math.hypot(YO.x - o.x, YO.y - o.y) < 11 && herirme(0.5, o, 900, true, 'agarra')) { o.sig = clock + 2200; o.cierra = clock; } // de pie agarra a quien la pise
    }
    if (jarrones.some((o) => o.fuera)) jarrones = jarrones.filter((o) => !o.fuera);
    vuelan = vuelan.filter((v) => clock - v.t0 < 620);
  }
  function mecha(j, h) { // los barriles que trajo el Rey vienen con la mecha prendida: se ven en lo oscuro
    const x = Math.round(j.x), y = Math.round(j.y - h + 1), f = Math.floor((clock + j.x * 7) / 90) % 3, g = ctx.createRadialGradient(x, y, 1, x, y + 6, 20); g.addColorStop(0, 'rgba(255,170,70,.34)'); g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 20, y - 14, 40, 40); ctx.restore();
    ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x - 1, y - 3, 3, 3); ctx.fillStyle = '#fff3b0'; ctx.fillRect(x, y - 2, 1, 1); ctx.fillStyle = '#ffd45c'; ctx.fillRect(x + [-2, 2, 0][f], y - [4, 3, 5][f], 1, 1);
  }
  function reventar(x, y, d) { // Pólvora: el tercer golpe revienta alrededor del blanco
    son('g-explosion', 0.55); temblor = Math.max(temblor, 4); vfx('fuego', x, y - 6, 0.8); brillo('ondaFuego', x, y, 0.45, {crece: 1.3, ms: 16}); brillo('nubeR', x, y - 6, 0.7, {ms: 28});
    for (const e of objetivos()) if (Math.hypot(e.x - x, e.y - y) < 34 + e.r) { llamear(e); dañar(e, d, Math.atan2(e.y - y, e.x - x), 7, false); }
  }
  function esquirlas(x, y, n, piedra) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 55; restos.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, z: 4 + Math.random() * 6, vz: 50 + Math.random() * 60, f: i % 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, t0: clock, hueso: 1, piedra}); } }
  function astillas(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60; restos.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, z: 4 + Math.random() * 4, vz: 50 + Math.random() * 60, f: i % 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, t0: clock}); } }
  function explotar(j, remoto = false) { // barril de pólvora: daña a todos cerca, a ti también, y enciende otros barriles
    if (!remoto) { cocina.chispa(j.x, j.y, 26); sueno.ruido(j.x, j.y, PIJAMA.boom); }
    son('g-explosion'); temblor = Math.max(temblor, 7); stopHasta = performance.now() + 60;
    vfx('fuego', j.x, j.y - 10, 1.3); brillo('nubeR', j.x, j.y - 10, 1.2, {ms: 32}); brillo('brasa', j.x, j.y, 0.9, {ms: 35}); brillo('ondaFuego', j.x, j.y - 2, 0.55, {crece: 1.4, ms: 16}); vfx('aterriza', j.x, j.y, 0.9); astillas(j.x, j.y - 6, 10);
    if (soyHost && maz === 'cripta' && jefe?.mem && Math.hypot(jefe.x - j.x, jefe.y - j.y) < 46 && aturdirRey(jefe, clock)) { son('jqueja', 0.8); vfx('mareo', jefe.x, jefe.y - 40, 0.6); }
    if (!remoto) for (const e of objetivos()) { const d = Math.hypot(e.x - j.x, e.y - j.y); if (d < 40) dañar(e, 4 + F.dano, Math.atan2(e.y - j.y, e.x - j.x), 10, false); }
    if (Math.hypot(yo.x - j.x, yo.y - j.y) < 30) { if (!bend.ceniza) herirme(1, j); else if (bend.ceniza >= 3 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + 0.5); flotar('+½', yo.x, yo.y - 24, '#ff9a3a'); } }
    if (!remoto) for (const o of jarrones) if (o !== j && o.hp > 0 && Math.hypot(o.x - j.x, o.y - j.y) < 44) despues(140, () => { if (o.hp > 0) { if (o.tipo === 'caja') o.hp = 1; romper(o); } });
  }
  // lo que hace el elemento del arma en cada golpe tuyo (y el martillo, que marea)
  let heladoYa = 0; // el arma de hielo lo acaba de congelar: se le avisa al anfitrión
  let chupaT = -1e9; // las armas de sombra y rosa curan a lo más una vez cada 6 s
  function elementoGolpe(e, d, a) {
    const r = Math.random();
    if (F.aturde && !e.jefe && r < 0.35) { e.aturde = clock + F.aturde; vfx('mareo', e.x, e.y - 22 * (e.esc || 1), 0.5, {sigue: e, loop: true, hasta: () => clock < e.aturde && !e.muerto}); }
    const deja = ESTADO.deArma[EL], pega = deja && prende(e, deja, r);
    if (deja === 'quema') { if (pega) prender(e, {n: 4, sig: clock + 450, d: Math.max(0.3, d * 0.17)}); }
    else if (deja === 'vene') { if (pega) emponzonar(e, {n: 6, sig: clock + 600, d: Math.max(0.25, d * 0.13)}); }
    else if (deja === 'hielo') { if (pega && congelar(e)) heladoYa = 1; }
    else if (EL === 'sombra' && r < 0.12 && yo.hp < yo.max && clock > chupaT) { chupaT = clock + 6000; yo.hp = Math.min(yo.max, yo.hp + 0.5); vfx('magia', yo.x, yo.y - 12, 0.4); flotar('+½', yo.x, yo.y - 24, '#c9b6e8'); }
    else if (EL === 'rosa' && r < 0.1 && yo.hp < yo.max && clock > chupaT) { chupaT = clock + 6000; yo.hp = Math.min(yo.max, yo.hp + 0.5); vfx('magia', yo.x, yo.y - 12, 0.4); flotar('+½', yo.x, yo.y - 24, '#ff9ccb'); }
    else if (EL === 'arcano' && r < 0.15) setTimeout(() => { if (!e.muerto) { brillo('chispaA', e.x, e.y - 10, 0.7); dañar(e, d * 0.5, a, 0, false); } }, 260);
    if (EL === 'luz' && e.jefe) d *= 1.25;
    return d;
  }
  const conArteNuevo = (e) => !(ARTE(maz) && e.k === 'k') && !(COCINA && PIEL_COCINA[e.k] && maz !== 'catedral');
  function pintaNuevo(m) { // la hoja teñida va puesta solo mientras se dibuja: no viaja por la red
    if (conGorro(m)) { if (m.sueno && !m.muerto && sueno.dibuja(m)) return; m.hojaCh = sueno.hoja(m.k); dibujarNuevo(ctx, A.nuevos, m, clock, blanco); delete m.hojaCh; return; }
    if (!m.ch || !A.nuevos) { dibujarNuevo(ctx, A.nuevos, m, clock, blanco); return; } m.hojaCh = hojaDe(A.nuevos, m.k, m.ch); dibujarNuevo(ctx, A.nuevos, m, clock, blanco); dibujarPasta(ctx, m, clock, m.hojaCh); delete m.hojaCh;
  }
  let pastasN = 0, pastaD = null; // los de otra pasta que van en esta sala, y su azar (de la semilla: igual para todos)
  function otraPasta(m) {
    if (PR || mapa?.larga || !conArteNuevo(m) || !A.nuevos) return; pastaD ||= azarCri((mapa.seed >>> 0) * 131 + salaId * 53 + 7);
    const p = tocaPasta(m.k, piso, pastaD, pastasN, salaAct()?.tipo === 'elite' && !pastasN); if (p) { pastasN++; hacerDe(m, p); }
  }
  function caePasta(e) { // lo que hace su material al caer, y su premio (uno de cada tres)
    const q = PASTA[e.ch], x = e.x, y = e.y; if (soyHost && q.revienta) { marcas.push({tipo: 'circulo', x, y, r: 26, t0: clock, dur: q.mecha, sinDano: true}); despues(q.mecha, () => { son('g-explosion', 0.6, 1.2); temblor = Math.max(temblor, 3); brillo('nubeR', x, y - 8, 0.8, {ms: 28}); if (Math.hypot(yo.x - x, yo.y - y) < 26) herirme(0.5, {x, y}); for (let i = 0; i < q.revienta; i++) orbe(x, y - 6, (i + 0.5) / q.revienta * Math.PI * 2, 120, {orbe: 'fuego'}); }); }
    if (soyHost && q.parte) { const n0 = ene.length; for (let i = 0; i < q.parte; i++) nacerEn(e.k, x + (i ? 9 : -9), y); for (const m of ene.slice(n0)) { m.hp = m.max = Math.max(1, Math.round(e.max * q.media / PASTA.cera.hp * 10) / 10); m.esc = (e.esc || 1) * 0.72; m.r = Math.max(4, e.r - 1); m.naciendo = clock - 200; m.ch = 'cera'; m.chico = 1; chocar(m, m.r); } son('gescupe', 0.6, 1.3); }
    if (Math.random() < 0.34) { if (yo.hp < yo.max) items.push({k: 'medio', x, y, t0: clock}); else soltarMonedas(x, y - 6, Math.max(2, Math.round(2 * kMon()))); }
  }
  function morir(e) { if (e._cae && !e.muerto) return; e._cae = 1; /* con guion bajo: no viaja al resto del grupo, o allá nadie moriría */ conTurno(e.jefe ? claveJefe(e, maz) : e.k, () => morirYa(e)); } // lo que suelta al caer también es suyo
  function morirYa(e) {
    if (e.pack != null) abatidos.add(`p${salaId}:${e.pack}:${e.mi}`); else if (e.oi != null) abatidos.add(`o${salaId}:${e.oi}`);
    if (!e.jefe) { soltarAlma(e); if (NUEVOS[e.k]) stopHasta = Math.max(stopHasta, performance.now() + 50); else salirVolando(e); if (CLASICOS[e.k] && conArteNuevo(e)) { quedan.push({k: e.k, e, t0: clock + 690}); if (quedan.length > 30) quedan.shift(); } }
    if (e.k === 'T') duendeAtrapado(e);
    if (e.ch && !e.chico) caePasta(e);
    if (e.k === 'm' && soyHost) { babas.push({x: e.x, y: e.y + 1, r: 16, t0: clock, hasta: clock + 4200}); for (let i = 0; i < 6; i++) orbe(e.x, e.y - 6, i / 6 * Math.PI * 2 + 0.3, 90, {orbe: 'veneno', vida: 1600}); son('gescupe', 0.6); }
    if (bend.sed && !e.jefe && 'GdoO'.includes(e.k) && yo.hp > 0 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + bv('sed')); flotar(bv('sed') === 0.5 ? '+½' : bv('sed') === 0.75 ? '+¾' : '+1', yo.x, yo.y - 24, '#ff8a9a'); vfx('magia', yo.x, yo.y - 12, 0.4); }
    if (!e.jefe) muerteBend(e);
    bajaRacha(e); plato.baja(e);
    if (e.otro === 'demonio') { e.muerto = clock; if (e.pe) e.pe = e.pe.map((v) => (v && clock - v > 1300 && clock - v < 5500 ? clock - 5500 : 0)); // el piso vuelve a estar firme
      lento(0.18, 1700); acercar(e.x, e.y - 90, 1.2, 2200); balas = balas.filter((b) => b.mia); marcas = []; babas = []; ondas = []; fase = 'final'; faseT = clock; musica('silencio'); if (run) enviar('demonio', {t: 'calabozoDemonio', id: run}); return; } // su despedida la lleva calabozo-demonio.mjs
    if (e.jefe) { lento(0.2, 1300); acercar(e.x, e.y - 12, 1.25, 1600); if (!e.semi) soltarMonedas(e.x, e.y - 10, Math.round(CAL_MONEDA_JEFE * kMon())); } // el semijefe paga con la sala
    if (NUEVOS[e.k]) { // caen en su lugar y dejan algo en el piso: túnica y campana, vidrios, la pala o los huesos
      e.muerto = clock; bajas++; e.bajo = 0; son({M: 'e-m-muere', V: 'e-v-muere', S: 'e-s-muere', H: 'e-h-muere', D: 'amuere', A: 'amuere', N: 'e-m-muere'}[e.k] || sonMuere(e.k), 0.8); caeBicho(JN, e); if (e.k === 'V') brillo('estrellaAzul', e.x, e.y - 10, 0.7, {ms: 24}); else if (e.k !== 'M') vfx('polvoC', e.x, e.y, 0.5);
      quedan.push({k: e.k, x: e.x, y: e.y, izq: e.izq, ch: e.ch, esc: e.esc, triste: e.triste, cual: e.cual, rev: e.rev, t0: clock + 600}); if (quedan.length > 30) quedan.shift();
      if (Math.random() > 0.86 - bv('fuente')) items.push({k: 'medio', x: e.x, y: e.y, t0: clock}); return;
    }
    if (maz === 'catedral' && !e.otro) { e.muerto = clock; if (!e.jefe) bajas++; morirCatedral(e); return; }
    e.muerto = clock; if (!e.jefe) bajas++; son(e.jefe ? 'jmuere' : e.k === 'g' ? 'jroca' : ENEM[e.k]?.muere || 'zmuere', e.jefe ? 1 : 0.9);
    if (e.jefe && conFicha() && !e.semi) { vfx('aterriza', e.x, e.y, 1.1); brillo('onda', e.x, e.y - 4, 0.8, {crece: 2.2, ms: 16}); for (let i = 0; i < 6; i++) brillo('humo', e.x + Math.cos(i * 1.05) * 20, e.y - 6 + Math.sin(i * 1.05) * 10, 0.7, {ms: 34, tras: 280 + i * 60}); }
    else if (e.jefe) { vfx('vasija', e.x, e.y - 6, 1.3); vfx('aterriza', e.x, e.y, 1.1); const rojo = maz === 'infierno'; brillo(rojo ? 'nubeR' : 'nubeOro', e.x, e.y - 16, 1.8, {ms: 45}); brillo('onda', e.x, e.y - 4, 1, {crece: 2.2, ms: 16}); brillo('humo', e.x, e.y - 6, 2, {ms: 55, tras: 300}); for (let i = 0; i < 5; i++) brillo('estrellaAzul', e.x + Math.cos(i * 1.26) * 26, e.y - 14 + Math.sin(i * 1.26) * 16, 0.8, {ms: 30, tras: 120 + i * 110}); }
    else { brillo(e.k === 'd' ? 'nubeR' : 'humo', e.x, e.y - 4, e.k === 'd' ? 0.8 : 0.6, {ms: 35}); vfx(e.k === 'b' ? 'muereB' : e.k === 'd' ? 'muereD' : 'gG'.includes(e.k) ? 'vasija' : 'muere', e.x, e.y - (e.k === 'g' ? 0 : 8), e.k === 'b' ? 0.4 : e.k === 'd' ? 0.5 : 0.6); }
    if (e.jefe && conFicha() && !e.semi && !e.coloso) { e.cuerpo = null; balas = balas.filter((b) => b.mia); marcas = []; babas = []; for (const m of ene) if (!m.muerto) { m.muerto = clock; vfx('muere', m.x, m.y - 8, 0.6); } }
    if (e.semi) { temblor = 8; if (e.semi === 'golem') nucleo = true; finSemijefe(); return; } // el Gólem deja su núcleo de magma (el premio es del paso 5)
    if (e.jefe) { temblor = 8; fase = 'victoria'; faseT = clock; musica('victoria'); return; }
    const rr = Math.random(); if ('Gdo'.includes(e.k) && rr < 0.15) items.push({k: 'cristal', x: e.x, y: e.y, t0: clock}); else if (rr > 0.86 - bv('fuente')) items.push({k: 'medio', x: e.x, y: e.y, t0: clock});
  }
  function muerteBend(e) {
    if (e.vene && soyHost) { const x = e.x, y = e.y, v = e.vene; let o = null, bd = ESTADO.contagio; for (const q of ene) if (q !== e && !q.muerto && !q.vene && !q.bajo) { const k = Math.hypot(q.x - x, q.y - y); if (k < bd) { bd = k; o = q; } } if (o) emponzonar(o, {n: 4, sig: clock + 500, d: v.d}); }
    if ((bend.escarcha || 0) >= 3 && e.hielo > clock) { brillo('bloqueHielo', e.x, e.y + 2, 1, {ms: 60}); vfx('agua', e.x, e.y - 6, 0.7); son('g-crack', 0.7, 1.5); for (const o of objetivos()) if (o !== e && !o.jefe && Math.hypot(o.x - e.x, o.y - e.y) < 38) { o.aturde = Math.max(o.aturde || 0, clock + 1000); o.hielo = clock + 1000; dañar(o, F.dano * mult * 0.4, Math.atan2(o.y - e.y, o.x - e.x), 4, false); } }
    if (tieneFam('sangre') && Math.random() < 0.12 && yo.hp > 0 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + 0.25); flotar('+¼', yo.x, yo.y - 24, '#ff8a9a'); }
    if (tieneFam('oro') && Math.random() < 0.25) soltarMonedas(e.x, e.y - 6, 1);
  }
  function salirVolando(e) { // la baja sale despedida en la dirección del golpe, rebota y deja su mancha
    const a = e.ultA ?? Math.atan2(e.y - yo.y, e.x - yo.x), k = e.esc > 1.2 ? 0.55 : 1;
    e.vuela = {vx: Math.cos(a) * 150 * k, vy: Math.sin(a) * 90 * k, vz: 95 * k, z: 0.01}; stopHasta = Math.max(stopHasta, performance.now() + 50);
    const c = 'gGcPO'.includes(e.k) ? '#3b3646' : e.k === 'm' ? '#2f4a2a' : e.k === 'k' ? '#2a2220' : '#4a1a24';
    manchas.push({x: e.x + Math.cos(a) * 6, y: e.y + Math.sin(a) * 3, c, s: Math.floor(Math.random() * 1000), r: 6 * (e.esc || 1)}); if (manchas.length > 60) manchas.shift();
  }
  function pasoVuelos(dt) {
    for (const e of ene) { const v = e.vuela; if (!v || !e.muerto || (!v.vz && !v.z)) continue;
      e.x += v.vx * dt; e.y += v.vy * dt; v.vz -= 380 * dt; v.z = Math.max(0, v.z + v.vz * dt);
      if (v.z === 0) { v.vx *= 0.45; v.vy *= 0.45; if (v.vz < -60) { v.vz = -v.vz * 0.3; if (!v.toco) { v.toco = 1; vfx('aterriza', e.x, e.y, 0.35); } } else v.vz = 0; }
      chocar(e, e.r); }
  }
  function dibujarManchas() { // manchas pixeladas que quedan en el suelo de la sala
    for (const m of manchas) { ctx.globalAlpha = 0.75; ctx.fillStyle = m.c; let q = m.s;
      for (let i = 0; i < 16; i++) { q = (q * 1103515245 + 12345) & 0x7fffffff; const dx = (q % 17) / 16 * 2 - 1, dy = ((q >> 5) % 17) / 16 * 2 - 1, w = 1 + (q >> 9) % 3;
        ctx.fillRect(Math.round(m.x + dx * m.r * 1.6), Math.round(m.y + dy * m.r * 0.6), w, i < 3 ? 2 : 1); }
      ctx.fillRect(Math.round(m.x - m.r * 0.6), Math.round(m.y - 1), Math.round(m.r * 1.2), 2); }
    ctx.globalAlpha = 1;
  }
  function romper(j, remoto = false) {
    if (j.tipo === 'bloque' && (j.fin || clock < j.t0 + TORRE.aviso)) return; // todavía no sube, o ya se hunde
    if (!remoto && GR && j.i != null) evento({k: 'jr', p: piso, s: salaId, i: j.i});
    if (j.tipo === 'caja' && j.hp > 1) { j.hp--; j.golpe = clock; son('g-crack', 0.5); astillas(j.x, j.y - 6, 3); return; }
    if (j.tipo === 'lapida') { otros.gusano.rompe(j); return; }
    if (j.tipo === 'bloque') { if (j.hp > 1) { j.hp--; j.golpe = clock; son('g-crack', 0.5, 0.8); esquirlas(j.x, j.y - 14, 2, 1); } else caerBloque(j); return; }
    if (j.tipo === 'mano') { if (clock < j.m.t0) return; if (agarre && Math.hypot(agarre.e.x - j.x, agarre.e.y - j.y) < 8) agarre = null; } // pegarle a la mano que te tiene te suelta
    j.hp = 0;
    if (j.tipo === 'mano' || j.tipo === 'hueso') { son('g-crack', j.tipo === 'mano' ? 0.7 : 0.4, 1.5); esquirlas(j.x, j.y - (j.tipo === 'mano' ? 12 : 2), j.tipo === 'mano' ? 6 : 3); if (j.n && jefe?.huesos) jefe.huesos = jefe.huesos.filter((h) => h[0] !== j.n); return; }
    if (j.tipo === 'barril') { explotar(j, remoto); return; }
    if (j.tipo === 'caja') { son('g-crack'); astillas(j.x, j.y - 6, 9); vfx('aterriza', j.x, j.y, 0.45); }
    else { son('g-crack'); vfx('vasija', j.x, j.y, 0.6); }
    const r = Math.random(); items.push(...(r < 0.02 ? [{k: 'cristal'}] : r < 0.085 ? [{k: 'corazon'}] : r < 0.175 ? [{k: 'medio'}] : []).map((o) => ({...o, x: j.x, y: j.y, t0: clock})));
  }
  // rodando nada te daña (balas, golpes ni suelo), y tampoco en plena animación de un golpe tuyo (yo.amparo, ver AMPARO en
  // plaza-armas.mjs). suelo = true en ondas, círculos, pinchos y charcos: esos te perdonan un poco más después de rodar
  // est: lo que deja el golpe si entra (veneno o lentitud). En el anfitrión, si el blanco es un compañero, se le avisa.
  // de quién es cada golpe, para la pantalla de muerte: lo que nace en el turno de alguien queda firmado con su clave
  let quienVa = null, muerteDe = null, posa = null;
  const conTurno = (quien, f) => { const antes = quienVa, L = () => [balas, marcas, ondas, babas, efc], l0 = L(), n0 = l0.map((l) => l.length); quienVa = quien;
    try { return f(); } finally { L().forEach((l, i) => { for (let j = l === l0[i] ? n0[i] : 0; j < l.length; j++) if (!l[j].mia && !l[j].quien) l[j].quien = quien; }); quienVa = antes; } };
  function herirme(d, de, inv = 750, suelo = false, est = null) {
    if (yo !== YO) return herirAmigo(yo, d, de, suelo, est);
    if (GR && eleccion) return false; // mientras eliges en grupo nadie te pega
    const ok = herirmeYo(d, de, inv, suelo); if (ok && yo.hp <= 0) culparA(culpable({de, est, jefe, turno: quienVa, maz}));
    if (ok && est === 'veneno') envenenar(); else if (ok && est === 'lento') ralentizar(); else if (ok && est === 'agarra' && de) { agarre = {e: de, hasta: clock + 1000}; yo.kx = yo.ky = 0; yo.mov = null; son('e-h-agarra', 0.8); if (salaAct()?.hecha === 'puentes') recuerdo.a = (recuerdo.a || 0) + 1; }
    return ok;
  }
  // esquive perfecto: el tiempo se frena un instante, la especial avanza y tu próximo golpe sale con más fuerza
  function esquivar() {
    esquivoT = clock; filoHasta = clock + ESQUIVE.filo; if (espN < espMax()) espN = Math.min(espMax(), espN + ESQUIVE.carga);
    lento(0.3, 330); fxAdd('esquive', {x: yo.x, y: yo.y - 9, dur: 300}); son('estrella', 0.55, 1.5);
  }
  function herirmeYo(d, de, inv = 750, suelo = false) {
    if (!suelo && yo.hp > 0 && !yo.dios && clock >= yo.inv && esquivePerfecto(clock, yo.rodarT, esquivoT)) esquivar();
    if (yo.hp <= 0 || yo.dios || clock < yo.inv || clock < yo.amparo || clock - yo.rodarT < Math.max(suelo ? 300 : RODAR_MS, bv('fantasma'))) return false; // Fantasma alarga lo que dura el dash
    if (!suelo && !imparable(de) && man.para(de)) return false; // la espada en guardia lo devuelve
    d = Math.max(0.5, Math.min(topeGolpe(piso), d + (jefe ? Math.max(0, ESC.dano) : ESC.dano))); // la cripta pega medio corazón y más hondo se pega más (el jefe no se ablanda); ningún golpe pasa de 3 corazones
    d += plato.golpe();
    if (bend.coraza && d > 0.5) d = Math.max(0.5, d - bv('coraza'));
    if (yo.piedra) { yo.piedra = false; quietoT = clock; yo.inv = clock + 650; temblor = 3; son('g-crack', 0.8, 0.7); astillas(yo.x, yo.y - 10, 6); flotar('¡Piedra!', yo.x, yo.y - 26, '#d8d4ea'); return true; } // Estatua
    yo.heridoT = clock; espinas(de);
    if (yo.hueso > 0) { // Escudo de hueso: un bloqueo por sala
      yo.hueso--; yo.inv = clock + 650; temblor = 3; son('g-crack', 0.7); son('g-desvio', 0.6); brillo('estrellaOro', yo.x, yo.y - 10, 0.7, {ms: 20}); flotar('¡Hueso!', yo.x, yo.y - 26, '#f2ead8');
      if ((bend.hueso || 0) >= 3) for (const e of objetivos()) if (!e.jefe && Math.hypot(e.x - yo.x, e.y - yo.y) < 40) { e.aturde = Math.max(e.aturde || 0, clock + 900); vfx('mareo', e.x, e.y - 22 * (e.esc || 1), 0.5, {sigue: e, loop: true, hasta: () => clock < e.aturde && !e.muerto}); }
      return true;
    }
    if (yo.esc > 0) { yo.esc--; yo.escRompe = clock; brillo('estrellaAzul', yo.x, yo.y - 10, 0.8, {ms: 20}); yo.inv = clock + 600; temblor = 2; son('g-desvio', 0.8); vfx('agua', yo.x, yo.y - 8, 0.4); return true; }
    if (yo.escudo) { yo.escudo = false; yo.inv = clock + 700; son('g-desvio'); vfx('agua', yo.x, yo.y, 0.4); flotar('¡Bloqueo!', yo.x, yo.y - 26, '#6fc3ff'); return true; }
    if (yo.arm > 0) { yo.arm--; yo.inv = clock + inv; temblor = 3; son('g-desvio', 0.7); vfx('golpe', yo.x, yo.y - 12, 0.5); flotar('−1', yo.x, yo.y - 26, '#ffd84a'); return true; }
    if (yo.cristal > 0) { yo.cristal--; yo.rompe = clock; yo.inv = clock + inv; temblor = 3; son('g-crack'); vfx('agua', yo.x, yo.y - 6, 0.4); flotar('¡Crac!', yo.x, yo.y - 26, '#bfe3ff'); return true; } // el corazón de cristal se rompe entero
    if (bend.alcancia && oro >= 10 && clock - alcanciaT > bv('alcancia') * 1000) { alcanciaT = clock; oro -= 10; oroPop = clock; yo.inv = clock + inv; temblor = 3; Audio.play('moneda', {vol: 0.6}); for (let i = 0; i < 6; i++) brillo('estrellaOro', yo.x + Math.cos(i) * 10, yo.y - 12 + Math.sin(i) * 6, 0.45, {ms: 20, tras: i * 30}); flotar('−10 monedas', yo.x, yo.y - 26, '#6fc3ff'); return true; } // Alcancía
    if (racha.n >= 3) flotar('racha perdida', yo.x, yo.y - 34, '#8f98b5'); racha.n = 0;
    if (bend.rencor) { rencorN = Math.min(3, rencorN + 1); brillo('chispaR', yo.x, yo.y - 12, 0.5, {ms: 20}); }
    if (bend.costra && Math.random() < bv('costra')) items.push({k: 'medio', x: clamp(yo.x + (Math.random() < 0.5 ? -22 : 22), X0 + 8, X1 - 8), y: clamp(yo.y + 8, Y0 + 8, Y1), t0: clock + 300});
    yo.hp = Math.max(0, Math.round((yo.hp - d) * 4) / 4); yo.inv = clock + inv; temblor = 5; son('dolor', 0.8); vfx('dolor', yo.x, yo.y - 12, 0.7);
    if (de) { const a = Math.atan2(yo.y - de.y, yo.x - de.x); yo.kx = Math.cos(a) * 45; yo.ky = Math.sin(a) * 45; }
    plato.herido(); if (yo.hp <= 0 && plato.levanta()) return true;
    if (yo.hp <= 0 && bend.segunda && !segundaYa) { // Segunda vida: te levantas una vez
      segundaYa = true; yo.hp = Math.min(yo.max, bv('segunda')); yo.inv = clock + 2200; lento(0.25, 900); temblor = 8; son('fanfarria'); Audio.play('legendario');
      flotar('¡De pie!', yo.x, yo.y - 34, '#ffd0d8', true); brillo('ondaOro', yo.x, yo.y - 8, 1.1, {crece: 2.4, ms: 16}); for (let i = 0; i < 10; i++) brillo('lunaRosa', yo.x + Math.cos(i * 0.63) * 24, yo.y - 10 + Math.sin(i * 0.63) * 16, 0.6, {ms: 30, tras: i * 40});
      for (const e of objetivos()) if (!e.jefe && Math.hypot(e.x - yo.x, e.y - yo.y) < 60) { e.kx = (e.x - yo.x) * 6; e.ky = (e.y - yo.y) * 6; e.aturde = Math.max(e.aturde || 0, clock + 900); }
      return true;
    }
    if (yo.hp <= 0 && GU) { caerGuarida(); return true; } // la Guarida larga sin grupo: caes y vuelves a la última fogata
    if (yo.hp <= 0) { yo.muerto = clock; Audio.play('ko'); if (GR && amigosVivos().length) { yo.caido = clock; yo.revive = 0; decir('¡Caíste!', 1600); } else { fase = 'derrota'; faseT = clock; musica('derrota'); } }
    return true;
  }
  // la Guarida larga sin grupo: al quedarte sin vida caes; a la cuarta caída se acaba la vuelta (paga los tramos, como morir)
  function caerGuarida() {
    if (fase === 'caida' || fase === 'derrota') return; // dos golpes en el mismo instante, o uno durante el fundido, son una sola caída
    yo.muerto = clock; Audio.play('ko'); temblor = 6; const r = trasCaida(caidasN);
    if (r.fin) { fase = 'derrota'; faseT = clock; musica('derrota'); return; }
    caidasN = r.caidas; enviar('caida', {t: 'calabozoCaida', id: run, n: caidasN, gu: 1}); fase = 'caida'; faseT = clock;
  }
  // de vuelta junto a la fogata del piso con la vida llena, tus armas y tus bendiciones. Los muertos siguen muertos; los
  // grupos que despertaste vuelven a su lugar dormidos y sanos, y un semijefe recupera toda su vida (la pieza se arma de nuevo)
  function volverAFogata() {
    yo.hp = yo.max; yo.muerto = 0; yo.inv = clock + 1500; yo.kx = yo.ky = 0; est.veneno = est.quema = est.lento = 0; jefe = null;
    cambio = {t0: clock, id: mapa.inicio, por: null, hecho: false};
  }
  const abatidosEn = (id) => { let n = 0; for (const k of abatidos) if (k.startsWith(`p${id}:`) || k.startsWith(`o${id}:`)) n++; return n; };
  // la fogata se enciende la primera vez que pasas a su lado en el piso: llena la vida (volver a ella no cura otra vez)
  function prenderFogata([x, y]) {
    fogataPrendida = true; fogataT = clock; yo.hp = yo.max; son('estrella');
    for (let i = 0; i < 6; i++) brillo('estrellaOro', x + Math.cos(i * 1.05) * 13, y - 16 + Math.sin(i * 1.05) * 7, 0.5, {ms: 26, tras: i * 45});
  }
  function mover() {
    let mx = 0, my = 0;
    if (keys.has('a') || keys.has('arrowleft')) mx--; if (keys.has('d') || keys.has('arrowright')) mx++;
    if (keys.has('w') || keys.has('arrowup')) my--; if (keys.has('s') || keys.has('arrowdown')) my++;
    if (joy) { const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy); if (d > 8) { const m = Math.min(1, d / 46); mx = dx / d * m; my = dy / d * m; } }
    return [mx, my];
  }
  function chocar(o, r, porAire) { // muros y pilares; por el aire, los hoyos no estorban
    o.x = clamp(o.x, X0, X1); o.y = clamp(o.y, Y0, Y1);
    for (const [px, py] of PILARES) { const dx = o.x - px, dy = o.y - (py - 3), d = Math.hypot(dx, dy), m = r + 7; if (d < m && d > 0) { o.x = px + dx / d * m; o.y = py - 3 + dy / d * m; } }
    const fg = salaAct()?.fogata; if (fg) { const dx = o.x - fg[0], dy = o.y - fg[1], d = Math.hypot(dx, dy), m = r + 14; if (d < m && d > 0) { o.x = fg[0] + dx / d * m; o.y = fg[1] + dy / d * m; } } // la fogata de la Guarida larga
    { const it = salaAct()?.interruptor; if (it) { const dx = o.x - it[0], dy = o.y - it[1], d = Math.hypot(dx, dy), m = r + 10; if (d < m && d > 0) { o.x = it[0] + dx / d * m; o.y = it[1] + dy / d * m; } } } // el interruptor del Taller estorba
    if (!porAire) for (const q of hoyosAct()) empujar(o, q, r);
    for (const q of murosAct()) empujar(o, q, r);
    for (const q of barrotes()) empujar(o, q, r);
    for (const q of deco) empujar(o, q.caja, r);
    if (o !== jefe) for (const b of bloques()) empujar(o, cajaDe(b), r);
    if (salaAct()?.coloso) empujar(o, [CX - 175, 20, 350, 220], r); // el cuerpo del Coloso es el muro del fondo
    if (o.k && ENEM[o.k] && salaAct()?.lava) { const sa = salaAct(); for (let k = 0; k < 2; k++) for (const q0 of sa.lava) { const q = lavaR(q0); if (enRect([o.x, o.y], q) && !(sa.puentes || []).some((b) => enRect([o.x, o.y], b, 2))) empujar(o, q, 0); } } // los monstruos no pisan la lava (sí los puentes)
    if (salaAct()?.hoyo) { const ax = HOYO.rx + r, ay = HOYO.ry + r, dx = (o.x - HOYO.x) / ax, dy = (o.y - HOYO.y) / ay, d = Math.hypot(dx, dy); if (d < 1) { const k = d > 0.01 ? d : 1, ux = d > 0.01 ? dx : 0, uy = d > 0.01 ? dy : 1; o.x = HOYO.x + ux / k * ax; o.y = HOYO.y + uy / k * ay; } }
  }
  // ---------- forma de la sala y trampas (hoyos, muretes, pinchos, troneras y piso que se rompe) ----------
  function hoyosAct() { const sa = salaAct(); if (!sa || (!sa.hoyos && !trampas.rotas.size)) return []; const out = sa.hoyos ? [...sa.hoyos] : []; for (const q of sa.levadizos || []) if (cerrado(q)) out.push(q); for (const k of trampas.rotas) { const [x, y] = k.split(',').map(Number); out.push([x, y, 16, 16]); } return out; }
  const murosAct = () => rejas > 0.5 ? salaAct()?.muros || [] : [];
  function empujar(o, [x, y, w, h], r) { // saca del rectángulo por el lado más cercano (los pies pueden pisar un poco el borde de arriba)
    const x0 = x - r, x1 = x + w + r, y0 = y - 2, y1 = y + h + Math.min(r, 6);
    if (o.x <= x0 || o.x >= x1 || o.y <= y0 || o.y >= y1) return;
    const d = [o.x - x0, x1 - o.x, o.y - y0, y1 - o.y], m = Math.min(...d);
    if (m === d[0]) o.x = x0; else if (m === d[1]) o.x = x1; else if (m === d[2]) o.y = y0; else o.y = y1;
  }
  const PINCHO = 2600;
  function pincho(g) { // 0 abajo · aviso: asoman las puntas · sube · arriba (pega) · baja
    const t = (clock + g * PINCHO / 2) % PINCHO;
    if (t < 1150) return {f: 0, fila: 272};
    if (t < 1500) return {f: t < 1325 ? 1 : 2, fila: 272};
    if (t < 1780) return {f: Math.min(7, 3 + Math.floor((t - 1500) / 70)), fila: 272, pega: t > 1640};
    if (t < 2360) return {f: 7, fila: 272, pega: true};
    return {f: Math.min(7, Math.floor((t - 2360) / 30)), fila: 256};
  }
  // ---------- fracturas de la grieta: telarañas del Templo Zafiro y rocas de lava del Páramo Bermellón ----------
  let caidas = [], lluviaT = 0;
  function pasoFractura() {
    const sa = salaAct(); if (maz !== 'grieta' || !sa || yo.hp <= 0) return;
    if (sa.telas?.some(([x, y]) => Math.abs(yo.x - x) < 16 && Math.abs(yo.y - y) < 14)) ralentizar(250);
    if (sa.lluvia && fase === 'olas' && clock > lluviaT) { // cae cerca de ti: la sombra avisa y crece
      lluviaT = clock + 1400 + Math.random() * 900; const a = Math.random() * 7, d = Math.random() * 46;
      caidas.push({x: clamp(yo.x + Math.cos(a) * d, X0 + 10, X1 - 10), y: clamp(yo.y + Math.sin(a) * d * 0.7, Y0 + 12, Y1 - 6), t0: clock, g: Math.random() < 0.3});
    }
    caerRocas();
  }
  function caerRocas() { // las rocas que ya bajaron pegan (a ti y a los monstruos) y dejan su cráter
    for (const c of caidas) if (!c.cayo && clock - c.t0 >= CAIDA) {
      c.cayo = clock; temblor = Math.max(temblor, 2); son('g-explosion', 0.35); vfx('aterriza', c.x, c.y, c.g ? 0.6 : 0.45); brillo('nubeR', c.x, c.y - 6, c.g ? 0.9 : 0.7, {ms: 30});
      if (Math.hypot(yo.x - c.x, (yo.y - c.y) * 1.3) < (c.g ? 18 : 14)) herirme(0.5, c, 750, true, 't:roca');
      for (const e of ene) if (!e.muerto && !e.naciendo && Math.hypot(e.x - c.x, e.y - c.y) < (c.g ? 18 : 14)) dañar(e, 3, -Math.PI / 2, 0, false); // a ellos también les cae
    }
    caidas = caidas.filter((c) => !c.cayo || clock - c.cayo < 300);
  }
  const CAIDA = 1000;
  function dibujarCaida(c) { // sombra que crece, la roca que baja y el polvo cuando pega
    const k = Math.min(1, (clock - c.t0) / CAIDA), [qx, qy, qw, qh] = EFECTOS[c.g ? 'rocaG' : 'roca'];
    if (!c.cayo) { ctx.fillStyle = `rgba(20,8,12,${(0.15 + 0.35 * k).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(c.x, c.y, 4 + (qw / 2) * k, 2 + (qw / 5) * k, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(255,90,60,${(0.3 + 0.3 * Math.sin(clock / 60)).toFixed(2)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(c.x, c.y, qw / 2 + 2, qw / 5 + 1, 0, 0, 7); ctx.stroke(); }
    if (!A.gef) return;
    const caer = c.cayo ? 0 : Math.max(0, (k - 0.55) / 0.45), alto = c.cayo ? 0 : Math.round((1 - caer) * 150);
    if (!c.cayo && caer <= 0) return;
    ctx.save(); if (c.cayo) ctx.globalAlpha = Math.max(0, 1 - (clock - c.cayo) / 300);
    ctx.drawImage(A.gef, qx, qy, qw, qh, Math.round(c.x - qw / 2), Math.round(c.y - qh + 3 - alto), qw, qh); ctx.restore();
  }
  function dibujarBomba(m) { // las bombitas de CrossCode: el kamikaze del Páramo
    if (m.muerto) return; const [qx, qy, qw, qh] = EFECTOS.bomba, f = Math.floor((clock + m.fase) / 140) % 2;
    ctx.save(); if (m.naciendo) ctx.globalAlpha = Math.min(1, (clock - m.naciendo) / 450);
    if (m.st === 'prepara' && Math.floor(clock / 60) % 2) ctx.filter = 'brightness(2)';
    ctx.translate(Math.round(m.x), Math.round(m.y - qh + 2)); if (m.izq) ctx.scale(-1, 1);
    ctx.drawImage(A.gef, qx + f * qw, qy, qw, qh, -(qw >> 1), 0, qw, qh); ctx.restore();
  }
  // ---------- la Guarida de las Linternas: bola de concha, cristal de hielo y linterna viva ----------
  let hielos = [];
  const pzG = (n) => PZG.guarida[n][0];
  function iaBola(m, dt, d, a) { // rueda sin frenar y rebota en muros y pilares; cuatro rebotes y se marea un rato
    m.mueve = true;
    if (m.mareo > clock) { chocar(m, m.r); return; }
    if (!m.vx && !m.vy) { const g = a + (Math.random() - 0.5) * 0.5; m.vx = Math.cos(g) * ENEM.q.vel; m.vy = Math.sin(g) * ENEM.q.vel; m.rebotes = 0; son('bembiste', 0.5); }
    m.x += m.vx * dt; m.y += m.vy * dt;
    const x0 = m.x, y0 = m.y; chocar(m, m.r); const nx = m.x - x0, ny = m.y - y0, nd = Math.hypot(nx, ny);
    if (nd > 0.01) { const ux = nx / nd, uy = ny / nd, pv = m.vx * ux + m.vy * uy; if (pv < 0) { m.vx -= 2 * pv * ux; m.vy -= 2 * pv * uy; m.rebotes++; temblor = Math.max(temblor, 1); son('jchoque', 0.3); brillo('humo', m.x - ux * m.r, m.y - uy * m.r, 0.35, {ms: 30});
      if (m.rebotes >= 4) { m.mareo = clock + 1000; m.vx = m.vy = 0; flotar('@_@', m.x, m.y - 26, '#ffe07a'); } } }
    if (d < m.r + 7 && clock > (m.golpeT || 0)) { m.golpeT = clock + 650; herirme(ENEM.q.dano, m); }
    m.izq = m.vx < 0;
  }
  function iaCristal(m, dt, d, a) { // no se mueve: brilla, marca una hilera hacia ti y el hielo brota punta por punta
    m.mueve = false; m.izq = yo.x < m.x; hielos = hielos.filter((h) => clock - h.t0 < 900);
    if (!m.st2 && clock > m.tiro) { m.st2 = clock; m.tiro = clock + 2700 + Math.random() * 1100; m.apuntaA = a; son('g-hechizo', 0.45); brillo('humoAzul', m.x, m.y - 26, 0.5, {ms: 30});
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i < 6; i++) { const p = {x: clamp(m.x + ca * (20 + 22 * i), X0 + 6, X1 - 6), y: clamp(m.y + sa * (20 + 22 * i), Y0 + 8, Y1 - 4)}, ms = 650 + i * 95;
        marcas.push({tipo: 'circulo', x: p.x, y: p.y, r: 11, t0: clock, dur: ms, sinDano: true});
        despues(ms, () => { if (m.muerto) return; hielos.push({...p, t0: clock}); if (i % 2 === 0) son('g-crack', 0.35); if (Math.hypot(yo.x - p.x, (yo.y - p.y) * 1.2) < 13) herirme(ENEM.h.dano, p, 750, true, 'lento'); }); }
    }
    if (m.st2 && clock - m.st2 > 650) m.st2 = 0;
  }
  // escarabajo lunar: corre como bicho, se entierra y sale a tu lado (el suelo avisa antes); de pie con dos hoces
  // prepara, corta girando y embiste (la embestida es la de siempre, el estado 'dash' de iaEnemigo)
  function iaEscarabajo(m, dt, d, a) {
    const D = ENEM.E, e = clock - m.t, pasa = (st) => { m.st = st; m.t = clock; };
    const mira = (g) => { const c = Math.cos(g), s = Math.sin(g); if (Math.abs(c) > 0.15) m.izq = c < 0; m.dir = m.st === 'bicho' ? (s < -0.38 ? 0 : s > 0.38 ? 2 : 1) : (s < -0.55 ? 0 : s > 0.55 ? 2 : 1); };
    m.mueve = false;
    if (m.st === 'anda') { pasa('bicho'); m.cava ??= clock + 400; } // recién nacido o recién despierto en su grupo
    if (m.st === 'bicho') {
      mira(a); m.x += Math.cos(a) * 70 * dt; m.y += Math.sin(a) * 70 * dt; m.mueve = true;
      if (d > 120 && clock > m.cava) { pasa('entierra'); son('g-crack', 0.5); brillo('humo', m.x, m.y - 4, 0.6, {ms: 30}); }
      else if (d < 70) { pasa('levanta'); m.lev0 = 0; m.atras = false; }
    } else if (m.st === 'entierra') { if (e > ESC_MS.entierra) { pasa('bajo'); m.bajo = 1; } }
    else if (m.st === 'bajo') { // bajo tierra va hacia ti, sin que se le pueda pegar ni apuntar
      if (d > 20) { m.x += Math.cos(a) * 140 * dt; m.y += Math.sin(a) * 140 * dt; }
      if (e > ESC_MS.bajo || d <= 20) { pasa('aviso'); m.sale = {x: yo.x, y: yo.y}; son('g-crack', 0.3, 0.7); brillo('humo', yo.x, yo.y - 2, 0.35, {ms: 40}); }
    } else if (m.st === 'aviso') {
      if (e > ESC_MS.aviso * 0.55) temblor = Math.max(temblor, 1); // al final del aviso el suelo retumba
      if (e > ESC_MS.aviso) {
        pasa('sale'); m.x = m.sale.x; m.y = m.sale.y; m.bajo = 0; m.cava = clock + 5000; mira(a);
        son('g-crack', 0.8); temblor = Math.max(temblor, 3); brillo('humo', m.x, m.y - 4, 0.9, {ms: 30}); vfx('aterriza', m.x, m.y, 0.6);
        if (dist(m, yo) < 16) herirme(D.dano, m);
      }
    } else if (m.st === 'sale') { if (e > ESC_MS.sale) { pasa('levanta'); m.lev0 = 5; m.atras = false; } } // ya salió cortando: solo termina de pararse
    else if (m.st === 'levanta') { mira(a); if (e > ESC_MS.levanta) pasa(m.atras ? 'bicho' : 'depie'); }
    else if (m.st === 'depie') {
      mira(a);
      if (d > 16) { m.x += Math.cos(a) * D.vel * dt; m.y += Math.sin(a) * D.vel * dt; m.mueve = true; }
      if (d < 36 && clock > (m.giroT || 0)) { pasa('prepara'); m.ataque = 'giro'; }
      else if (d > 60 && d < 110 && clock > (m.carga || 0)) { pasa('prepara'); m.ataque = 'carga'; m.apuntaA = a; m.carga = clock + 4000; son('bchillido', 0.5); }
      else if (d > 140) { pasa('levanta'); m.atras = true; } // te alejaste: se agacha y vuelve a correr como bicho
    } else if (m.st === 'prepara') {
      if (m.ataque === 'giro') { mira(a); if (e > ESC_MS.prepara) { pasa('giro'); m.pego = 0; son('g-desvio', 0.8); vfx('giro', m.x, m.y - 6, 0.5); } }
      else if (e > ESC_MS.carga) { pasa('dash'); m.pego = 0; son('bembiste', 0.9); }
    } else if (m.st === 'giro') {
      if (!m.pego && d < 28) { m.pego = 1; herirme(D.dano, m); }
      if (e > ESC_MS.giro) { pasa('depie'); m.giroT = clock + 1500; }
    }
    m.esc = m.st === 'bicho' || m.st === 'entierra' || m.st === 'bajo' || m.st === 'aviso' ? 1.3 : 2; // de pie mide unos 50 px: la barra va sobre la cabeza y los golpes, al cuerpo
    chocar(m, m.r);
  }
  // espíritu de fuego: prendido flota a 70–130 px y dispara (F una bola apuntada cada 1,8 s; C tres llamas frías en abanico cada 2,4 s);
  // al bajar del 40% se apaga: forma oscura que rueda hacia ti, se agacha (aviso) y embiste; a los 5 s sin morir se vuelve a prender con 60%
  function iaEspiritu(m, dt, d, a) {
    const D = ENEM[m.k], e = clock - m.t, pasa = (st) => { m.st = st; m.t = clock; };
    m.mueve = false; if (Math.abs(Math.cos(a)) > 0.15 && m.st !== 'embiste') m.izq = Math.cos(a) < 0;
    if (m.st === 'anda') { pasa('prendido'); m.tiro = clock + 900 + Math.random() * 600; }
    const apagada = m.st === 'apagado' || m.st === 'aviso' || m.st === 'embiste';
    if (!apagada && m.st !== 'prende' && m.hp <= APAGA * m.max) { pasa('apagado'); m.apagoT = clock; m.carga = clock + 600; son('g-crack', 0.4, 1.4); brillo('humo', m.x, m.y - 14, 0.8, {ms: 30}); return; }
    if (apagada && clock - m.apagoT > VUELVE && m.hp > 0) { // se vuelve a prender
      pasa('prende'); m.hp = Math.max(m.hp, Math.round(0.6 * m.max * 10) / 10); m.tiro = clock + 1200; son('g-hechizo', 0.7); temblor = Math.max(temblor, 2);
      brillo(D.frio ? 'ondaMorada' : 'ondaFuego', m.x, m.y - 14, 0.7, {crece: 1.6, ms: 14}); return;
    }
    if (m.st === 'prende') { if (e > ESP_MS.prende) pasa('prendido'); return; }
    if (m.st === 'prendido') {
      const quiere = d < 70 ? -1 : d > 130 ? 1 : 0.3 * Math.sin(clock / 600 + m.fase);
      m.x += Math.cos(a) * D.vel * quiere * dt; m.y += Math.sin(a) * D.vel * quiere * dt; m.mueve = quiere !== 0;
      if (clock > m.tiro) {
        m.tiro = clock + (D.frio ? 2400 : 1800); m.tiroT = clock; const x0 = m.x, y0 = m.y - 20;
        if (D.frio) { for (let i = -1; i <= 1; i++) orbe(x0, y0, a + i * 0.3, 105, {orbe: 'alma', frio: true}); son('g-hechizo', 0.6, 1.3); }
        else { orbe(x0, y0, a, 150, {orbe: 'fuego', noQuema: true}); son('gescupe', 0.6); }
      }
    } else if (m.st === 'apagado') { // rueda hacia ti
      if (d > 30) { m.x += Math.cos(a) * 44 * dt; m.y += Math.sin(a) * 44 * dt; m.mueve = true; }
      if (d < 120 && clock > m.carga) { pasa('aviso'); m.apuntaA = a; son('bchillido', 0.5, 1.3); }
    } else if (m.st === 'aviso') { m.apuntaA = a; if (e > ESP_MS.aviso) { pasa('embiste'); m.pego = 0; son('bembiste', 0.8); } }
    else if (m.st === 'embiste') {
      m.x += Math.cos(m.apuntaA) * 200 * dt; m.y += Math.sin(m.apuntaA) * 200 * dt; m.izq = Math.cos(m.apuntaA) < 0;
      if (!m.pego && d < m.r + 9 && herirme(D.dano, m, 750, true)) m.pego = 1;
      if (e > ESP_MS.embiste) { pasa('apagado'); m.carga = clock + 1400; }
    }
    chocar(m, m.r);
  }
  // turista zanahoria: guarda 90–150 px y cada 2,2–3 s elige: foto (flash que te deja quieto si la miras de frente),
  // lanzar algo en arco a donde estás (marca en el suelo) o el catalejo (línea de aviso y una bala lejana)
  function empiezaTurista(m, st, a = Math.atan2(yo.y - m.y, yo.x - m.x)) {
    m.st = st; m.t = clock; m.izq = Math.cos(a) < 0;
    if (st === 'foto') son('estrella', 0.5, 1.8);
    else if (st === 'lanza') { marcas.push({tipo: 'arco', x: yo.x, y: yo.y, ox: m.x, oy: m.y - 20, r: 10, t0: clock, dur: 800, dano: ENEM.K.dano}); son('aarco', 0.6, 1.3); }
    else if (st === 'mira') { m.apuntaA = a; son('g-hechizo', 0.4, 1.4); }
  }
  function flashTurista(m) {
    son('estrella', 0.9, 2.2); flashT = clock; brillo('sol', m.x + (m.izq ? -12 : 12), m.y - 34, 0.7, {ms: 14});
    if (yo !== YO || yo.hp <= 0 || dist(m, yo) > 120 || clock - yo.rodarT < 380) return; // en grupo el flash no deja quietos a los compañeros
    const hacia = Math.atan2(m.y - yo.y, m.x - yo.x); let dif = Math.abs(hacia - yo.a) % (Math.PI * 2); if (dif > Math.PI) dif = Math.PI * 2 - dif;
    if (dif >= 70 * Math.PI / 180) return;
    yo.quieto = clock + 600; yo.carga = null; apretado = false;
    vfx('mareo', yo.x, yo.y - 26, 0.5, {sigue: yo, loop: true, hasta: () => clock < yo.quieto});
  }
  function iaTurista(m, dt, d, a) {
    const D = ENEM.K, e = clock - m.t;
    m.mueve = false; m.prox ??= clock + 1200 + Math.random() * 800;
    if (m.st === 'foto') { if (e > TUR_MS.foto) { flashTurista(m); m.st = 'flash'; m.t = clock; } }
    else if (m.st === 'flash') { if (e > TUR_MS.flash) { m.st = 'anda'; m.t = clock; } }
    else if (m.st === 'lanza') { if (e > TUR_MS.lanza) { m.st = 'anda'; m.t = clock; } }
    else if (m.st === 'mira') {
      if (e > TUR_MS.mira) { const v = 260, x = m.x + Math.cos(m.apuntaA) * 10, y = m.y - 14; balas.push({x, y, vx: Math.cos(m.apuntaA) * v, vy: Math.sin(m.apuntaA) * v, a: m.apuntaA, dano: 1, mia: false, vida: 3000, t0: clock, r: 3, flecha: true}); son('aflecha', 0.8); m.st = 'tras'; m.t = clock; }
    } else if (m.st === 'tras') { if (e > TUR_MS.tras) { m.st = 'anda'; m.t = clock; } }
    else {
      m.st = 'anda'; if (Math.abs(Math.cos(a)) > 0.15) m.izq = Math.cos(a) < 0;
      const quiere = d < 90 ? -1 : d > 150 ? 1 : 0.25 * Math.sin(clock / 700 + m.fase);
      m.x += Math.cos(a) * D.vel * quiere * dt; m.y += Math.sin(a) * D.vel * quiere * dt; m.mueve = quiere !== 0;
      if (clock > m.prox) {
        m.prox = clock + 2200 + Math.random() * 800;
        const r = Math.random(), st = d <= 120 && r < 0.45 ? 'foto' : r < 0.72 ? 'lanza' : 'mira';
        empiezaTurista(m, st, a);
      }
    }
    chocar(m, m.r);
  }
  function dibujarHielo(h) { // el hielo brota, queda un momento y se deshace
    const e = clock - h.t0, [qx, qy, qw, qh] = pzG('brote'); if (e > 900 || !A.gri?.guarida) return;
    const sube = Math.min(1, e / 110), alto = Math.round(qh * sube);
    ctx.save(); if (e > 650) ctx.globalAlpha = 1 - (e - 650) / 250;
    ctx.drawImage(A.gri.guarida, qx, qy, qw, alto, Math.round(h.x - qw / 2), Math.round(h.y - alto + 3), qw, alto); ctx.restore();
  }
  function dibujarGuarida(m) { // cristal y linterna: piezas sueltas de la hoja, con los pies en (x, y)
    if (!A.gri?.guarida) return;
    const cri = m.k === 'h', [qx, qy, qw, qh] = pzG(cri ? 'cristal' : 'linterna');
    let dy = 0; if (!cri && !m.dormido && m.mueve && !m.st2) dy = -Math.abs(Math.sin((clock + m.fase) / 140)) * 3; // la linterna avanza a saltitos
    if (!m.muerto) sombra(m.x, m.y, cri ? 10 : 6);
    ctx.save();
    if (m.naciendo) ctx.globalAlpha = Math.min(1, (clock - m.naciendo) / 450);
    if (m.muerto) ctx.globalAlpha = Math.max(0, 1 - (clock - m.muerto) / 420);
    if (m.hurt && clock - m.hurt < 90) ctx.filter = 'brightness(2.2)';
    else if (m.st2 && Math.floor(clock / 70) % 2) ctx.filter = 'brightness(1.6)';

    ctx.drawImage(A.gri.guarida, qx, qy, qw, qh, Math.round(m.x - qw / 2), Math.round(m.y - qh + 3 + dy), qw, qh);
    ctx.restore();
    if (!cri && !m.dormido && !m.muerto) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,200,255,${(0.25 + 0.15 * Math.sin(clock / 90 + m.fase)).toFixed(2)})`; ctx.fillRect(Math.round(m.x - 4), Math.round(m.y - 25 + dy), 8, 6); ctx.restore(); } // el farol prendido
  }
  const HIELO_K = 0.55; // sobre el hielo del suelo (Guarida larga) se camina más lento; rodar y los monstruos no
  const enHielo = (o) => (salaAct()?.hielo || []).some((q) => enRect([o.x, o.y], q));
  // el interruptor del Taller: un golpe lo prende para todo el piso (también después de una caída)
  function pegarInterruptor() {
    if (PR) { patio.gong(); return; } // en el patio, el gong
    const it = salaAct()?.interruptor; if (!it || llaves.has(salaId)) return;
    llaves.set(salaId, clock); son('g-desvio'); son('reja', 0.5); temblor = Math.max(temblor, 2);
    for (let i = 0; i < 6; i++) brillo('estrellaOro', it[0] + Math.cos(i * 1.05) * 14, it[1] - 10 + Math.sin(i * 1.05) * 8, 0.5, {ms: 26, tras: i * 40});
  }
  // ---------- las Fraguas: lava, lluvia de rocas, géiseres y el puente que se cae ----------
  const PUENTE_CAE = 350, GEISER = {aviso: 800, fuego: 600};
  function lavaR([x, y, w, h]) { // la lava que toca el muro sigue bajo el muro: no queda una franja pisable por el borde
    const x0 = x <= X0 + 6 ? x - 40 : x, y0 = y <= Y0 + 6 ? y - 40 : y, x1 = x + w >= X1 - 6 ? x + w + 40 : x + w, y1 = y + h >= Y1 - 6 ? y + h + 40 : y + h;
    return [x0, y0, x1 - x0, y1 - y0];
  }
  const enLava = (sa, x, y, m = 0) => (sa.lava || []).some((q) => enRect([x, y], lavaR(q), -m));
  function tramosCae(sa) { const [, , w, h] = sa.cae; return Math.ceil(Math.max(w, h) / 16); }
  function tramoCae(sa, x, y) { const [cx, cy, w, h] = sa.cae; if (!enRect([x, y], sa.cae)) return -1; return Math.floor((w > h ? x - cx : y - cy) / 16); }
  function firmeEn(sa, x, y, m = 3) { // suelo firme: fuera de la lava, o sobre un puente, o sobre un tramo del puente que no se cayó
    if (!enLava(sa, x, y, m)) return true;
    if ((sa.puentes || []).some(([bx, by, bw, bh]) => { const ho = bw > bh, largo = Math.max(2, 2 - m), ancho = 2 + Math.min(0, m), ex = ho ? largo : ancho, ey = ho ? ancho : largo; return x > bx - ex && x < bx + bw + ex && y > by - ey && y < by + bh + ey; })) return true; // con margen, el puente crece a lo largo (la boca) y se angosta a los lados
    if (sa.cae) { const i = tramoCae(sa, x, y); if (i >= 0 && !caeSin.has(i)) return true; if (i < 0 && enRect([x, y], lavaR(sa.cae))) return true; } // pasando la punta del puente: el umbral de la puerta
    return false;
  }
  function geiserEstado(g) { const t = ((clock - g.fase) % g.cada + g.cada) % g.cada; return t < GEISER.aviso ? 'aviso' : t < GEISER.aviso + GEISER.fuego ? 'fuego' : 'quieto'; }
  const geiserFalta = (g) => { const t = ((clock - g.fase) % g.cada + g.cada) % g.cada; return t < GEISER.aviso ? GEISER.aviso - t : 1e9; };
  function pasoFraguas(sa) {
    if (!sa.lava) return;
    // rocas: cada zona suelta una cada 1,4 a 2,2 s, en un punto al azar que no sea lava (la sombra avisa CAIDA ms)
    for (const [i, z] of (sa.rocas || []).entries()) {
      if (!rocasT.has(i)) rocasT.set(i, clock + 600 + Math.random() * 1200);
      if (clock < rocasT.get(i)) continue;
      rocasT.set(i, clock + 1400 + Math.random() * 800);
      for (let k = 0; k < 12; k++) { const x = z[0] + 8 + Math.random() * (z[2] - 16), y = z[1] + 8 + Math.random() * (z[3] - 16); if (enLava(sa, x, y, -8)) continue; caidas.push({x, y, t0: clock, g: Math.random() < 0.25}); break; }
    }
    caerRocas();
    // géiseres: burbujean (aviso) y después una columna de fuego que pega como golpe de suelo
    for (const g of sa.geiseres || []) {
      const st = geiserEstado(g);
      if (st === 'fuego' && g.ult !== Math.floor((clock - g.fase) / g.cada)) { g.ult = Math.floor((clock - g.fase) / g.cada); son('g-hechizo', 0.35, 0.6); brillo('columnaFuego', g.x, g.y + 4, 0.8, {ms: 45}); }
      if (st === 'fuego' && yo.hp > 0 && Math.hypot(yo.x - g.x, (yo.y - g.y) * 1.3) < 14) herirme(1, g, 600, true, 't:geiser');
    }
    if (yo.hp <= 0 || cambio || fase === 'caida' || fase === 'derrota') return;
    // el puente que se cae: al pisarlo, sus tramos caen uno a uno desde la punta por la que entraste
    if (sa.cae) {
      const i = tramoCae(sa, yo.x, yo.y), n = tramosCae(sa);
      if (i >= 0 && !caeT0) { caeT0 = clock; caeDesde = i < n / 2 ? 0 : 1; }
      if (caeT0) { const c = Math.floor((clock - caeT0) / PUENTE_CAE); for (let k = 0; k < Math.min(c, n); k++) caeSin.add(caeDesde ? n - 1 - k : k); }
      if (caeT0 && i < 0 && caeSin.size >= n) { caeT0 = 0; } // ya cruzó: queda caído hasta que salgas de la sala
    }
    // lava: duele y te devuelve al último suelo firme (en el puente que se cae, a su comienzo y con el puente entero)
    if (firmeEn(sa, yo.x, yo.y)) { yo.seguro = {x: yo.x, y: yo.y}; return; }
    const enCae = sa.cae && tramoCae(sa, yo.x, yo.y) >= 0;
    herirme(1, null, 900, false, 't:lava'); son('g-crack', 0.5, 0.7); brillo('nubeR', yo.x, yo.y - 6, 0.7, {ms: 26});
    if (enCae) { const [cx, cy, w, h] = sa.cae, abajo = cy < CY; yo.x = cx + w / 2; yo.y = abajo ? cy + h + 10 : cy - 10; caeSin.clear(); caeT0 = 0; } // al pie del puente, del lado del pasillo, con el puente entero
    else if (yo.seguro) { yo.x = yo.seguro.x; yo.y = yo.seguro.y; }
    yo.kx = yo.ky = 0;
  }
  // bolas de energía: cada carril suelta una cada `cada` ms (se arma CARGA_BOLA ms en la boca y después rueda); te pegan como un golpe de suelo
  const CARGA_BOLA = 300;
  function pasoBolas(sa, dt) {
    for (const [i, L] of (sa.bolas || []).entries()) {
      const n = Math.floor((clock - L.fase) / L.cada), antes = trampas.carril.get(i);
      trampas.carril.set(i, n); if (antes === undefined || n <= antes) continue;
      bolasT.push({x: L.x, y: L.y0, y1: L.y1, v: Math.sign(L.y1 - L.y0) * L.vel, t0: clock});
    }
    for (const b of bolasT) {
      if (clock - b.t0 < CARGA_BOLA) continue;
      b.y += b.v * dt;
      if ((b.v > 0 && b.y >= b.y1) || (b.v < 0 && b.y <= b.y1)) { b.fin = 1; fxAdd('impacto', {x: b.x, y: b.y - 6, dur: 220}); continue; }
      if (yo.hp > 0 && Math.hypot(yo.x - b.x, yo.y - 4 - (b.y - 6)) < BOLA_R + 6 && herirme(1, null, 600, true, 't:bola')) { b.fin = 1; son('g-crack', 0.5); brillo('ondaMorada', b.x, b.y - 6, 0.5, {crece: 1.4, ms: 10}); }
    }
    bolasT = bolasT.filter((b) => !b.fin);
  }
  // teletransporte: quedarse 400 ms sobre la placa lleva a la escondida; la de la escondida trae de vuelta al lado de la otra
  function pasoTele(sa) {
    const pad = sa.tele || sa.vuelta; if (!pad || piloto || cambio || fase === 'caida' || fase === 'derrota' || yo.hp <= 0) { sobreTele = 0; return; }
    if (Math.hypot(yo.x - pad[0], yo.y - pad[1]) > 10) { sobreTele = 0; return; }
    if (!sobreTele) { sobreTele = clock; son('portal', 0.4); }
    if (clock - sobreTele < 400) return;
    sobreTele = 0; son('portal', 0.8); brillo('ondaMorada', pad[0], pad[1] - 6, 0.9, {crece: 1.8, ms: 14});
    if (sa.tele) { const se = mapa.salas.find((x) => x.tipo === 'secreta'), v = se.vuelta; cambio = {t0: clock, id: se.id, por: null, hecho: false, lugar: [v[0], v[1] + 26]}; }
    else { const de = mapa.salas.find((x) => x.tele), g = geoSala(de), [tx, ty] = de.tele; cambio = {t0: clock, id: de.id, por: null, hecho: false, lugar: [tx, ty + (ty < g.CY ? 24 : -24)]}; }
  }
  function sacarDeHoyo(o) { // el piso se cayó debajo: vuelve a la orilla más cercana (entre muchas tablas rotas, empujar solo no alcanza)
    const dentro = () => hoyosAct().some(([x, y, w, h]) => o.x > x + 1 && o.x < x + w - 1 && o.y > y + 1 && o.y < y + h);
    if (!dentro()) return; const c = {x: o.x, y: o.y, k: o.k}; chocar(o, 6); if (!dentro()) return;
    const R = rejillaSala(); let bd = 1e9; for (let j = 0; j < R.h; j++) for (let i = 0; i < R.w; i++) if (R.l[j * R.w + i]) { const x = Math.min(X1, X0 + i * RJ), y = Math.min(Y1, Y0 + j * RJ), d = Math.hypot(x - c.x, y - c.y); if (d < bd) { bd = d; o.x = x; o.y = y; } }
  }
  function trampasPaso(dt = 0) {
    const sa = salaAct(); if (!sa) return;
    pasoBolas(sa, dt); pasoTele(sa); pasoFraguas(sa); // dt en segundos
    if (yo.hp <= 0) return;
    const pies = (o, x, y) => o.x > x + 1 && o.x < x + 15 && o.y > y + 1 && o.y < y + 16;
    for (const [x, y, g] of sa.pinchos || []) {
      const p = pincho(g); if (!p.pega) continue;
      if (pies(yo, x, y) && herirme(1, null, 600, true, 't:pinchos')) { vfx('dolor', yo.x, yo.y - 6, 0.6); son('g-crack', 0.5); }
      const vuelta = Math.floor((clock + g * PINCHO / 2) / PINCHO);
      for (const e of ene) if (!e.muerto && !e.naciendo && e.pincho !== vuelta && pies(e, x, y)) { e.pincho = vuelta; dañar(e, 2, -Math.PI / 2, 0, false); vfx('sangre', e.x, e.y - 6, 0.4); }
    }
    for (const [x, y] of sa.grietas || []) {
      const k = x + ',' + y; if (trampas.rotas.has(k)) continue;
      const t0 = trampas.pisa.get(k);
      if (t0 == null) { if (pies(yo, x, y) && !(sa.podrido && fase === 'libre')) { trampas.pisa.set(k, clock); evento({k: 'pz', p: piso, s: salaId, q: k}); son('g-crack', 0.45); vfx('polvoC', x + 8, y + 12, 0.35); } continue; }
      if (clock - t0 < 650) continue;
      trampas.rotas.add(k); trampas.pisa.delete(k); son('g-crack'); temblor = Math.max(temblor, 3); vfx('vasija', x + 8, y + 8, 0.6); vfx('aterriza', x + 8, y + 12, 0.45); brillo('humo', x + 8, y + 12, 0.5, {ms: 30});
      if (pies(yo, x - 3, y - 3) && herirme(1, null, 600, true, 't:caida')) flotar('¡Cuidado!', yo.x, yo.y - 26, '#ffd84a');
      if (soyHost) for (const e of ene) if (!e.muerto && pies(e, x - 3, y - 3)) { dañar(e, sa.podrido ? 6 : 3, Math.PI / 2, 0, false); sacarDeHoyo(e); }
      sacarDeHoyo(yo);
    }
    const peleando = fase === 'olas' && rejas >= 1 && (sa.tipo !== 'pasillo' || ene.some((e) => !e.muerto && !e.dormido)); // en un pasillo, solo con algún grupo despierto
    for (const [i, x] of (sa.troneras || []).entries()) {
      let sig = trampas.tiro.get(x);
      if (!peleando) { trampas.tiro.set(x, Infinity); continue; }
      if (sig === Infinity) { trampas.tiro.set(x, clock + 1800 + i * 900); continue; }
      if (clock < sig) continue;
      trampas.tiro.set(x, clock + 2600 + Math.random() * 900);
      if (soyHost) balas.push({x: x + 8, y: T + 2, vx: 0, vy: 165, a: Math.PI / 2, dano: 1, mia: false, vida: 2400, t0: clock, r: 3, flecha: true, muro: 1, quien: 't:flecha'}); son('aflecha', 0.7);
    }
  }
  // la Cripta: tablas viejas tapando el vacío
  function tabla(x, y, k) { // dos tablones por baldosa; al pisarla se hunde y se le abren huecos
    const v = ((x >> 4) * 5 + (y >> 4) * 3) % 4, C = k ? ['#4a3526', '#3d2b20'] : [['#6b4f37', '#5c432f'], ['#644a34', '#6e523a'], ['#5a4230', '#674c35'], ['#70543b', '#5f4631']][v];
    ctx.fillStyle = '#0e0b11'; ctx.fillRect(x, y, 16, 16); const b = k ? 1 : 0;
    for (const [i, c] of C.entries()) { const ty = y + i * 8 + b; ctx.fillStyle = c; ctx.fillRect(x, ty, 16, 7 - b); ctx.fillStyle = '#8a6a4a'; ctx.globalAlpha = k ? 0.25 : 0.55; ctx.fillRect(x, ty, 16, 1); ctx.globalAlpha = 1; ctx.fillStyle = '#3a2a1f'; ctx.fillRect(x + ((v * 5 + i * 7) % 11) + 1, ty + 3, 5, 1); if ((v + i) % 2) { ctx.fillStyle = '#0e0b11'; ctx.fillRect(x + (i ? 15 : 0), ty, 1, 7); ctx.fillStyle = '#a08a76'; ctx.fillRect(x + (i ? 13 : 2), ty + 2, 1, 1); } }
    ctx.fillStyle = '#0e0b11'; if (v === 1) { ctx.fillRect(x + 6, y + 10, 4, 2); ctx.fillRect(x + 8, y + 12, 3, 1); } if (v === 2) ctx.fillRect(x + 11, y + 1, 2, 3);
    if (k > 0) { ctx.fillRect(x + 4, y + 3, 6, 2); ctx.fillRect(x + 7, y + 5, 2, 5); } if (k > 0.5) { ctx.fillRect(x + 9, y + 9, 5, 4); ctx.fillRect(x + 1, y + 10, 4, 3); }
  }
  function sueloTrampas() { // todo sale de la hoja del calabozo: abismos, piso agrietado y pinchos (el hielo de la Guarida es dibujo propio)
    const sa = salaAct(); if (!sa) return;
    for (const q of sa.hielo || []) dibujarHieloSuelo(ctx, q);
    if (A.gri?.fraguas && (sa.lava || sa.puentes)) { const F3 = A.gri.fraguas; for (const q of sa.lava || []) dibujarLava(ctx, F3, q, clock); for (const q of sa.puentes || []) dibujarPuente(ctx, F3, q, false, null, clock); if (sa.cae) dibujarPuente(ctx, F3, sa.cae, true, (i) => caeSin.has(i), clock); } // las Fraguas: lava, puentes y el puente que se cae
    for (const g of sa.geiseres || []) { // la boca del géiser; burbujea antes de escupir
      const st = geiserEstado(g), k = st === 'aviso' ? 1 - geiserFalta(g) / GEISER.aviso : 0;
      ctx.fillStyle = '#2a0a18'; ctx.beginPath(); ctx.ellipse(g.x, g.y, 9, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = st === 'quieto' ? '#6e1e36' : '#ff6a3a'; ctx.beginPath(); ctx.ellipse(g.x, g.y, 6, 3, 0, 0, 7); ctx.fill();
      if (st === 'aviso') { ctx.strokeStyle = `rgba(255,120,60,${(0.4 + 0.5 * k).toFixed(2)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(g.x, g.y, 6 + 8 * k, 3 + 4 * k, 0, 0, 7); ctx.stroke(); if (Math.random() < 0.3) brillo('brasa', g.x + (Math.random() - 0.5) * 10, g.y - 2, 0.3, {ms: 30}); }
    }
    if (A.teles) for (const pad of [sa.tele, sa.vuelta]) if (pad) dibujarTele(ctx, A.teles, pad[0], pad[1], clock, sobreTele ? Math.min(1, (clock - sobreTele) / 400) : 0);
    if (!A.pz) return;
    hoyosPieza(ctx, A.pz, PZW(), hoyosAct()); for (const q of sa.levadizos || []) dibujarPuentes(q);
    for (const [x, y] of sa.grietas || []) if (!trampas.rotas.has(x + ',' + y)) { const t0 = trampas.pisa.get(x + ',' + y), sh = t0 != null ? Math.round(Math.sin((clock - t0) / 18)) : 0; if (sa.podrido) { tabla(x + sh, y, t0 != null ? (clock - t0) / 650 : 0); continue; } losaPieza(ctx, A.pz, PZW(), x, y, t0 != null, sh); }
    const taller = mundoSala() === 'taller' && A.puzzle; // en el Taller la púa es un taladro que sale del suelo (se dibuja con la profundidad, en cosas)
    if (taller) for (const [x, y] of sa.pinchos || []) huecoPua(ctx, x, y); else pinchosPieza(ctx, A.pz, PZW(), sa.pinchos || [], pincho);
  }
  function troneras() { // huecos en el muro de arriba; la punta de la flecha se asoma antes del tiro
    const sa = salaAct(); if (!sa?.troneras) return;
    for (const x of sa.troneras) {
      if (A.pz) troneraPieza(ctx, A.pz, PZW(), x);
      const sig = trampas.tiro.get(x), falta = sig - clock;
      if (A.flecha && falta < 500 && falta > 0) { const k = 1 - falta / 500; ctx.save(); ctx.beginPath(); ctx.rect(x, 41, 16, 14); ctx.clip(); ctx.translate(x + 8, 36 + k * 8); ctx.rotate(Math.PI / 2); ctx.drawImage(A.flecha, -A.flecha.width / 2, -A.flecha.height / 2); ctx.restore(); }
    }
  }
  const SUENA_DECO = new Set(['sarcofago', 'velon', 'campanon', 'lumbre', 'caldero', 'canon', 'gonC', 'gonK', 'gonF', 'gonI']);
  function golpearDeco(q) { if (canones.golpe(q) || esp.golpe(q)) return; if (HOJA_INF[q.tipo] || q.tipo === 'lumbre') cocina.golpe(q); else if (q.tipo === 'velon') luzCat.vela(q, true); else if (q.tipo === 'campanon') tocarCampana(0, [q.sx + 29, q.sy + 40], 0.7); else golpearSarcofago(q); } // lo que responde a tus golpes: tapas, velas y la campana caída
  function tocarCampana(i, en = PILARES[i], tono = 1) { // la campana aturde a todos los monstruos de la sala
    if (clock - campanaT < 5000) return; campanaT = clock; sueno.ruido(en[0], en[1], 999); temblor = Math.max(temblor, 3); son('c-campana', 1, tono); flotar(tono < 1 ? '¡DOOONG!' : '¡Dong!', en[0], en[1] - 40, '#bfe3ff');
    for (const e of ene) if (!e.muerto) { e.aturde = clock + 1800; vfx('mareo', e.x, e.y - 22 * (e.esc || 1), 0.6, {sigue: e, loop: true, hasta: () => clock < e.aturde && !e.muerto}); }
  }

  // ---------- oleadas y jefe ----------
  function empezarOla() {
    ola++; yo.arm = CB.armadura; yo.escudo = ESP.has('escudo'); son('ola', 0.8);
    const lug = salaAct().lugares, ultima = lug ? Math.max(...lug.map((l) => l.ola)) : 0; olaT = clock;
    spawnCola = salaAct().monstruos.map((k, oi) => ({k, oi, ...(lug ? lug[oi] || {ola: ultima} : {})})).filter((s) => !abatidos.has(`o${salaId}:${s.oi}`)).map((s, j) => ({...s, at: s.ola > 1 ? Infinity : clock + 500 + j * (lug ? 90 : 280)})); // oi: su lugar en la lista (tras una caída los muertos no vuelven)
    for (const s of spawnCola) if (ene.some((e) => e.oi === s.oi)) s.hecho = 1; // los que ya estaban, durmiendo
    if (piso >= 2 && salaAct().tipo === 'pelea' && Math.random() < 0.16) spawnCola.push({k: 'T', at: clock + 1400 + Math.random() * 2500});
  }
  // salas hechas a mano: la oleada siguiente entra cuando queda uno solo, o si la pelea se estira demasiado
  let olaT = 0;
  function pasoOleadas(vivos) {
    if (sueno.calma()) { olaT = clock; return; } // mientras los que quedan duerman, nadie más llega
    const faltan = spawnCola.filter((s) => !s.hecho); if (!faltan.length || faltan.some((s) => s.at !== Infinity) || (vivos > 1 && clock - olaT < 14000)) return;
    const n = Math.min(...faltan.map((s) => s.ola)); olaT = clock; son('ola', 0.5); abrirOla(n); if (GR) evento({k: 'oh', s: salaId, n});
    faltan.filter((s) => s.ola === n).forEach((s, j) => { s.at = clock + 450 + j * 120; });
  }
  function nacerEnLugar(s) { // sale en su lugar; si hay alguien parado encima, espera un poco
    if ([YO, ...amigosVivos()].some((q) => Math.hypot(q.x - s.x, q.y - s.y) < 34) && (s.esp = (s.esp || 0) + 1) < 7) { s.at = clock + 250; return false; }
    nacerEn(s.k, s.x, s.y); const m = ene.at(-1); if (s.k === 'H') { m.st = 'oculto'; m.naciendo = 0; return true; } if ((salaAct().rastrillos || []).some((q) => q[4] === s.ola && s.x > q[0] && s.x < q[0] + q[2])) { m.naciendo = clock - 440; return true; } chocar(m, m.r); vfx('tumba', m.x, m.y, 0.6); if ('zrGk'.includes(s.k)) son(ENEM[s.k].gru || 'zgru', 0.7); return true;
  }
  const hpDe = (k) => { const b = ENEM[k].hp; return Math.round(b * hordaHp(k) * hpEsc(b) * (1 + Math.min(0.4, avance() * 0.04)) * 10) / 10; }; // más hondo, más vida
  // nace en (x, y) con los mismos datos que le da nacer, sin humo ni sonido: los grupos dormidos de la Guarida larga
  function nacerEn(k, x, y, extra) {
    if (!ENEM[k]) return; // un monstruo que este calabozo no conoce: su lugar queda vacío
    const D = ENEM[k], hp = hpDe(k), quieto = D.fijo || D.linterna;
    ene.push({k, x, y, hp, max: hp, r: D.r, esc: D.esc || 1, st: 'anda', t: clock, naciendo: clock, kx: 0, ky: 0, face: 0, fase: Math.random() * 1000, tiro: clock + (quieto ? 1800 + Math.random() * 1400 : 1500 + Math.random() * 1200), ...extra});
  }
  // grupos dormidos del pasillo: despierta el que te ve (VISTA), el que recibe un golpe y, en cadena, sus vecinos
  function despertarPacks() {
    const packs = salaAct()?.packs; if (!packs || packsDespiertos.size >= packs.length) return;
    const vivosDe = (i) => ene.filter((e) => e.pack === i && !e.muerto), toques = [...packsTocados];
    packs.forEach((_, i) => { if (!packsDespiertos.has(i) && enVista(vivosDe(i), [yo])) toques.push(i); });
    if (!toques.length) return;
    const antes = packsDespiertos; packsDespiertos = despiertan(packs, antes, toques);
    for (const i of packsDespiertos) if (!antes.has(i)) {
      const ms = vivosDe(i).filter((m) => m.dormido); if (ms.length) son('g-hechizo', 0.4);
      for (const m of ms) { m.dormido = 0; m.tiro = clock + 700 + (m.mi || 0) * 250; if (ENEM[m.k].linterna) brillo('humoAzul', m.x, m.y - 20, 0.6, {ms: 30}); flotar('!', m.x, m.y - 44, '#8fd8ff'); }
    }
  }
  function nacer(k) {
    if (!ENEM[k]) return; // un monstruo que este calabozo no conoce
    if (ENEM[k].fijo || ENEM[k].linterna) { // brota del suelo en un lugar libre, lejos de ti y de las puertas (la linterna aparece ya dormida, como un farol más)
      const D = ENEM[k]; let x = 192, y = 132, mejor = -1e9;
      for (let i = 0; i < 60; i++) { // se queda con el sitio más holgado
        const c = {x: X0 + 30 + Math.random() * (X1 - X0 - 60), y: Y0 + 40 + Math.random() * (Y1 - Y0 - 52)}; chocar(c, D.r + 2);
        const nota = Math.min(Math.hypot(c.x - yo.x, c.y - yo.y) - 90, ...PILARES.map(([px, py]) => Math.hypot((px - c.x) / 1.5, py - c.y) - 42), ...ene.map((o) => Math.hypot((o.x - c.x) / (ENEM[o.k]?.fijo ? 1.4 : 1), o.y - c.y) - (ENEM[o.k]?.fijo || ENEM[o.k]?.linterna ? 52 : 34)), ...PUERTAS.map((p) => Math.hypot(p.x - c.x, p.y - c.y) - 60));
        if (nota > mejor) { mejor = nota; x = c.x; y = c.y; } if (nota > 0) break;
      }
      const hp = hpDe(k);
      ene.push({k, x, y, hp, max: hp, r: D.r, esc: D.esc || 1, st: 'anda', t: clock, naciendo: clock, kx: 0, ky: 0, face: 0, fase: Math.random() * 1000, tiro: clock + 1800 + Math.random() * 1400});
      if (k === 'H') { ene.at(-1).st = 'oculto'; ene.at(-1).naciendo = 0; return; } // la mano ya estaba en su montón
      vfx('circulo', x, y, 0.5); brillo('humoAzul', x, y + 4, 0.6, {ms: 30}); son('gescupe', 0.5); return;
    }
    if (k === 'P') { // aparece quieto como una columna más, lejos de ti
      let x = 192, y = 132; for (let i = 0; i < 30; i++) { x = X0 + 20 + Math.random() * (X1 - X0 - 40); y = Y0 + 20 + Math.random() * (Y1 - Y0 - 30); const c = {x, y}; chocar(c, 10); x = c.x; y = c.y; if (Math.hypot(x - yo.x, y - yo.y) > 80 && !PILARES.some(([px, py]) => Math.hypot(px - x, py - y) < 30) && !ene.some((o) => Math.hypot(o.x - x, o.y - y) < 30)) break; }
      const hp = hpDe('P');
      ene.push({k, x, y, hp, max: hp, r: 7, esc: 1, st: 'oculto', t: clock, espera: 900 + Math.random() * 3500, naciendo: 0, kx: 0, ky: 0, face: 0, fase: Math.random() * 1000, tiro: clock + 1100 + Math.random() * 1200});
      return;
    }
    if (maz === 'catedral') { const p = puertaNace(), hp = hpDe(k);
      ene.push({k, x: p.x + p.dx * 30, y: p.y + p.dy * 30, hp, max: hp, r: ENEM[k].r, esc: 1, st: 'anda', t: clock, naciendo: clock, kx: 0, ky: 0, face: 0, fase: Math.random() * 1000, tiro: clock + 1600 + Math.random() * 1000, n: Math.floor(Math.random() * 3)}); son('estrella', 0.4); return; }
    const p = puertaNace(), D = ENEM[k];
    const hp = hpDe(k);
    ene.push({k, x: p.x + p.dx * 14 + (Math.random() - 0.5) * 16, y: p.y + p.dy * 14 + (Math.random() - 0.5) * 10, hp, max: hp, r: D.r, esc: D.esc || 1, st: 'anda', t: clock, naciendo: clock, kx: 0, ky: 0, face: 0, fase: Math.random() * 1000, tiro: clock + 1500 + Math.random() * 1200});
    vfx('zrGkcmS'.includes(k) ? 'tumba' : 'circulo', p.x + p.dx * 14, p.y + p.dy * 14, 'zrGkcmS'.includes(k) ? 0.6 : 0.45);
    if (!'zrGkcmS'.includes(k)) { brillo('flashM', p.x + p.dx * 14, p.y + p.dy * 14 - 10, 0.6, {ms: 30}); brillo('humoAzul', p.x + p.dx * 14, p.y + p.dy * 14 + 4, 0.55, {ms: 30, tras: 150}); }
    if ('zrGkobd'.includes(k)) son(ENEM[k].gru || 'zgru', 0.9);
  }
  function nacerJefe() {
    const jh = Math.round(MAZMORRAS[maz].jefeHp * (ESC.jefe || 1) * grupoK);
    jefe = {jefe: true, x: 192, y: 40, hp: jh, max: jh, r: 16, esc: 1, st: 'entra', entrando: true, t: clock, kx: 0, ky: 0, n: 0};
    empezarIntro();
    if (salaAct()?.coloso) { nacerColoso(); return; }
    if (otroAqui()) { const Q = otroAqui(); Object.assign(jefe, {otro: Q.id, hoja: Q.hoja, r: Q.r, esc: Q.esc || 1, corte: Q.corte, y: 84}); musica('jefe'); son('jrugido', 0.7); return; }
    if (maz === 'catedral') { jefe.r = 12; jefe.x = 192; jefe.y = 70; voz(1); musica('jefe'); return; }
    if (maz === 'grieta') { jefe.r = 18; jefe.x = 192; jefe.y = 116; son('g-hechizo', 0.8); musica('jefe'); temblor = 4; return; }
    if (JEFES[maz]) { if (vuelta() === 2 && VUELTAS[maz]) jefe.var = 1; const Q = fichaDe(maz, jefe); jefe.hoja = Q.hoja; jefe.r = Q.r; jefe.esc = Q.esc || 1; jefe.y = Q.celda ? 84 : 70; if (maz === 'cripta' && !jefe.var) jefe.mem = recordar(); musica('jefe'); son('jrugido', 0.7); return; }
    son('jrugido'); vfx('rugido', jefe.x, jefe.y - 16, 0.8); musica('jefe'); temblor = 6;
  }
  // El Hambre: la mano rompe el piso de la sala del Chef y todo pasa a su caverna (608x416). Lo que había queda corrido con el centro
  function alFoso() {
    const sa = salaAct(), dx = 304 - 192, dy = 28; Object.assign(sa, {w: 608, h: 416, foso: 1, charcos: [], pilares: [], jarrones: []}); for (const k of ['muros', 'hoyos', 'levadizos', 'pinchos', 'troneras', 'telas', 'lava', 'puentes', 'fogata', 'interruptor', 'campanas', 'grietas', 'deco', 'hoyo']) delete sa[k];
    ponerGeo(sa); PILARES = []; deco = []; jarrones = []; ene = []; balas = []; marcas = []; ondas = []; efc = []; fxs = []; restos = []; manchas = []; quedan = []; babas = []; hielos = []; caidas = []; brasasL = []; diferidos = []; textos = []; trampas = {rotas: new Set(), pisa: new Map(), tiro: new Map(), carril: new Map()}; guardarHacha(); agarre = null; portal = null; jefe = null; eleccion = null; rejas = 0;
    for (const o of [yo, ...items, ...monedas, suelta, perrito, ...amigos.values()]) if (o) { o.x += dx; o.y += dy; if (o.x0 != null) { o.x0 += dx; o.y0 += dy; } if (o.b?.length) o.b = []; } camX += dx; camY += dy; yo.rodar = yo.mov = null; [X0, Y0, X1, Y1] = otros.demonio.area();
    if (soyHost) { const Q = OTROS.infierno, jh = Math.round(MAZMORRAS.infierno.jefeHp * (ESC.jefe || 1) * grupoK * (Q.vida || 1)); jefe = {jefe: true, otro: Q.id, hoja: Q.hoja, r: Q.r, esc: 1, corte: Q.corte, x: 304, y: 640, hp: jh, max: jh, st: 'entra', entrando: true, t: clock, kx: 0, ky: 0, n: 0}; }
    fase = 'jefe'; faseT = clock; despues(900, () => musica('jefe'));
  }
  function alPartir(f) { for (const o of [...items.filter((q) => !q.tomado), ...monedas, suelta]) { const q = o && f(o.x, o.y); if (q) [o.x, o.y] = q; } } // lo que quedaba sobre una grieta salta al pedazo de al lado
  const fase2 = () => { const f2 = jefe.hp < jefe.max * (jefe.corte || 0.5); if (f2 && !jefe.f2 && conFicha() && !jefe.semi && !jefe.coloso) { Object.assign(jefe, {f2: 1, st: 'cambia', t: clock, hecho: 0, z: 0, abierto: 0, cuerpo: null, mazo: []}); balas = balas.filter((b) => b.mia); marcas = []; temblor = 6; son('jrugido'); } if (f2 && !jefe.f2 && maz === 'catedral' && !jefe.otro) { jefe.f2 = 1; jefe.st = 'rie'; jefe.t = clock; balas = balas.filter((b) => b.mia); temblor = 5; voz(2); } if (f2 && !jefe.f2) { jefe.f2 = 1; brillo('morada', jefe.x, jefe.y - 24, 1.4, {ms: 40}); brillo('ondaMorada', jefe.x, jefe.y - 6, 0.9, {crece: 2, ms: 16}); son('jrugido'); vfx('rugido', jefe.x, jefe.y - 16, 0.8); vfx('furia', jefe.x, jefe.y, 0.9); const jj = jefe; vfx('berserk', jefe.x, jefe.y + 2, 0.75, {sigue: jj, loop: true, hasta: () => !jj.muerto}); temblor = 6; } return f2; };
  function anilloJefe(j, k, v, gir = 0) { son('g-hechizo', 0.6); for (let i = 0; i < k; i++) { const aa = i / k * Math.PI * 2 + gir; balas.push({x: j.x, y: j.y - 12, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, a: aa, dano: 1, mia: false, vida: 3500, t0: clock, r: 4, fuego: maz === 'infierno'}); } }
  function iaFuente(dt) { // la Fuente Oscura: no se mueve; anillos de almas, columnas negras bajo tus pies, hileras que avanzan y tortuguitas
    const j = jefe, p2 = fase2(), e = clock - j.t, fu = j.hp < j.max / 4, rap = fu ? 0.75 : p2 ? 0.85 : 1, x0 = j.x, y0 = j.y - 40, alma = {orbe: 'alma'};
    { const dx = yo.x - j.x, dy = yo.y - j.y, d = Math.hypot(dx, dy), m = j.r + 7; if (d < m && d > 0) { yo.x = j.x + dx / d * m; yo.y = j.y + dy / d * m; } } // la columna no se atraviesa
    if (fu && !j.furia) { j.furia = 1; temblor = 8; son('jrugido'); brillo('ondaMorada', j.x, j.y - 6, 1.2, {crece: 2.4, ms: 14}); }
    if (j.st === 'entra') { if (e > 1400) { j.entrando = false; j.st = 'piensa'; j.t = clock; temblor = 6; son('jrugido'); brillo('ondaMorada', j.x, j.y - 6, 1, {crece: 2, ms: 16}); } return; }
    if (enIntro()) { j.t = clock; return; }
    if (j.st === 'piensa') {
      if (e > (fu ? 420 : p2 ? 620 : 850)) {
        const op = ['anillo', 'columnas', 'hilera', 'anillo', 'columnas', 'llama'].concat(p2 ? ['lluvia', 'hilera'] : []);
        j.st = op[(j.n++ + Math.floor(Math.random() * 2)) % op.length]; j.t = clock; j.hecho = 0; j.dir = Math.atan2(yo.y - j.y, yo.x - j.x);
        vfx('aviso', j.x, j.y - 70, 0.8, {sigue: j});
        if (j.st === 'columnas') { const n = fu ? 9 : p2 ? 7 : 5; for (let i = 0; i < n; i++) marcas.push({tipo: 'pilar', sigue: true, x: 0, y: 0, r: 12, t0: clock + i * (p2 ? 160 : 220), dur: 650 * rap, dano: 1}); son('g-alarma', 0.5); }
        if (j.st === 'hilera') { const k = p2 ? 3 : 1; for (let h = 0; h < k; h++) { const a = j.dir + (h - (k - 1) / 2) * 0.55; for (let i = 0; i < 10; i++) { const x = j.x + Math.cos(a) * (36 + i * 22), y = j.y + Math.sin(a) * (36 + i * 22) * 0.8; if (x < X0 || x > X1 || y < Y0 || y > Y1) break; marcas.push({tipo: 'pilar', x, y, r: 11, t0: clock + i * 75, dur: 520 * rap, dano: 1}); } } son('g-alarma', 0.5); }
      }
      return;
    }
    if (j.st === 'anillo') { const n = fu ? 4 : p2 ? 3 : 2, av = 480 * rap;
      if ((j.hecho || 0) < n && e >= av + (j.hecho || 0) * 380) { const k = p2 ? 16 : 12, gir = (j.hecho || 0) * Math.PI / k + j.n * 0.37; j.hecho = (j.hecho || 0) + 1; son('g-hechizo', 0.7); brillo('morada', x0, y0, 0.9, {ms: 26}); temblor = Math.max(temblor, 2); for (let i = 0; i < k; i++) orbe(x0, y0, gir + i / k * Math.PI * 2, 100 + (j.hecho % 2) * 28, alma); }
      if (e > av + n * 380 + 500) { j.st = 'piensa'; j.t = clock; } return; }
    if (j.st === 'columnas' || j.st === 'hilera') { if (e > 1500 + (p2 ? 500 : 0)) { j.st = 'piensa'; j.t = clock; } return; }
    if (j.st === 'llama') { // la fuente llama a las tortuguitas de los mundos
      if (!j.hecho && e > 450) { j.hecho = 1; const vivos = ene.filter((o) => !o.muerto).length; for (let i = 0; i < (p2 ? 3 : 2) && vivos + i < 6; i++) nacer('n'); son('g-hechizo', 0.6); brillo('morada', x0, y0, 1.1, {ms: 30}); }
      if (e > 1200) { j.st = 'piensa'; j.t = clock; } return; }
    if (j.st === 'lluvia') { // fase 2: espiral de almas que gira
      const av = 450 * rap, dur = fu ? 2200 : 1600;
      if (e >= av && e < av + dur && clock >= (j.sigB || 0)) { j.sigB = clock + 110; const g = (e - av) / 300; for (let i = 0; i < 4; i++) orbe(x0, y0, g + i * Math.PI / 2, 110, alma); if (!j.hecho) { j.hecho = 1; son('g-hechizo'); } }
      if (e > av + dur + 300) { j.st = 'piensa'; j.t = clock; } return; }
    j.st = 'piensa'; j.t = clock;
  }
  // ---------- la Flor, semijefe del tramo 1: no se mueve; puños que salen del suelo con aviso y un capullo que no recibe daño ----------
  function nacerSemijefe(k) {
    const hp = Math.round((SEMI_HP[k] || FLOR_HP) * (ESC.jefe || 1) * grupoK);
    jefe = {jefe: true, semi: k, x: CX, y: Y0 + 64, hp, max: hp, r: 18, esc: 2, st: 'quieta', t: clock, kx: 0, ky: 0, punos: [], punoT: clock + 1200, capT: clock + 8000, golpes: [], px: yo.x, py: yo.y, vx: 0, vy: 0};
    if (k === 'golem') Object.assign(jefe, {st: 'anda', r: 16, ax: -1, ay: 0, garrasT: clock + 1500});
    musica('jefe'); son('g-hechizo', 0.7); temblor = 4; brillo('ondaMorada', jefe.x, jefe.y - 6, 1, {crece: 2, ms: 16});
  }
  function puno(x, y) {
    const j = jefe; x = clamp(x, X0 + 6, X1 - 6); y = clamp(y, Y0 + 6, Y1);
    j.punos.push({x, y, t0: clock, izq: x < j.x}); j.invoca = clock + 360;
  }
  function iaFlor(dt) {
    const j = jefe, e = clock - j.t, mitad = j.hp < j.max / 2;
    { const dx = yo.x - j.x, dy = yo.y - j.y, d = Math.hypot(dx, dy), m = j.r + 7; if (d < m && d > 0) { yo.x = j.x + dx / d * m; yo.y = j.y + dy / d * m; } } // no se atraviesa
    if (dt > 0) { const k = Math.min(1, dt * 6); j.vx += ((yo.x - j.px) / dt - j.vx) * k; j.vy += ((yo.y - j.py) / dt - j.vy) * k; } j.px = yo.x; j.py = yo.y; // a qué velocidad te mueves
    for (const p of j.punos) { const ep = clock - p.t0;
      if (ep >= FLOR_MS.aviso && !p.subio) { p.subio = 1; son('g-crack', 0.8); temblor = Math.max(temblor, 2); vfx('aterriza', p.x, p.y, 0.5); }
      if (!p.pego && ep >= FLOR_MS.aviso && ep < PUNO_FIN - 100 && Math.hypot(yo.x - p.x, yo.y - p.y) < 14 && herirme(1, p, 750, true)) p.pego = 1; }
    j.punos = j.punos.filter((p) => clock - p.t0 < PUNO_FIN);
    if (j.st === 'capullo') {
      if (!j.trio && e > 300) { j.trio = 1; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 - Math.PI / 2; puno(yo.x + Math.cos(a) * 26, yo.y + Math.sin(a) * 18); } }
      if (e > FLOR_MS.capullo) { j.st = 'quieta'; j.t = clock; j.capT = clock + 8000; j.golpes = []; j.punoT = clock + 600; }
      return;
    }
    if (clock > j.capT) { cerrarFlor(j); return; }
    if (clock > j.punoT) {
      j.punoT = clock + (mitad ? 1500 : 2200); puno(yo.x, yo.y);
      if (mitad) puno(yo.x + j.vx * 0.6, yo.y + j.vy * 0.6);
    }
  }
  // ---------- el Gólem de magma, semijefe del tramo 3: camina hacia ti, se agacha (línea roja), embiste hasta el muro
  // (queda aturdido) o hasta antes de la lava, y de cerca levanta los brazos (anillo) y gira las garras ----------
  function golemHasta(j, ax, ay) { // cuánto avanza la embestida antes del muro o de la lava (la lava se mira con margen)
    const sa = salaAct(), paso = 4, m = j.r * 0.5; let d = 0, muro = false;
    for (; d < GOLEM_MS.vel * GOLEM_MS.carga / 1000; d += paso) {
      const nx = j.x + ax * (d + paso), ny = j.y + ay * (d + paso);
      if (nx < X0 + m || nx > X1 - m || ny < Y0 + m || ny > Y1 - m) { muro = true; break; }
      if (sa && enLava(sa, nx, ny, -10)) break;
    }
    return {d, muro};
  }
  function golemAgacha(j, tx, ty) {
    const dx = tx - j.x, dy = ty - j.y, d = Math.hypot(dx, dy) || 1; j.ax = dx / d; j.ay = dy / d;
    const h = golemHasta(j, j.ax, j.ay); j.hasta = h.d; j.muro = h.muro; j.st = 'agacha'; j.t = clock; j.pego = 0; son('jrugido', 0.5);
  }
  function iaGolem(dt) {
    const j = jefe, e = clock - j.t, mitad = j.hp < j.max / 2, dx = yo.x - j.x, dy = yo.y - j.y, d = Math.hypot(dx, dy);
    if (j.st !== 'carga' && d < j.r + 9 && d > 0) { const m = j.r + 9; yo.x = j.x + dx / d * m; yo.y = j.y + dy / d * m; } // no se atraviesa
    j.mueve = false;
    if (j.st === 'anda') {
      if (d < 46 && clock > j.garrasT) { j.st = 'garras'; j.t = clock; j.pego = 0; son('g-hechizo', 0.6); return; }
      if (e > (mitad ? 1300 : 1900) && d > 60) { golemAgacha(j, yo.x, yo.y); return; }
      if (d > j.r + 12) { const v = (mitad ? 46 : 36) * dt, nx = j.x + dx / d * v, ny = j.y + dy / d * v, sa = salaAct(); if (!sa || !enLava(sa, nx, ny, -10)) { j.x = nx; j.y = ny; j.mueve = true; } j.ax = Math.sign(dx) || j.ax; }
      return;
    }
    if (j.st === 'agacha') { if (e > GOLEM_MS.agacha) { j.st = 'carga'; j.t = clock; j.recorrido = 0; son('g-crack', 0.6); } return; }
    if (j.st === 'carga') {
      const v = Math.min(GOLEM_MS.vel * dt, j.hasta - j.recorrido); j.x += j.ax * v; j.y += j.ay * v; j.recorrido += v; j.mueve = true;
      if (!j.pego && Math.hypot(yo.x - j.x, yo.y - j.y) < j.r + 8 && herirme(1, j, 750)) j.pego = 1;
      if (Math.floor(e / 90) !== Math.floor((e - dt * 1000) / 90)) vfx('aterriza', j.x - j.ax * 10, j.y, 0.35);
      if (j.recorrido >= j.hasta - 0.01 || e > GOLEM_MS.carga) {
        j.t = clock;
        if (j.muro && j.recorrido >= j.hasta - 0.01) { j.st = 'aturdido'; temblor = Math.max(temblor, 6); son('jroca', 0.9); vfx('aterriza', j.x + j.ax * 14, j.y + j.ay * 6, 0.6); }
        else j.st = 'anda';
      }
      return;
    }
    if (j.st === 'aturdido') { if (e > GOLEM_MS.aturdido) { j.st = 'anda'; j.t = clock; } return; }
    if (j.st === 'garras') {
      if (e >= GOLEM_MS.alza && e < GOLEM_MS.alza + GOLEM_MS.gira) {
        if (!j.giro) { j.giro = 1; son('g-crack', 0.7); temblor = Math.max(temblor, 2); }
        if (!j.pego && d < GOLEM_MS.garras && herirme(1, j, 600, true)) j.pego = 1;
      }
      if (e > GOLEM_MS.alza + GOLEM_MS.gira) { j.st = 'anda'; j.t = clock; j.giro = 0; j.garrasT = clock + (mitad ? 1800 : 2600); }
    }
  }
  // ---------- el Coloso, jefe de la Guarida larga: empotrado en el muro del fondo, pelea con dos manos sueltas ----------
  // puño que aplasta (sombra), palma que barre una fila (franja), dedo que dispara en línea (línea); a cada mano se le
  // baja la vida: sin vida queda aturdida, el Coloso se agacha y su ojo recibe el daño grande. Cuatro fases (fuego, roca,
  // rayo y viento) a los 75, 50 y 25 %: cada una enciende la vértebra, escupe un abanico por la boca y dispara más.
  const ORBE_F = ['fuego', 'rojo', 'alma', 'veneno'];
  function nacerColoso() {
    const j = jefe, mh = Math.round(j.max * 0.12);
    Object.assign(j, {coloso: true, entrando: false, cx: CX, baja: 0, x: CX, y: 262, r: 18, st: 'piensa', t: clock, fase: 0, prox: clock + 2500, brillaVert: 0});
    j.manos = [-1, 1].map((lado) => ({lado, hx: CX + lado * 150, hy: 262, x: CX + lado * 150, y: 262, sy: 292, hp: mh, max: mh, st: 'quieta', t: clock, forma: 'puno'}));
    son('jrugido'); musica('jefe'); temblor = 8;
  }
  function ataqueColoso(k) {
    const j = jefe, libres = j.manos.filter((m) => m.st === 'quieta'); if (!libres.length) return false;
    const m = k === 'palma' ? libres.reduce((a, b) => (Math.abs(b.x - yo.x) > Math.abs(a.x - yo.x) ? b : a)) : libres[Math.floor(Math.random() * libres.length)];
    m.t = clock; m.pego = 0; m.n = 0;
    if (k === 'puno') { m.st = 'apunta'; m.forma = 'puno'; m.tx = yo.x; m.ty = yo.y; }
    else if (k === 'palma') { m.st = 'aviso'; m.forma = 'palma'; m.fila = yo.y; }
    else { m.st = 'mira'; m.forma = 'dedo'; m.a = Math.atan2(yo.y - m.y, yo.x - m.x); }
    j.st = 'ataca'; return true;
  }
  function aturdirMano(j, m) { m.hp = 0; m.st = 'aturdida'; m.t = clock; m.y = Math.max(m.y, 290); m.sy = m.y + 8; j.st = 'agacha'; j.t = clock; son('jroca'); temblor = 8; brillo('estrellaOro', m.x, m.y - 10, 0.8, {ms: 30}); }
  function golpeColoso(j, d) {
    if (d >= 900 || j.st === 'agacha') return j.st === 'agacha' ? d * 1.5 : d;
    const m = j.blanco || j.manos[0]; if (m.st !== 'aturdida') { m.hp -= d; m.hurt = clock; if (m.hp <= 0) aturdirMano(j, m); }
    return d * 0.3;
  }
  function bocaColoso(j) { const y = 200 + (j.baja || 0); for (let i = 0; i < 11; i++) orbe(CX, y, Math.PI * (0.2 + 0.6 * i / 10), 120, {orbe: ORBE_F[j.fase]}); son('g-hechizo', 0.8); }
  function pasoMano(j, m, dt) {
    const e = clock - m.t, M = COLOSO_MS, s = (k) => Math.min(1, dt * k), ida = m.lado < 0 ? X0 - 10 : X1 + 10;
    if (m.st === 'quieta') { m.x += (m.hx - m.x) * s(6); m.y += (m.hy + Math.sin(clock / 500 + m.lado) * 4 - m.y) * s(6); m.sy = m.hy + 30; m.forma = 'puno'; }
    else if (m.st === 'apunta') { if (e < 600) { m.tx += (yo.x - m.tx) * s(2.5); m.ty += (yo.y - m.ty) * s(2.5); } m.x += (m.tx - m.x) * s(8); m.y += (m.ty - 70 - m.y) * s(8); m.sy = m.ty; if (e > M.apunta) { m.st = 'cae'; m.t = clock; } }
    else if (m.st === 'cae') { const k = Math.min(1, e / M.cae); m.x = m.tx; m.y = m.ty - 70 + 60 * k; m.sy = m.ty; if (k >= 1) { m.st = 'suelo'; m.t = clock; temblor = Math.max(temblor, 5); son('jroca', 0.8); vfx('aterriza', m.tx, m.ty, 0.8); if (Math.hypot(yo.x - m.tx, yo.y - m.ty) < 28) herirme(1, m, 800, true); } }
    else if (m.st === 'suelo') { if (e > M.suelo) { m.st = 'vuelve'; m.t = clock; } }
    else if (m.st === 'aviso') { m.x += (ida - m.x) * s(5); m.y += (m.fila - 10 - m.y) * s(5); m.sy = m.fila; if (e > M.aviso) { m.st = 'barre'; m.t = clock; son('g-crack', 0.7); } }
    else if (m.st === 'barre') { const k = Math.min(1, e / M.barre), x1 = m.lado < 0 ? X1 + 10 : X0 - 10; m.x = ida + (x1 - ida) * k; m.y = m.fila - 10; m.sy = m.fila; if (!m.pego && Math.abs(yo.y - m.fila) < 16 && Math.abs(yo.x - m.x) < 24 && herirme(1, m, 800, true)) m.pego = 1; if (k >= 1) { m.st = 'vuelve'; m.t = clock; } }
    else if (m.st === 'mira') { m.x += (m.hx - m.x) * s(5); m.y += (m.hy - m.y) * s(5); if (e < 400) m.a = Math.atan2(yo.y - m.y, yo.x - m.x); if (e > M.mira) { m.st = 'dispara'; m.t = clock; m.n = 0; } }
    else if (m.st === 'dispara') { const N = 5 + 2 * j.fase; if (m.n < N && e > m.n * 90) { m.n++; orbe(m.x, m.y, m.a + (Math.random() - 0.5) * 0.06, 170, {orbe: ORBE_F[j.fase]}); son('g-hechizo', 0.3); } if (m.n >= N && e > N * 90 + 300) { m.st = 'vuelve'; m.t = clock; } }
    else if (m.st === 'vuelve') { m.x += (m.hx - m.x) * s(5); m.y += (m.hy - m.y) * s(5); m.sy = m.y + 30; if (e > M.vuelve) { m.st = 'quieta'; m.t = clock; } }
    else if (m.st === 'aturdida') m.sy = m.y + 8;
  }
  function iaColoso(dt) {
    const j = jefe, M = COLOSO_MS;
    if (enIntro()) { j.t = clock; j.prox = clock + 1500; return; }
    const f = Math.min(3, Math.floor((1 - j.hp / j.max) * 4));
    if (f > j.fase) { j.fase = f; j.brillaVert = clock + 1600; temblor = 8; son('jrugido'); bocaColoso(j); }
    for (const m of j.manos) pasoMano(j, m, dt);
    if (j.st === 'agacha') {
      const e = clock - j.t; j.baja = e < 400 ? 130 * e / 400 : e > M.agacha - 400 ? 130 * Math.max(0, M.agacha - e) / 400 : 130; j.x = CX; j.y = 246; j.blanco = null;
      if (e > M.agacha) { j.st = 'piensa'; j.baja = 0; j.t = clock; j.prox = clock + 900; for (const m of j.manos) if (m.st === 'aturdida') { m.st = 'vuelve'; m.t = clock; m.hp = m.max; } }
      return;
    }
    let mb = null, db = 1e9; for (const m of j.manos) { if (m.st === 'aturdida') continue; const d = Math.hypot(m.x - yo.x, m.y - yo.y); if (d < db) { db = d; mb = m; } }
    if (mb) { j.x = mb.x; j.y = mb.y; j.blanco = mb; }
    if (j.st === 'ataca' && j.manos.every((m) => m.st === 'quieta')) { j.st = 'piensa'; j.prox = clock + M.piensa * (1 - 0.15 * j.fase); }
    if (j.st === 'piensa' && clock > j.prox) ataqueColoso(['puno', 'palma', 'dedo'][Math.floor(Math.random() * 3)]);
  }
  function cerrarFlor(j) { j.st = 'capullo'; j.t = clock; j.trio = 0; son('g-hechizo', 0.8); brillo('ondaMorada', j.x, j.y - 14, 0.8, {crece: 1.6, ms: 16}); }
  // la Flor cae: se abren las rejas, cae lo de la sala y se abre el portal al piso siguiente (sin pantalla de jefe)
  function finSemijefe() { limpiarSala(); abrirPortal(CX, CY, false); musica('calabozo'); }
  const LIM = 10; // lo que el calabozo les presta a los jefes de calabozo-jefes.mjs
  const JJ = {hiere: (d, a) => dañar(jefe, d, a, 0, false), roza: (x, y, r) => { for (const o of jarrones) if (o.hp > 0 && !alto(o) && Math.hypot(o.x - x, o.y - y) < r) romper(o); }, tumba: (x, y, r) => { for (const o of cercaDe(x, y, r)) caerBloque(o); },
    traga: (x, y, r) => { const l = cercaDe(x, y, r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)); if (l[0]) caerBloque(l[0], true); return !!l[0]; }, azar: Math.random, chocar, son, vfx, brillo, nacer, gente: () => [YO, ...amigosVivos()].filter((g) => g.hp > 0), nace: (k, x, y, extra) => { const n = ene.length; nacerEn(k, x, y, extra); const m = ene.length > n ? ene.at(-1) : null; if (m) chocar(m, m.r); return m; },
    hoyoRey: (x, y) => cayoEn(hoyosDe(memoria(), jefe.tapados), x, y), viene: () => memoria()?.viene,
    apaga: (k) => { for (const m of ene) if (!m.muerto && m.k === k) { m.muerto = clock; m.bajo = 0; son(sonMuere(k), 0.6); caeBicho(JN, m); quedan.push({k, x: m.x, y: m.y, izq: m.izq, esc: m.esc, cual: m.cual, t0: clock + 600}); } }, // se le caen los que trajo: no es golpe tuyo ni cuenta como baja
    aplasta: (x, y, r) => { let n = 0; for (const m of ene) if (!m.muerto && m.delRey && Math.hypot(m.x - x, m.y - y) < r) { n++; dañar(m, m.hp, 0, 0, false); } return n; },
    convoca: () => { const M = memoria(), n = M?.llama || 0; for (let i = 0; i < n; i++) { const c = {x: SITIOS_GUARDIA[i][0], y: SITIOS_GUARDIA[i][1]}; chocar(c, 6); despues(i * 160, () => { if (jefe && !jefe.muerto) { nacerEn(M.viene === 'invocador' && i % 2 ? 'r' : 'z', c.x, c.y, {delRey: 1}); vfx('tumba', c.x, c.y, 0.6); son('zgru', 0.7); } }); } return n; },
    limX: (x) => clamp(x, X0 + LIM, X1 - LIM), limY: (y) => clamp(y, Y0 + LIM, Y1 - LIM), vivos: () => ene.filter((m) => !m.muerto).length, quedan: () => jarrones.filter((o) => o.tipo === 'hueso' && o.hp > 0).length,
    temblor: (n) => { temblor = Math.max(temblor, n); }, lento: (k, ms) => lento(k, ms), flota: (...a) => flotar(...a), marca: (o) => marcas.push({t0: clock, ...o}), onda: (x, y, tras) => ondas.push({x, y, t0: clock + tras, vel: 115, max: 230}),
    charco: (o, ms) => babas.push({...o, t0: clock, hasta: clock + ms}), golpe: (x, y, r) => marcas.push({tipo: 'circulo', x, y, r, t0: clock, dur: 1, dano: 1, jefe: true}),
    bala: (x, y, a, v, spr, o) => tiro(x, y, a, v, spr, o), tiro: (x0, y0, x1, y1, ms, spr, o) => { const a = Math.atan2(y1 - y0, x1 - x0); tiro(x0, y0, a, Math.hypot(x1 - x0, y1 - y0) / ms * 1000, spr, {vida: ms, ...o}); },
    despues: (ms, f) => { const j = jefe, f2 = j.f2; despues(ms, () => { if (!j.muerto && j.f2 === f2) f(); }); }};
  const prestaJefe = () => Object.assign(JJ, {j: jefe, yo, clock, intro: enIntro(), grupo: GR ? 1 : 0});
  function iaJefe(dt) {
    if (jefe.semi === 'flor') return iaFlor(dt);
    if (jefe.semi === 'golem') return iaGolem(dt);
    if (jefe.coloso) return iaColoso(dt);
    if (jefe.otro) { fase2(); return pensarJefe(prestaJefe(), maz, dt); }
    if (maz === 'catedral') return iaKiki(dt);
    if (maz === 'grieta') return iaFuente(dt);
    if (JEFES[maz]) { fase2(); return pensarJefe(prestaJefe(), maz, dt); }
    const j = jefe, p2 = fase2(), e = clock - j.t, fu = j.hp < j.max / 4, rap = fu ? 0.75 : 1;
    if (fu && !j.furia) { j.furia = 1; temblor = 8; son('jrugido'); vfx('rugido', j.x, j.y - 16, 1); vfx('furia', j.x, j.y, 1.1); brillo('ondaFuego', j.x, j.y - 6, 1.1, {crece: 2.4, ms: 14}); }
    if (j.st === 'entra') { j.y = Math.min(96, j.y + dt * 30); if (j.y >= 96) { vfx('aterriza', j.x, j.y, 0.9); j.entrando = false; j.st = 'piensa'; j.t = clock; } return; }
    if (enIntro()) { j.t = clock; return; }
    if (j.st === 'piensa') {
      const a = Math.atan2(yo.y - j.y, yo.x - j.x), vc = fu ? 34 : 22; j.x += Math.cos(a) * vc * dt; j.y += Math.sin(a) * vc * dt; chocar(j, j.r);
      if (e > (fu ? 300 : p2 ? 450 : 750)) { const op = (maz === 'infierno' ? ['embiste', 'anillo', 'pisa', 'escombros', 'anillo', 'pilares'] : ['embiste', 'pisa', 'escombros', 'pilares']).concat(p2 ? ['espiral'] : []); j.st = op[(j.n++ + Math.floor(Math.random() * 2)) % op.length]; j.t = clock; j.dir = Math.atan2(yo.y - j.y, yo.x - j.x); j.hecho = 0; vfx('aviso', j.x, j.y - 46, 0.8, {sigue: j});
        if (j.st === 'pisa') vfx('grieta', j.x, j.y, 0.95);
        if (j.st === 'pisa') marcas.push({tipo: 'circulo', x: j.x, y: j.y, r: 38, t0: clock, dur: (p2 ? 520 : 680) * rap, dano: 1, jefe: true});
        if (j.st === 'escombros') { const n = p2 ? 10 : 6; for (let i = 0; i < n; i++) { const r = i ? 14 + Math.random() * 60 : 0, a2 = Math.random() * 7; marcas.push({tipo: 'roca', x: clamp(yo.x + Math.cos(a2) * r, X0, X1), y: clamp(yo.y + Math.sin(a2) * r, Y0, Y1), r: 12, t0: clock + i * 90, dur: 900, dano: 1}); vfx('sombra', marcas.at(-1).x, marcas.at(-1).y, 0.45, {t0: clock + i * 90}); } son('g-alarma', 0.5); }
        if (j.st === 'pilares') { const n = p2 ? 8 : 5; for (let i = 0; i < n; i++) marcas.push({tipo: 'pilar', sigue: true, x: 0, y: 0, r: 11, t0: clock + i * (p2 ? 140 : 190), dur: 600, dano: 1}); }
      }
      return;
    }
    if (j.st === 'embiste') {
      const aviso = (j.otra ? 320 : p2 ? 520 : 780) * rap;
      if (e < aviso) { j.dir = e < aviso * 0.6 ? Math.atan2(yo.y - j.y, yo.x - j.x) : j.dir; return; }
      if (!j.hecho) { j.hecho = 1; son('jcarga'); j.polvo = 0; }
      if (clock > (j.polvo || 0)) { j.polvo = clock + 90; vfx('polvoC', j.x, j.y, 0.7, {flip: Math.cos(j.dir) > 0}); }
      j.x += Math.cos(j.dir) * (fu ? 330 : 280) * dt; j.y += Math.sin(j.dir) * (fu ? 330 : 280) * dt;
      if (dist(j, yo) < j.r + 6) herirme(1, j);
      if (j.x <= X0 + 2 || j.x >= X1 - 2 || j.y <= Y0 + 2 || j.y >= Y1 - 2 || e > aviso + 1300) { chocar(j, j.r); if (p2 && !j.otra) { j.otra = 1; j.t = clock; j.hecho = 0; temblor = 5; son('jchoque'); vfx('aterriza', j.x, j.y, 0.6); j.dir = Math.atan2(yo.y - j.y, yo.x - j.x); vfx('aviso', j.x, j.y - 46, 0.8, {sigue: j}); return; } j.otra = 0; j.st = 'aturdido'; j.t = clock; temblor = 7; son('jchoque'); vfx('aterriza', j.x, j.y, 0.7); vfx('vasija', j.x, j.y - 4, 0.9); vfx('mareo', j.x, j.y - 40, 0.8, {sigue: j, loop: true, hasta: () => j.st === 'aturdido' && !j.muerto}); }
      chocar(j, j.r); return;
    }
    if (j.st === 'anillo') { // infierno: anillos de fuego; los pilares te cubren
      const aviso = (p2 ? 520 : 700) * rap, n = fu ? 3 : p2 ? 2 : 1;
      if (e >= aviso && (j.hecho || 0) < n && e >= aviso + (j.hecho || 0) * 420) { const k = 14, gir = (j.hecho || 0) * Math.PI / k; j.hecho = (j.hecho || 0) + 1; temblor = 4; son('g-hechizo'); vfx('rugido', j.x, j.y - 16, 0.6); for (let i = 0; i < k; i++) { const aa = i / k * Math.PI * 2 + gir; balas.push({x: j.x, y: j.y - 12, vx: Math.cos(aa) * 130, vy: Math.sin(aa) * 130, a: aa, dano: 1, mia: false, vida: 4000, t0: clock, r: 4, fuego: true}); } }
      if (e > aviso + n * 420 + 500) { j.st = 'piensa'; j.t = clock; }
      return;
    }
    if (j.st === 'aturdido') { if (e > (fu ? 600 : p2 ? 800 : 1100)) { j.st = 'piensa'; j.t = clock; } return; }
    if (j.st === 'pisa') {
      const aviso = (p2 ? 520 : 680) * rap;
      if (p2 && e >= aviso + 260 && j.hecho === 1) { j.hecho = 2; anilloJefe(j, p2 ? 14 : 10, 125, Math.random()); }
      if (e >= aviso && !j.hecho) { j.hecho = 1; temblor = 7; son('jpisa'); vfx('pisa', j.x, j.y, 0.7); vfx('aterriza', j.x, j.y, 0.8); for (let i = 0; i < (p2 ? 2 : 1); i++) ondas.push({x: j.x, y: j.y, t0: clock + i * 380, vel: 115, max: 230}); }
      if (e > aviso + 500) { j.st = 'piensa'; j.t = clock; }
      return;
    }
    if (j.st === 'espiral') { // fase 2: espiral de balas que gira
      const aviso = 450 * rap, dur = fu ? 2000 : 1500;
      if (e >= aviso && e < aviso + dur && clock >= (j.sigB || 0)) { j.sigB = clock + 90; const g = (e - aviso) / 260; for (let i = 0; i < 3; i++) { const aa = g + i * Math.PI * 2 / 3; balas.push({x: j.x, y: j.y - 12, vx: Math.cos(aa) * 120, vy: Math.sin(aa) * 120, a: aa, dano: 1, mia: false, vida: 3500, t0: clock, r: 4, fuego: maz === 'infierno'}); } if (!j.hecho) { j.hecho = 1; son('g-hechizo'); vfx('rugido', j.x, j.y - 16, 0.6); } }
      if (e > aviso + dur + 300) { j.st = 'piensa'; j.t = clock; }
      return;
    }
    if (e > (p2 ? 1500 : 1900)) { j.st = 'piensa'; j.t = clock; }
  }
  // ---------- por dónde caminan: rodean hoyos, muros y pilares en vez de empujarlos ----------
  // La sala en casillas de 8 px (lo que chocar() deja pisar) y, desde quien persiguen, a cuántos pasos queda cada casilla.
  const RJ = 8; let rejilla = null, campos = new Map();
  function rejillaSala() {
    const k = [salaId, trampas.ola || 1, limpias.has(salaId), trampas.rotas.size, deco.length, rejas > 0.5, X0, X1, Y0, Y1].join(); if (rejilla?.k === k) return rejilla;
    const w = Math.ceil((X1 - X0) / RJ) + 1, h = Math.ceil((Y1 - Y0) / RJ) + 1, l = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = Math.min(X1, X0 + i * RJ), y = Math.min(Y1, Y0 + j * RJ), c = {x, y, k: 'z'}; chocar(c, 6); l[j * w + i] = Math.hypot(c.x - x, c.y - y) < 1.5 ? 1 : 0; }
    campos.clear(); return (rejilla = {k, w, h, l});
  }
  const casilla = (R, x, y) => [clamp(Math.round((x - X0) / RJ), 0, R.w - 1), clamp(Math.round((y - Y0) / RJ), 0, R.h - 1)];
  function campoHacia(R, o) {
    const [oi, oj] = casilla(R, o.x, o.y), k = oj * R.w + oi, ya = campos.get(k); if (ya) return ya;
    const d = new Int16Array(R.w * R.h).fill(-1), cola = []; if (campos.size > 24) campos.clear();
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = oi + di, j = oj + dj; if ((!di && !dj || !R.l[k]) && i >= 0 && j >= 0 && i < R.w && j < R.h && R.l[j * R.w + i]) { d[j * R.w + i] = 0; cola.push(j * R.w + i); } }
    for (let n = 0; n < cola.length; n++) { const c = cola[n], i = c % R.w, j = (c / R.w) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj, q = b * R.w + a; if (a >= 0 && b >= 0 && a < R.w && b < R.h && R.l[q] && d[q] < 0) { d[q] = d[c] + 1; cola.push(q); } } }
    campos.set(k, d); return d;
  }
  function despejado(R, x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i < n; i++) { const [a, b] = casilla(R, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (!R.l[b * R.w + a]) return false; } return true; }
  function rumbo(m, o, a) { // hacia dónde caminar para llegar a o: derecho si se puede y, si no, por la casilla más cercana a él
    if (clock < (m.rumboT || 0)) return m.rumboA ?? a; m.rumboT = clock + 90 + Math.random() * 40; m.rumboA = null;
    const R = rejillaSala(); if (despejado(R, m.x, m.y, o.x, o.y)) return a;
    const d = campoHacia(R, o), [i, j] = casilla(R, m.x, m.y), libre = (x, y) => x >= 0 && y >= 0 && x < R.w && y < R.h && d[y * R.w + x] >= 0;
    let mejor = null, bd = libre(i, j) ? d[j * R.w + i] : 1e9;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const x = i + di, y = j + dj; if (!libre(x, y) || d[y * R.w + x] >= bd || !(bd === 1e9 || despejado(R, m.x, m.y, X0 + x * RJ, Y0 + y * RJ))) continue; bd = d[y * R.w + x]; mejor = [X0 + x * RJ, Y0 + y * RJ]; }
    return mejor ? (m.rumboA = Math.atan2(mejor[1] - m.y, mejor[0] - m.x)) : a;
  }
  const puertaNace = () => { const g = [YO, ...amigosVivos()], l = puntos.filter((p) => g.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 80)); return (l.length ? l : [...puntos].sort((a, b) => dist(b, YO) - dist(a, YO)).slice(0, 1))[Math.floor(Math.random() * l.length)] || PUERTAS[0]; }; // nadie entra por la puerta donde estás parado
  const JN = { // lo que el calabozo les presta a los enemigos de calabozo-enemigos.mjs (yo: a quien persigue ese enemigo)
    clock: () => clock, yo: () => yo, ene: () => ene, faltan: () => spawnCola.some((s) => !s.hecho), chocar, rumbo, son, herirme,
    temblor: (n) => { temblor = Math.max(temblor, n); }, marca: (x, y, r, dur) => marcas.push({tipo: 'circulo', x, y, r, t0: clock, dur, sinDano: true}), polvo: (x, y, s = 0.8) => { brillo('humo', x, y - 4, s, {ms: 30}); vfx('polvoC', x, y, s * 0.6); },
    // el artillero: un puesto lejos de ti y de los otros artilleros, al que se pueda llegar caminando
    puesto: (m) => { const R = rejillaSala(), f = campoHacia(R, m), otros = ene.filter((o) => o !== m && o.k === 'A' && !o.muerto); let p = null, bv = -1e9;
      for (let n = 0; n < 24; n++) { const i = 2 + Math.floor(Math.random() * (R.w - 4)), j = 1 + Math.floor(Math.random() * (R.h - 2)); if (f[j * R.w + i] < 0) continue; const x = X0 + i * RJ, y = Y0 + j * RJ, dy0 = Math.hypot(x - yo.x, y - yo.y), v = Math.min(dy0, 170) - Math.hypot(x - m.x, y - m.y) * 0.25 - (otros.some((o) => Math.hypot(x - o.x, y - o.y) < 70) ? 80 : 0); if (v > bv) { bv = v; p = {x, y}; } }
      return p || {x: m.x, y: m.y}; },
    obus: (m, x, y, dur) => { const s = m.izq ? -1 : 1; marcas.push({tipo: 'canon', x: clamp(x, X0, X1), y: clamp(y, Y0, Y1), ox: m.x + s * 13, oy: m.y - 12, r: 19, t0: clock, dur, dano: ENEM.A.dano, obus: 1}); son('jgolpe', 0.7, 1.3); brillo('humo', m.x + s * 13, m.y - 18, 0.7, {ms: 30}); temblor = Math.max(temblor, 1.5); },
    llama: (l) => { const p = puertaNace(); l.forEach((k, i) => { const q = {x: p.x + (i - (l.length - 1) / 2) * 18, y: p.y}; chocar(q, 7); nacerEn(k, q.x, q.y, {llamado: true}); vfx('tumba', q.x, q.y, 0.6); }); son('agru', 0.8); },
    // lo que piden los de calabozo-bichos.mjs
    lim: () => ({X0, X1, Y0, Y1}), jarros: () => jarrones, romper: (j) => romper(j), toma: (j) => { j.hp = 0; if (GR && j.i != null) evento({k: 'jr', p: piso, s: salaId, i: j.i}); }, // se mete en un jarrón: sale de la sala sin romperse
    caidos: () => quedan, quita: (q) => { quedan = quedan.filter((o) => o !== q); }, nace: (k, x, y, extra) => { const n = ene.length; nacerEn(k, x, y, extra); return ene.length > n ? ene.at(-1) : null; },
    bala: (x, y, aa, v, o = {}) => balas.push({x, y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, a: aa, dano: 1, mia: false, vida: 4000, t0: clock, r: 4, ...o}), charco: (o, ms) => babas.push({...o, t0: clock, hasta: clock + ms}),
    golpea: (e, d, aa) => dañar(e, d, aa, 6, false), herirA: (q, d, de) => { const y0 = yo; yo = q; try { return herirme(d, de); } finally { yo = y0; } }, rueda: (q) => !!q.rodar || (q === YO && clock - yo.rodarT < RODAR_MS),
    lleva: (m) => { if (agarre?.e !== m) return false; agarre.hasta = clock + 260; YO.x = m.x + (m.izq ? 3 : -3); YO.y = m.y - 3; return true; }, suelta: (m) => { if (agarre?.e === m) agarre = null; },
    brillo: (...q) => brillo(...q), vfx: (...q) => vfx(...q), pedazos: (x, y, n) => esquirlas(x, y, n),
    ve: (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (PILARES.some(([a, b]) => Math.hypot(x - a, y - b + 4) < 8) || murosAct().some((q) => enRect([x, y], q))) return false; } return true; }, // ¿hay algo que tape la vista?
  };
  function devolverTiro(e, b) { // el escudo de vidrio manda el disparo de vuelta; una ráfaga entera devuelve pocos
    b.fin = 1; if (clock - (e.refT || -1e9) < 220) return; e.refT = clock; son('e-v-refleja', 0.8); brillo('estrellaAzul', b.x, b.y, 0.4, {ms: 18});
    orbe(b.x, b.y, Math.atan2(yo.y - 8 - b.y, yo.x - b.x), 165);
  }
  function iaEnemigo(m, dt) {
    if (m.prac) { patio.mueve(m, dt); return; }
    if (m.naciendo) { if (clock - m.naciendo > 450) m.naciendo = 0; else return; }
    if (m.sueno) { m.kx = m.ky = 0; m.mueve = false; return; } // la pijamada: lo despierta el ruido (calabozo-sueno.mjs)
    if (m.pack != null && m.dormido) { m.kx = m.ky = 0; m.mueve = false; return; } // en un grupo dormido solo despierta con su grupo
    const D = ENEM[m.k], d = dist(m, yo), a = Math.atan2(yo.y - m.y, yo.x - m.x);
    if (D.fijo) m.kx = m.ky = 0;
    m.x += m.kx * dt; m.y += m.ky * dt; m.kx *= 0.82; m.ky *= 0.82;
    if (m.aturde > clock) { chocar(m, m.r); return; }
    if (m.lentoT > clock || (tieneFam('escarcha') && dist(m, YO) < 44)) dt *= m.lentoT > clock ? 0.5 : 0.7; // Telaraña, Invierno
    if (m.ch) { const q = PASTA[m.ch]; dt *= q.vel; if (q.charco && m.mueve && clock > (m.babaT || 0)) { m.babaT = clock + q.charco; babas.push({tinta: 1, x: r1(m.x), y: r1(m.y + 1), r: 9, t0: clock, hasta: clock + 3400}); } }
    if (m.prisaT > clock) dt *= PRISA; // oyó la campana del monaguillo
    if (m.boche && (m.miedoT > clock || m.mareoT > clock) && clock > (m.bocheT || 0)) { const o = ene.find((q) => q !== m && !q.muerto && !q.bajo && !q.naciendo && Math.hypot(q.x - m.x, q.y - m.y) < q.r + m.r + 5); if (o) { m.bocheT = clock + 420; const g = Math.atan2(o.y - m.y, o.x - m.x); m.izq = Math.cos(g) < 0; vfx('golpe', o.x, o.y - 10, 0.5); son('carne', 0.6, 0.9); dañar(o, m.boche, g, 9, false); } }
    if (m.miedoT > clock && !m.bajo && m.k !== 'P' && !D.fijo) { const v = (D.vel || 30) * 1.1; m.x -= Math.cos(a) * v * dt; m.y -= Math.sin(a) * v * dt; m.izq = Math.cos(a) > 0; chocar(m, m.r); return; } // Espanto: huye
    if (m.mareoT > clock && !m.bajo && m.k !== 'P' && !D.fijo) { const g = (m.fase || 0) + clock / 260, v = (D.vel || 30) * 0.6; m.x += Math.cos(g) * v * dt; m.y += Math.sin(g * 1.3) * v * dt; chocar(m, m.r); return; } // Campanazo: camina sin rumbo
    if (NUEVOS[m.k]) return pensar(JN, m, dt, d, a);
    if (m.k === 'P') return iaPilar(m, dt, d, a);
    if (m.k === 'O') return iaOjo(m, dt, d, a);
    if (m.k === 'T') return iaDuende(m, dt, d, a);
    if (D.bola) return iaBola(m, dt, d, a);
    if (D.cristal) return iaCristal(m, dt, d, a);
    if (D.linterna && (m.dormido ??= 1)) { if (d < 92 || m.hp < m.max || clock - m.t > 4200 + (m.fase % 1) * 2500) { m.dormido = 0; m.tiro = clock + 700; son('g-hechizo', 0.4); brillo('humoAzul', m.x, m.y - 20, 0.6, {ms: 30}); flotar('!', m.x, m.y - 44, '#8fd8ff'); } else { m.mueve = false; return; } }
    if (m.st === 'dash') { // monstruo de sangre: embestida en línea recta
      const v = 230 * (1 - (clock - m.t) / 380); m.x += Math.cos(m.apuntaA) * v * dt; m.y += Math.sin(m.apuntaA) * v * dt;
      if (!m.pego && d < m.r + 8) { m.pego = 1; herirme(D.dano, m); }
      if (clock - m.t > 380) { m.st = D.escarabajo ? 'depie' : 'anda'; m.t = clock; }
      chocar(m, m.r); return;
    }
    if (m.st === 'zarpa') { // se tiró: va derecho a donde te vio
      const e = clock - m.t, v = ZARPA.vel * (1 - e / ZARPA.ms * 0.5); m.x += Math.cos(m.apuntaA) * v * dt; m.y += Math.sin(m.apuntaA) * v * dt; m.mueve = true;
      if (!m.pego && Math.hypot(m.x - yo.x, m.y - yo.y) < m.r + ZARPA.roce) { m.pego = 1; herirme(D.dano, m); } if (e > ZARPA.ms) { m.st = 'anda'; m.t = clock + ZARPA.descansa - 500; } chocar(m, m.r); return;
    }
    if (D.escarabajo) return iaEscarabajo(m, dt, d, a);
    if (D.turista) return iaTurista(m, dt, d, a);
    if (D.espiritu) return iaEspiritu(m, dt, d, a);
    if (m.st === 'prepara') {
      if (zarpea(m.k)) { const pr = avisoZarpa(piso, D.prep); if (clock - m.t < pr * ZARPA.fija) { m.apuntaA = a; m.izq = yo.x < m.x; } if (clock - m.t > pr) { m.st = 'zarpa'; m.t = clock; m.pego = 0; if (D.alcance) { son('corte_fuerte', 0.6); vfx('hacha', m.x + (Math.cos(m.apuntaA) < 0 ? -8 : 8), m.y - 10, 0.35, {flip: Math.cos(m.apuntaA) < 0}); } } return; }
      if (clock - m.t > (D.prep ?? (m.k === 'G' ? 700 : 380))) {
        if (m.k === 'G') { temblor = 4; son('jpisa', 0.5); brillo('ondaPolvo', m.x, m.y - 4, 0.5, {crece: 1.2, ms: 16}); brillo('humo', m.x, m.y, 0.8, {ms: 30}); if (d < 30) herirme(D.dano, m, undefined, false, 'lento'); anillo(m.x, m.y - 6, 8, 115, Math.random()); }
        else if (D.explota) { sueno.ruido(m.x, m.y, PIJAMA.boom); cocina.chispa(m.x, m.y, 22); temblor = 5; son('g-explosion', 0.8); brillo('nubeR', m.x, m.y - 8, 1.1, {ms: 30}); vfx('aterriza', m.x, m.y, 0.6); if (d < D.explota) herirme(D.dano, m); anillo(m.x, m.y - 6, 8, 120, Math.random()); m.hp = 0; morir(m); return; }
        else if (D.embiste) { m.st = 'dash'; m.t = clock; m.pego = 0; son('bembiste', 0.9); return; }
        else if (D.area) { temblor = 3; son('dcorte', 0.9); brillo('lunaFuego', m.x, m.y - 10, D.area / 22, {ms: 30}); vfx('giro', m.x, m.y - 6, D.area * 2 / 120); if (d < D.area) herirme(D.dano, m); const g0 = Math.random(); anillo(m.x, m.y - 8, 10, 120, g0); despues(260, () => anillo(m.x, m.y - 8, 10, 120, g0 + Math.PI / 10)); }
        else if (D.alcance) { son('corte_fuerte', 0.6); vfx('hacha', m.x + (yo.x < m.x ? -8 : 8), m.y - 10, 0.35, {flip: yo.x < m.x}); if (d < D.alcance) herirme(D.dano, m); }
        else if (d < m.r + 14) herirme(D.dano, m);
        m.st = 'anda'; m.t = clock;
        if (m.k !== 'G' && !D.area) { m.kx = Math.cos(a) * 90; m.ky = Math.sin(a) * 90; }
      }
      return;
    }
    if (D.tirador) { // soldado: guarda distancia, tensa el arco (línea de aviso) y dispara una flecha
      const quiere = m.st2 ? 0 : d < 80 ? -1 : d > 140 ? 1 : 0.2 * Math.sin(clock / 700 + m.fase);
      { const r = quiere > 0.5 ? rumbo(m, yo, a) : a; m.x += Math.cos(r) * D.vel * quiere * dt; m.y += Math.sin(r) * D.vel * quiere * dt; } m.mueve = quiere !== 0;
      if (!m.st2 && clock > m.tiro) { m.st2 = clock; m.tiro = clock + (D.franco ? 3400 : 2600) + Math.random() * 1000; son('aarco', 0.8); }
      if (m.st2 && (!D.franco || clock - m.st2 < 850)) m.apuntaA = a; // sigue apuntando hasta soltar (el francotirador fija la mira al final)
      if (m.st2 && clock - m.st2 > (D.franco ? 1150 : 700)) {
        m.st2 = 0;
        if (D.abanico) { const a0 = m.apuntaA, x0 = m.x, y0 = m.y - 9; brillo('sol', x0 + Math.cos(a0) * 8, y0 + Math.sin(a0) * 8, 0.5, {ms: 14}); for (let w = 0; w < 1; w++) despues(w * 220, () => { const nA = D.abanico + (maz === 'infierno' ? 0 : 2); for (let i = 0; i < nA; i++) orbe(x0, y0, a0 + (i - (nA - 1) / 2 + w * 0.5) * 0.26, 165 - w * 20, {orbe: D.orbe || 'fuego'}); }); son('g-hechizo', 0.7); }
        else { const v = D.franco ? 400 : 230; balas.push({x: m.x, y: m.y - 9, vx: Math.cos(m.apuntaA) * v, vy: Math.sin(m.apuntaA) * v, a: m.apuntaA, dano: 1, mia: false, vida: 3000, t0: clock, r: 3, flecha: true, imparable: D.franco ? 1 : undefined}); son('aflecha', 0.8); }
      }
    } else if (D.invoca) { // invocador: se aleja, levanta los brazos y llama dos zombis
      const quiere = m.st2 ? 0 : d < 110 ? -1 : d > 170 ? 1 : 0.2 * Math.sin(clock / 700 + m.fase);
      { const r = quiere > 0.5 ? rumbo(m, yo, a) : a; m.x += Math.cos(r) * D.vel * quiere * dt; m.y += Math.sin(r) * D.vel * quiere * dt; } m.mueve = quiere !== 0;
      if (!m.st2 && clock > m.tiro && ene.filter((o) => !o.muerto).length < 12) { m.st2 = clock; m.tiro = clock + 5200 + Math.random() * 1500; son('g-hechizo', 0.6); brillo('morada', m.x, m.y - 12, 0.7, {ms: 30}); }
      if (m.st2 && clock - m.st2 > 820) { m.st2 = 0; for (let i = 0; i < 2; i++) { const aa = Math.random() * 7, c = {x: m.x + Math.cos(aa) * 22, y: m.y + Math.sin(aa) * 16}; chocar(c, 6); const hp = Math.round(ENEM.z.hp * hpEsc(ENEM.z.hp) * 10) / 10; ene.push({k: 'z', x: c.x, y: c.y, hp, max: hp, r: 6, esc: 1, st: 'anda', t: clock, naciendo: clock, kx: 0, ky: 0, face: 0, fase: Math.random() * 1000, tiro: clock + 2000, llamado: true}); if (salaAct()?.hecha === 'ritual') recuerdo.z = (recuerdo.z || 0) + 1; vfx('tumba', c.x, c.y, 0.6); } son('zgru', 0.8); }
    } else if (m.k === 'c') { // cráneo: flota a media distancia, brilla morado y suelta almas
      const quiere = m.st2 || clock < (m.firme || 0) ? 0 : d < 85 ? -1 : d > 150 ? 1 : 0.2 * Math.sin(clock / 650 + m.fase);
      const r = quiere > 0.5 ? rumbo(m, yo, a) : a; m.x += Math.cos(r) * D.vel * quiere * dt + Math.cos(a + Math.PI / 2) * 12 * dt * Math.sin(clock / 800 + m.fase); m.y += Math.sin(r) * D.vel * quiere * dt; m.mueve = quiere !== 0;
      if (!m.st2 && clock > m.tiro) { m.st2 = clock; m.tiro = clock + 2900 + Math.random() * 900; brillo('morada', m.x, m.y - 12, 0.6, {ms: 30}); son('g-hechizo', 0.4); }
      if (m.st2 && clock - m.st2 > 620) { m.st2 = 0; m.patron = ((m.patron || 0) + 1) % 4; if (m.patron === 1 && piso === 1) m.patron = 2; const x0 = m.x, y0 = m.y - 9, g0 = Math.random() * 7, alma = {orbe: 'alma'};
        if (m.patron === 1) { const aa = Math.atan2(yo.y - 6 - y0, yo.x - x0); m.firme = clock + 1180; m.tiro += 900; lanzarLaser(x0, y0, aa, {gira: (Math.random() < 0.5 ? -1 : 1) * 0.42}, m); } // láser: no se devuelve, hay que correrse. Se estrena en el piso 2
        else if (m.patron === 0) for (let i = 0; i < 8; i++) orbe(x0, y0, g0 + i / 8 * Math.PI * 2, 85, alma); // anillo lento
        else if (m.patron === 2) for (let w2 = 0; w2 < 4; w2++) despues(w2 * 150, () => { if (!m.muerto) for (let i = 0; i < 3; i++) orbe(x0, y0, g0 + w2 * 0.35 + i / 3 * Math.PI * 2, 100, alma); }); // espiral
        else { const aa = Math.atan2(yo.y - 8 - y0, yo.x - x0); for (let w2 = 0; w2 < 3; w2++) despues(w2 * 110, () => { if (!m.muerto) orbe(x0, y0, aa + (w2 - 1) * 0.18, 140, alma); }); } // ráfaga apuntada
        son('gescupe', 0.5); }
    } else if (m.k === 'm') { // limo: se arrastra hacia ti dejando veneno en el suelo
      { const r = rumbo(m, yo, a); m.x += Math.cos(r) * D.vel * dt; m.y += Math.sin(r) * D.vel * dt; } m.mueve = true;
      if (clock > (m.babaT || 0)) { m.babaT = clock + 650; babas.push({x: m.x, y: m.y + 1, r: 9, t0: clock, hasta: clock + 3600}); }
      if (d < m.r + 10 && clock - m.t > 700) { m.t = clock; herirme(D.dano, m, undefined, false, 'veneno'); }
    } else if (m.k === 'g') { // gárgola: guarda distancia y escupe piedras con aviso
      const quiere = d < 90 ? -1 : d > 150 ? 1 : 0.15 * Math.sin(clock / 700 + m.fase);
      const r = quiere > 0.5 ? rumbo(m, yo, a) : a; m.x += Math.cos(r) * D.vel * quiere * dt + Math.cos(a + Math.PI / 2) * 14 * dt * Math.sin(clock / 900 + m.fase); m.y += Math.sin(r) * D.vel * quiere * dt;
      if (clock > m.tiro) { m.st2 = clock; m.tiro = clock + 2300 + Math.random() * 900; m.apuntaA = a; }
      if (m.st2 && clock - m.st2 > 520) { m.st2 = 0; m.patron = (m.patron || 0) + 1; brillo('estrellaOro', m.x, m.y - 10, 0.7, {ms: 22}); if (m.patron % 2) { for (let k = 0; k < 3; k++) despues(k * 130, () => { if (!m.muerto) orbe(m.x, m.y - 8, Math.atan2(yo.y - 8 - (m.y - 8), yo.x - m.x), 185); }); } else anillo(m.x, m.y - 8, maz === 'infierno' ? 12 : 8, 125, Math.random()); son('gescupe', 0.6); }
    } else {
      { const r = rumbo(m, yo, a); m.x += Math.cos(r) * D.vel * dt; m.y += Math.sin(r) * D.vel * dt; }
      m.mueve = true;
      if (D.embiste) { if (d < 75 && d > 18 && clock - m.t > 900) { m.st = 'prepara'; m.t = clock; m.apuntaA = a; son(D.grita || 'zataque', 0.9); } }
      else if (D.explota) { if (d < 24) { m.st = 'prepara'; m.t = clock; son('c-bomba', 0.7); marcas.push({tipo: 'circulo', x: m.x, y: m.y, r: D.explota, t0: clock, dur: D.prep, sinDano: true}); } }
      else if (d < (zarpea(m.k) ? ZARPA.desde : m.r + (m.k === 'G' ? 18 : D.alcance ? D.alcance - 6 : 12)) && clock - m.t > 500 && (!zarpea(m.k) || ene.filter((o) => o !== m && !o.muerto && zarpea(o.k) && (o.st === 'prepara' || o.st === 'zarpa')).length < turnosZarpa(piso))) { m.st = 'prepara'; m.t = clock; m.apuntaA = a; son(D.grita || 'zataque', 1); if (m.k === 'G' || D.area) marcas.push({tipo: 'circulo', x: m.x, y: m.y, r: D.area || 30, t0: clock, dur: D.prep || 700, sinDano: true}); }
    }
    if (m.st !== 'prepara' || !D.embiste) m.izq = yo.x < m.x;
    m.face = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 1 : 3) : (Math.sin(a) > 0 ? 0 : 2);
    chocar(m, m.r);
  }

  // ---------- catedral: pilar vivo, ojo alado y Kiki ----------
  const orbe = (x, y, aa, v, o = {}) => { if (maz === 'catedral' && !o.mia && luzCat.en(x, y + 9) != null) v *= LUZ_CAT.tira; return balas.push({x, y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, a: aa, dano: 1, mia: false, vida: 4200, t0: clock, r: 4, orbe: 'rojo', ...o}); };
  const anillo = (x, y, n, v, gir = 0) => { for (let i = 0; i < n; i++) orbe(x, y, gir + i / n * Math.PI * 2, v); };
  // láser: corre desde (x, y) hasta el primer muro o pilar. Lo suelta alguien (de): si cae o se le quiebra la guardia, se corta
  const duenoLaser = new Map(); let laserN = 0;
  function lanzarLaser(x, y, a, o = {}, de = null) {
    let largo = 0; const fin = (px, py) => px < X0 - 7 || px > X1 + 7 || py < T - 6 || py > Y1 + 6 || PILARES.some(([qx, qy]) => Math.hypot(px - qx, py - (qy - 8)) < 8) || murosAct().some((q) => enRect([px, py + 4], q));
    while (largo < 460 && !fin(x + Math.cos(a) * largo, y + Math.sin(a) * largo)) largo += 4;
    const l = {tipo: 'laser', n: ++laserN, x: r1(x), y: r1(y), a, largo, ancho: 11, t0: clock, dur: 560, vive: 620, gira: 0, dano: 1, imparable: 1, ...o}; marcas.push(l); if (de) duenoLaser.set(l.n, de); son('g-alarma', 0.35, 1.5); return l;
  }
  function pasoLaser(l) {
    const de = duenoLaser.get(l.n); if (de && (de.muerto || (de.quiebre || -1) > l.t0)) { duenoLaser.delete(l.n); l.vive = 0; l.dur = 0; evento({k: 'lx', n: l.n}); return; }
    if (!l.sono && clock >= l.t0 + l.dur) { l.sono = 1; son('c-rayo', 0.6, 0.8); temblor = Math.max(temblor, 3); }
    if (tocaLaser(l, clock, yo.x, yo.y - 6, 3)) herirme(l.dano, {x: l.x, y: l.y, imparable: 1, quien: l.quien}, 700);
  }
  const despues = (ms, f) => { const q = quienVa; diferidos.push({t: clock + ms, f: q ? () => conTurno(q, f) : f}); };
  const tiro = (x, y, aa, v, spr, o = {}) => balas.push({x, y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, a: aa, dano: 1, mia: false, vida: 4000, t0: clock, r: 4, spr, ...o});
  function morirCatedral(e) {
    if (e.jefe) { voz(10); musica('victoria'); temblor = 8; balas = balas.filter((b) => b.mia); marcas = []; efc = efc.filter((f) => f.k !== 'bombota'); for (let i = 0; i < 4; i++) efc.push({k: 'explosion', x: e.x + (i % 2 ? 14 : -14) * (i > 1 ? 1 : 0.4), y: e.y + 4 - (i > 1 ? 10 : 0), t0: clock + i * 220, dur: 900, esc: 1.2}); son('c-bombota'); fase = 'victoria'; faseT = clock; return; }
    son(e.k === 'P' ? 'c-pmuere' : 'c-omuere', 0.8); efc.push({k: 'estalla', x: e.x, y: e.y + (e.k === 'O' ? -2 : 6), t0: clock, dur: 420, esc: e.k === 'O' ? 1.1 : 1.3});
    const rr = Math.random(); if (e.k === 'O' && rr < 0.15) items.push({k: 'cristal', x: e.x, y: e.y, t0: clock}); else if (rr > 0.86) items.push({k: 'medio', x: e.x, y: e.y, t0: clock});
  }
  function iaDuende(m, dt, d, a) { // corre al revés de ti en zigzag y va soltando monedas; a los 8 s se esfuma
    m.t0 ??= clock; const huye = a + Math.PI + Math.sin((clock + m.fase) / 240) * 0.9, v = ENEM.T.vel * (d < 80 ? 1.1 : 0.7);
    const x0 = m.x, y0 = m.y; m.x += Math.cos(huye) * v * dt; m.y += Math.sin(huye) * v * dt; chocar(m, m.r);
    if (Math.hypot(m.x - x0, m.y - y0) < v * dt * 0.3) { m.x += Math.cos(huye + Math.PI / 2) * v * dt; m.y += Math.sin(huye + Math.PI / 2) * v * dt; chocar(m, m.r); } // acorralado: se escurre por el costado
    m.mueve = 1; m.face = Math.abs(Math.cos(huye)) > Math.abs(Math.sin(huye)) ? (Math.cos(huye) > 0 ? 1 : 3) : (Math.sin(huye) > 0 ? 0 : 2);
    if (clock > (m.suelta || 0)) { m.suelta = clock + 420; brillo('estrellaOro', m.x, m.y - 12, 0.35, {ms: 22}); if (cuota > 0) { const n = Math.min(cuota, Math.max(1, cuotaPor)); cuota -= n; soltarMonedas(m.x, m.y - 6, n); } }
    if (clock > (m.risa || 0)) { m.risa = clock + 1600; son('estrella', 0.25, 1.9); }
    if (clock - m.t0 > 8000) { m.muerto = clock; m.escapo = 1; brillo('humo', m.x, m.y - 6, 0.9, {ms: 30}); vfx('circulo', m.x, m.y, 0.5); flotar('Se escapó', m.x, m.y - 24, '#bfc6dd'); son('portal', 0.4); evento({k: 'esc', id: m.id}); }
  }
  function duendeAtrapado(e) {
    flotar('¡Atrapado!', e.x, e.y - 30, '#f7c548', true); Audio.play('raro'); temblor = Math.max(temblor, 5); brillo('ondaOro', e.x, e.y - 6, 0.7, {crece: 1.8, ms: 16});
    if (cofre) return; const r = Math.random();
    cofre = {x: Math.round(clamp(e.x, X0 + 24, X1 - 24)), y: Math.round(clamp(e.y, Y0 + 24, Y1 - 12)), abierto: 0, duende: 1, q: r < 0.2 ? 5 : 4};
    evento({k: 'cf', s: salaId, x: cofre.x, y: cofre.y, q: cofre.q});
  }
  function iaPilar(m, dt, d, a) {
    if (m.st === 'oculto') { if (d < 64 || clock - m.t > m.espera) { m.st = 'sale'; m.t = clock; son('c-pdespierta', 0.7); temblor = Math.max(temblor, 1.5); } return; }
    if (m.st === 'sale') { if (clock - m.t > 440) { m.st = 'anda'; m.t = clock; } return; }
    const e = (clock - m.t) % 1000, aire = e < 420;
    if (m.enAire && !aire) son('c-psalta', 0.35); m.enAire = aire;
    m.alto = aire ? Math.sin(e / 420 * Math.PI) * 10 : 0;
    if (aire && !m.carga) { m.x += Math.cos(a) * ENEM.P.vel * 2.6 * dt; m.y += Math.sin(a) * ENEM.P.vel * 2.6 * dt; }
    if (!m.carga && clock > m.tiro && d < 230 && !aire) { m.carga = clock; m.apuntaA = a; }
    if (m.carga && clock - m.carga > 380) { m.carga = 0; m.tiro = clock + 1500 + Math.random() * 700; tiro(m.x, m.y - 22, Math.atan2(yo.y - 8 - (m.y - 22), yo.x - m.x), 118, 'pilar-bala'); son('c-pdispara', 0.6); }
    if (d < m.r + 7 && m.alto < 3 && clock > (m.toque || 0)) { m.toque = clock + 700; herirme(0.5, m); }
    chocar(m, m.r);
  }
  function iaOjo(m, dt, d, a) {
    if (m.st === 'pica') {
      const v = 240 * (1 - (clock - m.t) / 420); m.x += Math.cos(m.apuntaA) * v * dt; m.y += Math.sin(m.apuntaA) * v * dt;
      if (!m.pego && d < m.r + 8) { m.pego = 1; herirme(0.5, m); }
      if (clock - m.t > 420) { m.st = 'anda'; m.t = clock; m.tiro = clock + 1400 + Math.random() * 700; }
      chocar(m, m.r); return;
    }
    if (m.st === 'carga') {
      if (m.ataque !== 'aro') m.apuntaA = clock - m.t < 400 ? a : m.apuntaA;
      if (clock - m.t > (m.ataque === 'pica' ? 480 : 620)) {
        if (m.ataque === 'aro') { const k = 10, g = Math.random(); for (let i = 0; i < k; i++) tiro(m.x, m.y - 14, (i + g) / k * Math.PI * 2, 68, 'ojo-aro'); son('c-oaro', 0.7); }
        else if (m.ataque === 'punta') { for (const da of [-0.22, 0, 0.22]) tiro(m.x, m.y - 14, m.apuntaA + da, 135, 'ojo-punta', {gira: true, r: 3}); son('c-opunta', 0.7); }
        if (m.ataque === 'pica') { m.st = 'pica'; m.t = clock; m.pego = 0; son('c-opica', 0.7); return; }
        m.st = 'anda'; m.t = clock; m.tiro = clock + 1500 + Math.random() * 700;
      }
      chocar(m, m.r); return;
    }
    const quiere = d < 90 ? -1 : d > 150 ? 1 : 0.2 * Math.sin(clock / 700 + m.fase);
    m.x += Math.cos(a) * ENEM.O.vel * quiere * dt + Math.cos(a + Math.PI / 2) * 18 * dt * Math.sin(clock / 900 + m.fase); m.y += Math.sin(a) * ENEM.O.vel * quiere * dt;
    if (clock > m.tiro) { m.ataque = ['aro', 'punta', 'pica'][m.n++ % 3]; m.st = 'carga'; m.t = clock; m.apuntaA = a; }
    chocar(m, m.r);
  }
  function iaKiki(dt) {
    const j = jefe, p2 = fase2(), e = clock - j.t, d = dist(j, yo), a = Math.atan2(yo.y - j.y, yo.x - j.x);
    const listo = () => { j.st = 'piensa'; j.t = clock; };
    if (j.st === 'entra') { j.y = Math.min(100, j.y + dt * 30); if (j.y >= 100) { j.entrando = false; listo(); } return; }
    if (enIntro()) { j.t = clock; return; }
    if (j.st === 'rie') { if (e > (GR ? CORTE_MS : 1000)) listo(); return; } // en grupo el mundo no se congela: la risa dura lo que Kiki habla
    if (j.st === 'piensa') {
      const quiere = d < 90 ? -1 : d > 150 ? 1 : 0;
      j.x += (Math.cos(a) * 42 * quiere + Math.cos(a + Math.PI / 2) * 20 * Math.sin(clock / 800)) * dt; j.y += Math.sin(a) * 42 * quiere * dt; chocar(j, j.r);
      if (e > (j.hp < j.max / 4 ? 280 : p2 ? 380 : 600)) { const op = p2 ? ['varita', 'rayos', 'corte', 'bombota', 'carriles', 'bombas', 'baile'] : ['varita', 'corte', 'bombas', 'carriles', 'baile']; j.n++; j.st = barajar(j, op); j.t = clock; j.hecho = 0; j.dir = a; j.dur = p2 ? 380 : 500; if (Math.random() < 0.5) voz(3 + Math.floor(Math.random() * 6)); }
      return;
    }
    if (j.st === 'varita') {
      const n = p2 ? 2 : 1;
      if (j.hecho < n && e >= 500 + j.hecho * 450) { j.hecho++; son('c-varita', 0.8); for (let i = -2; i <= 2; i++) tiro(j.x, j.y - 24, a + i * 0.26, p2 ? 150 : 135, p2 ? 'corazon' : 'bala-gato', {r: 5}); }
      if (e > 500 + n * 450 + 400) listo(); return;
    }
    if (j.st === 'corte') {
      if (e < 450) { if (d > 30) { j.x += Math.cos(a) * 170 * dt; j.y += Math.sin(a) * 170 * dt; chocar(j, j.r); } j.dir = a; return; }
      if (!j.hecho) { j.hecho = 1; marcas.push({tipo: 'circulo', x: j.x + Math.cos(j.dir) * 22, y: j.y + Math.sin(j.dir) * 22, r: 30, t0: clock, dur: j.dur, dano: 1, jefe: true}); }
      if (e >= 450 + j.dur && j.hecho === 1) { j.hecho = 2; son('c-corte', 0.8); temblor = 3; }
      if (e > 450 + j.dur + 520) listo(); return;
    }
    if (j.st === 'bombas') {
      if (e >= 300 && !j.hecho) { j.hecho = 1; const n = p2 ? 9 : 6; for (let i = 0; i < n; i++) { const r = i ? 16 + Math.random() * 60 : 0, a2 = Math.random() * 7; marcas.push({tipo: 'bomba', x: clamp(yo.x + Math.cos(a2) * r, X0, X1), y: clamp(yo.y + Math.sin(a2) * r, Y0, Y1), r: 14, t0: clock + i * 110, dur: 900, dano: 1}); } }
      if (e > 1500) listo(); return;
    }
    if (j.st === 'carriles') { // filas de aros desde un costado, con un hueco para pasar
      const n = p2 ? 4 : 3;
      if (j.hecho < n && e >= 400 + j.hecho * 1000) { const izq = (j.hecho + j.n) % 2 === 0, filas = Math.floor((Y1 - Y0) / 16) + 1, g = Math.floor(Math.random() * (filas - 2)); j.hecho++; son('c-aros', 0.7);
        for (let f = 0; f < filas; f++) if (f !== g && f !== g + 1) tiro(izq ? X0 - 6 : X1 + 6, Y0 - 4 + f * 16, izq ? 0 : Math.PI, 72, 'aro', {r: 5, vida: 6800}); }
      if (e > 400 + n * 1000 + 600) listo(); return;
    }
    if (j.st === 'rayos') {
      if (!j.hecho) { j.hecho = 1; for (let i = 0; i < 5; i++) marcas.push({tipo: 'rayo', sigue: true, x: 0, y: 0, r: 16, t0: clock + i * 260, dur: 600, dano: 1}); }
      if (e > 1900) listo(); return;
    }
    if (j.st === 'baile') { // cuatro tiempos: se prende un damero de focos y al siguiente el contrario
      const c = p2 ? 780 : 950;
      if (j.hecho < 4 && e >= 350 + j.hecho * c) { const i = j.hecho++; son('g-hechizo', 0.4, 1 + i * 0.12); for (const [x, y] of focos(X0, X1, Y0, Y1, i + j.n)) marcas.push({tipo: 'foco', x, y, r: 19, t0: clock, dur: c - 180, dano: 1}); }
      if (e > 350 + 4 * c + 250) listo(); return;
    }
    if (j.st === 'bombota') {
      if (!j.hecho) { j.hecho = 1; efc.push({k: 'bombota', x: j.x, y: j.y + 6, t0: clock, dur: 4400, suelo: false}); son('c-bombota-sale', 0.8); }
      if (e > 900) listo(); return;
    }
    listo();
  }
  function efectosCatedral(dt) {
    for (const ef of efc) {
      if (ef.k !== 'bombota' || ef.fin) continue;
      const a = Math.atan2(yo.y - ef.y, yo.x - ef.x), age = clock - ef.t0; ef.x += Math.cos(a) * 44 * dt; ef.y += Math.sin(a) * 44 * dt;
      if (dist(ef, yo) < 14 || age > 3900 || (jefe?.muerto)) { ef.fin = 1; if (jefe?.muerto) continue; efc.push({k: 'explosion', x: ef.x, y: ef.y + 10, t0: clock, dur: 900, esc: 1.4}); son('c-bombota'); temblor = 6; if (dist(ef, yo) < 40) herirme(2, ef); }
    }
    efc = efc.filter((ef) => !ef.fin && clock - ef.t0 < ef.dur);
  }
  function cuadro(n, f, x, y, flip = false, esc = 1) { // cuadro f de una tira de la catedral, pies en (x, y)
    const im = A.cat?.[n]; if (!im) return; const fw = CAT_FW[n] || im.width, w2 = fw * esc, h2 = im.height * esc;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, f * fw, 0, fw, im.height, -Math.round(w2 / 2), -Math.round(h2), Math.round(w2), Math.round(h2)); ctx.restore();
  }
  function dibujarEfecto(ef) {
    if (clock < ef.t0) return;
    if (ef.k === 'bombota') { const age = clock - ef.t0, bob = Math.sin(clock / 160) * 2; sombra(ef.x, ef.y, 12); ctx.save(); if (age > 3000 && Math.floor(clock / 80) % 2) ctx.globalAlpha = 0.55; cuadro('bomba-grande', 0, ef.x, ef.y - 6 + bob, false, 0.6); ctx.restore(); return; }
    if (ef.k === 'explosion' || ef.k === 'estalla') { const g = ef.k === 'explosion', e = ef.esc || 1; dibujarPieza(ctx, {pieza: 'explosion', gama: 'fuego', x: ef.x, y: ef.y - 12 * e, k: (clock - ef.t0) / Math.min(ef.dur, 620), R: Math.min(34, (g ? 22 : 13) * e), s: 1, sc: 1}); return; }
    const im = A.cat?.[ef.k]; if (!im) return; const n = Math.round(im.width / (CAT_FW[ef.k] || im.width));
    cuadro(ef.k, Math.min(n - 1, Math.floor((clock - ef.t0) / ef.dur * n)), ef.x, ef.y, false, ef.esc || 1);
  }
  function dibujarCatedral(m) {
    if (!m.muerto) { m.izq = m.k === 'O' && m.st === 'pica' ? Math.cos(m.apuntaA) < 0 : yo.x < m.x; sombra(m.x, m.y, m.k === 'O' ? 7 : 9 - (m.alto || 0) * 0.3); }
    if (m.k === 'O' && !m.muerto && m.st === 'carga' && m.ataque !== 'aro') { ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(clock / 50); ctx.strokeStyle = '#ffd45c'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(m.x, m.y - 14); ctx.lineTo(m.x + Math.cos(m.apuntaA) * 90, m.y - 14 + Math.sin(m.apuntaA) * 90); ctx.stroke(); ctx.restore(); }
    const alto = m.muerto ? 0 : Math.round(m.alto || 0); if (alto) { ctx.save(); ctx.translate(0, -alto); }
    if (m.k === 'P' && m.st === 'oculto' && !m.muerto && A.pz) { // dormido es una columna más; a veces entreabre los ojos
      pilarPieza(ctx, A.pz, 'k', m.x, m.y, 1); const x = Math.round(m.x), y = Math.round(m.y) - 29;
      if ((clock + (m.fase || 0)) % 2900 < 260) { ctx.fillStyle = '#17173a'; ctx.fillRect(x - 5, y, 9, 3); ctx.fillStyle = '#ffb03a'; ctx.fillRect(x - 4, y + 1, 2, 1); ctx.fillRect(x + 1, y + 1, 2, 1); }
    } else pintaNuevo(m); if (alto) ctx.restore();
  }
  function dibujarKiki() {
    const j = jefe, e = clock - j.t, flip = yo.x < j.x, im = A.kiki; if (!im) return;
    let n = 'quieta', f = Math.floor(clock / 130) % 6;
    if (j.muerto) { n = 'muere'; f = Math.min(5, Math.floor((clock - j.muerto) / 170)); }
    else if (j.hurt && clock - j.hurt < 110 && j.st === 'piensa') { n = 'muere'; f = 0; }
    else if (j.st === 'rie' || j.st === 'baile') { n = 'rie'; f = Math.floor(clock / 130) % 4; }
    else if (j.st === 'varita') { n = 'varita'; f = e < 250 ? 0 : e < 500 ? 1 : (e - 500) % 450 < 220 ? 2 : 3; }
    else if (j.st === 'carriles') { n = 'varita'; const c = (e + 600) % 1000; f = c < 400 ? 0 : c < 990 && c >= 700 ? 1 : 3; }
    else if (j.st === 'rayos' || j.st === 'bombota') { n = 'varita'; f = e < 160 ? 1 : 2 + Math.floor(clock / 90) % 2; }
    else if (j.st === 'bombas') { n = 'bombas'; f = Math.min(5, Math.floor(e / 230)); }
    else if (j.st === 'corte') { n = 'corte'; const g = e - 450 - (j.dur || 500); f = e < 450 ? Math.floor(e / 110) % 2 : g < 0 ? 2 : g < 150 ? 3 : g < 300 ? 4 : 5; }
    sombra(j.x, j.y, j.muerto ? 10 : 12);
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (j.muerto) ctx.globalAlpha = clamp(1 - (clock - j.muerto - 1500) / 700, 0, 1); else if (j.entrando) ctx.globalAlpha = clamp((j.y - 70) / 30, 0, 1);
    if (j.hurt && clock - j.hurt < 90 && !j.muerto) ctx.filter = 'brightness(1.8)';
    ctx.translate(Math.round(j.x), Math.round(j.y + 2)); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, f * 72, (KIKI[n] + (j.f2 ? 6 : 0)) * 64, 72, 64, -36, -50, 72, 64); ctx.restore();
  }

  // ---------- bucle ----------
  let last = performance.now(), raf = 0;
  function paso(now) {
    raf = requestAnimationFrame(paso);
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now < stopHasta || (eleccion && !GR)) dt = 0; // en grupo el mundo no se detiene mientras eliges
    if (now < lentoHasta && !GR) dt *= lentoK;
    if (peli) { const t = now - peli.t0; if (!peli.salio && t >= PELI.carga) peliDisparo(); else if (peli.salio && t < PELI.lento) dt *= 0.3; }
    clock += dt * 1000; mezclar(Math.min(0.05, (now - (paso.t ?? now)) / 1000)); paso.t = now;
    if (listo) actualizar(dt);
    dibujar();
  }
  // jugador automático de prueba (solo con ?prueba): va al monstruo más cercano y le pega; sin monstruos, a la salida
  // del este o al portal (en el Taller, antes golpea el interruptor). Si no se acerca en 400 ms, se hace a un lado 300 ms. Nunca abre la sala escondida.
  let piloto = null;
  // las Fraguas: si la línea recta al blanco cruza lava, el piloto va primero a la punta de un puente y lo cruza
  const margenPiloto = (sa) => firmeEn(sa, yo.x, yo.y, -4) ? -4 : 0; // pegado al borde de la lava mide sin margen (si no, todo le parece lava)
  function lineaFirme(sa, x0, y0, x1, y1, m = -4) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8); for (let i = 1; i <= n; i++) if (!firmeEn(sa, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, m)) return false; return true; }
  function pilotoRuta(t) { // camino por una grilla de 8 px sobre suelo firme (y puentes), calculado desde el blanco cada 0,6 s
    if (salaAct()?.deco) { const R = rejillaSala(); if (despejado(R, yo.x, yo.y, t.x, t.y)) return t; const m = {x: yo.x, y: yo.y}, a = Math.atan2(t.y - yo.y, t.x - yo.x), b = rumbo(m, t, a); return m.rumboA == null ? t : {x: yo.x + Math.cos(b) * 14, y: yo.y + Math.sin(b) * 14, pasa: 1}; } // rodea igual que los monstruos
    const sa = salaAct(); if (!sa?.lava || lineaFirme(sa, yo.x, yo.y, t.x, t.y, margenPiloto(sa))) return t;
    const G = 8, nx = Math.ceil((X1 - X0) / G) + 1, ny = Math.ceil((Y1 - Y0) / G) + 1, ci = (x) => clamp(Math.round((x - X0) / G), 0, nx - 1), cj = (y) => clamp(Math.round((y - Y0) / G), 0, ny - 1);
    const key = ci(t.x) + nx * cj(t.y); let R = piloto.ruta;
    if (!R || R.key !== key || R.sala !== salaId || clock - R.t > 600) {
      const dist = new Int32Array(nx * ny).fill(-1), q = [key]; dist[key] = 0;
      for (let h = 0; h < q.length; h++) { const c = q[h], i = c % nx, j = (c - i) / nx;
        for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const k = a + b * nx; if (dist[k] >= 0 || !firmeEn(sa, X0 + a * G, Y0 + b * G, -4)) continue; dist[k] = dist[c] + 1; q.push(k); } }
      R = piloto.ruta = {key, sala: salaId, t: clock, dist};
    }
    const D = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? -1 : R.dist[i + j * nx]);
    let i = ci(yo.x), j = cj(yo.y);
    if (D(i, j) < 0) { let mejor = null; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const v = D(i + a, j + b); if (v >= 0 && (!mejor || v < mejor[2])) mejor = [i + a, j + b, v]; } if (!mejor) return t; [i, j] = mejor; }
    for (let n = 0; n < 3; n++) { let sig = null; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const v = D(i + a, j + b); if (v >= 0 && v < D(i, j) && (!sig || v < sig[2])) sig = [i + a, j + b, v]; } if (!sig) break; [i, j] = sig; }
    return D(i, j) <= 1 ? t : {x: X0 + i * G, y: Y0 + j * G, pasa: 1};
  }
  function pilotear() {
    const pp = piloto; keys.clear(); apretado = false;
    if (!run || cambio || eleccion || fase === 'caida' || fase === 'derrota' || !vivo()) return;
    let t = null, d = 1e9, alc = 0;
    for (const e of objetivos()) { const q = Math.hypot(e.x - yo.x, e.y - yo.y); if (q < d) { d = q; t = e; } }
    if (t) alc = (F.alcance || 24) + (t.r || 8);
    else if (salaAct()?.interruptor && !llaves.has(salaId)) { const it = salaAct().interruptor; t = {x: it[0], y: it[1]}; alc = (F.alcance || 24) + 10; } // el Taller: la reja del fondo pide el interruptor
    else if (portal) t = portal;
    else if (fase === 'libre') { const ps = salidas(); if (ps.e != null) t = {x: DIR_PUERTA.e.x + 12, y: DIR_PUERTA.e.y}; }
    if (!t) t = {x: CX, y: CY};
    t = pilotoRuta(t); if (t.pasa) alc = 0; pp.ult = {x: Math.round(t.x), y: Math.round(t.y), pasa: !!t.pasa}; // camino al puente: no se queda pegando en la punta
    d = Math.hypot(t.x - yo.x, t.y - yo.y);
    if (alc && d < alc) apretado = true; // el ataque sostenido de siempre pega a su ritmo
    if (d < pp.mejor - 2) { pp.mejor = d; pp.t = clock; pp.tranca = 0; } else if (clock - pp.t > 400 && clock > pp.ladoHasta) { pp.ladoHasta = clock + 300; if (++pp.tranca % 4 === 0) pp.lado = -pp.lado; pp.mejor = d; pp.t = clock + 300; } // insiste hacia el mismo lado: así rodea un murete
    if (!pp.blanco || pp.blanco.x !== t.x || pp.blanco.y !== t.y) { pp.blanco = {x: t.x, y: t.y}; pp.mejor = d; pp.t = clock; } // por lugar: la puerta y el interruptor son objetos nuevos en cada cuadro
    let dx = t.x - yo.x, dy = t.y - yo.y;
    if (clock < pp.ladoHasta) [dx, dy] = [-dy * pp.lado, dx * pp.lado];
    if (alc && d < alc * 0.7 && clock >= pp.ladoHasta) return; // ya está encima: solo pega
    { const sa = salaAct(); if (sa?.lava) { const a0 = Math.atan2(dy, dx); for (const da of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, Math.PI]) { const a = a0 + da * pp.lado, m = margenPiloto(sa); if ([6, 14].every((r) => firmeEn(sa, yo.x + Math.cos(a) * r, yo.y + Math.sin(a) * r, m))) { dx = Math.cos(a) * 10; dy = Math.sin(a) * 10; break; } } } } // las Fraguas: la lava es muro (los puentes no)
    if (dx < -3) keys.add('a'); else if (dx > 3) keys.add('d');
    if (dy < -3) keys.add('w'); else if (dy > 3) keys.add('s');
  }
  function actualizar(dt) {
    reenviar();
    if (piloto) pilotear();
    if (!run && fase === 'abriendo') return;
    tickEspecial(); dtMan = dt; man.tick(dt); tickHacha(dt); for (const g of amigos.values()) pasoHachaAmigo(g, dt); tickEstados(); pasoGrupo(dt);
    if (parry.abierto) devolver();
    if (guarda) { const g = guarda; if (!vigente(g, clock, g.que)) guarda = null; else if (!eleccion && vivo()) { if (g.que === 'rodar') { if (clock - yo.rodarT >= rodarMs()) rodar(); } else if (g.que === 'especial') { if (clock - yo.golpeT >= 120) especialYa(); } else if (clock >= libreT && (clock - yo.golpeT >= ESPERA * ritmoCafe() || haySalida(clock, yo.rodarT))) { const t = g.t; atacar(fam === 'arco' || (tocando && g.a != null) ? g.a : mira(), g.carga); if (guarda) guarda.t = t; } } }
    if (apretado && !eleccion && vivo() && !yo.rodar && fam !== 'arco' && clock >= libreT && (clock - yo.golpeT >= ESPERA * ritmoCafe() || (deLejos() && clock - culataT >= CULATA.espera && aCulata(mira())))) atacar(mira());
    // fases
    otros.demonio.previa(dt); if (otros.demonio.enFoso()) [X0, Y0, X1, Y1] = otros.demonio.area(); // la sala se va abriendo
    if (PR && fase === 'libre') patio.paso(dt);
    if (fase === 'abriendo' && run && mapa) { musica('calabozo'); entrarSala(mapa.inicio, null); if (PR) { yo.y = 194; yo.a = -Math.PI / 2; patio.entrar(); }
      plato.entra();
      if (vianDice) { vianDice = false; [...vian].forEach((k, i) => despues((plato.k() ? 2700 : 1100) + i * 750, () => { flotar(perdido(k).nom, yo.x, yo.y - 34, '#ffe08a', true); son('estrella', 0.35, 1 + i * 0.1); })); } } // lo que trajiste de los puestos
    if (cambio) { const k = (clock - cambio.t0) / 260; if (k >= 1 && !cambio.hecho) { cambio.hecho = true; if (cambio.piso) { entrarPiso(cambio.piso); musica('calabozo'); entrarSala(mapa.inicio, null); premioCamino(); plato.entra(); } else { entrarSala(cambio.id, cambio.por); if (cambio.lugar) { [yo.x, yo.y] = cambio.lugar; camSnap = true; } } } if (k >= 2) cambio = null; else return; }
    if (fase === 'cerrando') { rejas = Math.min(1, (clock - faseT) / 400); if (rejas >= 1) { if (salaAct().tipo === 'jefe') { fase = 'jefe'; if (soyHost) nacerJefe(); } else if (salaAct().tipo === 'semijefe') { fase = 'jefe'; if (soyHost) nacerSemijefe(salaAct().semi); } else { fase = 'olas'; if (soyHost) empezarOla(); } } } // en grupo los monstruos los crea el anfitrión
    if (fase === 'olas' && soyHost) {
      luzCat.paso(ene.some((e) => !e.muerto));
      let vivos = ene.filter((e) => !e.muerto).length; const tope = topeVivos(maz, piso); // horda: entran de a poco, nunca más de 9 a la vez
      if (salaAct().lugares) pasoOleadas(ene.filter((e) => !e.muerto && e.k !== 'H').length); // las manos escondidas no frenan la oleada siguiente
      for (const s of spawnCola) if (!s.hecho && clock >= s.at && vivos < tope) { const n0 = ene.length; if (s.x != null) { if (!nacerEnLugar(s)) continue; } else nacer(s.k); s.hecho = 1; if (s.oi != null && ene.length > n0) ene.at(-1).oi = s.oi; if (ene.length > n0) otraPasta(ene.at(-1)); vivos++; }
      if (spawnCola.every((s) => s.hecho) && ene.every((e) => e.muerto) && !(salaAct().interruptor && !llaves.has(salaId))) { if (!pausa) pausa = clock; if (clock - pausa > 500) { pausa = 0; limpiarSala(); } } // el pasillo del interruptor además espera el interruptor
      if (salaAct()?.tipo === 'pasillo') despertarPacks();
    }
    if (fase === 'libre' && rejas > 0) rejas = Math.max(0, 1 - (clock - faseT) / 400);
    if (cofre && !cofre.abierto) pasoCofre();
    if (fase === 'victoria' && !fin && clock - faseT > 1500 && !paso.reja) { paso.reja = 1; son('reja'); }
    if (fase === 'victoria') { rejas = Math.max(0, 1 - (clock - faseT - 1500) / 500); if (clock - faseT > 2600 && !jefeFin) finJefe(); }
    if (fase === 'derrota' && clock - faseT > 1300 && !fin) terminar('muerto');
    if (fase === 'caida' && clock - faseT > 1400 && !cambio) volverAFogata();
    if (portal) { const encima = Math.hypot(yo.x - portal.x, yo.y - portal.y) < 13; if (!encima) portal.dentro = 0; else if (!portal.dentro && !portal.espera && !cambio && !eleccion && !fin && fase === 'libre' && yo.hp > 0 && clock - portal.t0 > 700) { portal.dentro = 1; if (!GR) cruzarPortal(); } } // en grupo el anfitrión espera a que estén todos encima
    // jugador
    if (yo.hp > 0 && !(GR && eleccion)) {
      const foso = otros.demonio.enFoso(), de = foso && {x: yo.x, y: yo.y}; let [mx, my] = mover(); if (clock < (yo.quieto || 0)) mx = my = 0;
      if (agarre) { const g = agarre.e; if (clock > agarre.hasta || g.muerto || yo.rodar) agarre = null; else { mx = my = 0; yo.mov = null; const k = Math.min(1, dt * 14); yo.x += (g.x + (yo.x < g.x ? -4 : 4) - yo.x) * k; yo.y += (g.y - 2 - yo.y) * k; } } // la mano de tumba te tiene de las piernas; rodar te suelta
      const m = Math.hypot(mx, my);
      if (yo.rodar && clock - yo.rodar.t0 < 250) { yo.mov = null; yo.x += yo.rodar.dx * RODAR_V() * dt; yo.y += yo.rodar.dy * RODAR_V() * dt; }
      else {
        const pegando = !!yo.mov; if (pegando) { const k = Math.min(1, (clock - yo.mov.t0) / yo.mov.dur), e = 1 - (1 - k) ** 2; if (!m) { yo.x += yo.mov.dx * (e - yo.mov.e); yo.y += yo.mov.dy * (e - yo.mov.e); } yo.mov.e = e; if (k >= 1) yo.mov = null; }
        if (yo.rodar) finRodar(); yo.rodar = null; if (m) { const vh = enHielo(yo) ? HIELO_K : 1; const vm = man.lento(); yo.x += mx * 72 * CB.vel * velEstado() * velBend() * vh * vm * dt; yo.y += my * 72 * CB.vel * velEstado() * velBend() * vh * vm * dt; yo.corre = true; if (!(mouse && !tocando) && !apunta && !pegando) yo.a = Math.atan2(my, mx); } else yo.corre = false; }
      if (yo.kx) { yo.x += yo.kx * dt; yo.y += yo.ky * dt; yo.kx *= 0.8; yo.ky *= 0.8; if (Math.abs(yo.kx) < 2) yo.kx = yo.ky = 0; }
      const yy = yo.y, porPuerta = !foso && fin?.gano && !fin.panel && !rejas && Math.abs(yo.x - 192) < 12 && yy > Y1 - 1;
      if (foso) { const ru = yo.rodar && clock - yo.rodar.t0 < 250 ? yo.rodar : null; otros.demonio.pisa(de, dt, ru ? Math.atan2(ru.dy, ru.dx) : m ? Math.atan2(my, mx) : null, !!ru); if (yo.salto) yo.rodar = null; } else { chocar(yo, 6); if (mapa) cruzarPuertas(); }
      { const fg = salaAct()?.fogata; if (fg && !fogataPrendida && Math.hypot(yo.x - fg[0], yo.y - fg[1]) < 40) prenderFogata(fg); }
      if (maz === 'infierno' && !bend.ceniza && !(yo.rodar && clock - yo.rodar.t0 < 250)) for (const c of charcosAct()) if (yo.x > c.x + 8 && yo.x < c.x + 50 && yo.y > c.y + 10 && yo.y < c.y + 50 && herirme(0.25, null, 320, true, 't:lava')) { vfx('fuego', yo.x + 8, yo.y - 6, 0.4, {desde: 300}); flotar('¡Lava!', yo.x, yo.y - 28, '#ff8a3a'); }
      if (porPuerta) { yo.y = Math.min(yy, H + 6); if (yo.y > H - 6 && !paso.saliendo) { paso.saliendo = clock; son('reja', 0.5); } }
      if (mouse && !tocando) { yo.a = mira(); }
      yo.flip = Math.cos(yo.a) < 0;
      yo.energia = Math.min(100, yo.energia + 20 * dt);
      if (yo.esc < yo.escMax && clock - yo.heridoT > 8000 && clock > yo.escSig) { yo.esc++; yo.escSig = clock + 8000; yo.escSube = clock; son('g-curar', 0.35); }
      for (const it of items) { if (it.tomado || it.k === 'arma' || it.k === 'cosa' || (it.k === 'cristal' && yo.cristal >= 2) || (it.k !== 'cristal' && yo.hp >= yo.max) || plato.ayuna(it.k)) continue; const dx = yo.x - it.x, dy = yo.y - 4 - it.y, dd = Math.hypot(dx, dy);
        if (dd < 70 || it.iman) { it.iman = (it.iman || 60) + 420 * dt; const v = Math.min(dd, it.iman * dt); it.x += dx / dd * v; it.y += dy / dd * v; } }
      for (const it of items) if (!it.tomado && !plato.ayuna(it.k) && Math.hypot(it.x - yo.x, it.y - yo.y) < 12) { if (it.k === 'cosa') { if (!cosa && it.nueva !== false && clock - it.t0 > 500) tomarCosa(it); continue; } if (it.k === 'arma') { if (mochila.armas.length < 2 && it.nueva !== false) tomarArma(it); continue; } if (it.k === 'cristal' && yo.cristal >= 2) continue; it.tomado = 1; if (it.k === 'cristal') { for (let i = 0; i < 3; i++) brillo('llamaAzul', yo.x - 8 + i * 8, yo.y + 2, 0.7, {ms: 50, tras: i * 60}); yo.cristal = (yo.cristal || 0) + 1; son('g-curar'); vfx('agua', yo.x, yo.y - 8, 0.4); flotar('+1', yo.x, yo.y - 24, '#bfe3ff'); continue; } const cu = (it.k === 'huevo' ? it.cu : it.k === 'medio' ? 0.5 : 1) * plato.cura(it.k); if (it.k === 'huevo') { astillas(it.x, it.y - 4, 3); son('g-crack', 0.4, 1.8); } yo.hp = Math.min(yo.max, yo.hp + cu); son('g-curar'); vfx('magia', yo.x, yo.y - 12, 0.5); flotar(cu < 0.5 ? '+¼' : cu < 1 ? '+½' : '+1', yo.x, yo.y - 24, '#6fc3ff'); }
    }
    if (maz === 'catedral') efectosCatedral(dt);
    pasoMonedas(dt); plato.paso(dt);
    if (pedestal && !pedestal.tomado && !eleccion && yo.hp > 0 && clock - pedestal.t0 > 400 && Math.hypot(yo.x - pedestal.x, yo.y - pedestal.y) < 14) { if (salaAct().tipo === 'altar') { pedestal.tomado = clock; limpias.add(salaId); brillo('ondaOro', pedestal.x, pedestal.y - 10, 0.8, {crece: 1.8, ms: 14}); abrirEleccion(salaId * 7 + 3); } else if (!pedestal.dentro && fase === 'libre') { pedestal.dentro = true; if (salaAct().tipo === 'reto') tocarReto(); else tocarTrato(); } }
    if (pedestal && Math.hypot(yo.x - pedestal.x, yo.y - pedestal.y) > 20) pedestal.dentro = false;
    if (puestos.length) pasoPuestos();
    pasoJaula(); esp.paso();
    pasoBendiciones(dt);
    pasoCosas(dt);
    // enemigos
    if (soyHost) { for (const m of ene) if (!m.muerto && !parado()) { if (GR) yo = blancoDe(m); try { conTurno(m.k, () => iaEnemigo(m, dt)); } finally { yo = YO; } } } else interpolar();
    if (restos.some((r) => r.hueso && clock - r.t0 > 3600)) restos = restos.filter((r) => !r.hueso || clock - r.t0 <= 3600);
    for (const r of restos) { r.x += r.vx * dt; r.y += r.vy * dt; r.vz -= 260 * dt; r.z = Math.max(0, r.z + r.vz * dt); if (r.z === 0) { r.vx *= 0.82; r.vy *= 0.82; r.vr *= 0.8; if (r.vz < -30) r.vz = -r.vz * 0.35; else r.vz = 0; } r.rot += r.vr * dt; }
    if (restos.length > 160) restos.splice(0, restos.length - 160); pasoVuelos(dt); // las astillas se quedan en el piso de la sala
    if (diferidos.length) { const ya = diferidos.filter((x) => clock >= x.t); diferidos = diferidos.filter((x) => clock < x.t); if (yo.hp > 0 || GR) for (const x of ya) x.f(); }
    if (soyHost) for (const m of new Set(objetivos().map(raiz))) for (const k of ['quema', 'vene']) { const q = m[k]; if (!q || clock < q.sig || m.muerto) continue; q.n--; q.sig = clock + 450; if (q.n <= 0) m[k] = null; dañar(m, q.d, 0, 0, false); }
    if (yo.hojas && yo.rodar) for (const m of objetivos()) if (!yo.hojas.has(raiz(m)) && Math.hypot(m.x - yo.x, m.y - yo.y) < m.r + 14) { yo.hojas.add(raiz(m)); vfx('hojas', m.x, m.y - 8, 0.5); dañar(m, F.dano * 0.6, Math.atan2(m.y - yo.y, m.x - yo.x), 6); }
    if (soyHost) for (let i = 0; i < ene.length; i++) for (let k = i + 1; k < ene.length; k++) { const a = ene[i], b = ene[k]; if (a.muerto || b.muerto || a.bajo || b.bajo || a.k === 'H' || b.k === 'H') continue; const d = dist(a, b), mm = a.r + b.r; if (d < mm && d > 0) { const p = (mm - d) / 2, ux = (a.x - b.x) / d, uy = (a.y - b.y) / d; a.x += ux * p; a.y += uy * p; b.x -= ux * p; b.y -= uy * p; chocar(a, a.r); chocar(b, b.r); } }
    if (soyHost) ene = ene.filter((e) => !e.muerto || clock - e.muerto < 700);
    if (clock > (paso.gru ??= clock + 2500)) { paso.gru = clock + 2200 + Math.random() * 2800; const vivos = ene.filter((m) => !m.muerto && !m.prac && !m.naciendo && !'gPOMVSH'.includes(m.k) && !sonMuere(m.k) && !(m.pack != null && m.dormido)); if (vivos.length) { const m = vivos[Math.floor(Math.random() * vivos.length)]; son(ENEM[m.k].gru || 'zgru', 0.75); } }
    if (maz !== 'catedral' && jefe && !jefe.muerto && !jefe.entrando && clock > (jefe.queja ??= clock + 3500)) { if (jefe.st === 'piensa' || jefe.st === 'aturdido') { jefe.queja = clock + 4500 + Math.random() * 5000; son('jqueja', 0.75, jefe.otro === 'demonio' ? 0.55 : 1); } }
    pasoSuelta(dt); if (jefe?.mem) cosasDelRey(); if (jefe?.obra) murallas();
    if (jefe && !jefe.muerto) { if (jefe.mem) traerMemoria(); if (soyHost) { if (GR) yo = blancoDe(jefe); try { if (clock >= paradoJT) conTurno(claveJefe(jefe, maz), () => iaJefe(dt)); } finally { yo = YO; } } if (!jefe.entrando && !enIntro() && jefe.st !== 'aturdido' && !jefe.abierto && !jefe.bajo && !jefe.hoyo && !(jefe.z > 14) && !jefe.coloso && !suyo()?.toca && (dist(jefe, yo) < jefe.r + 6 || (jefe.cuerpo && dist(jefe.cuerpo, yo) < 14))) herirme(1, jefe); { const f = !(yo.rodar && clock - yo.rodar.t0 < 250) && yo.hp > 0 && tiron(jefe, yo, clock, jefe.st === 'aspira' ? bloques().map(cajaDe) : undefined); if (f) { yo.x += f[0] * dt; yo.y += f[1] * dt; if (!otros.demonio.enFoso()) chocar(yo, 6); } } }
    cocina.paso(fase === 'olas'); canones.paso(dt, fase === 'olas'); if (pijama()) sueno.paso(); suyo()?.paso(dt);
    // balas
    const tapan = bloques();
    for (const b of balas) {
      if (b.espera && clock < b.espera) continue; // bala del anfitrión: sale cuando su monstruo la dispara en tu pantalla
      { const v = b.mia || b.fantasma ? dt : dt * plato.balas(); b.x += b.vx * v; b.y += b.vy * v; }
      let fuera = clock - b.t0 > b.vida || (salaAct()?.foso ? b.x < -30 || b.x > W + 30 || b.y < 24 || b.y > H + 44 : b.x < 10 || b.x > W - 10 || b.y < T - 4 || b.y > H - 10); // en la caverna no hay murallas donde chocar: se pierden de vista
      if (b.gira && b.gira !== true) b.giro = (clock - b.t0) / 1000 * b.gira;
      if (b.bota > 0 && !b.mia) { const x = clamp(b.x, X0 + 2, X1 - 2), y = clamp(b.y, Y0 - 8, Y1 - 2); if (x !== b.x || y !== b.y) { if (x !== b.x) b.vx = Math.sign(x - b.x) * Math.abs(b.vx); if (y !== b.y) b.vy = Math.sign(y - b.y) * Math.abs(b.vy); b.x = x; b.y = y; b.bota--; son('jpisa', 0.25, 1.8); brillo('humo', x, y, 0.35, {ms: 26}); fuera = false; } } // la albóndiga rebota en los muros
      if (!b.libre) { for (const [px, py] of PILARES) if (Math.hypot(b.x - px, b.y - (py - 10)) < 8) fuera = true;
      for (const q of murosAct()) if (enRect([b.x, b.y + 4], q)) fuera = true;
      for (const q of barrotes()) if (enRect([b.x, b.y + 4], q)) fuera = true;
      for (const q of deco) if (enRect([b.x, b.y + 4], q.caja)) { fuera = true; if (b.mia && !b.fantasma) golpearDeco(q); else if (!b.mia && soyHost) luzCat.vela(q, false); }
      for (const o of tapan) if (o.hp > 0 && enRect([b.x, b.y + 4], cajaDe(o)) && (b.mia || o.tipo !== 'lapida' || clock - b.t0 > 210)) { if (b.mia && !b.fantasma && !fuera) romper(o); fuera = true; } } // lo que sale de una lápida no choca con ella
      if (fuera && b.mia && !b.tajo && !b.hoja && !b.alma && clock - b.t0 <= b.vida) SONA.muro(b.fam, b.fantasma ? 0.4 : 1); // el tiro que da en la pared
      if (b.fantasma) { if (fuera) { b.fin = 1; if (SK.esTiro(b.fam)) SK.impacto(b.x, b.y, b.a, b.fam, b.q, clock, true); } continue; } // disparo de un compañero: solo se ve
      if (b.alma) { const vivos = objetivos(); let obj = null, bd = 1e9; for (const e of vivos) { const k = Math.hypot(e.x - b.x, e.y - b.y); if (k < bd) { bd = k; obj = e; } } const tx = obj ? obj.x : yo.x, ty = obj ? obj.y - 8 * (obj.esc || 1) : yo.y - 10, aa = Math.atan2(ty - b.y, tx - b.x), sp = Math.min(260, 90 + (clock - b.t0) * 0.35); b.vx += (Math.cos(aa) * sp - b.vx) * Math.min(1, dt * 6); b.vy += (Math.sin(aa) * sp - b.vy) * Math.min(1, dt * 6); b.a = Math.atan2(b.vy, b.vx);
        if (obj && Math.hypot(b.x - tx, b.y - ty) < obj.r + 4) { dañar(obj, b.dano, b.a, 4, false); brillo('chispaA', b.x, b.y, 0.7); b.fin = 1; if (yo.hp > 0 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + 0.25); flotar('+¼', yo.x, yo.y - 24, '#c9b6e8'); } son('g-curar', 0.35); }
        else if (!obj && Math.hypot(b.x - tx, b.y - ty) < 8) { b.fin = 1; if (yo.hp > 0 && yo.hp < yo.max) { yo.hp = Math.min(yo.max, yo.hp + 0.25); flotar('+¼', yo.x, yo.y - 24, '#c9b6e8'); } vfx('magia', yo.x, yo.y - 12, 0.5); son('g-curar', 0.35); }
        if (clock - b.t0 > b.vida) b.fin = 1; continue; }
      if (b.hoja) { pasoHoja(b, dt); continue; }
      if (b.tajo) { if (b.fuego2 && clock - (b.fT || 0) > 70) { b.fT = clock; brasasL.push({x: b.x, y: b.y + 9, t0: clock, k: 0.2}); } for (const e of objetivos()) if (!b.tajo.has(raiz(e)) && Math.hypot(b.x - e.x, b.y - (e.y - 8 * e.esc)) < e.r + b.r + 2) { b.tajo.add(raiz(e)); if (b.fuego2) prender(e, {n: 3, sig: clock + 450, d: Math.max(0.3, b.dano * 0.15)}); dañar(e, b.dano, b.a, 5, false); vfx('crit', e.x, e.y - 8, 0.5); acerto(30); }
        if (clock - b.t0 > b.vida || b.x < 14 || b.x > W - 14 || b.y < T || b.y > H - 12) { b.fin = 1; fxAdd('impacto', {x: b.x, y: b.y, dur: 260}); } continue; }
      if (b.mia) { for (const e of objetivos()) if (!b.hit?.has(raiz(e)) && Math.hypot(b.x - e.x, b.y - (e.y - 8 * e.esc)) < e.r + b.r + 2) { if (devuelve(e, b.a)) { devolverTiro(e, b); break; } const tiro = SK.esTiro(b.fam); golpePeso = b.peso ?? null; golpeFuerte = b.peso >= 2.4; pegaCon = b.fam || null; dañar(e, b.dano + (b.cerca && Math.hypot(b.x - b.ox, b.y - b.oy) <= FAM[b.fam].cerca + e.r ? b.cerca : 0), b.a, F.empuje || 6); golpePeso = pegaCon = null; golpeFuerte = false; b.alDar?.(e); if (tiro) { if (!b.radio) SK.impacto(b.x, b.y, b.a, b.fam, b.q, clock); } else vfx(b.fam === 'arco' ? 'flecha' : b.fam === 'baston' ? 'magia' : 'golpe', b.x, b.y, b.fam === 'tirador' ? 0.4 : 0.6, {flip: Math.cos(b.a) < 0}); acerto(0); if (b.polvora) { b.polvora = false; reventar(e.x, e.y, b.dano * bv('polvora')); } if (b.pasa > 0) { b.pasa--; (b.hit ||= new Set()).add(raiz(e)); } else if (!rebotar(b, e)) fuera = true; break; }
        for (const j of jarrones) if (j.hp > 0 && !alto(j) && Math.hypot(b.x - j.x, b.y - j.y + 6) < 8) { romper(j); if (b.fam !== 'fusil') fuera = true; }
        { const it = salaAct()?.interruptor; if (it && b.mia && Math.hypot(b.x - it[0], b.y - (it[1] - 8)) < 12) { pegarInterruptor(); fuera = true; } }
        for (let i = 0; i < (salaAct()?.campanas || 0); i++) if (Math.hypot(b.x - PILARES[i][0], b.y - PILARES[i][1] + 12) < 12) { tocarCampana(i); fuera = true; } }
      else if (Math.hypot(b.x - yo.x, b.y - (yo.y - 8)) < 7 && herirme(fase === 'jefe' || fase === 'victoria' ? b.dano : b.dano * 0.5, b)) { fuera = !b.libre; balaEstado(b); } // en las hordas cada bala quita medio corazón
      if (fuera) { b.fin = 1; if (b.spr && CUADROS[b.spr]) { if (b.spr !== 'corona') { brillo('humo', b.x, b.y, 0.3, {ms: 24}); if (!salaAct()?.foso) vfx('vasija', b.x, b.y, 0.25); } if (b.spr === 'hueso' && soyHost && jefe?.mem && !jefe.muerto && Math.random() < 0.6) dejarHueso(jefe, clamp(b.x, X0 + 4, X1 - 4), clamp(b.y + 8, Y0 + 4, Y1 - 4)); continue; } if (b.spr) { efc.push({k: 'estalla', x: b.x, y: b.y + 6, t0: clock, dur: 320, esc: 0.5}); continue; } if (b.flecha) vfx('flecha', b.x, b.y, 0.6, {flip: Math.cos(b.a) < 0}); else if (b.fuego) vfx('fuego', b.x + 8, b.y, 0.3, {desde: 300}); else if (b.mia && SK.esTiro(b.fam)) SK.impacto(b.x, b.y, b.a, b.fam, b.q, clock, true); else fxAdd('impacto', {x: b.x, y: b.y, dur: 240}); if (b.radio) revientaTiro(b); }
    }
    balas = balas.filter((b) => !b.fin);
    pasoGrietas(); trampasPaso(dt); pasoFractura();
    // marcas del jefe (avisos que pegan)
    for (const mk of marcas) {
      if (mk.tipo === 'laser') { pasoLaser(mk); continue; }
      if (mk.sigue && !mk.fijo && clock >= mk.t0) { mk.fijo = 1; mk.x = clamp(yo.x + (yo.kx || 0) * 0.05, X0, X1); mk.y = yo.y; }
      if (!mk.pego && clock >= mk.t0 + mk.dur) { mk.pego = clock; { const inf = maz === 'infierno';
        if (mk.tipo === 'rayo') brillo('pilar', mk.x, mk.y + 4, 1, {ms: 42});
        else if (mk.tipo === 'circulo') { brillo(inf ? 'ondaFuego' : 'ondaPolvo', mk.x, mk.y, mk.r / 60, {crece: 1.3, ms: 16}); brillo(inf ? 'brasa' : 'humo', mk.x, mk.y, mk.r / 30, {ms: 35}); }
        else if (mk.tipo === 'filo') vfx('giro', mk.x, mk.y - 10, mk.r / 50); // un tajo en redondo, sin polvareda
        else if (mk.tipo === 'roca') brillo('humo', mk.x, mk.y, 0.6, {ms: 30});
        else if (mk.tipo === 'pilar' && maz !== 'grieta') brillo(inf ? 'columnaFuego' : 'columnaAzul', mk.x, mk.y + 4, 0.9, {ms: 45});
        else if (mk.tipo === 'canon') { if (mk.obus) { for (const o of jarrones) if (o.hp > 0 && !alto(o) && Math.hypot(o.x - mk.x, o.y - mk.y) < mk.r + 4 && soyHost) romper(o); if (soyHost) for (const o of ene) if (!o.muerto && o.k !== 'A' && Math.hypot(o.x - mk.x, o.y - mk.y) < mk.r) dañar(o, 3, Math.atan2(o.y - mk.y, o.x - mk.x), 6, false); } brillo('humo', mk.x, mk.y, 0.9, {ms: 30}); brillo('nubeOro', mk.x, mk.y - 4, 0.5, {ms: 30}); }
        else if (mk.tipo === 'salsa') { vfx('fuego', mk.x, mk.y - 4, 0.45, {desde: 250}); son('g-explosion', 0.25, 1.8); }
        else if (mk.tipo === 'bomba') { brillo('nubeR', mk.x, mk.y, 0.8, {ms: 30}); brillo('ondaFuego', mk.x, mk.y, 0.4, {crece: 1, ms: 16}); } } if (!mk.sinDano && Math.hypot(yo.x - mk.x, yo.y - mk.y) < mk.r + 4) { if ((mk.tipo === 'circulo' || mk.tipo === 'pilar' || mk.tipo === 'arco') && clock - yo.rodarT < 380) flotar('¡Esquivado!', yo.x, yo.y - 26, '#bfe3ff'); else herirme(mk.dano, mk, 600, mk.tipo === 'circulo' || mk.tipo === 'pilar' || mk.tipo === 'arco', mk.est); } if (mk.tipo === 'bomba') { efc.push({k: 'estalla', x: mk.x, y: mk.y + 8, t0: clock, dur: 400, esc: 1}); son('c-bomba', 0.6); temblor = Math.max(temblor, 2); } if (mk.tipo === 'rayo') { efc.push({k: 'rayo', x: mk.x, y: mk.y + 6, t0: clock, dur: 420, esc: 1}); son('c-rayo', 0.8); temblor = Math.max(temblor, 3); } if (mk.tipo === 'roca') { vfx('vasija', mk.x, mk.y, 0.5); vfx('aterriza', mk.x, mk.y, 0.4); } if (mk.tipo === 'arco') { fxAdd('impacto', {x: mk.x, y: mk.y - 4, dur: 240}); brillo('humo', mk.x, mk.y - 2, 0.5, {ms: 30}); } if (mk.tipo === 'pilar') vfx('pico', mk.x, mk.y + 2, 0.32); if (mk.tipo !== 'circulo' && mk.tipo !== 'bomba' && mk.tipo !== 'rayo') { son(mk.tipo === 'roca' ? 'jroca' : mk.tipo === 'pilar' ? 'jpilar' : 'jgolpe', 0.6); temblor = Math.max(temblor, 2); } }
    }
    marcas = marcas.filter((mk) => mk.tipo === 'laser' ? clock < mk.t0 + mk.dur + mk.vive : !mk.pego || clock - mk.pego < (mk.tipo === 'pilar' ? 450 : 250));
    // anillos del golpe: si ruedas cuando te alcanzan (o justo antes), los cruzas sin daño
    ondas = ondas.filter((o) => !o.fin);
    temblor *= 0.88;
  }
  // fin de la partida: caíste (se pagan los pisos de la etapa), te retiraste o ganaste el descenso
  // ---------- grupo (como Soul Knight / Isaac) ----------
  // El anfitrión corre los monstruos, el jefe y sus balas; cada uno mueve a su personaje al instante y decide los golpes
  // que recibe con lo que ve. Los demás y los monstruos se dibujan RETRASO ms atrás, interpolados.
  const amigos = new Map(); // puesto -> compañero {x, y, a, flip, hp, max, golpeT, w, cai, po, sigo, b: búfer}
  const enviados = new WeakSet(); // lo que el anfitrión ya mandó (balas, marcas, ondas, charcos, efectos)
  let evs = [], ultYo = 0, ultSnap = 0, eid = 0, pidioSala = 0, caidosT = 0;
  const evento = (e) => { if (GR && evs.length < 60) evs.push(e); };
  const gsend = (d) => dep.send({t: 'g', d});
  const r1 = (v) => Math.round(v * 10) / 10;
  const amigosVivos = () => [...amigos.values()].filter((g) => g.hp > 0 && !g.cai);
  const porId = (id) => (id === 'j' ? jefe : ene.find((e) => e.id === id)) || null;
  // a quién persigue cada monstruo: al más cercano de los que están de pie (cambia cada 1,5-3 s)
  function blancoDe(m) {
    const vivos = [...(YO.hp > 0 && !YO.caido ? [YO] : []), ...amigosVivos()];
    if (!vivos.length) return YO;
    if (!m._bl || !vivos.includes(m._bl) || clock > (m._blT || 0)) { m._blT = clock + 1500 + Math.random() * 1500; m._bl = vivos.reduce((a, b) => (dist(b, m) < dist(a, m) ? b : a)); }
    return m._bl;
  }
  // un monstruo del anfitrión le pegó a un compañero: se le avisa y su teléfono decide (si rodaba, no le pegó)
  function herirAmigo(g, d, de, suelo, est) { evento({k: 'hr', a: g.puesto, d, x: de ? r1(de.x) : g.x, y: de ? r1(de.y) : g.y, id: de?.id, suelo: suelo ? 1 : 0, est, q: culpable({de, est, jefe, turno: quienVa, maz}) || undefined}); return false; }
  // golpe de un invitado a un monstruo del anfitrión
  function dañarRed(e, d, a, emp, qu, au, ex, pz, ve) {
    if (!e || e.muerto) return; if (NUEVOS[e.k]) { d = recibeBicho(JN, e, d, a, pz != null); if (!d) return; } if (+pz > 0) cansar(e, Math.min(12, +pz));
    if (e.trono > 0) e.trono -= d / REY.trono.cuerpo; if (e.jefe && !e.coloso) d = corazaJefe(e, d, clock, e.st === 'aturdido' || !!e.abierto);
    e.hp -= d; e.hurt = clock; if (pz != null) sueno.suena(e, 'espada', e.hp <= 0);
    if (!e.jefe) { e.kx = Math.cos(a) * emp * 12; e.ky = Math.sin(a) * emp * 12; }
    if (qu && typeof qu === 'object') e.quema = {n: qu.n | 0, sig: clock + 450, d: +qu.d || 0.3};
    if (ve && typeof ve === 'object') e.vene = {n: ve.n | 0, sig: clock + 450, d: +ve.d || 0.2};
    if (au) e.aturde = Math.max(e.aturde || 0, clock + 650);
    if (ex && typeof ex === 'object') { if (ex.h) { congelar(e, 1200); } if (ex.l) e.lentoT = clock + 2000; if (ex.m) e.miedoT = clock + 2000; if (ex.z) e.mareoT = clock + 1500; if (+ex.b > 0) e.boche = Math.min(60, +ex.b); }
    if (d > 0) flotar(String(Math.round(d * 10) / 10).replace('.', ','), e.x, e.y - 22 * (e.esc || 1), '#d8dcef');
    fxAdd('estallido', {x: e.x, y: e.y - 9 * (e.esc || 1), dur: 160, a, s: 0.9, sem: Math.random() * 6});
    if (e.hp <= 0) morir(e);
  }
  function irSalaGrupo(id, por) { if (cambio || fase !== 'libre' || id === salaId) return; evento({k: 'sala', id, por}); cambio = {t0: clock, id, por, hecho: false}; son('paso', 0.5); }
  function pedirSala(id, por) {
    if (soyHost) irSalaGrupo(id, por);
    else if (clock - pidioSala > 600) { pidioSala = clock; evento({k: 'pu', id, por}); }
  }
  function revivir(hp = 2) { yo.hp = Math.min(yo.max, hp); yo.caido = 0; yo.muerto = 0; yo.revive = 0; yo.inv = clock + 1500; flotar('¡De pie!', yo.x, yo.y - 30, '#9be7a0', true); son('g-curar', 0.6); }
  // cada cuadro: caído (te levanta quien se queda a tu lado 2 s), todos caídos, portal del grupo y lo que se manda
  function pasoGrupo(dt) {
    if (!GR || !run) return;
    for (const g of amigos.values()) { const q = !g.lejos && bufEn(g.b, clock - RETRASO); if (q) { g.x = q[0]; g.y = q[1]; } }
    if (yo.caido) {
      const cerca = amigosVivos().some((g) => Math.hypot(g.x - yo.x, g.y - yo.y) < 20);
      yo.revive = cerca ? (yo.revive || 0) + dt * 1000 : Math.max(0, (yo.revive || 0) - dt * 500);
      if (yo.revive >= 2000) revivir();
      if (!amigosVivos().length) { caidosT ||= clock; if (clock - caidosT > 1200 && fase !== 'derrota') { fase = 'derrota'; faseT = clock; musica('derrota'); } } else caidosT = 0;
    }
    // portal: se cruza cuando todos los que están de pie están encima (los caídos van con el grupo)
    if (soyHost && portal && !portal.usado && !portal.espera && !cambio && fase === 'libre' && clock - portal.t0 > 700) {
      const de = [...(YO.hp > 0 ? [YO] : []), ...amigosVivos()], encima = (g) => (g === YO ? !eleccion && Math.hypot(yo.x - portal.x, yo.y - portal.y) < 13 : g.po);
      if (de.length && de.every(encima)) { portal.usado = 1; if (portal.jefe || maz === 'guarida') evento({k: 'portal'}); cruzarPortal(); }
    }
    if (luegoPortal && !eleccion && !cambio && !fin) { luegoPortal = false; if (portal) cruzarPortal(); }
    // tras el jefe: bajan cuando todos los que siguen eligieron seguir
    if (soyHost && yo.sigo && amigosVivos().every((g) => g.sigo) && [...amigos.values()].every((g) => g.sigo || g.cai)) { evento({k: 'baja'}); bajarJuntos(); }
    const t = performance.now();
    if (t - ultYo > YO_MS || evs.length > 20) {
      ultYo = t;
      gsend({k: 'p', c0: Math.round(clock), x: r1(yo.x), y: r1(yo.y), a: Math.round(yo.a * 100) / 100, f: yo.flip ? 1 : 0, hp: yo.hp, mx: yo.max, r: yo.rodar && clock - yo.rodar.t0 < 250 ? 1 : 0, rd: yo.rodar ? Math.sign(yo.rodar.dx) : 0, bp: puestasDe(bend, famAct),
        c: yo.corre ? 1 : 0, w: w?.k || null, g: Math.round(yo.golpeT), cb: yo.combo, cai: yo.caido ? 1 : 0, po: portal && !eleccion && Math.hypot(yo.x - portal.x, yo.y - portal.y) < 13 ? 1 : 0, sigo: yo.sigo ? 1 : 0, s: salaId, p: piso, ev: evs, ...(soyHost ? {cm: camino || 0, li: [...limpias], pj: portal?.jefe && portal.usado ? 1 : 0, ...(otros.demonio.enFoso() ? {dm: 1} : {})} : {}), ...(yo.salto ? {z: Math.round(altoSalto())} : {})});
      evs = [];
    }
    if (soyHost && t - ultSnap > CADA_MS) { ultSnap = t; mandarFoto(); }
  }
  // la foto del anfitrión: monstruos y jefe tal cual, la fase y todo lo nuevo que pega (balas, marcas, ondas, charcos, efectos)
  function mandarFoto() {
    const nuevo = (arr, filtro = () => true) => arr.filter((o) => !enviados.has(o) && filtro(o)).map((o) => { enviados.add(o); return limpio(o); });
    for (const e of ene) if (e.id == null) e.id = ++eid;
    if (jefe) jefe.id = 'j';
    const d = {k: 'e', c: Math.round(clock), f: fase, s: salaId, p: piso, e: ene.map((e) => limpio(e)), j: jefe ? limpio(jefe) : null,
      b: nuevo(balas, (b) => !b.mia && !b.remoto), m: nuevo(marcas), o: nuevo(ondas), ba: nuevo(babas), ef: nuevo(efc)};
    let s = JSON.stringify({t: 'g', d});
    while (s.length > 15500 && d.b.length) { d.b.length = Math.floor(d.b.length / 2); s = JSON.stringify({t: 'g', d}); }
    dep.send({t: 'g', d});
  }
  // invitado: llega la foto del anfitrión
  function recibirFoto(d) {
    clock = ajustarReloj(clock, d.c);
    if (d.p !== piso || d.s !== salaId || cambio) return;
    if ((fase === 'cerrando' || fase === 'olas' || fase === 'jefe') && d.f === 'libre' && rejas >= 1 && !d.e.some((e) => !e.muerto)) {} // la limpieza llega como evento
    const vistos = new Set();
    for (const o of d.e) {
      vistos.add(o.id); let e = ene.find((x) => x.id === o.id); const {x, y, muerto, ...resto} = o;
      if (!e) { e = {...o, muerto: 0, _b: []}; ene.push(e); }
      Object.assign(e, resto); e._b ||= []; bufPush(e._b, d.c, x, y);
      if (muerto && !e.muerto) morir(e);
    }
    ene = ene.filter((e) => vistos.has(e.id));
    if (d.j && (d.j.otro === 'demonio') === !!otros.demonio.enFoso()) { // el demonio y el Chef caído nunca se mezclan
      const {x, y, muerto, ...resto} = d.j;
      if (!jefe) { jefe = {...d.j, muerto: 0, _b: []}; if (!d.j.muerto && !d.j.otro?.startsWith('demo')) empezarIntro(); }
      Object.assign(jefe, resto); jefe._b ||= []; bufPush(jefe._b, d.c, x, y);
      if (muerto && !jefe.muerto) morir(jefe);
    }
    const t0 = (o) => ({...o, t0: o.t0 + RETRASO, remoto: 1});
    for (const b of d.b || []) { const nb = t0(b); nb.espera = nb.t0; balas.push(nb); enviados.add(nb); }
    for (const mk of d.m || []) { const n = t0(mk); marcas.push(n); enviados.add(n); }
    for (const o of d.o || []) { const n = t0(o); ondas.push(n); enviados.add(n); }
    for (const o of d.ba || []) { const n = {...t0(o), hasta: o.hasta + RETRASO}; babas.push(n); enviados.add(n); }
    for (const o of d.ef || []) { const n = t0(o); efc.push(n); enviados.add(n); }
  }
  // invitado: los monstruos y el jefe se dibujan RETRASO ms atrás, entre dos fotos
  function interpolar() {
    const t = clock - RETRASO;
    for (const e of [...ene, ...(jefe ? [jefe] : [])]) { const p = e._b && bufEn(e._b, t); if (p) { e.x = p[0]; e.y = p[1]; } }
  }
  function recibirG(de, d) {
    if (!GR || !d || typeof d !== 'object') return;
    if (d.k === 'e') { if (!soyHost && de === GR.host) recibirFoto(d); return; }
    if (d.k !== 'p') return;
    let g = amigos.get(de);
    const m = GR.m[de];
    if (!g) { g = {puesto: de, x: d.x, y: d.y, kx: 0, ky: 0, b: [], name: m?.name || '', look: m?.look || null, golpeT: -1e9}; amigos.set(de, g); }
    if (d.p !== piso || d.s !== salaId) { g.lejos = 1; g.b = []; } else g.lejos = 0;
    bufPush(g.b, d.c0, d.x, d.y);
    Object.assign(g, {a: d.a, flip: !!d.f, hp: d.hp, max: d.mx, r: d.r, rd: d.rd, bp: limpiarPuestas(d.bp), c: d.c, w: d.w, cai: d.cai, po: d.po, sigo: d.sigo, cb: d.cb, s: d.s, z: +d.z || 0});
    if (d.g > g.golpeT + 1) g.golpeT = d.g;
    for (const ev of Array.isArray(d.ev) ? d.ev : []) eventoDe(de, g, ev);
    if (!soyHost && de === GR.host) alcanzar(d);
  }
  // Si se te cortó la conexión un momento te perdiste avisos del anfitrión (bajaron, cambiaron de sala, limpiaron, cayó el
  // jefe). Cada mensaje suyo dice dónde va: si tú no estás ahí, lo alcanzas en vez de quedarte solo en otro piso.
  let atrasoT = 0;
  function alcanzar(d) {
    if (d.dm && d.p === piso && d.s === salaId && !cambio && !fin && salaAct()?.tipo === 'jefe' && !otros.demonio.enFoso()) otros.demonio.cayo(); // el anfitrión ya está con El Hambre
    const enPiso = d.p === piso, li = (Array.isArray(d.li) ? d.li : []).filter((id) => ['pelea', 'elite', 'portal', 'reto', 'rescate', 'jefe'].includes(mapa?.salas[id]?.tipo)); // altares, cofres y tiendas son de cada uno
    if (!run || fin || cambio || !mapa || salaId < 0 || fase === 'derrota' || !Number.isInteger(d.p) || !(d.s >= 0)) { atrasoT = 0; return; }
    if (enPiso) for (const id of li) if (id !== salaId && mapa.salas[id] && !limpias.has(id)) { limpias.add(id); visitadas.add(id); if (mapa.salas[id].tipo === 'jefe') jefeFin = true; }
    const aqui = enPiso && d.s === salaId, tipo = salaAct()?.tipo, limpio = aqui && li.includes(salaId) && !limpias.has(salaId);
    if (aqui && !limpio) { atrasoT = 0; if (d.pj && portal?.jefe && !portal.usado && !eleccion) { portal.usado = 1; cruzarPortal(); } return; }
    atrasoT ||= performance.now(); if (performance.now() - atrasoT < (limpio ? 4000 : 900)) return; // lo normal llega como evento; esto es solo si se perdió
    atrasoT = 0;
    if (limpio) { ene = []; if (tipo === 'jefe') { finJefe(); jefe = null; } else limpiarSala(); return; }
    eleccion = null; luegoPortal = false; yo.inv = Math.max(yo.inv || 0, clock + 2000);
    if (enPiso) { cambio = {t0: clock, id: d.s, por: null, hecho: false}; return; }
    if (d.p > piso) { // tu partida también avanza en el servidor
      if (etapaDe(d.p).etapa !== etapaDe(piso).etapa) enviar('jefe', {t: 'calabozoEtapa', id: run, seguir: true, armas: [...mochila.armas], bend: {...bend}, hp: yo.hp});
      if ((d.p - 1) % PISOS_ETAPA) enviar('piso', {t: 'calabozoPiso', id: run, piso: d.p - 1});
    }
    yo.sigo = 0; portal = null; bendJefe = null; caminoSig = CAMINOS[d.cm] ? d.cm : null; cambio = {t0: clock, piso: d.p, hecho: false};
  }
  function eventoDe(de, g, ev) {
    switch (ev.k) {
      case 'hr': if (ev.a === GR.yo && !yo.caido) { const quien = porId(ev.id) || {x: ev.x, y: ev.y, quien: ev.q || undefined}; herirme(ev.d, quien, undefined, !!ev.suelo, ev.est); } break;
      case 'dn': if (soyHost) dañarRed(porId(ev.id), +ev.d || 0, +ev.a || 0, +ev.emp || 0, ev.qu, ev.au, ev.ex, ev.pz, ev.ve); break;
      case 'qb': { const e = porId(ev.id); if (e && !soyHost) fxAdd('quiebre', {x: e.x, y: e.y - 22 * (e.esc || 1), dur: 420, sigue: e}); break; }
      case 'sala': if (de === GR.host && !cambio && ev.id !== salaId) { fase = 'libre'; cambio = {t0: clock, id: ev.id, por: ev.por, hecho: false}; son('paso', 0.5); } break;
      case 'pu': if (soyHost) irSalaGrupo(ev.id, ev.por); break;
      case 'limpia': if (de === GR.host && ev.id === salaId && fase !== 'libre') { ene = []; limpiarSala(); } break;
      case 'portal': if (de === GR.host && portal && !portal.usado) { portal.usado = 1; if (eleccion) luegoPortal = true; else cruzarPortal(); } break;
      case 'elige': if (de === GR.host) decir(`${g.name || 'El anfitrión'} elige el camino…`, 6000); break;
      case 'camino': if (de === GR.host && ev.p === piso) { eleccion = null; bajarPor(ev.c); } break;
      case 'reto': if (ev.s === salaId) empezarReto(); break;
      case 'baja': if (de === GR.host) bajarJuntos(); break;
      case 'muro': abiertas.add(ev.id); break;
      case 'cf': if (de === GR.host && ev.s === salaId && !cofre) cofre = {x: ev.x, y: ev.y, abierto: 0, duende: 1, q: ev.q}; break;
      case 'cr': if (!g.lejos) aterrizar(0, !!ev.p, +ev.x || 0, +ev.y || 0, true); break;
      case 'esc': { const m = porId(ev.id); if (m) { m.escapo = 1; brillo('humo', m.x, m.y - 6, 0.9, {ms: 30}); } } break;
      case 'jr': if (ev.p === piso) { const lista = ev.s === salaId ? jarrones : jarrosDe.get(ev.s), j = lista?.find((o) => o.i === ev.i);
        if (j) { if (j.hp > 0) { if (ev.s === salaId) romper(j, true); else j.hp = j.tipo === 'caja' && j.hp > 1 ? j.hp - 1 : 0; } }
        else if (!lista) { const k = ev.s + ':' + ev.i; rotosLejos.set(k, (rotosLejos.get(k) || 0) + 1); } } break;
      case 'oh': if (ev.s === salaId) abrirOla(ev.n | 0); break;
      case 'pz': if (ev.p === piso) { if (ev.s === salaId) { if (!trampas.rotas.has(ev.q) && !trampas.pisa.has(ev.q)) trampas.pisa.set(ev.q, clock); } else { if (!rotasDe.has(ev.s)) rotasDe.set(ev.s, new Set()); rotasDe.get(ev.s).add(ev.q); } } break;
      case 'cv': if (!g.lejos && COSAS[ev.c]) { efectoCosa(ev.c, +ev.x || 0, +ev.y || 0, ev.ox != null ? [+ev.ox, +ev.oy] : null); if (ev.c === 'paraguas') g.paraT = clock + COSAS.paraguas.ms; } break;
      case 'ac': cocina.red(ev.l); break;
      case 'kn': canones.red(ev); break;
      case 'fh': femur.red(ev); break;
      case 'cp': suyo()?.red?.(ev); break;
      case 'ds': if (ev.s === salaId) dulcesSuenos(); break;
      case 'vl': luzCat.vela(luzCat.velaEn(ev.x, ev.y), !!ev.on, false); break;
      case 'sa': if (soyHost && ev.x != null) { const q = deco.find((d) => d.tipo === 'sarcofago' && d.sx === ev.x); if (q) golpearSarcofago(q); } break;
      case 'lx': for (const l of marcas) if (l.n === ev.n) l.vive = l.dur = 0; break;
      case 'at': if (!g.lejos) { const FF = FAM[ev.fam] || F; if (FF.tipo !== 'disparo' && FF.tipo !== 'hechizo') fxAdd('corte', {x: g.x, y: g.y - 9, a: ev.a, combo: ev.g ? 3 : (ev.cb || 0) % 2 + 1, dur: 240, fam: ev.fam, q: ev.q, es: ev.es, geo: geoGolpe(ev.fam, ev.es, {gracia: !!ev.g, salida: !!ev.sa})}); SONA.sale(ev.fam, ev.es, {fuerte: !!ev.g, vol: 0.4}); } break;
      case 'tiro': if (!g.lejos) balas.push({x: ev.x, y: ev.y, ox: ev.x, oy: ev.y, vx: ev.vx, vy: ev.vy, a: ev.a, fam: ev.fam, q: ev.q, mia: true, fantasma: true, vida: ev.vida, t0: clock, r: 4, radio: 0, ...(ev.u === 't' ? {tajo: new Set(), chico: 0.8} : ev.u === 'h' ? {hoja: true} : {})}); break;
      case 'mn': case 'mo': case 'mu': if (!g.lejos) man.red(g, ev); break;
      case 'hl': if (!g.lejos) { g.hacha = lanzarHacha(g.x, g.y - 10, +ev.a || 0, clock); son('corte_fuerte', 0.35, 0.75); } break;
      case 'hc': if (g.hacha && !g.lejos) { clavarHacha(g.hacha, clock, null, !!ev.s); g.hacha.x = +ev.x || 0; g.hacha.y = +ev.y || 0; if (ev.b) g.hacha.brava = clock + HACHA.torbellino; son('jpisa', 0.3, 1.4); } break;
      case 'hp': if (g.hacha) { g.hacha.px = +ev.x || 0; g.hacha.py = +ev.y || 0; if (g.hacha.st === 'clavada') g.hacha.brava = Math.max(g.hacha.brava || 0, clock + 400); } break;
      case 'hv': if (g.hacha) g.hacha.brava = 0, llamarHacha(g.hacha, clock); break;
      case 'ha': if (g.hacha && g.hacha.st !== 'vuelve') g.hacha = null; break;
      case 'esp': if (!g.lejos) { flotar('¡' + ev.n + '!', g.x, g.y - 34, '#fff3a0', true); if (SK.esTiro(ev.f)) SK.ulti(g.x, g.y, ev.a || 0, ev.f, ev.q, clock, 320); else brillo('ondaOro', g.x, g.y - 6, 0.8, {crece: 1.6, ms: 16}); son('estrella', 0.4); } break;
    }
  }
  function bajarJuntos() { yo.sigo = 0; if (!pend.jefe && !yo.caido && !fin) {} if (yo.caido) revivir(); portal = null; cambio = {t0: clock, piso: piso + 1, hecho: false}; son('portal', 0.8); }
  // cambió el grupo: se fue alguien o cambió el anfitrión (si ahora calculo yo, los monstruos ya están aquí)
  function grupoCambio(m) {
    if (!GR || !m.g) return;
    GR.m = m.g.m;
    for (const k of [...amigos.keys()]) if (!GR.m[k] || GR.m[k].fuera) amigos.delete(k);
    if (m.g.host !== GR.host) {
      GR.host = m.g.host; const antes = soyHost; soyHost = GR.host === GR.yo;
      if (soyHost && !antes) { for (const e of ene) delete e._b; if (jefe) delete jefe._b; spawnCola = []; decir('Ahora calculas tú los monstruos', 1600); }
    }
  }
  function dibujarAmigo(g) {
    if (g.lejos) return;
    const look = g.look?.c ?? 0;
    sombra(g.x, g.y, 7); ctx.save(); if (g.z) ctx.translate(0, -g.z);
    if (g.hp <= 0 || g.cai) { ctx.globalAlpha = 0.85; drawChar(ctx, look, 2, 8, g.x, g.y, g.flip, 1); ctx.restore(); return; }
    if (g.r) { ctx.translate(g.x, g.y - 9); ctx.rotate((clock % 250) / 250 * Math.PI * 2 * (g.rd < 0 ? -1 : 1)); dibujarVestido(ctx, look, 1, 2, 0, 9, g.flip, g.bp, clock); ctx.restore(); return; }
    const sw = clock - RETRASO - g.golpeT, golpe = sw >= 0 && sw < 200, row = golpe || g.c ? 1 : 0, col = golpe ? 2 : g.c ? Math.floor(clock / 100) % 4 : Math.floor(clock / 125) % 8;
    const pb = poseManiobra(g.man, clock) || (golpe ? poseArma({a: (g.a || 0) + (Math.cos(g.a || 0) < 0 ? -1 : 1) * (sw / 200 * 2 - 1), activo: !!g.w}) : poseHacha(g.hacha, clock, g.x, g.y, g.regT)), gf = pb?.tira ? Math.cos(pb.a) < 0 : g.flip;
    dibujarVestido(ctx, look, row, col, g.x, g.y, gf, g.bp, clock); brazo(ctx, look, g.x, g.y, gf, pb, clock); ctx.restore();
  }
  // arma, nombre y vida de cada compañero (capa de pantalla, como el arma propia)
  function capaAmigos() {
    for (const g of amigos.values()) {
      if (g.lejos) continue;
      const tpl = g.w && !(g.hacha && g.hacha.st !== 'alza') && TEMPLATES[g.w], fr = tpl?.icon && G.objMap?.[tpl.icon], [x, y] = P(g.x + (Math.cos(g.a) < 0 ? -4 : 4), g.y - 6);
      const f = tpl?.tiro != null ? SK.armaTiro(tpl.tiro, 1e6, clock) : null;
      if (f && g.hp > 0 && !g.cai && !g.r) { ctx.save(); ctx.setTransform(1, 0, 0, 1, temX, temY); fx.dibujarArmaEnMano(ctx, {x, y, a: g.a || 0, fam: tpl.fam, img: f.img, fr: f.fr, agarre: f.agarre, zoom: sc, t: clock}); ctx.restore(); }
      else if (fr && !g.cai && !g.r && g.hp > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, temX, temY); fx.dibujarArmaEnMano(ctx, {x, y, a: g.a || 0, fam: tpl.fam, img: G.obj, fr, carga: 0, prepara: 0, zoom: sc, swing: 0, forja: null, t: clock}); ctx.restore(); }
      const [nx, ny] = P(g.x, g.y - 30), fs = Math.max(8, Math.round(sc * 4.5));
      pixelText(ctx, g.name || '', nx, ny, fs, {fill: g.cai ? '#e0544e' : '#fff8e6', stroke: '#10141a', px: sc / 2});
      if (g.max > 0) { const bw = sc * 14, bh = Math.max(2, Math.round(sc * 1.2)); ctx.fillStyle = '#231f30'; ctx.fillRect(Math.round(nx - bw / 2), Math.round(ny + fs * 0.4), Math.round(bw), bh); ctx.fillStyle = g.cai ? '#8f98b5' : '#e0544e'; ctx.fillRect(Math.round(nx - bw / 2), Math.round(ny + fs * 0.4), Math.round(bw * Math.max(0, g.hp) / g.max), bh); }
    }
    if (yo.caido) { const [x, y] = P(yo.x, yo.y - 10), r = sc * 11; ctx.strokeStyle = '#23202e'; ctx.lineWidth = Math.max(2, sc); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#9be7a0'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, (yo.revive || 0) / 2000)); ctx.stroke(); }
  }
  // ---------- tumbas de los demás ----------
  let tumbas = [], enPiso = null, leeT = 0, leeQ = '', leeL = [], hudFin = [0, 0], mapaIni = 1e9; // leeT: desde cuándo estás parado al lado
  function dondeCai() { const s = salaAct(); if (!s || PR || yo.hp > 0 || s.foso) return {}; const l = mapa.salas.filter((q) => q.tipo === s.tipo && !q.hecha); return {tu: {h: s.hecha || null, t: s.tipo, n: Math.max(0, l.indexOf(s)), x: Math.round(yo.x), y: Math.round(yo.y)}}; }
  function tumbaAqui() { // la de esta sala, corrida a un lugar firme y lejos de las puertas
    if (!mapa || PR || !tumbas.length || salaAct()?.foso) return null; if (enPiso?.mapa !== mapa) enPiso = {mapa, m: repartirTumbas(tumbas, piso, mapa.salas), p: new Map()}; const e = enPiso.m.get(salaId); if (!e) return null;
    let q = enPiso.p.get(salaId); if (!q) { q = {x: clamp(e.x, X0 + 18, X1 - 18), y: clamp(e.y, Y0 + 26, Y1 - 8), e}; for (const p of PUERTAS) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 48) { q.x = p.x + (q.x - p.x || 1) / (d || 1) * 48; q.y = p.y + (q.y - p.y || 1) / (d || 1) * 48; } } if (Math.hypot(q.x - CX, q.y - CY) < 34) q.x = CX + (q.x < CX ? -40 : 40); for (let i = 0; i < 6; i++) chocar(q, 9); enPiso.p.set(salaId, q); } return q;
  }
  function pintarTumba() { const q = tumbaAqui(); if (q) dibujarTumbaAmigo(ctx, q.e, q.x, q.y, maz, fase === 'libre' ? 1 : 0.72); } // en el suelo, debajo de todos: no tapa ni choca
  function leerTumba() { // sin pelea y parado al lado: la lápida (quién es y lo que dice la piedra) o lo que hay escrito en la sala
    const t = fase === 'libre' && tumbaAqui(), q = t && Math.hypot(yo.x - t.x, yo.y - t.y) <= 24 ? {x: t.x, y: t.y - 24, nom: t.e.name || 'Alguien', txt: epitafio(t.e)} : fase === 'libre' && !eleccion && !habla ? esp.lee() : null;
    if (!q) { leeT = 0; return; } if (leeQ !== q.txt || !leeT) { leeQ = q.txt; leeT = 0; leeL = Z.partir(q.txt, 190); for (let a = 182; a > 70; a -= 8) { const m = Z.partir(q.txt, a); if (m.length > leeL.length) break; leeL = m; } } // líneas parejas, sin una palabra suelta al final
    leeT ||= clock; const k = Math.min(1, (clock - leeT - 250) / 250); if (k <= 0) return;
    const [x, y] = P(q.x, q.y), l = leeL, U = Z.U, n = q.nom ? 1 : 0, an = Math.max(n ? Z.ancho(q.nom) : 0, ...l.map((r) => Z.ancho(r))) + 20, al = 8 + (l.length + n) * 13, m = (an / 2 + 4) * U; let xx = clamp(x, m, cv.width - m), y0 = Math.max(4 * U, Math.round(y - al * U)); if (y0 < hudFin[1] + 3 * U) { if (mapaIni - hudFin[0] > m * 2) xx = clamp(x, hudFin[0] + m, mapaIni - m); else y0 = hudFin[1] + 3 * U; } // no tapa los corazones ni el mapa
    ctx.save(); ctx.globalAlpha = k; Z.placa('oscuro', xx - an * U / 2, y0, an, al); if (n) Z.texto(q.nom, xx, y0 + 14 * U, {al: 'center', col: CZ.claro}); l.forEach((r, i) => Z.texto(r, xx, y0 + (14 + (i + n) * 13) * U, {al: 'center', col: n ? CZ.txt2 : CZ.claro})); ctx.restore();
  }
  function terminar(como) {
    const E = etapaDe(piso), gano = como !== 'muerto';
    fin = {gano, como, etapa: E.etapa, t0: clock, inicio, olas: gano ? PISOS_ETAPA : Math.min(PISOS_ETAPA - 1, E.n - 1)};
    if (!gano) { delete pend.jefe; delete pend.piso; if (run) enviar('fin', {t: 'calabozoFin', id: run, ...dondeCai(), ...(salaAct()?.foso ? {arma: mochila.armas.filter((id) => id !== traida).sort((a, b) => (TEMPLATES[b]?.q ?? 0) - (TEMPLATES[a]?.q ?? 0))[0] || null} : {})}); fin.panel = true; }
    run = null;
    setTimeout(() => { if (fin && !fin.panel && !fin.oculto) fin.panel = true; }, 4000);
  }
  const TIEMBLA = 700;
  function pasoCofre() { // al tocarlo tiembla, sube el tono, y recién ahí se abre
    if (!cofre.tiembla) {
      if (yo.hp <= 0 || eleccion || Math.hypot(yo.x - cofre.x, yo.y - cofre.y) >= 16) return;
      if (cofre.oferta) cofre.q = Math.max(2, ...ofertaPiso.filter((c) => c.k === 'arma').map((c) => TEMPLATES[c.id]?.q ?? 2));
      else if (cofre.q == null) { const r = Math.random(); cofre.q = r < 0.05 ? 5 : r < 0.3 ? 4 : 2; }
      cofre.tiembla = clock; cofre.tic = 0; return;
    }
    const t = clock - cofre.tiembla;
    if (t > cofre.tic * 110) { son('estrella', 0.22 + cofre.tic * 0.03, 0.8 + cofre.tic * 0.12); cofre.tic++; }
    if (t >= TIEMBLA) { revelar(); if (cofre.oferta) abrirCofre(); else abrirTesoro(); }
  }
  function revelar() { // el rayo y el golpe de sonido según la rareza
    const q = cofre.q ?? 2, x = cofre.x, y = cofre.y;
    temblor = Math.max(temblor, q >= 5 ? 7 : q >= 4 ? 4 : 2); brillo(q >= 5 ? 'ondaOro' : 'onda', x, y - 6, 0.7, {crece: q >= 4 ? 2 : 1.2, ms: 16});
    Audio.play(QSON[q] || 'raro');
    if (q >= 5) { lento(0.25, 1000); son('fanfarria'); Audio.play('legendario'); flotar('¡LEGENDARIO!', x, y - 46, '#f7c548', true); for (let i = 0; i < 8; i++) brillo('estrellaOro', x + Math.cos(i * 0.785) * 22, y - 18 + Math.sin(i * 0.785) * 12, 0.7, {ms: 30, tras: i * 60}); }
    else if (q >= 4) { flotar('¡Épico!', x, y - 42, '#c07ef0', true); for (let i = 0; i < 4; i++) brillo('estrellaAzul', x + Math.cos(i * 1.57) * 16, y - 16 + Math.sin(i * 1.57) * 8, 0.55, {ms: 28, tras: i * 70}); }
    if (cofre.oferta && q >= 5) cofre.gira = ofertaPiso.filter((c) => c.k === 'arma').sort((a, b) => (TEMPLATES[b.id]?.q ?? 0) - (TEMPLATES[a.id]?.q ?? 0))[0]?.id;
  }
  function rayoCofre(atras) { // columna de luz del color de la rareza; el arma legendaria gira encima
    const t = cofre.abierto ? clock - cofre.abierto : -1, q = cofre.q ?? 2, dur = q >= 5 ? 2600 : 1600;
    if (t < 0 || t > dur) return;
    const a = Math.min(1, t / 120) * Math.min(1, (dur - t) / 500), col = QCOL[q] || QCOL[2], x = Math.round(cofre.x), y = Math.round(cofre.y - 10), w = (q >= 5 ? 9 : q >= 4 ? 7 : 5) + Math.round(Math.sin(clock / 70));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (atras) { ctx.globalAlpha = 0.45 * a; ctx.fillStyle = col; ctx.fillRect(x - w, y - 140, w * 2, 140); ctx.globalAlpha = 0.25 * a; ctx.fillRect(x - w - 3, y - 140, w * 2 + 6, 140);
      ctx.globalAlpha = 0.8 * a; ctx.fillStyle = '#fffbe8'; ctx.fillRect(x - 1, y - 140, 2, 140);
      for (let i = 0; i < 6; i++) { const py = y - ((t * 0.09 + i * 23) % 130); ctx.fillStyle = col; ctx.globalAlpha = a * 0.9; ctx.fillRect(x - w + ((i * 7) % (w * 2)), Math.round(py), 1, 2); } }
    ctx.restore();
    if (!atras && cofre.gira && t < 1500) { const sube = Math.min(1, t / 420), gy = y - 14 - sube * 18 + Math.sin(t / 160) * 1.5;
      ctx.save(); ctx.translate(x, Math.round(gy)); ctx.scale(Math.cos(t / 95) || 0.05, 1); iconoArma(cofre.gira, 0, 0, 0.95); ctx.restore(); }
  }
  function abrirTesoro() {
    const q = cofre.q ?? 2; cofre.abierto = clock; cofres++; if (!cofre.duende) limpias.add(salaId); son('estrella'); brillo('estrellaOro', cofre.x, cofre.y - 8, 1.2, {ms: 30}); vfx('vasija', cofre.x, cofre.y - 6, 0.7);
    if (cofre.escondido) { soltarMonedas(cofre.x, cofre.y, 15); despues(650, () => abrirEleccion(salaId * 13 + 7)); return; } // el de la sala escondida de la Guarida larga (su material llega en el paso 5)
    const lista = ['corazon', 'corazon', 'medio', 'cristal', ...(q >= 4 ? ['cristal'] : []), ...(q >= 5 ? ['corazon', 'cristal'] : [])];
    lista.forEach((k, i) => despues(120 + i * 70, () => items.push({k, x: cofre.x - (lista.length - 1) * 8 + i * 16, y: cofre.y + 14, t0: clock})));
  }
  function abrirCofre() {
    cofre.abierto = clock; limpias.add(salaId); son('estrella'); brillo('estrellaOro', cofre.x, cofre.y - 8, 1.2, {ms: 30}); brillo('ondaOro', cofre.x, cofre.y - 6, 0.5, {crece: 1, ms: 16});
    const bk = ofrecerBend(azarCri((mapa?.seed || 1) * 29 + piso), bend, gustos())[0], x = cofre.x, y = cofre.y + 16;
    const cartas = ofertaPiso.filter((c) => c.k === 'arma').map((c) => ({k: 'arma', id: c.id})); if (bk) cartas.push(cartaBend(bend, bk));
    despues((cofre.q ?? 2) >= 5 ? 1500 : 650, () => abrirMenu('Elige una del cofre', cartas, (c) => { if (c.k === 'arma') { const it = {k: 'arma', id: c.id, x, y, t0: clock}; items.push(it); tomarArma(it); } else aplicarBend(c); }));
  }


  // ---------- dibujo ----------
  const tile = (sx, sy, w, h, dx, dy, flip) => { if (!A.set) return; if (flip) { ctx.save(); ctx.translate(dx + w, dy); ctx.scale(-1, 1); ctx.drawImage(A.set, sx, sy, w, h, 0, 0, w, h); ctx.restore(); } else ctx.drawImage(A.set, sx, sy, w, h, dx, dy, w, h); };
  const pieza = (r, dx, dy) => ctx.drawImage(A.inf, r[0], r[1], r[2], r[3], Math.round(dx), Math.round(dy), r[2], r[3]);
  function salaInfierno() { // piso de roca con grietas de lava, muro de ladrillo rojo, charcos y braseros
    ctx.save(); ctx.beginPath(); ctx.rect(16, T, W - 32, H - T - 16); ctx.clip();
    for (let y = T - 4, j = 0; y < H; y += 36, j++) for (let x = 10, i = 0; x < W; x += 36, i++) { const h = (i * 7 + j * 13 + i * j) % 11, [sx, sy] = h < 1 ? INF.grieta[h % 3] : INF.piso[h % 3]; ctx.drawImage(A.inf, sx, sy, 37, 37, x, y, 37, 37); }
    ctx.restore();
    for (const [i, [x, y]] of [[0, [120, 196]], [1, [250, 86]], [2, [40, 120]]]) if (cocina.libre(x, y, 37, 14)) pieza(INF.escombro[i], x, y);
    for (const [i, [x, y]] of [[0, [150, 180]], [2, [318, 118]], [1, [70, 196]]]) if (cocina.libre(x, y, 28, 26)) pieza(INF.huesos[i], x, y);
    cocina.suelo();
    // charcos de lava (queman si los pisas)
    for (const [i, c] of charcosAct().entries()) { pieza(INF.lava[i % 2], c.x, c.y); ctx.save(); ctx.globalAlpha = 0.18 + 0.12 * Math.sin(clock / 300 + i); ctx.fillStyle = '#ffd24a'; ctx.fillRect(c.x + 10, c.y + 10, 38, 37); ctx.restore(); }
    // muro de arriba
    ctx.save(); ctx.beginPath(); ctx.rect(16, 16, W - 32, 32); ctx.clip(); for (let x = 16; x < W - 16; x += 46) ctx.drawImage(A.inf, INF.muro[0], INF.muro[1], 47, 32, x, 16, 47, 32); ctx.restore();
    for (const [i, x] of [40, 132, 252, 344].entries()) pieza(INF.cadena[i], x, 18);
    ctx.fillStyle = '#0c0608'; ctx.fillRect(0, 0, W, 16);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(16, T, W - 32, 6);
    const fb = Math.floor(clock / 110) % 5;
    for (const x of BRASEROS) ctx.drawImage(A.inf, INF.brasero[fb], 225, 21, 27, x - 10, 34, 21, 27);
  }
  function patioCabo() { // el patio de armas: las ruedas del muro giran mientras suben, bajan o desfilan las murallas
    ctx.drawImage(A.patioCabo, 0, 0); const o = jefe?.obra, mueve = jefe && !jefe.muerto && ((o && clock - o.t0 < 1300) || jefe.desfiles?.length), f = mueve ? Math.floor(clock / 55) % 4 : 0;
    if (A.ruedas) { ctx.drawImage(A.ruedas, f * 26, 0, 26, 26, 47, 20, 26, 26); ctx.save(); ctx.translate(W - 47, 20); ctx.scale(-1, 1); ctx.drawImage(A.ruedas, f * 26, 0, 26, 26, 0, 0, 26, 26); ctx.restore(); }
  }
  const PZW = () => mundoPieza(maz);
  function rajas() { // el muro de una sala escondida pierde ladrillos con cada golpe
    if (!A.pz || !mapa || salaId < 0) return;
    for (const [d, id] of secretaJunto()) { const p = DIR_PUERTA[d], g = golpesMuro.get(Math.min(id, salaId) + '-' + Math.max(id, salaId)) || 0; if (p.dy !== 0) rajaPieza(ctx, A.pz, PZW(), d, p.x, W, H, g); else rajaLado(ctx, A.pz, PZW(), d, p.y, W, g); }
  }
  function salaCatedral() { // fondo entero por tipo de sala; encima, solo las puertas que tenga
    const c = A.cat, tm = temaAct(), vis = mapa && salaId >= 0 ? salidas() : {n: 1, s: 1, e: 1, o: 1}, tipo = c['sala-' + tm] ? tm : 'nave';
    ctx.drawImage(c['sala-' + tipo], 0, 0); luzCat.suelo();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ff9a3a'; // las velas titilan en dos escalones
    for (const x of CAT_VELAS[tipo] || []) { if (x === 192 && (vis.n != null || (mapa && salaId >= 0 && secretaJunto().some(([d]) => d === 'n')))) continue; const f = Math.floor((clock + x * 37) / 130) % 3; ctx.globalAlpha = 0.07; for (const r of [15 + f, 9 + f]) { ctx.beginPath(); ctx.ellipse(x, 33, r, r * 0.9, 0, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
    for (const [d, on] of Object.entries(vis)) {
      if (on == null) continue; const p = DIR_PUERTA[d], n = c['puerta-n'], o = c['puerta-o'], s = c['puerta-s'];
      if (d === 'n') { if (n) ctx.drawImage(n, 170, 0); } else if (d === 's') { if (s) ctx.drawImage(s, 168, H - 16); }
      else if (o) { ctx.save(); ctx.translate(d === 'o' ? 0 : W, p.y - 26); if (d === 'e') ctx.scale(-1, 1); ctx.drawImage(o, 0, 0); ctx.restore(); }
      if (rejas <= 0) continue; // reja de fierro con remate dorado
      const palo = (x, y, w, h) => { ctx.fillStyle = '#151428'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#767fa4'; if (w < h) ctx.fillRect(x, y, 1, h); else ctx.fillRect(x, y, w, 1); };
      if (d === 'n') { const h = Math.round(29 * rejas); for (let x = 182; x < 203; x += 4) palo(x, 19, 2, h); ctx.fillStyle = '#e6b95a'; if (h > 14) ctx.fillRect(181, 32, 22, 1); }
      else if (d === 's') for (let x = 177; x < 208; x += 5) palo(x, H - 16, 2, Math.round(16 * rejas));
      else { const w = Math.round(16 * rejas); for (let y = p.y - 15; y < p.y + 16; y += 5) palo(d === 'o' ? 0 : W - w, y, w, 2); }
    }
    rajas();
  }
  // ---------- la cripta: arte de SubtleCorpse y luciérnagas de PVFX (ver calabozo/cripta/LEEME.md) ----------
  const azarCri = (n) => { let a = (n >>> 0) || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
  const CALAVERAS = 96, OJOS = [[4, 27], [18, 27], [11, 27], [24, 27], [7, 18], [14, 18], [20, 18]]; // el nicho de las salas de la Cripta: por cada cosa que el Rey va a recordar, una calavera abre los ojos
  let miraban = [0, 0]; // [cuántas, desde cuándo la última]
  function calaverasMiran() {
    const k = maz === 'cripta' && salaAct()?.hecha, R = recuerdo; if (!k || !A.cri?.cripta) return;
    const n = Math.min(OJOS.length, k === 'podrido' ? Math.ceil((trampas.rotas.size || 0) / 5) : k === 'puentes' ? R.a || 0 : k === 'duermen' ? R.w || 0 : k === 'ritual' ? R.z || 0 : jarrones.filter((o) => o.tipo === 'barril' && o.hp <= 0).length);
    if (miraban[2] !== salaId) miraban = [n, -1e9, salaId]; else if (n > miraban[0]) miraban = [n, clock, salaId];
    for (let i = 0; i < n; i++) { const [x, y] = OJOS[i], q = i === n - 1 ? clamp((clock - miraban[1]) / 260, 0, 1) : 1, cierra = (clock + i * 1370) % 5200 < 130; if (cierra) continue; // de vez en cuando pestañean
      ctx.fillStyle = q < 1 ? '#eaffd0' : '#9fdc6a'; for (const d of [0, 2]) ctx.fillRect(CALAVERAS + x + d, 16 + y, 1, 1); }
  }
  const CRI_NICHOS = [24, 96, 240, 312]; // huecos del muro entre las antorchas (88, 152, 232, 296) y la puerta
  function pintarCripta(id) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const C = A.cri.cripta, r = azarCri((mapa.seed >>> 0) * 31 + id * 9973 + 17);
    const t = (cx, cy, w, h, x, y) => g.drawImage(C, cx * 16, cy * 16, w * 16, h * 16, x, y, w * 16, h * 16);
    g.fillStyle = '#0b0910'; g.fillRect(0, 0, W, H);
    for (let y = T; y < H - 16; y += 16) for (let x = 16; x < W - 16; x += 16) t(Math.floor(r() * 8), Math.floor(r() * 3), 1, 1, x, y);
    for (let x = 16; x < W - 16; x += 48) t(3, 5, 3, 3, x, 0);
    for (const x of CRI_NICHOS) { const k = mapa.salas[id]?.hecha && x === CALAVERAS ? r() * 0.3 : r(); if (k < 0.35) t(3, 12, 3, 2, x, 16); else if (k < 0.55) t(3, 8, 2, 2, x + 8, 16); else if (k < 0.7) t(5, 8, 1, 2, x + 16, 16); }
    for (let y = 0; y < H - 16; y += 32) { t(0, 12, 1, 2, 0, y); t(2, 12, 1, 2, W - 16, y); }
    for (let x = 0; x < W; x += 48) t(3, 7, 3, 1, x, H - 16);
    for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(5,3,10,${(0.6 * (1 - i / 10)).toFixed(2)})`; g.fillRect(16, T + i, W - 32, 1); }
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(5,3,10,${(0.5 * (1 - i / 8)).toFixed(2)})`; g.fillRect(16 + i, T, 1, H - T - 16); g.fillRect(W - 17 - i, T, 1, H - T - 16); }
    const sal = salidas(), mucho = 0.45 + r() * 0.45; // cada sala con su cantidad de hiedra; no tapa las puertas de los costados
    for (const [lado, x, esp] of [['o', 0, false], ['e', W - 17, true]]) for (const y of sal[lado] !== undefined ? [16, 168] : [16, 78, 140]) if (r() < mucho) hiedraPieza(g, A.pz, 'hiel' + (y > 100 ? [1, 3][Math.floor(r() * 2)] : Math.floor(r() * 4)), x, y + Math.floor(r() * 8), esp);
    for (let x = 18; x < W - 38; x += 24) if ((x < 140 || x > 214) && r() < mucho * 0.8) hiedraPieza(g, A.pz, 'hie' + Math.floor(r() * 5), x + Math.floor(r() * 7) - 3, 9, r() < 0.5);
    for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) g.drawImage(A.cri.huesos, Math.floor(r() * 3) * 16, 0, 16, 16, Math.round(40 + r() * (W - 96)), Math.round(T + 20 + r() * (H - T - 56)), 16, 16);
    return c;
  }
  function salaCripta() {
    const k = `${mapa.seed}:${salaId}`; let f = fondoCri.get(k); if (!f) { f = pintarCripta(salaId); fondoCri.set(k, f); }
    ctx.drawImage(f, 0, 0);
    sueloTrampas(); troneras();
    const F = A.cri.fuegos, fr = Math.floor(clock / 110);
    [88, 152, 232, 296].forEach((x, i) => ctx.drawImage(F, ((fr + i) % 4) * 16, 32, 16, 32, x - 8, 12, 16, 32));
  }
  function decoCripta(sa, id) {
    if (sa.deco) return sa.deco.map((q) => ({...q, sx: q.x, sy: q.y, y: q.y + (q.alto || 32)})); // sala hecha a mano // sarcófagos y braseros que estorban; nunca tapan puertas, pilares, trampas ni el centro
    if (['jefe', 'entrada', 'tesoro', 'secreta', 'rescate', ...EXTRAS].includes(sa.tipo)) return []; // las optativas traen su propio arreglo (pisoOptativa)
    const r = azarCri((mapa.seed >>> 0) * 17 + id * 7919 + 5), out = [];
    const tiles = [...(sa.pinchos || []), ...(sa.grietas || [])].map(([x, y]) => [x, y, 16, 16]), muros = (sa.muros || []).map(([x, y, w]) => [x, y, w, 16]);
    const cruza = (a, b, m) => a[0] - m < b[0] + b[2] && a[0] + a[2] + m > b[0] && a[1] - m < b[1] + b[3] && a[1] + a[3] + m > b[1];
    const libre = (q) => { const cx = q[0] + q[2] / 2, cy = q[1] + q[3] / 2;
      if (q[0] < X0 + 4 || q[0] + q[2] > X1 - 4 || q[1] < Y0 + 6 || q[1] + q[3] > Y1 - 2) return false;
      if ([...(sa.hoyos || []), ...muros, ...tiles].some((b) => cruza(q, b, 12))) return false;
      if (out.some((o) => cruza(q, o.caja, 20))) return false;
      if ((sa.pilares || []).some(([x, y]) => Math.hypot(x - cx, y - cy) < 26 + q[2] / 2)) return false;
      if (jarrones.some((j) => Math.hypot(j.x - cx, j.y - cy) < 14 + q[2] / 2)) return false;
      if (PUERTAS.some((p) => Math.hypot(p.x - cx, p.y - cy) < 64) || Math.hypot(192 - cx, 136 - cy) < 44) return false;
      if (sa.hoyo && ((cx - HOYO.x) / (HOYO.rx + 30)) ** 2 + ((cy - HOYO.y) / (HOYO.ry + 26)) ** 2 < 1) return false;
      return true; };
    const poner = (tipo, w, h, cw, ch, dx, dy) => { for (let i = 0; i < 40; i++) { const x = Math.round(X0 + r() * (X1 - X0 - w)), y = Math.round(Y0 + r() * (Y1 - Y0 - h)), caja = [x + dx, y + dy, cw, ch]; if (libre(caja)) { out.push({tipo, x, y: y + h, sx: x, sy: y, caja, f: Math.floor(r() * 4)}); return; } } };
    if (r() < 0.65) poner('sarcofago', 48, 32, 42, 16, 3, 14);
    for (let i = 0, n = Math.floor(r() * 3); i < n; i++) poner('brasero', 16, 32, 10, 8, 3, 22);
    return out;
  }
  // ---------- el cuartel: puentes que bajan y rastrillos que se hunden cuando entra su oleada ----------
  const cerrado = (q) => !limpias.has(salaId) && (trampas.ola || 1) < q[4];
  const barrotes = () => (salaAct()?.rastrillos || []).filter(cerrado);
  function abrirOla(n) { if ((trampas.ola || 1) >= n) return; trampas.ola = n; trampas.olaT = clock; const sa = salaAct(); if (![...(sa.levadizos || []), ...(sa.rastrillos || [])].some((q) => q[4] === n)) return; son('reja'); son('jpisa', 0.7, 0.8); temblor = Math.max(temblor, 4); for (const q of [...(sa.levadizos || []), ...(sa.rastrillos || [])]) if (q[4] === n) for (const dx of [0.2, 0.8]) brillo('humo', q[0] + q[2] * dx, q[1] + q[3], 0.7, {ms: 32}); }
  const abreK = (q) => (cerrado(q) ? 0 : q[4] === trampas.ola ? Math.min(1, (clock - trampas.olaT) / 420) : 1);
  function dibujarPuentes(q) { // el puente cuelga del lado del fortín y cae con un rebote
    const im = A.cuartel; if (!im) return; const [x, y, w, h] = q, k = abreK(q), [a, b] = CUARTEL.tabla, der = x + w / 2 < CX, an = k >= 1 ? w : Math.max(5, Math.round(w * (k * k))), px = der ? x + w - an : x;
    if (k > 0 && k < 1) { ctx.fillStyle = '#07050a'; ctx.fillRect(x, y, w, h); }
    ctx.drawImage(im, a, b, 32, 32, px, y, an, h); if (k < 1) { ctx.fillStyle = 'rgba(24,17,36,.45)'; ctx.fillRect(px, y, an, h); }
    ctx.fillStyle = '#181124'; ctx.fillRect(px, y, an, 1); ctx.fillRect(px, y + h - 1, an, 1);
  }
  function cosasCuartel(cosas) {
    const sa = salaAct(), im = A.cuartel; if (maz !== 'fortaleza' || !sa?.hecha || !im) return;
    const [a, b, , alto] = CUARTEL.rastrillo;
    for (const q of sa.rastrillos || []) { const k = abreK(q), h = Math.round(alto * (1 - k)); if (h < 3) { cosas.push({y: -1e9, d: () => { ctx.fillStyle = '#181124'; for (let x = q[0]; x < q[0] + q[2]; x += 5) ctx.fillRect(x + 1, q[1] + 11, 3, 2); }}); continue; }
      cosas.push({y: q[1] + 14, d: () => { const sh = k ? Math.round(Math.sin(clock / 16)) : 0; ctx.globalAlpha = 0.95; for (let x = q[0]; x < q[0] + q[2]; x += 16) ctx.drawImage(im, a, b, 16, h, x + sh, q[1] + 14 - h, 16, h); ctx.globalAlpha = 1; }});
    }
    if (limpias.has(salaId) || !A.nuevos) return;
    (sa.lugares || []).forEach((l, i) => { if (l.ola > (trampas.ola || 1) && (sa.rastrillos || []).some((q) => q[4] === l.ola && l.x > q[0] && l.x < q[0] + q[2])) { const k = sa.monstruos[i], m = {k, x: l.x + (Math.floor(clock / 90 + i * 3) % 14 === 0 ? 1 : 0), y: l.y, st: 'anda', t: 0, fase: i * 370, esc: ENEM[k]?.esc || 1, izq: yo.x < l.x}; cosas.push({y: l.y, d: () => { sombra(m.x, m.y, 7); if (ENEM[k]?.spr) dibujarSpr(m); else pintaNuevo(m); }}); } }); // los presos esperan detrás de los barrotes
  }
  function muroCuartel(cosas) { // las murallas del castillo, un bloque por casilla
    const im = A.cosas?.muralla, l = (salaAct()?.muros || []).flatMap(([x, y, w, h]) => { const o = []; for (let b = 0; b < h; b += 16) for (let a = 0; a < w; a += 16) o.push([x + a, y + b]); return o; }), H = new Set(l.map(String)), hay = (x, y) => H.has(x + ',' + y), k = Math.min(1, rejas * 1.2);
    if (im && k > 0) for (const [x, y] of l) if (y >= 64 && y < 208) cosas.push({y: y + 14, d: () => dibujarBloque(ctx, im, x, y, (hay(x, y - 16) ? 1 : 0) + (hay(x + 16, y) ? 2 : 0) + (hay(x, y + 16) ? 4 : 0) + (hay(x - 16, y) ? 8 : 0), (x / 16 + y / 8) % 5 === 0 ? 3 : 0, k)});
  }
  function dibujarDeco(q) {
    if (q.tipo === 'canon') { canones.mueble(q); return; } if (HOJA_ESP[q.tipo]) { esp.mueble(q); return; }
    if (HOJA_CAT[q.tipo]) { luzCat.mueble(q); return; } if (HOJA_INF[q.tipo] || q.tipo === 'lumbre') { cocina.mueble(q); return; }
    if (CUARTEL[q.tipo]) { const im = A.cuartel, [a, b, w, h] = CUARTEL[q.tipo]; if (!im) return; sombra(q.sx + w / 2, q.y - 2, w / 2 - 1); ctx.drawImage(im, a, b, w, h, q.sx, q.sy, w, h); return; }
    const C = A.cri?.cripta; if (!C) return;
    if (q.tipo === 'sarcofago') {
      const sale = !q.abre && salaAct()?.hecha && ene.some((m) => m.naciendo && Math.abs(m.x - q.sx - 24) < 14 && m.y > q.sy + 28 && m.y < q.sy + 60); if (sale) { q.abre = clock; son('g-crack', 0.5, 0.7); }
      const k = q.abre ? Math.min(1, (clock - q.abre) / 320) : 0, tie = k && k < 1 ? Math.round(Math.sin(clock / 16)) : 0, corre = Math.round(k * 13);
      sombra(q.sx + 24, q.y - 3, 22); ctx.drawImage(C, 128, 240, 48, 32, q.sx, q.sy, 48, 32);
      if (corre) { // la tapa se corre y deja ver el fondo
        ctx.fillStyle = '#0d090f'; ctx.fillRect(q.sx + 3, q.sy + 2, 42, 15); ctx.fillStyle = '#2b2026'; ctx.fillRect(q.sx + 3, q.sy + 2, 42, 2); ctx.fillRect(q.sx + 3, q.sy + 2, 2, 15);
        ctx.save(); ctx.beginPath(); ctx.rect(q.sx, q.sy - 2, 60, 21); ctx.clip(); ctx.drawImage(C, 129, 240, 46, 18, q.sx + 1 + corre + tie, q.sy, 46, 18); ctx.restore(); }
    }
    else if (A.cri.fuegos) { sombra(q.sx + 8, q.y - 2, 7); ctx.drawImage(A.cri.fuegos, ((Math.floor(clock / 110) + q.f) % 4) * 16, 0, 16, 32, q.sx, q.sy, 16, 32); }
  }
  const mundoSala = () => (A.gri?.[salaAct()?.mundo] ? salaAct().mundo : mapa?.mundo); // las fracturas son salas de otro mundo
  function salaGrieta() { // cada piso es otro mundo: el fondo se pinta una vez por sala y se guarda
    const mu = mundoSala(), vis = salidas(), k = `g:${mapa.seed}:${salaId}:${mu}:${Object.keys(vis).sort().join('')}`;
    const pu = {n: DIR_PUERTA.n.x, s: DIR_PUERTA.s.x, o: DIR_PUERTA.o.y, e: DIR_PUERTA.e.y};
    let f = fondoCri.get(k); if (!f) { f = pintarGrieta(document, A.gri[mu], mu, ((mapa.seed >>> 0) * 31 + salaId * 977) >>> 0, vis, W, H, T, pu); fondoCri.set(k, f); }
    { const x0 = Math.max(0, vista.x0), y0 = Math.max(0, vista.y0), w = Math.min(f.width, vista.x1) - x0, h = Math.min(f.height, vista.y1) - y0; if (w > 0 && h > 0) ctx.drawImage(f, x0, y0, w, h, x0, y0, w, h); } sueloTrampas(); rejasGrieta(ctx, mu, vis, rejas, W, H, pu);
    for (const [d] of secretaJunto()) { const p = DIR_PUERTA[d]; rajaMuro(ctx, p.x, p.dy > 0 ? 38 : p.dy < 0 ? H - 8 : p.y); } // el muro de una sala escondida se ve rajado
    if (A.gef) for (const [x, y] of salaAct()?.telas || []) { const [qx, qy, qw, qh] = EFECTOS.tela; ctx.globalAlpha = 0.85; ctx.drawImage(A.gef, qx, qy, qw, qh, x - (qw >> 1), y - (qh >> 1), qw, qh); ctx.globalAlpha = 1; }
  }
  function sala() {
    if (PR) { patio.suelo(); return; }
    if (otros.demonio.enFoso()) { otros.demonio.sala(); return; }
    if (maz === 'catedral' && A.cat?.['sala-nave']) { salaCatedral(); return; }
    if (ARTE(maz) && mapa && salaId >= 0 && A.gri?.[mundoSala()]) { salaGrieta(); return; }
    ctx.fillStyle = '#191626'; ctx.fillRect(0, 0, W, H);
    const tm = temaAct();
    const cabo = maz === 'fortaleza' && mapa && salaId >= 0 && salaAct().tipo === 'jefe' && !enCocina() && !!A.patioCabo, coc = enCocina(), inf = !coc && maz === 'infierno' && A.inf, cri = !coc && maz === 'cripta' && mapa && salaId >= 0 && A.pz && ['cripta', 'huesos', 'fuegos'].every((n) => A.cri?.[n]);
    // suelo de losas (tres variantes)
    if (coc) { ctx.drawImage(A.coc.sala, 0, 0); sueloTrampas(); } else if (inf) salaInfierno(); else if (cri) salaCripta(); else if (cabo) patioCabo(); else {
    ctx.save(); ctx.beginPath(); ctx.rect(16, T, W - 32, H - T - 16); ctx.clip();
    for (let y = T, j = 0; y < H; y += 64, j++) for (let x = 16, i = 0; x < W; x += 64, i++) tile(64 + ((i * 7 + j * 3) % 3) * 64, 16, 64, 64, x, y);
    ctx.restore();
    // escombros en el suelo
    tile(176, 192, 16, 16, 36, 172); tile(192, 208, 16, 16, 340, 100); tile(176, 208, 16, 16, 300, 196); tile(240, 192, 16, 16, 70, 92);
    sueloTrampas();
    // muro de arriba: ladrillos y remate
    ctx.save(); ctx.beginPath(); ctx.rect(16, 16, W - 32, 32); ctx.clip(); for (let x = 16; x < W - 16; x += 64) tile(64, 144, 64, 32, x, 16); ctx.restore();
    troneras();
    ctx.fillStyle = '#100d18'; ctx.fillRect(0, 0, W, 16);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(16, T, W - 32, 6); // sombra al pie del muro
    }
    // costados y abajo
    if (inf) { if (A.pz) bordesInfierno(ctx, A.pz, W, H); } else if (!cri && !coc && !cabo) { for (let y = 16; y < H - 16; y += 48) { tile(256, 112, 16, 48, 0, y); tile(256, 112, 16, 48, W - 16, y, true); }
    for (let x = 0; x < W; x += 48) tile(256, 144, 48, 16, x, H - 16); }
    // agua que cae del muro
    const fa = Math.floor(clock / 110) % 8;
    if (A.agua && !inf && !cri && !coc && !cabo) for (const x of [40, 328]) { ctx.drawImage(A.agua, fa * 16, 0, 16, 32, x, 16, 16, 32); }
    // antorchas
    const ft = Math.floor(clock / 100) % 8;
    if (A.antorcha && !inf && !cri && !coc) for (const x of [88, 152, 232, 296]) ctx.drawImage(A.antorcha, ft * 16, 0, 16, 16, x - 8, 22, 16, 16);
    // puertas y rejas (solo donde hay sala vecina); el muro de una sala secreta se ve agrietado
    const vis = mapa && salaId >= 0 ? Object.keys(salidas()).map((d) => DIR_PUERTA[d]) : PUERTAS;
    rajas();
    if (!inf && !coc && mapa && salaId >= 0 && A.isa?.pelea) { // en cada unión, la puerta dice qué sala hay detrás (arte temporal, ver calabozo/temporal/isaac/LEEME.md)
      const ROT = {n: 0, e: Math.PI / 2, s: Math.PI, o: -Math.PI / 2}, PUNTO = {n: [192, T], s: [192, H - 16], o: [16, 132], e: [W - 16, 132]};
      for (const [d, id] of Object.entries(salidas())) { const tp = mapa.salas[id].tipo, im = cri && A.isaCri && !['jefe', 'tesoro', 'altar', 'elite', 'secreta'].includes(tp) ? A.isaCri : A.isa[tp] || A.isa.pelea, [px2, py2] = PUNTO[d];
        ctx.save(); ctx.translate(px2, py2); ctx.rotate(ROT[d]);
        ctx.drawImage(im, 64, 0, 64, 48, -32, -42, 64, 48);
        if (rejas > 0.5) { ctx.drawImage(im, 0, 48, 64, 48, -32, -42, 64, 48); ctx.drawImage(im, 64, 48, 64, 48, -32, -42, 64, 48); }
        ctx.drawImage(im, 0, 0, 64, 48, -32, -42, 64, 48); ctx.restore(); }
    } else
    for (const p of vis) {
      if (inf && p.dy > 0) { pieza(rejas > 0.5 ? INF.rejaC : INF.rejaA, p.x - 28, -3); continue; }
      if (inf) { if (A.pz) vanoInfierno(ctx, A.pz, p, W, H, rejas); continue; }
      const h = p.dy !== 0, bx = h ? p.x - 16 : p.x - 8, by = h ? (p.dy > 0 ? 28 : H - 16) : p.y - 16;
      ctx.fillStyle = coc ? '#3a2418' : '#07050c'; ctx.fillRect(bx, by, h ? 32 : 16, h ? (p.dy > 0 ? 20 : 16) : 32);
      if (coc) { ctx.fillStyle = '#9c6a3e'; if (h) { ctx.fillRect(bx - 2, by, 2, p.dy > 0 ? 20 : 16); ctx.fillRect(bx + 32, by, 2, p.dy > 0 ? 20 : 16); if (p.dy > 0) ctx.fillRect(bx - 2, by - 2, 36, 2); } else { ctx.fillRect(bx, by - 2, 16, 2); ctx.fillRect(bx, by + 32, 16, 2); } }
      if (h && p.dy > 0 && !coc) tile(224, 176, 32, 16, bx, 28);
      const cierre = Math.round(rejas * 7);
      if (cierre > 0) { ctx.fillStyle = '#9aa2bf'; if (h) for (let i = 2; i < 32; i += 5) ctx.fillRect(bx + i, by, 2, Math.round((p.dy > 0 ? 20 : 16) * rejas)); else for (let i = 2; i < 32; i += 5) ctx.fillRect(bx, by + i, Math.round(16 * rejas), 2); }
    }
  }
  function flechaSalida() { // puerta de abajo abierta: flechas que bajan
    if (!(fin?.gano && !fin.panel && !rejas) || otros.demonio.enFoso()) return;
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(clock / 250); ctx.fillStyle = '#fff8e6';
    for (let i = 0; i < 2; i++) { const y = Math.round(196 + i * 6 + (clock / 120) % 4); for (let r = 0; r < 4; r++) ctx.fillRect(192 - 4 + r, y + r, 8 - r * 2, 1); }
    ctx.globalAlpha = 1;
  }
  function sombra(x, y, r) { ctx.fillStyle = 'rgba(10,6,20,.32)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
  function mesonCocina(x, y, w) { // isla de cocina que sube con las rejas
    const hh = Math.round(16 * Math.min(1, rejas * 1.2)); if (hh <= 0) { ctx.fillStyle = 'rgba(80,60,40,.25)'; ctx.fillRect(x, y + 12, w, 4); return; }
    const top = y + 16 - hh; ctx.fillStyle = '#1d1724'; ctx.fillRect(x - 1, top - 1, w + 2, hh + 2);
    ctx.fillStyle = '#c98f5a'; ctx.fillRect(x, top + 3, w, hh - 3); ctx.fillStyle = '#d7dbe2'; ctx.fillRect(x, top, w, 3); ctx.fillStyle = '#a9afbd'; ctx.fillRect(x, top + 3, w, 1);
    ctx.fillStyle = '#9c6a3e'; for (let k = 0; k < w; k += 16) { ctx.fillRect(x + k, top + 4, 1, hh - 4); if (hh > 8) ctx.fillRect(x + k + 7, top + 7, 3, 1); }
    ctx.fillStyle = '#6e4628'; ctx.fillRect(x, top + hh - 1, w, 1);
  }
  function garrafon(x, y) { // dispensador de agua en vez de columna
    sombra(x, y, 8); const X = Math.round(x), Y = Math.round(y);
    ctx.fillStyle = '#1d1724'; ctx.fillRect(X - 7, Y - 34, 14, 35); ctx.fillStyle = '#e6e3d8'; ctx.fillRect(X - 6, Y - 16, 12, 16); ctx.fillStyle = '#c3bfb2'; ctx.fillRect(X + 3, Y - 16, 3, 16);
    ctx.fillStyle = '#d9574a'; ctx.fillRect(X - 4, Y - 12, 2, 2); ctx.fillStyle = '#4f86b5'; ctx.fillRect(X + 1, Y - 12, 2, 2); ctx.fillStyle = '#2a2433'; ctx.fillRect(X - 4, Y - 7, 8, 3);
    ctx.fillStyle = '#7fb7e0'; ctx.fillRect(X - 6, Y - 33, 12, 16); ctx.fillStyle = '#b9dcf2'; ctx.fillRect(X - 5, Y - 32, 2, 13); ctx.fillStyle = '#4f86b5'; ctx.fillRect(X + 3, Y - 32, 2, 15);
    const b = Math.floor(clock / 900) % 4; ctx.fillStyle = '#e8f4ff'; ctx.fillRect(X - 1 + (b % 2), Y - 20 - b * 3, 1, 1);
  }
  function dibujarCocina(m) { // taza, tupper, lata y microondas: tira de 10 cuadros (andar 0-3, se prepara 4-5, muere 6-9)
    const img = A.coc[PIEL_COCINA[m.k]]; let f;
    if (m.muerto) f = 6 + Math.min(3, Math.floor((clock - m.muerto) / 110));
    else if (m.st === 'prepara' || m.st2) f = 4 + Math.floor(clock / 110) % 2;
    else f = Math.floor((clock + m.fase) / (m.k === 'm' || m.k === 'i' ? 170 : 110)) % 4;
    if (!m.muerto) sombra(m.x, m.y, m.k === 'm' || m.k === 'i' ? 10 : 6);
    const izq = m.izq ?? yo.x < m.x; ctx.save(); ctx.translate(Math.round(m.x), Math.round(m.y) + 1); if (izq) ctx.scale(-1, 1);
    if (m.naciendo) ctx.globalAlpha = Math.min(1, (clock - m.naciendo) / 450);
    ctx.drawImage(img, f * 32, 0, 32, 32, -16, -31, 32, 32);
    if (!m.muerto && m.hurt && clock - m.hurt < 70) { ctx.globalAlpha = 0.9; ctx.drawImage(blanco(img), f * 32, 0, 32, 32, -16, -31, 32, 32); }
    ctx.restore();
  }
  function lineaAviso(m, D) { // línea roja del disparo y de la embestida
    if (!D.invoca && (D.tirador && m.st2 || (m.st === 'prepara' && D.embiste))) {
      const L = D.franco ? 300 : m.st2 ? 90 : 75, al = 0.35 + 0.3 * Math.sin(clock / 50);
      ctx.strokeStyle = `rgba(255,80,90,${al})`; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(m.x, m.y - 8); ctx.lineTo(m.x + Math.cos(m.apuntaA) * L, m.y - 8 + Math.sin(m.apuntaA) * L);
      if (m.st2 && D.abanico) for (const da of [-0.3, 0.3]) { ctx.moveTo(m.x, m.y - 8); ctx.lineTo(m.x + Math.cos(m.apuntaA + da) * L, m.y - 8 + Math.sin(m.apuntaA + da) * L); }
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
  function dibujarSpr(m) { // orco, soldado, monstruo de sangre y demonio
    const D = ENEM[m.k], M = SPR[D.spr], img = A.spr?.[D.spr]; if (!img) return;
    let an = 'walk', col = Math.floor((clock + m.fase) / 100) % M.walk[1];
    const prog = (t, dur, n) => Math.min(n - 1, Math.floor(clamp(t / dur, 0, 0.999) * n));
    if (m.muerto) { an = 'death'; col = prog(clock - m.muerto, 480, M.death[1]); }
    else if (m.hurt && clock - m.hurt < 180) { an = 'hurt'; col = prog(clock - m.hurt, 180, M.hurt[1]); }
    else if (m.st === 'dash') { an = 'attack02'; col = prog(clock - m.t, 380, M.attack02[1]); }
    else if (m.st === 'prepara') { an = 'attack01'; col = prog(clock - m.t, (D.prep || 400) + 150, M.attack01[1]); }
    else if (m.st2) { an = 'attack03'; col = prog(clock - m.st2, 820, M.attack03[1]); }
    else if (m.naciendo || !m.mueve) { an = 'idle'; col = Math.floor((clock + m.fase) / 140) % M.idle[1]; }
    if (D.bola && !m.muerto && !(m.hurt && clock - m.hurt < 180)) { if (m.dormido) { an = 'idle'; col = 0; } else if (m.mareo > clock) { an = 'hurt'; col = 1; } else { an = 'attack02'; col = Math.floor((clock + m.fase) / 70) % 5; } } // la bola de concha rueda
    const [row] = M[an], fw = M.w || 72, fh = M.h || 46;
    if (!m.muerto) lineaAviso(m, D);
    ctx.save();
    if (m.naciendo) ctx.globalAlpha = (clock - m.naciendo) / 450;
    if (m.st === 'prepara' && Math.floor(clock / 60) % 2) ctx.filter = 'brightness(1.8)';

    ctx.translate(Math.round(m.x), Math.round(m.y - M.fy)); if (m.izq) ctx.scale(-1, 1);
    ctx.drawImage(img, col * fw, row * fh, fw, fh, -M.cx, 0, fw, fh);
    if (!m.muerto && m.hurt && clock - m.hurt < 70) { ctx.globalAlpha = 0.9; ctx.drawImage(blanco(img), col * fw, row * fh, fw, fh, -M.cx, 0, fw, fh); }
    ctx.restore();
  }
  function dibujarFuente() { // columna blanca con cintas negras (arte temporal, ver calabozo/grieta/LEEME.md)
    const j = jefe, F = A.fue; if (!F?.columna || !F.forma || !F.base) return;
    const e = clock - j.t, carga = ['anillo', 'lluvia', 'llama'].includes(j.st) && e < 480, sh = carga ? Math.round(Math.sin(clock / 25)) : 0;
    ctx.save();
    if (j.muerto) ctx.globalAlpha = Math.max(0, 1 - (clock - j.muerto) / 1600);
    sombra(j.x, j.y + 4, 26);
    cuadroFuente(ctx, F.base, 'base', Math.floor(clock / 160) % 3, j.x, j.y + 8);
    if (j.hurt && clock - j.hurt < 90) ctx.filter = 'brightness(1.5)';
    if (j.st === 'entra') { if (e > 200) cuadroFuente(ctx, F.forma, 'forma', e < 650 ? 3 : 4, j.x, j.y + 2, Math.min(1, (e - 200) / 300)); }
    else cuadroFuente(ctx, F.columna, 'columna', Math.floor(clock / (fase2() ? 85 : 130)) % 3, j.x + sh, j.y + 2);
    ctx.restore();
    if (carga) { ctx.save(); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(clock / 40); ctx.fillStyle = '#c9b8ff'; ctx.beginPath(); ctx.ellipse(j.x, j.y - 40, 14 + (e / 480) * 10, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  function dibujarJefe() {
    if (jefe.otro) return; // cada uno se dibuja en su módulo
    if (JEFES[maz]) { dibujarPropio(ctx, hojaJefe(), maz, jefe, clock, yo.x < jefe.x, sombra, A.cosas); return; }
    const j = jefe, img = A.jefe, temb = j.st === 'embiste' && clock - j.t < 700 ? Math.sin(clock / 20) : 0;
    let salto = 0; if (j.st === 'pisa') { const e = clock - j.t, av = fase2() ? 520 : 680; salto = e < av ? Math.sin(e / av * Math.PI) * 18 : 0; }
    sombra(j.x, j.y, 22); ctx.save(); if (j.muerto) ctx.globalAlpha = Math.max(0, 1 - (clock - j.muerto) / 1400);
    if (j.hurt && clock - j.hurt < 90) ctx.filter = 'brightness(2.2)';
    const iw = img.width * 2, ih = img.height * 2, sx = j.x - iw / 2 + temb, sy = j.y - ih + 4 - salto;
    if (j.x > yo.x) { ctx.translate(Math.round(sx + iw), Math.round(sy)); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, iw, ih); } else ctx.drawImage(img, Math.round(sx), Math.round(sy), iw, ih);
    ctx.restore();
    if (j.st === 'aturdido') for (let i = 0; i < 3; i++) { const a = clock / 200 + i * 2.1; ctx.fillStyle = '#ffd86b'; ctx.fillRect(Math.round(j.x + Math.cos(a) * 10), Math.round(j.y - ih - 2 + Math.sin(a) * 3), 2, 2); }
    if (j.st === 'embiste' && clock - j.t < (fase2() ? 520 : 780)) { // línea de aviso
      dibujarFranja(ctx, {x: j.x, y: j.y - 6, a: j.dir, largo: 400, ancho: 12, t: clock});
    }
  }
  function huesoSuelo(im, x, y, n) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate((n % 4) * Math.PI / 4); ctx.fillStyle = 'rgba(10,6,20,.32)'; ctx.fillRect(-5, 1, 11, 3); ctx.drawImage(im, -6, -3); ctx.restore(); }
  function dibujarFoco(mk, k) { // foco de escenario en el piso: se llena y parpadea antes de prenderse
    dibujarPieza(ctx, {pieza: 'peligro', gama: 'peligro', x: mk.x, y: mk.y, k, R: mk.r, sc: 1});
  }
  function charcoFuego(b, v) { // salsa ardiendo: mancha en tres tonos y llamitas al pixel
    if (v <= 0) return; dibujarPieza(ctx, {pieza: 'charco', gama: 'fuego', x: b.x, y: b.y, k: (clock / 800) % 1, R: b.r * v, s: 1, sc: 1}); if (v < 0.6) return;
    for (let i = 0; i < 5; i++) { const f = (Math.floor((clock + b.t0 * 3) / 90) + i * 3) % 6, x = Math.round(b.x + Math.cos(i * 1.26 + b.t0) * b.r * 0.6), y = Math.round(b.y + Math.sin(i * 1.26 + b.t0) * b.r * 0.3), h = 4 + [0, 2, 5, 6, 3, 1][f], l = f % 2 ? 1 : -1; // cada lengua sube, se dobla y se corta
      ctx.fillStyle = '#ff5a1a'; ctx.fillRect(x - 2, y - 3, 5, 3); ctx.fillRect(x - 1, y - h + 1, 3, h - 2); ctx.fillRect(x + l, y - h - 1, 1, 2); ctx.fillStyle = '#ffc23c'; ctx.fillRect(x - 1, y - 3, 3, 2); ctx.fillRect(x, y - h + 3, 1, h - 4); ctx.fillStyle = '#fff3b0'; ctx.fillRect(x, y - 2, 1, 1); }
    ctx.globalAlpha = 1;
  }
  function dibujarMarcas() {
    pintarTumba(); for (const q of sellos) dibujarSello(ctx, q.x, q.y, clock - q.t0);
    SK.dibujarSuelo(ctx, clock, (x) => x, (y) => y, 1); // las especiales de las armas de fuego
    for (const b of babas) { const v = Math.min(1, (clock - b.t0) / 200, (b.hasta - clock) / 500); if (b.fuego) { charcoFuego(b, v); continue; } if (b.tinta) { dibujarTinta(ctx, b, clock); continue; } if (v > 0) dibujarPieza(ctx, {pieza: 'charco', gama: 'veneno', x: b.x, y: b.y, k: (clock / 900) % 1, R: b.r * v, s: 2, sc: 1}); }
    ctx.globalAlpha = 1;
    for (const mk of marcas) {
      if (clock < mk.t0 || mk.tipo === 'laser') continue;
      const k = Math.min(1, (clock - mk.t0) / mk.dur);
      if (mk.tipo === 'carril') { if (!mk.pego) femur.carril(mk, k); continue; }
      if (!mk.pego) {
        dibujarPieza(ctx, {pieza: 'peligro', gama: mk.sinDano ? 'humo' : 'peligro', x: mk.x, y: mk.y, k: Math.min(0.999, k), R: mk.r, sc: 1}); if (mk.tipo === 'foco') continue;
        if (mk.tipo === 'bomba' && A.cat?.bomba) { const y = mk.y - 150 * (1 - k); ctx.drawImage(A.cat.bomba, 0, 0, 18, 18, Math.round(mk.x - 9), Math.round(y - 16), 18, 18); }
        if (mk.tipo === 'arco') dibujarLanzado(ctx, mk, clock);
        if (mk.obus && A.cuartel) { const [a, b, w, h] = CUARTEL.balin; ctx.drawImage(A.cuartel, a, b, w, h, Math.round(mk.ox + (mk.x - mk.ox) * k - w / 2), Math.round(mk.oy + (mk.y - mk.oy) * k - Math.sin(k * Math.PI) * 62 - h), w, h); } else if ((mk.tipo === 'canon' || mk.tipo === 'salsa') && A.cosas?.[mk.tipo]) { const im = A.cosas[mk.tipo], fw = im.width / CUADROS[mk.tipo], f = Math.floor(clock / 90) % CUADROS[mk.tipo], x = mk.ox + (mk.x - mk.ox) * k, y = mk.oy + (mk.y - mk.oy) * k - Math.sin(k * Math.PI) * 62; ctx.drawImage(im, f * fw, 0, fw, im.height, Math.round(x - fw / 2), Math.round(y - im.height), fw, im.height); }
        if (mk.tipo === 'roca') { const y = mk.y - 140 * (1 - k); ctx.fillStyle = PAL.o; ctx.fillRect(mk.x - 5, y - 9, 10, 9); ctx.fillStyle = PAL.s; ctx.fillRect(mk.x - 4, y - 8, 8, 7); ctx.fillStyle = PAL.l; ctx.fillRect(mk.x - 3, y - 8, 4, 2); }
      } else if (mk.tipo === 'foco') dibujarPieza(ctx, {pieza: 'pilar', gama: 'luz', x: mk.x, y: mk.y, k: (clock - mk.pego) / 300, R: Math.min(20, mk.r), sc: 1});
      else if (mk.tipo === 'pilar' && maz === 'grieta' && A.fue?.pilar) { const e = clock - mk.pego; cuadroFuente(ctx, A.fue.pilar, 'pilar', e < 240 ? e / 40 : 5 - Math.min(2, (e - 240) / 70), mk.x, mk.y + 4, Math.min(1, (450 - e) / 120)); }
      else if (mk.tipo === 'pilar') { const e = clock - mk.pego, h = Math.min(22, e / 3); ctx.fillStyle = PAL.o; ctx.fillRect(mk.x - 6, mk.y - h - 1, 12, h + 2); ctx.fillStyle = PAL.s; ctx.fillRect(mk.x - 5, mk.y - h, 10, h); ctx.fillStyle = PAL.l; ctx.fillRect(mk.x - 5, mk.y - h, 3, h); }
      else if (mk.tipo === 'roca') { ctx.fillStyle = PAL.d; ctx.fillRect(mk.x - 6, mk.y - 3, 12, 4); }
    }
    for (const o of ondas) { if (clock < o.t0) continue; const r = (clock - o.t0) / 1000 * o.vel; if (r > 3 && r < o.max) dibujarPieza(ctx, {pieza: 'aro', gama: 'peligro', x: o.x, y: o.y, k: 0, R: r, sc: 1}); }
  }
  // al tomar una bendición la levantas sobre la cabeza y lo que te pone parpadea hasta quedar puesto
  // lo que suelta el jefe: salta de donde cayó, brilla en el piso y al tocarlo lo levantas. Si es el perrito, te sigue lo que queda del piso
  let suelta = null, perrito = null;
  async function soltarTrofeo(s) {
    const id = s.id, x0 = lugarJefe?.x ?? 192, y0 = lugarJefe?.y ?? 112, fin2 = salaAct()?.foso ? {x: 352, y: 130} : {x: clamp(x0 + 46, X0 + 20, X1 - 20), y: clamp(y0 + 26, Y0 + 20, Y1 - 24)}; if (!salaAct()?.foso) if (Math.hypot(fin2.x - 192, fin2.y - 112) < 40 || Math.hypot(fin2.x - 192, fin2.y - 156) < 40) fin2.x = x0 < 192 ? 128 : 256; chocar(fin2, 8); // ni sobre el portal ni sobre su arma
    const cv = (im, [x, y, w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); return c; };
    let ic = null;
    try {
      if (s.tipo === 'arma') ic = cv(G.obj, G.objMap[TEMPLATES[id].icon]);
      else if (s.tipo === 'casa') { const [im, m] = await Promise.all([cargar('./casa/iconos.png?v=3'), fetch('./casa/iconos.json?v=3').then((r) => r.json())]); ic = cv(im, m[id]); }
      else if (s.tipo === 'montura') { ic = MASC.iconoMontura(id); }
      else { MASC.cargar(); ic = cv(await cargar('./plaza/mascotas.png?v=2'), [10, (MASCOTA[id].i * 3 + 2) * 40 + 12, 20, 28]); }
    } catch (e) { console.error(e); return; }
    if (!run) return; A.suelto['t:' + id] = ic;
    suelta = {...s, ic, x0, y0: y0 - 10, x: fin2.x, y: fin2.y, t0: clock + 500, sala: salaId, piso, nom: TEMPLATES[id]?.name || MASCOTA[id]?.nombre || MONTURAS[id]?.nombre};
  }
  function pasoSuelta(dt) {
    if (perrito) { if (perrito.piso !== piso) perrito = null; else seguirMasc(perrito, yo.x, yo.y, dt); }
    const s = suelta; if (!s) return; if (s.piso !== piso) { suelta = null; return; }
    if (s.sala !== salaId || clock < s.t0) return; const e = clock - s.t0;
    if (!s.cayo && e > 620) { s.cayo = 1; temblor = 3; son('estrella', 0.7); brillo('estrellaOro', s.x, s.y - 8, 0.9, {ms: 26}); vfx('aterriza', s.x, s.y, 0.45); }
    if (s.cayo && e > 900 && yo.hp > 0 && Math.hypot(yo.x - s.x, yo.y - s.y) < 16) {
      suelta = null; alza = {k: 't:' + s.id, antes: puestasDe(bend, famAct), t0: clock, ms: 1700}; son('mejora', 0.8); brillo('estrellaOro', yo.x, yo.y - 30, 1.1, {ms: 30}); flotar(s.nom, yo.x, yo.y - 52, '#ffe07a', true);
      if (s.tipo === 'mascota') { const p0 = piso; despues(1700, () => { if (piso === p0) { perrito = Object.assign(nuevaMascota(s.id, yo.x + 14, yo.y), {piso}); brillo('humo', perrito.x, perrito.y - 8, 0.5, {ms: 26}); } }); }
    }
  }
  function dibujarSuelta() {
    const s = suelta, e = clock - s.t0, k = clamp(e / 620, 0, 1), x = s.x0 + (s.x - s.x0) * k, y = s.y0 + (s.y - s.y0) * k, z = Math.sin(k * Math.PI) * 46 + (k < 1 ? 0 : 3 + Math.sin(clock / 260) * 2);
    sombra(x, y, 8); if (k >= 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(Math.round(s.x), Math.round(s.y - 12)); const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, 30); gr.addColorStop(0, 'rgba(255,214,110,0.5)'); gr.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = gr; for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.save(); ctx.rotate(clock / 2600); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-5, -30); ctx.lineTo(5, -30); ctx.fill(); ctx.restore(); } ctx.restore(); }
    ctx.drawImage(s.ic, Math.round(x - s.ic.width / 2), Math.round(y - z - s.ic.height));
  }
  let alza = null, lugarJefe = null;
  const puestas = () => { const L = puestasDe(bend, famAct); return alza && clock - alza.t0 < 900 && Math.floor((clock - alza.t0) / 90) % 2 ? L.filter((k) => alza.antes.includes(k)) : L; };
  function dibujarAlza() {
    if (!alza || yo.hp <= 0) return; const e = clock - alza.t0; if (e > (alza.ms || 1000) || e < 0) { if (e > 0) alza = null; return; }
    const ic = A.suelto?.[alza.k]; if (ic) ctx.drawImage(ic, Math.round(yo.x - ic.width / 2), Math.round(yo.y - 23 - ic.height - Math.min(6, e / 30)));
  }
  function dibujarYo() {
    if (!S.look) return;
    const rodando = yo.rodar && clock - yo.rodar.t0 < 250;
    sombra(yo.x, yo.y, 7);
    ctx.save();
    if (clock < yo.inv && Math.floor(clock / 70) % 2) ctx.globalAlpha = 0.35;
    if (yo.hp <= 0) { drawChar(ctx, S.look.c, 2, Math.min(8, Math.floor((clock - yo.muerto) / 140)), yo.x, yo.y, yo.flip, 1); ctx.restore(); return; }
    if (rodando) { ctx.translate(yo.x, yo.y - 9); ctx.rotate((clock - yo.rodar.t0) / 250 * Math.PI * 2 * (yo.rodar.dx < 0 ? -1 : 1)); dibujarVestido(ctx, S.look.c, 1, 2, 0, 9, yo.flip, puestas(), clock); ctx.restore(); return; }
    const sw = clock - yo.golpeT, golpe = sw < 200 || !!yo.mov?.alto || !!yo.salto, herido = clock < yo.inv - 650;
    // igual que en la plaza: fila 1 = correr (4 cuadros), 0 = quieto (8), 3 = herido; el golpe es un cuadro de carrera con estirón
    const row = herido ? 3 : golpe || yo.corre ? 1 : 0, col = herido ? 0 : golpe ? 2 : yo.corre ? Math.floor(clock / 100) % 4 : Math.floor(clock / 125) % 8;
    const dx = sw < 200 || yo.mov?.alto ? Math.cos(yo.a) * Math.round(3 * Math.sin(sw / 200 * Math.PI)) : 0;
    // salto del golpe de gracia: se estira en el aire y se aplasta al caer
    const alto = altoYo(), ca = yo.cae ? (clock - yo.cae) / 160 : 1;
    const gi = yo.giro && clock - yo.giro.t0 < yo.giro.ms, fl = gi ? (Math.floor((clock - yo.giro.t0) / 55) % 2 ? !yo.flip : yo.flip) : yo.flip; // giro: se da vuelta cuadro a cuadro
    const baja = !alto && ca < 1 ? Math.round(1.5 * (1 - ca)) : 0; // al caer, una flexión de un pixel; sin deformar al personaje
    // con el hacha suelta el brazo actúa: la echa atrás, queda estirado al soltarla, la llama con la palma abierta y cede al atraparla. Si estás pegando, mandan los puños
    const ga = giroArma(), pb = (herido || alza ? null : man.pose()) || (herido || alza ? null : poseArma({a: ga.aB + ga.sw, activo: w && !hacha && !!(ga.tj || ga.al), tiro: LEJOS.has(fam) && yo.fogT && clock - yo.fogT < 420, tensa: !!yo.carga})) || (herido || (sw < 200 && hacha?.st !== 'alza' && !(hacha?.st === 'va' && clock - hacha.t < 200)) || alza ? null : poseHacha(hacha, clock, yo.x, yo.y, hacha ? undefined : regresoT)), f2 = pb?.tira ? Math.cos(pb.a) < 0 : fl, bx = yo.x + dx, by = yo.y - alto + baja;
    dibujarVestido(ctx, S.look.c, row, col, bx, by, f2, puestas(), clock); brazo(ctx, S.look.c, bx, by, f2, pb, clock);
    ctx.restore();
  }
  const altoSalto = () => (yo.salto ? Math.sin(Math.min(1, (clock - yo.salto.t0) / yo.salto.dura) * Math.PI) * yo.salto.alto : 0);
  const altoYo = () => (yo.mov?.alto ? Math.sin(Math.min(1, (clock - yo.mov.t0) / yo.mov.dur) * Math.PI) * yo.mov.alto : altoSalto());
  // capa de pantalla: efectos con los dibujos de la plaza (en px de pantalla, s = escala)
  const P = (x, y) => [ox + x * sc, oy + y * sc];
  // el arma va en la mano, al costado del cuerpo hacia donde se apunta; si se apunta hacia arriba queda detrás del cuerpo
  const armaAtras = () => Math.sin(yo.a) < -0.35;
  function giroArma() { // cuánto gira y se estira el arma en el golpe: la usan el arma y el brazo que la lleva
    const tj = yo.tajo && clock - yo.tajo.t0 < 330 ? yo.tajo : null, al = !tj && yo.alza && clock - yo.alza.t0 < yo.alza.ms + 40 ? yo.alza : null, aB = tj ? tj.a : al ? al.a : yo.a; // el arma acompaña al filo del dibujo: se echa atrás, barre y vuelve
    const tt = tj ? clock - tj.t0 : 0, sal = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
    let sw = 0, est = 0; if (tj) { if (tj.linea) est = tt < 70 ? sal(tt / 70) * 9 : 9 * (1 - clamp((tt - 120) / 180, 0, 1)); else { sw = tj.lado * tj.mitad * (sal(tt / 100) * 2 - 1); if (tt > 190) sw *= 1 - clamp((tt - 190) / 140, 0, 1); est = 3 * (1 - clamp((tt - 120) / 200, 0, 1)); } } else if (al) { const k = sal((clock - al.t0) / al.ms); if (al.linea) est = -5 * k; else sw = -al.lado * 2 * k; }
    if (tj || al) est += 3; return {tj, al, aB, sw, est};
  }
  function dibujarArma() {
    if (hacha && hacha.st !== 'alza') return;
    if (yo.hp <= 0 || !w || (yo.rodar && clock - yo.rodar.t0 < 250)) return;
    const rk = yo.fogT ? Math.max(0, 1 - (clock - yo.fogT) / 110) : 0, tpl = TEMPLATES[w.k], fr = tpl?.icon && G.objMap?.[tpl.icon]; // rk: retroceso al disparar
    const fuego = tpl?.tiro != null ? SK.armaTiro(tpl.tiro, yo.fogT ? clock - yo.fogT : 1e6, clock) : null;
    const lado = Math.cos(yo.a) < 0 ? -1 : 1, G0 = giroArma(), ma = man.arma(), {tj, al} = G0; let {aB, sw, est} = G0; if (ma) { aB = ma.a; sw = 0; est = ma.est; }
    const [x, y] = P(yo.x + lado * 4 * (tj || al || ma ? 0.4 : 1) + Math.cos(aB + sw) * (2 - rk * 3 + est), yo.y - 6 - altoYo() + Math.sin(aB + sw) * (2 - rk * 2 + est));
    if (fuego) {
      const [gx, gy] = P(yo.x + fuego.hx * lado - Math.cos(yo.a) * fuego.atras, yo.y - SK.MANO_Y - altoYo() - Math.sin(yo.a) * fuego.atras);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, temX, temY); if (clock < yo.inv && Math.floor(clock / 70) % 2) ctx.globalAlpha = 0.35;
      fx.dibujarArmaEnMano(ctx, {x: gx, y: gy, a: yo.a, fam, img: fuego.img, fr: fuego.fr, agarre: fuego.agarre, zoom: sc, swing: -lado * fuego.sube, forja: estilo.forja, t: clock}); ctx.restore(); return;
    }
    if (hacha) sw = -lado * 2.1 * Math.min(1, (clock - hacha.t) / 90);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, temX, temY); if (clock < yo.inv && Math.floor(clock / 70) % 2) ctx.globalAlpha = 0.35;
    fx.dibujarArmaEnMano(ctx, {x, y, a: aB, fam, img: G.obj, fr, carga: yo.carga ? Math.min(1, (clock - yo.carga.t0) * ESPERA0 / ESPERA / 900) : 0, prepara: yo.prepara && clock - yo.prepara < F.prepara ? (clock - yo.prepara) / F.prepara : 0, zoom: sc, swing: sw, forja: clock < filoHasta ? 2 : estilo.forja, t: clock});
    ctx.restore();
  }
  function capaFx() {
    const cortesImg = dep.cortes?.img, cortes = dep.cortes?.json;
    for (const f of fxs) {
      const t = clock - f.t0; if ((t > f.dur && !f.loop) || (f.hasta && !f.hasta())) { f.fin = 1; continue; } if (t < 0) continue;
      let [x, y] = P(f.x, f.y);
      if (f.k === 'pieza') {
        if (f.sigue) [x, y] = P(f.sigue.x + f.dx, f.sigue.y + f.dy);
        dibujarPieza(ctx, {pieza: f.pieza, gama: f.gama, x, y, k: (t % f.dur) / f.dur, R: f.R, s: f.s, sc});
      } else if (f.k === 'corte') {
        const ff = f.fam || fam, FF = FAM[ff] || F;
        if (dibujarGolpe(ctx, {x, y, a: f.a, k: t / f.dur, es: f.es, fam: ff, FF, geo: f.geo, combo: f.combo, q: f.q ?? q, el: f.el, sc})) continue;
        const clave = fx.claveCorte({fam: ff, q: f.q ?? q, set: f.fam ? null : w?.set || null, combo: f.combo}); // f.fam: el corte de un compañero
        if (!fx.dibujarCorteSprite(ctx, {x, y, a: f.a, t, dur: f.dur, img: cortesImg, cortes, clave, zoom: sc})) fx.dibujarCorte(ctx, {x, y, a: f.a, arco: FF.arco || 0, alcance: FF.alcance, tipo: FF.tipo, t, dur: f.dur, estilo, zoom: sc, sem: f.t0});
      } else if (f.k === 'onda') { dibujarOnda(ctx, {x, y, k: t / f.dur, R: f.R, sc});
      } else if (f.k === 'estallido') { dibujarEstallido(ctx, {x, y, k: t / f.dur, s: f.s, sc, sem: f.sem, a: f.a, q: f.q, el: f.el, fuerte: f.fuerte});
      } else if (f.k === 'esquive') { // dos medios aros finos que se abren
        const k = t / f.dur, r = 9 + 12 * (1 - (1 - k) ** 3), n = Math.ceil(r * 5); for (let i = 0; i < n; i++) { const aa = i / n * Math.PI * 2 + k * 2; if (Math.abs(Math.sin(aa)) < k) continue; ctx.fillStyle = i % 5 ? '#aad6ff' : '#ffffff'; ctx.fillRect(Math.round(x / sc + Math.cos(aa) * r) * sc, Math.round(y / sc + Math.sin(aa) * r) * sc, sc, sc); }
      } else if (f.k === 'quiebre') { // se le quebró la guardia: cuatro astillas claras sobre la cabeza
        const k = t / f.dur; if (f.sigue) [x, y] = P(f.sigue.x, f.sigue.y - 22 * (f.sigue.esc || 1)); for (let i = 0; i < 4; i++) { const aa = -Math.PI * (0.15 + i * 0.233), d = 3 + 8 * (1 - (1 - k) ** 2), l = Math.max(1, Math.round(4 * (1 - k))); for (let u = 0; u < l; u++) { ctx.fillStyle = u === l - 1 ? '#ffffff' : '#ffd968'; ctx.fillRect(Math.round(x + Math.cos(aa) * (d + u) * sc), Math.round(y + Math.sin(aa) * (d + u) * sc), sc, sc); } }
      } else if (f.k === 'rayo') { // rayo que baja del techo en zigzag y se corta en pedazos
        const k = t / f.dur, top = oy + (T - 30) * sc, pasos = 9, fr = Math.floor(t / 60);
        for (const [c, gr] of [[0, 5], [2, 3], [3, 1]]) { const g = Math.max(1, Math.round(gr * (1 - k))); ctx.fillStyle = cssFx('rayo', c); let px2 = x, py2 = top; for (let i = 1; i <= pasos; i++) { const ny = top + (y - top) * i / pasos, nx = x + (i < pasos ? Math.sin(f.sem * 7 + i * 3.7 + fr) * 7 * sc : 0), n2 = Math.ceil(Math.hypot(nx - px2, ny - py2) / sc); if (k < 0.5 || (i * 5 + fr) % 9 / 9 > (k - 0.5) * 2) for (let j = 0; j < n2; j++) ctx.fillRect(Math.round((px2 + (nx - px2) * j / n2) / sc - g / 2) * sc, Math.round((py2 + (ny - py2) * j / n2) / sc) * sc, g * sc, sc); px2 = nx; py2 = ny; } }
        dibujarPieza(ctx, {pieza: 'rayo', gama: 'rayo', x, y, k, R: 13, s: 1, sc});
      } else if (f.k === 'haz') { dibujarHaz(ctx, {x, y, a: f.a, largo: f.largo, k: t / f.dur, gama: f.gama || gamaEl(), sc, ancho: f.ancho || 13}); dibujarPieza(ctx, {pieza: 'chispa', gama: f.gama || gamaEl(), x, y, k: t / f.dur, R: f.ancho ? 7 : 14, s: 1, sc});
      } else if (f.k === 'diana') { // la lluvia de flechas: anillo dorado que se cierra y una cruz al centro
        const k = t / f.dur, r = f.r * (1 - 0.15 * Math.min(1, k * 3)) * sc, n2 = Math.ceil(f.r * 2.4); ctx.fillStyle = '#ffdc6c';
        for (let i = 0; i < n2; i++) { if (i % 6 > 3) continue; const aa = i / n2 * Math.PI * 2 + t / 900; ctx.fillRect(Math.round(x + Math.cos(aa) * r), Math.round(y + Math.sin(aa) * r * 0.7), sc * 2, sc * 2); }
        ctx.fillStyle = '#fff3a0'; ctx.fillRect(Math.round(x - 5 * sc), Math.round(y), 10 * sc, sc); ctx.fillRect(Math.round(x), Math.round(y - 3 * sc), sc, 7 * sc); ctx.globalAlpha = 1;
      } else if (f.k === 'flechaCae') { // flecha que baja del techo
        const k = Math.min(1, t / 150), yy = y - (1 - k) * 70 * sc; if (k < 1) { ctx.fillStyle = '#5a3a22'; ctx.fillRect(Math.round(x), Math.round(yy - 12 * sc), sc, 12 * sc); ctx.fillStyle = '#e8e2d0'; ctx.fillRect(Math.round(x - sc), Math.round(yy), sc * 3, sc * 2); ctx.fillStyle = '#c0392b'; ctx.fillRect(Math.round(x - sc), Math.round(yy - 13 * sc), sc * 3, sc * 2); }
        else { ctx.fillStyle = '#5a3a22'; ctx.fillRect(Math.round(x), Math.round(y - 7 * sc), sc, 7 * sc); ctx.fillStyle = '#c0392b'; ctx.fillRect(Math.round(x - sc), Math.round(y - 8 * sc), sc * 3, sc * 2); ctx.globalAlpha = 1; }
      } else if (f.k === 'meteoro') { // la bola de fuego de los brujos, grande, que cae en diagonal dejando chispas
        const k = Math.min(1, t / f.dur); ctx.fillStyle = '#2a0f0a'; ctx.fillRect(Math.round(x - 9 * sc * k), Math.round(y - 2 * sc), Math.round(18 * sc * k), 4 * sc);
        for (let i = 5; i >= 0; i--) { const kk = Math.max(0, k - i * 0.06); dibujarPieza(ctx, {pieza: 'bala', gama: 'fuego', g2: 'fuego', x: x - (1 - kk) * 60 * sc, y: y - (1 - kk) * 120 * sc, k: (t / 300) % 1, R: i ? 8 - i : 11, sc}); }
      } else if (f.k === 'pilar') { // columna de luz que baja recta
        const k = t / f.dur, top = oy + (T - 30) * sc, an = k < 0.33 ? k / 0.33 * 3 : 14 * (1 - (k - 0.33) / 0.67);
        for (const [c, m2] of [[1, 1], [2, 0.62], [3, 0.28]]) { const w2 = Math.max(1, Math.round(an * m2)); ctx.fillStyle = cssFx('luz', c); ctx.fillRect(Math.round(x - w2 * sc), top, w2 * 2 * sc, Math.round(y - top)); }
      } else if (f.k === 'cono') { // onda de choque del puño
        const k = t / f.dur, r = (14 + 50 * k) * sc; ctx.fillStyle = '#e8dcbc';
        for (let i = -8; i <= 8; i++) { if (((i + 8) * 7 % 17) / 17 < k * 1.6 - 0.6) continue; const aa = f.a + i / 8 * 1.2; ctx.fillRect(Math.round(x + Math.cos(aa) * r), Math.round(y + Math.sin(aa) * r * 0.75), sc * 3, sc * 2); } ctx.globalAlpha = 1;
      }
    }
    fxs = fxs.filter((f) => !f.fin);
    for (const n of nubes) { // nube tóxica: un borde de gotas en el suelo; el humo verde sale en tickEspecial
      const v = Math.min(1, (clock - n.t0) / 250, (n.hasta - clock) / 400), n2 = Math.ceil(n.r * 2.2); if (v < 0.1) continue; ctx.fillStyle = '#5c9a2c';
      for (let i = 0; i < n2; i++) { if (i % 4 > 1) continue; const aa = i / n2 * Math.PI * 2 - clock / 1600, [x, y] = P(n.x + Math.cos(aa) * n.r, n.y + Math.sin(aa) * n.r * 0.6); ctx.fillRect(Math.round(x), Math.round(y), sc * 2, sc); }
      ctx.globalAlpha = 1; }
    for (const g of grietas) { // la grieta de fuego en el suelo
      const v = 1 - Math.max(0, (clock - g.t0 - 700) / 600);
      g.pts.forEach(([gx, gy], i) => { const [x, y] = P(gx, gy), br = 0.5 + 0.5 * Math.sin(clock / 70 + i); ctx.globalAlpha = v; ctx.fillStyle = '#2a0f0a'; ctx.fillRect(Math.round(x - 2 * sc), Math.round(y - sc), sc * 5, sc * 3); ctx.fillStyle = br > 0.5 ? '#ffb347' : '#de523e'; ctx.fillRect(Math.round(x - sc), Math.round(y), sc * 3, sc); if (i % 2) { ctx.fillStyle = '#ffee83'; ctx.fillRect(Math.round(x), Math.round(y - (clock - g.t0) / 60 % 8 * sc), sc, sc); } });
      ctx.globalAlpha = 1;
    }
    // calidad que se nota: rastro al caminar (épica y legendaria) y aura (legendaria)
    if (AURA && yo.hp > 0 && q >= 4) {
      if (yo.corre && clock - rastroT > 55) { rastroT = clock; rastro.push({x: yo.x + (Math.random() - 0.5) * 6, y: yo.y - Math.random() * 3, t0: clock}); }
      rastro = rastro.filter((p) => clock - p.t0 < 650);
      for (const p of rastro) { const k = (clock - p.t0) / 650, [x, y] = P(p.x, p.y - k * 6); ctx.globalAlpha = 1 - k; ctx.fillStyle = AURA[Math.floor(k * 3)]; ctx.fillRect(Math.round(x), Math.round(y), sc * (k < 0.4 ? 2 : 1), sc * (k < 0.4 ? 2 : 1)); }
      ctx.globalAlpha = 1;
    }
    if (AURA && yo.hp > 0 && q >= 5) {
      const [x, y] = P(yo.x, yo.y - 9), pul = 0.75 + 0.25 * Math.sin(clock / 260);
      for (let i = 0; i < 7; i++) { const ph = ((clock / 1400) + i / 7) % 1, ax = Math.sin(i * 2.3 + clock / 500) * 9, [px3, py3] = P(yo.x + ax, yo.y - 2 - ph * 26); ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.fillStyle = AURA[i % 3]; ctx.fillRect(Math.round(px3), Math.round(py3), sc, sc * (i % 2 + 1)); }
      ctx.globalAlpha = 1;
    }
    man.capa(ctx, P, sc);
    if (hacha) dibujarHacha(hacha, TEMPLATES[w?.k], estilo.borde); for (const g of amigos.values()) if (g.hacha && !g.lejos) dibujarHacha(g.hacha, TEMPLATES[g.w], '#ffe9b0');
    for (const l of marcas) if (l.tipo === 'laser') dibujarLaser(ctx, P, sc, l, clock);
    for (const b of balas) { if (b.espera && clock < b.espera) continue; if (!b.mia && !b.tajo && !b.alma && !b.hoja && imparable(b)) puas(ctx, P, sc, b.x, b.y, Math.max(4, Math.min(9, b.r)), clock); if (b.tajo || b.alma || b.hoja) { const [x, y] = P(b.x, b.y), tt = clock - b.t0; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(b.a);
        if (b.grande || b.chico) ctx.scale(b.grande || b.chico, b.grande || b.chico);
        if (b.hoja) dibujarHoja(b); else if (b.tajo) { for (const [col, rr, gr] of [[b.fuego2 ? '#ec5a34' : estilo.borde, 13, 4], [b.fuego2 ? '#ffc044' : estilo.centro, 12, 2], ['#ffffff', 11, 1]]) { ctx.fillStyle = col; for (let i = -9; i <= 9; i++) { const aa = i / 9 * 1.25, g2 = Math.max(1, Math.round(gr * (1 - Math.abs(i) / 11))); ctx.fillRect(Math.round(Math.cos(aa) * rr * sc - 10 * sc), Math.round(Math.sin(aa) * rr * sc), g2 * sc, sc * 2); } } ctx.globalAlpha = 0.35; ctx.fillStyle = estilo.borde; for (let i = 1; i < 4; i++) ctx.fillRect(Math.round(-10 * sc - i * 6 * sc), Math.round(-8 * sc + i * sc), sc * 2, 16 * sc - i * 2 * sc); }
        else { const fl = Math.floor(tt / 90) % 2; ctx.fillStyle = '#3b2d5a'; ctx.fillRect(-3 * sc, -3 * sc, 6 * sc, 6 * sc); ctx.fillStyle = fl ? '#c9b6e8' : '#8a74b8'; ctx.fillRect(-2 * sc, -2 * sc, 4 * sc, 4 * sc); ctx.fillStyle = '#ffffff'; ctx.fillRect(-sc, -sc, sc * 2, sc * 2); ctx.globalAlpha = 0.5; ctx.fillStyle = '#8a74b8'; for (let i = 1; i < 5; i++) ctx.fillRect(-3 * sc - i * 3 * sc, Math.round(Math.sin(tt / 80 + i) * sc), sc * 2, sc * 2); }
        ctx.restore(); ctx.globalAlpha = 1; continue; } const [x, y] = P(b.x, b.y); if (b.spr && (A.cat?.[b.spr] || A.cosas?.[b.spr])) { const im = A.cat[b.spr] || A.cosas[b.spr], fw = CUADROS[b.spr] ? im.width / CUADROS[b.spr] : CAT_FW[b.spr] || im.width, n = Math.round(im.width / fw), f = Math.floor((clock - b.t0) / 110) % n; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (b.gira) ctx.rotate(b.giro ?? b.a); ctx.drawImage(im, f * fw, 0, fw, im.height, -fw * sc / 2 * (b.esc || 1), -im.height * sc / 2 * (b.esc || 1), fw * sc * (b.esc || 1), im.height * sc * (b.esc || 1)); ctx.restore(); continue; } if (b.orbe) { dibujarPieza(ctx, {pieza: 'bala', gama: ORBE_G[b.orbe] || 'peligro', g2: b.mia ? 'hielo' : 'peligro', x, y, k: ((clock - b.t0) / 420) % 1, R: Math.max(3, b.r || 4), sc}); continue; } if (b.mia && SK.esTiro(b.fam)) { const [ox3, oy3] = P(b.ox ?? b.x, b.oy ?? b.y); SK.balaSK(ctx, {x, y, a: b.a, fam: b.fam, q: b.q, t: clock - b.t0, z: sc, ox: ox3, oy: oy3}); continue; } if (b.mia) fx.dibujarBala(ctx, {x, y, a: b.a, fam: b.fam, estilo, t: clock - b.t0, zoom: sc}); else if (b.flecha && A.flecha) { ctx.save(); ctx.translate(x, y); ctx.rotate(b.a); ctx.drawImage(A.flecha, -10.5 * sc, -4.5 * sc, 21 * sc, 9 * sc); ctx.restore(); } else dibujarPieza(ctx, {pieza: 'bala', gama: b.fuego ? 'fuego' : 'piedra', g2: b.mia ? 'hielo' : 'peligro', x, y, k: ((clock - b.t0) / 420) % 1, R: b.fuego ? 5 : 4, sc}); }
    SK.dibujarFx(ctx, clock, (x) => ox + x * sc, (y) => oy + y * sc, sc);
    // fogonazo del disparo (el arma se dibuja con el personaje, en dibujarArma)
    if (yo.hp > 0 && w && !SK.esTiro(fam) && !(yo.rodar && clock - yo.rodar.t0 < 250)) {
      if (yo.fogT && clock - yo.fogT < 150) { const fa = yo.fogA ?? yo.a, cal = fam === 'baston', im = fogonazo(cal ? estilo.borde : '#ffb347', cal ? estilo.centro : '#ffe07a')[Math.min(2, Math.floor(Math.max(0, clock - yo.fogT) / 50))], [fx2, fy2] = P(yo.x + Math.cos(fa) * 14, yo.y - 9 + Math.sin(fa) * 12); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(fx2), Math.round(fy2)); ctx.rotate(fa); ctx.drawImage(im, -2 * sc, -3.5 * sc, 11 * sc, 7 * sc); ctx.restore(); }
    }
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(ox, oy); ctx.scale(sc, sc); plato.encima(ctx); ctx.restore();
    for (const tx of textos) { const k = (clock - tx.t0) / (tx.ms || (tx.grande ? 950 : 800)); if (k >= 1) { tx.fin = 1; continue; } const pop = k < 0.12 ? 1 + (1 - k / 0.12) * (tx.grande ? 0.8 : 0.45) : 1, [x, y] = P(tx.x + (tx.vx || 0) * Math.min(k, 0.35), tx.y - 16 * (1 - (1 - k) ** 2)); ctx.globalAlpha = 1 - Math.max(0, k - 0.65) / 0.35; if (tx.dano) dibujarNumero(ctx, pixelText, {txt: tx.txt, x, y, size: sc * (tx.grande ? 11 : 8) * pop, crit: tx.grande}); else pixelText(ctx, tx.txt, x, y, sc * (tx.grande || tx.ms ? 8 : 6) * pop, {fill: tx.col, stroke: '#10141a', px: sc / 2}); ctx.globalAlpha = 1; }
    textos = textos.filter((t) => !t.fin);
  }
  // antorchas del muro de arriba: las 4 de siempre, repetidas cada 384 px en las piezas más anchas
  const antorchasX = () => { const xs = []; for (let b = 0; b < W; b += W0) for (const x of [88, 152, 232, 296]) if (b + x < W - 40) xs.push(b + x); return xs; };
  let capaRey = null;
  function claros() { // lo que hace el Rey (manos, tumbas, huesos) se ve aunque la cripta esté oscura: abre claros en la penumbra
    const j = jefe, l = suyo()?.claros() || []; if (!(j?.mem || suyo()) || (j.muerto && !l.length)) return null;
    for (const o of jarrones) if (o.hp > 0 && o.tipo === 'mano') { const k = clamp((clock - o.m.t0 + 700) / 500, 0, 1); l.push([o.x, o.y - 10, 34, 0.9 * k]); } else if (o.hp > 0 && o.tipo === 'hueso') l.push([o.x, o.y, 16, 0.6]);
    for (const t of j.tumbas || []) l.push([t.x, t.y - 16, 58, 0.75 * clamp((t.fin ? t.fin + 500 - clock : clock - t.t0) / 400, 0, 1)]);
    if (!l.length) return null; const fo = otros.demonio.enFoso(), cw = fo ? vista.x1 - vista.x0 : W, ch = fo ? vista.y1 - vista.y0 : H; capaRey ||= document.createElement('canvas'); if (fo ? capaRey.width < cw || capaRey.height < ch : capaRey.width !== cw || capaRey.height !== ch) { capaRey.width = fo ? Math.max(capaRey.width, cw) : cw; capaRey.height = fo ? Math.max(capaRey.height, ch) : ch; }
    const c = capaRey.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = l.base || LUZ[maz]; c.fillRect(0, 0, cw, ch); if (fo) c.translate(-vista.x0, -vista.y0); if (!j.otro) l.push([j.x, j.y - 26, 98, 1]); c.globalCompositeOperation = 'lighten';
    for (const [x, y, q, a] of l) { const g = c.createRadialGradient(x, y, q * 0.2, x, y, q); g.addColorStop(0, `rgba(255,246,234,${a})`); g.addColorStop(1, 'rgba(255,246,234,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); }
    return capaRey;
  }
  function luz() { // penumbra con la luz cálida de las antorchas
    if (PR) { patio.luz(); return; }
    const claro = claros(); if (claro) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; if (otros.demonio.enFoso()) { const w = vista.x1 - vista.x0, h = vista.y1 - vista.y0; ctx.drawImage(claro, 0, 0, w, h, vista.x0, vista.y0, w, h); } else ctx.drawImage(claro, 0, 0); ctx.restore(); }
    else { ctx.save(); ctx.globalCompositeOperation = 'multiply'; { const base = enCocina() ? '#f6ead8' : (maz === 'grieta' && LUZ_FRACTURA[salaAct()?.mundo]) || (maz === 'guarida' && LUZ_TRAMO[mapa?.mundo]) || (maz === 'fortaleza' && jefe && '#c6bddc') || (maz === 'catedral' && (salaAct()?.tema === 'vigilia' || salaAct()?.luz) && !limpias.has(salaId) && '#8a86bd') || LUZ[maz] || LUZ.fortaleza; ctx.fillStyle = base; if (jefe && JEFES[maz] && !jefe.semi) { const g = ctx.createRadialGradient(jefe.x, jefe.y - 18 * (jefe.esc || 1), 14, jefe.x, jefe.y - 12 * (jefe.esc || 1), 74 * Math.min(1.35, jefe.esc || 1)); g.addColorStop(0, '#fff6ea'); g.addColorStop(1, base); ctx.fillStyle = g; } } { const x0 = Math.max(0, vista.x0), y0 = Math.max(0, vista.y0); ctx.fillRect(x0, y0, Math.min(W, vista.x1) - x0, Math.min(H, vista.y1) - y0); } ctx.restore(); }
    calaverasMiran();
    const L = capaLuz(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fl = 1 + Math.sin(clock / 90) * 0.05;
    if (otros.demonio.enFoso()) otros.demonio.luces(L);
    else if (maz === 'infierno') { cocina.halos(L); for (const [x, y, r] of [...BRASEROS.map((x) => [x, 44, 60]), ...PILARES.map(([x, y]) => [x, y - 14, 34]), ...charcosAct().map((c) => [c.x + 29, c.y + 28, 60])]) { const g = L.createRadialGradient(x, y, 2, x, y, r * fl); g.addColorStop(0, 'rgba(255,140,60,.4)'); g.addColorStop(1, 'rgba(255,90,30,0)'); L.fillStyle = g; L.fillRect(x - r - 10, y - r - 10, r * 2 + 20, r * 2 + 20); } }
    else if (maz === 'catedral') { // la luna por los vitrales; Kiki trae su propio foco
      luzCat.halos(L, [YO, ...amigosVivos(), ...ene.filter((e) => !e.muerto && !e.naciendo && e.st !== 'oculto')]); if (!salaAct()?.luz) for (const x of [48, 144, 240, 336]) { const g = L.createRadialGradient(x, 28, 2, x, 64, 62); g.addColorStop(0, 'rgba(150,170,255,.16)'); g.addColorStop(1, 'rgba(120,140,255,0)'); L.fillStyle = g; L.fillRect(x - 62, 0, 124, 128); }
      if (jefe && !jefe.muerto) { const g = L.createRadialGradient(jefe.x, jefe.y - 14, 4, jefe.x, jefe.y - 8, 46); g.addColorStop(0, jefe.f2 ? 'rgba(200,120,255,.1)' : 'rgba(255,214,140,.16)'); g.addColorStop(1, 'rgba(255,200,160,0)'); L.fillStyle = g; L.fillRect(jefe.x - 46, jefe.y - 56, 92, 96); }
    }
    else if (enCocina()) { for (const x of [72, 260]) { const g = L.createRadialGradient(x, 8, 2, x, 40, 110); g.addColorStop(0, 'rgba(255,214,140,.22)'); g.addColorStop(1, 'rgba(255,190,120,0)'); L.fillStyle = g; L.fillRect(x - 110, 0, 220, 160); }
      ctx.fillStyle = 'rgba(255,246,210,.7)'; for (let i = 0; i < 14; i++) { const t = clock / 9000 + i * 0.137, k = (t * 3.1 + i * 0.29) % 1, x = Math.round(110 + k * 80 + Math.sin(t * 6 + i) * 6), y = Math.round(60 + k * 120 + Math.cos(t * 5 + i * 2) * 4); if (Math.sin(clock / 700 + i * 1.7) > -0.3) ctx.fillRect(x, y, 1, 1); } }
    else antorchasX().forEach((x, i) => { // cada antorcha titila a su ritmo, alumbra el piso de abajo y suelta chispas
      if (!enVista(x - 80, 0, x + 80, T + 40)) return;
      const pas = Math.floor(clock / 70), azar = ((pas * 7919 + i * 104729) % 1000) / 1000, f = 1 + Math.sin(clock / 97 + i * 2.1) * 0.07 + Math.sin(clock / 41 + i * 5.3) * 0.05 + (azar - 0.5) * 0.08, al = 0.36 + (f - 1) * 1.2;
      let g = L.createRadialGradient(x, 30, 2, x, 50, 70 * f); g.addColorStop(0, `rgba(255,170,80,${al.toFixed(3)})`); g.addColorStop(1, 'rgba(255,140,60,0)'); L.fillStyle = g; L.fillRect(x - 80, 0, 160, 140);
      L.save(); L.translate(x, T + 16); L.scale(1, 0.42); g = L.createRadialGradient(0, 0, 2, 0, 0, 40 * f); g.addColorStop(0, `rgba(255,180,90,${(al * 0.45).toFixed(3)})`); g.addColorStop(1, 'rgba(255,150,70,0)'); L.fillStyle = g; L.fillRect(-44, -44, 88, 88); L.restore();
      for (let k = 0; k < 3; k++) { const t = ((clock / 900) + k / 3 + i * 0.29) % 1, ex = x + Math.sin(clock / 260 + k * 2 + i) * 2 + (k - 1), ey = 24 - t * 14; ctx.globalAlpha = 1 - t; ctx.fillStyle = t < 0.4 ? '#ffe07a' : '#ff8a3a'; ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1); }
      ctx.globalAlpha = 1; });
    if (maz === 'cripta' && !enCocina()) { for (const q of deco) if (q.tipo === 'brasero') { const x = q.sx + 8, y = q.sy + 10, f = 1 + Math.sin(clock / 83 + q.f) * 0.06, g = L.createRadialGradient(x, y, 2, x, y, 54 * f); g.addColorStop(0, 'rgba(255,170,80,.4)'); g.addColorStop(1, 'rgba(255,140,60,0)'); L.fillStyle = g; L.fillRect(x - 60, y - 60, 120, 120); }
      const LU = A.cri?.luciernagas; if (LU && mapa) { const fr = Math.floor(clock / 80) % 40, rr = azarCri(salaId * 131 + 7); for (let i = 0; i < 3; i++) { const x = 30 + rr() * (W - 150), y = T + 10 + rr() * (H - T - 90), k = (fr + i * 13) % 40; ctx.drawImage(LU, (k % 8) * 96, Math.floor(k / 8) * 64, 96, 64, Math.round(x), Math.round(y), 96, 64); } } }
    if (maz === 'infierno' && !otros.demonio.enFoso()) for (let i = 0; i < 18; i++) { const t = (clock / 1000 + i * 0.37) % 4, x = (i * 53 + Math.sin(clock / 700 + i) * 10) % (W - 40) + 20, y = H - 20 - t * 40; ctx.fillStyle = `rgba(255,${120 + (i % 3) * 40},50,${0.6 * (1 - t / 4)})`; ctx.fillRect(Math.round(x), Math.round(y), 1 + (i % 2), 1 + (i % 2)); }
    { const fg = salaAct()?.fogata; if (fg && fogataPrendida) luzFogata(L, fg[0], fg[1], clock, Math.min(1, (clock - fogataT) / 400)); } // la fogata prendida alumbra (la luz entra en 400 ms)
    luzOptativa(L); esp.luces(L); canones.luces(L);
    const g = L.createRadialGradient(yo.x, yo.y - 8, 2, yo.x, yo.y - 8, 52); g.addColorStop(0, 'rgba(255,230,190,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = g; L.fillRect(yo.x - 60, yo.y - 70, 120, 120);
    ctx.restore();
    for (const [x, y, w, h] of hoyosAct()) L.clearRect(x, y + (trampas.rotas.has(x + ',' + (y - 16)) ? 0 : 12), w, Math.max(4, h)); // el fondo de un hoyo no recibe luz
    // los halos se pintan en una capa chica (un píxel por píxel del mundo) y se suman de una vez, suavizados: en el
    // teléfono pintar cada degradado a pantalla completa era lo que más pesaba
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true; ctx.drawImage(luzCv, vista.x0, vista.y0); ctx.restore();
  }
  function corazon(x, y, s, lleno) { const m = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...']; for (let r = 0; r < m.length; r++) for (let c = 0; c < 7; c++) if (m[r][c] === 'x') { ctx.fillStyle = lleno ? (r === 0 || (r === 1 && c < 2) ? '#ff9aa6' : '#e0384e') : '#3a2f4a'; ctx.fillRect(x + c * s, y + r * s, s, s); } }
  // portal: óvalo oscuro con un anillo de puntos que gira (azul; dorado el del jefe)
  function dibujarPortal(p) {
    const e = Math.min(1, (clock - p.t0) / 400), rx = 13 * e, ry = 6 * e, cols = p.jefe ? ['#fff3a0', '#f7c548', '#e07b39'] : ['#d4f0ff', '#6fc3ff', '#7f8cff'];
    if (e <= 0) return; sombra(p.x, p.y + 2, 12 * e);
    ctx.fillStyle = p.jefe ? '#3a2410' : '#141a3a'; for (let yy = -ry; yy <= ry; yy++) { const ww = Math.round(rx * Math.sqrt(1 - (yy / ry) ** 2)); ctx.fillRect(Math.round(p.x - ww), Math.round(p.y - 8 + yy), ww * 2, 1); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + clock / 500, x = Math.round(p.x + Math.cos(a) * rx), y = Math.round(p.y - 8 + Math.sin(a) * ry); ctx.fillStyle = cols[i % 3]; ctx.fillRect(x - 1, y - 1, 2, 2); }
    for (let i = 0; i < 5; i++) { const t = ((clock / 900) + i / 5) % 1, x = Math.round(p.x + Math.sin(i * 2.3 + clock / 700) * rx * 0.6), y = Math.round(p.y - 8 - t * 22); ctx.globalAlpha = 1 - t; ctx.fillStyle = cols[i % 3]; ctx.fillRect(x, y, 1, 2); ctx.globalAlpha = 1; }
  }
  function cor(n, x, y, k) { ctx.drawImage(A.cor, n * 16, 0, 16, 16, Math.round(x), Math.round(y), 16 * k, 16 * k); }
  // minimapa: salas visitadas llenas, vecinas como contorno; íconos de altar, tesoro y jefe al verlas
  function banda(y, h, a) { // vidrio oscuro que se apaga por pasos hacia los lados, con sus dos separadores
    const U = Z.U, m = cv.width / 2, n = 8, p = Math.ceil(m * 0.6 / n / U) * U, i0 = Math.round(m * 0.6), d0 = Math.round(m * 1.4); ctx.fillStyle = 'rgba(13,15,27,.86)'; ctx.fillRect(i0, y, d0 - i0, h * U);
    for (let i = 0; i < n; i++) { ctx.globalAlpha = a * (1 - (i + 1) / (n + 1)); ctx.fillRect(d0 + i * p, y, p, h * U); ctx.fillRect(i0 - (i + 1) * p, y, p, h * U); } ctx.globalAlpha = a;
    for (const yy of [y, y + h * U]) Z.poner(Z.pieza('sep', 260, 5, (q) => cr.separador(q)), m - 130 * U, yy - 2 * U);
  }
  const MARCA = {altar: ['#d9a4ff', ['..x..', '.xxx.', 'xxxxx', '.xxx.', '..x..']], tesoro: ['#ffd76a', ['.xxx.', 'xxxxx', '.....', 'xx.xx', 'xxxxx']], jefe: ['#ff8078', ['.xxx.', 'xxxxx', 'x.x.x', 'xxxxx', '.x.x.']], elite: ['#ffae5c', ['x...x', 'xxxxx', 'x.x.x', '.xxx.', '..x..']], secreta: ['#9fe0ff', ['.xxx.', '...x.', '..x..', '.....', '..x..']], portal: ['#aab4ff', ['.xxx.', 'x...x', 'x.x.x', 'x...x', '.xxx.']], tienda: ['#7fc4ff', ['.xxx.', 'xx.xx', 'xx.xx', 'xx.xx', '.xxx.']], reto: ['#ff8a94', ['x...x', '.x.x.', '..x..', '.x.x.', 'x...x']], trato: ['#ec8cff', ['..x..', '..x..', '.xxx.', 'xxxxx', '.xxx.']], rescate: ['#a8efae', ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..']]}; // el color y el dibujito de cada sala
  function minimapa(u, b) {
    const U = Z.U, cw = 9, ch = 7, g = 2, vistas = new Set();
    for (const id of visitadas) { vistas.add(id); for (const id2 of Object.values(puertasDe(mapa, mapa.salas[id]))) if (mapa.salas[id2].tipo !== 'secreta' || abiertas.has(Math.min(id, id2) + '-' + Math.max(id, id2))) vistas.add(id2); }
    if (vian.has('cometas') || plato.mapa()) for (const sa of mapa.salas) if (sa.tipo !== 'secreta') vistas.add(sa.id); // la cometa lo ve todo desde arriba
    const L = [...vistas].map((id) => mapa.salas[id]), fx = L.map((q) => q.gx), fy = L.map((q) => q.gy); let ax = Math.min(...fx), ay = Math.min(...fy), nx = Math.max(...fx) - ax + 1, ny = Math.max(...fy) - ay + 1;
    if (nx < 3) { ax -= (3 - nx) / 2; nx = 3; } if (ny < 3) { ay -= (3 - ny) / 2; ny = 3; }
    const an = nx * (cw + g) - g + 10, al = ny * (ch + g) - g + 10, x0 = Math.round(cv.width - 14 * dpr - (32 + an) * U), y0 = 10 * dpr, p = [], en = (q) => [Math.round(5 + (q.gx - ax) * (cw + g)), Math.round(5 + (q.gy - ay) * (ch + g))];
    mapaIni = x0; for (const q of L) for (const id2 of Object.values(puertasDe(mapa, q))) { const z = mapa.salas[id2]; if (!vistas.has(id2) || !(visitadas.has(q.id) || visitadas.has(id2)) || (z.gx < q.gx || z.gy < q.gy)) continue; const [x, y] = en(q); p.push(z.gx > q.gx ? [x + cw, y + 3, g, 1, '#8791bd'] : [x + 4, y + ch, 1, g, '#8791bd']); }
    for (const q of L) {
      const [x, y] = en(q), v = visitadas.has(q.id), aqui = q.id === salaId, m = MARCA[q.tipo], ver = m && !(limpias.has(q.id) && q.tipo !== 'jefe' && q.tipo !== 'portal');
      p.push([x, y, cw, ch, aqui ? CZ.oro : v ? '#454e74' : 'rgba(84,94,136,.42)'], ...(v || aqui ? [[x, y, cw, 1, aqui ? CZ.chispa : '#6d78a8']] : []));
      if (ver) m[1].forEach((f, j) => [...f].forEach((o, i) => { if (o !== '.') p.push([x + 2 + i, y + 1 + j, 1, 1, aqui ? CZ.tinta : m[0]]); })); else if (aqui) p.push(...cr.romboLleno(x + 4, y + 3, 1, CZ.tinta));
    }
    Z.poner(Z.pieza('mapa', an, al, (a, h) => [...cr.relleno(a, h, 1, 'rgba(15,17,33,.72)'), ...cr.borde(a, h)]), x0, y0); cr.pinta(ctx, p, x0, y0, U);
    const E = etapaDe(piso); pixelText(ctx, `${E.etapa + 1}-${E.n}`, b.pausa.x * dpr, b.pausa.y * dpr + 26 * U, 11 * U, {fill: CZ.claro, stroke: '#10141a', px: Math.max(1, U / 2)});
  }
  function pintarCartel() {
    if (cartel) { const k = (clock - cartel.t0) / cartel.dur; if (k > 1) cartel = null; else if (!enIntro()) { ctx.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1; const y = Math.round(cv.height * 0.36); banda(y, 40, ctx.globalAlpha); titulo(cartel.txt, cv.width / 2, y + 28 * Z.U, CZ.claro); ctx.globalAlpha = 1; } }
  }
  function hud() {
    if (otros.demonio.cine()) { pintarCartel(); return; } // mientras se abre la grieta no hay botones ni corazones encima
    const b = botones(), u = b.u * dpr, U = Z.U, kc = Math.max(2, Math.round(u * 0.42)), nI = yo.max + (yo.cristal || 0) + (yo.escMax || 0), fil = Math.max(5, Math.floor(cv.width * 0.4 / (15 * kc))), hayOro = !PR && (oro > 0 || monedas.length > 0), wI = Math.min(nI, fil) * 15 * kc + kc, wG = GU ? (CAIDAS_MAX * 9 + 6) * kc : 0, wO = hayOro ? (Z.ancho(String(oro)) + 28) * U : 0, pb = {x: 10 * dpr, y: 10 * dpr, w: Math.ceil((wI + wG + wO) / U) + 12, h: Math.max(26, Math.ceil((Math.ceil(nI / fil) * 16 * kc) / U) + 10)}; let iHud = yo.max; hudFin = [pb.x + pb.w * U, pb.y + pb.h * U]; // iHud: el lugar después del último ícono de la fila (corazones, cristales y escudos)
    if (PR) patio.hud(u); else if (A.cor) { const k = kc, ciego = plato.ciego(), bajo = !ciego && yo.hp <= 1 && Math.sin(clock / 90) > 0; let i = 0; Z.poner(Z.pieza('mapa', pb.w, pb.h, (a, h) => [...cr.relleno(a, h, 1, 'rgba(15,17,33,.72)'), ...cr.borde(a, h)]), pb.x, pb.y);
      const filas = Math.ceil(nI / fil), X = (n) => pb.x + 6 * U + (n % fil) * 15 * k, Y = (n) => Math.round(pb.y + (pb.h * U - filas * 16 * k) / 2) + Math.floor(n / fil) * 16 * k;
      for (; i < yo.max; i++) { const q = ciego ? 0 : Math.round(Math.max(0, Math.min(1, yo.hp - i)) * 4); cor((i < yo.arm ? 5 : 0) + 4 - q, X(i), Y(i) - (q && bajo ? k : 0), k); if (ciego) Z.texto('?', X(i) + 7.5 * k, Y(i) + 11 * k, {al: 'center', col: CZ.txt2}); }
      for (let c = 0; c < (yo.cristal || 0); c++, i++) cor(20, X(i), Y(i) + Math.round(Math.sin(clock / 400 + c) * k * 0.6), k);
      { const px0 = pixelCalabozo(); ctx.imageSmoothingEnabled = false; for (let e = 0; e < yo.escMax; e++, i++) { const lleno = e < yo.esc, sube = lleno && e === yo.esc - 1 && clock - (yo.escSube || 0) < 300, ry = sube && yo.escSube ? -Math.sin((clock - yo.escSube) / 300 * Math.PI) * 2 * k : 0;
        ctx.drawImage(lleno ? px0.escudo : px0.escudoVacio, Math.round(X(i) + k), Math.round(Y(i) + k + ry), 13 * k, 14 * k); } }
      if (yo.rompe && clock - yo.rompe < 360) { ctx.globalAlpha = 1 - (clock - yo.rompe) / 360; cor(clock - yo.rompe < 160 ? 21 : 22, X(i - 1) + 15 * k, Y(i - 1) + (clock - yo.rompe) / 40 * k, k); ctx.globalAlpha = 1; } iHud = i; }
    else if (A.ui) { const k = Math.max(2, Math.round(u * 0.42)); for (let i = 0; i < yo.max; i++) { const hx = u * 2.5 + i * 15 * k, hy = u * 2.5 - (i < yo.hp && yo.hp <= 1 && Math.sin(clock / 90) > 0 ? k : 0); if (i < yo.arm && A.armado) ctx.drawImage(A.armado, Math.round(hx - k), Math.round(hy - k), A.armado.width * k, A.armado.height * k); ui(i < yo.hp ? 'lleno' : 'vacio', hx, hy, k); } }
    else for (let i = 0; i < Math.min(5, yo.max); i++) corazon(u * 3 + i * u * 6.5, u * 3, Math.round(u * 0.75), i < yo.hp);
    if (GU) { const k = Math.max(2, Math.round(u * 0.42)); brasasHud(ctx, Math.round(pb.x + 6 * U + wI + 5 * k), Math.round(pb.y + pb.h * U / 2 - 4 * k), k, CAIDAS_MAX - caidasN); } // la Guarida larga: una brasa por caída que te queda
    if (F.energia && !man.conTambor()) { cr.pinta(ctx, cr.barra(70, 6, yo.energia / 100, ['#bfe3ff', '#6fa2e0']), pb.x, pb.y + (pb.h + 4) * U, U); }
    if (mapa && salaId >= 0 && !PR) minimapa(u, b);
    if (jefe && !jefe.muerto && (!jefe.entrando || intro)) {
      const bw = Math.floor(Math.min(cv.width * 0.46, u * 84) / U), rt = intro ? clock - intro.t0 - INTRO.sale : 1e9, frac = Math.max(0, jefe.hp) / jefe.max;
      if (jefe.fant == null || jefe.fant < frac) jefe.fant = frac; else if (clock - (jefe.hurt || 0) > 450) jefe.fant = Math.max(frac, jefe.fant - 0.006);
      const llena = Math.max(0, Math.min(1, (rt - 220) / 650));
      if (intro && llena > 0 && llena < 1 && llena >= intro.tic) { intro.tic = llena + 0.09; son('conteo', 0.22, 0.8 + llena * 0.7); }
      const alta = jefe.otro === 'demonio', libre = mapaIni - hudFin[0]; // abajo está su boca: su barra va arriba, entre los corazones y el mapa
      if (rt >= 0) barraJefe({Z, cx: alta ? hudFin[0] + libre / 2 : cv.width / 2, y: alta ? 20 * U : cv.height - 22 * U, w: alta ? Math.min(bw, Math.floor(libre / U) - 16) : bw, frac, fantasma: jefe.fant, corte: jefe.corte, corte2: jefe.otro ? OTROS[maz]?.ojo : 0, f2: jefe.semi ? jefe.hp < jefe.max / 2 : fase2(), aparece: Math.min(1, rt / 220), llena, nombre: jefe.semi ? SEMI_NOM[jefe.semi] : nomJefe(), maz});
    }
    if (w?.fam === 'hacha' && tactil()) { miraTel(); hachaFuera(); }
    if (tactil() && !fin?.panel) { // controles táctiles
      botonAtaque(b);
      if (joy) { ctx.fillStyle = 'rgba(14,15,26,.3)'; ctx.strokeStyle = 'rgba(236,229,216,.42)'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(joy.ox * dpr, joy.oy * dpr, 46 * dpr, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(236,229,216,.62)'; ctx.beginPath(); ctx.arc(joy.x * dpr, joy.y * dpr, 18 * dpr, 0, 7); ctx.fill(); }
      if (apunta?.a != null) { const [x, y] = P(yo.x, yo.y - 9); ctx.strokeStyle = 'rgba(255,248,230,.6)'; ctx.lineWidth = sc; ctx.setLineDash([sc * 2, sc * 3]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(apunta.a) * 60 * sc, y + Math.sin(apunta.a) * 60 * sc); ctx.stroke(); ctx.setLineDash([]); }
    }
    if (!fin?.panel && tactil()) botonRodar(b); // en PC se rueda con espacio o shift
    if (!fin?.panel) { botonArmas(b); botonEsp(b); botonCosa(b); cosaCapa(u); leerTumba(); }
    if (puedePausar()) botonPausa(b);
    if (!fin?.panel) { // monedas ganadas en la partida, debajo de los corazones
      const k = kc, y0 = pb.y + (pb.h + (F.energia && !man.conTambor() ? 14 : 5)) * U + (yo.hueso > 0 ? 12 * k : 0), pop = clock - oroPop < 160;
      if (hayOro) { const s = String(oro), xx = pb.x + (pb.w - 8) * U, yy = Math.round(pb.y + pb.h * U / 2); Z.texto(s, xx, yy + 4 * U - (pop ? U : 0), {al: 'right', col: pop ? CZ.chispa : CZ.claro}); moneda(xx - (Z.ancho(s) + 11) * U, yy); } // las monedas de la partida
      const conPlato = plato.icono(ctx, Math.round(pb.x), Math.round(y0), k) ? 1 : 0; // el plato que llevas en la guata va primero
      Object.entries(bend).forEach(([bk, nv], j0) => { const i = j0 + conPlato, ic = A.reliq?.[bk], pr = Math.max(4, Math.min(8, Math.floor(cv.width * 0.3 / (12 * k)))), bx = Math.round(pb.x + (i % pr) * 12 * k), by = Math.round(y0) + Math.floor(i / pr) * 16 * k; if (!ic) return; const h2 = ic.height / 2; ctx.drawImage(ic, bx, by, ic.width * k / 2, h2 * k); for (let j = 0; j < nv; j++) { ctx.fillStyle = '#10141a'; ctx.fillRect(bx + (1 + j * 3) * k, by + (h2 + 1) * k, 3 * k, 3 * k); ctx.fillStyle = QCOL[2 + nv]; ctx.fillRect(bx + (1.5 + j * 3) * k, by + (h2 + 1.5) * k, 2 * k, 2 * k); } });
      if (yo.hueso > 0) { const ic = A.suelto?.hueso; if (ic) for (let j = 0; j < yo.hueso; j++) ctx.drawImage(ic, Math.round(pb.x + j * 9 * k), Math.round(y0 - 12 * k), ic.width * k / 2, ic.height * k / 2); }
      const vivo = racha.n >= 2 && clock - racha.t < rachaDur();
      if (vivo) { const e = clock - racha.pop, pop2 = e < 180 ? 1 + (1 - e / 180) * 0.6 : 1, quedan = 1 - (clock - racha.t) / rachaDur(), hito = RACHA_TXT.find(([n]) => racha.n >= n), col = colRacha(racha.n, cv.width / 2, u * 9), cx2 = cv.width / 2, cy2 = u * 9;
        pixelText(ctx, 'x' + racha.n, cx2, cy2, u * 8 * pop2, {fill: col, stroke: '#10141a', px: Math.max(1, u / 2)});
        if (hito) pixelText(ctx, hito[1], cx2, cy2 + u * 4.5, u * 3.4, {fill: colRacha(racha.n, cx2, u * 14), stroke: '#10141a', px: Math.max(1, u / 3)});
        cr.pinta(ctx, cr.barra(56, 4, quedan), Math.round(cx2 - 28 * Z.U), Math.round(cy2 + u * 6.2), Z.U); }
    }
    if (anuncio) { const e = clock - anuncio.t0, R = anuncio.R, col = R.col || QCOL[R.q]; if (e > 2600) anuncio = null; else {
      const a = e < 200 ? e / 200 : e > 2200 ? (2600 - e) / 400 : 1, U = Z.U, l = Z.partir(R.txt, Math.min(300, Math.floor(cv.width / U) - 40)), y0 = Math.round(cv.height * 0.2), cx3 = cv.width / 2; ctx.save(); ctx.globalAlpha = a; banda(y0, 38 + l.length * 13, a);
      const I = [A.reliq?.[R.k], R.k2 && A.reliq?.[R.k2]].filter(Boolean), z = 2 * U, sube = Math.round((1 - clamp(e / 220, 0, 1)) ** 2 * 8) * U; ctx.imageSmoothingEnabled = false;
      I.forEach((im, i) => ctx.drawImage(im, Math.round(cx3 + (I.length > 1 ? (i ? 8 * U : -im.width * z - 8 * U) : -im.width * z / 2)), y0 + 4 * U - im.height * z - sube, im.width * z, im.height * z)); if (I.length > 1) Z.texto('+', cx3, y0 - 14 * U, {tam: 't', al: 'center', col: CZ.claro});
      Z.texto(R.nom, cx3, y0 + 22 * U, {tam: 't', al: 'center', col: R.combo ? CZ.claro : col}); l.forEach((s, i) => Z.texto(s, cx3, y0 + (36 + i * 13) * U, {al: 'center'})); ctx.restore(); } }
    dibujarHabla();
    pintarCartel();
    if (eleccion) cartasBend(u);
    if (fin?.panel) panel(u);
  }
  // Elección de bendición: tres cartas; el marco va por nivel (azul, morado, dorado) y brilla si abre una combinación.
  function partir(t2, max) { const out = []; let l = ''; for (const w2 of t2.split(' ')) { if (l && (l + ' ' + w2).length > max) { out.push(l); l = w2; } else l = l ? l + ' ' + w2 : w2; } if (l) out.push(l); return out; }
  function cartasBend(u) {
    const el = eleccion, n = el.cartas.length, ent = clamp((performance.now() - el.t0) / 260, 0, 1), U = Z.U, W1 = cv.width / U, H1 = cv.height / U;
    ctx.fillStyle = `rgba(8,9,20,${0.74 * ent})`; ctx.fillRect(0, 0, cv.width, cv.height);
    if (el.grilla) { patio.grilla(u, el, ent); return; }
    el.lista = el.cartas.every((c) => c.k === 'op' && !A.reliq?.[c.ic]); if (el.lista) { listaMenu(el, ent, W1, H1); return; }
    const w = Math.min(136, Math.floor((W1 - 14) / n) - 8), tope = Math.floor(H1) - 56, foto = Math.min(62, Math.round(tope * 0.36)), h = Math.min(tope, Math.max(foto + 66, ...el.cartas.map((c) => renglones(c, w, false).alto + foto + 12))), x0 = Math.round((cv.width - (n * (w + 8) - 8) * U) / 2), y0 = (Math.round((H1 - h - 34) / 2) + 30 + Math.round((1 - ent) ** 3 * 14)) * U;
    Z.texto(el.titulo || 'Elige una bendición', cv.width / 2, y0 - 20 * U, {tam: 't', al: 'center', col: CZ.claro}); Z.poner(Z.pieza('sep', 200, 5, (a) => cr.separador(a)), cv.width / 2 - 100 * U, y0 - 13 * U);
    el.cajas = []; el.cartas.forEach((c, i) => carta(c, i === el.sel, x0 + i * (w + 8) * U, y0 - (i === el.sel ? 3 * U : 0), w, h, el, foto));
  }
  function listaMenu(el, ent, W1, H1) { // Pausa y otras decisiones sin dibujo: una ventana con una fila por opción
    const U = Z.U, w = Math.min(236, Math.floor(W1) - 16), F2 = el.cartas.map((c) => { const l = Z.partir(c.txt, w - 44); return {c, l, h: 26 + l.length * 12}; }), h = 44 + F2.reduce((a, f) => a + f.h + 4, 0), x = Math.round((cv.width - w * U) / 2), y = Math.max(2, Math.round((H1 - h) / 2) + Math.round((1 - ent) ** 3 * 12)) * U; let yy = y + 36 * U;
    ctx.save(); ctx.globalAlpha = ent; Z.marco(x, y, w, h); Z.texto(el.titulo || '', cv.width / 2, y + 20 * U, {tam: 't', al: 'center', col: CZ.claro}); Z.poner(Z.pieza('sep', w - 40, 5, (a) => cr.separador(a)), x + 20 * U, y + 26 * U); el.cajas = [];
    F2.forEach(({c, l, h: hf}, i) => { const sel = i === el.sel; el.cajas.push({x: x + 10 * U, y: yy, w: (w - 20) * U, h: hf * U}); Z.poner(Z.pieza('fila' + sel, w - 20, hf, (a, b) => cr.fila(a, b, sel ? 'viva' : 'normal')), x + 10 * U, yy); ctx.globalAlpha = c.off ? 0.45 : ent;
      cr.pinta(ctx, sel ? [...cr.romboLleno(0, 0, 3, CZ.oro), ...cr.romboLleno(0, 0, 1, CZ.chispa)] : cr.rombo(0, 0, 3, CZ.linea2), x + 20 * U, yy + 12 * U, U); Z.texto(c.nom, x + 30 * U, yy + 16 * U, {col: sel ? CZ.chispa : c.col}); l.forEach((s, j) => Z.texto(s, x + 30 * U, yy + (29 + j * 12) * U, {col: CZ.txt2})); ctx.globalAlpha = ent; yy += (hf + 4) * U; }); ctx.restore();
  }
  // lo que dice una carta, ya partido en renglones: [texto, color, cuánto baja]
  function renglones(c, w, viva) {
    const arma = c.k === 'arma', op = c.k === 'op', T2 = arma ? TEMPLATES[c.id] : null, q = T2?.q ?? 0, col = colCarta(c), de = (s, k, d) => (s ? Z.partir(s, w - 12).map((l) => [l, k, d]) : []);
    const sub = arma ? c.off ? (c.tuya ? 'Ya es tuya' : 'Muy buena para llevarla') : QNOM[q] || '' : op ? '' : c.nivel > 1 ? `Nivel ${c.nivel}` : 'Nueva', cab = [...de(arma ? T2?.name || c.id : c.nom, viva ? CZ.chispa : col, 13), ...de(sub, c.off ? CZ.mal : CZ.txt3, 12)];
    const txt = de(arma ? (c.off ? '' : FAM_NOM[T2?.fam] || '') : c.txt, CZ.txt2, 12), pie = [...(c.combo ? de(`Abre ${COMBOS[c.combo].nom}`, CZ.oro, 12) : []), ...(c.trans ? de(`Transforma: ${FAMILIAS[c.trans].nom}`, FAMILIAS[c.trans].col, 12) : []), ...(c.pacto ? de('Cuesta 1 corazón', CZ.mal, 12) : []), ...(arma && !c.off && mochila.armas.includes(c.id) && el2() === 'cofre' ? de('Ya la tienes', CZ.txt3, 12) : [])];
    return {cab, txt, pie, alto: [...cab, ...txt, ...pie].reduce((a, r) => a + r[2], 0) + 12 + (pie.length ? 6 : 0)};
  }
  const colCarta = (c) => (c.k === 'arma' ? cr.COLOR_Q[TEMPLATES[c.id]?.q ?? 0] : c.k === 'op' ? c.col : FAMILIAS[c.fam]?.col || CZ.oro);
  // una carta: arriba su dibujo sobre la luz de su rareza (o del color de la opción); abajo, qué es y qué hace. Apagada si no se puede elegir
  const FAM_NOM = {espada: 'Espada', hacha: 'Hacha', lanza: 'Lanza', arco: 'Arco', tirador: 'Tirador', baston: 'Bastón', daga: 'Daga', martillo: 'Martillo', puño: 'Puños'};
  function carta(c, sel, x, y, w, h, el, foto) {
    const U = Z.U, arma = c.k === 'arma', op = c.k === 'op', q = arma ? TEMPLATES[c.id]?.q ?? 0 : null, col = colCarta(c), cx = x + w * U / 2, viva = sel && !c.off;
    el.cajas.push({x, y, w: w * U, h: h * U}); ctx.save(); if (c.off) ctx.globalAlpha = 0.5;
    const luz = c.pacto ? '255,104,120' : c.combo || c.trans ? '247,205,110' : viva ? '240,223,174' : null, pul = c.pacto || c.combo || c.trans ? 0.7 + 0.3 * Math.sin(clock / 180) : 1; // un resplandor si está elegida o si es especial
    if (luz) for (const [m, a] of [[5, 0.1], [3, 0.16], [1, 0.3]]) { ctx.fillStyle = `rgba(${luz},${a * pul})`; ctx.fillRect(x - m * U, y - m * U, (w + 2 * m) * U, (h + 2 * m) * U); }
    Z.poner(Z.pieza(`carta${arma ? q : col}${viva}${foto}`, w, h, (a, b) => [...cr.relleno(a, b, 1, 'rgb(17,19,35)'), ...cr.mover(cr.luzQ(a - 10, foto, arma ? q : cr.tonoDe(col)), 5, 5), ...cr.mover(cr.borde(a - 8, foto + 2), 4, 4), ...cr.borde(a, b, viva)]), x, y);
    const fr = arma && recorte(c.id), ic = !arma && A.reliq?.[op ? c.ic : c.k], iw = fr ? fr[2] : ic?.width, ih = fr ? fr[3] : ic?.height; ctx.imageSmoothingEnabled = false;
    if (iw) { const z = clamp(Math.floor((foto - 8) / Math.max(iw, ih)), 1, 2) * U, dx = Math.round(cx - iw * z / 2), dy = Math.round(y + (5 + foto / 2) * U - ih * z / 2) + (viva ? Math.round(Math.sin(clock / 260)) * U : 0); if (fr) ctx.drawImage(G.obj, fr[0], fr[1], iw, ih, dx, dy, iw * z, ih * z); else ctx.drawImage(ic, dx, dy, iw * z, ih * z); }
    else Z.poner(Z.pieza('no', 7, 7, () => cr.cruz(0, 0, CZ.txt)), cx - 7 * U / 2, y + (5 + foto / 2 - 3.5) * U);
    const R = renglones(c, w, viva); let ty = foto + 20; const T = ([s, k, d]) => { Z.texto(s, cx, y + ty * U, {al: 'center', col: k}); ty += d; };
    R.cab.forEach(T); ty += 4; for (const r of R.txt) if (ty <= h - 6 - R.pie.length * 12) T(r); ty = h - 8 - (R.pie.length - 1) * 12; R.pie.forEach(T); ctx.restore();
  }
  const el2 = () => (eleccion?.titulo || '').includes('cofre') ? 'cofre' : '';
  // Los botones: redondos, de vidrio oscuro y con un aro claro (dorado el de atacar), como los de la Plaza.
  const trazos = (s, [a, b]) => s.split('/').flatMap((f, y) => [...f.matchAll(/a+|b+/g)].map((m) => [m.index, y, m[0].length, 1, m[0][0] === 'a' ? a : b]));
  function signo(k, x, y, {vivo = false, apagado = false} = {}) { // dorado cuando está listo, tenue mientras se recarga
    const U = Z.U, l = LADO_SIGNO; ctx.save(); if (apagado) ctx.globalAlpha *= 0.4; Z.poner(Z.pieza('signo' + k + vivo, l, l, () => trazos(SIGNOS[k], vivo ? ['#ffe6a6', '#cf963c'] : ['#fff6e0', '#a99c86'])), x - l * U / 2, y - l * U / 2); ctx.restore();
  }
  const aro = (x, y, r, col, g, a = 0, k = 1) => { ctx.strokeStyle = col; ctx.lineWidth = g; ctx.beginPath(); ctx.arc(x, y, r - g / 2, -Math.PI / 2 + a * Math.PI * 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); };
  function redondo(b, {oro = false, hund = false, falta = 0, llena = 0} = {}) { // falta: cuánto queda de recarga; llena: cuánto lleva la especial
    const x = b.x * dpr, y = b.y * dpr, r = b.r * dpr * (hund ? 0.93 : 1), g = ctx.createRadialGradient(x, y - r * 0.26, r * 0.1, x, y, r), c = oro ? ['rgba(70,64,50,.74)', 'rgba(18,16,22,.86)'] : ['rgba(52,56,80,.68)', 'rgba(14,15,26,.8)'];
    g.addColorStop(0, c[0]); g.addColorStop(0.74, c[1]); g.addColorStop(1, c[1]); ctx.fillStyle = 'rgba(10,11,20,.45)'; ctx.beginPath(); ctx.arc(x, y, r + 2 * dpr, 0, 7); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    aro(x, y, r, oro ? CZ.oro : falta > 0 || llena ? 'rgba(236,229,216,.3)' : 'rgba(236,229,216,.78)', (oro ? 3 : 2) * dpr);
    if (falta > 0) aro(x, y, r, 'rgba(236,229,216,.8)', 2 * dpr, 0, 1 - falta); if (llena > 0) aro(x, y, r, llena >= 1 ? CZ.chispa : '#f0c66a', 3 * dpr, 0, llena);
    if (llena >= 1) { const k = (clock / 900) % 1; ctx.globalAlpha = 1 - k; aro(x, y, r + (3 + k * 9) * dpr, '#f0c66a', 2 * dpr); ctx.globalAlpha = 1; }
    return [Math.round(x), Math.round(y), r];
  }
  const RECORTES = new Map();
  function recorte(id) { // la parte dibujada de un ícono, sin el aire de alrededor
    const n = TEMPLATES[id]?.icon, fr = n && G.objMap?.[n]; if (!fr || !G.obj) return null; if (RECORTES.has(n)) return RECORTES.get(n);
    const c = document.createElement('canvas'), [fx, fy, fw, fh] = fr; c.width = fw; c.height = fh; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(G.obj, fx, fy, fw, fh, 0, 0, fw, fh);
    const d = g.getImageData(0, 0, fw, fh).data; let x0 = fw, y0 = fh, x1 = -1, y1 = -1; for (let i = 0; i < fw * fh; i++) if (d[i * 4 + 3] > 8) { const x = i % fw, y = (i - x) / fw; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const r = x1 < 0 ? fr : [fx + x0, fy + y0, x1 - x0 + 1, y1 - y0 + 1]; RECORTES.set(n, r); return r;
  }
  function enCuadro(x, y, lado, id) { // el arma centrada en un cuadro, al mismo tamaño de punto que la interfaz
    const fr = recorte(id); if (!fr) return false; const [fx, fy, fw, fh] = fr, e = clamp(Math.floor(lado / Math.max(fw, fh)), 1, Z.U);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(G.obj, fx, fy, fw, fh, Math.round(x - fw * e / 2), Math.round(y - fh * e / 2), fw * e, fh * e); ctx.restore(); return true;
  }
  function teclita(s, x, y) { Z.poner(Z.pieza('tecla', 13, 13, (a, b) => [...cr.relleno(a, b, 1, 'rgba(15,17,33,.92)'), ...cr.borde(a, b)]), x - 6.5 * Z.U, y - 6.5 * Z.U); Z.texto(s, x + Z.U / 2, y + 4 * Z.U, {al: 'center', col: CZ.txt}); }
  function botonAtaque(b) { const [x, y, r] = redondo(b.ataque, {oro: true, hund: !!apunta}); if (hacha || !w || !enCuadro(x, y, r * 1.35, w.k)) signo('puño', x, y); }
  function botonArmas(b) { // las dos armas en sus casillas; la de la mano, encendida
    const c = b.cambio, U = Z.U, t = 32, x = Math.round(c.x * dpr), y = Math.round(c.y * dpr), n = mochila.armas.length;
    mochila.armas.forEach((id, i) => {
      const mano = i === mochila.mano, q = TEMPLATES[id]?.q ?? 0, bx = x + (n === 1 ? -t / 2 : i ? 2 : -t - 2) * U, by = y - (t / 2 + (mano ? 2 : 0)) * U; ctx.globalAlpha = mano ? 1 : 0.72;
      Z.poner(Z.pieza('ca' + q + mano, t, t, (a, e) => cr.casilla(a, e, q, mano)), bx, by); enCuadro(bx + t / 2 * U, by + t / 2 * U, (t - 5) * U, id); ctx.globalAlpha = 1;
    });
    if (!tactil()) teclita('Q', x, y + (t / 2 + 1) * U); else if (n > 1) Z.poner(Z.pieza('cambia', 13, 13, (a, e) => [...cr.relleno(a, e, 1, 'rgba(15,17,33,.92)'), ...cr.borde(a, e), [3, 4, 6, 1, CZ.claro], [8, 3, 1, 3, CZ.claro], [4, 8, 6, 1, CZ.oro], [4, 7, 1, 3, CZ.oro]]), x - 6.5 * U, y + (t / 2 - 6) * U);
    if (armaBajo() || (cosa && cosaBajo())) Z.cartel(tactil() ? 'Tomar' : 'Q: tomar', x, y - (t / 2 + 38) * U, 'vivo');
  }
  // La especial: su aro se llena con cada golpe que aciertas y late cuando está lista; mientras se recarga, el aro va dando la vuelta.
  function botonEsp(b) {
    const c = b.esp, esHacha = w?.fam === 'hacha', lleno = espN >= espMax(), seg = !esHacha && man.segunda(), rec = hacha ? 1 : esHacha ? Math.min(clamp((clock - hachaT) / HACHA.espera, 0, 1), man.recarga()) : seg ? 1 : man.recarga();
    const [x, y, r] = redondo(c, {hund: !!tirar || dedoEsp != null, falta: 1 - rec, llena: Math.min(1, espN / espMax())}), late = seg || lleno || hacha?.st === 'clavada';
    if (!esHacha || hacha || !enCuadro(x, y, r * 1.35, w.k)) signo(hacha ? 'vuelve' : lleno && !seg ? 'estrella' : SIGNOS[fam] ? fam : 'estrella', x, y, {vivo: late, apagado: rec < 1});
    if (!tactil()) teclita('R', x, y + r - 2 * Z.U);
  }
  function miraTel() { // hacia dónde sale, y dónde queda
    if (tirar?.a == null) return; const m = manoYo(), objs = blancosHacha(), a = imanHacha(tirar.a, m.x, m.y, objs), c = caeHacha(m.x, m.y, a, objs, chocaHacha), n = Math.floor(c.d / 7), corre = (clock / 45) % 7;
    for (let i = 1; i <= n; i++) { const d = i * 7 + corre; if (d < 12 || d > c.d) continue; const [x, y] = P(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d); ctx.globalAlpha = 0.85; ctx.fillStyle = '#1a1c2c'; ctx.fillRect(Math.round(x - sc), Math.round(y), 3 * sc, sc); ctx.fillRect(Math.round(x), Math.round(y - sc), sc, 3 * sc); ctx.fillStyle = c.o ? '#ffd45c' : '#fff8e6'; ctx.fillRect(Math.round(x), Math.round(y), sc, sc); }
    const [x, y] = P(c.x, c.y), r = Math.round((c.o ? (c.o.r || 6) + 4 : 4) + Math.sin(clock / 110)) * sc; ctx.fillStyle = c.o ? '#ffd45c' : '#fff8e6';
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillRect(Math.round(x + sx * r - (sx > 0 ? 2 * sc : 0)), Math.round(y + sy * r), 3 * sc, sc); ctx.fillRect(Math.round(x + sx * r), Math.round(y + sy * r - (sy > 0 ? 2 * sc : 0)), sc, 3 * sc); }
    ctx.globalAlpha = 1;
  }
  function hachaFuera() { // clavada fuera de la pantalla: una flecha en el borde dice por dónde anda
    if (!hacha || hacha.st === 'alza') return; const [x, y] = P(hacha.x, hacha.y), m = 9 * sc; if (x > 0 && x < cv.width && y > 0 && y < cv.height) return;
    const px = clamp(x, m, cv.width - m), u = Math.min(cv.width, cv.height) / 100, py = clamp(y, m, cv.height - (x > cv.width - 62 * u ? 57 * u : m)), a = Math.atan2(y - py, x - px), p = sc; ctx.save(); ctx.translate(Math.round(px), Math.round(py)); ctx.rotate(Math.round(a / (Math.PI / 4)) * Math.PI / 4);
    for (const [col, e] of [['#1a1c2c', 1], ['#ffd45c', 0]]) { ctx.fillStyle = col; for (let i = 0; i < 5; i++) ctx.fillRect((i - 1) * p - e * p, (i - 4) * p - e * p, p + 2 * e * p, (9 - 2 * i) * p + 2 * e * p); } ctx.restore();
  }
  // Kiki habla solo dos veces: al presentarse y al pasar a la fase 2. Retrato grande abajo a la izquierda y globo letra por letra.
  // Cuadros de kiki-caras.png (150x160 cada uno): 0-1 habla, 2-3 nya, 4 susto, 5-7 poseída, 8-9 grito, 10-11 grito quieta
  function dialogoKiki(t, fin, texto, cuadro, col, desde = 300, im = A.caras) {
    if (!im) return;
    const k = Math.max(1, Math.round(cv.height * 0.42 / 160)), pw = 150 * k, ph = 160 * k, paso = (v) => Math.floor(clamp(v, 0, 1) * 4) / 4;
    const entra = paso(t / 240) * (1 - paso((t - (fin - 240)) / 240)), x = Math.round(cv.width * 0.02 - (1 - entra) * (pw + cv.width * 0.02)), y = cv.height - ph;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(im, cuadro * 150, 0, 150, 160, x, y, pw, ph);
    const tl = t - desde, n = Math.min(texto.length, Math.max(0, Math.floor(tl / 36)));
    if (tl > 0 && entra >= 1) {
      const U = Z.U, max = Math.floor((cv.width - x - pw * 0.78) / U) - 34, l = Z.partir(texto, Math.max(90, max)), bw = Math.max(...l.map((s) => Z.ancho(s))) + 28, bh = 22 + l.length * 13, bx = x + Math.round(pw * 0.78), by = Math.round(Math.max(4 * U, y + ph * 0.3 - bh * U)); let m = n;
      Z.poner(Z.pieza('globo' + col.borde, bw, bh, (a, b) => cr.ventana(a, b, {fondo: col.fondo, tono: col.borde})), bx, by); ctx.fillStyle = col.borde; for (let i = 0; i < 3; i++) ctx.fillRect(bx - (i + 1) * U, by + (bh - 8 - i * 2) * U, U, 2 * U); // colita hacia quien habla
      l.forEach((s, i) => { Z.texto(s.slice(0, Math.max(0, m)), bx + 14 * U, by + (19 + i * 13) * U, {col: '#fff4fa'}); m -= s.length + 1; });
    }
    ctx.restore();
    return n >= texto.length;
  }
  function dialogoSolo(t, fin, texto, col, desde) { // El Hambre no cabe en un retrato: su globo sale al centro y nunca le tapa los ojos
    const paso = (v) => Math.floor(clamp(v, 0, 1) * 4) / 4, a = Math.min(paso(t / 240), 1 - paso((t - (fin - 240)) / 240)), tl = t - desde; if (tl <= 0 || a <= 0) return;
    const U = Z.U, l = Z.partir(texto, Math.min(300, Math.floor(cv.width / U) - 60)), bw = Math.max(...l.map((s) => Z.ancho(s))) + 36, bh = 22 + l.length * 13, bx = Math.round(cv.width / 2 - bw * U / 2), ojos = intro ? focoIntro?.[1] ?? -999 : P(jefe.x, jefe.y - 80)[1], mg = 12 * sc; let m = Math.floor(tl / 46), by = Math.round(cv.height * 0.785 - bh * U);
    if (by < ojos + mg && by + bh * U > ojos - mg) by = Math.round(ojos + mg + bh * U < cv.height - 8 * U ? ojos + mg : ojos - mg - bh * U);
    ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false; Z.poner(Z.pieza('globo' + col.borde, bw, bh, (p, q) => cr.ventana(p, q, {fondo: col.fondo, tono: col.borde})), bx, by); ctx.fillStyle = col.borde; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(cv.width / 2 - (4 - i) * U), by - (i + 1) * U, (8 - i * 2) * U, U);
    l.forEach((s, i) => { Z.texto(s.slice(0, Math.max(0, m)), bx + 18 * U, by + (19 + i * 13) * U, {col: '#fff0e0'}); m -= s.length + 1; }); ctx.restore();
  }
  const KIKI_INTRO = '¡Llegó mi público! ¡Nya!', KIKI_F2 = '¡Eso fue el ensayo! Ahora va en serio.'; // la fuente no trae ¿ ni ~
  function introKiki(t) {
    if (t < 450 || t > INTRO.fin) return;
    if (conFicha()) { const q = fichaDe(maz, jefe), tt = t - 450, dice = memoria()?.intro || q.intro; if (q.sinCara) { dialogoSolo(tt, INTRO.sale + 240 - 450, dice, q.col, 300); return; } dialogoKiki(tt, INTRO.sale + 240 - 450, dice, caraDe(tt, tt - 300 > dice.length * 36, false), q.col, 300, hojaJefe('Cara')); return; }
    const tt = t - 450, listo2 = tt - 300 > KIKI_INTRO.length * 36;
    dialogoKiki(tt, INTRO.sale + 240 - 450, KIKI_INTRO, listo2 ? 2 + (Math.floor(tt / 400) % 2) : Math.floor(tt / 120) % 2, {fondo: '#2a1024', borde: '#ff8ac8'});
  }
  function corteKiki(t) {
    const a = Math.floor(clamp(Math.min(t / 200, (CORTE_MS - t) / 200), 0, 1) * 4) / 4; // la sala se apaga en escalones
    ctx.fillStyle = `rgba(14,6,22,${0.55 * a})`; ctx.fillRect(0, 0, cv.width, cv.height);
    if (conFicha()) { const q = fichaDe(maz, jefe), dice = memoria()?.f2 || q.f2; if (q.sinCara) { dialogoSolo(t, CORTE_MS, dice, q.col2, 450); return; } dialogoKiki(t, CORTE_MS, dice, caraDe(t, t - 700 > dice.length * 30, true), q.col2, 700, hojaJefe('Cara')); return; }
    const listo2 = t - 800 > KIKI_F2.length * 36;
    const cuadro = t < 250 ? 4 : t < 700 ? 5 + Math.floor(t / 90) % 3 : listo2 ? 10 + Math.floor(t / 300) % 2 : 8 + Math.floor(t / 110) % 2;
    dialogoKiki(t, CORTE_MS, KIKI_F2, cuadro, {fondo: '#1a1024', borde: '#b07ef0'}, 800);
  }
  function botonPausa(b) { const U = Z.U, x = Math.round(b.pausa.x * dpr - 13 * U), y = Math.round(b.pausa.y * dpr - 13 * U); Z.placa('oscuro', x, y, 26, 26); cr.pinta(ctx, [[8, 8, 3, 10, CZ.txt], [15, 8, 3, 10, CZ.txt]], x, y, U); }
  function botonRodar(b) { const rec = clamp((clock - yo.rodarT) / rodarMs(), 0, 1), [x, y] = redondo(b.rodar, {hund: yo.rodar && clock - yo.rodar.t0 < 250, falta: 1 - rec}); signo('rodar', x, y, {apagado: rec < 1}); }
  // panel final con la tirada del objeto (gacha)
  const QNOM = ['Común', 'Normal', 'Buena', 'Rara', 'Épica', 'Legendaria'];
  // cuando sale una épica o una legendaria: la pantalla se oscurece, baja un haz de luz y giran rayos detrás de la vitrina
  function ceremonia(o, to, TEN, giro, x, y, u) {
    const leg = o.q >= 5, c = leg ? [255, 216, 74] : [192, 126, 240], rgba = (a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const sube = Math.min(1, to / 500), osc = leg ? (giro >= 1 ? 0.35 : 0.78) * sube : 0;
    if (osc) { ctx.fillStyle = `rgba(6,4,12,${osc})`; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (!o.zumbido && to > 200) { o.zumbido = 1; son(leg ? 'jcarga' : 'g-hechizo', 0.6); }
    // el haz: crece mientras se carga, estalla al revelar
    const k = Math.min(1, to / TEN), ancho = u * (leg ? 3 + k * 7 + (giro > 0.5 ? 6 * Math.max(0, 1 - (to - TEN) / 900) : 0) : 2 + k * 4);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x - ancho, 0, x + ancho, 0); g.addColorStop(0, rgba(0)); g.addColorStop(0.5, rgba(leg ? 0.55 : 0.35)); g.addColorStop(1, rgba(0)); ctx.fillStyle = g; ctx.fillRect(x - ancho, 0, ancho * 2, y + u * 6);
    ctx.fillStyle = rgba(leg ? 0.9 : 0.6); ctx.fillRect(Math.round(x - u * 0.6), 0, Math.round(u * 1.2), y + u * 4);
    // rayos que giran detrás
    if (giro > 0 || leg) { const n = leg ? 12 : 8, R2 = u * (leg ? 26 : 16) * (giro > 0 ? 1 : 0.4 + k * 0.4), rot = clock / (leg ? 2400 : 3200);
      for (let i = 0; i < n; i++) { const a0 = rot + i / n * Math.PI * 2, a1 = a0 + Math.PI / n * 0.55; ctx.fillStyle = rgba(leg ? 0.22 : 0.16); ctx.beginPath(); ctx.moveTo(x, y + u); ctx.lineTo(x + Math.cos(a0) * R2, y + u + Math.sin(a0) * R2); ctx.lineTo(x + Math.cos(a1) * R2, y + u + Math.sin(a1) * R2); ctx.fill(); } }
    ctx.restore();
    // chispas doradas que suben (y que estallan al revelar)
    const np = leg ? 26 : 12;
    for (let i = 0; i < np; i++) { const ph = ((clock / (leg ? 1800 : 2400)) + i / np) % 1, ax = Math.sin(i * 12.9898) * u * (leg ? 22 : 14), sz = Math.max(1, Math.round(u * (i % 3 === 0 ? 0.9 : 0.5)));
      ctx.globalAlpha = Math.sin(ph * Math.PI) * (giro > 0 ? 1 : 0.5 + k * 0.5); ctx.fillStyle = i % 3 ? rgba(1) : '#ffffff'; ctx.fillRect(Math.round(x + ax), Math.round(y + u * 10 - ph * u * 34), sz, sz); }
    if (giro >= 0.5 && to - TEN < 1400) { const e = (to - TEN) / 1400; for (let i = 0; i < 20; i++) { const a = i * 0.314 + 0.2, d = u * (4 + e * (leg ? 40 : 24)) * (0.6 + (i % 4) * 0.15); ctx.globalAlpha = 1 - e; ctx.fillStyle = i % 2 ? rgba(1) : '#ffffff'; ctx.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + u + Math.sin(a) * d + e * e * u * 10), Math.round(u), Math.round(u)); } }
    // destello al revelar
    if (leg && giro >= 0.5 && to - TEN - GDleg(o) * 0.5 < 260) { ctx.globalAlpha = Math.max(0, 1 - (to - TEN - GDleg(o) * 0.5) / 260) * 0.8; ctx.fillStyle = '#fff8e0'; ctx.fillRect(0, 0, cv.width, cv.height); }
    ctx.globalAlpha = 1;
  }
  const GDleg = (o) => (o.q >= 5 ? 1200 : 520);
  const ease = (k) => { k = clamp(k, 0, 1); const c = 1.70158; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; }; // rebote al llegar
  function estrella(x, y, e, on, brillo) { // e: cuánto lleva de aparecer
    const U = Z.U, l = LADO_SIGNO * U * e; ctx.drawImage(Z.pieza('logro' + on, LADO_SIGNO, LADO_SIGNO, () => trazos(SIGNOS.logro, on ? ['#ffe9a8', '#dfa046'] : ['#333858', '#252943'])), Math.round(x - l / 2), Math.round(y - l / 2), Math.round(l), Math.round(l));
    if (on && brillo) { ctx.fillStyle = CZ.chispa; const r = (17 + Math.sin(clock / 120)) * U; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + clock / 500; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), U, U); } }
  }
  function moneda(x, y) { const f = G.A?.frames.item_moneda, U = Z.U; if (f) ctx.drawImage(G.atlas, f[0], f[1], f[2], f[3], Math.round(x - 8 * U), Math.round(y - 8 * U), 16 * U, 16 * U); } // la misma de la barra de la Plaza
  function titulo(txt, cx, y, col) { // el doble de la letra normal, entre dos separadores
    const U = Z.U; ctx.font = `${22 * U}px ${FONT}`; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; const w = ctx.measureText(txt).width, x = Math.round(cx - w / 2);
    ctx.fillStyle = CZ.noche; ctx.fillText(txt, x, y + 2 * U); ctx.fillStyle = col; ctx.fillText(txt, x, y);
    const L = 74, im = Z.pieza('sepi', L, 5, (a) => cr.separador(a, 'inicio')), yy = Math.round(y - 9 * U); Z.poner(im, x + w + 9 * U, yy); ctx.save(); ctx.translate(Math.round(x - 9 * U), 0); ctx.scale(-1, 1); Z.poner(im, 0, yy); ctx.restore();
  }
  let botonesPanel = [];
  function panel(u) {
    // Todo se mide en puntos desde arriba: título, recorrido, lo que lograste, lo que te llevas y los botones.
    fin.tp ??= clock; const t = clock - fin.tp, gano = fin.gano, U = Z.U, cx = Math.round(cv.width / 2), W1 = cv.width / U, parado = cv.height > cv.width, alto = parado ? 330 : 240, y00 = Math.max(2, Math.floor((cv.height / U - alto) / 2)), Y = (y) => (y00 + y) * U;
    if (!fin.sonido) { fin.sonido = 1; if (gano) son('fanfarria'); else Audio.play('ko'); }
    ctx.fillStyle = `rgba(8,9,20,${Math.min(0.9, t / 350)})`; ctx.fillRect(0, 0, cv.width, cv.height);
    if (t < 150) return;
    const w = Math.min(480, Math.floor(W1) - 16), L = Math.round(cx - w / 2 * U), aparece = (d) => clamp((t - d) / 250, 0, 1), gu = premio?.gu && !objeto;
    ctx.globalAlpha = aparece(150); titulo(fin.como === 'gano' ? '¡Victoria!' : gano ? '¡A salvo!' : 'Caíste', cx, Y(28), gano ? CZ.claro : '#c9cde0');
    const coins = premio?.nada ? 0 : premio?.coins ?? 0, tc = t - 1300, n = premio ? Math.round(coins * clamp(tc / 900, 0, 1)) : 0;
    if (n > 0 && n < coins && n - (fin.ultN ?? 0) >= 3) { fin.ultN = n; son('conteo', 0.7); }
    if (tc > 0 && n === coins && !fin.cuenta && premio) { fin.cuenta = 1; if (coins) Audio.play('moneda'); }
    if (S.coins != null) { const tot = (S.coins || 0) + (fin.cuenta ? 0 : n - coins); const s2 = String(Math.max(0, tot)), xx = parado ? cx + (Z.ancho(s2) + 14) * U / 2 : L + w * U, yy = parado ? Y(50) : Y(24); Z.texto(s2, xx, yy, {al: 'right', col: CZ.claro}); moneda(xx - (Z.ancho(s2) + 11) * U, yy - 4 * U); }
    // recorrido de la etapa: los pisos y el jefe; tu personaje queda donde llegaste
    const NP = PISOS_ETAPA - 1, ly = Y(parado ? 116 : 90), lx0 = L + 24 * U, lx1 = L + (w - 22 - (gu && !parado ? 170 : 0)) * U, paso = (lx1 - lx0) / (NP + 1);
    ctx.globalAlpha = aparece(450); const meta = gano ? NP + 0.6 : Math.min(NP, fin.olas) + 0.5, kp = ease((t - 600) / 900), px2 = lx0 + paso * meta * clamp(kp, 0, 1);
    ctx.fillStyle = 'rgba(180,154,108,.4)'; ctx.fillRect(lx0, ly, lx1 - lx0, U); ctx.fillStyle = CZ.oro; ctx.fillRect(lx0, ly, Math.max(0, px2 - lx0), U);
    for (let i = 0; i <= NP; i++) { const xx = Math.round(lx0 + i * paso), hecho = i <= fin.olas; cr.pinta(ctx, hecho ? [...cr.romboLleno(0, 0, 5, CZ.noche), ...cr.romboLleno(0, 0, 4, CZ.oro), ...cr.romboLleno(-1, -1, 1, CZ.chispa)] : [...cr.romboLleno(0, 0, 5, CZ.noche), ...cr.rombo(0, 0, 4, CZ.linea2)], xx, ly, U); Z.texto(i ? String(i) : `Etapa ${fin.etapa + 1}`, xx, ly + 19 * U, {al: 'center', col: hecho ? CZ.txt : CZ.txt3}); }
    if (A.jefe) { const js = Math.max(1, Math.floor(36 * U / A.jefe.height)); ctx.globalAlpha *= gano ? 1 : 0.5; ctx.drawImage(A.jefe, Math.round(lx1 - A.jefe.width * js / 2), ly - A.jefe.height * js + 2 * U, A.jefe.width * js, A.jefe.height * js); ctx.globalAlpha = aparece(450); }
    if (S.look) { ctx.save(); ctx.imageSmoothingEnabled = false; if (!gano) ctx.globalAlpha = 0.6; drawChar(ctx, S.look.c, 0, gano || kp < 1 ? Math.floor(clock / 160) % 4 : 0, px2, ly - 3 * U - (kp < 1 ? Math.abs(Math.sin(t / 90)) * 5 * U : 0), false, U); ctx.restore(); }
    // lo que lograste, y a un lado lo que te llevas
    ctx.globalAlpha = aparece(900);
    const by = Y(parado ? 146 : gu ? 40 : 118), al = 70, bwR = parado ? w : gu ? 164 : 112, bwL = parado ? w : w - bwR - 6, byL = Y(parado ? 146 : 118), bxR = parado ? L : L + (bwL + 6) * U, byR = parado ? byL + (al + 6) * U : by, alR = gu ? 148 : al;
    Z.marco(L, byL, bwL, al); Z.marco(bxR, byR, bwR, alR);
    const dur = (fin.t0 - (fin.inicio ?? 0)) / 1000, mm = Math.floor(dur / 60), ss = String(Math.floor(dur % 60)).padStart(2, '0');
    const nb = Math.round(bajas * clamp((t - 900) / 700, 0, 1)); if (nb !== fin.nb && nb > 0) { fin.nb = nb; son('conteo', 0.4); }
    const datos = [['Tiempo', `${mm}:${ss}`], ['Monedas', premio ? '+' + n : '…'], ['Enemigos', String(nb)], ['Racha', 'x' + racha.max], ['Vida', '']];
    datos.forEach(([et, val], i) => {
      const xx = Math.round(L + (10 + (bwL - 20) * (i + 0.5) / datos.length) * U), vy = byL + 25 * U, mon = et === 'Monedas';
      if (et === 'Vida') { const kh = Math.max(1, Math.min(U, Math.floor((bwL - 20) / datos.length * U / (yo.max * 14)))); for (let h = 0; h < yo.max; h++) { const hx = Math.round(xx - yo.max * 7 * kh) + h * 14 * kh, hy = vy - 4 * U - 7 * kh; if (A.cor) cor(4 - Math.round(Math.max(0, Math.min(1, yo.hp - h)) * 4), hx, hy, kh); else if (A.ui) ui(h < yo.hp ? 'chico' : 'vacio', hx, hy, kh); } }
      else { Z.texto(val, xx + (mon ? 9 * U : 0), vy, {al: 'center', col: mon ? CZ.agua : CZ.txt}); if (mon) moneda(xx - (Z.ancho(val) / 2 + 2) * U, vy - 4 * U); }
      Z.texto(et, xx, vy + 14 * U, {al: 'center', col: CZ.txt3, tam: parado ? 'c' : 'n'});
    });
    // nivel y experiencia: la barra se llena cuando llega el premio del servidor
    { const nv = S.nivel || {nivel: 1, xp: 0, falta: 0}, yb = byL + 58 * U, xb = L + 50 * U, bw = bwL - 50 - (premio?.xp ? 62 : 14), k = nv.falta ? clamp(nv.xp / nv.falta, 0, 1) * clamp(ease((t - 900) / 900), 0, 1) : 1;
      Z.texto('Nv ' + nv.nivel, L + 13 * U, yb, {col: premio?.sube ? CZ.chispa : CZ.txt}); cr.pinta(ctx, cr.barra(bw, 7, k, ['#d9c2ff', '#8f63dd']), xb, yb - 7 * U, U);
      if (premio?.xp) Z.texto(`+${premio.xp} XP`, L + (bwL - 12) * U, yb, {al: 'right', col: '#d6abff'});
      if (premio?.sube && !fin.subio) { fin.subio = 1; son('fanfarria'); }
      if (premio?.sube && (Math.floor(t / 300) % 2 || t > 3000)) Z.cartel(`¡Nivel ${premio.sube}!`, xb + bw * U / 2, yb - 14 * U, 'vivo'); }
    // estrellas si ganaste: ganar, terminar con 3 corazones o más, y en menos de 3 minutos
    if (fin.como === 'gano') { const logros = [true, yo.hp >= 3, racha.max >= 10]; for (let i = 0; i < 3; i++) { const ti = t - 1000 - i * 220; if (ti < 0) continue; if (!fin['e' + i]) { fin['e' + i] = 1; if (logros[i]) son('estrella'); } estrella(cx + (i - 1) * 29 * U, Y(parado ? 68 : 48), ease(ti / 300), !!logros[i], ti > 300); } }
    // el objeto, en su vitrina
    const ox2 = parado ? bxR + 36 * U : Math.round(bxR + bwR * U / 2), oy2 = byR + 33 * U, qv = objeto && t > 1500 && clock - (objeto.t1 ?? clock) > (objeto.q >= 5 ? 2900 : objeto.q >= 4 ? 1660 : 1030) ? objeto.q : null;
    // la Guarida larga: va la nota y lo que trajo la vuelta (materiales, cofre grande, primera vez, mascota rara)
    if (gu) { if (t > 1200) { const g = premio.gu, NC = {S: CZ.chispa, A: '#ffc566', B: '#8fc0ff', C: '#a3a5b4'}, PZ = {martillo: 'Martillo', anillo: 'Anillo', capa: 'Capa'}, QN = {3: 'azul', 4: 'morado', 5: 'naranja'}, l = ['+1 Pétalo vivo', '+1 Núcleo de magma'];
      for (const x of g.cofre?.tiradas || []) l.push(x.k === 'pieza' ? `${PZ[x.pieza]} del Coloso (${QN[x.q]})` : x.k === 'material' ? `+${x.n} ${x.mat === 'petalo' ? 'Pétalo vivo' : 'Núcleo de magma'}` : x.k === 'cristales' ? `+${x.n} cristales` : `+${x.n} monedas`);
      if (g.cofre) l.push(`+${g.cofre.cristales} cristales seguros`);
      if (g.trofeo) l.push('Trofeo del Coloso', 'Título: Vencedor del Coloso');
      if (g.mascota) l.push('¡Espiritito de fuego!');
      ctx.font = `${22 * U}px ${FONT}`; ctx.fillStyle = NC[g.nota] || CZ.txt; ctx.textAlign = 'left'; ctx.fillText(g.nota, bxR + (bwR - 30) * U, byR + 32 * U);
      l.slice(0, Math.floor((t - 1200) / 250) + 1).forEach((x, i) => Z.texto(x, bxR + 12 * U, byR + (20 + i * Math.min(13, Math.floor((alR - 22) / l.length))) * U, {col: x.includes('Coloso (') || x.startsWith('¡') || x.startsWith('Tít') || x.startsWith('Trof') ? CZ.claro : CZ.txt})); } }
    else Z.poner(Z.pieza('casilla' + qv, 48, 48, (a, b) => cr.casilla(a, b, qv, qv !== null)), ox2 - 24 * U, oy2 - 24 * U);
    if (objeto && t > 1500) {
      objeto.t1 ??= clock; const to = clock - objeto.t1, tpl = TEMPLATES[objeto.tpl], col = QCOL[objeto.q] || '#fff8e6';
      // la tirada: más larga y en cámara lenta cuanto mejor es lo que sale
      const TEN = objeto.q >= 5 ? 2300 : objeto.q >= 4 ? 1400 : 900, GD = objeto.q >= 5 ? 1200 : objeto.q >= 4 ? 520 : 260;
      const giro = to < TEN ? 0 : Math.min(1, (to - TEN) / GD), sx = to < TEN ? 1 : Math.abs(Math.cos(giro * Math.PI)), temb = to < TEN ? Math.sin(to / 22) * u * 0.6 * (to / TEN) * (objeto.q >= 5 ? 1.6 : 1) : 0;
      if (objeto.q >= 4) ceremonia(objeto, to, TEN, giro, ox2, oy2, u);
      if (giro >= 0.5 && !objeto.son) { objeto.son = 1; Audio.play(QSON[objeto.q] || 'comun'); if (objeto.q >= 5) { son('fanfarria'); temblor = 6; } }
      if (giro >= 0.5) { const g = ctx.createRadialGradient(ox2, oy2, u, ox2, oy2, u * 12); g.addColorStop(0, col + '88'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.fillRect(ox2 - u * 12, oy2 - u * 12, u * 24, u * 24); }
      ctx.save(); ctx.translate(ox2 + temb, oy2); ctx.scale(Math.max(0.04, sx), 1);
      if (giro < 0.5) pixelText(ctx, '?', 0, 11 * U, 33 * U, {fill: CZ.claro, stroke: '#10141a', px: U});
      else { const fr = tpl?.icon && G.objMap?.[tpl.icon]; if (fr && G.obj) { const s3 = Math.max(1, Math.floor(42 * U / Math.max(fr[2], fr[3]))), bob = Math.round(Math.sin(clock / 300) * U); ctx.imageSmoothingEnabled = false; ctx.drawImage(G.obj, fr[0], fr[1], fr[2], fr[3], -fr[2] * s3 / 2, -fr[3] * s3 / 2 + bob, fr[2] * s3, fr[3] * s3); } }
      ctx.restore();
      const yn = parado ? byR + 28 * U : byR + (al + 15) * U, dice = (x, yy, col) => parado ? Z.partir(x, bwR - 82).forEach((l2, i) => Z.texto(l2, bxR + 68 * U, yy + i * 13 * U, {col})) : Z.texto(x, Math.min(ox2 + Z.ancho(x) * U / 2, cv.width - 6 * U), yy, {al: 'right', col}); // el nombre, sin salirse de la pantalla
      if (giro >= 1 && objeto.q >= 4) { const kk = Math.min(1, (to - TEN - GD) / 300); Z.cartel(objeto.q >= 5 ? '¡Legendaria!' : '¡Épica!', ox2, byR - (10 + Math.round((1 - kk) * 8)) * U, 'vivo'); }
      if (giro >= 1) { dice(`${tpl?.name || objeto.tpl} · ${QNOM[objeto.q] || ''}`, yn, cr.COLOR_Q[objeto.q]); const mas = objeto.mas ? `y ${objeto.mas} arma${objeto.mas > 1 ? 's' : ''} más en la mochila` : objeto.q >= 5 && tpl?.txt ? tpl.txt.split(':')[0] : ''; if (mas) dice(mas, yn + (parado ? 27 : 13) * U, CZ.txt3); }
    } else if (!gu) { const x = lleno || 'Sin objeto'; if (parado) Z.texto(x, bxR + 68 * U, byR + 37 * U, {col: CZ.txt3}); else Z.texto(x, Math.min(ox2 + Z.ancho(x) * U / 2, cv.width - 6 * U), byR + (al + 15) * U, {al: 'right', col: CZ.txt3}); }
    if (premio?.cristales && t > 1800) Z.texto(`+${premio.cristales} cristales`, L + 4 * U, byL + (al + 15) * U, {col: CZ.agua});
    ctx.globalAlpha = 1;
    // botones: el grande vuelve a entrar, el chico sale
    const tb = ease((t - 1700) / 380), byF = Y(alto - 30), yb = Math.round(cv.height + 4 * U - (cv.height + 4 * U - byF) * tb), b1 = {x: cx - 92 * U, y: yb, w: 100 * U, h: 28 * U, id: 'otra'}, b2 = {x: cx + 14 * U, y: yb, w: 78 * U, h: 28 * U, id: 'volver'};
    if (t > 1700) for (const bt of [b1, b2]) {
      const sel = bt.id === 'otra'; Z.placa(sel ? 'claro' : 'oscuro', bt.x, bt.y, bt.w / U, 28);
      if (sel) cr.pinta(ctx, Array.from({length: 9}, (_, i) => [0, i, 5 - Math.abs(i - 4), 1, CZ.tinta]), bt.x + 18 * U, bt.y + 10 * U, U);
      Z.texto(sel ? 'Otra vez' : 'Volver', bt.x + bt.w / 2 + (sel ? 6 * U : 0), bt.y + 18 * U, {al: 'center', col: sel ? CZ.tinta : CZ.txt});
    }
    botonesPanel = t > 1700 ? [b1, b2].map((bt) => ({...bt, x: bt.x / dpr, y: bt.y / dpr, w: bt.w / dpr, h: bt.h / dpr})) : [];
  }
  // ---------- la pantalla de muerte: aquí solo se juntan los datos de la partida; el dibujo está en calabozo-muerte.mjs ----------
  const muerte = crearMuerte({cv, son, drawChar, tactil: () => tactil()}); let marcaCal = null; // marcaCal: el puesto que sacaste en los récords
  const lienzoDe = (w2, h2, f) => { const c = document.createElement('canvas'); c.width = w2; c.height = h2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; f?.(g); return c; };
  // quien te mató posa para la foto: un monstruo de mentira de su clase, quieto y vivo, que dibujar() pinta como a los demás
  function culparA(clave) { muerteDe = clave; posa = ENEM[clave] ? {k: clave, x: 0, y: 0, hp: 1, max: 1, r: ENEM[clave].r, esc: ENEM[clave].esc || 1, st: clave === 'H' ? 'espera' : 'anda', t: 0, naciendo: 0, kx: 0, ky: 0, face: 0, fase: 0, tiro: 1e12} : null; }
  function posaJefe() {
    const j = jefe; Object.assign(j, {x: 0, y: 0, cx: 0, st: 'piensa', t: clock, hurt: 0, muerto: 0, entrando: 0, z: 0, bajo: 0, abierto: 0, hoyo: null, cuerpo: null});
    if (j.otro) otros[j.otro].posa(j); else if (j.semi === 'golem') dibujarGolem(ctx, A.golem, j, clock); else if (j.semi) dibujarFlor(ctx, A.flor, j, clock); else if (j.coloso) dibujarMano(ctx, A.coloso, {x: 0, y: -26, sy: 0, lado: -1, forma: 'puno'}, clock); else (maz === 'catedral' ? dibujarKiki : maz === 'grieta' ? dibujarFuente : dibujarJefe)();
  }
  function poseTrampa(k) {
    if (k === 't:barril') { const im = propsCalabozo().barril; return () => ctx.drawImage(im, -im.width >> 1, 2 - im.height); }
    if (k === 't:roca' && A.gef) { const [a, b, c, d] = EFECTOS.rocaG; return () => ctx.drawImage(A.gef, a, b, c, d, -c >> 1, 3 - d, c, d); }
    if (k === 't:plato') return () => plato.icono(ctx, -22, -40, 4);
    if (k === 't:bola' && A.puzzle) return () => dibujarBola(ctx, A.puzzle, {x: 0, y: 0}, clock, 1);
    return null;
  }
  function modeloMuerte() { // lo pinta en una esquina del lienzo, lo copia y la pantalla lo tapa en el mismo cuadro
    const dib = posa?.d || (muerteDe?.startsWith('j:') && jefe ? posaJefe : poseTrampa(muerteDe)); if (!dib) return null;
    const AN = 320, AL = 200, X = 160, Y = 184, c = lienzoDe(AN, AL), g = c.getContext('2d'); let sube = null;
    return (g2, x, y, luzK) => {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, AN, AL); ctx.imageSmoothingEnabled = false; ctx.translate(X, Y); try { dib(); } catch (e) { console.error(e); } ctx.restore();
      g.clearRect(0, 0, AN, AL); g.drawImage(cv, 0, 0, AN, AL, 0, 0, AN, AL);
      if (luzK < 1) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(5,4,10,${1 - luzK})`; g.fillRect(0, 0, AN, AL); g.restore(); }
      if (sube === null) { sube = 0; try { const d = g.getImageData(0, Y, AN, AL - Y).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) sube = Math.max(sube, Math.floor(i / 4 / AN) - 1); } catch { /* sin medida, queda como en la sala */ } } // los pies se apoyan en la losa
      g2.drawImage(c, x - X, y - Y - sube);
    };
  }
  function abrirMuerte() {
    const E = etapaDe(piso), sa = salaAct(), ic = (id) => { const f = TEMPLATES[id]?.icon && G.objMap?.[TEMPLATES[id].icon]; return f && G.obj ? [...f] : null; }, caidos = [...amigos.values()].filter((g) => g.cai || g.hp <= 0), t0 = performance.now();
    const foto = lienzoDe(384, 224, (g) => { // la sala vacía, como se ve en la partida
      const v = {...vista}, x0 = Math.round(clamp(yo.x - 192, 0, Math.max(0, W - 384))); Object.assign(vista, {x0: x0 - 2, y0: -2, x1: x0 + 386, y1: 226});
      ctx.save(); ctx.setTransform(1, 0, 0, 1, -x0, 0); ctx.imageSmoothingEnabled = false; try { sala(); } catch (e) { console.error(e); } ctx.restore(); Object.assign(vista, v); g.drawImage(cv, 0, 0, 384, 224, 0, 0, 384, 224);
    });
    const cosas = Object.entries(bend).filter(([k, n]) => n && BENDICIONES[k] && A.reliq?.[k]).map(([k, n]) => { const b = BENDICIONES[k], nv = Math.min(b.v.length, n); return {k, nom: b.nom, txt: b.txt(b.v[nv - 1], nv), nivel: nv, ic: A.reliq[k], col: FAMILIAS[b.fam]?.col}; });
    { const p = plato.ficha(); if (p) cosas.unshift(p); }
    for (const k of vian) { const p = perdido(k), f = p?.pide && ic(p.pide[0][0]); if (f) cosas.push({k, nom: p.nom, txt: `De ${p.nombre}. ${p.da.replace('en tu próxima bajada', 'en toda la bajada')}`, nivel: 0, ic: lienzoDe(f[2], f[3], (g) => g.drawImage(G.obj, ...f, 0, 0, f[2], f[3])), col: '#ffe08a'}); }
    if (cosa && A.cachi?.[cosa.k]) cosas.unshift({k: 'c:' + cosa.k, nom: COSAS[cosa.k].nom, txt: COSAS[cosa.k].txt, nivel: 0, ic: A.cachi[cosa.k], col: '#ffd98a'}); // el cachivache va primero
    const dur = fin.t0 - (fin.inicio ?? 0), looks = [S.look?.c ?? 0, ...caidos.map((g) => g.look?.c ?? 0)];
    muerte.abre({clave: muerteDe, nom: muerteDe?.startsWith('j:') ? nomJefe() : ENEM[muerteDe]?.nom || null, maz, lugar: MAZMORRAS[maz]?.nombre || 'Calabozo', piso: `${E.etapa + 1}-${E.n}`, sala: ({...SALAS_CRIPTA, ...SALAS_FORTALEZA})[sa?.hecha]?.nom || sa?.nom || null, foto, modelo: modeloMuerte(),
      nombres: [S.players.get(S.me)?.name || 'alguien', ...caidos.map((g) => g.name)], looks, armas: [mochila.armas[mochila.mano], mochila.armas[1 - mochila.mano]].filter(Boolean).map((id) => ({nom: TEMPLATES[id]?.name || '', q: TEMPLATES[id]?.q ?? 0, img: G.obj, fr: ic(id)})), cosas,
      formas: [...famAct.map((f) => FAMILIAS[f]), ...combosDe(bend).map((c) => ({nom: COMBOS[c].nom, col: '#ffd98a'}))].filter(Boolean),
      cuentas: () => cuentas({ms: dur, bajas, racha: racha.max, premio, espera: performance.now() - t0 < 5000}), record: () => marcaCal}, t0);
  }
  function salirMuerte(id) { if (!id) return false; Audio.play('click'); cerrar(); if (id === 'otra') dep.otraVez?.(); return true; }
  cv.addEventListener('pointermove', (e) => { if (muerte.abierta() && e.pointerType === 'mouse') muerte.pasa(e.clientX * dpr, e.clientY * dpr); });
  function panelToque(x, y) { if (muerte.abierta()) { salirMuerte(muerte.toca(x * dpr, y * dpr)); return; } const bt = botonesPanel.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); if (!bt) return; Audio.play('click'); if (bt.id === 'otra') { cerrar(); dep.otraVez?.(); } else cerrar(); }

  function dibujar() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0b0912'; ctx.fillRect(0, 0, cv.width, cv.height);
    if (!listo) { pixelText(ctx, '…', cv.width / 2, cv.height / 2, 40, {}); return; }
    if (fin?.panel && fin.como === 'muerto') { if (!muerte.abierta()) abrirMuerte(); muerte.pinta(performance.now()); return; }
    camara(performance.now());
    const sc0 = sc, ox0 = ox, oy0 = oy;
    if (zoom) { const e = (performance.now() - zoom.t0) / zoom.ms; if (e >= 1) zoom = null; else { const z = 1 + (zoom.z - 1) * Math.min(1, e / 0.15, (1 - e) / 0.4), fx = ox + zoom.x * sc, fy = oy + zoom.y * sc; sc = sc0 * z; ox = Math.round(fx - zoom.x * sc + (cv.width / 2 - fx) * (z - 1)); oy = Math.round(fy - zoom.y * sc + (cv.height / 2 - fy) * (z - 1)); } }
    const tx = (Math.random() - 0.5) * temblor * sc, ty = (Math.random() - 0.5) * temblor * sc; temX = tx; temY = ty;
    ctx.setTransform(sc, 0, 0, sc, ox + tx, oy + ty); ctx.imageSmoothingEnabled = false;
    vista.x0 = Math.floor(-(ox + tx) / sc) - 2; vista.y0 = Math.floor(-(oy + ty) / sc) - 2; vista.x1 = vista.x0 + Math.ceil(cv.width / sc) + 4; vista.y1 = vista.y0 + Math.ceil(cv.height / sc) + 4;
    sala(); flechaSalida();
    dibujarManchas(); for (const q of quedan) { const o = q.e || q; if (o.ch && A.nuevos) o.hojaCh = hojaDe(A.nuevos, q.k, o.ch); else if (conGorro(o)) o.hojaCh = sueno.hoja(q.k); dibujarQueda(ctx, A.nuevos, q, clock); delete o.hojaCh; } dibujarMarcas();
    // objetos ordenados por profundidad
    pisoOptativa(); esp.suelo(); canones.suelo(); otros.demonio.previaSuelo(); suyo()?.suelo(); if (jaula) dibujarSueloJaula(ctx, jaula.x, jaula.y); letrerosPuertas(); const cosas = [];
    if (jaula) { cosas.push({y: jaula.y, d: dibujarRescate}); if (jaula.v && jaula.sale && clock > jaula.sale) cosas.push({y: jaula.y + 18, d: dibujarLibre}); }
    const tm = temaAct(), c = A.cat || {}, cat = maz === 'catedral', nCamp = salaAct()?.campanas || 0;
    for (const [i, [x, y]] of PILARES.entries()) cosas.push({y, d: () => {
      if (cat && tm === 'campanario' && i < nCamp && c.campana) { const e = clock - campanaT, sw = e < 1200 ? Math.sin(e / 70) * 0.3 * (1 - e / 1200) : 0; sombra(x, y, 12); ctx.save(); ctx.translate(x, y - 32); ctx.rotate(sw); ctx.drawImage(c.campana, -17, 0); ctx.restore(); }
      else if (enCocina()) garrafon(x, y);
      else if (ARTE(maz) && A.gri?.[mundoSala()]) { sombra(x, y, 9); pilarGrieta(ctx, A.gri[mundoSala()], mundoSala(), x, y, i); }
      else if (A.pz) { sombra(x, y, 10); const tapa = Math.abs(yo.x - x) < 13 && yo.y < y && y - yo.y < 46; if (tapa) ctx.globalAlpha = 0.6; pilarPieza(ctx, A.pz, PZW(), x, y); ctx.globalAlpha = 1; } // si te tapa, se transparenta
      }});
    for (const q of deco) if (q.tipo !== 'bazar' && q.tipo !== 'jaula') cosas.push({y: q.y, d: () => dibujarDeco(q)});
    { const fg = salaAct()?.fogata; if (fg && A.fogata) cosas.push({y: fg[1], d: () => { sombra(fg[0], fg[1] - 1, 16); dibujarFogata(ctx, A.fogata, fg[0], fg[1], clock, fogataPrendida); }}); }
    cocina.enCola(cosas); canones.enCola(cosas); suyo()?.enCola(cosas); otros.demonio.previaCola(cosas);
    for (const m of monedas) cosas.push({y: m.y, d: () => dibujarMoneda(m)}); plato.enCola(cosas, ctx);
    if (puestos.length) { for (const p of puestos) cosas.push({y: p.y, d: () => dibujarPuesto(p)}); cosas.push({y: CY - BAZAR.base, d: dibujarBazar}); }
    if (portal) cosas.push({y: portal.y - 4, d: () => dibujarPortal(portal)});
    cosasCuartel(cosas); if (maz === 'fortaleza' && salaAct()?.hecha) muroCuartel(cosas); else for (const [x, y, w] of salaAct()?.muros || []) cosas.push({y: y + 14, d: () => { if (enCocina()) { mesonCocina(x, y, w); return; } if (A.pz) muretePieza(ctx, A.pz, PZW(), x, y, w, rejas * 1.2); }});
    if (cat && tm === 'fuente' && c.fuente) cosas.push({y: 116, d: () => { sombra(192, 118, 30); ctx.drawImage(c.fuente, (Math.floor(clock / 130) % 4) * 64, 0, 64, 70, 160, 54, 64, 70); }});
    if (cat) for (const ef of efc) if (ef.suelo === false) cosas.push({y: ef.y, d: () => dibujarEfecto(ef)});
    { const pr = propsCalabozo(); for (const r of restos) cosas.push({y: r.y - 20, d: () => { const im = r.hueso ? null : pr.astillas[r.f]; if (!im) { if (clock - r.t0 > 2700 && Math.floor(clock / 70) % 2) return; if (r.piedra) { const x = Math.round(r.x), y = Math.round(r.y - r.z), q = r.f === 1 ? 2 : 3; const C = r.piedra === 2 ? ['#1f4a80', '#5fb8e8', '#ffffff'] : ['#3a3f5f', '#8791b4', '#dfe7f5']; ctx.fillStyle = C[0]; ctx.fillRect(x - 1, y - q + 1, q + 1, q + 1); ctx.fillStyle = C[1]; ctx.fillRect(x - 1, y - q + 1, q, q); ctx.fillStyle = C[2]; ctx.fillRect(x - 1, y - q + 1, q - 1, 1); return; } ctx.fillStyle = '#181124'; ctx.fillRect(Math.round(r.x) - 2, Math.round(r.y - r.z) - 1, 5, 3); ctx.fillStyle = r.f ? '#d9cfb4' : '#f3ecd2'; ctx.fillRect(Math.round(r.x) - 1, Math.round(r.y - r.z), 3, 1); return; } ctx.save();  ctx.translate(Math.round(r.x), Math.round(r.y - r.z)); ctx.rotate(Math.round(r.rot / (Math.PI / 2)) * Math.PI / 2); ctx.drawImage(im, -2, -2); ctx.restore(); }});
      for (const j of jarrones) if (j.hp > 0 && j.tipo && j.tipo !== 'jarron' && j.tipo !== 'mano' && j.tipo !== 'hueso' && !alto(j)) cosas.push({y: j.y, d: () => { const im = pr[j.tipo], sh = j.golpe && clock - j.golpe < 160 ? Math.round(Math.sin((clock - j.golpe) / 20) * 1.5) : 0; sombra(j.x, j.y, j.tipo === 'caja' ? 8 : 7); ctx.drawImage(im, Math.round(j.x - im.width / 2 + sh), Math.round(j.y - im.height + 2)); if (j.i >= 100) mecha(j, im.height); }}); }
    for (const j of jarrones) if (j.hp > 0 && (!j.tipo || j.tipo === 'jarron')) cosas.push({y: j.y, d: () => { sombra(j.x, j.y, 5); if (A.jarron) { const f = (clock + j.brillo) % 5000 < 800 ? Math.floor(((clock + j.brillo) % 5000) / 50) : 0; ctx.drawImage(A.jarron, f * 16, 0, 16, 16, j.x - 8, j.y - 15, 16, 16); } }});
    for (const it of items) if (!it.tomado && clock >= it.t0) cosas.push({y: it.y, d: () => { if (it.k === 'cosa') { cosaSuelo(it); return; } if (it.k === 'arma') { armaSuelo(it); return; } if (it.k === 'huevo') { huevoSuelo(it); return; } if (A.cor) cor(it.k === 'cristal' ? 24 : it.k === 'medio' ? 23 : 25, it.x - 8, it.y - 14 + Math.sin(clock / 200) * 1.5, 1); else if (A.ui) ui('chico', it.x - 8, it.y - 14 + Math.sin(clock / 200) * 1.5, 1); else corazon(Math.round(it.x - 3), Math.round(it.y - 8 + Math.sin(clock / 200) * 1.5), 1, true); }});
    for (const c of caidas) cosas.push({y: c.y, d: () => dibujarCaida(c)});
    if (A.puzzle) for (const b of bolasT) cosas.push({y: b.y, d: () => dibujarBola(ctx, A.puzzle, b, clock, Math.min(1, (clock - b.t0) / CARGA_BOLA))});
    { const it = salaAct()?.interruptor; if (PR) patio.cosas(cosas); else if (it && A.teles) cosas.push({y: it[1], d: () => dibujarInterruptor(ctx, A.teles, it[0], it[1], llaves.has(salaId), llaves.get(salaId), clock)}); }
    if (mundoSala() === 'taller' && A.puzzle) for (const [x, y, g] of salaAct()?.pinchos || []) { const n = nivelPua(pincho(g)); if (n) cosas.push({y: y + 14, d: () => dibujarPua(ctx, A.puzzle, x, y, n)}); }
    for (const h of hielos) cosas.push({y: h.y, d: () => dibujarHielo(h)});
    if (posa) ene.push(posa); // quien te mató posa un cuadro para la pantalla de muerte
    for (const m of ene) cosas.push({y: (m.k === 'E' && m.st === 'aviso') || (m.k === 'H' && m.st === 'oculto') ? -1e9 : m.k === 'H' ? m.y + 8 : m.y, d: () => { if (m.escapo) return; const vz = m.vuela?.z > 0 ? Math.round(m.vuela.z) : Math.round(m.alz || m._alto || 0); if (vz) { ctx.save(); ctx.translate(0, -vz); } if (m.prac) { if (vz) { ctx.translate(0, vz); sombra(m.x, m.y, 9); ctx.translate(0, -vz); } patio.dibujaMuneco(m); } else if (NUEVOS[m.k]) { if (!m.muerto && !m.bajo && m.k !== 'H') sombra(m.x, m.y, 7); pintaNuevo(m); } else if (m.k === 'P' || m.k === 'O') dibujarCatedral(m); else if (m.k === 'h' || m.k === 'L') dibujarGuarida(m); else if (m.k === 'E') { if (!m.muerto && !m.bajo) sombra(m.x, m.y, m.esc > 1.5 ? 10 : 8); dibujarEscarabajo(ctx, A.esca, m, clock); } else if (m.k === 'K') { if (!m.muerto) sombra(m.x, m.y, 8); dibujarTurista(ctx, A.turista, m, clock); } else if (m.k === 'F' || m.k === 'C') { if (!m.muerto) sombra(m.x, m.y, 7); dibujarEspiritu(ctx, A.espiritu, m, clock); } else if (ARTE(maz) && m.k === 'k' && A.gef) { if (!m.muerto) sombra(m.x, m.y, 5); dibujarBomba(m); } else if (COCINA && PIEL_COCINA[m.k] && A.coc?.[PIEL_COCINA[m.k]] && maz !== 'catedral') dibujarCocina(m); else if (CLASICOS[m.k]) { if (!m.muerto) { sombra(m.x, m.y, m.k === 'G' ? 10 : m.k === 'm' ? 9 : 6 * m.esc); lineaAviso(m, ENEM[m.k]); } pintaNuevo(m); } else { if (!m.muerto) sombra(m.x, m.y, 6 * m.esc); dibujarSpr(m); } if (!m.muerto && !m.bajo) estadoEne(m); if (!m.muerto && !m.bajo && m.hp < m.max) { ctx.fillStyle = '#231f30'; ctx.fillRect(m.x - 7, m.y - 26 * m.esc, 14, 3); ctx.fillStyle = '#e0384e'; ctx.fillRect(m.x - 6, m.y - 25 * m.esc, 12 * m.hp / m.max, 1); } if (vz) ctx.restore(); }});
    if (posa) { ene.pop(); posa.d = cosas.pop().d; }
    cosasBichos(ctx, ene, clock, cosas);
    if (jefe?.semi) { const j = jefe; if (j.semi === 'golem') { cosas.push({y: -1e9, d: () => avisoGolem(ctx, j, clock)}); cosas.push({y: j.y, d: () => dibujarGolem(ctx, A.golem, j, clock)}); } else cosas.push({y: j.y, d: () => dibujarFlor(ctx, A.flor, j, clock)}); for (const p of j.punos) { cosas.push({y: -1e9, d: () => avisoPuno(ctx, p, clock)}); cosas.push({y: p.y, d: () => dibujarPuno(ctx, A.flor, p, clock)}); } }
    else if (jefe?.coloso) { const j = jefe; cosas.push({y: -1e8, d: () => dibujarColoso(ctx, A.coloso, j, clock)}); if (!j.muerto) for (const m of j.manos) { cosas.push({y: -1e9 + 1, d: () => avisoMano(ctx, m, clock, j.fase, X0, X1)}); cosas.push({y: m.sy ?? m.y, d: () => dibujarMano(ctx, A.coloso, m, clock)}); } }
    if (suelta && suelta.sala === salaId && clock >= suelta.t0) cosas.push({y: suelta.y, d: dibujarSuelta});
    if (perrito) cosas.push({y: perrito.y, d: () => MASC.dibujar(ctx, perrito, clock)});
    if (jefe?.obra) dibujarMurallas(cosas);
    if (jefe?.mem) { const j = jefe, K = A.cosas || {};
      if (!j.muerto) (j.tumbas || []).forEach((t, i) => cosas.push({y: t.y - 6, d: () => dibujarTumba(ctx, K['rey-tumba'], j, i, clock, K['rey-mano'])}));
      for (const o of jarrones) if (o.hp > 0 && o.tipo === 'mano') cosas.push({y: o.y, d: () => dibujarPalma(ctx, K['rey-mano'], o.m, clock, o.cierra)});
        else if (o.hp > 0 && o.tipo === 'hueso' && K.hueso) cosas.push({y: o.y - 8, d: () => huesoSuelo(K.hueso, o.x, o.y, o.n)});
    }
    if (jefe && !jefe.semi && vuelan.length) { const j = jefe, K = A.cosas || {};
      for (const v of vuelan) cosas.push({y: 1e8, d: () => { const k = clamp((clock - v.t0) / 560, 0, 1), q = k * k, a = v.n + clock / 60; ctx.save(); ctx.translate(Math.round(v.x + (j.x - v.x) * q), Math.round(v.y + (j.y - 10 - v.y) * q - Math.sin(k * Math.PI) * 26)); ctx.rotate(Math.round(a / (Math.PI / 4)) * Math.PI / 4); const im = K[v.spr || 'hueso']; if (im) ctx.drawImage(im, -im.width >> 1, -im.height >> 1); ctx.restore(); }});
    }
    if (jefe && !jefe.semi && !jefe.coloso) cosas.push({y: jefe.y, d: () => { (jefe.otro ? dibujarJefe : cat ? dibujarKiki : maz === 'grieta' ? dibujarFuente : dibujarJefe)(); if (!jefe.muerto && !jefe.bajo) estadoEne(jefe); }});
    if (cofre) cosas.push({y: cofre.y, d: () => { // cofre del tesoro (arte temporal, ver calabozo/temporal/cofre/LEEME.md): se abre en 4 cuadros
      sombra(cofre.x, cofre.y, 10);
      if (!A.cofre) return; const k = 0.6, f = cofre.abierto ? Math.min(3, Math.floor((clock - cofre.abierto) / 90)) : 0;
      const tt = cofre.tiembla && !cofre.abierto ? (clock - cofre.tiembla) / TIEMBLA : 0, sx = tt ? Math.round(Math.sin(clock / 22) * (0.6 + tt * 1.6)) : 0, sy = tt > 0.6 && Math.floor(clock / 45) % 2 ? -1 : 0;
      rayoCofre(true);
      ctx.drawImage(A.cofre, f * 34, 0, 34, 47, Math.round(cofre.x - 17 * k) + sx, Math.round(cofre.y + 1 - 47 * k) + sy, 34 * k, 47 * k);
      rayoCofre(false); }});
    for (const c of man.deSuelo()) cosas.push({y: c.y, d: () => c.d(ctx)});
    for (const g of amigos.values()) cosas.push({y: g.y, d: () => dibujarAmigo(g)});
    cosas.push({y: yo.y - 0.03, d: dibujarBendSuelo}, {y: yo.y, d: dibujarYo}, {y: yo.y + (armaAtras() ? -0.01 : 0.01), d: dibujarArma}, {y: yo.y + 0.02, d: dibujarEstados}, {y: yo.y + 0.03, d: dibujarBendArriba});
    cosas.sort((a, b) => a.y - b.y).forEach((c) => c.d());
    if (cat) for (const ef of efc) if (ef.suelo !== false) dibujarEfecto(ef);
    luz(); otros.demonio.encima(); sueno.encima(); for (const q of sellos) { const e = clock - q.t0; if (e < 800) { ctx.globalAlpha = Math.min(1, (800 - e) / 400); dibujarSello(ctx, q.x, q.y, e); ctx.globalAlpha = 1; } } estadosVivos(); dibujarVestido.luces(ctx); if (clock < paraT && yo.hp > 0) dibujarParaguas(ctx, yo.x, yo.y, clock, paraT - clock); for (const g of amigos.values()) if (g.paraT > clock && !g.lejos && g.hp > 0) dibujarParaguas(ctx, g.x, g.y, clock, g.paraT - clock); dibujarAlza();
    for (const mk of marcas) if (clock >= mk.t0 && !mk.pego && !mk.sinDano && mk.tipo !== 'laser') dibujarPieza(ctx, {pieza: 'borde', gama: 'peligro', x: mk.x, y: mk.y, k: Math.min(0.999, (clock - mk.t0) / mk.dur), R: mk.r, sc: 1});
    for (const o of ondas) { const r = (clock - o.t0) / 1000 * o.vel; if (r > 3 && r < o.max) dibujarPieza(ctx, {pieza: 'aro', gama: 'peligro', x: o.x, y: o.y, k: 0, R: r, sc: 1}); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (clock - flashT < 220) { ctx.save(); ctx.globalAlpha = 0.75 * (1 - (clock - flashT) / 220); ctx.fillStyle = '#fffbea'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); } // flash de la turista
    capaFx(); if (GR) capaAmigos(); if (intro && jefe) focoIntro = jefe.otro === 'demonio' ? P(jefe.x, jefe.y - 78) : P(CX, maz === 'catedral' ? 86 : 80); sc = sc0; ox = ox0; oy = oy0;
    hud();
    peliCapa();
    if (intro && jefe) { const nom = nomJefe(), n = letrasEn(clock - intro.t0, nom.length);
      while (intro.n < n) { const ch = nom[intro.n++]; if (ch !== ' ' && ch !== ',') son('jpisa', 0.16, 1.7 + intro.n * 0.03); if (intro.n === nom.length) { temblor = Math.max(temblor, 5); son('p-impacto', 0.7); } } }
    if (intro && jefe) capaIntro(ctx, {t: clock - intro.t0, W: cv.width, H: cv.height, P: Math.max(2, sc), nombre: nomJefe(), maz, dice: memoria()?.apodo || fichaDe(maz, jefe)?.apodo, foco: focoIntro, font: FONT});
    if ((maz === 'catedral' || JEFES[maz]) && intro && jefe && !jefe.semi) introKiki(clock - intro.t0);
    if (jefe && (jefe.st === 'rie' || jefe.st === 'cambia') && !jefe._dijo) { jefe._dijo = 1; corte = {t0: performance.now()}; if (!GR) stopHasta = Math.max(stopHasta, corte.t0 + CORTE_MS - 250); }
    if (corte) { const t = performance.now() - corte.t0; if (t > CORTE_MS) corte = null; else corteKiki(t); }
    // fundido: al entrar la sala aparece desde negro; al cruzar la puerta se apaga y vuelves al bosque
    const fe = eleccion && !run ? 0 : 1 - clock / 450, fs = paso.saliendo ? (clock - paso.saliendo) / 400 : 0, f = Math.max(fe, fs);
    if (f > 0) { ctx.fillStyle = `rgba(7,5,12,${Math.min(1, f)})`; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (cambio) { const k = (clock - cambio.t0) / 260, a = k < 1 ? k : 2 - k; ctx.fillStyle = `rgba(7,5,12,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (fs >= 1.1) { cerrar(); return; }
  }
  raf = requestAnimationFrame(paso);

  function cerrar() {
    cancelAnimationFrame(raf); removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true); removeEventListener('resize', medir); removeEventListener('blur', soltarTodo); document.removeEventListener('visibilitychange', alEsconder); removeEventListener('touchend', sinDedos); removeEventListener('touchcancel', sinDedos);
    for (const a of Object.values(MUS)) a.pause(); Audio.callar(false);
    if (GR && run) send({t: 'calabozoFin', id: run, ...dondeCai()}); // dejar el grupo a medias: se paga lo jugado y los demás siguen
    cv.remove(); alSalir?.();
  }
  const api = {
    msg(m) {
      if (m.t === 'g') { recibirG(m.de, m.d); return; }
      if (m.t === 'grupo') { grupoCambio(m); return; }
      if (patio?.msg(m)) return;
      if (m.t === 'calabozo' && (!!m.g !== !!GR || !!m.gu !== GU)) return; // la partida de grupo, la de la Guarida y la del descenso no se mezclan
      if (m.t === 'calabozo') { // la partida (nueva o la guardada, desde el inicio de su etapa)
        const otra = run !== m.id; if (otra) { sangriaK = 0; segundaYa = false; monedasRun = 0; salasN = 0; oro = 0; }
        if (Array.isArray(m.tumbas)) { tumbas = m.tumbas; enPiso = null; } vueltas = m.vj && typeof m.vj === 'object' ? m.vj : {}; tocan = m.jz && typeof m.jz === 'object' ? m.jz : {}; traerOtros();
        eleccion = null; for (const k in pend) delete pend[k]; cobradoEn = 0; caidasN = Math.max(0, m.caidas | 0); if (m.id !== run) nucleo = false; run = m.id; { let g = null; try { g = JSON.parse(sessionStorage.getItem('cal-cosa')); } catch { /* nada guardado */ } cosa = g?.run === m.id && COSAS[g.k] ? {k: g.k, carga: g.carga | 0} : null; salasCosa = (m.piso || 1) > 1 || cosa ? 1 : 0; } seed = m.seed >>> 0; inicio = clock; fin = null; premio = null; objeto = null; muerte.cierra(); posa = marcaCal = null;
        traida = typeof m.traida === 'string' ? m.traida : null; // el arma que trajo de la plaza: va prestada, no se lleva de vuelta como botín
        mochila = {armas: (Array.isArray(m.armas) && m.armas.length ? m.armas : [ARMA_INICIAL]).slice(0, 2), mano: 0};
        for (const k of Object.keys(bend)) delete bend[k]; Object.assign(bend, m.bend || {}); equipar(enMano());
        famAct = familiasDe(bend, EL); vian.clear(); for (const k of m.vian || []) vian.add(k); const pa = pactosDe(bend) + pideCorazon(m.pl); yo.max = Math.max(1, Math.max(CB.corazones + (vian.has('pan') ? 1 : 0), yo.max + (yo.pactos || 0)) - pa); yo.pactos = pa; recalcBend(); // cada pacto se llevó un corazón
        yo.hp = clamp(m.hp ?? yo.max, 0.5, yo.max); plato.empieza(m, otra, m.hp == null && !Object.keys(bend).length); recalcBend(); entrarPiso(m.piso || 1);
        if (vian.has('frascos')) espN = espMax(); vianDice = true;
      }
      else if (m.t === 'calabozoGuardada') menuGuardada(m.etapa | 0);
      else if (m.t === 'recordCal' && !m.nuevo && fin?.como === 'muerto') marcaCal = m;
      else if (m.t === 'recordCal' && !m.nuevo && m.puesto === 1) { decir(m.tipo === 'tiempo' ? '¡Récord de tiempo!' : '¡Récord de profundidad!', 2600); Audio.play('legendario'); }
      else if (m.t === 'calabozoPiso') { if (pend.piso && m.piso > pend.piso.m.piso) delete pend.piso; }
      else if (m.t === 'calabozoJunta') plato.recibido(m, pend);
      else if (m.t === 'calabozoRescate') { if (m.ok) delete pend['rescate' + m.piso]; }
      else if (m.t === 'calabozoCaida') { if (pend.caida && (m.caidas | 0) >= pend.caida.m.n) delete pend.caida; }
      else if (m.t === 'calabozoPremio' && m.sigue) { delete pend.jefe; if (cobradoEn === m.etapa + 1) return; cobradoEn = m.etapa + 1; if (m.dem) otros.demonio.viene(); else if (portal) portal.espera = 0; if (m.suelta) soltarTrofeo(m.suelta); if (m.coins > 0) { flotar(`+${m.coins} monedas`, yo.x, yo.y - 30, '#6fc3ff', true); Audio.play('moneda'); } }
      else if (m.t === 'calabozoDemonio') { if (m.ok) { delete pend.demonio; otros.demonio.premio(m); if (m.suelta) soltarTrofeo(m.suelta); } else if (pend.demonio && (pend.demonio.no = (pend.demonio.no || 0) + 1) > 8) delete pend.demonio; } // si el servidor ya no tiene la partida, deja de insistir
      else if (m.t === 'calabozoPremio') { delete pend.fin; premio = m; if (fin) setTimeout(() => { if (fin && !fin.oculto) fin.panel = true; }, objeto || !m.arma ? 0 : 500); if (m.coins > 0) Audio.play('moneda'); }
      else if (m.t === 'prize' && fin) { const q2 = m.it?.q ?? TEMPLATES[m.it?.tpl]?.q ?? 0, mas = objeto ? (objeto.mas || 0) + 1 : 0; if (!objeto || q2 > objeto.q) objeto = {tpl: m.it?.tpl, q: q2, t0: clock}; objeto.mas = mas; if (!fin.oculto) fin.panel = true; }
      else if (m.t === 'full' && fin) { lleno = m.coins ? `Mochila llena: +${m.coins} monedas` : 'Mochila llena'; if (m.coins) Audio.play('moneda'); }
    },
    cerrar,
    // solo para pruebas automáticas
    prueba: {prende: (e) => prender(e, {n: 3, sig: clock + 450, d: 1}), plato, hazDe: (p) => { const m = ene.at(-1); if (m) hacerDe(m, p); }, cosa: (k) => { if (k) cosa = nuevaCosa(k); return cosa; }, usaCosa: () => usarCosa(), cierre: () => hayRelevo(clock, cierreT) && clock - cierreT > 200, cambia() { cambiarArma(); }, armas(l) { mochila = {armas: l, mano: 0}; equipar(enMano()); }, recuerdo: () => ({...recuerdo, tablas: recuerdo.tablas?.size}), miran: () => miraban[0], reloj: () => clock, lleva(x, y) { yo.x = x; yo.y = y; }, memoriza(m) { memoFija = m; }, crudoJefe: () => jefe, otro(o) { tocan = o; traerOtros(); }, piezas: () => suyo()?.piezas?.(), demonio(ya) { tocan = {...tocan, infierno: 1}; traerOtros(); jefeFin = true; limpias.add(salaId); fase = 'libre'; rejas = 0; jefe = null; if (ya) otros.demonio.cayo(); else { abrirPortal(192, 112, true); portal.espera = 1; otros.demonio.viene(); } }, foso: () => otros.demonio.piezas(), grieta() { otros.demonio.premio({ok: 1, abre: 1}); }, vuelta(o) { vueltas = o; traerOtros(); }, femur, sueno, ataca(a, c) { atacar(a, c); }, laser: (...a) => lanzarLaser(...a), apunta(a) { yo.a = a; }, crudos: () => ene, tiros: () => balas, patio: () => patio, efecto(t, ...a) { return t === 'v' ? vfx(...a) : t === 'b' ? brillo(...a) : fxAdd(...a); }, bala(o) { orbe(o.x, o.y, o.a, o.v, o); }, marca(o) { marcas.push({t0: clock, ...o}); }, onda(o) { ondas.push({t0: clock, ...o}); }, cuantos: () => fxs.length, muebles: () => deco, pone(k, x, y) { nacerEn(k, x, y); return ene.length; }, estados: () => ene.map((e) => ({k: e.k, st: e.st, x: Math.round(e.x), y: Math.round(e.y), hp: e.hp, m: !!e.muerto, prisa: e.prisaT > clock, izq: !!e.izq})), agarrado: () => !!agarre, balas: () => balas.map((b) => ({x: Math.round(b.x), y: Math.round(b.y), mia: !!b.mia, orbe: b.orbe})), hechas: () => mapa.salas.filter((x) => x.hecha).map((x) => [x.id, x.hecha]), semilla: (n) => { seed = n; }, puestos: () => puestos.map((p) => ({...p})), sala: () => { const s = salaAct(); return {id: salaId, hecha: s.hecha || null, tipo: s.tipo, fase, ene: ene.filter((e) => !e.muerto).map((e) => [e.k, Math.round(e.x), Math.round(e.y)]), faltan: spawnCola.filter((q) => !q.hecho).length, rotas: trampas.rotas.size}; }, yoEn: () => [yo.x, yo.y, yo.hp], bolsa: (n) => { if (n != null) oro = n; return oro; }, bend: () => ({...bend}), camino: () => camino, maximo: () => yo.max, fxs: () => fxs.map((f) => ({k: f.k, es: f.es, combo: f.combo, x2: f.x2})), combo: () => yo.combo, grupo: () => ({soyHost, host: GR?.host, piso, salaId, fase, run, clock: Math.round(clock), ene: ene.length, vivos: ene.filter((e) => !e.muerto).length, hpEne: ene.map((e) => Math.round(e.hp * 10) / 10), jefe: jefe && {hp: jefe.hp, muerto: !!jefe.muerto},
      yo: {x: Math.round(yo.x), y: Math.round(yo.y), hp: yo.hp, caido: !!yo.caido}, amigos: [...amigos.values()].map((g) => ({p: g.puesto, x: Math.round(g.x), y: Math.round(g.y), hp: g.hp, cai: !!g.cai, lejos: !!g.lejos})), portal: portal && {x: portal.x, y: portal.y, jefe: !!portal.jefe}, salidas: mapa && salaAct() ? salidas() : {}, menu: eleccion && eleccion.titulo}),
      man: () => man.estado(), manAmigo: () => [...amigos.values()].map((g) => g.man?.k).join(), botones: () => botones(), manAprieta() { apretarEsp(); }, manSuelta() { man.suelta(); }, listo() { man.listo(); }, pega(d = 0.5, de = null) { return herirme(d, de); }, reloj: () => clock, rueda() { rodar(); }, comb: () => ({golpeT: yo.golpeT, rodarT: yo.rodarT, guarda: guarda?.que || null, filo: clock < filoHasta, espera: ESPERA, rodando: !!yo.rodar, espN, x: yo.x}), pega1(d = 0.5) { return herirme(d, null); }, pant: (x, y) => P(x, y), usar(id) { mochila = {armas: [id], mano: 0}; equipar(enMano()); }, saco(x, y, k = 'o') { nacerEn(k, x, y); const e = ene.at(-1); Object.assign(e, {naciendo: 0, hp: 1e6, max: 1e6}); return e; }, apreta(v) { if (v) presionar(); else soltar(); }, apunta(a) { mouse = null; yo.a = a; },
      ir(x, y) { yo.x = x; yo.y = y; }, hacha() { return hacha && {st: hacha.st, x: Math.round(hacha.x), y: Math.round(hacha.y), en: hacha.en?.k || (hacha.en ? 'jefe' : null), fam}; }, manoDe: () => ({fam, dano: F.dano, espera: Math.round(ESPERA)}), suelta: (id, tipo) => soltarTrofeo({id, tipo}), dondeSuelta: () => suelta && {x: suelta.x, y: suelta.y}, miraJefe() { mouse = null; if (jefe) yo.a = Math.atan2(jefe.y - 8 - yo.y + 9, jefe.x - yo.x); }, llevaJefe(q) { const o = jarrones[q]; if (jefe && o) { jefe.x = o.x; jefe.y = o.y - 12; } }, jarros: () => jarrones.map((j) => (j.tipo || 'j')[0] + j.hp).join(' '), romperJ(i) { const j = jarrones.find((o) => o.i === i); if (j && j.hp > 0) romper(j); }, blanco() { const e = ene.find((e) => !e.muerto && !e.nace) || (jefe && !jefe.muerto && jefe); return e ? {x: Math.round(e.x), y: Math.round(e.y), hp: e.hp} : null; }, dios(on = true) { yo.dios = !!on; }, golpe(a) { atacar(a); }, herir(d, de = null) { yo.dios = false; yo.inv = 0; return herirme(d, de); }, dondeYo: () => [yo.x, yo.y], sana() { yo.hp = yo.max; }, limpia() { ene.length = 0; balas = []; }, puerta(d) { const ps = salidas(); if (ps[d] != null) pedirSala(ps[d], OPUESTA[d]); },
      duende() { nacer('T'); return ene.at(-1)?.k === 'T'; }, cofreQ(q) { cofre = {x: yo.x, y: yo.y - 24, abierto: 0, q}; }, manchas: () => manchas.length, vuelos: () => ene.filter((e) => e.vuela).length,
      ataque(st) { Object.assign(jefe, {st, t: clock, hecho: 0, abierto: 0, z: 0, n: jefe.n + 1, cuerpo: null, hoyo: null, bajo: 0, tumbas: [], dir: Math.atan2(yo.y - jefe.y, yo.x - jefe.x), dur: 450}); },
      espLlena() { espN = espMax(); }, especial() { especialYa(); }, espN: () => espN, irPiso(n) { entrarPiso(n); musica('calabozo'); entrarSala(mapa.inicio, null); }, desc: () => ({piso, seed, run, portal: portal && {x: portal.x, y: portal.y, jefe: !!portal.jefe}, cofre: cofre && {x: cofre.x, y: cofre.y, oferta: !!cofre.oferta, abierto: !!cofre.abierto}, menu: eleccion && {titulo: eleccion.titulo || null, cartas: eleccion.cartas.map((c) => ({k: c.k, id: c.id, off: !!c.off}))}, fin: fin && {como: fin.como, panel: !!fin.panel, olas: fin.olas}, items: items.filter((i) => !i.tomado).map((i) => ({k: i.k, id: i.id}))}), darArma(id) { items.push({k: 'arma', id, x: yo.x, y: yo.y, t0: clock}); }, armas: () => ({...mochila, mano: mochila.mano, k: w?.k}), cambiar() { cambiarArma(); }, tomar() { const it = armaBajo(); if (it) tomarArma(it); return !!it; }, bend: () => ({...bend}), daOro(n) { oro += n; }, tiendaDe: () => ({x: bazarX, puestos: puestos.map((p) => ({k: p.k, x: p.x, y: p.y, vendido: !!p.vendido}))}), balasDe: () => balas, sinBend() { for (const k in bend) delete bend[k]; famAct = []; alza = null; recalcBend(); }, darBend(k, n = 1) { for (let i = 0; i < n; i++) aplicarBend(cartaBend(bend, k)); return {...bend}; }, famAct: () => [...famAct], yoMax: () => yo.max, eleccion: () => eleccion && eleccion.cartas.map((c) => ({...c})), abrirBend(n = 1) { abrirEleccion(n); return !!eleccion; }, elegirBend(i) { if (eleccion) eleccion.t0 = -1e9; elegirBend(i); }, hueso: () => yo.hueso || 0, cristal: () => yo.cristal, critProb: () => CB.critProb, racha(n) { racha.n = n; racha.t = clock; racha.pop = clock; }, uno() { const e = objetivos()[0]; if (e) dañar(e, 999, 0, 4); return !!e; }, juice: () => ({racha: racha.n, max: racha.max, oro, monedas: monedas.length, reliqs: [...reliqs], pedestal: pedestal ? {x: pedestal.x, y: pedestal.y, k: pedestal.r.k, tomado: !!pedestal.tomado} : null, cuota, lento: performance.now() < lentoHasta, zoom: !!zoom, dano: CB.dano, max2: yo.max}), peli: () => !!peli, lanzarPeli: (a = 0, arco = false) => pelicula(a, 50, arco), pant: (x, y) => [...P(x, y).map((v) => v / dpr), sc / dpr], brillo(n, x, y, e, o) { brillo(n, x, y, e, o); }, brillos: () => fxs.map((b) => b.pieza || b.k), trampas: () => { const sa = salaAct(); return {hoyos: hoyosAct(), muros: sa?.muros || [], arriba: murosAct().length, pinchos: sa?.pinchos || [], troneras: sa?.troneras || [], grietas: sa?.grietas || [], rotas: [...trampas.rotas]}; }, props: () => jarrones.map((j) => ({x: j.x, y: j.y, tipo: j.tipo || 'jarron', hp: j.hp})), restos: () => restos.length, mapa: () => mapa && {salaId, tipo: salaAct()?.tipo, limpias: [...limpias], salas: mapa.salas.map((x) => ({id: x.id, tipo: x.tipo, tema: x.tema, gx: x.gx, gy: x.gy, hecha: x.hecha, toca: x.toca, monstruos: x.monstruos, lugares: x.lugares, vela: x.vela})), puertas: salaAct() ? salidas() : {}}, irA(id, por = null) { entrarSala(id, por); }, guarida: () => ({fase, rejas, caidas: caidasN, fogata: fogataPrendida, packs: (salaAct()?.packs || []).map((_, i) => { const ms = ene.filter((e) => e.pack === i && !e.muerto); return {despierto: packsDespiertos.has(i), vivos: ms.length, heridos: ms.filter((e) => e.hp < e.max).length}; })}), tocar(i) { packsTocados.add(i); }, conoce: (k) => !!ENEM[k], nacer(k, x, y) { nacerEn(k, x, y, {}); }, zoom: () => sc, geo: () => ({salaId, tipo: salaAct()?.tipo, W, H, X0, X1, Y0, Y1, CX, CY}), cam: () => ({x: camX, y: camY, vw: cv.width / sc, vh: cv.height / sc}), herirJefe(n) { if (jefe && !jefe.entrando) dañar(jefe, n, 0, 0, false); }, mirando: () => tirar && {a: tirar.a, movio: tirar.movio}, jefe: () => jefe && {hp: jefe.hp, max: jefe.max, st: jefe.st, x: Math.round(jefe.x), y: Math.round(jefe.y), z: Math.round(jefe.z || 0), f2: !!jefe.f2, hoyo: jefe.hoyo, huesos: jefe.huesos, palmas: jefe.palmas, trono: jefe.trono, abierto: jefe.abierto, bajo: jefe.bajo}, pil: () => piloto && {...piloto, keys: [...keys], firme: salaAct()?.lava ? firmeEn(salaAct(), yo.x, yo.y, -4) : null}, piloto(on = true) { piloto = on ? {mejor: 1e9, t: clock, ladoHasta: 0, lado: 1, tranca: 0, blanco: null} : null; if (!on) { keys.clear(); apretado = false; } }, flor: () => jefe?.semi === 'flor' ? {st: jefe.st, hp: jefe.hp, max: jefe.max, punos: jefe.punos.length, arriba: jefe.punos.some((p) => clock - p.t0 > FLOR_MS.aviso + 250 && clock - p.t0 < FLOR_MS.aviso + FLOR_MS.sube + FLOR_MS.arriba)} : null, jefeXY: () => jefe && {x: jefe.x, y: jefe.y}, finPrueba(m) { terminar('gano'); premio = m; fin.panel = true; }, coloso: () => jefe?.coloso ? {st: jefe.st, hp: jefe.hp, max: jefe.max, fase: jefe.fase, baja: jefe.baja, manos: jefe.manos.map((m) => ({st: m.st, hp: m.hp, max: m.max, x: Math.round(m.x), y: Math.round(m.y)}))} : null, colosoAtaque(k) { return !!jefe?.coloso && ataqueColoso(k); }, colosoMano(i) { if (!jefe?.coloso) return false; aturdirMano(jefe, jefe.manos[i]); return true; }, golem: () => jefe?.semi === 'golem' ? {st: jefe.st, hp: jefe.hp, max: jefe.max, x: jefe.x, y: jefe.y, hasta: jefe.hasta} : null, golemCarga(x, y, aturde = false) { const j = jefe; if (j?.semi !== 'golem') return false; if (aturde) { j.st = 'aturdido'; j.t = clock; } else golemAgacha(j, x, y); return true; }, golemPos(x, y) { if (jefe?.semi !== 'golem') return false; jefe.x = x; jefe.y = y; jefe.st = 'anda'; jefe.t = clock; return true; }, golemGarras() { if (jefe?.semi !== 'golem') return false; jefe.st = 'garras'; jefe.t = clock; jefe.pego = 0; jefe.giro = 0; return true; }, defensa: () => ({inv: Math.round(yo.inv - clock), dios: !!yo.dios, esc: yo.esc, escudo: !!yo.escudo, hueso: yo.hueso || 0, piedra: !!yo.piedra, seguro: yo.seguro}), fraguas: () => { const sa = salaAct(); return sa && (sa.lava || sa.geiseres) ? {lava: sa.lava || [], puentes: sa.puentes || [], rocas: sa.rocas || [], geiseres: sa.geiseres || [], cae: sa.cae || null, caidos: [...caeSin], caen: caidas.map((c) => ({x: c.x, y: c.y, t0: c.t0, cayo: c.cayo || 0})), gst: (sa.geiseres || []).map(geiserEstado), gfalta: (sa.geiseres || []).map(geiserFalta)} : null; }, taller: () => { const sa = salaAct(); if (!sa || mundoSala() !== 'taller') return null; const ps = (sa.pinchos || []).map(([, , g]) => pincho(g)); return {puas: {n: ps.length, arriba: ps.filter((p) => p.pega).length}, carriles: sa.bolas || [], bolas: bolasT.map((b) => ({x: b.x, y: Math.round(b.y)})), llave: llaves.has(salaId), llavePos: sa.interruptor || null, tele: sa.tele || sa.vuelta || null, puerta: limpias.has(salaId), pilares: sa.pilares}; }, pegarInterruptor() { const it = salaAct()?.interruptor; if (!it || Math.hypot(yo.x - it[0], yo.y - it[1]) > 40) return false; pegarInterruptor(); return true; }, tele() { const sa = salaAct(), pad = sa?.tele || sa?.vuelta; if (!pad) return false; yo.x = pad[0]; yo.y = pad[1]; return true; }, mirar(a) { yo.a = a; }, forzar(st) { const m = ene.find((e) => e.k === 'K' && !e.muerto); if (!m) return false; m.prox = clock + 1e5; empiezaTurista(m, st); return true; }, herirK(k, frac) { const m = ene.find((e) => e.k === k && !e.muerto); if (!m) return false; dañar(m, frac <= 0 ? 999 : Math.max(0.01, m.hp - frac * m.max), 0, 0, false); return true; }, lineas: () => ene.filter((e) => e.k === 'K' && !e.muerto && e.st === 'mira').map((e) => ({x: e.x, y: e.y, a: e.apuntaA})), deco: () => deco.map((q) => ({tipo: q.tipo, caja: q.caja})), balas: () => balas.filter((b) => !b.mia).map((b) => ({x: b.x, y: b.y, vx: b.vx, vy: b.vy})), marcas: () => marcas.filter((m) => !m.sinDano).map((m) => ({x: m.x, y: m.y, r: m.r})), ondas: () => ondas.length, efc: () => efc.length, ene: () => ene.map((e) => ({k: e.k, st: e.st, hp: e.hp, x: Math.round(e.x), y: Math.round(e.y)})), campana() { if (salaAct()?.campanas) tocarCampana(0); return ene.filter((e) => e.aturde > clock).length; }, matar(soloVivos) { for (const e of ene) { if (e.bajo) { e.bajo = 0; e.st = 'depie'; } else if (e.st === 'oculto' || e.st === 'sale') e.st = 'anda'; } for (const e of objetivos()) dañar(e, 999, 0, 0); for (const s of spawnCola) if (!soloVivos && !s.hecho) { s.hecho = 1; } }, estado: () => ({nucleo, x: yo.x, y: yo.y, quieto: clock < (yo.quieto || 0), fase, ola, hp: yo.hp, jefe: jefe && {hp: jefe.hp, st: jefe.st}, ene: ene.filter((e) => !e.muerto).length, run, premio, objeto, panel: !!fin?.panel}), vida(h, c = 0, a = yo.arm, e = yo.esc) { yo.hp = h; yo.cristal = c; yo.arm = a; yo.esc = e; }, caer() { yo.dios = false; yo.inv = 0; yo.hp = 0.5; yo.arm = 0; yo.esc = 0; yo.escudo = false; yo.cristal = 0; yo.piedra = false; yo.hueso = 0; herirme(1); }, pos(x, y) { yo.x = x; yo.y = y; }, poder: () => ({poder: PODER, golpes: golpesPoder, especiales: balas.filter((b) => b.tajo || b.alma).length, grietas: grietas.length, fx: fxs.map((f) => f.k).filter((k) => k !== 'pv')})},
  };
  if (GR && dep.grupo.run) setTimeout(() => api.msg(dep.grupo.run), 0); // en grupo la partida ya llegó con la orden de bajar
  return api;
}
