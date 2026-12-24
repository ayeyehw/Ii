# Los signos de los botones del calabozo: siluetas claras de dos tonos, al mismo punto que el resto de la interfaz.
# Uso: python3 art/ui/signos.py [vista.png]   escribe public/jornada/calabozo-signos.mjs
import math, sys
N, F = 26, 8  # lado en puntos y cuántas muestras por punto

class Hoja:
    def __init__(s): s.m = [[0] * (N * F) for _ in range(N * F)]
    def pinta(s, dentro, t=1):  # t: 1 claro, 2 medio, 0 borra
        for j in range(N * F):
            y = (j + .5) / F
            for i in range(N * F):
                if dentro((i + .5) / F, y): s.m[j][i] = t
        return s
    def disco(s, x, y, r, t=1): return s.pinta(lambda a, b: (a - x) ** 2 + (b - y) ** 2 <= r * r, t)
    def aro(s, x, y, r, g, t=1, a0=None, a1=None):
        def f(a, b):
            d = math.hypot(a - x, b - y)
            if not r - g / 2 <= d <= r + g / 2: return False
            if a0 is None: return True
            q = math.degrees(math.atan2(b - y, a - x)); return (q - a0) % 360 <= (a1 - a0) % 360
        return s.pinta(f, t)
    def linea(s, x0, y0, x1, y1, g, t=1):
        L = (x1 - x0) ** 2 + (y1 - y0) ** 2 or 1
        def f(a, b):
            k = max(0, min(1, ((a - x0) * (x1 - x0) + (b - y0) * (y1 - y0)) / L)); return math.hypot(a - x0 - k * (x1 - x0), b - y0 - k * (y1 - y0)) <= g / 2
        return s.pinta(f, t)
    def poli(s, p, t=1):
        def f(a, b):
            c = False
            for (x0, y0), (x1, y1) in zip(p, p[1:] + p[:1]):
                if (y0 > b) != (y1 > b) and a < (x1 - x0) * (b - y0) / (y1 - y0) + x0: c = not c
            return c
        return s.pinta(f, t)
    def filas(s):
        o = []
        for j in range(N):
            f = ''
            for i in range(N):
                q = [s.m[j * F + b][i * F + a] for b in range(F) for a in range(F)]; n = [q.count(k) for k in (0, 1, 2)]
                f += '.' if n[0] > F * F / 2 else 'a' if n[1] >= n[2] else 'b'
            o.append(f)
        return o

def giro(p, cx, cy, g):  # gira una lista de puntos alrededor de un centro
    c, q = math.cos(math.radians(g)), math.sin(math.radians(g)); return [(cx + (x - cx) * c - (y - cy) * q, cy + (x - cx) * q + (y - cy) * c) for x, y in p]
def punta(h, x, y, ang, r=4.6, t=1): h.poli([(x + r * math.cos(math.radians(ang + d)), y + r * math.sin(math.radians(ang + d))) for d in (0, 125, 235)], t)
def estrella(h, x, y, R, r, n=4, g=-90, t=1): h.poli([((R if i % 2 == 0 else r) * math.cos(math.radians(g + i * 180 / n)) + x, (R if i % 2 == 0 else r) * math.sin(math.radians(g + i * 180 / n)) + y) for i in range(2 * n)], t)

S = {}
def signo(k):
    def d(f): h = Hoja(); f(h); S[k] = h.filas(); return f
    return d

@signo('espada')  # la guardia: la hoja en diagonal y la chispa del choque
def _(h):
    g = lambda p: giro(p, 13, 13, 45)
    h.poli(g([(11, 1), (13, -3.4), (15, 1), (15, 17), (11, 17)])); h.poli(g([(13, -3.4), (15, 1), (15, 17), (13, 17)]), 2)
    h.poli(g([(7.4, 17), (18.6, 17), (18.6, 19.6), (7.4, 19.6)])); h.poli(g([(11.8, 19.6), (14.2, 19.6), (14.2, 25), (11.8, 25)]), 2); h.disco(*g([(13, 26.2)])[0], 1.9)
    estrella(h, 6, 7, 5.4, 1.3)
@signo('lanza')  # el salto: la lanza y el arco que hace el cuerpo
def _(h):
    g = lambda p: giro(p, 13, 13, 45)
    h.poli(g([(12, 5), (14, 5), (14, 29), (12, 29)]), 2); h.poli(g([(13, -4.5), (16.4, 2), (14.6, 7), (11.4, 7), (9.6, 2)])); h.poli(g([(13, -1.5), (13.9, 2.2), (13, 6), (12.1, 2.2)]), 2)
    h.aro(13, 14, 9.6, 2, 1, 178, 262); punta(h, 3.4, 15.6, 96, 3.6)
@signo('martillo')  # la losa que levanta
def _(h):
    g = lambda p: giro(p, 13, 12, 32)
    h.poli(g([(11.7, 8), (14.3, 8), (14.3, 23), (11.7, 23)]), 2); h.poli(g([(5, 1), (21, 1), (21, 9.6), (5, 9.6)])); h.poli(g([(5, 7), (21, 7), (21, 9.6), (5, 9.6)]), 2); h.poli(g([(8, 0), (9.4, 0), (9.4, 10), (8, 10)]), 0); h.poli(g([(16.6, 0), (18, 0), (18, 10), (16.6, 10)]), 0)
    h.poli([(14, 24.8), (25, 24.8), (25, 22.8), (14, 22.8)]); h.poli([(16, 19), (18, 19), (18, 22), (16, 22)], 2); h.poli([(21, 19), (23, 19), (23, 22), (21, 22)], 2)
@signo('arco')  # la flecha con cuerda
def _(h):
    h.aro(4, 22, 17.6, 2.6, 1, -92, 2); h.linea(4, 4.4, 21.6, 22, 1.1, 2); h.linea(6, 20, 20, 6, 1.7); h.poli([(24.4, 1.6), (17.4, 3.4), (22.6, 8.6)]); h.poli([(2, 19.8), (6.2, 15.6), (7.4, 18.6), (10.4, 19.8), (6.2, 24)], 2); h.linea(4.4, 21.6, 8, 18, 1.5)
@signo('tirador')  # el tiro que rebota
def _(h):
    h.linea(2.6, 5, 9.4, 20.4, 1.9, 2); h.linea(9.4, 20.4, 15.6, 8, 1.9, 2); h.disco(18.6, 6.4, 5); h.disco(17, 4.8, 1.4, 2); h.poli([(3, 23), (16, 23), (16, 25), (3, 25)]); estrella(h, 9.5, 20.4, 3.4, 1.3)
@signo('baston')  # el orbe
def _(h):
    h.disco(13, 13, 7.2); h.aro(13, 13, 4.4, 1.6, 2, 20, 200); h.disco(10.4, 10.4, 1.5, 2)
    for a in range(0, 360, 45): L = 11.8 if a % 90 == 0 else 10.8; h.linea(13 + 9.4 * math.cos(math.radians(a)), 13 + 9.4 * math.sin(math.radians(a)), 13 + L * math.cos(math.radians(a)), 13 + L * math.sin(math.radians(a)), 1.5, 1 if a % 90 == 0 else 2)
@signo('pistola')  # la moneda al aire
def _(h):
    h.disco(15, 11, 8.6); h.aro(15, 11, 6.6, 1.2, 2); estrella(h, 15, 11, 4.6, 1.9, 5, -90, 2); h.linea(3, 24, 7.4, 18.6, 1.8); h.linea(8.4, 24.4, 11, 21.2, 1.8, 2); h.linea(2.4, 18.4, 4.6, 15.8, 1.8, 2)
@signo('escopeta')  # el disparo que empuja hacia atrás
def _(h):
    for a, r in ((-34, 20), (-17, 21.6), (0, 22.6), (17, 21.6), (34, 20)):
        q = math.radians(a); h.linea(1 + 9.6 * math.cos(q), 13 + 9.6 * math.sin(q), 1 + (r - 4) * math.cos(q), 13 + (r - 4) * math.sin(q), 1.6, 2); h.disco(1 + r * math.cos(q), 13 + r * math.sin(q), 1.75)
    h.poli([(1, 13), (7.6, 7.4), (7.6, 18.6)])
@signo('fusil')  # la mira
def _(h):
    h.aro(13, 13, 8, 2.1); h.disco(13, 13, 1.75)
    for a in (0, 90, 180, 270): q = math.radians(a); h.linea(13 + 5 * math.cos(q), 13 + 5 * math.sin(q), 13 + 11.6 * math.cos(q), 13 + 11.6 * math.sin(q), 1.7, 1)
    h.aro(13, 13, 8, 2.1, 2, 30, 60); h.aro(13, 13, 8, 2.1, 2, 120, 150); h.aro(13, 13, 8, 2.1, 2, 210, 240); h.aro(13, 13, 8, 2.1, 2, 300, 330)
@signo('trabuco')  # el barril con mecha
def _(h):
    h.poli([(7, 7), (19, 7), (21.4, 12), (21.4, 18), (19, 24), (7, 24), (4.6, 18), (4.6, 12)]); h.poli([(5.6, 9.6), (20.4, 9.6), (21, 11.4), (5, 11.4)], 2); h.poli([(5, 19), (21, 19), (20.4, 20.8), (5.6, 20.8)], 2); h.linea(10.6, 12.6, 10.6, 17.8, 1.1, 0); h.linea(15.4, 12.6, 15.4, 17.8, 1.1, 0)
    h.linea(13, 7, 14.4, 4.4, 1.5, 2); h.linea(14.4, 4.4, 17.4, 3.8, 1.5, 2); estrella(h, 20.4, 3.6, 3.9, 1.2)
@signo('puño')
def _(h):
    for i in range(4): x = 4 + i * 5; y = 5 if i in (1, 2) else 6; h.poli([(x, y), (x + 4, y), (x + 4, 13), (x, 13)]); h.poli([(x, 11), (x + 4, 11), (x + 4, 13), (x, 13)], 2)
    h.poli([(4, 14), (23, 14), (23, 19), (20.4, 24), (8, 24), (4, 19.4)]); h.poli([(9, 22), (21.6, 22), (20.4, 24), (8, 24)], 2); h.poli([(2, 14), (14, 14), (15, 15), (15, 18), (14, 19), (4, 19), (2, 17)]); h.poli([(4, 19), (14, 19), (14, 20), (5, 20)], 0); h.poli([(15, 14), (16, 14), (16, 19), (15, 19)], 0); h.poli([(2, 13), (15, 13), (15, 14), (2, 14)], 0)
@signo('vuelve')  # el hacha que regresa a la mano
def _(h):
    h.aro(13, 13.6, 10, 2.4, 1, -70, 196); h.poli([(5, 2.6), (8.8, 11), (-0.4, 9.6)])
    g = lambda p: giro([(13 + (x - 13) * .84, 13.6 + (y - 13) * .84) for x, y in p], 13, 13.6, 24)
    h.poli(g([(11.6, 5), (13.6, 5), (13.6, 21), (11.6, 21)]), 2); h.poli(g([(13.6, 6.6), (15.4, 6.8), (18.8, 4.8), (19.6, 9.6), (18.2, 14.4), (15.4, 11.8), (13.6, 12)]))
@signo('estrella')  # la especial cargada: cuatro puntas con sus caras
def _(h):
    q = [(13 + (12.8 if i % 2 == 0 else 4.4) * math.cos(math.radians(-90 + i * 45)), 13 + (12.8 if i % 2 == 0 else 4.4) * math.sin(math.radians(-90 + i * 45))) for i in range(8)]
    h.poli(q)
    for i in (0, 2, 4, 6): h.poli([(13, 13), q[i], q[(i + 1) % 8]], 2)
    estrella(h, 21.6, 4.6, 3.4, 1); estrella(h, 4.4, 21.4, 3.4, 1)
@signo('logro')  # las estrellas del final
def _(h):
    q = [(13 + (13 if i % 2 == 0 else 5.8) * math.cos(math.radians(-90 + i * 36)), 14.2 + (13 if i % 2 == 0 else 5.8) * math.sin(math.radians(-90 + i * 36))) for i in range(10)]
    h.poli(q)
    for i in (0, 2, 4, 6, 8): h.poli([(13, 14.2), q[i], q[(i + 1) % 10]], 2)
@signo('rodar')  # la bota que corre
def _(h):
    h.poli([(11.6, 3), (20, 3), (20, 12.6), (24.4, 15.6), (25, 20), (9.6, 20), (11.6, 14)]); h.poli([(11.2, 5.4), (20.2, 5.4), (20.2, 7.2), (11.2, 7.2)], 2); h.poli([(9.4, 20.8), (25, 20.8), (25, 23.4), (9.4, 23.4)], 2); h.linea(16.4, 13.4, 19.4, 11.6, 1.1, 0); h.linea(18.4, 15.6, 21, 14, 1.1, 0)
    h.linea(2.4, 7.4, 8.6, 7.4, 1.9); h.linea(1, 13, 7.4, 13, 1.9, 2); h.linea(2.4, 18.6, 6.6, 18.6, 1.9)

if __name__ == '__main__':
    with open('public/jornada/calabozo-signos.mjs', 'w', encoding='utf8') as o:
        o.write('// Los signos de los botones del calabozo, 26 x 26 puntos (a: claro, b: medio). Los escribe art/ui/signos.py: no editar a mano.\nexport const LADO_SIGNO = 26;\nexport const SIGNOS = {\n')
        for k, f in S.items(): o.write(f"  {repr(k)}: '{'/'.join(f)}',\n")
        o.write('};\n')
    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        e, ks = 8, list(S); C = 5; im = Image.new('RGB', (C * (N + 6) * e, math.ceil(len(ks) / C) * (N + 6) * e), (24, 26, 40)); d = ImageDraw.Draw(im)
        for i, k in enumerate(ks):
            X, Y = (i % C * (N + 6) + 3) * e, (i // C * (N + 6) + 3) * e; d.ellipse((X - 2 * e, Y - 2 * e, X + (N + 2) * e, Y + (N + 2) * e), fill=(14, 15, 26))
            for y, f in enumerate(S[k]):
                for x, c in enumerate(f):
                    if c != '.': d.rectangle((X + x * e, Y + y * e, X + x * e + e - 1, Y + y * e + e - 1), fill=(255, 246, 224) if c == 'a' else (172, 158, 134))
        im.save(sys.argv[1])
