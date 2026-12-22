# Menas nuevas (muestra, todavía no están en el juego)
- `mena.py <mineral> <carpeta>` (Blender): formación propia por mineral, roca fracturada y piezas que saltan. Saca luz e índice de cada cuadro.
- `pix.py <salida> <carpetas…>`: pasa a pixel con una rampa hecha a mano por material y contorno por pieza.
- `pagina.py`: arma `menas-atlas.png` (celda 64, pie en 32,52) y la página de prueba con `plantilla.html`.
- Cuadros: 3 etapas, dos saltos de 9, rotura de 12, resto, brote de 9 y 3 máscaras del mineral para la luz.
- `minerales.py <mineral> <normal|raro> <carpeta>` y `pix_min.py`: lo que sueltan, girando en 12 cuadros. `minerales-atlas.png`: celda 32, pie en 16,28; filas = normal y raro de cada mineral.
