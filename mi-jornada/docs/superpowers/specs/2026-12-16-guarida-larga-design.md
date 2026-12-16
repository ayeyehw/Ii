# La Guarida larga: la primera dungeon del mundo abierto al estilo Albion

## Por qué
El usuario quiere que las dungeons del mundo abierto (las que se entran desde las Tierras) se sientan como las de
Albion: largas, con muchos enemigos y trampas, pasillos largos, un semijefe, un jefe y una recompensa que dé ganas de
volver. Solo las del mundo abierto: el calabozo de la plaza (el descenso, estilo Isaac) se queda como está.

La primera es **La Guarida de las Linternas**, con los sprites que mandó el usuario. Mientras no estén las otras,
**los demás portales del mundo abierto se cierran** y la Guarida queda como la primera (y por ahora la única) dungeon
de las Tierras.

Se mide bien si la gente la repite: una vuelta cabe en la colación, siempre deja algo, y el set del Coloso, el trofeo,
el título y la mascota rara son metas que se persiguen semanas.

## Lo que decidió el usuario
- Aprobó el recorrido del mapa (`2026-12-16-guarida-larga-recorrido.png`, junto a este documento): tres tramos y el
  jefe, con los premios de cada parte.
- Aprobó las recompensas (ver «Premios»): monedas y XP en los pasillos, cofres escondidos en salas laterales,
  materiales de los semijefes que solo salen aquí, set del Coloso (arma, anillo y capa) con bono de set, nota
  S/A/B/C que da más tiradas, cristales seguros, trofeo para la casa y título la primera vez, récord semanal, mascota
  rara al 1 %, seguro de 10 vueltas para el set y cofre grande una vez al día.
- Cerrar los otros portales del mundo abierto de momento; la Guarida queda como primera dungeon.
- Se construye alargando el calabozo que ya existe (enfoque B, abajo).
- Reglas de siempre:
  - estilo pixel chibi; nada de emojis ni de textos de instrucciones o pistas en pantalla; nada de botones con cara
    de IA;
  - no aplastar ni deformar al personaje;
  - en esta dungeon sí van enemigos y arte de otros juegos (las hojas que mandó el usuario); en el resto del juego no;
  - los sprites de la dungeon van a su tamaño original, sin escalar;
  - cada pieza nueva de interfaz se le muestra al usuario, una a la vez, antes de darla por buena;
  - no se publica hasta que el usuario lo pida.

## Metas
- Una dungeon de unos **15 minutos** para alguien que juega bien, sin grupo o en grupo de hasta 4.
- **Pasillos largos de verdad** (3 a 4 pantallas), con grupos de enemigos que esperan dormidos y despiertan al verte.
- **Trampas** propias de cada tramo y **salas escondidas** con cofre.
- **Dos semijefes** (la Flor y el Gólem de magma) y **un jefe** (el Coloso) que se sienten distintos a los del
  descenso.
- **Premios** que hacen que valga repetirla todos los días y que dan metas largas.
- Las Tierras con **un solo portal abierto**: el de la Guarida.

## No metas
- No cambia el calabozo de la plaza ni el descenso (cripta, catedral, fortaleza, infierno).
- La Grieta no se rehace ahora; sigue escondida y vendrá después con la misma receta.
- Las otras dungeons del mundo abierto (las que hoy abren la Catedral, el Infierno, la Fortaleza y la Cripta desde
  las Tierras) no se rehacen ahora; solo se cierran.
- No hay elegir ni cambiar títulos (hay uno solo). No hay ponerle otro nombre a la mascota rara.
- No hay dificultades ni niveles de dungeon (tier 1, tier 2…).
- No se rehace el arte prestado: la dungeon usa las hojas que mandó el usuario.

## Anti-metas (sería un fracaso aunque funcione)
- Que se sienta como las salas de siempre puestas en fila, sin pasillos de verdad.
- Que una caída al final te haga perder 15 minutos de golpe.
- Que el Coloso o cualquier sprite se vea escalado, cortado feo o aplastado.
- Que aparezcan textos de ayuda, flechas de «ve aquí» o carteles de instrucciones.
- Que el arte prestado se escape a la plaza, la casa o las Tierras sin que el usuario lo haya dicho.
- Que dure tanto que no quepa en una colación, o tan poco que no se sienta larga.
- Que el set del Coloso se pueda completar en una tarde.

## Cómo funciona hoy (lo que esto toca)
- **Portales de las Tierras** (`DUNGEONS` en `lib/plaza-tierras.mjs`): seis arcos. En el juego publicado se ven
  cuatro (Catedral, Infierno, Fortaleza y Cripta); la Grieta y la Guarida solo se ven con `?prueba`
  (`ENTRADAS` en `public/jornada/plaza-tierras.js`). Cada arco abre el descenso desde la etapa de su mazmorra.
  El portal del bosque de la plaza abre la antesala (sin grupo o en grupo) y el descenso desde la Cripta.
- **La Guarida de hoy** es la etapa 5 del descenso (`ETAPAS`, `APARTE` en `lib/plaza-descenso.mjs`): 4 pisos de 7 u 8
  salas del tamaño de una pantalla; los pisos 1 a 3 terminan en un portal y el 4 en un jefe genérico
  («El Guardián de los Faroles»). El botín sale de las tablas del infierno. Hoy se entra sin grupo; el grupo
  siempre empieza en la Cripta.
- **El calabozo** (`public/jornada/calabozo.js`) corre entero en el teléfono. Las salas miden siempre 384×224 px
  (`W`, `H`, `X0..Y1`, `PUERTAS`) y la cámara se encierra en esa medida. El zoom sale de la pantalla y de esa medida:
  en un teléfono de 844×390 se ven unos 337×156 px del mundo.
- **El servidor** (`lib/plaza-core.mjs`) abre la partida con una semilla, revisa tiempos mínimos por piso
  (`minPiso`, `MIN_SALA`, `MIN_JEFE`) y paga por tramo (`pagoTramo`, `pagarTramo`; monedas solo en los primeros
  `CAL_POR_DIA = 5` tramos del día; XP y cristales siempre). Al ganar te llevas un arma de la partida.
- **Dentro del calabozo no cuentan** el nivel ni las estadísticas de la plaza: se juega con el arma que traes
  (prestada) y lo que encuentras.
- **Grupos** (`lib/plaza-grupos.mjs`): hasta 4; un compañero te revive quedándose a tu lado 2 s.
- **Premios que ya existen**: sets con bono (`SETS` en `lib/plaza-catalog.mjs`, calidades 0 a 5 por plantilla),
  forja +0 a +10 y taller con materiales (`lib/plaza-forja.mjs`), cristales, muebles de la casa (`hogar(...)`),
  récords semanales (`lib/plaza-records.mjs`), una sola mascota por persona elegida una vez
  (`lib/plaza-mascotas.mjs`, arte de prototipo de CrossCode). **No existen** los títulos ni los trofeos.

## Enfoques que se consideraron
- **A. Las salas de siempre en fila.** Salas de una pantalla puestas una detrás de otra. Barato, pero no da pasillos
  de verdad: se sentiría como el descenso. Descartado.
- **B. Pasillos largos dentro del calabozo actual (elegido).** Piezas de distinto tamaño (pasillos de 3 a 4
  pantallas, salas de pelea, salas de semijefe, salas escondidas, fogatas), unidas por puertas como hoy, con la cámara
  siguiéndote. Conserva todo lo que ya funciona: armas y bendiciones de la partida, grupos de 4, revivir, récords,
  pago por tramo y la revisión del servidor por semilla. Lo nuevo es que las piezas tengan su propia medida, los
  grupos dormidos, las fogatas, las trampas nuevas y los tres jefes.
- **C. Un mapa continuo por tramo, como las Tierras.** Lo más parecido a Albion (sin puertas entre partes), pero
  obliga a rehacer el calabozo entero (pelea, red de grupos, revisión del servidor). Descartado por costo.

## El recorrido
Unos 15 minutos. Tres tramos y el jefe. Entre tramos, una fogata.

| Tramo | Arte | Piezas en orden | Trampas | Sala escondida |
|---|---|---|---|---|
| 1. La Guarida | escondite de noche (la Guarida de hoy) | Pasillo de los faroles → Sala de pelea → Semijefe: la Flor | hielo que frena, suelo que se rompe | tras una pared rajada |
| 2. El Taller | laboratorio (`crosscode-lab-mazmorra.png`) | Pasillo de las púas → Pasillo del interruptor → Sala de pruebas | púas a ritmo, bolas de energía que ruedan, troneras | tras un teletransporte |
| 3. Las Fraguas | Bermellón con lava | Pasillo de lava → Puentes y géiseres → Semijefe: Gólem de magma | lluvia de rocas con aviso, géiseres, puentes angostos | al cruzar un puente que se cae |
| Antes del jefe | Bermellón | la última fogata | — | — |
| Jefe | — | El Coloso | — | — |

**Entrada.** El arco celeste del Cementerio de los Faroles abre la antesala (sin grupo o en grupo, como el portal de la
plaza) y de ahí se baja a un vestíbulo con la primera fogata.

**Las piezas.**
- **Pasillo:** largo (3 a 4 pantallas), la cámara avanza contigo. Lleva de 3 a 5 grupos de enemigos que esperan
  quietos. Un grupo despierta cuando alguien entra en su vista (unos 150 px), cuando le pegan o cuando despierta el
  grupo vecino. La puerta del fondo se abre cuando no queda ningún grupo vivo (así se pelea de verdad y el tiempo
  mide la pelea).
- **Sala de pelea:** como las de hoy: se cierran las rejas y llegan oleadas.
- **Pasillo del interruptor** (tramo 2): además de limpiarlo, la reja del fondo se abre golpeando un interruptor
  que está al otro lado de las bolas de energía que ruedan.
- **Puentes y géiseres** (tramo 3): sala de pelea sobre la lava, con pasos angostos y géiseres que avisan antes de
  saltar.
- **Sala de pruebas:** sala de pelea con todas las trampas del tramo encendidas a la vez.
- **Sala de semijefe:** se cierra al entrar y se abre al botarlo.
- **Sala escondida:** cuelga de un pasillo y tiene un cofre. Cómo se entra en cada tramo:
  - tramo 1: la pared rajada se rompe a golpes;
  - tramo 2: un teletransporte del pasillo te lleva y otro te trae de vuelta;
  - tramo 3: hay que cruzar un puente que se va cayendo detrás de ti; si caes a la lava te hace daño y vuelves al
    comienzo del puente.
- **Fogata:** se enciende al pasar. Llena la vida, guarda la partida en ese punto y cuenta el tramo como hecho.
  Junto a las fogatas 2 y 3 (al empezar los tramos 2 y 3) está el cofre de siempre del descenso: dos armas y una
  bendición. Así se siguen encontrando armas en la partida.

**Cámara.** En todas las piezas el zoom es el de siempre: no cambia porque una pieza sea más grande. La cámara
sigue a la persona y se detiene en los bordes de la pieza.

**Variedad.** Cada tipo de pieza tiene 2 o 3 versiones hechas a mano; la semilla de la partida elige cuál va y si va
al derecho o en espejo, y de qué pasillo cuelga la sala escondida. El orden del tramo no cambia.

## Enemigos
Todos a su tamaño original, sacados de las hojas de `sprites-prototipo/` (ver `DUNGEONS.md`).

| Tramo | Enemigos |
|---|---|
| 1 | linterna viva, cristal de hielo, bola de concha (los de la Guarida de hoy) y escarabajo lunar |
| 2 | turista zanahoria, escarabajo lunar, espíritu de fuego |
| 3 | espíritu de fuego (naranja y celeste), escarabajo lunar, turista zanahoria |

Lo nuevo de cada uno:
- **Escarabajo lunar** (cuerpo a cuerpo): corre como bicho, se entierra y sale a tu lado (el suelo avisa antes); de pie con dos hoces
  prepara, corta girando y embiste.
- **Turista zanahoria** (de lejos): levanta la cámara y suelta un flash que te deja quieto un momento si lo miras de
  frente; lanza cosas en arco; con el catalejo dispara lejos en línea (con aviso de línea).
- **Espíritu de fuego** (cambia de forma): encendido dispara bolas de fuego (naranja) o de llama fría (celeste);
  al bajarle la vida se apaga en una forma oscura que rueda y embiste; si no lo rematas en unos segundos, se vuelve
  a encender.
- **La Flor** (semijefe del tramo 1): puños que salen del suelo donde pisas (con aviso en el suelo); se cierra en
  capullo para cubrirse y en ese rato no le entra daño. Suelta un **Pétalo vivo**.
- **Gólem de magma** (semijefe del tramo 3): se agacha, carga y embiste; ataque de garras que giran. Suelta un
  **Núcleo de magma**.

## El Coloso
- **Tamaño:** se dibuja a su tamaño original (410×315 armado), sin escalar. Es más grande que lo que se ve en el
  teléfono, así que **va empotrado en la pared del fondo**: su cuerpo es el muro de la sala y **sus manos bajan a la
  arena** a pelear. La arena es más ancha y alta que una pantalla; la cámara sigue a la gente y **sube a la cabeza**
  en los momentos grandes (la entrada, cada cambio de fase y cuando se agacha).
- **Piezas:** cabeza, columna (una vértebra al rojo), hombros, torso con boca o portal, base de roca y las manos
  sueltas (puño, palma, dedo que apunta, garra). Se anima moviendo las piezas por separado.
- **Ataques:**
  - puño que cae y aplasta, con su sombra en el suelo como aviso;
  - palma que barre una fila entera de lado a lado;
  - dedo que apunta y dispara balas o un rayo en línea, con aviso de línea;
  - la boca escupe balas en abanico o 2 o 3 enemigos del recorrido, una vez por fase;
  - la vértebra roja se enciende antes del ataque grande de cada fase.
- **Punto débil:** a cada mano se le puede bajar la vida; una mano sin vida queda aturdida en el suelo unos
  segundos, el Coloso se agacha y su ojo queda al alcance: ahí entra el daño grande. Después la mano se recupera.
- **Fases:** cuatro, por los orbes de su hoja: **fuego, roca, rayo y viento** (cambian a los 75, 50 y 25 % de vida).
  Cada fase cambia el color y el tipo de sus balas y suma un ataque propio.
- Usa la presentación de jefe que ya existe (nombre y barra de vida), con el nombre «El Coloso».
- Sus golpes quitan vida y empujan, pero nunca aplastan ni deforman al personaje.
- Al botarlo, como hoy con el jefe de una etapa, eliges qué arma de la partida te llevas a la plaza.

## Caídas
- **Sin grupo:** si se te acaban los corazones vuelves a la última fogata con la vida llena, con tus armas y tus
  bendiciones. Los enemigos que mataste siguen muertos; los grupos que estaban despiertos vuelven a su lugar y se
  curan; un semijefe o el Coloso vuelve a tener toda su vida. Cuenta como una caída.
- **En grupo:** si caes, te revive un compañero como hoy. Si caen todos a la vez, el grupo entero vuelve a la última
  fogata. Eso cuenta como una caída para el grupo.
- **Límite:** se permiten 3 caídas. **A la cuarta se acaba la vuelta**: te pagan los tramos que alcanzaste (como
  morir hoy) y no hay cofre grande.
- **Lo que se ve:** junto a los corazones hay tres brasas chicas; cada caída apaga una. No hay reloj en pantalla:
  el tiempo aparece al final, con la nota.
- **Si se corta o cierras la app** (sin grupo): al volver por el arco puedes seguir desde la última fogata, con lo que
  tenías al llegar a ella. En grupo no se retoma (como hoy).

## La nota
Se calcula al botar al Coloso, con el tiempo jugado que mide el servidor (desde el vestíbulo hasta el Coloso, sin
contar el tiempo sin conexión) y las caídas.

| Nota | Caídas | Tiempo | Tiradas en el cofre grande | Cristales seguros |
|---|---|---|---|---|
| S | 0 | menos de 12:00 | 4 | 5 |
| A | hasta 1 | menos de 16:00 | 3 | 4 |
| B | hasta 2 | menos de 25:00 | 2 | 3 |
| C | lo demás | — | 1 | 2 |

En grupo, todos tienen la nota del grupo.

Las caídas las cuenta el teléfono (el servidor no ve la pelea). Alguien podría mentir; se acepta, como en el resto
del calabozo: es un juego entre compañeros de oficina.

## Premios
- **Por el camino:** monedas y XP en los pasillos (como hoy, dentro del tope de monedas del día; una vuelta completa
  cuenta como un tramo de los 5 del día).
- **Semijefes:** la Flor suelta 1 Pétalo vivo y el Gólem 1 Núcleo de magma, en cada vuelta. Solo salen aquí.
- **Cofres escondidos:** 1 material de la Guarida (Pétalo o Núcleo), unas monedas y una bendición para esa vuelta
  (elegir 1 de 3, como en los altares).
- **Cofre grande (una vez al día por persona, en la primera vuelta ganada del día):**
  - tantas tiradas como diga la nota; cada tirada tiene un 12 % de traer **una pieza del set del Coloso** y, si no,
    un premio menor (2 materiales de la Guarida, 2 cristales o 30 monedas, por partes iguales);
  - la pieza sale primero entre las que todavía no tienes;
  - la rareza de la pieza depende de la nota:

    | Nota | Azul | Morado | Naranja |
    |---|---|---|---|
    | S | 30 % | 50 % | 20 % |
    | A | 50 % | 42 % | 8 % |
    | B | 75 % | 25 % | — |
    | C | 100 % | — | — |

  - **seguro:** después de 10 cofres grandes sin pieza, el siguiente trae una sí o sí;
  - siempre trae los **cristales seguros** de la nota;
  - si ya abriste el de hoy, en la pantalla final no aparece.
- **La primera vez que botas al Coloso:** un **trofeo** para tu casa (mueble de decoración que no se vende) y el
  título **«Vencedor del Coloso»**.
- **En cada vuelta ganada:** un **1 %** de que salga la **mascota rara**, el espiritito de fuego (mientras no la
  tengas), y la marca para el **récord de la semana**. En grupo, cada integrante tira lo suyo: su cofre grande, su
  1 % y sus materiales.
- **El arte del trofeo y de la mascota rara es nuestro:** viven fuera de la dungeon, donde no va arte de otros
  juegos. El trofeo es la cabeza del Coloso hecha por nosotros en Blender sobre una placa de madera, como los demás
  muebles de la casa; el espiritito se dibuja en pixel, del tamaño de las otras mascotas.

### El set del Coloso
- Tres piezas: **Martillo del Coloso** (arma, familia martillo), **Anillo del Coloso** y **Capa del Coloso**.
- Cada pieza existe en tres rarezas: azul (calidad 3), morado (4) y naranja (5). Las estadísticas van hacia fuerza,
  defensa y vida.
- **Bono:** 2 piezas, +4 defensa y +4 vida; 3 piezas, +5 fuerza y el especial **Puño del Coloso**: cada 6 golpes
  que aciertas, cae un puño de piedra sobre el enemigo, le pega fuerte y lo aturde.
- Como dentro de las dungeons no cuenta lo de la plaza, **el set sirve en la plaza y en las Tierras**.
- Las piezas del set y los materiales de la Guarida no se pueden pasar a otra persona.
- **Íconos nuestros:** los íconos de martillo, anillo y capa que ya existen, repintados en dorado y azul acero. No
  se usa arte prestado para el set.

### La forja con los materiales
En el herrero, junto a la forja de siempre:

| Acción | Pétalo vivo | Núcleo de magma | Monedas |
|---|---|---|---|
| Fabricar una pieza azul que te falta | 5 | 5 | 300 |
| Templar una pieza de azul a morado | 8 | 8 | 600 |
| Templar una pieza de morado a naranja | 15 | 15 | 1500 |

Templar conserva la forja (+n) del martillo y la proporción de sus estadísticas dentro del rango nuevo.

### La mascota rara
- El **espiritito de fuego**: no está en la ventana de adopción; solo sale de la Guarida.
- Hoy cada persona tiene una sola mascota. Cambia a: **puedes tener varias; una te sigue y las demás te esperan en tu
  casa**. En la casa, tocas a una mascota y pasa a ser la que te sigue (la otra se queda en casa).
- Llega con el nombre de su especie.

### El título
- «Vencedor del Coloso» se gana la primera vez y aparece solo, en letras doradas chicas, debajo del nombre en la
  plaza, las Tierras y la antesala. Hay que cuidar que los nombres no se encimen (ya hay una regla para eso).

### El récord de la semana
- Una tabla nueva de la Guarida: los 5 mejores de la semana, por nota (S > A > B > C) y, a igual nota, por tiempo.
- En grupo, cada integrante entra con la nota y el tiempo del grupo.
- Un cartel junto al arco de la Guarida. Un primer lugar nuevo se anuncia en toda la plaza, como los récords de hoy.

## Los portales del mundo abierto
- En las Tierras solo queda abierto el **arco de la Guarida**. Los otros cinco (Catedral, Infierno, Fortaleza,
  Cripta y Grieta) quedan **sellados**: el arco se ve apagado, sin brillo ni remolino, y no tiene botón. En el mapa
  y el minimapa se marcan en gris.
- El **portal del bosque de la plaza no cambia**: sigue abriendo la antesala y el descenso desde la Cripta.
- Consecuencia: ya no se puede empezar el descenso directo en la Catedral, la Fortaleza o el Infierno desde las
  Tierras.
- El cambio se publica **junto con la Guarida**, para que las Tierras nunca queden sin ninguna entrada.

## Orden de construcción
Cada paso termina con algo que se le muestra al usuario (fotos del teléfono) antes de seguir.
1. **Motor:** piezas de distinto tamaño, cámara con el zoom de siempre, grupos dormidos, fogatas, caídas y el tramo 1
   completo con la Flor.
2. **Tramo 2:** el Taller, sus trampas, el interruptor, el teletransporte y los enemigos nuevos.
3. **Tramo 3:** las Fraguas, la lava, los puentes, los géiseres y el Gólem.
4. **El Coloso.**
5. **Premios:** nota y pantalla final, cofre grande, materiales, set y forja, trofeo, título, mascota rara y récord.
   Cada pantalla nueva se muestra sola.
6. **Portales y entrada:** arcos sellados, antesala en el arco de la Guarida, revisión final y publicar cuando el
   usuario lo pida.

## Lo que queda a quien lo construye
- Sugerencia para el servidor: los tres tramos y el jefe pueden seguir siendo los 4 pisos de la etapa `guarida`
  (cada fogata hace de portal de un piso y el piso 4 es la última fogata con el Coloso). Así sirven sin cambios grandes la
  partida guardada, el pago por tramo, los tiempos mínimos y el arma que te llevas.
- La partida guardada de la Guarida tiene que ir en su propio lugar del perfil: hoy hay uno solo para el descenso
  (`calRun`) y empezar la Guarida no puede borrar un descenso guardado, ni al revés.
- El grupo hoy siempre baja a la Cripta: hay que decirle a qué dungeon baja, y la antesala tiene que separar los
  grupos del portal de la plaza de los de la Guarida.
- La medida exacta de cada pieza, cuántos grupos y de qué enemigos, y las versiones de cada pieza.
- La vida y el daño de cada enemigo, de los semijefes y del Coloso (partiendo de la escala de la Guarida de hoy:
  vida ×3,85 en el tramo 1 y subiendo por tramo), probados con el jugador automático para que una vuelta limpia dure
  unos 15 minutos.
- Los tiempos mínimos que revisa el servidor para cada pieza.
- Cómo viajan por la red del grupo los grupos dormidos y las piezas largas.
- Los recortes exactos de cada hoja, los sonidos y la música (se puede usar la de la Guarida de hoy y la de jefe).
- Cómo se guarda en el perfil la partida con sus caídas, las mascotas, el título, el seguro del set y el cofre del
  día.
- Pruebas: reglas puras con pruebas automáticas (nota, tiradas, cofre grande, seguro, forja, caídas, récord, arcos
  sellados, piezas por semilla) y revisión en el navegador con fotos a tamaño de teléfono.

## Decisiones que tomé yo (para revisar)
- Los pasillos no dejan pasar hasta limpiarlos.
- Una caída en grupo es cuando caen todos; las caídas sueltas que revive un compañero no cuentan.
- Los números de la nota, las tiradas, la probabilidad de pieza (12 %), las rarezas, el seguro, los cristales y los
  costos de la forja son puntos de partida; se ajustan probando.
- El set del Coloso: martillo, anillo y capa; el bono y el Puño del Coloso; íconos repintados nuestros.
- Las mascotas que no te siguen esperan en tu casa, y ahí se cambian.
- El título va debajo del nombre, solo, sin opción de esconderlo.
- El cartel del récord va junto al arco de la Guarida.
- Los arcos cerrados se ven sellados, no desaparecen.
- Retomar desde la última fogata si se corta, solo jugando sin grupo.
- El trofeo y el espiritito con arte nuestro (y no recortados de las hojas).
- El cofre de dos armas y una bendición junto a las fogatas 2 y 3.
- Cómo se entra a cada sala escondida.
- En grupo, cada integrante tira su propio cofre grande, su 1 % y sus materiales.
- Se acepta que las caídas las cuente el teléfono.
- Tres brasas junto a los corazones muestran las caídas que quedan; no hay reloj en pantalla.
- Las piezas del set y los materiales de la Guarida no se pasan a otra persona.
- «Los otros portales» son los cinco arcos de las Tierras; el portal del bosque de la plaza no se toca.
