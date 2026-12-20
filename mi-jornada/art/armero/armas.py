# Las armas de Remache al estilo Soul Knight (muestras aprobadas en la-plaza/minerales-nuevos/pistolas-de-cerca.png):
# de lado apuntando a la derecha, contorno del tono más oscuro y un cristal a la vista, porque disparan reflejando energía.
#   rm_prototipo  Prototipo R-1: hierro sin pintar, cables de cobre, cinta en la cacha y un cristal callado al aire
#   rm_pistola    Pistola de latón: latón con placas de calamina y el cristal callado en la recámara
#   rm_escopeta   Escopeta de sanguina: dos cañones rojos y cerrojo de latón
#   rm_fusil      Fusil de grieta: núcleo de vidrio de grieta que brilla, canto que cambia de color
# Uso: python3 -I art/armero/armas.py <carpeta de salida> <public/jornada/plaza>
#   saca rm_*.png y agarres-remache.json en la carpeta, agrega la fila 5 a armas-mano.png (cuadros de 28x18)
#   y los íconos de 32x32 a objetos.png / objetos.json (fila nueva abajo).
import sys, os, json
from PIL import Image
SALIDA, PLAZA = sys.argv[1], sys.argv[2]
_aqui = os.path.dirname(os.path.abspath(__file__))
_sk = open(os.path.join(_aqui, '..', 'armas', 'soulknight.py')).read().split("def nucleo(")[0]
_argv = sys.argv; sys.argv = [sys.argv[0], SALIDA]; exec(_sk); sys.argv = _argv  # Lienzo, R, hx, CW, CH

LAT = ['#1e1606', '#4a3a10', '#7a6420', '#a88e34', '#d0b450', '#ecd67c', '#fff4c0']
CAL = ['#06201c', '#0e3e36', '#1a6a5c', '#2a9a84', '#4cc4a8', '#8ae6cc', '#d8fff2']
CRI = ['#1a2a3a', '#3c5a74', '#7ea6c4', '#c4e2f4', '#ffffff']           # cristal callado: blanco azulado que no brilla mucho
SG = ['#1a0408', '#3e0812', '#6e0e1e', '#a8162c', '#dc2e40', '#ff7080', '#ffd0d6']
GR = ['#04161a', '#08303a', '#0e5560', '#1a8a92', '#30c4c4', '#7af2ea', '#e0fffc']
MG = ['#ff5ae6', '#ffb0f4']
NOC, MAD, FE, CU = R['nocturno'], R['madera'], R['hierro'], R['cobre']

def prototipo():  # hecho con lo que había: cañón de tubo, el cristal amarrado con alambre de cobre, cinta en la cacha
    L = Lienzo(15, 9)
    for x in range(4, 13): L[(x, 1)] = FE[5] if x < 11 else FE[4]; L[(x, 2)] = FE[3]       # cañón de tubo
    L[(13, 1)] = FE[4]; L[(13, 2)] = FE[2]; L[(14, 1)] = FE[3]                              # boca con un aro
    L[(14, 2)] = FE[2]
    for x in range(2, 10): L[(x, 3)] = FE[4] if x > 2 else FE[3]; L[(x, 4)] = FE[2]           # cuerpo
    L[(6, 3)] = CRI[3]; L[(7, 3)] = CRI[4]; L[(6, 4)] = CRI[2]; L[(7, 4)] = CRI[3]          # el cristal, al aire
    L[(5, 3)] = CU[4]; L[(8, 3)] = CU[4]; L[(5, 4)] = CU[3]; L[(8, 4)] = CU[3]              # alambre de cobre alrededor
    L[(9, 0)] = CU[5]; L[(9, 1)] = CU[4]                                                    # un cable suelto que asoma
    L[(2, 2)] = FE[4]; L[(3, 2)] = FE[3]                                                    # el martillo (un tornillo)
    for (x, y) in ((2, 5), (3, 5), (1, 6), (2, 6), (1, 7), (2, 7), (1, 8)): L[(x, y)] = FE[3] if x > 1 else FE[2]
    L[(2, 6)] = LAT[4]; L[(1, 7)] = LAT[3]                                                  # cinta amarilla en la cacha
    L[(5, 5)] = FE[3]; L[(6, 6)] = FE[2]; L[(7, 5)] = FE[3]                                 # guardamonte
    L[(11, 3)] = FE[3]; L[(11, 4)] = FE[2]                                                  # una abrazadera
    return L.guardar(FE[0]), (3, 7)

def pistola():  # latón con placas de calamina; el cristal callado va en la recámara, detrás de una ventanita
    L = Lienzo(14, 9)
    for x in range(3, 13): L[(x, 1)] = LAT[5] if x < 12 else LAT[6]; L[(x, 2)] = LAT[3]
    L[(13, 1)] = LAT[4]; L[(13, 2)] = LAT[2]
    for x in range(2, 9): L[(x, 3)] = LAT[4] if x > 2 else LAT[3]; L[(x, 4)] = LAT[2]
    L[(2, 0)] = LAT[4]; L[(3, 0)] = LAT[3]
    for x in (5, 6, 7): L[(x, 3)] = CAL[4] if x != 6 else CAL[6]
    L[(9, 3)] = CRI[4]; L[(10, 3)] = CRI[3]; L[(9, 4)] = CRI[2]                              # el cristal en la recámara
    for (x, y) in ((2, 5), (3, 5), (1, 6), (2, 6), (1, 7), (2, 7), (1, 8)): L[(x, y)] = MAD[4] if x > 1 else MAD[3]
    L[(3, 6)] = MAD[2]
    L[(5, 5)] = LAT[3]; L[(6, 6)] = LAT[2]; L[(7, 5)] = LAT[3]
    return L.guardar(LAT[0]), (3, 7)

def escopeta():  # dos cañones de sanguina y cerrojo de latón
    L = Lienzo(18, 8)
    for x in range(0, 5): L[(x, 4)] = MAD[4]; L[(x, 5)] = MAD[2]
    L[(0, 6)] = MAD[3]
    for x in range(5, 17): L[(x, 2)] = SG[5] if x < 15 else SG[4]; L[(x, 3)] = SG[2]; L[(x, 4)] = SG[4]; L[(x, 5)] = SG[1]
    for x in range(5, 9): L[(x, 2)] = LAT[4]; L[(x, 5)] = LAT[2]
    L[(7, 3)] = SG[6]; L[(7, 4)] = SG[5]
    L[(17, 2)] = SG[3]; L[(17, 3)] = SG[0]; L[(17, 4)] = SG[3]; L[(17, 5)] = SG[0]
    for (x, y) in ((6, 6), (7, 7), (8, 6)): L[(x, y)] = LAT[3]
    return L.guardar(SG[0]), (5, 6.5)

def fusil():  # núcleo de vidrio de grieta, cañón de cristal y canto en dos colores
    L = Lienzo(21, 8)
    for x in range(0, 6): L[(x, 4)] = NOC[3]; L[(x, 5)] = NOC[2]
    L[(0, 6)] = NOC[3]; L[(1, 6)] = NOC[2]
    for x in range(6, 17): L[(x, 2)] = NOC[5] if x < 15 else NOC[4]; L[(x, 3)] = NOC[3]; L[(x, 4)] = NOC[2]
    for x in range(8, 14): L[(x, 3)] = GR[5] if x % 2 else GR[4]
    L[(10, 3)] = GR[6]
    for x in range(17, 21): L[(x, 2)] = GR[4]; L[(x, 3)] = GR[3]
    L[(20, 2)] = MG[1]; L[(20, 3)] = MG[0]
    for (x, y) in ((16, 1), (17, 0), (16, 5), (17, 6)): L[(x, y)] = GR[5] if y < 3 else GR[3]
    for (x, y) in ((8, 5), (8, 6), (9, 6), (7, 6)): L[(x, y)] = NOC[3]
    L.extra[(22, 2)] = MG[1]; L.extra[(23, 1)] = GR[6]
    return L.guardar(GR[0]), (8, 7)

ARMAS = [('rm_prototipo', prototipo), ('rm_pistola', pistola), ('rm_escopeta', escopeta), ('rm_fusil', fusil)]
os.makedirs(SALIDA, exist_ok=True)
agarres, imgs = {}, {}
for n, f in ARMAS:
    im, g = f(); im.save(os.path.join(SALIDA, n + '.png')); agarres[n] = g; imgs[n] = im
json.dump(agarres, open(os.path.join(SALIDA, 'agarres-remache.json'), 'w'))

# la fila de Remache en la hoja de la mano (fila 5; columnas en el orden de ARMAS)
mano_p = os.path.join(PLAZA, 'armas-mano.png'); mano = Image.open(mano_p).convert('RGBA')
FILA = 5
hoja = Image.new('RGBA', (mano.width, max(mano.height, (FILA + 1) * CH)), (0, 0, 0, 0)); hoja.paste(mano.crop((0, 0, mano.width, min(mano.height, FILA * CH))), (0, 0))
for i, (n, _) in enumerate(ARMAS):
    im = imgs[n]; assert im.width <= CW and im.height <= CH, (n, im.size)
    hoja.paste(im, (i * CW, FILA * CH))
hoja.save(mano_p)

# los íconos de la mochila: el arma de lado, centrada en 32x32 (fila nueva al final de objetos.png)
obj_p, objj_p = os.path.join(PLAZA, 'objetos.png'), os.path.join(PLAZA, 'objetos.json')
obj, objj = Image.open(obj_p).convert('RGBA'), json.load(open(objj_p))
y0 = objj['rm_prototipo'][1] if 'rm_prototipo' in objj else obj.height
nuevo = Image.new('RGBA', (obj.width, max(obj.height, y0 + 32)), (0, 0, 0, 0)); nuevo.paste(obj.crop((0, 0, obj.width, y0)), (0, 0))
for i, (n, _) in enumerate(ARMAS):
    im = imgs[n]; x = i * 33
    nuevo.paste(im, (x + (32 - im.width) // 2, y0 + (32 - im.height) // 2 + 2)); objj[n] = [x, y0, 32, 32]
nuevo.save(obj_p); json.dump(objj, open(objj_p, 'w'), separators=(',', ':'))
print(agarres, hoja.size, nuevo.size)
