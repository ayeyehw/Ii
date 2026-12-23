# Arma la hoja del juego con los cuadros de <carpeta>/px: una fila por animación, en el orden de ANIM (las mismas filas que FILAS en lib/calabozo-enemigos.mjs).
# Uso: python3 hoja.py <carpeta>/px <salida.png>
# Los cuadros que no estén en px/ se copian de la hoja que ya había en <salida.png>, así se puede sumar un enemigo solo.
import os, sys
from PIL import Image
P, O = sys.argv[1:3]; src = open(os.path.dirname(os.path.abspath(__file__)) + '/pixelar.py').read(); a = src.index('ANIM = '); exec(src[a:src.index("if __name__")])
rows = [(q, a, n) for q, l in ANIM.items() for a, n in l.items()]; im = Image.new('RGBA', (336, 44 * len(rows))); vieja = Image.open(O).convert('RGBA') if os.path.exists(O) else None
for j, (q, a, n) in enumerate(rows):
    for f in range(n): c = f'{P}/{q}_{a}{f}.png'; im.paste(Image.open(c).convert('RGBA') if os.path.exists(c) else vieja.crop((f * 56, j * 44, f * 56 + 56, j * 44 + 44)), (f * 56, j * 44))
im.save(O, optimize=True); print(im.size); q0 = ''
for j, (q, a, n) in enumerate(rows): print(('\n' + q + ': ' if q != q0 else ' ') + f'{a}: [{j}, {n}],', end=''); q0 = q
