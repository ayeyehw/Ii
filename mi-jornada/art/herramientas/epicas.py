# Pico y hacha de obsidiana y lunar: más grandes (40x40) y con más trabajo, para que se note lo que costaron.
# Obsidiana: filo aserrado de vidrio volcánico con brasas por dentro, gema de fuego y mango con aros de oro.
# Lunar: medialuna doble con un ojo-estrella, mango con aros de plata y motas que flotan (4 cuadros de brillo).
# Uso: python3 -I epicas.py <carpeta>
import sys, os, math
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
S = 40
OBS = [hx(c) for c in ['#0e0714', '#241232', '#3c2258', '#5e3a8e', '#9a6ad8']]
BRASA = [hx(c) for c in ['#8a2210', '#e0521e', '#ff9a3a', '#ffe08a']]
ORO = [hx(c) for c in ['#3a2408', '#8a5a14', '#d6a033', '#ffe48a']]
LUN = [hx(c) for c in ['#121c36', '#24467a', '#3f7cc0', '#7cc4ee', '#e6fbff']]
PLATA = [hx(c) for c in ['#2a2e40', '#6e7690', '#b4bcd2', '#f2f6ff']]
MANGO_OBS = [hx(c) for c in ['#0a060e', '#1e1426', '#33243e', '#4c3a5a']]
MANGO_LUN = [hx(c) for c in ['#0c1222', '#1a2440', '#2a3a62', '#42588a']]
u = (math.sqrt(0.5), -math.sqrt(0.5)); n = (math.sqrt(0.5), math.sqrt(0.5))
H = (27.0, 12.0)
def mango(t, M, aros, pomo):
    for i in range(0, 33):
        cx, cy = 4.5 + i * 0.7, 35.5 - i * 0.7
        for (dx, dy, k) in ((0, 0, 3), (1, 0, 2), (0, 1, 2), (1, 1, 1)):
            t.setdefault((int(cx + dx * 0.9), int(cy + dy * 0.9)), M[k])
    for i in aros:  # aros de metal a lo largo del mango
        cx, cy = 4.5 + i * 0.7, 35.5 - i * 0.7
        for (dx, dy, k) in ((-1, 0, 2), (0, -1, 3), (0, 0, 3), (1, 0, 2), (0, 1, 2), (1, 1, 1), (2, 1, 1), (1, 2, 1)): t[(int(cx + dx), int(cy + dy))] = aros[i][k]
    for (x, y), c in pomo.items(): t[(x, y)] = c
def coords(px, py, C): vx, vy = px - C[0], py - C[1]; return vx * u[0] + vy * u[1], vx * n[0] + vy * n[1]
def contorno(im, oscuro):
    ref = im.copy(); rp = ref.load(); p = im.load()
    for y in range(S):
        for x in range(S):
            if rp[x, y][3]: continue
            if any(0 <= x + dx < S and 0 <= y + dy < S and rp[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): p[x, y] = (*oscuro, 255)
    return im
def imagen(t, oscuro, extra=None):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); p = im.load()
    for (x, y), c in t.items():
        if 0 <= x < S and 0 <= y < S: p[x, y] = (*c, 255)
    contorno(im, oscuro)
    if extra:
        for (x, y), c in extra.items():
            if 0 <= x < S and 0 <= y < S: p[x, y] = (*c, 255)
    return im
def pico_obsidiana():
    t = {}; R = OBS
    mango(t, MANGO_OBS, {6: ORO, 13: ORO, 20: ORO}, {(3, 36): ORO[1], (4, 36): ORO[2], (3, 35): ORO[2], (2, 37): BRASA[2], (2, 36): ORO[1], (3, 37): ORO[1]})
    O = (H[0] - u[0] * 11, H[1] - u[1] * 11); I = (H[0] - u[0] * 16, H[1] - u[1] * 16)
    for y in range(S):
        for x in range(S):
            px, py = x + 0.5, y + 0.5; dO = math.hypot(px - O[0], py - O[1]); dI = math.hypot(px - I[0], py - I[1])
            a, b = coords(px, py, O); ang = math.degrees(math.atan2(b, a))
            if abs(ang) > 76: continue
            sierra = 1.6 if (int((ang + 90) / 8) % 2 == 0 and abs(ang) < 60) else 0  # dientes de vidrio en el lomo
            Rout = 14.2 + sierra
            if dO > Rout or dI < 14.6: continue
            borde = Rout - dO; dentro = dI - 14.6
            k = 4 if borde < 1 and sierra else 3 if borde < 1.3 else 1 if dentro < 1.2 else 2
            if abs(ang) > 68: k = min(k, 3)
            if abs(dO - 11.9) < 0.55 and abs(ang) < 58: t[(x, y)] = BRASA[1 if abs(ang) > 40 else 2]; continue  # la brasa que corre por dentro
            t[(x, y)] = R[k]
    for (dx, dy, c) in ((0, 0, ORO[2]), (1, 0, ORO[2]), (0, 1, ORO[1]), (1, 1, ORO[1]), (-1, 0, ORO[1]), (2, 0, ORO[1]), (0, -1, ORO[3]), (1, -1, ORO[2])): t[(int(H[0]) - 1 + dx, int(H[1]) + dy)] = c  # el collar de oro
    extra = {(26, 12): BRASA[3], (27, 12): BRASA[2], (26, 13): BRASA[2], (27, 13): BRASA[1]}  # la gema de fuego en el ojo
    return imagen(t, OBS[0], extra)
def hacha_obsidiana():
    t = {}; R = OBS
    mango(t, MANGO_OBS, {6: ORO, 13: ORO, 20: ORO}, {(3, 36): ORO[1], (4, 36): ORO[2], (3, 35): ORO[2], (2, 37): BRASA[2], (2, 36): ORO[1], (3, 37): ORO[1]})
    for y in range(S):  # hacha de dos hojas: la grande con filo aserrado y brasa, la de atrás chica
        for x in range(S):
            px, py = x + 0.5, y + 0.5; a, b = coords(px, py, H)
            if -1.4 <= b <= 1.4 and abs(a) <= 3.2: t[(x, y)] = ORO[2] if abs(a) > 2.2 else R[2]; continue
            if b > 1.4:
                w = 3 + (b - 1.4) * 0.62; bmax = 9.6 - (a / max(w, .1)) ** 2 * 1.8
                diente = 1.2 if int((a + 20) / 2.2) % 2 == 0 else 0
                if abs(a) > w or b > bmax + diente: continue
                borde = bmax + diente - b
                if abs(b - (bmax - 2.6)) < 0.6 and abs(a) < w - 1.5: t[(x, y)] = BRASA[2 if a > 0 else 1]; continue
                t[(x, y)] = R[4 if borde < 1 and a > 0 else 3 if borde < 1.4 else 1 if a < -w + 1.2 else 2]
            elif b < -1.4:
                w = 2.4 + (-b - 1.4) * 0.5; bmin = -6.2 + (a / max(w, .1)) ** 2 * 1.2
                if abs(a) > w or b < bmin: continue
                t[(x, y)] = R[3 if b - bmin < 1 else 1 if a < 0 else 2]
    for dx in range(-1, 2): t[(int(H[0]) + dx, int(H[1]))] = BRASA[3] if dx == 0 else BRASA[2]
    return imagen(t, OBS[0])
def pico_lunar(frame=0):
    t = {}; R = LUN
    mango(t, MANGO_LUN, {7: PLATA, 15: PLATA, 22: PLATA}, {(3, 36): PLATA[2], (2, 37): R[4], (4, 36): PLATA[1], (3, 37): PLATA[1], (2, 35): R[3]})
    O = (H[0] - u[0] * 11, H[1] - u[1] * 11); I = (H[0] - u[0] * 15.5, H[1] - u[1] * 15.5)
    O2 = (H[0] - u[0] * 8.6, H[1] - u[1] * 8.6)
    for y in range(S):
        for x in range(S):
            px, py = x + 0.5, y + 0.5; dO = math.hypot(px - O[0], py - O[1]); dI = math.hypot(px - I[0], py - I[1]); d2 = math.hypot(px - O2[0], py - O2[1])
            a, b = coords(px, py, O); ang = math.degrees(math.atan2(b, a))
            if abs(ang) > 82: continue
            if dO <= 14.8 and dI >= 14.2:  # la medialuna grande, de puntas finas
                borde = 14.8 - dO; dentro = dI - 14.2
                k = 4 if borde < 1 and ang < 20 else 3 if borde < 1.4 else 1 if dentro < 1 else 2
                t[(x, y)] = R[k]
            elif 12.2 <= d2 <= 13.3 and abs(ang) < 46:  # una segunda luna fina por dentro, separada
                t[(x, y)] = R[3]
    for (dx, dy) in ((0, -2), (0, 2), (-2, 0), (2, 0), (0, -1), (0, 1), (-1, 0), (1, 0), (0, 0)): t[(int(H[0]) + dx, int(H[1]) + dy)] = R[4] if (dx, dy) == (0, 0) else PLATA[3] if abs(dx) + abs(dy) == 1 else PLATA[2]  # el ojo-estrella
    motas = [(31, 5), (34, 14), (22, 4), (36, 9), (18, 9), (29, 20)]
    extra = {}
    for i, (x, y) in enumerate(motas):  # motas que se prenden por turno
        if (i + frame) % 3 == 0: extra[(x, y)] = R[4]; extra[(x + 1, y)] = R[3]; extra[(x - 1, y)] = R[3]; extra[(x, y + 1)] = R[3]; extra[(x, y - 1)] = R[3]
        elif (i + frame) % 3 == 1: extra[(x, y)] = R[3]
    return imagen(t, LUN[0], extra)
def hacha_lunar(frame=0):
    t = {}; R = LUN
    mango(t, MANGO_LUN, {7: PLATA, 15: PLATA, 22: PLATA}, {(3, 36): PLATA[2], (2, 37): R[4], (4, 36): PLATA[1], (3, 37): PLATA[1], (2, 35): R[3]})
    C = (H[0] + n[0] * 5.5, H[1] + n[1] * 5.5)
    for y in range(S):  # la hoja es una medialuna: un disco al que le falta otro disco
        for x in range(S):
            px, py = x + 0.5, y + 0.5; a, b = coords(px, py, H)
            if -1.4 <= b <= 1.4 and abs(a) <= 3: t[(x, y)] = PLATA[2] if abs(a) > 2 else R[2]; continue
            if b < -1.4 and b > -6 and abs(a) < 1.2 + (-b - 1.4) * 0.15: t[(x, y)] = PLATA[3] if a > 0 else PLATA[1]; continue  # la púa de atrás
            d1 = math.hypot(px - C[0], py - C[1]); c2 = (C[0] - n[0] * 4.2, C[1] - n[1] * 4.2); d2 = math.hypot(px - c2[0], py - c2[1])
            if b > 1.4 and d1 <= 8.4 and d2 >= 7.0:
                borde = 8.4 - d1; k = 4 if borde < 1 and a > -1 else 3 if borde < 1.4 else 1 if d2 - 7 < 1 else 2
                t[(x, y)] = R[k]
    for (dx, dy) in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)): t[(int(H[0]) + dx, int(H[1]) + dy)] = R[4] if (dx, dy) == (0, 0) else PLATA[3]
    motas = [(36, 16), (30, 26), (33, 8), (24, 24)]; extra = {}
    for i, (x, y) in enumerate(motas):
        if (i + frame) % 3 == 0: extra[(x, y)] = R[4]; extra[(x + 1, y)] = R[3]; extra[(x - 1, y)] = R[3]; extra[(x, y + 1)] = R[3]; extra[(x, y - 1)] = R[3]
        elif (i + frame) % 3 == 1: extra[(x, y)] = R[3]
    return imagen(t, LUN[0], extra)
pico_obsidiana().save(f'{OUT}/pico_obsidiana.png'); hacha_obsidiana().save(f'{OUT}/hacha_obsidiana.png')
for f in range(3): pico_lunar(f).save(f'{OUT}/pico_lunar_{f}.png'); hacha_lunar(f).save(f'{OUT}/hacha_lunar_{f}.png')
print('listo')
