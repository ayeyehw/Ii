# Baja a pixel los cuadros de pollo.py. Uso: python3 pollo-pixelar.py <carpeta con pollo1/, pollo2/, cosas/> <salida>
# pollo.png: cuadros de 92×120 con los pies en (46, 102). Filas: quieta, anda, salto y grito, cada una en 5 direcciones (abajo, abajo-derecha, derecha, arriba-derecha, arriba), y muere; debajo, lo mismo en furia.
# polluelo.png: 28×28, pies en (13, 25); filas lado, frente, espalda. cacas.png: 22×22, pies en (11, 18); filas normal y dorada, cinco daños.
import os, sys
from PIL import Image
D, O = sys.argv[1:3]; ME = os.path.dirname(os.path.abspath(__file__)); s = open(ME + '/../enemigos/pixelar.py').read(); s = s[:s.index('ANIM = ')]
s = s.replace("os.path.dirname(os.path.abspath(__file__))", repr(ME + '/../enemigos')).replace("MATS = eval(m[a + 8:m.index('\\n', a)])", "MATS = eval(m[a + 8:m.index('\\n', a)]) + ['goma', 'goma2', 'pata', 'rubor', 'caca', 'oro', 'cresta']").replace('Z, W, H = 4, 56, 44', 'Z, W, H = 4, 144, 144')
s = s.replace("R = {", "R = {'goma': 'a8501c e08a1e fcc02e ffe05a fff6b8', 'goma2': '8c1f2c cc3a2a f56a2c ffa040 ffdc8c', 'pata': '7e2a1c c04a1e f0782a ffa84a ffd88c', 'rubor': '8a2a4a c2486a ee7a90 ffaab0 ffd8d4', 'cresta': '5e1234 98203e cf3044 ee5a50 ff9a78', 'caca': '3a1e22 5c3028 84482e ae6a3e d89a62', 'oro': '9a5416 d68c1c f8c232 ffe46a fffbd0', ", 1)
exec(s); os.makedirs(O, exist_ok=True); FILAS = [f'{a}{d}' for a in ('quieta', 'anda', 'salto', 'grito') for d in range(5)] + ['muere0']
A, L = 92, 120; o = Image.new('RGBA', (A * 6, L * len(FILAS) * 2))  # se recorta el aire: 26 a la izquierda, 20 arriba
for k in (1, 2):
    for j, a in enumerate(FILAS):
        for f in range(6):
            p = f'{D}/pollo{k}/{a}_{f}'
            if os.path.exists(p + '_i.png'): o.paste(bajar(p).crop((26, 20, 26 + A, 20 + L)), (f * A, (j + (k - 1) * len(FILAS)) * L))
cs = sorted((c for _, c in o.getcolors(1 << 24)), key=lambda c: c[3]); ix = {c: n for n, c in enumerate(cs)}  # paleta exacta: pesa menos de la mitad
p = Image.new('P', o.size); p.putdata([ix[c] for c in o.getdata()]); p.putpalette([v for c in cs for v in c[:3]]); p.save(O + '/pollo.png', optimize=True, transparency=bytes(c[3] for c in cs))
def hoja(nom, filas, n, c, pie):
    h = Image.new('RGBA', (c * n, c * len(filas))); [h.paste(bajar(f'{D}/cosas/{a}_{f}').crop((72 - pie[0], 122 - pie[1], 72 - pie[0] + c, 122 - pie[1] + c)), (f * c, j * c)) for j, a in enumerate(filas) for f in range(n) if os.path.exists(f'{D}/cosas/{a}_{f}_i.png')]; h.save(f'{O}/{nom}.png', optimize=True)
hoja('polluelo', ['polluelo-lado', 'polluelo-frente', 'polluelo-espalda'], 6, 28, (13, 25)); hoja('cacas', ['caca', 'oro'], 5, 22, (11, 18))
