# Colorea los cuadros de efectos.py y arma plaza/pesca-fx.png: 5 filas de 24x24 (y a su derecha, desde x=192, las mismas de 12x12) y 3 de 64x64, 8 cuadros cada una.
# Uso: python3 pixelar.py <cuadros> <png de salida> [png para mirar]
import sys, numpy as np
from PIL import Image
D, O = sys.argv[1:3]
P = {1: '4a5a9a 7ab8f0 aeeaff e4fbff ffffff', 2: '7a3e10 e0901c ffc83c ffee9a ffffff', 3: '1a1030 3a2468 6644a8 9a78e0 d0bcff', 4: '4a0c22 a81e34 ea4a4a ff9a7c ffe4cc', 5: '1c3c6c 3a7cc0 78bcec c2ecff ffffff', 6: '4a3a44 7c6468 a89088 d0bca8 f0e4d0'}
C = np.zeros((10, 5, 3), int)
for k, v in P.items(): C[k] = [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()]
def bajar(p):
    I = np.asarray(Image.open(p).convert('RGBA')).astype(int); s = I[..., 3] > 127; pal = np.clip(np.rint(I[..., 0] / 25.5).astype(int), 0, 9); t = np.clip(I[..., 1] // 51, 0, 4)
    o = np.zeros_like(I, np.uint8); o[..., :3] = C[pal, t]; o[..., 3] = s * 255; o[~s] = 0; return Image.fromarray(o)
h = Image.new('RGBA', (512, 312))
for j, n in enumerate(('brillo', 'sombra', 'luna', 'moneda', 'polvo')):
    for f in range(8): h.paste(bajar(f'{D}/{n}{f}.png'), (f * 24, j * 24)); h.paste(bajar(f'{D}/m_{n}{f}.png'), (192 + f * 12, j * 24))
for j, n in enumerate(('surtidor', 'estallido', 'onda')):
    for f in range(8): h.paste(bajar(f'{D}/{n}{f}.png'), (f * 64, 120 + j * 64))
h.save(O, optimize=True)
if len(sys.argv) > 3: v = Image.new('RGBA', h.size, (40, 60, 84, 255)); v.paste(h, (0, 0), h); v.resize((1536, 936), 0).save(sys.argv[3])
