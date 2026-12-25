# Lo que se ve por la grieta al vencer a El Hambre: la Cripta dormida desde arriba, a la luz de la luna.
# Sale de dos salas del propio juego sin luces (dormida/sofas.png y dormida/ropa.png, 384x224), con el Rey y Femur al centro.
#   python3 -B dormida.py ../../public/jornada/calabozo/jefes
import sys, os, numpy as np
from PIL import Image, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); J = sys.argv[1]; W, H = 240, 124
sofas, ropa = (np.asarray(Image.open(f'{AQUI}/dormida/{n}.png').convert('RGB')).astype(float) for n in ('sofas', 'ropa'))
sala = sofas[58:58 + H, 72:72 + W].copy(); suelta = np.zeros((H, W), bool)  # suelta: lo que no es piso recibe la luz mas pareja
def piso(im): return (im.max(-1) < 92) & (im.max(-1) - im.min(-1) < 34)
suelta |= ~piso(sala)
def pon(rgb, m, dx, dy):
    for y, x in zip(*np.nonzero(m)):
        Y, X = dy + y, dx + x
        if 0 <= Y < H and 0 <= X < W: sala[Y, X] = rgb[y, x]; suelta[Y, X] = True
def sombra(cx, cy, rx, ry):
    yy, xx = np.mgrid[0:H, 0:W]; m = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1; sala[m] *= .5
# la ropa tendida, atras
r = ropa[122:167, 84:152]; m = ~piso(r); m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3))) > 0; m[:, :1] = 0
sombra(120, 42, 34, 6); pon(r, m, 87, 1)
# el Rey, sentado y roncando: se le apagan los ojos
rey = np.asarray(Image.open(f'{J}/rey2.png').convert('RGBA')).astype(float)[4 * 116:5 * 116, 3 * 128:4 * 128].copy(); a = rey[..., 3] > 127
az = a & (rey[..., 2] > rey[..., 0] + 34) & (rey[..., 2] > 150) & (rey[..., 1] > rey[..., 0] + 8); rey[az, :3] = (24, 18, 44)
sombra(116, 86, 27, 8); pon(rey[..., :3], a, 116 - 64, 84 - 92)
fem = np.asarray(Image.open(f'{J}/femur.png').convert('RGBA')).astype(float)[2 * 116:3 * 116, 128:256]; a = fem[..., 3] > 127
sombra(164, 101, 34, 7); pon(fem[..., :3], a, 160 - 64, 101 - 92)
yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot((xx - 122) / 118, (yy - 64) / 58)
NIV = np.array([[.24, .27, .56], [.40, .50, .88], [.66, .86, 1.28], [1.0, 1.24, 1.62]]); SUMA = np.array([[2, 2, 16], [4, 8, 26], [6, 14, 34], [10, 22, 42]])
n = np.where(d > .98, 0, np.where(d > .74, 1, np.where(d > .42, 2, 3))); n = np.where(suelta & (n < 3) & (d < .98), n + 1, n)
c = np.clip(sala * np.where(suelta[..., None], .92, 1.35) * NIV[n] + SUMA[n], 0, 255)
Image.fromarray(c.astype('uint8')).quantize(64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f'{J}/cripta-dormida.png', optimize=True)
