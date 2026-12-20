# Baja los renders de las vetas a pixel (como la fragua): promedio por celda, paleta común por mineral, contorno.
import sys, os, glob, numpy as np
from PIL import Image
sys.path.insert(0, '/home/user/bl'); from grado import grado
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'fragua'))
Z = 8
def bajar(im, thr=0.45):
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255; H, W = a.shape[0] // Z, a.shape[1] // Z
    al = a[..., 3:4]; pre = (a[..., :3] * al).reshape(H, Z, W, Z, 3).mean((1, 3)); al = al.reshape(H, Z, W, Z, 1).mean((1, 3))
    rgb = np.where(al > 0, pre / np.maximum(al, 1e-4), 0); out = np.zeros((H, W, 4), np.uint8); out[..., :3] = (np.clip(rgb, 0, 1) * 255).astype(np.uint8); out[al[..., 0] > thr, 3] = 255
    return Image.fromarray(out)
def contorno(im, osc=(14, 12, 30)):
    a = np.array(im); op = a[..., 3] > 0; out = a.copy(); H, W = op.shape
    for y in range(H):
        for x in range(W):
            if op[y, x]: continue
            v = [(y + dy, x + dx) for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)) if 0 <= y + dy < H and 0 <= x + dx < W and op[y + dy, x + dx]]
            if v: b = a[v[0]][:3].astype(int); out[y, x, :3] = (b * 0.3 + np.array(osc) * 0.7).astype(np.uint8); out[y, x, 3] = 255
    return Image.fromarray(out)
for R in sys.argv[1:-1]:
    OUT = os.path.join(sys.argv[-1], os.path.basename(R.rstrip('/'))); os.makedirs(OUT, exist_ok=True)
    ims = {os.path.basename(p)[:-4]: bajar(Image.open(p)) for p in sorted(glob.glob(f'{R}/*.png'))}
    tira = Image.new('RGB', (sum(i.width for i in ims.values()), max(i.height for i in ims.values()))); x = 0
    for i in ims.values(): tira.paste(grado(i.convert('RGB')), (x, 0)); x += i.width
    pal = tira.quantize(24, method=Image.MEDIANCUT)
    for n, im in ims.items():
        q = grado(im.convert('RGB')).quantize(palette=pal, dither=Image.NONE).convert('RGBA'); a = np.array(q); a[..., 3] = np.array(im)[..., 3]
        (Image.fromarray(a) if n.startswith('triz') else contorno(Image.fromarray(a))).save(f'{OUT}/{n}.png')  # las trizaduras van encima: sin contorno
    print(OUT, list(ims))
