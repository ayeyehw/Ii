# Armas propias de La Plaza, una base por familia, hechas con los minerales de las vetas (cobre, hierro, plata, obsidiana, lunar).
# Pixel a mano, 16x16 como los íconos del juego: piezas en líneas a 45° (escalones limpios), cinco tonos por mineral y contorno
# del tono más oscuro. La obsidiana y la lunar llevan detalles propios (dientes y brasa; medialuna y estrella).
# Uso: python3 -I bases.py <carpeta>   (saca <familia>_<mineral>.png y la lámina bases.png)
import sys, os
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
RAMPA = {  # contorno, oscuro, medio, claro, brillo, acento
  'cobre': ['#40200f', '#8a3f1e', '#c8682e', '#eb9a55', '#ffd6a8', '#5fd3b0'],
  'hierro': ['#24242e', '#545866', '#7c8294', '#aab1c2', '#e6eaf2', '#d8894a'],
  'plata': ['#363a4e', '#7f88a3', '#b2bad1', '#dde3f1', '#ffffff', '#9fe6ff'],
  'obsidiana': ['#12091a', '#2c1640', '#48286a', '#7c4cb8', '#cfa2ff', '#ff9a3a'],
  'lunar': ['#18263f', '#2c5a8a', '#4d94c8', '#8ed2f2', '#effcff', '#ffffff'],
}
MADERA = ['#24140a', '#55311a', '#86522a', '#b27c4a']
MANGO = {'obsidiana': ['#0a060e', '#1e1426', '#33243e', '#4c3a5a'], 'lunar': ['#0c1222', '#1a2440', '#2a3a62', '#42588a']}
def linea(a, b):  # pixeles de a hasta b (Bresenham)
    (x0, y0), (x1, y1) = a, b; dx, dy = abs(x1 - x0), -abs(y1 - y0); sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1); e = dx + dy; out = []
    while True:
        out.append((x0, y0))
        if (x0, y0) == (x1, y1): return out
        e2 = 2 * e
        if e2 >= dy: e += dy; x0 += sx
        if e2 <= dx: e += dx; y0 += sy
# cada base: lista de (tono, pieza); tono = M0..M5 del mineral o W0..W3 de la madera; pieza = ('l', a, b) línea o ('p', [puntos])
BASES = {
  'espada': [('W2', ('l', (2, 13), (4, 11))), ('W1', ('l', (3, 13), (4, 12))), ('M2', ('p', [(1, 14)])), ('M5', ('p', [(1, 14)])),
             ('M2', ('l', (3, 9), (7, 13))), ('M3', ('l', (4, 9), (7, 12))),
             ('M3', ('l', (5, 9), (12, 2))), ('M2', ('l', (6, 9), (13, 2))), ('M1', ('l', (6, 10), (13, 3))), ('M4', ('p', [(14, 1), (6, 8), (8, 6)]))],
  'lanza': [('W2', ('l', (1, 14), (9, 6))), ('W1', ('l', (2, 14), (9, 7))), ('M2', ('l', (8, 6), (10, 8))),
            ('M3', ('l', (10, 5), (13, 2))), ('M2', ('l', (10, 6), (13, 3))), ('M3', ('l', (11, 4), (12, 3))), ('M1', ('l', (11, 6), (12, 5))), ('M4', ('p', [(14, 1), (10, 4)])), ('M5', ('p', [(9, 7)]))],
  'martillo': [('W2', ('l', (2, 13), (8, 7))), ('W1', ('l', (3, 13), (8, 8))), ('M2', ('p', [(1, 14)])),
               ('M3', ('l', (6, 3), (11, 8))), ('M2', ('l', (7, 2), (12, 7))), ('M1', ('l', (8, 1), (13, 6))), ('M2', ('l', (7, 3), (11, 7))),
               ('M4', ('l', (5, 4), (6, 3))), ('M1', ('l', (12, 8), (13, 7))), ('M5', ('p', [(9, 5)]))],
  'arco': [('W2', ('p', [(2, 2), (3, 2), (4, 2), (5, 2), (6, 3), (7, 3), (8, 4), (9, 5), (10, 6), (11, 7), (12, 8), (12, 9), (13, 10), (13, 11), (13, 12), (13, 13)])),
           ('W3', ('p', [(2, 1), (3, 1), (4, 1), (5, 1), (6, 2), (7, 2), (8, 3), (9, 4), (10, 5), (11, 6), (12, 7), (13, 8), (13, 9), (14, 10), (14, 11), (14, 12), (14, 13)])),
           ('M3', ('p', [(2, 1), (2, 2), (14, 13), (13, 13)])), ('M2', ('p', [(9, 4), (9, 5), (10, 5)])), ('M5', ('p', [(10, 4)])),
           ('S', ('l', (2, 3), (12, 13)))],
  'ballesta': [('W2', ('l', (2, 13), (7, 8))), ('W1', ('l', (3, 13), (7, 9))), ('W3', ('p', [(1, 14), (2, 14)])),  # culata, arco atravesado y un virote cargado
               ('S', ('l', (5, 5), (6, 8))), ('S', ('l', (10, 10), (6, 8))),
               ('M3', ('p', [(4, 4), (5, 4), (6, 5), (7, 5), (8, 6), (9, 7), (10, 8), (10, 9), (11, 10)])), ('M2', ('p', [(4, 3), (11, 11)])),
               ('M4', ('l', (8, 6), (12, 2))), ('M2', ('p', [(13, 1), (12, 1), (13, 2)])), ('M5', ('p', [(7, 6)]))],
  'baston': [('W2', ('l', (1, 14), (9, 6))), ('W1', ('l', (2, 14), (9, 7))), ('M2', ('p', [(8, 6), (9, 8), (10, 7)])),
             ('M3', ('p', [(11, 2), (12, 2), (13, 3), (13, 4), (10, 3), (10, 5), (11, 6), (12, 6)])), ('M1', ('p', [(13, 5), (12, 6)])),
             ('M5', ('p', [(11, 3), (12, 3), (11, 4), (12, 4), (11, 5), (12, 5)])), ('M4', ('p', [(11, 3)]))],
}
EXTRA = {  # lo que tienen las que costaron más
  'obsidiana': {'espada': [('M4', ('p', [(9, 3), (11, 1), (7, 5)])), ('M5', ('p', [(9, 6), (11, 4)]))], 'lanza': [('M5', ('p', [(12, 4)])), ('M4', ('p', [(14, 3), (12, 1)]))],
                'martillo': [('M5', ('p', [(8, 4), (10, 6)])), ('M4', ('p', [(9, 0), (14, 5)]))], 'arco': [('M5', ('p', [(6, 3), (12, 9)]))],
                'ballesta': [('M5', ('p', [(13, 8), (7, 2)]))], 'baston': [('M4', ('p', [(14, 2), (9, 2), (14, 7)]))]},
  'lunar': {'espada': [('M4', ('p', [(2, 8), (8, 14)])), ('M5', ('p', [(14, 1), (15, 0)]))], 'lanza': [('M4', ('p', [(7, 5), (9, 9)])), ('M5', ('p', [(15, 0)]))],
            'martillo': [('M5', ('p', [(4, 3), (14, 9)]))], 'arco': [('M5', ('p', [(1, 0), (15, 14)]))],
            'ballesta': [('M5', ('p', [(6, 1), (14, 9)]))], 'baston': [('M5', ('p', [(14, 1), (9, 1), (15, 5)]))]},
}
def dibuja(fam, mine):
    R = [hx(c) for c in RAMPA[mine]]; W = [hx(c) for c in MANGO.get(mine, MADERA)]; cuerda = hx('#e8e0c8' if mine not in ('lunar',) else '#cfefff')
    t = {}
    for tono, pieza in BASES[fam] + EXTRA.get(mine, {}).get(fam, []):
        c = cuerda if tono == 'S' else (W if tono[0] == 'W' else R)[int(tono[1])] if tono != 'S' else cuerda
        pts = linea(pieza[1], pieza[2]) if pieza[0] == 'l' else pieza[1]
        for p in pts: t[p] = c
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); px = im.load()
    for (x, y), c in t.items():
        if 0 <= x < 16 and 0 <= y < 16: px[x, y] = (*c, 255)
    ref = im.copy(); rp = ref.load()
    for y in range(16):
        for x in range(16):
            if rp[x, y][3]: continue
            v = [rp[x + dx, y + dy][:3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < 16 and 0 <= y + dy < 16 and rp[x + dx, y + dy][3]]
            if v and not all(c == cuerda for c in v): px[x, y] = (*(W[0] if all(c in W for c in v) else R[0]), 255)
    return im
FAMS = list(BASES); MINS = list(RAMPA)
lam = Image.new('RGBA', (16 * len(FAMS), 16 * len(MINS)), (0, 0, 0, 0))
for j, m in enumerate(MINS):
    for i, f in enumerate(FAMS): im = dibuja(f, m); im.save(f'{OUT}/{f}_{m}.png'); lam.alpha_composite(im, (i * 16, j * 16))
lam.save(f'{OUT}/bases.png'); print(lam.size)
