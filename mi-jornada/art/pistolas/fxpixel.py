# Colorea los cuadros de efectos.py y arma plaza/pistolas-fx.png: cuadros de 64x48; por arma, tres filas (bala, boca, impacto).
# Uso: python3 fxpixel.py <cuadros> <png de salida> [png para mirar]
import sys, os, numpy as np
from PIL import Image
D, O = sys.argv[1:3]; W, H = 64, 48
P = {1: '0e3a5c 159cb8 4fe6dc b4fff0 ffffff', 2: '6a2c12 e08a1c ffc23c ffec90 ffffff', 3: '4c0824 c41c40 ff4656 ffa89c ffffff', 4: '351a6e c23ad8 ff7cee 86f6f0 ffffff', 5: '5c1420 dc4a1c ff962c ffdc64 ffffff', 6: '2e2a40 575066 82788c b0a6b0 dcd4d4'}
C = {k: [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()] for k, v in P.items()}
def bajar(p, borde):
    I = np.asarray(Image.open(p).convert('RGBA')).astype(int); o = np.zeros_like(I, np.uint8); s = I[..., 3] > 127; pal = np.rint(I[..., 0] / 25.5).astype(int); t = np.clip(np.floor(I[..., 1] / 51), 0, 4).astype(int)
    for k in C: m = s & (pal == k); o[m, :3] = np.array(C[k])[t[m]]
    o[s, 3] = 255
    if borde:  # contorno oscuro solo en las balas: se leen sobre cualquier suelo
        q = np.pad(s & (pal != 6), 1); b = (q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]) & ~s; o[b] = [*C[borde][0], 235]
    return Image.fromarray(o)
A = ['r1', 'laton', 'sanguina', 'grieta', 'trabuco']; h = Image.new('RGBA', (W * 8, H * 22))
for j, a in enumerate(A):
    for q, e in enumerate(('bala', 'boca', 'impacto')):
        for f in range(8):
            p = f'{D}/{a}_{e}{f}.png'
            if os.path.exists(p): h.paste(bajar(p, j + 1 if e == 'bala' else 0), (f * W, (j * 3 + q) * H))
for j, n in enumerate([f'{a}_ulti' for a in A] + ['grieta_rayo', 'grieta_punta']):  # filas 15 a 21: las especiales
    for f in range(8): h.paste(bajar(f'{D}/{n}{f}.png', 0), (f * W, (15 + j) * H))
h.save(O, optimize=True)
if len(sys.argv) > 3: v = Image.new('RGBA', h.size, (74, 92, 66, 255)); v.paste(h, (0, 0), h); v = v.resize((h.width * 2, h.height * 2), 0); v.save(sys.argv[3])
