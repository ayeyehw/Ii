# Enemigos nuevos del calabozo

Catedral: monaguillo con campana y vitral roto. Cripta: sepulturero y mano de tumba. Usan las piezas de `../criaturas`.

1. `python enemigos.py <monaguillo|vitral|sepulturero|mano> lado <carpeta>/<nombre>` (Python con `bpy`). Con `SOLO=sale` en el entorno, solo esa animación.
2. `python3 pixelar.py <carpeta>`: deja cada cuadro en `px/` (56×44, pie en 28, 35) y una hoja para mirar en `hoja.png`.
3. `python3 hoja.py <carpeta>/px ../../public/jornada/calabozo/enemigos.png`: arma la hoja del juego (una fila por animación; las filas están en `lib/calabozo-enemigos.mjs`).

Los sonidos (`calabozo/x-e-*.mp3`) se hicieron con ElevenLabs; el de la mano que sale es una mezcla de otros dos.
