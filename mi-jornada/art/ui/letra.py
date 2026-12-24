"""Letra del juego, dibujada a mano punto por punto («Adoquín»).

Cada signo es un dibujo de 7 puntos de alto (minúsculas de 5, colas de 2). Un punto de la letra mide 100 unidades y el
cuerpo 1100, así que a 11, 22, 33… píxeles de pantalla cada punto cae justo en la cuadrícula y el texto sale nítido.
Alto de mayúsculas, minúsculas y línea base calzan con la letra anterior: nada se corre de lugar.

    python3 art/ui/letra.py            escribe public/jornada/plaza/adoquin.woff2   (necesita fonttools y brotli)
    python3 art/ui/letra.py hoja.png   además pinta una hoja de muestra              (necesita pillow)
"""
import os
import re
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, '../../public/jornada/plaza/adoquin.woff2')
P, CUERPO, SUBE, BAJA = 100, 1100, 1012, 308

# nombre del signo → filas; cada dibujo empieza con «>signo»; «_n» al final = cuántas filas van bajo la línea
DIBUJOS = r'''
>A
..#..
.#.#.
#...#
#...#
#####
#...#
#...#
>B
####.
#...#
#...#
####.
#...#
#...#
####.
>C
.###.
#...#
#....
#....
#....
#...#
.###.
>D
###..
#..#.
#...#
#...#
#...#
#..#.
###..
>E
####
#...
#...
###.
#...
#...
####
>F
####
#...
#...
###.
#...
#...
#...
>G
.###.
#...#
#....
#..##
#...#
#...#
.###.
>H
#...#
#...#
#...#
#####
#...#
#...#
#...#
>I
###
.#.
.#.
.#.
.#.
.#.
###
>J
..##
...#
...#
...#
...#
#..#
.##.
>K
#...#
#..#.
#.#..
##...
#.#..
#..#.
#...#
>L
#...
#...
#...
#...
#...
#...
####
>M
#...#
##.##
#.#.#
#.#.#
#...#
#...#
#...#
>N
#...#
##..#
##..#
#.#.#
#..##
#..##
#...#
>O
.###.
#...#
#...#
#...#
#...#
#...#
.###.
>P
####.
#...#
#...#
####.
#....
#....
#....
>Q
.###.
#...#
#...#
#...#
#.#.#
#..#.
.##.#
>R
####.
#...#
#...#
####.
#.#..
#..#.
#...#
>S
.###.
#...#
#....
.###.
....#
#...#
.###.
>T
#####
..#..
..#..
..#..
..#..
..#..
..#..
>U
#...#
#...#
#...#
#...#
#...#
#...#
.###.
>V
#...#
#...#
#...#
#...#
.#.#.
.#.#.
..#..
>W
#...#
#...#
#...#
#.#.#
#.#.#
##.##
#...#
>X
#...#
#...#
.#.#.
..#..
.#.#.
#...#
#...#
>Y
#...#
#...#
.#.#.
..#..
..#..
..#..
..#..
>Z
#####
....#
...#.
..#..
.#...
#....
#####
>a
.###.
....#
.####
#...#
.####
>b
#....
#....
#.##.
##..#
#...#
#...#
####.
>c
.###
#...
#...
#...
.###
>d
....#
....#
.##.#
#..##
#...#
#...#
.####
>e
.###.
#...#
#####
#....
.###.
>f
..##
.#..
####
.#..
.#..
.#..
.#..
>g_2
.####
#...#
#...#
#...#
.####
....#
.###.
>h
#....
#....
#.##.
##..#
#...#
#...#
#...#
>i
#
.
#
#
#
#
#
>ı
#
#
#
#
#
>j_2
.#
..
.#
.#
.#
.#
.#
.#
#.
>k
#...
#...
#..#
#.#.
##..
#.#.
#..#
>l
#.
#.
#.
#.
#.
#.
.#
>m
##.#.
#.#.#
#.#.#
#.#.#
#.#.#
>n
#.##.
##..#
#...#
#...#
#...#
>o
.###.
#...#
#...#
#...#
.###.
>p_2
####.
#...#
#...#
#...#
####.
#....
#....
>q_2
.####
#...#
#...#
#...#
.####
....#
....#
>r
#.##
##..
#...
#...
#...
>s
.###
#...
.##.
...#
###.
>t
.#..
.#..
####
.#..
.#..
.#..
..##
>u
#...#
#...#
#...#
#..##
.##.#
>v
#...#
#...#
#...#
.#.#.
..#..
>w
#...#
#...#
#.#.#
#.#.#
.#.#.
>x
#...#
.#.#.
..#..
.#.#.
#...#
>y_2
#...#
#...#
#...#
#...#
.####
....#
.###.
>z
#####
...#.
..#..
.#...
#####
>0
.###.
#...#
#...#
#...#
#...#
#...#
.###.
>1
.#.
##.
.#.
.#.
.#.
.#.
###
>2
.###.
#...#
....#
...#.
..#..
.#...
#####
>3
.###.
#...#
....#
..##.
....#
#...#
.###.
>4
...#.
..##.
.#.#.
#..#.
#####
...#.
...#.
>5
#####
#....
####.
....#
....#
#...#
.###.
>6
..##.
.#...
#....
####.
#...#
#...#
.###.
>7
#####
....#
...#.
...#.
..#..
..#..
..#..
>8
.###.
#...#
#...#
.###.
#...#
#...#
.###.
>9
.###.
#...#
#...#
.####
....#
...#.
.##..
>.
#
>,_1
.#
#.
>:
#
.
.
#
>;_1
.#
..
..
.#
#.
>!
#
#
#
#
#
.
#
>¡_2
#
.
#
#
#
#
#
>?
.###.
#...#
....#
...#.
..#..
.....
..#..
>¿_2
..#..
.....
..#..
.#...
#....
#...#
.###.
>'
#
#
.
.
.
.
.
>"
#.#
#.#
...
...
...
...
...
>(_1
.#
#.
#.
#.
#.
#.
#.
.#
>)_1
#.
.#
.#
.#
.#
.#
.#
#.
>[_1
##
#.
#.
#.
#.
#.
#.
##
>]_1
##
.#
.#
.#
.#
.#
.#
##
>{_1
.##
.#.
.#.
#..
.#.
.#.
.#.
.##
>}_1
##.
.#.
.#.
..#
.#.
.#.
.#.
##.
>-
###
...
...
>–
####
....
....
>—
#######
.......
.......
>−
#####
.....
.....
.....
>+
..#..
..#..
#####
..#..
..#..
.....
>=
####
....
####
....
....
>×
#..#
.##.
.##.
#..#
....
>÷
..#..
.....
#####
.....
..#..
.....
>±
..#..
..#..
#####
..#..
..#..
.....
#####
>*
..#..
#.#.#
.###.
#.#.#
..#..
.....
>/
..#
..#
.#.
.#.
.#.
#..
#..
>\
#..
#..
.#.
.#.
.#.
..#
..#
>|_1
#
#
#
#
#
#
#
#
>%
##..#
##..#
...#.
..#..
.#...
#..##
#..##
>&
.##..
#..#.
#..#.
.##..
#.#.#
#..#.
.##.#
>#
.#.#.
.#.#.
#####
.#.#.
#####
.#.#.
.#.#.
>@
.####.
#....#
#.##.#
#.##.#
#.###.
#.....
.####.
>$
..#..
.####
#.#..
.###.
..#.#
####.
..#..
><
...#
..#.
.#..
#...
.#..
..#.
...#
>>
#...
.#..
..#.
...#
..#.
.#..
#...
>‹
..#
.#.
#..
.#.
..#
>›
#..
.#.
..#
.#.
#..
>«
..#..#
.#..#.
#..#..
.#..#.
..#..#
>»
#..#..
.#..#.
..#..#
.#..#.
#..#..
>‘
#.
.#
..
..
..
..
..
>’
.#
#.
..
..
..
..
..
>„_1
.#.#
#.#.
>‚_1
.#
#.
>_
#####
>^
.#.
#.#
...
...
...
...
...
>~
.##.#
#.##.
.....
.....
>`
#.
.#
..
..
..
..
..
>´
.#
#.
..
..
..
..
..
>…
#.#.#
>·
##
##
..
..
>•
.##.
####
####
.##.
....
>°
.#.
#.#
.#.
...
...
...
...
>º
.##.
#..#
.##.
....
####
....
....
>ª
.##.
#.##
.#.#
....
####
....
....
>½
#...#..
#..#...
#..#...
..#.##.
.#....#
.#...#.
#...###
>¼
#...#..
#..#...
#..#...
..#.#.#
.#..#.#
.#..###
#.....#
>¾
##..#..
.##.#..
##.#...
..#.#.#
.#..#.#
.#..###
#.....#
>→
...#..
....#.
######
....#.
...#..
......
>←
..#...
.#....
######
.#....
..#...
......
>↑
..#..
.###.
#.#.#
..#..
..#..
..#..
..#..
>↓
..#..
..#..
..#..
..#..
#.#.#
.###.
..#..
>↗
.####
...##
..#.#
.#..#
#....
.....
>▸
#...
##..
###.
####
###.
##..
#...
>▾
#######
.#####.
..###..
...#...
.......
.......
>✓
......#
.....#.
#...#..
.#.#...
..#....
>✗
#...#
.#.#.
..#..
.#.#.
#...#
.....
>✦
...#...
...#...
..###..
#######
..###..
...#...
...#...
>★
...#...
..###..
#######
.#####.
..###..
.##.##.
.#...#.
>♥
.##.##.
#######
#######
.#####.
..###..
...#...
>♦
...#...
..###..
.#####.
#######
.#####.
..###..
...#...
>●
.###.
#####
#####
#####
.###.
.....
>▦
#####
#.#.#
#####
#.#.#
#####
.....
>ß
.##..
#..#.
#..#.
#.##.
#...#
#...#
#.##.
>ø
.####
#..##
#.#.#
##..#
####.
>Ø
.####
#..##
#..##
#.#.#
##..#
##..#
####.
>æ
##.##.
..#..#
.#####
#.#...
.##.##
>Æ
.#####
#.#...
#.#...
#####.
#.#...
#.#...
#.####
>œ
.##.##.
#..#..#
#..####
#..#...
.##.##.
>€
..##
.#..
###.
.#..
###.
.#..
..##
>£
..##.
.#..#
.#...
###..
.#...
.#...
#####
>©
.#####.
#.....#
#.###.#
#.#...#
#.###.#
#.....#
.#####.
>®
.#####.
#.###.#
#.#.#.#
#.##..#
#.#.#.#
#.....#
.#####.
>ð
.#.#.
..#..
.#.#.
....#
.####
#...#
.###.
>þ_2
#....
#....
####.
#...#
#...#
#...#
####.
#....
#....
'''

# marcas que se ponen encima (o debajo) de otra letra: filas y cuántas columnas corre desde el centro
MARCAS = {'agudo': ['.#', '#.'], 'grave': ['#.', '.#'], 'circ': ['.#.', '#.#'], 'virg': ['.##.#', '#.##.'], 'dier': ['#.#'], 'anillo': ['.#.', '#.#', '.#.']}
COMPUESTAS = {
    'agudo': 'áéíóúýÁÉÍÓÚÝ|aeıouyAEIOUY', 'grave': 'àèìòùÀÈÌÒÙ|aeıouAEIOU', 'circ': 'âêîôûÂÊÎÔÛ|aeıouAEIOU',
    'virg': 'ñãõÑÃÕ|naoNAO', 'dier': 'üöäëïÿÜÖÄËÏ|uoaeıyUOAEI', 'anillo': 'åÅ|aA',
}
IGUALES = {'\u00a0': ' ', '\u2011': '-', '\u00ad': '-', '′': "'", '″': '"', '“': '"', '”': '"', '⁄': '/', '∕': '/', '＋': '+', '✕': '✗', '◆': '♦', '❤': '♥'}


def leer():
    """El texto de arriba → {signo: (filas, cuántas van bajo la línea)}. Cada dibujo empieza con «>signo»."""
    out = {}
    for trozo in DIBUJOS.rstrip('\n').split('\n>')[1:]:
        clave, *filas = trozo.split('\n')
        m = re.fullmatch(r'(.+)_(\d)', clave, re.S)
        nom, baja = (m[1], int(m[2])) if m else (clave, 0)
        assert len(nom) == 1 and len({len(f) for f in filas}) == 1 and all(set(f) <= {'.', '#'} for f in filas), (clave, filas)
        out[nom] = (filas, baja)
    return out


def componer(base):
    d = dict(base)
    for marca, par in COMPUESTAS.items():
        nuevas, bases = par.split('|')
        for n, b in zip(nuevas, bases):
            filas, baja = d[b]
            alto = len(filas) - baja
            m = MARCAS[marca]
            am, ab = len(m[0]), len(filas[0])
            if b == 'ı' and marca == 'agudo':  # la tilde de la í vuela a la derecha y no ensancha la letra
                w, xb, xm = 2, 0, 0
            else:
                w = max(am, ab)
                xb, xm = (w - ab) // 2, (w - am + (1 if marca == 'agudo' else 0)) // 2
            arriba = [('.' * xm + f).ljust(w, '.')[:w] for f in m]
            medio = ['.' * w]
            if marca == 'anillo' and alto >= 7:
                medio = []
            d[n] = (arriba + medio + [('.' * xb + f).ljust(w, '.') for f in filas], baja)
    c, baja = d['c']
    d['ç'] = (c + ['..#.', '.#..'], 2)
    C, baja = d['C']
    d['Ç'] = (C + ['..#..', '.#...'], 2)
    return d


AVANCE = {' ': 4, 'í': 2, 'ì': 2}


def contornos(filas, baja):
    """Une los puntos en siluetas cerradas (sin costuras entre punto y punto)."""
    alto = len(filas)
    lleno = {(x, alto - baja - 1 - j) for j, f in enumerate(filas) for x, c in enumerate(f) if c == '#'}
    lados = {}
    for x, y in lleno:
        for vecino, a, b in (((x, y + 1), (x, y + 1), (x + 1, y + 1)), ((x + 1, y), (x + 1, y + 1), (x + 1, y)),
                             ((x, y - 1), (x + 1, y), (x, y)), ((x - 1, y), (x, y), (x, y + 1))):
            if vecino not in lleno:
                lados.setdefault(a, []).append(b)
    out = []
    while lados:
        ini = min(lados)
        camino, a, dir_ = [ini], ini, None
        while True:
            ops = lados[a]
            if len(ops) > 1 and dir_:  # dos puntos que se tocan en la punta: doblar a la derecha los deja como dos siluetas
                ops.sort(key=lambda b: (b[0] - a[0]) * dir_[1] - (b[1] - a[1]) * dir_[0], reverse=True)
            b = ops.pop(0)
            if not ops:
                del lados[a]
            dir_ = (b[0] - a[0], b[1] - a[1])
            a = b
            if a == ini:
                break
            camino.append(a)
        limpio = [p for k, p in enumerate(camino)
                  if (p[0] - camino[k - 1][0]) * (camino[(k + 1) % len(camino)][1] - p[1]) != (p[1] - camino[k - 1][1]) * (camino[(k + 1) % len(camino)][0] - p[0])]
        out.append(limpio)
    return out


def fabricar(d, salida):
    signos = sorted(d)
    nombre = lambda c: 'uni%04X' % ord(c)
    orden = ['.notdef', 'space'] + [nombre(c) for c in signos]
    cmap = {32: 'space', **{ord(c): nombre(c) for c in signos}}
    for n, b in IGUALES.items():
        if n not in d:
            cmap[ord(n)] = 'space' if b == ' ' else nombre(b)
    glifos, medidas = {}, {}
    vacio = TTGlyphPen(None).glyph()
    glifos['space'], medidas['space'] = vacio, (AVANCE[' '] * P, 0)
    caja = ['#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####']
    for c, (filas, baja) in [('.notdef', (caja, 0))] + [(c, d[c]) for c in signos]:
        g = TTGlyphPen(None)
        for con in contornos(filas, baja):
            g.moveTo((con[0][0] * P, con[0][1] * P))
            for x, y in con[1:]:
                g.lineTo((x * P, y * P))
            g.closePath()
        n = c if c == '.notdef' else nombre(c)
        glifos[n] = g.glyph()
        medidas[n] = (AVANCE.get(c, len(filas[0]) + 1) * P, 0)
    fb = FontBuilder(CUERPO, isTTF=True)
    fb.setupGlyphOrder(orden)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glifos)
    for n in orden:
        g = fb.font['glyf'][n]
        medidas[n] = (medidas[n][0], g.xMin if g.numberOfContours else 0)
    fb.setupHorizontalMetrics(medidas)
    fb.setupHorizontalHeader(ascent=SUBE, descent=-BAJA)
    fb.setupNameTable({'familyName': 'Adoquin', 'styleName': 'Regular', 'uniqueFontIdentifier': 'Adoquin 1.0', 'fullName': 'Adoquin', 'psName': 'Adoquin-Regular', 'version': 'Version 1.0'})
    fb.setupOS2(sTypoAscender=SUBE, sTypoDescender=-BAJA, sTypoLineGap=0, usWinAscent=SUBE, usWinDescent=BAJA, sxHeight=500, sCapHeight=700, achVendID='PLZA')
    fb.setupPost(isFixedPitch=0)
    fb.font.flavor = 'woff2'
    fb.save(salida)


def hoja(d, salida):
    from PIL import Image
    lineas = ['ABCDEFGHIJKLMNÑOPQRSTUVWXYZ', 'abcdefghijklmnñopqrstuvwxyz', '0123456789 50 S0 25 Z2 57 12 1/3 100%', 'áéíóúüñ ÁÉÍÓÚÜÑ ¿Qué? ¡Listo! «Zanahoria» “uno”', '… · • × + − = / ( ) [ ] → ← ▸ ▾ ✓ ✗ ★ ✦ ♥ ♦ ½ ¼',
              'El Pollo de Hule anda suelto en su nido, al fondo del bosque.', 'Forja: Pico de hierro, 5/8 cobre · 2/3 madera', 'Golpe  Guardar  Común  Legendario  Zafiro  Quitar']
    im = Image.new('RGB', (400, 14 * len(lineas) + 6), (20, 22, 36))
    for j, t in enumerate(lineas):
        x, y = 4, 14 * j + 12
        for c in t:
            if c == ' ':
                x += 4
                continue
            c = c if c in d else IGUALES.get(c, '?')
            filas, baja = d[c]
            for k, f in enumerate(filas):
                for i, v in enumerate(f):
                    if v == '#' and x + i < im.width:
                        im.putpixel((x + i, y - (len(filas) - baja) + k), (236, 229, 216))
            x += AVANCE.get(c, len(filas[0]) + 1)
    im.resize((im.width * 4, im.height * 4), 0).save(salida)


if __name__ == '__main__':
    D = componer(leer())
    fabricar(D, SALIDA)
    print(len(D), 'signos,', os.path.getsize(SALIDA), 'bytes')
    if len(sys.argv) > 1:
        hoja(D, sys.argv[1])
