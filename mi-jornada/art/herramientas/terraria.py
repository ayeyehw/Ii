# Picos y hachas a pixel, a la manera de Terraria: 32x32, mango en diagonal (abajo a la izquierda), cabeza arriba a la derecha,
# cinco tonos por mineral, contorno del tono más oscuro y la luz desde arriba. Uso: python3 -I terraria.py <carpeta> [escala]
import sys, os, math
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
RAMPA = {  # contorno, oscuro, medio, claro, brillo
  'piedra': ['#26232e', '#4a4658', '#6e6a80', '#9e99b8', '#d6d2e6'],
  'cobre': ['#40200f', '#8a3f1e', '#c8682e', '#eb9a55', '#ffd6a8'],
  'hierro': ['#24242e', '#545866', '#7c8294', '#aab1c2', '#e6eaf2'],
  'plata': ['#363a4e', '#7f88a3', '#b2bad1', '#dde3f1', '#ffffff'],
  'obsidiana': ['#12091a', '#2c1640', '#48286a', '#7c4cb8', '#cfa2ff'],
  'lunar': ['#18263f', '#2c5a8a', '#4d94c8', '#8ed2f2', '#effcff'],
}
MADERA = ['#24140a', '#55311a', '#86522a', '#b27c4a', '#d9a874']
OSCURO_MANGO = {'obsidiana': ['#0e0912', '#241a2a', '#3a2c42', '#54445e', '#7a6888'], 'lunar': ['#10162a', '#1e2846', '#2e3c62', '#46588a', '#6a80b0']}
S = 32
def dibujar(tipo, mine):
    R = [hx(c) for c in RAMPA[mine]]; W = [hx(c) for c in OSCURO_MANGO.get(mine, MADERA)]
    tono = {}  # (x, y) -> color
    u = (math.sqrt(0.5), -math.sqrt(0.5)); n = (math.sqrt(0.5), math.sqrt(0.5))  # u: hacia la cabeza; n: perpendicular (abajo a la derecha)
    H = (21.0, 10.0)
    # el mango: dos pixeles de ancho, claro arriba, oscuro abajo
    for i in range(0, 25):
        cx, cy = 3.5 + i * 0.72, 28.5 - i * 0.72
        for (dx, dy, k) in ((0, 0, 3), (1, 0, 2), (0, 1, 2), (1, 1, 1)):
            p = (int(cx + dx * 0.9), int(cy + dy * 0.9)); tono.setdefault(p, W[k])
    for p in [(4, 26), (5, 27), (5, 26), (6, 25), (6, 26), (7, 25)]: tono[p] = W[1]  # la empuñadura envuelta
    if tipo == 'pico':
        O = (H[0] - u[0] * 9, H[1] - u[1] * 9); I = (H[0] - u[0] * 13.2, H[1] - u[1] * 13.2)
        for y in range(S):
            for x in range(S):
                px, py = x + 0.5, y + 0.5; dO = math.hypot(px - O[0], py - O[1]); dI = math.hypot(px - I[0], py - I[1])
                if dO > 11.5 or dI < 11.2: continue
                ang = math.degrees(math.atan2((px - O[0]) * n[0] + (py - O[1]) * n[1], (px - O[0]) * u[0] + (py - O[1]) * u[1]))
                if abs(ang) > 72: continue
                borde = 11.5 - dO; dentro = dI - 11.2
                k = 4 if borde < 1 and ang < 10 else 3 if borde < 1.2 else 1 if dentro < 1.1 else 2
                if abs(ang) > 64: k = min(k, 2)  # puntas
                tono[(x, y)] = R[k]
        for p in [(20, 10), (21, 10), (20, 11), (21, 11), (22, 11), (21, 12)]: tono[p] = R[2] if p != (20, 10) else R[3]  # el ojo donde entra el mango
    else:
        for y in range(S):  # la hoja: cuña que se abre desde el mango hacia el filo curvo; atrás, un talón cuadrado
            for x in range(S):
                px, py = x + 0.5, y + 0.5; vx, vy = px - H[0], py - H[1]
                a = vx * u[0] + vy * u[1]; b = vx * n[0] + vy * n[1]
                if -2.6 <= b < 0.5 and abs(a) <= 2.2: tono[(x, y)] = R[1] if b < -1.4 else R[2]; continue
                if b < 0.5: continue
                w = 2.2 + (b - 0.5) * 0.62; bmax = 8.6 - (a / max(w, 0.1)) ** 2 * 1.6
                if abs(a) > w or b > bmax: continue
                borde = bmax - b
                k = 4 if borde < 1.0 and a > 0 else 3 if borde < 1.3 else 1 if a < -w + 1.1 else 2
                tono[(x, y)] = R[k]
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); pxs = im.load()
    for (x, y), c in tono.items():
        if 0 <= x < S and 0 <= y < S: pxs[x, y] = (*c, 255)
    # contorno: el tono más oscuro de la pieza vecina
    ref = im.copy(); rp = ref.load()
    for y in range(S):
        for x in range(S):
            if rp[x, y][3]: continue
            v = [rp[x + dx, y + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < S and 0 <= y + dy < S and rp[x + dx, y + dy][3]]
            if v: pxs[x, y] = (*(W[0] if any(c[:3] in W for c in v) and not any(c[:3] in R for c in v) else R[0]), 255)
    return im
for tipo in ('pico', 'hacha'):
    for mine in RAMPA: dibujar(tipo, mine).save(f'{OUT}/{tipo}_{mine}.png')
print('listo')
