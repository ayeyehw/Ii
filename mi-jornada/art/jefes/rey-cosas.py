# Lo que rodea al Rey Huesardo: las manos reales que salen del piso, las tumbas, el trono de huesos que camina y el perrito que suelta.
# Usa el cuerpo, los colores, la cámara y la luz de jefes.py. Uso: python3 rey-cosas.py rey2 lado <carpeta>   una vez con cada SOLO=mano|tumba|trono|perro
# y después: python3 rey-cosas.py bajar <carpeta> public/jornada   (escribe calabozo/jefes/rey-*.png y pega el perrito en plaza/mascotas.png)
import os, sys
ME = os.path.dirname(os.path.abspath(__file__))
HOJAS = {'rey-mano': [('mano_sale', 6), ('mano_espera', 6), ('mano_cierra', 6)], 'rey-tumba': [('tumba_sale', 6), ('tumba_abierta', 1)], 'rey-trono': [('trono_arma', 6), ('trono_anda', 6), ('trono_pisa', 6), ('trono_rompe', 6)]}
if sys.argv[1] == 'bajar':
    from PIL import Image
    D, O = sys.argv[2:4]; s = open(ME + '/../enemigos/pixelar.py').read(); s = s[:s.index('ANIM = ')]
    sys.argv = ['x', D]; exec(s.replace('os.path.dirname(os.path.abspath(__file__))', repr(ME + '/../enemigos'))); 
    for h, l in HOJAS.items():
        W, H = (80, 72) if h == 'rey-mano' else (128, 116)
        o = Image.new('RGBA', (W * 6, H * len(l)))
        for j, (a, n) in enumerate(l): [o.paste(bajar(f'{D}/{a}{f}'), (f * W, j * H)) for f in range(n)]
        o.save(f'{O}/calabozo/jefes/{h}.png', optimize=True)
    W, H = 80, 72; m = Image.open(O + '/plaza/mascotas.png').convert('RGBA'); F = 33; p = Image.new('RGBA', (320, 40 * (F + 3))); p.paste(m.crop((0, 0, 320, 40 * F)), (0, 0))
    for j, a in enumerate(('perro_espalda', 'perro_lado', 'perro_frente')): [p.paste(bajar(f'{D}/{a}{f}').crop((20, 19, 60, 59)), (f * 40, (F + j) * 40)) for f in range(8)]
    p.save(O + '/plaza/mascotas.png', optimize=True); sys.exit()
if os.environ.get('SOLO') in ('mano', 'perro', 'icono'): os.environ['CHICO'] = '11.4' if os.environ['SOLO'] == 'icono' else '18.5'  # las manos y el perrito van a la escala de quien juega; tumba y trono, a la del Rey
t = open(ME + '/jefes.py').read(); exec(t[:t.index('def todo():')].replace('os.path.abspath(__file__)', repr(ME + '/jefes.py')))
FR = G(0, 0, -math.pi / 2)  # de frente a la cámara (el modelo mira a +x)
R2 = random.Random(9)
# ---------- la mano real ----------
def mano_real(M, sube=0, cur=0, vai=0, tier=(.5, .12, 0), g=1):
    if sube > -1.35:
        C = M @ T(0, 0, sube) @ G(vai, .05, 0)
        palo(C, (0, 0, -.7), (0, 0, .34), .27, 'vRojo' if 0 else 'morado', g); esf(C, (0, 0, .36), (.33, .36, .13), 'roquete', g + 1)  # manga y puño de armiño
        for i in range(5): an = i * TAU / 5 + .3; esf(C, (math.cos(an) * .31, math.sin(an) * .34, .37), (.05, .05, .055), 'negro', g + 2)
        for y in (-.07, .08): palo(C, (0, y, .4), (0, y * 1.3, .62), .06, 'hueso', g + 3)
        esf(C, (-.03, 0, .7), (.12, .3, .14), 'hueso', g + 4)
        for i, (y, l, ab) in enumerate(((-.27, .3, -.34), (-.09, .37, -.1), (.1, .38, .1), (.28, .31, .34))):
            F = C @ T(0, y * .8, .72) @ G(-ab * (1 - .7 * min(1, max(0, cur))), cur * .5, 0); palo(F, (0, 0, 0), (0, 0, .26), .055, 'hueso', g + 5 + i); esf(F, (0, 0, .27), .078, 'hueso', g + 5 + i)
            F = F @ T(0, 0, .28) @ G(0, cur * .95, 0); palo(F, (0, 0, 0), (0, 0, l * .7), .05, 'hueso', g + 9 + i); esf(F, (0, 0, l * .7), .07, 'hueso', g + 9 + i)
            F2 = F @ T(0, 0, l * .72) @ G(0, cur * .9, 0); palo(F2, (0, 0, 0), (0, 0, l * .62), .056, 'hueso', g + 13 + i, CONO)
            if i == 1: pon(ARO, F @ T(0, 0, -.2) @ S(.24, .24, .5), 'brillo', g + 17); esf(F, (.09, 0, -.06), (.07, .09, .09), 'vRojo', g + 18)
        F = C @ T(.03, -.27, .56) @ G(.95 - cur * .55, cur * .7, 0); palo(F, (0, 0, 0), (0, 0, .24), .055, 'hueso', g + 19); esf(F, (0, 0, .25), .075, 'hueso', g + 19); palo(F @ T(0, 0, .26) @ G(-.4, cur * .6, 0), (0, 0, 0), (0, 0, .24), .058, 'hueso', g + 20, CONO)
    if tier: tierra(M, *tier, g=36)
MB = G(0, 0, -1.3)
def c_mano():
    for f in range(6): mano_real(MB, [-1.4, -1.05, -.45, .12, .04, 0][f], [1, .9, .3, -.25, -.1, .1][f], [0, 0, .05, 0, 0, 0][f], [(.4, .1, 0), (.46, .16, .15), (.52, .16, .7), (.52, .15, 1), (.5, .13, .5), (.5, .12, 0)][f]); yield 'mano_sale', f
    for f in range(6): mano_real(MB, .02 * ol(f, 6), .16 + .16 * ol(f, 6, 1), .1 * ol(f, 6)); yield 'mano_espera', f
    for f in range(6): mano_real(MB, [0, .08, -.02, -.05, -.03, -.05][f], [-.2, -.35, .9, 1.35, 1.25, 1.35][f], [0, 0, 0, .05, -.05, .05][f], (.5, .13, [0, .1, .3, .1, 0, 0][f])); yield 'mano_cierra', f
# ---------- la tumba ----------
LAPIDA = placa([(-.36, 0), (.36, 0), (.36, .56), (.27, .74), (.1, .84), (-.1, .84), (-.27, .74), (-.36, .56)], -.08, .08)
def tumba(M, z=0, tapa=0, hoyo=1, pol=0):
    L = M @ T(0, 0, z); A_ = L @ T(-.44, 0, 0)
    pon(LAPIDA, A_ @ S(1, 1.3, 1.1), 'losa', 1); K = A_ @ T(.09, 0, .56); cubo(K, (0, 0, -.1), (.05, .34, .09), 'brillo', 2)  # la corona tallada
    for y in (-.13, 0, .13): palo(K, (0, y, -.08), (0, y * 1.25, .12), .06, 'brillo', 2, CONO)
    for i, y in enumerate((-.1, .1)): cubo(A_, (.09, y * .6, .22 - .08 * i), (.03, .28 - .1 * i, .035), 'negro', 3)  # letras
    if hoyo:
        cubo(M, (.42, 0, .012), (1.4, 1.16, .02), 'negro', 4)
        for s in (-1, 1): cubo(L, (.42, s * .64, .05), (1.52, .14, .12), 'losa', 5 + (s > 0))
        cubo(L, (1.18, 0, .05), (.16, 1.42, .12), 'losa', 7)
    if tapa < 1: k = tapa; cubo(L @ T(.42, 1.12 * k, .13 - .02 * k) @ G(-.28 * k * (1 - k) * 2, 0, .2 * k), (0, 0, 0), (1.46, 1.24, .1), 'piedra', 8); cubo(L @ T(.42, 1.12 * k, .185) @ G(0, 0, .2 * k), (0, 0, 0), (.16, .6, .03), 'losa', 9); cubo(L @ T(.42, 1.12 * k, .185) @ G(0, 0, .2 * k), (-.02, 0, 0), (.95, .13, .03), 'losa', 9)
    if pol: tierra(M @ T(.4, 0, 0), .8, .05, pol, g=20)
def c_tumba():
    for f in range(6): tumba(FR, [-.95, -.5, .08, 0, 0, 0][f], [0, 0, 0, .12, .6, 1][f], f > 1, [.2, .6, .9, .4, 0, 0][f]) if f else tierra(FR @ T(.4, 0, 0), .7, .07, .15); yield 'tumba_sale', f
    tumba(FR, 0, 1); yield 'tumba_abierta', 0
# ---------- el trono de huesos ----------
def hueso_a(M, a, b, r=.05, g=1, mat='hueso'):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); n = d.cross(Vector((1, .2, .1))).normalized() * r * .9; palo(M, a, b, r, mat, g)
    for p in (a, b): esf(M, tuple(p + n), r * 1.35, mat, g); esf(M, tuple(p - n), r * 1.35, mat, g)
def craneito(M, r=.17, g=1):
    esf(M, (0, 0, 0), (r, r, r * .92), 'hueso', g); esf(M, (r * .45, 0, -r * .75), (r * .55, r * .62, r * .4), 'hueso', g)
    for s in (-1, 1): esf(M, (r * .82, s * r * .42, .02), (r * .3, r * .28, r * .32), 'negro', g + 1); esf(M, (r * 1.08, s * r * .42, .02), r * .13, 'alma', g + 2)
PATAS = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
def pata(M, sx, sy, alza=0, av=0, g=30):  # rodilla alta, como araña
    c = (sx * .2, sy * .26, .52); k = (sx * .34 + av * .5, sy * .72, .86 + alza * .5); p = (sx * .42 + av, sy * .96, .04 + alza)
    hueso_a(M, c, k, .062, g); palo(M, k, p, .06, 'hueso', g + 1, CONO); esf(M, k, .1, 'hueso', g + 1)
ESPALDA = [(-.36, .98, -.16), (-.2, 1.2, -.07), (0, 1.32, 0), (.2, 1.2, .07), (.36, .98, .16)]
def trono(M, z=0, inc=0, pasos=(0, 0, 0, 0), avs=(0, 0, 0, 0), con=1, sep=0, **r):
    for i, (sx, sy) in enumerate(PATAS): pata(M, sx, sy, pasos[i], avs[i], 30 + i * 2)
    C = M @ T(0, 0, z) @ G(0, inc, 0)
    for i, (y, h, dy) in enumerate(ESPALDA): hueso_a(C, (-.3, y, .55), (-.42, y + dy, .55 + h), .06, 1 + i % 2)
    cubo(C @ G(0, -.1, 0), (-.42, 0, 1.12), (.03, .74, 1.0), 'negro', 0); cubo(C, (.02, 0, .47), (.5, .66, .1), 'negro', 6)
    hueso_a(C, (-.36, -.42, 1.06), (-.36, .42, 1.06), .05, 3); craneito(C @ T(-.4, 0, 1.98), .2, 4)
    for i, (x, z) in enumerate(((-.2, .54), (.32, .57), (.3, .38))): hueso_a(C, (x, -.38, z), (x, .38, z), .06, 7 + i % 2)
    esf(C, (.04, 0, .62), (.32, .34, .1), 'vRojo', 9)
    for s in (-1, 1): hueso_a(C, (-.3, s * .42, .84), (.3, s * .42, .84), .055, 10 + (s > 0)); hueso_a(C, (.22, s * .42, .56), (.26, s * .42, .8), .05, 10 + (s > 0)); craneito(C @ T(.36, s * .42, .9), .12, 12)
    if con: rey(C @ T(.0, 0, .56) @ S(.86), **{'pie': (.34, .34), 'cet': (0, .1), **r})
def c_trono():
    B = G(0, 0, -1.0)
    for f in range(6):  # los huesos del piso vuelan y se arman debajo de él
        q = f / 5
        if f < 4:
            rey(B @ T(0, 0, .14 * f) @ S(.86), (.36, .36, .5 + .2 * f), (.4, -.46, .5 + .2 * f), (0, -.14), .8, 1.2, cet=(0, -.1), f=f); n = 13
            for i in range(n): an = i * 2.4 + f * .7; d = 1.3 * (1 - q) + .32; hueso(B @ T(math.cos(an) * d, math.sin(an) * d, .12 + .5 * q * ((i % 4) / 3) + .3 * sen(q * 3)) @ G(an, i, f), 30 + i % 6)
        else: trono(B, z=[.12, -.05][f - 4], inc=0, m1=(.36, .5, .9), m2=(.36, -.5, .9), boca=1, ojos=1.2, f=f)
        yield 'trono_arma', f
    for f in range(6):  # camina: las patas en cruz
        al = [max(0, .3 * ol(f, 6, i * math.pi)) for i in (0, 1, 1, 0)]; av = [.12 * ol(f, 6, i * math.pi + 1.6) for i in (0, 1, 1, 0)]
        trono(B, z=.04 * abs(ol(f, 6, .6)), inc=.03 * ol(f, 6), pasos=al, avs=av, m1=(.3, .44, .5), m2=(.36, -.5, .7), cab=(.05 * ol(f, 6), .03), boca=.15, f=f); yield 'trono_anda', f
    for f in range(6):  # se para en las patas de atrás y clava las de adelante
        u = [.35, .9, 1, -.1, 0, 0][f]; trono(B @ T(-.08 * max(0, u), 0, 0), z=.14 * u - (.1 if f == 3 else 0), inc=-.3 * u + (.1 if f == 3 else 0), pasos=(.8 * max(0, u), .8 * max(0, u), 0, 0), avs=(.1, .1, 0, 0), m1=(.2, .5, .6 + .7 * max(0, u)), m2=(.2, -.5, .6 + .7 * max(0, u)), cab=(0, -.15 * u), boca=.3 + .8 * max(0, u), ojos=1.2, f=f)
        yield 'trono_pisa', f
    for f in range(6):  # se desarma y él cae sentado
        q = f / 5
        for i in range(17): an = i * 2.1; d = .35 + q * (.55 + .85 * ((i * 7) % 5) / 4); h = .5 + .9 * ((i * 5) % 7) / 6; z = max(.06, h + 1.5 * q - 3.6 * q * q); hueso(B @ T(math.cos(an) * d - .05, math.sin(an) * d, z) @ G(an, i + f * .9 * (z > .07), i), 30 + i % 6)
        craneito(B @ T(-.45 - .3 * q, .5 * q, max(.17, 1.9 - 2.4 * q * q)) @ G(0, 0, f * .4), .19, 4)
        zz = [.5, .55, .3, -.02, -.12, -.12][f]; rey(B @ T(0, 0, zz) @ S(1.04, 1.04, .96 if f > 2 else 1), (.1, .6, 1.1 - .5 * q), (.1, -.6, 1.1 - .5 * q), (0, -.2 + .3 * q), 1 - .5 * q, 'x' if f > 2 else 1.3, tilt=.3 * q, pie=(.3, .3), conC=0, f=f); yield 'trono_rompe', f
# ---------- el perrito de hueso ----------
def perro(M, a=0, paso=0, cab=0, cola=0, boca=.3, ojos=1):
    M = M @ S(.92)
    for i, (sx, sy) in enumerate(PATAS): d = paso * (1 if i in (0, 3) else -1); palo(M, (sx * .2, sy * .13, .34), (sx * .22 + d * .14, sy * .14, .1 + max(0, d) * .1), .048, 'hueso', 1 + i); esf(M, (sx * .22 + d * .14 + .04, sy * .14, .06 + max(0, d) * .1), (.09, .07, .055), 'hueso', 1 + i)
    C = M @ T(0, 0, .02 * a); esf(C, (0, 0, .38), (.2, .11, .1), 'negro', 6); palo(C, (-.28, 0, .5), (.24, 0, .5), .055, 'hueso', 7)
    for i, x in enumerate((-.16, -.02, .12)): pon(ARO, C @ T(x - .27 * 1.0, 0, .4) @ G(0, math.pi / 2, 0) @ S(.42, .42, 1.05), 'hueso', 8 + i)
    Q = C @ T(-.28, 0, .52) @ G(cola * .7, -.6, 0); hueso_a(Q, (0, 0, .02), (0, 0, .34), .05, 12)
    pon(ARO, C @ T(.23, 0, .5) @ G(0, .5, 0) @ S(.46, .5, 1.3) @ T(0, 0, -.27), 'vRojo', 13); esf(C, (.37, 0, .4), .06, 'brillo', 14)
    H_ = C @ T(.34, 0, .78) @ G(cab, .05, 0); esf(H_, (0, 0, .04), (.29, .3, .26), 'hueso', 16); esf(H_, (.26, 0, -.06), (.18, .16, .12), 'hueso', 16); esf(H_, (.24, 0, -.15 - .07 * boca), (.15, .13, .05), 'hueso', 17)
    if boca > .2: esf(H_, (.27, 0, -.13), (.13, .1, .035), 'vRojo', 18)
    esf(H_, (.43, 0, .0), (.05, .07, .05), 'negro', 19)
    for s in (-1, 1):
        esf(H_, (.2, s * .15, .08), (.1, .1, .11 * max(.25, ojos)), 'negro', 20)
        if ojos > .5: esf(H_, (.29, s * .15, .09), (.04, .045, .055), 'alma', 21)
        palo(H_, (0, s * .25, .2), (0, s * .33, -.04 + .04 * a), .085, 'morado', 22 + (s > 0)); esf(H_, (0, s * .33, -.08 + .04 * a), .1, 'morado', 22 + (s > 0))
    esf(H_, (-.02, .13, .22), (.13, .1, .08), 'roquete', 24)  # la mancha de la capa del Rey
def c_perro():
    for n, y in (('espalda', math.pi / 2), ('lado', -.32), ('frente', -math.pi / 2)):
        for f in range(8): k = f % 4; (perro(G(0, 0, y), ol(k, 4), 0, .1 * ol(k, 4), ol(k, 2, .8), .5, .2 if k == 3 else 1) if f < 4 else perro(G(0, 0, y) @ T(0, 0, .05 * (k % 2)), ol(k, 4), ol(k, 4, .4), .05 * ol(k, 4), ol(k, 4), .8)); yield 'perro_' + n, f
def cosas_rey():
    for c in (c_mano, c_tumba, c_trono, c_perro): yield from c()
    trono(G(0, 0, -.95), con=0); yield 'icono', 0  # el mueble, para la mochila de la casa (29 px)
for n, f in cosas_rey():
    l = os.environ.get('SOLO', '').split(',')
    if l != [''] and n not in l and n.split('_')[0] not in l: [bpy.data.objects.remove(o) for o, *_ in obs]; obs.clear(); continue
    cuadro(f'{n}{f}')
