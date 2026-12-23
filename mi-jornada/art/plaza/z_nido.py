# El Nido nuevo: un nido colosal en la copa del árbol más alto, sobre un mar de nubes. La cáscara rota es el trono y la cama del Pollo; la nube grande es una gallina dormida y de noche la luna es su ojo.
import sys, math, numpy as np
from lienzo import *
from piezas import *
import cosas as C
# El ánimo: arriba de todo. Lila y rosa de nube, nido y ramas ciruela, huevos crema con dibujos morados; el dorado va en pocas pajas y el coral es solo del Pollo. De noche los huevos se ven a trasluz.
tinta(lejos1='b49ade c6abe4 d8bce8 e8cee9 f7e0e8', lejos2='8f78c6 aa8fd4 c8a6de e3c0e3 fae0e2', lejos3='66539f 8a70bd b491d2 dcb2dc fcdfda', rosado='9c5a9a c87aac e79ebb f8c3c8 ffe4da', celeste='6f5fae 8d79c4 b09bd9 d6bfe8 f6e4f2',
      corteza='140a26 251539 3b2350 5b3a6a 8a5f8e', tronco='1b0f2e 2f1b42 4a2c58 6f4874 a47a98', madera='2b1638 4a2849 71405f 9f6878 d09a90', nogal='1d0f2f 351d45 54315b 784c70 a87590', paja='5c3450 96604e cb955a edc880 fdedb8', miel='43243f 74455a a86d68 d39f80 f3d3a4',
      losaR='32204c 47305f 5c4070 735382 917099', losaA='3b2553 523865 6a4a77 84628a a582a0', hoja='120d33 211a50 3a3078 6350a4 9a83d0', hojaO='0e0828 1a1240 2e2360 4c3c88 7a66b6', musgo='120d33 211a50 3a3078 6350a4 9a83d0', hojarasca='32204c 47305f 5c4070 735382 917099',
      crema='7d5c90 b18fb2 dcbecb f7e6da fffaf0', papel='7d5c90 b18fb2 dcbecb f7e6da fffaf0', morado='2f1868 50309c 7a54c4 a583de d4bcf6', lila='3a2a74 5a469e 8069c2 a996dc d8ccf4', coral='701a3c b0254a e5484f ff8263 ffc4a2', brasa='3c0e38 6c1c48 a2344e d0605a f0a080',
      sol='a8501c e08a1e fcc02e ffe05a fff6b8', oro='5c2c40 9c5a30 dc9834 f9cb58 fff4b8', luzv='7c2c5c c9586a fd9668 ffcb86 fff0ca', fuego='7c2c5c c9586a fd9668 ffcb86 fff0ca', hierro='1a1236 2e2454 4c4278 7a70a4 b4acd0', pizarra='1a1038 2e2054 4a3a76 7464a0 aa9cc8', lavanda='4c4288 6e66ac 968fcc c0bce6 e8e6fa',
      magia='0e3a5c 1c6e86 3cb0ac 8ce2c8 e6fff0', teal='0d2f48 14536a 208080 4cae98 9edcba', azul='22206c 38409c 5c70c8 90a8e4 c8d8f8', vidrio='2a2a70 4a58a4 7e94d0 b4c8ee eef4ff', rosa='5e2060 973c80 ca689e ea9cb8 fad4da', cobre='7e2a1c c04a1e f0782a ffa84a ffd694', greda='43243f 74455a a86d68 d39f80 f3d3a4', carbon='0e0820 180f30 2a1d4a 443468 6c5c92')
W, H, HOR = 720, 520, 152
E0, E1, E2, E3 = (366, 318, 246, 122), (366, 292, 270, 140), (366, 292, 302, 168), (366, 326, 292, 174)  # el nido visto de arriba: borde del piso, canto por dentro, canto por fuera y pie de la pared de afuera
ARENA, TRONO, HUECO, OJO = (372, 322), (352, 206), (43, 270), (592, 80)
def elip(x, y, e): return np.hypot((x - e[0]) / e[2], (y - e[1]) / e[3])
LUZ = [(0, 0, 720, 520)]; MANCHAS = None; NOCHE = [False]
# ---------- nubes ----------
def coliflor(cx, base, w, h, seed, n=11, k=2, dentro_=6):  # cúmulo: bolas grandes adentro, medianas en el borde y chicas sobre esas; cada bola es (x, y, rx, ry)
    B = [(cx + w * .29 * (azar(i, seed) - .5) * 2, base - h * (.16 + .46 * azar(i, seed + 1)), w * (.17 + .08 * azar(i, seed + 2)), h * (.22 + .1 * azar(i, seed + 2))) for i in range(dentro_)]; O = []; e = min(1., h / w * 1.7)
    for i in range(n): a = math.pi * (1.0 + 1.0 * (i + .5 + .7 * (azar(i, seed + 3) - .5)) / n); r = (.10 + .08 * azar(i, seed + 4)) * (w + h) * .5; O.append((cx + (w * .5 - r * .7) * math.cos(a) * (1 + .12 * (azar(i, seed + 5) - .5)), base + (h - r * e * .8) * math.sin(a) * (.86 + .2 * azar(i, seed + 6)), r, r * e))
    for i, (x, y, r, q) in enumerate(list(O)):
        for j in range(k): a = math.atan2((y - base + h * .3) / e, x - cx) + (j - (k - 1) / 2) * 1.1 + (azar(i, j, seed + 7) - .5) * .5; s = .42 + .2 * azar(i, j, seed + 8); O.append((x + math.cos(a) * r * .82, y + math.sin(a) * q * .82, r * s, q * s))
    return [(cx, base - h * .34, w * .38, h * .4)] + B + O
def nube(L, bolas, mat, alt, g=.5, base=1e9, piso=1, tope=4, cap=1., som=1., junta=0, filo=None):  # los bultos de abajo tapan a los de arriba; cada uno es de un tono parejo con la orilla clara arriba a la izquierda. g: cuánta luz le llega
    x, y = L.x, L.y; x0, x1, y0, y1 = x.min(), x.max(), y.min(), min(y.max(), base)
    if junta:  # todas las bolas son un solo cuerpo liso
        li = g if not callable(g) else g(*bolas[0][:2]); tb = int(min(tope - 1, max(piso, math.floor(1 + li * 3)))); k = cap * (.16 + .22 * li); U = lambda a, b, e=1.: np.logical_or.reduce([((x - bx - a * rx) / (rx * e)) ** 2 + ((y - by - b * ry) / (ry * e)) ** 2 < 1 for bx, by, rx, ry in bolas]); q = U(0, 0) & (y < base); t = np.where(~U(k * .6, k * .9), min(tope, tb + 1), float(tb)); L.pon(q, mat, alt, tono=np.where(~U(-.14 * som, -.2 * som), max(piso, tb - 1), t)); return
    for bx, by, rx, ry in sorted(bolas, key=lambda b: b[1] + b[3] * .5):
        if bx + rx < x0 or bx - rx > x1 or by + ry < y0 or by - ry > y1: continue
        li = g(bx, by - ry * .3) if callable(g) else g; tb = int(min(tope - 1, max(piso, math.floor(1 + li * 3)))); u, v = (x - bx) / rx, (y - by) / ry; q = (u * u + v * v < 1) & (y < base); k = cap * (.16 + .22 * max(0, li)); t = np.full(x.shape, float(tb))
        t = np.where((u - k * .6) ** 2 + (v - k * .9) ** 2 > 1, min(tope, tb + 1), t)
        if som: s = som * .2; t = np.where((u + s * .7) ** 2 + (v + s) ** 2 > 1, max(piso, tb - 1), t)
        L.pon(q, mat, alt, tono=t)
        if NOCHE[0] and (filo is None or filo(bx, by, rx)):  # de noche la luna (el ojo de la gallina) les pone un filo a las nubes del lado que mira hacia ella
            dx, dy = OJO[0] - bx, OJO[1] - by; D = math.hypot(dx, dy) + 1e-6; s = .1 + .16 * max(0, 1 - D / 330)
            if D < 470: L.pon(q & ((u + s * dx / D) ** 2 + (v + s * dy / D) ** 2 > 1), 'lejos3', alt, tono=2 if D < 120 else 1 if D < 270 else 0, luz=True)
def bola(x, y, r, ry=None): return (x, y, r, ry or r)
def luzN(cx, cy, w, h, b=.5): return lambda x, y: b - .42 * (x - cx) / w - .62 * (y - cy) / h
TORRE = [bola(*b) for b in ((198, 50, 27, 25), (171, 60, 25, 23), (222, 66, 23, 21), (147, 76, 23, 21), (240, 84, 21, 19), (124, 98, 26, 23), (163, 92, 33, 29), (205, 98, 33, 28), (246, 108, 24, 21), (100, 118, 24, 20), (143, 128, 36, 29), (188, 132, 38, 31), (232, 134, 32, 26), (262, 140, 21, 17), (88, 144, 26, 21), (118, 154, 34, 25), (166, 162, 40, 26), (214, 164, 40, 24), (254, 162, 28, 19),
    (211, 31, 13, 12), (189, 33, 15, 14), (229, 48, 12, 11), (160, 44, 12, 11), (247, 68, 11, 10), (137, 62, 11, 10), (259, 92, 11, 10), (113, 82, 12, 11), (269, 122, 12, 10), (84, 106, 11, 10), (277, 150, 11, 9), (70, 134, 11, 9), (176, 74, 13, 11), (214, 82, 12, 10), (134, 112, 13, 11), (222, 118, 14, 12), (168, 116, 12, 10), (108, 138, 12, 10))]; TORRE2 = coliflor(74, 178, 130, 84, 8, 8, 2)
BANCOS = [(coliflor(c, 164, w, h, 20 + i, 7, 2), c, w, h) for i, (c, w, h) in enumerate(((20, 130, 44), (266, 110, 34), (438, 140, 50), (500, 90, 30), (700, 130, 40)))]
# la Gallina de Nube: cresta, cabeza, pico hacia el trono, barbilla, pecho y ala
CRESTA = [bola(566, 44, 12, 14), bola(580, 26, 15, 18), bola(601, 17, 17, 20), bola(623, 23, 15, 18), bola(640, 39, 11, 13)]
BARBA = [bola(561, 120, 8, 12), bola(571, 126, 9, 14)]
CARA = [bola(604, 84, 51, 47), bola(576, 92, 32, 28)]
CUERPO = [bola(628, 180, 96, 70), bola(552, 182, 44, 44), bola(700, 160, 66, 78), bola(650, 128, 34, 26)] + [bola(x, y, r) for x, y, r in ((528, 138, 13), (518, 152, 12), (512, 168, 14), (540, 144, 15), (665, 92, 15), (674, 74, 16), (690, 58, 18), (712, 50, 20), (684, 94, 20))]
ALA = [bola(664, 170, 44, 26), bola(636, 178, 24, 18), bola(696, 178, 34, 24), bola(616, 186, 14, 11), bola(626, 192, 12, 10), bola(644, 196, 14, 10)]
def pico_(x, y): u = np.clip((x - 516) / 46, 0, 1); a = np.abs(y - (103 - 9 * u)) < 2.4 + 16 * u ** .7; return a & (x > 516) & (x < 574), y - (105 - 5 * u)
FILAS = [(158, 120, 11, 'lejos1'), (168, 140, 16, 'lejos1'), (180, 150, 21, 'lejos2'), (196, 160, 27, 'lejos2'), (222, 180, 34, 'lejos2'), (256, 200, 42, 'lejos3'), (298, 214, 48, 'lejos3'), (346, 226, 52, 'lejos3'), (400, 236, 55, 'lejos3'), (460, 244, 58, 'lejos3'), (526, 250, 60, 'lejos3')]
MAR = [[coliflor(-40 + (i + .8 * azar(i, k, 3)) * w * .62, Y + h * .5 + h * .34 * (azar(i, k, 5) - .5), w * (.7 + .5 * azar(i, k, 7)), h * (.8 + .5 * azar(i, k, 9)), 40 + k * 9 + i, 3 if k < 2 else 5 if k < 4 else 8, 0 if k < 3 else 1, 3 if k < 2 else 4) for i in range(int(820 / (w * .62)) + 1)] for k, (Y, w, h, _) in enumerate(FILAS)]
def luzMar(x, y): return .56 - .3 * np.clip((x - 180) / 520, 0, 1) - .8 * np.clip(1.5 - np.hypot((x - 400) / 330, (y - 452) / 120), 0, 1) - .35 * np.clip((y - 400) / 120, 0, 1)
COPAS = [(258, 152, 26, 17, 'rosado'), (292, 156, 15, 9, 'lejos2'), (232, 157, 13, 8, 'lejos2'), (468, 155, 20, 13, 'lejos2'), (492, 158, 12, 8, 'lejos2')]
def lejania(L, x, y, noche):  # lo que asoma detrás: bancos de nubes, copas de otros árboles gigantes (la magenta es la del Bosque) y la torre de nubes
    q = (y > 136 + 7 * ruido(x, 0, 44, 3) + 4 * ruido(x, 0, 17, 4)) & (y < 170); L.pon(q, 'lejos1', -30, tono=np.where(y < 145 + 5 * ruido(x, 0, 23, 9), 4, 3))
    for b, c, w, h in BANCOS: nube(L, b, 'lejos1', -29, luzN(c, 164 - h * .5, w, h, .6), 166, 2)
    nube(L, TORRE2, 'lejos2', -28.5, luzN(74, 130, 130, 84, .55), 176, filo=lambda X, Y, r: 0); nube(L, TORRE, 'lejos2', -28, luzN(172, 100, 196, 150, .58), 176, filo=lambda X, Y, r: (X - 172) * .9 - (Y - 100) * .5 > 30 and r < 26)
    for X, Y, rx, ry, m in COPAS:
        k = [bola(X + rx * (.8 * math.cos(a)) * .7, Y - ry * .4 + ry * .5 * math.sin(a), rx * .44, ry * .52) for a in np.linspace(math.pi, 2 * math.pi, 6)] + [bola(X, Y - ry * .3, rx * .6, ry * .7)]; L.pon((np.abs(x - X) < rx * .1 + .6) & (y > Y) & (y < Y + 12), 'lejos2', -27, tono=1); nube(L, k, m, -27, luzN(X, Y - ry * .5, rx * 2, ry * 2, .4))
def gallina(L, x, y, noche):
    if x.max() < 500 or y.min() > 250: return
    nube(L, CUERPO, 'lejos3', -26, luzN(610, 150, 230, 170, .5)); nube(L, ALA, 'lejos3', -25, luzN(650, 176, 130, 60, .5))
    nube(L, CRESTA, 'rosado', -25, luzN(604, 28, 90, 60, .6)); p, v = pico_(x, y); L.pon(p, 'paja', -24, tono=np.where(np.abs(v) < .8, 1, np.where(v < -3.4 + (x - 548) * .1, 4, np.where(v < 0, 3, 2))))
    nube(L, BARBA, 'rosado', -24, .4); nube(L, CARA, 'lejos3', -23, .7, junta=1)
def nubesMar(L, x, y, noche):
    lz = luzMar(x, y); ya, yb = y.min(), y.max()
    for (Y, w, h, m), D in zip(FILAS, MAR):
        if yb < Y - h * 1.4 or ya > Y + h * 4: continue
        L.pon(y > Y + h * .5, m, -20, tono=np.where(lz < .1, 0, 1))
        for b in D: c = b[0]; nube(L, b, m, -20, lambda X, Y_: luzMar(X, Y_) - .5 * (Y_ - c[1]) / h - .16 * (X - c[0]) / w, piso=0 if luzMar(c[0], c[1]) < .12 else 1, tope=3 if Y < 175 else 4)
# ---------- ramas: un solo mapa grande de alturas; donde se cruzan manda la más alta, así se trenzan solas ----------
class Mapa:
    def __init__(s): f = (H * Z, W * Z); s.a = np.full(f, -99., np.float32); s.m = np.zeros(f, np.int8); s.t = np.full(f, -1, np.int8); s.d = np.zeros(f, np.float32)
    def vara(s, pts, w0, w1, mat, alt, dt=0., plano=.55, onda_=0., fase=0., punta=0., tono=-1, veta=0, An=None, Al=None, Dt=None):  # una rama por sus puntos: gruesa w0 al partir y w1 al terminar; onda_: sube y baja al trenzarse; punta: últimos tramos que se afinan; An, Al, Dt: ancho, altura y luz en cada punto
        P = np.array(pts, float); g = np.hypot(*(P[1:] - P[:-1]).T); T = np.concatenate([[0], np.cumsum(g)]); T1 = T[-1]; W0 = (max(w0, w1) if An is None else max(An)) / 2 + 1
        x0, y0 = np.floor((P.min(0) - W0) * Z).astype(int); x1, y1 = np.ceil((P.max(0) + W0) * Z).astype(int); x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W * Z, x1), min(H * Z, y1)
        if x1 <= x0 or y1 <= y0: return
        for n_, ((ax, ay), (bx, by), l, t0) in enumerate(zip(P[:-1], P[1:], g, T[:-1])):
            r = W0; i0, i1 = max(x0, int((min(ax, bx) - r) * Z)), min(x1, int((max(ax, bx) + r) * Z) + 1); j0, j1 = max(y0, int((min(ay, by) - r) * Z)), min(y1, int((max(ay, by) + r) * Z) + 1)
            if i1 <= i0 or j1 <= j0: continue
            X, Y = np.meshgrid((np.arange(i0, i1) + .5) / Z, (np.arange(j0, j1) + .5) / Z); u = np.clip(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / (l * l + 1e-9), 0, 1); dx, dy = X - ax - u * (bx - ax), Y - ay - u * (by - ay); d = np.hypot(dx, dy); q = (t0 + u * l) / T1; e = np.clip((1 - q) * T1 / punta, 0, 1) ** .7 if punta else 1.; ra = (w0 + (w1 - w0) * q) / 2 * e if An is None else (An[n_] + (An[n_ + 1] - An[n_]) * u) / 2 * e; al = alt if Al is None else alt + Al[n_] + (Al[n_ + 1] - Al[n_]) * u
            k = ra * ra - d * d; m = k > 0; z = np.where(m, al + onda_ * np.sin(fase + q * T1 / 13) + np.sqrt(np.clip(k, 0, None)) * plano, -99); c = (slice(j0, j1), slice(i0, i1)); m &= z > s.a[c]; s.a[c][m] = z[m]; s.m[c][m] = I[mat]; s.t[c][m] = tono
            v = dt if Dt is None else dt + Dt[n_] + (Dt[n_ + 1] - Dt[n_]) * u
            if veta: la = np.where((dx * (by - ay) - dy * (bx - ax)) > 0, d, -d) / np.maximum(ra, .1); v = v - .16 * ((np.abs(la - .34 - .1 * np.sin(q * T1 / 9 + fase)) * ra < .5) | (np.abs(la + .28 - .12 * np.sin(q * T1 / 12 + fase * 2)) * ra < .45)) * (np.sin(q * T1 / 7 + fase * 3) > -.35)
            s.d[c][m] = np.broadcast_to(v, m.shape)[m]
    def corta(s, f):  # abre un hueco: borra donde f(x, y) es cierto
        Y, X = np.mgrid[0:H * Z, 0:W * Z]; q = f((X + .5) / Z, (Y + .5) / Z); s.a[q] = -99
    def pinta(s, L, y0=-1e9):
        i, j = int(round((L.x[0, 0] * Z) - .5)), int(round(L.y[0, 0] * Z - .5)); c = (slice(j, j + L.x.shape[0]), slice(i, i + L.x.shape[1])); q = s.a[c] > -90; L.m[q] = s.m[c][q]; L.a[q] = s.a[c][q]; L.t[q] = s.t[c][q]; L.d[q] = s.d[c][q]; L.v[q] = True; L.e[q] = False
def anillo(th, s):  # un punto del trenzado: th da la vuelta (0 = derecha, 90 = abajo); s va del piso (0) al canto (.42 a .66) y a la pared de afuera (1)
    a = math.radians(th); c, n = math.cos(a), math.sin(a); p = lambda e: (e[0] + e[2] * c, e[1] + e[3] * n)
    for (k0, e0), (k1, e1) in (((0, E0), (.42, E1)), ((.42, E1), (.66, E2)), ((.66, E2), (1, E3))):
        if s <= k1 or k1 == 1: u = (s - k0) / (k1 - k0); (ax, ay), (bx, by) = p(e0), p(e1); return ax + (bx - ax) * u, ay + (by - ay) * u
def luzAnillo(th, s): a = math.radians(th); return (-.20 * (1 - s / .42) - .03 - .10 * math.cos(a - math.pi) * (s < .42) if s < .42 else .05 - .06 * math.sin(a) if s < .66 else -.05 - .42 * (s - .66) / .34) + .03 * math.cos(a - math.radians(225))
def nidal(M):  # el trenzado del nido
    def tira(i, k, th, s, largo, w, mat, alt, dt, pend, on=1.6, **o):
        n = 9; r = lambda j: azar(i, j, k); arco = (r(1) - .5) * .16; pts = [anillo(th + largo * (u - .5), s + pend * (u - .5) + arco * (4 * (u - .5) ** 2 - .4)) for u in np.linspace(0, 1, n)]; M.vara(pts, w, w * (.62 + .2 * r(2)), mat, alt, dt + luzAnillo(th, s), onda_=on, fase=r(3) * 6, **o)
    def donde(i, k, fr):  # vuelta y altura al azar dentro de lo que se ve
        th = 360 * ((i + .8 * azar(i, 1, k)) * .61803 % 1); n = math.sin(math.radians(th)); a, b = (.02, .66) if n < -.25 else (.40, .97) if n > .25 else (.2, .82); return th, a + (b - a) * azar(i, 2, k) ** fr
    for i in range(420): th, s = donde(i, 1, 1); tira(i, 1, th, s, 14 + 12 * azar(i, 5), 6.5 + 3.5 * azar(i, 6), 'nogal', 0 + 2.5 * azar(i, 7), -.10, (azar(i, 8) - .5) * .5, veta=1)
    for i in range(360): th, s = donde(i, 2, 1); tira(i, 2, th, s, 13 + 13 * azar(i, 15), 4.6 + 2.8 * azar(i, 16), 'madera', 3.4 + 3 * azar(i, 17), -.02 + .1 * (azar(i, 18) - .5), (1 if i % 2 else -1) * (.1 + .34 * azar(i, 19)))
    for i in range(130): th, s = donde(i, 3, 1); s = .42 + .26 * azar(i, 24); tira(i, 3, th, s, 12 + 12 * azar(i, 25), 3 + 1.6 * azar(i, 26), 'madera', 7 + 2.4 * azar(i, 27), .10, (azar(i, 28) - .5) * .4)
    for i in range(96):  # palos que se escapan del trenzado, con punta
        th = 360 * ((i + .7 * azar(i, 31)) * .61803 % 1); a = math.radians(th); s = .56 + .12 * azar(i, 32); x, y = anillo(th, s); lado = (1 if azar(i, 33) > .5 else -1) * (.5 + .7 * azar(i, 34)); dx, dy = math.cos(a) - math.sin(a) * lado, (math.sin(a) + math.cos(a) * lado) * .62 - .16; g = math.hypot(dx, dy); l = 13 + 17 * azar(i, 35)
        if abs(th - 188) < 17: continue
        M.vara([(x - dx / g * 8, y - dy / g * 8), (x + dx / g * l * .5 + azar(i, 36) * 2 - 1, y + dy / g * l * .5 - 1), (x + dx / g * l, y + dy / g * l)], 4.4, 2.2, 'nogal' if i % 3 == 0 else 'madera', 6 + 2 * azar(i, 37), -.02, punta=9)
    for i in range(44):  # mechones de paja dorada, solo en el canto y por dentro
        th = 360 * ((i + .6 * azar(i, 41)) * .61803 % 1); s = .30 + .28 * azar(i, 42); f = 1 if azar(i, 43) > .5 else -1
        if abs(th - 188) < 19: continue
        for j in range(4 + int(4 * azar(i, 44))):
            l = 7 + 7 * azar(i, j, 45); q = s + (azar(i, j, 46) - .5) * .12; p = (azar(i, j, 47) - .3) * .34; pts = [anillo(th + f * l * u + (azar(i, j, 48) - .5) * 5, q - p * u ** 1.6) for u in np.linspace(0, 1, 6)]; M.vara(pts, 1.9, 1.3, 'paja', 9.5 + 2 * azar(i, j, 49), .02 + luzAnillo(th, s) * .7, punta=4)
SENDA = suave([(30, 270), (62, 273), (96, 281), (134, 296)])
def torcida(M, C_, R_, mat, alt, n=5, giro=2.2, fase=0., seed=1, dt=0., gordo=.8, hondo=.42, veta=1):  # tronco de varias hebras que se enroscan: C_ por dónde pasa, R_ cuánto mide de medio ancho en cada punto
    P = np.array(suave(C_, 10)); R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(R_)), R_); T = np.gradient(P, axis=0); T /= np.hypot(*T.T)[:, None] + 1e-9; N = np.stack([-T[:, 1], T[:, 0]], 1); g = np.concatenate([[0], np.cumsum(np.hypot(*(P[1:] - P[:-1]).T))]) / 60
    for k in range(n):
        f = fase + 2 * math.pi * k / n + giro * g + .35 * np.sin(g * 1.7 + k * 2 + seed); Q = P + N * (np.cos(f) * R * (1 - gordo * .42) + R * (.10 * np.sin(g * 4.4 + k * 2.4 + seed) + .05 * np.sin(g * 9.7 + k * 1.3)))[:, None]; h = np.sin(f); v = h > -.6; i = 0
        while i < len(Q) - 1:  # solo los tramos que quedan hacia acá
            if not v[i]: i += 1; continue
            j = i
            while j < len(Q) - 1 and v[j + 1]: j += 1
            if j > i: c = slice(i, j + 1); M.vara(Q[c], 1, 1, mat, alt, dt, .62, An=2 * R[c] * gordo * .62, Al=hondo * R[c] * h[c], Dt=.05 * (h[c] - .4), veta=veta, fase=k * 1.7 + seed)
            i = j + 1
def mano(M):  # el árbol es una mano que sostiene el nido: el pulgar a la izquierda (con el hueco para bajar al Bosque) y un dedo flaco a la derecha
    torcida(M, [(150, 590), (92, 500), (52, 410), (34, 330), (30, 262), (26, 190), (30, 128), (52, 74), (92, 40), (136, 26), (176, 2)], [74, 64, 54, 50, 48, 38, 29, 20, 13, 8, 4], 'corteza', -26, 7, .75, .9, 1, gordo=.7)
    torcida(M, [(28, 170), (62, 138), (104, 126), (136, 104), (150, 78)], [15, 11, 8, 5, 2.4], 'corteza', -16, 4, 2.6, 1., 2); torcida(M, [(104, 126), (132, 128), (158, 120)], [6, 4, 2], 'corteza', -14, 3, 2, 0., 3); torcida(M, [(34, 116), (12, 74), (-14, 44)], [16, 11, 8], 'corteza', -20, 4, 2, 2., 4); torcida(M, [(92, 40), (104, 62), (124, 72)], [7, 4, 2], 'corteza', -14, 3, 2, 1., 5)
    torcida(M, [(600, 600), (656, 510), (688, 420), (702, 336), (704, 262), (712, 200), (704, 152), (714, 112), (734, 84)], [50, 40, 30, 23, 18, 14, 10, 7, 4], 'corteza', -26, 6, 1.1, 2.1, 6, gordo=.74)
    torcida(M, [(704, 262), (686, 226), (690, 196), (674, 172)], [11, 7, 5, 2.4], 'corteza', -18, 4, 2.4, .5, 7); torcida(M, [(706, 156), (688, 134), (690, 112)], [6, 4, 2], 'corteza', -18, 3, 2.4, 1.5, 8)
    torcida(M, [(60, 470), (170, 510), (320, 528), (480, 526), (604, 506), (692, 448)], [30, 22, 20, 20, 22, 26], 'corteza', -34, 5, 1.6, 0., 9, -.12)
def base_(M):  # lo oscuro que se ve entre las ramas
    Y, X = np.mgrid[0:H * Z, 0:W * Z]; X, Y = (X + .5) / Z, (Y + .5) / Z; q = (elip(X, Y, E0) > .985) & ((elip(X, Y, E2) < .985) | ((elip(X, Y, E3) < .97) & (Y > E3[1]))); s_ = q & (M.a < -2); M.a[s_] = -2; M.m[s_] = I['nogal']; M.t[s_] = 0; M.d[s_] = 0
    for P, W_ in (([(600, 600), (656, 510), (688, 420), (702, 336), (704, 262), (712, 200), (704, 152), (714, 112)], [44, 35, 26, 19, 14, 10, 6, 3]), ([(150, 590), (92, 500), (52, 410), (34, 330), (30, 262), (26, 190), (30, 128), (52, 74), (92, 40)], [66, 56, 46, 42, 40, 32, 24, 15, 8])):
        for (ax, ay), (bx, by), w0, w1 in zip(P, P[1:], W_, W_[1:]): u = np.clip(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); s_ = (np.hypot(X - ax - u * (bx - ax), Y - ay - u * (by - ay)) < (w0 + (w1 - w0) * u) / 2) & (M.a < -60); M.a[s_] = -60; M.m[s_] = I['corteza']; M.t[s_] = 0; M.d[s_] = 0
def senda(M):  # del hueco al piso se pasa por palos atravesados
    d = lambda x, y: lejos(x, y, SENDA, 1.1)[0]; j, i = slice(230 * Z, 336 * Z), slice(56 * Z, 150 * Z); Y, X = np.mgrid[j, i]; X, Y = (X + .5) / Z, (Y + .5) / Z; q = d(X, Y) < 17 + 2 * np.sin(X * .4); M.a[j, i][q & (X > 62)] = -99
    P = np.array(SENDA); g = np.concatenate([[0], np.cumsum(np.hypot(*(P[1:] - P[:-1]).T))])
    for k in range(11):
        s = 34 + k * 8.2; x, y = np.interp(s, g, P[:, 0]), np.interp(s, g, P[:, 1]); r = 16 + 3 * azar(k, 3); b = .16 * (azar(k, 4) - .5) - .1; p0, p1 = (x - r * b, y - r * .9), (x + r * b, y + r * .9)
        M.vara([p0, p1], 8.4, 7.6, 'madera', .5 + azar(k, 5), .07 - .1 * (k % 3 == 1), plano=.42, veta=1, fase=k)
def polar(x, y): dx, dy = x - ARENA[0], (y - ARENA[1]) / .5; return np.hypot(dx, dy), np.arctan2(dy, dx)
def luzPiso(x, y): return 1.16 - np.hypot((x - 356) / 178, (y - 320) / 78)
def sombraPiso(x, y): e = elip(x, y, E0); return np.clip((e - .74) / .26, 0, 1) * np.where(y < E0[1], 1.15, .5) + np.clip(1.2 - np.hypot((x - 126) / 74, (y - 300) / 90), 0, 1) * .5
def piso(L, x, y):  # estera trenzada: vueltas de paja aplastada; cada tramo de la trenza tiene un solo tono, así la luz avanza por tramos
    q = elip(x, y, E0) < 1.03; ro, an = polar(x, y); k = np.floor(ro / 23); w = ro / 23 - k; n = np.maximum(1, np.round((k + .5) * 23 * 2 * math.pi / 27)); c = (an / (2 * math.pi) + azar(k, 3)) * n + np.where(k % 2 > 0, 1, -1) * (np.abs(w - .5) - .25) * .7; j = np.floor(c); f = c - j; aa = ((j + .5 - .0) / n - azar(k, 3)) * 2 * math.pi; rr = (k + .5) * 23; cx, cy = ARENA[0] + rr * np.cos(aa), ARENA[1] + rr * np.sin(aa) * .5; r = azar(np.mod(j, n), k, 7) - .5
    so, lu = sombraPiso(cx, cy) + r * .34, luzPiso(cx, cy) + r * .3; t = np.where(so > .92, 0, np.where(so > .46, 1, np.where(lu > .40, 3, 2))); L.pon(q, 'losaR', 0, tono=t); gr = np.sqrt((x - ARENA[0]) ** 2 + ((y - ARENA[1]) * 4) ** 2) / np.maximum(ro, 1)
    s = q & (np.minimum(w, 1 - w) * 23 < .56 * gr) & (ro > 14); L.pon(s, 'losaR', 0, tono=np.clip(t - 1, 0, 4)); g = q & (np.minimum(f, 1 - f) * 27 < .5) & (ro > 23) & (azar(np.mod(np.floor(c + .5), n), k, 11) > .45); L.pon(g, 'losaR', 0, tono=np.clip(t - 1, 0, 4))
    X, Y = (x - ARENA[0]) / 2., (y - ARENA[1]) / 1.02; p = np.zeros(x.shape, bool)
    for fx, fy, g in ((0, -46, .86), (-25, -31, .8), (25, -31, .8), (0, 24, .62)):  # la huella del Pollo: tres dedos y un talón, de cáscaras incrustadas en la estera
        ax, ay = 0, 5; l2 = (fx - ax) ** 2 + (fy - ay) ** 2; u = np.clip(((X - ax) * (fx - ax) + (Y - ay) * (fy - ay)) / l2, 0, 1); d = np.hypot(X - ax - u * (fx - ax), Y - ay - u * (fy - ay)); w = (4.6 - 1.2 * np.sin(u * math.pi) ** 2 * (u < .5) + 1.5 * np.exp(-((u - .62) / .16) ** 2)) * g * np.clip((1.04 - u) / .3, 0, 1) ** .62; p |= d < w
    e, cid, _, _, _ = bordes(x, y, 8, 5, 1.5); L.pon(p, 'losaR', 0, tono=np.where(e < .7, 3, 4)); L.pon(p & (e >= .7) & (cid > .84), 'crema', 0, tono=1); L.pon(p & ~dentro(p, 1.1), 'losaR', 0, tono=1)
MAPA = None
FLOR = [('.a.\naba\n.a.', 4, 2), ('.aa.\nabba\n.aa.', 4, 3), ('a.a\n.b.\na.a', 4, 2), ('.a\naa', 4, 4), ('.a.\nabc\n.c.', 4, 1)]
RAMOS = [(172, 4, 15, 9), (150, 80, 10, 5), (160, 121, 9, 4), (124, 72, 9, 4), (96, 40, 15, 7), (118, 24, 10, 4), (2, 50, 14, 7), (58, 66, 10, 4), (134, 104, 8, 3), (732, 86, 16, 8), (690, 110, 10, 4), (674, 170, 10, 4), (712, 130, 9, 3), (692, 200, 8, 3)]
def ramaje(L, x, y):  # flores de ciruelo en las puntas y hojas oscuras en las esquinas
    xa, xb, ya, yb = x.min(), x.max(), y.min(), y.max()
    for i, (X, Y, r, _) in enumerate(RAMOS):
        if X + r * 1.6 < xa or X - r * 1.6 > xb or Y + r * 1.3 < ya or Y - r * 1.3 > yb: continue
        hojas(L, [(X + r * (azar(i, j, 1) - .5) * 1.7, Y + r * (azar(i, j, 2) - .5) * 1.1, r * (.36 + .22 * azar(i, j, 3)), azar(i, j, 4) * 3) for j in range(6)], 'rosado', 200 + i, 3.2, 40, -.02, prob=.86, corte=(.02, .26, .56, .84))
    osc = (.30, .62, .86, 1.3); osc2 = (.4, .8, 1.3, 2)
    if ya < 60: hojas(L, [(-8, 6, 27), (16, -4, 22, 2), (38, -9, 20, 1), (58, -13, 18), (74, -15, 14, 1), (-12, 30, 17, 3)], 'hojaO', 81, 4.2, 60, -.04, corte=osc)
    if yb > 455: hojas(L, [(-8, 508, 34), (20, 520, 27, 3), (46, 527, 23, 1), (68, 530, 18, 2), (-10, 480, 18, 2)], 'hojaO', 82, 4.2, 60, -.12, corte=osc2); hojas(L, [(729, 508, 32), (702, 520, 26, 3), (678, 527, 22, 1), (656, 531, 17), (731, 482, 17, 2)], 'hojaO', 83, 4.2, 60, -.12, corte=osc2)
def suelo(L, x, y, noche):
    NOCHE[0] = bool(noche)
    if y.min() < 200: lejania(L, x, y, noche); gallina(L, x, y, noche)
    if y.max() > 140: nubesMar(L, x, y, noche)
    piso(L, x, y); d = lejos(x, y, SENDA, 1.1)[0]; L.pon((d < 25) & (x > 48) & (x < 134) & (elip(x, y, E0) > 1), 'nogal', 0, tono=0); L.pon((d < 16) & (x < 140) & (elip(x, y, E0) > 1), 'losaR', 0, tono=np.where(d > 12, 0, 1)); MAPA.pinta(L); ramaje(L, x, y)
def manchas():
    global MAPA; M = MAPA = Mapa(); nidal(M); base_(M); mano(M); senda(M); o = []
    for i, (X, Y, r, n) in enumerate(RAMOS):
        for j in range(n): a = 2 * math.pi * azar(i, j, 3); q = r * azar(i, j, 5) ** .6; g, u, v = FLOR[int(azar(i, j, 7) * 5)]; o.append((g, int(X + q * math.cos(a) * 1.1), int(Y + q * math.sin(a) * .8), {'a': ('rosado', u), 'b': ('rosado', v), 'c': ('rosado', 2)}))
    return o
# ---------- el trono: media cáscara gigante, con el borde roto como corona ----------
TW, TY, TU, TD = 66, -48, 78, 52  # medio ancho, altura del ecuador, radio hacia arriba y hacia abajo
def cascaron(x, y): return np.hypot(x / TW, (y - TY) / np.where(y < TY, TU, TD))
def dientes(x, amp, paso, seed):  # borde quebrado: puntas desiguales
    u = x / paso + azar(seed) * 3; i = np.floor(u); f = u - i; a, b, c = azar(i, seed), azar(i + 1, seed), .25 + .5 * azar(i, seed + 5); return amp * np.where(f < c, (a * .5) + (1 - a * .5) * f / c, 1 - (1 - b * .5) * (f - c) / (1 - c))
def bordeA(x): s = np.clip(np.abs(x) / 62, 0, 1); return -104 + 46 * s ** 2.6 - dientes(x, 17, 21, 3) * (1 - .55 * s)
def bordeF(x): s = np.clip(np.abs(x) / 62, 0, 1); return -38 - 20 * s ** 2.4 - dientes(x, 7, 13, 8) * (1 - .4 * s)
def pinta_(x): return 9 * (1 - (x / TW) ** 2)  # las franjas pintadas siguen la panza del huevo
def trono_atras(noche=False):
    L = Lienzo(176, 160, 88, 146); x, y = L.x, L.y; e = cascaron(x, y); q = (e < 1) & (y > bordeA(x)) & (y < bordeF(x) + 6)
    luz1, luz2 = L.r(20, -92, 44, 30), L.r(8, -84, 60, 44); L.pon(q, 'crema', 4 - 22 * (1 - np.clip(e, 0, 1) ** 2), tono=np.where(luz1 < 1, 3, np.where(luz2 < 1, 2, 1))); L.pon(q & (y > -72 + 10 * np.abs(x / 60) - .16 * x), 'crema', -18, tono=1); L.pon(q & (y > -62 + 8 * np.abs(x / 60) - .1 * x), 'crema', -18, tono=0)
    L.pon(q & (e > .95), 'crema', 6, tono=np.where(x > 0, 4, 3)); g = 3.6 - 1.4 * np.abs(x / 62); L.pon(q & (y < bordeA(x) + g) & (e < .97), 'crema', 7, tono=np.where(y < bordeA(x) + g * .55, 4, 2))
    for P in ([(-24, -112), (-20, -98), (-26, -88), (-20, -77), (-25, -70)], [(-26, -88), (-33, -82)], [(30, -104), (25, -94), (31, -84)]): L.pon(L.linea(P, .95) & q, 'crema', 5, tono=1); L.pon(L.linea([(a + 1, b) for a, b in P], .8) & q, 'crema', 5, tono=4)
    for X, Y in ((-40, -84), (4, -100), (42, -78), (-6, -80)): L.pon(q & (L.r(X, Y, 1.7, 1.4) < 1), 'crema', 5, tono=np.where(X < 0, 0, 2))
    L.pon(L.r(0, -44, 52, 13) < 1, 'nogal', 8, tono=0)  # el colchón de plumón
    for i, (X, Y, r) in enumerate(((-44, -48, 9), (42, -50, 10), (-32, -51, 12), (24, -53, 13), (-14, -53, 14), (6, -53, 14), (-24, -45, 11), (16, -45, 12), (34, -45, 10), (-4, -44, 12))): L.pon(L.r(X, Y, r, r * .74) < 1, 'lila', 10 + i * .1, tono=np.where(L.r(X + r * .16, Y + r * .22, r, r * .74) > 1, 4, np.where(L.r(X - r * .14, Y - r * .2, r, r * .74) > 1, 2, 3)))
    return L
def trono_frente(noche=False):
    L = Lienzo(176, 160, 88, 146); x, y = L.x, L.y; e = cascaron(x, y); b = bordeF(x); q = (e < 1) & (y > b); z = np.sqrt(np.clip(1 - e * e, 0, 1)) * 30; L.pon(q, 'crema', 14 + z * .8, tono=np.where(L.r(-22, -52, 40, 34) < 1, 4, np.where(L.r(-8, -46, 62, 44) < 1, 3, np.where(L.r(-3, -44, 66, 50) < 1, 2, 1)))); u = np.arcsin(np.clip(x / (TW * np.sqrt(np.clip(1 - ((y - TY) / TD) ** 2, .05, 1))), -1, 1)) / 1.57
    v = y - (-24 + pinta_(x)); s = q & (e < .985); zig = np.abs(((u * 7.2 + .5) % 2) - 1); lado = np.where(x * .8 + (y + 30) * .5 > 26, 1, 0); L.pon(s & (np.abs(v - (zig * 9 - 4.5)) < 2.3), 'morado', None, tono=2 - lado); L.a[s] = (14 + z)[s]
    for d in (-11.5, 11.5): L.pon(s & (np.abs(v - d) < 1.05) & (y > b + 3), 'morado', None, tono=3 - lado); L.a[s] = (14 + z)[s]
    p = u * 7.2 / 2 + .25; f = p - np.floor(p) - .5; L.pon(s & (np.hypot(f * 15 * np.sqrt(np.clip(1 - u * u, .1, 1)), v + 2.6) < 1.7), 'coral', None, tono=2 - lado); L.a[s] = (14 + z)[s]; p = u * 7.2 / 2 + .75; f = p - np.floor(p) - .5; L.pon(s & (np.hypot(f * 15 * np.sqrt(np.clip(1 - u * u, .1, 1)), v - 3) < 1.7), 'morado', None, tono=3 - lado); L.a[s] = (14 + z)[s]
    for pts in ([(-33, -52), (-29, -42), (-34, -33), (-27, -22), (-31, -12)], [(-29, -42), (-22, -37)], [(24, -44), (28, -35), (24, -27)]): L.pon(L.linea(pts, 1.) & q, 'crema', None, tono=1); L.a[q] = (14 + z)[q]
    L.pon(q & (y < b + 3) , 'crema', 46, tono=np.where(y < b + 1.6, 4, 3)); L.pon(q & (y >= b + 3) & (y < b + 4), tono=2)
    for i in range(46):  # la base se hunde en paja y ramas
        X = -70 + i * 3.15 + 3 * azar(i, 3); r = 9 + 9 * azar(i, 5); g = -.9 + 1.8 * azar(i, 7); Y = 3 - 8 * (abs(X) / 70) ** 3; o = i % 5 == 0; L.pon(L.linea([(X, Y + 2), (X + g * r, Y - r * (.35 + .5 * azar(i, 9)))], 2.6 if o else 1.4), 'madera' if i % 3 else 'paja', 50 + i % 4, tono=(2 if i % 2 else 1) if i % 3 else (3 if i % 2 else 2))
    return L
def pollo_duerme(f=0, parte='cuerpo'):  # el Pollo dormido: el cuerpo va detrás del borde y la cabeza apoyada encima, con una pata afuera
    L = Lienzo(150, 96, 74, 86); x, y = L.x, L.y; s = math.sin(2 * math.pi * f / 6); K = 'sol'
    def bulto(X, Y, rx, ry, mat, alt, t=2):  # volumen de goma: brillo, luz, cuerpo y sombra en franjas parejas
        r = L.r(X, Y, rx, ry); q = r < 1; L.pon(q, mat, alt + np.sqrt(np.clip(1 - r * r, 0, 1)) * 6, tono=np.where(L.r(X - rx * .30, Y - ry * .36, rx * .74, ry * .66) < 1, t + 1, np.where(L.r(X - rx * .1, Y - ry * .14, rx * .96, ry * .92) < 1, t, t - 1))); L.pon(q & (L.r(X - rx * .42, Y - ry * .52, rx * .26, ry * .2) < 1), mat, alt + 6, tono=min(4, t + 2)); return q
    if parte == 'cuerpo':
        bulto(10, -58 - s * .8, 39, 24 + s, K, 4); an = np.arctan2((y + 56) / 25, (x - 26) / 13); R_ = np.hypot((x - 26) / 13, (y + 56) / 25); q = (np.abs(R_ - 1) < .24) & (np.abs(an) < 1.36 + .08 * np.sin(an * 9))  # el flotador, de costado
        L.pon(q, 'blanco', 11, tono=np.where(R_ > 1.1, 1, 2)); L.pon(q & (np.floor((an + 3.3) / .62) % 2 > 0), 'coral', 11, tono=np.where(R_ > 1.1, 1, 2)); L.pon(q & (np.hypot((x - 24.6) / 13, (y + 57.6) / 25) < .86), 'blanco', 11, tono=3); L.pon(L.linea([(46, -50), (56, -56), (61, -62)], 5.2), 'cobre', 8, tono=1)
        for X, Y in ((69, -66), (66, -71), (59, -71)): L.pon(L.linea([(60, -61), (X, Y)], 4.4), 'cobre', 10, tono=2); L.pon(L.linea([(60, -62), (X - .8, Y - .8)], 1.6), 'cobre', 11, tono=3)
        bulto(-16, -52, 15, 13, K, 9); return L
    hy = -58 + s * .9
    for X, Y, r in ((-20, hy - 16, 6), (-28, hy - 20, 7.6), (-38, hy - 19, 6.8), (-46, hy - 13, 5)): bulto(X, Y, r, r * 1.05, 'coral', 10)  # la cresta caída
    bulto(-34, hy, 20, 18, K, 12)
    for X in (-44, -27): L.pon((np.abs(L.r(X, hy - 1, 5, 4) - 1) < .2) & (y > hy), 'cobre', 20, tono=0); L.pon((np.abs(x - X + 4.4) < .7) & (np.abs(y - hy - 3.4) < 1.1), 'cobre', 20, tono=0)
    L.pon(L.poli((-39.5, hy + 3), (-30.5, hy + 3), (-32, hy + 10), (-38, hy + 10)), 'cobre', 22, tono=np.where(x < -35, 3, 2)); L.pon(L.caja(-39, hy + 6.4, -31, hy + 7.4), 'cobre', 22, tono=0); bulto(-35, hy + 12.4, 3.2, 3.8, 'coral', 20)
    r = 1.6 + 1.05 * (f if f < 5 else 0); X, Y = -47 - r * .5, hy + 5 + r * .2; q = L.r(X, Y, r, r) < 1; L.pon(q, 'vidrio', 26, tono=np.where(L.r(X, Y, r - 1, r - 1) < 1, 3, 2)); L.pon(q & (L.r(X - r * .35, Y - r * .4, r * .32, r * .32) < 1), 'vidrio', 26, tono=4); return L
def huevo_oro(noche=True):
    L = Lienzo(34, 40, 17, 34); x, y = L.x, L.y; r = np.hypot(x / 10.5, (y + 13) / np.where(y < -13, 14.5, 12)); q = r < 1; k = {'luz': noche}; L.pon(q, 'oro', 6 + np.sqrt(np.clip(1 - r * r, 0, 1)) * 8, tono=np.where(L.r(-3, -17, 7, 8) < 1, 4, np.where(L.r(-1.4, -14.6, 9.6, 12) < 1, 3, 2)), **k); L.pon(q & (np.abs(y + 11 - 2 * np.abs(((x / 3.6) % 2) - 1) + (1 - (x / 10) ** 2) * -2) < .9), 'oro', 14, tono=1, **k); L.pon(q & (L.r(-4.2, -20, 1.6, 2.4) < 1), 'blanco', 15, tono=4, **k); return L
def ala_abraza(f=0): L = Lienzo(60, 50, 30, 40); x, y = L.x, L.y; s = math.sin(2 * math.pi * f / 6); q = L.r(0, -14 - s * .6, 15, 8) < 1; L.pon(q, 'sol', 10, tono=np.where(L.r(-3, -17 - s * .6, 12, 6) < 1, 3, 2)); [L.pon(L.r(X, Y - s * .6, 4.6, 4) < 1, 'sol', 12, tono=np.where(L.r(X + .8, Y - s * .6 + 1, 4.6, 4) > 1, 4, 3)) for X, Y in ((-14, -13), (-13, -8), (-8, -6))]; return L
PESTANAS = ((-10, 2.4, -13, 5.4), (-4.4, 5.2, -6, 9), (2.6, 5.6, 2.6, 9.6), (8.4, 3.6, 10.6, 7))
def ojo_luna(f=0):  # de noche la luna queda justo en el ojo de la gallina: el cráter grande es el iris. f: 0 mira la arena, 1 medio cerrado, 2 cerrado, 3 mira a quien llega
    L = Lienzo(64, 60, 32, 30); x, y = L.x, L.y; R = 15; L.suave = True; arco = np.sqrt(np.clip(1 - (x / (R + 5)) ** 2, 0, 1))
    if f == 2: L.pon((np.abs(L.r(0, -4, 13, 10) - 1) < .1) & (y > -2), 'lejos3', 2, tono=0); [L.pon(L.linea([(a, b), (c, d)], 1.2), 'lejos3', 2, tono=0) for a, b, c, d in PESTANAS]; return L
    for e, t in ((R + 4.6, 1), (R + 2, 2)): L.pon(L.r(0, 0, e) < 1, 'lejos3', 0, tono=t, luz=True)
    q = L.r(0, 0, R) < 1; ton = np.where(L.r(-2.6, -3, 11.4) < 1, 4, np.where(L.r(-1, -1.2, 14) < 1, 3, 2)); L.pon(q, 'crema', 2, tono=ton, luz=True)
    for X, Y, a, b in ((8, -2, 2.6, 2.4), (9, 5.4, 1.9, 1.6), (3.4, 10.4, 2.8, 1.8), (-10, 7, 1.6, 1.4), (11.4, 1.6, 1.2, 1.1)): L.pon(q & (L.r(X, Y, a, b) < 1), 'crema', 2, tono=np.maximum(1, ton - 1), luz=True)
    X, Y = ((-4.4, 2.8), (-4.4, 4), 0, (.4, 4.4))[f]; L.pon(q & (L.r(X, Y, 6.2, 6.6) < 1), 'lejos3', 2, tono=np.where(L.r(X - .8, Y - 1, 5, 5.2) < 1, 1, 0), luz=True); L.pon(L.r(X, Y + .3, 3.7, 4.1) < 1, 'morado', 2, tono=0, luz=True); L.pon(L.r(X - 1.8, Y - 2.2, 1.4, 1.4) < 1, 'crema', 2, tono=4, luz=True)
    b = (-9.6, 1.2, 0, -11)[f] + 4.4 * arco; p = (L.r(0, 0, R + 6) < 1) & (y < b); L.pon(p, 'lejos3', 4, tono=3, luz=False); L.pon((L.r(0, 0, R + 1.4) < 1) & (np.abs(y - b + .9) < .95), 'lejos3', 4.5, tono=0, luz=False)  # el párpado y su pliegue
    e = (0, 9, 0, -1)[f]; [L.pon(L.linea([(a, c + e), (u, v + e)], 1.3), 'lejos3', 5, tono=0, luz=False) for a, c, u, v in ((8.4, -7.8, 13, -13), (11.8, -7.2, 18, -10.4), (14.2, -5.6, 21, -6))]; return L
def parpado():  # de día es una nube con sueño
    L = Lienzo(52, 40, 26, 20); x, y = L.x, L.y; a = np.abs(L.r(0, -4, 13, 10) - 1) < .1; L.pon(a & (y > -2), 'lejos3', 2, tono=0)
    for X, Y, X2, Y2 in ((-10, 2.4, -13, 5.4), (-4.4, 5.2, -6, 9), (2.6, 5.6, 2.6, 9.6), (8.4, 3.6, 10.6, 7)): L.pon(L.linea([(X, Y), (X2, Y2)], 1.2), 'lejos3', 2, tono=0)
    L.suave = True; return L
# ---------- huevos: crema con dibujos morados; se rompen por capas y de noche se ven a trasluz ----------
def silueta(L, q, tipo, s, luz=True):  # lo que hay adentro, a contraluz
    N = L.en(0, 0, 0, 0, s, s); o = np.zeros(L.x.shape, bool); ojo = o.copy()
    if tipo == 'pollo': o = N.disco(1, -9, 6, 6.4) | N.disco(-3, -17.6, 5.2, 5) | N.poli((-7.4, -18.6), (-12, -16), (-7.4, -14.8)) | N.linea([(3, -4), (-2, -2.4), (-5, -4)], 1.8) | N.disco(-5.4, -22.6, 1.7, 1.9) | N.disco(-3, -23.6, 1.8, 2.2) | N.disco(-.6, -22.8, 1.6, 1.9); ojo = N.disco(-4.6, -18.4, 1.7, 1.9)
    if tipo == 'llave': o = (np.abs(N.r(0, -20, 4.6, 4.6) - .8) < .22) | N.linea([(0, -15.6), (0, -4)], 2.1) | N.linea([(0, -5), (4.4, -5)], 1.8) | N.linea([(0, -8.6), (3.4, -8.6)], 1.8)
    if tipo == 'pez': o = N.linea([(-8, -13), (7, -13)], 1.5) | N.disco(-9, -13, 4, 3.6) | N.poli((6, -13), (11, -18), (11, -8)); o |= np.logical_or.reduce([N.linea([(a, -13 - h), (a + 1.6, -13 + h)], 1.2) for a, h in ((-3.4, 4.4), (0, 4), (3.2, 3))]); ojo = N.disco(-10, -14, 1.2, 1.2)
    if tipo == 'calavera': o = N.disco(0, -16, 7.4, 6.8) | N.caja(-4.4, -12, 4.4, -6.6, 1.4) | N.linea([(0, -7), (0, -2)], 1.6) | N.linea([(-4, -3.4), (4, -3.4)], 1.5); ojo = N.disco(-3, -15, 2, 2.3) | N.disco(3, -15, 2, 2.3)
    if tipo == 'bota': o = N.caja(-4, -22, 3, -8, 1) | N.caja(-4, -11, 8, -5, 2.4)
    if tipo == 'mirando': ojo = N.disco(-3.6, -14, 2.3, 3.2) | N.disco(3.6, -14, 2.3, 3.2); o = N.disco(0, -11, 9, 9.6)
    L.pon(o & q & ~ojo, 'luzv', None, tono=0, luz=luz); L.pon(ojo & q, 'luzv', None, tono=4, luz=luz); return o
def dibujo(q, u, v, w, tipo):  # la pintura: qué puntos llevan morado y cuáles, lila. u: -1..1 a lo ancho; v: -1..1 a lo alto; w: medio ancho en píxeles
    h = w * 1.3; Y = v * h + 2.2 * (1 - u * u); n = max(3, round(w / 3.4)); p = u * n / 2 * 1.2; f = p - np.floor(p) - .5; g = 1. if w < 15 else 1.5
    if tipo == 0: z = np.abs(((p * 2 + .5) % 2) - 1); a = np.abs(Y - (z * w * .30 - w * .15)) < g * .95; b = np.abs(np.abs(Y) - w * .44) < g * .55
    elif tipo == 1: a = np.logical_or.reduce([np.hypot((((u * n / 2 * 1.2 + (k % 2) * .5) % 1) - .5) * w * 1.5 / max(1, n * .62) * 1.0, Y - k * w * .42) < g * (1.25 if k % 2 else 1.7) for k in (-1, 0, 1)]); b = np.zeros(q.shape, bool)
    elif tipo == 2: p = u * max(3, round(w / 6)) / 2 * 1.2; f = p - np.floor(p) - .5; a = (np.abs(f) * w * 1.3 + np.abs(Y) * .8 < w * .32) & ~(np.abs(f) * w * 1.3 + np.abs(Y) * .8 < w * .14); b = np.abs(np.abs(Y) - w * .5) < g * .55
    elif tipo == 3: a = np.logical_or.reduce([np.abs(Y - k * w * .36 - np.sin(u * n * 1.9 + k) * w * .07) < g * .75 for k in (-1, 1)]); b = np.abs(Y - np.sin(u * n * 1.9 + 1.5) * w * .07) < g * .55
    elif tipo == 4: a = (np.hypot(u * w + w * .12, Y) < w * .36) & ~(np.hypot(u * w - w * .06, Y + w * .07) < w * .30); b = np.logical_or.reduce([np.abs(u * w - X * w) + np.abs(Y - Z_ * w) < g * 1.2 for X, Z_ in ((.5, -.3), (.62, .22), (-.62, -.42), (-.58, .5), (.2, .62))])
    else: a = np.zeros(q.shape, bool); b = a
    return a & q, b & q
def huevo(w=11, tipo=0, f=0, noche=False, vive=None, cara=0):  # f: 0 entero, 1 trizado con un hoyo, 2 sin tapa y con otra cáscara adentro, 3 la pura base
    h = w * 1.3; L = Lienzo(int(w * 2) + 22, int(h * 2) + 20, int(w) + 11, int(h * 2) + 10); x, y = L.x, L.y; cy = -h * .92; e = np.hypot(x / w, (y - cy) / np.where(y < cy, h * 1.08, h * .92)); q = e < 1; al = 4 + np.sqrt(np.clip(1 - e * e, 0, 1)) * w * .8; luz = noche and vive is not None and f < 2
    ton = np.where(L.r(-w * .34, cy - h * .34, w * .62, h * .56) < 1, 4, np.where(L.r(-w * .13, cy - h * .12, w * .95, h * .94) < 1, 3, 2)); ton = np.where(L.r(-w * .06, cy - h * .05, w * 1.02, h * 1.02) > 1, 1, ton); v = (y - cy) / h; u = np.arcsin(np.clip(x / (w * np.sqrt(np.clip(1 - np.clip(v, -.98, .98) ** 2, .06, 1))), -1, 1)) / 1.571
    if luz: L.pon(q, 'luzv', al, tono=np.where(L.r(0, cy + h * .1, w * .56, h * .56) < 1, 4, np.where(L.r(0, cy + h * .06, w * .84, h * .84) < 1, 3, np.where(e < .93, 2, 1))), luz=True); silueta(L, q & (e < .9), vive, w / 13.5)
    else: L.pon(q, 'crema', al, tono=ton)
    a, b = dibujo(q & (e < .97), u, v, w, tipo); m = 'luzv' if luz else 'morado'; osc = ton < 3
    if luz: L.pon(a & (L.t != 0), m, None, tono=1, luz=True); L.pon(b & (L.t != 0), m, None, tono=2, luz=True)
    else: L.pon(a, m, None, tono=np.where(osc, 1, 2)); L.pon(b, m, None, tono=np.where(osc, 2, 3))
    if cara and f == 0:  # algunos tienen cara, y no están contentos
        c = [('morado', 1), ('luzv', 0)][luz]; X = round(w * .30); Y = round(cy + h * .02); g = 'aaaa\n.bb.' if cara == 1 else 'aa..\n.aa.\n..aa'; esp = lambda s: '\n'.join(r[::-1] for r in s.split('\n')); p = {'a': (*c, luz), 'b': (*c, luz)}; L.sella(g, -X - 3, Y, p); L.sella(esp(g), X - 1, Y, p); L.sella('aaaaa' if cara == 1 else '.aaa.\na...a', -2, Y + round(h * .24), p)
    if f == 0: return L
    nz = lambda k, s: dientes(x, k, w * .52, s); cr = ('crema', 1) if not luz else ('luzv', 0); P = [[(w * .1, cy - h * .72), (-w * .12, cy - h * .3), (w * .16, cy), (-w * .1, cy + h * .3)], [(w * .16, cy), (w * .52, cy + h * .14)], [(-w * .12, cy - h * .3), (-w * .5, cy - h * .16)]]
    if f == 1:
        for p in P: L.pon(L.linea(p, 1.1) & q, cr[0], None, tono=cr[1], luz=luz)
        ho = L.poli((w * .02, cy - h * .5), (w * .3, cy - h * .74), (w * .62, cy - h * .42), (w * .44, cy - h * .06), (w * .12, cy - h * .14)); L.pon(ho & q, 'lila' if not luz else 'luzv', al - 2, tono=np.where(x - w * .3 - (y - cy + h * .4) * .4 > 0, 2, 3) if not luz else 4, luz=luz); L.pon(filo(ho & q, 1), 'crema' if not luz else 'luzv', None, tono=4 if not luz else 1, luz=luz); return L
    bo = cy - h * (.02 if f == 2 else -.26) - nz(h * .30, 3) + h * .10
    if f == 2:  # adentro había otra cáscara, lila y lisa
        i = np.hypot(x / (w * .84), (y - cy + h * .02) / (h * .9)); qi = i < 1; L.borra(q & (y < bo)); q2 = qi & (y < bo + 1); L.pon(q2, 'lila', 3 + np.sqrt(np.clip(1 - i * i, 0, 1)) * w * .7, tono=np.where(L.r(-w * .3, cy - h * .34, w * .46, h * .46) < 1, 4, np.where(L.r(-w * .1, cy - h * .1, w * .8, h * .84) < 1, 3, 2)))
        for p in ([(-w * .1, cy - h * .86), (w * .1, cy - h * .6), (-w * .14, cy - h * .4), (w * .02, cy - h * .2)], [(w * .1, cy - h * .6), (w * .46, cy - h * .5)]): L.pon(L.linea(p, 1.1) & q2, 'lila', None, tono=1)
        ho = L.poli((-w * .5, cy - h * .5), (-w * .2, cy - h * .62), (w * .06, cy - h * .42), (-w * .04, cy - h * .2), (-w * .42, cy - h * .24)) & q2; L.pon(ho, 'noche', None, tono=0); [L.sella('a\na' if w > 13 else 'a', round(X), round(cy - h * .42), {'a': ('luzv', 4, True)}) for X in (-w * .32, -w * .1)]
    else:  # quedó la base, con plumón
        L.borra(q & (y < bo)); i = L.r(0, cy + h * .22, w * .9, h * .24); fo = (y < bo) & (i < 1) & (y > cy + h * .02); L.pon(fo, 'crema', 1, tono=np.where(x > 0, 1, 0)); [L.pon((L.r(X, cy + h * .22, w * .3, h * .16) < 1) & (y < bo + 1), 'lila', 2, tono=np.where(y < cy + h * .18, 4, 3)) for X in (-w * .42, 0, w * .42)]
    L.pon(q & (y >= bo) & (y < bo + 1.6), 'crema', al, tono=4); return L
def huevos(w, tipo, vive=None, cara=0): return lambda n: [huevo(w, tipo, f, n, vive, cara) for f in range(4)]
# ---------- los lugares del nido ----------
def nidito(L, cx, cy, rx, ry, seed=1, alto=9, atras=False, mat='madera'):  # nido chico trenzado: se llama dos veces, primero atras=True, después lo que va adentro y al final el frente
    n = max(6, round(rx * 2.2 / 7)); arc = lambda a, k, d: (cx + (rx - k * 1.1) * math.cos(a), cy + (ry - k * .3) * math.sin(a) + d)
    if atras: L.pon(L.r(cx, cy, rx - 1, ry - .5) < 1, 'nogal', 0, tono=0)
    for f in range(2 if atras else max(3, round(alto / 2.3))):
        for i in range(n):
            a0, a1 = [math.pi * ((1 if atras else 0) + (i + g + (f % 2) * .5) / n) for g in (-.62, .62)]; p = [arc(a0 + (a1 - a0) * u, f * (.3 if atras else .9), (f * 1.9 - 1.5 if atras else f * 2.2 - 1 + (.9 if u in (0, 1) else -.3))) for u in (0, .5, 1)]; r = azar(i, f, seed)
            if not atras and (a0 < -.12 or a1 > math.pi + .12): continue
            m, tn = ('paja', 2) if r > .9 else (mat, (1 if f == 0 else 0) if atras else max(0, min(3, (3 if f == 0 else 2 if f < 3 else 1) - (r < .3) - (a0 < .9)))); L.pon(L.linea(p, 2.7), m, (1 if atras else 30) + (i + f) % 2 * .8, tono=tn)
    for i in range(3 if atras else 6): a = math.pi * ((1 if atras else 0) + .06 + .88 * azar(i, seed, 5)); X, Y = arc(a, 0, 0); g = math.cos(a) * 1.1 + (azar(i, seed, 7) - .5); r = 4 + 4 * azar(i, seed, 9); L.pon(L.linea([(X - g * 3, Y + 3), (X + g * r, Y - r * .7)], 1.3), 'paja' if i % 2 else mat, 34 if not atras else 1.5, tono=3 if i % 2 else 2)
def hueco(noche=False):  # nudo hueco del tronco: por ahí se baja al Bosque
    L = Lienzo(84, 96, 38, 86); x, y = L.x, L.y; an = np.arctan2(y + 24, x / .62); r = np.hypot(x / 15.5, (y + 24) / 25); v = r * (1 + .05 * np.sin(an * 3 + 1) + .035 * np.sin(an * 7)); k = np.clip((v - 1) / .5, 0, 1); q = (v < 1.5) & (y < 5 - .12 * np.abs(x)); L.suave = True
    lz = -(x / 24 * .6 + (y + 26) / 34 * .8); L.pon(q, 'corteza', 6, tono=np.where(k < .2, np.where(lz > .3, 1, 2), np.where(k < .56, np.where(lz > .34, 4, np.where(lz > -.2, 3, 1)), np.where(lz > .1, 2, 1)))); L.pon(q & (np.abs(k - .2) < .05), 'corteza', 6, tono=0); L.pon(q & (np.abs(k - .58 - .04 * np.sin(an * 5)) < .05) & (np.sin(an * 4 + 2) > -.5), 'corteza', 6, tono=1)  # pliegues de corteza alrededor del hoyo
    d = (r < 1) & (y < 2); L.pon(d, 'noche', 0, tono=0)
    for (e, t) in ((.86, 0), (.66, 1), (.44, 2), (.22, 3)): L.pon(d & (np.hypot(x / 15.5, (y + 15) / 25) < e), 'magia', 0, tono=t, luz=noche)
    for i in range(4): L.pon(d & (np.abs(x) < 13 - i * 2.6) & (y > -2.4 - i * 4) & (y < .6 - i * 4), 'corteza', 1, tono=np.where(y < -1.4 - i * 4, 3 if i < 2 else 2, 1))  # peldaños que bajan
    follaje(L, [(-20, -50, 7), (-11, -57, 7.5), (0, -60, 7.6), (11, -57, 7), (20, -50, 6.4), (26, -42, 4.6)], 'hojaO', 3, 3.4, 24, .02); [L.sella(FLOR[i % 2][0], X, Y, {'a': ('rosado', 4), 'b': ('rosado', 2)}) for i, (X, Y) in enumerate(((-21, -54), (-4, -64), (12, -59)))]
    for X, Y, g in ((-14, -45, 1), (-7, -49, -1), (5, -50, 1), (12, -46, -1)): L.pon(L.linea([(X, Y), (X + g, Y + 6), (X, Y + 9)], 1.2), 'hojaO', 25, tono=2)  # musgo que cuelga
    L.pon(L.linea([(27, -44), (43, -45)], 2.2), 'corteza', 28, tono=3); [L.pon(L.linea([(X, -44), (X, -38)], 1), 'nogal', 28, tono=3) for X in (30, 41)]; c = L.caja(26, -39, 45, -23, 1); L.pon(c, 'madera', 30, tono=np.where((x < 27.4) | (y < -37.6), 4, np.where((x > 43.6) | (y > -24.4), 1, 2))); L.pon(L.caja(27.6, -37.4, 43.4, -24.6), 'nogal', 30, tono=0)
    L.sella('...aa...\n.aaaaaa.\naabaabaa\n.aaaaaa.\n...cc...\n...cc...\n..cccc..', 31, -35, {'a': ('rosado', 1), 'b': ('rosado', 3), 'c': ('madera', 3)}); return L
def huevera(L, X, h, mat, num, a=11):  # copa para huevo pasado: pie, tallo y copa
    M = L.en(X, 0); x, y = M.x, M.y; cil = lambda w: np.sqrt(np.clip(w * w - x * x, 0, 999)); M.pon(M.r(0, -1.4, a * .82, 3.4) < 1, mat, 4 + cil(a * .82) * .6); w = 3.4 + 5 * np.clip((y + h * .42) / -(h * .3), 0, 1) ** 1.5 + 3 * np.clip((y + 4) / 4, 0, 1); M.pon((np.abs(x) < w) & (y > -h * .62) & (y < -1), mat, 6 + cil(12) * .5 - np.abs(x) * .4)
    t = np.clip((y + h) / (h * .5), 0, 1); c = a * np.sqrt(np.clip(1 - (t * .92) ** 2.6, 0, 1)); q = (np.abs(x) < c) & (y > -h) & (y < -h * .48); M.pon(q, mat, 10 + np.sqrt(np.clip(c * c - x * x, 0, 999)) * .7); M.pon(M.r(0, -h, a, 3.6) < 1, mat, 22, tono=3); M.pon(M.r(0, -h, a - 1.8, 2.3) < 1, mat, 21, tono=1); M.pon((M.r(0, -h, a, 3.6) < 1) & (M.r(0, -h + 1, a, 3.6) > 1), mat, 22, tono=4)
    Y = round(-h * .72) - 3; L.sella('.aaaaa.\naaaaaaa\naaaaaaa\naaaaaaa\naaaaaaa\naaaaaaa\n.aaaaa.', X - 3, Y, {'a': (mat, 1 if mat != 'lavanda' else 1)}); L.sella({1: '.a.\naa.\n.a.\n.a.\naaa', 2: 'aa.\n..a\n.a.\na..\naaa', 3: 'aa.\n..a\n.a.\n..a\naa.'}[num], X - 1, Y + 1, {'a': (mat, 4)})
def podio(noche=False):  # el podio de la semana pasada: tres hueveras y un tablón donde alguien talló al Pollo vencido
    L = Lienzo(116, 104, 58, 94); x, y = L.x, L.y
    for X in (-18, 18): L.pon(L.caja(X - 1.8, -70, X + 1.8, -4), 'madera', 1 + np.sqrt(np.clip(3.2 - (x - X) ** 2, 0, 9)), dt=-.1)
    q = L.caja(-28, -88, 28, -58, 1.4) & (y > -86.6 + 1.6 * np.abs(((x / 11) % 2) - 1)); L.pon(q, 'nogal', 7, tono=1); L.pon(q & ~dentro(q, 1.8), 'madera', 8, tono=np.where(x + y < -70, 3, 2)); [L.pon(L.r(X, Y, 1.1) < 1, 'oro', 10, tono=3) for X in (-25.6, 25.6) for Y in (-84.4, -60.6)]
    L.sella('....c..cc...\n...ccc.ccc..\n..cccccccc..\n..aaaaaaaab.\n.aaaaaaaaabb\n.aoaoaaoaobb\n.aaoaaaaoabb\n.aoaoddoaobb\n.aaaaddaaabb\n..aaaccaabb.\n...bbccbbb..', -6, -80, {'a': ('sol', 3), 'b': ('sol', 1), 'c': ('coral', 2), 'd': ('cobre', 2), 'o': ('cobre', 0)})
    for s in (-1, 1): pluma(L, s * 9, -61.4, -90 + s * 33, 22, 4.6, 'crema', -s * .22, 9, 3, ('morado', 2), .8)  # una pluma a cada lado
    huevera(L, -31, 28, 'lavanda', 2); huevera(L, 31, 22, 'cobre', 3); huevera(L, 0, 37, 'oro', 1, 12.5)
    return L
def incubadora(noche=False):  # un farol robado de la Plaza, doblado a la fuerza, da calor a tres huevos ajenos: aquí se incuban mascotas
    L = Lienzo(100, 100, 46, 88); x, y = L.x, L.y
    P = suave([(27, 0), (30, -26), (30, -50), (22, -70), (4, -73), (-6, -62), (-7, -54)], 8); L.pon(L.caja(21, -5, 34, 1, 2), 'hierro', 4 + (6.5 - np.abs(x - 27.5)) * .6); L.pon(L.linea(P, 4), 'hierro', 6, dt=.02); L.pon(L.linea([(a - 1, b - .6) for a, b in P], 1), 'hierro', 7, tono=3); [L.pon(L.caja(27.4, Y, 33.6, Y + 2), 'cobre', 9) for Y in (-26, -42)]
    q = L.poli((-15, -45), (1, -45), (-2.6, -54), (-11.4, -54)); L.pon(q, 'hierro', 12 - np.abs(x + 7) * .3); L.pon(L.r(-7, -44, 6.6, 6.4) < 1, 'luzv' if noche else 'vidrio', 11, tono=np.where(L.r(-8, -45, 4.4, 4.2) < 1, 4, 3), luz=noche)
    nidito(L, -7, -7, 22, 7, 5, 9, True)
    for X, Y, k in ((-16, -9, 0), (3, -9, 1), (-7, -6, 2)):
        r = np.hypot((x - X) / 6.2, (y - Y + 6) / np.where(y - Y < -6, 9, 7)); q = r < 1; L.pon(q, 'luzv' if noche else 'crema', 14 + k + np.sqrt(np.clip(1 - r * r, 0, 1)) * 5, tono=np.where(L.r(X - 1.6, Y - 9, 3.9, 4.8) < 1, 4, np.where(L.r(X - .6, Y - 6.8, 5.7, 7.6) < 1, 3, 2)), luz=noche); [L.sella('a', round(X + a), round(Y - 7 + b), {'a': ('morado' if not noche else 'luzv', 2 if not noche else 1, noche)}) for a, b in ((-4, 0), (-2, 1), (0, 0), (2, 1), (4, 0))]
    nidito(L, -7, -7, 22, 7, 5, 9); return L
def caja_musica(f=0, noche=False):  # la caja de música que despierta al Pollo: se le da cuerda entre varios; adentro baila un polluelo de hueso
    L = Lienzo(76, 86, 38, 76); x, y = L.x, L.y; q = L.caja(-19, -21, 19, 0, 1.4); L.pon(q, 'brasa', 6 + np.clip((19 - np.abs(x)) / 2, 0, 1), dt=.02); L.pon(L.caja(-21, -4.4, 21, 1, 1), 'brasa', 9); L.pon(L.caja(-21, -24, 21, -19.6, 1), 'brasa', 10, dt=.05)
    for Y in (-19.4, -5.2): L.pon(L.caja(-20, Y, 20, Y + 1.1), 'oro', 11, tono=2)
    L.sella('....a....\n.a..b..a.\nabb.b.bba\n.b.bbb.b.\n...bbb...\n....b....', -4, -15, {'a': ('oro', 3), 'b': ('oro', 2)}); [L.sella('.a.\naba\n.a.', X, -13, {'a': ('oro', 2), 'b': ('coral', 2)}) for X in (-16, 14)]; [L.pon(L.r(s * 17, 2, 3, 2.4) < 1, 'oro', 12, tono=np.where(x < s * 17, 3, 2)) for s in (-1, 1)]
    an = f / 8 * 2 * math.pi; w = abs(math.cos(an)); a = 7.4 * w + 1.2; L.pon(L.caja(20, -14, 27, -11, .6), 'oro', 8, tono=2); [L.pon(np.hypot((x - 28.6) / a, (y + 12.5 - s * 6.4) / 5.4) < 1, 'oro', 12, tono=np.where((x - 28.6) * .5 + (y + 12.5 - s * 6.4) < -1.4, 4, 3)) for s in (-1, 1)]
    if a > 3.4: [L.pon(np.hypot((x - 28.6) / (a - 2.6), (y + 12.5 - s * 6.4) / 2.7) < 1, 'nogal', 12, tono=0) for s in (-1, 1)]
    L.pon(L.r(0, -24, 14, 4) < 1, 'oro', 11, tono=2); L.pon(L.r(0, -24.6, 12.6, 3.2) < 1, 'morado', 12, tono=1)
    s = math.sin(an); hy = -37 - 1.2 * abs(math.sin(an)); c = math.cos(an)  # el polluelo gira en una pata
    L.pon(L.linea([(0, -25), (0, -31)], 1.5), 'crema', 13, tono=3); L.pon(L.linea([(0, -30), (-3.4 * c, -28)], 1.4), 'crema', 13, tono=2); L.pon(L.poli((-6, -29.6), (6, -29.6), (2.4, -33.6), (-2.4, -33.6)), 'rosado', 14, tono=np.where(np.abs(((x + s * 3) % 3) - 1.5) < .6, 2, 4)); [L.pon(L.linea([(0, -33), (k * 6.4, -36 - 2 * k * s)], 1.3), 'crema', 13, tono=3) for k in (-1, 1)]
    L.pon(L.r(0, hy - 3, 5.4, 5) < 1, 'crema', 15, tono=np.where(x + y - hy < -3, 4, 3)); L.pon((L.r(0, hy - 4, 6, 5.4) < 1) & (y < hy - 4.6 + 1.2 * np.abs(((x / 2.4) % 2) - 1)), 'greda', 17, tono=np.where(x < 0, 4, 3))
    if c > -.2: [L.pon(L.r(k * 2.2 + s * 2.4, hy - 1.8, 1.3, 1.6) < 1, 'noche', 18, tono=0) for k in (-1, 1)]; L.pon(L.poli((s * 2.6 - 1.4, hy + .2), (s * 2.6 + 1.4, hy + .2), (s * 3.4, hy + 2.6)), 'cobre', 19, tono=2)
    cu = (np.abs(L.r(0, -38, 15, 19) - 1) < .06) & (y < -25) & ~((x > 3) & (y < -44 + 4 * np.abs(((x / 3) % 2) - 1))); L.pon(cu, 'vidrio', 20, tono=np.where(x < -6, 4, 3)); L.pon(L.linea([(-10.4, -44), (-8.6, -49)], 1.4), 'vidrio', 20, tono=4); return L
COSAS, LUCES, SPR, PESADOS, EX = [], {}, {}, [], {}
# ---------- lo que el Pollo se robó, los jueces y lo suelto ----------
def pluma(M, x0, y0, giro, l, w, mat='crema', curva=.16, alt=10, tono=3, punta=None, corte=1.):  # pluma: cañón, barbas inclinadas con cortes y la punta de otro color
    N = M.en(x0, y0, giro); x = N.x; u = np.clip(x / l, 0, 1); y = N.y - curva * l * 4 * u * (1 - u) * .5; an = w * np.clip(np.sin(math.pi * np.clip(u * .86 + .12, 0, 1)), 0, 1) ** .62; q = (x > l * .12) & (x < l) & (np.abs(y) < an); s = (x - np.abs(y) * .9) / (w * .95); f = s - np.floor(s); r = azar(np.floor(s), y > 0, 3); q &= ~((f < .16 * corte) & (np.abs(y) > an * .38) & (r > .42))
    N.L.pon(q, mat, alt, tono=np.where(y < 0, tono, tono - 1)); N.L.pon(q & (f > .9) & (np.abs(y) > an * .3), mat, alt, tono=np.where(y < 0, tono - 1, max(0, tono - 2)))
    if punta: N.L.pon(q & (x > l * .74 + np.abs(y) * .5), punta[0], alt, tono=np.where(y < 0, punta[1], punta[1] - 1))
    N.L.pon((np.abs(y) < .62) & (x > -l * .06) & (x < l * .93), mat, alt + .5, tono=min(4, tono + 1) if tono < 4 else 2); return q
def pluma_piso(i=0): L = Lienzo(46, 26, 23, 14); pluma(L, -17, 6, -18 - i * 7, 34, 5.4, ('crema', 'sol', 'lila')[i % 3], .2, 2, (3, 3, 3)[i % 3], (('morado', 2), ('cobre', 2), ('morado', 2))[i % 3]); return L
def pluma_canto(i=0): L = Lienzo(66, 70, 33, 62); pluma(L, 0, 2, (-74, -104, -88, -62)[i % 4], 56, 9.5, ('crema', 'sol', 'lila', 'crema')[i % 4], (.14, -.14, .1, .12)[i % 4], 4, 3, (('morado', 2), ('cobre', 2), ('morado', 2), ('coral', 2))[i % 4]); return L
def tele(L, X, Y, giro, noche):  # televisor de antena: de noche se queda en la carta de ajuste
    N = L.en(X, Y, giro); [N.pon(N.linea([(0, -24), (s * 9, -35)], 1.1), 'hierro', 8, tono=3) for s in (-1, 1)]; [N.pon(N.r(s * 9, -35, 1.5) < 1, 'hierro', 8, tono=4) for s in (-1, 1)]; [N.pon(N.linea([(s * 9, -3), (s * 11, 2)], 2), 'nogal', 8) for s in (-1, 1)]
    N.pon(N.caja(-16, -25, 16, -1, 3), 'greda', 12, dt=.02); N.pon(N.caja(-14, -23, 8, -3, 3), 'nogal', 13, tono=0); q = N.caja(-12.6, -21.8, 6.6, -4.2, 3); z = np.floor((N.x + 13) / 3.3)
    if noche: L.pon(q, 'vidrio', 14, tono=np.where(np.floor(N.y * .5) % 2 > 0, 3, 2), luz=True); [L.pon(q & (N.r(a, -14.5, 1.7, 2.3) < 1), 'azul', 14, tono=0, luz=True) for a in (-6.4, .4)]; L.pon(q & N.poli((-4.4, -11.6), (-1.6, -11.6), (-3, -8.8)), 'azul', 14, tono=0, luz=True)
    else: L.pon(q, 'azul', 14, tono=np.where(N.x + N.y < -21, 2, 1)); L.pon(q & (np.abs(N.x + N.y * .8 + 18) < 1.1), 'azul', 14, tono=3)
    [N.pon(N.r(12, b, 1.9) < 1, 'oro', 15, tono=3) for b in (-19, -13.6)]; [N.pon(N.caja(9.8, b, 14.2, b + .9), 'nogal', 15, tono=0) for b in (-9, -7, -5)]
def reloj(L, X, Y, giro=0, k=1.):  # despertador de campanas: marca siempre la misma hora
    N = L.en(X, Y, giro, 0, k, k); [N.pon(N.linea([(s * 4, -2), (s * 6, 1)], 2), 'oro', 20, tono=1) for s in (-1, 1)]; [N.pon(N.r(s * 4.6, -15.4, 3.6, 3) < 1, 'oro', 20, tono=np.where(N.x < s * 4.6, 4, 2)) for s in (-1, 1)]; N.pon(N.r(0, -8, 8, 7.8) < 1, 'oro', 22, tono=np.where(N.r(-1.6, -9.6, 7.4, 7.2) < 1, 3, 1)); N.pon(N.r(0, -8, 5.8, 5.6) < 1, 'crema', 23, tono=4); N.pon(N.linea([(0, -8), (0, -12)], 1.1), 'morado', 24, tono=0); N.pon(N.linea([(0, -8), (3, -6.6)], 1.1), 'morado', 24, tono=0)
def buzon(L, X, Y, giro=0):
    N = L.en(X, Y, giro); N.pon(N.caja(-1.8, -8, 1.8, 8), 'nogal', 4); q = N.caja(-9, -24, 9, -7, 1) & ((N.y > -17) | (N.r(0, -17, 9, 8) < 1)); N.pon(q, 'azul', 9 + np.sqrt(np.clip(81 - N.x ** 2, 0, 99)) * .4); N.pon(N.caja(-6, -17.4, 6, -15.8), 'noche', 14, tono=0); N.pon(N.poli((-4, -16.4), (4.6, -17.6), (5.4, -11.6), (-3.4, -10.6)), 'papel', 15, tono=3); N.pon(N.r(.7, -14.2, 1.3) < 1, 'coral', 16, tono=2); N.pon(N.caja(9, -20, 10.6, -12), 'oro', 14, tono=2); N.pon(N.caja(9, -21, 14, -17.4), 'oro', 14, tono=3)
def paraguas(L, X, Y, giro, l=44):
    N = L.en(X, Y, giro); N.pon(N.caja(-.8, -l, .8, 4), 'hierro', 3, tono=3); w = 5.6 * np.clip((N.y + l) / (l * .3), 0, 1) * np.clip(1 - (N.y + l * .34) / (l * .5), .3, 1); q = (np.abs(N.x) < w) & (N.y > -l + 2) & (N.y < -l * .18); N.pon(q, 'morado', 6, tono=np.where(N.x < -w * .3, 3, np.where(N.x < w * .36, 2, 1))); N.pon(q & (np.abs(N.y + l * .3 - N.x * .3) < 1), 'oro', 7, tono=2); P = [(0, 3), (0, 6), (2.4, 8.6), (5, 7), (5.4, 4)]; N.pon(N.linea(P, 2.4), 'greda', 6, tono=3)
def botin(f=0, noche=False):  # f: 0 lleno, 1 ya registrado hoy
    L = Lienzo(144, 104, 68, 92); x, y = L.x, L.y
    if not f: paraguas(L, 27, -34, 28, 40)
    N = L.en(-37, -16, -66 if not f else -80)  # una banca de la Plaza, parada de punta
    for a, b in ((-20.5, -17.6), (-16.4, -13.4)): N.pon(N.caja(-18, a, 18, b, 1), 'teal', 5, tono=np.where(N.y > b - 1, 1, 2))
    N.pon(N.caja(-19, -11, 19, -5, 1), 'teal', 8, tono=np.where(N.y < -9.4, 3, np.where(N.y > -6.6, 1, 2))); [N.pon(N.linea([(s * 15, -22), (s * 15, -5), (s * 17, 2)], 2.2), 'hierro', 9, tono=2) for s in (-1, 1)]
    mo = 24 - 9 * f; q = (y < 2 + 2 * np.sin(x * .3)) & (y > -mo * np.sqrt(np.clip(1 - (x / 57) ** 2, 0, 1)) - 2 * np.abs(np.sin(x * .23 + 1))); L.pon(q, 'nogal', 10, tono=np.where(y > -mo * .3 + x * .1, 0, 1))  # el montón
    if not f: buzon(L, 40, -18, 17); tele(L, 2, -22, -7, noche); reloj(L, -26, -20, -12, 1.1)
    else: tele(L, 4, -6, 24, noche); reloj(L, -34, -2, -34)
    for i in range(46):  # ramas y paja que lo tapan
        X = -56 + 112 * azar(i, 3); h = np.sqrt(max(0, 1 - (X / 58) ** 2)); Y = 1 - (mo * .62) * h * azar(i, 5) ** 1.4; g = math.radians(-35 + 70 * azar(i, 7)); r = 7 + 9 * azar(i, 9); m, t = (('madera', 2), ('madera', 1), ('paja', 2), ('nogal', 2), ('madera', 3), ('paja', 3))[int(azar(i, 11) * 6)]; L.pon(L.linea([(X - r * math.cos(g), Y - r * math.sin(g) * .6), (X, Y - 1.4), (X + r * math.cos(g), Y + r * math.sin(g) * .6)], 1.5 if m == 'paja' else 2.5), m, 26 + Y * .1, tono=t)
    B = [(18, -5, 0), (-10, -3, 1)] if not f else [(30, 2, 1), (-14, 3, 0)]  # unas botas y una cuchara
    for X, Y, e in B: N = L.en(X, Y, 0, 0, -1 if e else 1, 1); N.pon(N.caja(-3.4, -14, 3, -2, 1), 'greda', 34, tono=np.where(N.x < -1, 3, 2)); N.pon(N.caja(-3.4, -6, 8, 0, 2.6), 'greda', 35, tono=np.where(N.y < -4, 3, 2)); N.pon(N.caja(-4, -.8, 8.6, .8), 'nogal', 36, tono=0); N.pon(N.caja(-4, -15, 3.6, -12), 'crema', 35, tono=2)
    N = L.en(50, -6, 34); N.pon(N.caja(-1, -22, 1, 4), 'lavanda', 34, tono=3); N.pon(N.r(0, -26, 3.8, 5.6) < 1, 'lavanda', 34, tono=np.where(N.r(1, -25, 2.6, 4) < 1, 2, 4)); return L
def cuervo(L, X, Y, tipo, f=0, noche=False, nota=None):  # los jueces: tres cuervos que miran la pelea y ponen nota. f: 0 quieto, 1 pestañea, 2 muestra la nota, 3 grazna
    N = L.en(X, Y); K = 'carbon'; w, h = ((9.4, 13), (7.6, 17), (11, 10.4))[tipo]; [N.pon(N.linea([(s * 3, -3), (s * 3.4, 1)], 1.3), 'greda', 2, tono=2) for s in (-1, 1)]; N.pon(N.poli((w * .4, -5), (w * 1.5, 0), (w * 1.36, 2.6), (w * .1, -1)), K, 3, tono=1)  # cola
    e = N.r(0, -h * .62 - 1, w, h * .72); N.pon(e < 1, K, 5, tono=np.where(N.r(-w * .3, -h * .9, w * .7, h * .42) < 1, 3, np.where(N.r(-w * .12, -h * .7, w * .98, h * .68) < 1, 2, 1))); a = N.r(w * .46, -h * .5, w * .58, h * .44); N.pon((a < 1) & (e < 1), K, 6, tono=np.where(N.r(w * .3, -h * .58, w * .5, h * .4) < 1, 2, 0)); [N.pon(N.linea([(w * (.16 + i * .3), -h * .2 + i), (w * (.34 + i * .3), -h * .06 + i)], 1), K, 7, tono=0) for i in range(3)]
    hy = -h * 1.36 - 1; r = (6.6, 5.6, 7.4)[tipo]; g = N.r(0, hy, r, r * .94); N.pon(g < 1, K, 10, tono=np.where(N.r(-r * .34, hy - r * .4, r * .56, r * .46) < 1, 4, np.where(N.r(-r * .14, hy - r * .14, r, r * .94) < 1, 3, 1))); [N.pon(N.linea([(i * 1.6 - 1, hy - r * .8), (i * 2.6 - .4, hy - r * 1.36)], 1.1), K, 10, tono=2) for i in (-1, 0, 1)]
    b = f == 3; N.pon(N.poli((-r * .5, hy - .6), (-r * .5, hy + 2.6), (-r * 2.1, hy + (.6 if b else 3))), 'greda', 12, tono=np.where(N.y < hy + 1, 3, 2)); b and N.pon(N.poli((-r * .5, hy + 2.8), (-r * .3, hy + 4.6), (-r * 1.7, hy + 5.4)), 'greda', 12, tono=1)
    for s in (-1, 1):
        ex = s * r * .44 - r * .06
        if f == 1: N.pon(N.caja(ex - 1.5, hy - 1, ex + 1.5, hy - .1), K, 14, tono=0)
        else: L.sella('ab\nbb' if tipo != 2 else 'cc\nab', round(X + ex - 1), round(Y + hy - 2), {'a': ('luzv', 4, noche), 'b': ('luzv', 2 if noche else 3, noche), 'c': (K, 0)})
    if tipo == 0: [N.pon(np.abs(N.r(s * r * .44 - r * .06, hy - 1, 3.1, 3.1) - .86) < .16, 'oro', 15, tono=3) for s in (-1, 1)]  # anteojos
    if tipo == 1: N.pon(N.caja(-5.6, hy - r * .92, 5.6, hy - r * .66), 'noche', 16, tono=1); N.pon(N.caja(-3.8, hy - r * 2.1, 3.8, hy - r * .8), 'noche', 16, tono=np.where(N.x < -1, 2, 1)); N.pon(N.caja(-3.8, hy - r * 1.2, 3.8, hy - r * .92), 'coral', 17, tono=1)  # sombrero de copa
    if tipo == 2: [N.pon(N.poli((0, hy + r * 1.1), (s * 4.6, hy + r * .8), (s * 4.6, hy + r * 1.56)), 'coral', 16, tono=2 if s < 0 else 1) for s in (-1, 1)]; N.pon(N.r(0, hy + r * 1.12, 1.2) < 1, 'coral', 17, tono=3)  # corbatín
    if f == 2 and nota: cx, cy = w * .7 + 6, hy - r - (4 if tipo != 1 else 6); N.pon(N.linea([(w * .8, -h * .5), (cx, cy + 5)], 1.3), 'greda', 9, tono=2); N.pon(N.caja(cx - 6.4, cy - 6, cx + 6.4, cy + 5, 1), 'papel', 20, tono=np.where(N.y > cy + 3.8, 2, 4)); L.sella(NUM[nota], round(X + cx) - (len(NUM[nota].split('\n')[0]) + 1) // 2, round(Y + cy) - 3, {'a': ('coral' if nota in '01234' else 'morado', 1)})
NUM = {'0': '.aa.\na..a\na..a\na..a\n.aa.', '3': 'aaa.\n...a\n.aa.\n...a\naaa.', '7': 'aaaa\n...a\n..a.\n..a.\n..a.', '10': 'a..aa.\na.a..a\na.a..a\na.a..a\na..aa.', '9': '.aa.\na..a\n.aaa\n...a\n.aa.'}
def jueces(f=0, noche=False):
    L = Lienzo(104, 62, 52, 52); q = L.linea([(-46, 1), (-20, 3), (8, 2), (44, 4)], 5); L.pon(q, 'madera', 0, dt=.02); L.pon(L.linea([(30, 3), (42, -6)], 2.4), 'madera', 0)
    for i, (X, Y, n) in enumerate(((-28, -1, '7'), (2, 0, '10'), (30, 0, '3'))): cuervo(L, X, Y, i, {0: 0, 1: 1 if i != 1 else 0, 2: 3 if i == 1 else 0, 3: 2}[f], noche, n)
    return L
def latas(f=0):  # alarma casera: si alguien se acerca, suena
    L = Lienzo(76, 46, 38, 38); x, y = L.x, L.y; [L.pon(L.linea([(s * 32, 1), (s * 33, -27)], 3), 'madera', 2) for s in (-1, 1)]; [L.pon(L.linea([(s * 33, -20), (s * 38 - s * 2, -26)], 1.8), 'madera', 2) for s in (-1, 1)]; cu = lambda X: -24 + 11 * (1 - (X / 32) ** 2); L.hilo([(X, cu(X)) for X in range(-31, 32, 4)], 'greda', 3); g = (0, 14, -14)[f]
    for i, (X, m, t) in enumerate(((-22, 'lavanda', 3), (-9, 'coral', 1), (3, 'lavanda', 3), (15, 'greda', 2), (25, 'oro', 2))):
        N = L.en(X, cu(X), g * (1 if i % 2 else -1)); L.hilo([(X, cu(X)), (X, cu(X) + 3)], 'greda', 2)
        if i == 4: N.pon(N.poli((-1.4, 2.6), (1.4, 2.6), (4, 8.6), (-4, 8.6)), m, 5, tono=np.where(N.x < -.6, 4, 2)); N.pon(N.r(0, 9, 1.3) < 1, m, 6, tono=1); continue
        N.pon(N.caja(-3.4, 3, 3.4, 11.4), 'lavanda', 4, tono=np.where(N.x < -1.4, 4, np.where(N.x < 1.6, 3, 1))); N.pon(N.caja(-3.4, 4.6, 3.4, 9.6), m, 5, tono=np.where(N.x < -1.4, min(4, t + 1), np.where(N.x < 1.6, t, t - 1))); N.pon(N.r(0, 3, 3.4, 1.1) < 1, 'lavanda', 5, tono=4)
    return L
def trampilla(f=0, noche=False):  # bajo la paja hay una tapa: baja al hueco del tronco. f: 0 tapada, 1 abierta
    L = Lienzo(74, 56, 37, 40); x, y = L.x, L.y
    if f:
        L.pon(L.r(0, -4, 19, 10) < 1, 'corteza', 0, tono=2); d = L.r(0, -3.4, 16.4, 8) < 1; L.pon(d, 'noche', 0, tono=0); L.pon(d & (L.r(0, 1, 12, 5.4) < 1), 'magia', 0, tono=0, luz=noche); L.pon(d & (L.r(0, 2.4, 7.6, 3.4) < 1), 'magia', 0, tono=1, luz=noche)
        [L.pon(L.linea([(s * 5, -13), (s * 4.4, 3)], 1.7), 'madera', 4, tono=3) for s in (-1, 1)]; [L.pon(L.caja(-5, b, 5, b + 1.6), 'madera', 5, tono=3 if b < -5 else 2) for b in (-10, -5.6, -1.4)]; N = L.en(18, -9, -16); tablas(N, N.caja(-9, -22, 10, 2, 1), 5, 'madera', 8, 3, 'x'); N.pon(N.caja(-8, -18, 9, -15), 'hierro', 10, tono=2); N.pon(np.abs(N.r(0, -5, 2.6) - .8) < .22, 'oro', 11, tono=3)
    n = 40 if not f else 20
    for i in range(n):
        a = 2 * math.pi * azar(i, 3); r = azar(i, 5) ** .6 if not f else .92 + .2 * azar(i, 5); X, Y = 21 * r * math.cos(a), -3 + 9 * r * math.sin(a) - (0 if f else 7 * max(0, 1 - r)); g = math.radians(-50 + 100 * azar(i, 7)); l = 5 + 5 * azar(i, 9)
        if f and Y < -8 and X > 4: continue
        L.pon(L.linea([(X - l * math.cos(g), Y - l * math.sin(g) * .5), (X, Y - 1), (X + l * math.cos(g), Y + l * math.sin(g) * .5)], 1.7), 'paja', 12 + Y * .2, tono=(1, 2, 2, 3)[int(azar(i, 11) * 4)])
    if not f: N = L.en(13, -1, 8); N.pon(N.caja(-7, -3, 8, 3.4, .6), 'madera', 20, tono=np.where(N.y < -1.4, 3, 2)); N.pon(np.abs(N.r(2, .6, 2.4) - .8) < .24, 'oro', 22, tono=3)
    return L
def ojos(f=0, i=0):  # algo mira entre las ramas
    L = Lienzo(24, 12, 12, 6); L.suave = True; g = [('aa...aa\naba.aba', 'a.....a\naa...aa', '.......\naa...aa')[f], ('aa.aa\nab.ab', '.....\naa.aa', '.....\naa.aa')[f], ('.aa....aa.\naaba..abaa\n.aa....aa.', '..........\naaaa..aaaa\n..........', '..........\naaaa..aaaa\n..........')[f]][i % 3]; L.sella(g, -4, -1, {'a': ('luzv', 3, True), 'b': ('luzv', 0, True)}); return L
def miron(f=0, noche=False):  # polluelo de hueso asomado al canto: solo la cabeza con su cáscara y las manitos
    L = Lienzo(26, 24, 13, 18); x, y = L.x, L.y; dy = (0, 0, 3)[f]; L.pon((L.r(0, -5 + dy, 6.6, 6.4) < 1) & (y < 0), 'crema', 4, tono=np.where(L.r(-1.6, -6 + dy, 5.4, 6) < 1, 3, 2)); q = (L.r(0, -6.4 + dy, 7.6, 7.4) < 1) & (y < -5.6 + dy + 1.4 * np.abs(((x / 2.6) % 2) - 1)); L.pon(q, 'greda', 8, tono=np.where(L.r(-2.6, -10 + dy, 4, 3.4) < 1, 4, np.where(L.r(-1, -8 + dy, 7, 7) < 1, 3, 2)))
    if f != 1: [L.sella('aa\nab\naa' if f == 0 else 'aa\nab', X, -5 + dy, {'a': ('noche', 0), 'b': ('coral', 2, noche)}) for X in (-4, 2)]
    else: [L.sella('aa', X, -4 + dy, {'a': ('noche', 0)}) for X in (-4, 2)]
    if dy < 3: L.sella('aa\n.b', -1, -3 + dy, {'a': ('cobre', 3), 'b': ('cobre', 1)})
    L.borra(y > 0); [L.sella('aaa\nbab', X, -1, {'a': ('crema', 4), 'b': ('crema', 1)}) for X in (-9, 7)]; return L
def cascara(i=0):  # trozos de cáscara en el piso
    L = Lienzo(28, 18, 14, 11); x, y = L.x, L.y; w, h = ((8, 5.4), (6, 4), (9.6, 4.6))[i]; b = -1 - dientes(x + i * 7, 3.4, 5, i); e = L.r(0, -1, w, h); L.pon((L.r(0, -1.4, w, 2.4) < 1), 'crema', 0, tono=1); L.pon((e < 1) & (y > b), 'crema', 3, tono=np.where(x < -w * .2, 4, np.where(x < w * .5, 3, 2))); [L.sella('aa' if k % 2 else 'a', round(-w * .6 + k * 3), 1, {'a': ('morado', 2)}) for k in range(round(w * .4))]; return L
def vela(f=0, noche=False):  # un cabo de vela adentro de media cáscara
    L = Lienzo(26, 30, 13, 25); x, y = L.x, L.y; b = -4.6 - dientes(x, 5, 3.6, 1.8); q = (np.hypot(x / 7.4, (y + 5.4) / 6) < 1) & (y > b); L.pon((L.r(0, -5, 6.6, 2.6) < 1) & (y < b + 1), 'crema', 1, tono=0); L.pon(L.caja(-1.8, -11, 1.8, -4, .8), 'crema', 3, tono=np.where(x < .4, 4, 3)); L.pon(L.r(1.4, -9.4, 1, 1.8) < 1, 'crema', 3.4, tono=4)
    L.pon(q, 'crema', 6, tono=np.where(L.r(-2.4, -6.4, 5, 5.4) < 1, 4, np.where(x > 3.4 + (y + 4) * .6, 1, 3))); L.pon(q & (np.abs(y + 3 - .3 * np.abs(x) * .3) < .55) & (np.floor(x / 1.7) % 2 > 0), 'morado', 6, tono=2); L.pon(L.linea([(0, -11), (.4, -13)], .9), 'carbon', 3, tono=1)
    if noche: h = (4.6, 5.6, 4)[f]; s = (0, .5, -.5)[f]; [L.pon((np.abs(x - s * (-12 - y) / h) < w * np.sqrt(np.clip((y + 12.4 + h) / h, 0, 1)) * np.clip((-11 - y) / 1.6, 0, 1)) & (y > -12.4 - h) & (y < -11), 'luzv', 8, tono=t, luz=True) for w, t in ((2.3, 2), (1.3, 4))]; L.pon(L.caja(-1.6, -11, 1.4, -9.6), 'luzv', 8, tono=3, luz=True)
    return L
def huevito(f=0, noche=False):  # huevito farol que cuelga de una rama
    L = Lienzo(30, 42, 15, 4); N = L.en(0, 0, (-5, 0, 5)[f]); e = np.hypot(N.x / 6.2, (N.y - 21) / np.where(N.y < 21, 8.8, 7.2)); q = e < 1; N.pon(N.linea([(0, 0), (0, 13)], .9), 'nogal', 1, tono=2); N.pon(N.r(0, 12.4, 1.8, 1.3) < 1, 'nogal', 7, tono=3)
    if noche: L.pon(q, 'luzv', 4, tono=np.where(N.r(0, 22, 3.4, 4) < 1, 4, np.where(e < .8, 3, 2)), luz=True)
    else: L.pon(q, 'crema', 4, tono=np.where(N.r(-1.8, 18.6, 3.6, 5) < 1, 4, np.where(N.r(-.8, 20, 5.6, 7.6) < 1, 3, 2)))
    z = np.abs(((N.x / 2.6 + .5) % 2) - 1); L.pon(q & (np.abs(N.y - 21 - z * 2.4 + 1.2) < .75), 'luzv' if noche else 'morado', 4, tono=1 if noche else 2, luz=noche); return L
# ---------- lo que se rompe ----------
def rompe(f, i): return lambda n: [f(), C.grieta(f(), i + 2), C.grieta(C.grieta(f(), i + 2), i + 22, 4)]
def bandeja():  # caja de huevos
    L = Lienzo(48, 34, 24, 28); x, y = L.x, L.y
    for i, X in enumerate((-13, -4.4, 4.4, 13)): L.pon(L.r(X, -14, 4.3, 5.4) < 1, 'crema', 2, tono=np.where(L.r(X - 1, -15.4, 2.8, 3.4) < 1, 4, 3))
    L.pon(L.caja(-19, -13, 19, -8, 1), 'lavanda', 6, tono=np.where(np.abs(((x + 1) % 8.8) - 4.4) < 2.6, 2, 1)); [L.pon(L.r(X, -9.4, 4.6, 5.8) < 1, m, 9, tono=np.where(L.r(X - 1.2, -11, 2.9, 3.6) < 1, 4, np.where(L.r(X - .5, -9.8, 4.2, 5.4) < 1, 3, 2))) for X, m in ((-14, 'crema'), (-4.8, 'crema'), (4.6, 'crema'), (13.8, 'crema'))]
    q = L.caja(-20, -7.6, 20, 0, 1.6); L.pon(q, 'lavanda', 14, tono=np.where(np.abs(((x + 24.4) % 9.3) - 4.6) < 3, 3, 2)); L.pon(q & (y < -6.4), 'lavanda', 15, tono=4); L.pon(q & (y > -1.4), 'lavanda', 15, tono=1); L.sella('a.a.a\n.a.a.', 2, -12, {'a': ('morado', 2)}); return L
def fardo():
    L = Lienzo(52, 40, 26, 33); x, y = L.x, L.y; L.pon(L.poli((-20, -20), (-13, -27), (21, -27), (17, -20)), 'paja', 4, tono=np.where(np.floor(x * .7 + y) % 3 < 1, 2, 3)); q = L.caja(-20, -20, 17, 0, 2); L.pon(q, 'paja', 6, tono=np.where(azar(np.floor(y / 1.6), np.floor((x + 3 * azar(np.floor(y / 1.6), 3)) / 7), 5) < .3, 1, 2)); L.pon(q & (y < -18.4), 'paja', 6, tono=4); L.pon(L.poli((17, -20), (21, -27), (21, -7), (17, 0)), 'paja', 5, tono=1)
    for X in (-9, 6): L.pon(L.caja(X - 1, -20, X + 1, 0), 'greda', 8, tono=1); L.pon(L.linea([(X, -20), (X + 5.4, -27)], 1.8), 'greda', 8, tono=2)
    [L.pon(L.linea([(X, Y), (X + g, Y - 4)], 1.1), 'paja', 9, tono=3) for X, Y, g in ((-17, -26, -3), (2, -27, 2), (13, -27, 4), (-20, -9, -4), (-19, -2, -4), (15, -1, 5))]; return L
def canastoP():  # canasto con plumas
    L = Lienzo(44, 52, 22, 44); [pluma(L, X, -13, g, 25, 5, m, c, 2 + i, 3, p) for i, (X, g, m, c, p) in enumerate(((-3, -112, 'lila', -.14, ('morado', 2)), (4, -66, 'sol', .14, ('cobre', 2)), (0, -90, 'crema', .06, ('morado', 2))))]; x, y = L.x, L.y; w = 14 - 3.4 * np.clip((y + 15) / 15, 0, 1); q = (np.abs(x) < w) & (y > -15) & (y < 2 * np.sqrt(np.clip(1 - (x / 12) ** 2, 0, 1)) - 1); f = np.floor(y / 3.6); L.pon(q, 'greda', 10, tono=np.where((np.floor((x + f * 3.5) / 3.5) % 2 > 0), 3, 2) - (x > 6)); L.pon(q & (np.abs(y / 3.6 - f) < .22), 'greda', 10, tono=1); L.pon(L.caja(-15.4, -17, 15.4, -13, 2), 'greda', 13, tono=np.where(x < 4, 4, 2)); return L
def tinajaP():
    L = Lienzo(40, 46, 20, 40); x, y = L.x, L.y; t = np.clip(-y / 30, 0, 1); w = 7 + 7.4 * np.sin(math.pi * np.clip(t * .94 + .06, 0, 1)) ** .8; q = (np.abs(x) < w) & (y > -30) & (y < 1.6 * np.sqrt(np.clip(1 - (x / 9) ** 2, 0, 1))); L.pon(q, 'morado', 5, tono=np.where(L.r(-5, -19, 5, 8) < 1, 3, np.where(L.r(-2.4, -16, 11.4, 15) < 1, 2, 1))); L.pon(q & (np.abs(y + 14 - 1.6 * np.abs(((x / 3.4) % 2) - 1)) < 1), 'crema', 7, tono=np.where(x < 4, 3, 2)); L.pon(q & (np.abs(y + 20) < .6), 'crema', 7, tono=2); L.pon(L.caja(-9, -33, 9, -29, 1.6), 'morado', 9, tono=np.where(x < 0, 4, 2)); L.pon(L.r(0, -33, 7.4, 2) < 1, 'noche', 9, tono=0); return L
# ---------- láminas y dónde va cada cosa ----------
_c = lambda n: list(range(n))
HUEVOS = {'huevoGigante': (25, 0, 'mirando', 0), 'huevoSerio': (17, 9, 'pollo', 1), 'huevoTriste': (15, 9, 'bota', 2), 'huevoLlave': (17, 2, 'llave', 0), 'huevoPez': (15, 3, 'pez', 0), 'huevoCalavera': (17, 1, 'calavera', 0), 'huevoLuna': (13, 4, None, 0), 'huevoChico0': (10, 0, None, 0), 'huevoChico1': (9, 1, None, 0), 'huevoChico2': (10, 2, None, 0)}  # ancho, dibujo, lo que guarda y cara
SPR = {'hueco': lambda n: [hueco(n)], 'podio': lambda n: [podio(n)], 'incubadora': lambda n: [incubadora(n)], 'cajaMusica': lambda n: [caja_musica(f, n) for f in range(8)], 'botin': lambda n: [botin(f, n) for f in range(2)], 'tronoAtras': lambda n: [trono_atras(n)], 'tronoFrente': lambda n: [trono_frente(n)], 'polloDuerme': lambda n: [pollo_duerme(f) for f in range(6)], 'polloCabeza': lambda n: [pollo_duerme(f, 'cabeza') for f in range(6)], 'alaAbraza': lambda n: [ala_abraza(f) for f in range(6)], 'huevoOro': lambda n: [huevo_oro(n)],
       'ojoLuna': lambda n: [ojo_luna(f) for f in range(4)], 'parpado': lambda n: [parpado()], 'jueces': lambda n: [jueces(f, n) for f in range(4)], 'latas': lambda n: [latas(f) for f in range(3)], 'trampilla': lambda n: [trampilla(f, n) for f in range(2)], **{'ojos%d' % i: (lambda i: lambda n: [ojos(f, i) for f in range(3)])(i) for i in range(3)}, 'miron': lambda n: [miron(f, n) for f in range(3)],
       **{k: huevos(w, d, v, c) for k, (w, d, v, c) in HUEVOS.items()}, **{'pluma%d' % i: (lambda i: lambda n: [pluma_piso(i)])(i) for i in range(3)}, **{'plumaCanto%d' % i: (lambda i: lambda n: [pluma_canto(i)])(i) for i in range(4)}, **{'cascara%d' % i: (lambda i: lambda n: [cascara(i)])(i) for i in range(3)}, 
       'vela': lambda n: [vela(f, n) for f in range(3)], 'huevito': lambda n: [huevito(f, n) for f in range(3)], 'bandeja': rompe(bandeja, 1), 'fardo': rompe(fardo, 2), 'canasto': rompe(canastoP, 3), 'tinaja': rompe(tinajaP, 4)}
PESADOS = ['tronoFrente', 'tronoAtras', 'botin', 'polloDuerme', 'podio', 'jueces', 'cajaMusica']
TX, TY_ = TRONO
# de día el Pollo anda por la arena; de noche duerme en el trono abrazado al huevo de oro. 'jueces' muestra la nota en el cuadro 3; 'botin' 1 = ya registrado hoy; 'trampilla' 1 = abierta; los huevos se rompen en 4 cuadros
COSAS = [('parpado', *OJO, {'d': 1, 's': 1, 'z': 1}), ('ojoLuna', *OJO, {'n': 1, 's': 1, 'z': 1}), ('hueco', *HUECO), ('podio', 184, 252), ('incubadora', 254, 224), ('tronoAtras', TX, TY_, {'z': TY_ - 2}), ('polloDuerme', TX, TY_, {'n': 1, 's': 1, 'z': TY_ - 1.6}), ('polloCabeza', TX, TY_, {'n': 1, 's': 1, 'z': TY_ + .2}), ('huevoOro', TX + 20, TY_ - 41, {'n': 1, 's': 1, 'z': TY_ - 1.4}), ('alaAbraza', TX + 18, TY_ - 36, {'n': 1, 's': 1, 'z': TY_ - 1.2}), ('tronoFrente', TX, TY_),
         ('botin', 472, 222), ('cajaMusica', 556, 256), ('jueces', 470, 139, {'s': 1, 'z': 140}), ('latas', 200, 392), ('trampilla', 172, 346, {'s': 1, 'z': 300}),
         ('huevoCalavera', 612, 288), ('huevoGigante', 588, 320), ('huevoSerio', 556, 326), ('huevoLlave', 598, 350), ('huevoTriste', 568, 356), ('huevoChico0', 546, 342), ('huevoLuna', 540, 366), ('huevoPez', 558, 384), ('huevoChico1', 584, 372), ('huevoChico2', 526, 380),
         ('vela', 218, 372), ('vela', 330, 434), ('vela', 446, 430), ('vela', 128, 304), ('huevito', 136, 131, {'s': 1, 'z': 150}), ('huevito', 676, 178, {'s': 1, 'z': 300}), ('fardo', 238, 408), ('bandeja', 276, 418), ('canasto', 508, 408), ('tinaja', 480, 420), ('huevoChico1', 300, 214), ('huevoChico2', 414, 216), ('cascara0', 292, 268, {'s': 1, 'z': 230}), ('cascara1', 446, 292, {'s': 1, 'z': 230}), ('cascara2', 410, 398, {'s': 1, 'z': 230}), ('cascara1', 220, 330, {'s': 1, 'z': 230, 'm': 1}),
         ('pluma0', 316, 392, {'s': 1, 'z': 230}), ('pluma1', 430, 258, {'s': 1, 'z': 230}), ('pluma0', 236, 296, {'s': 1, 'z': 230, 'm': 1}), ('pluma2', 512, 312, {'s': 1, 'z': 230, 'm': 1}),
         ('plumaCanto0', 214, 172, {'s': 1, 'z': 150}), ('plumaCanto2', 232, 162, {'s': 1, 'z': 149}), ('plumaCanto1', 288, 142, {'s': 1, 'z': 141}), ('plumaCanto3', 562, 176, {'s': 1, 'z': 150}), ('plumaCanto2', 580, 188, {'s': 1, 'z': 151}), ('plumaCanto0', 642, 242, {'s': 1, 'z': 170, 'm': 1}),
         ('miron', 262, 142, {'s': 1, 'z': 140}), ('miron', 530, 157, {'s': 1, 'z': 140}), ('miron', 612, 212, {'s': 1, 'z': 160}), 
         ('ojos0', 34, 214, {'n': 1, 's': 1, 'z': 400}), ('ojos1', 58, 104, {'n': 1, 's': 1, 'z': 400}), ('ojos2', 60, 392, {'n': 1, 's': 1, 'z': 400}), ('ojos1', 706, 236, {'n': 1, 's': 1, 'z': 400}), ('ojos0', 688, 446, {'n': 1, 's': 1, 'z': 400}), ('ojos1', 18, 506, {'n': 1, 's': 1, 'z': 520}), ('ojos0', 706, 508, {'n': 1, 's': 1, 'z': 520}), ('ojos1', 420, 184, {'n': 1, 's': 1, 'z': 150})]
DUR, AMB, LIL, TUR = '#ff9f72', '#ffc070', '#a48cf0', '#48d4c4'
LUCES = {'hueco': [[0, -22, 34, TUR, .95], [10, 6, 52, TUR, .7]], 'incubadora': [[-7, -42, 34, AMB, .9], [-7, -4, 60, AMB, .95]], 'huevoOro': [[0, -14, 66, AMB, 1], [-10, 40, 84, AMB, .6]], 'polloCabeza': [[-30, -66, 44, AMB, .85]], 'ojoLuna': [[0, 0, 40, '#fff0dc', .9], [0, 0, 100, '#ffdcc8', .7], [-220, 244, 170, LIL, .75], [-60, 60, 130, LIL, .5]], 'botin': [[2, -34, 40, '#9cc0ff', .8]],
         **{k: [[0, -round(h[0] * 1.1), round(h[0] * 2.4), DUR, .85]] for k, h in HUEVOS.items() if h[2]}, 'cajaMusica': [[0, -36, 26, '#d8c0ff', .5]], 'vela': [[0, -12, 46, AMB, .8]], 'huevito': [[0, 22, 46, DUR, .75]]}
EX = {'cielo': 152, 'luna': [-60, -60], 'aire': [['#8a86d8', '#b3a4e6', '#e2bfe8', '#ffdcdc'], ['#fff4f0', '#f2d2e4', '#c0a2da'], .9, .16], 'velo': ['#5a3cc0', .58], 'sol': .55, 'sombra': 1.1, 'niebla': [150, 230], 'bruma': [.06, .3], 'alba': .28, 'vineta': [.3, .4],
      'polen': {'n': 40, 'en': [0, 120, 720, 500], 'col': ['#fff0f2', '#ffd6de']}, 'luciernagas': {'n': 34, 'en': [90, 190, 640, 470], 'col': ['#ffc98a', '#fff0cc']}, 'caen': {'en': [[150, 60, 90, 60], [690, 130, 40, 60]], 'n': 26, 'col': ['#f8c3c8', '#ffe4da', '#e79ebb']},
      'anima': {'cajaMusica': [3, _c(8)], 'polloDuerme': [2.2, _c(6)], 'polloCabeza': [2.2, _c(6)], 'alaAbraza': [2.2, _c(6)], 'ojoLuna': [5, [0] * 26 + [1, 2, 1] + [3] * 16 + [1, 2, 2, 1]], 'vela': [6, [0, 1, 0, 2, 1, 2], 1], 'huevito': [1.6, [0, 1, 2, 1], 1], 'jueces': [1.4, [0, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0, 1, 0, 0]], 'miron': [2, [0, 0, 0, 0, 1, 0, 0, 0, 2, 2, 0, 0], 1], **{'ojos%d' % i: [3, [0] * 11 + [1, 2, 1] + [0] * 5, 1] for i in range(3)}}}
