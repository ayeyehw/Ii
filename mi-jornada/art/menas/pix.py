# Luz + índice -> pixel: cada material tiene su rampa hecha a mano; la luz solo elige el tono. Contornos por pieza y por grupo.
import sys, glob, os, numpy as np
from PIL import Image
Z, C = 4, 64
h = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
RAMPA = {  # borde; roca; roca2; mineral; segundo mineral (de oscuro a claro)
 'hierro': ('1b1524', '3a3247 574c62 7a6d80 a3959f cfc3c2', '3a3247 574c62 7a6d80 a3959f cfc3c2', '5a1f22 93352a c9543a ee8a54 ffd09a', '5a1f22 93352a c9543a ee8a54 ffd09a'),
 'cobre': ('1f1622', '37334d 524e6c 757291 a09db5 cfcbd6', '2c2a42 45425e 62607f 86849f b0adc0', '6b2a1e a84a26 df7a35 ffab5c ffe2a6', '14524f 1f8374 3fbd98 86e8bd dcffe4'),
 'plata': ('171a2b', '1f2440 333b5c 4a5478 687395 8f9aba', '1a1e36 2b3250 414a6b 5d678a 828dae', '4b5578 8792b8 c0cae4 eaf0fc ffffff', '4b5578 8792b8 c0cae4 eaf0fc ffffff'),
 'obsidiana': ('100a18', '241a2b 38293e 523c52 755767 9d7c80', '241a2b 38293e 523c52 755767 9d7c80', '1d1236 382064 6338a8 a067ea efc4ff', '7a1c14 c93a18 ff7a22 ffbf4a fff2b0'),
 'lunar': ('141a34', '28305a 3d4a7d 5c6ea3 8a9dc8 c3d2ea', '212850 33406f 4c5d8f 7183b0 a2b5d6', '3f86c4 6fbbec a6e4ff dcf8ff ffffff', '3f86c4 6fbbec a6e4ff dcf8ff ffffff'),
 'calamina': ('131f22', '333a44 4d5760 707b80 9ca6a3 cbd2c6', '29303a 3f4852 5b666d 7f8a8b aab3ad', '14524a 1f8450 4fbd55 9be86a ecffb4', '14524a 1f8450 4fbd55 9be86a ecffb4'),
 'sanguina': ('1a0a16', '2c1a2a 452738 63394a 8a5562 b48086', '2a1226 4b1c36 73294a a04360 d07c88', '5e0a26 a1122f e02b3e ff6a5e ffd0b8', '5e0a26 a1122f e02b3e ff6a5e ffd0b8'),
 'grieta': ('0f0c22', '1d1a3c 302b5a 494280 6d66a8 a19bd2', '18163a 27234f 3b356e 575092 7f79b4', '0f5a78 159bb0 35dcd4 9bfff0 ffffff', '6a1470 b1269c f04fc4 ff96e0 ffe0fa')}
for D in sys.argv[2:]:
    m = os.path.basename(D.rstrip('/')); O = f'{sys.argv[1]}/{m}'; os.makedirs(O, exist_ok=True); r = RAMPA[m]
    borde = h(r[0]); R = [None] + [np.stack([h(c) for c in x.split()]) for x in r[1:]]
    datos = {}
    for p in sorted(glob.glob(f'{D}/*_i.png')):
        n = os.path.basename(p)[:-6]; I = np.asarray(Image.open(p).convert('RGBA')).astype(int); L = np.asarray(Image.open(p.replace('_i.png', '_l.png')).convert('RGBA')).astype(np.float32) / 255
        key = np.where(I[..., 3] > 127, np.rint(I[..., 0] / 255 * 8).astype(int) * 100000 + np.rint(I[..., 1] / 255 * 32).astype(int) * 1000 + np.rint(I[..., 2] / 255 * 64).astype(int), 0)
        K = key.reshape(C, Z, C, Z).transpose(0, 2, 1, 3).reshape(C, C, -1); lum = L[..., :3].mean(-1).reshape(C, Z, C, Z).transpose(0, 2, 1, 3).reshape(C, C, -1)
        kk = np.zeros((C, C), int); ll = np.zeros((C, C), np.float32)
        for y in range(C):
            for x in range(C):
                if not K[y, x].any(): continue
                v, c = np.unique(K[y, x], return_counts=True); k = v[c.argmax()]
                if v[0] == 0 and c[0] <= 8 and len(v) > 1: k = v[1:][c[1:].argmax()]
                kk[y, x] = k
                if k: ll[y, x] = lum[y, x][K[y, x] == k].mean()
        datos[n] = (kk, ll)
    k0, l0 = datos['e0']; k2, l2 = datos['e2']; U = {}
    for k in (1, 2, 3, 4):  # los cortes salen de la mena entera: así la rampa siempre se usa completa
        v = np.concatenate([l0[k0 // 100000 == k], l2[k2 // 100000 == k]]); U[k] = np.quantile(v, (.14, .4, .72, .93) if k < 3 else (.12, .36, .66, .88)) if len(v) else np.zeros(4)
    for n, (kk, ll) in datos.items():
        tipo, grp = kk // 100000, kk // 1000; out = np.zeros((C, C, 4), np.uint8); T = np.zeros((C, C), int)
        for k in (1, 2, 3, 4): T = np.where(tipo == k, np.searchsorted(U[k], ll), T)
        roto = n != 'e0' and not n.startswith('b_')
        for y in range(C):
            for x in range(C):
                if not kk[y, x]:
                    if any(0 <= y + b < C and 0 <= x + a < C and kk[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): out[y, x] = (*borde, 255)
                    continue
                k, t = tipo[y, x], T[y, x]
                for a, b in ((0, -1), (-1, 0)):  # línea entre grupos (siempre) y entre pedazos (cuando está trizada): se marca en el de abajo / derecha
                    if 0 <= y + b and 0 <= x + a and kk[y + b, x + a]:
                        if grp[y + b, x + a] != grp[y, x]: t = max(0, t - (2 if b else 1))
                        elif roto and k < 3 and kk[y + b, x + a] != kk[y, x]: t = -1
                out[y, x] = (*(borde if t < 0 else R[k][t]), 255)
        Image.fromarray(out).save(f'{O}/{n}.png')
        Image.fromarray(np.where(tipo >= 3, 255, 0).astype(np.uint8)).save(f'{O}/{n}_m.png')  # máscara del mineral, para la luz que lo recorre
