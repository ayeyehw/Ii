# Pasa los renders grises de canas.py a los colores de cada caña (luz cálida: sin contorno, resplandor a 3 escalones).
# Uso: python3 -I colorear_canas.py <renders> <salida>
import sys, os
from PIL import Image, ImageFilter
R, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
h = lambda s, a=255: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (a,)
PAL = {
  'bambu': {'agua': ['#3a6aa8', '#7ab4e8', '#c4e8ff', '#ffffff'], 'hoja': ['#2a5a24', '#5a9a3a', '#9ad25a', '#d8f49a'], 'luz': ['#7ab4e8', '#c4e8ff', '#ffffff', '#ffffff']},
  'suerte': {'agua': ['#3a6aa8', '#7ab4e8', '#c4e8ff', '#ffffff'], 'oro': ['#8a5a12', '#d8a030', '#ffd86a', '#fff6c8'], 'luz': ['#d89a2a', '#ffd25a', '#fff2a8', '#ffffff'],
             'trebol': ['#1e6a2e', '#38a84a', '#7ae07a', '#c8ffb8']},
}
ALFA = {'resplandor': 100}
def cuadros(ef, cana):
  d = f'{R}/{ef}'; n, w, hh, ox, oy, *capas = open(f'{d}/info.txt').read().split(); n, w, hh = int(n), int(w), int(hh)
  pal = PAL[cana]; res = []
  for f in range(n):
    out = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
    for c in ['resplandor', 'agua', 'hoja', 'trebol', 'oro', 'luz']:
      if c not in capas: continue
      g = Image.open(f'{d}/{c}_{f:02d}.png').convert('RGBA'); px = g.load()
      if c == 'resplandor':
        m = Image.new('L', (w, hh), 0); mp = m.load()
        for y in range(hh):
          for x in range(w): mp[x, y] = 255 if px[x, y][3] >= 128 else 0
        bl = m.filter(ImageFilter.GaussianBlur(2.4)).point(lambda v: 0 if v < 30 else 50 if v < 90 else 85 if v < 170 else 110)
        glow = Image.new('RGBA', (w, hh), h(pal['luz'][1])); glow.putalpha(bl); out.alpha_composite(glow); continue
      cols = pal[c] if c in pal else pal['luz']; o = Image.new('RGBA', (w, hh), (0, 0, 0, 0)); q = o.load()
      for y in range(hh):
        for x in range(w):
          r, _, _, al = px[x, y]
          if al >= 128: q[x, y] = h(cols[3 if r > 230 else 2 if r > 150 else 1 if r > 85 else 0], 220 if c == 'agua' else 255)
      if c in ('luz', 'oro'):
        m = Image.new('L', (w, hh), 0); mp = m.load()
        for y in range(hh):
          for x in range(w):
            if q[x, y][3] and sum(q[x, y][:3]) > 520: mp[x, y] = 255
        bl = m.filter(ImageFilter.GaussianBlur(2.0)).point(lambda v: 0 if v < 25 else 60 if v < 70 else 100 if v < 140 else 135)
        glow = Image.new('RGBA', (w, hh), h(pal['luz'][1])); glow.putalpha(bl); out.alpha_composite(glow)
      out.alpha_composite(o)
    res.append(out)
  return res, (int(ox), int(oy))
if __name__ == '__main__':
  for cana, efs in {'bambu': ['chapuzon', 'bambu_lanzar', 'bambu_sacar'], 'suerte': ['chapuzon', 'suerte_lanzar', 'suerte_pica', 'suerte_sacar']}.items():
    for ef in efs:
      fr, o = cuadros(ef, cana); w, hh = fr[0].size
      im = Image.new('RGBA', (w * len(fr), hh))
      for i, c in enumerate(fr): im.paste(c, (i * w, 0))
      im.save(f'{OUT}/{cana}-{ef.split("_")[-1]}.png'); open(f'{OUT}/{cana}-{ef.split("_")[-1]}.txt', 'w').write(f'{len(fr)} {w} {hh} {o[0]} {o[1]}\n')
  print('ok')
