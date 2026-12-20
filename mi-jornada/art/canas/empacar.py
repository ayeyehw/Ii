# Junta las cañas (en la mano e íconos) y sus efectos en hojas para el juego.
import json, sys
from PIL import Image
OUT = sys.argv[1]
ORDEN = ['bambu', 'hueso', 'suerte', 'farol', 'fragua', 'escarcha', 'trueno', 'suenos', 'runa', 'luna']
PX = '/home/user/bl/canas3d/px'
mano = Image.new('RGBA', (48 * 9, 48 * 4 * len(ORDEN)))
ico = Image.new('RGBA', (80 * len(ORDEN), 80))
for i, k in enumerate(ORDEN):
    mano.paste(Image.open(f'{PX}/cana-{k}-mano.png'), (0, i * 192)); ico.paste(Image.open(f'{PX}/cana-{k}-icono.png'), (i * 80, 0))
import numpy as np, math
puntas = {}
for i, k in enumerate(ORDEN):
    a = np.array(Image.open(f'{PX}/cana-{k}-mano.png'))[..., 3] > 0; puntas[k] = []
    for bi in range(4):
        fila = []
        for ai in range(9):
            c = a[bi * 48:(bi + 1) * 48, ai * 48:(ai + 1) * 48]; ys, xs = np.nonzero(c); ang = math.radians(15 + ai * 15)
            dx, dy = -math.cos(ang), -math.sin(ang); pr = (xs - 24) * dx + (ys - 24) * dy; j = pr.argmax(); fila.append([int(xs[j]) - 24, int(ys[j]) - 24])
        puntas[k].append(fila)
mano.save(f'{OUT}/canas-mano.png', optimize=True); ico.save(f'{OUT}/canas-icono.png', optimize=True)
tiras, pos, y = [], {}, 0
for k in ORDEN:
    for ef in ('chapuzon', 'lanzar', 'pica', 'sacar'):
        try: n, w, h, ox, oy = map(int, open(f'c/{k}-{ef}.txt').read().split())
        except FileNotFoundError: continue
        tiras.append((y, Image.open(f'c/{k}-{ef}.png'))); pos[f'{k}-{ef}'] = [y, w, h, n, ox, oy]; y += h
W = max(t.width for _, t in tiras); fx = Image.new('RGBA', (W, y))
for yy, t in tiras: fx.paste(t, (0, yy))
fx.save(f'{OUT}/canas-fx.png', optimize=True); json.dump({'orden': ORDEN, 'fx': pos, 'puntas': puntas}, open(f'{OUT}/canas-fx.json', 'w'), separators=(',', ':'))
print(mano.size, ico.size, fx.size, len(pos))
