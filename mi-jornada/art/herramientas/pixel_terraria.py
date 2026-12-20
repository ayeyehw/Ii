# Baja un render de herramienta a pixel al estilo Terraria: diagonal (mango abajo a la izquierda, cabeza arriba a la derecha),
# pocos tonos por pieza (sin difuminado) y contorno del mismo material, más oscuro, en vez de negro.
# Uso: python3 -I pixel_terraria.py <render.png> <salida.png> [tonos]
import sys, numpy as np
from PIL import Image, ImageOps
src, out = sys.argv[1], sys.argv[2]; tonos = int(sys.argv[3]) if len(sys.argv) > 3 else 7
Z = 8
im = ImageOps.mirror(Image.open(src).convert('RGBA')); a = np.asarray(im).astype(np.float32) / 255
H, W = a.shape[0] // Z, a.shape[1] // Z
al = a[..., 3:4]; pre = (a[..., :3] * al).reshape(H, Z, W, Z, 3).mean((1, 3)); al = al.reshape(H, Z, W, Z, 1).mean((1, 3))
rgb = np.where(al > 0, pre / np.maximum(al, 1e-4), 0)
lum = (rgb * [0.299, 0.587, 0.114]).sum(-1, keepdims=True); rgb = np.clip(lum + (rgb - lum) * 1.3, 0, 1)  # más color, como en Terraria
op = al[..., 0] > 0.4
px = Image.fromarray((rgb * 255).astype(np.uint8)); q = np.array(px.quantize(tonos, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')).astype(int)
res = np.zeros((H, W, 4), np.uint8); res[op, :3] = q[op]; res[op, 3] = 255
salida = res.copy()
for y in range(H):
    for x in range(W):
        if op[y, x]: continue
        v = [(y + dy, x + dx) for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)) if 0 <= y + dy < H and 0 <= x + dx < W and op[y + dy, x + dx]]
        if v: c = np.mean([res[p][:3] for p in v], 0); salida[y, x, :3] = (c * 0.32 + np.array([18, 12, 26]) * 0.68).astype(np.uint8); salida[y, x, 3] = 255
Image.fromarray(salida).save(out)
