# Vetas de las Tierras en Blender (Cycles): roca de caras planas con el mineral asomando y una grieta que brilla.
# La grieta es el punto débil: una luz recorre la grieta y, si le pegas cuando pasa por el centro, es un golpe justo.
# Uso: blenv/bin/python veta3d.py <mineral> <carpeta>   (renderiza: base, la luz en 8 posiciones, dañada 1 y 2)
import bpy, sys, math, os, random
from mathutils import Vector
M, OUT = sys.argv[-2], sys.argv[-1]
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
ZOOM, PXU = 8, 16
MIN = {  # piedra, mineral, luz de la grieta
  'hierro': ((0.33, 0.31, 0.4), (0.85, 0.5, 0.25), (1.0, 0.62, 0.25)),
  'cobre': ((0.33, 0.31, 0.4), (0.9, 0.48, 0.24), (0.4, 1.0, 0.8)),
  'plata': ((0.28, 0.3, 0.4), (0.85, 0.88, 0.95), (0.8, 0.9, 1.0)),
  'obsidiana': ((0.17, 0.12, 0.17), (0.5, 0.3, 0.8), (1.0, 0.4, 0.15)),
  'lunar': ((0.24, 0.26, 0.38), (0.6, 0.85, 1.0), (0.6, 0.9, 1.0)),
}[M]
def mat(n, rgb, rough=0.7, metal=0.0, emit=None, fuerza=0.0, ruido=0.0, escala=5.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = fuerza
    if ruido:
        tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = escala
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb, 1); mx.inputs[7].default_value = (*(c * (1 - ruido) for c in rgb), 1)
        nt.links.new(tx.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m
def obj(): return bpy.context.object
R = random.Random(7)
def roca(loc, r, esc, m, sub=1, jit=0.22):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc); o = obj()
    for v in o.data.vertices: v.co *= 1 + R.uniform(-jit, jit)
    o.scale = esc; bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices: v.co.z = max(v.co.z, -loc[2])  # apoyada en el piso
    o.data.materials.append(m); return o
def pepita(loc, r, m, rot):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=0, radius=r, location=loc, rotation=rot); o = obj(); o.scale = (1, 0.8, 1.5); o.data.materials.append(m); return o
PIEDRA = mat('piedra', MIN[0], 0.95, ruido=0.35, escala=3); OSC = mat('osc', tuple(c * 0.6 for c in MIN[0]), 0.95, ruido=0.3, escala=4)
MINERAL = mat('mineral', MIN[1], 0.35, metal=0.5 if M in ('hierro', 'cobre', 'plata') else 0.0, emit=MIN[1], fuerza=0.5 if M in ('lunar', 'obsidiana') else 0.25)
rocas = [roca((0, 0.08, 0.62), 0.66, (1.2, 0.85, 1.15), PIEDRA), roca((-0.66, -0.1, 0.3), 0.42, (1, 0.9, 0.95), OSC), roca((0.7, -0.14, 0.24), 0.36, (1.1, 0.9, 0.85), PIEDRA, jit=0.3), roca((0.18, 0.2, 1.25), 0.3, (1.1, 0.9, 0.9), OSC, jit=0.3)]
for p in [(0.38, -0.5, 1.0, 0.12), (-0.4, -0.5, 0.5, 0.1), (0.62, -0.42, 0.45, 0.09), (-0.15, -0.45, 1.3, 0.08), (0.78, -0.35, 0.32, 0.06), (-0.75, -0.35, 0.55, 0.07)]:
    pepita(p[:3], p[3] * 1.25, MINERAL, (R.uniform(0, 1), R.uniform(0, 1), R.uniform(0, 1)))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(68), 0, 0)
W, H, PIE = 40, 36, (20, 31)
sc.render.resolution_x, sc.render.resolution_y = W * ZOOM, H * ZOOM; cam.data.ortho_scale = max(W, H) / PXU
a = cam.rotation_euler[0]; d = Vector((0, math.sin(a), -math.cos(a))); u = Vector((0, math.cos(a), math.sin(a)))
C = Vector(((W / 2 - PIE[0]) / PXU, 0, 0)) + u * ((PIE[1] - H / 2) / PXU); cam.location = C - d * 10
def luz(n, loc, e, col, tam=2.0):
    l = bpy.data.lights.new(n, 'AREA'); l.energy = e; l.color = col; l.size = tam
    o = bpy.data.objects.new(n, l); o.location = loc; sc.collection.objects.link(o)
    c = o.constraints.new('TRACK_TO'); t = bpy.data.objects.new(n + 't', None); sc.collection.objects.link(t); c.target = t
luz('key', (-3, -4, 5), 260, (1.0, 0.9, 0.78), 3); luz('fill', (3, -5, 2), 50, (0.55, 0.5, 0.85), 4)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.25, 0.27, 0.45, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.35
# ---- la grieta: puntos en zigzag sobre la cara, pegados a la roca con un rayo desde la cámara ----
dg = bpy.context.evaluated_depsgraph_get()
def pegar(x, z):
    o = Vector((x, 0, z)) - d * 6; ok, loc, nor, *_ = sc.ray_cast(dg, o, d)
    return (loc - d * 0.03) if ok else None
CAMINO = [(-0.62, 0.42), (-0.48, 0.66), (-0.3, 0.6), (-0.2, 0.9), (0.0, 0.84), (0.12, 1.1), (0.3, 0.98), (0.4, 1.22), (0.58, 1.0)]
pts = [p for p in (pegar(x, z) for x, z in CAMINO) if p]
segs = []
def tramo(p, q, m, grosor=0.05):
    v = q - p; L = v.length
    bpy.ops.mesh.primitive_cube_add(size=1, location=(p + q) / 2); o = obj(); o.scale = (L, grosor, grosor)
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((1, 0, 0)).rotation_difference(v); o.data.materials.append(m); return o
for i in range(len(pts) - 1):
    m = mat(f'g{i}', (0.03, 0.02, 0.04), 1.0, emit=MIN[2], fuerza=0.0); segs.append((tramo(pts[i], pts[i + 1], m), m))
def brillo(pos, fuerza=3.2, ancho=0.9, base=0.12):  # pos en segmentos (0..n-1)
    for i, (o, m) in enumerate(segs):
        k = math.exp(-((i - pos) / ancho) ** 2)
        m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = base + fuerza * k
def render(n): sc.render.filepath = f'{OUT}/{n}.png'; bpy.ops.render.render(write_still=True)
brillo(-9); render('base')
for f in range(8): brillo(f * (len(segs) - 1) / 7); render(f'luz_{f}')
brillo(-9, fuerza=0, base=4.5); render('justo')   # toda la grieta encendida (el golpe justo)
# dañada: grietas oscuras nuevas y un trozo que se va
NEGRO = mat('negro', (0.03, 0.02, 0.04), 1.0)
for c in [[(-0.25, 0.35), (-0.1, 0.5), (0.05, 0.38)], [(0.35, 0.45), (0.45, 0.62), (0.32, 0.75)], [(-0.55, 0.3), (-0.7, 0.45)]]:
    q = [p for p in (pegar(x, z) for x, z in c) if p]
    for i in range(len(q) - 1): tramo(q[i], q[i + 1], NEGRO, 0.04)
for o, m in segs: m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.03, 0.02, 0.04, 1)
brillo(-9, fuerza=0, base=0.0); render('danada')
print('listo')
