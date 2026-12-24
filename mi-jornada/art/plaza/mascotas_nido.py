# Las tres crías del Nido en la hoja de mascotas (public/jornada/plaza/mascotas.png): 3 cuadros (quieta, paso, brinco),
# repetidos en las tres filas porque son frontales. Se puede correr las veces que haga falta: siempre escribe en su lugar.
from PIL import Image
RUTA, C, DESDE = '../../public/jornada/plaza/mascotas.png', 40, 18
BORDE = '#2a1838'
CRIAS = [
 ({'r': '#d8415a', 'y': '#fcc02e', 'Y': '#ffe06a', 'o': '#e8763a', 'k': BORDE, 'w': '#fff6e8', 'd': '#e09a22'}, '''
...r.r...
...rrr...
..YYyyy..
.YYyyyyy.
.ykyyyky.
.yyyooyy.
.dyyoodd.
.wrwrwrw.
yyyyyyydd
.yyyyydd.
..ydddd..
...o.o...'''),
 ({'h': '#4a3470', 'H': '#6b4f9a', 'r': '#d8415a', 'c': '#5b4a8c', 'C': '#8470bb', 'k': '#ffe9a8', 'b': '#e0a05a', 'd': '#43346c'}, '''
...HHhh..
...Hhhh..
...rrrr..
..HHhhhh.
..CCccc..
.CCccccc.
.CkccckC.
.cccbbcc.
.cCcbccd.
.cCCccdd.
..cccdd..
...b.b...'''),
 ({'g': '#b98a6a', 'G': '#dcb48e', 'w': '#fff6e8', 's': '#d9c6d8', 'k': BORDE, 'o': '#e8763a', 'e': '#ffb04a'}, '''
...GGg...
..GGggg..
.GGggggg.
.gwgwgwg.
.wwwwwww.
.wkkwkkw.
.wkewkes.
.wwwowss.
..wsss...
.w.www.s.
...sss...
...o.o...'''),
]
def rejas(g):  # quieta, paso (se agacha: pierde una fila del cuerpo y abre las patas) y brinco (patas adentro)
    f = g.strip('\n').split('\n'); return [f, f[:-3] + f[-2:-1] + [f[-1].replace('.', ' ').replace(' ', '.')[1:4] + '..' + f[-1][4:8]], f[:-1] + ['....' + f[-1][5] + '....']]
def sella(im, f, pal, x0, y1):
    w = max(map(len, f)); y0 = y1 - len(f); p = {(x0 - w // 2 + x, y0 + y): pal[c] for y, r in enumerate(f) for x, c in enumerate(r) if c != '.'}
    for (x, y) in p:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in p: im.putpixel((x + dx, y + dy), tuple(int(BORDE[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    for q, c in p.items(): im.putpixel(q, tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
v = Image.open(RUTA).convert('RGBA'); im = Image.new('RGBA', (8 * C, (DESDE + len(CRIAS)) * 3 * C)); im.paste(v.crop((0, 0, 8 * C, DESDE * 3 * C)), (0, 0))
for i, (pal, g) in enumerate(CRIAS):
    for col, f in enumerate(rejas(g)):
        for fila in range(3):
            c = Image.new('RGBA', (C, C)); sella(c, f, pal, 20, 39 if col < 2 else 38); im.paste(c, (col * C, ((DESDE + i) * 3 + fila) * C))
im.save(RUTA, optimize=True)
