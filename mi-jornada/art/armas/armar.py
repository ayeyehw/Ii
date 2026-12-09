# Armas de las mazmorras: recorta cada arma de las hojas de art/armas/hojas, le da familia, calidad, elemento y nombre,
# la pega en el atlas de objetos (prefijo hx_) y escribe lib/plaza-armas-lista.mjs.
# Uso (desde mi-jornada): python3 -I art/armas/armar.py [hoja-de-contacto.png]
# Es idempotente: quita los hx_ anteriores del atlas y los vuelve a pegar.
# Arte temporal de prototipo: ver art/armas/LEEME.md.
import colorsys, json, sys
from collections import deque
from PIL import Image, ImageDraw
import json, sys
from collections import deque
from PIL import Image, ImageDraw

HOJAS = [44, 45, 46, 47, 48, 50]

def piezas(im):
    w, h = im.size; a = im.getchannel('A').load(); visto = set(); out = []
    for y in range(h):
        for x in range(w):
            if a[x, y] == 0 or (x, y) in visto: continue
            q = deque([(x, y)]); visto.add((x, y)); x0 = x1 = x; y0 = y1 = y; n = 0
            while q:
                cx, cy = q.popleft(); n += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in visto and a[nx, ny] > 0:
                            visto.add((nx, ny)); q.append((nx, ny))
            out.append([x0, y0, x1 - x0 + 1, y1 - y0 + 1, n])
    return out

def unir(ps):
    # junta pedacitos sueltos (chispas, gemas) con la pieza grande cuya caja toca
    grandes = [p for p in ps if p[4] >= 30]; chicos = [p for p in ps if p[4] < 30]
    for c in chicos:
        cx, cy = c[0] + c[2] / 2, c[1] + c[3] / 2; mejor = None
        for g in grandes:
            d = max(g[0] - cx, cx - (g[0] + g[2]), 0) + max(g[1] - cy, cy - (g[1] + g[3]), 0)
            if d <= 4 and (mejor is None or d < mejor[0]): mejor = (d, g)
        if mejor:
            g = mejor[1]; x0 = min(g[0], c[0]); y0 = min(g[1], c[1])
            g[2] = max(g[0] + g[2], c[0] + c[2]) - x0; g[3] = max(g[1] + g[3], c[1] + c[3]) - y0; g[0], g[1] = x0, y0
    return grandes

def recortar():
    todas = []
    for h in HOJAS:
        im = Image.open(f'art/armas/hojas/{h}.png').convert('RGBA'); ps = []
        for g in unir(piezas(im)):
            if g[2] <= 36 and g[3] <= 36: ps.append(g); continue
            # varias armas pegadas: se cortan por la grilla de 32 de la hoja
            for cy in range(g[1] // 32 * 32, g[1] + g[3], 32):
                for cx in range(g[0] // 32 * 32, g[0] + g[2], 32):
                    c = im.crop((cx, cy, cx + 32, cy + 32)); b = c.getbbox()
                    if b and sum(1 for v in c.getchannel('A').tobytes() if v) >= 30: ps.append([cx + b[0], cy + b[1], b[2] - b[0], b[3] - b[1], 0])
        ps.sort(key=lambda p: (round((p[1] + p[3] / 2) / 32), p[0]))
        todas += [im.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])) for p in ps]
    return todas

# familia por número de pieza (en el orden de recortar(); ver la hoja de contacto)
def rangos(*rs): return {i for a, b in rs for i in range(a, b + 1)}
FAMILIA = {
    'martillo': rangos((9, 10), (40, 43), (57, 92)),
    'hacha': rangos((0, 8), (11, 39), (175, 175), (330, 331), (333, 334)),
    'lanza': rangos((93, 119), (176, 177)),
    'tirador': rangos((120, 126)),
    'baston': rangos((127, 174), (178, 195)),
}
def familia(i):
    for f, s in FAMILIA.items():
        if i in s: return f
    return 'espada'

def color(ico):
    # tono dominante de los pixeles con color (sin contorno ni grises)
    px = [p for p in ico.get_flattened_data() if p[3] > 0]
    vivos = []
    for r, g, b, a in px:
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if s > 0.35 and 0.25 < l < 0.85: vivos.append((h, s, l))
    sat = len(vivos) / max(1, len(px))
    if sat < 0.18:
        l = sum(colorsys.rgb_to_hls(r / 255, g / 255, b / 255)[1] for r, g, b, a in px) / len(px)
        return None if l > 0.33 else 'sombra', sat, len({p[:3] for p in px})
    hs = sorted(h for h, s, l in vivos); h = hs[len(hs) // 2] * 360
    el = ('fuego' if h < 20 or h >= 345 else 'fuego' if h < 45 else 'luz' if h < 65 else 'veneno' if h < 160 else
          'hielo' if h < 215 else 'agua' if h < 245 else 'arcano' if h < 300 else 'rosa')
    if el == 'fuego' and sat < 0.35 and h >= 20: el = None  # madera y cobre: sin elemento
    return el, sat, len({p[:3] for p in px})

NOMBRE = {
    'espada': ['Espada', 'Hoja', 'Mandoble', 'Sable', 'Estoque', 'Filo', 'Tizona', 'Montante'],
    'hacha': ['Hacha', 'Segur', 'Bardiche', 'Destral', 'Hachuela'],
    'martillo': ['Martillo', 'Maza', 'Mazo', 'Lucero', 'Porra'],
    'lanza': ['Lanza', 'Tridente', 'Pica', 'Alabarda', 'Partesana'],
    'tirador': ['Ballesta', 'Ballesta ligera', 'Ballesta pesada'],
    'baston': ['Bastón', 'Varita', 'Cetro', 'Báculo', 'Vara'],
}
FEM = {'Ballesta', 'Ballesta ligera', 'Ballesta pesada', 'Espada', 'Hoja', 'Tizona', 'Hacha', 'Segur', 'Hachuela', 'Maza', 'Porra', 'Lanza', 'Pica', 'Alabarda', 'Partesana', 'Varita', 'Vara'}
DE = {None: ['de Hierro', 'de Acero', 'de Bronce', 'del Herrero', 'de Plata', 'del Camino'], 'sombra': ['de Obsidiana', 'de la Noche', 'del Cuervo'],
      'fuego': ['de Brasa', 'de la Forja', 'del Volcán', 'de Ceniza'], 'luz': ['del Alba', 'del Sol', 'de Oro'], 'veneno': ['de Jade', 'del Pantano', 'de la Hiedra'],
      'hielo': ['de Escarcha', 'del Glaciar', 'de Cristal'], 'agua': ['de la Marea', 'del Río', 'de Zafiro'], 'arcano': ['Arcana', 'de Amatista', 'del Eclipse'],
      'rosa': ['de Rosa', 'de Cuarzo', 'del Ocaso']}
ADJ = {'Arcana': ('Arcano', 'Arcana')}
EPITETO = ['', ' Antigua', ' Errante', ' del Vigía', ' Real', ' Gemela', ' Perdida', ' del Faro', ' Silenciosa', ' Mayor', ' del Eco', ' Tallada']

def nombre(fam, el, i, usados):
    base = NOMBRE[fam]; des = DE[el]
    for k in range(len(base) * len(des) * len(EPITETO)):
        n = base[(i + k) % len(base)]; d = des[(i // len(base) + k) % len(des)]; e = EPITETO[k // (len(base) * len(des)) % len(EPITETO)]
        if d in ADJ: d = ADJ[d][1 if n in FEM else 0]
        if e and n not in FEM: e = e.replace('Antigua', 'Antiguo').replace('Perdida', 'Perdido').replace('Silenciosa', 'Silencioso').replace('Tallada', 'Tallado').replace('Gemela', 'Gemelo')
        t = f'{n} {d}{e}'
        if t not in usados: usados.add(t); return t
    raise SystemExit('sin nombres')

def main():
    icos = recortar()
    datos = []
    for i, ico in enumerate(icos):
        el, sat, ncol = color(ico)
        datos.append({'i': i, 'fam': familia(i), 'el': el, 'puntos': ncol + ico.width * ico.height / 60 + sat * 12})
    # armas míticas (art/armas/gt): legendarias con familia, elemento y nombre propios
    for f, fam, el, nom, w, h in json.load(open('art/armas/gt/lista.json')):
        datos.append({'i': len(icos), 'fam': fam, 'el': el, 'q': 5, 'nombre': nom, 'propio': True}); icos.append(Image.open(f'art/armas/gt/{f}.png').convert('RGBA'))
    # calidad: dentro de cada familia, por lo elaborada que se ve (colores, tamaño, color vivo)
    CORTES = [(0.18, 1), (0.45, 2), (0.70, 3), (0.90, 4), (1.01, 5)]
    for f in NOMBRE:
        fs = sorted((d for d in datos if d['fam'] == f and not d.get('propio')), key=lambda d: d['puntos'])
        for k, d in enumerate(fs): d['q'] = next(q for c, q in CORTES if k / max(1, len(fs) - 1) < c or c > 1)
    usados = {d['nombre'] for d in datos if d.get('propio')}
    for d in datos:
        if not d.get('propio'): d['nombre'] = nombre(d['fam'], d['el'], d['i'], usados)
        d['id'] = f"hx{d['i']:03d}"

    ATLAS = 'public/jornada/plaza/objetos'
    mapa = {k: v for k, v in json.load(open(ATLAS + '.json')).items() if not k.startswith('hx_')}
    base = Image.open(ATLAS + '.png').convert('RGBA')
    alto = max(y + h for x, y, w, h in mapa.values())
    ancho, paso = 512, 34
    porfila = ancho // paso
    out = Image.new('RGBA', (ancho, alto + 2 + paso * ((len(icos) + porfila - 1) // porfila)), (0, 0, 0, 0))
    out.alpha_composite(base.crop((0, 0, base.width, alto)), (0, 0))
    for d, ico in zip(datos, icos):
        x, y = (d['i'] % porfila) * paso, alto + 2 + (d['i'] // porfila) * paso
        out.alpha_composite(ico, (x, y)); mapa['hx_' + d['id'][2:]] = [x, y, ico.width, ico.height]
    out.save(ATLAS + '.png'); json.dump(mapa, open(ATLAS + '.json', 'w'), separators=(',', ':'))

    filas = ',\n'.join(f"  [{json.dumps(d['id'])}, {json.dumps(d['nombre'], ensure_ascii=False)}, '{d['fam']}', {d['q']}, {json.dumps(d['el'])}{', 1' if d.get('propio') else ''}]" for d in datos)
    open('lib/plaza-armas-lista.mjs', 'w').write(
        '// Generado por art/armas/armar.py: no editar a mano.\n'
        '// [id, nombre, familia, calidad 1-5, elemento, 1 si el nombre es propio]. El ícono es hx_ + número en plaza/objetos.png.\n'
        f'export const ARMAS = [\n{filas},\n];\n')
    if len(sys.argv) > 1:
        S = 3; col = 16; celda = 34 * S
        hoja = Image.new('RGBA', (col * celda, ((len(icos) + col - 1) // col) * (celda + 24)), (40, 40, 48, 255)); dr = ImageDraw.Draw(hoja)
        QC = ['#888', '#eee', '#6c6', '#6af', '#c8f', '#fa4']
        for d, ico in zip(datos, icos):
            X = (d['i'] % col) * celda; Y = (d['i'] // col) * (celda + 24)
            hoja.alpha_composite(ico.resize((ico.width * S, ico.height * S), Image.NEAREST), (X + 2, Y + 24))
            dr.text((X + 2, Y), f"{d['i']} {d['fam'][:4]} q{d['q']}", fill=QC[d['q']]); dr.text((X + 2, Y + 11), d['nombre'][:17], fill='#ffe')
        hoja.save(sys.argv[1])
    from collections import Counter
    print(len(datos), Counter(d['fam'] for d in datos), Counter(d['q'] for d in datos), Counter(d['el'] for d in datos), out.size)

main()
