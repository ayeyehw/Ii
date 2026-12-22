# Efectos de la pesca, hechos en Blender: lo que rodea a un espíritu con variante o enorme, y los chapuzones grandes.
# Usa las herramientas de art/pistolas/efectos.py (cámara, materiales y formas). Uso: python3 efectos.py <efecto> <salida>
# Con MINI=1, los chicos salen a la mitad (12x12), que es como se ven alrededor del personaje.
# chicos (24x24, 8 cuadros que se repiten): brillo, sombra, luna, moneda, polvo · grandes (64x64, 8 cuadros): surtidor, estallido, onda
import sys, os
QUE, SAL = sys.argv[-2], sys.argv[-1]; sys.argv[-2] = 'r1'
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../pistolas/efectos.py')).read().split('def bala(f)')[0])
GR = QUE in ('surtidor', 'estallido', 'onda'); L = 64 if GR else 24
MINI = len(sys.argv) > 2 and os.environ.get('MINI')  # a la mitad (12x12): los que rodean al personaje en el mundo
sc.render.resolution_x = sc.render.resolution_y = L // 2 if MINI else L; cam.data.ortho_scale = L
PAL.update({'plata': 1, 'oro': 2, 'sombra': 3, 'luna': 4, 'agua': 5, 'polvo': 6})
_mat = mat
def mat(pal, tono, bola=0): return _mat(PAL.get(pal, pal), tono, bola)  # las paletas también por nombre
T = 2 * math.pi
def brillo(f):  # destello de cuatro puntas que se abre, gira un poco y se apaga
    r = (1, 4, 8.5, 11, 8, 5, 2.5, 0)[f]; g = f * .12
    if r: estrella(0, 0, r, 4, 2, giro=g, fino=.15, pal='plata'); estrella(0, 0, r * .62, 4, 3, giro=g + .78, fino=.2, pal='plata'); disco(0, 0, max(.8, r * .2), 4, 'plata')
    for i in range(3): a = i * 2.1 + .6; d = 3 + f * 1.1; f > 2 and cuad(math.cos(a) * d, math.sin(a) * d, .5, 3, 'plata')
def sombra(f):  # voluta de humo que sube y se deshace
    for i in range(4):
        u = ((f / 8) + i / 4) % 1; x = math.sin(u * 5 + i * 2) * 3.4; bola(x, -9 + u * 18, 4.2 * math.sin(math.pi * min(1, u * 1.15 + .12)) * (1 - u * .35), 1 + u, 'sombra', y=i)
def luna(f):  # una luna roja que da la vuelta, con su cráter
    bola(0, 0, 6.6, .9, 'luna', luz=1.7); anillo(0, 0, 8.6, 1, 1, 'luna', f * T / 8, f * T / 8 + 1.9)
    for i, (la, r) in enumerate(((.35, 1.7), (-.4, 1.3), (.1, .9))):
        a = f * T / 8 + i * 2.2; x = math.sin(a) * 5.2 * math.cos(la); math.cos(a) > .1 and disco(x, la * 9, r * max(.3, math.cos(a)), 0 if i else 1, 'luna', y=-9, ry=r)
def moneda(f):  # moneda de oro que gira de canto
    w = abs(math.cos(f * math.pi / 8)); lado = 1 if f < 4 else -1
    n = 20; disco(1.2 * lado * (1 - w), 0, 6.8 * max(.16, w), 1, 'oro', ry=6.8); plano([(6.8 * max(.12, w) * math.cos(i * T / n), 6.8 * math.sin(i * T / n)) for i in range(n)], 2, PAL['oro'])
    if w > .3: plano([(4.6 * w * math.cos(i * T / n), 4.6 * math.sin(i * T / n)) for i in range(n)], 3, PAL['oro']); rombo(0, 0, 2.6 * w, 2.2 * w, math.pi / 2, 1)
    if f in (0, 1, 7): estrella(-3 + f % 7 * 2, 3.5, 4.5, 4, 4, fino=.16, pal='oro')
def polvo(f):  # pisada pesada: polvo a los dos lados, a ras de suelo
    u = f / 7
    for s in (-1, 1):
        for i in range(3): bola(s * (2 + u * (5 + i * 2.2)), -7 + i * 2.2 * u + u * 2, (3.6 - i * .7) * (1 - u) ** .7, 1.6 + i * .5, 'polvo', y=i)
def surtidor(f):  # la columna de agua cuando sale algo enorme
    u = f / 7; h = (10, 30, 46, 50, 42, 26, 10, 0)[f]; r = rnd(4)
    if h:
        for i, (g, t) in enumerate(((11, 1), (8, 2), (4.6, 3))): plano([(-g * 1.25, -26), (-g * .7, -26 + h * .45), (-g * (.75 + u), -26 + h * .85), (-g * .3, -26 + h * (1 - i * .08)), (g * .35, -26 + h * (.96 - i * .08)), (g * (.8 + u), -26 + h * .8), (g * .7, -26 + h * .4), (g * 1.25, -26)], t, PAL['agua'])
    for i in range(16):
        a = r(1.15); v = r(30, 58); x = math.sin(a) * v * u * 1.1; z = -22 + math.cos(a) * v * u * 1.6 - 62 * u * u; z > -29 and disco(x, z, r(.9, 2.2) * (1 - u * .4), 3 if i % 3 else 4, 'agua')
    for k in range(2):
        q = max(0, u - k * .2); q and arcosp(8 + q * 24, 1.8 * (1 - q) + .4, 2 + k, -26, 'agua', q)
def arcosp(r, g, t, z, pal, u, n=6):
    for i in range(n):
        a0 = i * T / n + u; l = T / n * (1 - u * .8); v = []
        for j in range(9): a = a0 + l * j / 8; v += [(r * math.cos(a), -t, z + r * .4 * math.sin(a)), ((r - g) * math.cos(a), -t, z + (r - g) * .4 * math.sin(a))]
        pon(v, [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(8)], mat(PAL[pal], t))
def estallido(f):  # la captura: puntas de luz que se abren y dejan confeti
    u = f / 7; e = 1 - (1 - u) ** 2
    for i in range(12):
        a = i * T / 12 + .13; d = 6 + e * 18; l = (14 if i % 2 else 9) * (1 - u); l > 1 and pua(0, 0, a, l, 1.8 * (1 - u) + .3, 3 if i % 2 else 2, PAL['oro'], base=d)
    if f < 3: disco(0, 0, (9, 13, 8)[f], 3, 'oro'); disco(0, 0, (6, 9, 4)[f], 4, 'oro')
    r = rnd(8)
    for i in range(14): a = r(math.pi); d = (8 + r(4, 22)) * e; cuad(math.cos(a) * d, math.sin(a) * d - u * u * 5, 1.1 * (1 - u * .5), 2 + i % 3, ('oro', 'plata')[i % 2])
def onda(f):  # el suelo tiembla bajo un colosal
    u = f / 7; e = 1 - (1 - u) ** 2; arcosp(8 + e * 22, 2.6 * (1 - u) + .4, 2, 0, 'oro', u * .7, 8); u > .15 and arcosp(4 + e * 16, 1.4 * (1 - u) + .3, 3, 0, 'oro', u, 6)
FN = globals()[QUE]
for f in range(8):
    for o in OBJ: bpy.data.objects.remove(o)
    OBJ.clear(); FN(f)
    if not OBJ: cuad(500, 0, 1, 1)
    sc.render.filepath = f"{SAL}/{'m_' if MINI else ''}{QUE}{f}.png"; bpy.ops.render.render(write_still=True)
