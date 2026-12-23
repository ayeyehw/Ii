# La fuente de los deseos: pila redonda con mosaico, tazón, y la gallina dorada empollando arriba. 8 cuadros de agua.
import sys, math, numpy as np
from lienzo import *
NF = 8
def gallina(L, M, alt=30, mat='oro', cresta='coral'):  # de perfil, orgullosa, mirando a la izquierda; pie en (0, 0), 27 de alto
    x, y = M.x, M.y
    def bola(cx, cy, rx, ry, a, g=0, m=mat, dt=0):
        n = M.en(cx, cy, g); r2 = (n.x / rx) ** 2 + (n.y / ry) ** 2; q = r2 < 1; h = alt + a + np.sqrt(np.clip(1 - r2, 0, 1)) * min(rx, ry) * 1.15; q &= h > np.where(L.v, L.a, -99) - 2; L.pon(q, m, h, dt=dt); return q
    for i, g in enumerate((-62, -40, -18)): bola(10.5 + i * .9, -15.5 + i * 2.2 - 2, 3.1, 7.4, -4 + i * .6, 90 + g - 50)  # cola en abanico
    bola(1, -9.2, 10.6, 7.6, 0); bola(-4.5, -12.5, 6.4, 7.2, .5, -18); bola(-6.6, -20.2, 4.7, 4.6, 2.5)
    a = M.en(3.2, -10.4, 14); r2 = (a.x / 6.6) ** 2 + (a.y / 4) ** 2; q = (r2 < 1); L.pon(q, mat, alt + 9.5 + np.sqrt(np.clip(1 - r2, 0, 1)) * 2.2); L.pon(q & (np.abs((a.x + a.y * .5) % 4 - 2) < .5) & (a.x > -2), mat, alt + 9, tono=1)
    for cx, cy, r in ((-9.4, -24.6, 1.9), (-6.4, -26.2, 2.3), (-3.3, -25, 1.9)): bola(cx, cy, r, r * 1.15, 3, 0, cresta)
    L.pon(M.poli((-10.4, -21.6), (-15, -19.4), (-10.4, -17.8)), 'sol' if mat == 'oro' else 'sol', alt + 7 - (y + 21) * .4, tono=np.where(y < -19.6, 3, 1)); bola(-10.2, -16.2, 1.5, 2.2, 3, 0, cresta)
    L.pon(M.caja(-9, -22, -7, -19), 'negro', alt + 9, tono=0); L.pon(M.caja(-9, -22, -8, -21), 'blanco', alt + 9, tono=4)
def fuente(f=0, noche=False, seca=False):
    L = Lienzo(124, 132, 62, 124); x, y = L.x, L.y; ph = f / NF; RX, RY, A = 54, 31, 13; cy = -RY - A - 1  # centro del borde de la pila
    elp = lambda dx, rx, ry: ry * np.sqrt(np.clip(1 - (x / rx) ** 2, 0, 1))
    # muro de la pila, con mosaico
    q = (np.abs(x) < RX) & (y < cy + A + elp(0, RX, RY)) & (y > cy); s = np.arcsin(np.clip(x / RX, -1, 1)); hh = y - cy - elp(0, RX, RY); curva = np.cos(s) * 9 + 6
    L.pon(q, 'marmol', curva, dt=-.16 - .22 * np.sin(s)); u = s / (math.pi / 15); c = np.floor(u + .5); du = (u + .5) - np.floor(u + .5) - .5
    mos = q & (hh > 3) & (hh < A - 2.6); L.pon(mos, 'teal', curva - .5, dt=-.05 - .2 * np.sin(s)); ro = mos & (np.abs(du) * 2.2 + np.abs(hh - 6.8) / 3.7 < 1); par = c % 2 == 0
    L.pon(ro & par, 'coral', curva, dt=-.0 - .18 * np.sin(s)); L.pon(ro & ~par, 'oro', curva, dt=-.0 - .18 * np.sin(s)); L.pon(q & (hh > A - 2.6), 'marmol', curva + 3, dt=-.12 - .2 * np.sin(s))
    # borde
    d0 = np.hypot(x / RX, (y - cy) / RY); d1 = np.hypot(x / (RX - 7.5), (y - cy) / (RY - 5.2)); aro = (d0 < 1) & (d1 >= 1); an = np.arctan2((y - cy) / RY, x / RX)
    L.pon(aro, 'marmol', 17 + (1 - np.abs((d0 - .92) / .08)) * 1.1, dt=.13 - .1 * np.cos(an - math.pi * .25)); L.pon(aro & (np.abs(((an / math.tau * 22) % 1) - .5) > .47), 'marmol', 16.5, tono=1); L.pon((d0 < 1) & (d0 > .965) & (y > cy), 'marmol', 17, tono=1)
    # agua
    ag = d1 < 1; L.pon(ag & (y < cy + 0), 'marmol', 6, tono=np.where(d1 > .9, 0, 1)); W = np.hypot(x / (RX - 7.5), (y - cy - 4.5) / (RY - 5.2)); ag2 = ag & ((W < 1) | (y > cy + 5))
    L.pon(ag2, 'agua', 5, tono=2)
    if not seca:
        r = np.hypot(x / 1.62, y - cy - 3); on = np.sin(r * .95 - ph * math.tau) ; an2 = np.arctan2(y - cy - 3, x / 1.62); trozo = azar(np.floor((an2 + math.pi) / .52), np.floor(r / 6.6 - ph), 2)
        L.pon(ag2 & (on > .8) & (trozo > .36) & (r > 11), 'agua', 5, tono=3); L.pon(ag2 & (on < -.86) & (trozo > .62) & (r > 9), 'agua', 5, tono=1); L.pon(ag2 & (np.hypot(x / 1.62, y - cy - 3) < 10.5 + np.sin(ph * math.tau) * .5), 'agua', 5, tono=3); L.pon(ag & (y < cy - RY * .52) & ag2 & (W > .8), 'agua', 5, tono=1)
        for i in range(7):  # monedas de los deseos en el fondo
            a_ = i * 2.399 + .6; X, Y = 33 * math.cos(a_) * (.72 + .28 * azar(i)), cy + 5 + 17 * math.sin(a_) * (.75 + .25 * azar(i, 4)); br = int(ph * 8 + i * 3) % 8 == 0; m_ = ag2 & L.caja(round(X), round(Y), round(X) + 2, round(Y) + 1.0); L.pon(m_, 'oro', 5, tono=4 if br else 3)
    # pie, tazón y chorros
    wy = cy + 5; q = (np.abs(x) < 7.5 + 3.2 * np.clip((y - wy + 7) / 8, 0, 1) ** 2 + 2.2 * np.clip((wy - 19 - y) / 7, 0, 1) ** 1.6) & (y > wy - 27) & (y < wy + 2.5 * np.sqrt(np.clip(1 - (x / 11) ** 2, 0, 1))); L.pon(q, 'marmol', 14 + np.sqrt(np.clip(130 - x * x, 0, 999)) * .8, tono=np.where(x < -5.5, 2, np.where(x < -2.5, 4, np.where(x < 1.5, 3, np.where(x < 5.5, 2, 1)))) - (y < wy - 17)); L.pon(q & (np.abs(y - wy + 11) < 1.6), 'oro', 26 - np.abs(x) * .3)
    ty = wy - 31; BX, BY = 28, 10.5; pr = (y - ty) ; q = (np.abs(x) < BX) & (y > ty) & (pr < 13.5 * np.clip(1 - (np.abs(x) / BX) ** 2.4, 0, 1)); L.pon(q, 'marmol', 26 + np.sqrt(np.clip(BX * BX - x * x, 0, 9999)) * .3 - pr * .9, tono=np.where(pr < 3.2 + np.abs(x) * .0, 2, 1) - ((x > 9) & (pr >= 3.2))); ga = np.abs(((np.arcsin(np.clip(x / BX, -1, 1)) / (math.pi / 9)) + .5) % 1 - .5); L.pon(q & (ga > .43) & (pr > 2), 'marmol', 27, tono=0)
    e0 = np.hypot(x / BX, (y - ty) / BY); e1 = np.hypot(x / (BX - 4), (y - ty) / (BY - 2.6)); L.pon((e0 < 1), 'marmol', 34, dt=np.where(y > ty, .05, .16) - x * .003); L.pon((e0 < 1) & (e0 > .93) & (y > ty), 'marmol', 34, tono=2); L.pon(e1 < 1, 'agua', 31, tono=np.where(e1 > .84, np.where(y < ty, 1, 2), 2))
    if not seca: L.pon((e1 < .8) & (np.sin(e1 * 9 - ph * math.tau) > .62) & (azar(np.floor((np.arctan2(y - ty, x) + math.pi) / .7), 3) > .3), 'agua', 31, tono=3)
    # nido y gallina
    q = L.r(0, ty - 1, 11.5, 5.2) < 1; q |= (np.abs(x) < 9.5) & (y > ty - 10) & (y < ty); L.pon(q, 'marmol', 36 + np.sqrt(np.clip(100 - x * x, 0, 999)) * .5, dt=-.04); q = L.r(0, ty - 10, 13, 5.4) < 1; hebra = np.abs(((x * .9 + (y - ty) * 1.7 + np.sin(x * .8) * 2) % 5) - 2.5); L.pon(q, 'paja', 41 + (5.4 - np.abs(y - ty + 10)) * .7 + hebra * .35)
    gallina(L, L.en(0, ty - 10), 44)
    if not seca:
        for i, (X, dep) in enumerate(((-26.5, .1), (-19, .55), (-9.5, .9), (9.5, .9), (19, .55), (26.5, .1))):  # chorros que caen del tazón
            y0 = ty + BY * math.sqrt(max(0, 1 - (X / BX) ** 2)) - 1.5; y1 = cy + 6 + dep * 13; an_ = 1.3 + .75 * np.clip((y - y0) / 26, 0, 1); cx = X * (1 + .13 * np.sqrt(np.clip((y - y0) / 30, 0, 1))); q = (np.abs(x - cx) < an_) & (y > y0) & (y < y1); g = np.floor((y - ph * 24 * (1 if True else 0) + i * 5) / 3) % 4
            L.pon(q, 'espuma', 40, tono=np.where(x < cx - .5, np.where(g == 1, 4, 3), np.where(g == 3, 1, 2)))
            b = L.r(X * 1.13, y1, 4.6 + (f + i) % 2 * .7, 2.1); L.pon((b < 1), 'espuma', 20, tono=np.where(b < .6, 4, 3))
            for k in range(2):
                fa = (ph + k * .5 + i * .17) % 1; X2 = X + (5 + 2 * k) * (1 if (i + k) % 2 else -1) * fa; Y2 = y1 - 1 - 9 * fa * (1 - fa) * 2.2; L.pon(L.caja(round(X2), round(Y2), round(X2) + 1, round(Y2) + 1), 'espuma', 41, tono=3)
    return L
if __name__ == '__main__':
    D = sys.argv[1]; ims = [fuente(0).sale(), fuente(3).sale()]; junta_v(ims, esc=int(sys.argv[2])).save(D + '/fuente.png')
