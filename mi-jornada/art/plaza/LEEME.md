# Arte de la Plaza nueva

Todo se dibuja con código, a tamaño real, con una sola luz (arriba a la izquierda) y las mismas rampas de color.
Todavía no está conectado al juego: `public/jornada/plaza/nueva/` se puede ver con `escena.js`, pero `plaza.js` no lo carga.

## Archivos
- `lienzo.py`: el pincel (paletas, tejas, sillares, tablas, adoquines, follaje, contornos). Lo marcado con `luz=True` va a una lámina aparte y brilla de noche.
- `plano.py`: medidas del mapa (720×592), dónde va cada edificio, puesto y zona.
- `suelo.py`: pueblo al fondo, calle de arriba, escalera, adoquines, mosaico, jardineras, patio y pista.
- `edificios.py`, `fuente.py`, `puestos.py`, `salidas.py`, `juegos.py`, `cosas.py`: los dibujos.
- `mapa.py`: qué dibujo va en qué lugar (`COSAS`) y qué luz da de noche (`LUCES`).
- `junta.py`: arma la lámina con todo.
- `escena.py`: escena de prueba antigua, solo para mirar un dibujo suelto con personajes.

## Volver a generarlo
    python3 suelo.py ../../public/jornada/plaza/nueva   # unos 45 s: suelo.png, suelo-luz.png, rayos.png, rayos.json
    python3 junta.py                                     # unos 9 s: cosas.png, cosas-luz.png, cosas.json

## Cómo se usa la escena
    const plaza = await Plaza.carga('/jornada/plaza/nueva/', '/jornada/plaza/atlas');
    plaza.abiertos = new Set(['sopa', 'frascos']);        // vecinos que ya volvieron: abre su puesto, su farol y su rayo del mosaico
    plaza.dibuja(ctx, {w: 360, h: 240, vx, vy, t, hora, personas, palomas, extra, cuadro});
- `hora` va de 0 a 24: mueve cielo, sombras, neblina, faroles, luna y luciérnagas.
- `personas`: `{c, x, y, fila, col, m, z, luz}` con los cuadros de `atlas.png`; `luz` es la lucecita de quien juega.
- `extra`: `[dibujo, x, y, {f, m, z}]` para lo que se mueve (gallinas corredoras, rompibles). `cuadro`: fuerza el cuadro de algo fijo, por ejemplo `{partida: 1}`.
- Rompibles con tres cuadros (entero, trizado, casi roto): cajon, barril, calabaza, colmena, huevos, farolViejo.

## Para conectarla
- Vista propuesta: 360×240. En la calle de arriba la cámara sube unos 50 px para que se vean los techos y el cielo.
- Salidas: Huerto por la pérgola (42, 199), Bosque por los árboles (678, 200), Mercadillo por el arco (360, 584).
- Puertas: Fragua (172, 150), casitas (346, 157), café (576, 150). Resbalín (24, 256) para bajar y hongo (694, 254) para subir.
- El quiosco gallina (668, 511) reemplaza al tablón de apuestas; la carrera corre en la pista de verdad.
