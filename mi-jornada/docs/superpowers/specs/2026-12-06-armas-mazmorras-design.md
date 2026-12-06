# Armas nuevas y mazmorras — diseño

## Intención

La Plaza (Mi Jornada, para el equipo de Chicken Love You) ya tiene plaza, casas y un catálogo grande de objetos que casi no sirve para nada: el arco y el bastón existen pero no hacen nada, y la espada solo pega a la izquierda o a la derecha. Alejandro quiere un modo para **meterse a jugar solo**: mazmorras con la mezcla de **Soul Knight** (combate rápido sala por sala, armas, botín), **Guardian Tales** (mundos, acertijos, jefes, estrellas) e **Isaac** (mapa de salas, llaves, bombas, hallazgos que se combinan, salas especiales). Para eso primero hay que rehacer las armas, que hoy están "muy anticuadas", y esas armas nuevas llegan también a la plaza.

Son **dos proyectos, en este orden**:
1. **Armas y combate nuevo** (se estrena en la plaza).
2. **Mazmorras** (usan ese mismo combate).

## Lo que pidió Alejandro

- Estructura por mundo: **etapa 1, 2, 3, 4 y luego el jefe**.
- **Tensión y harta dificultad:** si mueres, empiezas el mundo de nuevo.
- Enemigos **cuerpo a cuerpo** y enemigos **que disparan**, **oleadas**, **cofres con objetos de vez en cuando**, **salas con eventos**.
- Ideas de Isaac.
- Sistema de armas mucho mejor, con **armas de tirador**.
- **Los efectos dependen de la calidad** del arma.
- Las armas nuevas **llegan a la plaza**; el PvP tiene que sentirse **balanceado y esquivable**.
- En la plaza, **todos contra todos como hoy, más un interruptor** para quien no quiera pelear.
- Las mazmorras corren **en el teléfono** y el servidor es árbitro del botín (enfoque A).

## Metas

### Proyecto 1: armas y combate
1. **Apuntar en 360°.** En el teléfono, el joystick izquierdo (el que ya existe) mueve. Sin otro gesto, el ataque va al enemigo más cercano dentro del alcance; arrastrar desde el botón de atacar apunta a mano. En PC: WASD o flechas para moverse, mouse para apuntar, clic para atacar. **Contra jugadores no hay apuntado automático:** se apunta a mano o hacia donde miras.
2. **Familias de armas que se juegan distinto** (cada plantilla del catálogo declara su familia):
   - **Espadas:** combo de 3 cortes en arco; el tercero empuja. Un corte bien sincronizado **desvía proyectiles**. Alcance corto.
   - **Lanzas:** estocada larga y recta. **Hachas y martillos:** giro lento con mucho daño y empuje.
   - **Arcos:** mantener apretado carga; la flecha cargada atraviesa enemigos. Lento de cargar.
   - **Tirador** (hondas, ballestas, pistolas de pólvora o "trabucos" del mundo): disparo rápido con dispersión y munición infinita, sin recargar en la plaza.
   - **Bastones:** hechizos que gastan **energía** (bola que explota, rayo, hielo que frena). Más fuertes, pero se quedan sin energía.
3. **Rodada para esquivar:** botón propio, ~0,25 s sin poder recibir daño, ~1 s de espera.
4. **Sensación de golpe:** pausa breve al acertar (40–80 ms según el arma), empuje, destello blanco del golpeado y temblor de pantalla en golpes fuertes. Cada arma tiene ritmo, retroceso y sonido propios.
5. **Dos armas a la vez** y un botón para cambiar.
6. **Efectos según la calidad** (gris → naranja), todos dibujados en código con la paleta de la plaza:

   | Calidad | Corte | Disparo o hechizo |
   |---|---|---|
   | 0 gris | arco blanco simple, 3 cuadros | proyectil sin estela |
   | 1 blanco | arco con estela corta | estela fina |
   | 2 verde | arco + chispitas | estela + destello al salir |
   | 3 azul | doble arco con brillo | estela brillante + impacto que salpica |
   | 4 morado | arco grande + destellos + temblor | aura + explosión pequeña |
   | 5 naranja | corte enorme del color del arma, imagen fantasma, sonido propio | efecto propio de esa arma |

   **El set le pone el elemento:** Brasa deja fuego, Bosque suelta hojas, Guardián es de agua.
7. **Estadísticas:** Fuerza = daño cuerpo a cuerpo, Agilidad = movimiento y carga del arco, Intelecto = energía y daño de hechizos, Velocidad = cadencia y espera de la rodada, Crítico = golpe doble, Aguante = corazones.
8. **Armas nuevas en el catálogo:** al menos 2 por familia, en varias calidades. El arco y el bastón que ya existen pasan a funcionar. La Espada de la Piedra sigue siendo única y conserva su regla.

### PvP en la plaza
- **Todos contra todos, como hoy.**
- **Interruptor "tranquilo":** si está activado, nadie te daña y tú no dañas a nadie, y se nota en el nombre. Si te golpearon hace poco, tarda **5 segundos** en activarse; apagarlo es inmediato.
- **En la plaza el equipo pesa menos:** el daño se nivela con un tope bajo, así que un legendario se nota en el efecto y la comodidad, no en matar de dos golpes. En la mazmorra el equipo pega con todo.
- **Todo avisa:** los ataques fuertes muestran preparación (el arma brilla) y los proyectiles de la plaza van más lentos que en la mazmorra para que se vean venir.
- **Sin abusos:**
  - un instante de invulnerabilidad después de recibir un golpe (no se mata en cadena);
  - protección de unos segundos al reaparecer;
  - sin apuntado automático contra jugadores.
- **Cada familia tiene su contra:** la espada desvía flechas pero llega poco; el arco llega lejos pero carga lento; el bastón se queda sin energía.

### Proyecto 2: mazmorras
1. **Entrada:** un portal o cueva en la plaza.
2. **Mundos**, con los sets que ya existen:
   - **Bosque:** hongos que saltan, babosas de musgo, jefe ciervo de corteza.
   - **Fuente (Guardián):** cangrejos, espíritus de agua, jefe guardián de piedra oxidado.
   - **Brasa:** diablillos, salamandras, jefe horno viejo.
   - *Idea por confirmar:* **La Cocina**, un guiño a Chicken Love You.

   La primera versión trae **solo el Bosque**.

   **Por afinar en esta etapa (pedido de Alejandro):** las armas son las mismas del catálogo de la plaza, pero en la mazmorra **cada arma debe sentirse distinta**, como en Guardian Tales: no solo cada familia, sino cada arma con su propio golpe, ritmo y algo que la haga especial.
3. **Partida = un mundo completo:** 1-1 → 1-2 → 1-3 → 1-4 → **Jefe**. Cada etapa dura unos 2–3 minutos; el mundo, unos 12–15. **Si mueres, empiezas el mundo de nuevo.**
4. **Etapa = mapa de salas como en Isaac.** Cada sala cabe justo en la pantalla horizontal del teléfono. Un minimapa muestra lo descubierto. Las salas están **hechas a mano** y **se ordenan al azar** en cada partida.
5. **Tipos de sala:**
   - **combate:** las puertas se cierran hasta vencer **las oleadas**;
   - **acertijo:** bloques, placas, antorchas;
   - **tesoro:** abre con llave;
   - **tienda:** monedas de la partida;
   - **fogata:** cura;
   - **secreta:** pared que se rompe con bomba;
   - **desafío:** oleadas difíciles a cambio de mejor botín;
   - **evento:** un personaje, una apuesta, un altar o una trampa con premio;
   - **trato oscuro** (después de algunos jefes): cambias corazones por algo muy fuerte;
   - **jefe.**
6. **Enemigos:**
   - **cuerpo a cuerpo:** persiguen, embisten o saltan;
   - **tiradores:** disparo simple, ráfagas o patrones;
   - **especiales:** escudos, invocadores, explosivos.

   Todo ataque enemigo **avisa antes** (brillo o línea). **Dificultad alta**, que sube por etapa.
7. **Recursos de la partida** (de Isaac): **llaves, bombas y monedas**. Se pierden al salir.
8. **Hallazgos:** mejoras que se ven en el personaje y **se combinan** ("los disparos rebotan" + "los rebotes queman"). Duran solo esa partida.
9. **Armas (mezcla):** entras con el arma del catálogo que tienes equipada; adentro encuentras **armas de la partida** (llevas 2 como máximo); a veces el jefe o un cofre suelta un **arma de verdad** del catálogo que te quedas.
10. **Lo que se queda para siempre:**
    - equipo del catálogo, que sale de los cofres "de vez en cuando" y del jefe;
    - monedas de la plaza, al terminar o al morir, según cuánto avanzaste;
    - **3 estrellas por mundo:** terminarlo; no perder más de 2 corazones en el jefe; encontrar una sala secreta.
11. **El servidor es árbitro (enfoque A):**
    - al entrar da una **semilla** y un id de partida;
    - el juego corre entero en el teléfono;
    - al terminar o morir, el teléfono manda un resumen (salas, jefe, tiempos, recogidos);
    - el servidor comprueba que cuadre con la semilla y con tiempos razonables, y **recién ahí** entrega el botín permanente con las tiradas de `rollItem` que ya existen;
    - una partida solo se puede cobrar una vez.

## Fuera de alcance (por ahora)
- Mazmorras en grupo.
- Mundos 2–4 (el diseño los deja listos para agregarlos).
- La "Grieta" infinita al azar.
- Verificación completa de partidas repitiéndolas en el servidor (enfoque C). Se puede agregar después: guardar la semilla y el resumen deja esa puerta abierta.
- Ver la armadura dibujada sobre el personaje.
- Historia larga con diálogos.

## Anti-objetivos (lo que no puede pasar)
- **Que se sienta con retraso** en la mazmorra.
- **Que el PvP sea de un solo golpe** o imposible de esquivar, o que los que tienen legendarios abusen en la plaza.
- **Que gaste los límites gratis de Mi Jornada:** la mazmorra casi no habla con el servidor.
- **Duplicar objetos** o cobrar el botín dos veces.
- **Que se vea hecho por IA** o con arte copiado de otros. Los efectos y enemigos son propios, en la paleta pixel de la plaza; las imágenes de referencia (slash sprites) son solo inspiración.
- **Recrear un juego existente.** Se toman mecánicas de género, no nombres, personajes, niveles ni arte.
- **Enviar al navegador el owner o el correo de nadie.**
- **Romper la casa:** en las casas sigue sin haber combate.

## Restricciones
- **Servidor:** el Durable Object `PlazaRoom` con SQLite. Reglas puras en `lib/` (probadas con `node --test`) y copiadas a `public/jornada/` con `scripts/sync-domain.mjs`. Los objetos y sus tiradas son las de `lib/plaza-items.mjs` y `lib/plaza-catalog.mjs`.
- **La plaza sigue decidiendo los golpes en el servidor** (como hoy en `case 'hit'` de `lib/plaza-core.mjs`): ahí se agregan dirección libre, familias, proyectiles simulados (lentos), rodada, invulnerabilidad e interruptor.
- **La mazmorra se dibuja con el motor pixel 2D de la plaza** (canvas, personajes de 24 px del atlas, casillas de 16 px), no con three.js. Así el arte se reutiliza y combina.
- **Teléfono en horizontal** (la app ya obliga a girar), PC con teclado y mouse.
- **Letra:** Pixelify Sans; interfaz en el estilo PX que ya usa la plaza, sin textos de instrucciones.
- **Arte y sonido:** efectos dibujados en código (codixel/pxl); sonidos con chirp.

## Enfoques considerados (dónde corre la mazmorra)
- **A. En el teléfono, el servidor solo da la semilla y revisa el resumen antes de entregar el botín (elegido).** Sin lag aunque haya mala señal y casi sin gasto de servidor. El riesgo de trampa es bajo entre compañeros y se puede endurecer después.
- B. Todo en el servidor: a prueba de trampas, pero un juego de disparos rápido se siente mal con el retraso del celular y gasta mucho servidor.
- C. En el teléfono, y el servidor vuelve a jugar la partida para verificarla: a prueba de trampas y sin lag, pero exige un motor que se repita exacto. Mucho más trabajo; queda para más adelante.

Alejandro eligió **A**.

## Decisiones que tomé yo (se pueden corregir)
- Interruptor "tranquilo": 5 s para activarse si te golpearon hace poco.
- Números de partida: rodada de 0,25 s / 1 s; tope de daño nivelado en la plaza; proyectiles de la plaza más lentos que los de la mazmorra.
- Primera versión de mazmorra: solo el mundo Bosque.
- Estrellas: terminar, ≤ 2 corazones perdidos en el jefe, encontrar un secreto.
- Monedas al morir: proporcionales a lo avanzado.

## Lo que queda en manos de quien construye
- Números finos de cada arma: daño, alcance, cadencia y costo de energía, ajustados probando hasta que se sientan bien.
- La lista exacta de enemigos, salas hechas a mano, hallazgos y eventos del Bosque (al menos 12 salas de combate, 3 de acertijo y 6 tipos de enemigo).
- Cómo se ordenan las salas al azar (grilla tipo Isaac, sala del jefe lejos de la entrada).
- Qué cuenta como "resumen que cuadra" en la revisión del servidor.
