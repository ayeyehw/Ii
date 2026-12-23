# Luz + índice -> pixel: rampas de seis tonos por material, línea entre piezas y contorno. Arma plaza/pistolas.png (cuadros de 56x32,
# una fila por arma, la mano en (22, 18)) y los íconos de 32x32. Uso: python3 pixelar.py <renders> <salida>
import sys, os, numpy as np
from PIL import Image
Z = 5; D, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
MATS = ['', 'lata', 'laton', 'madera', 'fierro', 'rojo', 'noche', 'cian', 'sang', 'magenta', 'brasa', 'cable', 'blanco', 'oro', 'cuero', 'cobre', 'hueco', 'turq']
R = {'lata': '3a3a55 5b6080 858db0 b0b9d2 dbe3ef ffffff', 'laton': '5c2f1e 93501f c98328 efb63c ffe07a fffbd6', 'madera': '34182a 552a2c 7f4430 ab663a d08f52 edbd7c', 'fierro': '1c1a33 2c2d4c 45496d 676e94 949cbe cdd5e8',
     'rojo': '4a0d2a 7a1532 b32438 e0424a ff7d72 ffc4b0', 'noche': '12122f 1d2050 2c3478 4152a6 6a86d4 b2d0f6', 'cian': '0f5a7a 1790a6 2fc8cc 7bf0e4 c6fff4 ffffff', 'sang': '7a0a2c b8143a ee2f4a ff6a6c ffb4ac ffffff',
     'magenta': '5a1470 9124a0 d13ccc ff70e6 ffb6f4 ffffff', 'brasa': 'c23a1c ee6420 ff9430 ffc24a ffe98a ffffff', 'cable': '8a2c1c c04a1e f07a26 ffa646 ffd080 fff0c0', 'blanco': '8a86a6 b4b0ca d8d6e6 f0f0f6 ffffff ffffff',
     'oro': '6e3a16 a8641c e09a2c ffcb4e fff09a ffffff', 'cuero': '2a1a30 45293e 684050 8c5c5e b07e70 d4a88c', 'cobre': '4e2028 7e3a2c b35c38 dc8848 f7b970 ffe6b4', 'hueco': '100c20 100c20 181430 1e1a3a 262148 2e2856', 'turq': '0c5468 128a88 28c0a4 74ecc0 c4ffe0 ffffff'}
RA = np.zeros((18, 6, 3), np.uint8)
for k, v in R.items(): RA[MATS.index(k)] = [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()]
U = [.20, .34, .52, .72, .90]; BR = [MATS.index(m) for m in ('cian', 'sang', 'magenta', 'brasa', 'turq')]
def bajar(n, sube=0):
    I = np.asarray(Image.open(f'{D}/{n}_i.png').convert('RGBA')).astype(int); L = np.asarray(Image.open(f'{D}/{n}_l.png').convert('RGB')).astype(np.float32).mean(-1) / 255
    H, W = I.shape[0] // Z, I.shape[1] // Z
    key = np.where(I[..., 3] > 127, np.rint(I[..., 0] / 255 * 32).astype(int) * 100 + np.rint(I[..., 1] / 255 * 64).astype(int), 0)
    K = key.reshape(H, Z, W, Z).transpose(0, 2, 1, 3).reshape(H, W, -1); lu = L.reshape(H, Z, W, Z).transpose(0, 2, 1, 3).reshape(H, W, -1)
    cu = (K[..., None] == K[..., None, :]).sum(-1).astype(float); cu += np.where(np.isin(K // 100, BR + [MATS.index('oro'), MATS.index('cable')]), 4, 0)  # lo fino y brillante gana los empates
    kk = np.take_along_axis(K, cu.argmax(-1)[..., None], -1)[..., 0]; kk[(K > 0).sum(-1) < Z * Z * .42] = 0
    m = K == kk[..., None]; ll = (lu * m).sum(-1) / np.maximum(m.sum(-1), 1); k = kk // 100
    T = np.searchsorted(U, ll)
    for dy, dx in ((-1, 0), (0, -1)):  # la pieza de abajo o de la derecha se oscurece junto a otra: se leen por separado
        q = np.roll(kk, (dy, dx), (0, 1)); T = np.where((q != kk) & (q > 0) & (kk > 0) & ~np.isin(k, BR), np.maximum(T - 1, 0), T)
    T = np.where(np.isin(k, BR), np.clip(T + sube, 1, 5), T)
    out = np.zeros((H, W, 4), np.uint8); out[..., :3] = RA[k, T]; out[..., 3] = np.where(k > 0, 255, 0)
    s = k > 0; p = np.pad(s, 1); bor = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~s; out[bor] = (22, 16, 38, 255); return Image.fromarray(out)
A = ['r1', 'laton', 'sanguina', 'grieta', 'trabuco', 'canon']; F = ['q0', 'q1', 'd0', 'd1', 'd2', 'd3']; hoja = Image.new('RGBA', (56 * 6, 32 * 5)); ver = Image.new('RGBA', (56 * 6 + 40, 32 * 5), (74, 92, 66, 255))
for j, a in enumerate(A):
    for i, f in enumerate(F): c = bajar(f'{a}_mano_{f}', (0, 1, 2, 2, 1, 0)[i]); hoja.paste(c, (i * 56, j * 32))
    ic = bajar(f'{a}_ico_q0', 1); ic.save(f'{O}/ico_{a}.png'); ver.paste(ic, (56 * 6 + 4, j * 32), ic)
hoja.save(f'{O}/pistolas.png', optimize=True); ver.paste(hoja, (0, 0), hoja); ver.resize((ver.width * 4, ver.height * 4), 0).save(f'{O}/ver.png')
