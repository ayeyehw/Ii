# Atlas de cortes desde los packs "Pixel Art Animations - Slashes" y "Frost Knight VFX" (Frostwindz).
# Uso: python3 -I art/cortes/cortes.py <carpeta Slashes> <carpeta Frost Knight>
# Sale public/jornada/plaza/cortes.png y cortes.json:
#   {"anims": {"luna_azul": {"dir": rad, "fr": [[x, y, w, h, ox, oy], ...]}}}
# ox, oy = desde el centro del cuadro (donde va quien pega) hasta la esquina del recorte.
import glob, json, math, os, re, sys
from PIL import Image

SL, FR = sys.argv[1], sys.argv[2]
OUT = 'public/jornada/plaza/cortes'
COLOR = {'verde': 1, 'rojo': 2, 'morado': 3, 'oro': 4, 'azul': 5}

def cuadros(ruta, fw, n, mitad=False):
    if not os.path.exists(ruta):  # a una variante le falta la hoja: se arma con los cuadros sueltos
        d = os.path.dirname(ruta); sub = next(x for x in os.listdir(d) if x.lower() == 'frames')
        fs = sorted(glob.glob(f'{d}/{sub}/*.png'), key=lambda f: int(re.findall(r'frame(\d+)', f)[0]))
        return [Image.open(f).convert('RGBA') for f in fs[:n]]
    im = Image.open(ruta).convert('RGBA'); cols = im.width // fw; fs = []
    for i in range(n):
        f = im.crop((i % cols * fw, i // cols * fw, i % cols * fw + fw, i // cols * fw + fw))
        if mitad: f = f.resize((fw // 2, fw // 2), Image.NEAREST)
        fs.append(f)
    return fs

def blanco(f):  # versión sin color: el azul pasado a gris claro
    px = f.load()
    for y in range(f.height):
        for x in range(f.width):
            r, g, b, a = px[x, y]
            if a: l = int(0.3 * r + 0.59 * g + 0.11 * b); l = min(255, 90 + l); px[x, y] = (l, l, min(255, l + 12), a)
    return f

anims = {}
for c, k in COLOR.items():
    anims['luna_' + c] = cuadros(f'{SL}/64x64/Slash 3/color{k}/sprite-sheet.png', 64, 9)
    anims['barrido_' + c] = cuadros(f'{SL}/64x64/Slash 1/color{k}/sprite-sheet.png', 64, 9)
anims['luna_blanco'] = [blanco(f) for f in cuadros(f'{SL}/64x64/Slash 3/color5/sprite-sheet.png', 64, 9)]
anims['barrido_blanco'] = [blanco(f) for f in cuadros(f'{SL}/64x64/Slash 1/color5/sprite-sheet.png', 64, 9)]
anims['luna_hielo'] = cuadros(f'{FR}/VFX2/sprite-sheet/sprite-sheet.png', 128, 9, mitad=True)

# empaquetar en filas
fila_w, x, y, alto, puestos = 1024, 0, 0, 0, []
meta = {}
for nombre, fs in anims.items():
    sx = sy = sp = 0; lista = []
    for f in fs:
        bb = f.getbbox()
        if not bb: continue
        r = f.crop(bb)
        for yy in range(r.height):  # dirección media (peso = alfa), para girarla hacia donde se apunta
            for xx in range(r.width):
                a = r.getpixel((xx, yy))[3]
                if a: sx += (bb[0] + xx - 32) * a; sy += (bb[1] + yy - 32) * a; sp += a
        if x + r.width > fila_w: x, y, alto = 0, y + alto + 1, 0
        puestos.append((r, x, y)); lista.append([x, y, r.width, r.height, bb[0] - 32, bb[1] - 32])
        x += r.width + 1; alto = max(alto, r.height)
    meta[nombre] = {'dir': round(math.atan2(sy / sp, sx / sp), 3), 'fr': lista}
out = Image.new('RGBA', (fila_w, y + alto), (0, 0, 0, 0))
for r, px_, py_ in puestos: out.alpha_composite(r, (px_, py_))
out.save(OUT + '.png', optimize=True)
json.dump({'anims': meta}, open(OUT + '.json', 'w'), separators=(',', ':'))
print(out.size, {k: v['dir'] for k, v in meta.items()})
