# Foto de prueba en Python: suelo + cosas ordenadas por altura + sombras + personajes del juego a su tamaño real.
import json, numpy as np
from PIL import Image
J = '../../public/jornada/plaza/'
class Escena:
    def __init__(s, suelo): s.im = np.asarray(Image.open(suelo).convert('RGBA')).copy(); s.H, s.W = s.im.shape[:2]; s.l = []; s.at = np.asarray(Image.open(J + 'atlas.png').convert('RGBA')); s.js = json.load(open(J + 'atlas.json'))
    def pon(s, a, x, y, ox, oy, piso=None, sombra=True): s.l.append((y if piso is None else piso, a, x - ox, y - oy, y, sombra))
    def cosa(s, L, x, y, **k): s.pon(L if isinstance(L, np.ndarray) else L.sale(), x, y, L.ox, L.oy, **k)
    def persona(s, c, x, y, fila=0, col=0, espejo=False):
        ch = s.js['chars']; a = s.at[c // 6 * ch['h'] + fila * 24:, c % 6 * ch['w'] + col * 24:][:24, :24]; s.pon(a[:, ::-1] if espejo else a, x, y, 12, 23)
    def foto(s, kx=.55, ky=.3, al=.3, tinte=(52, 22, 84)):
        m = np.zeros((s.H, s.W), bool)
        for _, a, x, y, base, so in s.l:
            if not so: continue
            h, w = a.shape[:2]; pie = base - y; alto = int(pie * ky) + 1
            for r in range(alto):  # cada fila de sombra sale de una fila más alta del dibujo
                f = pie - 1 - int(r / ky); Y = base - 1 - r
                if 0 <= f < h and 0 <= Y < s.H:
                    X = np.nonzero(a[f, :, 3] > 0)[0] + x + int(round((r / ky) * kx)); X = X[(X >= 0) & (X < s.W)]; m[Y, X] = True
        o = s.im.astype(float); o[m, :3] = o[m, :3] * (1 - al) + np.array(tinte) * al; o = o.astype(np.uint8)
        for _, a, x, y, base, so in sorted(s.l, key=lambda t: t[0]):
            h, w = a.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(s.W, x + w), min(s.H, y + h)
            if x1 <= x0 or y1 <= y0: continue
            b = a[y0 - y:y1 - y, x0 - x:x1 - x]; q = b[..., 3] > 127; o[y0:y1, x0:x1][q] = b[q]
        return Image.fromarray(o[..., :3])
