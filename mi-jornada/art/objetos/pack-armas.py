# Agrega al atlas de objetos los íconos de armas del pack Pixel Plains (SnowHex).
# Uso: python3 -I art/objetos/pack-armas.py "<ruta>/Items/16x16 All Items v1.png"
# Es idempotente: quita los pp_* anteriores y los vuelve a pegar en una fila nueva.
import json, sys
from PIL import Image

ATLAS = 'public/jornada/plaza/objetos'
# fila del pack: 0 espada, 1 hacha, 2 arco, 4 lanza, 6 bastón, 21 especiales
# columna: 0 madera, 1 piedra, 2 hierro, 3 oro, 4 diamante, 5 cuarzo, 6 esmeralda, 7 fuego
ICONOS = {
    'pp_espada_madera': (0, 0), 'pp_espada_hierro': (0, 2), 'pp_espada_fuego': (0, 7),
    'pp_hacha_madera': (1, 0), 'pp_hacha_diamante': (1, 4),
    'pp_arco_madera': (2, 0), 'pp_arco_esmeralda': (2, 6), 'pp_arco_halcon': (21, 3),
    'pp_lanza_madera': (4, 0), 'pp_lanza_diamante': (4, 4),
    'pp_baston_madera': (6, 0), 'pp_baston_esmeralda': (6, 6), 'pp_baston_fuego': (6, 7),
    'pp_ballesta': (21, 0),
}

pack = Image.open(sys.argv[1]).convert('RGBA')
mapa = {k: v for k, v in json.load(open(ATLAS + '.json')).items() if not k.startswith('pp_')}
base = Image.open(ATLAS + '.png').convert('RGBA')
alto = max(y + h for x, y, w, h in mapa.values())
ancho = max(base.width, len(ICONOS) * 17)
out = Image.new('RGBA', (ancho, alto + 18), (0, 0, 0, 0))
out.alpha_composite(base.crop((0, 0, base.width, alto)), (0, 0))
for i, (nombre, (f, c)) in enumerate(ICONOS.items()):
    celda = pack.crop((c * 32, f * 32, c * 32 + 32, f * 32 + 32))
    x0, y0, x1, y1 = celda.getbbox()
    ico = celda.crop((x0, y0, x1, y1))
    x, y = i * 17, alto + 1
    out.alpha_composite(ico, (x, y))
    mapa[nombre] = [x, y, ico.width, ico.height]
out.save(ATLAS + '.png')
json.dump(mapa, open(ATLAS + '.json', 'w'), separators=(',', ':'))
print(len(mapa), out.size)
