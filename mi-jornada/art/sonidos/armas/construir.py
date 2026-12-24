"""Arma los sonidos de las armas con grabaciones reales (nada generado): recorta, filtra, junta capas alineadas por su golpe y nivela."""
import os,sys,json,glob,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt,sosfilt,resample_poly
sys.path.insert(0,'/home/claude/taller')
from medir import leer,tomas,env,SR
F='/home/claude/fuentes/'; SAL=sys.argv[1] if len(sys.argv)>1 else '/home/claude/taller/sal'
os.makedirs(SAL,exist_ok=True)
G=lambda p:sorted(glob.glob(F+p,recursive=True))[0]
TX='medieval-sound-effects-weapon-textures/**/'; IM='medieval-sound-effects-weapon-impacts/**/'
def filt(x,t,f,o=2): return sosfiltfilt(butter(o,f,t,fs=SR,output='sos'),x,padlen=min(len(x)-1,3000))
def ANTES(q):
    n=(q or '').replace('b/','')
    if n[:2] in('g-','m-') or n in('duro-filo','duro-mazo','choque','crit','peso'): return 9
    if n=='revienta': return 9
    if n in('arco','tirador','pistola','escopeta','fusil','trabuco'): return 6
    return {'tensa':None,'baston':40,'pesada':95,'martillo':80,'hacha':80,'lanza':40,'ligera':45,'puno':35}.get(n,55)
cache={}
def crudo(f):
    if f not in cache: cache[f]=leer(G(f)); 
    return cache[f]
usados={}
def capa(f,t=None,db=0,hp=60,lp=None,rate=1.0,largo=None,cola=60,pre=None,des=0,antes=None,cae=None,quien=None):
    """una toma: archivo, segundo aproximado donde empieza, nivel, filtros, velocidad (cinta), largo maximo (ms) y cola (ms)"""
    x=crudo(f); usados.setdefault(f,set()).add(quien)
    x=filt(x,'hp',max(hp,30),2)
    if lp: x=filt(x,'lp',lp,2)
    if t is None: s=x
    else:
        s=x[max(0,int((t-.06)*SR)):int((t+(largo or 600)/1000*rate+.5)*SR)]
    if rate!=1:
        n=int(len(s)/rate); s=np.interp(np.arange(n)*rate,np.arange(len(s)),filt(s,'lp',min(22000,20000/rate),2) if rate>1 else s)
    e=env(s,1); lim=int(min(len(e),300)) if t is not None else len(e); k=int(e[:lim].argmax()) if pre is None else int(e.argmax())
    p=e[k]; on=k
    while on>0 and e[on-1]>p*10**(-26/20): on-=1
    on=max(0,on-2); A=ANTES(quien) if antes is None else antes
    corte=A is not None and k-on>A
    if corte: on=k-A
    s=s[on*SR//1000:]; pk=k-on              # ms desde el comienzo hasta el golpe
    if largo: s=s[:int(largo/1000*SR)+1]
    n=min(len(s),int(cola/1000*SR)); s=s.copy(); s[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
    m=int((max(1.5,pk*.8) if corte else 1.5)/1000*SR); s[:m]*=np.linspace(0,1,m)**(2 if corte and pk>20 else 1)
    if 'Swing' in f: # roces del microfono: baja solo las puntas que sobresalen del aire que las rodea
        q=np.sqrt(np.convolve(s**2,np.ones(1920)/1920,'same')); u=2.6*q+1e-9; s=np.where(abs(s)>u,np.sign(s)*u,s)
    if cae is None and 'firearm' in f: cae=80
    if cae is None and 'towel' in f: cae=60
    if cae: tt=np.arange(len(s))/SR*1000-pk-35; s=s*np.exp(-np.maximum(tt,0)/cae)   # apaga el eco del campo de tiro
    s/=abs(s).max()+1e-9
    return s*10**(db/20),pk,des
def junta(cs):
    P=max(pk-d for _,pk,d in cs); P=max(P,0); L=[]
    for s,pk,d in cs:
        L.append((int((P-pk+d)/1000*SR),s))
    n=max(a+len(s) for a,s in L); y=np.zeros(n)
    for a,s in L: y[a:a+len(s)]+=s
    return y,P
kw1=butter(2,1500,'hp',fs=SR,output='sos')
def fuerza(y,ms=60):
    """nivel percibido aproximado: ponderacion K y la ventana de 60 ms mas fuerte"""
    z=np.concatenate([y,np.zeros(SR//10)]); z=sosfilt(butter(2,60,'hp',fs=SR,output='sos'),z); z=z+.58*sosfilt(kw1,z)
    n=int(ms/1000*SR); c=np.cumsum(np.concatenate([[0],z**2])); return 10*np.log10((c[n:]-c[:-n]).max()/n+1e-12)
def limita(y,t):
    """limitador con adelanto de 1,5 ms y vuelta de 45 ms: baja solo la punta, no aplasta el cuerpo"""
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    g=np.minimum(1,t/(abs(y)+1e-9)); w=int(.0015*SR); g=minimum_filter1d(g,2*w+1); r=np.exp(-1/(.045*SR)); o=np.empty_like(g); v=1.0
    for i,q in enumerate(g):
        v=q if q<v else 1-(1-v)*r if 1-(1-v)*r<q else q
        o[i]=v
    return y*np.minimum(uniform_filter1d(o,w),g*1.0+0)
def cierra(y,nivel,techo=-1.0):
    nivel+=3; t=10**(techo/20); y=y*10**((nivel-fuerza(y))/20)
    for _ in range(4):
        y=limita(y,t); d=nivel-fuerza(y)
        if d<.2: break
        y=y*10**(min(d,3)/20)
    return np.clip(limita(y,t),-t,t)
SW='20-sword-sound-effects-attacks-and-clashes/**/sword.%d.ogg'; CL='20-sword-sound-effects-attacks-and-clashes/**/sword_clash.%d.ogg'
BA='swish-bamboo-stick-weapon-swhoshes/**/swosh-%02d.flac'; TO='40-wet-towel-clubpoundhitattack-sounds/**/wet_towel_on_body-%02d.flac'
TH='thwack-sounds/**/PCM/thwack-%02d.wav'; HU='deep-bone-crackbreak-sfx/**/Deep Break %d.wav'; FE='33-metal-clang-sounds-cast-iron-pans/**/*Marker #%d.wav'
HI='ice-breakingshattering/**/LedasLuzta%s.ogg'; AR='the-free-firearm-sound-library/**/%s.wav'; FO='flare-ignition/**/ignition.flac'
sw=lambda q:TX+q+' Swing.wav'
R={}
def r(nom,nivel,*vars): R[nom]=(nivel,vars)
c=lambda *a,**k:(a,k)
# --- salidas (el aire). nivel mas bajo que los golpes
r('ligera',-23,[c(sw('Dagger'),1.0,0,hp=260,largo=200),c(SW%4,None,-15,hp=2500,largo=230,lp=11000)],
  [c(sw('Dagger'),1.54,0,hp=260,largo=210),c(SW%2,None,-15,hp=2500,largo=230,lp=11000)],
  [c(sw('Dagger'),2.17,0,hp=260,largo=210),c(SW%6,None,-16,hp=2500,largo=200,lp=11000)])
r('espada',-22,[c(BA%12,None,0,hp=220,rate=1.45,largo=230),c(SW%8,None,-13,hp=2200,lp=10000,largo=300),c(sw('Katana'),6.97,-6,hp=500,largo=160)],
  [c(BA%17,None,0,hp=220,rate=1.4,largo=250),c(SW%5,None,-14,hp=2200,lp=10000,largo=200,cola=120),c(sw('Katana'),2.27,-6,hp=500,largo=160)],
  [c(BA%20,None,0,hp=220,rate=1.4,largo=240),c(SW%1,None,-14,hp=2200,lp=10000,largo=300),c(sw('Katana'),0.33,-6,hp=500,largo=160)])
r('pesada',-20.5,[c(BA%22,None,-4,hp=160,rate=1.05,largo=330,cola=120),c(sw('Axe'),5.95,0,hp=380,largo=320),c(SW%10,None,-16,hp=1800,lp=8000,largo=420,cola=200)],
  [c(BA%15,None,-4,hp=160,rate=1.05,largo=340,cola=120),c(sw('Axe'),4.19,0,hp=380,largo=320),c(SW%9,None,-16,hp=1800,lp=8000,largo=420,cola=200)],
  [c(BA%12,None,-3,hp=160,rate=.95,largo=340,cola=120),c(sw('Axe'),2.51,0,hp=380,largo=320),c(SW%7,None,-17,hp=1800,lp=8000,largo=420,cola=200)])
r('lanza',-22.5,[c(BA%8,None,0,hp=250,rate=1.75,largo=170),c(sw('Dagger'),2.55,-5,hp=500,largo=180)],
  [c(BA%11,None,0,hp=250,rate=1.8,largo=170),c(sw('Dagger'),1.54,-6,hp=500,largo=180)],[c(BA%18,None,0,hp=250,rate=1.7,largo=180),c(sw('Dagger'),1.0,-6,hp=500,largo=180)])
r('martillo',-20.5,[c(BA%8,None,-3,hp=120,rate=.8,largo=340,cola=140),c(sw('Axe'),4.19,0,hp=420,largo=300)],
  [c(BA%11,None,-3,hp=120,rate=.8,largo=340,cola=140),c(sw('Axe'),5.95,0,hp=420,largo=300)],[c(BA%18,None,-3,hp=120,rate=.8,largo=320,cola=140),c(sw('Axe'),2.51,0,hp=420,largo=300)])
r('hacha',-21,[c(sw('Axe'),4.19,-1,hp=220,largo=330),c(BA%26,None,-4,hp=160,rate=1.15,largo=320,cola=120)],
  [c(sw('Axe'),5.95,-1,hp=220,largo=330),c(BA%14,None,-4,hp=160,rate=1.15,largo=300,cola=120)],[c(sw('Axe'),2.51,-1,hp=220,largo=330),c(BA%3,None,-4,hp=160,rate=1.15,largo=320,cola=120)])
r('puno',-27,[c(BA%1,None,0,hp=180,rate=1.5,largo=140)],[c(BA%16,None,0,hp=180,rate=1.6,largo=150)],[c(BA%10,None,0,hp=180,rate=1.6,largo=150)])
# --- disparos
r('arco',-19.5,[c(TX+'English Longbow Shoot.wav',1.25,0,hp=90,largo=230),c(TX+'Scythian Recurve Arrow Pass.wav',None,-16,hp=700,largo=220,des=18)],
  [c(TX+'English Longbow Shoot.wav',.1,0,hp=90,largo=200),c(TX+'Crossbow Bolt Pass.wav',None,-17,hp=700,largo=220,des=18)],
  [c(TX+'English Longbow Shoot.wav',3.2,0,hp=90,largo=200),c(TX+'Scythian Recurve Arrow Pass.wav',None,-17,hp=700,largo=200,des=18,rate=1.08)])
r('tensa',-29,[c(TX+'Scythian Recurve Draw.wav',11.64,0,hp=160,largo=560,cola=120)],[c(TX+'Scythian Recurve Draw.wav',13.54,0,hp=160,largo=420,cola=120)])
r('tirador',-19.5,[c(TX+'Crossbow Shoot.wav',.33,0,hp=90,largo=170),c(TH%2,None,-7,hp=60,largo=80)],[c(TX+'Crossbow Shoot.wav',1.41,0,hp=90,largo=170),c(TH%2,None,-7,hp=60,largo=80,rate=1.06)],
  [c(TX+'Crossbow Shoot.wav',1.93,0,hp=90,largo=170),c(TH%2,None,-7,hp=60,largo=80,rate=.95)])
r('baston',-21.5,[c(FO,None,0,hp=200,rate=1.7,largo=330,cola=180),c(FE%17,None,-9,hp=600,rate=1.5,largo=420,cola=300),c(BA%14,None,-6,hp=200,rate=1.2,largo=260)],
  [c(FO,None,0,hp=200,rate=1.85,largo=320,cola=180),c(FE%17,None,-9,hp=600,rate=1.68,largo=420,cola=300),c(BA%17,None,-6,hp=200,rate=1.2,largo=260)],
  [c(FO,None,0,hp=200,rate=1.6,largo=340,cola=180),c(FE%17,None,-9,hp=600,rate=1.34,largo=420,cola=300),c(BA%20,None,-6,hp=200,rate=1.2,largo=260)])
r('pistola',-20.5,[c(AR%'R_30P',.45,0,hp=130,largo=130,cola=80),c(HI%'',None,-9,hp=2500,largo=110,cola=70)],[c(AR%'R_30P',3.86,0,hp=130,largo=130,cola=80),c(HI%'33',None,-10,hp=2500,largo=110,cola=70)],
  [c(AR%'R_35P',.47,0,hp=130,largo=130,cola=80),c(HI%'2',None,-10,hp=2500,largo=110,cola=70)])
r('escopeta',-17,[c(AR%'N_30P',1.69,0,hp=60,largo=260,cola=180),c(AR%'K_17P',.9,-7,hp=70,largo=260,cola=180),c(HI%'33',None,-13,hp=2200,largo=260,cola=150,des=12)],
  [c(AR%'O_21P',.42,0,hp=60,largo=260,cola=180),c(AR%'O_17P',.68,-7,hp=70,largo=260,cola=180),c(HI%'',None,-13,hp=2200,largo=260,cola=150,des=12)],
  [c(AR%'O_21P',3.45,0,hp=60,largo=260,cola=180),c(AR%'K_17P',7.05,-7,hp=70,largo=260,cola=180),c(HI%'33',None,-13,hp=2200,largo=240,cola=150,des=12,rate=1.1)])
r('fusil',-17,[c(AR%'M_21P',1.02,0,hp=60,largo=240,cola=160),c(AR%'M_26P',1.13,-8,hp=70,largo=300,cola=200,cae=70),c(FE%17,None,-13,hp=800,rate=1.9,largo=460,cola=380,des=6)],
  [c(AR%'M_21P',9.14,0,hp=60,largo=240,cola=160),c(AR%'M_26P',6.09,-8,hp=70,largo=300,cola=200,cae=70),c(FE%17,None,-13,hp=800,rate=2.1,largo=460,cola=380,des=6)])
r('trabuco',-15.5,[c(AR%'O_17P',.68,0,hp=40,rate=.72,largo=420,cola=260,cae=70),c(AR%'K_22P',.83,-2,hp=50,rate=.8,largo=240,cola=160),c(TH%5,None,-5,hp=38,rate=.9,largo=240,cola=140)],[c(AR%'N_26P',4.56,0,hp=40,rate=.72,largo=420,cola=260,cae=70),c(AR%'K_22P',7.43,-2,hp=50,rate=.8,largo=240,cola=160),c(TH%5,None,-5,hp=38,rate=.85,largo=240,cola=140)])
# --- golpes en cuerpo
r('g-ligera',-18.5,[c(TO%14,None,0,hp=110,largo=150),c(CL%5,None,-13,hp=2500,lp=10000,largo=70,cola=50),c(TH%2,None,-8,largo=70)],[c(TO%9,None,0,hp=110,largo=160),c(CL%8,None,-13,hp=2500,lp=10000,largo=70,cola=50),c(TH%2,None,-8,largo=70,rate=1.1)],
  [c(TO%1,None,0,hp=110,largo=150),c(CL%6,None,-13,hp=2500,lp=10000,largo=70,cola=50),c(TH%2,None,-8,largo=70,rate=.95)])
r('g-espada',-17,[c(TO%13,None,0,hp=90,largo=200),c(CL%2,None,-13,hp=2000,lp=9500,largo=110,cola=80),c(TH%6,None,-5,hp=50,largo=150)],[c(TO%25,None,0,hp=90,largo=210),c(CL%10,None,-13,hp=2000,lp=9500,largo=110,cola=80),c(TH%6,None,-5,hp=50,largo=150,rate=1.08)],
  [c(TO%37,None,0,hp=90,largo=210),c(CL%4,None,-13,hp=2000,lp=9500,largo=110,cola=80),c(TH%6,None,-5,hp=50,largo=150,rate=.94)])
r('g-pesada',-15.5,[c(TO%5,None,0,hp=60,rate=.92,largo=290,cola=120),c(HU%9,None,-7,hp=120,largo=110,cae=40),c(TH%5,None,-3,hp=40,largo=220,cola=120),c(CL%1,None,-15,hp=1500,lp=8000,largo=200,cola=140)],
  [c(TO%34,None,0,hp=60,rate=.92,largo=290,cola=120),c(HU%6,None,-8,hp=120,largo=110,cae=40),c(TH%5,None,-3,hp=40,largo=220,cola=120,rate=1.06),c(CL%3,None,-15,hp=1500,lp=8000,largo=200,cola=140)],
  [c(TO%4,None,0,hp=60,rate=.92,largo=290,cola=120),c(HU%3,None,-8,hp=120,largo=110,cae=40),c(TH%5,None,-3,hp=40,largo=220,cola=120,rate=.95),c(CL%9,None,-16,hp=1500,lp=8000,largo=200,cola=140)])
r('g-lanza',-17.5,[c(TO%29,None,0,hp=100,rate=1.08,largo=150),c(TH%2,None,-2,hp=60,largo=90),c(IM+'Mace Spear Haft.wav',3.0,-9,hp=300,largo=110)],[c(TO%10,None,0,hp=100,rate=1.08,largo=150),c(TH%2,None,-2,hp=60,largo=90,rate=1.07),c(IM+'Mace Spear Haft.wav',.66,-9,hp=300,largo=110)],
  [c(TO%33,None,0,hp=100,rate=1.08,largo=150),c(TH%2,None,-2,hp=60,largo=90,rate=.94),c(IM+'Mace Spear Haft.wav',4.47,-9,hp=300,largo=110)])
r('g-martillo',-14.5,[c(TH%5,None,0,hp=38,rate=.92,largo=240,cola=140),c(TO%37,None,2,hp=70,rate=.85,largo=300,cola=140),c(HU%9,None,-9,hp=120,rate=.9,largo=110,cae=40),c(IM+'Mace Spear Haft.wav',1.8,-12,hp=250,rate=.85,largo=180)],
  [c(TH%5,None,0,hp=38,largo=240,cola=140),c(TO%5,None,-1,hp=70,rate=.85,largo=300,cola=140),c(HU%8,None,-10,hp=120,rate=.9,largo=110,cae=40),c(IM+'Mace Spear Haft.wav',5.66,-12,hp=250,rate=.85,largo=180)],
  [c(TH%10,None,0,hp=38,rate=1.08,largo=240,cola=140),c(TO%39,None,-1,hp=70,rate=.85,largo=300,cola=140),c(HU%6,None,-10,hp=120,rate=.9,largo=110,cae=40),c(IM+'Mace Spear Haft.wav',.09,-12,hp=250,rate=.85,largo=180)])
r('g-hacha',-15.5,[c(HU%9,None,-2,hp=90,largo=120,cae=45),c(TO%35,None,-1,hp=70,rate=.95,largo=240,cola=110),c(TH%6,None,-3,hp=45,largo=170),c(IM+'Axe Spear Blade on haft.wav',2.14,-10,hp=400,largo=120)],
  [c(HU%3,None,-2,hp=90,largo=120,cae=45),c(TO%38,None,-1,hp=70,rate=.95,largo=240,cola=110),c(TH%6,None,-3,hp=45,largo=170,rate=1.07),c(IM+'Axe Spear Blade on haft.wav',.11,-10,hp=400,largo=120)],
  [c(HU%7,None,-2,hp=90,largo=120,cae=45),c(TO%25,None,-1,hp=70,rate=.9,largo=240,cola=110),c(TH%6,None,-3,hp=45,largo=170,rate=.94),c(IM+'Axe Spear Blade on haft.wav',2.48,-10,hp=400,largo=120)])
r('g-puno',-18,[c(TO%37,None,0,hp=80,lp=6500,largo=140),c(TH%3,None,-6,hp=45,largo=90)],[c(TO%13,None,0,hp=80,lp=6500,largo=140,rate=.94),c(TH%3,None,-6,hp=45,largo=90,rate=1.1)],[c(TO%33,None,0,hp=80,lp=6500,largo=140,rate=.95),c(TH%3,None,-6,hp=45,largo=90,rate=.92)])
r('g-culata',-17,[c(IM+'Axe Spear Haft on Haft.wav',1.39,-2,hp=150,rate=.85,largo=130),c(TO%29,None,0,hp=80,lp=5000,largo=150),c(TH%2,None,-3,largo=80)],[c(IM+'Axe Spear Haft on Haft.wav',3.42,-2,hp=150,rate=.85,largo=130),c(TO%25,None,0,hp=80,lp=5000,largo=150),c(TH%2,None,-3,largo=80,rate=1.08)],
  [c(IM+'Axe Spear Haft on Haft.wav',2.18,-2,hp=150,rate=.85,largo=130),c(TO%33,None,0,hp=80,lp=5000,largo=150),c(TH%2,None,-3,largo=80,rate=.93)])
r('g-flecha',-19,[c(TH%2,None,0,hp=70,largo=80),c(TO%14,None,-3,hp=250,largo=100),c(IM+'Seax Spear Blade on Haft.wav',.66,-7,hp=500,largo=90)],[c(TH%2,None,0,hp=70,largo=80,rate=1.1),c(TO%9,None,-3,hp=250,largo=100),c(IM+'Seax Spear Blade on Haft.wav',.12,-7,hp=500,largo=90)],
  [c(TH%2,None,0,hp=70,largo=80,rate=.92),c(TO%1,None,-3,hp=250,largo=100),c(IM+'Seax Spear Blade on Haft.wav',1.98,-7,hp=500,largo=90)])
r('g-cristal',-19,[c(TO%14,None,-1,hp=200,largo=100),c(HI%'',None,-3,hp=1500,largo=140,cola=100),c(TH%2,None,-4,largo=70)],[c(TO%9,None,-1,hp=200,largo=100),c(HI%'33',None,-3,hp=1500,largo=140,cola=100),c(TH%2,None,-4,largo=70,rate=1.1)],
  [c(TO%10,None,-1,hp=200,largo=100),c(HI%'2',None,-3,hp=1500,largo=140,cola=100),c(TH%2,None,-4,largo=70,rate=.94)])
r('g-brasa',-18.5,[c(TO%16,None,0,hp=150,largo=170),c(FO,None,-5,hp=500,rate=2.4,largo=170,cola=110),c(TH%6,None,-5,largo=130)],[c(TO%29,None,0,hp=150,largo=170),c(FO,None,-5,hp=500,rate=2.7,largo=170,cola=110),c(TH%6,None,-5,largo=130,rate=1.1)])
# --- en pared, en algo duro, choque de filos y capas
r('m-flecha',-24,[c(IM+'Axe Spear Blade on haft.wav',.91,0,hp=200,largo=110)],[c(IM+'Axe Spear Blade on haft.wav',1.58,0,hp=200,largo=110)],[c(IM+'Seax Spear Blade on Haft.wav',.66,0,hp=200,largo=110)])
r('m-cristal',-25,[c(HI%'',None,0,hp=1200,largo=130,cola=90),c(FE%24,None,-6,hp=500,largo=80)],[c(HI%'33',None,0,hp=1200,largo=130,cola=90),c(FE%23,None,-6,hp=500,largo=80)],[c(HI%'2',None,0,hp=1200,largo=130,cola=90),c(FE%22,None,-8,hp=500,largo=80)])
r('duro-filo',-17,[c(CL%8,None,-2,hp=900,lp=9000,largo=190,cola=120),c(FE%23,None,-1,hp=250,rate=.8,largo=130),c(TH%2,None,-3,largo=80)],[c(CL%5,None,-2,hp=900,lp=9000,largo=190,cola=120),c(FE%24,None,-1,hp=250,rate=.8,largo=130),c(TH%2,None,-3,largo=80,rate=1.08)],
  [c(CL%6,None,-2,hp=900,lp=9000,largo=190,cola=120),c(FE%22,None,-1,hp=250,rate=.75,largo=130),c(TH%2,None,-3,largo=80,rate=.93)])
r('duro-mazo',-15.5,[c(TH%5,None,0,hp=40,largo=200,cola=120),c(FE%24,None,-3,hp=150,rate=.6,largo=180),c(IM+'Mace Seax Blade.wav',1.79,-7,hp=500,rate=.8,largo=180)],[c(TH%10,None,0,hp=40,largo=200,cola=120),c(FE%23,None,-3,hp=150,rate=.6,largo=180),c(IM+'Mace Seax Blade.wav',.1,-7,hp=500,rate=.8,largo=180)])
r('choque',-17.5,[c(IM+'Sabre Norse Sword Blade on Blade.wav',None,0,hp=600,lp=11000,largo=330,cola=240,pre=1),c(TH%2,None,-8,largo=70)],[c(CL%1,None,0,hp=700,lp=10000,largo=330,cola=240),c(TH%2,None,-8,largo=70)],[c(CL%2,None,0,hp=700,lp=10000,largo=330,cola=240),c(TH%2,None,-8,largo=70)])
r('crit',-19,[c(HU%9,None,0,hp=350,rate=1.25,largo=130,cola=80),c(CL%8,None,-6,hp=2500,largo=150,cola=110)],[c(HU%1,None,0,hp=350,rate=1.35,largo=130,cola=80),c(CL%5,None,-6,hp=2500,largo=150,cola=110)])
r('peso',-17,[c(TH%5,None,0,hp=38,largo=230,cola=150)],[c(TH%5,None,0,hp=38,rate=1.15,largo=230,cola=150)])
r('revienta',-17.5,[c(AR%'K_17P',.9,0,hp=38,rate=.6,largo=420,cola=260,cae=80),c(FO,None,-5,hp=300,rate=1.5,largo=360,cola=240,antes=10),c(TH%10,None,-4,hp=38,rate=.85,largo=260,cola=160)],[c(AR%'O_17P',3.7,0,hp=38,rate=.6,largo=420,cola=260,cae=80),c(FO,None,-5,hp=300,rate=1.3,largo=380,cola=240,antes=10),c(TH%5,None,-4,hp=38,rate=.85,largo=260,cola=160)])
# --- segundas opciones, guardadas para cambiar
r('b/espada',-22,[c(sw('Katana'),6.97,0,hp=350,rate=1.0,largo=200),c(SW%2,None,-8,hp=1800,largo=260)],[c(sw('Katana'),2.27,0,hp=350,largo=200),c(SW%3,None,-8,hp=1800,largo=260)])
r('b/ligera',-23,[c(BA%8,None,0,hp=300,rate=2.0,largo=150),c(SW%6,None,-9,hp=3000,largo=160)],[c(BA%12,None,0,hp=300,rate=2.0,largo=150),c(SW%4,None,-9,hp=3000,largo=160)])
r('b/pesada',-20.5,[c(BA%29,None,0,hp=90,rate=1.1,largo=460,cola=140,pre=1)],[c(BA%35,.55,0,hp=90,rate=.9,largo=340,cola=140)])
r('b/lanza',-22.5,[c(TX+'Crossbow Bolt Pass.wav',None,0,hp=300,largo=180)],[c(TX+'Scythian Recurve Arrow Pass.wav',None,0,hp=300,largo=180)])
r('b/martillo',-20.5,[c(sw('Axe'),1.56,0,hp=110,largo=320)],[c(sw('Axe'),5.95,0,hp=110,largo=320)])
r('b/hacha',-21,[c(BA%28,.95,0,hp=100,rate=.95,largo=330)],[c(BA%31,.66,0,hp=100,rate=.95,largo=330)])
r('b/arco',-19.5,[c(TX+'Scythian Recurve Shoot.wav',.21,0,hp=90,largo=180)],[c(TX+'Scythian Recurve Shoot.wav',3.4,0,hp=90,largo=180)])
r('b/tirador',-19.5,[c(TX+'Crossbow Shoot.wav',2.49,0,hp=90,largo=170)],[c(TX+'Crossbow Shoot.wav',2.98,0,hp=90,largo=170)])
r('b/baston',-21.5,[c(FE%17,None,0,hp=300,rate=1.25,largo=480,cola=360),c(BA%16,None,-3,hp=200,rate=1.3,largo=260)],[c(FE%17,None,0,hp=300,rate=1.4,largo=480,cola=360),c(BA%17,None,-3,hp=200,rate=1.3,largo=260)])
r('b/pistola',-20.5,[c(AR%'S_14P',.66,0,hp=110,largo=130,cola=90)],[c(AR%'S_14P',5.44,0,hp=110,largo=130,cola=90)])
r('b/escopeta',-17,[c(AR%'K_22P',.83,0,hp=60,largo=280,cola=200)],[c(AR%'H_21P',.45,0,hp=60,largo=280,cola=200)])
r('b/fusil',-17,[c(AR%'L_23P',.56,0,hp=60,largo=300,cola=200),c(HI%'33',None,-10,hp=2000,largo=420,cola=300)],[c(AR%'L_23P',4.11,0,hp=60,largo=300,cola=200),c(HI%'33',None,-10,hp=2000,rate=1.1,largo=420,cola=300)])
r('b/trabuco',-15.5,[c(AR%'H_16P',.6,0,hp=40,rate=.8,largo=420,cola=260,cae=45),c(AR%'K_22P',.83,-3,hp=50,rate=.8,largo=240,cola=160)],[c(AR%'H_16P',4.11,0,hp=40,rate=.8,largo=420,cola=260,cae=45),c(AR%'K_22P',7.43,-3,hp=50,rate=.8,largo=240,cola=160)])
r('b/g-espada',-17,[c(TO%24,None,0,hp=80,largo=220),c(HU%9,None,-6,hp=200,rate=1.15,largo=140)],[c(TO%32,None,0,hp=80,largo=220),c(HU%3,None,-6,hp=200,rate=1.15,largo=140)])
r('b/g-ligera',-18.5,[c(TO%19,None,0,hp=140,largo=140)],[c(TO%21,None,0,hp=140,largo=140)])
r('b/g-pesada',-15.5,[c(TO%2,None,0,hp=50,rate=.8,largo=320),c(TH%10,None,-2,hp=40,largo=240)],[c(TO%39,None,0,hp=50,rate=.8,largo=320),c(TH%10,None,-2,hp=40,largo=240)])
r('b/g-lanza',-17.5,[c(TO%15,None,0,hp=100,largo=150),c(TH%3,None,-2,hp=45,largo=90)],[c(TO%23,None,0,hp=100,largo=150),c(TH%3,None,-2,hp=45,largo=90)])
r('b/g-martillo',-14.5,[c(TH%10,None,0,hp=38,rate=.9,largo=300),c(TO%34,None,-2,hp=60,rate=.85,largo=300)],[c(TH%7,None,0,hp=38,rate=.9,largo=300),c(TO%4,None,-2,hp=60,rate=.85,largo=300)])
r('b/g-hacha',-15.5,[c(TO%6,None,0,hp=60,rate=.9,largo=260),c(IM+'Mace Axe Blade and Haft.wav',.64,-6,hp=300,rate=.8,largo=140)],[c(TO%26,None,0,hp=60,rate=.9,largo=260),c(IM+'Mace Axe Blade and Haft.wav',2.99,-6,hp=300,rate=.8,largo=140)])
r('b/g-puno',-18,[c(TH%6,None,0,hp=50,largo=130)],[c(TH%6,None,0,hp=50,rate=1.1,largo=130)])
def todo(solo=None):
    tabla={}
    for nom,(niv,vs) in R.items():
        if solo and nom not in solo: continue
        for i,cs in enumerate(vs):
            y,pk=junta([capa(*a,**k,quien=nom) for a,k in cs]); 
            y=cierra(y,niv); e=env(y,2); pk=int(e.argmax())*2; n=nom+str(i+1); d=os.path.join(SAL,os.path.dirname(n)); os.makedirs(d,exist_ok=True)
            from scipy.io import wavfile
            wavfile.write(os.path.join(SAL,n+'.wav'),SR,(y*32767).astype(np.int16)); tabla[n]=dict(pk=pk,ms=round(len(y)/SR*1000))
    return tabla
if __name__=='__main__':
    t=todo(); json.dump(t,open(SAL+'/tabla.json','w'),indent=0); json.dump({f:sorted(v) for f,v in usados.items()},open(SAL+'/usados.json','w'),indent=0,ensure_ascii=False)
    print(len(t))
