# Los ocho puestos de los vecinos rescatados: cerrado (tablas, toldo enrollado y lona) y abierto (toldo, mercadería y farol).
import sys, math, numpy as np
from lienzo import *
from edificios import toldo
def bulto(L, M, cx, cy, rx, ry, mat, alt, g=0, k=1.): n = M.en(cx, cy, g); r2 = (n.x / rx) ** 2 + (n.y / ry) ** 2; q = r2 < 1; h = alt + np.sqrt(np.clip(1 - r2, 0, 1)) * min(rx, ry) * k; q &= h > np.where(L.v, L.a, -99) - 1; L.pon(q, mat, h); return q
# ---- lo gigante que va arriba del toldo: pie en (0, 0) ----
def g_pan(L, M, n):
    for i, (a, r) in enumerate(((-74, 4.2), (74, 4.2), (-50, 6), (50, 6), (-25, 7.6), (25, 7.6), (0, 8.8))): t = math.radians(a); q = bulto(L, M, 17 * math.sin(t), -5 - 13 * math.cos(t) + 4, r * .95, r * 1.18, 'miel', 10 + i * 1.1, a * .72, .95); m = M.en(17 * math.sin(t), -5 - 13 * math.cos(t) + 4, a * .72); L.pon(q & (np.abs(m.x - r * .1) < .55) & (m.y > -r * .9) & (m.y < r * .55), tono=4 if a <= 25 else 3)
def g_sopa(L, M, n):
    x, y = M.x, M.y
    for s in (-1, 1): d = M.r(s * 16.5, -11, 1); L.pon((d < 4.4) & (d > 2), 'hierro', 6)
    q = (np.abs(x) < 16) & (y > -17) & (y < -16 + 17 * np.sqrt(np.clip(1 - (x / 16.4) ** 2, 0, 1)) ** .55); L.pon(q, 'hierro', 8 + np.sqrt(np.clip(260 - x * x, 0, 999)) * .55); L.pon(q & (np.abs(y + 7) < 1.3), 'cobre', 18, tono=np.where(x < 4, 3, 2)); L.pon(M.r(0, -17, 17.2, 4.8) < 1, 'hierro', 18, dt=.14); L.pon(M.r(0, -17, 14.4, 3.4) < 1, 'sol', 15, tono=np.where(M.r(-3, -17.4, 8, 1.7) < 1, 3, 2), luz=n)
    for a, b, c in ((-7, -17, 'coral'), (1, -15.8, 'hoja'), (6, -17.6, 'coral'), (-2, -18, 'hoja')): L.pon(M.caja(a, b, a + 2, b + 1.2), c, 16, tono=3)
    L.pon(M.linea([(5, -17), (15, -30)], 2.4), 'miel', 19); L.pon(M.r(16, -31, 2.4) < 1, 'miel', 20)
def g_bota(L, M, n):
    x, y = M.x, M.y; q = M.poli((-9, -26), (3, -26), (3.6, -13), (14, -10.5), (17, -6), (17, -3), (-9.4, -3)) | (M.r(11, -7.4, 6.2, 4.8) < 1) & (y < -3); L.pon(q, 'brasa', 6 + np.sqrt(np.clip(80 - (x + 3) ** 2 * (y < -13), 0, 99)) * .5 + (y + 26) * .05); L.pon(q & (x > 9.6) & (y > -8.5), 'brasa', 12, dt=.05)
    L.pon(M.caja(-10.4, -29, 4.4, -24, 1.4), 'crema', 12); L.pon(M.caja(-10.4, -3.6, 18, 0, 1), 'nogal', 9); L.pon(M.caja(-10.4, -1, -3, 2), 'nogal', 9)
    for i in range(4): L.pon(M.linea([(-1.6 + i * 2.2, -21 + i * 3.1), (4.4 + i * 1.6, -21.6 + i * 3.4)], 1.2) & q, 'sol', 14, tono=3)
def g_frasco(L, M, n):
    x, y = M.x, M.y; d = M.r(0, -13, 1); L.pon(M.caja(-4, -32, 4, -22), 'vidrio', 6, tono=np.where(x < -1.6, 4, np.where(x < 1.6, 3, 2))); L.pon(M.caja(-5.4, -33, 5.4, -30, 1), 'vidrio', 9, tono=np.where(x < 0, 4, 3)); L.pon(M.caja(-3.2, -37.6, 3.2, -32.6, .8), 'miel', 8); L.pon(d < 13, 'vidrio', 6, tono=np.where(x + y + 13 < -8, 4, 3)); q = (d < 11.3) & (y > -17 + np.sin(x * .6) * .9); L.pon(q, 'rosa', 7, tono=np.where(x + y + 13 < -4, 3, np.where(x + y + 13 > 8, 1, 2)), luz=n)
    for a, b, r in ((-3, -9, 1.7), (4, -13, 1.3), (1, -5.4, 1.1), (-6, -14, 1), (6, -7, 1)): L.pon(M.r(a, b, r) < 1, 'rosa', 8, tono=4, luz=n)
    L.pon((M.r(-6, -18.6, 2, 3.4) < 1), 'blanco', 9, tono=4); L.pon(M.r(0, -13, 13) > 2, None)
def g_musica(L, M, n):
    x, y = M.x, M.y; L.pon(M.caja(-13, -9, 9, 0, 1), 'madera', 6); L.pon(M.caja(-14, -10.6, 10, -8, 1), 'miel', 9); L.pon(M.r(-2, -4.6, 3.4) < 1, 'oro', 9, tono=3); L.pon(M.linea([(-6, -10), (-7, -15), (-2, -19)], 3), 'oro', 9); m = M.en(6, -23, -16, 0, 1, .86); an = np.arctan2(m.y, m.x); d = np.hypot(m.x, m.y); c = np.hypot(m.x + 2.6, m.y - 2); L.pon(d < 14 + .5 * np.cos(an * 9), 'oro', 13, tono=np.where(d > 12.2, np.where(m.x + m.y < 0, 4, 3), np.where(c < 3.4, 0, np.where(c < 6.4, 1, np.where((an > -.6) & (an < 1.9), 3, 2))))); L.pon((d < 12.2) & (c > 6.4) & (np.abs((an / math.tau * 9) % 1 - .5) < .07), 'oro', 13, tono=1); L.pon(c < 2.2, 'noche', 12, tono=1); L.pon(M.linea([(10, -6), (15, -8)], 1.5) | (M.r(15.6, -8.4, 1.7) < 1), 'hierro', 8)
def g_cometa(L, M, n):
    m = M.en(1, -21, 24); x, y = m.x, m.y; q = np.abs(x) / 12.5 + np.where(y < 0, -y / 12, y / 19) < 1
    for a, b, c in ((0, 0, 'azul'), (1, 0, 'celeste'), (0, 1, 'celeste'), (1, 1, 'azul')): L.pon(q & ((x > 0) == a) & ((y > 0) == b), c, 8 - np.abs(x) * .12, tono=np.where(x < 0, 3, 2))
    L.pon(q & ((np.abs(x) < .6) | (np.abs(y) < .6)), 'nogal', 9, tono=2); L.pon(q & filo(q, 1.1), 'crema', 9, tono=3); L.pon(M.linea([(-8, -4), (-12, -7), (-15, -3), (-19, -6), (-23, -2)], 1), 'crema', 7, tono=3)
    for a, b, c in ((-12, -7, 'coral'), (-18, -5, 'crema'), (-23, -2, 'coral')): L.pon(M.poli((a - 3, b - 2), (a - 3, b + 2), (a, b), (a + 3, b + 2), (a + 3, b - 2), (a, b)), c, 9, tono=3)
def g_llave(L, M, n):
    m = M.en(0, -13, -24); x, y = m.x, m.y; d = np.hypot(x + 12, y); L.pon((d < 9.4), 'oro', 9 + 3 - np.abs(d - 6) * .9); L.pon(d < 3.2, 'nogal', 5, tono=1); L.borra(d < 3.2); q = m.caja(-4, -2.4, 20, 2.4); L.pon(q, 'oro', 10 - np.abs(y) * .8); [L.pon(m.caja(a, 1.6, a + 3.6, b), 'oro', 9) for a, b in ((9, 9), (14.8, 11))]; [L.pon(m.caja(a, -3.6, a + 2, 3.6), 'oro', 12) for a in (-4, 0)]; L.pon(M.caja(-2, -9, 2, 0), 'nogal', 1)
def g_iman(L, M, n):
    x, y = M.x, M.y; d = M.r(9, -13, 1); an = np.arctan2(y + 13, x - 9); r = 9.4 + 2.6 * (np.cos(an * 9) > .15); L.pon(d < r, 'hierro', 4 + (d < 7) * .8); L.pon(d < 3.4, 'cobre', 7); L.pon(d < 1.6, 'noche', 6, tono=1)
    m = M.en(-5, -15, 0); d = np.hypot(m.x, m.y - 0); q = ((d < 12) & (d > 5) & (m.y < 0)) | ((np.abs(np.abs(m.x) - 8.5) < 3.5) & (m.y >= 0) & (m.y < 13)); L.pon(q, 'brasa', 10 + 3.5 - np.abs(np.where(m.y < 0, d, np.abs(m.x)) - 8.5) * .8); L.pon(q & (m.y > 7.5), 'blanco', 13, tono=np.where(m.x % 17 < 8, 3, 2)); L.pon(q & (np.abs(m.y - 7.5) < .5), 'brasa', 12, tono=0)
P = {  # vecino: color, cosa gigante, mercadería a la izquierda y a la derecha (el vecino se para al centro)
 'pan': ('coral', g_pan, ("..a..a...\n.ab.ab.a.\n.ab.ab.ab\n.ab.abcab\n.bcbbcbbc\nwWwWwWwWw\nWwWwWwWwW\n.wwwwwww.", {'a': ('miel', 4), 'b': ('miel', 2), 'c': ('miel', 1), 'w': ('nogal', 3), 'W': ('nogal', 2)}), ("..abbb...\n.adbdbc..\n.bbbbcc..\nabbbaabbc\nbdbdbdbdc\nbbbbbbbcc", {'a': ('miel', 4), 'b': ('miel', 3), 'c': ('miel', 1), 'd': ('miel', 4)})),
 'sopa': ('sol', g_sopa, (".aaaaaaa.\n..AAAAA..\n.bbbbbbb.\n..BBBBB..\n.ccccccc.\n..CCCCC..\n...CCC...", {'a': ('coral', 3), 'A': ('coral', 2), 'b': ('blanco', 3), 'B': ('blanco', 2), 'c': ('teal', 3), 'C': ('teal', 2)}), ("......ss.\n.....ss..\n.oooosooo\n.wwwwwwww\n.WwwwwwwW\n..WwwwwW.\n...WWWW..", {'s': ('hierro', 4), 'o': ('sol', 2), 'w': ('blanco', 3), 'W': ('azul', 2)})),
 'botas': ('teal', g_bota, ("aa..aa..\naa..aa..\nab..ab..\nab..ab..\naaa.aaa.\naaaaaaaa\nkkkkkkkk", {'a': ('rosa', 3), 'b': ('rosa', 1), 'k': ('nogal', 1)}), ("aa..aa..\naa..aa..\nab..ab..\naaa.aaa.\naaaaaaaa\nkkkkkkkk", {'a': ('sol', 3), 'b': ('sol', 1), 'k': ('nogal', 1)})),
 'frascos': ('lila', g_frasco, ("..kk.....\n..ww..kk.\n.wrrw.ww.\nwrRrrwbbw\nwrrrrbBbb\n.wwww.ww.", {'k': ('miel', 2), 'w': ('vidrio', 4), 'r': ('coral', 2, 1), 'R': ('coral', 4, 1), 'b': ('azul', 2, 1), 'B': ('azul', 4, 1)}), (".....kk..\n.kk..ww..\n.ww.wggw.\nwyywgGggw\nyYyygggg.\n.ww..ww..", {'k': ('miel', 2), 'w': ('vidrio', 4), 'g': ('menta', 2, 1), 'G': ('menta', 4, 1), 'y': ('sol', 2, 1), 'Y': ('sol', 4, 1)})),
 'musica': ('rosa', g_musica, (".wwwwwww.\nwwwwwwwww\nyrrrrrrry\nryrryrryr\nrryrryrry\nyrrrrrrry\n.yyyyyyy.", {'w': ('crema', 4), 'y': ('oro', 3), 'r': ('coral', 2)}), ("oo.......\n.ooo...oo\n..oooooOo\n..ooOOOoo\n.ooo...oo\noo.......\n.........", {'o': ('oro', 2), 'O': ('oro', 4)})),
 'cometas': ('azul', g_cometa, (".p..p....\n.Pp.Pp.p.\n.Pp.Pp.Pp\n.PrpPrpPr\n.Pp.Pp.Pp\nbBbBbBbBb\nbbbbbbbbb\n.bbbbbbb.", {'p': ('papel', 3), 'P': ('papel', 2), 'r': ('coral', 2), 'b': ('azul', 1), 'B': ('azul', 3)}), ("..cc.t...\n..ccct.t.\n...cottt.\n.sssoo...\ns.sso.rr.\n....orrr.\n....h.r..\n....h....\n....h....\n....h....\n...bbb...\n...bbb...", {'c': ('coral', 3), 't': ('teal', 3), 's': ('sol', 3), 'r': ('lila', 3), 'o': ('oro', 4), 'h': ('miel', 2), 'b': ('madera', 2)})),
 'llaves': ('menta', g_llave, (".oo..ss..\no..os..s.\n.oo..ss..\n.o...s...\n.o...s...\n.oo..ss..\n.o...s...\n.oo..ss..", {'o': ('oro', 3), 's': ('hierro', 4)}), ("...sss...\n..s...s..\n..s...s..\n.ooooooo.\n.oOOooko.\n.oookkoo.\n.ooookoo.\n.ooooooo.", {'s': ('hierro', 3), 'o': ('oro', 2), 'O': ('oro', 4), 'k': ('noche', 1)})),
 'chatarra': ('cobre', g_iman, ("..g...g..\n..G..gGg.\n.gGg..w..\n..w...w..\n..w..www.\nmmmmmmmmm\nmMmMmMmMm\nkkkkkkkkk\nmMmMmMmMm\n.mmmmmmm.", {'g': ('oro', 2), 'G': ('oro', 4), 'w': ('hierro', 4), 'm': ('madera', 2), 'M': ('madera', 3), 'k': ('hierro', 2)}), ("...ss....\n.ssssss..\n.sskkss..\nssskksss.\n.ssssssc.\n.ss.ccccc\n...sscckc\n....ccccc\n.....ccc.", {'s': ('hierro', 3), 'k': ('noche', 1), 'c': ('cobre', 3)})),
}
ALTO = 88
def dilata(q, n):  # la forma crecida n píxeles
    r = q.copy()
    for _ in range(int(n * Z)): p = np.pad(r, 1); r = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return r
def puesto(que, abierto=True, noche=False):
    col, gig, izq, der = P[que]; L = Lienzo(72, ALTO + 6, 36, ALTO); x, y = L.x, L.y; T = L.en(0, -45)
    if abierto: gig(L, T, noche)
    else:  # lona amarrada: se adivina la forma
        A = Lienzo(72, ALTO + 6, 36, ALTO); gig(A, A.en(0, -45), False); q = dilata(A.v & (y < -45), 1.6); hw = np.where(q.any(1), 1, 0); bajo = np.maximum.accumulate(q, 0); q = bajo & (y < -42); n = 6; b = q.astype(float)
        for _ in range(3): b = (np.roll(b, n, 0) + np.roll(b, -n, 0) + np.roll(b, n, 1) + np.roll(b, -n, 1) + b) / 5
        L.pon(q, 'bordillo', 8 + b * 7 + np.sin(x * .75 + np.sin(y * .22) * 1.4) * .75 * np.clip((y + 75) / 22, 0, 1)); L.pon(q & ((np.abs(y + 51 + np.sin(x * .3)) < .8) | (np.abs(x + 4 + (y + 60) * .15) < .7)), 'miel', 18, tono=2)
    # postes, fondo y mesón
    q = L.caja(-23, -38, 23, -12); d = L.r(4, -25, 24, 16); prende = noche and abierto; L.pon(q, 'miel' if prende else 'madera', -4, tono=(np.where(d < .5, 3, np.where(d < .95, 2, 1)) if prende else np.where(y > -24, 1, 0)), luz=prende); L.pon(q & ((x % 6.6) < .9), tono=1 if prende else 0); L.pon(q & (np.abs(y + 28) < 1), 'miel' if prende else 'madera', -2, tono=4 if prende else 2, luz=prende)
    if abierto: [L.pon(L.caja(X, -28 - h, X + 3, -28.4), c, -2, tono=3 if prende else 2, luz=prende) for X, h, c in ((-19, 4, col), (-14, 3, 'crema'), (-9.5, 5, 'miel'), (7, 3, 'crema'), (11.6, 5, col), (16, 4, 'miel'))]
    for s in (-1, 1): L.pon(L.caja(min(s * 22, s * 26), -42, max(s * 22, s * 26), 0), 'madera', 4 + 1 - np.abs(np.abs(x) - 24) * .5)
    fr = L.caja(-26, -11, 26, 0); tablas(L, fr, 6.5, 'madera' if abierto else 'bordillo', 8, 5, var=.06)
    if not abierto: L.pon(fr & (((x - y) % 23) < 3) & (azar(np.floor(x / 6.5), 3) > .4), col, tono=1)
    L.pon(fr & (y > -2), 'nogal', 9); L.pon(L.caja(-28.5, -15, 28.5, -10.6, 1), 'miel' if abierto else 'nogal', 12)
    if abierto:
        L.pon(L.r(0, -5.6, 6.6, 5.6) < 1, 'oro', 9.6, tono=2); L.pon(L.r(0, -5.6, 5.4, 4.6) < 1, col, 10, tono=1); m = L.en(0, -3.2, 0, 0, .24, .24); A = Lienzo(72, ALTO + 6, 36, ALTO); gig(A, Marco(A, m.x, m.y), False); q = A.v & (L.r(0, -5.6, 5, 4.4) < 1); L.m[q] = A.m[q]; L.t[q] = 2; L.v[q] = True; L.t[q & (A.a > 11)] = 3
        for (g, p), X in ((izq, -21), (der, 12)): h = len(g.strip('\n').split('\n')); L.sella(g, X, -15 - h + (0 if que != 'llaves' or X > 0 else -9), p)
        toldo(L, L, -28, 28, -47, -36, 'pano', 7, 14, 3, 3)
        X = 31; L.pon(L.caja(25, -31, 33, -29.6), 'hierro', 9); L.pon(L.caja(X - .5, -30, X + .5, -27), 'hierro', 9); q = L.caja(X - 2.6, -26, X + 2.6, -20, .8); L.pon(q, 'luzv' if noche else 'vidrio', 10, tono=(np.where(L.r(X, -23, 2, 2.6) < 1, 4, 3) if noche else np.where(x < X, 4, 3)), luz=noche); L.pon(L.poli((X - 3.8, -25.6), (X, -28.6), (X + 3.8, -25.6)) | L.caja(X - 3.2, -20.4, X + 3.2, -19), 'cobre', 12)
    else:
        q = L.caja(-22, -38, 22, -15); tablas(L.en(0, -38), q, 5.8, 'nogal', 5, 7, 'y', .12); [L.pon(L.linea(p, 4.2), 'madera', 9) for p in ([(-20, -35), (19, -18)], [(-19, -17), (20, -34)])]; [L.pon(L.r(a, b, 1) < 1, 'hierro', 12, tono=3) for a, b in ((-18, -34), (17, -19), (-17, -18), (18, -33))]
        q = L.caja(-28, -47, 28, -38, 2); L.pon(q, 'pano', 13 + 4.5 - np.abs(y + 42.5) * .9, dt=-.1); [L.pon(L.caja(a, -48, a + 2.4, -36.6), 'miel', 19) for a in (-19, 16)]
        L.sella("ww....w\nw.w.w..\nww.w...\n.w..w..\nw.w....\n...w...", -22, -37, {'w': ('blanco', 1)}); L.sella("..g...\ng.gg.g\ngggGgg", -30, -2, {'g': ('hoja', 2), 'G': ('hoja', 3)}); L.sella(".g..\ngg.g\ngGgg", 24, -2, {'g': ('hoja', 2), 'G': ('hoja', 3)})
    return L
if __name__ == '__main__':
    from multiprocessing import Pool
    D = sys.argv[1]
    def uno(a): L = puesto(*a); return L.sale()
    ims = [uno((k, ab, n)) for k in P for ab, n in ((True, False), (True, True), (False, False))]; f = [junta_v([i for i in ims[a:a + 12]], esc=3) for a in (0, 12)]
    o = Image.new('RGB', (f[0].width, f[0].height * 2)); [o.paste(i, (0, k * f[0].height)) for k, i in enumerate(f)]; o.save(D + '/puestos.png')
