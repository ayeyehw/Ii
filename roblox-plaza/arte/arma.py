# El arma de práctica, dibujada aquí (15x9, mira a la derecha).
from PIL import Image
PAL = {'k': '#1d1430', 'g': '#f6c65a', 'G': '#c9813c', 'Y': '#d07a34', 'q': '#f3e6ff', 'b': '#8a4f4c', 'B': '#573146', 'e': '#7fe6ff', 'E': '#3f9fd0'}
FILAS = '''
...kkkkkkk.....
..kggggggGkkk..
.kgGkqekGGGGek.
.kGGkeEkGYYYek.
..kkkkkkkkkkk..
.kbBk..........
.kBBk..........
..kk...........'''.strip('\n').split('\n')
def arma():
    im = Image.new('RGBA', (15, 9))
    for y, l in enumerate(FILAS):
        for x, c in enumerate(l):
            if c in PAL: im.putpixel((x, y), tuple(int(PAL[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im
