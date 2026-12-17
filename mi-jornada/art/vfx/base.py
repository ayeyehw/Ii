# Base comun del pack de efectos: escena Cycles en gris (nivel de brillo = tono) y ayudas para formas y particulas.
import bpy, math, os, random
U = 16  # pixeles por unidad
def escena(w, h, n, origen):
    global W, H, N, sc
    W, H, N = w, h, n
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    sc.render.film_transparent = True; sc.render.filter_size = 0.01
    sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'Standard'; sc.frame_start, sc.frame_end = 1, N
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(W, H) / U; cam.rotation_euler = (math.pi / 2, 0, 0)
    cam.location = ((W / 2 - origen[0]) / U, -5, -(H / 2 - origen[1]) / U)
    CAPAS.clear(); MATS.clear()
def render(out, origen):
    os.makedirs(out, exist_ok=True)
    for n, c in CAPAS.items():
        for m, c2 in CAPAS.items(): c2.hide_render = m != n
        for f in range(N):
            sc.frame_set(f + 1); sc.render.filepath = f'{out}/{n}_{f:02d}.png'; bpy.ops.render.render(write_still=True)
    open(f'{out}/info.txt', 'w').write(f'{N} {W} {H} {origen[0]} {origen[1]} {" ".join(CAPAS)}\n')
NIV = {'brillo': 1.0, 'claro': 0.72, 'medio': 0.45, 'oscuro': 0.22}
CAPAS = {}  # capa -> colección (se renderiza cada capa por separado)
MATS = {}
def mat(v):
    if v in MATS: return MATS[v]
    m = bpy.data.materials.new(f'g{v}'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (v, v, v, 1); e.inputs[1].default_value = 1
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); MATS[v] = m; return m
def capa(n):
    if n not in CAPAS: c = bpy.data.collections.new(n); sc.collection.children.link(c); CAPAS[n] = c
    return CAPAS[n]
def malla(nombre, verts, caras, tono, cap):
    me = bpy.data.meshes.new(nombre); me.from_pydata([(x, 0, z) for x, z in verts], [], caras); me.update()
    ob = bpy.data.objects.new(nombre, me); capa(cap).objects.link(ob); ob.data.materials.append(mat(NIV[tono])); return ob
def vis(ob, cuadros):
    for f in range(N): ob.hide_render = f not in cuadros; ob.keyframe_insert('hide_render', frame=f + 1)
def poli(cx, cz, r, n, rot=0.0, sx=1.0, sz=1.0):
    return [(cx + r * sx * math.cos(rot + i * 2 * math.pi / n), cz + r * sz * math.sin(rot + i * 2 * math.pi / n)) for i in range(n)]
def forma(nombre, pts, tono, cap, cuadros=None):
    ob = malla(nombre, pts, [tuple(range(len(pts)))], tono, cap)
    if cuadros is not None: vis(ob, cuadros)
    return ob
def anillo(nombre, r, g, tono, cap, cuadros, sz=1.0, n=28, a0=0.0, a1=2 * math.pi):
    vs, cs = [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        vs += [((r - g) * math.cos(a), (r - g) * sz * math.sin(a)), ((r + g) * math.cos(a), (r + g) * sz * math.sin(a))]
        if i: cs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    ob = malla(nombre, vs, cs, tono, cap); vis(ob, cuadros); return ob
def estrella(nombre, s, tono, cap, cuadros, puntas=4, fino=0.28, cx=0.0, cz=0.0, rot=0.0):
    vs = [(cx, cz)] + [(cx + s * (1 if k % 2 == 0 else fino) * math.cos(rot + k * math.pi / puntas), cz + s * (1 if k % 2 == 0 else fino) * math.sin(rot + k * math.pi / puntas)) for k in range(2 * puntas)]
    ob = malla(nombre, vs, [(0, 1 + k, 1 + (k + 1) % (2 * puntas)) for k in range(2 * puntas)], tono, cap); vis(ob, cuadros); return ob
def tajo(nombre, a0, a1, r, grosor, tono, cap, cuadros):
    vs, cs, n = [], [], 14
    for i in range(n + 1):
        u = i / n; a = a0 + (a1 - a0) * u; g = grosor * math.sin(math.pi * u) + 0.01
        vs += [((r - g) * math.cos(a), (r - g) * math.sin(a)), ((r + g) * math.cos(a), (r + g) * math.sin(a))]
        if i: cs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    ob = malla(nombre, vs, cs, tono, cap); vis(ob, cuadros); return ob
def mover(ob, pos, rot=None, esc=None):  # pos(f) -> (x, z) o None para esconder
    for f in range(N):
        p = pos(f); ob.hide_render = p is None; ob.keyframe_insert('hide_render', frame=f + 1)
        if p is None: continue
        ob.location = (p[0], 0, p[1]); ob.keyframe_insert('location', frame=f + 1)
        if rot: ob.rotation_euler = (0, rot(f), 0); ob.keyframe_insert('rotation_euler', frame=f + 1)
        if esc: s = esc(f); ob.scale = (s, s, s); ob.keyframe_insert('scale', frame=f + 1)
def tiro(v, a, g, t0=1, vida=99, suelo=None, rebote=0.35):  # trayectoria balística en cuadros
    vx, vz = v * math.cos(a), v * math.sin(a)
    def p(f):
        t = f - t0
        if t < 0 or t > vida: return None
        x, z = vx * t, vz * t - 0.5 * g * t * t
        if suelo is not None and z < suelo:  # un rebote
            tc = (vz + math.sqrt(vz * vz + 2 * g * -suelo)) / g if vz * vz + 2 * g * -suelo > 0 else t
            v2 = (g * tc - vz) * rebote; t2 = t - tc; x = vx * tc + vx * 0.5 * t2; z = suelo + v2 * t2 - 0.5 * g * t2 * t2
            z = max(z, suelo)
        return (x, z)
    return p
def dirde(p):  # giro que sigue la dirección del vuelo
    def r(f):
        q0, q1 = p(f - 0.3), p(f + 0.3)
        return -math.atan2(q1[1] - q0[1], q1[0] - q0[0]) if q0 and q1 else 0.0
    return r

