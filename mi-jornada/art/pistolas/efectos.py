# Balas, fogonazos e impactos de las armas de fuego, hechos en Blender. Cuadros de 64x48 mirando a la derecha.
# Cada material guarda la paleta en el rojo y el tono (0 oscuro - 4 blanco) en el verde; fxpixel.py les pone el color.
# Uso: python3 efectos.py <arma> <salida>   (arma: r1, laton, sanguina, grieta, trabuco)
import bpy, math, sys, os, random
ARMA, OUT = sys.argv[-2], sys.argv[-1]; os.makedirs(OUT, exist_ok=True); W, H = 64, 48
PAL = {'r1': 1, 'laton': 2, 'sanguina': 3, 'grieta': 4, 'trabuco': 5, 'humo': 6}; MIA = PAL[ARMA]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'; sc.render.film_transparent = True; sc.render.filter_size = .01
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Raw'
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = W; cam.location = (0, -100, 0); cam.rotation_euler = (math.pi / 2, 0, 0); cam.data.clip_end = 300
CM = {}
def mat(pal, tono, bola=0):  # bola > 0: el tono baja con la sombra, como una esfera iluminada desde arriba a la izquierda
    k = (pal, round(tono, 2), bola)
    if k in CM: return CM[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    if bola:
        g = nt.nodes.new('ShaderNodeNewGeometry'); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = (-.42, -.42, .8); nt.links.new(g.outputs['Normal'], d.inputs[0])
        a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = bola * .1; a.inputs[2].default_value = .1 + tono * .2; nt.links.new(d.outputs['Value'], a.inputs[0])
        c = nt.nodes.new('ShaderNodeCombineColor'); c.inputs[0].default_value = pal / 10; nt.links.new(a.outputs[0], c.inputs[1]); nt.links.new(c.outputs[0], e.inputs[0])
    else: e.inputs[0].default_value = (pal / 10, .1 + tono * .2, 0, 1)
    CM[k] = m; return m
OBJ = []
def pon(v, c, m, liso=False):
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], c); me.update(); me.materials.append(m)
    for p in me.polygons: p.use_smooth = liso
    o = bpy.data.objects.new('o', me); sc.collection.objects.link(o); OBJ.append(o)
def plano(pts, tono, pal=None, y=0): pon([(x, y - tono, z) for x, z in pts], [tuple(range(len(pts)))], mat(pal or MIA, tono))
def disco(x, z, r, tono, pal=None, y=0, ry=None): n = 20; plano([(x + r * math.cos(i * 2 * math.pi / n), z + (ry or r) * math.sin(i * 2 * math.pi / n)) for i in range(n)], tono, pal, y)
def bola(x, z, r, tono, pal='humo', y=5, luz=1.3):
    n, m = 14, 8; v = [(x + r * math.sin(j * math.pi / m) * math.cos(i * 2 * math.pi / n), y + r * math.sin(j * math.pi / m) * math.sin(i * 2 * math.pi / n), z + r * math.cos(j * math.pi / m)) for j in range(m + 1) for i in range(n)]
    pon(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)], mat(PAL[pal], tono, luz * 10), True)
def estrella(x, z, r, n, tono, giro=0, fino=.3, pal=None, sx=1): plano([(x + sx * r * (1 if i % 2 == 0 else fino) * math.cos(giro + i * math.pi / n), z + r * (1 if i % 2 == 0 else fino) * math.sin(giro + i * math.pi / n)) for i in range(2 * n)], tono, pal)
def pua(x, z, ang, l, g, tono, pal=None, base=0): c, s = math.cos(ang), math.sin(ang); plano([(x + c * base - s * g, z + s * base + c * g), (x + c * (base + l), z + s * (base + l)), (x + c * base + s * g, z + s * base - c * g), (x + c * (base - g), z + s * (base - g))], tono, pal)
def anillo(x, z, r, g, tono, pal=None, a0=0, a1=2 * math.pi):
    n = 28; v = []
    for i in range(n + 1): a = a0 + (a1 - a0) * i / n; v += [(x + r * math.cos(a), -tono, z + r * math.sin(a)), (x + (r - g) * math.cos(a), -tono, z + (r - g) * math.sin(a))]
    pon(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], mat(pal or MIA, tono))
def arcos(r, g, tono, u, n=4, giro=.5):  # onda partida en gajos que se acortan: no parece un compás
    for i in range(n): a = giro + i * 2 * math.pi / n; l = (1 - u) * math.pi / n * .85; anillo(0, 0, r, g, tono, None, a - l, a + l)
def cola(x0, x1, g, tono, f, onda=0, z=0, pal=None):
    v = []; n = 14
    for i in range(n + 1): u = i / n; w = g * (1 - u) ** .9; c = z + math.sin(u * 6 + f * 1.6) * onda * u; v += [(x0 + (x1 - x0) * u, -tono, c - w), (x0 + (x1 - x0) * u, -tono, c + w)]
    pon(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], mat(pal or MIA, tono))
def cuad(x, z, s, tono, pal=None): plano([(x - s, z - s), (x + s, z - s), (x + s, z + s), (x - s, z + s)], tono, pal)
def rombo(x, z, l, g, ang, tono):
    c, s = math.cos(ang), math.sin(ang); p = lambda u, v: (x + c * u - s * v, z + s * u + c * v); plano([p(l, 0), p(0, g), p(-l * .7, 0), p(0, -g)], tono); plano([p(l, 0), p(0, g), p(-l * .7, 0)], min(4, tono + 1))
def quebrado(pts, g, tono, pal=None):  # línea quebrada (rayo), más fina hacia el final
    v = []; n = len(pts) - 1
    for i, (x, z) in enumerate(pts): w = g * (1 - .75 * i / n); v += [(x, -tono, z - w), (x, -tono, z + w)]
    pon(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], mat(pal or MIA, tono))
def rnd(s): random.seed(s); return lambda a=1, b=None: random.uniform(a, b) if b is not None else random.uniform(-a, a)

def bala(f):
    r = rnd(f + 5)
    if ARMA == 'r1':  # una bolita de cristal mal cortado: bambolea y va soltando chispitas
        z = math.sin(f * math.pi / 2) * 1.2; cola(0, -11, 2.4, 1, f, 1.5, z); cola(0, -7, 1.4, 2, f, 1, z); rombo(0, z, 4.2, 3.4, f * math.pi / 4, 2); disco(.4, z + .4, 1.4, 4)
        for i in range(3): cuad(-7 - i * 4 + f % 2, r(3), .6, 3 - i % 2)
    elif ARMA == 'laton':  # casquillo de luz: ojiva gorda, dorada, con estela recta y limpia
        cola(1, -20 - 2 * (f % 2), 3.4, 1, f); cola(1, -14, 2.3, 2, f); cola(1, -8, 1.3, 3, f); disco(0, 0, 5, 1, ry=3.8); disco(.6, 0, 4, 2, ry=2.9); disco(1.6, .3, 2.6, 4, ry=1.7)
        if f % 2: estrella(3, 0, 6, 4, 4, fino=.16)
    elif ARMA == 'sanguina':  # astilla de sanguina que gira
        cola(0, -12 - f % 2 * 2, 2, 1, f); cola(0, -7, 1.1, 2, f); rombo(0, 0, 5.4, 2.8 - (f % 2) * .9, (0, .35, 0, -.35)[f], 2); cuad(2, .4, .8, 4)
    elif ARMA == 'grieta':  # lanza de vidrio con la grieta partiéndose alrededor
        cola(4, -29, 3.2, 1, f); cola(5, -26, 2.2, 3, f); cola(6, -22, 1.2, 4, f)
        for s in (-1, 1): quebrado([(4, s * 2)] + [(-2 - i * 5, s * (2.4 + r(0, 3.6))) for i in range(5)], .9, 2)
        rombo(5, 0, 8, 3.8, 0, 3); estrella(7, 0, 8, 4, 4, fino=.13, giro=0)
    else:  # bola de brasa: roca encendida envuelta en fuego, con humo atrás
        for i in range(3): bola(-11 - i * 5 - f % 2, r(2.5) + i * .8, 3.6 - i * .7, 1.6 + i * .5, y=9 + i)
        cola(0, -15 - 2 * (f % 2), 6.2, 1, f, 1.6); cola(0, -11, 4.8, 2, f, 1.3); cola(0, -7, 3, 3, f, .8); disco(0, 0, 6.4, 1); disco(.4, .3, 5.2, 2); disco(1.2, .8, 3.6, 3); disco(1.8, 1.3, 1.9, 4)
        for i in range(3): a = f * 1.57 + i * 2.1; cuad(math.cos(a) * 3.6, math.sin(a) * 3.6, .8, 1)
        for i in range(3): cuad(-12 - i * 4, r(5), .7, 3 if i % 2 else 2)
BX = -18  # la boca del arma, en el cuadro del fogonazo
def boca(f):  # 5 cuadros
    u = f / 4; r = rnd(f + 30); s = (.75, 1, .8, .5, .25)[f]
    if ARMA == 'r1':
        if f < 4: estrella(BX + 4, 0, 11 * s, 5, 1, f * .5, .42); estrella(BX + 4, 0, 8.5 * s, 5, 3, f * .5, .35); disco(BX + 4, 0, 3 * s, 4)
        for i in range(5): a = r(1.1); d = 6 + u * 17; cuad(BX + math.cos(a) * d, math.sin(a) * d, .9 - u * .3, 3 if i % 2 else 2)
    elif ARMA == 'laton':
        for a, l in ((0, 24), (.55, 14), (-.55, 14), (1.2, 8), (-1.2, 8)): pua(BX, 0, a, l * s, 3.8 * s, 1); pua(BX, 0, a, l * .78 * s, 2.6 * s, 3) if f < 4 else 0; pua(BX, 0, a, l * .5 * s, 1.5 * s, 4) if f < 3 else 0
        for i in range(5): a = (i - 2) * .4 + r(.15); d = 9 + u * r(14, 24); f and pua(BX + math.cos(a) * d, math.sin(a) * d, a, 4.5 * (1 - u) + 1, 1, 2 if f > 2 else 3)
    elif ARMA == 'sanguina':
        for i in range(7):
            a = (i - 3) * .24; l = (25, 18)[i % 2] * s; pua(BX, 0, a, l, 3 * s, 1); pua(BX, 0, a, l * .75, 1.9 * s, 2); f < 3 and pua(BX, 0, a, l * .5, 1.1 * s, 4)
            d = 8 + u * 27; f and rombo(BX + math.cos(a) * d, math.sin(a) * d, 2.2, 1.2, a, 2)
        if f < 3: disco(BX + 2, 0, 5.4 * s, 3); disco(BX + 2, 0, 3.6 * s, 4)
    elif ARMA == 'grieta':
        for i in range(6):
            a = i * math.pi / 3 + .3; d = 13 * (1.1 - u * .4); quebrado([(BX + 4, 0), (BX + 4 + math.cos(a) * d * .4 + r(1.5), math.sin(a) * d * .4 + r(1.5)), (BX + 4 + math.cos(a + .2) * d * .7, math.sin(a + .2) * d * .7), (BX + 4 + math.cos(a) * d, math.sin(a) * d)], 1.5 * (1 - u * .6), 2 if i % 2 else 3)
        pua(BX, 0, 0, 34 * s, 3 * s, 3); pua(BX, 0, 0, 28 * s, 1.6 * s, 4)
    else:
        for i in range(7): a = r(.75); d = 4 + u * 21 + r(3); bola(BX + math.cos(a) * d, math.sin(a) * d * .7 + u * 5, (4 + u * 4) * (1 if f < 4 else .7), 1.1 + u * 1.4, y=20 + i)
        if f < 4:
            for a, l in ((0, 28), (.42, 21), (-.42, 21), (.95, 13), (-.95, 13)): pua(BX, 0, a, l * s, 5.5 * s, 1); pua(BX, 0, a, l * .8 * s, 4 * s, 2); pua(BX, 0, a, l * .6 * s, 2.8 * s, 3); f < 2 and pua(BX, 0, a, l * .4 * s, 1.8 * s, 4)
        for i in range(6): a = r(.9); d = 8 + u * 28; cuad(BX + math.cos(a) * d, math.sin(a) * d, .8, 3)
def impacto(f):  # 6 cuadros (el trabuco, 8)
    N = 7 if ARMA == 'trabuco' else 5; u = f / N; r = rnd(77); e = 1 - (1 - u) ** 2
    if ARMA == 'r1':
        if f < 3: estrella(0, 0, 9 - f * 2, 4, 2, .4 + f * .4, .3); estrella(0, 0, 6 - f * 1.6, 4, 4, .4 + f * .4, .3)
        for i in range(7): a = i * .9 + r(.3); d = 3 + e * r(8, 14); cuad(math.cos(a) * d, math.sin(a) * d - u * u * 5, 1.2 * (1 - u * .6), 3 if (i + f) % 2 else 1)
    elif ARMA == 'laton':
        if f < 3: estrella(0, 0, (12, 14, 9)[f], 4, 1, .78, .28); estrella(0, 0, (10, 11, 6)[f], 4, 3, .78, .24); disco(0, 0, (4.4, 3, 1.4)[f], 4)
        if f and f < 5: arcos(5 + e * 9, 3 * (1 - u) + .8, 2 if f < 3 else 1, u, 4, 0)
        for i in range(6): a = i * 1.05 + .5; d = 5 + e * 14; f and pua(math.cos(a) * d, math.sin(a) * d, a, 5 * (1 - u) + 1, 1, 3)
    elif ARMA == 'sanguina':
        if f < 2: disco(0, 0, 5 - f * 1.5, 4); estrella(0, 0, 9, 6, 2, f, .4)
        for i in range(8): a = i * .785 + r(.25); d = 3 + e * r(8, 15); rombo(math.cos(a) * d, math.sin(a) * d - u * u * 6, 3.4 * (1 - u * .65), 1.8 * (1 - u * .6), a + u * 4, 2 if f < 4 else 1)
    elif ARMA == 'grieta':
        for i in range(7):
            a = i * .9 + r(.3); l = r(9, 18) * (.55 + e * .5); p = [(0, 0)] + [(math.cos(a + r(.35)) * l * k / 3, math.sin(a + r(.35)) * l * k / 3) for k in (1, 2, 3)]; f < 5 and quebrado(p, 2.1 * (1 - u), 2); f < 4 and quebrado(p, 1.1 * (1 - u), 4 if f < 2 else 3)
        if f < 3: disco(0, 0, 5 - f * 1.4, 4)
        f < 5 and arcos(5 + e * 11, 2.8 * (1 - u) + .8, 3 if f < 3 else 1, u, 3, f * .3)
    else:  # explosión: fogonazo, bola de fuego que se vuelve humo, brasas que saltan
        if f == 0: estrella(0, 0, 23, 8, 3, .2, .55); estrella(0, 0, 18, 8, 4, .2, .6); return
        for i in range(13):
            a = i * 2.4; d = (i / 13) ** .5 * (9 + e * 13); R = (8.5 - i * .22) * (1 if u < .5 else 1 - (u - .5) * 1.5); x, z = math.cos(a) * d, math.sin(a) * d * .78 + u * u * 7
            if R < .8: continue
            if f < 2 + (13 - i) / 6: bola(x, z, R, (3.2, 3.2, 2.5, 1.7, 1.2)[min(4, f)], 'trabuco', y=10 + i, luz=1)
            else: bola(x, z, R, .7 + u * 1.7, y=10 + i)
        if f < 4: arcos(12 + e * 17, 3.6 * (1 - u), 3, u * .8, 5, f * .2)
        for i in range(9): a = i * .7 + r(.2); d = 10 + e * r(12, 21); f < 7 and cuad(math.cos(a) * d, math.sin(a) * d - u * u * 8, 1.3 * (1 - u * .5), 3 if (i + f) % 2 else 2)
def ulti(f):  # 8 cuadros, alrededor de los pies (aplastado, el centro queda libre: ahí va el personaje)
    u = f / 7; e = 1 - (1 - u) ** 2; r = rnd(9); K = .5
    if ARMA in ('r1', 'laton'):  # el tambor: seis casquillos de luz giran y se van gastando
        arcos2(17 + (f == 0) * -5, 1.6 if f < 6 else .9, 2 if f < 5 else 1, K, .9 - u * .5, 6, f * .35)
        for i in range(max(0, 6 - max(0, f - 1))):
            a = i * math.pi / 3 + f * .35; x, z = math.cos(a) * 21, math.sin(a) * 21 * K; plano([(x - 2, z - 3), (x + 2, z - 3), (x + 2, z + 2), (x, z + 5), (x - 2, z + 2)], 2, y=-z * .1); plano([(x - 1, z - 2), (x + .6, z - 2), (x + .6, z + 2.4), (x - .4, z + 3.6)], 4, y=-1)
    elif ARMA == 'sanguina':  # la rosa: tres coronas de pétalos de cristal que se abren y se quiebran
        for c, (n, R, l) in enumerate(((7, 12, 10), (9, 19, 11), (11, 26, 9))):
            v = min(1, max(0, (f - c * .8) / 2)); q = max(0, (f - 4 - c * .4) / 3)
            if v <= 0 or q >= 1: continue
            for i in range(n):
                a = i * 2 * math.pi / n + c * .3; d = R * v + q * 7; ang = math.atan2(math.sin(a) * K + .35, math.cos(a)); rombo(math.cos(a) * d, math.sin(a) * d * K - q * 2, l * .62 * v * (1 - q), 2.9 * v * (1 - q), ang, (1, 2, 2)[c])
        if f > 3:
            for i in range(12): a = i * .52 + r(.2); d = 20 + (f - 3) * 3.2; cuad(math.cos(a) * d, math.sin(a) * d * K, .7, 3 if i % 2 else 2)
    elif ARMA == 'grieta':  # el suelo se quiebra bajo quien dispara
        for i in range(9):
            a = i * .7 + r(.2); l = r(17, 28) * min(1, .4 + e); p = [(math.cos(a + (k % 2) * .22) * (6 + (l - 6) * k / 4), math.sin(a + (k % 2) * .22) * (6 + (l - 6) * k / 4) * K) for k in range(5)]
            if f < 7: quebrado(p, 2.1 * (1 - u), 1 if f > 4 else 2); f < 5 and quebrado(p, 1 * (1 - u), 3 if f > 1 else 4)
    else:  # el pisotón del trabuco: anillo de fuego y polvo a ras de suelo
        for i in range(14):
            a = i * .449 + r(.1); d = 10 + e * 15; f > 1 and bola(math.cos(a) * d, math.sin(a) * d * K + u * 3, (4.6 - u * 3.4), .8 + u * 1.5, y=20 - math.sin(a) * 5)
            f < 5 and pua(math.cos(a) * (d + 1), math.sin(a) * (d + 1) * K, math.pi / 2, (10 - f * 1.7), 2.4, 2 if i % 2 else 1); f < 4 and pua(math.cos(a) * (d + 1), math.sin(a) * (d + 1) * K, math.pi / 2, (6 - f), 1.4, 3)
def arcos2(r, g, tono, K, lleno, n, giro):
    for i in range(n):
        a0 = giro + i * 2 * math.pi / n; v = []
        for j in range(9): a = a0 + lleno * math.pi * 2 / n * j / 8; v += [(r * math.cos(a), -tono, r * K * math.sin(a)), ((r - g) * math.cos(a), -tono, (r - g) * K * math.sin(a))]
        pon(v, [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(8)], mat(MIA, tono))
def franja(z0, z1, tono): plano([(-33, z0), (33, z0), (33, z1), (-33, z1)], tono)
def rayo(f):  # un tramo de 64 px del gran rayo: calza consigo mismo por los lados. Se abre, aguanta y se cierra
    g = (1, 4.6, 5.6, 5.2, 3.2, 1.2, .5, 0)[f]; r = rnd(40 + f)
    for s in (-1, 1):
        for cap, (amp, w, t) in enumerate(((5.5, 1.5, 2), (3, 1.2, 1))):
            z0 = s * (g + 1.2); p = [(-33, z0)] + [(-32 + i * 8, z0 + s * abs(r(amp)) * (1 if i % 2 else .25)) for i in range(1, 8)] + [(33, z0)]
            v = []
            for x, z in p: v += [(x, -t, z - w * .5), (x, -t, z + w * .5)]
            f < 7 and pon(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(p) - 1)], mat(MIA, t))
    if g > .4: franja(-g - .9, g + .9, 1); franja(-g, g, 2); franja(-g * .72, g * .72, 3); f < 5 and franja(-g * .42, g * .42, 4)
    for i in range(5): x, z = r(30), r(3, 11) * (1 if i % 2 else -1); cuad(x, z, .7 if f < 6 else .5, 3 if i % 2 else 2)
def punta(f):  # donde termina el gran rayo: se deshilacha hacia adelante
    g = (1, 4.6, 5.6, 5.2, 3.2, 1.2, .5, 0)[f]; r = rnd(60 + f)
    if g > .4:
        for k, t in ((1.12, 1), (1, 2), (.72, 3), (.42, 4)):
            if t == 4 and f > 4: continue
            plano([(-33, -g * k), (-14, -g * k), (-4 + r(4), -g * k * .55), (10 * k + r(4), 0), (-4 + r(4), g * k * .55), (-14, g * k), (-33, g * k)], t)
    for i in range(6): a = r(1.1); l = r(8, 22); f < 7 and quebrado([(-8, 0), (-8 + math.cos(a) * l * .5, math.sin(a) * l * .5 + r(2)), (-8 + math.cos(a) * l, math.sin(a) * l)], 1.4 * (1 - f / 8), 2 if i % 2 else 3)
# tamaño final de cada efecto: que no tapen al personaje (unos 16 px); la explosión del trabuco mide lo que su área de daño
ESC = {'bala': .62, 'boca': .55, 'impacto': .8 if ARMA == 'trabuco' else .6, 'ulti': .8, 'rayo': 1, 'punta': 1}
for ef, fn, n in (('ulti', ulti, 8), *((('rayo', rayo, 8), ('punta', punta, 8)) if ARMA == 'grieta' else ()), ('bala', bala, 4), ('boca', boca, 5), ('impacto', impacto, 8 if ARMA == 'trabuco' else 6)):
    cam.data.ortho_scale = W / ESC[ef]
    for f in range(n):
        fn(f); sc.render.filepath = f'{OUT}/{ARMA}_{ef}{f}.png'; bpy.ops.render.render(write_still=True)
        for o in OBJ: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
        OBJ.clear()
print('FIN', ARMA)
