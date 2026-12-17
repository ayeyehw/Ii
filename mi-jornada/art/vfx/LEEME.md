# Pack de efectos (luz cálida), hecho en Blender

Cada efecto se arma en Blender en gris, por capas (el gris dice el tono), y después se pinta con los colores de cada mineral o bioma.

1. `python3 -m venv blenv && blenv/bin/pip install bpy==5.3.1 pillow numpy`
2. Render: `blenv/bin/python picar.py <golpe|romper|aura_obsidiana|aura_lunar> <carpeta>`; igual con `talar.py` (golpe, caida) y `armadura.py` (equipar, puesta_<mineral>).
3. Color: `python3 -I colorear_picar.py <renders> public/jornada/plaza <salida>` (y `colorear_talar.py`, `colorear_armadura.py`).

Hojas en `public/jornada/plaza/`:
- `golpe-veta.png` 48x48, 12 cuadros; `romper-veta.png` 64x56, 16; filas roca, cobre, plata, obsidiana, piedra lunar.
- `aura-veta.png` 32x40, 16 en bucle; filas obsidiana, piedra lunar.
- `golpe-arbol.png` 56x64, 14; `caida-arbol.png` 96x64, 24; filas pradera, bruma, ruinas (otoño).
- `armadura-equipar-{atras,frente}.png` 40x52, 18; `armadura-puesta-{atras,frente}.png` 32x40, 16 en bucle; filas cobre, hierro, plata, obsidiana, piedra lunar.
