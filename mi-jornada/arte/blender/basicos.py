# Los primeros "Básicos" de la casa nueva, modelados en Blender a la escala de la casa HD (casilla de
# 0,64 m, personaje de 0,88 m), con el mismo método que la cama de campamento:
#   · Mesa de madera (2 x 1): cubierta a 0,40 m (a la cintura del personaje), tablas pintadas en pixel, 4 patas.
#     Es una superficie: encima caben dos cosas chicas, una por casilla.
#   · Lámpara de mesa: base de cerámica, vástago de latón y pantalla de lino con ribete; 0,36 m de alto.
#   · Tazón: más grande que uno real (0,17 m) para que se lea en pixel; con franja y cacao adentro.
# Cada pixel de las texturas mide lo mismo que un pixel del mundo HD (~3,7 cm), como en el resto de la casa.
# Ejes: X a lo largo, +Y de Blender hacia el fondo de la pieza (el glTF lo pasa a -Z de three), Z arriba.
# Uso: <python con bpy> basicos.py -- <carpeta de salida> [render.png]
import bpy, bmesh, sys, os, math

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = args[0] if args else '/tmp/basicos'
PNG = args[1] if len(args) > 1 else None
PX_M = 24 / 0.88                                  # pixeles del mundo por metro (personaje de 24 pixeles y 0,88 m)


def lin(hexa):
    n = int(hexa[1:], 16)
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (c((n >> 16) & 255), c((n >> 8) & 255), c(n & 255), 1.0)


def rgb(hexa):
    n = int(hexa[1:], 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1.0]


def material(nombre, color=None, rugosidad=0.85, imagen=None, doble=False):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    m.use_backface_culling = not doble
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = rugosidad
    if color:
        p.inputs['Base Color'].default_value = lin(color)
    if imagen:
        t = m.node_tree.nodes.new('ShaderNodeTexImage')
        t.image = imagen
        t.interpolation = 'Closest'
        m.node_tree.links.new(t.outputs['Color'], p.inputs['Base Color'])
    return m


def imagen(nombre, w, h, f):
    """Textura pixel: f(x, y) -> '#rrggbb' con y = 0 arriba (como se ve la imagen); Blender guarda de abajo hacia arriba."""
    img = bpy.data.images.new(nombre, w, h)
    px = []
    for yb in range(h):
        for x in range(w):
            px += rgb(f(x, h - 1 - yb))
    img.pixels = px
    img.pack()
    return img


def suavizar(o, angulo=50):
    for f in o.data.polygons:
        f.use_smooth = True
    try:
        o.data.set_sharp_from_angle(angle=math.radians(angulo))
    except Exception:
        pass


def caja(nombre, tam, centro, mat, bisel=0.0, segmentos=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centro)
    o = bpy.context.object
    o.name = nombre
    o.scale = tam
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if bisel:
        b = o.modifiers.new('bisel', 'BEVEL')
        b.width = bisel
        b.segments = segmentos
        b.limit_method = 'ANGLE'
    suavizar(o)
    return o


def torno(nombre, perfil, mat, lados=24, centro=(0, 0, 0), tapas=True):
    """Sólido de revolución alrededor de Z: perfil = [(radio, z), ...] de abajo hacia arriba."""
    me = bpy.data.meshes.new(nombre)
    bm = bmesh.new()
    anillos = []
    for r, z in perfil:
        anillo = []
        for k in range(lados):
            a = k / lados * math.tau
            anillo.append(bm.verts.new((centro[0] + r * math.cos(a), centro[1] + r * math.sin(a), centro[2] + z)))
        anillos.append(anillo)
    for a, b in zip(anillos, anillos[1:]):
        for k in range(lados):
            bm.faces.new((a[k], a[(k + 1) % lados], b[(k + 1) % lados], b[k]))
    if tapas:
        if perfil[0][0] > 1e-4:
            bm.faces.new(list(reversed(anillos[0])))
        if perfil[-1][0] > 1e-4:
            bm.faces.new(anillos[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nombre, me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(mat)
    suavizar(o, 40)
    return o


def uv_arriba(o, x0, x1, y0, y1):
    """UV planas desde arriba que cubren justo la textura (para la cubierta de la mesa)."""
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    mw = o.matrix_world
    for f in bm.faces:
        for l in f.loops:
            p = mw @ l.vert.co
            l[uv].uv = ((p.x - x0) / (x1 - x0), (p.y - y0) / (y1 - y0))
    bm.to_mesh(me)
    bm.free()


def escena_nueva():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def exportar(nombre):
    os.makedirs(OUT, exist_ok=True)
    ruta = os.path.join(OUT, nombre + '.glb')
    bpy.ops.export_scene.gltf(filepath=ruta, export_format='GLB', export_apply=True, export_yup=True)
    # medidas para la regla de los muebles
    mn, mx = [9] * 3, [-9] * 3
    dg = bpy.context.evaluated_depsgraph_get()
    for o in bpy.context.scene.objects:
        if o.type != 'MESH':
            continue
        ev = o.evaluated_get(dg)
        for v in ev.data.vertices:
            p = o.matrix_world @ v.co
            for k in range(3):
                mn[k] = min(mn[k], p[k]); mx[k] = max(mx[k], p[k])
    print('%-14s %6d bytes | ancho %.3f fondo %.3f alto %.3f m (%.1f x %.1f x %.1f pixeles)' % (
        nombre, os.path.getsize(ruta), mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2],
        (mx[0] - mn[0]) * PX_M, (mx[1] - mn[1]) * PX_M, (mx[2] - mn[2]) * PX_M))


# ───────────────────────────── Mesa de madera (2 x 1) ─────────────────────────────
def mesa():
    escena_nueva()
    ALTO, LARGO, FONDO, GROSOR = 0.40, 1.18, 0.56, 0.05
    # tablas a lo largo: 3 tablas en 16 pixeles de fondo, con junta oscura, vetas cortas y un par de nudos
    claras, junta, veta_c, veta_o, nudo = ['#e3b27c', '#d9a46d', '#e8bb88'], '#a96f40', '#efc795', '#c98f5a', '#9c6436'
    def tabla(x, y):
        if y in (5, 10):
            return junta
        fila = 0 if y < 5 else 1 if y < 10 else 2
        if (fila, x, y) in ((0, 7, 2), (2, 23, 13)):
            return nudo
        # vetas: trazos de 3 a 5 pixeles a lo largo de la tabla, uno por fila y otro corto cada tanto
        s0, largo = (y * 11 + fila * 7) % 32, 3 + (y * 5) % 3
        if (x - s0) % 32 < largo and y % 2 == 0:
            return veta_o if (y // 2) % 2 else veta_c
        if (x - (s0 + 13 + y * 3)) % 32 < 2 and y % 3 == 1:
            return veta_c
        return claras[fila]
    TABLA = imagen('mesa_tabla', 32, 16, tabla)
    m_tabla = material('mesa_tabla', rugosidad=0.7, imagen=TABLA)
    m_patas = material('mesa_patas', '#b5794a', 0.75)
    m_borde = material('mesa_borde', '#c88a55', 0.75)
    cub = caja('cubierta', (LARGO, FONDO, GROSOR), (0, 0, ALTO - GROSOR / 2), m_tabla, bisel=0.016, segmentos=3)
    uv_arriba(cub, -LARGO / 2, LARGO / 2, -FONDO / 2, FONDO / 2)
    # faldón bajo la cubierta y patas un poco más finas abajo
    caja('falda_l', (LARGO - 0.16, 0.03, 0.06), (0, FONDO / 2 - 0.07, ALTO - GROSOR - 0.03), m_borde, bisel=0.008)
    caja('falda_c', (LARGO - 0.16, 0.03, 0.06), (0, -FONDO / 2 + 0.07, ALTO - GROSOR - 0.03), m_borde, bisel=0.008)
    for sx in (-1, 1):
        for sy in (-1, 1):
            torno(f'pata_{sx}_{sy}', [(0.026, 0), (0.03, 0.02), (0.034, ALTO - GROSOR - 0.01), (0.036, ALTO - GROSOR)], m_patas,
                  lados=10, centro=(sx * (LARGO / 2 - 0.08), sy * (FONDO / 2 - 0.08), 0))
    exportar('mesa')


# ───────────────────────────── Lámpara de mesa ─────────────────────────────
def lampara_mesa():
    escena_nueva()
    m_base = material('lampara_base', '#c8714b', 0.55)
    m_franja = material('lampara_franja', '#f3dfc0', 0.6)
    m_laton = material('laton', '#d8a94a', 0.35)
    m_tela = material('lampara_tela', '#f4e6c8', 0.95, doble=True)
    m_ribete = material('lampara_ribete', '#e48f78', 0.7)
    # base: jarrón redondo de cerámica, con una franja crema al medio
    torno('base', [(0.0, 0.0), (0.07, 0.0), (0.085, 0.02), (0.095, 0.06), (0.088, 0.10), (0.06, 0.135), (0.034, 0.15), (0.03, 0.158), (0.0, 0.158)], m_base, lados=28)
    torno('franja', [(0.0965, 0.052), (0.0965, 0.074)], m_franja, lados=28, tapas=False)
    # vástago y portalámpara
    torno('vastago', [(0.011, 0.155), (0.011, 0.215)], m_laton, lados=10)
    torno('casquillo', [(0.0, 0.21), (0.022, 0.21), (0.022, 0.235), (0.0, 0.235)], m_laton, lados=12)
    # pantalla: cono truncado abierto, de lino, con ribete abajo y arriba
    Z0, Z1, R0, R1 = 0.195, 0.345, 0.135, 0.085
    torno('pantalla', [(R0, Z0), (R1, Z1)], m_tela, lados=32, tapas=False)
    for nombre, r, z in (('ribete_abajo', R0 + 0.002, Z0), ('ribete_arriba', R1 + 0.002, Z1)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.008, major_segments=32, minor_segments=6, location=(0, 0, z))
        o = bpy.context.object; o.name = nombre; o.data.materials.append(m_ribete); suavizar(o, 60)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.014, segments=10, ring_count=6, location=(0, 0, Z1 + 0.02))
    o = bpy.context.object; o.name = 'perilla'; o.data.materials.append(m_laton); suavizar(o, 60)
    exportar('lampara_mesa')


# ───────────────────────────── Tazón ─────────────────────────────
def tazon():
    escena_nueva()
    m_cuerpo = material('tazon_cuerpo', '#f6eedd', 0.45)
    m_franja = material('tazon_franja', '#6fc0a8', 0.5)
    m_cacao = material('tazon_cacao', '#7b4a31', 0.35)
    m_dentro = material('tazon_dentro', '#e6dcc6', 0.5)
    R, H, E = 0.07, 0.17, 0.012                    # radio, alto y grosor de la pared
    # cuerpo hueco: por fuera, el borde redondeado y por dentro
    torno('cuerpo', [(0.0, 0.0), (R - 0.012, 0.0), (R, 0.012), (R, H - 0.006), (R - 0.004, H), (R - E + 0.002, H), (R - E, H - 0.01),
                     (R - E, 0.03), (0.0, 0.03)], m_cuerpo, lados=28, tapas=False)
    torno('franja', [(R + 0.0015, 0.07), (R + 0.0015, 0.11)], m_franja, lados=28, tapas=False)
    torno('dentro', [(R - E - 0.0005, 0.03), (R - E - 0.0005, H - 0.03)], m_dentro, lados=28, tapas=False)
    torno('cacao', [(0.0, H - 0.03), (R - E - 0.0005, H - 0.03)], m_cacao, lados=28, tapas=False)
    # asa: medio toro parado, al costado (+X)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.042, minor_radius=0.013, major_segments=20, minor_segments=8,
                                     location=(R + 0.006, 0, H * 0.52), rotation=(math.pi / 2, 0, 0))
    asa = bpy.context.object; asa.name = 'asa'; asa.data.materials.append(m_cuerpo)
    bm = bmesh.new(); bm.from_mesh(asa.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if (asa.matrix_world @ v.co).x < R - 0.004], context='VERTS')
    bm.to_mesh(asa.data); bm.free(); suavizar(asa, 60)
    exportar('tazon')


mesa()
lampara_mesa()
tazon()

# ── vista previa (opcional): los tres juntos, el tazón y la lámpara sobre la mesa, con un monito de 0,88 m al lado ──
if PNG:
    escena_nueva()
    for n, pos in (('mesa', (0, 0, 0)), ('lampara_mesa', (-0.3, 0.02, 0.40)), ('tazon', (0.28, -0.04, 0.40))):
        bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, n + '.glb'))
        for o in bpy.context.selected_objects:
            if o.parent is None:
                o.location = (o.location[0] + pos[0], o.location[1] + pos[1], o.location[2] + pos[2])
    m_pj = material('monito', '#8fa6d9', 0.8)
    caja('monito_cuerpo', (0.36, 0.24, 0.42), (1.0, 0, 0.21), m_pj, bisel=0.08)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.25, location=(1.0, 0, 0.63)); bpy.context.object.data.materials.append(m_pj)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = 800, 520
    w = bpy.data.worlds.new('mundo'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = lin('#e9dccb')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0)); bpy.context.object.data.materials.append(material('piso', '#b98a5e', 0.9))
    bpy.ops.object.light_add(type='SUN', rotation=(0.75, 0.15, 0.6)); bpy.context.object.data.energy = 3.0
    bpy.ops.object.camera_add(location=(0.35, -2.9, 2.4), rotation=(0.873, 0, 0))
    sc.camera = bpy.context.object; sc.camera.data.lens = 45
    sc.render.filepath = PNG
    bpy.ops.render.render(write_still=True)
    print('png', PNG)
