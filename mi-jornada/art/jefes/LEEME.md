# Jefes del descenso
El Rey Huesardo (Cripta), el Cabo Torreón (Fortaleza) y el Chef Tizón (Infierno). Personajes propios, modelados por código en Blender.
- `jefes.py`: cuerpos, dos fases, retratos y lo que tiran. `python3 jefes.py <rey|torre|chef><1|2|r> lado <carpeta>`; con `SOLO=salto,muere` dibuja solo esas animaciones.
- `pixelar.py <carpeta> public/jornada/calabozo/jefes`: baja todo a pixel. Cuadros de 80×72, pies en (40, 58), mirando a la derecha.
- Cómo piensan, qué dicen y cómo se dibujan: `lib/calabozo-jefes.mjs`. Kiki tiene lo suyo en `../catedral/`.

## Rey Huesardo rehecho
- El Rey usa cuadros más grandes que los demás: 128×116, pies en (64, 92).
- `rey-cosas.py`: las manos, la tumba, el trono, el perrito (filas 33 a 35 de `plaza/mascotas.png`) y el ícono del trono para la casa. Una pasada por cosa con `SOLO=mano|tumba|trono|perro|icono`; `bajar <carpeta> <salida>` las pasa a pixel.
- La pelea vive en `lib/calabozo-rey.mjs`; lo que suelta cada jefe, en `lib/plaza-trofeos.mjs`.

## Pollo de Hule (jefe semanal del Nido)
- `pollo.py <pollo1|pollo2|cosas> lado <carpeta>`: normal, furia, y los polluelos calavera con lo que deja al saltar. Cinco direcciones por animación; las de la izquierda se espejan.
- `pollo-pixelar.py <carpeta> public/jornada/plaza/pollo`: cuadros de 92×120, pies en (46, 102).
- Las reglas viven en `lib/plaza-jefe.mjs` y cómo se dibuja en `public/jornada/plaza-pollo.mjs`. Reemplaza el arte prestado que había en `plaza/temporal/`.

## Cabo Torreón rehecho
- Cuadros de 128×116 como el Rey, con la fila nueva `muralla` (pega con los puños y suben las murallas).
- `muralla.py <salida>`: los bloques del laberinto, uno por combinación de vecinos y cuatro estados.
- La pelea vive en `lib/calabozo-torre.mjs`: planos del laberinto, desfiles y cómo se dibujan.

## El Rey en bata y Fémur (segunda vuelta)

`rey-bata.py` modela al Rey en bata, con gorro de dormir y pantuflas, y a Fémur, su perro esqueleto. La bata es la que cuelga en el lavadero de la Cripta
("Una bata enorme. En la etiqueta dice: REY."): roja, con ribetes, cinto y botones de oro. El gorro es morado con pompón dorado para que no parezca navideño.

- Dibujar en grande: `python3 -B rey-bata.py <rey1|rey2|reyr> lado <carpeta>/<rey1|rey2|reyr>`. `SOLO=lanza,vuela` dibuja solo esas animaciones y `SOLO=lanza3` un cuadro.
- Pasar a pixel: `python3 -B rey-bata.py bajar <carpeta> ../../public/jornada/calabozo/jefes`.

| Hoja | Cuadro | Filas |
|---|---|---|
| `rey2.png` | 128×116, pies en (64,92) | quieta, lanza, correa, enredo, tumbado, descalzo, vuela, salta, monta, muere; después las mismas en la segunda fase |
| `femur.png` | 128×116, pies en (64,92) | anda, corre, roe, aulla, cola (seis miradas según el rumbo), mareo, frena |
| `rey2-caras.png` | 150×160 | habla ×2, cansado, susto, segunda fase ×2 |
| `huesote.png`, `pantufla.png` | 36×36 y 28×28 | seis cuadros girando |

La pelea está en `lib/calabozo-bata.mjs` y la regla de cuándo vuelve cambiado, en `lib/calabozo-vueltas.mjs`.

## Los cuatro jefes nuevos (uno más por zona)

`base.py` es la cabecera común: `modelo('ancho, alto, (pie x, pie y), px por unidad')` deja listas las piezas y `pixel(carpeta, ancho, alto)` las baja a píxel.
Cada guion se usa igual: `python3 -B <guion>.py <qué> lado <carpeta>/<qué>` dibuja en grande (con `SOLO=nombre3,otro0` solo esos cuadros) y `python3 -B <guion>.py bajar <carpeta> ../../public/jornada/calabozo/jefes` arma las hojas.

| Guion | Quién | Hojas |
|---|---|---|
| `gusano.py` | Don Largo, el enterrador, y Don Corto (Cripta) | `gusano.png` 80×80, pies (40,62): cabeza, traje, costilla, farol, ataúd, pala, cabeza de Don Corto y con dos sombreros, cinco rumbos cada una; `lapidas.png` 48×56; `gusano-caras.png` |
| `capitan.py` | Capitán Salva y Berta (Fortaleza) | `capitan.png` montado, `berta.png` sola, `alabarda.png` a pie; 128×124, pies (64,100); `capitan-caras.png` |
| `angel.py` | Vitriel (Catedral) | `angel.png` 184×152, pies (92,122); `angel-caras.png`; el marco de los vitrales |
| `demonio.py` | El Hambre (Infierno) | `demonio.png` 288×236, mentón en (144,218); `demonio-mano.png` 144×160, muñeca en (72,142). Las pupilas las dibuja el juego, para que te sigan |
| `vidrios.py` | Vitrales y balas | `vitrales.png` 64×96, pies (32,84): fila 0 dormidos, 1 mirando, 2 trizaduras y rotos, 3 vacíos (su santo ya saltó); `clavo`, `fatuo`, `balin`, `granbala`, `pluma`, `plumar`, `astilla`, `brasa`, `pagina` |
| `santos.py` | Los cuatro santos de los vitrales, recortados del mismo vidrio | `../../public/jornada/calabozo/bichos/santo.png` 56×44, pie (28,35): cinco filas por santo (quieto, anda, avisa, pega, muere) en el orden campana, llave, libro, vela |
| `foso.py` | La sala que rompe el demonio | `foso.png` 608×416, `foso-muros.png`, `foso-pedazos.png` 168×128 (centro del pedazo en (84,56)), `foso-lava.png` 96×96 que calza |
