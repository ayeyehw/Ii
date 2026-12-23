# Piezas de suelo y de paisaje que comparten los espacios: caminos, agua, rocas, pinos, helechos, cercas.
import math, numpy as np
from lienzo import *
from cosas import tronco, esfera
class P_:  # un punto suelto o un campo de puntos
    def __init__(s, x, y): s.x, s.y = x, y
def suave(P, n=8):  # curva que pasa por los puntos
    o = []; Q = [P[0]] + list(P) + [P[-1]]
    for i in range(1, len(Q) - 2):
        a, b, c, d = (np.array(q, float) for q in Q[i - 1:i + 3])
        for k in range(n): t = k / n; o.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return o + [tuple(P[-1])]
def lejos(x, y, C, ey=1.):  # distancia a una curva y cuánto se ha avanzado por ella (ey: los pasos hacia abajo pesan distinto)
    d = np.full(np.shape(x), 1e9); s = np.zeros(np.shape(x)); L = 0
    for (x0, y0), (x1, y1) in zip(C, C[1:]):
        dx, dy = x1 - x0, (y1 - y0) * ey; l2 = dx * dx + dy * dy + 1e-9; u = np.clip(((x - x0) * dx + (y - y0) * ey * dy) / l2, 0, 1); q = np.hypot(x - x0 - u * dx, (y - y0) * ey - u * dy); m = q < d; d = np.where(m, q, d); s = np.where(m, L + u * math.sqrt(l2), s); L += math.sqrt(l2)
    return d, s
def bordes(x, y, c, seed=1, ey=1.6):  # red de celdas: cuánto falta para el borde con la celda vecina, y su número
    y = y * ey; gx, gy = np.floor(x / c), np.floor(y / c); a = np.full(x.shape, 1e9); b = a.copy(); cid = np.zeros(x.shape); cx = cid.copy(); cy = cid.copy()
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            I_, J_ = gx + i, gy + j; px, py = (I_ + .12 + .76 * azar(I_, J_, seed)) * c, (J_ + .12 + .76 * azar(I_, J_, seed + 5)) * c; d = np.hypot(x - px, y - py); m = d < a; b = np.where(m, a, np.minimum(b, d)); cid = np.where(m, azar(I_, J_, seed + 11), cid); cx = np.where(m, px, cx); cy = np.where(m, py / ey, cy); a = np.where(m, d, a)
    return b - a, cid, a, cx, cy
class Ventana(Lienzo):  # un pedazo del lienzo: lo que se pinta aquí queda en el grande, y solo se calcula ese pedazo
    def __init__(s, L, x0, y0, x1, y1):
        f = lambda v, o, n: int(np.clip((v + o) * Z, 0, n)); a = (slice(f(y0, L.oy, L.x.shape[0]), f(y1, L.oy, L.x.shape[0])), slice(f(x0, L.ox, L.x.shape[1]), f(x1, L.ox, L.x.shape[1])))
        Marco.__init__(s, s, L.x[a], L.y[a]); s.w, s.h, s.ox, s.oy, s.sellos, s.luces, s.hilos = L.w, L.h, L.ox, L.oy, L.sellos, L.luces, L.hilos; s.m, s.a, s.t, s.d, s.v, s.e = (k[a] for k in (L.m, L.a, L.t, L.d, L.v, L.e)); s.ag = None if L.ag is None else L.ag[a]
def hojas(L, bolas, *a, **k):  # follaje calculado solo donde hay copa
    if not bolas: return
    V = Ventana(L, min(b[0] - b[2] for b in bolas) - 5, min(b[1] - b[2] for b in bolas) - 5, max(b[0] + b[2] for b in bolas) + 5, max(b[1] + b[2] for b in bolas) + 5)
    if V.x.size: follaje(V, bolas, *a, **k)
class Campo:  # una medida del mapa (distancia a un camino, hondura del agua) calculada una vez por píxel y leída con suavidad
    def __init__(s, f, W, H, m=14): s.m, s.W, s.H, s.f = m, W, H, f; s.t = None
    def __call__(s, x, y):
        if s.t is None: Y, X = np.mgrid[-s.m:s.H + s.m, -s.m:s.W + s.m].astype(float); s.t = s.f(X, Y)
        X, Y = np.clip(np.asarray(x) + s.m, 0, s.t.shape[1] - 1.01), np.clip(np.asarray(y) + s.m, 0, s.t.shape[0] - 1.01); i, j = X.astype(int), Y.astype(int); u, v = X - i, Y - j; t = s.t; return (t[j, i] * (1 - u) + t[j, i + 1] * u) * (1 - v) + (t[j + 1, i] * (1 - u) + t[j + 1, i + 1] * u) * v
def onda(x, y, c=11, f=3, seed=7): return (ruido(x, y, c, seed) - .5) * 2 * f  # orilla irregular
def pintaAgua(L, f, mat='rio', orilla='hojarasca', tipo=1, hondo=(5, 13, 26), talud=6, pasto=True, espuma=True, seed=3, red=12, alt=-6):  # f(x, y): cuánto adentro del agua está un punto
    x, y = L.x, L.y; d = f(x, y); q = d > 0
    if not q.any(): return q
    if L.ag is None: L.ag = np.zeros(x.shape, np.uint8)
    e, cid, _, cx, cy = bordes(x, y, red, seed); dh = d + (ruido(x, y, 17, seed + 2) - .5) * 5; t = 3 - sum((dh > h).astype(int) for h in hondo); L.pon(q, mat, alt, tono=np.clip(t, 0, 4))
    L.pon(q & (e < .95) & (d > 3) & (cid > .42) & (t < 3), tono=np.clip(t + 1, 0, 3)); b = f(x, y - talud) <= 0; b2 = f(x, y - talud - 3.2) <= 0
    L.pon(q & b2 & ~b, tono=0 if hondo[0] < 20 else 1)
    if espuma: r_ = ruido(x, y, 9, seed + 9); L.pon(q & (d < .5 + 1.9 * r_) & (r_ > .3) & ~b2, tono=4)  # la orilla de abajo brilla a tramos
    L.ag[q] = tipo
    if talud: p = q & b; v = np.clip(f(x, y - talud) / talud + 1, 0, 1); L.pon(p, orilla, -1, tono=np.where(f(x, y - 1.7) <= 0, 3 if pasto else 2, np.where((ruido(x * 1.4, y * .5, 4, seed + 4) > .6), 2, 1)))
    return q
def losas(L, q, x, y, c, mats, seed=1, junta=2.2, alt=1, prob=1., ey=1.5, redonda=.0, dt=0.):  # piedras planas sueltas o en piso: celdas con separación
    e, cid, a, cx, cy = bordes(x, y, c, seed, ey); s = q & (e > junta) & (cid <= prob); h = np.clip((e - junta) / 1.6, 0, 1) * 1.1; pe = 0; r2 = azar(cid * 77, seed)
    for m, p in mats: L.pon(s & (r2 >= pe) & (r2 < pe + p), m, alt + h, dt=(cid - .5) * .22 + dt); pe += p
    return s, cid
def matas(L, x, y, d, mat='musgo', seed=5, tono=(3, 2), c=4.6, borde=1.6):  # flecos de pasto que se meten en el camino (d: distancia al borde, positiva afuera)
    cx, cy, cid = celdas(x, y, c, seed); return cx, cy, cid
def roca(w=22, h=18, mat='pizarra', musgo='musgo', seed=1, noche=False, caras=5):  # peñasco de planos grandes con musgo arriba
    L = Lienzo(int(w) + 14, int(h) + 14, int(w) // 2 + 7, int(h) + 8); x, y = L.x, L.y; rng = np.random.default_rng(seed); n = 9; pts = []
    for i in range(n): a = math.pi * (1 + i / (n - 1)); r = 1 + rng.uniform(-.13, .1); pts.append((w / 2 * math.cos(a) * (1 if 0 < i < n - 1 else 1), h * .98 * math.sin(a) * r))
    pts += [(w / 2 * .92, 1.4), (0, 2.6), (-w / 2 * .92, 1.4)]; q = L.poli(*pts); z = np.full(x.shape, -99.)
    for i in range(caras + 2): a, b = rng.uniform(-w * .36, w * .36), rng.uniform(-h * .85, -h * .1); r = rng.uniform(.5, .8) * h; z = np.maximum(z, r - np.maximum(np.abs(x - a) * .8 + (y - b) * .22, np.abs(y - b) * .9 - (x - a) * .12))
    L.pon(q, mat, 6 + z * .62, dt=-.05); L.pon(q & (y > -1.4), mat, dt=-.16)
    if musgo: cx, cy, cid = celdas(x, y, 3.2, seed + 4); L.pon(q & (cy < -h * .56 + 4 * np.sin(cx * .5 + seed) + 1.5) , musgo, 8 + z * .62, tono=np.where(cid > .72, 4, np.where(cx + cy < -h * .72, 3, 2)))
    return L
def pino(h=84, w=44, mat='hojaO', seed=1, pisos=6, tr=5):  # conífera por pisos, cada uno con su sombra
    L = Lienzo(int(w) + 12, int(h) + 10, int(w) // 2 + 6, int(h) + 6); x, y = L.x, L.y; tronco(L, tr, h * .4, 0, 1.4); cx, cy, cid = celdas(x, y, 3.3, seed)
    for i in range(pisos):  # de abajo hacia arriba
        k = i / (pisos - 1); b = -h * (.13 + .62 * k); a = w / 2 * (1 - .74 * k); al = h * (.27 - .03 * k); top = b - al; t = np.clip((cy - top) / al, 0, 1); an = a * t ** .82; picos = 1.9 * np.abs(np.sin(cx * (.62 + .08 * k) + i * 1.7)); q = (np.abs(cx) < an + .6) & (cy > top) & (cy < b + picos + 1.6 * np.cos(cx / max(a, 1) * 1.4))
        l = -cx / max(a, 1) * .55 + (1 - t) * .3 + (cid - .5) * .42 - np.clip((t - .72) * 2.2, 0, 1) * .5; L.pon(q, mat, 4 + i * 2, tono=np.clip(np.where(l > .5, 4, np.where(l > .16, 3, np.where(l > -.28, 2, np.where(l > -.62, 1, 0)))), 0, 4))
    return L
def helecho(mat='musgo', seed=1, w=13, noche=False):  # abanico de hojas largas con dientes
    L = Lienzo(int(w * 2) + 8, int(w * 1.3) + 10, int(w) + 4, int(w * 1.3) + 5); x, y = L.x, L.y; rng = np.random.default_rng(seed)
    for i, a in enumerate((-78, 74, -54, 52, -28, 30, 2)):
        a += rng.uniform(-6, 6); l = w * (1.02 - .1 * abs(math.cos(math.radians(a)))) ; r = math.radians(a); M = L.en(0, 0, a); u = np.clip(-M.y / l, 0, 1); cae = (abs(a) / 78) * 4.2 * u * u * (1 if a > 0 else -1); M2 = Marco(L, M.x + cae * 0, M.y); an = 2.5 * np.sin(np.clip(u * 1.04, 0, 1) * math.pi) ** .6 * (.72 + .42 * (np.abs((M.y % 2.6) - 1.3) < .8)); q = (np.abs(M2.x) < an) & (M.y < 0) & (M.y > -l); L.pon(q, mat, 2 + i, tono=np.where(np.abs(M2.x) < .5, 1, np.where((M2.x < 0) == (a < 40), 3, 2)) + (i > 4))
    return L
def junco(seed=1, n=6, h=20, flor=True):  # juncos de orilla
    L = Lienzo(26, h + 12, 13, h + 7); rng = np.random.default_rng(seed)
    for i in range(n):
        a = -8 + 16 * i / (n - 1) + rng.uniform(-1, 1); l = h * rng.uniform(.6, 1); b = a + rng.uniform(-3, 3); L.pon(L.linea([(a * .6, 0), (a * .85, -l * .5), (b, -l)], 1.5), 'musgo', i % 3, tono=[2, 3, 1][i % 3])
        if flor and i % 2: L.pon(L.linea([(b, -l + 1), (b, -l + 6)], 2.8), 'madera', 5, tono=np.where(L.x < b, 3, 2))
    return L
def nenufar(flor=None, seed=1, r=7):  # hoja que flota (y su flor)
    L = Lienzo(int(r * 2) + 8, int(r * 1.3) + 10, int(r) + 4, int(r * .7) + 7); d = L.r(0, 0, r, r * .56); an = np.arctan2(L.y / .56, L.x); q = (d < 1) & ~((np.abs(an + .7 + seed) < .26) & (d > .18)); L.pon(q, 'verdeA', 2, tono=np.where(d > .84, 2, np.where(L.x + L.y * 1.7 < 0, 4, 3))); L.pon(q & (np.abs((an * 8 / math.tau) % 1 - .5) < .06) & (d > .2) & (d < .8), tono=2)
    if flor: L.sella('..a..\n.bab.\nabcba\n.aaa.', -2, -5, {'a': (flor, 3), 'b': (flor, 4), 'c': ('sol', 3)})
    return L
def cartel(txt, pal, w=17, h=12, alto=20, mat='miel', giro=0, punta=0):  # tabla con dibujo (sin letras): el dibujo va a mano
    L = Lienzo(w + 14, alto + h + 8, w // 2 + 7, alto + h // 2 + 4); L.pon(L.caja(-1.6, -alto, 1.6, 0), 'madera', 1); M = L.en(0, -alto, giro); q = M.caja(-w / 2, -h / 2, w / 2, h / 2, 1.4)
    if punta: q |= M.poli((punta * (w / 2 - 1), -h / 2), (punta * (w / 2 + 5), 0), (punta * (w / 2 - 1), h / 2))
    L.pon(q, mat, 5); L.pon(filo(q, 1), mat, 5, tono=1); L.pon(q & ~filo(q, 1) & (np.abs(M.y) < .5), mat, 5, tono=2); f = txt.strip('\n').split('\n'); L.sella(txt, -(len(f[0]) // 2), -alto - len(f) // 2, pal); return L
def tabla_piso(L, q, x, y, w=5, mat='miel', alt=2, seed=1, eje='x'): tablas(L, q, w, mat, alt, seed, eje, .12, .06)
def arco_plaza(noche=False):  # de vuelta a la Plaza: pilares de piedra con un farol de allá y un letrero con la fuente
    L = Lienzo(104, 96, 52, 88); x, y = L.x, L.y
    for s in (-1, 1): q = L.caja(min(s * 28, s * 43), -52, max(s * 28, s * 43), 0); sillares(L, q, 9, 7, 'bordillo', 4, 5 + s, junta=0, g=1, var=.16); L.pon(q & (x > s * 35.5 + 3), dt=-.12); L.pon(L.caja(s * 35.5 - 10, -4, s * 35.5 + 10, 1.5, 1), 'bordillo', 9); L.pon(L.caja(s * 35.5 - 9.6, -57, s * 35.5 + 9.6, -52, 1), 'bordillo', 10, dt=.08)
    q = (np.hypot(x / 40, (y + 50) / 24) < 1.12) & (np.hypot(x / 40, (y + 50) / 24) > .86) & (y < -50); L.pon(q, 'corteza', 8 + 6 * (1 - np.abs(np.hypot(x / 40, (y + 50) / 24) - .99) * 7)); follaje(L, [(-41, -58, 8), (-34, -67, 8), (-22, -74, 8.6), (-8, -78, 8.6), (8, -78, 8.6), (22, -74, 8.6), (34, -67, 8), (41, -58, 8), (-46, -48, 6), (46, -48, 6)], 'hoja', 5, 3.2, 14, corte=(.17, .41, .7, 1.))
    for X, Y, c in ((-39, -62, 'rosa'), (-28, -74, 'rosa'), (-12, -80, 'blanco'), (4, -76, 'rosa'), (17, -79, 'blanco'), (30, -70, 'rosa'), (42, -58, 'rosa'), (-46, -50, 'blanco'), (12, -72, 'rosa')): L.sella('.a.\naca\n.a.', X, Y, {'a': (c, 3), 'c': ('sol', 3)})
    for s in (-1, 1): d = L.r(s * 35.5, -63, 6.4); L.pon(d < 1, 'luzv' if noche else 'vidrio', 20 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 5, tono=np.where(L.r(s * 35.5 - 1.6, -64.6, 3) < 1, 4, 3) if noche else np.where(L.r(s * 35.5 - 1.8, -65, 2.6) < 1, 4, np.where(x - s * 35.5 + y + 63 < 2, 3, 2)), luz=noche); L.pon(L.caja(s * 35.5 - 3.6, -58.6, s * 35.5 + 3.6, -56.4), 'cobre', 22)
    L.hilo([(-9, -72), (-9, -57)]); L.hilo([(9, -72), (9, -57)]); q = L.caja(-15, -57, 15, -39, 2); L.pon(q, 'miel', 18); L.pon(filo(q, 1.2), 'nogal', 19, tono=2); L.sella('.....a.....\n....aAa....\n..b.bab.b..\n.b.b.b.b.b.\n...bbbbb...\nccccccccccc\n.cdddddddc.\n..ccccccc..\n....ccc....\n...ccccc...', -5, -54, {'a': ('oro', 3), 'A': ('oro', 4), 'b': ('agua', 3), 'c': ('bordillo', 3), 'd': ('agua', 2)}); return L
