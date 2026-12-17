# Pasa los renders grises de talar.py a cada bioma (luz cálida) y arma las hojas del juego + un gif de muestra.
# Uso: python3 -I colorear_talar.py <renders> <public/jornada/plaza> <salida>
import sys, os, json, math
from PIL import Image, ImageFilter, ImageDraw, ImageFont
R, PLZ, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
h = lambda s, a=255: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (a,)
BASE = {'madera': ['#3e2416', '#6b4128', '#a8703f', '#e0b07a'], 'polvo': ['#4a3e30', '#7a6650', '#b09a78', '#e0cfa8'], 'luz': ['#a8703f', '#f0d09a', '#fff3d0', '#ffffff']}
# hojas de cada bioma donde crece el árbol viejo (ARBOLES_ZONA: pradera arbolClaro, bruma brumaArbol, ruinas otonoArbol)
MIN = {'pradera': dict(BASE, hoja=['#2f6a3a', '#4f9a3f', '#8cc63f', '#d4ee7a']),
       'bruma': dict(BASE, hoja=['#1e3322', '#3f5f31', '#68823d', '#aab85c']),
       'ruinas': dict(BASE, hoja=['#6e2a28', '#c55c2e', '#e8963b', '#f9d36f'])}
PAL_CAPA = {'madera': 'madera', 'polvo': 'polvo', 'hoja': 'hoja', 'luz': 'luz', 'resplandor': 'luz'}
ALFA = {'polvo': 130, 'resplandor': 100}
ORDENC = ['resplandor', 'polvo', 'madera', 'hoja', 'luz']
def cuadros(ef, mn):
  d = f'{R}/{ef}'; n, w, hh, ox, oy, *capas = open(f'{d}/info.txt').read().split(); n, w, hh = int(n), int(w), int(hh)
  pal = MIN[mn]; res = []
  for f in range(n):
    out = Image.new('RGBA', (w, hh), (0, 0, 0, 0))
    for c in ORDENC:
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
      if c == 'luz':  # resplandor de lo que brilla: 3 escalones, debajo
        m = Image.new('L', (w, hh), 0); mp = m.load()
        for y in range(hh):
          for x in range(w):
            if q[x, y][3] and sum(q[x, y][:3]) > 520: mp[x, y] = 255
        bl = m.filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: 0 if v < 25 else 60 if v < 70 else 105 if v < 140 else 140)
        glow = Image.new('RGBA', (w, hh), h(pal['luz'][2])); glow.putalpha(bl); out.alpha_composite(glow)
      out.alpha_composite(o)
    res.append(out)
  return res, (int(ox), int(oy))

def hoja_png(ef, nombre):
  filas = [cuadros(ef, m)[0] for m in MIN]; w, hh = filas[0][0].size
  im = Image.new('RGBA', (w * len(filas[0]), hh * len(filas)), (0, 0, 0, 0))
  for j, fl in enumerate(filas):
    for i, c in enumerate(fl): im.paste(c, (i * w, j * hh))
  im.save(f'{OUT}/{nombre}')
hoja_png('golpe', 'golpe-arbol.png'); hoja_png('caida', 'caida-arbol.png')

# ---------------- árboles como los dibuja el juego (arbolesBiomas)
atlas = Image.open(f'{PLZ}/atlas.png').convert('RGBA'); J = json.load(open(f'{PLZ}/atlas.json'))
def frame(k): x, y, w, hh = J['frames'][k]; return atlas.crop((x, y, x + w, y + hh))
def dehex(t): return {int(k, 16): h('#' + v)[:3] for k, v in t.items()}
OTONO = dehex({'233b36': '4a1e22', '2a594f': '6e2a28', '336b4f': '8c3529', '3b7d4f': 'a8452b', '3f943e': 'c55c2e', '63ab3f': 'dd7c34', '84b841': 'e8963b', 'a4c443': 'f0ae45', 'b6ca4e': 'f4bf55', 'c8d45d': 'f9d36f'})
BH = dehex({'233b36': '16261e', '2a594f': '1e3322', '336b4f': '284227', '3b7d4f': '33502c', '3f943e': '3f5f31', '63ab3f': '526f36', '84b841': '68823d', 'a4c443': '7f9545', 'b6ca4e': '93a64e', 'c8d45d': 'aab85c'})
BP = dehex({'233b36': '1a2e26', '2a594f': '1f3a2c', '336b4f': '264733', '3b7d4f': '2e553a', '3f943e': '386440', '63ab3f': '4a7646'})
MP = dehex({'233b36': '243a30', '2a594f': '33503f', '336b4f': '3d5e45', '3b7d4f': '46694b', '3f943e': '4f7450', '63ab3f': '5b7f54'})
luz = lambda c: c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11
verde = lambda r, g, b: g > r + 8 and g >= b
def otono(OT, MPi):
  im = frame('arbol').copy(); px = im.load(); w, hh = im.size
  tronco = next((y for y in range(hh) for x in range(w) if px[x, y][3] and px[x, y][0] > px[x, y][1] + 20 and px[x, y][0] > 90), hh)
  for y in range(hh):
    for x in range(w):
      r, g, b, a = px[x, y]
      if not a or not verde(r, g, b): continue
      t = MPi if y >= tronco else OT; k = (r << 16) | (g << 8) | b
      col = t.get(k) or min(t.items(), key=lambda kv: abs(luz(((kv[0] >> 16), (kv[0] >> 8) & 255, kv[0] & 255)) - luz((r, g, b))))[1]
      px[x, y] = col + (a,)
  return im
ARB = {'pradera': frame('arbolClaro'), 'bruma': otono(BH, BP), 'ruinas': otono(OTONO, MP)}
NOM = {'pradera': 'Pradera', 'bruma': 'Bosque de Bruma', 'ruinas': 'Ruinas'}
GIRO = lambda f: 88 * min(1.0, f / 8) ** 2

G = {m: cuadros('golpe', m) for m in MIN}; C = {m: cuadros('caida', m) for m in MIN}
suelo = Image.open(f'{PLZ}/suelo-tierras.png').convert('RGBA')
PW, PH, ESC, L = 260, 92, 3, 100
fondo = suelo.crop((1320, 2160, 1320 + PW, 2160 + PH)); fondo = Image.blend(fondo, Image.new('RGBA', fondo.size, h('#1c2a3a')), 0.4)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
def girar(im, deg):  # gira el árbol sobre su pie (centro de abajo), sin suavizar
  w, hh = im.size; S = 2 * hh + 4; c = Image.new('RGBA', (S, S)); c.paste(im, (S // 2 - w // 2, S // 2 - hh))
  return c.rotate(-deg, resample=Image.NEAREST, center=(S // 2, S // 2)), (S // 2, S // 2)
frames = []
for t in range(L):
  p = fondo.copy(); d = ImageDraw.Draw(p)
  for j, mn in enumerate(MIN):
    x, y = 32 + j * 82, 80; f = (t - j * 4) % L
    golpes = [2, 18, 34]; cae = 50; vuelve = 86
    gi = next((f - g for g in golpes if 0 <= f - g < 14), None)
    arb = ARB[mn]
    if f < cae or f >= vuelve:
      sh = (1 if gi in (0, 2) else -1 if gi in (1, 3) else 0) if gi is not None else 0
      a = 1 if f < vuelve else min(1, (f - vuelve) / 9)
      sb = Image.new('RGBA', p.size); ImageDraw.Draw(sb).ellipse((x - 11, y - 3, x + 11, y + 3), fill=(0, 0, 0, int(64 * a))); p.alpha_composite(sb)
      im = arb.copy()
      if gi in (0, 1): m = im.split()[3]; wf = Image.new('RGBA', im.size, (255, 255, 255, 0)); wf.putalpha(m.point(lambda v: 110 if v else 0)); im.alpha_composite(wf)
      if a < 1: im.putalpha(im.split()[3].point(lambda v: int(v * a)))
      p.alpha_composite(im, (x - im.width // 2 + sh, y - im.height))
    elif f - cae < 22:  # cae y queda tendido; se desvanece entre el polvo
      k = f - cae; im, (cx, cy) = girar(arb, GIRO(k))
      if k > 11: a = max(0, 1 - (k - 11) / 9); im.putalpha(im.split()[3].point(lambda v: int(v * a)))
      if k == 8: im = im.transform(im.size, Image.AFFINE, (1, 0, 0, 0, 1, -1), resample=Image.NEAREST)  # rebote al tocar el suelo
      p.alpha_composite(im, (x - cx, y - cy))
    if gi is not None and f < cae: cs, (ox, oy) = G[mn]; p.alpha_composite(cs[gi], (x - ox, y - oy))
    if 0 <= f - cae < 24: cs, (ox, oy) = C[mn]; p.alpha_composite(cs[f - cae], (x - ox, y - oy))
  big = p.resize((PW * ESC, PH * ESC), Image.NEAREST)
  lab = Image.new('RGBA', (PW * ESC, 34), h('#16121c')); dl = ImageDraw.Draw(lab)
  for j, mn in enumerate(MIN):
    cx = (32 + j * 82) * ESC + 40; tw = dl.textlength(NOM[mn], font=font); dl.text((cx - tw / 2, 5), NOM[mn], font=font, fill=h('#f7c548'))
  out = Image.new('RGBA', (PW * ESC, PH * ESC + 34)); out.paste(lab, (0, 0)); out.paste(big, (0, 34))
  frames.append(out.convert('RGB'))
frames[0].save(f'{OUT}/talar.gif', save_all=True, append_images=frames[1:], duration=45, loop=0, optimize=True)
print('ok')
