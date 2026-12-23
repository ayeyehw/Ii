# El suelo de la Plaza nueva: pueblo al fondo, calle de arriba, muro con enredadera, escalera de piedra, explanada de adoquines,
# el mosaico de los ocho vecinos con sus jardineras, el patio de práctica y la pista de las gallinas. Se pinta por cuadritos, a la vez.
import sys, math, numpy as np
from lienzo import *
from plano import *
def flor(c, centro='sol', t=3): return {'a': (c, t), 'b': (c, t + 1 if t < 4 else 4), 'c': (centro, 3), 'h': ('hoja', 1), 'H': ('hoja', 3)}
FLORES = ['.a.\naca\n.a.\n.h.', '.b.\naca\n.a.', 'ab\nca\nh.', '.a\nac\nh.']
MATAS = [('a.a\nba.\n', 'pasto'), ('.b..\na.ba\n.a..', 'pasto'), ('b..a\n.a.a\n', 'pasto'), ('.a.\nab.\n', 'pasto')]
CAMAS = [('rosa', 'blanco', 'lila', 'blanco', 'rosa'), ('lila', 'blanco', 'rosa', 'blanco', 'lila')] * 2
CANTERO = ('margarita', 'tulipán', 'pompón', 'espiga', 'margarita')  # qué flor lleva cada tramo
RADIO = {'margarita': 2.15, 'tulipán': 1.95, 'pompón': 2.7, 'espiga': 1.6, 'botón': 1.3}
TIPOS = {'margarita': ('.b.\naca\n.d.\n.s.', '.b.\nbca\n.a.\n.s.'), 'tulipán': ('b.a\nbad\n.d.\n.h.\n.s.', 'ba\nad\n.h\n.s'), 'pompón': ('.bb.\nbbaa\nbaad\n.dd.\n.ss.', '.ba.\nbaad\naadd\n.ss.'), 'espiga': ('.b\nba\nad\nba\nad\n.h', '.b\nba\nad\n.h\n.h'), 'botón': ('b\nd', 'ab\n.s')}
class _P:
    def __init__(s, x, y): s.x, s.y = x, y
def curva_d(M, x0, y0, x1, y1, r):  # distancia (negativa adentro) a un rectángulo de esquinas redondas
    qx = np.abs(M.x - (x0 + x1) / 2) - (x1 - x0) / 2 + r; qy = np.abs(M.y - (y0 + y1) / 2) - (y1 - y0) / 2 + r; return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
def dist(M):  # a cuánto queda lo empedrado de abajo (negativo adentro)
    x0, y0, x1, y1, r = PLAZA; return np.minimum(np.where(M.y < (y0 + y1) / 2, curva_d(M, x0, y0 - 30, x1, y1, 24), curva_d(M, x0, y0, x1, y1, r)), curva_d(M, CAMINO[0], CAMINO[1], CAMINO[2], CAMINO[3] + 9, 4))
def polar(x, y): X, Y = x - MOS[0], (y - MOS[1]) / K; return np.hypot(X, Y), np.degrees(np.arctan2(Y, X)) % 360
def jardin(x, y): ro, an = polar(x, y); da = np.abs(an % 90 - 45); r0, r1, w = JARDIN; return np.minimum(np.minimum(ro - r0, r1 - ro) * .8, (w - da) * math.pi / 180 * ro * .9)  # cuánto adentro de una jardinera curva
def orilla(d): gy, gx = np.gradient(d); return np.where(np.abs(gy) > np.abs(gx)[:], 0, 1)
def manchas():  # todo lo dibujado a mano, una sola vez
    o = []; rng = np.random.default_rng(5)
    def libre(X, Y, m=5): p = _P(float(X), float(Y)); return 0 <= X < W - 5 and 230 <= Y < H - 5 and dist(p) > m and curva_d(p, *PATIO, 14) > 5 and curva_d(p, *PISTA, 5) > 1
    for _ in range(1500):
        X, Y = int(rng.integers(0, W - 6)), int(rng.integers(226, H - 6)); g, p = MATAS[rng.integers(len(MATAS))]; cl = rng.random() < .62
        if libre(X, Y): o.append((g, X, Y, {'a': (p, 3), 'b': (p, 4)} if cl else {'a': (p, 1), 'b': (p, 1)}))
    for _ in range(80):  # flores en grupos del mismo color
        X, Y = rng.integers(0, W), rng.integers(226, H); c, ce = [('rosa', 'sol'), ('blanco', 'sol'), ('lila', 'sol')][rng.integers(3)]
        for _ in range(rng.integers(4, 9)):
            a, b, f = int(X + rng.normal(0, 9)), int(Y + rng.normal(0, 6)), FLORES[rng.integers(4)]
            if libre(a, b, 7): o.append((f, a, b, flor(c, ce)))
    pu = []; ang = lambda an: min(4, max(0, int((an % 90 - 18) / 10.8)))  # jardineras: cada tramo con su flor y su color, sin cuadrícula
    for _ in range(9000):
        X, Y = MOS[0] + rng.uniform(-150, 150), MOS[1] + rng.uniform(-90, 90); j = float(jardin(X, Y))
        if j < 4.4: continue
        an = float(polar(X, Y)[1]); k = int(an // 90); t = ang(an + rng.normal(0, 1.6)); tipo = CANTERO[(k * 2 + t) % 5] if rng.random() > .16 else 'botón'; d = RADIO[tipo]
        if all((X - a) ** 2 + ((Y - b) * 1.25) ** 2 > (d + e) ** 2 for a, b, e, *_ in pu): pu.append((X, Y, d, tipo, CAMAS[k][t] if tipo != 'botón' else ('blanco', 'sol')[int(rng.integers(2))]))
    for X, Y, d, tipo, co in sorted(pu, key=lambda p: p[1]):
        g = TIPOS[tipo]; g = g[int(azar(X, Y, 3) * len(g))]; w = len(g.split('\n')[0]); o.append((g, int(X - w / 2 + .5), int(Y - g.count('\n')), {'a': (co, 3), 'b': (co, 4), 'd': (co, 2), 'c': ('sol' if co != 'sol' else 'cobre', 3), 'h': ('hoja', 1), 's': ('hoja', 0)}))
    for i in range(8):  # estrellitas en el cielo del mosaico, entre rayo y rayo
        for r, g, e in ((80, 14 - 3 * azar(i, 91), i % 2), (79, -12 - 4 * azar(i, 92), 0), (64, 8 + 2 * azar(i, 93), 0), (66 + 3 * azar(i, 94), -9, i % 2 == 0)): t = math.radians(i * 45 + g); X, Y = MOS[0] + r * math.cos(t), MOS[1] + r * math.sin(t) * K; o.append(('.a.\naba\n.a.', int(X) - 1, int(Y) - 1, {'a': ('lila', 3, 1), 'b': ('marmol', 4, 1)}) if e else ('a', int(X), int(Y), {'a': ('marmol', 3, 1)}))
    for i in range(30):  # flores del muro
        X = i * 25 + 12 * azar(i, 61)
        if not ESCALA[0] - 22 < X < ESCALA[1] + 22: o += [('.a.\naca\n.a.', int(X - 7 + 6 * k), int(MURO[0] - 1 + 7 * azar(i, k, 65)), flor(('rosa', 'lila', 'blanco')[i % 3])) for k in range(3)]
    for i in range(44): o.append(('a..\n.aa\na..', int(PISTA[0] + 40 + azar(i, 83) * (PISTA[2] - PISTA[0] - 136)), int(PISTA[1] + 4 + (i % 4) * 16 + azar(i, 85) * 8), {'a': ('tierra', 2)}))  # patitas
    for a, b, c, g in LUCHE: o.append((g, a + 4, b + 3, {'a': (c, 3)}))
    return o
LUCHE = tuple((a + 26, b - 4, c, g) for a, b, c, g in ((236, 168, 'blanco', '.a\naa\n.a\n.a\naa'), (246, 163, 'blanco', 'aa\n.a\naa\na.\naa'), (246, 173, 'blanco', 'aa\n.a\naa\n.a\naa'), (256, 168, 'blanco', 'a.a\na.a\naaa\n..a\n..a'), (266, 163, 'blanco', 'aa\na.\naa\n.a\naa'), (266, 173, 'blanco', 'a..\na..\naaa\na.a\naaa'), (276, 168, 'blanco', 'aaa\n..a\n.a.\n.a.\n.a.')))
def pueblo(L, x, y, noche):  # lo que se ve detrás de los edificios: cerros, techitos lejanos, copas y un seto
    xa, xb = x.min(), x.max(); cerca = lambda bol: [b for b in bol if xa - 30 < b[0] < xb + 30]; q = y < 148  # el cielo queda transparente: lo pinta la escena según la hora
    L.pon(q & (y > 50 - 16 * ruido(x, 0, 74, 6)), 'lavanda', 0, tono=3); L.pon(q & (y > 60 - 12 * ruido(x, 0, 52, 16)), 'lavanda', 0, tono=2); X = -6
    for i in range(34):  # casitas lejanas, claras por la distancia
        w = 17 + 12 * azar(i, 21); h = 22 + 17 * azar(i, 23); b = 84; a_ = azar(i, 27) > .5  # siluetas: las más lejanas, más claras
        if xa - 8 < X + w and X < xb + 8:
            t_ = 2 if a_ else 1; L.pon(L.caja(X, b - h, X + w, b), 'lavanda', 1, tono=t_); al = w * (.5 if i % 3 else .95); L.pon(L.poli((X - 2, b - h), (X + w / 2, b - h - al), (X + w + 2, b - h)), 'lavanda', 2, tono=np.where(x > X + w / 2, max(t_ - 1, 0), t_)); L.pon(L.caja(X + w * .66, b - h - w * .42, X + w * .66 + 3.4, b - h - 2), 'lavanda', 1, tono=max(t_ - 1, 0))
            for a in range(2):
                for c in range(2):
                    if azar(i, a, c) > .34: u = int(X + w * (.2 + .4 * a)); v = int(b - h + 5 + c * 9); L.pon(L.caja(u, v, u + 3, v + 4), 'luzv' if noche else 'lavanda', 3, tono=2 if noche else 3, luz=noche)
        X += w + 1
    L.pon(q & (y > 86), 'hojaO', 4, tono=0)
    follaje(L, cerca([(-10 + i * 21 + 9 * azar(i, 31), 88 + 9 * azar(i, 33), 15 + 6 * azar(i, 35), azar(i, 37) * 4) for i in range(36)]), 'fronda', 41, 4, 6, -.16)
    follaje(L, cerca([(-8 + i * 17 + 6 * azar(i, 43), 112 + 7 * azar(i, 45), 14 + 4 * azar(i, 47), 10 + azar(i, 49) * 4) for i in range(44)]), 'hojaO', 51, 3.6, 12)
    follaje(L, cerca([(-6 + i * 11 + 3 * azar(i, 53), 132 + 3 * azar(i, 55), 9.5 + 2.4 * azar(i, 57), 24) for i in range(68)]), 'pasto2', 61, 3.1, 18, -.12); L.pon((y > 143) & q, 'pasto', 0, tono=1)
def mosaico(L, x, y, rayos, noche):
    ro, an = polar(x, y); R1 = 110; m = ro < R1; L.pon(m, 'bordillo', .8, dt=.03); L.pon(m & (ro > R1 - 1.6), 'bordillo', .8, tono=1)
    a = m & (ro < R1 - 5) & (ro > R1 - 17); L.pon(a, 'pizarra', .6, tono=1); L.pon(a & (np.abs(an / 15 - np.round(an / 15)) * 15 * math.pi / 180 * ro < .55), 'pizarra', .6, tono=0); X, Y = x - MOS[0], (y - MOS[1]) / K
    for i in range(24):  # las lunas del mes: llena adelante, nueva detrás de la fuente
        t = math.radians(i * 15 + 7.5); u, v = X - (R1 - 11) * math.cos(t), Y - (R1 - 11) * math.sin(t); d = np.hypot(u, v) < 5.1; f = ((i * 15 + 7.5 - 270) % 360) / 360; w = np.sqrt(np.clip(5.1 ** 2 - v * v, 0, 99)) * math.cos(math.tau * f); L.pon(d, 'bordillo', .6, tono=1); L.pon(d & ((u < -w) if f > .5 else (u > w)), 'marmol', .6, tono=3, luz=noche)
    L.pon(m & (np.abs(ro - R1 + 5) < .8) | m & (np.abs(ro - R1 + 17) < .8), 'junta', 0, tono=1); a = m & (ro < R1 - 17.8) & (ro > R1 - 22); L.pon(a, 'oro', .8, tono=np.where((an % 6 < 3), 1, 2)); L.pon(m & (np.abs(ro - R1 + 22.5) < .7), 'junta', 0, tono=0); de = 0 if noche else 1  # de día el oro va gastado; de noche brilla
    a = m & (ro < R1 - 23); tz = np.floor(ro / 4.4); ta = np.floor(an / 360 * np.maximum(8, np.round(math.tau * (tz + .5) * 4.4 / 5.2))); r_ = azar(tz, ta, 8); L.pon(a, 'azul', .4, tono=np.where(r_ > .86, 1, 0))
    for i in range(8):  # los rayos: apagados hasta que vuelve cada vecino; de noche brillan
        c0 = (i * 45 + 202.5) % 360; da = (an - c0 + 180) % 360 - 180; u = np.clip((ro - 55) / (R1 - 23.5 - 55), -1, 1); w = 13.5 * (1 - np.clip(u, 0, 1)) ** .85 * math.pi / 180 * 62; lat = np.sin(np.radians(da)) * ro; q = a & (np.abs(da) < 40) & (np.abs(lat) < w) & (u < 1); on = i < rayos
        L.pon(q, 'oro' if on else 'bordillo', .8, tono=4 - de if on else 1, luz=on and noche); q2 = q & (np.abs(lat) < w - 1.7) & (u < .93); L.pon(q2, 'oro' if on else 'bordillo', .8, tono=np.where(lat < 0, 3, 2) - de if on else np.where(lat < 0, 2, 1), luz=on and noche); L.pon(q2 & (np.hypot(lat, ro - 68) < 3.4), 'morado', .8, tono=1); L.pon(q2 & (np.hypot(lat, ro - 68) < 2.4), VEC[i] if on else 'bordillo', .8, tono=3 if on else 1, luz=on and noche)
        c1 = i * 45; da = (an - c1 + 180) % 360 - 180; lat = np.sin(np.radians(da)) * ro; q = a & (np.abs(da) < 30) & (np.hypot(lat, ro - 74) < 5.2); L.pon(q & ((np.abs(lat) + np.abs(ro - 74) < 5.2) | (np.abs(lat) * np.abs(ro - 74) < 1.3)), 'agua', .8, tono=3 - de, luz=noche)
    L.pon(ro < 57, 'bordillo', .8, tono=1); j = jardin(x, y)  # jardineras: bordillo claro y una cama de hojas (las flores van a mano)
    L.pon((j > -1.6) & (j <= 0) & (y > MOS[1]), 'junta', .2, tono=0); L.pon(j > 0, 'bordillo', 3 + np.clip(np.minimum(j, 3 - j) / 1., 0, 1)); u = an * ro / 57.3; L.pon((j > 0) & (j < 3) & (np.floor(u / 8) != np.floor((u - .8) / 8)), 'bordillo', 2.6, tono=1); L.pon(j > 2.8, 'hoja', 2, tono=0); bo = [(MOS[0] + (R + dr) * math.cos(math.radians(a)), MOS[1] + (R + dr) * math.sin(math.radians(a)) * K, 5.2, 2 + dr * .1) for R in (129.5,) for k in range(4) for i in range(10) for a, dr in ((k * 90 + 20.5 + i * 5.45, -5.5 if i % 2 else 5), (k * 90 + 22 + i * 5.45, 6 if i % 2 else -6))]; bo = [b for b in bo if x.min() - 9 < b[0] < x.max() + 9 and y.min() - 9 < b[1] < y.max() + 9]
    if bo: follaje(L, bo, 'hoja', 91, 2.5, 3, -.1)
def terraza(L, x, y, noche):  # calle de arriba con el umbral de cada edificio, el muro y la escalera de piedra
    calle = (y > CALLE[1]) & (y < CALLE[3]); muro = (y >= MURO[0]) & (y < MURO[1]); sillares(L.en(0, 98), calle, 17, 8.6, 'losaD', 0, 11, junta=1, g=1, var=.13, bisel=.8); fr = calle & (y > CALLE[3] - 9); sillares(L.en(0, CALLE[3] - 9), fr, 13, 9, 'bordillo', 1, 12, junta=1, g=1, var=.1, bisel=.9); L.pon(calle & (y < CALLE[1] + 3.4), 'losaR', 0, tono=1)
    fx, cf = EDIFICIOS['fragua'][0], EDIFICIOS['cafe'][0]; q = L.caja(fx - 62, 148, fx + 62, 169); sillares(L.en(0, 148), q, 12, 7, 'pizarra', 1, 18, junta=0, g=1, var=.14, bisel=1); L.pon(filo(q, 1.6), 'pizarra', 2, tono=3); L.pon(L.r(fx + 39, 159, 8.6, 5.6) < 1, 'hierro', 2, tono=3); q = L.r(fx + 39, 159, 6.8, 4.2) < 1; L.pon(q, 'fuego', 1, tono=np.where(x % 3 < 1.4, 1, 2), luz=noche); L.pon(q & (x % 3 >= 1.8), 'hierro', 2, tono=1, luz=False)
    q = L.caja(cf - 60, 148, cf + 60, 172); aj = (np.floor((x - cf + 60) / 6) + np.floor((y - 148) / 6)) % 2 > 0; L.pon(q, 'losaA', 1, tono=2); L.pon(q & aj, 'losaR', 1, tono=1); L.pon(filo(q, 1.6), 'bordillo', 2, tono=2)
    q = L.caja(324, 157, 368, 169, 2); L.pon(q, 'morado', 1, tono=1); L.pon(filo(q, 1.2) , 'oro', 1, tono=2); L.pon((np.abs(x - 346) + np.abs(y - 163) * 1.6 < 6) & q, 'oro', 1, tono=2)  # felpudo
    for a, b, c, g in LUCHE: L.pon(filo(L.caja(a, b, a + 11, b + 11), 1), 'blanco', 0, tono=2)  # el luche: tiza en la calle
    q = muro & (y > MURO[0] + 4); sillares(L.en(0, MURO[0] + 5), q, 14, 7.4, 'muro', 0, 13, junta=0, g=1.1, var=.2, bisel=1.3); L.pon(muro & (y <= MURO[0] + 4), 'muro', 5, dt=.16); L.pon(muro & (y <= MURO[0] + 4) & (x % 18 < 1), 'muro', 4, tono=2); L.pon(q & (y < MURO[0] + 6.5), 'muro', 0, tono=0); L.pon((y >= MURO[1]) & (y < MURO[1] + 3), dt=-.2)
    for i in range(30):
        X = i * 25 + 12 * azar(i, 61)
        if ESCALA[0] - 22 < X < ESCALA[1] + 22 or not x.min() - 16 < X < x.max() + 16: continue
        l = 5 + 13 * azar(i, 63); follaje(L, [(X, MURO[0] + 2, 7), (X - 6, MURO[0] + 3, 5), (X + 6, MURO[0] + 4, 5), (X + 1, MURO[0] + 3 + l * .5, 4.6), (X + 2, MURO[0] + 2 + l, 3.4)], 'hoja', 70 + i, 2.9, 7)
    e0, e1 = ESCALA; q = (x >= e0) & (x < e1) & (y >= MURO[0] - 4) & (y < MURO[1] + 10); st = np.floor((y - MURO[0] + 4) / 5); v = (y - MURO[0] + 4) - st * 5; L.pon(q, 'losaA', 0, tono=np.where(v < 1, 4, 3))
    L.pon(q & (v >= 3), 'losaR', 0, tono=np.where(v >= 4.2, 0, 1)); L.pon(q & (v < 3) & (np.abs(x - 360 + 5 * np.sin(st * 2.1)) < 23 + 7 * np.sin(st * 1.7)), 'losaA', 0, tono=np.where(v < 1, 4, 4))  # cada peldaño: huella clara, gastada al centro, y la cara en sombra
    if noche: L.pon(q & (v >= 3) & (v < 4) & (np.abs(x - 360) < 44) & ((x - 360 + 8) % 16 < 1), 'oro', 0, tono=4, luz=True)  # de noche se prenden chispas
    for a, b in ((e0 - 10, e0), (e1, e1 + 10)): q = (x >= a) & (x < b) & (y >= MURO[0] - 6) & (y < MURO[1] + 13); L.pon(q, 'muro', 6 + np.clip(np.minimum(np.minimum(x - a, b - x), 2) / 1.2, 0, 1), dt=np.where(y < MURO[1] - 1, .14, -.12)); L.pon(q & (np.abs(y - MURO[1] + 1) < .6), 'muro', 6, tono=1)
def canchas(L, x, y):
    dp = curva_d(L, *PATIO, 14); q = dp < 0; n = ruido(x, y, 26, 71) * .7 + ruido(x, y, 9, 72) * .3; L.pon(q, 'tierra', 0, tono=np.where(n > .7, 4, 3)); L.pon(q & (dp > -4) & (n < .56), 'tierra', 0, tono=2)
    for a, b in MUNECOS: r = L.r(a, b, 1, K); L.pon(q & (r < 25) & ((r + 1.2 * np.sin(np.arctan2(y - b, x - a) * 5)) % 5 < 1.1), 'tierra', 0, tono=2); L.pon(q & (np.abs(r - 27) < 1.1), 'crema', 0, tono=4)  # huella de cada muñeco
    b = (dp >= 0) & (dp < 4.4); gy, gx = np.gradient(dp); lo = np.where(np.abs(gy) > np.abs(gx), x, y); L.pon(b, 'madera', 2 + np.sqrt(np.clip(4.84 - (dp - 2.2) ** 2, 0, 9)) * .9); L.pon(b & (lo % 17 < 1.2), 'madera', 2, tono=0)
    x0, y0, x1, y1 = PISTA; L.pon(L.caja(x0, y0, x1, y1, 5), 'crema', 1, tono=3); q = L.caja(x0 + 2, y0 + 1, x1 - 2, y1 - 1, 4); ca = np.floor((y - y0 - 1) / 16); vy = (y - y0 - 1) - ca * 16; n = ruido(x * .16, y, 3.6, 81)  # cuatro carriles peinados con rastrillo
    L.pon(q, 'tierra', 0, tono=np.where(n > .8, 4, 3)); L.pon(q & (n < .16), 'tierra', 0, tono=2); L.pon(q & (ca % 2 == 1), 'losaA', 0, tono=np.where(n > .8, 3, np.where(n < .16, 1, 2))); L.pon(q & (vy > 15) & (ca < 3) & (x % 9 < 6), 'crema', 0, tono=4)
    q = L.caja(x1 - 88, y0 + 1, x1 - 76, y1 - 1); aj = (np.floor((x - x1 + 88) / 4) + np.floor((y - y0 - 1) / 4)) % 2 > 0; L.pon(q, 'blanco', 0, tono=3); L.pon(q & ~aj, 'noche', 0, tono=2); L.pon(L.caja(x0 + 34, y0 + 1, x0 + 37, y1 - 1), 'crema', 0, tono=4)
def suelo(x0=0, y0=0, x1=W, y1=H, rayos=8, noche=False):
    L = Lienzo(x1 - x0, y1 - y0, -x0, -y0); x, y = L.x, L.y; T = np.ones(x.shape, bool); L.sellos += [t for t in MANCHAS if x0 - 8 < t[1] < x1 + 8 and y0 - 8 < t[2] < y1 + 8]; toca = lambda a, b: y0 < b and y1 > a
    if y1 > 148:  # pasto: manchas de luz y de sombra con borde de hojas
        cx, cy, cid = celdas(x, y, 4.2, 3); n = ruido(cx, cy, 34, 2) * .62 + ruido(cx, cy, 13, 4) * .38 + (cid - .5) * .1; L.pon(T, 'pasto', 0, tono=np.where(n > .68, 3, np.where(n < .25, 1, 2)))
    if y1 > MURO[1]:  # bordillo (las juntas siguen el borde) y explanada en abanicos con orla
        d = dist(L); ab = y >= MURO[1]; gy, gx = np.gradient(d); lo = np.where(np.abs(gy) > np.abs(gx), x, y); b = (d < 4.5) & (d >= 0) & ab; L.pon(b, 'bordillo', 1.6 + np.clip(np.minimum(d, 4.5 - d) / 1.2, 0, 1) * 1.1, dt=(azar(np.floor(lo / 11), 3) - .5) * .12); L.pon(b & (lo % 11 < .9), 'bordillo', 1.5, tono=1); q = (d < 0) & ab
        if q.any(): abanicos(L, q, 26, 6.5, 7.8, ('losaD', 'losaA', 'losaR', .07), 4); L.pon(q, dt=.1 - .27 * np.clip((np.hypot((x - MOS[0]) / 318, (y - MOS[1] - 6) / 152) - .42) / .58, 0, 1)); f = q & (d > -9); L.pon(f, 'losaR', 0); sillares(L.en(0, .5), f & (d > -8.2), 11, 8, 'losaR', 0, 6, junta=1, g=1, var=.1, bisel=.8); L.pon(f & (d <= -8.2), 'losaR', 0, tono=0)
    if toca(MOS[1] - 90, MOS[1] + 90): mosaico(L, x, y, rayos, noche)
    if toca(140, MURO[1] + 14): terraza(L, x, y, noche)
    if toca(PATIO[1] - 6, H): canchas(L, x, y)
    if toca(0, 148): pueblo(L, x, y, noche)
    return L
MANCHAS = []
def cuadrito(a):
    x0, y0, r, n = a; m = 8; X0, Y0, x1, y1 = max(0, x0 - m), max(0, y0 - m), min(W, x0 + 80), min(H, y0 + 74); L = suelo(X0, Y0, min(W, x1 + m), min(H, y1 + m), r, n); o = L.sale(k=.15, sombra=3, contorno=False); c = (slice(y0 - Y0, y1 - Y0), slice(x0 - X0, x1 - X0)); return y0, x0, o[c], L.luz[c]
def todo(rayos=8, noche=False, zona=None):  # zona: solo los cuadritos que tocan ese rectángulo
    from multiprocessing import Pool
    global MANCHAS
    MANCHAS = MANCHAS or manchas(); a = np.zeros((H, W, 4), np.uint8); b = a.copy(); z = zona or (0, 0, W, H); T = [(x0, y0, rayos, noche) for y0 in range(0, H, 74) for x0 in range(0, W, 80) if x0 < z[2] and x0 + 80 > z[0] and y0 < z[3] and y0 + 74 > z[1]]
    with Pool(4) as p:
        for y0, x0, o, l in p.imap_unordered(cuadrito, T, 1): a[y0:y0 + o.shape[0], x0:x0 + o.shape[1]] = o; b[y0:y0 + o.shape[0], x0:x0 + o.shape[1]] = l
    return a, b
def capas(dia, noche, dia0, noche0):  # suelo con los rayos apagados, y cada rayo por separado: se prende con su vecino
    y, x = np.mgrid[0:H, 0:W] + .5; ro, an = polar(x, y); z = (ro < 108) & (ro > 40); S = []; suelto = dia.copy(); luz = noche.copy(); suelto[z] = dia0[z]; luz[z] = noche0[z]
    for i in range(8):
        da = (an - (i * 45 + 202.5) + 180) % 360 - 180; q = z & (np.abs(da) < 22.5) & ((dia != dia0).any(-1) | (noche != noche0).any(-1)); ys, xs = np.nonzero(q); c = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); S.append((int(xs.min()), int(ys.min()), np.where(q[..., None], dia, 0)[c], np.where(q[..., None], noche, 0)[c]))
    w = max(d.shape[1] for _, _, d, _ in S); h = max(d.shape[0] for _, _, d, _ in S); o = np.zeros((h * 2, w * 8, 4), np.uint8)
    for i, (_, _, d, l) in enumerate(S): o[:d.shape[0], i * w:i * w + d.shape[1]] = d; o[h:h + l.shape[0], i * w:i * w + l.shape[1]] = l
    return suelto, luz, o, {'w': w, 'h': h, 'en': [[X, Y] for X, Y, _, _ in S]}
if __name__ == '__main__':  # python3 suelo.py <carpeta>: suelo de día, lo que brilla de noche y los ocho rayos
    import json; f = sys.argv[1]; Z = (MOS[0] - 112, MOS[1] - 68, MOS[0] + 112, MOS[1] + 68); d, n = todo()[0], todo(noche=True)[1]; s, l, r, j = capas(d, n, todo(0, False, Z)[0], todo(0, True, Z)[1])
    guarda(s, f + '/suelo.png'); guarda(l, f + '/suelo-luz.png'); guarda(r, f + '/rayos.png'); json.dump(j, open(f + '/rayos.json', 'w'), separators=(',', ':'))
