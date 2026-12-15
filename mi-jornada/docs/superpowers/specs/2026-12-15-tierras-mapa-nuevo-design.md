# Tierras Calladas, parte 1: el mapa nuevo

## Por qué
El mundo abierto se siente mal hecho. Hoy es un círculo: cuatro biomas cortados como trozos de torta alrededor de
La Plaza, siete caminos rectos que salen como estrella, bordes entre biomas en escalera de 16 px con cambio brusco de
color, y los límites del mundo son filas de árboles iguales. El usuario quiere un mapa como el de Genshin: dividido
con intención, con caminos bien repartidos, lugares importantes y ganas de explorar.

## Lo que decidió el usuario
- El trabajo va en tres partes, cada una probada, con fotos y publicada aparte:
  1. **el mapa nuevo** (este documento);
  2. estructuras con nuestros sprites y contenido (campamentos, cofres, secretos de oficina, recursos);
  3. minimapa, mapa grande y marcas.
- Aprobó el boceto (`mapa-boceto.png`) y lo que dice:
  - mundo de **3200×2400**;
  - se entra **por el sur**, por el portón de la muralla de La Plaza;
  - el peligro **sube con la distancia y sigue las etapas del calabozo**:
    - **Cementerio de los Faroles** al oeste y suroeste, con la Cripta (etapa 1);
    - **Bosque de Bruma** al noroeste, con la Catedral (etapa 2) y la ciénaga;
    - **Ruinas Hundidas** al este, alrededor de un lago, con la Fortaleza en una isla (etapa 3);
    - **Tierra Quemada** al norte, detrás de la **Cresta Gris**, a la que solo se entra por el **Paso del Humo**,
      con el Infierno en el volcán (etapa 4);
  - la **Pradera de los Susurros** queda al centro, con un río, el Árbol Viejo y el Cruce de los Vientos;
  - los caminos serpentean, con puentes y un cruce con letrero;
  - los biomas se funden en sus bordes;
  - los límites son naturales: montañas al norte, mar al este, lava al noreste, bosque y niebla al oeste, y la
    muralla de La Plaza al sur.
- Hay que usar lo que ya tenemos en las hojas de sprites y del calabozo. Se puede cambiar el color.
- Reglas de siempre:
  - estilo pixel chibi;
  - sin texto de instrucciones en pantalla, sin emoji;
  - nada de arte copiado.

## Metas de esta parte
1. La geografía del boceto, en el juego, igual en el servidor y en el teléfono.
2. Bordes entre biomas que se funden: sin escalera de 16 px y sin línea de color.
3. Límites del mundo que se ven como lugares. Nada de paredes invisibles: todo lo que no se pisa se ve como algo que
   no se pisa (agua, acantilado, lava, bosque cerrado, muralla).
4. Caminos que serpentean entre los lugares. Además:
   - un puente donde cada camino cruza el río;
   - una calzada de piedra sobre el lago hasta la isla;
   - un cruce con letrero.
5. El río, el lago, el mar y las charcas no se pisan; los acantilados y la lava tampoco.
6. A la Tierra Quemada solo se entra por el Paso del Humo.
7. El peligro de cada lugar sigue las etapas (ver "Peligro").
8. Todo lo que ya existe sigue funcionando, en sus nuevos lugares:
   - mazmorras, obeliscos y viajes, santuarios, fragmentos de historia, recursos;
   - bestias, élites, luna roja, estrellas con cofre, géiseres, niebla corrupta;
   - luces de noche, sonidos de cada zona y el minimapa actual.
9. Quedan reservados y despejados los sitios de la parte 2 (campamentos y secretos), para no tener que mover el mapa
   después.

## No metas (de esta parte)
- Dibujar las estructuras con sprites: obeliscos, pilares, sarcófagos, el faro, los campamentos. Eso es la parte 2.
  Aquí solo se mueven de lugar.
- Campamentos, cofres escondidos, secretos de oficina y recursos por zona: parte 2.
- El minimapa nuevo, el mapa grande, las marcas, la niebla de lo no descubierto y los nombres de lugares en pantalla:
  parte 3. Aquí el minimapa actual solo se ajusta para mostrar agua, roca, lava y caminos nuevos.
- Cambiar bestias, combate o premios, salvo el peligro por zona.
- Sonido de río y olas (queda para la parte 2, "mundo vivo").

## Lo que haría que fracase aunque funcione
- Bordes que se ven como reglas: líneas rectas, círculos o escalones.
- Filas de árboles iguales, o el mismo árbol repetido en patrón.
- Choques sin causa visible.
- Suelo que parece ruido generado: debe verse como la plaza (sus mismas texturas, pocos colores, pixeles nítidos,
  sin degradados suaves ni desenfoque).
- El servidor tarda más en arrancar, o el teléfono va más lento o se queda sin memoria.

## Enfoques considerados
- **A. Geografía dibujada como datos (elegido, decisión mía).**
  - Las líneas y formas del boceto se escriben como datos: caminos, río, lago, mar, crestas, lava, montañas, muralla
    y semillas de bioma.
  - Al cargar el módulo, con eso se arman dos grillas: zonas y terreno.
  - Con esos mismos datos se pinta el suelo, fuera del juego, con un script.
  - Es exacto al boceto, se ajusta moviendo un número y el servidor y el teléfono lo calculan igual.
- **B. Mundo generado por ruido** (biomas y ríos al azar con reglas). Se descarta: no se controla y no daría el mapa
  que el usuario aprobó.
- **C. Mapa a mano en un editor de tiles.** Se descarta: no tenemos tiles de acantilado, agua ni puentes en ese
  formato, cada cambio sería lento y el servidor tendría que leer otro formato.
- **Variante de A, solo si hace falta:** guardar las grillas ya calculadas en un archivo de datos generado. Se usa
  únicamente si el módulo tarda más de lo permitido en cargar (ver "Límites").

## Cómo se arma

### Archivos
- **Nuevo `lib/tierras-geo.mjs`.** La geografía pura:
  - medidas del mundo;
  - los datos del boceto (tablas al final);
  - la grilla de zonas y la grilla de terreno;
  - consultas rápidas: `sueloEn(x, y)`, `pisable(x, y)`, `biomaEn(x, y)`, distancia al camino más cercano;
  - lo que el pintor del suelo necesita para fundir biomas.
  - Se copia al navegador como los demás: se agrega a `scripts/sync-domain.mjs` y al importmap de `plaza.html`.
- **`lib/plaza-tierras.mjs`.**
  - Sigue siendo la puerta de entrada y conserva su API: `TW`, `TH`, `ZONAS`, `zonaDe`, `zonaSegura`, `DUNGEONS`,
    `OBELISCOS`, `SANTUARIOS`, `CAMINOS`, `BRUMA`, `RUINAS`, `RECURSOS_TIERRAS`, `FRAGMENTOS_TIERRAS`,
    `ARBOLES_ZONA`, `MAPA_TIERRAS`, `PORTON`, `enPoza` y los tiempos del mundo.
  - Su `armar()` se rehace sobre la geografía nueva.
  - Exporta además:
    - `LUGARES`, los lugares con nombre, como `{id, nombre, x, y}`;
    - `SITIOS`, lo reservado para la parte 2, como `{id, tipo, x, y, r}`, con `tipo` campamento, secreto o hito.
  - `MAPA_TIERRAS.sand` queda vacío: los caminos salen de la geografía.
  - `itemSpots` pasa a tres puntos dentro de las Afueras.
  - `lejania` y `R_HONDO` dejan de tener sentido. Se reemplazan por lo que usa cada sitio que las llamaba: el núcleo
    usa la distancia a `spawn`, y el suelo usa la cercanía al volcán.
- **`lib/plaza-maps.mjs`.**
  - `walkable` consulta el terreno del mapa si el mapa trae `terreno(x, y)`. `MAPA_TIERRAS.terreno = pisable`.
  - La salida de La Plaza a las Tierras llega al portón nuevo: `tx: 1600, ty: 2300`.
  - Nueva función `alcanzable(mapId, x, y)`: si se llega caminando desde el `spawn`. Se calcula una vez, con una
    búsqueda en anchura sobre la grilla de 8 px que ya usa `findPath`.
- **`lib/plaza-core.mjs`.** Las bestias y las estrellas solo nacen donde se puede llegar caminando
  (`alcanzable`). Lo demás no cambia.
- **`scripts/tierras-suelo.mjs`.**
  - Se rehace para pintar el mundo nuevo (ver "El suelo").
  - Además de `suelo-tierras.png` escribe `mapa-tierras.png`, una vista chica de todo el mapa (1/8, 400×300), para
    revisar contra el boceto. La parte 3 la puede usar para el mapa.
- **`public/jornada/plaza-tierras.js` y `plaza.js`.** Ajustes chicos (ver "En el teléfono").
- **`scripts/plaza-assets.mjs`.** Hoy recorre todos los mapas y escribe un `suelo-<mapa>.png` del tamaño de la plaza
  para cada uno, también para las Tierras. Si alguien lo corre, borraría el suelo nuevo. Pasa a saltarse los mapas
  `mundo`, porque su suelo lo pinta `tierras-suelo.mjs`.

### Zonas
- La grilla de zonas es de **16 px** (200×150 celdas). Cada celda guarda su bioma y su peligro.
- **Las Afueras** es una elipse con centro (1600, 2205), radio horizontal 250 y vertical 165.
  - `zonaSegura` es la misma elipse achicada al 90 %, como hoy.
  - Cubre el portón, el lugar donde se aparece y el obelisco de las Afueras.
- **Los otros biomas crecen desde sus semillas** (tabla al final, las mismas del boceto). Es una inundación por la
  grilla que respeta barreras:
  - se avanza celda por celda, y cada paso cuesta un poco más o menos según un ruido suave, para que los frentes
    salgan orgánicos;
  - el río y las crestas no se cruzan;
  - el Paso del Humo tiene una "puerta" que la inundación no cruza.
- Con eso:
  - el río alto es el borde entre Bruma (oeste) y Pradera (este);
  - la Cresta Gris y la cresta del oeste encierran la Tierra Quemada;
  - en tierra abierta los bordes son orgánicos: Cementerio con Pradera, Cementerio con Bruma, Pradera con Ruinas.
- Esta es la recomendación. Otro método sirve si cumple lo mismo y pasa las pruebas.
- `zonaDe(x, y)` lee la grilla con un pequeño desplazamiento de ruido suave, el mismo que usa el pintor. Así el borde
  que se juega coincide con el que se ve. Devuelve `{k, tier, d}`, con `d` = distancia al `spawn`.

### Peligro (decisión mía, sigue las etapas)
| Zona | Peligro | En lo hondo |
|---|---|---|
| Afueras | 0 | |
| Pradera | 1 | |
| Cementerio | 2 | |
| Bruma | 2 | 3 a menos de 650 px de la Catedral |
| Ruinas | 2 | 3 a menos de 600 px de la Fortaleza |
| Quemada | 3 | 4 a menos de 700 px del Infierno |

- El servidor ya acepta peligro 4 (lo topa en 4 con la niebla corrupta).
- El letrero de peligro dibuja un punto por nivel, así que funciona igual.

### Terreno
- La grilla de terreno es de **8 px** (400×300 celdas). Tipos:

  | Tipo | Se pisa |
  |---|---|
  | tierra, camino, puente, calzada, playa | sí |
  | agua, agua honda, roca, lava, muralla, bosque cerrado | no |

- Las formas se rasterizan así:
  - las líneas (río, río de lava, crestas, caminos) se suavizan con curvas que pasan por los puntos del boceto y se
    estampan con su ancho;
  - los polígonos (lago, mar, mar de lava, montañas, isla) se rellenan con la orilla movida por un ruido suave, para
    que ninguna orilla sea recta.
- Se reemplazan los cientos de bloques invisibles `'agua'` por la grilla. Las charcas de la ciénaga y las pozas de las
  Ruinas también se rasterizan en ella. Su orilla sigue caminable, como hoy.
- **Río:** 40 px de ancho. Corre pegado al pie oeste de la cresta del oeste, así que no queda un valle angosto entre
  los dos. Nace en una cascada en las montañas del norte.
- **Puentes:** uno donde cada camino cruza el río.
  - El de la Bruma está cerca de (1230, 1250) y el del Sur cerca de (1640, 1735). Se calculan como el cruce exacto del
    camino con el río.
  - Tablero de tablas del ancho del camino, más barandas. Se pisa solo el tablero.
- **Lago y mar:** el lago se une al mar por un estrecho al este. La isla de la Fortaleza es una elipse con centro
  (2790, 1700) y radios 130 y 105.
- **Calzada:** de la orilla oeste del lago, cerca de (2400, 1550), hasta la isla, cerca de (2665, 1680). Mide 30 px de
  ancho, con columnas a los lados (objetos con choque) y la Torre Hundida en el agua, al lado.
- **Crestas:** 80 px de ancho, de roca.
  - El Paso del Humo deja unos 70 px caminables cerca de (1955, 990).
  - El río de lava termina en una poza antes de tocar la Cresta Gris y deja un paso de unos 70 px. Así no queda tierra
    encerrada detrás de la lava.
- **Volcán:** las montañas del norte bajan en un cono entre x 2600 y 2950, hasta y ≈ 250. La entrada del Infierno queda
  al pie, en (2750, 300).
  - El río de lava nace en el flanco este del cono y corre al suroeste, paralelo al camino, sin cruzarlo, a 90 px o más
    de la entrada.
  - En la esquina noreste hay un mar de lava que se junta con el mar de agua. Ahí va roca negra, y en el teléfono vapor.
- **Límites:**
  - **Norte:** montañas con cara de acantilado.
  - **Este:** mar con una franja de playa.
  - **Noreste:** lava.
  - **Oeste:** una franja de bosque cerrado. Se bloquea donde x < 110 ± 40, con un ruido suave a lo largo de y.
    Los árboles se dibujan desde el borde del mapa hasta unos 50 px más adentro de ese límite, mezclando especies,
    así que se camina hasta la primera fila de árboles y no más allá.
  - **Sur:** la muralla de La Plaza a todo lo ancho hasta la costa, con el portón al centro.
- Nada de bordes de una sola fila de árboles iguales.
- **Bordes en tierra abierta** (donde no hay río ni cresta), marcados con algo propio del bioma, siempre con huecos
  frecuentes: no son murallas.
  - Ruinas: cascotes y muros rotos, con el arco donde entra el Camino del Lago.
  - Cementerio: rejas caídas y faroles.

### Caminos y lugares
- Los caminos principales miden 26 a 30 px y las sendas 14 px. Las tablas al final dan los puntos.
- `CAMINOS[i]` sigue llevando del portón a `DUNGEONS[i]`, en el mismo orden de hoy: Bruma, Quemada, Ruinas, Cementerio.
  De eso dependen la procesión de ánimas y los adornos de cada camino. Después van las sendas.
- Para saber si algo cae en un camino se usa una grilla de distancia al camino, no recorrer todos los tramos.
- **Mazmorras, obeliscos y santuarios** van en los puntos de las tablas:
  - 6 obeliscos (uno nuevo en el Cruce);
  - los 3 santuarios en el Altar del lago, el Árbol Viejo y el Claro de luciérnagas;
  - cada obelisco al lado de su camino, a 120 px o menos de él y a 30 px o más de su línea central. Para cumplirlo
    se puede mover hasta 40 px del punto de la tabla. Lo mismo vale para los santuarios y sus sendas.
  - Los índices cambian, y no importa: las Tierras nunca se publicaron (en el sitio en vivo `plaza-tierras.js` da 404),
    así que no hay obeliscos guardados que migrar.
- **Fragmentos de historia (8):** van cerca de un lugar con nombre o al final de una senda, nunca en un camino, a 200 px
  o más uno de otro, en su zona de hoy.
- **Recursos:** unos 130, con la misma densidad de hoy, por zona (`REC_ZONA`). Nunca en caminos ni sitios reservados.
- **Vegetación por bioma**, con bosquecitos y claros en vez de una capa pareja:

  | Bioma | Qué tiene |
  |---|---|
  | Pradera | Abierta, árboles sueltos y algún bosquecito, flores en manchas. |
  | Bruma | Bosque espeso con claros, la ciénaga (charcas, juncos, la capilla hundida, el anillo de hongos, linternas) cerca de (650, 1080), y la "puerta" de la Bruma con dos linternas justo después del puente. |
  | Cementerio | Árboles rosados sueltos, tumbas en filas, candelabros y faroles en el camino. |
  | Ruinas | Bosquecitos de otoño, patios de losas, pozas, muros caídos y el arco donde el camino entra. |
  | Quemada | Árboles secos, rocas, braseros en el camino y pilares de fuego en la entrada. |

  - La lógica de hoy de cada bioma (tumbas en filas, patios, linternas, braseros) se reaprovecha, anclada a los nuevos
    caminos y lugares.
  - Los hitos que hoy se ubican por ángulo pasan a las anclas de la tabla "Anclas de los hitos de cada bioma". Se
    pueden mover hasta 120 px para encontrar lugar libre.
- **Las Afueras:** cerca alrededor, abierta donde salen los caminos, faroles, letrero en la bifurcación, bancas,
  maceteros y el obelisco.
- **Letreros** también en el Cruce de los Vientos y en el puente de la Bruma.

### El suelo (`scripts/tierras-suelo.mjs`)
- Mide 3200×2400. Se pinta con los mismos datos y debe verse como la plaza.
- **Fundir biomas:**
  - Cada pixel toma su bioma de la grilla, con un desplazamiento de ruido suave (unos ±36 px) más uno fino (unos
    ±6 px). Así el borde ondula y deja matas que se meten en el bioma vecino, sin escalones.
  - En una franja de unos 64 px el color de base va pasando de un bioma al otro.
  - Las texturas son las de hoy: azulejos de `suelo-plaza.png` y `suelo-bosque.png` teñidos por bioma.
  - Los adornos de cada bioma se aplican por pixel con el bioma ya fundido: piedras y grietas de lava de la Quemada,
    losas del Cementerio, musgo, patios y pozas de las Ruinas, barro y charcas de la Bruma.
- **Caminos:**
  - de tierra en la Pradera;
  - adoquín de la cripta en el Cementerio;
  - losas viejas en las Ruinas;
  - basalto en la Quemada (`infierno.png`);
  - empedrado en las Afueras;
  - con orilla irregular y piedritas. Las sendas son más angostas y se pierden a ratos en el pasto.
- **Agua:**
  - tres o cuatro tonos según la profundidad;
  - orilla con línea mojada, barro o arena, y espuma;
  - juncos en la Bruma y nenúfares en las orillas del lago;
  - el mar más hondo, con franjas de ola;
  - playa de arena.
- **Acantilados:**
  - roca arriba, con luz desde arriba a la izquierda;
  - cara de 32 a 40 px con vetas verticales;
  - sombra punteada al pie, y rocas del atlas al pie;
  - la cresta del oeste con sus laderas sombreadas.
- **Lava:** centro amarillo y naranja, borde rojo, costra oscura, con colores de `infierno.png`.
- **Muralla:** vista en 3/4, con tapa y cara de hiladas de piedra (colores de `calabozo/set.png`), musgo en el
  Cementerio y la abertura del portón.
- **Puentes y calzada:** tablas con barandas y postes; losas grises agrietadas.
- **Cascada:** vetas blancas y azules en el acantilado, con espuma abajo.
- Los adornos sin choque del atlas y los huesos y cascotes se pintan como hoy.
- Si el PNG pasa de **3,5 MB**, se prueba cuantizar la paleta. Si sigue grande, se parte en baldosas.

### En el teléfono
- **El suelo de las Tierras se carga sin hacer esperar a La Plaza.** Hoy `loadArt` espera todos los suelos antes de
  empezar. Las Tierras se cargan aparte, y el dibujo ya tolera que falte.
- **Minimapa actual:** además del color de zona pinta agua, roca, lava y los caminos nuevos. El rediseño es de la
  parte 3.
- **Efectos chicos**, solo en lo que se ve:
  - niebla que se arrastra en el borde oeste;
  - humo que sube del Paso del Humo;
  - destellos que se mueven sobre el agua;
  - la lava brilla de noche.
- **Revisar** que el portón (`drawPorton`) quede bien en la muralla sur, que la procesión de ánimas siga sus caminos y
  que las luces de noche salgan de los objetos nuevos.
- **Subir las versiones** del importmap, de los `?v=` y del suelo.

### Mismo mundo en el servidor y en el teléfono
- El servidor corre en V8 y los iPhone en JavaScriptCore. `Math.sin`, `cos`, `atan2`, `hypot`, `exp` y `pow` pueden
  redondear distinto entre los dos.
- **Regla:** en todo lo que decide qué existe y dónde (zonas, terreno, objetos, recursos, fragmentos), solo se usan:
  - suma, resta, multiplicación y división;
  - `Math.sqrt`, `floor`, `ceil`, `round`, `abs`, `min`, `max` e `imul`;
  - hashes enteros.
- Los cuadrados se escriben `x * x`.
- `enPoza` se rehace sin `atan2` ni `sin`.

## Límites
- Cargar `plaza-tierras.mjs` (con la geografía) no debe pasar de **200 ms** en este contenedor. Hoy toma 128 ms.
  - Para eso se agrega una grilla de lugares ocupados que reemplaza los `objects.some(...)`.
  - Si no alcanza, se usa la variante de datos generados.
- 200 000 llamadas a `walkable('tierras', …)` en 100 ms o menos (hoy 68 ms).
- El script del suelo termina en menos de 2 minutos.
- La pelea, las bestias y la red no cambian.

## Pruebas
**Se actualizan** en `tests/plaza-tierras.test.mjs` las que usan coordinadas fijas del mapa viejo: (1200, 800),
(1200, 1300), (1500, 1200) y `d.y + 90` en la Fortaleza. Pasan a usar puntos sacados de los datos: el spawn, el
Cruce, el obelisco de cada zona. "Se puede caminar a cada mazmorra" pasa a usar `alcanzable`, porque `findPath` corta
a las 4000 celdas y el mundo es más grande.

**Pruebas nuevas:**
1. El mundo mide 3200×2400. El portón está en la muralla sur y se pisa. El spawn y el punto de llegada son seguros y se
   pisan.
2. Cada mazmorra está en su bioma: Catedral en Bruma, Infierno en Quemada, Fortaleza en Ruinas, Cripta en Cementerio.
   El Cruce y el puente del Sur están en la Pradera. El puente de la Bruma une la Pradera (lado este) con la Bruma
   (lado oeste), porque el río es el borde.
3. El peligro sigue las etapas: Cripta ≤ Catedral ≤ Fortaleza ≤ Infierno, con Infierno en 4 y Cripta en 2.
4. **No se pisa:**
   - el centro del lago, el río lejos de los puentes y el mar;
   - el río de lava, la Cresta Gris y las montañas del norte;
   - la muralla fuera del portón y el fondo del bosque del oeste.

   **Sí se pisa:** cada puente, la calzada y la isla.
5. Al Infierno se llega caminando. Con el Paso del Humo tapado, ya no se llega.
6. Desde el spawn se llega caminando a:
   - cada mazmorra, obelisco, santuario, fragmento y recurso;
   - cada sitio reservado de la parte 2.

   Ninguno de ellos cae en agua, roca o lava. La aleta del lago es la excepción y debe caer en agua.
7. Sin islotes de bioma: en la grilla de zonas, sobre tierra firme, cada región conectada de un bioma tiene al menos
   40 celdas (unos 10 000 px²). Pueden quedar dos regiones de un mismo bioma (la Pradera a cada lado del río), pero no
   manchas sueltas.
8. Las bestias y las estrellas nunca nacen en un lugar al que no se llega caminando.
9. Las de siempre siguen pasando, y `npm test` completo queda verde.

## Cómo se revisa con el ojo
- **La vista del mapa entero**, al lado del boceto.
- **Fotos en el juego** con un celular en horizontal (844×390):
  - llegada al portón;
  - un borde fundido Pradera–Cementerio;
  - el puente de la Bruma con sus linternas;
  - el Cruce;
  - el Paso del Humo;
  - la calzada del lago con la torre;
  - la entrada del volcán;
  - el borde oeste con niebla;
  - la cascada;
  - la costa;
  - el minimapa.
- Se muestran al usuario antes de publicar.

## Coordinación y publicación
- **Mientras dura esta parte**, la otra sesión no toca los archivos de las Tierras ni `plaza.js`.
- **Antes de cada commit:** `git fetch` y merge de la rama.
- **Al publicar:** como las Tierras nunca se publicaron, publicar esta parte las pone en línea por primera vez, junto
  con lo demás que ya está en la rama. El usuario autorizó publicar cada parte terminada.

## Lo que queda a criterio de quien construye
- Los parámetros de ruido, los anchos exactos y los colores, dentro de las paletas que ya existen.
- Dónde exactamente van los fragmentos, los recursos, los adornos y los letreros, siguiendo las reglas de arriba.
- El método exacto de la inundación de zonas, si cumple las pruebas.
- Partir o no el suelo en baldosas (solo si pasa el límite de tamaño).

## Tablas (coordenadas del mundo, en px)

**Medidas y entrada**

| Qué | Valor |
|---|---|
| Mundo | 3200 × 2400 |
| Portón (salida a La Plaza) | `{x: 1582, y: 2338, w: 36, h: 16}` → `tx: 150, ty: 36` |
| Llegada desde La Plaza | (1600, 2300) |
| `spawn` | (1600, 2250) |
| Muralla | se bloquea y ≥ 2350, salvo el portón |
| Afueras | elipse (1600, 2205), rx 250, ry 165 |

**Semillas de bioma (del boceto)**

| Bioma | Semillas |
|---|---|
| Pradera | (1500,1950) (1700,1550) (1250,1650) (2000,1850) (1650,1250) (1950,1300) |
| Cementerio | (550,1950) (420,1550) (800,2250) (900,1650) |
| Bruma | (600,600) (1000,900) (300,1150) (1100,350) (700,1200) |
| Ruinas | (2700,1750) (2500,1350) (2950,2150) (2400,2200) (2950,1350) |
| Quemada | (2300,500) (2800,400) (1800,450) (2950,750) (2200,800) |

**Agua, roca y lava**

| Qué | Puntos |
|---|---|
| Río (de la cascada al lago) | (1370,60) (1390,200) (1320,480) (1345,780) (1305,1060) (1200,1350) (1360,1640) (1700,1750) (2050,1720) (2340,1760) |
| Lago | (2330,1640) (2450,1500) (2650,1470) (2850,1520) (2990,1650) (3080,1800) (3010,1990) (2840,2080) (2620,2060) (2430,1960) (2330,1820) |
| Mar | (3080,650) (3200,620) (3200,2400) (2900,2400) (2950,2300) (3080,2150) (3100,1900) (3080,1700) (3040,1400) (3060,1150) (3050,1000) (3070,800) |
| Isla | elipse (2790,1700), rx 130, ry 105 |
| Calzada | (2400,1550) → (2665,1680) |
| Cresta Gris oeste | (1380,1080) (1560,1020) (1880,990) |
| Cresta Gris este | (2030,990) (2350,1060) (2700,1010) (3050,1000) |
| Cresta del oeste | (1380,1080) (1420,800) (1380,500) (1470,200) (1450,60) |
| Montañas (borde de abajo) | (0,140) (300,90) (800,130) (1240,70) (1700,120) (2200,60) (2600,110), luego el cono del volcán hasta y ≈ 250 entre x 2600 y 2950, luego (3200,70) |
| Río de lava | (2930,320) (2840,440) (2680,560) (2520,700) (2400,860), con poza en (2340,930) |
| Mar de lava | (2950,0) (3200,0) (3200,700) (3080,560) (3000,300) |

**Caminos principales** (`CAMINOS[0..3]` empiezan en el portón y siguen el Camino Real hasta su rama)

| Camino | Puntos |
|---|---|
| Real | (1600,2340) (1600,2060) (1630,1800) (1640,1735) (1660,1480) (1660,1350) |
| De los Faroles | (1590,2150) (1300,2110) (1000,2010) (720,1840) (520,1960) (360,2080) |
| De la Bruma | (1660,1350) (1420,1260) (1230,1250) (1020,1020) (880,770) (620,560) (430,420) |
| Del Lago | (1660,1350) (1960,1400) (2260,1490) (2400,1550), calzada, (2790,1720) |
| Del Humo | (1660,1350) (1810,1160) (1955,990) (2150,760) (2190,660) (2450,460) (2750,330) |

**Sendas**

| Senda | Puntos |
|---|---|
| A la Fosa | (720,1840) (600,1480) (480,1440) |
| Al Campamento perdido | (880,770) (520,820) (300,820) |
| Al Claro de luciérnagas | (880,770) (1060,620) |
| Al Fuerte orco | (2260,1490) (2860,1260) |
| A la Forja | (2190,660) (1720,500) |
| Al Árbol Viejo | (1630,1800) (1400,1880) |
| Del Faro | (1700,2180) (1950,2080) (2200,2120) (2420,2140) (2700,2170) (2990,2190), con rama (2500,2150) → (2520,2070) al Altar |

**Mazmorras** (en el orden de hoy)

| # | Zona | Mazmorra | Punto |
|---|---|---|---|
| 0 | bruma | catedral | (430,390) |
| 1 | quemada | infierno | (2750,300) |
| 2 | ruinas | fortaleza | (2790,1690) |
| 3 | cementerio | cripta | (360,2050) |

**Obeliscos**

| # | Nombre | Punto |
|---|---|---|
| 0 | de las Afueras | (1720,2170) |
| 1 | de la Bruma | (900,740) |
| 2 | de la Ceniza | (2210,650) |
| 3 | de las Ruinas | (2280,1520) |
| 4 | de los Faroles | (750,1800) |
| 5 | del Cruce | (1720,1330) |

**Santuarios**

| # | Bendición | Lugar | Punto |
|---|---|---|---|
| 0 | filo | Altar del lago | (2520,2050) |
| 1 | piel | Árbol Viejo | (1400,1880) |
| 2 | prisa | Claro de luciérnagas | (1060,620) |

**Lugares con nombre (`LUGARES`)**

| Lugar | Punto |
|---|---|
| Cruce de los Vientos | (1660,1350) |
| Paso del Humo | (1955,990) |
| El Faro | (2990,2190) |
| La Ciénaga | (650,1080) |
| Torre Hundida | (2540,1515), en el agua |
| La Cascada | (1370,80) |
| Árbol Viejo | (1400,1880) |

**Sitios reservados para la parte 2 (`SITIOS`)**, despejados y caminables en ese radio, salvo la aleta

| Sitio | Punto | Radio |
|---|---|---|
| Madriguera | (1950,2060) | 90 |
| Fosa de zombis | (480,1440) | 90 |
| Campamento perdido | (300,820) | 90 |
| Fuerte orco | (2860,1260) | 110 |
| Forja del demonio | (1720,500) | 100 |
| Comedor perdido | (210,1300) | 60 |
| Reloj control | (960,2280) | 40 |
| Cruce | (1660,1350) | 70 |
| Faro | (2990,2190) | 60 |
| Aleta | (2650,1930) | en el agua del lago |

**Anclas de los hitos de cada bioma**

| Hito | Ancla |
|---|---|
| Ruinas: patio de columnas, con su poza | (2420,1330) |
| Ruinas: casa caída | (2230,2010) |
| Ruinas: foso (poza grande con columnas) | (2760,2230) |
| Ruinas: Torre Hundida (el objeto `torre`) | (2540,1515), en el agua al lado de la calzada |
| Bruma: capilla hundida | (700,1010) |
| Bruma: laguna de las linternas | (560,1150) |
| Bruma: anillo de hongos | (900,450) |
| Bruma: puerta con dos linternas | justo al oeste del puente de la Bruma |
