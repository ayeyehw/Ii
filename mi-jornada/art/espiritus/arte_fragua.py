# Arte de la Fragua del Portón para el juego: el suelo (suelo-fragua.png) y la hoja de adornos con pie (fragua.png + fragua.json).
# Prototipo con la hoja Old Hideout de CrossCode (como el claro de las adopciones) + piezas propias de la fragua.
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw
OUTDIR = sys.argv[1] if len(sys.argv) > 1 else '/home/user/bl/zona/juego'
import os; os.makedirs(OUTDIR, exist_ok=True)
D = json.load(open('/home/user/bl/zona/decor.json'))
W, H = D['W'], D['H']
OH = Image.open('/home/user/bl/zona/oh.png').convert('RGBA')
JARDIN = Image.open('/home/claude/ii/mi-jornada/public/jornada/plaza/adopcion-jardin.png').convert('RGBA')

def cr(x0, y0, x1, y1, borrar=None):
    c = OH.crop((x0, y0, x1, y1))
    if borrar:
        d = ImageDraw.Draw(c)
        for bx in borrar: d.rectangle((bx[0] - x0, bx[1] - y0, bx[2] - x0 - 1, bx[3] - y0 - 1), fill=(0, 0, 0, 0))
    return c.crop(c.getbbox())

def sin_morado(img, x0, y0, x1, y1):  # borra el follaje morado de otro dibujo que se cuela en el recorte
    a = np.array(img); r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    m = (r > g + 12) & (b > g) ; m[:y0] = False; m[y1:] = False; m[:, :x0] = False; m[:, x1:] = False
    a[m, 3] = 0; return Image.fromarray(a)
OH = sin_morado(OH, 288, 300, 340, 350)
S = {
    'casa': cr(188, 310, 336, 462, borrar=[(188, 310, 214, 342)]),
    'torii': cr(10, 512, 180, 688, borrar=[(62, 586, 128, 688)]),
    'farol': cr(252, 176, 284, 252),
    'arbolG': cr(288, 188, 452, 422, borrar=[(288, 296, 342, 422), (440, 296, 452, 422), (288, 188, 330, 232), (330, 188, 452, 197)]),
    'arbolM': cr(300, 32, 362, 112),
    'arbolM2': cr(368, 62, 486, 170),
    'arbusto': cr(290, 470, 354, 514),
    'roca': cr(208, 466, 282, 514),
    'piedra1': cr(176, 250, 208, 286), 'piedra2': cr(176, 286, 208, 320),
    'bambuG': cr(0, 172, 96, 247),
    'bambu1': cr(196, 518, 222, 566), 'bambu2': cr(226, 518, 252, 566), 'bambu3': cr(290, 530, 318, 566),
    'baranda': cr(368, 516, 448, 544),
}

# ---------- piezas propias (paleta del jardín: contorno azul noche, maderas cálidas, piedra azulada) ----------
OUT = (14, 12, 30, 255)
PIEDRA = [(46, 50, 80, 255), (70, 74, 110, 255), (92, 98, 140, 255), (122, 130, 172, 255)]
MADERA = [(70, 40, 34, 255), (108, 64, 48, 255), (146, 92, 64, 255), (182, 124, 84, 255)]
def lienzo(w, h): c = Image.new('RGBA', (w, h)); return c, ImageDraw.Draw(c)

def ladrillos(d, x0, y0, x1, y1, alto=5, largo=10):
    d.rectangle((x0, y0, x1, y1), fill=PIEDRA[1])
    for j, yy in enumerate(range(y0 + 1, y1, alto)):
        off = (largo // 2) if j % 2 else 0
        for xx in range(x0 + 1 - off, x1, largo):
            a, b = max(x0 + 1, xx), min(x1 - 1, xx + largo - 2)
            if b > a: d.rectangle((a, yy, b, min(y1 - 1, yy + alto - 2)), fill=PIEDRA[2]); d.line((a, yy, b, yy), fill=PIEDRA[3])

def chimenea():
    c, d = lienzo(20, 50)
    d.rectangle((1, 4, 18, 49), fill=OUT); ladrillos(d, 2, 5, 17, 48)
    d.rectangle((0, 0, 19, 5), fill=OUT); d.rectangle((1, 1, 18, 4), fill=PIEDRA[2]); d.line((1, 1, 18, 1), fill=PIEDRA[3])
    d.rectangle((4, 2, 15, 3), fill=(26, 20, 30, 255))  # la boca, oscura
    d.line((2, 6, 2, 47), fill=PIEDRA[0])
    return c
def horno():
    c, d = lienzo(40, 36)
    d.rectangle((0, 2, 39, 35), fill=OUT); ladrillos(d, 1, 3, 38, 34)
    d.rectangle((0, 0, 39, 4), fill=OUT); d.rectangle((1, 1, 38, 3), fill=PIEDRA[2]); d.line((1, 1, 38, 1), fill=PIEDRA[3])
    # boca en arco: brasas
    d.rectangle((9, 14, 30, 35), fill=OUT); d.pieslice((9, 6, 30, 24), 180, 360, fill=OUT)
    d.rectangle((11, 16, 28, 35), fill=(150, 40, 30, 255)); d.pieslice((11, 8, 28, 24), 180, 360, fill=(150, 40, 30, 255))
    d.rectangle((12, 22, 27, 35), fill=(255, 110, 40, 255)); d.pieslice((12, 12, 27, 28), 180, 360, fill=(255, 110, 40, 255))
    d.rectangle((14, 27, 25, 35), fill=(255, 190, 80, 255)); d.rectangle((16, 31, 23, 35), fill=(255, 242, 190, 255))
    for x in (13, 18, 22, 26): d.point((x, 34), fill=(90, 30, 30, 255))
    d.rectangle((7, 4, 32, 6), fill=PIEDRA[0])  # dintel
    return c
def pila():
    c, d = lienzo(42, 20)
    d.rectangle((0, 5, 41, 19), fill=OUT); d.rectangle((1, 6, 40, 18), fill=MADERA[1]); d.line((1, 6, 40, 6), fill=MADERA[2])
    for x in (1, 13, 27, 40): d.line((x, 7, x, 18), fill=MADERA[0])
    d.line((1, 12, 40, 12), fill=(60, 60, 80, 255)); d.line((1, 13, 40, 13), fill=(110, 110, 140, 255))  # zuncho de hierro
    d.rectangle((2, 3, 39, 8), fill=OUT); d.rectangle((3, 4, 38, 7), fill=(28, 84, 140, 255))
    d.line((5, 5, 12, 5), fill=(120, 200, 250, 255)); d.line((20, 6, 26, 6), fill=(90, 170, 230, 255)); d.line((31, 5, 35, 5), fill=(150, 220, 255, 255))
    return c
def cajon(col):
    c, d = lienzo(24, 22)
    d.rectangle((0, 7, 23, 21), fill=OUT); d.rectangle((1, 8, 22, 20), fill=MADERA[1]); d.line((1, 14, 22, 14), fill=MADERA[0])
    d.line((1, 8, 22, 8), fill=MADERA[2]); d.line((1, 15, 22, 15), fill=MADERA[2])
    for x in (1, 22): d.line((x, 8, x, 20), fill=MADERA[0])
    piedras = [(2, 4), (7, 2), (12, 3), (17, 4), (5, 6), (10, 6), (15, 6)]
    for i, (x, y) in enumerate(piedras):
        d.rectangle((x, y, x + 4, y + 3), fill=OUT); d.rectangle((x + 1, y + 1, x + 3, y + 2), fill=col[i % 3]); d.point((x + 1, y + 1), fill=col[2])
    return c
def lena():
    c, d = lienzo(28, 18)
    for (x, y) in [(0, 9), (9, 9), (18, 9), (4, 3), (13, 3), (8, -2)]:
        if y < 0: continue
        d.ellipse((x, y, x + 9, y + 8), fill=MADERA[1], outline=OUT); d.ellipse((x + 2, y + 2, x + 6, y + 5), fill=MADERA[3]); d.point((x + 4, y + 3), fill=MADERA[2])
    return c
def molde():  # el molde tapado de la animación: dos mitades, zunchos y cuatro runas
    c, d = lienzo(20, 16)
    d.rectangle((0, 2, 19, 15), fill=OUT); d.rectangle((1, 3, 18, 14), fill=(150, 96, 60, 255)); d.line((10, 3, 10, 14), fill=(84, 52, 38, 255))
    d.line((1, 3, 18, 3), fill=(200, 146, 96, 255)); d.rectangle((1, 6, 18, 7), fill=(64, 66, 90, 255)); d.point((4, 6), fill=(150, 150, 180, 255)); d.point((15, 6), fill=(150, 150, 180, 255))
    for x in (3, 7, 13, 16): d.line((x, 10, x, 12), fill=(255, 196, 92, 255)); d.point((x, 9), fill=(255, 230, 150, 255))
    d.rectangle((6, 0, 9, 2), fill=OUT); d.rectangle((7, 1, 8, 2), fill=(60, 60, 80, 255))  # embudito
    return c
def letrero():
    c, d = lienzo(26, 20)
    d.line((5, 0, 5, 5), fill=OUT); d.line((20, 0, 20, 5), fill=OUT)
    d.rectangle((0, 5, 25, 19), fill=OUT); d.rectangle((1, 6, 24, 18), fill=MADERA[1]); d.line((1, 6, 24, 6), fill=MADERA[2]); d.line((1, 18, 24, 18), fill=MADERA[0])
    oro = (240, 206, 120, 255)
    d.rectangle((6, 9, 19, 10), fill=oro); d.rectangle((5, 9, 6, 9), fill=oro); d.rectangle((10, 11, 15, 13), fill=oro); d.rectangle((8, 14, 17, 15), fill=oro)
    return c
S.update({'chimenea': chimenea(), 'horno': horno(), 'pila': pila(), 'lena': lena(), 'molde': molde(), 'molde2': molde(), 'letrero': letrero(),
          'cajonCobre': cajon([(232, 140, 80, 255), (196, 100, 60, 255), (255, 210, 160, 255)]),
          'cajonLuna': cajon([(110, 190, 255, 255), (196, 139, 255, 255), (230, 245, 255, 255)])})
# anclas especiales (dónde queda el pie respecto del dibujo): [ax, ay] — por defecto el centro de abajo
ANCLA = {'chimenea': (10, 109), 'horno': (20, 38), 'letrero': (13, 50)}

# ---------- la hoja ----------
claves = list(S.keys()); x = 0; y = 0; fila = 0; pos = {}; ANCHO = 640
for k in sorted(claves, key=lambda k: -S[k].height):
    im = S[k]
    if x + im.width > ANCHO: x = 0; y += fila + 1; fila = 0
    pos[k] = (x, y); x += im.width + 1; fila = max(fila, im.height)
hoja = Image.new('RGBA', (ANCHO, y + fila + 1))
meta = {}
for k, (x, y) in pos.items():
    im = S[k]; hoja.paste(im, (x, y))
    ax, ay = ANCLA.get(k, (im.width // 2, im.height))
    meta[k] = [x, y, im.width, im.height, ax, ay]
hoja.save(f'{OUTDIR}/fragua.png', optimize=True)
json.dump(meta, open(f'{OUTDIR}/fragua.json', 'w'), separators=(',', ':'))

# ---------- el suelo ----------
TILE_BASE = JARDIN.crop((0, 112, 32, 144))
TILE_MUSGO = OH.crop((160, 32, 256, 64))
TILE_PIEDRA = OH.crop((32, 0, 64, 32))
suelo = Image.new('RGBA', (W, H))
for yy in range(0, H, 32):
    for xx in range(0, W, 32): suelo.paste(TILE_BASE, (xx, yy))
YY, XX = np.mgrid[0:H, 0:W]
def capa(tile):
    c = Image.new('RGBA', (W, H))
    for yy in range(0, H, tile.height):
        for xx in range(0, W, tile.width): c.paste(tile, (xx, yy))
    return np.array(c)
def poner(tile, m):
    a = capa(tile); a[..., 3] = np.where(m, 255, 0); suelo.alpha_composite(Image.fromarray(a))
def mancha(cx, cy, rx, ry, sem, ruido=0.18):
    ang = np.arctan2(YY - cy, XX - cx); borde = 1 + ruido * np.sin(ang * 5 + sem) + ruido * 0.6 * np.sin(ang * 11 + sem * 2)
    return (((XX - cx) / rx) ** 2 + ((YY - cy) / ry) ** 2) < borde ** 2
musgo = mancha(190, 280, 190, 80, 3) | mancha(480, 290, 120, 72, 5) | mancha(320, 200, 96, 32, 8) | mancha(60, 340, 70, 40, 2)
poner(TILE_MUSGO, musgo)
cx = 320 + 8 * np.sin(YY / 44.0)
camino = (np.abs(XX - cx) < 22 + 3 * np.sin(YY / 7.0)) & (YY > 150)
camino |= (((XX - 196) / 112) ** 2 + ((YY - 268) / 36) ** 2) < 1
camino |= (((XX - 320) / 62) ** 2 + ((YY - 172) / 22) ** 2) < 1
camino |= (((XX - 470) / 40) ** 2 + ((YY - 352) / 12) ** 2) < 1  # el sendero al muelle
camino |= (np.abs(YY - 352 - 4 * np.sin(XX / 30.0)) < 9) & (XX > 330) & (XX < 500)
poner(TILE_PIEDRA, camino)
# borde del camino: una fila oscura abajo de cada piedra para que no se vea pegado
a = np.array(suelo)
bajo = camino & ~np.roll(camino, -1, axis=0)
a[bajo] = (a[bajo] * 0.6).astype(np.uint8); a[bajo, 3] = 255
suelo = Image.fromarray(a)

# el estanque
E = D['ESTANQUE']; EX, EY, ERX, ERY = E['x'], E['y'], E['rx'], E['ry']
ang = np.arctan2(YY - EY, XX - EX)
r = np.sqrt(((XX - EX) / ERX) ** 2 + ((YY - EY) / ERY) ** 2) / (1 + 0.07 * np.sin(ang * 4 + 1) + 0.04 * np.sin(ang * 9))
a = np.array(suelo); rng = np.random.default_rng(4); n = rng.random((H, W))
borde = (r >= 0.9) & (r < 1.06); agua = r < 0.9
piedras = np.where((n > 0.5)[..., None], np.array([96, 104, 150, 255]), np.array([70, 76, 116, 255]))
a[borde] = piedras[borde]
cantos = borde & (((XX // 5 + YY // 3) % 4) == 0); a[cantos] = [44, 48, 80, 255]
luzb = borde & (r < 0.94) & (YY < EY); a[luzb] = [130, 140, 190, 255]
prof = np.clip(r / 0.9, 0, 1)[..., None]
col = np.array([10, 30, 58]) * (1 - prof) + np.array([26, 70, 102]) * prof
a[agua, :3] = col[agua].astype(np.uint8); a[agua, 3] = 255
orilla = agua & (r > 0.8); a[orilla, :3] = (a[orilla, :3] * 0.75).astype(np.uint8)  # sombra de la orilla
suelo = Image.fromarray(a)
d = ImageDraw.Draw(suelo)
# nenúfares (los que flotan quietos; los que se mecen van en código)
for (x, y) in [(446, 300), (566, 288), (548, 320), (470, 318), (530, 274)]:
    d.ellipse((x - 6, y - 3, x + 6, y + 3), fill=(40, 112, 92, 255), outline=(16, 44, 48, 255)); d.line((x, y, x + 5, y - 2), fill=(16, 44, 48, 255)); d.point((x - 3, y - 1), fill=(90, 170, 130, 255))
d.ellipse((563, 285, 567, 289), fill=(255, 170, 220, 255)); d.point((565, 286), fill=(255, 230, 245, 255))
d.ellipse((527, 271, 531, 275), fill=(255, 200, 230, 255))
# el muelle
mx, my, mw, mh = D['MUELLE_RECT']
for k in range(0, mh, 6):
    yk = my + k
    d.rectangle((mx - 1, yk, mx + mw, yk + 4), fill=OUT); d.rectangle((mx, yk + 1, mx + mw - 1, yk + 3), fill=MADERA[1]); d.line((mx, yk + 1, mx + mw - 1, yk + 1), fill=MADERA[2])
    d.point((mx + 3, yk + 2), fill=MADERA[0]); d.point((mx + mw - 4, yk + 2), fill=MADERA[0])
for xp in (mx - 2, mx + mw):
    d.rectangle((xp, my - 3, xp + 2, my + mh), fill=MADERA[0]); d.rectangle((xp, my - 3, xp + 2, my - 2), fill=MADERA[2])
# la terraza del puesto de La del velo: tablas que entran un poco sobre el agua, con pilotes y sombra en el agua
tx, ty, tw, th = D['TABLADO']
d.rectangle((tx - 1, ty + 2, tx + tw, ty + th + 2), fill=(8, 16, 30, 140))  # sombra sobre el agua/pasto
for k in range(0, tw, 7):  # tablas verticales, cada una con su veta
    xk = tx + k; ww = min(6, tw - k - 1)
    if ww <= 0: continue
    d.rectangle((xk, ty, xk + ww, ty + th - 1), fill=MADERA[1 + (k // 7) % 2])
    d.line((xk, ty, xk, ty + th - 1), fill=MADERA[0])
    for yv in range(ty + 3 + (k * 5) % 9, ty + th - 2, 11): d.point((xk + 2 + (yv % 3), yv), fill=MADERA[0])
d.line((tx, ty, tx + tw - 1, ty), fill=MADERA[3])  # canto de arriba con luz
d.rectangle((tx - 1, ty - 1, tx + tw, ty - 1), fill=OUT); d.rectangle((tx - 1, ty + th, tx + tw, ty + th), fill=OUT)
d.line((tx - 1, ty, tx - 1, ty + th), fill=OUT); d.line((tx + tw, ty, tx + tw, ty + th), fill=OUT)
d.rectangle((tx, ty + th - 2, tx + tw - 1, ty + th - 1), fill=MADERA[0])  # el canto de abajo, en sombra
for xp in (tx + 2, tx + tw // 2, tx + tw - 4):  # pilotes que bajan al agua
    d.rectangle((xp, ty - 4, xp + 2, ty), fill=MADERA[0]); d.point((xp, ty - 4), fill=MADERA[2])
    d.line((xp - 2, ty - 6, xp + 4, ty - 6), fill=(120, 170, 210, 200))  # ondita donde entra al agua
# piedras del camino que llegan a la terraza desde el muelle
for (x, y) in [(500, 350), (507, 354), (499, 358)]:
    d.ellipse((x - 3, y - 2, x + 3, y + 2), fill=(96, 104, 150, 255), outline=(44, 48, 80, 255))
# la máscara del agua que se ve (sin muelle ni terraza): ahí adentro nadan los espíritus
mask = np.zeros((H, W), np.uint8); mask[agua & (r < 0.86)] = 255
mx, my, mw, mh = D['MUELLE_RECT']; mask[my - 4:my + mh + 1, mx - 3:mx + mw + 3] = 0
mask[ty - 7:ty + th + 3, tx - 2:tx + tw + 2] = 0
Image.fromarray(np.dstack([np.full((H, W, 3), 255, np.uint8), mask])).save(f'{OUTDIR}/agua-fragua.png', optimize=True)
# sombras suaves bajo los adornos
som = Image.new('RGBA', (W, H)); ds = ImageDraw.Draw(som)
for k, x, y in D['DECOR']:
    if k not in S: continue
    w = S[k].width * (0.5 if k in ('torii', 'casa', 'arbolG') else 0.42)
    ds.ellipse((x - w, y - 4, x + w, y + 3), fill=(6, 8, 24, 90))
BR = D['BRUNI']; ds.ellipse((BR['x'] - 34, BR['y'] - 4, BR['x'] + 20, BR['y'] + 3), fill=(6, 8, 24, 90))
suelo.alpha_composite(som)
suelo.save(f'{OUTDIR}/suelo-fragua.png', optimize=True)

# ---------- vista previa (suelo + adornos por profundidad) ----------
prev = suelo.copy()
for k, x, y in sorted(D['DECOR'], key=lambda o: o[2]):
    sx, sy, w, h, ax, ay = meta[k]; prev.alpha_composite(hoja.crop((sx, sy, sx + w, sy + h)), (x - ax, y - ay))
prev.save(f'{OUTDIR}/previa.png'); prev.resize((W * 2, H * 2), Image.NEAREST).save(f'{OUTDIR}/previa-x2.png')
print('hoja', hoja.size, 'claves', len(meta))
