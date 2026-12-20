# Cañas de pescar modeladas en Blender (Cycles) y renderizadas para bajarlas a pixel.
# Uso: blenv/bin/python modelar.py <bambu|suerte> <carpeta> [icono|mano]
import bpy, sys, math, os
K, OUT, MODO = sys.argv[-3], sys.argv[-2], sys.argv[-1]
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
def mat(n, rgb, rough=0.5, metal=0.0, emit=None, fuerza=0.0, coat=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = fuerza
    return m
RAIZ = bpy.data.objects.new('raiz', None); sc.collection.objects.link(RAIZ)
PIEZAS = []
def pieza(o, m):
    o.data.materials.append(m); o.parent = RAIZ; PIEZAS.append(o); return o
def tubo(n, x0, x1, r0, r1, m, v=12):  # a lo largo de X
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r0, radius2=r1, depth=x1 - x0, location=((x0 + x1) / 2, 0, 0), rotation=(0, math.pi / 2, 0))
    o = bpy.context.object; o.name = n; bpy.ops.object.shade_smooth(); return pieza(o, m)
def anillo(n, x, r, g, m):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=g, location=(x, 0, 0), rotation=(0, math.pi / 2, 0), major_segments=16, minor_segments=6)
    o = bpy.context.object; o.name = n; bpy.ops.object.shade_smooth(); return pieza(o, m)
def bola(n, loc, r, m, esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=12, ring_count=8); o = bpy.context.object; o.name = n; o.scale = esc
    bpy.ops.object.shade_smooth(); return pieza(o, m)
def caja(n, loc, dim, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = n; o.scale = dim; return pieza(o, m)
L = 2.2  # largo de la caña (unidades); el puño va en x=0
if K == 'bambu':
    caña, nudo = mat('bambu', (0.62, 0.52, 0.25), 0.45), mat('nudo', (0.36, 0.42, 0.14), 0.5)
    verde = mat('verde', (0.30, 0.55, 0.18), 0.5); cuerda = mat('cuerda', (0.55, 0.40, 0.25), 0.9); madera = mat('carrete', (0.35, 0.2, 0.1), 0.6)
    tubo('vara', -0.35, L * 0.75, 0.10, 0.055, caña); tubo('punta', L * 0.75, L, 0.055, 0.03, verde)
    for i, x in enumerate((0.25, 0.7, 1.1, 1.45)): anillo(f'nudo{i}', x, 0.1 - x * 0.02, 0.022, nudo)
    for i in range(6): anillo(f'cu{i}', -0.3 + i * 0.05, 0.105, 0.018, cuerda)  # el mango envuelto en cuerda
    tubo('ejec', -0.02, 0.02, 0.06, 0.06, madera)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.15, depth=0.06, location=(0.05, 0, -0.19), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, madera)  # carrete
    bpy.ops.mesh.primitive_torus_add(major_radius=0.15, minor_radius=0.025, location=(0.05, -0.035, -0.19), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, nudo)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.05, depth=0.08, location=(0.05, -0.02, -0.19), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, cuerda)
    caja('brazo', (0.12, -0.06, -0.15), (0.13, 0.02, 0.025), madera, rot=(0, 0.6, 0)); bola('manija', (0.18, -0.08, -0.1), 0.03, cuerda)
    for k, (dx, a) in enumerate(((1.7, 0.6), (1.78, 1.0))):  # una ramita con hojas cerca de la punta
        caja(f'hojita{k}', (dx + 0.08, 0, 0.12 + k * 0.03), (0.2, 0.01, 0.05), verde, rot=(0, -a, 0))
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, cuerda).location.z = -0.07
elif K == 'suerte':  # la de la suerte: laca roja con bandas de oro, carrete dorado, un trébol y un cascabel colgando de la punta
    laca = mat('laca', (0.55, 0.04, 0.06), 0.25, coat=1.0); oro = mat('oro', (1.0, 0.72, 0.25), 0.25, metal=1.0)
    negro = mat('mango', (0.08, 0.05, 0.06), 0.6); trebol = mat('trebol', (0.14, 0.62, 0.2), 0.4, emit=(0.3, 1.0, 0.35), fuerza=0.15)
    tubo('vara', -0.35, L, 0.1, 0.03, laca)
    tubo('mango', -0.35, 0.08, 0.115, 0.11, negro)
    for i, x in enumerate((-0.33, 0.08, 0.6, 1.2, 1.75, L - 0.04)): anillo(f'banda{i}', x, 0.105 - x * 0.03, 0.025, oro)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.17, depth=0.07, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, oro)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.1, depth=0.09, location=(0.05, -0.01, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, laca)
    caja('brazo', (0.13, -0.07, -0.15), (0.15, 0.02, 0.03), oro, rot=(0, 0.6, 0)); bola('manija', (0.2, -0.09, -0.1), 0.035, negro)
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, oro).location.z = -0.07
    for k in range(4):  # el trébol colgando de un hilito, cerca de la punta: cuatro corazones abiertos
        a = k * math.pi / 2 + math.pi / 4; bola(f'hoja{k}', (L - 0.15 + 0.095 * math.cos(a), -0.02, -0.36 + 0.095 * math.sin(a)), 0.06, trebol, (1, 0.35, 1))
    bola('centro', (L - 0.15, -0.05, -0.36), 0.025, oro)
    caja('hilito', (L - 0.15, 0, -0.17), (0.012, 0.012, 0.22), oro)
    bola('cascabel', (L - 0.35, 0.03, -0.2), 0.055, oro)
elif K == 'hueso':  # huesos encajados, mango de cuero y un carrete hecho de vértebra
    hueso = mat('hueso', (0.86, 0.80, 0.66), 0.6); hueso2 = mat('hueso2', (0.7, 0.62, 0.48), 0.7); cuero = mat('cuero', (0.28, 0.14, 0.08), 0.8)
    for i, (x0, x1, r0, r1) in enumerate(((-0.35, 0.5, 0.1, 0.085), (0.5, 1.2, 0.08, 0.065), (1.2, 1.8, 0.062, 0.048), (1.8, L, 0.045, 0.03))):
        tubo(f'h{i}', x0, x1, r0, r1, hueso); bola(f'nudo{i}', (x1, 0, 0), r1 * 1.6, hueso2)
    for i in range(6): anillo(f'cu{i}', -0.3 + i * 0.05, 0.11, 0.02, cuero)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.16, depth=0.07, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, hueso2)
    for k in range(5): a_ = k * 2 * math.pi / 5; bola(f'pua{k}', (0.05 + 0.18 * math.cos(a_), -0.02, -0.2 + 0.18 * math.sin(a_)), 0.035, hueso)
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, hueso2).location.z = -0.07
elif K == 'farol':  # madera oscura con bandas de bronce y un farolito de papel colgando que alumbra
    madera = mat('madera', (0.22, 0.12, 0.07), 0.5, coat=0.4); bronce = mat('bronce', (0.85, 0.55, 0.25), 0.3, metal=1.0)
    papel = mat('papel', (1.0, 0.55, 0.2), 0.8, emit=(1.0, 0.5, 0.12), fuerza=1.1); negro = mat('negro', (0.05, 0.04, 0.04), 0.6)
    tubo('vara', -0.35, L, 0.1, 0.03, madera); tubo('mango', -0.35, 0.08, 0.115, 0.11, negro)
    for i, x in enumerate((-0.33, 0.08, 0.8, 1.6, L - 0.04)): anillo(f'b{i}', x, 0.105 - x * 0.03, 0.022, bronce)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.16, depth=0.07, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, bronce)
    caja('hilito', (L - 0.12, 0, -0.14), (0.012, 0.012, 0.2), negro)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.09, depth=0.18, location=(L - 0.12, 0, -0.33)); pieza(bpy.context.object, papel)
    for z in (-0.235, -0.425): bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.1, depth=0.025, location=(L - 0.12, 0, z)); pieza(bpy.context.object, negro)
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, bronce).location.z = -0.07
elif K == 'runa':  # caña de piedra azul oscura con anillos de runas que brillan celeste
    piedra = mat('piedra', (0.12, 0.13, 0.28), 0.45, coat=0.3); runa = mat('runa', (0.2, 0.9, 1.0), 0.3, emit=(0.2, 0.8, 1.0), fuerza=1.3)
    plata = mat('plata', (0.75, 0.78, 0.85), 0.25, metal=1.0)
    tubo('vara', -0.35, L, 0.1, 0.03, piedra)
    for i, x in enumerate((0.3, 0.75, 1.2, 1.65, 2.05)): anillo(f'r{i}', x, 0.1 - x * 0.03, 0.02, runa)
    for i, x in enumerate((-0.34, 0.1)): anillo(f'p{i}', x, 0.11, 0.025, plata)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.17, depth=0.07, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, plata)
    bola('gema', (0.05, -0.05, -0.2), 0.06, runa)
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, plata).location.z = -0.07
elif K == 'fragua':  # hierro forjado con remaches; la punta sigue al rojo vivo
    hierro = mat('hierro', (0.22, 0.22, 0.26), 0.4, metal=0.9); cobre = mat('cobre', (0.85, 0.42, 0.22), 0.3, metal=1.0)
    rojo = mat('rojo', (0.6, 0.1, 0.02), 0.5, emit=(1.0, 0.25, 0.04), fuerza=1.4); amarillo = mat('amarillo', (1, 0.7, 0.2), 0.5, emit=(1.0, 0.6, 0.15), fuerza=1.8)
    tubo('vara', -0.35, 1.5, 0.1, 0.055, hierro); tubo('roja', 1.5, 1.95, 0.055, 0.042, rojo); tubo('punta', 1.95, L, 0.042, 0.03, amarillo)
    for i, x in enumerate((-0.3, 0.1, 0.5, 0.9, 1.3)): anillo(f'c{i}', x, 0.105 - x * 0.03, 0.022, cobre)
    for i, x in enumerate((0.3, 0.7, 1.1)): bola(f'rem{i}', (x, -0.07, 0.03), 0.025, cobre)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.17, depth=0.08, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, cobre)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.07, depth=0.1, location=(0.05, -0.01, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, rojo)
    for i, x in enumerate((0.9, 1.4)): anillo(f'guia{i}', x, 0.05, 0.012, cobre).location.z = -0.07
elif K == 'escarcha':  # hielo de Jötunheim: caña de cristal celeste con púas de escarcha
    hielo = mat('hielo', (0.55, 0.8, 0.95), 0.1, coat=1.0, emit=(0.4, 0.7, 1.0), fuerza=0.4); escarcha = mat('escarcha', (0.92, 0.97, 1.0), 0.3)
    plata = mat('plata', (0.7, 0.75, 0.85), 0.2, metal=1.0); azul = mat('azul', (0.1, 0.2, 0.45), 0.5)
    tubo('vara', -0.35, L, 0.1, 0.03, hielo); tubo('mango', -0.35, 0.08, 0.115, 0.11, azul)
    for i, x in enumerate((0.35, 0.8, 1.25, 1.7, 2.05)):
        for s_ in (1, -1):
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.035, radius2=0, depth=0.16, location=(x, 0, s_ * (0.11 - x * 0.03)), rotation=(0 if s_ > 0 else math.pi, 0.35, 0)); pieza(bpy.context.object, escarcha)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.16, depth=0.07, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, plata)
    bola('cristal', (0.05, -0.05, -0.2), 0.06, hielo)
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, plata).location.z = -0.07
elif K == 'trueno':  # azul de tormenta con un rayo amarillo que la recorre
    noche = mat('noche', (0.06, 0.08, 0.22), 0.35, coat=0.6); rayo = mat('rayo', (1.0, 0.85, 0.2), 0.3, emit=(1.0, 0.8, 0.2), fuerza=1.3)
    plata = mat('plata', (0.75, 0.78, 0.85), 0.25, metal=1.0)
    tubo('vara', -0.35, L, 0.1, 0.03, noche)
    for i in range(9):
        x = 0.15 + i * 0.22; z = (0.085 - x * 0.025) * (1 if i % 2 else -0.2)
        caja(f'z{i}', (x, -0.06, z), (0.2, 0.02, 0.025), rayo, rot=(0, 0.55 if i % 2 else -0.55, 0))
    for i, x in enumerate((-0.33, 0.08)): anillo(f'p{i}', x, 0.11, 0.025, plata)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.16, depth=0.07, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, plata)
    caja('rayito', (0.05, -0.05, -0.2), (0.16, 0.02, 0.035), rayo, rot=(0, 0.9, 0))
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, plata).location.z = -0.07
elif K == 'suenos':  # lila con estrellitas, una luna menguante en la punta y un carrete de nube
    lila = mat('lila', (0.55, 0.45, 0.85), 0.35, coat=0.6); rosa = mat('rosa', (1.0, 0.65, 0.8), 0.4); nube = mat('nube', (0.95, 0.95, 1.0), 0.8)
    luna = mat('luna', (1.0, 0.92, 0.6), 0.3, emit=(1.0, 0.85, 0.45), fuerza=0.9)
    tubo('vara', -0.35, L, 0.1, 0.03, lila)
    for i, x in enumerate((-0.33, 0.08, 0.7, 1.3, 1.9)): anillo(f'r{i}', x, 0.105 - x * 0.03, 0.022, rosa)
    for k in range(5): bola(f'nb{k}', (0.05 + 0.1 * math.cos(k * 1.26), -0.02, -0.2 + 0.08 * math.sin(k * 1.26)), 0.09, nube)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.11, minor_radius=0.035, location=(L + 0.05, 0, 0.05), rotation=(math.pi / 2, 0, 0)); o = pieza(bpy.context.object, luna)
    bola('sombra', (L + 0.1, -0.03, 0.09), 0.1, lila)
    for i, x in enumerate((0.5, 1.1, 1.6)): bola(f'est{i}', (x, -0.08, 0.02), 0.03, luna)
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, rosa).location.z = -0.07
elif K == 'luna':  # negra con espinas y bandas carmesí; de la punta cuelga un ojo rojo
    negro = mat('negro', (0.04, 0.03, 0.05), 0.4, coat=0.4); carmesi = mat('carmesi', (0.6, 0.03, 0.06), 0.3, emit=(0.8, 0.05, 0.08), fuerza=1.2)
    ojo = mat('ojo', (0.95, 0.9, 0.85), 0.3); iris = mat('iris', (0.9, 0.05, 0.08), 0.2, emit=(1.0, 0.08, 0.08), fuerza=1.1); pupila = mat('pupila', (0, 0, 0), 0.3)
    tubo('vara', -0.35, L, 0.1, 0.03, negro)
    for i, x in enumerate((-0.33, 0.08, 0.7, 1.3, 1.9)): anillo(f'r{i}', x, 0.105 - x * 0.03, 0.02, carmesi)
    for i, x in enumerate((0.4, 0.95, 1.5)):
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.03, radius2=0, depth=0.14, location=(x, 0, 0.11 - x * 0.03), rotation=(0, 0.5, 0)); pieza(bpy.context.object, negro)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.16, depth=0.07, location=(0.05, 0, -0.2), rotation=(math.pi / 2, 0, 0)); pieza(bpy.context.object, carmesi)
    caja('hilito', (L - 0.15, 0, -0.16), (0.012, 0.012, 0.22), carmesi)
    bola('ojo', (L - 0.15, 0, -0.38), 0.13, ojo); bola('iris', (L - 0.15, -0.1, -0.38), 0.075, iris); bola('pupila', (L - 0.15, -0.15, -0.38), 0.03, pupila, (1, 1, 1.8))
    for i, x in enumerate((0.9, 1.5, 2.0)): anillo(f'guia{i}', x, 0.05, 0.012, carmesi).location.z = -0.07
# luces: luz cálida arriba a la izquierda, contraluz fría
def luz(n, loc, e, col, tam=1.0):
    l = bpy.data.lights.new(n, 'AREA'); l.energy = e; l.color = col; l.size = tam; o = bpy.data.objects.new(n, l); o.location = loc
    sc.collection.objects.link(o); o.rotation_euler = (0, 0, 0); c = o.constraints.new('TRACK_TO'); c.target = RAIZ; return o
luz('key', (-2, -3, 3), 260, (1.0, 0.88, 0.7), 2); luz('rim', (3, 2, 1), 120, (0.55, 0.7, 1.0), 2); luz('fill', (0, -4, -1), 40, (0.6, 0.55, 0.8), 3)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0.25
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.rotation_euler = (math.pi / 2, 0, 0); cam.location = (0, -6, 0)
# todo en una sola malla, para que la curva sea una sola desde el puño hasta la punta
bpy.ops.object.select_all(action='DESELECT')
for o in PIEZAS: o.select_set(True)
bpy.context.view_layer.objects.active = PIEZAS[0]
for o in PIEZAS: o.parent = None
bpy.ops.object.join(); CANA = bpy.context.object; bpy.context.scene.cursor.location = (0, 0, 0); bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); CANA.parent = RAIZ
md = CANA.modifiers.new('doblar', 'SIMPLE_DEFORM'); md.deform_method = 'BEND'; md.deform_axis = 'Y'; md.angle = 0
def doblar(a): CANA.modifiers['doblar'].angle = a
if MODO == 'icono':  # vista lucida en diagonal, grande
    sc.render.resolution_x = sc.render.resolution_y = 640; cam.data.ortho_scale = 2.6; cam.location = (0.72, -6, 0.62)
    RAIZ.rotation_euler = (0, -math.radians(40), 0); doblar(math.radians(float(os.environ.get('DOB', '14'))))
    sc.render.filepath = f'{OUT}/icono.png'; bpy.ops.render.render(write_still=True)
else:  # en la mano: 9 ángulos x 4 curvas, puño al centro de un cuadro de 48 px (se renderiza a 8x)
    sc.render.resolution_x = sc.render.resolution_y = 384; cam.data.ortho_scale = 4.8; cam.location = (0, -6, 0)
    for bi, b in enumerate((0, 25, 55, 85)):
        doblar(-math.radians(b))
        for ai, ang in enumerate(range(15, 136, 15)):
            RAIZ.rotation_euler = (0, math.radians(ang) + math.pi, 0); doblar((1 if ang > 90 else -1) * math.radians(b))
            sc.render.filepath = f'{OUT}/m_{bi}_{ai}.png'; bpy.ops.render.render(write_still=True)
print('listo')
