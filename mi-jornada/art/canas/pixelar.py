# Baja los renders de modelar.py a pixel: icono 64x64 con contorno, y la hoja "en la mano" (4 curvas x 9 ángulos, 48x48).
import sys, numpy as np
from PIL import Image
sys.path.insert(0, '/home/user/bl'); from grado import grado
R, OUT = sys.argv[1], sys.argv[2]
def bajar(im, n, thr=0.42):
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255; f = a.shape[0] // n
    al = a[..., 3:4]; pre = a[..., :3] * al
    pre = pre.reshape(n, f, n, f, 3).mean((1, 3)); al = al.reshape(n, f, n, f, 1).mean((1, 3))
    rgb = np.where(al > 0, pre / np.maximum(al, 1e-4), 0); m = al[..., 0] > thr
    out = np.zeros((n, n, 4), np.uint8); out[..., :3] = (np.clip(rgb, 0, 1) * 255).astype(np.uint8); out[m, 3] = 255
    return Image.fromarray(out)
def paleta(ims, k=14):
    tira = Image.new('RGB', (sum(i.width for i in ims), max(i.height for i in ims)), (0, 0, 0)); x = 0; masks = []
    for i in ims: tira.paste(grado(i.convert('RGB')), (x, 0)); x += i.width
    return tira.quantize(k, method=Image.MEDIANCUT)
def aplicar(im, pal):
    q = grado(im.convert('RGB')).quantize(palette=pal, dither=Image.NONE).convert('RGBA'); a = np.array(q); a[..., 3] = np.array(im)[..., 3]; return Image.fromarray(a)
def contorno(im, osc=(18, 15, 38)):
    a = np.array(im); op = a[..., 3] > 0; out = a.copy(); H, W = op.shape
    for y in range(H):
        for x in range(W):
            if op[y, x]: continue
            v = [(y + dy, x + dx) for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)) if 0 <= y + dy < H and 0 <= x + dx < W and op[y + dy, x + dx]]
            if v: b = a[v[0]][:3].astype(int); out[y, x, :3] = (b * 0.35 + np.array(osc) * 0.65).astype(np.uint8); out[y, x, 3] = 255
    return Image.fromarray(out)
import os
for k in sys.argv[3:] or ('bambu', 'suerte'):
    if not os.path.exists(f'{R}/{k}/m_0_0.png'):
        ic = bajar(Image.open(f'{R}/{k}/icono.png'), 80, 0.45); pal = paleta([ic], 16); contorno(aplicar(ic, pal)).save(f'{OUT}/cana-{k}-icono.png'); continue
    ic = bajar(Image.open(f'{R}/{k}/icono.png'), 80, 0.45)
    manos = [[bajar(Image.open(f'{R}/{k}/m_{b}_{a}.png'), 48, 0.4) for a in range(9)] for b in range(4)]
    pal = paleta([ic] + [m for fila in manos for m in fila], 16)
    ic = contorno(aplicar(ic, pal)); ic.save(f'{OUT}/cana-{k}-icono.png')
    hoja = Image.new('RGBA', (48 * 9, 48 * 4))
    for b, fila in enumerate(manos):
        for a, m in enumerate(fila): hoja.paste(aplicar(m, pal), (a * 48, b * 48))
    hoja.save(f'{OUT}/cana-{k}-mano.png')
print('ok')
