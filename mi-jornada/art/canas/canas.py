# Efectos de las cañas (luz cálida), hechos en Blender en gris por capas; colorear_canas.py les pone el color de cada caña.
# Uso: blenv/bin/python canas.py <efecto> <carpeta>
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
EF, OUT = sys.argv[-2], sys.argv[-1]
random.seed(7)
HOJA = [(-0.1, 0), (-0.03, 0.035), (0.1, 0.0), (-0.03, -0.035)]
def gota(n, cap, t='claro'):
    return forma(n, [(0, 0.09), (0.06, 0.0), (0, -0.06), (-0.06, 0.0)], t, cap)

if EF == 'chapuzon':  # 40x32, 12: la boya cae al agua: anillos, corona de gotas y un destello
    O = (20, 20); escena(40, 32, 12, O)
    for k in range(3):
        for f in range(12):
            r = 0.12 + (f - k * 2) * 0.09
            if f - k * 2 >= 0 and r < 1.15: anillo(f'an{k}{f}', r, 0.075 if f < 6 else 0.055, 'claro' if f - k * 2 < 4 else 'medio', 'agua', {f}, sz=0.42, n=40)
    for i in range(7):
        a = math.pi * (0.2 + 0.6 * i / 6); v = 0.1 + 0.05 * (i % 3)
        mover(gota(f'g{i}', 'agua', 'brillo' if i % 2 else 'claro'), tiro(v, a, 0.03, t0=1, vida=8))
    estrella('fl', 0.22, 'brillo', 'luz', {0, 1}, fino=0.2)

if EF == 'bambu_lanzar':  # 32x32, 12: al soltar, dos o tres hojas de bambú se desprenden y bajan dando vueltas
    O = (16, 12); escena(32, 32, 12, O)
    for i in range(3):
        ob = forma(f'h{i}', HOJA, 'claro' if i % 2 else 'medio', 'hoja')
        x0 = (i - 1) * 0.25
        mover(ob, lambda f, i=i, x0=x0: (x0 + 0.22 * math.sin(f * 0.6 + i * 2) + f * 0.02, -f * 0.1 + 0.05 * i) if f >= i else None,
              rot=lambda f, i=i: 0.9 * math.sin(f * 0.6 + i * 2), esc=lambda f: 2.2)
    for i in range(3): estrella(f'b{i}', 0.08, 'brillo', 'luz', {i}, cx=0.05 * i, cz=0.05)

if EF == 'bambu_sacar':  # 56x48, 14: el espíritu sale del agua: corona de agua, gotas altas y unas hojas
    O = (28, 36); escena(56, 48, 14, O)
    for f in range(8):  # la corona de agua que sube y cae
        hh = 0.9 * math.sin(math.pi * min(1, f / 7)); w = 0.35 + f * 0.06
        if hh > 0.05:
            pts = [(-w, 0)] + [(-w + 2 * w * k / 8, hh * (0.6 + 0.4 * (k % 2)) * (1 - abs(k - 4) / 6)) for k in range(9)] + [(w, 0)]
            forma(f'co{f}', pts, 'claro' if f < 4 else 'medio', 'agua', {f})
    for k in range(3):
        for f in range(14):
            r = 0.25 + (f - k * 3) * 0.1
            if f - k * 3 >= 0 and r < 1.6: anillo(f'an{k}{f}', r, 0.07, 'claro' if f - k * 3 < 5 else 'medio', 'agua', {f}, sz=0.34, n=44)
    for i in range(10):
        a = math.pi * (0.15 + 0.7 * random.random()); v = 0.13 + random.random() * 0.08
        mover(gota(f'g{i}', 'agua', 'brillo' if i % 3 == 0 else 'claro'), tiro(v, a, 0.03, t0=1, vida=11))
    for i in range(2):
        ob = forma(f'h{i}', HOJA, 'claro', 'hoja')
        mover(ob, lambda f, i=i: ((-0.4 if i else 0.4) + 0.15 * math.sin(f * 0.5 + i), 0.9 - f * 0.05) if 3 <= f <= 13 else None, rot=lambda f, i=i: math.sin(f * 0.5 + i * 3), esc=lambda f: 2.2)

if EF == 'suerte_lanzar':  # 40x40, 12: al soltar, un estallido de estrellitas doradas y dos monedas que giran
    O = (20, 20); escena(40, 40, 12, O)
    estrella('fl', 0.5, 'brillo', 'luz', {0}, fino=0.16); estrella('fl2', 0.32, 'claro', 'luz', {1}, fino=0.2, rot=math.pi / 4)
    anillo('an0', 0.3, 0.07, 'brillo', 'luz', {1}); anillo('an1', 0.5, 0.055, 'claro', 'luz', {2})
    for i in range(8):
        a = 2 * math.pi * i / 8 + 0.3; v = 0.07 + 0.03 * (i % 2)
        ob = estrella(f'e{i}', 0.09, 'brillo' if i % 2 else 'claro', 'luz', set(range(1, 9)), fino=0.3)
        mover(ob, lambda f, a=a, v=v: (math.cos(a) * v * f * 1.6, math.sin(a) * v * f * 1.6 - 0.006 * f * f) if 1 <= f <= 8 else None, esc=lambda f: max(0.3, 1.2 - f * 0.1))
    for i in range(2):  # monedas: elipse que se aplana y se abre al girar
        ob = forma(f'm{i}', poli(0, 0, 0.12, 12), 'claro', 'oro'); ob2 = forma(f'mb{i}', poli(0, 0, 0.07, 10), 'brillo', 'oro')
        p = tiro(0.13, math.pi * (0.62 if i else 0.38), 0.025, t0=1, vida=11)
        for o in (ob, ob2):
            mover(o, p); 
            for f in range(12): o.scale = (abs(math.cos(f * 0.9 + i)) + 0.15, 1, 1); o.keyframe_insert('scale', frame=f + 1)

if EF == 'suerte_pica':  # 24x24, 10: sobre la boya aparece un trébol de cuatro hojas que gira y brilla
    O = (12, 14); escena(24, 24, 10, O)
    for f in range(10):
        s = min(1, f / 3) * (1 if f < 8 else 1 - (f - 7) * 0.3); rot = f * 0.35
        for k in range(4):
            a = rot + k * math.pi / 2
            forma(f't{f}{k}', poli(math.cos(a) * 0.12 * s, math.sin(a) * 0.12 * s + 0.2, 0.1 * s, 10), 'medio' if k % 2 else 'claro', 'trebol', {f})
        if f in (3, 6): estrella(f'b{f}', 0.16, 'brillo', 'luz', {f}, cx=0.12, cz=0.34)

if EF == 'suerte_sacar':  # 64x56, 16: el espíritu sale con un aro de oro, lluvia de estrellas, monedas y un trébol
    O = (32, 40); escena(64, 56, 16, O)
    estrella('fl', 0.9, 'brillo', 'luz', {0}, fino=0.14, cz=0.4); estrella('fl2', 0.6, 'brillo', 'luz', {1}, fino=0.18, cz=0.4, rot=math.pi / 4)
    for f, (r, g, t) in enumerate([(0.5, 0.09, 'brillo'), (0.85, 0.07, 'claro'), (1.15, 0.05, 'medio'), (1.35, 0.035, 'medio')]):
        anillo(f'an{f}', r, g, t, 'luz', {f + 1}, sz=0.9, n=44)
    for i in range(12):
        a = math.pi * (0.05 + 0.9 * random.random()); v = 0.14 + random.random() * 0.1
        ob = estrella(f'e{i}', 0.1, 'brillo' if i % 3 else 'claro', 'luz', set(range(16)), fino=0.3)
        p = tiro(v, a, 0.02, t0=1, vida=14)
        mover(ob, lambda f, p=p: (lambda q: (q[0], q[1] + 0.4) if q else None)(p(f)), rot=lambda f: f * 0.4, esc=lambda f: max(0.3, 1.1 - f * 0.05))
    for i in range(4):
        ob = forma(f'm{i}', poli(0, 0, 0.13, 12), 'claro', 'oro'); ob2 = forma(f'mb{i}', poli(0, 0, 0.08, 10), 'brillo', 'oro')
        p = tiro(0.16 + 0.03 * i, math.pi * (0.3 + 0.13 * i), 0.025, t0=2, vida=13, suelo=-0.9, rebote=0.4)
        for o in (ob, ob2):
            mover(o, lambda f, p=p: (lambda q: (q[0], q[1] + 0.3) if q else None)(p(f)))
            for f in range(16): o.scale = (abs(math.cos(f * 0.8 + i)) + 0.15, 1, 1); o.keyframe_insert('scale', frame=f + 1)
    for f in range(4, 15):  # el trébol que sube despacio por encima
        z = 1.2 + (f - 4) * 0.05; rot = f * 0.3
        for k in range(4):
            a = rot + k * math.pi / 2
            forma(f't{f}{k}', poli(math.cos(a) * 0.13, z + math.sin(a) * 0.13, 0.11, 10), 'medio' if k % 2 else 'claro', 'trebol', {f})

render(OUT, O)
