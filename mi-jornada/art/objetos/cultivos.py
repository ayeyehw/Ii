# Los íconos de lo que se cosecha en la parcela del Huerto. Se pegan al final de plaza/objetos.png (si ya están, se redibujan ahí mismo).
# Uso: python3 -I art/objetos/cultivos.py   (desde mi-jornada)
import json
from PIL import Image
A = 'public/jornada/plaza/objetos'
C = {'k': '2a1230', 'r': 'd84a4e', 'R': 'a02c4a', 'o': 'f58a6a', 'w': 'ffd9b8', 'g': '4a9a5c', 'G': '2c6656', 'l': '9cd070', 'n': 'ee8a3c', 'N': 'b8562e', 'm': 'ffbe68', 'p': '9a62b0', 'P': '643a86', 'q': 'cf9ad8', 'y': 'f4c84c', 'Y': 'c88a34', 'z': 'fff0a0'}
D = {
'cu_tomate': '''
......kk......
....kkgkk.k...
...kglgkgkgk..
..kkkgggglkkk.
.krrkkglkkrrRk
.krorkkgkrrrRk
kroworrkrrrrRk
kroorrrrrrrrRk
krrrrrrrrrrRRk
krrrrrrrrrrRRk
.krrrrrrrrRRk.
.kRRrrrrRRRRk.
..kkRRRRRRkk..
....kkkkkk....''',
'cu_zanahoria': '''
.........kk.kk
...kk...kglkgk
..kglk.kgGkglk
..kGgkkgGkgGk.
...kGgkgkgGk..
..kkkGgggkkkk.
.kmmnkkGkkglgk
.kmnnnnnkkkkk.
kmnnNnnnNk....
kmnnnnnnNk....
kmnNnnnNk.....
kmnnnnNk......
knnnNNk.......
kNNkkk........
kkk...........''',
'cu_repollo': '''
.....kkkkk.....
...kkqqpqqkk...
..kqqppqppqqk..
.kqpppqqqppppk.
.kppPpqpqpPppk.
kqpppqppPqpppPk
kqppqpppPpqppPk
kpppqpppPpqpPPk
kppPpqppPqpPpPk
.kppPpqpqpPpPk.
.kPppPpqpPppPk.
..kPPppPppPPk..
...kkPPPPPkk...
.....kkkkk.....''',
'cu_choclo': '''
.........kkk..
........kzyyk.
.......kzyYyyk
......kzyyzyYk
.....kzyYyyyyk
....kzyyzyYyk.
.kkkzyYyyyyyk.
klgkyyzyYyYk..
klggkyyyyyk...
.kgggkYyYkk...
.klggGkkkglk..
..kgggGkGgglk.
...kgGGkkGGk..
....kkGk.kk...
......kk......'''}
m = json.load(open(A + '.json')); im = Image.open(A + '.png').convert('RGBA')
faltan = [k for k in D if k not in m]
if faltan:
    y = max(v[1] + v[3] for v in m.values()) + 1; x = 1
    for k in faltan: g = D[k].strip('\n').split('\n'); m[k] = [x, y, len(g[0]), len(g)]; x += len(g[0]) + 2
    n = Image.new('RGBA', (im.width, max(im.height, y + 17)), (0, 0, 0, 0)); n.paste(im, (0, 0)); im = n
for k, t in D.items():
    for j, f in enumerate(t.strip('\n').split('\n')):
        for i, c in enumerate(f): im.putpixel((m[k][0] + i, m[k][1] + j), (0, 0, 0, 0) if c == '.' else (*bytes.fromhex(C[c]), 255))
im.save(A + '.png', optimize=True); json.dump(m, open(A + '.json', 'w'), separators=(',', ':'))
v = Image.new('RGBA', (17 * 4, 17), '#5a4660'); [v.alpha_composite(im.crop((m[k][0], m[k][1], m[k][0] + m[k][2], m[k][1] + m[k][3])), (i * 17 + 1, 1)) for i, k in enumerate(D)]
import sys
if len(sys.argv) > 1: v.resize((v.width * 10, v.height * 10), 0).save(sys.argv[1])
