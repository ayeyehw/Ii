# Baja los cuadros de jefes.py a pixel. Uso: python3 pixelar.py <carpeta con rey1/, rey2/, reyr/…> <salida>
# <jefe>.png: cuadros de 80×72 con los pies en (40, 58) (el Rey y el Torreón: 128×116 y (64, 92)), una fila por animación y abajo las mismas de la fase 2. <jefe>-caras.png: 6 de 150×160. x-*.png: lo que tiran.
import os, sys, glob
from PIL import Image
D, O = sys.argv[1:3]; ME = os.path.dirname(os.path.abspath(__file__)); s = open(ME + '/../enemigos/pixelar.py').read(); s = s[:s.index('ANIM = ')]
exec(s.replace("os.path.dirname(os.path.abspath(__file__))", repr(ME + '/../enemigos')))
FILAS = {'rey': 'quieta corona huesos salto llama duerme cuerpo cabeza muere', 'torre': 'quieta canon aspira marcha flechas giro mareo muralla muere', 'chef': 'quieta salpica albondiga estornuda sarten chile come mareo muere'}
os.makedirs(O, exist_ok=True)
for q, l in FILAS.items():
    l = l.split(); W, H = (128, 116) if q in ('rey', 'torre') else (80, 72); o = Image.new('RGBA', (W * 6, H * len(l) * 2)); hay = 0
    for k in (1, 2):
        for j, a in enumerate(l):
            for f in range(6):
                p = f'{D}/{q}{k}/{a}{f}'
                if os.path.exists(p + '_i.png'): o.paste(bajar(p), (f * W, (j + (k - 1) * len(l)) * H)); hay = 1
    if hay: o.save(f'{O}/{q}.png', optimize=True)
    for n in {os.path.basename(p)[:-7] for p in glob.glob(f'{D}/{q}1/x-*_i.png')}:
        c = [bajar(p[:-6]) for p in sorted(glob.glob(f'{D}/{q}1/{n}?_i.png'))]; b = [i.getbbox() for i in c]; b = (min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b)); w, h = b[2] - b[0], b[3] - b[1]
        t = Image.new('RGBA', (w * len(c), h)); [t.paste(i.crop(b), (w * f, 0)) for f, i in enumerate(c)]; t.save(f'{O}/{n[2:]}.png', optimize=True); print(n, w, h, len(c))
    W, H = 75, 80; o = Image.new('RGBA', (900, 160)); hay = 0
    for f in range(6):
        p = f'{D}/{q}r/cara{f}'
        if os.path.exists(p + '_i.png'): o.paste(bajar(p).resize((150, 160), 0), (f * 150, 0)); hay = 1
    if hay: o.save(f'{O}/{q}-caras.png', optimize=True)
