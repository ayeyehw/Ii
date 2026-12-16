# Dungeons de prototipo: Grieta de los Mundos y Guarida de las Linternas

Nota de traspaso para la sesión que sigue con las dungeons. Todo está en la rama `claude/elegant-rubin-end63x`, sin publicar.

Las hojas de esta carpeta son las que pasó nukacaps para prototipar (CrossCode, Deltarune, Omori). Son arte prestado: no van al juego publicado en serio. De aquí se recortaron los atlas que usa el juego, que viven en `public/jornada/calabozo/grieta/` y `public/jornada/calabozo/e-*.png`.

## Lo que pidió y lo que no quiere

- Pidió una dungeon larga "jugando con los distintos tipos de arte", con los enemigos que pasó. Para estas dungeons sí van enemigos de otros juegos; en el resto del juego no.
- No quiere el fantasma rosado de Deltarune ("el fantasma de kiki sacalo"): `deltarune-pink-ghost*.png` está aquí pero sin usar, a propósito.
- Las mascotas de `crosscode-mascotas.png` ya se usan en El claro de las adopciones (aparte de las dungeons). Sacó el gato, el perro y el pajarito.
- Sprites a su tamaño original, sin achicar ni agrandar.
- Cada pieza nueva de interfaz se le muestra de a una, para que diga si le gusta.

## Grieta de los Mundos (etapa 4, pisos 17-20)

- Entrada en las Tierras al borde del Bosque de Bruma (960, 1040), con un portal que va cambiando de color.
- Un mundo de arte por piso: 17 Rombo, 18 arenas, 19 bosque escarlata, 20 nieve. Jefe en el piso 20: La Fuente Oscura.
- Salas fracturadas (al menos una por piso, de otro mundo):
  - Templo Zafiro: telarañas que te ponen lento.
  - Páramo Bermellón: lluvia de rocas con aviso en el suelo y bombitas (kamikazes con piel de bomba).
- Enemigos:
  - `n` tortuguita: se hace bola y embiste.
  - `u` Trigenbu (élite): tridente en círculo.
  - `w` arbusto escarlata: fijo, escupe abanicos rojos.
  - Además usa `a`, `e`, `f`, `k`, `c`, `b`, `i` de siempre. La mezcla por piso está en `GRIETA` en `lib/plaza-salas.mjs`.

## Guarida de las Linternas (etapa 5, pisos 21-24)

- Entrada en el Cementerio de los Faroles (1060, 2140), con un portal celeste.
- Arte: el escondite de noche de CrossCode (Old Hideout) más los cristales de hielo. Jefe en el piso 24: El Guardián de los Faroles (por ahora es el jefe genérico, sin dibujo propio).
- Enemigos nuevos, armados con lo que quedaba de sus hojas:
  - `q` bola de concha: la tortuga rodando. Rebota en las paredes y tras cuatro rebotes se marea.
  - `h` cristal de hielo: fijo. Avisa con círculos y levanta una hilera de hielo hacia ti que te pone lento.
  - `L` linterna viva: duerme hasta que te acercas, la golpeas o pasan unos segundos; luego salta y dispara abanicos de almas.
  - Además `u`, `a`, `k`, `n`, `f`, `i`. La mezcla por piso está en `GUARIDA` en `lib/plaza-salas.mjs`.

## Qué hoja usa cada cosa

| Atlas del juego | Hoja de esta carpeta |
| --- | --- |
| `grieta/rombo.png` | `crosscode-rhombus-interior.png` |
| `grieta/arenas.png` | `crosscode-bakii-kum-desierto.png` |
| `grieta/templo.png` | `crosscode-sapphire-ridge-templo.png` |
| `grieta/paramo.png` | `crosscode-vermillion-wasteland.png` |
| `grieta/efectos.png` (bomba, rocas, telaraña) | `crosscode-efectos-enemigos.png` |
| `grieta/guarida.png` | `crosscode-old-hideout.png` + `crosscode-efectos-frio.png` |
| `grieta/escarlata.png`, `calabozo/e-arbusto.png` | `deltarune-scarlet-forest.png` |
| `grieta/fuente-*.png` (jefe) | `deltarune-kris-fountain.png` |
| `grieta/nieve.png` | `omori-snowglobe-mountain.png` |
| `calabozo/e-tortuga.png`, `calabozo/e-trigenbu.png` | `crosscode-enemigo-trigenbu.png` |

Por lo que pude comprobar, no salen en los atlas de las dungeons: `crosscode-efectos-golpe.png`, `crosscode-efectos-varios.png` y `crosscode-rhombus-exterior.png` (puede que se hayan usado en otra parte), ni los dos del fantasma rosado (descartado).

Los rectángulos de cada pieza dentro de cada atlas están en `PIEZAS` de `public/jornada/calabozo-grieta.js`.

## Archivos tocados

- Reglas (originales en `lib/`, copiar con `node scripts/sync-domain.mjs`):
  - `plaza-descenso.mjs`: `ETAPAS`, `APARTE` (grieta y guarida no siguen a otra etapa), `escalaPiso`, `botinDe` (botín del infierno).
  - `plaza-salas.mjs`: `GRIETA`, `GUARIDA`, `MUNDOS`, `FRACTURAS`, `fracturas()`.
  - `plaza-calabozo.mjs`: `MAZMORRAS.grieta` y `.guarida`.
  - `plaza-tierras.mjs` (`DUNGEONS`) y `tierras-geo.mjs` (`PUNTOS`): entradas en el mapa.
- Cliente:
  - `public/jornada/calabozo-grieta.js`: `MUNDOS` (paletas), `PIEZAS`, `EFECTOS`.
  - `public/jornada/calabozo.js`: `ENEM`, `OLAS_DE`, `JEFE_NOM`, `iaBola`, `iaCristal`, `dibujarGuarida`, `dibujarHielo`, fracturas (`pasoFractura`, `dibujarCaida`, `dibujarBomba`), la Fuente Oscura.
  - `public/jornada/plaza-tierras.js`: portales de la grieta (`portalGrieta`) y la guarida (`portalGuarida`).
- Pruebas: `tests/plaza-grieta.test.mjs`, `tests/plaza-grieta-core.test.mjs`, más ajustes en `plaza-calabozo`, `plaza-descenso` y `plaza-salas`.

## Hojas nuevas para las dungeons largas (estilo Albion), sin usar todavía

- `crosscode-enemigo-flor-punos.png`: flor morada con 2 filas de cuadros (quieta, se abre, se cierra en capullo) y puños morados que salen del suelo. Sirve de enemigo o semijefe.
- `crosscode-puertas-escaleras-teleportes.png`: puertas, escaleras y teletransportes de muchos estilos (Rombo, laboratorio, templos, Bermellón, Zafiro, Ba'kii Kum). Para unir pasillos y salas y bajar de piso.
- `crosscode-objetos-puzzle.png`: bolas de energía (sombra, fuego, hielo, morada), cristales, interruptores, aros y púas. Para trampas y balas.
- `crosscode-lab-mazmorra.png`: laboratorio y mazmorra (suelos, muros, máquinas, lava, puertas grandes, sombras). Para pasillos largos.
- `crosscode-enemigo-magmanizer.png`: gólem de magma con cúpula de vidrio y llama adentro. Camina en 3 direcciones (frente, lado, espalda), se agacha, cae, se despedaza y tiene un ataque de garras giratorias (fila de abajo). Sirve de semijefe o jefe.
- `crosscode-enemigo-karotto-turista.png`: bicho-zanahoria turista con falda de hojas y flor en la cabeza. Camina en varias direcciones, saca una cámara (flash), lanza cosas, levanta los brazos y tiene un cañón/catalejo. Sirve de tirador o de enemigo que deslumbra.
- `crosscode-enemigo-mizree.png`: espíritu de fuego (encendido) y su forma apagada (sombra azul oscura). Flota en 3 direcciones, se enrolla y embiste girando, tiene un aura que se carga y dos llamas (naranja y celeste) para sus balas. Sirve de enemigo común que cambia de forma.
- `crosscode-enemigo-escarabajo-lunar.png`: escarabajo morado. Forma de bicho que corre y se entierra (arriba) y forma de pie con dos hoces: camina en 3 direcciones, prepara, corta en giro y embiste. Sirve de enemigo de cuerpo a cuerpo.
- `crosscode-jefe-creador.png` (JEFE, lo mandó como jefe): coloso armado por piezas. Cabeza dorada con cuernos (3 vistas), columna de vértebras (una al rojo), hombros esféricos, manos sueltas en muchas poses (puño, palma, dedo que apunta, garra), torso con boca/portal en 4 vistas, base rocosa, orbes de energía (fuego, roca, rayo, viento) y balas de colores. Abajo a la izquierda, el coloso armado completo. Se anima moviendo las piezas por separado (manos que golpean y vuelan, cabeza que gira, columna que se curva).
- La hoja del Páramo Bermellón que mandó de nuevo es igual a `crosscode-vermillion-wasteland.png`.

## Pendiente

- Sin su visto bueno todavía: el portal de la Grieta, la presentación del jefe de la Grieta, el Templo Zafiro (y el Páramo Bermellón), el portal celeste de la Guarida y los círculos de aviso del hielo.
- El jefe de la Guarida es el genérico: le falta uno propio.
- Quedan muy pocos sprites de enemigos sin usar. Para más enemigos hay que pedirle hojas nuevas o seguir armándolos con decoración y efectos.
- Nada está publicado: el deploy (`npm run deploy`) solo cuando él lo pida.
