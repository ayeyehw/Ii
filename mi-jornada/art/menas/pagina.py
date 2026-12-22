import base64, io, glob
from PIL import Image
J='/home/user/Ii/mi-jornada/public/jornada/plaza/'
M='hierro cobre plata obsidiana lunar calamina sanguina grieta'.split()
N=['e0','e1','e2']+[f'r0_{i:02d}' for i in range(9)]+[f'r1_{i:02d}' for i in range(9)]+[f'r2_{i:02d}' for i in range(12)]+['resto']+[f'b_{i:02d}' for i in range(9)]
A=Image.new('RGBA',(64*(len(N)+3),512))
for j,m in enumerate(M):
    for i,n in enumerate(N): A.paste(Image.open(f'px/{m}/{n}.png'),(i*64,j*64))
    for i in range(3):
        k=Image.open(f'px/{m}/e{i}_m.png'); w=Image.new('RGBA',(64,64),(255,255,255,0)); w.putalpha(k); A.paste(w,((len(N)+i)*64,j*64))
A.save('menas-atlas.png')
T=Image.open(J+'suelo-tierras.png').convert('RGB'); B=Image.new('RGB',(96*8,96))
for i,(x,y) in enumerate([(300,50),(480,300),(690,275),(470,170),(75,420),(620,330),(205,540),(650,45)]): B.paste(T.crop((x*4,y*4,x*4+96,y*4+96)),(i*96,0))
B.save('suelos.png')
O=Image.open(J+'objetos.png').convert('RGBA'); I=Image.new('RGBA',(14*8,11))
for i,(x,y,w,h) in enumerate([(49,30,14,10),(340,962,14,11),(385,962,14,11),(355,962,14,11),(370,962,14,11),(0,1046,14,11),(15,1046,14,11),(30,1046,14,11)]): I.paste(O.crop((x,y,x+w,y+h)),(i*14,0))
def u(im):
    b=io.BytesIO(); im.save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
h=open('plantilla.html').read()
for k,im in {'@ATLAS':A,'@SUELO':B,'@ICO':I,'@VIEJAS':Image.open(J+'vetas.png').convert('RGBA'),'@PICO':Image.open('h.png').crop((130,0,156,26))}.items(): h=h.replace(k,u(im))
open('menas.html','w').write(h); print(len(h)//1024,'KB')
