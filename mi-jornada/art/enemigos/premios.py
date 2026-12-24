# Premios del Cabo Torreón. Uso: python3 premios.py <carpeta con cab/ alm/ can/> <public/jornada>
# cab y alm salen de `enemigos.py caballito|almena`; can, de `../pistolas/armas3d.py canon`. Escribe plaza/monturas.png (8 cuadros de 40×40: 2 quieto y 6 andando,
# pies abajo al centro), la fila 5 de plaza/pistolas.png, el ícono del cañón en plaza/objetos.png y el de la almena en casa/iconos.png.
import os, sys, json
from PIL import Image
ME = os.path.dirname(os.path.abspath(__file__)); D, JOR = sys.argv[1:3]
sys.argv = ['pixelar.py', D]; exec(open(ME + '/pixelar.py').read().split("if __name__")[0].replace('os.path.dirname(os.path.abspath(__file__))', repr(ME))); baja = bajar
cs = [baja(f'{D}/cab/quieto{f}') for f in range(2)] + [baja(f'{D}/cab/anda{f}') for f in range(6)]
bs = [c.getbbox() for c in cs]; x0, x1 = min(b[0] for b in bs), max(b[2] for b in bs); y1 = bs[0][3]; print('caballito', x1 - x0, bs)
h = Image.new('RGBA', (320, 40)); cx = (x0 + x1) // 2
for i, c in enumerate(cs): h.paste(c.crop((cx - 20, y1 - 40, cx + 20, y1)), (i * 40, 0))
v = Image.open(JOR + '/plaza/monturas.png').convert('RGBA'); t = Image.new('RGBA', (320, max(40, v.height))); t.paste(v, (0, 0)); t.paste(h, (0, 0)); t.save(JOR + '/plaza/monturas.png', optimize=True)  # las demás filas (Fémur: ../jefes/rey-bata.py) se quedan
al = baja(f'{D}/alm/icono0'); al = al.crop(al.getbbox()); print('almena', al.size)
def meter(png, js, nombre, im, ancho):  # agrega (o cambia en su lugar) un ícono del atlas
    a = Image.open(png).convert('RGBA'); m = json.load(open(js))
    if nombre in m and m[nombre][2:] == list(im.size): x, y = m[nombre][:2]
    else:
        m.pop(nombre, None); y0 = max(v[1] for v in m.values()); fila = [v for v in m.values() if v[1] == y0]; x, y = max(v[0] + v[2] for v in fila) + 1, y0
        if x + im.width > ancho or y + im.height > a.height: x, y = (0, max(v[1] + v[3] for v in m.values()) + 1) if x + im.width > ancho else (x, y)
        if y + im.height > a.height: b = Image.new('RGBA', (a.width, y + im.height)); b.paste(a, (0, 0)); a = b
    a.paste(im, (x, y)); m[nombre] = [x, y, *im.size]; a.save(png, optimize=True); json.dump(m, open(js, 'w'), separators=(',', ':')); print(nombre, m[nombre], a.size)
meter(JOR + '/casa/iconos.png', JOR + '/casa/iconos.json', 'almena_torreon', al, 256)
D2 = D + '/can'; t = open(ME + '/../pistolas/pixelar.py').read(); sys.argv = ['x', D2, D + '/canpx']; exec(t[:t.index("A = ['r1'")])
p = Image.open(JOR + '/plaza/pistolas.png').convert('RGBA').crop((0, 0, 336, 160)); q = Image.new('RGBA', (336, 192)); q.paste(p, (0, 0))
for i, f in enumerate(('q0', 'q1', 'd0', 'd1', 'd2', 'd3')): q.paste(bajar(f'canon_mano_{f}', (0, 1, 2, 2, 1, 0)[i]), (i * 56, 160))
q.save(JOR + '/plaza/pistolas.png', optimize=True); meter(JOR + '/plaza/objetos.png', JOR + '/plaza/objetos.json', 'canon_torreon', bajar('canon_ico_q0', 1), 512)
