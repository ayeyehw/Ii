# Armas propias con el detalle de las armas de las mazmorras (≈32 px, apuntando arriba a la derecha).
# Cada arma se arma con piezas a lo largo del mango (a) y de lado (b): la luz viene de arriba a la izquierda, así que el lado b<0
# es el claro. Cada material tiene siete tonos con el matiz corrido (sombras frías, brillos cálidos) y el contorno es su tono
# más oscuro. Uso: python3 -I detalladas.py <carpeta>
import sys, os, math
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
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
  'nocturno': ['#04060e', '#0a1022', '#121c38', '#1c2a50', '#2a3c6c', '#3e568e', '#5e7ab4'],
}.items()}
S = 32; G = (3.5, 28.5)
u = (math.sqrt(0.5), -math.sqrt(0.5)); n = (math.sqrt(0.5), math.sqrt(0.5))
def ab(x, y, o=G): vx, vy = x + 0.5 - o[0], y + 0.5 - o[1]; return vx * u[0] + vy * u[1], vx * n[0] + vy * n[1]
def tono(v): return max(1, min(6, int(round(v * 6))))  # 0 queda para el contorno
class Lienzo:
    def __init__(s): s.p = {}
    def pon(s, x, y, mat, v):
        if 0 <= x < S and 0 <= y < S: s.p[(x, y)] = (mat, tono(v) if isinstance(v, float) else v)
    def pieza(s, fn):  # fn(a, b) -> (mat, v) o None, para cada pixel
        for y in range(S):
            for x in range(S):
                a, b = ab(x, y); r = fn(a, b)
                if r: s.pon(x, y, *r)
    def imagen(s, brillos=()):
        im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); px = im.load()
        for (x, y), (m, k) in s.p.items(): px[x, y] = (*RAMPAS[m][k], 255)
        ref = dict(s.p)
        for y in range(S):  # contorno: el tono más oscuro del material vecino
            for x in range(S):
                if (x, y) in ref: continue
                v = [ref[(x + dx, y + dy)][0] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in ref]
                if v: px[x, y] = (*RAMPAS[max(set(v), key=v.count)][0], 255)
        for (x, y, m, k) in brillos: px[x, y] = (*RAMPAS[m][k], 255)
        return im
def luz(b, w, base=0.55, k=0.32): return base - k * (b / max(w, 0.1))  # el lado b<0 mira a la luz
def mango(L, a0, a1, mat='madera', ancho=1.25, aros=(), aro='oro', envuelto=None):
    def f(a, b):
        if not (a0 <= a <= a1 and abs(b) <= ancho): return None
        for ar in aros:
            if abs(a - ar) < 0.7: return (aro, luz(b, ancho, 0.62, 0.3))
        if envuelto and int((a - a0) / 1.4) % 2 == 0: return (envuelto, luz(b, ancho, 0.5, 0.3))
        return (mat, luz(b, ancho, 0.5, 0.3))
    L.pieza(f)
def gema(L, c, r, mat):  # una gema redonda con brillo arriba a la izquierda y sombra abajo
    def f(a, b):
        x, y = a - c[0], b - c[1]; d = math.hypot(x, y)
        if d > r: return None
        return (mat, 0.85 - 0.45 * (y / r) - 0.15 * (d / r))
    L.pieza(f)
def espada_cobre():
    L = Lienzo()
    def pomo(a, b):  # aro de cobre alrededor del pomo
        d = math.hypot(a + 0.6, b)
        if d <= 2.1: return ('cobre', luz(b, 2.1, 0.6, 0.25))
    L.pieza(pomo); gema(L, (-0.6, 0), 1.2, 'verdin')
    mango(L, 1.4, 6.8, 'cuero', 1.15, envuelto='madera')
    def guardia(a, b):  # brazos que se curvan hacia la hoja y terminan en bolita
        ab_ = abs(b)
        if ab_ > 5.6: return None
        c = 7.6 + (ab_ / 5.6) ** 2 * 1.6
        if abs(a - c) <= 0.85: return ('cobre', luz(b, 5.6, 0.6, 0.2) + (0.15 if a < c else -0.05))
        if ab_ > 4.6 and math.hypot(a - (c + 0.4), ab_ - 5.2) < 1.0: return ('cobre', 0.75)
    L.pieza(guardia)
    def hoja(a, b):
        if not (8.0 <= a <= 29.6): return None
        w = 1.95 if a < 24.5 else 1.95 * (29.6 - a) / 5.1
        if abs(b) > w: return None
        if 10 <= a <= 21.5 and abs(b) < 0.5: return (('oro', 5) if int(a * 1.4) % 3 == 0 else ('cobre', 1)) if 11 <= a <= 20 else ('cobre', 0.2)  # canaleta con runas grabadas
        if a < 12.5 and ((int(a * 3) + int(b * 3)) % 5 == 0) and abs(b) < w - 0.7: return ('verdin', 0.55)  # pátina de verdín cerca de la guardia
        if b < 0 and abs(b) > w - 0.7: return ('cobre', 0.97)                            # el filo con luz
        if b > 0 and abs(b) > w - 0.7: return ('cobre', 0.35)                            # el filo en sombra
        return ('cobre', luz(b, w, 0.62, 0.22) + (a - 8) / 22 * 0.1)
    L.pieza(hoja)
    gema(L, (8.2, 0), 1.0, 'verdin')
    return L.imagen()
def martillo_obsidiana():
    L = Lienzo()
    gema(L, (-0.5, 0), 1.5, 'brasa')
    mango(L, 0.6, 21, 'nocturno', 1.35, aros=(4.5, 10, 15.5), aro='oro', envuelto=None)
    def cabeza(a, b):
        if not (17.6 <= a <= 26.4): return None
        top = -7.2 - (1.6 if int((a - 17) / 1.8) % 2 == 0 else 0)           # dientes de vidrio arriba
        if b < top or b > 6.6: return None
        if abs(b) <= 6.6 and (abs(a - 17.8) < 0.6 or abs(a - 26.2) < 0.6) and b > -6.8: return ('oro', luz(b, 7, 0.6, 0.2))  # los bordes de oro
        if abs(a - 22 - 0.35 * b) < 0.5 and -6 < b < 5.5: return ('brasa', 0.75 - 0.1 * (b / 6))  # la grieta de brasa
        if abs(a - 20 + 0.2 * b) < 0.45 and -3 < b < 4: return ('brasa', 0.6)
        v = luz(b, 7, 0.55, 0.25) + (0.1 if a > 25 else 0) - (0.12 if a < 19 else 0)
        return ('obsidiana', v if b > top + 1 else 0.85)
    L.pieza(cabeza)
    gema(L, (22, -1), 1.4, 'brasa')                                          # el corazón encendido
    return L.imagen()
def baston_lunar():
    L = Lienzo()
    gema(L, (-0.4, 0), 1.4, 'plata')
    mango(L, 0.6, 21.5, 'nocturno', 1.15, aros=(5, 11, 17, 20.6), aro='plata')
    C = (24.5, 0.0)
    def luna(a, b):  # medialuna que abraza el orbe
        d1 = math.hypot(a - C[0], b - C[1]); d2 = math.hypot(a - (C[0] + 1.8), b - (C[1] - 1.2))
        if d1 <= 6.2 and d2 >= 5.0: return ('plata', luz(b, 6, 0.65, 0.25) + (0.25 if 6.2 - d1 < 0.8 and b < 0 else 0))
    L.pieza(luna)
    gema(L, (25.2, -0.4), 2.7, 'lunar')                                     # el orbe de luna
    def cinta(a, b):  # una cinta que cuelga bajo la luna
        if 17.5 <= a <= 21 and 1.4 <= b <= 1.4 + (a - 17.5) * 0.9 + 1.2 and b >= 1.4 + (a - 17.5) * 0.9 - 0.2: return ('lunar', luz(b, 4, 0.5, 0.2))
    L.pieza(cinta)
    im = L.imagen(); px = im.load()
    for (x, y) in ((29, 3), (27, 10), (19, 6)):  # destellos en cruz alrededor
        for dx, dy, k in ((0, 0, 6), (1, 0, 5), (-1, 0, 5), (0, 1, 5), (0, -1, 5)):
            if 0 <= x + dx < S and 0 <= y + dy < S and px[x + dx, y + dy][3] == 0: px[x + dx, y + dy] = (*RAMPAS['lunar'][k], 255)
    return im
M = {'espada_cobre': espada_cobre(), 'martillo_obsidiana': martillo_obsidiana(), 'baston_lunar': baston_lunar()}
for k, im in M.items(): im.save(f'{OUT}/{k}.png')
print(list(M))
