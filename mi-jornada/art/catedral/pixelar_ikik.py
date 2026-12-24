# Baja los cuadros de ikik.py a pixel: ikik.png (cuadros de 72×64, pies en 36,50; seis filas por fase) e ikik-caras.png (12 de 150×160).
# espejo.png (3 de 64×88, pies en 32,76): el vidrio, el marco y el marco roto. esquirla.png (8 de 14×14), gato2.png y aro2.png: lo que tira.
# Uso: python3 pixelar_ikik.py <carpeta con 1/, 2/, retrato/ y espejo/> <salida>. Es pixelar_kiki.py con los colores al revés: frío donde ella es cálida.
import math, os
ME = os.path.dirname(os.path.abspath(__file__)); s = open(ME + '/pixelar_kiki.py').read().replace('os.path.dirname(os.path.abspath(__file__))', repr(ME), 1)
FRIO = {'pelo': '123048 1f6680 38a9b8 86e6dc e2fff4', 'clara': '6a6aa2 a4a6d8 d2d6f6 eceffe ffffff', 'rosa': '6a4aa0 9a78d0 c4a8f0 dccbff f4ecff', 'vRojo': '1a2464 2c46a8 4a7ae0 86b8ff d2ecff', 'vAzul': '4a1a66 7a2f9c b254cc e08cf0 ffd2ff', 'vAmbar': '5a6a94 8ea2c8 bccfe8 e2effc ffffff',
        'brillo': '6fb6dc a2dcf4 ccf2ff ecfcff ffffff', 'bronce': '2c3658 4c5c88 7f94bc b6c8e2 eaf4ff', 'roquete': '5c6aa0 94a6d2 c6d6f0 e8f2fe ffffff', 'espejo': '3e5c8c 6f9cc8 a8d8f0 defaff ffffff', 'pelo2': '4a5c9c 8098d4 b8ccf4 e4f0ff ffffff', 'noche': '0c0a20 181636 2a2860 44489a 7a88dc',
        'iris': '7a1450 c4286c f0508c ff90b0 ffd6e0', 'alma': '321a6e 5a34b4 8c62ea bc9cff ecdeff', 'ojoV': '143c74 2a7ac4 5cc8f4 b0f4ff ffffff', 'morado': '2a1e58 463a90 6f66cc a4a2f0 dedcff'}
s = s.replace("'ojoV', 'sombra']\")", "'ojoV', 'sombra', 'espejo']\")").replace("exec(s)\n", "s = s.replace(\"R = {'pelo'\", \"R = {'espejo': '3e5c8c 6f9cc8 a8d8f0 defaff ffffff', 'pelo'\").replace('Z, W, H = 4, 56, 44', 'R0 = dict(R); R.update(FRIO); Z, W, H = 4, 56, 44'); exec(s)\n", 1).replace('/kiki.png', '/ikik.png').replace('/kiki-caras.png', '/ikik-caras.png')
exec(s)
# el espejo: el vidrio se pinta aquí, en franjas inclinadas, para que quien esté adentro se lea encima
if os.path.isdir(D + '/espejo'):
    W, H = 64, 88; 
    for k in ('bronce', 'vAmbar', 'vRojo', 'brillo'): RA[MATS.index(k)] = [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in R0[k].split()]  # el marco es de Kiki: dorado
    o = Image.new('RGBA', (W * 3, H)); v = np.array(bajar(D + '/espejo/vidrio')); m = v[..., 3] > 0; y, x = np.mgrid[0:H, 0:W]; k = (x + y * .55) % 46
    n = np.clip(((y - 20) / 46 * 3).astype(int), 0, 3); BAY = np.array([[0, 2], [3, 1]])[y % 2, x % 2] / 4; n = np.clip(np.floor((y - 16) / 50 * 3.2 + (BAY - .5) * .5), 0, 3).astype(int); C = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in '121a40 1a2a5c 26407e 3a62a4'.split()], np.uint8)
    v[..., :3] = C[n]; bri = (k > 8) & (k < 13) | (k > 15) & (k < 17); v[bri, :3] = C[np.minimum(3, n + 1)][bri]; v[~m] = 0; o.paste(Image.fromarray(v), (0, 0)); o.paste(bajar(D + '/espejo/marco'), (W, 0)); o.paste(bajar(D + '/espejo/roto'), (W * 2, 0)); o.save(O + '/espejo.png', optimize=True)
from PIL import ImageDraw
def giro(pts, a, c, k): return [((x * math.cos(a) - y * math.sin(a)) * k + c, (x * math.sin(a) + y * math.cos(a)) * k + c) for x, y in pts]
o = Image.new('RGBA', (14 * 8, 14)); COL = ['3e5c8c', '6f9cc8', 'a8d8f0', 'defaff', 'ffffff', 'a8d8f0', '6f9cc8', '8c62ea']
for f in range(8):  # una astilla dando vueltas: cambia de luz según para dónde mira
    a = f / 8 * math.tau; g = Image.new('L', (112, 112)); d = ImageDraw.Draw(g); P_ = [(-1.6, 4.6), (-2.6, -.6), (.4, -5), (2.4, .6)]; d.polygon(giro(P_, a, 56, 8), fill=2); d.polygon(giro([P_[0], P_[1], P_[2]], a, 56, 8), fill=1)
    b_ = np.array(g).reshape(14, 8, 14, 8).transpose(0, 2, 1, 3).reshape(14, 14, 64); q = np.zeros((14, 14, 4), np.uint8); c1, c2 = COL[f], COL[(f + 2) % 8]
    for y in range(14):
        for x in range(14):
            n1, n2 = (b_[y, x] == 1).sum(), (b_[y, x] == 2).sum()
            if n1 + n2 > 26: c = c1 if n1 >= n2 else c2; q[y, x] = [int(c[i:i + 2], 16) for i in (0, 2, 4)] + [255]
    s_ = q[..., 3] > 0; e = np.zeros_like(s_); e[1:] |= s_[:-1]; e[:-1] |= s_[1:]; e[:, 1:] |= s_[:, :-1]; e[:, :-1] |= s_[:, 1:]; q[e & ~s_] = (24, 17, 36, 255); o.paste(Image.fromarray(q), (f * 14, 0))
o.save(O + '/esquirla.png', optimize=True)
CAMBIO = {'7a3a1a': '1a2464', '4c2c2a': '182048', 'b86a20': '2c62b4', 'bd8238': '4a90d0', 'f0a830': '5cb4ee', 'ffd45c': 'a8e6fa', 'fbe7a0': 'dff6ff', 'fff2b0': 'eafcff', 'e8f0fa': 'ffffff'}
for n, de in (('gato2', 'bala-gato'), ('aro2', 'aro')):  # los de Kiki, vistos en el vidrio
    v = np.array(Image.open(ME + f'/../../public/jornada/calabozo/catedral/{de}.png').convert('RGBA')); h = v.copy()
    for a, b_ in CAMBIO.items(): m = (v[..., 0] == int(a[:2], 16)) & (v[..., 1] == int(a[2:4], 16)) & (v[..., 2] == int(a[4:], 16)); h[m, :3] = [int(b_[i:i + 2], 16) for i in (0, 2, 4)]
    Image.fromarray(h[:, ::-1]).save(O + f'/{n}.png', optimize=True)
