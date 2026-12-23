# Las armas de fuego (Prototipo R-1, Pistola de latón, Escopeta de sanguina, Fusil de grieta, Trabuco de Brasa)

Modeladas en Blender (módulo `bpy`) y bajadas a pixel con rampas de color propias.

1. `armas3d.py <arma> <renders>`: los cinco modelos (`r1`, `laton`, `sanguina`, `grieta`, `trabuco`), quietos y disparando. `ESC` es el tamaño en la mano.
2. `pixelar.py <renders> <salida>`: arma `pistolas.png` (cuadros de 56x32, una fila por arma, la mano en 22, 18) y los íconos de 32x32, que van en `objetos.png` (`rm_*` y `trabuco`).
3. `efectos.py <arma> <cuadros>` y `fxpixel.py <cuadros> public/jornada/plaza/pistolas-fx.png`: bala, fogonazo e impacto (filas 0 a 14, cuadros de 64x48), y las especiales (filas 15 a 19: el dibujo del suelo de cada arma; 20 y 21: el gran rayo del fusil y su punta).

El código que las dibuja es `public/jornada/plaza-sk.js` (plaza y calabozo); los números están en `FAM` de `lib/plaza-armas.mjs`.
Reemplazan a las de `art/armero/armas.py` y a las balas de `art/remache-fx`.

Fila 5: el cañón de mano de Cabo Torreón (`canon`). Usa los efectos del trabuco y su bala de fierro se dibuja en `plaza-sk.js`.
