# Arte de la Plaza nueva

Todo se dibuja con código, a tamaño real, con una sola luz (arriba a la izquierda) y las mismas rampas de color.
Todavía no está conectado al juego: `public/jornada/plaza/nueva/` se puede ver con `escena.js`, pero `plaza.js` no lo carga.

## La dirección de arte
- Un ánimo por lugar: dos o tres familias de color sobre una base ciruela oscura, más un acento. El dorado, el coral y el celeste se guardan para lo que importa.
- El piso va oscuro y tranquilo para que los personajes resalten. Nada de rayas de toldo, arcoíris, globos, banderines ni carruseles: lo vistoso sale del contraste y de la luz.
- Misterio y personalidad: siluetas torcidas, ojos en lo oscuro, cosas con cara (el reloj, la Fragua, el árbol dormido).
- `lienzo.tinta(hoja='…')` cambia rampas enteras; cada espacio la llama al empezar para tener su propio ánimo. La de la Plaza está al final de `plano.py`.
- Colores de cada lugar: Plaza malva y ciruela con plantas verdeazules, un solo árbol rosado y luz dorada. Bosque verde azulado de medianoche con un árbol magenta y brillo celeste. Huerto ámbar con sombras violetas. Mercadillo azul pizarra, vino y oro. Nido lila y rosado, con el coral solo para el Pollo.
- Cada espacio tiene un ser enorme que cambia de noche: el árbol abre los ojos, el molino abre el ojo, la barcaza abre la boca, la nube gallina mira con la luna.
- Para comprobar la calma de día: el color principal manda en dos tercios de la foto o más, y lo suelto no pasa del 12 %. La Plaza puede tener más, porque es el centro.

## Archivos
- `lienzo.py`: el pincel (paletas, tejas, sillares, tablas, adoquines, follaje, contornos). Lo marcado con `luz=True` va a una lámina aparte y brilla de noche.
- `plano.py`: medidas del mapa (720×592), dónde va cada edificio, puesto y zona.
- `suelo.py`: pueblo al fondo, calle de arriba, escalera, adoquines, mosaico, jardineras, patio y pista.
- `edificios.py`, `fuente.py`, `puestos.py`, `salidas.py`, `juegos.py`, `cosas.py`: los dibujos.
- `mapa.py`: qué dibujo va en qué lugar (`COSAS`) y qué luz da de noche (`LUCES`).
- `junta.py`: arma la lámina con todo.
- `piezas.py`: agua, caminos, rocas, pinos, helechos y otras piezas que comparten los espacios.
- `zona.py`: arma un espacio entero (`python3 zona.py bosque`) desde su archivo `z_<espacio>.py`.
- `escena.py`: escena de prueba antigua, solo para mirar un dibujo suelto con personajes.

## Volver a generarlo
    python3 suelo.py ../../public/jornada/plaza/nueva   # unos 30 s: suelo.png, suelo-luz.png, rayos.png, rayos.json
    python3 junta.py                                     # unos 9 s: cosas.png, cosas-luz.png, cosas.json
    python3 zona.py huerto [todo|suelo|cosas]            # unos 40 s: un espacio entero en nueva/huerto/

## Cómo se usa la escena
    const plaza = await Plaza.carga('/jornada/plaza/nueva/', '/jornada/plaza/atlas');
    plaza.abiertos = new Set(['sopa', 'frascos']);        // vecinos que ya volvieron: abre su puesto, su farol y su rayo del mosaico
    plaza.dibuja(ctx, {w: 360, h: 240, vx, vy, t, hora, personas, palomas, extra, cuadro});
- `hora` va de 0 a 24: mueve cielo, sombras, neblina, faroles, luna y luciérnagas.
- `personas`: `{c, x, y, fila, col, m, z, luz}` con los cuadros de `atlas.png`; `luz` es la lucecita de quien juega.
- `extra`: `[dibujo, x, y, {f, m, z}]` para lo que se mueve (gallinas corredoras, rompibles). `cuadro`: fuerza el cuadro de algo fijo, por ejemplo `{partida: 1}`.
- Rompibles con tres cuadros (entero, trizado, casi roto): cajon, barril, calabaza, colmena, huevos, farolViejo.

## El ambiente de cada lugar
La Plaza lo tiene en `DE_LA_PLAZA` (`escena.js`); cada espacio, en `EX` de su `z_<espacio>.py`. Lo que un espacio no define sale de `DE_UN_ESPACIO` y, si tampoco está ahí, de la Plaza.
- `cielo`, `aire`, `luna`: alto del cielo, sus colores de día y de noche, y dónde va la luna.
- `velo` tiñe la noche sin tocar lo encendido. `sol` alarga las sombras hacia un lado y `sombra` las oscurece.
- `bruma: [día, noche]`, `alba` (cuánta neblina queda al amanecer), `niebla: [y0, y1]`, `vineta: [día, noche]`.
- `caen`, `polen`, `luciernagas`, `mariposas`, `haces`, `humos`, `cuerdas`: lo que se mueve en el aire.
- `anima: {dibujo: [cuadros por segundo, cuadros, fase]}`; fase 1 los desordena y más de 1 hace una ola.

## Reglas que costaron
- De noche se sigue usando el dibujo de día más su lámina de luz. Si algo cambia de forma, lleva dos dibujos: uno con `d:1` y otro con `n:1`.
- Los radios y las posiciones de `LUCES` van en números enteros; con decimales aparecen rayitas.
- Una rampa nueva se agrega al final de `R` en `lienzo.py`, para no mover los números de las demás.
- En los `z_*.py` no se repite el nombre de una función.
- Un farol no tapa letreros, puertas ni mercadería, y frente a los puestos quedan 20 px libres.

## Dibujos con estados
- Mercadillo: `puesto0` a `puesto4` (0 cerrado, 1 abierto); `barco` 0 a 2 con `grua` mientras se construye y `barcoListo` al terminar; `letreroObra` según las ampolletas; de noche `barcazaN`, `mirada` y `rarezas`.
- Nido: `botin` (1 ya revisado), `trampilla` (1 abierta), `jueces` (0 quietos, 1 pestañeo, 2 graznido, 3 notas), `latas` (alarma), `huevo*` (se rompen en 4), y el Pollo dormido de noche en cuatro partes.

## Para conectarla
- Vista propuesta: 360×240. En la calle de arriba la cámara sube unos 50 px para que se vean los techos y el cielo.
- Salidas: Huerto por la pérgola (42, 199), Bosque por los árboles (678, 200), Mercadillo por el arco (360, 584).
- Puertas: Fragua (172, 150), casitas (346, 157), café (576, 150). Resbalín (24, 256) para bajar y hongo (694, 254) para subir.
- El quiosco gallina (668, 511) reemplaza al tablón de apuestas; la carrera corre en la pista de verdad.

## La Plaza ya está conectada al juego

- `lib/plaza-plano.mjs` dice por dónde se camina, las salidas, los asientos, los atajos (resbalín y hongo) y dónde aparecen las cosas. **Si mueves algo en el dibujo, muévelo también ahí**: `tests/plaza-plano.test.mjs` revisa que calcen.
- `public/jornada/plaza/nueva/escena.js` dibuja; `plaza.js` le pasa la gente y los efectos. Todo se arma en un lienzo de 2 px por píxel del mundo y se agranda una vez, para que ande fluido en celular.
- Los puestos parten cerrados (`abiertos` vacío) hasta que existan los vecinos rescatados.
- El Bosque también está conectado: su plano es `lib/plaza-bosque.mjs` (río, puentes, piedras, isla de la espada, hongos que lanzan). En `plaza.js`, `NUEVAS` dice qué mapas usan el dibujo nuevo.
- El Huerto también: `lib/plaza-huerto.mjs` (acequia, huertas, patio donde caen los huevos, túnel del maizal que sale por la bodega).
- El Mercadillo también: `lib/plaza-mercadillo.mjs` (tablas del muelle, vecinos, olla de Panchito). El barco y su letrero cambian con lo que donan entre todos (`S.pueblo.nivel`, 0 a 3), y los cinco puestos parten cerrados.
- El Nido también: `lib/plaza-nido.mjs` (piso, puente, podio, casa del Pollo). `polloDuerme`, `polloCabeza` y `alaAbraza` solo se ven de noche y sin nadie cerca; al despertar, el juego los esconde y pone al jefe.
