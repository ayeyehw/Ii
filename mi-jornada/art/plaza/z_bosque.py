# El Bosque nuevo: el árbol dormido (entrada al calabozo), la espada en la isla, el salto de agua, las madrigueras y el claro para acechar.
import sys, math, numpy as np
from lienzo import *
from piezas import *
# El ánimo: bosque de medianoche, azul verdoso y tinta. Solo la copa del árbol dormido es magenta; el celeste es la magia y el dorado, las casas con alguien adentro.
tinta(musgo='0e1c3c 16344f 215560 3a7f7c 7cb6a0', pasto='122c48 1b4e5e 2c7270 4f9a86 9cd0ac', hoja='101e40 183a56 26606a 41877e 82b89c', hojaO='0c1434 14264a 1e4260 346878 629a9c', hojaR='2c0f46 541c6c 88368f be5cac ec9ed2', azul='171848 26307c 3e58aa 6a8cd4 a8c6f0',
      lejos1='46549a 6272b6 8494d0 b0bce6 dae0f8', lejos2='26346a 384e86 5070a6 7496be a6c0da', lejos3='141c48 1e2f60 2c4a7a 426c92 6e96aa', hojarasca='241a42 3c2e56 564666 7a6480 a88ea6', corteza='1a1030 2e1e44 4a3456 6e5272 a08aa0', pizarra='161236 262450 40426e 62688e 98a4c0')
W, H = 720, 520
ARBOL, ISLA, LAGO, POZA, CLARO, RUEDA = (372, 216), (572, 372), (560, 392), (146, 192), (138, 420), (372, 262)
MAIN = suave([(44, 226), (52, 252), (96, 262), (172, 264), (250, 268), (372, 268), (480, 266), (584, 258), (654, 254), (668, 226)])
SUR = suave([(60, 262), (58, 318), (92, 372), (150, 420), (240, 440), (322, 438), (420, 470), (560, 484), (662, 452), (690, 372), (672, 300), (640, 258)])
MEDIO = suave([(372, 280), (344, 318), (330, 362), (322, 400), (322, 438)])
RIO = suave([(146, 190), (160, 226), (172, 264), (180, 310), (220, 346), (296, 362), (380, 364), (450, 380), (520, 392)])
PASOS = [(474, 420, 9), (491, 410, 8), (508, 402, 9), (526, 394, 8), (543, 386, 8)]
def camino_(x, y): return np.minimum.reduce([lejos(x, y, MAIN, 1.35)[0] - 21, lejos(x, y, SUR, 1.35)[0] - 13, lejos(x, y, MEDIO, 1.2)[0] - 12, (np.hypot(x - RUEDA[0], (y - RUEDA[1]) / .42) - 100)]) + onda(x, y, 15, 4.5, 7)
def isla_(x, y): return (1 - np.hypot((x - ISLA[0]) / 35, (y - ISLA[1]) / 17)) * 17 + onda(x, y, 9, 1.6, 21)
def agua_(x, y):
    d, s = lejos(x, y, RIO, 1.15); r = 13.5 + 3 * np.sin(s * .045) - d; l = (1 - np.hypot((x - LAGO[0]) / 116, (y - LAGO[1]) / 60)) * 60; p = (1 - np.hypot((x - POZA[0]) / 44, (y - POZA[1]) / 19)) * 19; return np.minimum(np.maximum(np.maximum(r, l), p) + onda(x, y, 14, 3, 31), -isla_(x, y))
def claro_(x, y): return (1 - np.hypot((x - CLARO[0]) / 112, (y - CLARO[1]) / 56)) * 56 + onda(x, y, 17, 9, 41)
camino, isla, agua, claro = (Campo(f, W, H) for f in (camino_, isla_, agua_, claro_))
SOLES = [(572, 366, 64, 34), (138, 414, 92, 40), (372, 262, 96, 34), (440, 330, 46, 20), (250, 312, 40, 18), (640, 330, 30, 30), (70, 300, 34, 22), (330, 470, 60, 18)]
def sol(x, y): return np.maximum.reduce([np.clip(1.25 - np.hypot((x - a) / rx, (y - b) / ry), 0, 1) for a, b, rx, ry in SOLES])
LUZ = [(280, 210, 470, 320), (0, 60, 720, 160)]; AGUA = 1; MANCHAS = None
def pinar(L, lista, mat, t0, alt):  # pinos lejanos: siluetas planas con un lado claro
    x, y = L.x, L.y
    for X, top, k, b in lista:
        if not x.min() - 30 < X < x.max() + 30: continue
        v = (y - top) / 7.5; f = v - np.floor(v); a = (np.floor(v) * .75 + .5 + f * 1.25) * 7.5 * k; q = (np.abs(x - X) < a) & (y > top) & (y < b); L.pon(q, mat, alt, tono=np.where(x - X < -a * .12, t0 + 1, t0)); L.pon(q & (f > .84) & (x > X - a * .4), mat, alt, tono=max(t0 - 1, 0))
MATORRAL = sorted([(228, 136, 16), (262, 148, 13), (300, 138, 19), (342, 146, 14), (392, 140, 17), (430, 149, 12), (462, 136, 20), (502, 148, 14), (538, 140, 17), (572, 150, 12), (604, 137, 20), (642, 148, 15), (680, 138, 18), (716, 148, 15), (240, 154, 9), (320, 156, 9), (412, 156, 8), (484, 157, 9), (552, 157, 8), (622, 157, 9), (664, 157, 8), (700, 158, 9)], key=lambda t: t[1])
def fondo_(L, x, y, noche):
    xa, xb = x.min(), x.max(); cerca = lambda bol: [b for b in bol if xa - 34 < b[0] < xb + 34]; q = y < 156
    pinar(L, [(-8 + i * 23 + 9 * azar(i, 3), 27 + 17 * azar(i, 5), .30 + .1 * azar(i, 7), 156) for i in range(33)], 'lejos1', 2, 0); L.pon(q & (y > 74 - 8 * ruido(x, 0, 40, 5)), 'lejos1', 0, tono=1)
    pinar(L, [(4 + i * 31 + 13 * azar(i, 13), 45 + 18 * azar(i, 15), .34 + .1 * azar(i, 17), 156) for i in range(25)], 'lejos2', 2, 1); L.pon(q & (y > 98 - 9 * ruido(x, 0, 30, 6)), 'lejos2', 1, tono=1)
    hojas(L, cerca([(-6 + i * 25 + 9 * azar(i, 23), 98 + 9 * azar(i, 25), 15 + 6 * azar(i, 27), azar(i, 29) * 4) for i in range(31)]), 'lejos3', 21, 3.8, 4, -.05); L.pon(q & (y > 112), 'lejos3', 3, tono=0)
    for i, (X, w) in enumerate(((10, 15), (66, 11), (222, 10), (262, 14), (498, 12), (534, 9), (610, 14), (646, 10), (708, 17))):  # troncos del borde
        if not xa - 24 < X < xb + 24: continue
        a = w / 2 * (1 + 1.3 * np.clip((y - 122) / 22, 0, 1) ** 2 + .22 * np.sin(y * .09 + i)); c = X + 2.6 * math.sin(i * 2.1) * np.sin(y * .03 + i); p = (np.abs(x - c) < a) & (y < 148); L.pon(p, 'corteza', 8 + np.sqrt(np.clip(a * a - (x - c) ** 2, 0, 999)) * .7, dt=-.06); u = x - c
        L.pon(p & (np.abs((u + np.sin(y * .13 + i) * 1.8) % 4.6 - 2.3) < .55) & (azar(np.floor(y / 11), np.floor(u / 4.6), i) > .36), dt=-.18); cx, cy, cid = celdas(x, y, 3.2, 60 + i); L.pon(p & (cx - c < -a * .1 + 3 * np.sin(cy * .11 + i * 2)) & (cy > 60 + 50 * azar(i, 71)) & (cid > .22), 'musgo', None, tono=np.where(cid > .72, 3, 2))
    for i, (X, Y, R) in enumerate(MATORRAL):
        if xa - R * 1.6 < X < xb + R * 1.6: hojas(L, [(X, Y - R * .3, R * .8, 4), (X - R * .72, Y + R * .1, R * .56, 1), (X + R * .74, Y + R * .06, R * .6, 1), (X - R * .3, Y - R * .62, R * .5, 5), (X + R * .34, Y - R * .56, R * .48, 4)], 'musgo', 51 + i, 3.5, 12 + (Y - 130) * .8, -.2 + .08 * (Y > 146), corte=(.2, .46, .76, 1.05)); L.pon((np.abs(x - X) < R * 1.35) & (y > Y + R * .5) & (y < Y + R * .5 + 3.4) & (L.v), dt=-.2)
    hojas(L, cerca([(-10 + i * 19 + 8 * azar(i, 83), -4 + 9 * azar(i, 85), 15 + 8 * azar(i, 87), azar(i, 89) * 8) for i in range(41)]), 'hojaO', 81, 3.9, 30, -.1)
    for i in range(26):  # lianas
        X = 8 + i * 28 + 13 * azar(i, 91); l = 20 + 22 * azar(i, 93); y0 = 6 + 6 * azar(i, 95)
        if xa - 6 < X < xb + 6: s = X + np.sin(y * .16 + i) * 1.3; p = (np.abs(x - s) < .6) & (y > y0) & (y < y0 + l); L.pon(p, 'hojaO', 40, tono=1); h = (y > y0) & (y < y0 + l) & (np.abs((y + i * 1.7) % 5 - 2.5) < 1.1) & (np.abs(x - s - np.where(np.floor((y + i * 1.7) / 5) % 2 > 0, 1.6, -1.6)) < 1.7); L.pon(h, 'hojaO', 41, tono=np.where(x < s, 4, 3))
def risco_(x, y): s = (y - 100) / 80; return np.minimum(np.minimum(x + 8, 214 + 10 * np.sin(y * .09) + 9 * s - x), np.minimum(y - (92 + 5 * np.sin(x * .05 + 1) + 7 * ruido(x, 0, 13, 7) + 30 * np.clip((x - 170) / 44, 0, 1) ** 1.4), 178 + 3 * np.sin(x * .14) - 20 * np.clip((66 - x) / 60, 0, 1) - y))
PENAS = [(8, 118, 26, 30, 0), (46, 112, 27, 26, 4), (84, 116, 24, 33, 1), (116, 108, 20, 26, 5), (190, 126, 24, 27, 3), (172, 112, 17, 24, 1), (20, 146, 22, 22, 7), (62, 150, 26, 27, 9), (100, 152, 23, 28, 8), (128, 140, 14, 32, 2), (166, 146, 15, 32, 3), (196, 156, 21, 24, 9), (146, 118, 22, 40, -9), (222, 158, 15, 18, 6), (4, 164, 18, 16, 8)]
def roquerio(L, x, y, noche):  # el risco del salto de agua: peñascos grandes de planos inclinados, con musgo en lo alto
    d = risco_(x, y); q = d > 0; z = np.full(x.shape, -99.); top = z.copy()
    for i, (a, b, rx, ry, h) in enumerate(PENAS):
        t = (azar(i, 3) - .5) * .5; u, v = (x - a) / rx + t * (y - b) / ry, (y - b) / ry - t * .5 * (x - a) / rx; p = np.maximum(np.maximum(np.abs(u), np.abs(v) * np.where(v < 0, 1., .92)), (np.abs(u) + np.abs(v)) * .74); k = h + 15 - np.maximum(p, .34 + .12 * azar(i, 5)) * 17; m = k > z; z = np.where(m, k, z); top = np.where(m, v, top)
    L.pon(q, 'pizarra', 12 + z, dt=.03 - .16 * np.clip((y - 158) / 20, 0, 1)); g = np.abs(np.sin(x * .21 + 2.6 * np.sin(y * .06) + z * .22)) < .06; L.pon(q & g & (azar(np.floor(y / 13), np.floor(x / 15), 8) > .55), 'pizarra', dt=-.17)
    cx, cy, cid = celdas(x, y, 3.4, 9); zc = np.full(x.shape, -99.); tc = zc.copy()
    for i, (a, b, rx, ry, h) in enumerate(PENAS): t = (azar(i, 3) - .5) * .5; u, v = (cx - a) / rx + t * (cy - b) / ry, (cy - b) / ry - t * .5 * (cx - a) / rx; p = np.maximum(np.maximum(np.abs(u), np.abs(v)), (np.abs(u) + np.abs(v)) * .74); k = h + 15 - p * 17; m = k > zc; zc = np.where(m, k, zc); tc = np.where(m, v, tc)
    m = q & (tc < -.62 + .2 * np.sin(cx * .3)) & (cy < 160); L.pon(m, 'musgo', 24 + z * .2, tono=np.where(cid > .74, 4, np.where(cid > .2, 3, 2))); L.pon(q & ~m & np.roll(m, int(2.4 * Z), 0), dt=-.2)
    for i in range(13):  # hiedra que cae del borde
        X = 6 + i * 17 + 7 * azar(i, 31); l = 14 + 34 * azar(i, 33); y0 = 100
        if 120 < X < 174: continue
        hx, hy, hid = celdas(x, y, 3.1, 70 + i); p = q & (np.abs(hx - X - np.sin(hy * .2 + i) * 1.8) < 3. * np.clip(1.3 - (hy - y0) / l, 0, 1) * (.5 + .7 * azar(np.floor(hy / 5), i))) & (hy > y0) & (hy < y0 + l); L.pon(p, 'musgo', 33, tono=np.where(hid > .7, 4, np.where(hx < X, 3, 2)))
    for i in range(11):  # arbustos y piedras al pie, para que no quede cortado
        X = 2 + i * 21 + 9 * azar(i, 35); b_ = 176 - 20 * max(0, min(1, (66 - X) / 60)); R = 6 + 4 * azar(i, 37)
        if not 100 < X < 192 and x.min() - 18 < X < x.max() + 18: hojas(L, [(X, b_ - R * .2, R), (X - R, b_ + 1, R * .66), (X + R * .9, b_ + 1, R * .7)], 'musgo', 130 + i, 3.3, 34, -.12)
def rueda(L, x, y, noche):  # el sello del calabozo: piedras viejas en ruedas, con runas que de noche brillan
    X, Y = x - RUEDA[0], (y - RUEDA[1]) / .42; ro = np.hypot(X, Y); an = np.degrees(np.arctan2(Y, X)) % 360; ok = ro < 88 + 5 * (ruido(an / 9, 0, 1, 3) - .5)
    for r0, r1, n, mat, t in ((66, 88, 30, 'bordillo', .02), (50, 64, 16, 'pizarra', .08), (24, 48, 14, 'losaR', .03), (0, 22, 5, 'bordillo', .06)):
        g = an / 360 * n + (r0 * .013); c = np.floor(g); u = g - c; q = ok & (ro >= r0) & (ro < r1); an_ = 360 / n * math.pi / 180 * ro; b = np.minimum(np.minimum(u, 1 - u) * an_, np.minimum(ro - r0, r1 - ro)); f = azar(c, r0, 7); q2 = q & (f > (.13 if r0 > 60 else .0)); L.pon(q, 'musgo', 0, tono=2); L.pon(q2 & (b > .9), mat, .4 + np.clip(b / 2.2, 0, 1) * 1.3, dt=t + (f - .5) * .2); L.pon(q2 & (b <= .9) & (b > .1), mat, .2, tono=0)
        if r0 == 50:
            v = (u - .5) * an_; w = ro - 57; k = c % 5; runa = np.where(k == 0, (np.abs(v) < .9) | (np.abs(np.abs(v) + w * .7) < 1), np.where(k == 1, np.abs(np.hypot(v, w) - 3.4) < .9, np.where(k == 2, (np.abs(v - 2) < .8) | (np.abs(v + 2) < .8) | (np.abs(w - v * .6) < .9), np.where(k == 3, (np.abs(w) < .8) | (np.abs(v) < .8), np.abs(np.abs(v) - 3 + np.abs(w) * .6) < 1)))) & (np.abs(v) < 5) & (np.abs(w) < 4.6)
            L.pon(q & runa, 'magia', 1.4, tono=3 if noche else 2, luz=noche)
        if r0 == 0: d = np.minimum(np.abs(np.hypot(X, Y) - 13), 9); s = (np.hypot(X, Y) < 7.4) | (np.abs(np.hypot(X, Y) - 13) < 1.3); L.pon(q & s, 'magia', 1.4, tono=np.where(np.hypot(X, Y) < 4, 4, 3) if noche else 2, luz=noche)
def sombra_(x, y):  # penumbra: bajo los árboles del borde, al pie del árbol grande y en los costados
    b = np.minimum(np.minimum(x + 6, W + 6 - x) * .9, np.minimum((H + 4 - y) * 1.1, (y - 158) * 1.5)); g = 1 - np.hypot((x - ARBOL[0]) / 168, (y - 214) / 40); return np.maximum(np.clip(1 - b / 46, 0, 1), np.clip(g * 1.7, 0, 1))
MOTAS = [(a + rx * r * math.cos(t), b + ry * r * math.sin(t), (5.2 + 5 * azar(k, i, 3)) * (rx / 60) ** .4, (2.5 + 2.2 * azar(k, i, 5)) * (rx / 60) ** .4) for k, (a, b, rx, ry) in enumerate(SOLES) for i in range(int(5 + rx / 9)) for r, t in ((.94 * math.sqrt((i + .5) / int(5 + rx / 9)), i * 2.4 + k),)]  # el sol pasa entre las hojas: monedas de luz ladeadas
def motas(x, y): v = np.zeros(x.shape); [np.maximum(v, 1 - np.hypot((x - a + (y - b) * .7) / rx, (y - b) / ry), out=v) for a, b, rx, ry in MOTAS if x.min() - 16 < a < x.max() + 16 and y.min() - 12 < b < y.max() + 12]; return v
def puentes(L, x, y):  # tablas sobre el camino grande y cuatro troncos amarrados sobre el del medio
    if x.max() > 140 and x.min() < 206 and y.min() < 292:
        u = (x - 174) / 27; ar = -4 * (1 - u * u); q = (np.abs(u) < 1) & (y > 250 + ar) & (y < 280 + ar); L.pon((np.abs(u) < 1) & (y >= 280 + ar) & (y < 286 + ar * .4), 'nogal', 1, tono=0); tablas(L, q, 5.6, 'miel', 5, 5, 'x', .14); L.pon(q & (y > 277.6 + ar), 'madera', 4, tono=1); L.pon(q & (y < 251.6 + ar), 'miel', 4, tono=1)
        for i in range(9): X = 150 + i * 5.6 + 2.8; [L.pon(L.r(X, Y - 4 * (1 - ((X - 174) / 27) ** 2), .62) < 1, 'nogal', 6, tono=1) for Y in (254, 275)]
    if x.max() > 306 and x.min() < 356 and y.max() > 334:
        for i, (X, a, b) in enumerate(((320, 343, 385), (327, 340, 388), (334, 342, 386), (341, 341, 387))):
            q = (np.abs(x - X) < 3.7) & (y > a) & (y < b); L.pon(L.r(X, b + 1.6, 3.9, 3) < 1, 'nogal', 1, tono=0); L.pon(q, 'corteza', 3 + np.sqrt(np.clip(13.7 - (x - X) ** 2, 0, 99)) * .8, dt=.12); L.pon(q & (np.abs((x - X + np.sin(y * .3 + i)) % 3 - 1.5) < .35) & (azar(np.floor(y / 7), X) > .4), dt=-.15); d = L.r(X, b, 3.7, 2.5); L.pon(d < 1, 'miel', 6, tono=np.where((d > .4) & (d < .66), 2, 3))
        for Y in (350, 379): q = L.caja(315.6, Y - 1.4, 345.4, Y + 1.4); L.pon(q, 'paja', 8, tono=np.where((x + y * 1.5) % 3.4 < 1.2, 2, 3))
        cx, cy, cid = celdas(x, y, 3.2, 90); L.pon(L.caja(316, 341, 345, 388) & (np.hypot((cx - 319) / 7, (cy - 366) / 9) < 1), 'musgo', 9, tono=np.where(cid > .6, 4, 3)); L.pon(L.caja(316, 341, 345, 388) & (np.hypot((cx - 343) / 5, (cy - 344) / 7) < 1), 'musgo', 9, tono=np.where(cid > .6, 4, 3))
def suelo(L, x, y, noche):
    ya, yb = y.min(), y.max(); T = np.ones(x.shape, bool)
    if yb > 146:
        cx, cy, cid = celdas(x, y, 4.3, 3); n = ruido(cx, cy, 44, 2) * .7 + ruido(cx, cy, 17, 4) * .3; so_ = sombra_(cx, cy) + (cid - .5) * .16 + (n - .5) * .5; c = claro(cx, cy) + (cid - .5) * 9; mo = motas(x, y)
        L.pon(T, 'musgo', 0, tono=np.where(so_ > .74, 1, np.where(so_ > .3, 2, np.where(n > .56 + (cid - .5) * .1, 3, 2)))); L.pon((so_ > .3) & (so_ < .74) & (n < .44), 'musgo', 0, tono=1); L.pon(c > 0, 'pasto', 0, tono=np.where(c > 24, 3, 2)); L.pon((c > 24) & (cid > .8), tono=2); L.pon(mo > 0, 'pasto', 0, tono=np.where(mo > .42, 4, 3))
        p = camino(cx, cy) < 0; k = int(2.4 * Z); L.pon(p, 'hojarasca', -.2, tono=np.where(so_ > .62, 2, 3)); L.pon(p & (mo > 0), tono=4); d = camino(x, y); losas(L, p & (d < -3.4), x, y, 13, [('bordillo', .72), ('losaR', .28)], 5, 2.1, .2, .26, 1.5, dt=.0)
        so = p & ~np.roll(p, k, 0); so[:k] = False; L.pon(so, 'hojarasca', -.2, tono=1); bo = ~p & np.roll(p, -int(1.4 * Z), 0) & (cid > .4); L.pon(bo, 'musgo', .6, tono=3)
        pintaAgua(L, agua, 'rio', 'hojarasca', 1, (4, 13, 25), 6, seed=3); g = isla(x, y) > 0
        if g.any(): i_ = isla(cx, cy); L.pon(g, 'pasto', 0, tono=3); L.pon(g & (motas(x, y) > -.4) & (np.hypot((x - 572) / 22, (y - 366) / 9) < 1), 'pasto', 0, tono=4); L.pon(g & (i_ < 3.4) & (cid > .2), 'pasto', 0, tono=2)
        for a, b, r in PASOS:
            q = L.r(a, b + 2.6, r * 1.02, r * .62) < 1; L.pon(L.r(a, b + 3.4, r * 1.25, r * .8) < 1, tono=3); L.pon(q, 'bordillo', -2, tono=1); t = L.r(a, b, r, r * .58); L.pon(t < 1, 'bordillo', 1, tono=np.where(x - a + (y - b) * 1.4 < -r * .3, 4, 3)); L.pon((t < 1) & (celdas(x, y, 3, 77)[2] > .74), 'musgo', 1, tono=3)
    if yb > 236 and ya < 396: puentes(L, x, y)
    if ya < 320 and yb > 208: rueda(L, x, y, noche)
    if ya < 158: fondo_(L, x, y, noche)
    if ya < 192 and x.min() < 232: roquerio(L, x, y, noche)
def _flor(c, centro='sol', t=3): return {'a': (c, t), 'b': (c, 4), 'c': (centro, 3), 'd': (c, 2), 'h': ('musgo', 1), 'H': ('musgo', 4)}
DEDALERA = '.b.\n.ab\nab.\n.ab\nad.\n.ad\n.h.\n.h.'; CAMPANA = '.aa.\nabba\naaaa\na..a\n.hh.\n..h.'; HOJAS = ['ab\n.b', 'a.\nba', 'aab\n.b.']; MATAS = [('a.a\nba.', 3, 4), ('.b..\na.ba\n.a..', 3, 4), ('b..a\n.a.a', 1, 1), ('.a.\nab.', 3, 4), ('a..b.a\n.aba.', 3, 4)]
HELE = ['a..b..a\n.a.b.a.\na.aba.a\n.aaba..\n..aba..', '..b..\na.b.a\n.aba.\na.b.a\n.aba.\n..a..']
def manchas():
    o = []; rng = np.random.default_rng(8); seco = lambda X, Y, m=3, a=4: camino(np.array(float(X)), np.array(float(Y))) > m and (agua(np.array(float(X)), np.array(float(Y))) < -a) and (agua(np.array(float(X)), np.array(float(Y - 8))) < -a) and 4 < X < W - 10 and 158 < Y < H - 6 and np.hypot(X - RUEDA[0], (Y - RUEDA[1]) / .42) > 96
    for _ in range(900):
        X, Y = int(rng.integers(0, W - 8)), int(rng.integers(156, H - 6)); g, a, b = MATAS[rng.integers(len(MATAS))]
        if seco(X, Y): m = 'pasto' if float(claro(np.array(float(X)), np.array(float(Y)))) > 0 or float(sol(np.array(float(X)), np.array(float(Y)))) > .7 else 'musgo'; o.append((g, X, Y, {'a': (m, a), 'b': (m, b)}))
    for _ in range(120):
        X, Y = int(rng.integers(0, W - 8)), int(rng.integers(160, H - 8))
        if seco(X, Y, 5, 5): o.append((HELE[rng.integers(2)], X, Y, {'a': ('musgo', 3), 'b': ('musgo', 4)}))
    for k in range(64):  # flores en manchones de un solo color
        X, Y = rng.integers(0, W), rng.integers(170, H); c, ce, tipo = [('lila', 'blanco', DEDALERA), ('azul', 'celeste', CAMPANA), ('blanco', 'sol', '.a.\naca\n.a.'), ('celeste', 'blanco', '.a.\naca\n.a.')][k % 4]
        for _ in range(rng.integers(4, 9)):
            a, b = int(X + rng.normal(0, 11)), int(Y + rng.normal(0, 6))
            if seco(a, b + 4, 7, 6): o.append((tipo, a, b, _flor(c, ce)))
    for _ in range(170):  # hojas caídas, más cerca del árbol
        X, Y = int(rng.normal(ARBOL[0], 170)), int(rng.normal(300, 70))
        if 4 < X < W - 6 and 170 < Y < H - 6 and float(agua(np.array(float(X)), np.array(float(Y)))) < -6: m = ('hojaR', 'hojaR', 'lila')[rng.integers(3)]; o.append((HOJAS[rng.integers(3)], X, Y, {'a': (m, 3), 'b': (m, 2)}))
    for _ in range(300):  # la alfombra de hojas magenta alrededor de las raíces
        X, Y = int(rng.normal(ARBOL[0], 104)), int(rng.normal(268, 38))
        if 218 < Y < 352 and float(agua(np.array(float(X)), np.array(float(Y)))) < -6: t = rng.integers(2, 4); o.append((('ab\nba', 'aa.\n.bb', '.a\nab\nb.', 'aab')[rng.integers(4)], X, Y, {'a': ('hojaR', int(t)), 'b': ('hojaR', int(t) - 1)}))
    return sorted(o, key=lambda t: t[2])
def lobulo(L, cx, cy, R, mat, seed, alt, dt=0., hoja=3.7, chato=.86):  # una masa de hojas grande hecha de bolas: se lee como un solo volumen
    hojas(L, [(cx, cy, R * .72, 5)] + [(cx + R * .6 * math.cos(a), cy + R * .6 * chato * math.sin(a), R * (.40 + .09 * azar(seed, k)), 3 * math.sin(a) + 1) for k in range(8) for a in (k * math.tau / 8 + .3 * azar(seed, k, 2),)], mat, seed, hoja, alt, dt, corte=(.17, .42, .74, 1.10))
def raiz(L, P, g0, g1, alt, mat='albura', musgo=.0, seed=1):  # raíz que se afina y se mete en el suelo
    C = suave(P, 7); xs, ys = zip(*C); L = Ventana(L, min(xs) - g0 - 2, min(ys) - g0 - 2, max(xs) + g0 + 2, max(ys) + g0 + 2); d, s = lejos(L.x, L.y, C); g = g0 + (g1 - g0) * np.clip(s / s.max(), 0, 1); q = d < g; h = np.sqrt(np.clip(g * g - d * d, 0, 999)); L.pon(q, mat, alt + h * .9 - 6 * s / s.max(), dt=-.02); L.pon(q & (np.abs((d / g * 2.6 + .4 * np.sin(s * .2)) % 1 - .5) < .09) & (azar(np.floor(s / 8), seed) > .35), dt=-.16)
    if musgo: cx, cy, cid = celdas(L.x, L.y, 3, seed + 60); dc, _ = lejos(cx, cy + g * .42, C); m = q & (dc < g * musgo) & (cid > .05); L.pon(m, 'musgo', None, dt=.09); L.pon(m & (cid > .78), dt=.17)
    return q
def farolpapel(L, X, y0, l, mat, noche, alt=60, r=5.):  # farolito de papel colgado
    x, y = L.x, L.y; L.hilo([(X, y0 - 6), (X, y0 + l)]); cy = y0 + l + r * 1.1; d = L.r(X, cy, r, r * 1.12); L.pon(d < 1, mat, alt + 2 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 3, tono=(np.where(L.r(X, cy + .6, r * .62, r * .72) < 1, 4, 3) if noche else np.where((x - X) + (y - cy) * .8 < -r * .25, 4, np.where((x - X) + (y - cy) * .8 < r * .7, 3, 2))), luz=noche); L.pon((d < 1) & (np.abs((y - cy) % 3.2 - 1.6) < .42), mat, None, tono=2 if not noche else 3); L.pon(L.caja(X - r * .5, cy - r * 1.3, X + r * .5, cy - r * .95) | L.caja(X - r * .45, cy + r * .95, X + r * .45, cy + r * 1.25), 'nogal', alt + 6, tono=2); L.pon(L.caja(X - .5, cy + r * 1.2, X + .5, cy + r * 1.9), 'oro', alt + 4, tono=2)
def arbolon(noche=False):  # el árbol dormido: la boca es la entrada al calabozo
    L = Lienzo(348, 246, 174, 228); x, y = L.x, L.y
    for s in (-1, 1): raiz(L, [(s * 24, -88), (s * 60, -112), (s * 104, -124), (s * 142, -128)], 13, 5, 3, 'albura')
    for i, (a, b, R) in enumerate(((-128, -146, 28), (-88, -172, 30), (-34, -184, 30), (32, -184, 30), (90, -172, 30), (130, -146, 28), (-60, -140, 30), (0, -146, 32), (62, -140, 30))): lobulo(L, a, b, R, 'lila', 100 + i, 2, -.2)
    a = np.interp(-y, [-4, 0, 6, 16, 34, 60, 86, 104, 122], [76, 72, 64, 57, 51, 48, 50, 58, 74]) + 1.3 * np.sin(y * .11); u = x / a; q = (np.abs(u) < 1) & (y > -122) & (y < 3 + 1.6 * np.cos(x * .32)); L.pon(q, 'albura', 16 + np.sqrt(np.clip(1 - u * u, 0, 1)) * 15, dt=.0)
    k = u * 8.2 + .5 * np.sin(y * .065 + u * 4) + 40; r = k - np.floor(k); c = np.floor(k); ta = azar(np.floor((y + 60 * azar(c, 4)) / 15), c, 6); L.pon(q & (r < .13) & (ta > .2), 'albura', None, tono=1); L.pon(q & (r > .13) & (r < .30) & (ta > .30), dt=np.where(u < .3, .2, .12)); L.pon(q & (r > .62) & (r < .72) & (ta > .74), dt=-.15); L.pon(q & (y < -92 + 5 * np.sin(x * .1)), dt=-.24)
    for i, (P, g0, g1) in enumerate((([(-46, -12), (-70, -3), (-92, 3), (-112, 5)], 11, 3), ([(46, -12), (70, -3), (94, 2), (114, 6)], 11, 3), ([(-38, -8), (-50, 5), (-66, 12), (-78, 14)], 10, 3), ([(38, -8), (50, 5), (64, 13), (80, 14)], 10, 3), ([(-31, -4), (-34, 6), (-40, 13)], 8, 3.4), ([(31, -4), (34, 6), (42, 13)], 8, 3.4))): raiz(L, P, g0, g1, 30, 'albura', .72, i + 3)
    cx, cy, cid = celdas(x, y, 3.3, 71); m = q & (cx / a < -.52 + .16 * np.sin(cy * .13)) & (cy > -78 + 10 * np.sin(cx * .2)) & (cid > .16); L.pon(m, 'musgo', None, dt=.1); L.pon(m & (cid > .78), dt=.17)
    # la boca: arco de piedra, escalera que baja y la luz de abajo
    ro = np.where(y < -31, np.hypot(x, y + 31), np.abs(x)); fr = (ro < 31) & (ro > 21) & (y < 3); an = np.where(y < -31, np.degrees(np.arctan2(-(y + 31), x)), np.where(x > 0, (y + 31) * -2.2, 180 + (y + 31) * 2.2)); g = an / 22.5 + .5; c = np.floor(g); uu = g - c; b = np.minimum(np.minimum(uu, 1 - uu) * 9, np.minimum(ro - 21, 31 - ro)); L.pon(fr, 'bordillo', 47 + np.clip(b / 2.4, 0, 1) * 2.4, dt=.0 + (azar(c, 5) - .5) * .16 - np.where(x > 0, .05, 0)); L.pon(fr & (b < .8), 'bordillo', 46, tono=0)
    m = fr & (cid > .52) & (((cx < -12) & (cy < -20)) | (cy > -7)); L.pon(m, 'musgo', 50, tono=np.where(cid > .8, 4, 3)); q = (ro <= 21) & (y < 3); d = np.hypot(x / 21, (y + 6) / 46); t = d + .05 * np.sin(x * .7 + y * .3); L.pon(q, 'noche', 2, tono=0, luz=False); L.pon(q & (t < .98), 'morado', 2, tono=0, luz=noche); L.pon(q & (t < .8), 'morado', 2, tono=1, luz=noche); L.pon(q & (t < .62), 'magia', 2, tono=0, luz=noche); L.pon(q & (t < .44), 'magia', 2, tono=1, luz=noche); L.pon(q & (t < .25), 'magia', 2, tono=2, luz=noche)
    for i in range(4): w = 21 - i * 2.4; p = (np.abs(x) < w) & (y < 3 - i * 4) & (y > -1 - i * 4) & q; L.pon(p, 'bordillo' if i < 2 else 'azul', 8 - i, tono=np.where(y < .6 - i * 4, (3, 2, 2, 1)[i], (1, 1, 1, 0)[i]), luz=False)
    for X, l, w in ((-13, 13, 3.2), (-5, 9, 2.6), (6, 12, 3), (14, 8, 2.6)): L.pon(L.poli((X - w, -52), (X + w, -52), (X + .4, -46 + l - (4 if abs(X) > 10 else 0))) & (ro < 23), 'albura', 44, tono=np.where(x < X, 2, 1))
    L.pon(L.poli((-8, -66), (8, -66), (6, -50), (-6, -50)), 'bordillo', 52 - np.abs(x) * .25, dt=.06); d = np.abs(x) / 3.6 + np.abs(y + 58) / 5; L.pon(d < 1, 'magia', 54, tono=np.where(x + (y + 58) * .7 < -.6, 4, 3) if noche else np.where(x + (y + 58) * .7 < -.6, 3, 2), luz=noche); L.pon((d >= 1) & (d < 1.36), 'oro', 54, tono=2)
    for s in (-1, 1):  # ojos cerrados, cejas de musgo y mejillas de hongos
        d = L.r(s * 27, -82, 15.5, 11.5); L.pon(d < 1, 'albura', 47 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 7, dt=.13); L.pon((d >= 1) & (d < 1.13), 'albura', 40, tono=0); y1 = -82.5 + 7.5 * (1 - ((x - s * 27) / 12.5) ** 2); L.pon((np.abs(y - y1) < 1.35) & (np.abs(x - s * 27) < 12), 'negro', 58, tono=0); L.pon((y > y1 + 1.35) & (d < 1), 'albura', None, tono=2)
        for e, x2, y2 in ((-1, 9.6, -78.6), (1, 9.6, -78.6), (-1, 4, -75.4), (1, 4, -75.4)): L.pon(L.linea([(s * 27 + e * x2, y2), (s * 27 + e * (x2 + 2.4), y2 + 4)], 1.5), 'negro', 58, tono=0)
        hojas(L, [(s * 27 - 12, -95, 5.6), (s * 27 - 4, -99, 6.6, 1), (s * 27 + 5, -99, 6.6, 1), (s * 27 + 13, -95, 5.4)], 'musgo', 74 + s, 3, 52, .02)
        for a_, b_, r_ in ((s * 43, -62, 4.6), (s * 37, -57, 3.4), (s * 48, -56, 3)): q_ = (L.r(a_, b_, r_, r_ * .82) < 1) & (y < b_ + r_ * .28); L.pon(q_, 'rosa', 50, tono=np.where(x + y * .8 < a_ + b_ * .8 - r_ * .3, 4, 3) if not noche else 3, luz=noche); L.pon((np.abs(x - a_) < r_ * .4) & (y >= b_ + r_ * .28) & (y < b_ + r_ * .9), 'crema', 49, tono=3)
    d = L.r(0, -73, 8.4, 7.2); L.pon(d < 1, 'albura', 56, dt=.08); d = L.r(-.4, -73.4, 6.2, 5.2); L.pon(d < 1, 'miel', 58, tono=np.where((d > .42) & (d < .6), 2, 3)); L.pon(d < .16, 'miel', 58, tono=1); L.sella('.aa.bb.\naAa.bBb\n.aah.b.\n...h...', -3, -84, {'a': ('hojaR', 3), 'A': ('hojaR', 4), 'b': ('hojaR', 2), 'B': ('hojaR', 3), 'h': ('hojaR', 1)})
    for i, (X, Y, r_) in enumerate(((-47, -30, 9), (-52, -42, 7.4), (-46, -52, 6))): q_ = (L.r(X, Y, r_ * 1.15, r_ * .62) < 1) & (y < Y + r_ * .2); L.pon(q_, 'azul', 50, tono=np.where(y < Y - r_ * .26, 4, np.where(x < X + 2, 3, 2))); L.pon((L.r(X, Y, r_ * 1.15, r_ * .62) < 1) & (y >= Y + r_ * .2), 'crema', 48, tono=2)  # repisas de hongos
    d = L.r(38, -36, 8.4, 10.4); L.pon(d < 1.24, 'albura', 50, dt=.08); L.pon(d < 1, 'noche', 20, tono=1)  # el hueco del búho
    for i, (a, b, R, dt) in enumerate(((-142, -128, 25, 0), (142, -130, 24, -.04), (-100, -146, 30, .02), (102, -146, 30, -.03), (-50, -166, 32, .04), (52, -166, 32, 0), (0, -176, 32, .04), (-108, -122, 23, -.02), (110, -121, 23, -.06), (-68, -128, 25, .02), (70, -128, 25, -.03), (-26, -140, 27, .04), (28, -139, 27, .0), (0, -120, 20, -.04))): lobulo(L, a, b, R, 'hojaR', 30 + i, 60 + i * .6, dt)
    rng = np.random.default_rng(6)
    for g in range(13):  # ramitos de flores: de día rosadas, de noche se encienden celestes
        A, r_ = rng.random() * math.tau, .35 + .6 * math.sqrt(rng.random()); X0, Y0 = 138 * r_ * math.cos(A), -150 + 46 * r_ * math.sin(A)
        for k in range(rng.integers(3, 6)):
            X, Y = int(X0 + rng.normal(0, 8)), int(Y0 + rng.normal(0, 5))
            if not (0 < Y + 228 < L.h and L.v[int((Y + 228) * Z), int((X + 174) * Z)]): continue
            n_ = noche; L.sella('.aa.\nabba\nacca\n.aa.' if k % 2 else '.a.\nbca\n.a.', X, Y, {'a': ('magia', 3, 1) if n_ else ('blanco', 3), 'b': ('magia', 4, 1) if n_ else ('blanco', 4), 'c': ('sol', 4, 1) if n_ else ('sol', 3)})
    for X, y0, l, c in ((-128, -112, 16, 'luzv'), (-86, -108, 26, 'luzv'), (92, -108, 18, 'luzv'), (134, -114, 24, 'luzv')): farolpapel(Ventana(L, X - 9, y0 - 2, X + 9, y0 + l + 18), X, y0, l, c, noche, 90)
    for i, X in enumerate((-148, -112, -70, 66, 114, 150)): l = 18 + 20 * azar(i, 5); y0 = -112; s_ = X + np.sin(y * .15 + i) * 1.6; p = (np.abs(x - s_) < .6) & (y > y0) & (y < y0 + l); L.pon(p, 'hojaR', 88, tono=1); h = (y > y0) & (y < y0 + l) & (np.abs((y + i * 1.7) % 5 - 2.5) < 1.2) & (np.abs(x - s_ - np.where(np.floor((y + i * 1.7) / 5) % 2 > 0, 1.7, -1.7)) < 1.8); L.pon(h, 'hojaR', 89, tono=np.where(x < s_, 3, 2))
    return L
def ojos_arbol(f, noche=False):  # de noche abre los ojos: 0 al frente, 1 a la izquierda, 2 a la derecha, 3 entrecerrados
    L = Lienzo(92, 34, 46, 17); x, y = L.x, L.y
    for s in (-1, 1):
        d = L.r(s * 27, 0, 12, 10); q = d < 1
        if f == 3: q &= y > 1.5 + s * (x - s * 27) * .3
        L.pon(q, 'luzv', 2, tono=np.where(d > .82, 1, np.where(d > .6, 2, 3)), luz=True); px = s * 27 + (0, -4.4, 4.4, 0)[f]; p = L.r(px, .6, 5, 6.4); L.pon(q & (p < 1), 'negro', 3, tono=0, luz=True); L.pon(q & (L.r(px - 1.8, -2, 1.7, 2) < 1), 'blanco', 4, tono=4, luz=True); L.pon(q & (L.r(px + 1.8, 3.4, .9, 1) < 1), 'luzv', 4, tono=4, luz=True)
    return L
def buho(f, noche=False):  # vive en el hueco del árbol
    L = Lienzo(18, 20, 9, 17); x, y = L.x, L.y; L.pon(L.r(0, -6.4, 6.4, 7) < 1, 'madera', 2 + np.sqrt(np.clip(1 - L.r(0, -6.4, 6.4, 7) ** 2, 0, 1)) * 5); L.pon(L.poli((-6, -13), (-2, -11.4), (-5, -9)) | L.poli((6, -13), (2, -11.4), (5, -9)), 'madera', 6, tono=3); L.pon(L.r(0, -4, 3.6, 4) < 1, 'crema', 8, tono=np.where((np.floor(x * .7 + 9) + np.floor(y * .6)) % 2 > 0, 3, 2))
    for s in (-1, 1): L.pon(L.r(s * 2.9, -9, 2.7) < 1, 'crema', 9, tono=4)
    if f == 0: L.sella('kk..kk\nkk..kk', -4, -10, {'k': ('negro', 0)})
    elif f == 1: L.sella('.......\nkkk.kkk', -4, -10, {'k': ('negro', 1)})
    else: L.sella('kk...kk\nkk...kk', -3 - 1, -10, {'k': ('negro', 0)})
    L.sella('a\nb', 0 - 1, -8, {'a': ('sol', 3), 'b': ('sol', 2)}); return L
def tapa(L, cx, cy, rx, ry, mat, alt, k=.9, manchas_=(), noche=False, falda=.28, curva=5, lunar='celeste'):  # sombrero de hongo con lunares y laminillas
    x, y = L.x, L.y; d = L.r(cx, cy, rx, ry); b = cy + curva * np.sqrt(np.clip(1 - ((x - cx) / rx) ** 2, 0, 1)); q = (d < 1) & (y < b); fa = (d < 1) & (y >= b) & (y < b + ry * falda * np.sqrt(np.clip(1 - ((x - cx) / rx) ** 2, 0, 1)))
    L.pon(fa, 'crema', alt - 3, tono=np.where(np.abs((np.arcsin(np.clip((x - cx) / rx, -1, 1)) * 9) % 1 - .5) < .2, 1, 2)); L.pon(q, mat, alt + np.sqrt(np.clip(1 - d * d, 0, 1)) * min(rx, ry) * k); L.pon(q & (y > b - 1.8), mat, None, dt=-.12)
    for a, c, r in manchas_: L.pon((L.r(cx + a * rx, cy + c * ry, r, r * .78) < 1) & q, 'magia' if noche else lunar, None, tono=3 if noche else (3 if a < .2 else 2), luz=noche)
    return q
def casa_hongo(noche=False):  # la casa del guardabosques: aquí se anotan las criaturas y se prestan redes
    from edificios import ventana_redonda
    L = Lienzo(116, 122, 56, 114); x, y = L.x, L.y; w = 27 + 3.4 * np.cos(y * .075 + .4) + 3 * np.clip((y + 9) / 9, 0, 1); q = (np.abs(x) < w) & (y > -56) & (y < 4 * np.sqrt(np.clip(1 - (x / 34) ** 2, 0, 1)) - 1)
    [L.pon(L.r(a, 1, 7, 4.4) < 1, 'bordillo', 1 + np.sqrt(np.clip(1 - L.r(a, 1, 7, 4.4) ** 2, 0, 1)) * 5) for a in (-29, -19, 20, 30)]; L.pon(q, 'crema', 6 + np.sqrt(np.clip(w * w - x * x, 0, 999)) * .55, dt=.02); L.pon(q & (y < -42), dt=-.22); [L.pon(q & (np.abs(x - a - np.sin(y * .1 + a) * 1.2) < .5) & (azar(np.floor(y / 9), a) > .4), dt=-.13) for a in (-22, -15, 14, 21)]
    L.pon(L.arco(-3, 22, -33, 2), 'madera', 26); p = L.arco(-3, 16.5, -30, 2); tablas(L, p, 4.2, 'miel', 24, 5, var=.06); L.pon(L.r(-3, -21, 2.6) < 1, 'luzv' if noche else 'vidrio', 28, tono=3, luz=noche); L.pon(L.r(2.4, -12, 1.2) < 1, 'oro', 30, tono=3); L.pon(L.caja(-15, 1, 9, 4), 'bordillo', 27, dt=.1)
    ventana_redonda(L, 18, -24, 6.6, noche, 26) if False else None; d = L.r(18.5, -23, 7.4); L.pon(d < 1, 'madera', 27); d = L.r(18.5, -23, 5.4); L.pon(d < 1, 'luzv' if noche else 'vidrio', 25, tono=np.where(L.r(17, -24.6, 3) < 1, 4, 3) if noche else np.where((x - 18.5) + (y + 23) < -2, 4, 2), luz=noche); L.pon((d < 1) & ((np.abs(x - 18.5) < .6) | (np.abs(y + 23) < .6)), 'madera', 27, tono=2, luz=False)
    tapa(L, 0, -52, 51, 45, 'azul', 34, .62, ((-.62, -.18, 6.4), (-.34, -.66, 8), (.16, -.40, 9.4), (.30, -.80, 4.2), (.72, -.14, 6), (-.12, -.94, 5), (-.2, -.12, 4.4), (.42, -.05, 3.6)), noche, .2, 8)
    L.pon(L.poli((-23, -66), (-14, -79), (-5, -66)), 'azul', 74, tono=np.where(x < -14, 3, 1)); q = L.caja(-20, -67, -8, -54); L.pon(q, 'crema', 72, dt=.05); p = L.arco(-14, 8, -66, -56); L.pon(p, 'luzv' if noche else 'vidrio', 73, tono=np.where(x < -14, 4, 3) if noche else np.where(x + y < -76, 4, 2), luz=noche); L.pon(p & ((np.abs(x + 14) < .5) | (np.abs(y + 61) < .5)), 'madera', 74, tono=2, luz=False); L.pon(L.caja(-20.6, -55.4, -7.4, -53), 'madera', 76)
    q = L.poli((21, -104), (30, -103), (29, -82), (20, -84)); sillares(L, q, 6, 5, 'pizarra', 60, 4, junta=0, g=.9, var=.2, bisel=1); L.pon(L.caja(18.4, -107, 32, -102.6, 1), 'pizarra', 66)
    L.pon(L.linea([(33, -34), (47, -37)], 2.2), 'madera', 30); q = L.caja(38, -34, 53, -21, 1.6); L.hilo([(41, -37), (41, -34)]); L.hilo([(50, -37), (50, -34)]); L.pon(q, 'miel', 32); L.pon(filo(q, 1), 'nogal', 33, tono=2); L.sella('.a.a.\n.a.a.\na...a\n..a..\n.aaa.\n.aaa.', 43, -31, {'a': ('nogal', 1)})  # huella
    farolpapel(L, -33, -40, 5, 'luzv', noche, 40, 4.2); follaje(Ventana(L, 24, -20, 60, 8), [(38, -5, 7), (46, -4, 6), (31, -4, 5.4)], 'musgo', 9, 3, 30); L.borra((y > 5.4)); return L
def cascada(f, noche=False):  # cae en dos saltos: cintas de agua que bajan 4 px por cuadro y se repiten cada 6
    L = Lienzo(74, 116, 37, 104); L.suave = True; x, y = L.x, L.y; ar = y < -45; w = np.where(ar, 14 + 1.2 * np.sin(y * .09), 19 + 1.4 * np.sin(y * .1 + 1) + 5 * np.clip((y + 14) / 14, 0, 1)); c = np.where(ar, 2.2, 0); q = (np.abs(x - c) < w) & (y > -90) & (y < 0); L.pon(q, 'rio', 1, tono=2)
    for paso, largo, tono, des in ((5.2, 24, 3, 0), (6.4, 24, 1, 2.7), (4.3, 24, 4, 1.3)):
        r = np.floor((x + 40 + des) / paso); u = (x + 40 + des) / paso - r - .5; v = (y - f * 4 + azar(r, tono, 3) * 24) / largo; k = v - np.floor(v); m = {3: .30, 1: .22, 4: .17}[tono]; an = np.sqrt(np.clip(1 - ((k - .5) / m) ** 2, 0, 1)) * {3: .46, 1: .24, 4: .26}[tono]; L.pon(q & (np.abs(u) < an) & (azar(r, tono, 7) > {3: .1, 1: .35, 4: .3}[tono]), tono=tono)
    L.pon(q & (np.abs(x - c) > w - 1.5 - .7 * np.sin(y * .5 - f * 1.05)), tono=4); L.pon((y > -95 + ((x - 2.2) ** 2) * .016) & (y <= -88) & (np.abs(x - 2.2) < 15), 'rio', 1, tono=np.where(y < -92, 3, 4))
    def espuma_(n, x0, x1, y0, r0, s):
        for i in range(n): X = x0 + (x1 - x0) * i / (n - 1); R = r0 + 1.6 * math.sin(f * math.tau / 6 + i * 1.9 + s); Y = y0 + 1.6 * math.sin(i * 2.3 + s); L.pon(L.r(X, Y, R, R * .82) < 1, 'espuma', 3, tono=np.where(y < Y + .4, 4, 3))
        for i in range(n // 2): u = (f / 6 + i * .29) % 1; X = x0 + (x1 - x0) * ((i + .5) / (n // 2)) + (u - .5) * 5; L.pon(L.r(X, y0 - 2 - 9 * math.sin(u * 3.14), 1.05) < 1, 'espuma', 4, tono=4)
    for X, Y, R in ((-20, -43, 5.4), (21, -41, 6.4)): d = L.r(X, Y, R, R * .8); L.pon(d < 1, 'pizarra', 2, tono=np.where(y < Y - R * .3, 3, np.where(x < X, 2, 1))); L.pon((d < 1) & (y < Y - R * .42), 'musgo', 3, tono=3)
    espuma_(9, -14, 18, -44, 3, 0); espuma_(15, -25, 25, 1, 3.6, 2); return L
def espada(f=0, noche=False):  # la espada en la piedra: 0 con espada, 1 vacía
    L = Lienzo(48, 62, 24, 54); x, y = L.x, L.y
    for i, (pts, a) in enumerate((([(-17, 2), (-19, -6), (-12, -14), (2, -17), (13, -13), (19, -5), (17, 3), (0, 5)], 2),)): q = L.poli(*pts); z = np.maximum.reduce([8 - np.maximum(np.abs(x + 9) * .7, np.abs(y + 7) * 1.) , 10 - np.maximum(np.abs(x - 3) * .62, np.abs(y + 10) * 1.0), 7 - np.maximum(np.abs(x - 12) * .8, np.abs(y + 3) * .9)]); L.pon(q, 'bordillo', a + z * .8, dt=-.02); L.pon(q & (y > 2), dt=-.16)
    cx, cy, cid = celdas(x, y, 3, 8); L.pon(L.v & ((cx < -7) & (cy < -7 + cx * .2) | (cy > 0) & (cid > .4)), 'musgo', None, dt=.12); L.pon(L.r(1, -15, 4.4, 1.8) < 1, 'noche', 9, tono=1)
    if f == 0:
        L.pon(L.poli((-2.6, -15), (-3, -37), (3.6, -37), (3.6, -15)), 'hierro', 12, tono=np.where(x < .3, 4, 3)); L.pon((np.abs(x - .4) < .5) & (y > -36) & (y < -15), 'blanco', 12, tono=3); L.pon(L.linea([(-8, -39), (-5, -37.4), (.4, -37), (6, -37.4), (9, -39)], 3.6), 'oro', 15); L.pon(L.caja(-1.4, -47, 2.2, -38), 'lila', 14, tono=np.where((y * 1.2 + x) % 3.4 < 1.2, 3, 2)); L.pon(L.r(.4, -48.6, 2.8) < 1, 'oro', 16); L.pon(L.r(.4, -37.4, 1.8) < 1, 'magia', 18, tono=4 if noche else 3, luz=noche)
        L.sella('a\na\na\na\na\na\na', -1, -31, {'a': ('blanco', 4, 1) if noche else ('blanco', 4)})
    L.pon((L.r(6, -5, 2.6) < 1) & (L.r(6, -5, 1.5) > 1), 'magia', None, tono=3 if noche else 1, luz=noche); L.sella('a.a\n.a.\n.a.', -11, -6, {'a': ('magia', 3, 1) if noche else ('magia', 1)}); return L
def madrigueras(noche=False):  # loma con tres puertitas: aquí viven las criaturas del bosque
    L = Lienzo(98, 78, 49, 68); x, y = L.x, L.y; lo = [(-26, -12, 21, 0), (24, -11, 21, 0), (0, -24, 25, 4), (-14, -20, 18, 6), (14, -19, 18, 6), (0, -8, 24, 8)]; q = np.zeros(x.shape, bool)
    for a, b, r, z in lo: d = L.r(a, b, r, r * .9); q |= d < 1
    q &= y < 1.5 + 1.2 * np.sin(x * .4); h = np.maximum.reduce([np.where(L.r(a, b, r, r * .9) < 1, np.sqrt(np.clip(1 - L.r(a, b, r, r * .9) ** 2, 0, 1)) * r * .8 + z, -9) for a, b, r, z in lo]); L.pon(q, 'hojarasca', h, dt=-.1); cx, cy, cid = celdas(x, y, 3.3, 5); hc = np.maximum.reduce([np.where(np.hypot((cx - a), (cy - b) / .9) < r, -(cy - b) / r, -9) for a, b, r, z in lo]); m = q & ((hc > -.12 + .2 * np.sin(cx * .4)) | (cid > .86)); L.pon(m, 'musgo', None, dt=.08); L.pon(m & (cid > .8), dt=.14)
    for X, Y, w, col, l in ((-26, 0, 13, 'madera', 0), (1, 2, 15, 'miel', 1), (27, 0, 12, 'madera', 0)):  # puertas redondas
        L.pon(L.arco(X, w + 5, Y - w - 5, Y), 'madera', 34); L.pon(L.arco(X, w, Y - w - 2.4, Y), col, 32, tono=np.where((x - X) % 3.4 < .7, 1, np.where(x < X, 3, 2))); L.pon(L.r(X + w * .28, Y - w * .42, .9) < 1, 'oro', 36, tono=4); L.pon(L.r(X, Y - w * .78, 1.9) < 1, 'luzv' if noche else 'vidrio', 36, tono=3, luz=noche); L.pon(L.caja(X - w * .6, Y - .4, X + w * .6, Y + 1.8), 'bordillo', 36, tono=3)
    for X, Y, r in ((-13, -26, 3.8), (15, -27, 3.8), (1, -34, 3.2), (-33, -20, 2.8), (37, -18, 2.6)): L.pon(L.r(X, Y, r + 1.5) < 1, 'madera', 34); L.pon(L.r(X, Y, r) < 1, 'luzv' if noche else 'vidrio', 33, tono=(3 if noche else np.where(x + y < X + Y - 1, 4, 2)), luz=noche); L.pon((L.r(X, Y, r) < 1) & ((np.abs(x - X) < .45) | (np.abs(y - Y) < .45)), 'madera', 34, tono=2, luz=False)
    for X, Y in ((-22, -36), (19, -42)): L.pon(L.caja(X - 2.2, Y - 8, X + 2.2, Y + 4), 'greda', 30); L.pon(L.caja(X - 3, Y - 9.6, X + 3, Y - 7), 'greda', 33, dt=.1)
    for X, Y, r, c in ((-42, 0, 4.4, 'azul'), (43, 1, 3.6, 'lila'), (13, 2, 2.6, 'azul')): L.pon(L.caja(X - r * .3, Y - r * 1.2, X + r * .3, Y), 'crema', 36, tono=3); q_ = (L.r(X, Y - r * 1.1, r, r * .86) < 1) & (y < Y - r * .95); L.pon(q_, c, 38, tono=np.where(x < X, 3, 2)); L.pon(L.r(X - r * .3, Y - r * 1.5, .8) < 1, 'blanco', 40, tono=4)
    L.hilo([(30, -30), (37, -27), (45, -29)], 'papel', 2); L.pon(L.caja(45, -30, 46.6, 0), 'madera', 20); [L.sella(g, X, -28 + (k % 2), {'a': (c, 3), 'b': (c, 2)}) for k, (g, X, c) in enumerate((('aab\naab', 32, 'papel'), ('ab\nab\na.', 36, 'ladrillo'), ('aab\na.b', 40, 'papel')))]; return L
def baranda(lado, noche=False):  # puente de tablas: baranda de ramas torcidas (lado 0 atrás, 1 adelante)
    L = Lienzo(66, 34, 33, 28); x, y = L.x, L.y; arc = lambda v: -4.5 * (1 - (v / 28) ** 2)
    for X in (-26, 0, 26): h = 15; q = (np.abs(x - X) < 2.2) & (y > arc(X) - h) & (y < arc(X) + 1); L.pon(q, 'corteza', 6 + np.sqrt(np.clip(4.9 - (x - X) ** 2, 0, 9))); L.pon(L.r(X, arc(X) - h - .4, 3, 2.2) < 1, 'musgo', 9)
    for dy, g in ((-11, 3), (-5.4, 2.2)): q = (np.abs(y - arc(x) - dy - np.sin(x * .3 + dy)) < g / 2) & (np.abs(x) < 28); L.pon(q, 'miel' if g > 2.5 else 'madera', 5 + (dy + 12) * -.1)
    follaje(L, [(-20, -14 , 3.6), (-14, -14, 3), (12, -15, 3.2)], 'musgo', 3 + lado, 2.6, 11); L.sella('.a.\naca\n.a.', -17, -18, {'a': ('rosa', 3), 'c': ('sol', 3)}); L.sella('.a.\naca\n.a.', 11, -18, {'a': ('blanco', 4), 'c': ('sol', 3)}); return L
def arco_nido(noche=False):  # hacia el Nido: ramas trenzadas como nido, cáscara de huevo arriba y plumas gigantes
    L = Lienzo(116, 118, 58, 108); x, y = L.x, L.y; ro = np.hypot(x / 40, np.minimum(y + 46, 0) / 40); q = (ro > .66) & (ro < 1.14) & (y < 2 + np.sin(x)); L.pon(q, 'corteza', 2, tono=0); rng = np.random.default_rng(4)
    for i in range(150):  # palitos: siguen la curva del arco y bajan por los dos lados
        t = rng.random() * 205; R = rng.uniform(28, 44)
        if t < 46 or t > 159: s = -1 if t < 46 else 1; X, Y, tx, ty = s * R, -(t if s < 0 else 205 - t), rng.uniform(-.35, .35), 1.
        else: A = (t - 46) / 113 * math.pi; X, Y = -R * math.cos(A), -46 - R * math.sin(A); tx, ty = math.sin(A) + rng.uniform(-.35, .35), -math.cos(A) + rng.uniform(-.35, .35)
        l = rng.uniform(7, 13); L.pon(L.linea([(X - tx * l, min(Y - ty * l, 1)), (X + tx * l, min(Y + ty * l, 1))], rng.uniform(1.8, 3)), ('corteza', 'madera', 'miel', 'tronco')[rng.integers(4)], 4 + i * .09, dt=.04)
    for i in range(20): t = i / 19; A = math.pi * t; X, Y = -36 * math.cos(A), -46 - 36 * math.sin(A); a = rng.uniform(0, 6.3); L.pon(L.linea([(X, Y), (X + 7 * math.cos(a), Y + 7 * math.sin(a))], 1.1), 'paja', 18, tono=3 + i % 2)
    d = L.r(0, -88, 17, 14); zz = -86 + 3 * np.abs((x / 5.6 + 40) % 2 - 1) - 1.5; L.pon((d < 1) & (y < -72) & (y > zz), 'crema', 20 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 9); L.pon((d < 1) & (y > zz) & ((L.r(-7, -79, 2.6) < 1) | (L.r(5, -81, 2) < 1) | (L.r(9, -76, 1.8) < 1) | (L.r(-1, -76, 1.6) < 1)), 'lila', None, tono=3)
    d = L.r(0, -87, 9, 8.4); L.pon((d < 1), 'sol', 32 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 6); L.pon(L.poli((-2.4, -88), (2.4, -88), (0, -84)), 'cobre', 40, tono=3); [L.pon(L.r(s * 3.8, -89, 1.2, 1.5) < 1, 'negro', 40, tono=0) for s in (-1, 1)]; [L.pon(L.r(a, b, 1.6, 2.4) < 1, 'coral', 41, tono=2) for a, b in ((-2, -96), (.8, -97.4), (3, -95.6))]
    for s, gi, m in ((-1, -34, 'paja'), (1, 32, 'oro'), (-1, -62, 'oro'), (1, 60, 'paja')):  # plumas
        M = L.en(s * 36, -72 + (8 if abs(gi) > 40 else 0), gi); u = np.clip(-M.y / 27, 0, 1); an = 5.4 * np.sin(np.clip(u * .96 + .04, 0, 1) * math.pi) ** .55; q = (np.abs(M.x) < an) & (M.y < 0) & (M.y > -27) & ~((np.abs((M.y + np.abs(M.x) * .8) % 8) < .9) & (np.abs(M.x) > 2.6)); L.pon(q, m, 24, tono=np.where(np.abs(M.x) < .6, 4, np.where(M.x < 0, 3, 2)) - (np.abs((M.y + np.abs(M.x) * .8) % 3) < .8) * 1); L.pon((np.abs(M.x) < .7) & (M.y > -3) & (M.y < 5), 'crema', 25, tono=3)
    farolpapel(L, 0, -73, 5, 'luzv', noche, 30, 4.4); return L
def cartel_records(noche=False):  # rodaja de tronco con los tres primeros del calabozo tallados
    L = Lienzo(56, 62, 28, 56); x, y = L.x, L.y; [L.pon(L.poli((s * 12 - 2.4, -10), (s * 12 + 2.4, -10), (s * 15 + 2.6, 1), (s * 15 - 2.6, 1)), 'corteza', 1) for s in (-1, 1)]; d = L.r(0, -28, 22.5, 21.5) + .035 * np.sin(np.arctan2(y + 28, x) * 7); L.pon(d < 1, 'corteza', 5 + np.sqrt(np.clip(1 - d, 0, 1)) * 5); q = d < .86; L.pon(q, 'miel', 9, tono=np.where(np.abs((d * 7.4) % 1 - .5) < .1, 2, 3)); L.pon(q & (x + y + 28 < -16), 'miel', 9, tono=4)
    L.pon(L.linea([(6, -28), (18, -40)], 1.1) & q, 'nogal', 9, tono=2); L.sella('a..a..a\naa.a.aa\naaaaaaa\naAaAaAa', -3, -45, {'a': ('oro', 3), 'A': ('coral', 2)})
    for i, (c, l) in enumerate((('oro', 14), ('hierro', 11), ('cobre', 9))): Y = -36 + i * 7; L.pon(L.r(-10.5, Y + 1.6, 2.5) < 1, c, 11, tono=np.where(x + y < -10.5 + Y + 1.2, 4, 3)); L.pon(L.caja(-5.4, Y, -5.4 + l, Y + 1.7), 'nogal', 10, tono=1); L.pon(L.caja(-5.4, Y + 2.6, -5.4 + l * .6, Y + 3.8), 'nogal', 10, tono=2)
    follaje(L, [(-20, -12, 6), (-14, -8, 5), (19, -44, 5), (14, -48, 4.4)], 'musgo', 4, 2.8, 12); L.sella('.a.\naca\n.a.', -20, -15, {'a': ('rosa', 3), 'c': ('sol', 3)}); return L
def columpio(f, noche=False):  # cuelga de una rama del árbol; f 0..4: de atrás hacia adelante
    L = Lienzo(48, 120, 24, 112); dy = (0, -1, -3, -1, 0)[f]; k = (0, .4, 1, -.4, -1)[f]; w = 11 - k * 1.4; Y = -13 + abs(k) * -3
    for s in (-1, 1): L.hilo([(s * 10, -111), (s * w, Y)], 'paja', 1); L.hilo([(s * 10 + 1, -111), (s * w + 1, Y)], 'nogal', 1)
    L.pon(L.caja(-15, Y - 1.6, 15, Y + 2.4, 1), 'miel', 4, tono=3); L.pon(L.caja(-15, Y + 1.2, 15, Y + 3.4, 1), 'madera', 3, tono=1); [L.pon(L.r(s * w, Y - .6, 1.8) < 1, 'paja', 6, tono=3) for s in (-1, 1)]; [L.sella(g, X, Y0, p) for g, X, Y0, p in (('.a.\naca\n.a.', -13, -44, {'a': ('rosa', 3), 'c': ('sol', 3)}), ('.a.\naca\n.a.', 9, -62, {'a': ('blanco', 4), 'c': ('sol', 3)}), ('ab\n.b', -11, -48, {'a': ('hoja', 3), 'b': ('hoja', 2)}), ('ab\n.b', 11, -58, {'a': ('hoja', 3), 'b': ('hoja', 2)}))]; return L
def pasto_alto(v=0, f=0, noche=False):  # mata donde uno se esconde; f: se mece
    L = Lienzo(44, 40, 22, 35); rng = np.random.default_rng(20 + v); H_ = []
    for i in range(30): H_.append((rng.uniform(-15, 15), rng.uniform(-6, 2), rng.uniform(15, 27), rng.uniform(-6, 6)))
    for i, (X, Y, h, c) in enumerate(sorted(H_, key=lambda t: t[1])):
        k = c + (0, 1.6, 0, -1.4)[f] * (h / 24); M = L; u = np.clip((Y - L.y) / h, 0, 1); cx = X + k * u * u; an = 1.9 * (1 - u ** 1.8) + .25; q = (np.abs(L.x - cx) < an) & (L.y < Y) & (L.y > Y - h); L.pon(q, 'pasto' if v != 1 else 'musgo', i * .1, tono=np.where(u > .8, 4, np.where(u > .42, 3, np.where(u > .16, 2, 1))) - (i % 4 == 0) * 1)
    if v == 2: [L.sella('.b\nba\nab\nba\n.a', int(X), -30 + int(Y), {'a': ('paja', 2), 'b': ('paja', 3)}) for X, Y in ((-10, 4), (-2, 0), (7, 3))]
    return L
def tronco_hueco(noche=False, mira=0):  # túnel para criaturas; se golpea para que salgan
    L = Lienzo(84, 46, 40, 40); x, y = L.x, L.y; q = L.caja(-32, -25, 26, 0, 3); al = np.sqrt(np.clip(156 - (y + 12.5) ** 2, 0, 999)); L.pon(q, 'albura', 3 + al * .8, dt=-.04); L.pon(q & (np.abs((y + 1.4 * np.sin(x * .16)) % 5 - 2.5) < .55) & (azar(np.floor(x / 9), np.floor(y / 5)) > .3), dt=-.2); cx, cy, cid = celdas(x, y, 3.2, 4); m = q & (cy < -15 + 3.4 * np.sin(cx * .17) + 2 * np.sin(cx * .5)); L.pon(m, 'musgo', 14 + al * .3, dt=.14); L.pon(m & (cid > .8), dt=.14)
    d = L.r(27, -12.5, 8.6, 12.8); L.pon(d < 1, 'miel', 18, tono=np.where(d > .84, 1, np.where((d > .8), 2, 3))); L.pon(d < .7, 'nogal', 12, tono=1); L.pon(d < .6, 'noche', 6, tono=0); [L.pon(L.linea(p, g), 'corteza', 12) for p, g in (([(-18, -22), (-22, -33), (-27, -36)], 3.6), ([(-22, -31), (-18, -37)], 2.2))]; follaje(L, [(-28, -38, 4), (-17, -38, 3.6)], 'hoja', 5, 2.6, 16)
    for a, b, r, c in ((4, -24, 4.4, 'azul'), (11, -24, 3.2, 'azul'), (-6, -24, 2.8, 'lila'), (-34, 0, 3.6, 'lila'), (14, 1, 3, 'azul')): L.pon(L.caja(a - r * .32, b - r * 1.2, a + r * .32, b + 1), 'crema', 24, tono=3); q_ = (L.r(a, b - r * 1.1, r, r * .9) < 1) & (y < b - r * .9); L.pon(q_, c, 26, tono=np.where(x < a, 3, 2)); L.pon(L.r(a - r * .3, b - r * 1.5, .8) < 1, 'blanco', 28, tono=4)
    if mira: [L.pon(L.r(a, -13, 1.5, 2) < 1, 'luzv', 20, tono=4, luz=True) for a in (25, 30)]
    follaje(L, [(-30, -2, 5), (-24, -1, 4), (20, 0, 3.4)], 'musgo', 6, 2.8, 26); L.borra(y > 3.4); return L
def red_caza(f=0, noche=False):  # red entre dos estacas: 0 armada, 1 con algo adentro
    L = Lienzo(58, 46, 29, 40); x, y = L.x, L.y
    for s in (-1, 1): L.pon(L.linea([(s * 22, 0), (s * 20.5, -32)], 3), 'corteza', 3 + 1.4 - np.abs(x - s * 21) * .5); L.pon(L.r(s * 20.5, -32, 2.6) < 1, 'coral', 8, tono=3)
    for i in range(9):  # malla
        a = -20 + i * 5; pan = 5 if f else 2.6; P = [(max(-20, min(20, a + t * 28 * s)), 0) for t in (0, 1) for s in (1,)]
    f_ = lambda X: -30 + (6 if f else 3.4) * (1 - (X / 20) ** 2)
    for k in range(-5, 9):
        for s in (-1, 1): pts = [(X, f_(X) + 4 + (X * s + k * 7)) for X in range(-20, 21)]; pts = [(X, Y) for X, Y in pts if f_(X) <= Y <= -3 + (3 if f else 0) * (1 - (X / 20) ** 2)]; [L.hilo([p, p2], 'papel', 2 if s < 0 else 3) for p, p2 in zip(pts, pts[1:])]
    L.hilo([(X, f_(X)) for X in range(-20, 21)], 'papel', 4); L.hilo([(X, f_(X) + 1) for X in range(-20, 21)], 'papel', 1); L.hilo([(X, -3 + (3 if f else 0) * (1 - (X / 20) ** 2)) for X in range(-20, 21)], 'papel', 1)
    if f: d = L.r(0, -10, 8, 7.4); L.pon(d < 1, 'cobre', 2 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 5); [L.pon(L.r(a, -18, 2.6, 4) < 1, 'cobre', 3) for a in (-4, 4)]; [L.pon(L.r(a, -11, 1, 1.4) < 1, 'negro', 9, tono=0) for a in (-3, 3)]
    return L
def fogon(f=0, noche=False):  # el fogón de Huesitos: caldero con cara, mesón de tronco, percha con cucharones y letrero (de cerca: ../fogon)
    L = Lienzo(92, 84, 46, 76); x, y = L.x, L.y; [L.pon(L.linea(p, g), 'corteza', 6 + np.sqrt(np.clip(4 - (x % 3), 0, 4)) * .3) for p, g in (([(-32, 0), (-31, -30), (-27, -58)], 4), ([(33, 0), (33, -28), (28, -59)], 4), ([(-31, -57), (-8, -61), (12, -59), (32, -58)], 3.4))]
    for X, l in ((-20, 6), (16, 5)): L.pon((np.abs(x - X) < .5) & (y > -60) & (y < -58 + l), 'miel', 8, tono=2)
    L.pon(L.caja(-21, -53, -19, -44, .6), 'madera', 9, dt=.1); L.pon(L.r(-20, -42, 3, 2.6) < 1, 'hierro', 10, tono=np.where(x < -20, 4, 3)); L.pon(L.caja(13, -53, 19.4, -44, 1.6), 'luzv' if noche else 'vidrio', 12, tono=np.where(np.hypot(x - 16, y + 48.6) < 2.4, 4, 3), luz=noche); L.pon(L.caja(12.4, -54.6, 20, -52.6, .6) | L.caja(12.8, -44.8, 19.6, -43, .6), 'cobre', 14)
    for X, m in ((-8, 'fuego'), (-3, 'fuego'), (4, 'crema')): L.pon((np.abs(x - X) < .5) & (y > -61) & (y < -53), 'miel', 8, tono=1); L.pon(L.r(X, -51, 1.7 if m == 'fuego' else 2.4, 3.4 if m == 'fuego' else 2.5) < 1, m, 12, dt=-.12 if m == 'fuego' else 0); L.pon(L.r(X, -54.2, 1.3, 1) < 1, 'hoja', 13, tono=3)
    follaje(L, [(-33, -58, 5), (-26, -62, 5.4), (-15, -63, 4), (30, -61, 5.4), (37, -56, 4.4)], 'hojaR', 7, 2.8, 16); follaje(L, [(-35, -2, 4.6), (37, -1, 4.6), (-30, 1, 3.4)], 'musgo', 9, 2.8, 26)
    q = L.caja(24, -15, 42, 0, 3); L.pon(q, 'corteza', 12 + np.clip(8 - np.abs(x - 33), 0, 6) * .7); L.pon(L.r(33, -15, 9.4, 3) < 1, 'miel', 20, tono=np.where(np.abs(L.r(33, -15, 9.4, 3) - .55) < .1, 1, 3)); L.sella('.ccc.\nccccc\nggggg\n.ggg.', 27, -21, {'c': ('coral', 2), 'g': ('greda', 3)}); L.sella('ss\nss\nss', 36, -20, {'s': ('vidrio', 3)}); L.sella('v', 36, -19, {'v': ('verdeP', 3)})  # mesón
    for i in range(6): a = -14 + i * 5.6; h = 5 + 3 * azar(i, f, 3); L.pon(L.poli((a - 3.4, 1.4), (a + 1.6 * math.sin(f * 1.6 + i), -h), (a + 3.4, 1.4)), 'fuego', 14, tono=np.where(y > -h * .4 + np.abs(x - a), 4, np.where(y > -h * .7 + np.abs(x - a), 3, 2)), luz=noche)
    [L.pon(L.linea([(a, 2), (b, 0)], 3), 'corteza', 13) for a, b in ((-18, 2), (18, -4))]; [L.pon(L.linea([(s * 15, -10), (s * 17, 1)], 3), 'hierro', 15) for s in (-1, 1)]
    for s in (-1, 1): L.pon(np.abs(L.r(s * 21.4, -15, 3.6, 4) - .74) < .27, 'hierro', 15, tono=3)
    r = L.r(0, -17, 21.6, 16.6); q = (r < 1) & (y > -19.6); L.pon(q, 'hierro', 18 + np.sqrt(np.clip(1 - r * r, 0, 1)) * 14, dt=.0); L.pon(q & (y > -5), 'brasa', None, dt=.05); r = L.r(0, -20, 20.6, 6); L.pon(r < 1, 'hierro', 34, dt=.12); L.pon((r < 1) & (r > .88) & (y < -20), 'hierro', None, tono=4); r = L.r(0, -19.8, 17.8, 4.3); L.pon(r < 1, 'verdeA', 32, tono=np.where(y < -21.4, 1, 2))
    for X, Y, R_, k in ((-9, -20, 2.4, 0), (3, -18.6, 2.8, 1), (10, -20.6, 2, 2)): e = (f + k) % 4; e < 3 and L.pon(L.r(X, Y - e * .5, R_ * (.5 + e * .28), R_ * (.4 + e * .22)) < 1, 'verdeP', 36, tono=np.where(x < X, 4, 3), luz=noche)
    for s in (-1, 1): L.sella('k..k\nkfkk\n.kk.' if s < 0 else 'k..k\nkkfk\n.kk.', s * 6 - 2, -13, {'k': ('noche', 0), 'f': ('fuego', 3, 1) if noche else ('fuego', 3)})
    L.sella('f.f.f.f\n.fffff.', -3, -8, {'f': ('fuego', 3, 1) if noche else ('fuego', 2)}); q = L.poli((-44, -31), (-23, -33), (-22, -20), (-43, -18)); L.pon(q, 'miel', 20, dt=.05); L.pon(q & ((y < -30.4) | (y > -20)), 'miel', None, tono=1); L.sella('..ccccc..\n.c.....c.\nccccccccc\n.ccccccc.\n..ccccc..', -37, -28, {'c': ('choco', 0)}); L.sella('s..s', -34, -31, {'s': ('choco', 2)}); L.pon(L.linea([(-33, -18), (-33, 0)], 2.6), 'corteza', 9); L.borra(y > 4.4); return L
def escondite(noche=False):  # escondite de ramas con mirilla, para mirar sin que te vean
    L = Lienzo(66, 62, 33, 55); x, y = L.x, L.y; q = L.poli((-24, 0), (-19, -34), (-6, -44), (8, -44), (21, -33), (25, 0)); L.pon(q, 'corteza', 1, tono=0); rng = np.random.default_rng(3)
    for i in range(34): X = -23 + i * 1.42; t = X / 25; L.pon(L.linea([(X, 0), (X * .72 + rng.uniform(-2, 2), -42 + 9 * t * t + rng.uniform(-3, 2))], 2.4) & (y < 1), ('corteza', 'madera', 'tronco')[i % 3], 3 + (i % 3) * .8, dt=.05)
    q = L.caja(-12, -25, 12, -17, 2); L.pon(L.caja(-14, -27, 14, -15, 3), 'miel', 9); L.pon(q, 'noche', 2, tono=0); follaje(L, [(-21, -30, 6.6), (-14, -39, 7), (-3, -44, 7), (9, -43, 7), (18, -35, 7), (24, -26, 5.4), (-24, -6, 5.6), (-18, -1, 4), (24, -4, 5.4), (17, 0, 4)], 'musgo', 8, 3, 12); L.borra(y > 3.4); follaje(L, [(3, -47, 4), (-9, -45, 4)], 'hojaR', 9, 2.6, 20)
    L.pon(L.linea([(27, 0), (27, -50)], 1.8), 'madera', 14); L.pon(L.poli((28, -50), (40 - 9, -47), (28, -43)), 'coral', 14, tono=3); return L
def jaula(f=0, noche=False):  # canasto trampa con un palito: 0 armada, 1 cerrada
    L = Lienzo(40, 34, 20, 29); x, y = L.x, L.y; M = L.en(0, 0) if f else L.en(9, -1, 24); q = (M.r(-9 if not f else 0, 0, 12, 15) < 1) & (M.y < 0); X = M.x - (-9 if not f else 0); L.pon(q, 'miel', 3 + np.sqrt(np.clip(1 - M.r(-9 if not f else 0, 0, 12, 15) ** 2, 0, 1)) * 8 + (np.floor(X / 3) + np.floor(M.y / 2.6)) % 2 * 1.); L.pon(q & (M.y > -2.4), 'madera', 14); L.pon(M.r(-9 if not f else 0, -15.4, 2.6, 2) < 1, 'madera', 14)
    if not f: L.pon(L.linea([(-9, 0), (-7.6, -9)], 1.8), 'madera', 16); esfera(L, L, -1, -2, 2.4, 2.2, 'coral', 10); esfera(L, L, 3, -1.6, 2, 1.9, 'lila', 11); esfera(L, L, 1, -4, 2, 1.9, 'coral', 12)
    return L
def farol_rama(noche=False):  # vara torcida con un hongo de luz que cuelga
    L = Lienzo(34, 54, 12, 49); x, y = L.x, L.y; C = suave([(-2, 0), (-3, -16), (0, -32), (6, -42), (13, -42), (16, -37)], 7); d, s = lejos(x, y, C); g = 2.4 - s * .018; L.pon(d < g, 'corteza', 3 + np.sqrt(np.clip(g * g - d * d, 0, 9))); [L.pon(L.linea([(-2, -1), (a, 1)], 2), 'corteza', 2) for a in (-7, 3)]; follaje(L, [(-3, -18, 3.4), (3, -38, 3.4)], 'musgo', 3, 2.4, 8); L.hilo([(16, -37), (16, -33)])
    q = (L.r(16, -26, 6.4, 7) < 1) & (y < -25); L.pon(q, 'magia' if noche else 'teal', 12, tono=np.where(x < 15, 4, 3) if noche else np.where(x < 14, 4, np.where(x < 19, 3, 2)), luz=noche); L.pon(L.caja(13.6, -25, 18.4, -20, 1), 'crema', 10, tono=4 if noche else 3, luz=noche); [L.pon(L.r(a, b, 1.1) < 1, 'blanco', 14, tono=4, luz=noche) for a, b in ((13.4, -28), (17, -30), (19.6, -27))]; return L
def tocon(noche=False):  # mesa de tocón con farol, y sus asientos
    L = Lienzo(64, 42, 32, 35); x, y = L.x, L.y
    for X, Y, rx, ry, h in ((-22, 0, 6.6, 3.6, 6), (22, 0, 6.6, 3.6, 6), (0, -2, 14, 6.4, 13)):
        s = np.clip((x - X) / rx, -1, 1); q = (np.abs(x - X) < rx) & (y > Y - h) & (y < Y + ry * np.sqrt(1 - s * s) - 1); L.pon(q, 'corteza', 3 + np.sqrt(np.clip(rx * rx - (x - X) ** 2, 0, 999)) * .5); L.pon(q & (np.abs((x - X + np.sin(y * .5)) % 3.6 - 1.8) < .4), dt=-.15); d = L.r(X, Y - h, rx, ry); L.pon(d < 1, 'corteza', 12, tono=2); L.pon(d < .86, 'miel', 12, tono=np.where(np.abs((d * (3 if rx < 9 else 5)) % 1 - .5) < .14, 2, np.where(x + y * 2 < X + (Y - h) * 2 - 4, 4, 3)))
    follaje(L, [(-13, -1, 4), (11, 1, 3.4)], 'musgo', 5, 2.6, 14); L.borra(y > 5.4); q = L.caja(-2.6, -24, 3.6, -16, 1); L.pon(q, 'luzv' if noche else 'vidrio', 16, tono=np.where(np.abs(x - .5) < 1.4, 4, 3) if noche else np.where(x < 0, 4, 2), luz=noche); L.pon(L.caja(-3.6, -25.6, 4.6, -23.6, .6) | L.caja(-3.6, -16.6, 4.6, -15), 'cobre', 18); L.pon((L.r(.5, -26.6, 2.6) < 1) & (L.r(.5, -26.6, 1.5) > 1), 'cobre', 18); L.sella('bbb\naab\naaa', 7, -17, {'a': ('ladrillo', 2), 'b': ('ladrillo', 3)}); L.sella('ccc.\ncdcc\nccc.', -11, -17, {'c': ('crema', 3), 'd': ('choco', 1)}); return L
def arbol_alto(v=0, noche=False):  # árbol del borde: tronco largo y copa en pisos
    L = Lienzo(100, 146, 50, 138); x, y = L.x, L.y; tw = 11; a = tw / 2 * (1 + 1.5 * np.clip(1 + y / 16, 0, 1) ** 2) + .5 * np.sin(y * .2); q = (np.abs(x - np.sin(y * .03) * 2) < a) & (y > -84) & (y < 1.4 * np.cos(x)); L.pon(q, 'corteza', 3 + np.sqrt(np.clip(a * a - (x - np.sin(y * .03) * 2) ** 2, 0, 99)) * .7); L.pon(q & (np.abs((x + np.sin(y * .14) * 1.8) % 4.2 - 2.1) < .5) & (azar(np.floor(y / 9), np.floor(x / 4.2)) > .35), dt=-.17); L.pon(q & (y < -56), dt=-.2); cx, cy, cid = celdas(x, y, 3, 4); L.pon(q & (cx < -2.4 + 3 * np.sin(cy * .19 + v) + 1.6 * np.sin(cy * .5)) & (cy > -40 - 14 * azar(np.floor(cx / 3), v)) & (cid > .16), 'musgo', None, dt=.06); [L.pon(L.linea([(0, -52), (s * 20, -70)], 4), 'corteza', 4) for s in (-1, 1)]
    m = ('hojaO', 'hoja', 'hojaO')[v]; F = ((-24, -66, 19, -.08), (24, -68, 18, -.12), (0, -72, 21, -.03), (-20, -88, 20, 0), (20, -89, 19, -.05), (0, -98, 21, .02), (-10, -114, 16, .03), (9, -115, 15, 0))
    for i, (a_, b_, R, dt) in enumerate(F): lobulo(L, a_, b_, R, m, 40 + v * 10 + i, 12 + i * 2, dt, 3.5)
    return L
def ojitos(f, noche=False):  # algo mira desde lo oscuro
    L = Lienzo(16, 8, 8, 4); L.suave = True
    if f < 2:
        for s in (-1, 1): L.pon(L.r(s * 3.2, 0, 2, 2.4 if f == 0 else .9) < 1, 'luzv', 1, tono=3, luz=True); L.pon(L.r(s * 3.2 + .4, 0, .8, 1.7 if f == 0 else .5) < 1, 'negro', 2, tono=0, luz=True)
    else: L.pon(L.r(0, 0, .6) < 1, 'noche', 0, tono=0)
    return L
CRIA = {  # criaturas: conejo-hoja, erizo de moras, hongo caminante y polilla de luna
 'conejo': (['.a...a..\nabo.abo.\nabo.abo.\n.aaaaa..\naaaaaaa.\nakaaaka.\naaappaa.\n.wwwww..\n.a...a..', '........\n.a...a..\nabo.abo.\n.aaaaa..\naaaaaaa.\nakaaaka.\naaappaa.\naawwwaa.\naa...aa.', '.a...a..\nabo.abo.\nabo.abo.\n.aaaaa..\nakaaaka.\naaappaa.\n.wwwww..\na.....a.\n........'], {'a': ('miel', 3), 'b': ('hoja', 3), 'o': ('hoja', 2), 'k': ('negro', 0), 'p': ('rosa', 2), 'w': ('crema', 4)}),
 'erizo': (['..o.o.o...\n.oOoOoOo..\noOmOoOmOo.\noOoOoOoaa.\noOoOoaakaa\n.oOoaaaaap\n..a.a.a...', '..........\n..o.o.o...\n.oOoOoOo..\noOmOoOmaa.\noOoOoaakaa\noOoOaaaaap\n.a.a..a...', '..o.o.o...\n.oOmOoOo..\noOoOoOmOo.\noOmOoOoOo.\noOoOoOoOo.\n.oOoOoOo..\n..........'], {'o': ('nogal', 2), 'O': ('nogal', 3), 'a': ('crema', 3), 'k': ('negro', 0), 'p': ('negro', 1), 'm': ('coral', 3)}),
 'honguito': (['..rrrr..\n.rwrrrr.\nrrrrwrrR\nrwrrrrRR\n.cccccc.\n.ckcckc.\n.cccccc.\n..c..c..', '........\n..rrrr..\n.rwrrwr.\nrrrrrrrR\n.cccccc.\n.ckcckc.\n.cccccc.\n.c....c.', '..rrrr..\n.rwrrrr.\nrrrrwrrR\nrwrrrrRR\n.cccccc.\n.ccccccc\n.cccccc.\n...c.c..'], {'r': ('lila', 3), 'R': ('lila', 2), 'w': ('blanco', 4), 'c': ('crema', 3), 'k': ('negro', 0)}),
 'polilla': (['aa......aa\nabba..abba\nabcba.bcba\n.abbwwbba.\n..abkkba..\n.abbwwbba.\n.aa.ww.aa.', '..........\n.aa....aa.\n.aba..aba.\n.abbwwbba.\n..abkkba..\n..abwwba..\n....ww....', '..........\n..........\n..aa..aa..\n..abwwba..\n..abkkba..\n..abwwba..\n...aww.a..'], {'a': ('magia', 3, 1), 'b': ('magia', 4, 1), 'c': ('sol', 4, 1), 'w': ('blanco', 4, 1), 'k': ('negro', 0, 1)}),

 'rana': (['..s.s.s..\n..sssss..\n.gg.g.gg.\ngwkgggwkg\nggggggggg\ngGllrllGg\n.Gg...gG.\ngg.....gg', '.........\n..s.s.s..\n..sssss..\n.gg.g.gg.\ngwkgggwkg\nggggggggg\ngGllrllGg\nggG...Ggg', '..s.s.s..\n..sssss..\n.gg.g.gg.\ngkwgggkwg\nggggggggg\n.GllrllG.\n.gG...Gg.\ng.......g'], {'g': ('hoja', 3), 'G': ('hoja', 2), 'l': ('crema', 4), 'r': ('coral', 3), 's': ('sol', 3), 'w': ('blanco', 4), 'k': ('negro', 0)}),
 'mapache': (['.m....m....\n.mMMMMm..mm\nmMMMMMMm.Mm\nkkwkkwkk.mm\nMkkcckkM.M.\n.cckkcc.mm.\n..MMMMMMm..\n.sMMMMMM...\n..k..k.k...', '...........\n.m....m....\n.mMMMMm..mm\nmMMMMMMm.Mm\nkkwkkwkk.mm\nMkkcckkM.M.\n.cckkccMmm.\n.sMMMMMMM..\n..k..k.k...', '.m....m....\n.mMMMMm.mm.\nmMMMMMMm.Mm\nkkwkkwkk.mm\nMkkcckkM.M.\n.cckkcc.mm.\n..MMMMMMm..\n.sMMMMMM...\n.k..k..k...'], {'m': ('bordillo', 2), 'M': ('bordillo', 3), 'k': ('negro', 1), 'w': ('blanco', 4), 'c': ('crema', 4), 's': ('sol', 4)}),
}
DORADO = {'conejo': 'a', 'erizo': 'oO', 'honguito': 'rR', 'polilla': 'ab', 'rana': 'gG', 'mapache': 'mM'}  # una de cada veinte sale así
for k, l in DORADO.items(): CRIA[k + 'R'] = (CRIA[k][0], {**CRIA[k][1], **{a: (('sol' if k != 'rana' else 'lila'), CRIA[k][1][a][1], *CRIA[k][1][a][2:]) for a in l}})
def cria(k, f, noche=False): g, p = CRIA[k]; g = g[f]; r = g.split('\n'); L = Lienzo(16, 14, 8, 11); L.sella(g, -len(r[0]) // 2, -len(r), p if k[:7] == 'polilla' else {a: b[:2] for a, b in p.items()}); return L
def huellas(k, noche=False):  # rastro en el suelo: patitas, tres dedos o babita
    L = Lienzo(14, 12, 7, 6); L.suave = True; g = {'conejo': 'a.a.\na.a.\n....\n.a..\n....\n..a.', 'erizo': 'a..a\n....\n.a..a', 'gallina': 'a.a.a\n.aaa.\n..a..\n..a..', 'honguito': 'aa.\naa.\n...\n.aa\n.aa', 'polilla': 'a...a\n..a..\na....\n...a.', 'rana': 'a.a.a\n.a.a.\n.....\n.aaa.', 'mapache': 'a.a.a\n.aaa.\n.aaa.'}[k]; noche or k == 'polilla' or L.sella(g, -2, -2, {'a': ('hojarasca', 0)}); L.sella(g, -2, -3, {'a': ('magia', 3 + (k == 'polilla'), 1) if noche or k == 'polilla' else ('crema', 3)}); return L
def muelle(noche=False):  # tablas sobre la laguna para pescar, con su caña
    L = Lienzo(62, 44, 34, 24); x, y = L.x, L.y; [L.pon(L.caja(a - 1.6, 2, a + 1.6, 13), 'corteza', 0, tono=1) for a in (-26, -8, 12)]; q = L.caja(-30, -11, 26, 8); tablas(L, q, 5.4, 'miel', 4, 5, 'x', .12); L.pon(q & (y > 5.6), 'madera', 3, tono=1); [L.pon(L.caja(a - 2, -14, a + 2, -8), 'corteza', 7) for a in (-28, 24)]; L.pon(L.linea([(-24, -4), (-30, -17)], 1.4), 'madera', 9); L.hilo([(-30, -17), (-33, -8), (-33, 14)], 'blanco', 3); L.pon(L.r(-16, -2, 4.4, 3) < 1, 'hierro', 9, tono=np.where(y < -3, 3, 2)); L.pon(L.r(-16, -3.4, 3.4, 1.8) < 1, 'agua', 10, tono=2); return L
def setas(v=0, noche=False):  # racimos que de noche prenden: 0 paraguas, 1 campanitas, 2 repisa baja
    L = Lienzo(34, 34, 17, 29); x, y = L.x, L.y; T = (((-6, 0, 15, 6.4), (5, 1.4, 10, 5), (0, 2.6, 6, 3.4)), ((-7, 0, 9, 3.6), (-1, 1.6, 14, 4), (6, 0, 10, 3.6), (10, 2.4, 5, 2.6)), ((-5, 1, 6, 7), (7, 2, 4, 5)))[v]
    for i, (X, Y, h, r_) in enumerate(T):
        L.pon(L.linea([(X, Y), (X + .8 * math.sin(i * 2 + v), Y - h)], 2.2 if r_ > 3.8 else 1.7), 'crema', 4 + i * 3, tono=np.where(x < X, 3, 2)); al = r_ * (.8 if v != 1 else 1.1); d = L.r(X, Y - h, r_, al); q = (d < 1) & (y < Y - h + (.8 if v != 1 else 1.6)); m = 'azul' if (i + v) % 2 == 0 else 'lila'
        L.pon(q, 'magia' if noche else m, 6 + i * 3, tono=np.where(y > Y - h - .4, 2, np.where(x - X + (y - Y + h) * .9 < -r_ * .5, 4, 3)) if noche else np.where(x - X + (y - Y + h) * .9 < -r_ * .5, 4, np.where(x < X + r_ * .4, 3, 2)), luz=noche)
        if r_ > 3.8: [L.pon((L.r(X + a * r_, Y - h - b * al, 1.05) < 1) & q, 'blanco', 9 + i * 3, tono=4, luz=noche) for a, b in ((-.3, .62), (.42, .4))]
    return L
def menhir(v=0, noche=False):  # piedra parada con una runa que respira
    L = Lienzo(36, 58, 18, 51); x, y = L.x, L.y; g = (-5, 6)[v]; M = L.en(0, 0, g); q = M.poli((-9, 2), (-10, -20), (-7, -38), (-1, -43), (6, -39), (9, -22), (10, 2)) & (y < 2.4); u = np.maximum(np.abs(M.x + 1.4) / 9.5, np.abs(M.y + 20) / 24); L.pon(q, 'bordillo', 4 + (1 - np.maximum(u, .56)) * 15, dt=-.03); L.pon(q & (np.abs(M.x - 3 - np.sin(M.y * .3)) < .45) & (M.y < -8) & (M.y > -24 - v * 6), dt=-.2); cx, cy, cid = celdas(x, y, 3.1, 5 + v); L.pon(q & ((cy > -7 + 3 * np.sin(cx * .6)) | (cy < -36 + 3 * np.sin(cx)) & (cid > .3)), 'musgo', None, dt=.08); follaje(L, [(-9, 0, 4), (9, 1, 3.4)], 'musgo', 3 + v, 2.7, 16); L.borra(y > 3.4)
    L.sella(('..a..\n.a.a.\na...a\n.a.a.\n..a..\n..a..\n.aaa.', '.aaa.\na...a\na.a.a\na...a\n.aaa.\n..a..\naaaaa')[v], -3 - v, -31, {'a': ('magia', 3, 1) if noche else ('magia', 2)}); return L
def frente(v=0, noche=False):  # hojas grandes casi negras, pegadas a la cámara
    L = Lienzo(150, 70, 75, 66); L.suave = True; rng = np.random.default_rng(30 + v)
    for i in range(17):
        X, a, l = rng.uniform(-62, 62), rng.uniform(-48, 48), rng.uniform(26, 50) * (1 - .25 * abs(i - 8) / 8); M = L.en(X, 6, a); u = np.clip(-M.y / l, 0, 1); an = 5.4 * np.sin(np.clip(u * .96 + .04, 0, 1) * math.pi) ** .7; q = (np.abs(M.x) < an) & (M.y < 0) & (M.y > -l); L.pon(q, 'hojaO', i, tono=np.where(np.abs(M.x) < .5, 0, np.where(M.x < 0, 1, 0)))
    return L
import cosas as C
def rompe(f, i): return lambda n: [f(), C.grieta(f(), i + 2), C.grieta(C.grieta(f(), i + 2), i + 22, 4)]
SPR = {'arbolon': lambda n: [arbolon(n)], 'ojosArbol': lambda n: [ojos_arbol(f, n) for f in range(4)], 'buho': lambda n: [buho(f, n) for f in range(3)],
 'casaHongo': lambda n: [casa_hongo(n)], 'cascada': lambda n: [cascada(f, n) for f in range(6)], 'espada': lambda n: [espada(f, n) for f in range(2)], 'madrigueras': lambda n: [madrigueras(n)],
 'baranda': lambda n: [baranda(0, n)], 'arcoPlaza': lambda n: [arco_plaza(n)], 'arcoNido': lambda n: [arco_nido(n)], 'cartelRecords': lambda n: [cartel_records(n)], 'columpio': lambda n: [columpio(f, n) for f in range(5)],
 **{'pastoAlto%d' % v: (lambda n, v=v: [pasto_alto(v, f, n) for f in range(4)]) for v in range(3)}, 'troncoHueco': lambda n: [tronco_hueco(n), tronco_hueco(n, 1)], 'red': lambda n: [red_caza(f, n) for f in (0, 1)], 'escondite': lambda n: [escondite(n)], 'jaula': lambda n: [jaula(f, n) for f in (0, 1)], 'farolRama': lambda n: [farol_rama(n)], 'tocon': lambda n: [tocon(n)],
 **{'arbolAlto%d' % v: (lambda n, v=v: [arbol_alto(v, n)]) for v in range(3)}, 'ojitos': lambda n: [ojitos(f, n) for f in range(3)], **{k: (lambda n, k=k: [cria(k, f, n) for f in range(3)]) for k in CRIA}, **{'huella_' + k: (lambda n, k=k: [huellas(k, n)]) for k in ('conejo', 'erizo', 'gallina', 'honguito', 'polilla', 'rana', 'mapache')}, 'muelle': lambda n: [muelle(n)], 'fogon': lambda n: [fogon(f, n) for f in range(4)],
 **{'setas%d' % v: (lambda n, v=v: [setas(v, n)]) for v in range(3)}, 'menhir0': lambda n: [menhir(0, n)], 'menhir1': lambda n: [menhir(1, n)], 'frente0': lambda n: [frente(0)], 'frente1': lambda n: [frente(1)],
 'pino0': lambda n: [pino(96, 50, 'hojaO', 3)], 'pino1': lambda n: [pino(76, 42, 'hojaO', 8, 5)], **{'roca%d' % v: (lambda n, v=v: [roca(*((26, 20), (18, 13), (36, 27))[v], 'bordillo', 'musgo', 3 + v * 4)]) for v in range(3)}, **{'helecho%d' % v: (lambda n, v=v: [helecho('musgo' if v else 'hoja', 2 + v, (13, 10, 16)[v])]) for v in range(3)},
 'junco0': lambda n: [junco(1)], 'junco1': lambda n: [junco(4, 5, 15)], 'nenufar0': lambda n: [nenufar()], 'nenufar1': lambda n: [nenufar('lila', 2, 8)], 'nenufar2': lambda n: [nenufar(None, 3, 5)], 'mata0': lambda n: [C.arbusto('hojaO', 8)], 'mata1': lambda n: [C.arbusto('hoja', 5, 'lila')], 'hongoSalto': lambda n: [C.hongo_salto(f, n) for f in range(3)],
 'humo': lambda n: [C.humo(f) for f in range(6)], 'colmena': rompe(C.colmena, 3), 'farolViejo': rompe(C.farol_viejo, 5), 'cajon': rompe(C.cajon_fruta, 0)}
PESADOS = ['arbolon']
AX, AY = ARBOL
COSAS = [('cascada', 146, 186), ('arbolon', AX, AY), ('ojosArbol', AX, AY + 1, {'dy': -83, 'n': 1, 's': 1}), ('buho', AX + 38, AY + 1, {'dy': -29, 's': 1}), ('casaHongo', 562, 217), ('madrigueras', 232, 215), ('arcoPlaza', 44, 224), ('arcoNido', 668, 224), ('cartelRecords', 284, 247), ('columpio', 492, 226),
 ('espada', ISLA[0], ISLA[1] - 3), ('muelle', 658, 398, {'z': 380}), ('tocon', 604, 316), ('fogon', 440, 254), ('menhir0', 270, 297), ('menhir1', 474, 297), ('baranda', 174, 250), ('baranda', 174, 284, {'m': 1}),
 ('pastoAlto0', 100, 414), ('pastoAlto1', 120, 428), ('pastoAlto2', 84, 432), ('pastoAlto0', 188, 396), ('pastoAlto2', 206, 408), ('pastoAlto1', 130, 474), ('pastoAlto0', 152, 484), ('pastoAlto1', 396, 418), ('pastoAlto0', 416, 428), ('pastoAlto2', 436, 414),
 ('troncoHueco', 206, 474, {'f': 1}), ('troncoHueco', 446, 340, {'m': 1}), ('red', 262, 404), ('hongoSalto', 236, 384), ('hongoSalto', 290, 420), ('escondite', 62, 494), ('jaula', 152, 446), ('jaula', 382, 402, {'f': 1}),
 *[('huella_conejo', X, Y, {'z': 0, 's': 1}) for X, Y in ((214, 236), (204, 252), (146, 262), (126, 273), (117, 291), (117, 311), (123, 331), (131, 351), (137, 371), (143, 389), (147, 408))], *[('huella_gallina', X, Y, {'z': 0, 's': 1, 'm': 1}) for X, Y in ((636, 250), (616, 262), (640, 290), (654, 312))], *[('huella_erizo', X, Y, {'z': 0, 's': 1}) for X, Y in ((410, 330), (420, 316), (430, 302))],
 ('farolRama', 108, 250), ('farolRama', 222, 298, {'m': 1}), ('farolRama', 518, 294), ('farolRama', 66, 346), ('farolRama', 352, 418), ('farolRama', 468, 458, {'m': 1}), ('farolRama', 642, 474),
 ('setas0', 118, 210), ('setas1', 128, 214), ('setas0', 414, 220), ('setas1', 246, 322), ('setas2', 352, 340), ('setas1', 604, 372), ('setas2', 545, 378), ('setas0', 684, 346), ('setas2', 694, 352), ('setas0', 332, 494), ('setas1', 318, 498), ('setas0', 598, 508),
 ('roca2', 98, 198), ('roca0', 192, 198), ('roca1', 116, 204), ('roca1', 128, 106, {'z': 187, 's': 1}), ('roca1', 167, 108, {'z': 187, 's': 1, 'm': 1}), ('mata0', 116, 104, {'z': 187, 's': 1}), ('mata0', 180, 108, {'z': 187, 's': 1}), ('roca1', 210, 330), ('roca0', 440, 372), ('roca1', 456, 376), ('roca2', 694, 424), ('roca0', 306, 334), ('roca1', 356, 392), ('roca0', 28, 400), ('roca1', 470, 502), ('roca2', 560, 516), ('roca1', 400, 298),
 ('helecho0', 24, 262), ('helecho2', 70, 210), ('helecho1', 288, 228), ('helecho2', 324, 234), ('helecho1', 208, 288), ('helecho0', 130, 300), ('helecho2', 36, 322), ('helecho1', 250, 348), ('helecho0', 414, 306), ('helecho2', 560, 306), ('helecho1', 658, 300), ('helecho0', 700, 268), ('helecho2', 280, 470), ('helecho0', 370, 486), ('helecho1', 392, 456), ('helecho2', 440, 500), ('helecho0', 500, 512), ('helecho1', 640, 508), ('helecho2', 694, 470), ('helecho0', 104, 504), ('helecho1', 236, 504), ('helecho0', 598, 236), ('helecho2', 516, 236), ('helecho0', 372, 366),
 ('junco0', 466, 366), ('junco1', 482, 354), ('junco0', 506, 450), ('junco1', 526, 456), ('junco0', 612, 454), ('junco1', 632, 448), ('junco0', 672, 372), ('junco1', 196, 212), ('junco1', 104, 216), ('nenufar1', 606, 414, {'z': 380, 's': 1}), ('nenufar0', 624, 404, {'z': 380, 's': 1}), ('nenufar2', 592, 426, {'z': 380, 's': 1}), ('nenufar0', 500, 372, {'z': 340, 's': 1}), ('nenufar2', 516, 364, {'z': 340, 's': 1}), ('nenufar1', 640, 368, {'z': 340, 's': 1}),
 ('arbolAlto1', 640, 172), ('arbolAlto0', 706, 190), ('arbolAlto2', 476, 172), ('arbolAlto0', -10, 404), ('arbolAlto2', -8, 530), ('arbolAlto1', 726, 398, {'m': 1}), ('arbolAlto0', 724, 530, {'m': 1}), ('pino1', 520, 176), ('pino0', 602, 174), ('pino1', 256, 178), ('pino0', 286, 170), ('pino1', 710, 338), ('pino1', 22, 372),
 ('mata0', 260, 188), ('mata1', 502, 192), ('mata0', 612, 190), ('mata1', 86, 226), ('mata0', 712, 236), ('mata0', 4, 240),
 *[(k, X, Y, o) for k, X, Y, o in (('mata0', 78, 526, {}), ('mata1', 104, 531, {}), ('roca0', 176, 528, {}), ('mata1', 200, 531, {'m': 1}), ('mata0', 226, 527, {}), ('mata0', 296, 532, {}), ('mata1', 388, 527, {'m': 1}), ('mata0', 414, 531, {}), ('roca1', 444, 526, {}), ('mata1', 522, 531, {}), ('mata0', 596, 530, {}), ('mata0', 624, 526, {'m': 1}), ('mata1', 650, 531, {}))], ('frente0', 30, 536, {'z': 900, 's': 1}), ('frente1', 690, 538, {'z': 900, 's': 1}), ('frente1', 340, 550, {'z': 900, 's': 1}),
 ('colmena', 26, 300), ('farolViejo', 506, 244), ('cajon', 612, 230),
 ('conejo', 168, 424, {'d': 1}), ('conejo', 244, 232, {'d': 1, 'm': 1}), ('erizo', 420, 334), ('honguito', 330, 316, {'n': 1}), ('honguito', 118, 456, {'n': 1}), ('polilla', 260, 380, {'n': 1, 'dy': -14, 's': 1}), ('polilla', 560, 300, {'n': 1, 'dy': -18, 's': 1}), ('polilla', 90, 380, {'n': 1, 'dy': -12, 's': 1}),
 *[('ojitos', X, Y, {'z': 1, 's': 1, **o}) for X, Y, o in ((300, 150, {}), (584, 151, {}), (244, 146, {'n': 1}), (452, 152, {'n': 1}), (528, 145, {'n': 1}), (668, 150, {'n': 1}))], *[('ojitos', X, Y, {'z': 901, 's': 1, 'n': 1}) for X, Y in ((34, 506), (694, 506), (352, 514))]]
CAL, CEL, MAG = '#ffcf87', '#7fe6ff', '#e79aff'
LUCES = {'arbolon': [[0, -8, 74, CEL, 1], [-128, -84, 40, CAL, .9], [-86, -74, 40, CAL, .9], [92, -82, 40, CAL, .9], [134, -76, 40, CAL, .9], [0, -150, 90, MAG, .5]], 'casaHongo': [[-3, -4, 56, CAL, 1], [18, -20, 34, CAL, .7], [-33, -28, 34, CAL, .7], [0, -70, 64, CEL, .5]], 'madrigueras': [[-2, -12, 66, CAL, 1]], 'farolRama': [[14, -18, 46, CEL, 1]], 'tocon': [[0, -16, 44, CAL, .9]], 'fogon': [[0, -14, 64, CAL, 1], [16, -48, 34, CAL, .8], [0, -22, 30, '#b8f08a', .5]], 'arcoPlaza': [[-35, -58, 46, CAL, .9], [35, -58, 46, CAL, .9]], 'arcoNido': [[0, -64, 54, CAL, .9]],
 'espada': [[0, -18, 54, '#a9f2ff', .95]], 'setas0': [[0, -8, 26, CEL, .8]], 'setas1': [[0, -6, 24, CEL, .8]], 'setas2': [[0, -4, 22, CEL, .7]], 'hongoSalto': [[0, -10, 34, CEL, .8]], 'polilla': [[0, -14, 30, CEL, .8]], 'menhir0': [[0, -22, 28, CEL, .7]], 'menhir1': [[0, -22, 28, CEL, .7]]}
EX = {'cielo': 80, 'luna': [572, 34], 'niebla': [150, 210], 'bruma': [.12, .42], 'alba': .42, 'vineta': [.3, .34], 'humos': [['casaHongo', 25, -106, 'humo'], ['madrigueras', -22, -46, 'humo'], ['madrigueras', 19, -52, 'humo'], ['fogon', 19, -22, 'humo']], 'caen': {'en': [[262, 262, 130, 130], [372, 290, 210, 150], [480, 262, 120, 130]], 'n': 44, 'col': ['#ec9ed2', '#be5cac']}, 'luciernagas': {'n': 64, 'en': [0, 176, 720, 510], 'col': ['#6fe8d8', '#eafff4']},
 'haces': [[492, 140, 38, 232, 62], [54, 176, 62, 246, 54], [300, 224, 30, 90, 26]], 'hazCol': '#bff2d8', 'anima': {'cascada': [9, list(range(6))], 'columpio': [4, [0, 1, 2, 1, 0, 3, 4, 3], 1], 'fogon': [5, [0, 1, 2, 3]], 'pastoAlto0': [2.4, [0, 1, 2, 3], 1], 'pastoAlto1': [2.4, [0, 1, 2, 3], 1], 'pastoAlto2': [2.4, [0, 1, 2, 3], 1], 'ojosArbol': [.5, [0, 0, 1, 0, 3, 0, 2, 0, 0, 3]], 'buho': [.6, [0, 0, 2, 1, 0, 2]], 'ojitos': [1.4, [0, 0, 0, 1, 2, 2, 0, 0, 1, 0], 1], 'conejo': [2, [0, 0, 1, 0, 2, 0], 1], 'erizo': [1.6, [0, 1, 0, 2], 1], 'honguito': [4, [0, 1, 2, 1], 1], 'polilla': [7, [0, 1, 2, 1], 1]}}
