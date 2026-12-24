# Los platos del horno caracol y los cuatro frascos de la fuente. Se pegan al final de plaza/objetos.png (o se redibujan ahí mismo).
# Uso: python3 -I art/objetos/cocina.py [muestra.png]   (desde mi-jornada)
import json, sys
from PIL import Image
A = 'public/jornada/plaza/objetos'
C = {'k': '2a1230', 'b': '8a4a34', 'B': '5e2f36', 'n': 'c97a3c', 'm': 'eaa65a', 'c': 'ffdf9e', 'w': 'fff3d6', 'y': 'f2c14a', 'Y': 'c98a2e', 'r': 'd84a4e', 'R': '96284a', 'g': '6cb060', 'G': '2f6e58', 'l': 'b4dc7c',
     'p': '9a62b0', 'P': '643a86', 'o': 'ee8a3c', 'O': 'b8562e', 's': '8fa6b8', 'S': '56688a', 'd': 'dbe8ec', 't': '4a7a8c', 'T': '2e4a68', 'v': 'a8dcd4', 'V': '5aa8b0', 'e': '6e4a3e', 'h': 'f6f8ff'}
D = {
'hierba': '''
......kk........
.....kvvk...kk..
..kk.kvVk..kvvk.
.kvvkkVvk.kvVk..
.kVvvkVvkkvVk...
..kVvkVvkvVk.kk.
...kVvVvvVkkkvvk
.kkkkVVvVkkvvVk.
kvvvvkVvkvvVkk..
.kVVvvVVvVkk....
..kkkVVTVk......
....kkTVk.......
.....kTTk.......
.....kbbk.......
......kk........''',
'pl_pan': '''
....kkkkkk......
..kkmmcccmkk....
.kmmcckmccmmk...
.kmckmccmckmmk..
kmmcmccmccmcmnk.
kmcckmccmccmknk.
knmmcckmcckmmnk.
knnmmmccmmmmnnbk
kbnnnmmmmmmnnnbk
.kbnnnnnnnnnnbbk
.kbbbnnnnnnbbbk.
..kkBbbbbbbBkk..
....kkkkkkkk....''',
'pl_tortilla': '''
.....kkkkk......
...kkyyccykk....
..kyycyyyyyyk...
.kyyrRycygyyYk..
.kycrryyyyyyYk..
kyyyyyygyrRyyYk.
kycyyyycyrryyYk.
kYyygyyyyyyyYYk.
kkYYyyyrryyYYkkk
kdkkYYYYYYYkkhdk
.kssddddddddssk.
..kkSSSSSSSSkk..
....kkkkkkkk....''',
'pl_ensalada': '''
.....kk..kk.....
...kkglkkgGkk...
..kglgkrrkglgk..
.kgpplgrRglloOk.
.kpPpglgkgloOgk.
kglppgorrglggGgk
kkgglgoOrRgpPkkk
kmkkkkkkkkkkkknk
kmcmmmmmmmmmmnnk
.kmmmnnmmmnnnbk.
.kmnnnnnnnnnbbk.
..kknnbbbbbbkk..
....kkkkkkkk....''',
'pl_sopa': '''
....s...s.......
.....s...s......
....s...s..kk...
..kkkkkkkkkdsk..
.kvvvvvvvkdsSkk.
kvvghvvvkskSkvVk
kVvvvkkksssSkvVk
kkkVVksddsSkVkkk
kdhkkkkkkkkkkdsk
kddddtttttddsssk
.kdssttttttssSk.
.kksssssssssSkk.
..kkSSSSSSSSkk..
....kkkkkkkk....''',
'pl_choclo': '''
..........kk....
........kkyck...
.......kyYycyk..
......kycykYyk..
.....kykyYycyk..
....kyYycykykk..
...kycykyYyyk...
..kGyyYycykk....
.kGgkycyYkGk....
.kggGkkkkGgk....
kbekgglgggk.....
kebkkGGGkk......
kkk..kkk........''',
'pl_queque': '''
.....kkkk.......
...kkkooOkk.....
..kwwkkkkwwkk...
.kwhwwwwwwwwwk..
kwwwwowwwwowwwk.
kmwwmwwwmmwwmwnk
kmmmmmmmmmmmmnnk
kmoOmmmcmmoOmnbk
kwwwwwwwwwwwwwck
knmmcmmoOmmmmnbk
knnmmmmmmmmnnbbk
.kkbbbbbbbbbbkk.
...kkkkkkkkkk...''',
'pl_bota': '''
......kkkk......
.....kebeek.....
.....keeBek.....
..kkkkbeeBkkkkk.
.kllgkeeeBkgllk.
kGgglkebeeBkggGk
kkGGkkkkkkkkGGkk
kskkGGGGGGGGkkSk
kdsskkkkkkkksSSk
.kdssssssssssSk.
.kssdsssssssSSk.
..kksSSSSSSSkk..
....kkkkkkkk....'''}
F = '''
.....kkkk......
.....kmnk......
....kkkkkk.....
.....kdvk......
..kk.kdvk.kk...
.kbbkkdvkkbek..
.kb.kdvvvk.ek..
.kbkd1112vkek..
..kd1h11122vk..
.kd1h1111122vk.
.kd11111h122vk.
.kv111111223vk.
.kv211111222vk.
..kv2222233vk..
...kkv33vvkk...
.....kkkkk.....'''
for c, a in {'agua': ('a8dcf0', '5a9ac8', '3a5e96'), 'roja': ('ff8a7a', 'd84a4e', '96284a'), 'verde': ('c4ec7c', '6cb060', '2f6e58'), 'azul': ('9ab0ff', '5a68d0', '3a3a8e')}.items():
    D['frasco_' + c] = F; C.update({c + i: x for i, x in zip('123', a)})
m = json.load(open(A + '.json')); im = Image.open(A + '.png').convert('RGBA')
filas = {k: [f.ljust(16, '.')[:16] for f in t.strip('\n').split('\n')] for k, t in D.items()}
faltan = [k for k in D if k not in m]
if faltan:
    y = max(v[1] + v[3] for v in m.values()) + 1; x = 1
    for k in faltan:
        w, h = 16, len(filas[k])
        if x + w > im.width: x = 1; y += 18
        m[k] = [x, y, w, h]; x += w + 2
    n = Image.new('RGBA', (im.width, max(im.height, y + 18)), (0, 0, 0, 0)); n.paste(im, (0, 0)); im = n
for k, g in filas.items():
    for j, f in enumerate(g):
        for i, c in enumerate(f): im.putpixel((m[k][0] + i, m[k][1] + j), (0, 0, 0, 0) if c == '.' else (*bytes.fromhex(C[k.split('_')[-1] + c] if c in '123' else C[c]), 255))
im.save(A + '.png', optimize=True); json.dump(m, open(A + '.json', 'w'), separators=(',', ':'))
if len(sys.argv) > 1:
    v = Image.new('RGBA', (19 * 12, 20), '#e8d3a8')
    for i, k in enumerate(D): x, y, w, h = m[k]; v.alpha_composite(im.crop((x, y, x + w, y + h)), (i * 19 + 1, 2))
    v.resize((v.width * 7, v.height * 7), 0).save(sys.argv[1])
