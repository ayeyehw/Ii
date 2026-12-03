import random, sys
from PIL import Image, ImageDraw
Z='z_plains/'
T=Image.open(Z+'New Basic Tiles Free.png').convert('RGBA')
TR=Image.open(Z+'Trees and bushes.png').convert('RGBA')
tile=lambda tx,ty: T.crop((tx*16,ty*16,tx*16+16,ty*16+16))
W,H=320,192
sc=Image.new('RGBA',(W,H))
random.seed(4)
g=tile(7,11)
for y in range(0,H,16):
  for x in range(0,W,16): sc.alpha_composite(g,(x,y))
# plaza 9-slice desde el bloque (4..7, 6..9)
x0,y0,nx,ny=88,64,9,5
from PIL import ImageOps
fl=ImageOps.mirror
P9={'tl':tile(8,6),'t':tile(9,6),'l':tile(8,7),'c':tile(9,8),'b':tile(9,9),'bl':tile(8,9)}
P9['t']=ImageOps.flip(P9['b']);P9['tl']=ImageOps.flip(P9['bl'])
P9.update(tr=fl(P9['tl']),r=fl(P9['l']),br=fl(P9['bl']))
for j in range(ny):
  for i in range(nx):
    v='t' if j==0 else 'b' if j==ny-1 else ''
    hz='l' if i==0 else 'r' if i==nx-1 else ''
    k=(v+hz) or 'c'
    if k in('t','b','l','r','c'): pass
    sc.alpha_composite(P9[k],(x0+i*16,y0+j*16))
# flores y pasto suelto
deco=[T.crop((x,y,x+16,y+16)) for (x,y) in [(0,32),(16,32),(32,32),(48,32),(0,64),(16,64),(32,64),(48,64)]]
for _ in range(26):
  x,y=random.randrange(0,W-16),random.randrange(0,H-16)
  if x0-16<x<x0+nx*16 and y0-16<y<y0+ny*16: continue
  sc.alpha_composite(random.choice(deco),(x,y))
objs=[]
trees=[(57,0,87,43),(99,0,141,43),(201,0,231,43),(243,0,285,43),(13,53,35,107),(61,65,83,107)]
for (x,y,box) in [(6,4,0),(40,-6,3),(250,-4,1),(286,10,2),(10,120,4),(280,118,5),(40,140,1),(236,146,0)]:
  b=trees[box];im=TR.crop(b);objs.append((y+im.height,im,(x,y)))
pjs=[Image.open(f'pj{i}.png').convert('RGBA') for i in range(3)]
for i,(x,y) in enumerate([(118,84),(160,96),(196,80)]):
  im=pjs[i];objs.append((y+im.height,im,(x,y),'pj'))
for o in sorted(objs,key=lambda o:o[0]):
  im,(x,y)=o[1],o[2]
  if len(o)==4:
    sh=Image.new('RGBA',sc.size);ImageDraw.Draw(sh).ellipse((x+2,y+im.height-3,x+im.width-2,y+im.height+1),fill=(30,60,30,90));sc.alpha_composite(sh)
  sc.alpha_composite(im,(x,y))
sc.resize((W*3,H*3),Image.NEAREST).save(sys.argv[1])
