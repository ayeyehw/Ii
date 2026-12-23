# Las tres salidas: la pérgola del Huerto, los árboles abrazados del Bosque y el arco de telas del Mercadillo.
import sys, math, numpy as np
from lienzo import *
from cosas import tronco
from puestos import bulto
def mercadillo(noche=False):  # se cruza hacia abajo: postes a los lados y telas arriba
    L = Lienzo(132, 104, 66, 98); x, y = L.x, L.y
    for s in (-1, 1):
        X = x - s * 50; q = (np.abs(X) < 4) & (y > -72) & (y < -8); L.pon(q, 'madera', 6 + np.sqrt(np.clip(17 - X * X, 0, 99)) * .9); L.pon(q & (np.abs((y + X * .5) % 24 - 6) < 2.4), 'paja', 10 + np.sqrt(np.clip(17 - X * X, 0, 99)) * .9, tono=np.where(np.abs((y + X * .9) % 2.4) < .8, 1, 2))
        b = L.caja(s * 50 - 9, -14, s * 50 + 9, 0, 1); tablas(L, b, 6, 'miel', 9, 3, var=.1); L.pon(b & ((y > -2.4) | (y < -11.8)), 'madera', 11); L.pon(L.r(s * 50, -75, 5.4) < 1, 'oro', 12 + np.sqrt(np.clip(1 - L.r(s * 50, -75, 5.4) ** 2, 0, 1)) * 4)
        for a, c in ((-5, 'cobre'), (0, 'sol'), (5, 'cobre')): bulto(L, L, s * 50 + a, -15.5, 3.5, 3.4, c, 10)
        k = L.caja(s * 50 - s * 11 - 3.2, -50, s * 50 - s * 11 + 3.2, -40, 1.4); L.pon(L.linea([(s * 47, -54), (s * 39, -54), (s * 39, -50)], 1.3), 'hierro', 9); L.pon(k, 'cobre', 10, tono=3 if noche else 2, luz=noche); L.pon(k & (np.abs(y + 45) < 2.2), 'luzv' if noche else 'crema', 11, tono=4 if noche else 3, luz=noche); L.pon(L.caja(s * 39 - 3.6, -51.2, s * 39 + 3.6, -49.4) | L.caja(s * 39 - 3.6, -40.6, s * 39 + 3.6, -39), 'nogal', 12)
    # viga curva con el toldo a franjas
    u = np.clip(x / 54, -1, 1); al = -74 - 13 * (1 - u * u); q = (np.abs(x) < 54) & (y > al) & (y < al + 5); 
    on = np.abs(np.sin((x + 54) / 108 * math.pi * 6)); ba = al + 15 + 6 * (1 - u * u) + 4.5 * on; t = (np.abs(x) < 52) & (y > al + 3) & (y < ba); g = np.floor((x + 54) / 9); L.pon(t, 'ladrillo', 14 + (y - al) * .12 + 1.2 * on); L.pon(t & (y > ba - 2.4), dt=-.18); L.pon(t & (on < .16), dt=-.2); L.pon(q, 'miel', 18 + 2.5 - np.abs(y - al - 2.5))
    # medallón: una moneda
    d = L.r(0, -84, 1); L.pon(d < 12.5, 'nogal', 22); L.pon(d < 11, 'oro', 23 + 1.5 - np.abs(d - 9.4) * .7); L.pon(d < 7.8, 'oro', 22, tono=2); L.sella('..aa..\n.aaaa.\naa..aa\naa....\n.aaaa.\n....aa\naa..aa\n.aaaa.\n..aa..', -3, -88, {'a': ('oro', 4)})
    return L
def huerto(noche=False):  # pérgola de lado, con glicinas y calabazas
    L = Lienzo(116, 106, 58, 100); x, y = L.x, L.y; X = [-46, 0, 46]
    for i, a in enumerate(X):
        L.pon(L.caja(a - 3, -58, a + 3, 0), 'crema', 5 + 1.4 - np.abs(x - a) * .5); L.pon(L.caja(a - 5, -4, a + 5, 0) | L.caja(a - 5, -58, a + 5, -54), 'crema', 8); L.pon(L.caja(a - 3, -30, a + 3, -28), 'crema', 7)
        for s in (-1, 1):
            if (i, s) not in ((0, -1), (2, 1)): d = np.hypot(x - a - s * 3, y + 54 - 12); L.pon((np.abs(np.hypot(x - a - s * 14, y + 42) - 11.6) < 1.2) & ((x - a) * s < 14) & (y < -42) & ((x - a) * s > 2), 'crema', 5)
    L.pon(L.caja(-54, -62, 54, -57.5), 'crema', 12)
    for i in range(10): a = -51 + i * 11.3; L.pon(L.poli((a - 1.4, -58), (a + 1.6, -58), (a + 5, -73), (a + 2.4, -73)), 'crema', 13, dt=.05)
    q = follaje(L, [(-44, -72, 12, 2), (-26, -76, 13, 3), (-6, -77, 13.5, 4), (15, -77, 13, 3), (34, -75, 12.5, 3), (48, -70, 9.5, 2), (-52, -66, 7, 5), (-16, -66, 8, 7), (26, -66, 8, 7), (50, -62, 6, 6)], 'hoja', 5, 3.4, 16)
    follaje(L, [(-42, -79, 9, 12), (-20, -85, 8, 14), (4, -86, 10, 14), (28, -84, 9, 14), (46, -74, 7, 12), (-8, -72, 7, 16), (16, -73, 6, 16), (-32, -70, 6, 14)], 'lila', 15, 3, 18, .1, prob=.8); follaje(L, [(-34, -83, 6, 16), (16, -87, 6.4, 18), (38, -78, 6, 16), (-50, -70, 5, 14), (-4, -78, 5, 18)], 'rosa', 17, 3, 20, .1, prob=.8)
    for i in range(13):  # racimos que cuelgan
        a = -50 + i * 8.3; l = 9 + 8 * azar(i, 3); y0 = -63 + 3 * azar(i, 8); w = 3.4 * np.clip(1 - (y - y0) / l, 0, 1) ** .6 + .3; q = (np.abs(x - a + np.sin((y + i * 3) * .4)) < w) & (y > y0) & (y < y0 + l); cx, cy, cid = celdas(x, y, 2.5, 20 + i); L.pon(q, 'lila' if i % 3 else 'rosa', 26, tono=np.where(cid > .7, 4, np.where(cx < a, 3, 2)) - (cy > y0 + l * .62))
    for a, b, r, m in ((-38, -5, 7, 'sol'), (-29, -3.6, 4.6, 'cobre'), (38, -4.6, 6.2, 'cobre'), (14, -3.4, 4.4, 'sol')):  # calabazas
        q = L.r(a, b, r * 1.12, r * .9) < 1; gaj = np.abs(np.sin((x - a) / r * 3.4)); L.pon(q, m, 14 + np.sqrt(np.clip(1 - L.r(a, b, r * 1.12, r * .9) ** 2, 0, 1)) * r * .7 + gaj * .7); L.pon(L.caja(a - .9, b - r * .9 - 2.4, a + 1, b - r * .75), 'hoja', 20, tono=1)
    d = L.r(0, -46, 1); L.pon(L.linea([(-6, -57), (-6, -52)], 1) | L.linea([(6, -57), (6, -52)], 1), 'hierro', 13); L.pon(L.caja(-9.5, -53, 9.5, -39, 1.4), 'miel', 16); L.pon(filo(L.caja(-9.5, -53, 9.5, -39, 1.4), 1), 'nogal', 17); L.sella('...g.g.\n..gGgg.\n...gG..\n..ooo..\n.oOOo..\n.ooOo..\n..oo...\n..oo...\n...o...', -4, -51, {'g': ('hoja', 2), 'G': ('hoja', 3), 'o': ('sol', 2), 'O': ('sol', 4)})
    return L
def bosque(noche=False):  # dos troncos viejos que se abrazan, con faroles, hongos y ojitos
    L = Lienzo(140, 132, 70, 126); x, y = L.x, L.y
    for s in (-1, 1):
        c = lambda yy: s * (50 - 9 * np.clip((-yy - 34) / 44, 0, 1) ** 1.6 * 2.6); w = 8.5 + 7 * np.clip(1 + y / 15, 0, 1) ** 2 - 3 * np.clip((-y - 30) / 60, 0, 1); q = (np.abs(x - c(y) - np.sin(y * .12) * 1.6) < w) & (y > -92) & (y < 1.5 * np.cos(x * .7)); X = x - c(y) - np.sin(y * .12) * 1.6
        L.pon(q, 'tronco', 3 + np.sqrt(np.clip(w * w - X * X, 0, 999)) * .7, dt=-.05); L.pon(q & (np.abs((X + np.sin(y * .16 + s) * 2.2) % 4.4 - 2.2) < .5) & (azar(np.floor(y / 9), np.floor((X + 20) / 4.4), 6 + s) > .3), dt=-.2)
        L.pon(L.linea([(s * 34, -74), (s * 20, -70), (s * 8, -76)], 5), 'tronco', 4)
    d = L.r(-51, -34, 5.2, 6.6); L.pon(d < 1, 'tronco', 12, tono=1); L.pon(d < .8, 'noche', 8, tono=0)
    for a in (-53, -49.4): L.pon(L.r(a, -34.5, 1.3, 1.6) < 1, 'luzv', 9, tono=3, luz=True)
    follaje(L, [(-52, -88, 17, 0), (-34, -100, 18, 2), (-10, -106, 18, 3), (15, -106, 18, 3), (38, -99, 18, 2), (54, -86, 16, 0), (-60, -74, 11, 6), (-40, -80, 14, 9), (-18, -88, 14, 9), (6, -90, 14, 10), (28, -86, 14, 9), (46, -78, 13, 8), (62, -72, 9, 5), (-28, -72, 8, 12), (30, -72, 8, 12)], 'hojaO', 11, 3.7, 16)
    follaje(L, [(-44, -96, 6, 22), (4, -101, 6.5, 22), (44, -90, 6, 22), (-14, -80, 5, 24)], 'hoja', 14, 3, 20)
    for a, l in ((-20, 14), (0, 21), (21, 12)):  # faroles que cuelgan
        y0 = -76; L.pon(L.caja(a - .5, y0, a + .5, y0 + l), 'hierro', 30, tono=1); d = L.r(a, y0 + l + 5, 4.6, 5.4); L.pon(d < 1, 'luzv' if noche else 'sol', 32 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 3, tono=(np.where(d < .6, 4, 3) if noche else np.where((x - a) + (y - y0 - l - 5) < -1, 3, 2)), luz=noche); L.pon(L.caja(a - 2.6, y0 + l - 1.4, a + 2.6, y0 + l + .8) | L.caja(a - 2.2, y0 + l + 9.4, a + 2.2, y0 + l + 11), 'nogal', 36); L.pon((d < 1) & (np.abs(x - a) < .5), 'nogal', 36, tono=2)
    for a, b, r in ((-36, 0, 4.6), (-30, 1, 3), (36, 0, 3.6), (63, 0, 3.4), (41, 2, 2.6)):  # hongos que brillan
        L.pon(L.caja(a - r * .3, b - r * 1.2, a + r * .3, b), 'crema', 14, tono=3); q = (L.r(a, b - r * 1.1, r, r * .86) < 1) & (y < b - r * .95); L.pon(q, 'teal' if r != 3 else 'rosa', 16, tono=np.where(x < a, 4 if noche else 3, 3 if noche else 2), luz=noche); L.pon(L.r(a - r * .3, b - r * 1.5, .8) < 1, 'blanco', 18, tono=4)
    return L
if __name__ == '__main__':
    junta_v([f(n).sale() for f in (mercadillo, huerto, bosque) for n in (False, True)], esc=3).save(sys.argv[1] + '/salidas.png')
