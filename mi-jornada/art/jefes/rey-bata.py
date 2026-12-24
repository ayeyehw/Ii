# La segunda vuelta del Rey Huesardo: en bata, con gorro de dormir, y Fémur, su perro (el papá del perrito que suelta).
# Usa el cuerpo, los colores, la cámara y la luz de jefes.py. Uso: python3 rey-bata.py <rey1|rey2|reyr> lado <carpeta>   (con SOLO=anim,anim2 dibuja solo esas)
#   rey1 y rey2: las dos fases del Rey; Fémur, el hueso grande y las pantuflas salen con rey1. reyr: los retratos.
# Después: python3 rey-bata.py bajar <carpeta con rey1/, rey2/ y reyr/> public/jornada/calabozo/jefes
import os, sys
ME = os.path.dirname(os.path.abspath(__file__))
FILAS = 'quieta lanza correa enredo tumbado descalzo vuela salta monta muere'.split(); FEMUR = 'anda corre roe aulla cola mareo frena'.split()
if sys.argv[1] == 'bajar':
    from PIL import Image
    D, O = sys.argv[2:4]; s = open(ME + '/../enemigos/pixelar.py').read(); s = s[:s.index('ANIM = ')]
    sys.argv = ['x', D]; exec(s.replace('os.path.dirname(os.path.abspath(__file__))', repr(ME + '/../enemigos')))
    W, H = 128, 116
    def hoja(nom, l):
        o = Image.new('RGBA', (W * 6, H * len(l)))
        for j, (c, a) in enumerate(l):
            for f in range(6):
                if os.path.exists(f'{D}/{c}/{a}{f}_i.png'): o.paste(bajar(f'{D}/{c}/{a}{f}'), (f * W, j * H))
        o.save(f'{O}/{nom}.png', optimize=True)
    hoja('rey2', [(f'rey{k}', a) for k in (1, 2) for a in FILAS]); hoja('femur', [('rey1', 'fem_' + a) for a in FEMUR])
    for n in ('huesote', 'pantufla'):
        c = [bajar(f'{D}/rey1/x-{n}{f}') for f in range(6)]; b = [i.getbbox() for i in c]; r = max(max(64 - x[0], x[2] - 64, abs(92 - 29 - x[1]), abs(x[3] - 92 + 29)) for x in b); w = min(46, r * 2 + 2)
        t = Image.new('RGBA', (w * 6, w)); [t.paste(i.crop((64 - w // 2, 63 - w // 2, 64 - w // 2 + w, 63 - w // 2 + w)), (w * f, 0)) for f, i in enumerate(c)]; 
        if n == 'pantufla':  # borde claro: en el piso oscuro de la cripta tiene que verse venir
            a = t.getchannel('A'); q = Image.new('RGBA', t.size); k = Image.new('RGBA', t.size, (255, 222, 178, 255)); [q.paste(k, d, a) for d in ((1, 0), (-1, 0), (0, 1), (0, -1))]; q.alpha_composite(t); t = q
        t.save(f'{O}/{n}.png', optimize=True); print(n, w)
    P = O + '/../../plaza/monturas.png'; v = Image.open(P).convert('RGBA'); o = Image.new('RGBA', (320, 80)); o.paste(v.crop((0, 0, 320, 40)), (0, 0))  # Fémur va en la segunda fila
    c = [bajar(f'{D}/rey1/x-mont{f}') for f in range(8)]; b = [i.getbbox() for i in c]; cx = (min(x[0] for x in b) + max(x[2] for x in b)) // 2; y1 = b[0][3]; print('montura', b)
    [o.paste(i.crop((cx - 20, y1 - 40, cx + 20, y1)), (f * 40, 40)) for f, i in enumerate(c)]; o.save(P, optimize=True)
    W, H = 75, 80; o = Image.new('RGBA', (900, 160)); [o.paste(bajar(f'{D}/reyr/cara{f}').resize((150, 160), 0), (f * 150, 0)) for f in range(6)]; o.save(f'{O}/rey2-caras.png', optimize=True); sys.exit()
t = open(ME + '/jefes.py').read(); exec(t[:t.index('def todo():')].replace('os.path.abspath(__file__)', repr(ME + '/jefes.py')))
mez = lambda a, b, k: tuple(a[i] + (b[i] - a[i]) * k for i in range(3))
def hueso_a(M, a, b, r=.05, g=1, mat='hueso'):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); n = d.cross(Vector((1, .2, .1))).normalized() * r * .9; palo(M, a, b, r, mat, g)
    for p in (a, b): esf(M, tuple(p + n), r * 1.35, mat, g); esf(M, tuple(p - n), r * 1.35, mat, g)
# ---------- el Rey, recién levantado ----------
BATA = torno([(.38, .2), (.42, .24), (.385, .4), (.32, .58), (.27, .74), (.17, .85), (.001, .88)]); FALDON = torno([(.38, .19), (.45, .2), (.445, .255), (.39, .27)]); CINTO = torno([(.31, 0), (.37, .02), (.37, .1), (.31, .12)])
def pantufla(M, g=1):
    esf(M, (.04, 0, .075), (.23, .15, .1), 'vino', g); esf(M, (-.07, 0, .15), (.1, .09, .04), 'negro', g + 1)
    esf(M, (.17, 0, .13), (.13, .13, .11), 'hueso', g + 2); esf(M, (.22, 0, .06), (.09, .085, .05), 'hueso', g + 2)  # la calaverita de la punta
    for s in (-1, 1): esf(M, (.27, s * .055, .14), (.04, .04, .045), 'negro', g + 3)
def taza(M, f=0): palo(M, (0, 0, -.1), (0, 0, .1), .115, 'verdin', 34); esf(M, (0, 0, .11), (.1, .1, .03), 'roquete', 35); esf(M, (0, 0, .13), (.07, .07, .025), 'vino', 35); [palo(M @ T(.03 * sen(f * 1.05 + i), 0, .18 + .11 * i), (0, 0, 0), (0, .02, .07), .022, 'fantasma', 36) for i in range(2)]
def gorro(M, f=0, f2=F2):  # el gorro de dormir que sale por adentro de la corona
    P = [(0, 0, .02), (-.03, .1, .2), (-.06, .28, .3), (-.04, .46, .2), (.0, .56, .0 + .03 * sen(f * 1.05)), (.02, .6, -.2 + .05 * sen(f * 1.05))]; R_ = [.27, .22, .17, .125, .09, .07]
    for i in range(5): palo(M, P[i], P[i + 1], (R_[i] + R_[i + 1]) / 2, 'morado', 56); esf(M, P[i], R_[i], 'morado', 56)
    esf(M, P[5], .13, 'brillo', 57)
def rey_bata(M, m1=(.36, .42, .5), m2=(.34, -.42, .46), cab=(0, 0), boca=0, ojos=.62, tilt=0, pie=(0, 0), alza=(0, 0), pant=(1, 1), conT=1, conG=1, f=0, f2=F2, hz=0, ancho=1):
    for i, s in enumerate((-1, 1)):
        p = (.07 + pie[i], s * .17, max(0, alza[i])); palo(M, (.02, s * .13, .36), (p[0] - .03, p[1], p[2] + .12), .055, 'hueso', 1 + i)
        if pant[i]: pantufla(M @ T(*p), 3 + 5 * i)
        else: esf(M, (p[0] + .06, p[1], p[2] + .05), (.14, .085, .05), 'hueso', 3 + 5 * i); [esf(M, (p[0] + .18, p[1] + k * .055, p[2] + .045), .034, 'hueso', 3 + 5 * i) for k in (-1, 0, 1)]
    B_ = M @ S(.92, 1.06 * ancho, 1); pon(BATA, B_, 'vRojo', 13); pon(FALDON, B_, 'brillo', 14); esf(M, (.16, 0, .66), (.15, .13, .17), 'negro', 16)
    for i, z in enumerate((.6, .7)): palo(M, (.31 - .05 * i, -.1, z), (.31 - .05 * i, .1, z), .032, 'hueso', 17)
    palo(M, (.3, 0, .54), (.24, 0, .78), .036, 'hueso', 17)
    for s in (-1, 1): palo(M, (.36, s * .015, .47), (.2, s * .17, .84), .068, 'roquete', 18 + (s > 0)); esf(M, (.08, s * .19, .85), (.12, .1, .08), 'roquete', 18 + (s > 0))
    pon(CINTO, M @ T(0, 0, .44) @ S(1, 1.12 * ancho, 1), 'brillo', 21); esf(M, (.39, .03, .5), .065, 'brillo', 22); [palo(M, (.4, .03, .48), (.47 + .03 * sen(f), .03 + s * .07, .3), .03, 'brillo', 22) for s in (-1, 1)]
    [esf(M, (.33 - .02 * k, s * .2, z), .034, 'brillo', 22) for s in (-1, 1) for k, z in ((0, .37), (1, .66))]  # botones
    for s, m, g in ((1, m1, 24), (-1, m2, 28)): a = (.02, s * .27, .76); c = mez(a, m, .74); palo(M, a, c, .105, 'vRojo', g); esf(M, a, .125, 'vRojo', g); esf(M, c, (.125, .125, .125), 'vRojo', g); esf(M, mez(a, m, .84), .12, 'brillo', g + 1); esf(M, m, .095, 'hueso', g + 2)
    if conT: taza(M @ T(m1[0] + .06, m1[1] + .02, m1[2] + .12), f)
    H_ = M @ T(.05, 0, 1.18 + hz) @ G(cab[0], cab[1], 0); craneo(H_, boca, ojos, 0, tilt, f2, f)
    for s in (-1, 1): palo(H_, (.42, s * .1, -.045), (.38, s * .27, -.03), .022, 'morado', 49)  # ojeras
    if conG: K = H_ @ T(-.04, -.05, .3) @ G(.16 + tilt, -.1, 0) @ S(1.12); corona(K, f2, f); gorro(K @ T(0, 0, .06), f, f2); fuego(K @ T(.02, -.08, .2), .3, f) if f2 else None
# ---------- Fémur ----------
def femur(M, pas=(0, 0, 0, 0), alz=(0, 0, 0, 0), z=0, inc=0, cab=(0, 0), boca=.25, cola=0, ojos=1, orej=0, eche=0, lomo=0, collar=1, g=60, cos=(-.08, .04, .16, .28), fino=1):
    M = M @ S(1.5); C = M @ T(0, 0, z) @ G(0, inc, 0); hz = .62 - .34 * eche
    for i, (sx, sy) in enumerate(((1, 1), (1, -1), (-1, 1), (-1, -1))):  # patas de dos tramos: muslo, codo y pata
        a = C @ Vector((sx * .31, sy * .17, hz - .02)); a = M.inverted() @ a; p = Vector((sx * .34 + pas[i] + (.24 * eche * sx), sy * (.19 + .1 * eche), .06 + alz[i])); k = (a + p) / 2 + Vector((-sx * .11 * (1 - eche) + pas[i] * -.2, sy * .05, .05 + .1 * eche)); q = g + 1 + i * 2
        hueso_a(M, a, k, .058, q); hueso_a(M, k, p + Vector((0, 0, .03)), .046, q); esf(M, (p.x + .06, p.y, p.z - .02), (.115, .085, .055), 'hueso', q + 1); [esf(M, (p.x + .145, p.y + d * .045, p.z - .025), .035, 'negro', q + 1) for d in (-1, 0, 1)]
    for i in range(7): x = -.36 + i * .12; esf(C, (x, 0, hz + .12 + lomo * sen(i / 6 * math.pi)), (.075, .075, .07), 'hueso', g + 10 + i % 2); palo(C, (x, 0, hz + .15 + lomo * sen(i / 6 * math.pi)), (x - .03, 0, hz + .27 + lomo * sen(i / 6 * math.pi)), .035, 'hueso', g + 10 + i % 2, CONO)
    esf(C, (.08, 0, hz - .06), (.25, .15 if fino == 1 else .17, .14 if fino == 1 else .15), 'negro', g + 12); [pon(ARO, C @ T(x - .27, 0, hz - .03) @ G(0, math.pi / 2, 0) @ S(.56, .5, fino), 'hueso', g + 13 + i % 2) for i, x in enumerate(cos)]
    esf(C, (-.34, 0, hz + .02), (.13, .19, .13), 'hueso', g + 15); esf(C, (.34, 0, hz + .02), (.11, .2, .14), 'hueso', g + 15)
    Q = C @ T(-.44, 0, hz + .1) @ G(cola * .8, -.75, 0); [hueso_a(Q @ T(0, 0, .15 * i) @ G(0, -.18 * i, 0), (0, 0, .01), (0, 0, .13), .036 - .004 * i, g + 16) for i in range(4)]
    n0 = Vector((.38, 0, hz + .12)); H_ = C @ T(.62, 0, hz + .42 - .16 * eche) @ G(0, cab[1], cab[0]); n1 = C.inverted() @ (H_ @ Vector((-.16, 0, -.12))); palo(C, n0, n1, .085, 'hueso', g + 18); [esf(C, tuple(n0 + (n1 - n0) * k), .1, 'hueso', g + 18) for k in (.25, .7)]
    if collar: pm = n0 + (n1 - n0) * .5; pon(ARO, C @ T(*pm) @ G(0, .75, 0) @ S(.52, .52, 1.6) @ T(0, 0, -.27), 'vRojo', g + 19); esf(C, (pm.x + .16, 0, pm.z - .13), .075, 'brillo', g + 20)
    esf(H_, (-.04, 0, .05), (.27, .26, .23), 'hueso', g + 22); esf(H_, (.24, 0, -.03), (.25, .16, .13), 'hueso', g + 22); esf(H_, (.45, 0, .0), (.075, .09, .07), 'negro', g + 24)
    J = H_ @ T(.05, 0, -.13) @ G(0, .1 + .62 * boca, 0); esf(J, (.18, 0, -.03), (.25, .135, .055), 'hueso', g + 23); [palo(J, (.33 - .09 * i, s * .1, 0), (.33 - .09 * i, s * .1, .075), .028, 'roquete', g + 25, CONO) for i in range(3) for s in (-1, 1)]
    if boca > .3: esf(H_ @ T(.05, 0, -.13) @ G(0, .1 + .5 * boca, 0), (.2, 0, .015), (.2, .09, .035), 'vRojo', g + 26)
    [palo(H_, (.4 - .1 * i, s * .125, -.1), (.4 - .1 * i, s * .125, -.19), .03, 'roquete', g + 25, CONO) for i in range(3) for s in (-1, 1)]
    for s in (-1, 1):
        esf(H_, (.12, s * .15, .1), (.1, .095, .1 * max(.3, min(1, ojos if ojos != 'x' else 1))), 'negro', g + 27)
        if ojos == 'x': K = H_ @ T(.21, s * .17, .1); palo(K, (0, -.06, .06), (0, .06, -.06), .02, 'fantasma', g + 28); palo(K, (0, -.06, -.06), (0, .06, .06), .02, 'fantasma', g + 28)
        elif ojos > .4: esf(H_, (.2, s * .165, .1), (.045, .05, .06), 'alma', g + 28); esf(H_, (.235, s * .16, .12), .02, 'vClaro', g + 28)
        e0 = Vector((-.1, s * .2, .2)); e1 = Vector((-.2 - .1 * abs(orej), s * (.36 + .1 * orej), .02 + .3 * max(0, orej))); palo(H_, e0, e1, .085, 'morado', g + 29 + (s > 0)); esf(H_, tuple(e1), (.09, .1, .13), 'morado', g + 29 + (s > 0))
    esf(H_, (-.05, .11, .2), (.13, .1, .07), 'roquete', g + 21)
def huesote(M, g=70): palo(M, (0, -.34, 0), (0, .34, 0), .085, 'hueso', g); [esf(M, (x, y, 0), .125, 'hueso', g) for x in (-.09, .09) for y in (-.38, .38)]
GAL = [((.34, .3, -.36, -.3), (.0, .05, .02, .0), .02, -.06), ((.12, .04, -.14, -.02), (.0, .02, .12, .16), .08, .04), ((-.16, -.22, .2, .26), (.12, .1, .02, .04), .12, .1), ((-.3, -.24, .3, .24), (.18, .14, 0, 0), .06, .05), ((.02, .1, .02, -.06), (.2, .22, 0, .02), .05, -.04), ((.26, .34, -.2, -.24), (.12, .16, 0, 0), .06, -.1)]  # galope: patas, alza, cuerpo e inclinación
def monta(M, f, u=0, **r):  # Fémur al galope con el Rey encima
    p, a, z, i = GAL[f % 6]; femur(M, p, a, z, i, (0, .05 - i), .5 + .3 * (f % 2), .5 * ol(f, 3), 1, .55, 0, .02)
    q = M @ S(1.5) @ T(0, 0, z) @ G(0, i, 0) @ T(-.08, 0, .55) @ S(1 / 1.5); rey_bata(q, **{**dict(m1=(.42, .3, .62), m2=(.1, -.55, 1.15 + .1 * ol(f, 3)), cab=(.05 * ol(f, 6), -.05), boca=.8, ojos=1, pie=(.12, .12), alza=(.16, .16), conT=0, f=f, tilt=.08 * ol(f, 6)), **r})
def c_bata():
    B = BASE; s0 = lambda f, k=1.0: math.sin(f / 6 * TAU) * k
    for f in range(6): a = ol(f, 6); rey_bata(B @ T(0, 0, .02 * abs(a)) @ G(.05 * a, 0, 0), (.4, .4, .6 + .03 * a), (.36, -.4, .5 - .05 * a), (-.06 * a, .06), .12 if f in (2, 3) else 0, .1 if f == 4 else .62, .1 * a, (.13 * a, -.13 * a), (max(0, .09 * a), max(0, -.09 * a)), f=f); yield 'quieta', f
    for f in range(6):  # tira: el hueso, la pantufla
        q = [(.1, -.42, .8), (-.22, -.5, 1.12), (-.3, -.46, 1.22), (.62, -.12, .98), (.58, .06, .66), (.4, -.3, .5)][f]; w = [-.06, -.16, -.2, .16, .12, .02][f]; rey_bata(B @ G(0, w, [.1, .4, .45, -.3, -.24, 0][f]), (.38, .42, .56), q, (0, -w * .6), [.1, .3, .4, 1, .7, .2][f], [.62, .8, .9, 1.1, 1, .7][f], [0, .1, .1, -.1, 0, 0][f], [(0, 0), (.1, -.1), (.12, -.12), (-.1, .18), (-.06, .12), (0, 0)][f], f=f, conT=0); yield 'lanza', f
    for f in range(6):  # sujeta la correa con las dos manos, echado para atrás: el perro tira más que él
        o = ol(f, 6); t = ol(f, 3); m1, m2 = (.8 + .03 * t, .12, .8 + .03 * o), (.78 + .03 * t, -.13, .7 + .03 * o)
        M = B @ G(0, 0, .74) @ G(0, -.5 - .06 * o, 0) @ T(-.04, 0, 0); rey_bata(M, m1, m2, (0, .16 + .06 * o), 1, 1.15, -.12 + .1 * o, (.34 + .1 * max(0, t), .34 + .1 * max(0, -t)), (.05 * max(0, t), .05 * max(0, -t)), conT=0, f=f)
        palo(M, (m1[0] + .03, m1[1] + .1, m1[2]), (m2[0] + .03, m2[1] - .1, m2[2]), .06, 'vRojo', 96); [pon(CINTO, M @ T(*m) @ S(.26, .26, .5), 'vRojo', 97) for m in (m1, m2)]; yield 'correa', f
    for f in range(6):  # enredado en la correa
        a = ol(f, 6); M = B @ G(.12 * a, .07 * ol(f, 6, 1.2), .2 * a); rey_bata(M, (.2, .34, .56), (.2, -.34, .5), (.16 * a, .1), .7, 'x', .35 + .1 * a, (.05 * a, -.05 * a), conT=0, f=f)
        for i, z in enumerate((.34, .48, .62, .76)): pon(CINTO, M @ G(.1 * (-1) ** i, .06 * (-1) ** i, 0) @ T(0, 0, z - .05) @ S([1.24, 1.14, 1.02, .92][i], [1.36, 1.26, 1.14, 1.04][i], .62), 'vRojo' if 0 else 'madera', 90 + i)
        yield 'enredo', f
    for f in range(6):  # sentado en el piso, viendo pajaritos
        a = ol(f, 6); rey_bata(B @ T(-.12, 0, [-.02, -.2, -.24, -.24, -.24, -.24][f] if 0 else -.2) @ G(.06 * a, -.16, 0), (.12, .52, .3), (.12, -.52, .3), (.2 * a, -.06 + .1 * ol(f, 6, 1.5)), .5, 'x', .5, (.4, .42), (.24, .22), (1, 0), conT=0, f=f); [esf(B, (math.cos(f / 6 * TAU / 3 + i * TAU / 3) * .5, math.sin(f / 6 * TAU / 3 + i * TAU / 3) * .5, 1.72), .055, 'brillo', 95) for i in range(3)]; yield 'tumbado', f
    for f in range(6):  # sin pantuflas: el piso está helado
        k = f % 2; a = ol(f, 6); rey_bata(B @ T(0, 0, [.02, .12, .03, .02, .12, .03][f]) @ G(.1 * (1 if f < 3 else -1), 0, 0), (.3, .44, .86), (.3, -.44, .86), (-.1 if f < 3 else .1, .16), .6, 1.15, .14 * (1 if f < 3 else -1), (.12, -.04) if f < 3 else (-.04, .12), (.26, 0) if f < 3 else (0, .26), (0, 0), conT=0, f=f); yield 'descalzo', f
    P_ = G(0, 0, -.42)
    for f in range(6):  # colgado de la correa, volando de panza detrás del perro
        a = ol(f, 6); rey_bata(P_ @ T(-.55, 0, .62 + .06 * a) @ G(.12 * ol(f, 6, 1), 1.22, 0) @ T(0, 0, -.35), (.06, .15 + .03 * a, 1.72), (.06, -.13 + .03 * a, 1.76), (.1 * a, -.75), 1.1, 1.3, .1 * a, (.16 * a, -.16 * a), (.03, .03), (1, 1), conT=0, f=f); yield 'vuela', f
    for f in range(6):  # salta con los brazos arriba
        u = [-.1, .12, .2, .2, .12, -.08][f]; rey_bata(B @ T(0, 0, max(0, u)) @ S(1 + .06 * (u < 0), 1 + .06 * (u < 0), 1 - .1 * (u < 0)), (.12, .5, .5 + 2.6 * max(0, u) + .3), (.12, -.5, .5 + 2.6 * max(0, u) + .3), (0, -.12 if u > 0 else .1), .2 + 4 * max(0, u), 1.1, .1 * ol(f, 3), (.24 * (u > 0), -.16 * (u > 0)), (.06 * (u > 0), .12 * (u > 0)), conT=0, ancho=1 + max(0, u), f=f); yield 'salta', f
    for f in range(6):
        if f < 2: rey_bata(B @ T(-.08 * f, 0, 0) @ G(0, -.2 - .1 * f, 0), (.1, .52, .95), (.1, -.52, .95), (0, -.2), 1, 'x', .5, conT=0, f2=F2 and f < 1, hz=.1 * f, f=f)
        else:
            q = (f - 2) / 3; pon(BATA, B @ S(1.1 + .3 * q, 1.2 + .4 * q, .8 - .52 * q), 'vRojo', 13); pon(FALDON, B @ S(1.1 + .3 * q, 1.2 + .4 * q, .8), 'brillo', 14); craneo(B @ T(.24, 0, .82 - .42 * q) @ G(.2 * f, .1, 0), .5 * (1 - q), 'x', 0, f2=False)
            K = B @ T(.45, -.62 - .15 * q, .5 - .46 * q) @ G(.5 * (1 - q), 0, 0); corona(K, False); gorro(K @ T(0, 0, .05) @ S(.8, .8, .6), f); pantufla(B @ T(.5, .55, max(0, .5 - .55 * q)) @ G(0, 0, .6), 3); pantufla(B @ T(-.1, .8, 0) @ G(0, 0, 2.2), 8)
            for i in range(4): hueso(B @ T(.3 * math.cos(i * 1.3) + .2, .7 * sen(i * 1.9), max(.06, .7 - .5 * q - .1 * (i % 3))) @ G(0, 0, i * 1.1 + f * .5), 60 - i % 2)
        yield 'muere', f
    B = G(0, 0, -.5)
    for f in range(6): monta(B, f); yield 'monta', f
def c_femur():
    B = G(0, 0, -.5)
    for f in range(6): a = f / 6 * TAU; p = [.15 * math.sin(a), -.15 * math.sin(a), -.15 * math.sin(a), .15 * math.sin(a)]; h = [max(0, .1 * math.cos(a)), max(0, -.1 * math.cos(a)), max(0, -.1 * math.cos(a)), max(0, .1 * math.cos(a))]; femur(B, p, h, .015 * abs(math.sin(a)), .02 * math.sin(a), (.05 * math.sin(a), .1), .28 if f % 3 else .12, .6 * ol(f, 3), 1, .08 * ol(f, 3)); yield 'fem_anda', f
    for f in range(6): p, a, z, i = GAL[f]; femur(B, p, a, z, i, (0, .05 - i), .55 + .4 * (f % 2), .5 * ol(f, 3), 1.2, .6, 0, .02); yield 'fem_corre', f
    for f in range(6): a = ol(f, 3); femur(B, eche=1, cab=(.16 * a, .46 + .1 * ol(f, 3, 1)), boca=[.15, .5, .2, .45, .15, .5][f], cola=.9 * ol(f, 3), ojos=.5 if f % 3 == 2 else 1); huesote(B @ T(1.5, 0, .14) @ G(0, 0, .2 + .12 * a) @ S(1.2)); yield 'fem_roe', f
    for f in range(6): u = [.3, .8, 1, 1.05, 1, .95][f]; femur(B, (0, 0, .26, .26), (0, 0, 0, 0), -.02, -.46 * min(1, u), (.05 * ol(f, 6), -.5 * u), .15 + .55 * (u > .9), .3 * ol(f, 6), .2 if u > .7 else 1, -.2 * u); yield 'fem_aulla', f
    for f in range(6): an = f / 6 * TAU; p, a, z, i = GAL[f]; femur(G(0, 0, -.5 - an), [x * .7 for x in p], a, z, 0, (.75, .15), .8, 1.2, 1.3, .5, 0, .03); yield 'fem_cola', f
    for f in range(6): a = ol(f, 6); femur(B @ G(.1 * a, 0, .08 * a), (.12, -.12, -.1, .12), (0, 0, 0, 0), -.02, .05 * a, (.3 * a, .2 + .1 * ol(f, 6, 1)), .5, .15, 'x', -.12 * a, .3); [esf(B, (.95 + math.cos(f / 6 * TAU / 3 + i * TAU / 3) * .42, math.sin(f / 6 * TAU / 3 + i * TAU / 3) * .42, 1.95), .06, 'brillo', 99) for i in range(3)]; yield 'fem_mareo', f
    for f in range(6): q = [.5, 1, 1, .8, .4, .1][f]; femur(B @ T(-.1 * q, 0, 0), (.28 * q, .34 * q, .3 * q, .24 * q), (0, 0, 0, 0), .02, .2 * q, (.06 * ol(f, 3), .1 + .1 * q), .2, .2, 1.3, .5 * q, .2 * q); yield 'fem_frena', f
    M = B @ S(.41)  # la montura de la Plaza: 2 cuadros quieto y 6 al galope, a la medida de quien lo monta
    for f in range(2): femur(M, z=-.02 * f, cab=(.04, .06 * f), boca=.45, cola=[-.5, .5][f], ojos=1.5, orej=.05 * f, cos=(-.1, .08, .26), fino=.9); yield 'x-mont', f
    for f in range(6): p, a, z, i = GAL[f]; femur(M, [k * .85 for k in p], a, z, i * .7, (0, .05 - i * .7), .55 + .4 * (f % 2), .5 * ol(f, 3), 1.5, .6, 0, .02, cos=(-.1, .08, .26), fino=.9); yield 'x-mont', f + 2
    for f in range(6): huesote(T(0, 0, 1) @ G(f / 6 * math.pi, 0, 0)); yield 'x-huesote', f
    for f in range(6): pantufla(T(0, 0, 1) @ G(0, f / 6 * TAU, 0) @ G(0, 0, 0) @ S(1.35) @ T(-.05, 0, -.1)); yield 'x-pantufla', f
def r_bata():
    n = dict(m1=(.42, .36, .62), m2=(.34, -.42, .5))
    for f, a in enumerate((dict(boca=.2, ojos=.55), dict(boca=.9, ojos=.7, cab=(.04, -.05)), dict(boca=.5, ojos=.1, cab=(.1, -.1), tilt=.2), dict(boca=1.1, ojos=1.3, cab=(-.05, -.12), hz=.08, tilt=.3), dict(boca=.3, ojos=1, f2=True, cab=(0, .08)), dict(boca=1.1, ojos=1.1, f2=True, cab=(.05, -.04), hz=.03))): rey_bata(BASE, **{'f2': False, 'f': f, **n, **a}); yield 'cara', f
def todo():
    if RET: yield from r_bata(); return
    yield from c_bata()
    if FASE == '1': yield from c_femur()
S_ = os.environ.get('SOLO', '').split(',')
for n, f in todo():
    if S_ != [''] and n not in S_ and f'{n}{f}' not in S_: [bpy.data.objects.remove(o) for o, *_ in obs]; obs.clear(); continue
    cuadro(f'{n}{f}')
