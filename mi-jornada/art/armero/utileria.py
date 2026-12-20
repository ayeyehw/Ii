# Utilería del taller de Remache, pixel a mano (contorno del tono más oscuro, luz de arriba a la izquierda):
# cajas, caja de minerales, barril de aceite, chatarra, poste de carga, poste de luces y el piso de planchas.
# Uso: python3 -I utileria.py <carpeta>
import sys, os, math, random
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
MAD = ['#2a160c', '#4c2a14', '#6e4022', '#8e5a30', '#b07a44', '#d09a60']
LAT = ['#3a2a08', '#7a6420', '#b8942c', '#e2c050', '#fff0a0']
ACE = ['#1d2235', '#3c4460', '#5e6886', '#8892ae', '#b4bcd4', '#dde3f1']
AZU = ['#10182e', '#1e3058', '#2e4a80', '#4a6aa8', '#7a98d0']
LIN = '#1d2235'
class L:
    def __init__(s, w, h): s.w, s.h, s.p = w, h, {}
    def __setitem__(s, k, c): s.p[k] = c
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.p[(x, y)] = c
    def img(s, extra=None):
        W, H = s.w + 2, s.h + 2; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lleno = {(x + 1, y + 1) for (x, y) in s.p}
        for (x, y), c in s.p.items(): im.putpixel((x + 1, y + 1), hx(c))
        for (x, y) in lleno:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in lleno and 0 <= q[0] < W and 0 <= q[1] < H: im.putpixel(q, hx(LIN))
        for (x, y), c in (extra or {}).items(): im.putpixel((x + 1, y + 1), hx(c))
        return im
def caja(w=16, h=15, tapa=4, carga=None):
    c = L(w, h)
    c.rect(0, 0, w - 1, tapa - 1, MAD[4])                               # tapa
    for y in range(tapa): c[(0, y)] = MAD[5]; c[(w - 1, y)] = MAD[3]
    for x in range(1, w - 1): c[(x, tapa - 1)] = MAD[3]
    if carga:                                                         # caja abierta: asoman cristales
        c.rect(1, 0, w - 2, tapa - 2, MAD[1])
    c.rect(0, tapa, w - 1, h - 1, MAD[3])                                # frente
    for y in range(tapa, h):
        c[(0, y)] = MAD[4]; c[(1, y)] = MAD[4]; c[(w - 2, y)] = MAD[2]; c[(w - 1, y)] = MAD[2]
    for y in (tapa + 3, tapa + 7):
        for x in range(2, w - 2): c[(x, y)] = MAD[1]
    for x in range(2, w - 2): c[(x, tapa)] = MAD[4]
    for (x, y) in ((2, h - 3), (4, tapa + 5), (9, tapa + 1), (11, h - 2)): c[(x, y)] = MAD[2]   # vetas
    for (x, y) in ((0, tapa), (w - 2, tapa), (0, h - 2), (w - 2, h - 2)):  # esquineros de latón
        c[(x, y)] = LAT[3]; c[(x + 1, y)] = LAT[2]; c[(x, y + 1)] = LAT[2]; c[(x + 1, y + 1)] = LAT[1]
    extra = {}
    if carga:
        for i, (x, alto, col) in enumerate(((3, 5, ['#d4fff0', '#86e2c6', '#2e927a']), (6, 7, ['#ffffff', '#dcdce8', '#8a8aa0']), (9, 4, ['#d4fff0', '#86e2c6', '#2e927a']), (12, 6, ['#ffd0d6', '#ff3a4a', '#6e0e1e']))):
            for j in range(alto):
                y = tapa - 2 - j
                extra[(x, y)] = col[0] if j > alto - 3 else col[1]; extra[(x + 1, y)] = col[2] if j < alto - 1 else col[1]
                extra[(x - 1, y)] = LIN if j < alto - 1 else extra.get((x - 1, y), LIN); extra[(x + 2, y)] = LIN
            extra[(x, tapa - 2 - alto)] = LIN; extra[(x + 1, tapa - 2 - alto)] = LIN
        im = c.img(); big = Image.new('RGBA', (im.width, im.height + 8)); big.paste(im, (0, 8))
        for (x, y), col in extra.items():
            if 0 <= y + 9 < big.height: big.putpixel((x + 1, y + 9), hx(col))
        return big
    return c.img()
def pila():  # dos cajas abajo y una arriba, con una lona doblada
    a, b, t = caja(), caja(14, 13, 3), caja(15, 14, 4)
    im = Image.new('RGBA', (34, 30))
    im.alpha_composite(a, (0, 30 - a.height)); im.alpha_composite(b, (17, 30 - b.height)); im.alpha_composite(t, (4, 30 - a.height - t.height + 5))
    lona = L(12, 3); lona.rect(0, 0, 11, 2, '#8a8064'); lona.rect(0, 0, 11, 0, '#b0a684'); lona[(11, 2)] = '#5a5240'; lona[(0, 2)] = '#6a6248'
    im.alpha_composite(lona.img(), (6, 30 - a.height - t.height + 3)); return im
def barril():
    c = L(12, 17)
    for y in range(1, 17):
        for x in range(12):
            c[(x, y)] = AZU[3] if x < 3 else AZU[2] if x < 8 else AZU[1]
    c.rect(1, 0, 10, 1, AZU[4]); c.rect(2, 1, 9, 1, AZU[0]); c[(8, 0)] = ACE[4]        # tapa y tapón
    for y in (4, 13):
        for x in range(12): c[(x, y)] = ACE[4] if x < 4 else ACE[3]
    for x in range(12):                                               # franja de peligro
        for y in (8, 9): c[(x, y)] = '#ecb440' if (x + y) % 4 < 2 else '#1d2235'
    c[(2, 6)] = AZU[4]; c[(2, 11)] = AZU[4]; c[(9, 15)] = AZU[0]
    return c.img()
def chatarra():
    c = L(24, 12); R = random.Random(3)
    for (x0, y0, x1, y1, col) in ((2, 6, 9, 11, ACE[2]), (8, 5, 16, 11, ACE[3]), (14, 7, 22, 11, ACE[1]), (5, 8, 12, 11, ACE[1])):
        c.rect(x0, y0, x1, y1, col); c.rect(x0, y0, x1, y0, ACE[4])
    def engranaje(cx, cy, r):
        for y in range(cy - r - 1, cy + r + 2):
            for x in range(cx - r - 1, cx + r + 2):
                d = math.hypot(x - cx, y - cy); a = math.atan2(y - cy, x - cx)
                diente = r + (1 if math.cos(a * 8) > 0.3 else 0)
                if d <= 0.8: c[(x, y)] = LAT[0]
                elif d <= diente: c[(x, y)] = LAT[3] if y < cy else LAT[2]
    engranaje(6, 5, 3); engranaje(18, 5, 2)
    for x in range(10, 16): c[(x, 3)] = '#de7d3a'; c[(x, 4)] = '#8a3f1e'           # tubo de cobre
    c[(12, 8)] = '#7af2ea'; c[(13, 8)] = '#e0fffc'; c[(12, 9)] = '#1a8a92'; c[(13, 9)] = '#30c4c4'  # ojo de robot viejo
    return c.img()
def poste(luz=1):
    c = L(10, 32)
    c.rect(3, 3, 6, 27, ACE[3]); c.rect(3, 3, 3, 27, ACE[4]); c.rect(6, 3, 6, 27, ACE[2])
    c.rect(2, 1, 7, 2, LAT[3]); c[(2, 2)] = LAT[2]; c[(7, 2)] = LAT[1]                # tapa de latón
    c.rect(4, 8, 5, 10, ACE[0]); c[(4, 9)] = '#86e2c6' if luz else '#2e927a'          # luz de carga
    c.rect(1, 27, 8, 31, ACE[1]); c.rect(1, 27, 8, 27, ACE[3])                        # pie
    for y in range(18, 25):                                                           # carrete de cable
        for x in range(0, 10):
            d = abs(y - 21.5)
            if x in (0, 9): c[(x, y)] = MAD[3]
            elif d < 3: c[(x, y)] = '#22242e' if (x + y) % 2 else '#30323e'
    extra = {(4, -1): '#fff6d0' if luz else '#e2c050', (5, -1): '#ffe08a', (4, -2): LIN, (5, -2): LIN, (3, -1): LIN, (6, -1): LIN}
    im = c.img(); big = Image.new('RGBA', (im.width, im.height + 2)); big.paste(im, (0, 2))
    for (x, y), col in extra.items(): big.putpixel((x + 1, y + 3), hx(col))
    return big
def farolito():  # poste fino para la guirnalda de luces
    c = L(4, 30); c.rect(1, 0, 2, 29, MAD[3]); c.rect(1, 0, 1, 29, MAD[4]); c.rect(0, 0, 3, 1, MAD[2]); return c.img()
def piso(w, h, semilla=5):
    """Tierra apisonada con lajas sueltas, con los mismos tonos del camino de las Afueras (no se roba la vista):
    el borde se deshace en el pasto con su sombra, y las lajas van separadas como en el camino."""
    R = random.Random(semilla); im = Image.new('RGBA', (w, h)); p = im.load()
    CAM = ['#5c4a3a', '#7d6b52', '#9c8664', '#ad9a74', '#bba77f', '#c8b68e', '#dccaa2']; SOMBRA = '#589c38'
    def borde(x, y):
        dx, dy = (x - w / 2) / (w / 2), (y - h / 2) / (h / 2)
        return dx * dx + dy * dy + 0.08 * math.sin(x * 0.45 + y * 0.2) + 0.06 * math.cos(y * 0.8)
    for y in range(h):
        for x in range(w):
            b = borde(x, y)
            if b > 1.0: continue
            if b > 0.86:  # el borde: puntos sueltos de tierra sobre la sombra del pasto
                if R.random() < (1.0 - b) / 0.14 * 0.8: p[x, y] = hx(CAM[2])
                elif R.random() < 0.5: p[x, y] = hx(SOMBRA)
                continue
            r = R.random(); p[x, y] = hx(CAM[3] if r < 0.12 else CAM[1] if r < 0.16 else CAM[2])
    # lajas: piedras planas sueltas, del mismo tono que las del camino
    lajas = []
    for _ in range(400):
        lw, lh = R.randint(6, 10), R.randint(4, 6); x0, y0 = R.randint(4, w - lw - 4), R.randint(3, h - lh - 3)
        if any(not (x0 + lw + 2 < a or a + c + 2 < x0 or y0 + lh + 2 < b or b + d + 2 < y0) for a, b, c, d in lajas): continue
        if borde(x0, y0) > 0.7 or borde(x0 + lw, y0 + lh) > 0.7 or borde(x0 + lw, y0) > 0.7 or borde(x0, y0 + lh) > 0.7: continue
        lajas.append((x0, y0, lw, lh))
        if len(lajas) >= 22: break
    for (x0, y0, lw, lh) in lajas:
        for y in range(y0, y0 + lh):
            for x in range(x0, x0 + lw):
                esquina = (x in (x0, x0 + lw - 1)) and (y in (y0, y0 + lh - 1))
                if esquina: continue
                orilla = x in (x0, x0 + lw - 1) or y in (y0, y0 + lh - 1)
                c = CAM[1] if orilla else CAM[5] if (y == y0 + 1 and x < x0 + lw - 2) else CAM[3] if y == y0 + lh - 2 else CAM[4]
                p[x, y] = hx(c)
        p[x0 + 1, y0 + 1] = hx(CAM[6])
    return im
def tanques():  # tres cilindros de gas, como en el taller de Soul Knight
    im = Image.new('RGBA', (20, 20))
    for i, (x, alto, cuerpo) in enumerate(((0, 16, ['#2a7a72', '#3aa094', '#66c4b4']), (6, 18, ['#8a2a30', '#b84048', '#e07078']), (12, 15, ['#2a7a72', '#3aa094', '#66c4b4']))):
        c = L(5, alto)
        for y in range(2, alto):
            c[(0, y)] = cuerpo[2]; c[(1, y)] = cuerpo[1]; c[(2, y)] = cuerpo[1]; c[(3, y)] = cuerpo[0]; c[(4, y)] = cuerpo[0]
        c.rect(1, 0, 3, 1, ACE[3]); c[(1, 0)] = ACE[4]; c.rect(0, 4, 4, 4, '#ecb440')
        t = c.img(); im.alpha_composite(t, (x, 20 - t.height))
    return im
for n, f in (('tanques', tanques), ('cajas', pila), ('caja-minerales', lambda: caja(16, 14, 4, carga=True)), ('barril', barril), ('chatarra', chatarra),
             ('poste-carga', poste), ('poste-carga-b', lambda: poste(0)), ('farolito', farolito)):
    f().save(f'{OUT}/{n}.png')
piso(140, 86).save(f'{OUT}/piso.png')
print('ok')
