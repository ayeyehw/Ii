# Enemigos del calabozo en Blender: monaguillo, vitral (Catedral), sepulturero, mano (Cripta).
# Usa las piezas, la cámara y la luz de criaturas.py. Uso: python enemigos.py <monaguillo|vitral|sepulturero|mano> lado <carpeta>
import os, sys
AQUI = os.environ.get('CRIATURAS') or os.path.dirname(os.path.abspath(__file__)) + '/../criaturas'; src = open(AQUI + '/criaturas.py').read()
cab = src[:src.index('# ---------- el topo')].replace('(28, 35), 15.5', '(28, 35), ' + str({'monaguillo': 12.6, 'vitral': 13.2, 'sepulturero': 13, 'mano': 12}[sys.argv[1]])); i = cab.index('MATS = ['); j = cab.index('\n', i)
MATS_ = ['', 'vino', 'roquete', 'negro', 'brillo', 'bronce', 'verdin', 'piel', 'plomo', 'vRojo', 'vAzul', 'vAmbar', 'vVerde', 'vClaro', 'acero', 'madera', 'abrigo', 'sombrero', 'tierra', 'hueso', 'bufanda', 'manga', 'fantasma']
exec(cab[:i] + 'MATS = MATS_' + cab[j:]); k = src.index('R = random.Random(4)'); exec(src[k:src.index('def ANIM_topo')])
BASE = G(0, 0, {'monaguillo': -1.05, 'vitral': -.95, 'sepulturero': -.95, 'mano': -1.1}[QUIEN])
def plano(f, **a):
    me = malla(f, **a); [setattr(p, 'use_smooth', False) for p in me.polygons]; return me
CUBO = plano(P.primitive_cube_add, size=1); HEX = plano(P.primitive_cylinder_add, vertices=6, radius=1, depth=1); PUNTA = plano(P.primitive_cone_add, vertices=6, radius1=1, radius2=.02, depth=1); ESQ = plano(P.primitive_ico_sphere_add, subdivisions=1, radius=1)
def placa(pts, x0=0, x1=.06):  # polígono (y, z) con un poco de grosor
    n = len(pts); v = [(x, y, z) for x in (x0, x1) for y, z in pts]; me = bpy.data.meshes.new('pl')
    me.from_pydata(v, [], [list(range(n))[::-1], list(range(n, 2 * n))] + [(a, (a + 1) % n, n + (a + 1) % n, n + a) for a in range(n)]); me.materials.append(None); return me
def cubo(M, p, r, mat, g): pon(CUBO, M @ T(*p) @ S(*r), mat, g)
sua = lambda t: t * t * (3 - 2 * t)
# ---------- monaguillo con campana ----------
SOTANA = torno([(.4, 0), (.42, .05), (.36, .2), (.27, .42), (.2, .62), (.001, .64)]); ROQ = torno([(.4, .2), (.41, .24), (.34, .4), (.26, .58), (.18, .68), (.001, .69)])
def monaguillo(M, mano=(.24, .42, .62), vai=0, cab=(0, 0), paso=0, alto=1, ojos=1, camp=1, caido=0):
    pon(SOTANA, M @ S(1, 1, alto), 'vino', 1); pon(ROQ, M @ S(1.02, 1.02, alto), 'roquete', 2)
    for s in (-1, 1): esf(M, (.24 + s * paso, s * .15, .05), (.15, .1, .07), 'negro', 3)
    H_ = M @ T(.03, 0, .68 * alto) @ G(cab[0], cab[1], 0)
    esf(H_, (0, 0, .02), (.25, .27, .08), 'roquete', 4); esf(H_, (0, 0, .33), (.36, .38, .35), 'vino', 5); palo(H_, (-.1, 0, .5), (-.36, 0, .82), .17, 'vino', 5, CONO)
    esf(H_, (.15, 0, .3), (.25, .27, .25), 'negro', 6)
    if ojos: [esf(H_, (.36, s * .125, .33), (.07, .062, .085 * ojos), 'brillo', 7) for s in (-1, 1)]
    h = Vector(mano); palo(M, (.06, .2, .56 * alto), h, .1, 'roquete', 8); esf(M, tuple(h), .1, 'piel', 9)
    b = Vector((.3, -.2, .45 * alto)); palo(M, (.06, -.2, .56 * alto), b, .1, 'roquete', 10); esf(M, tuple(b), .09, 'roquete', 11)
    if camp: campanilla(M @ T(*h) @ G(vai, 0, 0) @ T(0, 0, -.6))
def campanilla(M):
    esf(M, (0, 0, .02), .1, 'negro', 12); pon(CAMPANA, M @ S(.7, .7, .82), 'bronce', 13); pon(ARO, M @ S(.71, .71, .82), 'verdin', 14); palo(M, (0, 0, .48), (0, 0, .62), .06, 'madera', 15)
def ANIM_monaguillo():
    for f in range(6): monaguillo(BASE @ S(1, 1, 1 + .015 * ol(f, 6)), (.24, .44, .78 + .02 * ol(f, 6)), .12 * ol(f, 6), (0, .04 * ol(f, 6, 1)), ojos=.2 if f == 4 else 1); yield 'quieto', f
    for f in range(6): b = abs(ol(f, 6)); monaguillo(BASE @ T(0, 0, .06 * b) @ G(.07 * ol(f, 6), .05, 0), (.24, .44, .78), .3 * ol(f, 6, 1), paso=.12 * ol(f, 6)); yield 'anda', f
    for f in range(6):  # toca: la campana va de lado a lado y él se balancea con ella
        a = ol(f, 6); monaguillo(BASE @ T(0, 0, .05 * abs(a)) @ G(-.13 * a, -.06, 0), (.12, .62 + .06 * a, 1.2), .3 + .75 * a, (-.16 * a, -.1), ojos=1.25); yield 'toca', f
    for f in range(5):  # susto: suelta un salto y abraza la campana
        z = [.1, .22, .16, .04, 0][f]; monaguillo(BASE @ T(0, 0, z) @ G(0, -.1, 0), (.34, .2, .78), .1 * (-1) ** f, (0, -.12), ojos=1.45); yield 'susto', f
    for f in range(6):  # la sotana queda vacía y la campana rueda
        q = [.95, .72, .5, .32, .2, .15][f]; M = BASE @ T(0, 0, 0)
        if f < 3: monaguillo(M @ G(0, .1 * f, 0) @ S(1 + .08 * f, 1 + .08 * f, 1), (.3, .44, .5), alto=q, ojos=1 - f * .3, camp=0)
        else: pon(SOTANA, M @ S(1.2, 1.25, q), 'vino', 1); pon(ROQ, M @ S(1.12, 1.15, q), 'roquete', 2); esf(M, (.16, -.1, q * .7), (.3, .3, .14), 'vino', 5); esf(M, (.32, -.12, q * .7), (.14, .18, .08), 'negro', 6)
        for i in range(3):
            if f > 1: esf(M, (-.05 + .06 * sen(f + i * 2), (i - 1) * .22, .5 + (f - 1) * .2 + i * .1), .1 - f * .012, 'fantasma', 20 + i)
        campanilla(M @ T(.36 + .03 * f, .55 + .035 * f, max(.26, .7 - f * .2)) @ G(-.4 * min(f, 4), .3, 0) @ T(0, 0, -.2)); yield 'muere', f
# ---------- vitral roto ----------
ESC = [(-.4, .4), (0, .5), (.4, .4), (.4, -.05), (0, -.56), (-.4, -.05)]
def enc(pts, k=.84): cy = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts); return [(cy + (y - cy) * k, cz + (z - cz) * k) for y, z in pts]
MARCO = placa([(y * 1.17, z * 1.15) for y, z in ESC], -.05, .03); GAJOS = [(placa(enc(p), 0, .07), m) for p, m in [
    ([(-.4, .4), (0, .5), (0, .2), (-.18, .02), (-.4, -.02)], 'vRojo'), ([(0, .5), (.4, .4), (.4, -.02), (.18, .02), (0, .2)], 'vAzul'),
    ([(-.4, -.02), (-.18, .02), (0, -.16), (0, -.56)], 'vVerde'), ([(.18, .02), (.4, -.02), (0, -.56), (0, -.16)], 'vAmbar')]]; ROMBO = placa([(-.15, .02), (0, .17), (.15, .02), (0, -.13)], 0, .11)
def escudo(M, luz=0, g=20):
    M = M @ G(0, -.42, 0) @ S(1, 1.12, 1.02)
    pon(MARCO, M, 'plomo', g)
    for i, (me, m) in enumerate(GAJOS): pon(me, M, 'vClaro' if luz > i % 2 + .5 else m, g + 1 + i)
    pon(ROMBO, M, 'vClaro', g + 6)
def lanza(M, g=30): palo(M, (0, 0, -.55), (0, 0, .5), .055, 'acero', g); pon(PUNTA, M @ T(0, 0, .74) @ S(.17, .1, .56), 'vClaro', g + 1); pon(PUNTA, M @ T(0, 0, .46) @ G(math.pi, 0, 0) @ S(.17, .1, .12), 'vAmbar', g + 2)
def vitral(M, esc=(.5, -.1, .42), giro=(0, 0, 0), arma=(.1, .5, .6), ang=(0, .1), paso=0, luz=0, ojos=1):
    for s in (-1, 1): cubo(M, (.02 + s * paso, s * .15, .12), (.2, .18, .26), 'plomo', 1 + (s > 0)); cubo(M, (.08 + s * paso, s * .15, .06), (.3, .2, .12), 'vAzul', 3 + (s > 0))
    pon(HEX, M @ T(0, 0, .44) @ S(.27, .32, .42), 'plomo', 5)
    for s, m in ((-1, 'vRojo'), (1, 'vAmbar')): cubo(M, (.13, s * .15, .46), (.24, .23, .32), m, 6 + (s > 0)); pon(ESQ, M @ T(0, s * .38, .64) @ S(.2, .17, .16), 'vVerde' if s < 0 else 'vRojo', 8 + (s > 0))
    H_ = M @ T(.03, 0, .78) @ S(1.1); pon(HEX, H_ @ T(0, 0, .2) @ S(.33, .34, .4), 'vAzul', 10); pon(HEX, H_ @ T(0, 0, .4) @ S(.37, .38, .07), 'plomo', 11); pon(PUNTA, H_ @ T(0, 0, .6) @ S(.31, .32, .34), 'vAzul', 12)
    cubo(H_, (.27, 0, .2), (.12, .56, .2), 'negro', 13); esf(H_, (0, 0, .82), (.09, .09, .1), 'vAmbar', 14)
    if ojos: [cubo(H_, (.35, s * .14, .2), (.06, .12, .13), 'brillo', 15) for s in (-1, 1)]
    lanza(M @ T(*arma) @ G(ang[0], ang[1], 0)); escudo(M @ T(*esc) @ G(*giro), luz)
R3 = random.Random(7); TROZO = [(R3.uniform(-.35, .35), R3.uniform(-.45, .45), R3.uniform(.1, 1.2), R3.uniform(0, 6), R3.choice(['vRojo', 'vAzul', 'vAmbar', 'vVerde', 'vClaro']), R3.uniform(.08, .16)) for _ in range(26)]
def ANIM_vitral():
    for f in range(6): b = .015 * ol(f, 6); vitral(BASE @ T(0, 0, 0) @ S(1, 1, 1 + b), (.5, -.1, .42 + b), ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); vitral(BASE @ T(0, 0, .05 * abs(a)) @ G(.05 * a, .04, 0), (.52, -.1, .43), paso=.14 * a, arma=(.1 - .05 * a, .5, .6)); yield 'anda', f
    for f in range(5): vitral(BASE @ T([-.02, -.12, -.09, -.04, 0][f], 0, 0) @ G(0, [0, -.12, -.08, -.03, 0][f], 0), (.56, -.04, .48), luz=[0, 2, 1, 2, 0][f]); yield 'refleja', f
    for f in range(6):  # estocada: carga atrás, clava, vuelve
        k = [.3, 1, 1, 0, 0, .4][f]; e = [0, 0, 0, 1, .9, .3][f]; vitral(BASE @ T(-.1 * k + .2 * e, 0, 0) @ G(0, -.08 * k + .14 * e, 0), (.44, -.3, .42), arma=(-.15 * k + .5 * e, .46, .55), ang=(0, .4 * k + 1.45 * max(e, k * .75)), paso=.12 * e); yield 'golpe', f
    for f in range(6):
        if f == 0: vitral(BASE @ G(0, -.15, 0), luz=3)
        else:
            t = f / 5
            for i, (x, y, z, a, m, r) in enumerate(TROZO): e = 1 + 1.15 * sua(t); pon(ESQ, BASE @ T(x * e + .1, y * e * 1.15, max(.05, z + 1.3 * t - 2.7 * t * t)) @ G(a + t * 5, a * 2, a) @ S(r * 1.15, r * .85, r * .4), m, 1 + i)
            if f < 4: cubo(BASE, (0, 0, .15), (.2, .4, .3 - f * .07), 'plomo', 40)
        yield 'muere', f
# ---------- sepulturero ----------
ABRIGO = torno([(.42, .04), (.44, .1), (.4, .3), (.33, .52), (.24, .7), (.001, .74)]); ALA = torno([(.5, -.01), (.52, .02), (.3, .07), (.001, .07)])
def pala(M, g=30):
    palo(M, (0, 0, -.5), (0, 0, .55), .05, 'madera', g); palo(M, (0, -.13, .56), (0, .13, .56), .05, 'madera', g + 1); esf(M, (0, 0, -.72), (.05, .2, .27), 'acero', g + 2); cubo(M, (0, 0, -.52), (.07, .36, .08), 'acero', g + 3)
def sepulturero(M, inc=.22, m1=(.26, .5, .58), m2=(.36, .1, .75), pal=(-.3, math.pi + .12, 0), pp=(.14, .56, .86), paso=0, ojos=1, cab=0, sombrero=1, conpala=1):
    for s in (-1, 1): esf(M, (.1 + s * paso, s * .17, .08), (.2, .13, .1), 'negro', 1 + (s > 0))
    C = M @ G(0, inc, 0); pon(ABRIGO, C, 'abrigo', 3); cubo(C, (.33, 0, .3), (.06, .07, .4), 'plomo', 4); esf(C, (.05, 0, .7), (.3, .32, .12), 'bufanda', 5); palo(C, (-.1, -.24, .68), (-.34, -.34, .42), .1, 'bufanda', 5)
    H_ = C @ T(.1, 0, .92) @ G(0, cab - inc * .6, 0); esf(H_, (0, 0, 0), (.32, .33, .29), 'piel', 6); esf(H_, (.34, 0, -.06), (.14, .1, .1), 'piel', 7); esf(H_, (.2, 0, -.17), (.2, .25, .13), 'hueso', 8)
    if ojos: [esf(H_, (.29, s * .16, .04), (.07, .065, .075), 'brillo', 9) for s in (-1, 1)]
    if sombrero: K = H_ @ T(-.03, 0, .17) @ G(0, -.05, 0); pon(ALA, K, 'sombrero', 10); pon(CIL, K @ T(0, 0, .17) @ S(.3, .3, .26), 'sombrero', 11); pon(CIL, K @ T(0, 0, .09) @ S(.32, .32, .08), 'bufanda', 12)
    for s, m in ((1, m1), (-1, m2)): palo(C, (.05, s * .27, .58), m, .12, 'abrigo', 13 + s); esf(C, m, .11, 'piel', 16 + s)
    if conpala: pala(C @ T(*pp) @ G(*pal))
def aleta(M): pala(M)
def ANIM_sepulturero():
    for f in range(6): b = .02 * ol(f, 6); sepulturero(BASE @ S(1, 1, 1 + b), cab=.05 * ol(f, 6, 1), ojos=f != 3); yield 'quieto', f
    for f in range(6): a = ol(f, 6); sepulturero(BASE @ T(0, 0, .05 * abs(a)) @ G(.06 * a, 0, 0), .28, paso=.15 * a, pp=(.14, .56, .88 + .04 * a)); yield 'anda', f
    for f in range(6):  # se hunde cavando
        z = [0, .05, -.25, -.6, -1.0, -1.5][f]; sepulturero(BASE @ T(0, 0, z), [.15, .45, .4, .45, .45, .4][f], pal=(.25 * (-1) ** f, .3, 0), pp=(.42, .3, .62 + .2 * (f % 2))); tierra(BASE @ T(.12, 0, 0), [.28, .42, .52, .55, .55, .5][f], .07 + f * .03, .2 + .3 * (f % 2)); yield 'cava', f
    for f in range(6):  # viaja: el montículo con la hoja de la pala asomada
        pala(BASE @ T(-.05, 0, -.2 + .04 * ol(f, 6)) @ G(math.pi + .15 * ol(f, 6), .25, 0)); tierra(BASE @ G(0, 0, f * .5), .42, .24 + .02 * ol(f, 6, 1), .12 * (f % 2)); yield 'monton', f
    for f in range(4): tierra(BASE @ T(.03 * (-1) ** f, 0, 0) @ G(0, 0, f * .8), .5 + f * .03, .16 + f * .06, .2 + .2 * (f % 2)); yield 'avisa', f
    for f in range(6):  # sale de un salto con la pala arriba y la deja caer
        z = [-.35, .2, .3, .15, 0, 0][f]; ab = [0, 0, .15, .6, 1, 1][f]; sepulturero(BASE @ T(0, 0, z), .02 + .32 * ab, (.3 + .15 * ab, .34, 1.05 - .5 * ab), (.3 + .15 * ab, -.06, 1.05 - .5 * ab), (0, math.pi - .35 + 2.35 * ab, 0), (.34 + .3 * ab, .14, 1.12 - .55 * ab), cab=-.12 + .1 * ab)
        tierra(BASE, .5, .14, min(1, .25 + f * .17)); yield 'sale', f
    for f in range(6):
        q = [0, .35, .8, 1.25, 1.45, 1.5][f]; 
        if f < 5: sepulturero(BASE @ T(-.1 * f, 0, .05 - f * .06) @ G(0, -q, 0), .1, ojos=f < 2, sombrero=f < 1, conpala=f < 1)
        if f: K = BASE @ T(.1, .1, [0, 1.5, 1.45, .9, .35, .1][f]) @ G(.3 * sen(f), .2 * sen(f * 2), 0); pon(ALA, K, 'sombrero', 10); pon(CIL, K @ T(0, 0, .17) @ S(.3, .3, .26), 'sombrero', 11); pon(CIL, K @ T(0, 0, .09) @ S(.32, .32, .08), 'bufanda', 12); pala(BASE @ T(.45, .35, max(.1, .6 - f * .12)) @ G(0, min(1.5, f * .4), .3))
        tierra(BASE @ T(-.2, 0, 0), .3 + f * .05, .04 + f * .03, .1 * (f % 2)); yield 'muere', f
# ---------- mano de tumba ----------
DEDO = [(-.27, .84, .36, -.24), (-.1, .92, .42, -.08), (.09, .92, .42, .08), (.26, .84, .35, .24)]
def mano(M, cur=(.25,) * 4, pul=.3, alto=0, inc=(0, 0), tier=(.42, .14, 0), roto=0):
    C = M @ T(0, 0, alto) @ G(inc[0], inc[1], 0)
    palo(C, (0, 0, -.6), (0, 0, .52), .19, 'piel', 1); palo(C, (0, 0, -.5), (0, 0, .24), .29, 'manga', 2)
    for i in range(6): an = i / 6 * TAU; palo(C, (math.cos(an) * .23, math.sin(an) * .23, .2), (math.cos(an) * .3, math.sin(an) * .3, .36 + .06 * (i % 2)), .1, 'manga', 2, CONO)
    esf(C, (.0, 0, .68), (.2, .35, .28), 'piel', 3); esf(C, (-.16, 0, .72), (.1, .2, .18), 'piel', 3)
    for i, (y, z, l, ab) in enumerate(DEDO):
        c = cur[i]; F = C @ T(0, y, z) @ G(-ab * (1 - min(1, c)) , c * .75, 0); esf(F, (0, 0, 0), .115, 'piel', 5 + i); palo(F, (0, 0, 0), (0, 0, l * .6), .1, 'piel', 5 + i)
        F2 = F @ T(0, 0, l * .6) @ G(0, c * 1.1 + .1, 0); esf(F2, (0, 0, 0), .11, 'hueso', 10 + i); palo(F2, (0, 0, 0), (0, 0, l * .5), .095, 'piel', 5 + i); palo(F2, (0, 0, l * .45), (.02, 0, l * .45 + .2), .085, 'hueso', 14 + i, CONO)
    F = C @ T(.04, -.3, .6) @ G(.95 - pul * .9, pul * .8, 0); palo(F, (0, 0, 0), (0, 0, .28), .11, 'piel', 9); F2 = F @ T(0, 0, .28) @ G(-.5, pul * .5, 0); esf(F2, (0, 0, 0), .115, 'hueso', 18); palo(F2, (0, 0, 0), (0, 0, .16), .095, 'piel', 9); palo(F2, (0, 0, .14), (0, 0, .33), .08, 'hueso', 19, CONO)
    tierra(BASE, *tier)
def ANIM_mano():
    for f in range(6): t = .12 * ol(f, 6); mano(BASE, (.9 + t, .7 - t, .8 + t, 1 - t), .8, -1.02 + .025 * ol(f, 6), tier=(.38, .1, .0)); yield 'oculta', f
    for f in range(5): mano(BASE, ([1.2, .5, -.1, .1, .25][f],) * 4, [1, .4, 0, .2, .3][f], [-.75, -.2, .16, .06, 0][f], (0, -.05 * f), (.44, .14, [.3, .6, .85, 1, .1][f])); yield 'sale', f
    for f in range(6): mano(BASE, tuple(.3 + .3 * ol(f, 6, -i * .9) for i in range(4)), .3 + .2 * ol(f, 6, 1), 0, (.1 * ol(f, 6), .05)); yield 'espera', f
    for f in range(6): c = [0, -.1, .8, 1.35, 1.25, 1.35][f]; mano(BASE @ T(.02 * (-1) ** f * (f > 2), 0, 0), (c,) * 4, [0, 0, .7, 1.1, 1, 1.1][f], [0, .08, .04, 0, -.02, 0][f], (0, [-.1, -.25, .15, .25, .22, .25][f])); yield 'agarra', f
    for f in range(6):
        if f < 5: mano(BASE, ([-.2, .5, 1, 1.4, 1.5][f],) * 4, [0, .4, .9, 1, 1][f], [.05, -.1, -.4, -.8, -1.1][f], (.12 * sen(f * 2.2), -.1 + .12 * f), (.44, .14, [.2, .1, .2, .1, .2][f]))
        else: tierra(BASE, .44, .09, .1)
        yield 'muere', f
for n, f in globals()['ANIM_' + QUIEN]():
    if os.environ.get('SOLO') and n not in os.environ['SOLO'].split(','):
        for o, *_ in obs: bpy.data.objects.remove(o)
        obs.clear(); continue
    cuadro(f'{n}{f}')
