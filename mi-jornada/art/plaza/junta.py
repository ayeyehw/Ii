# Junta todos los dibujos de la Plaza en dos láminas iguales (color y luz de noche) más su lista, para el juego y para las fotos.
import sys, json, math, inspect, numpy as np
from PIL import Image
from multiprocessing import Pool
import mapa
from plano import *
SAL = '../../public/jornada/plaza/nueva/'
def dibuja(k):
    L = mapa.SPR[k](False); sale = lambda l: l.sale(contorno=not getattr(l, 'suave', False)); d = [sale(l) for l in L]; N = mapa.SPR[k](True); lz = []
    for l in N: sale(l); lz.append(l.luz)
    v = np.zeros(d[0].shape[:2], bool)
    for a in d + lz: v |= a[..., 3] > 0
    ys, xs = np.nonzero(v); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c = (slice(y0, y1), slice(x0, x1)); return k, [a[c] for a in d], [a[c] for a in lz], int(L[0].ox - x0), int(L[0].oy - y0)
def main(solo=None):
    with Pool(4) as p: r = p.map(dibuja, sorted(mapa.SPR, key=lambda k: k not in ('fuente', 'carruselTecho', 'fragua', 'casitas')), 1)
    AN = 1024; r.sort(key=lambda t: -t[1][0].shape[0]); x = y = alto = 0; spr = {}; pone = []
    for k, d, lz, ox, oy in r:
        h, w = d[0].shape[:2]; fr = []
        for a, b in zip(d, lz):
            if x + w > AN: x = 0; y += alto + 1; alto = 0
            fr.append([x, y]); pone.append((x, y, a, b)); x += w + 1; alto = max(alto, h)
        spr[k] = {'w': w, 'h': h, 'ox': ox, 'oy': oy, 'f': fr, **({'luz': 1} if any(b[..., 3].any() for b in lz) else {})}
    A = np.zeros((y + alto, AN, 4), np.uint8); B = A.copy()
    for x, y, a, b in pone: A[y:y + a.shape[0], x:x + a.shape[1]] = a; B[y:y + b.shape[0], x:x + b.shape[1]] = b
    Image.fromarray(A).save(SAL + 'cosas.png', optimize=True); Image.fromarray(B).save(SAL + 'cosas-luz.png', optimize=True)
    cosas = [[c[0], c[1], c[2], *([c[3]] if len(c) > 3 and c[3] else [])] for c in mapa.COSAS]
    json.dump({'w': W, 'h': H, 'mosaico': [*MOS, K], 'spr': spr, 'cosas': cosas, 'luces': mapa.LUCES, 'puestos': PUESTOS, 'yPuestos': YP, 'colores': VEC, 'calle': CALLE, 'muro': MURO, 'escala': ESCALA, 'camino': CAMINO, 'plaza': PLAZA, 'patio': PATIO, 'pista': PISTA}, open(SAL + 'cosas.json', 'w'), separators=(',', ':'))
    print(len(spr), 'dibujos', A.shape, sum(len(s['f']) for s in spr.values()), 'cuadros')
if __name__ == '__main__': main()
