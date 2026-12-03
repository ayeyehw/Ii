import sys
from PIL import Image, ImageOps
C='z_ppp/Characters 24x24/'
bg=Image.open('fondo.png').convert('RGBA')
sh=Image.open(C+'Shadow.png').convert('RGBA');a=sh.split()[3].point(lambda v:v*45//100);sh.putalpha(a)
def frames(name,row,n): im=Image.open(C+name+' v1.png').convert('RGBA'); return [im.crop((i*24,row*24,i*24+24,row*24+24)) for i in range(n)]
quietos=[('Character 7',110,80,False),('Spring 2',150,92,True),('Character 17',186,78,True),('Special 4',130,112,False),('Winter 2',196,112,True),('Gato 2',100,112,False)]
corre=[('Main Character',0,140,1),('Summer 3',320,40,-1)]
out=[]
N=32
for t in range(N):
  f=bg.copy();objs=[]
  for n,x,y,fl in quietos:
    im=frames(n,0,8)[t%8]; objs.append((y,ImageOps.mirror(im) if fl else im,x,y))
  for n,x0,y,d in corre:
    x=(x0+d*t*3)%340-20 if d>0 else x0+d*t*3
    if d<0: x=(x+20)%340-20
    im=frames(n,1,4)[(t//2)%4]; objs.append((y,ImageOps.mirror(im) if d<0 else im,x,y))
  for y,im,x,yy in sorted(objs,key=lambda o:o[0]):
    f.alpha_composite(sh,(int(x)+3,yy+20)); f.alpha_composite(im,(int(x),yy))
  out.append(f.convert('RGB').resize((f.width*3,f.height*3),Image.NEAREST))
out[0].save(sys.argv[1],save_all=True,append_images=out[1:],duration=110,loop=0)
out[12].save(sys.argv[2])
