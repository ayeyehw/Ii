# La cama de campamento, el único regalo de la casa nueva. Modelada en Blender a escala real de la
# casa HD (casilla de 0,64 m, personaje de 0,88 m): colchoneta de piso, saco de dormir acolchado con la punta doblada
# (se ve el forro a cuadros) y una almohada. Huella de 1 x 2 casillas. Cabecera hacia +Y de Blender (el fondo de la
# pieza), pies hacia -Y (la cámara); el glTF pasa +Y de Blender a -Z de three.
# Uso: <python con bpy> cama_campamento.py -- <salida.glb> [render.png]
import bpy, bmesh, sys, os

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GLB = args[0] if args else '/tmp/cama_campamento.glb'
PNG = args[1] if len(args) > 1 else None

bpy.ops.wm.read_factory_settings(use_empty=True)


def lin(hexa):
    """#rrggbb en sRGB → color lineal (lo que espera el Principled y lo que exporta el glTF)."""
    n = int(hexa[1:], 16)
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (c((n >> 16) & 255), c((n >> 8) & 255), c(n & 255), 1.0)


def material(nombre, color=None, rugosidad=0.85, imagen=None):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = rugosidad
    if color:
        p.inputs['Base Color'].default_value = lin(color)
    if imagen:
        t = m.node_tree.nodes.new('ShaderNodeTexImage')
        t.image = imagen
        t.interpolation = 'Closest'          # pixel nítido: el glTF lo exporta con filtro NEAREST
        m.node_tree.links.new(t.outputs['Color'], p.inputs['Base Color'])
    return m


def cuadrille(n=16, banda=8, crema='#f6ead4', medio='#e49a8a', rojo='#c4473d'):
    """Forro a cuadros (vichy): bandas de `banda` texeles cada `n`. Un texel = 1 cm (el cuadro mide 8 cm, ~2 pixeles
    del mundo HD, para que no se pierda al pixelar)."""
    img = bpy.data.images.new('forro', n, n)
    px = []
    for y in range(n):
        for x in range(n):
            a, b = (y % n) < banda, (x % n) < banda
            hexa = rojo if a and b else medio if a or b else crema
            v = int(hexa[1:], 16)
            px += [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255, 1.0]
    img.pixels = px
    img.pack()
    return img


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
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def rodillo(nombre, radio, largo, centro, mat):
    """Cilindro acostado a lo ancho (eje X): el borde doblado del saco."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=radio, depth=largo, location=centro, rotation=(0, 1.5707963, 0))
    o = bpy.context.object
    o.name = nombre
    o.data.materials.append(mat)
    b = o.modifiers.new('bisel', 'BEVEL')
    b.width = radio * 0.45
    b.segments = 3
    b.limit_method = 'ANGLE'
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def uv_caja(o, periodo):
    """UV en metros proyectadas por cara (caja): el cuadrillé no se estira y sigue parejo entre piezas."""
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    mw = o.matrix_world
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda k: abs(n[k]))
        for l in f.loops:
            p = mw @ l.vert.co
            u, v = ((p.y, p.z) if ax == 0 else (p.x, p.z) if ax == 1 else (p.x, p.y))
            l[uv].uv = (u / periodo, v / periodo)
    bm.to_mesh(me)
    bm.free()


# ── materiales ──
FORRO = cuadrille()
M = {
    'colchoneta': material('colchoneta', '#3e7a6c', 0.8),
    'saco_a': material('saco_a', '#ea8a45', 0.9),
    'saco_b': material('saco_b', '#d06a2b', 0.9),
    'costura': material('costura', '#9c4a24', 0.95),
    'forro': material('forro', rugosidad=0.95, imagen=FORRO),
    'almohada': material('almohada', '#ead9bd', 0.95),
}

# ── medidas (metros). La huella de 1 x 2 casillas deja 0,60 x 1,24 m libres (2 cm de aire por lado). ──
ALTO_MAT = 0.035
caja('colchoneta', (0.60, 1.22, ALTO_MAT), (0, 0, ALTO_MAT / 2), M['colchoneta'], bisel=0.012)

Z0 = ALTO_MAT                                  # el saco va sobre la colchoneta
ALTO_BASE = 0.045                              # la capa de abajo del saco
caja('saco_base', (0.56, 1.10, ALTO_BASE), (0, -0.02, Z0 + ALTO_BASE / 2), M['saco_a'], bisel=0.02)
ZB = Z0 + ALTO_BASE                            # arriba de la capa de abajo

# en la cabecera la tapa está doblada: se ve el forro de la capa de abajo, y ahí va la almohada
forro_base = caja('forro_base', (0.50, 0.30, 0.008), (0, 0.36, ZB + 0.004), M['forro'])

# la tapa acolchada: 4 franjas infladas desde los pies hasta el doblez (Y = 0,20)
Y_PIES, Y_DOBLEZ, ALTO_TAPA = -0.57, 0.20, 0.055
paso = (Y_DOBLEZ - Y_PIES) / 4
for k in range(4):
    yc = Y_PIES + paso * (k + 0.5)
    caja(f'franja_{k}', (0.56, paso + 0.012, ALTO_TAPA), (0, yc, ZB + ALTO_TAPA / 2), M['saco_a' if k % 2 == 0 else 'saco_b'],
         bisel=0.024, segmentos=4)
ZT = ZB + ALTO_TAPA                            # arriba de la tapa
# costuras: una franja oscura en el fondo de cada valle entre franjas (3 cm, ~1 pixel del mundo)
for k in range(1, 4):
    caja(f'costura_{k}', (0.54, 0.03, 0.03), (0, Y_PIES + paso * k, ZB + ALTO_TAPA - 0.022), M['costura'])

# el doblez: un rodillo naranjo y la punta doblada encima, con el forro hacia arriba
rodillo('doblez', 0.04, 0.56, (0, Y_DOBLEZ, ZB + 0.04), M['saco_a'])
punta = caja('punta', (0.56, 0.24, 0.025), (0, Y_DOBLEZ - 0.12, ZT + 0.0125), M['forro'], bisel=0.01)

# la almohada, inflada, sobre el forro de la cabecera
caja('almohada', (0.38, 0.20, 0.085), (0, 0.40, ZB + 0.008 + 0.0425), M['almohada'], bisel=0.036, segmentos=4)

for o in (forro_base, punta):
    uv_caja(o, 0.16)

# ── exportar ──
os.makedirs(os.path.dirname(os.path.abspath(GLB)), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=GLB, export_format='GLB', export_apply=True, export_yup=True)
print('glb', GLB, os.path.getsize(GLB), 'bytes')

# medidas para la regla de los muebles
import mathutils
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
print('caja (m): ancho %.3f largo %.3f alto %.3f | tapa %.3f | punta %.3f' % (mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2], ZT, ZT + 0.025))

# ── vista previa en Blender (opcional): luz suave y cámara a 40°, como la casa ──
if PNG:
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 48
    sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = 640, 480
    sc.render.film_transparent = False
    w = bpy.data.worlds.new('mundo'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = lin('#e9dccb')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9
    bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0, 0))
    piso = bpy.context.object; piso.data.materials.append(material('piso', '#b98a5e', 0.9))
    bpy.ops.object.light_add(type='SUN', rotation=(0.75, 0.15, 0.6)); bpy.context.object.data.energy = 3.0
    bpy.ops.object.camera_add(location=(0.0, -2.3, 1.95), rotation=(0.873, 0, 0))
    sc.camera = bpy.context.object; sc.camera.data.lens = 50
    sc.render.filepath = PNG
    bpy.ops.render.render(write_still=True)
    print('png', PNG)
