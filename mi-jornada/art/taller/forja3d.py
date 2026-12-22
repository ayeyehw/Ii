# El taller de Bruni para fabricar (Blender): horno, yunque, barril y Bruni con sus poses. Saca luz e índice de cada cuadro.
# Uso: forja3d.py <carpeta> <cuadro,cuadro…|todos>
import bpy, bmesh, sys, math, os, random, json
from mathutils import Vector, Quaternion, Euler
OUT, CUALES = sys.argv[-2], sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); pi = math.pi
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 2
sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; sc.view_settings.view_transform = 'Raw'; sc.render.film_transparent = True
W, H, PXU, Z = 256, 160, 32, 3
PIEDRA, LADRILLO, MADERA, HIERRO, GORRA, PIEL, BLANCO, CUERO, PISO, FUEGO, AGUA, NEGRO, LATON, HUECO, ACERO, VENTANA = range(1, 17)
R = random.Random(4); LUZ = {}; IDX = {}
def mluz(k):
    if k not in LUZ:
        m = LUZ[k] = bpy.data.materials.new(f'l{k}'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; v = {PIEL: .8, BLANCO: .85, NEGRO: .1, HUECO: .05}.get(k, .55)
        b.inputs['Base Color'].default_value = (v, v, v, 1); b.inputs['Roughness'].default_value = .35 if k in (HIERRO, ACERO, LATON, AGUA) else .9; b.inputs['Metallic'].default_value = .3 if k in (HIERRO, ACERO, LATON) else 0
    return LUZ[k]
def midx(k, g):
    if (k, g) not in IDX:
        m = IDX[(k, g)] = bpy.data.materials.new('i'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); u = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], u.inputs[0])
        e.inputs[0].default_value = (k / 32, (g % 60 + 1) / 64, (g // 60) / 32, 1)
    return IDX[(k, g)]
TODO = []; DIN = []; dinamico = False; ng = [0]
def pieza(bm, k, g=None, smooth=False):
    if g is None: ng[0] += 1; g = ng[0]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces: f.smooth = smooth
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.materials.append(mluz(k)); (DIN if dinamico else TODO).append((o, k, g)); return o
def hull(pts):
    bm = bmesh.new(); [bm.verts.new(p) for p in pts]; bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); return bm
def caja(c, t, k, rot=(0, 0, 0), g=None, bis=.1, jit=0):
    q = Euler(rot).to_quaternion(); pts = []; m = min(t) * bis * 2
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                for e in range(3): v = [sx * t[0], sy * t[1], sz * t[2]]; v[e] -= math.copysign(m, v[e]); pts.append(q @ Vector([a + R.uniform(-jit, jit) for a in v]) + Vector(c))
    return pieza(hull(pts), k, g)
def gordo(c, t, k, q=3.0, g=None, rot=(0, 0, 0), corte=None, sub=4):  # cubo inflado: cabezas y cuerpos
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); Q = Euler(rot).to_quaternion()
    for v in bm.verts:
        n = v.co.normalized(); n *= (abs(n.x) ** q + abs(n.y) ** q + abs(n.z) ** q) ** (-1 / q); v.co = Vector((n.x * t[0], n.y * t[1], n.z * t[2]))
    if corte is not None: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, corte), plane_no=(0, 0, -1), clear_outer=True); bmesh.ops.holes_fill(bm, edges=bm.edges)
    for v in bm.verts: v.co = Q @ v.co + Vector(c)
    return pieza(bm, k, g, True)
def cil(c, r, h, k, rot=(0, 0, 0), n=14, r2=None, g=None):
    Q = Euler(rot).to_quaternion(); r2 = r if r2 is None else r2
    return pieza(hull([Q @ Vector((rr * math.cos(i * 2 * pi / n), rr * math.sin(i * 2 * pi / n), z)) + Vector(c) for z, rr in ((-h / 2, r), (h / 2, r2)) for i in range(n)]), k, g)
def tubo(pts, r0, r1, k, g=None, n=8):
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); an = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); x = d.cross(Vector((.02, 1, .01))).normalized(); y = d.cross(x); r = r0 + (r1 - r0) * i / (len(pts) - 1)
        an.append([bm.verts.new(p + (x * math.cos(a) + y * math.sin(a)) * r) for a in (j * 2 * pi / n for j in range(n))])
    for a, b in zip(an, an[1:]):
        for j in range(n): bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
    bm.faces.new(an[0]); bm.faces.new(an[-1]); return pieza(bm, k, g, True)
def dobla(a, b, sale, n=6):  # brazo: de hombro a mano con el codo hacia afuera
    a, b, m = Vector(a), Vector(b), (Vector(a) + Vector(b)) / 2 + Vector(sale); return [(1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * b for t in (i / n for i in range(n + 1))]

# ---------- el taller ----------
for j in range(9):  # muro de sillares trabados
    for i in range(-1, 9):
        x = -4.4 + i * 1.1 + (j % 2) * .55 + R.uniform(-.03, .03); caja((x, 1.75, .28 + j * .52), (.53, .18 + R.uniform(-.03, .05), .24), PIEDRA, bis=.14, jit=.02)
for i in range(-5, 6): caja((i * .82, -.4, -.12), (.4, 3.4, .12), PISO, bis=.06, jit=.01)
for x in (-1.32, 1.72): caja((x, 1.45, 2.4), (.15, .14, 2.6), MADERA, bis=.1)
caja((0, 1.42, 4.05), (4.6, .2, .17), MADERA, bis=.1)
# horno: arco de ladrillo con campana
hx, hy = -2.85, .55; caja((hx, hy + .25, .22), (1.12, .8, .24), PIEDRA, bis=.12); caja((hx, hy + .6, 1.2), (.98, .5, 1.0), HUECO)
for s in (-1, 1):
    for j in range(3): caja((hx + s * .86, hy - .05, .66 + j * .34), (.26, .5, .155), LADRILLO, bis=.16, jit=.015)
for i in range(7):
    a = pi * (i + .5) / 7; caja((hx - .8 * math.cos(a), hy - .08, 1.52 + .62 * math.sin(a)), (.19, .5, .2), LADRILLO, rot=(0, a - pi / 2, 0), bis=.14)
caja((hx, hy + .1, 2.36), (1.14, .62, .11), HIERRO, bis=.2)
pieza(hull([Vector((hx + sx * w, hy + .2 + sy * w * .5, z)) for z, w in ((2.46, 1.02), (3.3, .5)) for sx in (-1, 1) for sy in (-1, 1)]), LADRILLO); caja((hx, hy + .2, 4.0), (.46, .3, .8), LADRILLO, bis=.05)
for i in range(9): gordo((hx + R.uniform(-.55, .55), hy - .1 + R.uniform(-.15, .2), .56 + R.uniform(0, .08)), (.15, .13, .11), HUECO if i % 3 else FUEGO, 2.4, sub=2)
# barril de temple
bx, by = 2.75, -.35
for i in range(16):
    a = i / 16 * 2 * pi; x, y = math.cos(a), math.sin(a); tubo([(bx + x * r, by + y * r * .9, z) for z, r in ((0, .56), (.4, .68), (.75, .7), (1.12, .62))], .15, .15, MADERA, n=6)
for z, r in ((.3, .79), (.88, .82)): tubo([(bx + r * math.cos(i / 24 * 2 * pi), by + r * .92 * math.sin(i / 24 * 2 * pi), z) for i in range(25)], .055, .055, HIERRO)
cil((bx, by, .99), .6, .05, AGUA, n=20)
# yunque en su tocón
yy = -1.15; cil((0, yy, .26), .62, .56, MADERA, n=11, r2=.56); cil((0, yy, .55), .44, .06, LATON, n=11)
caja((0, yy, .6), (.42, .27, .09), HIERRO, bis=.2); caja((0, yy, .75), (.22, .19, .13), HIERRO); caja((.05, yy, .96), (.55, .27, .13), HIERRO, bis=.1); pieza(hull([Vector((-.48, yy + s * .22, z)) for s in (-1, 1) for z in (.86, 1.08)] + [Vector((-1.02, yy, 1.05)), Vector((-.98, yy, .99))]), HIERRO)
YT = 1.1
caja((0, .05, .08), (.62, .4, .08), MADERA, bis=.15)  # el cajón donde se sube Bruni
# repisa y herramientas colgadas; ventana con luna; faroles
caja((.6, 1.5, 3.0), (.72, .12, .05), MADERA)
for x, k in ((.15, LATON), (.55, CUERO), (.98, ACERO)): gordo((x, 1.35, 3.2), (.13, .12, .16), k, 2.4, sub=2)
for x, k, a in ((-.55, ACERO, 0), (-.05, LATON, 0)):
    caja((x, 1.4, 2.25), (.04, .04, .4), MADERA); caja((x, 1.36, 2.62), (.2, .08, .09), k)
caja((3.0, 1.55, 2.75), (.6, .08, .62), VENTANA); 
for t in ((.66, .1, .05),): caja((3.0, 1.45, 3.4), t, MADERA); caja((3.0, 1.45, 2.1), t, MADERA)
for x in (2.38, 3.62, 3.0): caja((x, 1.45, 2.75), (.05 if x != 3.0 else .03, .1, .66), MADERA)
caja((3.0, 1.45, 2.75), (.6, .08, .03), MADERA)
tubo([(1.72, 1.2, 3.0), (1.72, .95, 3.05), (1.72, .85, 2.95)], .03, .03, HIERRO); caja((1.72, .85, 2.68), (.13, .13, .19), FUEGO); caja((1.72, .85, 2.91), (.17, .17, .05), HIERRO); caja((1.72, .85, 2.46), (.17, .17, .04), HIERRO)
for x, z, s in ((-1.7, .16, .2), (-1.45, .13, .16), (1.45, .15, .18)): caja((x, -.9 + x * .1, z), (s, s * .8, s * .7), HIERRO if x > 0 else HUECO, rot=(0, 0, x), bis=.2)
tubo([(-1.55, .5, 4.6), (-1.55, .45, 3.35)], .025, .025, LATON)

# ---------- Bruni ----------
def bruni(p):
    # p: x del cuerpo, inclina, manos (a pantalla izquierda y derecha), qué lleva, ojos y mango
    x, y0, inc, sube = p['x'], p['y'], p['inc'], p['sube']; Q = Euler((p['cab'], inc * .6, 0)).to_quaternion(); base = Vector((x, y0, sube))
    for s in (-1, 1): gordo((x + s * .2, y0 - .02, .2 + max(0, sube) * .9), (.17, .2, .2), BLANCO, 2.6, 2000 + s)
    gordo(base + Vector((inc * .25, 0, .72)), (.43, .33, .45), BLANCO, 2.7, 2003, (0, inc * .5, 0)); gordo(base + Vector((inc * .28, -.1, .64)), (.37, .27, .4), CUERO, 2.8, 2004, (0, inc * .5, 0)); caja(base + Vector((inc * .28, -.37, .62)), (.15, .03, .09), CUERO, (0, inc * .5, 0), 2005)
    hc = base + Vector((inc * .55, -.02, 1.58)); c = lambda v: hc + Q @ Vector(v); rot = Q.to_euler()
    gordo(hc, (.66, .56, .52), PIEL, 3.1, 2010, rot); gordo(c((0, .03, .05)), (.71, .61, .56), GORRA, 3.1, 2011, rot, corte=.22)
    vis = [];  # visera hacia adelante
    for z, k in ((.0, 1), (.13, .93)):
        for i in range(13): a = pi + i * pi / 12; vis.append(c((.6 * k * math.cos(a) + .1, -.42 + .5 * k * math.sin(a), .3 + z - .06 * math.sin(-a))))
    pieza(hull(vis), GORRA, 2012); gordo(c((0, .0, .62)), (.08, .08, .05), GORRA, 2, 2013, sub=2)
    for s in (-1, 1):
        if p['ojos'] == 'feliz': tubo([c((s * .24 - .09, -.55, -.13)), c((s * .24, -.57, -.05)), c((s * .24 + .09, -.55, -.13))], .035, .035, NEGRO, 2014)
        elif p['ojos'] == 'cierra': caja(c((s * .24, -.55, -.12)), (.09, .03, .025), NEGRO, rot, 2014)
        else: gordo(c((s * .24 + p['mira'], -.55, -.1)), (.07, .04, .15), NEGRO, 3, 2014, sub=2)
        caja(c((s * .47, -.5, -.27)), (.07, .03, .035), CUERO, rot, 2016)
    for s, m in ((-1, p['mi']), (1, p['md'])):
        h = base + Vector((inc * .4 + s * .4, -.06, 1.0)); m = Vector(m); tubo(dobla(h, m, (s * .16, -.1, -.12)), .135, .12, BLANCO, 2020 + s); gordo(m, (.17, .16, .16), CUERO, 2.4, 2023 + s, sub=3)
    if p['mart'] is not None:  # martillo en la mano derecha de la pantalla: ángulo del mango (0 = hacia arriba)
        m = Vector(p['md']); a = p['mart']; d = Vector((math.sin(a), -.12, math.cos(a))).normalized(); n = Vector((math.cos(a), 0, -math.sin(a))); tubo([m - d * .2, m + d * .75], .05, .05, MADERA, 2030); q = (0, a, 0); caja(m + d * .85, (.3, .17, .17), HIERRO, q, 2031, .14); caja(m + d * .85 + n * -.29, (.05, .19, .19), ACERO, q, 2032, .2)
    if p['ten'] is not None:  # tenazas en la otra mano: ángulo hacia donde apuntan
        m = Vector(p['mi']); a = p['ten']; d = Vector((math.cos(a), -.1, math.sin(a))); nn = Vector((-math.sin(a), 0, math.cos(a)))
        for s in (-1, 1): tubo([m - d * .22 + nn * s * .09, m + d * .3, m + d * .42 + nn * s * .09, m + d * .66 + nn * s * .035], .035, .03, HIERRO, 2040 + s)
        return m + d * .72
    return (Vector(p['mi']) + Vector(p['md'])) / 2 + Vector((0, -.1, .1))
def fuego(f, nivel):
    r = random.Random(f * 7 + 3)
    for i, x in enumerate((-.52, -.3, -.08, .14, .34, .54)):
        h = (.42 + .3 * math.sin(f * 1.7 + i * 2.1) + r.uniform(0, .2)) * nivel * (1.25 - abs(x)); dx = .1 * math.sin(f * 2.2 + i)
        tubo([(hx + x, hy - .1, .55), (hx + x + dx * .3, hy - .12, .55 + h * .45), (hx + x + dx, hy - .12, .55 + h)], .16, .01, FUEGO, 2060 + i)
B0 = dict(x=0, y=.05, inc=0, sube=.16, cab=.1, mi=(-.62, -.35, .8), md=(.62, -.3, .85), mart=.5, ten=None, ojos='', mira=0, fue=.8)
def P(**k): d = dict(B0); d.update(k); return d
def mez(a, b, t):
    o = dict(a if t < .5 else b)
    for k in o:
        u, v = a[k], b[k]
        if isinstance(u, (int, float)) and isinstance(v, (int, float)): o[k] = u + (v - u) * t
        elif isinstance(u, tuple) and isinstance(v, tuple): o[k] = tuple(i + (j - i) * t for i, j in zip(u, v))
    return o
H0 = P(sube=0, x=-1.3, y=.0, inc=-.22, mi=(-1.95, -.45, .82), ten=pi - .08, md=(-1.45, .15, 2.55), mart=None, mira=-.07, fue=1)
Y0 = P(mi=(-.72, -.85, 1.2), ten=-.12, md=(.95, -.45, 1.35), mart=.15, mira=-.02, cab=.2)
T0 = P(sube=0, x=1.75, y=.1, inc=.18, mi=(2.0, -.55, 1.62), ten=-.3, md=(1.55, -.4, .75), mart=None, mira=.07, cab=.15)
F0 = P(mi=(-.42, -.35, 2.38), md=(.42, -.35, 2.38), mart=None, cab=-.12, ojos='feliz', sube=.2)
C = {}
for f in range(4): b = [0, .015, .03, .015][f]; C[f'i{f}'] = P(sube=.16 + b, ojos='cierra' if f == 3 else '')
for f in range(3): C[f'ah{f}'] = mez(C['i0'], H0, (f + 1) / 4)
for f in range(4): z = [2.62, 2.45, 2.2, 2.4][f]; C[f'h{f}'] = {**H0, 'md': (-1.5, .15, z), 'sube': [.03, .015, -.03, -.01][f], 'fue': [1, 1.25, 1.7, 1.35][f]}
for f in range(3): C[f'hy{f}'] = {**mez(H0, Y0, (f + 1) / 4), 'mi': (-1.95 + (f + 1) * .32, -.75, 1.5), 'ten': pi - (f + 1) * .8, 'mart': None if f < 2 else .15}
C['y0'] = Y0; C['y1'] = {**Y0, 'sube': .18, 'md': (.97, -.45, 1.4)}
C['g0'] = {**Y0, 'sube': .23, 'md': (.98, -.1, 2.0), 'mart': .55, 'cab': 0}; C['g1'] = {**Y0, 'md': (.95, -.6, 1.95), 'mart': -.5, 'cab': .15}
C['g2'] = {**Y0, 'sube': .11, 'md': (.85, -.85, 1.42), 'mart': -1.62, 'cab': .32, 'inc': -.05, 'ojos': 'cierra'}; C['g3'] = {**Y0, 'md': (.92, -.75, 1.62), 'mart': -.95, 'cab': .22}
for f in range(3): k = (f + 1) / 4; C[f'yt{f}'] = {**mez(Y0, T0, k), 'mi': (-.72 + 2.72 * k, -.75, 1.35 + .5 * math.sin(k * pi)), 'mart': None}
C['t0'] = T0
for f, dz in ((1, .3), (2, .62), (3, .66)): C[f't{f}'] = {**T0, 'mi': (2.02 + dz * .1, -.55, 1.62 - dz), 'ten': -.3 - dz * 1.0, 'inc': .18 + dz * .12, 'sube': -dz * .08, 'ojos': 'cierra' if f == 3 else ''}
for f in range(3): k = (f + 1) / 4; C[f'tf{f}'] = {**mez(T0, F0, k), 'ten': None, 'mi': tuple(a + (b - a) * k for a, b in zip((1.95, -.5, 1.2), F0['mi']))}
for f in range(4): b = [0, .03, .06, .03][f]; C[f'f{f}'] = {**F0, 'sube': .2 + b, 'mi': (-.42, -.35, 2.38 + b * 1.6), 'md': (.42, -.35, 2.38 + b * 1.6)}

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.rotation_euler = (math.radians(77), 0, 0)
sc.render.resolution_x, sc.render.resolution_y = W * Z, H * Z; cam.data.ortho_scale = W / PXU
a = cam.rotation_euler[0]; d = Vector((0, math.sin(a), -math.cos(a))); u = Vector((0, math.cos(a), math.sin(a))); PIE = (128, 126); cam.location = u * ((PIE[1] - H / 2) / PXU) - d * 12
def px(p): v = Vector(p); return [round(PIE[0] + v.x * PXU, 1), round(PIE[1] - v.dot(u) * PXU, 1)]
def luz(loc, e, t, a=(0, 0, 1), tipo='AREA'):
    l = bpy.data.lights.new('l', tipo); l.energy = e
    if tipo == 'AREA': l.size = t
    else: l.shadow_soft_size = t
    o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector(a) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return l
luz((-2.6, -4.5, 5.2), 330, 2.2, (0, 0, .8)); luz((3.8, -4.5, 2.6), 60, 3.5); luz((1.5, .7, 3.9), 45, 1, (0, 0, 1)); lf = luz((hx + .1, hy - .55, 1.05), 60, .3, tipo='POINT')
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .1
dinamico = True; ANC = {}
for n in (C if CUALES == 'todos' else CUALES.split(',')):
    for o, *_ in DIN: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    DIN.clear(); p = C[n]; q = bruni(p); fuego(int(n[-1]) + ord(n[0]), p['fue']); lf.energy = 45 * p['fue'] ** 1.6; ANC[n] = [*px(q), round(p['ten'], 2) if p['ten'] is not None else 0]
    for modo in ('l', 'i'):
        for o, k, g in TODO + DIN: o.data.materials[0] = mluz(k) if modo == 'l' else midx(k, g)
        sc.cycles.samples = 11 if modo == 'l' else 1; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS' if modo == 'l' else 'BOX'; sc.cycles.filter_width = 1.3 if modo == 'l' else .01
        sc.render.filepath = f'{OUT}/{n}_{modo}.png'; bpy.ops.render.render(write_still=True)
    json.dump({**ANC, 'yunque': px((0, yy, YT)), 'horno': px((hx, hy - .3, .85)), 'barril': px((bx, by, 1.0))}, open(f"{OUT}/anclas_{n}.json", 'w'))
print('listo')
