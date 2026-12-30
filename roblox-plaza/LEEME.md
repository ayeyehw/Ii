# La Plaza en Roblox

Una prueba aparte. El juego web no cambia y aquí no se publica nada.

## Abrirla
1. Instala Roblox Studio (PC o Mac): https://create.roblox.com
2. Abre `LaPlaza.rbxl` con Studio y aprieta **Play**. Las imágenes van dentro del archivo, no hay que subir nada. Tardan unos segundos en aparecer todas.
3. Para verla como celular: en la pestaña Test, elige un teléfono en **Device**.

## Guardar el avance
Sin hacer nada más se juega igual, pero no se guarda. Para que se guarden monedas, personajes, mochila y récords:
1. File > Publish to Roblox (puede quedar **privado**).
2. File > Game Settings > Security > activar **Enable Studio Access to API Services**.

## Controles
| | PC | Celular | Control |
|---|---|---|---|
| Moverse | WASD o flechas | dedo a la izquierda | palanca izquierda |
| Apuntar y pegar | mouse y clic (el arco se tensa y se suelta) | dedo a la derecha | palanca derecha |
| Usar lo que está cerca | E | botón que aparece | X |
| Rodar | Espacio | botón redondo | B |
| Especial del arma | Q | botón redondo | Y |
| Lanzar el objeto en la mano | F | botón redondo | L1 |
| Tomar un frasco | R | botón redondo | R1 |
| Gestos | 1 a 5 | botón Gestos | botón Gestos |

Arriba: Mochila, Personajes, Gestos, Pelea o En paz. El botón "..." abre lo de prueba: hora, balas y cuadros por segundo.

## Qué hay
- **Pelea**: cinco corazones, rodar para esquivar, remate al tercer golpe seguido, caer y volver al inicio. **En paz** nadie te pega y no pegas.
- **Especiales**, se cargan pegando: ráfaga (gatillo), rayo (mango largo) y lluvia de flechas (arco).
- **Monedas y nivel**: rompiendo cosas, en el piso, en la prueba del patio, en la carrera y en la lluvia de bombas.
- **Mochila**: bomba, estrella (corres), hongo (creces), rosa, huevo (nace una gallina que te sigue), corazón, diamante. Se lanzan, se usan o se sueltan para otra persona.
- **Fuente**: deseos (siempre sale un personaje; las probabilidades están a la vista), llenar los frascos y pedir la lluvia de bombas.
- **Personajes**: 37. Se parte con tres y el resto sale de la fuente.
- **Lluvia de bombas**: cada vez caen más; quien queda de pie lleva la corona ese día.
- **Bruni** presta tres armas y las refuerza hasta +3 con monedas.
- **Patio**: muñecos, prueba de 20 segundos con medallas y tres cuervos jueces. Récords de todos los servidores.
- **Carrera de gallinas**: se elige una gratis y se ganan 15 monedas si llega primera. No se apuesta nada.
- **Secretos**: el escondite del día y lo que pasa al decirles algo lindo a las gallinas en el chat.
- **Se rompen y vuelven**: tinajas, huevos con cara, calabaza, colmena, canasto y farol viejo. También resbalín, hongo que salta, bancas y el árbol que abre los ojos con cuatro personas.

## Qué no está, y por qué
- Sonido.
- Los ocho puestos por abrir (se abren desde el calabozo), encargos, comerciante y barcaza (Mercadillo), la espada (Bosque), refuerzo más allá de +3 (cristales del calabozo), casas, mascotas, monturas, pesca y cocina. Dependen de zonas que todavía no se pasan o de arte prestado.
- La cara del mago en la lluvia: es una foto con permiso solo para la web.
- **Apostar a las gallinas**: Roblox prohíbe las apuestas, también las de mentira. Si algún día se venden monedas con Robux, hay que revisar además las normas de premios al azar para la fuente.

## Qué mirar
- El pixel: ¿se ve nítido y parejo al caminar?
- La noche: ¿alumbra como en las fotos? Los colores se ajustan en `src/client/Escena.luau`.
- Las balas: con 400, ¿baja de 50 cuadros por segundo?
- El árbol: de noche, acércate por la escalera.
- Los botones redondos en el celular: ¿alcanza el pulgar sin tapar la pelea?
- La pelea: ¿cinco corazones son pocos? ¿Las monedas salen muy rápido o muy lento? Los números están en `src/shared/Reglas.luau` y `src/shared/Perfil.luau`.
- Con amigos: en Studio, Test > Clients and Servers con 2 jugadores.

## Si no se ve nada
Abre View > Output y copia lo rojo. Lo más probable es que falte el permiso de imágenes: File > Game Settings > Security > Allow Mesh / Image APIs (pide guardar el juego en Roblox, puede quedar privado).
Para abrirlo al público conviene subir las imágenes a Roblox en vez de llevarlas dentro: gastan menos memoria en el celular.

## Para trabajar en ella
- `arte/exporta.py` recorta el dibujo propio de la Plaza web y escribe `src/shared/Cosas.luau` y `src/shared/Arte`. La gente es Pixel Plains de SnowHex, paquete comprado: lleva crédito, y falta leer su licencia antes de abrir el juego al público. Nada de otros juegos ni de Sprout Lands. `arte/arma.py` y `arte/extras.py` dibujan las armas, los gestos y los pedazos. `FOMES` y `CAMBIA`, en `exporta.py`, dicen qué personajes quedan fuera y qué piezas se cambiaron por otras mejores.
- `sh revisa.sh <carpeta herramientas>` revisa todo y arma `LaPlaza.rbxl`; con `fotos` al final, también dibuja las fotos. Por separado:
- `rojo build default.project.json -o LaPlaza.rbxl` arma el archivo. `rokit install` instala `rojo`, `lune` y `luau-lsp`.
- `lune run pruebas/reglas` prueba las reglas; `sh pruebas/todo.sh <lune> <Mini-API-Dump.json> <carpeta>` corre el juego sobre un Roblox simulado; `node pruebas/foto.mjs <carpeta>/<tramo> <carpeta de three>` lo dibuja (aproximado, no es Roblox).
