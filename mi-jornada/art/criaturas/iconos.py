# Pega los cuatro íconos (bronce, lana, campanita, broche) al final de plaza/objetos.png y los anota en objetos.json. Uso: python3 iconos.py <carpeta iconos> <objetos.png> <objetos.json>
import sys, json
sys.argv = [sys.argv[0], *sys.argv[1:4]]; D, P, J = sys.argv[1:4]
from PIL import Image
src = open(__file__.replace('iconos.py', 'pixelar.py')).read().split('FILAS =')[0].replace('D, O, J = sys.argv[1:4]', ''); exec(src)
im = Image.open(P).convert('RGBA'); js = json.load(open(J)); N = {'bronce_campana': 'bronce', 'lana_prado': 'lana', 'campanita_topo': 'campanita', 'broche_prado': 'broche'}
y = js['bronce_campana'][1] if 'bronce_campana' in js else im.height; h = Image.new('RGBA', (im.width, y + 20)); h.paste(im.crop((0, 0, im.width, y))); x = 0
for k, n in N.items(): c = bajar(f'{D}/{n}0'); c = c.crop(c.getbbox()); h.paste(c, (x, y)); js[k] = [x, y, *c.size]; print(k, js[k]); x += c.width + 2
h.save(P, optimize=True); json.dump(js, open(J, 'w'), separators=(',', ':'))
