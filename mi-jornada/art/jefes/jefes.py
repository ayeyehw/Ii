# Los jefes del descenso en Blender: el Rey Huesardo (Cripta), el Cabo Torreón (Fortaleza) y el Chef Tizón (Infierno).
# Usa las piezas, la cámara y la luz de ../enemigos/enemigos.py. Uso: python3 jefes.py <rey|torre|chef><1|2|r> lado <carpeta>   (1 y 2: fases, r: retratos)
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); QUE, FASE = sys.argv[1][:-1], sys.argv[1][-1]; t = open(ME + '/../enemigos/enemigos.py').read(); t = t[:t.index('# ---------- vitral roto')]
RET = FASE == 'r'; F2 = FASE == '2'
l = t.split('\n'); l[4] = "cab = src[:src.index('# ---------- el topo')].replace('56, 44, (28, 35), 15.5', '%s'); i = cab.index('MATS = ['); j = cab.index('\\n', i)" % ('75, 80, (38, %d), %s' % {'rey': (88, 37), 'torre': (86, 35), 'chef': (80, 34)}[QUE] if RET else '128, 116, (64, 92), 29' if QUE in ('rey', 'torre') and not os.environ.get('CHICO') else '80, 72, (40, 58), %s' % {'rey': os.environ.get('CHICO') or 18.5, 'torre': 19, 'chef': 18.5}[QUE]); t = '\n'.join(l)
os.environ['CRIATURAS'] = ME + '/../criaturas'; exec(t)
BASE = G(0, 0, -1.15 if RET else -1.18)
def brazo(M, h, y, z, mat, mano, r=.07, g=20, rm=.1, x=.02): a = Vector((x, y, z)); palo(M, a, Vector(h), r, mat, g); esf(M, tuple(a), r * 1.25, mat, g); esf(M, tuple(h), rm, mano, g + 1)
def fuego(M, r, f, g=58):  # llamita que se mueve
    for i, (y, k) in enumerate(((0, 1), (-.5, .62), (.5, .66))): palo(M, (0, y * r, 0), (0, y * r * 1.1 + .12 * r * sen(f * 2 + i), r * (1.7 + .35 * sen(f * 2.4 + i * 2)) * k), r * .5 * k, ['vAmbar', 'brasa', 'brasa'][i], g + i, CONO)
# ---------- el Rey Huesardo ----------
CAPA = torno([(.5, .04), (.53, .1), (.44, .3), (.34, .52), (.24, .74), (.001, .78)]); RUEDO = torno([(.5, .02), (.56, .05), (.55, .13), (.48, .15)]); BANDA = torno([(.3, 0), (.33, .02), (.33, .13), (.3, .15), (.27, .13), (.27, .02), (.3, 0)])
def corona(M, f2=F2, f=0):
    pon(BANDA, M, 'brillo', 50)
    for i in range(7): a = i * TAU / 7 + .2; palo(M, (math.cos(a) * .3, math.sin(a) * .3, .1), (math.cos(a) * .36, math.sin(a) * .36, .36), .085, 'brillo', 51 + i % 2, CONO); esf(M, (math.cos(a) * .36, math.sin(a) * .36, .38), .045, 'vRojo' if not f2 else 'alma', 53)
    esf(M, (.33, 0, .075), .06, 'vRojo' if not f2 else 'alma', 54); pon(BANDA, M @ T(0, 0, .01) @ S(.93, .93, .5), 'vino', 55)
def craneo(H_, boca=0, ojos=1, cor=1, tilt=0, f2=F2, f=0):
    esf(H_, (-.02, 0, .06), (.42, .43, .38), 'hueso', 40); esf(H_, (.15, 0, -.14), (.27, .29, .2), 'hueso', 40)
    J = H_ @ T(.1, 0, -.25) @ G(0, .18 + .55 * boca, 0); esf(J, (.12, 0, -.06 - .1 * boca), (.21, .24, .09), 'hueso', 41); esf(J, (.12, 0, .02), (.2, .2, .07 + .05 * boca), 'negro', 42)
    for i in (-2, -1, 0, 1, 2): cubo(H_, (.36 - .03 * abs(i), i * .078, -.265), (.06, .064, .08), 'roquete', 43)
    for s in (-1, 1):
        o = ojos if not isinstance(ojos, tuple) else ojos[s > 0]
        esf(H_, (.32, s * .175, .06), (.12, .125, .14), 'negro', 44)
        if o == 'x': K = H_ @ T(.45, s * .18, .06); palo(K, (0, -.07, .07), (0, .07, -.07), .022, 'fantasma', 45); palo(K, (0, -.07, -.07), (0, .07, .07), .022, 'fantasma', 45)
        elif o < .25: palo(H_, (.42, s * .175 - .1, .03), (.42, s * .175 + .1, .03), .03, 'hueso', 45)
        else: esf(H_, (.43, s * .165, .05), (.05, .055, .065 * o), 'alma' if f2 else 'vVerde', 45); esf(H_, (.475, s * .165 - .01, .07), .024, 'vClaro', 46)
        palo(H_, (.42, s * .07, .2 - (.06 if f2 else -.02)), (.36, s * .3, .22 + (.05 if f2 else -.02)), .045, 'roquete', 47, CONO)  # cejas
        palo(H_, (.42, s * .03, -.13), (.4, s * .24, -.17), .075, 'roquete', 48, CONO); palo(H_, (.4, s * .22, -.17), (.33, s * .4, -.02), .05, 'roquete', 48, CONO)  # bigote
    palo(H_, (.42, 0, -.02), (.46, 0, -.09), .045, 'negro', 49)
    if cor: corona(H_ @ T(-.04, -.05, .3) @ G(.16 + tilt, -.1, 0) @ S(1.12), f2, f); fuego(H_ @ T(-.04, -.05, .52), .3, f) if f2 else None
def rey(M, m1=(.34, .4, .5), m2=(.32, -.4, .46), cab=(0, 0), boca=0, ojos=1, cor=1, tilt=0, pie=(0, 0), cabeza=1, cet=(0, .1), conC=1, capa=1, f=0, f2=F2, hz=0):
    for i, s in enumerate((-1, 1)): palo(M, (.04, s * .14, .28), (.06 + pie[i], s * .16, .08), .055, 'hueso', 1 + i); esf(M, (.13 + pie[i], s * .16, .05 + max(0, abs(pie[i]) - .12)), (.16, .1, .07), 'vino', 3 + i)
    esf(M, (.03, 0, .32), (.25, .27, .17), 'roquete', 5); [esf(M, (.24, y, z), (.05, .05, .045), 'vRojo', 6) for y, z in ((-.13, .36), (.03, .28), (.15, .37))]  # calzoncillos con lunares
    esf(M, (0, 0, .58), (.17, .2, .2), 'negro', 7); palo(M, (.13, 0, .42), (.13, 0, .72), .045, 'hueso', 8)
    for i, z in enumerate((.5, .6, .7)): pon(ARO, M @ T(0, 0, z - .17) @ S(.58, .68, .68), 'hueso', 9 + i)
    pon(CAPA, M @ T(-.2, 0, .02) @ G(0, .12, 0) @ S(.72, capa, 1), 'vRojo' if not f2 else 'morado', 13); pon(RUEDO, M @ T(-.2, 0, .02) @ G(0, .12, 0) @ S(.72, capa, 1), 'roquete', 14)
    for i in range(7): a = (i - 3) * .62 + math.pi; esf(M, (math.cos(a) * .22 - .02, math.sin(a) * .3, .79), (.12, .12, .1), 'roquete', 15)
    brazo(M, m1, .25, .74, 'hueso', 'hueso', .055, 20); brazo(M, m2, -.25, .74, 'hueso', 'hueso', .055, 23)
    if conC: C_ = M @ T(*m1) @ G(cet[0], cet[1], 0); palo(C_, (0, 0, -.42), (0, 0, .34), .045, 'hueso', 30); [esf(C_, (0, y, -.45), .07, 'hueso', 30) for y in (-.05, .05)]; esf(C_, (0, 0, .42), .13, 'vVerde' if not f2 else 'alma', 31); [palo(C_, (0, y * .4, .3), (0, y, .46), .04, 'brillo', 32, CONO) for y in (-.16, .16)]
    if cabeza: craneo(M @ T(.05, 0, 1.14 + hz) @ G(cab[0], cab[1], 0), boca, ojos, cor, tilt, f2, f)
    else: palo(M, (0, 0, .76), (0, 0, .9), .05, 'hueso', 16)
def hueso(M, g=60): palo(M, (0, -.22, 0), (0, .22, 0), .06, 'hueso', g); [esf(M, (x, y, 0), .085, 'hueso', g) for x in (-.06, .06) for y in (-.25, .25)]
def zeta(M, f): [palo(M @ T(.2, .55 + .1 * i, 1.55 + .2 * i + .05 * (f % 3)) @ S(.7 + .3 * i), a, b, .035, 'fantasma', 56 + i) for i in range(2) for a, b in (((0, 0, .2), (0, .16, .2)), ((0, .16, .2), (0, 0, 0)), ((0, 0, 0), (0, .16, 0)))]
def c_rey():
    B = BASE; s0 = 0
    for f in range(6): a = ol(f, 6); rey(B @ T(0, 0, .03 * abs(a)) @ G(.05 * a, 0, 0), (.34, .42, .52 + .04 * a), (.2, -.42, .5 - .07 * a), (-.08 * a, .03), 0, 1 if f != 4 else .2, tilt=.12 * a, pie=(.12 * a, -.12 * a), cet=(.1 * a, .1), f=f); yield 'quieta', f
    for f in range(6):  # tira la corona y se tapa la pelada
        if f < 3: rey(B @ G(0, [-.08, -.16, .2][f], [.2, .5, -.4][f]), (.2, .44, .5), [(.1, -.4, 1.2), (-.2, -.5, 1.2), (.6, -.1, 1.0)][f], boca=[0, .4, 1][f], cor=0, cet=(0, -.2), f=f, pie=(.1 * f, -.1 * f)); (corona(B @ T(*[(.02, -.45, 1.5), (-.25, -.6, 1.4)][f]) @ G(.3, -.3, 0), F2) if f < 2 else None)
        else: k = f - 3; rey(B @ T(0, 0, -.02 * (k % 2)) @ G(.06 * (-1) ** k, 0, 0), (.24, .26, 1.5), (.24, -.26, 1.5), (0, .1), .5, 1.2, cor=0, conC=0, f=f, pie=(.08 * (-1) ** k, -.08 * (-1) ** k))
        yield 'corona', f
    for f in range(6):  # se saca huesos de la capa y los tira
        q = [(.1, -.35, .5), (-.15, -.5, 1.0), (.62, -.1, .86), (.5, .1, .6), (-.1, -.5, 1.0), (.62, -.1, .86)][f]; z = f in (1, 4); rey(B @ G(0, -.12 if z else .14 if f in (2, 5) else 0, .35 if z else -.3 if f in (2, 5) else 0), (.2, .44, .5), q, boca=.2 if z else .9, f=f, pie=(-.1, .12) if z else (.14, -.1)); hueso(B @ T(q[0], q[1], q[2] + .14) @ G(1.2, 0, 0)) if z else None; yield 'huesos', f
    for f in range(6):  # se agacha, salta de panza y aterriza sentado
        z = [-.06, .1, .3, .3, -.1, -.03][f]; k = [1.14, .92, .96, 1, 1.26, 1.06][f]; rey(B @ T(0, 0, z) @ S(k, k, 2 - k) @ G(0, [.1, -.15, -.1, .2, 0, 0][f], 0), [(.3, .4, .4), (.1, .5, 1.1), (0, .6, 1.2), (.1, .6, 1.1), (.4, .5, .4), (.34, .42, .5)][f], [(.3, -.4, .4), (.1, -.5, 1.1), (0, -.6, 1.2), (.1, -.6, 1.1), (.4, -.5, .4), (.3, -.42, .5)][f], boca=[0, .6, 1, 1, .8, .2][f], ojos=[.6, 1.2, 1.2, 1.2, 'x', 1][f], capa=[1, 1.1, 1.35, 1.4, 1.2, 1][f], tilt=[0, .1, .2, -.1, .45, .2][f], f=f, conC=f in (0, 5), pie=(0, 0) if f in (0, 4, 5) else (.2, -.14)); yield 'salto', f
    for f in range(6): u = [0, .3, .9, 1, .4, .1][f]; rey(B @ T(0, 0, .03 * u) @ G(0, -.1 * u, 0), (.36, .36, .5 + .62 * u), (.3 + .1 * u, -.46, .5 + .3 * u), (0, -.14 * u), .2 + .8 * u, 1, cet=(.12 * ol(f, 3), -.1), f=f); yield 'llama', f
    for f in range(6):  # se duerme parado
        a = ol(f, 6); rey(B @ S(1 + .02 * a, 1 + .02 * a, 1 - .025 * a), (.32, .34, .46), (.34, -.2, .5), (.24, .3 + .05 * a), .15 + .15 * max(0, a), .1, tilt=.5, cet=(.2, .25), f=f); zeta(B, f); yield 'duerme', f
    for f in range(6): a = ol(f, 6); rey(B @ G(.09 * a, .1, .5 * ol(f, 6, 1)), (.5, .3 + .2 * a, .8), (.5, -.3 + .2 * a, .74), cabeza=0, pie=(.16 * a, -.16 * a), conC=0, f=f); yield 'cuerpo', f
    for f in range(6): craneo(B @ T(0, 0, .46) @ G(0, 0, .25) @ G(.3 * ol(f, 6), .3 * ol(f, 6, 1.5), 0), [.2, 1, .2, 1, .2, 1][f], 1.2, 1, .2 * ol(f, 6), f=f); yield 'cabeza', f
    for f in range(6):
        if f < 2: rey(B @ T(-.08 * f, 0, 0) @ G(0, -.2 - .1 * f, 0), (.1, .5, .9), (.1, -.5, .9), (0, -.2), 1, 'x', tilt=.5, cet=(-.5, 0), f2=F2 and f < 1, hz=.1 * f, f=f)
        else:
            q = (f - 2) / 3; pon(CAPA, B @ S(1 + .15 * q, 1.1 + .15 * q, .75 - .5 * q), 'vRojo' if not F2 else 'morado', 13); pon(RUEDO, B @ S(1 + .15 * q, 1.1 + .15 * q, 1), 'roquete', 14)
            craneo(B @ T(.2, 0, .86 - .46 * q) @ G(.2 * f, .1, 0), .5 * (1 - q), 'x', 0, f2=False); corona(B @ T(.5, -.6 - .15 * q, .5 - .46 * q) @ G(.5 * (1 - q), 0, 0), False)
            for i in range(5): hueso(B @ T(.3 * math.cos(i * 1.3) + .2, .7 * sen(i * 1.9), max(.06, .7 - .5 * q - .1 * (i % 3))) @ G(0, 0, i * 1.1 + f * .5), 60 - i % 2)
        yield 'muere', f
def r_rey():
    n = dict(m1=(.34, .4, .55), m2=(.32, -.4, .5), capa=1.05)
    for f, a in enumerate((dict(boca=.2), dict(boca=.9, cab=(.04, -.05)), dict(boca=.5, ojos=.1, cab=(.1, -.1), tilt=.2, m2=(.3, -.3, .8)), dict(boca=1.1, ojos=1.3, cab=(-.05, -.12), hz=.08, tilt=.3), dict(boca=.3, ojos=1, f2=True, cab=(0, .08)), dict(boca=1.1, f2=True, cab=(.05, -.04), hz=.03))): rey(BASE, **{'f2': False, 'f': f, **n, **a}); yield 'cara', f
# ---------- el Cabo Torreón ----------
LAD = [(r, i) for r in range(6) for i in range(11)]; ARCO = placa([(-.24, 0), (.24, 0), (.24, .26), (.17, .38), (.06, .44), (-.06, .44), (-.17, .38), (-.24, .26)], 0, .08); MARCO = placa([(y * 1.32, z * 1.16) for y, z in ((-.24, 0), (.24, 0), (.24, .26), (.17, .38), (.06, .44), (-.06, .44), (-.17, .38), (-.24, .26))], 0, .06); TELA = placa([(0, 0), (.42, .06), (.32, .16), (.44, .28), (0, .32)], -.02, .02)
def soldadito(M, brazos=0, boca=0, f=0):
    esf(M, (0, 0, .12), (.15, .16, .16), 'vRojo', 50); esf(M, (.02, 0, .34), (.17, .18, .16), 'cutis', 51); esf(M, (-.01, 0, .43), (.21, .22, .15), 'acero', 52); palo(M, (-.02, 0, .56), (-.1, 0, .74), .06, 'vRojo', 53, CONO)
    for s in (-1, 1): esf(M, (.18, s * .07, .33), (.03, .035, .05), 'negro', 54); palo(M, (.02, s * .14, .18), (.1, s * (.26 + .03 * brazos), .2 + .26 * brazos), .045, 'vRojo', 55); esf(M, (.1, s * (.26 + .03 * brazos), .22 + .26 * brazos), .055, 'cutis', 56)
    if boca: esf(M, (.185, 0, .25), (.02, .05, .04 * boca), 'negro', 54)
def torre(M, boca=0, ojos=1, ceja=0, pie=(0, 0), alto=1, m1=(.3, .66, .44), m2=(.3, -.66, .44), canon=0, humo=0, ban=0, f2=F2, f=0, sold=0, mira=0):
    for i, s in enumerate((-1, 1)): palo(M, (0, s * .24, .3), (pie[i] * .6, s * .26, .1), .13, 'plomo', 1); esf(M, (.08 + pie[i], s * .26, .08 + max(0, abs(pie[i]) - .1)), (.24, .17, .11), 'madera', 2 + i)
    K = M @ T(0, 0, .24) @ S(1, 1, alto); pon(CIL, K @ T(0, 0, .52) @ S(.46, .46, 1.04), 'plomo', 4)
    for r, i in LAD:
        a = (i + .5 * (r % 2)) * TAU / 11
        if f2 and r >= 4 and i in (1, 2, 3): continue
        w = .5 + (.05 if r == 0 else 0); pon(CUBO, K @ G(0, 0, a) @ T(w - .06, 0, .09 + r * .172) @ S(.13, .265, .15), ['piedra', 'losa', 'piedra', 'talla'][(r * 5 + i * 3) % 4], 5 + (r * 3 + i) % 9)
    pon(CIL, K @ T(0, 0, 1.08) @ S(.6, .6, .1), 'losa', 15)
    for i in range(9):
        if f2 and i in (1, 2): continue
        a = i * TAU / 9; pon(CUBO, K @ G(0, 0, a) @ T(.54, 0, 1.22) @ S(.14, .22, .2), 'piedra', 16 + i % 2)
    pon(CIL, K @ T(0, 0, 1.0) @ S(.545, .545, .06), 'brillo', 40)
    for s in (-1, 1):
        if f2 and s > 0: continue
        t = K @ T(-.06, s * .5, .92); pon(CONO, t @ T(0, 0, -.02) @ G(math.pi, 0, 0) @ S(.19, .19, .22), 'losa', 41 + s); pon(CIL, t @ T(0, 0, .24) @ S(.19, .19, .34), 'piedra', 41 + s); esf(t, (.17, 0, .26), (.05, .05, .08), 'brillo', 43)
        pon(CONO, t @ T(0, 0, .64) @ S(.27, .27, .5), 'vAzul', 44 + s); esf(t, (0, 0, .91), .055, 'brillo', 46)
    for s in (-1, 1):  # paños con los galones de cabo
        P = K @ G(0, 0, s * 1.12); pon(CUBO, P @ T(.535, 0, .52) @ S(.05, .34, .6), 'vRojo', 47 + s)
        for z in (.4, .58): palo(P, (.57, -.13, z + .1), (.57, 0, z), .034, 'brillo', 49); palo(P, (.57, .13, z + .1), (.57, 0, z), .034, 'brillo', 49)
    F_ = K @ T(.5, 0, .02) @ G(0, -.02, 0); pon(MARCO, F_, 'madera', 18); pon(ARCO, F_ @ T(.03, 0, 0), 'negro', 19)  # portón: la boca
    h = .4 * (1 - boca); [palo(F_, (.14, y, .42 - .08 * abs(y) * 5 * .5), (.14, y, .4 - h), .026, 'acero', 20) for y in (-.16, -.055, .055, .16)]; [palo(F_, (.14, y, .4 - h), (.14, y, .34 - h), .035, 'acero', 20, CONO) for y in (-.16, -.055, .055, .16)]
    if boca < .5: palo(F_, (.15, -.2, .2), (.15, .2, .2), .024, 'acero', 21)
    if boca > .5: esf(F_, (.12, 0, .05), (.1, .17, .05), 'vRojo', 21)
    for s in (-1, 1):
        o = ojos if not isinstance(ojos, tuple) else ojos[s > 0]; E = K @ G(0, 0, s * .46) @ T(.5, 0, .79)
        esf(E, (.03, 0, 0), (.06, .17, .18), 'negro', 22)
        if o == 'x': palo(E, (.12, -.08, .08), (.12, .08, -.08), .025, 'brillo', 23); palo(E, (.12, -.08, -.08), (.12, .08, .08), .025, 'brillo', 23)
        elif o < .25: palo(E, (.1, -.1, 0), (.1, .1, 0), .03, 'brillo', 23)
        else: esf(E, (.075, 0, 0), (.05, .14, .155 * o), 'vClaro' if not f2 else 'brillo', 23); esf(E, (.125, -s * .03 + mira, -.02), (.03, .05, .08 * o), 'negro', 24)
        palo(E, (.14, -s * .18, .12 - ceja), (.12, s * .18, .2 + ceja), .055, 'madera', 25)
    N = K @ T(.5, 0, .53) @ S(1, .86, .86); palo(N, (0, 0, 0), (.36 + canon, 0, .05), .13, 'bronce', 26); palo(N, (.02, 0, 0), (.08, 0, .01), .17, 'brillo', 26); palo(N, (.28 + canon, 0, .04), (.4 + canon, 0, .055), .17, 'brillo', 27); palo(N, (.39 + canon, 0, .055), (.41 + canon, 0, .056), .11, 'negro', 28)
    if humo: [esf(N, (.55 + .1 * i, .1 * sen(i * 2), .1 + .08 * i), .12 + .03 * i * humo, ['vAmbar', 'roquete', 'fantasma'][i], 29) for i in range(3)]
    for h, s, g in ((m1, 1, 30), (m2, -1, 33)): a = Vector((0, s * .5, .74 * alto + .1)); palo(M, a, Vector(h), .08, 'plomo', g); esf(M, tuple(h), (.2, .18, .18), 'vRojo', g + 1); q = a + (Vector(h) - a) * .74; esf(M, tuple(q), (.15, .15, .13), 'brillo', g + 2)
    if not f2 and not sold: P_ = K @ T(-.1, 0, 1.1); palo(P_, (0, 0, 0), (0, 0, .62), .035, 'madera', 36); pon(TELA, P_ @ T(0, 0, .3) @ G(0, 0, .25 * ban + 2.6), 'vRojo', 37)
    else: soldadito(K @ T(.12, -.16, 1.02), sold, .6 + .4 * (f % 2), f); palo(K, (.4, .3, .95), (.5, .1, .5), .02, 'negro', 38); palo(K, (.5, .1, .5), (.46, .24, .3), .018, 'negro', 38)
def c_torre():
    B = BASE
    for f in range(6): a = ol(f, 6); torre(B @ G(.04 * a, 0, 0), alto=1 + .025 * ol(f, 6, 1), pie=(.14 * a, -.14 * a), m1=(.3 + .1 * a, .66, .44), m2=(.3 - .1 * a, -.66, .44), ojos=.1 if f == 4 else 1, ban=a, f=f, sold=.3 * F2); yield 'quieta', f
    for f in range(6): k = f % 3; torre(B @ T([-.03, -.14, .04][k], 0, 0) @ G(0, [-.06, -.2, .05][k], 0), canon=[-.12, .1, 0][k], humo=k == 1, ojos=[.6, 1.3, 1][k], ceja=.04, m1=(.1, .7, .7), m2=(.1, -.7, .7), alto=[.95, 1.05, 1][k], f=f, sold=1 * F2, ban=k - 1); yield 'canon', f
    for f in range(6):  # abre el portón: 0-3 aspira, 4 y 5 escupe
        b = [.4, 1, 1, 1, .9, .5][f]; q = [0, .04, -.03, .04, -.1, 0][f]; torre(B @ G(0, .05 if f < 4 else -.14, 0), boca=b, ojos=[1, 1.2, 1.2, 1.2, .1, .6][f], ceja=.05, alto=1.06 + q if f < 4 else .92, m1=(.2, .74, .8 + q), m2=(.2, -.74, .8 - q), f=f, sold=.8 * F2, ban=q * 8)
        if 0 < f < 4: [palo(B @ T(.95 + .22 * ((i * .37 + f * .3) % 1), 0, .5), (0, .5 * sen(i * 2.1), .3 * math.cos(i * 2.1)), (-.2, .36 * sen(i * 2.1), .22 * math.cos(i * 2.1)), .018, 'vClaro', 60) for i in range(7)]
        yield 'aspira', f
    for f in range(6): z = [-.02, .12, .34, .3, 0, 0][f]; torre(B @ T(0, 0, z), alto=[.86, 1.08, 1.05, 1, .8, .95][f], pie=(0, 0) if f in (0, 4, 5) else (.18, -.16), m1=(.2, .74, [.4, .8, 1.1, 1.1, .4, .44][f]), m2=(.2, -.74, [.4, .8, 1.1, 1.1, .4, .44][f]), ceja=.05, ojos=[.6, 1.2, 1.2, 1.2, .1, 1][f], f=f, sold=F2 * [.2, .6, 1, 1, .1, .3][f], ban=z * 3); yield 'marcha', f
    for f in range(6): u = [.2, .8, 1, 1, .7, .2][f]; torre(B @ G(0, -.06 * u, 0), boca=.6 * u, m2=(.3, -.66, .5 + .75 * u), m1=(.2, .66, .5), ojos=1, ceja=.03, alto=1 + .04 * u, f=f, sold=F2 * u, ban=u); yield 'flechas', f
    for f in range(6): torre(B @ G(.06 * ol(f, 6), .06 * ol(f, 6, 1.6), f * TAU / 6), canon=.06 * (f % 2), humo=0, ojos=1.2, ceja=.05, m1=(0, .84, .84), m2=(0, -.84, .84), f=f, sold=F2 * 1, boca=.3); yield 'giro', f
    for f in range(6): a = ol(f, 6); torre(B @ G(.12 * a, .06 * ol(f, 6, 1.5), 0), alto=.9, ojos='x', boca=.5, m1=(.34, .6, .3), m2=(.34, -.6, .3), f=f, sold=F2 * .1, ban=a, ceja=-.05); yield 'mareo', f
    for f in range(6): u = [.3, 1, 1.05, -.1, 0, .3][f]; torre(B @ T(0, 0, .1 * max(0, u - .5)) @ G(0, -.14 * u + (.2 if f in (3, 4) else 0), 0), alto=[1, 1.1, 1.12, .8, .84, .96][f], boca=[.2, .6, 1, 1, .7, .3][f], ceja=.05, m1=[(.3, .7, .7), (.05, .6, 1.5), (0, .5, 1.62), (.62, .5, .16), (.62, .5, .16), (.4, .62, .36)][f], m2=[(.3, -.7, .7), (.05, -.6, 1.5), (0, -.5, 1.62), (.62, -.5, .16), (.62, -.5, .16), (.4, -.62, .36)][f], ojos=[1, 1.2, 1.3, .1, .8, 1][f], f=f, sold=F2 * 1, ban=u); yield 'muralla', f
    for f in range(6):
        if f < 2: torre(B @ G(.1 * (-1) ** f, -.1, 0), ojos='x', boca=1, m1=(.1, .8, 1), m2=(.1, -.8, 1), alto=1.05, f=f, sold=1 if F2 else 0)
        else:
            q = (f - 2) / 3; R2 = random.Random(5)
            for i in range(26): a = R2.uniform(0, TAU); r = R2.uniform(.1, .5 + .35 * q); pon(CUBO, B @ T(math.cos(a) * r, sen(a) * r, max(.08, (R2.uniform(.1, 1.1)) * (1 - q) + .34 * (1 - r))) @ G(a, r * 3 + q, a) @ S(.2, .27, .17), ['piedra', 'losa', 'talla'][i % 3], 5 + i % 9)
            soldadito(B @ T(.1, 0, 1.0 - .68 * q + .3 * sen(q * math.pi)), 1, 1, f)
            palo(B, (.5, .3, .1), (.8, .5, .12), .13, 'plomo', 26)
            if f > 3: palo(B @ T(.2, -.36, .5), (0, 0, 0), (0, 0, .62), .03, 'madera', 36); pon(TELA, B @ T(.2, -.36, .82) @ G(0, 0, -1.5), 'roquete', 37)  # se rinde
        yield 'muere', f
def r_torre():
    n = dict(m1=(.3, .7, .7), m2=(.3, -.7, .7), ceja=.03)
    for f, a in enumerate((dict(boca=.35), dict(boca=1, ojos=1.1), dict(boca=.7, ojos=.1, m2=(.3, -.6, 1.2)), dict(boca=1, ojos=1.35, ceja=-.06), dict(f2=True, sold=1, boca=.3, ojos=.8), dict(f2=True, sold=.5, boca=1, ojos=1.2, ceja=.06))): torre(BASE, **{'f2': False, 'f': f, **n, **a}); yield 'cara', f
# ---------- el Chef Tizón ----------
DEL = torno([(.41, .2), (.45, .3), (.45, .5), (.36, .68), (.3, .7)], 24); GORRO = torno([(.27, 0), (.29, .02), (.27, .26), (.001, .28)]); SART = torno([(.001, 0), (.22, 0), (.27, .08), (.25, .08), (.2, .03), (.001, .03)])
def cucharon(M, sal=1): palo(M, (0, 0, -.2), (0, 0, .62), .035, 'acero', 60); esf(M, (.06, 0, .7), (.15, .14, .11), 'acero', 61); esf(M, (.08, 0, .76), (.11, .11, .07), 'brasa', 62) if sal else None
def sarten(M, alb=0): palo(M, (0, 0, -.12), (0, 0, .3), .04, 'madera', 60); K = M @ T(0, 0, .52) @ G(0, 1.35, 0); pon(SART, K @ S(1.15), 'plomo', 61); albondiga(M @ T(.16, 0, .55)) if alb else None
def albondiga(M, e=1, f=0): esf(M, (0, 0, 0), .24 * e, 'carne', 62); [esf(M, (.17 * e * math.cos(i * 1.7 + f), .17 * e * sen(i * 1.7 + f), .12 * e * sen(i * 2.6)), .1 * e, 'brasa' if i % 2 else 'carne', 63) for i in range(6)]
def aji(M): palo(M, (0, 0, .1), (.05, 0, -.1), .07, 'vRojo', 62); palo(M, (.05, 0, -.1), (.16, 0, -.24), .07, 'vRojo', 62, CONO); palo(M, (0, 0, .1), (-.03, 0, .2), .03, 'vVerde', 63)
def chef(M, m1=(.42, .46, .56), m2=(.4, -.46, .52), cab=(0, 0), boca=0, ojos=1, pie=(0, 0), cola=0, gor=(0, 0), pan=1, luz=0, cu=(0, .1), sa=(0, .1), conC=1, conS=1, alb=0, f2=F2, f=0, nariz=0, nudo=0):
    p = 'vRojo' if not f2 else 'brasa'
    for i, s in enumerate((-1, 1)): palo(M, (0, s * .2, .26), (.02 + pie[i], s * .2, .08), .1, p, 1 + i); esf(M, (.08 + pie[i], s * .2, .06 + max(0, abs(pie[i]) - .12)), (.17, .11, .08), 'negro', 3 + i)
    esf(M, (0, 0, .46), (.42 * pan, .44 * pan, .33), p, 5); pon(DEL, M @ T(.03, 0, 0) @ S(pan, .98 * pan, 1), 'roquete', 6); esf(M, (0, 0, .7), (.3, .32, .16), 'roquete', 6)
    pon(ARO, M @ T(0, 0, .06) @ S(1.27 * pan, 1.27 * pan, 1.15), 'negro', 7); [esf(M, (.43 * pan, y, z), (.03, r, r), 'brasa' if i else 'vino', 8) for i, (y, z, r) in enumerate(((-.14, .5, .06), (.13, .4, .05), (.02, .58, .035)))]
    [esf(M, (.22, s * .12, .76), (.1, .12, .06), 'vVerde' if not f2 else 'negro', 9) for s in (-1, 1)]  # pañuelo
    brazo(M, m1, .36, .68, 'roquete', p, .1, 20, .12); brazo(M, m2, -.36, .68, 'roquete', p, .1, 23, .12)
    q = Vector((-.34, 0, .3))
    for i in range(5): n = q + Vector((-.13, .1 * sen(cola + i), .02 + .06 * i)); palo(M, q, n, .045, p, 10); q = n
    palo(M, q, q + Vector((-.02, 0, .2)), .1, p, 11, CONO)
    H_ = M @ T(.06, 0, 1.06) @ G(cab[0], cab[1], 0); esf(H_, (0, 0, 0), (.36, .38, .33), p, 40); esf(H_, (.1, 0, -.12), (.3, .34, .2), p, 40)
    for s in (-1, 1):
        o = ojos if not isinstance(ojos, tuple) else ojos[s > 0]; e = Vector((.0, s * .33, .16)); d = e + Vector((.05, s * .2, .06)); palo(H_, e, d, .08, 'hueso', 41); palo(H_, d, d + Vector((.03, s * .02, .24)), .075, 'hueso', 41, CONO)  # cuernos
        if o == 'x': K = H_ @ T(.36, s * .15, .07); palo(K, (0, -.07, .06), (0, .07, -.06), .024, 'negro', 43); palo(K, (0, -.07, -.06), (0, .07, .06), .024, 'negro', 43)
        elif o == 'n': K = H_ @ T(.36, s * .15, .06); palo(K, (0, -.08, -.03), (0, 0, .04), .024, 'negro', 43); palo(K, (0, 0, .04), (0, .08, -.03), .024, 'negro', 43)
        else: esf(H_, (.29, s * .15, .07), (.09, .1, .12 * o), 'vClaro' if not f2 else 'brillo', 42); esf(H_, (.375, s * .14, .06), (.03, .045, .06 * o), 'negro', 43)
        palo(H_, (.38, s * .05, .18 - (.05 if f2 else .02)), (.3, s * .28, .25 + (.04 if f2 else 0)), .045, 'negro', 44, CONO)
        palo(H_, (.42, s * .02, -.1), (.4, s * .22, -.13), .075, 'negro', 45, CONO); palo(H_, (.4, s * .19, -.13), (.34, s * .36, .02), .05, 'negro', 45, CONO); esf(H_, (.35, s * .33, .02), .045, 'negro', 45)
    esf(H_, (.4 + nariz * .06, 0, -.03), (.11 + nariz * .05, .1 + nariz * .05, .09 + nariz * .05), 'vino' if not f2 else 'vRojo', 46)
    if boca: esf(H_, (.34, 0, -.23 - .03 * boca), (.07, .13, .08 * boca), 'negro', 47); [palo(H_, (.4, y, -.17), (.41, y, -.23), .025, 'vClaro', 48, CONO) for y in (-.07, .07)]; esf(H_, (.36, 0, -.27 - .05 * boca), (.05, .08, .03 * boca), 'vRojo' if not f2 else 'vAmbar', 48)
    W_ = H_ @ T(-.04, 0, .24) @ G(gor[0], -.1 + gor[1], 0); pon(GORRO, W_, 'roquete', 50)
    for i in range(5): a = i * TAU / 5; esf(W_, (.16 * math.cos(a), .18 * sen(a), .36), (.19, .19, .17), 'roquete', 51)
    esf(W_, (0, 0, .46), (.2, .2, .16), 'roquete', 51)
    if f2: fuego(W_ @ T(0, 0, .5), .3, f, 53)
    if conC: cucharon(M @ T(*m1) @ G(cu[0], cu[1], 0), 1)
    if conS: sarten(M @ T(*m2) @ G(sa[0], sa[1], 0), alb)
def c_chef():
    B = BASE
    for f in range(6): a = ol(f, 6); chef(B @ T(0, 0, .03 * abs(a)) @ G(.05 * a, 0, 0) @ S(1, 1, 1 + .015 * a), (.42, .46, .56 + .04 * a), (.4, -.46, .52 - .04 * a), (-.07 * a, 0), ojos=.2 if f == 4 else 1, pie=(.12 * a, -.12 * a), cola=f, gor=(.12 * ol(f, 6, 1), 0), cu=(.08 * a, .1), sa=(1.05 - .08 * a, -.25), f=f); yield 'quieta', f
    for f in range(6): k = f % 3; chef(B @ G(0, [-.05, -.16, .16][k], [.1, .5, -.4][k]), [(.2, .5, .8), (-.2, .56, 1.0), (.66, .1, .8)][k], (.2, -.5, .5), (0, -.05), [0, .3, 1][k], pie=(.1 * (k - 1), -.1 * (k - 1)), cola=f, cu=[(0, -.3), (0, -.9), (0, 1.3)][k], sa=(1.05, -.25), gor=(0, [.1, .2, -.2][k]), f=f); yield 'salpica', f
    for f in range(6): k = f % 3; chef(B @ G(0, [0, -.12, .16][k], [0, -.4, .3][k]), (.2, .5, .5), [(.4, -.46, .5), (0, -.6, .7), (.62, -.14, .72)][k], (0, 0), [0, .3, 1.1][k], cola=f, sa=[(0, .5), (0, -.6), (0, .9)][k], alb=k < 2, gor=(.1 * k, 0), f=f, pie=(-.1 * k, .1 * k)); yield 'albondiga', f
    for f in range(6):  # estornuda: toma aire (0-2), achís (3), queda con la nariz roja
        q = [.3, .7, 1.1, 0, .2, .1][f]; c = [-.1, -.25, -.42, .42, .25, .05][f]; chef(B @ T(-.12 if f == 3 else 0, 0, 0) @ G(0, c * .5, 0), (.2, .5, .7), (.2, -.5, .7), (0, c), [.3, .6, 1, 1.4, .5, 0][f], ['n', 'n', 'n', 'n', .3, 1][f], pan=1 + .1 * q, nariz=q + .5, gor=(0, c), conC=f != 3, conS=f != 3, sa=(1.05, -.25), cola=f, f=f)
        if f == 3: [palo(B @ T(.56, 0, .95), (.05, .1 * i, -.02 * abs(i)), (.5, .26 * i, -.1 + .04 * abs(i)), .06, ['vAmbar', 'brasa'][i % 2], 63, CONO) for i in range(-2, 3)]
        yield 'estornuda', f
    for f in range(6):  # sartenazo
        k = [0, 1, 2, 3, 3, 4][f]; chef(B @ T([0, -.06, .06, .12, .12, 0][f], 0, [0, .1, .14, 0, 0, 0][f]) @ G(0, [0, -.14, .1, .24, .22, 0][f], 0), (.1, .54, [.5, .8, .9, .7, .6, .5][f]), [(.3, -.4, .8), (0, -.3, 1.3), (.4, -.2, 1.3), (.66, -.1, .5), (.66, -.1, .46), (.4, -.46, .52)][f], (0, -.05), [0, .5, 1, 1.2, .6, 0][f], pie=(.12, -.12) if 0 < f < 5 else (0, 0), sa=[(0, -.2), (0, -.8), (0, .3), (0, 1.7), (0, 1.7), (0, .4)][f], cola=f, f=f); yield 'sarten', f
    for f in range(6): a = [1, 0, -1, 1, 0, -1][f]; chef(B @ T(0, 0, .08 * (f % 3 == 1)) @ G(.08 * a, .2, 0), (.1, .56, .95 + .1 * a), (.1, -.56, .95 - .1 * a), (.08 * a, -.2), 1.3, 1.35, pie=(.24 * a, -.24 * a), cola=f * 2, conC=0, conS=0, gor=(.2 * a, -.3), f=f, f2=True); [palo(B @ T(.5, 0, .86), (0, .07 * i, 0), (.42 + .1 * (f % 2), .16 * i, .03 * a), .07, ['vAmbar', 'brasa'][i % 2], 63, CONO) for i in range(-1, 2)]; yield 'chile', f
    for f in range(6):  # se come el ají (0-2) y le sube el fuego
        if f < 3: h = (.46, -.12, [.62, .8, .86][f]); chef(B, (.2, .5, .5), h, (0, [.05, -.1, 0][f]), [.6, 1.2, 0][f], [1, 1, 'n'][f], conS=0, cola=f, f2=False, f=f); aji(B @ T(h[0] + .04, h[1], h[2] + .12) @ G(0, .8, 0)) if f < 2 else None
        else: chef(B @ T(.03 * (-1) ** f, 0, .02 * f - .05) @ S(1.04, 1.04, 1), (.1, .6, 1.0), (.1, -.6, 1.0), (.05 * (-1) ** f, -.3), 1.5, 1.4, conC=0, conS=0, nariz=1, cola=f * 2, f2=f > 3, f=f)
        yield 'come', f
    for f in range(6): a = ol(f, 6); chef(B @ T(0, 0, -.06) @ S(1.05, 1.05, .93 + .03 * a), (.34, .4, .3), (.34, -.4, .3), (0, .22), .8 + .3 * a, .3 if f % 3 else 'n', gor=(.25, .1), conC=0, conS=0, cola=0, f2=False, nariz=.6, f=f); [esf(B, (.5 + .1 * i, .1 * a, .8 + .16 * i + .04 * f), .07 + .02 * i, 'fantasma', 62) for i in range(2)]; yield 'mareo', f
    for f in range(6):
        if f < 2: chef(B @ T(-.1, 0, 0) @ G(0, -.25 - .1 * f, 0), (0, .6, .9), (0, -.6, .9), (0, -.2), 1.3, 'x', conC=0, conS=0, gor=(.3, -.4), f=f)
        else:  # cae sentado y el gorro le tapa la cara
            q = (f - 2) / 3; chef(B @ T(-.1, 0, -.18) @ G(0, -.08 + .12 * q, 0) @ S(1.08, 1.08, .92), (.36, .5, .3), (.36, -.5, .3), (.12, .15 + .2 * q), .5 * (1 - q), 'x', pie=(.24, .22), conC=0, conS=0, f2=False, gor=(.1, .3 + .5 * q), cola=1, f=f); sarten(B @ T(.4, -.86, .3) @ G(1.5, 0, 0)); cucharon(B @ T(.3, .8, .1) @ G(-1.4, .2, 0), 0)
        yield 'muere', f
def r_chef():
    n = dict(m1=(.42, .5, .7), m2=(.4, -.5, .62), conS=0)
    for f, a in enumerate((dict(boca=.4), dict(boca=1.1, cab=(.04, -.05)), dict(boca=.8, ojos='n', cab=(.08, -.08), m1=(.5, .3, .8)), dict(boca=1.2, ojos=1.35, cab=(-.04, -.12), gor=(.2, -.2), conC=0), dict(f2=True, boca=.6, conC=0), dict(f2=True, boca=1.5, ojos=1.2, conC=0, m1=(.3, .56, .95), m2=(.3, -.56, .95), cab=(.03, -.05)))): chef(BASE, **{'f2': False, 'f': f, **n, **a}); yield 'cara', f
# ---------- lo que tiran ----------
def cosas():
    if QUE == 'rey':
        for f in range(4): corona(T(0, 0, .5) @ G(.5, .3 * ol(f, 4), 0) @ G(0, 0, f * TAU / 28) @ S(1.05), False); yield 'x-corona', f
        hueso(T(0, 0, .5) @ G(0, 1.2, math.pi / 2) @ S(.9)); yield 'x-hueso', 0
    elif QUE == 'torre':
        esf(T(0, 0, .5), (0, 0, 0), .28, 'plomo', 1); esf(T(0, 0, .5), (-.08, -.2, .14), .06, 'acero', 2); yield 'x-canon', 0
        pon(CUBO, T(0, 0, .5) @ G(.3, .2, .5) @ S(.38, .3, .24), 'losa', 1); yield 'x-ladrillo', 0
    else:
        for f in range(4): albondiga(T(0, 0, .5) @ G(f * .8, 0, 0), 1.15, f * .4); yield 'x-albondiga', f
        for f in range(2): esf(T(0, 0, .5), (0, 0, 0), .17, 'brasa', 1); palo(T(0, 0, .5), (0, 0, .06), (.05 * (-1) ** f, 0, .36), .14, 'brasa', 1, CONO); esf(T(0, 0, .5), (0, -.1, -.02), .09, 'vAmbar', 2); yield 'x-salsa', f
def todo():
    yield from globals()[('r_' if RET else 'c_') + QUE]()
    if FASE == '1': yield from cosas()
for n, f in todo():
    if os.environ.get('SOLO') and f'{n}{f}' not in os.environ['SOLO'].split(',') and n not in os.environ['SOLO'].split(','):
        for o, *_ in obs: bpy.data.objects.remove(o)
        obs.clear(); continue
    cuadro(f'{n}{f}')
