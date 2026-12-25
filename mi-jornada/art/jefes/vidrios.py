# Los cuatro vitrales de Vitriel (el vidrio, dentro del marco que dibuja angel.py) y las balas de los cuatro jefes nuevos.
# Uso: python3 -B vidrios.py <carpeta con vitrales.png de angel.py> ../../public/jornada/calabozo/jefes
import sys, math, random
from PIL import Image, ImageDraw
D, O = sys.argv[1:3]; h = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
AZ, ZA = [h(c) for c in '12284e 1c3f7e 2a62b8 4c94e6 a8d8ff'.split()], [h(c) for c in '0e1650 1a2e88 2b52c0 4f86e8 a4ccff'.split()]
RO, AM = [h(c) for c in '4e0f1e 86182c c42a3a f05a4c ffb08a'.split()], [h(c) for c in '5e2c0a 96500e d48a1c f8bc3c ffe89a'.split()]
CL, PI, PL = [h(c) for c in '4a6a9a 7a9ccc a8c8ec d4ecff ffffff'.split()], [h(c) for c in '7a4a4e b07a6c dcae90 f6d8b8 fff2dc'.split()], h('17142a')
M = Image.open(D + '/vitrales.png').convert('RGBA'); W, H = 64, 96; marco = [M.crop((i * W, 0, i * W + W, H)) for i in range(3)]
def dentro(im):  # el hueco del marco: lo transparente que no toca el borde
    a = im.split()[3].load(); v, P = set(), [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for x in (0, W - 1) for y in range(H)]
    while P:
        x, y = P.pop()
        if (x, y) in v or not (0 <= x < W and 0 <= y < H) or a[x, y] > 40: continue
        v.add((x, y)); P += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return {(x, y) for x in range(W) for y in range(H) if a[x, y] <= 40 and (x, y) not in v}
HU = dentro(marco[0]); xs = [p[0] for p in HU]; ys = [p[1] for p in HU]; X0, X1, Y0, Y1 = min(xs), max(xs), min(ys), max(ys); CX = (X0 + X1) // 2
def orilla(p, n): return any((p[0] + dx, p[1] + dy) not in HU for dx in range(-n, n + 1) for dy in range(-n, n + 1) if abs(dx) + abs(dy) <= n)
FIG = [(RO, AM, 'campana'), (AM, RO, 'llave'), (CL, AZ, 'libro'), (ZA, RO, 'vela')]
def vidrio(n, abre, vacio=False):  # vacio: el santo ya saltó y queda el puro fondo
    im = Image.new('RGBA', (W, H)); p = im.load(); R = random.Random(n * 7 + 3); ropa, manto, que = FIG[n]; hy = Y0 + 25; dirs = 11 + n
    ton = {}
    def t(k, a, b): ton.setdefault(k, R.randint(a, b)); return ton[k]
    for (x, y) in HU:
        dx, dy = x - CX, y - hy; d = math.hypot(dx, dy); a = (math.atan2(dy, dx) + math.pi + .2) / math.tau * dirs; s, fr = int(a) % dirs, abs(a % 1 - .5); an = 0 if d < 19 else 1 if d < 33 else 2
        plomo = (fr > .5 - .55 / max(d * math.tau / dirs, 1) * 1.0) or abs(d - 19) < .55 or abs(d - 33) < .55
        c = PL if plomo else (AZ if (s + an) % 3 else ZA)[min(4, max(0, t((s, an), 1, 3) + (1 if dx + dy < -14 else 0) - (1 if y > Y1 - 16 else 0)))]
        if orilla((x, y), 3): k = (y // 5 if abs(x - CX) > 13 else x // 5); c = PL if (y % 5 == 0 if abs(x - CX) > 13 else x % 5 == 0) or not orilla((x, y), 2) else (RO if k % 2 else AM)[2 + (k % 4 == 0)]
        if vacio: p[x, y] = PL if c == PL else tuple(int(v * .62) for v in c[:3]) + (255,); continue
        w = 4.5 + max(0, y - hy - 6) * .2 + (3 if hy + 8 < y < hy + 22 else 0)  # la figura: túnica con manto
        if y > hy + 6 and abs(dx) <= w + 1:
            if abs(dx) > w: c = PL
            else:
                q = dx / w; pl = abs((q * 2.5) % 1 - .5) > .4 and y > hy + 22; c = PL if pl or y in (hy + 22, hy + 41) else (manto if y < hy + 22 or abs(q) > .8 else ropa)[max(0, min(4, 3 - int((q + 1) * 1.3) + (1 if abs(q) < .25 else 0)))]
        if 10 <= d < 12.5 or d >= 12.5 and d < 13.4: c = PL if d >= 12.5 else AM[4 if dx + dy < 0 else 3]  # aureola
        elif d < 10: c = PL if 9.3 <= d else (AM if d >= 7 else PI)[3 if d >= 7 else (4 if dx + dy < -2 else 3 if dx < 3 else 2)]
        if d < 7.4 and dy < -3 or (abs(dx) in (5, 6) and -3 <= dy < 6): c = [h('3a2a5a'), h('5a4488'), h('7c62b0')][(dx + dy < 0) + (dx + dy < -6)]
        p[x, y] = c
    if vacio: im.alpha_composite(marco[0]); return im
    q = ImageDraw.Draw(im); y = hy + 15
    q.rectangle((CX - 5, y, CX - 3, y + 2), fill=PI[3]); q.rectangle((CX + 3, y, CX + 5, y + 2), fill=PI[2])
    if que == 'campana': q.polygon([(CX - 3, y - 4), (CX + 3, y - 4), (CX + 5, y + 5), (CX - 5, y + 5)], fill=AM[3], outline=PL); q.point((CX - 1, y), fill=AM[4]); q.rectangle((CX - 1, y + 6, CX + 1, y + 7), fill=AM[2])
    if que == 'llave': q.ellipse((CX - 3, y - 6, CX + 3, y), fill=CL[4], outline=PL); q.rectangle((CX - 1, y - 4, CX + 1, y - 2), fill=PL); q.rectangle((CX - 1, y, CX + 1, y + 11), fill=CL[3]); q.rectangle((CX + 2, y + 7, CX + 4, y + 8), fill=CL[3]); q.rectangle((CX + 2, y + 10, CX + 4, y + 11), fill=CL[3])
    if que == 'libro': q.rectangle((CX - 6, y - 3, CX + 6, y + 5), fill=RO[2], outline=PL); q.rectangle((CX - 4, y - 2, CX - 1, y + 3), fill=PI[4]); q.rectangle((CX + 1, y - 2, CX + 4, y + 3), fill=PI[3])
    if que == 'vela': q.rectangle((CX - 1, y - 1, CX + 1, y + 8), fill=PI[4]); q.polygon([(CX, y - 8), (CX - 3, y - 3), (CX, y - 1), (CX + 3, y - 3)], fill=AM[4], outline=AM[2])
    for s in (-1, 1):
        if abre: q.rectangle((CX + s * 3 - 1, hy - 1, CX + s * 3 + 1, hy + 1), fill=AM[4]); q.point((CX + s * 3, hy), fill=h('2a0a1a')); q.line((CX + s * 3 - 1, hy - 2, CX + s * 3 + 1, hy - 2), fill=PL)
        else: q.line((CX + s * 3 - 1, hy + 1, CX + s * 3 + 1, hy + 1), fill=PL)
    q.point((CX, hy + 4), fill=RO[2])
    im.alpha_composite(marco[0]); return im
def grietas(n):
    im = Image.new('RGBA', (W, H)); p = im.load(); R = random.Random(9); c = (CX + 6, Y0 + 34)
    for i in range(6 if n else 4):
        a = i * math.tau / (6 if n else 4) + .4; x, y = c
        for _ in range(44 if n else 20):
            x += math.cos(a); y += math.sin(a); a += R.uniform(-.3, .3)
            if (round(x), round(y)) in HU: p[round(x), round(y)] = CL[4]; (p.__setitem__((round(x) + 1, round(y) + 1), PL) if (round(x) + 1, round(y) + 1) in HU else None)
    return im
A = Image.new('RGBA', (W * 4, H * 4))
for n in range(4): A.paste(vidrio(n, 0), (n * W, 0)); A.paste(vidrio(n, 1), (n * W, H)); A.paste(vidrio(n, 0, True), (n * W, 3 * H))
for i, im in enumerate((grietas(0), grietas(1), marco[1], marco[2])): A.paste(im, (i * W, 2 * H))
A.save(O + '/vitrales.png', optimize=True)
# ---------- balas ----------
K = {'.': (0, 0, 0, 0), 'k': h('1a1428'), 'w': h('fff6e0'), 'h': h('e8dcc0'), 'H': h('b8a07c'), 'm': h('7a4aa0'), 't': h('1f7a8c'), 'T': h('3cc8c8'), 'c': h('a8fff0'), 'p': h('3a3f5c'), 'P': h('565e84'), 'g': h('8a94bc'), 'G': h('c8d2ee'), 'b': h('c07a1c'), 'B': h('f8bc3c'), 'a': AZ[2], 'A': AZ[3], 'l': CL[3], 'z': ZA[1], 'r': RO[2], 'R': RO[3], 'o': RO[4], 'y': h('ffe07a'), 'n': h('f08a2c'), 'N': h('c43a1c')}
def hoja(nom, *cu):
    cu = [[f for f in c.split('\n') if f] for c in cu]; w, a = max(len(f) for c in cu for f in c), max(len(c) for c in cu); im = Image.new('RGBA', (w * len(cu), a))
    for i, c in enumerate(cu):
        for y, f in enumerate(c):
            for x, q in enumerate(f): im.putpixel((i * w + x, y), K[q])
    im.save(f'{O}/{nom}.png', optimize=True)
hoja('clavo', '''
.kkk.........
kwhhkkkkkkk..
kwhhhwwwhhhkk
khHHkHHHHHkk.
kHHHkkkkkkk..
.kkk.........''')
F = ['''
......k......
.....kTk.....
.....kTk.....
....kTTk.....
...kTccTk....
..kTcccTk.k..
..kTcwccTkTk.
.kTccwwccTTk.
.kTcwwwwccTk.
.kTcwwwwccTk.
..kTcwwccTk..
...ktTTTtk...
....kkkkk....''', '''
.............
.......k.....
......kTk....
.....kTTk....
..k.kTcTk....
.kTkTccTk....
.kTTccwcTk...
.kTTcwwccTk..
.kTcwwwwcTk..
.kTcwwwwcTk..
..kTcwwcTk...
...ktTTTtk...
....kkkkk....''', '''
....k........
...kTk.......
...kTTk......
....kTTk.....
....kTcTk....
...kTccTTk...
..kTcwccTTk..
..kTcwwccTk..
.kTcwwwwcTk..
.kTcwwwwcTk..
..kTcwwcTk...
...ktTTTtk...
....kkkkk....''']; hoja('fatuo', *F)
def bola(nom, r, n, banda):
    im = Image.new('RGBA', (r * 2 * n, r * 2)); T = [K[c] for c in 'kpPgG']
    for f in range(n):
        for x in range(r * 2):
            for y in range(r * 2):
                dx, dy = x - r + .5, y - r + .5; d = math.hypot(dx, dy)
                if d > r - .1: continue
                if d > r - 1.2: im.putpixel((f * r * 2 + x, y), T[0]); continue
                z = math.sqrt(max(0, r * r - d * d)) / r; l = (-dx * .55 - dy * .7) / r + z * .55; k = 1 + (l > .15) + (l > .62) + (l > .98); c = T[min(4, k)]
                if banda:  # faja de bronce que rueda
                    v = math.sin(f / n * math.pi) * .9 - .0; q = dy / r - (v * 2 - .9)
                    if abs(q) < .2: c = K['bB'[l > .4]] if abs(q) < .14 else T[0]
                im.putpixel((f * r * 2 + x, y), c)
    im.save(f'{O}/{nom}.png', optimize=True)
bola('balin', 6, 1, 0); bola('granbala', 12, 4, 1)
PLU = '''
......kkkkkkkkk....
...kkkllAlllwwwkk..
..kAllAllAllwwwwwk.
kyyywwwwwwwwwwwwwwk
..kAllAkkAllwwwwwk.
...kkkk..kAlwwwkk..
..........kkkkk....'''; hoja('pluma', PLU); hoja('plumar', PLU.replace('l', 'o').replace('A', 'r').replace('w', 'y').replace('kyyy', 'kwww'))  # clara, para que se lea sobre el piso azul
hoja('astilla', '''
....kkkk....
..kklllAkk..
kklwwllAAakk
..kkllAAak..
....kkkkk...''')
hoja('brasa', '''
...k.....
..kNk....
.kNnk....
.kNnNk...
kNnynNk..
kNyyynk..
kNnyynk..
.kNnnk...
..kkk....''', '''
....k....
...kNk...
...knNk..
..kNnNk..
.kNnynk..
.kNyyynk.
.kNyyynk.
..kNnnk..
...kkk...''')
bola('huevo', 5, 1, 0)
hoja('pagina', '''
.kkkkkkk.
kwwwwwwwk
kwHHHHwhk
kwwwwwwhk
kwHHHwwhk
khhhhhhhk
.kkkkkkk.''', '''
..kkkkk..
.kwwwwwk.
kwHHHwhhk
.kwwwwhhk
..khhhhk.
...kkkk..
.........''', '''
.........
.kkkkkkk.
kwwwwwwwk
khhhhhhhk
.kkkkkkk.
.........
.........''', '''
..kkkkk..
.kwwwwwk.
khhwHHHwk
khhwwwwk.
.khhhhk..
..kkkk...
.........''')
