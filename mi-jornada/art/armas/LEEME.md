# Armas de las mazmorras (arte temporal)

Las hojas de `hojas/` (44, 45, 46, 47, 48 y 50) son íconos de prototipo privado, no arte propio del juego.
Antes de publicar el juego para más gente hay que reemplazarlas por arte propio con el mismo tamaño (≈32 px, apuntando arriba a la derecha).

- `armar.py` recorta cada arma, le da familia, calidad (1-5), elemento y nombre, la pega en `public/jornada/plaza/objetos.png` con el prefijo `hx_` y escribe `lib/plaza-armas-lista.mjs`.
- Al cambiar una hoja: `python3 -I art/armas/armar.py hoja-de-contacto.png` y revisar la hoja de contacto (número, familia, calidad y nombre de cada una).
- Las familias van por número de pieza (tabla `FAMILIA` en `armar.py`); todo lo que no está en la tabla es espada.

Reemplazo pendiente: hx000 a hx365 (366 íconos).
