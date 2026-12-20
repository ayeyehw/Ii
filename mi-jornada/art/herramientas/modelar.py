# Picos y hachas de Bruni modelados en Blender (Cycles) para bajarlos a pixel.
# Uso: blenv/bin/python modelar.py <pieza> <carpeta> <px>   pieza: pico_piedra, pico_luna, hacha_piedra, hacha_escarcha…
import bpy, sys, math, os, random
K, OUT, PX = sys.argv[-3], sys.argv[-2], int(sys.argv[-1])
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
def mat(n, rgb, rough=0.5, metal=0.0, emit=None, fuerza=0.0, ruido=0.0, escala=8.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = fuerza
    if ruido:
        tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = escala
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb, 1); mx.inputs[7].default_value = (*(c * (1 - ruido) for c in rgb), 1)
        nt.links.new(tx.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m
RAIZ = bpy.data.objects.new('raiz', None); sc.collection.objects.link(RAIZ)
def pon(o, m): o.data.materials.append(m); o.parent = RAIZ; return o
def obj(): return bpy.context.object
def cil(loc, r, h, m, rot=(0, 0, 0), v=10, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    bpy.ops.object.shade_smooth(); return pon(obj(), m)
def caja(loc, dim, m, rot=(0, 0, 0), bev=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = obj(); o.scale = dim; bpy.ops.object.transform_apply(scale=True)
    if bev: md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 2
    return pon(o, m)
def anillo(z, r, g, m): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=g, location=(0, 0, z), major_segments=14, minor_segments=6); bpy.ops.object.shade_smooth(); return pon(obj(), m)
def poly(pts, grosor, m, y=0.0):  # una pieza plana (cabeza de hacha, punta de pico) extruida en Y desde un contorno en XZ
    me = bpy.data.meshes.new('p'); n = len(pts)
    vs = [(x, y - grosor / 2, z) for x, z in pts] + [(x, y + grosor / 2, z) for x, z in pts]
    fs = [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
    bv = o.modifiers.new('b', 'BEVEL'); bv.width = min(0.02, grosor * 0.3); bv.segments = 2
    return pon(o, m)
MADERA = mat('madera', (0.42, 0.25, 0.13), 0.7, ruido=0.35, escala=14); CUERO = mat('cuero', (0.35, 0.18, 0.09), 0.75)
CUERDA = mat('cuerda', (0.6, 0.45, 0.28), 0.9); HIERRO = mat('hierro', (0.4, 0.42, 0.5), 0.35, metal=0.9)
def mango(m=MADERA, largo=1.6):
    cil((0, 0, largo / 2 - 0.25), 0.055, largo, m)
    for i in range(5): anillo(-0.15 + i * 0.06, 0.06, 0.016, CUERO)
    return largo - 0.25  # z de la cabeza
def pico(zc, cabeza, punta=None, ojo=None):
    # cabeza: curva de dos puntas, más gruesa en el medio
    pts_up = [(-0.62, 0.05), (-0.4, 0.12), (-0.15, 0.17), (0.15, 0.17), (0.4, 0.12), (0.62, 0.05)]
    pts_dn = [(0.62, 0.0), (0.4, 0.03), (0.15, 0.06), (-0.15, 0.06), (-0.4, 0.03), (-0.62, 0.0)]
    poly([(x, z + zc - 0.08) for x, z in pts_up + pts_dn], 0.15, cabeza)
    caja((0, 0, zc), (0.2, 0.16, 0.24), punta or cabeza)
    if ojo: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.07, location=(0, -0.09, zc)); pon(obj(), ojo)
def hacha(zc, filo, nervio=None, gema=None):
    arco = [(0.32 + 0.24 * math.cos(a), zc + 0.34 * math.sin(a)) for a in [math.radians(d) for d in range(80, -95, -15)]]  # el filo curvo, con barba abajo
    poly([(0.05, zc + 0.1), (0.26, zc + 0.24)] + arco + [(0.26, zc - 0.26), (0.05, zc - 0.1)], 0.09, filo)
    caja((0, 0, zc), (0.16, 0.14, 0.28), nervio or filo)
    caja((-0.13, 0, zc), (0.1, 0.12, 0.16), nervio or filo)  # el talón
    if gema: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.065, location=(0.22, -0.05, zc)); pon(obj(), gema)
if False: pass
elif K == 'pico_piedra':
    zc = mango(); PIEDRA = mat('piedra', (0.45, 0.43, 0.5), 0.9, ruido=0.4, escala=10)
    pico(zc, PIEDRA, HIERRO); cil((0, 0, zc), 0.04, 0.3, CUERDA, rot=(math.pi / 2, 0, 0))
elif K == 'pico_luna':
    zc = mango(mat('negro', (0.12, 0.12, 0.2), 0.4)); PL = mat('lunar', (0.5, 0.75, 1.0), 0.2, metal=0.3, emit=(0.45, 0.8, 1.0), fuerza=0.6)
    pico(zc, PL, mat('plata', (0.85, 0.88, 0.95), 0.25, metal=1.0), ojo=mat('ojo', (1, 1, 1), 0.1, emit=(0.8, 0.95, 1.0), fuerza=3))
    cil((0, 0, zc + 0.2), 0.03, 0.18, mat('plata2', (0.85, 0.88, 0.95), 0.25, metal=1.0), r2=0.0)
elif K == 'hacha_piedra':
    zc = mango(); PIEDRA = mat('piedra', (0.45, 0.43, 0.5), 0.9, ruido=0.4, escala=10)
    hacha(zc, PIEDRA, HIERRO); cil((0, 0, zc - 0.17), 0.065, 0.05, CUERDA)
elif K == 'hacha_escarcha':
    zc = mango(mat('palido', (0.55, 0.62, 0.7), 0.6, ruido=0.3, escala=14)); HIELO = mat('hielo', (0.6, 0.85, 1.0), 0.08, emit=(0.5, 0.85, 1.0), fuerza=0.35)
    hacha(zc, HIELO, mat('acero', (0.5, 0.55, 0.65), 0.3, metal=0.9), gema=mat('gema', (0.8, 0.95, 1.0), 0.05, emit=(0.7, 0.95, 1.0), fuerza=2))
    for i, (x, z) in enumerate([(0.45, 0.15), (0.6, -0.05), (0.52, -0.28)]):  # escarcha que sale del filo
        cil((x + 0.05, 0, zc + z), 0.03, 0.12, HIELO, rot=(0, math.pi / 2 + 0.4 * (i - 1), 0), v=6, r2=0.0)
# Estilo Terraria: una herramienta por mineral (se forja con lo que picas). pico_<mineral> / hacha_<mineral>
TIER = {
  'cobre': dict(rgb=(0.86, 0.45, 0.22), metal=1.0, rough=0.35),
  'hierro': dict(rgb=(0.52, 0.52, 0.58), metal=1.0, rough=0.4),
  'plata': dict(rgb=(0.86, 0.89, 0.96), metal=1.0, rough=0.25),
  'obsidiana': dict(rgb=(0.22, 0.12, 0.3), metal=0.0, rough=0.15, emit=(0.75, 0.35, 1.0), fuerza=0.25, mango=(0.15, 0.1, 0.16)),
  'lunar': dict(rgb=(0.5, 0.8, 1.0), metal=0.2, rough=0.2, emit=(0.45, 0.8, 1.0), fuerza=0.5, mango=(0.12, 0.12, 0.22)),
}
tipo, _, mine = K.partition('_')
if mine in TIER and K not in ('pico_luna',):
    t = TIER[mine]; M = mat(mine, t['rgb'], t['rough'], metal=t['metal'], emit=t.get('emit'), fuerza=t.get('fuerza', 0))
    MM = mat('mango', t['mango'], 0.5) if 'mango' in t else MADERA
    cil((0, 0, 0.32), 0.075, 1.15, MM); zc = 0.9  # mango corto y grueso, como en Terraria
    for i in range(3): anillo(-0.1 + i * 0.07, 0.08, 0.02, CUERO)
    brillo = mat('ojo', (1, 1, 1), 0.1, emit=t['emit'], fuerza=3) if 'emit' in t else None
    if tipo == 'pico':  # media luna gruesa de punta a punta, más ancha en el medio
        R1, R2, cz = 0.78, 0.56, zc - 0.5
        ext = [(R1 * math.cos(math.radians(a)), cz + R1 * math.sin(math.radians(a))) for a in range(12, 169, 12)]
        inn = [(R2 * math.cos(math.radians(a)), cz + R2 * math.sin(math.radians(a)) + 0.06) for a in range(150, 29, -12)]
        poly(ext + inn, 0.2, M)
        FILO = mat('filo', tuple(min(1, c * 1.5 + 0.15) for c in t['rgb']), 0.15, metal=t['metal'], emit=t.get('emit'), fuerza=t.get('fuerza', 0) * 2)
        lomo = [(R1 * math.cos(math.radians(a)), cz + R1 * math.sin(math.radians(a))) for a in range(20, 161, 10)]
        lomo2 = [(0.7 * math.cos(math.radians(a)), cz + 0.7 * math.sin(math.radians(a))) for a in range(160, 19, -10)]
        poly(lomo + lomo2, 0.22, FILO)  # el lomo de arriba, más claro
        caja((0, 0, zc + 0.12), (0.24, 0.22, 0.3), M)
        if brillo: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.08, location=(0, -0.12, zc + 0.12)); pon(obj(), brillo)
    else:  # hoja ancha de un lado, con barba, y un talón cuadrado
        arco = [(0.3 + 0.36 * math.cos(math.radians(a)), zc + 0.44 * math.sin(math.radians(a))) for a in range(80, -96, -16)]
        poly([(0.04, zc + 0.14), (0.26, zc + 0.36)] + arco + [(0.24, zc - 0.36), (0.04, zc - 0.14)], 0.14, M)
        caja((0, 0, zc), (0.2, 0.2, 0.34), M); caja((-0.16, 0, zc), (0.14, 0.16, 0.2), M)
        FILO = mat('filo', tuple(min(1, c * 1.5 + 0.15) for c in t['rgb']), 0.15, metal=t['metal'], emit=t.get('emit'), fuerza=t.get('fuerza', 0) * 2)
        filo_ext = [(0.3 + 0.36 * math.cos(math.radians(a)), zc + 0.44 * math.sin(math.radians(a))) for a in range(80, -96, -16)]
        filo_int = [(0.3 + 0.27 * math.cos(math.radians(a)), zc + 0.35 * math.sin(math.radians(a))) for a in range(-80, 81, 16)]
        poly(filo_ext + filo_int, 0.16, FILO)
        if brillo: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.08, location=(0.3, -0.08, zc)); pon(obj(), brillo)
# cámara: de lado, la herramienta en diagonal
RAIZ.rotation_euler = (0, math.radians(-40), 0)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.rotation_euler = (math.pi / 2, 0, 0)
bpy.context.view_layer.update()  # encuadre: la caja de todo lo dibujado, vista de frente (X y Z)
from mathutils import Vector
xs, zs = [], []
for o in sc.objects:
    if o.type == 'MESH':
        for c in o.bound_box: v = o.matrix_world @ Vector(c); xs.append(v.x); zs.append(v.z)
cx, cz, lado = (min(xs) + max(xs)) / 2, (min(zs) + max(zs)) / 2, max(max(xs) - min(xs), max(zs) - min(zs))
cam.location = (cx, -6, cz); cam.data.ortho_scale = lado * 1.08
sc.render.resolution_x = sc.render.resolution_y = PX * 8
for n, loc, e, col in [('key', (-3, -4, 4), 300, (1, 0.92, 0.8)), ('fill', (3, -4, 0), 70, (0.55, 0.55, 0.9)), ('rim', (2, 3, 3), 150, (0.8, 0.85, 1))]:
    l = bpy.data.lights.new(n, 'AREA'); l.energy = e; l.color = col; l.size = 2.5; o = bpy.data.objects.new(n, l); o.location = loc; sc.collection.objects.link(o)
    c = o.constraints.new('TRACK_TO'); t = bpy.data.objects.new(n + 't', None); sc.collection.objects.link(t); c.target = t
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.25, 0.27, 0.45, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.8 if K.split('_')[-1] in ('cobre', 'hierro', 'plata', 'obsidiana', 'lunar') else 0.35
sc.render.filepath = f'{OUT}/{K}.png'; bpy.ops.render.render(write_still=True); print('listo')
