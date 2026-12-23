# Lo que se mueve o se usa: odeón, carrusel de gallinas, patio de práctica y pista de carreras.
import sys, math, numpy as np
from lienzo import *
from fuente import gallina
from puestos import bulto
def gajos(L, q, cx, ap, by, rx, ry, n, cols, alt, giro=0, lomo=True):  # techo de carpa: gajos que bajan de la punta (ap) al borde
    x, y = L.x - cx, L.y; t = np.clip((y - ap) / (by - ap), .02, 1.5); s = np.clip(x / (rx * t), -1, 1); a = np.arcsin(s) / math.pi * n / 2 + giro; g = np.floor(a); u = a - g
    for i, c in enumerate(cols): L.pon(q & (g % len(cols) == i), c, alt + t * 6 + np.sin(u * math.pi) * 2.2, tono=np.where(s < -.55, 3, np.where(s < .18, np.where(u < .22, 4, 3), np.where(s < .66, 2, 1))))
    if lomo: L.pon(q & ((u < .09) | (u > .95)), dt=0); L.t[q & (u > .93)] = np.maximum(L.t[q & (u > .93)] - 1, 0)
def carpa(L, cx, ap, by, rx, ry, n, cols, alt, giro=0, onda=4, noche=False, focos=True, fase=0, curva=1.25):
    x, y = L.x - cx, L.y; t = np.clip((y - ap) / (by - ap), 0, 1); q = (np.abs(x) < rx * t ** curva + .8) & (y > ap) & (y < by + ry * np.sqrt(np.clip(1 - (x / rx) ** 2, 0, 1))); gajos(L, q, cx, ap, by + ry * .4, rx, ry, n, cols, alt, giro)
    s = np.clip(x / rx, -1, 1); b0 = by + ry * np.sqrt(np.clip(1 - s * s, 0, 1)); a = np.arcsin(s) / math.pi * n + giro * 2; u = a - np.floor(a); v = (np.abs(x) < rx) & (y > b0 - 1) & (y < b0 + 3 + onda * np.sin(u * math.pi)); L.pon(v, cols[0], alt + 10, tono=np.where(s < -.4, 3, np.where(s < .5, 2, 1))); L.pon(v & (np.floor(a) % 2 == 0), cols[-1] if len(cols) < 3 else 'oro', alt + 10, tono=np.where(s < -.4, 4, np.where(s < .5, 3, 2))); L.pon(v & (y < b0 + 1), 'oro', alt + 12, tono=np.where(s < 0, 3, 2))
    if focos:
        for i in range(n + 1):
            a = -math.pi / 2 + math.pi * i / n; X, Y = cx + (rx - 1) * math.sin(a), by + ry * math.cos(a) + 1; on = noche and (i + fase) % 2 == 0; L.pon(L.r(X, Y, 1.5) < 1, 'luzv', alt + 16, tono=4 if on or not noche else 1, luz=noche)
def columnas(L, xs, y0, y1, alt, mat='crema'):
    for X in xs: L.pon(L.caja(X - 2, y0, X + 2, y1), mat, alt + 1.6 - np.abs(L.x - X) * .8); L.pon(L.caja(X - 3.2, y1 - 2.4, X + 3.2, y1) | L.caja(X - 3.2, y0, X + 3.2, y0 + 2.4), mat, alt + 2); L.pon(L.caja(X - 2.4, (y0 + y1) / 2 - 1, X + 2.4, (y0 + y1) / 2 + 1), 'oro', alt + 3)
def odeon(capa='piso', noche=False):  # capa piso: lo que va detrás de quien sube; capa techo: columnas de adelante y techo
    L = Lienzo(124, 128, 62, 120); x, y = L.x, L.y; RX, RY, cy, A = 50, 22, -32, 10
    if capa == 'piso':
        s = np.clip(x / RX, -1, 1); b0 = cy + RY * np.sqrt(1 - s * s); q = (np.abs(x) < RX) & (y > cy) & (y < b0 + A); th = np.arcsin(s); L.pon(q, 'marmol', 8 + np.cos(th) * 8, dt=-.1 - .2 * np.sin(th)); u = th / (math.pi / 11); c = np.floor(u + .5); du = u + .5 - c - .5; hh = y - b0
        ar = q & (np.abs(du) < .34) & (hh > 2.6) & (hh < A - 1.4); L.pon(ar, 'azul', 9 + np.cos(th) * 8, tono=np.where(s < -.3, 3, np.where(s < .5, 2, 1))); L.pon(ar & (np.abs(du) * 2.4 + np.abs(hh - 5.4) / 3.2 < .75), 'oro', 9 + np.cos(th) * 8, tono=np.where(s < .4, 3, 2))
        d = np.hypot(x / RX, (y - cy) / RY); L.pon(d < 1, 'marmol', 22, tono=3); tz = np.floor(np.arctan2((y - cy) / RY, x / RX) / math.tau * 16); L.pon(d < .9, 'miel', 22, tono=np.where(tz % 2 > 0, 3, 2)); L.pon((d < .9) & (np.abs(d * 5 % 1 - .5) > .44), 'miel', 22, tono=1); L.pon(d < .3, 'azul', 22, tono=2); L.pon((d < .26) & (np.abs(x) * 1.0 + np.abs((y - cy) * 2.2) < 9), 'oro', 22, tono=3)
        for k in range(3): L.pon(L.caja(-13 - k * 1.6, cy + RY + 1.4 + k * 3.4, 13 + k * 1.6, cy + RY + 5 + k * 3.4), 'marmol', 24 - k * 2, tono=np.where(y < cy + RY + 3.6 + k * 3.4, 4, 2))
        columnas(L, (-26, 26), -92, cy - RY * .72, 20)
        for a, b in ((-26, 26),): L.pon(L.caja(a, cy - RY * .72 - 8, b, cy - RY * .72 - 6), 'crema', 21); [L.pon(L.caja(i - .8, cy - RY * .72 - 7, i + .8, cy - RY * .72 - 1), 'crema', 20) for i in range(-21, 24, 7)]
    else:
        columnas(L, (-46, 46), -88, cy + 3, 40)
        for s_ in (-1, 1):
            q = L.poli((s_ * 46, cy - 5), (s_ * 27, cy + RY * .8 - 7), (s_ * 27, cy + RY * .8 - 5), (s_ * 46, cy - 3)); L.pon(q, 'crema', 43)
            for i in range(1, 4): X = s_ * (46 - 19 * i / 4); Y = cy + 1.6 + (RY * .8) * i / 4; L.pon(L.caja(X - .8, Y - 6, X + .8, Y), 'crema', 42)
        columnas(L, (-25, 25), -84, cy + RY * .86, 46)
        carpa(L, 0, -116, -92, 56, 13, 10, ['pizarra'], 50, 0, .6, noche, curva=.86); L.pon(L.caja(-1, -121, 1, -114), 'oro', 60); d = L.r(0, -117, 4, 4.4); L.pon(d < 1, 'oro', 60 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 4)
    return L
def reloj(f=0, noche=False):  # el reloj de la plaza: de día mira a quien pasa, de noche duerme; las manecillas (su bigote) las pone la escena con la hora real
    L = Lienzo(104, 142, 52, 122); x, y = L.x, L.y
    for rx, ry, cy, h, m in ((47, 17, 3, 6, 'bordillo'), (31, 11.5, -4, 7, 'bordillo')):  # banca redonda y grada
        s = np.clip(x / rx, -1, 1); b0 = cy - h + ry * np.sqrt(1 - s * s); q = (np.abs(x) < rx) & (y > cy - h) & (y < b0 + h); u = np.arcsin(s) / (math.pi / (11 if rx > 40 else 7)); L.pon(q, m, 2 + np.cos(np.arcsin(s)) * 6, dt=-.16); L.pon(q & (np.abs(u - np.round(u)) < .05), dt=-.16); d = L.r(0, cy - h, rx, ry); L.pon(d < 1, m, 9, tono=3); L.pon((d < 1) & (d > .93), m, 9.6, tono=np.where(x + y * 1.6 < -14, 4, 2)); an = np.arctan2((y - cy + h) / ry, x / rx) / math.tau * (18 if rx > 40 else 12); L.pon((d < .93) & (np.abs(an - np.round(an)) < .035) & (d > .55), m, 9, tono=2)
    M = L.en(0, -9, 2.4); X, Y = M.x, M.y
    q = M.caja(-19, -11, 19, 0); L.pon(q, 'nogal', 16); L.pon(M.caja(-20.6, -13.4, 20.6, -10, 1) | M.caja(-20.6, -2.6, 20.6, .6, 1), 'madera', 19); L.pon(M.caja(-12, -8.6, 12, -4.4, 1), 'madera', 17, dt=-.1)  # pie
    q = M.caja(-14.4, -56, 14.4, -12); tablas(M, q, 5.2, 'nogal', 14, 8, var=.05); L.pon(q & (X > 9), dt=-.12); v = M.arco(0, 17, -52, -15); L.pon(M.arco(0, 20.4, -54, -13.6), 'madera', 17); L.pon(v, 'luzv' if noche else 'noche', 10, tono=np.where(M.r(0, -26, 12, 18) < 1, 2, 1) if noche else np.where(X + Y * .4 < -14, 2, 1), luz=noche)  # caja y vidrio
    a = 17 * math.sin(f / 8 * math.tau); P = M.en(0, -52, a); m, t = ('nogal', 1) if noche else ('oro', 3); L.pon(P.caja(-.7, 0, .7, 25) & v, m, 12, tono=t); d = P.r(0, 27, 1); L.pon((d < 5.6) & (P.r(2.6, 25.4, 4.6) > 1) & v, m, 14, tono=np.where(P.x < -1, t + 1, t))  # péndulo de luna
    q = M.r(0, -74, 25, 24) < 1; L.pon(q | M.caja(-21, -62, 21, -53, 2), 'nogal', 20 + np.sqrt(np.clip(1 - M.r(0, -74, 25, 24) ** 2, 0, 1)) * 4); L.pon(M.caja(-23.4, -57.4, 23.4, -53, 1.4), 'madera', 25); d = M.r(0, -75, 1); L.pon(d < 20.6, 'oro', 27 + 1.6 - np.abs(d - 19) * .9); L.pon(d < 17.8, 'papel' if noche else 'crema', 25, tono=np.where(X + Y + 75 < -15, 4, np.where(X + Y + 75 > 17, 2, 3)), luz=noche)  # cabeza y esfera
    for i in range(12): b = i * math.tau / 12; r = 15.4; L.pon(M.r(r * math.sin(b), -75 - r * math.cos(b), 1.25 if i % 3 == 0 else .75) < 1, 'nogal', 26, tono=1, luz=noche)
    for s in (-1, 1):  # ojos: párpados pesados de día, cerrados de noche
        if noche: L.pon((np.abs(M.r(s * 6.2, -81.4, 3.7, 2.7) - 1) < .24) & (Y > -81.2), 'noche', 27, tono=1, luz=True)
        else: e = M.r(s * 6.2, -80.6, 3.9, 4.2) < 1; L.pon(e, 'blanco', 27, tono=4); L.pon(M.r(s * 6.2 - .6, -79.4, 1.9, 2.4) < 1, 'noche', 28, tono=1); L.pon(e & (Y < -81.4), 'crema', 29, tono=1); L.pon(e & (np.abs(Y + 81.2) < .55), 'nogal', 30, tono=1)
        L.pon(M.r(s * 11, -73.6, 2.3, 1.5) < 1, 'rosado', 26, tono=2, luz=noche)
    L.pon(M.poli((-19, -93), (0, -113), (19, -93)) | (M.r(0, -95, 13, 8) < 1), 'nogal', 17); q = M.poli((-23, -91), (0, -114), (23, -91), (17, -90.4), (0, -106), (-17, -90.4)); L.pon(q, 'pizarra', 24, tono=np.where(X < 0, 3, 1)); L.pon(M.arco(0, 9, -104.6, -95), 'noche', 20, tono=1)
    L.pon(M.r(0, -98.6, 3.6, 3.8) < 1, 'oro', 22, tono=np.where(X < 0, 3, 2)); L.pon(M.r(0, -102.6, 1.7, 1.5) < 1, 'coral', 23, tono=2); L.pon(M.r(-1.2, -99.4, .7) < 1, 'noche', 24, tono=0); L.pon(M.poli((-3.4, -99), (-6.4, -98), (-3.2, -97)), 'sol', 24, tono=3); L.pon(M.r(0, -115, 2.6) < 1, 'oro', 26)
    follaje(L, [(-29, 4, 5.4), (-22, 7, 4.6), (-36, 0, 4.4), (-17, -3, 3.6), (30, 5, 4.6), (24, 8, 3.8)], 'hoja', 5, 2.8, 24); return L
def muneco(tipo='paja', giro=0):
    L = Lienzo(54, 64, 27, 58); x, y = L.x, L.y; L.pon(L.r(0, -1, 9, 3.4) < 1, 'madera', 1); L.pon((L.r(0, -1, 9, 3.4) < .72), 'nogal', 2); M = L.en(0, -2, giro); L.pon(M.caja(-1.8, -20, 1.8, 0), 'madera', 3); L.pon(M.caja(-15, -26.6, 15, -23.4, 1), 'miel', 4)
    if tipo == 'paja':
        for s in (-1, 1): bulto(L, M, s * 14.4, -25, 3.6, 3.4, 'paja', 6)
        q = M.caja(-8.6, -30, 8.6, -11, 4) & (M.y > -31); L.pon(q, 'paja', 7 + np.sqrt(np.clip(80 - M.x ** 2, 0, 99)) * .6 + np.abs(((M.x * 1.1 + np.sin(M.y * .5) * 1.4) % 4) - 2) * .35); L.pon(q & (np.abs(M.y + 12.6) < 1.1), 'coral', 16, tono=2)
        d = M.r(0, -20.6, 1); [L.pon(d < r, c, 15, tono=t) for r, c, t in ((6.6, 'crema', 3), (5, 'coral', 2), (3.2, 'crema', 3), (1.5, 'coral', 2))]; q = M.r(0, -36, 7.4, 7) < 1; L.pon(q, 'crema', 10 + np.sqrt(np.clip(1 - M.r(0, -36, 7.4, 7) ** 2, 0, 1)) * 5); [L.pon(M.r(a, -35.6, 1.1) < 1, 'noche', 17, tono=1) for a in (-3, 2.6)]; L.pon(M.linea([(-3, -32.4), (-1, -31.6), (1, -32.4), (3, -31.6)], .9), 'nogal', 17, tono=1)
        q = M.poli((-8, -40), (-6.6, -48), (6.6, -48), (8, -40)) | (M.r(0, -40, 8.6, 2) < 1); L.pon(q, 'hierro', 14 + np.sqrt(np.clip(70 - M.x ** 2, 0, 99)) * .5); L.pon(q & (np.abs(M.y + 42.4) < .8), 'cobre', 22)
    else:  # pollo de trapo: la venganza contra el jefe semanal
        for s in (-1, 1): q = M.r(s * 12, -24, 6, 3.6) < 1; L.pon(q, 'sol', 6); L.pon(q & (np.abs((M.x * s) % 3.4 - 1.7) < .5), tono=1)
        q = (M.r(0, -20, 9.4, 10.6) < 1); L.pon(q, 'sol', 7 + np.sqrt(np.clip(1 - M.r(0, -20, 9.4, 10.6) ** 2, 0, 1)) * 7); q = M.r(0, -35, 7.6, 8) < 1; L.pon(q, 'sol', 11 + np.sqrt(np.clip(1 - M.r(0, -35, 7.6, 8) ** 2, 0, 1)) * 6); [bulto(L, M, a, b, 2.4, 2.8, 'coral', 15) for a, b in ((-3.4, -43), (0, -44.4), (3.4, -43))]
        for s in (-1, 1): L.pon(M.linea([(s * 3 - 1.5, -38), (s * 3 + 1.5, -35)], 1) | M.linea([(s * 3 + 1.5, -38), (s * 3 - 1.5, -35)], 1), 'noche', 22, tono=1)
        L.pon(M.poli((-3.6, -33), (0, -34.6), (3.6, -33), (0, -28.6)), 'cobre', 22, tono=3); L.pon(M.linea([(-6, -22), (-1, -17)], 1) | M.linea([(-5, -18.6), (-2.6, -21.6)], .9), 'nogal', 18, tono=1); L.pon(M.caja(2, -21, 7, -16), 'azul', 17, tono=3); L.pon(filo(M.caja(2, -21, 7, -16), .8), 'azul', 17, tono=1)
    return L
def diana(giro=0):
    L = Lienzo(44, 46, 22, 42); [L.pon(L.linea(p, 2.4), 'madera', 1) for p in ([(-3, -22), (-11, 0)], [(3, -22), (11, 0)], [(0, -20), (0, -2)])]; M = L.en(0, -22, giro); d = M.r(0, 0, 1); L.pon(d < 16.4, 'paja', 6 + np.abs((np.arctan2(M.y, M.x) * 6) % 1 - .5)); [L.pon(d < r, c, 7, tono=np.where(M.x + M.y < 0, t, t - 1)) for r, c, t in ((14, 'crema', 3), (11, 'ladrillo', 2), (8, 'crema', 3), (4.4, 'ladrillo', 2))]; L.pon(M.linea([(2, 1), (12, -9)], 1.4), 'madera', 14); L.pon(M.poli((10, -6), (15, -13), (13.6, -6.6)), 'teal', 15, tono=3); return L
def records():
    L = Lienzo(72, 66, 36, 62); x, y = L.x, L.y; [L.pon(L.caja(s * 25 - 2.5, -50, s * 25 + 2.5, 0), 'madera', 3) for s in (-1, 1)]; q = L.caja(-29, -44, 29, -10, 1); L.pon(q, 'miel', 7); tablas(L, q, 8, 'miel', 7, 5, 'y', .05); L.pon(filo(q, 2), 'madera', 9); L.pon(L.caja(-24, -39, 24, -14), 'noche', 6, tono=2)
    for i, (c, w) in enumerate((('oro', 24), ('hierro', 19), ('cobre', 15))): Y = -36 + i * 7.4; L.pon(L.r(-18.5, Y + 1, 2.5) < 1, c, 8, tono=3); L.pon(L.caja(-13, Y, -13 + w * .62, Y + 1.4) | L.caja(-13, Y + 3, -13 + w * .4, Y + 4), 'papel', 7, tono=3); L.pon(L.caja(12, Y, 19, Y + 1.6), 'sol', 7, tono=3)
    from edificios import techo
    techo(L, L.en(0, -44), 70, 10, 'teal', 0, 12, 58, 4, 7, 5); d = L.r(0, -58, 1); L.sella('.ooooo.\noOOooro\noOOooro\n.oOoro.\n..oor..\n...r...\n..ooo..', -3, -61, {'o': ('oro', 3), 'O': ('oro', 4), 'r': ('oro', 1)}); return L
def armero():  # estante con las armas de prueba
    L = Lienzo(64, 48, 32, 44); x, y = L.x, L.y; [L.pon(L.caja(s * 24 - 2, -34, s * 24 + 2, 0), 'madera', 3) for s in (-1, 1)]; [L.pon(L.caja(-26, a, 26, a + 3), 'miel', 5) for a in (-30, -12)]
    for X, c in ((-18, 'hierro'), (-9, 'oro')): L.pon(L.caja(X - 1.6, -36, X + 1.6, -12), c, 8, tono=np.where(x < X, 4, 2)); L.pon(L.poli((X - 1.6, -36), (X, -39), (X + 1.6, -36)), c, 8, tono=4); L.pon(L.caja(X - 4, -13, X + 4, -11), 'oro', 9); L.pon(L.caja(X - 1, -11, X + 1, -5), 'nogal', 9)
    L.pon(L.caja(.4, -36, 2.4, -2), 'madera', 8); q = L.poli((2.4, -36), (9.6, -39), (11, -31), (9.6, -25), (2.4, -28)); L.pon(q, 'hierro', 9, tono=np.where(x > 8, 4, 2)); L.pon(L.caja(17, -34, 19, -2), 'madera', 8); L.pon(L.caja(12.6, -39, 23.4, -31, 1), 'cobre', 10); L.pon(L.caja(12.6, -39, 14.6, -31) | L.caja(21.4, -39, 23.4, -31), 'hierro', 11); return L
# ---------- pista ----------
CARR = ('coral', 'azul', 'lila', 'sol')
def partida(noche=False, abierta=False):  # los cuatro cajones de salida, de lado: cada uno en su carril
    L = Lienzo(48, 84, 24, 78); x, y = L.x, L.y
    for i, c in enumerate(CARR):
        b = -48 + i * 16; L.pon(L.caja(-14, b - 13, 10, b), 'madera', 4 + i * 4, tono=2); L.pon(L.caja(-14, b - 16, 10, b - 11), 'madera', 6 + i * 4, tono=np.where(y < b - 14.6, 4, 3)); L.pon(L.caja(-14, b - 11, -12, b) | L.caja(8, b - 11, 10, b), 'nogal', 6 + i * 4)
        q = L.caja(-11, b - 9.6, 7, b - 1); L.pon(q, 'noche', 3 + i * 4, tono=1); 
        if not abierta: L.pon(q & ((x + 30) % 3.4 < 1.5), 'hierro', 5 + i * 4, tono=3)
        L.pon(L.r(-2, b - 13.6, 3.8, 2.8) < 1, c, 9 + i * 4, tono=np.where(x < -2, 3, 2))
    L.pon(L.caja(12, -66, 14.6, 0), 'madera', 22); L.pon(L.poli((14, -66), (24, -62), (14, -57)), 'coral', 23, tono=3); return L
def meta(f=0):  # dos postes con banderitas a cuadros
    L = Lienzo(30, 104, 9, 98); x, y = L.x, L.y
    for b in (-66, 0):
        p = L.caja(-1.6, b - 25, 1.6, b); L.pon(p, 'madera', 6); L.pon(L.r(0, b - 26, 2.6) < 1, 'oro', 12); v = y - b + 24 - np.sin(x * .42 + f * 2.1) * 1.3 * np.clip(x / 8, 0, 1); q = (x > 1.4) & (x < 17) & (v > 0) & (v < 11); L.pon(q, 'blanco', 8, tono=3); L.pon(q & ((np.floor((x - 1.4) / 3.9) + np.floor(v / 3.67)) % 2 == 0), 'noche', 8, tono=2)
    return L
def corredora(i, f):  # gallina de carrera con su pechera de color: 4 cuadros corriendo; mira a la derecha
    L = Lienzo(26, 26, 13, 23); M = L.en(0, 0, 0, 0, -1, 1); y0 = (-5, -6.4, -5.2, -6)[f]; an = ((-38, 40), (-10, 12), (36, -40), (8, -14))[f]
    for k, a in enumerate(an): m = L.en(-1 + k * 1.6, y0 + 1, a); L.pon(m.caja(-.8, 0, .8, 5.4), 'sol', k, tono=1); L.pon(m.caja(-.8, 4, 2.6, 5.4), 'sol', k, tono=2)
    G = M.en(0, y0 + 3.4, -8 if f % 2 else -4, 0, .6, .6); gallina(L, G, 6, 'oro' if i == 3 else 'blanco', 'coral'); q = (L.r(1.4, y0 - 4.4, 4.6, 3.4) < 1) & L.v; L.pon(q, CARR[i], 22, tono=np.where(L.x < 1, 3, 2)); L.pon(q & (L.r(1.4, y0 - 4.4, 1.6) < 1), 'blanco', 23, tono=3); return L
def valla(mat='madera'):  # tramo de 32 de cerca
    L = Lienzo(36, 20, 18, 17); [L.pon(L.caja(-16, a, 16, a + 2), mat, 2) for a in (-11, -5)]
    for i in range(5): X = -13 + i * 6.5; L.pon(L.poli((X - 1.8, 0), (X - 1.8, -13), (X, -15.4), (X + 1.8, -13), (X + 1.8, 0)), mat, 4); L.pon(L.poli((X - 1.8, -12), (X - 1.8, -13), (X, -15.4), (X + 1.8, -13), (X + 1.8, -12)), 'miel', 5, tono=2)
    return L
def podio():
    L = Lienzo(64, 40, 32, 36); y = L.y
    for a, b, h, c, g in ((-28, -9, 14, 'hierro', 'aa.\n..a\n.a.\na..\naaa'), (10, 28, 10, 'cobre', 'aa.\n..a\n.a.\n..a\naa.'), (-10, 11, 21, 'oro', '.a.\naa.\n.a.\n.a.\naaa')): L.pon(L.caja(a, -h, b, 0), 'bordillo', 4 + h * .2, tono=1); L.pon(L.caja(a, -h - 4, b, -h), 'bordillo', 7 + h * .2, tono=3); L.pon(L.r((a + b) / 2, -h / 2 - .6, 5) < 1, c, 9 + h * .2, tono=3); L.sella(g, round((a + b) / 2) - 1, round(-h / 2) - 3, {'a': ('nogal', 0)})
    return L
if __name__ == '__main__':
    D = sys.argv[1]
    def capas(*l):
        o = None
        for a in l:
            i = Image.fromarray(a.sale())
            if o is None: o = i
            else: o.paste(i, (0, 0), i)
        return o
    junta_v([capas(odeon('piso'), odeon('techo')), capas(odeon('piso', True), odeon('techo', True)), reloj(0).sale(), reloj(2).sale(), reloj(6, True).sale()], esc=3).save(D + '/juegos1.png')
    junta_v([i.sale() for i in (muneco(), muneco('paja', 14), muneco('pollo'), muneco('pollo', -12), diana(), records(), armero(), partida(), meta(), valla(), podio(), *[corredora(i, f) for i in range(4) for f in range(4)])], esc=4).save(D + '/juegos2.png')
