# Hoja de las salas de la Fortaleza. Uso: python3 cuartel.py <carpeta con los cuadros de `enemigos.py cuartel`> <salida.png>
# diana, armero, balas y pendón vienen de Blender; el rastrillo y las tablas del puente son mosaicos. Lugares en CUARTEL (lib/plaza-salas-fortaleza.mjs).
import os, sys
D, O = sys.argv[1:3]; sys.argv = ['pixelar.py', D]; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/pixelar.py').read().split("if __name__")[0])
C = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for k, v in dict(k='181124', d='39425c', m='5d6b88', l='8d9db5', w='dfe7f0', a='3b2226', b='623a2c', c='8e5a37', e='b98350', f='dcb078', y='f4c04e').items()}
o = Image.new('RGBA', (160, 48)); x = 0; luz = {}
for n in ('diana', 'armero', 'balas', 'pendon', 'balin'):
    im = bajar(f'{D}/{n}0'); b = im.getbbox(); im = im.crop(b); o.paste(im, (x, 48 - im.height)); luz[n] = [x, 48 - im.height, im.width, im.height]; x += im.width + 1
r = Image.new('RGBA', (16, 40))  # rastrillo: barrotes con punta y dos travesaños remachados
for bx in (1, 9):
    for y in range(0, 40):
        if y < 37: [r.putpixel((bx + i, y), C[c]) for i, c in enumerate('klmk') if bx + i < 16]
        else: r.putpixel((bx + 1, y), C['l' if y < 39 else 'k'])
for ty in (6, 24):
    for q in range(16): [r.putpixel((q, ty + i), C[c]) for i, c in enumerate('klmdk')]
    for q in (2, 10): r.putpixel((q, ty + 2), C['y'])
o.paste(r, (x, 8)); luz['rastrillo'] = [x, 8, 16, 40]; x += 17
t = Image.new('RGBA', (32, 32))  # tablas del puente: ocho tablones a lo alto con largueros de fierro
for q in range(32):
    for y in range(32):
        i = q % 8; v = (q // 8) % 3; t.putpixel((q, y), C['a' if i == 7 else 'f' if i == 0 else ('c', 'e', 'c')[v]])
for q0, y0, n in ((3, 9, 7), (11, 17, 6), (12, 6, 4), (20, 20, 7), (27, 8, 8), (4, 22, 4)): [t.putpixel((q0, y0 + i), C['b']) for i in range(n)]
for y0 in (2, 26):
    for q in range(32): [t.putpixel((q, y0 + i), C[c]) for i, c in enumerate('lmdk')]
    for q in (3, 11, 19, 27): t.putpixel((q, y0 + 1), C['w'])
o.paste(t, (x, 16)); luz['tabla'] = [x, 16, 32, 32]
o.save(O, optimize=True); print(luz)
