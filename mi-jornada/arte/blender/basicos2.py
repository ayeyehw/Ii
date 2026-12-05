# Seis básicos más para la casa nueva, con el mismo método y la misma escala que basicos.py
# (casilla de 0,64 m, personaje de 0,88 m y 59 cm de ancho). Formas simples y limpias: pocas piezas, biseles suaves,
# texturas pixel solo donde dicen algo (tablas, libros, el cuadro, la alfombra trenzada).
#   · Silla (1x1): asiento con cojín a 0,23 m (entre su cadera y su cuello), respaldo a 0,56 m (se ve tras su cabeza).
#   · Repisa (1x1): baja, 0,62 m, con libros; su tapa es una superficie para cosas chicas.
#   · Alfombra (2x1): ovalada, trenzada en anillos.
#   · Planta chica: maceta de greda con hojas; va encima de una mesa o en el piso.
#   · Cuadro: se cuelga en la pared; un paisaje pixel en marco de madera.
#   · Baúl (1x1): tablas, esquinas de latón y chapa; su tapa también es superficie.
# Uso: <python con bpy> basicos2.py -- <carpeta de salida>
import bpy, bmesh, sys, os, math
fuente = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'basicos.py')).read()
exec(fuente[:fuente.index('# ───────────────────────────── Mesa')])

MADERA, MADERA_O, MADERA_C = '#c88a55', '#b5794a', '#e3b27c'


def tablas_img(nombre, w, h, claras, junta, cada):
    def f(x, y):
        if y % cada == cada - 1:
            return junta
        fila = y // cada
        if (x * 7 + fila * 13) % 23 == 0 and y % cada == 1:
            return junta
        return claras[fila % len(claras)]
    return imagen(nombre, w, h, f)


def uv_frente(o, x0, x1, z0, z1):
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify(); mw = o.matrix_world
    for f in bm.faces:
        for l in f.loops:
            p = mw @ l.vert.co
            l[uv].uv = ((p.x - x0) / (x1 - x0), (p.z - z0) / (z1 - z0))
    bm.to_mesh(me); bm.free()


# ───────────────────────────── Silla ─────────────────────────────
def silla():
    escena_nueva()
    A, S, P = 0.20, 0.46, 0.035                      # alto del asiento (madera), lado, grosor
    m_mad = material('silla_madera', MADERA, 0.75)
    m_pata = material('silla_patas', MADERA_O, 0.75)
    m_coj = material('silla_cojin', '#8fd3b6', 0.95)
    m_coj2 = material('silla_cojin_borde', '#6fbf9f', 0.95)
    caja('asiento', (S, S, P), (0, 0, A - P / 2), m_mad, bisel=0.012)
    caja('cojin', (S - 0.07, S - 0.09, 0.03), (0, -0.01, A + 0.013), m_coj, bisel=0.014, segmentos=4)
    caja('cojin_borde', (S - 0.068, S - 0.088, 0.008), (0, -0.01, A + 0.004), m_coj2, bisel=0.003)
    for sx in (-1, 1):
        for sy in (-1, 1):
            alto = A - P if sy < 0 else 0.56
            torno(f'pata_{sx}_{sy}', [(0.022, 0), (0.026, 0.02), (0.028, alto)], m_pata, lados=10, centro=(sx * (S / 2 - 0.045), sy * (S / 2 - 0.045), 0))
    # respaldo: travesaño de arriba y uno al medio, entre los postes de atrás
    caja('respaldo_arriba', (S - 0.06, 0.035, 0.09), (0, S / 2 - 0.045, 0.49), m_mad, bisel=0.012)
    caja('respaldo_medio', (S - 0.1, 0.025, 0.04), (0, S / 2 - 0.045, 0.36), m_mad, bisel=0.008)
    exportar('silla')


# ───────────────────────────── Repisa ─────────────────────────────
def repisa():
    escena_nueva()
    W, D, H, G = 0.56, 0.46, 0.62, 0.03
    TAB = tablas_img('repisa_tabla', 20, 16, [MADERA_C, '#d9a46d'], '#a96f40', 8)
    m_tapa = material('repisa_tapa', rugosidad=0.7, imagen=TAB)
    m_mad = material('repisa_madera', MADERA, 0.75)
    m_fondo = material('repisa_fondo', '#9c6a46', 0.85)
    tapa = caja('tapa', (W, D, G), (0, 0, H - G / 2), m_tapa, bisel=0.012)
    uv_arriba(tapa, -W / 2, W / 2, -D / 2, D / 2)
    for sx in (-1, 1):
        caja(f'lado_{sx}', (G, D - 0.02, H - G), (sx * (W / 2 - G / 2), 0, (H - G) / 2), m_mad, bisel=0.008)
    caja('base', (W - 2 * G, D - 0.04, G), (0, 0, 0.05), m_mad, bisel=0.006)
    caja('zocalo', (W - 2 * G, 0.03, 0.05), (0, -D / 2 + 0.04, 0.025), m_mad, bisel=0.006)
    caja('estante', (W - 2 * G, D - 0.04, 0.025), (0, 0, 0.33), m_mad, bisel=0.006)
    caja('fondo', (W - 2 * G, 0.015, H - G - 0.05), (0, D / 2 - 0.02, (H - G + 0.05) / 2), m_fondo)
    # libros: lomos de colores, alturas distintas, uno caído
    colores = ['#e48f78', '#6fc0a8', '#f2c46d', '#8fa6d9', '#c98fbf', '#f3dfc0']
    mats = [material(f'libro_{i}', c, 0.8) for i, c in enumerate(colores)]
    x = -W / 2 + G + 0.02
    for i, (ancho, alto) in enumerate([(0.05, 0.22), (0.04, 0.19), (0.06, 0.24), (0.045, 0.2)]):
        caja(f'libro_a{i}', (ancho, 0.26, alto), (x + ancho / 2, 0.02, 0.345 + alto / 2), mats[i], bisel=0.006)
        x += ancho + 0.006
    caja('libro_caido', (0.2, 0.24, 0.045), (W / 2 - G - 0.13, 0.02, 0.345 + 0.0225), mats[4], bisel=0.006)
    x = -W / 2 + G + 0.03
    for i, (ancho, alto) in enumerate([(0.06, 0.2), (0.05, 0.22)]):
        caja(f'libro_b{i}', (ancho, 0.26, alto), (x + ancho / 2, 0.02, 0.065 + alto / 2), mats[(i + 3) % 6], bisel=0.006)
        x += ancho + 0.006
    caja('caja_abajo', (0.2, 0.26, 0.14), (W / 2 - G - 0.12, 0.02, 0.065 + 0.07), mats[5], bisel=0.01)
    exportar('repisa')


# ───────────────────────────── Alfombra ovalada ─────────────────────────────
def alfombra():
    escena_nueva()
    L, F, E = 1.16, 0.58, 0.012
    anillos = ['#c8714b', '#f3dfc0', '#e8a07c', '#f3dfc0', '#6fc0a8', '#f6eedd', '#e8a07c', '#f6eedd']
    def f(x, y):
        u, v = (x + 0.5) / 48 * 2 - 1, (y + 0.5) / 24 * 2 - 1
        r = math.sqrt(u * u + v * v)
        k = min(len(anillos) - 1, int((1 - r) * len(anillos) * 1.25)) if r < 1 else 0
        trenza = (x + y) % 3 == 0 and k % 2 == 0
        c = anillos[max(0, k)]
        return '#b8663f' if trenza and c == '#c8714b' else c
    img = imagen('alfombra_trenza', 48, 24, f)
    m = material('alfombra_trenza', rugosidad=1.0, imagen=img)
    o = torno('alfombra', [(0.0, 0.0), (0.5, 0.0), (0.5, E), (0.0, E)], m, lados=40)
    o.scale = (L, F, 1); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    uv_arriba(o, -L / 2, L / 2, -F / 2, F / 2)
    for p in o.data.polygons:
        p.use_smooth = False
    exportar('alfombra_basica')


# ───────────────────────────── Planta chica ─────────────────────────────
def planta():
    escena_nueva()
    m_greda = material('maceta_greda', '#c8714b', 0.8)
    m_borde = material('maceta_borde', '#d9875e', 0.8)
    m_tierra = material('maceta_tierra', '#5a3a2a', 1.0)
    m_hoja = material('planta_hoja', '#5fae5a', 0.6)
    m_hoja2 = material('planta_hoja_clara', '#8fd16a', 0.6)
    torno('maceta', [(0.0, 0.0), (0.045, 0.0), (0.058, 0.075), (0.0, 0.075)], m_greda, lados=20)
    torno('maceta_borde', [(0.0, 0.07), (0.064, 0.07), (0.066, 0.095), (0.0, 0.095)], m_borde, lados=20)
    torno('tierra', [(0.0, 0.0955), (0.056, 0.0955)], m_tierra, lados=20, tapas=False)
    # hojas: gotas aplastadas que salen del centro hacia arriba y afuera (como una suculenta grande / pilea)
    hojas = [(0, 0.0, 0.11, 0.045), (72, 0.42, 0.075, 0.05), (144, 0.42, 0.075, 0.05), (216, 0.42, 0.075, 0.05), (288, 0.42, 0.075, 0.05),
             (36, 0.95, 0.05, 0.045), (180, 0.95, 0.05, 0.045)]
    for i, (rumbo, abre, alto, r) in enumerate(hojas):
        a = math.radians(rumbo)
        dx, dy = math.cos(a) * math.sin(abre) * 0.06, math.sin(a) * math.sin(abre) * 0.06
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=14, ring_count=8, location=(dx, dy, 0.1 + alto))
        o = bpy.context.object; o.name = f'hoja_{i}'
        o.scale = (1, 0.35, 1.15)
        o.rotation_euler = (abre * 0.9, 0, a + math.pi / 2)
        o.data.materials.append(m_hoja2 if i in (0, 5) else m_hoja); suavizar(o, 70)
    exportar('planta_chica')


# ───────────────────────────── Cuadro ─────────────────────────────
def cuadro():
    escena_nueva()
    W, H, D, M = 0.42, 0.34, 0.03, 0.035             # ancho, alto, grosor y ancho del marco
    def paisaje(x, y):                               # 24 x 18: cielo, sol, cerros y un caminito
        if (x - 17) ** 2 + (y - 5) ** 2 <= 5:
            return '#ffd98a'
        if y < 9:
            return '#bfe3f0' if y < 5 else '#d9eef0'
        cerro1 = 9 + int(2.2 * math.sin((x + 2) / 3.5))
        if y < cerro1 + 1 and y >= cerro1 - 1 and y < 12:
            return '#8fbf7a'
        if y < 12:
            return '#d9eef0' if y < cerro1 - 1 else '#8fbf7a'
        if abs(x - 11 - (y - 12) * 0.9) < 1.2 + (y - 12) * 0.25:
            return '#f3dfc0'
        return '#6fae5f' if (x * 3 + y) % 7 else '#5f9f52'
    m_tela = material('cuadro_paisaje', rugosidad=0.9, imagen=imagen('cuadro_paisaje', 24, 18, paisaje))
    m_marco = material('cuadro_marco', MADERA_O, 0.6)
    t = caja('lienzo', (W - 2 * M + 0.004, 0.006, H - 2 * M + 0.004), (0, -0.004, H / 2), m_tela)
    uv_frente(t, -(W - 2 * M) / 2, (W - 2 * M) / 2, M, H - M)
    for nombre, tam, c in (('marco_ar', (W, D, M), (0, 0, H - M / 2)), ('marco_ab', (W, D, M), (0, 0, M / 2)),
                           ('marco_iz', (M, D, H - 2 * M), (-W / 2 + M / 2, 0, H / 2)), ('marco_de', (M, D, H - 2 * M), (W / 2 - M / 2, 0, H / 2))):
        caja(nombre, tam, (c[0], c[1] + D / 2 - 0.006, c[2]), m_marco, bisel=0.006)
    exportar('cuadro')


# ───────────────────────────── Baúl ─────────────────────────────
def baul():
    escena_nueva()
    W, D, H, T = 0.50, 0.46, 0.32, 0.09              # ancho, fondo, alto total, alto de la tapa
    TAB = tablas_img('baul_tabla', 20, 16, ['#b97a4a', '#c4875a'], '#8a5534', 4)
    m_cuerpo = material('baul_tabla', rugosidad=0.75, imagen=TAB)
    m_tapa = material('baul_tapa', '#c4875a', 0.7)
    m_laton = material('baul_laton', '#d8a94a', 0.35)
    m_banda = material('baul_banda', '#8a5534', 0.7)
    c = caja('cuerpo', (W, D, H - T), (0, 0, (H - T) / 2), m_cuerpo, bisel=0.012)
    uv_frente(c, -W / 2, W / 2, 0, H - T)
    caja('tapa', (W + 0.02, D + 0.02, T), (0, 0, H - T / 2), m_tapa, bisel=0.025, segmentos=4)
    for sx in (-1, 1):
        caja(f'banda_{sx}', (0.035, D + 0.026, H - 0.01), (sx * W * 0.28, 0, (H - 0.01) / 2 + 0.002), m_banda, bisel=0.006)
        for sz in (0.03, H - T - 0.03):
            caja(f'esquina_{sx}_{sz:.2f}', (0.05, 0.05, 0.05), (sx * (W / 2 - 0.015), -D / 2 + 0.015, sz), m_laton, bisel=0.008)
    caja('chapa', (0.07, 0.02, 0.08), (0, -D / 2 - 0.012, H - T + 0.005), m_laton, bisel=0.01)
    exportar('baul')


silla(); repisa(); alfombra(); planta(); cuadro(); baul()
