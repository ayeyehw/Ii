# Pasa los cuadros grises de golpe.py a los colores de cada mineral (por nivel de brillo) con contorno oscuro.
# Sale una tira por mineral en una sola hoja: filas = minerales (orden de MINERALES), columnas = 8 cuadros de 32x32.
# Uso: python3 -I art/vetas/vetas.py <carpeta gris> <salida.png>
import sys
from PIL import Image
GRIS, OUT = sys.argv[1], sys.argv[2]
COL = {  # oscuro, medio, claro, brillo (MINERALES[m].color en lib/plaza-armaduras.mjs; el hierro de la veta lleva su óxido)
  'mineral': ['#3a3f58', '#7d83a3', '#c3c7dc', '#ffffff'], 'cobre': ['#6b3424', '#b8643a', '#e8995a', '#ffd9a8'],
  'plata': ['#4d5470', '#9aa2bf', '#d6dbec', '#ffffff'], 'obsidiana': ['#1c1430', '#3b2a57', '#8a5ad0', '#ff9a6a'],
  'piedra_lunar': ['#24507a', '#4f9fd8', '#9fe0ff', '#ffffff']}
BORDE = (29, 23, 36, 255)
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
N, PX = 8, 32
hoja = Image.new('RGBA', (N * PX, len(COL) * PX), (0, 0, 0, 0))
for j, (m, c) in enumerate(COL.items()):
  for f in range(N):
    g = Image.open(f'{GRIS}/f{f}.png').convert('RGBA'); px = g.load(); o = Image.new('RGBA', (PX, PX), (0, 0, 0, 0)); q = o.load()
    for y in range(PX):
      for x in range(PX):
        r, _, _, a = px[x, y]
        if a < 128: continue
        q[x, y] = h(c[3 if r > 230 else 2 if r > 150 else 1 if r > 85 else 0])
    for y in range(PX):  # contorno de 1 px alrededor de todo
      for x in range(PX):
        if q[x, y][3] == 0 and any(0 <= x + dx < PX and 0 <= y + dy < PX and q[x + dx, y + dy][3] and q[x + dx, y + dy] != BORDE for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
          q[x, y] = BORDE
    hoja.paste(o, (f * PX, j * PX))
hoja.save(OUT); print('ok', hoja.size)
