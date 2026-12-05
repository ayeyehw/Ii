# La casa nueva de La Plaza: diseño (primera versión para tus compañeros)

Fecha: 2026-12-05 · Estado: aprobado por Alejandro ("Apruebo el diseño", 2026-12-05), con la mochila, la tienda aparte, los básicos y las cosas vivas. Construida en la rama `claude/elegant-rubin-end63x` (tareas 1 a 10 del plan `2026-12-05-casa-nueva.md`, 2026-12-05): pruebas, lint de lo nuevo y build en verde; falta publicar.

## Intención

Alejandro eligió que la primera versión del hogar que vean sus compañeros sea **la casa nueva**: la pieza 3D en pixel con cámara de frente (la demo "Casa HD demo", versión 7), con la interfaz pixel tipo Nintendo y la bienvenida del Maestro Tito. Reemplaza a la casa isométrica de la fase 1, que ya está en la app pero no se ha anunciado. Así nadie conoce una casa y después se encuentra con otra.

Guía de siempre: **Animal Crossing** para la sensación (el "!", el globo con el nombre, el balbuceo, la casa que es tuya y crece contigo) y **Pokopia** para la casa (un maestro que te acompaña y una casa que tú armas y amueblas). Nada copiado de su aspecto.

Por dentro, la casa sigue siendo la de la fase 1 (`2026-12-03-hogar-design.md`): mismo servidor, mismos datos, mismas reglas. Cambia cómo se ve, cómo se toca y cómo te recibe.

## Objetivos

1. `casa.html` muestra la casa como la demo aprobada: pieza 3D pixelada, personajes en pixel con el filtro pastel, cámara de frente que te sigue, sombra de contacto, brillo y desenfoque de maqueta, con calidad automática para teléfonos.
2. Lo que se ve sale del servidor: la casa de 10 × 10 casillas, los muebles colocados (casilla y vista), la pared y el suelo aplicados, y la gente que está adentro.
3. Todo lo de la fase 1 sigue funcionando: caminar, sentarse, prender lámparas, hablar y hacer gestos, ver visitas en vivo, corazones, abrir y cerrar la casa, pedir que alguien salga, lista de casas, tienda y decorar.
4. La interfaz pixel de la demo para todo: botones tipo app, bandejas crema con cinta, globo de diálogo y botón de acción redondo, con la letra pixel de la plaza.
5. Bienvenida del Maestro Tito la primera vez que cada persona entra a su casa, una sola vez aunque cambie de teléfono.
6. Los 14 muebles del catálogo en 3D (ya hechos en la demo), cada uno dentro de su huella en las cuatro vistas y revisado contra el personaje (choques y tamaños). Los muebles nuevos se modelan en Blender, de a pocos y con el visto bueno de Alejandro antes de hacer más; el primero es la cama de campamento.
7. Paredes y suelos en el estilo nuevo: Hojas, Baldosa y Neón (pared y suelo). Los otros 6 diseños salen de la tienda por ahora.
8. El modo demo con bots (`casa.html?demo`) sigue funcionando sin servidor.
9. **La casa empieza vacía.** El único regalo es una cama de campamento de piso, al medio de la pieza (Alejandro: "que la casa esté vacía de items de bienvenida, regalo en la mitad del lugar solamente una cama de campamento").
10. **Decorar sin recargar.** Cambiar la pared, el piso o un mueble se ve al tiro y con animación, nunca con la pieza recargándose: el papel nuevo baja por los muros, las baldosas aparecen en anillos desde donde estás y el mueble cae con polvo y rebota ("jiggle") al ponerlo.
11. **Música y sonidos.** Una música chill propia de la casa y sonidos al tocar la interfaz y al decorar.

## Fuera de alcance

Ampliar la casa (Tito solo la nombra como algo de más adelante), mascota, acostarse, radio, clima, buzón, venta e intercambio de muebles y otros cuartos.

También llegan después (respuestas de Alejandro):
- los muebles de muestra de la demo (cama, sofá, estante, velador, escritorio, silla, cómoda, mesa de centro, puf, plantas y lámpara de pie), como una colección nueva;
- las 6 paredes y suelos que todavía no existen en el estilo nuevo (rayas gato, cuadritos, tablas, pasto, paja y ajedrez).

## Lo que no puede pasar

- **Duplicar o perder muebles o monedas.** El navegador muestra y pide; el servidor decide, igual que en la fase 1.
- **Datos personales a la vista.** El navegador sigue sin recibir correos ni ids de dueño; solo nombres de pila. El chat no se guarda.
- **Que se vea hecho por IA.** Todo dibujado en pixel con la paleta de la demo; nada de íconos del sistema ni emojis.
- **Instrucciones tontas.** Tito cuenta por qué la casa es tuya y qué puedes hacer; nunca "presiona tal botón". No hay botón de ayuda.
- **Pantalla en blanco.** Si el teléfono no puede mostrar 3D, aparece un aviso en pixel con el camino de vuelta a la plaza.
- **Romper la plaza.** En las casas siguen sin correr las reglas de la plaza (combate, objetos en el suelo, eventos).

## Restricciones

- **Servidor:** el de la fase 1 (sala `PlazaRoom` con SQLite, `lib/plaza-casas.mjs`, `lib/casa-core.mjs`). Solo cambian la puerta, la marca de bienvenida y las paredes y suelos del catálogo.
- **three.js r170** copiado dentro de la app (licencia MIT, con su aviso), sin depender de un CDN; solo los complementos que se usan.
- **Letra:** Pixelify Sans desde `public/jornada/plaza/pixelify.woff2`, sin Google Fonts.
- **Escala de la demo:** casilla de 0,64 m; personaje de 24 px que mide 0,88 m.
- **Regla de muebles:** cada mueble se revisa contra el personaje apenas se hace (choques y tamaños), y una prueba lo vigila en las cuatro vistas. La prueba corre en Node, así que la forma de cada mueble se arma sin depender del lienzo del navegador.
- **Pruebas:** `node --test` para todo lo que no dibuja (primero la prueba que falla); capturas con Playwright en PC (1280 × 720) y teléfono (915 × 412) para lo que se ve.
- **Sonido:** sin voz. Globo, balbuceo y sonidos de decorar hechos con Web Audio (sin archivos), apagados con el interruptor de efectos de la plaza (`pz-sfx`). La música es un archivo en bucle (`.ogg` con respaldo `.mp3`, unos 1,2 a 1,5 MB) y se apaga con el de música (`pz-music`).
- **Sin tirones al decorar:** todo lo nuevo (mueble, papel, piso) se compila antes de aparecer, con las luces como quedarán. Las lámparas no agregan luces a la escena: hay un grupo fijo de 4 luces puntuales que se reparten entre las lámparas prendidas más cercanas a la cámara, así poner o prender una lámpara no obliga a recompilar todo.
- **Muebles de Blender:** cada modelo nuevo tiene su script de Blender (Python, `bpy`) en el repo y sale como GLB con texturas pixel (filtro NEAREST), en `public/jornada/casa/modelos/`. Pasa por la misma regla de muebles que los demás. La app no necesita Blender para correr: solo para rehacer un modelo.
- **El código de la demo es desechable:** se rehace en limpio, pero tiene que verse igual que la demo aprobada.

## Enfoques considerados

- **A. Casa nueva completa (elegido por Alejandro).** La casa de la app pasa a ser la de la demo, sobre el mismo servidor. Hay que rehacer en 3D el dibujo, los toques, decorar y la tienda, y armar la interfaz nueva. Es lo más grande, pero tus compañeros conocen la casa definitiva desde el primer día.
- B. Casa actual + interfaz nueva + Tito. Salía mucho antes, pero después venía un cambio grande de casa y parte de la interfaz se hacía dos veces.
- C. Casa nueva solo para mirar, decorando en la casa vieja. Descartado: mezcla dos estilos.

## Cómo funciona

### La pieza
- 10 × 10 casillas de 0,64 m (6,4 m por lado). Muros atrás y a los lados; el frente queda abierto hacia la cámara, como en la demo.
- **Coordenadas:** las del servidor (16 unidades por casilla, `x = i·16`) desde la esquina del fondo a la izquierda; en 3D, +i es +x y +j es +z (hacia la cámara). Una unidad mide 4 cm.
- **La puerta pasa al frente, al medio:** dos casillas, (4, 9) y (5, 9). Ahí se entra y se sale, y ahí no va ningún mueble (alfombras sí). Hoy la puerta es `[0, 6]` y `cleanCasa` se la pone a todas las casas, así que cambia sola en todas. Si un mueble ya colocado tapa la puerta nueva, al cargar la casa se corre a la casilla libre más cercana donde quepa, con la misma vista (si no cabe en ninguna, vuelve a la mochila).
- **Cámara:** la de la demo. Va de frente, inclinada 40°, te sigue en profundidad y no deja ver por sobre el muro del fondo ni el vacío de adelante.
- **Pared y suelo:** los aplicados (lugar `pared` y `piso`) eligen el diseño; sin nada aplicado, Clásica y Madera.
- **Noche según la hora de Chile** (de 20:00 a 7:00): la misma pieza con la luz de noche de la demo. Se decide al entrar a la casa. No hay botón Día/Noche (Alejandro: "saca el botón de noche"). Las lámparas siguen como las dejó la gente.

### Paredes y suelos de la tienda
- Quedan cuatro: **Papel de hojas** (`pared_hojas`, el diseño Hojas), **Baldosa crema** (`piso_baldosa`, el diseño Baldosa) y dos plantillas nuevas, **Papel neón** (`pared_neon`) y **Piso neón** (`piso_neon`), a 30 monedas como las demás.
- `pared_gato`, `pared_cuadros`, `pared_tablas`, `piso_pasto`, `piso_paja` y `piso_ajedrez` dejan de salir en la tienda del día. A quien ya tenga uno, el servidor le devuelve su precio en monedas y lo saca del libro, una sola vez (si estaba aplicado, la casa vuelve a Clásica o Madera). Cuando tengan su versión nueva, vuelven a la tienda.
- Con dos paredes y dos suelos, la tienda del día muestra los cuatro todos los días.

### La casa nueva: vacía, con una cama de campamento
- Al crear una casa ya no se coloca el kit de bienvenida (`KIT` en `lib/plaza-casas.mjs`: sofá, alfombra y lámpara gato). Queda solo la **cama de campamento**: plantilla nueva `cama_campamento`, huella 1 × 2, colección "Regalo", sin precio y fuera de la tienda. Va al medio de la pieza, esquina (4, 4), cabecera hacia el fondo (vista 1).
- Es un mueble como los demás: se mueve, se gira, se guarda en la mochila y uno se sienta en ella (sobre el saco, a 13,5 cm del piso).
- El modelo es el de Blender de la demo: colchoneta verde, saco de dormir naranjo acolchado con la punta doblada (forro a cuadros) y almohada. 1,10 × 0,56 m.
- Las casas que ya existen (de la fase 1, sin anunciar) quedan como están; si no tienen la cama, la reciben en la mochila una vez.
- Los básicos (mesa, silla, repisa, baúl, lámpara de mesa, tazón, planta chica, alfombra trenzada y cuadro) llegan a la mochila, uno de cada uno, sin precio y fuera de la tienda; las casas viejas los reciben una vez. La pieza queda vacía: lo demás lo eliges tú.

### Muebles
- Cada plantilla del catálogo con huella (`casa.fp`) tiene su modelo 3D (los 14 de la demo, rehechos en limpio, y los nuevos de Blender). Va en su esquina (i, j), centrado en su huella, y ocupa exactamente `fpOf(tpl, dir)`.
- **Vistas:** la vista `d` mira hacia `seatFacing(d)`. El modelo se hace mirando a +z (la vista 1, la del kit) y se gira (1 − d) · 90° en torno al eje vertical.
- Las alfombras van en el piso: se pisan y aceptan un mueble encima. Las lámparas prenden luz y brillo según `on`. Los asientos están donde el servidor deja sentarse.
- El sofá gato ronronea cuando alguien se sienta (un ronroneo suave cada dos respiraciones y un corazón que sube), como promete su texto. Tocarlo también lo hace ronronear.
- El tazón humea: una voluta pixel cada medio segundo, que sube y se desvanece.
- **Básicos** (los que trae la casa, modelados en Blender): cama de campamento, mesa, silla, repisa, baúl, lámpara de mesa, tazón, planta chica, alfombra trenzada y cuadro. La repisa y el baúl tienen superficie (un hoyo); la planta chica va encima o en el piso; la silla tiene asiento.
- **Cosas en la pared:** el cuadro se cuelga en los tres muros (izquierdo, fondo y derecho), una casilla por lugar, sin tapar la ventana. Se mueve recorriendo los muros en orden y queda pegado de espalda al muro.

### Personas
Cada persona es su personaje de la plaza (`atlas.png`, con el filtro pastel). Camina entre las posiciones que manda el servidor, se sienta, hace gestos y habla con globos pixel sobre la cabeza, con su nombre de pila. Quien entra aparece afuera, frente a la puerta, y camina hacia adentro.

### Pantalla
```
dueño:  [Decorar] [Tienda] [Casas]      (decorando: [Volver] [Mochila] [Tienda])   ( Casa de Ale · ♥ 12 )   [Puerta abierta]
visita: [Catálogo] [Casas]             ( Casa de Vale · ♥ 7 )   [Dar corazón]

                      la pieza 3D, contigo al centro

        [ escribe aquí...            ] [Gestos]                  (Acción)  ← solo táctil
```
- **Salir:** caminando por la puerta (la acción "Salir" en la puerta, como en la demo) vuelves a la plaza. La lista de casas también tiene "Volver a la plaza".
- **Tocar la pieza:** en el piso, caminas hasta ahí; en un asiento, vas y te sientas; en una lámpara, se prende o se apaga (como en la fase 1).
- **Tocar a una persona:** tarjeta con su nombre; en tu casa, "Pedir que salga".
- **Botón de acción** (o E en PC): sentarse, pararse, prender o apagar la lámpara de al lado, salir.

### Decorar (solo en tu casa)
Nada se recarga: cada cambio se ve en la pieza al tiro, con su animación, y las visitas lo ven igual (en vivo, como en la fase 1).
- **Modo decorar:** el botón **Decorar** saca a tu personaje de la pantalla (se encoge con un destello) y la cámara se aleja hasta ver la pieza entera. Mientras decoras no caminas. **Volver** lo trae de vuelta con un saltito donde estaba (o en la casilla libre más cercana si ahí quedó un mueble), y la cámara vuelve a seguirlo. Esc también vuelve. No se puede volver con un mueble en la mano.
- **Mochila como panel, no como lugar aparte:** en modo decorar, el botón **Mochila** abre la bandeja sobre la pieza, con tres pestañas: **Muebles**, **Pared** y **Piso**. En Muebles, un selector por tipo: **Grandes**, **Pequeños**, **Alfombras** y **Cuadros**. Se recuerdan la pestaña y el tipo.
- **Inventario:** en la mochila solo aparece lo que tienes y no está puesto. Al poner un mueble en la pieza sale; al guardarlo vuelve, junto con lo que tenía encima. Si tienes más de uno sale **×2**; lo recién comprado lleva un brillo dorado hasta que lo tomas, y va primero. Si un tipo queda vacío se ve una ranura vacía, sin texto.
- **Tienda aparte:** las colecciones (**Gatos**, **Musgo**, **Gallina**) no van en la mochila sino en la **Tienda** (ver abajo). En la versión final los gatos y las demás colecciones quedan para el catálogo.
- **En el teléfono acostado** la mochila y la tienda bajan al borde de abajo y la rejilla es una sola fila que se desliza, para que la pieza quede a la vista.
- **Íconos:** cada mueble tiene su ícono sacado de su propio modelo 3D (foto en tres cuartos con luz de estudio suave), pasado a pixel con contorno ciruela de dos tonos, como los de la tienda. Ranura de 34 px con una sombrita.
- **Poner:** eliges un mueble, la bandeja se cierra y el mueble aparece con un saltito sobre una casilla libre cerca del medio de la pieza. En el piso se pinta su huella con un marco pixel: verde si cabe, rojo si no. Arriba al medio va su nombre y a la derecha, en columna, **Girar**, **Listo**, **Guardar** (si venía de la pieza) y **Cancelar** (en el teléfono, una barra abajo tapaba un tercio de la pieza).
  - Lo llevas arrastrando (dedo o mouse) o con las flechas. **Girar** cambia la vista con un pulso; **Listo** lo deja caer: golpe, polvo y rebote. Si no cabe, se sacude, suena "no" y Listo tiembla. **Cancelar** lo saca (si venía de la pieza, vuelve a su lugar). Al dejarlo, el catálogo se vuelve a abrir.
- **Cosas encima:** las mesas (la mesa básica, la mesita huella, la mesa de tronco y la de granero) tienen **superficie**: un hoyo por casilla de su huella. Lo pequeño (lámpara de mesa, tazón) va encima de una mesa o en el piso. Encima de la mesa se marca el hoyo con un marco del tamaño de la cubierta. Al tomar algo pequeño, aparece primero en el hoyo libre más cercano. Si levantas, giras o mueves la mesa, lo de encima se va con ella; si la guardas, lo de encima también vuelve a la mochila. Al dejarlo encima de una mesa suelta destellos en vez de polvo.
- **Choques:** lo pequeño en el piso no bloquea su casilla entera: el personaje choca con su caja real (un tazón en el piso no es una pared de 64 cm).
- **Mover o guardar:** en modo decorar, tocas un mueble de la pieza y se levanta (con lo que tenga encima). Fuera del modo decorar, tocar el piso es caminar.
- **En PC:** flechas o WASD mueven, R o Q giran (también el clic derecho), Enter, Espacio, E o F lo dejan (también el clic), Esc cancela y G o Supr guardan.
- **Pared:** tocar un diseño lo aplica al tiro (`pintar`; el que estaba vuelve a la mochila). El papel nuevo baja por los tres muros en 0,95 s, con chispas en el borde, y cierra con dos campanitas.
- **Piso:** igual, pero el piso nuevo aparece en anillos de baldosas desde el medio de la pieza, uno cada 0,07 s, con una nota por anillo.
- **Se guarda:** cada cambio (mueble puesto, movido, guardado, pared o piso) se guarda: en la app, en el servidor (`casa.items` con su `sobre` y su hoyo); en la demo, en el navegador. Al volver a entrar la casa está igual, con lo de encima en su lugar.

### Luz
- Suave y tibia, como charcos de luz redondos: nada se quema a blanco. De noche, las lámparas dan un charco amplio que cae despacio (no un foco), y lo que brilla (pantallas, hongos) brilla poco. El brillo general (bloom) es bajo. De día, el sol por la ventana no lava el piso ni el personaje.
- La luna por la ventana deja una mancha azulada suave, no blanca.

### Cámara
- Sigue al personaje de frente. Si te acercas a un costado del fondo (donde la pieza ya no cabe a lo ancho), se corre hacia ti para que no te salgas de la pantalla.

### Tienda (el catálogo del día)
- Es un panel sobre la pieza, con el mismo estilo de la mochila (no un lugar aparte al que se camina), y se abre con el botón **Tienda** dentro y fuera del modo decorar. Arriba, la lengüeta "Tienda" y tus monedas en una lengüeta crema. Debajo, el selector de colecciones y las ranuras con su ícono; a la derecha, la ficha del elegido: ícono grande, nombre, precio y **Comprar**, y "Tienes N" si ya tienes.
- **Comprar** lo manda a tu mochila (`comprar`) con su brillo de nuevo: suenan monedas, el número baja contando y saltan la bolsa y el botón Mochila. Si no alcanza, Comprar queda apagado, tiembla y suena "no".
- En la app, lo del día (6 muebles, 2 paredes y 2 suelos, como en la fase 1) y las monedas de la jornada. En la demo, las colecciones enteras y 500 monedas de prueba (se guardan en el navegador; `?nuevo=1` las repone).

### Lista de casas
Tarjeta crema con la cinta "Casas": la tuya primero y luego las abiertas, con el nombre de pila, cuánta gente hay y sus corazones. Tocar una te lleva (`casa {id}`).

### Bienvenida del Maestro Tito
- **Cuándo:** entras a tu propia casa y todavía no la has visto. En casas ajenas, nunca.
- **Una vez por persona:** la casa guarda la marca `bienvenida: true`. El navegador manda `{t: 'bienvenida'}` cuando termina la charla, y el servidor la acepta solo de la dueña o el dueño, dentro de su casa. `hello` le manda la marca solo a su dueña o dueño. Si cierras la app a mitad de la charla, la ves de nuevo. En el modo demo se recuerda en el navegador.
- **Cómo es** (la demo aprobada): entras dos pasos desde la puerta, a la fila 7 (o a la casilla libre más cercana). Tito está a tu lado: a la derecha si esa casilla está libre, si no a la izquierda, o en la libre más cercana. Te ve, salta y le sale un "!". Si el navegador todavía no deja sonar, espera con el "!" hasta tu primer toque. Habla con globo y balbuceo letra a letra, y una pregunta deja saltarse la explicación. Al final se va por la puerta y aparece la interfaz. Mientras habla no te mueves ni se abren menús. Tito es solo tuyo: las visitas no lo ven.
- **Guion:** el aprobado, con dos ajustes:
  - la cama se nombra: "Por ahora está vacía, pero te dejé una cama de campamento para que descanses. Lo demás lo eliges tú.";
  - la ampliación pasa a futuro: "Más adelante, cuando la casa te quede chica, la ampliamos. Eso sí, ¡no va a ser gratis! Je, je."
- **Arte:** la tira de Tito de la demo (`tito.png`, 11 cuadros de 24 px: quieto 0–3, camina 4–7, martillo 8–9, festejo 10).

### Sonido
Sin voz.
- **Efectos** (Web Audio, sin archivos): el globo (abrir, pasar página, opciones, cerrar), el balbuceo por letra con la voz de Tito, una burbujita al tocar los botones, el ronroneo del sofá gato y los de decorar: tomar un mueble (sube), ponerlo (golpe de madera y polvo; las alfombras caen blandas), girar (un swish), guardar (se encoge al bolsillo), no cabe (dos notas que bajan, nada de chicharra), papel nuevo (un "shhh" que baja y dos campanitas) y baldosas (una nota de escala pentatónica por anillo y las mismas campanitas al final). Picos entre −10 y −18 dBFS, bajo el balbuceo (cerca de −9). Quedan apagados si apagaste los efectos en la plaza.
- **Música:** un tema chill propio de la casa, hecho para ella (78 bpm, bucle de 98 s: piano eléctrico, marimba, bajo, escobillas y campanita, sin voz). Arranca con el primer toque, sube despacio hasta 0,4, se pausa cuando la app queda escondida y se apaga con el interruptor de música de la plaza. Pasa por una ganancia de Web Audio porque en iPhone el volumen del `<audio>` no se puede cambiar.

### Modo demo
`casa.html?demo` funciona sin servidor, con bots que visitan, se sientan, hablan, prenden lámparas y dan corazones, como en la fase 1, ahora en la casa nueva.

### Rendimiento
- Calidad automática de la demo: si no alcanza unos 40 cuadros por segundo, primero se apaga la sombra de contacto y después baja la resolución.
- Si el teléfono no tiene 3D, aparece el aviso pixel con el botón de vuelta a la plaza. No hay casa isométrica de respaldo.

### La casa isométrica
Se reemplaza: `casa.html` pasa a ser la casa nueva y se borra el dibujo isométrico (el dibujo de `casa.js`, `casa/muebles.png` y `casa/muebles.json`). La conexión (`casa-red.js`), el estado y `casa-core` siguen.

## Decisiones tomadas por Claude (Alejandro puede corregirlas)

- La puerta va al frente, al medio, y ocupa dos casillas; la pieza sigue de 10 × 10.
- La noche va según la hora de Chile, de 20:00 a 7:00 (que no haya botón Día/Noche lo pidió Alejandro).
- La tienda es un panel sobre la pieza (no un lugar aparte), separado de la mochila, con ficha de precio. Precios de la demo: sofás 180, sillón huevo 150, mesa de granero 120, alfombras 90 a 110, lámparas 90, mesitas 70, puf 60, helecho 50.
- En la mochila los tipos son Grandes, Pequeños, Alfombras y Cuadros (las lámparas de pie y el helecho cuentan como grandes).
- Tocar una lámpara fuera del modo decorar la prende o la apaga, desde cualquier parte de la pieza (no hay que caminar hasta ella).
- Se sale caminando por la puerta; la lista de casas también lleva a la plaza.
- La bienvenida se marca en el servidor, una vez por persona.
- Dos ajustes al guion de Tito: nombra el kit y deja la ampliación para más adelante.
- El sofá gato ronronea con un sonido suave.
- No hay botón de ayuda.
- La cama de campamento es un regalo: no se vende y va en la esquina (4, 4). Las casas que ya existían la reciben en la mochila.
- El mueble nuevo aparece cerca del medio de la pieza (en modo decorar no hay personaje al que acercarlo). Mantener apretado ya no hace falta: en modo decorar, tocar un mueble lo levanta.
- En modo decorar la cámara ve la pieza entera, así que la pestaña Pared ya no mueve la cámara.
- Los hoyos de las mesas son uno por casilla de su huella (la mesa básica y la de granero tienen dos; las mesitas, uno).
- La lámpara de mesa y el tazón pueden ir en el piso también.
- Los íconos de todos los muebles se sacan de sus modelos 3D, para que todos se vean iguales de cuidados.
- Un grupo fijo de 4 luces para las lámparas.
- Los niveles de los efectos y la música a 0,4.
- Los muebles hechos en código en la demo se quedan así por ahora; lo nuevo se modela en Blender.
- three.js va dentro de la app; no hay respaldo isométrico.
- Las paredes y suelos Neón se llaman "Papel neón" y "Piso neón", y cuestan 30 monedas.

## Lo que queda a criterio del constructor

Cómo dividir los archivos del cliente nuevo, la cámara mientras se decora, las animaciones de la interfaz, cómo se muestran las paredes y los suelos en la vitrina, dónde va cada frase nueva del guion, cuántas luces reales se usan de noche y cualquier detalle del protocolo que no cambie lo de arriba.
