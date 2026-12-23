# El pincel de la Plaza nueva: cada dibujo es un mapa de alturas con materiales, iluminado desde arriba a la izquierda.
# Se calcula 4×4 veces por píxel y se queda con el tono más repetido: bordes limpios, sin píxeles sueltos, también en lo inclinado.
import math, numpy as np
from PIL import Image
Z = 4
R = {  # rampas de oscuro a claro: todo parte del ciruela; el dorado, el coral y el celeste se guardan para lo que importa
 'losaD': '56426a 6d5580 80688f 8f779c a78fae', 'losaR': '4c3864 654c78 7a6089 8e739a a88cab', 'losaA': '5c4668 78607f 917893 aa90a4 cbb3bd', 'junta': '2e2244 3a2c52 463660 54426e 66527e',
 'bordillo': '2b2950 464878 6668a0 8c93c6 bcc6e6', 'pasto': '16404a 1f5a58 2e7664 4a9672 7cb888', 'pasto2': '123240 16404a 1f5a58 2e7664 4a9672', 'tierra': '33203e 543650 7a5260 a07a74 c6a68e',
 'muro': '2a2852 46487c 6a6fa4 9298c6 c2cae6', 'marmol': '494878 7476a6 a4a8d0 d0d6ee f6f4ff', 'pizarra': '1c1434 2f2450 48406e 6a668e a09fc0', 'ladrillo': '34163a 5a2446 88384e b45a5e d8907e',
 'madera': '28152e 46283e 6c404a 965c52 c28c66', 'miel': '44263a 704250 a06a52 ca9860 f0cf90', 'nogal': '1e0f28 341c36 52303f 774a4a a47458',
 'brasa': '2c0e38 52184a 82285a b24058 dc7060', 'coral': '4e1446 8a2458 c63c62 e8706e f8ad8e', 'teal': '0d2f48 14536a 208080 4cae98 9edcba', 'sol': '6a3034 a85a30 dd9236 f6c250 fdea94', 'lila': '261a54 433088 664eb4 9380da c4b6f4',
 'choco': '22102e 3c1e38 5e3442 885048 b98364', 'azul': '191f58 2a3f92 446cc4 74a0e6 b2d2f8', 'menta': '184458 2c7078 529c90 8cc8ac cceccc', 'rosa': '5e2060 973c80 ca689e ea9cb8 fad4da',
 'crema': '6c5070 9a7c94 c8adb2 e8d4c8 faf2e6', 'celeste': '40508c 6680b8 94b2dc c2dcf2 ecf8ff', 'rosado': '7a4870 a8708e cf9cac e8c6c4 f8e8e0', 'verdeP': '2e5c74 4f8690 7cb0a8 afd4c0 e2f2dc', 'lavanda': '4c4288 6e66ac 968fcc c0bce6 e8e6fa',
 'cobre': '42193a 74293c b0503c dc8650 f8c888', 'oro': '5e2c34 9c5428 d88e2c f6c448 fff0a4', 'hierro': '16142e 2a2a4e 484e7a 727ca6 b0bada', 'agua': '143c7c 1f68a4 34a0c0 72d4dc dcfcf6', 'espuma': '34a0c0 72d4dc b4f0ee e8fffa ffffff',
 'vidrio': '223a78 3a62a2 62a0d0 a2d4ee ecfaff', 'luzv': 'c4561f f28c2d ffc046 ffe47c fffcd4', 'fuego': 'a82436 ec4f26 ff8c2a ffc63f fff6ac', 'noche': '100820 1a1030 281a44 3c2a5c 58477a',
 'hoja': '122e44 1a4a58 286c68 489280 86c09a', 'hojaO': '0e2238 153a4c 205658 357668 5e9c80', 'hojaR': '4c1c5a 82307c b8509a e084b2 f8bccb', 'hojaN': '5c2244 983c3c d0703a f0a84c fce092', 'tronco': '261632 402640 603c4e 86584e b48a68',
 'blanco': '66648e 9c9cc6 d0d2ec f2f2fc ffffff', 'negro': '120a1e 1c122e 2a1e42 3e2e5a 5a487a', 'paja': '6c4040 a06c42 ce9a50 eec878 fdeeb4', 'papel': '7a6474 ac9498 d8c4b8 f2e6d0 fffaf0', 'carbon': '0f0a1a 1a1428 2a2240 40385c 625a80',
 'musgo': '102c40 1a4c56 2c6e64 4a947a 86c096', 'hojarasca': '2c1c40 4a3252 6e4e66 967284 c4a4aa', 'corteza': '20122e 382240 563854 7c5670 ac8494', 'albura': '2a1c48 4a3a6c 74629a a690c2 dccfe6',
 'lejos1': '5c74b0 7c94c8 a0b4dc c4d2ec e2e8f8', 'lejos2': '2c4a78 41679a 5f88b0 86abc6 b2cfdc', 'lejos3': '16284e 21426a 335f80 4c7d92 74a0a8', 'rio': '102c60 184e80 2a7ca0 5cb8c0 c0ecec', 'mar': '141e58 1e3c84 2c68ac 5aa4cc bce4f0',
 'greda': '40203c 6a3440 9a5648 c88a62 f0c896', 'morado': '22104c 3c1e78 6238a8 9470d8 d0b8fa', 'magia': '1a3f9c 2a7ede 46c4f4 9af2f6 f4ffff', 'verdeA': '16364a 24584e 3e7e56 6cac66 b4d68c', 'surco': '2a1830 442a40 643e4a 8c5e58 b88c74', 'trigo': '5a2a3c 8e4a34 c47c34 e8ac48 f8dc88',
 'pano': '28123e 48225c 6e3a7e 985e9e c89cc4', 'techoL': '281a4c 42307a 5e4c9c 8674ba b4a8dc', 'fronda': '2c4468 3f6388 5a80a2 7fa0ba a8c0d0',
}
N = list(R); I = {n: i for i, n in enumerate(N)}
PAL = np.array([[[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()] for v in R.values()], np.uint8)
def tinta(**k):  # cada lugar tiene su ánimo: cambia rampas enteras antes de pintar
    for n, v in k.items(): PAL[I[n]] = [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()]; FILO[I[n]] = np.clip(PAL[I[n], 0] * .42 + np.array([24, 12, 36]) * .58, 0, 255).astype(np.uint8)
FILO = np.clip(PAL[:, 0] * .42 + np.array([24, 12, 36]) * .58, 0, 255).astype(np.uint8)  # contorno: el tono más oscuro de cada material, hacia ciruela
def _lab(c): c = np.asarray(c, float) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); return np.cbrt(c @ _A.T) @ _B.T
def _rgb(v): c = (v @ np.linalg.inv(_B).T) ** 3 @ np.linalg.inv(_A).T; c = np.clip(c, 0, 1); return np.clip(np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055) * 255 + .5, 0, 255).astype(np.uint8)
_A = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); _B = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
def ambiente(luz, sombra, k=.5, salvo=(), solo=None):  # un solo tono por lugar: las partes claras de cada rampa se acercan a un color y las oscuras a otro, sin cambiar cuánta luz tienen
    h = lambda c: _lab([int(c[i:i + 2], 16) for i in (1, 3, 5)])[1:]; q = [i for n, i in I.items() if (n in solo if solo else n not in salvo)]; v = _lab(PAL[q]); t = np.clip((v[..., 0] - .3) / .42, 0, 1); t = (t * t * (3 - 2 * t))[..., None]; v[..., 1:] = v[..., 1:] * (1 - k) + (h(sombra) * (1 - t) + h(luz) * t) * k; PAL[q] = _rgb(v); FILO[q] = np.clip(PAL[q][:, 0] * .42 + np.array([24, 12, 36]) * .58, 0, 255).astype(np.uint8)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
def azar(*k):  # número fijo entre 0 y 1 para una clave (sirve con arreglos)
    s = 0.
    for i, v in enumerate(k): s = s + np.asarray(v, float) * (127.1, 311.7, 74.7, 53.9)[i % 4]
    r = np.sin(s + 3.7) * 43758.5453; return r - np.floor(r)
def ruido(x, y, c, seed=0):  # ruido suave de tamaño c
    x, y = np.asarray(x) / c + 50, np.asarray(y) / c + 50; i, j = np.floor(x), np.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); f = lambda a, b: azar(i + a, j + b, seed)
    return (f(0, 0) * (1 - u) + f(1, 0) * u) * (1 - v) + (f(0, 1) * (1 - u) + f(1, 1) * u) * v
def dentro(q, n=1):  # la forma recortada n píxeles hacia adentro
    k = max(1, int(round(n * Z))); r = q.copy(); r[k:] &= q[:-k]; r[:-k] &= q[k:]; r[:, k:] &= q[:, :-k]; r[:, :-k] &= q[:, k:]; return r
def filo(q, n=1): return q & ~dentro(q, n)
class Marco:  # coordenadas propias: corridas, giradas o inclinadas; las formas se miden aquí y se pintan en el lienzo
    def __init__(s, L, x, y): s.L, s.x, s.y = L, x, y
    def en(s, cx=0, cy=0, giro=0, inclina=0, ex=1, ey=1):  # nuevo marco: (cx, cy) pasa a ser el origen
        x, y = s.x - cx, s.y - cy; c, n = math.cos(math.radians(giro)), math.sin(math.radians(giro)); x, y = x * c + y * n, -x * n + y * c; return Marco(s.L, (x + y * inclina) / ex, y / ey)
    def caja(s, x0, y0, x1, y1, r=0):
        if not r: return (s.x >= x0) & (s.x < x1) & (s.y >= y0) & (s.y < y1)
        dx = np.maximum(np.maximum(x0 + r - s.x, s.x - (x1 - r)), 0); dy = np.maximum(np.maximum(y0 + r - s.y, s.y - (y1 - r)), 0); return (dx * dx + dy * dy < r * r) & (s.x >= x0) & (s.x < x1) & (s.y >= y0) & (s.y < y1)
    def disco(s, cx, cy, rx, ry=None): return ((s.x - cx) / rx) ** 2 + ((s.y - cy) / (ry or rx)) ** 2 < 1
    def r(s, cx, cy, rx, ry=None): return np.hypot((s.x - cx) / rx, (s.y - cy) / (ry or rx))
    def arco(s, cx, w, y0, y1):  # puerta de medio punto: ancho w, de la punta y0 al piso y1
        r = w / 2; return (np.abs(s.x - cx) < r) & (s.y < y1) & ((s.y > y0 + r) | ((s.x - cx) ** 2 + (s.y - y0 - r) ** 2 < r * r))
    def poli(s, *p):
        q = np.zeros(s.x.shape, bool)
        for (x0, y0), (x1, y1) in zip(p, p[1:] + p[:1]):
            if y0 != y1: q ^= ((y0 > s.y) != (y1 > s.y)) & (s.x < (x1 - x0) * (s.y - y0) / (y1 - y0) + x0)
        return q
    def linea(s, pts, g):
        q = np.zeros(s.x.shape, bool)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            dx, dy = x1 - x0, y1 - y0; u = np.clip(((s.x - x0) * dx + (s.y - y0) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1); q |= (s.x - x0 - u * dx) ** 2 + (s.y - y0 - u * dy) ** 2 < g * g / 4
        return q
    def pon(s, q, *a, **k): s.L.pon(q, *a, **k); return s
class Lienzo(Marco):
    def __init__(s, w, h, ox=0, oy=0):  # ox, oy: dónde cae el origen (centro del pie)
        s.w, s.h, s.ox, s.oy = w, h, ox, oy; y, x = (np.mgrid[0:h * Z, 0:w * Z] + .5) / Z; Marco.__init__(s, s, x - ox, y - oy); f = x.shape
        s.m = np.zeros(f, int); s.a = np.zeros(f); s.t = np.full(f, -1.); s.d = np.zeros(f); s.v = np.zeros(f, bool); s.e = np.zeros(f, bool); s.sellos = []; s.luces = []; s.hilos = []; s.ag = None
    def pon(s, q, mat=None, alt=None, tono=None, mas=False, dt=None, luz=None, sube=None):  # alt: altura; tono: fijo 0..4; dt: corrige la luz; luz: brilla de noche
        if mat is not None: s.m[q] = I[mat]; s.t[q] = -1; s.d[q] = 0; s.v[q] = True; s.e[q] = False; s.ag is not None and s.ag.__setitem__(q, 0)
        if alt is not None: al = np.broadcast_to(alt, s.x.shape)[q]; s.a[q] = s.a[q] + al if mas else al
        if sube is not None: s.a[q] += np.broadcast_to(sube, s.x.shape)[q]
        if tono is not None: s.t[q] = np.broadcast_to(tono, s.x.shape)[q]
        if dt is not None: s.d[q] += np.broadcast_to(dt, s.x.shape)[q]
        if luz is not None: s.e[q] = luz
        return s
    def borra(s, q): s.v[q] = False; s.a[q] = 0; s.e[q] = False
    def hilo(s, pts, mat='negro', tono=1): s.hilos.append((pts, mat, tono)); return s  # línea de un píxel que va después del contorno (cuerdas, cables, bigotes)
    def sella(s, grid, x, y, pal): s.sellos.append((grid, x, y, pal)); return s  # dibujo a mano, un carácter por píxel: pal = {'a': ('oro', 3)}
    def sale(s, k=.17, sombra=4, contorno=True, trama=0, fuerza=.3):
        gy, gx = np.gradient(s.a, 1 / Z); L_ = .5 + k * np.clip(gx * .8 + gy * 1., -2.6, 2.6); som = np.zeros(s.x.shape)
        for i in range(1, int(sombra * 2) + 1):
            n = i * Z // 2; b = np.pad(np.where(s.v, s.a, -99), ((n, 0), (n, 0)), 'constant', constant_values=-99)[:-n, :-n]; som = np.maximum(som, np.clip((b - s.a - i * .5) / 2.2, 0, 1))
        L_ = L_ - fuerza * som + s.d
        if trama: L_ = L_ + (np.kron(np.tile(BAYER, (s.h // 4 + 1, s.w // 4 + 1))[:s.h, :s.w], np.ones((Z, Z))) - .5) * trama
        t = np.where(s.t >= 0, s.t, np.clip(np.floor(L_ * 5), 0, 4)).astype(int)
        key = np.where(s.v, s.m * 10 + t * 2 + s.e + 1, 0).reshape(s.h, Z, s.w, Z).transpose(0, 2, 1, 3).reshape(s.h, s.w, -1); cu = (key[..., None] == key[..., None, :]).sum(-1); kk = np.take_along_axis(key, cu.argmax(-1)[..., None], -1)[..., 0]
        o = np.zeros((s.h, s.w, 4), np.uint8); lz = o.copy(); q = kk > 0; k0 = np.maximum(kk - 1, 0); mm, tt, ee = k0 // 10, k0 % 10 // 2, k0 % 2 > 0; o[q, :3] = PAL[mm[q], tt[q]]; o[q, 3] = 255
        for g, x, y, pal in s.sellos:
            for j, f in enumerate(g.strip('\n').split('\n')):
                for i, c in enumerate(f):
                    X, Y = x + i + s.ox, y + j + s.oy
                    if c in pal and 0 <= X < s.w and 0 <= Y < s.h: m_, t_ = pal[c][:2]; o[Y, X] = (*PAL[I[m_], t_], 255); mm[Y, X] = I[m_]; q[Y, X] = True; ee[Y, X] = len(pal[c]) > 2
        if contorno:  # una línea por fuera, del color oscuro del material que toca
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                r = np.zeros_like(q); r2 = np.zeros_like(mm); ys, yd = (slice(0, s.h - 1), slice(1, s.h)) if dy > 0 else (slice(1, s.h), slice(0, s.h - 1)) if dy < 0 else (slice(None), slice(None)); xs, xd = (slice(0, s.w - 1), slice(1, s.w)) if dx > 0 else (slice(1, s.w), slice(0, s.w - 1)) if dx < 0 else (slice(None), slice(None))
                r[yd, xd] = q[ys, xs]; r2[yd, xd] = mm[ys, xs]; b = r & ~q & (o[..., 3] == 0); o[b, :3] = FILO[r2[b]]; o[b, 3] = 255
        for pts, mat, tn in s.hilos:
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                n = int(max(abs(x1 - x0), abs(y1 - y0), 1) + .999)
                for i in range(n + 1):
                    X, Y = int(math.floor(x0 + (x1 - x0) * i / n)) + s.ox, int(math.floor(y0 + (y1 - y0) * i / n)) + s.oy
                    if 0 <= X < s.w and 0 <= Y < s.h and not q[Y, X]: o[Y, X] = (*(FILO[I[mat]] if tn < 0 else PAL[I[mat], tn]), 255)
        if s.ag is not None: s.agua = np.where(s.ag.reshape(s.h, Z, s.w, Z).transpose(0, 2, 1, 3).reshape(s.h, s.w, -1).astype(float).mean(-1) > .5, 1, 0) * s.ag.reshape(s.h, Z, s.w, Z).transpose(0, 2, 1, 3).reshape(s.h, s.w, -1).max(-1)
        lz[ee & q] = o[ee & q]; s.luz = lz; return o
# ---------- texturas ----------
def tejas(M, q, w, h, mat, alt=0, seed=1, x0=0, y0=0, conv=0, base=2, prob=.16, filas=None):  # escamas redondas en filas trabadas; conv: cuánto se juntan arriba; filas: tono de más por fila
    y = M.y - y0; f = np.floor(y / h); v = y / h - f; x = (M.x - x0) / (1 + conv * y); u = x / w + (f % 2) * .5; c = np.floor(u); u = u - c; largo = .5 + .5 * np.sqrt(np.clip(1 - (2 * u - 1) ** 2, 0, 1)); baja = v > largo
    f2 = f + baja; c2 = np.where(baja, np.floor(x / w + (f2 % 2) * .5), c); v2 = np.where(baja, v - 1, v); r = azar(f2, c2, seed); t = base + np.where(r < prob, -1, np.where(r > 1 - prob, 1, 0)) + (0 if filas is None else filas(f2))
    linea = baja & ((v - largo) * h < 1.05); brillo = ~baja & ((largo - v) * h < 1.1) & (u < .5) & (u > .1); som = baja & (v2 * h < -1.2) & False
    M.L.pon(q, mat, alt + 1.2 * (v2 + 1), tono=np.clip(np.where(linea, t - 1, np.where(brillo, t + 1, t)), 0, 4))
def sillares(M, q, bw, bh, mat, alt=0, seed=1, junta=None, g=.9, var=.2, bisel=1.1):  # piedras trabadas de ancho desigual
    f = np.floor(M.y / bh); x = M.x + azar(f, seed) * bw; c = np.floor(x / bw); co = azar(f, c, seed) * .34 - .17; u = x / bw - c; parte = u < .0 + co; c = np.where(parte, c - 1, c); izq = np.where(parte, (u + 1 - azar(f, c, seed) * .34 + .17), u - co) * bw; der = np.where(parte, co - u, 1 + azar(f, c + 1, seed) * .34 - .17 - u) * bw
    v = M.y - f * bh; b = np.minimum(np.minimum(izq, der), np.minimum(v, bh - v)); r = azar(f, c, seed + 9); M.L.pon(q, mat, alt + np.clip(b / 1.3, 0, 1) * bisel, dt=(r - .5) * var * 2)
    if junta is not None: M.L.pon(q & (b < g / 2), mat, alt, tono=junta)
def tablas(M, q, w, mat, alt=0, seed=1, eje='x', var=.16, veta=.07):  # tablas con junta y una veta larga
    a, b = (M.x, M.y) if eje == 'x' else (M.y, M.x); c = np.floor(a / w); u = a - c * w; r = azar(c, seed); M.L.pon(q, mat, alt + np.clip(np.minimum(u, w - u) / .9, 0, 1) * .8, dt=(r - .5) * 2 * var)
    ve = (np.abs(u - w * (.35 + .3 * r)) < .5) & (azar(np.floor((b + r * 40) / 7), c, seed + 3) > .55); M.L.pon(q & ve, dt=-veta * 2)
def celdas(x, y, c, seed=1, ox=.18, ey=1.12):  # hojitas: el centro y un número por celda desordenada
    gx, gy = np.floor(x / c), np.floor(y / c); best = np.full(x.shape, 1e9); cx = np.zeros(x.shape); cy = np.zeros(x.shape); cid = np.zeros(x.shape)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            i, j = gx + a, gy + b; px = (i + .15 + .7 * azar(i, j, seed)) * c; py = (j + .15 + .7 * azar(i, j, seed + 5)) * c; dx, dy = x - px, y - py; d = np.hypot(dx + dy * ox, dy * ey); s = d < best; best = np.where(s, d, best); cx = np.where(s, px, cx); cy = np.where(s, py, cy); cid = np.where(s, azar(i, j, seed + 11), cid)
    return cx, cy, cid
def abanicos(M, q, r, paso, largo, mats, seed=1, alt=0):  # adoquines en abanico, como en las plazas viejas; mats: [(material, peso)]
    x, y = M.x, M.y; J = np.floor(y / r) + 1; cx = cy = None; hecho = np.zeros(x.shape, bool); CX = np.zeros(x.shape); CY = np.zeros(x.shape)
    for k in range(4):
        j = J - k; yc = j * r; of = (j % 2) * r; xc = np.round((x - of) / (2 * r)) * 2 * r + of; d = np.hypot(x - xc, y - yc) < r; n = d & ~hecho; CX[n] = xc[n]; CY[n] = yc[n]; hecho |= d
    dx, dy = x - CX, y - CY; ro = np.hypot(dx, dy); k = np.floor(ro / paso); v = ro - k * paso; rm = (k + .5) * paso; n = np.maximum(1, np.round(math.pi * rm / largo)); an = np.arctan2(dy, dx) / math.pi * n + azar(k, CX, CY) ; c = np.floor(an); u = (an - c) * math.pi * rm / n; w = math.pi * rm / n; b = np.minimum(np.minimum(u, w - u), np.minimum(v, paso - v))
    rr = azar(c + k * 31, CX * .37 + CY * .11, seed); ult = np.floor((r - .01) / paso); fam = np.where(k >= ult, 2, np.where(rr < mats[3], 1, 0))
    for i in range(3): M.L.pon(q & (fam == i), mats[i], alt + np.clip(b / 1.2, 0, 1) * .8, dt=(azar(rr * 91, 3) - .5) * .13)
    M.L.pon(q & (b < .5), tono=1); return ro, k
def follaje(M, bolas, mat, seed=1, hoja=3.3, alt=0, dt=0, luz=(-.55, -.72, .42), prob=1., amb=.12, corte=(.17, .41, .66, .9)):  # copa de hojas: cada hojita toma un solo tono según la bola que la sostiene
    x, y = M.x, M.y; cx, cy, cid = celdas(x, y, hoja, seed)
    zz = np.full(x.shape, -1e9); lum = np.zeros(x.shape); zp = np.full(x.shape, -1e9)
    for (bx, by, br, *bz) in bolas:
        bz = bz[0] if bz else 0; dx, dy = (cx - bx) / br, (cy - by) / br; r2 = dx * dx + dy * dy; ins = r2 < 1; z = np.sqrt(np.clip(1 - r2, 0, 1)); h = np.where(ins, z * br * .8 + bz, -1e9); s = h > zz; zz = np.where(s, h, zz); l = dx * luz[0] + dy * luz[1] + z * luz[2]; oc = np.clip((1 - r2) * 2.2, 0, 1); lum = np.where(s, l * (.75 + .25 * oc) + amb + .18, lum)
    q = (zz > -1e8) & (cid <= prob); l = lum + (cid - .5) * .16 + dt; t = sum((l > c).astype(int) for c in corte); M.L.pon(q, mat, alt + np.clip(zz, -50, 99) * .5, tono=np.clip(t, 0, 4)); return q
def guarda(a, f): Image.fromarray(a).save(f, optimize=True)
def junta_v(ims, fondo=(118, 176, 92, 255), esc=4, sep=6):
    ims = [Image.fromarray(i) if isinstance(i, np.ndarray) else i for i in ims]; W = sum(i.width + sep for i in ims) + sep; H = max(i.height for i in ims) + sep * 2; o = Image.new('RGBA', (W, H), fondo); x = sep
    for i in ims: o.paste(i, (x, H - sep - i.height), i); x += i.width + sep
    return o.resize((W * esc, H * esc), 0).convert('RGB')
