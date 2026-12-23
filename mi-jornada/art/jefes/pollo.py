# El Pollo de Hule (jefe semanal del Nido), sus polluelos calavera y lo que deja al saltar. Personajes propios, en Blender.
# Usa las piezas, la cámara y la luz de ../enemigos/enemigos.py. Uso: python3 pollo.py <pollo1|pollo2|cosas> lado <carpeta>   (1: normal, 2: furia). SOLO=salto,grito2_3 dibuja solo eso.
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); QUE = sys.argv[1]; F2 = QUE == 'pollo2'; t = open(ME + '/../enemigos/enemigos.py').read(); t = t[:t.index('# ---------- vitral roto')]
l = t.split('\n'); l[4] = "cab = src[:src.index('# ---------- el topo')].replace('56, 44, (28, 35), 15.5', '144, 144, (72, 122), 32'); i = cab.index('MATS = ['); j = cab.index('\\n', i)"
t = '\n'.join(l).replace("'iris']", "'iris', 'goma', 'goma2', 'pata', 'rubor', 'caca', 'oro', 'cresta']", 1)
os.environ['CRIATURAS'] = ME + '/../criaturas'; exec(t)
DIRS = [-math.pi / 2, -math.pi / 4 - .1, -.2, math.pi / 4, math.pi / 2]  # abajo, abajo-derecha, derecha, arriba-derecha, arriba (las otras tres se espejan)
GOMA = 'goma2' if F2 else 'goma'; TAPA = 'vRojo'
def flotador(M, r=.5, g=20):  # el flotador a rayas
    n = 16; q = [(math.cos(i * TAU / n) * r, math.sin(i * TAU / n) * r, 0) for i in range(n)]
    for i in range(n): m = 'vRojo' if i // 2 % 2 else 'roquete'; palo(M, q[i], q[(i + 1) % n], .135, m, g + i // 2 % 2); esf(M, q[(i + 1) % n if i % 2 == 0 else i], .135, m, g + i // 2 % 2)
def ala(M, s, h, g):
    a, h = Vector((-.02, s * .36, 1.0)), Vector(h); palo(M, a, h, .1, GOMA, g); esf(M, tuple(a), .13, GOMA, g); d = (h - a).normalized(); esf(M, tuple(h), .15, GOMA, g + 1)
    for k in (-1, 0, 1): e = h + d * .14 + Vector((k * .09, 0, .05 - abs(k) * .05)); palo(M, h, e, .062, GOMA, g + 1); esf(M, tuple(e), .064, GOMA, g + 1)
def pata(M, s, dx, dz, g):
    f = Vector((.03 + dx, s * .2, .05 + dz)); palo(M, (0, s * .17, .5), f, .062, 'pata', g)
    for y in (-.5, 0, .5): palo(M, f, f + Vector((.24 * math.cos(y), .24 * math.sin(y) + s * .02, -.01)), .058, 'pata', g + 1); esf(M, tuple(f + Vector((.24 * math.cos(y), .24 * math.sin(y) + s * .02, -.01))), .062, 'pata', g + 1)
def cabeza(H_, boca, ojos, cre=0):
    esf(H_, (0, 0, .06), (.29, .3, .31), GOMA, 40)
    for i, (x, z, r) in enumerate(((.17, .36, .1), (.03, .45, .135), (-.13, .42, .12), (-.24, .3, .09))): esf(H_, (x - cre * (z - .3), 0, z), (r, r * .62, r * 1.15), 'cresta', 41)  # cresta
    J = H_ @ T(.2, 0, -.03); palo(J @ S(1, 1.35, 1), (0, 0, .03 + .05 * boca), (.36, 0, .02 + .17 * boca), .135, 'pata', 42, CONO)  # pico
    K = J @ G(0, .75 * boca, 0); palo(K @ S(1, 1.35, 1), (0, 0, -.05), (.28, 0, -.06), .115, 'pata', 43, CONO)
    if boca > .3: esf(J, (.05, 0, -.03 - .04 * boca), (.14, .15, .06 + .08 * boca), 'vino', 44); esf(K, (.13, 0, .03), (.12, .085, .05), 'rubor', 45)
    for s in (-1, 1): esf(K, (-.02, s * .07, -.17), (.06, .06, .12), 'cresta', 46)  # barbas
    for s in (-1, 1):
        if ojos == 'x': E_ = H_ @ T(.27, s * .16, .14); [palo(E_, (0, -.08, -.08 * k), (0, .08, .08 * k), .026, 'negro', 48) for k in (-1, 1)]; continue
        if ojos < .3: palo(H_, (.27, s * .15 - .09, .13), (.24, s * .15 + .09, .13), .028, 'negro', 48); continue
        esf(H_, (.17, s * .165, .15), (.13, .145, .155 * ojos), 'vClaro', 47); esf(H_, (.285, s * .185, .15 + .02 * s), .055, 'negro', 49)  # bizco: una pupila más alta que la otra
        if F2: palo(H_, (.31, s * .03, .2), (.22, s * .31, .36), .05, 'vRojo', 50)
def pollo(M, inf=1, sq=1, cab=(.16, 0), alto=1, tilt=(0, 0), boca=.25, ojos=1, a1=(.12, .66, .72), a2=(.12, -.66, .72), pie=(0, 0), sube=(0, 0), gir=0, flo=0, cre=0, f=0):
    B = M @ S(1 / sq ** .5, 1 / sq ** .5, sq)
    for i, s in enumerate((-1, 1)): pata(M, s, pie[i], sube[i], 1 + i * 2)
    esf(B, (-.02, 0, .8), (.44 * inf, .44 * inf, .45 * inf), GOMA, 6); esf(B, (.03, 0, 1.07), (.27 * inf, .28 * inf, .25), GOMA, 6)
    for k in (-1, 0, 1): palo(B, (-.3, k * .07, .88), (-.62 + .06 * abs(k), k * .2, 1.12 + .08 * (k == 0)), .1, GOMA, 7, CONO); esf(B, (-.6 + .06 * abs(k), k * .19, 1.1 + .08 * (k == 0)), .06, GOMA, 7)  # cola
    P_ = B @ T(-.02, 0, .8) @ G(0, 0, .5) @ T(.425 * inf, 0, .16) @ G(0, -.35, 0); esf(P_, (0, 0, 0), (.035, .13, .12), 'vAzul', 10); [palo(P_, (.03, y, z), (.03, y * 1.45, z * 1.45), .018, 'roquete', 11) for y, z in ((.1, .08), (-.1, .08), (.1, -.08), (-.1, -.08))]  # parche
    V = B @ T(-.38 * inf, .16, .74); palo(V, (0, 0, 0), (-.12, .03, 0), .06, 'vAzul', 12); esf(V, (-.13, .03, 0), .075, 'vAmbar', 12)  # válvula
    flotador(B @ T(-.02, 0, .62 + flo) @ G(.04 * sen(f), .06, gir), .46 * inf + .06)
    ala(B, 1, a1, 30); ala(B, -1, a2, 33)
    n0, n3 = Vector((.05, 0, 1.18)), Vector((cab[0], cab[1], 1.18 + .5 * alto)); n1 = n0 + Vector((-.04, 0, .2 * alto)); n2 = n3 - Vector((.06 - tilt[1] * .2, 0, .18)); ant = None
    for i in range(8): u = i / 7; p = n0 * (1 - u) ** 3 + n1 * 3 * u * (1 - u) ** 2 + n2 * 3 * u * u * (1 - u) + n3 * u ** 3; esf(B, tuple(p), .155 - .02 * sen(u * math.pi), GOMA, 38); ant and palo(B, ant, p, .14, GOMA, 38); ant = p
    cabeza(B @ T(*n3) @ T(0, 0, .16) @ G(tilt[0], tilt[1], 0) @ S(1.14), boca, ojos, cre)
def vapor(M, f):  # en furia pierde aire por el parche
    for i in range(2): u = ((f + i * 3) % 6) / 6; esf(M, (.42 + .3 * u, .34 + .12 * u, 1.0 + .5 * u), .05 + .07 * u, 'fantasma', 56 + i)
def c_pollo():
    for d, y in enumerate(DIRS):
        B = G(0, 0, y); v = (lambda f: vapor(B, f)) if F2 else (lambda f: None); al = .25 if F2 else 0
        for f in range(6): a, b = ol(f, 6), ol(f, 6, 1.2); pollo(B, 1 + .02 * a, 1 + .02 * a, (.16 + .02 * b, .05 * b), 1 + .05 * b, (.12 * b, 0), .25 + al, .2 if f == 4 else 1, (.12, .66, .74 + .04 * a + al), (.12, -.66, .74 + .04 * a + al), f=f); v(f); yield f'quieta{d}', f
        for f in range(6): a = ol(f, 6); w = abs(a); pollo(B @ T(0, 0, .04 * w) @ G(.09 * a, .04, 0), 1, 1 + .04 * w, (.2 + .08 * ol(f, 3), -.1 * a), 1, (-.18 * a, .06), .35 + al, 1, (.12 - .3 * a, .62, .82 + al), (.12 + .3 * a, -.62, .82 + al), (.24 * a, -.24 * a), (max(0, .16 * ol(f, 6, 1.5)), max(0, -.16 * ol(f, 6, 1.5))), .1 * a, f=f); v(f); yield f'anda{d}', f
        for f in range(6):  # se infla agachado, sale disparado con las patas colgando, y rebota sobre el flotador
            q = [dict(sq=.8, alto=.62, tilt=(0, .1), boca=.1, ojos=1, a1=(-.2, .6, .5), a2=(-.2, -.6, .5)), dict(inf=1.22, sq=.7, alto=.4, tilt=(0, -.1), boca=0, ojos=1.15, a1=(-.35, .62, .6), a2=(-.35, -.62, .6)),
                 dict(inf=1.05, sq=1.14, alto=1.25, tilt=(0, -.25), boca=1, ojos=1.15, a1=(0, .6, 1.5), a2=(0, -.6, 1.5), sube=(-.12, -.2), pie=(-.12, -.22), flo=-.06, cre=.3), dict(inf=1.1, sq=1.05, alto=1.0, tilt=(0, .35), boca=1, ojos=1.2, a1=(.1, .8, 1.25), a2=(.1, -.8, 1.25), sube=(-.05, -.12), pie=(.2, .1), flo=.05, cre=-.2),
                 dict(inf=1.18, sq=.66, alto=.45, tilt=(0, .2), boca=.6, ojos=.2, a1=(.1, .85, .75), a2=(.1, -.85, .75), pie=(.18, .18), cre=-.2), dict(inf=1.05, sq=.92, alto=1.2, tilt=(.2, 0), boca=.4, ojos=1, a1=(.1, .75, .85), a2=(.1, -.75, .85), pie=(.06, .06))][f]
            pollo(B @ T(0, 0, .22 if f in (2, 3) else 0), f=f, **q); v(f); yield f'salto{d}', f
        for f in range(6):  # toma aire y suelta el chillido con el cuello estirado
            w = (-1) ** f
            if f < 2: pollo(B @ G(0, -.06 - .05 * f, 0), 1.08 + .12 * f, 1, (-.02 - .1 * f, 0), .8 - .15 * f, (0, -.2 - .15 * f), 0, 1.1, (-.25, .62, .7), (-.25, -.62, .7), f=f)
            else: pollo(B @ G(.03 * w, .05, 0), .92, 1.05, (.3, .05 * w), 1.55, (.1 * w, .02), 1.25, 1.25, (.1, .8, 1.2 + .1 * w), (.1, -.8, 1.2 - .1 * w), (.12, .12), cre=.25 * w, f=f)
            v(f); yield f'grito{d}', f
    B = G(0, 0, DIRS[1])
    for f in range(6):  # se le sale el tapón, se arruga y queda la funda dentro del flotador
        k = [1, .92, .74, .5, .3, .2][f]; w = (-1) ** f
        if f < 4:
            pollo(B @ G(.16 * w, -.1, 0), 1.05 - .1 * f, k, (.16 - .1 * f, .14 * w), 1.3 - .3 * f, (.3 * w, -.2), 1.2, 1.2 if f < 1 else 'x', (.1, .8, 1.3 - .15 * f), (.1, -.8, 1.3 - .15 * f), (.1, .2), f=f)
            for i in range(4): esf(B, (-.6 - .16 * i, .2 + .1 * sen(i + f), .74 * k + .1 * i), .07 + .03 * i, 'fantasma', 56 + i % 2)
        else:
            for a_, r in ((0, .34), (2.2, .3), (4.1, .32)): esf(B, (.16 * math.cos(a_), .2 * math.sin(a_), .16), (r, r, .16 * (1.5 if f == 4 else 1)), GOMA, 6 + int(a_))
            flotador(B @ T(0, 0, .15), .5); palo(B, (.3, 0, .26), (.66, -.34, .12), .11, GOMA, 38); esf(B, (.6, -.3, .12), .14, GOMA, 38); cabeza(B @ T(.8, -.42, .2) @ G(1.1, .1, -.3) @ S(1.05, 1.05, .9), .5, 'x', .2)
            for s in (-1, 1): pata(B @ T(-.1, s * .3, 0) @ G(0, 0, s * 1.2), s, .5, 0, 1 + s)
        yield 'muere0', f
def caca(M, mat, n):  # una espiral que pierde vueltas y pedazos con los golpes
    def aro(r, z, g, de=0, a=14):
        for i in range(de, a): x, y = i / 14 * TAU, (i + 1) / 14 * TAU; palo(M, (r * math.cos(x), r * math.sin(x), z), (r * math.cos(y), r * math.sin(y), z + .008), .085, mat, g); esf(M, (r * math.cos(x), r * math.sin(x), z), .085, mat, g)
    esf(M, (0, 0, .05), (.17, .17, .08), mat, 1); aro(.155, .075, 1, 0, 14 if n < 4 else 8)
    if n < 4: esf(M, (0, 0, .16), (.11, .11, .07), mat, 2); aro(.1, .19, 2, 0, 14 if n < 3 else 7)
    if n < 2: esf(M, (0, 0, .28), .085, mat, 3)
    if n < 1: palo(M, (0, 0, .3), (.03, -.02, .46), .075, mat, 3, CONO)
    for i in range(min(n, 3)): esf(M, (.22 * math.cos(i * 2.1 + .5), .2 * math.sin(i * 2.1 + .5), .03), .035, mat, 5)
def polluelo(M, f):  # esqueleto de pollito con su cascarón de gorro
    a = ol(f, 6); M = M @ T(0, 0, .05 * abs(a)) @ G(.1 * a, 0, 0)
    for i, s in enumerate((-1, 1)): d = .1 * a * s; palo(M, (0, s * .07, .2), (d, s * .08, .03), .032, 'hueso', 1 + i); palo(M, (d, s * .08, .03), (d + .1, s * .09, .025), .035, 'hueso', 1 + i)
    esf(M, (-.02, 0, .24), (.12, .13, .11), 'negro', 4); [esf(M, (0, 0, .2 + .075 * i), (.135, .145, .026), 'hueso', 5 + i) for i in range(2)]
    for s in (-1, 1): palo(M, (-.02, s * .12, .27), (-.08, s * .24, .3 + .05 * a * s), .035, 'hueso', 8)
    H_ = M @ T(.03, 0, .5); esf(H_, (0, 0, 0), (.21, .22, .19), 'hueso', 10); palo(H_, (.17, 0, -.05), (.34, 0, -.08), .07, 'pata', 11, CONO)
    for s in (-1, 1): esf(H_, (.165, s * .105, .02), (.07, .072, .08), 'negro', 12); esf(H_, (.225, s * .1, .02), .028, 'vRojo', 13)
    pon(CASCO, H_ @ T(-.02, 0, .07) @ G(.08, -.12, 0), 'cutis', 14)
CASCO = torno([(.225, .0), (.215, .07), (.16, .16), (.08, .2), (.001, .21)])
def c_cosas():
    for m in ('caca', 'oro'):
        for n in range(5): caca(G(0, 0, -.6), m, n); yield m, n
    for d, y in (('lado', -.25), ('frente', -math.pi / 2), ('espalda', math.pi / 2)):
        for f in range(6): polluelo(G(0, 0, y), f); yield 'polluelo-' + d, f
SOLO_ = os.environ.get('SOLO', '').split(',') if os.environ.get('SOLO') else []
for n, f in (c_cosas if QUE == 'cosas' else c_pollo)():
    if SOLO_ and n not in SOLO_ and f'{n}_{f}' not in SOLO_:
        for o, *_ in obs: bpy.data.objects.remove(o)
        obs.clear(); continue
    cuadro(f'{n}_{f}')
