# Dibuja a mano, en pixel, el plano sobre el tablero de la mesa (lo de Blender queda como papel azul liso) y el rayo de la
# sacadora en cada cuadro. Uso: python3 -I planos.py <carpeta de pixelar>   (reescribe mesa.png e impresora_*.png)
import sys, glob
from PIL import Image
D = sys.argv[1]
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
im = Image.open(f'{D}/mesa.png').convert('RGBA'); px = im.load(); W, H = im.size
azul = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] and px[x, y][2] > px[x, y][0] + 60 and px[x, y][2] > px[x, y][1] + 20]
cols = [x for x in range(W) if sum(1 for (a, _) in azul if a == x) >= 6]  # solo las columnas del tablero (no los rollos)
x0, x1 = min(cols), max(cols); azul = [(x, y) for (x, y) in azul if x0 <= x <= x1]
y0, y1 = min(y for _, y in azul), max(y for _, y in azul)
dentro = set(azul)
P1, P2, P3, TZ, TZ2, CINTA = hx('#2a5cb8'), hx('#3a72cc'), hx('#4a86dc'), hx('#e8f4ff'), hx('#9cc8f4'), hx('#f2e2b0')
for (x, y) in dentro: px[x, y] = P2 if (y - y0) < (y1 - y0) * 0.5 else P1          # papel con un poco de luz arriba
for (x, y) in dentro:
    if (x - x0) % 4 == 0 and (y - y0) % 4 == 0: px[x, y] = P3                    # cuadrícula
def p(x, y, c=TZ):
    if (x, y) in dentro: px[x, y] = c
# la pistola de perfil, en líneas de tiza (la de latón de la propuesta)
gx, gy = x0 + 4, y0 + 3
cano = [(i, 0) for i in range(2, 15)] + [(i, 3) for i in range(5, 15)] + [(14, 1), (14, 2)]
cuerpo = [(1, 1), (1, 2), (1, 3), (1, 4), (2, 4), (3, 4), (4, 4), (2, 0)] + [(i, 5) for i in range(4, 9)]
cacha = [(1, 5), (0, 6), (0, 7), (0, 8), (0, 9), (1, 10), (2, 10), (3, 9), (3, 8), (3, 7), (4, 6)]
guarda = [(6, 6), (7, 7), (8, 6)]
for (dx, dy) in cano + cuerpo + cacha + guarda: p(gx + dx, gy + dy)
for i in range(3, 13, 2): p(gx + i, gy - 2, TZ2)                                  # cota
p(gx + 2, gy - 2); p(gx + 14, gy - 2)
for (dx, dy) in ((9, 1), (10, 1), (11, 1), (9, 2)): p(gx + dx, gy + dy, TZ2)      # la cápsula de salitre, marcada
# notas a mano y el cajetín
for k, largo in enumerate((6, 4, 5)): [p(x1 - 8 + i, y0 + 3 + k * 2, TZ2) for i in range(largo)]
for i in range(8): p(x1 - 9 + i, y1 - 3); p(x1 - 9 + i, y1 - 1)
for j in range(3): p(x1 - 9, y1 - 3 + j); p(x1 - 2, y1 - 3 + j)
for i in range(3): p(x1 - 7 + i * 2, y1 - 2, TZ2)
# cinta en las esquinas
for (cx, cy) in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)): px[cx, cy] = CINTA
im.save(f'{D}/mesa.png')
# el rayo rojo de la sacadora: del cabezal (amarillo latón) hacia la pieza, que va de izquierda a derecha
for f in sorted(glob.glob(f'{D}/impresora_*.png')):
    i = int(f.split('_')[-1][:-4]); n = len(glob.glob(f'{D}/impresora_*.png'))
    im = Image.open(f).convert('RGBA'); q = im.load(); W, H = im.size
    hueco = [(x, y) for y in range(H) for x in range(W) if q[x, y][3] and q[x, y][1] > q[x, y][0] + 25 and q[x, y][2] > q[x, y][0] + 25 and sum(q[x, y][:3]) < 330 and y > H * 0.35]
    hx0, hx1 = min(x for x, _ in hueco), max(x for x, _ in hueco); hy0, hy1 = min(y for _, y in hueco), max(y for _, y in hueco)
    import math
    k = i / max(1, n - 1); xl = round(hx0 + 2 + (hx1 - hx0 - 4) * (0.5 - 0.5 * math.cos(k * math.pi)))
    for x in range(hx0 + 1, hx1): q[x, hy0 + 1] = hx('#8892ae')                     # riel
    for (dx, dy) in ((-1, 1), (0, 1), (1, 1), (-1, 2), (0, 2), (1, 2)): q[xl + dx, hy0 + dy] = hx('#e2b040') if dy == 1 else hx('#805414')
    yb = hy0 + 3; ye = (hy0 + hy1) // 2 + 1
    for y in range(yb, ye): q[xl, y] = hx('#ff5a4a') if y % 2 else hx('#ffb0a0')
    for (dx, dy) in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)): q[xl + dx, ye + dy] = hx('#fff0e0') if (dx, dy) == (0, 0) else hx('#ff7a5a')
    im.save(f)
print('ok', (x0, y0, x1, y1))
