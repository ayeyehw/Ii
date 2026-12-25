# El Hambre: el demonio que vive debajo del Infierno, para quien cocinaba el Chef Tizón. No cabe en la sala: se le ven la cara y las dos manos.
# Obsidiana con magma por dentro, cuernos, argolla de oro y grilletes rotos. Las pupilas las dibuja el juego, para que te sigan.
# Uso: python3 -B demonio.py <cabeza|mano> lado <carpeta>/<lo mismo>   (SOLO=ruge2,palma dibuja solo eso)
# Después: python3 -B demonio.py bajar <carpeta> ../../public/jornada/calabozo/jefes
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); exec(open(ME + '/base.py').read())
CAB = {'quieta': 4, 'ruge': 4, 'dolor': 2, 'rendido': 4, 'quieta3': 4, 'ruge3': 4, 'muere': 5}; MAN = {'palma': 6, 'puno': 3, 'garra': 4, 'agarra': 4, 'dolor': 4, 'roca': 3}
if sys.argv[1] == 'bajar':
    D, O = sys.argv[2:4]; exec(pixel(D, 288, 236)); from PIL import Image
    def hoja_(c, l, sal):
        n = max(l.values()); o = Image.new('RGBA', (W * n, H * len(l))); [o.paste(bajar(f'{D}/{c}/{a}{f}'), (f * W, j * H)) for j, (a, k) in enumerate(l.items()) for f in range(k) if os.path.exists(f'{D}/{c}/{a}{f}_i.png')]; o.save(f'{O}/{sal}.png', optimize=True)
    hoja_('cabeza', CAB, 'demonio'); W, H = 144, 160; hoja_('mano', MAN, 'demonio-mano'); sys.exit()
QUE = sys.argv[1]; exec(modelo({'cabeza': '288, 236, (144, 218), 72', 'mano': '144, 160, (72, 142), 64'}[QUE]))
ANILLO = torno([(.8, -.12), (1, -.1), (1, .1), (.8, .12), (.8, -.12)], 20)
def cuerno(M, s, g):
    P_ = [(-.02, s * .62, .46), (-.1, s * .98, .7), (-.08, s * 1.3, .74), (.02, s * 1.55, .92), (.1, s * 1.66, 1.22), (.1, s * 1.58, 1.56), (.06, s * 1.44, 1.74)]; r = [.29, .27, .235, .195, .15, .09, .03]
    for i in range(6): palo(M, P_[i], P_[i + 1], (r[i] + r[i + 1]) / 2, 'cuernoD', g + i % 2); esf(M, P_[i + 1], r[i + 1], 'cuernoD', g + i % 2)
    for i in range(5):
        a, b = Vector(P_[i]), Vector(P_[i + 1]); q = (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4()
        for k in (.25, .75): pon(ANILLO, M @ Matrix.Translation(a.lerp(b, k)) @ q @ S(r[i] * 1.06, r[i] * 1.06, .22), 'cuernoD', g + 2 + (k > .5))
    pon(ANILLO, M @ Matrix.Translation(Vector(P_[2])) @ (Vector(P_[3]) - Vector(P_[2])).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ S(.3, .3, .75), 'brillo', g + 4)
def grieta(M, pts, r=.026, g=30): cadena(M, pts, r, 'magma', g)
def cabeza(M, boca=0, ojos=1, tres=0, luz=0, ceno=0, g=1, muerto=0):
    P = 'piedraD' if not muerto else 'losa' if muerto > 1 else 'piedra'; M = M @ T(0, 0, 1.06)
    [cuerno(M, s, 50 if s > 0 else 56) for s in (-1, 1)]
    esf(M, (-.12, 0, .26), (.78, .84, .68), P, g); esf(M, (.1, 0, .5), (.6, .52, .42), P, g + 1)
    for s in (-1, 1):
        pon(ESF, M @ T(.56, s * .36, .37 + .03 * ceno) @ G(s * (.3 + .14 * ceno), 0, 0) @ S(.26, .4, .14), P, g + 2 + (s > 0)); esf(M, (.42, s * .58, -.1), (.3, .26, .24), P, g + 4 + (s > 0))
        for i in range(3): palo(M, (.5 - .1 * i, s * (.5 + .14 * i), .46 + .03 * i), (.42 - .14 * i, s * (.62 + .2 * i), .78 + .02 * i), .085 - .012 * i, 'cuernoD', g + 6 + i, CONO)  # púas de las cejas
        pon(CONO, M @ T(-.05, s * .92, .1) @ G(-s * 1.75, 0, 0) @ S(.1, .2, .5), P, g + 9); pon(ANILLO, M @ T(.02, s * 1.04, -.12) @ G(0, math.pi / 2, 0) @ S(.1, .1, .3), 'brillo', g + 10)  # orejas con argolla
        esf(M, (.66, s * .34, .17), (.17, .215, .135), 'negro', g + 11)
        if ojos > .15 and muerto < 2: esf(M, (.76, s * .34, .16), (.1, .165, .1 * ojos), 'magma', g + 12)
        else: palo(M, (.84, s * .2, .14), (.8, s * .48, .15), .025, 'magma' if not muerto else 'negro', g + 12)
    esf(M, (.66, 0, .02), (.28, .26, .3), P, g + 13); [esf(M, (.86, s * .13, -.1), (.1, .12, .085), P, g + 14) for s in (-1, 1)]; [esf(M, (.945, s * .125, -.12), (.03, .06, .045), 'magma' if muerto < 2 else 'negro', g + 15) for s in (-1, 1)]
    esf(M, (.5, 0, -.34), (.42, .56, .17), P, g + 16)
    J = M @ T(.05, 0, -.42) @ G(0, .06 + .55 * boca, 0); esf(J, (.42, 0, -.2 - .04 * boca), (.52, .6, .25), P, g + 17); esf(J, (.46, 0, .0), (.44, .47, .1 + .16 * boca), 'magma' if muerto < 2 else 'negro', g + 18)
    for y, l in ((.4, .34), (.25, .19), (.1, .15)): [pon(CONO, M @ T(.86 - .42 * y, s * y, -.42 - l / 2 + .05) @ G(math.pi, 0, 0) @ S(.075 + .05 * (y > .3), .075 + .04 * (y > .3), l), 'cuernoD', g + 20 + int(y * 10) % 3) for s in (-1, 1)]
    for y, l in ((.48, .46), (.32, .22), (.17, .18), (.04, .15)): [pon(CONO, J @ T(.88 - .55 * y, s * y, l / 2 - .05) @ G(-s * .12, 0, 0) @ S(.08 + .05 * (y > .4), .08 + .04 * (y > .4), l), 'cuernoD', g + 23 + int(y * 25) % 3) for s in (-1, 1)]
    pon(ANILLO, M @ T(.99, 0, -.26) @ G(0, math.pi / 2 + .1, 0) @ S(.17, .17, .26), 'brillo', g + 26)
    for i in range(5): y = (i - 2) * .24; palo(J, (.62 - .5 * abs(y), y, -.36), (.72 - .5 * abs(y), y * 1.2, -.72 - .1 * (2 - abs(i - 2))), .13, P, g + 27 + i % 2, CONO)  # barba de roca
    if muerto < 2:
        w = .024 + .018 * luz
        for s in (-1, 1): grieta(M, [(.7, s * .16, .72), (.72, s * .27, .6), (.66, s * .4, .62), (.58, s * .5, .72), (.42, s * .62, .74)], w, 30); grieta(M, [(.62, s * .72, .02), (.7, s * .62, -.1), (.68, s * .55, -.22), (.62, s * .66, -.3)], w, 31); grieta(J, [(.86, s * .34, -.2), (.8, s * .44, -.3), (.84, s * .28, -.38)], w, 32)
        grieta(M, [(.4, .05, .94), (.55, -.05, .84), (.6, .06, .74)], w, 33)
    # el tercer ojo
    esf(M, (.6, 0, .56), (.14, .2, .15), P, g + 33)
    if tres and not muerto: esf(M, (.69, 0, .56), (.07, .16, .125 * tres), 'negro', g + 34); esf(M, (.73, 0, .56), (.05, .125, .1 * tres), 'vClaro', g + 35)
    else: cadena(M, [(.75, -.14, .55), (.76, 0, .53), (.75, .14, .55)], .018, 'magma' if not muerto else 'negro', g + 34)
def dedo(M, b, dir, cur, l, r, mat, g, garra=1):  # tres huesos que se cierran hacia la palma
    p = Vector(b); a = 0; yaw = math.atan2(dir[1], dir[0])
    for i in range(3):
        a += cur[i]; d = Vector((math.cos(yaw) * math.cos(a), math.sin(yaw) * math.cos(a), -math.sin(a))); q = p + d * l[i]; palo(M, p, q, r * (1 - .12 * i), mat, g + i % 2); esf(M, tuple(p), r * 1.12 * (1 - .1 * i), mat, g + (i + 1) % 2); p = q
    if garra: palo(M, p - d * .03, p + d * .3 + Vector((0, 0, -.05)), r * .72, 'cuernoD', g + 3, CONO)
def mano(M, cur=(.1, .3, .3), abre=1, pul=.3, alza=-1.0, z=.78, g=1, f=0, luz=0, vai=(0, 0, 0, 0), codo=0):  # se ve el dorso: los dedos apuntan hacia arriba de la pantalla
    K = M @ T(0, 0, z) @ G(0, alza, 0); P = 'piedraD'; esf(K, (-.02, 0, 0), (.4, .47, .2), P, g); esf(K, (.16, 0, .03), (.3, .49, .2), P, g + 1)
    for i in range(4):
        y = (i - 1.5) * .25; an = (i - 1.5) * .17 * abre; c = [max(-.35, k + vai[i]) if j == 0 else k for j, k in enumerate(cur)]; dedo(K, (.36 - .06 * abs(i - 1.5), y, .0), (math.cos(an), math.sin(an)), c, [(.27, .33, .32, .26)[i], (.23, .28, .27, .21)[i], (.17, .2, .2, .16)[i]], .135, P, g + 4 + i * 4)
        esf(K, (.36 - .06 * abs(i - 1.5), y, .13), (.13, .12, .1), P, g + 2); pon(CONO, K @ T(.34 - .06 * abs(i - 1.5), y, .18) @ G(0, .25, 0) @ S(.07, .07, .2), 'cuernoD', g + 3)  # nudillos con púa
        grieta(K, [(.22, y, .225), (.06, y * .85, .215), (-.1, y * .6 + .03, .2)], .02 + .018 * luz, 24)
    dedo(K, (-.04, .4, -.02), (math.cos(1.15 - pul), math.sin(1.15 - pul)), (cur[0] * .6, cur[1] * .7, cur[2] * .5), (.26, .22, .16), .145, P, g + 20)
    palo(K, (-.3, 0, 0), (-.95, 0, codo), .29, P, g + 26); pon(ANILLO, K @ T(-.52, 0, .0) @ G(0, math.pi / 2, 0) @ S(.38, .38, 1.0), 'plomo', g + 28); pon(ANILLO, K @ T(-.52, 0, .0) @ G(0, math.pi / 2, 0) @ S(.395, .395, .3), 'acero', g + 29)
    for i in range(3): a = ol(f, 6, i); pon(ANILLO, K @ T(-.6 - .12 * i, -.4 - .03 * i + .02 * a, .12) @ G(math.pi / 2 * (i % 2), .3, .4 * a) @ S(.1, .075, .22), 'acero', g + 30 + i % 2)
def cabezas():
    B = G(0, 0, -math.pi / 2) @ G(0, -.2, 0)
    for tr, suf in ((0, ''), (1, '3')):
        for f in range(4): a = ol(f, 4); cabeza(B @ T(0, 0, .02 * a), .1 + .05 * a, 1, tr, .5 + .5 * a, .5 * tr); yield 'quieta' + suf, f
        for f in range(4): cabeza(B @ G(0, [.05, -.12, -.16, -.12][f], 0), [.35, .95, 1.1, .95][f], [.7, 1.2, 1.25, 1.2][f], tr * [.6, 1.2, 1.25, 1.2][f], [.6, 1.4, 1.6, 1.4][f], 1.2); yield 'ruge' + suf, f
    for f in range(2): cabeza(B @ G(.06 * (-1) ** f, -.14, 0), .7, .1, 0, 1.5, -.4); yield 'dolor', f
    for f in range(4): a = ol(f, 4); cabeza(B @ T(0, 0, -.12 + .02 * a) @ G(.05, .16, 0), .45 + .06 * a, .32, 0, .2, -.6); yield 'rendido', f
    for f in range(5): u = f / 4; cabeza(B @ T(0, .055 * f, -.04 * f) @ G(.034 * f, -.2 + .16 * u, 0), 1.0 - .3 * u, 1.2 - .4 * u, 0, 1.6 * (1 - u), -.8, muerto=[0, 0, 1, 1, 2][f]); yield 'muere', f
def manos():
    B = G(0, 0, 1.5)
    for f in range(6): v = [-.42 * max(0, math.sin((f / 6 - i / 5) * TAU)) for i in range(4)]; mano(B, (.12, .3, .34), 1, .3, f=f, vai=v); yield 'palma', f  # tamborilea los dedos: está esperando la cena
    for f in range(3): mano(B, (1.3, 1.5, .8), .25, 1.0, [-.8, -.72, -.66][f], [.78, .74, .72][f], f=f, luz=[1, .5, 1.6][f]); yield 'puno', f
    for f in range(4): a = ol(f, 4); mano(B, (-.1, .72 + .07 * a, .75), 1.7, .0, -1.12, .86 + .03 * a, f=f, luz=.9); yield 'garra', f
    for f in range(4): a = ol(f, 4); mano(B, (.35, .95 + .04 * a, .7), .9, .5, -.9, f=f); yield 'agarra', f
    for f in range(4): a = (-1) ** f; mano(B @ G(0, 0, .07 * a), (-.3, .35, .55), 2.0, -.2, -1.15, .84, f=f, luz=1.7, vai=(.12 * a, -.12 * a, .12 * a, -.12 * a)); yield 'dolor', f
    R3 = random.Random(5)
    for f in range(3):  # el brazo: rocas con magma entre medio
        K = G(0, 0, f * 1.9) @ T(0, 0, .42)
        esf(K, (0, 0, 0), (.42, .38, .34), 'piedraD', 1); [pon(ESQ_, K @ T(R3.uniform(-.22, .22), R3.uniform(-.22, .22), R3.uniform(-.05, .2)) @ G(R3.uniform(0, 3), R3.uniform(0, 3), 0) @ S(.26), 'piedraD', 2 + i % 3) for i in range(6)]; grieta(K, [(-.3, -.26, .12), (-.1, -.38, .16), (.08, -.36, .04), (.28, -.3, .12)], .035, 24); grieta(K, [(-.1, -.38, .16), (-.04, -.3, .3), (.1, -.16, .4)], .03, 24); yield 'roca', f
ESQ_ = ESQ if 'ESQ' in globals() else ESF
dibuja({'cabeza': cabezas, 'mano': manos}[QUE]())
