# El patio de práctica por dentro (384×224): empalizada, tierra pisada con la huella de cada muñeco, el tablero de los récords y el gong.
# python3 patio.py  →  public/jornada/plaza/nueva/patio.png y patio.json
import json, math, numpy as np
from PIL import Image
from lienzo import *
from puestos import bulto
W, H = 384, 224
HUELLAS = [(144, 118), (240, 118), (192, 162)]  # los mismos lugares que BLANCOS en lib/plaza-patio.mjs
def fondo():
    L = Lienzo(W, H); x, y = L.x, L.y; T = np.ones(x.shape, bool); L.pon(T, 'noche', 0, tono=1)
    # copas oscuras detrás de la empalizada
    follaje(L, [(i * 27 + 8 * azar(i, 5), 8 + 7 * azar(i, 6), 19 + 6 * azar(i, 7)) for i in range(16)], 'hojaO', 11, 3.6, 1)
    # tierra pisada: clara al centro, oscura en las orillas
    q = L.caja(12, 54, 372, 224); n = ruido(x, y, 30, 71) * .68 + ruido(x, y, 10, 72) * .32; bo = np.minimum(np.minimum(x - 18, 366 - x), np.minimum((y - 58) * 1.2, 212 - y)); L.pon(q, 'tierra', 0, tono=2); L.pon(q & (n + np.clip(bo, 0, 60) / 150 > .66), 'tierra', 0, tono=3)
    L.pon(q & (bo < 8 + n * 9), 'tierra', 0, tono=1)
    for i, (a, b) in enumerate(HUELLAS):
        r = L.r(a, b, 1, .56); an = np.arctan2((y - b) / .56, x - a); L.pon(r < 27 + 2 * np.sin(an * 3 + i), 'tierra', 0, tono=2); L.pon((r < 26) & ((r + 1.4 * np.sin(an * 5 + i)) % 6.4 < 1.3), 'tierra', 0, tono=1); L.pon((np.abs(r - 30) < 1.15) & (azar(np.floor(an * 9), i) > .16), 'crema', 0, tono=3)
    for i in range(26):  # piedritas y paja suelta que dejaron los golpes
        a, b = 34 + 316 * azar(i, 21), 72 + 128 * azar(i, 22)
        if azar(i, 23) < .5: L.pon(L.r(a, b, 1.7, 1.2) < 1, 'pizarra', 2)
        else: L.pon(L.linea([(a, b), (a + 4 * math.cos(i), b + 2 * math.sin(i * 2.3))], .9), 'paja', 1, tono=2 + i % 2)
    # empalizada del fondo: troncos con punta, amarrados con soga
    for i in range(33):
        a = i * 12 - 4; h = 15 + 5 * azar(i, 31); cx = a + 6; q = ((x >= a) & (x < a + 12) & (y > h + 7) & (y < 58)) | L.poli((a, h + 7), (cx, h), (a + 12, h + 7)); m = 'madera' if azar(i, 32) < .72 else 'nogal'
        L.pon(q, m, 6 + np.sqrt(np.clip(37 - (x - cx) ** 2, 0, 40)) * .95, dt=-.1 * np.clip((y - 30) / 28, 0, 1)); L.pon(q & (np.abs(x - cx - 2 * np.sin(y * .16 + i)) < .5) & (azar(np.floor(y / 6), i) > .45), dt=-.17)
        if azar(i, 33) > .62: L.pon(L.r(cx + 1, 36 + 12 * azar(i, 34), 2, 2.6) < 1, m, 11, tono=0)
    for b in (27, 47): q = (np.abs(y - b - .8 * np.sin(x * .52)) < 1.9) & (x > -1); L.pon(q, 'paja', 13, tono=np.where((x + y * 1.6) % 4 < 1.4, 1, np.where(y < b, 3, 2)))
    L.pon((y >= 58) & (y < 62) & (x > 14) & (x < 370), dt=-.16)
    # costados: tronco acostado y mata oscura; abajo la viga con la salida
    for s, a in ((0, 0), (1, 372)): q = (x >= a) & (x < a + 12) & (y > 54); L.pon(q, 'nogal', 5 + np.sqrt(np.clip(37 - (x - a - 6) ** 2, 0, 40)) * .8); L.pon(q & ((y + 7 * s) % 41 < 1.4), 'nogal', 5, tono=0)
    q = (y > 211) & ((x < 172) | (x > 212)); L.pon(q, 'madera', 6 + np.sqrt(np.clip(37 - (y - 217) ** 2, 0, 40)) * .8); L.pon(q & (x % 53 < 1.3), 'madera', 6, tono=0)
    for a in (168, 216): L.pon(L.caja(a - 5, 201, a + 5, 224, 2), 'madera', 15 + np.sqrt(np.clip(26 - (x - a) ** 2, 0, 30))); L.pon(L.caja(a - 6, 199, a + 6, 203, 1), 'miel', 22); L.pon(L.caja(a - 5, 208, a + 5, 211), 'paja', 23, tono=2)
    q = L.caja(173, 208, 211, 224); sillares(L.en(0, 208), q, 12, 7, 'losaR', 0, 5, junta=1, g=1, var=.12, bisel=.8)
    for a, b, r, k in ((0, 212, 15, 1), (384, 210, 16, 2), (6, 66, 11, 3), (379, 70, 12, 4), (0, 140, 10, 5), (384, 148, 9, 6)): follaje(L, [(a, b, r), (a + (6 if a < 100 else -6), b + 5, r * .6)], 'hoja', 40 + k, 3, 26)
    for a, l in ((24, 25), (31, 14), (166 + 180, 19), (357, 28), (118, 12)): follaje(L, [(a, 22, 6), (a + 2, 22 + l * .5, 4.6), (a + 1, 22 + l, 3.2)], 'hoja', 60 + a, 2.8, 18)
    return L
def tablero():  # letrero ancho: lo que se escribe encima lo pone el juego
    L = Lienzo(156, 70, 78, 66); x, y = L.x, L.y
    for s in (-1, 1): a = s * 62; L.pon(L.caja(a - 3.6, -60, a + 3.6, 0), 'madera', 4 + np.sqrt(np.clip(14 - (x - a) ** 2, 0, 14))); L.pon(L.caja(a - 5, -3, a + 5, 1, 1), 'nogal', 7)
    q = L.caja(-72, -57, 72, -9, 2); L.pon(q, 'miel', 8); tablas(L, q, 9.6, 'miel', 8, 5, 'y', .06); L.pon(filo(q, 2.6), 'madera', 11); d = L.caja(-67, -52, 67, -14, 1); L.pon(d, 'nogal', 7, tono=1); L.pon(d & ((y + 52) % 9.5 < .9), 'nogal', 7, tono=0); L.pon(d & (ruido(x * .18, y, 2.6, 9) > .78), 'nogal', 7, tono=0)
    for a in (-69, 69):
        for b in (-54, -12): L.pon(L.r(a, b, 1.5) < 1, 'oro', 14, tono=3)
    return L
def gong(g=0):  # el disco cuelga de un marco y se mece
    L = Lienzo(46, 60, 23, 56); x, y = L.x, L.y
    for s in (-1, 1): L.pon(L.linea([(s * 17, 0), (s * 14.5, -50)], 3.8), 'madera', 6); L.pon(L.caja(s * 17 - 4, -3, s * 17 + 4, 1, 1), 'nogal', 9)
    L.pon(L.caja(-20, -52, 20, -47, 1.5), 'madera', 11); [L.pon(L.caja(s * 20 - 2, -54, s * 20 + 2, -46, 1), 'miel', 13) for s in (-1, 1)]
    M = L.en(0, -47, g); c = -27 + 47; L.hilo([(-8, -46), (-6 - g * .3, -38)], 'paja', 3); L.hilo([(8, -46), (6 - g * .3, -38)], 'paja', 3)
    r = M.r(0, 21, 1); e = max(.34, math.cos(math.radians(g * 2.4))); r = M.r(0, 21, e, 1); q = r < 13; L.pon(q, 'cobre', 9, tono=np.where(M.x * .8 + (M.y - 21) < -8, 4, np.where(M.x * .8 + (M.y - 21) < 3, 3, 2))); L.pon(q & (r > 11.2), 'cobre', 11, tono=1); L.pon(q & (np.abs(r - 8.6) < .7), 'cobre', 9, tono=1); L.pon(r < 4.2, 'oro', 13); L.pon(M.r(-1.4 * e, 19.4, 1.5 * e, 1.3) < 1, 'oro', 15, tono=4)
    return L
if __name__ == '__main__':
    S = {'tablero': [tablero()], 'gong': [gong(g) for g in (0, 13, -11, 6)]}; f = fondo().sale(k=.15, sombra=3, contorno=False); im = Image.new('RGBA', (W, H + 72)); im.paste(Image.fromarray(f), (0, 0)); J = {'spr': {}}; X = 0
    for k, l in S.items():
        fr = []
        for c in l: a = Image.fromarray(c.sale()); im.paste(a, (X, H + 1)); fr.append([X, H + 1]); X += a.width + 1
        J['spr'][k] = {'w': l[0].w, 'h': l[0].h, 'ox': l[0].ox, 'oy': l[0].oy, 'f': fr}
    b = '../../public/jornada/plaza/nueva/patio.'; im.save(b + 'png', optimize=True); json.dump(J, open(b + 'json', 'w'), separators=(',', ':')); print(im.size, X, J)
