# Lo que la Plaza web dibuja con código o trae en otras hojas: armas prestadas de Bruni, gestos, focos colgados, pétalos y pedacitos.
import math, re
from PIL import Image, ImageDraw
rgb = lambda h, a=255: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (a,)
def puntos(filas, pal):
    im = Image.new('RGBA', (max(map(len, filas)), len(filas)))
    for y, l in enumerate(filas):
        for x, c in enumerate(l):
            if c in pal: im.putpixel((x, y), rgb(pal[c]))
    return im
def armas(plaza):  # hoja propia (art/armas/soulknight.py): cuadros de 28x18, columnas = familia, filas = mineral
    h = Image.open(plaza + 'armas-mano.png').convert('RGBA'); s = {}
    for k, col, fila in (('lanza', 1, 3), ('arco', 3, 0)): c = h.crop((col * 28, fila * 18, col * 28 + 28, fila * 18 + 18)); s[k] = c.crop(c.getbbox())
    return s
GESTOS = ('saludo', 'baile', 'risa', 'amor', 'enojo')
def gestos(plaza):  # los íconos pixel de la web dentro de un globo de cristal oscuro y dorado
    t = open(plaza + '../plaza-gfx.js', encoding='utf8').read(); pal = dict(re.findall(r"(\w): '(#\w{6})'", t[t.index('const PAL'):t.index('export const ICONS')])); s = {}
    for k in GESTOS:
        ic = puntos(re.findall(r"'([^']*)'", re.search(r'\n  %s: \[(.*?)\]' % k, t)[1]), pal); w, h = ic.width + 6, ic.height + 9
        im = Image.new('RGBA', (w, h)); g = ImageDraw.Draw(im); g.rounded_rectangle((0, 0, w - 1, h - 4), 2, fill=rgb('#18122a', 235), outline=rgb('#e2bd74'))
        c = w // 2; g.rectangle((c - 1, h - 4, c + 1, h - 4), fill=rgb('#18122a', 235)); g.point([(c - 2, h - 3), (c + 2, h - 3), (c - 1, h - 2), (c + 1, h - 2), (c, h - 1)], fill=rgb('#e2bd74')); g.line((c - 1, h - 3, c + 1, h - 3), fill=rgb('#18122a', 235)); g.point((c, h - 2), fill=rgb('#18122a', 235))
        im.alpha_composite(ic, (3, 3)); s['g_' + k] = im
    return s
CUERDAS = [(238, 431, 314, 431, 9, 490), (314, 431, 406, 431, 10, 490), (406, 431, 482, 431, 9, 490), (459, 510, 622, 484, 9, 509)]  # escena.js: x, y de cada punta, cuánto cuelga, línea
def cuerda(c):  # focos en fila: de día, de noche y qué brilla
    x0, y0, x1, y1, pan, _ = c; W, top = x1 - x0 + 4, min(y0, y1); H = max(y0, y1) - top + pan + 8; s = []
    en = lambda u: (round((x1 - x0) * u) + 1, round(y0 - top + (y1 - y0) * u + pan * 4 * u * (1 - u)))
    n = max(6, round(math.hypot(x1 - x0, y1 - y0) / 11))
    for noche in (0, 1):
        im, m = Image.new('RGBA', (W, H)), Image.new('RGBA', (W, H), (0, 0, 0, 255)); g, gm = ImageDraw.Draw(im), ImageDraw.Draw(m)
        for i in range(W * 2): g.point(en(i / (W * 2)), fill=rgb('#2e1c40'))
        for i in range(n):
            x, y = en((i + .5) / n); y += 1; g.line((x - 1, y, x + 1, y), fill=rgb('#2e1c40')); g.rectangle((x - 1, y + 1, x + 1, y + 2), fill=rgb('#ffe47c' if noche else '#e8c98a')); g.point((x - 1, y + 1), fill=rgb('#fffcd4')); g.point((x, y + 3), fill=rgb('#ffc046' if noche else '#a85a30'))
            gm.rectangle((x - 1, y + 1, x + 1, y + 2), fill=(255,) * 4); gm.point((x, y + 3), fill=(255,) * 4)
        s += [im, m]
    return (s[0], s[2], s[3]), dict(w=W, h=H, ox=1, oy=y0 - top, n=1, luz=True)
def tajo():  # el barrido del mango largo: media luna plana en tres tonos, mira a la derecha
    im = Image.new('RGBA', (40, 72))
    for y in range(72):
        for x in range(40):
            dx, dy = x + .5, y + .5 - 36; r = math.hypot(dx, dy); a = abs(math.degrees(math.atan2(dy, dx))) / 72
            if a < 1:
                dentro = 26 + a * a * 11
                if dentro < r < 38: v = (r - dentro) / (38 - dentro); im.putpixel((x, y), rgb('#fff3d6' if v > .72 else '#d9a8ff' if v > .36 else '#7a4bd0', 235 if v > .36 else 170))
    return im
def chicos():
    s = {'flecha': puntos(['kk.........kk..', 'krkkkkkkkkkkwk.', 'krYYYYYYYYYYwwk', 'krkkkkkkkkkkwk.', 'kk.........kk..'], {'k': '#1d1430', 'r': '#e0464f', 'Y': '#d98a2b', 'w': '#f3e6ff'})}
    for k, a, b in (('madera', '#c9813c', '#6b3a34'), ('naranja', '#f08a3c', '#a8432e'), ('claro', '#fff0d8', '#c9a58e'), ('vidrio', '#ffe08a', '#6a5a8a')): s['trozo_' + k] = puntos(['.aa.', 'aaab', 'abbb', '.bb.'], {'a': a, 'b': b})
    for i, col in enumerate(('#ffc0dc', '#ff94c4')): s[f'petalo{i}'] = puntos(['.p.', 'pp.', '...'], {'p': col}); s[f'petalo{i + 2}'] = puntos(['...', 'ppp', '...'], {'p': col})
    s['luciernaga0'] = puntos(['...', '.p.', '...'], {'p': '#b8f26a'}); s['luciernaga1'] = puntos(['.g.', 'gpg', '.g.'], {'p': '#fdffc0', 'g': '#7fae4a'})
    return s
# ---------- monedas, objetos, vida y explosiones: los íconos pixel de la web y, los que allá vienen de otra hoja, dibujados aquí ----------
MIOS = {
  'i_fuego': ['...k.....', '..kok.k..', '..kook.ok', '.kooyokok', 'kooyyyook', 'koyywyyok', 'kRyywyyRk', '.kRyyyRk.', '..kkkkk..'],
  'i_hongo': ['..kkkkk..', '.krrwrrk.', 'krwrrrwrk', 'krrrwrrrk', 'kRRRRRRRk', '.kkssskk.', '..kwksk..', '..kSssk..', '...kkk...'],
  'i_rosa': ['..kkkk...', '.kprpPk..', 'kpPrrpk..', 'kprrPpk..', '.kPppk...', '..kgk.kk.', '...kgkGk.', '...kgGk..', '...kgk...'],
  'i_huevo': ['...kkk...', '..kwwwk..', '.kwWwwsk.', '.kWwwwsk.', 'kwwwwwssk', 'kwwpwwssk', 'kwwwwpsSk', '.kswssSk.', '..kkkkk..'],
  'i_diamante': ['..kkkkk..', '.kWcccbk.', 'kWccWcbBk', 'kkkkkkkkk', 'kccWcbbBk', '.kccWbBk.', '..kcbBk..', '...kBk...', '....k....'],
  'i_frasco': ['..kkkkk..', '..kSssk..', '...kWk...', '..kcWck..', '.kc.wbck.', 'kcbbbbbck', 'kcbWbbBck', 'kcbbbBBck', '.kkkkkkk.']}
def iconos(plaza):
    t = open(plaza + '../plaza-gfx.js', encoding='utf8').read(); pal = dict(re.findall(r"(\w): '(#\w{6})'", t[t.index('const PAL'):t.index('export const ICONS')])); s = {}
    saca = lambda k: puntos(re.findall(r"'([^']*)'", re.search(r'\n  %s: \[(.*?)\]' % k, t)[1]), pal)
    for k, de in (('i_moneda', 'moneda'), ('i_corazon', 'corazon'), ('i_bomba', 'bombita'), ('i_estrella', 'estrellita'), ('i_corona', 'corona'), ('i_rodar', 'rodar'), ('i_paz', 'hoja'), ('i_lluvia', 'gota')): s[k] = saca(de)
    for k, l in MIOS.items(): s[k] = puntos(l, pal)
    lleno, vacio = saca('corazon'), saca('corazonVacio')
    for n in range(6):  # los cinco corazones en una sola imagen
        im = Image.new('RGBA', (49, 9))
        for i in range(5): im.alpha_composite(lleno if i < n else vacio, (i * 10, 0))
        s[f'vida{n}'] = im
    s['diana'] = Image.new('RGBA', (48, 28)); g = ImageDraw.Draw(s['diana'])  # dónde va a caer algo
    g.ellipse((0, 0, 47, 27), fill=rgb('#170c2c', 90), outline=rgb('#ff6a5a')); g.ellipse((14, 8, 33, 19), outline=rgb('#ffd27a'))
    for i, (r, l) in enumerate(((9, ['#fffbe6']), (17, ['#ff9a3c', '#ffe08a', '#fffbe6']), (22, ['#c2410f', '#ff9a3c', '#ffe08a']), (24, ['#5a2a4a', '#c2410f', '#ff9a3c']), (24, ['#3a2246', '#5a2a4a']))):
        im = Image.new('RGBA', (52, 52))  # explosión en tonos planos; al final se abre y queda humo
        for y in range(52):
            for x in range(52):
                dx, dy = x + .5 - 26, y + .5 - 26; a = math.atan2(dy, dx); d = math.hypot(dx, dy) / (r * (1 + .12 * math.sin(a * 5 + i) + .07 * math.sin(a * 9 - i * 2)))
                if d < 1 and not (i > 2 and d < (.45 if i == 3 else .72) + .1 * math.sin(a * 4 + i)): im.putpixel((x, y), rgb(l[min(len(l) - 1, int((1 - d) * 1.35 * len(l)))]))
        s[f'boom{i}'] = im
    im = Image.new('RGBA', (250, 16)); g = ImageDraw.Draw(im)  # el rayo del mango largo
    for a, c in ((0, '#7a4bd0'), (3, '#d9a8ff'), (6, '#fffbe6')): g.rectangle((a * 2, a, 249 - a * 3, 15 - a), fill=rgb(c, 200 if a == 0 else 255))
    s['rayo'] = im
    return s
