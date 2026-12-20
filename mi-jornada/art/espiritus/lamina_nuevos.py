import sys
from PIL import Image
import nuevos
out = sys.argv[1]; Z = 4
filas = []
for fam, ks in nuevos.FAMILIAS_NUEVAS.items():
    ims = [Image.fromarray(getattr(nuevos, k)(0)) for k in ks]
    W = sum(i.width + 6 for i in ims); H = max(i.height for i in ims)
    f = Image.new('RGBA', (W, H + 4), (24, 34, 64, 255)); x = 0
    for i in ims: f.alpha_composite(i, (x, (H - i.height) // 2)); x += i.width + 6
    filas.append(f)
W = max(f.width for f in filas); H = sum(f.height for f in filas)
o = Image.new('RGBA', (W, H), (24, 34, 64, 255)); y = 0
for f in filas: o.alpha_composite(f, (0, y)); y += f.height
o.resize((W * Z, H * Z), Image.NEAREST).save(out); print(o.size)
