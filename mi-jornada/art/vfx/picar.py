# Pack de efectos, estilo luz cálida: picar vetas. Hecho en Blender (gris por capas); colorear.py los pasa a cada mineral.
# Uso: blenv/bin/python picar.py <golpe|romper|aura_obsidiana|aura_lunar> <carpeta>
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
import base
EF, OUT = sys.argv[-2], sys.argv[-1]
random.seed(11)

if EF == 'golpe':  # 48x48, 12 cuadros: tajo fino, destello, chispas largas, esquirlas de piedra y de mena, polvo y brasitas
    O = (24, 26); escena(48, 48, 12, O)
    for f, (a0, a1, g, t) in enumerate([(2.4, 1.5, 0.04, 'brillo'), (2.5, 0.5, 0.07, 'brillo'), (2.6, -0.2, 0.06, 'claro'), (2.3, -0.5, 0.03, 'medio')]):
        tajo(f'tajo{f}', a0, a1, 0.58, g, t, 'luz', {f})
    estrella('fl', 0.5, 'brillo', 'luz', {1}, fino=0.18); estrella('fl2', 0.3, 'claro', 'luz', {2}, fino=0.18)
    for i in range(9):
        a = math.pi * (0.05 + 0.9 * random.random()); v = 0.22 + random.random() * 0.14
        ob = forma(f'ch{i}', [(-0.09, -0.018), (0.09, -0.018), (0.09, 0.018), (-0.09, 0.018)], 'brillo' if i % 3 else 'claro', 'luz')
        p = tiro(v, a, 0.045, t0=1, vida=6 + i % 4); mover(ob, p, rot=dirde(p), esc=lambda f: max(0.3, 1.2 - f * 0.1))
    for i in range(6):  # esquirlas: 4 de piedra, 2 de mena
        a = math.pi * (0.15 + 0.7 * random.random()); v = 0.13 + random.random() * 0.06
        ob = forma(f'esq{i}', [(-0.07, -0.06), (0.07, -0.04), (0.04, 0.07), (-0.05, 0.05)], 'claro' if i % 2 else 'medio', 'mena' if i in (1, 4) else 'roca')
        mover(ob, tiro(v, a, 0.05, t0=1, vida=7), rot=lambda f, i=i: f * (0.7 if i % 2 else -0.7))
    for i in range(4):
        dx = (i - 1.5) * 0.25
        ob = forma(f'po{i}', poli(0, 0, 0.06, 8), 'medio' if i % 2 else 'oscuro', 'polvo')
        mover(ob, lambda f, dx=dx: (dx * (1 + f * 0.25), -0.3 + f * 0.035) if 1 <= f <= 10 else None, esc=lambda f: 0.6 + f * 0.09)
    for i in range(4):
        x0 = (random.random() - 0.5) * 0.7
        ob = forma(f'br{i}', [(-0.03, -0.03), (0.03, -0.03), (0.03, 0.03), (-0.03, 0.03)], 'brillo', 'luz')
        mover(ob, lambda f, x0=x0, i=i: (x0 + 0.08 * math.sin(f * 0.8 + i), 0.05 + f * 0.05) if 3 + i // 2 <= f <= 11 and (f + i) % 3 else None)

if EF == 'romper':  # 64x56, 16 cuadros: la veta se parte en trozos que rebotan, salta la mena brillando, polvo y luz
    O = (32, 46); escena(64, 56, 16, O)  # origen = pie de la veta (la piedra va de 0 a 0.8 u de alto, 1.1 de ancho)
    estrella('fl', 0.9, 'brillo', 'luz', {0}, puntas=4, fino=0.16, cz=0.45)
    estrella('fl2', 0.55, 'brillo', 'luz', {1}, puntas=4, fino=0.2, cz=0.45, rot=math.pi / 4)
    for f, (r, g, t) in enumerate([(0.45, 0.06, 'brillo'), (0.75, 0.04, 'claro'), (0.95, 0.025, 'medio')]):
        anillo(f'onda{f}', r, g, t, 'resplandor', {f + 1}, sz=0.35)
    trozos = [((-0.3, 0.55), 0.27, 2.2), ((0.28, 0.55), 0.25, 0.9), ((-0.35, 0.2), 0.24, 2.8), ((0.33, 0.22), 0.26, 0.35), ((0.0, 0.42), 0.2, 1.6), ((0.05, 0.15), 0.18, 1.2)]
    for i, ((x0, z0), s, a) in enumerate(trozos):  # trozos de la piedra: cara clara arriba, base oscura
        v = 0.11 + random.random() * 0.05
        for parte, (pts, t) in enumerate([([(-s, -s * 0.8), (s, -s * 0.6), (s * 0.8, s * 0.2), (-s * 0.9, s * 0.1)], 'medio'),
                                          ([(-s * 0.9, s * 0.1), (s * 0.8, s * 0.2), (s * 0.5, s * 0.8), (-s * 0.6, s * 0.7)], 'claro')]):
            ob = forma(f'tr{i}{parte}', pts, t, 'roca')
            p = tiro(v, a, 0.04, t0=1, vida=13, suelo=-z0 + 0.06, rebote=0.4)
            mover(ob, lambda f, p=p, x0=x0, z0=z0: None if f == 0 else (lambda q: (q[0] + x0, q[1] + z0) if q else None)(p(f)),
                  rot=lambda f, i=i: min(f, 7) * (0.5 if i % 2 else -0.5), esc=lambda f: 1 if f < 10 else max(0.2, 1 - (f - 9) * 0.22))
    for i, (x0, a, v) in enumerate([(-0.15, 1.9, 0.2), (0.12, 1.25, 0.22), (0.0, 1.57, 0.26)]):  # pepitas de mena que saltan alto
        ob = forma(f'pep{i}', [(-0.12, 0), (0, -0.13), (0.12, 0), (0, 0.13)], 'medio', 'mena')
        ob2 = forma(f'pepb{i}', [(-0.08, 0.0), (0.0, -0.06), (0.06, 0.0), (0, 0.1)], 'claro', 'mena')
        ob3 = forma(f'pepc{i}', [(-0.04, 0.03), (0.0, 0.0), (0.02, 0.03), (0, 0.08)], 'brillo', 'mena')
        p = tiro(v, a, 0.035, t0=1, vida=14, suelo=-0.35, rebote=0.3)
        for o in (ob, ob2, ob3): mover(o, lambda f, p=p, x0=x0: (lambda q: (q[0] + x0, q[1] + 0.4) if q else None)(p(f)) if f >= 1 else None)
        for f in (9 + i, 12 + i):
            q = p(f)
            if q: estrella(f'tw{i}{f}', 0.14, 'brillo', 'luz', {f}, cx=q[0] + x0 + 0.08, cz=q[1] + 0.5)
    for i in range(6):  # polvo a ras de suelo
        d = -1 if i % 2 else 1; k = i // 2
        ob = forma(f'po{i}', poli(0, 0, 0.09, 8), 'medio' if k % 2 else 'claro', 'polvo')
        mover(ob, lambda f, d=d, k=k: (d * (0.35 + k * 0.12 + f * 0.05), 0.08 + k * 0.05 + f * 0.012) if 1 <= f <= 12 else None, esc=lambda f: 0.7 + f * 0.1)
    for i in range(8):  # chispas
        a = math.pi * (0.05 + 0.9 * random.random()); v = 0.2 + random.random() * 0.12
        ob = forma(f'ch{i}', [(-0.1, -0.02), (0.1, -0.02), (0.1, 0.02), (-0.1, 0.02)], 'brillo', 'luz')
        p = tiro(v, a, 0.04, t0=1, vida=7 + i % 3)
        mover(ob, lambda f, p=p: (lambda q: (q[0], q[1] + 0.45) if q else None)(p(f)), rot=dirde(p), esc=lambda f: max(0.3, 1.2 - f * 0.1))
    for i in range(5):  # brasitas que suben y se apagan
        x0 = (random.random() - 0.5) * 0.9
        ob = forma(f'br{i}', [(-0.03, -0.03), (0.03, -0.03), (0.03, 0.03), (-0.03, 0.03)], 'brillo', 'luz')
        mover(ob, lambda f, x0=x0, i=i: (x0 + 0.08 * math.sin(f * 0.7 + i), 0.3 + (f - 3) * 0.06) if 3 + i // 2 <= f <= 15 and (f + i) % 3 else None)

if EF == 'aura_obsidiana':  # 32x40, 16 cuadros en bucle: brasas violetas y naranjas que suben de la veta
    O = (16, 36); escena(32, 40, 16, O)
    for i in range(9):
        x0 = (i - 4) * 0.12; f0 = (i * 7) % 16; vida = 12
        ob = forma(f'bra{i}', [(-0.045, -0.045), (0.045, -0.045), (0.045, 0.045), (-0.045, 0.045)], 'brillo' if i % 2 else 'claro', 'luz')
        def pos(f, x0=x0, f0=f0, i=i):
            t = (f - f0) % 16
            return (x0 + 0.06 * math.sin(t * 0.6 + i), 0.55 + t * 0.07) if t < vida else None
        mover(ob, pos, esc=lambda f, f0=f0: 1.3 - ((f - f0) % 16) * 0.07)
    for f in range(16):  # latido de la grieta: resplandor que respira
        k = 0.5 + 0.5 * math.sin(f / 16 * 2 * math.pi)
        forma(f'lat{f}', poli(0, 0.35, 0.4 + 0.15 * k, 12, sz=0.75), 'claro' if k > 0.5 else 'medio', 'resplandor', {f})

if EF == 'aura_lunar':  # 32x40, 16 cuadros en bucle: motas frías que giran alrededor de la piedra y un destello
    O = (16, 36); escena(32, 40, 16, O)
    for i in range(4):
        fase = i * math.pi / 2
        ob = forma(f'mo{i}', poli(0, 0, 0.07, 4, rot=math.pi / 4), 'brillo' if i % 2 else 'claro', 'luz')
        def pos(f, fase=fase, i=i):
            a = fase + f / 16 * 2 * math.pi; z = 0.45 + 0.2 * math.sin(a * 2 + i)
            return (0.62 * math.cos(a), z) if math.sin(a) < 0.6 or i % 2 else None  # se esconde un poco detrás
        mover(ob, pos)
    estrella('tw', 0.18, 'brillo', 'luz', {5}, cx=-0.15, cz=0.75); estrella('tw2', 0.1, 'claro', 'luz', {6}, cx=-0.15, cz=0.75)
    estrella('tw3', 0.14, 'brillo', 'luz', {12}, cx=0.25, cz=0.6)
    for f in range(16):
        k = 0.5 + 0.5 * math.cos(f / 16 * 2 * math.pi)
        forma(f'lat{f}', poli(0, 0.35, 0.42 + 0.12 * k, 12, sz=0.75), 'claro' if k > 0.5 else 'medio', 'resplandor', {f})

render(OUT, O)
print('listo', EF, base.N, list(CAPAS))
