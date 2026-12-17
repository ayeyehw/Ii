# La Guarida larga (arte de prototipo)

Arte prestado solo para prototipar. Se ve únicamente dentro de la Guarida y hay que reemplazarlo antes de publicar el
juego en serio.

- `fogata.png`: CrossCode (Radical Fish Games), de la hoja del templo de Sapphire Ridge
  (`sprites-prototipo/crosscode-sapphire-ridge-templo.png`). Son 6 cuadros de 40×47 tomados en `x = 272 + 40·i`,
  `y = 980`, sin el fondo plano, sin la línea guía de la hoja y sin las dos columnas de la figura vecina. Tamaño original.
- `escarabajo.png`: CrossCode (Radical Fish Games), copia sin cambios de
  `sprites-prototipo/crosscode-enemigo-escarabajo-lunar.png` (616×560, una grilla de 56×56). Ningún cuadro se sale de
  su celda, así que cada cuadro es la celda entera, con los pies en (28, 53). Las animaciones (bicho, se entierra, se
  levanta, de pie, prepara, giro y embestida) están en la tabla `ESCARABAJO`. Tamaño original.
- `flor.png`: CrossCode (Radical Fish Games), copia sin cambios de `sprites-prototipo/crosscode-enemigo-flor-punos.png`
  (528×192). La flor son cuadros de 48×56 (dos filas) con los pies en (24, 53); los brazos que salen del suelo son
  cuadros de 40×80 desde `y = 112`. Ningún cuadro se sale de su celda. Tabla `FLOR`. Tamaño original.

El dibujo de estas piezas está en `calabozo-guarida.js`.
- `puzzle.png`: CrossCode (Radical Fish Games), objetos de puzzle sin tocar (`sprites-prototipo/crosscode-objetos-puzzle.png`). Púas del Taller: el taladro oscuro que sale del suelo, 4 cuadros de la punta a entero en `PUAS_Q` (pies al centro de su baldosa de 16x16).
- `teles.png`: CrossCode (Radical Fish Games), recorte del bloque «Lab» de `sprites-prototipo/crosscode-puertas-escaleras-teleportes.png` (x 746, y 356, 160x58). Fila de arriba: el interruptor, 5 cuadros de 32x20 de apagado a encendido. Abajo: tres placas en rombo de 31x32 (gris, azul, roja); el teletransporte usa la azul (x 33, y 26).
- `turista.png`: copia sin cambios de `sprites-prototipo/crosscode-enemigo-karotto-turista.png` (CrossCode, turista zanahoria). Cuadros de 56×56; fila 1 camina, fila 5 cuadro 0 y fila 3 cuadro 0 la cámara, fila 4 cuadros 0–3 lanza y 5–7 el catalejo, fila 3 cuadro 1 golpeada.
- `espiritu.png`: copia sin cambios de `sprites-prototipo/crosscode-enemigo-mizree.png` (CrossCode, espíritu de fuego). Columnas de 48 px; fila de arriba prendido, cuadros 8–10 de la segunda fila al disparar, el aura de la cuarta fila al prenderse, y la forma oscura en las filas de abajo (quieta, agachada y embistiendo). El celeste es el mismo dibujo con el tono girado.
- `golem.png`: copia sin cambios de `sprites-prototipo/crosscode-enemigo-magmanizer.png` (CrossCode, gólem de magma). Celdas de 72×72 con los pies en (36, 66): fila 2 de frente camina, fila 3 se agacha y embiste (mira a la derecha), fila 4 cuadro 5 aturdido, fila 5 levanta los brazos (0–4) y se apaga al morir (5–9), fila 6 las garras que giran (3–8) sobre las piernas de la celda 1. Tamaño original. Tabla `GOLEM`.
- `coloso.png`: copia sin cambios de `sprites-prototipo/crosscode-jefe-creador.png` (CrossCode, el Creador). Tabla `COLOSO`: el cuerpo armado (x 0, y 1107, 410×320) va empotrado en la pared del fondo; las manos sueltas son el puño (367, 330), la palma (624, 419) y el dedo (443, 541); la vértebra al rojo es (828, 157). Tamaño original.
