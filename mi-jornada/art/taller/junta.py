import json,sys
from PIL import Image
sys.path.insert(0,'.')
N=open('todo.sh').read().split('F="')[1].split('"')[0].replace(' ',',').split(',')
D=dict(cols=6,cuadros=N,anclas={}); im=[]
for n in N:
    j=json.load(open(f'r/anclas_{n}.json')); D['anclas'][n]=j[n]
    for k in('yunque','horno','barril'): D[k]=j[k]
    im.append(Image.open(f'p/{n}.png'))
o=Image.new('RGB',(1536,160*((len(N)+5)//6)))
for i,m in enumerate(im): o.paste(m,(i%6*256,i//6*160))
o=o.quantize(256,dither=0) if len(o.getcolors(9999) or [0]*999)>256 else o.convert('P',palette=1,colors=256)
P='/home/user/Ii/mi-jornada/public/jornada/plaza/'; o.save(P+'taller.png',optimize=True); json.dump(D,open(P+'taller.json','w'),separators=(',',':')); o.convert('RGB').save('hoja.png'); print(o.size)
