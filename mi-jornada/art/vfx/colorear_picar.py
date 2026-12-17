# Pasa los renders grises de picar.py a cada mineral (luz cálida: sin contorno, resplandor suave a 3 escalones)
# y arma las hojas del juego + un gif de muestra.
# Uso: python3 -I colorear_picar.py <renders> <public/jornada/plaza> <salida>
import sys, os
from PIL import Image, ImageFilter, ImageDraw, ImageFont
R, PLZ, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
h = lambda s, a=255: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (a,)
# piedra (oscuro..claro), mena (MINERALES[m].color), chispas; el orden es el de las filas de golpe-veta.png
MIN = {
  'mineral': {'piedra': ['#2e2a3c', '#4a4660', '#6e6a80', '#9e99b8'], 'mena': ['#3a3f58', '#7d83a3', '#c3c7dc', '#ffffff'], 'luz': ['#b8643a', '#ffb35a', '#ffe2a0', '#fffbe8']},
  'cobre': {'piedra': ['#2e2a3c', '#4a4660', '#6e6a80', '#9e99b8'], 'mena': ['#6b3424', '#b8643a', '#e8995a', '#ffd9a8'], 'luz': ['#b8643a', '#ff9a4a', '#ffd08a', '#fff4dc']},
  'plata': {'piedra': ['#262a3c', '#3e4258', '#646a84', '#9097b4'], 'mena': ['#4d5470', '#9aa2bf', '#d6dbec', '#ffffff'], 'luz': ['#646a84', '#b8c8f0', '#e6eeff', '#ffffff']},
  'obsidiana': {'piedra': ['#160f18', '#2a1e2a', '#4a3640', '#6e5560'], 'mena': ['#1c1430', '#3b2a57', '#8a5ad0', '#ff9a6a'], 'luz': ['#6a2a8a', '#c07ef0', '#ffb08a', '#fff0e0']},
  'piedra_lunar': {'piedra': ['#24283c', '#3a3e58', '#5a6080', '#8a92b4'], 'mena': ['#24507a', '#4f9fd8', '#9fe0ff', '#ffffff'], 'luz': ['#24507a', '#4f9fd8', '#9fe0ff', '#ffffff']},
}
PAL_CAPA = {'roca': 'piedra', 'polvo': 'piedra', 'mena': 'mena', 'luz': 'luz', 'resplandor': 'luz'}
ALFA = {'polvo': 130, 'resplandor': 100}

def cuadros(ef, mn):
  d = f'{R}/{ef}'; n, w, hh, ox, oy, *capas = open(f'{d}/info.txt').read().split(); n, w, hh = int(n), int(w), int(hh)
  pal = MIN[mn]; res = []
  for f in range(n):
    out = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
    for c in ['resplandor', 'polvo', 'roca', 'mena', 'luz']:
      if c not in capas: continue
      g = Image.open(f'{d}/{c}_{f:02d}.png').convert('RGBA'); px = g.load(); o = Image.new('RGBA', (w, hh), (0, 0, 0, 0)); q = o.load()
      if c == 'resplandor':  # luz difusa: la forma se desenfoca y queda a 3 escalones de transparencia
        m = Image.new('L', (w, hh), 0); mp = m.load()
        for y in range(hh):
          for x in range(w): mp[x, y] = 255 if px[x, y][3] >= 128 else 0
        k = max(px[x, y][0] for y in range(hh) for x in range(w)) if any(px[x, y][3] >= 128 for y in range(hh) for x in range(w)) else 0
        bl = m.filter(ImageFilter.GaussianBlur(2.6)).point(lambda v: 0 if v < 30 else 45 if v < 90 else 80 if v < 170 else 105)
        glow = Image.new('RGBA', (w, hh), h(pal['luz'][2 if k > 150 else 1])); glow.putalpha(bl); out.alpha_composite(glow); continue
      cols = pal[PAL_CAPA[c]]; a = ALFA.get(c, 255)
      for y in range(hh):
        for x in range(w):
          r, _, _, al = px[x, y]
          if al >= 128: q[x, y] = h(cols[3 if r > 230 else 2 if r > 150 else 1 if r > 85 else 0], a)
      if c in ('luz', 'mena'):  # resplandor de lo que brilla: 3 escalones, debajo
        m = Image.new('L', (w, hh), 0); mp = m.load()
        for y in range(hh):
          for x in range(w):
            if q[x, y][3] and sum(q[x, y][:3]) > 520: mp[x, y] = 255
        bl = m.filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: 0 if v < 25 else 60 if v < 70 else 105 if v < 140 else 140)
        glow = Image.new('RGBA', (w, hh), h(pal['luz'][2])); glow.putalpha(bl); out.alpha_composite(glow)
      out.alpha_composite(o)
    res.append(out)
  return res, (int(ox), int(oy))

def hoja(ef, minerales, nombre):
  filas = [cuadros(ef, m)[0] for m in minerales]; w, hh = filas[0][0].size
  im = Image.new('RGBA', (w * len(filas[0]), hh * len(filas)), (0, 0, 0, 0))
  for j, fl in enumerate(filas):
    for i, c in enumerate(fl): im.paste(c, (i * w, j * hh))
  im.save(f'{OUT}/{nombre}'); return im

ORDEN = list(MIN)
hoja('golpe', ORDEN, 'golpe-veta.png'); hoja('romper', ORDEN, 'romper-veta.png');
au = [cuadros('aura_obsidiana', 'obsidiana')[0], cuadros('aura_lunar', 'piedra_lunar')[0]]
im = Image.new('RGBA', (32 * 16, 40 * 2), (0, 0, 0, 0))
for j, fl in enumerate(au):
  for i, c in enumerate(fl): im.paste(c, (i * 32, j * 40))
im.save(f'{OUT}/aura-veta.png')

# ---------------- gif de muestra: las 5 vetas, tres golpes y se rompen; obsidiana y lunar con su aura
VETAS = {'mineral': ['#4a4660', '#6e6a80', '#9e99b8', '#d8894a', '#fff3d0'], 'cobre': ['#4a4660', '#6e6a80', '#9e99b8', '#e8995a', '#5fd3b0'],
         'plata': ['#3e4258', '#646a84', '#9097b4', '#e3e7f3', '#ffffff'], 'obsidiana': ['#2a1e2a', '#4a3640', '#6e5560', '#8a5ad0', '#ff6a3a'],
         'piedra_lunar': ['#3a3e58', '#5a6080', '#8a92b4', '#9fe0ff', '#ffffff']}
NOM = {'mineral': 'Hierro', 'cobre': 'Cobre', 'plata': 'Plata', 'obsidiana': 'Obsidiana', 'piedra_lunar': 'Piedra lunar'}
def veta_img(mn, blanco=False):
  im = Image.new('RGBA', (22, 18), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x, y = 11, 16
  bajo, medio, alto, v, _ = VETAS[mn]; R_ = lambda x0, y0, w, hh, c: d.rectangle((x0, y0, x0 + w - 1, y0 + hh - 1), fill=c)
  R_(x - 9, y - 11, 18, 11, '#1d1724'); R_(x - 7, y - 13, 14, 2, '#1d1724'); R_(x - 8, y - 10, 16, 9, medio); R_(x - 6, y - 12, 12, 2, medio)
  R_(x - 6, y - 11, 6, 3, alto); R_(x - 7, y - 8, 3, 2, alto); R_(x + 2, y - 5, 6, 4, bajo)
  for a in ((x - 3, y - 6, 2, 2), (x + 3, y - 9, 2, 1), (x + 1, y - 3, 1, 1), (x + 4, y - 4, 2, 1)): R_(*a, v)
  if blanco:  # destello al recibir el golpe: la silueta se aclara
    m = im.split()[3]; wf = Image.new('RGBA', im.size, (255, 255, 255, 0)); wf.putalpha(m.point(lambda a: 140 if a else 0)); im.alpha_composite(wf)
  return im
G = {m: cuadros('golpe', m) for m in ORDEN}; RO = {m: cuadros('romper', m) for m in ORDEN}
AU = {'obsidiana': (au[0], (16, 36)), 'piedra_lunar': (au[1], (16, 36))}
suelo = Image.open(f'{PLZ}/suelo-tierras.png').convert('RGBA')
PW, PH, ESC, L = 250, 80, 4, 84
FX0, FY0 = 1320, 2180
fondo = suelo.crop((FX0, FY0, FX0 + PW, FY0 + PH))
fondo = Image.blend(fondo, Image.new('RGBA', fondo.size, h('#1c2a3a')), 0.45)  # al atardecer, para que se vea la luz
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
frames = []
for t in range(L):
  p = fondo.copy()
  for j, mn in enumerate(ORDEN):
    x, y = 29 + j * 48, 62; f = (t - j * 3) % L
    golpes = [2, 16, 30]; rompe = 44; vuelve = 72
    gi = next((f - g for g in golpes if 0 <= f - g < 12), None)
    if mn in AU and not (rompe <= f < vuelve):
      cs, (ox, oy) = AU[mn]; p.alpha_composite(cs[t % 16], (x - ox, y - oy))
    if f < rompe or f >= vuelve:
      sh = (1 if gi in (0, 2) else -1 if gi in (1, 3) else 0) if gi is not None else 0
      vi = veta_img(mn, blanco=gi in (0, 1))
      if f >= vuelve: a = min(1, (f - vuelve) / 9); vi.putalpha(vi.split()[3].point(lambda v: int(v * a)))
      p.alpha_composite(vi, (x - 11 + sh, y - 16))
    if gi is not None: cs, (ox, oy) = G[mn]; p.alpha_composite(cs[gi], (x - ox, y - 8 - oy))
    if 0 <= f - rompe < 16: cs, (ox, oy) = RO[mn]; p.alpha_composite(cs[f - rompe], (x - ox, y - oy))
  big = p.resize((PW * ESC, PH * ESC), Image.NEAREST)
  lab = Image.new('RGBA', (PW * ESC, 34), h('#16121c')); d = ImageDraw.Draw(lab)
  for j, mn in enumerate(ORDEN):
    cx = (29 + j * 48) * ESC; tw = d.textlength(NOM[mn], font=font); d.text((cx - tw / 2, 5), NOM[mn], font=font, fill=h('#f7c548'))
  out = Image.new('RGBA', (PW * ESC, PH * ESC + 34)); out.paste(lab, (0, 0)); out.paste(big, (0, 34))
  frames.append(out.convert('RGB'))
frames[0].save(f'{OUT}/picar.gif', save_all=True, append_images=frames[1:], duration=45, loop=0, optimize=True)
print('ok')
