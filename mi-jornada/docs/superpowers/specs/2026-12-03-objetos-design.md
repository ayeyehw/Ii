# Sistema de objetos de La Plaza: diseño

Fecha: 2026-12-03 · Estado: aprobado por Alejandro

## Intención

La Plaza (`/jornada/plaza.html`, Mi Jornada, para el equipo de Chicken Love You) va a crecer hacia un MMO pequeño con tres pilares: terreno propio con granja y casa, mazmorras en grupo (estilo Soul Knight) y la plaza como centro social y de comercio. Este documento cubre solo el **primer pilar transversal: los objetos**. Todo lo demás (granja, casa, mazmorras, oficios) los va a producir o consumir.

Lo que pidió Alejandro:
- Muchos objetos, organizados como en WoW, no "un botón verde".
- Que conseguir algo tenga mérito y lo haga único.
- Que se puedan intercambiar y vender.
- Una interfaz "realmente genial y tranqui", limpia como la de WoW, que no se vea hecha por IA.

Lo que hace que valga la pena: que tu mochila cuente tu historia ("Espada del Halcón #12, encontrada por Diego") y que haya razones reales para comerciar con los compañeros.

## Objetivos

1. Un **catálogo de objetos con datos** (archivo en el repo), con la taxonomía aprobada (abajo), compartido por el servidor y el cliente.
2. **Cada objeto es una instancia** con número de serie por plantilla, calidad, estadísticas tiradas al azar, dueño, ligado e historial. Los materiales se apilan y no tienen historia individual.
3. **Mochila e inventario de verdad** que reemplazan las 6 casillas actuales; casillas de equipo (cabeza, hombros, pecho, manos, piernas, pies, capa, arma, mano secundaria, 2 anillos, collar, abalorio).
4. **Ventana de descripción** (tooltip) estilo WoW: nombre en el color de su calidad, tipo y casilla, estadísticas, conjunto, ligado, texto de ambientación, serie e historia, y precio de venta.
5. **Intercambio en persona** seguro: ventana con dos lados, ambos confirman, es atómico.
6. **Casa de subastas** en la plaza: publicar, buscar y filtrar por categoría y calidad, comprar al precio fijo y cobrar aunque estés desconectado. Comisión pequeña como sumidero de monedas.
7. **Vendedor** (NPC) que compra basura y objetos a precio fijo y vende consumibles básicos.
8. **Fuentes de objetos que existen hoy:** aparición en el mapa (ya existe), premios de los eventos (lluvia de bombas, carrera, huevos) y cofres nuevos escondidos en los mapas. Pesca y excavación quedan para después.
9. **Migración** de los perfiles actuales: el `inv` de nombres pasa a instancias, sin perder nada.
10. **Estadísticas que importan ya:** el combate de la plaza (golpe, bombas, espada) usa las estadísticas del equipo (ver Estadísticas). Así el equipo tiene un sentido antes de que existan las mazmorras.

## Fuera de alcance (por ahora)

- Granja, casa, muebles colocables, mazmorras, oficios y recetas (sí van en el catálogo como categorías, pero sin objetos jugables todavía, salvo lo que ya existe).
- Ver la armadura dibujada sobre el personaje (paper-doll). Por ahora solo el arma se ve (ya existe con la espada). Se decide aparte junto con la conversión de 3D a pixel.
- Engarces y encantamientos funcionales (el campo existe en la instancia, vacío).
- Comercio con dinero real.

## Lo que no puede pasar (anti-objetivos)

- **Duplicar o perder objetos.** Cada movimiento de un objeto (recoger, comerciar, subasta, vender, tirar) es una sola transacción en el servidor.
- **Interfaz con cara de IA:** nada de degradados morados, tarjetas redondeadas con sombra difusa, emojis como íconos, botones verdes genéricos ni texto en mayúsculas centrado por todos lados. La referencia es la interfaz de WoW traducida a pixel art (ver Interfaz).
- **Datos personales a la vista:** solo nombres de pila, como hoy. El historial del objeto muestra nombres de pila, no correos.
- **Que se sienta un pay-to-win:** ninguna estadística se compra con nada externo al juego.

## Restricciones

- Cloudflare Workers + Durable Object `PlazaRoom` (con SQLite, `new_sqlite_classes`), núcleo puro en `lib/plaza-core.mjs`, probado con `node --test` (57 pruebas hoy).
- El cliente es `public/jornada/plaza.js` (canvas pixel art con zoom entero, fuente Pixelify Sans, atlas de 24 px). Funciona en celular horizontal y en PC.
- Licencias de arte: Sprout Lands (no comercial, crédito a Cup Nooble), Pixel Plains (crédito a SnowHex).
- El chat de la plaza nunca se guarda.

## Enfoques considerados

- **A. Base SQL propia del Durable Object de la plaza (elegido).** Cada objeto es una fila; intercambio, subasta y venta ocurren en un solo hilo y en una transacción, así que no hay duplicados. Lo más rápido y simple. El código de objetos va en su propio módulo para poder sacarlo más adelante.
- B. Base D1 general de la app: consultable desde todo, pero cada acción es una llamada por red y los intercambios atómicos cuestan más.
- C. Durable Object aparte ("banco") para toda la economía: lo más ordenado a futuro, pero más piezas ahora sin casas ni mazmorras que lo justifiquen.

Alejandro eligió A.

## Taxonomía (aprobada)

```
Equipo        Armas (espadas, hachas, arcos, bastones, varitas, armas de fuego, escudos)
              Armadura (cabeza, hombros, pecho, manos, piernas, pies, capa)
              Accesorios (anillos, collares, abalorios)
Herramientas  azada, regadera, caña, pico, hacha de leña, red
Consumibles   Comida, Pociones, Pergaminos, Lanzables (bomba, fuego)
Materiales    Cultivos, Animales, Naturaleza, Monstruos, Refinados
Semillas y crías
Hogar         Muebles, Decoración, Paredes y suelos, Exterior
Apariencia    (cosmética, sin estadísticas)
Mascotas y monturas
Recetas
Gemas y encantamientos
Llaves y cofres
Coleccionables (incluye únicos 1 de 1)
Basura
```

Cada plantilla tiene: `id`, nombre, categoría y subcategoría, casilla (si es equipo), calidad base, apilable (máx.), ligado (`libre` | `al_recoger` | `al_equipar`), precio al vendedor, nivel de objeto, rangos de estadísticas, conjunto (opcional), texto de ambientación e ícono.

## Calidades

Gris (basura), blanco (común), verde (poco común), azul (raro), morado (épico), naranja (legendario). Los colores siguen la convención de WoW, ajustados a la paleta del juego. Los **únicos** (1 de 1) son legendarios con `unico: true`: el servidor nunca crea un segundo ejemplar.

## Instancias

Tabla `items`: `uid`, `tpl`, `serie` (n° por plantilla), `calidad`, `stats` (JSON), `sufijo` (por ejemplo "del Oso"), `dueño` (owner) o `null` si está en la subasta o en el suelo, `lugar` (`mochila` | `equipo:<casilla>` | `subasta` | `suelo` | `intercambio`), `casilla`, `cantidad` (apilables), `ligado_a` (owner o null), `creado`, `encontrado_por` (nombre de pila).
Tabla `items_hist`: `uid`, `cuando`, `evento` (encontrado, intercambiado, comprado, vendido), `de`, `a` (nombres de pila).
Tablas `subasta` (uid, vendedor, precio, publicado, vence) y `cobros` (owner, monedas o uid pendientes).

Los apilables (materiales, consumibles) son una fila por pila, sin serie ni historia.

## Estadísticas

Fuerza, Agilidad, Intelecto, Aguante, Crítico, Velocidad. Cada pieza de equipo tira valores dentro de los rangos de su plantilla, escalados por su calidad. Los sufijos al azar ("del Oso" = Fuerza + Aguante, "del Halcón" = Agilidad + Crítico, etc.) dan variedad a la misma plantilla.

Efecto en la plaza hoy: Aguante → corazones extra (máx. +3); Fuerza → daño del golpe y de la espada; Agilidad → velocidad de movimiento (tope pequeño); Crítico → probabilidad de golpe doble; Intelecto y Velocidad quedan reservados para las mazmorras. Los topes se fijan para que el combate de la plaza siga siendo juguetón y no se rompa.

## Interfaz

Referencia elegida por Alejandro: **Moonlighter** (la interfaz de WoW en CSS se veía "hecha por IA").
- La interfaz es **arte, no cajas**: el inventario es un **cuaderno abierto** dibujado en pixel art (`art/objetos/cuaderno.px.js`), con la mochila en la página izquierda y el personaje con su equipo en la derecha.
- **Misma escala de pixel que el juego.** Todo se pinta en un canvas a escala entera (pixeles físicos enteros por pixel del juego); nada de bordes CSS finos ni texto a otra escala.
- **Paleta corta:** papel crema, turquesa de acento, tinta oscura y la cinta roja.
- **Íconos en vez de palabras:** estadísticas en pestañas turquesa con ícono y número; categorías como marcadores con ícono; siluetas en las casillas de equipo vacías.
- **Descripción en un papelito recortado** (9-slice), con el nombre en el color de la calidad (versión oscura legible sobre papel) y botones de papel.
- El HUD del juego se oculta mientras el cuaderno está abierto. Después se pasa el HUD al mismo estilo (medallones, sin cajas).
- Maqueta jugable en la demo (`plaza-inv.js`): botón de la mochila o tecla I.

## Decisiones tomadas en la revisión (decididas por Claude; Alejandro puede corregirlas)

- **Espada de la piedra:** pasa a ser un único (1 de 1) con historia. Se mantiene lo que Alejandro pidió antes: si te noquean con ella, vuelve a la piedra. Ese regreso es un movimiento propio que queda en `items_hist` ("volvió a la piedra"), así que no cuenta como pérdida.
- **Ligados y suelo:** un objeto ligado no se puede tirar al suelo para que otro lo recoja; solo se puede vender al vendedor o destruir, con confirmación. Los objetos libres sí se tiran al suelo, como hoy. Que te noqueen no te quita nada más que la espada única.
- **Modo demo (`?demo`):** debe seguir funcionando. La lógica de objetos es pura y trabaja sobre un almacén con interfaz común: en memoria para la demo y las pruebas, SQL en el Durable Object.
- **Monedas:** pasan a la base SQL junto con los objetos, para que intercambio, subasta y vendedor muevan monedas y objetos en una misma transacción. El perfil sigue guardando el aspecto y lo demás. Los respaldos (`RESPALDOS.md`) se actualizan para incluir las tablas nuevas.
- **Objetos de hoy:**
  - bomba y fuego → Consumibles / Lanzables.
  - corazón (cura) → Consumibles / Pociones.
  - estrella (velocidad) y hongo (gigante) → Consumibles / Pociones.
  - rosa → Coleccionables (regalable).
  - diamante → Materiales / Naturaleza (gema).
  - huevo → Semillas y crías.
  - Los objetos migrados son apilables, así que no llevan serie.
- **Fuente de los deseos (decidido por Alejandro al aprobar):** sigue siendo solo de personajes; no da objetos.
- **De dónde sale el equipo:** lo que aparece suelto en el mapa da basura, comunes y materiales. Lo verde hacia arriba sale de cofres escondidos y premios de eventos. Así conseguir algo bueno tiene mérito.
- **Orden del trabajo:** primero servidor, protocolo y pruebas; la interfaz se construye después de que Alejandro elija entre maquetas.

## Lo que queda a criterio del constructor

- Cuántas plantillas trae la primera tanda (mínimo sugerido: ~60 entre armas, armaduras, accesorios, consumibles, materiales, coleccionables y basura, más 3 conjuntos y 3 únicos).
- Nombres, textos de ambientación y rangos exactos.
- Cómo se dibujan los íconos (pixel a mano con pxl o codixel, o 3D a pixel) mientras se vean como un solo estilo junto al arte actual.
- Tamaño de la mochila y la comisión de la subasta.
- Detalles del protocolo de mensajes entre el cliente y el servidor.
