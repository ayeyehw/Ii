# El título del menú, letra por letra en píxeles: forma de la gótica "Jacquard" (OFL, ya viene dibujada en cuadrícula) y encima
# nuestro tallado: oro en cuatro bandas con una franja tramada donde se tocan, filo de luz arriba a la izquierda y borde de noche.
# Uso: python art/ui/titulo.py <jacquard-24-latin-400-normal.woff2> <salida.png> [texto]
import math, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from PIL import Image

fuente, salida = sys.argv[1], sys.argv[2]
texto = sys.argv[3] if len(sys.argv) > 3 else 'La Plaza'
ESP = 0  # espacio extra entre letras, en píxeles

def contornos(t, txt):
    gs, cm, xs, out = t.getGlyphSet(), t.getBestCmap(), 0, []
    for ch in txt:
        n = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[n].draw(pen); cur = []
        for op, a in pen.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op in ('closePath', 'endPath'): out.append([(x + xs, y) for x, y in cur])
        xs += gs[n].width
    return out, xs

t = TTFont(fuente); polys, ancho = contornos(t, texto); u = 0
for p in polys:
    for x, y in p: u = math.gcd(u, math.gcd(int(x), int(y)))
ys = [y for p in polys for _, y in p]; y1, y0 = max(ys) // u, min(ys) // u
W, H = ancho // u, y1 - y0

def dentro(px, py):  # regla de vueltas en el centro del píxel
    n = 0
    for p in polys:
        for (ax, ay), (bx, by) in zip(p, p[1:] + p[:1]):
            if (ay <= py) != (by <= py) and px < ax + (py - ay) * (bx - ax) / (by - ay): n += 1 if by > ay else -1
    return n != 0
M = {(i, j) for j in range(H) for i in range(W) if dentro((i + .5) * u, (y1 - j - .5) * u)}

hexa = lambda c: tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)) + (255,)
ORO = [hexa(c) for c in ('#fff8e0', '#f6e0a6', '#e0ba70', '#b98a48', '#80573a')]
NOCHE, BORDE = hexa('#12142a'), hexa('#3a3f6b')
m = 4; im = Image.new('RGBA', (W + 2 * m, H + 2 * m + 1)); px = im.load()
cerca = lambda i, j, r: any((i + a, j + b) in M for a in range(-r, r + 1) for b in range(-r, r + 1) if abs(a) + abs(b) <= r)
for j in range(-3, H + 4):
    for i in range(-3, W + 3):
        if (i, j) in M: continue
        if cerca(i, j, 1) or cerca(i, j - 1, 1): px[i + m, j + m] = NOCHE
        elif cerca(i, j - 2, 1): px[i + m, j + m] = NOCHE  # sombra corta hacia abajo
        elif cerca(i, j, 2) and j < H * .45: px[i + m, j + m] = BORDE  # y un filo de cielo por arriba
filas = sorted(j for _, j in M); a, b = filas[0], filas[int(len(filas) * .93)]  # las bandas van del techo a la línea base; la cola de la P queda en la más oscura
for i, j in M:
    v = max(0, (j - a) / (b - a)) * 3.5 + .2                     # la banda, de clara arriba a oscura abajo
    k = int(v); f = v - k
    if f > .74 and (i + j) % 2 == 0: k += 1              # la franja tramada entre dos bandas
    if (i - 1, j) not in M or (i, j - 1) not in M: k -= 1 # filo que mira a la luz
    elif (i + 1, j) not in M and (i, j + 1) not in M: k += 1
    px[i + m, j + m] = ORO[max(0, min(4, k))]
im = im.crop(im.getbbox()); im.save(salida); print(im.size, len(im.getcolors(9999)), 'colores')
