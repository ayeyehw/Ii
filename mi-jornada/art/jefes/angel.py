# Vitriel, el ángel del rosetón: el segundo jefe de la Catedral. Porcelana, plomo y vidrio de colores; el halo es un rosetón. Al quebrarse las alas queda por dentro: oscuro, con un ojo solo y un pedazo de vidrio por espada.
# Uso: python3 -B angel.py <angel|retrato|cosas> lado <carpeta>/<lo mismo>   (SOLO=quieta,cae3 dibuja solo eso)
# Después: python3 -B angel.py bajar <carpeta> ../../public/jornada/calabozo/jefes
import os, sys
ME = os.path.dirname(os.path.abspath(__file__)); exec(open(ME + '/base.py').read())
FILAS = ['quieta', 'abre', 'alza', 'llama', 'cae', 'quiebra', 'quieta2', 'corre', 'tajo', 'astillas', 'mareo', 'muere']
if sys.argv[1] == 'bajar':
    D, O = sys.argv[2:4]; exec(pixel(D, 184, 152)); from PIL import Image
    o = Image.new('RGBA', (W * 6, H * len(FILAS))); [o.paste(bajar(f'{D}/angel/{a}{f}'), (f * W, j * H)) for j, a in enumerate(FILAS) for f in range(6) if os.path.exists(f'{D}/angel/{a}{f}_i.png')]; o.save(O + '/angel.png', optimize=True)
    if os.path.isdir(D + '/retrato'):
        W, H = 75, 80; o = Image.new('RGBA', (900, 160)); [o.paste(bajar(f'{D}/retrato/cara{f}').resize((150, 160), 0), (f * 150, 0)) for f in range(6) if os.path.exists(f'{D}/retrato/cara{f}_i.png')]; o.save(O + '/angel-caras.png', optimize=True)
    if os.path.isdir(D + '/cosas'):
        W, H = 64, 96; n = [f'marco{f}' for f in range(3)]; o = Image.new('RGBA', (W * 3, H)); [o.paste(bajar(f'{D}/cosas/{a}'), (i * W, 0)) for i, a in enumerate(n) if os.path.exists(f'{D}/cosas/{a}_i.png')]; o.save(O + '/vitrales.png', optimize=True)
    sys.exit()
QUE = sys.argv[1]; RET = QUE == 'retrato'; exec(modelo({'angel': '184, 152, (92, 122), 32', 'retrato': '75, 80, (37, 96), 37', 'cosas': '64, 96, (32, 84), 24'}[QUE]))
COL = ['vAzul', 'vRojo', 'vClaro', 'zafiro', 'vAzul', 'vRojo', 'vClaro']
TUNICA = torno([(.001, -.02), (.05, 0), (.12, .14), (.2, .42), (.25, .72), (.2, .98), (.17, 1.1), (.2, 1.24), (.17, 1.36), (.001, 1.4)]); ANILLO = torno([(.88, -.1), (1, -.1), (1, .1), (.88, .1), (.88, -.1)], 24)
def hoja(w, l, x0, x1, n=5):  # pluma: gota larga, punta hacia arriba
    L = [(w * math.sin(math.pi * (i / n) ** .8) * (1 if i < n else 0), l * i / n) for i in range(n + 1)]; return placa([(-a, b) for a, b in L] + [(a, b) for a, b in L[::-1]][1:-1], x0, x1)
PLO = hoja(.2, 1, -.05, .02); VID = [placa([(-.09, .05), (-.15, .3), (.15, .3), (.09, .05)], .02, .06), placa([(-.155, .34), (-.155, .6), (.155, .6), (.155, .34)], .02, .06), placa([(-.15, .64), (-.1, .8), (0, .95), (.1, .8), (.15, .64)], .02, .06)]
def pluma(M, l, an, mats, g, roto=0):  # tres vidrios por pluma, con el plomo entre medio
    K = M @ S(1, an, l); pon(PLO, K, 'plomo', g)
    for i in range(3):
        if roto < .3 + .3 * (2 - i): pon(VID[i], K, mats[i], g + 1 + i % 2)
def ala(M, s, ab=1, bat=0, roto=0, g=10):  # el hueso sube y se abre; las plumas largas salen de la punta y las cortas cuelgan
    M = M @ T(-.12, s * .13, 1.2) @ G(-s * (bat * .5 - .32 * (1 - ab)), 0, 0); co, mu = Vector((0, s * (.3 + .28 * ab), .3 + .16 * ab)), Vector((0, s * (.42 + .62 * ab), .36 + .3 * ab)); cs, cm = Vector((0, 0, 0)), 0
    for i in range(7):  # largas
        an = 2.95 - (2.95 - (.72 + .31 * i)) * (.25 + .75 * ab) + bat * .16 * (3 - i) / 3; l = [1.16, 1.34, 1.42, 1.38, 1.26, 1.1, .94][i] * (1 - .32 * roto * (i % 3 == 1)); q = mu.lerp(co, max(0, i - 3) / 5)
        pluma(M @ T(-.02 * i, q.y, q.z) @ G(-s * an, 0, 0), l, 1.05, ['vClaro', 'vRojo' if i % 2 == 0 else 'vAzul', 'zafiro' if i % 2 else 'vAzul'], g + (i % 4) * 3, roto * [1.0, .4, 1.1, .7, 1, .5, 1][i])
    for i in range(4):  # cortas
        q = co.lerp(cs, i / 4.6); pluma(M @ T(.05, q.y, q.z) @ G(-s * (2.62 + .13 * i - .1 * bat), 0, 0), [.92, .84, .72, .56][i] * (1 - .3 * roto), .92, ['fantasma', 'vAmbar' if i % 2 == 0 else 'vClaro', 'zafiro'], g + 12 + (i % 2) * 3, roto * [.6, 1, .5, .9][i])
    cadena(M, [tuple(cs), tuple(co + Vector((.08, 0, .03))), tuple(mu + Vector((.08, 0, .03)))], [.085, .085, .07], 'brillo', g + 19); esf(M, tuple(mu + Vector((.12, 0, .04))), (.08, .11, .11), 'vRojo', g + 20); esf(M, tuple(co + Vector((.12, 0, .04))), (.07, .09, .09), 'vAzul', g + 21)
def halo(M, gi=0, roto=0, g=44):  # el rosetón, detrás de la cabeza
    K = M @ T(-.2, 0, .1) @ G(0, math.pi / 2 - .1, 0) @ S(1.2) @ G(0, 0, gi); pon(ANILLO, K @ S(.5, .5, .4), 'brillo', g); pon(ANILLO, K @ S(.24, .24, .4), 'brillo', g)
    for i in range(8):
        if roto and i in (1, 2, 5): continue
        a = i * TAU / 8; c, s = math.cos(a), math.sin(a); esf(K, (c * .35, s * .35, .0), (.115, .115, .035), ['vAzul', 'vRojo'][i % 2], g + 1 + i % 6); palo(K, (c * .46, s * .46, 0), (c * .62, s * .62, 0), .05, 'brillo', g + 8, CONO)
def cara_(H_, ojos=0, boca=0, osc=0, g=54):  # máscara lisa: ojos cerrados, lágrima de vidrio
    esf(H_, (0, 0, 0), (.24, .235, .29), 'noche' if osc else 'porcelana', g); esf(H_, (-.09, 0, .05), (.24, .27, .29), 'noche' if osc else 'brillo' if 0 else 'fantasma', g + 1)
    for s in (-1, 1):
        cadena(H_, [(.0, s * .25, .12), (-.06, s * .33, -.12), (-.1, s * .3, -.42), (-.12, s * .2, -.62)], [.1, .1, .075, .035], 'noche' if osc else 'fantasma', g + 2)  # pelo liso
        if osc and s > 0: esf(H_, (.215, s * .1, .02), (.03, .06, .075), 'negro', g + 4); esf(H_, (.235, s * .1, .02), (.03, .045, .06), 'vRojo', g + 5); esf(H_, (.262, s * .1, .03), (.012, .018, .03), 'vClaro', g + 6)
        elif osc: pon(placa([(-.16, -.2), (-.14, .22), (.02, .2), (-.02, .04), (.05, -.06), (-.02, -.18)], 0, .04), H_ @ T(.215, -.06, .0), 'porcelana', g + 3); cadena(H_, [(.265, -.17, .01), (.27, -.11, -.02), (.27, -.06, .01)], .018, 'negro', g + 4)
        elif ojos < .5: cadena(H_, [(.21, s * .17, .02), (.24, s * .11, -.015), (.245, s * .05, .015)], .018, 'negro', g + 4)
        else: esf(H_, (.215, s * .1, .02), (.03, .055, .07 * ojos), 'vAmbar', g + 5); esf(H_, (.24, s * .1, .02), (.012, .02, .035), 'vClaro', g + 6)
        if not osc: esf(H_, (.215, s * .115, -.09), (.02, .022, .04), 'vAzul', g + 5)
    if boca: esf(H_, (.215, 0, -.16), (.02, .045 + .02 * boca, .03 + .04 * boca), 'negro', g + 7)
    else: palo(H_, (.225, -.035, -.155), (.225, .035, -.155), .014, 'vRojo', g + 7)
    if not osc: pon(ANILLO, H_ @ T(-.02, 0, .15) @ G(0, -.12, 0) @ S(.262, .262, .22), 'brillo', g + 8); esf(H_, (.24, 0, .185), (.03, .04, .055), 'vRojo', g + 6)
def brz(M, s, h, mat, g=46, mano='porcelana'): a = Vector((.02, s * .2, 1.24)); h = Vector(h); c = (a + h) / 2 + Vector((-.03, s * .1, -.04)); palo(M, a, c, .075, mat, g); esf(M, tuple(c), .08, mat, g); palo(M, c, h, .1, mat, g, CONO); esf(M, tuple(h), .065, mano, g + 1); [palo(M, h, h + Vector((.07, i * .035, .05)), .022, mano, g + 1) for i in (-1, 0, 1)]
def cuerpo(M, osc=0, vuelo=0, g=34):
    t, d = ('noche', 'morado') if osc else ('porcelana', 'brillo'); pon(TUNICA, M @ G(0, vuelo, 0), t, g)
    for i in range(6): a = i * TAU / 6 + .5; cadena(M @ G(0, vuelo, 0), [(math.cos(a) * .19, math.sin(a) * .19, .98), (math.cos(a) * .25, math.sin(a) * .25, .7), (math.cos(a) * .19, math.sin(a) * .19, .38), (math.cos(a) * .1, math.sin(a) * .1, .1)], .018, d, g + 1)
    pon(ANILLO, M @ T(0, 0, 1.02) @ S(.205, .205, .5), d, g + 2); esf(M, (.17, 0, 1.2), (.05, .075, .1), 'vRojo' if osc else 'vAzul', g + 3); pon(ANILLO, M @ T(0, 0, 1.36) @ S(.17, .17, .3), d, g + 2)
def angel(M, m1=(.3, .42, .95), m2=(.3, -.42, .95), ab=1, bat=0, cab=(0, 0), ojos=0, boca=0, gi=0, osc=0, roto=0, vuelo=0, z=.18, hal=1, f=0):
    M = M @ T(0, 0, z); [ala(M, s, ab, bat, roto, 10 if s > 0 else 11) for s in (-1, 1)] if roto < 1.5 else None; cuerpo(M, osc, vuelo); mt = 'noche' if osc else 'porcelana'; brz(M, 1, m1, mt); brz(M, -1, m2, mt, 48)
    H_ = M @ T(.03, 0, 1.68) @ G(cab[0], cab[1], 0); (halo(H_ @ T(0, 0, .06), gi, osc or roto > .5) if hal else None); cara_(H_, ojos, boca, osc)
ESPADA = placa([(-.03, 0), (-.13, .22), (-.07, .7), (.06, 1.18), (.12, .6), (.09, .2), (.03, 0)], -.035, .035)
def oscuro(M, arma=None, m1=(.3, .34, .8), m2=(.3, -.34, .8), cab=(0, 0), pie=(0, 0), incl=0, boca=0, capa=0, z=0, f=0):  # sin alas, con los pies en el suelo
    for i, s in enumerate((-1, 1)): palo(M, (0, s * .09, .6 + z), (pie[i], s * .13, .08 + max(0, z)), .06, 'noche', 1 + i); esf(M, (pie[i] + .06, s * .13, .05 + max(0, z)), (.12, .07, .05), 'porcelana', 3)
    P_ = M @ T(0, 0, z) @ G(0, incl, 0); pon(torno([(.34, .3), (.36, .34), (.22, .8), (.17, 1.02), (.2, 1.16), (.16, 1.3), (.001, 1.34)]), P_, 'noche', 34)
    for i in range(7): a = i * TAU / 7 + .2; pon(placa([(-.1, .06), (0, -.24 - .06 * (i % 2)), (.1, .06)], -.02, .02), P_ @ T(math.cos(a) * .34 - capa * .2, math.sin(a) * .34, .34) @ G(0, capa * .6, 0) @ G(0, 0, a), 'morado' if i % 2 else 'noche', 35 + i % 2)
    esf(P_, (.17, 0, 1.12), (.05, .075, .1), 'vRojo', 37); [brz(P_ @ T(0, 0, -.08), s, h, 'noche', 46 + (s < 0) * 2) for s, h in ((1, m1), (-1, m2))]
    for s in (-1, 1):  # muñones de plomo
        for i in range(4): an = .5 + .5 * i; pon(PLO, P_ @ T(-.12, s * .12, 1.12) @ G(-s * an, 0, 0) @ S(1, .5, [.62, .84, .5, .7][i]), 'plomo', 10 + i); (pon(VID[0], P_ @ T(-.1, s * .12, 1.12) @ G(-s * an, 0, 0) @ S(1, .6, .9), ['zafiro', 'vRojo'][i // 2], 16 + i) if i % 2 else None)
    if arma is not None: pon(ESPADA, P_ @ arma, 'vClaro', 30); pon(ESPADA, P_ @ arma @ T(.03, .02, .1) @ S(1, .5, .7), 'vAzul', 31)
    H_ = P_ @ T(.04, 0, 1.6) @ G(cab[0], cab[1], 0); halo(H_ @ T(0, 0, .06), .3, 1); cara_(H_, 1, boca, 1)
def todo():
    B = G(0, 0, -1.22)
    for f in range(6): a = ol(f, 6); angel(B, (.3 + .02 * a, .42, .98 + .03 * a), (.3 + .02 * a, -.42, .98 + .03 * a), .9 + .06 * a, .14 * a, (0, .06), gi=f * TAU / 48, z=.2 + .05 * a, f=f); yield 'quieta', f
    for f in range(6):  # abre las alas de golpe: salen las plumas en espiral
        u = [.1, .0, 1, 1.1, 1.05, .95][f]; angel(B, (.2 + .1 * u, .3 + .5 * u, .9 + .35 * u), (.2 + .1 * u, -.3 - .5 * u, .9 + .35 * u), .35 + .75 * u, .3 * (u - .6), (0, .14 - .24 * u), ojos=u > .5, boca=u > .5, gi=f * TAU / 16, z=.14 + .16 * u, f=f); yield 'abre', f
    for f in range(6):  # sube con los brazos en alto: llueven plumas
        u = [.2, .6, 1, 1, 1, .7][f]; a = ol(f, 6); angel(B, (.2, .42 - .1 * u, 1.0 + .85 * u), (.2, -.42 + .1 * u, 1.0 + .85 * u), 1.1, .55 * u + .1 * a, (0, -.26 * u), gi=f * TAU / 24, z=.24 + .22 * u, f=f); yield 'alza', f
    for f in range(6):  # junta las manos y abre un charco de luz
        u = [.3, .8, 1, 1, 1, .5][f]; a = ol(f, 6); angel(B, (.4, .42 - .34 * u, .98 + .1 * u), (.4, -.42 + .34 * u, .98 + .1 * u), .8, -.1 + .05 * a, (0, .22 * u), gi=f * TAU / 48, z=.2 + .03 * a, f=f); esf(B, (.52, 0, 1.36), .1 * u, 'vClaro', 60); esf(B, (.5, 0, 1.36), .15 * u, 'vAmbar', 61); yield 'llama', f
    for f in range(6): a = ol(f, 6); angel(B @ T(0, 0, [.5, .16, -.1, -.12, -.12, -.12][f]) @ G(.09 * a, .34, 0), (.46, .5, .62), (.46, -.5, .62), .5, -.5 + .06 * a, (.2 * a, .4), ojos=0, gi=.2, z=.0, vuelo=-.4 if f else 0, f=f); yield 'cae', f
    for f in range(6):  # se quiebran las alas
        u = f / 5; a = (-1) ** f; angel(B @ G(.05 * a, -.1 + .2 * u, 0), (.3, .5 - .2 * u, 1.3 + .2 * u), (.3, -.5 + .2 * u, 1.3 + .2 * u), 1.1 - .2 * u, .3 - .5 * u, (.08 * a, -.2 + .3 * u), ojos=1, boca=1, gi=.2, osc=f > 3, roto=u, z=.26 - .2 * u, f=f)
        for i in range(9 if f else 0): r = .5 + 1.2 * u + .1 * (i % 3); an = i * TAU / 9 + .4; pon(ROMBO_, B @ T(.2, math.cos(an) * r, 1.3 + math.sin(an) * r * .8 - .6 * u * u) @ G(i + f, 0, 0) @ S(.13), COL[i % 6], 62)
        yield 'quiebra', f
    B = G(0, 0, -.72)
    for f in range(6): a = ol(f, 6); oscuro(B, T(.34, -.34, .78) @ G(-.3, 2.3 + .05 * a, 0), (.24, .36, .72 + .03 * a), (.34, -.34, .78), (0, .1 + .04 * a), (.12, -.14), .1 + .02 * a, 0, .1 * a, f=f); yield 'quieta2', f
    for f in range(6): a = ol(f, 3); oscuro(B, T(-.3, -.4, .9) @ G(-.2, -1.75 + .05 * a, 0), (-.2, .36, .8), (-.28, -.38, .92), (0, -.34), (.34 * a, -.34 * a), .62, .3, 1, z=.06 + .03 * abs(a), f=f); yield 'corre', f
    for f in range(6):  # tajo: de atrás hacia adelante
        an = [2.2, 2.5, .9, -.5, -1.2, -1.0][f]; c, s = math.cos(an), math.sin(an); oscuro(B @ T([-.06, -.1, .14, .18, .14, .05][f], 0, 0), T(.3 * c + .1, .3 * s, .92) @ G(0, 0, an) @ G(0, math.pi / 2 - .12, 0), (.28 * c + .1, .28 * s + .08, .9), (.28 * c + .1, .28 * s - .06, .92), (-.15 * s, .02), (-.24, .26), .22, 1 if f in (2, 3) else 0, .5 * (f in (2, 3)), f=f); yield 'tajo', f
    for f in range(6):  # lanza astillas con la mano abierta
        u = [.0, -.5, -.7, 1, 1, .4][f]; oscuro(B, T(-.1, -.44, .7) @ G(-.3, -2.2, 0), (.1 + .45 * u, .4 - .2 * max(0, u), 1.0 + .16 * abs(u)), (-.06, -.42, .72), (.1 * u, -.1 * u), (-.16, .2), .06 + .16 * u, u > .5, .3 * max(0, u), f=f)
        if f in (1, 2): [pon(ROMBO_, B @ T(-.25 + .1 * math.cos(i * 2 + f), .46 + .16 * math.sin(i * 2 + f), 1.36 + .14 * i) @ G(i + f, 0, 0) @ S(.11), COL[i], 62) for i in range(4)]
        yield 'astillas', f
    for f in range(6): a = ol(f, 6); oscuro(B @ G(.1 * a, 0, 0), T(.42, -.36, .5) @ G(.1, 2.9, 0), (.3, .4, .5), (.4, -.36, .54), (.24 * a, .36), (.16, -.2), .36, .4, 0, z=-.08, f=f); [esf(B, (math.cos(f / 6 * TAU / 3 + i * TAU / 3) * .42 + .3, math.sin(f / 6 * TAU / 3 + i * TAU / 3) * .42, 2.24), .06, 'brillo', 60) for i in range(3)]; yield 'mareo', f
    for f in range(6):  # se le va lo oscuro: vuelve a ser de luz y se deshace en vidrios
        u = f / 5
        if f < 3: oscuro(B @ T(0, 0, -.1 * f), None, (.3, .3, .9 + .2 * u), (.3, -.3, .9 + .2 * u), (0, -.3 * u), (.1, -.1), .1, 0, 0, f=f)
        elif f < 5: angel(B @ T(0, 0, .1 * (f - 3)), (.36, .1, 1.12), (.36, -.1, 1.12), .1, 0, (0, -.2), 0, 0, 0, 0, 1.6, 0, .0, 1)
        for i in range(3 + 4 * f): r = .2 + 1.3 * u * ((i * 7 % 10) / 10 + .3); an = i * 2.4; pon(ROMBO_, B @ T(.2, math.cos(an) * r, .7 + math.sin(an) * r * .6 + 1.1 * u * u) @ G(i + f, 0, 0) @ S(.15 - .05 * u), ['vClaro', *COL][i % 7], 62)
        yield 'muere', f
def retratos():
    B = G(0, 0, -1.25)
    for f, a in enumerate((dict(), dict(boca=.6, cab=(.05, 0)), dict(ojos=1, cab=(0, .06)), dict(ojos=1.2, boca=1, cab=(0, -.12)), dict(osc=1), dict(osc=1, boca=1, cab=(.08, .06)))): o_ = a.get('osc', 0); oscuro(B @ T(0, 0, .25), None, (.3, .5, .7), (.3, -.5, .7), a.get('cab', (0, 0)), boca=a.get('boca', 0)) if o_ else angel(B, (.36, .3, 1.0), (.36, -.3, 1.0), .75, 0, gi=.1, z=.18, **a); yield 'cara', f
def ojiva(w, z0, z1, zt, n=9): h = zt - z1; c = (h * h - w * w) / (2 * w); r = w + c; t = math.asin(h / r); L = [(-c + r * math.cos(t * i / n), z1 + r * math.sin(t * i / n)) for i in range(n + 1)]; return [(-y, z) for y, z in [(w, z0)] + L] + [(y, z) for y, z in (L[::-1] + [(w, z0)])[1:]]
def cosas():  # el vitral que baja colgado: marco de piedra y plomo (el vidrio se pinta en píxeles)
    M = G(0, 0, -math.pi / 2); L = ojiva(1.02, .3, 2.3, 3.3)
    for f in range(3):
        for i in range(len(L) - 1): palo(M, (0, *L[i]), (0, *L[i + 1]), .13, 'talla', 1); esf(M, (0, *L[i + 1]), .13, 'talla', 1); palo(M, (.1, *L[i]), (.1, *L[i + 1]), .04, 'bronce', 2)
        palo(M, (0, -1.12, .26), (0, 1.12, .26), .15, 'talla', 3); [esf(M, (0, s * 1.1, .26), .2, 'bronce', 4) for s in (-1, 1)]; esf(M, (.05, 0, 3.4), .17, 'brillo', 5); [palo(M, (0, s * .8, 2.95), (0, s * .8, 3.5), .035, 'plomo', 6) for s in (-1, 1)]
        if f: [pon(placa([(-.2, 0), (.04, l), (.22, 0)], -.02, .02), M @ T(0, y, z) @ G(-g, 0, 0), ['vClaro', 'vAzul', 'alma', 'vRojo'][i % 4], 7) for i, (y, z, g, l) in enumerate(((-.94, .6, -.8, .5), (-.96, 1.4, -1.5, .4), (-.9, 2.3, -1.9, .5), (.94, .7, .9, .5), (.94, 1.7, 1.5, .4), (.6, 2.8, 2.5, .5), (0, .36, 0, .4), (0, 3.2, math.pi, .5)))]
        yield 'marco', f
ROMBO_ = placa([(0, 1), (.62, .1), (.1, -1), (-.62, -.2)], -.16, .16)
dibuja({'angel': todo, 'retrato': retratos, 'cosas': cosas}[QUE]())
