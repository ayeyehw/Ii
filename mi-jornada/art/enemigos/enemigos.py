# Enemigos del calabozo en Blender: monaguillo, vitral (Catedral), sepulturero, mano (Cripta).
# Usa las piezas, la cámara y la luz de criaturas.py. Uso: python enemigos.py <monaguillo|vitral|sepulturero|mano> lado <carpeta>
import os, sys
AQUI = os.environ.get('CRIATURAS') or os.path.dirname(os.path.abspath(__file__)) + '/../criaturas'; src = open(AQUI + '/criaturas.py').read()
cab = src[:src.index('# ---------- el topo')].replace('(28, 35), 15.5', '(28, 35), ' + str({'monaguillo': 12.6, 'vitral': 13.2, 'sepulturero': 13, 'mano': 12, 'zombi': 14.6, 'corredor': 15.5, 'bruto': 14, 'bomba': 14, 'craneo': 15, 'limo': 15.5, 'gargola': 14.5, 'duende': 14, 'arquero': 14, 'escudero': 14, 'francotirador': 14, 'brujo': 13.6, 'invocador': 13.6, 'pilar': 13.2, 'ojo': 14, 'guardia': 14, 'artillero': 13.4, 'corneta': 14, 'cuartel': 14, 'caballito': 14, 'almena': 17}[sys.argv[1]])); i = cab.index('MATS = ['); j = cab.index('\n', i)
MATS_ = ['', 'vino', 'roquete', 'negro', 'brillo', 'bronce', 'verdin', 'piel', 'plomo', 'vRojo', 'vAzul', 'vAmbar', 'vVerde', 'vClaro', 'acero', 'madera', 'abrigo', 'sombrero', 'tierra', 'hueso', 'bufanda', 'manga', 'fantasma', 'mortaja', 'carne', 'muerto', 'piedra', 'alma', 'limo', 'duende', 'losa', 'cutis', 'verde', 'brasa', 'morado', 'talla', 'pluma', 'iris']
exec(cab[:i] + 'MATS = MATS_' + cab[j:].replace('k * 8 / 255', 'k * 4 / 255')); k = src.index('R = random.Random(4)'); exec(src[k:src.index('def ANIM_topo')])
BASE = G(0, 0, {'monaguillo': -1.05, 'vitral': -.95, 'sepulturero': -.95, 'mano': -1.1, 'corredor': -.6, 'arquero': -.62, 'francotirador': -.5, 'pilar': -1.05, 'ojo': -1.2, 'guardia': -.8, 'artillero': -.55, 'corneta': -.8, 'cuartel': -1.57, 'caballito': -.32, 'almena': -1.3}.get(QUIEN, -.95))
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
# ---------- los de siempre, rehechos: zombi, corredor, bruto, bomba, cráneo, limo, gárgola y duende del tesoro ----------
def ojos_(M, x, y, z, r, k=1, g=9):
    if k: [esf(M, (x, s * y, z), (r * .8, r, r * 1.1 * k), 'brillo', g) for s in (-1, 1)]
def calavera(M, r=1, boca=0, ojos=1, pupila='brillo', g=40):
    K = M @ S(r); esf(K, (0, 0, .06), (.38, .37, .34), 'hueso', g); esf(K, (.2, 0, -.16), (.2, .25, .15), 'hueso', g + 1)
    for s in (-1, 1):
        esf(K, (.3, s * .16, .04), (.12, .115, .13), 'negro', g + 2)
        if ojos: esf(K, (.4, s * .16, .03), (.05, .055 * ojos, .06 * ojos), pupila, g + 3)
    esf(K, (.4, 0, -.09), (.05, .045, .06), 'negro', g + 4); esf(K, (.2, 0, -.27 - boca * .5), (.17, .21, .1), 'negro', g + 5); esf(K, (.17, 0, -.33 - boca), (.2, .22, .08), 'hueso', g + 6)
def zombi(M, inc=.1, br=(.62, .7), paso=0, cab=(0, 0), boca=.05, ojos=1, largo=.5):
    for s in (-1, 1): palo(M, (0, s * .13, .36), (s * paso, s * .15, .1), .11, 'abrigo', 1 + (s > 0)); esf(M, (.06 + s * paso, s * .15, .06), (.15, .1, .07), 'piel', 3 + (s > 0))
    C = M @ T(0, 0, .3) @ G(0, inc, 0) @ T(0, 0, -.3); esf(C, (0, 0, .52), (.27, .31, .28), 'mortaja', 5)
    for i in range(5): palo(C, (.1, -.26 + i * .13, .4), (.13, -.27 + i * .135, .2 + .05 * (i % 2)), .08, 'mortaja', 5, CONO)
    esf(C, (.2, -.07, .52), (.1, .15, .15), 'negro', 6); [palo(C, (.27, -.2, .44 + i * .08), (.31, .05, .46 + i * .08), .026, 'hueso', 7 + i) for i in range(2)]
    H_ = C @ T(.08, 0, 1.0) @ G(cab[0], cab[1] - inc * .5, 0); esf(H_, (0, 0, .02), (.36, .38, .34), 'piel', 10); esf(H_, (-.05, .1, .27), (.22, .22, .15), 'carne', 11); palo(H_, (-.1, .1, .4), (.1, .1, .36), .03, 'negro', 11)
    esf(H_, (.24, 0, -.19), (.17, .22, .07 + boca), 'negro', 12); esf(H_, (.2, 0, -.25 - boca), (.19, .24, .09), 'piel', 13); [palo(H_, (.38, y, -.24 - boca), (.38, y, -.14 - boca), .035, 'hueso', 14) for y in (-.1, .06)]
    if ojos: esf(H_, (.31, -.17, .03), (.09, .115, .12 * ojos), 'brillo', 9); esf(H_, (.37, -.16, .03), (.05, .035, .04), 'negro', 15); esf(H_, (.32, .16, .02), (.07, .07, .06 * ojos), 'brillo', 9)
    esf(H_, (0, -.38, 0), (.09, .06, .1), 'piel', 16)
    for s in (-1, 1): h = (largo, s * .26, br[s > 0]); palo(C, (.04, s * .28, .66), h, .095, 'mortaja' if s > 0 else 'piel', 17 + s); esf(C, h, .11, 'piel', 20 + s); [palo(C, (h[0] + .05, h[1] + i * .06, h[2]), (h[0] + .17, h[1] + i * .08, h[2] - .05), .04, 'piel', 20 + s) for i in (-1, 1)]
def ANIM_zombi():
    for f in range(6): b = ol(f, 6); zombi(BASE @ S(1, 1, 1 + .015 * b), br=(.45 + .02 * b, .38), largo=.34, cab=(.1 + .05 * b, .05), ojos=.3 if f == 4 else 1); yield 'quieto', f
    for f in range(6): a = ol(f, 6); zombi(BASE @ T(0, 0, .05 * abs(a)) @ G(.1 * a, 0, 0), .16, (.66 + .07 * a, .72 - .07 * a), .17 * a, (-.14 * a, .05 * ol(f, 6, 1))); yield 'anda', f
    for f in range(4): q = [.5, .9, 1, 1][f]; zombi(BASE @ T(-.07 * q + .02 * (-1) ** f, 0, 0), .1 - .34 * q, (.7 + .5 * q, .75 + .55 * q), .08, (0, -.2 * q), .05 + .1 * q, 1.15, .5 - .28 * q); yield 'prepara', f
    for f in range(4): q = [1, .9, .5, .2][f]; zombi(BASE @ T(.16 * q, 0, 0), .1 + .42 * q, (.55 - .1 * q, .6 - .1 * q), .16 * q, (0, .05), .13 * q, 1, .5 + .1 * q); yield 'golpe', f
    for f in range(6):
        q = [.25, .7, 1.15, 1.45, 1.5, 1.52][f]
        if f < 5: zombi(BASE @ T(-.12 * f, 0, .06) @ G(0, -q, 0), 0, (.6 + .1 * sen(f), .5), .08, (0, -.2), .1, 1 if f < 2 else 0, .4)
        else: esf(BASE, (-.35, 0, .08), (.36, .3, .13), 'mortaja', 5); calavera(BASE @ T(-.62, -.2, .2) @ G(.4, -.3, .3), .55, .03, 0); [palo(BASE, (-.2 + i * .13, -.3, .12), (-.22 + i * .13, .1, .17), .03, 'hueso', 30 + i) for i in range(3)]; palo(BASE, (.2, -.3, .07), (.48, -.1, .07), .045, 'hueso', 35)
        yield 'muere', f
def corredor(M, fr=(0, 0), tr=(0, 0), lomo=0, cab=0, boca=.06, ojos=1, bajo=0):
    H1, H2 = (-.36, 0, .42 - bajo), (.14, 0, .56 + lomo - bajo); esf(M, H1, (.24, .24, .22), 'abrigo', 1); palo(M, H1, H2, .19, 'carne', 2); esf(M, H2, (.24, .27, .23), 'carne', 2)
    for i in range(4): t = i / 3; palo(M, (H1[0] + .5 * t, 0, H1[2] + .14 + (H2[2] - H1[2]) * t), (H1[0] + .5 * t - .09, 0, H1[2] + .33 + (H2[2] - H1[2]) * t), .07, 'hueso', 3 + i, CONO)
    for s in (-1, 1):
        i = s > 0; k = (-.52 + tr[i] * .5, s * .27, .24); palo(M, (H1[0], s * .16, H1[2]), k, .1, 'abrigo', 8 + i); palo(M, k, (-.34 + tr[i], s * .27, .06), .07, 'carne', 10 + i); esf(M, (-.28 + tr[i], s * .27, .05), (.14, .08, .06), 'carne', 10 + i)
        e = (.2 + fr[i] * .4, s * .36, .34); palo(M, (H2[0], s * .22, H2[2]), e, .085, 'carne', 12 + i); palo(M, e, (.42 + fr[i], s * .32, .07), .075, 'carne', 14 + i); [palo(M, (.42 + fr[i], s * .32 + d, .06), (.58 + fr[i], s * .32 + d * 1.5, .04), .04, 'hueso', 16 + i, CONO) for d in (-.07, .07)]
    H_ = M @ T(H2[0] + .27, 0, H2[2] + .17) @ G(0, cab, 0); esf(H_, (0, 0, .04), (.31, .3, .25), 'carne', 20); esf(H_, (.2, 0, -.13), (.24, .2, .06 + boca), 'negro', 21); esf(H_, (.18, 0, -.2 - boca), (.24, .2, .07), 'carne', 22); esf(H_, (.25, 0, -.03), (.2, .19, .09), 'carne', 20)
    for y in (-.13, 0, .13): palo(H_, (.38, y, -.08), (.39, y, -.19), .04, 'hueso', 23, CONO); palo(H_, (.36, y + .05, -.18 - boca), (.37, y + .05, -.08 - boca), .035, 'hueso', 24, CONO)
    for s in (-1, 1): palo(H_, (-.1, s * .2, .15), (-.4, s * .34, .3), .1, 'carne', 25 + (s > 0), CONO)
    ojos_(H_, .24, .16, .12, .085, ojos)
def ANIM_corredor():
    for f in range(6): b = ol(f, 6); corredor(BASE, lomo=.02 * b, cab=.05 * b, boca=.05 + .03 * abs(b)); yield 'quieto', f
    for f in range(6): a = ol(f, 6); c = ol(f, 6, .8); corredor(BASE @ T(0, 0, .1 * max(0, a)) @ G(0, .12 * c, 0), (.26 * a, .26 * ol(f, 6, .5)), (-.24 * a, -.24 * ol(f, 6, .5)), .06 * c, -.1 * c); yield 'anda', f
    for f in range(4): q = [.5, 1, 1, 1][f]; corredor(BASE @ T(-.1 * q + .02 * (-1) ** f, 0, 0) @ G(0, .1 * q, 0), (.1, .1), (.08, .08), -.12 * q, -.2 * q, .06 + .12 * q, 1.2, .08 * q); yield 'prepara', f
    for f in range(4): q = [1, .9, .4, .1][f]; corredor(BASE @ T(.14 * q, 0, .16 * q) @ G(0, -.18 * q, 0), (.26 * q, .2 * q), (-.28 * q, -.24 * q), .05, .1, [.22, .03, .1, .06][f]); yield 'golpe', f
    for f in range(6):
        if f < 5: corredor(BASE @ T(-.05 * f, 0, [.12, .2, .16, .1, .06][f]) @ G([.3, .9, 1.5, 1.7, 1.75][f], 0, 0), (.12 * sen(f), -.1), (.1, -.12 * sen(f)), 0, .2, .1, f < 2, .1)
        else: palo(BASE, (-.4, .05, .1), (.2, 0, .1), .13, 'carne', 2); [palo(BASE, (-.35 + i * .16, 0, .17), (-.42 + i * .16, 0, .33), .055, 'hueso', 3 + i, CONO) for i in range(4)]; calavera(BASE @ T(.42, 0, .2) @ G(0, .2, .2), .5, .06, 0); palo(BASE, (-.1, -.3, .05), (.2, -.36, .05), .04, 'hueso', 32)
        yield 'muere', f
def lapida(M, g=30):
    cubo(M, (0, 0, 0), (.17, .62, .66), 'losa', g); pon(CIL, M @ T(0, 0, .33) @ G(0, math.pi / 2, 0) @ S(.31, .31, .17), 'losa', g); cubo(M, (.1, 0, .22), (.04, .09, .46), 'plomo', g + 1); cubo(M, (.1, 0, .3), (.04, .32, .09), 'plomo', g + 1)
    esf(M, (0, -.28, -.26), (.12, .13, .12), 'verdin', g + 2); esf(M, (0, .2, .56), (.11, .15, .07), 'verdin', g + 2)
def bruto(M, inc=.1, m1=(.36, .62, .6), m2=(.42, -.46, .55), lap=None, paso=0, ojos=1, boca=0, cab=0):
    for s in (-1, 1): palo(M, (0, s * .24, .45), (s * paso, s * .27, .12), .2, 'abrigo', 1 + (s > 0)); esf(M, (.08 + s * paso, s * .27, .08), (.23, .17, .1), 'muerto', 3 + (s > 0))
    C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4); esf(C, (.05, 0, .72), (.47, .5, .42), 'muerto', 5); esf(C, (0, 0, 1.12), (.42, .56, .34), 'muerto', 5); esf(C, (0, 0, .48), (.44, .47, .17), 'abrigo', 6)
    palo(C, (.5, -.02, .62), (.45, .02, 1.02), .025, 'negro', 7); [palo(C, (.5, -.09, .7 + i * .11), (.5, .09, .7 + i * .11), .022, 'negro', 7) for i in range(3)]
    H_ = C @ T(.3, 0, 1.36) @ G(0, cab - inc * .6, 0); esf(H_, (0, 0, .03), (.28, .28, .25), 'muerto', 9); esf(H_, (.13, 0, -.11), (.22, .25, .13), 'muerto', 10); esf(H_, (.24, 0, -.05), (.12, .17, .04 + boca), 'negro', 11)
    for s in (-1, 1): palo(H_, (.31, s * .12, -.09), (.33, s * .13, .05), .05, 'hueso', 12, CONO); esf(H_, (-.02, s * .28, .02), (.06, .06, .08), 'muerto', 9)
    ojos_(H_, .24, .11, .09, .062, ojos, 13); cubo(H_, (.22, 0, .17), (.1, .36, .06), 'muerto', 14)
    for s, m in ((1, m1), (-1, m2)): a = Vector((.02, s * .5, 1.15)); b = Vector(m); c = (a + b) / 2 + Vector((-.06, s * .12, -.03)); palo(C, a, c, .19, 'muerto', 15 + (s > 0)); esf(C, tuple(a), .21, 'muerto', 15 + (s > 0)); palo(C, c, b, .165, 'muerto', 17 + (s > 0)); palo(C, c.lerp(b, .55), c.lerp(b, .9), .18, 'madera', 19 + (s > 0)); esf(C, tuple(b), .19, 'muerto', 21 + (s > 0))
    if lap: lapida(C @ T(*lap[0]) @ G(*lap[1]))
def ANIM_bruto():
    N = ((.1, .8, .5), (0, .1, .1))
    for f in range(6): b = ol(f, 6); bruto(BASE @ S(1 + .01 * b, 1 + .01 * b, 1 - .012 * b), lap=N, cab=.05 * b, ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); bruto(BASE @ T(0, 0, .05 * abs(a)) @ G(.08 * a, 0, 0), .14, (.36 + .08 * a, .62, .62), (.42 - .14 * a, -.46, .6), ((.1 + .08 * a, .8, .52), (0, .1, .1)), .16 * a); yield 'anda', f
    for f in range(4): q = [.5, .9, 1, 1][f]; bruto(BASE @ T(.02 * (-1) ** f - .06 * q, 0, 0), .1 - .26 * q, (.1, .34, .6 + .95 * q), (.1, -.34, .6 + .95 * q), ((.02 - .1 * q, 0, 1.0 + .74 * q), (0, -.3 * q, 0)), .08, 1.2, .05 * q); yield 'prepara', f
    for f in range(4): q = [.85, 1, 1, .6][f]; bruto(BASE, .1 + .42 * q, (.62, .3, .5), (.62, -.3, .5), ((.92 - .06 * (f == 3), 0, .42 + .15 * (1 - q)), (0, 1.0 + .25 * q, 0)), .14, 1, .06); yield 'golpe', f
    for f in range(6):
        if f < 4: bruto(BASE @ T(-.12 * f, 0, .02) @ G(0, -[.15, .5, 1, 1.35][f], 0), 0, (.3, .75, .8), (.3, -.75, .8), None, .05, f < 2, .06, -.1); lapida(BASE @ T(.55, .3, [1.0, .8, .5, .34][f]) @ G(0, [.3, .7, 1.1, 1.45][f], .3))
        else: esf(BASE, (-.35, 0, .16 - .05 * (f > 4)), (.5, .48, .24 - .08 * (f > 4)), 'muerto', 5); esf(BASE, (-.05, 0, .08), (.3, .4, .13), 'abrigo', 6); calavera(BASE @ T(-.75, -.25, .22) @ G(.3, -.3, .2), .55, .04, 0); lapida(BASE @ T(.5, .1, .34) @ G(0, .25, .35) @ T(0, 0, -.05))
        yield 'muere', f
def bomba(M, paso=0, ojos=1, inf=0, luz=0, mecha=1, br=0, cab=0, boca=0):
    for s in (-1, 1): palo(M, (0, s * .13, .32), (s * paso, s * .14, .07), .055, 'hueso', 1 + (s > 0)); esf(M, (.07 + s * paso, s * .14, .05), (.14, .085, .055), 'hueso', 3 + (s > 0))
    k = 1 + inf; B = M @ T(0, 0, .56); k *= 1.22; pon(BARRIL, B @ S(k, k, 1.12 + inf * .5) @ T(0, 0, -.28), 'vAmbar' if luz else 'madera', 5)
    for z in (-.17, .17): pon(CIL, B @ T(0, 0, z) @ S(.345 * k, .345 * k, .055), 'acero', 6)
    cubo(B, (.33 * k, 0, 0), (.06, .26, .22), 'vRojo' if not luz else 'vClaro', 8)
    for s in (-1, 1): e = (-.05, s * .4 * k, .6); palo(M, (0, s * .3, .8), e, .05, 'hueso', 10 + (s > 0)); h = (.2 * k, s * .36 * k, .36 + br); palo(M, e, h, .05, 'hueso', 12 + (s > 0)); esf(M, h, .08, 'hueso', 14 + (s > 0))
    H_ = M @ T(.05, 0, 1.12) @ G(0, cab, 0); calavera(H_, .92, boca, ojos, g=20); palo(H_, (-.05, 0, .33), (-.12, 0, .33 + .24 * mecha), .045, 'sombrero', 30); esf(H_, (-.12, 0, .36 + .24 * mecha), (.1, .1, .12), 'vRojo', 31); esf(H_, (-.12, 0, .36 + .24 * mecha), (.115, .06, .07), 'brillo', 32)
BARRIL = torno([(.001, 0), (.27, 0), (.31, .12), (.335, .28), (.31, .44), (.27, .56), (.001, .56)])
def ANIM_bomba():
    for f in range(6): b = ol(f, 6); bomba(BASE @ S(1, 1, 1 + .015 * b), mecha=1 + .15 * (f % 2), cab=.05 * b); yield 'quieto', f
    for f in range(6): a = ol(f, 6); bomba(BASE @ T(0, 0, .1 * abs(a)) @ G(.1 * a, .12, 0), .24 * a, mecha=1 + .2 * (f % 2), br=.05 * a, boca=.05); yield 'anda', f
    for f in range(4): bomba(BASE @ T(.03 * (-1) ** f, 0, 0), .05, 1.3, .06 + .05 * f, f % 2, .8 - .2 * f, .05, -.15, .12); yield 'prepara', f
    for f in range(6):
        if f < 2: bomba(BASE @ G(0, -.3 * (f + 1), 0), ojos=1 - f, mecha=.3)
        else:
            t = (f - 1) / 4; calavera(BASE @ T(-.25 - .1 * f, -.1, max(.2, 1.1 - .45 * f + .2)) @ G(.2 * f, -.3 * f, 0), .85, .05, 0)
            for i in range(7): an = i / 7 * TAU; cubo(BASE @ T(math.cos(an) * (.25 + .4 * t), math.sin(an) * (.25 + .35 * t), max(.05, .5 - .5 * t)) @ G(an, 1.5 * t, an), (0, 0, 0), (.06, .17, .5 - .1 * t), 'madera', 5 + i % 3)
            pon(CIL, BASE @ T(.3, .1, .05) @ S(.3, .3, .05), 'acero', 6); esf(BASE, (.3, .1, .07), (.24, .24, .06), 'negro', 7)
        yield 'muere', f
def craneo(M, f=0, boca=0, ojos=1, fu=1, cab=0):
    for i, (y, z, l) in enumerate([(-.2, .2, .5), (0, .32, .72), (.2, .2, .5), (-.12, -.05, .4), (.12, -.05, .4)]): k = (1 + .28 * sen(f * 2.1 + i * 1.7)) * fu; palo(M, (-.12, y, z), (-.12 - .55 * l * k, y * 1.1, z + .75 * l * k), .2 * min(1, fu), 'alma', 1 + i, CONO)
    esf(M, (-.12, 0, .05), (.4 * min(1.05, .3 + fu), .42, .4), 'alma', 1); calavera(M @ G(0, cab, 0), 1.0, boca, ojos * 1.5, 'alma'); palo(M @ G(0, cab, 0), (.24, .1, .36), (.36, .2, .14), .02, 'negro', 50); palo(M @ G(0, cab, 0), (.32, .16, .22), (.24, .24, .2), .02, 'negro', 50)
def ANIM_craneo():
    F = BASE @ T(0, 0, .82)
    for f in range(6): b = ol(f, 6); craneo(F @ T(0, 0, .07 * b) @ G(.05 * b, 0, 0), f, .02 + .02 * abs(b)); yield 'quieto', f
    for f in range(4): q = [.4, .8, 1, 1][f]; craneo(F @ T(.02 * (-1) ** f, 0, .05), f * 2, .16 * q, 1.4, 1 + .35 * q, -.22 * q); esf(F @ G(0, -.2, 0), (.42, 0, -.3), .1 * q + .02, 'vClaro', 55); yield 'carga', f
    for f in range(6):
        z = [.8, .72, .5, .3, .24, .22][f]; K = BASE @ T(-.03 * f, 0, z) @ G(.25 * f, -.1 * f, 0)
        if f < 3: craneo(K, f, .1, 1 - f * .4, [.9, .55, .25][f])
        else: calavera(K @ T(0, 0, .03), .95, .0, 0); palo(BASE, (.35, -.15, .05), (.5, .1, .05), .07, 'hueso', 48); [esf(BASE, (-.1 + .2 * i, (i - 1) * .2, .55 + (f - 3) * .16 + .08 * i), .09 - (f - 3) * .03, 'alma', 52 + i) for i in range(3)] if f < 5 else 0
        yield 'muere', f
def limo(M, h=1, ab=0, hu=0, boca=0):
    w = 1 / math.sqrt(h); L = M @ S(w, w, h); pon(GOTA, L, 'limo', 1)
    for an, r, k in ((-.9, .5, .12), (.3, .55, .1), (1.6, .5, .13), (2.6, .55, .11), (-2.2, .5, .12)): esf(M, (math.cos(an) * r * w, math.sin(an) * r * w, .04), (k * 1.3, k * 1.3, k * .7), 'limo', 2)
    esf(L, (.1, -.22, .52), (.09, .07, .06), 'vClaro', 3); esf(L, (-.05, .2, .5), (.05, .05, .04), 'vClaro', 3)
    calavera(L @ T(.3, -.1, .33 + hu) @ G(.1, -.1, 0) @ S(1, 1, 1 / h), .82, boca, 1.2); palo(L, (-.16, .18, .4), (-.3, .32, .74), .05, 'hueso', 10); [esf(L, (-.3 + d, .32, .76), .06, 'hueso', 10) for d in (-.04, .04)]; palo(L, (.1, .32, .3), (.05, .44, .5), .04, 'hueso', 12)
GOTA = torno([(.52, 0), (.54, .06), (.5, .2), (.42, .38), (.28, .54), (.12, .62), (.001, .64)])
def ANIM_limo():
    for f in range(6): a = ol(f, 6); limo(BASE @ T(.04 * a, 0, 0), 1 + .14 * a, hu=.02 * ol(f, 6, 1)); yield 'anda', f
    for f in range(4): limo(BASE @ T([-.02, .12, .1, .03][f], 0, 0), [.8, 1.25, 1.1, .95][f], boca=[.04, .2, .16, .05][f]); yield 'golpe', f
    for f in range(6):
        h = [1.2, .7, .4, .22, .14, .1][f]
        if f < 2: limo(BASE, h)
        else: q = 1.05 + .06 * f if f < 5 else .56; pon(GOTA, BASE @ S(q, q, h), 'limo', 1); calavera(BASE @ T(.12, -.1, .24) @ G(.3, .2, 0), .6, .0, 0); palo(BASE, (-.3, .2, .08), (-.1, .4, .08), .045, 'hueso', 10); [esf(BASE, (math.cos(i) * .5, math.sin(i * 1.7) * .45, .2 + .25 * (5 - f) * .5), .07, 'limo', 14 + i) for i in range(4)] if f < 5 else 0
        yield 'muere', f
ALAM = placa([(0, .1), (.32, .5), (.8, .62), (.7, .3), (.72, .02), (.5, .12), (.46, -.16), (.28, .0), (.12, -.2), (0, -.12)], -.02, .03); ALAM2 = placa([(-y, z) for y, z in [(0, .1), (.32, .5), (.8, .62), (.7, .3), (.72, .02), (.5, .12), (.46, -.16), (.28, .0), (.12, -.2), (0, -.12)]][::-1], -.02, .03)
def gargola(M, ala=0, boca=0, ojos=1, cab=0, pies=0):
    for s, me in ((1, ALAM), (-1, ALAM2)): pon(me, M @ T(-.2, s * .16, .5) @ G(s * ala, 0, s * -.35), 'plomo', 1 + (s > 0)); K = M @ T(-.17, s * .16, .5) @ G(s * ala, 0, s * -.35); palo(K, (0, 0, .08), (0, s * .34, .5), .05, 'piedra', 3); palo(K, (0, s * .34, .5), (0, s * .82, .62), .045, 'piedra', 3); palo(K, (0, s * .34, .5), (0, s * .5, .14), .03, 'piedra', 3)
    esf(M, (0, 0, .36), (.27, .28, .3), 'piedra', 5); esf(M, (.1, 0, .32), (.2, .2, .22), 'piedra', 6); palo(M, (-.15, 0, .2), (-.5, .1, .06), .07, 'piedra', 7); palo(M, (-.45, .1, .06), (-.68, .12, .2), .1, 'plomo', 8, CONO)
    for s in (-1, 1): palo(M, (.05, s * .16, .18), (.16 - pies, s * .17, -.06), .09, 'piedra', 9 + (s > 0)); [palo(M, (.18 - pies, s * .17 + d, -.07), (.3 - pies, s * .17 + d * 1.4, -.12), .04, 'hueso', 11, CONO) for d in (-.05, .05)]; palo(M, (.06, s * .26, .46), (.32, s * .24, .3), .075, 'piedra', 13 + (s > 0)); esf(M, (.33, s * .24, .28), .09, 'piedra', 13 + (s > 0))
    H_ = M @ T(.14, 0, .82) @ G(0, cab, 0); esf(H_, (0, 0, .02), (.31, .32, .28), 'piedra', 16); esf(H_, (.24, 0, -.08), (.18, .2, .12), 'piedra', 17); esf(H_, (.28, 0, -.14 - boca * .5), (.13, .15, .03 + boca), 'negro', 18); esf(H_, (.22, 0, -.2 - boca), (.17, .18, .06), 'piedra', 19); [palo(H_, (.38, s * .1, -.1), (.39, s * .1, -.21), .04, 'hueso', 20, CONO) for s in (-1, 1)]
    for s in (-1, 1): palo(H_, (-.02, s * .2, .2), (-.12, s * .36, .46), .09, 'plomo', 21 + (s > 0), CONO); palo(H_, (-.05, s * .28, .02), (-.2, s * .5, .1), .09, 'piedra', 23 + (s > 0), CONO)
    cubo(H_, (.25, 0, .15), (.12, .44, .06), 'piedra', 25); ojos_(H_, .27, .14, .06, .08, ojos); esf(M, (-.05, .2, .52), (.1, .09, .06), 'verdin', 26); esf(H_, (-.1, -.12, .27), (.12, .1, .05), 'verdin', 26)
def ANIM_gargola():
    F = BASE @ T(0, 0, .5)
    for f in range(6): a = ol(f, 6); gargola(F @ T(0, 0, -.06 * a), .45 * a, pies=.03 * a); yield 'quieto', f
    for f in range(4): q = [.6, 1, 1, .7][f]; gargola(F @ T(-.05 * q, 0, .04) @ G(0, -.16 * q, 0), .6 * q, .1 * q, 1.3, -.12 * q + .3 * (f == 3)); esf(F @ T(.14, 0, .82), (.42, 0, -.18), .1 * q, 'vClaro' if f % 2 else 'piedra', 30); yield 'carga', f
    R4 = random.Random(5); PZ = [(R4.uniform(-.4, .4), R4.uniform(-.45, .45), R4.uniform(.2, 1.1), R4.uniform(.1, .2), R4.uniform(0, 6), R4.choice(['piedra', 'piedra', 'plomo'])) for _ in range(17)]
    for f in range(6):
        if f < 2: gargola(F @ T(0, 0, -.2 * f) @ G(0, -.2 * (f + 1), 0), -.6, .08, f < 1)
        else:
            t = (f - 1) / 4
            for i, (x, y, z, r, a_, m) in enumerate(PZ): pon(ESQ, BASE @ T(x * (1 + .5 * t), y * (1 + .4 * t), max(r * .5, z + .5 * t - 2.1 * t * t)) @ G(a_ + t * 3, a_, 0) @ S(r, r * .85, r * .75), m, 1 + i)
            gz = max(.16, .7 - .6 * t); esf(BASE, (.1, -.25, gz), (.24, .25, .2), 'piedra', 40); [palo(BASE, (.08, -.25 + s * .15, gz + .12), (.02, -.25 + s * .27, gz + .33), .07, 'plomo', 41, CONO) for s in (-1, 1)]
        yield 'muere', f
def duende(M, paso=0, saco=0, ojos=1, conS=1, br=0, inc=.2):
    for s in (-1, 1): palo(M, (0, s * .13, .36), (s * paso, s * .15, .08), .1, 'duende', 1 + (s > 0)); esf(M, (.08 + s * paso, s * .13, .06), (.18, .09, .07), 'sombrero', 3 + (s > 0))
    C = M @ T(0, 0, .3) @ G(0, inc, 0) @ T(0, 0, -.3); pon(SAYO, C @ T(0, 0, .3) @ S(1, 1, .8), 'vino', 5); pon(CIL, C @ T(0, 0, .36) @ S(.29, .29, .06), 'bronce', 6)
    H_ = C @ T(.1, 0, .86) @ G(0, -inc * .7, 0); esf(H_, (0, 0, 0), (.3, .31, .26), 'duende', 7); palo(H_, (.2, 0, .0), (.52, 0, -.07), .1, 'duende', 8, CONO); esf(H_, (-.05, 0, .08), (.32, .34, .27), 'vino', 9); palo(H_, (-.15, 0, .25), (-.52, 0, .3), .16, 'vino', 9, CONO); esf(H_, (.12, 0, -.02), (.23, .26, .2), 'duende', 7)
    for s in (-1, 1): palo(H_, (-.02, s * .26, .0), (-.16, s * .66, .1), .1, 'duende', 10 + (s > 0), CONO)
    ojos_(H_, .29, .13, .05, .08, ojos); palo(H_, (.28, -.1, -.13), (.29, .1, -.12), .03, 'negro', 12)
    if conS:
        K = C @ T(-.42, 0, .74 + saco) @ G(0, -.4, 0); esf(K, (0, 0, 0), (.4, .44, .42), 'sombrero', 14); esf(K, (.1, 0, .38), (.18, .19, .12), 'sombrero', 15); pon(CIL, K @ T(.1, 0, .4) @ S(.17, .17, .05), 'bufanda', 16); [esf(K, (.1 + x, y, .5), (.08, .08, .08), 'brillo', 17 + i) for i, (x, y) in enumerate(((-.05, -.1), (.08, .02), (-.04, .1)))]; esf(K, (.0, -.4, .02), (.12, .06, .12), 'mortaja', 20)
    for s in (-1, 1): h = (.1 if s < 0 else .16, s * .32, .92 + br); palo(C, (.03, s * .22, .6), h, .07, 'vino', 21 + (s > 0)); esf(C, h, .085, 'duende', 23 + (s > 0))
SAYO = torno([(.3, 0), (.31, .05), (.26, .25), (.18, .45), (.001, .47)])
def ANIM_duende():
    for f in range(6): a = ol(f, 6); duende(BASE @ T(0, 0, .1 * abs(a)) @ G(.08 * a, 0, 0), .27 * a, .06 * abs(ol(f, 6, .7)), br=.03 * a, inc=.3); yield 'anda', f
    for f in range(6):
        q = [.2, .7, 1.2, 1.5, 1.55, 1.55][f]
        if f < 5: duende(BASE @ T(.05 * f, 0, .05) @ G(0, q, 0), .1, ojos=1 if f < 2 else .3, conS=0, inc=0)
        else: pon(SAYO, BASE @ S(1.1, 1.1, .3), 'vino', 5); palo(BASE, (.1, 0, .12), (.5, 0, .1), .16, 'vino', 9, CONO)
        K = BASE @ T(-.4, .1, max(.26, .8 - .25 * f)); esf(K, (0, 0, 0), (.42, .44, max(.2, .4 - f * .05)), 'sombrero', 14); [esf(BASE, (-.4 + math.cos(i * 1.3) * (.2 + .11 * f), .1 + math.sin(i * 1.3) * (.2 + .09 * f), max(.07, .7 + .15 * f - .12 * f * f)), .08, 'brillo', 25 + i) for i in range(6)]
        yield 'muere', f
# ---------- los de la Fortaleza y el Infierno: arquero, escudero, francotirador, brujo e invocador (antes, un soldado teñido) ----------
def piernas(M, paso, ropa, bota, y=.13):
    for s in (-1, 1): palo(M, (0, s * y, .4), (s * paso, s * (y + .02), .1), .1, ropa, 1 + (s > 0)); esf(M, (.06 + s * paso, s * (y + .02), .07), (.16, .1, .08), bota, 3 + (s > 0))
def brazo(M, s, h, tela, mano_='cutis', r=.085, g=20): h = Vector(h); a = Vector((.02, s * .26, .72)); c = (a + h) / 2 + Vector((-.05, s * .08, -.05)); palo(M, a, c, r, tela, g + (s > 0)); esf(M, tuple(c), r, tela, g + (s > 0)); palo(M, c, h, r * .9, tela, g + 2 + (s > 0)); esf(M, tuple(h), r * 1.05, mano_, g + 4 + (s > 0))
def arco(M, tira=0, flecha=1):
    P_ = [(-.12 - .1 * tira, -.52 + .05 * tira), (.08, -.34), (.16, 0), (.08, .34), (-.12 - .1 * tira, .52 - .05 * tira)]
    for a, b in zip(P_, P_[1:]): palo(M, (a[0], 0, a[1]), (b[0], 0, b[1]), .045, 'madera', 30)
    esf(M, (.16, 0, 0), (.05, .05, .1), 'bufanda', 31); c = (-.12 - .4 * tira, 0, 0); [palo(M, (p[0], 0, p[1]), c, .016, 'roquete', 32) for p in (P_[0], P_[4])]
    if flecha: palo(M, c, (.3 - .1 * tira, 0, 0), .024, 'hueso', 33); palo(M, (.3 - .1 * tira, 0, 0), (.46 - .1 * tira, 0, 0), .06, 'acero', 34, CONO)
def capucha(H_, tela, g=10):
    esf(H_, (-.04, 0, .04), (.33, .35, .34), tela, g); palo(H_, (-.18, 0, .16), (-.55, 0, .02), .17, tela, g, CONO); esf(H_, (.13, 0, -.02), (.24, .26, .24), 'negro', g + 1); esf(H_, (.19, 0, -.07), (.2, .21, .17), 'cutis', g + 2)
def arquero(M, paso=0, inc=.05, m1=(.44, .1, .72), tira=0, flecha=0, ojos=1, conA=1, cab=0):
    piernas(M, paso, 'sombrero', 'madera'); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4); esf(C, (0, 0, .58), (.24, .27, .27), 'verde', 5); pon(CIL, C @ T(0, 0, .44) @ S(.25, .27, .07), 'sombrero', 6); palo(C, (.2, -.18, .74), (.2, .14, .46), .04, 'sombrero', 7)
    palo(C, (-.26, -.02, .4), (-.34, -.14, .92), .1, 'sombrero', 8); [palo(C, (-.34 + i * .05, -.14, .92), (-.36 + i * .06, -.16, 1.1), .035, 'roquete' if i else 'bufanda', 9) for i in (-1, 0, 1)]
    H_ = C @ T(.05, 0, 1.0) @ G(0, cab - inc, 0); capucha(H_, 'verde')
    if ojos: [esf(H_, (.36, s * .1, .0), (.04, .045, .06 * ojos), 'negro', 13) for s in (-1, 1)]
    h2 = (m1[0] - .16 - .42 * tira, -.12, m1[2]) if tira or flecha else (.22, -.3, .48)
    if conA: arco(C @ T(m1[0] - .02, m1[1], m1[2]) @ G(0, -inc, 0), tira, flecha)
    brazo(C, 1, m1, 'verde'); brazo(C, -1, h2, 'verde')
def ANIM_arquero():
    for f in range(6): b = ol(f, 6); arquero(BASE @ S(1, 1, 1 + .014 * b), m1=(.38, .2, .56 + .01 * b), ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); arquero(BASE @ T(0, 0, .05 * abs(a)) @ G(.05 * a, 0, 0), .18 * a, .12, (.38 + .05 * a, .2, .56)); yield 'anda', f
    for f in range(4): q = [.25, .65, 1, 1][f]; arquero(BASE @ T(-.02 * q, 0, .01 * (f == 3)), .1, -.06 * q, (.46, .06, .82), q, 1, 1.1); yield 'prepara', f
    for f in range(4): q = [1, .6, .3, 0][f]; arquero(BASE @ T(-.05 * q, 0, 0), .1, -.12 * q, (.46 - .04 * f, .06 + .03 * f, .82 - .06 * f), 0, 0); yield 'golpe', f
    for f in range(6):
        q = [.3, .8, 1.2, 1.45, 1.52, 1.52][f]; arquero(BASE @ T(-.1 * f, 0, .1) @ G(0, -q, 0), .1, 0, (.35, .4, .7), 0, 0, f < 2, 0); arco(BASE @ T(.4 + .03 * f, .3, max(.08, .8 - .2 * f)) @ G(1.2 * min(1, f / 3), .3 * f, .3), 0, 0); yield 'muere', f
TORRE = placa([(-.36, -.5), (-.36, .4), (0, .52), (.36, .4), (.36, -.5), (0, -.6)], -.03, .04)
def torre(M, luz=0):
    pon(TORRE, M @ S(1, 1.12, 1.1), 'bronce', 30); pon(TORRE, M @ T(.05, 0, 0) @ S(1, .92, .94), 'vAzul' if not luz else 'vClaro', 31); cubo(M, (.1, 0, -.02), (.05, .1, .92), 'bronce', 32); cubo(M, (.1, 0, .08), (.05, .66, .1), 'bronce', 32); esf(M, (.12, 0, .08), (.1, .13, .13), 'acero', 33)
def maza(M): palo(M, (0, 0, -.22), (0, 0, .4), .05, 'madera', 36); esf(M, (0, 0, .5), .16, 'acero', 37); [palo(M, (0, 0, .5), (math.cos(a) * .27, math.sin(a) * .27 * .8, .5 + .1 * sen(a * 2)), .07, 'acero', 38, CONO) for a in (0, 1.25, 2.5, 3.75, 5)]; palo(M, (0, 0, .6), (0, 0, .78), .07, 'acero', 38, CONO)
def escudero(M, esc=(.46, -.06, .46), m2=(.12, .44, .62), ang=(0, .2), paso=0, inc=.05, ojos=1, conE=1, luz=0):
    piernas(M, paso, 'plomo', 'acero', .15); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4); esf(C, (0, 0, .6), (.29, .33, .29), 'acero', 5); pon(CIL, C @ T(0, 0, .42) @ S(.29, .32, .08), 'bufanda', 6); [esf(C, (0, s * .34, .78), (.18, .15, .14), 'acero', 7 + (s > 0)) for s in (-1, 1)]
    H_ = C @ T(.03, 0, 1.02) @ G(0, -inc, 0); pon(CIL, H_ @ T(0, 0, .02) @ S(.29, .3, .42), 'acero', 10); esf(H_, (0, 0, .22), (.29, .3, .14), 'acero', 10); pon(CIL, H_ @ T(0, 0, .16) @ S(.31, .32, .06), 'bronce', 11); cubo(H_, (.25, 0, .04), (.12, .44, .11), 'negro', 12); cubo(H_, (.29, 0, -.08), (.07, .06, .24), 'bronce', 13)
    for s in (-1, 1): palo(H_, (0, s * .26, .2), (.02, s * .5, .3), .09, 'hueso', 14); palo(H_, (.02, s * .5, .28), (.08, s * .54, .54), .085, 'hueso', 14, CONO)
    if ojos: [cubo(H_, (.32, s * .11, .04), (.04, .09, .07), 'brillo', 15) for s in (-1, 1)]
    brazo(C, 1, m2, 'plomo', 'acero'); maza(C @ T(*m2) @ G(*ang))
    if conE: torre(C @ T(*esc) @ G(0, -inc, -.18), luz)
def ANIM_escudero():
    for f in range(6): b = ol(f, 6); escudero(BASE @ S(1, 1, 1 + .012 * b), ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); escudero(BASE @ T(0, 0, .04 * abs(a)) @ G(.05 * a, 0, 0), (.48, -.06, .45 + .02 * a), (.12 - .05 * a, .44, .62), paso=.14 * a, inc=.1); yield 'anda', f
    for f in range(4): q = [.4, .8, 1, 1][f]; escudero(BASE @ T(-.06 * q + .015 * (-1) ** f, 0, 0), (.42, -.26 * q, .44), (-.05 * q, .4, .62 + .62 * q), (0, .2 - .9 * q), .1, -.1 * q, 1); yield 'prepara', f
    for f in range(4): q = [1, 1, .7, .2][f]; escudero(BASE @ T(.14 * q, 0, 0), (.36, -.34 * q, .42), (.1 + .46 * q, .3, .62 - .16 * q), (0, .2 + 1.6 * q), .16 * q, .1 + .24 * q); yield 'golpe', f
    for f in range(6):
        q = [.2, .7, 1.15, 1.45, 1.5, 1.5][f]; escudero(BASE @ T(-.12 * f, 0, .12) @ G(0, -q, 0), m2=(.2, .5, .4), ojos=f < 2, conE=0, inc=0); torre(BASE @ T(.5, -.05, [.5, .55, .45, .32, .14, .1][f]) @ G(0, -[.1, .4, .8, 1.2, 1.5, 1.52][f], .3)); yield 'muere', f
def ballesta(M, luz=0, tensa=1):
    palo(M, (-.34, 0, 0), (.62, 0, .02), .055, 'madera', 30); esf(M, (-.36, 0, -.03), (.13, .06, .1), 'madera', 30); c = (.12 if tensa else .42, 0, .05)
    for s in (-1, 1): palo(M, (.5, 0, .02), (.36, s * .34, .02), .05, 'acero', 31); palo(M, (.36, s * .34, .03), c, .016, 'roquete', 32)
    pon(CIL, M @ T(.06, 0, .15) @ G(0, math.pi / 2, 0) @ S(.07, .07, .32), 'bronce', 33); esf(M, (.24, 0, .15), (.05, .08, .08), 'vClaro' if luz > 1 else 'vRojo', 34)
    if tensa: palo(M, (.12, 0, .06), (.72, 0, .06), .03, 'vClaro' if luz else 'hueso', 35)
def francotirador(M, paso=0, inc=.05, b=(.3, .02, .56), bg=(0, .35), luz=0, tensa=1, baja=0, ojos=1, conB=1, sombr=1):
    if baja: palo(M, (.02, .15, .3), (.3, .16, .3), .1, 'abrigo', 1); palo(M, (.3, .16, .3), (.28, .16, .06), .09, 'negro', 2); palo(M, (0, -.15, .26), (-.3, -.15, .08), .1, 'abrigo', 3); esf(M, (.33, .16, .05), (.14, .09, .06), 'negro', 2)
    else: piernas(M, paso, 'abrigo', 'negro')
    C = M @ T(0, 0, .4 - baja) @ G(0, inc, 0) @ T(0, 0, -.4); pon(PONCHO, C @ T(0, 0, .3), 'vino', 5); esf(C, (.04, 0, .82), (.25, .28, .11), 'bufanda', 6); palo(C, (-.16, -.16, .8), (-.46, -.24, .62 + .05 * sen(paso * 9)), .1, 'bufanda', 6, CONO)
    H_ = C @ T(.07, 0, 1.04) @ G(0, -inc, 0); esf(H_, (0, 0, 0), (.27, .29, .25), 'cutis', 8); esf(H_, (.12, 0, -.13), (.22, .25, .12), 'bufanda', 9)
    if ojos: esf(H_, (.25, -.12, .03), (.05, .05, .07), 'negro', 10); esf(H_, (.25, .11, .03), (.08, .09, .09), 'vRojo' if luz < 2 else 'vClaro', 11)
    if sombr: K = H_ @ T(-.02, 0, .13) @ G(0, .06, 0); pon(ALA, K @ S(1.06), 'abrigo', 12); pon(CIL, K @ T(0, 0, .15) @ S(.27, .28, .22), 'abrigo', 13); pon(CIL, K @ T(0, 0, .09) @ S(.29, .3, .07), 'bronce', 14); palo(K, (-.1, -.26, .12), (-.4, -.34, .42), .06, 'vRojo', 15, CONO)
    if conB: brazo(C, 1, (b[0] + .2, .1, b[2] - .02), 'vino'); brazo(C, -1, (b[0] - .16, -.08, b[2] - .04), 'vino'); ballesta(C @ T(*b) @ G(0, bg[1] - inc, 0), luz, tensa)
PONCHO = torno([(.38, 0), (.39, .04), (.32, .22), (.25, .42), (.17, .54), (.001, .56)])
def ANIM_francotirador():
    for f in range(6): a = ol(f, 6); francotirador(BASE @ S(1, 1, 1 + .014 * a), ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); francotirador(BASE @ T(0, 0, .05 * abs(a)) @ G(.05 * a, 0, 0), .18 * a, .12); yield 'anda', f
    for f in range(4): q = [.4, .9, 1, 1][f]; francotirador(BASE, 0, .04, (.34, -.02, .56 + .32 * q), (0, .35 * (1 - q)), [0, 0, 1, 2][f], 1, .16 * q); yield 'prepara', f
    for f in range(4): q = [1, .7, .3, 0][f]; francotirador(BASE @ T(-.1 * q, 0, 0), 0, -.18 * q, (.34 - .08 * q, -.02, .88), (0, -.12 * q), 0, 0, .16); yield 'golpe', f
    for f in range(6):
        q = [.3, .8, 1.2, 1.45, 1.52, 1.52][f]; francotirador(BASE @ T(-.1 * f, 0, .1) @ G(0, -q, 0), .08, 0, ojos=f < 2, conB=0, sombr=f < 1); ballesta(BASE @ T(.45, .3, max(.07, .7 - .18 * f)) @ G(.5, .2 * f, .4), 0, 0)
        if f: K = BASE @ T(-.25, -.3, [0, 1.35, 1.2, .7, .2, .06][f]) @ G(.4 * sen(f), .5 * sen(f * 2), 0); pon(ALA, K, 'abrigo', 12); pon(CIL, K @ T(0, 0, .15) @ S(.27, .28, .22), 'abrigo', 13); pon(CIL, K @ T(0, 0, .09) @ S(.29, .3, .07), 'bronce', 14)
        yield 'muere', f
TUNICA = torno([(.42, 0), (.43, .05), (.36, .22), (.27, .46), (.21, .68), (.001, .72)])
def llama(M, p, r, f=0, g=40): x, y, z = p; esf(M, p, r, 'brasa', g); palo(M, (x, y, z + r * .3), (x - .05, y, z + r * (2.3 + .5 * sen(f * 2.3))), r * .8, 'brasa', g, CONO); esf(M, (x + r * .5, y, z - r * .1), r * .62, 'brillo', g + 1)
def brujo(M, m1=(.34, .3, .5), m2=(.34, -.3, .5), fu=.07, f=0, inc=.05, ojos=1, alto=1, cab=0):
    pon(TUNICA, M @ S(1, 1, alto), 'vino', 1); [palo(M, (.36, y, .05), (.2, y * .5, .6 * alto), .035, 'brasa', 2) for y in (0,)]; pon(CIL, M @ T(0, 0, .1 * alto) @ S(.405, .405, .05), 'brasa', 2); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4) @ T(0, 0, .72 * alto - .72)
    pon(CIL, C @ T(0, 0, .5) @ S(.27, .27, .06), 'bronce', 3); esf(C, (.01, 0, .74), (.29, .33, .11), 'negro', 4); H_ = C @ T(.04, 0, 1.03) @ G(0, cab - inc, 0); esf(H_, (-.03, 0, .03), (.33, .34, .33), 'vino', 5); palo(H_, (-.15, 0, .18), (-.44, 0, .3), .17, 'vino', 5, CONO); esf(H_, (.14, 0, .0), (.23, .26, .25), 'negro', 6)
    for s in (-1, 1): palo(H_, (.0, s * .26, .16), (.02, s * .5, .28), .095, 'hueso', 7); palo(H_, (.02, s * .49, .25), (.12, s * .5, .62), .09, 'hueso', 7, CONO)
    if ojos: [esf(H_, (.34, s * .115, .03), (.06, .065, .08 * ojos), 'brillo', 8) for s in (-1, 1)]
    for s, m in ((1, m1), (-1, m2)): brazo(C, s, m, 'vino', 'cutis', .1)
    if fu: [llama(C, (m[0] + .06, m[1], m[2] + .1 + fu), fu, f + i, 40 + 2 * i) for i, m in enumerate((m1, m2))]
def ANIM_brujo():
    for f in range(6): b = ol(f, 6); brujo(BASE @ T(0, 0, .02), (.34, .3, .52 + .03 * b), (.34, -.3, .52 - .03 * b), .085, f, ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); brujo(BASE @ T(0, 0, .04 * abs(a)) @ G(.07 * a, 0, 0), (.32, .3, .52 + .05 * a), (.32, -.3, .52 - .05 * a), .085, f, .13); yield 'anda', f
    for f in range(4): q = [.4, .8, 1, 1][f]; brujo(BASE @ T(-.05 * q, 0, .03 * q), (.12, .3 + .12 * q, .55 + .42 * q), (.12, -.3 - .12 * q, .55 + .42 * q), .09 + .09 * q, f * 2, -.12 * q, 1.2); yield 'prepara', f
    for f in range(4): q = [1, .8, .4, .1][f]; brujo(BASE @ T(.08 * q, 0, 0), (.36 + .2 * q, .16, .62), (.36 + .2 * q, -.16, .62), [.03, .04, .06, .08][f], f, .22 * q, 1.2); yield 'golpe', f
    for f in range(6):
        q = [.95, .7, .45, .26, .18, .14][f]
        if f < 3: brujo(BASE @ S(1 + .06 * f, 1 + .06 * f, 1), (.2, .45, .5 + .1 * f), (.2, -.45, .5 + .1 * f), .1 + .04 * f, f, 0, 1 - f * .4, q)
        else: pon(TUNICA, BASE @ S(1.15, 1.2, q), 'vino', 1); pon(CIL, BASE @ T(0, 0, .02) @ S(.47, .5, .04), 'brasa', 2); [(palo(BASE, (.12, s * .2, q * .7), (.16, s * .42, q * .7 + .06), .095, 'hueso', 7), palo(BASE, (.16, s * .41, q * .7 + .04), (.26, s * .44, q * .7 + .36), .09, 'hueso', 7, CONO)) for s in (-1, 1)]; esf(BASE, (.12, 0, q * .7), (.24, .26, .13), 'vino', 5); llama(BASE, (-.12, .1, q * .6 + .08), [.14, .1, .06][f - 3], f)
        yield 'muere', f
def baston(M, k=1, f=0): palo(M, (0, 0, -.62), (0, 0, .5), .045, 'madera', 30); calavera(M @ T(0, 0, .62), .48, .03, 1.4, 'alma', 31); [palo(M, (0, s * .1, .48), (-.02, s * .28, .8), .05, 'hueso', 39, CONO) for s in (-1, 1)]; [palo(M, (-.06, y, .72), (-.14 - .1 * k, y * 1.5, .78 + .26 * k * (1 + .3 * sen(f * 2 + y * 20))), .1, 'alma', 38, CONO) for y in (-.08, .08)]
def invocador(M, m1=(.36, .36, .6), m2=(.3, -.26, .5), ang=(0, .05), k=1, f=0, inc=.05, ojos=1, alto=1, conB=1, aura=0):
    pon(TUNICA, M @ S(1, 1, alto), 'morado', 1); pon(CIL, M @ T(0, 0, .09 * alto) @ S(.41, .41, .05), 'bronce', 2); cubo(M, (.27, 0, .36 * alto), (.05, .16, .5 * alto), 'negro', 3); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4) @ T(0, 0, .72 * alto - .72)
    for i in range(7): an = -1.2 + i * .4; palo(C, (math.cos(an) * .26, math.sin(an) * .3, .76), (math.cos(an) * .4, math.sin(an) * .43, .62), .06, 'hueso', 4, CONO)
    H_ = C @ T(.05, 0, 1.02) @ G(0, -inc, 0); esf(H_, (-.06, 0, .06), (.34, .37, .36), 'morado', 5); palo(H_, (-.1, 0, .3), (-.3, 0, .66), .16, 'morado', 5, CONO); calavera(H_ @ T(.08, 0, 0), .76, .02, ojos * 1.3, 'alma', 10)
    brazo(C, 1, m1, 'morado', 'hueso', .1); brazo(C, -1, m2, 'morado', 'hueso', .1)
    if conB: baston(C @ T(*m1) @ G(*ang), k, f)
    for i in range(int(aura * 6)): an = i / 6 * TAU + f * .5; esf(M, (math.cos(an) * .55, math.sin(an) * .5, .15 + .25 * aura + .1 * sen(f + i * 2)), .06, 'alma', 50 + i)
def ANIM_invocador():
    for f in range(6): b = ol(f, 6); invocador(BASE @ S(1, 1, 1 + .012 * b), f=f, ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); invocador(BASE @ T(0, 0, .04 * abs(a)) @ G(.06 * a, 0, 0), (.36 + .05 * a, .36, .6), inc=.12, f=f); yield 'anda', f
    for f in range(4): q = [.4, .8, 1, 1][f]; invocador(BASE @ T(0, 0, .06 * q), (.26, .38, .6 + .26 * q), (.2, -.42, .5 + .5 * q), (0, -.05), 1 + .8 * q, f * 2, -.1 * q, 1.3, aura=q); yield 'prepara', f
    for f in range(4): q = [1, .8, .4, .1][f]; invocador(BASE, (.42, .34, .6 - .12 * q), (.42, -.3, .5), (0, .12), 1.2, f, .16 * q, aura=.5 * q); yield 'golpe', f
    for f in range(6):
        q = [.95, .7, .45, .26, .18, .14][f]
        if f < 3: invocador(BASE @ S(1 + .06 * f, 1 + .06 * f, 1), (.2, .45, .5), (.2, -.45, .5), f=f, ojos=1 - f * .4, alto=q, conB=0)
        else: pon(TUNICA, BASE @ S(1.15, 1.2, q), 'morado', 1); pon(CIL, BASE @ T(0, 0, .02) @ S(.47, .5, .04), 'bronce', 2); calavera(BASE @ T(.16, -.1, q * .7 + .12) @ G(.25, .1, 0), .62, 0, 0, g=10)
        baston(BASE @ T(.3 + .06 * f, .42, [.6, .62, .5, .3, .14, .1][f]) @ G(0, [.1, .4, .8, 1.2, 1.45, 1.5][f], .5), max(.1, 1 - f * .2), f); yield 'muere', f
# ---------- los dos de la Catedral: pilar vivo (una columna que despierta) y ojo alado (un querubín) ----------
TAMBOR = torno([(.001, 0), (.3, 0), (.31, .03), (.29, .06), (.29, .34), (.31, .37), (.3, .4), (.001, .4)]); CAPITEL = torno([(.001, 0), (.29, 0), (.33, .05), (.3, .09), (.36, .2), (.46, .3), (.001, .3)])
def cabezal(M, ojos=1, boca=0, luz=0, g=10):  # el capitel es la cabeza: la cara asoma bajo la losa de arriba
    pon(CAPITEL, M @ S(1.04, 1.04, 1.35), 'talla', g); pon(ARO, M @ T(0, 0, -.21) @ S(.98, .98, 1), 'bronce', g + 1); cubo(M, (0, 0, .47), (1.02, 1.02, .15), 'talla', g + 2); cubo(M, (0, 0, .58), (.8, .8, .08), 'talla', g + 3)
    for s in (-1, 1): esf(M, (.36, s * .44, .33), (.13, .13, .13), 'talla', g + 4); esf(M, (.42, s * .46, .33), (.08, .07, .07), 'bronce', g + 5)
    if ojos or boca: cubo(M, (.3, 0, .2), (.2, .5, .22), 'negro', g + 6)
    if ojos: [cubo(M, (.42, s * .13, .22), (.05, .12, .13 * ojos), 'brillo', g + 7) for s in (-1, 1)]
    if boca: esf(M, (.4, 0, .1), (.12, .2 * boca, .16 * boca), 'negro', g + 8)
    if luz: esf(M, (.52, 0, .1), .15 * luz, 'vRojo', g + 9); esf(M, (.6, 0, .13), .08 * luz, 'vAmbar', g + 9)
def pilar(M, h=0, ojos=1, boca=0, luz=0, pie=(0, 0), br=(0, 0), cab=(0, 0), sep=0, tieso=0):  # h: cuánto se estira; tieso: columna dormida
    if tieso: cubo(M, (0, 0, .1), (.86, .86, .2), 'talla', 1); cubo(M, (0, 0, .24), (.72, .72, .1), 'talla', 2)
    else: [(cubo(M, (.06 + pie[i], s * .24, .1 + max(0, pie[i]) * .3), (.44, .36, .2), 'talla', 1 + i), cubo(M, (pie[i] * .7, s * .2, .26), (.24, .22, .16), 'negro', 3)) for i, s in enumerate((-1, 1))]
    z = .29
    for i in range(3 if tieso else 2): pon(TAMBOR, M @ T(0, 0, z) @ G(0, 0, i * .7) @ S(1, 1, 1 + h), 'talla', 4 + i); palo(M, (.29, -.1 + i * .12, z + .06), (.3, .02 + i * .06, z + .3), .022, 'negro', 7); z += .4 * (1 + h) + sep
    esf(M, (.24, -.14, .42), (.12, .12, .07), 'verdin', 8); esf(M, (-.05, .3, .7), (.13, .1, .09), 'verdin', 8)
    if not tieso:
        for i, s in enumerate((-1, 1)): cubo(M @ T(.12 + br[i] * .3, s * .5, .62 + br[i] * .4) @ G(.2 * s, -br[i], .2 * s), (0, 0, 0), (.26, .24, .3), 'talla', 24 + i); cubo(M @ T(.12 + br[i] * .3, s * .5, .62 + br[i] * .4) @ G(.2 * s, -br[i], .2 * s), (0, 0, .12), (.28, .26, .06), 'bronce', 26 + i)
    cabezal(M @ T(0, 0, z + .02) @ G(cab[0], cab[1], 0), ojos, boca, luz)
R6 = random.Random(9); CASCOTE = [(R6.uniform(-.4, .4), R6.uniform(-.5, .5), R6.uniform(.3, 1.5), R6.uniform(.08, .17), R6.uniform(0, 6)) for _ in range(12)]
def ANIM_pilar():
    for f in range(6): pilar(BASE, tieso=1, ojos=[0, 0, 0, 0, .35, .35][f]); yield 'oculto', f
    for f in range(4):  # despierta: se sacude, se agacha y saca los puños
        pilar(BASE @ G(.07 * (-1) ** f, 0, 0) @ S(1 + .05 * f, 1 + .05 * f, 1), [.2, .05, -.12, .05][f], [.5, 1, 1, 1.2][f], [0, 0, .5, .8][f], br=([-.4, 0, .5, .8][f],) * 2, sep=[.05, .03, 0, .05][f]); yield 'sale', f
    for f in range(6):  # 0-2 en el aire, 3-5 cae y se aplasta
        a = f < 3; pilar(BASE @ G(0, [.05, .1, .12, .04, 0, 0][f], 0) @ S(*[(1, 1, 1), (.96, .96, 1.05), (1, 1, 1), (1.1, 1.1, .86), (1.05, 1.05, .94), (1, 1, 1)][f]), sep=[.03, .06, .04, 0, 0, 0][f], pie=[(-.1, .1), (-.16, .16), (.05, .1), (0, 0), (0, 0), (0, 0)][f], br=([.3, .7, .6, -.3, -.1, 0][f],) * 2); yield 'anda', f
    for f in range(4): pilar(BASE @ T(-.02 * f, 0, 0), [.05, .1, .12, .12][f], 1.3, [.5, .8, 1, 1][f], [.4, .7, 1, 1.25][f], br=(-.4, -.4), cab=(0, -.12 - .05 * f), sep=.02 * f); yield 'prepara', f
    for f in range(4): k = [1, .6, .3, 0][f]; pilar(BASE @ T(.06 * k, 0, 0) @ S(1 + .08 * k, 1 + .08 * k, 1 - .1 * k), 0, 1, 1.1 * k + .1, br=(.4 * k, .4 * k), cab=(0, .22 * k)); yield 'golpe', f
    for f in range(6):  # se desarma: los tambores ruedan y la cabeza queda en el piso
        t = f / 5; e = sua(t)
        if f == 0: pilar(BASE @ G(0, -.12, 0), ojos=.4, boca=.6, sep=.08, br=(.9, .9)); yield 'muere', f; continue
        for i, (dx, dy, gi) in enumerate(((-.5, -.42, 1.57), (.12, .56, 1.5))): z = max(.29, .3 + i * .42 - 1.2 * t * t + .2 * t); pon(TAMBOR, BASE @ T(dx * e, dy * e, z) @ G(gi * e * (1 if i else -1), 0, .6 + i) @ T(0, 0, -.2), 'talla', 4 + i)
        z = max(.02, 1.15 - 1.5 * t * t); cabezal(BASE @ T(.34 * e, -.05 * e, z + .2 * e) @ G(-.5 * e, .3 * e, .2 * e) @ S(.95), 0, 0)
        for i, (x, y, z, r, a_) in enumerate(CASCOTE): pon(ESQ, BASE @ T(x * (1 + 1.1 * e), y * (1 + .8 * e), max(r * .5, z + 1.1 * t - 3 * t * t)) @ G(a_ + 3 * t, a_, 0) @ S(r, r * .9, r * .8), 'talla' if i % 4 else 'bronce', 30 + i)
        yield 'muere', f
PLUMA = [(0, .1), (.2, .36), (.52, .6), (.92, .66), (.8, .5), (.98, .42), (.82, .3), (.92, .18), (.72, .1), (.74, -.02), (.5, -.02), (.42, -.14), (.24, -.1), (0, -.12)]; ALAP = placa(PLUMA, -.03, .03); ALAP2 = placa([(-y, z) for y, z in PLUMA][::-1], -.03, .03)
PLUMON = [(y * .62, z * .6 + .02) for y, z in PLUMA]; ALAC = placa(PLUMON, .02, .07); ALAC2 = placa([(-y, z) for y, z in PLUMON][::-1], .02, .07)
AURO = torno([(.5, -.03), (.58, -.03), (.6, 0), (.58, .03), (.5, .03), (.48, 0), (.5, -.03)])
def ojo(M, ala=0, atras=0, parp=1, luz=0, aro=1, giro=0, mira=0, pup=1):
    for s, me, me2 in ((1, ALAP, ALAC), (-1, ALAP2, ALAC2)):
        A_ = M @ T(-.12, s * .26, .06) @ G(s * ala, 0, -s * atras); pon(me, A_ @ S(1, 1, 1.05), 'pluma', 1 + (s > 0)); pon(me2, A_ @ S(1, .7, .8), 'vAmbar', 3 + (s > 0))
        pon(me, M @ T(-.1, s * .2, -.1) @ G(s * (-.75 - ala * .6), 0, -s * atras) @ S(1, .6, .62), 'pluma', 5 + (s > 0))
    esf(M, (0, 0, 0), (.38, .4, .4), 'pluma', 7); E = M @ G(0, mira, 0)
    esf(E, (.2, 0, -.02), (.26, .29, .29), 'vClaro' if luz else 'iris', 8); esf(E, (.4, 0, -.02), (.1, .1 * pup, .2), 'negro', 9); esf(E, (.46, -.09, .1), .055, 'vClaro', 10)
    esf(M, (0, 0, .12 + .2 * parp), (.38, .4, .15), 'bronce', 11); esf(M, (0, 0, -.22 - .15 * parp), (.33, .35, .08), 'bronce', 12)
    for i in range(3): palo(M, (.2, (i - 1) * .22, .36 + .14 * parp), (.3, (i - 1) * .36, .52 + .14 * parp), .035, 'bronce', 13, CONO)
    if aro:
        H_ = M @ T(-.12, 0, .68 - .6 * (aro - 1)) @ G(.12, -.35 - 1.1 * max(0, aro - 1), 0) @ S(.66 * aro); pon(AURO, H_, 'vClaro' if luz > 1 else 'brillo', 15)
        for i in range(8): a = giro + i * TAU / 8; palo(H_, (math.cos(a) * .6, math.sin(a) * .6, 0), (math.cos(a) * .82, math.sin(a) * .82, 0), .06, 'brillo', 16, CONO)
R7 = random.Random(3); PLUMAS = [(R7.uniform(-.5, .5), R7.uniform(-.9, .9), R7.uniform(.5, 1.2), R7.uniform(0, 6), R7.uniform(.5, 1)) for _ in range(9)]
def ANIM_ojo():
    F = BASE @ T(0, 0, .92)
    for f in range(6): a = ol(f, 6); ojo(F @ T(0, 0, -.07 * a), .42 * a + .05, .1, 1 if f != 4 else .2, giro=f * .13, mira=.05 * a); yield 'quieto', f
    for f in range(4): ojo(F @ T(-.02, 0, .03 * (f % 2)), .55, .05, 1.15, 1 + f % 2, 1.1 + .14 * f, f * .35, pup=.5); yield 'prepara', f
    for f in range(4): k = [.3, .7, 1, 1][f]; ojo(F @ T(-.14 * k, 0, .12 * k) @ G(0, -.25 * k, 0), .75 * k, .7 * k, 1 - .5 * k, giro=f * .3, mira=.2 * k); yield 'pliega', f
    for f in range(4): ojo(F @ T(.06, 0, -.22) @ G(0, -.1, 0) @ S(1.1, .94, .94), .1 + .12 * (f % 2), .85, 1.25, 0, .9, f * .4, pup=.6); yield 'golpe', f
    for f in range(6):
        t = f / 5; z = max(.2, .92 - 1.1 * t * t)
        if f < 2: ojo(BASE @ T(0, 0, z) @ G(.2 * f, -.3, 0), -.5, .2, -.1, aro=0)
        else: esf(BASE, (0, 0, z), (.32, .34, .24), 'pluma', 7); esf(BASE, (.14, 0, z + .04), (.22, .3, .22), 'bronce', 8)
        pon(AURO, BASE @ T(-.1 + .3 * t, .5 * t, max(.05, 1.5 - 1.6 * t * t)) @ G(.2 * (1 - t), 1.2 * t * (1 - t), 0) @ S(.62), 'brillo', 15)
        for i, (x, y, zz, a, r) in enumerate(PLUMAS):
            if f: esf(BASE @ T(x * (1 + .5 * t) + .05 * ol(f, 3, a), y * (1 + .35 * t), max(.04, zz + .4 * t - 1.35 * t)) @ G(a * (1 - t), .6 * (1 - t), a), (0, 0, 0), (.26 * r, .1 * r, .03), 'pluma', 20 + i)
        yield 'muere', f
# ---------- la tropa del Cabo Torreón: guardia del portón, artillero y corneta (rojo, oro y acero, como los paños del castillo) ----------
FALDA = torno([(.2, .3), (.34, 0), (.36, .02), (.3, .3), (.001, .32)])
def tropa(C, g=5):  # casaca roja con botones y cinto dorado
    esf(C, (0, 0, .62), (.25, .28, .25), 'vRojo', g); pon(FALDA, C @ T(0, 0, .3), 'vRojo', g); pon(CIL, C @ T(0, 0, .47) @ S(.265, .285, .07), 'negro', g + 1); esf(C, (.27, 0, .47), (.05, .07, .06), 'brillo', g + 2)
def cara(H_, ojos=1, bigote=0, boca=0, g=10):
    esf(H_, (0, 0, 0), (.27, .28, .25), 'cutis', g); esf(H_, (.27, 0, -.04), (.06, .06, .05), 'cutis', g + 1)
    if ojos: [esf(H_, (.245, s * .12, .03), (.04, .045, .065 * ojos), 'negro', 14) for s in (-1, 1)]
    if bigote: [palo(H_, (.27, s * .01, -.1), (.2, s * .26, -.04 + .05 * bigote), .06, 'madera', 15, CONO) for s in (-1, 1)]
    if boca: esf(H_, (.25, 0, -.14), (.04, .07, .05 * boca), 'negro', 16)
PAVES = placa([(-.42, -.62), (-.46, .42), (-.24, .56), (0, .64), (.24, .56), (.46, .42), (.42, -.62)], -.05, .05)
def paves(M, luz=0):  # el portón que lleva de escudo: madera con herrajes, paño rojo y los galones
    pon(PAVES, M, 'brillo' if luz else 'bronce', 40); pon(PAVES, M @ T(.03, 0, 0) @ S(1, .84, .88), 'vRojo' if luz < 2 else 'vClaro', 41)
    for z in (-.2, .08): palo(M, (.1, -.27, z + .17), (.1, 0, z), .05, 'brillo', 42); palo(M, (.1, .27, z + .17), (.1, 0, z), .05, 'brillo', 42)
    [esf(M, (.09, s * .34, z), .05, 'acero', 43) for s in (-1, 1) for z in (-.46, .36)]
def guardia(M, esc=(.46, -.02, .6), ang=(0, 0), paso=0, inc=.04, ojos=1, conE=1, luz=0, alto=0):
    piernas(M, paso, 'plomo', 'negro', .15); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4); tropa(C); [esf(C, (0, s * .33, .8), (.17, .15, .13), 'brillo', 8) for s in (-1, 1)]
    H_ = C @ T(.02, 0, 1.08 + alto) @ G(0, -inc, 0); cara(H_, ojos); pon(CIL, H_ @ T(-.01, 0, .17) @ S(.3, .31, .26), 'acero', 17); esf(H_, (-.01, 0, .3), (.3, .31, .13), 'acero', 17); pon(CIL, H_ @ T(0, 0, .08) @ S(.33, .34, .06), 'brillo', 18); cubo(H_, (.29, 0, .0), (.05, .07, .22), 'acero', 19)
    for i in range(4): esf(H_, (.2 - .16 * i, 0, .5 - .03 * i * i), (.13, .08, .13), 'vAzul', 20)
    brazo(C, 1, (esc[0] - .1, .24, esc[2]), 'vRojo', 'roquete'); brazo(C, -1, (esc[0] - .1, -.24, esc[2]), 'vRojo', 'roquete')
    if conE: paves(C @ T(*esc) @ G(ang[0], ang[1] - inc, 0), luz)
def ANIM_guardia():
    for f in range(6): b = ol(f, 6); guardia(BASE @ S(1, 1, 1 + .012 * b), (.46, -.02, .6 + .01 * b), ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); guardia(BASE @ T(0, 0, .04 * abs(a)) @ G(.06 * a, 0, 0), (.47, -.02, .62 + .02 * a), (.05 * a, 0), .16 * a, .08); yield 'anda', f
    for f in range(6): q = [.5, 1, 1, 1, 1, 1][f]; guardia(BASE @ T(.02 * ol(f, 3), 0, -.05 * q), (.5, -.02, .6 + .05 * q), (0, -.06 * q), .1, .12 * q, 1, 1, 1 + (f in (2, 5)), -.05 * q); yield 'cubre', f
    for f in range(6): q = [-.5, -1, 1, 1, .5, .1][f]; guardia(BASE @ T(.16 * q, 0, .04 * (f == 2)), (.46 + .2 * max(0, q), -.02, .62 + .1 * max(0, -q)), (0, .3 * q), .16 * q, .2 * q, 1, 1, f == 1); yield 'golpe', f
    for f in range(6): q = [.2, .7, 1.15, 1.45, 1.5, 1.5][f]; guardia(BASE @ T(-.12 * f, 0, .12) @ G(0, -q, 0), (.3, 0, .6), ojos=0, conE=0, inc=0); paves(BASE @ T(.5, -.05, [.62, .58, .45, .3, .1, .1][f]) @ G(0, [.1, .4, .8, 1.2, 1.5, 1.52][f], .2)); yield 'muere', f
def mortero(M, ang=0, luz=0, rueda=0, humo=0):
    for s in (-1, 1):
        R_ = M @ T(0, s * .3, .2) @ G(0, rueda, 0); pon(CIL, R_ @ G(math.pi / 2, 0, 0) @ S(.21, .21, .07), 'madera', 40); [palo(R_, (-.17 * math.cos(a), 0, -.17 * sen(a)), (.17 * math.cos(a), 0, .17 * sen(a)), .03, 'bronce', 41) for a in (0, 1.57)]; esf(R_, (0, s * .04, 0), .06, 'brillo', 41)
    cubo(M, (-.05, 0, .22), (.42, .4, .12), 'madera', 42); K = M @ T(0, 0, .34) @ G(0, .75 - ang, 0); esf(K, (0, 0, -.02), (.25, .25, .23), 'bronce', 43); pon(CIL, K @ T(0, 0, .2) @ S(.21, .21, .36), 'bronce', 43); pon(CIL, K @ T(0, 0, .4) @ S(.27, .27, .1), 'brillo', 44); pon(CIL, K @ T(0, 0, .455) @ S(.17, .17, .02), 'brasa' if luz else 'negro', 45); pon(CIL, K @ T(0, 0, .1) @ S(.23, .23, .05), 'brillo', 44)
    if humo: [esf(K, (.09 * sen(i * 2.1), .1 * math.cos(i * 1.7), .55 + .13 * i), .17 - .02 * i, ['vAmbar', 'roquete', 'fantasma', 'roquete'][i], 46) for i in range(1 + humo)]
def artillero(M, paso=0, inc=.1, m1=(.36, .2, .52), m2=(.36, -.2, .52), ojos=1, cab=0, boca=0, bg=1):
    piernas(M, paso, 'roquete', 'negro'); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4); tropa(C); palo(C, (.2, .2, .82), (.16, -.24, .5), .05, 'roquete', 8); esf(C, (0, 0, .82), (.2, .23, .07), 'vAzul', 9)
    H_ = C @ T(.04, 0, 1.06) @ G(0, cab - inc, 0); cara(H_, ojos, bg, boca)
    pon(CIL, H_ @ T(-.01, 0, .17) @ S(.29, .3, .12), 'vAzul', 17); [esf(H_, (.02, s * .22, .24), (.17, .25, .16), 'vAzul', 18) for s in (-1, 1)]; [palo(H_, (.17, s * .08, .2), (.12, s * .42, .3), .035, 'brillo', 19) for s in (-1, 1)]; esf(H_, (.2, 0, .27), (.05, .07, .07), 'vRojo', 20)
    brazo(C, 1, m1, 'vRojo'); brazo(C, -1, m2, 'vRojo')
def ANIM_artillero():
    N = lambda x=0, **k: mortero(BASE @ T(.42 + x, 0, 0), **k); A_ = lambda x=0, z=0, **k: artillero(BASE @ T(-.34 + x, 0, z), **k)
    for f in range(6): b = ol(f, 6); N(); A_(0, .01 * b, ojos=f != 4, bg=1 + .5 * b, m2=(.12, -.34, .4)); yield 'quieto', f
    for f in range(6): a = ol(f, 6); N(rueda=f * .52); A_(.05, .04 * abs(a), paso=.17 * a, inc=.26, bg=1 + a); yield 'anda', f
    for f in range(4): q = [.3, .7, 1, 1][f]; N(ang=.5 * q, luz=f % 2); A_(-.04, 0, inc=.1 - .2 * q, m1=(.4, .16, .62 + .1 * q), m2=(.05, -.3, .5 + .85 * q), ojos=1.2, bg=1.5, cab=-.1 * q); yield 'prepara', f
    for f in range(4): q = [1, .7, .3, 0][f]; N(-.12 * q, ang=.5 - .1 * f, luz=f < 2, humo=[1, 3, 2, 0][f]); A_(-.12 * q, 0, inc=-.12 * q, m1=(.1, .3, 1.06), m2=(.1, -.3, 1.06), ojos=.1 if f < 2 else 1, boca=f < 2, bg=2 * q); yield 'golpe', f
    for f in range(6):
        q = [.3, .8, 1.2, 1.45, 1.52, 1.52][f]; artillero(BASE @ T(-.34 - .06 * f, 0, .1) @ G(0, -q, 0), inc=0, m1=(.3, .4, .7), m2=(.3, -.4, .7), ojos=0, bg=0); t = min(1, f / 3); mortero(BASE @ T(.46 + .05 * f, 0, .22 * t) @ G(1.35 * t, 0, .2 * t), rueda=f); yield 'muere', f
def clarin(M, luz=0):  # corneta de bronce con su banderín
    palo(M, (-.02, 0, 0), (.5, 0, .04), .04, 'brillo', 40); palo(M, (.44, 0, .035), (.66, 0, .055), .09, 'brillo', 41); pon(CONO, M @ T(.58, 0, .05) @ G(0, -math.pi / 2, 0) @ S(.2, .2, .26), 'brillo', 41); esf(M, (.7, 0, .06), (.03, .13, .13), 'vClaro' if luz else 'bronce', 42)
    cubo(M, (.26, 0, -.15), (.26, .03, .24), 'vAzul', 43); cubo(M, (.26, .0, -.04), (.28, .05, .04), 'brillo', 44)
def corneta(M, paso=0, inc=.03, clar=(.3, .02, .98), ang=0, m2=(.1, -.34, .46), ojos=1, cab=0, sopla=0, luz=0, conC=1, susto=0):
    piernas(M, paso, 'roquete', 'negro', .11); C = M @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4) ; tropa(C); [palo(C, (.25, s * .14, .78), (.25, -s * .14, .52), .035, 'roquete', 8) for s in (-1, 1)]; [esf(C, (0, s * .3, .82), (.12, .11, .06), 'brillo', 9) for s in (-1, 1)]
    H_ = C @ T(.02, 0, 1.06) @ G(0, cab - inc, 0); cara(H_, ojos, 0, susto); [esf(H_, (.2, s * .2, -.08), .07 + .06 * sopla, 'cutis' if not sopla else 'vRojo', 12) for s in (-1, 1)]
    pon(CIL, H_ @ T(-.02, 0, .33) @ S(.25, .26, .38), 'vRojo', 17); pon(CIL, H_ @ T(-.02, 0, .52) @ S(.29, .3, .06), 'negro', 18); pon(CIL, H_ @ T(-.01, 0, .18) @ S(.28, .29, .07), 'brillo', 18); esf(H_, (.22, 0, .36), (.05, .09, .1), 'brillo', 19); [esf(H_, (.14 - .03 * i, 0, .62 + .1 * i), .08 - .01 * i, 'vAmbar', 20) for i in range(3)]
    if conC: clarin(C @ T(*clar) @ G(0, -inc - ang, 0), luz); brazo(C, 1, (clar[0] + .12, .08, clar[2] - .05), 'vRojo', 'roquete')
    else: brazo(C, 1, (.2, .34, .5), 'vRojo', 'roquete')
    brazo(C, -1, m2, 'vRojo', 'roquete')
def ANIM_corneta():
    for f in range(6): b = ol(f, 6); corneta(BASE @ S(1, 1, 1 + .014 * b), clar=(.12, .3, .5), ang=-.2, ojos=f != 4); yield 'quieto', f
    for f in range(6): a = ol(f, 6); corneta(BASE @ T(0, 0, .06 * abs(a)) @ G(.05 * a, 0, 0), .19 * a, .1, (.12, .3, .52 + .03 * a), -.2, (.1 - .14 * a, -.34, .48)); yield 'anda', f
    for f in range(6): q = [.5, .9, 1, 1, 1, .6][f]; w = f in (2, 3, 4); corneta(BASE @ T(.03 * (-1) ** f * w, 0, .05 * w), 0, -.14 * q, (.28, .0, 1.0), .28 * q, (.05, -.4, .62 + .1 * q), .1 if w else 1.1, -.06 * q, q * w, f % 2 and w); yield 'toca', f
    for f in range(5): q = [.5, 1, 1, 1, 1][f]; corneta(BASE @ T(-.05 * q + .02 * (-1) ** f, 0, -.03), .05 * (-1) ** f, -.08, (.2, .08, .56), .9, (.24, -.16, .62), 1.35, .1, susto=1.2); yield 'susto', f
    for f in range(6):
        q = [.3, .8, 1.2, 1.45, 1.52, 1.52][f]; corneta(BASE @ T(-.1 * f, 0, .1) @ G(0, -q, 0), .1, 0, ojos=0, conC=0, m2=(.35, -.4, .7), susto=f < 3); clarin(BASE @ T(.3 + .04 * f, .3, max(.13, 1.0 + .2 * f - .16 * f * f)) @ G(1.3 * min(1, f / 3), .8 * f if f < 3 else .1, .5)); yield 'muere', f
# ---------- las cosas del cuartel, para las salas de la Fortaleza (de frente) ----------
# ---------- premios del Cabo Torreón: el caballito de madera con ruedas (montura) y la almena para la casa (ícono) ----------
def caballito(M, rueda=0, cab=0, cola=0, riendas=0):
    for sy in (-1, 1):
        palo(M, (-.46, sy * .2, .13), (.46, sy * .2, .13), .055, 'vRojo', 1 + (sy > 0))  # la tabla de abajo, roja
        for i, x in enumerate((-.36, .36)):
            palo(M, (x, sy * .24, .14), (x, sy * .33, .14), .14, 'bronce', 3 + i * 2 + (sy > 0)); palo(M, (x, sy * .31, .14), (x, sy * .35, .14), .06, 'vRojo', 7)
            a = rueda + i * .6; [palo(M, (x, sy * .345, .14), (x + math.cos(a + q * TAU / 3) * .11, sy * .345, .14 + math.sin(a + q * TAU / 3) * .11), .022, 'madera', 8) for q in range(3)]
        for i, x in enumerate((-.28, .28)): palo(M, (x * 1.12, sy * .19, .16), (x, sy * .13, .5), .075, 'cutis', 10 + i * 2 + (sy > 0))
    C = M @ T(0, 0, .56); esf(C, (0, 0, 0), (.42, .23, .2), 'cutis', 14); esf(C, (-.24, 0, .04), (.2, .22, .19), 'cutis', 14)
    pon(ARO, C @ T(.02, 0, 0) @ G(0, math.pi / 2, 0) @ S(.42, .5, 1.5) @ T(0, 0, -.0), 'vRojo', 15); esf(C, (-.04, 0, .15), (.2, .21, .09), 'vRojo', 16); esf(C, (-.22, 0, .22), (.05, .17, .08), 'bronce', 17)  # montura
    palo(C, (-.4, 0, .06), (-.62, 0, .12 + .1 * cola), .07, 'roquete', 18); palo(C, (-.6, 0, .13 + .1 * cola), (-.7, 0, -.16 + .14 * cola), .08, 'roquete', 18, CONO)
    H_ = C @ T(.3, 0, .08) @ G(0, cab, 0); palo(H_, (0, 0, 0), (.2, 0, .36), .15, 'cutis', 20); esf(H_, (.24, 0, .44), (.18, .15, .16), 'cutis', 21); esf(H_, (.42, 0, .37), (.14, .12, .11), 'cutis', 21); esf(H_, (.53, 0, .34), (.05, .09, .07), 'roquete', 22)
    for i in range(5): esf(H_, (-.09 + i * .055, 0, .16 + i * .12), (.085, .06, .09), 'roquete', 23)  # crin de lana
    esf(H_, (.3, 0, .6), (.1, .055, .07), 'roquete', 23)
    for sy in (-1, 1):
        pon(PUNTA, H_ @ T(.17, sy * .09, .63) @ S(.055, .05, .16), 'cutis', 24); esf(H_, (.31, sy * .135, .48), (.04, .035, .055), 'negro', 25)
        palo(H_, (.38, sy * .13, .28), (.38, sy * .11, .48), .026, 'vRojo', 26); palo(H_, (.38, sy * .13, .34), (-.1, sy * .17, .2 + riendas), .022, 'vRojo', 26); esf(H_, (.38, sy * .14, .34), .038, 'bronce', 27)
def ANIM_caballito():
    for f in range(2): caballito(BASE, 0, .04 * f, .2 * f); yield 'quieto', f
    for f in range(6): caballito(BASE @ T(0, 0, .03 * abs(ol(f, 6))) @ G(0, .05 * ol(f, 6, 1), 0), f * TAU / 18, .1 * ol(f, 6, .6), .8 * abs(ol(f, 6, 2)), .03 * ol(f, 6)); yield 'anda', f
def ANIM_almena():  # el mueble: dos dientes de muralla con paño y un farol de guardia
    M = BASE; cubo(M, (0, 0, .34), (.46, 1.36, .68), 'losa', 1); cubo(M, (0, 0, .05), (.54, 1.44, .1), 'piedra', 2); cubo(M, (0, 0, .7), (.52, 1.42, .08), 'losa', 3)
    for i, y in enumerate((-.56, 0, .56)): cubo(M, (0, y, .88), (.46, .28, .3), 'losa', 4 + i); cubo(M, (0, y, 1.04), (.5, .32, .06), 'hueso', 7 + i)
    for z, l in ((.24, (-.45, 0, .45)), (.44, (-.22, .22))): [cubo(M, (.236, y, z), (.02, .3, .1), 'piedra', 10 + int(y * 10)) for y in l]
    pon(placa([(-.17, .68), (.17, .68), (.17, .22), (0, .1), (-.17, .22)], .24, .27), M, 'vRojo', 20)
    for z in (.36, .5): [palo(M, (.285, s * .11, z - .06), (.285, 0, z + .04), .025, 'bronce', 21) for s in (-1, 1)]
    yield 'icono', 0
def ANIM_cuartel():
    M = BASE
    for s in (-1, 1): palo(M, (-.1, s * .5, 0), (0, s * .2, 1.0), .06, 'madera', 1)
    palo(M, (-.4, 0, 0), (-.05, 0, 1.1), .06, 'madera', 2)
    for r, m, g in ((.72, 'mortaja', 4), (.58, 'vRojo', 5), (.42, 'roquete', 6), (.26, 'vRojo', 7), (.1, 'brillo', 8)): pon(CIL, M @ T(.06 + .03 * g / 4, 0, .98) @ G(0, math.pi / 2 - .12, 0) @ S(r, r, .1), m, g)
    for y, z, a in ((-.2, 1.2, .3), (.3, .78, -.2)): palo(M, (.12, y, z), (.62, y + a * .5, z + .12), .035, 'hueso', 9); [palo(M, (.52, y + a * .4, z + .1), (.7, y + a * .55 + q, z + .2), .04, 'vAzul', 10) for q in (-.06, .06)]
    yield 'diana', 0
    for s in (-1, 1): cubo(M, (0, s * .92, .5), (.14, .13, 1.0), 'madera', 1); esf(M, (0, s * .92, 1.05), .1, 'brillo', 2)
    for z in (.28, .8): cubo(M, (0, 0, z), (.1, 1.8, .12), 'madera', 3)
    for i, y in enumerate((-.6, -.2, .2, .6)):
        palo(M, (.2, y, .04), (.1, y, 1.05), .05, 'acero' if i % 2 else 'sombrero', 5 + i)
        if i % 2: palo(M, (.1, y, 1.0), (.08, y, 1.42), .1, 'acero', 10 + i, CONO); cubo(M, (.16, y, .42), (.08, .28, .07), 'brillo', 14)
        else: palo(M, (.1, y, 1.05), (.08, y, 1.4), .11, 'acero', 10 + i, CONO); esf(M, (.12, y, 1.0), (.08, .13, .06), 'vRojo', 15)
    yield 'armero', 0
    for n, z, x in ((3, .2, .12), (2, .5, .02), (1, .8, -.08)): [esf(M, (x, (i - (n - 1) / 2) * .42, z), .215, 'plomo', 1 + n * 4 + i) for i in range(n)]
    yield 'balas', 0
    palo(M, (0, 0, 0), (0, 0, 2.0), .055, 'madera', 1); esf(M, (0, 0, 2.02), .1, 'brillo', 2); esf(M, (0, 0, .05), (.3, .3, .09), 'piedra', 3); palo(M, (.02, -.46, 1.78), (.02, .46, 1.78), .05, 'brillo', 4)
    pon(placa([(-.4, 1.74), (.4, 1.74), (.4, .72), (.2, .52), (0, .72), (-.2, .52), (-.4, .72)], .04, .09), M, 'vRojo', 5)
    for z in (1.02, 1.3): [palo(M, (.13, s * .24, z + .16), (.13, 0, z), .05, 'brillo', 6) for s in (-1, 1)]
    yield 'pendon', 0
    esf(M, (0, 0, .5), .34, 'plomo', 1); yield 'balin', 0
for n, f in globals()['ANIM_' + QUIEN]():
    if os.environ.get('SOLO') and n not in os.environ['SOLO'].split(','):
        for o, *_ in obs: bpy.data.objects.remove(o)
        obs.clear(); continue
    cuadro(f'{n}{f}')
