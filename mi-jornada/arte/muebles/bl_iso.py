# Muebles isométricos (2:1) para las casas de La Plaza, modelados en Blender.
# Dos pasadas por dirección: id (color plano por pieza) y luz (sombreado). tonos.py los pinta.
# Uso: <python con bpy> bl_iso.py -- <mueble> <carpeta de renders>
# bpy: pip install bpy (Blender como módulo de Python, versión 5.3).
import bpy, math, sys, os
args = sys.argv[sys.argv.index('--') + 1:]
NAME, OUT = args[0], args[1]
os.makedirs(OUT, exist_ok=True)
TILE = 0.5                                  # una casilla mide 0.5 m
PX_M = 16 / (TILE * math.sqrt(2))           # el rombo de una casilla mide 16×8 px, como las casillas de la plaza
SIZE = 64

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
IDS = {}
def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True; IDS[name] = rgb; return m

def finish(o, m, bevel, seg):
    o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = True
    return o

def box(size, loc, m, bevel=0.03, seg=4, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object
    o.scale = size; bpy.ops.object.transform_apply(scale=True); return finish(o, m, bevel, seg)

def ball(r, loc, m, sc_=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=r, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = sc_; return finish(o, m, 0, 0)

def cone(r, depth, loc, rot, m):
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r, depth=depth, location=loc, rotation=rot)
    return finish(bpy.context.object, m, 0, 0)

# ── Sofá de módulos acolchados: 3 casillas de largo (eje X) × 1 de fondo. ──
def sofa():
    A, B = mat('tela_a', (1, 0, 0)), mat('tela_b', (1, 0, 1))          # módulos alternos: se dibuja la costura
    C, D = mat('fin_a', (0, 1, 0)), mat('fin_b', (0, 1, 1))            # el extremo en otra tela
    s = 0.165                                                          # tamaño de un módulo
    L, F = 9, 3                                                        # 9 módulos de largo, 3 de fondo
    x0, y0 = -(L - 1) * s / 2, -(F - 1) * s / 2
    for i in range(L):
        fin = i >= L - 3
        for j in range(F):
            for k in range(2 if j < 2 else 4):                         # asiento 2 de alto, respaldo 4
                if fin and j < 2 and k == 1: continue                  # el extremo es más bajo: un diván
                m = (C if (i + j + k) % 2 else D) if fin else (A if (i + j + k) % 2 else B)
                box((s * 0.98, s * 0.98, s * 0.98), (x0 + i * s, y0 + j * s, s / 2 + k * s), m, 0.05, 5)
    # peluche de gallina recostado (nuestro detalle loco)
    W, R, Y, K = mat('pluma', (0, 0, 1)), mat('cresta', (1, 1, 0)), mat('pico', (0.0, 0.0, 0.0)), None
    gx, gy, gz = x0 + 1.2 * s, y0 + 0.6 * s, 2 * s + 0.11
    ball(0.11, (gx, gy, gz), W, (1, 0.9, 1))
    ball(0.045, (gx - 0.02, gy + 0.03, gz + 0.12), R, (0.8, 0.5, 1))
    ball(0.035, (gx + 0.04, gy + 0.02, gz + 0.11), R, (0.8, 0.5, 1))
    cone(0.03, 0.06, (gx + 0.04, gy - 0.11, gz + 0.02), (math.radians(-90), 0, 0), Y)
    ball(0.05, (gx + 0.1, gy + 0.02, gz - 0.02), W, (0.6, 1, 0.8))    # ala


# ── Sofá gato: un gato atigrado echado. 3 casillas de largo (X) × 1 de fondo. Frente hacia -Y. ──
def torus(R, r, loc, rot, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=28, minor_segments=10, location=loc, rotation=rot)
    return finish(bpy.context.object, m, 0, 0)

def gato():
    N = mat('naranja', (1, 0, 0)); R = mat('raya', (1, 0, 1)); C = mat('crema', (0, 1, 0))
    P = mat('rosa', (1, 1, 0)); K = mat('ojo', (0, 0, 0)); N2 = mat('naranja2', (0, 0, 1))
    box((1.22, 0.5, 0.2), (0.02, 0, 0.11), N, 0.07, 5)                       # cuerpo (base)
    box((0.96, 0.3, 0.09), (0.04, -0.07, 0.25), C, 0.04, 5)                  # panza = asiento
    box((1.08, 0.2, 0.3), (0.04, 0.16, 0.36), N2, 0.09, 6)                   # lomo = respaldo
    for x in (-0.22, 0.08, 0.36):                                      # rayas atigradas del lomo
        box((0.08, 0.215, 0.315), (x, 0.16, 0.36), R, 0.08, 5)
        # cabeza en el extremo izquierdo
    hx, hz = -0.6, 0.48
    box((0.42, 0.4, 0.36), (hx, 0.0, hz), N, 0.14, 6)
    box((0.08, 0.405, 0.1), (hx, 0.0, hz + 0.14), R, 0.04, 3)     # raya de la frente
    for s in (-1, 1):
        cone(0.09, 0.17, (hx + s * 0.12, 0.03, hz + 0.24), (0, 0, 0), N)    # orejas
        cone(0.05, 0.11, (hx + s * 0.12, -0.03, hz + 0.23), (0, 0, 0), P)
        box((0.08, 0.03, 0.025), (hx + s * 0.09, -0.2, hz + 0.04), K, 0, 0)  # ojos cerrados (dormido)
        ball(0.05, (hx + s * 0.045, -0.2, hz - 0.07), C, (1, 0.7, 0.8))      # hocico
    ball(0.03, (hx, -0.22, hz - 0.03), P, (1, 0.7, 0.8))                   # nariz
    # patitas delanteras estiradas al frente, junto a la cabeza
    for x in (-0.42, -0.25):
        box((0.12, 0.16, 0.09), (x, -0.27, 0.05), C, 0.04, 4)
    # cola enroscada en el extremo derecho, de apoyabrazos
    box((0.18, 0.5, 0.32), (0.6, 0, 0.2), N, 0.08, 5)
    box((0.185, 0.505, 0.05), (0.6, 0, 0.27), R, 0.02, 3)
    torus(0.14, 0.065, (0.6, 0.12, 0.5), (math.radians(90), 0, 0), N)
    ball(0.075, (0.6, 0.12, 0.64), C)                                                                            # punta de la cola, clarita

MODELS = {'sofa_musgo': sofa, 'sofa_gato': gato}
MODELS[NAME]()

# ── Cámara isométrica 2:1: elevación 30°, giro 45°. Luz desde la izquierda y arriba. ──
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = SIZE / PX_M
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
el, yaw, dist = math.radians(30), math.radians(45), 12
co.location = (-math.sin(yaw) * math.cos(el) * dist, -math.cos(yaw) * math.cos(el) * dist, math.sin(el) * dist + 0.25)
co.rotation_euler = (math.pi / 2 - el, 0, -yaw)
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 2.4; sun.angle = math.radians(5)
so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
so.rotation_euler = (math.radians(35), 0, math.radians(-110))          # la cara izquierda recibe luz, la derecha queda en sombra
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0.3

r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
r.resolution_x = r.resolution_y = SIZE; r.film_transparent = True
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 0.01
pivot = bpy.data.objects.new('pivot', None); sc.collection.objects.link(pivot)
for o in list(sc.objects):
    if o.type == 'MESH': o.parent = pivot

def set_pass(kind):
    for name in IDS:
        nt = bpy.data.materials[name].node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
        if kind == 'id':
            e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*IDS[name], 1); nt.links.new(e.outputs[0], out.inputs[0])
        else:
            d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (0.8, 0.8, 0.8, 1); nt.links.new(d.outputs[0], out.inputs[0])
    sc.cycles.samples = 1 if kind == 'id' else 512
    sc.cycles.max_bounces = 0 if kind == 'id' else 2

# El centro de la huella (0, 0, 0) debe ser el centro del modelo en planta.
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import json
pts = [o.matrix_world @ Vector(c) for o in sc.objects if o.type == 'MESH' for c in o.bound_box]
cx = (min(p.x for p in pts) + max(p.x for p in pts)) / 2; cy = (min(p.y for p in pts) + max(p.y for p in pts)) / 2
for o in sc.objects:
    if o.type == 'MESH': o.location.x -= cx; o.location.y -= cy
bpy.context.view_layer.update()
anc = {}
for d in range(4):                                                     # 4 giros de verdad: el mueble no es simétrico
    pivot.rotation_euler = (0, 0, -d * math.pi / 2)
    bpy.context.view_layer.update()
    v = world_to_camera_view(sc, co, Vector((0, 0, 0)))
    anc[d] = [v.x * SIZE, (1 - v.y) * SIZE]                            # píxel del centro de la huella, desde arriba a la izquierda
    for kind in ('id', 'luz'):
        set_pass(kind); r.filepath = f'{OUT}/{NAME}_{d}_{kind}.png'; bpy.ops.render.render(write_still=True)
json.dump(anc, open(f'{OUT}/{NAME}_anclas.json', 'w'))
print('listo')
