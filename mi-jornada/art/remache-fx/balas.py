# Balas de las armas de Remache hechas en Blender: orbe de la pistola, perdigón de la escopeta, rayo del fusil y
# fogonazo. Se renderizan en gris (niveles de brillo, mirando a la derecha) y colores.py les pone el color de cada arma.
# Uso: python3 art/remache-fx/balas.py <efecto> <carpeta de salida>   (efecto: pistola, escopeta, fusil, fogonazo)
import bpy, math, sys, os, random
EF, OUT = sys.argv[-2], sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
TAM = {'pistola': (24, 16, 4), 'escopeta': (16, 12, 4), 'fusil': (48, 16, 4), 'fogonazo': (24, 24, 3)}
W, H, N = TAM[EF]; U = 16  # 16 px por unidad
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
sc.render.film_transparent = True; sc.render.filter_size = 0.01
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = W / U; cam.location = (0, -5, 0); cam.rotation_euler = (math.pi / 2, 0, 0)

def mat(v):
    m = bpy.data.materials.new(f'g{v}'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (v, v, v, 1); e.inputs[1].default_value = 1
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
M = {k: mat(v) for k, v in {'brillo': 1.0, 'claro': 0.72, 'medio': 0.45, 'oscuro': 0.22}.items()}
ORDEN = {'oscuro': 0.0, 'medio': -0.1, 'claro': -0.2, 'brillo': -0.3}  # lo brillante queda adelante (más cerca de la cámara)
k = [0]
def malla(verts, caras, m, cuadro):
    k[0] += 1; me = bpy.data.meshes.new(f'm{k[0]}'); me.from_pydata([(x, ORDEN[m], z) for x, z in verts], [], caras); me.update()
    ob = bpy.data.objects.new(f'o{k[0]}', me); sc.collection.objects.link(ob); ob.data.materials.append(M[m])
    for f in range(N): ob.hide_render = f != cuadro; ob.keyframe_insert('hide_render', frame=f + 1)
def disco(cx, cz, rx, rz, m, f, n=16):
    malla([(cx, cz)] + [(cx + rx * math.cos(i * 2 * math.pi / n), cz + rz * math.sin(i * 2 * math.pi / n)) for i in range(n)], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], m, f)
def cola(x0, x1, ancho, m, f, cz=0):  # lágrima: ancha en x0 (la cabeza) y en punta en x1 (atrás)
    n = 10; vs = []
    for i in range(n + 1):
        u = i / n; x = x0 + (x1 - x0) * u; g = ancho * (1 - u) ** 1.3
        vs += [(x, cz - g), (x, cz + g)]
    malla(vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], m, f)
def estrella(cx, cz, s, puntas, m, f, giro=0, fino=0.3):
    vs = [(cx, cz)] + [(cx + s * (1 if i % 2 == 0 else fino) * math.cos(giro + i * math.pi / puntas), cz + s * (1 if i % 2 == 0 else fino) * math.sin(giro + i * math.pi / puntas)) for i in range(2 * puntas)]
    malla(vs, [(0, 1 + i, 1 + (i + 1) % (2 * puntas)) for i in range(2 * puntas)], m, f)
def cuadrito(cx, cz, s, m, f): malla([(cx - s, cz - s), (cx + s, cz - s), (cx + s, cz + s), (cx - s, cz + s)], [(0, 1, 2, 3)], m, f)

random.seed(3)
if EF == 'pistola':  # orbe de latón: núcleo, anillo, cola de cometa que ondea y chispitas que quedan atrás
    for f in range(N):
        late = 1 + 0.08 * math.sin(f * math.pi / 2); hx = 0.3
        cola(hx, -0.72 - 0.06 * (f % 2), 0.22, 'medio', f); cola(hx, -0.45, 0.13, 'claro', f)
        disco(hx, 0, 0.27 * late, 0.27 * late, 'oscuro', f); disco(hx, 0, 0.21 * late, 0.21 * late, 'medio', f)
        disco(hx, 0, 0.15, 0.15, 'claro', f); disco(hx + 0.03, 0.03, 0.08, 0.08, 'brillo', f)
        estrella(hx, 0, 0.3, 4, 'brillo', f, giro=f * math.pi / 8, fino=0.15)
        for i in range(3): cuadrito(-0.3 - 0.18 * i - 0.05 * ((f + i) % 2), 0.12 * math.sin(f * 1.7 + i * 2.1), 0.035, 'claro' if i else 'brillo', f)
elif EF == 'escopeta':  # perdigón de sanguina: chico, rápido, con raya corta
    for f in range(N):
        hx = 0.18
        cola(hx, -0.42 - 0.05 * (f % 2), 0.13, 'medio', f); cola(hx, -0.2, 0.07, 'claro', f)
        disco(hx, 0, 0.17, 0.15, 'oscuro', f); disco(hx, 0, 0.12, 0.1, 'medio', f); disco(hx + 0.02, 0.02, 0.06, 0.05, 'brillo', f)
        if f % 2 == 0: estrella(hx, 0, 0.2, 4, 'claro', f, giro=math.pi / 4, fino=0.18)
elif EF == 'fusil':  # rayo de la grieta: un relámpago que se dobla distinto en cada cuadro, con canto y punta brillante
    for f in range(N):
        random.seed(10 + f); pts = []; n = 9
        for i in range(n + 1):
            x = 1.25 - 2.45 * i / n; z = 0 if i in (0, n) else (random.random() - 0.5) * 0.28 * (1 - i / n * 0.3); pts.append((x, z))
        for m, g in (('oscuro', 0.17), ('medio', 0.11), ('claro', 0.06), ('brillo', 0.025)):
            vs = []
            for i, (x, z) in enumerate(pts):
                gg = g * (1 - 0.65 * i / n); vs += [(x, z - gg), (x, z + gg)]
            malla(vs, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], m, f)
        disco(1.22, 0, 0.24, 0.22, 'oscuro', f); disco(1.22, 0, 0.17, 0.15, 'claro', f); disco(1.24, 0, 0.09, 0.08, 'brillo', f)
        estrella(1.22, 0, 0.36, 4, 'brillo', f, giro=f * math.pi / 6, fino=0.12)
        for i in range(2): cuadrito(1.25 - 2.4 * random.random(), (random.random() - 0.5) * 0.5, 0.035, 'medio', f)
elif EF == 'fogonazo':  # destello en la boca: púas que se abren hacia adelante y se apagan
    def pua(cx, ang, largo, ancho, m, f):
        ux, uz = math.cos(ang), math.sin(ang); vx, vz = -uz, ux
        malla([(cx + vx * ancho, vx * 0 + vz * ancho), (cx + ux * largo, uz * largo), (cx - vx * ancho, -vz * ancho)], [(0, 1, 2)], m, f)
    for f, (s, m1, m2) in enumerate([(0.7, 'brillo', 'claro'), (0.58, 'claro', 'medio'), (0.34, 'medio', 'oscuro')]):
        cx = -0.45
        for ang, l in ((0, 1), (0.5, 0.62), (-0.5, 0.62), (1.25, 0.34), (-1.25, 0.34)):
            pua(cx, ang, s * l + 0.12, 0.14 * (1 - f * 0.25), m2, f); pua(cx, ang, (s * l + 0.12) * 0.7, 0.08 * (1 - f * 0.25), m1, f)
        disco(cx + 0.06, 0, 0.2 * (1 - f * 0.3), 0.2 * (1 - f * 0.3), m2, f); disco(cx + 0.06, 0, 0.12 * (1 - f * 0.3), 0.12 * (1 - f * 0.3), m1, f)
        if f:
            for i in range(3): a = (i - 1) * 0.6; cuadrito(cx + math.cos(a) * (0.5 + 0.2 * f), math.sin(a) * (0.5 + 0.2 * f), 0.04, 'medio', f)
for f in range(N):
    sc.frame_set(f + 1); sc.render.filepath = os.path.join(OUT, f'{EF}{f}.png'); bpy.ops.render.render(write_still=True)
print('ok', EF, N)
