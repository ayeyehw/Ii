# Kiki, la ídola de la Catedral, en Blender. Usa las piezas, la cámara y la luz de ../enemigos/enemigos.py.
# Uso: python3 kiki.py <1|2|retrato> lado <carpeta>   (1: ídola, 2: poseída, retrato: las doce caras del diálogo)
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); fase = sys.argv[1]; t = open(ME + '/../enemigos/enemigos.py').read(); t = t[:t.index('# ---------- vitral roto')]
RET = fase == 'retrato'; F2 = fase == '2'
l = t.split('\n'); l[4] = "cab = src[:src.index('# ---------- el topo')].replace('56, 44, (28, 35), 15.5', '%s'); i = cab.index('MATS = ['); j = cab.index('\\n', i)" % ('75, 80, (38, 91), 38' if RET else '72, 64, (36, 50), 14.2'); t = '\n'.join(l)
t = t.replace("'iris']", "'iris', 'pelo', 'rosa', 'clara', 'pelo2', 'noche', 'ojoV', 'sombra']", 1)
AQ = ME + '/../criaturas'; os.environ['CRIATURAS'] = AQ; exec(t)
BASE = G(0, 0, -1.2 if RET else -.95)
FALDA = [[(.2, .5), (.27, .44), (.4, .28), (.52, .13), (.5, .1), (.001, .16)], [(.2, .5), (.25, .44), (.34, .28), (.42, .1), (.4, .07), (.001, .13)]]
def gajo(perfil, a0, a1, n=4):  # un paño de la falda
    v = [(r * math.cos(a0 + (a1 - a0) * i / n), r * math.sin(a0 + (a1 - a0) * i / n), z) for r, z in perfil[:-1] for i in range(n + 1)]; m = n + 1
    me = bpy.data.meshes.new('g'); me.from_pydata(v, [], [(a * m + i, a * m + i + 1, (a + 1) * m + i + 1, (a + 1) * m + i) for a in range(len(perfil) - 2) for i in range(n)]); me.materials.append(None); [setattr(p, 'use_smooth', True) for p in me.polygons]; return me
PANOS = [gajo(FALDA[0], i * TAU / 10, (i + 1) * TAU / 10) for i in range(10)]; ENAGUA = torno([(.44, .06), (.54, .1), (.5, .16), (.001, .2)])
ESTR = placa([(math.cos(math.pi / 2 + i * math.pi / 5) * (1 if i % 2 == 0 else .46), math.sin(math.pi / 2 + i * math.pi / 5) * (1 if i % 2 == 0 else .46)) for i in range(10)], -.12, .12)
AURO = torno([(.5, -.03), (.58, -.03), (.6, 0), (.58, .03), (.5, .03), (.48, 0), (.5, -.03)]); OREJA = plano(P.primitive_cone_add, vertices=4, radius1=1, radius2=.05, depth=1)
def cetro(M, luz=0):  # micrófono-cetro con estrella de gato
    palo(M, (0, 0, -.72), (0, 0, .46), .042, 'bronce', 30); esf(M, (0, 0, -.72), .075, 'vRojo', 31); esf(M, (0, 0, .5), (.09, .09, .07), 'vRojo', 31)
    pon(ESTR, M @ T(0, 0, .78) @ G(0, 0, 1.57 if luz > 1 else 0) @ S(.6, .3, .3), 'vClaro' if luz else 'brillo', 32); esf(M, (.06, 0, .77), .1, 'vClaro' if luz else 'vRojo', 33)
    if luz > 1: [palo(M @ T(0, 0, .78) @ G(i * TAU / 8 + .2, 0, 0), (0, 0, .36), (0, 0, .56), .05, 'vAmbar', 34, CONO) if RET else None for i in range(8)]
VID = [placa([(0, 0), (.24, .34), (.12, .02)], -.02, .03), placa([(.05, .02), (.62, .62), (.4, .08)], -.02, .03), placa([(.05, -.03), (.74, .26), (.46, -.12)], -.02, .03), placa([(.03, -.08), (.62, -.16), (.3, -.3)], -.02, .03)]
VID2 = [placa([(-y, z) for y, z in p][::-1], -.02, .03) for p in ([(0, 0), (.24, .34), (.12, .02)], [(.05, .02), (.62, .62), (.4, .08)], [(.05, -.03), (.74, .26), (.46, -.12)], [(.03, -.08), (.62, -.16), (.3, -.3)])]
def cara(H_, boca, ojos, f2, fino):
    pi = 'clara'
    esf(H_, (.06, 0, 0), (.36, .385, .35), pi, 60)
    for s in (-1, 1):
        o = ojos if not isinstance(ojos, tuple) else ojos[s > 0]
        if fino:
            K = H_ @ G(0, 0, s * .42)
            if o == 'x': palo(K, (.45, -.09, .04), (.45, .09, -.04), .02, 'negro', 61); palo(K, (.45, -.09, -.04), (.45, .09, .04), .02, 'negro', 61)
            elif o == 'n': palo(K, (.44, -.1, -.03), (.445, 0, .045), .022, 'negro', 61); palo(K, (.445, 0, .045), (.44, .1, -.03), .022, 'negro', 61)
            else:
                esf(K, (.34, 0, -.005), (.09, .098, .14 * o), 'negro', 61); esf(K, (.375, 0, -.03), (.065, .076, .105 * o), 'ojoV' if not f2 else 'iris', 62); esf(K, (.41, 0, -.01), (.04, .026 if f2 else .04, .065 * o), 'negro', 63)
                esf(K, (.445, -.035, .055 * o), .032, 'vClaro', 64); esf(K, (.445, .03, -.07 * o), .017, 'vClaro', 64); [palo(K, (.41, y0, z0 * o), (.415, y1, z1 * o), .02, 'negro', 61) for y0, z0, y1, z1 in (((-.105, .1, 0, .15), (0, .15, .105, .1)) if not f2 else ((-.11, .12, .11, .13),))]; palo(K, (.4, s * .1, .1 * o + .02), (.36, s * .17, .15 * o), .02, 'negro', 61, CONO)
                if f2: palo(K, (.42, -s * .1, .13), (.4, s * .13, .24), .022, 'pelo2', 65)
            esf(H_ @ G(0, 0, s * .68), (.39, 0, -.13), (.03, .06, .03), 'rosa', 66)
        elif o in ('n', 'x'): esf(H_, (.38, s * .16, .0), (.06, .09, .035), 'negro', 61)
        else: esf(H_, (.36, s * .165, .0), (.08, .072, .125 * o), 'negro', 61); esf(H_, (.44, s * .165 - .02, .05), (.03, .034, .04), 'iris' if f2 else 'vClaro', 64)
    if fino:
        esf(H_, (.43, 0, -.1), (.02, .025, .016), 'rosa', 67)
        if boca <= 0: [palo(H_, (.41, 0, -.165), (.39, s * .05, -.185), .012, 'negro', 68) for s in (-1, 1)]; [palo(H_, (.39, s * .05, -.185), (.375, s * .09, -.16), .012, 'negro', 68) for s in (-1, 1)]
        else: esf(H_, (.36, 0, -.18 - .03 * boca), (.05, .085, .06 * boca), 'negro', 68); esf(H_, (.385, 0, -.2 - .05 * boca), (.035, .055, .03 * boca), 'vRojo', 69); [palo(H_, (.4, s * .05, -.15), (.4, s * .048, -.2), .017, 'vClaro', 70, CONO) for s in (-1, 1)]
    elif boca > 0: esf(H_, (.38, 0, -.17), (.06, .07, .06 * boca), 'vino', 68)
def kiki(M, m1=(.36, .42, .62), m2=(.3, -.4, .5), cet=(0, .15), conC=1, boca=0, ojos=1, cab=(0, 0), pie=(0, 0), col=0, vai=0, luz=0, halo=(0, 0, 0), giro=0, f2=F2, falda=1, fino=RET, ala=0):
    pe, ro, te = ('pelo2', 'noche', 'noche') if f2 else ('pelo', 'roquete', 'vRojo')
    for i, s in enumerate((-1, 1)): palo(M, (.02, s * .13, .3), (.03 + pie[i], s * .14, .1), .085, 'clara' if not f2 else 'noche', 1 + i); esf(M, (.08 + pie[i], s * .14, .06 + max(0, abs(pie[i]) - .12)), (.15, .1, .08), 'vRojo' if not f2 else 'morado', 3 + i)
    pal = ['vRojo', 'vAmbar', 'vRojo', 'vAzul', 'vRojo'] if not f2 else ['noche', 'alma', 'noche', 'iris', 'noche']
    for i, me in enumerate(PANOS): pon(me, M @ G(.05 * vai, 0, 0) @ S(falda, falda, 1), pal[i % 5], 5 + i)
    pon(ENAGUA, M @ T(0, 0, .02) @ S(falda * .98, falda * .98, .8), ro if not f2 else 'morado', 15)
    pon(torno([(.2, .46), (.24, .56), (.26, .68), (.2, .78), (.001, .8)], 16), M, ro, 16); pon(ARO, M @ T(0, 0, .3) @ S(.62, .62, .8), 'bronce', 17)
    pon(ESTR, M @ T(.25, 0, .6) @ G(0, -.2, 0) @ S(.3, .075, .075), 'brillo' if not f2 else 'iris', 18)
    for s in (-1, 1): esf(M, (.24, s * .11, .77), (.06, .1, .07), te if not f2 else 'iris', 19)  # moño del cuello
    for i, (s, m) in enumerate(((1, m1), (-1, m2))):
        a = Vector((0, s * .24, .72)); h = Vector(m); esf(M, tuple(a), (.13, .13, .13), ro, 20 + i); palo(M, a, h, .065, 'clara' if not f2 else 'noche', 22 + i); esf(M, tuple(h), .088, ro if fino else 'clara', 24 + i); d = (h - a) * .82 + a; esf(M, tuple(d), .095, te if not f2 else 'morado', 26 + i)
    if conC: cetro(M @ T(*m1) @ G(cet[0], cet[1], 0), luz)
    p = Vector((-.3, 0, .34)); 
    for i in range(6): q = p + Vector((-.12, .09 * math.sin(col + i * .8), .03 + .035 * i)); palo(M, p, q, .055, pe, 28); esf(M, tuple(q), .06, pe, 28); p = q
    esf(M, tuple(p), .085, 'brillo' if not f2 else 'iris', 29)
    H_ = M @ T(.02, 0, 1.1) @ G(cab[0], cab[1], 0)
    esf(H_, (-.09, 0, .05), (.42, .45, .43), pe, 40); cara(H_, boca, ojos, f2, fino)
    for i, (y, r, z) in enumerate(((-.3, .15, .19), (-.12, .17, .25), (.08, .17, .26), (.27, .15, .2))): esf(H_ @ T(.25 - abs(y) * .35, y, z) @ G(-y * 1.3, .5, 0), (0, 0, 0), (.1, .15, r), pe, 41 + i)  # flequillo
    for s in (-1, 1):
        palo(H_, (.17, s * .37, .16), (.16, s * .4, -.24), .075, pe, 45 + (s > 0), CONO)
        K = H_ @ T(-.06, s * .3, .4) @ G(-s * .36, 0, 0); pon(OREJA, K @ T(0, 0, .12) @ G(0, 0, .785) @ S(.17, .17, .36), pe, 47 + (s > 0)); pon(OREJA, K @ T(.06, 0, .1) @ G(0, 0, .785) @ S(.1, .1, .24), 'rosa' if not f2 else 'iris', 49)
        esf(H_, (-.12, s * .45, .14), (.1, .09, .1), 'brillo' if not f2 else 'iris', 50)  # coletas largas
        b = Vector((-.14, s * .5, .1))
        for i in range(5): c = b + Vector((-.03 - .05 * abs(vai), s * (.1 - .035 * i) + .07 * vai, -.13 + .04 * abs(vai))); r = [.12, .14, .135, .11, .07][i]; palo(H_, b, c, r, pe, 51 + (s > 0)); esf(H_, tuple(c), r, pe, 51 + (s > 0)); b = c
    A_ = H_ @ T(-.3 + halo[0], 0, .28 + halo[1]) @ G(0, 1.45 + halo[2], 0) @ S(.92)
    if halo[1] > -5:
        pon(AURO, A_, 'brillo' if not f2 else 'iris', 55)
        for i in range(12): a = giro + i * TAU / 12; palo(A_, (math.cos(a) * .6, math.sin(a) * .6, 0), (math.cos(a) * (.84 if i % 2 else .74), math.sin(a) * (.84 if i % 2 else .74), 0), .05, 'vAmbar' if not f2 else 'vRojo', 56, CONO)
    if f2:  # alas de vitral roto
        for s, L in ((1, VID), (-1, VID2)):
            for i, me in enumerate(L): pon(me, M @ T(-.28, s * .2, .68 + .02 * i) @ G(s * ala + s * .03 * i, 0, -s * .3) @ S(1, 1.25, 1.25), ['alma', 'vAzul', 'alma', 'iris'][i], 58)
def arco_luz(M, a0, a1, r, g, mat='vClaro', gr=.09):  # medialuna del corte, en el plano del piso
    n = 9; q = [(math.cos(a0 + (a1 - a0) * i / n) * r, math.sin(a0 + (a1 - a0) * i / n) * r, 0) for i in range(n + 1)]
    for i in range(n): palo(M, q[i], q[i + 1], gr * math.sin((i + .5) / n * math.pi) + .012, mat, g)
def cuadros():
    B = BASE
    if RET:
        n = dict(halo=(-.1, .02, .05), conC=0); R_ = lambda f, **a: kiki(B @ T(0, 0, a.pop('z', 0)), **{**n, **a}); y = lambda f: ('retrato', f)
        for f in range(2): R_(f, f2=False, boca=[.4, 1.1][f], ojos=1, cab=(.04, [0, -.05][f]), m1=(.4, .5, .5), giro=0); yield y(f)
        for f in range(2): R_(f, f2=False, boca=1.2, ojos=('n', 1) if f < 9 else 1, cab=(.16 - .06 * f, 0), m1=(.42, .5, 1.0 + .06 * f), m2=(.42, -.5, .5), vai=.3 * f); yield y(2 + f)
        R_(4, f2=False, boca=.7, ojos=1.25, cab=(-.05, -.12), m1=(.3, .46, .86), m2=(.3, -.46, .86), halo=(-.2, .1, .3), z=.03); yield y(4)
        for f in range(3): R_(f, f2=f % 2 == 0, boca=.9, ojos=[1.2, 'x', 1.2][f], cab=([.12, -.12, .08][f], -.1), vai=[.8, -.8, .5][f], ala=.2 * f, m1=(.3, .5, .7), m2=(.3, -.5, .7), giro=f * .2); yield y(5 + f)
        for f in range(2): R_(f, f2=True, boca=[.8, 1.6][f], ojos=1.05, cab=(-.06, [-.02, -.08][f]), ala=.15 + .12 * f, vai=.4 * f, m1=(.44, .5, .84), m2=(.4, -.5, .5), giro=f * .15); yield y(8 + f)
        for f in range(2): R_(f, f2=True, boca=0, ojos=.8, cab=(-.1, .06), ala=.1 + .06 * f, vai=.12 * f, m1=(.4, .5, .5), giro=f * .1); yield y(10 + f)
        return
    s0 = .12 if F2 else 0
    for f in range(6): a = ol(f, 6); kiki(B @ T(0, 0, s0 + .03 * abs(a) + (.05 * a if F2 else 0)) @ G(.05 * a, 0, 0), m1=(.36, .44, .62 + .04 * a), m2=(.2, -.44, .52 - .08 * a), cet=(.1 * a, .12), cab=(-.09 * a, 0), pie=(.05 * a, -.05 * a), col=f / 6 * TAU, vai=.5 * a, giro=f * .087, ojos=1 if f != 4 else .2, ala=.2 * a); yield 'quieta', f
    for f in range(4): kiki(B @ T([-.04, -.08, .08, .05][f], 0, s0) @ G(0, [-.05, -.1, .1, .06][f], 0), m1=[(.2, .4, .9), (.05, .4, 1.05), (.6, .3, .78), (.56, .3, .76)][f], m2=[(.2, -.4, .5), (.25, -.42, .6), (-.05, -.5, .7), (0, -.48, .66)][f], cet=[(0, -.2), (0, -.5), (0, 1.25), (0, 1.15)][f], boca=[0, .5, 1.2, .8][f], ojos=[1, .7, 1, 1][f], luz=[0, 1, 2, 1][f], vai=[.2, .6, -.7, -.3][f], col=f, giro=f * .13, falda=[1, .95, 1.1, 1.04][f], ala=[.1, .3, -.3, -.1][f]); yield 'varita', f
    for f in range(6):  # 0-2 corre con el cetro atrás, 3 corta, 4 y 5 se recoge
        if f < 3: a = [1, -1, 0][f]; kiki(B @ T(0, 0, s0 + .05 * (f % 2)) @ G(0, .22 if f < 2 else -.12, 0), m1=(-.22, .44, .72), m2=(.4, -.3, .7), cet=(-.3, -1.35 if f < 2 else -1.0), pie=(.24 * a, -.24 * a), boca=.6, ojos=.9, vai=-.6, col=f * 2, cab=(0, -.12), luz=f // 2, ala=.4)
        else:
            k = f - 3; kiki(B @ T([.16, .14, .05][k], 0, s0) @ G(0, [.2, .14, .03][k], [-.5, -.6, -.2][k]), m1=[(.55, -.05, .6), (.45, -.2, .55), (.4, .3, .6)][k], m2=[(-.3, -.42, .66), (-.2, -.42, .6), (.15, -.42, .5)][k], cet=[(1.2, .7), (1.5, .3), (.3, .3)][k], pie=(.2, -.2) if k < 2 else (0, 0), boca=[1.2, .8, 0][k], vai=[1, .6, .2][k], falda=[1.18, 1.1, 1][k], ala=[-.3, 0, .1][k])
            if k < 2: A_ = B @ T(.1, 0, .5 + s0) @ G(.12, .1, 0); arco_luz(A_, -1.25 + k * -.15, 1.25 - k * 1.1, 1.45, 34, 'alma' if F2 else 'vRojo', .13 - .05 * k); arco_luz(A_ @ T(0, 0, .03), -1.1, 1.05 - k * 1.1, 1.34, 35, 'vClaro', .09 - .04 * k)
        yield 'corte', f
    for f in range(6):  # tira bombitas con cara de gato hacia arriba
        k = [.3, 1, 0, 0, .2, .1][f]; j = [0, 0, .16, .22, .08, 0][f]; up = [0, 0, 1, 1, .6, .2][f]
        kiki(B @ T(0, 0, s0 + j) @ S(1 + .07 * k, 1 + .07 * k, 1 - .1 * k), m1=(.25 + .1 * k, .4, .5 + .6 * up), m2=(.25 + .1 * k, -.4, .5 + .6 * up), cet=(-.35 * up, -.1), boca=.4 + .9 * up, ojos=1 if f % 3 else 'n', pie=(.1 * up, -.12 * up), vai=[0, -.5, 1, .6, -.3, 0][f], falda=1 + .12 * up, ala=.4 * up - .2, giro=f * .1)
        if 2 <= f < 5:
            for i, s in enumerate((-1, 0, 1)): z = 1.62 + .24 * (f - 2) + .1 * (i % 2); x = B @ T(.2, s * (.42 + .16 * (f - 2)), z + s0); esf(x, (0, 0, 0), .13, 'vRojo', 36 + i); palo(x, (0, 0, .1), (.02, .04, .22), .03, 'brillo', 39)
        yield 'bombas', f
    for f in range(4): a = ol(f, 4); kiki(B @ T(0, 0, s0 + .05 * (f % 2)) @ G(0, -.12, 0), m1=(.3, .34, .5), m2=(.42, -.16, .92), cet=(-.15, .05), boca=1.1 if f % 2 else .7, ojos='n', cab=(.06 * a, -.16), vai=.4 * a, col=f, giro=f * .1, ala=.25 * a); yield 'rie', f
    for f in range(6):
        if f < 2: kiki(B @ T(-.12 - .06 * f, 0, s0 * (1 - f)) @ G(0, -.22 - .1 * f, 0), m1=(.1, .5, .8), m2=(.15, -.5, .85), cet=(-.5, -.5), ojos='x', boca=1, vai=.8, pie=(.16, -.1), halo=(-.1, .06, .2 * f), ala=-.3 * f)
        else:  # cae sentada y el halo rueda
            t = (f - 2) / 3; kiki(B @ T(-.18, 0, -.2 - .06 * t) @ G(0, -.05 + .25 * t, 0), m1=(.38, .34, .36), m2=(.38, -.34, .36), conC=0, ojos='x' if f < 5 else 'n', boca=.6 if f < 4 else 0, cab=(.1, .15 + .3 * t), falda=1.16, vai=.2, halo=(0, -9, 0), ala=-.7 - .3 * t)
            pon(AURO, B @ T(.3 + .35 * t, -.75, max(.06, .5 - .5 * t)) @ G(0, 1.3 * (1 - t), 0) @ S(.8), 'brillo' if not F2 else 'iris', 55); cetro(B @ T(.35, .75, max(.08, .5 - .6 * t)) @ G(-1.3, .2, .4))
        yield 'muere', f
for n, f in cuadros():
    if os.environ.get('SOLO') and f'{n}{f}' not in os.environ['SOLO'].split(',') and n not in os.environ['SOLO'].split(','):
        for o, *_ in obs: bpy.data.objects.remove(o)
        obs.clear(); continue
    cuadro(f'{n}{f}')
