# Pack de efectos, estilo luz cálida: armaduras. Hecho en Blender (gris por capas); colorear_armadura.py lo pasa a cada mineral.
# Uso: blenv/bin/python armadura.py <equipar|puesta_cobre|puesta_mineral|puesta_plata|puesta_obsidiana|puesta_piedra_lunar> <carpeta>
# El origen (0,0) son los pies del personaje. El personaje mide ~20 px (1.25 u): torso a 0.25-0.45 u, cabeza ~0.9 u.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
import base
EF, OUT = sys.argv[-2], sys.argv[-1]
random.seed(23)
ALTO = 1.3
cuadrito = lambda s: [(-s, -s), (s, -s), (s, s), (-s, s)]

def destello(nombre, x, z, f0, s=0.16, cap='luz'):  # estrellita de 2 cuadros: grande y luego chica
    estrella(nombre, s, 'brillo', cap, {f0}, cx=x, cz=z, fino=0.22)
    estrella(nombre + 'b', s * 0.55, 'claro', cap, {(f0 + 1) % base.N}, cx=x, cz=z, fino=0.22)

if EF == 'equipar':  # 40x52, 18 cuadros: columna de luz que sube, motas que giran (cálidas y del mineral), destello al encajar
    O = (20, 46); escena(40, 52, 18, O)
    for f in range(18):
        k = min(1.0, f / 4) if f < 11 else max(0.0, 1 - (f - 11) / 5)
        if k <= 0.05: continue
        w = 0.48 * k
        forma(f'col{f}', [(-w, -0.06), (w, -0.06), (w * 0.55, ALTO + 0.55 * k), (-w * 0.55, ALTO + 0.55 * k)], 'claro' if k > 0.6 else 'medio', 'resplandor', {f})
    for f in range(1, 13):  # anillo en el suelo que se abre un poco y se apaga
        r = 0.42 + 0.14 * min(1, f / 5); anillo(f'sue{f}', r, 0.05 if f < 10 else 0.03, 'brillo' if f < 4 else 'claro' if f < 10 else 'medio', 'luz', {f}, sz=0.26, n=26)
    for i in range(12):  # motas en espiral: las pares cálidas, las impares del color del mineral
        fase = i * 2 * math.pi / 12; f0 = i % 4; cap = 'luz' if i % 2 == 0 else 'chispa'
        ob = forma(f'mo{i}', poli(0, 0, 0.055, 4, rot=math.pi / 4), 'brillo' if i % 3 else 'claro', cap)
        def pos(f, fase=fase, f0=f0):
            t = f - f0; a = fase + f * 0.5; z = t * 0.14
            if t < 0 or t > 11 or z > ALTO + 0.45: return None
            if math.sin(a) > 0.55: return None  # pasa por detrás del cuerpo
            return (0.58 * (1 - t / 22) * math.cos(a), z)
        mover(ob, pos, esc=lambda f, f0=f0: max(0.5, 1.2 - (f - f0) * 0.05))
    destello('enc', 0, 0.42, 9, s=0.42); estrella('enc2', 0.26, 'claro', 'luz', {11}, cz=0.42, fino=0.22)
    anillo('onda', 0.5, 0.04, 'brillo', 'luz', {9}, sz=0.5).location.z = 0.42
    anillo('onda2', 0.72, 0.03, 'claro', 'luz', {10}, sz=0.5).location.z = 0.42
    for i, (x, z, f0) in enumerate([(-0.42, 0.5, 12), (0.4, 0.38, 13), (-0.2, 0.08, 14), (0.25, 0.85, 15)]):
        destello(f'bri{i}', x, z, f0, s=0.14, cap='chispa')

if EF == 'puesta_cobre':  # 32x40, 16 cuadros en bucle: chispitas tibias en el cobre y una verde de la hebilla
    O = (16, 36); escena(32, 40, 16, O)
    destello('a', -0.36, 0.46, 2); destello('b', 0.12, 0.3, 7, cap='chispa'); destello('c', 0.3, 0.05, 12, s=0.12)
    for i in range(3):  # motitas que se desprenden de los hombros
        x0 = (-0.36, 0.36, 0.0)[i]; f0 = (3, 9, 14)[i]
        ob = forma(f'm{i}', cuadrito(0.032), 'claro', 'luz')
        mover(ob, lambda f, x0=x0, f0=f0, i=i: (x0 + 0.05 * math.sin((f - f0) % 16 * 0.7 + i), 0.45 + ((f - f0) % 16) * 0.05) if (f - f0) % 16 < 7 else None)

if EF == 'puesta_mineral':  # hierro: lo más sobrio, un brillo en la hombrera y otro en el peto
    O = (16, 36); escena(32, 40, 16, O)
    destello('a', -0.36, 0.48, 3, s=0.2); destello('b', 0.15, 0.32, 9, s=0.13); destello('c', 0.36, 0.08, 13, s=0.11)

if EF == 'puesta_plata':  # motas frías que suben del peto, titilando, y un destello
    O = (16, 36); escena(32, 40, 16, O)
    for i in range(5):
        x0 = (-0.3, 0.2, -0.05, 0.32, -0.2)[i]; f0 = (i * 13) % 16
        ob = forma(f'm{i}', poli(0, 0, 0.065, 4, rot=math.pi / 4), 'brillo', 'chispa')
        def pos(f, x0=x0, f0=f0, i=i):
            t = (f - f0) % 16
            return (x0 + 0.04 * math.sin(t * 0.5 + i), 0.35 + t * 0.075) if t < 10 else None
        mover(ob, pos, esc=lambda f, f0=f0: (1.0 if ((f - f0) % 16) % 3 else 0.55) * (1 - ((f - f0) % 16) * 0.05))
    destello('a', 0.34, 0.5, 6, s=0.2); destello('b', -0.3, 0.2, 13, s=0.14)

if EF == 'puesta_obsidiana':  # brasas que suben de los pies y el cuerpo, resplandor violeta que respira a los pies
    O = (16, 36); escena(32, 40, 16, O)
    for i in range(8):
        x0 = (i - 3.5) * 0.11; f0 = (i * 7) % 16; vida = 11; z0 = 0.05 if i % 2 else 0.3
        ob = forma(f'bra{i}', cuadrito(0.04), 'brillo' if i % 3 else 'claro', 'chispa')
        def pos(f, x0=x0, f0=f0, i=i, z0=z0):
            t = (f - f0) % 16
            return (x0 + 0.07 * math.sin(t * 0.55 + i), z0 + t * 0.08) if t < vida else None
        mover(ob, pos, esc=lambda f, f0=f0: 1.25 - ((f - f0) % 16) * 0.07)
    for f in range(16):
        k = 0.5 + 0.5 * math.sin(f / 16 * 2 * math.pi)
        forma(f'lat{f}', poli(0, 0.02, 0.42 + 0.12 * k, 14, sz=0.32), 'medio' if k > 0.5 else 'oscuro', 'resplandor', {f})

if EF == 'puesta_piedra_lunar':  # motas que orbitan el cuerpo (se esconden detrás), destellos y un halo frío que respira
    O = (16, 36); escena(32, 40, 16, O)
    for i in range(3):
        fase = i * 2 * math.pi / 3
        ob = forma(f'mo{i}', poli(0, 0, 0.06, 4, rot=math.pi / 4), 'brillo' if i != 1 else 'claro', 'chispa')
        def pos(f, fase=fase, i=i):
            a = fase + f / 16 * 2 * math.pi; z = 0.5 + 0.18 * math.sin(a * 2 + i) + 0.08 * i
            return (0.55 * math.cos(a), z) if math.sin(a) < 0.5 else None
        mover(ob, pos)
    destello('a', -0.18, 1.12, 5, s=0.15); destello('b', 0.3, 0.42, 12, s=0.13)
    for f in range(16):
        k = 0.5 + 0.5 * math.cos(f / 16 * 2 * math.pi)
        forma(f'lat{f}', poli(0, 0.5, 0.42 + 0.08 * k, 14, sz=1.3), 'oscuro', 'resplandor', {f})

render(OUT, O)
print('listo', EF, base.N, list(CAPAS))
