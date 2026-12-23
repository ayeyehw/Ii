# Las murallas del Cabo Torreón. Uso: python3 muralla.py <salida>/muralla.png
# 16 columnas (vecinos: norte 1, este 2, sur 4, oeste 8) y 4 filas: sana, trizada, rota, con paño de cabo. Cuadros de 16×38; el piso va de y=22 a y=38.
import sys
from PIL import Image
C = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for k, v in dict(k='1b1c30', d='3a3f5f', m='5d6488', l='8791b4', L='b4bedb', w='dfe7f5', r='c53a4c', R='ef6a5c', o='7c2243', y='ffc84a', Y='fff0a0').items()}
o = Image.new('RGBA', (256, 152)); ALTO = 18
def bloque(v, fila):
    im = Image.new('RGBA', (16, 38)); p = lambda x, y, c: im.putpixel((x, y), C[c]) if 0 <= x < 16 and 0 <= y < 38 else None
    n, e, s, w = v & 1, v & 2, v & 4, v & 8; t0 = 22 - ALTO; f0 = t0 + 16  # la losa de arriba y, debajo, la cara de frente
    for y in range(t0, f0):
        for x in range(16): p(x, y, 'l')
    for y in (t0 + 7, t0 + 15):  # juntas de las losas de arriba, trabadas
        for x in range(16): p(x, y, 'm')
    for y in range(t0, t0 + 7): p(11, y, 'm')
    for y in range(t0 + 8, t0 + 15): p(4, y, 'm')
    for x, y in ((1, 1), (2, 1), (12, 1), (13, 1), (5, 9), (6, 9), (7, 9)): p(x, t0 + y, 'L')
    for y in range(f0, 38):  # ladrillos de la cara: hiladas de 5, junta corrida
        h = (y - f0) // 6; q = (y - f0) % 6
        for x in range(16):
            j = (x + (8 if h % 2 else 3)) % 11 == 0; p(x, y, 'd' if q == 5 or j else 'l' if q == 0 else 'm')
    for x in range(16): p(x, 37, 'k')
    if not s:  # almena de adelante: sobresale y da sombra a la cara
        for x in range(16): p(x, f0 - 1, 'L'); p(x, f0, 'd')
        for x in range(3, 13):
            for y in range(f0 - 7, f0 - 1): p(x, y, 'w' if y == f0 - 7 else 'L' if y < f0 - 4 or x == 3 else 'l')
            p(x, f0 - 1, 'm')
        for y in range(f0 - 6, f0): p(2, y, 'k'); p(13, y, 'k')
        for x in range(3, 13): p(x, f0 - 8, 'k')
    if not n:
        for x in range(16): p(x, t0, 'L')
        for x in range(3, 13):
            for y in range(t0 - 3, t0 + 1): p(x, y, 'w' if y == t0 - 3 else 'L')
            p(x, t0 - 4, 'k')
        for y in range(t0 - 3, t0): p(2, y, 'k'); p(13, y, 'k')
        for x in (0, 1, 14, 15): p(x, t0 - 1, 'k')
    arriba = t0 if not n else t0
    if not w:
        for y in range(arriba, 38): p(0, y, 'k'); p(1, y, 'L' if y < f0 else 'l')
    if not e:
        for y in range(arriba, 38): p(15, y, 'k'); p(14, y, 'm' if y < f0 else 'd')
    if fila == 3 and not s:  # paño con el galón de cabo
        for y in range(f0 + 1, 36):
            for x in range(4, 12):
                if y > 33 and abs(x - 7.5) < 35 - y + .5 - (y - 34): continue
                p(x, y, 'R' if x < 6 else 'r' if x < 11 else 'o')
        for x in range(4, 12): p(x, f0 + 1, 'y')
        for i in range(4):
            for z in (6, 10): p(4 + i, f0 + z - 3 + i, 'y'); p(11 - i, f0 + z - 3 + i, 'y')
    if fila in (1, 2):  # la grieta baja desde la almena; rota además le falta un pedazo
        g = [(6, 12), (7, 13), (7, 14), (8, 15), (7, 16), (6, 17), (6, 18), (7, 19), (8, 20), (9, 21), (9, 22), (10, 23), (9, 24), (9, 25)]
        for x, y in g: p(x, y, 'k'); p(x - 1, y, 'L')
        if fila == 2:
            for x, y in ((3, 20), (4, 21), (4, 22), (5, 23), (5, 24), (4, 25), (3, 26), (12, 14), (11, 15), (11, 16), (12, 17), (12, 26), (11, 27), (11, 28), (12, 29), (5, 6), (6, 7), (6, 8), (5, 9)): p(x, y, 'k'); p(x - 1, y, 'L')
            if not s:
                for y in range(f0 - 8, f0 - 1):
                    for x in range(9, 14): im.putpixel((x, y), C['l'] if y > f0 - 4 else C['m'])
                for y in range(f0 - 8, f0): p(8, y, 'k')
            for x in range(9, 13):
                for y in range(30, 34): p(x, y, 'k' if (x + y) % 4 == 0 else 'd')
    return im
for f in range(4):
    for v in range(16): o.paste(bloque(v, f), (v * 16, f * 38))
o.save(sys.argv[1], optimize=True)
