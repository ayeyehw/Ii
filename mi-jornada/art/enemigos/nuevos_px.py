# Baja a pixel los cuadros de nuevos.py y arma la hoja de cada enemigo: una fila por animación, cuadros de 56×44 con el pie en (28, 35).
# Uso: python3 nuevos_px.py <carpeta> <nombre> <salida.png> [para_mirar.png]. Imprime las filas que van en lib/bichos/<nombre>.mjs.
import sys, os, re
from PIL import Image
ME = os.path.dirname(os.path.abspath(__file__)); D, Q, O = sys.argv[1:4]; VER = sys.argv[4] if len(sys.argv) > 4 else None
s = open(ME + '/pixelar.py').read().split("if __name__")[0]; mas = eval(re.search(r"MATS_N = (\[.*?\])", open(ME + '/nuevos.py').read()).group(1))
s = s.replace("\nR = {'vino'", "\nMATS += " + repr(mas) + "\nR = {**{'barro': '4a2328 6e3230 9a5038 c47a4c eab070', 'cera': 'a8805e d4b083 f1dfb4 fff5d8 ffffff', 'velo': '161022 2a2042 483868 6f5c98 a294cc', 'loza': '76839f a9b7cf d6deeb f6f9fd ffffff', 'fierro': '2a2c40 454a63 666d88 8f97ae c0c8d6'}, 'vino'", 1)
sys.argv = ['pixelar.py', D]; exec(s.replace('os.path.dirname(os.path.abspath(__file__))', repr(ME)))
fs = sorted(f[:-6] for f in os.listdir(f'{D}/{Q}') if f.endswith('_i.png')); src = open(ME + '/nuevos.py').read(); cuerpo = src[src.index('def ANIM_' + Q):]; orden = []
for n in re.findall(r"yield (?:n \+ )?'(\w+)'", cuerpo[:cuerpo.find('\n# ------') if '\n# ------' in cuerpo else None]): orden += [p + n for p in (('a', 'b') if Q == 'hermanas' else ('',)) if p + n not in orden]
orden.sort(key=lambda n: n[0]) if Q == 'hermanas' else 0
filas = [(n, len([f for f in fs if re.fullmatch(n + r'\d', f)])) for n in orden]; h = Image.new('RGBA', (W * 6, H * len(filas)))
for j, (n, k) in enumerate(filas):
    for f in range(k): h.paste(bajar(f'{D}/{Q}/{n}{f}'), (f * W, j * H))
h.save(O, optimize=True); print(Q, ', '.join(f'{n}: [{j}, {k}]' for j, (n, k) in enumerate(filas)))
if VER: v = Image.new('RGBA', h.size, (52, 50, 66, 255)); v.paste(h, (0, 0), h); v.resize((v.width * 3, v.height * 3), 0).save(VER)
