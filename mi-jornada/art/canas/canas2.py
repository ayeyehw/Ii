# Efectos de las otras ocho cañas (luz cálida), en Blender, gris por capas. Uso: blenv/bin/python canas2.py <caña> <efecto> <carpeta>
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
K, EF, OUT = sys.argv[-3], sys.argv[-2], sys.argv[-1]
random.seed(hash(K + EF) % 1000)
# ---- formas chicas (en unidades; 16 px = 1) ----
def f_polvo(n, cap, t, s=1.0): return forma(n, poli(0, 0, 0.09 * s, 8), t, cap)
def f_luz(n, cap, t, s=1.0): return forma(n, [(-0.05 * s, -0.05 * s), (0.05 * s, -0.05 * s), (0.05 * s, 0.05 * s), (-0.05 * s, 0.05 * s)], t, cap)
def f_chispa(n, cap, t, s=1.0): return forma(n, [(-0.1 * s, -0.02), (0.1 * s, -0.02), (0.1 * s, 0.02), (-0.1 * s, 0.02)], t, cap)
def f_copo(n, cap, t, s=1.0):
    vs = [(0, 0)]; cs = []
    for k in range(6):
        a = k * math.pi / 3; vs += [(0.02 * math.cos(a + 1.57), 0.02 * math.sin(a + 1.57)), (0.11 * s * math.cos(a), 0.11 * s * math.sin(a)), (-0.02 * math.cos(a + 1.57), -0.02 * math.sin(a + 1.57))]
        cs.append((0, 1 + 3 * k, 2 + 3 * k)); cs.append((0, 2 + 3 * k, 3 + 3 * k))
    return malla(n, vs, cs, t, cap)
def f_burbuja(n, cap, t, s=1.0):
    vs, cs = [], []
    for i in range(13):
        a = i * 2 * math.pi / 12; vs += [(0.05 * s * math.cos(a), 0.05 * s * math.sin(a)), (0.085 * s * math.cos(a), 0.085 * s * math.sin(a))]
        if i: cs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    return malla(n, vs, cs, t, cap)
def f_runa(n, cap, t, s=1.0):  # un rombo con una raya: parece letra
    return malla(n, [(0, 0.12 * s), (0.07 * s, 0), (0, -0.12 * s), (-0.07 * s, 0), (0, 0.06 * s), (0.03, 0), (0, -0.06 * s), (-0.03, 0)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], t, cap)
def f_zeta(n, cap, t, s=1.0):
    w, g = 0.09 * s, 0.025
    return malla(n, [(-w, w), (w, w), (w, w - g), (-w + 0.04, -w + g), (w, -w + g), (w, -w), (-w, -w), (-w, -w + g), (w - 0.04, w - g), (-w, w - g)],
                 [(0, 1, 2, 9), (2, 3, 7, 8), (4, 5, 6, 7), (3, 4, 7)], t, cap)
def f_rayito(n, cap, t, s=1.0):
    pts = [(-0.1, 0.12), (0.02, 0.02), (-0.03, 0.0), (0.1, -0.12), (-0.01, -0.02), (0.04, 0.0)]
    return forma(n, [(x * s, z * s) for x, z in pts], t, cap)
def f_petalo(n, cap, t, s=1.0): return forma(n, poli(0, 0, 0.08 * s, 8, sx=1.0, sz=0.5), t, cap)
def f_polilla(n, cap, t, s=1.0): return malla(n, [(0, 0), (-0.1 * s, 0.07 * s), (-0.07 * s, -0.03), (0.1 * s, 0.07 * s), (0.07 * s, -0.03)], [(0, 1, 2), (0, 3, 4)], t, cap)
FORMA = {'hueso': f_polvo, 'farol': f_luz, 'runa': f_runa, 'fragua': f_chispa, 'escarcha': f_copo, 'trueno': f_rayito, 'suenos': f_burbuja, 'luna': f_petalo}
FORMA2 = {'hueso': f_polvo, 'farol': f_polilla, 'runa': f_runa, 'fragua': f_polvo, 'escarcha': f_copo, 'trueno': f_chispa, 'suenos': f_zeta, 'luna': f_polvo}
def rafaga(fn, n, cap, v0=0.08, v1=0.14, g=0.02, a0=0.0, a1=2 * math.pi, t0=0, vida=10, dz=0.0, gira=0.3, esc=None, tonos=('brillo', 'claro')):
    for i in range(n):
        a = a0 + (a1 - a0) * random.random(); v = v0 + (v1 - v0) * random.random()
        ob = fn(f'{cap}{random.random():.6f}', cap, tonos[i % len(tonos)])
        p = tiro(v, a, g, t0=t0, vida=vida + i % 3)
        mover(ob, lambda f, p=p: (lambda q: (q[0], q[1] + dz) if q else None)(p(f)), rot=lambda f, i=i: f * gira * (1 if i % 2 else -1),
              esc=esc or (lambda f: max(0.6, 1.8 - f * 0.08)))
def sube(fn, n, cap, x=0.45, vida=12, vel=0.06, t0=0, tonos=('claro', 'brillo')):
    for i in range(n):
        x0 = (random.random() - 0.5) * 2 * x; ti = t0 + i
        ob = fn(f's{cap}{i}', cap, tonos[i % len(tonos)])
        mover(ob, lambda f, x0=x0, ti=ti, i=i: (x0 + 0.08 * math.sin(f * 0.7 + i), 0.1 + (f - ti) * vel) if ti <= f <= ti + vida else None, esc=lambda f: 1.6)
def corona(cap='agua'):  # el agua que sube y cae al sacar (igual que la del bambú)
    for f in range(8):
        hh = 0.9 * math.sin(math.pi * min(1, f / 7)); w = 0.35 + f * 0.06
        if hh > 0.05:
            pts = [(-w, 0)] + [(-w + 2 * w * k / 8, hh * (0.6 + 0.4 * (k % 2)) * (1 - abs(k - 4) / 6)) for k in range(9)] + [(w, 0)]
            forma(f'co{f}', pts, 'claro' if f < 4 else 'medio', cap, {f})
    for k in range(3):
        for f in range(16):
            r = 0.25 + (f - k * 3) * 0.1
            if f - k * 3 >= 0 and r < 1.6: anillo(f'an{k}{f}', r, 0.07, 'claro' if f - k * 3 < 5 else 'medio', cap, {f}, sz=0.34, n=44)
if EF == 'chapuzon':  # el mismo de todas, en sus colores
    O = (20, 20); escena(40, 32, 12, O)
    for k in range(3):
        for f in range(12):
            r = 0.12 + (f - k * 2) * 0.09
            if f - k * 2 >= 0 and r < 1.15: anillo(f'an{k}{f}', r, 0.075 if f < 6 else 0.055, 'claro' if f - k * 2 < 4 else 'medio', 'agua', {f}, sz=0.42, n=40)
    rafaga(FORMA[K], 5, 'tema', v0=0.06, v1=0.1, g=0.015, a0=0.3, a1=2.8, t0=1, vida=8)
    estrella('fl', 0.22, 'brillo', 'luz', {0, 1}, fino=0.2)
if EF == 'lanzar':  # al soltar: un destello y una ráfaga de lo suyo desde la punta
    O = (20, 20); escena(40, 40, 12, O)
    estrella('fl', 0.4, 'brillo', 'luz', {0}, fino=0.16); anillo('an0', 0.28, 0.07, 'claro', 'luz', {1})
    rafaga(FORMA[K], 9, 'tema', v0=0.07, v1=0.13, g=0.018 if K not in ('suenos', 'farol') else -0.004, t0=1, vida=9)
    if K == 'luna': sube(f_polvo, 4, 'niebla', vida=10, vel=0.03, tonos=('medio', 'oscuro'))
    if K == 'fragua': sube(f_polvo, 3, 'niebla', vida=10, vel=0.05, t0=2, tonos=('medio',))
if EF == 'pica':  # sobre la boya, cuando pica: lo propio de cada caña
    O = (20, 30); escena(40, 40, 12, O)
    if K == 'hueso':  # una calaverita de agua que se asoma y se hunde
        for f in range(12):
            z = 0.25 * math.sin(math.pi * min(1, f / 10)); 
            if z <= 0.02: continue
            z = z * 2; forma(f'cr{f}', poli(0, z + 0.42, 0.38, 16), 'claro', 'agua', {f}); forma(f'mx{f}', [(-0.22, z + 0.02), (0.22, z + 0.02), (0.18, z + 0.24), (-0.18, z + 0.24)], 'claro', 'agua', {f})
            for dx in (-0.14, 0.14): forma(f'oj{f}{dx}', poli(dx, z + 0.44, 0.1, 6), 'oscuro', 'tema', {f})
            forma(f'na{f}', [(-0.04, z + 0.28), (0.04, z + 0.28), (0, z + 0.36)], 'oscuro', 'tema', {f})
    elif K == 'farol':
        estrella('fl', 0.35, 'brillo', 'luz', {0, 1}, fino=0.2, cz=0.2)
        for f in range(1, 9): anillo(f'an{f}', 0.12 + f * 0.09, 0.06, 'brillo' if f < 4 else 'claro', 'luz', {f}, sz=0.5, n=40)
    elif K == 'runa':
        for f in range(12):
            s_ = min(1, f / 3); rot = f * 0.25
            anillo(f'cir{f}', 0.55 * s_, 0.05, 'brillo' if f % 4 < 2 else 'claro', 'tema', {f}, sz=0.42, n=48)
            for k in range(6):
                a = rot + k * math.pi / 3; f_runa(f'tk{f}{k}', 'tema', 'brillo').location = (0.55 * s_ * math.cos(a), 0, 0.55 * s_ * 0.42 * math.sin(a) + 0.12); vis(bpy.data.objects[f'tk{f}{k}'], {f})
    elif K == 'fragua':
        sube(f_polvo, 6, 'niebla', x=0.3, vida=10, vel=0.08, tonos=('claro', 'medio'))
        rafaga(f_chispa, 6, 'tema', v0=0.1, v1=0.16, g=0.02, a0=0.4, a1=2.7, t0=0, vida=7)
    elif K == 'escarcha':
        for f in range(12):
            s_ = min(1, (f + 1) / 4)
            for k in range(8):
                a = k * math.pi / 4; r = 0.6 * s_
                forma(f'pu{f}{k}', [(r * math.cos(a) - 0.08, r * 0.45 * math.sin(a)), (r * math.cos(a) + 0.08, r * 0.45 * math.sin(a)), (r * math.cos(a), r * 0.45 * math.sin(a) + 0.4 * s_)], 'brillo' if k % 2 else 'claro', 'tema', {f})
    elif K == 'trueno':
        for f in (1, 2, 4, 5):
            pts, x = [], 0.0
            for i in range(7): x += (0.12 if i % 2 else -0.12) * (1 + 0.3 * ((f + i) % 2)); pts.append((x, 1.5 - i * 0.24))
            pts.append((0, 0))
            for i in range(len(pts) - 1):
                (x0, z0), (x1, z1) = pts[i], pts[i + 1]
                forma(f'r{f}{i}', [(x0 - 0.04, z0), (x0 + 0.04, z0), (x1 + 0.04, z1), (x1 - 0.04, z1)], 'brillo', 'tema', {f})
        estrella('fl', 0.3, 'brillo', 'luz', {2, 5}, fino=0.2)
        for f in range(3, 11): anillo(f'an{f}', 0.1 + (f - 3) * 0.08, 0.05, 'claro', 'tema', {f}, sz=0.45, n=36)
    elif K == 'suenos':
        sube(f_zeta, 3, 'tema', x=0.25, vida=9, vel=0.09, tonos=('brillo', 'claro'))
        sube(f_burbuja, 4, 'tema2', x=0.4, vida=10, vel=0.07, t0=1)
    elif K == 'luna':  # un ojo que se abre en el agua
        for f in range(12):
            ab = math.sin(math.pi * min(1, f / 10)); 
            if ab < 0.05: continue
            forma(f'pa{f}', poli(0, 0.05, 0.7, 24, sz=0.4 * ab + 0.02), 'claro', 'tema2', {f})
            forma(f'ir{f}', poli(0, 0.05, 0.24 * min(1, ab * 1.4), 12), 'brillo', 'tema', {f})
            forma(f'pp{f}', poli(0, 0.05, 0.1, 6, sx=0.5), 'oscuro', 'tema', {f})
if EF == 'sacar':  # el espíritu sale: corona de agua y una lluvia de lo suyo
    O = (32, 40); escena(64, 56, 16, O)
    corona(); estrella('fl', 0.7, 'brillo', 'luz', {0}, fino=0.15, cz=0.4)
    rafaga(FORMA[K], 12, 'tema', v0=0.12, v1=0.2, g=0.022 if K not in ('suenos', 'farol') else -0.002, a0=0.25, a1=2.9, t0=1, vida=13, dz=0.4)
    if K in ('farol', 'suenos', 'runa', 'luna', 'hueso', 'fragua'): sube(FORMA2[K], 5, 'tema2', x=0.6, vida=12, vel=0.07, t0=3)
render(OUT, O)
