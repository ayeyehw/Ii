# Armas de las mazmorras (arte temporal)

Las hojas de `hojas/` (44, 45, 46, 47, 48 y 50) son íconos de prototipo privado, no arte propio del juego.
Antes de publicar el juego para más gente hay que reemplazarlas por arte propio con el mismo tamaño (≈32 px, apuntando arriba a la derecha).

- `armar.py` recorta cada arma, le da familia, calidad (1-5), elemento y nombre, la pega en `public/jornada/plaza/objetos.png` con el prefijo `hx_` y escribe `lib/plaza-armas-lista.mjs`.
- Al cambiar una hoja: `python3 -I art/armas/armar.py hoja-de-contacto.png` y revisar la hoja de contacto (número, familia, calidad y nombre de cada una).
- Las familias van por número de pieza (tabla `FAMILIA` en `armar.py`); todo lo que no está en la tabla es espada.

Reemplazo pendiente: hx000 a hx365 (366 íconos).

## Armas míticas (art/armas/gt)

15 armas del kit para fans de Guardian Tales (carpeta "Exclusive Weapons Sprites", versiones Myth), achicadas a ≈34 px.
Entran como legendarias (calidad 5) con nombre propio y poder; `lista.json` guarda archivo, familia, elemento y nombre.
Son arte temporal: reemplazar por arte propio antes de publicar el juego para más gente.

Reemplazo pendiente: hx366 a hx380 (15 íconos).

## Armas propias (art/armas/propias.py)

30 armas de arte propio: espada, lanza, martillo, arco, ballesta y bastón en cobre, hierro, plata, obsidiana y lunar (32x32).
`python3 -I art/armas/propias.py <carpeta>` saca cada una y la lámina `propias.png`; sus íconos están en `objetos.png` como
`ap_<familia>_<mineral>`. Los datos (nombre, calidad, estadísticas, receta de Bruni) están en `lib/plaza-armas-propias.mjs`.
`detalladas.py` fueron las tres muestras aprobadas; `bases.py`, la primera propuesta a 16 px (rechazada por simple).
En la mano se usa `public/jornada/plaza/armas-mano.png`: `python3 -I art/armas/propias.py <carpeta> 22` (las mismas formas a 22 px,
con las bandas de luz ensanchadas para que sigan midiendo un pixel). El puño de cada familia está en `PUNO_PROPIA` (plaza-armas-fx.js).
