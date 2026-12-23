# Las armas de fuego de La Plaza modeladas en Blender. 1 unidad = 1 pixel del ícono (ESC las achica para la mano); el cañón mira a la derecha (+x).
# Uso: python3 armas3d.py <arma> <salida>   (arma: r1, laton, sanguina, grieta, trabuco, canon)
# Saca, por cuadro, <arma>_<vista>_<cuadro>_l.png (luz) y _i.png (qué material y qué pieza es cada punto); pixelar.py los pasa a pixel.
# Cuadros: q0 q1 (quieta, el cristal late) d0 d1 d2 d3 (disparo). Vista: mano (de lado) e ico (para la mochila).
import bpy, math, sys, os
from mathutils import Matrix, Vector
ARMA, OUT = sys.argv[-2], sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
Z = 5
MATS = ['', 'lata', 'laton', 'madera', 'fierro', 'rojo', 'noche', 'cian', 'sang', 'magenta', 'brasa', 'cable', 'blanco', 'oro', 'cuero', 'cobre', 'hueco', 'turq']
CUADROS = ['q0', 'q1', 'd0', 'd1', 'd2', 'd3']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.color_mode = 'RGBA'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.22
def sol(rot, e):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = 0.15; o = bpy.data.objects.new('s', l); o.rotation_euler = rot; sc.collection.objects.link(o)
sol((math.radians(38), math.radians(-22), 0), 2.6); sol((math.radians(80), 0, math.radians(20)), 0.35)
def emis(c):
    m = bpy.data.materials.new('i'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1)
    o = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], o.inputs[0]); return m
gris = bpy.data.materials.new('g'); gris.use_nodes = True; b = gris.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.8, .8, .8, 1); b.inputs['Roughness'].default_value = .42
OBJ = []; PZ = [0]
def pon(me, mat, bisel=0, liso=False, pieza=None, seg=2):
    PZ[0] += 1; ob = bpy.data.objects.new('p', me); sc.collection.objects.link(ob)
    if bisel: m = ob.modifiers.new('b', 'BEVEL'); m.width = bisel; m.segments = seg; m.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = liso
    OBJ.append((ob, MATS.index(mat), pieza or PZ[0])); return ob
def malla(v, c): me = bpy.data.meshes.new('m'); me.from_pydata(v, [], c); me.update(); return me
def torno(perfil, mat, z=0, y=0, n=24, **k):  # sólido de revolución alrededor de x: [(x, radio)...]
    v = [(x, y + r * math.cos(2 * math.pi * i / n), z + r * math.sin(2 * math.pi * i / n)) for x, r in perfil for i in range(n)]
    c = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(perfil) - 1) for i in range(n)]
    c += [tuple(range(n)), tuple((len(perfil) - 1) * n + i for i in range(n))]
    return pon(malla(v, c), mat, liso=True, **k)
def perfil(pts, mat, hondo=4, bisel=.7, y=0, **k):  # silueta de lado [(x, z)...] con espesor
    n = len(pts); v = [(x, y - hondo / 2, z) for x, z in pts] + [(x, y + hondo / 2, z) for x, z in pts]
    c = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    return pon(malla(v, c), mat, bisel, **k)
def caja(x, z, a, h, mat, hondo=4, **k): return perfil([(x, z), (x + a, z), (x + a, z + h), (x, z + h)], mat, hondo, **k)
def cristal(x, z, largo, r, ang, mat, y=0, n=6, **k):  # prisma con punta, inclinado (ang en grados, 0 = hacia la derecha)
    p = [(0, r * .75), (largo * .62, r), (largo, 0.05)]; ob = torno(p, mat, n=n, **k)
    for q in ob.data.polygons: q.use_smooth = False
    ob.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(-math.radians(ang), 4, 'Y') @ Matrix.Rotation(math.radians(20), 4, 'X'); return ob
def aro(x, z, r, g, mat, y=0, eje='x', **k):
    n, m = 20, 8; v = []
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(m):
            b_ = 2 * math.pi * j / m; R = r + g * math.cos(b_); q = g * math.sin(b_)
            v.append((x + q, y + R * math.cos(a), z + R * math.sin(a)) if eje == 'x' else (x + R * math.cos(a), y + q, z + R * math.sin(a)))
    return pon(malla(v, [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n) for j in range(m)]), mat, liso=True, **k)
def cable(pts, g, mat, y=-3, **k):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = g; cu.bevel_resolution = 3; s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 3
    for p, (x, z) in zip(s.points, pts): p.co = (x, y, z, 1)
    o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o); return pon(me, mat, liso=True, **k)

# ---------- los cinco modelos. El origen (0, 0) es donde va la mano. p: cuánto retrocede el cañón (px); luz: 0-1 el cristal encendido ----------
def r1(p, luz, f):  # hecho con lo que había: una lata, un cable suelto, un cristal chico y una carita pintada en la boca
    perfil([(-3.2, 1), (1.8, 1), (1, -5.6), (-4.4, -5.6)], 'cuero', 3.6); caja(-4.6, -6.6, 5.8, 1.6, 'lata', 4)
    caja(-4.5, 1, 9.5, 5.6, 'lata', 5, bisel=1)
    aro(2.8, -.6, 1.7, .5, 'fierro', eje='y')
    torno([(4 - p, 3.4), (12 - p, 3.4)], 'cobre', z=3.6); torno([(6.2 - p, 3.9), (7.6 - p, 3.9)], 'lata', z=3.6); torno([(12 - p, 4.6), (15 - p, 4.6), (15 - p, 3), (14 - p, 2.8)], 'lata', z=3.6)
    torno([(14.2 - p, 2.7), (15.2 - p, 2.4)], 'cian' if luz > .5 else 'hueco', z=3.6)
    cristal(-1, 6, 5 + luz, 1.7, 78, 'cian')
    cable([(-4, 5), (-7.5, 7), (-5, 10.5), (1.5, 11 + (1 if f == 'd1' else 0)), (6, 9.5), (8 - p, 6.8)], .62, 'cable', y=-1.5)
    caja(-3.2, 2.4, 1.3, 1.5, 'hueco', .4, y=-2.7, bisel=0); caja(1.2, 2.4, 1.3, 1.5, 'hueco', .4, y=-2.7, bisel=0)
def laton(p, luz, f):  # redonda y brillante, con un tambor de cristal y la boca abierta como corneta
    perfil([(-3.4, 1), (1.6, 1), (.6, -3), (-.4, -6.8), (-5.2, -6.8), (-4.8, -3)], 'madera', 3.8, bisel=1); caja(-5.6, -7.6, 5.8, 1.5, 'oro', 4.2)
    aro(3.2, -.6, 1.8, .55, 'laton', eje='y')
    perfil([(-5, 1), (6, 1), (6, 7.4), (-2, 7.4), (-5, 5)], 'laton', 4.6, bisel=1.2)
    perfil([(-5.4, 4.6), (-3, 6.4), (-5.2, 9.6), (-7, 8.8)] if f not in ('d0', 'd1') else [(-5, 3.6), (-3, 5.6), (-7.2, 7.2), (-8, 5.6)], 'oro', 2)
    torno([(1, 4), (1.6, 4.6), (6.4, 4.6), (7, 4)], 'turq', z=3.8, n=8)
    aro(1, 3.8, 4.2, .7, 'oro'); aro(7, 3.8, 4.2, .7, 'oro')
    torno([(7 - p, 2.7), (14 - p, 2.5), (15.5 - p, 3), (18 - p, 4.7), (18.4 - p, 4.2), (16.6 - p, 2)], 'laton', z=4.4); aro(11 - p, 4.4, 2.8, .6, 'oro'); torno([(16.8 - p, 2.8), (17.9 - p, 2.8)], 'turq' if luz > .5 else 'hueco', z=4.4, y=-.2)
    caja(12 - p, 6.8, 1.6, 1.8, 'oro', 1.4)
def sanguina(p, luz, f):  # dos cañones gordos y un racimo de sanguina que le creció encima
    perfil([(-4, 1.6), (1, 1), (-1.4, -4), (-5, -3.4), (-12.5, -6.2), (-13.5, 1.6), (-8, 3.6)], 'madera', 4.2, bisel=1.1); perfil([(-14.6, -6.6), (-12.4, -6.2), (-13.2, 1.8), (-15.2, 1.8)], 'oro', 4.6)
    aro(2.6, -.8, 1.8, .55, 'fierro', eje='y')
    caja(-5, 1, 9.5, 6.4, 'fierro', 5.4, bisel=1.1); caja(-2.6, 2.6, 4.4, 2.6, 'oro', .6, y=-2.9, bisel=.3)
    for z, y in ((5.4, 1), (2, -1.4)): torno([(4 - p, 2.7), (18 - p, 2.7), (18 - p, 3.5), (20.5 - p, 3.7), (20.5 - p, 2.4)], 'rojo', z=z, y=y); torno([(19.4 - p, 2.5), (20.7 - p, 2.4)], 'sang' if luz > .5 else 'hueco', z=z, y=y - .2)
    aro(8.4 - p, 3.7, 4.5, .75, 'oro'); aro(15 - p, 3.7, 4.5, .75, 'oro')
    perfil([(8 - p * 2, -1), (15 - p * 2, -1), (14.4 - p * 2, -3.6), (8.8 - p * 2, -3.6)], 'madera', 5, bisel=1)
    for x, l, a, r in ((-3.6, 5.6, 122, 1.5), (-.6, 8 + luz * 1.4, 98, 2), (2.6, 6.4 + luz, 70, 1.6), (5, 4, 44, 1.2)): cristal(x, 6.6, l, r, a, 'sang')
def grieta(p, luz, f):  # largo y partido al medio: dos rieles oscuros y entre ellos el vidrio de la grieta
    ab = {'d0': .9, 'd1': 1.6, 'd2': 1.1, 'd3': .4}.get(f, 0)
    perfil([(-4, 1.4), (1, 1), (-1, -5.4), (-4.6, -5.4)], 'noche', 3.6, bisel=.8)
    perfil([(-5, 1), (-13, -3.6), (-15.6, -3.6), (-15.6, 4.6), (-10, 6), (-5, 6)], 'noche', 4.2, bisel=1); caja(-16.4, -4.2, 1.8, 9.2, 'magenta', 3.4, bisel=.5); caja(-12.6, 1.6, 4.8, 1.5, 'cian', .6, y=-2.3, bisel=.2)
    aro(2.6, -.6, 1.7, .5, 'noche', eje='y')
    caja(-5.4, .8, 11.6, 6.4, 'noche', 5.2, bisel=1.2); cristal(-3.6, 4, 9, 1.8, 0, 'magenta', y=-2.4)
    torno([(5 - p, 1.7), (22 - p, 1.4), (25 - p, .8), (27 - p, .05)], 'cian', z=4, n=6)
    perfil([(5 - p, 5.2 + ab), (20 - p, 5.2 + ab), (24.5 - p, 7.4 + ab * 1.6), (17 - p, 8 + ab), (6 - p, 7.8 + ab)], 'noche', 4, bisel=.6); perfil([(5 - p, 2.8 - ab), (19 - p, 2.8 - ab), (22.5 - p, .8 - ab * 1.6), (16 - p, .2 - ab), (6 - p, .4 - ab)], 'noche', 4, bisel=.6)
    for x in (9, 14): caja(x - p, 6.2 + ab, 1.5, 1.2, 'cian', .6, y=-2.2, bisel=.1)
    torno([(-2.6, 1.7), (5.6, 1.7), (6.2, 2.3), (8, 2.3)], 'fierro', z=10); torno([(7.8, 1.8), (8.4, 1.7)], 'magenta', z=10); caja(-1, 7, 1.4, 2, 'fierro', 1.6, bisel=.2); caja(3.6, 7, 1.4, 2, 'fierro', 1.6, bisel=.2)
    s = {'q1': .7, 'd0': 1.5, 'd1': 3, 'd2': 2}.get(f, 0); cristal(23 - p, 10 + s, 3, 1, 40, 'magenta'); cristal(22.5 - p, -1.6 - s, 2.6, .9, -40, 'cian')
def trabuco(p, luz, f):  # boca enorme de campana con brasas adentro; fierro negro rajado, madera quemada y un trapo rojo
    perfil([(-3.4, 2), (1.4, 1), (-.6, -3.4), (-4, -3.6), (-9.6, -8), (-14.4, -6), (-12.4, -.6), (-7.4, 3.4)], 'madera', 4.6, bisel=1.3); perfil([(-15.4, -6.2), (-13, -7.2), (-10.8, -.6), (-13.2, .4)], 'cobre', 5, bisel=.5)
    aro(2.8, -.8, 1.9, .55, 'cobre', eje='y')
    perfil([(-5, 1), (6, .6), (6, 7.6), (-4, 7.6)], 'fierro', 5.4, bisel=1.1)
    perfil([(-2.6, 7), (.8, 7), (-1 if f[0] == 'q' else 2.6, 11.4 if f[0] == 'q' else 10), (-3.4 if f[0] == 'q' else .6, 11)], 'cobre', 2, bisel=.4)
    torno([(4 - p, 3.4), (10 - p, 3.1), (13 - p, 3.6), (16.4 - p, 5.6), (19.6 - p, 8), (21 - p, 8.2), (21 - p, 7), (17.6 - p, 4.6)], 'fierro', z=4)
    aro(20.4 - p, 4, 7.9, .95, 'cobre'); aro(8 - p, 4, 3.5, .8, 'cobre'); aro(13 - p, 4, 3.9, .8, 'cobre')
    for pts in ([(9.4, 5.6), (10.6, 4.2), (12, 5)], [(15, 7), (16.2, 4.4), (18.4, 5.6)], [(15.4, 1.2), (17, 2.6), (18.8, .2)], [(-2, 5.6), (.6, 3.6), (3.6, 5.2)]):
        cable([(x - (p if x > 5 else 0), z) for x, z in pts], .5, 'brasa', y=-3.3 if pts[0][0] < 5 else -4.2 if pts[0][0] < 12 else -7)
    perfil([(6 - p, .8), (13 - p, .8), (12 - p, -2.4), (7 - p, -2.4)], 'madera', 4.6, bisel=1)
    v = {'d0': 2, 'd1': 4, 'd2': 2.4, 'q1': .8}.get(f, 0); perfil([(-6.4, 1.6), (-3.8, 2), (-5 - v, -4.4 + v), (-7.6 - v, -3.2 + v * .8)], 'rojo', 1.4, y=-2.8, bisel=.3)
    if luz > .4: torno([(19.6 - p, 6.4), (22 - p, 5.4), (23 - p, 2)], 'brasa', z=4)
def canon(p, luz, f):  # el cañón del Cabo Torreón, arrancado con su pedazo de muralla: bronce gordo, tres almenas encima y el paño con el galón
    perfil([(-2, 1.4), (2, .8), (.4, -4), (-3.4, -4.6), (-5.4, -1)], 'madera', 4.4, bisel=1.1); aro(3, -1, 1.9, .55, 'oro', eje='y')
    torno([(-9 - p, .6), (-8.6 - p, 2), (-7.4 - p, 2), (-6.6 - p, 1)], 'oro', z=4.4); torno([(-6.6 - p, 3.6), (-5 - p, 5.6), (3 - p, 5.8), (6 - p, 5)], 'lata', z=4.4)
    torno([(5 - p, 4.6), (13 - p, 4.1), (15.4 - p, 4.6), (17 - p, 6.4), (19.4 - p, 6.6), (19.4 - p, 5), (16.8 - p, 3.4)], 'laton', z=4.4)
    aro(18.4 - p, 4.4, 6.1, 1, 'oro'); aro(5.4 - p, 4.4, 5.4, 1, 'oro'); aro(11.6 - p, 4.4, 4.3, .75, 'oro'); torno([(19 - p, 4.6), (19.8 - p, 4.6)], 'hueco', z=4.4)
    for x in (-5.8, -2.2, 1.4): caja(x - p, 9.2, 2.5, 3.4, 'lata', 5, bisel=.4)
    caja(-6.4 - p, 8.6, 10.8, 1.3, 'blanco', 6, bisel=.3)
    v = {'d0': 1.4, 'd1': 3, 'd2': 1.8, 'q1': .5}.get(f, 0); perfil([(-4.6 - p, 7.4), (1.6 - p, 7.4), (1.2 - p - v, -.6 + v * .5), (-1.5 - p - v, -2.6 + v), (-4.4 - p - v, -.4 + v * .5)], 'rojo', 1.2, y=-5.7, bisel=.3)
    for z in (4.6, 2): cable([(-3.6 - p - v * .4, z - 1.5), (-1.5 - p - v * .4, z + .5), (.6 - p - v * .4, z - 1.5)], .55, 'oro', y=-6.8)
    if luz > .4: torno([(18.8 - p, 5), (21.4 - p, 4.2), (22.4 - p, 1.6)], 'brasa', z=4.4)
ESC = {'r1': .52, 'laton': .52, 'sanguina': .48, 'grieta': .48, 'trabuco': .5, 'canon': .5}[ARMA]  # tamaño en la mano: el personaje mide unos 16 px de ancho
P = {'r1': (0, 0, 2.2, 1.4, .5, 0), 'laton': (0, 0, 2.4, 1.6, .6, 0), 'sanguina': (0, 0, 3.4, 2.6, 1.2, .3), 'grieta': (0, 0, 2.6, 3.4, 2, .8), 'trabuco': (0, 0, 4, 3, 1.4, .4), 'canon': (0, 0, 5, 3.6, 1.8, .5)}[ARMA]
LUZ = (0, .3, 1, .9, .55, .2)
def limpia():
    for o, _, _ in OBJ: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    OBJ.clear(); PZ[0] = 0
def saca(nom, ancho, alto, cx, cz, giro=0, escala=None):
    cam.data.ortho_scale = max(ancho, alto) / (escala or 1); el = math.radians(9); d = 60
    cam.matrix_world = Matrix.Translation((cx, -d * math.cos(el), cz + d * math.sin(el))) @ Matrix.Rotation(math.pi / 2 - el, 4, 'X') @ Matrix.Rotation(-giro, 4, 'Z')
    sc.render.resolution_x, sc.render.resolution_y = ancho * Z, alto * Z; sc.render.resolution_percentage = 100
    sc.cycles.samples = 24; sc.render.filter_size = 1
    for o, _, _ in OBJ: o.data.materials.clear(); o.data.materials.append(gris)
    sc.render.filepath = f'{OUT}/{nom}_l.png'; bpy.ops.render.render(write_still=True)
    sc.cycles.samples = 1; sc.render.filter_size = .01; cache = {}
    for o, m, z in OBJ:
        k = (m, z)
        if k not in cache: cache[k] = emis((m / 32, z / 64, 0))
        o.data.materials.clear(); o.data.materials.append(cache[k])
    sc.render.filepath = f'{OUT}/{nom}_i.png'; bpy.ops.render.render(write_still=True)
for i, f in enumerate(CUADROS):
    globals()[ARMA](P[i], LUZ[i], f); saca(f'{ARMA}_mano_{f}', 56, 32, 6 / ESC, 2 / ESC, escala=ESC)
    if f == 'q0':
        xs = [(o.matrix_world @ Vector(c)) for o, _, _ in OBJ for c in o.bound_box]; x0, x1 = min(v.x for v in xs), max(v.x for v in xs); z0, z1 = min(v.z for v in xs), max(v.z for v in xs)
        g = math.radians(32); L = max((x1 - x0) * math.cos(g) + (z1 - z0) * math.sin(g) * .7, (x1 - x0) * math.sin(g) + (z1 - z0) * math.cos(g)); saca(f'{ARMA}_ico_{f}', 32, 32, (x0 + x1) / 2, (z0 + z1) / 2, g, escala=30 / L if L > 0 else 1)
    limpia()
print('FIN', ARMA)
