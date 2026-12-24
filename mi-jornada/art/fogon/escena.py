# La cocina de Huesitos vista de cerca: fondo, Huesitos, la olla, el cucharón, la repisa de ingredientes, el recetario y las almas.
from iconos import *
from piezas import bordes, Ventana, hojas
from multiprocessing import Pool
import cosas as C
W, H = 420, 470  # el fondo sobra por los cuatro lados para que calce en cualquier pantalla; la olla va al centro (0, 0 = boca de la olla)
OX, OY = 210, 170
def rama(L, P, g0, g1, alt, mat='corteza', musgo=.5, seed=1):
    xs, ys = zip(*P); m = g0 + 6; L = Ventana(L, min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m); d, s = lejos(L.x, L.y, suave(P, 5)); t = s / s.max(); g = g0 + (g1 - g0) * t; q = d < g; L.pon(q, mat, alt + np.sqrt(np.clip(g * g - d * d, 0, 400))); r = (s * .55 + d * 1.7 + ruido(L.x, L.y, 9, seed) * 6) % 5; L.pon(q & (r < .9), dt=-.16); L.pon(q & (r > 2.2) & (r < 3), dt=.1)
    cx, cy, cid = celdas(L.x, L.y, 3.2, seed + 7); L.pon(q & (cid < musgo) & (ruido(cx, cy, 13, seed + 3) > .52), 'musgo', None, dt=.1); return q
def fondo():
    L = Lienzo(W, H, OX, OY); x, y = L.x, L.y
    d = np.hypot(x / 190, (y + 20) / 130); L.pon(np.ones(x.shape, bool), 'noche', 0, tono=np.clip(np.floor(3.3 - d * 2.5 + (ruido(x, y, 26, 5) - .5) * .9), 0, 3))
    for i in range(9):  # troncos lejanos
        X = -200 + i * 50 + 22 * azar(i, 2); g = 6 + 7 * azar(i, 3); q = np.abs(x - X - 4 * np.sin(y * .03 + i)) < g + .02 * np.abs(y); L.pon(q & (y < 40), 'noche', 1, tono=np.where(x - X < -g * .4, 2, 1))
    hojas(L, [(-200 + 30 * i, 34 + 8 * azar(i, 5), 17 + 6 * azar(i, 6)) for i in range(15)], 'hojaO', 11, 4, 2, dt=-.16)
    # el hueco del árbol dormido: dos raíces enormes que hacen de techo, con musgo, hongos y hojas magenta
    rama(L, [(-230, 90), (-190, 10), (-150, -60), (-84, -108), (0, -122)], 40, 26, 6, 'albura', .55, 3); rama(L, [(230, 90), (192, 6), (150, -66), (80, -110), (0, -120)], 40, 26, 6, 'albura', .55, 5); rama(L, [(-120, -92), (-130, -40), (-138, 20), (-150, 70)], 12, 7, 22, 'albura', .4, 8); rama(L, [(124, -90), (132, -30), (138, 22), (152, 66)], 12, 7, 22, 'albura', .4, 9)
    hojas(L, [(-190 + 38 * i, -158 + 12 * math.sin(i * 1.7), 24 + 6 * azar(i, 9)) for i in range(11)], 'hojaR', 31, 4, 44, dt=-.12); hojas(L, [(-152, -126, 15), (148, -128, 15), (-100, -138, 13), (96, -138, 13)], 'hojaR', 33, 4, 50, dt=-.02)
    # piso: tierra apisonada con losas
    q = y > 52 + 3 * np.sin(x * .05); b, cid, *_ = bordes(x, y, 24, 4); L.pon(q, 'tierra', 1, dt=-.12 - np.clip((np.abs(x) - 60) / 300, 0, .3)); k = np.floor(cid * 97) if np.ndim(cid) else 0; L.pon(q & (b > 1.6) & (cid > .34), 'bordillo', 3 + np.clip(b, 0, 3) * .5, dt=-.1 - np.clip((np.abs(x) - 60) / 260, 0, .35) + (cid - .6) * .2)
    hojas(L, [(-206, 60, 20), (-176, 66, 13), (206, 60, 20), (178, 67, 13), (-152, 72, 8), (152, 72, 8)], 'musgo', 41, 3.4, 30, dt=-.06)
    # cordel con cosas colgadas
    cu = lambda X: -78 + 15 * (1 - (X / 112) ** 2)
    L.pon((np.abs(y - cu(x)) < .7) & (np.abs(x) < 114), 'miel', 60, tono=2)
    def cuelga(X, l): L.pon((np.abs(x - X) < .5) & (y > cu(X)) & (y < cu(X) + l), 'miel', 60, tono=1); return cu(X) + l
    for X, m in ((-88, 'coral'), (-81, 'coral'), (-74, 'coral')): Y = cuelga(X, 3 + (X % 3)); q = L.r(X, Y + 6, 2.6, 6.4) < 1; L.pon(q, 'fuego', 62 + 2, dt=-.18 + .1 * np.sin(y)); L.pon(L.r(X, Y, 2, 1.4) < 1, 'hoja', 64, tono=3)  # ristra de ajíes
    Y = cuelga(-52, 4); M = L.en(-52, Y, 5); L.pon(M.caja(-1.2, 0, 1.2, 15, .6), 'madera', 62, dt=.05); L.pon(L.r(-53, Y + 19, 5, 4.4) < 1, 'hierro', 63 + bola(L.r(-53, Y + 19, 5, 4.4)) * 2, dt=.1)
    Y = cuelga(56, 3); d = L.r(56, Y + 11, 8.6, 8.6); L.pon(d < 1, 'cobre', 62 + bola(d) * 2, dt=.04); L.pon(d < .8, 'cobre', 62, dt=-.12); L.pon(L.caja(55, Y, 57.4, Y + 4), 'cobre', 63)  # paila colgada
    for i, X in enumerate((82, 90)): Y = cuelga(X, 4 + i * 3); esf(L, X, Y + 4, 3.6, 4.2, 'crema', 62); L.pon((np.abs(x - X) < .5) & (y > Y + 1) & (y < Y + 7), 'crema', None, tono=2)  # ajos
    for X, l in ((-112, 10), (112, 12)):  # faroles
        Y = cuelga(X, l) if abs(X) < 112 else cu(112) + l; L.pon((np.abs(x - X) < .5) & (y > cu(X)) & (y < Y), 'miel', 60, tono=1); L.pon(L.caja(X - 6, Y, X + 6, Y + 13, 2), 'luzv', 64, tono=np.where(np.hypot(x - X, y - Y - 7) < 4, 4, 3)); L.pon(L.caja(X - 7, Y - 2, X + 7, Y + 1, .8) | L.caja(X - 6, Y + 12, X + 6, Y + 14.6, .8), 'hierro', 66, tono=2); L.pon(L.caja(X - .6, Y, X + .6, Y + 13), 'hierro', 66, tono=1)
    for X, Y, r in ((-150, -34, 7), (-143, -27, 5), (152, -30, 7), (146, -22, 5)): q = (L.r(X, Y, r * 1.2, r * .7) < 1) & (y < Y + r * .2); L.pon(q, 'rosa', 58, tono=np.where(x + y < X + Y - 2, 4, 3)); L.pon((np.abs(x - X) < r * .35) & (y >= Y + r * .2) & (y < Y + r), 'crema', 57, tono=2)
    # leña a un costado
    for a, b_ in ((-94, 70), (-82, 70), (-88, 61)): d = L.r(a, b_, 6.6, 5.6); L.pon(d < 1, 'corteza', 40 + bola(d)); L.pon(d < .78, 'miel', 42, tono=np.where((d > .36) & (d < .5), 1, 2))
    o = L.sale(contorno=False); y_, x_ = np.mgrid[0:H, 0:W]; d = np.hypot((x_ - OX) / 215, (y_ - OY + 10) / np.where(y_ > OY, 235, 165)); k = np.clip(1.16 - d * .95, .2, 1); k = np.floor(k * 9 + (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5)) / 9  # viñeta por escalones
    c = np.array([16, 10, 34]); o[..., :3] = np.clip(o[..., :3] * k[..., None] + c * (1 - k[..., None]), 0, 255).astype(np.uint8); return o
def huesitos(boca=0, ojo=0, baja=0):  # la parca del atlas, de cerca: capucha, calavera y gorro de cocina. ojo: 1 pestañeo; boca: 0 cerrada, 1 abierta
    L = Lienzo(84, 92, 42, 84); x, y = L.x, L.y
    w = np.interp(y, [-34, -26, -14, 0, 8], [12, 25, 30, 33, 34]); q = (np.abs(x) < w) & (y > -36) & (y < 8); L.pon(q, 'pizarra', 6 + bola(np.clip(np.abs(x) / w, 0, 1)) * 9, dt=.04); u = x / np.maximum(w, 1); L.pon(q & (np.abs(((u * 4.2) + .3 * np.sin(y * .16)) % 1 - .5) < .1), dt=-.18)
    L.pon((np.abs(x) < 15 - .1 * y) & (y > -22) & (y < 8), 'crema', 20 + bola(np.clip(np.abs(x) / 17, 0, 1)) * 2, dt=-.03); L.pon((np.abs(x) < 15 - .1 * y) & (y > -22) & (y < -20), 'coral', 23, tono=2)  # delantal
    L.sella('.cc.cc.\nccccccc\nccccccc\n.ccccc.\n..ccc..\n...c...', -3, -13, {'c': ('coral', 2)})
    M = L.en(0, -46 + baja, 0); r = M.r(0, 0, 29, 25); q = (r < 1) & (M.y < 21); L.pon(q, 'pizarra', 24 + bola(r) * 14, dt=.03); L.pon((M.r(0, -20, 11, 9) < 1), 'pizarra', 34 + bola(M.r(0, -20, 11, 9)) * 3)
    r2 = M.r(0, 2.6, 23, 19.4); L.pon(r2 < 1, 'noche', 30, tono=np.where(r2 > .9, 1, 0)); L.pon((r2 > 1) & (r2 < 1.09) & (M.y < 16), 'pizarra', None, tono=3)
    d = np.minimum(M.r(0, .4, 18.6, 15), M.r(0, 10, 12.4, 8.6)); L.pon(d < 1, 'crema', 34 + bola(M.r(0, 2, 20, 19)) * 11, dt=.08)
    for s in (-1, 1):
        if ojo: L.pon((np.abs(M.y - 2.4 - .05 * (M.x - s * 8) ** 2) < 1) & (np.abs(M.x - s * 8) < 5), 'noche', 50, tono=0)
        else: e = M.r(s * 8, 1.4, 5.4, 6.2); L.pon(e < 1, 'noche', 50, tono=0); L.pon((e > .84) & (e < 1) & (M.y > 3), 'noche', 50, tono=2)
        L.pon(M.r(s * 13.6, 9, 2.6, 1.6) < 1, 'rosado', None, tono=2)
    L.sella('k.k\nkkk', -1, -46 + baja + 8, {'k': ('noche', 1)})
    if boca: L.pon(M.r(0, 14.6, 5.2, 2.8) < 1, 'noche', 50, tono=0); L.sella('w.w.w.w', -3, -46 + baja + 12, {'w': ('crema', 4)})
    else: L.pon((np.abs(M.y - 14) < .6) & (np.abs(M.x) < 6), 'noche', 50, tono=1); [L.pon(L.linea([(a, -46 + baja + 12.6), (a, -46 + baja + 15.6)], .7), 'noche', 50, tono=1) for a in (-4, 0, 4)]
    G = L.en(5, -72 + baja, 10)  # el gorro, chueco y con una quemadura
    for a, b, r_ in ((-9, -4, 7), (8, -4.4, 7), (0, -8, 8.4)): d = G.r(a, b, r_); L.pon(d < 1, 'blanco', 52 + bola(d) * 5, dt=-.02)
    q = G.caja(-11, -2, 11, 7, 1.4); L.pon(q, 'blanco', 57 + bola(np.clip(np.abs(G.x) / 11.4, 0, 1)) * 2, dt=-.02); L.pon(q & (np.abs(G.x % 4 - 2) < .5), dt=-.16); L.pon(q & (G.y > 5.4), 'coral', None, tono=2); d = G.r(9.6, -7, 3, 2.6); L.pon(d < 1, 'choco', 62, tono=np.where(d < .5, 1, 2)); L.sella('f', 13, -80 + baja, {'f': ('fuego', 3)}); return L
def mano():  # mano de hueso con la manga
    L = Lienzo(30, 30, 15, 12); x, y = L.x, L.y; tubo(L, [(-1, 15), (-3, 8), (0, 3)], 6.6, 'pizarra', 2, dt=.04); L.pon(L.r(0, 3, 5.6, 2.6) < 1, 'noche', 9, tono=0); tubo(L, [(0, 4), (.4, -.6)], 1.7, 'crema', 10); esf(L, .6, -2, 3.8, 3.2, 'crema', 11, dt=.05)
    for a, b in ((-2.6, -4), (-.4, -5.4), (2, -5), (4, -3)): tubo(L, [(a * .8 + .5, -2.4), (a, b), (a + 1.2, b - .6 + 1.6)], 1.05, 'crema', 15, dt=.05)
    return L
def cucharon():  # el mango va hacia arriba; (0, 0) es donde entra al caldo
    L = Lienzo(16, 70, 8, 60); x, y = L.x, L.y; L.pon((np.abs(x) < 1.7) & (y > -56) & (y < 1), 'madera', 5 + np.sqrt(np.clip(3 - x * x, 0, 9)), dt=.1); L.pon(np.abs(L.r(0, -56, 3, 3) - .7) < .34, 'madera', 5, dt=.08); esf(L, 0, 4, 5.6, 4.6, 'madera', 6, dt=.06); L.pon((np.abs(x) < 1.8) & (np.abs(y + 34) < 1.6), 'coral', 9, tono=2); return L
def olla():  # caldero de hierro con cara de pocos amigos, tres patas y asas
    L = Lienzo(134, 88, 67, 20); x, y = L.x, L.y
    for s in (-1, 1): L.pon(np.abs(L.r(s * 55, 12, 9, 10) - .82) < .16, 'hierro', 8, dt=.06); L.pon(L.poli((s * 34, 44), (s * 44, 40), (s * 46, 62), (s * 39, 62)), 'hierro', 6, dt=-.08)
    r = L.r(0, 8, 56, 47); q = (r < 1) & (y > 1); L.pon(q, 'hierro', 10 + bola(r) * 30, dt=-.02); L.pon(q & (ruido(x, y, 5, 4) > .74), dt=-.09); L.pon(q & (y > 40), 'brasa', None, dt=.02); L.pon(q & (y > 33) & (y <= 40) & (ruido(x, y, 6, 8) > .5), 'brasa', None, dt=-.02)
    r = L.r(0, 0, 53, 15); L.pon(r < 1, 'hierro', 44, dt=.1); L.pon((r < 1) & (r > .93) & (y < 0), 'hierro', None, tono=4); r = L.r(0, .4, 47.4, 11.6); L.pon(r < 1, 'noche', 40, tono=np.where(y < -3, 0, 1))
    for s in (-1, 1): L.pon(L.poli((s * 9, 21), (s * 21, 17), (s * 20, 25), (s * 11, 26)), 'noche', 46, tono=0); L.pon(L.r(s * 14.6, 23, 1.9, 1.7) < 1, 'fuego', 47, tono=3, luz=True)
    t = 33 + 1.2 * np.abs(((x + 40) % 8) - 4); m = (np.abs(x) < 17) & (y > t - 2 - (x / 17) ** 2 * 4) & (y < 38 - (x / 17) ** 2 * 7); L.pon(m, 'fuego', 47, tono=np.where(y > 35, 3, 2)); [L.pon(L.r(a, 9.5, 1.7, 1.7) < 1, 'hierro', 44, tono=4) for a in (-42, -28, 28, 42)]; return L
def llamas(f):
    L = Lienzo(110, 34, 55, 28); x, y = L.x, L.y
    for i in range(3): L.pon(L.linea([(-34 + i * 24, 2 + i % 2 * 2), (-8 + i * 20, 3 - i % 2 * 2)], 6), 'corteza', 3 + i, dt=.05); L.pon(L.r(-34 + i * 24, 2 + i % 2 * 2, 2.6, 2.8) < 1, 'miel', 6, tono=2)
    for i in range(11): a = -44 + i * 8.8; h = 9 + 10 * azar(i, f, 3) + 4 * math.cos(i - 5) ** 2; s = 3 * math.sin(f * 1.6 + i * 1.3); q = L.poli((a - 5.4, 1), (a - 3 + s * .3, -h * .5), (a + s, -h), (a + 3.4 + s * .3, -h * .45), (a + 5.4, 1)); L.pon(q, 'fuego', 10 + i % 3, tono=np.where(y > -h * .34 + np.abs(x - a) * .7, 4, np.where(y > -h * .62 + np.abs(x - a), 3, 2)), luz=True)
    L.suave = True; return L
def repisa(c, f):  # nichos de c × f, 27 de ancho y 29 de alto cada uno
    w, h = c * 27 + 7, f * 29 + 8; L = Lienzo(w + 12, h + 16, 6, 11); x, y = L.x, L.y; q = L.caja(0, 0, w, h, 2.4); tablas(L, q, 9, 'nogal', 3, 3); L.pon(q & ~L.caja(3, 3, w - 3, h - 3), 'madera', 8, dt=.03)
    for j in range(f):
        for i in range(c): X, Y = 4 + i * 27, 4 + j * 29; L.pon(L.caja(X, Y, X + 26, Y + 25, 3), 'noche', 2, tono=np.where(y < Y + 5, 0, 1)); L.pon(L.caja(X - 1, Y + 25, X + 27, Y + 28), 'miel', 10, dt=-.05 + .08 * np.sin(x * .3 + j))
    for i in range(1, c): L.pon(L.caja(3 + i * 27 - .4, 3, 3 + i * 27 + 1.6, h - 3), 'madera', 9)
    follaje(L, [(2, 0, 5), (10, -3, 4), (w - 6, h, 4.4), (w, h - 5, 4)], 'musgo', 8, 2.8, 14); L.sella('.ccc.\nccccc\nckckc\nccccc\n.c.c.', w // 2 - 2, -5, {'c': ('crema', 3), 'k': ('noche', 0)}); return L
def libro(w, h):  # el recetario: tapa de cuero, hojas viejas y una mancha
    L = Lienzo(w + 14, h + 14, 7, 7); x, y = L.x, L.y; L.pon(L.caja(-5, -4, w + 5, h + 5, 3), 'brasa', 3, dt=.06); L.pon(L.caja(-5, -4, w + 5, h + 5, 3) & ~L.caja(-3.4, -2.4, w + 3.4, h + 3.4, 2), 'oro', 4, tono=1)
    for i in range(3): L.pon(L.caja(-1 + i * .9, i * .8, w + 2 - i, h + 2 - i * .9, 1), 'papel', 6 + i, tono=1 + (i % 2))
    q = L.caja(0, 0, w, h, 1.4); L.pon(q, 'papel', 10, tono=3); L.pon(q & (ruido(x, y, 9, 3) > .93) & (azar(np.floor(x), np.floor(y), 2) > .5), 'papel', None, tono=2); d = L.r(w - 14, h - 12, 9, 7) + .12 * np.sin(np.arctan2(y - h + 12, x - w + 14) * 6); L.pon(q & (d < 1) & (d > .84), 'papel', None, tono=1); L.pon(q & (x < 3), 'papel', None, tono=2)
    for a, b in ((-5, -4), (w + 1, -4), (-5, h + 1), (w + 1, h + 1)): L.pon(L.caja(a, b, a + 4, b + 4, 1), 'oro', 14, dt=.05)
    L.pon(L.caja(w - 14, -6, w - 9, 11) & ~L.poli((w - 14, 11.5), (w - 11.5, 8), (w - 9, 11.5)), 'coral', 15, tono=np.where(x < w - 12, 3, 2)); return L
def alma(f, mala=0):  # sale de la olla: 0 y 1 flota, 2 asustada, 3 hundida (burbujas)
    L = Lienzo(22, 26, 11, 20); x, y = L.x, L.y
    if f == 3: [L.pon(np.abs(L.r(a, b, r) - .75) < .26, 'celeste', 5, tono=4) for a, b, r in ((-4, -3, 3), (3, -5, 2.4), (0, -10, 2))]; return L
    s = (-1, 1, 0)[f]; w = np.interp(y, [-15, -10, -4, 3], [2, 6.4, 6.6, 7.4]); d = np.abs(x) / w; q = (d < 1) & (y > -16 + .16 * x * x) & (y < 2.4 + 1.6 * np.sin(x * 1.1 + s * 1.6)); L.pon(q, 'celeste', 5 + bola(np.clip(d, 0, 1)) * 5, dt=.12, luz=True); tubo(L, [(0, -14), (s * 1.6, -17.4), (s * 4, -18)], 1.5, 'celeste', 8, dt=.1)
    L.sella('kk..kk\nkk..kk\n......\n..kk..' if f < 2 else 'k....k\nkk..kk\n..kk..\n..kk..', -3, -10, {'k': ('azul', 0)}); L.sella('r....r', -3, -7, {'r': ('rosa', 3)}) if f < 2 else None; return L
if __name__ == '__main__':
    import json
    F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'jornada', 'plaza', 'fogon'); os.makedirs(F, exist_ok=True)
    if 'fondo' in sys.argv or not os.path.exists(F + '/fondo.png'): guarda(fondo(), F + '/fondo.png')
    D = {'hz0': huesitos(), 'hz1': huesitos(ojo=1), 'hz2': huesitos(boca=1), 'mano': mano(), 'cucharon': cucharon(), 'olla': olla(), **{'llama%d' % i: llamas(i) for i in range(4)}, 'repisa3': repisa(3, 3), 'repisa5': repisa(5, 2), 'libro': libro(112, 142), 'libroV': libro(146, 112), **{'alma%d' % i: alma(i) for i in range(4)}}
    pz = {k: (L.sale(contorno=not getattr(L, 'suave', 0)), L.ox, L.oy) for k, L in D.items()}
    for k, a in todo().items(): pz[k] = (a, a.shape[1] // 2, a.shape[0] // 2)
    x = y = alto = 0; m = {}; pone = []; AN = 512
    for k, (a, ox, oy) in sorted(pz.items(), key=lambda t: -t[1][0].shape[0]):
        ys, xs = np.nonzero(a[..., 3]); y0, x0 = ys.min(), xs.min(); a = a[y0:ys.max() + 1, x0:xs.max() + 1]; h, w = a.shape[:2]
        if x + w > AN: x = 0; y += alto + 1; alto = 0
        m[k] = [int(x), int(y), int(w), int(h), int(ox - x0), int(oy - y0)]; pone.append((x, y, a)); x += w + 1; alto = max(alto, h)
    A = np.zeros((y + alto, AN, 4), np.uint8)
    for x, y, a in pone: A[y:y + a.shape[0], x:x + a.shape[1]] = a
    guarda(A, F + '/cosas.png'); json.dump(m, open(F + '/cosas.json', 'w'), separators=(',', ':')); print(A.shape, len(m))
    if sys.argv[-1].endswith('escena.png'):
        B = Image.open(F + '/fondo.png').convert('RGBA'); S = Image.fromarray(A); p = lambda k, X, Y: B.alpha_composite(S.crop((m[k][0], m[k][1], m[k][0] + m[k][2], m[k][1] + m[k][3])), (int(OX + X - m[k][4]), int(OY + Y - m[k][5])))
        p('hz0', 0, 6); p('llama1', 0, 62); p('olla', 0, 0); p('cucharon', 18, 0); p('mano', 18, -30); p('alma0', -20, -2); p('alma2', 0, 4); p('repisa3', -146, -72); p('libro', 72, -84); B.convert('RGB').resize((W * 3, H * 3), 0).save(sys.argv[-1])
