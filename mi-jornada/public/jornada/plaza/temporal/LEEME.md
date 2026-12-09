# Arte temporal de la plaza (prototipo, solo para uso privado)

Hojas de sprites de otros juegos, usadas solo para probar el jefe semanal. NO se pueden publicar en serio ni vender.
Al tener arte propio, se reemplaza cada archivo por uno con el mismo tamaño, nombre y orden de cuadros.

| Archivo | Qué es | Formato |
|---|---|---|
| pollo.png | El Pollo de Hule (jefe semanal del bosque) | 8 cuadros de 64x64 en fila, uno por dirección: 0 abajo, 1 abajo-derecha, 2 derecha, 3 arriba-derecha, 4 arriba, 5 arriba-izquierda, 6 izquierda, 7 abajo-izquierda. Pies en y=62 |
| calavera.png | Calavera que invoca el pollo | Cabezas de 32x32 en (0,0): de frente, de lado, de espaldas. Cuerpos de 32x32 desde y=16: 10 cuadros de caminar por dirección (filas de 8+2): de lado (filas 0-1), hacia abajo (2-3), hacia arriba (4-5) |
| cacas.png | Cacas que suelta el pollo al aterrizar | Cuadros de 32x32: 7 filas de colores (0 normal, 3 dorada) y 5 columnas de daño (entera a rota) |

Se dibujan en plaza.js (drawJefe, drawCalavera, drawCaca).
