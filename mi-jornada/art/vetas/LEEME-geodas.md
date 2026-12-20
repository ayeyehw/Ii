# Vetas en geoda (minería con punto débil)

- `estilos.py geoda <mineral> <carpeta> todo` (Blender, Cycles): base, la luz de la grieta en 8 puntos, justo y 3 trizaduras (solo las grietas, para encima).
  Minerales: hierro, cobre, plata, obsidiana, lunar. Celda 44x44, pie en (22, 38).
- `pixelar.py <carpetas…> <salida>`: baja a pixel (paleta por mineral, contorno salvo en las trizaduras).
- `empacar.py <salida de pixelar> public/jornada/plaza/vetas.png`: filas = hierro, cobre, plata, obsidiana, lunar; 13 columnas.
- `veta3d.py` fue la primera maqueta (roca con grieta); `estilos.py` sin `todo` saca los tres estilos que se compararon.
