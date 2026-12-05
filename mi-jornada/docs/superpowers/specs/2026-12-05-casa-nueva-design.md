# La casa nueva de La Plaza: diseño (primera versión para tus compañeros)

Fecha: 2026-12-05 · Estado: aprobado por Alejandro ("Súbelo entonces")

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
6. Los 14 muebles del catálogo en 3D (ya hechos en la demo), cada uno dentro de su huella en las cuatro vistas y revisado contra el personaje (choques y tamaños).
7. Paredes y suelos en el estilo nuevo: Hojas, Baldosa y Neón (pared y suelo). Los otros 6 diseños salen de la tienda por ahora.
8. El modo demo con bots (`casa.html?demo`) sigue funcionando sin servidor.

## Fuera de alcance

Ampliar la casa (Tito solo la nombra como algo de más adelante), mascota, cosas en la pared y sobre mesas, acostarse, radio, clima, buzón, venta e intercambio de muebles y otros cuartos.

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
- **Sonido:** sin voz. Globo y balbuceo hechos con Web Audio (sin archivos). Respetan el interruptor de efectos de la plaza (`pz-sfx`).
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

### Muebles
- Cada plantilla del catálogo con huella (`casa.fp`) tiene su modelo 3D (los 14 de la demo, rehechos en limpio). Va en su esquina (i, j), centrado en su huella, y ocupa exactamente `fpOf(tpl, dir)`.
- **Vistas:** la vista `d` mira hacia `seatFacing(d)`. El modelo se hace mirando a +z (la vista 1, la del kit) y se gira (1 − d) · 90° en torno al eje vertical.
- Las alfombras van en el piso: se pisan y aceptan un mueble encima. Las lámparas prenden luz y brillo según `on`. Los asientos están donde el servidor deja sentarse.
- El sofá gato ronronea cuando alguien se sienta (una animación y un ronroneo suave), como promete su texto.

### Personas
Cada persona es su personaje de la plaza (`atlas.png`, con el filtro pastel). Camina entre las posiciones que manda el servidor, se sienta, hace gestos y habla con globos pixel sobre la cabeza, con su nombre de pila. Quien entra aparece afuera, frente a la puerta, y camina hacia adentro.

### Pantalla
```
dueño:  [Catálogo] [Decorar] [Casas]   ( Casa de Ale · ♥ 12 )   [Puerta abierta]
visita: [Catálogo] [Casas]             ( Casa de Vale · ♥ 7 )   [Dar corazón]

                      la pieza 3D, contigo al centro

        [ escribe aquí...            ] [Gestos]                  (Acción)  ← solo táctil
```
- **Salir:** caminando por la puerta (la acción "Salir" en la puerta, como en la demo) vuelves a la plaza. La lista de casas también tiene "Volver a la plaza".
- **Tocar la pieza:** en el piso, caminas hasta ahí; en un asiento, vas y te sientas; en una lámpara, se prende o se apaga (como en la fase 1).
- **Tocar a una persona:** tarjeta con su nombre; en tu casa, "Pedir que salga".
- **Botón de acción** (o E en PC): sentarse, pararse, prender o apagar la lámpara de al lado, salir.

### Decorar (solo en tu casa)
- Decorar abre la bandeja con tres pestañas: **Muebles** (los de tu mochila), **Paredes** y **Suelos**, como la bandeja de la demo.
- **Poner:** eliges un mueble y aparece su modelo transparente en una casilla libre cerca de ti, con la huella pintada en el piso (verde si cabe, roja si no). Lo arrastras por el piso o lo mueves con las flechas; **Girar** cambia la vista, **Listo** lo pone (`poner`) y la X cancela.
- **Mover o guardar:** con Decorar abierto, tocas un mueble de la pieza y aparecen **Mover**, **Girar** y **Guardar** (vuelve a la mochila).
- **Paredes y suelos:** tocar un diseño lo aplica al tiro (`pintar`); el que estaba vuelve a la mochila.
- La cámara sigue al mueble que mueves. Las visitas ven los cambios en vivo, como en la fase 1.

### Catálogo (la tienda del día)
- Es la vitrina 3D de la demo: caminas entre lo del día (6 muebles, 2 paredes y 2 suelos, como en la fase 1), te acercas a una pieza y aparece su tarjeta con nombre, colección, precio y su frase. **Comprar** la manda a tu mochila (`comprar`). Las paredes y los suelos se muestran como paneles de muestra.
- Tus monedas se ven arriba mientras estás en la vitrina; "Casa" te devuelve.

### Lista de casas
Tarjeta crema con la cinta "Casas": la tuya primero y luego las abiertas, con el nombre de pila, cuánta gente hay y sus corazones. Tocar una te lleva (`casa {id}`).

### Bienvenida del Maestro Tito
- **Cuándo:** entras a tu propia casa y todavía no la has visto. En casas ajenas, nunca.
- **Una vez por persona:** la casa guarda la marca `bienvenida: true`. El navegador manda `{t: 'bienvenida'}` cuando termina la charla, y el servidor la acepta solo de la dueña o el dueño, dentro de su casa. `hello` le manda la marca solo a su dueña o dueño. Si cierras la app a mitad de la charla, la ves de nuevo. En el modo demo se recuerda en el navegador.
- **Cómo es** (la demo aprobada): entras dos pasos desde la puerta, a la fila 7 (o a la casilla libre más cercana). Tito está a tu lado: a la derecha si esa casilla está libre, si no a la izquierda, o en la libre más cercana. Te ve, salta y le sale un "!". Si el navegador todavía no deja sonar, espera con el "!" hasta tu primer toque. Habla con globo y balbuceo letra a letra, y una pregunta deja saltarse la explicación. Al final se va por la puerta y aparece la interfaz. Mientras habla no te mueves ni se abren menús. Tito es solo tuyo: las visitas no lo ven.
- **Guion:** el aprobado, con dos ajustes:
  - el kit de bienvenida se nombra: "Te dejé unos muebles para empezar. El resto lo eliges tú.";
  - la ampliación pasa a futuro: "Más adelante, cuando la casa te quede chica, la ampliamos. Eso sí, ¡no va a ser gratis! Je, je."
- **Arte:** la tira de Tito de la demo (`tito.png`, 11 cuadros de 24 px: quieto 0–3, camina 4–7, martillo 8–9, festejo 10).

### Sonido
Sin voz. Suena el globo (al abrir, al pasar página, en las opciones y al cerrar), el balbuceo por letra con la voz de Tito, un toque suave en los botones y el ronroneo del sofá gato. Todo se hace con Web Audio y queda apagado si apagaste los efectos en la plaza.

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
- La tienda es la vitrina 3D de la demo, con tarjeta de precio.
- Se sale caminando por la puerta; la lista de casas también lleva a la plaza.
- La bienvenida se marca en el servidor, una vez por persona.
- Dos ajustes al guion de Tito: nombra el kit y deja la ampliación para más adelante.
- El sofá gato ronronea con un sonido suave.
- No hay botón de ayuda.
- three.js va dentro de la app; no hay respaldo isométrico.
- Las paredes y suelos Neón se llaman "Papel neón" y "Piso neón", y cuestan 30 monedas.

## Lo que queda a criterio del constructor

Cómo dividir los archivos del cliente nuevo, la cámara mientras se decora, las animaciones de la interfaz, cómo se muestran las paredes y los suelos en la vitrina, dónde va cada frase nueva del guion, cuántas luces reales se usan de noche y cualquier detalle del protocolo que no cambie lo de arriba.
