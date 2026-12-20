# Tres estilos de veta para elegir (Blender, Cycles): geoda que brota, roca con betas de metal y mena con su bioma.
# Uso: blenv/bin/python estilos.py <estilo> <mineral> <carpeta> [todo]
#   sin 'todo': base y la grieta encendida (para comparar estilos)
#   con 'todo': base, la luz en 8 posiciones, justo y las tres trizaduras (solo las grietas, para ponerlas encima)
import bpy, sys, math, os, random
from mathutils import Vector
TODO = sys.argv[-1] == 'todo'
E, M, OUT = (sys.argv[-4:-1] if TODO else sys.argv[-3:])
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
ZOOM, PXU = 8, 16
MIN = {  # piedra, mineral, luz de la grieta, ¿metal?
  'hierro': ((0.36, 0.33, 0.42), (0.78, 0.36, 0.26), (1.0, 0.7, 0.3), 1),
  'cobre': ((0.36, 0.33, 0.42), (0.95, 0.47, 0.2), (0.2, 1.0, 0.7), 1),
  'plata': ((0.3, 0.32, 0.42), (0.86, 0.9, 0.98), (0.75, 0.88, 1.0), 1),
  'lunar': ((0.22, 0.25, 0.4), (0.45, 0.8, 1.0), (0.6, 0.9, 1.0), 0),
  'obsidiana': ((0.16, 0.11, 0.16), (0.55, 0.28, 0.9), (1.0, 0.4, 0.12), 0),
  # para las armas de Remache (20 dic): calamina, sanguina (solo en luna roja) y vidrio de grieta
  'calamina': ((0.33, 0.34, 0.38), (0.42, 0.82, 0.36), (0.9, 1.0, 0.5), 0),
  'sanguina': ((0.2, 0.1, 0.13), (0.86, 0.1, 0.18), (1.0, 0.35, 0.3), 0),
  'grieta': ((0.12, 0.1, 0.22), (0.25, 0.95, 0.9), (1.0, 0.35, 0.9), 0),
}[M]
R = random.Random(11)
def mat(n, rgb, rough=0.7, metal=0.0, emit=None, fuerza=0.0, ruido=0.0, escala=5.0, trans=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = fuerza
    if ruido:
        tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = escala
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb, 1); mx.inputs[7].default_value = (*(c * (1 - ruido) for c in rgb), 1)
        nt.links.new(tx.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m
def obj(): return bpy.context.object
def roca(loc, r, esc, m, sub=1, jit=0.22, plano=True):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = obj()
    for v in o.data.vertices: v.co *= 1 + R.uniform(-jit, jit)
    o.scale = esc; bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices: v.co.z = max(v.co.z, -loc[2])
    if not plano: bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o
def cristal(base, dirz, largo, r, m):  # prisma de seis caras con punta
    d = Vector(dirz).normalized(); q = Vector((0, 0, 1)).rotation_difference(d)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=r, depth=largo, location=Vector(base) + d * largo / 2); o = obj(); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; o.data.materials.append(m)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r, radius2=0, depth=r * 1.6, location=Vector(base) + d * (largo + r * 0.8)); c = obj(); c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = q; c.data.materials.append(m)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(68), 0, 0)
W, H, PIE = 44, 44, (22, 38)
sc.render.resolution_x, sc.render.resolution_y = W * ZOOM, H * ZOOM; cam.data.ortho_scale = max(W, H) / PXU
a = cam.rotation_euler[0]; d = Vector((0, math.sin(a), -math.cos(a))); u = Vector((0, math.cos(a), math.sin(a)))
cam.location = Vector(((W / 2 - PIE[0]) / PXU, 0, 0)) + u * ((PIE[1] - H / 2) / PXU) - d * 10
def luz(n, loc, e, col, tam=2.0, tipo='AREA'):
    l = bpy.data.lights.new(n, tipo); l.energy = e; l.color = col
    if tipo == 'AREA': l.size = tam
    o = bpy.data.objects.new(n, l); o.location = loc; sc.collection.objects.link(o)
    if tipo == 'AREA': c = o.constraints.new('TRACK_TO'); t = bpy.data.objects.new(n + 't', None); sc.collection.objects.link(t); c.target = t
luz('key', (-3, -4, 5), 280, (1.0, 0.9, 0.78), 3); luz('fill', (3, -5, 2), 60, (0.55, 0.5, 0.85), 4); luz('rim', (1.5, 3, 3), 120, (0.7, 0.75, 1.0), 2)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.25, 0.27, 0.45, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.35
PIEDRA = mat('piedra', MIN[0], 0.95, ruido=0.35, escala=3); OSC = mat('osc', tuple(c * 0.6 for c in MIN[0]), 0.95, ruido=0.3, escala=4)
CLARA = mat('clara', tuple(min(1, c * 1.35) for c in MIN[0]), 0.9, ruido=0.25, escala=3)
metal = MIN[3]
GEMA = mat('gema', MIN[1], 0.15 if not metal else 0.3, metal=0.7 if metal else 0.0, emit=MIN[1], fuerza=0.25 if metal else 0.7)
GEMA2 = mat('gema2', tuple(c * 0.7 for c in MIN[1]), 0.2, metal=0.7 if metal else 0.0, emit=MIN[1], fuerza=0.1 if metal else 0.35)
camino = []
if E == 'geoda':  # la roca se abre y el mineral brota en racimos de cristales
    roca((-0.42, 0.05, 0.45), 0.55, (1.0, 0.95, 1.1), PIEDRA); roca((0.48, 0.1, 0.4), 0.52, (0.95, 0.95, 1.0), OSC); roca((0, 0.35, 0.3), 0.5, (1.3, 0.8, 0.7), OSC)
    roca((-0.85, -0.2, 0.15), 0.25, (1, 1, 0.8), CLARA, jit=0.3)
    for (bx, bz, dx, dz, L, r) in [(0.0, 0.55, 0.0, 1.0, 0.75, 0.17), (-0.15, 0.5, -0.45, 1.0, 0.55, 0.13), (0.16, 0.5, 0.5, 1.0, 0.6, 0.14), (0.05, 0.45, 0.15, 0.6, 0.38, 0.11), (-0.05, 0.42, -0.25, 0.5, 0.32, 0.09)]:
        cristal((bx, -0.1, bz), (dx, -0.35, dz), L, r, GEMA if r > 0.1 else GEMA2)
    for (bx, bz, dx, dz, L, r) in [(0.82, 0.18, 0.8, 0.6, 0.28, 0.08), (-0.72, 0.62, -0.6, 0.8, 0.22, 0.07), (0.6, 0.7, 0.4, 1.0, 0.2, 0.06)]:
        cristal((bx, -0.2, bz), (dx, -0.4, dz), L, r, GEMA2)
    camino = [(-0.8, 0.2), (-0.65, 0.38), (-0.5, 0.3), (-0.38, 0.48), (-0.2, 0.36), (0.2, 0.34), (0.36, 0.48), (0.52, 0.3), (0.72, 0.4)]
elif E == 'betas':  # una roca redonda atravesada por betas gruesas de metal y pepitas encajadas
    roca((0, 0.05, 0.62), 0.72, (1.2, 0.9, 1.0), PIEDRA, sub=2, jit=0.12); roca((-0.82, -0.05, 0.22), 0.35, (1, 0.9, 0.9), OSC, jit=0.25); roca((0.82, -0.1, 0.18), 0.3, (1, 0.9, 0.85), CLARA, jit=0.25)
    dg = bpy.context.evaluated_depsgraph_get()
    def pega(x, z, sal=0.02):
        o = Vector((x, 0, z)) - d * 6; ok, loc, *_ = sc.ray_cast(dg, o, d); return loc - d * sal if ok else None
    for band in [[(-0.8, 0.5), (-0.55, 0.7), (-0.3, 0.68), (0.0, 0.9), (0.25, 0.95), (0.5, 1.15), (0.8, 1.05)], [(-0.75, 0.22), (-0.45, 0.36), (-0.2, 0.3), (0.15, 0.48), (0.4, 0.44), (0.65, 0.62), (0.88, 0.5)]]:
        pts = [p for p in (pega(x, z) for x, z in band) if p]
        cu = bpy.data.curves.new('b', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.095; cu.bevel_resolution = 1
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
        ob = bpy.data.objects.new('b', cu); sc.collection.objects.link(ob); cu.materials.append(GEMA)
    for (x, z, r) in [(-0.1, 0.65, 0.12), (0.35, 0.85, 0.1), (-0.5, 0.4, 0.09), (0.55, 0.35, 0.08)]:
        p = pega(x, z, -0.02)
        if p: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=p); obj().data.materials.append(GEMA)
    camino = [(-0.6, 0.6), (-0.5, 0.82), (-0.3, 0.75), (-0.2, 1.0), (0.0, 1.05), (0.1, 1.25), (0.28, 1.18), (0.35, 1.32)]
else:  # 'bioma': la mena vive en su sitio: musgo arriba, hongos y pasto al pie, el mineral en piedritas sueltas
    roca((0, 0.05, 0.55), 0.62, (1.25, 0.9, 1.0), PIEDRA); roca((-0.66, -0.1, 0.28), 0.4, (1, 0.9, 0.9), OSC); roca((0.68, -0.12, 0.22), 0.34, (1.1, 0.9, 0.8), CLARA, jit=0.3)
    MUSGO = mat('musgo', (0.25, 0.55, 0.25), 0.95, ruido=0.4, escala=12); HONGO = mat('hongo', (0.85, 0.35, 0.25), 0.6); TALLO = mat('tallo', (0.9, 0.85, 0.75), 0.7); PASTO = mat('pasto', (0.35, 0.65, 0.3), 0.9)
    m = roca((0.05, 0.12, 0.98), 0.55, (1.35, 1.0, 0.5), MUSGO, sub=3, jit=0.08, plano=False)
    m2 = roca((-0.6, -0.05, 0.55), 0.28, (1.2, 0.9, 0.4), MUSGO, sub=2, jit=0.15, plano=False)
    for (x, y, h, r) in [(0.95, -0.35, 0.34, 0.17), (1.15, -0.15, 0.22, 0.11), (-0.98, -0.4, 0.26, 0.13)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=r * 0.35, depth=h, location=(x, y, h / 2)); obj().data.materials.append(TALLO)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=r, location=(x, y, h)); o = obj(); o.scale = (1, 1, 0.6); o.data.materials.append(HONGO)
    for i in range(22):
        x = R.uniform(-1.1, 1.1); bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.05, radius2=0, depth=R.uniform(0.25, 0.45), location=(x, R.uniform(-0.5, -0.3), 0.08), rotation=(R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), 0)); obj().data.materials.append(PASTO)
    for (x, z, r) in [(0.35, 0.75, 0.13), (-0.3, 0.42, 0.11), (0.6, 0.38, 0.1), (-0.05, 0.85, 0.08), (0.75, 0.25, 0.08), (-0.7, 0.3, 0.07)]:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=0, radius=r, location=(x, -0.5, z), rotation=(R.random(), R.random(), R.random())); o = obj(); o.scale = (1, 0.8, 1.4); o.data.materials.append(GEMA)
    camino = [(-0.62, 0.42), (-0.48, 0.66), (-0.3, 0.6), (-0.2, 0.86), (0.0, 0.8), (0.12, 1.0), (0.3, 0.92), (0.48, 0.98)]
# la grieta (punto débil) pegada a la cara
dg = bpy.context.evaluated_depsgraph_get()
def pegar(x, z):
    o = Vector((x, 0, z)) - d * 6; ok, loc, *_ = sc.ray_cast(dg, o, d); return (loc - d * 0.03) if ok else None
pts = [p for p in (pegar(x, z) for x, z in camino) if p]; segs = []
for i in range(len(pts) - 1):
    p, q = pts[i], pts[i + 1]; v = q - p; m = mat(f'g{i}', (0.03, 0.02, 0.04), 1.0, emit=MIN[2])
    bpy.ops.mesh.primitive_cube_add(size=1, location=(p + q) / 2); o = obj(); o.scale = (v.length, 0.08, 0.08); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((1, 0, 0)).rotation_difference(v); o.data.materials.append(m); segs.append(m)
def brillo(pos, fuerza=5.0, ancho=1.0, base=0.15):
    for i, m in enumerate(segs): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = base + fuerza * math.exp(-((i - pos) / ancho) ** 2)
def render(n): sc.render.filepath = f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True)
if not TODO: brillo(-9); render('base'); brillo((len(segs) - 1) / 2); render('luz')
else:
    brillo(-9); render('base')
    for f in range(8): brillo(-0.6 + f * (len(segs) - 1 + 1.2) / 7); render(f'luz_{f}')
    brillo(-9, fuerza=0, base=4.5); render('justo')
    # las trizaduras: solo las grietas oscuras (lo demás tapa sin dibujarse) para ponerlas encima de cualquier cuadro
    for o in list(sc.objects):
        if o.type in ('MESH', 'CURVE'): o.is_holdout = True
    NEGRO = mat('negro', (0.04, 0.03, 0.05), 1.0)
    TRIZ = [[(-0.72, 0.66), (-0.62, 0.52), (-0.7, 0.4), (-0.56, 0.24)], [(0.46, 0.66), (0.6, 0.52), (0.54, 0.38), (0.7, 0.22)], [(-0.3, 0.2), (-0.2, 0.34), (-0.26, 0.46), (-0.12, 0.56)]]
    for k, c in enumerate(TRIZ):
        q = [p for p in (pegar(x, z) for x, z in c) if p]
        for i in range(len(q) - 1):
            p_, q_ = q[i], q[i + 1]; v = q_ - p_
            bpy.ops.mesh.primitive_cube_add(size=1, location=(p_ + q_) / 2); o = obj(); o.scale = (v.length, 0.1, 0.1); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((1, 0, 0)).rotation_difference(v); o.data.materials.append(NEGRO)
        render(f'triz_{k + 1}')
print('listo')
