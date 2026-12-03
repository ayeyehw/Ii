# Muebles isométricos (Blender → pixel art)

1. `bl_iso.py` modela cada mueble en Blender y lo renderiza en 4 direcciones (cámara isométrica 2:1, una casilla = rombo de 16×8 px, la escala de la plaza). Hace dos pasadas: colores planos por pieza y luz.
2. `tonos.py` junta las pasadas y pinta con la paleta de la plaza (`<mueble>.mats.json`: rampa de tonos y contorno por pieza). Guarda el ancla: el píxel del centro de la huella.
3. `empaquetar.py` arma `public/jornada/casa/muebles.png` y `muebles.json`.

```bash
pip install bpy   # Blender 5.3 como módulo de Python
python bl_iso.py -- sofa_gato /tmp/raw && python3 tonos.py sofa_gato /tmp/raw /tmp/px
python3 empaquetar.py /tmp/px ../../public/jornada/casa sofa_gato sofa_musgo
```

La huella y las reglas (girar, mover, chocar) están en `lib/casa-core.mjs`.
