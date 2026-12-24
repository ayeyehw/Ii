# Lo propio de las salas que no son pelea (altar, desafío, sala secreta, la salida) y los muebles que le faltaban a la Fortaleza.
# Usa el lienzo de ../catedral/sala.py. Uso: python3 especiales.py <carpeta de salida>  →  especiales.png y, en pantalla, la tabla de recortes (va a HOJA_ESP, en lib/plaza-salas-especiales.mjs)
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'catedral'))
import sala, numpy as np
sala.R.update({'piedraC': '372d34 534246 6a5a5b 857472 a89a80', 'huesoC': '5a4648 8e7a6c c2ae8e e8dab4 fffbe6', 'bronceC': '2e2626 5e3f30 98683a cf9a4e f6da92', 'mantaV': '1c2c30 2c4a46 47705c 74987a b6cfa0', 'mantaR': '3e1626 6c2338 a03a44 cc6656 f0a27a',
 'acero': '2a3148 4c5878 7f8fac b4c2d4 f1f6f8', 'mader': '33202a 5a3630 85543a b07f50 dcb27a', 'pano': '56153a 962048 d0404e f47c5e ffc79c', 'oroF': '4e2a22 8e521f cc8a2c f2c250 fff0a8', 'piedraF': '262850 3f4372 5d6494 858db6 b8c0dc', 'plomoF': '15152a 26263e 3e4058 62657e 9498ae', 'papel': '7a6a5c b49e7c dcc89a f2e6c2 fffbe8', 'azulF': '16305c 22508c 3c7cc0 76b4e4 cdebfa', 'lona': '3c3a3e 626056 8c8872 b4ae90 dcd6b6',
 'hierro': '120b11 251a20 3d3036 5f5054 94858a', 'cobre': '451a18 86381f c0622c e6984a ffd38e', 'plata': '3a3848 66687c 9a9fb0 cdd2dc ffffff', 'brasa': '5a1010 b52a10 ee500e ff9a2e ffe588', 'mesa': '28131a 482521 6c3a2b 935539 bf8058', 'mantel': '3a0d1c 641528 922036 b93a44 de6a5c', 'trapo': '5c4a52 94828a c6b6b6 e8dcd8 fff8f0', 'flan': '6a2c10 a85a1a e09a34 f8cc62 fff0b0', 'azulejo': '3c2a34 6a4a4e a07468 d0a88a f2dcb8', 'tejido': '4a1c3c 7a3050 b45a5a e09a72 fbd8a0', 'piel': '3a1218 6e2228 a83a34 d8644a f6a070',
 'capa': '380e2c 6e1a42 ae2a52 e2526a ff9e98', 'pizarra': '0e1a1a 1a2c2a 28423c 3c5e54 5c8070'})
sala.N[:] = list(sala.R); sala.PAL = np.array([[[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()] for v in sala.R.values()], np.uint8)
from cosas import *
raiz = lambda v: np.sqrt(np.clip(v, 0, 9999))
def tablon(L, x0, y0, x1, y1, m, alt, veta=0):
    q = L.caja(x0, y0, x1, y1); b = np.minimum(np.minimum(L.x - x0, x1 - L.x), np.minimum(L.y - y0, y1 - L.y)); L.pon(q, m, alt + np.clip(b / 1.2, 0, 1) * 1.2)
    if veta: L.pon(q & (np.abs((L.y - y0 + .8 * np.sin(L.x * .35 + veta)) % 5 - 2.5) < .35) & (b > 1), m, tono=1)
def ovalo(L, x, y, rx, ry, m, alt, h=3, **k): L.pon(L.disco(x, y, rx, ry), m, alt + h * raiz(1 - ((L.x - x) / rx) ** 2 - ((L.y - y) / ry) ** 2), **k)
def llama(L, x, y, h=4.4, alt=30, m='llama'): L.pon(L.disco(x, y - h * .45, h * .32, h * .62), m, alt, tono=np.where(L.disco(x, y - h * .3, h * .18, h * .34), 4, 2))
def candela(L, x, y, h, w=3, on=1, alt=20):  # vela chorreada, con la base en y
    q = L.caja(x - w / 2, y - h, x + w / 2, y); L.pon(q, 'cera', alt + raiz(w * w / 4 - (L.x - x) ** 2)); L.pon(L.disco(x, y, w * .95, 1.3), 'cera', alt, tono=1)
    for s, l in ((-1, .55), (1, .3)): L.pon(L.caja(x + s * w / 2 - .7, y - h * l - 1, x + s * w / 2 + .7, y), 'cera', alt + 1, tono=2 if s < 0 else 1)
    if on: llama(L, x, y - h, 4.6, alt + 6)
def craneo(L, x, y, r, m='huesoC', alt=20):
    ovalo(L, x, y, r, r * .92, m, alt, r); L.pon(L.caja(x - r * .55, y + r * .5, x + r * .55, y + r * 1.15), m, alt + r * .6); [L.pon(L.disco(x + s * r * .42, y + r * .12, r * .3, r * .34), 'negro', alt, tono=0) for s in (-1, 1)]
    L.pon(L.disco(x, y + r * .5, r * .13, r * .18), 'negro', alt, tono=0); [L.pon(L.caja(x + k * r * .3 - .3, y + r * .72, x + k * r * .3 + .3, y + r * 1.15), 'negro', alt, tono=1) for k in (-1, 0, 1)]
# ---------- Cripta ----------
def altC(L, on=1):  # la última vela: una lápida que hace de altar, tapada de cera
    for x in (7, 43): cil(L, x, 9, 24, 37, 'piedraC', 4, 5)
    tablon(L, 11, 24, 39, 37, 'piedraC', 1); L.pon(L.arco(25, 13, 25, 31, 37), 'negro', -4, tono=0); craneo(L, 25, 31, 4, alt=2); tablon(L, 1, 36, 49, 40, 'piedraC', 8)
    q = L.caja(0, 15, 50, 25); L.pon(q, 'piedraC', 12 + np.clip(np.minimum(L.x, 50 - L.x) / 1.4, 0, 1) - (L.y > 21) * 3); L.pon(L.caja(1, 15, 49, 21), 'piedraC', 13, tono=3)
    L.pon(L.linea([(12, 21), (15, 24), (13, 28)], .8), 'negro', 9, tono=0); L.pon((np.abs(L.y - 22 - 2.6 * np.abs(np.sin(L.x * .42 + .6))) < 2.2) & (L.x > 5) & (L.x < 45) & (np.sin(L.x * .42 + .6) ** 2 > .16), 'cera', 15, tono=np.where(L.y < 22, 2, 1))
    for x, y, h, w in ((6, 18, 6, 3), (12, 16.6, 10, 3.4), (38, 16.6, 8, 3.2), (44, 18.4, 5, 3), (17.5, 19.4, 4, 2.8), (33, 19.4, 5.4, 2.8)): candela(L, x, y, h, w, on, 20)
    craneo(L, 25, 15.5, 5.6, alt=24); candela(L, 25, 10.4, 4.6, 3, on, 34)
def gonC(L):  # gong colgado entre dos fémures
    for x in (6, 46):
        L.pon(L.linea([(x, 8), (x + (x - 26) * -.02, 46)], 4.4), 'huesoC', 5 + raiz(5 - (L.x - x) ** 2)); [ovalo(L, x + s * 2.4, y, 3, 2.8, 'huesoC', 8, 3) for s in (-1, 1) for y in (6, 47)]; L.pon(L.disco(x, 49, 7, 2.6), 'piedraC', 4)
    L.pon(L.linea([(3, 9), (49, 9)], 3.6), 'huesoC', 11 + raiz(3.4 - (L.y - 9) ** 2)); [ovalo(L, x, y, 2.6, 2.4, 'huesoC', 13, 3) for x in (2.6, 49.4) for y in (7.2, 10.8)]
    for x in (18, 34): L.pon(L.linea([(x, 10), (x + (26 - x) * .1, 17)], 1.3), 'mader', 12, tono=2)
    r = np.hypot(L.x - 26, L.y - 28); L.pon(r < 16, 'bronceC', 16 - np.abs(r - 14.4) * .9); L.pon((r < 12.6), 'bronceC', 12 + .5 * np.sin(r * 2.2)); L.pon(np.abs(r - 12.8) < .5, 'bronceC', tono=0); craneo(L, 26, 27, 6, 'bronceC', 16)
    for k in range(10): a = k * .628; L.pon(L.disco(26 + 14.4 * math.cos(a), 28 + 14.4 * math.sin(a), .9), 'bronceC', 20, tono=4)
def cama(L):  # un ataúd que alguien convirtió en cama, con su colcha de parches
    q = (L.y > 12 - (L.x < 8) * 0) & (L.y < 30) & (np.abs(L.y - 20) < np.interp(L.x, [0, 12, 50], [7, 10, 6.6])); L.pon(q, 'mader', 5); L.pon(q & (L.y > np.interp(L.x, [0, 12, 50], [23, 25.4, 22.6])), 'mader', 2, dt=-.16)
    q2 = (np.abs(L.y - 18.4) < np.interp(L.x, [0, 12, 50], [5, 7.2, 4.4])) & (L.x > 1.6) & (L.x < 48.6); L.pon(q2, 'trapo', 6, tono=1); ovalo(L, 8.6, 17.6, 5.6, 5, 'papel', 10, 3)
    q3 = (np.abs(L.y - 18.6) < np.interp(L.x, [0, 12, 50], [6, 8, 5.2]) + .4 * np.sin(L.x * .8)) & (L.x > 16) & (L.x < 49); par = (np.floor((L.x - 16) / 5.5) + np.floor((L.y - 9) / 4.6)) % 3; L.pon(q3, 'mantaV', 12 + .9 * np.sin(L.x * .5) + raiz(40 - (L.y - 18) ** 2) * .35)
    for k, m in ((1, 'mantaR'), (2, 'papel')): L.pon(q3 & (par == k), m, 12 + .9 * np.sin(L.x * .5) + raiz(40 - (L.y - 18) ** 2) * .35, dt=-.12 if k == 2 else 0)
    L.pon(q3 & (L.x < 19.4), 'papel', 15, tono=np.where(L.y < 16, 3, 2)); craneo(L, 3.6, 6.4, 3.2, alt=14); L.pon(L.linea([(3.6, 9.6), (3.6, 14)], 2), 'mader', 8)
def velador(L):  # un cajón con una vela, una taza y una foto
    tablon(L, 2, 12, 20, 27, 'mader', 4, 1); tablon(L, 1, 9, 21, 13, 'mader', 9); tablon(L, 4, 16, 18, 22, 'mader', 6); L.pon(L.disco(11, 19, 1.2), 'bronceC', 9, tono=3)
    candela(L, 6, 10.6, 5, 3, 1, 14); L.pon(L.caja(10.6, 6.6, 14.2, 11), 'papel', 14 + raiz(3.4 - (L.x - 12.4) ** 2)); L.pon((np.abs(np.hypot(L.x - 14.8, L.y - 8.8) - 1.4) < .45), 'papel', 14); L.pon(L.caja(15.6, 3.4, 20.4, 10), 'bronceC', 14, tono=2); L.pon(L.caja(16.5, 4.4, 19.5, 9), 'azulF', 14, tono=2); L.pon(L.disco(18, 6.4, 1.1), 'huesoC', 15, tono=3)
def tendal(L, v=0):  # ropa tendida. v 0: una sábana con ojos, una costilla y un calcetín · 1: la bata del Rey y sus pantuflas
    for x in (3, 61): L.pon(L.linea([(x, 3), (x, 37)], 2.6), 'mader', 4 + raiz(2 - (L.x - x) ** 2)); L.pon(L.disco(x, 37.4, 4.4, 1.8), 'piedraC', 4); L.pon(L.linea([(x - 3, 5.4), (x + 3, 5.4)], 1.6), 'mader', 7)
    y0 = 5.4 + 3 * np.sin(np.clip((L.x - 3) / 58, 0, 1) * np.pi); L.pon((np.abs(L.y - y0) < .5) & (L.x > 3) & (L.x < 61), 'papel', 8, tono=1)
    if v:
        X = np.abs(L.x - 23)
        for s in (-1, 1):  # las mangas, abiertas y colgando
            c = 23 + s * (12.4 + (L.y - 8) * .24); L.pon((np.abs(L.x - c) < 2.5) & (L.y > 7) & (L.y < 23), 'pano', 8 + raiz(6 - (L.x - c) ** 2)); L.pon((np.abs(L.x - c) < 3) & (L.y > 21) & (L.y < 24), 'oroF', 12, tono=2)
        q = (X < 9 + np.clip(L.y - 15, 0, 20) * .16) & (L.y > y0 - 1) & (L.y < 32.6); L.pon(q, 'pano', 11 + 1.3 * np.sin(X * .62 + .4)); L.pon(q & (X > 7.4), 'pano', tono=1); L.pon(q & (L.y > 29.6), 'oroF', 13, tono=2)
        L.pon(q & (X < 1.6 + np.clip(14 - L.y, 0, 9) * .5), 'papel', 13, tono=3); L.pon(q & (X < .6), 'pano', 14, tono=0); L.pon(q & (np.abs(L.y - 16.6) < 1.2), 'oroF', 15, tono=2); [L.pon(L.linea([(23, 17), (x, 25)], 1.2), 'oroF', 16, tono=3) for x in (21.6, 25)]
        [L.pon(L.disco(23 + a, b, 1), 'oroF', 14, tono=3) for a, b in ((-5.8, 12), (5.8, 12), (-6, 22), (6, 22), (-6.4, 27), (6.4, 27))]
        for x, d in ((43, 0), (52, 1.4)): L.pon(L.linea([(x, 7), (x, 11 + d)], .9), 'papel', 9, tono=2); ovalo(L, x, 15.4 + d, 3.6, 5.2, 'mantaR', 10, 3); L.pon(L.disco(x, 12.6 + d, 2.2, 1.7), 'negro', 13, tono=0); ovalo(L, x, 18.6 + d, 1.9, 1.8, 'huesoC', 14, 2)
        return
    q = (np.abs(L.x - 18) < 8.4 + .6 * np.sin(L.y * .5)) & (L.y > y0) & (L.y < 25.6 + 1.8 * np.sin(L.x * 1.1)); L.pon(q, 'papel', 10 + 1.2 * np.sin(L.x * .8 + L.y * .06)); [L.pon(L.disco(18 + s * 3, 14.6, 1.5, 2.1), 'negro', 9, tono=0) for s in (-1, 1)]; L.pon(L.disco(18, 19, 1.3, 1), 'negro', 9, tono=0)
    for k in range(4): L.pon((np.abs(np.hypot((L.x - 37) / (6 - k * .5), (L.y - 10.6 - k * 3.6) / 2.2) - 1) < .3) & (L.y > 10 + k * 3.6), 'huesoC', 11, tono=3)
    L.pon(L.linea([(37, 8.4), (37, 24)], 1.8), 'huesoC', 12); L.pon(L.caja(49, 8, 53.4, 18) | L.disco(53, 18.4, 4.4, 2.8), 'mantaR', 10 + .5 * np.sin(L.y * 2.6)); L.pon(L.caja(49, 8, 53.4, 10.4), 'papel', 11, tono=2)
def lapida(L, v=0):  # tres lápidas: con calavera, en cruz y partida
    q = [L.caja(2.4, 6.6, 15.6, 20) | L.disco(9, 7.4, 6.6, 6), L.caja(6.8, .8, 11.2, 20) | L.caja(2, 5, 16, 9.4), (L.caja(2.4, 6.6, 15.6, 20) | L.disco(9, 7.4, 6.6, 6)) & (L.y > 5 + np.abs(L.x - 6.6) * .8 + .7 * np.sin(L.x * 2))][v]; L.pon(q, 'piedraC', 7 + 1.2 * ruido(L.x.shape[1], L.x.shape[0], 20, 3 + v)); L.pon(q & (L.x > 13 - (v == 1) * 3.4), 'piedraC', 5, dt=-.14)
    if v == 0: craneo(L, 9, 9, 3, 'piedraC', 9); [L.pon(L.linea([(5.4, y), (12.6, y)], .8), 'piedraC', 8, tono=0) for y in (15, 17.2)]
    if v == 1: L.pon(L.disco(9, 7.2, 1.7), 'bronceC', 12, tono=3)
    if v == 2: L.pon(L.linea([(6, 8.6), (8.4, 12), (7, 16)], .9), 'negro', 6, tono=0); ovalo(L, 14, 19, 3.6, 2, 'piedraC', 6, 2); candela(L, 3.6, 20, 3.4, 2.6, 1, 14)
    L.pon((L.y > 18.6 + .9 * np.sin(L.x * 1.3)) & (np.abs(L.x - 9) < 8), 'mantaV', 9, tono=1); [L.pon(L.disco(x, y, 1.5, 1.1), 'mantaV', 10, tono=2) for x, y in ((3.4, 18.6), (14.6, 18), (4, 11.6))][:3 - v]
def tierra(L):  # lo que se sacó de la fosa, con la pala clavada
    ovalo(L, 13, 19.6, 12, 5.4, 'mesa', 3, 5); ovalo(L, 10, 17, 7, 4.4, 'mesa', 6, 4); L.pon((ruido(L.x.shape[1], L.x.shape[0], 13, 5) > .62) & (((L.x - 12) / 11) ** 2 + ((L.y - 19) / 6) ** 2 < 1), 'mesa', tono=1); [L.pon(L.disco(x, y, 1.4, 1), 'huesoC', 12, tono=3) for x, y in ((6, 20), (17, 21.4))]
    L.pon(L.linea([(17, 17.4), (21, 3)], 1.9), 'mader', 14 + raiz(1 - (L.x - 19) ** 2)); L.pon(L.linea([(18.4, 2), (23.8, 3.4)], 2), 'mader', 16, tono=3); q = (np.abs(L.x - 16.6 + (L.y - 15) * .28) < 3.2) & (L.y > 11.6) & (L.y < 18); L.pon(q, 'plomoF', 12 + raiz(9 - (L.x - 16.6) ** 2) * .6)
# ---------- Catedral ----------
def altK(L, on=1):  # el ángel arrodillado que ofrece un cuenco de luz
    for y0, y1, w in ((50, 53, 46), (53, 57, 52)): cil(L, 32, w, y0, y1, 'marmol', 3)
    for s in (-1, 1):
        for k, (dx, y0, y1, g) in enumerate(((26, 6, 31, 5.6), (21.4, 4, 37, 6), (16.6, 6, 42, 6.2), (12, 10, 46, 6))):
            c = 32 + s * (dx - 4 * ((L.y - y0) / (y1 - y0)) ** 2); e = raiz(1 - np.clip((L.y - (y0 + y1) / 2) / ((y1 - y0) / 2), -1, 1) ** 2)
            for d, m, t in ((.9, 'talla', 0), (0, 'marmol', None)): L.pon((np.abs(L.x - c) < g / 2 * e + d) & (L.y > y0 - d) & (L.y < y1 + d), m, 4 + k * 1.4 - np.abs(L.x - c) * .5, tono=t, dt=-.02 - .03 * (3 - k))
            L.pon((np.abs(L.x - c) < .4) & (L.y > y0 + 5) & (L.y < y1 - 3), 'talla', 5 + k * 1.4, tono=3)
        L.pon(L.linea([(32 + s * 6, 20), (32 + s * 15, 9), (32 + s * 27, 6)], 4.6), 'marmol', 12)
    u = L.x - 32; w = np.interp(L.y, [21, 27, 38, 51], [5.4, 6.8, 9.8, 15]); q = (np.abs(u) < w + 1) & (L.y > 20) & (L.y < 51); L.pon(q, 'talla', 10, tono=0)
    q = (np.abs(u) < w) & (L.y > 21) & (L.y < 51); L.pon(q, 'marmol', 12 + raiz(w * w - u * u) * .5 + .9 * np.sin(u * 1.2 + .4) * (L.y > 31))
    L.pon(L.disco(32, 14.6, 7.4, 7.6), 'talla', 14, tono=0); L.pon(L.disco(32, 14, 6.4, 6.6), 'talla', 20 + raiz(1 - ((L.x - 32) / 6.4) ** 2 - ((L.y - 14) / 6.6) ** 2) * 6)  # el pelo, más oscuro
    L.pon((L.disco(32, 16.4, 4.4, 4.6)) & (L.y > 13 + np.abs(L.x - 32) * .18), 'marmol', 26, tono=np.where(L.x > 34.4, 2, 3)); [L.pon(L.linea([(32 + s * 1.1, 16.6), (32 + s * 2.9, 16.8)], .9), 'talla', 27, tono=0) for s in (-1, 1)]; L.pon(L.caja(31.2, 19, 32.8, 19.6), 'talla', 27, tono=1)
    L.pon((np.abs(np.hypot((L.x - 32) / 8.6, (L.y - 4.4) / 2.6) - 1) < .2), 'oro', 26, tono=np.where(L.y < 4.4, 3, 2))
    for s in (-1, 1): L.pon(L.linea([(32 + s * 6, 25), (32 + s * 9.4, 33), (32 + s * 4.6, 36)], 5.2), 'talla', 20, tono=0); L.pon(L.linea([(32 + s * 6, 25), (32 + s * 9.4, 33), (32 + s * 4.6, 36)], 3.6), 'marmol', 22)
    L.pon(L.disco(32, 37.6, 8.6, 4.2) & (L.y > 35), 'oro', 26 + raiz(16 - (L.y - 36) ** 2) * .4); L.pon(L.disco(32, 35.2, 8.6, 2.5), 'oro', 28); L.pon(L.disco(32, 35.2, 6.8, 1.6), 'luna' if on else 'talla', 28, tono=3 if on else 0)
def gonK(L):  # la campana de la misa, en su yugo, con la cuerda
    for x in (5, 41): tablon(L, x - 2.4, 6, x + 2.4, 53, 'madera2', 6, 1); tablon(L, x - 5, 51, x + 5, 56, 'madera2', 8)
    tablon(L, 0, 4, 46, 10, 'madera2', 12, 2); [L.pon(L.linea([(x, 18), (x + s * 7, 10)], 2.4), 'madera', 8) for x, s in ((7, 1), (39, -1))]; [esfera(L, x, 3, 2.4, 'oro', 14) for x in (5, 41)]
    u = L.x - 23; w = np.interp(L.y, [12, 15, 20, 31, 37, 40], [3, 7.4, 9.4, 10.6, 14, 15]); q = (np.abs(u) < w) & (L.y > 12) & (L.y < 40.4); L.pon(q, 'oro', 14 + .9 * raiz(w * w - u * u)); [L.pon(q & (np.abs(L.y - y) < .7), 'oro', tono=1) for y in (19, 35)]; L.pon(q & (np.abs(u + 5.4 + (L.y - 20) * .16) < 1) & (L.y > 17) & (L.y < 33), 'oro', tono=4)
    ovalo(L, 23, 27, 4, 4.6, 'oro', 26, 1); [L.pon(L.linea([(23 + 2.8 * math.cos(a), 27 + 3.2 * math.sin(a)), (23, 27)], .8), 'oro', 28, tono=1) for a in (0, .785, 1.57, 2.36, 3.14, 3.93, 4.71, 5.5)]; esfera(L, 23, 42, 2.8, 'negro', 8)
    L.pon(L.linea([(23, 44), (24, 50), (22.4, 54)], 1.3), 'tapiz', 14, tono=3); ovalo(L, 22.4, 54, 1.8, 2.4, 'tapiz', 14, 2)
# ---------- Fortaleza ----------
def altF(L, on=1):  # la armadura vacía que todavía monta guardia
    for y0, y1, w in ((45, 49, 34), (49, 54, 42)): cil(L, 23, w, y0, y1, 'piedraF', 2)
    q = (np.abs(L.x - 23) < 13.4 + (L.y - 14) * .1 + .8 * np.sin(L.y * .4)) & (L.y > 14) & (L.y < 45); L.pon(q, 'pano', 1 + 1.1 * np.sin(L.x * .9), dt=-.16)
    for s in (-1, 1): cil(L, 23 + s * 4.4, 7, 31, 43, 'acero', 6); L.pon(L.disco(23 + s * 4.4, 35, 3.8, 2.6), 'acero', 11); L.pon(L.caja(23 + s * 4.8 - 4.4, 42, 23 + s * 4.8 + 4.4, 46), 'acero', 9)
    u = L.x - 23; q = (np.abs(u) < np.interp(L.y, [17, 22, 29, 33], [9.4, 9, 6, 8])) & (L.y > 17) & (L.y < 33); L.pon(q, 'acero', 10 + raiz(90 - u * u) * .8); L.pon(q & (np.abs(u) < .5), 'acero', 18, tono=1); L.pon(q & (np.abs(L.y - 29.4) < .8), 'oroF', 16, tono=2)
    for s in (-1, 1):
        esfera(L, 23 + s * 10, 19.4, 4.8, 'acero', 14, .9); L.pon(np.abs(np.hypot(L.x - 23 - s * 10, (L.y - 19.4) / .9) - 4.2) < .5, 'oroF', 20, tono=2); L.pon(L.linea([(23 + s * 11, 23), (23 + s * 9, 29), (23 + s * 2, 30)], 3.8), 'acero', 18)
    q = (np.abs(u) < 5.4) & (L.y > 5) & (L.y < 17) & ((L.x - 23) ** 2 / 30 + (L.y - 11) ** 2 / 40 < 1); L.pon(q, 'acero', 18 + raiz(30 - u * u)); L.pon(q & (np.abs(L.y - 11) < 1.1) & (np.abs(u) < 4.4), 'negro', 16, tono=0); L.pon(q & (np.abs(u) < .7) & (L.y > 11), 'negro', 16, tono=0); L.pon(q & (np.abs(L.y - 8.8) < .6), 'oroF', 24, tono=3)
    if on: [L.pon(L.disco(23 + s * 2.2, 11, 1, .8), 'azulF', 17, tono=4) for s in (-1, 1)]
    q = (np.abs(L.x - 25 - (5 - L.y) * .5) < 2.8 + .8 * np.sin(L.y * 1.6)) & (L.y > -1) & (L.y < 7); L.pon(q, 'azulF', 24 + 1.2 * np.sin(L.x * 1.4 + L.y))
    L.pon(L.caja(21.6, 31, 24.4, 48), 'acero', 24 - np.abs(u) * 1.6); L.pon(L.caja(17, 29.4, 29, 31.6), 'oroF', 26); L.pon(L.caja(22, 25, 24, 30), 'mader', 26); esfera(L, 23, 24.4, 2, 'oroF', 26)
def gonF(L):  # el tambor de guerra
    for x, s in ((7, -1), (37, 1)): L.pon(L.linea([(x, 8), (x + s * 2, 41)], 4), 'mader', 5); L.pon(L.linea([(x + s * 2 - 4, 42), (x + s * 2 + 4, 42)], 3), 'mader', 6)
    L.pon(L.linea([(8, 30), (36, 30)], 3), 'mader', 3); r = np.hypot(L.x - 22, (L.y - 20)); L.pon(r < 17, 'pano', 10 - np.abs(r - 15) * .8); L.pon((np.abs(r - 13.6) < .8), 'oroF', 14); L.pon(r < 12.8, 'papel', 12 + (13 - r) * .1); L.pon((np.abs(r - 9.6) < .5), 'papel', tono=1)
    for k in range(12): a = k * .5236; L.pon(L.disco(22 + 15.4 * math.cos(a), 20 + 15.4 * math.sin(a), 1.1), 'oroF', 16, tono=4)
    q = (np.abs(L.x - 22) < 5.4) & (L.y > 16) & (L.y < 27.4); L.pon(q, 'pano', 13, tono=2); [L.pon(L.caja(22 + dx - 1.3, 12.4, 22 + dx + 1.3, 17), 'pano', 13, tono=2) for dx in (-4.1, 0, 4.1)]; L.pon(L.arco(22, 4, 21, 23.4, 27.4), 'papel', 13, tono=2)  # la torre del regimiento
    for s in (-1, 1): L.pon(L.linea([(22 - s * 13, 41), (22 + s * 11, 35)], 1.9), 'mader', 20, tono=3); ovalo(L, 22 + s * 12.4, 34.6, 2.8, 2.6, 'papel', 21, 2)
def canon(L):  # el cañón del cuartel, apuntando a la derecha
    c, s = math.cos(-.1), math.sin(-.1); a = (L.x - 18) * c + (L.y - 13) * s; b = -(L.x - 18) * s + (L.y - 13) * c; w = np.interp(a, [-13, -9, 0, 12, 17, 18, 22], [5, 7.2, 6.8, 5.6, 5.4, 7, 7]); q = (np.abs(b) < w) & (a > -12) & (a < 21.6); L.pon(q, 'plomoF', 8 + raiz(w * w - b * b)); esfera(L, 5, 14.4, 2.8, 'plomoF', 10)
    for k in (-8, 1, 10): L.pon(q & (np.abs(a - k) < 1), 'oroF', 17, dt=.02)
    L.pon((((a - 21) / 1.6) ** 2 + (b / 5.6) ** 2 < 1), 'negro', 8, tono=0); L.pon(q & (np.abs(b + 3.6) < .9) & (a > -6) & (a < 16), 'plomoF', tono=4)
    L.pon(L.linea([(5, 26), (24, 20)], 4.6), 'mader', 9); [L.pon(L.disco(x, 23, r), 'mader', 16 - np.abs(np.hypot(L.x - x, L.y - 23) - r * .82) * 1.4) or L.pon(L.disco(x, 23, r * .62), 'mader', 11, tono=0) for x, r in ((19, 7),)]
    for k in range(4): d = k * .785; L.pon(L.linea([(19 - 6 * math.cos(d), 23 - 6 * math.sin(d)), (19 + 6 * math.cos(d), 23 + 6 * math.sin(d))], 1.3), 'mader', 17, tono=3)
    L.pon(L.disco(19, 23, 1.8), 'oroF', 20); L.pon(L.linea([(7, 9), (5, 5), (7, 2)], 1), 'papel', 16, tono=3)  # la mecha
def litera(L, v=0):  # camarote de dos pisos con las mantas del regimiento. v 0: tendidas · 1: arriba duerme alguien · 2: colchón pelado, un casco colgado y dos ojos debajo
    if v == 2: L.pon(L.caja(4, 37, 40, 45), 'negro', 0, tono=0); [L.pon(L.disco(x, 42, 1.5, 1.2), 'llama', 2, tono=3) or L.pon(L.caja(x - .5, 41, x + .5, 43), 'negro', 3, tono=0) for x in (24, 29)]
    for x in (3, 41): tablon(L, x - 2, 2, x + 2, 46, 'mader', 9, 1); esfera(L, x, 2.4, 2, 'mader', 12)
    for y, m, d in ((9, ('pano', 'mantaV', '')[v], v == 1), (29, ('azulF', 'pano', 'azulF')[v], v != 1)):
        tablon(L, 3, y + 5, 41, y + 10, 'mader', 7, 1); q = L.caja(5, y - 3, 39, y + 6); L.pon(q, 'papel', 8 + np.clip((L.y - y + 3) * .5, 0, 3), dt=-.05); ovalo(L, 10 if not d else 33, y - .6, 4.6, 2.8, 'papel', 13, 2)
        if not m: L.pon(q & (L.x > 16) & ((L.x % 5) < 1.4), 'azulF', 12, tono=2); continue
        x0, x1 = (16, 39.6) if not d else (5, 27); q = L.caja(x0, y - 3.4, x1, y + 7 + 0 * L.x) & (L.y < y + 6.6 + .8 * np.sin(L.x * .9)); L.pon(q, m, 12 + .8 * np.sin(L.x * .7 + L.y * .3)); L.pon(q & (np.abs(L.x - (x0 + 1.6 if not d else x1 - 1.6)) < 1.5), 'papel', 13, tono=3)
    [L.pon(L.linea([(36 if v != 1 else 3, y), (41 if v != 1 else 8, y)], 1.4), 'mader', 14, tono=3) for y in (20, 25)]
    if v == 1: ovalo(L, 17, 6.6, 10, 4.4, 'mantaV', 15, 4); L.pon(L.disco(32.4, 6.8, 3.8, 3.6), 'mantaV', 17, tono=np.where(L.x + L.y < 38, 3, 2)); [L.pon(L.caja(32.4 + s * 1.7 - .8, 6.8, 32.4 + s * 1.7 + .8, 7.7), 'negro', 24, tono=0) for s in (-1, 1)]; L.pon((np.abs(L.x - 33) < 4.4 - np.clip(4.8 - L.y, 0, 5) * .8) & (L.y > .6) & (L.y < 5), 'pano', 22); L.pon(L.disco(36.6, 2, 1.4), 'papel', 24, tono=3); L.pon(L.linea([(24, 13), (24.6, 20)], 2.2), 'mantaV', 19); ovalo(L, 24.8, 20.6, 1.9, 1.7, 'mantaV', 20, 2)
    if v == 2: esfera(L, 41, 9, 4.4, 'plomoF', 18); L.pon(L.caja(36, 10.4, 46, 12), 'plomoF', 20, tono=3); L.pon(L.caja(40.4, 4, 41.6, 10), 'pano', 24, tono=2)
def mapa(L):  # la mesa de guerra: el mapa del castillo, banderines y un candil
    for x in (7, 89): tablon(L, x - 3, 24, x + 3, 42, 'mader', 4)
    tablon(L, 0, 8, 96, 28, 'mader', 8, 2); tablon(L, 1, 26, 95, 32, 'mader', 10); q = (L.x > 7 + .6 * np.sin(L.y)) & (L.x < 83 + .8 * np.sin(L.y * .9)) & (L.y > 9.6 + .4 * np.sin(L.x * .3)) & (L.y < 25.6 + .5 * np.sin(L.x * .4)); L.pon(q, 'papel', 11, tono=2)
    L.pon(q & (ruido(L.x.shape[1], L.x.shape[0], 34, 8) > .62), 'mantaV', 11, tono=3); L.pon(q & (np.abs(L.y - 18 - 3 * np.sin(L.x * .13)) < 1.1) & (L.x < 60), 'azulF', 11, tono=2)
    for k in range(9): x = 14 + k * 5.4; L.pon(L.disco(x, 14.4 + 2 * math.sin(k * 1.2), .8), 'pano', 12, tono=2)
    q2 = L.caja(64, 12, 77, 23); L.pon(q2, 'piedraF', 13, tono=2); L.pon(L.caja(66.6, 14.6, 74.4, 20.6), 'papel', 13, tono=1); [L.pon(L.disco(x, y, 1.9), 'piedraF', 15, tono=3) for x in (64, 77) for y in (12, 23)]
    for x, y, m in ((18, 14, 'pano'), (33, 20, 'azulF'), (52, 13, 'pano'), (70, 17, 'pano')): L.pon(L.linea([(x, y), (x, y - 9)], .9), 'mader', 18, tono=3); L.pon((L.x > x) & (L.x < x + 6 - np.abs(L.y - y + 6.6) * 1.6) & (np.abs(L.y - y + 6.6) < 2.4), m, 18, tono=2)
    cil(L, 89, 6, 6, 12, 'oroF', 14); llama(L, 89, 6.4, 6, 22); L.pon(L.linea([(26, 24), (38, 27)], 1.6), 'mader', 14, tono=3); esfera(L, 84, 12, 2, 'plomoF', 14)
def saco(L):  # parapeto de sacos de arena
    for k, (x, y) in enumerate(((7, 16), (18, 16.6), (29, 16), (40, 16.6), (12, 10), (23, 10.6), (34, 10), (18, 4.8), (29, 5))): ovalo(L, x, y, 6.6, 3.8, 'lona', 4 + k * .8, 4); L.pon(L.linea([(x - 5.6, y - .6), (x - 4, y + 1)], .8), 'lona', 14, tono=0)
def plano(L):  # el plano que nadie tenía que ver: adentro del Cabo hay alguien
    for x in (6, 50): tablon(L, x - 3, 24, x + 3, 39, 'mader', 4)
    tablon(L, 0, 10, 56, 27, 'mader', 8, 2); tablon(L, 1, 25, 55, 30, 'mader', 10); q = L.caja(5, 7, 46, 25); L.pon(q, 'azulF', 11, tono=1); L.pon(q & ((L.x % 5 < .5) | (L.y % 5 < .5)), 'azulF', 11, tono=2)
    for a, b, c, d in ((16, 10, 16, 23), (32, 10, 32, 23), (16, 23, 32, 23), (16, 11, 32, 11), (19, 8, 19, 11), (24, 8, 24, 11), (29, 8, 29, 11)): L.pon(L.linea([(a, b), (c, d)], 1), 'azulF', 12, tono=4)
    for s in (-1, 1): L.pon(np.abs(np.hypot(L.x - 24 - s * 4, L.y - 14.6) - 1.8) < .5, 'azulF', 12, tono=4)
    L.pon(np.abs(np.hypot(L.x - 24, L.y - 18.4) - 1.5) < .5, 'papel', 12, tono=4); L.pon(L.linea([(24, 20), (24, 22.4)], 1), 'papel', 12, tono=4); L.pon(L.linea([(26, 18), (38, 14)], .8), 'pano', 13, tono=2); [L.pon(L.linea([(37, y), (44, y)], .9), 'azulF', 12, tono=4) for y in (12, 15, 18)]
    ovalo(L, 47, 8, 3, 2.4, 'plomoF', 14, 2); L.pon(L.linea([(8, 26), (20, 28)], 1.6), 'mader', 15, tono=3); cil(L, 52, 5, 8, 15, 'papel', 14); llama(L, 52, 8, 5, 24)
def osito(L):  # el peluche del Cabo
    for s in (-1, 1): ovalo(L, 9 + s * 5, 18, 3, 2.6, 'mader', 9, 3); ovalo(L, 9 + s * 4.6, 3.4, 2.4, 2.4, 'mader', 6, 2); ovalo(L, 9 + s * 5.6, 12, 2.2, 3.4, 'mader', 9, 2)
    ovalo(L, 9, 14.4, 5, 5.4, 'mader', 7, 4); ovalo(L, 9, 15, 3, 3.4, 'papel', 12, 1, dt=-.1); ovalo(L, 9, 6.4, 5.4, 4.8, 'mader', 12, 4); ovalo(L, 9, 8, 2.6, 2, 'papel', 18, 1); L.pon(L.disco(9, 7.2, .9), 'negro', 20, tono=0); L.pon(L.disco(6.8, 5.6, .8), 'negro', 20, tono=0); L.pon(L.linea([(10.4, 4.8), (12, 6.4)], .7) | L.linea([(12, 4.8), (10.4, 6.4)], .7), 'negro', 20, tono=0); L.pon(L.caja(5.4, 10.4, 12.6, 12), 'pano', 18, tono=2)
# ---------- Infierno ----------
def altI(L, on=0):  # el postre de la casa: la campana de plata se abre cuando lo tomas
    ovalo(L, 23, 42, 13, 3.6, 'cobre', 3, 1); cil(L, 23, 7, 30, 42, 'cobre', 5); esfera(L, 23, 35, 4.6, 'cobre', 7, .7); L.pon(L.disco(23, 29, 22, 5.6), 'plata', 12); L.pon(L.disco(23, 27.6, 22, 5.2), 'plata', 14 - np.abs(np.hypot((L.x - 23) / 22, (L.y - 27.6) / 5.2) - .92) * 8)
    if on: L.pon(L.disco(23, 27.6, 10, 2.6), 'trapo', 15, tono=3); [L.pon(L.disco(x, y, r), 'flan', 17, tono=2) for x, y, r in ((18, 28, 1.3), (27, 27, 1), (23, 29, .8))]; L.pon(L.linea([(32, 26), (40, 28)], 1.3), 'plata', 18, tono=4); return
    q = L.disco(23, 27, 17.6, 19) & (L.y < 28 + 2.6 * raiz(1 - ((L.x - 23) / 17.6) ** 2)); L.pon(q, 'plata', 15 + 14 * raiz(1 - ((L.x - 23) / 17.6) ** 2 - ((L.y - 27) / 19) ** 2)); L.pon(q & (np.abs(L.y - 26.4 - 2.6 * raiz(1 - ((L.x - 23) / 17.6) ** 2)) < 1), 'cobre', 30, tono=3)
    L.pon(L.linea([(11.4, 22), (13, 15), (17, 11)], 1.8), 'plata', 31, tono=4); L.pon(L.linea([(34, 22), (33, 16)], 1.4), 'brasa', 31, tono=3); esfera(L, 23, 5.6, 3, 'cobre', 30); L.pon(L.caja(21.6, 7.4, 24.4, 9.6), 'cobre', 30, tono=1)
def gonI(L):  # el timbre del mesón: al tocarlo salen los comensales
    tablon(L, 1, 22, 41, 35, 'mesa', 4, 2); tablon(L, 0, 18, 42, 23, 'mesa', 9); L.pon(L.caja(4, 25, 38, 33), 'mesa', 3, tono=1); [L.pon(L.caja(x, 25.4, x + 7, 32), 'papel' if k != 1 else 'mantel', 8, tono=2) or [L.pon(L.linea([(x + 1.4, y), (x + 5.4, y)], .7), 'mesa', 9, tono=1) for y in (27, 29, 30.6)] for k, x in enumerate((6, 17, 29))]
    ovalo(L, 21, 18.6, 16, 3.4, 'hierro', 11, 2); q = L.disco(21, 17, 13.4, 12.6) & (L.y < 18); L.pon(q, 'cobre', 14 + 11 * raiz(1 - ((L.x - 21) / 13.4) ** 2 - ((L.y - 17) / 12.6) ** 2)); L.pon(q & (np.abs(L.y - 16.4) < .8), 'cobre', tono=1); L.pon(L.linea([(12, 13), (14, 8.6), (17, 6.8)], 1.8), 'cobre', 26, tono=4); cil(L, 21, 4, 2.4, 5.4, 'hierro', 26); ovalo(L, 21, 2, 3.2, 1.6, 'plata', 28, 1)
def cocinita(L):  # la cocina a leña de la abuela, con la tetera al fuego
    tablon(L, 2, 14, 38, 38, 'azulejo', 5); [L.pon(L.caja(3 + k * 7, 15 + j * 6, 9.4 + k * 7, 20.4 + j * 6), 'azulejo', 6, tono=2 + (k + j) % 2) for k in range(5) for j in range(4)]; tablon(L, 0, 11, 40, 16, 'hierro', 10); L.pon(L.arco(14, 14, 20, 26, 35), 'hierro', 8); L.pon(L.arco(14, 11, 22, 27, 34.4), 'negro', 2, tono=0)
    for k, (x, h) in enumerate(((10.4, 7), (14, 10), (17.4, 6))): llama(L, x, 34, h, 12, 'brasa')
    tablon(L, 24, 20, 36, 28, 'hierro', 8); L.pon(L.linea([(27, 22.6), (33, 22.6)], 1.2), 'cobre', 13, tono=3); tablon(L, 24, 30, 36, 35, 'hierro', 8); cil(L, 34, 5, -1, 12, 'hierro', 12)
    ovalo(L, 14, 8, 6.4, 4.8, 'cobre', 14, 5); L.pon(L.linea([(19, 8.6), (23, 4.6)], 2), 'cobre', 16, tono=3); L.pon((np.abs(np.hypot((L.x - 14) / 5, (L.y - 4.4) / 4.2) - 1) < .2) & (L.y < 4.4), 'hierro', 18, tono=2); esfera(L, 14, 3.6, 1.2, 'cobre', 18)
def mecedora(L):  # la mecedora, con el tejido a medias
    L.pon((np.abs(np.hypot((L.x - 14) / 13, (L.y - 26) / 8) - 1) < .16) & (L.y > 29), 'mesa', 6); [L.pon(L.linea([(x, 24), (x + d, 32)], 2.2), 'mesa', 5) for x, d in ((5, -.6), (23, .6))]; tablon(L, 3, 20, 25, 25, 'mesa', 8)
    for x in (4.6, 23.4): L.pon(L.linea([(x, 1.6), (x, 24)], 2.6), 'mesa', 9); esfera(L, x, 1.8, 1.7, 'mesa', 11)
    [L.pon(L.linea([(x, 5), (x, 20)], 1.4), 'mesa', 7, tono=2) for x in (9, 14, 19)]; tablon(L, 4, 3, 24, 7, 'mesa', 11); q = L.caja(6, 9, 22, 24) & (L.y < 22.6 + 1.4 * np.sin(L.x * .8)); L.pon(q, 'tejido', 12 + .8 * np.sin(L.x * 1.6), tono=None); L.pon(q & ((L.y - 9) % 5 < 1.8), 'tejido', 13, tono=3)
    [L.pon(L.linea([(0, y), (8, y)], 2.2) if s < 0 else L.linea([(20, y), (28, y)], 2.2), 'mesa', 14) for s, y in ((-1, 15), (1, 15))]; esfera(L, 24.4, 28.6, 3.2, 'tejido', 12); L.pon(L.linea([(21, 24), (27, 31)], .9) | L.linea([(27, 24.6), (21.6, 31)], .9), 'plata', 18, tono=3)
def retrato(L):  # la abuela Tizón, colgada en el muro
    tablon(L, 0, 2, 24, 29, 'cobre', 6); [esfera(L, x, y, 1.6, 'cobre', 9) for x in (2, 22) for y in (4, 27)]; L.pon(L.caja(3, 5, 21, 26), 'mantel', 3, tono=1); L.pon(L.disco(12, 28, 9, 9) & L.caja(3, 5, 21, 26), 'trapo', 6 + .6 * np.sin(L.x * 2)); esfera(L, 12, 15, 5.4, 'piel', 8, 1.06)
    [L.pon(L.linea([(12 + s * 4, 11), (12 + s * 6.4, 7.6), (12 + s * 5.6, 5.8)], 1.8), 'huesoC', 12, tono=3) for s in (-1, 1)]; L.pon(L.disco(12, 9.6, 4.4, 2.6), 'plata', 14, tono=3); esfera(L, 12, 7, 2.4, 'plata', 14)
    for s in (-1, 1): L.pon(np.abs(np.hypot(L.x - 12 - s * 2.3, L.y - 14.6) - 1.7) < .42, 'oroF', 18, tono=3); L.pon(L.disco(12 + s * 2.3, 14.8, .6), 'negro', 18, tono=0)
    L.pon(L.linea([(9.6, 18), (12, 18.8), (14.4, 18)], .8), 'negro', 18, tono=0)
def pizarra(L):  # el menú de hoy: el plato eres tú
    for x, d in ((7, -3), (25, 3)): L.pon(L.linea([(x, 26), (x + d, 39)], 2.6), 'mesa', 4)
    tablon(L, 2, 3, 30, 33, 'mesa', 7, 1); L.pon(L.caja(4.6, 5.6, 27.4, 30.4), 'pizarra', 4, tono=1); L.pon(L.caja(4.6, 5.6, 27.4, 30.4) & (np.abs(L.x * .5 + L.y - 26) < 3), 'pizarra', 4, tono=2)
    T_ = lambda q, t=3: L.pon(q, 'trapo', 5, tono=t); T_(L.linea([(8, 8.4), (11, 8.4)], 1) | L.linea([(13, 8.4), (19, 8.4)], 1) | L.linea([(21, 8.4), (24, 8.4)], 1))
    T_((np.abs(np.hypot((L.x - 16) / 8, (L.y - 21) / 5.4) - 1) < .15) & (L.y > 21) | L.linea([(7, 21), (25, 21)], 1)); T_((np.abs(np.hypot(L.x - 16, L.y - 16.4) - 3.8) < .55) & (L.y < 20.4)); [T_(L.disco(16 + s * 1.5, 16.6, .75), 4) for s in (-1, 1)]
    [T_(L.linea([(16 + s * 4, 19.6), (16 + s * 6.6, 17.4)], .9)) for s in (-1, 1)]; [T_(np.abs(L.x - x - .9 * np.sin(L.y * 1.5)) < .45, 2) if False else T_((np.abs(L.x - x - .9 * np.sin(L.y * 1.5)) < .5) & (L.y > 11) & (L.y < 15), 2) for x in (8.4, 23.6)]
    L.pon(L.linea([(13, 28.4), (19, 28.4)], 1), 'flan', 5, tono=3); L.pon(L.linea([(5, 32), (9, 32)], 1.6), 'trapo', 12, tono=3)
# ---------- quien ofrece los tratos: capucha con forma de corazón, guantes blancos y una taza servida para ti ----------
def coraz(L, x, y, k): a = np.hypot(np.abs(L.x - x) - 4.9 * k, L.y - y) < 6 * k; return a | ((np.abs(L.x - x) < (y + 13.6 * k - L.y) * .93) & (L.y > y + 2.2 * k)) | ((np.abs(L.x - x) < 4 * k) & (np.abs(L.y - y - 2 * k) < 3 * k))
def cordial(L, f=0):  # f: 0 quieto · 1 pestañea · 2 late el frasco · 3 te ofrece la mano
    cx = 25; u = L.x - cx; w = np.interp(L.y, [20, 23, 28, 42], [5, 10.4, 13.6, 15.4]); q = (np.abs(u) < w) & (L.y > 20) & (L.y < 42); L.pon(q, 'capa', 4 + raiz(w * w - u * u) * .7 + 1.1 * np.sin(u * .95) * (L.y > 26))
    q = (np.abs(u) < (33 - L.y) * .5) & (L.y > 22) & (L.y < 33); L.pon(q, 'trapo', 16, tono=np.where(u < 1, 3, 2)); [L.pon(L.disco(cx, y, .7), 'negro', 17, tono=1) for y in (28, 31)]
    h = coraz(L, cx, 9.4, .98); L.pon(h, 'capa', 20 + 3 * raiz(1 - (np.hypot(np.abs(u) - 4.6, L.y - 9) / 8) ** 2) + np.clip(L.y - 14, 0, 6) * .3); L.pon(coraz(L, cx, 10.4, .72), 'capa', 21, tono=0); L.pon(coraz(L, cx, 10.7, .62), 'negro', 14, tono=0)
    L.pon(L.linea([(cx, 4.4), (cx, 7)], .8), 'capa', 22, tono=1)
    for s in (-1, 1):
        x = cx + s * 2.7
        if f == 1: L.pon(L.linea([(x - 1.1, 12), (x + 1.1, 12)], .9), 'luna', 24, tono=2)
        elif f == 3: L.pon(L.linea([(x - 1.4, 12.4), (x, 10.8), (x + 1.4, 12.4)], .95), 'luna', 24, tono=3)
        else: L.pon(L.disco(x, 11.6, 1.15, 1.9), 'luna', 24, tono=3)
    L.pon(L.linea([(cx - 1.9, 15), (cx - .8, 15.9), (cx + .8, 15.9), (cx + 1.9, 15)], .8), 'luna', 24, tono=2)
    for s in (-1, 1): L.pon((np.abs(L.y - 24) < 2.6 * np.clip(s * u / 5, 0, 1) + .4) & (s * u > 0) & (s * u < 5), 'negro', 26, tono=np.where(L.y < 23.6, 3, 2))
    L.pon(L.caja(cx - 1.2, 22.8, cx + 1.2, 25.2), 'negro', 27, tono=4)
    y0 = 40; q = (np.abs(u) < 22.6 - np.clip(L.y - y0, 0, 9) * -.06) & (L.y > y0) & (L.y < 50.4 + 1.3 * np.sin(L.x * .62)); L.pon(q, 'trapo', 20 + 1.2 * np.sin(L.x * .62) + raiz(500 - u * u) * .12, dt=-.1); L.pon(q & (L.y > 48 + 1.3 * np.sin(L.x * .62)), 'capa', 22 + 1.2 * np.sin(L.x * .62), tono=3)
    L.pon(L.disco(cx, y0, 22.8, 5.4), 'trapo', 24, tono=3); L.pon((np.abs(np.hypot(u / 22.8, (L.y - y0) / 5.4) - .84) < .035), 'capa', 24, tono=3)
    ovalo(L, 9.4, 35.4, 5, 4.4, 'plata', 26, 5); L.pon(L.linea([(5.4, 36.4), (2, 32.4)], 1.9), 'plata', 28, tono=3); L.pon((np.abs(np.hypot(L.x - 14.6, L.y - 35.4) - 2.3) < .55) & (L.x > 14), 'plata', 28, tono=2); L.pon(L.disco(9.4, 31.4, 2.6, 1.1), 'plata', 32, tono=2); esfera(L, 9.4, 30, 1.1, 'oro', 33)
    L.pon(L.disco(21, 42.6, 4.6, 1.6), 'plata', 26, tono=3); L.pon((np.abs(L.x - 21) < 3) & (L.y > 38.6) & (L.y < 42.6), 'capa', 28, tono=np.where(L.x < 20.6, 3, 2)); L.pon(L.disco(21, 38.8, 3, 1.1), 'mader', 29, tono=2); L.pon((np.abs(np.hypot(L.x - 24.4, L.y - 40.4) - 1.4) < .45), 'capa', 28, tono=2)
    x, b = 38, 42; q = ((np.abs(L.x - x) < 5) & (L.y > b - 12) & (L.y < b)) | L.disco(x, b, 5, 1.6); L.pon(q, 'capa', 27, tono=0); L.pon(q & ((L.x < x - 3.8) | (L.y > b + .4)), 'azulF', 28, tono=3); L.pon(q & (L.x > x + 3.9), 'azulF', 28, tono=2)
    k = .4 if f == 2 else .33; L.pon(coraz(L, x, b - 7.6, k + .07), 'capa', 28, tono=2); L.pon(coraz(L, x, b - 7.6, k), 'pano', 29, tono=np.where(L.y < b - 7.4, 3, 2)); L.pon(L.disco(x - 1.6, b - 8.6, .8), 'pano', 30, tono=4); L.pon(L.linea([(x - 2.6, b - 10.6), (x - 2.6, b - 4)], .9), 'plata', 31, tono=4)
    L.pon(L.caja(x - 4.6, b - 15, x + 4.6, b - 11.6), 'mader', 30, dt=.04); L.pon(L.caja(x - 5.2, b - 12.6, x + 5.2, b - 11.4), 'oro', 31, tono=2)
    guante = lambda x, y, dx=0: (L.pon(L.disco(x, y, 3, 2.6), 'trapo', 34 + raiz(1 - ((L.x - x) / 3) ** 2 - ((L.y - y) / 2.6) ** 2) * 2), L.pon(L.linea([(x - 1.6, y + 1.6), (x - 1.6 + dx, y + 2.8)], 1.1), 'trapo', 35, tono=3), L.pon(L.linea([(x + .8, y + 1.6), (x + .8 + dx, y + 3)], 1.1), 'trapo', 35, tono=3))
    guante(x - .4, b - 16.6)
    if f == 3: L.pon(L.linea([(15, 31), (20, 34)], 5), 'capa', 32); guante(24, 35.4, .6)
    else: L.pon(L.linea([(13.4, 30), (15.4, 34)], 5), 'capa', 32); guante(16.4, 36.4)
def espejo(L, on=0):  # el espejo de Kiki a medio tapar; on: quien se asoma no eres tú
    for x in (6, 30): tablon(L, x - 3, 46, x + 3, 53, 'oro', 6)
    L.pon(L.arco(18, 32, 1, 19, 49), 'oro', 9); L.pon(L.arco(18, 28, 3.4, 19.6, 47), 'oro', 7, tono=1); v = L.arco(18, 25, 5.4, 20, 45); L.pon(v, 'cielo', 2, tono=np.clip(np.floor((L.y - 2) / 11), 1, 4)); L.pon(v & ((np.abs(L.x + L.y * .5 - 21) < 1.7) | (np.abs(L.x + L.y * .5 - 26) < .7)), 'luna', 2, tono=0)
    if on:
        m = v & ((np.hypot((L.x - 14) / 6.4, (L.y - 27) / 5.6) < 1) | ((np.abs(np.abs(L.x - 14) - 4.4) < (L.y - 17.4) * .42) & (L.y < 26)) | ((np.abs(L.x - 14) < 4 + (L.y - 32) * .24) & (L.y > 31))); L.pon(m, 'negro', 3, tono=1); [L.pon(L.disco(14 + s * 2.6, 27, 1.3, 1.7), 'ambar', 4, tono=3) or L.pon(L.caja(14 + s * 2.6 - .4, 26, 14 + s * 2.6 + .4, 28.4), 'negro', 5, tono=0) for s in (-1, 1)]; L.pon(L.linea([(12, 30), (13, 30.8), (14, 30.2), (15, 30.8), (16, 30)], .7), 'ambar', 4, tono=3)
    for a in (0, 1): esfera(L, 3 + a * 30, 20, 2, 'oro', 13)
    esfera(L, 18, 2.4, 2.6, 'oro', 14); e = 20 + (L.y - 2) * .16 + 1.4 * np.sin(L.y * .42); q = (L.x > e) & (L.x < 35.4) & (L.y > 1.4 + np.abs(L.x - 20) * .72 - (L.x > 32) * 0) & (L.y < 51 + 1.6 * np.sin(L.x * .9)); L.pon(q, 'tapiz', 16 + 1.5 * np.sin(L.x * 1.1 + L.y * .05)); L.pon(q & (L.y > 48.6), 'oro', 18, tono=2)
# ---------- la salida: un sello tallado en el piso, igual en las cuatro, con el signo de quien manda ahí ----------
def sello(L, que):
    x, y = (L.x - 44) / 42, (L.y - 26) / 24; r = np.hypot(x, y); a = np.arctan2(y, x); q = (np.abs(r - .96) < .022) | (np.abs(r - .8) < .018) | (np.abs(r - .46) < .02); d = (a / math.tau * 24) % 1
    q |= (r > .83) & (r < .93) & (np.abs(d - .5) < .12); q |= (r > .5) & (r < .76) & (np.abs((a / math.tau * 8 + .5) % 1 - .5) * r < .012); q |= np.abs(np.hypot(((a / math.tau * 8) % 1 - .5) * r * .78, r - .63) - .055) < .014
    X, Y = L.x - 44, (L.y - 26) * 1.55
    if que == 'c': q |= (np.abs(np.hypot(X, Y + 2) - 8) < .9) & (Y < 6) | (np.hypot(np.abs(X) - 3.4, Y + 1.6) < 2.2) | ((np.abs(X) < 4.6) & (Y > 5) & (Y < 9.4) & (np.abs((X + .8) % 3 - 1.5) > .6))
    if que == 'k': q |= (np.abs(np.hypot(X, Y - 1) - 7) < .9) | ((np.abs(np.abs(X) - 5) < (Y + 13) * .4) & (Y > -13) & (Y < -4.4)) | (np.hypot(np.abs(X) - 2.8, Y) < 1.5) | ((np.abs(X) < 1) & (np.abs(Y - 3.4) < 1))
    if que == 'f': q |= ((np.abs(X) < 6.4) & (Y > -4) & (Y < 9) & ~((np.abs(X) < 2) & (Y > 3))) | ((Y > -10) & (Y < -5) & (np.abs((X + 1.6) % 4.8 - 1.6) < 1.5) & (np.abs(X) < 6.4))
    if que == 'i': q |= (np.abs(np.hypot((X) / 6.4, (Y - 2) / 7) - 1) < .16) & (Y > -2) | (np.abs(X - np.sin(Y * .5) * 1.6) < np.clip((Y + 12) * .34, 0, 2.6)) & (Y > -12) & (Y < 5)
    return q & (r < 1)
# ---------- los suelos: el ruedo del desafío, uno por etapa, y la alfombra que Cordial lleva a todas partes ----------
def ruedo(que):
    L = Lienzo(216, 124, claro=True); X, Y = L.x - 108, (L.y - 62) / .55; r = np.hypot(X, Y); a = np.arctan2(Y, X); alfa = np.full(L.x.shape, 255); nz = ruido(L.x.shape[1], L.x.shape[0], 26, 5) * .6 + ruido(L.x.shape[1], L.x.shape[0], 9, 8) * .4
    if que == 'c':  # un corro de calaveras que miran para adentro
        for k in range(18):
            t = k / 18 * math.tau; x, y = 108 + 96 * math.cos(t), 60 + 52 * math.sin(t); t2 = (k + .5) / 18 * math.tau; x2, y2 = 108 + 97 * math.cos(t2), 61 + 53 * math.sin(t2); d = np.array([-math.sin(t2), .55 * math.cos(t2)]); d = d / np.hypot(*d) * 5.4
            L.pon(L.linea([(x2 - d[0], y2 - d[1]), (x2 + d[0], y2 + d[1])], 2), 'huesoC', 2, dt=-.16); [L.pon(L.disco(x2 + s * d[0], y2 + s * d[1], 1.9, 1.6), 'huesoC', 3, dt=-.12) for s in (-1, 1)]
        for k in sorted(range(18), key=lambda k: math.sin(k / 18 * math.tau)): t = k / 18 * math.tau; craneo(L, 108 + 96 * math.cos(t), 58 + 52 * math.sin(t), 4.6, alt=6)
    if que == 'k':  # el rosetón: la luz de un vitral tirada en el piso
        g = (a / math.tau * 12 + 12) % 1; k = np.floor((a / math.tau * 12 + 12)) % 3; cols = ('rojo', 'ambar', 'azul'); q = r < 100
        for i, m in enumerate(cols): L.pon(q & (r > 54) & (k == i) & (np.hypot((g - .5) * r * .52, r - 76) < 17), m, 1, tono=2); L.pon(q & (r > 24) & (r < 50) & ((np.floor(a / math.tau * 6 + 6) % 3) == i) & (np.abs((a / math.tau * 6 + 6) % 1 - .5) < .42), cols[(i + 1) % 3], 1, tono=2)
        L.pon(r < 19, 'lila', 1, tono=3); L.pon((r > 94) & (r < 99), 'ambar', 1, tono=2); h = np.abs(g - .0) * r; L.pon((r > 60) & (r < 92) & (np.hypot(np.minimum(g, 1 - g) * r * .52, r - 90) < 4), 'verde', 1, tono=3); alfa[:] = 118
    if que == 'f':  # la diana: el blanco eres tú
        for r0, r1, m, t in ((0, 13, 'pano', 2), (13, 32, 'papel', 1), (32, 52, 'pano', 1), (52, 76, 'papel', 1), (76, 98, 'pano', 1)): L.pon((r >= r0) & (r < r1), m, 1, tono=t)
        for r0 in (13, 32, 52, 76, 97): L.pon(np.abs(r - r0) < .9, 'papel', 1, tono=2)
        L.v &= ~((nz > .63) | ((np.abs(L.x % 32 - .5) < .5) | (np.abs(L.y % 32 - .5) < .5))); alfa[:] = 150
    if que == 'i':  # un plato para gigantes, con sus cubiertos
        L.pon(r < 100, 'trapo', 1, tono=1); L.pon((r > 92) & (r < 100), 'trapo', 1, tono=2); L.pon((r > 97.6) & (r < 100), 'trapo', 1, tono=3); L.pon((r > 66) & (r < 69), 'trapo', 1, tono=0); L.pon((r > 62) & (r < 66), 'trapo', 1, tono=2); L.pon((r > 80) & (r < 85) & (np.abs((a / math.tau * 30) % 1 - .5) < .3), 'mantel', 1, tono=3); L.pon((np.abs(r - 89) < .8) | (np.abs(r - 76) < .7), 'mantel', 1, tono=2)
        L.pon((r < 60) & ((X + Y * .8 < -22) & (r > 48)), 'trapo', 1, tono=2); L.pon((r < 58) & (nz > .66), 'mantel', 1, tono=2); alfa[:] = 168
    L.d[:] = L.d; o = L.sale(k=.16, sombra=1); m = alfa.reshape(124, Z, 216, Z).mean((1, 3)); o[..., 3] = np.where(o[..., 3] > 0, m, 0).astype(np.uint8); return o
def cubiertos():  # el tenedor y el cuchillo que acompañan al plato
    L = Lienzo(44, 92, claro=True)
    for x in (4, 8, 12, 16): L.pon(L.caja(x - 1.1, 2, x + 1.1, 22), 'plata', 2, dt=-.1)
    L.pon(L.disco(10, 24, 7.4, 6), 'plata', 2 + .1 * L.x, dt=-.1); L.pon(L.caja(8.4, 26, 11.6, 88), 'plata', 2 + raiz(3 - (L.x - 10) ** 2), dt=-.1); L.pon(L.disco(10, 84, 2.8, 6), 'plata', 3, dt=-.06)
    q = (L.x > 30) & (L.x < 37.4 - np.clip(10 - L.y, 0, 9) * .55) & (L.y > 2) & (L.y < 48); L.pon(q, 'plata', 2 + (L.x - 30) * .3, dt=-.1); L.pon(L.caja(31, 48, 35, 88), 'mesa', 3 + raiz(4 - (L.x - 33) ** 2)); L.pon(L.disco(33, 87, 2.6, 3), 'mesa', 4); [L.pon(L.disco(33, y, .8), 'cobre', 6, tono=3) for y in (56, 66, 76)]
    o = L.sale(k=.14, sombra=1); o[..., 3] = np.where(o[..., 3] > 0, 190, 0); return o
def tapete():  # la alfombra de Cordial: un corazón con flecos
    L = Lienzo(150, 84, claro=True); X, Y = (L.x - 75) / 5.9, (L.y - 26) / 3.2; ct = lambda k: (np.hypot(np.abs(X) - 5 * k, Y) < 6.2 * k) | ((np.abs(X) < (15.4 * k - Y) * .84) & (Y > 1.6 * k)) | ((np.abs(X) < 4 * k) & (np.abs(Y - 2 * k) < 4 * k))
    L.pon(ct(1.06) & (np.sin(np.arctan2(Y - 3, X) * 46) > -.2), 'flan', 0, tono=2); L.pon(ct(1), 'capa', 1, tono=1); L.pon(ct(.92), 'flan', 1, tono=2); L.pon(ct(.875), 'capa', 1, tono=2); L.pon(ct(.66), 'capa', 1, tono=1); L.pon(ct(.6), 'capa', 1, tono=2)
    q = ct(.86) & ~ct(.68); L.pon(q & (np.abs((np.arctan2(Y - 3, X) / math.tau * 26) % 1 - .5) < .16), 'flan', 1, tono=3); L.pon(ct(.58) & (np.abs(np.sin(L.x * .42) * np.sin(L.y * .74)) > .93), 'capa', 1, tono=3); o = L.sale(k=.1, sombra=1); return o
PZ = {'altC': (50, 40, altC), 'altC1': (50, 40, lambda L: altC(L, 0)), 'altK1': (64, 57, lambda L: altK(L, 0)), 'altF1': (46, 54, lambda L: altF(L, 0)), 'gonC': (52, 51, gonC), 'cama': (50, 30, cama), 'velador': (22, 28, velador), 'tendal': (64, 39, tendal), 'altK': (64, 57, altK), 'gonK': (46, 57, gonK), 'altF': (46, 54, altF), 'gonF': (44, 44, gonF), 'canon': (40, 31, canon), 'litera': (44, 47, litera), 'mapa': (96, 42, mapa),
 'saco': (47, 21, saco), 'plano': (56, 39, plano), 'osito': (18, 21, osito), 'altI': (46, 46, altI), 'altI1': (46, 46, lambda L: altI(L, 1)), 'gonI': (42, 36, gonI), 'cocinita': (40, 38, cocinita), 'mecedora': (28, 35, mecedora), 'retrato': (24, 30, retrato), 'pizarra': (32, 40, pizarra), 'espejo': (37, 54, espejo), 'espejo1': (37, 54, lambda L: espejo(L, 1)), 'litera1': (44, 47, lambda L: litera(L, 1)), 'litera2': (46, 47, lambda L: litera(L, 2)), 'tendal1': (64, 39, lambda L: tendal(L, 1)), 'lapida': (18, 21, lapida), 'lapida1': (18, 21, lambda L: lapida(L, 1)), 'lapida2': (18, 21, lambda L: lapida(L, 2)), 'tierra': (26, 25, tierra), **{'cordial' + (str(f) if f else ''): (50, 53, lambda L, f=f: cordial(L, f)) for f in range(4)}}
TINTA = {'C': (20, 14, 20), 'K': (18, 14, 34), 'F': (24, 17, 36), 'I': (12, 6, 10)}; DE = dict(litera1='F', litera2='F', tendal1='C', lapida='C', lapida1='C', lapida2='C', tierra='C', cama='C', velador='C', tendal='C', canon='F', litera='F', mapa='F', saco='F', plano='F', osito='F', cocinita='I', mecedora='I', retrato='I', altI1='I', pizarra='I', espejo='K', espejo1='K', cordial='C', cordial1='C', cordial2='C', cordial3='C')
if __name__ == '__main__':
    x = y = alto = 0; AN = 320; o = Image.new('RGBA', (AN, 600)); tabla = {}
    for n, (w, h, fn) in PZ.items():
        L = Lienzo(w, h, claro=True); fn(L); a = L.sale(sombra=2); a = np.pad(a, ((1, 1), (1, 1), (0, 0))); s = a[..., 3] > 0; p = np.pad(s, 1); b = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~s; a[b] = (*TINTA[DE.get(n) or n[3]], 255)
        if x + w + 2 > AN: x = 0; y += alto; alto = 0
        o.paste(Image.fromarray(a), (x, y)); tabla[n] = [x, y, w + 2, h + 2]; x += w + 2; alto = max(alto, h + 2)
    y += alto; x = 0
    for k, (off, on) in {'c': ('12181a', '9dffc0'), 'k': ('12122e', 'ffd98a'), 'f': ('1f2142', '9fd0ff'), 'i': ('0a0406', 'ff9a3a')}.items():  # apagado: el surco; prendido: la misma línea con luz
        L = Lienzo(88, 52); q = sello(L, k); m = q.reshape(52, Z, 88, Z).mean((1, 3)); z = np.zeros((52, 88, 4), np.uint8); z[m > .3, :3] = [int(off[i:i + 2], 16) for i in (0, 2, 4)]; z[m > .3, 3] = 255; z2 = z.copy(); z2[m > .3, :3] = [int(on[i:i + 2], 16) for i in (0, 2, 4)]
        for j, c in enumerate((z, z2)):
            if x + 88 > AN: x = 0; y += 52
            o.paste(Image.fromarray(c), (x, y)); tabla['sello' + k + ('1' if j else '')] = [x, y, 88, 52]; x += 88
    o.crop((0, 0, AN, y + 52)).save(OUT + '/especiales.png', optimize=True); print(tabla)
    F = [ruedo(k) for k in 'ckfi'] + [tapete(), cubiertos()]; o = Image.new('RGBA', (432, 340)); [o.paste(Image.fromarray(f), p) for f, p in zip(F, ((0, 0), (216, 0), (0, 124), (216, 124), (0, 248), (150, 248)))]; o.save(OUT + '/suelos.png', optimize=True)
