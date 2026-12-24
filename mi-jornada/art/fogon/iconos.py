# Ingredientes (18×18) y platos (26×24) del fogón de Huesitos, con el pincel de la Plaza (../plaza/lienzo.py).
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plaza'))
from lienzo import *
from piezas import suave, lejos
bola = lambda d: np.sqrt(np.clip(1 - d * d, 0, 1))
def esf(L, cx, cy, rx, ry, mat, alt, h=None, **k): d = L.r(cx, cy, rx, ry); L.pon(d < 1, mat, alt + bola(d) * (h or min(rx, ry)), **k); return d
def tubo(L, P, g, mat, alt, **k): d, s = lejos(L.x, L.y, suave(P, 6)); L.pon(d < g, mat, alt + np.sqrt(np.clip(g * g - d * d, 0, 99)), **k); return d, s

# ---------- ingredientes ----------
def hueso():
    L = Lienzo(18, 18, 9, 9); M = L.en(0, 0, -42); L.pon(np.abs(M.y) < 1.7 - .25 * np.cos(M.x * .5) , 'crema', 4 + np.sqrt(np.clip(3 - M.y ** 2, 0, 9))) if False else None
    q = (np.abs(M.x) < 5) & (np.abs(M.y) < 1.6); L.pon(q, 'crema', 4 + np.sqrt(np.clip(2.6 - M.y ** 2, 0, 9)))
    for s in (-1, 1):
        for t in (-1, 1): d = M.r(s * 5.2, t * 1.7, 2.3); L.pon(d < 1, 'crema', 5 + bola(d) * 2.4)
    L.pon((np.abs(M.x - .6) < .5) & (np.abs(M.y) < 1.2), 'crema', None, tono=1); return L
def carne():  # un trozo con ojo de grasa, hueso y dos patitas
    L = Lienzo(18, 18, 9, 9); x, y = L.x, L.y
    for a in (-3.4, 2.2): L.pon(L.linea([(a, 4), (a - .6, 7.2), (a + 1.2, 7.4)], 1.3), 'ladrillo', 2, tono=1)
    d = L.r(-.4, 0, 6.9, 5.2) + .07 * np.sin(np.arctan2(y, x) * 5); L.pon(d < 1, 'crema', 5 + bola(d) * 3); L.pon(d < .82, 'coral', 6 + bola(d) * 4); d2 = L.r(-2, -.8, 2, 1.6); L.pon(d2 < 1, 'crema', 10, tono=3); L.pon(d2 < .45, 'crema', 10, tono=1)
    L.sella('w.w\nk.k', 1, -1, {'w': ('blanco', 4), 'k': ('noche', 0)}); L.pon(L.linea([(1.4, 2.7), (3.6, 2.4)], .9), 'noche', 12, tono=0); return L
def baba():
    L = Lienzo(18, 18, 9, 10); x, y = L.x, L.y; d = L.r(0, 1.4, 6.6, 4.8); q = (d < 1) | (L.r(-.6, -2.6, 3.9, 4.1) < 1); h = np.maximum(bola(d) * 5, bola(L.r(-.6, -2.6, 3.9, 4.1)) * 5.4); L.pon(q & (y < 5.4), 'verdeA', 4 + h, dt=.1); esf(L, 4.2, 4.6, 1.5, 1.7, 'verdeA', 8, dt=.05); esf(L, -5.6, 4.4, 1.3, 1.5, 'verdeA', 8)
    L.pon(L.r(-2.2, -4, 1.1, 1.5) < 1, 'verdeP', 12, tono=4); L.pon(L.r(2.4, 1, 1.1, 1.1) < 1, 'verdeA', 12, tono=1); L.pon(L.r(-2.6, 2, .8, .8) < 1, 'verdeA', 12, tono=1); return L
def polvora():
    L = Lienzo(18, 18, 9, 10); x, y = L.x, L.y; d = L.r(0, 2, 6, 5); L.pon((d < 1) & (y > -3.4) & (y < 6.2), 'greda', 4 + bola(L.r(0, 2, 6.2, 9)) * 5); L.pon(L.caja(-3.6, -4.6, 3.6, -2.6, .8), 'oro', 9, tono=np.where(x < 0, 3, 1)); L.pon(L.r(0, -4.8, 3.4, 1.3) < 1, 'carbon', 9, tono=1); esf(L, .4, -5.4, 2.4, 1.3, 'carbon', 9)
    L.sella('.k.\nkwk\n.k.', -2, 1, {'k': ('noche', 0), 'w': ('sol', 4)}); L.sella('.a..\na.b.\n...a', 1, -9, {'a': ('fuego', 3), 'b': ('fuego', 4)}); return L
def vidrio():
    L = Lienzo(18, 18, 9, 9)
    for P, m, t in ((((-5, 5), (-6, -3), (-1.6, -7), (-1.6, 3)), 'magia', (3, 2)), (((-1.6, 3), (-1.6, -7), (4, -4), (2.6, 4.4)), 'rosa', (3, 2)), (((-5, 5), (-1.6, 3), (2.6, 4.4), (0, 7)), 'sol', (3, 2)), (((2.6, 4.4), (4, -4), (7, 1), (5.4, 5.6)), 'lila', (3, 2))):
        q = L.poli(*P); L.pon(q, m, 5, tono=np.where(L.x + L.y * .8 < P[0][0] * .3 + P[2][0] * .3, 3, 2)); L.pon(L.linea(list(P) + [P[0]], 1.15), 'hierro', 6, tono=1)
    L.pon(L.linea([(-4.4, -2), (-3, -4.2)], 1), 'blanco', 9, tono=4); L.pon(L.linea([(.6, -4), (2, -3.2)], 1), 'blanco', 9, tono=4); return L
def ojo():
    L = Lienzo(18, 18, 9, 9); x, y = L.x, L.y
    for P in ([(3, 3), (6, 4.4), (7.4, 7)], [(2, 4), (4, 7), (3.4, 8.4)]): L.pon(L.linea(P, 1.3), 'coral', 2, tono=2)
    d = esf(L, -.6, -.4, 6, 6, 'blanco', 5); L.pon((d < 1) & (x + y > 5), 'rosa', None, tono=2); d = L.r(-1.8, -1.2, 3.1, 3.1); L.pon(d < 1, 'sol', 12, tono=np.where(d > .72, 1, 3)); L.pon(L.r(-1.9, -1.2, 1.2, 2.2) < 1, 'noche', 13, tono=0); L.sella('w', -4, -4, {'w': ('blanco', 4)}); return L
def pluma():
    L = Lienzo(18, 18, 9, 9); C = suave([(-5, 7), (-2.4, 2), (1, -2.6), (5.6, -7)], 8); d, s = lejos(L.x, L.y, C); g = np.interp(s, [0, 3, 6, 11, 16, 18.4], [.6, .7, 3, 3.9, 3, .4]); r = (s * .9 + d * .9) % 2.6; L.pon(d < g, 'coral', 5 + np.clip(g - d, 0, 2), dt=np.where(r < .7, -.2, .05)); L.pon((d < g) & (s > 14.4), 'crema', 7, tono=np.where(r < .7, 2, 4)); L.pon(d < .62, 'crema', 9, tono=3); return L
def aji():
    L = Lienzo(18, 18, 9, 9); C = suave([(4, -4), (2.8, 1), (-1.4, 4.6), (-6.4, 5.4)], 8); d, s = lejos(L.x, L.y, C); g = np.interp(s, [0, 2, 6, 11, 15], [2.4, 3.1, 2.9, 1.9, .5]); L.pon(d < g, 'fuego', 5 + np.sqrt(np.clip(g * g - d * d, 0, 20)) * 1.2, dt=-.16); L.pon((d < g * .3) & (s > 1.6) & (s < 8), 'fuego', None, tono=4); esf(L, 4.2, -5, 2.6, 1.7, 'hoja', 9, dt=.08); tubo(L, [(4.4, -5.4), (5, -7), (6.8, -7.8)], .9, 'hoja', 9)
    L.sella('w.w', 0, 1, {'w': ('noche', 0)}); return L
def sal():
    L = Lienzo(18, 18, 9, 10); x, y = L.x, L.y; q = L.poli((0, -9), (4.6, .6), (5, 3), (3, 6), (-3, 6), (-5, 3), (-4.6, .6)); L.pon(q, 'celeste', 5 + np.clip(5 - np.abs(x), 0, 5), dt=.08); L.pon(L.linea([(0, -8), (-1, 1), (-3.4, 5.4)], .8), 'celeste', 11, tono=4); L.pon(L.linea([(-1, 1), (4.4, 2)], .8), 'celeste', 11, tono=1); L.sella('.w.\nwww\n.w.', 1, -5, {'w': ('blanco', 4)}); L.sella('w', 5, -7, {'w': ('blanco', 4)}); L.sella('w', -7, -2, {'w': ('blanco', 4)}); return L
ING = dict(hueso=hueso, carne=carne, baba=baba, polvora=polvora, vidrio=vidrio, ojo=ojo, pluma=pluma, aji=aji, sal=sal)

# ---------- platos ----------
def loza(L, mat='greda', w=9.6, h=7.4, y0=2, pie=True, dt=0):  # tazón visto un poco desde arriba; devuelve la boca
    x, y = L.x, L.y
    if pie: L.pon(L.caja(-w * .42, y0 + h - 1.6, w * .42, y0 + h + 1, .6), mat, 3, dt=dt - .1)
    q = (y > y0) & (L.r(0, y0, w, h) < 1); L.pon(q, mat, 5 + bola(np.clip(np.abs(x) / w, 0, 1)) * 5, dt=dt); L.pon(q & (y > y0 + 2.6) & (y < y0 + 3.7), mat, None, dt=.16); L.pon(L.r(0, y0, w + .5, 3.3) < 1, mat, 12, dt=.08 + dt); L.pon(L.r(0, y0 + .1, w - .9, 2.4) < 1, mat, 9, tono=0); return L.r(0, y0 + .2, w - 1.1, 2.2)
def caldo(L, b, mat, t=2): L.pon(b < 1, mat, 10, tono=np.where(L.y < 1.4, t - 1, np.where(L.x + L.y < -3, t + 1, t)))
def vaho(L, xs=((-3, -4), (3, -6)), mat='blanco'):
    for i, (a, b) in enumerate(xs): L.sella('.w\nw.\nw.\n.w\n.w\nw.' if i % 2 else 'w.\n.w\n.w\nw.\nw.', a, b - 5, {'w': (mat, 2)})
def reclamo():  # la carne quiere salirse
    L = Lienzo(28, 26, 14, 15); b = loza(L, 'greda'); caldo(L, b, 'coral', 1)
    d = L.r(1, -1.6, 5.2, 4) + .06 * np.sin(np.arctan2(L.y, L.x) * 5); L.pon((d < 1) & (L.y < 3), 'crema', 13 + bola(d) * 2); L.pon((d < .84) & (L.y < 3), 'coral', 14 + bola(d) * 3); L.sella('ww.ww\nwk.wk', -1, -4, {'w': ('blanco', 4), 'k': ('noche', 0)}); L.sella('kkk\nk.k', 0, 0, {'k': ('noche', 0)})
    for s in (-1, 1): tubo(L, [(1 + s * 4, .4), (1 + s * 7.4, -1), (1 + s * 8.4, 2)], 1.1, 'coral', 18)
    return L
def nadie():  # calavera de vapor sobre un caldo claro
    L = Lienzo(28, 26, 14, 15); b = loza(L, 'bordillo'); caldo(L, b, 'crema', 2); M = L.en(-4, 0, -58); L.pon((np.abs(M.x) < 5) & (np.abs(M.y) < 1.2), 'crema', 15, dt=.1)
    for t in (-1, 1): d = M.r(5, t * 1.3, 1.8); L.pon(d < 1, 'crema', 15 + bola(d) * 1.6)
    L.sella('.www..\nwwwww.\nwkwkw.\nwwwww.\n.www..\n.w.w..', 3, -11, {'w': ('blanco', 2), 'k': ('noche', 3)}); L.sella('.w\nw.\n.w', 4, -4, {'w': ('blanco', 2)}); return L
def jalea():  # tiembla: molde con cara
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y; d = L.r(0, 6, 11, 3); L.pon(d < 1, 'blanco', 4, tono=np.where(y < 5.4, 3, 2)); L.pon((d < 1) & (d > .86), 'blanco', 5, tono=4)
    w = 7.4 + .9 * np.sin(y * 1.1); g = np.interp(y, [-8, -5, 5.6], [.6, .78, 1.06]); u = x / (w * g); q = (np.abs(u) < 1) & (y > -7.4 + 1.6 * np.abs(x) / 7) & (y < 6.6); L.pon(q, 'verdeA', 8 + bola(np.clip(np.abs(u), 0, 1)) * 6, dt=.1 + .12 * np.cos(x * 1.35)); L.pon(q & (y > 4.6), 'verdeA', None, tono=1); L.pon(L.linea([(-3.6, -5), (-4.4, 2)], 1.2), 'verdeP', 18, tono=4)
    L.sella('k..k\nk..k\n....\n.kk.', -1, -2, {'k': ('noche', 0)}); esf(L, 1, -8, 1.7, 1.6, 'crema', 14); return L
def mecha():  # tres bolas con mecha prendida
    L = Lienzo(28, 26, 14, 15); b = loza(L, 'hierro', h=6.4, y0=3); caldo(L, b, 'cobre', 1)
    for a, c, r in ((-4.6, .4, 4), (4.6, .6, 4), (0, -2.4, 4.4)):
        esf(L, a, c, r, r, 'choco', 13 + (0 if c > 0 else 3)); L.pon(L.r(a - r * .35, c - r * .4, 1, .8) < 1, 'choco', None, tono=4); tubo(L, [(a, c - r + .4), (a + 1, c - r - 1.6), (a + 2.2, c - r - 2.2)], .6, 'miel', 22)
        L.sella('.f.\nfwf\n.f.', int(a) + 2, int(c - r) - 4, {'f': ('fuego', 3), 'w': ('fuego', 4)})
    return L
def hambre():  # cazuela negra con cuchara y dientes en el borde
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y
    for s in (-1, 1): L.pon(np.abs(L.r(s * 10, 4, 2.6, 2.2) - .75) < .3, 'carbon', 4, tono=2)
    b = loza(L, 'carbon', 9.8, 8, 1.4, dt=.1); caldo(L, b, 'cobre', 2); L.pon(L.linea([(3, 1), (8, -7)], 1.5), 'madera', 16, dt=.1); esf(L, 8.6, -8, 1.6, 2, 'madera', 17); esf(L, -3.4, .4, 2.6, 1.5, 'coral', 14); esf(L, 1, 1.2, 1.8, 1, 'verdeA', 14, dt=.1)
    L.sella('w.w.w.w\n.w.w.w.', -4, 5, {'w': ('crema', 4)}); L.sella('.kkkkkkk.\nk.......k', -5, 4, {'k': ('noche', 0)}); return L
def vitral():
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y; d = L.r(0, 6.2, 11.4, 3); L.pon(d < 1, 'oro', 4, tono=np.where(y < 5.6, 2, 1)); L.pon((d < 1) & (d > .86), 'oro', 5, tono=3)
    w = np.interp(y, [-6.4, 6], [5.6, 7.6]); q = (np.abs(x) < w) & (y > -6 + .02 * x * x) & (y < 6.4 - .03 * x * x); c = np.floor((x / w + 1) * 2); f = np.floor((y + 6) / 4.2); k = (c * 2 + f * 3) % 4
    for i, m in enumerate(('magia', 'rosa', 'sol', 'lila')): L.pon(q & (k == i), m, 8 + bola(np.clip(np.abs(x) / 8, 0, 1)) * 4, dt=.12)
    j = (np.abs((x / w + 1) * 2 % 1) < .16) | (np.abs((y + 6) / 4.2 % 1) < .2); L.pon(q & j, 'hierro', 14, tono=1); L.pon(L.r(0, -6, 5.8, 1.9) < 1, 'sol', 15, tono=np.where(x < -1, 4, 3)); L.sella('.w.\nwww\n.w.', -4, -11, {'w': ('blanco', 4)}); L.sella('w', 4, -9, {'w': ('blanco', 4)}); L.pon(L.linea([(-4.6, -3), (-5, 3)], 1), 'blanco', 18, tono=4); return L
def copa():
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y; d = L.r(0, 7.6, 5.6, 1.6); L.pon(d < 1, 'vidrio', 4, dt=.1); L.pon(L.caja(-.9, 2, .9, 8), 'vidrio', 5, tono=np.where(x < 0, 4, 2)); q = (L.r(0, -3, 7.6, 7.2) < 1) & (y > -4); L.pon(q, 'vidrio', 6 + bola(np.clip(np.abs(x) / 7.6, 0, 1)) * 4); L.pon((L.r(0, -3, 6.4, 6) < 1) & (y > -1.6), 'morado', 11, tono=np.where(x < -1, 3, 2))
    d = esf(L, 0, -5.4, 5.2, 5.2, 'blanco', 13); d = L.r(.4, -5, 2.9, 2.9); L.pon(d < 1, 'teal', 20, tono=np.where(d > .72, 1, 3)); L.pon(L.r(.4, -5, 1.2, 1.6) < 1, 'noche', 21, tono=0); L.sella('w', -2, -8, {'w': ('blanco', 4)}); L.pon(L.linea([(4, -7), (6.4, -11)], .9), 'coral', 21, tono=2); L.pon(L.linea([(-6.4, -2), (-6, 1)], 1), 'blanco', 21, tono=4); return L
def sencillo():
    L = Lienzo(28, 26, 14, 15); b = loza(L, 'teal', dt=.05); caldo(L, b, 'oro', 2)
    for a, c, g in ((-4.6, -.2, 0), (1, .8, 0), (5.4, -.6, 0), (-1.6, -3.4, 1), (3, -5.6, 1)):
        d = L.r(a, c, 2.7, 2.7 if g else 1.6); L.pon(d < 1, 'oro', 15 + g * 3, tono=np.where(d > .7, 2, np.where(L.x < a, 4, 3))); L.pon(L.caja(a - .5, c - 1, a + .5, c + 1), 'oro', 16 + g * 3, tono=1)
    L.sella('w.\nww\n.w', -8, -6, {'w': ('blanco', 4)}); L.sella('w', 7, -8, {'w': ('blanco', 4)}); return L
def escabeche():  # frasco con plumas
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y
    for a, g, m in ((-3.6, -16, 'coral'), (3.4, 14, 'azul'), (0, -2, 'crema')): M = L.en(a, 1, g); w = np.interp(M.y, [-13, -11, -5, 2, 5], [.2, 2, 2.7, 1.4, .3]); r = (M.y + np.abs(M.x)) % 2.4; L.pon((np.abs(M.x) < w) & (M.y > -13) & (M.y < 5), m, 6, dt=np.where(r < .7, -.2, .1)); L.pon((np.abs(M.x) < .45) & (M.y > -12) & (M.y < 5), 'crema', 7, tono=4)
    q = L.caja(-7, -2.6, 7, 9, 2.6); L.pon(q, 'vidrio', 10 + bola(np.clip(np.abs(x) / 7, 0, 1)) * 4, dt=.02); L.pon(q & (y > .6) & (np.abs(x) < 6), 'verdeP', None, tono=np.where(x < -2, 3, 2))
    for a, m in ((-3, 'coral'), (2.6, 'azul')): L.pon(L.linea([(a, .6), (a * .6, 6.6)], 1.6), m, 15, tono=2)
    L.pon(L.caja(-7.6, -3.6, 7.6, -1.8, .6), 'vidrio', 15, tono=np.where(x < 0, 4, 3)); L.pon(L.linea([(-5.2, 0), (-5.2, 6.6)], 1.1), 'blanco', 17, tono=4); L.sella('ppppp\npkpkp\nppppp', -2, 2, {'p': ('papel', 3), 'k': ('noche', 1)}); return L
def paila():
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y
    for s in (-1, 1): L.pon(np.abs(L.r(s * 11, 2.4, 2.4, 1.8) - .74) < .32, 'cobre', 4, tono=3)
    b = loza(L, 'cobre', 10.4, 6, 2.4, pie=False, dt=.05); caldo(L, b, 'fuego', 2); esf(L, -4, 2.2, 2, 1.1, 'fuego', 15, dt=-.2); esf(L, 5, 1.6, 1.6, .9, 'fuego', 15, dt=-.2)
    for P in ([(1.6, 1), (-1.6, -3.6), (1.2, -4), (-1.4, -10.4)], [(6, 0), (4.4, -3), (6.6, -3.4), (5.6, -7)]): L.pon(L.linea(P, 2.2), 'fuego', 18, tono=2); L.pon(L.linea(P, 1.1), 'fuego', 19, tono=4)
    L.pon(L.linea([(-6, 0), (-7.6, -3), (-5.6, -3.4), (-7, -7)], 1.1), 'sol', 19, tono=3); return L
def jefe_():  # consomé con corona
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y; d = L.r(0, 9, 11, 1.9); L.pon(d < 1, 'marmol', 3, dt=.06); b = loza(L, 'lila', 9.2, 6.8, 2, dt=.08); L.pon((y > 5.2) & (y < 6.4) & (L.r(0, 2, 9.2, 6.8) < 1), 'oro', None, tono=3); caldo(L, b, 'celeste', 3)
    q = L.poli((-5.4, 1.4), (-6.6, -6), (-3, -2.6), (0, -8), (3, -2.6), (6.6, -6), (5.4, 1.4)); L.pon(q, 'oro', 16 - np.abs(x) * .5, dt=.06); L.pon(q & (y > -.8), 'oro', None, dt=-.18)
    for a, c in ((-6.6, -6.8), (0, -8.8), (6.6, -6.8)): esf(L, a, c, 1.5, 1.5, 'coral', 20)
    L.pon(L.r(0, -.6, 1.3, 1.6) < 1, 'magia', 20, tono=3); return L
def siempre():  # plato hondo negro, una vela y una silla vacía... una sola vela
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y; b = loza(L, 'negro', 10, 7, 2.4, dt=.16); L.pon((L.r(0, 2.4, 10.5, 3.3) < 1) & (L.r(0, 2.5, 9.1, 2.4) >= 1), 'oro', None, tono=np.where(x < 0, 3, 2)); caldo(L, b, 'morado', 1)
    L.pon(L.caja(-1.9, -6, 1.9, 3, .8), 'papel', 15, tono=np.where(x < -.6, 4, np.where(x < .8, 3, 2))); L.pon(L.linea([(-1.4, -5.4), (-1.6, -2)], 1.2), 'papel', 17, tono=4); q = L.poli((0, -13.4), (2, -9), (1.2, -6.8), (-1.2, -6.8), (-2, -9)); L.pon(q, 'magia', 18, tono=np.where(np.abs(x) + np.abs(y + 8) * .5 < 1.2, 4, 2)); L.sella('.w.\nwkw\n.w.', -8, -8, {'w': ('magia', 3), 'k': ('magia', 4)}); L.sella('w', 6, -6, {'w': ('magia', 3)}); L.sella('w', 8, -10, {'w': ('magia', 4)}); return L
def gris():
    L = Lienzo(28, 26, 14, 15); b = loza(L, 'madera'); caldo(L, b, 'hierro', 2); d = L.r(0, -.8, 7, 4.6) + .1 * np.sin(L.x * 1.4); L.pon((d < 1) & (L.y < 2.6), 'hierro', 13 + bola(d) * 4, dt=.02); esf(L, -4, -4.6, 1.5, 1.5, 'hierro', 16); esf(L, 3.4, -4, 2, 2, 'hierro', 16)
    L.sella('w..\nwk.', 2, -5, {'w': ('blanco', 3), 'k': ('noche', 0)}); L.sella('.w.\nw.w', -2, -11, {'w': ('hierro', 3)}); return L
def pure():
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y; b = loza(L, 'ladrillo'); w = np.interp(y, [-9, -4, 2.6], [1.4, 5, 8]) + .8 * np.sin(y * 1.6 + x * .1); q = (np.abs(x + np.sin(y * .5)) < w) & (y > -8.6) & (y < 2.8); L.pon(q, 'paja', 13 + bola(np.clip(np.abs(x) / 8, 0, 1)) * 4, dt=.1 * np.sin(y * 1.7 + x * .5) + .02); L.sella('.kkkk.\nkccccK\n.kkkk.', -3, -3, {'k': ('noche', 0), 'c': ('coral', 2), 'K': ('noche', 0)}); L.sella('.w.w\nw.w.', 5, -8, {'w': ('verdeP', 3)}); L.sella('w.w\n.w.', -8, -7, {'w': ('verdeP', 3)}); return L
def tortilla():
    L = Lienzo(28, 26, 14, 15); x, y = L.x, L.y; d = L.r(0, 5, 11.4, 4); L.pon(d < 1, 'blanco', 3, tono=np.where(y < 4.4, 3, 2)); L.pon((d < 1) & (d > .88), 'blanco', 4, tono=4); d = L.r(0, 1.4, 8.6, 4.6) + .06 * np.sin(np.arctan2(y - 1.4, x) * 7); L.pon((d < 1), 'choco', 6 + bola(d) * 3); d = L.r(-.2, .2, 7.8, 3.9); L.pon(d < 1, 'sol', 10, tono=np.where(d > .8, 1, 2)); q = np.floor(x / 2 + 20) + np.floor(y / 2 + 20); r = azar(np.floor(x / 2), np.floor(y / 2), 5)
    L.pon((d < .8) & (r > .82), 'rosa', 11, tono=2); L.pon((d < .8) & (r < .12), 'magia', 11, tono=2); L.sella('kk.kk\nkw.kw\n.....\nk.k.k\n.k.k.', -2, -2, {'k': ('noche', 0), 'w': ('blanco', 4)}); return L
def muda():
    L = Lienzo(28, 26, 14, 15); b = loza(L, 'lavanda'); caldo(L, b, 'lavanda', 2); L.pon(L.r(0, 2.2, 5.4, 1.2) < 1, 'lavanda', 14, tono=1); L.pon(L.linea([(-5, 2.2), (5, 2.2)], .8), 'noche', 15, tono=0)
    for a in (-3.4, -.4, 2.6): L.pon(L.linea([(a, 1), (a + 1, 3.4)], .8), 'noche', 16, tono=0)
    L.sella('www\n..w\n.w.\nwww', 2, -9, {'w': ('lavanda', 4)}); L.sella('ww\n.w\nw.\nww', -4, -6, {'w': ('lavanda', 3)}); return L
PL = dict(reclamo=reclamo, nadie=nadie, jalea=jalea, mecha=mecha, hambre=hambre, vitral=vitral, copa=copa, sencillo=sencillo, escabeche=escabeche, paila=paila, jefe=jefe_, siempre=siempre, gris=gris, pure=pure, tortilla=tortilla, muda=muda)
def todo(): return {**{'i_' + k: f().sale() for k, f in ING.items()}, **{'p_' + k: f().sale() for k, f in PL.items()}}
if __name__ == '__main__':
    t = todo(); a = [v for k, v in t.items() if k[0] == 'i']; b = [v for k, v in t.items() if k[0] == 'p']; f = (58, 44, 78, 255)
    ims = [junta_v(q, f, 5, 4) for q in (a, b[:8], b[8:])]; W = max(i.width for i in ims); o = Image.new('RGB', (W, sum(i.height for i in ims)), f[:3]); y = 0
    for i in ims: o.paste(i, (0, y)); y += i.height
    o.save(sys.argv[1])
