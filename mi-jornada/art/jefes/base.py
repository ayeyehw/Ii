# Lo que comparten los cuatro jefes nuevos (gusano.py, capitan.py, angel.py, demonio.py): piezas, cámara, luz y colores de ../enemigos, con cuadros a medida.
#   exec(modelo('80, 80, (40, 62), 33'))   ancho, alto, pies, píxeles por unidad: deja listas T, G, S, esf, palo, pon, torno, placa, cuadro…
#   exec(pixel(carpeta, 80, 80))           deja lista bajar(ruta) -> imagen en píxeles
import os
AQUI_ = os.path.dirname(os.path.abspath(__file__))
MAS = {'luto': '17101f 251a33 3a2a4c 5a4470 8a72a0', 'fatuo': '0f5a5a 1f9a8a 5ae0b4 b4ffd8 ffffff', 'paño': '1b3a3c 27595a 3c8478 6cb598 b4e2bc', 'cuero': '2a1820 4a2a28 74432f a46a40 d4a064', 'porcelana': '8b86b4 bcbbdc e6e6f6 fbfbff ffffff', 'noche': '120e26 1e1840 33285f 53428a 8a74c4',
       'magma': '8a1f12 d9401a ff8a2a ffd35c fffbd0', 'piedraD': '150f24 261a3a 41294f 684064 9c6680', 'cuernoD': '3a2430 6d4a44 a98463 dcc494 fff2cf', 'rosaV': '5a1a4e 9a2f78 dc5aa4 ff9ccb ffd8ea', 'lila': '3c2a80 5f48bc 8f78ea c0b0ff ece6ff', 'zafiro': '0e1650 1a2e88 2b52c0 4f86e8 a4ccff', 'turq': '0f4a5c 1c7f8c 3cc0c0 8cf0e0 dcfff6'}
def modelo(cuadro):
    t = open(AQUI_ + '/../enemigos/enemigos.py').read(); t = t[:t.index('# ---------- vitral roto')]; l = t.split('\n'); os.environ['CRIATURAS'] = AQUI_ + '/../criaturas'
    l[4] = "cab = src[:src.index('# ---------- el topo')].replace('56, 44, (28, 35), 15.5', '%s'); i = cab.index('MATS = ['); j = cab.index('\\n', i)" % cuadro
    return '\n'.join(l).replace("'iris']", "'iris', " + ', '.join(map(repr, MAS)) + ']', 1) + '''
def dibuja(todo):  # con SOLO=anda,muere3 dibuja solo eso
    so = os.environ.get('SOLO', '').split(',')
    for n, f in todo:
        if so != [''] and n not in so and f'{n}{f}' not in so: [bpy.data.objects.remove(o) for o, *_ in obs]; obs.clear(); continue
        cuadro(f'{n}{f}')
def cadena(M, pts, r, mat, g=0):  # tubo por una lista de puntos; r puede ser una lista
    for i in range(len(pts) - 1): a, b = pts[i], pts[i + 1]; ra = r[i] if isinstance(r, (list, tuple)) else r; palo(M, a, b, ra, mat, g); esf(M, tuple(b), ra, mat, g)
RUMBOS = {'s': -math.pi / 2, 'se': -.80, 'e': -.10, 'ne': .72, 'n': math.pi / 2}  # hacia dónde mira; los del otro lado se espejan
'''
def pixel(carpeta, W, H):
    s = open(AQUI_ + '/../enemigos/pixelar.py').read(); s = s[:s.index('ANIM = ')].replace('os.path.dirname(os.path.abspath(__file__))', repr(AQUI_ + '/../enemigos')).replace('D = sys.argv[1]', f'D = {carpeta!r}')
    s = s.replace("m.index('\\n', a)])", "m.index('\\n', a)]) + list(MAS)", 1).replace('Z, W, H = 4, 56, 44', f'R.update(MAS); Z, W, H = 4, {W}, {H}')
    return s
