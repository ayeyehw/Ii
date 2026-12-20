# El armero: un robotito hecho desde el personaje base del juego (el cuerpo blanco del atlas, c=20) pasado a metal.
# Visor oscuro con ojos de luz, antena con foco, remaches de latón y un panel en el pecho con luces.
# Uso: python3 -I robot.py <atlas.png> <carpeta>   (saca robot.png: 6 cuadros de 24x24 y una vista grande)
import sys, os
from PIL import Image
AT, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
a = Image.open(AT).convert('RGBA'); C = 20; sx, sy = (C % 6) * 216, (C // 6) * 120
LIN, BLANCO, SOMBRA, OJO = (29, 34, 53), (255, 255, 255), (186, 189, 210), (69, 74, 106)
AC = ['#1d2235', '#3c4460', '#5e6886', '#8892ae', '#b4bcd4', '#dde3f1']
VISOR, LUZ, LUZ2 = '#142034', '#7af2ea', '#e0fffc'
LATON, LATON2, ROJO, VERDE = '#d0b450', '#7a6420', '#ff5a5a', '#86e2c6'
def cuadro(col, fila=0, foco=0, ojos=1, panel=0):
    f = a.crop((sx + col * 24, sy + fila * 24, sx + col * 24 + 24, sy + fila * 24 + 24)); px = f.load()
    alto = min(y for y in range(24) for x in range(24) if px[x, y][3])  # la fila de arriba de la cabeza
    for y in range(24):
        for x in range(24):
            p = px[x, y]
            if not p[3]: continue
            c = p[:3]
            if c == BLANCO: px[x, y] = hx(AC[5] if y < alto + 3 else AC[4])
            elif c == SOMBRA: px[x, y] = hx(AC[2])
            elif c == OJO: px[x, y] = hx(VISOR)
    # el visor: una franja oscura de lado a lado de la cara, con dos ojos de luz y un brillo
    for y in range(alto + 3, alto + 7):
        xs = [x for x in range(24) if px[x, y][3]]
        for x in range(xs[0] + 2, xs[-1] - 1): px[x, y] = hx(VISOR)
    for x in range(8, 17): px[x, alto + 2] = hx(AC[3]) if px[x, alto + 2][3] and px[x, alto + 2][:3] != LIN else px[x, alto + 2]
    ex = (9, 13) if ojos else (10, 14)
    for e in ex:
        for (dx, dy) in ((0, 0), (1, 0), (0, 1), (1, 1)): px[e + dx, alto + 4 + dy] = hx(LUZ)
        px[e, alto + 4] = hx(LUZ2)
    px[16, alto + 3] = hx('#2a3c6c'); px[15, alto + 3] = hx('#2a3c6c')
    for x in (7, 16): px[x, alto + 7] = hx(LATON)
    # antena con foco
    ax = 12
    for y in (alto - 1, alto - 2): px[ax, y] = hx(AC[3]); px[ax - 1, y] = hx(AC[0]); px[ax + 1, y] = hx(AC[0])
    by = alto - 4
    for (x, y) in ((ax - 1, by - 1), (ax, by - 2), (ax + 1, by - 1), (ax - 2, by), (ax + 2, by), (ax - 1, by + 1), (ax + 1, by + 1), (ax - 2, by - 1), (ax + 2, by - 1)): px[x, y] = hx(AC[0])
    for (x, y) in ((ax - 1, by), (ax, by - 1), (ax + 1, by), (ax, by)): px[x, y] = hx(ROJO if foco else '#7a1e24')
    if foco: px[ax, by - 1] = hx('#ffd0d6')
    px[ax, by + 1] = hx(AC[1])
    # panel del pecho
    py0 = alto + 10
    for x in range(10, 14):
        for y in (py0, py0 + 1): px[x, y] = hx(AC[1])
    px[10, py0] = hx(VERDE if panel % 2 == 0 else '#2e927a'); px[12, py0] = hx(LATON); px[11, py0 + 1] = hx(ROJO if panel else '#7a1e24'); px[13, py0 + 1] = hx(LUZ)
    return f
# cuadros: 0-1 quieto (el foco parpadea), 2-3 trabajando (mira los planos, los ojos cambian), 4-5 caminando
fr = [cuadro(0, 0, foco=1), cuadro(1, 0, foco=0, panel=1), cuadro(2, 0, foco=1, ojos=0), cuadro(3, 0, foco=0, panel=1), cuadro(0, 1, foco=1), cuadro(1, 1, foco=0)]
hoja = Image.new('RGBA', (24 * len(fr), 24))
for i, f in enumerate(fr): hoja.paste(f, (24 * i, 0))
hoja.save(f'{OUT}/robot.png'); print('ok', hoja.size)
