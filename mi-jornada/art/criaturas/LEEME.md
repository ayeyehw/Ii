# Criaturas de las Tierras (topo campana, carnero de pasto)

Se modelan con primitivas en Blender y se bajan a píxel con la paleta de cada material.

1. `python criaturas.py <topo|carnero|iconos> <lado|frente|espalda> <carpeta>` (Python con `bpy`): una carpeta por vista (`topo_lado`, `carnero_lado`, `carnero_frente`, `carnero_espalda`). Con un cuarto argumento, solo esas animaciones.
2. `python3 pixelar.py <carpeta madre> public/jornada/plaza/criaturas.png public/jornada/plaza/criaturas.json` (numpy + PIL): arma la hoja de 56×44 por cuadro, con el pie en (28, 35).
3. `python3 iconos.py <carpeta de iconos> public/jornada/plaza/objetos.png public/jornada/plaza/objetos.json`: los íconos de sus materiales y de lo que se forja con ellos.

Qué hacen: `lib/plaza-criaturas.mjs` (estados, servidor). Cómo se ven y suenan: `public/jornada/plaza-criaturas.js`. Vida, botín y daño: `SOMBRAS` en `lib/plaza-mundo.mjs`.
Los sonidos `c-*.mp3` salieron de ElevenLabs.
