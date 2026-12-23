# Enemigos nuevos del calabozo

Catedral: monaguillo con campana y vitral roto. Cripta: sepulturero y mano de tumba. Usan las piezas de `../criaturas`.

1. `python enemigos.py <monaguillo|vitral|sepulturero|mano> lado <carpeta>/<nombre>` (Python con `bpy`). Con `SOLO=sale` en el entorno, solo esa animación.
2. `python3 pixelar.py <carpeta>`: deja cada cuadro en `px/` (56×44, pie en 28, 35) y una hoja para mirar en `hoja.png`.
3. `python3 hoja.py <carpeta>/px ../../public/jornada/calabozo/enemigos.png`: arma la hoja del juego (una fila por animación; las filas están en `lib/calabozo-enemigos.mjs`).

Los sonidos (`calabozo/x-e-*.mp3`) se hicieron con ElevenLabs; el de la mano que sale es una mezcla de otros dos.

## Los de siempre, rehechos

`zombi`, `corredor`, `bruto`, `bomba`, `craneo`, `limo`, `gargola`, `duende` (antes, un zombi teñido de colores) y `arquero`, `escudero`, `francotirador`, `brujo`, `invocador` (antes, un soldado teñido). Piensan igual que siempre en `calabozo.js`; el dibujo y las filas están en `lib/calabozo-enemigos.mjs` (`CLASICOS`). `hoja.py` imprime las filas al armar la hoja.

`pilar` (P) y `ojo` (O) son los de la Catedral que antes venían de una hoja prestada; piensan en `calabozo.js` (`iaPilar`, `iaOjo`).

## La tropa del Cabo Torreón

`guardia` (D), `artillero` (A) y `corneta` (N): casaca roja, botones de oro y paños del castillo. Piensan en `lib/calabozo-enemigos.mjs`.

`cuartel.py` arma `public/jornada/calabozo/fortaleza/cosas.png`: dianas, armeros, balas, pendones, el rastrillo y la tabla del puente de las salas de la Fortaleza (medidas en `lib/plaza-salas-fortaleza.mjs`).

## Premios de la Fortaleza
`premios.py` arma el caballito (`plaza/monturas.png`), la almena (`casa/iconos.png`) y el cañón de mano (`plaza/pistolas.png`, fila 5, e ícono en `plaza/objetos.png`) desde los renders: `python3 art/enemigos/premios.py <renders> public/jornada`, con `cab/`, `alm/` y `can/` dentro de `<renders>`.
