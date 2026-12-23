# El Huerto nuevo: el molino que mira, los bancales de cada persona, el campo de calabazas, el horno caracol, el invernadero raro y el gallinero de calabaza.
import sys, math, numpy as np
from lienzo import *
from piezas import *
# El ánimo: última hora de la tarde. Todo es ámbar y las sombras son violetas; lo único rojo anaranjado son las calabazas y la fruta. De noche el campo se vuelve violeta y el invernadero, turquesa.
tinta(pasto='4a2348 824648 b87540 d09648 e8b860', hojarasca='5a3050 8c5758 c08a66 dcae7e f0d29c', surco='220e2e 3a1a40 5c2e4c 80485a a86c66', trigo='5e2c3e 98522e d09034 efbf50 fde8a0', musgo='140a24 28142f 48223e 744040 b0743c',
      hoja='2a1c34 4e363a 7e5e3e ac8a48 dabb66', hojaO='160c28 2a1832 4a2a3c 74463e a8743e', hojaN='4c1a3c 8a3640 c8642e ec9e44 fbd888', hojaR='3c1040 6c1f4c a23a52 d06a60 f0a48a', nogal='170a24 2c1538 4a264e 70405a a06a66', madera='24102e 42203c 6e3e46 9e6450 d09a66',
      miel='3c1e3a 70423f a86a44 d8a058 f6d492', corteza='1c1028 34203c 563a50 7e5c68 b08c88', albura='2a1a40 4c3458 785876 a88694 dcc0b4', tronco='1e1028 3a1e38 5e3444 8a5650 bc8c68', pizarra='1a102e 32204c 54396c 80608e b698ae', bordillo='2c1c42 4e3662 7c5a88 ae8ea6 dec0c2',
      ladrillo='34123a 64264a 9a4248 c87454 eaac7c', greda='42203c 74383e aa5e42 d69456 f4cc8e', cobre='581038 961e2e dc4420 ff7e2e ffbc62', coral='5a0e3a 981c44 da344a f4685e ffb298', crema='6a4a68 9c7888 ccaaa0 ecd6b6 fff4da', rio='1c103c 362262 5e3e80 a8748c f8d29c',
      lejos1='cf9a80 dba988 e9c498 f4d8ae fbe9ca', lejos2='7c4c6a a36e6e c49272 dcb080 eecf9c', lejos3='4c2852 703e5c 9a5e5a be845a daaa68', hierro='170e2a 2e2044 4e3a62 7c6688 b8a2b0', brasa='2a0c34 521646 862a50 b84a54 e08262', magia='0f3a5a 1c7a86 3cc0b0 90ecc8 f0fff0',
      paja='6a3a40 a4683e d49e4c f2ca74 fdecb0', lila='3a1c52 5e3878 8c609e b88eb8 e2c6d6', rosa='5e2050 963c60 c86a74 eaa288 fad8bc', vidrio='4a3666 7a5e86 b08e98 e6c8a4 fff2d0')
W, H = 720, 520
MOLINO, HORNO, INVER, GALLI, NORIA = (292, 216), (462, 226), (100, 224), (636, 380), (206, 230)
MAIN = suave([(672, 150), (669, 190), (664, 228), (652, 250), (604, 262), (520, 264), (430, 260), (340, 266), (250, 262), (170, 266), (104, 262), (100, 240)])
SUR = suave([(350, 268), (358, 320), (350, 380), (358, 432), (356, 462)])
CANAL = suave([(206, 212), (204, 224), (196, 240), (188, 290), (188, 392), (174, 414), (130, 422), (60, 418), (-24, 426)])
def camino_(x, y): return np.minimum.reduce([lejos(x, y, MAIN, 1.35)[0] - np.clip(20 - np.maximum(230 - y, 0) * .11, 6, 20), lejos(x, y, SUR, 1.1)[0] - 13, (np.hypot((x - 356) / 44, (y - 464) / 18) - 1) * 18, lejos(x, y, [(100, 262), (24, 274)], 1.2)[0] - 9]) + onda(x, y, 15, 3.6, 7)
def canal_(x, y): return 8.2 - lejos(x, y, CANAL, 1.)[0]
def patio_(x, y): X, Y = np.abs(x - 542) - 142, np.abs(y - 410) - 84; return np.hypot(np.maximum(X + 26, 0), np.maximum(Y + 26, 0)) + np.minimum(np.maximum(X, Y) + 26, 0) - 26 + onda(x, y, 13, 3, 17)
def campo_(x, y): X, Y = np.abs(x - 176) - 142, np.abs(y - 476) - 36; return np.hypot(np.maximum(X + 20, 0), np.maximum(Y + 20, 0)) + np.minimum(np.maximum(X, Y) + 20, 0) - 20 + onda(x, y, 12, 2.6, 27)
camino, canal, patio, campo = (Campo(f, W, H) for f in (camino_, canal_, patio_, campo_))
def sol(x, y): return 1.22 - np.hypot((x - 372) / 350, (y - 338) / 172)  # un solo charco de luz tibia al centro; hacia los bordes todo cae al violeta
OSCUROS = [(350, 214, 66, 20), (168, 222, 60, 18), (520, 214, 60, 18), (600, 206, 60, 26), (60, 236, 70, 22), (690, 384, 46, 40), (20, 400, 34, 120), (712, 400, 34, 130), (90, 516, 190, 20), (420, 520, 160, 18), (640, 520, 140, 22), (300, 420, 40, 12)]
def sombra_(x, y): return np.maximum.reduce([np.clip(1.5 - np.hypot((x - a) / rx, (y - b) / ry) * 1.05, 0, 1.2) for a, b, rx, ry in OSCUROS])
def mechas(x, y, a=2.7, b=7.5, seed=3): cx, cy, cid = celdas(x / a * 3, y / b * 3, 3, seed, .12, 1.); return cx * a / 3, cy * b / 3, cid  # celdas altas y finas: los bordes quedan como pasto seco
LUZ = [(0, 60, 720, 160)]; AGUA = 1; MANCHAS = None
R1, R2, R3 = (lambda x: 70 + 7 * np.sin(x / 97 + 1) + 4 * np.sin(x / 41)), (lambda x: 88 + 9 * np.sin(x / 120 + 2.2) + 4 * np.sin(x / 53 + .6)), (lambda x: 112 + 8 * np.sin(x / 150 + .4) + 3 * np.sin(x / 37 + 1))
ARBOLITOS = [(38, 0, 5), (52, 0, 4), (118, 1, 9), (127, 1, 11), (136, 1, 8), (228, 0, 6), (352, 1, 8), (362, 1, 10), (430, 0, 5), (442, 0, 6), (520, 0, 4), (566, 1, 9), (575, 1, 11), (584, 1, 9), (593, 1, 7), (668, 0, 6), (682, 0, 5)]
def fondo_(L, x, y, noche):  # lomas de cultivos en remiendos, con cercos de árboles y una granjita
    a, b, c = R1(x), R2(x), R3(x); L.pon((y > a) & (y < 134), 'lejos1', 0, tono=np.where(y < a + 1.4, 4, np.where(y < a + 9 + 3 * np.sin(x / 23), 3, 2)))
    q = (y > b) & (y < 140); e, cid, _, cx, cy = bordes(x + (y - b) * 1.1, y, 46, 9, 2.6); an = np.floor(cid * 3); f = np.where(an == 0, (x * .5 + (y - b) * 2.1) % 6, np.where(an == 1, ((y - b) * 1.7 - x * .28) % 5, 9)); L.pon(q, 'lejos2', 1, tono=np.where(cid * 7 % 1 > .55, 3, 2)); L.pon(q & (f < 2.2), tono=np.where(cid * 7 % 1 > .55, 2, 1)); L.pon(q & (e < 1.5), 'lejos2', 1, tono=1); L.pon(q & (y < b + 1.3), 'lejos2', 1, tono=4)
    cam = np.abs(x - (470 + 26 * np.sin((y - 88) / 9.) - (y - 88) * 2.2)) < .8 + (y - 88) * .05; L.pon(q & cam, 'lejos1', 1, tono=3)
    for X, k, h in ARBOLITOS:
        if not x.min() - 14 < X < x.max() + 14: continue
        Y = R2(X) + 3; t = (L.r(X, Y - h * .55, h * .62, h * .56) < 1) if k == 0 else ((np.abs(x - X) < 2.3 * np.sin(np.clip((y - Y + h * 1.5) / (h * 1.5), 0, 1) * 2.7) ** .8) & (y < Y) & (y > Y - h * 1.5)); L.pon(t, 'lejos3', 2, tono=np.where(x - X + (y - Y + h * .5) * .5 < -.5, 2, 1))
    if x.min() < 520 and x.max() > 470:  # granja
        L.pon(L.caja(484, 80, 501, 91), 'ladrillo', 3, tono=np.where(x < 494, 3, 2)); L.pon(L.poli((481, 81), (486, 73), (499, 73), (504, 81)), 'nogal', 4, tono=np.where(y < 75, 3, 2)); L.pon(L.caja(490, 85, 494, 91), 'nogal', 4, tono=1); L.pon(L.caja(505, 72, 511, 91, 1), 'crema', 3, tono=np.where(x < 507.4, 3, 2)); L.pon(L.r(508, 72, 3.4, 3) < 1, 'nogal', 4, tono=2); L.pon(L.caja(497, 84, 499, 86), 'luzv' if noche else 'vidrio', 5, tono=3, luz=noche)
    q = (y > c) & (y < 172); lote = np.floor((x + 30) / 118 + .12 * np.sin(y / 11)); X0 = lote * 118 + 29; k = (x - X0) / (y - c + 10); n = (k * 2.6) % 1; oc = azar(lote, 4) > .5; L.pon(q, 'lejos3', 3, tono=np.where(n < .42, 2, 3) - oc); L.pon(q & (y < c + 1.5), tono=np.where(oc, 3, 4)); L.pon(q & (np.abs(((x + 30) / 118 + .12 * np.sin(y / 11)) % 1 - .02) < .014), tono=0)
def rama_(L, x, y):  # ramas oscuras del manzano en las esquinas de arriba
    for s, X0, sem in ((1, -6, 3), (-1, W + 6, 9)):
        if s > 0 and x.min() > 170 or s < 0 and x.max() < W - 170: continue
        for P, g in (([(X0, 26), (X0 + s * 40, 16), (X0 + s * 84, 20), (X0 + s * 122, 12)], 5), ([(X0 + s * 30, 18), (X0 + s * 58, 34), (X0 + s * 86, 38)], 3.4)): L.pon(L.linea(suave(P), g), 'corteza', 6, tono=1)
        rng = np.random.default_rng(sem); hojas(L, [(X0 + s * rng.uniform(-4, 118), rng.uniform(-6, 16) * (1 if i % 3 else 1.6), rng.uniform(9, 15), i % 4) for i in range(17)] + [(X0 + s * rng.uniform(40, 96), rng.uniform(26, 38), rng.uniform(6, 9), 5) for i in range(5)], 'musgo', sem, 3.9, 10, corte=(.3, .72, .94, 1.3))
        for _ in range(5): X, Y = X0 + s * rng.uniform(14, 110), rng.uniform(16, 42); L.sella('.h.\nabb\nabc\n.c.', int(X), int(Y), {'h': ('corteza', 2), 'a': ('coral', 3), 'b': ('coral', 2), 'c': ('coral', 1)})
def reborde(L, x, y):  # canal de piedra: el borde de losetas y la sombra del borde sobre el agua
    d, s = lejos(x, y, CANAL, 1.); q = (d >= 8.) & (d < 13.4); c = np.floor(s / 9.5); u = s - c * 9.5; r = azar(c, 5); L.pon(q, 'pizarra', 1 + np.clip((13.4 - d) / 1.4, 0, 1) * .8, tono=np.where(u < .9, 0, np.where(d > 12.3, 1, np.where((d < 9.4) | (r > .7), 3, 2)))); return q
def puente(L, x, y):  # tablas sobre el canal, a lo ancho del camino
    q = L.caja(170, 243, 216, 286, 1); tablas(L, q, 5.6, 'miel', 3, 5, 'x', .1, .06); L.pon(q & (y > 283), dt=-.25)
    for Y in (243, 284): L.pon(L.caja(167, Y - 2.4, 219, Y + 2.4, 2), 'madera', 5 + np.sqrt(np.clip(6 - (y - Y) ** 2, 0, 9)) * .7); L.pon(L.caja(167, Y + 2.4, 219, Y + 5), 'surco', 0, tono=0)
def surcos(L, x, y, q):  # camellones en arco alrededor del molino
    r = np.hypot(x - 176, (y - 980)) + (ruido(x, y, 7, 13) - .5) * 2.4; v = (r / 13) % 1; L.pon(q, 'surco', 0, tono=np.where(v < .16, 0, np.where(v < .46, 1, np.where(v < .8, 2, 3)))); cx, cy, cid = celdas(x, y, 3.4, 21); v2 = (np.hypot(cx - 176, cy - 980) / 13) % 1; L.pon(q & (v2 > .5) & (cid > .8), tono=3); L.pon(q & (v2 < .4) & (cid > .86), tono=2)
def suelo(L, x, y, noche):
    ya, yb = y.min(), y.max(); T = np.ones(x.shape, bool)
    if yb > 128:
        cx, cy, cid = mechas(x, y); n = ruido(cx, cy, 46, 2) * .7 + ruido(cx, cy, 15, 4) * .3; so = sombra_(cx, cy) + (cid - .5) * .12 + (n - .5) * .55; lu = sol(cx, cy) + (cid - .5) * .1; ma = ruido(cx, cy * 1.7, 38, 11) * .7 + ruido(cx, cy * 1.7, 13, 12) * .3 + (cid - .5) * .05
        t = np.where(so > .98, 0, np.where(so > .52, 1, np.where((lu > .34) & (ma < .6), 3, 2))); L.pon(T & (y > 128), 'pasto', 0, tono=t)
        f = y < 206 + 4 * np.sin(x / 19) + 3 * np.sin(x / 7.3); L.pon(f & (y > 128), 'trigo', 0, tono=np.where(cid > .7, 1, 0))
        ca = camino(x, y); p = camino(cx, cy) + (cid - .5) * 3 < 0; pa = patio(cx, cy) + (cid - .5) * 3 < 0; so2 = sombra_(x, y) + (ruido(x, y, 24, 6) - .5) * .5; L.pon(p | pa, 'hojarasca', -.2, tono=np.where(so2 > .74, 1, 2)); lz = (patio(x, y) + onda(x, y, 21, 9, 3) < -17) | (p & (ca + onda(x, y, 12, 2.4, 5) < -7)); L.pon((p | pa) & lz & (so2 < .74), 'hojarasca', -.2, tono=3)
        d, s = lejos(x, y, MAIN, 1.35); hu = p & (np.abs(d - 7.4 - np.sin(s / 17) * .9) < .85) & (azar(np.floor(s / 17), 3) > .2); d, s = lejos(x, y, SUR, 1.1); hu |= p & (y > 292) & (y < 456) & (np.abs(d - 5.4) < .8) & (azar(np.floor(s / 13), 8) > .3); L.pon(hu, 'hojarasca', -.4, tono=np.where(so2 > .74, 0, 2))
        k = int(1.8 * Z); som = (p | pa) & ~np.roll(p | pa, k, 0); som[:k] = False; L.pon(som, 'hojarasca', -.2, tono=1)
        q = campo(x, y) < 0
        if q.any(): surcos(L, x, y, q); L.pon((campo(x, y) >= 0) & (campo(x, y + 2.4) < 0), 'pasto', .4, tono=1)
        pintaAgua(L, canal, 'rio', 'pizarra', 1, (5, 40, 60), 0, seed=5, red=10, espuma=False); w = canal(x, y) > 0
        if w.any(): L.pon(w & (canal(x - 3.4, y - 3.4) < 0), tono=0); L.pon(w & (canal(x + 1.4, y + 1.4) < 0), tono=3)
        reborde(L, x, y)
    if yb > 236 and ya < 292 and x.min() < 226 and x.max() > 160: puente(L, x, y)
    if ya < 174: fondo_(L, x, y, noche)
    if ya < 176 and x.max() > 640: q = (y > 122) & (y < 178) & (np.abs(x - 672 + (y - 122) * .05) < 2 + (y - 122) * .19 + np.sin(y / 4)); L.pon(q, 'hojarasca', 5, tono=np.where(np.abs(x - 672 + (y - 122) * .05) < (y - 122) * .11, 3, 2))
    if ya < 60: rama_(L, x, y)
MATAS = [('a..\nab.\n.b.', 3, 2), ('.a.a\nab.b\n.bb.', 3, 1), ('a.a.a\n.babb', 4, 3), ('..a\na.b\nbab', 3, 2), ('a..a.\nb.ab.\n.bb.b', 4, 2)]
def manchas():
    o = []; rng = np.random.default_rng(12); v = lambda f, X, Y: float(f(np.array(float(X)), np.array(float(Y)))); libre = lambda X, Y, m=3: v(camino, X, Y) > m and v(patio, X, Y) > m and v(campo, X, Y) > m and v(canal, X, Y) < -8 and 210 < Y < H - 6 and 4 < X < W - 10
    for k in range(60):  # pasto seco en manchones
        X, Y = rng.integers(0, W), rng.integers(212, H); g, a, b = MATAS[rng.integers(len(MATAS))]
        for _ in range(rng.integers(3, 8)):
            i, j = int(X + rng.normal(0, 9)), int(Y + rng.normal(0, 5))
            if libre(i, j): s = float(sombra_(np.array(float(i)), np.array(float(j)))) > .5; o.append((g, i, j, {'a': ('pasto', a - s), 'b': ('pasto', max(b - s, 0))}))
    for k in range(26):  # florcitas pálidas, siempre en grupo
        X, Y = rng.integers(0, W), rng.integers(214, H); c = ('crema', 'lila', 'crema')[k % 3]
        for _ in range(rng.integers(3, 7)):
            i, j = int(X + rng.normal(0, 9)), int(Y + rng.normal(0, 5))
            if libre(i, j, 5): o.append(('.a.\naca\n.a.' if k % 2 else 'a.\nca', i, j, {'a': (c, 3), 'c': ('sol', 3)}))
    for _ in range(120):  # hojas caídas bajo los frutales
        X, Y = int(rng.normal(566, 46)), int(rng.normal(232, 14))
        if 208 < Y < 300: m = ('hojaN', 'hojaR')[rng.integers(2)]; o.append((('ab\n.b', 'a.\nba', 'aab\n.b.')[rng.integers(3)], X, Y, {'a': (m, 3), 'b': (m, 2)}))
    for _ in range(70):  # paja y rasguños en el patio
        X, Y = rng.integers(404, 684), rng.integers(330, 492)
        if v(patio, X, Y) < -8: o.append((('a..\n.a.\n..a', 'aaa', '..a\naa.', 'a.a\n.a.\n.a.')[rng.integers(4)], int(X), int(Y), {'a': ('paja', 3) if rng.random() < .6 else ('hojarasca', 1)}))
    for _ in range(46):  # piedritas en la orilla de los caminos
        X, Y = rng.integers(0, W), rng.integers(236, H); d = v(camino, X, Y)
        if -6 < d < 1 and v(canal, X, Y) < -16 and not (164 < X < 222 and 236 < Y < 294): o.append((('ab\nbc', '.ab\nabc\nbcc', 'aab\nbcc')[rng.integers(3)], int(X), int(Y), {'a': ('bordillo', 3), 'b': ('bordillo', 2), 'c': ('bordillo', 1)}))
    return sorted(o, key=lambda t: t[2])
CUBO = (9, -138)  # centro de las aspas, desde el pie del molino
def _torre(y): t = np.clip(-y / 130, 0, 1.4); return -8 * np.sin(math.pi * np.clip(t, 0, 1)) + 9 * t * t, 34 - 15 * t + 5 * np.clip(1 - t * 4, 0, 1) ** 2  # eje chueco y media anchura
def molino(noche=False):  # torre de tablas chueca, con sombrero de tejas y balcón
    L = Lienzo(150, 208, 72, 196); x, y = L.x, L.y; cx, a = _torre(y); u = (x - cx) / a; cu = np.sqrt(np.clip(1 - u * u, 0, 1)); q = (np.abs(u) < 1) & (y < 2.6 * cu) & (y > -131); f = np.floor((y - 3.4 * cu) / 6.4); v = (y - 3.4 * cu) / 6.4 - f; r = azar(f, np.floor((u * 2.3 + azar(f, 2) * 2)), 7)
    L.pon(q, 'nogal', 6 + cu * a * .5 + v * 1.5, dt=(r - .5) * .16 + .03); L.pon(q & (v > .84), tono=0); L.pon(q & (np.abs((u * 2.3 + azar(f, 2) * 2) % 1) < .05) & (v < .84), tono=0)
    for X, Y, w, h, g, m in ((-15, -34, 13, 8, -7, 'madera'), (17, -72, 11, 7, 9, 'madera'), (-9, -103, 12, 6, 5, 'madera'), (22, -46, 9, 7, 3, 'madera')):  # parches clavados
        M = L.en(X + _torre(np.array(float(Y)))[0], Y, g); p = M.caja(-w / 2, -h / 2, w / 2, h / 2); L.pon(p & q, m, 27, dt=-.04 - .012 * X); [L.pon(M.caja(i * (w / 2 - 2) - .5, j * (h / 2 - 1.6) - .5, i * (w / 2 - 2) + .5, j * (h / 2 - 1.6) + .5) & q, 'nogal', 27, tono=0) for i in (-1, 1) for j in (-1, 1)]
    b = q & (y > -17 + 2.4 * cu); M = L.en(0, 2); sillares(M, b, 11, 6.4, 'pizarra', 9 + cu * a * .5, 3, junta=0, g=1.1, var=.16)
    # balcón: aro de tablas con baranda y puntales
    c1, a1 = _torre(np.array(-60.)); X = x - c1; aro = np.sqrt(np.clip(1 - (X / (a1 + 13)) ** 2, 0, 1)); y1 = -61 + 6.5 * aro; [L.pon(L.linea([(c1 + k * (a1 + 9), -58 + 3 * (1 - abs(k))), (c1 + k * (a1 - 3), -44)], 2.6), 'madera', 26, tono=1) for k in (-1, -.55, .55, 1)]
    ba = (np.abs(X) < a1 + 13) & (y > y1 - 1.6) & (y < y1 + 3.4); L.pon(q & (y >= y1 + 3.4) & (y < y1 + 8.5), dt=-.22); L.pon(ba, 'madera', 34 + aro * 6, dt=.02); L.pon(ba & (np.abs((X * (1.1 + .3 * (1 - aro))) % 7) < .8), tono=1)
    for k in np.linspace(-.97, .97, 9): xx = c1 + k * (a1 + 12); yy = -61 + 6.5 * math.sqrt(1 - k * k); L.pon(L.caja(xx - .9, yy - 12, xx + .9, yy), 'madera', 42, tono=np.where(x < xx, 3, 2))
    L.pon((np.abs(X) < a1 + 13) & (np.abs(y - (y1 - 12)) < 1.2), 'madera', 44, tono=3); L.pon((np.abs(X) < a1 + 13) & (np.abs(y - (y1 - 6.4)) < .55), 'madera', 43, tono=2)
    # puerta con peldaños y farol; dos ventanas de guardilla
    L.pon(L.arco(-2, 21, -30, 1.8), 'madera', 34, dt=.04); p = L.arco(-2, 15.6, -26.6, 1.8); L.pon(p, 'brasa', 31, tono=np.where((x + 2) % 3.9 < .7, 1, np.where(x < -2, 3, 2))); L.pon(L.r(3, -11, 1.2) < 1, 'paja', 36, tono=4); [L.pon(p & (np.abs(y - k) < 1.1), 'hierro', 33, tono=2) for k in (-19, -7)]; L.pon(L.caja(-15, 1, 11, 4.6, 1), 'pizarra', 37, dt=.05); L.pon(L.caja(-18, 4, 14, 8, 1), 'pizarra', 40)
    L.pon(L.linea([(13, -31), (18, -34), (18, -29)], 1.3), 'hierro', 36); L.pon(L.r(18, -25.6, 3.1, 3.9) < 1, 'luzv' if noche else 'vidrio', 37, tono=np.where(L.r(17.2, -26.4, 1.7, 2.2) < 1, 4, 3), luz=noche)
    for X, Y, w in ((-13, -84, 9), (14, -100, 8), (-19, -47, 7)): L.pon(L.arco(X, w + 3.6, Y - w - 3, Y + 1.8), 'madera', 30); vv = L.arco(X, w, Y - w - 1, Y); L.pon(vv, 'luzv' if noche else 'noche', 30, tono=np.where(y < Y - w * .5, 3, 4) if noche else np.where(x + y < X + Y - w, 3, 1), luz=noche); L.pon(vv & ((np.abs(x - X) < .5) | (np.abs(y - Y + w * .45) < .5)), 'madera', 31, tono=1, luz=False)
    # sombrero de tejas con la punta doblada
    ct, at = 9, 19; S = suave([(ct, -128), (ct - 1, -146), (ct + 3, -160), (ct + 13, -170), (ct + 25, -169)], 10); d, s = lejos(x, y, S); g = np.interp(s, (0, 6, 17, 32, 46, 58, 64), (28, 25, 19, 12.5, 7, 3.4, .5)); h = d < g; al = 40 + np.sqrt(np.clip(g * g - d * d, 0, 999)) * .7
    gy, gx = np.gradient(al, 1 / Z); lu = np.clip(gx * .8 + gy, -3, 3)
    tejas(L, h & (y < -127 + 4.6 * np.sqrt(np.clip(1 - ((x - ct) / 28) ** 2, 0, 1))), 6.6, 5.2, 'brasa', al, 4, ct, 0, .0, np.where(lu > .75, 3, np.where(lu > -.05, 2, np.where(lu > -.8, 1, 0))), .1); L.pon(h & (x - ct + (y + 140) * .3 > 9), dt=0); L.pon(h & (np.abs(y - (-129 + 4.6 * np.sqrt(np.clip(1 - ((x - ct) / 28) ** 2, 0, 1)))) < 2) , 'madera', 62, tono=np.where(x < ct - 6, 3, 2))
    L.pon(L.caja(CUBO[0] - 6, CUBO[1] - 6, CUBO[0] + 6, CUBO[1] + 6, 2), 'hierro', 66); return L
def aspas(f, noche=False):  # cuatro aspas de listones con paños de vino remendados; f 0..11, un cuarto de vuelta
    L = Lienzo(168, 168, 84, 84)
    for k in range(4):
        M = L.en(0, 0, k * 90 + f * 7.5 + 11); x, y = M.x, M.y; on = 6 + 1.6 * np.sin(y / 6.5) + x * .16; pa = (x > 1) & (x < 14.4 + 1.1 * np.sin(y / 5.2)) & (y > -76) & (y < -24 - 5 * np.abs(np.sin(x * .55 + k))); L.pon(pa, 'brasa', on, dt=.12 + .1 * np.sin(y / 6.5 + 1)); re = M.caja(5, -58 - k * 5, 12, -50 - k * 5); L.pon(re & pa & (k % 2 == 0), 'crema', on, dt=-.1)
        for yy in range(-76, -20, 9): L.pon(M.caja(0, yy - .8, 14.6, yy + .8), 'madera', 9, dt=-.05)
        L.pon(M.caja(13.6, -77, 15.4, -22), 'madera', 9.6); L.pon(M.caja(-5, -73, -3.8, -30), 'madera', 8); [L.pon(M.caja(-5, yy - .6, 0, yy + .6), 'madera', 8) for yy in (-72, -52, -32)]; L.pon(M.caja(-1.9, -80, 1.9, -6), 'nogal', 11, dt=.14)
    L.pon(L.r(0, 0, 14.5) < 1, 'nogal', 14 + 3 * np.sqrt(np.clip(1 - L.r(0, 0, 14.5) ** 2, 0, 1)), dt=.06); L.pon((L.r(0, 0, 14.5) < 1) & (L.r(0, 0, 12) > 1), 'miel', 18, dt=-.06); return L
def ojo_molino(f, noche=False):  # el cubo es un ojo con sueño: 0 aburrido, 1 cerrado, 2 al frente, 3 a la izquierda, 4 a la derecha
    L = Lienzo(30, 30, 15, 15); x, y = L.x, L.y; L.suave = True; d = L.r(0, 0, 10.6); q = d < 1; ab = f > 1; pr = noche and ab; L.pon(q, 'crema', 4, tono=np.where(d > .9, 1, np.where(y < -5.4, 2, np.where(x + y < 4, 4, 3))), luz=pr); px = {3: -4, 4: 4}.get(f, 0); py = 0 if ab else 2.6
    i = L.r(px, py, 5.6); L.pon(q & (i < 1), 'cobre', 5, tono=np.where(i > .84, 0, np.where(y < py - 1, 1, np.where(L.r(px, py + 3, 3.4) < 1, 3, 2))), luz=pr); L.pon(q & (L.r(px, py, 2.1, 3.1) < 1), 'negro', 6, tono=0, luz=pr); L.pon(L.r(px - 2, py - 2.4, 1.3) < 1, 'blanco', 7, tono=4, luz=pr)
    ce = 99 if f == 1 else -5.4 + .035 * x * x if ab else .6 + .02 * x * x; p = q & (y < ce) if f != 1 else q & (y < 5.4 - .055 * x * x); L.pon(p, 'brasa', 8, tono=np.where(d > .9, 0, np.where(y < -6 - x * .4, 3, 2)), luz=False); L.pon(q & (np.abs(y - (5.4 - .055 * x * x if f == 1 else ce)) < .9), 'brasa', 9, tono=0, luz=False); return L
def invernadero(noche=False):  # cúpula de fierro y vidrio con plantas que no deberían estar ahí; de noche brilla turquesa
    L = Lienzo(136, 118, 66, 108); x, y = L.x, L.y; R = 51; cup = lambda k: np.sqrt(np.clip(1 - ((-36 - y) / k) ** 2, 0, 1)); u = np.where(y < -36, x / (R * np.maximum(cup(44), .02)), x / R); q = (np.abs(u) < 1) & (y > -80) & (y < -7); og = (np.abs(x) < 9 * np.clip((y + 92) / 14, 0, 1) ** 1.6 + .8) & (y > -92) & (y <= -76)
    g = 'magia' if noche else 'vidrio'; ref = (x * .8 + y * .5) % 34; L.pon(q, g, 6 + 8 * np.sqrt(np.clip(1 - u * u, 0, 1)), tono=(np.where(y > -30 + 6 * np.sin(x / 9), 1, np.where(y > -54 + 5 * np.sin(x / 13 + 1), 2, 1)) if noche else np.where(ref < 8, 4, np.where(ref < 11, 2, np.where(y > -40, 2, 3)))), luz=noche)
    # siluetas: una boca con dientes, una planta de hojas enormes, un zarcillo enrollado y un bulbo
    m, a, b = ('noche', 1, 2) if noche else ('musgo', 1, 2)
    def hoja(X, Y, g_, l, w): M = L.en(X, Y, g_); t = np.clip(-M.y / l, 0, 1); p = q & (np.abs(M.x) < w * np.sin(np.clip(t * .97 + .03, 0, 1) * math.pi) ** .7) & (M.y < 0) & (M.y > -l); L.pon(p, m, 16, tono=np.where(np.abs(M.x) < .5, 0, np.where(M.x < 0, b, a)), luz=False)
    L.pon(q & L.linea(suave([(-34, -7), (-37, -24), (-31, -38), (-28, -45)]), 3), m, 16, tono=a, luz=False); [hoja(-36, -20, s * 62, 13, 3) for s in (-1, 1)]
    for s in (-1, 1):  # mandíbulas abiertas con la bisagra a la izquierda
        M = L.en(-37, -49, s * 27); d = M.r(9, 0, 10, 7.4); p = q & (d < 1) & (s * M.y > -.6); L.pon(p, 'hojaR', 18, tono=np.where(d > .8, 0, np.where(s * M.y < 1.4, 1, 2)), luz=False); [L.pon(q & M.poli((4 + k * 3.6, 0), (6.6 + k * 3.6, 0), (5.3 + k * 3.6, -s * 3.4)), 'crema', 19, tono=4, luz=noche) for k in range(4)]
    L.pon(q & L.linea(suave([(26, -7), (25, -26), (29, -42)]), 2.6), m, 16, tono=a, luz=False); [hoja(26 + s * .5, -22 - i * 9, s * (76 - i * 14), 20 - i * 3, 5.4) for i in range(3) for s in (-1, 1)]; hoja(28, -40, 8, 18, 5)
    es = [(8 + (9 - k * .42) * math.cos(k * .62 + 2.6), -56 + (9 - k * .42) * math.sin(k * .62 + 2.6)) for k in range(20)]; L.pon(q & L.linea(suave([(-6, -7), (-10, -30), (-4, -50)] + es, 4), 2.3), m, 17, tono=b, luz=False)
    if noche:
        for X, Y, r in ((28, -56, 2.6), (-12, -34, 2), (40, -28, 2.2), (-40, -30, 1.8), (13, -64, 1.6), (18, -14, 1.8)): L.pon(q & (L.r(X, Y, r) < 1), 'magia', 20, tono=4, luz=True)
    # fierros: costillas que se juntan arriba, dos aros, zócalo de piedra y remate
    for k in (-1, -.72, -.4, 0, .4, .72, 1): L.pon(q & (np.abs(x - k * np.where(y < -36, R * cup(44), R)) < (1.5 if abs(k) == 1 else .75)), 'hierro', 22, tono=np.where(np.abs(k) == 1, 2, 1 if noche else 2), luz=False)
    for Y, w in ((-36, 1.3), (-58, .8), (-22, .7)): L.pon(q & (np.abs(y - Y - 2.2 * (1 - np.abs(u))) < w), 'hierro', 23, tono=2, luz=False)
    L.pon(og, 'hierro', 24, dt=.05); L.pon(L.r(0, -93, 2.4) < 1, 'paja', 26); L.pon(L.linea([(0, -95), (0, -101)], 1), 'hierro', 20); sillares(L, L.caja(-54, -9, 54, 1.4), 10, 5.4, 'pizarra', 20, 6, junta=0, g=1, var=.16); L.pon(L.caja(-55, -11, 55, -8, 1), 'pizarra', 24, dt=.12)
    # puerta de dos hojas y un vidrio roto por donde se escapa una enredadera
    d = L.arco(0, 25, -42, 0); L.pon(d, 'hierro', 26, dt=.06); d = L.arco(0, 20, -39, 0); L.pon(d, g, 24, tono=(np.where(y > -14, 2, 3) if noche else np.where((x + y) % 19 < 4, 4, 3)), luz=noche); L.pon(d & ((np.abs(x) < .9) | (np.abs(y + 14) < .8) | (np.abs(y + 27) < .7)), 'hierro', 27, tono=2, luz=False); L.pon(d & (y > -5), 'hierro', 27, tono=2, luz=False); [L.pon(L.r(s * 2.6, -15, 1.1) < 1, 'paja', 29, tono=4, luz=False) for s in (-1, 1)]; L.pon(L.caja(-15, 0, 15, 4, 1), 'pizarra', 28, dt=.08)
    ro = L.poli((33, -70), (41, -66), (45, -56), (39, -57), (36, -62)); L.pon(ro, 'noche', 23, tono=1, luz=False); V = suave([(37, -58), (43, -68), (52, -64), (57, -50), (53, -34), (59, -20), (56, -6)], 8); L.pon(L.linea(V, 2.6), 'hoja', 30, tono=np.where(L.linea([(a - .7, b) for a, b in V], 1), 3, 1))
    for X, Y, g_ in ((46, -68, -30), (55, -56, 60), (52, -40, -70), (59, -26, 60), (55, -14, -60)): M = L.en(X, Y, g_); L.pon((np.abs(M.x) < 2.6 * np.sin(np.clip(-M.y / 8, 0, 1) * math.pi) ** .6) & (M.y < 0) & (M.y > -8), 'hoja', 32, tono=np.where(M.x < 0, 3, 2))
    L.pon(L.linea([(52, -64), (56, -74)], 1.6), 'hoja', 31, tono=2); X, Y = 56, -77
    if noche: [L.pon(L.en(X, Y, k * 60).disco(0, -4.4, 2, 3.4), 'hojaR', 33, tono=3) for k in range(6)]; L.pon(L.r(X, Y, 3) < 1, 'crema', 34, tono=4, luz=True); L.pon(L.r(X, Y, 1.3) < 1, 'negro', 35, tono=0, luz=True)
    else: L.pon(L.r(X, Y, 3.6, 4.6) < 1, 'hojaR', 33 + 2 * (1 - L.r(X, Y, 3.6, 4.6))); L.pon((L.r(X, Y, 3.6, 4.6) < 1) & (np.abs(x - X) < .4), 'hojaR', 34, tono=1)
    return L
def horno_caracol(f=0, noche=False):  # el horno del pan: su concha guarda el fuego; los ojos siguen a quien trae trigo
    L = Lienzo(116, 88, 54, 76); x, y = L.x, L.y; cx, cy, R = -10, -30, 29; d = L.r(cx, cy, R, R * .98); q = (d < 1) & (y < 0); an = np.arctan2(y + 34, x + 6); ro = np.hypot(x + 6, (y + 34)); es = (ro / 9.6 - an / math.tau) % 1; al = 14 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 21
    cu = (np.abs(x + 2) < 42) & (y > -9 * np.clip((x + 46) / 20, 0, 1) ** .7 + 2 * np.sin((x + 30) / 9.)) & (y < 1) | (L.linea(suave([(24, -4), (35, -12), (37, -24), (36, -33)]), 13)); L.pon(cu, 'crema', 6 + np.clip(8 - np.abs(x - 36) * .5, 0, 9), dt=-.1); L.pon(cu & (y > -2.4) & (((x + 60) % 7) < 1), tono=1)
    L.pon(q, 'greda', al + 1.9 * np.sin(es * math.pi) ** .7, dt=-.05); L.pon(q & ((es < .07) | (es > .955)) & (ro > 3.4), tono=0); L.pon(q & (es > .1) & (es < .26) & (x + y < -46) & (d < .93), tono=4); L.pon(q & (((an * 14 / math.tau) % 1) < .07) & (es > .3) & (es < .85) & (ro > 12), dt=-.1)
    # boca de ladrillos con el fuego adentro
    X = -17; L.pon(L.arco(X, 27, -26, 1), 'ladrillo', 38, dt=.02); an2 = np.arctan2(y + 12.5, x - X); L.pon(L.arco(X, 27, -26, 1) & np.where(y < -12.5, ((an2 * 11 / math.pi) % 1) < .13, (y % 5) < .8), tono=0); b = L.arco(X, 17, -20, 0); L.pon(b, 'carbon', 32, tono=0); fl = -4 - 5.4 * np.abs(np.sin((x - X) * .42 + f * 2.1)) * np.clip(1 - ((x - X) / 8.6) ** 2, 0, 1) - 3 * np.clip(1 - np.abs(x - X + (f - 1) * 2) / 5, 0, 1); L.pon(b & (y > fl - 3.4), 'fuego', 33, tono=1, luz=True); L.pon(b & (y > fl), 'fuego', 33, tono=3, luz=True); L.pon(b & (y > fl + 3.6), 'fuego', 33, tono=4, luz=True); L.pon(L.linea([(X - 7, -1), (X + 6, -2)], 2.6), 'corteza', 35, tono=1, luz=False)
    L.pon(L.caja(X - 16, -1.6, X + 16, 3.4, 1), 'ladrillo', 40, dt=.06)
    # chimenea de cacho y cabeza con dos ojos aburridos
    M = L.en(-26, -52, -14); L.pon(M.caja(-4, -12, 4, 3), 'greda', 30, dt=-.06); L.pon(M.caja(-5.4, -15, 5.4, -11, 1), 'ladrillo', 34)
    h = L.r(36, -31, 9.4, 8.2); L.pon(h < 1, 'crema', 22 + np.sqrt(np.clip(1 - h * h, 0, 1)) * 6, dt=-.04); L.pon(L.caja(34, -27.4, 44, -26.4) & (h < .96), 'crema', None, tono=0); L.pon(L.r(33, -28, 1.8, 1.1) < 1, 'coral', 30, tono=3)
    for X, Y, r in ((29.5, -52, 5), (42.5, -49, 4.8)):
        L.pon(L.linea([(35.8 + (X - 36) * .5, -36), (X, Y + 3)], 3.4), 'crema', 24, dt=-.12); e = L.r(X, Y, r); L.pon(e < 1, 'crema', 30 + np.sqrt(np.clip(1 - e * e, 0, 1)) * 3, dt=.08); L.pon(L.r(X + .8, Y + 1.4, 1.7) < 1, 'negro', 36, tono=0); L.pon((e < 1.02) & (y < Y - .2 + (x - X) * .1), 'greda', 37, tono=np.where(y > Y - 1.3 + (x - X) * .1, 0, np.where(x < X, 3, 2)))
    return L
def gallinero(noche=False):  # una calabaza enorme ahuecada: aquí duermen las gallinas
    L = Lienzo(134, 118, 66, 106); x, y = L.x, L.y; q = np.zeros(x.shape, bool)
    for k, (a, r, h) in enumerate(((-39, 15, 31), (39, 15, 31), (-26, 17, 35.5), (26, 17, 35.5), (-12.6, 15.6, 37.5), (12.6, 15.6, 37.5), (0, 13, 38))): d = L.r(a, -37, r, h); p = (d < 1) & (y < 1); q |= p; L.pon(p, 'cobre', 6 + k * 3.4 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 15, dt=-.05 - a * .0032 + np.clip(-(y + 26) / 260, -.16, .12))
    L.pon(q & (y > -7 + 3 * np.sin(x / 7)), dt=-.12)
    # tallo chueco que hace de chimenea, hojas y zarcillo
    T = suave([(0, -70), (-2, -80), (4, -88), (12, -92)], 8); d, s = lejos(x, y, T); L.pon(d < 6.4 - s * .11, 'hoja', 46 + np.clip(5 - d, 0, 9)); L.pon((d < 6.4 - s * .11) & (np.abs((x + s * .3) % 3.6) < .7), tono=1); L.pon(L.linea([(9.6, -96), (14, -87)], 3), 'hoja', 56, tono=3); [L.pon(L.linea([(0, -73), (a, b)], 4), 'hoja', 45, tono=2) for a, b in ((-13, -70), (-6, -67), (7, -67), (14, -70))]
    for X, Y, r in ((-24, -74, 8), (-34, -69, 6)): an = np.arctan2(y - Y, x - X); rr = np.hypot((x - X), (y - Y) / .74) / (r * (1 + .18 * np.cos(an * 5))); L.pon(rr < 1, 'hoja', 50 + 3 * (1 - rr), tono=np.where(np.abs((an * 5 / math.tau) % 1 - .5) < .05, 1, np.where(x + y < X + Y, 3, 2)))
    es = [(24 + (6.6 - k * .34) * math.cos(k * .7 + 2.4), -77 + (6.6 - k * .34) * math.sin(k * .7 + 2.4)) for k in range(18)]; L.pon(L.linea(suave([(3, -73), (12, -79)] + es, 3), 1.6), 'hoja', 52, tono=3)
    # puerta boca con rampa, dos ventanas ojo con párpado y varal
    L.pon(L.arco(0, 24, -31, 0), 'nogal', 60, dt=.08); p = L.arco(0, 18.4, -27.6, 0); L.pon(p, 'luzv' if noche else 'noche', 56, tono=(np.where(y > -12, 3, 2) if noche else np.where(y < -16, 0, 1)), luz=noche); L.pon(p & (y > -5), 'paja', 57, tono=np.where((x * 1.3 + y) % 4 < 1.4, 2, 3), luz=False)
    for s in (-1, 1): X, Y = s * 25, -42; d = L.r(X, Y, 9.4); L.pon(d < 1, 'nogal', 60, dt=.08); d = L.r(X, Y, 7); L.pon(d < 1, 'luzv' if noche else 'noche', 56, tono=np.where(L.r(X, Y + 2, 4) < 1, 4, 3) if noche else np.where(x + y < X + Y - 3, 3, 1), luz=noche); L.pon((d < 1) & ((np.abs(x - X) < .8) | (np.abs(y - Y - 2) < .7)), 'nogal', 61, tono=1, luz=False); L.pon((L.r(X, Y, 8.4) < 1) & (y < Y - 1.4 + s * (x - X) * .16), 'cobre', 62, tono=np.where(y > Y - 2.8 + s * (x - X) * .16, 0, 2), luz=False)
    ra = L.poli((-8, -1), (8, -1), (11, 9), (-11, 9)); L.pon(ra, 'miel', 58, dt=-.02); [L.pon(ra & (np.abs(y - k) < .9), 'madera', 60, tono=2) for k in (1.4, 4.6, 7.8)]
    for X, l in ((-46, 9), (-40, 6), (44, 9), (50, 6), (-31, 5), (33, 5)): L.pon(L.linea([(X, 1), (X + l * .5, -l)], 1.4), 'paja', 66, tono=3); L.pon(L.linea([(X + 3, 1), (X - l * .4, -l * .8)], 1.4), 'paja', 66, tono=2)
    L.pon(L.poli((-54, 2), (-30, -4), (-26, 3)) | L.poli((54, 2), (30, -4), (26, 3)), 'paja', 65, tono=np.where((x * 1.7 + y * 2) % 7 < 2, 2, 3)); return L
def noria(f, noche=False):  # rueda que sube agua del canal; f 0..5, un octavo de vuelta
    L = Lienzo(76, 72, 38, 62); x, y = L.x, L.y; X, Y, R = 0, -30, 24; [L.pon(L.linea([(X - 1, Y), (s * 17 - 3, 2)], 3.4), 'nogal', 2, dt=.05) for s in (-1, 1)]; d = L.r(X, Y, R); L.pon((np.abs(d - .95) < .055) | (np.abs(d - .66) < .035), 'madera', 8, dt=.08 + np.where(x + y < Y, .08, -.06))
    for k in range(8):
        M = L.en(X, Y, k * 45 + f * 7.5); L.pon(M.caja(-1, -R + 1, 1, 0), 'madera', 7, dt=.03); q = M.caja(-5.4, -R - 3.6, 5.4, -R + 1.6, 1); L.pon(q, 'miel', 11, dt=-.05); an = (k * 45 + f * 7.5) % 360
        if 190 < an < 350: L.pon(M.caja(-4.2, -R - 2.6, 4.2, -R - .8), 'rio', 12, tono=4)
    L.pon(L.r(X, Y, 4) < 1, 'hierro', 14, dt=.1); [L.pon(L.linea([(X + 2, Y), (s * 18 + 2, 4)], 3.6), 'nogal', 18, dt=.12) for s in (-1, 1)]; L.pon(L.caja(-12, -6, 16, -3.6), 'nogal', 19, dt=.06); L.pon(L.r(X + 2, Y, 2.4) < 1, 'paja', 22); return L
def petalo(L, X, Y, g, l, w, mat, alt, t=3): M = L.en(X, Y, g); u = np.clip(-M.y / l, 0, 1); L.pon((np.abs(M.x) < w * np.sin(np.clip(u * .94 + .06, 0, 1) * math.pi) ** .6) & (M.y < 0) & (M.y > -l), mat, alt, tono=np.where(np.abs(M.x) < .4, t - 1, np.where(M.x < 0, min(t + 1, 4), t)))
def girasol(v, f, noche=False):  # de día duerme mirando al sol; de noche se da vuelta y mira a quien pasa (0 al frente, 1 izquierda, 2 derecha, 3 pestañea)
    h, r, le = ((40, 8.4, -2), (50, 9.4, 2), (45, 8.8, 0), (35, 7.6, 3))[v]; L = Lienzo(40, 72, 20, 66); x, y = L.x, L.y; dx = 0 if noche else (-1, 0, 1)[f % 3] * .9; X, Y = le + dx, -h; T = suave([(0, 0), (-le * .6, -h * .45), (X, Y + 4)], 6); L.pon(L.linea(T, 2.8), 'hoja', 2, tono=np.where(L.linea([(a - .8, b) for a, b in T], 1.2), 3, 2))
    for s, k, l in ((-1, .3, 12), (1, .44, 13), (-1, .6, 9)): petalo(L, -le * .5 * k, -h * k, s * (66 + 8 * k), l, 3.2, 'hoja', 4, 2)
    if not noche: X -= 1
    n = 13; mt = 'paja' if not noche else 'trigo'
    for k in range(n): a = k * 360 / n + 9 * (azar(k, v) - .5); petalo(L, X + 3 * math.sin(math.radians(a)), Y - 3 * math.cos(math.radians(a)), a, r - 1 + 1.6 * azar(k, v, 3), 2.7, mt, 8, 3 if a < 60 or a > 230 else 2)
    d = L.r(X, Y, r * .62); L.pon(d < 1, 'nogal', 12 + 2 * np.sqrt(np.clip(1 - d * d, 0, 1)), tono=np.where(d > .82, 2, 1)); X, Y = round(X), round(Y); cl = ('madera', 4)
    if noche:
        e = (0, -1, 1, 0)[f]
        for s in (-1, 1): L.sella('aa\naa\naa' if f < 3 else '..\naa', X - 1 + s * 2 + (s < 0) * 0 + 0, Y - 2, {'a': ('luzv', 4, 1)}); f < 3 and L.sella('k\nk', X - 1 + s * 2 + (1 if e > 0 else 0) + (e == 0 and s < 0), Y - 1, {'k': ('negro', 0, 1)})
        L.sella('mm', X - 1, Y + 3, {'m': cl})
    else: L.sella('aa.aa\n.....\n..m..', X - 2, Y - 1, {'a': cl, 'm': cl})
    return L
def espantapajaros(f, noche=False):  # cuida el campo con el arma de cada quien; de noche los ojos le brillan
    L = Lienzo(78, 78, 36, 70); x, y = L.x, L.y; b = (0, 1)[f]; L.pon(L.linea([(1, 0), (0, -40)], 3.4), 'madera', 2, tono=np.where(x < .2, 3, 2)); L.pon(L.linea([(-24, -29), (23, -35)], 3), 'madera', 3, tono=2)
    for s, (a, c) in ((-1, (-23, -29)), (1, (22, -35))):  # paja que sale de las mangas
        for k in range(6): L.pon(L.linea([(a, c), (a + s * (3 + k % 3 * 1.6), c + (k - 2) * 2 + 2)], 1.2), 'paja', 4, tono=3 - k % 2)
    L.pon(L.linea([(-21, -29), (0, -32), (20, -34.6)], 8.4), 'brasa', 7, dt=.02); q = L.poli((-9, -36), (9, -37), (13 + b, -11), (9, -14), (5 + b, -9), (0, -13), (-4 + b, -8), (-8, -13), (-13 + b, -10)); L.pon(q, 'brasa', 9 + np.clip(9 - np.abs(x), 0, 9) * .4); L.pon(q & (np.abs(x + 1) < .6), tono=0); [L.pon(L.r(1.4, k, .9) < 1, 'paja', 15, tono=4) for k in (-30, -24, -18)]; [L.pon(L.linea([(s * 21, -31 - s * 3 - 3), (s * 21, -31 - s * 3 + 4)], 1.4), 'paja', 12, tono=2) for s in (-1, 1)]
    for X, Y, m, g in ((-7, -20, 'crema', 8), (7, -27, 'miel', -6), (-14, -30, 'miel', 4)): M = L.en(X, Y, g); p = M.caja(-2.8, -2.8, 2.8, 2.8); L.pon(p, m, 16, tono=2)
    for k in range(7): L.pon(L.linea([(-5 + k * 1.7, -36), (-7 + k * 2.4, -32)], 1.3), 'paja', 17, tono=3 - k % 2)
    M = L.en(0, -44, -7 + b * 3); d = np.hypot(M.x / 8.4, M.y / 8.8); L.pon(d < 1, 'paja', 18, tono=np.where(M.y < -1.6, 1, np.where(d > .84, 1, np.where(M.x < 1.4, 3, 2)))); L.pon(M.caja(-5, 6.4, 5, 8.6), 'madera', 20, tono=2)
    if noche: [L.pon(M.r(s * 3.3, 1, 1.9) < 1, 'luzv', 26, tono=4, luz=True) for s in (-1, 1)]
    else: L.pon(M.r(3.3, 1, 1.9) < 1, 'nogal', 26, tono=0); L.pon(M.linea([(-4.9, -.6), (-1.7, 2.6)], 1.1) | M.linea([(-1.7, -.6), (-4.9, 2.6)], 1.1), 'nogal', 26, tono=0)
    L.pon(M.linea([(-4, 5.2), (4, 4.8)], .9), 'nogal', 26, tono=0); [L.pon(M.linea([(k, 4), (k, 6.4)], .8), 'nogal', 26, tono=0) for k in (-2.6, .2, 2.8)]
    M = L.en(0, -51, -9 + b * 3); L.pon(M.r(0, 0, 16, 4.2) < 1, 'nogal', 27, dt=.12); H = suave([(0, 1), (-1, -9), (4, -17), (10, -17)], 6); dd, s = lejos(M.x, M.y, H); L.pon((dd < 7.6 - s * .28) & (M.y < 1.4), 'nogal', 29 + np.clip(7.6 - s * .28 - dd, 0, 9), dt=.1); L.pon((dd < 7.8 - s * .28) & (np.abs(M.y + 3.4 - .03 * M.x ** 2) < 1.7), 'cobre', 36, dt=.05)
    return L  # la mano derecha queda vacía: ahí va el arma que le presta cada quien (huerto-parcela.mjs)
def trigo(v, f, lejos=False):  # mata de trigo que se mece; la ola la hace la escena con la posición, y la espiga que se dobla recibe la luz
    L = Lienzo(42, 40, 21, 35); x, y = L.x, L.y; rng = np.random.default_rng(40 + v); L.suave = True; P = sorted([(rng.uniform(-13, 13), rng.uniform(-5, 0), rng.uniform(16, 20) if lejos else rng.uniform(18, 25)) for _ in range(15 if lejos else 17)], key=lambda t: t[1])
    for i, (X, Y, h) in enumerate(P):
        w = math.sin(math.tau * f / 8 + X * .05); o = 2.6 + 3.4 * w; C = [(X, Y), (X + o * .28, Y - h * .55), (X + o, Y - h)]; L.pon(L.linea(suave(C, 4), 2.6 if lejos else 1.5), 'trigo', i, tono=np.where(y > Y - h * .3, 0, np.where(y > Y - h * .58, 1, 2))); M = L.en(X + o, Y - h, 14 + o * 6); e = np.hypot(M.x / 2., (M.y + 2.6) / 4.6) < 1; t = 4 if w > .5 else 3 if w > -.45 else 2
        L.pon(e, 'trigo', i + 3, tono=np.where(M.x < -.1, t, max(t - 1, 2)) if lejos else np.where((np.floor((M.y + np.abs(M.x)) / 2.1) % 2 == 0) & (M.x > .3), 2, np.where(M.x < .2, t, 3)))
    return L
def cana(L, X, Y, h, seed, alt, os=0):  # una caña de maíz casi negra con las puntas doradas
    x, y = L.x, L.y; rng = np.random.default_rng(seed); le = rng.uniform(-4, 4); L.pon(L.linea([(X, Y), (X + le * .4, Y - h * .5), (X + le, Y - h)], 2.8), 'musgo', alt, tono=max(1 - os, 0))
    for i in range(6):
        k = .2 + i * .13; s = (-1) ** (i + seed); a, b = X + le * k, Y - h * k; l = rng.uniform(13, 20) * (1.15 - .4 * k); C = suave([(a, b), (a + s * l * .45, b - l * .55), (a + s * l * .85, b - l * .42), (a + s * l * 1.12, b + l * .1)], 6); d, u = lejos(x, y, C); w = 2.7 * np.clip(1.25 - u / (l * 1.25), 0, 1) ** .7; q = d < w; L.pon(q, 'musgo', alt + 1 + i * .3, tono=np.clip(np.where((x < a) == (s < 0), 0, 0) + np.where(y < b - l * .36, 3, np.where(d < .5, 0, 1 + (s < 0))) - os, 0, 4))
    if seed % 3 == 0: M = L.en(X + le * .5 + 2.4, Y - h * .46, 16); e = M.r(0, 0, 2.6, 6.6); L.pon(e < 1, 'trigo' if not os else 'musgo', alt + 5, tono=np.clip(np.where((np.floor(M.y / 1.8) + np.floor(M.x / 1.8)) % 2 == 0, 2, 3) - os, 0, 4)); L.pon((e < 1.25) & (M.y > 1.4), 'musgo', alt + 6, tono=np.where(M.x < 0, 3, 2) - os)
    for k in range(5): a = (k - 2) * 15 + le * 2; L.pon(L.linea([(X + le, Y - h + 1), (X + le + 9 * math.sin(math.radians(a)), Y - h - 9 * math.cos(math.radians(a)))], 1.3), 'trigo' if not os and seed % 3 == 1 else 'musgo', alt + 4, tono=np.where(k % 2, 1, 2) + (k < 3))
def maiz(v=0, os=0):  # pared de maíz: atrás más oscuro
    L = Lienzo(76, 98, 38, 90); L.suave = True; rng = np.random.default_rng(70 + v)
    for i in range(8): X = -22 + (i % 4) * 14.4 + rng.uniform(-3, 3) + (i < 4) * 5; cana(L, X, -4 if i < 4 else 0, rng.uniform(58, 74) - (i >= 4) * 6, v * 20 + i, i * 6, min(1, os + (i < 4)))
    return L
def maiz_frente(v=0, noche=False):  # hojas de maíz casi negras pegadas a la cámara
    L = Lienzo(170, 78, 85, 74); L.suave = True; x, y = L.x, L.y; rng = np.random.default_rng(50 + v)
    for i in range(20): X, a, l = rng.uniform(-70, 70), rng.uniform(-60, 60), rng.uniform(34, 62) * (1 - .3 * abs(i - 10) / 10); s = 1 if a > 0 else -1; ca = .72 if i % 4 == 0 else .98; C = suave([(X, 6), (X + l * .22 * a / 60, 6 - l * .55), (X + l * .6 * a / 60, 6 - l * .9), (X + l * a / 60 + s * 5, 6 - l * ca)], 6); d, u = lejos(x, y, C); L.pon(d < 5.2 * np.clip(1.1 - u / (l * 1.18), 0, 1) ** .8, 'hojaO', i, tono=np.where(d < .55, 0, np.where(rng.random() < .3, 1, 1) if i % 3 == 0 else 0))
    return L
def ojos_maiz(f, noche=False):  # algo mira desde el maizal: al frente, al lado, entrecierra, desaparece
    L = Lienzo(14, 10, 7, 5); L.suave = True; L.sella(('aa...aa\nab...ab\naa...aa', 'aa...aa\nba...ba\naa...aa', '.......\naa...aa', '...c...')[f], -3, -2, {'a': ('luzv', 3, 1), 'b': ('negro', 0, 1), 'c': ('noche', 0)}); return L
def farol_zapallo(noche=False):  # rama chueca con una calabaza tallada que cuelga
    L = Lienzo(48, 68, 20, 61); x, y = L.x, L.y; P = suave([(-4, 0), (-6, -16), (-2, -34), (4, -48), (14, -50), (17, -45)], 6); d, s = lejos(x, y, P); L.pon(d < 2.5 - s * .016, 'nogal', 3 + np.clip(2.4 - d, 0, 3), dt=.12); [L.pon(L.linea(p, 1.7), 'nogal', 3, tono=2) for p in ([(-5, -22), (-12, -29)], [(-1, -38), (-9, -44)])]; [L.pon(L.linea([(-5, -1), (a, 1)], 2), 'nogal', 3, tono=1) for a in (-11, 2)]; L.pon(L.linea([(17, -46), (17, -40)], 1), 'hierro', 3, tono=3)
    for a, r in ((-5.4, 4.6), (5.4, 4.6), (-2.6, 5.4), (2.6, 5.4)): e = L.r(17 + a * 1.1, -30.6, r, 8.2); L.pon(e < 1, 'cobre', 6 + 3 * np.sqrt(np.clip(1 - e * e, 0, 1)) + (1.4 - abs(a) * .2), dt=.02 - a * .012)
    L.pon(L.linea([(17, -38.6), (18.4, -41.6)], 2.6), 'hoja', 10, tono=2); m = ('luzv', 4, 1) if noche else ('noche', 1); L.sella('bbb...bbb\naa.....aa\naa.....aa\n.........\n..aaaaa..', 13, -34, {'a': m, 'b': ('luzv', 2, 1) if noche else ('cobre', 0)}); return L
def zapallo(k=0, cara=False):  # calabazas del campo, de chica a grande
    r = (5.6, 8, 11)[k]; L = Lienzo(int(r * 3) + 12, int(r * 2) + 16, int(r * 1.5) + 6, int(r * 2) + 8); [L.pon(L.r(a * r, -r * .8, b * r, r * .86) < 1, 'cobre', 2 + (1 - abs(a)) * 1.2 + 3 * np.sqrt(np.clip(1 - L.r(a * r, -r * .8, b * r, r * .86) ** 2, 0, 1)), dt=.03 - a * .07) for a, b in ((-.78, .56), (.78, .56), (-.38, .66), (.38, .66), (0, .5))]; L.pon(L.linea([(0, -r * 1.5), (1, -r * 1.75), (3.4, -r * 1.85)], 2.2 + k * .5), 'hoja', 7.4, tono=2); return L
def mata_zapallo(v=0, noche=False):  # hojas anchas y guía rastrera
    L = Lienzo(56, 30, 28, 22); x, y = L.x, L.y; rng = np.random.default_rng(90 + v); G = suave([(-20, -2), (-8, -7), (4, -2), (18, -6), (22, -10)], 6); L.pon(L.linea(G, 1.6), 'hoja', 1, tono=1)
    for i, (X, Y, r) in enumerate(((-15, -7, 6.4), (13, -9, 5.8), (-2, -11, 6.6), (6, -3.6, 6), (-9, -2.4, 5))):
        an = np.arctan2((y - Y) / .74, x - X); e = np.hypot(x - X, (y - Y) / .74) / (r * (1 + .17 * np.cos(an * 5 + i + v))); L.pon(e < 1, 'hoja', 3 + i, tono=np.where(e > .84, 1, np.where((np.abs(((an * 5 + i + v) / math.tau) % 1 - .5) > .45) & (e > .1), 1, np.where((x - X) + (y - Y) * 1.6 < r * .1, 4, 3))))
    es = [(24 + (4 - k * .3) * math.cos(k * .8 + 2), -13 + (4 - k * .3) * math.sin(k * .8 + 2)) for k in range(12)]; L.pon(L.linea(es, 1.1), 'hoja', 2, tono=3); return L
def zapallon(f=0, noche=False):  # el gigante del concurso: duerme en su tarima con la cinta del primer lugar
    L = Lienzo(76, 62, 38, 52); x, y = L.x, L.y; L.pon(L.caja(-30, -5, 30, 1), 'miel', 2); [L.pon(L.caja(-30 + k * 12, -5, -29 + k * 12, 1), tono=1) for k in range(1, 5)]; [L.pon(L.caja(k - 3, 0, k + 3, 3), 'madera', 3, tono=1) for k in (-22, 0, 22)]; g = 0 if f == 0 else .8
    for i, (a, r, h) in enumerate(((-20, 9, 15), (20, 9, 15), (-13, 10, 17.4), (13, 10, 17.4), (-5.6, 9, 19), (6, 9, 19))): d = L.r(a, -21 - g * .5, r, h + g); L.pon((d < 1) & (y < -4), 'cobre', 4 + i * 1.8 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 9, dt=-.02 - a * .004)
    L.pon(L.linea(suave([(0, -38 - g), (-1, -43 - g), (5, -47 - g)], 4), 4.4), 'hoja', 22, tono=np.where(x < 1.4, 3, 1)); [L.pon(L.linea([(0, -38 - g), (a, -36.6 - g)], 2.8), 'hoja', 21, tono=2) for a in (-7, 7)]
    G = -round(g); L.sella('a....a......a....a\n.aaaa........aaaa.', -9, -24 + G, {'a': ('cobre', 0)}); L.sella('aaaa', -2, -17 + G, {'a': ('cobre', 0)})
    for s in (-1, 1): L.pon(L.poli((17, -13), (17 + s * 5, -3), (17 + s * 1, -4)), 'coral', 24, tono=2)
    d = L.r(17, -15, 5.4); L.pon((d < 1) | ((np.abs((np.arctan2(y + 15, x - 17) * 10 / math.tau) % 1 - .5) < .3) & (d < 1.2)), 'coral', 26, tono=np.where(d > .72, 2, 3)); L.sella('.a\naa\n.a\n.a', 16, -17, {'a': ('crema', 4)}); return L
def bancal(mojado=False):  # cajón de tierra de cada persona, con tres surcos
    L = Lienzo(78, 58, 39, 48); x, y = L.x, L.y; L.pon(L.caja(-31, -38, 31, 0, 1), 'madera', 1, tono=0); q = L.caja(-28, -35, 28, -6); v = ((y + 35) / 9.7) % 1; w = v + .1 * np.sin(x * .9 + np.floor((y + 35) / 9.7) * 2); t = np.where(w < .2, 0, np.where(w < .42, 1, np.where(w < .8, 3, 2))); L.pon(q, 'surco', 1, tono=np.clip(t - (1 if mojado else 0), 0, 4)); cx, cy, cid = celdas(x, y, 3.2, 5); L.pon(q & (cid > .86) & (((cy + 35) / 9.7) % 1 > .3), tono=2 if mojado else 4)
    if mojado: L.pon(q & (w < .2) & (azar(np.floor(x / 5), np.floor((y + 35) / 9.7), 3) > .45), 'rio', 1, tono=3)
    L.pon(q & (y < -33), tono=0); L.pon(q & (x < -26), tono=0); L.pon(L.caja(-31, -39, 31, -35.4), 'miel', 5, dt=-.06); [L.pon(L.caja(min(s * 31, s * 27.6), -38, max(s * 31, s * 27.6), 0), 'miel', 5, dt=-.1 if s > 0 else -.02) for s in (-1, 1)]
    f = L.caja(-31, -7.4, 31, 1); tablas(L, f, 4.2, 'miel', 6, 4, 'y', .07); L.pon(f & (y < -6.2), tono=4); [L.pon(L.caja(k - 1.8, -9, k + 1.8, 2.4), 'madera', 9, dt=.08) for k in (-30, 0, 30)]; [L.pon(L.caja(k - .5, -5, k + .5, -4), 'hierro', 9, tono=4) for k in (-26, -4, 4, 26)]; return L
def brote(): L = Lienzo(12, 11, 6, 9); L.sella('aa.b.\n.abbb\n..cb.\n..c..', -2, -4, {'a': ('hoja', 4), 'b': ('hoja', 3), 'c': ('hoja', 2)}); return L
def planta(k, m):  # k: 0 tomate, 1 repollo morado, 2 zanahoria, 3 choclo; m: madura
    L = Lienzo(28, 36, 14, 31); x, y = L.x, L.y
    if k == 0:
        L.pon(L.linea([(0, 0), (.6, -24 if m else -18)], 1.6), 'madera', 1, tono=2); follaje(L, [(-3, -5, 4.6), (3.4, -6, 4.8, 1), (0, -10, 5, 2)] + ([(-2.4, -15, 4.4, 2), (2.6, -17, 4, 1)] if m else []), 'hoja', 3 + m, 2.7, 3)
        if m: [(L.pon(L.r(a, b, 2.5) < 1, 'coral', 12, tono=np.where(x + y < a + b - 1.2, 4, np.where(x + y < a + b + 1.6, 3, 2)))) for a, b in ((-3.6, -5), (4, -8), (-2.6, -12.4), (2.6, -16))]
    elif k == 1:
        r = 7.6 if m else 5; [petalo(L, 0, -1, g, r * 1.24, r * .46, 'lila', 2 + i, 1 + (i % 2)) for i, g in enumerate((-86, 86, -56, 56))]; d = L.r(0, -r * .72, r * .8, r * .72); L.pon(d < 1, 'lila', 8 + 4 * np.sqrt(np.clip(1 - d * d, 0, 1)), dt=.06)
        [L.pon((d < 1) & L.linea(p, .9), 'lila', 12, tono=4) for p in ([(-r * .1, -r * .1), (-r * .3, -r * 1.2)], [(r * .1, -r * .4), (r * .5, -r * 1.)], [(-r * .2, -r * .6), (-r * .66, -r * .9)])]
    elif k == 2:
        for i, g in enumerate((-50, 48, -18, 20)):  # plumas finas y separadas, con hojitas a los lados
            l = (15 if m else 10) - 3 * (i < 2); M = L.en(0, -2, g); L.pon((np.abs(M.x) < .6) & (M.y < 0) & (M.y > -l), 'hoja', 2 + i, tono=2)
            for n, b in enumerate(range(3, l, 3)): [L.pon(M.linea([(0, -b), (e * (2.6 - n * .3), -b - 2)], 1.1), 'hoja', 3 + i, tono=4 if M.x[0, 0] < 0 and e < 0 or i > 1 else 3) for e in (-1, 1)]
        if m: d = L.r(0, .4, 4.2, 4); L.pon((d < 1) & (y < 2), 'cobre', 9, tono=np.where(x < -1.4, 4, np.where(x < 1.8, 3, 2))); L.pon((d < 1) & (y > 0) & (y < 1.2) & (x < 0), 'cobre', 9, tono=2)
    else:
        h = 25 if m else 15; L.pon(L.linea([(0, 0), (.6, -h)], 2), 'hoja', 1, tono=2)
        for i, (b, s) in enumerate(((-4, -1), (-7, 1), (-11, -1), (-15, 1), (-18, -1))):
            if -b < h - 3: C = suave([(0, b), (s * 5, b - 6), (s * 10, b - 2)], 5); d, u = lejos(x, y, C); L.pon(d < 1.7 * np.clip(1.2 - u / 14, 0, 1), 'hoja', 2 + i, tono=np.where(y < b - 3, 4, 2 + (s < 0)))
        if m: d = L.r(2.6, -13, 2.5, 4.6); L.pon(d < 1, 'trigo', 9, tono=np.where((np.floor(y / 1.6) + np.floor(x / 1.6)) % 2 == 0, 3, 4)); L.pon((d < 1.2) & (y > -11.4), 'hoja', 10, tono=3); [L.pon(L.linea([(.6, -h), (a, -h - 5)], 1), 'trigo', 9, tono=3) for a in (-3, .6, 4)]
    return L
ICONO = ('.a.a.\naaaaa\naaaaa\n.aaa.\n..a..', '..a..\n..a..\naaaaa\n.aaa.\n.a.a.', '..aa.\n.aa..\naa...\n.aa..\n..aa.', '.aaa.\na.a.a\naaaaa\n.a.a.', '..a..\n.aaa.\naaaaa\naaaaa\n.aaa.', 'a...a\naa.aa\naaaaa\naaaaa\n.aaa.', '.aa..\naaaa.\n.aaaa\n..aa.\n...a.', '..a..\n.aaa.\naaaaa\n.aaa.\n..a..')
def estaca(k): return cartel(ICONO[k % 8], {'a': ('brasa', 2)}, 13, 10, 12, 'crema', (-5, 4, 2, -3)[k % 4])
CUERVO = ('...kkk.......\n..kkykk......\nbbbkkkkk.....\n..bkkkKKkk...\n...kkKKKKkk..\n...kkkKKKkkk.\n....kkkkkkkkk\n.....kkkk..kk\n.....l.l.....', '.............\n.............\n......kkkk...\n....kkkKKkkk.\n...kkkKKKKkkk\n..kkykkKKkkkk\n..kkkkkkkk.kk\n.bbk.kkk.....\nbb...l.l.....',
          '.....kkk.....\n....kkykk....\n...kkkkkbbb..\n..kkKKkkb....\n.kkKKKKkk....\n.kkkKKKkk....\nkkkkkkkk.....\nkk..kkk......\n.....l.l.....', 'kk.........kk\nkkkk.kkk.kkkk\n.kkkkkykkkkk.\n..kkbbbkkkk..\n...kkkKkkk...\n....kKKKk....\n....kkkkk....\n.....kkk.....\n....l...l....')
def cuervo(f, noche=False): L = Lienzo(20, 16, 10, 13); L.sella(CUERVO[f], -6, -9, {'k': ('nogal', 1), 'K': ('nogal', 3), 'y': ('luzv', 3, 1), 'b': ('hierro', 3), 'l': ('hierro', 2)}); return L
TOPO = ('', '......\n..nn..\n.TttT.', '..tttt...\n.TttttT..\nTgwggwgT.\nTttnnttT.\nTttmmttT.\ncTttttTc.', '..tttt...\n.TttttT..\n.gwggwgT.\n.ttnnttTo\n.ttmmttoo\ncTttttcoh')
def topo(f, noche=False):  # montoncito de tierra; el topo se asoma, mira y se lleva una zanahoria
    L = Lienzo(28, 26, 14, 20); x, y = L.x, L.y; d = L.r(0, 0, 11, 7.4); L.pon((d < 1) & (y < 1.4), 'surco', 2 + 5 * np.sqrt(np.clip(1 - d * d, 0, 1)), dt=.08); cx, cy, cid = celdas(x, y, 3, 4); L.pon((d < 1) & (y < 1.4) & (cid > .74), 'surco', dt=.2); L.pon(L.r(0, -5.4, 6, 2) < 1, 'surco', 8, tono=0)
    if f: g = TOPO[f]; r = g.split('\n'); L.sella(g, -(len(r[0]) // 2), -5 - len(r), {'t': ('nogal', 3), 'T': ('nogal', 2), 'n': ('coral', 3), 'm': ('crema', 4), 'g': ('hierro', 1), 'w': ('blanco', 4, 1), 'c': ('coral', 2), 'o': ('cobre', 3), 'h': ('hoja', 3)})
    return L
PLUMAS = ('..rr.......\n..wwr....t.\n.bkwww..tt.\n..cwwwwwwt.\n...wwwwwww.\n...wwsssww.\n....wsssw..\n.....www...\n.....l.l...', '...........\n.........t.\n....ww..tt.\n...wwwwwwt.\n.rwwwwwwww.\nrwkwwsssww.\n.wbc.sssw..\n..b..www...\n.....l.l...', '..rr.......\n..wwr....t.\n.bkwww..tt.\n..cwwwwwwt.\n...wwwwwww.\n...wwsssww.\n....wsssw..\n....wwww...\n....l...l..', '..rr.......\n..wwr....t.\n.bkwww..tt.\n..cwwwwwwt.\n...wwwwwww.\n...wwsssww.\n....wsssw..\n.....www...\n......l....')
def gallina(v, f): L = Lienzo(18, 16, 9, 13); m, s = (('crema', 'crema'), ('greda', 'greda'), ('nogal', 'nogal'))[v]; a, b, c = ((4, 3, 2), (3, 2, 1), (2, 3, 1))[v]; L.sella(PLUMAS[f], -5, -9, {'w': (m, a), 's': (m, b), 't': (m, c), 'r': ('coral', 3), 'c': ('coral', 2), 'b': ('luzv', 2), 'k': ('negro', 0), 'l': ('luzv', 1)}); return L
def pollito(f): L = Lienzo(12, 11, 6, 9); L.sella('.yy..\nbkyy.\n.yyyy\n.yyy.\n' + ('.l.l.' if f == 0 else '..l..'), -2, -5, {'y': ('luzv', 3), 'k': ('negro', 0), 'b': ('luzv', 1), 'l': ('luzv', 1)}); return L
def huevo(v=0): L = Lienzo(12, 13, 6, 10); d = L.r(0, -3.6, 2.9 + .25 * L.y / 4, 3.8); L.pon(d < 1, ('crema', 'paja', 'greda')[v], 2, tono=np.where(L.x + L.y < -5.4, 4, np.where(L.x + L.y < -.8, 3, 2))); return L
def nidal(n=3):  # nido en el suelo con huevos
    L = Lienzo(34, 24, 17, 18); x, y = L.x, L.y; d = L.r(0, -4, 12, 6); L.pon(d < 1, 'paja', 2 + 3 * (1 - np.abs(d - .8) * 3), tono=np.where(d < .62, 0, np.where((np.arctan2(y + 4, x) * 9 + d * 7) % 2 < .8, 2, 3))); [L.pon((L.r(a, b, 2.6, 3.4) < 1), 'crema', 8, tono=np.where(x + y < a + b - 1, 4, 3)) for a, b in ((-4, -5.4), (3.6, -5.6), (0, -4.2))[:n]]; L.pon((d < 1) & (y > -3 + .4 * np.sin(x * 2)), 'paja', 10, tono=np.where((x * 1.4 + y * 2) % 5 < 1.6, 2, 3)); return L
def cerca(v=0):  # tramo de 32: dos varas y un poste chueco
    L = Lienzo(44, 26, 6, 22); L.pon(L.linea([(-2, -11 + v), (34, -10 - v)], 2.4), 'miel', 2, dt=-.06); L.pon(L.linea([(-2, -5), (34, -5.6 + v)], 2.4), 'miel', 2, dt=-.14); M = L.en(0, 0, (-4, 3)[v]); L.pon(M.poli((-2.2, 1), (-2.2, -14), (0, -16.6), (2.2, -14), (2.2, 1)), 'madera', 5, dt=.08); M = L.en(16, 0, (3, -5)[v]); L.pon(M.poli((-1.8, 1), (-1.8, -12), (0, -14), (1.8, -12), (1.8, 1)), 'madera', 5, dt=.04); return L
def cerca_v():  # tramo de lado, 32 de alto
    L = Lienzo(16, 58, 8, 54); L.pon(L.linea([(0, -6), (0, -44)], 2.6), 'miel', 2, tono=np.where(L.x < 0, 3, 2)); 
    for Y in (-32, -16, 0): L.pon(L.poli((-2, Y + 1), (-2, Y - 13), (0, Y - 15.6), (2, Y - 13), (2, Y + 1)), 'madera', 5 - Y * .01, dt=.06)
    return L
def poste(alto=26, noche=False): L = Lienzo(18, alto + 14, 9, alto + 9); L.pon(L.poli((-2.8, 1.4), (-2.4, -alto), (2.4, -alto), (2.8, 1.4)), 'madera', 3 + np.sqrt(np.clip(8 - L.x ** 2, 0, 9)), dt=.05); L.pon(L.r(0, -alto - 2, 4, 3.6) < 1, 'cobre', 9, dt=.02); L.pon(L.caja(-3.4, -alto + 6, 3.4, -alto + 8), 'paja', 8, tono=2); return L
def pajar():  # montón de paja con horqueta: adentro puede haber algo
    L = Lienzo(76, 68, 38, 58); x, y = L.x, L.y; w = 27 * np.clip(1 - (np.clip(-y, 0, 99) / 47) ** 2.1, 0, 1) ** .5 + 1.2 * np.sin(y * .8); q = (np.abs(x + 1) < w) & (y > -46) & (y < 1.6 + 1.4 * np.sin(x * .8)); u = x / np.maximum(w, 1); h = np.sqrt(np.clip(1 - u * u, 0, 1)) * 14; k = np.floor((x * .9 + np.abs(u) * y * .6 + 4 * np.sin(y / 7)) / 2.1); r = azar(k, np.floor((y + azar(k) * 9) / 9), 3)
    L.pon(q, 'paja', 4 + h, dt=(r - .5) * .22 - .03); L.pon(q & (np.abs(y + 21 + 3 * np.sin(x / 8)) < 1.1), 'paja', dt=-.2); [L.pon(L.linea([(a, b), (a + c, b - 4)], 1), 'paja', 12, tono=3) for a, b, c in ((-27, -3, -5), (-22, -16, -5), (25, -4, 5), (22, -17, 5), (-2, -45, -3), (3, -45, 4), (-15, -32, -4), (15, -32, 4))]
    L.pon(L.linea([(28, 1), (16, -36)], 2.4), 'madera', 19, tono=3); L.pon(L.linea([(11, -37), (21, -40)], 1.8), 'hierro', 25, tono=3); [L.pon(L.linea([(a, -38 - (a - 11) * .3), (a - 3, -47 - (a - 11) * .3)], 1.4), 'hierro', 25, tono=4) for a in (11, 16, 21)]; return L
def fardo():  # rollo de paja
    L = Lienzo(40, 34, 20, 28); x, y = L.x, L.y; q = (L.r(5, -11, 11, 11.6) < 1) | (L.r(-5, -11, 11, 11.6) < 1) | L.caja(-5, -22.6, 5, .6); L.pon(q, 'paja', 2 + np.sqrt(np.clip(134 - (y + 11) ** 2, 0, 200)) * .6, dt=-.05 + .1 * (np.abs((y * .7 + x * .1) % 3.4) < 1)); d = L.r(-5, -11, 10, 11.4); an = np.arctan2(y + 11, x + 5); L.pon(d < 1, 'paja', 12, tono=np.where(((d * 4 - an / math.tau) % 1) < .28, 1, np.where(x + y < -16, 4, 3))); [L.pon(q & (d > 1) & (np.abs(x - k) < .8), 'brasa', 12, tono=2) for k in (7, 12)]; return L
def carreta_z():  # carreta con la cosecha
    L = Lienzo(76, 58, 34, 48); x, y = L.x, L.y
    for a, b, r in ((-14, -24, 7.4), (0, -26, 8.4), (13, -24, 7), (-6, -31, 6), (7, -32, 5.6)):
        for s, k in ((-.6, .6), (.6, .6), (0, .56)): e = L.r(a + s * r, b, k * r, r * .88); L.pon(e < 1, 'cobre', 2 + (1 - abs(s)) * 2 + 4 * np.sqrt(np.clip(1 - e * e, 0, 1)), dt=-.04 - s * .06)
        L.pon(L.linea([(a, b - r * .8), (a + 1.6, b - r * 1.25)], 2), 'hoja', 9, tono=2)
    q = L.poli((-25, -22), (24, -22), (21, -9), (-22, -9)); tablas(L, q, 4.4, 'miel', 12, 7, 'y', .08); [L.pon(L.linea([(k, -23), (k * .9, -8)], 2.4), 'madera', 15, dt=.05) for k in (-23, 0, 22)]; L.pon(L.linea([(22, -13), (39, -6), (40, -3)], 2.6), 'madera', 12, dt=.1)
    for X in (-13, 12): d = L.r(X, -7, 9); L.pon((d < 1) & (d > .72), 'nogal', 18, dt=.16); [L.pon((d < .76) & (np.abs(L.en(X, -7, g).x) < .8), 'madera', 17, tono=3) for g in (0, 45, 90, 135)]; L.pon(L.r(X, -7, 2) < 1, 'hierro', 20, dt=.1)
    return L
def mesa_pan():  # mesón con panes recién salidos
    L = Lienzo(58, 44, 29, 36); x, y = L.x, L.y; [L.pon(L.caja(k - 1.5, -13, k + 1.5, 0), 'madera', 2, dt=.05) for k in (-19, 19)]; L.pon(L.caja(-19, -6, 19, -4), 'madera', 2); L.pon(L.caja(-23, -20, 23, -12, 1), 'miel', 5); L.pon(L.caja(-23, -14, 23, -11), 'miel', 5, tono=1); L.pon(L.poli((-9, -20), (9, -20), (8, -7), (4, -9), (0, -6), (-4, -9), (-8, -7)), 'crema', 7, dt=-.05)
    for X, Y, w, h in ((-14, -21, 6.6, 4.4), (0, -22, 5.4, 5), (13, -21, 6.8, 3.6)): d = L.r(X, Y, w, h); L.pon(d < 1, 'greda', 9 + 4 * np.sqrt(np.clip(1 - d * d, 0, 1)), dt=.06); [L.pon((d < .84) & (np.abs(x - X - k - (y - Y) * .4) < .55), 'greda', 14, tono=4) for k in (-2.6, .2, 3)]
    return L
def sacos():  # harina
    L = Lienzo(46, 38, 23, 32); x, y = L.x, L.y
    for i, (a, b, w, h) in enumerate(((-9, 0, 9, 19), (9, 0, 9, 18), (0, 2, 9.6, 17))): d = np.hypot((x - a) / w, (y - b + h * .48) / (h * .54)); q = (d < 1) & (y < b); L.pon(q, 'crema', 2 + i * 4 + 4 * np.sqrt(np.clip(1 - d * d, 0, 1)), dt=-.08); L.pon(L.poli((a - 4, b - h * 1.12), (a + 4, b - h * 1.12), (a + 2, b - h * .92), (a - 2, b - h * .92)), 'crema', 6 + i * 4); L.pon(L.caja(a - 2.6, b - h * .95, a + 2.6, b - h * .86), 'brasa', 7 + i * 4, tono=2)
    L.sella('..a..\n.aaa.\na.a.a\n.aaa.\n..a..\n..a..', -2, -10, {'a': ('trigo', 2)}); return L
def muela(): L = Lienzo(32, 34, 16, 28); x, y = L.x, L.y; L.pon(L.r(2.4, -11.6, 11.4) < 1, 'pizarra', 2, dt=-.1); d = L.r(0, -12, 11.4); L.pon(d < 1, 'pizarra', 6, dt=.12); an = np.arctan2(y + 12, x); L.pon((d < .9) & (d > .3) & (((an * 8 / math.tau + d * .7) % 1) < .16), tono=1); L.pon(d < .24, 'noche', 6, tono=0); return L
def sotano(ab=False, noche=False):  # puertas en el suelo: la bodega escondida
    L = Lienzo(56, 44, 28, 32); x, y = L.x, L.y; L.pon(L.poli((-20, -22), (20, -22), (23, 3), (-23, 3)), 'pizarra', 1, dt=.05); q = L.poli((-16, -19), (16, -19), (18.6, 0), (-18.6, 0))
    if not ab: tablas(L, q, 5.2, 'madera', 5, 9, 'x', .1); L.pon(q & (np.abs(x) < .7), tono=0); [L.pon(q & (np.abs(y - k) < 1.1), 'hierro', 8, dt=.08) for k in (-14, -5)]; [L.pon((L.r(s * 3.4, -9.6, 2.1) < 1) & (L.r(s * 3.4, -9.6, 1) > 1), 'paja', 9, tono=3) for s in (-1, 1)]
    else:
        L.pon(q, 'noche', 0, tono=0); [L.pon(q & (y > k) & (y < k + 3), 'pizarra', 1, tono=t) for k, t in ((-4, 3), (-8.4, 2), (-12.6, 1))]; L.pon(q & (L.r(0, -18, 10, 5) < 1), 'luzv', 1, tono=1, luz=True)
        for s in (-1, 1): p = L.poli((s * 16, -19), (s * 18.6, 0), (s * 26, -6), (s * 24, -25)); L.pon(p, 'madera', 6, dt=-.04); L.pon(p & (np.abs((y + x * s * .3) % 6) < .8), tono=1)
    return L
def tunel_maiz(noche=False):  # las cañas se doblan y dejan un hueco: por aquí se entra al laberinto
    L = Lienzo(92, 98, 46, 90); L.suave = True; x, y = L.x, L.y
    for i, X in enumerate((-27, -15, 15, 27)): cana(L, X, -4, 72, 11 + i, i * 4, 1)
    L.pon(L.arco(0, 36, -50, 1), 'noche', 30, tono=np.where(y > -20 + 2 * np.sin(x), 1, 0)); e = -13 + 3 * np.sin(x * .7) + .02 * x * x; L.pon(L.arco(0, 36, -50, 1) & (y > e), 'hojarasca', 31, tono=np.where(y > e + 7, 2, np.where(y > e + 3, 1, 0)))
    for i, (X, h) in enumerate(((-20, 58), (20, 60), (-31, 64), (31, 62))): cana(L, X, 1, h, 20 + i, 34 + i * 6, 0)
    for s in (-1, 1): C = suave([(s * 19, -30), (s * 15, -48), (s * 4, -56), (-s * 9, -50)], 6); d, u = lejos(x, y, C); L.pon(d < 3.4 * np.clip(1.2 - u / 44, 0, 1), 'musgo', 70 + s, tono=np.where(d < .6, 0, np.where(y < -50, 3, 2)))
    L.hilo([(-5, -50), (-6, -40)], 'paja', 2); L.hilo([(5, -51), (6, -40)], 'paja', 2); M = L.en(0, -35, 5); q = M.caja(-9, -5, 9, 5, 1); L.pon(q, 'miel', 80); L.sella('..aa..\n.a..a.\n....a.\n...a..\n......\n...a..', -3, -38, {'a': ('brasa', 1)}); return L
def regadera(): L = Lienzo(26, 24, 12, 19); x, y = L.x, L.y; L.pon((np.abs(L.r(0, -11, 6, 6) - 1) < .16) & (y < -9), 'hierro', 1, tono=3); L.pon(L.linea([(4, -4), (11, -12)], 2.4), 'hierro', 2, tono=2); L.pon(L.poli((9, -13), (13, -10.4), (11.4, -15)), 'hierro', 3, tono=4); L.pon(L.caja(-5.6, -9.6, 5.6, 0, 1), 'hierro', 3 + np.sqrt(np.clip(32 - x * x, 0, 40)) * .7, dt=.1); L.pon(L.caja(-5.6, -7, 5.6, -5.4), 'coral', 9, tono=2); return L
def cesta(v=0):  # canasto con manzanas o vacío
    L = Lienzo(30, 26, 15, 21); x, y = L.x, L.y
    if v == 0: [C.esfera(L, L, a, b, 3.4, 3.3, 'coral', 3 + i) for i, (a, b) in enumerate(((-5, -9.6), (5, -9.4), (0, -11), (-2.4, -8.6), (3, -8.4)))]
    q = L.poli((-10, -8.6), (10, -8.6), (7.6, 0), (-7.6, 0)); L.pon(q, 'miel', 8 + (np.floor(x / 3) + np.floor(y / 2.4)) % 2 * .9, dt=-.04); L.pon(L.caja(-11, -10, 11, -7.6, 1), 'miel', 12); return L
def escalera(): L = Lienzo(30, 58, 13, 52); M = L.en(0, 0, 11); [L.pon(M.caja(a - 1.2, -48, a + 1.2, 0), 'miel', 4) for a in (-5, 5)]; [L.pon(M.caja(-5, k, 5, k + 1.8), 'miel', 3, dt=-.1) for k in range(-44, 0, 8)]; return L
def bebedero(): L = Lienzo(50, 28, 25, 20); x, y = L.x, L.y; [L.pon(L.caja(k - 2, -4, k + 2, 1), 'madera', 1) for k in (-16, 16)]; L.pon(L.caja(-21, -11, 21, -1, 1), 'miel', 3, dt=-.05); L.pon(L.caja(-19, -10.4, 19, -7), 'rio', 4, tono=np.where((x + 2) % 11 < 3, 4, 2)); L.pon(L.caja(-21, -7.4, 21, -6), 'miel', 6); return L
def cartel_huevos(): return cartel('...aa...\n..aaaa..\n.aabaaa.\n.aaaaaa.\n.aaaaab.\n..aaab..\n..l..l..\n.ll.ll..', {'a': ('crema', 4), 'b': ('crema', 3), 'l': ('cobre', 3)}, 22, 15, 21, 'miel', -3)
def banda_trigo(v=0): return trigo(v, 0)
import cosas as C
def rompe(f, i): return lambda n: [f(), C.grieta(f(), i + 2), C.grieta(C.grieta(f(), i + 2), i + 22, 4)]
DUERME = '....www....\n..wwwwww.t.\n.wwwwwwwtt.\n.wwwwwwwwt.\n.wkkwssssw.\n.wwwsssssw.\n..wwwsssw..'
def gallina_duerme(v, f):  # hecha una bola, respira
    L = Lienzo(18, 14, 9, 11); m, a, b, c = (('crema', 4, 3, 2), ('greda', 3, 2, 1), ('nogal', 2, 3, 1))[v]; g = DUERME.split('\n'); g = g if f == 0 else ['.' * 11] + g[:2] + g[3:]; L.sella('\n'.join(g), -5, -7, {'w': (m, a), 's': (m, b), 't': (m, c), 'k': ('nogal', 0)}); return L
SPR = {'molino': lambda n: [molino(n)], 'aspas': lambda n: [aspas(f, n) for f in range(12)], 'ojoMolino': lambda n: [ojo_molino(f, False) for f in (0, 1)], 'ojoMolinoN': lambda n: [ojo_molino(f, True) for f in (1, 2, 3, 4)], 'invernadero': lambda n: [invernadero(n)], 'horno': lambda n: [horno_caracol(f, n) for f in range(3)], 'gallinero': lambda n: [gallinero(n)], 'noria': lambda n: [noria(f, n) for f in range(6)], 'arcoPlaza': lambda n: [arco_plaza(n)],
 **{'girasol%d' % v: (lambda n, v=v: [girasol(v, f, False) for f in range(3)]) for v in range(4)}, **{'girasolN%d' % v: (lambda n, v=v: [girasol(v, f, True) for f in range(4)]) for v in range(4)}, 'espanta': lambda n: [espantapajaros(f, n) for f in (0, 1)], **{'trigo%d' % v: (lambda n, v=v: [trigo(v % 2, f, v > 1) for f in range(8)]) for v in range(4)}, **{'gallinaD%d' % v: (lambda n, v=v: [gallina_duerme(v, f) for f in (0, 1)]) for v in range(3)},
 **{'maiz%d' % v: (lambda n, v=v: [maiz(v)]) for v in range(3)}, **{'maizO%d' % v: (lambda n, v=v: [maiz(v, 1)]) for v in range(2)}, 'tunel': lambda n: [tunel_maiz(n)], 'frente0': lambda n: [maiz_frente(0)], 'frente1': lambda n: [maiz_frente(1)], 'ojosMaiz': lambda n: [ojos_maiz(f, n) for f in range(4)], 'manzano0': lambda n: [C.arbol('ancho', 'hojaN', 4, 'coral')], 'manzano1': lambda n: [C.arbol('redondo', 'hojaN', 7, 'coral')],
 'farol': lambda n: [farol_zapallo(n)], **{'zapallo%d' % v: rompe(lambda v=v: zapallo(v), 3 + v) for v in range(3)}, 'mataZ0': lambda n: [mata_zapallo(0)], 'mataZ1': lambda n: [mata_zapallo(3)], 'zapallon': lambda n: [zapallon(f, n) for f in (0, 1)],
 'bancal0': lambda n: [bancal()], 'bancal1': lambda n: [bancal(True)], 'brote': lambda n: [brote()], **{'planta%d%d' % (k, m): (lambda n, k=k, m=m: [planta(k, m)]) for k in range(4) for m in (0, 1)}, **{'estaca%d' % k: (lambda n, k=k: [estaca(k)]) for k in range(8)},
 'cuervo': lambda n: [cuervo(f) for f in range(4)], 'topera': lambda n: [topo(0)], 'topo': lambda n: [topo(f) for f in range(4)], **{'gallina%d' % v: (lambda n, v=v: [gallina(v, f) for f in range(4)]) for v in range(3)}, 'pollito': lambda n: [pollito(f) for f in (0, 1)], **{'huevo%d' % v: (lambda n, v=v: [huevo(v)]) for v in range(3)}, 'nidal': lambda n: [nidal(3)], 'nidal1': lambda n: [nidal(1)],
 'cerca0': lambda n: [cerca(0)], 'cerca1': lambda n: [cerca(1)], 'cercaV': lambda n: [cerca_v()], 'poste': lambda n: [poste()], 'pajar': rompe(pajar, 4), 'fardo': rompe(fardo, 6), 'carretaZ': lambda n: [carreta_z()], 'mesaPan': lambda n: [mesa_pan()], 'sacos': rompe(sacos, 2), 'muela': lambda n: [muela()], 'sotano': lambda n: [sotano(False, n), sotano(True, n)],
 'regadera': lambda n: [regadera()], 'cesta0': lambda n: [cesta(0)], 'cesta1': lambda n: [cesta(1)], 'escalera': lambda n: [escalera()], 'bebedero': lambda n: [bebedero()], 'cartelHuevos': lambda n: [cartel_huevos()], 'cartelPan': lambda n: [cartel('..aaaa..\n.aabaab.\naabaabaa\naaaaaaaa\n.aaaaaa.', {'a': ('greda', 3), 'b': ('greda', 1)}, 19, 12, 18, 'crema', 3)],
 'banca': lambda n: [C.banca('nogal')], 'colmena': rompe(C.colmena, 3), 'cajon': rompe(C.cajon_fruta, 0), 'barril': rompe(C.barril, 7), 'humo': lambda n: [C.humo(f, 'crema') for f in range(6)]}
PESADOS = ['aspas', 'molino', 'trigo0', 'trigo1', 'trigo2', 'trigo3']
MX, MY = MOLINO; _r = np.random.default_rng(5)
COSAS = [('molino', MX, MY), ('aspas', MX + 9, MY - 138, {'z': MY + 1, 's': 1}), ('ojoMolino', MX + 9, MY - 138, {'z': MY + 2, 's': 1, 'd': 1}), ('ojoMolinoN', MX + 9, MY - 138, {'z': MY + 2, 's': 1, 'n': 1}), ('invernadero', *INVER), ('horno', *HORNO), ('gallinero', *GALLI), ('noria', *NORIA), ('arcoPlaza', 664, 226), ('tunel', 26, 284),
 ('manzano0', 541, 207), ('manzano1', 588, 199), ('escalera', 553, 212), ('cesta0', 568, 222), ('cesta1', 516, 224), ('carretaZ', 584, 248), ('mesaPan', 534, 243), ('cartelPan', 420, 242), ('sacos', 330, 230), ('muela', 256, 226), ('colmena', 700, 270), ('barril', 246, 238), ('cajon', 678, 300),
 ('banca', 470, 302), ('farol', 116, 298), ('farol', 330, 306), ('farol', 330, 424), ('farol', 612, 306), ('farol', 420, 300), ('farol', 50, 446), ('pajar', 344, 506), ('sotano', 376, 492, {'z': 460}), ('zapallon', 292, 470), ('espanta', 172, 476), ('cuervo', 154, 474, {'dy': -31, 'z': 477, 's': 1}), ('cuervo', 100, 494), ('cuervo', 236, 486, {'m': 1}), ('cuervo', 550, 319, {'dy': -15, 's': 1}), ('cuervo', 322, 216, {'dy': -70, 's': 1, 'z': 218}),
 ('cartelHuevos', 380, 372), ('bebedero', 440, 346), ('nidal', 664, 404), ('nidal1', 594, 398), ('fardo', 668, 488), ('fardo', 640, 492), ('fardo', 656, 474), ('regadera', 334, 342), ('cesta0', 270, 404)]
COSAS += [('girasol%d' % v, X, Y, {'d': 1}) for v, X, Y in ((0, 348, 232), (1, 364, 236), (2, 381, 231), (3, 396, 237), (2, 164, 226), (0, 178, 222))] + [('girasolN%d' % v, X, Y, {'n': 1}) for v, X, Y in ((0, 348, 232), (1, 364, 236), (2, 381, 231), (3, 396, 237), (2, 164, 226), (0, 178, 222))]
for j, Y in enumerate((146, 153, 160, 168, 176, 186, 196)):  # el trigal del fondo
    for i in range(50):
        X = int(-8 + i * 15 + (j % 2) * 7 + _r.integers(-2, 3))
        if X < 728 and abs(X - 668) > 17 + j * 2: COSAS.append(('trigo%d' % ((i + j) % 2 + 2 * (j < 5)), X, Y, {'s': 1}))
BANCALES = [(66, 338, 0, 1), (136, 338, None, 0), (66, 394, 1, 1), (136, 394, 9, 1), (240, 338, 2, 1), (306, 338, 3, 1), (240, 394, 0, 0), (306, 394, 1, 0)]  # x, y, cultivo, maduro
for i, (X, Y, k, m) in enumerate(BANCALES):
    COSAS += [('bancal%d' % (k is not None), X, Y), ('estaca%d' % i, X + (-34 if X > 200 or X < 100 else 34), Y + 5)]
    if k is not None: COSAS += [('brote' if k == 9 else 'planta%d%d' % (k, m), X + a, Y - b, {'z': Y + .5 - b * .01, 's': 1}) for a in ((-20, -7, 7, 20) if k in (2, 9) else (-19, 0, 19)) for b in ((9, 19, 29) if k in (2, 9) else (10, 24))]
CAL = [(70, 456, 1), (52, 482, 0), (118, 460, 2), (94, 476, 0), (136, 500, 1), (212, 458, 1), (228, 498, 2), (258, 484, 0), (62, 504, 2), (200, 506, 0), (148, 452, 0), (262, 506, 1), (244, 456, 0)]
COSAS += [('zapallo%d' % t, X, Y) for X, Y, t in CAL] + [('mataZ%d' % (i % 2), X, Y, {'m': i % 3 == 0}) for i, (X, Y) in enumerate(((86, 466), (124, 480), (66, 494), (218, 472), (246, 494), (166, 498), (112, 506), (196, 460), (272, 452)))]
COSAS += [('topera', 232, 428), ('topo', 232, 428, {'n': 1, 'z': 428.5}), ('topera', 268, 420), ('topo', 268, 420, {'n': 1, 'z': 420.5})]
COSAS += [('cerca%d' % (i % 2), 398 + i * 32, 318) for i in range(9)] + [('cerca%d' % (i % 2), 398 + i * 32, 498) for i in range(9)] + [('poste', 690, 318), ('poste', 690, 498), ('poste', 398, 386), ('poste', 398, 430)] + [('cercaV', 398, Y) for Y in (350, 380, 462, 494)] + [('cercaV', 690, Y) for Y in (350, 382, 414, 446, 478, 494)]
COSAS += [('gallina%d' % v, X, Y, {'m': m, 'd': 1}) for v, X, Y, m in ((0, 470, 372, 0), (1, 520, 420, 1), (0, 560, 364, 0), (2, 600, 446, 0), (0, 448, 448, 1), (1, 490, 470, 0), (0, 646, 432, 1), (1, 556, 462, 1))] + [('pollito', X, Y, {'m': m, 'd': 1}) for X, Y, m in ((534, 426, 1), (542, 421, 1), (550, 427, 1), (558, 423, 1))] + [('huevo%d' % v, X, Y) for v, X, Y in ((0, 500, 398), (0, 580, 416), (1, 430, 414), (2, 612, 474), (0, 528, 484))] + [('gallinaD%d' % v, X, Y, {'n': 1, 'dy': dy, 'z': Y + 2, 's': 1, 'm': m}) for v, X, Y, dy, m in ((0, 664, 404, -4, 0), (2, 594, 398, -3, 1), (1, 466, 318, -14, 0), (0, 482, 318, -14, 0), (2, 499, 318, -14, 0), (0, 515, 318, -14, 1), (1, 612, 412, 0, 0))]
COSAS += [('maiz%d' % (i % 3), X, Y, {'m': i % 2}) for i, (X, Y) in enumerate([(-20, 236), (-30, 312), (-34, 338), (-8, 362), (6, 382), (-10, 400), (5, 424), (-8, 448), (6, 474), (-6, 500), (8, 526), (744, 250), (734, 280), (726, 306), (718, 336), (732, 360), (720, 386), (734, 410), (720, 436), (732, 462), (718, 488), (730, 516)])] + [('maizO%d' % (k % 2), X, 568 + 5 * (k % 3), {'m': k % 3 == 0}) for k, X in enumerate(range(20, 720, 36))]
COSAS += [('frente0', 74, 528, {'z': 900, 's': 1}), ('frente1', 652, 530, {'z': 900, 's': 1}), *[('ojosMaiz', X, Y, {'n': 1, 'z': 901, 's': 1}) for X, Y in ((24, 262), (12, 396), (709, 366), (706, 470), (452, 511), (600, 513), (170, 514))]]
AMB, TUR = '#ffbe6a', '#7ff0dc'
LUCES = {'molino': [[18, -20, 44, AMB, 1], [-13, -84, 22, AMB, .6], [14, -100, 22, AMB, .6]], 'ojoMolinoN': [[0, 0, 60, AMB, .8]], 'invernadero': [[0, -34, 88, TUR, 1], [0, 8, 74, TUR, .8]], 'horno': [[-17, -4, 66, '#ff9c4a', 1]], 'gallinero': [[0, 8, 62, AMB, 1], [-25, -42, 26, AMB, .7], [25, -42, 26, AMB, .7]], 'farol': [[17, -14, 66, '#ffb050', 1]], 'arcoPlaza': [[-35, -58, 40, '#ffcf87', .9], [35, -58, 40, '#ffcf87', .9], [0, -8, 44, '#ffb060', .4]]}
_c = lambda n: list(range(n))
EX = {'cielo': 84, 'luna': [560, 26], 'aire': [['#8c6aa2', '#c98896', '#f3b48a', '#ffe0a4'], ['#fff0cc', '#ffd0a6', '#c78a9c'], .92, .06], 'velo': ['#5544d4', .62], 'sol': .75, 'sombra': 1.25, 'niebla': [156, 214], 'bruma': [.04, .3], 'alba': .34, 'vineta': [.26, .4], 'humos': [['horno', -30, -68, 'humo'], ['gallinero', 13, -97, 'humo']], 'caen': {'en': [[544, 224, 70, 62], [590, 216, 60, 62]], 'n': 20, 'col': ['#ec9e44', '#a23a52']}, 'luciernagas': {'n': 54, 'en': [0, 206, 720, 512], 'col': ['#ffc65a', '#fff4c0']}, 'polen': {'n': 60, 'en': [0, 150, 720, 510], 'col': ['#ffe9a8', '#fff8dc']},
 'anima': {**{'trigo%d' % v: [5, _c(8), 10] for v in range(4)}, **{'gallinaD%d' % v: [1, [0, 0, 1], 1] for v in range(3)}, 'aspas': [6, _c(12)], 'noria': [6, _c(6)], 'horno': [7, [0, 1, 2, 1]], **{'girasol%d' % v: [2, [0, 1, 2, 1], 1] for v in range(4)}, **{'girasolN%d' % v: [1, [0, 0, 1, 1, 0, 0, 3, 2, 2, 0, 3], 1] for v in range(4)}, 'espanta': [1.4, [0, 1]], 'cuervo': [2, [0, 0, 0, 1, 1, 0, 2, 2, 0, 0, 3, 0], 1], **{'gallina%d' % v: [3, [0, 0, 1, 1, 0, 1, 0, 0, 2, 3, 2, 3, 0], 1] for v in range(3)}, 'pollito': [4, [0, 1], 1], 'topo': [1.2, [0, 0, 1, 1, 2, 2, 3, 3, 2, 1], 1], 'ojosMaiz': [1.5, [0, 0, 0, 0, 1, 1, 0, 2, 3, 3, 3, 2], 1], 'ojoMolino': [2, [0] * 14 + [1]], 'ojoMolinoN': [1.6, [1, 1, 1, 2, 2, 1, 0, 1, 3, 3, 3, 1, 1, 0]], 'zapallon': [1.2, [0, 1]]}}
