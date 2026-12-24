# El cortejo: Don Largo, el enterrador de la Cripta. Un gusano de huesos con sombrero de copa que lleva faroles, un ataúd a cuestas y una pala por cola; con ella deja las lápidas.
# Cuando se parte en dos, del ataúd sale Don Corto, su socio, con bombín. Uso: python3 -B gusano.py <gusano|retrato|lapida> lado <carpeta>/<lo mismo>   (SOLO=cab_e,ataud_s dibuja solo eso)
# Después: python3 -B gusano.py bajar <carpeta> ../../public/jornada/calabozo/jefes
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); exec(open(ME + '/base.py').read())
DIRS = ['s', 'se', 'e', 'ne', 'n']; TIPOS = {'cab': 7, 'traje': 4, 'costilla': 4, 'farol': 4, 'ataud': 7, 'pala': 7, 'cab2': 7, 'cab3': 7}; LISO = {'muere': 6, 'muere2': 6}
if sys.argv[1] == 'bajar':
    D, O = sys.argv[2:4]; exec(pixel(D, 80, 80)); from PIL import Image
    o = Image.new('RGBA', (W * 7, H * (len(TIPOS) * 5 + 2)))
    for i, (t, n) in enumerate(TIPOS.items()):
        for k, d in enumerate(DIRS):
            for f in range(n):
                if os.path.exists(f'{D}/gusano/{t}_{d}{f}_i.png'): o.paste(bajar(f'{D}/gusano/{t}_{d}{f}'), (f * W, (i * 5 + k) * H))
    for i, (t, n) in enumerate(LISO.items()): [o.paste(bajar(f'{D}/gusano/{t}{f}'), (f * W, (len(TIPOS) * 5 + i) * H)) for f in range(n) if os.path.exists(f'{D}/gusano/{t}{f}_i.png')]
    o.save(O + '/gusano.png', optimize=True)
    if os.path.isdir(D + '/lapida'):
        W, H = 48, 56; o = Image.new('RGBA', (W * 4, H * 4)); [o.paste(bajar(f'{D}/lapida/l{k}_{f}'), (f * W, k * H)) for k in range(4) for f in range(4)]; o.save(O + '/lapidas.png', optimize=True)
    if os.path.isdir(D + '/retrato'):
        W, H = 75, 80; o = Image.new('RGBA', (900, 160)); [o.paste(bajar(f'{D}/retrato/cara{f}').resize((150, 160), 0), (f * 150, 0)) for f in range(6) if os.path.exists(f'{D}/retrato/cara{f}_i.png')]; o.save(O + '/gusano-caras.png', optimize=True)
    sys.exit()
QUE = sys.argv[1]; RET = QUE == 'retrato'; exec(modelo({'gusano': '80, 80, (40, 62), 33', 'retrato': '75, 80, (36, 88), 47', 'lapida': '48, 56, (24, 44), 30'}[QUE]))
COST = torno([(.3, -.05), (.385, -.03), (.385, .03), (.3, .05)]); ALA = torno([(.001, 0), (.42, -.01), (.45, .02), (.42, .05), (.001, .06)]); COPA = torno([(.27, 0), (.265, .2), (.29, .46), (.31, .5), (.001, .5)]); CINTA = torno([(.272, .02), (.29, .03), (.29, .13), (.272, .14)]); BOMBIN = torno([(.3, 0), (.31, .1), (.27, .22), (.17, .3), (.001, .33)])
ANILLO = torno([(.8, -.12), (1, -.1), (1, .1), (.8, .12), (.8, -.12)], 16)
def dientes(M, x, z, r, n=5, g=0, al=.1): [cubo(M, (x - .035 * abs(i), i * r, z), (.07, r * .82, al), 'roquete', g + abs(i) % 2) for i in range(-(n // 2), n // 2 + 1)]
def copa(M, g=60):  # sombrero de copa, algo aplastado
    pon(ALA, M, 'luto', g); pon(COPA, M @ T(0, 0, .04) @ G(.05, -.06, 0), 'luto', g + 1); pon(CINTA, M @ T(0, 0, .04) @ G(.05, -.06, 0) @ S(1.02), 'vRojo', g + 2)
def bombin(M, g=64): pon(ALA, M @ S(.92, .92, 1), 'cuero', g); pon(BOMBIN, M @ T(0, 0, .04), 'cuero', g + 1); pon(CINTA, M @ T(0, 0, .02) @ S(1.09, 1.09, .8), 'vAmbar', g + 2)
def cabeza(M, boca=0, q=1, ojos=1, cab=(0, 0), som=0, f=0, g=30):  # q 1: Don Largo, de cara larga y monóculo; 2: Don Corto, ancho y con bigote; 3: Don Corto con los dos sombreros
    an, al = (1, 1) if q == 1 else (1.16, .82); H_ = M @ T(.04, 0, .74 if q == 1 else .66) @ G(cab[0], cab[1], 0)
    esf(H_, (-.04, 0, .1), (.42, .4 * an, .36), 'hueso', g); esf(H_, (.16, 0, -.13), (.3, .27 * an, .24 * al), 'hueso', g)
    J = H_ @ T(.08, 0, -.26 * al) @ G(0, .1 + .55 * boca, 0); esf(J, (.17, 0, -.1 - .06 * boca), (.25, .25 * an, .12), 'hueso', g + 1); esf(J, (.16, 0, .0), (.2, .19 * an, .07 + .07 * boca), 'negro', g + 2); dientes(J, .37, -.01, .092 * an, 5, g + 3, .09)
    dientes(H_, .41, -.29 * al, .092 * an, 5, g + 5, .11); palo(H_, (.44, 0, -.02), (.47, 0, -.12), .06, 'negro', g + 7)
    for s in (-1, 1):
        y = s * .185 * an; esf(H_, (.31, y, .08), (.13, .135, .15 * al), 'negro', g + 8)
        if ojos == 'x': K = H_ @ T(.44, y, .08); palo(K, (0, -.07, .07), (0, .07, -.07), .024, 'vAmbar', g + 9); palo(K, (0, -.07, -.07), (0, .07, .07), .024, 'vAmbar', g + 9)
        else: esf(H_, (.43, y * .96, .07), (.05, .058, .07 * ojos), 'vAmbar' if s > 0 or q == 2 else 'fatuo', g + 9); esf(H_, (.475, y * .96 - .015, .1), .025, 'vClaro', g + 10)
        esf(H_, (.3, s * .29 * an, -.09), (.12, .08, .07), 'hueso', g)  # pómulos
        if q == 1: palo(H_, (.42, s * .08, .25), (.34, s * .3, .33 if s < 0 else .27), .035, 'luto', g + 11)
        else: palo(H_, (.45, s * .05, .2), (.35, s * .33, .27), .05, 'cuero', g + 11); palo(H_, (.47, s * .02, -.13), (.42, s * .28, -.22), .075, 'cuero', g + 12); palo(H_, (.42, s * .27, -.22), (.36, s * .42, -.1), .045, 'cuero', g + 12)
    if q in (1, 3): pon(ANILLO, H_ @ T(.45, -.185 * an, .08) @ G(0, math.pi / 2, 0) @ S(.165, .165, .22), 'brillo', g + 13); palo(H_, (.42, -.33 * an, .02), (.2, -.42 * an, -.34), .02, 'brillo', g + 13)
    C = H_ @ T(-.06, .02, .39 if q == 1 else .34) @ G(.1 + som, -.12, 0)
    copa(C) if q == 1 else bombin(C)
    if q == 3: copa(C @ T(0, .03, .33) @ G(-.2, .1, 0) @ S(.92))
def manito(M, x, y, z, s, sw, up, g, mat='hueso'):
    p = (x + sw, s * (y + .19), .06 + up); palo(M, (x, s * y, z), (x + sw * .4, s * (y + .2), z * .72 + up * .5), .05, mat, g); palo(M, (x + sw * .4, s * (y + .2), z * .72 + up * .5), p, .042, 'hueso', g); esf(M, p, (.08, .07, .045), 'hueso', g + 1)
    for i in (-1, 0, 1): palo(M, (p[0] + .05, p[1] + i * .045, p[2]), (p[0] + .15, p[1] + i * .075, .025 + up), .024, 'hueso', g + 1)
def pasos(M, f, y=.3, z=.4, x=0, g=1, mat='hueso'):
    for s in (-1, 1): a = f / 4 * TAU + (0 if s > 0 else math.pi); manito(M, x, y, z, s, .15 * math.sin(a), max(0, .11 * math.cos(a)), g + (s > 0) * 2, mat)
def costillas(M, f=0, k=1, sin_espina=0, g=8):
    esf(M, (0, 0, .47), (.27 * k, .29 * k, .28 * k), 'negro', g)
    for i, x in enumerate((-.24, 0, .24)): pon(COST, M @ T(x * k, 0, .46) @ G(0, math.pi / 2 + .28, 0) @ S((.92 if x else 1.06) * k, (.96 if x else 1.08) * k, 1.25), 'hueso', g + 1 + i)
    palo(M, (-.34 * k, 0, .8 * (.5 + k / 2)), (.34 * k, 0, .8 * (.5 + k / 2)), .085, 'hueso', g + 4)
    if not sin_espina: [palo(M, (x * k, 0, .84), (x * k - .1, 0, 1.06), .075, 'hueso', g + 5, CONO) for x in (-.2, .06)]
def traje(M, f):
    pasos(M, f, .33, .5, .06, 1, 'luto'); esf(M, (-.02, 0, .52), (.36, .39, .37), 'luto', 8); esf(M, (.18, 0, .6), (.24, .2, .3), 'roquete', 9)
    for s in (-1, 1): palo(M, (.3, s * .2, .84), (.36, s * .1, .36), .085, 'luto', 10); pon(CONO, M @ T(.42, s * .11, .72) @ G(s * math.pi / 2, 0, 0) @ S(.09, .06, .2), 'vRojo', 11); palo(M, (-.28, s * .12, .5), (-.6, s * .2, .16 + .04 * sen(f / 4 * TAU + s)), .12, 'luto', 12, CONO); esf(M, (.38, s * .02, .5 - .14 * (s > 0)), .035, 'brillo', 14)
    esf(M, (.44, 0, .72), .055, 'vRojo', 13)
def farol(M, f):
    pasos(M, f); costillas(M, f, 1, 1); a = .22 * ol(f, 4); M = M @ T(0, 0, -.12) @ S(1.24); palo(M, (0, 0, .8), (0, 0, 1.42), .045, 'madera', 20); palo(M, (0, 0, 1.4), (.26, 0, 1.46), .04, 'madera', 20)
    K = M @ T(.26, 0, 1.44) @ G(a, a * .6, 0); palo(K, (0, 0, 0), (0, 0, -.1), .02, 'plomo', 21); pon(CONO, K @ T(0, 0, -.14) @ S(.17, .17, .14), 'plomo', 22); esf(K, (0, 0, -.33), (.125, .125, .16), 'vAmbar', 23); esf(K, (.03, 0, -.33), (.11, .08, .11), 'vClaro', 24)
    for i in range(4): an = i * TAU / 4 + .4; palo(K, (math.cos(an) * .13, math.sin(an) * .13, -.2), (math.cos(an) * .13, math.sin(an) * .13, -.48), .022, 'plomo', 25)
    esf(K, (0, 0, -.5), (.15, .15, .035), 'plomo', 26)
CAJA = [(-.5, -.15), (-.5, .15), (.2, .27), (.5, .16), (.5, -.16), (.2, -.27)]
def tapaA(M, h, mat, g, k=1):  # hexágono de ataúd acostado, con la cabecera hacia adelante
    pon(placa([(y * k, x * k) for x, y in CAJA], 0, h), M @ G(0, -math.pi / 2, 0) @ G(0, 0, math.pi), mat, g)
def ataud(M, f, abre=0):
    pasos(M, f); esf(M, (0, 0, .42), (.3, .3, .26), 'negro', 8); [pon(COST, M @ T(x, 0, .42) @ G(0, math.pi / 2, 0) @ S(.92, .92, 1.1), 'hueso', 9 + i) for i, x in enumerate((-.22, 0, .22))]
    K = M @ T(0, 0, .7 + .015 * ol(f, 4)) @ G(.05 * ol(f, 4), 0, 0) @ S(1.14); tapaA(K, .3, 'madera', 15); tapaA(K @ T(0, 0, .29), .03, 'negro' if abre else 'madera', 16, .9)
    if abre: cabeza(K @ T(.02, 0, -.6 + .56 * abre) @ S(.74), .3 * abre, 2, 1, f=f)
    L = K @ T(0, .3, .3) @ G(-1.9 * abre, 0, 0) @ T(0, -.3, 0); tapaA(L, .08, 'cuero', 60, 1.06); cubo(L, (.06, 0, .1), (.5, .07, .05), 'brillo', 61); cubo(L, (.16, 0, .1), (.07, .24, .05), 'brillo', 61)
def pala(M, f, plan=0):  # plan: 0 arrastra; 1 la levanta; 2 la clava
    pasos(M, f, .2, .32, .1); costillas(M @ T(.1, 0, -.08), f, .74); cadena(M, [(-.2, 0, .5), (-.36, 0, .46)], [.1, .08], 'hueso', 14)
    K = M @ T(-.34, 0, .46) @ G(0, [.2 + .05 * ol(f, 4), 1.05, -.12][plan], 0); palo(K, (0, 0, 0), (-.5, 0, 0), .05, 'madera', 16); pon(placa([(-.2, -.02), (-.23, .3), (0, .56), (.23, .3), (.2, -.02), (0, .06)], -.03, .03), K @ T(-.46, 0, 0) @ G(0, -math.pi / 2, 0), 'acero', 17); palo(K, (-.42, 0, 0), (-.62, 0, .02), .07, 'plomo', 18)
def todo():
    for d in DIRS:
        B = G(0, 0, {'s': -1.5, 'se': -1.02, 'e': -.56, 'ne': .62, 'n': 1.57}[d])  # la cara siempre se deja ver un poco
        for q in (1, 2, 3):
            n = 'cab' + ('' if q == 1 else str(q))
            for f in range(4): a = ol(f, 4); cabeza(B @ T(.03 * a, 0, .02 * abs(a)), .16 + .12 * abs(ol(f, 4, .7)), q, 1, (.05 * a, .02), .04 * a, f); pasos(B, f, .24, .34, -.1) if q > 1 else None; yield n + '_' + d, f
            for f in range(3): cabeza(B @ T([-.06, .1, .08][f], 0, [.02, .06, .03][f]), [.5, 1.25, 1.05][f], q, [.7, 1.3, 1.15][f], (0, [.08, -.16, -.1][f]), [.02, -.16, -.1][f], f); yield n + '_' + d, 4 + f
        B = G(0, 0, {'s': -1.57, 'se': -.86, 'e': -.4, 'ne': .74, 'n': 1.57}[d])
        for f in range(4): traje(B, f); yield 'traje_' + d, f
        for f in range(4): pasos(B, f); costillas(B, f); yield 'costilla_' + d, f
        for f in range(4): farol(B, f); yield 'farol_' + d, f
        for f in range(4): ataud(B, f); yield 'ataud_' + d, f
        for f in range(3): ataud(B, f, [.35, .72, .9][f]); yield 'ataud_' + d, 4 + f
        for f in range(4): pala(B, f); yield 'pala_' + d, f
        for f in range(3): pala(B, f, [1, 2, 2][f]); yield 'pala_' + d, 4 + f
    for q in (1, 3):  # se desarma: el cráneo rueda y el sombrero cae después
        for f in range(6):
            u = f / 5; z = [.0, .14, .04, -.16, -.2, -.2][f]; B = G(0, 0, -.8); C = B @ T(.1 * f, 0, z) @ G(.32 * f * (f < 5) + 1.3 * (f == 5), .12 * f, 0) @ T(0, 0, -.0)
            cabeza(C, [1, 1.2, .8, .5, .3, .2][f], q, 'x'); yield 'muere' + ('' if q == 1 else '2'), f
def lapidas():
    L = [[(-.34, 0), (-.34, .62), (-.24, .82), (0, .92), (.24, .82), (.34, .62), (.34, 0)], [(-.3, 0), (-.3, .86), (0, 1.06), (.3, .86), (.3, 0)], [(-.13, 0), (-.13, .5), (-.36, .5), (-.36, .74), (-.13, .74), (-.13, 1.04), (.13, 1.04), (.13, .74), (.36, .74), (.36, .5), (.13, .5), (.13, 0)], [(-.36, 0), (-.36, .7), (-.2, .7), (-.2, .84), (.2, .84), (.2, .7), (.36, .7), (.36, 0)]]
    ROTA = [[(-.34, 0), (-.34, .62), (-.24, .82), (-.06, .9), (.02, .6), (.2, .5), (.34, .3), (.34, 0)], [(-.3, 0), (-.3, .4), (-.12, .62), (-.08, .98), (0, 1.06), (.3, .86), (.3, 0)], [(-.13, 0), (-.13, .5), (-.36, .5), (-.36, .74), (-.13, .74), (-.05, .8), (.06, .7), (.13, .5), (.13, 0)], [(-.36, 0), (-.36, .7), (-.2, .7), (-.2, .84), (0, .76), (.08, .5), (.36, .42), (.36, 0)]]
    B = G(0, 0, -1.42); M = B @ G(0, -.06, 0)
    for k in range(4):
        for f in range(4):
            g = 1; R = random.Random(k * 9 + 3); cubo(B, (0, 0, .05), (.42, .92, .12), 'losa' if k % 2 else 'piedra', g)
            for i in range(5): esf(B, (R.uniform(.05, .3), R.uniform(-.46, .46), .03), (.13, .13, .07), 'tierra', 2)
            if f == 3:
                pon(placa([(-.32, 0), (-.3, .2), (-.12, .12), (.02, .26), (.14, .1), (.32, .16), (.34, 0)], -.1, .1), M, 'losa', 3)
                for i in range(6): a = R.uniform(0, TAU); r = R.uniform(.3, .62); pon(ESQ_, B @ T(math.cos(a) * r * .8, math.sin(a) * r, .07) @ G(a, a, 0) @ S(R.uniform(.07, .13)), 'losa', 4 + i % 2)
                yield f'l{k}_', f; continue
            P_ = L[k] if f < 2 else ROTA[k]; pon(placa(P_, -.1, .1), M, 'losa', 3); cy = 0; en = [(y * .74, .1 + z * .78) for y, z in P_]
            if k != 2 and f < 2: pon(placa(en, .1, .115), M, 'piedra', 4); 
            if k == 0: esf(M, (.12, 0, .6), (.04, .12, .11), 'losa', 5); [esf(M, (.16, s * .05, .61), (.02, .03, .035), 'negro', 6) for s in (-1, 1)]; [cubo(M, (.14, 0, z), (.02, w, .035), 'negro', 7) for z, w in ((.38, .34), (.28, .24))]
            if k == 1 and f < 2: palo(M, (.13, 0, .34), (.13, 0, .78), .035, 'losa', 5); palo(M, (.13, -.12, .64), (.13, .12, .64), .035, 'losa', 5); cubo(M, (.13, 0, .2), (.02, .3, .035), 'negro', 7)
            if k == 2: esf(M, (.12, 0, .62), (.04, .08, .08), 'verde', 5)
            if k == 3: [cubo(M, (.13, 0, z), (.02, w, .035), 'negro', 7) for z, w in ((.58, .4), (.46, .3), (.34, .4))]
            for i in range(3): esf(M, (.08, R.uniform(-.3, .3), R.uniform(.02, .16)), (.07, .12, .07), 'verde', 8)  # musgo
            if f: C = [(.12, .02), (.12, .3)] ; q = [(.135, R.uniform(-.2, .0), .86 if k != 2 else .95), (.135, .04, .62), (.135, -.09, .46), (.135, .07, .24)]; cadena(M, q, .022, 'negro', 9)
            if f == 2: cadena(M, [(.135, -.09, .46), (.135, -.26, .34)], .02, 'negro', 9); [pon(ESQ_, B @ T(R.uniform(.2, .42), R.uniform(.1, .5), .06) @ G(i, i, 0) @ S(.1), 'losa', 10) for i in range(3)]
            yield f'l{k}_', f
def retratos():
    B = G(0, 0, -1.15)
    for f, a in enumerate((dict(boca=.12), dict(boca=.7, cab=(.05, -.05)), dict(boca=.05, ojos=.45, cab=(-.08, .1)), dict(boca=1.2, ojos=1.35, cab=(-.05, -.14), som=-.25), dict(boca=.2, q=2, ojos=.8), dict(boca=.9, q=2, cab=(.05, -.05)))):
        z = .74 if a.get('q') == 2 else .7; traje(B @ T(-.05, 0, .06), 0); cabeza(B @ T(.06, 0, z - .06), **a); yield 'cara', f
ESQ_ = ESQ if 'ESQ' in globals() else ESF
dibuja({'gusano': todo, 'lapida': lapidas, 'retrato': retratos}[QUE]())
