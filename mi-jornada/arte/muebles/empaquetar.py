# Junta las vistas de cada mueble en un atlas para el juego.
# Uso: python3 empaquetar.py <carpeta con las salidas de tonos.py> <carpeta destino> mueble1 mueble2 ...
# Escribe muebles.png y muebles.json:
#   {vistas: {mueble: [{x, y, w, h, ax, ay} × 4]}, prendida: {lámpara: [... × 4]}, iconos: {mueble: [x, y, w, h]}}
import sys, json, os
from PIL import Image
SRC, DST, names = sys.argv[1], sys.argv[2], sys.argv[3:]
items = []                                              # (grupo, mueble, vista, imagen, meta)
for n in names:
    meta = json.load(open(f'{SRC}/{n}.json'))
    for d in range(4): items.append(('vistas', n, d, Image.open(f'{SRC}/{n}_{d}.png'), meta[str(d)]))
    if os.path.exists(f'{SRC}/{n}_on_0.png'):
        for d in range(4): items.append(('prendida', n, d, Image.open(f'{SRC}/{n}_on_{d}.png'), meta[str(d)]))
    items.append(('iconos', n, 0, Image.open(f'{SRC}/{n}_icono.png'), None))
order = sorted(items, key=lambda t: -t[3].size[1])     # estantes por alto: se desperdicia menos
W = 256; x = y = rowh = 0; pos = {}
for it in order:
    im = it[3]
    if x + im.size[0] > W: x, y, rowh = 0, y + rowh + 1, 0
    pos[id(it)] = (x, y); x += im.size[0] + 1; rowh = max(rowh, im.size[1])
A = Image.new('RGBA', (W, y + rowh)); out = {'vistas': {}, 'prendida': {}, 'iconos': {}}
for it in items:
    g, n, d, im, m = it; px, py = pos[id(it)]; A.paste(im, (px, py))
    if g == 'iconos': out[g][n] = [px, py, im.size[0], im.size[1]]
    else: out[g].setdefault(n, [None] * 4)[d] = {'x': px, 'y': py, 'w': im.size[0], 'h': im.size[1], 'ax': m['ax'], 'ay': m['ay']}
A.save(f'{DST}/muebles.png', optimize=True)
json.dump(out, open(f'{DST}/muebles.json', 'w'), separators=(',', ':'))
print(A.size)
