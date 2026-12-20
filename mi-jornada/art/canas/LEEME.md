# Las diez cañas de Bruni, hechas en Blender

- `modelar.py <caña> <carpeta> <icono|mano>`: modela la caña en 3D (Cycles) y la renderiza: el ícono en diagonal y, en la mano, 9 ángulos (15° a 135° desde la izquierda) x 4 curvas (la caña se dobla con un SimpleDeform desde el puño).
- `pixelar.py <renders> <salida> [cañas]`: baja a pixel (ícono 80x80 con contorno; en la mano 48x48 con el puño al centro), con la paleta de cada caña.
- `canas.py` (bambú y suerte) y `canas2.py <caña> <efecto>` (las otras ocho): los efectos en gris por capas (chapuzón, lanzar, pica, sacar); `colorear_canas.py` y `colorear2.py` les ponen el color.
- `empacar.py public/jornada/plaza`: arma `canas-mano.png`, `canas-icono.png`, `canas-fx.png` y `canas-fx.json` (con dónde queda la punta de cada pose).
