# El taller de Bruni (la forja)

- `forja3d.py`: la escena de Blender (muro, horno, yunque, barril, Bruni y sus poses). Se corre con el Python que trae `bpy`.
- `pixf.py`: pasa cada render a pixel con la paleta de la plaza.
- `junta.py`: arma `public/jornada/plaza/taller.png` (34 cuadros de 256×160, 6 columnas) y `taller.json` (de qué cuadro a qué cuadro va cada gesto y dónde queda el metal en cada uno).
- `todo.sh`: hace todo de corrido (unos 5 minutos).

El juego que lo usa es `public/jornada/plaza-colado.js`. Las rutas de salida de los scripts son de la máquina donde se hicieron: ajústalas antes de volver a correrlos.
