# Arte de la Catedral

Todo es propio y sale de código. Va a `public/jornada/calabozo/catedral/`.

- `sala.py <carpeta> [salas]`: los siete fondos de 384×224 (nave, vitrales, biblioteca, campanario, abismo, jefe, fuente) y las puertas. Es un mapa de alturas iluminado desde arriba a la izquierda; la luz de cada vitral se tiende sobre el piso.
- `cosas.py <carpeta>`: columna, campana, fuente, balas y estallidos, con el mismo lienzo.
- `kiki.py <1|2|retrato> lado <carpeta>/<1|2|retrato>` (Python con `bpy`): la jefa, su segunda fase y las doce caras del diálogo. `SOLO=corte` hace solo esa animación. Después, `pixelar_kiki.py <carpeta> <salida>` arma `kiki.png` (cuadros de 72×64, pies en 36, 50) y `kiki-caras.png` (12 de 150×160).
- `muebles.py <carpeta>`: los muebles de las salas hechas a mano (`muebles.png`), el piso sin luz (`sala-vigilia.png`) y los haces sueltos (`haces.png`). La tabla que imprime va en `HOJA_CAT` (`lib/plaza-salas-catedral.mjs`).
- El pilar vivo y el ojo alado están en `../enemigos` (`pilar`, `ojo`) y en la hoja de enemigos.

Las voces de Kiki siguen siendo las del prototipo (`calabozo/temporal/catedral/voz-*.mp3`).
