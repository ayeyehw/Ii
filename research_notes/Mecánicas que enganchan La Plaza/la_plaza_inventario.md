# Inventario de La Plaza (estado actual del código, rama local al 2026-12-10)

Fuente: lectura del repositorio `/home/user/Ii/mi-jornada` (sin modificarlo). Rutas relativas a esa carpeta; "L" = línea.
Contexto: La Plaza es un mundo multijugador en vivo, en pixel art, dentro de la app de asistencia laboral "Mi Jornada" ("Más para hacer entre tarea y tarea", `public/jornada/plaza-noticias.mjs` L35). Una sola sala compartida por toda la oficina (Durable Object), lógica pura en `lib/plaza-core.mjs`. Versión publicada más nueva: 1.5 (10 de diciembre) ([noticias](public/jornada/plaza-noticias.mjs#L5)). Historial: 1.1 apertura (3 dic) → 1.2 minijuegos → 1.3 casas (5 dic) → 1.4 Mercadillo, sombras, XP (9 dic) → 1.5 Pollo de Hule, especiales, obra del pueblo (10 dic) ([noticias L3-L49](public/jornada/plaza-noticias.mjs#L3)). 211 commits en git.

## 1. Mapas / zonas y qué hay en cada una

### Takeaway
4 mapas exteriores de 480×320 px (plaza, bosque, huerto, mercadillo) + casas personales instanciadas + el calabozo (4 mazmorras procedurales, partida en el teléfono). El mundo es pequeño: cada mapa es una sola pantalla grande sin sub-zonas.

### Cited Findings
- Tamaño de mapa 480×320 px, tiles de 16 ([plaza-maps.mjs L4](lib/plaza-maps.mjs#L4)). Mapas: `plaza`, `bosque`, `huerto`, `mercadillo` ([L24-L113](lib/plaza-maps.mjs#L24)).
- **Plaza** (centro, sin enemigos): fuente de los deseos (gacha y "lluvia de bombas"), tablón (apuestas de carrera de gallinas), 4 bancas, faroles, herrero (armería del día y forja), camino al norte hacia las casas, escondite secreto detrás del árbol rosado (diamante 1/día) ([L25-L48, L116-L124](lib/plaza-maps.mjs#L116); [plaza-core L1296-L1303](lib/plaza-core.mjs#L1296)). Salidas: huerto (O), bosque (E), mercadillo (S) ([L29-L33](lib/plaza-maps.mjs#L29)).
- **Bosque**: espada en la piedra (8 tirones colectivos en 30 s; única en todo el servidor; se pierde al caer K.O.), portal al calabozo, nido del jefe semanal (Pollo de Hule) y su tablón de podio, sombras, cosas rompibles, cofre dorado ([plaza-maps L49-L66, L117-L118](lib/plaza-maps.mjs#L117); [plaza-core L1114-L1128, L525-L537](lib/plaza-core.mjs#L1114); [plaza-jefe L6-L17](lib/plaza-jefe.mjs#L6)).
- **Huerto**: huerta cercada, letrero que inicia "Atrapa los huevos", sombras y cosas rompibles ([plaza-maps L67-L87, L122-L123](lib/plaza-maps.mjs#L122); [plaza-mundo L8](lib/plaza-mundo.mjs#L8)).
- **Mercadillo** (v1.4): 3 vecinos con encargos (Don Ramón, Tía Rosa, Nieves), comerciante Panchito (15 min de cada hora), letrero de obra (donaciones del pueblo), animalitos ([plaza-maps L88-L111](lib/plaza-maps.mjs#L88); [plaza-mundo L99-L133](lib/plaza-mundo.mjs#L99); [plaza-pueblo L3](lib/plaza-pueblo.mjs#L3)).
- Animalitos (gato, perro, gato gris, pájaros) son locales: "solo en tu pantalla"; se acarician y sale un corazón, sin recompensa ([plaza.js L635-L640](public/jornada/plaza.js#L635)).
- **Casas**: cada jugador tiene una casa (grilla 6×6 de 16 px, máx. 12 visitantes), ampliable 2 veces (600 y 1200 monedas; la obra termina al día siguiente) ([plaza-casas L10-L19, L250-L269](lib/plaza-casas.mjs#L250)). NPC constructor "Maestro Tito" con diálogo de bienvenida ([casa.js L15](public/jornada/casa.js#L15)).
- **Calabozo**: 4 mazmorras: Cripta (req. nivel 1), Catedral (1), Fortaleza (15), Infierno (30) ([plaza-calabozo L8-L13](lib/plaza-calabozo.mjs#L8)).
- Clima/ciclo: día, noche y lluvia (v1.2) ([noticias L39](public/jornada/plaza-noticias.mjs#L39)).

### Inferences
- El mundo exterior es pequeño (4 pantallas); casi todo el contenido "de profundidad" está en el calabozo, que es una experiencia separada en solitario.
- La plaza central es social/económica; el combate abierto está en bosque y huerto.

### Gaps
- No revisé el arte/escenas de casa (`public/jornada/casa/*`) en detalle (p. ej., guion completo de Tito).

## 2. Combate: armas, rarezas, poderes legendarios, forja, especiales, enemigos, jefes, dificultad

### Takeaway
Hay dos combates distintos: el de la plaza (servidor, daño topado a 3, armas casi niveladas) y el del calabozo (cliente, escalado por stats/nivel/forja). Contenido grande en armas (398 armas: 381 de mazmorra + 17 clásicas), 8 familias, 6 calidades, 5 poderes legendarios, forja +0..+10, un especial por familia. 15 tipos de enemigos de mazmorra + 4 de mundo, 4 jefes de mazmorra + 1 jefe semanal.

### Cited Findings
- **Familias de arma** (8, incluido puño): puño, espada (combo de 3), lanza (estocada en línea), martillo (prepara y aturde), hacha (giro 360°), arco (carga y atraviesa), tirador (dispersión), bastón (hechizo con energía) ([plaza-armas L7-L16](lib/plaza-armas.mjs#L7)).
- **Calidades**: 0 gris, 1 blanco, 2 verde, 3 azul, 4 morado, 5 naranja (legendario/único) ([plaza-catalog L2](lib/plaza-catalog.mjs#L2)). Nivel para equipar: azul 10, morado 20, naranja 30 ([plaza-nivel L17-L21](lib/plaza-nivel.mjs#L17)).
- **Armas de mazmorra**: 381 generadas (`plaza-armas-lista.mjs`, "Generado por art/armas/armar.py"). Conteo por familia: espada 185, bastón 69, hacha 44, martillo 42, lanza 30, tirador 9, arco 2. Por calidad: q1 69, q2 96, q3 90, q4 72, q5 54. Por elemento: sin elemento 150, sombra 57, fuego 55, hielo 52, luz 26, arcano 15, rosa 11, veneno 11, agua 4 (conteo con node sobre [plaza-armas-lista.mjs L3](lib/plaza-armas-lista.mjs#L3)). Las stats de estas armas se derivan solo de familia y calidad ([plaza-catalog L61-L72](lib/plaza-catalog.mjs#L61)).
- **Armas clásicas**: 17 (espada de palo, hierro, Brasa, de la Piedra; lanzas, hacha, martillo, arcos, honda, ballesta, trabuco, bastones) ([plaza-catalog L43-L60](lib/plaza-catalog.mjs#L43)).
- **Poderes legendarios** (solo q5): Tajo del Alba, Tierra Rota, Tormenta, Invierno Eterno, Cosecha de Almas; asignados por elemento/familia; cada legendaria recibe un nombre único con epíteto ([plaza-legendarias L3-L33](lib/plaza-legendarias.mjs#L3)). Una legendaria obtenida se anuncia a toda la plaza ([plaza-core L184-L186](lib/plaza-core.mjs#L184)).
- **Forja** (herrero): +0 a +10; costo monedas `(10+6q)(k+1)+6k²` y cristales desde +3 (1/2/3); daño ×(1+8 %/nivel), +10 = ×1,8; brillo visual en +5 y +10 ([plaza-forja L1-L18](lib/plaza-forja.mjs#L1)).
- **Especiales** (v1.5): uno por familia (Gran golpe, Remolino, Embestida, Terremoto, Torbellino, Lluvia de flechas, Ráfaga, Meteoro); se cargan con 16 a 6 golpes acertados según calidad ([plaza-especial L5-L19](lib/plaza-especial.mjs#L5)).
- **Sets** de equipo: Guardián de la Fuente, Andanzas del Bosque, Brasa Eterna, con bonos a 2 y 4 piezas y un "especial" de set a 6 piezas en mazmorra ([plaza-catalog L152-L156](lib/plaza-catalog.mjs#L152); [plaza-stats L33](lib/plaza-stats.mjs#L33)). 6 sufijos aleatorios ("del Oso", "del Halcón"…) con 40 % de prob. en equipo q≥2 ([plaza-catalog L158-L165](lib/plaza-catalog.mjs#L158); [plaza-items L24-L28](lib/plaza-items.mjs#L24)).
- **Combate en la plaza** (PvP abierto): daño entre 1 y `TOPE_PLAZA = 3`; stats casi no suman (+1 cada 12 puntos) ([plaza-armas L20, L54-L59](lib/plaza-armas.mjs#L54)). Vida 5 (+hasta 3 por aguante), se regenera 1 cada 20 s ([plaza-items L134-L140](lib/plaza-items.mjs#L134); [plaza-core L22, L41](lib/plaza-core.mjs#L22)). Rodar con invulnerabilidad, "modo tranquilo" que desactiva PvP y aggro ([plaza-core L514-L521, L1026-L1037](lib/plaza-core.mjs#L514)). Hacer K.O. a otra persona da +3 monedas ([L540](lib/plaza-core.mjs#L540)).
- **Enemigos de mundo** ("sombras", solo bosque y huerto): Sombrita (3 hp), Sombra (6), Sombra grande (14), Calavera (invocada por el jefe); máx. 4 por mapa ([plaza-mundo L8-L15](lib/plaza-mundo.mjs#L8)). Cosas rompibles: jarrón, caja, barril, cofre dorado (cada 4 min, anunciado a todos), cacas del pollo (normal/oro) ([L64-L73](lib/plaza-mundo.mjs#L64)).
- **Enemigos de mazmorra** (15): zombi, zombi rojo rápido, zombi de piedra, gárgola, orco, soldado arquero, monstruo de sangre (embiste), demonio (élite), pilar vivo, ojo alado, brujo de fuego, kamikaze, escudero, invocador, francotirador ([calabozo.js L24-L25, L45-L59](public/jornada/calabozo.js#L45)). Bandos por mazmorra ([plaza-salas L8-L13](lib/plaza-salas.mjs#L8)).
- **Jefes de mazmorra** (4): Cripta "El Rey Esqueleto", Catedral "Kiki, la ídola" (con 10 frases de voz y fase 2 "poseída"), Fortaleza "Guardián de piedra", Infierno "Guardián de brasa" ([calabozo.js L42, L330, L780-L784](public/jornada/calabozo.js#L42)). Estados de ataque vistos: pisa, embiste, escombros, carga, anillo, espiral, varita, corte, bombas, bombota, rayos, pilares, carriles, dash; fase 2 bajo 50 % y furia bajo 25 % ([calabozo.js L780-L821](public/jornada/calabozo.js#L780)).
- **Jefe semanal** "El Pollo de Hule" (bosque): 4000 hp compartidos por toda la oficina, no se regenera, renace el lunes 4 a. m. UTC; ataques salto y grito, invoca calaveras, suelta cacas rompibles; furia bajo 50 % ([plaza-jefe L1-L21, L69-L109](lib/plaza-jefe.mjs#L1)).
- **Dificultad en mazmorra**: monstruos +2,5 % de vida por nivel del jugador dentro del rango de la mazmorra, +0,5 de daño a nivel 40 ([plaza-calabozo L16-L20](lib/plaza-calabozo.mjs#L16)). Corazones 3 + aguante/6 (máx. +3) + nivel/15; daño ×(1+3 %·stat)·(1+2 %·(nivel-1))·forja; crítico máx. 60 % ([plaza-stats L23-L35](lib/plaza-stats.mjs#L23)).

### Inferences
- Asimetría: 185 de 381 armas son espadas y solo 2 arcos; la variedad real está en nombres/íconos y elemento más que en jugabilidad (stats derivadas de familia+calidad).
- En la plaza el equipo casi no importa (tope 3 de daño), así que la progresión de poder solo se siente en el calabozo.
- Los elementos (fuego, hielo…) afectan qué legendaria/poder sale y los pesos de botín por mazmorra; no encontré debilidades/resistencias elementales de enemigos.

### Gaps
- No verifiqué si los elementos aplican efectos de estado (quemadura, congelación) fuera de los poderes legendarios y el set Brasa.

## 3. Calabozo: cómo funciona una partida, duración, premios, meta-progresión, desbloqueos

### Takeaway
Roguelite ligero en solitario estilo Isaac: mapa procedural de 8-12 salas (árbol en grilla 6×6) con pelea, élite, tesoro, 2 altares con reliquias temporales, sala secreta opcional y jefe. Paga monedas (máx. 5 partidas pagadas/día), XP siempre, cristales y armas. La meta-progresión entre partidas es solo nivel, equipo y forja. El diseño de "bendiciones" y "cartel de récords" NO está implementado.

### Cited Findings
- La partida corre en el teléfono; el servidor la abre con semilla y la paga una vez, validando tiempos mínimos ([plaza-calabozo L1-L4, L24-L33](lib/plaza-calabozo.mjs#L1); [plaza-core L965-L988](lib/plaza-core.mjs#L965)).
- Generación: Cripta 8 salas, Catedral 10, Fortaleza 10, Infierno 12; tipos entrada, pelea, élite (1-2), tesoro (1), altar (2), secreta (60 % de mapas), jefe al fondo; hordas de 7-18 monstruos por sala; trampas (hoyos, muretes, pinchos, troneras, grietas) en cripta y fortaleza ([plaza-salas L6, L123-L179](lib/plaza-salas.mjs#L6)).
- **Reliquias** (8, solo duran la partida): Colmillo Maldito (+25 % daño), Ojo del Cuervo, Botas de Ceniza, Reloj de Arena, Calavera Risueña, Corazón de Piedra, Vela Eterna, Corona de Huesos ([calabozo.js L97-L107](public/jornada/calabozo.js#L97)).
- "Juice": rachas de bajas con textos (¡COMBO! … ¡DIVINO!), cámara lenta, monedas que saltan ([calabozo.js L109](public/jornada/calabozo.js#L109); [L253](public/jornada/calabozo.js#L253)).
- **Pago**: 5 partidas con monedas por día; monedas = (olas×6 + jefe 40)×multiplicador de mazmorra (0,5/0,6/1/1,3) + 4 por intento ([plaza-calabozo L2, L8-L13, L31-L33](lib/plaza-calabozo.mjs#L31)). XP = (olas×20 + jefe 60)×(1/1,3/2,5/4), siempre se paga ([plaza-nivel L5, L23](lib/plaza-nivel.mjs#L23); [plaza-core L976](lib/plaza-core.mjs#L976)).
- **Botín**: pasar todo = 1 cristal; jefe = +2 cristales y un arma; cada cofre/sala secreta = 50 % arma / 50 % cristal ([plaza-botin L41-L49](lib/plaza-botin.mjs#L41)). Calidades por mazmorra: cripta 1-3, catedral 2-3, fortaleza 2-4, infierno 3-4; probabilidad de legendaria del jefe 1 % / 1,5 % / 5 % / 25 % (cofres: 1/5 de eso) ([plaza-botin L10-L34](lib/plaza-botin.mjs#L10)).
- **Desbloqueos**: Fortaleza a nivel 15, Infierno a nivel 30 ([plaza-calabozo L11-L12](lib/plaza-calabozo.mjs#L11)).
- Diseño 2026-12-08 pedía 12 **bendiciones** con niveles y 3 combinaciones, y un **cartel de récords semanal** por mazmorra con anuncio a la plaza ([spec L43-L101](docs/superpowers/specs/2026-12-08-mazmorras-adictivas-design.md#L43)). Búsqueda de "bendici" y "récord" en `lib/` y `public/jornada/` no encuentra implementación (solo coincidencias en módulos de asistencia laboral); en su lugar existen las 8 reliquias.
- El spec declara "No metas: multijugador" para el calabozo ([spec L15](docs/superpowers/specs/2026-12-08-mazmorras-adictivas-design.md#L15)).

### Inferences
- Duración: con tiempos mínimos de 2 s por ola/3 s por sala y hordas de 7-18 monstruos, una partida típica probablemente dura varios minutos; no hay medición en código.
- Sin récords ni tabla de tiempos, no hay razón competitiva para repetir una mazmorra ya dominada más allá del botín y XP.
- El tope de 5 partidas pagadas/día es un limitador de economía, no un incentivo de regreso (no hay recompensa por "primera partida del día").

### Gaps
- No hay telemetría de duración real de partidas ni tasas de victoria en el repo.

## 4. Economía: monedas, cristales, tiendas, gacha, regalo diario, encargos, donaciones, sumideros

### Takeaway
Dos monedas: monedas (todo) y cristales de forja (solo forja). Muchas fuentes de monedas con topes diarios; sumideros: gacha de personajes, muebles, armería, comerciante, forja, ampliar casa, donaciones al pueblo, apuestas y "lluvia de bombas".

### Cited Findings
- Monedas iniciales 60; regalo diario +30 al primer ingreso del día (día cambia a las 4 a. m. UTC) ([plaza-core L22, L47, L466-L468](lib/plaza-core.mjs#L466)).
- **Fuentes de monedas**: monedas del suelo (5 c/u, aparecen cada 20 s) ([L40-L43, L905](lib/plaza-core.mjs#L905)); botín de sombras/cosas/cofres con tope 250 monedas/día ([plaza-mundo L16, L78-L85](lib/plaza-mundo.mjs#L16)); calabozo (5 partidas/día); encargos 3/día × 40 monedas + 40 XP (×1,5 monedas con el pueblo nivel 2) ([plaza-mundo L107-L127](lib/plaza-mundo.mjs#L107); [plaza-pueblo L14](lib/plaza-pueblo.mjs#L14)); jefe semanal hasta 150 monedas + 300 XP, top 3 objeto ([plaza-jefe L61-L64](lib/plaza-jefe.mjs#L61)); carrera de gallinas (apuesta 5/10/25 paga ×3 + objeto) ([plaza-core L26, L566-L571](lib/plaza-core.mjs#L566)); atrapa los huevos (puntos + 30 al ganador + objeto) ([L29, L627-L633](lib/plaza-core.mjs#L627)); lluvia de bombas (cuesta 10; premio 50, empate 20, solo 15; corona del día y posible "Ojo del Mago" único) ([L30, L159-L165 en bloque minijuegos](lib/plaza-core.mjs#L649)); desmontar objetos (tope 300 monedas/día) ([L23, L927-L937](lib/plaza-core.mjs#L927)); diamante (25) del escondite diario; secreto de las 4 bancas (+20/día) ([L1092-L1112](lib/plaza-core.mjs#L1092)); K.O. a jugador +3.
- **Gacha (fuente de los deseos)**: 50 monedas o 10 por 450 (10.º garantiza raro+); probabilidades Común 74,4 %, Raro 20 %, Épico 5 %, Legendario 0,6 %; pity épico+ cada 40, legendario garantizado a 180; duplicado devuelve 5/10/25/50 monedas; 1/25 de deseos sueltos devuelve la moneda; épicos/legendarios se anuncian a todos ([plaza-core L32-L37, L1140-L1167](lib/plaza-core.mjs#L1140)).
- **Tienda de muebles**: 6 muebles + 2 paredes + 2 suelos al día, igual para todos ([casa-core L185-L194](lib/casa-core.mjs#L185)); muebles 35-120 monedas, paredes/suelos 30 ([plaza-catalog L106-L147](lib/plaza-catalog.mjs#L106)).
- **Armería del herrero**: 6 armas por día (calidades 1,2,2,3,3,4) a 45/95/190/380 monedas ([plaza-botin L13, L51-L60](lib/plaza-botin.mjs#L51)).
- **Comerciante Panchito**: aparece los primeros 15 min de cada hora (30 con pueblo nivel 3), 3 ofertas aleatorias con stock limitado ([plaza-mundo L130-L144](lib/plaza-mundo.mjs#L130)).
- **Cristales de forja**: solo del calabozo; se gastan solo en forja (+3 en adelante) ([plaza-botin L39-L49](lib/plaza-botin.mjs#L39); [plaza-forja L8-L12](lib/plaza-forja.mjs#L8)).
- **Donaciones (obra del Mercadillo)**: montos 10/50/200; metas colectivas 1500 (banderines, cosmético), 4000 (encargos pagan +50 %), 8000 (Panchito 30 min); top 5 donantes visible; después del nivel 3 no se puede donar más ([plaza-pueblo L4-L29](lib/plaza-pueblo.mjs#L4)).
- Mochila de 30 casillas; barra rápida de 6 ([plaza-items L5](lib/plaza-items.mjs#L5); [plaza-core L22](lib/plaza-core.mjs#L22)).

### Inferences
- La obra del pueblo es finita (8000 monedas totales) y luego se apaga: no hay sumidero colectivo recurrente.
- Coleccionar los 54 personajes exige del orden de miles de monedas (pity legendario 180 deseos ≈ 8100-9000 monedas), lo que hoy es el sumidero de largo plazo más grande junto a la forja.

### Gaps
- No hay datos de economía real (balance de monedas promedio por jugador).

## 5. Social: chat, gestos, visitas, corazones, carreras/apuestas, cooperación, tablas, noticias

### Takeaway
Social rico en presencia compartida (todos en la misma sala), chat por mapa, 6 gestos, rosas, visitas a casas con corazones, 3 minijuegos grupales, jefe semanal cooperativo y donación colectiva. No hay amigos, gremios/equipos, chat privado, comercio entre jugadores ni tablas permanentes.

### Cited Findings
- Chat: máx. 80 caracteres, 1 mensaje cada 1,5 s, solo al mismo mapa, nunca se guarda ([plaza-core L2, L39, L878-L889](lib/plaza-core.mjs#L878)). Secreto "chicken love you" provoca estampida de gallinas ([L883-L887](lib/plaza-core.mjs#L883)).
- Gestos: saludo, baile, risa, amor, enojo, sentarse ([L20](lib/plaza-core.mjs#L20)).
- Rosa: se regala al más cercano, lo cura y suma 1 "rosa recibida" (1 por amigo al día); el total aparece en la lista de jugadores ([L1060-L1069, L140](lib/plaza-core.mjs#L1060)).
- Huevos: se usan para hacer nacer gallinas (1/15 dorada), decorativas, viven 4 min ([L1070-L1076, L45](lib/plaza-core.mjs#L1070)).
- Casas: abrir/cerrar, echar visitantes, 1 corazón por persona y casa al día; lista de casas ordenada por gente y corazones ([plaza-casas L171-L178, L294-L300](lib/plaza-casas.mjs#L294)).
- Minijuegos: Carrera de gallinas (4 gallinas, apuestas 20 s), Atrapa los huevos (40 s, huevos dorados +3, podridos -2), Lluvia de bombas (último en pie gana corona del día) ([plaza-core L26-L30](lib/plaza-core.mjs#L26)).
- Cooperación: espada en la piedra requiere 8 tirones seguidos "de quien sea" ([L1114-L1116](lib/plaza-core.mjs#L1114)); jefe semanal con podio top 3 y tablón con los 3 de la semana anterior ([plaza-jefe L16-L37](lib/plaza-jefe.mjs#L16); [plaza-core L1258-L1261](lib/plaza-core.mjs#L1258)); obra del pueblo con top 5 donantes.
- Anuncios globales: legendaria obtenida, personaje épico/legendario, cofre dorado, caída del jefe, devolución de la espada ([plaza-core L186, L1166, L289, L361, L534](lib/plaza-core.mjs#L186)).
- Tablón de novedades (notas de versión) que aparece al entrar si hay versión no vista ([plaza-noticias L1-L2, L55-L59](public/jornada/plaza-noticias.mjs#L55)).
- Moderación: bans de 10 min, kick de admin ([plaza-core L39, L499](lib/plaza-core.mjs#L499)).

### Inferences
- Las únicas "tablas" son efímeras (ranking del minijuego, podio semanal del jefe, top 5 donantes). No hay perfil público ni comparación de nivel/colección.
- El calabozo, el contenido más profundo, es en solitario: no se juega con compañeros.

### Gaps
- No vi sistema de amigos, mensajes directos ni intercambio de objetos (soltar objetos al suelo es la única transferencia; los ligados no se pueden soltar, [plaza-core L915](lib/plaza-core.mjs#L915)).

## 6. Colecciones: personajes, muebles, objetos, mascotas, logros

### Takeaway
La única colección con libro y contador es la de personajes (x/54). Muebles tienen "colecciones" (gato, musgo, gallina) pero sin álbum ni bono. No hay logros, ni bestiario, ni catálogo de armas.

### Cited Findings
- **Personajes**: 54 (`CHARACTER_COUNT`); rarezas: Común 23 (índices 1-23), Raro 22 (0 y 24-44), Épico 5 (45-49), Legendario 4 (50-53); iniciales 22 y 23 ([plaza-core L21, L32-L35](lib/plaza-core.mjs#L32)). Son solo cosméticos (cambian `look`) ([L1169-L1174](lib/plaza-core.mjs#L1169)). Pantalla de colección con contador `own/54` y siluetas "???" bloqueadas ([plaza.js L2453-L2465](public/jornada/plaza.js#L2453)).
- **Muebles/hogar**: 34 plantillas `hogar` (6 retiradas de la tienda); colecciones gato (5 + papel), musgo (5 + papel/piso), gallina (4), regalo/básicos (10 gratis con la casa), paredes y suelos ([plaza-catalog L106-L147](lib/plaza-catalog.mjs#L106)); conteo con node: 34 hogar, 6 retirados.
- **Catálogo total**: 477 plantillas: equipo 423 (381 armas de mazmorra + 17 armas clásicas + 25 armaduras/accesorios/escudos), consumibles 9, materiales 5, semilla 1, coleccionable 1, llaves 2, receta 1, basura 1, hogar 34 (conteo con node sobre [plaza-catalog.mjs](lib/plaza-catalog.mjs#L150)).
- Objetos con número de serie, autor ("por") e historial de hasta 20 eventos ("recogido por", "Forjada a +3") ([plaza-items L13-L21](lib/plaza-items.mjs#L13); [plaza-core L44, L157](lib/plaza-core.mjs#L157)).
- Únicos en todo el servidor: Espada de la Piedra y Ojo del Mago ([plaza-catalog L47, L79](lib/plaza-catalog.mjs#L47)).
- **Mascotas**: no existen como sistema; los animalitos del Mercadillo son decorativos y locales ([plaza.js L635](public/jornada/plaza.js#L635)); las gallinas que nacen de huevos desaparecen a los 4 min.
- **Logros**: ninguno. La palabra "logro" solo aparece como nombre de un efecto visual (`pvFx('logro', …)`) ([plaza.js L235, L247](public/jornada/plaza.js#L235)).
- Secretos existentes (no catalogados en ningún lado): 4 bancas el mismo día (+20), diamante detrás del árbol rosado, "chicken love you", devolución de la fuente 1/25 ([plaza-core L1104-L1111, L1296-L1303](lib/plaza-core.mjs#L1104); pistas en letreros, [plaza.js L53-L61](public/jornada/plaza.js#L53)).

### Inferences
- Con 381 armas con nombres e íconos propios, un "códex de armas" o bestiario sería coleccionable de bajo costo; hoy no existe.
- Materiales (trigo, madera, mineral, pez) y la "Receta: pan de trigo" no tienen uso aparente (no hay crafteo ni cocina); llave de bronce dice "Abre algún cofre del mapa" pero no encontré lógica que la use.

### Gaps
- No confirmé exhaustivamente que llaves/receta/materiales no tengan uso en `public/jornada/plaza-inv.js` (busqué handlers en plaza-core: solo `desmontar` les da valor).

## 7. Progresión: XP, niveles y qué desbloquean; metas a largo plazo

### Takeaway
Niveles 1-50 con curva 15·n^1,3 (≈51.500 XP total). Desbloquean equipar calidades altas (10/20/30), mazmorras (15/30) y poder en mazmorra (corazón cada 15 niveles, +2 % daño/nivel). Nada cosmético ni social se desbloquea con el nivel; no hay prestigio ni metas tras el nivel 50.

### Cited Findings
- `NIVEL_MAX = 50`; XP para pasar de n a n+1 = round(15·n^1,3) ([plaza-nivel L5-L8](lib/plaza-nivel.mjs#L5)). Totales calculados: nivel 10 ≈ 1155 XP, 15 ≈ 3057, 20 ≈ 6044, 30 ≈ 15.664, 50 ≈ 51.516.
- XP por partida completa: Cripta 160, Catedral ≈208, Fortaleza 400, Infierno 640 ([plaza-nivel L23](lib/plaza-nivel.mjs#L23); multiplicadores [plaza-calabozo L9-L12](lib/plaza-calabozo.mjs#L9)). XP de mundo: sombras 4/8/20, cofre 25, cosas 1; encargos 40; jefe semanal hasta 300 ([plaza-mundo L10-L13, L84, L116](lib/plaza-mundo.mjs#L10)).
- Subir de nivel dispara fiesta en el cliente (mensaje `xp` con `sube`) ([plaza-core L407-L412](lib/plaza-core.mjs#L407)).
- Desbloqueos: equipar q3/q4/q5 a 10/20/30 ([plaza-nivel L17-L21](lib/plaza-nivel.mjs#L17)); mazmorras a 15/30; +1 corazón cada 15 niveles en mazmorra ([plaza-stats L24](lib/plaza-stats.mjs#L24)).
- Largo plazo existente: completar 54 personajes, forjar armas a +10 (≥18 cristales por arma de +3 a +10 sumando 1×3+2×3+3×1), conseguir legendarias (25 % por jefe del Infierno), ampliar casa 2 veces, decorar, podio del jefe semanal.

### Inferences
- A ~640 XP por partida de Infierno, el nivel 50 se alcanza en el orden de un centenar de partidas; después no hay nada que el nivel aporte.
- No hay "pase de temporada", maestrías por familia de arma, ni títulos.

### Gaps
- Sin datos del nivel real de los jugadores.

## 8. Historia / NPCs / lore

### Takeaway
Casi no hay historia: NPCs con una línea de saludo y textos de sabor en objetos y letreros. No hay misiones encadenadas, diálogos ramificados ni narrativa del calabozo o del jefe.

### Cited Findings
- Vecinos: Don Ramón ("Las sombras del bosque no me dejan dormir."), Tía Rosa ("Mijita, ¿me haces un favorcito?"), Nieves ("Hace frío, pero se trabaja igual.") ([plaza-mundo L102-L106](lib/plaza-mundo.mjs#L102)); al cobrar: "¡Gracias por la ayuda! Mañana te pido otra cosa." ([plaza.js L2073](public/jornada/plaza.js#L2073)).
- Panchito el comerciante (sin diálogo propio en el servidor) ([plaza-mundo L132](lib/plaza-mundo.mjs#L132)); Maestro Tito en las casas (guion de bienvenida) ([casa.js L15](public/jornada/casa.js#L15)); Kiki tiene 10 frases ([calabozo.js L330](public/jornada/calabozo.js#L330)).
- Letreros con pistas de secretos ([plaza.js L53-L61](public/jornada/plaza.js#L53)). Textos de sabor en objetos ("Lo forjaron para cuidar la fuente.", "Lo soltó el mago cuando dejó de llover fuego.") ([plaza-catalog L17, L79](lib/plaza-catalog.mjs#L17)).
- Los encargos son 7 tipos genéricos (derrota sombras, rompe cosas, junta monedas, golpes, cofre, deseo) asignados al azar ([plaza-mundo L107-L127](lib/plaza-mundo.mjs#L107)).

### Inferences
- Hay semillas de lore (Guardián de la Fuente, el mago y la lluvia de fuego, sombras del bosque, castillo sobre el calabozo) sin desarrollar en una narrativa.

### Gaps
- No leí completo `public/jornada/casa/tito.js` ni las 10 frases de Kiki.

## 9. Ganchos de regreso presentes y ausentes

### Takeaway
Presentes: muchos reinicios diarios (regalo, encargos, tienda, armería, escondite, bancas, topes), uno por hora (Panchito), uno cada 4 min (cofre dorado) y uno semanal (Pollo de Hule). Ausentes: racha de días, calendario de ingreso, notificaciones push de La Plaza, eventos/temporadas, logros, récords, pase, metas colectivas recurrentes.

### Cited Findings
- Diario (4 a. m. UTC): regalo +30 ([plaza-core L466-L468](lib/plaza-core.mjs#L466)), 3 encargos ([plaza-mundo L120-L127](lib/plaza-mundo.mjs#L120)), tienda de muebles ([casa-core L186](lib/casa-core.mjs#L186)), armería ([plaza-botin L54](lib/plaza-botin.mjs#L54)), diamante del escondite, secreto de bancas, corona de la lluvia, topes de monedas de mundo (250), desmontar (300), 5 partidas pagadas, 1 corazón por casa, 1 rosa contable por amigo.
- Por hora: Panchito ([plaza-mundo L131-L134](lib/plaza-mundo.mjs#L131)). Cada 4 minutos: cofre dorado anunciado ([plaza-mundo L73](lib/plaza-mundo.mjs#L73); [plaza-core L284-L292](lib/plaza-core.mjs#L284)).
- Semanal: jefe Pollo de Hule con podio; premios se cobran al volver a entrar si no estabas ([plaza-jefe L1-L3](lib/plaza-jefe.mjs#L1); [plaza-core L366-L376, L486](lib/plaza-core.mjs#L366)).
- Regalo diario: monto fijo, sin racha ni escalado ([plaza-core L467](lib/plaza-core.mjs#L467)).
- Push: existe infraestructura push en la app (service worker y `/api/push`) pero para Mi Jornada; `lib/push.mjs` no menciona plaza, jefe ni pollo ([sw.js L1, L34-L36](public/jornada/sw.js#L1); búsqueda grep sin resultados).
- Eventos/temporadas: no hay en La Plaza (existe `christmas.js` en la app principal, no revisado para la plaza).

### Inferences
- El grueso de los ganchos son "reinicios" pasivos (vuelve y cobra), no metas que el jugador elija ni progreso visible acumulado (rachas, colección de logros).
- El único gancho social con fecha es el jefe semanal; el podio solo guarda top 3.

### Gaps
- No verifiqué si `christmas.js` decora La Plaza.

## 10. Brechas evidentes (sistemas sin recompensa, sin meta o sin progresión)

### Takeaway
Las brechas mayores: sin logros/colecciones fuera de personajes, sin historia, calabozo sin récords ni progresión meta entre partidas, sistemas sociales sin recompensa acumulable, objetos sin uso, y metas colectivas que se agotan.

### Cited Findings / evidencia
- Corazones de casa y rosas recibidas: solo contadores, sin recompensa ni hito ([plaza-casas L294-L300](lib/plaza-casas.mjs#L294); [plaza-core L1065-L1068](lib/plaza-core.mjs#L1065)).
- Animalitos: acariciar no da nada y no persiste ([plaza.js L635](public/jornada/plaza.js#L635)). Gallinas de huevo: decorativas y temporales.
- Materiales, receta de pan y llave de bronce sin uso aparente (solo valor de desmontar) ([plaza-catalog L92-L104](lib/plaza-catalog.mjs#L92)).
- Bendiciones y cartel de récords diseñados pero no implementados ([spec](docs/superpowers/specs/2026-12-08-mazmorras-adictivas-design.md#L43)).
- Obra del pueblo con 3 niveles y sin continuación ([plaza-pueblo L4-L8, L20](lib/plaza-pueblo.mjs#L20)).
- Personajes solo cosméticos, sin efecto en juego ni bonos de colección ([plaza-core L1169-L1174](lib/plaza-core.mjs#L1169)).
- Combate de plaza con tope 3: el equipo ganado casi no se nota fuera del calabozo ([plaza-armas L20, L54-L59](lib/plaza-armas.mjs#L54)).
- Calabozo en solitario: no hay co-op en el contenido más profundo ([spec L15](docs/superpowers/specs/2026-12-08-mazmorras-adictivas-design.md#L15)).
- Sin logros, sin libro de armas/enemigos, sin títulos, sin perfil público.
- Pruebas: 18 archivos de test de plaza (≈265 casos `it/test`, p. ej. 76 en plaza-core) — buen soporte para cambios ([tests/](tests/plaza-core.test.mjs)).

### Inferences
- Bajo costo/alto impacto probable: (1) implementar el cartel de récords ya diseñado, (2) libro de colección (armas, enemigos, muebles, secretos) con hitos, (3) racha diaria escalada, (4) dar uso a corazones/rosas (hitos o cosméticos), (5) obra del pueblo recurrente o por temporada, (6) push del jefe/cofre/Panchito.

### Gaps
- Sin datos de comportamiento de jugadores (retención, sesiones) en el repo; las brechas son de diseño, no medidas.
