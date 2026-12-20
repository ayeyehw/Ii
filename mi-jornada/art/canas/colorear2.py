# Colores de los efectos de las ocho cañas (y arma una lámina para revisar). Uso: python3 -I colorear2.py <renders> <salida>
import sys, os
from PIL import Image, ImageFilter
R, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
h = lambda s, a=255: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (a,)
AGUA = ['#3a6aa8', '#7ab4e8', '#c4e8ff', '#ffffff']
PAL = {
  'hueso': {'tema': ['#6a5a48', '#a8987a', '#e0d4b8', '#fffaf0'], 'tema2': ['#5a4a3a', '#8a7a62', '#c4b498', '#e8dcc4'], 'luz': ['#c4b498', '#f0e6d0', '#ffffff', '#ffffff'], 'niebla': ['#8a7a62', '#c4b498', '#e8dcc4', '#ffffff']},
  'farol': {'tema': ['#c4561e', '#ff9a3a', '#ffd27a', '#fff4c8'], 'tema2': ['#a86a3a', '#e8a65a', '#ffe0a0', '#fff8e0'], 'luz': ['#ff9a3a', '#ffd27a', '#fff4c8', '#ffffff'], 'niebla': ['#c4561e', '#ff9a3a', '#ffd27a', '#ffffff']},
  'runa': {'tema': ['#1a5a8a', '#3ab4e8', '#9af0ff', '#ffffff'], 'tema2': ['#2a3a8a', '#5a7ae0', '#a8c4ff', '#ffffff'], 'luz': ['#3ab4e8', '#9af0ff', '#e8ffff', '#ffffff'], 'niebla': ['#1a5a8a', '#3ab4e8', '#9af0ff', '#ffffff']},
  'fragua': {'tema': ['#a82a0a', '#ff6a1a', '#ffb347', '#fff2c0'], 'tema2': ['#5a5660', '#8a8690', '#b8b4c0', '#e0dce8'], 'luz': ['#ff6a1a', '#ffb347', '#fff2c0', '#ffffff'], 'niebla': ['#6a6670', '#9a96a0', '#c8c4d0', '#ece8f4']},
  'escarcha': {'tema': ['#4a8ac4', '#8acaf0', '#d4f4ff', '#ffffff'], 'tema2': ['#6aa8d8', '#a8dcf4', '#e8faff', '#ffffff'], 'luz': ['#8acaf0', '#d4f4ff', '#ffffff', '#ffffff'], 'niebla': ['#8acaf0', '#d4f4ff', '#ffffff', '#ffffff']},
  'trueno': {'tema': ['#c49a1a', '#ffd23a', '#fff08a', '#ffffff'], 'tema2': ['#8a8ae0', '#b8b8ff', '#e8e8ff', '#ffffff'], 'luz': ['#ffd23a', '#fff08a', '#ffffff', '#ffffff'], 'niebla': ['#4a4a8a', '#7a7ac0', '#b8b8f0', '#ffffff']},
  'suenos': {'tema': ['#8a6ac4', '#c4a8f0', '#f0e4ff', '#ffffff'], 'tema2': ['#c46a9a', '#f0a8cc', '#ffe0f0', '#ffffff'], 'luz': ['#c4a8f0', '#f0e4ff', '#ffffff', '#ffffff'], 'niebla': ['#8a6ac4', '#c4a8f0', '#f0e4ff', '#ffffff']},
  'luna': {'tema': ['#5a0810', '#a8141e', '#e8283a', '#ff8a8a'], 'tema2': ['#3a2a34', '#6a5260', '#c8b8c0', '#f4ecf0'], 'luz': ['#a8141e', '#e8283a', '#ff8a8a', '#ffd0d0'], 'niebla': ['#3a0a14', '#6a1424', '#9a2a3a', '#c85a6a']},
}
ALFA = {'niebla': 140, 'agua': 220}
ORDEN = ['niebla', 'agua', 'tema2', 'tema', 'luz']
def cuadros(d, pal):
  n, w, hh, ox, oy, *capas = open(f'{d}/info.txt').read().split(); n, w, hh = int(n), int(w), int(hh); res = []
  for f in range(n):
    out = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
    for c in ORDEN:
      if c not in capas: continue
      g = Image.open(f'{d}/{c}_{f:02d}.png').convert('RGBA'); px = g.load(); cols = AGUA if c == 'agua' else pal[c]
      o = Image.new('RGBA', (w, hh), (0, 0, 0, 0)); q = o.load()
      for y in range(hh):
        for x in range(w):
          r, _, _, al = px[x, y]
          if al >= 128: q[x, y] = h(cols[3 if r > 230 else 2 if r > 150 else 1 if r > 85 else 0], ALFA.get(c, 255))
      if c in ('luz', 'tema'):
        m = Image.new('L', (w, hh), 0); mp = m.load()
        for y in range(hh):
          for x in range(w):
            if q[x, y][3] and sum(q[x, y][:3]) > 480: mp[x, y] = 255
        bl = m.filter(ImageFilter.GaussianBlur(2.0)).point(lambda v: 0 if v < 25 else 55 if v < 70 else 95 if v < 140 else 125)
        glow = Image.new('RGBA', (w, hh), h(pal['luz'][1])); glow.putalpha(bl); out.alpha_composite(glow)
      out.alpha_composite(o)
    res.append(out)
  return res, (int(ox), int(oy))
for k, pal in PAL.items():
  for ef in ('chapuzon', 'lanzar', 'pica', 'sacar'):
    fr, o = cuadros(f'{R}/{k}-{ef}', pal); w, hh = fr[0].size
    im = Image.new('RGBA', (w * len(fr), hh))
    for i, c in enumerate(fr): im.paste(c, (i * w, 0))
    im.save(f'{OUT}/{k}-{ef}.png'); open(f'{OUT}/{k}-{ef}.txt', 'w').write(f'{len(fr)} {w} {hh} {o[0]} {o[1]}\n')
print('ok')
