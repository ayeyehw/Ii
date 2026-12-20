# El puesto de la pescadera: techo de tablas, noren índigo con un pez blanco, mostrador con canastos de espíritus.
import sys, math, numpy as np
from PIL import Image
from motor import Hoja, hx
from formas import linea
W, H = 60, 56
h = Hoja(W, H)
madera = h.material(['#2a1a14', '#432a1e', '#5e3c28', '#7c5434', '#9a6e44'])
madera2 = h.material(['#24160f', '#3a2418', '#553522', '#6e472c'])
teja = h.material(['#1c1a2a', '#2c2840', '#3e3a58', '#565074', '#726c92'])
noren = h.material(['#141a3e', '#1e2a5a', '#2c3e7a', '#3e5498'])
cesto = h.material(['#4a3218', '#6e4c24', '#946a34', '#b88a48'])
pez = h.material(['#6aa0d0', '#9cd0ee', '#d4f0ff'], emis=True)
pez2 = h.material(['#d07aa0', '#f0a8c4', '#ffd8e8'], emis=True)
papel = h.material(['#c84a2a', '#e87a3a', '#ffb05a', '#ffe0a0'], emis=True, borde=False)
# postes
for x in (6, 53): h.poli(madera2, [(x - 1.6, 12), (x + 1.6, 12), (x + 1.6, 55), (x - 1.6, 55)], grad=lambda X, Y: 0.7 - np.abs(X - x) * 0.18)
# techo: dos aguas bajitas de tablas
h.poli(teja, [(0, 12), (8, 4), (52, 4), (60, 12), (56, 14), (4, 14)], grad=lambda X, Y: 0.85 - (Y - 4) * 0.06 + 0.12 * ((X % 4) < 1.2))
h.poli(madera, [(2, 13), (58, 13), (58, 15.5), (2, 15.5)], 0.6)  # la viga
# el noren: tres paños con cortes, que cuelgan de la viga
for i, x0 in enumerate((9, 23, 37)):
    h.poli(noren, [(x0, 15), (x0 + 13, 15), (x0 + 13, 22 + (i % 2)), (x0, 22 + ((i + 1) % 2))], grad=lambda X, Y: 0.7 - (Y - 15) * 0.03)
# el mostrador
h.poli(madera, [(3, 36), (57, 36), (57, 40), (3, 40)], grad=lambda X, Y: 0.8 - (Y - 36) * 0.08)  # la cubierta
h.poli(madera2, [(4, 40), (56, 40), (56, 54), (4, 54)], grad=lambda X, Y: 0.55 - (Y - 40) * 0.02 + 0.15 * ((X % 7) < 1))  # el frente de tablas
# canastos con espíritus encima del mostrador
for cx, m in ((15, pez), (30, pez2), (45, pez)):
    h.elipse(m, cx - 2.5, 33.5, 3, 1.6, luz=0.6, base=0.1); h.elipse(m, cx + 2, 33, 3, 1.6, luz=0.6, base=0.15)
    h.poli(cesto, [(cx - 7, 34), (cx + 7, 34), (cx + 5.5, 37.5), (cx - 5.5, 37.5)], grad=lambda X, Y: 0.7 - (Y - 34) * 0.08 + 0.12 * (((X + Y) % 3) < 1))
# el farol de papel colgando de la esquina
h.elipse(papel, 55, 21, 3.2, 4.2, luz=0.4, base=0.2)
img = h.pixel(); h.contorno('#0e0a14'); h.brillo(70)
linea(h, [(55, 14), (55, 16)], '#2a1a14')
for y in (18, 21, 24): h.px(53, y, '#c84a2a'); h.px(57, y, '#c84a2a')
# el pez blanco pintado en el paño del medio (y una ola en los otros)
for dx, dy in ((0, 0), (1, 0), (2, 0), (3, 0), (1, -1), (2, -1), (1, 1), (2, 1), (-1, -1), (-1, 1), (4, 0)): h.px(27 + dx, 19 + dy, '#e8ecf8')
h.px(30, 18, '#1e2a5a')
for x0 in (11, 39):
    for i in range(8): h.px(x0 + i, 19 + round(math.sin(i * 0.9) * 1.0), '#8aa0d8')
# puntitos de luz en los espíritus de los canastos
for x, y in ((13, 32), (31, 32), (46, 32)): h.px(x, y, '#ffffff')
out = Image.fromarray(h.img); out.save(sys.argv[1] if len(sys.argv) > 1 else 'puesto.png')
out.resize((W * 6, H * 6), Image.NEAREST).save('puesto-x6.png'); print('ok')
