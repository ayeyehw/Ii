# La pijamada: en la segunda vuelta de la Cripta, los de siempre y tres invitados andan con gorro de dormir, y al entrar los encuentras durmiendo.
# Son los mismos modelos, poses, cámara y paletas de enemigos.py y nuevos.py; aquí solo se les pone el gorro y se suma la fila `duerme`.
# Uso: python gorros.py <zombi|corredor|bomba|craneo|limo|monaguillo|guardia|pinche> lado <carpeta>/<nombre>   (Python con `bpy`; SOLO=duerme para una animación)
# Después: python3 gorros.py bajar <carpeta> ../../public/jornada/calabozo/gorros.png [para_mirar.png]   (imprime las filas y la nariz de cada uno)
import os, sys, json
ME = os.path.dirname(os.path.abspath(__file__)); Q = sys.argv[1]
ORDEN = {'zombi': ('z', dict(quieto=6, anda=6, prepara=4, golpe=4, muere=6)), 'corredor': ('r', dict(quieto=6, anda=6, prepara=4, golpe=4, muere=6)), 'bomba': ('k', dict(quieto=6, anda=6, prepara=4, muere=6)),
 'craneo': ('c', dict(quieto=6, carga=4, muere=6)), 'limo': ('m', dict(anda=6, golpe=4, muere=6)), 'monaguillo': ('M', dict(quieto=6, anda=6, toca=6, susto=5, muere=6)),
 'guardia': ('D', dict(quieto=6, anda=6, cubre=6, golpe=6, muere=6)), 'pinche': ('j', dict(quieto=6, anda=6, avisa=4, lanza=4, silba=4, muere=6, plato=4))}
if Q == 'bajar':
    from PIL import Image
    D, O = sys.argv[2:4]; ver = sys.argv[4] if len(sys.argv) > 4 else None; s = open(ME + '/nuevos_px.py').read(); sys.argv = ['nuevos_px.py', D, 'gorros', O]; exec(s[:s.index('fs = sorted(')])
    filas = [(q, n, k) for q, (_, l) in ORDEN.items() for n, k in {**l, 'duerme': 6}.items()]; h = Image.new('RGBA', (W * 6, H * len(filas))); j0 = {}
    for j, (q, n, k) in enumerate(filas):
        j0.setdefault(q, j)
        for f in range(k): h.paste(bajar(f'{D}/{q}/{n}{f}'), (f * W, j * H))
    h.save(O, optimize=True); print(h.size)
    for q, (c, l) in ORDEN.items(): print(f"  {c}: {{f0: {j0[q]}, duerme: {j0[q] + len(l)}, nariz: {json.load(open(f'{D}/{q}/nariz.json'))}}},")
    if ver: v = Image.new('RGBA', h.size, (52, 50, 66, 255)); v.paste(h, (0, 0), h); v.resize((v.width * 3, v.height * 3), 0).save(ver)
    sys.exit()

# ---------- el gorro, y dónde va en cada cabeza ----------
nG = [0]; NAR = []
def gorrito(H_, p=(0, 0, 0), s=1, nariz=None):  # cae hacia el lado que mira a la cámara, con el pompón colgando; nariz: de dónde sale la burbuja al dormir
    nG[0] += 1; v = math.sin(nG[0] / 6 * TAU); M = H_ @ T(*p) @ S(s)
    p_ = [(0, 0, 0), (-.07, -.05, .2), (-.14, -.2, .38), (-.12, -.42, .4), (-.05, -.62 - .02 * v, .22), (.0, -.7 - .05 * v, .0 + .03 * v)]; r_ = [.31, .245, .175, .13, .1, .075]
    for i in range(5): palo(M, p_[i], p_[i + 1], (r_[i] + r_[i + 1]) / 2, 'morado', 56); esf(M, p_[i], r_[i], 'morado', 56)
    esf(M, p_[5], .145, 'roquete', 57)
    if nariz: q = H_ @ Vector(nariz); NAR.append((28 + q.x * PXU, 35 - (q.y * math.cos(math.radians(70)) + q.z * math.sin(math.radians(70))) * PXU))
def raya(H_, x, y, z, a=.075, mat='negro', baja=.03):  # ojos cerrados
    for s in (-1, 1): palo(H_, (x, s * y - a, z), (x + .015, s * y, z - baja), .024, mat, 15); palo(H_, (x + .015, s * y, z - baja), (x, s * y + a, z), .024, mat, 15)
def mecha_(H_, m):  # la mecha asoma por delante del gorro; dormido, solo un hilo de brasa
    palo(H_, (.2, 0, .24), (.27, 0, .3 + .2 * abs(m)), .045, 'sombrero', 30)
    if m > 0: esf(H_, (.28, 0, .33 + .2 * m), (.1, .1, .12), 'vRojo', 31); esf(H_, (.3, 0, .33 + .2 * m), (.09, .06, .07), 'brillo', 32)
    else: esf(H_, (.27, 0, .34), .045, 'vRojo', 31)
def parpado(K, r=1):  # los ojos de una calavera, tapados
    [esf(K @ S(r), (.29, s * .16, .05), (.12, .125, .135), 'hueso', 42) for s in (-1, 1)]; raya(K @ S(r), .415, .16, .04, .07)
PON = {
 'zombi': [("esf(H_, (-.05, .1, .27), (.22, .22, .15), 'carne', 11); palo(H_, (-.1, .1, .4), (.1, .1, .36), .03, 'negro', 11)", "gorrito(H_, (-.07, 0, .27), .92, (.44, -.12, -.12))"),
   ("    esf(H_, (0, -.38, 0), (.09, .06, .1), 'piel', 16)\n", "    esf(H_, (0, -.38, 0), (.09, .06, .1), 'piel', 16)\n    if not ojos: raya(H_, .345, .16, .02)\n")],
 'corredor': [("    ojos_(H_, .24, .16, .12, .085, ojos)\n", "    ojos_(H_, .24, .16, .12, .085, ojos); gorrito(H_, (-.13, 0, .22), .8, (.46, -.1, -.04))\n    if not ojos: raya(H_, .285, .16, .1)\n")],
 'bomba': [("palo(H_, (-.05, 0, .33), (-.12, 0, .33 + .24 * mecha), .045, 'sombrero', 30); esf(H_, (-.12, 0, .36 + .24 * mecha), (.1, .1, .12), 'vRojo', 31); esf(H_, (-.12, 0, .36 + .24 * mecha), (.115, .06, .07), 'brillo', 32)",
   "mecha_(H_, mecha); gorrito(H_, (-.09, 0, .28), .86, (.42, -.1, -.14)); parpado(H_, .92) if not ojos and mecha < 0 else 0")],
 'craneo': [("(0, .32, .72)", "(0, .2, .3)"), ("calavera(M @ G(0, cab, 0), 1.0, boca, ojos * 1.5, 'alma');", "calavera(M @ G(0, cab, 0), 1.0, boca, ojos * 1.5, 'alma'); gorrito(M @ G(0, cab, 0), (-.1, 0, .31), .94, (.46, -.1, -.14)); parpado(M @ G(0, cab, 0)) if not ojos and fu < .3 else 0;")],
 'limo': [("def limo(M, h=1, ab=0, hu=0, boca=0):", "def limo(M, h=1, ab=0, hu=0, boca=0, ojos=1.2):"), ("@ S(1, 1, 1 / h), .82, boca, 1.2);", "@ S(1, 1, 1 / h), .82, boca, ojos); gorrito(L @ S(1, 1, 1 / h), (-.06, 0, .57 * h), .88, (.66, -.18, .26 * h)); parpado(L @ T(.3, -.1, .33 + hu) @ G(.1, -.1, 0) @ S(1, 1, 1 / h), .82) if not ojos else 0;")],
 'monaguillo': [("palo(H_, (-.1, 0, .5), (-.36, 0, .82), .17, 'vino', 5, CONO)", "gorrito(H_, (-.09, 0, .58), .98, (.42, -.1, .22)); raya(H_, .385, .13, .33, .065, 'brillo') if not ojos and alto > .6 else 0")],
 'guardia': [("    for i in range(4): esf(H_, (.2 - .16 * i, 0, .5 - .03 * i * i), (.13, .08, .13), 'vAzul', 20)\n", "    gorrito(H_, (-.06, 0, .37), .9, (.34, -.08, -.06)); raya(H_, .265, .12, .03, .06) if not ojos else 0\n")],
 'pinche': [("pon(CIL, H_ @ T(-.03, 0, .23) @ G(0, -.15, 0) @ S(.2, .21, .12), 'roquete', 18); esf(H_, (-.06, 0, .36), (.24, .25, .12), 'roquete', 19)", "gorrito(H_, (-.07, 0, .23), .82, (.36, -.06, -.06))"),
   ("pon(CIL, K @ T(0, 0, .06) @ S(.2, .21, .12), 'roquete', 18); esf(K, (-.03, 0, .18), (.24, .25, .11), 'roquete', 19)", "gorrito(K, (0, 0, .06), .9)")],
}
fin = 'exec(fuente[corte:])' if Q == 'pinche' else "for n, f in globals()['ANIM_' + QUIEN]():"; src_ = open(ME + ('/nuevos.py' if Q == 'pinche' else '/enemigos.py')).read(); src_ = src_[:src_.index(fin)]
for a_, b_ in PON[Q]: assert src_.count(a_) == 1, (src_.count(a_), a_[:60]); src_ = src_.replace(a_, b_)
exec(src_)

# ---------- cómo duerme cada uno ----------
def sentado(y, z, mat, pie, r=.1, x0=.04, x1=.44):  # sentado, con las piernas estiradas
    for s in (-1, 1): palo(BASE, (x0, s * y, z), (x1, s * (y + .08), z - .03), r, mat, 40 + (s > 0)); esf(BASE, (x1 + .06, s * (y + .09), z), (r * .85, r, r * 1.4), pie, 42 + (s > 0))
def duerme(f):
    b = ol(f, 6); a = max(0, b)  # respira: b sube y baja; a: solo al soltar el aire
    if Q == 'zombi': zombi(BASE @ T(-.14, 0, -.25), .2 + .03 * b, (.3, .3), 0, (-.2, .36 + .05 * b), .02 + .05 * a, 0, .34); sentado(.16, .13, 'abrigo', 'piel')
    elif Q == 'corredor': corredor(BASE @ T(-.05, 0, -.04), (-.02, .06), (.3, .36), -.12 + .02 * b, .28 + .03 * b, .02 + .05 * a, 0, .2)
    elif Q == 'bomba': bomba(BASE @ T(-.12, 0, -.24) @ G(-.05, .1 + .02 * b, 0), 0, 0, 0, 0, -1, -.05, .3 + .05 * b, .02 + .08 * a); sentado(.13, .08, 'hueso', 'hueso', .06)
    elif Q == 'craneo': craneo(BASE @ T(0, 0, .3 + .01 * b) @ G(.22, .06 - .03 * b, 0), f, .02 + .1 * a, 0, .22)
    elif Q == 'limo': limo(BASE, .74 + .06 * b, 0, -.02, .02 + .08 * a, 0)
    elif Q == 'monaguillo': monaguillo(BASE, (.38, .06, .6), .06 * b, (-.14, .34 + .04 * b), 0, .8, 0)
    elif Q == 'guardia': guardia(BASE @ S(1, 1, 1 + .008 * b), (.46, -.02, .58), (0, .12), 0, .3 + .03 * b, 0, 1, 0, -.16)
    elif Q == 'pinche': pinche(BASE @ T(-.1, 0, -.24), 0, .12 + .03 * b, (.3, .16, .42), (.3, -.16, .42), 0, .15 + .7 * a, .28 + .05 * b, .5 * b); sentado(.12, .1, 'carne', 'negro', .07)
# al caer, a algunos el gorro les queda aparte: (desde qué cuadro, sobre qué cabeza o en qué lugar, tamaño)
CAE = {'zombi': (5, lambda f: BASE @ T(-.62, -.2, .2) @ G(.4, -.3, .3) @ T(-.05, 0, .15), .56), 'corredor': (5, lambda f: BASE @ T(.42, 0, .2) @ G(0, .2, .2) @ T(-.05, 0, .14), .52), 'bomba': (2, lambda f: BASE @ T(-.25 - .1 * f, -.1, max(.2, 1.1 - .45 * f + .2)) @ G(.2 * f, -.3 * f, 0) @ T(-.07, 0, .24), .8),
 'craneo': (3, lambda f: BASE @ T(-.36, -.34, .08) @ G(0, .15, 0), .95), 'limo': (2, lambda f: BASE @ T(-.2, -.1, [0, 0, .42, .26, .18, .14][f]) @ G(0, .15, 0), .95), 'monaguillo': (3, lambda f: BASE @ T(-.12, -.12, [0, 0, 0, .36, .26, .2][f]) @ G(0, .15, 0), .95)}
def todo():
    yield from globals()['ANIM_' + QUIEN]()
    nG[0] = 0; NAR.clear()
    for f in range(6): duerme(f); yield 'duerme', f
for n, f in todo():
    if os.environ.get('SOLO') and n not in os.environ['SOLO'].split(','):
        for o, *_ in obs: bpy.data.objects.remove(o)
        obs.clear(); continue
    if n == 'muere' and Q in CAE and f >= CAE[Q][0]: gorrito(CAE[Q][1](f), s=CAE[Q][2])
    cuadro(f'{n}{f}')
json.dump([round(sum(p[i] for p in NAR) / len(NAR)) - (28, 35)[i] for i in (0, 1)], open(OUT + '/nariz.json', 'w'))
