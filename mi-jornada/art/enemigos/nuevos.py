# Los enemigos nuevos de cada zona (24 dic 2026). Mismas piezas, cámara, luz y paletas que enemigos.py; cada uno sale en su propia hoja.
# Uso: python nuevos.py <inquilino|carroza|planidera|candelero|hermanas|polvorilla|centinela|olla|pinche> lado <carpeta>/<nombre>   (Python con `bpy`; SOLO=anda para una animación)
# Después: python3 nuevos_px.py <carpeta> <nombre> ../../public/jornada/calabozo/bichos/<nombre>.png
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); fuente = open(ME + '/enemigos.py').read()
PXU_ = {'inquilino': 14, 'carroza': 13.4, 'planidera': 13.6, 'candelero': 13.6, 'hermanas': 14, 'polvorilla': 14, 'centinela': 13.6, 'olla': 14, 'pinche': 14}
GIRO = {'inquilino': -1.0, 'carroza': -.34, 'planidera': -1.3, 'candelero': -1.12, 'hermanas': -1.42, 'polvorilla': -.98, 'centinela': -.85, 'olla': -1.12, 'pinche': -1.0}
MATS_N = ['barro', 'cera', 'velo', 'loza', 'fierro']
fuente = fuente.replace("os.path.dirname(os.path.abspath(__file__))", repr(ME)).replace("str({'monaguillo': 12.6", 'str({**' + repr(PXU_) + ", 'monaguillo': 12.6").replace("BASE = G(0, 0, {'monaguillo': -1.05", 'BASE = G(0, 0, {**' + repr(GIRO) + ", 'monaguillo': -1.05").replace("'pluma', 'iris']\nexec", "'pluma', 'iris'] + " + repr(MATS_N) + "\nexec")
corte = fuente.index("for n, f in globals()['ANIM_' + QUIEN]():"); exec(fuente[:corte])
cos = math.cos; hu = lambda M, a, b, r=.045, g=30: palo(M, a, b, r, 'hueso', g)
def gota(M, p, r, g=60): esf(M, p, (r, r, r * 1.3), 'vAzul', g)

# ---------- el inquilino: vive en un jarrón de la Cripta y no le gustan las visitas ----------
JARRO = torno([(.001, 0), (.26, 0), (.41, .12), (.47, .32), (.43, .54), (.3, .68), (.22, .73), (.25, .8), (.29, .85), (.27, .9), (.2, .9), (.18, .8), (.001, .78)]); BOCA = torno([(.19, .895), (.001, .9)])
def jarro(M, g=1): pon(JARRO, M, 'barro', g); pon(BOCA, M @ T(0, 0, .005), 'negro', g + 1)
def gorro(H_, cae=0, g=50):  # gorro de dormir a rayas con su pompón
    pon(CIL, H_ @ T(-.03, 0, .24) @ G(0, -.12, 0) @ S(.33, .34, .1), 'roquete', g); esf(H_, (-.06, 0, .3), (.29, .3, .18), 'vAzul', g + 1)
    a, b = (-.1, 0, .42), (-.42, -.05, .4 - cae * .2); palo(H_, a, b, .15, 'vAzul', g + 1, CONO); esf(H_, (b[0] - .05, b[1], b[2] - .06), .085, 'roquete', g + 2)
def costillas(C, z=.0, g=20):
    hu(C, (-.02, 0, z), (0, 0, z + .42), .05, g)
    for i in range(3): pon(ARO, C @ T(.03, 0, z + .12 + i * .11) @ S(.6 - .06 * i, .64 - .06 * i, .7) @ T(0, 0, -.27), 'hueso', g + 1 + i)
def brazoH(C, s, h, z=.4, g=30):
    a = Vector((0, s * .22, z)); h = Vector(h); c = (a + h) / 2 + Vector((-.06, s * .1, -.06)); palo(C, a, c, .045, 'hueso', g + (s > 0)); palo(C, c, h, .04, 'hueso', g + 2 + (s > 0)); esf(C, tuple(h), .075, 'hueso', g + 4 + (s > 0))
def hueso_(M, l=.34, g=44):
    palo(M, (0, 0, -l / 2), (0, 0, l / 2), .045, 'roquete', g); [esf(M, (0, s * .05, e * l / 2), .065, 'roquete', g) for s in (-1, 1) for e in (-1, 1)]
def vecino(C, m1, m2, boca=.03, ojos=1, cab=0, cae=0, arma=None, z=0):  # del pecho para arriba
    costillas(C, z); H_ = C @ T(.03, 0, z + .7) @ G(0, cab, 0); calavera(H_, .82, boca, ojos); gorro(H_, cae)
    brazoH(C, 1, m1, z + .38); brazoH(C, -1, m2, z + .38)
    if arma: hueso_(C @ T(*arma[0]) @ G(*arma[1]))
def calzon(M, z=.36): esf(M, (0, 0, z), (.21, .25, .14), 'roquete', 12); [esf(M, (.17, y, z + .03), .07, 'vRojo', 13) for y in (-.12, .12)]
def patas(M, paso, z=.36, l=1): [(hu(M, (0, s * .12, z), (s * paso * .5 + .05, s * .14, z * .5), .045, 14 + (s > 0)), hu(M, (s * paso * .5 + .05, s * .14, z * .5), (s * paso, s * .14, .06), .04, 16 + (s > 0)), esf(M, (.05 + s * paso, s * .14, .04), (.12, .07, .05), 'hueso', 18 + (s > 0))) for s in (-1, 1)]
def ANIM_inquilino():
    for f in range(6):  # quieto: dos ojos miran desde la boca del jarrón
        jarro(BASE); 
        if f != 4: [esf(BASE, (-.02, s * .1, .93), (.06, .062, .05), 'brillo', 9) for s in (-1, 1)]
        yield 'quieto', f
    for f in range(4):  # asoma: sale medio cuerpo, el hueso atrás del hombro
        q = [.35, .8, 1, 1][f]; jarro(BASE @ G(.03 * (-1) ** f, 0, 0)); vecino(BASE @ T(0, 0, .86 * q - .22) @ G(0, -.18 * q, 0), (-.12, .34, .42 + .42 * q), (.24, -.3, .3), .03, 1.25, -.12 * q, .2, ((-.16, .34, .52 + .42 * q), (0, -.9, 0))); yield 'asoma', f
    for f in range(4):  # tira y le grita a la visita
        q = [1, .8, .5, .2][f]; jarro(BASE @ G(0, .06 * q, 0)); vecino(BASE @ T(.04 * q, 0, .62 - .08 * f) @ G(0, .34 * q, 0), (.46 * q + .1, .24, .44), (.2, -.32, .34), .14 * q, 1.1, .05, -.3 * q); yield 'tira', f
    for f in range(6):  # se muda: el jarrón camina con patas de hueso
        a = ol(f, 6); patas(BASE, .2 * a, .22); K = BASE @ T(0, 0, .17 + .05 * abs(a)) @ G(.09 * a, .06, 0); jarro(K); [esf(K, (-.02, s * .1, .93), (.06, .062, .05), 'brillo', 9) for s in (-1, 1)]; yield 'anda', f
    for f in range(6):  # sin casa: corre en calzones con los brazos en alto
        a = ol(f, 6); M = BASE @ T(0, 0, .09 * abs(a)) @ G(.08 * a, .16, 0); patas(M, .27 * a); calzon(M); vecino(M @ T(0, 0, .4), (.14, .36, .8 + .06 * a), (.14, -.36, .8 - .06 * a), .13, 1.3, -.1, .3 * a); yield 'corre', f
    for f in range(6):
        q = [.2, .55, .85, 1, 1, 1][f]
        if f < 2: patas(BASE, .1, .3 - .1 * f); calzon(BASE, .3 - .1 * f); vecino(BASE @ T(0, 0, .34 - .14 * f) @ G(0, -.3 * f, 0), (.3, .4, .5), (.3, -.4, .5), .15, 1, -.3)
        else:
            esf(BASE, (-.08, .05, .07), (.22, .25, .09), 'roquete', 12); esf(BASE, (.08, .0, .12), .055, 'vRojo', 13)
            for i in range(5): an = i * 1.3; hueso_(BASE @ T(cos(an) * (.2 + .22 * q), sen(an) * (.2 + .2 * q), max(.06, .5 - .16 * f + .05 * i)) @ G(1.5, an, an), .26, 40 + i)
            H_ = BASE @ T(.3 + .04 * f, -.22, max(.22, [0, 0, .75, .42, .24, .22][f])) @ G(0, .5 * (f - 2) if f < 5 else 1.2, .2); calavera(H_, .72, .05, 0)
        gorro(BASE @ T(-.1 - .06 * f, .1, max(.02, [.72, .62, .75, .6, .25, -.06][f])) @ G(.2 * f, -.1 * f, 0) @ S(.9)) if f > 1 else 0
        yield 'muere', f

# ---------- la carroza: un ataúd con ruedas, su cochero y una bufanda que no cabe en la sala ----------
CAJON = [(-.92, .2), (-.92, -.2), (.34, -.36), (.98, -.17), (.98, .17), (.34, .36)]
def losa_(pts, z0, z1):
    n = len(pts); v = [(x, y, z) for z in (z0, z1) for x, y in pts]; me = bpy.data.meshes.new('c'); a = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n)) > 0
    o = list(range(n)) if a else list(range(n))[::-1]; me.from_pydata(v, [], [[i for i in o[::-1]], [i + n for i in o]] + [[o[i], o[(i + 1) % n], o[(i + 1) % n] + n, o[i] + n] for i in range(n)]); me.materials.append(None); return me
CAJA_, BORDE, FONDO, TAPA = losa_(CAJON, 0, .36), losa_([(x * 1.05, y * 1.12) for x, y in CAJON], .3, .4), losa_([(x * .9, y * .8) for x, y in CAJON], .36, .405), losa_([(x * 1.03, y * 1.08) for x, y in CAJON], 0, .1)
def ataud(M, rueda=0):
    pon(CAJA_, M @ T(0, 0, .2), 'madera', 1); pon(BORDE, M @ T(0, 0, .2), 'bronce', 2); pon(FONDO, M @ T(0, 0, .2), 'bufanda', 3)
    cubo(M, (.35, -.37, .39), (.07, .05, .24), 'brillo', 4); cubo(M, (.35, -.38, .43), (.2, .05, .06), 'brillo', 4)
    for x in (-.62, .55):
        for s in (-1, 1):
            R_ = M @ T(x, s * .37, .17) @ G(0, rueda, 0); pon(CIL, R_ @ G(math.pi / 2, 0, 0) @ S(.2, .2, .08), 'plomo', 6 + (s > 0)); pon(CIL, R_ @ T(0, s * .03, 0) @ G(math.pi / 2, 0, 0) @ S(.13, .13, .05), 'sombrero', 8 + (s > 0)); [palo(R_, (-.12 * cos(a), s * .065, -.12 * sen(a)), (.12 * cos(a), s * .065, .12 * sen(a)), .024, 'negro', 10) for a in (0, 1.57)]
def tapa(M): pon(TAPA, M, 'madera', 40); cubo(M, (.35, 0, .11), (.34, .07, .05), 'brillo', 41); cubo(M, (.42, 0, .11), (.07, .24, .05), 'brillo', 41)
def cochero(C, m1, m2, buf=0, ojos=1, boca=.02, cab=0, lentes=1, viento=0):
    costillas(C, 0); esf(C, (0, 0, .47), (.2, .22, .1), 'vRojo', 44); H_ = C @ T(.04, 0, .74) @ G(0, cab, 0); calavera(H_, .85, boca, 0 if lentes else ojos)
    esf(H_, (-.03, 0, .16), (.31, .32, .2), 'sombrero', 46); pon(CIL, H_ @ T(-.02, 0, .1) @ S(.325, .335, .07), 'madera', 47)  # gorro de cuero de piloto
    if lentes: [(esf(H_, (.27, s * .135, .05), (.08, .1, .1), 'brillo', 48), esf(H_, (.325, s * .135, .05), (.05, .065, .065), 'vClaro' if s < 0 else 'vAzul', 49)) for s in (-1, 1)]
    p = Vector((-.12, -.08, .47))
    for i in range(4): n = p + Vector((-.2 - .05 * viento, -.02, (-.13 + .13 * viento) + .07 * sen(buf + i * 1.5))); palo(C, p, n, .085 - .008 * i, 'vRojo' if i % 2 else 'roquete', 52 + i); p = n
    brazoH(C, 1, m1, .38); brazoH(C, -1, m2, .38)
def ANIM_carroza():
    for f in range(6):  # avanza remando con un fémur
        a = ol(f, 6); M = BASE @ T(0, 0, .02 * abs(a)); ataud(M, f * .35); C = M @ T(-.1, 0, .46) @ G(0, .1 * a, 0); r = Vector((.1 + .22 * a, -.46, .12 + .06 * ol(f, 6, 1.5))); cochero(C, (.2, -.06, .34), tuple(r + Vector((0, .06, .16))), f, viento=.15); hueso_(C @ T(r[0], r[1] - .02, r[2] - .1) @ G(.15, .35 * a, 0), .62); yield 'anda', f
    for f in range(4):  # toma vuelo: encabrita el cajón
        q = [.45, .9, 1, 1][f]; M = BASE @ T(-.14 * q + .015 * (-1) ** f, 0, 0) @ T(-.62, 0, .1) @ G(0, -.3 * q, 0) @ T(.62, 0, -.1); ataud(M, -f * .9); cochero(M @ T(-.16, 0, .46) @ G(0, -.16 * q, 0), (.38, .2, .3), (.38, -.2, .3), f * 2, boca=.1, viento=.1); yield 'avisa', f
    for f in range(4):  # a toda velocidad
        M = BASE @ T(.06, 0, .03 * (f % 2)) @ G(0, .045 * (-1) ** f, 0); ataud(M, f * 1.1); cochero(M @ T(-.02, 0, .44) @ G(0, .5, 0), (.44, .2, .26), (.44, -.2, .26), f * 1.7, boca=.13, cab=-.4, viento=1); yield 'corre', f
    for f in range(6):  # se estrella y queda colgando de su propia carroza
        q = [1, .7, .35, 0, 0, 0][f]; M = BASE @ T(.1 * q, 0, 0) @ T(.6, 0, .1) @ G(0, .34 * q, 0) @ T(-.6, 0, -.1); ataud(M, 0); b = .05 * ol(f, 3)
        cochero(M @ T([.1, .3, .46, .5, .5, .5][f], 0, .46) @ G(.12 * ol(f, 3), [.3, .9, 1.35, 1.5, 1.5, 1.5][f], 0), (.2, .34, .5 + b), (.2, -.34, .5 - b), f, boca=.1, cab=.25 + b, lentes=1, viento=0); yield 'choque', f
    for f in range(6):
        q = min(1, f / 3); M = BASE @ T(0, 0, .04 * (f < 2)); ataud(M @ G(0, 0, 0), .4 * f)
        if f < 3: cochero(M @ T(-.05, 0, .42 - .2 * f) @ G(0, -.35 * f, 0), (.2, .3, .7), (.2, -.3, .7), f, ojos=0, boca=.12, viento=0)
        tapa(M @ T(-.35 * (1 - q), .55 * (1 - q), [1.35, 1.25, 1.0, .72, .62, .62][f]) @ G(.6 * (1 - q), -.5 * (1 - q), 0))
        if f > 2: palo(M, (-.7, -.24, .58), (-.82, -.42, .3 - .02 * f), .07, 'vRojo', 52); palo(M, (-.82, -.42, .3 - .02 * f), (-.84, -.44, .12), .065, 'roquete', 53)
        yield 'muere', f

# ---------- la plañidera: cobra por llorar muertos ajenos ----------
VESTIDO = torno([(.45, 0), (.46, .04), (.4, .2), (.33, .5), (.27, .78), (.25, .95), (.001, 1.0)]); MANTO = torno([(.42, -.52), (.44, -.48), (.36, -.2), (.33, .02), (.3, .2), (.19, .33), (.001, .37)])
def panuelo(M, p, k=0, g=40): x, y, z = p; esf(M, p, (.09, .1, .07), 'roquete', g); palo(M, p, (x + .06, y - .04, z - .26 - .05 * k), .1, 'roquete', g, CONO); palo(M, p, (x - .04, y + .06, z - .2 + .05 * k), .08, 'roquete', g + 1, CONO)
def planidera(M, m1=(.3, .26, .82), m2=(.3, -.2, .62), inc=.1, cab=.2, alto=1, boca=0, ojos=1, llanto=0, pan=1, sep=0):
    pon(VESTIDO, M @ S(1, 1, alto), 'velo', 1); C = M @ T(0, 0, .5 * alto) @ G(0, inc, 0) @ T(0, 0, -.5); [cubo(C, (.27, 0, .4 + i * .13), (.04, .05, .05), 'morado', 2) for i in range(3)]
    H_ = C @ T(.04, 0, 1.12) @ G(0, cab, 0); pon(MANTO, H_ @ T(-.08, 0, 0) @ S(.95 + sep, 1 + sep, 1), 'velo', 4); pon(ARO, H_ @ T(.12, 0, .02) @ G(0, 1.35, 0) @ S(.95, .86, 1) @ T(0, 0, -.27), 'morado', 5); esf(H_, (.14, 0, .02), (.2, .27, .3), 'negro', 5)
    esf(H_, (.24, 0, .0), (.17, .22, .26), 'hueso', 6); [esf(H_, (.39, s * .1, .05), (.05, .062, .055 * ojos + .02), 'negro', 7) for s in (-1, 1)]
    [palo(H_, (.42, s * .1, -.02), (.38, s * .11, -.2), .035, 'vAzul', 8) for s in (-1, 1)]; esf(H_, (.4, 0, -.14), (.04, .05 + .02 * boca, .025 + .1 * boca), 'negro', 9)
    [palo(H_, (-.08, s * .15, .3), (-.16, s * .26, .54), .05, 'bronce', 10) for s in (-1, 1)]; palo(H_, (-.16, -.24, .5), (-.16, .24, .5), .045, 'bronce', 10)  # peineta
    for s, m in ((1, m1), (-1, m2)): a = Vector((0, s * .22, .86)); h = Vector(m); palo(C, a, h, .1, 'velo', 14 + (s > 0)); esf(C, m, .085, 'hueso', 16 + (s > 0))
    if pan: panuelo(C, m1, pan - 1)
    for i in range(llanto): an = i * 2.1; gota(H_, (.42 + .1 * (i % 3), (-1) ** i * (.1 + .05 * i), .02 - .13 * i), .05)
def charquito(M, r): esf(M, (.34, 0, .0), (r, r * .8, .035), 'vAzul', 58); esf(M, (.3, -.05, .02), (r * .5, r * .3, .03), 'vClaro', 59)
def ANIM_planidera():
    for f in range(6): b = ol(f, 6); planidera(BASE @ T(0, 0, .01 * b), (.34, .22, .84 + .02 * b), (.24, -.24, .6), .06, .1 + .04 * b, ojos=.3); yield 'quieto', f
    for f in range(6): a = ol(f, 6); planidera(BASE @ T(0, 0, .05 * abs(a)) @ G(.05 * a, 0, 0), (.34, .22, .82), (.12 + .08 * a, -.3, .56), .12, .08 + .05 * abs(a), ojos=.5, pan=1 + a); yield 'anda', f
    for f in range(6):  # de rodillas junto al caído, a moco tendido
        a = ol(f, 6); charquito(BASE, .16 + .035 * f); planidera(BASE @ T(.02 * ol(f, 3), 0, 0), (.36, .2, .86), (.36, -.2, .86), .42 + .05 * a, .02 + .08 * a, .66, .1, .15, llanto=2 + f % 2, pan=1); yield 'llora', f
    for f in range(4):  # el grito: el manto se le abre
        q = [.5, 1, 1, 1][f]; planidera(BASE @ T(.015 * (-1) ** f, 0, .04 * q), (.2, .5, .9 + .28 * q), (.2, -.5, .9 + .28 * q), -.16 * q, -.34 * q, 1, q, 1.3, llanto=2 * (f > 0), pan=1 + (f % 2), sep=.12 * q); yield 'grita', f
    for f in range(6):  # se desarma en su propio vestido; el pañuelo baja al último
        q = [.92, .66, .42, .24, .16, .14][f]
        if f < 2: planidera(BASE @ T(0, 0, 0), (.3, .3, .8), (.3, -.3, .8), .1, -.2, q, .5, .2, pan=0)
        else:
            pon(VESTIDO, BASE @ S(1.1 + .06 * f, 1.12 + .06 * f, q), 'velo', 1); pon(MANTO, BASE @ T(.08, -.06, .1 + q * .9) @ G(.2, .5, 0) @ S(1.0, 1.05, .34), 'velo', 4); [palo(BASE, (.02 + i * .1, .24, .12), (.16 + i * .1, .4, .1), .04, 'sombrero', 10) for i in range(2)]
            if f > 2: esf(BASE, (.42, -.2, .09), (.1, .17, .12), 'hueso', 6); [esf(BASE, (.5, -.2 + s * .07, .12), (.04, .045, .035), 'negro', 7) for s in (-1, 1)]
        if f: panuelo(BASE, (.4 + .1 * sen(f * 1.6), .3 + .05 * f, max(.07, 1.25 - f * .25)), sen(f))
        yield 'muere', f

# ---------- el candelero: se le escapa el fuego y no lo quiere de vuelta ----------
PATA_C = torno([(.3, 0), (.32, .04), (.2, .1), (.1, .16), (.001, .17)]); PLATO_C = torno([(.001, 0), (.1, 0), (.17, .05), (.19, .09), (.001, .08)])
def vela(M, p, l=.3, luz=1, f=0, g=30):
    x, y, z = p; pon(PLATO_C, M @ T(x, y, z), 'bronce', g); palo(M, (x, y, z + .06), (x, y, z + .06 + l), .085, 'cera', g + 1); esf(M, (x + .05, y - .04, z + .1), (.06, .06, .07), 'cera', g + 1); palo(M, (x, y, z + .05 + l), (x, y, z + .12 + l), .02, 'negro', g + 2)
    if luz: k = 1 + .16 * sen(f * 2.4 + y * 5); esf(M, (x, y, z + .2 + l), (.085, .085, .1), 'brasa', g + 3); palo(M, (x, y, z + .22 + l), (x - .03 * sen(f * 2), y, z + .22 + l + .24 * k), .075, 'brasa', g + 3, CONO); esf(M, (x + .05, y, z + .18 + l), (.04, .045, .06), 'brillo', g + 4)
def candelero(M, br=(.62, .62), ab=.4, f=0, luces=(1, 1, 1), ojos=1, boca=0, paso=0, cab=0, inc=0, big=0, alto=0):
    for s in (-1, 1): palo(M, (0, s * .1, .28), (s * paso, s * .2, .1), .06, 'bronce', 1 + (s > 0)); pon(PATA_C, M @ T(s * paso + .03, s * .2, 0) @ S(.55, .5, .8), 'bronce', 3 + (s > 0))
    C = M @ T(0, 0, .3) @ G(0, inc, 0) @ T(0, 0, -.3); esf(C, (0, 0, .4), (.17, .19, .16), 'bronce', 5); pon(ARO, C @ T(0, 0, .28) @ S(.52, .56, .8), 'brillo', 6); palo(C, (0, 0, .45), (0, 0, .7), .08, 'bronce', 5)
    H_ = C @ T(.02, 0, .88 + alto) @ G(0, cab, 0) @ S(1.1); esf(H_, (0, 0, 0), (.27, .31, .27), 'bronce', 10); [palo(H_, (-.05, cos(a) * .27, sen(a) * .25), (-.07, cos(a) * .4, sen(a) * .37), .05, 'brillo', 11, CONO) for a in (.2, 2.94, 3.7, 5.7)]
    [esf(H_, (.235, s * .13, .07), (.06, .085, .09 * ojos + .01), 'roquete', 12) for s in (-1, 1)]; [esf(H_, (.3, s * .115, .06), (.03, .045, .055 * min(1, ojos) + .005), 'negro', 13) for s in (-1, 1)]
    [palo(H_, (.28, s * .02, -.08), (.17, s * .24, -.04 + .1 * big), .055, 'cera', 14, CONO) for s in (-1, 1)]; esf(H_, (.25, 0, -.17), (.05, .05 + .03 * boca, .02 + .07 * boca), 'negro', 15)
    vela(H_, (-.02, 0, .22), .22, luces[1], f, 30)
    for s, z, l in ((1, br[0], luces[2]), (-1, br[1], luces[0])):
        e = (.02, s * (ab + .12), z - .02); palo(C, (0, s * .12, .56), (.0, s * ab, z - .2), .055, 'bronce', 20 + (s > 0)); palo(C, (.0, s * ab, z - .2), e, .05, 'bronce', 20 + (s > 0)); vela(C, e, .2, l, f + s, 36 + 6 * (s > 0))
def ANIM_candelero():
    for f in range(6): b = ol(f, 6); candelero(BASE @ S(1, 1, 1 + .012 * b), (.62 + .02 * b, .62 - .02 * b), f=f, ojos=.15 if f == 4 else 1); yield 'quieto', f
    for f in range(6): a = ol(f, 6); candelero(BASE @ T(0, 0, .05 * abs(a)) @ G(.09 * a, 0, 0), (.62 + .1 * a, .62 - .1 * a), f=f, paso=.13 * a, big=a); yield 'anda', f
    for f in range(4): q = [.4, .8, 1, 1][f]; candelero(BASE @ T(-.04 * q, 0, 0), (.62 + .34 * q, .62), .42 - .06 * q, f, (1, 1, 1), 1.3, .2, 0, -.12 * q, -.12 * q, q); yield 'avisa', f
    for f in range(4): q = [1, .8, .4, .1][f]; candelero(BASE @ T(.1 * q, 0, 0), (.7 - .1 * q, .62), .4, f, (1, 1, 0), 1, 1 * q, .1 * q, .1 * q, .2 * q, -q); yield 'sopla', f
    for f in range(6): a = ol(f, 6); candelero(BASE @ T(0, 0, .09 * abs(a)) @ G(.13 * a, -.12, 0), (.95 + .1 * a, .95 - .1 * a), .36, f, (0, 0, 0), 1.6, .9, .22 * a, -.1, 0, 1); yield 'huye', f  # le tiene pánico a su propia llama
    for f in range(6):
        q = [.15, .6, 1.1, 1.45, 1.5, 1.5][f]; candelero(BASE @ T(-.06 * f, 0, .06 * (f > 1)) @ G(0, -q, 0), (.62, .62), .4, f, (0, 0, 0), 1.3 if f < 2 else .1, .6 if f < 3 else 0)
        for i in range(3):
            if 0 < f < 5: esf(BASE, (-.2 - .2 * i + .05 * sen(f + i), (i - 1) * .3, .5 + .2 * f + .1 * i), .1 - .014 * f, 'fantasma', 60 + i)
        yield 'muere', f
    for f in range(6): k = 1 + .2 * sen(f * 2.4); esf(BASE, (0, 0, .2), (.15, .15, .17), 'brasa', 1); palo(BASE, (0, 0, .26), (-.05 * sen(f * 2.1), 0, .26 + .34 * k), .13, 'brasa', 1, CONO); esf(BASE, (.07, -.03, .17), (.08, .08, .1), 'brillo', 2); yield 'llama', f

# ---------- las hermanas del cordón ----------
HABITO = torno([(.38, 0), (.39, .04), (.35, .2), (.29, .44), (.22, .62), (.001, .66)]); TOCA = torno([(.35, -.3), (.37, -.26), (.35, -.12), (.33, .06), (.28, .22), (.16, .32), (.001, .34)])
def hermana(M, triste=0, m1=(.22, .3, .5), m2=(.26, -.12, .5), inc=0, cab=0, paso=0, alto=1, vuelo=0, cuerda=1):
    for s in (-1, 1): esf(M, (.2 + s * paso, s * .12, .05), (.13, .08, .06), 'negro', 1 + (s > 0))
    pon(HABITO, M @ S(1 + vuelo * .12, 1 + vuelo * .12, alto), 'manga' if triste else 'velo', 3); C = M @ T(0, 0, .3 * alto) @ G(0, inc, 0) @ T(0, 0, -.3)
    esf(C, (.05, 0, .62), (.27, .31, .1), 'roquete', 4); palo(C, (.27, 0, .54), (.3, 0, .34), .04, 'brillo', 5); palo(C, (.3, -.08, .46), (.3, .08, .46), .035, 'brillo', 5)
    H_ = C @ T(.02, 0, .95) @ G(cab, 0, 0) @ S(1.12); pon(TOCA, H_ @ T(-.07, 0, 0), 'manga' if triste else 'velo', 6); esf(H_, (.1, 0, .0), (.25, .3, .32), 'roquete', 7); esf(H_, (.2, 0, .0), (.19, .24, .27), 'loza', 8)
    for s in (-1, 1):  # la careta: una ríe, la otra llora
        esf(H_, (.37, s * .1, .06), (.04, .06, .035 if not triste else .055), 'negro', 9); palo(H_, (.38, s * .14, -.09 if not triste else -.17), (.4, 0, -.16 if not triste else -.1), .032, 'negro', 10)
        esf(H_, (.35, s * .17, -.04), (.03, .045, .04), 'vRojo', 11) if not triste else palo(H_, (.38, s * .12, .0), (.37, s * .13, -.12), .03, 'vAzul', 11)
    for s, m in ((1, m1), (-1, m2)): a = Vector((0, s * .2, .58)); palo(C, a, m, .085, 'manga' if triste else 'velo', 14 + (s > 0)); esf(C, m, .08, 'loza', 16 + (s > 0))
    if cuerda: esf(C, m1, (.1, .1, .05), 'bufanda', 20); esf(C, (m1[0], m1[1], m1[2] - .06), (.05, .05, .1), 'bufanda', 20)
def ANIM_hermanas():
    for t in (0, 1):
        n = 'ab'[t]
        for f in range(6): a = ol(f, 6, t * math.pi); hermana(BASE @ T(0, 0, .06 * abs(a)) @ G(.09 * a, 0, 0), t, (.24, .26, .52 + .03 * a), (.26, -.1, .5), cab=.14 * a, paso=.13 * a); yield n + 'anda', f
        for f in range(4): q = [.5, .9, 1, 1][f]; hermana(BASE @ T(-.03 * q + .014 * (-1) ** f, 0, 0) @ G(.0, 0, 0), t, (.34 * q, .22, .56), (.36 * q, .02, .56), -.3 * q, .1, .1); yield n + 'tensa', f
        for f in range(4): a = ol(f, 4); hermana(BASE @ T(0, 0, .09 * abs(a)), t, (.2, .34, .6), (.18, -.24, .6), .3, .05 * a, .24 * a, 1, 1); yield n + 'corre', f
        for f in range(4): b = ol(f, 4); hermana(BASE, t, (.3, .22, .34 + .02 * b), (.3, -.18, .32), .42 + .06 * b, .1, .02, .95, 0); yield n + 'jadea', f
        for f in range(6):
            q = [.9, .62, .4, .22, .16, .14][f]
            if f < 2: hermana(BASE @ G(0, -.12 * f, 0), t, (.2, .4, .7), (.2, -.4, .7), 0, .2, 0, q, .5, 0)
            else: pon(HABITO, BASE @ S(1.15 + .06 * f, 1.2 + .05 * f, q), 'manga' if t else 'velo', 3); pon(TOCA, BASE @ T(-.06, .05, .16 + q * .5) @ G(0, -.4, 0) @ S(1, 1, .4), 'manga' if t else 'velo', 6)
            if f > 1:  # la careta queda mirando el techo
                K = BASE @ T(.36, -.2, [0, 0, .62, .3, .12, .1][f]) @ G(0, -.5 - .25 * min(f, 4), .2); esf(K, (0, 0, 0), (.07, .19, .22), 'loza', 8)
                for s in (-1, 1): esf(K, (.07, s * .08, .06), (.03, .05, .03), 'negro', 9); esf(K, (.07, s * .06, -.09 + (.02 if t else 0)), (.03, .05, .026), 'negro', 10)
                esf(K, (.07, 0, -.09 + (.0 if t else -.025)), (.03, .05, .026), 'negro', 10)
            yield n + 'muere', f

# ---------- polvorilla: la recluta que lleva el barril de pólvora y también los fósforos ----------
def barrilito(M, luz=0, g=40):
    pon(BARRIL, M @ S(.86, .86, .95) @ T(0, 0, -.28), 'madera', g); [pon(CIL, M @ T(0, 0, z) @ S(.29, .29, .05), 'acero', g + 1) for z in (-.16, .15)]; cubo(M, (-.02, -.28, .0), (.2, .05, .16), 'vRojo', g + 2); esf(M, (-.02, -.31, .0), (.05, .03, .05), 'hueso', g + 3)
def polvorilla(M, paso=0, inc=.1, m1=(.3, .26, .56), m2=(.3, -.26, .5), ojos=1, boca=0, cab=0, barr=.0, fosf=0, derrama=0, conB=1, f=0, hol=1):
    piernas(M, paso, 'roquete', 'negro', .11); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4); tropa(C); [palo(C, (.22, s * .2, .82), (.24, s * .17, .5), .045, 'madera', 8) for s in (-1, 1)]
    if conB: barrilito(C @ T(-.44, 0, .72) @ G(barr, .25, 0) @ S(1.12))
    if derrama: palo(C, (-.52, -.06, .5), (-.62, -.08, .12), .05, 'negro', 44); esf(M, (-.62, -.05, .04), (.16, .13, .05), 'negro', 45)
    H_ = C @ T(.05, 0, 1.03) @ G(0, cab - inc, 0); esf(H_, (0, 0, 0), (.27, .28, .25), 'cutis', 10); esf(H_, (.17, 0, -.13), (.13, .2, .08), 'plomo', 11)  # la cara tiznada
    [esf(H_, (.25, s * .12, .06), (.05, .06, .08 * ojos + .01), 'negro', 14) for s in (-1, 1)]; esf(H_, (.28, 0, -.12), (.04, .1, .03 + .06 * boca), 'roquete', 16)
    pon(CIL, H_ @ T(-.05, 0, .25) @ G(0, -.2, 0) @ S(.28, .29, .08), 'brillo', 17); pon(CIL, H_ @ T(-.1, 0, .4) @ G(0, -.2, 0) @ S(.25, .26, .24), 'vRojo', 18); esf(H_, (.14, 0, .4), (.05, .07, .08), 'brillo', 19)
    palo(H_, (-.1, 0, .46), (-.16, .02, .66), .03, 'sombrero', 20); esf(H_, (-.17, .02, .7), (.06, .06, .08), 'brasa', 21)  # la mecha del gorro siempre humea
    [palo(H_, (-.02, s * .27, -.04), (-.14, s * .42, -.2 + .06 * sen(f + s)), .08, 'sombrero', 22 + (s > 0), CONO) for s in (-1, 1)]  # trenzas
    brazo(C, 1, m1, 'vRojo'); brazo(C, -1, m2, 'vRojo')
    if fosf: palo(C, m1, (m1[0] + .1, m1[1], m1[2] + .2), .028, 'cera', 50); esf(C, (m1[0] + .11, m1[1], m1[2] + .24), (.07, .07, .09), 'brasa' if fosf > 1 else 'vRojo', 51); esf(C, (m1[0] + .14, m1[1], m1[2] + .24), (.04, .04, .05), 'brillo', 52) if fosf > 1 else 0
def ANIM_polvorilla():
    for f in range(6): b = ol(f, 6); polvorilla(BASE @ S(1, 1, 1 + .014 * b), ojos=.1 if f == 3 else 1, f=f); yield 'quieto', f
    for f in range(6): a = ol(f, 6); polvorilla(BASE @ T(0, 0, .07 * abs(a)) @ G(.06 * a, 0, 0), .23 * a, .22, (.3 + .14 * a, .26, .56), (.3 - .14 * a, -.26, .56), barr=.1 * a, f=f); yield 'anda', f
    for f in range(6): a = ol(f, 6); polvorilla(BASE @ T(0, 0, .06 * abs(a)) @ G(.05 * a, 0, 0), .25 * a, .42, (.34 + .1 * a, .24, .6), (-.2, -.34, .62), 1.1, .3, -.1, .3 + .1 * a, derrama=1, f=f); yield 'siembra', f
    for f in range(4): q = [.6, 1, 1, 1][f]; polvorilla(BASE @ T(0, 0, -.08 * q), .06, .34 * q, (.36, .02 + .24 * (f == 1), .5), (.34, -.06, .44), 1.2, .1, .1, 0, 0 if f < 1 else 1 if f < 2 else 2, f=f); yield 'prende', f
    for f in range(4): b = ol(f, 4); polvorilla(BASE @ T(.012 * (-1) ** f, 0, -.1), .05, .1, (.1, .36, 1.12), (.1, -.36, 1.12), .1, 1, .05 * b, 0, f=f); yield 'oidos', f  # se tapa los oídos mientras corre la chispa
    for f in range(6):
        q = [.3, .8, 1.2, 1.45, 1.52, 1.52][f]; polvorilla(BASE @ T(-.08 * f, 0, .1) @ G(0, -q, 0), .1, 0, (.3, .42, .7), (.3, -.42, .7), 1 if f < 2 else .05, 1 if f < 3 else 0, conB=0, f=f); barrilito(BASE @ T(-.3 + .16 * f, -.34, [.74, .62, .4, .3, .28, .28][f]) @ G(1.2 * min(1, f / 3), .9 * f, .3)); yield 'muere', f

# ---------- el centinela: "un, dos, tres..." ----------
CAPOTE = torno([(.4, .1), (.42, .16), (.35, .4), (.27, .66), (.17, .84), (.001, .88)])
def farol(M, luz=1, g=50):
    pon(CIL, M @ S(.13, .13, .05), 'bronce', g); pon(HEX, M @ T(0, 0, .14) @ S(.11, .11, .22), 'brillo' if luz else 'plomo', g + 1); [palo(M, (cos(a) * .115, sen(a) * .115, .02), (cos(a) * .115, sen(a) * .115, .26), .02, 'bronce', g + 2) for a in (0, 1.57, 3.14, 4.71)]; pon(PUNTA, M @ T(0, 0, .32) @ S(.16, .16, .14), 'bronce', g + 3); pon(ARO, M @ T(0, 0, .3) @ S(.2, .2, .5), 'bronce', g + 3)
def centinela(M, espalda=0, m1=(.34, .3, .72), m2=(.2, -.36, .5), inc=0, cab=0, paso=0, ojos=1, boca=0, luz=0, farl=1, bast=0, giro=0, gorra=1):
    piernas(M, paso, 'plomo', 'negro', .13); C = M @ T(0, 0, .3) @ G(0, inc, 0) @ T(0, 0, -.3); pon(CAPOTE, C, 'vRojo', 5); palo(C, (.36, 0, .2), (.2, 0, .78), .03, 'brillo', 6); [esf(C, (.37 - .05 * i, .08, .3 + i * .16), .04, 'brillo', 7) for i in range(3)]
    esf(C, (0, 0, .84), (.27, .3, .09), 'vAzul', 8); [esf(C, (0, s * .3, .78), (.13, .1, .06), 'brillo', 9) for s in (-1, 1)]
    H_ = C @ T(.02, 0, 1.12) @ G(0, cab, giro); esf(H_, (0, 0, 0), (.26, .27, .25), 'cutis', 10); esf(H_, (.28, 0, -.03), (.09, .07, .06), 'vRojo', 11)
    if ojos: [(esf(H_, (.23, s * .12, .05), (.06, .085, .09 * ojos), 'roquete', 13), esf(H_, (.285, s * .115, .05), (.03, .035, .045), 'negro', 14)) for s in (-1, 1)]
    [palo(H_, (.27, s * .01, -.1), (.14, s * .34, -.03), .075, 'roquete', 15, CONO) for s in (-1, 1)]; esf(H_, (.24, 0, -.19), (.05, .06, .02 + .06 * boca), 'negro', 16)  # bigotazo blanco
    if gorra: pon(CIL, H_ @ T(-.02, 0, .2) @ S(.29, .3, .12), 'negro', 17); pon(CIL, H_ @ T(-.03, 0, .31) @ S(.33, .34, .1), 'vAzul', 18); esf(H_, (.2, 0, .16), (.2, .24, .04), 'negro', 19); esf(H_, (.27, 0, .27), (.05, .07, .07), 'brillo', 20)
    brazo(C, 1, m1, 'vRojo', 'roquete'); brazo(C, -1, m2, 'vRojo', 'roquete')
    if farl: farol(C @ T(m1[0] + .06, m1[1], m1[2] - .34), luz)
def ANIM_centinela():
    V = BASE @ G(0, 0, 2.3)  # de espaldas a ti
    for f in range(6): a = ol(f, 6); centinela(BASE @ T(0, 0, .04 * abs(a)) @ G(.06 * a, 0, 0), m1=(.36, .28, .78 + .03 * a), paso=.16 * a, m2=(.14 - .12 * a, -.36, .5)); yield 'anda', f
    for f in range(6):  # cuenta de espaldas, tapándose la cara y marcando con el pie
        a = ol(f, 6); centinela(V @ T(0, 0, .025 * abs(a)), m1=(.3, .1, 1.06), m2=(.3, -.1, 1.06), inc=.08, cab=.1 + .08 * a, farl=0); farol(V @ T(.1, -.5, 0), 0); yield 'cuenta', f
    for f in range(4):  # el giro
        g = [1.7, 1.0, .4, 0][f]; q = [.3, .6, .9, 1][f]; centinela(BASE @ G(0, 0, g), m1=(.4 * q, .24, .8 + .5 * q), m2=(.1, -.42, .56), ojos=.6 + .8 * q, luz=f > 1, inc=.1 * q, cab=-.05); yield 'gira', f
    for f in range(4): b = ol(f, 4); centinela(BASE, m1=(.44, .22, 1.3 + .012 * b), m2=(.05, -.4, .52), inc=.14, cab=.06, giro=.5 * b, ojos=1.5, luz=1); yield 'mira', f
    for f in range(4): q = [1, 1, .6, .2][f]; centinela(BASE @ T(.03 * (-1) ** f * q, 0, 0), m1=(.4, .24, 1.26), m2=(.5 * q + .1, -.22, .86), inc=.2 * q, ojos=1.6, boca=1.2 * q, luz=1); yield 'pilla', f  # ¡te vi!
    for f in range(6):
        q = [.3, .8, 1.2, 1.45, 1.52, 1.52][f]; centinela(BASE @ T(-.1 * f, 0, .1) @ G(0, -q, 0), m1=(.3, .4, .8), m2=(.3, -.4, .8), ojos=1.2 if f < 2 else 0, boca=f < 3, farl=0); farol(BASE @ T(.42 + .03 * f, .2, max(0, .9 - .32 * f)) @ G(1.3 * min(1, f / 3), 0, .3), f < 3); yield 'muere', f

# ---------- la olla a presión ----------
OLLA = torno([(.001, .16), (.28, .16), (.43, .26), (.48, .44), (.46, .62), (.42, .7), (.46, .74), (.44, .78), (.36, .78), (.34, .7), (.001, .68)]); TAPA_O = torno([(.43, 0), (.44, .03), (.36, .1), (.2, .16), (.001, .18)])
def olla(M, tapa_=(0, 0), calor=0, ojos=1, boca=0, paso=0, br=(.0, .0), sopa=0, humo=0, f=0, ceno=0, cont=1):
    for s in (-1, 1): palo(M, (0, s * .2, .2), (s * paso + .03, s * .22, .08), .085, 'plomo', 1 + (s > 0)); esf(M, (.08 + s * paso, s * .22, .06), (.16, .11, .07), 'fierro', 3 + (s > 0))
    pon(OLLA, M, 'fierro', 5); pon(CIL, M @ T(0, 0, .74) @ S(.47, .47, .06), 'acero', 6)
    if calor: [pon(ARO, M @ T(0, 0, .12 + i * .09 - .25) @ S(1.17 + .09 * i, 1.17 + .09 * i, 1), 'brasa', 7) for i in range(calor)]  # se pone al rojo desde abajo
    for s in (-1, 1): a = (0, s * .45, .58); h = (.06, s * (.62 + .04 * br[s > 0]), .5 + .3 * br[s > 0]); palo(M, a, h, .06, 'bronce', 8 + (s > 0)); esf(M, h, .1, 'bufanda', 10 + (s > 0))
    [(esf(M, (.42, s * .17, .48), (.08, .115, .115 * ojos + .01), 'brillo', 13), esf(M, (.5, s * .15, .47), (.03, .045, .06 * min(1, ojos) + .004), 'negro', 14)) for s in (-1, 1)] if ojos else [palo(M, (.47, s * .08, .46), (.43, s * .26, .5), .035, 'brillo', 14) for s in (-1, 1)]
    if ceno: [palo(M, (.52, s * .04, .53), (.44, s * .28, .64), .04, 'negro', 15) for s in (-1, 1)]
    esf(M, (.47, 0, .3), (.04, .1, .025 + .08 * boca), 'negro', 16)
    if sopa: pon(CIL, M @ T(0, 0, .76) @ S(.38, .38, .06), 'vAmbar', 17); [esf(M, (.18 * cos(i * 2.2 + f), .2 * sen(i * 2.2 + f), .8), .08 + .02 * (i % 2), ['vRojo', 'roquete', 'vVerde', 'vAmbar'][i % 4], 18 + i) for i in range(4)]
    if cont:
        K = M @ T(0, 0, .78) @ T(tapa_[1], 0, abs(tapa_[0]) * .5 + (0 if not tapa_[1] else -.2)) @ G(tapa_[0], tapa_[1] * -1.6, 0); pon(TAPA_O, K, 'acero', 30); pon(CIL, K @ T(0, 0, .2) @ S(.07, .07, .1), 'bronce', 31); esf(K, (0, 0, .28), .1, 'vRojo', 32); pon(CIL, K @ T(0, .22, .17) @ S(.045, .045, .13), 'brillo', 33)
    for i in range(humo): esf(M, (-.05 + .1 * sen(i * 2 + f), (.3 + .16 * i) * (-1) ** i, .98 + .12 * i + .05 * sen(f + i)), .13 - .014 * i, 'fantasma', 40 + i)
def ANIM_olla():
    for f in range(6): b = ol(f, 6); olla(BASE @ S(1 + .012 * b, 1 + .012 * b, 1 - .012 * b), (.04 * (f % 2), 0), ceno=1, humo=0, f=f, ojos=.1 if f == 4 else 1); yield 'quieto', f
    for f in range(6): a = ol(f, 6); olla(BASE @ T(0, 0, .06 * abs(a)) @ G(.11 * a, 0, 0), (-.09 * a, 0), ceno=1, paso=.13 * a, br=(.5 * a, -.5 * a), f=f); yield 'anda', f
    for f in range(6): a = ol(f, 6); olla(BASE @ T(0, 0, .05 * abs(a)) @ G(.13 * a, 0, 0), (.15 * (-1) ** f, 0), 2, 1.15, .2, .13 * a, (.5, .5), humo=1 + f % 2, f=f, ceno=1); yield 'hierve', f  # ya va por la mitad de la presión
    for f in range(4): q = [.5, .8, 1, 1][f]; olla(BASE @ T(.02 * (-1) ** f, 0, 0) @ S(1 + .07 * q, 1 + .07 * q, 1 - .06 * q), (.1 * (-1) ** f, 0), 4, 1.5, .1, 0, (1, 1), humo=2, f=f); yield 'avisa', f
    for f in range(4): olla(BASE @ T(.02 * (-1) ** f, 0, .03) @ S(.97, .97, 1.05), (.3 + .1 * (f % 2), 0), 4, 0, 1.2, 0, (1.3, 1.3), 1, 4, f=f); yield 'vapor', f
    for f in range(6): b = ol(f, 6); olla(BASE @ S(1 + .02 * b, 1 + .02 * b, .96 - .02 * b), (0, -.42), 0, .35, .5 + .2 * b, 0, (-.9, -.9), 1, 0, f=f); yield 'abierta', f
    for f in range(6):
        q = [.2, .7, 1.2, 1.5, 1.55, 1.55][f]; olla(BASE @ T(0, 0, .3 * min(1, q)) @ G(q, 0, 0) @ T(0, 0, -.2 * min(1, q)), (0, 0), 0, 0 if f > 1 else 1.3, .4, 0, (.5, .5), f=f, cont=0); K = BASE @ T(.35 + .06 * f, .1, max(.05, 1.0 - .24 * f)) @ G(.5 * f if f < 4 else 0, .3, 0); pon(TAPA_O, K, 'acero', 30); esf(K, (0, 0, .29), .1, 'vRojo', 32)
        if f > 1: esf(BASE, (.2, -.42 - .03 * f, .02), (.2 + .05 * f, .16 + .04 * f, .04), 'vAmbar', 50); [esf(BASE, (.16 + .16 * i, -.44 - .05 * (i % 2), .06), .06, ['vRojo', 'vVerde', 'roquete'][i], 51 + i) for i in range(3)]
        yield 'muere', f

# ---------- el pinche de cocina y su vajilla ----------
PLATO = torno([(.001, 0), (.2, 0), (.25, .02), (.42, .08), (.43, .11), (.25, .055), (.001, .05)])
def pinche(M, paso=0, inc=.05, m1=(.36, .2, .56), m2=(.36, -.2, .56), ojos=1, boca=0, cab=0, cola=0, silba=0, plato=None, gorr=1, sudor=0):
    for s in (-1, 1): palo(M, (0, s * .12, .36), (s * paso, s * .13, .1), .075, 'carne', 1 + (s > 0)); esf(M, (.05 + s * paso, s * .13, .05), (.13, .08, .06), 'negro', 3 + (s > 0))
    C = M @ T(0, 0, .36) @ G(0, inc, 0) @ T(0, 0, -.36); esf(C, (0, 0, .54), (.22, .24, .24), 'carne', 5); esf(C, (.09, 0, .47), (.2, .24, .27), 'roquete', 6); palo(C, (-.05, -.23, .56), (-.05, .23, .56), .05, 'roquete', 6); esf(C, (.26, -.05, .42), (.03, .06, .05), 'bufanda', 7)
    palo(C, (-.2, 0, .4), (-.42, .05, .3 + .1 * cola), .045, 'carne', 8); palo(C, (-.42, .05, .3 + .1 * cola), (-.56, .06, .52 + .1 * cola), .035, 'carne', 8); esf(C, (-.57, .06, .58 + .1 * cola), (.07, .05, .08), 'negro', 9)
    H_ = C @ T(.04, 0, .98) @ G(0, cab - inc, 0) @ S(1.14); esf(H_, (0, 0, 0), (.29, .31, .27), 'vRojo', 10); esf(H_, (.28, 0, -.05), (.07, .07, .06), 'vRojo', 11); [palo(H_, (-.02, s * .27, .04), (-.08, s * .5, .12), .1, 'vRojo', 12 + (s > 0), CONO) for s in (-1, 1)]; [palo(H_, (.06, s * .17, .22), (.1, s * .25, .42), .06, 'hueso', 14, CONO) for s in (-1, 1)]
    if ojos: [(esf(H_, (.24, s * .135, .05), (.06, .085, .095 * ojos), 'brillo', 15), esf(H_, (.3, s * .12, .045), (.025, .03, .05), 'negro', 16)) for s in (-1, 1)]
    else: [palo(H_, (.29, s * .06, .05), (.26, s * .19, .03), .024, 'negro', 16) for s in (-1, 1)]
    esf(H_, (.26, 0, -.15), (.04, .04 + .05 * (boca > 0), .02 + .07 * boca), 'negro', 17)
    if gorr: pon(CIL, H_ @ T(-.03, 0, .23) @ G(0, -.15, 0) @ S(.2, .21, .12), 'roquete', 18); esf(H_, (-.06, 0, .36), (.24, .25, .12), 'roquete', 19)
    if silba: esf(H_, (.36, 0, -.13), (.06, .05, .05), 'carne', 20)
    if sudor: gota(H_, (.12, -.33, .2), .05); gota(H_, (-.1, -.38, .1), .04, 61)
    brazo(C, 1, m1, 'vRojo', 'vRojo', .065); brazo(C, -1, m2, 'vRojo', 'vRojo', .065)
    if plato: pon(PLATO, C @ T(*plato[0]) @ G(*plato[1]), 'loza', 40); esf(C @ T(*plato[0]) @ G(*plato[1]), (0, 0, .06), (.17, .17, .02), 'vAzul', 41)
def ANIM_pinche():
    for f in range(6): b = ol(f, 6); pinche(BASE @ S(1, 1, 1 + .015 * b), cola=b, ojos=0 if f == 4 else 1); yield 'quieto', f
    for f in range(6): a = ol(f, 6); pinche(BASE @ T(0, 0, .06 * abs(a)) @ G(.07 * a, 0, 0), .2 * a, .02, (.38, .19 + .03 * a, .56 + .03 * a), (.38, -.19 + .03 * a, .56 - .03 * a), cola=2 * a, sudor=f % 3 == 1); yield 'anda', f
    for f in range(4): q = [.5, 1, 1, 1][f]; pinche(BASE @ T(-.05 * q, 0, 0) @ G(0, 0, -.35 * q), .1, -.1 * q, (-.05, -.38, .62), (.34, -.2, .56), 1.2, .1, 0, 1, plato=((-.1, -.5, .64), (.1, .1, 0))); yield 'avisa', f
    for f in range(4): q = [1, .8, .5, .2][f]; pinche(BASE @ T(.08 * q, 0, 0) @ G(0, 0, .45 * q), .16 * q, .16 * q, (.55 * q + .1, .28, .62), (.3, -.24, .52), 1, .6 * q, 0, -1); yield 'lanza', f
    for f in range(4): b = ol(f, 4); pinche(BASE @ T(0, 0, .02 * abs(b)), 0, -.12, (.36, .06, .86), (.1, -.42, .6 + .05 * b), .8, 0, -.1, 2, 1); yield 'silba', f  # dos dedos en la boca: que vuelvan
    for f in range(6):
        q = [.3, .8, 1.2, 1.45, 1.52, 1.52][f]; pinche(BASE @ T(-.08 * f, 0, .08) @ G(0, -q, 0), .1, 0, (.4, .3, .7), (.4, -.3, .7), 1.2 if f < 2 else 0, .8 if f < 3 else 0, 0, 0, gorr=0)
        K = BASE @ T(.3 + .05 * f, -.3, max(.02, .95 - .24 * f)) @ G(.2 * f if f < 4 else 0, .1, 0); pon(CIL, K @ T(0, 0, .06) @ S(.2, .21, .12), 'roquete', 18); esf(K, (-.03, 0, .18), (.24, .25, .11), 'roquete', 19); yield 'muere', f
    for f in range(4): K = BASE @ T(0, 0, .3) @ G(.35, .12, 0); pon(PLATO, K, 'loza', 1); [palo(K, (cos(a + f * .52) * .24, sen(a + f * .52) * .24, .07), (cos(a + f * .52) * .37, sen(a + f * .52) * .37, .1), .04, 'vAzul', 3) for a in (0, 2.1, 4.2)]; yield 'plato', f

exec(fuente[corte:])
