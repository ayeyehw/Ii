# Los edificios de la Plaza nueva. Cada función devuelve el lienzo listo; noche=True enciende las ventanas (salen aparte en L.luz).
import sys, os, math, numpy as np
from lienzo import *
def ventana_redonda(L, M, cx, cy, r, marco, noche, vid='vidrio', luz='luzv', alt=5, cruz=True, siempre=False):
    d = M.r(cx, cy, 1); on = noche or siempre
    L.pon(d < r, marco, alt + 1.4 - np.abs(d - r + 1.1) * .9); q = d < r - 2.2; x, y = M.x - cx, M.y - cy
    if on: L.pon(q, luz, alt - 4, tono=np.where(d < r * .42, 4, np.where(d < r * .62, 3, 2)), luz=True)
    else: L.pon(q, vid, alt - 4, tono=np.where((x - y > r * .1) & (x - y < r * .62), 4, np.where(x + y < -r * .4, 1, 2)))
    if cruz: L.pon(q & ((np.abs(x) < .5) | (np.abs(y) < .5)), marco, alt - 1, tono=1)
def ventana(L, M, cx, cy, w, h, marco='madera', noche=False, alt=3, postigo=None, flores=None, arco=False, cortina=None, gato=False, luz='luzv'):  # (cx, cy): centro del vidrio
    x, y = M.x - cx, M.y - cy; f = (lambda g: M.arco(cx, w + g * 2, cy - h / 2 - g, cy + h / 2 + g)) if arco else (lambda g: M.caja(cx - w / 2 - g, cy - h / 2 - g, cx + w / 2 + g, cy + h / 2 + g))
    if postigo:
        for s in (-1, 1): X0 = cx + s * (w / 2 + 1.5) + (0 if s > 0 else -w * .42); q = M.caja(X0, cy - h / 2 - .5, X0 + w * .42, cy + h / 2 + .5); L.pon(q, postigo, alt + .5); L.pon(q & (((y + 40) % 2.6) < .9), postigo, alt, tono=1)
    L.pon(f(1.5), marco, alt + 1); q = f(0)
    if noche: L.pon(q, luz, alt - 2, tono=np.where(y > h * .22, 4, np.where(y > -h * .2, 3, 2)), luz=True)
    else: L.pon(q, 'vidrio', alt - 2, tono=np.where((x + y * .7 > -w * .12) & (x + y * .7 < w * .16), 4, np.where(y < -h * .28, 1, np.where(x + y * .7 > w * .42, 3, 2))))
    if cortina: L.pon(q & (np.abs(x) > w * .5 - 2.2 - (y + h / 2) * .12), cortina, alt - 1, tono=3 if noche else 2, luz=noche)
    if gato: g = (M.r(cx, cy + h * .34, w * .24, h * .3) < 1) | (M.r(cx, cy + h * .06, w * .17, h * .17) < 1) | M.poli((cx - w * .17, cy + h * .02), (cx - w * .13, cy - h * .2), (cx - w * .02, cy - h * .06)) | M.poli((cx + w * .17, cy + h * .02), (cx + w * .13, cy - h * .2), (cx + w * .02, cy - h * .06)); L.pon(q & g, 'negro', alt, tono=1)
    elif w >= 7: L.pon(q & ((np.abs(x) < .5) | (np.abs(y + h * .08) < .5)), marco, alt, tono=2 if noche else 3)
    L.pon(M.caja(cx - w / 2 - 2.5, cy + h / 2 + 1, cx + w / 2 + 2.5, cy + h / 2 + 3), marco, alt + 3)
    if flores: jardinera(L, M, cx, cy + h / 2 + 1.5, w + 3, flores, alt + 4)
def jardinera(L, M, cx, y0, w, mat, alt=6, caja='madera'):
    L.pon(M.caja(cx - w / 2, y0, cx + w / 2, y0 + 3.4), caja, alt); n = max(3, int(w / 2.7))
    for i in range(n): X = cx - w / 2 + 1.2 + (w - 2.4) * i / (n - 1); r = azar(i, w, y0); L.pon(M.r(X, y0 - .4 - r * .9, 1.9, 1.8) < 1, 'hoja', alt + 1, tono=1 if r < .5 else 2)
    for i in range(n): X = cx - w / 2 + 1.6 + (w - 3.2) * i / (n - 1); r = azar(i, w, y0 + 3); L.pon(M.r(X, y0 - 1.6 - r * 1.6, 1.35, 1.35) < 1, mat, alt + 2, tono=3 if r > .4 else 4)
def puerta(L, M, cx, w, h, mat='teal', marco='madera', alt=3, noche=False, vidrio=True, luz='luzv'):  # con el piso en y = 0
    L.pon(M.arco(cx, w + 5, -h - 2.5, 0), marco, alt + 1.5); q = M.arco(cx, w, -h, 0); tablas(M.en(cx, 0), q, w / 4, mat, alt - 1, 3, var=.05); L.pon(q & (np.abs(M.x - cx) > w / 2 - 1), mat, alt - 1, tono=1)
    if vidrio: d = M.r(cx, -h * .66, 1); L.pon(d < w * .27, marco, alt + .5); L.pon(d < w * .27 - 1.1, luz if noche else 'vidrio', alt - 1, tono=3 if noche else np.where(M.x - cx + M.y + h * .66 < 0, 4, 2), luz=noche)
    L.pon(M.r(cx + w * .3, -h * .38, 1.1) < 1, 'oro', alt + 1.5, tono=3); L.pon(M.caja(cx - w / 2 - 4, -1.5, cx + w / 2 + 4, 1.5), 'muro', alt + 3)
def toldo(L, M, x0, x1, y0, y1, ca, franja=6, alt=8, abre=4, onda=3.4, borde='oro'):  # paño de un color con pliegues, caída en ondas y un ribete
    x, y = M.x, M.y; t = np.clip((y - y0) / (y1 - y0), 0, 1.4); cx = (x0 + x1) / 2; an = (x1 - x0) / 2 + abre * t; u = (x - cx) / an; n = round((x1 - x0) / franja); g = (u + 1) / 2 * n; c = np.floor(g); f = g - c; fu = np.abs(f - .5) * 2; on = y1 + onda * np.sqrt(np.clip(1 - fu * fu, 0, 1)); q = (np.abs(u) < 1) & (y > y0) & (y < on)
    L.pon(q, ca, alt + t * 3.5, tono=np.where(y > y1, np.where(f < .5, 2, 1), np.where(t < .14, 3, np.where((f > .84) & (t > .3 + .2 * azar(c, 7)), 1, np.where((f < .24) & (t < .42 + .2 * azar(c, 5)), 3, 2))))); L.pon(q & (np.abs(y - y1) < .6), borde, alt + 5, tono=np.where(u < .3, 3, 2)); return q
def entramado(L, M, w, h, mat='madera', alt=1.5, diag=(), g=2.6, medio=False):  # vigas a la vista en una pared de w × h con el pie en 0
    for a, b in ((-w / 2, -w / 2 + g), (w / 2 - g, w / 2)): L.pon(M.caja(a, -h, b, 0), mat, alt)
    L.pon(M.caja(-w / 2, -h, w / 2, -h + g), mat, alt); L.pon(M.caja(-w / 2, -g, w / 2, 0), mat, alt)
    if medio: L.pon(M.caja(-w / 2, -h * .5 - g / 2, w / 2, -h * .5 + g / 2), mat, alt)
    for p in diag: L.pon(M.linea(list(p), g - .4) & M.caja(-w / 2, -h, w / 2, 0), mat, alt - .3)
def pared(L, M, w, h, mat, alt=0): q = M.caja(-w / 2, -h, w / 2, 0); L.pon(q, mat, alt, tono=np.where(M.x > w * .3, 1, 2)); L.pon(q & (M.x < -w * .5 + 5.5), mat, tono=3); return q
def techo(L, M, w, h, mat, y0, alt=6, arriba=None, seed=1, tw=7, th=5, filo_='madera', curva=1.5, punta=2.5):  # faldón que mira al frente: y0 = alero
    x, y = M.x, M.y; ar = arriba if arriba is not None else w * .72; t = np.clip((y - y0 + h) / h, 0, 1); hw = ar / 2 + (w - ar) / 2 * t ** curva; al = y0 - punta * (np.abs(x) / (w / 2)) ** 2.4; q = (np.abs(x) < hw) & (y > y0 - h) & (y < al); tejas(M, q, tw, th, mat, alt + t * 3, seed, y0=y0 - h, conv=(w / ar - 1) / h * .8)
    s = q & (x > hw * .62 + 2); L.t[s] = np.maximum(L.t[s] - 1, 0); L.pon(q & (y > al - 2), filo_, alt + 5); L.pon(M.caja(-ar / 2 - 1.5, y0 - h - 2, ar / 2 + 1.5, y0 - h + 1.2, 1), mat, alt + 5, dt=.12); return q
def fragua(noche=False):
    L = Lienzo(152, 146, 76, 138); M = L; x, y = L.x, L.y
    # cobertizo de la leña, a la izquierda
    q = L.caja(-67, -32, -44, 0); tablas(L, q, 4.6, 'nogal', -7, 4)
    for i, (cx, cy, r) in enumerate([(-62.5, -4, 3.9), (-54.6, -4, 3.7), (-47.4, -4, 3.6), (-58.6, -10.9, 3.8), (-51, -10.7, 3.6), (-62.8, -17.4, 3.4), (-55, -17.5, 3.7), (-48, -17, 3.3)]):
        d = L.r(cx, cy, 1); L.pon(d < r, 'madera', -2 + (r - d) * .35, dt=-.1); L.pon(d < r - 1, 'miel', -1, tono=np.where(d < 1, 1, np.where(L.x + L.y - cx - cy < 0, 3, 2)))
    L.pon(L.caja(-69, -36, -65.5, 0) | L.caja(-46, -36, -43, 0), 'madera', 2)
    q = L.poli((-73, -31), (-73, -27), (-42, -35), (-42, -47), (-50, -47)); tejas(L.en(0, 0, -14), q, 7, 5, 'brasa', 3, 3)
    L.pon(q & ~L.poli((-73, -33.5), (-73, -29.5), (-42, -37.5), (-42, -60), (-73, -60)), 'cobre', 6)
    # cuerpo de piedra
    q = L.caja(-46, -60, 46, 0); sillares(L, q, 13, 7, 'pizarra', 0, 5, junta=0, g=1.1, var=.16)
    for s in (-1, 1):
        for k in range(8):
            w = 9 if k % 2 else 6.5; X0, X1 = (-49, -49 + w) if s < 0 else (49 - w, 49); q = L.caja(X0, -7 * (k + 1), X1, -7 * k); L.pon(q, 'muro', 3 + np.clip(np.minimum(np.minimum(x - X0, X1 - x), np.minimum(y + 7 * (k + 1), -7 * k - y)) / 1.2, 0, 1) * 1.3)
    q = L.caja(-52, -5, 52, 0); sillares(L.en(3, 0), q, 15, 5, 'muro', 4, 8, junta=0, g=1, var=.14)
    # caldera de cobre, a la derecha
    L.pon(L.caja(56, -62, 61, -24), 'cobre', -2 + np.sqrt(np.clip(7 - (x - 58.5) ** 2, 0, 99)) * 1.3); [L.pon(L.caja(55, yy, 62, yy + 2.5), 'cobre', 3) for yy in (-40, -28)]
    q = L.caja(50, -27, 67, 0, 5); L.pon(q, 'cobre', -1 + np.sqrt(np.clip(80 - (x - 58.5) ** 2, 0, 99)) * .75, dt=.02); [L.pon(q & L.caja(48, yy, 69, yy + 2.6), 'hierro', 2 + np.sqrt(np.clip(80 - (x - 58.5) ** 2, 0, 99)) * .75) for yy in (-21, -5)]
    d = L.r(58.5, -12.5, 1); L.pon(d < 4.6, 'hierro', 10); L.pon(d < 3.3, 'papel', 8, tono=np.where(d < 3.3, 3, 2)); L.pon(L.linea([(58.5, -12.5), (60.6, -14.6)], 1.1), 'coral', 9, tono=2)
    # ojos: ventanas redondas con ceja de cobre
    for s in (-1, 1):
        ventana_redonda(L, L, s * 30.5, -36, 9, 'cobre', noche, vid='fuego', siempre=True)
        a, b = s * 17, s * 43; q = L.poli((a, -46), (b, -52), (b, -47.4), (a, -41.4)); L.pon(q, 'cobre', 9 + (y + 48) * .22 + (0 if s > 0 else 0)); L.pon(q & filo(q, 1) & (y > -47 + (np.abs(x) - 17) * -.2), 'cobre', 9, tono=1)
    # boca: arco con dovelas, dientes de reja y el horno al fondo
    r0, r1 = 17, 23.5; yc = -21; ar = np.hypot(x, y - yc); an = np.degrees(np.arctan2(-(y - yc), x)); q = L.arco(0, r1 * 2, yc - r1, 0); g = np.floor(an / 20); L.pon(q, 'muro', 5 + np.clip(np.minimum(ar - r0, r1 - ar) / 1.2, 0, 1) * 1.4, dt=(azar(g, 3) - .5) * .2)
    L.pon(q & (y < yc) & (np.abs((an / 20) % 1 - .0) * ar * .35 < .55), 'muro', 4, tono=0); jb = np.floor(y / 7); L.pon(q & (y >= yc) & ((y / 7 - jb) * 7 < 1), 'muro', 4, tono=0)
    q = L.arco(0, r0 * 2, yc - r0, 0); d = L.r(0, -7, 17, 21); L.pon(q, 'noche', -9, tono=np.where(d < .62, 2, np.where(d < .9, 1, 0)))
    L.pon(q & (d < .5), 'fuego', -9, tono=0, luz=True); L.pon(q & L.poli((-8, -1.2), (8, -1.2), (17, 3), (-17, 3)), 'brasa', -8, tono=2, luz=True)
    h = L.arco(0, 15, -19, -2); L.pon(L.arco(0, 19, -21.5, -1) & ~h, 'ladrillo', -6); L.pon(h, 'fuego', -8, tono=np.where(L.r(0, -4, 4, 8) < 1, 4, np.where(L.r(0, -4, 6, 12.5) < 1, 3, 2)), luz=True)
    for i in range(-2, 3):  # reja levantada: parecen dientes
        X = i * 6.4; top = yc - math.sqrt(max(0, r0 * r0 - X * X)); L.pon(q & L.poli((X - 2.9, top - 3), (X + 2.9, top - 3), (X + 2.9, top + 4.5), (X + .3, top + 11.5), (X - .3, top + 11.5), (X - 2.9, top + 4.5)), 'hierro', 3, tono=np.where(x < X - .6, 4, np.where(x < X + 1.4, 3, 2)))
    for k, (w, yy) in enumerate(((23, 0), (27, 3))): qq = L.caja(-w, yy - .5, w, yy + 3); L.pon(qq, 'muro', 6 - k * 2 + (yy + 3 - y) * .25)
    # techo de sombrero, con las puntas hacia arriba
    t = np.clip((y + 96) / 40, 0, 1); hw = 33 + 33 * t ** 1.75; al = -54.5 - 6.5 * (np.abs(x) / 64) ** 2.6; q = (np.abs(x) < hw) & (y > -96) & (y < al)
    tejas(L, q, 9, 6, 'brasa', 9 + (y + 96) * .1, 7, y0=-96, conv=.0085); L.pon(q & (x > hw - 5 - t * 5), dt=0); s_ = q & (x > 0) & (x > hw * .72 + 2); L.t[s_] = np.maximum(L.t[s_] - 1, 0); L.pon(q & (y > al - 3.2), 'cobre', 15 - np.abs(y - al + 1.8) * .7); L.pon(q & (y > al - 3.2) & ((np.abs(x) % 9) < 1), 'cobre', 13, tono=1)
    # caballete con cuernos
    L.pon(L.caja(-35, -100, 35, -94.5, 1.5), 'cobre', 16 - np.abs(y + 97.5) * .8); L.pon(L.caja(-35, -100, 35, -94.5) & ((np.abs(x) % 14) < 1.2), 'cobre', 14, tono=1)
    for s in (-1, 1):
        X = x * s; c = np.clip((-94 - y) / 18, 0, 1); q = (y < -94) & (y > -112) & (np.abs(X - 35 - 9 * c ** .6 + 2 * c) < 4.2 * (1 - c) + .5); L.pon(q, 'oro', 16 + (4 - np.abs(X - 35 - 9 * c ** .6 + 2 * c)) * .5)
    # escudo del yunque en la frente
    d = L.r(0, -70, 1); L.pon(d < 13, 'hierro', 21 - np.abs(d - 11.4) * .8); L.pon(d < 10, 'brasa', 18, tono=np.where(d > 8.8, 0, 1)); q = L.poli((-7.5, -75), (7, -75), (7, -71.5), (3, -70), (3, -67.5), (5.5, -65), (5.5, -63), (-5.5, -63), (-5.5, -65), (-3, -67.5), (-3, -70), (-9.5, -73.5)); L.pon(q, 'oro', 21 + (y + 63) * -.0, dt=np.where(y < -73.5, .2, -.02)); L.e[q] = noche
    # chimenea grande de ladrillo
    q = L.poli((-15, -98), (-11.5, -126), (11.5, -126), (15, -98)); f = np.floor(y / 4); u = (x / 7 + (f % 2) * .5); L.pon(q, 'ladrillo', 4 + np.sqrt(np.clip(196 - x * x, 0, 999)) * .25 + np.clip(np.minimum(np.minimum(u % 1, 1 - u % 1) * 7, np.minimum(y - f * 4, 4 - y + f * 4)) / .8, 0, 1) * .9, dt=(azar(f, np.floor(u), 2) - .5) * .22)
    L.pon(L.caja(-15.5, -132, 15.5, -125, 1.5), 'pizarra', 14 + np.sqrt(np.clip(240 - x * x, 0, 999)) * .2 - np.abs(y + 128.5) * .3); L.pon(L.disco(0, -131.5, 12.5, 2.6), 'fuego', 10, tono=np.where(L.r(0, -131, 12, 2.4) < .6, 3, 1), luz=True)
    return L
def casitas(noche=False):  # cinco casitas apiladas, cada una de su color: la puerta a las casas
    L = Lienzo(134, 164, 66, 158); x, y = L.x, L.y
    # la de más arriba, con veleta de gallina
    M = L.en(5, -108, 7); L.pon(M.caja(-.6, -43, .6, -28), 'hierro', 0, tono=2); L.pon(M.caja(-5, -35.6, 5, -34.4), 'hierro', 0, tono=2)
    L.sella("""
..c......
.ccc..oo.
bOoo.ooOo
.roooooo.
.rooooOo.
..oooooo.
...oooo..
....h....
""", 5, -155, {'c': ('coral', 2), 'o': ('oro', 3), 'O': ('oro', 4), 'b': ('cobre', 2), 'r': ('coral', 1), 'h': ('hierro', 2)})
    pared(L, M, 24, 15, 'lavanda', 0); entramado(L, M, 24, 15, 'nogal', 1, g=2); ventana(L, M, 0, -8, 8, 7, 'nogal', noche, 2, arco=True)
    q = M.poli((-16.5, -13), (0, -31), (16.5, -13)); tejas(M, q, 6, 4.5, 'teal', 6, 4, y0=-31); s = q & (M.x > 5 + (M.y + 31) * .15); L.t[s] = np.maximum(L.t[s] - 1, 0); L.pon(q & (M.y > -14.8), 'nogal', 9); L.pon(M.r(0, -31, 2, 2) < 1, 'oro', 12)
    # tercera, con ventana redonda
    M = L.en(-4, -78, -6); pared(L, M, 38, 21, 'rosado', 3); entramado(L, M, 38, 21, 'madera', 4.2, (((-18, 0), (-9, -20)), ((18, 0), (9, -20)))); ventana_redonda(L, M, 0, -10.5, 7.2, 'madera', noche, alt=5); techo(L, M, 50, 12.5, 'techoL', -18.5, 8, 32, 5)
    # segunda, con el gato en la ventana y ropa tendida
    M = L.en(5, -45, 4); L.pon(M.poli((15, -30), (15.6, -50), (21.6, -50), (22.4, -30)), 'ladrillo', 4 + np.clip(4 - np.abs(M.x - 18.7), 0, 4) * .6, dt=np.where((np.floor(M.y / 3) % 2 > 0), -.1, .06)); L.pon(M.caja(13.6, -52.5, 23.6, -49), 'pizarra', 9)
    pared(L, M, 50, 25, 'lavanda', 6); entramado(L, M, 50, 25, 'nogal', 7.2, (((0, -2), (0, -25)),)); ventana(L, M, -12.5, -14, 11, 11, 'nogal', noche, 8, cortina='coral', flores='rosa'); ventana(L, M, 12.5, -14, 11, 11, 'nogal', noche, 8, flores='rosa', cortina='crema'); techo(L, M, 62, 14, 'teal', -22, 12, 42, 7)
    # la de al lado, en zancos, con escalera
    M = L.en(43, -19, -3); L.pon(L.linea([(33, -20), (31, 0)], 3) | L.linea([(54, -20), (56, 0)], 3) | L.linea([(34, -4), (54, -17)], 2), 'madera', 1); pared(L, M, 28, 22, 'rosado', 5); entramado(L, M, 28, 22, 'madera', 6.2); ventana(L, M, 0, -12, 10, 10, 'madera', noche, 7, arco=True, flores='rosa'); techo(L, M, 38, 12, 'teal', -19.5, 11, 25, 9)
    for s in (-1, 1): L.pon(L.linea([(43 + s * 3.4, -19), (40 + s * 3.4, 1)], 1.6), 'miel', 9)
    for i in range(5): L.pon(L.linea([(43 - i * .68 - 3.4, -17 + i * 4), (43 - i * .68 + 3.4, -17 + i * 4)], 1.4), 'miel', 8, tono=3)
    # la de abajo, con la puerta
    M = L.en(-14, 0); pared(L, M, 66, 32, 'crema', 8); L.pon(M.caja(-33, -7, 33, 0), 'pizarra', 9); sillares(M, M.caja(-33, -7, 33, 0), 9, 3.6, 'muro', 9, 4, junta=1, g=.9, var=.14); entramado(L, M, 66, 32, 'madera', 10, (((-31, -8), (-17, -31)), ((31, -8), (17, -31))), 3); L.pon(M.caja(-33, -9, 33, -6.6), 'madera', 10.5)
    puerta(L, M, 0, 17, 24, 'coral', 'nogal', 12, noche); ventana(L, M, -22.5, -18, 12, 11, 'nogal', noche, 11, flores='rosa', cortina='crema'); ventana(L, M, 22.5, -18, 12, 11, 'nogal', noche, 11, flores='rosa', cortina='crema'); techo(L, M, 80, 15, 'techoL', -29, 16, 58, 3, 8, 5)
    L.sella('''
n...n
nn.nn
nynyn
nnnnn
.nnn.
''', -10, -61, {'n': ('negro', 2), 'y': ('oro', 4, 1)})
    # ropa tendida
    L.pon(L.linea([(-47, -40), (-48.5, -73)], 1.8), 'madera', 14); L.pon(L.linea([(-48, -72), (-36, -73.5), (-23, -86)], .9), 'papel', 16, tono=3)
    L.sella('aabaa\nababa\n.aaa.\n.aba.\n.aaa.', -46, -72, {'a': ('coral', 2), 'b': ('coral', 4)}); L.sella('aa\naa\naa\naab\nbb.', -39, -72, {'a': ('crema', 3), 'b': ('crema', 1)}); L.sella('.aa.\naaaa\nabba\nabba\naaaa', -35, -73, {'a': ('lila', 2), 'b': ('lila', 1)}); L.sella('aa\naa\naab', -29, -79, {'a': ('crema', 3), 'b': ('crema', 1)})
    # farolito sobre la puerta y buzón
    L.pon(L.linea([(-14, -29), (-14, -27)], 1), 'hierro', 22); L.pon(L.r(-14, -24.6, 2.3, 2.8) < 1, 'luzv' if noche else 'oro', 22, tono=4 if noche else 3, luz=noche)
    L.pon(L.caja(-55, -13, -53, 0), 'nogal', 2); L.pon(L.caja(-59, -20, -49, -12.5, 2), 'pizarra', 4, dt=.1); L.pon(L.caja(-57, -17.5, -51, -16.5), 'pizarra', 4, tono=0); L.pon(L.caja(-49, -22, -48, -16) | L.caja(-49, -22, -46, -20), 'coral', 6, tono=2)
    return L
def cafe(noche=False):  # el café: techo de torta con glaseado, ventana de dona y la taza gigante humeando
    L = Lienzo(136, 146, 68, 140); x, y = L.x, L.y
    # taza en el techo, ladeada
    M = L.en(12, -96, -9); d = M.r(20.5, -13, 1); L.pon((d < 9.5) & (d > 5), 'teal', 3 + 2 - np.abs(d - 7.2)); hw = 18.5 - 5.5 * np.clip((M.y + 24) / 24, 0, 1) ** 2.2; q = (np.abs(M.x) < hw) & (M.y > -25) & (M.y < 0); L.pon(q, 'teal', 6 + np.sqrt(np.clip(19 ** 2 - M.x ** 2, 0, 999)) * .5, dt=-.0)
    L.pon(q & (np.abs(M.y + 5) < 1.4), 'crema', 16, tono=np.where(M.x < 6, 3, 2)); h = (M.r(-3, -14.6, 3.4) < 1) | (M.r(3, -14.6, 3.4) < 1) | M.poli((-6.2, -13.4), (6.2, -13.4), (0, -7.4)); L.pon(h, 'rosa' if noche else 'crema', 17, tono=np.where(M.x < 1, 4, 3), luz=noche)
    e = M.r(0, -25, 19, 5.4); L.pon(e < 1, 'teal', 17, tono=np.where(M.y < -25, 3, 4)); e = M.r(0, -25, 16.4, 4); L.pon(e < 1, 'choco', 14, tono=2); L.pon((e < .8) & (M.r(-2, -25.4, 11, 2.7) < 1), 'crema', 15, tono=3); L.pon(M.r(-2, -25.2, 5, 1.2) < 1, 'choco', 15, tono=3)
    L.pon(M.r(0, 0, 25, 4.6) < 1, 'teal', 4, dt=.1); L.pon((M.r(0, -.6, 21, 3) < 1) & ~q, 'teal', 5, tono=1)
    # piso de arriba
    M = L.en(0, -40); pared(L, M, 88, 26, 'rosado', 6); entramado(L, M, 88, 26, 'choco', 7.4, (((-24, 0), (-14, -26)), ((24, 0), (14, -26))), 2.6)
    for s in (-1, 1): L.pon(M.caja(s * 24 - 1.3, -26, s * 24 + 1.3, 0), 'choco', 7.4); ventana(L, M, s * 34, -13, 8.5, 11, 'choco', noche, 9, flores='coral' if s < 0 else 'sol', cortina='crema')
    d = M.r(0, -13, 1); L.pon(d < 11, 'choco', 12 + 2.6 - np.abs(d - 7.6) * .55, tono=np.where(M.x + M.y + 13 < -5, 4, np.where(M.x + M.y + 13 > 7, 2, 3))); gl = d < 9.8 + 1.0 * np.sin(np.arctan2(M.y + 13, M.x) * 7); L.pon(gl, 'rosa', 14.5 - np.abs(d - 7) * .4, tono=np.where(M.x + M.y + 13 < -4, 3, 2)); L.pon(d < 5.2, 'choco', 13, tono=1); q = d < 4.2; L.pon(q, 'luzv' if noche else 'vidrio', 9, tono=(4 if noche else np.where(M.x + M.y + 13 < 0, 4, 2)), luz=noche)
    for i in range(11): a_ = i * .571 + .2; X, Y = 7.4 * math.cos(a_), -13 + 7.4 * math.sin(a_); L.pon(M.caja(round(X) - .5 + .5 * (i % 2), round(Y), round(X) + 1, round(Y) + 1), 'blanco', 16, tono=3)
    # techo de torta: chocolate con glaseado que chorrea
    M = L.en(0, -63); techo(L, M, 104, 31, 'choco', 0, 13, 66, 3, 9, 6, 'crema', 1.35, 3); t = np.clip((M.y + 31) / 31, 0, 1); hw = 33 + 19 * t ** 1.35; ch = -19.5 + 4.6 * np.sin(M.x * .31 + 1) + 2.6 * np.sin(M.x * .73); q = (np.abs(M.x) < hw + .3) & (M.y > -33) & (M.y < ch); L.pon(q, 'crema', 19, tono=np.where(M.y > ch - 1.6, 2, np.where(M.x > hw * .7, 2, np.where(M.y < -29, 4, 3))))
    for i in range(20): X = -31 + (i * 13.7) % 62; Y = -31 + (i * 5.3) % 9; L.pon(M.caja(round(X), round(Y), round(X) + 1 + (i % 2), round(Y) + 1 + (i + 1) % 2) & q, 'ladrillo', 20, tono=3)
    # planta baja: vitrina, puerta y toldo
    M = L; pared(L, M, 98, 40, 'crema', 8); sillares(M, M.caja(-49, -8, 49, 0), 12, 4, 'choco', 10, 4, junta=1, g=.9, var=.12); [L.pon(M.caja(a, -40, a + 4, 0), 'choco', 10.5) for a in (-49, 13, 45)]
    L.pon(M.caja(-44, -31, 11, -8), 'choco', 11); q = M.caja(-42, -31, 9, -10); L.pon(q, 'luzv' if noche else 'vidrio', 5, tono=(np.where(y > -17, 3, 2) if noche else np.where(y < -24, 1, 2)), luz=noche); L.pon(q & (np.abs(y + 19.5) < .8), 'madera', 8, tono=3)
    if not noche: L.pon(q & (((x - y * .8) % 25) < 3.4) & (y < -21), 'vidrio', 5, tono=4)
    for i, X in enumerate((-37, -27, -17, -7, 3)):  # tortas, panes y tazas en la vitrina
        k = i % 5; c = (('coral', 'crema'), ('sol', 'miel'), ('rosa', 'choco'), ('menta', 'crema'), ('lila', 'crema'))[k]; B = -10
        if k in (0, 2, 4): L.pon(M.caja(X - 3.5, B - 5, X + 3.5, B, 1), c[1], 9, tono=3); L.pon(M.caja(X - 3.5, B - 6.4, X + 3.5, B - 3.6, 1), c[0], 10, tono=3); L.pon(M.r(X, B - 7.4, 1.2) < 1, 'coral', 11, tono=2)
        else: L.pon(M.r(X, B - 2.4, 4.2, 2.8) < 1, 'miel', 9); L.pon((M.r(X, B - 2.6, 4.2, 2.8) < 1) & (np.abs((x - X) % 2.8 - 1.4) < .5), 'miel', 9, tono=1)
        if i < 5: L.pon(M.caja(X - 2.2, -23.6, X + 2.2, -20.2, .8), ('teal', 'coral', 'azul', 'sol', 'lila')[i], 9, tono=3); L.pon((M.r(X + 2.6, -22, 1.6) < 1) & (M.r(X + 2.6, -22, .8) > 1), ('teal', 'coral', 'azul', 'sol', 'lila')[i], 8, tono=2)
    puerta(L, L.en(30, 0), 0, 17, 26, 'teal', 'choco', 12, noche); toldo(L, M, -51, 51, -43, -32.5, 'ladrillo', 7.3, 14, 4)
    # letrero colgante: un huevo frito
    L.pon(M.caja(49, -36, 62, -34.4), 'hierro', 9); [L.pon(M.caja(a, -35, a + 1, -31), 'hierro', 8) for a in (53, 60)]; L.pon(M.r(57, -25, 7.2, 6.8) < 1, 'nogal', 10); L.pon(M.r(57, -25, 5.6, 5.2) < 1, 'azul', 11, tono=1); L.pon((M.r(56.4, -24.6, 4.2, 3.2) < 1) | (M.r(58.6, -26, 2.8, 2.6) < 1), 'blanco', 12, tono=3); L.pon(M.r(57, -25, 1.7) < 1, 'sol', 13, tono=np.where(x + y < 31.6, 4, 3))
    return L
def quiosco(noche=False, duerme=False):  # el quiosco de las carreras es una gallina gigante echada en su nido
    L = Lienzo(108, 106, 50, 100); x, y = L.x, L.y
    for i, (g, c) in enumerate(((58, 'lila'), (38, 'brasa'), (18, 'brasa'))):  # cola
        M = L.en(22, -34, g); r2 = (M.x / 6.4) ** 2 + ((M.y + 17) / 20) ** 2; q = r2 < 1; L.pon(q, c, 1 + i + (1 - r2) * 3); L.pon(q & (np.abs(M.x) < .6), c, 2 + i, tono=1); L.pon(q & (np.abs((M.y + M.x.__abs__() * .8) % 5 - 2.5) < .5) & (np.abs(M.x) > .6), tono=1)
    cu = lambda q, cx, cy, rx, ry, a: a + np.sqrt(np.clip(1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2, 0, 1)) * min(rx, ry) * .8
    q = (L.r(0, -31, 36, 33) < 1) & (y < -3); L.pon(q, 'crema', 4); tejas(L, q, 9, 7, 'crema', 4, 6, y0=-64, base=3, prob=.1); h = L.r(0, -31, 36, 33); L.t[q & (x + (y + 31) * .5 > 20)] -= 1; L.t[q & (x + (y + 31) * .5 > 30)] -= 1
    for s in (-1, 1):  # alas
        M = L.en(s * 31, -30, -s * 12); q = (M.r(0, 0, 9.5, 17) < 1); tejas(M, q, 7, 6, 'crema', 15, 9, y0=-18, base=3 if s < 0 else 2, prob=.0); L.pon(q & (M.r(0, 0, 9.5, 17) > .9), 'crema', 15, tono=1)
    # cabeza
    q = L.r(0, -66, 18, 17) < 1; L.pon(q, 'crema', 14 + np.sqrt(np.clip(1 - L.r(0, -66, 18, 17) ** 2, 0, 1)) * 9, tono=np.where(x + (y + 66) * .7 < -7, 4, np.where(x + (y + 66) * .7 > 12, 2, 3)))
    for cx, cy, r in ((-8, -84, 5), (0, -87.5, 6), (8, -84, 5)): d = L.r(cx, cy, r, r * 1.15); L.pon(d < 1, 'coral', 13 + np.sqrt(np.clip(1 - d * d, 0, 1)) * r * .8)
    for s in (-1, 1):
        L.pon(L.r(s * 11.5, -59.5, 3.4, 2.2) < 1, 'rosa', 25, tono=3)
        if duerme: L.pon((np.abs(L.r(s * 8, -67, 4.2, 3) - 1) < .2) & (y > -66.6), 'noche', 26, tono=1)
        else: L.pon(L.r(s * 8, -67, 4.4, 5) < 1, 'noche', 26, tono=1); L.pon(L.r(s * 8 - 1.3, -69, 1.7, 1.9) < 1, 'blanco', 27, tono=4); L.pon(L.r(s * 8 + 1.6, -64.6, .9) < 1, 'blanco', 27, tono=3)
    L.pon(L.r(0, -53.6, 3, 4.6) < 1, 'coral', 24); L.pon(L.poli((-6, -61), (0, -65), (6, -61), (0, -54.4)), 'sol', 30 - np.abs(x) * .5, tono=np.where(y < -60.4, 4, np.where(x < 1, 3, 2))); L.pon(L.poli((-6, -61), (0, -65), (6, -61), (0, -54.4)) & (np.abs(y + 60) < .5), 'sol', 30, tono=1)
    # mesón de apuestas en la panza
    q = L.caja(-21, -39, 21, -11); L.pon(q, 'nogal', 16); q = L.caja(-19, -39, 19, -13); L.pon(q, 'luzv' if noche else 'noche', 8, tono=(np.where(y > -22, 2, 1) if noche else 1), luz=noche)
    for i, c in enumerate(('coral', 'azul', 'lila', 'sol')): X = -14.4 + i * 9.6; L.pon(L.caja(X - 3.6, -30, X + 3.6, -22.4, 1), c, 11, tono=2); L.pon(L.caja(X - 3.6, -30, X + 3.6, -29), c, 11, tono=4)
    for i, g in enumerate(('.a.\naa.\n.a.\n.a.\naaa', 'aa.\n..a\n.a.\na..\naaa', 'aa.\n..a\n.a.\n..a\naa.', 'a.a\na.a\naaa\n..a\n..a')): L.sella(g, round(-14.4 + i * 9.6) - 1, -28, {'a': ('blanco', 4)})
    toldo(L, L, -22, 22, -43.5, -34, 'ladrillo', 5.5, 22, 3, 2.8); L.pon(L.caja(-25, -14, 25, -10, 1), 'miel', 26, dt=.08); tablas(L, L.caja(-22, -10, 22, 0), 5.5, 'madera', 18, 3); L.pon(L.caja(-22, -10, 22, -8.8), 'madera', 18, tono=0)
    d = L.r(0, -4.4, 4.2, 4); L.pon(d < 1, 'oro', 22 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 3)
    # nido de paja y huevos
    for s in (-1, 1):
        q = (L.r(s * 32, -1.5, 14, 6.5) < 1) & (y < 2); L.pon(q, 'paja', 18 + (6 - np.abs(y + 1)) * .4 + np.abs(((x * .9 * s + y * 1.8 + np.sin(x) * 2) % 5) - 2.5) * .45)
    for cx, cy, m in ((-36, -6, 'crema'), (-28, -5, 'celeste'), (33, -6, 'oro')): d = L.r(cx, cy, 3.6, 4.6); L.pon((d < 1) & (y < cy + 2.6), m, 17 + np.sqrt(np.clip(1 - d * d, 0, 1)) * 3.4)
    return L
if __name__ == '__main__':
    D = sys.argv[1]; que = sys.argv[2].split(','); ims = []
    for q in que:
        a = globals()[q](); ims.append(a.sale()); b = globals()[q](True); ims.append(b.sale()); lz = b.luz; ims.append(lz)
    junta_v(ims, esc=int(sys.argv[3]) if len(sys.argv) > 3 else 4).save(f'{D}/{que[0]}.png')
