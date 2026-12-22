# Criaturas de la Pradera en Blender (Cycles): el topo campana y el carnero de pasto.
# Cada cuadro se arma de nuevo con piezas simples y sale dos veces: la luz (_l) y el índice de material y pieza (_i). El color lo pone pixelar.py.
# Uso: blender-venv/bin/python criaturas.py <topo|carnero> <lado|frente|espalda> <carpeta> [animaciones,separadas,por,coma]
import bpy, sys, math, os, random
from mathutils import Vector, Matrix, Euler
A = sys.argv[-4:] if ',' in sys.argv[-1] or sys.argv[-1] in ('quieto', 'pasta') else sys.argv[-3:] + ['']
QUIEN, DIR, OUT, SOLO = A; os.makedirs(OUT, exist_ok=True)
Z, W, H, PIE, PXU = 4, 56, 44, (28, 35), 15.5
MATS = ['', 'pelo', 'panza', 'rosa', 'bronce', 'verdin', 'garra', 'negro', 'tierra', 'hoja', 'hoja2', 'cara', 'cuerno', 'pata', 'florB', 'florA', 'florR', 'lana', 'blanco']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.render.film_transparent = True
sc.view_settings.view_transform = 'Raw'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; sc.cycles.max_bounces = 2; sc.render.use_persistent_data = True
def nodos(n, tipo, col):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); b = t.nodes.new(tipo)
    if tipo != 'ShaderNodeHoldout': b.inputs['Color'].default_value = (*col, 1)
    t.links.new(b.outputs[0], o.inputs[0]); return m
LUZ = nodos('luz', 'ShaderNodeBsdfDiffuse', (.8, .8, .8)); HUECO = nodos('hueco', 'ShaderNodeHoldout', None); IDS = {}
def ident(k, g):
    if (k, g) not in IDS: IDS[k, g] = nodos(f'i{k}_{g}', 'ShaderNodeEmission', (k * 8 / 255, g * 4 / 255, 0))
    return IDS[k, g]
def malla(f, **a):
    f(**a); o = bpy.context.object; me = o.data; me.materials.append(None); [setattr(p, 'use_smooth', True) for p in me.polygons]; bpy.data.objects.remove(o); return me
P = bpy.ops.mesh
ESF = malla(P.primitive_uv_sphere_add, segments=20, ring_count=12, radius=1); CONO = malla(P.primitive_cone_add, vertices=12, radius1=1, radius2=.12, depth=1); CIL = malla(P.primitive_cylinder_add, vertices=14, radius=1, depth=1)
def torno(perfil, n=24):
    v = [(r * math.cos(i * 2 * math.pi / n), r * math.sin(i * 2 * math.pi / n), z) for r, z in perfil for i in range(n)]
    f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(perfil) - 1) for i in range(n)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); me.materials.append(None); [setattr(p, 'use_smooth', True) for p in me.polygons]; return me
CAMPANA = torno([(.47, 0), (.49, .05), (.44, .1), (.37, .2), (.34, .36), (.29, .5), (.18, .58), (.001, .6)]); ARO = torno([(.352, .22), (.375, .25), (.375, .29), (.345, .32)])
obs = []
def pon(me, M, mat, g=0):
    o = bpy.data.objects.new('p', me); o.matrix_world = M; sc.collection.objects.link(o); o.material_slots[0].link = 'OBJECT'; obs.append((o, MATS.index(mat), g)); return o
T = lambda x=0, y=0, z=0: Matrix.Translation((x, y, z))
G = lambda x=0, y=0, z=0: Euler((x, y, z)).to_matrix().to_4x4()
S = lambda x, y=None, z=None: Matrix.Diagonal((x, y if y is not None else x, z if z is not None else x, 1))
def esf(M, p, r, mat, g=0): pon(ESF, M @ T(*p) @ (S(*r) if isinstance(r, tuple) else S(r)), mat, g)
def palo(M, a, b, r, mat, g=0, me=None):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); pon(me or CIL, M @ Matrix.Translation((a + b) / 2) @ q @ S(r, r, d.length), mat, g)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(70), 0, 0)
sc.render.resolution_x, sc.render.resolution_y = W * Z, H * Z; cam.data.ortho_scale = max(W, H) / PXU
a = cam.rotation_euler[0]; d = Vector((0, math.sin(a), -math.cos(a))); u = Vector((0, math.cos(a), math.sin(a))); cam.location = Vector(((W / 2 - PIE[0]) / PXU, 0, 0)) + u * ((PIE[1] - H / 2) / PXU) - d * 10
for loc, e, t in [((-2.6, -3.2, 5), 240, 1.5), ((3.5, -4, 1.5), 26, 4), ((2, 3, 3.5), 70, 1.5)]:
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector((0, 0, .5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .2
P.primitive_plane_add(size=20, location=(0, 0, 0)); PISO = bpy.context.object; PISO.data.materials.append(HUECO)
YAW = {'lado': -1.12 if QUIEN == 'topo' else -.42, 'frente': -math.pi / 2, 'espalda': math.pi / 2}[DIR]; BASE = G(0, 0, YAW)
def cuadro(n):
    for modo in ('l', 'i'):
        for o, k, g in obs: o.material_slots[0].material = LUZ if modo == 'l' else ident(k, g)
        sc.cycles.samples = 10 if modo == 'l' else 1; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 1 if modo == 'l' else .01
        sc.render.filepath = f'{OUT}/{n}_{modo}.png'; bpy.ops.render.render(write_still=True)
    for o, *_ in obs: bpy.data.objects.remove(o)
    obs.clear()
sen = math.sin; TAU = math.tau
ol = lambda f, n, d=0: sen(f / n * TAU + d)
# ---------- el topo campana ----------
def campana(M, g=9):
    pon(CAMPANA, M, 'bronce', g); pon(ARO, M, 'verdin', g + 1); esf(M, (0, 0, .66), (.1, .1, .1), 'bronce', g + 2)
def topo(M, camp=(0, 0), brazos=(0, 0), nariz=0, pies=(0, 0), ojos=1, camZ=0):
    esf(M, (0, 0, .38), (.4, .41, .42), 'pelo', 1); esf(M, (.12, 0, .33), (.33, .33, .33), 'panza', 2); esf(M, (.04, 0, .7), (.4, .43, .36), 'pelo', 1)
    esf(M, (.17, 0, .72), (.3, .36, .24), 'cara', 3); esf(M, (.38, 0, .62 + nariz * .3), (.17, .17, .12), 'cara', 3); esf(M, (.54, 0, .67 + nariz), (.12, .15, .11), 'rosa', 4)
    for s in (-1, 1):
        if ojos: esf(M, (.42, s * .2, .84), (.06, .065, .1), 'negro', 5)
        esf(M, (.14, s * .22, .07 + pies[s > 0]), (.18, .12, .09), 'rosa', 6)
        B = M @ T(.06, s * .4, .5) @ G(0, -brazos[s > 0] + .45, 0)  # brazo: sube con el ángulo
        esf(B, (.1, s * .06, -.1), (.17, .13, .13), 'pelo', 7 + (s > 0)); esf(B, (.26, s * .1, -.14), (.15, .15, .11), 'rosa', 13 + (s > 0))
        for i in (-1, 0, 1): palo(B, (.34, s * .1 + i * .1, -.14), (.46, s * .1 + i * .13, -.17), .05, 'garra', 15 + (s > 0), CONO)
    campana(M @ T(-.04, 0, .98 + camZ) @ G(camp[0], camp[1] - .16, 0) @ S(.86, .86, .74))
R = random.Random(4); TERRON = [(R.uniform(0, TAU), R.uniform(.75, 1.1), R.uniform(.09, .17), R.uniform(.6, 1.3)) for _ in range(13)]
def tierra(M, r, alto, vuela=0, g=20):
    if alto > .02: esf(M, (0, 0, 0), (r * .86, r * .8, alto), 'tierra', g)
    for i, (an, k, t, v) in enumerate(TERRON):
        x, y = math.cos(an) * r * k * (1 + vuela * .5), math.sin(an) * r * k * .9 * (1 + vuela * .5); z = t * .4 + max(0, vuela * v * 1.5 - vuela * vuela * 1.5)
        esf(M, (x, y, z), t * (1 - vuela * .4), 'tierra', g + 1 + i)
def ANIM_topo():
    for f in range(6): topo(BASE @ T(0, 0, 0) @ S(1 + .02 * ol(f, 6), 1 + .02 * ol(f, 6), 1 - .025 * ol(f, 6)), (.05 * ol(f, 6, 1), .05 * ol(f, 6)), (.12 * ol(f, 6), .12 * ol(f, 6, 2)), .035 * (f % 2), camZ=.015 * ol(f, 6, 2)); yield 'quieto', f
    for f, (z, inc, r) in enumerate([(.02, 0, .2), (.18, .25, .3), (.05, .9, .45), (-.4, 1.25, .55), (-.75, 1.4, .55), (-1.3, 1.5, .5)]):
        topo(BASE @ T(.05, 0, z) @ T(0, 0, .4) @ G(0, inc, 0) @ T(0, 0, -.4), (0, 0), (1.3 * (1 - f % 2), 1.3 * (f % 2)), 0, (.1, .1)); tierra(BASE, r, .1 + f * .035, .15 * (f % 2)); yield 'cava', f
    for f in range(6):
        campana(BASE @ T(.05, -.1, -.02 + .05 * ol(f, 6)) @ G(.13 * ol(f, 6), .35, 0) @ S(.72)); tierra(BASE @ T(0, 0, 0) @ G(0, 0, f * .5), .42, .22 + .02 * ol(f, 6, 1), .1 * (f % 2)); yield 'monton', f
    for f in range(4): tierra(BASE @ T(.03 * (-1) ** f, 0, 0) @ G(0, 0, f * .8), .5 + f * .03, .2 + f * .06, .22 + .18 * (f % 2)); yield 'tiembla', f
    for f, (z, inc, b, v) in enumerate([(.15, -.1, 1.9, .3), (.62, -.15, 2.3, .6), (.8, 0, 2.0, .85), (.5, .3, 1.2, 1), (.12, .2, .4, 1.1)]):
        topo(BASE @ T(0, 0, z) @ G(0, inc, 0) @ S(.95, .95, 1.1 if f < 2 else 1), (0, -.1), (b, b), .05, (-.05, -.05), camZ=[0, 0, .08, .16, .02][f])
        tierra(BASE, .5, .14 - f * .02, min(1, v)); yield 'salta', f
    for f in range(6):  # de cabeza en su propia campana, con las patitas al aire
        M = BASE @ T(.02 * ol(f, 6), 0, 1.02) @ G(.1 * ol(f, 6), math.pi + .12 * ol(f, 6, 1), 0); topo(M, (0, .12), (.5 * ol(f, 6), .5 * ol(f, 6, 3)), 0, (-.09 + .1 * ol(f, 3), -.09 - .1 * ol(f, 3)), ojos=0, camZ=-.12); tierra(BASE, .5, .1); yield 'atascado', f
    for f in range(6):  # se hunde y queda la campana sola, tambaleando
        if f < 4: topo(BASE @ T(0, 0, -.12 - f * .22), (0, 0), (1.6, 1.6), 0, camZ=9)
        campana(BASE @ T(0, 0, max(.02, .78 - f * .2 if f < 4 else .02)) @ G([.0, .2, -.25, .3, -.18, .06][f], .1, 0) @ S(.86, .86, .78)); tierra(BASE, .5, .06, [0, .1, .2, .5, .8, 1][f]); yield 'muere', f
    for f in range(4): topo(BASE @ S(1.05, 1.05, .74 + .025 * ol(f, 4)), (0, .14), (-.2, -.2), 0, ojos=0, camZ=-.3); yield 'duerme', f
# ---------- el carnero de pasto ----------
R2 = random.Random(9); MATA = []
for i in range(34):  # hojas repartidas parejo sobre el lomo (espiral de Fibonacci)
    z = 1 - 2 * (i + .5) / 34; a_ = i * 2.39996; q = math.sqrt(1 - z * z); MATA.append((q * math.cos(a_), q * math.sin(a_), z, R2.uniform(.15, .2), 'hoja' if (z > .1) == (R2.random() < .8) else 'hoja2'))
FLOR = [(-.5, -.75, .45, 'florB'), (.25, -.85, .5, 'florA'), (.1, -.35, .95, 'florR'), (-.7, .3, .75, 'florA'), (.45, .5, .8, 'florB'), (-.2, .8, .6, 'florR'), (-.15, -.95, -.05, 'florR'), (-.95, -.1, .15, 'florB'), (.5, -.2, .9, 'florA')]
def carnero(M, alto=.66, cab=(.55, 0, .82), cabG=0, patas=(0, 0, 0, 0), largo=1, gordo=1, ojos=1, pelado=0, vuela=0, pata=.48, saca=1, lat=0):
    C = M @ T(0, 0, alto); rx, ry, rz = .42 * largo, .32 * gordo, .3 * gordo
    esf(C, (0, 0, 0), (rx, ry, rz), 'lana' if pelado else 'hoja2', 1)
    if pelado:
        for i, (x, y, z, r, m) in enumerate(MATA):
            if i % 3 == 0: esf(C, (x * rx * .9, y * ry * .9, z * rz * .9), .16, 'lana', 40 + i % 8)
    for i, (x, y, z, r, m) in enumerate(MATA):
        if pelado and i % 3 and not vuela: continue
        k = 1 + vuela * (1.2 + r * 4); esf(C, (x * rx * 1.05 * k, y * ry * 1.05 * k, max(-alto + .04, z * rz * 1.05 * k + vuela * .5 - vuela * vuela * .7)), r * (1 - vuela * .55), m, 2 + i % 30)
    for i, (x, y, z, m) in enumerate(FLOR):
        if pelado and i % 2: continue
        k = 1 + vuela * 1.4; esf(C, (x * (rx + .13) * k, y * (ry + .13) * k, max(-alto + .04, z * (rz + .15) * k + vuela * .3 - vuela * vuela * .6)), .075, m, 50 + i)
    if vuela < .5 and pata > .05:
        for i, (x, y) in enumerate([(.27, -.17), (.27, .17), (-.27, -.17), (-.27, .17)]):
            an = patas[i]; L = pata; p = Vector((x * largo + sen(an) * L, y, alto - .18 - L * math.cos(an) + .02)); p.z = max(.06, p.z)
            palo(M, (x * largo, y, alto - .16), p, .075, 'pata', 32 + i); esf(M, tuple(p), (.1, .085, .07), 'negro', 36 + i)
    if saca and vuela < .7:
        K = M @ T(*cab) @ G(lat, cabG, 0) @ T(.1, 0, .02) @ S(1.28)
        esf(K, (0, 0, 0), (.21, .19, .21), 'cara', 44); esf(K, (.17, 0, -.08), (.14, .13, .11), 'lana', 45); esf(K, (.29, 0, -.04), (.045, .07, .04), 'negro', 46)
        esf(K, (-.03, 0, .19), (.12, .1, .08), 'hoja', 47)
        for s in (-1, 1):
            if ojos: esf(K, (.15, s * .115, .045), (.05, .05, .08), 'negro', 48)
            for j in range(9):  # cuerno enroscado
                an = 1.9 + j * .62; q = .2 - j * .007; esf(K, (-.06 + math.cos(an) * q, s * (.2 + j * .014), .05 + math.sin(an) * q), .105 - j * .0072, 'cuerno', 56 + (j // 2) % 2 + (s > 0) * 2)
def ANIM_carnero():
    for f in range(6): b = .03 * ol(f, 3); carnero(BASE @ S(1, 1, 1 + .012 * ol(f, 6)), cab=(.56, 0, .42 + b), cabG=.75, lat=.06 * ol(f, 6)); yield 'pasta', f
    for f in range(6): p = .55 * ol(f, 6); carnero(BASE @ T(0, 0, .03 * abs(ol(f, 6))), cab=(.55, 0, .84 + .03 * ol(f, 3)), patas=(p, -p, -p, p)); yield 'anda', f
    for f in range(6):  # se hace bolita: patas adentro, cabeza adentro; después solo una mata que respira y a veces espía
        k = min(1, f / 3); r = [0, .05, -.04, 0, .015, -.015][f]
        carnero(BASE @ S(1 + r, 1 + r, 1 - r), alto=.66 - .34 * k, cab=(.55 - .4 * k, 0, .82 - .44 * k), pata=.48 * (1 - k), gordo=1 + .12 * k, largo=1 - .06 * k, saca=k < .9); yield 'arbusto', f
    for f in range(6):
        e = f % 3; carnero(BASE @ T(-.08, 0, 0) @ G(0, .1, 0), alto=.58, cab=(.52, 0, .5 + .02 * ol(f, 3)), cabG=.55, patas=([.7, -.1, -.7][e], .15, .3, .3), lat=.05 * ol(f, 3)); yield 'avisa', f
    for f in range(4): p = 1.0 * ol(f, 4); carnero(BASE @ T(0, 0, .07 * abs(ol(f, 4))) @ G(0, .1 * ol(f, 4), 0), alto=.56, cab=(.62, 0, .5), cabG=.5, patas=(p, p * .8, -p, -p * .8), largo=1.1, gordo=.94); yield 'corre', f
    for f in range(6): carnero(BASE @ G(0, -.18, 0) @ T(-.03, 0, 0), alto=.42, cab=(.5, .05 * ol(f, 6), .66 + .03 * ol(f, 3)), cabG=.1, lat=.35 * ol(f, 6), pata=.24, patas=(.9, .9, 1.1, 1.1), ojos=1, pelado=1); yield 'aturdido', f
    for f in range(6): v = [.05, .3, .55, .8, 1, 1.2][f]; carnero(BASE @ T(0, 0, .05), alto=.5 - f * .04, cab=(.52, 0, .66 - f * .1), cabG=.2 * f, pata=.3, patas=(.6, .8, -.6, -.8), vuela=v, pelado=1); yield 'muere', f
    for f in range(4): b = .02 * ol(f, 4); carnero(BASE @ S(1 - b, 1 - b, 1 + b), alto=.33, cab=(.56, 0, .26), cabG=.35, pata=0, ojos=0, gordo=1.06); yield 'duerme', f
def ANIM_iconos():  # lo que sueltan y lo que se forja con eso, en grande para que se lea a 16 px
    M = G(0, 0, -math.pi / 2)
    pon(CAMPANA, T(-.12, 0, .1) @ G(0, -.35, 0) @ S(.72, .72, .8), 'bronce', 1); pon(ARO, T(-.12, 0, .1) @ G(0, -.35, 0) @ S(.72, .72, .8), 'verdin', 2); esf(T(.33, -.3, .1), (0, 0, 0), (.17, .1, .12), 'bronce', 3); esf(T(-.42, -.3, .08), (0, 0, 0), (.1, .08, .08), 'bronce', 4); yield 'bronce', 0
    for i in range(9): an = i * 2.4; esf(M, (math.sin(an) * .1, math.cos(an) * .26 * (i % 3 + 1) / 2.4, .3 + math.sin(an * 1.3) * .16), .2, 'hoja' if i % 2 else 'lana', 10 + i)
    esf(M, (.32, .12, .42), .09, 'florR', 30); esf(M, (.36, .12, .42), .04, 'florA', 31); yield 'lana', 0
    pon(CAMPANA, T(0, 0, .06) @ S(.8, .8, .9), 'bronce', 1); pon(ARO, T(0, 0, .06) @ S(.8, .8, .9), 'verdin', 2); esf(M, (.0, 0, .05), .11, 'garra', 3)
    for s in (-1, 1): esf(M, (.05, s * .2, .72), (.08, .17, .1), 'florR', 5 + (s > 0))
    esf(M, (.1, 0, .72), .08, 'florA', 7); yield 'campanita', 0
    for i in range(10): an = i / 10 * TAU; esf(M, (0, math.cos(an) * .33, .42 + math.sin(an) * .33), .13, 'hoja' if i % 2 else 'hoja2', 10 + i)
    for i, m in enumerate(('florR', 'florA', 'florB', 'florR', 'florB')): an = .9 + i / 5 * TAU; esf(M, (.14, math.cos(an) * .33, .42 + math.sin(an) * .33), .1, m, 30 + i)
    esf(M, (.05, 0, .42), .15, 'cuerno', 40); yield 'broche', 0
for n, f in {'topo': ANIM_topo, 'carnero': ANIM_carnero, 'iconos': ANIM_iconos}[QUIEN]():
    if SOLO and n not in SOLO.split(','):
        for o, *_ in obs: bpy.data.objects.remove(o)
        obs.clear(); continue
    cuadro(f'{n}{f}')
