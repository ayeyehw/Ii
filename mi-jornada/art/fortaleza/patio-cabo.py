# El patio de armas del Cabo Torreón: el fondo de su pelea (384×224) y las ruedas que mueven las murallas. Usa el lienzo de ../catedral/sala.py con la piedra de jefes/muralla.png.
# Las losas de 16 px calzan con las casillas donde suben los bloques (OX 32, OY 64 en calabozo-torre.mjs). Uso: python3 patio-cabo.py <carpeta de salida>
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'catedral'))
import sala, numpy as np
sala.R.update({'muro': '1c1b30 34365a 4c507a 666c98 858db4', 'talla': '262742 484c74 6f769e 98a0c4 c8cee4', 'losaA': '1f2138 2f3252 3f4368 50557e 646a94', 'losaB': '24263f 363a5c 494e75 5c628c 737aa4', 'losaC': '191a2e 272a46 353959 444969 575d82', 'junta': '0f0f1c 161728 1f2036 282a44 34365a',
 'tapiz': '3c1024 6a1a2c a02a36 cf4440 f07a62', 'acero': '1a1c2c 33374c 565c74 868da4 c4cada', 'noche': '080a1e 0d1130 141a44 1e2860 34448a', 'ceniza': '17171f 20212e 2c2d3e 393b50 484a62'})
sala.N[:] = list(sala.R); sala.PAL = np.array([[[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()] for v in sala.R.values()], np.uint8)
from cosas import *
def galon(L, q, cx, cy, w, h, g, mat, alt, tono=None):  # las jinetas del cabo: una V acostada
    y = cy + np.abs(L.x - cx) / w * h * -1 + h; L.pon(q & (np.abs(L.x - cx) < w) & (np.abs(L.y - y) < g / 2), mat, alt, tono=tono)
def estandarte(L, cx, y0, y1, w=22):
    L.pon(L.caja(cx - w / 2 - 2, y0 - 2, cx + w / 2 + 2, y0 + 1), 'oro', 14); [esfera(L, cx + s * (w / 2 + 2), y0 - .5, 1.8, 'oro', 14) for s in (-1, 1)]
    q = (np.abs(L.x - cx) < w / 2) & (L.y > y0) & (L.y < y1 + 5 - np.abs(np.abs(L.x - cx) - w / 4) * 1.3); L.pon(q, 'tapiz', 9 + .9 * np.sin(L.x * .8), dt=.05 - (L.y - y0) / 300); L.pon(q & (np.abs(np.abs(L.x - cx) - w / 2 + 1.6) < .7), 'oro', 10, tono=2)
    for k in range(2): galon(L, q, cx, y0 + 6 + k * 7, w / 2 - 4, 6, 2.6, 'oro', 12, 3)
def saetera(L, cx, y): L.pon(L.caja(cx - 3, y - 8, cx + 3, y + 8), 'talla', 8); L.pon(L.caja(cx - 1.2, y - 6.4, cx + 1.2, y + 6.4) | L.caja(cx - 3, y - 1, cx + 3, y + 1), 'noche', -4, tono=0)
def torre(L, cx, w=46):  # torreón redondo pegado al muro, con su sombrero de almenas
    u = (L.x - cx) / (w / 2); q = (np.abs(u) < 1) & (L.y > 9) & (L.y < T + 2); al = 8 + 9 * np.sqrt(np.clip(1 - u * u, 0, 1)); f = np.floor(L.y / 7); a = np.arcsin(np.clip(u, -1, 1)) * 4.2 + (f % 2) * .5; b = np.minimum(np.minimum(a % 1, 1 - a % 1) * 6, np.minimum(L.y % 7, 7 - L.y % 7)); L.pon(q, 'muro', al + np.clip(b, 0, 1), dt=(np.sin(np.floor(a) * 91 + f * 37) * .06)); L.pon(q & (b < .4), 'junta', al)
    r = (np.abs(u) < 1.14) & (L.y > 5) & (L.y < 13); L.pon(r, 'talla', 13 + 9 * np.sqrt(np.clip(1 - (u / 1.14) ** 2, 0, 1)))
    for k in range(-2, 3): x = cx + math.sin(k * .52) * w * .57; g = 4.4 * math.cos(k * .5) + .8; L.pon((np.abs(L.x - x) < g) & (L.y > -1) & (L.y < 8), 'talla', 22, dt=.05 - abs(k) * .04)
    L.pon(q & (L.y > T - 5), 'talla', al + 3)
def patio():
    L = Lienzo(W, H); q = L.y >= T
    # el suelo: por fuera, losas grandes; por dentro, las trampas de 16 de donde salen las murallas
    losas(L, q, 32, 'losaC', 'losaA', 3, gris=.14); d = L.caja(32, 64, 352, 208)
    i, j = np.floor((L.x - 32) / 16), np.floor((L.y - 64) / 16); u, v = (L.x - 32) % 16, (L.y - 64) % 16; b = np.minimum(np.minimum(u, 16 - u), np.minimum(v, 16 - v)); rr = np.sin(i * 127.1 + j * 311.7) * 43758.5; rr -= np.floor(rr)
    for m, p in (('losaA', (i + j) % 2 < 1), ('losaB', (i + j) % 2 >= 1)): L.pon(d & p, m, np.clip(b / 1.1, 0, 1) * 1.1, dt=(rr - .5) * .12)
    L.pon(d & (b < .5), 'junta', 0); L.pon(d & (np.hypot(np.minimum(u, 16 - u) - 2.6, np.minimum(v, 16 - v) - 2.6) < .75) & (rr > .3), 'acero', 2, tono=3)
    m = (L.x > 29) & (L.x < 355) & (L.y > 61) & (L.y < 211) & ~d; L.pon(m, 'acero', 2, tono=2); L.pon(m & (np.abs((L.x + L.y) % 24 - 12) < .8), 'acero', 3, tono=4)  # riel de acero alrededor
    # la insignia, incrustada en el medio
    x, y = L.x - 192, (L.y - 136) / .8; r = np.hypot(x, y); e = r < 50; L.pon(e, 'losaC', 1.2); L.pon((r < 50) & (r > 47), 'oro', 1.8, tono=2); L.pon((r < 46) & (r > 34), 'tapiz', 1.4, tono=2 - ((np.arctan2(y, x) * 24 / math.tau) % 1 < .5)); L.pon((r < 34) & (r > 32), 'oro', 1.8, tono=2); L.pon(r < 32, 'ceniza', 1.2, tono=1 + ((L.x + L.y * 1.25) % 9 < 1))
    for k in range(12): a = k * math.pi / 6; L.pon(L.disco(192 + 40.4 * math.cos(a), 136 + 32.3 * math.sin(a), 1.7, 1.4), 'oro', 2, tono=3)
    for k in range(3): galon(L, r < 31, 192, 116 + k * 10.5, 21, 11, 5.4, 'oro', 2.4, 2); galon(L, r < 31, 192, 115 + k * 10.5, 20, 11, 1.4, 'oro', 2.6, 4)
    # lo que dejaron las peleas anteriores: tizne de cañonazos, grietas y una que otra losa hundida
    ti = ruido(W * Z, H * Z, 9, 7)
    for cx, cy, R0 in ((92, 88, 15), (300, 176, 18), (272, 92, 10), (110, 186, 11)): rr2 = np.hypot(L.x - cx, (L.y - cy) / .75) / R0; z = q & (rr2 + ti * .7 < 1.15); L.pon(z, 'ceniza', .4, tono=np.where(rr2 + ti * .7 < .7, 0, 1))
    grietas(L, q, 13, 21)
    # el muro: almenas contra la noche, saeteras y estandartes
    sillares(L, L.y < T, 14, 7, 'muro', 0, 11); L.pon(L.y < 8, 'noche', -12, tono=np.clip(np.floor(L.y / 3), 0, 2)); [L.pon(L.disco((k * 61 + 13) % 384, 1.5 + (k * 5) % 6, .6), 'luna', tono=1 + k % 2) for k in range(16)]
    for k in range(25): L.pon(L.caja(k * 16 - 1, 1, k * 16 + 9, 9), 'talla', 9)
    L.pon(L.caja(0, 8, W, 13), 'talla', 10 - np.abs(L.y - 10.5) * .5); L.pon(L.caja(0, T - 4, W, T), 'talla', 9, dt=-.05)
    for x in (136, 168, 216, 248): saetera(L, x, 33)
    for x in (104, 280): estandarte(L, x, 17, 38)
    for x in (22, 362): torre(L, x)
    bordes(L); Image.fromarray(sombra(L.sale(), .9)).save(OUT + '/patio-cabo.png', optimize=True)
def rueda(L, f):  # engranaje: 4 cuadros y ya dio un diente
    x, y = L.x - 13, L.y - 13; r = np.hypot(x, y); a = (np.arctan2(y, x) / math.tau * 10 + f / 4) % 1; q = r < 9 + 2.6 * (np.abs(a - .5) > .24); L.pon(q, 'acero', 4 - np.abs(r - 8) * .3); L.pon((r < 7) & (r > 3.4), 'acero', 1, tono=0); b = (np.arctan2(y, x) / math.tau * 5 + f / 8) % 1; L.pon((r < 7.6) & (np.abs(b - .5) * r * 1.25 < 1.3), 'acero', 4); L.pon(r < 3.2, 'oro', 6 - r * .6)
if __name__ == '__main__': patio(); tira('patio-ruedas', 26, 26, rueda, 4)
