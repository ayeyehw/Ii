# Arma un espacio entero: suelo por cuadritos (de día y lo que brilla), dónde hay agua y la lámina con sus cosas.
# python3 zona.py bosque  →  public/jornada/plaza/nueva/bosque/
import sys, os, json, importlib, numpy as np
from multiprocessing import Pool
from lienzo import *
SAL = '../../public/jornada/plaza/nueva/'
def tesela(a):
    z, x0, y0, noche, capa = a; m = 8; M = importlib.import_module('z_' + z); X0, Y0, x1, y1 = max(0, x0 - m), max(0, y0 - m), min(M.W, x0 + 80), min(M.H, y0 + 70)
    L = Lienzo(min(M.W, x1 + m) - X0, min(M.H, y1 + m) - Y0, -X0, -Y0)
    if capa == 'suelo': L.sellos += [t for t in M.MANCHAS if X0 - 12 < t[1] < x1 + 12 and Y0 - 12 < t[2] < y1 + 12]
    getattr(M, capa)(L, L.x, L.y, noche); o = L.sale(k=.15, sombra=3, contorno=False); c = (slice(y0 - Y0, y1 - Y0), slice(x0 - X0, x1 - X0)); return y0, x0, o[c], L.luz[c], (L.agua[c] if L.ag is not None else None)
def suelo(z, noche=False, zona=None, capa='suelo'):
    M = importlib.import_module('z_' + z)
    if M.MANCHAS is None: M.MANCHAS = M.manchas()
    a = np.zeros((M.H, M.W, 4), np.uint8); b = a.copy(); g = np.zeros((M.H, M.W), np.uint8); r = zona if isinstance(zona, list) else [zona or (0, 0, M.W, M.H)]
    T = [(z, x0, y0, noche, capa) for y0 in range(0, M.H, 70) for x0 in range(0, M.W, 80) if any(x0 < q[2] and x0 + 80 > q[0] and y0 < q[3] and y0 + 70 > q[1] for q in r)]
    with Pool(4) as p:
        for y0, x0, o, l, w in p.imap_unordered(tesela, T, 1):
            s = (slice(y0, y0 + o.shape[0]), slice(x0, x0 + o.shape[1])); a[s] = o; b[s] = l
            if w is not None: g[s] = w
    return a, b, g
def dibuja(a):
    z, k = a; M = importlib.import_module('z_' + z); L = M.SPR[k](False); sale = lambda l: l.sale(contorno=not getattr(l, 'suave', False)); d = [sale(l) for l in L]; lz = []
    for l in M.SPR[k](True): sale(l); lz.append(l.luz)
    v = np.zeros(d[0].shape[:2], bool)
    for q in d + lz: v |= q[..., 3] > 0
    ys, xs = np.nonzero(v); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c = (slice(y0, y1), slice(x0, x1)); return k, [q[c] for q in d], [q[c] for q in lz], int(L[0].ox - x0), int(L[0].oy - y0)
def cosas(z):
    M = importlib.import_module('z_' + z)
    with Pool(4) as p: r = p.map(dibuja, [(z, k) for k in sorted(M.SPR, key=lambda k: k not in M.PESADOS)], 1)
    AN = 1024; r.sort(key=lambda t: -t[1][0].shape[0]); x = y = alto = 0; spr = {}; pone = []
    for k, d, lz, ox, oy in r:
        h, w = d[0].shape[:2]; fr = []
        for a, b in zip(d, lz):
            if x + w > AN: x = 0; y += alto + 1; alto = 0
            fr.append([x, y]); pone.append((x, y, a, b)); x += w + 1; alto = max(alto, h)
        spr[k] = {'w': w, 'h': h, 'ox': ox, 'oy': oy, 'f': fr, **({'luz': 1} if any(b[..., 3].any() for b in lz) else {})}
    A = np.zeros((y + alto, AN, 4), np.uint8); B = A.copy()
    for x, y, a, b in pone: A[y:y + a.shape[0], x:x + a.shape[1]] = a; B[y:y + b.shape[0], x:x + b.shape[1]] = b
    return A, B, spr
def main(z, que='todo'):
    M = importlib.import_module('z_' + z); f = SAL + z + '/'; os.makedirs(f, exist_ok=True)
    if que in ('todo', 'suelo'):
        a, _, g = suelo(z); guarda(a, f + 'suelo.png')
        if M.LUZ: guarda(suelo(z, True, M.LUZ)[1], f + 'suelo-luz.png')
        if g.any(): m = np.zeros((M.H, M.W, 4), np.uint8); m[g == 1] = (255, 0, 0, 255); m[g == 2] = (0, 255, 0, 255); guarda(m, f + 'agua.png')
        if hasattr(M, 'fondo'): guarda(suelo(z, False, None, 'fondo')[0], f + 'fondo.png')
    if que in ('todo', 'cosas'):
        A, B, spr = cosas(z); guarda(A, f + 'cosas.png'); guarda(B, f + 'cosas-luz.png')
        json.dump({'w': M.W, 'h': M.H, 'spr': spr, 'cosas': [list(c[:3]) + ([c[3]] if len(c) > 3 and c[3] else []) for c in M.COSAS], 'luces': M.LUCES, 'luzSuelo': 1 if M.LUZ else 0, 'agua': 1 if getattr(M, 'AGUA', 0) else 0, 'fondo': 1 if hasattr(M, 'fondo') else 0, 'zona': M.EX}, open(f + 'cosas.json', 'w'), separators=(',', ':')); print(z, len(spr), 'dibujos', A.shape, sum(len(s['f']) for s in spr.values()), 'cuadros')
if __name__ == '__main__': main(*sys.argv[1:])
