# La Catedral: un fondo de 384×224 por tipo de sala, más las puertas y la columna. Todo sale de un mapa de alturas iluminado desde arriba a la izquierda.
# Cada píxel se calcula 4×4 veces y se queda con el tono más repetido, para que el borde salga limpio. Uso: python3 sala.py <carpeta de salida>
import sys, os, math, numpy as np
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); W, H, T, Z = 384, 224, 48, 4
R = {'muro': '1b1a35 2a2a4c 3d4068 565c86 767fa4', 'talla': '2b2b50 474b78 6a709e 949cc0 c3cadf', 'fondo': '0c0b1c 13122a 1b1b38 262747 343759', 'oro': '4c2c2a 86512e bd8238 e6b95a fbe7a0',
 'losaA': '1f2044 2a2c56 363a68 434a7c 565f92', 'losaB': '262a52 343a68 444c7e 566094 6c78aa', 'losaC': '191a3a 22244a 2d305a 393e6c 4a5182', 'junta': '101026 14152f 191b38 1f2242 262a4e', 'tapiz': '33122f 551b3c 7c2747 a03a50 c05a5c', 'plomo': '0b0a16 0f0e1e 151428 1d1c36 282846',
 'madera': '241626 3a2230 57343a 774c46 9a6a55', 'madera2': '2c1a2a 462935 653f41 86584d a87a60', 'agua': '1a3a6a 24609a 3a92c4 72c8e4 d2f6fa', 'cera': '8a6a6a c8a890 f0dcb8 fff4d8 ffffff', 'llama': 'e8622c ff9a3a ffc95a ffeaa0 ffffff', 'musgo': '18382f 25533c 3a7548 5b9a55 8cc070',
 'cielo': '0a1030 0f1a44 16285e 24407e 3c62a2', 'luna': 'a8b8dc ccd8ee e8f0fa ffffff ffffff', 'rojo': '5a1034 98203f d8404c ff7a5c ffc08a', 'azul': '15246e 2348a8 3a7ee0 68b8ff bdeaff', 'ambar': '7a3a1a b86a20 f0a830 ffd45c fff2b0', 'verde': '0f4440 1a7560 34b080 7ae09c d0ffc8', 'lila': '3a1a6a 6630a8 9a55dc c890f8 ecd4ff',
 'marmol': '3a3a66 62689a 8c94c0 b8c0dc e6eaf6', 'negro': '100a1c 1a1030 241640 3a2658 54407c', 'humo': '241a2c 46323e 6e5058 a08088 d0b8b4', 'libroR': '3e1330 6e2038 a03844 c85c54 e08a70', 'libroA': '1a2250 28407e 3c66a8 5a92c8 8cc0e0', 'libroV': '16382f 265a40 3e8050 64a868 98cc88', 'libroO': '4a2c24 7c4e2c b07c3c d8ac5c f0d490', 'vacio': '020206 05050c 090916 0e0e20 16162e'}
N = list(R); PAL = np.array([[[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()] for v in R.values()], np.uint8)
def ruido(w, h, c, seed):  # ruido suave de tamaño c
    g = np.random.default_rng(seed).random((h // c + 3, w // c + 3)); y, x = np.mgrid[0:h, 0:w] / c; i, j = y.astype(int), x.astype(int); u, v = y - i, x - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (g[i, j] * (1 - v) + g[i, j + 1] * v) * (1 - u) + (g[i + 1, j] * (1 - v) + g[i + 1, j + 1] * v) * u
class Lienzo:
    def __init__(s, w, h, mat='vacio', claro=False):
        s.w, s.h = w, h; s.y, s.x = (np.mgrid[0:h * Z, 0:w * Z] + .5) / Z; s.m = np.full(s.x.shape, N.index(mat)); s.a = np.zeros(s.x.shape); s.t = np.full(s.x.shape, -1.); s.v = np.full(s.x.shape, not claro); s.d = np.zeros(s.x.shape)
    def pon(s, q, mat=None, alt=None, tono=None, mas=False, dt=None):
        s.v[q] = True
        if mat is not None: s.m[q] = N.index(mat); s.t[q] = -1; s.d[q] = 0
        if alt is not None: al = np.broadcast_to(alt, s.x.shape)[q]; s.a[q] = s.a[q] + al if mas else al
        if tono is not None: s.t[q] = np.broadcast_to(tono, s.x.shape)[q]
        if dt is not None: s.d[q] = np.broadcast_to(dt, s.x.shape)[q]
    def caja(s, x0, y0, x1, y1): return (s.x >= x0) & (s.x < x1) & (s.y >= y0) & (s.y < y1)
    def disco(s, cx, cy, rx, ry=None): return ((s.x - cx) / rx) ** 2 + ((s.y - cy) / (ry or rx)) ** 2 < 1
    def arco(s, cx, w, y0, ys, y1):  # arco en punta: w de ancho, punta en y0, nace en ys, baja hasta y1
        a = ys - y0; r = (a * a + w * w / 4) / w; k = r - w / 2; dy = np.minimum(s.y - ys, 0)
        return (np.abs(s.x - cx) < w / 2) & (s.y < y1) & (((s.x - cx - k) ** 2 + dy ** 2 < r * r) & ((s.x - cx + k) ** 2 + dy ** 2 < r * r))
    def linea(s, pts, g):
        q = np.zeros(s.x.shape, bool)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            dx, dy = x1 - x0, y1 - y0; u = np.clip(((s.x - x0) * dx + (s.y - y0) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1); q |= (s.x - x0 - u * dx) ** 2 + (s.y - y0 - u * dy) ** 2 < g * g / 4
        return q
    def sale(s, k=.16, sombra=5):  # luz + sombra que tira lo alto sobre lo bajo
        gy, gx = np.gradient(s.a, 1 / Z); L = .5 + k * np.clip(gx * .75 + gy * 1., -2.6, 2.6)
        som = np.zeros(s.x.shape)
        for i in range(1, sombra * 2 + 1):
            n = i * Z // 2; b = np.pad(s.a, ((n, 0), (n, 0)), 'edge')[:-n, :-n]; som = np.maximum(som, np.clip((b - s.a - i * .5) / 2.5, 0, 1))
        L = L - .3 * som + s.d; t = np.where(s.t >= 0, s.t, np.clip(np.floor(L * 5), 0, 4)).astype(int)
        key = np.where(s.v, s.m * 5 + t + 1, 0).reshape(s.h, Z, s.w, Z).transpose(0, 2, 1, 3).reshape(s.h, s.w, -1); cu = (key[..., None] == key[..., None, :]).sum(-1); kk = np.take_along_axis(key, cu.argmax(-1)[..., None], -1)[..., 0]
        o = np.zeros((s.h, s.w, 4), np.uint8); q = kk > 0; o[q, :3] = PAL.reshape(-1, 3)[kk[q] - 1]; o[q, 3] = 255; return o
def sillares(L, q, bw, bh, mat, alt, seed, g=.8):  # hiladas de piedra trabadas, cada bloque con su tono
    f = np.floor(L.y / bh); x = L.x + (f % 2) * bw / 2; c = np.floor(x / bw); u, v = x % bw, L.y % bh; b = np.minimum(np.minimum(u, bw - u), np.minimum(v, bh - v))
    rr = np.sin(f * 127.1 + c * 311.7 + seed * 7.3) * 43758.5; rr -= np.floor(rr); L.pon(q, mat, alt + np.clip(b / 1.2, 0, 1) * 1.1, dt=(rr - .5) * .22); L.pon(q & (b < g / 2), 'junta', alt)
# ---------- muro ----------
def vidrio(L, cx, w, y0, ys, y1, i, rota=0):
    q = L.arco(cx, w, y0, ys, y1); cols = [('rojo', 'ambar', 'azul'), ('azul', 'lila', 'ambar'), ('verde', 'azul', 'ambar'), ('lila', 'rojo', 'azul')][i % 4]; cy = (y0 + y1) / 2 - 1; x, y = L.x - cx, L.y - cy; r = np.hypot(x, y); an = np.arctan2(y, x)
    gaj = np.floor((an / math.tau + .5) * 8); z = np.where(r < 3.2, 0, np.where(r < 7.6, 1 + gaj, 20 + np.floor((y + 40) / 6) * 3 + (x > 0))); tr = np.sin(z * 91.7 + i * 37) * 4375.8; tr -= np.floor(tr)
    mats = np.where(z == 0, N.index(cols[1]), np.where(z < 20, np.where(gaj % 2 > 0, N.index(cols[0]), N.index(cols[2])), np.where((np.floor((y + 40) / 6) + (x > 0)) % 2 > 0, N.index(cols[2]), N.index(cols[0]))))
    L.m[q] = mats[q]; L.a[q] = -4; L.t[q] = np.clip(np.floor(1.6 + tr * 1.7 + (y0 + 12 - L.y) / 16 + (r < 3.2) * 1.4), 1, 4)[q]
    pl = (np.abs(r - 3.2) < .42) | (np.abs(r - 7.6) < .42) | ((r > 3.2) & (r < 7.6) & (np.abs(((an / math.tau + .5) * 8 + .5) % 1 - .5) * r * .78 < .42)) | ((r > 7.6) & ((np.abs(x) < .42) | (np.abs((y + 40) % 6) < .5)))
    L.pon(q & pl, 'plomo', -3.4, tono=0)
    if rota:
        h = ruido(L.x.shape[1], L.x.shape[0], 14, 40 + i) > .53; L.pon(q & h, 'cielo', -8, tono=np.clip(np.floor((L.y - y0) / 12), 0, 2)); [L.pon(q & h & L.disco(cx + a, y0 + b, .6), 'luna', tono=2) for a, b in ((-5, 9), (4, 14), (2, 22))]
def vela(L, x, y, h):  # y: base
    L.pon(L.caja(x - 1.5, y - h, x + 1.5, y), 'cera', 3, tono=np.where(L.x < x + .5, 2, 1)); L.pon(L.disco(x, y - h - 2, 1.4, 2.5), 'llama', 4, tono=np.where(L.disco(x, y - h - 1.4, .8, 1.4), 4, 2))
def estatua(L, cx, y1, i):
    x, y = L.x - cx, y1 - L.y; b = (np.abs(x) < 6.5 - y * .17 + .7 * np.sin(y * .5)) & (y >= 4) & (y < 20); L.pon(b, 'talla', 3 + np.sqrt(np.clip(40 - x * x, 0, 99)) * .8 + .8 * np.sin(x * 2.2)); L.pon((np.abs(x) < 8) & (y >= 0) & (y < 4), 'talla', 6)
    c = L.disco(cx, y1 - 21.5, 4, 4.6); L.pon(c, 'talla', 5 + np.sqrt(np.clip(16 - x * x, 0, 99))); L.pon(L.disco(cx, y1 - 20.7, 2.1, 3), 'fondo', 3, tono=1)
    if i % 2: L.pon(L.caja(cx - 1, y1 - 17, cx + 1, y1 - 6), 'talla', 12); L.pon(L.caja(cx - 3.5, y1 - 14, cx + 3.5, y1 - 12), 'talla', 12)
    else: L.pon(L.disco(cx, y1 - 12, 3.4, 2.4), 'talla', 11); vela(L, cx, y1 - 13, 2)
def libros(L, x0, x1, y0, y1, seed):
    L.pon(L.caja(x0, y0, x1, y1), 'madera', 5); g = np.random.default_rng(seed); n = 3; al = (y1 - y0 - 2) / n
    for k in range(n):
        a, b = y0 + 2 + k * al, y0 + k * al + al; L.pon(L.caja(x0 + 2, a, x1 - 2, b), 'plomo', -3, tono=1); x = x0 + 2.
        while x < x1 - 4:
            w = float(g.integers(2, 5)); h = float(g.integers(6, int(al) - 1)); m = ['libroR', 'libroA', 'libroV', 'libroO', 'libroR', 'libroA'][g.integers(6)]
            if g.random() < .1: x += 3; continue
            w = min(w, x1 - 2 - x); q = L.caja(x, b - h, x + w, b); L.pon(q, m, 2, tono=np.where(L.x < x + 1, 3, 2) - int(g.random() < .4)); L.pon(q & (np.abs(L.y - (b - h + 2.5)) < .5), 'oro', tono=3) if w > 2 else None; x += w
def muro(L, tipos, puerta=False):  # nueve tramos de 48 px centrados en 0, 48, …, 384
    q = L.y < T; sillares(L, q, 14, 7, 'muro', 0, 3)
    for i, tp in enumerate(tipos):
        cx = i * 48
        if tp == 'libros': libros(L, cx - 19, cx + 19, 9, 45, 11 + i); L.pon(L.caja(cx - 20, 7, cx + 20, 10), 'oro', 8); continue
        L.pon(L.arco(cx, 36, 6, 24, T), 'talla', 4.5); L.pon(L.arco(cx, 31, 9.5, 25, T), 'muro', 2.8); L.pon(L.arco(cx, 27, 12, 26, 43), 'fondo', -6)
        if tp in ('vitral', 'roto'): vidrio(L, cx, 25, 13, 27, 42, i, tp == 'roto')
        elif tp == 'estatua': estatua(L, cx, 43, i // 2)
        elif tp == 'velas': [vela(L, cx + a, 43 - (a % 3 == 0), h) for a, h in ((-9, 6), (-5, 10), (0, 13), (5, 9), (9, 5))]
        elif tp == 'cielo':
            a = L.arco(cx, 27, 12, 26, 43); L.pon(a, 'cielo', -8, tono=np.clip(np.floor((L.y - 14) / 9), 0, 4)); L.pon(a & L.disco(cx + 4, 21, 4.2), 'luna', tono=2) if i == 5 else None
            for k in range(5): L.pon(a & L.disco(cx - 10 + (k * 7 + i * 5) % 21, 17 + (k * 11 + i * 3) % 19, .62), 'luna', tono=1)
            L.pon(a & (L.y > 36) & (L.y < 43) & (np.abs((L.x + 1) % 5 - 1) < 1), 'talla', 2); L.pon(a & (L.y > 35) & (L.y < 37), 'talla', 4)
        elif tp == 'abierta': L.pon(L.arco(cx, 27, 12, 26, T), 'vacio', -10, tono=np.clip(np.floor((L.y - 20) / 8), 0, 3))
        L.pon(L.disco(cx, 7.5, 2.6), 'oro', 8 + 1.5 * np.sqrt(np.clip(1 - ((L.x - cx) ** 2 + (L.y - 7.5) ** 2) / 7, 0, 1)))
    for i in range(8):  # haces de columnas entre los arcos
        for dx, w, al in ((-4, 4, 5), (4, 4, 5), (0, 5.5, 8)):
            u = (L.x - 24 - i * 48 - dx) / (w / 2); L.pon((np.abs(u) < 1) & q, 'talla', al + 2.4 * np.sqrt(np.clip(1 - u * u, 0, 1)))
        for y0, y1, w, m in ((11, 13, 14, 'talla'), (13, 14.5, 12, 'oro'), (39, 41, 13, 'talla'), (41, T, 16, 'talla')): L.pon(L.caja(24 + i * 48 - w / 2, y0, 24 + i * 48 + w / 2, y1), m, 11)
    L.pon(q & (L.y > 44), 'talla', 9, dt=-.05); L.pon(q & (L.y < 5), 'talla', 12 - np.abs(L.y - 2) * .8); L.pon(q & (np.abs(L.y - 5.5) < .7), 'oro', 11)
# ---------- piso ----------
def losas(L, q, c, a, b, seed, diag=False, gris=.18):
    x, y = ((L.x - 192 + L.y - 136) / math.sqrt(2) + 400, (L.x - 192 - L.y + 136) / math.sqrt(2) + 400) if diag else (L.x - 192 + c * 20, L.y - 136 + c * 20)
    i, j = np.floor(x / c), np.floor(y / c); u, v = x % c, y % c; bo = np.minimum(np.minimum(u, c - u), np.minimum(v, c - v)); rr = np.sin(i * 127.1 + j * 311.7 + seed) * 43758.5; rr -= np.floor(rr); par = (i + j) % 2 > 0
    mu = (ruido(L.x.shape[1], L.x.shape[0], 30, seed) - .5) * .3
    for m, p in ((a, par), (b, ~par)): L.pon(q & p, m, np.clip(bo / 1.1, 0, 1) * .9, dt=(rr - .5) * gris + mu)
    L.pon(q & (bo < .5), 'junta', 0)
def grietas(L, q, n, seed, mat='junta'):
    g = np.random.default_rng(seed)
    for _ in range(n):
        x, y = g.uniform(24, 360), g.uniform(60, 200); a = g.uniform(0, math.tau); p = [(x, y)]
        for _ in range(g.integers(3, 6)): a += g.uniform(-.8, .8); x += math.cos(a) * g.uniform(4, 9); y += math.sin(a) * g.uniform(3, 7); p.append((x, y))
        L.pon(q & L.linea(p, 1), mat, -1, tono=0)
def tapiz(L, q, x0, x1, y0=T, y1=H):
    c = L.caja(x0, y0, x1, y1) & q; L.pon(c, 'tapiz', .8, tono=2 - (np.abs((L.x + L.y) % 16 - 8) < 1) - 0 * L.x); d = np.minimum(L.x - x0, x1 - L.x); L.pon(c & (d < 4), 'tapiz', tono=1); L.pon(c & (d > 1.2) & (d < 2.4), 'oro', tono=2)
    cx = (x0 + x1) / 2
    for y in range(int(y0) + 14, int(y1), 24): r = np.abs(L.x - cx) + np.abs(L.y - y) * .8; L.pon(c & (r < 6), 'oro', tono=2); L.pon(c & (r < 4.6), 'tapiz', tono=3); L.pon(c & (r < 1.8), 'oro', tono=3)
def roseton(L, q, cx, cy, r0, ky=.82, cols=('azul', 'rojo'), brillo=1):  # mosaico redondo incrustado en el piso
    x, y = L.x - cx, (L.y - cy) / ky; r = np.hypot(x, y); an = np.arctan2(y, x); q = q & (r < r0); L.pon(q, 'losaC', 1); L.pon(q & (r > r0 - 2), 'oro', 1.4, tono=2)
    k = 12; f = np.abs(((an / math.tau * k) % 1) - .5) * 2; pet = (r > r0 * .3) & (r < r0 * (.62 + .24 * (1 - f ** 2))); par = np.floor(an / math.tau * k) % 2 > 0
    for m, p in zip(cols, (par, ~par)): L.pon(q & pet & p & (f < .88), m, 1.6, tono=brillo - (f > .5))
    L.pon(q & (np.abs(r - r0 * .3) < 1), 'oro', 1.6, tono=2); e = (np.cos(an * 8) * .5 + .5) * r0 * .16 + r0 * .08; L.pon(q & (r < e), 'oro', 1.6, tono=3)
def luces(img, tipos, fuerza=.34):  # lo que entra por cada vitral, tendido y estirado sobre el piso
    o = img.astype(np.float32); src = img.copy()
    for i, tp in enumerate(tipos):
        if tp not in ('vitral', 'roto', 'cielo'): continue
        cx = i * 48
        for y in range(T + 5, 150):
            v = (y - T - 5) / 97; sy = int(42 - v * 29); k = fuerza * (1 - v) ** .45  # lo de abajo del vitral cae cerca del muro y la punta, lejos
            for dx in range(-17, 18):
                sx = cx + round(dx * .72); x = cx + dx + int((y - T) * .42)
                if not (16 <= x < W - 16 and 0 <= sx < W): continue
                c = src[sy, sx, :3].astype(np.float32)
                if c.sum() < 150 and tp != 'cielo': continue
                if tp == 'cielo': c = np.array([120, 160, 230], np.float32) * .8
                kk = np.floor((k * (1.15 if (x + y) % 2 else .95)) * 12) / 12; o[y, x, :3] = np.minimum(255, o[y, x, :3] + c * kk)
    return o.clip(0, 255).astype(np.uint8)
def bordes(L):  # muros de los costados y baranda de abajo, vistos desde arriba
    for izq in (1, 0):
        u = L.x if izq else W - L.x; q = (u < 16) & (L.y >= 0); L.pon(q, 'muro', 9); v = L.y % 24; b = np.minimum(np.minimum(v, 24 - v), np.minimum(np.abs(u - 1), np.abs(11 - u))); L.pon(q & (u < 11), 'muro', 9 + np.clip(b, 0, 1.2)); L.pon(q & (u < 11) & (b < .5), 'junta', 9); L.pon(q & (u >= 11), 'talla', 11 - np.abs(u - 13)); L.pon(q & (np.abs(u - 11) < .6), 'oro', 10)
        for y in range(72, 208, 44): L.pon((u < 17) & (np.abs(L.y - y) < 6), 'talla', 13 - np.abs(L.y - y) * .3); L.pon((u < 15) & (np.abs(L.y - y) < 4), 'talla', 15); L.pon(L.disco(8 if izq else W - 8, y, 2.4), 'oro', 17)
    q = L.y >= H - 16; L.pon(q, 'fondo', 4, tono=1); L.pon(q & (L.y < H - 11), 'talla', 12 - np.abs(L.y - H + 14)); L.pon(q & (L.y > H - 3), 'talla', 9); u = (L.x % 8) - 4; L.pon(q & (L.y >= H - 11) & (L.y <= H - 3) & (np.abs(u) < 1.4 + .9 * np.sin((L.y - H + 11) / 8 * math.pi)), 'talla', 8 + 2 * np.sqrt(np.clip(1 - (u / 2.4) ** 2, 0, 1)), dt=-.12); L.pon(q & (np.abs(L.y - H + 11) < .6), 'oro', 11)
def sombra(img, luz=1):  # se oscurece pegado a los muros
    o = img.astype(np.float32); y, x = np.mgrid[0:H, 0:W]; d = np.minimum(np.minimum(x - 16, W - 17 - x), np.minimum((y - T) * 1.1, H - 17 - y)); k = np.where((y >= T) & (y < H - 16) & (x >= 16) & (x < W - 16), .62 + .38 * np.clip(np.floor(d / 3) / 4, 0, 1), 1); o[..., :3] *= k[..., None]; return o.astype(np.uint8)
TIPO = {'nave': ['velas', 'estatua', 'vitral', 'velas', 'vitral', 'velas', 'vitral', 'estatua', 'velas'], 'vitrales': ['vitral'] * 9, 'biblioteca': ['libros', 'libros', 'libros', 'velas', 'estatua', 'velas', 'libros', 'libros', 'libros'],
 'campanario': ['cielo'] * 9, 'abismo': ['roto', 'roto', 'estatua', 'roto', 'velas', 'roto', 'estatua', 'roto', 'roto'], 'jefe': ['velas', 'vitral', 'estatua', 'vitral', 'estatua', 'vitral', 'estatua', 'vitral', 'velas'], 'fuente': ['estatua', 'velas', 'vitral', 'estatua', 'velas', 'estatua', 'vitral', 'velas', 'estatua']}
def sala(n):
    L = Lienzo(W, H); q = L.y >= T
    if n == 'biblioteca':
        x, y = L.x, L.y - T; f = np.floor(y / 8); k = np.floor((x + f * 19) / 38); u, v = (x + f * 19) % 38, y % 8; b = np.minimum(np.minimum(u, 38 - u), np.minimum(v, 8 - v)); rr = np.sin(f * 127.1 + k * 311.7) * 43758.5; rr -= np.floor(rr); vt = np.abs((v + 1.2 * np.sin(u * .22 + k)) % 3 - 1.5) < .3
        for m, p in (('madera', rr > .45), ('madera2', rr <= .45)): L.pon(q & p, m, np.clip(b, 0, 1) * .8, dt=(rr - .5) * .2 - .13 - vt * .1)
        L.pon(q & (b < .4), 'plomo', 0, tono=2); d = np.hypot(L.x - 192, (L.y - 138) / .72); al = q & (d < 78); L.pon(al, 'tapiz', 1, tono=2 - (np.abs(d % 14 - 7) < .8)); L.pon(al & (d > 72), 'tapiz', tono=1); L.pon(al & (d > 73.5) & (d < 75.5), 'oro', tono=2); roseton(L, q, 192, 138, 40, .72, ('oro', 'tapiz'), 2)
    elif n == 'campanario':
        losas(L, q, 24, 'losaA', 'losaC', 5); grietas(L, q, 7, 3); roseton(L, q, 192, 136, 58, .74, ('losaB', 'losaA'), 3)
    elif n == 'vitrales': losas(L, q, 32, 'losaC', 'losaA', 8); grietas(L, q, 4, 6)
    elif n == 'fuente': losas(L, q, 16, 'losaA', 'losaB', 9, True); m = ruido(W * Z, H * Z, 40, 12) + .25 * ruido(W * Z, H * Z, 9, 13); L.pon(q & (m > .9), 'musgo', 1 + .9 * ruido(W * Z, H * Z, 3, 5), dt=-.2 + .5 * (m - .9))
    elif n == 'abismo':
        losas(L, q, 16, 'losaA', 'losaC', 4); grietas(L, q, 16, 9); an = np.arctan2((L.y - 140) / 24, (L.x - 192) / 32); r = np.hypot((L.x - 192) / 32, (L.y - 140) / 24); bo = 1.12 + .05 * np.sin(an * 7 + 1) + .035 * np.sin(an * 13)
        for k in range(14): a = k * .449; L.pon(q & L.linea([(192 + 34 * math.cos(a), 140 + 26 * math.sin(a)), (192 + (44 + k % 4 * 5) * math.cos(a + .1), 140 + (33 + k % 4 * 4) * math.sin(a + .1)), (192 + (54 + k % 3 * 9) * math.cos(a), 140 + (40 + k % 3 * 7) * math.sin(a))], 1), 'junta', -1, tono=0)
        L.pon(q & (r < bo + .1), 'losaB', 1.6); L.pon(q & (r < bo), 'vacio', -10, tono=0); r2 = np.hypot((L.x - 192) / 32, (L.y - 149) / 24); pared = q & (r < bo) & (r2 > bo); sillares(L, pared, 10, 5, 'muro', -4, 2); L.pon(pared, dt=-.12 - (L.y - 118) / 60)
    else:
        losas(L, q, 16, 'losaA', 'losaB', 2, True); grietas(L, q, 4, 8)
        if n == 'jefe': tapiz(L, q, 176, 208); roseton(L, q, 192, 142, 52, .76, ('azul', 'rojo'))
        else: tapiz(L, q, 178, 206)
    muro(L, TIPO[n])
    if n == 'jefe':  # el rosetón grande sobre la escalinata
        L.pon(L.caja(150, 0, 234, T), 'talla', 6); sillares(L, L.caja(152, 5, 232, T), 14, 7, 'muro', 5, 5); L.pon(L.disco(192, 22, 21), 'talla', 11); L.pon(L.disco(192, 22, 19), 'oro', 12); q2 = L.disco(192, 22, 17.6); r = np.hypot(L.x - 192, L.y - 22); an = np.arctan2(L.y - 22, L.x - 192) / math.tau * 12
        k = np.floor(an) % 3; L.pon(q2, 'plomo', 3, tono=0)
        for j, m in enumerate(('rojo', 'azul', 'ambar')): L.pon(q2 & (r > 6) & (k == j) & (np.abs(an % 1 - .5) * r * .52 < r * .26 - .5) & (np.abs(r - 12) > .5), m, 3, tono=np.where(r > 12, 2, 3))
        L.pon(L.disco(192, 22, 5), 'lila', 3, tono=np.where(r < 2.5, 4, 3))
        for k in range(3): L.pon(L.caja(154 - k * 5, 42 + k * 4, 230 + k * 5, 46 + k * 4), 'talla', 12 - k * 3 - (L.y - 42 - k * 4) * .4)
        [vela(L, 192 + s * (28 + j * 5), 43, 9 - j * 3) for s in (-1, 1) for j in (0, 1)]
    bordes(L); o = L.sale(); Image.fromarray(sombra(luces(o, TIPO[n]))).save(f'{OUT}/sala-{n}.png', optimize=True)
def puertas():
    L = Lienzo(W, H); q = L.y >= T; losas(L, q, 16, 'losaA', 'losaB', 2, True); muro(L, ['estatua'] * 4 + ['abierta'] + ['estatua'] * 4)
    L.pon(L.arco(192, 24, 14, 27, T + 1), 'vacio', -10, tono=np.clip(np.floor((L.y - 24) / 7), 0, 4)); o = L.sale(); Image.fromarray(o[0:T, 170:214]).save(OUT + '/puerta-n.png')
    # costado: umbral con sus jambas; el de la derecha es el mismo dado vuelta
    L = Lienzo(16, 52); losas(L, L.y >= 0, 16, 'losaA', 'losaB', 2); L.pon(L.y >= 0, dt=-.35 + L.x / 50)
    for y0, y1 in ((0, 9), (43, 52)): L.pon(L.caja(0, y0, 16, y1), 'talla', 9 - np.abs(L.y - (y0 + y1) / 2) * .7); L.pon(L.caja(5, y0 + 2, 11, y1 - 2), 'oro', 11)
    Image.fromarray(L.sale()).save(OUT + '/puerta-o.png')
    L = Lienzo(48, 16); losas(L, L.y >= 0, 16, 'losaA', 'losaB', 2); L.pon(L.y >= 0, dt=-L.y / 34)
    for x0 in (0, 40): L.pon(L.caja(x0, 0, x0 + 8, 16), 'talla', 9 - np.abs(L.x - x0 - 4) * .7); L.pon(L.disco(x0 + 4, 5, 2.4), 'oro', 12)
    Image.fromarray(L.sale()).save(OUT + '/puerta-s.png')
if __name__ == '__main__':
    for n in sys.argv[2:] or [*TIPO, 'puertas']: puertas() if n == 'puertas' else sala(n)
