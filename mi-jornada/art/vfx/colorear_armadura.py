# Pasa los renders grises de armadura.py a cada mineral (luz cálida) y arma las hojas del juego + un gif de muestra.
# Uso: python3 -I colorear_armadura.py <renders> <public/jornada/plaza> <salida>
import sys, os, json
from PIL import Image, ImageFilter, ImageDraw, ImageFont
R, PLZ, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
h = lambda s, a=255: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (a,)
hx = lambda c: '#%02x%02x%02x' % tuple(c[:3])
mezcla = lambda a, b, k: hx([round(x + (y - x) * k) for x, y in zip(h(a), h(b))])
# los mismos colores que ARM_COL en plaza-gfx.js: oscuro, medio, claro, brillo, acento
ARM = {'cobre': ['#6b3424', '#b8643a', '#e8995a', '#ffd9a8', '#5fd3b0'], 'mineral': ['#3a3f58', '#7d83a3', '#c3c7dc', '#ffffff', '#f7c548'],
       'plata': ['#4d5470', '#9aa2bf', '#d6dbec', '#ffffff', '#78b4ff'], 'obsidiana': ['#1c1430', '#3b2a57', '#6a4d8f', '#c48bff', '#ff6a3a'],
       'piedra_lunar': ['#24507a', '#4f9fd8', '#9fe0ff', '#ffffff', '#fff1a8']}
NOM = {'cobre': 'Cobre', 'mineral': 'Hierro', 'plata': 'Plata', 'obsidiana': 'Obsidiana', 'piedra_lunar': 'Piedra lunar'}
CALIDA = ['#a8703f', '#f0d09a', '#fff3d0', '#ffffff']
def pal(mn, ef):
  A = ARM[mn]; ac = A[4]
  chispa = [mezcla(ac, '#000000', 0.45), ac, mezcla(ac, '#ffffff', 0.45), '#ffffff']
  if ef == 'equipar':  # la luz es cálida, teñida apenas del mineral
    luz = [mezcla(c, m, 0.3) for c, m in zip(CALIDA, [A[1], A[2], A[3], '#ffffff'])]; glow = mezcla(A[2], '#fff3d0', 0.5)
  else:
    luz = [A[1], A[2], A[3], '#ffffff']; glow = {'obsidiana': A[3], 'piedra_lunar': A[2]}.get(mn, A[2])
  return {'luz': luz, 'chispa': chispa, 'glow': glow}
ORDENC = ['resplandor', 'luz', 'chispa']
def resplandor(mask_src, w, hh, color, k, out, blur, escal):
  m = Image.new('L', (w, hh), 0); mp = m.load(); px = mask_src.load()
  for y in range(hh):
    for x in range(w): mp[x, y] = 255 if px[x, y][3] >= 128 else 0
  bl = m.filter(ImageFilter.GaussianBlur(blur)).point(escal)
  g = Image.new('RGBA', (w, hh), color); g.putalpha(bl.point(lambda v: int(v * k))); out.alpha_composite(g)
def cuadros(ef, mn, solo=None):
  d = f'{R}/{ef}'; n, w, hh, ox, oy, *capas = open(f'{d}/info.txt').read().split(); n, w, hh = int(n), int(w), int(hh)
  P = pal(mn, ef); res = []
  for f in range(n):
    out = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
    for c in ORDENC:
      if c not in capas or (solo and c not in solo): continue
      g = Image.open(f'{d}/{c}_{f:02d}.png').convert('RGBA'); px = g.load()
      if c == 'resplandor':  # luz difusa: se desenfoca y queda a 3 escalones de transparencia; lo más oscuro, más tenue
        vals = [px[x, y][0] for y in range(hh) for x in range(w) if px[x, y][3] >= 128]
        if not vals: continue
        k = 1.0 if max(vals) > 150 else 0.75 if max(vals) > 85 else 0.45
        resplandor(g, w, hh, h(P['glow']), k, out, 2.6, lambda v: 0 if v < 30 else 45 if v < 90 else 80 if v < 170 else 105); continue
      cols = P[c]; o = Image.new('RGBA', (w, hh), (0, 0, 0, 0)); q = o.load()
      for y in range(hh):
        for x in range(w):
          r, _, _, al = px[x, y]
          if al >= 128: q[x, y] = h(cols[3 if r > 230 else 2 if r > 150 else 1 if r > 85 else 0])
      m = Image.new('L', (w, hh), 0); mp = m.load()  # resplandor de lo que brilla: 3 escalones, debajo
      for y in range(hh):
        for x in range(w):
          if q[x, y][3] and px[x, y][0] > 150: mp[x, y] = 255
      bl = m.filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: 0 if v < 25 else 60 if v < 70 else 105 if v < 140 else 140)
      gl = Image.new('RGBA', (w, hh), h(cols[2])); gl.putalpha(bl); out.alpha_composite(gl); out.alpha_composite(o)
    res.append(out)
  return res, (int(ox), int(oy))

def hoja_png(efs, nombre):
  filas = [cuadros(efs(m), m)[0] for m in ARM]; w, hh = filas[0][0].size
  im = Image.new('RGBA', (w * len(filas[0]), hh * len(filas)), (0, 0, 0, 0))
  for j, fl in enumerate(filas):
    for i, c in enumerate(fl): im.paste(c, (i * w, j * hh))
  im.save(f'{OUT}/{nombre}')
hoja_png(lambda m: 'equipar', 'equipar-armadura.png'); hoja_png(lambda m: f'puesta_{m}', 'puesta-armadura.png')

# ---------------- personaje con armadura, igual que armCanvas de plaza-gfx.js (pecho y pies del mismo mineral)
atlas = Image.open(f'{PLZ}/atlas.png').convert('RGBA'); CELL = 24
def cuadro(c, row, col): sx, sy = (c % 6) * 216 + col * CELL, (c // 6) * 120 + row * CELL; return atlas.crop((sx, sy, sx + CELL, sy + CELL))
def arm_canvas(c, row, col, mn):
  im = cuadro(c, row, col).copy(); d = im.load(); A = ARM[mn]
  op = lambda x, y: 0 <= x < CELL and 0 <= y < CELL and d[x, y][3] > 0
  lum = lambda x, y: 0.299 * d[x, y][0] + 0.587 * d[x, y][1] + 0.114 * d[x, y][2]
  def put(x, y, col2):
    if 0 <= x < CELL and 0 <= y < CELL: d[x, y] = h(col2)
  b = max(y + 1 for y in range(CELL) for x in range(CELL) if op(x, y))
  def pinta(y0, y1, cin):
    for y in range(max(0, y0), y1):
      dentro = []
      for x in range(CELL):
        if not op(x, y) or lum(x, y) < 70: continue
        L = lum(x, y); lvl = 2 if L > 200 else 1 if L > 120 else 0
        if y == cin: lvl = 0
        if y == b - 1: lvl = max(0, lvl - 1)
        dentro.append(x); put(x, y, A[lvl])
      if y == cin and dentro: put(dentro[len(dentro) // 2], y, A[4])
      if y == b - 6 and dentro: put(dentro[0], y, A[3])
  borde = '#1d2235'; hombro = []
  for y, lvl in [(b - 6, 2), (b - 5, 1)]:
    xs = [x for x in range(CELL) if op(x, y)]
    if xs: hombro += [(xs[0] - 1, y, A[lvl], -1), (xs[-1] + 1, y, A[lvl], 1)]
  pinta(b - 6, b - 3, b - 4)
  for x, y, c2, s in hombro:
    put(x, y, c2)
    if not op(x + s, y): put(x + s, y, borde)
  for x, y, _, _ in hombro:
    for yy in (y - 1, y + 1):
      if not op(x, yy): put(x, yy, borde)
  pinta(b - 3, b, -1)
  return im

E = {m: cuadros('equipar', m, ['luz', 'chispa']) for m in ARM}; EB = {m: cuadros('equipar', m, ['resplandor']) for m in ARM}
P = {m: cuadros(f'puesta_{m}', m, ['luz', 'chispa']) for m in ARM}; PB = {m: cuadros(f'puesta_{m}', m, ['resplandor']) for m in ARM}
suelo = Image.open(f'{PLZ}/suelo-tierras.png').convert('RGBA')
PW, PH, ESC, L = 200, 52, 5, 120
fondo = suelo.crop((1340, 2200, 1340 + PW, 2200 + PH)); fondo = Image.blend(fondo, Image.new('RGBA', fondo.size, h('#1c2a3a')), 0.4)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
PERS = {'cobre': 1, 'mineral': 0, 'plata': 2, 'obsidiana': 7, 'piedra_lunar': 9}
XS = {m: 20 + j * 40 for j, m in enumerate(ARM)}
frames = []
for t in range(L):
  p = fondo.copy()
  for j, mn in enumerate(ARM):
    x, y = XS[mn], 44; f = t - (10 + j * 8); col = (t * 45 // 125) % 8; c = PERS[mn]
    sb = Image.new('RGBA', p.size); ImageDraw.Draw(sb).ellipse((x - 6, y - 2, x + 6, y + 1), fill=(0, 0, 0, 60)); p.alpha_composite(sb)
    base_im = cuadro(c, 0, col)
    if f < 5: im = base_im  # todavía sin armadura
    else:
      arm = arm_canvas(c, 0, col, mn)
      if f < 10:  # se funde mientras sube la luz
        k = (f - 4) / 6; im = base_im.copy(); a2 = arm.copy(); a2.putalpha(a2.split()[3].point(lambda v: int(v * k))); im.alpha_composite(a2)
      else: im = arm
      if f in (9, 10):  # encaja: el cuerpo se aclara un instante
        wf = Image.new('RGBA', im.size, (255, 255, 255, 0)); wf.putalpha(im.split()[3].point(lambda v: 120 if v and f == 9 else 60 if v else 0)); im = im.copy(); im.alpha_composite(wf)
    # el resplandor va detrás del personaje; las motas, anillos y destellos, delante
    fx, fb = ((E[mn], EB[mn]), f) if 0 <= f < 18 else ((P[mn], PB[mn]), (f - 18) % 16) if f >= 18 else (None, None)
    if fx: cs, (ox, oy) = fx[1]; p.alpha_composite(cs[fb], (x - ox, y - oy))
    p.alpha_composite(im, (x - 12, y - 24))
    if fx: cs, (ox, oy) = fx[0]; p.alpha_composite(cs[fb], (x - ox, y - oy))
  big = p.resize((PW * ESC, PH * ESC), Image.NEAREST)
  lab = Image.new('RGBA', (PW * ESC, 34), h('#16121c')); dl = ImageDraw.Draw(lab)
  for mn in ARM:
    cx = XS[mn] * ESC; tw = dl.textlength(NOM[mn], font=font); dl.text((cx - tw / 2, 5), NOM[mn], font=font, fill=h('#f7c548'))
  out = Image.new('RGBA', (PW * ESC, PH * ESC + 34)); out.paste(lab, (0, 0)); out.paste(big, (0, 34))
  frames.append(out.convert('RGB'))
frames[0].save(f'{OUT}/armaduras.gif', save_all=True, append_images=frames[1:], duration=45, loop=0, optimize=True)
# cuadro de muestra para revisar de cerca: el destello del encaje y el brillo puesto
frames[10 + 4 * 8 + 9].save(f'{OUT}/armaduras-cuadro.png'); frames[L - 1].save(f'{OUT}/armaduras-puestas.png')
print('ok')
# hojas del juego separadas: el resplandor va detrás del personaje y lo demás delante
def hoja_capas(efs, nombre, solo):
  filas = [cuadros(efs(m), m, solo)[0] for m in ARM]; w, hh = filas[0][0].size
  im = Image.new('RGBA', (w * len(filas[0]), hh * len(filas)), (0, 0, 0, 0))
  for j, fl in enumerate(filas):
    for i, c in enumerate(fl): im.paste(c, (i * w, j * hh))
  im.save(f'{OUT}/{nombre}')
for ef, nom in [(lambda m: 'equipar', 'equipar-armadura'), (lambda m: f'puesta_{m}', 'puesta-armadura')]:
  hoja_capas(ef, f'{nom}-atras.png', ['resplandor']); hoja_capas(ef, f'{nom}-frente.png', ['luz', 'chispa'])
print('hojas ok')
