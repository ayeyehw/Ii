# Las 30 armas propias de La Plaza: seis familias (espada, lanza, martillo, arco, ballesta, bastón) en los cinco minerales de
# las vetas. 32x32, apuntando arriba a la derecha como las armas de las mazmorras. Mismo método que detalladas.py: piezas a lo
# largo del arma (a) y de lado (b), luz desde arriba a la izquierda (b<0 es el lado claro), siete tonos por material con el
# matiz corrido y contorno del tono más oscuro. Obsidiana y lunar llevan detalles propios.
# Uso: python3 -I propias.py <carpeta> [lado]   (saca <familia>_<mineral>.png y la lámina propias.png)
#   lado 32 (ícono, por defecto) o más chico para la mano: las mismas formas muestreadas con menos pixeles; las bandas de luz,
#   filo y canaleta se ensanchan para seguir midiendo un pixel.
import sys, os, math
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
S = int(sys.argv[2]) if len(sys.argv) > 2 else 32; F = S / 32; K = 1 / F  # K: cuánto se ensancha una banda de un pixel
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
RAMPAS = {k: [hx(c) for c in v] for k, v in {
  'cobre': ['#22100a', '#56240f', '#8a3f1e', '#b85a28', '#de7d3a', '#f4a865', '#ffe0b8'],
  'hierro': ['#16161e', '#30323e', '#4c5060', '#6e7486', '#9aa0b2', '#c8cedc', '#f2f4f8'],
  'plata': ['#1a1e2e', '#3c4460', '#5e6886', '#8892ae', '#b4bcd4', '#dde3f1', '#ffffff'],
  'obsidiana': ['#08040e', '#1a0c28', '#2c1644', '#442664', '#62388e', '#9064c8', '#d0aefc'],
  'lunar': ['#08122a', '#142c56', '#224c86', '#3872b4', '#5c9ede', '#98d2f4', '#f0fcff'],
  'oro': ['#201204', '#4e320a', '#805414', '#b88424', '#e2b040', '#ffe082', '#fff6d0'],
  'madera': ['#160c05', '#34200e', '#543418', '#764c24', '#9a6834', '#be8a4c', '#dcb078'],
  'cuero': ['#140806', '#30140c', '#4c2214', '#6a3420', '#8a4a2c', '#a86440', '#c8865c'],
  'brasa': ['#4a1006', '#901e0a', '#d04416', '#f47a24', '#ffb040', '#ffe08a', '#fff8e0'],
  'verdin': ['#0c2a22', '#14463a', '#1e6a56', '#2e927a', '#4cbea0', '#86e2c6', '#d4fff0'],
  'oxido': ['#2a0e06', '#5a1e0a', '#8a3410', '#b0501c', '#d0742c', '#e89a50', '#f8c88a'],
  'zafiro': ['#06102e', '#0e2260', '#183c98', '#2a5cc8', '#4a86ec', '#86b6ff', '#dceaff'],
  'nocturno': ['#04060e', '#0a1022', '#121c38', '#1c2a50', '#2a3c6c', '#3e568e', '#5e7ab4'],
  'cuerda': ['#3a3020', '#6a5c40', '#9a8a66', '#c2b48e', '#e2d6b2', '#f2ead0', '#fffaf0'],
}.items()}
# lo que lleva cada mineral: el metal, la gema, el mango, los aros y la envoltura del puño
MIN = {
  'cobre': dict(metal='cobre', gema='verdin', mango='madera', aro='cobre', env='cuero'),
  'hierro': dict(metal='hierro', gema='oxido', mango='madera', aro='hierro', env='cuero'),
  'plata': dict(metal='plata', gema='zafiro', mango='madera', aro='oro', env='cuero'),
  'obsidiana': dict(metal='obsidiana', gema='brasa', mango='nocturno', aro='oro', env='nocturno'),
  'lunar': dict(metal='lunar', gema='lunar', mango='nocturno', aro='plata', env='nocturno'),
}
G = (3.5 * F, S - 3.5 * F)
u = (math.sqrt(0.5), -math.sqrt(0.5)); n = (math.sqrt(0.5), math.sqrt(0.5))
def ab(x, y): vx, vy = (x + 0.5 - G[0]) / F, (y + 0.5 - G[1]) / F; return vx * u[0] + vy * u[1], vx * n[0] + vy * n[1]
def tono(v): return max(1, min(6, int(round(v * 6))))
def luz(b, w, base=0.55, k=0.32): return base - k * (b / max(w, 0.1))
class Lienzo:
    def __init__(s): s.p = {}
    def pieza(s, fn):
        for y in range(S):
            for x in range(S):
                a, b = ab(x, y); r = fn(a, b)
                if r: s.p[(x, y)] = (r[0], tono(r[1]) if isinstance(r[1], float) else r[1])
    def imagen(s, destellos=(), mat_dest='lunar'):
        im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); px = im.load()
        for (x, y), (m, k) in s.p.items(): px[x, y] = (*RAMPAS[m][k], 255)
        ref = dict(s.p)
        for y in range(S):
            for x in range(S):
                if (x, y) in ref: continue
                v = [ref[(x + dx, y + dy)][0] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in ref]
                v = [m for m in v if m != 'cuerda']
                if v: px[x, y] = (*RAMPAS[max(set(v), key=v.count)][0], 255)
        for (x, y) in [(int(x * F), int(y * F)) for x, y in destellos]:
            for dx, dy, k in ((0, 0, 6), (1, 0, 5), (-1, 0, 5), (0, 1, 5), (0, -1, 5)):
                if 0 <= x + dx < S and 0 <= y + dy < S and px[x + dx, y + dy][3] == 0: px[x + dx, y + dy] = (*RAMPAS[mat_dest][k], 255)
        return im
def mango(L, a0, a1, m, ancho=1.2, aros=(), envuelto=None, aro=None):
    def f(a, b):
        if not (a0 <= a <= a1 and abs(b) <= ancho): return None
        for ar in aros:
            if abs(a - ar) < 0.7 * K: return (aro or m['aro'], luz(b, ancho, 0.65, 0.3))
        if envuelto and int((a - a0) / 1.4) % 2 == 0: return (envuelto, luz(b, ancho, 0.5, 0.3))
        return (m['mango'], luz(b, ancho, 0.5, 0.3))
    L.pieza(f)
def gema(L, c, r, mat):
    def f(a, b):
        x, y = a - c[0], b - c[1]; d = math.hypot(x, y)
        if d <= r: return (mat, 0.85 - 0.45 * (y / r) - 0.15 * (d / r))
    L.pieza(f)
def pomo(L, m, r=2.0, c=(-0.6, 0)):
    L.pieza(lambda a, b: (m['aro'], luz(b, r, 0.6, 0.25)) if math.hypot(a - c[0], b - c[1]) <= r else None); gema(L, c, r * 0.58, m['gema'])
def linea(L, p, q, ancho, mat, v):  # un trazo recto en coordenadas (a, b)
    def f(a, b):
        dx, dy = q[0] - p[0], q[1] - p[1]; l2 = dx * dx + dy * dy; t = max(0, min(1, ((a - p[0]) * dx + (b - p[1]) * dy) / l2))
        if math.hypot(a - p[0] - t * dx, b - p[1] - t * dy) <= ancho * K: return (mat, v if not callable(v) else v(a, b))
    L.pieza(f)
# ---------------- familias ----------------
def espada(mine):
    m = MIN[mine]; M = m['metal']; L = Lienzo(); obs, lun = mine == 'obsidiana', mine == 'lunar'
    pomo(L, m); mango(L, 1.4, 6.8, m, 1.15, envuelto=m['env'] if not lun else None, aros=(3, 5) if lun else ())
    def guardia(a, b):
        ab_ = abs(b)
        if ab_ > (6.2 if lun else 5.6): return None
        c = 7.6 + (ab_ / 5.6) ** 2 * (2.4 if lun else 1.6) * (1 if not lun else -0.2)
        if abs(a - c) <= 0.85 * K: return (m['aro'] if mine != 'hierro' else M, luz(b, 5.6, 0.6, 0.2) + (0.15 if a < c else -0.05))
        if ab_ > 4.6 and math.hypot(a - (c + 0.4), ab_ - 5.2) < 1.0: return (m['aro'], 0.75)
    L.pieza(guardia)
    def hoja(a, b):
        if not (8.0 <= a <= 29.6): return None
        w = (2.1 if obs else 1.95) if a < 24.5 else (2.1 if obs else 1.95) * (29.6 - a) / 5.1
        diente = obs and b > 0 and int(a / 1.5) % 2 == 0 and 9 < a < 25
        if abs(b) > w + (0.9 if diente else 0): return None
        if 10 <= a <= 21.5 and abs(b) < 0.5 * K:
            if obs: return ('brasa', 3 if int(a) % 2 else 4)                                  # brasa por dentro
            if lun: return ('lunar', 6 if int(a * 1.4) % 3 == 0 else 4)                        # luz que corre por la hoja
            return (m['aro'] if mine != 'cobre' else 'oro', 5) if int(a * 1.4) % 3 == 0 and 11 <= a <= 20 else (M, 1)  # runas grabadas
        if mine == 'cobre' and a < 12.5 and (int(a * 3) + int(b * 3)) % 5 == 0 and abs(b) < w - 0.7 * K: return ('verdin', 0.55)
        if mine == 'hierro' and 13 < a < 18 and b > 0.6 and (int(a * 2) + int(b * 2)) % 4 == 0: return ('oxido', 0.5)  # una mancha de óxido
        if b < 0 and abs(b) > w - 0.7 * K: return (M, 0.97)
        if b > 0 and abs(b) > w - 0.7 * K: return (M, 0.35)
        return (M, luz(b, w, 0.62, 0.22) + (a - 8) / 22 * 0.1)
    L.pieza(hoja); gema(L, (8.2, 0), 1.0, m['gema'])
    return L.imagen(destellos=((28, 2), (20, 4)) if lun else ())
def lanza(mine):
    m = MIN[mine]; M = m['metal']; L = Lienzo(); obs, lun = mine == 'obsidiana', mine == 'lunar'
    pomo(L, m, 1.6, (-0.4, 0)); mango(L, 0.6, 21.5, m, 1.0, aros=(6, 12, 20.2))
    def cinta(a, b):  # cinta bajo la punta
        if 18.5 <= a <= 21 and 1.2 <= b <= 1.2 + (21 - a) * 1.1 and b >= 1.2 + (21 - a) * 1.1 - 1.6: return ('brasa' if obs else 'zafiro' if mine == 'plata' else 'lunar' if lun else 'cuero', luz(b, 4, 0.55, 0.2))
    L.pieza(cinta)
    def punta(a, b):
        if not (21 <= a <= 30.5): return None
        t = (a - 21) / 9.5; w = 2.8 * math.sin(math.pi * min(1, t * 1.05)) ** 0.8
        if obs and 22 < a < 26 and abs(b) < w + 1.4 and int(a) % 2 == 0: w += 1.2                 # púas laterales
        if abs(b) > w: return None
        if abs(b) < 0.45 * K and a < 28: return (M, 0.95 if not obs else 0.7) if not obs else ('brasa', 4)  # el nervio
        if b < 0 and abs(b) > w - 0.7 * K: return (M, 0.97)
        return (M, luz(b, w, 0.6, 0.25))
    L.pieza(punta)
    if lun:  # alas de medialuna en la base de la punta
        for sg in (-1, 1): L.pieza(lambda a, b, sg=sg: ('lunar', luz(b, 4, 0.7, 0.2)) if 3.8 >= math.hypot(a - 21.5, b - sg * 1.2) >= 2.6 and (b * sg) > 1.0 and a < 23 else None)
    gema(L, (21.2, 0), 1.1, m['gema'])
    return L.imagen(destellos=((29, 1),) if lun else ())
def martillo(mine):
    m = MIN[mine]; M = m['metal']; L = Lienzo(); obs, lun = mine == 'obsidiana', mine == 'lunar'
    pomo(L, m, 1.6, (-0.5, 0)); mango(L, 0.6, 21, m, 1.3, aros=(4.5, 10, 15.5), envuelto=None)
    def cabeza(a, b):
        if not (17.6 <= a <= 26.4): return None
        top = -6.6 - (1.6 if obs and int((a - 17) / 1.8) % 2 == 0 else 0)
        if b < top or b > 6.6: return None
        if (abs(a - 17.8) < 0.6 * K or abs(a - 26.2) < 0.6 * K) and b > -6.8: return (m['aro'] if mine != 'hierro' else 'hierro', luz(b, 7, 0.62, 0.2) + (0.1 if mine == 'hierro' else 0))  # bordes
        if obs:
            if abs(a - 22 - 0.35 * b) < 0.5 and -6 < b < 5.5: return ('brasa', 0.75 - 0.1 * (b / 6))
            if abs(a - 20 + 0.2 * b) < 0.45 and -3 < b < 4: return ('brasa', 0.6)
        if lun and math.hypot(a - 22, b + 0.5) <= 3.2 and math.hypot(a - 23.2, b - 0.8) >= 2.6: return ('lunar', 6 if b < 0 else 5)  # medialuna grabada
        if not obs and not lun and (abs(a - 19.3) < 0.4 or abs(a - 24.7) < 0.4) and abs(abs(b) - 4.6) < 0.5: return (m['aro'], 6)  # remaches
        v = luz(b, 7, 0.55, 0.25) + (0.12 if a > 25.2 else 0) - (0.12 if a < 19 else 0)
        if b > 5.2: v -= 0.15
        return (M, v)
    L.pieza(cabeza)
    if obs: gema(L, (22, -1), 1.4, 'brasa')
    elif not lun: gema(L, (22, 0), 1.1, m['gema'])
    return L.imagen(destellos=((27, 2),) if lun else ())
def arco(mine):
    m = MIN[mine]; M = m['metal']; L = Lienzo(); obs, lun = mine == 'obsidiana', mine == 'lunar'
    am, half, k = 15.5, 13.5, 6.2
    linea(L, (am - half + 0.4, 0.2), (am + half - 0.4, 0.2), 0.42 * K, 'cuerda' if not (obs or lun) else ('brasa' if obs else 'lunar'), 4 if not lun else 6)  # la cuerda
    def brazo(a, b):
        t = (a - am) / half
        if abs(t) > 1: return None
        c = -k * (1 - t * t); g = 1.15 if abs(t) < 0.75 else 1.15 * (1 - (abs(t) - 0.75) * 2.2)
        if abs(b - c) > max(0.5 * K, g): return None
        mat = (M if (abs(t) > 0.62 or obs or lun) else m['mango'])                  # madera al medio, metal en las puntas
        if abs(t) < 0.12: return (m['env'] if not lun else 'plata', luz(b - c, 1.2, 0.55, 0.3))  # el puño
        if not (obs or lun) and abs(abs(t) - 0.62) < 0.05: return (m['aro'], 0.8)
        if obs and abs(b - c) < 0.35 and 0.2 < abs(t) < 0.85: return ('brasa', 3)
        return (mat, luz(b - c, 1.2, 0.58, 0.3))
    L.pieza(brazo)
    for s in (-1, 1): gema(L, (am + s * (half - 0.3), 0.0), 0.9, m['gema'])            # remates en las puntas
    if lun: gema(L, (am, -k - 0.4), 1.4, 'lunar')
    return L.imagen(destellos=((8, 4), (25, 10)) if lun else ())
def ballesta(mine):
    m = MIN[mine]; M = m['metal']; L = Lienzo(); obs, lun = mine == 'obsidiana', mine == 'lunar'
    def culata(a, b):
        if -0.5 <= a <= 19 and abs(b) <= (1.7 if a < 5 else 1.2): return (m['mango'], luz(b, 1.6, 0.5, 0.3) - (0.1 if 9 < a < 11 else 0))
    L.pieza(culata)
    mango(L, 6, 8.5, m, 1.25, aros=(), envuelto=m['env'])
    linea(L, (12.6, -6.6), (13.4, 0), 0.4, 'cuerda', 4); linea(L, (12.6, 6.6), (13.4, 0), 0.4, 'cuerda', 4)
    def arcos(a, b):  # el arco atravesado, combado hacia adelante
        if abs(b) > 7.2: return None
        c = 16.6 + 1.6 * (1 - (b / 7.2) ** 2)
        if abs(a - c) <= 0.85 * K: return (M, luz(b, 7, 0.62, 0.25) + (0.12 if a < c else -0.05))
    L.pieza(arcos)
    linea(L, (12.5, 0), (27.5, 0), 0.5, 'madera' if not lun else 'plata', 0.65)         # el virote
    def punta(a, b):
        if 27 <= a <= 30.4 and abs(b) <= 1.6 * (30.4 - a) / 3.4 + 0.2: return (M if not obs else 'brasa', luz(b, 1.6, 0.7, 0.25))
    L.pieza(punta)
    gema(L, (17.6, 0), 1.0, m['gema'])
    if obs: L.pieza(lambda a, b: ('brasa', 4) if abs(abs(b) - 7.4) < 0.6 and abs(a - 16.8) < 0.8 else None)
    return L.imagen(destellos=((22, 2),) if lun else ())
def baston(mine):
    m = MIN[mine]; L = Lienzo(); obs, lun = mine == 'obsidiana', mine == 'lunar'
    pomo(L, m, 1.5, (-0.4, 0)); mango(L, 0.6, 21.5, m, 1.1, aros=(5, 11, 17, 20.6))
    C = (24.8, 0.0)
    if mine == 'cobre':  # alambre de cobre enrollado alrededor de un cristal de verdín
        gema(L, C, 2.6, 'verdin')
        L.pieza(lambda a, b: ('cobre', luz(b, 3.4, 0.65, 0.25)) if abs(math.hypot(a - C[0], b) - 3.2) < 0.55 and int((math.atan2(b, a - C[0]) + 4) * 2.2) % 2 == 0 else None)
    elif mine == 'hierro':  # jaula de hierro con una brasa de óxido adentro
        gema(L, C, 2.4, 'oxido')
        for ang in (-60, 0, 60, 120, 180, 240):
            r = math.radians(ang); linea(L, (C[0] + math.cos(r) * 1.2, math.sin(r) * 1.2), (C[0] + math.cos(r) * 3.4, math.sin(r) * 3.4), 0.45, 'hierro', 0.7)
        L.pieza(lambda a, b: ('hierro', luz(b, 3.6, 0.6, 0.25)) if abs(math.hypot(a - C[0], b) - 3.3) < 0.5 else None)
    elif mine == 'plata':  # anillo de plata con un zafiro y dos alas
        L.pieza(lambda a, b: ('plata', luz(b, 4, 0.66, 0.25)) if abs(math.hypot(a - C[0], b) - 3.2) < 0.75 else None)
        for sg in (-1, 1): linea(L, (C[0] - 1, sg * 3.6), (C[0] - 3.6, sg * 5.4), 0.6, 'oro', lambda a, b: luz(b, 5, 0.65, 0.2))
        gema(L, C, 2.2, 'zafiro')
    elif obs:  # racimo de vidrio aserrado con corazón de brasa
        for ang, l in ((0, 6.2), (-38, 5.0), (38, 5.0), (-75, 3.6), (75, 3.6)):
            r = math.radians(ang)
            def cr(a, b, r=r, l=l):
                ta, tb = (a - 22.4) * math.cos(r) + b * math.sin(r), -(a - 22.4) * math.sin(r) + b * math.cos(r)
                if 0 <= ta <= l and abs(tb) <= 1.3 * (1 - ta / l) + 0.25: return ('obsidiana', luz(tb, 1.4, 0.62, 0.3) + (0.25 if ta > l - 1.2 else 0))
            L.pieza(cr)
        gema(L, (23.2, 0), 1.6, 'brasa')
    else:  # medialuna que abraza el orbe
        L.pieza(lambda a, b: ('plata', luz(b, 6, 0.65, 0.25) + (0.25 if 6.2 - math.hypot(a - C[0], b) < 0.8 and b < 0 else 0)) if math.hypot(a - C[0], b) <= 6.2 and math.hypot(a - C[0] - 1.8, b + 1.2) >= 5.0 else None)
        gema(L, (C[0] + 0.7, -0.4), 2.7, 'lunar')
        L.pieza(lambda a, b: ('lunar', luz(b, 4, 0.5, 0.2)) if 17.5 <= a <= 21 and 1.4 + (a - 17.5) * 0.9 - 0.2 <= b <= 1.4 + (a - 17.5) * 0.9 + 1.2 else None)
    return L.imagen(destellos=((29, 3), (27, 10), (19, 6)) if lun else ((29, 4),) if mine == 'plata' else ())
FAMS = {'espada': espada, 'lanza': lanza, 'martillo': martillo, 'arco': arco, 'ballesta': ballesta, 'baston': baston}
lam = Image.new('RGBA', (S * len(FAMS), S * len(MIN)), (0, 0, 0, 0))
for j, mine in enumerate(MIN):
    for i, (f, fn) in enumerate(FAMS.items()): im = fn(mine); im.save(f'{OUT}/{f}_{mine}.png'); lam.alpha_composite(im, (i * S, j * S))
lam.save(f'{OUT}/propias.png'); print(lam.size)
