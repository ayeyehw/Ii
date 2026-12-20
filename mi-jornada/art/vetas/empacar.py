# Junta los cuadros pixelados de las geodas en una hoja: filas = minerales, columnas = base, luz 0-7, justo, trizaduras 1-3.
# Uso: python3 -I empacar.py <carpeta con un subdirectorio por mineral> <salida.png>
import sys, os
from PIL import Image
D, OUT = sys.argv[1], sys.argv[2]
FILAS = ['hierro', 'cobre', 'plata', 'obsidiana', 'lunar', 'calamina', 'sanguina', 'grieta']
COLS = ['base'] + [f'luz_{i}' for i in range(8)] + ['justo', 'triz_1', 'triz_2', 'triz_3']
C = 44
hoja = Image.new('RGBA', (C * len(COLS), C * len(FILAS)), (0, 0, 0, 0))
for j, m in enumerate(FILAS):
    for i, n in enumerate(COLS): hoja.alpha_composite(Image.open(os.path.join(D, m, n + '.png')).convert('RGBA'), (i * C, j * C))
hoja.save(OUT); print(hoja.size)
