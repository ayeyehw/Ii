# Las 30 armas propias para la mano, al estilo Soul Knight (aprobado por el usuario el 20 dic): dibujadas de lado apuntando
# a la derecha, silueta limpia con contorno del tono más oscuro, pocos tonos por pieza y un brillo de filo. El juego las gira
# encima del zoom de pantalla, así que los pixeles girados quedan nítidos.
# Seis formas (espada, lanza, martillo, arco, ballesta, bastón) en los cinco minerales de las vetas; cada mineral cambia el
# metal, la guarda, la gema y el mango, y la obsidiana (veta de brasa) y el lunar (núcleo que brilla) llevan lo suyo.
# Uso: python3 -I soulknight.py <carpeta>   (saca <familia>_<mineral>.png, la hoja armas-mano.png y agarres.json)
# La hoja: cuadros de CW x CH, columnas = familia, filas = mineral; cada arma arriba a la izquierda de su cuadro.
import sys, os, math, json
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
R = {
  'cobre': ['#22100a', '#56240f', '#8a3f1e', '#b85a28', '#de7d3a', '#f4a865', '#ffe0b8'],
  'hierro': ['#16161e', '#30323e', '#4c5060', '#6e7486', '#9aa0b2', '#c8cedc', '#f2f4f8'],
  'plata': ['#1a1e2e', '#3c4460', '#5e6886', '#8892ae', '#b4bcd4', '#dde3f1', '#ffffff'],
  'obsidiana': ['#08040e', '#1a0c28', '#2c1644', '#442664', '#62388e', '#9064c8', '#d0aefc'],
  'lunar': ['#08122a', '#142c56', '#224c86', '#3872b4', '#5c9ede', '#98d2f4', '#f0fcff'],
  'oro': ['#201204', '#4e320a', '#805414', '#b88424', '#e2b040', '#ffe082', '#fff6d0'],
  'madera': ['#160c05', '#34200e', '#543418', '#764c24', '#9a6834', '#be8a4c', '#dcb078'],
  'cuero': ['#140806', '#30140c', '#4c2214', '#6a3420', '#8a4a2c', '#a86440', '#c8865c'],
  'nocturno': ['#04060e', '#0a1022', '#121c38', '#1c2a50', '#2a3c6c', '#3e568e', '#5e7ab4'],
  'brasa': ['#4a1006', '#901e0a', '#d04416', '#f47a24', '#ffb040', '#ffe08a', '#fff8e0'],
  'verdin': ['#0c2a22', '#14463a', '#1e6a56', '#2e927a', '#4cbea0', '#86e2c6', '#d4fff0'],
  'oxido': ['#2a0e06', '#5a1e0a', '#8a3410', '#b0501c', '#d0742c', '#e89a50', '#f8c88a'],
  'zafiro': ['#06102e', '#0e2260', '#183c98', '#2a5cc8', '#4a86ec', '#86b6ff', '#dceaff'],
}
MIN = {  # metal, guarda/aros, gema, mango, envoltura del puño
  'cobre': ('cobre', 'cobre', 'verdin', 'madera', 'cuero'),
  'hierro': ('hierro', 'hierro', 'oxido', 'madera', 'cuero'),
  'plata': ('plata', 'oro', 'zafiro', 'madera', 'cuero'),
  'obsidiana': ('obsidiana', 'oro', 'brasa', 'nocturno', 'nocturno'),
  'lunar': ('lunar', 'plata', 'lunar', 'nocturno', 'nocturno'),
}
MINERALES = ['cobre', 'hierro', 'plata', 'obsidiana', 'lunar']
FAMILIAS = ['espada', 'lanza', 'martillo', 'arco', 'ballesta', 'baston']
CW, CH = 28, 18


class Lienzo:
    def __init__(s, w, h): s.w, s.h, s.p, s.extra = w, h, {}, {}
    def __setitem__(s, k, c): s.p[k] = c
    def guardar(s, contorno):  # contorno de 1 px alrededor de todo lo opaco (4 vecinos); lo "extra" va encima, sin contorno
        W = max([s.w] + [x + 1 for x, _ in s.extra]) + 2; H = max([s.h] + [y + 1 for _, y in s.extra]) + 2
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        lleno = {(x + 1, y + 1) for (x, y) in s.p}
        for (x, y), c in s.p.items(): im.putpixel((x + 1, y + 1), hx(c))
        for (x, y) in lleno:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in lleno and 0 <= q[0] < W and 0 <= q[1] < H: im.putpixel(q, hx(contorno))
        for (x, y), c in s.extra.items(): im.putpixel((x + 1, y + 1), hx(c))
        return im


def nucleo(m, M, x, largo, base):
    """El color del centro de una hoja según el mineral: canaleta oscura, brasa que corre o luz de luna."""
    if m == 'obsidiana': B = R['brasa']; return B[3] if 1 <= x < largo - 1 else B[1]
    if m == 'lunar': return M[6] if x % 3 else M[5]
    return base


def espada(m):
    M, G, A, H, W = (R[k] for k in MIN[m]); L = Lienzo(19, 7)
    L[(0, 3)] = G[4]; L[(1, 2)] = G[5]; L[(1, 3)] = A[3]; L[(1, 4)] = G[2]          # pomo con gema
    for x in range(2, 6): L[(x, 3)] = W[4] if x % 2 else W[2]                     # puño envuelto
    for y in range(7):                                                            # guarda
        L[(6, y)] = G[5] if y < 3 else G[3]; L[(7, y)] = G[3] if y < 3 else G[2]
    L[(6, 0)] = G[6]; L[(7, 6)] = G[1]; L[(6, 3)] = A[4]; L[(7, 3)] = A[2]
    for i, x in enumerate(range(8, 17)):                                          # hoja: luz, centro, sombra
        L[(x, 2)] = M[5] if x < 15 else M[4]
        L[(x, 3)] = nucleo(m, M, i, 9, M[3] if 1 <= i <= 5 else M[4])
        L[(x, 4)] = M[2]
    L[(9, 2)] = M[6]; L[(10, 2)] = M[6]
    if m == 'obsidiana': L[(11, 3)] = R['brasa'][5]
    L[(17, 2)] = M[4]; L[(17, 3)] = M[5]; L[(18, 3)] = M[6]                        # punta
    if m == 'hierro': L[(9, 4)] = M[4]; L[(13, 4)] = M[4]                         # remaches
    if m == 'lunar': L.extra[(20, 1)] = M[6]; L.extra[(21, 2)] = M[5]
    return L.guardar(M[0]), (4, 4)


def lanza(m):
    M, G, A, H, W = (R[k] for k in MIN[m]); L = Lienzo(23, 7)
    L[(0, 3)] = G[4]; L[(1, 3)] = G[3]                                            # regatón
    for x in range(2, 15): L[(x, 3)] = H[4] if x % 3 else H[3]                     # asta
    for x in (5, 6, 7, 8): L[(x, 3)] = W[4] if x % 2 else W[2]                     # agarre envuelto
    for y in (2, 3, 4): L[(15, y)] = G[4] if y < 4 else G[2]                       # cubo
    L[(15, 3)] = A[4]
    hoja = {16: (2, 4), 17: (1, 5), 18: (1, 5), 19: (1, 5), 20: (2, 4), 21: (2, 4), 22: (3, 3)}  # hoja de laurel
    for x, (a, b) in hoja.items():
        for y in range(a, b + 1):
            L[(x, y)] = M[5] if y < 3 else (nucleo(m, M, x - 16, 7, M[4]) if y == 3 else M[2])
    L[(17, 1)] = M[6]; L[(18, 1)] = M[6]; L[(22, 3)] = M[6]
    if m in ('obsidiana', 'lunar'):                                               # alas del cubo
        L[(14, 1)] = G[5]; L[(14, 5)] = G[2]
    if m == 'lunar': L.extra[(24, 2)] = M[6]
    return L.guardar(M[0]), (8, 4)


def martillo(m):
    M, G, A, H, W = (R[k] for k in MIN[m]); L = Lienzo(18, 10)
    L[(0, 4)] = G[4]; L[(0, 5)] = G[2]; L[(1, 4)] = G[3]; L[(1, 5)] = G[2]         # contera
    for x in range(2, 11): L[(x, 4)] = H[4] if x % 3 else H[3]; L[(x, 5)] = H[2]   # mango
    for x in (3, 4, 5): L[(x, 4)] = W[4] if x % 2 else W[3]; L[(x, 5)] = W[2]      # agarre
    for x in (8, 9): L[(x, 4)] = G[4]; L[(x, 5)] = G[2]                            # aro
    for x in range(11, 17):                                                       # cabeza
        for y in range(10):
            if x in (11, 16) and y in (0, 9): continue
            c = M[3]
            if y <= 1: c = M[5]
            elif y >= 8: c = M[1]
            elif x == 11: c = M[4]
            elif x == 16: c = M[2]
            L[(x, y)] = c
    for y in range(2, 8): L[(17, y)] = M[2] if y > 4 else M[3]                     # cara de golpe
    L[(12, 0)] = M[6]; L[(13, 1)] = M[6]
    for x in range(12, 16): L[(x, 3)] = G[2] if m in ('plata', 'obsidiana', 'lunar') else M[1]; L[(x, 6)] = L.p[(x, 3)]
    L[(13, 4)] = A[6]; L[(14, 4)] = A[4]; L[(13, 5)] = A[4]; L[(14, 5)] = A[2]      # gema
    if m == 'obsidiana':
        for y in (2, 7): L[(14, y)] = R['brasa'][3]
    if m == 'lunar': L.extra[(18, 0)] = M[6]; L.extra[(19, 1)] = M[5]
    return L.guardar(M[0]), (5, 5.5)


def arco(m):
    M, G, A, H, W = (R[k] for k in MIN[m]); L = Lienzo(9, 15); N = 15
    for y in range(N):
        t = y / (N - 1); x = 2 + round(4.2 * math.sin(math.pi * t)); claro = y < N // 2
        L[(x, y)] = M[5] if claro else M[3]; L[(x - 1, y)] = M[4] if claro else M[2]
        if 4 <= y <= 10 and x >= 5: L[(x + 1, y)] = M[3] if claro else M[2]
    for (x, y) in ((1, 0), (0, 1), (1, 14), (0, 13)): L[(x, y)] = G[6] if y < 7 else G[4]  # puntas
    for y in (6, 8): L[(6, y)] = W[4]; L[(5, y)] = W[3]                            # empuñadura
    L[(6, 7)] = A[6]; L[(5, 7)] = A[5]; L[(7, 7)] = A[4]
    if m == 'obsidiana': L[(6, 3)] = R['brasa'][3]; L[(6, 11)] = R['brasa'][2]
    cuerda = '#fff6d0' if m == 'obsidiana' else '#f0fcff'
    for y in range(2, 13): L.extra[(0, y)] = cuerda if y % 4 else '#98d2f4'
    if m == 'lunar': L.extra[(9, 3)] = M[6]; L.extra[(9, 11)] = M[5]
    return L.guardar(M[0]), (6.5, 8)


def ballesta(m):
    M, G, A, H, W = (R[k] for k in MIN[m]); L = Lienzo(18, 11)
    for x in range(0, 12): L[(x, 5)] = H[4]; L[(x, 6)] = H[2] if x > 2 else H[3]   # caja de madera
    for y in (7, 8): L[(1, y)] = H[3]; L[(2, y)] = H[2]                             # culata
    L[(5, 7)] = G[3]                                                              # gatillo
    for x in range(2, 15): L[(x, 4)] = M[4] if x < 13 else M[5]                    # riel
    for x in range(6, 16): L[(x, 3)] = '#e2d6b2' if x < 14 else M[5]               # virote
    L[(16, 3)] = M[6]; L[(5, 3)] = G[4]
    pala = [(12, 0), (12, 1), (11, 2), (12, 7), (12, 8), (11, 9), (12, 10)]        # el arco de la ballesta, adelante
    for (x, y) in pala: L[(x, y)] = M[5] if y < 5 else M[3]
    for y in (0, 1, 2, 8, 9, 10): L[(13, y)] = M[4] if y < 5 else M[2]
    L[(12, 5)] = G[5]; L[(12, 6)] = G[3]; L[(13, 5)] = A[4]; L[(13, 6)] = A[2]     # nuez con gema
    if m == 'obsidiana': L[(8, 5)] = R['brasa'][3]; L[(9, 5)] = R['brasa'][4]
    for y in (1, 9): L.extra[(10, y)] = '#e2d6b2'                                  # cuerda tensa
    if m == 'lunar': L.extra[(18, 2)] = M[6]
    return L.guardar(M[0]), (4, 6.5)


def baston(m):
    M, G, A, H, W = (R[k] for k in MIN[m]); L = Lienzo(21, 9)
    for x in range(0, 14): L[(x, 4)] = H[4] if x % 4 else H[3]                    # vara
    for x in (4, 5, 6, 7): L[(x, 4)] = W[4] if x % 2 else W[2]
    L[(0, 4)] = G[4]
    for y in (3, 4, 5): L[(14, y)] = G[4] if y < 5 else G[2]                       # engaste
    for (x, y) in ((15, 2), (15, 6), (16, 1), (16, 7), (17, 0), (17, 8)): L[(x, y)] = G[5] if y < 4 else G[3]  # garras
    piedra = M if m in ('obsidiana', 'lunar') else A                               # la piedra: del mineral en los raros
    for x, (a, b) in {15: (3, 5), 16: (2, 6), 17: (2, 6), 18: (2, 6), 19: (3, 5), 20: (4, 4)}.items():
        for y in range(a, b + 1): L[(x, y)] = piedra[5] if y < 4 else (piedra[4] if y == 4 else piedra[2])
    L[(16, 2)] = piedra[6]; L[(17, 3)] = piedra[6]
    if m == 'obsidiana': L[(18, 4)] = R['brasa'][4]; L[(17, 4)] = R['brasa'][3]
    if m == 'lunar': L.extra[(22, 2)] = M[6]; L.extra[(21, 7)] = M[5]
    return L.guardar(M[0]), (6, 5)


DIB = {'espada': espada, 'lanza': lanza, 'martillo': martillo, 'arco': arco, 'ballesta': ballesta, 'baston': baston}
hoja = Image.new('RGBA', (CW * len(FAMILIAS), CH * len(MINERALES)), (0, 0, 0, 0))
agarres = {}
for i, f in enumerate(FAMILIAS):
    for j, m in enumerate(MINERALES):
        im, ag = DIB[f](m)
        assert im.width <= CW and im.height <= CH, (f, m, im.size)
        im.save(f'{OUT}/{f}_{m}.png'); hoja.paste(im, (i * CW, j * CH), im)
        agarres[f] = [ag[0], ag[1]]
hoja.save(f'{OUT}/armas-mano.png')
json.dump({'cuadro': [CW, CH], 'agarres': agarres}, open(f'{OUT}/agarres.json', 'w'))
print('ok', hoja.size, agarres)
