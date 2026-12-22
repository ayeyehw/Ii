# Menas nuevas: formación propia por mineral, roca fracturada (Voronoi) y piezas que saltan. Saca luz (gris) e índice (tipo, grupo, pieza).
import bpy, bmesh, sys, math, os, random
from mathutils import Vector, Quaternion, Euler
M, OUT = sys.argv[-2], sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3
sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; sc.render.use_persistent_data = True
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'
R = random.Random({'hierro': 5, 'cobre': 8, 'plata': 3, 'obsidiana': 4, 'lunar': 9, 'calamina': 6, 'sanguina': 2, 'grieta': 7}[M])
C, PIE, PXU, Z = 64, (32, 52), 16, 4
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
if M == 'hierro':  # capas de roca y óxido, como un hojaldre inclinado
    z = 0
    for i, (h, w, k, dx) in enumerate([(.42, 1.12, 1, 0), (.2, 1.0, 3, .1), (.34, .98, 1, -.08), (.2, .82, 3, .06), (.32, .74, 1, .05), (.14, .5, 3, -.02)]):
        pts = [Vector((sx * w * (1 + R.uniform(-.1, .1)) * f + dx, sy * w * .62 * f, z + zz * h + sx * .1 * (i > 0))) for zz in (0, 1) for f, sx, sy in [(1, 1, .5), (1, 1, -.5), (1, -1, .5), (1, -1, -.5), (.6, .9, 1.35), (.6, -.9, 1.35), (.65, .8, -1.45), (.65, -.8, -1.45)]]
        for p in pts: p.z = max(0, p.z)
        if k == 1: partir(hull(pts), 6, 1, i, (0, 1, 2) if i else (1, 2, 3))
        else: partir(hull(pts), 3, 3, 10 + i, (1, 2, 2))
        z += h * .96
    for x, y, zz, r in [(1.12, -.55, .13, .16), (-1.15, -.45, .12, .14), (.8, -.95, .1, .12)]: pieza(pena((x, y, zz), (r, r, r), 10, q=6), 3, 20, 3)
elif M == 'cobre':  # coral de pepitas que trepa, con pátina en las puntas
    partir(pena((0, .1, .4), (1.05, .7, .62)), 9, 1, 0, (0, 1, 2, 3)); partir(pena((.85, -.2, .2), (.42, .4, .36), 14), 3, 2, 1, (0, 1, 3))
    for b, a0, g, L, r in [((-.15, -.25, .75), 1.9, -.9, 1.0, .24), ((.2, -.3, .7), 1.2, .9, .8, .21), ((.45, -.35, .55), .7, .5, .6, .17), ((-.5, -.35, .6), 2.5, -.5, .55, .18), ((0, -.5, .5), 1.5, .3, .35, .22)]:
        cu = curva(b, a0, g, L, 4, -.12)
        for i, p in enumerate(cu): bola(p, r * (1 - i * .09) * R.uniform(.9, 1.12), 4 if i == len(cu) - 1 else 3, 10 + i % 2, 1 if i > 2 else 2)
    for x, y, r in [(-1.0, -.55, .14), (-.8, -.75, .1), (.5, -.85, .12)]: bola((x, y, r * .8), r, 3, 20, 3)
elif M == 'plata':  # aguja partida con hilos de plata que se enroscan
    partir(pena((-.55, .15, .7), (.36, .42, .85), 20, -.2), 8, 1, 0, (0, 1, 2, 3)); partir(pena((.62, .15, .45), (.34, .42, .56), 18, .28), 6, 1, 1, (0, 1, 2, 3)); partir(pena((0, -.1, .2), (.95, .55, .28), 18), 6, 2, 2, (0, 1, 3))
    # cubos pulidos encajados unos en otros, como crece la plata en las cuevas frías
    for i, (x, y, z, r, a, b, s_) in enumerate([(.03, -.15, .95, .36, .5, .35, 2), (-.3, -.35, .55, .28, -.4, .5, 2), (.36, -.38, .5, .3, .9, -.3, 1), (.02, -.55, .3, .24, .2, .6, 2), (.1, -.05, 1.42, .19, 1.0, .5, 1), (-.4, -.25, .98, .17, .3, -.5, 0), (.5, -.3, .95, .16, .7, .3, 0), (-1.0, -.5, .13, .14, .4, .1, 3), (.98, -.5, .12, .12, .8, .2, 3)]):
        q = Euler((b, .3 * b, a)).to_quaternion(); pieza(hull([q @ Vector((sx * r, sy * r, sz * r)) + Vector((x, y, max(z, r)))  for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]), 3, 10 + i, s_)
elif M == 'obsidiana':  # abanico de cuchillas de vidrio negro con brasa abajo
    partir(pena((0, .1, .18), (1.1, .65, .3), 20), 8, 1, 0, (0, 1, 3)); bola((0, -.35, .25), .3, 4, 9, 2, 1, (1.6, .8, .7))
    for i, (x, y, a, L, w, s) in enumerate([(0, .1, .04, 1.75, .27, 2), (-.36, .05, -.38, 1.45, .23, 1), (.38, .05, .36, 1.35, .24, 2), (-.62, -.1, -.8, 1.0, .19, 0), (.68, -.1, .82, .95, .19, 1), (.15, -.3, .2, .85, .17, 1), (-.22, -.32, -.22, .7, .16, 0)]): hoja((x, y, .1), (math.sin(a), -.1, math.cos(a)), L, w, 3, 10 + i, s, 5, .3, i)
elif M == 'lunar':  # un huevo de roca que se abre y acuna una luna
    for i, (x, z, r, t) in enumerate([(-.72, .55, -.25, (.36, .5, .68)), (.74, .45, .3, (.34, .5, .56)), (0, .2, 0, (.9, .55, .3))]): partir(pena((x, .1, z), t, 20, r), 6, 1 if i < 2 else 2, i, (0, 1, 2, 3))
    partir(pena((0, .5, .7), (.7, .25, .72), 16), 5, 2, 3, (1, 2, 2)); bola((0, -.12, .82), .5, 3, 10, 2, 3)
    for x, y, z, r in [(.62, -.3, 1.5, .1), (-.55, -.3, 1.62, .13), (-.05, 0, 1.75, .08)]: pieza(pena((x, y, z), (r, r, r * 1.3), 8), 3, 20 + int(r * 40), 1)
elif M == 'calamina':  # racimos de burbujas verdes que chorrean por la roca
    partir(pena((.1, .2, .6), (.92, .55, .75), 24), 10, 1, 0, (0, 1, 2, 3)); partir(pena((-.85, -.05, .22), (.4, .42, .34), 14), 3, 2, 1, (0, 1, 3))
    for i, (x, z, r) in enumerate([(.0, 1.28, .3), (.42, 1.15, .24), (-.38, 1.1, .25), (.15, .95, .27), (-.18, .82, .23), (.5, .8, .2), (.02, .58, .25), (-.38, .58, .19), (.32, .5, .18), (-.12, .32, .19), (.14, .2, .16), (-.36, .24, .13), (.72, .95, .14)]): bola((x, -.38 - (1.3 - z) * .22, z), r * 1.05, 3, 10 + i, [2, 1, 0][i % 3])
    for x, y, r in [(1.0, -.5, .16), (.8, -.68, .11), (-.95, -.6, .12)]: bola((x, y, r * .8), r, 3, 24 + int(r * 30), 3)
elif M == 'sanguina':  # espinas curvas que abrazan un corazón que late
    partir(pena((0, .1, .16), (1.0, .62, .28), 18), 8, 1, 0, (0, 1, 3)); pieza(pena((0, -.12, .8), (.4, .36, .5), 18, jit=.06, q=2), 3, 10, 2)
    bola((-.2, -.14, 1.18), .22, 3, 11, 2, 1); bola((.2, -.14, 1.18), .22, 3, 12, 2, 1)
    for i, (x, a0, g, L, r, y, s) in enumerate([(-.6, 2.2, -2.3, 2.2, .21, .1, 2), (.6, .94, 2.3, 2.0, .21, .1, 2), (-.8, 2.7, -2.2, 1.3, .16, -.15, 1), (.82, .44, 2.2, 1.2, .16, -.15, 1), (-.35, 2.8, -2.2, .8, .13, -.4, 0), (.4, .4, 2.2, .7, .13, -.4, 0)]): tubo(curva((x, y, .08), a0, g, L, 9), r, .015, 2, 1 + i, s)
    for x, y, r in [(-.15, -.72, .1), (.2, -.78, .08)]: bola((x, y, r * .7), r, 3, 20, 3, 1)
else:  # grieta: un monolito rajado; los trozos flotan en vez de caer
    partir(pena((-.48, .1, .85), (.36, .4, .95), 18, .12, q=4), 7, 1, 0, (0, 1, 2, 3)); partir(pena((.5, .1, .7), (.34, .4, .8), 18, -.14, q=4), 6, 1, 1, (0, 1, 2, 3)); partir(pena((0, .1, .14), (1.05, .55, .2), 16), 6, 2, 2, (0, 1, 3))
    pieza(hull([Vector(p) for p in [(-.2, .1, .1), (.2, .1, .1), (-.26, .1, 1.1), (.24, .1, .9), (0, .1, 1.75), (0, .25, .8)]]), 4, 9, 2)
    for i, (x, z, L, a) in enumerate([(0, .4, .75, .1), (-.08, 1.35, .55, -.3), (.2, 1.0, .45, .5), (.62, 1.55, .36, .3), (-.85, 1.75, .3, -.4), (.95, .75, .3, .6), (-1.0, .8, .26, -.2)]): hoja((x, -.35, z), (math.sin(a), 0, math.cos(a)), L, L * .24, 3, 10 + i, [2, 2, 1, 1, 0, 1, 0][i], 4, .45)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(68), 0, 0)
sc.render.resolution_x = sc.render.resolution_y = C * Z; cam.data.ortho_scale = C / PXU
a = cam.rotation_euler[0]; d = Vector((0, math.sin(a), -math.cos(a))); u = Vector((0, math.cos(a), math.sin(a))); cam.location = Vector(((C / 2 - PIE[0]) / PXU, 0, 0)) + u * ((PIE[1] - C / 2) / PXU) - d * 10
for loc, e, t in [((-3, -3.5, 5), 260, 1.6), ((3.5, -4, 1.5), 28, 4), ((2, 3, 3.5), 110, 1.5)]:
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector((0, 0, .5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .16
for p in P:  # con qué fuerza salta cada pieza
    c = p['c']; p['v'] = Vector((c.x * R.uniform(1.1, 1.9) + R.uniform(-.5, .5), -abs(R.uniform(.2, 1.3)), R.uniform(1.8, 3.8) + c.z * .5)); p['w'] = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1))).normalized(); p['wv'] = R.uniform(3, 9)
FLOTA = M == 'grieta'
def vuela(p, t):  # tiro con dos rebotes en el piso; al final se achica
    g = 3.0 if FLOTA and p['k'] == 3 else 11.0; x, v, r = p['c'].copy(), p['v'].copy(), min(.3, p['vol'] ** (1 / 3) * .4); n = int(t / .01)
    for _ in range(n):
        v.z -= g * .01; x += v * .01
        if x.z < r and v.z < 0: x.z = r; v.z *= -.38; v.x *= .6; v.y *= .6
    p['o'].location = x; p['o'].rotation_quaternion = Quaternion(p['w'], p['wv'] * min(t, .55)); s = 1 if t < .5 else max(0, 1 - (t - .5) / .35); p['o'].scale = (s, s, s); p['o'].hide_render = s <= 0.02
def quieta(p, abre=0, s=1, z=1):
    c = p['c']; e = abre if p['k'] <= 2 else 0
    p['o'].location = Vector((c.x * (1 + e), c.y * (1 + e), c.z * z)); p['o'].rotation_quaternion = Quaternion(p['w'], e * .8); p['o'].scale = (s, s, s * z); p['o'].hide_render = s <= .02
def cuadro(n):
    for modo in ('l', 'i'):
        for p in P: p['o'].data.materials[0] = LUZ[p['k']] if modo == 'l' else p['id']
        sc.cycles.samples = 20 if modo == 'l' else 1; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS' if modo == 'l' else 'BOX'; sc.cycles.filter_width = 1.2 if modo == 'l' else .01
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '8'; sc.render.filepath = f'{OUT}/{n}_{modo}.png'; bpy.ops.render.render(write_still=True)
def etapa(e, abre): 
    for p in P: (quieta(p, abre) if p['s'] >= e else setattr(p['o'], 'hide_render', True))
etapa(0, 0); cuadro('e0'); etapa(1, .05); cuadro('e1'); etapa(2, .1); cuadro('e2')
DT = .075
for sale, ab, nf in ((0, .05, 9), (1, .1, 9), (2, .1, 12)):
    for f in range(nf):
        for p in P:
            if p['s'] == sale: vuela(p, (f + .6) * DT)
            elif p['s'] > sale: quieta(p, ab)
            else: p['o'].hide_render = True
        cuadro(f'r{sale}_{f:02d}')
etapa(3, .1); cuadro('resto')
def rebote(t): t = max(0, min(1, t)); return 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2 if t else 0
for f in range(9):  # vuelve a brotar: primero la roca, después el mineral
    for p in P: q = rebote((f + 1) / 5 if p['k'] <= 2 else (f - 2 - p['c'].z) / 4.5) if p['s'] < 3 else 1; quieta(p, 0, q, max(.05, min(1, q)))
    cuadro(f'b_{f:02d}')
print('ok', M, len(P))
