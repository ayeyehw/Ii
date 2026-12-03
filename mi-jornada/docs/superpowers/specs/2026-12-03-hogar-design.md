# El hogar de La Plaza: diseño (fase 1, "Tu casa de verdad")

Fecha: 2026-12-03 · Estado: aprobado por Alejandro ("hazlo")

## Intención

Alejandro pidió armar el hogar "como si fueras el creador de Habbo, Club Penguin y Animal Crossing haciendo mi juego". La idea en una frase: **en la plaza ganas monedas jugando con tus compañeros, y en tu casa las conviertes en algo tuyo que los demás vienen a ver.**

De cada juego se toma lo que lo hace bueno, traducido a nuestro mundo:
- **Habbo:** cuartos que se visitan en vivo; muebles con número de serie que valen algo; muebles que se prenden.
- **Club Penguin:** el ciclo jugar → monedas → catálogo → decorar → abrir tu casa; la lista de casas abiertas.
- **Animal Crossing:** tienda que cambia cada día, colecciones, paredes y suelos, y la casa que crece contigo sin niveles.
- **Nuestro:** la colección Gato (el sofá gato que a Alejandro le gustó), la Gallina de Chicken Love You y el Musgo del bosque.

## Fases

1. **Tu casa de verdad (este documento).**
2. Casa viva: gallina mascota, cosas en la pared y sobre mesas, radio, luz según la hora y lluvia en la ventana, regalos en el buzón, rarezas de edición limitada.
3. Crece: ampliar el cuarto, más cuartos y jardín conectado a la granja, puntaje del hogar.

## Objetivos de la fase 1

1. **La casa vive en el servidor de la plaza**, en la misma base que las monedas y los objetos. Entras desde cualquier dispositivo y está igual.
2. **Los muebles son objetos del catálogo**, con número de serie e historial ("Sofá gato #3"), categoría Hogar. Comprar, colocar, mover, girar y guardar son operaciones del servidor: nada se duplica ni se pierde.
3. **Visitas en vivo:** en una casa ves a los demás caminar, sentarse y hablar. El chat no se guarda, igual que en la plaza.
4. **Casa abierta o cerrada.** La dueña o el dueño decide; si la cierra o saca a alguien, esa persona vuelve a su propia casa con un aviso.
5. **Lista de casas** (la de cada quien primero, luego las abiertas), con el nombre de pila, cuánta gente hay y sus corazones.
6. **Corazones:** cada visita puede dar un corazón al día a cada casa.
7. **Tienda de muebles** con monedas de la plaza: cada día trae 6 muebles, 2 paredes y 2 suelos distintos (igual para todos ese día).
8. **Paredes y suelos** se aplican desde la bandeja; el que estaba vuelve a la mochila.
9. **Lámparas que se prenden** (cualquiera en la casa puede prenderlas y apagarlas; todos lo ven).
10. **Unos 12 muebles nuevos** en Blender con la línea del sofá gato, en 3 colecciones (Gato, Musgo, Gallina), más 4 paredes y 4 suelos.
11. **Kit de bienvenida:** la primera vez que entras, tu casa ya trae el sofá gato, la lámpara gato y la alfombra gato colocados.
12. **Puerta en la plaza:** el camino de arriba de la plaza lleva a "Casas".
13. **Demo con bots** (`casa.html?demo`): compañeros de mentira visitan tu casa, se sientan, hablan, prenden lámparas y dan corazones.

## Fuera de alcance (fases siguientes)

Mascota, objetos de pared y sobre mesas, acostarse en camas, radio, luz por hora y clima en la ventana, buzón y regalos, ediciones limitadas, intercambio y venta de muebles, ampliar el cuarto, puntaje del hogar, otros cuartos.

## Lo que no puede pasar (anti-objetivos)

- **Duplicar o perder muebles o monedas.** Cada compra o cambio es una sola operación del servidor, en el mismo bloque de escritura que hoy usan los objetos.
- **Datos personales a la vista.** El navegador nunca recibe el owner (correo). Las casas se identifican con un id al azar y muestran solo el nombre de pila.
- **Textos guardados.** No hay libro de visitas ni notas: el chat de las casas tampoco se guarda. Los corazones son el único rastro de una visita.
- **Romper la plaza.** Ninguna regla de la plaza (combate, objetos en el suelo, eventos) corre dentro de una casa: en casa no se pelea.
- **Que se vea hecho por IA.** Mismo pixel art de la plaza, papel crema y tinta; el catálogo es un cuaderno dibujado como el inventario.

## Restricciones

- Durable Object `PlazaRoom` con SQLite; núcleo puro (`lib/plaza-core.mjs`) probado con `node --test`.
- Casillas isométricas de 16×8 px (la escala de la plaza), personajes del atlas de 24 px.
- Arte de muebles con el proceso de Blender a pixel (`arte/muebles/`), con la paleta del juego.
- El modo demo sigue funcionando sin servidor (el núcleo corre en el navegador).

## Enfoques considerados

- **A. La casa dentro del servidor de la plaza (elegido).** Cada casa es un "mapa" más de la misma sala (`casa:<id>`), con sus muebles en la misma base de objetos y monedas. Comprar o colocar un mueble es una sola transacción; visitar reutiliza la conexión, el chat y la presencia de la plaza.
- B. Un servidor (Durable Object) por casa: escala mejor, pero mover monedas y muebles entre servidores sin duplicar es mucho más difícil, y el equipo es chico.
- C. Dejar la casa en el navegador y solo comprar en el servidor: lo más barato, pero sin visitas ni casa de verdad.

## Cómo funciona

### Casas
Registro por persona (`casas` en SQL: `id`, `owner`, `data` JSON): `{id, owner, nombre, w: 10, h: 10, door: [0, 6], abierta, corazones, likes: {day, de: [owner…]}}`. El id es al azar (8 hex). Se crea la primera vez que la persona entra a su casa, con el kit de bienvenida ya colocado.

### Muebles en la mochila y en la casa
Los muebles siguen en el libro de objetos de su dueño (`items`). Nuevos lugares de un objeto:
- `casa`: colocado, con `pos: [i, j, dir]` y `on` (lámparas).
- `pared` y `piso`: la pared y el suelo aplicados (máximo uno de cada uno).
Los objetos colocados o aplicados no ocupan lugar en la mochila (30 casillas).

### Catálogo
Plantillas con `cat: 'hogar'`, `sub` (`muebles`, `decoracion`, `paredes`, `suelos`), `costo` (precio en la tienda), `precio` (lo que pagaría el vendedor, ¼), `col` (colección) y `casa`: `{fp: [ni, nj], sentar?, alfombra?, luz?}` para muebles, o `{pared|piso: estilo}` para paredes y suelos. `casa-core.mjs` toma la información de los muebles del catálogo (una sola fuente).

### Posición dentro de una casa
Coordenadas de casa: `x = i·16`, `y = j·16` (16 unidades por casilla, enteros). Se puede pisar una casilla dentro del cuarto que esté libre o tenga una alfombra. Sentarse es pedir una casilla de un mueble con `sentar` que esté cerca y desocupada.

### Mensajes nuevos
- Al conectarse con `?casa=<id|mia>` se entra directo a esa casa (si no se puede, a la propia).
- `casa {id}` cambia de casa; `casas` pide la lista; `tienda` pide la tienda del día; `comprar {tpl}`.
- Dueño en su casa: `poner {uid, i, j, dir}`, `mover {uid, i, j, dir}`, `quitar {uid}`, `pintar {uid}`, `despintar {k}`, `abrir {abierta}`, `echar {id}`.
- Cualquiera en la casa: `prender {uid}`, `sentar {uid, i, j}`, `corazon`, más `move`, `say`, `emote` y `look` de siempre.
- El servidor responde con `hello` (con `casa`: el cuarto, los muebles y la gente), `mueble`, `quitar`, `cuarto`, `luz`, `corazones`, `fuera` y `me` (monedas y mochila).

### Cliente
`casa.html` se conecta a la plaza con `?casa=`. La bandeja muestra los muebles, paredes y suelos de tu mochila. El catálogo de la tienda es un cuaderno dibujado como el inventario. Arriba: nombre de la casa, corazones, abrir o cerrar (dueño) o dar corazón (visita). Abajo: Casas, Tienda, chat.

El orden de dibujo se corrige con cajas isométricas (lo que queda detrás de un mueble largo se dibuja antes), y las alfombras se dibujan en el piso.

## Decisiones tomadas por Claude (Alejandro puede corregirlas)

- Kit de bienvenida: sofá gato, lámpara gato y alfombra gato, ya colocados.
- Precios en la tienda: alfombras y plantas 35 a 40, lámparas 50, mesas 45, asientos chicos 40 a 70, sofás 120, paredes y suelos 30. El regalo del día da 30, así que se compra más o menos un mueble al día.
- Máximo 12 personas en una casa.
- Echar a alguien le cierra tu casa por 10 minutos solo a esa persona.
- Las lámparas las puede prender cualquiera que esté en la casa.
- En una casa no se pelea, no se lanzan cosas, no se tiran objetos al suelo y no nacen gallinas.

## Lo que queda a criterio del constructor

Formas exactas de cada mueble, nombres y textos, patrones de paredes y suelos, la animación de la tienda y los detalles del protocolo que no cambien lo de arriba.
