# El Capitán Salva y Berta, su cañón: el segundo jefe de la Fortaleza. Ella es un jabalí de bronce con ruedas; él la monta, y cuando se baja pelea con la alabarda mientras ella sigue disparando.
# Uso: python3 -B capitan.py <capitan|retrato> lado <carpeta>/<lo mismo>   (SOLO=mdis_e,panda_s dibuja solo eso)
# Después: python3 -B capitan.py bajar <carpeta> ../../public/jornada/calabozo/jefes
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); exec(open(ME + '/base.py').read())
DIRS = ['s', 'se', 'e', 'ne', 'n']; HOJAS = {'capitan': {'mquieta': 6, 'mdis': 6, 'mcarga': 4}, 'berta': {'cquieta': 4, 'cdis': 6}, 'alabarda': {'panda': 6, 'pest': 5, 'pbar': 6, 'psalto': 5}}; LISO = {'capitan': {'mmareo': 6, 'mbaja': 6}, 'berta': {'chumo': 4}, 'alabarda': {'porden': 4, 'pmareo': 6, 'pmuere': 6}}
if sys.argv[1] == 'bajar':
    D, O = sys.argv[2:4]; exec(pixel(D, 128, 124)); from PIL import Image
    for h, t_ in HOJAS.items():
        l = [(f'{t}_{d}', n) for t, n in t_.items() for d in DIRS] + list(LISO[h].items()); o = Image.new('RGBA', (W * 6, H * len(l)))
        [o.paste(bajar(f'{D}/capitan/{a}{f}'), (f * W, j * H)) for j, (a, n) in enumerate(l) for f in range(n) if os.path.exists(f'{D}/capitan/{a}{f}_i.png')]; o.save(f'{O}/{h}.png', optimize=True)
    if os.path.isdir(D + '/retrato'):
        W, H = 75, 80; o = Image.new('RGBA', (900, 160)); [o.paste(bajar(f'{D}/retrato/cara{f}').resize((150, 160), 0), (f * 150, 0)) for f in range(6) if os.path.exists(f'{D}/retrato/cara{f}_i.png')]; o.save(O + '/capitan-caras.png', optimize=True)
    sys.exit()
QUE = sys.argv[1]; RET = QUE == 'retrato'; exec(modelo('75, 80, (40, 92), 34' if RET else '128, 124, (64, 100), 29'))
TUBO = torno([(.001, -.2), (.09, -.18), (.1, -.08), (.2, -.03), (.33, .02), (.35, .1), (.32, .18), (.3, .66), (.335, .7), (.335, .8), (.29, .84), (.255, 1.36), (.3, 1.44), (.37, 1.52), (.385, 1.62), (.34, 1.68), (.25, 1.66), (.2, 1.5)]); ANILLO = torno([(.8, -.12), (1, -.1), (1, .1), (.8, .12), (.8, -.12)], 18)
FALDA = torno([(.34, 0), (.36, .04), (.27, .3), (.2, .42)]); BICO = [(-.62, .02), (-.5, -.05), (-.24, .03), (0, .05), (.24, .03), (.5, -.05), (.62, .02), (.44, .2), (.22, .4), (0, .47), (-.22, .4), (-.44, .2)]
def rueda(M, y, a, g):
    K = M @ T(0, y, .47) @ G(math.pi / 2, 0, 0) @ G(0, 0, a); pon(ANILLO, K @ S(.47, .47, .5), 'cuero', g); pon(ANILLO, K @ S(.5, .5, .28), 'plomo', g + 1); [palo(K, (0, 0, 0), (math.cos(i * TAU / 6) * .42, math.sin(i * TAU / 6) * .42, 0), .045, 'madera', g + 2) for i in range(6)]; esf(K, (0, 0, 0), (.13, .13, .12), 'brillo', g + 3)
def berta(M, rod=0, alza=0, atras=0, boca=1, ojos=1, orej=0, lengua=0, g=1):  # el cañón: jabalí de bronce
    M = M @ T(-atras, 0, 0); palo(M, (0, -.42, .47), (0, .42, .47), .07, 'plomo', g); cubo(M, (-.18, 0, .5), (.95, .34, .2), 'madera', g + 1); palo(M, (-.6, 0, .46), (-.98, 0, .1), .1, 'madera', g + 1); esf(M, (-.98, 0, .09), (.13, .16, .09), 'plomo', g + 2)
    [rueda(M, s * .47, rod * s if s < 0 else -rod, g + 3 + (s > 0) * 4) for s in (-1, 1)]
    K = M @ T(-.06, 0, .8) @ G(0, -alza, 0); pon(TUBO, K @ T(-.72, 0, 0) @ G(0, math.pi / 2, 0), 'bronce', g + 12); esf(K, (.93, 0, 0), (.06, .24, .24), 'negro', g + 13)
    for s in (-1, 1):
        esf(K, (.42, s * .17, .26), (.12, .11, .12), 'bronce', g + 14)
        if ojos == 'x': E = K @ T(.53, s * .17, .28); palo(E, (0, -.06, .06), (0, .06, -.06), .022, 'negro', g + 16); palo(E, (0, -.06, -.06), (0, .06, .06), .022, 'negro', g + 16)
        else: esf(K, (.5, s * .17, .28), (.06, .075, .08 * ojos), 'roquete', g + 15); esf(K, (.55, s * .165, .27), (.03, .035, .045 * ojos), 'negro', g + 16)
        palo(K, (.53, s * .06, .32), (.42, s * .28, .42), .05, 'cuero', g + 17)  # ceño
        pon(CONO, K @ T(.12, s * .24, .36 + .03 * orej) @ G(-s * (.55 + .3 * orej), -.25, 0) @ S(.13, .06, .34), 'bronce', g + 18)  # orejas
        cadena(K, [(.66, s * .27, -.08), (.86, s * .4, -.1), (.98, s * .43, .08), (1.0, s * .4, .27)], [.075, .07, .045], 'hueso', g + 19)  # colmillos
    for i in range(4): palo(K, (.3 - i * .13, 0, .3), (.2 - i * .14, 0, .5 - .03 * i), .06, 'cuero', g + 20, CONO)  # cerdas
    pon(ANILLO, K @ T(.06, 0, 0) @ G(0, math.pi / 2, 0) @ S(.36, .36, .5), 'vRojo', g + 21); esf(K, (.06, 0, -.38), .07, 'brillo', g + 22)
    if lengua: palo(K, (.94, 0, -.2), (1.1, .02, -.4 - .05 * lengua), .07, 'rosaV', g + 23)
    return K
def bufa(M, x, z, k, f):  # humo de la boca
    for i in range(4): a = i * 1.7 + f; esf(M, (x + .16 * i * k + .1, .16 * math.sin(a) * k, z + .13 * math.cos(a) * k + .05 * i), .2 * k * (1 - .13 * i), 'fantasma' if i % 2 else 'roquete', 40 + i)
def fogon(M, x, z, k):  # fogonazo: bola clara con lenguas
    esf(M, (x + .24 * k, 0, z), (.3 * k, .27 * k, .27 * k), 'brasa', 46); esf(M, (x + .3 * k, -.08, z + .05), (.24 * k, .22 * k, .21 * k), 'vAmbar', 47); esf(M, (x + .3 * k, -.16, z + .07), (.15 * k, .15 * k, .13 * k), 'vClaro', 48)
    for i in range(7): a = i * TAU / 7; palo(M, (x + .3 * k, .12 * math.sin(a) * k, z + .12 * math.cos(a) * k), (x + (.62 + .2 * (i % 2)) * k, .46 * math.sin(a) * k, z + .46 * math.cos(a) * k), .1 * k, 'brasa' if i % 2 else 'vAmbar', 49, CONO)
def alabarda(K, g=30, k=1):  # el mango va por z; el filo mira a +x
    palo(K, (0, 0, -.95), (0, 0, 1.0 * k), .04, 'madera', g); pon(placa([(.04, -.02), (.34, -.2), (.43, .1), (.34, .4), (.04, .2)], -.03, .03), K @ T(0, 0, .72 * k) @ G(0, 0, -math.pi / 2), 'acero', g + 1); pon(placa([(-.04, .02), (-.27, -.1), (-.2, .1), (-.04, .18)], -.03, .03), K @ T(0, 0, .74 * k) @ G(0, 0, -math.pi / 2), 'acero', g + 2)
    palo(K, (0, 0, .95 * k), (0, 0, 1.4 * k), .075, 'acero', g + 3, CONO); esf(K, (0, 0, .68 * k), .065, 'brillo', g + 4); pon(placa([(0, 0), (-.34, -.06), (-.26, -.16), (-.36, -.28), (0, -.24)], -.02, .02), K @ T(0, 0, .56 * k) @ G(0, 0, -math.pi / 2), 'vRojo', g + 5)
def rostro(H_, boca=0, ojos=1, som=0, sin=0, g=44, ce=0):
    esf(H_, (0, 0, .06), (.27, .27, .3), 'cutis', g); esf(H_, (.28, 0, .02), (.11, .085, .1), 'rosa_' if 0 else 'cutis', g + 1); esf(H_, (-.05, 0, .1), (.27, .285, .25), 'brasa', g + 2) if 1 else 0
    esf(H_, (.06, 0, .07), (.235, .245, .24), 'cutis', g)
    for s in (-1, 1):
        if ojos == 'x': K = H_ @ T(.29, s * .115, .13); palo(K, (0, -.05, .05), (0, .05, -.05), .02, 'negro', g + 4); palo(K, (0, -.05, -.05), (0, .05, .05), .02, 'negro', g + 4)
        else: esf(H_, (.255, s * .115, .13), (.045, .06, .07 * ojos), 'roquete', g + 3); esf(H_, (.29, s * .11, .125), (.025, .032, .045 * ojos), 'negro', g + 4)
        palo(H_, (.3, s * .04, .2 - .03 * ce), (.22, s * .21, .27 + .02 * ce), .04, 'brasa', g + 5)
        cadena(H_, [(.31, 0, -.1), (.29, s * .16, -.14), (.2, s * .33, -.1), (.17, s * .43, .03), (.2, s * .4, .13)], [.09, .075, .055, .035], 'brasa', g + 6)  # bigotazo
    if boca: esf(H_, (.22, 0, -.2 - .03 * boca), (.09, .1, .035 + .07 * boca), 'negro', g + 8)
    if not sin: sombrero(H_ @ T(-.02, 0, .27) @ G(som, -.12, 0))
def sombrero(K, g=54):
    pon(placa([(y * 1.05, z) for y, z in BICO], -.13, .13), K, 'luto', g); pon(placa([(y * 1.1, z * 1.09 - .02) for y, z in BICO], -.07, .07), K, 'brillo', g + 1); esf(K, (.15, -.02, .26), (.03, .1, .1), 'vRojo', g + 2); esf(K, (.17, -.02, .26), (.03, .05, .05), 'brillo', g + 3)
    cadena(K, [(.05, .1, .34), (0, .14, .58), (-.1, .06, .76), (-.24, -.08, .8), (-.34, -.2, .72)], [.09, .12, .11, .08], 'roquete', g + 4)  # penacho
def torso(M, g=24):  # casaca verde, charreteras, banda roja
    pon(FALDA, M @ T(0, 0, -.12) @ S(.92, 1, .9), 'paño', g); esf(M, (0, 0, .34), (.21, .25, .33), 'paño', g); esf(M, (.1, 0, .4), (.14, .13, .26), 'roquete', g + 1); [esf(M, (.225, s * .09, z), .028, 'brillo', g + 2) for s in (-1, 1) for z in (.22, .34, .46)]
    palo(M, (.17, -.2, .56), (.19, .2, .1), .055, 'vRojo', g + 3); pon(ANILLO, M @ T(0, 0, .08) @ S(.27, .29, .5), 'vRojo', g + 3); [esf(M, (0, s * .29, .56), (.13, .13, .075), 'brillo', g + 4) for s in (-1, 1)]; pon(ANILLO, M @ T(0, 0, .64) @ S(.15, .15, .5), 'brillo', g + 4)
def brazo_(M, s, h, g=36, z=.52): a = Vector((0, s * .27, z)); h = Vector(h); c = (a + h) / 2 + Vector((-.04, s * .07, -.05)); palo(M, a, c, .085, 'paño', g); esf(M, tuple(c), .085, 'paño', g); palo(M, c, h, .08, 'paño', g); esf(M, tuple(h), .09, 'roquete', g + 1)
def montado(M, f=0, rod=0, alza=0, atras=0, incl=0, boca=0, ojos=1, cab=(0, 0), ala=(0, .08), bri=1, som=0, oj2=1, ce=0, saltito=0, orej=0, lengua=0, sin=0):
    K = berta(M, rod, alza, atras, ojos=oj2, orej=orej, lengua=lengua); pon(ANILLO, K @ T(-.24, 0, 0) @ G(0, math.pi / 2, 0) @ S(.345, .345, 1.5), 'vRojo', 25)
    Q = K @ T(-.24, 0, .34 + saltito) @ G(0, incl + alza, 0)
    for s in (-1, 1): palo(Q, (0, s * .12, .06), (.18, s * .4, -.14), .1, 'roquete', 26); palo(Q, (.18, s * .4, -.14), (.1, s * .45, -.5), .085, 'luto', 27); esf(Q, (.17, s * .46, -.55), (.14, .08, .07), 'luto', 27)
    P_ = Q @ T(0, 0, .12); torso(P_, 28); m = (.36, -.12, .26); brazo_(P_, -1, m, 36); (palo(P_, m, (.86, -.2, -.3), .02, 'cuero', 38) if bri else None)
    h = (.2, .5, .34); brazo_(P_, 1, h, 34); alabarda(P_ @ T(*h) @ G(ala[0], ala[1], 0) @ T(0, 0, .1), 39)
    rostro(P_ @ T(.03, 0, .88) @ G(cab[0], cab[1], 0), boca, ojos, som, sin, 46, ce); return K
def apie(M, m1=(.3, .3, .3), m2=(.3, -.32, .3), arma=None, incl=0, cab=(0, 0), boca=0, ojos=1, pie=(0, 0), alt=(0, 0), z=0, som=0, sin=0, ce=1, giro=0):  # arma: matriz de la alabarda, en el espacio del torso
    M = M @ T(0, 0, z)
    for i, s in enumerate((-1, 1)): r = (.02 + pie[i], s * .15, .12 + alt[i]); k = (.1 + pie[i] * .55, s * .16, .44 + alt[i] * .6); palo(M, (0, s * .11, .72), k, .1, 'roquete', 1 + i); palo(M, k, r, .095, 'luto', 3 + i); esf(M, (r[0] + .08, r[1], max(.06, r[2] - .05)), (.16, .09, .07), 'luto', 3 + i)
    P_ = M @ T(0, 0, .7) @ G(0, incl, giro); torso(P_, 8); brazo_(P_, 1, m1, 16); brazo_(P_, -1, m2, 18)
    if arma is not None: alabarda(P_ @ arma, 22)
    rostro(P_ @ T(.03 + .1 * max(0, incl), 0, .87) @ G(cab[0], cab[1], 0), boca, ojos, som, sin, 46, ce)
def todo():
    YA = {'s': -1.5, 'se': -.98, 'e': -.42, 'ne': .62, 'n': 1.5}
    for d in DIRS:
        B = G(0, 0, YA[d])
        for f in range(6): a = ol(f, 6); montado(B, f, 0, .02 * a, incl=-.02 * a, cab=(0, .03 * a), ala=(.03 * a, .06), saltito=.015 * abs(a), orej=1 if f == 4 else 0); yield 'mquieta_' + d, f
        for f in range(6):  # se afirma, truena, y el golpe los echa para atrás
            at = [-.08, -.1, .26, .22, .12, .04][f]; K = montado(B, f, -at * 1.6, [.0, -.04, .16, .1, .04, 0][f], at, [.1, .16, -.34, -.24, -.1, 0][f], [0, .3, 1, .8, .3, 0][f], [1, .3, .2, .3, 1, 1][f], (0, [.05, .1, -.2, -.1, 0, 0][f]), (0, [.1, .16, -.2, -.1, 0, .06][f]), som=[0, 0, -.2, -.12, -.05, 0][f], saltito=[0, 0, .1, .06, 0, 0][f], ce=1, orej=[1, 1, 0, 0, 0, 0][f])
            if f == 2: fogon(K, .95, 0, 1.15)
            if f in (3, 4): bufa(K, .95 + .15 * (f - 3), .03, 1.2 - .25 * (f - 3), f)
            yield 'mdis_' + d, f
        for f in range(4): a = ol(f, 4); montado(B @ T(0, 0, .035 * abs(a)), f, f * TAU / 6 / 4, -.03 + .03 * a, 0, .28, .8, 1, (0, -.16), (0, 1.05 + .05 * a), som=-.1, saltito=.05 * abs(a), ce=1, orej=1); yield 'mcarga_' + d, f
        for f in range(4): a = ol(f, 4); berta(B, 0, .03 * a, 0, orej=f == 2, ojos=1 if f != 3 else .2); yield 'cquieta_' + d, f
        for f in range(6):
            at = [-.06, -.1, .28, .2, .1, .02][f]; K = berta(B, -at * 1.6, [-.02, -.08, .2, .12, .05, 0][f], at, ojos=[.8, .4, 1.3, 1.1, 1, 1][f], orej=f < 2)
            if f == 2: fogon(K, .95, 0, 1.15)
            if f in (3, 4): bufa(K, .95 + .15 * (f - 3), .03, 1.2 - .25 * (f - 3), f)
            yield 'cdis_' + d, f
        for f in range(6): a = ol(f, 6); apie(B, (.24, .2, .5), (.3, -.3, .2), T(.28, -.02, .34) @ G(.72, .5, 0) @ T(0, 0, .2), .16, (0, -.08), .3 * (f % 3 == 0), 1, (.3 * a, -.3 * a), (max(0, .14 * ol(f, 6, 1.57)), max(0, -.14 * ol(f, 6, 1.57))), .03 * abs(ol(f, 6, 1.57))); yield 'panda_' + d, f
        for f in range(5):  # recoge y clava de frente
            x = [-.3, -.4, .55, .62, .2][f]; apie(B @ T([-.05, -.08, .12, .14, .04][f], 0, 0), (x + .18, .1, .32), (x - .16, -.16, .3), T(x, -.03, .32) @ G(0, math.pi / 2 - .02, 0) @ T(0, 0, .2), [-.1, -.16, .36, .4, .14][f], (0, [.05, .1, -.25, -.28, -.1][f]), [0, .2, 1, 1, .2][f], [1, .7, 1.1, 1.1, 1][f], [(-.12, .16), (-.18, .2), (-.4, .42), (-.42, .44), (-.14, .16)][f], som=[0, .05, -.1, -.1, 0][f]); yield 'pest_' + d, f
        for f in range(6):  # barre de un lado al otro
            an = [1.7, 2.0, 1.0, -.2, -1.3, -1.6][f]; c, s = math.cos(an), math.sin(an); apie(B, (.42 * c + .05, .42 * s + .08, .3), (.18 * c, .18 * s - .1, .28), T(.3 * c, .3 * s, .3) @ G(0, 0, an) @ G(0, math.pi / 2 - .05, 0) @ T(0, 0, .3), .12, (-.25 * s, 0), .9 if 1 < f < 5 else .2, 1.1, (-.16, .16), giro=.45 * s * 0, som=.08 * s); yield 'pbar_' + d, f
        for f in range(5):  # salta apoyado en la alabarda y cae con el filo por delante
            z = [-.1, .34, .6, .3, -.12][f]; apie(B, [(.3, .16, .3), (.2, .12, .75), (.16, .1, .85), (.42, .1, .6), (.46, .1, .1)][f], [(.3, -.16, .2), (.24, -.1, .55), (.2, -.1, .62), (.4, -.14, .38), (.42, -.14, -.06)][f], [T(.32, 0, .3) @ G(0, .1, 0), T(.24, 0, .7) @ G(0, -.5, 0) @ T(0, 0, .3), T(.2, 0, .8) @ G(0, -1.0, 0) @ T(0, 0, .3), T(.45, 0, .55) @ G(0, .9, 0) @ T(0, 0, .3), T(.5, 0, .06) @ G(0, 1.72, 0) @ T(0, 0, .3)][f], [.25, -.1, -.2, .35, .5][f], (0, [.1, 0, .1, .1, -.2][f]), [.2, .8, 1, 1, .8][f], 1, [(.1, -.1), (.2, -.3), (.26, .1), (.1, -.2), (-.3, .3)][f], [(0, 0), (.1, .16), (.24, .3), (.2, .1), (0, 0)][f], z, som=[0, .1, .16, .22, -.1][f]); yield 'psalto_' + d, f
    B = G(0, 0, -.8)
    for f in range(6): a = ol(f, 6); montado(B @ G(.07 * a, 0, 0), f, 0, .06 * ol(f, 6, 1), 0, .1 * a, .5, 'x', (.2 * a, .1), (.3 + .1 * a, .3), 0, .16 * a, 'x', orej=-1, lengua=1); [esf(B, (math.cos(f / 6 * TAU / 3 + i * TAU / 3) * .5 - .2, math.sin(f / 6 * TAU / 3 + i * TAU / 3) * .5, 2.7), .06, 'brillo', 60) for i in range(3)]; yield 'mmareo', f
    for f in range(6):  # se baja de un salto
        u = f / 5; berta(B, 0, .04 * ol(f, 3), ojos=1.2, orej=1); x = -.24 + .0 * u; z = [.42, .8, 1.0, .75, .2, 0][f]; y = -.9 * u; apie(B @ T(x + .5 * u, y, 0), [(.3, .3, .3), (.1, .5, .9), (.1, .5, .95), (.2, .5, .7), (.4, .3, .2), (.3, .3, .3)][f], (.2, -.5, .4), T(.1, -.62, .5) @ G(.3, -.1, 0), [0, -.1, 0, .1, .4, .1][f], (0, 0), [.2, 1, 1, .8, .3, .2][f], 1, [(0, 0), (.2, -.2), (.3, -.1), (.2, 0), (.1, -.16), (0, 0)][f], [(0, 0), (.1, .2), (.3, .3), (.2, .16), (0, 0), (0, 0)][f], z, som=.05 * f); yield 'mbaja', f
    for f in range(4): a = ol(f, 4); K = berta(B @ T(0, 0, -.02) @ G(0, .03 * a, 0), 0, -.2, 0, ojos='x', orej=-1.5, lengua=1); [esf(K, (.98 + .04 * i, .1 * math.sin(i * 2 + f), .16 + .22 * i + .05 * f), .13 - .02 * i, 'plomo' if i % 2 else 'fantasma', 40 + i) for i in range(4)]; yield 'chumo', f
    for f in range(4): u = [.3, 1, 1, .8][f]; apie(B, (.2, .5, .34), (.3 + .3 * u, -.24, .5 + .1 * u), T(.2, .52, .34) @ G(0, .06, 0), -.06, (0, -.1), u, 1.1, (.12, -.12), som=-.06 * u); yield 'porden', f
    for f in range(6): a = ol(f, 6); apie(B @ G(.08 * a, 0, 0), (.3, .3, .06), (.3, -.1, .3), T(.4, -.16, .22) @ G(-.1 + .05 * a, .12, 0), .34, (.2 * a, .16), .5, 'x', (.12, -.16), z=-.1, som=.2 * a); [esf(B, (math.cos(f / 6 * TAU / 3 + i * TAU / 3) * .44 + .2, math.sin(f / 6 * TAU / 3 + i * TAU / 3) * .44, 2.2), .06, 'brillo', 60) for i in range(3)]; yield 'pmareo', f
    for f in range(6):  # suelta la alabarda, se cuadra y cae tieso como una tabla
        if f < 3: apie(B, (.2, .36, .0), (.3, -.1, .95) if f else (.3, -.3, .3), None, [-.1, 0, 0][f], (0, [-.15, 0, 0][f]), [1, 0, 0][f], ['x', .3, .1][f], ce=0, som=[.1, 0, 0][f]); alabarda(B @ T(.5, -.7, [.95, .5, .05][f]) @ G(0, [.3, 1.0, math.pi / 2][f], .4), 22)
        else: apie(B @ T(0, 0, .1 * (f > 3)) @ G(0, [-.6, -1.35, -1.5][f - 3], 0), (.2, .36, .0), (.3, -.1, .95), None, 0, (0, 0), 0, .1, ce=0, som=0, sin=f == 5); alabarda(B @ T(.5, -.7, .05) @ G(0, math.pi / 2, .4), 22); (sombrero(B @ T(-1.1, -.55, .1) @ G(.3, .2, .6), 54) if f == 5 else None)
        yield 'pmuere', f
def retratos():
    B = G(0, 0, -1.1)
    for f, a in enumerate((dict(boca=.2), dict(boca=1, cab=(.05, -.08), ce=1), dict(boca=0, ojos=.4, cab=(-.05, .06)), dict(boca=1, ojos=1.35, cab=(0, -.14), som=-.2), dict(boca=.5, ce=2, cab=(0, .08)), dict(boca=1, ce=2, cab=(.05, -.05), sin=1))):
        cb = a.pop('cab', (0, 0)); torso(B @ T(0, 0, 1.0), 8); brazo_(B @ T(0, 0, 1.0), -1, (.2, -.36, .05), 16); brazo_(B @ T(0, 0, 1.0), 1, (.2, .5, .4), 18); alabarda(B @ T(.16, .62, 1.5) @ G(0, .06, 0), 22); rostro(B @ T(.03, 0, 1.87) @ G(*cb, 0), g=46, **a); yield 'cara', f
dibuja({'capitan': todo, 'retrato': retratos}[QUE]())
