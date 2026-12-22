# Baja los cuadros de kiki.py a pixel: kiki.png (cuadros de 72×64, pies en 36,50; seis filas por fase) y kiki-caras.png (12 de 150×160).
# Uso: python3 pixelar_kiki.py <carpeta con 1/, 2/ y retrato/> <salida>
import os, sys
from PIL import Image
D, O = sys.argv[1:3]; ME = os.path.dirname(os.path.abspath(__file__)); s = open(ME + '/../enemigos/pixelar.py').read(); s = s[:s.index('ANIM = ')]
s = s.replace("os.path.dirname(os.path.abspath(__file__))", repr(ME + '/../enemigos')).replace("MATS = eval(m[a + 8:m.index('\\n', a)])", "MATS = eval(m[a + 8:m.index('\\n', a)]) + ['pelo', 'rosa', 'clara', 'pelo2', 'noche', 'ojoV', 'sombra']")
s = s.replace("R = {'vino'", "R = {'pelo': '2c1440 4c2263 7a3a8c ac5cae dc96cc', 'rosa': 'a8405a d86a7a f59aa0 ffb8b4 ffd8d0', 'clara': 'b06a62 e0a088 f9cfb0 ffe6d0 fff6ea', 'pelo2': '50528c 8088bc b4bce0 e0e6f8 ffffff', 'noche': '140c28 24163f 3d2566 5e3c96 8c62cc', 'ojoV': '0f5a50 1c9a70 4cd08c a8f0a8 e8ffd8', 'sombra': '100a1c 100a1c 1a1030 1a1030 241640', 'vino'").replace("I[..., 0] / 8', 'I", "I[..., 0] / 8', 'I")
exec(s)
FILAS = dict(quieta=6, varita=4, corte=6, bombas=6, rie=4, muere=6)
if os.path.isdir(D + '/1'):
    W, H = 72, 64; o = Image.new('RGBA', (W * 6, H * 12))
    for k in (1, 2):
        for j, (a, n) in enumerate(FILAS.items()):
            for f in range(n):
                p = f'{D}/{k}/{a}{f}'
                if os.path.exists(p + '_i.png'): o.paste(bajar(p), (f * W, (j + (k - 1) * 6) * H))
    o.save(O + '/kiki.png', optimize=True)
W, H = 75, 80; o = Image.new('RGBA', (1800, 160))
for f in range(12):
    p = f'{D}/retrato/retrato{f}'
    if os.path.exists(p + '_i.png'): o.paste(bajar(p).resize((150, 160), 0), (f * 150, 0))
o.save(O + '/kiki-caras.png', optimize=True)
