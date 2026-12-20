# Pasa los cuadros grises de balas.py a los colores de cada arma y los arma en una hoja: plaza/remache-fx.png.
# Filas (mirando a la derecha): pistola 4x(24x16), escopeta 4x(16x12), fusil 4x(48x16), fogonazo latón,
# sanguina y grieta 3x(24x24). Uso: python3 art/remache-fx/colores.py <carpeta de cuadros> <png de salida>
import sys
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
# del más brillante al más oscuro: brillo, claro, medio, oscuro (el oscuro hace de contorno)
PAL = {'laton': ['#ffffff', '#fff4c0', '#ecb440', '#4a3a10'], 'sang': ['#ffffff', '#ffd0d6', '#ff3a4a', '#3e0812'], 'grieta': ['#ffffff', '#7af2ea', '#ff5ae6', '#2a1c4a']}
NIV = [1.0, 0.72, 0.45, 0.22]
def color(im, pal):
    im = im.convert('RGBA'); o = Image.new('RGBA', im.size, (0, 0, 0, 0)); p = im.load(); q = o.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            if a < 110: continue
            v = r / 255; i = min(range(4), key=lambda k: abs(NIV[k] - v)); q[x, y] = hexa(PAL[pal][i]) + (255,)
    return o
FILAS = [('pistola', 'laton', 24, 16, 4), ('escopeta', 'sang', 16, 12, 4), ('fusil', 'grieta', 48, 16, 4),
         ('fogonazo', 'laton', 24, 24, 3), ('fogonazo', 'sang', 24, 24, 3), ('fogonazo', 'grieta', 24, 24, 3)]
hoja = Image.new('RGBA', (192, sum(f[3] for f in FILAS)), (0, 0, 0, 0)); y = 0
for ef, pal, w, h, n in FILAS:
    for i in range(n): hoja.paste(color(Image.open(f'{SRC}/{ef}{i}.png'), pal), (i * w, y))
    y += h
hoja.save(OUT, optimize=True); print('ok', hoja.size)
