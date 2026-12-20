# Arma pesca.png con los 20 espíritus: los comunes y poco comunes (32×22, 4 cuadros) vienen de la hoja anterior;
# los raros (48×30), legendarios (64×40) y míticos (88×56) se dibujan aquí con 6 cuadros. 5 variantes cada uno.
import json, sys, numpy as np
from PIL import Image
import raros
VIEJA, OUT = sys.argv[1], sys.argv[2]
old = Image.open(VIEJA + '/pesca.png').convert('RGBA'); om = json.load(open(VIEJA + '/pesca.json'))
VARS = ['', 'brillante', 'sombria', 'lunar', 'dorada']
NUEVOS = ['koi_luna', 'raya_vela', 'pez_nube', 'caballito_runa', 'hoja_viva', 'ballena_farol', 'koi_jotun', 'sierpe_yunque', 'ojo_estanque', 'carpa_reina']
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
    if v in ('brillante', 'dorada'):  # destellos que se mueven de cuadro en cuadro
        ys, xs = np.nonzero(m); rng = np.random.default_rng(11 + fr)
        for i in rng.choice(len(xs), min(len(xs), max(3, len(xs) // 60)), replace=False): out[ys[i], xs[i], :3] = 255
    return out.astype(np.uint8)
filas, pos = [], {}
y = 0
for fi, k in enumerate(om['orden']):
    if k in NUEVOS:
        fn = getattr(raros, k); cuadros = [fn(i) for i in range(6)]; ch, cw = cuadros[0].shape[:2]; n = 6
    else:
        cw, ch, n = om['cw'], om['ch'], 4; cuadros = None
    fila = Image.new('RGBA', (cw * n * len(VARS), ch))
    for vi, v in enumerate(VARS):
        for fr in range(n):
            if cuadros is not None: img = Image.fromarray(variante(cuadros[fr], v, fr))
            else: img = old.crop(((vi * 4 + fr) * cw, fi * ch, (vi * 4 + fr + 1) * cw, (fi + 1) * ch))
            fila.paste(img, ((vi * n + fr) * cw, 0))
    filas.append(fila); pos[k] = [y, cw, ch, n]; y += ch
W = max(f.width for f in filas); hoja = Image.new('RGBA', (W, y))
for f, k in zip(filas, om['orden']): hoja.paste(f, (0, pos[k][0]))
hoja.save(OUT + '/pesca.png', optimize=True)
json.dump({'orden': om['orden'], 'variantes': VARS, 'pos': pos}, open(OUT + '/pesca.json', 'w'), separators=(',', ':'))
# lámina para revisar: el cuadro 0 de cada uno en sus 5 variantes
lam = Image.new('RGBA', (88 * 5 + 10, y + 4 * 20), (24, 34, 66, 255)); yy = 0
for k in om['orden']:
    py, cw, ch, n = pos[k]
    for vi in range(5): lam.alpha_composite(hoja.crop((vi * n * cw, py, vi * n * cw + cw, py + ch)), (vi * 90, yy))
    yy += ch + 4
lam.resize((lam.width * 3, lam.height * 3), Image.NEAREST).save(OUT + '/lamina.png'); print('ok', hoja.size)
