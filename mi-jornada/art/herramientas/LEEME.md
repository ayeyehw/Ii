# Picos y hachas de Bruni (estilo Terraria)

- `terraria.py <carpeta>`: los de piedra, cobre, hierro y plata, pixel a mano por código (32x32, cinco tonos por mineral).
- `epicas.py <carpeta>`: obsidiana y lunar, más grandes (40x40) y con más detalle; la lunar tiene 3 cuadros de brillo.
- La hoja del juego es `public/jornada/plaza/herramientas.png` (320x80): fila 0 picos, fila 1 hachas; columnas 0-5 = piedra a lunar,
  6 y 7 = los otros dos cuadros de la lunar. Cada cuadro es de 40 y el mango queda en (4, 35) (los de 32 van 7 px más abajo).
- `modelar.py` (Blender) fue la primera muestra, antes de pasar al estilo Terraria.
