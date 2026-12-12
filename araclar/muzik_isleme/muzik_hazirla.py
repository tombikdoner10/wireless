import sys,os,numpy as np,miniaudio,wave
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","kaynak","muzik_orijinal")+os.sep;OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','muzik');SR=44100;TARGET=-20.0
BEAT=60/130
TR=[('hikaye','ana menü ve hikaye müziği.wav',32),('bolum1','1. chapter.wav',32),('bolum2','2. chapter.wav',64),
    ('bolum3','3. chapter.mp3',64),('bolum4','4. chapter.wav',48),('bolum5','final chapter müziği.mp3',96)]
def lufs(x):
    n=len(x);F=np.fft.rfftfreq(n,1/SR);X=np.fft.rfft(x,axis=0)
    hp=(F/38)**2/np.sqrt(1+(F/38)**4);sh=10**(4/20*(1/(1+np.exp(-(np.log2(np.maximum(F,1)/1500))*3))))
    y=np.fft.irfft(X*(hp*sh)[:,None],n=n,axis=0);return -0.691+10*np.log10(np.sum(np.mean(y**2,axis=0))+1e-12)
for key,fn,beats in TR:
    d=miniaudio.decode(open(SRC+fn,'rb').read(),output_format=miniaudio.SampleFormat.FLOAT32,nchannels=2,sample_rate=SR)
    x=np.frombuffer(d.samples,dtype=np.float32).reshape(-1,2).astype(np.float64)
    a=np.max(np.abs(x),axis=1);nz=int(np.argmax(a>1e-4));off=nz if nz<int(.15*SR) else 0
    L=int(round(beats*BEAT*SR));seg=x[off:off+L].copy()
    # kuyruk: döngü sonundan sonra çalan yankı/sönüm, döngü başının üstüne bindirilir
    rest=x[off+L:];h=int(.01*SR)
    env=np.array([np.sqrt(np.mean(rest[i:i+h]**2)) for i in range(0,min(len(rest),int(4*SR))-h,h)])
    act=np.where(20*np.log10(env+1e-9)>-60)[0];T=min(int(4*SR)-h,(act[-1]+20)*h if len(act) else 0);T=min(T,L//2,len(rest))
    tail=rest[:T].copy()
    if T>0:
        fo=int(T*.4);tail[T-fo:]*=np.cos(np.linspace(0,np.pi/2,fo))[:,None]
        seg[:T]+=tail
    jump=float(np.max(np.abs(seg[-1]-seg[0])))
    l0=lufs(seg);pk=np.max(np.abs(seg));g=min(10**((TARGET-l0)/20),.93/pk);y=seg*g
    q=np.clip(np.round(y*32767+np.random.uniform(-.5,.5,y.shape)+np.random.uniform(-.5,.5,y.shape)),-32768,32767).astype('<i2')
    p=os.path.join(OUT,key+'.wav');wv=wave.open(p,'wb');wv.setnchannels(2);wv.setsampwidth(2);wv.setframerate(SR);wv.writeframes(q.tobytes());wv.close()
    print(key,'loop',round(L/SR,3),'s','off_ms',round(off/SR*1000,1),'tail_s',round(T/SR,2),'seam',round(jump,3),'gain_db',round(20*np.log10(g),1),'limited',g<10**((TARGET-l0)/20)-1e-9,'MB',round(os.path.getsize(p)/1e6,2))
