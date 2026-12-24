import sys,glob,os,numpy as np
sys.argv=['x']; 
from construir import fuerza,leer
J='/home/claude/ayeyehw/ii/mi-jornada/public/jornada/'
from scipy.signal import butter,sosfiltfilt
def tel(y): return sosfiltfilt(butter(4,450,'hp',fs=48000,output='sos'),y)
print('HOY (archivo, nivel tal como suena):')
for n,v in [('corte1',.7),('corte2',.7),('corte3',.7),('corte_fuerte',.7),('carne1',.8),('carne2',.8),('jgolpe',.8),('g-hechizo',1),('g-explosion',.4),('g-desvio',1),('zmuere1',1),('zataque1',1),('dolor1',1),('jrugido',1)]:
    y=leer(J+f'calabozo/x-{n}.mp3')*v; print(f'{n:14}{fuerza(y):7.1f} tel {fuerza(tel(y)):6.1f}')
import json; sp=json.load(open(J+'plaza/sfx.json'))['sprite']; b=leer(J+'plaza/sfx.mp3')
for n in ['corte','corte_fuerte','golpe','espadazo','disparo','hechizo','flecha','cuerda','explosion_chica']:
    a,l=sp[n]; y=b[int((a/1000+.026)*48000):int((a+l)/1000*48000)]; print(f'banco {n:14}{fuerza(y):7.1f}')
for n in ['m-batalla','m-jefe']:
    y=leer(J+f'temporal/gt/{n}.mp3')[:48000*60]*.38; print(n,round(fuerza(y,400),1), 'media',round(10*np.log10((y**2).mean()),1))
print('NUEVOS'); L={}
for f in sorted(glob.glob('sal/*.wav')):
    y=leer(f); L.setdefault(os.path.basename(f)[:-5],[]).append((fuerza(y),fuerza(tel(y)),20*np.log10(abs(y).max())))
for k,v in L.items(): print(f'{k:12}',' '.join(f'{a:6.1f}/{b:6.1f}/{c:5.1f}' for a,b,c in v))
