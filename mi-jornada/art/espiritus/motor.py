# Motor de pixel art para los espíritus raros: se dibuja con formas a 4x (materiales + luz), se baja a pixel
# eligiendo el material de cada celda, se pinta con rampas de color con trama, contorno de color y brillo propio.
import math, numpy as np
S = 4
LUZ = np.array([-0.45, -0.75, 0.55]); LUZ = LUZ / np.linalg.norm(LUZ)
BAYER = np.array([[0, 2], [3, 1]]) / 4.0 - 0.375
def hx(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)

def dentro(pts, X, Y):  # punto en polígono (par-impar), vectorizado
    m = np.zeros(X.shape, bool); n = len(pts)
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
        if y0 == y1: continue
        c = ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0)
        m ^= c
    return m

class Hoja:
    def __init__(s, W, H):
        s.W, s.H = W, H; s.mat = np.zeros((H * S, W * S), np.int16); s.shd = np.zeros((H * S, W * S), np.float32)
        ys, xs = np.mgrid[0:H * S, 0:W * S]; s.X = (xs + 0.5) / S; s.Y = (ys + 0.5) / S
        s.mats = [None]; s.post = []
    def material(s, rampa, alfa=255, emis=False, borde=True):
        s.mats.append({'r': [hx(c, alfa) for c in rampa], 'emis': emis, 'borde': borde}); return len(s.mats) - 1
    def pon(s, m, mask, shade):
        s.mat[mask] = m; s.shd[mask] = np.broadcast_to(shade, s.mat.shape)[mask] if np.ndim(shade) else shade
    # ---- formas ----
    def elipse(s, m, cx, cy, rx, ry, rot=0.0, luz=1.0, base=0.0):
        X, Y = s.X - cx, s.Y - cy; c, si = math.cos(rot), math.sin(rot)
        u, v = (X * c + Y * si) / rx, (-X * si + Y * c) / ry; d = u * u + v * v; mask = d <= 1
        nz = np.sqrt(np.clip(1 - d, 0, 1)); nx = u * c - v * si; ny = u * si + v * c
        sh = 0.4 + 0.58 * (nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]) * luz + base
        s.pon(m, mask, sh); return mask
    def poli(s, m, pts, shade=0.5, grad=None):
        mask = dentro(pts, s.X, s.Y)
        sh = shade if grad is None else grad(s.X, s.Y)
        s.pon(m, mask, sh); return mask
    def trazo(s, m, pts, ancho, shade=0.5, ancho_fin=None):
        ancho_fin = ancho if ancho_fin is None else ancho_fin; out = np.zeros(s.X.shape, bool)
        n = len(pts) - 1
        for i in range(n):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]; w0 = ancho + (ancho_fin - ancho) * i / n; w1 = ancho + (ancho_fin - ancho) * (i + 1) / n
            dx, dy = x1 - x0, y1 - y0; L2 = dx * dx + dy * dy or 1e-6
            t = np.clip(((s.X - x0) * dx + (s.Y - y0) * dy) / L2, 0, 1)
            d = np.hypot(s.X - (x0 + t * dx), s.Y - (y0 + t * dy)); w = w0 + (w1 - w0) * t
            out |= d <= w / 2
        s.pon(m, out, shade); return out
    def campo(s, m, mask, shade):
        s.pon(m, mask, shade)
    # ---- bajar a pixel ----
    def pixel(s, umbral=0.38):
        W, H = s.W, s.H; ids = range(1, len(s.mats)); best = np.zeros((H, W), np.int16); cnt = np.zeros((H, W)); shs = np.zeros((H, W))
        for i in ids:
            mk = (s.mat == i).reshape(H, S, W, S); c = mk.sum((1, 3)); sm = (s.shd * (s.mat == i)).reshape(H, S, W, S).sum((1, 3))
            better = c > cnt; best[better] = i; cnt[better] = c[better]; shs[better] = sm[better] / np.maximum(c[better], 1)
        best[cnt < S * S * umbral] = 0
        img = np.zeros((H, W, 4), np.uint8)
        for y in range(H):
            for x in range(W):
                i = best[y, x]
                if not i: continue
                r = s.mats[i]['r']; n = len(r)
                k = int(np.clip(math.floor(np.clip(shs[y, x], 0, 0.999) * n + BAYER[y % 2, x % 2] * 0.45), 0, n - 1))
                img[y, x] = r[k]
        s.best = best; s.img = img; return img
    def contorno(s, oscuro='#120f26', mezcla=0.55):
        img, best = s.img, s.best; H, W = best.shape; op = img[..., 3] > 0; out = img.copy()
        osc = np.array(hx(oscuro)[:3], float)
        for y in range(H):
            for x in range(W):
                if op[y, x]: continue
                vec = [(y + dy, x + dx) for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)) if 0 <= y + dy < H and 0 <= x + dx < W and op[y + dy, x + dx]]
                vec = [(a, b) for a, b in vec if s.mats[best[a, b]]['borde']]
                if not vec: continue
                a, b = vec[0]; base = np.array(s.mats[best[a, b]]['r'][0][:3], float)
                out[y, x, :3] = (base * (1 - mezcla) + osc * mezcla).astype(np.uint8); out[y, x, 3] = 255
        # borde de adentro: abajo y a la derecha un tono más oscuro (la luz viene de arriba a la izquierda)
        for y in range(H):
            for x in range(W):
                i = best[y, x]
                if not i or s.mats[i]['emis']: continue
                ab = y + 1 >= H or best[y + 1, x] == 0; de = x + 1 >= W or best[y, x + 1] == 0
                ar = y - 1 < 0 or best[y - 1, x] == 0
                r = s.mats[i]['r']
                if ab or de: out[y, x] = r[0] if out[y, x, 3] else out[y, x]
                elif ar: out[y, x] = r[-1]
        s.img = out; return out
    def brillo(s, alfa=70):  # halo de pixel alrededor de lo que brilla
        img, best = s.img, s.best; H, W = best.shape; out = img.copy()
        em = np.zeros((H, W), bool)
        for i, m in enumerate(s.mats):
            if m and m['emis']: em |= best == i
        if not em.any(): return out
        for y in range(H):
            for x in range(W):
                if out[y, x, 3] > 0: continue
                d = None
                for r in (1, 2):
                    y0, y1, x0, x1 = max(0, y - r), min(H, y + r + 1), max(0, x - r), min(W, x + r + 1)
                    if em[y0:y1, x0:x1].any(): d = r; break
                if d:
                    ys, xs = np.nonzero(em[max(0, y - d):y + d + 1, max(0, x - d):x + d + 1]); a, b = ys[0] + max(0, y - d), xs[0] + max(0, x - d)
                    c = img[a, b]; out[y, x] = (c[0], c[1], c[2], alfa if d == 1 else alfa // 2)
        s.img = out; return out
    def px(s, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.W and 0 <= y < s.H: s.img[y, x] = hx(col) if isinstance(col, str) else col
