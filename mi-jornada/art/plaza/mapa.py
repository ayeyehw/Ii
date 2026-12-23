# Todo lo que se para sobre el suelo de la Plaza: cómo se dibuja cada cosa (de día y de noche) y dónde va.
from plano import *
import edificios as E, puestos as P, juegos as G, salidas as S, cosas as C, fuente as F
arb = lambda *a, **k: (lambda n: [C.arbol(*a, **k)])
uno = lambda f, *a, **k: (lambda n: [f(*a, **k)])
SPR = {  # nombre: función(noche) que devuelve los cuadros
 'fragua': lambda n: [E.fragua(n)], 'casitas': lambda n: [E.casitas(n)], 'cafe': lambda n: [E.cafe(n)], 'quiosco': lambda n: [E.quiosco(n)], 'quioscoDuerme': lambda n: [E.quiosco(n, True)],
 'fuente': lambda n: [F.fuente(f, n) for f in range(F.NF)],
 'odeonPiso': lambda n: [G.odeon('piso', n)], 'odeonTecho': lambda n: [G.odeon('techo', n)],
 'carruselPiso': lambda n: [G.carrusel('piso', 0, n)], 'carruselEje': lambda n: [G.carrusel('eje', f, n) for f in range(8)], 'carruselTecho': lambda n: [G.carrusel('techo', f, n) for f in range(16)], 'montas': lambda n: [G.monta(i, n) for i in range(5)],
 'arcoMercadillo': lambda n: [S.mercadillo(n)], 'pergola': lambda n: [S.huerto(n)], 'arcoBosque': lambda n: [S.bosque(n)],
 'muneco': lambda n: [G.muneco('paja', g) for g in (0, 16, -11, 6)], 'pollo': lambda n: [G.muneco('pollo', g) for g in (0, 16, -11, 6)], 'diana': lambda n: [G.diana(g) for g in (0, 9, -6)], 'records': lambda n: [G.records()], 'armero': lambda n: [G.armero()],
 'partida': lambda n: [G.partida(n), G.partida(n, True)], 'meta': lambda n: [G.meta(f) for f in range(3)], 'corredoras': lambda n: [G.corredora(i, f) for i in range(4) for f in range(4)], 'valla': lambda n: [G.valla()], 'podio': lambda n: [G.podio()],
 'arbolRosa': arb('redondo', 'hojaR', 3), 'arbolVerde': arb('redondo', 'hoja', 7), 'arbolAncho': arb('ancho', 'hoja', 5), 'arbolOscuro': arb('ancho', 'hojaO', 9), 'arbolAlto': arb('alto', 'hojaO', 4), 'arbolRosaAncho': arb('ancho', 'hojaR', 8), 'arbolFruta': arb('redondo', 'hoja', 12, 'coral'), 'arbolNaranja': arb('redondo', 'hojaN', 6),
 'arbusto': lambda n: [C.arbusto('hoja', 2, 'rosa'), C.arbusto('hoja', 5, 'blanco'), C.arbusto('hojaO', 8, 'sol'), C.arbusto('hoja', 11, 'lila')],
 'farol': lambda n: [C.farol(n)], 'banca': lambda n: [C.banca('teal'), C.banca('coral')], 'maceton': lambda n: [C.maceton('hojaR'), C.maceton('hoja', 'sol', 3), C.maceton('hoja', 'coral', 5)],
 'mesa': lambda n: [C.mesa(), C.mesa('teal')], 'silla': lambda n: [C.silla(), C.silla('sol')], 'pizarra': uno(C.pizarra), 'globos': uno(C.globos), 'carreta': uno(C.carreta), 'farolito': lambda n: [C.farolito(n)], 'farolBajo': lambda n: [C.farol_bajo(n)], 'antorcha': lambda n: [C.antorcha(f, n) for f in range(4)], 'resbalin': uno(C.resbalin), 'hongoSalto': lambda n: [C.hongo_salto(f) for f in range(3)],
 'humo': lambda n: [C.humo(f) for f in range(6)], 'vapor': lambda n: [C.humo(f, 'blanco') for f in range(6)], 'mariposas': lambda n: [C.mariposa(f, m) for m in ('coral', 'sol', 'azul', 'lila') for f in (0, 1)], 'palomas': lambda n: [C.paloma(f, m) for m in ('bordillo', 'losaD') for f in range(4)],
}
for k in P.P: SPR[k] = (lambda k: lambda n: [P.puesto(k, True, n), P.puesto(k, False)])(k)
for i, (k, f) in enumerate(C.ROMPIBLES.items()): SPR[k] = (lambda f, i: lambda n: [f(), C.grieta(f(), i + 2), C.grieta(C.grieta(f(), i + 2), i + 22, 4)])(f, i)
# nombre, x, y y opciones: f cuadro, m espejo, z línea con que se ordena, s sin sombra
COSAS = [(k, x, y) for k, (x, y) in EDIFICIOS.items()] + [
 ('pergola', 42, 199), ('arcoBosque', 678, 200), ('arcoMercadillo', CX, 584), ('resbalin', 24, 256), ('hongoSalto', 694, 254),
 ('fuente', CX, MOS[1] + 32), ('odeonPiso', 158, 448, {'z': 390}), ('odeonTecho', 158, 448, {'z': 441}), ('carruselPiso', 562, 448, {'z': 390}), ('carruselTecho', 562, 448, {'z': 449}),
 ('quiosco', 668, 511), ('partida', 446, 575), ('meta', 622, 575), ('podio', 556, 507), ('records', 62, 516), ('armero', 262, 522), ('diana', 262, 560), ('muneco', 128, 547), ('pollo', 196, 547), ('antorcha', 30, 520), ('antorcha', 294, 524),
 ('farol', 240, 197), ('farol', 610, 196), ('farol', 314, 489), ('farol', 406, 489), ('farol', 70, 336), ('farol', 650, 336), ('farol', 238, 489), ('farol', 482, 489), ('farolBajo', 303, 203), ('farolBajo', 417, 203),
 ('maceton', 106, 460), ('maceton', 210, 460), ('banca', 276, 482), ('banca', 444, 482, {'f': 1}), ('globos', 510, 491), ('carreta', 188, 492), ('mesa', 458, 186), ('silla', 432, 184), ('silla', 484, 185, {'f': 1}), ('pizarra', 500, 170),
 ('barril', 248, 158), ('barril', 260, 163), ('cajon', 106, 163), ('calabaza', 100, 190), ('huevos', 607, 508), ('colmena', 676, 300), ('farolViejo', 312, 548), ('cajon', 412, 548), ('barril', 46, 552), ('barril', 64, 558), ('barril', 54, 566),
 ('arbolRosaAncho', 20, 330), ('arbolVerde', 16, 392), ('arbolRosa', 34, 444), ('arbolOscuro', 10, 500), ('arbolAncho', 702, 330), ('arbolRosa', 706, 394), ('arbolFruta', 688, 446), ('arbolAlto', 716, 480),
 ('arbusto', 112, 505), ('arbusto', 222, 505, {'f': 1}), ('arbusto', 312, 516, {'f': 3}), ('arbusto', 408, 516), ('arbusto', 484, 508, {'f': 2}), ('farolito', 320, 556), ('farolito', 400, 556), ('farolito', 320, 530), ('farolito', 400, 530)] + [
 (k, x, YP) for k, x in PUESTOS] + [('valla', 440 + i * 32, 586) for i in range(8)] + [('arbusto', 8 + i * 34, 600 - i % 2 * 3, {'f': i % 4}) for i in range(9)]
# luces: por cosa, [dx, dy, radio, color, fuerza]; el piso recibe un óvalo tibio
CAL, NAR, CEL, ROS, VER = '#ffcf87', '#ff9a4a', '#7fe6ff', '#ff9ad0', '#8dffc0'
LUCES = {'farol': [[0, -34, 64, CAL, 1]], 'fragua': [[0, -22, 74, NAR, 1], [40, 8, 34, NAR, .8]], 'casitas': [[-14, -14, 60, CAL, .9], [2, -62, 26, CAL, .7]], 'cafe': [[0, -26, 84, CAL, 1]], 'quiosco': [[0, -24, 62, CAL, 1]], 'fuente': [[0, -40, 86, CEL, .9], [0, -104, 34, CAL, .8]], 'odeonPiso': [[0, -40, 88, CAL, 1]], 'carruselPiso': [[0, -50, 92, ROS, 1]], 'arcoMercadillo': [[-39, -40, 46, CAL, .9], [39, -40, 46, CAL, .9]], 'arcoBosque': [[-20, -56, 48, CAL, .9], [20, -56, 48, CAL, .9]], 'farolito': [[0, -8, 24, ROS, .8]], 'farolBajo': [[0, -18, 44, CAL, 1]], 'antorcha': [[0, -26, 62, NAR, 1]], **{k: [[0, -22, 48, CAL, 1], [31, -22, 26, CAL, .7], [0, -62, 30, CAL, .6]] for k, _ in PUESTOS}}
