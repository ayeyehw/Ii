# La cocina del Infierno: muebles y canaletas de aceite para las salas hechas a mano. Usa el lienzo de ../catedral/sala.py con los colores de calabozo/infierno.png.
# Uso: python3 muebles.py <carpeta de salida>  →  infierno-cocina.png y, en pantalla, la tabla de recortes
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'catedral'))
import sala, numpy as np
sala.R.update({'roca': '170d14 2b1a21 432a2f 5c3b3c 7d5348', 'hierro': '120b11 251a20 3d3036 5f5054 94858a', 'cobre': '451a18 86381f c0622c e6984a ffd38e', 'carne': '561321 962834 cf4c58 ee8a80 ffc9b6', 'hueso': '57403a 947260 c69f80 e8cdab fff2da',
 'aceite': '080508 140b10 26141b 4b2a31 b5755c', 'brasa': '5a1010 b52a10 ee500e ff9a2e ffe588', 'mesa': '28131a 482521 6c3a2b 935539 bf8058', 'mantel': '3a0d1c 641528 922036 b93a44 de6a5c', 'trapo': '5c4a52 94828a c6b6b6 e8dcd8 fff8f0', 'especia': '3a3a14 6a6a1c a0a02c d4cc50 f8f0a0'})
sala.N[:] = list(sala.R); sala.PAL = np.array([[[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()] for v in sala.R.values()], np.uint8)
from cosas import *
def tablon(L, x0, y0, x1, y1, m, alt, veta=0):
    q = L.caja(x0, y0, x1, y1); b = np.minimum(np.minimum(L.x - x0, x1 - L.x), np.minimum(L.y - y0, y1 - L.y)); L.pon(q, m, alt + np.clip(b / 1.2, 0, 1) * 1.2)
    if veta: L.pon(q & (np.abs((L.y - y0 + .8 * np.sin(L.x * .35 + veta)) % 5 - 2.5) < .35) & (b > 1), m, tono=1)
def fuego(L, x, y, w, h, f=0, alt=12):  # lengua de fuego con la base en y
    for k, (g, t) in enumerate(((1, 1), (.72, 2), (.46, 3), (.24, 4))):
        hh = h * (.4 + .6 * g); u = (L.x - x - (y - L.y) / h * 1.6 * math.sin(f * 2.1 + x)) / (w / 2 * g); v = (y - L.y) / hh; L.pon((np.abs(u) < (1 - np.clip(v, 0, 1)) ** .7 * (1 + .25 * np.sin(v * 9 + f * 2 + x))) & (v >= 0) & (v < 1), 'brasa', alt + k, tono=t)
def horno(L, on=0):  # de piedra, con la boca encendida; on: soplando
    q = (np.abs(L.x - 31) < 30 - np.clip((16 - L.y) * .9, 0, 20)) & (L.y > 5) & (L.y < 52); sillares(L, q, 12, 7, 'roca', 5, 4); tablon(L, 0, 50, 62, 56, 'roca', 12); tablon(L, 20, 0, 42, 7, 'roca', 11)
    a = L.arco(31, 36, 12, 32, 50); L.pon(L.arco(31, 42, 9, 31, 50), 'cobre', 11, dt=-.1); L.pon(a, 'aceite', -5, tono=0); L.pon(a & (L.y > 40), 'brasa', -4, tono=np.where(L.y > 45, 2, 1))
    for k in range(5): fuego(L, 18 + k * 6.5, 50, 8 + on * 3, [13, 18, 22, 17, 12][k] * (1 + on * .45), k + on * 3, 4)
    for x in (24, 31, 38): L.pon(L.caja(x - .8, 30, x + .8, 50), 'hierro', 22, tono=2) if not on else None
    if not on: L.pon(L.caja(14, 38, 48, 39.6) & a, 'hierro', 23, tono=3)
    for x in (7, 55): esfera(L, x, 27, 2.2, 'cobre', 14)
def meson(L):  # tajo de carnicero: madera gastada, cuchilla clavada y un costillar
    for x in (5, 51): tablon(L, x - 3, 18, x + 3, 35, 'mesa', 4)
    tablon(L, 8, 22, 48, 30, 'mesa', 3, 1); tablon(L, 0, 6, 56, 20, 'mesa', 9, 2); L.pon(L.caja(1, 17.6, 55, 20), 'mesa', 10, tono=1); L.pon(L.disco(20, 12, 13, 4.4), 'carne', 9.6, tono=0)
    q = L.disco(19, 10, 12, 5.4); L.pon(q, 'carne', 13 + 2 * np.sqrt(np.clip(1 - ((L.x - 19) / 12) ** 2 - ((L.y - 10) / 5.4) ** 2, 0, 1)))
    for k in range(5): x = 11 + k * 4; L.pon(L.linea([(x, 5.6), (x + 1.4, 13.4)], 1.4), 'hueso', 17, tono=3)
    L.pon(L.disco(8, 10, 2.4), 'hueso', 17); L.pon(L.caja(35, 2, 47, 9) & (L.y < 9 - (L.x > 45) * 2), 'hierro', 18, tono=np.where(L.y > 7.4, 4, 3)); L.pon(L.linea([(47, 3.6), (54, 1.6)], 2.4), 'mesa', 18, tono=3); L.pon(L.disco(40, 12, 5, 1.6), 'carne', 10.4, tono=1)
def parrilla(L):  # rejilla sobre brasas, con brochetas
    for x in (4, 40): cil(L, x, 4, 12, 30, 'hierro', 4)
    tablon(L, 1, 14, 43, 23, 'hierro', 6); L.pon(L.caja(3, 7, 41, 14), 'brasa', 4, tono=np.clip(np.floor(2 + 1.6 * np.sin(L.x * 1.3) * np.cos(L.y * 1.7)), 1, 4)); tablon(L, 1, 5, 43, 7.4, 'hierro', 8)
    for k in range(9): L.pon(L.caja(4 + k * 4.4, 6, 5.4 + k * 4.4, 15), 'hierro', 9, tono=2)
    for k in range(3):
        x = 10 + k * 11; L.pon(L.linea([(x, 1.5), (x + 3, 17)], 1.1), 'hueso', 12, tono=2)
        for j, m in enumerate(('carne', 'especia', 'carne')): esfera(L, x + .7 + j * .9, 5 + j * 4, 2.4, m, 12)
    for k in range(4): L.pon(L.disco(9 + k * 9, 18.4, 1.3), 'brasa', 9, tono=2 + k % 2)
def caldero(L, on=0):  # el grande, de fierro, sobre sus tres patas; rebalsa si le pegan
    for x in (12, 52): L.pon(L.linea([(x, 38), (x + (x - 32) * .16, 51)], 5), 'hierro', 4)
    for k in range(5): fuego(L, 16 + k * 8, 52, 9, [10, 14, 11, 15, 9][k], k + on * 2, 5)
    r = np.sqrt(np.clip(1 - ((L.x - 32) / 29) ** 2 - ((L.y - 26) / 21) ** 2, 0, 1)); L.pon((r > 0) & (L.y > 13), 'hierro', 6 + 16 * r); L.pon((r > 0) & (np.abs(L.y - 26 - 2.4 * r) < 1.1), 'hierro', 22, tono=1)
    L.pon(L.disco(32, 13, 30, 8.4), 'hierro', 24 - np.abs(np.hypot((L.x - 32) / 30, (L.y - 13) / 8.4) - .9) * 12); q = L.disco(32, 13.4, 25.5, 6.2); L.pon(q, 'brasa', 18, tono=np.clip(np.floor(1.7 + 1.3 * np.sin(np.hypot(L.x - 32, (L.y - 13) * 3.2) * .42 + on)), 1, 3)); L.pon(q & (L.y < 9.6), 'brasa', 18, tono=1)
    for x, y, b in ((20, 13, 3), (40, 11.5, 2.4), (33, 15, 2), (47, 14.4, 1.7)): esfera(L, x, y, b, 'brasa', 22, .8, tono=3); L.pon(L.disco(x - .6, y - .7, b * .4), 'brasa', tono=4)
    L.pon(L.linea([(27, 12), (36, 1.2)], 2.6), 'hueso', 28); esfera(L, 37, 1.6, 2, 'hueso', 29)
    for x in (4, 60): L.pon((np.abs(np.hypot(L.x - x, L.y - 23) - 4) < 1.2), 'cobre', 20)
    if on: [L.pon(L.linea([(x, 19), (x + s, 27 + h)], w), 'brasa', 30, tono=3) or L.pon(L.linea([(x, 19), (x + s, 26 + h)], w * .45), 'brasa', 31, tono=4) for x, s, h, w in ((15, -2, 6, 4), (32, 0, 12, 5), (49, 2, 7, 4))]
def especiero(L):  # repisa de frascos: ojos, ajíes, polvos y una calavera que hace de tapa
    L.y = L.y - 4; tablon(L, 1, 4, 47, 42, 'mesa', 4); L.pon(L.caja(4, 7, 44, 40), 'aceite', -2, tono=1)
    for y in (18, 29, 40): tablon(L, 2, y, 46, y + 3, 'mesa', 7)
    g = [('especia', 3), ('carne', 2), ('cobre', 3), ('trapo', 2), ('especia', 1), ('carne', 3), ('hueso', 3), ('cobre', 2), ('especia', 3), ('carne', 2), ('trapo', 3), ('cobre', 3)]
    for k, (m, t) in enumerate(g):
        x = 9 + (k % 4) * 10; y = 18 + (k // 4) * 11; w = 6.4; L.pon(L.caja(x - w / 2, y - 7, x + w / 2, y), 'trapo', 5, tono=1); L.pon(L.caja(x - w / 2 + .9, y - 5.4 + k % 3, x + w / 2 - .9, y - .6), m, 6, tono=t); L.pon(L.caja(x - w / 2 + .8, y - 6.4, x - w / 2 + 1.8, y - 1), 'trapo', 7, tono=4); L.pon(L.caja(x - 2.4, y - 8.6, x + 2.4, y - 6.8), 'mesa', 7, tono=3)
    tablon(L, 0, 2, 48, 6, 'mesa', 10); esfera(L, 12, 0.5, 3.4, 'hueso', 12); [L.pon(L.disco(x, .8, .9), 'aceite', 18, tono=0) for x in (10.8, 13.4)]
def colgadero(L):  # fierro con ganchos, un costillar y un jamón
    for x in (3, 39): cil(L, x, 4, 4, 48, 'hierro', 5); L.pon(L.disco(x, 48, 4, 2), 'hierro', 8)
    cil(L, 21, 42, 3, 6.6, 'hierro', 8)
    for x in (13, 29): L.pon(L.linea([(x, 6), (x, 11)], 1.2), 'hierro', 9, tono=4)
    q = L.disco(13, 24, 7, 13); L.pon(q, 'carne', 8 + 5 * np.sqrt(np.clip(1 - ((L.x - 13) / 7) ** 2 - ((L.y - 24) / 13) ** 2, 0, 1)))
    for k in range(6): y = 15 + k * 3.6; L.pon(q & (np.abs(L.y - y - (L.x - 13) * .22) < .75) & (np.abs(L.x - 13) < 5), 'hueso', 14, tono=3)
    q = L.disco(29, 26, 6.4, 9.6); L.pon(q, 'carne', 8 + 6 * np.sqrt(np.clip(1 - ((L.x - 29) / 6.4) ** 2 - ((L.y - 26) / 9.6) ** 2, 0, 1)), dt=-.08); L.pon(q & (L.y > 30), 'hueso', 15, tono=2); L.pon(L.caja(27.6, 11, 30.4, 18), 'hueso', 12); L.pon(L.disco(29, 32, 2.4, 1.6), 'carne', 16, tono=3)
def carbon(L):
    q = (np.abs(L.x - 11) < 8 + 1.6 * np.sin(L.y * .4)) & (L.y > 8) & (L.y < 22); L.pon(q, 'mesa', 4 + 3 * np.sqrt(np.clip(1 - ((L.x - 11) / 10) ** 2, 0, 1)) + .5 * np.sin(L.x * 1.4 + L.y * .5))
    for x, y, r in ((6, 8, 3), (11, 6, 3.6), (16, 8, 3), (11, 9.4, 3), (20, 21, 2)): esfera(L, x, y, r, 'hierro', 8, tono=None); L.pon(L.disco(x - .8, y - .9, r * .35), 'hierro', tono=4)
    L.pon(L.disco(8, 9, 1), 'brasa', 14, tono=3)
def comedor(L):  # la mesa larga, puesta para nadie
    for x in (6, 106): tablon(L, x - 3, 24, x + 3, 40, 'mesa', 4)
    tablon(L, 0, 6, 112, 26, 'mesa', 8); L.pon(L.caja(8, 5, 104, 33 + 0 * L.x) & (L.y < 31 + 1.6 * np.sin(L.x * .55)), 'mantel', 10 + (L.y > 24) * (.9 * np.sin(L.x * .55)), dt=np.where(L.y > 24, -.12, .04)); L.pon(L.caja(8, 23, 104, 24.4), 'cobre', 12, tono=2)
    for k in range(4):
        for y in (9.4, 19.6): x = 20 + k * 24; L.pon(L.disco(x, y, 5.6, 2.8), 'trapo', 12, tono=3); L.pon(L.disco(x, y, 3.6, 1.7), 'trapo', 12, tono=2); L.pon(L.disco(x + (k % 2) - .5, y, 1.8, 1), ('carne', 'hueso', 'especia', 'carne')[k], 13, tono=3)
    L.pon(L.disco(56, 15.6, 13, 4.6), 'cobre', 13); q = L.disco(56, 14.4, 10.4, 11) & (L.y < 14.6); L.pon(q, 'cobre', 16 + 6 * np.sqrt(np.clip(1 - ((L.x - 56) / 10.4) ** 2 - ((L.y - 14.4) / 11) ** 2, 0, 1))); esfera(L, 56, 2.6, 1.9, 'cobre', 22)
    for x in (32, 80): cil(L, x, 2.6, 7, 14, 'trapo', 14); fuego(L, x, 7.4, 3.6, 7, x, 16)
def taburete(L):
    for x in (3.4, 12.6): L.pon(L.linea([(8 + (x - 8) * .7, 5), (x, 14)], 2.4), 'mesa', 3)
    L.pon(L.disco(8, 7, 7.4, 3), 'mesa', 6); L.pon(L.disco(8, 5.6, 7.4, 3), 'mesa', 8); L.pon(L.disco(8, 5.4, 5, 1.8), 'mantel', 9, tono=2)
def canal(L, m):  # canaleta de fierro; m: por dónde sigue (1 arriba, 2 derecha, 4 abajo, 8 izquierda)
    def cruz(g):
        q = L.caja(8 - g, 8 - g, 8 + g, 8 + g)
        for b, c in ((1, (8 - g, 0, 8 + g, 8)), (2, (8, 8 - g, 16, 8 + g)), (4, (8 - g, 8, 8 + g, 16)), (8, (0, 8 - g, 8, 8 + g))): q |= L.caja(*c) if m & b else np.zeros(q.shape, bool)
        return q
    L.pon(cruz(6.6), 'hierro', 3, tono=2); L.pon(cruz(5.8), 'hierro', 3, tono=3); a = cruz(4.4); L.pon(a, 'aceite', -3, tono=1)
    br = a & ~np.roll(np.roll(a, Z, 0), Z, 1); L.pon(br, 'aceite', tono=3); L.pon(a & ~br & (np.sin(L.x * .39 + L.y * .39) > .55), 'aceite', tono=2)  # el borde mojado y un brillo tibio; los reflejos vivos los pone el juego
PZ = {'horno': (62, 56, horno), 'horno1': (62, 56, lambda L: horno(L, 1)), 'caldero': (64, 54, caldero), 'caldero1': (64, 54, lambda L: caldero(L, 1)), 'comedor': (112, 40, comedor), 'meson': (56, 36, meson), 'parrilla': (44, 32, parrilla), 'especiero': (48, 48, especiero), 'colgadero': (42, 50, colgadero), 'carbon': (22, 23, carbon), 'taburete': (16, 15, taburete)}
if __name__ == '__main__':
    x = y = alto = 0; AN = 256; o = Image.new('RGBA', (AN, 400)); tabla = {}
    for n, (w, h, fn) in PZ.items():
        L = Lienzo(w, h, claro=True); fn(L); a = L.sale(sombra=2); a = np.pad(a, ((1, 1), (1, 1), (0, 0))); s = a[..., 3] > 0; p = np.pad(s, 1); b = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~s; a[b] = (12, 6, 10, 255)
        if x + w + 2 > AN: x = 0; y += alto; alto = 0
        o.paste(Image.fromarray(a), (x, y)); tabla[n] = [x, y, w + 2, h + 2]; x += w + 2; alto = max(alto, h + 2)
    y += alto
    for m in range(16): L = Lienzo(16, 16, claro=True); canal(L, m); o.paste(Image.fromarray(L.sale(sombra=1)), (m * 16, y))
    tabla['canal'] = [0, y, 16, 16]; o.crop((0, 0, AN, y + 16)).save(OUT + '/infierno-cocina.png', optimize=True); print(tabla)
