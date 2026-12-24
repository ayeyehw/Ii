# Salas especiales del calabozo

`especiales.py` dibuja por código los muebles de las salas que no son pelea (entrada, altar, desafío, trato, jaula y secreta) de las
cuatro etapas, más los ruedos del piso. Usa el lienzo de `art/catedral/sala.py` (`Lienzo`, materiales de 5 colores, luz de arriba a la izquierda).

```
cd art/calabozo && python3 -B especiales.py /tmp/esp > /tmp/esp/tabla.txt
```

Salen `especiales.png` (muebles) y `suelos.png` (ruedos, alfombra y cubiertos) con la tabla de recortes. Se copian a
`public/jornada/calabozo/especiales.png` y `public/jornada/calabozo/especiales-suelos.png`; los recortes van en
`lib/plaza-salas-especiales.mjs` (`HOJA_ESP`).

- Qué hay en cada sala, dónde va y qué dice: `lib/plaza-salas-especiales.mjs` (`ESPECIALES`, `LEE`, `CORDIAL`).
- Cómo se mueve y suena: `public/jornada/calabozo-especiales.mjs` (llamas, vapor, espejo, gong, mecedora, Cordial).
- Cordial es quien ofrece los tratos. Es la misma persona en todas las etapas; cambia lo que comenta.
- Reglas: contorno del color más oscuro de cada material (nunca negro puro), una sola luz, 5 tonos por material y todo a la
  medida del personaje (unos 17 px).

## Muebles sueltos para las salas de pelea
La lista de recortes y de cuánto estorba cada uno está en `lib/plaza-muebles.mjs` (`HOJA_ESP` y `CAJA`): cualquier sala de cualquier etapa los puede usar.
Las piezas que se repiten en una misma sala tienen variantes para que no parezcan calcadas: tres literas (`litera`, `litera1` con alguien durmiendo, `litera2` con ojos debajo),
tres lápidas y dos tendales (`tendal1` es la bata del Rey). El cañón se dibuja y se dispara en `public/jornada/calabozo-canon.mjs`.
