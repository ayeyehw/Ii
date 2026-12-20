# La fragua de Bruni en Blender (Cycles): horno de piedra con campana y fuelle, yunque en su tocón y barril de temple.
# Vista del juego: de frente y un poco desde arriba. Uso: blenv/bin/python fragua3d.py <pieza> <carpeta> [cuadros]
import bpy, sys, math, os, random
P, OUT, N = sys.argv[-3], sys.argv[-2], int(sys.argv[-1])
os.makedirs(OUT, exist_ok=True); R = random.Random(3)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
PXU = 16; ZOOM = 8
ESC = 1.0  # 16 px por unidad en el juego; se renderiza a 8x
def mat(n, rgb, rough=0.6, metal=0.0, emit=None, fuerza=0.0, ruido=0.0, escala=6.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = fuerza
    if ruido:
        tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = escala
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb, 1); mx.inputs[7].default_value = (*(c * (1 - ruido) for c in rgb), 1)
        nt.links.new(tx.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.4; nt.links.new(tx.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m
def obj(): return bpy.context.object
def caja(loc, dim, m, rot=(0, 0, 0), bev=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = obj(); o.scale = dim; bpy.ops.object.transform_apply(scale=True)
    if bev: md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 2
    o.data.materials.append(m); return o
def cil(loc, r, h, m, rot=(0, 0, 0), v=16, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = obj(); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def bola(loc, r, m, esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=loc); o = obj(); o.scale = esc; o.data.materials.append(m); return o
PIEDRA = mat('piedra', (0.36, 0.34, 0.42), 0.9, ruido=0.45, escala=4); PIEDRA2 = mat('piedra2', (0.26, 0.24, 0.32), 0.9, ruido=0.4, escala=5)
LADRILLO = mat('ladrillo', (0.45, 0.2, 0.16), 0.85, ruido=0.35, escala=8)
HIERRO = mat('hierro', (0.22, 0.23, 0.29), 0.35, metal=0.9); HIERRO2 = mat('hierro2', (0.45, 0.47, 0.56), 0.25, metal=1.0)
MADERA = mat('madera', (0.32, 0.18, 0.1), 0.75, ruido=0.4, escala=3); CUERO = mat('cuero', (0.42, 0.22, 0.1), 0.7, ruido=0.3, escala=9)
COBRE = mat('cobre', (0.85, 0.45, 0.25), 0.3, metal=1.0); AGUA = mat('agua', (0.08, 0.2, 0.32), 0.05)
def fuego(f):  # la brasa parpadea de cuadro en cuadro
    k = 0.75 + 0.25 * math.sin(f / max(1, N) * 2 * math.pi) + R.uniform(-0.08, 0.08)
    return mat(f'fuego{f}', (0.05, 0.02, 0.01), 1.0, emit=(1.0, 0.42 + 0.12 * k, 0.08), fuerza=1.5 * k), mat(f'brasa{f}', (0.05, 0.02, 0.01), 1.0, emit=(1.0, 0.22, 0.04), fuerza=0.9 * k), k
# ---- escena y cámara (de frente, mirando un poco hacia abajo) ----
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(68), 0, 0)
def encuadre(w, h, pie, pxu=16):  # w, h en px del juego; pie = (px, py) del cuadro donde cae el origen del mundo (el piso)
    global PXU; PXU = pxu
    sc.render.resolution_x, sc.render.resolution_y = w * ZOOM, h * ZOOM; cam.data.ortho_scale = max(w, h) / PXU
    a = cam.rotation_euler[0]; d = (0, math.sin(a), -math.cos(a)); u = (0, math.cos(a), math.sin(a))
    cx = (w / 2 - pie[0]) / PXU; cu = (pie[1] - h / 2) / PXU
    C = (cx, u[1] * cu, u[2] * cu); cam.location = (C[0] - d[0] * 10, C[1] - d[1] * 10, C[2] - d[2] * 10)
def luces(fuegoloc=None):
    def luz(n, loc, e, col, tam=2.0, tipo='AREA'):
        l = bpy.data.lights.new(n, tipo); l.energy = e; l.color = col
        if tipo == 'AREA': l.size = tam
        o = bpy.data.objects.new(n, l); o.location = loc; sc.collection.objects.link(o)
        if tipo == 'AREA': c = o.constraints.new('TRACK_TO'); t = bpy.data.objects.new(n + 't', None); sc.collection.objects.link(t); c.target = t
        return l
    luz('key', (-3, -4, 5), 300, (0.75, 0.8, 1.0), 3); luz('fill', (3, -5, 2), 60, (0.55, 0.5, 0.85), 4)
    if fuegoloc: return luz('fuego', fuegoloc, 60, (1.0, 0.5, 0.15), tipo='POINT')
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.25, 0.27, 0.45, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.35
def render(nombre, f=None):
    sc.render.filepath = f'{OUT}/{nombre}.png'; bpy.ops.render.render(write_still=True)
if P == 'horno':  # 64x72 px: horno de piedras encajadas con boca encendida, campana de hierro y chimenea, fuelle de cuero al lado
    encuadre(84, 100, (40, 94), 21); lf = luces((0, -0.35, 0.45)); lf.shadow_soft_size = 0.3
    MORT = mat('mortero', (0.14, 0.13, 0.18), 0.95)
    caja((0, 0.22, 0.55), (1.86, 1.02, 1.08), MORT, bev=0.02)                    # el núcleo (se ve en las juntas)
    for sx in (-1, 1): caja((sx * 0.67, -0.38, 0.55), (0.52, 0.34, 1.08), MORT, bev=0)
    caja((0, -0.38, 1.0), (0.9, 0.34, 0.2), MORT, bev=0)
    R3 = random.Random(5)
    for fila in range(5):  # piedras del frente y del costado, una por una
        z = 0.12 + fila * 0.22; off = 0.18 * (fila % 2); x = -0.93 + off
        while x < 0.93:
            w_ = R3.uniform(0.28, 0.42); w_ = min(w_, 0.93 - x)
            if w_ > 0.08 and not (-0.42 < x + w_ / 2 < 0.42 and z < 0.85):
                caja((x + w_ / 2, -0.54, z), (w_ - 0.03, 0.12, 0.19), PIEDRA if R3.random() < 0.6 else PIEDRA2, bev=0.03)
            x += w_
        y = -0.5 + off * 0.5
        while y < 0.72:
            w_ = min(R3.uniform(0.28, 0.42), 0.72 - y)
            if w_ > 0.08: caja((0.94, y + w_ / 2, z), (0.12, w_ - 0.03, 0.19), PIEDRA2 if R3.random() < 0.6 else PIEDRA, bev=0.03)
            y += w_
    caja((0, -0.05, 1.13), (2.0, 1.45, 0.1), PIEDRA2, bev=0.03)                  # la losa de arriba
    caja((0, 0.15, 1.22), (1.5, 0.9, 0.1), LADRILLO, bev=0.02)                   # la cama de ladrillo
    caja((0, -0.5, 0.5), (0.86, 0.1, 0.06), PIEDRA2)                             # el umbral de la boca
    for i in range(7): caja((-0.42 + i * 0.14, -0.58, 0.88 + 0.07 * math.sin(i / 6 * math.pi)), (0.13, 0.13, 0.11), PIEDRA, bev=0.015)  # el arco de piedras
    caja((0, -0.25, 0.55), (0.8, 0.06, 0.6), MORT, bev=0)                        # el fondo oscuro de la boca
    HIERROC = mat('campana', (0.16, 0.16, 0.21), 0.7, metal=0.5)
    cam_h = cil((0, 0.15, 1.72), 0.95, 0.85, HIERROC, v=4, r2=0.34); cam_h.rotation_euler = (0, 0, math.pi / 4)  # la campana
    for k in range(4): caja((-0.5 + k * 0.33, -0.48, 1.42), (0.06, 0.04, 0.06), COBRE, bev=0)  # remaches
    for fila in range(5):  # la chimenea de piedras
        z = 2.25 + fila * 0.22
        for dx in ((-0.18, 0.18) if fila % 2 else (-0.27, 0.0, 0.27)): caja((dx, 0.15 - 0.27, z), (0.36 if fila % 2 else 0.25, 0.1, 0.19), PIEDRA2 if (fila + int(dx * 10)) % 2 else PIEDRA, bev=0.025)
        caja((0, 0.15, z), (0.6, 0.52, 0.2), MORT, bev=0)
    caja((0, 0.15, 3.36), (0.72, 0.64, 0.1), PIEDRA2, bev=0.02)
    # el fuelle, a la izquierda, apoyado en el piso
    caja((1.38, -0.1, 0.3), (0.55, 0.6, 0.1), MADERA, rot=(0.0, -0.3, 0)); caja((1.38, -0.1, 0.56), (0.55, 0.6, 0.1), MADERA, rot=(0.0, 0.22, 0))
    caja((1.36, -0.1, 0.43), (0.5, 0.55, 0.2), CUERO, bev=0.07); cil((1.03, -0.1, 0.43), 0.05, 0.35, HIERRO2, rot=(0, math.pi / 2, 0))
    caja((1.68, -0.1, 0.62), (0.3, 0.08, 0.06), MADERA, rot=(0, 0.22, 0))
    # tenazas y martillo colgando del costado derecho
    caja((-1.04, -0.25, 0.9), (0.04, 0.04, 0.55), HIERRO2); caja((-1.1, -0.25, 0.9), (0.04, 0.04, 0.55), HIERRO2, rot=(0, -0.18, 0))
    caja((-1.04, 0.2, 1.05), (0.05, 0.05, 0.45), MADERA); caja((-1.04, 0.2, 1.3), (0.2, 0.1, 0.1), HIERRO)
    piezas_fuego = []
    for f in range(N):
        fm, bm, k = fuego(f); lf.energy = 30 + 25 * k
        for o in piezas_fuego: bpy.data.objects.remove(o)
        piezas_fuego = [caja((0, -0.44, 0.33), (0.66, 0.04, 0.24), bm, bev=0)]
        R2 = random.Random(f)
        for i in range(9):
            x = -0.3 + i * 0.075; h = 0.14 + 0.34 * abs(math.sin(i * 1.7 + f * 1.3)) * k
            piezas_fuego.append(caja((x, -0.5, 0.2 + h / 2), (0.06, 0.03, h), fm, bev=0))
        for i in range(7): piezas_fuego.append(bola((R2.uniform(-0.6, 0.6), R2.uniform(-0.2, 0.45), 1.3), 0.07, bm if (i + f) % 3 else fm))
        render(f'horno_{f}')
elif P == 'yunque':  # 32x24 px: yunque de hierro sobre un tocón, con un martillo apoyado
    encuadre(38, 26, (19, 23)); luces((0.9, -1.0, 0.6))
    TOCON = mat('tocon', (0.2, 0.12, 0.08), 0.85, ruido=0.4, escala=4); cil((0, 0, 0.12), 0.4, 0.24, TOCON, v=12); cil((0, 0, 0.24), 0.38, 0.02, mat('corte', (0.42, 0.3, 0.2), 0.8), v=12)
    ACERO = mat('acero', (0.36, 0.38, 0.47), 0.3, metal=0.9); caja((0, 0, 0.31), (0.62, 0.44, 0.12), ACERO, bev=0.02)                        # el pie
    caja((0, 0, 0.46), (0.32, 0.28, 0.2), ACERO)                                 # la cintura
    caja((0.08, 0, 0.64), (1.0, 0.42, 0.2), ACERO, bev=0.04)                   # la cara de arriba
    cil((-0.6, 0, 0.66), 0.16, 0.5, ACERO, rot=(0, math.pi / 2, 0), v=10, r2=0.01)  # el cuerno
    caja((0.08, -0.06, 0.75), (0.95, 0.26, 0.02), HIERRO2, bev=0)                 # el brillo de la cara
    caja((0.48, -0.25, 0.25), (0.06, 0.06, 0.5), MADERA, rot=(0, -0.4, 0)); caja((0.58, -0.25, 0.5), (0.22, 0.13, 0.11), HIERRO, rot=(0, -0.4, 0))
    render('yunque')
elif P == 'barril':  # 22x26 px: barril de temple con agua y un aro de cobre
    encuadre(22, 26, (11, 23)); luces()
    cil((0, 0, 0.42), 0.4, 0.84, MADERA, v=14, r2=0.44)
    for z in (0.15, 0.7): cil((0, 0, z), 0.43, 0.06, COBRE, v=14)
    cil((0, 0, 0.83), 0.38, 0.02, AGUA, v=14)
    render('barril')
print('listo')
