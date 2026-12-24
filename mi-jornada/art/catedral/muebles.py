# Los muebles de las salas hechas a mano de la Catedral, el piso sin luz y los haces de los vitrales sueltos (para poder moverlos). Usa el lienzo de sala.py.
# Uso: python3 muebles.py <carpeta de salida>  →  muebles.png, haces.png, sala-vigilia.png y, en pantalla, la tabla de recortes
from cosas import *
def pata(L, x0, x1, y0, y1, m='madera', alt=2): L.pon(L.caja(x0, y0, x1, y1), m, alt)
def tablon(L, x0, y0, x1, y1, m, alt, veta=0):  # tabla con canto claro arriba y veta
    q = L.caja(x0, y0, x1, y1); b = np.minimum(np.minimum(L.x - x0, x1 - L.x), np.minimum(L.y - y0, y1 - L.y)); L.pon(q, m, alt + np.clip(b / 1.2, 0, 1) * 1.2)
    if veta: L.pon(q & (np.abs((L.y - y0 + .8 * np.sin(L.x * .35 + veta)) % 5 - 2.5) < .35) & (b > 1), m, tono=1)
def banca(L):  # se ve el respaldo, con su cojín largo y las dos cabeceras talladas
    for x in (4, 42): pata(L, x - 2, x + 2, 18, 26)
    tablon(L, 3, 16, 43, 21, 'madera2', 5); L.pon(L.caja(5, 14, 41, 18), 'tapiz', 6, tono=np.where(L.y < 15.4, 3, 2)); tablon(L, 3, 4, 43, 14, 'madera', 7, 1)
    for k in range(4): x = 9.5 + k * 9; L.pon(L.caja(x - 3, 6, x + 3, 12), 'madera', 6.4, tono=1); r = np.abs(L.x - x) + np.abs(L.y - 9); L.pon(r < 2.6, 'oro', 8, tono=2); L.pon(r < 1.2, 'tapiz', 8, tono=3)
    tablon(L, 2, 2.4, 44, 5, 'madera2', 10)
    for x in (3.5, 42.5): cil(L, x, 5, 3, 25, 'madera2', 9); esfera(L, x, 2.8, 2.3, 'oro', 12)
def velon(L, on=True, f=0):  # candelabro de pie con tres velas; f: cuadro de la llama
    cil(L, 9, 3, 13, 32, 'oro', 5); L.pon(L.disco(9, 34, 6.5, 2.6), 'oro', 6 - np.abs(L.x - 9) * .4); L.pon(L.disco(9, 32.4, 4, 1.7), 'oro', 9)
    for y in (18, 25): esfera(L, 9, y, 2.4, 'oro', 7)
    q = L.linea([(2.5, 11), (3.5, 14), (9, 15.5), (14.5, 14), (15.5, 11)], 1.7); L.pon(q, 'oro', 8)
    for x, y, h in ((2.5, 11, 4), (15.5, 11, 4), (9, 13, 7)):
        L.pon(L.disco(x, y, 2.5, 1.1), 'oro', 11); L.pon(L.caja(x - 1.3, y - h, x + 1.3, y), 'cera', 11, tono=np.where(L.x < x + .4, 2, 1))
        if on: a = [0, .5, -.4][(f + int(x)) % 3]; L.pon(L.disco(x + a * .5, y - h - 2, 1.3, 2.3 + a * .4), 'llama', 13, tono=np.where(L.disco(x, y - h - 1.4, .75, 1.3), 4, 2))
        else: L.pon(L.linea([(x, y - h), (x + .3, y - h - 1.2)], .8), 'negro', 12, tono=1)
def confesionario(L, abre=0):  # madera, frontón en punta y cortina; abre: 0 cerrada, 1 a medias, 2 abierta
    tablon(L, 2, 12, 40, 50, 'madera', 6); cil(L, 4.5, 6, 11, 50, 'madera2', 9); cil(L, 37.5, 6, 11, 50, 'madera2', 9); tablon(L, 1, 48, 41, 53, 'madera2', 10)
    q = (np.abs(L.x - 21) < (L.y + 1) * 1.55) & (L.y > 2) & (L.y < 13) & (L.x > 1) & (L.x < 41); L.pon(q, 'madera2', 11 - np.abs(L.y - 8) * .2); L.pon(q & (np.abs(np.abs(L.x - 21) - (L.y + 1) * 1.55) < 2.2), 'oro', 13); L.pon(L.caja(1, 11.4, 41, 13), 'oro', 13)
    L.pon(L.disco(21, 8, 2.7), 'oro', 14); L.pon(L.disco(21, 8, 1.6), 'azul', 15, tono=3)
    v = L.arco(21, 24, 14, 27, 48); L.pon(v, 'negro', -4, tono=np.clip(np.floor((L.y - 20) / 11), 0, 1))
    a = [12.5, 7, 3.4][abre]; u = L.x - 21; c = v & (np.abs(u) > 12 - a) if abre else v; L.pon(c, 'tapiz', 6 + 1.3 * np.sin(L.x * (1.5 + abre * .5) + L.y * .03 * u)); L.pon(c & (L.y > 45.6), 'oro', 7, tono=2)
    if abre == 0: L.pon(L.caja(16, 27, 26, 32), 'madera2', 9); [L.pon(L.linea([(16.5 + k * 3, 27.5), (18.5 + k * 3, 31.5)], .7) | L.linea([(18.5 + k * 3, 27.5), (16.5 + k * 3, 31.5)], .7), 'negro', 10, tono=1) for k in range(3)]
def estante(L, i=0):  # librero suelto, con el lomo de los libros y unas velas encima
    libros(L, 1, 47, 6, 40, 31 + i); tablon(L, 0, 4, 48, 8, 'madera2', 10); tablon(L, 0, 38, 48, 43, 'madera2', 9)
    for x in (1.8, 46.2): cil(L, x, 3.6, 7, 42, 'madera2', 9); L.pon(L.disco(x, 40.5, 1.1), 'oro', 14)
    for k, (x, h, m) in enumerate(((8, 3, 'libroR'), (15, 2, 'libroA'), (34, 3, 'libroO'))): L.pon(L.caja(x - 4, 4 - h, x + 4, 4), m, 11 + k, tono=np.where(L.y < 5 - h, 3, 2))
def atril(L):  # el libro abierto que nadie cerró
    cil(L, 11, 4, 12, 26, 'madera2', 4); L.pon(L.disco(11, 27, 7, 2.6), 'madera2', 6); L.pon((np.abs(L.x - 11) < 10) & (L.y > 4 + np.abs(L.x - 11) * .12) & (L.y < 14), 'madera', 8)
    q = (np.abs(L.x - 11) < 9) & (L.y > 2.4 + 1.6 * np.abs(np.abs(L.x - 11) / 9 - .5)) & (L.y < 11 + .6 * np.cos(L.x)); L.pon(q, 'cera', 10 + np.abs(L.x - 11) * .1, tono=np.where(np.abs(L.x - 11) < 1.1, 0, 2)); L.pon(q & (np.abs(L.y % 2 - 1) < .32) & (np.abs(np.abs(L.x - 11) - 5) < 2.8) & (L.y > 4.4) & (L.y < 10), 'negro', 11, tono=3); L.pon(L.linea([(12, 10), (13, 16), (12, 18)], 1.5), 'rojo', 12, tono=2)
def campanon(L):  # la campana grande que se cayó: quedó clavada de lado, con la grieta
    c, s = math.cos(.32), math.sin(.32); u = (L.x - 27) * c + (L.y - 24) * s; v = -(L.x - 27) * s + (L.y - 24) * c + 20; w = np.interp(v, [0, 4, 10, 22, 31, 36, 38], [5, 11, 14, 16, 20, 24, 24.5]); q = (np.abs(u) < w) & (v > 0) & (v < 38) & (L.y < 42)
    L.pon(q, 'oro', 1.05 * np.sqrt(np.clip(w * w - u * u, 0, 999)), dt=-.04 + .06 * (ruido(L.x.shape[1], L.x.shape[0], 14, 5) - .5))
    for y in (7, 27, 34): L.pon(q & (np.abs(v - y) < .9), 'oro', tono=1)
    for k in range(-2, 3): L.pon(q & (((u - k * 8) / 2.3) ** 2 + ((v - 17) / 4) ** 2 < 1), 'oro', 18, tono=3); L.pon(q & (((u - k * 8) / 1) ** 2 + ((v - 17) / 2.4) ** 2 < 1), 'oro', 18, tono=1)
    L.pon(q & L.linea([(34, 43), (31, 36), (34, 31), (31, 26), (33, 22)], 1.5), 'negro', 0, tono=0); L.pon((np.abs(u) < 4) & (np.abs(v) < 4) & (np.hypot(u, v) > 1.8), 'oro', 9)
    for k in range(9): x = 5 + k * 5.4; L.pon((np.abs(L.x - x) < 3.4 - (L.y > 42) * .8) & (L.y > 39 - (k * 5 % 3)) & (L.y < 45), 'losaB' if k % 2 else 'losaA', 22 - np.abs(L.x - x))
def organo(L):  # tubos dorados, mueble de madera y teclado
    tablon(L, 2, 30, 62, 58, 'madera', 6, 2); tablon(L, 0, 28, 64, 33, 'madera2', 10); tablon(L, 0, 55, 64, 60, 'madera2', 9)
    for k in range(11):
        x = 6 + k * 5.2; h = [8, 5, 2.5, 5, 8, 11, 8, 5, 2.5, 5, 8][k]; cil(L, x, 4.6, h, 30, 'oro', 9); L.pon(L.disco(x, h, 2.3, 1), 'negro', 12, tono=1); L.pon((np.abs(L.x - x) < 1.3) & (np.abs(L.y - 24) < 1.4 - (L.x - x) * .3), 'negro', 12, tono=1)
    tablon(L, 14, 36, 50, 41, 'madera2', 13); L.pon(L.caja(16, 37, 48, 40.4), 'cera', 14, tono=np.where((L.x % 3 < .8), 1, 3)); L.pon(L.caja(16, 37, 48, 38.8) & (L.x % 3 > 1.2) & (L.x % 6 < 4.4), 'negro', 15, tono=0)
    for x in (8, 56): L.pon(L.arco(x, 9, 36, 41, 52), 'madera', 7, tono=1); L.pon(L.disco(x, 45, 1.8), 'oro', 9)
    for x in (24, 32, 40): L.pon(L.caja(x - 2, 47, x + 2, 53), 'oro', 9, tono=2)
def angel(L):  # estatua de mármol con las alas recogidas y la cara gastada
    for y0, y1, w in ((38, 41, 18), (41, 46, 22)): cil(L, 13, w, y0, y1, 'marmol', 4)
    for s in (-1, 1):
        q = L.disco(13 + s * 7, 21, 4.4, 13) & (L.y > 10); L.pon(q, 'marmol', 5 + 1.1 * np.sin(L.y * 1.25 + np.abs(L.x - 13) * .7)); L.pon(L.disco(13 + s * 8, 10, 2.3, 4), 'marmol', 6)
    u = L.x - 13; w = np.interp(L.y, [12, 17, 26, 39], [4.6, 5, 5.4, 8]); q = (np.abs(u) < w) & (L.y > 12) & (L.y < 39); L.pon(q, 'marmol', 9 + np.sqrt(np.clip(w * w - u * u, 0, 99)) * .7 + .8 * np.sin(u * 2.1) * (L.y > 24)); esfera(L, 13, 8.6, 4.3, 'marmol', 11, 1.1); L.pon(L.disco(13, 9.4, 2.4, 2.8), 'marmol', 13, tono=1)
    L.pon(L.linea([(9, 19), (13, 23), (17, 19)], 2.4), 'marmol', 15); L.pon((np.abs(np.hypot((L.x - 13) / 5, (L.y - 3) / 1.6) - 1) < .28), 'oro', 14, tono=3)
def rota(L):  # la columna que se vino abajo: el tocón y un tambor al lado
    for y0, y1, w in ((27, 30, 17), (30, 34, 20)): cil(L, 11, w, y0, y1, 'marmol', 2)
    q = (np.abs(L.x - 11) < 6.6) & (L.y > 12 + 2.6 * np.sin(L.x * 1.1) + (L.x - 11) * .5) & (L.y < 28); L.pon(q, 'marmol', 4 + np.sqrt(np.clip(44 - (L.x - 11) ** 2, 0, 99)) + .5 * np.sin(np.arcsin(np.clip((L.x - 11) / 6.6, -1, 1)) * 9))
    L.pon(L.disco(28, 27, 8, 6.6), 'marmol', 9 - np.hypot((L.x - 28) / 8, (L.y - 27) / 6.6) * 1.5); L.pon(L.disco(29.5, 27, 5, 4.4), 'marmol', 11, tono=3); L.pon(L.disco(29.5, 27, 1.3), 'marmol', 11, tono=0)
    for x, y, r in ((20, 32, 2.4), (24, 34, 1.7), (3, 34, 1.8)): esfera(L, x, y, r, 'losaB', 8)
def pila(L):  # libros apilados en el suelo
    y = 17.
    for m, w, h, d in (('libroA', 15, 4, 0), ('libroR', 13, 3.4, 1), ('libroO', 14, 3.6, -1), ('libroV', 11, 3, .6)):
        x = 9 + d; L.pon(L.caja(x - w / 2, y - h, x + w / 2, y), m, 5, tono=np.where(L.y < y - h + 1, 3, 2)); L.pon(L.caja(x + w / 2 - 3, y - h + .9, x + w / 2 - .4, y - .7), 'cera', 6, tono=2); L.pon(L.caja(x - w / 2 + 2, y - h, x - w / 2 + 3, y), 'oro', 6, tono=2); y -= h
PZ = {'banca': (46, 28, banca), 'velon': (19, 38, velon), 'velon1': (19, 38, lambda L: velon(L, True, 1)), 'velon2': (19, 38, lambda L: velon(L, True, 2)), 'velonx': (19, 38, lambda L: velon(L, False)), 'confe': (42, 55, confesionario), 'confe1': (42, 55, lambda L: confesionario(L, 1)), 'confe2': (42, 55, lambda L: confesionario(L, 2)),
 'estante': (48, 45, estante), 'estante2': (48, 45, lambda L: estante(L, 5)), 'atril': (22, 31, atril), 'campanon': (56, 47, campanon), 'organo': (64, 62, organo), 'angel': (26, 48, angel), 'rota': (38, 37, rota), 'pila': (19, 19, pila)}
if __name__ == '__main__':
    x = y = alto = 0; AN = 256; o = Image.new('RGBA', (AN, 400)); tabla = {}
    for n, (w, h, fn) in PZ.items():
        L = Lienzo(w, h, claro=True); fn(L); a = L.sale(sombra=2); a = np.pad(a, ((1, 1), (1, 1), (0, 0))); s = a[..., 3] > 0; p = np.pad(s, 1); b = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~s; a[b] = (18, 14, 34, 255)
        if x + w + 2 > AN: x = 0; y += alto; alto = 0
        o.paste(Image.fromarray(a), (x, y)); tabla[n] = [x, y, w + 2, h + 2]; x += w + 2; alto = max(alto, h + 2)
    o.crop((0, 0, AN, y + alto)).save(OUT + '/muebles.png', optimize=True); print(tabla)
    # el mismo piso de los vitrales, sin la luz pintada, y cada haz por separado
    L = Lienzo(W, H); q = L.y >= T; losas(L, q, 32, 'losaC', 'losaA', 8); grietas(L, q, 4, 6); muro(L, TIPO['vitrales']); bordes(L); base = L.sale(); Image.fromarray(sombra(base)).save(OUT + '/sala-vigilia.png', optimize=True)
    tira_ = Image.new('RGBA', (7 * 76, 100)); neg = base.copy(); neg[T:, :, :3] = 0
    for i in range(1, 8): tp = ['x'] * 9; tp[i] = 'vitral'; luz = luces(neg, tp, .62); luz[:T] = 0; z = luz[T:148, max(0, i * 48 - 18):i * 48 + 58]; z = z.copy(); z[..., 3] = 255 * (z[..., :3].sum(-1) > 0); tira_.paste(Image.fromarray(z), ((i - 1) * 76, 0))
    tira_.save(OUT + '/haces.png', optimize=True)
