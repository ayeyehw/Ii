# Junta el arte del taller de Remache en un pliego: public/jornada/plaza/remache.png + remache.json.
# Uso: python3 art/armero/empacar.py /tmp/vm/armero public/jornada/plaza
# Las piezas salen de robot.py (el robot), taller3d.py + ../fragua/pixelar.py (mesa e impresora) y utileria.py (lo demás).
# La hoja del plano (la que se lleva el viento) se pinta aquí a mano: 3 cuadros de aleteo.
import json, sys, os
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
P = lambda *a: os.path.join(SRC, *a)

piezas = []  # (nombre, imagen)
piezas.append(('piso', Image.open(P('ut', 'piso.png')).convert('RGBA')))
piezas.append(('mesa', Image.open(P('px', 'mesa.png')).convert('RGBA')))
for i in range(4): piezas.append((f'impresora_{i}', Image.open(P('px', f'impresora_{i}.png')).convert('RGBA')))
rob = Image.open(P('robot.png')).convert('RGBA')
for i in range(6): piezas.append((f'robot_{i}', rob.crop((i * 24, 0, i * 24 + 24, 24))))
for n in ['cajas', 'caja-minerales', 'barril', 'chatarra', 'tanques', 'farolito', 'poste-carga', 'poste-carga-b']:
    piezas.append((n, Image.open(P('ut', n + '.png')).convert('RGBA')))

# la hoja del plano: papel azul de plano con líneas claras, esquina que se levanta con el viento
TINTA, AZUL, AZUL2, LINEA, LINEA2, SOMBRA = (34, 38, 64, 255), (58, 98, 168, 255), (44, 76, 138, 255), (196, 222, 255, 255), (138, 176, 232, 255), (0, 0, 0, 70)
def hoja(lev):
    im = Image.new('RGBA', (14, 13), (0, 0, 0, 0)); px = im.load()
    for x in range(1, 13): px[x, 12] = SOMBRA            # su sombra en el suelo
    for y in range(1, 11):
        for x in range(1, 12):
            px[x, y] = AZUL if (x + y) % 5 else AZUL2
    for x in range(1, 12): px[x, 0] = TINTA; px[x, 11] = TINTA
    for y in range(0, 12): px[0, y] = TINTA; px[12, y] = TINTA
    for x in range(3, 10): px[x, 3] = LINEA               # el dibujo: un cañón de perfil y sus cotas
    for x in range(3, 7): px[x, 5] = LINEA2
    px[3, 4] = LINEA; px[9, 4] = LINEA; px[5, 6] = LINEA; px[5, 7] = LINEA
    for x in range(2, 11, 2): px[x, 9] = LINEA2           # la regla de abajo
    if lev:  # la esquina de arriba a la derecha se levanta (el dorso es más claro)
        for d in range(lev + 1):
            for k in range(lev + 1 - d):
                x, y = 11 - k, 1 + d
                if 0 <= x < 14 and 0 <= y < 13: px[x, y] = (226, 236, 252, 255) if k < lev - d else TINTA
    return im
for i, lev in enumerate([0, 2, 3]): piezas.append((f'hoja_{i}', hoja(lev)))

# empaque simple por filas
ANCHO = 256
x = y = alto = 0; marcos = {}
for n, im in piezas:
    w, h = im.size
    if x + w > ANCHO: x = 0; y += alto + 1; alto = 0
    marcos[n] = [x, y, w, h]; x += w + 1; alto = max(alto, h)
pliego = Image.new('RGBA', (ANCHO, y + alto), (0, 0, 0, 0))
for n, im in piezas: pliego.paste(im, tuple(marcos[n][:2]))
pliego.save(os.path.join(OUT, 'remache.png'))
json.dump({'frames': marcos}, open(os.path.join(OUT, 'remache.json'), 'w'), separators=(',', ':'))
print(pliego.size, len(marcos))
