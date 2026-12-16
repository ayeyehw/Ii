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
