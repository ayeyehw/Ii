# El pincel de la Plaza nueva: cada dibujo es un mapa de alturas con materiales, iluminado desde arriba a la izquierda.
# Se calcula 4×4 veces por píxel y se queda con el tono más repetido: bordes limpios, sin píxeles sueltos, también en lo inclinado.
import math, numpy as np
from PIL import Image
Z = 4
R = {  # rampas de oscuro a claro: la sombra se va al violeta y la luz al amarillo
 'losaD': '94606a b8827a d6a68a eac7a2 fae4c0', 'losaR': '8e566e b2777f cf988f e4baa6 f6dac6', 'losaA': '98705e be9670 dab886 edd5a4 fbeec6', 'junta': '6f4560 7f5468 906470 a2767c b48a88',
 'bordillo': '4a4470 6e6a9a 9491c0 bcbddc e6e8f6', 'pasto': '2c7350 469548 69b847 93d352 c6ea74', 'pasto2': '1d5550 2c7350 469548 69b847 93d352', 'tierra': '4a2a3c 74463f a06c4a c99762 e8c48a',
 'muro': '3a3462 5a5488 827eb0 adadd2 dadcf0', 'marmol': '5c5684 8c89b6 b8b9dc dfe1f2 fffdf8', 'pizarra': '291d3e 41335f 5f5182 847aa4 b4adca', 'ladrillo': '4a1c3c 7e2f44 b44c49 dc745a f6a57c',
 'madera': '3a1d33 643440 95553f c4814a ecb76c', 'miel': '5c2f3a 90513e c27f4a e8ae62 fddc98', 'nogal': '2a1430 482438 6e3c3f 965c48 c08860',
 'brasa': '3b1238 6f1f4b aa364c de614a ffa35c', 'coral': '7a1e4e b9365c ef5c60 ff9074 ffca9c', 'teal': '0f4262 177080 27a49b 62d2ae b8f2ca', 'sol': '8c3f2c cb722b f6a72f ffd24c fff19c', 'lila': '3a2270 5f3da2 8b63d2 b690ee decaff',
 'choco': '2c1432 50263a 7c4341 aa674d d79c6a', 'azul': '1f2d7a 2f57b6 4a89e6 84bdfa c8e9ff', 'menta': '1f6a6a 3a9c86 6ccba2 a6e7be defcde', 'rosa': '8a2e6c c44f8c ef7eac ffaec6 ffdee4',
 'crema': 'a4746e cea288 eccea6 fbe9c8 fffaec', 'celeste': '5a76b0 86a7d8 b1d1f0 d6ecfb f6feff', 'rosado': 'ae5e7e d6889a f3b3b5 ffd7ce fff3ea', 'verdeP': '4f8f88 7dba9a afdcae d8f2c4 f8ffe4', 'lavanda': '6a5cae 9486d2 bdb2ec dfd7fb faf7ff',
 'cobre': '5a2338 963f30 d6723a f8a95b ffe1a0', 'oro': '7c3a24 ba6a20 eea72b ffd94e fff9bc', 'hierro': '1c1a32 333352 565b7e 868eb2 c8d0e4', 'agua': '1c5896 2b8bc0 46bbd8 90e5e8 e8fffa', 'espuma': '46bbd8 90e5e8 c8f6f2 f2fffc ffffff',
 'vidrio': '2c4886 4473b4 75aede b4ddf5 f2fcff', 'luzv': 'c4561f f28c2d ffc046 ffe47c fffcd4', 'fuego': 'a82436 ec4f26 ff8c2a ffc63f fff6ac', 'noche': '140b22 1f1434 2e2049 44325f 5e497c',
 'hoja': '1d4a4c 2d774e 53a345 8bca4b ceed72', 'hojaO': '15364a 1d5656 327b5a 59a15c 98c86c', 'hojaR': '8a328a c456b6 ef85cd ffb5de ffe4f0', 'hojaN': '9a383c d2622f f69b36 ffca50 fff19c', 'tronco': '3a1f34 603642 8a5445 b47d56 dcae7c',
 'blanco': '7a76a8 b0b0d8 dee0f3 f9f9ff ffffff', 'negro': '120a1e 1c122e 2a1e42 3e2e5a 5a487a', 'paja': '8a5230 bf8436 e6b74a fbdc74 fff6b8', 'papel': '9a7a72 c8aa92 ecdcb8 fdf4da ffffff', 'carbon': '0f0a1a 1a1428 2a2240 40385c 625a80',
}
N = list(R); I = {n: i for i, n in enumerate(N)}
PAL = np.array([[[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()] for v in R.values()], np.uint8)
FILO = np.clip(PAL[:, 0] * .42 + np.array([30, 16, 40]) * .58, 0, 255).astype(np.uint8)  # contorno: el tono más oscuro de cada material, hacia ciruela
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
        s.m = np.zeros(f, int); s.a = np.zeros(f); s.t = np.full(f, -1.); s.d = np.zeros(f); s.v = np.zeros(f, bool); s.e = np.zeros(f, bool); s.sellos = []; s.luces = []
    def pon(s, q, mat=None, alt=None, tono=None, mas=False, dt=None, luz=None, sube=None):  # alt: altura; tono: fijo 0..4; dt: corrige la luz; luz: brilla de noche
        if mat is not None: s.m[q] = I[mat]; s.t[q] = -1; s.d[q] = 0; s.v[q] = True; s.e[q] = False
        if alt is not None: al = np.broadcast_to(alt, s.x.shape)[q]; s.a[q] = s.a[q] + al if mas else al
        if sube is not None: s.a[q] += np.broadcast_to(sube, s.x.shape)[q]
        if tono is not None: s.t[q] = np.broadcast_to(tono, s.x.shape)[q]
        if dt is not None: s.d[q] += np.broadcast_to(dt, s.x.shape)[q]
        if luz is not None: s.e[q] = luz
        return s
    def borra(s, q): s.v[q] = False; s.a[q] = 0; s.e[q] = False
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
