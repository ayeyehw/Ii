# Los minerales que sueltan las menas: uno normal y uno raro por mineral, girando en 12 cuadros.
import bpy, bmesh, sys, math, os, random
from mathutils import Vector, Quaternion, Euler
M, RARO, OUT = sys.argv[-3], sys.argv[-2] == 'raro', sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3
sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; sc.render.use_persistent_data = True
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'
R = random.Random({'hierro': 5, 'cobre': 8, 'plata': 3, 'obsidiana': 4, 'lunar': 9, 'calamina': 6, 'sanguina': 2, 'grieta': 7}[M])
C, PIE, PXU, Z = 32, (16, 28), 16, 4
P = []  # piezas
def mat(gloss):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (.6, .6, .6, 1); b.inputs['Roughness'].default_value = .3 if gloss else .95; b.inputs['Metallic'].default_value = .35 if gloss else 0
    return m
LUZ = {k: mat(k >= 3) for k in (1, 2, 3, 4)}
def pieza(bm, kind, grp, sale=2, smooth=False):
    if len(bm.verts) < 4: return None
    c = sum((v.co for v in bm.verts), Vector()) / len(bm.verts)
    for v in bm.verts: v.co -= c
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces: f.smooth = smooth
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); vol = bm.calc_volume(); bm.free()
    o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = c; o.rotation_mode = 'QUATERNION'
    im = bpy.data.materials.new('i'); im.use_nodes = True; nt = im.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); u = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], u.inputs[0])
    e.inputs[0].default_value = (kind / 8, grp / 32, (len(P) % 60 + 1) / 64, 1); me.materials.append(LUZ[kind])
    d = {'o': o, 'c': c.copy(), 'k': kind, 'g': grp, 's': sale, 'id': im, 'vol': abs(vol)}; P.append(d); return d
def hull(pts):
    bm = bmesh.new(); [bm.verts.new(p) for p in pts]; r = bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); return bm
def pena(c, t, n=22, rot=0, jit=.16, q=2.6):  # peñasco de caras planas
    pts = []
    for i in range(n):
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996 + R.uniform(-.3, .3); r = math.sqrt(1 - z * z); v = Vector((r * math.cos(a), r * math.sin(a), z))
        k = (abs(v.x) ** q + abs(v.y) ** q + abs(v.z) ** q) ** (-1 / q) * (1 + R.uniform(-jit, jit)); v *= k
        v = Vector((v.x * t[0], v.y * t[1], v.z * t[2])); v.rotate(Euler((0, rot, 0))); v += Vector(c); v.z = max(0, v.z); pts.append(v)
    return hull(pts)
def partir(bm, n, kind, grp, sales):  # fractura Voronoi: cada semilla se queda con lo que está más cerca de ella
    vs = [v.co.copy() for v in bm.verts]; lo = [min(v[i] for v in vs) for i in range(3)]; hi = [max(v[i] for v in vs) for i in range(3)]
    sem = [Vector([R.uniform(lo[i] * .85 + hi[i] * .15, hi[i] * .85 + lo[i] * .15) for i in range(3)]) for _ in range(n)]
    sem.sort(key=lambda s: s.y * 1.0 - s.z * .7 - abs(s.x) * .3)  # las de adelante y arriba saltan primero
    for i, s in enumerate(sem):
        b = bm.copy()
        for j, t in enumerate(sem):
            if i == j or not b.verts: continue
            bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(s + t) / 2, plane_no=(t - s).normalized(), clear_outer=True)
            if len(b.verts) < 4: break
            q = [v.co.copy() for v in b.verts]; b.free(); b = hull(q)
        if len(b.verts) >= 4: pieza(b, kind, grp, sales[int(i / n * len(sales))])
    bm.free()
def bola(c, r, kind, grp, sale=2, sub=2, esc=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * esc[0], v.co.y * esc[1], v.co.z * esc[2])) + Vector(c)
    return pieza(bm, kind, grp, sale, True)
def hoja(b, d, L, w, kind, grp, sale=2, n=6, gorda=.35, tw=0):  # cristal: base, hombro y punta
    d = Vector(d).normalized(); q = Vector((0, 0, 1)).rotation_difference(d); pts = []
    for z, r in ((0, .75), (gorda, 1), (.72, .82)):
        for i in range(n): a = i * 2 * math.pi / n + tw; pts.append(Vector((r * w * math.cos(a), r * w * .8 * math.sin(a), z * L)))
    pts.append(Vector((w * .2, 0, L)))
    return pieza(hull([q @ p + Vector(b) for p in pts]), kind, grp, sale)
def tubo(pts, r0, r1, kind, grp, sale=2, n=6):
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); an = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); x = d.cross(Vector((0, 1, .01))).normalized(); y = d.cross(x); r = r0 + (r1 - r0) * i / (len(pts) - 1)
        an.append([bm.verts.new(p + (x * math.cos(a) + y * math.sin(a)) * r) for a in (j * 2 * math.pi / n for j in range(n))])
    for a, b in zip(an, an[1:]):
        for j in range(n): bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
    bm.faces.new(an[0]); bm.faces.new(an[-1]); return pieza(bm, kind, grp, sale, True)
def curva(b, a0, giro, L, n=9, y=0):  # curva plana que se enrosca
    p = Vector(b); a = a0; out = [p.copy()]
    for i in range(n): a += giro * 2 * (i + 1) / (n * (n + 1)); p = p + Vector((math.cos(a), y, math.sin(a))) * L / n; out.append(p.copy())
    return out

def caja(c, t, q=None, kind=3, grp=1, bis=.12):  # caja con los cantos comidos
    pts = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                for e in range(3): v = [sx * t[0], sy * t[1], sz * t[2]]; v[e] *= 1 - bis; pts.append((q or Quaternion()) @ Vector(v) + Vector(c))
    return pieza(hull(pts), kind, grp)
def placa(pts, y0, y1, kind, grp):  # silueta plana con grosor (cóncava incluida)
    bm = bmesh.new(); a = [bm.verts.new((x, y0, z)) for x, z in pts]; b = [bm.verts.new((x, y1, z)) for x, z in pts]; n = len(pts)
    for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.triangulate(bm, faces=[bm.faces.new(a), bm.faces.new(b)]); return pieza(bm, kind, grp)
def arco(c, r, a0, a1, n): return [(c[0] + r * math.cos(a0 + (a1 - a0) * i / n), c[1] + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
pi = math.pi
if M == 'hierro' and not RARO:  # un ladrillo de capas, chueco y pesado
    for i, (z, h_, w_, k, d_) in enumerate([(.2, .2, .56, 1, 0), (.46, .1, .58, 3, .03), (.7, .17, .5, 1, -.04), (.93, .09, .5, 3, .02), (1.1, .1, .38, 1, .06)]): caja((d_, 0, z), (w_, w_ * .8, h_), Euler((.05 * (i % 2), .06, .15 * i)).to_quaternion(), k, i, .2)
    for x, z in ((.42, .3), (-.4, .75)): pieza(pena((x, -.42, z), (.15, .12, .15), 10, q=6), 3, 9)
elif M == 'hierro':  # imán: herradura de óxido con puntas claras y clavos pegados
    for t0, t1, k, g in ((0, 1, 3, 1),): placa(arco((0, .62), .6, pi, 2 * pi, 12) + arco((0, .62), .26, 2 * pi, pi, 10), -.2, .2, k, g)
    for x in (-.43, .43): caja((x, 0, .82), (.17, .2, .2), None, 3, 1, .02); caja((x, 0, 1.12), (.19, .22, .13), None, 1, 2, .1)
    for x, z, a in ((-.3, 1.36, .5), (.2, 1.4, -.9), (.52, 1.38, .3)): caja((x, -.05, z), (.05, .05, .2), Euler((0, a, a)).to_quaternion(), 2, 5)
elif M == 'cobre' and not RARO:  # racimo de pepitas con la punta verde
    for i, (x, y, z, r, k) in enumerate([(0, 0, .42, .38, 3), (.38, .1, .3, .27, 3), (-.36, -.08, .32, .28, 3), (-.12, -.25, .75, .27, 3), (.22, .12, .8, .25, 3), (.05, -.02, 1.12, .2, 4), (.48, -.12, .62, .15, 4), (-.42, .15, .66, .14, 4), (.1, -.36, .3, .18, 3)]): bola((x, y, z), r, k, i)
elif M == 'cobre':  # resorte: el cobre creció enroscado
    n = 46; tubo([(.42 * math.cos(i / n * 7.2 * pi), .42 * math.sin(i / n * 7.2 * pi), .16 + i / n * 1.1) for i in range(n + 1)], .12, .12, 3, 1, n=7); bola((.42, 0, .16), .17, 4, 2); bola((.42 * math.cos(7.2 * pi), .42 * math.sin(7.2 * pi), 1.28), .17, 4, 3)
elif M == 'plata' and not RARO:  # tres cubos que se atravesaron
    for i, (x, y, z, r, a, b) in enumerate([(-.1, 0, .46, .4, .3, .12), (.32, -.1, .72, .27, .9, .5), (-.28, -.12, 1.0, .23, 1.2, -.3), (.36, .15, .24, .2, .1, .2)]): caja((x, y, z), (r, r, r), Euler((b, b * .5, a)).to_quaternion(), 3, i, .06)
elif M == 'plata':  # dado: salió con los puntos hechos
    q = Euler((.0, .0, .0)).to_quaternion(); caja((0, 0, .62), (.5, .5, .5), q, 3, 1, .1); e = .28
    caras = [((0, -1), [(0, 0), (-e, e), (e, -e), (-e, -e), (e, e)]), ((1, 0), [(-e, e), (0, 0), (e, -e)]), ((0, 1), [(-e, e), (e, -e)]), ((-1, 0), [(-e, -e), (-e, e), (e, -e), (e, e)])]
    for (nx, ny), ps in caras:
        for u_, v_ in ps: caja((nx * .5 - ny * u_, ny * .5 + nx * u_, .62 + v_), (.1 if ny else .03, .1 if nx else .03, .1), None, 2, 2, .3)
    caja((0, 0, 1.12), (.11, .11, .03), None, 2, 2, .3)
elif M == 'obsidiana' and not RARO:  # tres filos y la brasa que no se apaga
    bola((0, 0, .24), .3, 4, 1, 2, 1, (1.2, 1.1, .7)); hoja((0, .02, .1), (.08, 0, 1), 1.42, .27, 3, 2, 2, 5, .35); hoja((-.2, -.05, .12), (-.65, 0, 1), .95, .19, 3, 3, 2, 5, .35, 1); hoja((.22, .05, .12), (.75, .1, 1), .8, .17, 3, 4, 2, 5, .35, 2)
elif M == 'obsidiana':  # colmillo curvo engastado en brasa
    tubo(curva((-.35, 0, .3), 1.9, -2.5, 1.75, 12), .33, .02, 3, 1, n=6); bola((-.33, 0, .28), .36, 4, 2, 2, 1, (1.05, 1.05, .75))
    for a in range(5): hoja((-.33 + .3 * math.cos(a * 1.257), .3 * math.sin(a * 1.257), .2), (math.cos(a * 1.257), math.sin(a * 1.257), 1.2), .36, .09, 3, 4 + a, n=4)
elif M == 'lunar' and not RARO:  # una luna chica con su pedazo de cascarón
    bola((0, 0, .78), .52, 3, 1, 2, 3); partir(pena((0, .02, .3), (.6, .55, .3), 18), 4, 1, 2, (2,))
    for a, z, r in ((-1.9, .95, .13), (-1.1, .7, .1), (1.2, .9, .14), (2.6, .72, .1)): bola((.45 * math.cos(a), .45 * math.sin(a), z), r, 1, 4, 2, 1)
elif M == 'lunar':  # media luna con una estrella en la punta
    fu, de = arco((0, .75), .66, .8, 2 * pi - .8, 18), arco((.26, .75), .5, 1.25, 2 * pi - 1.25, 18); bm = bmesh.new()
    v = [[bm.verts.new((x, y, z)) for x, z in c] for c, y in ((fu, -.16), (de, -.16), (de, .16), (fu, .16))]
    for a, b in zip(v, v[1:] + v[:1]):
        for q_ in range(18): bm.faces.new((a[q_], a[q_ + 1], b[q_ + 1], b[q_]))
    for e_ in (0, 18): bm.faces.new([c[e_] for c in v])
    pieza(bm, 3, 1)
    placa([(.42 + (.26 if i % 2 == 0 else .11) * math.cos(i * pi / 5 + pi / 2), .82 + (.26 if i % 2 == 0 else .11) * math.sin(i * pi / 5 + pi / 2)) for i in range(10)], -.1, .1, 4, 2)
elif M == 'calamina' and not RARO:  # racimo de burbujas, blando
    for i, (x, y, z, r) in enumerate([(0, 0, .4, .36), (.36, .1, .34, .26), (-.35, .05, .36, .29), (.12, -.28, .3, .24), (-.2, -.25, .62, .23), (.24, -.05, .74, .27), (-.12, .1, .9, .25), (.1, .02, 1.16, .19), (-.42, -.15, .7, .13), (.1, .3, .5, .24)]): bola((x, y, z), r, 3, i, 2, 2)
elif M == 'calamina':  # las burbujas salieron con forma de rana
    bola((0, .05, .42), .5, 3, 1, 2, 3, (1.1, .95, .8)); bola((0, -.1, .74), .42, 3, 2, 2, 3, (1.12, .9, .75))
    for s_ in (-1, 1):
        bola((s_ * .28, -.2, 1.06), .19, 3, 3 + s_, 2, 2); bola((s_ * .29, -.37, 1.08), .1, 2, 7, 2, 1); bola((s_ * .52, .0, .24), .24, 3, 5 + s_, 2, 2, (.8, 1.2, .9)); bola((s_ * .36, -.42, .12), .13, 3, 9 + s_, 2, 1, (1.2, 1.2, .8))
    tubo([(-.24, -.42, .72), (-.12, -.5, .66), (.12, -.5, .66), (.24, -.42, .72)], .035, .035, 2, 7)
elif M == 'sanguina':  # corazón de caras; el raro viene con su corona de espinas
    cz = 0
    pts = [(0, .1), (-.34, .42), (-.56, .74), (-.54, 1.02), (-.32, 1.2), (-.1, 1.12), (0, .94), (.1, 1.12), (.32, 1.2), (.54, 1.02), (.56, .74), (.34, .42)]
    bm = bmesh.new(); an = []
    for y, k in ((-.34, .45), (-.2, .85), (0, 1), (.2, .85), (.34, .45)): an.append([bm.verts.new((x * k, y, .68 + (z - .68) * k + cz)) for x, z in pts])
    for a, b in zip(an, an[1:]):
        for i in range(12): bm.faces.new((a[i], a[(i + 1) % 12], b[(i + 1) % 12], b[i]))
    bmesh.ops.triangulate(bm, faces=[bm.faces.new(an[0]), bm.faces.new(an[-1])]); pieza(bm, 3, 1)
    if RARO:
        c = [(.46 * math.cos(i / 16 * 2 * pi), .36 * math.sin(i / 16 * 2 * pi), 1.16) for i in range(17)]; tubo(c, .085, .085, 2, 4)
        for i in range(0, 16, 2): x, y, zz = c[i]; hoja((x, y, zz), (x * .5, y * .5, 1), .42 if i % 4 == 0 else .28, .09, 2, 6, n=4)
elif not RARO:  # vidrio de grieta: un rombo partido con la luz adentro
    for sx, g in ((-1, 1), (1, 2)): pieza(hull([Vector(p) for p in [(sx * .07, 0, 1.5 + sx * .08), (sx * .07, 0, .08 + sx * .08), (sx * .5, .05, .8 + sx * .08), (sx * .07, -.4, .8 + sx * .08), (sx * .07, .4, .8 + sx * .08), (sx * .38, -.24, .95)]]), 3, g)
    pieza(hull([Vector(p) for p in [(-.09, -.3, .8), (.09, -.3, .8), (0, 0, 1.3), (0, 0, .3), (-.09, .3, .8), (.09, .3, .8)]]), 4, 3); hoja((.62, 0, 1.1), (.2, 0, 1), .3, .08, 4, 4, n=4); hoja((-.66, 0, .35), (-.2, 0, 1), .26, .08, 4, 5, n=4)
else:  # estrella rota: púas para todos lados, una de cada color
    bola((0, 0, .78), .24, 4, 1, 2, 1)
    for i in range(12):
        z = 1 - 2 * (i + .5) / 12; a = i * 2.39996; r = math.sqrt(1 - z * z); hoja((0, 0, .78), (r * math.cos(a), r * math.sin(a), z), .78 if i % 3 else .6, .13, 3 if i % 3 else 4, 2 + i, n=4, gorda=.3)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(68), 0, 0)
sc.render.resolution_x = sc.render.resolution_y = C * Z; cam.data.ortho_scale = C / PXU
a = cam.rotation_euler[0]; d = Vector((0, math.sin(a), -math.cos(a))); u = Vector((0, math.cos(a), math.sin(a))); cam.location = Vector(((C / 2 - PIE[0]) / PXU, 0, 0)) + u * ((PIE[1] - C / 2) / PXU) - d * 10
for loc, e, t in [((-3, -3.5, 5), 260, 1.6), ((3.5, -4, 1.5), 28, 4), ((2, 3, 3.5), 110, 1.5)]:
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector((0, 0, .5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .16
def cuadro(n):
    for modo in ('l', 'i'):
        for p in P: p['o'].data.materials[0] = LUZ[p['k']] if modo == 'l' else p['id']
        sc.cycles.samples = 20 if modo == 'l' else 1; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS' if modo == 'l' else 'BOX'; sc.cycles.filter_width = 1.2 if modo == 'l' else .01
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '8'; sc.render.filepath = f'{OUT}/{n}_{modo}.png'; bpy.ops.render.render(write_still=True)

eje = bpy.data.objects.new('eje', None); sc.collection.objects.link(eje)
for p in P: p['o'].parent = eje
for f in range(12): eje.rotation_euler = (0, 0, f / 12 * 2 * math.pi + (.35 if not RARO or M in ('plata',) else 0)); cuadro(f'g_{f:02d}')
print('ok')
