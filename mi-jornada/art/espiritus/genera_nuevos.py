# Suma a pesca.png las familias nuevas (nuevos.py) debajo de las filas que ya están, con sus 5 variantes.
import json, sys, numpy as np
from PIL import Image
import nuevos
ACT, OUT = sys.argv[1], sys.argv[2]
old = Image.open(ACT + '/pesca.png').convert('RGBA'); om = json.load(open(ACT + '/pesca.json'))
VARS = om['variantes']
def variante(a, v, fr):
    a = a.astype(np.float32); rgb = a[..., :3]; op = a[..., 3] > 0; out = a.copy()
    lum = (0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2])[..., None]
    borde = lum[..., 0] < 34
    if v == 'brillante': nuevo = np.clip(rgb * 1.1 + 26, 0, 255)
    elif v == 'sombria': nuevo = np.clip(lum * np.array([0.6, 0.48, 0.98]) + np.array([12, 0, 34]), 0, 255)
    elif v == 'lunar': nuevo = np.clip(lum * np.array([1.3, 0.42, 0.45]) + np.array([34, 0, 12]), 0, 255)
    elif v == 'dorada': nuevo = np.clip(lum * np.array([1.2, 0.96, 0.4]) + np.array([34, 20, 0]), 0, 255)
    else: return a.astype(np.uint8)
    m = op & ~borde; out[m, :3] = nuevo[m]
    if v in ('brillante', 'dorada'):
        ys, xs = np.nonzero(m); rng = np.random.default_rng(11 + fr)
        for i in rng.choice(len(xs), min(len(xs), max(3, len(xs) // 60)), replace=False): out[ys[i], xs[i], :3] = 255
    return out.astype(np.uint8)
orden = [k for k in om['orden']]; pos = dict(om['pos']); filas = []; y = old.height
for fam, ks in nuevos.FAMILIAS_NUEVAS.items():
    for k in ks:
        fn = getattr(nuevos, k); n = fn.__defaults__[0]; cuadros = [fn(i) for i in range(n)]; ch, cw = cuadros[0].shape[:2]
        fila = Image.new('RGBA', (cw * n * len(VARS), ch))
        for vi, v in enumerate(VARS):
            for fr in range(n): fila.paste(Image.fromarray(variante(cuadros[fr], v, fr)), ((vi * n + fr) * cw, 0))
        filas.append((y, fila)); pos[k] = [y, cw, ch, n]; orden.append(k); y += ch
W = max([old.width] + [f.width for _, f in filas]); hoja = Image.new('RGBA', (W, y)); hoja.paste(old, (0, 0))
for yy, f in filas: hoja.paste(f, (0, yy))
hoja.save(OUT + '/pesca.png', optimize=True)
json.dump({'orden': orden, 'variantes': VARS, 'pos': pos}, open(OUT + '/pesca.json', 'w'), separators=(',', ':'))
print('ok', hoja.size, len(orden))
