import sys, os, json, numpy as np
from PIL import Image
ME = os.path.dirname(os.path.abspath(__file__)); AQUI = os.environ.get('CRIATURAS') or ME + '/../criaturas'; D = sys.argv[1]
src = open(AQUI + '/pixelar.py').read(); m = open(ME + '/enemigos.py').read(); a = m.index('MATS_ = ['); MATS = eval(m[a + 8:m.index('\n', a)])
R = {'vino': '3a1230 6b1c3f a02c4a cf4f58 ef8a72', 'roquete': '6f6a92 a7a3c4 d9d5e6 f7f3f4 ffffff', 'negro': '140e20 140e20 1f1730 30254a 473a64', 'brillo': 'ff9d2e ffc53d ffe066 fff3a6 ffffff', 'bronce': '5a2f1c 95541f d18a2c f4c04e fff0a2',
 'verdin': '1c5650 2b8573 4bb795 8ce0b6 cffade', 'piel': '3c5058 5f8070 8cad84 b9d29c e4efc2', 'plomo': '1c1a2c 2b2a40 42435c 63667e 8f94a6', 'vRojo': '701a3c b0254a e5484f ff8263 ffc79c', 'vAzul': '1f2f7a 2c55b8 3f8ae6 6fc2ff c4f0ff',
 'vAmbar': '8f4a1a cc7a1e f7b02e ffd75c fff3b0', 'vVerde': '145048 1f8562 3cc07c 86e79a d8ffc4', 'vClaro': '6d8fd0 9cc6f0 cdeeff f2fdff ffffff', 'acero': '39425c 5d6b88 8d9db5 c0ccd8 f1f6f6', 'madera': '3b2226 623a2c 8e5a37 b98350 dcb078',
 'abrigo': '2b3050 47527c 6a7ba4 95a9c4 c6d6dc', 'sombrero': '3a2436 62404a 8f6456 bb8e64 e2bf86', 'tierra': '3a2a30 5e4344 866354 ab8468 cfab86', 'hueso': '7d7480 aea394 d9cfb4 f3ecd2 ffffff', 'bufanda': '5a1732 942640 cc4048 ee7257 ffae84', 'manga': '26264a 3a3f6c 555f92 7886b2 a6b3cc', 'fantasma': '5a6fc0 86a5e6 b4d5fb e2f6ff ffffff'}
Z, W, H = 4, 56, 44; RA = np.zeros((len(MATS), 5, 3), np.uint8)
for k, v in R.items(): RA[MATS.index(k)] = [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()]
b = src[src.index('CHICO ='):src.index('FILAS =')].replace("('florB', 'florA', 'florR', 'garra', 'rosa')", "('brillo',)").replace("('cara', 'cuerno', 'negro')", "()").replace("[MATS.index('hoja'), MATS.index('hoja2')]", '[]'); exec(b)
ANIM = {'monaguillo': dict(quieto=6, anda=6, toca=6, susto=5, muere=6), 'vitral': dict(quieto=6, anda=6, refleja=5, golpe=6, muere=6), 'sepulturero': dict(quieto=6, anda=6, cava=6, monton=6, avisa=4, sale=6, muere=6), 'mano': dict(oculta=6, sale=5, espera=6, agarra=6, muere=6)}
if __name__ == '__main__':
    os.makedirs(D + '/px', exist_ok=True); filas = [(q, a, n) for q, l in ANIM.items() for a, n in l.items()]; hojas = []
    for q, l in ANIM.items():
        h = Image.new('RGBA', (W * 6, H * len(l)), (52, 50, 66, 255))
        for j, (a, n) in enumerate(l.items()):
            for f in range(n):
                p = f'{D}/{q}/{a}{f}'
                if os.path.exists(p + '_i.png'): im = bajar(p); im.save(f'{D}/px/{q}_{a}{f}.png'); h.paste(im, (f * W, j * H), im)
        hojas.append(h.resize((h.width * 3, h.height * 3), 0))
    o = Image.new('RGBA', (W * 36 + 10, max(hojas[0].height + hojas[2].height, hojas[1].height + hojas[3].height) + 10), (20, 18, 28, 255))
    o.paste(hojas[0], (0, 0)); o.paste(hojas[1], (W * 18 + 10, 0)); o.paste(hojas[2], (0, hojas[0].height + 10)); o.paste(hojas[3], (W * 18 + 10, hojas[1].height + 10)); o.save(D + '/hoja.png')
