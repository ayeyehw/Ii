import sys,os,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
SR=48000
HP=float(os.environ.get("HP","0"))
def leer(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(b,np.float32).copy()
    if HP and len(x)>200:
        from scipy.signal import butter,sosfiltfilt
        x=sosfiltfilt(butter(4,HP,"hp",fs=SR,output="sos"),x)
    return x
def env(x,ms=2):
    n=int(SR*ms/1000); m=len(x)//n
    return np.sqrt((x[:m*n].reshape(m,n)**2).mean(1)+1e-14)
def tomas(x,umb=-32,hueco=120):
    """trozos sobre el umbral relativo al pico, separados por al menos `hueco` ms"""
    e=20*np.log10(env(x)+1e-9); p=e.max(); on=np.where(e>p+umb)[0]
    if len(on)==0:return []
    g=[[on[0],on[0]]]
    for i in on[1:]:
        if (i-g[-1][1])*2>hueco:g.append([i,i])
        else:g[-1][1]=i
    return [(a*2/1000,(b+1)*2/1000) for a,b in g if (b-a)*2>=6]
def datos(x):
    e=env(x); E=20*np.log10(e+1e-9); k=int(E.argmax()); p=E[k]
    sub=np.where(E[:k+1]>p-20)[0]; at=(k-sub[0])*2
    d=np.where(E>p-20)[0]; dur20=(d[-1]-sub[0])*2; d=np.where(E>p-40)[0]; dur40=(d[-1]-sub[0])*2
    S=np.abs(np.fft.rfft(x*np.hanning(len(x)) if 0 else x))**2; f=np.fft.rfftfreq(len(x),1/SR); T=S.sum()+1e-12
    b=lambda a,c:100*S[(f>=a)&(f<c)].sum()/T
    return dict(pico=20*np.log10(abs(x).max()+1e-9),rms=p,at=at,d20=dur20,d40=dur40,cen=(S*f).sum()/T,sub=b(0,120),low=b(120,400),mid=b(400,2000),hi=b(2000,6000),air=b(6000,24000),piso=np.percentile(E,5)-p)
if __name__=='__main__':
    fs=sys.argv[1:]
    def una(f):
        x=leer(f)
        if len(x)<200:return f+' vacio'
        out=[]
        for a,b in tomas(x)[:12]:
            s=x[max(0,int((a-.01)*SR)):int((b+.05)*SR)]; d=datos(s)
            out.append(f"{os.path.basename(f)[:34]:34} {a:6.2f}-{b:6.2f} pk{d['pico']:6.1f} at{d['at']:4.0f} d20 {d['d20']:4.0f} d40 {d['d40']:5.0f} cen{d['cen']:6.0f} |{d['sub']:3.0f}{d['low']:4.0f}{d['mid']:4.0f}{d['hi']:4.0f}{d['air']:4.0f}")
        return '\n'.join(out)
    with ThreadPoolExecutor(8) as ex: print('\n'.join(ex.map(una,fs)))
