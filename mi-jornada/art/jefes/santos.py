# Los cuatro santos que saltan de los vitrales de Vitriel: figuras planas de vidrio y plomo, con la misma ropa, la misma aureola y la misma cara que tienen pintados en vidrios.py.
# Cada uno pelea con lo suyo: campana, llave, libro y vela. Se inclinan corriendo filas enteras de píxeles (nada de girar la imagen) y al caer se parten en sus propios vidrios.
# Uso: python3 -B santos.py ../../public/jornada/calabozo/bichos     (cuadros de 56x44, pie en 28,35; 6 columnas; 5 filas por santo: quieto, anda, avisa, pega, muere)
import sys, math, random
from PIL import Image
O = sys.argv[1]; h = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
W, H, PX, PY = 56, 44, 28, 35
RAMPAS = {'ro': '86182c c42a3a f05a4c ffb08a', 'am': '96500e d48a1c f8bc3c ffe89a', 'cl': '7a9ccc a8c8ec d4ecff ffffff', 'az': '1c3f7e 2a62b8 4c94e6 a8d8ff', 'za': '1a2e88 2b52c0 4f86e8 a4ccff'}
RAMPAS = {k: [h(c) for c in v.split()] for k, v in RAMPAS.items()}
FIJOS = {'k': h('17142a'), 'A': h('ffe89a'), 'a': h('f8bc3c'), 'b': h('d48a1c'), 'B': h('96500e'), 'h': h('5a4488'), 'H': h('7c62b0'), 'd': h('3a2a5a'), 'p': h('f6d8b8'), 'P': h('fff2dc'), 'q': h('dcae90'), 'e': h('ffe89a'), 'o': h('c42a3a'),
         'W': h('ffffff'), 'w': h('d4ecff'), 'c': h('a8c8ec'), 'C': h('7a9ccc'), 'y': h('fff6c8'), 'Y': h('ffd45c'), 'n': h('ff8a3a'), 'N': h('d8481c'), 'l': h('fff2dc'), 'L': h('dcae90'), 'j': h('c42a3a'), 'J': h('86182c')}
AZUL = [h('1c3f7e'), h('2a62b8'), h('4c94e6')]  # el vidrio de atrás, dentro de la aureola
SANTOS = [('ro', 'am', 'campana'), ('am', 'ro', 'llave'), ('cl', 'az', 'libro'), ('za', 'ro', 'vela')]  # ropa, manto y lo que lleva
# 1234 = manto de oscuro a claro; 5678 = ropa de oscuro a claro
CUERPO = '''
..kkkkaaabbkkkk..
.k44kkkaabkkk22k.
k4433k4444k33221k
k4333k48877k2221k
k4333k48877k2211k
k3333kpkkkqk2211k
kk333kp777qk221kk
.kkkkkkkkkkkkkkk.
.k887k8887k7665k.
.k877k8877k7665k.
.k87k888777k665k.
.k87k888777k655k.
k877k887777k6655k
k87k88877777k665k
k87k88777776k655k
kAaaaaaaaaaabbbBk
.kkkkkkkkkkkkkkk.
'''
CARA = '''
..kkkkkkk..
.kHHHhhhdk.
kHHHhhhhddk
kHHhhhhhddk
kHPpppppqdk
kHpkppkpqdk
kHpeppepqdk
khPppppqqdk
.kpppoqqqk.
..kkqqqkk..
'''
COSAS = {  # lo que llevan: al pecho, en alto (al lado de la cabeza) y hacia adelante. Cada una con su esquina, contada desde el pie (28,35)
  'campana': [('''
...kkk...
..kWAak..
.kWAaabk.
.kWAaaBk.
.kAAaaBk.
kWAaaabBk
kkkkkkkkk
...kbk...''', -4, -15), ('''
.....k.....
....kkk....
...kWAak...
..kWAaabk..
..kWAaaBk..
..kAAaaBk..
.kWAaaabBk.
kWAAaaaabBk
kkkkkkkkkkk
....kbk....''', 8, -33), ('''
kkk......
kWWkkkk..
.kWAAAAkk
.kAaaaaAk
.kaaaaabk
.kbbbbbBk
.kbBBBkkk
kBBkkk.kk
kkk......''', 6, -19)],
  'llave': [('''
.kkkk.
kWccCk
kWkkCk
kwccCk
.kwCk.
.kwCk.
.kwCk.
.kwCkk
.kwcCk
.kwCk.
.kwcCk
..kkk.''', -3, -15), ('''
..kkk.
.kwcCk
.kwCk.
.kwcCk
.kwCkk
.kwCk.
.kwCk.
.kwCk.
.kwCk.
kwccCk
kWkkCk
kWccCk
.kkkk.''', 9, -33), ('''
.kkk...............
kWwCkkkkkkkkkkkkkk.
kWkwwwwwwwwwwwwwwWk
kwkCCCCCCCCCCcCcCk.
kcCCkkkkkkkkkCkCkk.
.kkk........kCkCk..
.............k.k...''', 4, -16)],
  'libro': [('''
kkkkkkkkk
klllklLLk
klLlklLLk
klllkLLLk
kjjjkJJJk
.kkkkkkk.''', -4, -14), ('''
kkkk...kkkk
klllkkklLLk
klLllkllLLk
kllLlklLLLk
kjlllklLLJk
.kjjjkJJJk.
..kkkkkkk..''', 7, -28), ('''
.kk.....kk.
kllkk.kkLLk
kllllkllLLk
klLLlklLLLk
kjlllklLLJk
.kjjjkJJJk.
..kkkkkkk..''', 6, -17)],
  'vela': [('''
..k..
.kyk.
kyYnk
kYnNk
.klk.
.klk.
.klk.
.kLk.
.kLk.
..k..''', -2, -15), ('''
...k...
..kyk..
.kyyYk.
.kyYnk.
kyYYnNk
kYYnnNk
.kNnNk.
..klk..
..klk..
..klk..
..kLk..
..kLk..
...k...''', 8, -34), ('''
......kk..
....kkyyk.
..kkyyYYnk
.kyyYYnnNk
klYYnnNNk.
kllkkkkk..
klLk......
kLLk......
.kk.......''', 7, -19)]}
def arte(s): f = [l for l in s.split('\n') if l]; n = max(map(len, f)); return [l.ljust(n, '.') for l in f]
BRAZO = {1: [(7, -14), (8, -15), (8, -16), (9, -17), (9, -18), (10, -19), (10, -20), (11, -21)], 2: [(6, -11), (7, -12), (8, -12), (9, -13)]}
def figura(n, pose, ojos=True):  # devuelve {(x, y): color} con el pie en (0, 0)
    ropa, manto, que = SANTOS[n]; R, M = RAMPAS[ropa], RAMPAS[manto]; p = {}; F = arte(CUERPO); alto = len(F); cy = -alto - 4
    for x in range(-11, 12):  # la aureola: un anillo de vidrio dorado, con su plomo por fuera y por dentro
        for y in range(-11, 12):
            d = math.hypot(x, y); g = int((math.atan2(y, x) + math.pi + .3) / math.tau * 10)
            if d < 9.8: p[x, cy + y] = AZUL[(x + y < -2) + (x + y < 5)] if d < 6.1 else FIJOS['k'] if d >= 8.8 or d < 6.8 else FIJOS['k'] if 7.2 <= d < 8.2 and abs(((math.atan2(y, x) + math.pi) / math.tau * 10) % 1 - .5) > .44 else FIJOS['A' if x + y < -3 else 'b' if x + y > 8 else 'a']
    def pon(l, x0, y0):
        for y, f in enumerate(l):
            for x, c in enumerate(f):
                if c == '.': continue
                if c == 'e' and not ojos: c = 'p'
                p[x + x0, y + y0] = M[int(c) - 1] if c in '1234' else R[int(c) - 5] if c in '5678' else FIJOS[c]
    pon(arte(CARA), -5, cy - 5); pon(F, -8, 1 - alto); a, dx, dy = COSAS[que][pose]
    for x, y in BRAZO.get(pose, []):  # el brazo que lo sostiene, con su manga
        for o in ((-1, 0), (1, 0), (0, -1), (0, 1), (0, 0)): p[x + o[0], y + o[1]] = FIJOS['k'] if o != (0, 0) and p.get((x + o[0], y + o[1])) not in M else M[2]
    pon(arte(a), dx, dy); return p
def lado(p, k): return {(x + round(-y / 28 * k), y): c for (x, y), c in p.items()}  # se inclina corriendo filas enteras
def claro(c, q): return tuple(min(255, round(v + (255 - v) * q)) for v in c[:3]) + (255,)
def reflejo(p, i):  # un brillo que cruza el vidrio en diagonal
    s = -34 + i * 11; return {(x, y): (claro(c, .5) if 0 <= x - y * .55 + s < 3 and c != FIJOS['k'] else c) for (x, y), c in p.items()}
def ponte(cu, p, x=0, y=0):
    for (a, b), c in p.items():
        u, v = a + PX + x, b + PY + y
        if 0 <= u < W and 0 <= v < H: cu.putpixel((u, v), c)
def cuadros(n):
    al, av, pg = figura(n, 0), figura(n, 1), figura(n, 2); R = random.Random(n * 11 + 5); f = []
    f.append([(reflejo(lado(al, [0, 0, 0, 0, 0, 0][i]), i + 1), 0, 0) for i in range(6)])
    f.append([(lado(al, k), x, y) for k, x, y in ((-5, 0, 0), (-3, 0, -3), (2, 0, -4), (5, 0, 0), (3, 0, -3), (-2, 0, -4))])  # a saltitos, de un canto al otro
    f.append([(lado(av, k), 0, y) for k, y in ((-1, 0), (-3, -1), (-4, 0), (-4, -1))])
    f.append([(lado(pg, k), x, 0) for k, x in ((4, 0), (7, 2), (6, 2), (3, 0))])
    sem = [(R.uniform(-8, 8), R.uniform(-30, 0)) for _ in range(16)]; tro = [dict() for _ in sem]
    for (x, y), c in al.items(): tro[min(range(len(sem)), key=lambda i: (sem[i][0] - x) ** 2 + (sem[i][1] - y) ** 2)][x, y] = c
    vel = [(a / 8 * 2.6 + R.uniform(-.7, .7), R.uniform(-3.2, -.8) + (b + 28) / 28 * .8) for a, b in sem]; m = []
    for i in range(6):  # se triza y cae en pedazos
        if i == 0: m.append((reflejo({k: claro(c, .35) if c != FIJOS['k'] else FIJOS['W'] for k, c in al.items()}, 3), 0, 0)); continue
        q = {}
        for (vx, vy), t in sorted(zip(vel, tro), key=lambda o: o[0][1]):
            for (x, y), c in t.items():
                k = i * 1.25; fx, fy = x + vx * k * 1.3, y + vy * k * 1.7 + .95 * k * k; 
                if i >= 3 and (x * 7 + y * 5 + i) % (9 - i) == 0: continue
                if fy > 0: fy = -((x * 3 + y) % 3) * .7
                q[round(fx), round(fy)] = c
        m.append((q, 0, 0))
    f.append(m); return f
if __name__ == '__main__':
    A = Image.new('RGBA', (W * 6, H * 20))
    for n in range(4):
        for i, fila in enumerate(cuadros(n)):
            for k, (p, x, y) in enumerate(fila): cu = Image.new('RGBA', (W, H)); ponte(cu, p, x, y); A.paste(cu, (k * W, (n * 5 + i) * H))
    A.save(O + '/santo.png', optimize=True)
