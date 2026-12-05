# Ampliación de la casa — diseño

Estado: aprobado por Alejandro (5 de diciembre), con los precios 600 y 1.200.

## Para qué

La casa nueva ya funciona: una pieza de 10 × 10 que se decora con lo que compras. Tito dice en la bienvenida que «más
adelante, cuando la casa te quede chica, la ampliamos. ¡No va a ser gratis!». Esto cumple esa promesa: una meta larga
para gastar monedas, y una casa que se siente tuya porque creció contigo.

Alejandro lo pidió «como en Stardew»: piezas nuevas pegadas a la casa, todo junto, caminando de una a otra sin pantallas
de carga.

## Metas

- Dos ampliaciones, siempre en el mismo orden (como las mejoras de la casa de Stardew): una pieza a la derecha y después
  otra más a la derecha. La casa completa queda como tres piezas en fila.
- Se camina de una pieza a otra por un vano abierto en el muro, sin cortes; la cámara te sigue.
- Cada pieza tiene su propio papel mural y su propio piso.
- Se paga con monedas a Tito y la obra demora hasta el día siguiente; al volver, Tito te muestra la pieza nueva.
- Decorar funciona en cualquier pieza, y un mueble se puede llevar de una pieza a otra.

## Lo que no es

- No hay pieza de atrás ni sótano por ahora (con la cámara de frente, un muro delante de otra pieza la taparía).
- No hay nombres ni funciones por pieza (cocina, baño): son piezas libres para decorar.
- No se puede elegir dónde va la pieza ni su tamaño.
- No se agranda la pieza que ya tienes.

## Lo que haría que salga mal aunque funcione

- Que la casa vieja cambie: lo que ya pusiste se queda exactamente donde está.
- Que la obra se pueda saltar pagando más, o que se pague dos veces.
- Que en el celular la casa grande se vea chiquita o se ponga lenta.
- Texto de instrucciones en la pantalla o una interfaz que no sea la del kit pixel de la casa.

## Cómo se ve

Vista desde arriba (la cámara mira desde el frente, abajo en el dibujo):

```
        fondo (ventana en la sala)
  ┌──────────┬────────┬────────┐
  │          │        │        │
  │   SALA   │ PIEZA 2│ PIEZA 3│
  │  10 × 10 ·  8 × 10 ·  8 × 10│
  │          ·        ·        │   · = vano de 2 casillas
  │          │        │        │
  └───▓▓─────┴────────┴────────┘
     puerta
```

- La sala es la pieza de hoy, con su puerta y su ventana. Las piezas nuevas tienen 8 × 10 casillas y una ventana chica
  en el fondo.
- El vano entre piezas son dos casillas del muro, hacia el frente (j = 6 y 7), para que la cámara vea a través.
- Las casillas siguen la numeración de hoy: la sala va de i = 0 a 9. El muro entre piezas ocupa una columna de casillas
  (i = 10 y i = 19), con el vano en sus casillas j = 6 y 7; la pieza 2 va de 11 a 18 y la pieza 3 de 20 a 27. Así nadie
  atraviesa un muro, y nada de lo que ya está puesto se mueve. (Decisión técnica: un muro grueso, como en Stardew; el vano
  queda como un pasillo corto.)
- Lo que cuelga del muro derecho de la sala sigue en su lugar al ampliar, salvo lo que quede justo en el vano: eso vuelve
  a la mochila.

## Precio y obra

- Ampliación 1: 600 monedas. Ampliación 2: 1.200 monedas. (Mi propuesta: con 30 de bono diario y lo que se gana en la
  plaza, la primera es cosa de unas semanas. Son dos números en un solo lugar del código, fáciles de cambiar.)
- Se pide en el panel «Casas», en tu casa: un botón «Ampliar» que abre una charla con Tito con el precio y «¡Hagámoslo!»
  o «Más rato».
- Al pagar, la obra queda lista al cambiar el día (el mismo día que usa el bono diario). Mientras tanto, en el muro de la
  derecha se ve el vano tapado con tablas y un cartel de obra.
- La primera vez que entras con la obra lista: Tito te espera junto al vano, las tablas caen con polvo y sonido de obra, y
  te dice una frase corta. Después se va por la puerta, como en la bienvenida.

## Decorar

- Al tocar «Decorar», la vista se centra en la pieza donde estás. Con flechas pixel a los costados (◀ ▶) pasas a la pieza
  vecina; si llevas un mueble en la mano, se viene contigo.
- El papel y el piso que elijas se ponen en la pieza que estás mirando.
- Los cuadros cuelgan del fondo de cualquier pieza y de los costados, menos en el vano.

## Cómo se construye (resumen técnico)

- Servidor (`plaza-casas.mjs`): la casa guarda `nivel` (0, 1 o 2) y `obra` ({nivel, dia} o nada). Un mensaje
  `{t: 'ampliar'}` de la dueña o el dueño, dentro de su casa, cobra y anota la obra. Al entrar con el día cumplido, sube
  el nivel. `nivel` y `obra` se guardan con la casa en SQL.
- `casa-core.mjs`: la forma de la casa sale del nivel (`piezasDe(nivel)` → lista de piezas con su i inicial y su ancho,
  más los vanos). `canPlace`, `isFree` y los caminos usan esa forma en vez de un rectángulo, y los muros entre piezas
  bloquean el paso salvo en el vano.
- Papel y piso: el objeto aplicado guarda la pieza (`pieza: 0 | 1 | 2`); lo de hoy cuenta como pieza 0.
- Cuadros: `{muro, k, pieza}`; lo de hoy cuenta como pieza 0.
- Escena (`escena.js`): arma una pieza por cada una de la lista, con sus muros, y los muros entre piezas con su vano. La
  cámara se detiene en los bordes de la casa entera. La vista de decorar encuadra una pieza.
- Cliente: botón «Ampliar» en `casas.js`, charla de Tito con `charla.js`, flechas de pieza en decorar, la escena de la
  obra lista.

## Lo que queda al que lo construya

- Las tablas y el cartel de obra: cajas sencillas en el estilo de los muebles.
- La frase exacta de Tito al terminar la obra.
- El sonido de las tablas al caer (de los sonidos de obra ya probados).

## Opciones que miré

1. **Piezas en fila hacia el lado (la elegida).** Calza con la cámara de frente: los muros entre piezas quedan de
   costado y no tapan nada. Lo puesto no se mueve.
2. **Pieza detrás o sótano.** Es lo más parecido a Stardew, pero con la cámara de frente el muro del fondo tapa la pieza
   de atrás; habría que cortar muros al pasar. Queda para después.
3. **Agrandar la misma pieza.** Simple, pero no es «piezas nuevas» y cambia dónde está todo.
