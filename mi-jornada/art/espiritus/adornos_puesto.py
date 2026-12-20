# Dos adornos para la terraza de La del velo: un barril con agua (y una cola que asoma) y un cajón de hielo con espíritus.
import math, numpy as np
from PIL import Image
from motor import Hoja
from formas import linea
def barril():
    h = Hoja(16, 20)
    duela = h.material(['#2a1a14', '#432a1e', '#5e3c28', '#7c5434', '#9a6e44'])
    aro = h.material(['#23232e', '#3a3a4a', '#5a5a70', '#8a8aa0'])
    agua = h.material(['#1a3a5a', '#2a5a80', '#4a86b0', '#8ac0e0'], emis=True, borde=False)
    h.elipse(duela, 8, 12, 7, 8, luz=1.0)
    h.poli(duela, [(1.2, 6), (14.8, 6), (14.8, 18), (1.2, 18)], grad=lambda X, Y: 0.75 - np.abs(X - 7) * 0.06)
    for y in (8, 15): h.poli(aro, [(1, y), (15, y), (15, y + 1.2), (1, y + 1.2)], grad=lambda X, Y: 0.7 - np.abs(X - 6) * 0.05)
    h.elipse(agua, 8, 5.5, 6.2, 2.2, luz=0.4, base=0.1)
    h.pixel(); h.contorno('#0e0a14'); h.brillo(60)
    for x, y, c in ((9, 3, '#e8b84a'), (10, 2, '#e8b84a'), (11, 2, '#fff0a0'), (10, 3, '#c08a2a')): h.px(x, y, c)  # una colita dorada
    h.px(5, 5, '#ffffff')
    return h.img
def cajon():
    h = Hoja(22, 14)
    mad = h.material(['#2a1a14', '#432a1e', '#5e3c28', '#7c5434', '#9a6e44'])
    hielo = h.material(['#6aa0d0', '#a8d4f0', '#e0f4ff', '#ffffff'])
    pez = h.material(['#5a7ab0', '#8ab0e0', '#c8e0ff'], emis=True)
    h.poli(mad, [(1, 4), (21, 4), (21, 13), (1, 13)], grad=lambda X, Y: 0.7 - (Y - 4) * 0.03 + 0.12 * ((X % 7) < 1))
    h.poli(hielo, [(2, 2.5), (20, 2.5), (20, 5.5), (2, 5.5)], grad=lambda X, Y: 0.7 + 0.2 * np.sin(X * 1.7))
    for cx in (7, 14): h.elipse(pez, cx, 3.6, 3.4, 1.4, luz=0.6, base=0.1)
    h.pixel(); h.contorno('#0e0a14'); h.brillo(50)
    for x in (6, 13): h.px(x + 3, 3, '#0e0a14')
    return h.img
Image.fromarray(barril()).save('barril.png'); Image.fromarray(cajon()).save('cajon.png')
Image.fromarray(barril()).resize((96, 120), Image.NEAREST).save('barril-x6.png'); print('ok')
