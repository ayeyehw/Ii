# El taller de Remache (oeste de Las Afueras, Tierras Calladas)

Arte del robot armero, su taller y sus armas. Todo sale a `public/jornada/plaza/`.

- `robot.py`: Remache, hecho desde el personaje base del atlas (6 cuadros de 24 px: quieto, trabajando, caminando).
- `taller3d.py`: la mesa de planos y la impresora láser en Blender (usa las piezas de `../fragua/fragua3d.py`), bajadas a pixel con `../fragua/pixelar.py`.
- `planos.py`: el plano y el láser pintados a mano encima de lo de Blender.
- `utileria.py`: lo chico a mano (cajas, barril, chatarra, tanques, poste de carga, farolito y el piso de tierra con lajas).
- `empacar.py <piezas> public/jornada/plaza`: junta todo en `remache.png` + `remache.json` y pinta las hojas del plano.
- `armas.py <salida> public/jornada/plaza`: Prototipo R-1, pistola de latón, escopeta de sanguina y fusil de grieta al estilo Soul Knight;
  agrega la fila 5 de `armas-mano.png` y los íconos de `objetos.png`.

El código: `lib/plaza-remache.mjs` (lugar, trato, recetas y diálogos), `public/jornada/plaza-remache.js` (dibujo y conversación)
y `public/jornada/plaza-sk.js` (balas, fogonazos, Tajo del Glaciar y balas enemigas de las Tierras).
