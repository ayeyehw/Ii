# El taller del armero en Blender (Cycles), con los mismos materiales, luz y cámara que la fragua de Bruni (art/fragua/fragua3d.py).
# Uso: blenv/bin/python taller3d.py <pieza> <carpeta> <cuadros>   pieza: mesa (mesa con planos) | impresora (sacadora láser)
import bpy, sys, math, os, random
_aqui = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(_aqui, '..', 'fragua', 'fragua3d.py')).read().split("if P == 'horno':")[0]
exec(_src)  # escena, cámara, materiales y piezas de la fragua
ACERO = mat('acero', (0.36, 0.38, 0.47), 0.3, metal=0.9); OSCURO = mat('oscuro', (0.1, 0.11, 0.16), 0.5, metal=0.6)
LATON = mat('laton', (0.82, 0.66, 0.28), 0.3, metal=1.0)
PLANO = mat('plano', (0.08, 0.22, 0.5), 0.8, emit=(0.1, 0.3, 0.7), fuerza=0.12)
TIZA = mat('tiza', (0.9, 0.95, 1.0), 0.6, emit=(0.85, 0.95, 1.0), fuerza=0.35)
CHAPA = mat('chapa', (0.55, 0.58, 0.66), 0.4, metal=0.6); CAVIDAD = mat('cavidad', (0.02, 0.05, 0.07), 0.9, emit=(0.05, 0.25, 0.3), fuerza=0.3)
VIDRIO = mat('vidrio', (0.05, 0.12, 0.16), 0.1, emit=(0.1, 0.45, 0.5), fuerza=0.25)
CIAN = mat('cian', (0.1, 0.5, 0.5), 0.3, emit=(0.4, 1.0, 0.95), fuerza=2.0)
SALITRE = mat('salitre', (0.95, 0.92, 0.84), 0.6); CALAMINA = mat('calamina', (0.4, 0.8, 0.35), 0.3, emit=(0.5, 1.0, 0.4), fuerza=0.3)
def luzroja(i): return mat(f'laser{i}', (0.3, 0.02, 0.02), 1.0, emit=(1.0, 0.15, 0.12), fuerza=4.0)
if P == 'mesa':  # 52x44 px: mesa de dibujo con el tablero inclinado hacia ti (los planos se leen), lámpara, rollos y una caja de minerales
    encuadre(52, 44, (26, 41), 20); luces()
    caja((0, 0.1, 0.62), (1.7, 0.85, 0.07), MADERA, bev=0.02)                     # repisa
    for sx in (-0.78, 0.78):
        for sy in (-0.28, 0.45): caja((sx, sy, 0.3), (0.07, 0.07, 0.6), ACERO, bev=0)
    caja((0, 0.45, 0.18), (1.5, 0.05, 0.05), ACERO, bev=0)                        # travesaño
    tab = caja((0, 0.05, 1.02), (1.5, 0.06, 0.95), MADERA, rot=(math.radians(-38), 0, 0), bev=0.02)   # el tablero inclinado
    caja((0, 0.0, 1.02), (1.36, 0.06, 0.82), PLANO, rot=(math.radians(-38), 0, 0), bev=0).location.y -= 0.035   # el plano (se dibuja encima en pixel)
    caja((0, -0.34, 0.68), (1.5, 0.05, 0.05), LATON, bev=0)                       # el tope de abajo, de latón
    cil((0.62, 0.3, 0.72), 0.07, 0.5, PLANO, rot=(0, math.pi / 2, 0.2), v=10)    # planos enrollados en la repisa
    cil((0.6, 0.12, 0.72), 0.06, 0.45, TIZA, rot=(0, math.pi / 2, -0.1), v=10)
    # lámpara de brazo
    cil((-0.7, 0.3, 0.68), 0.12, 0.05, OSCURO, v=12); caja((-0.82, 0.25, 1.0), (0.04, 0.04, 0.7), ACERO, rot=(0, -0.25, 0), bev=0)
    cil((-0.66, 0.0, 1.5), 0.14, 0.18, OSCURO, rot=(0.9, 0, 0), v=12, r2=0.05)
    bola((-0.66, -0.08, 1.42), 0.06, mat('foco', (1, 0.9, 0.6), 0.5, emit=(1, 0.85, 0.5), fuerza=6))
    l = bpy.data.lights.new('lampara', 'POINT'); l.energy = 6; l.color = (1, 0.85, 0.55); o = bpy.data.objects.new('lampara', l); o.location = (-0.5, -0.5, 1.4); sc.collection.objects.link(o)
    # caja de minerales bajo la mesa
    caja((0.3, -0.05, 0.17), (0.6, 0.45, 0.32), MADERA, bev=0.02)
    for i in range(6): cil((0.07 + i * 0.09, -0.1 + (i % 2) * 0.1, 0.38), 0.05, 0.22, SALITRE if i % 2 else CALAMINA, rot=(0.3 * (i % 3 - 1), 0.2, 0), v=6, r2=0.01)
    render('mesa')
elif P == 'impresora':  # 46x58 px: sacadora láser: armario de acero, tolva de minerales, ventana con el arma a medio hacer y el láser
    encuadre(52, 64, (26, 61), 20); luces()
    caja((0, 0.1, 0.8), (1.5, 0.95, 1.6), CHAPA, bev=0.05)                       # el armario
    caja((0, -0.385, 1.02), (1.0, 0.01, 0.66), CAVIDAD, bev=0)                    # el hueco de la ventana
    for (x, z, w, h) in ((0, 1.37, 1.12, 0.06), (0, 0.67, 1.12, 0.06), (-0.54, 1.02, 0.06, 0.72), (0.54, 1.02, 0.06, 0.72)):
        caja((x, -0.42, z), (w, 0.04, h), OSCURO, bev=0)                          # el marco
    l = bpy.data.lights.new('dentro', 'POINT'); l.energy = 6; l.color = (0.4, 1.0, 0.95); o = bpy.data.objects.new('dentro', l); o.location = (0, -0.6, 1.0); sc.collection.objects.link(o)
    for z in (0.12, 1.62): caja((0, -0.37, z), (1.52, 0.04, 0.06), LATON, bev=0)  # zócalos de latón
    caja((0, -0.42, 0.4), (0.9, 0.12, 0.08), OSCURO, rot=(0.25, 0, 0), bev=0.01)  # bandeja de salida
    for i in range(3): caja((0.62, -0.38, 0.28 + i * 0.09), (0.18, 0.02, 0.035), OSCURO, bev=0)  # rejilla
    for i, c in enumerate(((0.3, 1.0, 0.5), (1.0, 0.8, 0.3), (1.0, 0.2, 0.2))):  # luces del panel
        bola((-0.55 + i * 0.14, -0.42, 0.3), 0.05, mat(f'luz{i}', c, 0.5, emit=c, fuerza=3))
    cil((0, 0.1, 1.82), 0.55, 0.42, ACERO, v=4, r2=0.18).rotation_euler = (0, 0, math.pi / 4)  # tolva
    for i in range(5): cil((-0.2 + i * 0.1, 0.05 + (i % 2) * 0.08, 2.05), 0.05, 0.2, SALITRE if i % 2 else CALAMINA, rot=(0.25 * (i % 3 - 1), 0.15, 0), v=6, r2=0.01)
    cil((0.85, 0.2, 0.45), 0.04, 0.9, OSCURO, rot=(0.3, 0, 0), v=8)               # cable
    piezas = []
    for f in range(N):
        for o in piezas: bpy.data.objects.remove(o)
        piezas = []
        k = f / max(1, N - 1); xl = -0.35 + 0.7 * (0.5 - 0.5 * math.cos(k * math.pi))
        # el arma a medio hacer: se va llenando de luz cian de izquierda a derecha
        hecho = -0.38 + 0.76 * k
        for (x0, x1, z, h) in ((-0.38, 0.38, 1.02, 0.08), (-0.25, 0.1, 0.94, 0.1), (-0.3, -0.18, 0.82, 0.16)):
            xa = x0; xb = min(x1, hecho)
            if xb > xa: piezas.append(caja(((xa + xb) / 2, -0.4, z), (xb - xa, 0.02, h), CIAN, bev=0))
            if x1 > max(xa, xb): piezas.append(caja(((max(xa, xb) + x1) / 2, -0.4, z), (x1 - max(xa, xb), 0.02, h), mat('gris%d' % len(piezas), (0.25, 0.3, 0.35), 0.5), bev=0))
        piezas.append(caja((0, -0.41, 1.3), (0.95, 0.02, 0.04), ACERO, bev=0))      # riel
        piezas.append(caja((xl, -0.42, 1.25), (0.14, 0.03, 0.09), LATON, bev=0.01))  # cabezal
        lr = luzroja(f); piezas.append(caja((xl, -0.42, 1.12), (0.03, 0.01, 0.2), lr, bev=0))  # el rayo
        piezas.append(bola((xl, -0.42, 1.03), 0.045, lr))
        render(f'impresora_{f}')
elif P == 'cajas':  # 34x34 px: cajas de madera apiladas con esquinas de latón y una lona encima
    encuadre(34, 34, (17, 31), 20); luces()
    def cajon(loc, t):
        caja(loc, (t, t, t), MADERA, bev=0.02)
        for dx in (-1, 1):
            for dz in (-1, 1): caja((loc[0] + dx * t / 2, loc[1] - t / 2, loc[2] + dz * t / 2), (0.08, 0.02, 0.08), LATON, bev=0)
        caja((loc[0], loc[1] - t / 2 - 0.005, loc[2]), (t * 0.9, 0.01, 0.05), mat('tabla%d' % len(loc), (0.22, 0.12, 0.06), 0.8), bev=0)
    cajon((-0.3, 0, 0.3), 0.6); cajon((0.38, 0.05, 0.25), 0.5); cajon((-0.2, 0.05, 0.88), 0.55)
    caja((-0.15, 0.0, 1.18), (0.7, 0.62, 0.04), mat('lona', (0.42, 0.38, 0.24), 0.9, ruido=0.3, escala=10), rot=(0, 0.08, 0.1), bev=0.02)
    render('cajas')
elif P == 'barril':  # 22x28 px: barril de aceite de acero, con su franja de peligro y una mancha
    encuadre(22, 28, (11, 25), 20); luces()
    cil((0, 0, 0.45), 0.36, 0.9, mat('azulado', (0.18, 0.28, 0.42), 0.4, metal=0.7), v=14)
    for z in (0.2, 0.7): cil((0, 0, z), 0.375, 0.05, ACERO, v=14)
    cil((0, 0, 0.45), 0.372, 0.1, mat('amarillo', (0.9, 0.7, 0.15), 0.5), v=14)
    cil((0, 0, 0.905), 0.33, 0.01, OSCURO, v=14); cil((0.15, -0.1, 0.91), 0.05, 0.02, ACERO, v=8)
    render('barril')
elif P == 'chatarra':  # 30x22 px: montón de chatarra: engranajes, planchas, un tubo y un ojo de robot viejo
    encuadre(30, 22, (15, 20), 20); luces()
    RR = random.Random(8)
    for i in range(7): caja((RR.uniform(-0.5, 0.5), RR.uniform(-0.2, 0.2), 0.06 + i * 0.03), (RR.uniform(0.25, 0.45), RR.uniform(0.2, 0.35), 0.04), ACERO if i % 2 else OSCURO, rot=(RR.uniform(-0.3, 0.3), RR.uniform(-0.3, 0.3), RR.uniform(0, 3)), bev=0.01)
    for (x, r) in ((-0.3, 0.2), (0.3, 0.16)):
        g = cil((x, -0.15, 0.3), r, 0.05, LATON, rot=(math.pi / 2 - 0.3, 0, 0), v=12)
        for k in range(8): caja((x + math.cos(k / 8 * 2 * math.pi) * r, -0.17, 0.3 + math.sin(k / 8 * 2 * math.pi) * r), (0.06, 0.05, 0.06), LATON, bev=0)
    cil((0.05, 0.1, 0.22), 0.06, 0.8, COBRE, rot=(0, math.pi / 2, 0.4), v=10)
    bola((0.0, -0.25, 0.2), 0.09, CIAN)
    render('chatarra')
elif P == 'poste':  # 22x40 px: poste de carga con carrete de cable y una luz; el cable de Remache sale de aquí
    encuadre(22, 40, (11, 37), 20); luces()
    cil((0, 0, 0.06), 0.3, 0.12, OSCURO, v=10)
    caja((0, 0, 0.8), (0.2, 0.2, 1.5), ACERO, bev=0.02)
    caja((0, -0.11, 1.1), (0.14, 0.02, 0.24), OSCURO, bev=0)
    bola((0, -0.12, 1.15), 0.05, mat('verde', (0.3, 1, 0.5), 0.5, emit=(0.3, 1, 0.5), fuerza=3))
    cil((0, 0, 1.6), 0.14, 0.1, LATON, v=12); bola((0, 0, 1.72), 0.08, mat('foco2', (1, 0.8, 0.4), 0.4, emit=(1, 0.8, 0.4), fuerza=4))
    cil((0.0, -0.2, 0.45), 0.22, 0.16, mat('carrete', (0.32, 0.18, 0.1), 0.8), rot=(math.pi / 2, 0, 0), v=14)
    cil((0.0, -0.21, 0.45), 0.17, 0.17, mat('cable', (0.08, 0.08, 0.1), 0.6), rot=(math.pi / 2, 0, 0), v=14)
    render('poste')
print('listo')
