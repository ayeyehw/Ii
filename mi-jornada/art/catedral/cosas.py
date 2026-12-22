# Lo suelto de la Catedral: columna, campana, fuente, balas y estallidos. Usa el lienzo de sala.py. Uso: python3 cosas.py <carpeta de salida>
from sala import *
def tira(n, w, h, fn, cuadros, borde=True):
    o = Image.new('RGBA', (w * cuadros, h))
    for f in range(cuadros):
        L = Lienzo(w, h, claro=True); fn(L, f); a = L.sale(sombra=2)
        if borde:
            s = a[..., 3] > 0; p = np.pad(s, 1); b = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~s; a[b] = (24, 17, 36, 255)
        o.paste(Image.fromarray(a), (f * w, 0))
    o.save(f'{OUT}/{n}.png', optimize=True)
def esfera(L, x, y, r, mat, alt=0, ky=1, **k): L.pon(L.disco(x, y, r, r * ky), mat, alt + r * np.sqrt(np.clip(1 - ((L.x - x) / r) ** 2 - ((L.y - y) / (r * ky)) ** 2, 0, 1)) * 1.1, **k)
def cil(L, cx, w, y0, y1, mat, alt=0, est=0):  # fuste, con estrías si se pide
    u = (L.x - cx) / (w / 2); L.pon((np.abs(u) < 1) & (L.y >= y0) & (L.y < y1), mat, alt + w / 2 * np.sqrt(np.clip(1 - u * u, 0, 1)) + (.5 * np.sin(np.arcsin(np.clip(u, -1, 1)) * est) if est else 0))
def columna(L, f):
    cil(L, 11, 13, 10, 42, 'marmol', 0, 9)
    for y0, y1, w, m in ((3, 6, 20, 'marmol'), (6, 8, 17, 'marmol'), (8, 10, 14, 'oro'), (41, 43, 15, 'oro'), (43, 46, 18, 'marmol'), (46, 50, 20, 'marmol')): cil(L, 11, w, y0, y1, m, 2)
    L.pon(L.linea([(8, 18), (10, 22), (9, 26), (12, 30)], .9), 'junta', 3, tono=0)
def campana(L, f):
    u = (L.x - 17); w = np.interp(L.y, [4, 7, 12, 18, 23, 25], [2, 6, 8.5, 9.5, 13, 14]); q = (np.abs(u) < w) & (L.y > 4) & (L.y < 26); L.pon(q, 'oro', 1.1 * np.sqrt(np.clip(w * w - u * u, 0, 999)), dt=.04)
    for y in (13, 21): L.pon(q & (np.abs(L.y - y) < .8), 'oro', tono=1)
    esfera(L, 17, 27, 3.2, 'negro', 2); L.pon(L.caja(15.5, 0, 18.5, 5), 'madera', 4); L.pon(L.disco(17, 17, 2), 'rojo', 16, tono=3); L.pon(q & (np.abs(u + 5 + (L.y - 14) * .28) < .9) & (L.y > 8) & (L.y < 20), 'oro', tono=4)
def fuente(L, f):  # taza baja con una urna que rebalsa; el agua corre en 4 cuadros
    cx = 32; L.pon(L.disco(cx, 57, 30, 11), 'marmol', 7 - np.abs(np.hypot((L.x - cx) / 30, (L.y - 57) / 11) - .92) * 14); L.pon(L.disco(cx, 53, 30, 10.5), 'marmol', 9); L.pon(L.disco(cx, 53, 27, 8.6), 'agua', 2, tono=np.clip(np.floor(2.2 + 1.5 * np.sin(np.hypot(L.x - cx, (L.y - 53) * 3) * .75 - f * TAU4)), 0, 4))
    for k in range(8): a = k * math.pi / 4 + .4; L.pon(L.disco(cx + 28.5 * math.cos(a), 53 + 9.6 * math.sin(a), 1.5, 1.2), 'oro', 12)
    cil(L, cx, 9, 27, 52, 'marmol', 6); L.pon(L.disco(cx, 28, 15, 5.5), 'marmol', 11); L.pon(L.disco(cx, 26.5, 15, 5), 'marmol', 13); L.pon(L.disco(cx, 26.5, 12.6, 3.7), 'agua', 9, tono=2 + (np.sin(L.x * .9 + f * TAU4) > .4)); esfera(L, cx, 15, 5.5, 'marmol', 10, 1.25); cil(L, cx, 6, 7, 10, 'oro', 14)
    for s in (-1, 1): x = cx + s * (3 + 6 * np.sqrt(np.clip((L.y - 9) / 17, 0, 1))); L.pon((np.abs(L.x - x) < 1.3) & (L.y > 8) & (L.y < 26), 'agua', 14, tono=3 + (np.sin(L.y * 1.1 - f * TAU4) > .2))
    for x0 in (-13, -7, 7, 13): x = cx + x0 * (1 + .1 * np.sqrt(np.clip((L.y - 28) / 24, 0, 1))); L.pon((np.abs(L.x - x) < 1.5) & (L.y > 28.5) & (L.y < 54 - abs(x0) * .1), 'agua', 15, tono=2 + (np.sin(L.y * .8 - f * TAU4 + x0) > 0) + (np.sin(L.y * .8 - f * TAU4 + x0) > .8)); L.pon(L.disco(cx + x0 * 1.1, 54, 3.4, 1.3), 'agua', 15, tono=4)
TAU4 = math.tau / 4
def gato(L, cx, cy, r, mat, cara=1, enojo=0, alt=0):
    for s in (-1, 1): L.pon((np.abs(L.x - cx - s * r * .62) < (L.y - (cy - r * 1.35)) * .55) & (L.y < cy) & (np.abs(L.x - cx - s * r * .62) < r * .45), mat, alt + r * .5)
    esfera(L, cx, cy, r, mat, alt, .92)
    if cara:
        for s in (-1, 1): L.pon(L.disco(cx + s * r * .42, cy - r * .05, max(.8, r * .15), max(1.1, r * .24)), 'negro', alt + r * 1.4, tono=0)
        L.pon(L.disco(cx, cy + r * .32, max(.7, r * .12), max(.5, r * .09)), 'negro', alt + r * 1.4, tono=0)
def bala_gato(L, f): gato(L, 10, 11.5 + [0, -.8, 0, .8][f], 7, 'ambar'); L.pon(L.disco(7, 8, 1.4), 'luna', tono=2)
def corazon(L, f):
    r = [5, 5.8][f]; q = L.disco(12 - r * .78, 9, r) | L.disco(12 + r * .78, 9, r) | ((np.abs(L.x - 12) * 1.02 + (L.y - 9) * .95 < r * 1.75) & (L.y > 9)); L.pon(q, 'lila', 3 + r * .7 * np.sqrt(np.clip(1 - ((L.x - 12) / 13) ** 2 - ((L.y - 10) / 11) ** 2, 0, 1)) * 2); L.pon(L.linea([(12, 5), (10, 9), (13.5, 12), (11.5, 17)], 1.1), 'rojo', tono=3); L.pon(L.disco(7.5, 7, 1.6), 'luna', tono=2)
def aro(L, f):
    r = np.hypot(L.x - 10, L.y - 10); an = np.arctan2(L.y - 10, L.x - 10); L.pon((r < 7.6) & (r > 4.2), 'ambar', 3 - np.abs(r - 5.9)); k = np.abs(((an / math.tau * 6 + f / 3) % 1) - .5) * 2; L.pon((r > 7) & (r < 7 + 2.4 * k), 'oro', 1); L.pon((r < 7) & (r > 5.4) & (k > .75), 'luna', tono=2)
def bomba(L, f):
    c = [0, 1, 2, 1, 0][f]; gato(L, 9, 10.6, 5.6, 'rojo', 0); [L.pon(L.disco(9 + s * 2.4, 10.4, 1, 1.4), 'ambar', tono=3) for s in (-1, 1)]; L.pon(L.linea([(9, 5), (10.5, 3)], 1.1), 'madera', 8, tono=3); L.pon(L.disco(11, 2.6, 1.3 + .5 * (c % 2)), 'llama', tono=1 + c)
def bomba_grande(L, f):
    gato(L, 30, 32, 21, 'lila', 0); [(L.pon(L.disco(30 + s * 8.5, 30, 4.2, 5.4), 'ambar', 30, tono=2 + (L.y < 30)), L.pon(L.disco(30 + s * 8.5, 30.5, 1.3, 4), 'negro', 31, tono=0)) for s in (-1, 1)]
    q = L.disco(30, 38, 10, 7.5) & (L.y > 38.5); L.pon(q, 'rojo', 28, tono=1); L.pon(q & (L.y < 42.5 - np.abs((L.x % 5) - 2.5) * 1.6), 'luna', 30, tono=1); L.pon(L.disco(21, 19, 4, 2.4), 'lila', tono=4); cil(L, 30, 8, 8, 13, 'oro', 26); L.pon(L.linea([(30, 8), (34, 4), (38, 5)], 1.6), 'madera', 8, tono=3); esfera(L, 39, 5, 3, 'llama', 10, tono=3); L.pon(L.disco(39, 5, 1.4), 'llama', tono=4)
def pilar_bala(L, f): esfera(L, 6, 6, 4.7, 'rojo', 0); L.pon(L.disco(5.6, 5.6, 2.3), 'ambar', tono=3); L.pon(L.disco(5.2, 5.2, 1.1), 'luna', tono=2)
def ojo_aro(L, f): r = np.hypot((L.x - 11), (L.y - 10)); L.pon((r < 6.4) & (r > 3), 'ambar', 3 - np.abs(r - 4.7)); L.pon(L.disco(11, 10, 1.5), 'rojo', tono=3)
def ojo_punta(L, f):  # pluma filosa que apunta a la derecha
    u = (L.x - 2) / 17; w = 4.4 * np.sqrt(np.clip(u, 0, 1)) * (1 - np.clip(u, 0, 1)) * 2.1; q = (np.abs(L.y - 6.5) < w) & (u > 0) & (u < 1); L.pon(q, 'luna', tono=np.where(L.y < 6.5, 2, 0)); L.pon(q & (np.abs(L.y - 6.5) < .55), 'ambar', tono=2); L.pon(q & (u > .72), 'ambar', tono=np.where(L.y < 6.5, 3, 2))
def nube(L, cx, cy, r, seed, corte, cols, k=1):  # bola que se deshace: el ruido la va comiendo
    w, h = L.x.shape[1], L.x.shape[0]; n = ruido(w, h, 28, seed) * .62 + ruido(w, h, 11, seed + 1) * .38; d = np.hypot(L.x - cx, (L.y - cy) * k) / r; v = 1.05 - d + (n - .5) * 1.1
    for c, (m, t) in zip(corte, cols): L.pon(v > c, m, tono=t)
def explosion(L, f):
    t = f / 13; r = 21 * (1 - (1 - min(1, t * 2.1)) ** 2) + 2; y = 34 - 10 * t; q = max(0, t - .32) * 1.75
    nube(L, 24, y, r, 3, (.12 + q * .9, .24 + q * 1.05, .4 + q * 1.4, .56 + q * 2, .74 + q * 3), (('humo', 0), ('humo', 1), ('rojo', 2), ('llama', 1), ('llama', 3)), 1.05)
    if t < .3: L.pon(L.disco(24, y, r * .5), 'llama', tono=4)
    for i in range(9): a = i * .698 + .3; d = 24 * min(1, t * 1.5); L.pon(L.disco(24 + math.cos(a) * d * .95, y + math.sin(a) * d * .85 + 16 * t * t, 1.3 * (1 - t) + .1), 'llama', tono=2)
def estalla(L, f):  # estrella de luz con vidrios de colores
    t = f / 7; r = 12.5 * (1 - (1 - t) ** 2); an = np.arctan2(L.y - 14, L.x - 13); d = np.hypot(L.x - 13, L.y - 14)
    if f < 4: L.pon(d < (5 + 7 * (np.abs(((an / math.tau * 4) % 1) - .5) * 2) ** 3) * (1 - t * 1.2), 'luna', tono=2)
    for i in range(10):
        a = i * .628 + (i % 3) * .2; x, y, s = 13 + math.cos(a) * r, 14 + math.sin(a) * r * .95 + 4 * t * t, 2.5 * (1 - t * .85); u, v = (L.x - x), (L.y - y); L.pon(np.abs(u * math.cos(a + t * 3) + v * math.sin(a + t * 3)) + np.abs(v * math.cos(a + t * 3) - u * math.sin(a + t * 3)) * 1.8 < s, ['rojo', 'azul', 'ambar', 'verde', 'lila'][i % 5], tono=3 - (i % 2))
def rayo(L, f):  # cae desde arriba y se abre en el piso
    g = np.random.default_rng(20 + f); k = [1, 1.25, .9, .6, .35][f]; p = [(30 + g.uniform(-9, 9) * (1 - i / 7), i * 7.6) for i in range(8)]; p[-1] = (30, 53); L.pon(L.linea(p, 5.5 * k), 'lila', tono=1); L.pon(L.linea(p, 3.2 * k), 'lila', tono=3); L.pon(L.linea(p, 1.4 * k), 'luna', tono=2)
    for i in range(6): a = i * 1.047 + f * .4; q = [(30, 53), (30 + math.cos(a) * 9, 53 + math.sin(a) * 3 + g.uniform(-2, 2)), (30 + math.cos(a) * 21 * min(1, .5 + f * .2), 53 + math.sin(a) * 5.5)]; L.pon(L.linea(q, 2.2 * k), 'lila', tono=2); L.pon(L.linea(q, .9 * k), 'luna', tono=1)
    for i in (2, 4): x, y = p[i]; L.pon(L.linea([(x, y), (x + g.uniform(-12, 12), y + 6), (x + g.uniform(-15, 15), y + 11)], 1.3 * k), 'lila', tono=3)
for n, w, h, c, b in (('columna', 22, 50, 1, 1), ('campana', 34, 32, 1, 1), ('fuente', 64, 70, 4, 1), ('bala_gato', 20, 22, 4, 1), ('corazon', 24, 22, 2, 1), ('aro', 20, 20, 3, 1), ('bomba', 18, 18, 5, 1), ('bomba_grande', 61, 56, 1, 1), ('pilar_bala', 12, 12, 1, 1), ('ojo_aro', 22, 20, 1, 1), ('ojo_punta', 21, 13, 1, 1), ('explosion', 48, 60, 14, 0), ('estalla', 26, 28, 8, 1), ('rayo', 60, 60, 5, 0)):
    tira(n.replace('_', '-'), w, h, globals()[n], c, b)
