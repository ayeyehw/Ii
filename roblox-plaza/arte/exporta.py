# Recorta el arte propio de la Plaza web y lo mete dentro del juego de Roblox (sin subir imágenes): un paquete comprimido en
# src/shared/Arte/ y las medidas en src/shared/Cosas.luau. Uso: python3 exporta.py  (necesita Pillow y zstandard)
import json, os, base64, struct, random, zstandard
from PIL import Image, ImageDraw
from arma import arma
import extras
AN, AL, PIE = 24, 24, 24
AQUI = os.path.dirname(os.path.abspath(__file__)); N = AQUI + '/../../mi-jornada/public/jornada/plaza/nueva/'; SAL = AQUI + '/../src/shared/'
abre = lambda f: Image.open(N + f).convert('RGBA')
# Lo que se dibuja con código en art/plaza, más las 54 personas de Pixel Plains (SnowHex, paquete comprado; lleva crédito). 
FUERA = {'casitas', 'arbolNaranja', 'barril', 'cajon', 'podio'}  # donde iban las casitas está el árbol dormido; lo demás era fome
# lo fome se cambia, en su mismo lugar, por algo mejor de las otras zonas
CAMBIA = {('barril', 248): 'tinaja', ('barril', 260): 'tinaja', ('barril', 46): 'tinaja', ('barril', 64): 'huevoTriste', ('barril', 54): 'tinaja', ('cajon', 106): 'huevoSerio', ('cajon', 412): 'tinaja',
    ('podio', 556): 'copas', ('arbusto', 112): 'setas0', ('arbusto', 222): 'setas2', ('arbusto', 312): 'setas1', ('arbusto', 408): 'setas0', ('arbusto', 484): 'setas1'}
# personajes: quedan los que se reconocen de lejos; fuera los casi en blanco y los repetidos en otro color
FOMES = {3, 4, 6, 7, 9, 10, 11, 12, 13, 21, 23, 25, 27, 42, 52, 53, 54}
GENTE = [n for n in range(1, 55) if n not in FOMES] + [13]  # la última es Bruni: no se elige
CERRADOS = {'pan', 'sopa', 'botas', 'frascos', 'musica', 'cometas', 'llaves', 'chatarra'}  # los ocho puestos parten cerrados
imagenes, sprites, cosas, luces = {}, {}, [], {}
def noche(im, luz):  # el dibujo de noche (con lo encendido) y qué parte brilla
    a = luz.getchannel('A'); n = im.copy(); n.alpha_composite(luz); return n, Image.merge('RGBA', (a, a, a, Image.new('L', a.size, 255)))
def lamina(ruta, nombres):  # nombres: lista, o {cómo se llama allá: cómo se llama aquí}
    d = json.load(open(N + ruta + 'cosas.json', encoding='utf8')); im, lu = abre(ruta + 'cosas.png'), abre(ruta + 'cosas-luz.png')
    for de in nombres:
        k = nombres[de] if isinstance(nombres, dict) else de; q = d['spr'][de]; w, h = q['w'], q['h']; cu = q['f'][1:] if k in CERRADOS else q['f'][:3] if k.startswith('huevo') and len(q['f']) == 4 else q['f']
        cajas = [(x, y, x + w, y + h) for x, y in cu]; conLuz = bool(q.get('luz')) and any(lu.crop(b).getbbox() for b in cajas)
        for i, b in enumerate(cajas):  # si un cuadro brilla, todos llevan su versión de noche
            imagenes[f'{k}{i}'] = c = im.crop(b)
            if conLuz: imagenes[f'{k}{i}n'], imagenes[f'{k}{i}m'] = noche(c, lu.crop(b))
        sprites[k] = dict(w=w, h=h, ox=q['ox'], oy=q['oy'], n=len(cu), luz=conLuz)
        if d['luces'].get(de) and k not in CERRADOS: luces[k] = d['luces'][de]
    return d
d = json.load(open(N + 'cosas.json', encoding='utf8')); lamina('', [k for k in d['spr'] if k not in FUERA]); lamina('bosque/', ['arbolon', 'ojosArbol', 'setas0', 'setas1', 'setas2']); lamina('mercadillo/', {'tinajaRompe': 'tinaja', 'gato': 'gato'}); lamina('nido/', {'podio': 'copas', 'jueces': 'jueces', 'huevoTriste': 'huevoTriste', 'huevoSerio': 'huevoSerio'})
# de las copas, solo las copas: el cartel y sus postes taparían el reloj (cada copa es simétrica; el resto es poste)
c = imagenes['copas0']; q = sprites['copas']
for x in range(c.width):
    for y in range(c.height):
        espejo = 23 - x if x < 28 else 147 - x if 57 < x < 64 else None
        if y < 46 or espejo is not None and (espejo < 0 or espejo >= c.width or not c.getpixel((espejo, y))[3]): c.putpixel((x, y), (0, 0, 0, 0))
imagenes['copas0'] = c.crop((0, 46, c.width, c.height)); q['h'] -= 46; q['oy'] -= 46
for k, x, y, *o in d['cosas']:
    o = o[0] if o else {}
    if (k, x) in CAMBIA and y < 590: k, o = CAMBIA[(k, x)], {'z': o.get('z', y)}
    if k not in FUERA: cosas.append((k, x, y, o.get('f', 0), bool(o.get('m')), o.get('z', y)))
cosas += [('arbolon', 362, 158, 0, False, 146), ('muneco', 440, 436, 0, False, 436), ('quioscoDuerme', 668, 511, 0, False, 511), ('jueces', 62, 516 - d['spr']['records']['h'] + 8, 0, False, 517), ('gato', 588, 172, 0, False, 172)]
for i, c in enumerate(extras.CUERDAS):
    k = f'cuerda{i}x'; (imagenes[k + '0'], imagenes[k + '0n'], imagenes[k + '0m']), sprites[k] = extras.cuerda(c); cosas.append((k, c[0], c[1], 0, False, c[5]))
# el piso: 'fondo' es el pueblo y el bosque del horizonte; 'suelo' es lo que se pisa
s, sl = abre('suelo.png'), abre('suelo-luz.png'); CORTE = 143
for n, c in (('fondo', (0, 0, 720, CORTE)), ('suelo', (0, CORTE, 720, 592))):
    imagenes[n] = s.crop(c).convert('RGBA'); imagenes[n + 'n'], imagenes[n + 'm'] = noche(s.crop(c), sl.crop(c))
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
random.seed(7)
for n, col in (('cieloDia', ['#5b78cc', '#839add', '#b1b9ea', '#dfd3ec']), ('cieloTarde', ['#5b4bae', '#bd579f', '#ff7f6c', '#ffc860']), ('cieloNoche', ['#191247', '#2a1d66', '#46318f', '#7450ae'])):
    im = Image.new('RGBA', (720, 140)); g = ImageDraw.Draw(im)
    for y in range(140):  # franjas planas; solo la orilla entre dos se mezcla
        v = min(3.999, max(0, (y - 30) / 24)); i = int(v)
        for x in range(720): j = i + (1 if v - i > .8 and i < 3 and (x + y) % 2 else 0); im.putpixel((x, y), rgb(col[j]) + (255,))
    if n == 'cieloNoche':
        for i in range(110):
            x, y = random.randrange(2, 718), int(random.random() ** 1.3 * 96); im.putpixel((x, y), rgb('#fff8d8' if i % 3 == 0 else '#b9a6ee') + (255,))
            if i % 12 == 0:
                for p, q in ((1, 0), (-1, 0), (0, 1), (0, -1)): im.putpixel((x + p, max(0, y + q)), rgb('#b9a6ee') + (255,))
        g.ellipse((230, 74, 252, 96), fill=rgb('#ffe9b8') + (255,)); g.ellipse((224, 71, 245, 91), fill=rgb(col[2]) + (255,))
    imagenes[n] = im
def elipse(w, h, niveles, color):  # charco de luz (o sombra) en niveles planos
    im = Image.new('RGBA', (w, h))
    for y in range(h):
        for x in range(w):
            r = (((x + .5 - w / 2) / (w / 2)) ** 2 + ((y + .5 - h / 2) / (h / 2)) ** 2) ** .5
            for lim, a in niveles:
                if r < lim: im.putpixel((x, y), color + (a,)); break
    return im
L4 = [(.3, 74), (.52, 54), (.76, 34), (1, 17)]
imagenes['luzCalida'] = elipse(128, 76, L4, rgb('#ffc877')); imagenes['luzFria'] = elipse(128, 76, L4, rgb('#7fe6ff')); imagenes['sombra'] = elipse(16, 7, [(1, 96)], rgb('#170c2c'))
b = Image.new('RGBA', (9, 9)); g = ImageDraw.Draw(b); g.ellipse((0, 0, 8, 8), fill=rgb('#c2410f') + (255,)); g.ellipse((1, 1, 7, 7), fill=rgb('#ff9a3c') + (255,)); g.ellipse((2, 2, 5, 5), fill=rgb('#fff3c4') + (255,)); imagenes['bala'] = b
c = Image.new('RGBA', (11, 11)); g = ImageDraw.Draw(c); g.line((5, 0, 5, 10), fill=rgb('#ffd27a') + (255,)); g.line((0, 5, 10, 5), fill=rgb('#ffd27a') + (255,)); g.rectangle((3, 3, 7, 7), fill=rgb('#ffd27a') + (255,)); g.rectangle((4, 4, 6, 6), fill=rgb('#fffbe6') + (255,)); imagenes['chispa'] = c
imagenes['blanco'] = Image.new('RGBA', (4, 4), (255,) * 4); imagenes['arma'] = arma(); imagenes['tajo'] = extras.tajo()
for q in (extras.armas(N + '../'), extras.gestos(N + '../'), extras.chicos(), extras.iconos(N + '../')): imagenes.update(q)
gente = Image.open(N + '../atlas.png').convert('RGBA')  # 6 hojas por fila; cada hoja tiene 9x5 cuadros de 24
for i, de in enumerate(GENTE):
    X, Y = (de - 1) % 6 * 216, (de - 1) // 6 * 120
    for n in range(8): imagenes[f'p{i + 1}q{n}'] = gente.crop((X + n * 24, Y, X + n * 24 + 24, Y + 24))       # respira
    for n in range(4): imagenes[f'p{i + 1}c{n}'] = gente.crop((X + n * 24, Y + 24, X + n * 24 + 24, Y + 48))  # corre
    for n in range(2): imagenes[f'p{i + 1}s{n}'] = gente.crop((X + n * 24, Y + 96, X + n * 24 + 24, Y + 120))  # sentada
# paquete: por imagen, cuántos colores, los colores RGBA y un número por pixel
blob, indice = bytearray(), []
for k, im in imagenes.items():
    im = im.convert('RGBA'); px = [p if p[3] else (0, 0, 0, 0) for p in im.getdata()]; pal = sorted(set(px)); assert len(pal) <= 255, (k, len(pal))
    n = {p: i for i, p in enumerate(pal)}; indice.append((k, im.width, im.height, len(blob))); blob.append(len(pal))
    for p in pal: blob += bytes(p)
    blob += bytes(n[p] for p in px)
z = base64.b64encode(zstandard.ZstdCompressor(level=19).compress(bytes(blob))).decode(); T = 150000
os.makedirs(SAL + 'Arte', exist_ok=True)
for f in os.listdir(SAL + 'Arte'): os.remove(SAL + 'Arte/' + f)
trozos = [z[i:i + T] for i in range(0, len(z), T)]
for i, t in enumerate(trozos, 1): open(f'{SAL}Arte/Trozo{i}.luau', 'w', encoding='utf8', newline='\n').write(f'return "{t}"\n')
dos = lambda b: 'true' if b else 'false'
o = ['--!strict', '-- Lo escribe arte/exporta.py: no se edita a mano.', 'local Cosas = {}', f'Cosas.gente = {len(GENTE) - 1} -- las que se eligen; la siguiente es Bruni', '-- 1 común, 2 raro, 3 épico, 4 legendario: la misma tabla de la web', 'Cosas.rareza = { ' + ', '.join(str(1 if 1 < n <= 24 else 2 if n <= 45 else 3 if n <= 50 else 4) for n in GENTE[:-1]) + ' }', f'Cosas.trozos = {len(trozos)}', f'Cosas.persona = {{ w = {AN}, h = {AL}, ox = {AN // 2}, oy = {PIE} }}',
     '-- nombre, ancho, alto y dónde empieza en el paquete', 'Cosas.imagenes = {'] + [f'\t{{ "{k}", {w}, {h}, {p} }},' for k, w, h, p in indice] + ['} :: { { any } }',
     '-- pie del dibujo (ox, oy), cuadros y si tiene parte que brilla', 'Cosas.sprites = {'] + [f'\t{k} = {{ w = {q["w"]}, h = {q["h"]}, ox = {q["ox"]}, oy = {q["oy"]}, n = {q["n"]}, luz = {dos(q["luz"])} }},' for k, q in sprites.items()] + ['} :: { [string]: { w: number, h: number, ox: number, oy: number, n: number, luz: boolean } }',
     '-- qué va en cada lugar: nombre, x, y, cuadro, espejo y línea con que se ordena', 'Cosas.puestas = {'] + [f'\t{{ k = "{k}", x = {x}, y = {y}, f = {f}, m = {dos(m)}, z = {zz} }},' for k, x, y, f, m, zz in cosas] + ['} :: { { k: string, x: number, y: number, f: number, m: boolean, z: number } }',
     '-- luces de noche: x, y desde el pie, radio, color y fuerza', 'Cosas.luces = {'] + [f'\t{k} = {{ ' + ', '.join('{ %s, %s, %s, "%s", %s }' % tuple(l[:5]) for l in ls) + ' },' for k, ls in luces.items()] + ['} :: { [string]: { { any } } }', 'return Cosas', '']
open(SAL + 'Cosas.luau', 'w', encoding='utf8', newline='\n').write('\n'.join(o))
print(len(imagenes), 'imágenes,', len(blob) // 1024, 'KB sueltas,', len(z) // 1024, 'KB en', len(trozos), 'trozos; memoria', sum(i.width * i.height * 4 for i in imagenes.values()) // 1024, 'KB')
