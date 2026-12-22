import sys
from PIL import Image
P,O=sys.argv[1:3]
A=[('monaguillo',dict(quieto=6,anda=6,toca=6,susto=5,muere=6)),('vitral',dict(quieto=6,anda=6,refleja=5,golpe=6,muere=6)),('sepulturero',dict(quieto=6,anda=6,cava=6,monton=6,avisa=4,sale=6,muere=6)),('mano',dict(oculta=6,sale=5,espera=6,agarra=6,muere=6))]
rows=[(q,a,n) for q,l in A for a,n in l.items()];im=Image.new('RGBA',(336,44*len(rows)))
for j,(q,a,n) in enumerate(rows):
  for f in range(n): im.paste(Image.open(f'{P}/{q}_{a}{f}.png').convert('RGBA'),(f*56,j*44))
im.save(O,optimize=True);print(im.size,len(im.getcolors(9999)))
