# Picos y hachas al tamaño del personaje (24 px de alto): las mismas formas de terraria.py y epicas.py, muestreadas a menos
# pixeles con bandas de un pixel (brillo, sombra, contorno) para que no se pierdan al achicar.
# Sale la hoja del juego: fila 0 picos, fila 1 hachas; columnas 0-5 = piedra a lunar, 6-7 = los otros cuadros de la lunar.
# Cuadro de 26; el mango queda en MANGO. Uso: python3 -I chicas.py <salida.png>
import sys, math
from PIL import Image
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
RAMPA = {
  'piedra': ['#26232e', '#4a4658', '#6e6a80', '#9e99b8', '#d6d2e6'], 'cobre': ['#40200f', '#8a3f1e', '#c8682e', '#eb9a55', '#ffd6a8'],
  'hierro': ['#24242e', '#545866', '#7c8294', '#aab1c2', '#e6eaf2'], 'plata': ['#363a4e', '#7f88a3', '#b2bad1', '#dde3f1', '#ffffff'],
  'obsidiana': ['#12091a', '#2c1640', '#48286a', '#7c4cb8', '#cfa2ff'], 'lunar': ['#18263f', '#2c5a8a', '#4d94c8', '#8ed2f2', '#effcff']}
RAMPA = {k: [hx(c) for c in v] for k, v in RAMPA.items()}
MADERA = [hx(c) for c in ['#24140a', '#55311a', '#86522a', '#b27c4a']]
MANGO_OSC = {'obsidiana': [hx(c) for c in ['#0a060e', '#1e1426', '#33243e', '#4c3a5a']], 'lunar': [hx(c) for c in ['#0c1222', '#1a2440', '#2a3a62', '#42588a']]}
ORO = [hx(c) for c in ['#3a2408', '#8a5a14', '#d6a033', '#ffe48a']]; PLATA = [hx(c) for c in ['#2a2e40', '#6e7690', '#b4bcd2', '#f2f6ff']]
BRASA = [hx(c) for c in ['#8a2210', '#e0521e', '#ff9a3a', '#ffe08a']]
C, MANGO = 26, (3, 23)  # cuadro y punto del mango en el cuadro
u = (math.sqrt(0.5), -math.sqrt(0.5)); n = (math.sqrt(0.5), math.sqrt(0.5))
def ab(px, py, c): vx, vy = px - c[0], py - c[1]; return vx * u[0] + vy * u[1], vx * n[0] + vy * n[1]
def dibuja(tipo, mine, frame=0):
    epica = mine in ('obsidiana', 'lunar'); R = RAMPA[mine]; M = MANGO_OSC.get(mine, MADERA)
    L = 17.5 if epica else 14.5  # largo del mango hasta la cabeza
    G = (MANGO[0] + 0.5, MANGO[1] + 0.5); H = (G[0] + u[0] * L, G[1] + u[1] * L)
    t = {}
    # mango: dos pixeles hacia la cabeza; claro arriba, oscuro abajo; aros de metal en las épicas
    for y in range(C):
        for x in range(C):
            a, b = ab(x + 0.5, y + 0.5, G)
            if -0.6 <= a <= L and -0.9 <= b <= 0.9: t[(x, y)] = M[3 if b < -0.2 else 2 if b < 0.4 else 1]
            if epica and -0.6 <= b <= 1.0 and any(abs(a - k) < 0.6 for k in (4, 8.5, 12)): t[(x, y)] = (ORO if mine == 'obsidiana' else PLATA)[2 if b < 0.3 else 1]
    if tipo == 'pico':
        Ro, Ri, sep = (9.6, 9.8, 3.4) if epica else (7.6, 7.8, 2.9)
        O = (H[0] - u[0] * (Ro - 2.2), H[1] - u[1] * (Ro - 2.2)); I = (O[0] - u[0] * sep, O[1] - u[1] * sep)
        for y in range(C):
            for x in range(C):
                px, py = x + 0.5, y + 0.5; dO = math.hypot(px - O[0], py - O[1]); dI = math.hypot(px - I[0], py - I[1])
                a, b = ab(px, py, O); ang = math.degrees(math.atan2(b, a))
                if abs(ang) > 76: continue
                sierra = 0.9 if mine == 'obsidiana' and int((ang + 90) / 13) % 2 == 0 and abs(ang) < 60 else 0
                if dO > Ro + sierra or dI < Ri: continue
                borde, dentro = Ro + sierra - dO, dI - Ri
                k = 4 if borde < 0.9 and ang < 15 else 3 if borde < 1.1 else 1 if dentro < 0.9 else 2
                if mine == 'obsidiana' and abs(dO - (Ro - 1.8)) < 0.45 and abs(ang) < 55: t[(x, y)] = BRASA[2 if abs(ang) < 30 else 1]; continue
                t[(x, y)] = R[k]
        hxp, hyp = int(H[0]), int(H[1])
        t[(hxp, hyp)] = R[3]; t[(hxp + 1, hyp)] = R[2]
        if mine == 'obsidiana': t[(hxp, hyp)] = BRASA[3]; t[(hxp + 1, hyp)] = ORO[2]; t[(hxp, hyp + 1)] = ORO[1]
        if mine == 'lunar': t[(hxp, hyp)] = R[4]; t[(hxp + 1, hyp)] = PLATA[3]
    else:
        for y in range(C):
            for x in range(C):
                px, py = x + 0.5, y + 0.5; a, b = ab(px, py, H)
                if -1.8 <= b < 0.4 and abs(a) <= 1.6: t[(x, y)] = R[1] if b < -1 else R[2]; continue
                if mine == 'lunar':  # medialuna
                    Cc = (H[0] + n[0] * 3.6, H[1] + n[1] * 3.6); c2 = (Cc[0] - n[0] * 2.8, Cc[1] - n[1] * 2.8)
                    d1, d2 = math.hypot(px - Cc[0], py - Cc[1]), math.hypot(px - c2[0], py - c2[1])
                    if b > 0.3 and d1 <= 5.6 and d2 >= 4.6: t[(x, y)] = R[4 if 5.6 - d1 < 0.9 and a > -0.5 else 3 if 5.6 - d1 < 1.1 else 1 if d2 - 4.6 < 0.9 else 2]
                    continue
                if b < 0.4: continue
                big = 1.25 if epica else 1.0
                w = (1.5 + (b - 0.4) * 0.62) * big; bmax = (5.8 - (a / max(w, .1)) ** 2 * 1.2) * big
                diente = 0.8 if mine == 'obsidiana' and int((a + 20) / 1.5) % 2 == 0 else 0
                if abs(a) > w or b > bmax + diente: continue
                borde = bmax + diente - b
                if mine == 'obsidiana' and abs(b - (bmax - 1.6)) < 0.45 and abs(a) < w - 1: t[(x, y)] = BRASA[2]; continue
                t[(x, y)] = R[4 if borde < 0.9 and a > 0 else 3 if borde < 1.1 else 1 if a < -w + 0.9 else 2]
    im = Image.new('RGBA', (C, C), (0, 0, 0, 0)); p = im.load()
    for (x, y), c in t.items():
        if 0 <= x < C and 0 <= y < C: p[x, y] = (*c, 255)
    ref = im.copy(); rp = ref.load()
    for y in range(C):  # contorno: el más oscuro del mineral (o del mango)
        for x in range(C):
            if rp[x, y][3]: continue
            v = [rp[x + dx, y + dy][:3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < C and 0 <= y + dy < C and rp[x + dx, y + dy][3]]
            if v: p[x, y] = (*(M[0] if all(c in M for c in v) else R[0]), 255)
    if mine == 'lunar':  # motas que se prenden por turno
        for i, (x, y) in enumerate([(21, 3), (24, 9), (15, 2), (19, 13)]):
            if (i + frame) % 3 == 0: p[x, y] = (*R[4], 255)
            elif (i + frame) % 3 == 1 and 0 <= y - 1: p[x, y] = (*R[3], 255)
    return im
hoja = Image.new('RGBA', (8 * C, 2 * C), (0, 0, 0, 0))
for j, tipo in enumerate(['pico', 'hacha']):
    for i, m in enumerate(RAMPA): hoja.alpha_composite(dibuja(tipo, m), (i * C, j * C))
    for f in (1, 2): hoja.alpha_composite(dibuja(tipo, 'lunar', f), ((5 + f) * C, j * C))
hoja.save(sys.argv[1]); print(hoja.size)
