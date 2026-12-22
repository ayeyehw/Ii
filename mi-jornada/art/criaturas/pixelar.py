# Luz + índice -> pixel: rampas de cinco tonos por material, línea entre piezas y contorno. Arma plaza/criaturas.png y criaturas.json.
# Uso: python3 pixelar.py <carpeta con topo_lado, carnero_lado, carnero_frente, carnero_espalda> <png> <json> [png para mirar]
import sys, os, json, numpy as np
from PIL import Image
Z, W, H = 4, 56, 44; D, O, J = sys.argv[1:4]
MATS = ['', 'pelo', 'panza', 'rosa', 'bronce', 'verdin', 'garra', 'negro', 'tierra', 'hoja', 'hoja2', 'cara', 'cuerno', 'pata', 'florB', 'florA', 'florR', 'lana', 'blanco']
R = {'pelo': '3e2a48 5c3f66 7d5882 9c789c bfa0ba', 'panza': '5e4152 846074 a98593 cbaaae e8cfc8', 'rosa': '9a3b56 cf5f72 f08a8e ffb3a8 ffdccb', 'bronce': '5a2f1c 95541f d18a2c f4c04e fff0a2',
     'verdin': '1c5650 2b8573 4bb795 8ce0b6 cffade', 'garra': '8b7f9a b9aebf e0d8dd fbf6ee ffffff', 'negro': '1a1226 1a1226 2a1f38 3c2f4e 5a4a6c', 'tierra': '38231f 57382c 7a5139 9f7049 c4965f',
     'hoja': '24542f 3a7a36 5ca33c 8dc84a c5e76c', 'hoja2': '1c432f 2c6034 43833a 67a644 98c858', 'cara': '94664f c1906a e4bd8c f8deb0 fff3d6', 'cuerno': '5c3c34 8f6243 c4935a ebc680 ffefb8',
     'pata': '2e2030 47323f 67494c 87645a a98570', 'florB': 'a9a4c8 d5d2ea f6f4ff ffffff ffffff', 'florA': 'b8701c e8a426 ffd23e ffee7c fffbd0', 'florR': 'a03468 d65590 ff86b4 ffb4d0 ffe0ec', 'lana': '9a8b86 c4b5a4 e5d8c0 f8f0dc ffffff', 'blanco': 'ffffff ffffff ffffff ffffff ffffff'}
RA = np.zeros((19, 5, 3), np.uint8)
for k, v in R.items(): RA[MATS.index(k)] = [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()]
CHICO = [MATS.index(m) for m in ('florB', 'florA', 'florR', 'garra', 'rosa')]; NEGRO = MATS.index('negro'); U = [.2, .38, .6, .82]
def bajar(p):
    I = np.asarray(Image.open(p + '_i.png').convert('RGBA')).astype(int); L = np.asarray(Image.open(p + '_l.png').convert('RGB')).astype(np.float32).mean(-1) / 255
    key = np.where(I[..., 3] > 127, np.rint(I[..., 0] / 8).astype(int) * 100 + np.rint(I[..., 1] / 4).astype(int), 0)
    K = key.reshape(H, Z, W, Z).transpose(0, 2, 1, 3).reshape(H, W, -1); lu = L.reshape(H, Z, W, Z).transpose(0, 2, 1, 3).reshape(H, W, -1)
    cu = (K[..., None] == K[..., None, :]).sum(-1).astype(float); cu += np.where(np.isin(K // 100, CHICO), 3, 0) + np.where(K // 100 == NEGRO, 4, 0)
    kk = np.take_along_axis(K, cu.argmax(-1)[..., None], -1)[..., 0]; kk[(K > 0).sum(-1) < Z * Z * .45] = 0
    m = K == kk[..., None]; ll = (lu * m).sum(-1) / np.maximum(m.sum(-1), 1); k = kk // 100; T = np.searchsorted(U, ll)
    for dy, dx in ((1, 0), (0, 1)):  # la pieza que queda debajo o a la derecha de otra se oscurece junto a ella
        q = np.roll(kk, (dy, dx), (0, 1)); T = np.where((q != kk) & (q > 0) & (kk > 0) & ~np.isin(k, CHICO), np.maximum(T - 1, 0), T)
    cab = np.isin(k, [MATS.index(m) for m in ('cara', 'cuerno', 'negro')]); hoj = np.isin(k, [MATS.index('hoja'), MATS.index('hoja2')])
    for dy, dx in ((1, 0), (0, 1), (-1, 0), (0, -1)): T = np.where(hoj & np.roll(cab, (dy, dx), (0, 1)), 0, T)  # la cabeza se recorta del follaje
    out = np.zeros((H, W, 4), np.uint8); s = k > 0; out[..., :3] = RA[k, T]; out[..., 3] = s * 255; out[~s] = 0
    p_ = np.pad(s, 1); bor = (p_[:-2, 1:-1] | p_[2:, 1:-1] | p_[1:-1, :-2] | p_[1:-1, 2:]) & ~s; out[bor] = (24, 17, 36, 255); return Image.fromarray(out)
FILAS = [('topo', 'lado', ['quieto', 'cava', 'monton', 'tiembla', 'salta', 'atascado', 'muere', 'duerme'])] + [('carnero', d, ['pasta', 'anda', 'arbusto', 'avisa', 'corre', 'aturdido', 'muere', 'duerme']) for d in ('lado', 'frente', 'espalda')]
N = dict(tiembla=4, salta=5, duerme=4, corre=4); filas = [(q, d, a) for q, d, l in FILAS for a in l]; js = {'w': W, 'h': H, 'pie': [28, 35], 'a': {}}
hoja = Image.new('RGBA', (W * 6, H * len(filas)))
for j, (q, d, a) in enumerate(filas):
    n = N.get(a, 6); js['a'][f'{q}_{d}_{a}'] = [j, n]
    for f in range(n):
        p = f'{D}/{q}_{d}/{a}{f}'
        if os.path.exists(p + '_i.png'): hoja.paste(bajar(p), (f * W, j * H))
hoja.save(O, optimize=True); json.dump(js, open(J, 'w'), separators=(',', ':'))
if len(sys.argv) > 4:
    c = 2 if len(filas) > 12 else 1; m = (len(filas) + c - 1) // c; v = Image.new('RGBA', (W * 6 * c + 8, H * m), (104, 148, 74, 255))
    for i in range(c): t = hoja.crop((0, i * m * H, W * 6, min(len(filas), (i + 1) * m) * H)); v.paste(t, (i * (W * 6 + 8), 0), t)
    v.resize((v.width * 3, v.height * 3), 0).save(sys.argv[4])
