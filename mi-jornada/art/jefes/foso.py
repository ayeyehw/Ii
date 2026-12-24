# El Foso: la sala del Chef cuando el demonio la rompe. Mismo piso del Infierno (infierno.png), más grande y colgado sobre la lava.
# Uso: python3 -B foso.py ../../public/jornada/calabozo ../../public/jornada/calabozo/jefes
# foso.png: el piso entero con el fondo de la caverna; foso-muros.png: pared izquierda, derecha y de arriba, sanas y rotas; foso-pedazos.png: los 7 pedazos; foso-lava.png: 4 cuadros.
import sys, math, numpy as np
from PIL import Image
I, O = sys.argv[1:3]; W, H = 608, 416; INF = Image.open(I + '/infierno.png').convert('RGBA'); h = lambda s: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.split()], np.uint8)
ROCA, MAG = h('120a10 1e1218 2c1b20 3e282a 553a36 70504a'), h('5a1206 a32408 e04a0c ff8a1e ffc83c fff0a0')
AR = (52, 74, 556, 250)  # la losa
PED = [(134, 104), (304, 96), (474, 104), (96, 204), (226, 208), (382, 208), (512, 204)]  # centro de cada pedazo
PISO, GRI = [(7, 7), (48, 7), (89, 7)], [(130, 7), (171, 7), (212, 7)]
def ruido(w, h_, c, seed, tw=0, th=0):
    g = np.random.default_rng(seed).random(((th // c) if th else h_ // c + 3, (tw // c) if tw else w // c + 3)); y, x = np.mgrid[0:h_, 0:w] / c; i, j = y.astype(int), x.astype(int); u, v = y - i, x - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); n, m = g.shape; q = lambda a, b: g[a % n, b % m]
    return (q(i, j) * (1 - v) + q(i, j + 1) * v) * (1 - u) + (q(i + 1, j) * (1 - v) + q(i + 1, j + 1) * v) * u
Y, X = np.mgrid[0:H, 0:W]; N1, N2, N3 = ruido(W, H, 14, 1), ruido(W, H, 5, 2), ruido(W, H, 40, 3); borde = (N1 - .5) * 16 + (N2 - .5) * 7
def base():  # el mismo damero de rocas de la sala de siempre
    o = Image.new('RGBA', (W, H)); d = 4
    for j, y in enumerate(range(44, H, 36)):
        for i, x in enumerate(range(122 - 36 * 4, W, 36)): k = ((i + 11 * 3 - 4) * 7 + j * 13 + (i + 7) * j) % 11; o.paste(INF.crop((*(GRI[k % 3] if k < 1 else PISO[k % 3]), *[v + 37 for v in (GRI[k % 3] if k < 1 else PISO[k % 3])])), (x, y))
    a = np.array(o); cx, cy = 304, 162  # el emblema: un plato con cubiertos, gastado, tallado en el piso
    x, y = X - cx, (Y - cy) * 1.28; r = np.hypot(x, y); g = N1 > .36
    an = ((np.abs(r - 74) < 1.6) | (np.abs(r - 66) < .8) | (np.abs(r - 40) < 1)) & g
    te = (np.abs(x + 104) < 1.6) & (np.abs(y) < 58) | (np.abs(np.abs(x + 104) - 5) < 1.2) & (y > -58) & (y < -26) | (np.abs(y + 26) < 1.4) & (np.abs(x + 104) < 6) | (np.abs(x - 104) < 1.8) & (np.abs(y) < 58) | (np.abs(x - 107) < 3 - (y + 58) * .02) & (y > -58) & (y < -6)
    m = an | (te & g); lum = a[..., :3].sum(-1); a[m, :3] = np.where((lum[m] > 105)[:, None], h('a8702c')[0], h('6e4420')[0]); so = np.roll(m, 1, 0) & ~m; a[so, :3] = (a[so, :3] * .55).astype(np.uint8); return a
SUELO = base()
def isla(q, alto, orilla=True, seed=0):  # recorta el piso y le pone canto y barranco hasta la lava
    o = np.zeros((H, W, 4), np.uint8); o[q] = SUELO[q]; up = q & ~np.roll(q, 1, 0); dn = q & ~np.roll(q, -1, 0); le = q & ~np.roll(q, 1, 1); ri = q & ~np.roll(q, -1, 1)
    for k, c in ((up | le, 4), (ri, 1), (dn | np.roll(dn, -1, 0) & q, 5)): o[k, :3] = ROCA[c]; o[k, 3] = 255
    d = np.zeros((H, W), int); libre = np.full(W, -1)
    for y in range(1, H): c = q[y - 1] & ~q[y]; libre = np.where(q[y], -1, np.where(c, 1, np.where(libre > 0, libre + 1, -1))); d[y] = np.where(libre > 0, libre, 0)
    col = np.floor(X / 5 + N2 * 2.2); rr = np.sin(col * 127.1 + np.floor((d + rng_col(col)) / 9) * 311.7) * 43758.5; rr -= np.floor(rr); fin = alto + (N2 - .5) * 10 + (N1 - .5) * 10; b = (d > 0) & (d < fin)
    t = 2 + (rr > .45).astype(int) + (rr > .8) - (d > alto * .55); t = np.where((X / 5 + N2 * 2.2) % 1 < .16, 0, t); o[b, :3] = ROCA[np.clip(t, 0, 4)][b]; o[b, 3] = 255
    for c, z in ((1, 9), (2, 5), (3, 2)): k = b & (d > fin - z - (N2 * 4)); o[k, :3] = MAG[c]
    return o
def rng_col(c): r = np.sin(c * 57.3) * 4375.5; return (r - np.floor(r)) * 9
losa = (X > AR[0] + borde) & (X < AR[2] - borde) & (Y > AR[1] + borde * .6) & (Y < AR[3] - borde * .7)
def caverna(o):  # al fondo: la pared de la caverna con dos cascadas de lava, cadenas y colmillos de roca
    f = Y < 60 + (N1 - .5) * 26 + 8 * np.sin(X / 37); lib = f & (o[..., 3] == 0); c = np.floor(X / 11 + N3 * 5); rr = np.sin(c * 91.7 + np.floor(Y / 17 + c * .37) * 47.1) * 4375.8; rr -= np.floor(rr); t = np.clip((rr * 2.4).astype(int) + (Y > 34) - (N3 > .6), 0, 3); t = np.where((X / 11 + N3 * 5) % 1 < .12, 0, t); o[lib, :3] = ROCA[t][lib]; o[lib, 3] = 255
    for cx, w in ((92, 17), (506, 21), (352, 8)):
        k = lib & (np.abs(X - cx - 3 * np.sin(Y / 9)) < w / 2 + 2 * np.sin(Y / 7 + cx)); q = np.abs(X - cx - 3 * np.sin(Y / 9)) / (w / 2); o[k, :3] = MAG[np.clip(4 - (q * 3.2).astype(int) - (np.sin(X * 1.7 + cx) > .75), 1, 4)][k]
        g = lib & ~k & (np.abs(X - cx) < w / 2 + 7); o[g, :3] = h('4a1a14')[0]
    e = f & ~np.roll(f, -1, 0) & (o[..., 3] > 0) & lib; o[e, :3] = MAG[2]; return o
Image.fromarray(caverna(isla(losa, 24))).save(O + '/foso.png', optimize=True)
# ---------- los siete pedazos ----------
CW, CH = 168, 128; hoja = Image.new('RGBA', (CW * 4, CH * 2)); D = np.stack([np.hypot((X - x) * (.98 if i < 3 else 1.12), (Y - y) * 1.35) for i, (x, y) in enumerate(PED)]); od = np.sort(D, 0); cual = D.argmin(0); cerca = od[1] - od[0]
for i, (x, y) in enumerate(PED):
    q = losa & (cual == i) & (cerca > 13 + (N2 - .5) * 7); im = Image.fromarray(isla(q, 18)).crop((x - CW // 2, y - 56, x + CW // 2, y - 56 + CH)); hoja.paste(im, ((i % 4) * CW, i // 4 * CH)); yy, xx = np.nonzero(q); print(i, 'caja', xx.min(), yy.min(), xx.max(), yy.max())
hoja.save(O + '/foso-pedazos.png', optimize=True)
# ---------- paredes: sanas a la izquierda, rotas a la derecha ----------
BR = h('140c10 24161a 38242a 4e3436 684a48 86645c')
def ladrillos(w, al, bw, bh, techo, seed):
    a = np.zeros((al, w, 4), np.uint8); y, x = np.mgrid[0:al, 0:w]; f = y // bh; xx = x + (f % 2) * (bw // 2); c = xx // bw; rr = np.sin(f * 127.1 + c * 311.7 + seed) * 43758.5; rr -= np.floor(rr); t = 2 + (rr > .5) - (rr < .16); t = np.where((xx % bw == 0) | (y % bh == bh - 1), 0, np.where((y % bh == 0) | (xx % bw == 1), t + 1, t)); a[..., :3] = BR[np.clip(t, 0, 5)]; a[..., 3] = 255
    if techo: a[:, :2, :3] = BR[5]; a[:, 2, :3] = BR[1]; a[:, -2:, :3] = BR[1]
    return a
lado = ladrillos(20, 206, 9, 12, True, 4); lado[-16:] = ladrillos(20, 16, 8, 5, False, 9); lado[-17, :, :3] = BR[5]; lado[-1, :, :3] = BR[0]
arriba = Image.new('RGBA', (376, 52)); mu = INF.crop((38, 48, 85, 101))
for x in range(0, 376, 46): arriba.paste(mu.crop((0, 0, 47, 50)), (x, 0))
arriba = np.array(arriba)
def rota(a, seed, abajo):  # quedan los dientes del borde
    al, w = a.shape[:2]; y, x = np.mgrid[0:al, 0:w]; n, m = ruido(w, al, 9, seed), ruido(w, al, 3, seed + 1); f = al * abajo + (n - .5) * 18 + (m - .5) * 6; b = a.copy(); q = (y < f) if w > 100 else ((np.abs(y - al / 2) < al * .5 - 12 - (n - .5) * 16)); b[q] = 0; e = ~q & np.roll(q, 1, 0); b[e & (b[..., 3] > 0), :3] = BR[5]; return b
mur = Image.new('RGBA', (376 + 96, 206)); mur.paste(Image.fromarray(arriba), (0, 0)); mur.paste(Image.fromarray(rota(arriba, 5, .72)), (0, 60)); [mur.paste(Image.fromarray(a), (376 + i * 24, 0)) for i, a in enumerate((lado, rota(lado, 8, 0), lado[:, ::-1], rota(lado[:, ::-1], 12, 0)))]; mur.save(O + '/foso-muros.png', optimize=True)
# ---------- lava: mosaico de 96 que calza por los cuatro lados ----------
L = 96; lv = Image.new('RGBA', (L * 4, L)); yy, xx = np.mgrid[0:L, 0:L]
for f in range(4):
    a = f / 4 * math.tau; g = lambda c, s: ruido(L, L, c, s, L, L); wx = (g(24, 21) - .5) * 26 + 3 * np.sin(yy / L * math.tau * 2 + a); wy = (g(24, 22) - .5) * 26 + 3 * np.cos(xx / L * math.tau * 2 + a); px, py = ((xx + wx) % L), ((yy + wy) % L)
    pts = np.random.default_rng(7).random((15, 2)) * L; pts = pts + 2.4 * np.stack([np.sin(a + np.arange(15)), np.cos(a + np.arange(15) * 1.7)], 1); dd = np.stack([np.hypot((px - p[0] + L / 2) % L - L / 2, ((py - p[1] + L / 2) % L - L / 2) * 1.3) for p in pts]); dd.sort(0); v = dd[1] - dd[0]; k = np.where(v < 1.1, 3, np.where(v < 2.6, 2, np.where(v < 7.5, 1, 0))); k = np.where((v > 9) & (g(12, 25) > .6), 1, k); im = np.zeros((L, L, 4), np.uint8); im[..., :3] = h('3a0e0a 6a180a b8380e f07a1c')[k]; im[..., 3] = 255; lv.paste(Image.fromarray(im), (f * L, 0))
lv.save(O + '/foso-lava.png', optimize=True)
