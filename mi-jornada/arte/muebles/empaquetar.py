# Junta las vistas de cada mueble en un atlas para el juego.
# Uso: python3 empaquetar.py <carpeta con las salidas de tonos.py> <carpeta destino> mueble1 mueble2 ...
# Escribe muebles.png y muebles.json: {mueble: [{x, y, w, h, ax, ay} por vista]}.
import sys, json
from PIL import Image
SRC, DST, names = sys.argv[1], sys.argv[2], sys.argv[3:]
items = []
for n in names:
    meta = json.load(open(f'{SRC}/{n}.json'))
    for d in range(4): items.append((n, d, Image.open(f'{SRC}/{n}_{d}.png'), meta[str(d)]))
W = 256; x = y = rowh = 0; out = {}
for n, d, im, m in items:
    if x + im.size[0] > W: x, y, rowh = 0, y + rowh + 1, 0
    out.setdefault(n, [None] * 4)[d] = {'x': x, 'y': y, 'w': im.size[0], 'h': im.size[1], 'ax': m['ax'], 'ay': m['ay']}
    x += im.size[0] + 1; rowh = max(rowh, im.size[1])
A = Image.new('RGBA', (W, y + rowh))
for n, d, im, m in items: A.paste(im, (out[n][d]['x'], out[n][d]['y']))
A.save(f'{DST}/muebles.png', optimize=True)
json.dump(out, open(f'{DST}/muebles.json', 'w'), separators=(',', ':'))
print(A.size)
