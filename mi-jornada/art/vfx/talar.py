# Pack de efectos, estilo luz cálida: talar árboles. Hecho en Blender (gris por capas); colorear_talar.py pone los colores de cada bioma.
# Uso: blenv/bin/python talar.py <golpe|caida> <carpeta>
#   golpe: hachazo al tronco (56x64, 14 cuadros, origen = pie del árbol)
#   caida: el árbol cae hacia la derecha (el juego gira el dibujo del árbol, ver GIRO) y este efecto pone las hojas que se sueltan,
#          el golpe contra el suelo, el polvo y la lluvia de hojas (96x64, 24 cuadros, origen = pie del árbol)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
import base
EF, OUT = sys.argv[-2], sys.argv[-1]
random.seed(21)
HZ = 0.55            # altura del hachazo en el tronco
COPA = 1.95          # centro de la copa sobre el pie (31x43 px; la copa ocupa de 0.9 a 2.7 u)
GIRO = lambda f: math.radians(88) * min(1.0, f / 8) ** 2  # ángulo del árbol en cada cuadro (el juego usa la misma curva)

def hoja(nombre, tam, tono):
    return forma(nombre, [(-tam, 0), (0, -tam * 0.55), (tam, 0), (0, tam * 0.55)], tono, 'hoja')
def mota(nombre, s, tono, cap):
    return forma(nombre, [(-s, -s), (s, -s), (s, s), (-s, s)], tono, cap)

if EF == 'golpe':
    O = (28, 52); escena(56, 64, 14, O)
    for f, (a0, a1, g, t) in enumerate([(2.6, 1.9, 0.035, 'brillo'), (2.8, 0.9, 0.06, 'brillo'), (2.9, 0.2, 0.05, 'claro'), (2.9, 0.5, 0.025, 'medio')]):
        ob = tajo(f'tajo{f}', a0, a1, 0.48, g, t, 'luz', {f}); ob.location.z = HZ
    estrella('fl', 0.32, 'brillo', 'luz', {1}, cz=HZ, fino=0.2)
    for i in range(6):  # astillas
        a = math.pi * (0.55 + 0.4 * random.random()) if i % 2 else math.pi * (0.05 + 0.4 * random.random())
        v = 0.13 * (0.8 + 0.4 * random.random()); l = 0.07 * (0.8 + 0.6 * random.random())
        ob = forma(f'ast{i}', [(-l, -0.025), (l, -0.025), (l, 0.025), (-l, 0.025)], ['claro', 'medio', 'brillo'][i % 3], 'madera')
        p = tiro(v, a, 0.05, t0=1, vida=8, suelo=-HZ)
        mover(ob, lambda f, p=p: (lambda q: (q[0], q[1] + HZ) if q else None)(p(f)), rot=lambda f, i=i: f * (1.1 if i % 2 else -1.1))
    for i in range(9):  # hojas que se sueltan de la copa y bajan meciéndose
        x0 = (random.random() - 0.5) * 1.5; z0 = COPA + (random.random() - 0.3) * 0.6; f0 = 1 + i % 4
        ob = hoja(f'h{i}', 0.1, ['brillo', 'claro', 'medio'][i % 3])
        mover(ob, lambda f, x0=x0, z0=z0, f0=f0, i=i: (x0 + 0.15 * math.sin((f - f0) * 0.7 + i) + 0.02 * (f - f0), z0 - (f - f0) * 0.1) if f0 <= f <= f0 + 12 else None,
              rot=lambda f, i=i: 0.6 * math.sin(f * 0.7 + i))
    for i in range(6):  # polvillo de corteza
        x0 = (random.random() - 0.5) * 0.6
        ob = forma(f'pv{i}', poli(0, 0, 0.05, 6), 'claro' if i % 2 else 'medio', 'polvo')
        mover(ob, lambda f, x0=x0, i=i: (x0 + f * 0.03 * (1 if i % 2 else -1), HZ + 0.05 * f) if 2 <= f <= 12 else None, esc=lambda f: 1 + f * 0.08)

if EF == 'caida':
    O = (24, 54); escena(96, 64, 24, O)
    # hojas que se sueltan de la copa mientras cae (siguen el arco de la copa)
    for i in range(12):
        f0 = 1 + i * 7 // 12; th = GIRO(f0); r = COPA + (random.random() - 0.5) * 0.9; dx = (random.random() - 0.5) * 0.7
        x0, z0 = r * math.sin(th) + dx * math.cos(th), r * math.cos(th) - dx * math.sin(th)
        ob = hoja(f'hc{i}', 0.1, ['brillo', 'claro', 'medio'][i % 3])
        mover(ob, lambda f, x0=x0, z0=z0, f0=f0, i=i: (x0 + 0.14 * math.sin((f - f0) * 0.6 + i) - 0.015 * (f - f0), max(0.05, z0 - (f - f0) * 0.09)) if f0 <= f <= f0 + 15 else None,
              rot=lambda f, i=i: 0.6 * math.sin(f * 0.6 + i))
    # golpe contra el suelo en el cuadro 8: la copa aterriza de 1.0 a 2.7 u a la derecha
    T = 8; XC = COPA
    estrella('choque', 0.55, 'brillo', 'luz', {T}, puntas=4, fino=0.16, cx=XC, cz=0.25)
    for f, (r, g, t) in enumerate([(0.7, 0.06, 'claro'), (1.1, 0.04, 'medio'), (1.4, 0.025, 'medio')]):
        ob = anillo(f'onda{f}', r, g, t, 'resplandor', {T + f}, sz=0.25); ob.location.x = XC
    for i in range(10):  # polvo que sale a ras de suelo hacia los dos lados y sube
        d = -1 if i % 2 else 1; k = i // 2; x0 = XC + (random.random() - 0.5) * 1.4
        ob = forma(f'po{i}', poli(0, 0, 0.1 + 0.03 * (k % 2), 8), 'claro' if k % 2 else 'medio', 'polvo')
        mover(ob, lambda f, d=d, k=k, x0=x0: (x0 + d * (0.1 + (f - T) * 0.06), 0.08 + k * 0.03 + (f - T) * 0.018) if T <= f <= T + 13 else None,
              esc=lambda f: 0.7 + (f - T) * 0.12)
    for i in range(16):  # estallido de hojas que salta y baja meciéndose
        x0 = XC + (random.random() - 0.5) * 1.8; v = 0.1 + random.random() * 0.1; a = math.pi * (0.25 + 0.5 * random.random())
        ob = hoja(f'hl{i}', 0.09 + 0.03 * (i % 2), ['brillo', 'claro', 'medio', 'oscuro'][i % 4])
        def pos(f, x0=x0, v=v, a=a, i=i):
            t = f - T
            if t < 0 or t > 15: return None
            up = min(t, 4)  # sube 4 cuadros y después baja flotando
            z = 0.2 + v * math.sin(a) * up * 1.6 - max(0, t - 4) * 0.06
            return (x0 + v * math.cos(a) * t * 0.8 + 0.12 * math.sin(t * 0.6 + i), max(0.03, z))
        mover(ob, pos, rot=lambda f, i=i: 0.7 * math.sin(f * 0.6 + i))
    for i in range(7):  # astillas y ramitas
        a = math.pi * (0.2 + 0.6 * random.random()); v = 0.12 + random.random() * 0.06; x0 = XC + (random.random() - 0.5) * 1.2
        ob = forma(f'ra{i}', [(-0.09, -0.02), (0.09, -0.02), (0.09, 0.02), (-0.09, 0.02)], ['claro', 'medio'][i % 2], 'madera')
        p = tiro(v, a, 0.045, t0=T, vida=10, suelo=-0.1)
        mover(ob, lambda f, p=p, x0=x0: (lambda q: (q[0] + x0, q[1] + 0.1) if q else None)(p(f)), rot=lambda f, i=i: f * (0.9 if i % 2 else -0.9))
    for i in range(5):  # motitas de luz que quedan
        x0 = XC + (random.random() - 0.5) * 1.6
        ob = mota(f'lu{i}', 0.03, 'brillo', 'luz')
        mover(ob, lambda f, x0=x0, i=i: (x0 + 0.08 * math.sin(f * 0.7 + i), 0.3 + (f - T - 3) * 0.05) if T + 3 + i % 3 <= f <= T + 15 and (f + i) % 3 else None)

render(OUT, O)
print('listo', EF, base.N, list(CAPAS))
