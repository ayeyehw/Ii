# Muebles isométricos (2:1) para las casas de La Plaza, modelados en Blender.
# Dos pasadas por dirección: id (color plano por pieza) y luz (sombreado). tonos.py los pinta.
# Uso: <python con bpy> bl_iso.py -- <mueble> <carpeta de renders>
# bpy: pip install bpy (Blender como módulo de Python, versión 5.3).
import bpy, math, sys, os
args = sys.argv[sys.argv.index('--') + 1:]
NAME, OUT = args[0], args[1]
os.makedirs(OUT, exist_ok=True)
TILE = 0.5                                  # una casilla mide 0.5 m
PX_M = 16 / (TILE * math.sqrt(2))           # el rombo de una casilla mide 16×8 px, como las casillas de la plaza
SIZE = 64

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
IDS = {}
def mat(name, rgb):
    m = bpy.data.materials.new(name); m.use_nodes = True; IDS[name] = rgb; return m

def finish(o, m, bevel, seg):
    o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = True
    return o

def box(size, loc, m, bevel=0.03, seg=4, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object
    o.scale = size; bpy.ops.object.transform_apply(scale=True); return finish(o, m, bevel, seg)

def ball(r, loc, m, sc_=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=r, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = sc_; return finish(o, m, 0, 0)

def cone(r, depth, loc, rot, m):
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r, depth=depth, location=loc, rotation=rot)
    return finish(bpy.context.object, m, 0, 0)

# ── Sofá de módulos acolchados: 3 casillas de largo (eje X) × 1 de fondo. ──
def sofa():
    A, B = mat('tela_a', (1, 0, 0)), mat('tela_b', (1, 0, 1))          # módulos alternos: se dibuja la costura
    C, D = mat('fin_a', (0, 1, 0)), mat('fin_b', (0, 1, 1))            # el extremo en otra tela
    s = 0.165                                                          # tamaño de un módulo
    L, F = 9, 3                                                        # 9 módulos de largo, 3 de fondo
    x0, y0 = -(L - 1) * s / 2, -(F - 1) * s / 2
    for i in range(L):
        fin = i >= L - 3
        for j in range(F):
            for k in range(2 if j < 2 else 4):                         # asiento 2 de alto, respaldo 4
                if fin and j < 2 and k == 1: continue                  # el extremo es más bajo: un diván
                m = (C if (i + j + k) % 2 else D) if fin else (A if (i + j + k) % 2 else B)
                box((s * 0.98, s * 0.98, s * 0.98), (x0 + i * s, y0 + j * s, s / 2 + k * s), m, 0.05, 5)
    # peluche de gallina recostado (nuestro detalle loco)
    W, R, Y, K = mat('pluma', (0, 0, 1)), mat('cresta', (1, 1, 0)), mat('pico', (0.0, 0.0, 0.0)), None
    gx, gy, gz = x0 + 1.2 * s, y0 + 0.6 * s, 2 * s + 0.11
    ball(0.11, (gx, gy, gz), W, (1, 0.9, 1))
    ball(0.045, (gx - 0.02, gy + 0.03, gz + 0.12), R, (0.8, 0.5, 1))
    ball(0.035, (gx + 0.04, gy + 0.02, gz + 0.11), R, (0.8, 0.5, 1))
    cone(0.03, 0.06, (gx + 0.04, gy - 0.11, gz + 0.02), (math.radians(-90), 0, 0), Y)
    ball(0.05, (gx + 0.1, gy + 0.02, gz - 0.02), W, (0.6, 1, 0.8))    # ala


# ── Sofá gato: un gato atigrado echado. 3 casillas de largo (X) × 1 de fondo. Frente hacia -Y. ──
def torus(R, r, loc, rot, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=28, minor_segments=10, location=loc, rotation=rot)
    return finish(bpy.context.object, m, 0, 0)

def gato():
    N = mat('naranja', (1, 0, 0)); R = mat('raya', (1, 0, 1)); C = mat('crema', (0, 1, 0))
    P = mat('rosa', (1, 1, 0)); K = mat('ojo', (0, 0, 0)); N2 = mat('naranja2', (0, 0, 1))
    box((1.22, 0.5, 0.2), (0.02, 0, 0.11), N, 0.07, 5)                       # cuerpo (base)
    box((0.96, 0.3, 0.09), (0.04, -0.07, 0.25), C, 0.04, 5)                  # panza = asiento
    box((1.08, 0.2, 0.3), (0.04, 0.16, 0.36), N2, 0.09, 6)                   # lomo = respaldo
    for x in (-0.22, 0.08, 0.36):                                      # rayas atigradas del lomo
        box((0.08, 0.215, 0.315), (x, 0.16, 0.36), R, 0.08, 5)
        # cabeza en el extremo izquierdo
    hx, hz = -0.6, 0.48
    box((0.42, 0.4, 0.36), (hx, 0.0, hz), N, 0.14, 6)
    box((0.08, 0.405, 0.1), (hx, 0.0, hz + 0.14), R, 0.04, 3)     # raya de la frente
    for s in (-1, 1):
        cone(0.09, 0.17, (hx + s * 0.12, 0.03, hz + 0.24), (0, 0, 0), N)    # orejas
        cone(0.05, 0.11, (hx + s * 0.12, -0.03, hz + 0.23), (0, 0, 0), P)
        box((0.08, 0.03, 0.025), (hx + s * 0.09, -0.2, hz + 0.04), K, 0, 0)  # ojos cerrados (dormido)
        ball(0.05, (hx + s * 0.045, -0.2, hz - 0.07), C, (1, 0.7, 0.8))      # hocico
    ball(0.03, (hx, -0.22, hz - 0.03), P, (1, 0.7, 0.8))                   # nariz
    # patitas delanteras estiradas al frente, junto a la cabeza
    for x in (-0.42, -0.25):
        box((0.12, 0.16, 0.09), (x, -0.27, 0.05), C, 0.04, 4)
    # cola enroscada en el extremo derecho, de apoyabrazos
    box((0.18, 0.5, 0.32), (0.6, 0, 0.2), N, 0.08, 5)
    box((0.185, 0.505, 0.05), (0.6, 0, 0.27), R, 0.02, 3)
    torus(0.14, 0.065, (0.6, 0.12, 0.5), (math.radians(90), 0, 0), N)
    ball(0.075, (0.6, 0.12, 0.64), C)                                                                            # punta de la cola, clarita

def cyl(r, depth, loc, m, rot=(0, 0, 0), v=28, bevel=0.0, seg=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=depth, location=loc, rotation=rot)
    return finish(bpy.context.object, m, bevel, seg)

def boolean(o, cutter, op):
    md = o.modifiers.new('cut', 'BOOLEAN'); md.operation = op; md.object = cutter
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.modifier_apply(modifier='cut')
    bpy.data.objects.remove(cutter, do_unlink=True)
    return o

def cutter(size, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); c = bpy.context.object
    c.scale = size; bpy.ops.object.transform_apply(scale=True); return c

# Banda: una cáscara un poquito más grande que una esfera, recortada a una franja (rayas sobre superficies curvas).
def banda(r, loc, sc_, m, size, at):
    o = ball(r * 1.025, loc, m, sc_)
    bpy.ops.object.transform_apply(scale=True)
    return boolean(o, cutter(size, at), 'INTERSECT')

def caragato(hx, hy, hz, s, N, R, C, P, K):
    """Cabeza de gato (como la del sofá) en (hx, hy, hz) a escala s, mirando a -Y."""
    box((0.42 * s, 0.4 * s, 0.36 * s), (hx, hy, hz), N, 0.14 * s, 6)
    box((0.08 * s, 0.405 * s, 0.1 * s), (hx, hy, hz + 0.14 * s), R, 0.04 * s, 3)
    for sg in (-1, 1):
        cone(0.09 * s, 0.17 * s, (hx + sg * 0.12 * s, hy + 0.03 * s, hz + 0.24 * s), (0, 0, 0), N)
        cone(0.05 * s, 0.11 * s, (hx + sg * 0.12 * s, hy - 0.03 * s, hz + 0.23 * s), (0, 0, 0), P)
        box((0.08 * s, 0.03 * s, 0.025 * s), (hx + sg * 0.09 * s, hy - 0.2 * s, hz + 0.04 * s), K, 0, 0)
        ball(0.05 * s, (hx + sg * 0.045 * s, hy - 0.2 * s, hz - 0.07 * s), C, (1, 0.7, 0.8))
    ball(0.03 * s, (hx, hy - 0.22 * s, hz - 0.03 * s), P, (1, 0.7, 0.8))

# ── Colección Gato ──
def puff_gato():                                                       # puf: una cabeza de gato dormida, como la del sofá
    N, R, C = mat('naranja', (1, 0, 0)), mat('raya', (1, 0, 1)), mat('crema', (0, 1, 0))
    P, K = mat('rosa', (1, 1, 0)), mat('ojo', (0, 0, 0))
    box((0.48, 0.46, 0.3), (0, 0, 0.16), N, 0.06, 5)
    for x in (-0.09, 0.09): box((0.08, 0.26, 0.012), (x, -0.08, 0.312), R, 0, 0)         # rayas de la frente, sobre el asiento
    for sg in (-1, 1):
        cone(0.1, 0.22, (sg * 0.16, 0.14, 0.42), (0, 0, 0), N); cone(0.06, 0.15, (sg * 0.16, 0.085, 0.39), (math.radians(-12), 0, 0), P)
        box((0.12, 0.04, 0.07), (sg * 0.11, -0.24, 0.2), K, 0, 0)
        ball(0.065, (sg * 0.055, -0.23, 0.1), C, (1, 0.7, 0.8))
    ball(0.04, (0, -0.255, 0.14), P, (1, 0.7, 0.8))

def lampara_gato():                                                    # un gato sentado con la pantalla de sombrero; las orejas salen por arriba
    N, R, C = mat('naranja', (1, 0, 0)), mat('raya', (1, 0, 1)), mat('crema', (0, 1, 0))
    P, K, L = mat('rosa', (1, 1, 0)), mat('ojo', (0, 0, 0)), mat('pantalla', (0, 0, 1))
    box((0.32, 0.28, 0.3), (0, 0.03, 0.15), N, 0.1, 6)                 # cuerpo
    box((0.18, 0.06, 0.2), (0, -0.115, 0.15), C, 0.05, 4)              # pecho
    for sg in (-1, 1): box((0.09, 0.1, 0.07), (sg * 0.08, -0.14, 0.035), C, 0.03, 3)   # patitas
    for z in (0.12, 0.22): box((0.325, 0.2, 0.035), (0, 0.07, z), R, 0.015, 2)          # rayas del lomo
    box((0.34, 0.3, 0.26), (0, -0.01, 0.43), N, 0.1, 6)                # cabeza
    for sg in (-1, 1):
        box((0.08, 0.03, 0.025), (sg * 0.07, -0.165, 0.45), K, 0, 0)
        ball(0.045, (sg * 0.04, -0.16, 0.37), C, (1, 0.7, 0.8))
        cone(0.06, 0.14, (sg * 0.075, 0.0, 0.84), (0, 0, 0), N)        # orejas por el hueco de la pantalla
    ball(0.025, (0, -0.18, 0.4), P, (1, 0.7, 0.8))
    torus(0.09, 0.035, (0.17, 0.08, 0.17), (math.radians(90), 0, math.radians(90)), N)   # cola enroscada al costado
    ball(0.045, (0.17, 0.08, 0.27), C)
    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=0.23, radius2=0.13, depth=0.24, location=(0, -0.01, 0.68))
    finish(bpy.context.object, L, 0.01, 2)                             # pantalla

def mesita_gato():                                                     # mesa cuadrada crema con una huella rosada y patas atigradas
    C, N, R, P = mat('crema', (0, 1, 0)), mat('naranja', (1, 0, 0)), mat('raya', (1, 0, 1)), mat('rosa', (1, 1, 0))
    box((0.46, 0.46, 0.06), (0, 0, 0.34), C, 0.02, 3)
    for x in (-0.17, 0.17):
        for y in (-0.17, 0.17):
            box((0.07, 0.07, 0.31), (x, y, 0.155), N, 0.015, 2)
            for z in (0.08, 0.2): box((0.075, 0.075, 0.03), (x, y, z), R, 0.01, 2)
    ball(0.085, (0, -0.04, 0.37), P, (1.15, 0.9, 0.12))                # almohadilla
    for x, y in ((-0.11, 0.05), (-0.04, 0.11), (0.04, 0.11), (0.11, 0.05)): ball(0.04, (x, y, 0.37), P, (1, 1, 0.12))

def alfombra_gato():                                                   # alfombra con forma de cara de gato (2×2 casillas); todo plano, como un parche
    N, R, C, P, K = mat('naranja', (1, 0, 0)), mat('raya', (1, 0, 1)), mat('crema', (0, 1, 0)), mat('rosa', (1, 1, 0)), mat('ojo', (0, 0, 0))
    o = cyl(0.44, 0.03, (0, -0.04, 0.015), N, v=40); o.scale = (1.1, 1, 1)
    for sg in (-1, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.24, radius2=0.24, depth=0.03, location=(sg * 0.27, 0.27, 0.015), rotation=(0, 0, math.radians(90 + sg * 25)))
        finish(bpy.context.object, N, 0, 0)
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.12, radius2=0.12, depth=0.032, location=(sg * 0.29, 0.31, 0.016), rotation=(0, 0, math.radians(90 + sg * 25)))
        finish(bpy.context.object, P, 0, 0)
        box((0.2, 0.09, 0.033), (sg * 0.19, -0.02, 0.0165), K, 0, 0)  # ojos cerrados
    for x in (-0.12, 0, 0.12): box((0.08, 0.2, 0.032), (x, 0.24, 0.016), R, 0, 0)  # rayas de la frente
    o = cyl(0.16, 0.034, (0, -0.24, 0.017), C, v=32); o.scale = (1.45, 0.85, 1)    # hocico
    o = cyl(0.06, 0.036, (0, -0.15, 0.018), P, v=20); o.scale = (1.3, 1, 1)        # nariz

# ── Colección Musgo ──
def lampara_hongo():                                                   # hongo rojo con pintas que brilla
    S, Cp, D, G = mat('tallo', (0, 1, 0)), mat('sombrero', (1, 0, 0)), mat('pinta', (1, 1, 1)), mat('musgo', (0, 0, 1))
    box((0.44, 0.44, 0.08), (0, 0, 0.04), G, 0.04, 4)                  # matita de musgo
    cyl(0.08, 0.46, (0, 0, 0.3), S, bevel=0.02, seg=2)
    o = ball(0.26, (0, 0, 0.5), Cp, (1, 1, 0.8)); bpy.ops.object.transform_apply(scale=True)
    boolean(o, cutter((0.7, 0.7, 0.4), (0, 0, 0.3)), 'DIFFERENCE')    # el sombrero es una cúpula
    for a, rr in ((215, 0.19), (265, 0.2), (320, 0.18), (160, 0.19), (20, 0.17), (90, 0.18), (0, 0.0)):
        z = 0.5 + 0.208 * math.sqrt(1 - (rr / 0.26) ** 2)              # sobre la superficie del sombrero
        ball(0.055, (rr * math.cos(math.radians(a)), rr * math.sin(math.radians(a)), z), D, (1, 1, 0.5))

def mesa_tronco():                                                     # tocón con anillos y un poco de musgo
    B, T, A, G = mat('corteza', (1, 0, 0)), mat('tronco', (0, 1, 0)), mat('anillo', (1, 0, 1)), mat('musgo', (0, 0, 1))
    cyl(0.23, 0.38, (0, 0, 0.19), B, v=10, bevel=0.02, seg=2)
    cyl(0.215, 0.02, (0, 0, 0.385), T)
    for rr in (0.15, 0.08):                                            # anillos: aros aplastados sobre la tapa
        o = torus(rr, 0.016, (0.01, 0, 0.395), (0, 0, 0), A); o.scale = (1, 1, 0.3)
    ball(0.1, (-0.14, -0.14, 0.08), G, (1, 0.8, 0.9)); ball(0.07, (0.17, -0.08, 0.05), G, (1, 1, 0.7))
    ball(0.08, (-0.05, 0.05, 0.39), G, (1.3, 0.9, 0.35))               # musgo arriba
    for a in (30, 150, 270): box((0.1, 0.06, 0.05), (0.23 * math.cos(math.radians(a)), 0.23 * math.sin(math.radians(a)), 0.025), B, 0.015, 2, rot=(0, 0, math.radians(a)))

def helecho():                                                         # helecho grande en maceta de barro
    M, Mb, H, H2 = mat('maceta', (1, 0, 0)), mat('borde', (0, 1, 0)), mat('hoja', (0, 0, 1)), mat('hoja2', (1, 0, 1))
    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=0.13, radius2=0.17, depth=0.26, location=(0, 0, 0.13)); finish(bpy.context.object, M, 0.01, 2)
    cyl(0.18, 0.06, (0, 0, 0.27), Mb, bevel=0.01, seg=2)
    cyl(0.15, 0.02, (0, 0, 0.29), mat('tierra', (0, 0, 0)))
    for k in range(10):
        a = k * 36 + (12 if k % 2 else 0); t = math.radians(a); up = 0.6 if k % 3 == 0 else 0.38
        x, y = 0.16 * math.cos(t), 0.16 * math.sin(t)
        ball(0.24, (x, y, 0.38 + up * 0.28), H if k % 2 else H2, (0.32, 1, 0.12), rot=(math.radians(55 - up * 30), 0, t - math.pi / 2))

def alfombra_musgo():                                                  # musgo redondeado con matitas y flores
    G, G2, F, Fc = mat('musgo', (1, 0, 0)), mat('musgo2', (0, 1, 0)), mat('flor', (1, 0, 1)), mat('centro', (1, 1, 0))
    ball(0.48, (0, 0, 0.0), G, (1, 0.9, 0.06))
    for x, y, r in ((-0.22, 0.14, 0.1), (0.2, 0.2, 0.08), (0.06, -0.22, 0.11), (-0.27, -0.16, 0.07), (0.32, -0.08, 0.07)): ball(r, (x, y, 0.0), G2, (1, 1, 0.5))
    for x, y in ((-0.04, 0.26), (0.24, -0.22), (-0.3, 0.0), (0.1, 0.02)):
        for a in range(0, 360, 72): ball(0.045, (x + 0.05 * math.cos(math.radians(a)), y + 0.05 * math.sin(math.radians(a)), 0.035), F, (1, 1, 0.45))
        ball(0.028, (x, y, 0.045), Fc, (1, 1, 0.5))

# ── Colección Gallina ──
def sillon_huevo():                                                    # medio cascarón con una yema de cojín
    E, Y, Yb, B = mat('cascara', (0, 1, 0)), mat('yema', (1, 1, 0)), mat('yema2', (1, 0, 0)), mat('base', (0, 0, 1))
    o = ball(0.25, (0, 0, 0.42), E, (1, 1, 1.35)); bpy.ops.object.transform_apply(scale=True)
    boolean(o, cutter((0.7, 0.4, 0.5), (0, -0.2, 0.5), rot=(math.radians(-25), 0, 0)), 'DIFFERENCE')
    inner = ball(0.225, (0, 0.0, 0.42), Yb, (1, 1, 1.3)); bpy.ops.object.transform_apply(scale=True)
    boolean(inner, cutter((0.7, 0.4, 0.5), (0, -0.2, 0.5), rot=(math.radians(-25), 0, 0)), 'DIFFERENCE')
    ball(0.17, (0, -0.02, 0.3), Y, (1, 0.9, 0.42))                     # cojín: la yema
    cyl(0.13, 0.08, (0, 0, 0.04), B, bevel=0.015, seg=2)

def lampara_gallina():                                                 # una gallina de vidrio sobre su nido; brilla al prenderla
    W, R, Y, K, S, S2 = mat('pluma', (1, 1, 1)), mat('cresta', (1, 0, 0)), mat('pico', (1, 1, 0)), mat('ojo', (0, 0, 0)), mat('paja', (0, 1, 0)), mat('paja2', (0, 0, 1))
    k = 1.4
    torus(0.13 * k, 0.055 * k, (0, 0, 0.06 * k), (0, 0, 0), S)
    for a in range(0, 360, 40): box((0.09 * k, 0.018 * k, 0.02 * k), (0.15 * k * math.cos(math.radians(a)), 0.15 * k * math.sin(math.radians(a)), 0.1 * k), S2, 0, 0, rot=(0, 0, math.radians(a + 70)))
    ball(0.15 * k, (0, 0.02 * k, 0.2 * k), W, (1, 1.1, 0.95))         # cuerpo
    ball(0.085 * k, (0, -0.1 * k, 0.34 * k), W)                        # cabeza
    for dz, dy in ((0.44, -0.1), (0.42, -0.04), (0.43, -0.15)): ball(0.035 * k, (0, dy * k, dz * k), R, (0.6, 1, 1))
    cone(0.03 * k, 0.07 * k, (0, -0.2 * k, 0.33 * k), (math.radians(-90), 0, 0), Y)
    ball(0.025 * k, (0, -0.15 * k, 0.27 * k), R, (0.6, 1, 1.4))       # barbilla
    for sg in (-1, 1): ball(0.016 * k, (sg * 0.06 * k, -0.165 * k, 0.36 * k), K)
    ball(0.09 * k, (0, 0.17 * k, 0.27 * k), W, (0.7, 0.6, 1))         # cola

def mesa_granero():                                                    # mesa roja de tablas con patas en X (1×2 casillas)
    Ra, Rb, Wt, Wd = mat('rojo_a', (1, 0, 0)), mat('rojo_b', (1, 0, 1)), mat('blanco', (1, 1, 1)), mat('blanco2', (0, 1, 1))
    for k in range(4):                                                 # tablas a lo largo
        box((0.96, 0.11, 0.05), (0, -0.165 + k * 0.11, 0.37), Ra if k % 2 else Rb, 0.01, 2)
    for x in (-0.4, 0.4):
        for y in (-0.16, 0.16): box((0.05, 0.05, 0.34), (x, y, 0.17), Wt, 0.008, 2)
        for sg in (-1, 1): box((0.035, 0.035, 0.42), (x, 0, 0.17), Wd, 0.006, 2, rot=(sg * math.radians(48), 0, 0))
    box((0.85, 0.035, 0.035), (0, 0, 0.08), Wd, 0.006, 2)

def alfombra_paja():                                                   # alfombra redonda trenzada: aros de paja aplastados
    S, S2, S3, R = mat('paja', (1, 0, 0)), mat('paja2', (0, 1, 0)), mat('paja3', (0, 0, 1)), mat('rojo', (1, 0, 1))
    cyl(0.06, 0.03, (0, 0, 0.015), S2, v=20)
    for k, rr in enumerate((0.1, 0.18, 0.26, 0.34, 0.42)):
        o = torus(rr, 0.042, (0, 0, 0.015), (0, 0, 0), [S, S3, R, S2, S][k]); o.scale = (1, 1, 0.35)

MODELS = {'sofa_musgo': sofa, 'sofa_gato': gato, 'puff_gato': puff_gato, 'lampara_gato': lampara_gato, 'mesita_gato': mesita_gato,
          'alfombra_gato': alfombra_gato, 'lampara_hongo': lampara_hongo, 'mesa_tronco': mesa_tronco, 'helecho': helecho,
          'alfombra_musgo': alfombra_musgo, 'sillon_huevo': sillon_huevo, 'lampara_gallina': lampara_gallina,
          'mesa_granero': mesa_granero, 'alfombra_paja': alfombra_paja}
MODELS[NAME]()

# ── Cámara isométrica 2:1: elevación 30°, giro 45°. Luz desde la izquierda y arriba. ──
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = SIZE / PX_M
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
el, yaw, dist = math.radians(30), math.radians(45), 12
co.location = (-math.sin(yaw) * math.cos(el) * dist, -math.cos(yaw) * math.cos(el) * dist, math.sin(el) * dist + 0.25)
co.rotation_euler = (math.pi / 2 - el, 0, -yaw)
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 2.4; sun.angle = math.radians(5)
so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
so.rotation_euler = (math.radians(35), 0, math.radians(-110))          # la cara izquierda recibe luz, la derecha queda en sombra
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0.3

r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'
r.resolution_x = r.resolution_y = SIZE; r.film_transparent = True
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 0.01
pivot = bpy.data.objects.new('pivot', None); sc.collection.objects.link(pivot)
for o in list(sc.objects):
    if o.type == 'MESH': o.parent = pivot

def set_pass(kind):
    for name in IDS:
        nt = bpy.data.materials[name].node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
        if kind == 'id':
            e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*IDS[name], 1); nt.links.new(e.outputs[0], out.inputs[0])
        else:
            d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (0.8, 0.8, 0.8, 1); nt.links.new(d.outputs[0], out.inputs[0])
    sc.cycles.samples = 1 if kind == 'id' else 512
    sc.cycles.max_bounces = 0 if kind == 'id' else 2

# El centro de la huella (0, 0, 0) debe ser el centro del modelo en planta.
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import json
pts = [o.matrix_world @ Vector(c) for o in sc.objects if o.type == 'MESH' for c in o.bound_box]
cx = (min(p.x for p in pts) + max(p.x for p in pts)) / 2; cy = (min(p.y for p in pts) + max(p.y for p in pts)) / 2
for o in sc.objects:
    if o.type == 'MESH': o.location.x -= cx; o.location.y -= cy
bpy.context.view_layer.update()
anc = {}
for d in range(4):                                                     # 4 giros de verdad: el mueble no es simétrico
    pivot.rotation_euler = (0, 0, -d * math.pi / 2)
    bpy.context.view_layer.update()
    v = world_to_camera_view(sc, co, Vector((0, 0, 0)))
    anc[d] = [v.x * SIZE, (1 - v.y) * SIZE]                            # píxel del centro de la huella, desde arriba a la izquierda
    for kind in ('id', 'luz'):
        set_pass(kind); r.filepath = f'{OUT}/{NAME}_{d}_{kind}.png'; bpy.ops.render.render(write_still=True)
# Ícono para la mochila y la tienda: la vista 0 achicada hasta caber en ~16×15 px.
pivot.rotation_euler = (0, 0, 0); bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get(); xs, ys = [], []
for o in sc.objects:
    if o.type != 'MESH': continue
    me = o.evaluated_get(dg).to_mesh()
    for v in me.vertices:
        c = world_to_camera_view(sc, co, o.matrix_world @ v.co); xs.append(c.x * SIZE); ys.append(c.y * SIZE)
    o.evaluated_get(dg).to_mesh_clear()
k = min(16 / (max(xs) - min(xs)), 15 / (max(ys) - min(ys)))      # los chicos también crecen: más detalle, no píxeles gordos
mx, my = (max(xs) + min(xs)) / 2 / SIZE - 0.5, (max(ys) + min(ys)) / 2 / SIZE - 0.5
cam.ortho_scale = SIZE / PX_M; cam.shift_x, cam.shift_y = mx, my     # centrar el mueble antes de achicar
cam.ortho_scale /= k; cam.shift_x *= k; cam.shift_y *= k
for kind in ('id', 'luz'):
    set_pass(kind); r.filepath = f'{OUT}/{NAME}_icono_{kind}.png'; bpy.ops.render.render(write_still=True)
json.dump(anc, open(f'{OUT}/{NAME}_anclas.json', 'w'))
print('listo')
