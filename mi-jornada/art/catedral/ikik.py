# Ikik, el reflejo de Kiki: el esqueleto y las poses de kiki.py, pero hecha de vitral.
# Uso: python3 ikik.py <1|2|retrato|espejo> lado <carpeta>/<1|2|retrato|espejo>. Después, pixelar_ikik.py <carpeta> <salida>
# 1: el reflejo. No tiene piernas ni sombra: la falda, las coletas y el halo son pedazos sueltos que flotan juntos.
# 2: la que se queda con el papel. Ya está entera (piernas, coletas, halo) y le salieron alas de espejo. espejo: el de camarín donde se esconden.
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); fase = sys.argv[1]
a, b = open(ME + '/kiki.py').read().replace('os.path.dirname(os.path.abspath(__file__))', repr(ME)).replace("'sombra']", "'sombra', 'espejo']").split('for n, f in cuadros():', 1); exec(a.replace("'72, 64, (36, 50), 14.2'", "'64, 88, (32, 76), 14.2'") if fase == 'espejo' else a)
PICO = placa([(-.5, .42), (0, .62), (.5, .42), (.3, -.1), (0, -1), (-.3, -.1)], -.1, .1)  # pedazo de vidrio que termina en punta, hacia abajo
ROMBO = placa([(0, 1), (.62, .1), (.1, -1), (-.62, -.2)], -.16, .16); ASTA = placa([(-.1, 0), (-.16, .42), (.04, 1), (.17, .36), (.09, 0)], -.03, .03)
def ala(M, s, ab):  # abanico de astillas de espejo
    for i, (g, l, an, m) in enumerate(((.12, .8, .8, 'vClaro'), (.52, 1.12, 1, 'vAzul'), (.95, 1.26, 1.05, 'espejo'), (1.36, 1.12, 1, 'alma'), (1.76, .86, .9, 'espejo'), (2.14, .58, .8, 'vAzul'))):
        pon(ASTA, M @ T(-.27 - .02 * i, s * .14, .72) @ G(-s * (g + ab * (.4 + .16 * i)), 0, 0) @ T(0, 0, .1) @ S(1, an * 1.12 * (.8 if RET else 1), l * (.7 if RET else 1)), m, 58 + i % 3)  # en el retrato, más cortas: que quepan en el cuadro
def kiki(M, m1=(.36, .42, .62), m2=(.3, -.4, .5), cet=(0, .15), conC=1, boca=0, ojos=1, cab=(0, 0), pie=(0, 0), col=0, vai=0, luz=0, halo=(0, 0, 0), giro=0, f2=F2, falda=1, fino=RET, ala_=0, **k):
    ab = k.get('ala', 0); vai *= .45 if RET and f2 else 1; pe = 'pelo2' if f2 else 'pelo'; M0 = M
    if not f2: M = M @ T(0, 0, .16 + .03 * math.sin(col))
    if f2:
        for i, s in enumerate((-1, 1)): palo(M, (.02, s * .13, .3), (.03 + pie[i], s * .14, .1), .085, 'noche', 1 + i); esf(M, (.08 + pie[i], s * .14, .06 + max(0, abs(pie[i]) - .12)), (.15, .1, .08), 'alma', 3 + i)
    else:  # colgajos de vidrio en vez de piernas
        for i in range(7):
            an = i * TAU / 7 + .3 + .12 * vai; r = .33 * falda; pon(PICO, M @ T(math.cos(an) * r, math.sin(an) * r, .0 - .035 * (i % 3) + .03 * math.sin(col * 1.7 + i * 2)) @ G(0, 0, an) @ S(.6, .15, .17 + .05 * (i % 2)), ['vRojo', 'espejo', 'vAzul', 'vRojo', 'vAmbar', 'vRojo', 'espejo'][i], 1 + i % 4)
    pal = ['vRojo', 'vAmbar', 'vRojo', 'vAzul', 'vRojo'] if not f2 else ['noche', 'espejo', 'noche', 'alma', 'noche']
    for i, me in enumerate(PANOS): pon(me, M @ G(.05 * vai, 0, 0) @ S(falda, falda, 1), pal[i % 5], 5 + i)
    if f2: pon(ENAGUA, M @ T(0, 0, .02) @ S(falda * .98, falda * .98, .8), 'espejo', 15)
    ro = 'roquete' if not f2 else 'noche'
    pon(torno([(.2, .46), (.24, .56), (.26, .68), (.2, .78), (.001, .8)], 16), M, ro, 16); pon(ARO, M @ T(0, 0, .3) @ S(.62, .62, .8), 'bronce', 17)
    pon(ROMBO, M @ T(.26, 0, .6) @ G(0, -.2, 0) @ S(.3, .085, .12), 'vClaro' if not f2 else 'iris', 18)
    for s in (-1, 1): esf(M, (.24, s * .11, .77), (.06, .1, .07), 'vRojo' if not f2 else 'iris', 19)
    for i, (s, m) in enumerate(((1, m1), (-1, m2))):
        a = Vector((0, s * .24, .72)); h = Vector(m); esf(M, tuple(a), (.13, .13, .13), ro, 20 + i); palo(M, a, h, .065, 'clara' if not f2 else 'noche', 22 + i); esf(M, tuple(h), .088, ro if fino else 'clara', 24 + i); d = (h - a) * .82 + a; esf(M, tuple(d), .095, 'vRojo' if not f2 else 'espejo', 26 + i)
    if conC: cetro(M @ T(*m1) @ G(cet[0], cet[1], 0), luz)
    H_ = M @ T(.02, 0, 1.1) @ G(cab[0], cab[1], 0)
    esf(H_, (-.09, 0, .05), (.42, .45, .43), pe, 40); cara(H_, boca, ojos, f2, fino)
    for i, (y, r, z) in enumerate(((-.3, .15, .19), (-.12, .17, .25), (.08, .17, .26), (.27, .15, .2))): esf(H_ @ T(.25 - abs(y) * .35, y, z) @ G(-y * 1.3, .5, 0), (0, 0, 0), (.1, .15, r), pe, 41 + i)
    for s in (-1, 1):
        palo(H_, (.17, s * .37, .16), (.16, s * .4, -.24), .075, pe, 45 + (s > 0), CONO)
        K = H_ @ T(-.06, s * .3, .4) @ G(-s * .36, 0, 0); pon(OREJA, K @ T(0, 0, .12) @ G(0, 0, .785) @ S(.17, .17, .36), pe, 47 + (s > 0)); pon(OREJA, K @ T(.06, 0, .1) @ G(0, 0, .785) @ S(.1, .1, .24), 'rosa' if not f2 else 'iris', 49)
        esf(H_, (-.12, s * .45, .14), (.1, .09, .1), 'brillo' if not f2 else 'iris', 50)
        b = Vector((-.14, s * .5, .1))
        for i in range(5 if not f2 else 6):
            c = b + Vector((-.03 - .05 * abs(vai), s * ((.1 if not f2 else .08 if RET else .15) - .035 * i) + .07 * vai, (-.13 if not f2 else -.12 + .02 * i) + .04 * abs(vai)))
            if f2: r = [.13, .155, .15, .125, .095, .06][i]; palo(H_, b, c, r, pe, 51 + (s > 0)); esf(H_, tuple(c), r, pe, 51 + (s > 0))
            else: r = [.15, .17, .15, .12, .08][i]; pon(ROMBO, H_ @ T(*c) @ G(s * (.35 + .1 * i) + .3 * vai, 0, .5 * (i % 2)) @ S(.5, r * 1.15, r), pe if i % 2 == 0 else 'espejo', 51 + (s > 0) * 2 + i % 2); c = c + Vector((0, s * .02, -.045))
            b = c
    A_ = H_ @ T(-.3 + halo[0], 0, .28 + halo[1]) @ G(0, 1.45 + halo[2], 0) @ S(.92)
    if halo[1] > -5:
        if f2:
            pon(AURO, A_, 'iris', 55)
            for i in range(12): a = giro + i * TAU / 12; pon(ASTA, A_ @ G(0, 0, a) @ T(.56, 0, 0) @ G(0, math.pi / 2, 0) @ S(1.6, .5, .4 if i % 2 else .26), 'espejo' if i % 2 else 'alma', 56)
        else:  # el halo roto: nueve pedazos que dan la vuelta sin tocarse
            for i in range(9): a = giro * 1.6 + i * TAU / 9; pon(ROMBO, A_ @ G(0, 0, a) @ T(.6 + .05 * (i % 2), 0, 0) @ G(math.pi / 2, 0, 0) @ G(0, .5 * (i % 2), 0) @ S(.42, .1, .15 + .04 * (i % 3 == 0)), 'brillo' if i % 3 else 'espejo', 55 + i % 2)
    if f2: [ala(M, s, ab) for s in (-1, 1)]
    if RET and not f2:  # se nota de qué está hecha: una trizadura le cruza la cara
        for q in ([(.41, -.2, .2), (.43, -.14, .07), (.42, -.19, -.06), (.38, -.13, -.2)], [(.42, -.19, -.06), (.36, -.27, -.1)], [(.43, -.14, .07), (.44, -.06, .1)]):
            for i in range(len(q) - 1): palo(H_, q[i], q[i + 1], .014, 'vRojo', 71)
def ojiva(w, z0, z1, zt, n=9):  # el contorno de una ventana de catedral
    h = zt - z1; c = (h * h - w * w) / (2 * w); r = w + c; t = math.asin(h / r); L = [(-c + r * math.cos(t * i / n), z1 + r * math.sin(t * i / n)) for i in range(n + 1)]; return [(-y, z) for y, z in [(w, z0)] + L][::1] + [(y, z) for y, z in (L[::-1] + [(w, z0)])[1:]]
def espejo(roto):
    M = G(0, 0, -math.pi / 2); L = ojiva(1.2, .42, 2.75, 4.05)
    for i in range(len(L) - 1): palo(M, (0, *L[i]), (0, *L[i + 1]), .13, 'bronce', 30); esf(M, (0, *L[i + 1]), .13, 'bronce', 30); palo(M, (.1, *L[i]), (.1, *L[i + 1]), .035, 'vAmbar', 31)
    palo(M, (0, -1.3, .4), (0, 1.3, .4), .17, 'bronce', 32); palo(M, (.12, -1.2, .4), (.12, 1.2, .4), .04, 'vAmbar', 33)
    for s in (-1, 1):
        esf(M, (0, s * 1.3, .4), .23, 'bronce', 34); palo(M, (0, s * 1.22, .3), (.12, s * 1.42, .06), .12, 'bronce', 35); esf(M, (.16, s * 1.46, .08), .16, 'bronce', 36); esf(M, (0, s * 1.2, 2.62), .2, 'bronce', 34); esf(M, (.15, s * 1.2, 2.62), .1, 'vRojo', 37)
        K = M @ T(0, s * .72, 3.86) @ G(-s * .5, 0, 0); pon(OREJA, K @ G(0, 0, .785) @ S(.32, .32, .62), 'bronce', 38); pon(OREJA, K @ T(.1, 0, -.03) @ G(0, 0, .785) @ S(.2, .2, .4), 'vRojo', 39)
    pon(ESTR, M @ T(.05, 0, 4.36) @ S(1.2, .4, .4), 'brillo', 40); esf(M, (.2, 0, 4.36), .12, 'vRojo', 41)
    if roto:
        for y, z, g, l in ((-1.05, .7, -.7, .62), (-1.1, 1.6, -1.4, .42), (-1.1, 2.4, -1.75, .6), (-.7, 3.2, -2.5, .5), (0, 3.9, math.pi, .6), (.75, 3.15, 2.5, .55), (1.1, 2.1, 1.6, .5), (1.1, 1.2, 1.3, .55), (.95, .6, .6, .6), (.3, .55, .1, .42), (-.4, .55, -.15, .5)): pon(placa([(-.24, 0), (.05, l), (.26, 0)], -.02, .02), M @ T(0, y, z) @ G(-g, 0, 0), 'espejo', 42)
if fase == 'espejo':
    espejo(0); cuadro('marco'); pon(placa(ojiva(1.12, .5, 2.75, 3.95)), G(0, 0, -math.pi / 2), 'espejo', 1); cuadro('vidrio'); espejo(1); cuadro('roto')
else: exec('for n, f in cuadros():' + b)
