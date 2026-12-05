# Muebles isométricos (Blender → pixel art)

1. `bl_iso.py` modela cada mueble en Blender y lo renderiza en 4 direcciones (cámara isométrica 2:1, una casilla = rombo de 16×8 px, la escala de la plaza), más un ícono de ~16 px para la mochila y la tienda. Hace dos pasadas: colores planos por pieza y luz.
2. `tonos.py` junta las pasadas y pinta con la paleta de la plaza (`<mueble>.mats.json`: rampa de tonos y contorno por pieza; `linea: false` quita la línea interior; `ramp_on` y `borde_on` dan la lámpara prendida). Guarda el ancla: el píxel del centro de la huella.
3. `empaquetar.py` arma `public/jornada/casa/muebles.png` y `muebles.json` (`vistas`, `prendida` e `iconos`).

Consejos de escala: una casilla mide 0.5 m y el personaje 1 m (20 px). Lo de una casilla sale chico, así que va con formas de juguete (cajas redondeadas que llenen la casilla) y detalles grandes; las esferas se ven como manchas. Las alfombras van planas, sin línea interior, como un parche.

Retirado: la casa nueva es 3D (`public/jornada/casa/`) y sus íconos salen de `arte/iconos/`. Esto queda solo como respaldo del arte isométrico de antes.

```bash
pip install bpy   # Blender 5.3 como módulo de Python
python bl_iso.py -- sofa_gato /tmp/raw && python3 tonos.py sofa_gato /tmp/raw /tmp/px
python3 empaquetar.py /tmp/px ../../public/jornada/casa sofa_gato sofa_musgo puff_gato lampara_gato mesita_gato alfombra_gato \
  lampara_hongo mesa_tronco helecho alfombra_musgo sillon_huevo lampara_gallina mesa_granero alfombra_paja
```

La huella y las reglas (girar, mover, chocar) están en `lib/casa-core.mjs`.
