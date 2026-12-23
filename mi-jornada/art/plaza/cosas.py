# Árboles, faroles, bancas, macetas y adornos sueltos de la Plaza nueva.
import sys, math, numpy as np
from lienzo import *
def tronco(M, w, h, alt=0, raiz=1.6, mat='tronco', giro=0):
    x, y = M.x, M.y; t = np.clip(-y / h, 0, 1); a = w / 2 * (1 + raiz * np.clip(1 - t * 3.2, 0, 1) ** 2 + .25 * np.clip(t - .75, 0, 1) * 4) + .5 * np.sin(y * .7); q = (np.abs(x) < a) & (y > -h) & (y < 1.4 * np.cos(x * 1.1) * (np.abs(x) > w * .5) + .5)
    M.L.pon(q, mat, alt + np.sqrt(np.clip(a * a - x * x, 0, 999)) * .7, dt=-.03); M.L.pon(q & (np.abs((x + np.sin(y * .35 + x) * 1.2) % 3.6 - 1.8) < .45) & (azar(np.floor(y / 5), np.floor(x / 3.6), 5) > .45), mat, dt=-.2); return q
FORMAS = {  # bolas de la copa: x, y, radio, qué tan adelante
 'redondo': [(0, -62, 17, 0), (-15, -52, 15, 2), (15, -53, 15, 1), (-21, -39, 12, 5), (21, -40, 12, 4), (0, -43, 17, 9), (-10, -33, 11, 10), (11, -34, 11, 9)],
 'ancho': [(-4, -58, 15, 0), (12, -56, 13, 1), (-20, -48, 14, 2), (24, -46, 12, 2), (-28, -37, 11, 5), (2, -45, 17, 7), (-12, -36, 13, 10), (15, -37, 13, 9), (28, -36, 9, 6)],
 'alto': [(0, -82, 9, 0), (-5, -72, 11, 1), (6, -68, 11, 1), (-3, -57, 13, 4), (6, -47, 13, 5), (-6, -40, 13, 7), (3, -31, 12, 9)],
 'chico': [(0, -40, 11, 0), (-9, -33, 10, 2), (9, -33, 10, 1), (0, -27, 12, 6), (-11, -25, 7, 6), (11, -25, 7, 5)],
}
def arbol(forma='redondo', mat='hoja', seed=1, frutas=None, h=None):
    F = FORMAS[forma]; alto = int(max(-b[1] + b[2] for b in F)) + 5; an = int(max(abs(b[0]) + b[2] for b in F)) + 5; L = Lienzo(an * 2, alto + 5, an, alto); tw = {'chico': 5, 'alto': 6}.get(forma, 8.5); tronco(L, tw, {'chico': 22, 'alto': 28}.get(forma, 36), 0)
    if forma in ('redondo', 'ancho'):
        for s in (-1, 1): L.pon(L.linea([(0, -22), (s * 9, -34)], 3.4), 'tronco', 4)
    q = follaje(L, F, mat, seed, 3.5 if forma != 'chico' else 3.2, 14)
    if frutas:
        rng = np.random.default_rng(seed)
        for b in F:
            for _ in range(2):
                a, r = rng.random() * math.tau, b[2] * math.sqrt(rng.random()) * .75; X, Y = round(b[0] + r * math.cos(a)), round(b[1] + r * math.sin(a)); L.sella('ab\nbc', X, Y, {'a': (frutas, 4), 'b': (frutas, 3), 'c': (frutas, 2)})
    return L
def arbusto(mat='hoja', seed=1, flores=None, w=1):
    F = [(-9 * w, -7, 7.5, 0), (9 * w, -7, 7.5, 0), (0, -9, 9.5, 2)] + ([(-18, -6, 6.5, 0), (18, -6, 6.5, 0)] if w > 1.2 else []); L = Lienzo(64, 30, 32, 26); follaje(L, F, mat, seed, 3, 6); L.borra(L.y > .3)
    if flores:
        rng = np.random.default_rng(seed + 3)
        for b in F:
            for _ in range(2): a, r = rng.random() * math.tau, b[2] * .62; X, Y = round(b[0] + r * math.cos(a)), min(-4, round(b[1] + r * math.sin(a))); L.sella('.a.\naca\n.a.', X - 1, Y - 1, {'a': (flores, 3), 'c': ('sol', 3)})
    return L
def farol(noche=False):  # poste de fierro con dos faroles, canasto de flores y un huevo dorado arriba
    L = Lienzo(48, 66, 24, 62); x, y = L.x, L.y; cil = lambda w: np.sqrt(np.clip(w * w - x * x, 0, 99))
    L.pon(L.caja(-5, -4, 5, 0, 1.2), 'hierro', 2 + cil(5) * .5); L.pon(L.caja(-3.6, -8, 3.6, -4), 'hierro', 3 + cil(3.6) * .8); L.pon(L.caja(-1.6, -49, 1.6, -8), 'hierro', 2 + cil(1.6) * 1.6); [L.pon(L.caja(-2.7, yy, 2.7, yy + 2), 'cobre', 5 + cil(2.7)) for yy in (-14, -36, -49)]
    for s in (-1, 1):
        X = x * s; r = np.hypot(X - 6.5, y + 43); L.pon((np.abs(r - 5.6) < .95) & (y < -42) , 'hierro', 6); L.pon((np.hypot(X - 4.2, y + 39.6) < 2.4) & (np.hypot(X - 4.2, y + 39.6) > 1.1), 'hierro', 5)
        q = L.poli(*[(s * a, b) for a, b in ((9.2, -42), (15, -42), (16, -33), (8.2, -33))]); L.pon(q, 'luzv' if noche else 'vidrio', 5, tono=(np.where(L.r(s * 12.1, -36.5, 3, 4) < 1, 4, 3) if noche else np.where(X * s + y * .5 < s * 12.1 - 19, 4, 3)), luz=noche); L.pon(q & (np.abs(X - 12.1) < .5), 'hierro', 6, tono=1)
        L.pon(L.poli(*[(s * a, b) for a, b in ((7.4, -41.4), (9.6, -45), (14.6, -45), (16.8, -41.4))]), 'cobre', 9 - np.abs(X - 12.1) * .3); L.pon(L.caja(min(s * 8, s * 16.2), -33.4, max(s * 8, s * 16.2), -31.4), 'cobre', 8)
    L.pon(L.r(0, -53.5, 3.2, 4.2) < 1, 'oro', 7 + np.sqrt(np.clip(1 - L.r(0, -53.5, 3.2, 4.2) ** 2, 0, 1)) * 3.4); return L
def canasto(mat='rosa'):  # flores que cuelgan (van en faroles y muros)
    L = Lienzo(22, 18, 11, 6); L.pon(L.poli((-6, -1), (6, -1), (4, 4), (-4, 4)), 'miel', 1); follaje(L, [(-4, -2, 4.2), (4, -2, 4.2), (0, -3, 4.6, 1), (-6, 2, 2.6, 2), (6, 3, 2.6, 2)], 'hoja', 3, 2.6, 4)
    for X, Y in ((-6, -3), (-2, -5), (2, -2), (5, -4), (-4, 0), (6, 2), (-7, 2), (0, -1)): L.sella('ab\nba', X, Y, {'a': (mat, 4), 'b': (mat, 3)})
    return L
def banca(mat='teal'):
    L = Lienzo(44, 28, 22, 25); x, y = L.x, L.y
    for s in (-1, 1): L.pon(L.linea([(s * 15, -8), (s * 16.5, 0)], 2.4) | L.linea([(s * 15, -8), (s * 14, 0)], 1.6), 'hierro', 2); 
    for i, (a, b) in enumerate(((-20.5, -17.6), (-16.6, -13.6))): q = L.caja(-18, a, 18, b, 1); L.pon(q, mat, 5 + (b - y) * .2); 
    L.pon(L.caja(-17, -13.6, 17, -11), 'noche', 1, tono=1); q = L.caja(-19, -11, 19, -6.4, 1); L.pon(q, mat, 9, dt=.12); L.pon(q & (np.abs(y + 8.8) < .5), mat, 8.6, tono=1); L.pon(L.caja(-19, -6.6, 19, -4), mat, 8, dt=-.2)
    for s in (-1, 1): L.pon(L.caja(min(s * 17.4, s * 20.4), -14, max(s * 17.4, s * 20.4), -11.6, 1), 'hierro', 13); L.pon(L.caja(min(s * 18.2, s * 20), -12, max(s * 18.2, s * 20), -4), 'hierro', 11)
    return L
def maceton(mat='hojaR', flor=None, seed=1):
    L = Lienzo(36, 44, 18, 40); x, y = L.x, L.y; w = 8.5 + 2 * np.clip((-y - 4) / 8, 0, 1); q = (np.abs(x) < w) & (y > -13) & (y < 0) & ((y > -2.5) | (np.abs(x) < w - 1.4 * (y > -5))); L.pon(q, 'marmol', 2 + np.sqrt(np.clip(w * w - x * x, 0, 200)) * .7, dt=-.05); L.pon(q & (np.abs(y + 6.5) < 1.6), 'teal', 9 - np.abs(x) * .2); L.pon(L.caja(-12, -16, 12, -12, 1.4), 'marmol', 8 + np.sqrt(np.clip(150 - x * x, 0, 200)) * .4)
    follaje(L, [(0, -27, 9.5), (-7, -21, 7.5, 2), (7, -21, 7.5, 2), (0, -19, 7, 4)], mat, seed, 3, 10)
    if flor: [L.sella('.a.\naca\n.a.', X, Y, {'a': (flor, 3), 'c': ('sol', 3)}) for X, Y in ((-9, -25), (-1, -33), (5, -26), (-3, -22), (8, -20), (-8, -18), (2, -17))]
    return L
def esfera(L, M, cx, cy, rx, ry, mat, alt=0, k=1.): d = M.r(cx, cy, rx, ry); L.pon(d < 1, mat, alt + np.sqrt(np.clip(1 - d * d, 0, 1)) * min(rx, ry) * k); return d < 1
def mesa(ca='coral', cb='crema', noche=False):  # mesita del café con quitasol a franjas
    L = Lienzo(64, 66, 32, 60); x, y = L.x, L.y; [L.pon(L.linea([(0, -10), (s * 7, 0)], 2.2), 'hierro', 1) for s in (-1, 0, 1)]; L.pon(L.caja(-1, -48, 1, -10), 'miel', 2, tono=np.where(x < 0, 4, 2)); s = np.clip(x / 15, -1, 1); q = (np.abs(x) < 15) & (y > -17) & (y < -17 + 6 * np.sqrt(1 - s * s) + 4 + 1.2 * np.sin(x * 1.1)); L.pon(q, 'crema', 6, tono=np.where(s < .3, 3, 2)); L.pon(L.r(0, -17, 15, 6) < 1, 'crema', 9, tono=np.where(x + y * 2 < -36, 4, 3)); L.pon((L.r(0, -17, 15, 6) < 1) & (L.r(0, -17, 13, 5) > 1), ca, 9, tono=3)
    for X, c in ((-7, 'teal'), (6, 'coral')): L.pon(L.caja(X - 2, -20.6, X + 2, -16.6, .8), c, 12, tono=3); L.pon(L.caja(X - 2, -20.6, X + 2, -19.8), 'choco', 12, tono=1)
    L.pon(L.r(-.4, -14.6, 3.4, 1.7) < 1, 'blanco', 11, tono=3); L.pon(L.r(-.4, -15.4, 2.2, 1.6) < 1, 'miel', 12, tono=3)
    from juegos import carpa
    carpa(L, 0, -56, -44, 27, 8, 9, [ca, cb], 20, 0, 3, noche, False, 0, .8); L.pon(L.r(0, -56, 1.8) < 1, 'oro', 40); return L
def silla(mat='teal'): L = Lienzo(18, 20, 9, 17); [L.pon(L.linea([(s * 4, -6), (s * 5, 0)], 1.6), 'hierro', 1) for s in (-1, 1)]; L.pon(L.caja(-5, -14, 5, -9, 1.5), mat, 2); L.pon(L.caja(-6, -8, 6, -4.6, 1.4), mat, 5, dt=.12); return L
def pizarra(): L = Lienzo(24, 32, 12, 29); L.pon(L.poli((-8, -24), (8, -24), (10, 0), (7.4, 0), (6.8, -5), (-6.8, -5), (-7.4, 0), (-10, 0)), 'madera', 2); L.pon(L.poli((-6.4, -22), (6.4, -22), (7.4, -6), (-7.4, -6)), 'noche', 2, tono=2); L.sella('..aaa..\n.a...a.\n.aaaaab\n.aaaaab\n..aaa..\n.......\nccc.ccc\n.cc.cc.', -3, -20, {'a': ('crema', 4), 'b': ('crema', 3), 'c': ('sol', 3)}); return L
def globos():  # ramo de globos amarrado a un macetero de regalo
    L = Lienzo(50, 82, 25, 78); x, y = L.x, L.y; G = [(-9, -62, 7.4, 'coral'), (8, -66, 7.6, 'azul'), (0, -52, 7.8, 'sol'), (-14, -46, 6.8, 'teal'), (13, -49, 7.2, 'rosa'), (3, -39, 6.4, 'lila')]
    for a, b, r, c in G: L.pon(L.linea([(a, b + r), (a * .45, -22), (0, -9)], .8), 'papel', 0, tono=2)
    for i, (a, b, r, c) in enumerate(G): L.pon(L.poli((a - 1.8, b + r * 1.12 + 2.6), (a, b + r), (a + 1.8, b + r * 1.12 + 2.6)), c, 4 + i * 3, tono=1); esfera(L, L, a, b, r, r * 1.16, c, 5 + i * 3, .9); L.pon(L.r(a - r * .38, b - r * .5, r * .2, r * .3) < 1, 'blanco', 20 + i * 3, tono=4)
    q = L.caja(-6, -9, 6, 0, 1); L.pon(q, 'rosa', 8 + np.sqrt(np.clip(40 - x * x, 0, 99)) * .3); L.pon(q & (np.abs(x) < 1.2), 'oro', 12, tono=3); L.pon(L.r(-2.6, -10, 2.6, 1.6) < 1, 'oro', 13, tono=3); L.pon(L.r(2.6, -10, 2.6, 1.6) < 1, 'oro', 13, tono=2); return L
def carreta():  # carreta de flores
    L = Lienzo(76, 56, 36, 51); x, y = L.x, L.y; L.pon(L.linea([(22, -14), (38, -19)], 2.4), 'madera', 2); L.pon(L.caja(20, -14, 22.4, 0), 'madera', 1); q = L.poli((-24, -24), (26, -24), (22, -10), (-20, -10)); tablas(L, q, 7, 'teal', 4, 3, var=.05); L.pon(q & (y < -21.6), 'crema', 7, tono=3); L.pon(q & (y > -12), 'teal', 5, tono=1)
    r = L.r(-9, -9, 1); an = np.arctan2(y + 9, x + 9); L.pon((r < 9.4) & (r > 6.8), 'miel', 10); L.pon((r < 7) & (np.abs((an / math.tau * 8) % 1 - .5) * r * .78 < .75), 'miel', 9); L.pon(r < 2.2, 'oro', 12)
    follaje(L, [(-17, -28, 7), (-7, -31, 8), (4, -31, 8), (14, -30, 7.6), (22, -27, 5.6)], 'hoja', 8, 3, 9); rng = np.random.default_rng(4)
    for i in range(24):
        X, Y = int(rng.integers(-22, 24)), int(rng.integers(-37, -24)); c = ('rosa', 'sol', 'coral', 'blanco', 'lila', 'celeste')[int((X + 22) / 8) % 6]; L.sella('.a.\naca\n.a.', X - 1, Y - 1, {'a': (c, 3), 'c': ('sol' if c != 'sol' else 'coral', 3)})
    return L
def grieta(L, seed, n=3):  # rajaduras negras desde un punto
    rng = np.random.default_rng(seed); ys, xs = np.nonzero(L.v); cx, cy = xs.mean() / Z - L.ox, ys.mean() / Z - L.oy
    for i in range(n):
        a = rng.random() * math.tau; p = [(cx + rng.normal(0, 1.5), cy + rng.normal(0, 1.5))]
        for _ in range(4): a += rng.normal(0, .75); p.append((p[-1][0] + 3.6 * math.cos(a), p[-1][1] + 3.6 * math.sin(a)))
        L.pon(L.linea(p, 1.25) & L.v, 'negro', None, tono=0)
    return L
def cajon_fruta(): 
    L = Lienzo(30, 30, 15, 26); esfera(L, L, -6, -15, 4.4, 4.2, 'coral', 3); esfera(L, L, 2, -16, 4.6, 4.4, 'sol', 4); esfera(L, L, 8, -14.6, 4, 3.8, 'coral', 3); esfera(L, L, -1.6, -13.6, 3.8, 3.6, 'hoja', 6); q = L.caja(-12, -12, 12, 0, 1); tablas(L, q, 4, 'miel', 9, 3, 'y', .1); [L.pon(L.caja(a, -13, a + 3, 0), 'madera', 11) for a in (-12.5, 9.5)]; return L
def barril(): L = Lienzo(28, 32, 14, 28); x, y = L.x, L.y; w = 9.6 + 1.8 * np.sin(np.clip((y + 21) / 21, 0, 1) * math.pi); q = (np.abs(x) < w) & (y > -21) & (y < 2.6 * np.sqrt(np.clip(1 - (x / 10) ** 2, 0, 1)) - 1.6); tablas(L, q, 4.6, 'madera', 3, 4, var=.05); L.pon(q, sube=np.sqrt(np.clip(130 - x * x, 0, 200)) * .55); [L.pon(q & (np.abs(y - k - 1.6 * np.sqrt(np.clip(1 - (x / 11) ** 2, 0, 1))) < 1.2), 'hierro', 6 + np.sqrt(np.clip(130 - x * x, 0, 200)) * .55) for k in (-17, -6)]; L.pon(L.r(0, -21, 9.6, 3.6) < 1, 'miel', 14, tono=3); L.pon((L.r(0, -21, 9.6, 3.6) < 1) & (L.r(0, -21, 8, 2.6) > 1), 'madera', 14, tono=3); return L
def calabaza(): 
    L = Lienzo(32, 28, 16, 24); x = L.x
    for a, r in ((-7.6, 6.4), (7.6, 6.4), (-3.8, 7.6), (3.8, 7.6), (0, 7.4)): d = L.r(a, -8, r * .78, 8.4); L.pon(d < 1, 'sol' if a == 0 else 'cobre', 3 + (8 - abs(a)) * .8 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 4, dt=.06 if a <= 0 else -.06)
    L.pon(L.linea([(0, -15), (1.4, -19), (4, -20)], 2.4), 'hoja', 14, tono=1); L.pon(L.r(-4.6, -16.6, 3.8, 1.9) < 1, 'hoja', 14, tono=3); return L
def colmena():
    L = Lienzo(30, 36, 15, 32); x, y = L.x, L.y; [L.pon(L.caja(a - 1.2, -7, a + 1.2, 0), 'madera', 1) for a in (-7, 7)]; L.pon(L.caja(-11, -9, 11, -6, 1), 'miel', 4)
    for i, (h, r) in enumerate(((-11, 9.8), (-15.6, 9.2), (-20, 7.6), (-24, 5))): d = L.r(0, h, r, 3.6); L.pon(d < 1, 'paja', 6 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 4, dt=-x * .012)
    L.pon(L.r(0, -13, 2.7, 3) < 1, 'nogal', 12, tono=0); L.sella('.oko\nwoko\n.w..', 6, -26, {'o': ('oro', 3), 'k': ('negro', 0), 'w': ('blanco', 4)}); L.sella('oko.\nokow\n..w.', -12, -19, {'o': ('oro', 3), 'k': ('negro', 0), 'w': ('blanco', 4)}); return L
def canasto_huevos():
    L = Lienzo(32, 28, 16, 24); x, y = L.x, L.y; [esfera(L, L, a, b, 3.6, 4.4, c, 3 + i) for i, (a, b, c) in enumerate(((-6, -12, 'crema'), (6, -12, 'celeste'), (0, -14, 'oro'), (-2, -11, 'rosado'), (3.4, -10.6, 'crema')))]; q = L.poli((-12, -10), (12, -10), (9, 0), (-9, 0)); L.pon(q, 'miel', 8 + np.sqrt(np.clip(150 - x * x, 0, 200)) * .3 + (np.floor(x / 3) + np.floor(y / 2.6)) % 2 * .9); L.pon(L.caja(-13, -12, 13, -9, 1), 'miel', 13); return L
def farol_viejo(): L = Lienzo(24, 34, 12, 30); x, y = L.x, L.y; L.pon(L.caja(-7, -3, 7, 0, 1), 'hierro', 4); L.pon(L.caja(-5.4, -17, 5.4, -3), 'vidrio', 2, tono=np.where((x - y * .4) % 9 < 2.6, 3, 1)); [L.pon(L.caja(a - .8, -17, a + .8, -3), 'hierro', 5) for a in (-5.4, 0, 5.4)]; L.pon(L.poli((-8, -17), (-4, -23), (4, -23), (8, -17)), 'cobre', 6 + (y + 23) * .3); d = L.r(0, -25, 1); L.pon((d < 3.4) & (d > 1.8), 'hierro', 6); return L
ROMPIBLES = dict(cajon=cajon_fruta, barril=barril, calabaza=calabaza, colmena=colmena, huevos=canasto_huevos, farolViejo=farol_viejo)
def farolito(noche=False):  # hongo de luz al borde de los caminos
    L = Lienzo(18, 22, 9, 19); x = L.x; L.pon(L.caja(-1.8, -9, 1.8, 0), 'crema', 1, tono=np.where(x < 0, 4, 2)); q = (L.r(0, -8.6, 7, 7) < 1) & (L.y < -7); L.pon(q, 'coral', 4 + np.sqrt(np.clip(1 - L.r(0, -8.6, 7, 7) ** 2, 0, 1)) * 4, tono=(np.where(x + L.y < -14, 4, 3) if noche else None) if noche else -1, luz=noche); [L.pon(L.r(a, b, 1.3) < 1, 'crema', 12, tono=4, luz=noche) for a, b in ((-3, -11), (1.6, -13), (4, -9.6))]; L.pon(L.caja(-4.6, -7.4, 4.6, -6) , 'luzv' if noche else 'crema', 3, tono=3 if noche else 1, luz=noche); return L
BOCANADAS = [((0, 0, 2.2),), ((-1.2, .6, 2.5), (1.5, -.4, 2.7)), ((-2.6, 1, 3), (.4, -1.4, 3.7), (3.2, .8, 2.8)), ((-3.8, .8, 3.1), (0, -2, 4.2), (4, .4, 3.2), (.4, 2, 2.8)), ((-4.8, .2, 2.4), (.6, -3, 3), (5, -.6, 2.2)), ((-5.2, -1, 1.2), (1.2, -4, 1.7), (5.6, -2, 1))]
def humo(f, mat='bordillo'):  # bocanada de chimenea, sin contorno: crece, se separa y se va en motas
    L = Lienzo(24, 24, 12, 12); L.suave = True; x, y = L.x, L.y; z = np.full(x.shape, -1.); t = np.zeros(x.shape, int)
    for a, b, r in BOCANADAS[f]: d2 = ((x - a) / r) ** 2 + ((y - b) / r) ** 2; h = np.where(d2 < 1, np.sqrt(np.clip(1 - d2, 0, 1)) * r, -1); s = h > z; z = np.where(s, h, z); t = np.where(s & (d2 < 1), np.where((x - a) * .6 + (y - b) > r * .42, 2, np.where((x - a) * .7 + (y - b) < -r * .1, 4, 3)), t)
    L.pon(z > 0, mat, 1, tono=t); return L
def farol_bajo(noche=False):  # globo de luz sobre un pilar: escalera y rincones
    L = Lienzo(18, 30, 9, 27); x, y = L.x, L.y; L.pon(L.caja(-3.4, -3, 3.4, 0, .6), 'hierro', 3); L.pon(L.caja(-1.2, -13, 1.2, -3), 'hierro', 2); L.pon(L.caja(-3.2, -14.6, 3.2, -12.6), 'cobre', 5); d = L.r(0, -19, 5.6); L.pon(d < 1, 'luzv' if noche else 'vidrio', 4 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 5, tono=np.where(L.r(-1.4, -20.4, 3) < 1, 4, 3) if noche else np.where(L.r(-1.6, -20.6, 2.4) < 1, 4, np.where(x + y + 19 > 3, 2, 3)), luz=noche); L.pon(L.r(0, -25, 1.8) < 1, 'oro', 9); return L
def antorcha(f=0, noche=False):  # brasero en un tronco, para el patio de práctica
    L = Lienzo(22, 46, 11, 43); x, y = L.x, L.y; L.pon(L.caja(-1.8, -22, 1.8, 0), 'madera', 1); [L.pon(L.linea([(s * 5, 0), (0, -9)], 2), 'madera', 1) for s in (-1, 1)]; L.pon(L.poli((-7, -27), (7, -27), (4, -20), (-4, -20)), 'hierro', 4 + np.sqrt(np.clip(50 - x * x, 0, 99)) * .4); L.pon(L.caja(-7.6, -28.4, 7.6, -26.2), 'hierro', 9, dt=.1)
    v = np.sin(y * .45 + f * math.pi / 2) * 1.5 * np.clip((-28 - y) / 9, 0, 1); al = 12.5 + 1.8 * math.sin(f * 1.9); u = np.clip((-27.4 - y) / al, 0, 1); q = (np.abs(x - v) < 6 * (1 - u) ** .8 * (1 + .25 * np.sin(y * .8 + f * 1.6))) & (y < -27.2); L.pon(q, 'fuego', 3, tono=1, luz=noche); L.pon(q & (np.abs(x - v) < 4.2 * (1 - u * 1.25)), 'fuego', 3, tono=2, luz=noche); L.pon(q & (np.abs(x - v * .7) < 2.6 * (1 - u * 1.7)), 'fuego', 3, tono=4, luz=noche); return L
def mariposa(f, mat='coral'): L = Lienzo(9, 9, 4, 4); L.sella(('a..a\naaaa\n.kk.\nbkkb\n' if f == 0 else '.aa.\n.aa.\n.kk.\n.bb.\n'), -2, -2, {'a': (mat, 3), 'b': (mat, 2), 'k': ('negro', 1)}); return L
def resbalin():  # baja de la terraza a la plaza: canal amarillo con baranda coral y un arco con estrella
    L = Lienzo(48, 92, 24, 84); x, y = L.x, L.y; w = 8.4 + 1.6 * np.clip((y + 54) / 54, 0, 1); q = (np.abs(x) < w + 3.4) & (y > -56) & (y < 0) | (L.r(0, -1, w + 3.4, 5) < 1); L.pon(q, 'coral', 5 + 3 * np.clip((np.abs(x) - w) / 1.5, 0, 1)); c = (np.abs(x) < w) & (y > -56) & (y < -1.4); L.pon(c, 'sol', 3, tono=np.where(np.abs(x + w * .35) < 1.7, 4, np.where(x > w * .55, 2, 3))); L.pon(c & (np.abs(((y + x * x * .035) % 13) - 6) < .55), 'sol', 3, tono=2); L.pon(c & (y > -9), 'sol', 3, tono=4); L.pon(c & (y > -4), 'sol', 3, tono=3)
    for s in (-1, 1): L.pon(L.caja(min(s * 9, s * 13.4), -76, max(s * 9, s * 13.4), -52), 'teal', 10 - np.abs(np.abs(x) - 11.2) * .5); L.pon(L.r(s * 11.2, -52, 3.2) < 1, 'oro', 13)
    d = np.hypot(x, y + 74); L.pon((d < 14) & (d > 9) & (y < -72), 'teal', 11 - np.abs(d - 11.5) * .5); L.sella('...o...\n...o...\nooooooo\n.oOOOo.\n..oOo..\n.oo.oo.\n.o...o.', -3, -90 + 4, {'o': ('oro', 3), 'O': ('oro', 4)}); return L
def hongo_salto(f=0):  # te hace rebotar de vuelta a la terraza; f: 0 quieto, 1 aplastado, 2 estirado
    a, b = ((1, 1), (1.14, .7), (.9, 1.2))[f]; L = Lienzo(52, 44, 26, 40); x, y = L.x, L.y; h = 13 * b; L.pon((np.abs(x) < 7.5 + 1.5 * np.cos(y * .3)) & (y > -h) & (y < 1.6 * np.sqrt(np.clip(1 - (x / 9) ** 2, 0, 1)) - 1), 'crema', 1 + np.sqrt(np.clip(80 - x * x, 0, 99)) * .4); [L.pon(L.r(i, -5, 1, 1.4) < 1, 'nogal', 9, tono=1) for i in (-3, 3)]; L.pon(L.linea([(-1.4, -2.4), (0, -1.7), (1.4, -2.4)], .8), 'nogal', 9, tono=1); [L.pon(L.r(i, -3, 1.4, .9) < 1, 'rosa', 9, tono=3) for i in (-5.6, 5.6)]
    d = L.r(0, -h, 20 * a, 19 * b); q = (d < 1) & (y < -h + 5 * np.sqrt(np.clip(1 - (x / 20 / a) ** 2, 0, 1))); L.pon(q, 'coral', 6 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 13); L.pon(q & (y > -h + 3.2 * np.sqrt(np.clip(1 - (x / 20 / a) ** 2, 0, 1))), 'crema', 8, tono=2); [L.pon((L.r(i * a, -h - j * b, r, r * .8) < 1) & q, 'crema', None, tono=4 if i < 4 else 3) for i, j, r in ((-9, 5, 3.4), (1, 12, 3.8), (10, 6, 3), (-3, 2, 1.6), (14, 1, 1.6), (-15, 0, 1.7))]; return L
PALOMA = ['....gg..\n...gkgy.\n...gGg..\nppggggg.\n.ppggGg.\n..wggg..\n...r.r..', '........\n........\npp......\n.pgggg..\n..pgggG.\n..wggkgy\n...rrgg.', '..pp....\n.pppg...\n..pggkgy\nppgggGg.\n..wgg...\n........\n........', '........\n...gkgy.\nppgggGg.\n.pggg...\n.pppp...\n..ppp...\n........']
def paloma(f, mat='bordillo'): L = Lienzo(12, 11, 6, 9); L.sella(PALOMA[f], -4, -7, {'g': (mat, 3), 'G': (mat, 4), 'p': (mat, 1), 'w': ('blanco', 3), 'k': ('negro', 0), 'y': ('sol', 2), 'r': ('coral', 2)}); return L
if __name__ == '__main__':
    D = sys.argv[1]; ims = [arbol('redondo', 'hoja', 2), arbol('ancho', 'hojaR', 3), arbol('alto', 'hojaO', 4), arbol('chico', 'hojaN', 5), arbol('chico', 'hoja', 6, 'coral'), arbusto('hoja', 2, 'rosa'), arbusto('hojaO', 3, None, 1.6), farol(), farol(True), banca(), maceton(), maceton('hoja', 'sol', 4), canasto()]
    junta_v([i.sale() for i in ims], esc=3).save(D + '/cosas.png')
    ims = [mesa(), mesa('teal'), silla(), silla('sol'), pizarra(), globos(), carreta(), farolito(), farolito(True)] + [i for k, f in enumerate(ROMPIBLES.values()) for i in (f(), grieta(f(), k + 2))] + [humo(i) for i in range(6)] + [mariposa(0), mariposa(1), resbalin(), hongo_salto(), hongo_salto(1), hongo_salto(2)] + [paloma(i) for i in range(4)]
    junta_v([i.sale() for i in ims], esc=3).save(D + '/cosas2.png')
