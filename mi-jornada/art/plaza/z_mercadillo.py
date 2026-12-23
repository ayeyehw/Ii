# El Mercadillo nuevo: el muelle al pie del cerro de la Plaza. El faro es una vela, la barcaza-pez duerme de día y abre la boca de noche, los puestos tienen techo de bote y el barco lo construyen entre todos.
import sys, math, numpy as np
from lienzo import *
from piezas import *
import cosas as C
# El ánimo: puerto con neblina. Todo es azul pizarra y tinta; lo claro es la vela y la espuma; el vino va en las telas y el dorado, solo en las luces y en la olla de Panchito. De noche queda negro azulado con oro, y morado adentro de la boca.
tinta(hojarasca='1c1a48 32386a 4c5689 7079a3 a3a8c2', losaD='272a5a 3f477a 5e6896 898fb2 bcc0d0', losaA='23244e 3a4272 57638f 7f8cb0 b2bdd0', bordillo='1c1e4a 343c70 56639a 8a99bf c8d3de', pizarra='0f0f2c 1a1d44 2c3562 4c5a88 8293b4',
      lejos1='6f97b8 8bb0c6 a9c6d2 c8dadb e6ebe2', lejos2='245a86 3a7aa2 5c9aba 88b8cb bcd6da', lejos3='171b46 262f62 3e4c80 62749f 97a9c0', mar='0b1840 122e5c 1c4a7a 3c80a4 a2d6dc', rio='0b1840 122e5c 1c4a7a 3c80a4 a2d6dc',
      nogal='0e0b26 1a183e 2d2b5c 4a4a82 7f80ac', madera='171238 2b2652 48427a 7269a0 aca2c4', miel='2a2048 4c4064 7a6a86 b09aa0 e2d2c0', corteza='17133a 2a2654 454276 6b6a9a a3a3c0', tronco='17133a 2a2654 454276 6b6a9a a3a3c0', albura='2b2a5a 474a80 6d73a4 a0a8c6 d8dce4',
      musgo='0d1b3e 123450 1d5562 3f8078 86b49c', hoja='0e1c42 153a56 22606a 4a8c82 96c0a8', hojaO='0a1434 10294a 18455c 316c72 6a9e92', pasto='0e1c42 153a56 22606a 4a8c82 96c0a8',
      ladrillo='2a0a30 4e1238 7e2044 ac4656 dc8c82', coral='3a0c34 6e1840 a62e4c d8605a f4a88a', brasa='1e0a2e 3e1238 6c1c42 9c3a50 cc7a72', crema='565a8e 8890b8 bac6d8 e6eae4 fffdf0', papel='545a8c 8a92b4 c0c8d2 ebe9da fffbea',
      paja='352c56 665a74 9e8e8e cfbd9e f2e8c8', oro='4a2040 8c4a34 d28c34 f4c65c fff0b4', cobre='34103a 6e2640 b05046 e08a58 fbce96', rosa='481a54 86326c be5c88 e698a8 f8d6d0', lila='22205c 3e3e8c 6a6cbc 9ea4dc d6dcf4', vidrio='1a3a6e 2c6896 58a0b8 9ed2d2 eafaf0',
      hierro='0e0e28 1e2048 3a4274 6876a2 b0bed0', morado='1a0a3c 3a1870 7034b4 b46ce4 f0c6ff', magia='1c1464 4a34c0 8c74ee c4b6ff f6f0ff', greda='2a1a44 4e3258 80586a b48a80 e2c4a0', celeste='2a4e86 4a7eae 7cb0cc b4d8de eefaf4', carbon='08081e 121230 20224a 3a3f6c 626a94')
W, H, HOR = 720, 520, 92
FARO, BARCAZA, ROSA = (98, 232), (586, 266), (360, 318)
R_ = [(170, 207, 484, 369), (46, 243, 200, 369), (470, 270, 678, 369), (98, 360, 178, 495), (98, 459, 262, 495), (548, 360, 640, 440), (530, 432, 740, 540)]  # el muelle: tablas de 9 px a lo ancho
def piso_(x, y): f = np.floor(y / 9); j, k = (azar(f, 3) - .5) * 6, (azar(f, 8) - .5) * 6; return np.minimum.reduce([np.maximum(np.maximum(a + j - x, x - c - k), np.maximum(b - y, y - d)) for a, b, c, d in R_])  # < 0: sobre las tablas; las puntas salen disparejas
def frente_(x, y, p):  # cuánto más abajo del canto está un punto (99: no es el frente)
    v = np.full(x.shape, 99.)
    for a, b, c, d in R_: v = np.where((x > a + 1) & (x < c - 1) & (y >= d) & (y < d + 15) & ~p, np.minimum(v, y - d), v)
    return v
def sol(x, y): return np.maximum(1.26 - np.hypot((x - 352) / 258, (y - 312) / 78), .98 - np.hypot((x - 588) / 104, (y - 322) / 42))  # un charco grande de luz en la rosa y otro frente a la barcaza
OSCUROS = [(200, 216, 60, 12), (450, 216, 60, 12), (300, 212, 60, 9), (420, 212, 60, 9), (588, 274, 112, 12), (98, 250, 66, 12), (48, 330, 26, 60), (676, 340, 26, 50), (138, 480, 60, 30), (640, 502, 96, 26)]
def sombra_(x, y): return np.maximum.reduce([np.clip(1.5 - np.hypot((x - a) / rx, (y - b) / ry) * 1.05, 0, 1.2) for a, b, rx, ry in OSCUROS])
LUZ = [(220, 0, 500, 220)]; AGUA = 1; MANCHAS = None
def rayitas(x, y, cw, ch, p, largo, seed):  # brillos acostados del agua: una rayita de un píxel de alto por casilla, solo en algunas
    j = np.floor(y / ch); X = x + azar(j, seed) * cw; i = np.floor(X / cw); l = largo * (.35 + .65 * azar(i, j, seed + 2)); u = X - i * cw - azar(i, j, seed + 3) * np.maximum(cw - l, 0); return (u > 0) & (u < l) & (y - j * ch < 1) & (azar(i, j, seed + 1) < p)
def mar(L, x, y, q, p, v):
    if L.ag is None: L.ag = np.zeros(x.shape, np.uint8)
    n = ruido(x / 4.4, y, 8, 5) * .62 + ruido(x / 3.2, y, 4.4, 6) * .38 - .5; yy = y + n * np.clip((y - HOR) * .55, 2, 30); t = np.where(yy < 97, 4, np.where(yy < 107, 3, np.where(yy < 124, 2, np.where(yy < 148, 1, 0)))); L.pon(q, 'lejos2', -6, tono=t)
    m = q & (yy > 172); bajo = piso_(x - 3, y - 17) < 0; bajo2 = piso_(x - 6, y - 32 + n * 16) < 0; tm = np.where(yy < 204, 2, np.where((n > .1) & (y > 210), 2, 1)); tm = np.where(bajo, 0, np.where(bajo2, np.minimum(tm, 1), tm)); L.pon(m, 'mar', -6, tono=tm)
    for a, b, rx, ry in ((98, 242, 78, 15), (588, 274, 118, 16)): s = q & (np.hypot((x - a) / rx, (y - b) / ry) < 1 + n * .4); L.pon(s, 'mar', -6, tono=0)
    s = q & rayitas(x, y, 34, 6, .34, 17, 11); L.pon(s & (y < 170), 'lejos2', -6, tono=np.clip(t + 1, 0, 4)); L.pon(s & (y >= 170) & (y < 214), 'lejos2', -6, tono=0); s = s & (y >= 214) & ~bajo; L.pon(s, 'mar', -6, tono=np.where(tm > 1, 3, 2))
    ca = np.clip(1.15 - np.abs(x - 190 - np.sin(y / 9) * 3) / (9 + (y - HOR) * .3), 0, 1) * (x < 236); L.pon(q & (y < 214) & rayitas(x, y, 15, 4, ca * .74, 9, 31), 'lejos1', -6, tono=4)  # el camino de luz sobre el mar
    L.pon(q & (y > 384) & ~bajo2 & rayitas(x, y, 46, 7, .16, 10, 41), 'mar', -6, tono=4); L.ag[q] = 1
def lomas(L, x, y, noche):  # tierra lejana, bajita, y dos velas perdidas en el horizonte
    if y.max() < 60 or y.min() > HOR + 4: return
    for c, w, h, mt, t in ((30, 96, 12, 'lejos1', 1), (-14, 82, 19, 'lejos1', 0), (150, 40, 4, 'lejos1', 2), (690, 104, 13, 'lejos1', 1), (742, 88, 24, 'lejos1', 0), (540, 34, 4, 'lejos1', 2)):
        r = HOR + 1 - h * np.clip(1 - ((x - c) / w) ** 2, 0, 1) ** .8 - 1.6 * np.sin(x / 7 + c) * (h > 6) * np.clip(1 - np.abs(x - c) / w, 0, 1); L.pon((y > r) & (y < HOR + 1) & (np.abs(x - c) < w), mt, -5, tono=t)
    for X, h in ((206, 9), (514, 7), (62, 6)): L.pon(L.poli((X, HOR - h), (X + h * .62, HOR - 1.4), (X, HOR - 1.4)), 'papel', -4, tono=3); L.pon(L.poli((X - .8, HOR - h * .8), (X - .8, HOR - 1.4), (X - h * .4, HOR - 1.4)), 'papel', -4, tono=2); L.pon(L.caja(X - h * .5, HOR - 1.4, X + h * .6, HOR + .6), 'lejos3', -4, tono=2)
    if noche: L.pon(L.caja(702, 78, 703, 79) | L.caja(24, 86, 25, 87) | L.caja(40, 87, 41, 88), 'luzv', -4, tono=3, luz=True)
def cerro_(x, y):  # > 0: roca del cerro
    e = lambda s: 5 * np.floor(ruido(y, y * 0, 13, s) * 3.2) - 5 + 1.6 * np.sin(y / 5 + s); k = np.clip((212 - y) / 172, 0, 1.2); return np.minimum(np.minimum(x - (228 + 62 * k ** 1.35 + e(3)), (492 - 62 * k ** 1.35 + e(9)) - x), y - (40 + 2.4 * np.sin(x / 9) + 5 * np.floor(ruido(x, x * 0, 17, 5) * 2)))
PENAS = [(248, 196, 26, 24, 4), (284, 200, 22, 30, 7), (318, 196, 20, 34, 3), (262, 160, 24, 26, 1), (300, 158, 22, 30, 5), (330, 150, 18, 34, 0), (284, 122, 22, 26, 2), (314, 112, 20, 26, 4), (300, 82, 22, 24, 1), (330, 78, 18, 30, 3), (316, 54, 24, 18, 4), (472, 196, 26, 24, 5), (436, 200, 22, 30, 7), (402, 196, 20, 34, 3), (458, 160, 24, 26, 2), (420, 158, 22, 30, 5), (390, 150, 18, 34, 0), (436, 122, 22, 26, 1), (406, 112, 20, 26, 4), (420, 82, 22, 24, 2), (390, 78, 18, 30, 3), (404, 54, 24, 18, 4)]
def cumbre(L, x, y, noche):  # allá arriba está la Plaza: el reloj, las copas, el techo de la fragua y sus luces
    if y.min() > 60 or x.max() < 280 or x.min() > 440: return
    L.pon(L.caja(384, 14, 398, 48) | L.poli((381, 15), (391, 2), (401, 15)), 'lejos3', -3, tono=np.where(x < 389, 2, 1)); L.pon(L.r(391, 23, 4.6) < 1, 'luzv' if noche else 'crema', -2, tono=3 if noche else 2, luz=noche); L.pon(L.caja(390.5, 20, 391.5, 24) | L.caja(390.5, 23, 394, 24), 'lejos3', -1, tono=0)
    L.pon(L.poli((300, 34), (312, 20), (330, 20), (340, 34)) | L.caja(304, 33, 336, 48) | L.caja(326, 12, 331, 24), 'lejos3', -3, tono=np.where(y < 34, 2, 1)); L.pon(L.caja(312, 37, 316, 42) | L.caja(322, 37, 326, 42), 'luzv' if noche else 'lejos3', -2, tono=3 if noche else 0, luz=noche)
    hojas(L, [(296, 36, 9), (288, 42, 7), (306, 44, 6), (372, 34, 9, 1), (364, 40, 8), (380, 42, 7), (412, 34, 10, 1), (424, 40, 8), (434, 45, 6), (346, 42, 7)], 'lejos3', 7, 3.4, -2, .02, corte=(.1, .5, .86, 1.3))
    for X in (350, 370): L.pon(L.caja(X - .5, 36, X + .5, 50), 'lejos3', 1, tono=0); L.pon(L.r(X, 35, 1.8) < 1, 'luzv' if noche else 'vidrio', 2, tono=4 if noche else 3, luz=noche)
def cerro(L, x, y, noche):
    d = cerro_(x, y); q = d > 0
    if not q.any(): return
    z = np.full(x.shape, -99.); top = z.copy(); cx, cy, cid = celdas(x, y, 3.4, 9); zc = z.copy(); tc = z.copy()
    for i, (a, b, rx, ry, h) in enumerate(PENAS):
        t = (azar(i, 3) - .5) * .5
        for X, Y, Z_, T_ in ((x, y, 0, 0), (cx, cy, 1, 1)):
            u, w = (X - a) / rx + t * (Y - b) / ry, (Y - b) / ry - t * .5 * (X - a) / rx; k = h + 15 - np.maximum(np.maximum(np.maximum(np.abs(u), np.abs(w) * np.where(w < 0, 1., .92)), (np.abs(u) + np.abs(w)) * .74), .34 + .12 * azar(i, 5)) * 17
            if Z_: m = k > zc; zc = np.where(m, k, zc); tc = np.where(m, w, tc)
            else: m = k > z; z = np.where(m, k, z); top = np.where(m, w, top)
    L.pon(q, 'pizarra', 6 + z, dt=-.07 - .14 * np.clip((y - 180) / 30, 0, 1)); m = q & (tc < -.66 + .2 * np.sin(cx * .3)); L.pon(m, 'musgo', 18 + z * .2, tono=np.where(cid > .8, 3, np.where(cid > .3, 2, 1))); L.pon(q & ~m & np.roll(m, int(2.4 * Z), 0), dt=-.2)
    for i in range(10):  # hiedra que cae
        X = 250 + i * 23 + 9 * azar(i, 31); l = 16 + 34 * azar(i, 33); y0 = 60 + 90 * azar(i, 37)
        if 322 < X < 398: continue
        hx, hy, hid = celdas(x, y, 3.1, 70 + i); s = q & (np.abs(hx - X - np.sin(hy * .2 + i) * 1.8) < 3. * np.clip(1.3 - (hy - y0) / l, 0, 1) * (.5 + .7 * azar(np.floor(hy / 5), i))) & (hy > y0) & (hy < y0 + l); L.pon(s, 'musgo', 30, tono=np.where(hid > .7, 3, np.where(hx < X, 2, 1)))
def escalera(L, x, y, noche):  # sube hasta perderse: cada peldaño un poco más angosto y más oscuro que el de abajo
    if y.min() > 210 or x.max() < 310 or x.min() > 410: return
    s = 208 - y; k = 1 - s * .005; i = np.log(np.clip(k, .02, 2)) / math.log(.95); n = np.floor(i); f = i - n; g = .95 ** n; X = np.abs(x - 360); q = (s > 0) & (y > 56); t = np.where(f < .5, 0, np.where(f < .66, 3, 2)) + np.where(n > 15, -1, 0)
    L.pon(q & (X < 27 * g + 1), 'losaA', 14, tono=np.clip(t - ((x - 360) * 1. > 12 * g) * (f >= .5), 0, 4)); b = q & (X >= 27 * g + .5) & (X < 27 * g + 7.5 * np.clip(g, .42, 1)); L.pon(b, 'bordillo', 17, tono=np.where(f > .72, 3, np.where(x < 360, 2, 1)) - (n > 15)); L.pon(q & (X >= 27 * g + 7.5 * np.clip(g, .42, 1)) & (X < 27 * g + 10 * g), 'pizarra', 12, tono=0)
    for j in (4, 10, 16, 22):
        gj = .95 ** j; Y = 208 - (1 - gj) / .005; r = max(1.2, 3 * gj)
        for sx in (-1, 1): Xl = 360 + sx * (27 * gj + 3.4 * gj); L.pon(L.caja(Xl - r * .5, Y - 6 * gj, Xl + r * .5, Y), 'hierro', 22, tono=1); L.pon(L.r(Xl, Y - 6 * gj - r * .8, r) < 1, 'luzv' if noche else 'vidrio', 24, tono=np.where(x < Xl, 4, 3) if noche else np.where(x < Xl, 3, 2), luz=noche)
    L.pon(L.caja(351, 44, 353.4, 60) | L.caja(366.6, 44, 369, 60) | L.caja(349, 43, 371, 47), 'ladrillo', 26, tono=np.where(x < 360, 3, 2)); L.pon(L.r(360, 43, 3) < 1, 'oro', 27, tono=np.where(x + y < 402.5, 4, 3), luz=noche)
def casas(L, x, y, noche):  # donde viven los vecinos: puertas y ventanas redondas en la roca
    if y.min() > 210 or y.max() < 130: return
    luz = 'luzv' if noche else 'vidrio'
    for X, mt in ((272, 'ladrillo'), (448, 'lila')):
        if x.max() < X - 40 or x.min() > X + 40: continue
        L.pon(L.arco(X, 21, 177, 208), 'bordillo', 20, tono=np.where(x + y < X + 184, 3, 2)); q = L.arco(X, 15, 181, 208); L.pon(q, mt, 19, tono=np.where(np.abs((x - X) % 5 - 2.5) < .5, 1, 2)); L.pon(q & (y < 184), dt=-.2); L.pon(L.r(X + 4.4, 196, 1.2) < 1, 'oro', 22, tono=3); L.pon(L.r(X, 187, 2.6) < 1, luz, 21, tono=3, luz=noche)
    for X, Y, r in ((298, 170, 6), (258, 158, 4.6), (424, 172, 6), (466, 160, 4.8), (316, 118, 4), (410, 124, 4.4)):
        if x.max() < X - 10 or x.min() > X + 10: continue
        d = L.r(X, Y, r); L.pon(d < 1.36, 'bordillo', 20, tono=np.where(x + y < X + Y, 3, 1)); L.pon(d < 1, luz, 21, tono=np.where(L.r(X - 1.6, Y - 1.8, r * .5) < 1, 4, 3) if noche else np.where(x + y < X + Y - 1, 2, 1), luz=noche); L.pon((d < 1) & ((np.abs(x - X) < .5) | (np.abs(y - Y) < .5)), 'nogal', 22, tono=1)
def rosa(L, x, y, q):  # la rosa de los vientos, de piedra, embutida en las tablas
    X, Y = x - ROSA[0], (y - ROSA[1]) / .46; r = np.hypot(X, Y) / 82; m = q & (r < 1.05)
    if not m.any(): return
    an = np.degrees(np.arctan2(X, -Y)) % 360; L.pon(m, 'losaD', .2, tono=0); m = q & (r < 1); L.pon(m, 'losaA', .4, tono=np.where(sol(x, y) > .66, 3, 2)); L.pon(m & (r > .85) & (np.abs((an + 5.6) % 11.25 - 5.6) * r < .8), tono=1); L.pon(m & (r > .83) & (r < .865), tono=1); L.pon(m & (r > .985), tono=4)
    for paso, largo, ancho, gi in ((90, .62, .15, 45), (90, .81, .19, 0)):
        a = (an - gi + 45) % 90 - 45; u, w = r * np.cos(np.radians(a)), r * np.sin(np.radians(a)); s = m & (u > 0) & (np.abs(w) < ancho * np.clip(np.where(u < ancho * 1.05, u / (ancho * 1.05), (largo - u) / (largo - ancho * 1.05)), 0, 1)); L.pon(s, 'bordillo', .5, tono=np.where(w < 0, 4, 1) if gi == 0 else np.where(w < 0, 3, 1))
    L.pon(m & (r < .07), 'oro', .6, tono=np.where(X + Y < 0, 4, 3)); L.pon(m & (r >= .07) & (r < .1), 'losaD', .5, tono=0)
def tablones(L, x, y, p):  # tablas largas a lo ancho: la luz las toma enteras, así el charco de sol queda con borde de tabla
    f = np.floor(y / 9); w = y - f * 9; X = x + azar(f, 5) * 84; c = np.floor(X / 84); u = X - c * 84; r = azar(f, c, 7); gx = (np.floor(X / 14) + .5) * 14 - azar(f, 5) * 84; gy = f * 9 + 4.5; s = sol(gx, gy) + (azar(f, np.floor(X / 14), 9) - .5) * .12; o = sombra_(gx, gy) + (azar(f, np.floor(X / 28), 4) - .5) * .2
    t = np.where(o > .86, 0, np.where((s < .16) | (o > .4), 1, np.where(s < .66, 2, 3))); L.pon(p, 'hojarasca', 0, tono=t); L.pon(p & (r > .74) & (t < 4), 'losaD', 0, tono=np.clip(t, 0, 4) - (r > .87) * (t > 0)); j = p & ((w < 1) | (u < 1)); L.pon(j, 'losaD', -.2, tono=np.maximum(t - 1, 0)); L.pon(j & (t == 0), 'nogal', -.2, tono=1)
    L.pon(p & (t > 0) & (np.abs(w - 4.6 - 1.4 * np.sin(x / 23 + f)) < .5) & (azar(np.floor((x + f * 31) / 19), f, 13) > .84), 'losaD', -.1, tono=np.maximum(t - 1, 0)); cl = p & (np.abs(u - 3.5) < .5) & ((np.abs(w - 2.5) < .5) | (np.abs(w - 6.5) < .5)); L.pon(cl & (t > 0), 'hojarasca', 0, tono=t - 1)
def canto(L, x, y, v):  # el frente del muelle: canto de las tablas, viga, pilotes y lo oscuro de abajo
    q = v < 15
    if not q.any(): return
    c = np.floor(x / 24); u = x - c * 24; po = np.abs(u - 12) < 3.2; L.pon(q & (v < 9), 'nogal', -1, tono=0); L.pon(q & (v < 2), 'hojarasca', 0, tono=np.where(azar(np.floor(x / 9), 4) > .3, 3, 2)); L.pon(q & (v >= 2) & (v < 5.4), 'corteza', -.5, tono=np.where(v < 3, 2, 1)); L.pon(q & (v >= 5.4) & po, 'corteza', -.6, tono=np.where(u < 11, 2, 1)); L.pon(q & (v >= 5.4) & (v < 7) & po, tono=0)
    m = q & (v >= 9) & ~po; L.pon(m, 'mar', -4, tono=0); L.ag[m] = 1; e = (azar(c, 6) > .4) & (v > 13) & (np.abs(u - 12) < 5.4); L.pon(q & e, 'mar', -3, tono=4); L.pon(q & (v > 11.4) & (v < 13) & po, 'musgo', -.5, tono=2)
def suelo(L, x, y, noche):
    p = piso_(x, y) < 0; q = (y > HOR) & ~p; v = frente_(x, y, p)
    if q.any(): mar(L, x, y, q, p, v)
    if y.min() < 220: lomas(L, x, y, noche); cumbre(L, x, y, noche); cerro(L, x, y, noche); casas(L, x, y, noche); escalera(L, x, y, noche); p = piso_(x, y) < 0
    if p.any(): tablones(L, x, y, p); rosa(L, x, y, p); o = ~p & (piso_(x, y) < 1.1) & (y > 208) & (v > 20); L.pon(o, 'nogal', -.5, tono=0)
    if q.any(): canto(L, x, y, v)
NUDO, CHARCO, ESPINA, ESTRELLA, HUELLA = '.aaa.\nabbba\nabcba\n.aaa.', ('...aaaaaaa....\n.aabbbbbbaaa..\naabbbdbbbbbbaa\n.aaabbbbbbdaa.\n....aaaaaa....', '..aaaaa...\naabbbdbaa.\n.abbbbbbaa\n...aaaaa..', '....aaaa.........\n.aaabbbbaaaaa....\naabbdbbbbbbbbaaa.\n.aabbbbbbbdbbbbaa\n...aaabbbbbbaaa..\n......aaaaaa.....'), 'a..a.a.a..aa.\naaaaaaaaaaaka\na..a.a.a..aa.', '...a...\n...a...\naaababa\n.abbba.\n.aabaa.\n.a...a.', ('a.a\n.b.', '.a.\nb.a')
SUELTA = 'kkkkkkkkkkkkkkkkkkkkkkkkkk\naaaaaaaaaaaaaaaaaaaaaaaakk\nbbnbbbbbbbbbbbbbbbbbbnbbbk\nbbbbbbccccbbbbbbbbbbbbbbbk\nccccccccccccccccccccccccck\n.kkkkkkkkkkkkkkkkkkkkkkkkk'
def manchas():  # cada marca tiene su causa: agua que chorrea de las redes, el gato que pasó mojado, lo que dejaron las gaviotas
    o = []; ag = {'a': ('mar', 2), 'b': ('mar', 3), 'd': ('mar', 4)}; ago = {'a': ('mar', 1), 'b': ('mar', 2), 'd': ('mar', 3)}
    for X, Y, i, s in ((276, 262, 2, 0), (126, 378, 1, 1), (150, 404, 0, 1), (322, 356, 1, 0), (496, 346, 0, 0), (552, 306, 1, 0), (600, 330, 2, 0), (196, 352, 1, 0), (206, 270, 1, 1), (420, 262, 0, 0), (586, 424, 0, 1), (222, 484, 1, 1), (544, 494, 2, 1)): o.append((CHARCO[i], X, Y, ago if s else ag))
    for X, Y in ((290, 240), (340, 232), (398, 246), (430, 276), (268, 300), (518, 322), (566, 350), (610, 296), (146, 372), (118, 446), (158, 470), (652, 300), (306, 272), (470, 350), (574, 378)): f = Y // 9 * 9 + 2; o.append((NUDO, X, f, {'a': ('hojarasca', 1), 'b': ('losaD', 1), 'c': ('losaD', 0)}))
    px, py = 96, 374  # el gato: del cajón de pescado al muelle, y se devuelve
    for i in range(17): px += 5 + (i % 3) - (i > 8) * 3; py += 1 + 5 * (i > 8) - (i % 2) * 2; o.append((HUELLA[i % 2], int(px), int(py), {'a': ('losaD', 1), 'b': ('losaD', 0)}))
    for X, Y in ((104, 352), (214, 462), (656, 366)): o.append((ESPINA, X, Y, {'a': ('crema', 2), 'k': ('nogal', 1)}))
    for X, Y, m in ((186, 292, 'rosa'), (538, 440, 'rosa')): o.append((ESTRELLA, X, Y, {'a': (m, 2), 'b': (m, 4)}))
    for X, Y in ((192, 280), (598, 360)): o.append((SUELTA, X, Y // 9 * 9 + 1, {'a': ('losaD', 4), 'b': ('losaD', 3), 'c': ('losaD', 2), 'n': ('losaD', 0), 'k': ('nogal', 0)}))  # tabla suelta: abajo se puede esconder algo
    return o
# ---------- la barcaza-pez ----------
DIENTES = [(-67, 12, 5), (-56, 20, 6), (-44, 14, 5), (-31, 25, 7), (-18, 16, 5), (18, 15, 5), (31, 26, 7), (44, 15, 5), (56, 21, 6), (67, 13, 5)]
def diente(L, M, x0, y0, h, w, alt, sube=1):  # colmillo de marfil: punta hacia arriba (sube=1) o hacia abajo (-1)
    t = (y0 - M.y) * sube / h; a = w / 2 * np.clip(1 - t, 0, 1) ** .8; c = x0 + 1.6 * math.sin(x0 * 2.3) * np.clip(t, 0, 1); q = (np.abs(M.x - c) < a) & (t > -.12) & (t < 1); L.pon(q, 'crema', alt, tono=np.where(M.x - c > a * .25, 1, np.where(t < .14, 2, 3)))
def ojo_barca(L, M, ex, ey, r, modo, alt=90):  # escotilla de bronce con párpado de tablas; modo 0 dormido, 1 mira el farol, 2 mira al frente, 3 pestañea
    x, y = M.x, M.y; d = M.r(ex, ey, r); an = (x - ex) + (y - ey); L.pon(d < 1.34, 'oro', alt, tono=np.where(an < -r * .7, 3, np.where(an < r * .5, 2, 1))); L.pon((d < 1.34) & (d > 1.24), tono=1); L.pon((d < 1.06), 'nogal', alt + 1, tono=0)
    for a in range(0, 360, 45): L.pon(M.r(ex + r * 1.17 * math.cos(math.radians(a + 20)), ey + r * 1.17 * math.sin(math.radians(a + 20)), 1.1) < 1, 'oro', alt + 1, tono=4 if a in (180, 225, 270) else 1)
    k = ey + r * (.34 if modo in (0, 3) else -.3) + (x - ex) ** 2 / r * (.18 if modo in (0, 3) else .05) * (-1 if modo in (0, 3) else 1); q = d < 1
    if modo in (1, 2): L.pon(q, 'luzv', alt + 2, tono=np.where(d > .84, 2, 3), luz=True); s = 1 if ex < 0 else -1; px, py = (ex + s * r * .5, ey + r * .3) if modo == 1 else (ex, ey + r * .16); L.pon(q & (M.r(px, py, r * .27) < 1), 'negro', alt + 3, tono=0, luz=True); L.pon(q & (M.r(px - 1.4, py - 1.6, 1.2) < 1), 'luzv', alt + 4, tono=4, luz=True)
    p = q & (y < k); L.pon(p, 'corteza', alt + 6, tono=np.where(np.abs((y - ey) % 5.2 - 2.6) < .5, 1, np.where(x - ex < -r * .25, 3, 2))); L.pon(p & (y > k - 1.6), 'nogal', alt + 7, tono=0)
    if modo in (0, 3): L.pon(q & (y >= k), 'corteza', alt + 4, tono=np.where(y > ey + r * .74, 0, 1))
def barca(noche, abierta, cuadros=(0, 1, 2, 1)):
    def cuadro(b):
        L = Lienzo(266, 246, 133, 212); M = L.en(0, 0, 0, 0, 1, 1 + .011 * b); x, y = M.x, M.y; A = [(-66, 100), (-44, 116), (-20, 122), (4, 118), (28, 122), (50, 114), (70, 98)]; T = [(l * math.sin(math.radians(a)), -84 - l * math.cos(math.radians(a))) for a, l in A]
        an, ro = np.degrees(np.arctan2(x, -(y + 84))), np.hypot(x, y + 84)  # vela del lomo: paños de vino entre espinas
        for i in range(len(A) - 1):
            (a0, l0), (a1, l1) = A[i], A[i + 1]; u = (an - a0) / (a1 - a0); l = l0 + (l1 - l0) * u - 15 * np.sin(np.clip(u, 0, 1) * math.pi) ** .8; q = (u >= 0) & (u < 1) & (ro < l) & (y < -84); L.pon(q, 'ladrillo', 1, tono=np.where(u < .2, 1, np.where(u < .55, 2, 1))); L.pon(q & (ro > l - 2.4), 'ladrillo', 1, tono=np.where(u < .55, 3, 2)); L.pon(q & (u > .84), tono=0); L.pon(q & (np.abs(ro - l0 * .86 - 3 * np.sin(u * 5 + i)) < .6), tono=0)
        for a, b_ in T: L.pon(M.linea([(a * .5, -84 + (b_ + 84) * .5), (a, b_)], 3.2), 'madera', 6, tono=np.where(x - a * (y + 84) / (b_ + 84) < 0, 3, 1)); L.pon(M.r(a, b_, 2.6) < 1, 'oro', 8, tono=2)
        for s in (-1, 1):  # aletas del pecho, como remos de abanico
            F = M.en(s * 88, -50, s * (4 + 4 * b)); pt = [(30, -26), (40, -8), (38, 12), (26, 26)]; X, Y = F.x * s, F.y; a_ = np.degrees(np.arctan2(Y, X)); r_ = np.hypot(X, Y); G = [math.degrees(math.atan2(v, u)) for u, v in pt]; R0 = [math.hypot(u, v) for u, v in pt]
            for i in range(3): u = (a_ - G[i]) / (G[i + 1] - G[i]); l = R0[i] + (R0[i + 1] - R0[i]) * u - 7 * np.sin(np.clip(u, 0, 1) * math.pi); q = (u >= 0) & (u < 1) & (r_ < l) & (X > 0); L.pon(q, 'ladrillo', 2, tono=np.where((u < .5) == (s > 0), 2, 1)); L.pon(q & (r_ > l - 1.8), tono=0 if s > 0 else 1)
            for u, v in pt: L.pon(F.linea([(0, 0), (s * u, v)], 2.8), 'madera', 5, tono=2 if s < 0 else 1)
        r = np.abs(x / 97) ** 2.5 + np.abs((y + 78) / 86) ** 2.5; q = (r < 1) & (y < 3); dome = 44 * np.sqrt(np.clip(1 - r, 0, 1)); w = y + 78 - 19 * (1 - (x / 97) ** 2); f = np.floor(w / 11.5); v = w - f * 11.5  # casco de tablas curvas, montadas una sobre otra
        L.pon(q, 'nogal', 8 + dome + v * .1, dt=(azar(f, 3) - .5) * .1 + .03 - .1 * np.clip((y + 40) / 40, 0, 1)); X = x + azar(f, 5) * 52; c = np.floor(X / 52); jx = X - c * 52; L.pon(q & ((v > 10.4) | (jx < 1)), tono=0); L.pon(q & (v < 1.1) & (y < -60) & (x < 40), tono=3); L.pon(q & (np.abs(jx - 4) < .6) & ((np.abs(v - 3) < .6) | (np.abs(v - 7.4) < .6)), tono=3)
        for X, Y, rx, ry, g in ((-58, -142, 13, 9, -14), (68, -74, 11, 9, 12)):  # parches
            P = M.en(X, Y, g); s = P.caja(-rx, -ry, rx, ry, 1.6); L.pon(s, 'corteza' if X < 0 else 'hierro', 62, tono=np.where((np.abs(P.x) > rx - 1) | (np.abs(P.y) > ry - 1), 1, np.where(P.x + P.y * 1.4 < -4, 3, 2)))
            for i, j in ((-1, -1), (1, -1), (-1, 1), (1, 1), (0, -1), (0, 1)): L.pon(P.r(i * (rx - 2.6), j * (ry - 2.4), .9) < 1, 'nogal', 63, tono=0)
        for X, Y, k in ((-86, -30, 3), (-79, -21, 2.4), (-88, -20, 2.2), (84, -28, 2.8), (79, -18, 2.2), (88, -40, 2), (-82, -40, 1.8)): d = np.where(q, M.r(X, Y, k), 9); L.pon(d < 1, 'albura', 60, tono=np.where(d < .42, 0, np.where(x + y < X + Y, 3, 2)))  # choros y picorocos
        ym = -60 + 26 * (np.abs(x) / 78) ** 2.3; ab = np.abs(x)  # la boca: comisuras hacia abajo
        if abierta:
            yj = -17 + 7 * (ab / 82) ** 2; ym = ym - 6; q = (y > ym) & (y < yj + 2) & (ab < 78); ro = np.hypot(x / 1.5, (y + 24)); nz = (ruido(x, y, 11, 5) - .5) * 9; L.pon(q, 'morado', 40, tono=np.where(ro + nz < 26, 2, np.where(ro + nz < 43, 1, 0)), luz=noche); L.pon(q & (y < ym + 5 + 1.6 * np.sin(x / 4.6)), 'ladrillo', 41, tono=np.where(y < ym + 2.4, 0, 1), luz=noche)
            for Y in (-44, -31):  # repisas con rarezas a los lados
                for s in (-1, 1): L.pon(q & M.caja(min(s * 24, s * 70), Y, max(s * 24, s * 70), Y + 2), 'nogal', 44, tono=np.where(y < Y + 1, 2, 0), luz=noche)
            L.pon(M.r(0, -54, 3.4) < 1, 'magia', 46, tono=4, luz=noche); L.pon(M.linea([(0, -68), (0, -57)], 1), 'nogal', 45, tono=0)
            RAR = [('.aa.\naaaa\nkaka\naaaa\n.aa.', 'crema'), ('.k.\n.a.\naba\naba\naaa', 'magia'), ('a.a\naaa\nkak\n.a.', 'oro'), ('.aa.\nabba\nabka\n.aa.', 'crema'), ('.a.\naba\naba\n.a.', 'magia'), ('aaaa\nabba\naaaa', 'rosa')]
            for i, (X, Y) in enumerate(((-60, -31), (-47, -31), (-33, -31), (30, -31), (44, -31), (57, -31), (-50, -44), (-36, -44), (34, -44), (48, -44))): g, mt = RAR[(i * 5 + 2) % 6]; e = (lambda t: (mt, t, 1)) if noche else (lambda t: (mt, max(t - 1, 0))); L.sella(g, X - 2, Y - len(g.split('\n')), {'a': e(3), 'b': e(4), 'k': ('morado', 0, 1) if noche else ('morado', 0)})
            for X, h, w_ in ((-62, 11, 5), (-48, 19, 6), (-34, 12, 5), (-19, 15, 5), (17, 13, 5), (32, 20, 6), (47, 12, 5), (61, 12, 5)): diente(L, M, X, -66 + 26 * (abs(X) / 78) ** 2.3 + 1, h, w_, 70, -1)
            lb = np.abs(y - ym + 1.4) < 3; L.pon(lb & (ab < 80), 'corteza', 66 + np.sqrt(np.clip(9 - (y - ym + 1.4) ** 2, 0, 9)), dt=.05)
            j = (y > yj) & (y < 5) & (ab < 86 - 2 * np.clip(-y / 9, 0, 9)); w = y - yj; L.pon(j, 'corteza', 74 - (ab / 86) ** 3 * 10, tono=np.where(w < 2.2, 3, np.where(np.abs((w - 2) % 7.4) < 1, 0, np.where(x < -30, 2, np.where(x < 46, 2, 1))))); L.pon(j & (np.abs((x + np.floor(w / 7.4) * 23) % 46) < 1) & (w > 2), tono=0)
            for X, h, w_ in DIENTES: diente(L, M, X * 1.04, -14 + 7 * (abs(X) / 82) ** 2, h * .62, w_, 78)
            an_ = 13 + np.clip((y + 26) / 46, 0, 1) * 6; q = (np.abs(x) < an_) & (y > -27) & (np.hypot(x / 19, np.maximum(y - 16, 0) / 13) < 1); L.pon(q, 'coral', 84, tono=np.where(np.abs(x + 1) < .8, 1, np.where(x < -an_ + 3, 3, np.where(x > an_ - 5, 1, 2)))); L.pon(q & (np.abs((y + 3 * (x / 15) ** 2) % 9) < .8) & (np.abs(x) > 3), tono=1); L.pon(q & (y < -14), 'coral', tono=1)
        else:
            j = (y > ym) & (y < 4) & (np.abs(x / 88) ** 2.6 + np.abs((y + 22) / 42) ** 2.6 < 1); w = y - ym; g = np.floor(w / 10.5); vv = w - g * 10.5; L.pon(j, 'corteza', 62 + 12 * np.sqrt(np.clip(1 - (x / 88) ** 2, 0, 1)), tono=np.where(x < -46, 3, np.where(x < 34, 2, 1))); L.pon(j & (g == 1) & (x < 34), tono=np.where(x < -60, 3, 2)); L.pon(j & (w > 27), tono=np.where(x < -30, 2, 1)); L.pon(j & (vv > 9.4), tono=0); X = x + g * 29 + 9; L.pon(j & (np.abs(X % 58) < 1), tono=0); L.pon(j & (np.abs(X % 58 - 4) < .6) & (np.abs(vv - 4.6) < 1.2), tono=0)
            L.pon((w < 0) & (w > -3.4) & (ab < 80), 'nogal', 61, tono=0); lb = j & (w < 4); L.pon(lb, 'corteza', 76, tono=np.where(w < 1.6, 4, 3) - (x > 20) - (x > 58))
            for X, h, w_ in DIENTES + [(-5, 21, 6), (7, 14, 5)]: diente(L, M, X, -60 + 26 * (abs(X) / 78) ** 2.3 + 2, h, w_, 80)
            for s in (-1, 1): L.pon(M.linea(suave([(s * 78, -35), (s * 85, -29), (s * 83, -22)]), 2), 'nogal', 70, tono=0)
        for ex, ey, r in ((-51, -107, 18), (49, -105, 15)): ojo_barca(L, M, ex, ey, r, 1 if abierta else 0)
        L.pon(M.linea([(-72, -128), (-52, -133), (-34, -128)], 3.4) | M.linea([(35, -127), (50, -130), (66, -123)], 3), 'madera', 92, tono=np.where(y < -129, 3, 1))  # cejas
        L.pon(M.caja(38, -176, 47, -150), 'hierro', 50, tono=np.where(x < 41, 3, np.where(x < 44, 2, 1))); L.pon(M.caja(36, -179, 49, -175), 'hierro', 52, tono=np.where(x < 42, 3, 1))  # cañón de la cocina
        P = suave([(12, -158), (15, -182), (8, -199), (-5, -201), (-11, -190)]); L.pon(M.linea(P, 5), 'madera', 94, tono=np.where(x < 6, 3, 1)); L.pon(M.linea([(12, -160), (15, -176)], 7), 'madera', 95, tono=np.where(x < 12, 3, 1))
        for i in range(13): Y = -187 + i * 6.4; L.pon(M.caja(-12.2 + (i % 2) * .8, Y, -9.8 - (i % 2) * .8, Y + 4.6), 'hierro', 96, tono=3 if i % 2 else 2)
        d = M.r(-11, -92, 12); mt = 'luzv' if noche else 'vidrio'; L.pon(d < 1, mt, 100, tono=np.where(M.r(-15, -96.5, 4) < 1, 4, np.where(d < .8, 3, 2)) if noche else np.where(M.r(-15.5, -97, 3) < 1, 4, np.where(x + y < -106, 3, np.where(x + y < -96, 2, 1))), luz=noche)
        L.pon((d < 1.08) & ((np.abs(y + 92) < .9) | (np.abs(np.abs(x + 11) - 6.6 * np.sqrt(np.clip(1 - ((y + 92) / 12) ** 2, 0, 1))) < .7)), 'hierro', 101, tono=1); L.pon(M.caja(-16, -107, -6, -103, 1) | M.caja(-15, -81, -7, -78, 1), 'oro', 102, tono=np.where(x < -11, 3, 1)); return L
    return [cuadro(b) for b in cuadros]
def mirada():  # los ojos de noche, aparte, para que pestañee y se distraiga
    def cuadro(m): L = Lienzo(150, 60, 75, 134); [ojo_barca(L, L, ex, ey, r, m) for ex, ey, r in ((-51, -107, 18), (49, -105, 15))]; return L
    return [cuadro(m) for m in (1, 2, 3)]
# ---------- el faro: una vela en su palmatoria ----------
CERA = [(-16.5, 70, 6), (-8.5, 36, 5.6), (.5, 54, 6.4), (8.5, 88, 6), (16, 44, 6), (-20.5, 108, 5), (21, 112, 4.6)]
def faro(noche):
    L = Lienzo(168, 214, 78, 196); x, y = L.x, L.y
    for X, Y, rx, ry, t in ((-44, 2, 24, 13, 0), (40, 3, 26, 13, 1), (-4, 6, 34, 11, 2), (62, -2, 15, 10, 3), (-64, 0, 13, 9, 4)): u, v = (x - X) / rx, (y - Y) / ry; k = np.maximum(np.maximum(np.abs(u + v * .2), np.abs(v)), (np.abs(u) + np.abs(v)) * .76); L.pon(k < 1, 'pizarra', 2 + (1 - np.maximum(k, .45)) * 13, dt=-.04 - .16 * (v > .4))  # peñasco
    d = L.r(0, -12, 63, 18); L.pon(d < 1, 'hierro', 9, tono=np.where(d > .88, np.where(x + y * 2 < -20, 4, np.where(x < 24, 3, 2)), np.where(L.r(6, -8, 48, 12) < 1, 2, 1))); L.pon((L.r(0, -8, 63, 18) < 1) & (d >= 1) & (y > -12), 'hierro', 8, tono=np.where(x < -20, 2, np.where(x < 30, 1, 0)))  # palmatoria: plato y asa
    a = L.r(72, -20, 13, 14); L.pon((a < 1) & (a > .56), 'hierro', 10, tono=np.where(x + y < 46, 3, np.where(a > .8, 1, 2)))
    L.pon((np.abs(x) < 28) & (y > -34) & (L.r(0, -18, 28, 8) < 1) | ((np.abs(x) < 28) & (y > -34) & (y < -18)), 'hierro', 14, tono=np.where(x < -20, 3, np.where(x < -8, 4, np.where(x < 10, 3, np.where(x < 20, 2, 1))))); L.pon((np.abs(x) < 29.5) & (np.abs(y + 33 - 2.4 * (x / 29) ** 2 * -1) < 2.4), 'hierro', 16, tono=np.where(x < 4, 4, 2))
    hw = 18.6 + 5.4 * np.clip((y + 172) / 138, 0, 1) + 1.2 * np.sin(y / 15.); u = x / hw; q = (np.abs(u) < 1) & (y > -172) & (y < -31 + 3 * np.sqrt(np.clip(1 - u * u, 0, 1))); t = np.where(u < -.74, 2, np.where(u < -.26, 4, np.where(u < .3, 3, np.where(u < .72, 2, 1)))); bri = noche and True
    def cera(q, t, alt):  # de noche la cera de arriba se enciende por dentro
        L.pon(q, 'crema', alt, tono=np.clip(t, 0, 4))
        if noche: k = y + (ruido(x, y, 6, 4) - .5) * 9 + np.abs(x) * .3; g = q & (k < -128); L.pon(g, 'luzv', alt, tono=np.where(k < -160, np.minimum(t, 3), np.where(k < -146, np.minimum(np.maximum(t - 1, 1), 2), np.where(k < -137, 1, 0))), luz=True)
    cera(q, t, 18)
    for X, l, w in CERA:  # chorreones
        y0 = -170 + abs(X) * .1; b = w / 2 * (1 + .28 * np.clip((y - y0 - l + 9) / 9, 0, 1)); s = (np.abs(x - X) < b) & (y > y0) & (np.hypot((x - X) / b, np.maximum(y - y0 - l + 4, 0) / 5) < 1); cera(s, np.where(x - X < -b * .3, 4, np.where(x - X < b * .42, 3, 1)) - (X > 10), 20); L.pon(q & ~s & (np.hypot((x - X - 1.6) / b, np.maximum(y - y0 - l + 1.6, 0) / 5) < 1) & (y > max(y0 + 8, -120 if noche else -999)), tono=np.clip(t - 2, 1, 4))
    for X, Y, rx, ry in ((-22, -30, 11, 6), (-10, -26, 10, 5), (18, -27, 12, 6), (25, -36, 7, 6)): e = L.r(X, Y, rx, ry); L.pon((e < 1) & (y > Y - ry * .8), 'crema', 22, tono=np.where(e > .8, 2, np.where(x + y < X + Y - 2, 4, 3)) - (X > 10))
    L.pon(L.caja(-9, -28, 11, -22) | L.caja(-11, -22, 13, -16) | L.caja(-13, -16, 15, -9), 'crema', 26, tono=np.where((y + 28) % 6 < 2.4, 4, 2))  # gradas de cera, puerta y ventanas
    L.pon(L.arco(1, 19, -55, -27), 'nogal', 27, tono=1); p = L.arco(1, 14.4, -52, -27); L.pon(p, 'ladrillo', 26, tono=np.where(np.abs((x - 1) % 4.8 - 2.4) < .5, 1, 2)); L.pon(p & (y < -48), dt=-.2); L.pon(L.r(1, -45, 2.6) < 1, 'luzv' if noche else 'vidrio', 28, tono=3, luz=noche); L.pon(L.r(5.4, -38, 1.1) < 1, 'oro', 28, tono=4)
    for X, Y in ((-9, -84), (6, -106), (-5, -128)): L.pon(L.arco(X, 11, Y - 8, Y + 7), 'nogal', 27, tono=np.where(x < X, 2, 1)); g = L.arco(X, 7.6, Y - 6, Y + 5); L.pon(g, 'luzv' if noche else 'vidrio', 28, tono=(np.where(y < Y, 3, 2) if noche else np.where(x + y < X + Y - 2, 2, 1)), luz=noche); L.pon(g & ((np.abs(x - X) < .5) | (np.abs(y - Y) < .5)), 'nogal', 29, tono=1); L.pon(L.caja(X - 6.4, Y + 6, X + 6.4, Y + 8.4), 'crema', 30, tono=4)
    e = L.r(0, -147, 30, 7.6); L.pon((e < 1) & (y > -148), 'hierro', 30, tono=np.where(e > .8, np.where(x < 0, 3, 1), 0)); L.pon((L.r(0, -144, 30, 7.6) < 1) & (e >= 1) & (y > -147), 'hierro', 29, tono=np.where(x < -8, 2, 1))  # balcón
    for i in range(9): X = -28 + i * 7; Y = -147 + 7.6 * math.sqrt(max(0, 1 - (X / 30) ** 2)) - 1; L.pon(L.caja(X - .6, Y - 11, X + .6, Y), 'hierro', 34, tono=3 if X < 6 else 2)
    L.pon((np.abs(L.r(0, -157, 30, 7.6) - 1) < .12 / 1.4) & (y > -157), 'hierro', 35, tono=np.where(x < 6, 4, 2))
    e = L.r(0, -172, 18.6, 5); L.pon(e < 1, 'luzv' if noche else 'crema', 31, tono=(np.where(e < .7, 4, 3) if noche else np.where(e > .76, 4, np.where(y < -172, 2, 3))), luz=noche); L.pon(L.linea(suave([(0, -172), (-.6, -178), (2.4, -184)]), 2.2), 'negro', 36, tono=1); return L
def llama_faro(f, noche):  # la llama: gota que se mece
    L = Lienzo(36, 50, 18, 46); x, y = L.x, L.y; s = [0, 1.6, .4, -1.4][f]; h = [32, 35, 33, 30][f]; t = np.clip(-y / h, 0, 1); c = s * t ** 1.6 * 2 + 1.4 * np.sin(t * 5 + f * 1.6) * t; a = 9 * np.sin(np.clip(t * .94 + .06, 0, 1) * math.pi) ** .8 * (1 - t * .42); q = (np.abs(x - c) < a) & (y < 1) & (y > -h); L.pon(q, 'luzv', 2, tono=1, luz=True)
    for k, tn in ((.76, 2), (.54, 3), (.32, 4)): L.pon((np.abs(x - c) < a * k) & (y < -1.5) & (y > -h * (.32 + k * .72)), 'luzv', 3, tono=tn, luz=True)
    L.suave = True; return L
def hilo_humo(f):  # humito de mecha recién apagada
    L = Lienzo(20, 44, 10, 42); x, y = L.x, L.y; t = np.clip(-y / 40, 0, 1); c = 5 * t * np.sin(t * 6 - f * math.pi / 2) ; q = (np.abs(x - c) < .7 + t * 1.5) & (y < 0) & (azar(np.floor((y + f * 3) / 3)) > t * 1.1 - .2); L.pon(q, 'celeste', 1, tono=np.where(t < .5, 3, 2)); L.suave = True; return L
# ---------- los puestos: cada techo es un bote dado vuelta ----------
BOTES = [('nogal', 'ladrillo', 'pez'), ('ladrillo', 'corteza', 'luna'), ('corteza', 'ladrillo', 'ancla'), ('albura', 'nogal', 'llave'), ('nogal', 'albura', 'frasco'), ('ladrillo', 'nogal', 'concha')]  # casco, franja, dibujo
FIGURA = {'pez': '..aaa..a\n.aaaaaaa\naakaaaa.\n.aaaaaaa\n..aaa..a', 'luna': '..aaa.\n.aaa..\naaa...\naaa..a\n.aaaaa\n..aaa.', 'ancla': '...a...\n..a.a..\n...a...\n.aaaaa.\n...a...\na..a..a\n.aaaaa.', 'llave': '.aa.....\naakaaaaa\naaka.a.a\n.aa.....', 'frasco': '..aa..\n..aa..\n.aaaa.\naakkaa\naakkaa\n.aaaa.', 'concha': '..aaa..\n.akaka.\nakakaka\nakakaka\n.aaaaa.\n..aaa..'}
COSITAS = {  # lo que cada persona deja en venta: 8 a 11 px, dibujado a mano
 'espada': ('.......cb\n......cba\n.....cba.\n.d..cba..\n..dcba...\n..edd....\n.ee.dd...\nee.......', {'a': ('hierro', 2), 'b': ('hierro', 3), 'c': ('hierro', 4), 'd': ('oro', 2), 'e': ('madera', 1)}),
 'pocion': ('...ee..\n...ee..\n..bab..\n.bacab.\nbacccab\nbaaccab\nbaaaaab\n.bbbbb.', {'a': ('ladrillo', 3), 'b': ('vidrio', 3), 'c': ('ladrillo', 4), 'e': ('miel', 2)}),
 'pescado': ('...bbb...a\n.bbaaaab.aa\nbakaaaaaaa.\nbaaaaaaaaa.\n.ccaaaac.aa\n...ccc...a', {'a': ('hierro', 3), 'b': ('hierro', 4), 'c': ('hierro', 2), 'k': ('nogal', 0)}),
 'pan': ('..bbbb..\n.bababab\nbaaaaaaa\naacaacaa\ncaaaaaac\n.cccccc.', {'a': ('greda', 3), 'b': ('greda', 4), 'c': ('greda', 2)}),
 'gorro': ('....aa...\n...aaaa..\n..aaaab..\n..aaabb..\n.ccccccc.\naaaaaaabb', {'a': ('ladrillo', 2), 'b': ('ladrillo', 1), 'c': ('oro', 2)}),
 'cristal': ('...a...\n..aab..\n.aabbc.\n.aabbc.\n.aabbc.\n..abc..\n...b...', {'a': ('vidrio', 4), 'b': ('vidrio', 3), 'c': ('vidrio', 2)}),
 'libro': ('.aaaaaa.\naaaaaaab\naacccaab\naaaaaaab\naaaaaaab\nbddddddb\n.bbbbbb.', {'a': ('lila', 2), 'b': ('lila', 1), 'c': ('oro', 3), 'd': ('papel', 3)}),
 'huevo': ('..aa..\n.aaab.\naaaabb\naabaab\naaaabb\n.aabb.', {'a': ('crema', 3), 'b': ('crema', 2)}),
 'planta': ('.a..a..\n.aa.ab.\n..aab..\n.aaabb.\n.ccccc.\n.cccdd.\n..ccd..', {'a': ('hoja', 3), 'b': ('hoja', 2), 'c': ('greda', 3), 'd': ('greda', 1)}),
 'concha': ('..aaa..\n.ababa.\nababaab\nababaab\n.abbab.\n..bbb..', {'a': ('rosa', 4), 'b': ('rosa', 2)}),
 'escudo': ('aaaaaaa\nabbcbba\nabbcbba\nacccccA\nabbcbba\n.abcba.\n..aAa..', {'a': ('hierro', 4), 'A': ('hierro', 2), 'b': ('azul', 2), 'c': ('oro', 3)}),
 'farolito': ('..aa..\n.abba.\nabccba\nabccba\nabccba\n.abba.\n..aa..', {'a': ('hierro', 1), 'b': ('luzv', 2, 1), 'c': ('luzv', 4, 1)})}
def cosita(L, k, x, y, luz=False): g, p = COSITAS[k]; f = g.split('\n'); L.sella(g, int(x - len(f[0]) // 2), int(y - len(f)), {a: (*b[:2], 1) for a, b in p.items()} if luz else p)
def puesto(i, abierto=0, noche=False, cosas=('espada', 'pocion', 'pescado', 'libro', 'huevo', 'gorro')):
    casco, franja, fig = BOTES[i % 6]; L = Lienzo(92, 84, 46, 76); x, y = L.x, L.y
    for X in (-27, 27): L.pon(L.caja(X - 2, -44, X + 2, -8), 'madera', 3, tono=np.where(x < X - .4, 3, 1))
    pre = bool(abierto and noche); L.pon(L.caja(-26, -42, 26, -12), 'oro' if pre else 'nogal', 1, tono=np.where(np.abs(x) > 23, 0, np.where(y < -29, 2, np.where((y > -24.6) & (np.abs(x) < 19), 2, 1))) if pre else np.where(y < -34, 0, 1 if abierto else 0), luz=pre)  # fondo: de noche, un cuadro de luz
    if abierto:
        L.pon(L.caja(-24, -30, 24, -28), 'miel' if pre else 'madera', 3, tono=2, luz=pre); L.pon(L.caja(-24, -28, 24, -26.6), 'nogal', 2, tono=0)
    # techo: casco visto de lado; la quilla arriba, la proa un poco levantada
    u = x / 40; arr = -44 - 25 * np.sqrt(np.clip(1 - np.abs(u) ** 2.3, 0, 1)) - 3.4 * np.clip(-u - .3, 0, 1) ** 1.5; aba = -40 + 5.4 * u * u; q = (np.abs(u) < 1) & (y > arr) & (y < aba); k = np.clip((y - arr) / np.maximum(aba - arr, 1), 0, 1); f = np.floor(k * 4); v = k * 4 - f; uu = u + (k - .4) * .5 + (azar(np.floor((x + f * 13) / 26), f, i) - .5) * .5
    L.pon(q, casco, 12 + 8 * np.sin(k * 1.4) , tono=np.where(f == 0, np.where(uu < -.12, 4, np.where(uu < .62, 3, 2)), np.where(f == 1, np.where(uu < -.3, 3, np.where(uu < .7, 2, 1)), np.where(f == 2, np.where(uu < -.62, 3, np.where(uu < .46, 2, 1)), 1)))); L.pon(q & (v > .84) & (f < 3), tono=np.where(f < 2, 1, 0)); L.pon(q & (f == 3), franja, 13, tono=np.where(u < -.35, 3, np.where(u < .5, 2, 1))); L.pon(q & (f == 3) & (v > .76), tono=0)
    L.pon(q & (np.abs((x + f * 13) % 26) < .9) & (f < 3), tono=np.where(f < 2, 1, 0))
    L.pon((np.abs(y - arr + .6) < 2) & (np.abs(u) < .93), 'madera', 22, tono=np.where(u < 0, 4, 2)); L.pon(L.linea([(-39, -46), (-42, -54)], 3.6), 'madera', 22, tono=3)  # quilla y roda
    L.pon(L.caja(-8, -64, 8, -52, 5), casco, 24, tono=1); g = FIGURA[fig].split('\n'); L.sella(FIGURA[fig], -(len(g[0]) // 2), -58 - len(g) // 2, {'a': ('oro', 3), 'k': (casco, 0)})
    for X, a in ((-33, -39), (34, -38.4)): L.hilo([(X, a), (X, a + 7)], 'paja', 2); L.pon(L.r(X, a + 9.6, 3.3) < 1, 'ladrillo' if X < 0 else 'crema', 24, tono=np.where(x + y < X + a + 8, 4, np.where(x + y < X + a + 12, 3, 2)) - (X < 0))  # boyas que cuelgan
    # cenefa de tela y mostrador
    ce = -38 + 6 + 1.6 * np.sin(x / 3.7) if not abierto else -37 + 3.6 + 1.6 * np.abs(np.sin(x / 7.5)) * 2; q = (np.abs(x) < 26) & (y > aba - .5) & (y < ce); L.pon(q, 'ladrillo' if casco != 'ladrillo' else 'lila', 9, tono=np.where((x / 7.5) % 1 < .2, 1, np.where(x < -12, 3, 2))); L.pon(q & (y < aba + 1.6), tono=1); L.pon(q & (y > ce - 1.2), tono=1)
    if pre: L.pon(q, tono=np.where((x / 7.5) % 1 < .2, 2, np.where(y > ce - 1.6, 4, 3)), luz=True)
    if abierto:
        L.pon(L.caja(-31, -18, 31, -12), 'miel', 12, tono=np.where(y < -16.6, 4, 3)); L.pon(L.caja(-25, -18, 25, -15), luz=pre); L.pon(L.caja(-31, -12, 31, -10.6), 'miel', 12, tono=1); q = L.caja(-29, -10.6, 29, 0); tablas(L, q, 8, 'madera', 8, i, 'x', .1, .05); L.pon(q & (y > -2.4), dt=-.2)
        q = (np.abs(x) < 14 + .4 * np.sin(y)) & (y > -13) & (y < -4 + 2.4 * np.abs(np.sin((x + 3) / 4.2))); L.pon(q, 'ladrillo' if casco != 'ladrillo' else 'lila', 14, tono=np.where((x + 40) % 8.4 < 1.4, 1, 2)); L.pon(q & (y < -11.6), tono=3)
        for j, c in enumerate(cosas): X = (-17, 0, 17)[j % 3]; cosita(L, c, X, -30 if j < 3 else -13, pre)
        for X in (-8.5, 8.5): L.hilo([(X, -40), (X, -36)], 'paja', 2); d = L.r(X, -33.6, 2.7, 3); L.pon(d < 1, 'luzv' if noche else 'vidrio', 26, tono=np.where(x + y < X - 34, 4, 3 if noche else 2), luz=noche)
    else:
        q = L.caja(-29, -16, 29, 0); tablas(L, q, 8, 'madera', 8, i, 'x', .12, .05); L.pon(q & (y > -2.4), dt=-.2); L.pon(L.caja(-31, -18.4, 31, -15), 'madera', 12, tono=np.where(y < -17, 3, 2))
        q = (np.abs(x) < 24) & (y < -16) & (y > -23 - 2.4 * np.sin(x / 6 + i) - 2 * np.cos(x / 11)); L.pon(q, 'corteza', 14, dt=.02 + .1 * np.sin(x / 3.2 + y * .3)); L.pon(q & (np.abs(x - 6 + y * .2) < .7) | (q & (np.abs(x + 11 - y * .1) < .7)), 'paja', 16, tono=2)  # mercadería tapada y amarrada
        L.pon(L.caja(-9, -13, 9, -3, 1), 'miel', 14, tono=np.where(y < -12, 4, 3)); L.sella('.aa.....\na..aaaaa\na..a.a.a\n.aa.....', -4, -10, {'a': ('nogal', 1)}); L.hilo([(-7, -15), (-7, -13)], 'paja', 2); L.hilo([(7, -15), (7, -13)], 'paja', 2)
    return L
# ---------- Panchito: una olla de cobre con ruedas ----------
def olla(f, noche, solo=False):
    L = Lienzo(104, 104, 50, 92); x, y = L.x, L.y; tapa = [0, 1.4, .4, 2][f]
    for X in (-24, 26):  # ruedas
        d = L.r(X, -9, 10); an = np.degrees(np.arctan2(y + 9, x - X)); L.pon(d < 1, 'madera', 12, tono=np.where(d > .78, np.where(x + y < X - 9, 3, 1), 0)); L.pon((d < .8) & (np.abs((an + 11) % 45 - 22.5) < 7), 'madera', 12, tono=2); L.pon(d < .26, 'oro', 14, tono=3)
    L.pon(L.caja(-40, -17, 42, -12), 'madera', 14, tono=np.where(y < -15.4, 3, 1)); L.pon(L.linea([(40, -15), (52, -20)], 3), 'madera', 14, tono=3)
    d = L.r(0, -38, 36, 25); q = (d < 1) & (y > -52) & (y < -15); u = x / 36; li = -u * .74 - (y + 38) / 25 * .42 + np.sqrt(np.clip(1 - d * d, 0, 1)) * .34; t = np.where(li > .74, 4, np.where(li > .3, 3, np.where(li > -.18, 2, np.where(li > -.62, 1, 0)))); L.pon(q, 'cobre', 16 + 20 * np.sqrt(np.clip(1 - d, 0, 1)), tono=np.where(y > -22, np.maximum(t - 1, 0), t)); L.pon(q & L.disco(-17, -42, 3, 7), tono=4)  # panza
    for a, b in ((-28, -30), (-9, -20), (12, -20), (28, -28)): L.pon(L.r(a, b, 1.2) < 1, 'cobre', 38, tono=1)
    L.pon(L.caja(-37, -56, 37, -50, 2.6), 'cobre', 40, tono=np.where(y < -54.4, 4, np.where(x < 8, 3, 1))); 
    for s in (-1, 1): a = L.r(s * 40, -44, 6, 7); L.pon((a < 1) & (a > .5) & (x * s > 36), 'cobre', 36, tono=2 if s < 0 else 1)
    # tapa levantada: adentro, la tienda
    L.pon(L.caja(-31, -70, 31, -55), 'nogal', 30, tono=0); L.pon(L.caja(-31, -57.4, 31, -55), 'miel', 34, tono=np.where(y < -56.4, 4, 2))
    for X in (-31, 31): L.pon(L.caja(X - 1.4, -72, X + 1.4, -54), 'hierro', 34, tono=2)
    ty = -70 - tapa * .7; k = np.hypot(x / 37, np.minimum(y - ty, 0) / 17); q = (k < 1) & (y < ty + 3); L.pon(q, 'cobre', 42 + 12 * np.sqrt(np.clip(1 - k * k, 0, 1)), tono=np.where(y > ty, np.where(x < 6, 3, 1), (lambda li: np.where(li > .78, 4, np.where(li > .36, 3, np.where(li > -.1, 2, 1))))(-x / 37 * .7 - (y - ty) / 17 * .55 + np.sqrt(np.clip(1 - k * k, 0, 1)) * .3))); L.pon(q & (np.abs(y - ty) < .7), tono=0); L.pon(L.disco(-15, ty - 9, 6, 2.4), 'cobre', 56, tono=4)
    L.pon(L.caja(-2, ty - 20, 2, ty - 15), 'cobre', 56, tono=2); esfera(L, L, 0, ty - 21, 4, 3.6, 'oro', 58)
    for c, X in zip(('cristal', 'pan', 'pocion'), (-18, 0, 18)): cosita(L, c, X, -58)
    L.pon(L.linea([(-44, 0), (-44, -66)], 3), 'madera', 20, tono=np.where(x < -44, 3, 1)); L.pon(L.linea(suave([(-44, -66), (-43, -74), (-36, -76), (-32, -72)]), 2.4), 'madera', 20, tono=2); L.hilo([(-32, -71), (-32, -67)], 'hierro', 2)
    L.pon(L.r(-32, -62, 5.4, 6) < 1, 'luzv' if noche else 'vidrio', 60, tono=np.where(L.r(-33.6, -64, 2) < 1, 4, np.where(x + y < -91, 3, 2)), luz=noche); L.pon(L.caja(-35, -69, -29, -66.6) | L.caja(-34, -57, -30, -55), 'hierro', 61, tono=2)
    L.pon(L.linea([(44, -10), (47, -58)], 2.6), 'hierro', 44, tono=np.where(x < 46, 4, 2)); L.pon(L.r(47.6, -62, 5.6, 6.4) < 1, 'hierro', 46, tono=np.where(x + y < -15, 4, 3)); L.pon(L.r(48.4, -61, 3.6, 4.4) < 1, 'hierro', 46, tono=1)  # cucharón
    return L
def huella_olla():  # cuando Panchito no está: la marca del carro, un ladrillo de tope y el reloj de «ya vuelvo»
    L = Lienzo(84, 44, 42, 34); x, y = L.x, L.y
    for X in (-24, 26): L.pon(L.caja(X - 2, -10, X + 2, 1), 'losaD', 0, tono=0)
    L.pon(L.caja(-31, -4, -26, 0, 1), 'brasa', 3, tono=np.where(y < -2.6, 4, 3)); L.pon(L.linea([(0, 0), (0, -14)], 2.4), 'madera', 3, tono=np.where(x < 0, 3, 1)); d = L.r(0, -20, 8.4); L.pon(d < 1, 'cobre', 8, tono=np.where(x + y < -22, 4, np.where(x + y < -16, 3, 1))); L.pon(d < .74, 'papel', 9, tono=3); L.pon(L.linea([(0, -20), (0, -24.6)], 1.1) | L.linea([(0, -20), (3.4, -18)], 1.1), 'nogal', 10, tono=0); L.pon(L.r(0, -20, 1) < 1, 'ladrillo', 11, tono=3); return L
def naipes(noche):  # el regateo: un barril con cartas echadas
    L = Lienzo(50, 44, 25, 34); x, y = L.x, L.y; w = 13 + 1.8 * np.sin(np.clip((y + 18) / 18, 0, 1) * math.pi); q = (np.abs(x) < w) & (y > -18) & (L.r(0, -2, w, 5) < 1.) | ((np.abs(x) < w) & (y > -18) & (y < -2)); u = x / w; L.pon(q, 'madera', 4, tono=np.where(np.abs(np.sin(np.arcsin(np.clip(u, -1, 1)) * 5)) < .16, 0, np.where(u < -.5, 3, np.where(u < .3, 2, 1))))
    for Y in (-14, -5): L.pon(q & (np.abs(y - Y - 2.6 * (1 - u * u)) < 1.3), 'hierro', 6, tono=np.where(u < 0, 3, 1))
    d = L.r(0, -19, 20, 7.6); L.pon((L.r(0, -17, 20, 7.6) < 1) & (y > -19), 'miel', 9, tono=1); L.pon(d < 1, 'miel', 10, tono=np.where(d > .88, 4, 3)); L.pon(d < .8, 'lila', 11, tono=np.where(x + y < -22, 2, 1)); C_ = {'p': ('papel', 4), 'q': ('papel', 2), 'r': ('ladrillo', 3), 'n': ('nogal', 1), 'd': ('ladrillo', 2), 'D': ('ladrillo', 3), 'o': ('oro', 3)}
    L.sella('pppp\nprpp\nprrq\npppq', -13, -22, C_); L.sella('ppppp\npnnpq\npppnq\n.qqqq', -7, -19, C_); L.sella('dddd\ndDDd\ndDDd\ndddd', 0, -24, C_); L.sella('.oo.\noooo\n.oo.', 6, -19, C_); L.sella('oo\noo', 11, -21, C_); L.pon(L.r(12, -24.6, 1.9, 2.6) < 1, 'luzv' if noche else 'crema', 20, tono=4 if noche else 3, luz=noche); return L
def taburete(mat='ladrillo'):
    L = Lienzo(18, 18, 9, 14); x, y = L.x, L.y
    for a, b in ((-4, -5.4), (4, 5.4), (0, .4)): L.pon(L.linea([(a, -7), (b, 0)], 1.7), 'madera', 1, tono=2 if a < 3 else 1)
    L.pon(L.r(0, -8, 6.4, 3) < 1, 'madera', 3, tono=1); L.pon(L.r(0, -9.4, 6.4, 3) < 1, mat, 5, tono=np.where(x + y * 2 < -20, 3, 2)); return L
# ---------- barcas, barco de todos, grúa y proa ----------
def casco(L, w, h, mat, franja=None, alt=4, proa=1, y0=0, banda=3):  # bote de lado visto un poco desde arriba: borda abierta, tablas y proa que sube
    x, y = L.x, L.y - y0; u = x / (w / 2); sub = 6 * np.clip(u * proa, 0, 1) ** 2.4 + 3 * np.clip(-u * proa, 0, 1) ** 3; bo = -h - sub; fo = -1.2 * np.clip(np.abs(u) - .55, 0, 1) / .45 * h * .62; q = (np.abs(u) < 1 - .16 * np.clip((y + h) / h, 0, 1) ** 1.5) & (y > bo) & (y < fo + 1); k = np.clip((y - bo) / np.maximum(fo - bo, 1), 0, 1); f = np.floor(k * banda); v = k * banda - f
    uu = u + (azar(np.floor((x + f * 11) / 22), f, w) - .5) * .4; L.pon(q, mat, alt + 6 * (1 - k), tono=np.where(f == 0, np.where(uu < -.2, 3, 2), np.where(f == 1, np.where(uu < -.5, 3, np.where(uu < .5, 2, 1)), np.where(uu < -.2, 1, 0)))); L.pon(q & (v > .82), tono=0)
    if franja: L.pon(q & (f == 0), franja, alt + 6, tono=np.where(uu < -.1, 3, 2)); L.pon(q & (f == 0) & (v > .8), tono=0)
    d = np.hypot(u * 1.02, (y - bo + 1.4) / 4.6); L.pon((d < 1) & (y < bo + 1), 'nogal', alt, tono=0); b = np.abs(y - bo) < 1.5; L.pon(b & (np.abs(u) < 1.02), 'madera', alt + 9, tono=np.where(u < .2, 4, 2)); L.pon((np.abs(np.hypot(u * 1.0, (y - bo) / 4.6) - .96) < .1) & (y < bo), 'madera', alt + 1, tono=np.where(u < 0, 2, 1)); return bo
def espuma_casco(L, w, f): x, y = L.x, L.y; c = np.floor((x + f * 3) / 7); L.pon((np.abs(x) < w / 2 - 1) & (y > .4 + 1.2 * (np.abs(x) / (w / 2)) ** 2 * -2) & (y < 1.7 - 2.4 * (np.abs(x) / (w / 2)) ** 2) & (azar(c, 3) > .35), 'mar', 1, tono=4)
def ramo(L, X, Y, r, col, seed, n=7):  # mata de flores redonda, de un solo color
    hojas(L, [(X, Y, r), (X - r * .7, Y + r * .3, r * .66), (X + r * .7, Y + r * .3, r * .66)], 'hoja', seed, 3.2, 30, -.1); rng = np.random.default_rng(seed)
    for i in range(n): a, b = i / n * math.tau + rng.uniform(-.3, .3), rng.uniform(.3, .95) * r; fx, fy = int(round(X + math.cos(a) * b * 1.15)), int(round(Y - 1 + math.sin(a) * b * .72)); L.sella(('.aa.\nabba\nabba\n.cc.', '.a.\naba\n.c.', '.aa.\naaba\naabc\n.cc.')[i % 3], fx - 2, fy - 2, {'a': (col, 3 if fy > Y else 4), 'b': ('sol' if col != 'crema' else 'oro', 3), 'c': (col, 2)})
def barca_flores(f, noche=False):  # la florería flotante de la Tía Rosa
    L = Lienzo(140, 82, 70, 72); b = [0, 1, 1, 0][f]; casco(L, 118, 17, 'ladrillo', 'crema', 6, 1, b); espuma_casco(L, 116, f); M = L.en(0, b)
    for X in (-33, 34): L.pon(M.linea([(X, -20), (X, -53)], 2.4), 'madera', 14, tono=np.where(L.x < X, 3, 1))
    for i, (X, Y, r, c) in enumerate(((-46, -27, 7, 'rosa'), (-31, -25, 6, 'crema'), (-18, -29, 8, 'rosa'), (-2, -26, 6.4, 'lila'), (12, -30, 8, 'rosa'), (27, -26, 6, 'crema'), (42, -30, 7.6, 'rosa'), (52, -31, 5, 'lila'))): ramo(L, X, Y + b, r, c, 40 + i, 9)
    u = L.x / 44; te = -54 + b + 5 * u * u; q = (np.abs(u) < 1) & (L.y > te - 7 * np.sqrt(np.clip(1 - u * u, 0, 1)) - 1) & (L.y < te + 3.6 + 1.2 * np.sin(L.x / 3.1)); L.pon(q, 'crema', 40, tono=np.where((L.x + 60) % 14.6 < 1, 1, np.where(L.y > te + .6, 2, np.where(L.x < 6, 4, 3))))  # toldo de lona clara, lisa
    for i, X in enumerate((-38, -24, -9, 7, 22, 37)): Y = int(-49 + b + 5 * (X / 44) ** 2); L.sella('.h.\naha\naaa\n.a.', X, Y, {'h': ('hoja', 2), 'a': (('rosa', 'lila', 'rosa')[i % 3], 3)})
    d = L.r(-44, -44 + b, 4); L.hilo([(-42, -52 + b), (-44, -48 + b)], 'paja', 2); L.pon(d < 1, 'luzv' if noche else 'vidrio', 44, tono=np.where(L.x + L.y < -90 + b, 4, 3 if noche else 2), luz=noche); return L
def barca_sopa(f, noche=False):  # sopa del puerto: dos ollas humeando y un letrero de tazón
    L = Lienzo(124, 84, 62, 74); b = [1, 0, 0, 1][f]; casco(L, 100, 16, 'corteza', 'ladrillo', 6, -1, b); espuma_casco(L, 98, f + 2); M = L.en(0, b); x, y = M.x, M.y
    L.pon(M.caja(-30, -31, 32, -17), 'madera', 12, tono=np.where((x + 60) % 8 < .9, 0, np.where(x < -6, 3, 2))); L.pon(M.caja(-33, -34, 35, -30), 'miel', 16, tono=np.where(y < -32.6, 4, 2))
    for X, r in ((-15, 9), (8, 7)): L.pon(M.caja(X - r, -43, X + r, -34, 2), 'hierro', 20, tono=np.where(x < X - r * .4, 3, np.where(x < X + r * .4, 2, 1))); L.pon(M.r(X, -43, r, 3) < 1, 'cobre', 22, tono=np.where(M.r(X, -42.6, r * .76, 2) < 1, 2, 3)); L.pon(M.caja(X - r - 2, -40, X - r, -38) | M.caja(X + r, -40, X + r + 2, -38), 'hierro', 20, tono=2)
    for i in range(3): L.sella('aaaa\nabba\n.aa.', 18 + (i % 2), -37 + b - i * 3, {'a': ('crema', 3), 'b': ('crema', 2)})
    for X in (-31, 33): L.pon(M.linea([(X, -32), (X, -58)], 2.2), 'madera', 14, tono=np.where(x < X, 3, 1))
    te = -58 + 2 * np.sin(x / 9); q = (np.abs(x) < 38) & (y > te - 9 + (np.abs(x) / 38) ** 2 * 3) & (y < te + 1); L.pon(q, 'albura', 30, tono=np.where((np.floor((x + (y * .5)) / 5) % 7 == 0), 1, np.where(y > te - 2, 1, np.where(x < 0, 3, 2))))  # techo de totora
    L.pon(q & (np.abs((x * .9 + y) % 6) < .8) & (y > te - 7), tono=1)
    L.sella('kkkkkkkkk\nkcccccccck\nkkcccccck.\n.kkccckk..\n...kkk....', -5, -66 + b, {'c': ('crema', 3), 'k': ('nogal', 0)})
    for X in (-24, 0, 26): Y = -51 + b + (X % 7 > 3); d = L.r(X, Y, 4, 4.6); L.pon(d < 1, 'luzv' if noche else 'ladrillo', 34, tono=(np.where(d < .6, 3, 2) if noche else np.where(L.x + L.y < X + Y - 1, 3, 2)), luz=noche); L.pon(L.caja(X - 1.6, Y - 5.4, X + 1.6, Y - 4) | L.caja(X - 1.6, Y + 4, X + 1.6, Y + 5.2), 'nogal', 35, tono=1)
    return L
def bote(f, carga='red', noche=False, mat='nogal'):  # bote de remos amarrado
    L = Lienzo(84, 50, 42, 42); b = [0, 0, 1, 1][f]; casco(L, 66, 12, mat, 'albura' if mat == 'nogal' else 'ladrillo', 6, 1, b); espuma_casco(L, 64, f + 1); x, y = L.x, L.y - b
    if carga == 'red':
        cx, cy, cid = celdas(x, y, 3, 5); q = (np.hypot((cx + 6) / 17, (cy + 15) / 8) < 1) & (y < -12); L.pon(q, 'corteza', 20, tono=np.where(cid > .66, 3, np.where(cid > .28, 2, 1)))
        for X, Y in ((-15, -18), (-4, -22), (5, -17)): L.pon(L.r(X, Y + b, 2.6) < 1, 'ladrillo', 24, tono=np.where(x + y < X + Y, 4, 2))
        L.pon(L.linea([(16, -13 + b), (34, -29 + b)], 1.8), 'madera', 22, tono=3); L.pon(L.r(35.4, -30.4 + b, 3.6, 2.4) < 1, 'madera', 22, tono=3)
    elif carga == 'cofre':
        L.pon(L.caja(-11, -24 + b, 9, -12 + b, 1), 'ladrillo', 18, tono=np.where(x < -4, 3, 2)); L.pon((L.r(-1, -24 + b, 10.6, 7) < 1) & (y < -22), 'ladrillo', 20, tono=np.where(x + y < -30, 4, 2)); L.pon(L.caja(-12, -24.6 + b, 10, -22 + b), 'oro', 22, tono=np.where(x < 0, 4, 2))
        for X in (-9, 6): L.pon(L.caja(X - 1, -30 + b, X + 1.4, -12 + b) & L.v, 'oro', 22, tono=3 if X < 0 else 2)
        L.pon(L.caja(-3, -25 + b, 1.4, -20 + b, 1), 'oro', 24, tono=4); L.pon(L.caja(-1.2, -23 + b, -.2, -21 + b), 'nogal', 25, tono=0)
    else: L.pon(L.linea([(-20, -14 + b), (14, -19 + b)], 1.8), 'madera', 18, tono=3); L.pon(L.linea([(-22, -11 + b), (18, -15 + b)], 1.8), 'madera', 18, tono=2)
    return L
def barco(et, noche=False):  # el barco que se construye entre todos: 0 costillas, 1 casco, 2 mástil y cubierta, 3 terminado
    L = Lienzo(176, 178, 84, 160); x, y = L.x, L.y
    for X in (-52, -14, 26, 58): L.pon(L.caja(X - 7, -8, X + 7, 1), 'corteza', 2, tono=np.where(y < -6, 3, np.where(x < X, 2, 1)))  # picaderos
    u = x / 74; sub = 13 * np.clip(u, 0, 1) ** 2.2 + 8 * np.clip(-u, 0, 1) ** 2.6; bo = -44 - sub; fo = -8 - 30 * np.clip(u - .52, 0, 1) ** 1.6 * 2.2 - 16 * np.clip(-u - .66, 0, 1) * 2; dentro_ = (np.abs(u) < 1 - .1 * np.clip((y + 50) / 44, 0, 1)) & (y > bo) & (y < fo); k = np.clip((y - bo) / np.maximum(fo - bo, 1), 0, 1)
    P = suave([(-68, -58), (-64, -22), (-50, -8), (0, -6), (44, -8), (62, -24), (74, -62)]); 
    if et == 0:  # esqueleto, como huesos de ballena
        for i, X in enumerate(range(-52, 62, 14)): c = X + 0 * y; a = X / 74; t0, t1 = -44 - 13 * max(a, 0) ** 2.2 - 8 * max(-a, 0) ** 2.6 - 4 - 3 * azar(i, 3), -8; h = np.clip((y - t0) / (t1 - t0), 0, 1); d = x - X - 3.6 * np.sin(h * math.pi) * (-1 if X < 4 else 1) * .8; L.pon((np.abs(d) < 2.1) & (y > t0) & (y < t1 + 1), 'albura', 6 + i % 2, tono=np.where(d < -.4, 3, 1)); L.pon((np.abs(d - 6) < 1.4) & (y > t0 + 5) & (y < t1 - 3), 'corteza', 3, tono=1)
        L.pon((np.abs(y + 30 + 2 * np.cos(x / 40)) < 1.4) & (np.abs(x) < 62), 'corteza', 10, tono=3)
    else:
        f = np.floor(k * 5); v = k * 5 - f; uu = u + (azar(np.floor((x + f * 17) / 34), f, 5) - .5) * .4; L.pon(dentro_, 'nogal', 8 + 6 * (1 - k), tono=np.where(f < 1, np.where(uu < 0, 3, 2), np.where(f < 3, np.where(uu < -.3, 3, np.where(uu < .5, 2, 1)), np.where(uu < 0, 1, 0)))); L.pon(dentro_ & (v > .86), tono=0); L.pon(dentro_ & (np.abs((x + f * 17) % 34) < .9), tono=0)
        if et == 1: s = dentro_ & (((f == 1) & (x > 2) & (x < 36)) | ((f == 2) & (x > 19) & (x < 53)) | ((f == 0) & (x > -32) & (x < -15))); L.pon(s, 'nogal', 4, tono=0); L.pon(s & (np.abs((x + 3) % 14 - 7) < 2), 'albura', 6, tono=2)
        else: L.pon(dentro_ & (f == 1), 'ladrillo', 15, tono=np.where(uu < -.2, 3, 2)); L.pon(dentro_ & (f == 1) & (v > .8), tono=0)
        L.pon((np.abs(y - bo) < 2) & (np.abs(u) < 1.03), 'madera', 20, tono=np.where(u < .2, 4, 2))
    L.pon(L.linea(P, 4), 'madera', 12, tono=np.where(x + y < -30, 3, np.where(x < 40, 2, 1)))  # quilla y roda
    if et >= 2:
        L.pon(L.linea([(-6, -44), (-6, -146)], 4), 'madera', 5, tono=np.where(x < -6, 3, 1)); L.pon(L.linea([(-44, -122), (34, -116)], 3), 'madera', 7, tono=np.where(y < -119, 3, 1)); L.pon(L.caja(-60, -62, -34, -46), 'corteza', 14, tono=np.where(x < -50, 3, 2)); L.pon(L.caja(-62, -65, -32, -61), 'madera', 16, tono=np.where(y < -63.4, 4, 2)); L.pon(L.r(-47, -54, 3.4) < 1, 'luzv' if noche else 'vidrio', 18, tono=3 if noche else 2, luz=noche)
        for a, b in (((-6, -144), (-66, -60)), ((-6, -144), (70, -60)), ((-6, -122), (-40, -62)), ((-6, -122), (36, -52))): L.hilo([a, b], 'paja', 1)
        if et == 2: L.pon((np.abs(y + 116 - x * .07) < 4 + 1.2 * np.sin(x / 5)) & (x > -40) & (x < 30), 'crema', 10, tono=np.where((x + 50) % 12 < 1.6, 0, np.where(y < -118, 3, 2)))
    if et == 3:
        q = L.poli((-42, -120), (32, -114), (40, -62), (-36, -66)) ; cu = 6 * np.sin(np.clip((y + 118) / 54, 0, 1) * math.pi); qq = q | ((x > 30) & (x < 34 + cu) & (y > -114) & (y < -62)); li = -(x + 2) / 37 * .8 - (y + 92) / 27 * .4 + .16 * np.sin((x + y * .3) / 9); L.pon(qq, 'ladrillo', 12, tono=np.where(li > .42, 3, np.where(li > -.5, 2, 1))); L.pon(qq & (np.abs(y + 75 - x * .04) < .8), tono=1); L.pon(qq & (np.abs(y + 72.4 - x * .04) < 1.4) & (np.abs((x + 40) % 9.4 - 4.7) < .7), 'crema', 13, tono=2); e = L.r(-1, -90, 13, 10); L.pon(e < 1, 'oro', 14, tono=np.where(x + y < -94, 4, 3)); L.sella('.k.....k.\n.k.....k.\n.........\nk.......k\n.kk...kk.\n...kkk...', -5, -93, {'k': ('ladrillo', 1)})
        L.pon(L.poli((-6, -147), (12, -142), (-6, -137)), 'ladrillo', 9, tono=3); d = L.r(70, -72, 4.4); L.hilo([(74, -66), (71, -77)], 'madera', 2)
        for (x0, y0), (x1, y1), n in (((-6, -144), (-66, -62), 9), ((-6, -144), (70, -76), 9)):
            for i in range(1, n): u = i / n; X, Y = round(x0 + (x1 - x0) * u), round(y0 + (y1 - y0) * u + 5 * math.sin(u * math.pi)); L.sella('aa\naa\n.b' if i % 2 else 'aa\nab', X, Y, {'a': ('luzv' if noche else 'miel', 3 if noche else 4, noche), 'b': ('luzv' if noche else 'miel', 2, noche)})
        L.pon(d < 1, 'luzv' if noche else 'vidrio', 26, tono=np.where(x + y < -3, 4, 3 if noche else 2), luz=noche)
    return L
def grua():  # pescante del muelle, con una viga colgando
    L = Lienzo(116, 130, 92, 122); x, y = L.x, L.y; L.pon(L.caja(-9, -7, 9, 1), 'corteza', 2, tono=np.where(y < -5, 3, 1)); L.pon(L.linea([(0, -4), (0, -96)], 5.4), 'corteza', 4, tono=np.where(x < -.8, 3, np.where(x < 1, 2, 0))); L.pon(L.linea([(3, -34), (-56, -106)], 4.4), 'corteza', 6, tono=np.where(x * 1.2 - y < 40, 3, 1)); L.pon(L.linea([(0, -60), (-27, -69)], 3), 'corteza', 5, tono=1)
    L.hilo([(0, -95), (-54, -106)], 'paja', 1); L.hilo([(-56, -104), (-56, -72)], 'paja', 2); L.pon(L.r(-56, -104, 4) < 1, 'hierro', 9, tono=np.where(x + y < -160, 3, 1)); L.pon(L.linea([(-76, -60), (-36, -64)], 5), 'miel', 8, tono=np.where(y < -62 + (x + 56) * -.1, 3, 1)); L.hilo([(-56, -72), (-70, -63)], 'paja', 2); L.hilo([(-56, -72), (-42, -65)], 'paja', 2); L.pon(L.r(3, -20, 6) < 1, 'hierro', 9, tono=np.where(x + y < -18, 3, 1)); L.pon(L.linea([(3, -20), (10, -26)], 1.8), 'hierro', 10, tono=3); return L
def proa(noche):  # casco grande y oscuro que asoma en la esquina
    L = Lienzo(150, 170, 0, 150); x, y = L.x, L.y; bo = -96 - 26 * np.clip(x / 118, 0, 1) ** 1.7; lim = 118 - 34 * np.clip((y + 122) / 122, 0, 1.2) ** 1.4; q = (x < lim) & (y > bo) & (y < 14); k = (y - bo); f = np.floor(k / 14); v = k - f * 14; L.pon(q, 'nogal', 6, tono=np.where(f == 0, np.where(x > 60, 2, 1), np.where((f < 3) & (x > 74 - f * 9), 1, np.where(f < 6, np.where(x > lim - 6, 1, 0), 0)))); L.pon(q & (v > 12.6) & (f < 6), 'negro', 6, tono=0); L.pon((np.abs(k) < 3) & (x < lim + 3), 'corteza', 12, tono=np.where(k < -1, 3, 1)); L.pon((np.abs(x - lim) < 3) & (y > bo) & (y < 8), 'corteza', 12, tono=np.where(x < lim, 2, 1))
    for X, Y in ((28, -62), (62, -66)): d = L.r(X, Y, 7); L.pon(d < 1.3, 'oro', 14, tono=np.where(x + y < X + Y, 2, 1)); L.pon(d < 1, 'luzv' if noche else 'azul', 15, tono=np.where(x + y < X + Y - 3, 3, 2) if noche else np.where(x + y < X + Y - 2, 1, 0), luz=noche)
    if noche: L.pon((L.r(28, -58, 3.6, 5) < 1) & (L.r(28, -62, 7) < 1) | (L.r(28, -64, 2.6) < 1), 'nogal', 16, tono=0)
    L.pon(L.r(92, -84, 4) < 1, 'hierro', 14, tono=1); L.pon(L.linea([(92, -82), (92, -66)], 3) | (np.abs(L.r(92, -68, 9, 9) - .9) < .16) & (y > -68), 'hierro', 15, tono=np.where(x < 92, 2, 1)); return L
# ---------- cosas del muelle ----------
def farol_boya(noche=False):  # poste con gancho y un flotador de vidrio en su red: de día celeste, de noche la luz del mercado
    L = Lienzo(40, 72, 14, 64); x, y = L.x, L.y; L.pon(L.caja(-4.6, -5, 4.6, 0, 1), 'corteza', 3, tono=np.where(y < -3.6, 3, 1)); L.pon(L.linea([(0, -2), (0, -52)], 3.4), 'corteza', 4, tono=np.where(x < -.4, 3, 1)); L.pon(L.linea(suave([(0, -50), (1, -58), (8, -60), (13, -55)]), 2.4), 'corteza', 5, tono=np.where(y < -57, 3, 2)); L.pon(L.linea([(-3, -30), (3, -33)], 1.6) | L.linea([(-3, -27), (3, -30)], 1.6), 'paja', 7, tono=np.where(x < 0, 3, 1)); L.hilo([(13, -54), (13, -50)], 'paja', 2)
    d = L.r(13, -42, 7.4); mt = 'luzv' if noche else 'vidrio'; L.pon(d < 1, mt, 12, tono=np.where(L.r(10.4, -45, 2.6) < 1, 4, np.where(d < .78, 3, 2)) if noche else np.where(L.r(10.2, -45, 2) < 1, 4, np.where(x + y < -30, 3, np.where(x + y < -25, 2, 1))), luz=noche)
    k = np.sqrt(np.clip(1 - ((y + 42) / 7.4) ** 2, 0, 1)); L.pon((d < 1.04) & ((np.abs(np.abs(x - 13) - 3.4 * k) < .55) | (np.abs(y + 41 - 1.6 * np.sqrt(np.clip(1 - ((x - 13) / 7.4) ** 2, 0, 1))) < .55)), 'paja' if not noche else 'oro', 13, tono=2 if not noche else 2, luz=noche); L.pon(L.caja(11, -51.4, 15, -48.6, 1), 'paja', 14, tono=3); return L
def baranda(w=48):  # dos postes y una cuerda que se comba
    L = Lienzo(w + 12, 28, 6, 22); x, y = L.x, L.y
    for X in (0, w): L.pon(L.caja(X - 2.2, -15, X + 2.2, 1), 'corteza', 4, tono=np.where(x < X - .2, 3, 1)); L.pon(L.r(X, -15, 2.8, 1.8) < 1, 'corteza', 6, tono=np.where(x < X, 4, 2)); L.pon(L.caja(X - 2.4, -12, X + 2.4, -10), 'paja', 7, tono=np.where(x < X, 3, 1))
    s = np.clip(x / w, 0, 1); Y = -11 + 5.4 * 4 * s * (1 - s); L.pon((np.abs(y - Y) < 1.05) & (x > 2) & (x < w - 2), 'paja', 5, tono=np.where((x + y) % 4 < 2.2, 3, 2)); return L
def baranda_v(h=54):  # la misma, vista de canto: baja por el costado
    L = Lienzo(16, h + 26, 8, 20); x, y = L.x, L.y
    for Y in (0, h): L.pon(L.caja(-2.2, Y - 15, 2.2, Y + 1), 'corteza', 4 + Y * .01, tono=np.where(x < -.2, 3, 1)); L.pon(L.r(0, Y - 15, 2.8, 1.8) < 1, 'corteza', 6, tono=np.where(x < 0, 4, 2))
    s = np.clip((y + 11) / h, 0, 1); X = 2.4 * 4 * s * (1 - s); L.pon((np.abs(x - X) < 1.05) & (y > -10) & (y < h - 13), 'paja', 3, tono=np.where((x + y) % 4 < 2.2, 3, 2)); return L
def noray(amarra=True):  # bita de fierro
    L = Lienzo(26, 24, 13, 19); x, y = L.x, L.y; L.pon(L.r(0, -1, 7, 3) < 1, 'hierro', 2, tono=1); L.pon(L.caja(-3.6, -11, 3.6, -1), 'hierro', 3, tono=np.where(x < -1, 3, np.where(x < 1.6, 2, 1))); L.pon(L.r(0, -12, 6, 3.4) < 1, 'hierro', 6, tono=np.where(x + y * 2 < -26, 4, np.where(x < 3, 3, 1)))
    if amarra:
        for Y in (-7.4, -5, -2.6): L.pon((np.abs(y - Y - 1.2 * np.sqrt(np.clip(1 - (x / 5.4) ** 2, 0, 1))) < 1.05) & (np.abs(x) < 5.2), 'paja', 7, tono=np.where((x + Y) % 3.4 < 1.8, 3, 2))
    return L
def gaviota(f):  # quieta y seria; f: 0 mira, 1 ladea la cabeza, 2 duerme
    L = Lienzo(18, 18, 9, 16); P = {'w': ('blanco', 4), 'v': ('blanco', 2), 'g': ('hierro', 3), 'G': ('hierro', 2), 'n': ('nogal', 0), 'o': ('sol', 2), 'k': ('nogal', 0)}
    L.sella(['...ww....\n..wwww...\n.owkww...\noowwww...\n..wwwww..\n..wwgggg.\n..wwggggG\n..vwwGGnn\n...vvv...\n...o.o...\n...o.o...', '....ww...\n...wwww..\n...wkwwo.\n...wwwwoo\n..wwwww..\n..wwgggg.\n..wwggggG\n..vwwGGnn\n...vvv...\n...o.o...\n...o.o...', '.........\n.........\n...www...\n..wwwww..\n..wkkwwgg\n.wwwwoogg\n.wwwggggG\n.vwwwGGnn\n..vvvvv..\n...o.o...\n.........'][f], -4, -10, P); return L
VUELO = ['..n..........n..\n.ngg........ggn.\n..gggg....gggg..\n....gggwwggg....\n......wwww......\n.......wo.......', '................\n................\n.nggggwwwwggggn.\n..nggggwwggggn..\n.......ww.......\n.......wo.......', '................\n.......ww.......\n.....ggwwgg.....\n...gggwwwwggg...\n..ngg..wo..ggn..\n..n..........n..']
def gaviota_v(f): L = Lienzo(22, 14, 11, 10); L.sella(VUELO[f], -8, -6, {'w': ('blanco', 4), 'g': ('hierro', 3), 'n': ('nogal', 1), 'o': ('sol', 2)}); return L
def montonred(i=0):  # red amontonada con flotadores
    L = Lienzo(46, 30, 23, 24); x, y = L.x, L.y; cx, cy, cid = celdas(x, y, 3, 5 + i); k = np.maximum(1 - np.hypot(cx / 18, (cy + 2) / 11), np.maximum(1 - np.hypot((cx + 7) / 10, (cy + 8) / 9), 1 - np.hypot((cx - 8) / 9, (cy + 6) / 8))); q = (k > 0) & (cy < 1); L.pon(q, 'corteza', 3 + 8 * k, tono=np.where(cid > .64, 3, np.where(cid > .26, 2, 1)) - ((cx > 9) & (cid > .26)))
    for X, Y, m in (((-11, -6, 'ladrillo'), (-2, -13, 'crema'), (9, -7, 'ladrillo'), (2, -3, 'ladrillo')) if i == 0 else ((-8, -12, 'crema'), (6, -5, 'ladrillo'), (12, -10, 'ladrillo'))): L.pon(L.r(X, Y, 3) < 1, m, 14, tono=np.where(x + y < X + Y - 1, 4, np.where(x + y < X + Y + 2.4, 3, 1)))
    return L
def nasa(L, X, Y, s=1.):  # jaula de jaibas
    x, y = L.x, L.y; q = L.caja(X - 11, Y - 11, X + 11, Y, 2); L.pon(q, 'nogal', 4, tono=0); L.pon(q & ((np.abs((x - X) % 5.4 - 2.7) < .8) | (np.abs((y - Y) % 5.4 - 2.7) < .7)), 'madera', 6, tono=np.where(x < X, 3, 2)); L.pon(filo(q, 1.4), 'madera', 7, tono=np.where(y < Y - 9, 4, np.where(x < X, 2, 1)))
def nasas(noche=False): L = Lienzo(52, 40, 26, 34); nasa(L, -11, 0); nasa(L, 12, 0); nasa(L, 1, -11); [L.sella('k.k', X, Y, {'k': ('luzv', 3, 1)}) for X, Y in ((-13, -6), (11, -5)) if noche]; L.pon(L.linea([(-4, -22), (2, -26), (7, -22)], 1.8), 'paja', 9, tono=3); return L
def caja_pez(i=0):  # cajón con hielo y pescados que miran
    L = Lienzo(42, 32, 21, 26); x, y = L.x, L.y; q = L.caja(-15, -11, 15, 0, 1); L.pon(q, 'miel', 4, tono=np.where(np.abs((y + 11) % 5.6 - 2.8) < .5, 1, np.where(x < -4, 3, 2))); L.pon(L.caja(-15, -11, -12, 0) | L.caja(12, -11, 15, 0), 'miel', 6, tono=np.where(x < 0, 4, 1)); cx, cy, cid = celdas(x, y, 3.2, 8 + i); L.pon((np.hypot(cx / 14, (cy + 11) / 5.4) < 1) & (y < -9), 'celeste', 5, tono=np.where(cid > .5, 4, 3))
    for X, Y in ((-7, -12), (5, -14)) if i == 0 else ((-3, -14), (7, -11)): g, p = COSITAS['pescado']; L.sella(g, X - 5, Y - 3, p)
    return L
def tendal(noche=False):  # pescados secándose al sol, todos con la misma cara
    L = Lienzo(84, 56, 42, 48); x, y = L.x, L.y
    for X in (-32, 32): L.pon(L.linea([(X, -38), (X - 5, 0)], 2.4) | L.linea([(X, -38), (X + 5, 0)], 2.4), 'corteza', 3, tono=np.where(x < X, 3, 1))
    L.pon(L.linea([(-37, -37), (37, -37)], 2.6), 'corteza', 5, tono=np.where(y < -37, 3, 1))
    for i, X in enumerate((-24, -14, -4, 6, 16, 25)): h = 15 + (i * 7) % 5; M = L.en(X, -36, (-3, 2, 0, 4, -2, 1)[i]); u = M.y / h; q = (np.abs(M.x) < 3.9 * np.sin(np.clip(u * .86 + .1, 0, 1) * math.pi) ** .7) & (M.y > 1) & (M.y < h); q |= (np.abs(M.x) < 1 + (M.y - h + 2) * .9) & (M.y > h - 2) & (M.y < h + 3.4); m = ('hierro', 'rosa', 'hierro', 'albura', 'hierro', 'rosa')[i]; L.pon(q, m, 8, tono=np.where(M.x < -.6, 4 if m != 'rosa' else 3, np.where(M.x < 1.8, 3 if m != 'rosa' else 2, 1))); L.sella('k', X - 1, -31, {'k': ('nogal', 0)}); L.sella('kk', X, -28, {'k': ('nogal', 1)})
    return L
def cajon(i=0):  # cajón de carga, con marca
    L = Lienzo(32, 32, 16, 27); x, y = L.x, L.y; L.pon(L.caja(-11, -21, 11, -15), 'miel', 4, tono=np.where(np.abs((x + 11) % 7.4) < .8, 2, 4)); q = L.caja(-11, -15, 11, 0); L.pon(q, 'miel', 3, tono=np.where(np.abs((y + 15) % 5 ) < .8, 1, np.where(x < 2, 3, 2))); L.pon(filo(q, 2), 'miel', 5, tono=np.where((x < -9) | (y < -13), 3, 1)); L.sella(('..a..\n.aaa.\naa.aa\n..a..', 'a..aa\n.aaaa\na..aa', '.a.a.\naaaaa\n.aaa.\n..a..')[i % 3], -2, -10, {'a': ('nogal', 1)}); return L
def tinaja(f=0, noche=False):  # tinajón de greda; adentro vive un pulpo que se asoma
    L = Lienzo(34, 44, 17, 38); x, y = L.x, L.y; w = 11.5 * np.sin(np.clip((y + 25) / 25, 0, 1) * 2.5 + .55) ** .7; q = (np.abs(x) < w) & (y > -25) & (y < 0); u = x / np.maximum(w, 1); L.pon(q, 'lila', 4, tono=np.where(u < -.4, 3, np.where(u < .3, 2, 1))); L.pon(q & (np.abs(y + 15 - 1.4 * np.sin(x * 1.1)) < 1.2), 'crema', 5, tono=np.where(u < 0, 3, 1)); L.pon((L.r(0, -25, 8.6, 3) < 1), 'lila', 6, tono=np.where(L.r(0, -24.6, 6.6, 1.9) < 1, 0, np.where(x < 2, 4, 2)))
    if f:
        h = [0, 3, 8][f]; q = (L.r(0, -25 - h + 3, 5.6, 5.4) < 1) & (y < -24.4); L.pon(q, 'coral', 8, tono=np.where(x + y < -29 - h, 4, np.where(x < 3, 3, 2))); L.sella('k..k' if f == 1 else 'w..w\nk..k', -2, -23 - h, {'k': ('nogal', 0), 'w': ('blanco', 4)})
        if f == 2: L.pon(L.linea(suave([(6, -26), (10, -29), (12, -25), (10, -21)]), 2.4), 'coral', 9, tono=3); L.pon(L.linea(suave([(-6, -26), (-10, -27), (-11, -22)]), 2.4), 'coral', 9, tono=3)
    return L
def rollo(): L = Lienzo(28, 20, 14, 15); x, y = L.x, L.y; [L.pon((L.r(0, Y, 10, 4.4) < 1) & (L.r(0, Y, 5, 1.8) > 1), 'paja', 3 + i, tono=np.where((x + y * 2 + i * 3) % 5 < 2.6, 3, 2) - (x > 5)) for i, Y in enumerate((-3, -5.4, -7.8))]; L.pon(L.linea([(9, -3), (13, 1)], 2), 'paja', 5, tono=2); return L
def ancla(): L = Lienzo(38, 44, 19, 38); x, y = L.x, L.y; M = L.en(0, 0, 14); L.pon(M.caja(-1.8, -30, 1.8, -3), 'hierro', 4, tono=np.where(M.x < 0, 3, 1)); L.pon(M.caja(-8, -26, 8, -23), 'hierro', 5, tono=np.where(M.y < -24.4, 3, 1)); a = M.r(0, -15, 14, 13); L.pon((a < 1) & (a > .76) & (M.y > -10), 'hierro', 4, tono=np.where(M.x < 0, 3, 1)); L.pon(M.poli((-17, -9), (-10, -15), (-9, -7)) | M.poli((17, -9), (10, -15), (9, -7)), 'hierro', 6, tono=np.where(M.x < 0, 4, 2)); L.pon((M.r(0, -33, 4) < 1) & (M.r(0, -33, 1.8) > 1), 'hierro', 5, tono=3); return L
def cania(f=0):  # caña apoyada en la baranda: el hilo cae al agua y el flotador pica de vez en cuando
    L = Lienzo(70, 74, 12, 46); L.pon(L.linea([(0, 0), (34, -36)], 2), 'madera', 4, tono=np.where(L.x + L.y < -2, 4, 2)); L.pon(L.linea([(34, -36), (44, -42)], 1.2), 'madera', 4, tono=3); L.pon(L.r(6, -5, 2.6) < 1, 'hierro', 6, tono=3); Y = 18 + [0, 0, 1, 3][f]; L.hilo([(44, -42), (46, Y - 3)], 'crema', 2); L.pon((L.r(46, Y, 2.6) < 1) & (L.y < 19), 'ladrillo', 5, tono=np.where(L.y < Y, 4, 2)); L.sella('aaa..aaa' if f % 2 else '.aa..aa.', 42, 20, {'a': ('mar', 4)}); return L
def balde(): L = Lienzo(20, 24, 10, 19); x, y = L.x, L.y; w = 6 + (-y) * .16; q = (np.abs(x) < w) & (y > -11) & (y < 0); L.pon(q, 'hierro', 3, tono=np.where(x < -2.4, 4, np.where(x < 2.4, 3, 1))); L.pon(L.r(0, -11, 7.8, 2.6) < 1, 'hierro', 4, tono=np.where(L.r(0, -10.6, 6, 1.7) < 1, 1, 4)); L.sella('a...a\naa.aa\n.aba.\n.bbb.', -1, -16, {'a': ('hierro', 4), 'b': ('hierro', 2)}); L.hilo([(-7, -11), (0, -15), (7, -11)], 'hierro', 2); return L
def barril_(): L = Lienzo(28, 32, 14, 27); x, y = L.x, L.y; w = 9 + 1.8 * np.sin(np.clip((y + 21) / 21, 0, 1) * math.pi); q = (np.abs(x) < w) & (y > -21) & (y < 1.4 * np.sqrt(np.clip(1 - (x / w) ** 2, 0, 1))); u = x / w; L.pon(q, 'madera', 4, tono=np.where(np.abs(np.sin(np.arcsin(np.clip(u, -1, 1)) * 4)) < .17, 0, np.where(u < -.42, 3, np.where(u < .3, 2, 1)))); [L.pon(q & (np.abs(y - Y - 1.6 * (1 - u * u)) < 1.2), 'hierro', 6, tono=np.where(u < -.1, 3, 1)) for Y in (-17, -5)]; L.pon(L.r(0, -21, 9, 3) < 1, 'madera', 7, tono=np.where(L.r(0, -20.6, 7, 2) < 1, 2, 4)); return L
def flotadores():  # canasto con flotadores de vidrio para vender
    L = Lienzo(36, 34, 18, 28); x, y = L.x, L.y
    for X, Y, r, m in ((-6, -14, 5.4, 'vidrio'), (6, -14, 5, 'azul'), (0, -19, 5.4, 'vidrio')): d = L.r(X, Y, r); L.pon(d < 1, m, 4, tono=np.where(L.r(X - 1.6, Y - 1.8, 1.4) < 1, 4, np.where(x + y < X + Y, 3, np.where(x + y < X + Y + 3.4, 2, 1))))
    q = (np.abs(x) < 11 + y * -.14) & (y > -10) & (y < 0); L.pon(q, 'miel', 8, tono=np.where(((x + 40) // 3.4 + (y + 12) // 2.8) % 2 < 1, 3, 2) - (x > 5)); L.pon((np.abs(y + 10) < 1.5) & (np.abs(x) < 13), 'miel', 10, tono=np.where(x < 3, 4, 2)); return L
def gato(f, noche=False):  # gato del puerto, negro, con la cola que se mueve
    L = Lienzo(26, 24, 13, 20); P = {'n': ('nogal', 0), 'm': ('nogal', 2), 'o': ('luzv', 3, 1) if noche else ('sol', 3), 'r': ('rosa', 2), 'w': ('crema', 3)}
    L.sella(['n...n......\nnn.nn......\nnnnnn......\nnonon......\nnnrnn....n.\n.nnnnn...n.\n.nwnnnn.nn.\n.nnnnnnnn..\n.nn.nnn....\n.nn.nn.....', 'n...n......\nnn.nn......\nnnnnn......\nnonon....nn\nnnrnn....n.\n.nnnnn...n.\n.nwnnnn.nn.\n.nnnnnnnn..\n.nn.nnn....\n.nn.nn.....', 'n...n......\nnn.nn......\nnnnnn......\nnmnmn......\nnnrnn......\n.nnnnn..nn.\n.nwnnnn.nn.\n.nnnnnnnn..\n.nn.nnn....\n.nn.nn.....'][f], -5, -10, P); return L
def gato_duerme(f): L = Lienzo(26, 16, 13, 12); L.sella('...........\n.n.n.nnnn..\n.nnnnnnnnn.\nnmnmnnnnnnn\nnnrnnnnnnnn\n.nnnnnnnn..' if f == 0 else '.....nn....\n.n.nnnnnn..\n.nnnnnnnnn.\nnmnmnnnnnnn\nnnrnnnnnnnn\n.nnnnnnnn..', -5, -5, {'n': ('hierro', 2), 'm': ('nogal', 0), 'r': ('rosa', 3)}); return L
def jaiba(f): L = Lienzo(22, 16, 11, 12); L.sella(['aa.......aa\n.a.......a.\n.aa.k.k.aa.\n..aabbbaa..\n..abbbbba..\n.a.aaaaa.a.\na..a...a..a', '..aa...aa..\n.a.......a.\n.aa.k.k.aa.\n..aabbbaa..\n..abbbbba..\na..aaaaa..a\n..a.a.a.a..'][f], -5, -6, {'a': ('coral', 3), 'b': ('coral', 4), 'k': ('nogal', 0)}); return L
def medusa(f, noche=True):  # solo de noche, bajo el agua
    L = Lienzo(24, 30, 12, 12); x, y = L.x, L.y; w = [7.4, 6.6, 5.6, 6.6][f]; h = [5, 5.8, 6.8, 5.8][f]; q = (L.r(0, 0, w, h) < 1) & (y < 1.4 + .8 * np.sin(x * 1.7)); L.pon(q, 'magia', 3, tono=np.where(L.r(-1.6, -1.6, w * .4, h * .4) < 1, 4, np.where(L.r(0, 0, w * .76, h * .76) < 1, 3, 2)), luz=True)
    for i, X in enumerate((-4, -1.4, 1.4, 4)): c = X * w / 7 + 1.2 * np.sin(y * .7 + f * 1.57 + i); L.pon((np.abs(x - c) < .6) & (y > 1) & (y < 9 + (i % 2) * 4 - w * .3), 'magia', 2, tono=np.where(y > 7, 1, 2), luz=True)
    L.suave = True; return L
def botella(f): L = Lienzo(22, 14, 11, 9); M = L.en(0, -2 + f * .6, -24); L.pon(M.caja(-6, -2.6, 3, 2.6, 2) | M.caja(2, -1.2, 7, 1.2), 'vidrio', 3, tono=np.where(M.y < -.8, 4, 2)); L.pon(M.caja(-4.4, -1.4, 1, 1.4), 'papel', 4, tono=3); L.pon(M.caja(6.4, -1.4, 8.6, 1.4), 'miel', 4, tono=2); L.borra(L.y > 1.6); L.sella('aaa...aaa', -5, 2, {'a': ('mar', 4)}); return L
def ojos_agua(i): L = Lienzo(14, 6, 7, 3); L.sella(('aa..aa', 'a..a', 'aa.aa\n.a.a.')[i], -3, -1, {'a': ('luzv', 3, 1)}); L.suave = True; return L
def balanza():  # romana del puerto
    L = Lienzo(48, 60, 24, 53); x, y = L.x, L.y; L.pon(L.caja(-9, -5, 9, 0, 1), 'corteza', 3, tono=np.where(y < -3.6, 3, 1)); L.pon(L.linea([(0, -3), (0, -42)], 3.4), 'corteza', 4, tono=np.where(x < 0, 3, 1)); L.pon(L.linea([(-18, -37), (18, -41)], 2.4), 'oro', 6, tono=np.where(y < -39 - x * .11, 4, 2)); L.pon(L.r(0, -42, 4) < 1, 'oro', 8, tono=np.where(x + y < -42, 4, 2))
    for X, Y in ((-17, -18), (17, -22)): L.hilo([(X, Y - 19), (X - 6, Y)], 'paja', 2); L.hilo([(X, Y - 19), (X + 6, Y)], 'paja', 2); L.pon((L.r(X, Y, 8, 4) < 1) & (y > Y - 1), 'oro', 7, tono=np.where(x < X, 3, 1))
    g, p = COSITAS['pescado']; L.sella(g, -23, -24, p); L.pon(L.caja(13, -29, 21, -22, 1), 'hierro', 6, tono=np.where(x < 16, 3, 1)); return L
def letrero_obra(n, noche=False):  # el plano del barco y una luz por cada nivel que se junta entre todos
    L = Lienzo(58, 62, 29, 54); x, y = L.x, L.y
    for X in (-16, 16): L.pon(L.caja(X - 1.8, -38, X + 1.8, 0), 'madera', 2, tono=np.where(x < X, 3, 1))
    q = L.caja(-23, -45, 23, -14, 1.6); L.pon(q, 'miel', 5, tono=np.where(y < -43, 4, 3)); L.pon(filo(q, 1.4), 'miel', 6, tono=np.where((y < -43) | (x < -21), 4, 1)); L.pon(L.caja(-19, -41, 19, -20), 'azul', 7, tono=1); L.sella('.........a.........\n......aa.a.aa......\n......aaaaaaa......\n......aaaaaaa......\n.........a.........\nb........a.......bb\nbbbbbbbbbbbbbbbbbb.\n.b.b.b.b.b.b.b.b...\n..bbbbbbbbbbbbbb...', -9, -39, {'a': ('celeste', 2), 'b': ('celeste', 3)}); L.pon(L.caja(-19, -28, 19, -27.4), 'azul', 8, tono=2)
    for i, X in enumerate((-12, 0, 12)): on = i < n; L.pon(L.r(X, -17, 2.8) < 1, 'luzv' if on else 'nogal', 9, tono=np.where(x + y < X - 18, 4 if on else 2, 3 if on else 1), luz=on and noche)
    L.pon(L.caja(-9, -12, 9, -4, 1), 'cobre', 8, tono=np.where(y < -10.6, 4, np.where(x < 0, 3, 2))); L.pon(L.caja(-4, -11.4, 4, -10), 'nogal', 9, tono=0); return L  # alcancía
def parante():  # poste con cordón de terciopelo, a la entrada de la boca
    L = Lienzo(16, 26, 8, 21); x, y = L.x, L.y; L.pon(L.r(0, -1, 5, 2.4) < 1, 'oro', 2, tono=np.where(x < 0, 3, 1)); L.pon(L.caja(-1.3, -16, 1.3, -1), 'oro', 3, tono=np.where(x < 0, 3, 1)); L.pon(L.r(0, -17, 2.6) < 1, 'oro', 4, tono=np.where(x + y < -17.6, 4, 2)); return L
def cordon(w=30): L = Lienzo(w + 6, 14, 3, 4); s = np.clip(L.x / w, 0, 1); Y = 7 * 4 * s * (1 - s); L.pon((np.abs(L.y - Y) < 1.5) & (L.x > 0) & (L.x < w), 'ladrillo', 3, tono=np.where(L.y < Y - .2, 3, 1)); return L
def rarezas(f, noche=True):  # quien atiende la boca: capucha, dos luces y un collar de espinas de pescado
    L = Lienzo(30, 36, 15, 31); x, y = L.x, L.y; b = [0, 1][f]; w = 4.4 + np.clip((y + 20 - b) / 20, 0, 1) * 5.4; q = (np.abs(x) < w) & (y > -17 + b) & (y < 0); L.pon(q, 'morado', 3, tono=np.where(x < -3, 2, np.where(x < 3, 1, 0)), luz=noche); L.pon(L.poli((-8, -13 + b), (-6, -20 + b), (2, -28 + b), (5, -24 + b), (8, -13 + b)) | (L.r(0, -15 + b, 8, 6.4) < 1), 'morado', 5, tono=np.where(x < -2, 3, np.where(x < 4, 2, 1)), luz=noche); L.pon(L.r(.4, -14 + b, 5.4, 4.6) < 1, 'nogal', 6, tono=0, luz=noche)
    L.sella('aa..aa\naa..aa', -3, -15 + b, {'a': ('luzv', 4, 1)}); L.sella('c.c.c\n.ccc.', -2, -8 + b, {'c': ('crema', 3, 1)}); L.pon((np.abs(x) < w) & (y > -1.6) & (y < 0), 'oro', 7, tono=2, luz=noche); return L
def macetas(i=0):  # flores en baldes de lata para la vereda
    L = Lienzo(46, 38, 23, 32); x, y = L.x, L.y
    for j, (X, Y, c) in enumerate(((-11, -2, 'rosa'), (11, -1, 'crema'), (0, 1, 'rosa' if i else 'lila'))): w = 5 - (y - Y) * .14; q = (np.abs(x - X) < w) & (y > Y - 9) & (y < Y); ramo(L, X, Y - 14, 6.4, c, 90 + j + i * 7, 9); L.pon(q, 'hierro', 34 + j, tono=np.where(x < X - 1.6, 4, np.where(x < X + 1.6, 3, 1))); L.pon((np.abs(y - Y + 9) < 1.1) & (np.abs(x - X) < 7), 'hierro', 36 + j, tono=np.where(x < X, 4, 2))
    return L
def cartel_pez(): return cartel('....aaa..a\n..aaaaaaaa\n.akaaaaaa.\n..aaaaaaaa\n....aaa..a', {'a': ('nogal', 1), 'k': ('crema', 4)}, 19, 12, 22, 'miel', 3, -1)
def banca_puerto(): L = Lienzo(48, 30, 24, 25); x, y = L.x, L.y; [L.pon(L.caja(X - 2, -9, X + 2, 0), 'corteza', 2, tono=np.where(x < X, 2, 1)) for X in (-15, 15)]; L.pon(L.caja(-20, -20, 20, -14, 1), 'madera', 3, tono=np.where(y < -18.6, 4, np.where(x < 4, 3, 2))); L.pon(L.caja(-17, -14, -14, -9) | L.caja(14, -14, 17, -9), 'corteza', 2, tono=1); L.pon(L.caja(-21, -11, 21, -6, 1), 'madera', 5, tono=np.where(y < -9.4, 4, np.where(x < 4, 3, 1))); return L
def amarra(x1, y1, pan, g=2.2):  # cabo grueso que se comba entre dos puntos
    X0, Y0, X1, Y1 = min(0, x1), min(0, y1), max(0, x1), max(0, y1) + abs(pan); L = Lienzo(int(X1 - X0) + 12, int(Y1 - Y0) + 12, int(6 - X0), int(6 - Y0)); P = [(x1 * u, y1 * u + pan * 4 * u * (1 - u)) for u in np.linspace(0, 1, 13)]; q = L.linea(P, g); L.pon(q, 'paja', 3, tono=np.where((L.x + L.y) % 4.4 < 2.4, 3, 1)); return L
def rompe(f, i): return lambda n: [f(), C.grieta(f(), i + 2), C.grieta(C.grieta(f(), i + 2), i + 22, 4)]
# ---------- láminas y dónde va cada cosa ----------
VENTAS = [('espada', 'pocion', 'pescado', 'libro', 'huevo', 'gorro'), ('concha', 'cristal', 'pan', 'planta', 'escudo', 'pocion'), ('gorro', 'farolito', 'libro', 'pan', 'cristal', 'espada'), ('huevo', 'planta', 'concha', 'pescado', 'pocion', 'escudo'), ('cristal', 'escudo', 'huevo', 'concha', 'pan', 'libro')]
SPR = {'arcoPlaza': lambda n: [arco_plaza(n)], 'barcaza': lambda n: barca(n, False), 'barcazaN': lambda n: barca(n, True), 'mirada': lambda n: mirada(), 'faro': lambda n: [faro(n)], 'llamaFaro': lambda n: [llama_faro(f, n) for f in range(4)], 'hiloHumo': lambda n: [hilo_humo(f) for f in range(4)],
       **{'puesto%d' % i: (lambda i: lambda n: [puesto(i, 0, n), puesto(i, 1, n, VENTAS[i])])(i) for i in range(5)}, 'olla': lambda n: [olla(f, n) for f in range(4)], 'huellaOlla': lambda n: [huella_olla()], 'naipes': lambda n: [naipes(n)], 'taburete': lambda n: [taburete()], 'barcaFlores': lambda n: [barca_flores(f, n) for f in range(4)], 'barcaSopa': lambda n: [barca_sopa(f, n) for f in range(4)],
       'boteRed': lambda n: [bote(f) for f in range(4)], 'boteCofre': lambda n: [bote(f, 'cofre') for f in range(4)], 'barco': lambda n: [barco(e, n) for e in range(3)], 'barcoListo': lambda n: [barco(3, n)], 'grua': lambda n: [grua()], 'proa': lambda n: [proa(n)], 'farolBoya': lambda n: [farol_boya(n)], 'baranda': lambda n: [baranda()], 'barandaV': lambda n: [baranda_v(44)], 'barandaC': lambda n: [baranda_v(30)], 'noray': lambda n: [noray()],
       'gaviota': lambda n: [gaviota(f) for f in range(3)], 'gaviotaVuela': lambda n: [gaviota_v(f) for f in range(3)], 'red1': lambda n: [montonred(1)], 'nasas': lambda n: [nasas(n)], 'cajaPez0': lambda n: [caja_pez(0)], 'cajaPez1': lambda n: [caja_pez(1)], 'tendal': lambda n: [tendal(n)], **{'cajon%d' % i: rompe((lambda i: lambda: cajon(i))(i), i) for i in range(3)}, 'barril': rompe(barril_, 5), 'tinajaRompe': rompe(tinaja, 9), 'tinaja': lambda n: [tinaja(f, n) for f in range(3)],
       'rollo': lambda n: [rollo()], 'ancla': lambda n: [ancla()], 'cania': lambda n: [cania(f) for f in range(4)], 'balde': lambda n: [balde()], 'flotadores': lambda n: [flotadores()], 'gato': lambda n: [gato(f, n) for f in range(3)], 'gatoDuerme': lambda n: [gato_duerme(f) for f in range(2)], 'jaiba': lambda n: [jaiba(f) for f in range(2)], 'medusa': lambda n: [medusa(f) for f in range(4)], 'botella': lambda n: [botella(f) for f in range(2)], **{'ojosAgua%d' % i: (lambda i: lambda n: [ojos_agua(i)])(i) for i in range(3)},
       'balanza': lambda n: [balanza()], 'letreroObra': lambda n: [letrero_obra(k, n) for k in range(4)], 'parante': lambda n: [parante()], 'cordon': lambda n: [cordon()], 'rarezas': lambda n: [rarezas(f, n) for f in range(2)], 'macetas0': lambda n: [macetas(0)], 'macetas1': lambda n: [macetas(1)], 'cartelPez': lambda n: [cartel_pez()], 'banca': lambda n: [banca_puerto()], 'humo': lambda n: [C.humo(f, 'bordillo') for f in range(6)], 'vapor': lambda n: [C.humo(f, 'crema') for f in range(6)],
       'cabo0': lambda n: [amarra(-6, 50, 5)], 'cabo1': lambda n: [amarra(-13, 55, 6)], 'cabo2': lambda n: [amarra(18, 52, -5)], 'cabo3': lambda n: [amarra(30, -26, 9)]}
PESADOS = ['barcaza', 'barcazaN', 'barco', 'barcoListo', 'faro', 'barcaFlores', 'barcaSopa', 'olla']
# el barco: 'barco' (cuadros 0, 1 y 2) con la 'grua' en (706, 480) mientras lo construyen, y 'barcoListo' al terminar; 'huellaOlla' va donde se para Panchito cuando no está
COSAS = [('arcoPlaza', 360, 214), ('faro', *FARO), ('hiloHumo', 102, 48, {'d': 1, 's': 1, 'z': 233}), ('llamaFaro', 100, 52, {'n': 1, 's': 1, 'z': 233}), ('barcaza', *BARCAZA, {'d': 1}), ('barcazaN', *BARCAZA, {'n': 1}), ('mirada', *BARCAZA, {'n': 1, 's': 1, 'z': 266.2}), ('gaviota', 590, 64, {'d': 1, 's': 1, 'z': 266.4}),
         ('puesto0', 214, 246, {'f': 1}), ('puesto1', 84, 334, {'f': 1}), ('puesto2', 164, 341), ('puesto3', 244, 345, {'f': 1}), ('puesto4', 636, 350), ('gatoDuerme', 234, 280, {'z': 345.2, 's': 1}), ('olla', 452, 304), ('naipes', 498, 336), ('taburete', 477, 341), ('taburete', 520, 343),
         ('barcaFlores', 446, 432), ('barcaSopa', 318, 436), ('boteRed', 222, 434), ('boteCofre', 384, 498), ('barcoListo', 640, 510), ('proa', -18, 520), ('letreroObra', 567, 400, {'f': 3}),
         ('baranda', 176, 212), ('barandaV', 480, 214), ('barandaV', 100, 382), ('barandaV', 638, 378), ('farolBoya', 300, 230), ('farolBoya', 420, 230, {'m': 1}), ('farolBoya', 50, 368, {'m': 1}), ('farolBoya', 292, 368), ('farolBoya', 531, 368), ('farolBoya', 668, 300, {'m': 1}), ('farolBoya', 171, 432), ('farolBoya', 252, 470), ('farolBoya', 540, 454, {'m': 1}),
         ('noray', 486, 288), ('noray', 680, 286), ('noray', 398, 366), ('noray', 278, 366), ('noray', 489, 366), ('noray', 105, 448), ('gaviota', 680, 274, {'z': 287, 's': 1}), ('gaviota', 105, 436, {'z': 449, 's': 1}), ('cabo0', 277, 358, {'z': 420, 's': 1}), ('cabo1', 397, 358, {'z': 420, 's': 1}), ('cabo2', 490, 358, {'z': 420, 's': 1}), ('cabo3', 74, 434, {'z': 521, 's': 1}),
         ('nasas', 560, 484), ('red1', 676, 452), ('cajaPez0', 68, 356), ('cajaPez1', 80, 368), ('gato', 74, 344, {'z': 357}), ('balanza', 130, 430), ('tendal', 136, 492), ('banca', 200, 474), ('cania', 236, 488), ('balde', 176, 486), ('cartelPez', 188, 367),
         ('barril', 178, 268), ('barril', 62, 262), ('cajon0', 292, 232), ('cajon1', 276, 240), ('cajon2', 90, 267), ('barril', 658, 360), ('tinaja', 320, 240), ('rollo', 414, 364), ('ancla', 552, 512), ('flotadores', 122, 264), ('jaiba', 614, 432), ('macetas1', 382, 360), ('macetas0', 472, 363),
         ('parante', 548, 290), ('cordon', 520, 276, {'z': 290, 's': 1}), ('parante', 520, 290), ('rarezas', 586, 274, {'n': 1}), ('botella', 500, 458), ('medusa', 344, 478, {'n': 1, 's': 1}), ('medusa', 470, 486, {'n': 1, 's': 1}), ('medusa', 514, 408, {'n': 1, 's': 1}), ('medusa', 24, 300, {'n': 1, 's': 1}), ('medusa', 704, 330, {'n': 1, 's': 1}),
         ('ojosAgua0', 256, 378, {'n': 1, 's': 1}), ('ojosAgua1', 520, 379, {'n': 1, 's': 1}), ('ojosAgua2', 210, 504, {'n': 1, 's': 1}), ('gaviotaVuela', 520, 140, {'d': 1, 's': 1, 'z': 600}), ('gaviotaVuela', 196, 74, {'d': 1, 's': 1, 'z': 600}), ('gaviotaVuela', 300, 470, {'d': 1, 's': 1, 'z': 600})]
CAL, AMB, MOR = '#ffcf87', '#ffb458', '#c87cff'
LUCES = {'arcoPlaza': [[-35, -58, 44, CAL, .9], [35, -58, 44, CAL, .9]], 'llamaFaro': [[0, -14, 120, '#ffc870', 1], [0, 150, 70, AMB, .6]], 'barcazaN': [[-11, -92, 74, '#ffd98a', .9], [0, 6, 104, MOR, .95], [0, -34, 70, MOR, .7]], 'farolBoya': [[13, -40, 40, AMB, .9], [8, 0, 56, AMB, .85]], **{'puesto%d' % i: [[0, -30, 44, AMB, .9], [0, 8, 62, AMB, .95]] for i in (0, 1, 3)}, 'olla': [[-32, -60, 46, AMB, .9], [0, 8, 70, AMB, .9]], 'naipes': [[10, -22, 30, CAL, .8]], 'barcaFlores': [[-44, -44, 44, AMB, .9], [0, -20, 60, AMB, .6]], 'barcaSopa': [[0, -46, 58, AMB, 1]], 'letreroObra': [[0, -17, 34, AMB, .7]], 'barcoListo': [[-47, -54, 40, AMB, .8], [70, -72, 44, AMB, .9], [-34, -98, 60, AMB, .8], [32, -104, 60, AMB, .7]], 'proa': [[28, -62, 30, AMB, .6], [62, -66, 30, AMB, .6]], 'medusa': [[0, 0, 26, '#a48cff', .7]]}
_c = lambda n: list(range(n))
EX = {'cielo': 98, 'luna': [676, 30], 'aire': [['#5f7fb4', '#86a6c8', '#b4cad6', '#e4e0d4'], ['#f6f2ea', '#c6d2dc', '#94a9c4'], .9, .05], 'velo': ['#3346b8', .6], 'sol': .6, 'sombra': 1.15, 'niebla': [96, 200], 'bruma': [.1, .3], 'alba': .4, 'vineta': [.24, .36], 'humos': [['barcazaN', 43, -178, 'humo'], ['barcaSopa', -15, -50, 'vapor'], ['barcaSopa', 8, -50, 'vapor'], ['olla', 20, -86, 'vapor']], 'cuerdas': [[126, 82, 300, 172, 26, 0, 215], [420, 172, 505, 98, 14, 0, 262], [292, 351, 411, 353, 8, 0, 369], [411, 353, 531, 351, 8, 0, 369]],
      'anima': {'barcaza': [1.3, _c(4)], 'barcazaN': [1.3, _c(4)], 'mirada': [1.6, [0, 0, 0, 0, 0, 2, 0, 0, 1, 1, 1, 2, 1, 0]], 'llamaFaro': [6, _c(4)], 'hiloHumo': [3, _c(4)], 'olla': [5, [0, 0, 0, 0, 0, 0, 1, 2, 3, 2, 1, 0]], 'barcaFlores': [1.6, _c(4)], 'barcaSopa': [1.6, _c(4)], 'boteRed': [1.4, _c(4), 1], 'boteCofre': [1.4, _c(4), 1], 'gaviota': [1, [0, 0, 0, 1, 0, 1, 1, 0, 0], 1], 'gaviotaVuela': [5, [0, 1, 2, 1, 1, 1, 1, 1], 1], 'tinaja': [1.2, [0, 0, 0, 1, 1, 2, 2, 1, 0, 0, 1, 0]], 'cania': [2, [0, 1, 0, 1, 0, 1, 2, 3, 2, 0]], 'gato': [2, [0, 1, 0, 1, 0, 0, 2, 0], 1], 'gatoDuerme': [1, [0, 1]], 'jaiba': [4, [0, 1, 0, 1, 0, 0, 0, 0, 0]], 'medusa': [2.4, _c(4), 1], 'botella': [1.4, [0, 1], 1], 'rarezas': [1.2, [0, 1]]}}
