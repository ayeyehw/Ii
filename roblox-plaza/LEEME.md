# La Plaza en Roblox

Una prueba aparte. El juego web no cambia y aquí no se publica nada.

## Abrirla
1. Instala Roblox Studio (PC o Mac): https://create.roblox.com
2. Abre `LaPlaza.rbxl` con Studio y aprieta **Play**. Las imágenes van dentro del archivo, no hay que subir nada. Tardan unos segundos en aparecer todas.
3. Para verla como celular: en la pestaña Test, elige un teléfono en **Device**.

## Controles
| | Moverse | Apuntar y pegar | Usar lo que está cerca | Gestos |
|---|---|---|---|---|
| PC | WASD o flechas | mouse y clic (el arco se tensa y se suelta) | E | 1 a 5 |
| Celular | dedo a la izquierda | dedo a la derecha | botón que aparece | — |
| Control | palanca izquierda | palanca derecha | X | — |

Arriba a la derecha: hora, personaje (37, con ‹ y ›), balas (0, 100, 200, 400) y cuadros por segundo.

## Qué hay
- **Bruni**, junto a la fragua, presta tres armas: gatillo, mango largo y arco.
- **Patio**: muñecos, prueba de 20 segundos y tres cuervos jueces sobre el tablero que levantan su nota al terminar.
- **Se rompen y vuelven**: tinajas, huevos con cara, calabaza, colmena, canasto y farol viejo.
- **Resbalín, hongo que salta y bancas** para sentarse.
- **El árbol dormido**: cada persona en sus raíces enciende un farol; con cuatro abre los ojos.
- **Carrera de gallinas** en el quiosco, sin apuestas.
- Nombres, chat sobre la cabeza y cinco gestos.

Falta: sonido, guardar los récords (duran mientras el servidor esté abierto), y las otras zonas, que se ven pero no se entra.

## Qué mirar
- El pixel: ¿se ve nítido y parejo al caminar?
- La noche: ¿alumbra como en las fotos? Los colores se ajustan en `src/client/Escena.luau`.
- Las balas: con 400, ¿baja de 50 cuadros por segundo?
- El árbol: de noche, acércate por la escalera.
- Con amigos: en Studio, Test > Clients and Servers con 2 jugadores.

## Si no se ve nada
Abre View > Output y copia lo rojo. Lo más probable es que falte el permiso de imágenes: File > Game Settings > Security > Allow Mesh / Image APIs (pide guardar el juego en Roblox, puede quedar privado).
Para abrirlo al público conviene subir las imágenes a Roblox en vez de llevarlas dentro: gastan menos memoria en el celular.

## Para trabajar en ella
- `arte/exporta.py` recorta el dibujo propio de la Plaza web y escribe `src/shared/Cosas.luau` y `src/shared/Arte`. La gente es Pixel Plains de SnowHex, paquete comprado: lleva crédito, y falta leer su licencia antes de abrir el juego al público. Nada de otros juegos ni de Sprout Lands. `arte/arma.py` y `arte/extras.py` dibujan las armas, los gestos y los pedazos. `FOMES` y `CAMBIA`, en `exporta.py`, dicen qué personajes quedan fuera y qué piezas se cambiaron por otras mejores.
- `rojo build default.project.json -o LaPlaza.rbxl` arma el archivo.
- `lune run pruebas/reglas` prueba las reglas; `sh pruebas/todo.sh <lune> <Mini-API-Dump.json> <carpeta>` corre el juego sobre un Roblox simulado; `node pruebas/foto.mjs <carpeta>/<tramo> <carpeta de three>` lo dibuja (aproximado, no es Roblox).
