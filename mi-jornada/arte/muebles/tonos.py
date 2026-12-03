# Junta las pasadas de Blender (id + luz) y pinta pixel art con la paleta de la plaza.
# Uso: python3 tonos.py <mueble> <carpeta de renders> <carpeta de salida>
# Escribe <mueble>_<dir>.png y <mueble>.json con el ancla (píxel del centro de la huella) de cada vista,
# <mueble>_icono.png (mochila y tienda) y, si una pieza tiene "ramp_on", <mueble>_on_<dir>.png (lámpara prendida).
import sys, json
from PIL import Image, ImageFilter
NAME, RAW, OUTD = sys.argv[1], sys.argv[2], sys.argv[3]
H = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
# materiales: color de id -> rampa de oscuro a claro (colores del atlas)
import os
MATS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'{NAME}.mats.json')))
TH0 = MATS.pop('_th', None)
IDS = {tuple(v['id']): k for k, v in MATS.items()}
TH = TH0 or [0.62, 0.76, 0.825]

def mat_of(rgb):
    best = min(IDS, key=lambda c: sum((a - b * 255) ** 2 for a, b in zip(rgb, c)))
    return IDS[best]

def proc(d, on=False):
    ramp_of = lambda m: MATS[m].get('ramp_on', MATS[m]['ramp']) if on else MATS[m]['ramp']
    borde_of = lambda m: MATS[m].get('borde_on', MATS[m]['borde']) if on else MATS[m]['borde']
    I = Image.open(f'{RAW}/{NAME}_{d}_id.png').convert('RGBA'); L = Image.open(f'{RAW}/{NAME}_{d}_luz.png').convert('RGBA').filter(ImageFilter.MedianFilter(3))
    w, h = I.size; ip, lp = I.load(), L.load()
    M = [[None] * w for _ in range(h)]; B = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b, a = ip[x, y]
            if a < 128: continue
            M[y][x] = mat_of((r, g, b))
            l = lp[x, y][0] / 255
            ramp = ramp_of(M[y][x])
            k = sum(l > t for t in TH)                  # 0..3
            B[y][x] = min(k, len(ramp) - 1)
    # línea interior: donde una pieza tapa a otra (cambio de material), la de abajo/derecha baja un tono
    for y in range(h):
        for x in range(w):
            m = M[y][x]
            if not m: continue
            for dx, dy in ((0, -1), (-1, 0)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and M[ny][nx] and M[ny][nx] != m and MATS[m].get('linea', True):
                    B[y][x] = 0
    o = Image.new('RGBA', (w, h), (0, 0, 0, 0)); po = o.load()
    for y in range(h):
        for x in range(w):
            if M[y][x]: po[x, y] = H(ramp_of(M[y][x])[B[y][x]]) + (255,)
    # contorno selectivo: el tono más oscuro de la pieza vecina (como la banca de la plaza)
    for y in range(h):
        for x in range(w):
            if M[y][x]: continue
            for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and M[ny][nx]:
                    po[x, y] = H(borde_of(M[ny][nx])) + (255,); break
    return o.crop(o.getbbox()), o.getbbox()

anc = json.load(open(f'{RAW}/{NAME}_anclas.json'))
meta = {}
luz = any('ramp_on' in v for v in MATS.values())
for d in range(4):
    f, bb = proc(d); f.save(f'{OUTD}/{NAME}_{d}.png')
    if luz: proc(d, True)[0].save(f'{OUTD}/{NAME}_on_{d}.png')
    ax, ay = anc[str(d)]
    meta[d] = {'w': f.size[0], 'h': f.size[1], 'ax': round(ax - bb[0]), 'ay': round(ay - bb[1])}
proc('icono')[0].save(f'{OUTD}/{NAME}_icono.png')
json.dump(meta, open(f'{OUTD}/{NAME}.json', 'w'))
print(meta)
