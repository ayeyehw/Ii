# Arte de la Catedral

Todo es propio y sale de código. Va a `public/jornada/calabozo/catedral/`.

- `sala.py <carpeta> [salas]`: los siete fondos de 384×224 (nave, vitrales, biblioteca, campanario, abismo, jefe, fuente) y las puertas. Es un mapa de alturas iluminado desde arriba a la izquierda; la luz de cada vitral se tiende sobre el piso.
- `cosas.py <carpeta>`: columna, campana, fuente, balas y estallidos, con el mismo lienzo.
- `kiki.py <1|2|retrato> lado <carpeta>/<1|2|retrato>` (Python con `bpy`): la jefa, su segunda fase y las doce caras del diálogo. `SOLO=corte` hace solo esa animación. Después, `pixelar_kiki.py <carpeta> <salida>` arma `kiki.png` (cuadros de 72×64, pies en 36, 50) y `kiki-caras.png` (12 de 150×160).
- `muebles.py <carpeta>`: los muebles de las salas hechas a mano (`muebles.png`), el piso sin luz (`sala-vigilia.png`) y los haces sueltos (`haces.png`). La tabla que imprime va en `HOJA_CAT` (`lib/plaza-salas-catedral.mjs`).
- El pilar vivo y el ojo alado están en `../enemigos` (`pilar`, `ojo`) y en la hoja de enemigos.

Las voces de Kiki siguen siendo las del prototipo (`calabozo/temporal/catedral/voz-*.mp3`).

## Ikik, el reflejo de Kiki (segunda vuelta; solo el arte, la pelea falta)

- `ikik.py <1|2|retrato|espejo> lado <carpeta>/<1|2|retrato|espejo>`: usa el esqueleto y las poses de `kiki.py`. En la primera fase es de vitral (falda, coletas y halo en pedazos sueltos, sin piernas ni sombra);
  en la segunda ya está entera y con alas de espejo. `SOLO=corte,rie` dibuja solo esas animaciones.
- `pixelar_ikik.py <carpeta> <salida>`: `ikik.png` e `ikik-caras.png` (igual que las de Kiki), `espejo.png` (vidrio, marco y marco roto, 64×88 con los pies en 32,76), `esquirla.png`, `gato2.png` y `aro2.png`.
