# Efecto de golpe a una veta, hecho en Blender: tajo curvo, destello y esquirlas que saltan con gravedad.
# Se renderiza en gris (niveles de brillo) a 32x32 por cuadro; vetas.py lo pasa a los colores de cada mineral.
# Uso: python3 art/vetas/golpe.py <carpeta de salida>
import bpy, math, sys, os, random
OUT = sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
N, PX = 8, 32
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
sc.render.film_transparent = True; sc.render.filter_size = 0.01
sc.render.resolution_x = sc.render.resolution_y = PX; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.0; cam.location = (0, -5, 0); cam.rotation_euler = (math.pi / 2, 0, 0)

def mat(v):  # emisión plana: el gris es el nivel (0..1)
    m = bpy.data.materials.new(f'g{v}'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (v, v, v, 1); e.inputs[1].default_value = 1
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
M = {k: mat(v) for k, v in {'brillo': 1.0, 'claro': 0.72, 'medio': 0.45, 'oscuro': 0.22}.items()}

def malla(nombre, verts, caras, m):
    me = bpy.data.meshes.new(nombre); me.from_pydata(verts, [], caras); me.update()
    ob = bpy.data.objects.new(nombre, me); sc.collection.objects.link(ob); ob.data.materials.append(m); return ob

def vis(ob, cuadros):  # visible solo en esos cuadros
    for f in range(N):
        ob.hide_render = f not in cuadros; ob.keyframe_insert('hide_render', frame=f + 1)

# tajo: media luna que barre de arriba-izquierda a abajo-derecha, gruesa al medio y fina en las puntas
def tajo(f, a0, a1, r, grosor, m):
    vs, cs, n = [], [], 14
    for i in range(n + 1):
        u = i / n; a = a0 + (a1 - a0) * u; g = grosor * math.sin(math.pi * u) + 0.01
        vs += [((r - g) * math.cos(a), 0, (r - g) * math.sin(a)), ((r + g) * math.cos(a), 0, (r + g) * math.sin(a))]
        if i: cs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    return malla(f'tajo{f}', vs, cs, m)
for f, (a0, a1, g, m) in enumerate([(2.3, 1.6, 0.05, 'brillo'), (2.5, 0.6, 0.11, 'brillo'), (2.6, -0.3, 0.13, 'claro'), (2.2, -0.6, 0.07, 'medio')]):
    vis(tajo(f, a0, a1, 0.62, g, M[m]), {f})
    if f in (1, 2): vis(tajo(f + 10, a0 - 0.1, a1 + 0.15, 0.62, g * 0.45, M['brillo']), {f})  # filo blanco por dentro

# destello: estrella de 4 puntas en el centro del golpe
def estrella(s, m, nombre):
    vs = [(0, 0, 0)] + [(s * (1 if k % 2 == 0 else 0.28) * math.cos(k * math.pi / 4), 0, s * (1 if k % 2 == 0 else 0.28) * math.sin(k * math.pi / 4)) for k in range(8)]
    return malla(nombre, vs, [(0, 1 + k, 1 + (k + 1) % 8) for k in range(8)], m)
for f, (s, m) in enumerate([(0.0, None), (0.42, 'brillo'), (0.3, 'claro'), (0.14, 'medio')]):
    if m: vis(estrella(s, M[m], f'estrella{f}'), {f})

# esquirlas: trocitos de roca (cara clara arriba, oscura abajo) que saltan y caen
random.seed(7)
for i in range(7):
    a = math.pi * (0.1 + 0.8 * i / 6 + 0.06 * random.random()); v = 1.6 + random.random() * 0.8; t = 0.06 + random.random() * 0.05
    vs = [(-t, 0, -t), (t, 0, -t * 0.6), (t * 0.5, 0, t), (-t * 0.7, 0, t * 0.8)]
    ob = malla(f'esq{i}', vs, [(0, 1, 2, 3)], M['claro' if i % 2 else 'medio'])
    for f in range(N):
        tt = (f - 1) * 0.08
        ob.location = (math.cos(a) * v * max(0, tt), 0, -0.1 + math.sin(a) * v * max(0, tt) - 2.6 * max(0, tt) ** 2)
        ob.rotation_euler = (0, tt * (6 if i % 2 else -6), 0)
        ob.keyframe_insert('location', frame=f + 1); ob.keyframe_insert('rotation_euler', frame=f + 1)
        ob.scale = (1, 1, 1) if f < 6 else (0.6, 0.6, 0.6); ob.keyframe_insert('scale', frame=f + 1)
    vis(ob, set(range(1, N)))
    for fc in (ob.animation_data.action.fcurves if hasattr(ob.animation_data.action, 'fcurves') else []):
        for k in fc.keyframe_points: k.interpolation = 'CONSTANT'

for f in range(N):
    sc.frame_set(f + 1); sc.render.filepath = os.path.join(OUT, f'f{f}.png'); bpy.ops.render.render(write_still=True)
print('ok', N)
