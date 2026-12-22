# Luz + índice -> pixel para el taller: rampas a mano por material, línea oscura entre piezas.
import sys, glob, os, numpy as np
from PIL import Image
Z, W, H = 3, 256, 160
h = lambda s: [int(s[i:i + 2], 16) for i in (0, 2, 4)]
R = {1: '1c1830 2a2442 3b3357 51466c 6e5f80 927c90', 2: '2a1526 4a2030 71303a 9c4a42 c46f50 e8a070', 3: '24152a 3e2232 5f3539 854e40 ad7049 d69c63', 4: '17162b 27294a 3e4468 5d678d 8791b2 bcc6d8',
     5: '12122a 181a36 21244a 2e335e 414876 646e9c', 6: '6a5a86 8d7da6 b0a2c4 cfc4dc e8dfec fbf4f4', 7: '6c628e 958bb0 bdb6d0 dcd8e6 f3f0f4 ffffff', 8: '2f1524 522230 7c3a38 a85a42 cd8252 eeb272',
     9: '1c1428 2c1d34 42293e 5b3944 78504c 9a6c58', 10: 'ff7a22 ff9a30 ffb844 ffd466 ffec9c fffbe0', 11: '143050 1f4c74 2f7098 4c9abc 86c8d8 d0f2f0', 12: '16122a 16122a 16122a 1f1a38 1f1a38 2c2650',
     13: '3a1d22 6b3a26 a0632c d4933a f3c45a ffeaa0', 14: '0e0a1a 160f24 21152c 301c32 45283a 5e3840', 15: '33375c 565e88 8089b0 acb5d0 d6dce8 ffffff', 16: '1f2b60 2b3f80 3c5a9e 5880bc 86b0d8 c0e0f0'}
RA = np.zeros((17, 6, 3), np.uint8)
for k, v in R.items(): RA[k] = [h(c) for c in v.split()]
U = [.07, .16, .29, .46, .68]
def bajar(D, n):
    I = np.asarray(Image.open(f'{D}/{n}_i.png').convert('RGBA')).astype(int); L = np.asarray(Image.open(f'{D}/{n}_l.png').convert('RGB')).astype(np.float32).mean(-1) / 255
    key = np.where(I[..., 3] > 127, np.rint(I[..., 0] / 255 * 32).astype(int) * 100000 + np.rint(I[..., 2] / 255 * 32).astype(int) * 100 + np.rint(I[..., 1] / 255 * 64).astype(int), 0)
    K = key.reshape(H, Z, W, Z).transpose(0, 2, 1, 3).reshape(H, W, -1); lu = L.reshape(H, Z, W, Z).transpose(0, 2, 1, 3).reshape(H, W, -1)
    s = np.sort(K, -1); med = s[..., Z * Z // 2]; cu = (K[..., None] == K[..., None, :]).sum(-1); kk = np.take_along_axis(K, cu.argmax(-1)[..., None], -1)[..., 0]
    m = K == kk[..., None]; ll = (lu * m).sum(-1) / m.sum(-1); k = kk // 100000; 
    for _ in range(3):  # la luz se alisa solo dentro de cada pieza: así no queda granito
        a = ll.copy(); c = np.ones_like(ll)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy or dx: q = np.roll(kk, (dy, dx), (0, 1)) == kk; a += np.roll(ll, (dy, dx), (0, 1)) * q; c += q
        ll = a / c
    T = np.searchsorted(U, ll); yy, xx = np.mgrid[0:H, 0:W]; T = np.where((k == 10) & (xx < 90), np.clip((yy - 64) // 9, 0, 5), np.where(k == 10, np.clip(T, 2, 4), T))
    act = np.isin(k, [5, 6, 7, 8]) | (kk % 100000 >= 3200)
    bor = np.zeros_like(k, bool)
    for dy, dx in ((1, 0), (0, 1)):
        q = np.roll(kk, (dy, dx), (0, 1)); dif = (q != kk); 
        T = np.where(dif & (k != 10), np.maximum(T - 1, 0), T)
    din = kk % 100000 >= 3200  # Bruni y lo que lleva: silueta con contorno
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        q = np.roll(din & (k != 10), (dy, dx), (0, 1)); bor |= q & ~din & (k != 10)
    out = RA[np.clip(k, 0, 16), T]; out[kk % 100000 == 3237] = (240, 160, 158); out[bor] = (20, 16, 38); return out
if __name__ == '__main__':
    D, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
    for p in sorted(glob.glob(f'{D}/*_i.png')): n = os.path.basename(p)[:-6]; Image.fromarray(bajar(D, n)).save(f'{O}/{n}.png')
